package io.linguapath.community

import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.InetAddress
import java.net.ServerSocket
import java.net.SocketException
import java.nio.charset.StandardCharsets
import java.util.concurrent.CountDownLatch
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean
import java.util.concurrent.atomic.AtomicInteger
import java.util.concurrent.atomic.AtomicLong
import java.util.concurrent.atomic.AtomicReference
import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder

class DiskWebCacheTest {
    @get:Rule
    val tempFolder = TemporaryFolder()

    @Test
    fun scopeFilteringAndCanonicalKey() {
        val cache = DiskWebCache(tempFolder.newFolder("cache"), "https://imizuto.github.io/LinguaPath/")

        assertTrue(cache.shouldHandle("https://imizuto.github.io/LinguaPath/", "GET"))
        assertTrue(cache.shouldHandle("https://imizuto.github.io/LinguaPath", "GET"))
        assertTrue(cache.shouldHandle("https://imizuto.github.io/LinguaPath/ielts/vocab/index.html?u=2#top", "get"))
        assertTrue(cache.shouldHandle("https://imizuto.github.io/LinguaPath/ielts/grammar/slides/05 Mao tu.pdf", "GET"))

        assertFalse(cache.shouldHandle("https://imizuto.github.io/LinguaPath/", "POST"))
        assertFalse(cache.shouldHandle("https://study4-app-default-rtdb.firebaseio.com/users.json", "GET"))
        assertFalse(cache.shouldHandle("https://www.youtube.com/embed/abc", "GET"))
        assertFalse(cache.shouldHandle("https://imizuto.github.io/OtherRepo/index.html", "GET"))
        assertFalse(cache.shouldHandle("https://imizuto.github.io/LinguaPath/%2e%2e/OtherRepo/a.pdf", "GET"))
        assertFalse(cache.shouldHandle("https://user@imizuto.github.io/LinguaPath/index.html", "GET"))

        assertEquals(
            "https://imizuto.github.io/LinguaPath/index.html",
            cache.canonicalKey("https://imizuto.github.io/LinguaPath")
        )
        assertEquals(
            "https://imizuto.github.io/LinguaPath/index.html",
            cache.canonicalKey("https://imizuto.github.io/LinguaPath/?v=1#home")
        )
        assertEquals(
            "https://imizuto.github.io/LinguaPath/ielts/reading/index.html",
            cache.canonicalKey("https://imizuto.github.io/LinguaPath/ielts/reading/?unit=2")
        )
    }

    @Test
    fun mimeTypesAndByteRanges() {
        assertEquals("application/wasm" to null, DiskWebCache.resolveMimeType("/LinguaPath/assets/s4-core.wasm", null))
        assertEquals("application/javascript" to "utf-8", DiskWebCache.resolveMimeType("/LinguaPath/auth.js", null))
        assertEquals("application/manifest+json" to "utf-8", DiskWebCache.resolveMimeType("/LinguaPath/manifest.webmanifest", null))
        assertEquals("audio/mpeg" to null, DiskWebCache.resolveMimeType("/LinguaPath/ielts/audio/a.mp3", null))
        assertEquals("video/mp4" to null, DiskWebCache.resolveMimeType("/LinguaPath/tedtalks/v.mp4", null))
        assertEquals("application/pdf" to null, DiskWebCache.resolveMimeType("/LinguaPath/ielts/grammar/s.pdf", null))
        assertEquals("image/svg+xml" to "utf-8", DiskWebCache.resolveMimeType("/LinguaPath/icon.svg", null))
        assertEquals("text/html" to "utf-8", DiskWebCache.resolveMimeType("/LinguaPath/unknown.xyz", "text/html; charset=\"utf-8\""))

        assertEquals(ByteRangeResult.Satisfiable(0L, 3L), DiskWebCache.parseByteRange("bytes=0-3", 10L))
        assertEquals(ByteRangeResult.Satisfiable(4L, 9L), DiskWebCache.parseByteRange("bytes=4-", 10L))
        assertEquals(ByteRangeResult.Satisfiable(7L, 9L), DiskWebCache.parseByteRange("bytes=-3", 10L))
        assertEquals(ByteRangeResult.Satisfiable(5L, 9L), DiskWebCache.parseByteRange("bytes=5-999", 10L))
        assertEquals(ByteRangeResult.Satisfiable(0L, 9L), DiskWebCache.parseByteRange("bytes=0-999999999999999999999", 10L))
        assertEquals(ByteRangeResult.Unsatisfiable, DiskWebCache.parseByteRange("bytes=10-12", 10L))
        assertEquals(ByteRangeResult.Unsatisfiable, DiskWebCache.parseByteRange("bytes=6-2", 10L))
        assertEquals(ByteRangeResult.Ignored, DiskWebCache.parseByteRange("bytes=abc", 10L))
        assertEquals(ByteRangeResult.Ignored, DiskWebCache.parseByteRange("items=0-2", 10L))
    }

