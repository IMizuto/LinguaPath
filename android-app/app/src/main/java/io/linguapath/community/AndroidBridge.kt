package io.linguapath.community

import android.webkit.JavascriptInterface
import java.net.URI
import java.net.URLDecoder
import java.nio.charset.StandardCharsets
import java.util.Locale
import org.json.JSONObject

object AndroidBridgeUtils {
    private val INVALID_FILENAME_CHARS = Regex("[\\\\/:*?\"<>|\\p{Cntrl}]")
    private val SAFE_MIME_REGEX = Regex("^[a-zA-Z0-9.+_-]+/(?:[a-zA-Z0-9.+_-]+|\\*)$")
    private val TRUSTED_YOUTUBE_HOSTS = setOf(
        "youtube.com",
        "www.youtube.com",
        "m.youtube.com",
        "youtube-nocookie.com",
        "www.youtube-nocookie.com"
    )

    fun sanitizeFilename(raw: String?, fallback: String = "LinguaPath_Backup.json"): String {
        val cleaned = (raw ?: "")
            .trim()
            .substringAfterLast('/')
            .substringAfterLast('\\')
            .replace("..", "")
            .replace(INVALID_FILENAME_CHARS, "_")
            .trim('.', ' ')
        if (cleaned.isEmpty()) return fallback
        if (cleaned.length <= 120) return cleaned

        val lastDot = cleaned.lastIndexOf('.')
        if (lastDot in 1 until cleaned.length - 1) {
            val ext = cleaned.substring(lastDot)
            if (ext.length in 2..12) {
                val base = cleaned.substring(0, 120 - ext.length).trimEnd('.', ' ')
                return (if (base.isEmpty()) "file" else base) + ext
            }
        }
        return cleaned.take(120).trimEnd('.', ' ').ifEmpty { fallback }
    }

    fun isValidMimeType(mime: String?): Boolean {
        val candidate = mime?.trim()?.substringBefore(';')?.trim().orEmpty()
        return SAFE_MIME_REGEX.matches(candidate)
    }

    fun resolveChooserMimeTypes(acceptTypes: Array<String>?): Array<String> {
        val result = linkedSetOf<String>()
        var includeBinary = false
        for (value in acceptTypes.orEmpty()) {
            for (part in value.split(',')) {
                val token = part.trim().lowercase(Locale.ROOT)
                if (token in setOf(".epub", ".md", ".markdown", ".srt", ".vtt", ".fb2", ".cbz")) includeBinary = true
                when (token) {
                    ".pdf" -> result.add("application/pdf")
                    ".epub" -> result.add("application/epub+zip")
                    ".docx" -> result.add("application/vnd.openxmlformats-officedocument.wordprocessingml.document")
                    ".html", ".htm" -> result.add("text/html")
                    ".fb2" -> result.addAll(listOf("application/x-fictionbook+xml", "application/xml", "text/xml"))
                    ".rtf" -> result.addAll(listOf("application/rtf", "text/rtf"))
                    ".csv" -> result.addAll(listOf("text/csv", "text/comma-separated-values", "text/plain"))
                    ".tsv" -> result.addAll(listOf("text/tab-separated-values", "text/plain"))
                    ".cbz" -> result.addAll(listOf("application/vnd.comicbook+zip", "application/x-cbz", "application/zip"))
                    ".zip" -> result.add("application/zip")
                    ".txt" -> result.add("text/plain")
                    ".md", ".markdown" -> result.addAll(listOf("text/markdown", "text/plain"))
                    ".srt" -> result.addAll(listOf("application/x-subrip", "text/plain"))
                    ".vtt" -> result.addAll(listOf("text/vtt", "text/plain"))
                    ".json" -> result.addAll(listOf("application/json", "text/plain"))
                    ".mp3" -> result.add("audio/mpeg")
                    ".m4a" -> result.add("audio/mp4")
                    ".wav", ".ogg", ".aac", ".flac" -> result.add("audio/" + token.drop(1))
                    else -> if (isValidMimeType(token)) result.add(token.substringBefore(';').trim())
                }
            }
        }
        if (includeBinary) result.add("application/octet-stream")
        return result.toTypedArray()
    }

