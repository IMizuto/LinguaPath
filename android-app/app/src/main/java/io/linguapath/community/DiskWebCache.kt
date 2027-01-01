package io.linguapath.community

import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import java.io.ByteArrayInputStream
import java.io.File
import java.io.IOException
import java.io.InputStream
import java.io.InputStreamReader
import java.io.OutputStreamWriter
import java.io.RandomAccessFile
import java.net.HttpURLConnection
import java.net.URI
import java.net.URL
import java.nio.charset.StandardCharsets
import java.nio.file.AtomicMoveNotSupportedException
import java.nio.file.Files
import java.nio.file.StandardCopyOption
import java.security.MessageDigest
import java.util.Locale
import java.util.Properties
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicLong
import java.util.concurrent.locks.ReentrantReadWriteLock
import kotlin.concurrent.withLock
import kotlin.math.max
import kotlin.math.min

sealed class ByteRangeResult {
    data class Satisfiable(val start: Long, val end: Long) : ByteRangeResult()
    data object Unsatisfiable : ByteRangeResult()
    data object Ignored : ByteRangeResult()
}

data class CacheStats(
    val fileCount: Int,
    val totalBytes: Long
)

data class CachedHttpResponse(
    val statusCode: Int,
    val reasonPhrase: String,
    val mimeType: String,
    val encoding: String?,
    val headers: Map<String, String>,
    val body: InputStream
)