    @Test
    fun etagRevalidationCacheControl404RedirectBlockingAndRange416() {
        val currentBody = AtomicReference("0123456789-v1".toByteArray(StandardCharsets.UTF_8))
        val currentEtag = AtomicReference("\"v1\"")
        val force404 = AtomicBoolean(false)
        val hitCount = AtomicInteger(0)
        val lastIfNoneMatch = AtomicReference<String?>(null)
        val running = AtomicBoolean(true)

        val serverSocket = ServerSocket(0, 10, InetAddress.getByName("127.0.0.1"))
        val serverThread = Thread {
            while (running.get()) {
                val client = try {
                    serverSocket.accept()
                } catch (_: SocketException) {
                    break
                }
                try {
                    client.soTimeout = 2000
                    client.use { sock ->
                        val reader = BufferedReader(InputStreamReader(sock.getInputStream(), StandardCharsets.US_ASCII))
                        val requestLine = reader.readLine() ?: return@use
                        val path = requestLine.split(" ").getOrNull(1).orEmpty()
                        var reqEtag: String? = null
                        while (true) {
                            val line = reader.readLine() ?: break
                            if (line.isEmpty()) break
                            if (line.startsWith("If-None-Match:", ignoreCase = true)) {
                                reqEtag = line.substringAfter(':').trim()
                            }
                        }
                        hitCount.incrementAndGet()
                        lastIfNoneMatch.set(reqEtag)
                        val out = sock.getOutputStream()

                        if (path.endsWith("/redirect-out")) {
                            val resp = "HTTP/1.1 302 Found\r\n" +
                                "Location: https://evil.example.com/payload.html\r\n" +
                                "Connection: close\r\n\r\n"
                            out.write(resp.toByteArray(StandardCharsets.US_ASCII))
                            out.flush()
                            return@use
                        }

                        if (force404.get()) {
                            val resp = "HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n"
                            out.write(resp.toByteArray(StandardCharsets.US_ASCII))
                            out.flush()
                            return@use
                        }

                        val expectedEtag = currentEtag.get()
                        if (reqEtag != null && reqEtag == expectedEtag) {
                            val resp = "HTTP/1.1 304 Not Modified\r\n" +
                                "ETag: $expectedEtag\r\n" +
                                "Connection: close\r\n\r\n"
                            out.write(resp.toByteArray(StandardCharsets.US_ASCII))
                            out.flush()
                        } else {
                            val payload = currentBody.get()
                            val header = "HTTP/1.1 200 OK\r\n" +
                                "ETag: $expectedEtag\r\n" +
                                "Content-Type: text/html; charset=utf-8\r\n" +
                                "Content-Length: ${payload.size}\r\n" +
                                "Connection: close\r\n\r\n"
                            out.write(header.toByteArray(StandardCharsets.US_ASCII))
                            out.write(payload)
                            out.flush()
                        }
                    }
                } catch (_: Exception) {
                }
            }
        }.apply {
            isDaemon = true
            start()
        }

        try {
            val baseUrl = "http://127.0.0.1:${serverSocket.localPort}/LinguaPath/"
            val cacheDir = tempFolder.newFolder("web_cache")
            var fakeNow = 1_000_000L
            val cache = DiskWebCache(
                cacheDir = cacheDir,
                baseUrl = baseUrl,
                clockMs = { fakeNow },
                cooldownProvider = { 60_000L }
            )

            // 1. Lần đầu tải 200 OK + ETag "v1"
            val r1 = cache.fetchOrServe("${baseUrl}index.html")
            assertNotNull(r1)
            assertEquals(200, r1!!.statusCode)
            assertEquals("0123456789-v1", r1.body.use { it.readBytes().toString(StandardCharsets.UTF_8) })
            assertEquals(1, hitCount.get())

            // 2. Trong cooldown -> phục vụ 0ms từ đĩa
            fakeNow += 2_000L
            val r2 = cache.fetchOrServe(baseUrl)
            assertNotNull(r2)
            assertEquals("0123456789-v1", r2!!.body.use { it.readBytes().toString(StandardCharsets.UTF_8) })
            assertEquals(1, hitCount.get())

            // 3. Cache-Control: no-cache -> vượt cooldown và cập nhật bản "v2" ngay lập tức
            currentBody.set("ABCDEFGHIJ-v2".toByteArray(StandardCharsets.UTF_8))
            currentEtag.set("\"v2\"")
            val rBypass = cache.fetchOrServe(
                url = "${baseUrl}index.html",
                method = "GET",
                requestHeaders = mapOf("Cache-Control" to "no-cache")
            )
            assertNotNull(rBypass)
            assertEquals("\"v1\"", lastIfNoneMatch.get())
            assertEquals("ABCDEFGHIJ-v2", rBypass!!.body.use { it.readBytes().toString(StandardCharsets.UTF_8) })
            assertEquals(2, hitCount.get())

            // 4. Range 206 Partial Content + kiểm tra read(..., 0) == 0 và 416
            val rRange = cache.fetchOrServe(
                url = "${baseUrl}index.html",
                method = "GET",
                requestHeaders = mapOf("Range" to "bytes=2-5")
            )
            assertNotNull(rRange)
            assertEquals(206, rRange!!.statusCode)
            assertEquals(4, rRange.body.available())
            val zeroBuf = ByteArray(4)
            assertEquals(0, rRange.body.read(zeroBuf, 0, 0))
            assertArrayEquals("CDEF".toByteArray(StandardCharsets.UTF_8), rRange.body.use { it.readBytes() })

            val r416 = cache.fetchOrServe(
                url = "${baseUrl}index.html",
                method = "GET",
                requestHeaders = mapOf("Range" to "bytes=999-1000")
            )
            assertEquals(416, r416?.statusCode)
            r416?.body?.close()

            // 5. Redirect ra ngoài host bị chặn hoàn toàn
            assertNull(cache.fetchOrServe("${baseUrl}redirect-out"))
            assertNull(cache.getCachedFile("${baseUrl}redirect-out"))

            // 6. no-cache gặp 404 -> xóa đồng bộ cả khi đã hết cooldown
            force404.set(true)
            fakeNow += 120_000L
            assertNull(cache.fetchOrServe("${baseUrl}index.html", requestHeaders = mapOf("Cache-Control" to "no-cache")))
            assertNull(cache.getCachedFile("${baseUrl}index.html"))
        } finally {
            running.set(false)
            try { serverSocket.close() } catch (_: Exception) {}
            serverThread.join(1000)
        }
    }