    fun isAllowedAppOrigin(url: String?, baseUrl: String): Boolean {
        if (url.isNullOrBlank()) return false
        return try {
            val target = URI(url.trim().replace(" ", "%20")).normalize()
            val base = URI(baseUrl.trim().replace(" ", "%20")).normalize()
            if (target.rawUserInfo != null) return false

            val targetScheme = target.scheme?.lowercase(Locale.ROOT) ?: return false
            val baseScheme = base.scheme?.lowercase(Locale.ROOT) ?: return false
            if (targetScheme != baseScheme) return false

            val targetHost = target.host?.lowercase(Locale.ROOT) ?: return false
            val baseHost = base.host?.lowercase(Locale.ROOT) ?: return false
            if (targetHost != baseHost) return false

            val targetPort = effectivePort(target)
            val basePort = effectivePort(base)
            if (targetPort != basePort) return false

            val targetPath = target.rawPath ?: ""
            if (DiskWebCache.hasUnsafePathSegments(targetPath)) return false

            val basePath = (base.rawPath ?: "").trimEnd('/')
            if (basePath.isEmpty()) true
            else targetPath == basePath || targetPath.startsWith("$basePath/")
        } catch (_: Exception) {
            false
        }
    }

    fun isTrustedYouTubeOrigin(originUrl: String?): Boolean {
        if (originUrl.isNullOrBlank()) return false
        return try {
            val uri = URI(originUrl.trim()).normalize()
            if (uri.rawUserInfo != null) return false
            val scheme = uri.scheme?.lowercase(Locale.ROOT) ?: return false
            val host = uri.host?.lowercase(Locale.ROOT) ?: return false
            val port = effectivePort(uri)
            scheme == "https" && port == 443 && host in TRUSTED_YOUTUBE_HOSTS
        } catch (_: Exception) {
            false
        }
    }

    fun isLinguaPathPdfUrl(url: String?, baseUrl: String): Boolean {
        if (!isAllowedAppOrigin(url, baseUrl)) return false
        return try {
            val path = URI(url!!.trim().replace(" ", "%20")).normalize().rawPath ?: ""
            path.lowercase(Locale.ROOT).endsWith(".pdf")
        } catch (_: Exception) {
            false
        }
    }

    fun extractPdfFilename(url: String): String {
        val rawSegment = try {
            val path = URI(url.trim().replace(" ", "%20")).normalize().rawPath ?: ""
            val seg = path.substringAfterLast('/')
            try {
                URLDecoder.decode(seg.replace("+", "%2B"), StandardCharsets.UTF_8.name())
            } catch (_: Exception) {
                seg
            }
        } catch (_: Exception) {
            url.trim().substringBefore('#').substringBefore('?').substringAfterLast('/')
        }
        val safe = sanitizeFilename(rawSegment, "LinguaPath_Slide.pdf")
        return if (safe.lowercase(Locale.ROOT).endsWith(".pdf")) safe else sanitizeFilename("$safe.pdf", "LinguaPath_Slide.pdf")
    }

    private fun effectivePort(uri: URI): Int {
        if (uri.port != -1) return uri.port
        return when (uri.scheme?.lowercase(Locale.ROOT)) {
            "https" -> 443
            "http" -> 80
            else -> -1
        }
    }
}

class AndroidBridge(private val host: Host) {
    interface Host {
        fun currentPageUrl(): String?
        fun onSaveTextFile(filename: String, content: String, mimeType: String)
        fun onSaveRejected(message: String)
        fun onOpenPdf(url: String, saveOnly: Boolean)
        fun onWebBackStateChanged(canHandleBack: Boolean, isPortalRoot: Boolean)
        fun onMediaStateChanged(playing: Boolean, title: String, subtitle: String)
        fun getWebCacheStats(): CacheStats
        fun clearWebCache(): Boolean
        fun onNativeMediaCommand(token: String, raw: String)
        fun onRefreshCacheStatsAsync()
        fun onClearWebCacheAsync()
    }

    @JavascriptInterface
    fun nativeMediaCommand(token: String?, raw: String?) {
        if (token != null && raw != null && raw.length <= 1_300_000 &&
            AndroidBridgeUtils.isAllowedAppOrigin(host.currentPageUrl(), BuildConfig.WEB_BASE_URL)) {
            host.onNativeMediaCommand(token, raw)
        }
    }