class DiskWebCache(
    private val cacheDir: File,
    baseUrl: String,
    private val maxCacheBytes: Long = DEFAULT_MAX_CACHE_BYTES,
    private val clockMs: () -> Long = { System.currentTimeMillis() },
    private val cooldownProvider: (String) -> Long = ::defaultRevalidationCooldownMs
) {
    private class DirectoryRedirectSignal : IOException("Directory redirect")

    private val baseUri: URI = parseUriSafe(baseUrl) ?: URI(baseUrl.trim()).normalize()
    private val baseScheme: String = (baseUri.scheme ?: "https").lowercase(Locale.ROOT)
    private val baseHost: String = (baseUri.host ?: "").lowercase(Locale.ROOT)
    private val basePort: Int = effectivePort(baseUri)
    private val basePathNoSlash: String = (baseUri.rawPath ?: "").trimEnd('/')
    private val locks = ConcurrentHashMap<String, Any>()
    private val inFlightRevalidations = ConcurrentHashMap.newKeySet<String>()
    // Chỉ giữ khóa này khi mở hoặc thay cặp body/meta, không giữ lúc chờ mạng.
    private val snapshotLock = Any()
    private val dirLock = ReentrantReadWriteLock()

    init {
        cacheDir.mkdirs()
    }

    fun shouldHandle(url: String, method: String = "GET"): Boolean {
        if (!method.equals("GET", ignoreCase = true)) return false
        val uri = parseUriSafe(url) ?: return false
        if (uri.rawUserInfo != null) return false
        val scheme = (uri.scheme ?: "").lowercase(Locale.ROOT)
        val host = (uri.host ?: "").lowercase(Locale.ROOT)
        if (scheme != baseScheme || host != baseHost || effectivePort(uri) != basePort) {
            return false
        }
        val rawPath = uri.rawPath ?: ""
        if (hasUnsafePathSegments(rawPath)) return false
        if (basePathNoSlash.isEmpty()) return true
        return rawPath == basePathNoSlash || rawPath.startsWith("$basePathNoSlash/")
    }

    fun canonicalKey(url: String): String {
        val uri = parseUriSafe(url) ?: return url
        var path = uri.rawPath ?: "/"
        if (path.isEmpty() || path == basePathNoSlash) {
            path = if (basePathNoSlash.isEmpty()) "/index.html" else "$basePathNoSlash/index.html"
        } else if (path.endsWith("/")) {
            path += "index.html"
        }
        val portPart = if (
            (baseScheme == "https" && basePort == 443) ||
            (baseScheme == "http" && basePort == 80) ||
            basePort < 0
        ) "" else ":$basePort"
        return "$baseScheme://$baseHost$portPart$path"
    }

    fun getCachedFile(url: String): File? {
        if (!shouldHandle(url, "GET")) return null
        val key = canonicalKey(url)
        val hash = sha256Hex(key)
        return dirLock.readLock().withLock {
            val bodyFile = bodyFileFor(hash)
            val meta = readMeta(metaFileFor(hash))
            if (bodyFile.isFile && bodyFile.length() > 0L && meta != null &&
                (meta.size <= 0L || meta.size == bodyFile.length())
            ) bodyFile else null
        }
    }

    fun copyCachedFileTo(url: String, destFile: File): Boolean {
        if (!shouldHandle(url, "GET")) return false
        val key = canonicalKey(url)
        val hash = sha256Hex(key)
        return dirLock.readLock().withLock {
            val entryLock = locks.computeIfAbsent(key) { Any() }
            synchronized(entryLock) {
                val bodyFile = bodyFileFor(hash)
                if (!bodyFile.isFile || bodyFile.length() <= 0L) return@synchronized false
                try {
                    destFile.parentFile?.mkdirs()
                    bodyFile.copyTo(destFile, overwrite = true)
                    true
                } catch (_: Exception) {
                    false
                }
            }
        }
    }

    fun getCacheStats(): CacheStats {
        return dirLock.readLock().withLock {
            val files = cacheDir.listFiles { f -> f.isFile && f.name.endsWith(".body") }
                ?: return@withLock CacheStats(0, 0L)
            var total = 0L
            for (f in files) {
                total += f.length()
            }
            CacheStats(files.size, total)
        }
    }

    fun clearCache(): Boolean {
        return dirLock.writeLock().withLock {
            val files = cacheDir.listFiles() ?: return@withLock true
            val staleCutoff = clockMs() - ORPHAN_TMP_AGE_MS
            var allDeleted = true
            for (f in files) {
                if (!f.isFile) continue
                val name = f.name
                val shouldDelete = name.endsWith(".body") ||
                    name.endsWith(".meta") ||
                    (name.endsWith(".tmp") && f.lastModified() < staleCutoff)
                if (shouldDelete && !f.delete()) {
                    allDeleted = false
                }
            }
            locks.clear()
            allDeleted
        }
    }

    fun intercept(request: WebResourceRequest?): WebResourceResponse? {
        if (request == null) return null
        val url = request.url?.toString() ?: return null
        val method = request.method ?: "GET"
        val headers = request.requestHeaders ?: emptyMap()
        val res = fetchOrServe(url, method, headers) ?: return null
        return WebResourceResponse(
            res.mimeType,
            res.encoding,
            res.statusCode,
            res.reasonPhrase,
            res.headers,
            res.body
        )
    }

    fun fetchOrServe(
        url: String,
        method: String = "GET",
        requestHeaders: Map<String, String> = emptyMap()
    ): CachedHttpResponse? {
        if (!shouldHandle(url, method)) return null
        val key = canonicalKey(url)
        val hash = sha256Hex(key)
        val bypassCooldown = hasBypassCacheControl(requestHeaders)
        val hasRangeHeader = requestHeaders.entries.any { it.key.equals("Range", ignoreCase = true) && it.value.isNotBlank() }

        var shouldEvict = false
        val response: CachedHttpResponse? = dirLock.readLock().withLock {
            val entryLock = locks.computeIfAbsent(key) { Any() }
            val bodyFile = bodyFileFor(hash)
            val metaFile = metaFileFor(hash)
            val cooldown = cooldownProvider(parseUriSafe(key)?.rawPath ?: "")
            fun cachedResponse(meta: CacheMeta): CachedHttpResponse? {
                val now = clockMs()
                val ageMs = now - meta.checkedAt
                touchAccessTime(bodyFile, now)
                val cached = buildResponseFromFileSafe(bodyFile, meta, requestHeaders)
                if (cached != null && ageMs !in 0 until cooldown) {
                    scheduleBackgroundRevalidate(url, key, hash, cooldown)
                }
                return cached
            }
            val reqPath = parseUriSafe(key)?.rawPath ?: ""
            val reqVersion = if (isVersionedShellAsset(reqPath)) extractVersionQuery(url) else ""
            if (!bypassCooldown) {
                synchronized(snapshotLock) {
                    val meta = validMeta(bodyFile, metaFile)
                    if (meta != null && (reqVersion.isEmpty() || reqVersion == meta.assetVersion)) {
                        return@withLock cachedResponse(meta)
                    }
                }
            }
            synchronized(entryLock) {
                val meta = validMeta(bodyFile, metaFile)
                val now = clockMs()
                if (meta != null) {
                    val versionChanged = reqVersion.isNotEmpty() && reqVersion != meta.assetVersion
                    if (!bypassCooldown && !versionChanged) return@synchronized cachedResponse(meta)
                    var existingMeta: CacheMeta = meta
                    val outcome = tryRevalidateOrFetch(
                        requestUrl = url,
                        fetchUrl = key,
                        existingMeta = existingMeta,
                        bodyFile = bodyFile,
                        metaFile = metaFile,
                        hash = hash,
                        now = now,
                        cooldown = cooldown,
                        ignoreValidators = versionChanged
                    )
                    when (outcome) {
                        is RevalidateOutcome.Updated -> {
                            existingMeta = outcome.meta
                            shouldEvict = outcome.bodyReplaced
                        }
                        is RevalidateOutcome.Deleted -> {
                            synchronized(snapshotLock) {
                                bodyFile.delete()
                                metaFile.delete()
                            }
                            return@synchronized null
                        }
                        is RevalidateOutcome.DirectoryRedirect -> {
                            return@synchronized null
                        }
                        is RevalidateOutcome.UnchangedError -> {
                            applyOfflineBackoff(existingMeta, metaFile, hash, now, cooldown)
                        }
                    }
                    touchAccessTime(bodyFile, now)
                    return@synchronized buildResponseFromFileSafe(bodyFile, existingMeta, requestHeaders)
                } else {
                    if (bodyFile.isFile || metaFile.isFile) {
                        bodyFile.delete()
                        metaFile.delete()
                    }
                    // Lần đầu stream media có Range -> nhường WebView stream trực tiếp để phát ngay lập tức
                    if (hasRangeHeader) {
                        return@synchronized null
                    }
                    val fetchedMeta = tryFetchFresh(
                        requestUrl = url,
                        fetchUrl = key,
                        bodyFile = bodyFile,
                        metaFile = metaFile,
                        hash = hash,
                        now = now
                    ) ?: return@synchronized null
                    shouldEvict = true
                    return@synchronized buildResponseFromFileSafe(bodyFile, fetchedMeta, requestHeaders)
                }
            }
        }

        if (shouldEvict) {
            evictIfNeeded(protectedHash = hash)
        }
        return response
    }

    fun clearShellCache(): Int {
        return dirLock.writeLock().withLock {
            val files = cacheDir.listFiles() ?: return@withLock 0
            var cleared = 0
            for (metaFile in files) {
                if (!metaFile.isFile || !metaFile.name.endsWith(".meta")) continue
                val meta = readMeta(metaFile) ?: continue
                val path = parseUriSafe(meta.url)?.rawPath ?: continue
                if (!isVersionedShellAsset(path)) continue
                val hash = metaFile.name.removeSuffix(".meta")
                val bodyFile = bodyFileFor(hash)
                if (bodyFile.exists() && !bodyFile.delete()) continue
                if (metaFile.delete()) {
                    cleared++
                }
            }
            locks.clear()
            cleared
        }
    }

    private fun validMeta(bodyFile: File, metaFile: File): CacheMeta? {
        if (!bodyFile.isFile) return null
        val meta = readMeta(metaFile) ?: return null
        val size = bodyFile.length()
        return meta.takeIf { size > 0L && (it.size <= 0L || it.size == size) }
    }

    private fun applyOfflineBackoff(meta: CacheMeta, metaFile: File, hash: String, now: Long, cooldown: Long) {
        val checkedAt = now - cooldown + min(cooldown, OFFLINE_BACKOFF_MS)
        try {
            writeMetaAtomic(metaFile, meta.copy(checkedAt = checkedAt), hash)
        } catch (_: Exception) {
        }
    }

    private fun scheduleBackgroundRevalidate(url: String, key: String, hash: String, cooldown: Long) {
        if (!inFlightRevalidations.add(key)) return
        backgroundExecutor.execute {
            try {
                val replaced = dirLock.readLock().withLock {
                    val entryLock = locks[key] ?: return@withLock false
                    synchronized(entryLock) {
                        val bodyFile = bodyFileFor(hash)
                        val metaFile = metaFileFor(hash)
                        val meta = validMeta(bodyFile, metaFile) ?: return@synchronized false
                        val now = clockMs()
                        if (now - meta.checkedAt in 0 until cooldown) return@synchronized false
                        when (val outcome = tryRevalidateOrFetch(url, key, meta, bodyFile, metaFile, hash, now, cooldown)) {
                            is RevalidateOutcome.Updated -> outcome.bodyReplaced
                            RevalidateOutcome.Deleted -> {
                                synchronized(snapshotLock) {
                                    bodyFile.delete()
                                    metaFile.delete()
                                }
                                false
                            }
                            RevalidateOutcome.UnchangedError -> {
                                applyOfflineBackoff(meta, metaFile, hash, now, cooldown)
                                false
                            }
                            RevalidateOutcome.DirectoryRedirect -> false
                        }
                    }
                }
                if (replaced) evictIfNeeded(hash)
            } finally {
                inFlightRevalidations.remove(key)
            }
        }
    }

    private sealed class RevalidateOutcome {
        data class Updated(val meta: CacheMeta, val bodyReplaced: Boolean) : RevalidateOutcome()
        data object Deleted : RevalidateOutcome()
        data object DirectoryRedirect : RevalidateOutcome()
        data object UnchangedError : RevalidateOutcome()
    }

    private fun tryRevalidateOrFetch(
        requestUrl: String,
        fetchUrl: String,
        existingMeta: CacheMeta,
        bodyFile: File,
        metaFile: File,
        hash: String,
        now: Long,
        cooldown: Long,
        ignoreValidators: Boolean = false
    ): RevalidateOutcome {
        return try {
            openWithRedirects(
                requestUrl = requestUrl,
                startUrl = fetchUrl,
                connectTimeoutMs = REVALIDATE_CONNECT_TIMEOUT_MS,
                readTimeoutMs = REVALIDATE_READ_TIMEOUT_MS,
                etag = if (ignoreValidators) null else existingMeta.etag,
                lastModified = if (ignoreValidators) null else existingMeta.lastModified
            ) { conn, finalUrl ->
                val code = conn.responseCode
                if (code == HttpURLConnection.HTTP_NOT_MODIFIED) {
                    val nextEtag = conn.getHeaderField("ETag")?.trim()?.takeIf { it.isNotEmpty() } ?: existingMeta.etag
                    val nextLastMod = conn.getHeaderField("Last-Modified")?.trim()?.takeIf { it.isNotEmpty() } ?: existingMeta.lastModified
                    val updated = existingMeta.copy(
                        etag = nextEtag,
                        lastModified = nextLastMod,
                        checkedAt = now
                    )
                    writeMetaAtomic(metaFile, updated, hash)
                    return@openWithRedirects RevalidateOutcome.Updated(updated, bodyReplaced = false)
                }
                if (code == HttpURLConnection.HTTP_NOT_FOUND || code == HttpURLConnection.HTTP_GONE) {
                    drainSafely(conn)
                    return@openWithRedirects RevalidateOutcome.Deleted
                }
                if (code == HttpURLConnection.HTTP_OK) {
                    val saved = saveUpstreamBody(conn, finalUrl, bodyFile, metaFile, hash, now, requestUrl)
                    return@openWithRedirects if (saved != null) {
                        RevalidateOutcome.Updated(saved, bodyReplaced = true)
                    } else {
                        RevalidateOutcome.UnchangedError
                    }
                }
                drainSafely(conn)
                if (cooldown <= 0L) RevalidateOutcome.UnchangedError else RevalidateOutcome.UnchangedError
            }
        } catch (_: DirectoryRedirectSignal) {
            RevalidateOutcome.DirectoryRedirect
        } catch (_: Exception) {
            RevalidateOutcome.UnchangedError
        }
    }

    private fun tryFetchFresh(
        requestUrl: String,
        fetchUrl: String,
        bodyFile: File,
        metaFile: File,
        hash: String,
        now: Long
    ): CacheMeta? {
        return try {
            openWithRedirects(
                requestUrl = requestUrl,
                startUrl = fetchUrl,
                connectTimeoutMs = FRESH_CONNECT_TIMEOUT_MS,
                readTimeoutMs = FRESH_READ_TIMEOUT_MS,
                etag = null,
                lastModified = null
            ) { conn, finalUrl ->
                val code = conn.responseCode
                if (code != HttpURLConnection.HTTP_OK) {
                    drainSafely(conn)
                    return@openWithRedirects null
                }
                saveUpstreamBody(conn, finalUrl, bodyFile, metaFile, hash, now, requestUrl)
            }
        } catch (_: Exception) {
            null
        }
    }

    private fun saveUpstreamBody(
        conn: HttpURLConnection,
        finalUrl: String,
        bodyFile: File,
        metaFile: File,
        hash: String,
        now: Long,
        requestUrl: String = finalUrl
    ): CacheMeta? {
        cacheDir.mkdirs()
        val declaredLen = conn.contentLengthLong
        if (declaredLen > MAX_SINGLE_FILE_BYTES) {
            return null
        }
        val tempFile = File(cacheDir, "$hash.${tempSeq.incrementAndGet()}.${System.nanoTime()}.tmp")
        var total = 0L
        try {
            conn.inputStream.use { input ->
                tempFile.outputStream().buffered().use { output ->
                    val buf = ByteArray(16 * 1024)
                    while (true) {
                        val n = input.read(buf)
                        if (n < 0) break
                        total += n
                        if (total > MAX_SINGLE_FILE_BYTES) {
                            throw IOException("File exceeds MAX_SINGLE_FILE_BYTES")
                        }
                        output.write(buf, 0, n)
                    }
                }
            }
            if (total == 0L) {
                tempFile.delete()
                return null
            }
            val path = parseUriSafe(finalUrl)?.rawPath ?: ""
            val (mime, enc) = resolveMimeType(path, conn.contentType)
            val versionTag = if (isVersionedShellAsset(path)) {
                extractVersionQuery(requestUrl).ifEmpty { extractVersionQuery(finalUrl) }
            } else {
                ""
            }
            val meta = CacheMeta(
                url = finalUrl,
                etag = conn.getHeaderField("ETag")?.trim().orEmpty(),
                lastModified = conn.getHeaderField("Last-Modified")?.trim().orEmpty(),
                mimeType = mime,
                encoding = enc,
                checkedAt = now,
                size = total,
                assetVersion = versionTag
            )
            // Ghi meta tạm trước khi khóa snapshotLock để giảm tối đa cửa sổ lệch phiên bản nếu đầy đĩa
            val metaTmp = prepareMetaTempFile(meta, hash)
            try {
                synchronized(snapshotLock) {
                    moveAtomicOrReplace(tempFile, bodyFile)
                    bodyFile.setLastModified(now)
                    moveAtomicOrReplace(metaTmp, metaFile)
                }
            } catch (e: Exception) {
                metaTmp.delete()
                throw e
            }
            return meta
        } catch (_: Exception) {
            tempFile.delete()
            return null
        }
    }

    private fun buildResponseFromFileSafe(
        bodyFile: File,
        meta: CacheMeta,
        requestHeaders: Map<String, String>
    ): CachedHttpResponse? {
        return try {
            if (!bodyFile.isFile || bodyFile.length() <= 0L) return null
            buildResponseFromFile(bodyFile, meta, requestHeaders)
        } catch (_: IOException) {
            null
        }
    }

    private fun buildResponseFromFile(
        bodyFile: File,
        meta: CacheMeta,
        requestHeaders: Map<String, String>
    ): CachedHttpResponse {
        val totalLength = bodyFile.length()
        val rangeHeader = requestHeaders.entries
            .firstOrNull { it.key.equals("Range", ignoreCase = true) }
            ?.value

        if (!rangeHeader.isNullOrBlank()) {
            when (val parsed = parseByteRange(rangeHeader, totalLength)) {
                is ByteRangeResult.Satisfiable -> {
                    val sliceLen = parsed.end - parsed.start + 1L
                    val headers = linkedMapOf(
                        "Accept-Ranges" to "bytes",
                        "Content-Range" to "bytes ${parsed.start}-${parsed.end}/$totalLength",
                        "Content-Length" to sliceLen.toString(),
                        "Cache-Control" to "no-store"
                    )
                    return CachedHttpResponse(
                        statusCode = 206,
                        reasonPhrase = "Partial Content",
                        mimeType = meta.mimeType,
                        encoding = meta.encoding,
                        headers = headers,
                        body = BoundedFileInputStream(bodyFile, parsed.start, sliceLen)
                    )
                }
                is ByteRangeResult.Unsatisfiable -> {
                    val headers = linkedMapOf(
                        "Accept-Ranges" to "bytes",
                        "Content-Range" to "bytes */$totalLength",
                        "Content-Length" to "0",
                        "Cache-Control" to "no-store"
                    )
                    return CachedHttpResponse(
                        statusCode = 416,
                        reasonPhrase = "Range Not Satisfiable",
                        mimeType = meta.mimeType,
                        encoding = meta.encoding,
                        headers = headers,
                        body = ByteArrayInputStream(ByteArray(0))
                    )
                }
                is ByteRangeResult.Ignored -> Unit
            }
        }

        val headers = linkedMapOf(
            "Accept-Ranges" to "bytes",
            "Content-Length" to totalLength.toString(),
            "Cache-Control" to "no-store"
        )
        return CachedHttpResponse(
            statusCode = 200,
            reasonPhrase = "OK",
            mimeType = meta.mimeType,
            encoding = meta.encoding,
            headers = headers,
            body = bodyFile.inputStream().buffered()
        )
    }

    private fun <T> openWithRedirects(
        requestUrl: String,
        startUrl: String,
        connectTimeoutMs: Int,
        readTimeoutMs: Int,
        etag: String?,
        lastModified: String?,
        block: (HttpURLConnection, String) -> T
    ): T {
        var current = startUrl
        val origPath = parseUriSafe(requestUrl)?.rawPath ?: ""
        repeat(MAX_REDIRECTS + 1) { hop ->
            val conn = (URL(current).openConnection() as HttpURLConnection).apply {
                instanceFollowRedirects = false
                connectTimeout = connectTimeoutMs
                readTimeout = readTimeoutMs
                useCaches = false
                if (!etag.isNullOrBlank()) {
                    setRequestProperty("If-None-Match", etag)
                } else if (!lastModified.isNullOrBlank()) {
                    setRequestProperty("If-Modified-Since", lastModified)
                }
            }
            try {
                val code = conn.responseCode
                if (code == HttpURLConnection.HTTP_MOVED_PERM ||
                    code == HttpURLConnection.HTTP_MOVED_TEMP ||
                    code == 303 ||
                    code == 307 ||
                    code == 308
                ) {
                    drainSafely(conn)
                    if (hop >= MAX_REDIRECTS) throw IOException("Too many redirects")
                    val loc = conn.getHeaderField("Location")
                        ?: throw IOException("Redirect without Location")
                    val nextUrl = URL(URL(current), loc).toString()
                    if (!shouldHandle(nextUrl, "GET")) {
                        throw IOException("Blocked redirect outside app scope: $nextUrl")
                    }
                    val nextPath = parseUriSafe(nextUrl)?.rawPath ?: ""
                    if (!origPath.endsWith("/") && nextPath == "$origPath/") {
                        throw DirectoryRedirectSignal()
                    }
                    current = nextUrl
                } else {
                    return block(conn, current)
                }
            } finally {
                conn.disconnect()
            }
        }
        throw IOException("Too many redirects")
    }

    private fun evictIfNeeded(protectedHash: String) {
        dirLock.writeLock().withLock {
            val allFiles = cacheDir.listFiles() ?: return
            val staleCutoff = clockMs() - ORPHAN_TMP_AGE_MS
            for (f in allFiles) {
                if (f.isFile && f.name.endsWith(".tmp") && f.lastModified() < staleCutoff) {
                    f.delete()
                }
            }

            val bodyFiles = cacheDir.listFiles { f -> f.isFile && f.name.endsWith(".body") } ?: return
            var total = 0L
            for (f in bodyFiles) {
                total += f.length()
                val h = f.name.removeSuffix(".body")
                val m = metaFileFor(h)
                if (m.isFile) total += m.length()
            }
            if (total <= maxCacheBytes) return

            val targetBytes = (maxCacheBytes * 85L) / 100L
            val sorted = bodyFiles.sortedBy { it.lastModified() }
            for (f in sorted) {
                if (total <= targetBytes) break
                val h = f.name.removeSuffix(".body")
                if (h == protectedHash) continue
                val m = metaFileFor(h)
                val len = f.length() + (if (m.isFile) m.length() else 0L)
                if (f.delete()) {
                    total -= len
                    m.delete()
                }
            }
        }
    }

    private fun touchAccessTime(bodyFile: File, now: Long) {
        val last = bodyFile.lastModified()
        if (now - last > ACCESS_TOUCH_INTERVAL_MS) {
            bodyFile.setLastModified(now)
        }
    }

    private fun bodyFileFor(hash: String) = File(cacheDir, "$hash.body")
    private fun metaFileFor(hash: String) = File(cacheDir, "$hash.meta")

    private fun readMeta(file: File): CacheMeta? {
        if (!file.isFile) return null
        return try {
            val props = Properties()
            InputStreamReader(file.inputStream(), StandardCharsets.UTF_8).use { props.load(it) }
            val mime = props.getProperty("mimeType")?.trim().orEmpty()
            if (mime.isEmpty()) return null
            val enc = props.getProperty("encoding")?.trim()?.takeIf { it.isNotEmpty() }
            CacheMeta(
                url = props.getProperty("url", ""),
                etag = props.getProperty("etag", ""),
                lastModified = props.getProperty("lastModified", ""),
                mimeType = mime,
                encoding = enc,
                checkedAt = props.getProperty("checkedAt", "0").toLongOrNull() ?: 0L,
                size = props.getProperty("size", "0").toLongOrNull() ?: 0L,
                assetVersion = props.getProperty("assetVersion", "").trim()
            )
        } catch (_: Exception) {
            null
        }
    }

    private fun prepareMetaTempFile(meta: CacheMeta, hash: String): File {
        cacheDir.mkdirs()
        val props = Properties().apply {
            setProperty("url", meta.url)
            setProperty("etag", meta.etag)
            setProperty("lastModified", meta.lastModified)
            setProperty("mimeType", meta.mimeType)
            setProperty("encoding", meta.encoding.orEmpty())
            setProperty("checkedAt", meta.checkedAt.toString())
            setProperty("size", meta.size.toString())
            setProperty("assetVersion", meta.assetVersion)
        }
        val tmp = File(cacheDir, "$hash.meta.${tempSeq.incrementAndGet()}.${System.nanoTime()}.tmp")
        try {
            OutputStreamWriter(tmp.outputStream(), StandardCharsets.UTF_8).use { writer ->
                props.store(writer, null)
            }
            return tmp
        } catch (e: Exception) {
            tmp.delete()
            throw e
        }
    }

    private fun writeMetaAtomic(file: File, meta: CacheMeta, hash: String) {
        val tmp = prepareMetaTempFile(meta, hash)
        try {
            moveAtomicOrReplace(tmp, file)
        } catch (e: Exception) {
            tmp.delete()
            throw e
        }
    }

    private fun moveAtomicOrReplace(src: File, dst: File) {
        try {
            Files.move(src.toPath(), dst.toPath(), StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING)
        } catch (_: AtomicMoveNotSupportedException) {
            Files.move(src.toPath(), dst.toPath(), StandardCopyOption.REPLACE_EXISTING)
        }
    }

    private fun drainSafely(conn: HttpURLConnection) {
        try {
            conn.errorStream?.use { it.readBytes() }
        } catch (_: Exception) {
        }
        try {
            conn.inputStream?.use { it.readBytes() }
        } catch (_: Exception) {
        }
    }

    private data class CacheMeta(
        val url: String,
        val etag: String,
        val lastModified: String,
        val mimeType: String,
        val encoding: String?,
        val checkedAt: Long,
        val size: Long,
        val assetVersion: String = ""
    )

    companion object {
        const val DEFAULT_MAX_CACHE_BYTES: Long = 400L * 1024 * 1024
        private const val MAX_SINGLE_FILE_BYTES: Long = 60L * 1024 * 1024
        private const val MAX_REDIRECTS = 5
        private const val REVALIDATE_CONNECT_TIMEOUT_MS = 3_500
        private const val REVALIDATE_READ_TIMEOUT_MS = 8_000
        private const val FRESH_CONNECT_TIMEOUT_MS = 10_000
        private const val FRESH_READ_TIMEOUT_MS = 25_000
        private const val ACCESS_TOUCH_INTERVAL_MS = 60_000L
        private const val OFFLINE_BACKOFF_MS = 15_000L
        private const val ORPHAN_TMP_AGE_MS = 300_000L
        private val backgroundExecutor = Executors.newFixedThreadPool(2) { task ->
            Thread(task, "lp-webcache-bg").apply { isDaemon = true }
        }
        private val tempSeq = AtomicLong(0L)
        private val instances = ConcurrentHashMap<String, DiskWebCache>()

        fun getInstance(cacheDir: File, baseUrl: String): DiskWebCache {
            val key = "${cacheDir.canonicalPath}|${baseUrl.trim()}"
            return instances.computeIfAbsent(key) { DiskWebCache(cacheDir, baseUrl) }
        }

        fun hasBypassCacheControl(requestHeaders: Map<String, String>): Boolean {
            val cc = requestHeaders.entries
                .firstOrNull { it.key.equals("Cache-Control", ignoreCase = true) }
                ?.value
                ?.lowercase(Locale.ROOT)
                ?: return false
            return cc.contains("no-cache") || cc.contains("no-store")
        }

        fun extractVersionQuery(url: String): String {
            val rawQuery = parseUriSafe(url)?.rawQuery ?: return ""
            return rawQuery.split('&')
                .firstOrNull { it.startsWith("v=") }
                ?.substringAfter('=')
                ?.trim()
                .orEmpty()
        }

        fun isVersionedShellAsset(path: String): Boolean {
            val lower = path.lowercase(Locale.ROOT)
            if (lower.endsWith("/sw.js") || lower == "sw.js") return true
            val ext = lower.substringAfterLast('.', "")
            return ext == "html" || ext == "htm" || ext == "js" || ext == "mjs" ||
                ext == "css" || ext == "json" || ext == "webmanifest" || ext == "wasm"
        }

        fun hasUnsafePathSegments(rawPath: String): Boolean {
            val lower = rawPath.lowercase(Locale.ROOT)
            return lower.contains("..") ||
                lower.contains("%2e") ||
                lower.contains("%2f") ||
                lower.contains("\\") ||
                lower.contains("%5c")
        }

        fun defaultRevalidationCooldownMs(path: String): Long {
            val lower = path.lowercase(Locale.ROOT)
            return when {
                lower.endsWith(".html") || lower.endsWith(".htm") || lower.endsWith("/sw.js") -> 60_000L
                lower.endsWith(".js") || lower.endsWith(".mjs") ||
                    lower.endsWith(".css") || lower.endsWith(".json") ||
                    lower.endsWith(".webmanifest") || lower.endsWith(".wasm") ||
                    lower.endsWith(".svg") -> 300_000L
                lower.endsWith(".mp3") || lower.endsWith(".wav") ||
                    lower.endsWith(".ogg") || lower.endsWith(".m4a") ||
                    lower.endsWith(".aac") || lower.endsWith(".mp4") ||
                    lower.endsWith(".webm") || lower.endsWith(".pdf") ||
                    lower.endsWith(".jpg") || lower.endsWith(".jpeg") ||
                    lower.endsWith(".png") || lower.endsWith(".gif") ||
                    lower.endsWith(".webp") || lower.endsWith(".woff2") ||
                    lower.endsWith(".bcmap") || lower.endsWith(".pfb") ||
                    lower.endsWith(".ttf") || lower.endsWith(".ico") -> 7L * 24 * 60 * 60 * 1000
                else -> 30_000L
            }
        }

        fun resolveMimeType(path: String, upstreamContentType: String?): Pair<String, String?> {
            val lower = path.lowercase(Locale.ROOT)
            return when {
                lower.endsWith(".html") || lower.endsWith(".htm") -> "text/html" to "utf-8"
                lower.endsWith(".js") || lower.endsWith(".mjs") -> "application/javascript" to "utf-8"
                lower.endsWith(".css") -> "text/css" to "utf-8"
                lower.endsWith(".json") -> "application/json" to "utf-8"
                lower.endsWith(".webmanifest") -> "application/manifest+json" to "utf-8"
                lower.endsWith(".wasm") -> "application/wasm" to null
                lower.endsWith(".svg") -> "image/svg+xml" to "utf-8"
                lower.endsWith(".mp3") -> "audio/mpeg" to null
                lower.endsWith(".wav") -> "audio/wav" to null
                lower.endsWith(".ogg") -> "audio/ogg" to null
                lower.endsWith(".m4a") -> "audio/mp4" to null
                lower.endsWith(".aac") -> "audio/aac" to null
                lower.endsWith(".mp4") -> "video/mp4" to null
                lower.endsWith(".webm") -> "video/webm" to null
                lower.endsWith(".pdf") -> "application/pdf" to null
                lower.endsWith(".png") -> "image/png" to null
                lower.endsWith(".jpg") || lower.endsWith(".jpeg") -> "image/jpeg" to null
                lower.endsWith(".gif") -> "image/gif" to null
                lower.endsWith(".webp") -> "image/webp" to null
                lower.endsWith(".ico") -> "image/x-icon" to null
                lower.endsWith(".woff2") -> "font/woff2" to null
                lower.endsWith(".ttf") -> "font/ttf" to null
                lower.endsWith(".srt") -> "text/plain" to "utf-8"
                lower.endsWith(".vtt") -> "text/vtt" to "utf-8"
                else -> {
                    val raw = upstreamContentType?.trim().orEmpty()
                    if (raw.isNotEmpty()) {
                        val parts = raw.split(";")
                        val mime = parts[0].trim().lowercase(Locale.ROOT)
                        val charsetPart = parts.drop(1)
                            .firstOrNull { it.trim().startsWith("charset=", ignoreCase = true) }
                            ?.substringAfter("=")
                            ?.trim()
                            ?.trim('"', '\'', ' ')
                            ?.takeIf { it.isNotEmpty() }
                        mime to charsetPart
                    } else {
                        "application/octet-stream" to null
                    }
                }
            }
        }

        fun parseByteRange(rangeHeader: String, totalLength: Long): ByteRangeResult {
            val trimmed = rangeHeader.trim()
            if (!trimmed.startsWith("bytes=", ignoreCase = true)) return ByteRangeResult.Ignored
            if (totalLength <= 0L) return ByteRangeResult.Unsatisfiable
            val spec = trimmed.substring(6).trim()
            if (spec.isEmpty() || spec.contains(",")) return ByteRangeResult.Ignored
            val dash = spec.indexOf('-')
            if (dash < 0) return ByteRangeResult.Ignored

            val startPart = spec.substring(0, dash).trim()
            val endPart = spec.substring(dash + 1).trim()

            return if (startPart.isEmpty()) {
                if (!endPart.all { it.isDigit() } || endPart.isEmpty()) return ByteRangeResult.Ignored
                val suffix = endPart.toLongOrNull() ?: Long.MAX_VALUE
                if (suffix <= 0L) return ByteRangeResult.Unsatisfiable
                val start = max(0L, totalLength - suffix)
                ByteRangeResult.Satisfiable(start, totalLength - 1L)
            } else {
                if (!startPart.all { it.isDigit() }) return ByteRangeResult.Ignored
                val start = startPart.toLongOrNull() ?: return ByteRangeResult.Unsatisfiable
                if (start < 0L || start >= totalLength) return ByteRangeResult.Unsatisfiable
                val end = if (endPart.isEmpty()) {
                    totalLength - 1L
                } else {
                    if (!endPart.all { it.isDigit() }) return ByteRangeResult.Ignored
                    val parsedEnd = endPart.toLongOrNull() ?: Long.MAX_VALUE
                    if (parsedEnd < start) return ByteRangeResult.Unsatisfiable
                    min(parsedEnd, totalLength - 1L)
                }
                ByteRangeResult.Satisfiable(start, end)
            }
        }

        internal fun parseUriSafe(raw: String): URI? = try {
            val trimmed = raw.trim().replace(" ", "%20")
            URI(trimmed).normalize()
        } catch (_: Exception) {
            null
        }

        private fun effectivePort(uri: URI): Int {
            if (uri.port != -1) return uri.port
            return when (uri.scheme?.lowercase(Locale.ROOT)) {
                "https" -> 443
                "http" -> 80
                else -> -1
            }
        }

        private fun sha256Hex(value: String): String {
            val digest = MessageDigest.getInstance("SHA-256")
            val bytes = digest.digest(value.toByteArray(StandardCharsets.UTF_8))
            val sb = StringBuilder(bytes.size * 2)
            for (b in bytes) {
                sb.append(String.format(Locale.ROOT, "%02x", b))
            }
            return sb.toString()
        }
    }
}