    @Test
    fun staleWhileRevalidateServesImmediatelyAndUpdatesInBackground() {
        val refreshing = CountDownLatch(1)
        val release = CountDownLatch(1)
        val requests = AtomicInteger()
        val now = AtomicLong(1_000_000L)
        val server = ServerSocket(0, 10, InetAddress.getByName("127.0.0.1"))
        val worker = Thread {
            try {
                while (!server.isClosed) {
                    server.accept().use { client ->
                        val reader = client.getInputStream().bufferedReader()
                        while (!reader.readLine().isNullOrEmpty()) { }
                        val version = requests.incrementAndGet()
                        if (version == 2) {
                            refreshing.countDown()
                            release.await()
                        }
                        val body = "v$version"
                        val response = "HTTP/1.1 200 OK\r\nContent-Length: ${body.length}\r\nConnection: close\r\n\r\n$body"
                        client.getOutputStream().write(response.toByteArray(StandardCharsets.US_ASCII))
                    }
                }
            } catch (_: java.io.IOException) {
            }
        }.apply {
            isDaemon = true
            start()
        }
        val reader = Executors.newSingleThreadExecutor()
        try {
            val url = "http://127.0.0.1:${server.localPort}/"
            val cache = DiskWebCache(tempFolder.newFolder("swr"), url, clockMs = now::get)
            fun read() = cache.fetchOrServe(url)?.body?.bufferedReader()?.use { it.readText() }
            assertEquals("v1", read())
            now.addAndGet(60_001L)
            // Máy chủ chưa được phép trả v2, cả hai lượt đọc vẫn phải hoàn tất.
            assertEquals("v1", reader.submit<String?> { read() }.get(2, TimeUnit.SECONDS))
            assertTrue(refreshing.await(2, TimeUnit.SECONDS))
            assertEquals("v1", reader.submit<String?> { read() }.get(2, TimeUnit.SECONDS))
            release.countDown()
            // Thao tác sao chép dùng cùng khóa với tác vụ ghi nền.
            val copy = tempFolder.newFile("swr-copy.html")
            assertTrue(cache.copyCachedFileTo(url, copy))
            assertEquals("v2", copy.readText())
            assertEquals("v2", read())
            assertEquals(2, requests.get())
        } finally {
            release.countDown()
            server.close()
            worker.join(1000)
            reader.shutdownNow()
        }
    }