    @JavascriptInterface
    fun isAndroidApp(): Boolean {
        return AndroidBridgeUtils.isAllowedAppOrigin(host.currentPageUrl(), BuildConfig.WEB_BASE_URL)
    }

    @JavascriptInterface
    fun getAppVersionJson(): String {
        if (!AndroidBridgeUtils.isAllowedAppOrigin(host.currentPageUrl(), BuildConfig.WEB_BASE_URL)) {
            return "{}"
        }
        return JSONObject().apply {
            put("versionCode", BuildConfig.VERSION_CODE)
            put("versionName", BuildConfig.VERSION_NAME)
            put("packageName", BuildConfig.APPLICATION_ID)
        }.toString()
    }

    @JavascriptInterface
    fun saveTextFile(filename: String?, content: String?, mimeType: String?) {
        if (!AndroidBridgeUtils.isAllowedAppOrigin(host.currentPageUrl(), BuildConfig.WEB_BASE_URL)) {
            return
        }
        if (content == null) {
            host.onSaveRejected("Nội dung sao lưu trống.")
            return
        }
        if (content.length > MAX_TEXT_SAVE_CHARS) {
            host.onSaveRejected("Dữ liệu sao lưu vượt quá giới hạn 8 MB.")
            return
        }
        val safeName = AndroidBridgeUtils.sanitizeFilename(filename, "LinguaPath_Backup.json")
        val safeMime = mimeType?.trim()?.takeIf { AndroidBridgeUtils.isValidMimeType(it) }
            ?: "application/json"
        host.onSaveTextFile(safeName, content, safeMime)
    }

    @JavascriptInterface
    fun openPdf(url: String?) {
        if (!AndroidBridgeUtils.isAllowedAppOrigin(host.currentPageUrl(), BuildConfig.WEB_BASE_URL)) {
            return
        }
        if (!AndroidBridgeUtils.isLinguaPathPdfUrl(url, BuildConfig.WEB_BASE_URL)) {
            return
        }
        host.onOpenPdf(url!!.trim(), false)
    }

    @JavascriptInterface
    fun downloadPdf(url: String?) {
        if (!AndroidBridgeUtils.isAllowedAppOrigin(host.currentPageUrl(), BuildConfig.WEB_BASE_URL)) {
            return
        }
        if (!AndroidBridgeUtils.isLinguaPathPdfUrl(url, BuildConfig.WEB_BASE_URL)) {
            return
        }
        host.onOpenPdf(url!!.trim(), true)
    }

    @JavascriptInterface
    fun getWebCacheStatsJson(): String {
        if (!AndroidBridgeUtils.isAllowedAppOrigin(host.currentPageUrl(), BuildConfig.WEB_BASE_URL)) {
            return "{\"fileCount\":0,\"totalBytes\":0}"
        }
        val stats = host.getWebCacheStats()
        return JSONObject().apply {
            put("fileCount", stats.fileCount)
            put("totalBytes", stats.totalBytes)
        }.toString()
    }

    @JavascriptInterface
    fun clearWebCache(): Boolean {
        if (!AndroidBridgeUtils.isAllowedAppOrigin(host.currentPageUrl(), BuildConfig.WEB_BASE_URL)) {
            return false
        }
        return host.clearWebCache()
    }

    @JavascriptInterface
    fun setWebCanHandleBack(canHandleBack: Boolean, isPortalRoot: Boolean) {
        if (AndroidBridgeUtils.isAllowedAppOrigin(host.currentPageUrl(), BuildConfig.WEB_BASE_URL)) {
            host.onWebBackStateChanged(canHandleBack, isPortalRoot)
        }
    }

    @JavascriptInterface
    fun onMediaStateChanged(playing: Boolean, title: String?, subtitle: String?) {
        if (!AndroidBridgeUtils.isAllowedAppOrigin(host.currentPageUrl(), BuildConfig.WEB_BASE_URL)) {
            return
        }
        host.onMediaStateChanged(
            playing = playing,
            title = MediaStateUtils.normalizeTitle(title),
            subtitle = MediaStateUtils.normalizeSubtitle(subtitle)
        )
    }

    companion object {
        const val MAX_TEXT_SAVE_CHARS = 8 * 1024 * 1024
    }
}