internal class BoundedFileInputStream(
    file: File,
    offset: Long,
    length: Long
) : InputStream() {
    private val raf: RandomAccessFile
    private var remaining = max(0L, length)

    init {
        var opened: RandomAccessFile? = null
        try {
            opened = RandomAccessFile(file, "r")
            opened.seek(offset)
            raf = opened
        } catch (t: Throwable) {
            try {
                opened?.close()
            } catch (_: Exception) {
            }
            throw t
        }
    }

    override fun available(): Int {
        return min(Int.MAX_VALUE.toLong(), remaining).toInt()
    }

    override fun skip(n: Long): Long {
        if (n <= 0L || remaining <= 0L) return 0L
        val toSkip = min(n, remaining)
        val cur = raf.filePointer
        raf.seek(cur + toSkip)
        remaining -= toSkip
        return toSkip
    }

    override fun read(): Int {
        if (remaining <= 0L) return -1
        val b = raf.read()
        if (b >= 0) remaining--
        return b
    }

    override fun read(b: ByteArray, off: Int, len: Int): Int {
        if (len < 0 || off < 0 || off + len > b.size) throw IndexOutOfBoundsException()
        if (len == 0) return 0
        if (remaining <= 0L) return -1
        val toRead = min(len.toLong(), remaining).toInt()
        val n = raf.read(b, off, toRead)
        if (n > 0) remaining -= n
        return n
    }

    override fun close() {
        raf.close()
    }
}