    @Test
    fun concurrentClearCacheDoesNotThrowDuringReads() {
        val payload = "concurrent-payload-data".toByteArray(StandardCharsets.UTF_8)
        val running = AtomicBoolean(true)
        val serverSocket = ServerSocket(0, 10, InetAddress.getByName("127.0.0.1"))
        val serverThread = Thread {
            while (running.get()) {
                val client = try {
                    serverSocket.accept()
                } catch (_: SocketException) {
                    break
                }
                try {
                    client.soTimeout = 1000
                    client.use { sock ->
                        val reader = BufferedReader(InputStreamReader(sock.getInputStream(), StandardCharsets.US_ASCII))
                        while (true) {
                            val line = reader.readLine() ?: break
                            if (line.isEmpty()) break
                        }
                        val out = sock.getOutputStream()
                        val header = "HTTP/1.1 200 OK\r\nETag: \"c1\"\r\nContent-Length: ${payload.size}\r\nConnection: close\r\n\r\n"
                        out.write(header.toByteArray(StandardCharsets.US_ASCII))
                        out.write(payload)
                        out.flush()
                    }
                } catch (_: Exception) {
                }
            }
        }.apply {
            isDaemon = true
            start()
        }

        try {
            val baseUrl = "http://127.0.0.1:${serverSocket.localPort}/LinguaPath/"
            val cache = DiskWebCache(tempFolder.newFolder("concurrent_cache"), baseUrl)
            val pool = Executors.newFixedThreadPool(4)
            val startLatch = CountDownLatch(1)
            val doneLatch = CountDownLatch(20)
            val failures = AtomicInteger(0)

            repeat(15) { i ->
                pool.submit {
                    try {
                        startLatch.await()
                        val res = cache.fetchOrServe("${baseUrl}item_${i % 3}.js")
                        res?.body?.use { it.readBytes() }
                    } catch (_: Exception) {
                        failures.incrementAndGet()
                    } finally {
                        doneLatch.countDown()
                    }
                }
            }
            repeat(5) {
                pool.submit {
                    try {
                        startLatch.await()
                        cache.clearCache()
                    } catch (_: Exception) {
                        failures.incrementAndGet()
                    } finally {
                        doneLatch.countDown()
                    }
                }
            }
            startLatch.countDown()
            assertTrue(doneLatch.await(15, TimeUnit.SECONDS))
            pool.shutdownNow()
            assertEquals(0, failures.get())
        } finally {
            running.set(false)
            try { serverSocket.close() } catch (_: Exception) {}
            serverThread.join(1000)
        }
    }

    @Test
    fun clearShellCacheRemovesCodeButPreservesMedia() {
        val serverSocket = ServerSocket(0, 10, InetAddress.getByName("127.0.0.1"))
        val running = AtomicBoolean(true)
        val serverThread = Thread {
            while (running.get()) {
                val client = try {
                    serverSocket.accept()
                } catch (_: SocketException) {
                    break
                }
                try {
                    client.use { sock ->
                        val reader = BufferedReader(InputStreamReader(sock.getInputStream(), StandardCharsets.US_ASCII))
                        val reqLine = reader.readLine() ?: return@use
                        val path = reqLine.split(" ").getOrNull(1).orEmpty()
                        while (!reader.readLine().isNullOrEmpty()) { }
                        val body = ("content:$path").toByteArray(StandardCharsets.UTF_8)
                        val ct = if (path.endsWith(".mp3")) "audio/mpeg" else "application/javascript"
                        val out = sock.getOutputStream()
                        out.write("HTTP/1.1 200 OK\r\nContent-Type: $ct\r\nContent-Length: ${body.size}\r\nConnection: close\r\n\r\n".toByteArray(StandardCharsets.US_ASCII))
                        out.write(body)
                        out.flush()
                    }
                } catch (_: Exception) {
                }
            }
        }.apply { isDaemon = true; start() }

        try {
            val baseUrl = "http://127.0.0.1:${serverSocket.localPort}/LinguaPath/"
            val cache = DiskWebCache(tempFolder.newFolder("shell_clear_cache"), baseUrl)
            cache.fetchOrServe("${baseUrl}index.html")?.body?.close()
            cache.fetchOrServe("${baseUrl}ielts/writing/writing.js?v=24")?.body?.close()
            cache.fetchOrServe("${baseUrl}ielts/vocab/media/word.mp3")?.body?.close()
            assertEquals(3, cache.getCacheStats().fileCount)

            val removed = cache.clearShellCache()
            assertEquals(2, removed)
            assertNull(cache.getCachedFile("${baseUrl}index.html"))
            assertNull(cache.getCachedFile("${baseUrl}ielts/writing/writing.js"))
            assertNotNull(cache.getCachedFile("${baseUrl}ielts/vocab/media/word.mp3"))
        } finally {
            running.set(false)
            try { serverSocket.close() } catch (_: Exception) {}
            serverThread.join(1000)
        }
    }

    @Test
    fun versionQueryBypassesCooldownAndRefreshesImmediately() {
        val currentVersion = AtomicInteger(1)
        val hitCount = AtomicInteger(0)
        val serverSocket = ServerSocket(0, 10, InetAddress.getByName("127.0.0.1"))
        val running = AtomicBoolean(true)
        val serverThread = Thread {
            while (running.get()) {
                val client = try {
                    serverSocket.accept()
                } catch (_: SocketException) {
                    break
                }
                try {
                    client.use { sock ->
                        val reader = BufferedReader(InputStreamReader(sock.getInputStream(), StandardCharsets.US_ASCII))
                        while (!reader.readLine().isNullOrEmpty()) { }
                        hitCount.incrementAndGet()
                        val body = ("ver-${currentVersion.get()}").toByteArray(StandardCharsets.UTF_8)
                        val out = sock.getOutputStream()
                        out.write("HTTP/1.1 200 OK\r\nETag: \"same-etag\"\r\nContent-Type: application/javascript\r\nContent-Length: ${body.size}\r\nConnection: close\r\n\r\n".toByteArray(StandardCharsets.US_ASCII))
                        out.write(body)
                        out.flush()
                    }
                } catch (_: Exception) {
                }
            }
        }.apply { isDaemon = true; start() }

        try {
            val baseUrl = "http://127.0.0.1:${serverSocket.localPort}/LinguaPath/"
            var fakeNow = 1_000_000L
            val cache = DiskWebCache(
                cacheDir = tempFolder.newFolder("ver_cache"),
                baseUrl = baseUrl,
                clockMs = { fakeNow },
                cooldownProvider = { 300_000L }
            )
            val r1 = cache.fetchOrServe("${baseUrl}writing.js?v=24")
            assertEquals("ver-1", r1!!.body.use { it.readBytes().toString(StandardCharsets.UTF_8) })
            assertEquals(1, hitCount.get())

            // Same ?v=24 within cooldown uses disk cache
            fakeNow += 1_000L
            val r1Hit = cache.fetchOrServe("${baseUrl}writing.js?v=24")
            assertEquals("ver-1", r1Hit!!.body.use { it.readBytes().toString(StandardCharsets.UTF_8) })
            assertEquals(1, hitCount.get())

            // New ?v=25 bypasses 5-minute cooldown and fetches fresh body despite same ETag
            currentVersion.set(2)
            val r2 = cache.fetchOrServe("${baseUrl}writing.js?v=25")
            assertEquals("ver-2", r2!!.body.use { it.readBytes().toString(StandardCharsets.UTF_8) })
            assertEquals(2, hitCount.get())
        } finally {
            running.set(false)
            try { serverSocket.close() } catch (_: Exception) {}
            serverThread.join(1000)
        }
    }

    @Test
    fun rejectsOversizedContentLengthWithoutLeavingOrphanTempFiles() {
        val serverSocket = ServerSocket(0, 10, InetAddress.getByName("127.0.0.1"))
        val running = AtomicBoolean(true)
        val serverThread = Thread {
            while (running.get()) {
                val client = try {
                    serverSocket.accept()
                } catch (_: SocketException) {
                    break
                }
                try {
                    client.use { sock ->
                        val reader = BufferedReader(InputStreamReader(sock.getInputStream(), StandardCharsets.US_ASCII))
                        while (!reader.readLine().isNullOrEmpty()) { }
                        val out = sock.getOutputStream()
                        out.write(
                            ("HTTP/1.1 200 OK\r\nContent-Type: audio/mpeg\r\nContent-Length: 70000000\r\nConnection: close\r\n\r\n")
                                .toByteArray(StandardCharsets.US_ASCII)
                        )
                        out.flush()
                    }
                } catch (_: Exception) {
                }
            }
        }.apply { isDaemon = true; start() }

        try {
            val baseUrl = "http://127.0.0.1:${serverSocket.localPort}/LinguaPath/"
            val cacheDir = tempFolder.newFolder("oversized_cache")
            val cache = DiskWebCache(cacheDir, baseUrl)
            assertNull(cache.fetchOrServe("${baseUrl}huge.mp3"))
            assertEquals(0, cache.getCacheStats().fileCount)
            assertTrue(cacheDir.listFiles().orEmpty().isEmpty())
        } finally {
            running.set(false)
            try { serverSocket.close() } catch (_: Exception) {}
            serverThread.join(1000)
        }
    }
}
