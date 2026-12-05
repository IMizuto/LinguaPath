package io.linguapath.community

import java.util.Base64
import org.junit.Assert.*
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder

class NativeMediaUtilsTest {
    @get:Rule val folder = TemporaryFolder()

    @Test fun streamUrlsRequirePublicHttpsHosts() {
        for (url in listOf("https://download.ted.com/talk.mp4", "https://imizuto.github.io/LinguaPath/a.mp3",
            "https://cdn.example.com/live/index.m3u8?token=abc", "https://172.32.0.1/a",
            "https://[2606:4700:4700::1111]/audio", "https://fcdn.example/audio")) {
            assertTrue(url, NativeMediaUtils.isAllowedStreamUrl(url))
        }
        for (url in listOf(null, "http://ted.com/a", "file:///data/a", "content://audio/a", "javascript:alert(1)",
            "https:///a", "https://localhost/a", "https://LocalHost./a", "https://speaker.local/a",
            "https://127.0.0.1/a", "https://192.168.1.5/a", "https://10.0.0.1/a", "https://0.0.0.1/a",
            "https://169.254.3.2/a", "https://172.16.0.1/a", "https://172.31.255.255/a",
            "https://user@example.com/a", "https://[::1]/a", "https://[fd00::a]/a", "https://[fc00::1]/a",
            "https://[fe80::1]/a", "https://[::ffff:127.0.0.1]/a", "https://2130706433/a")) {
            assertFalse(url, NativeMediaUtils.isAllowedStreamUrl(url))
        }
    }

    @Test fun idsAndExtensions() {
        for (id in listOf("book-A_b9", "a".repeat(64))) assertTrue(NativeMediaUtils.isValidStagedAudioId(id))
        for (id in listOf(null, "", "../a", "a..b", "a/b", "a b", "a".repeat(65))) {
            assertFalse(NativeMediaUtils.isValidStagedAudioId(id))
        }
        for (ext in listOf("mp3", "m4a", "wav", "ogg", "aac", "flac", "mp4", "webm")) {
            assertEquals(ext, NativeMediaUtils.sanitizeAudioExtension(ext))
        }
        assertEquals("wav", NativeMediaUtils.sanitizeAudioExtension(".WAV"))
        assertEquals("mp3", NativeMediaUtils.sanitizeAudioExtension("../bad"))
        assertEquals("mp3", NativeMediaUtils.sanitizeAudioExtension(null))
    }

    @Test fun positionRateAndLoopBounds() {
        assertEquals(1f, NativeMediaUtils.clampPlaybackRate(Float.NaN), 0f)
        assertEquals(1f, NativeMediaUtils.clampPlaybackRate(Float.POSITIVE_INFINITY), 0f)
        assertEquals(0.5f, NativeMediaUtils.clampPlaybackRate(0f), 0f)
        assertEquals(2.5f, NativeMediaUtils.clampPlaybackRate(9f), 0f)
        assertEquals(1.25f, NativeMediaUtils.clampPlaybackRate(1.25f), 0f)
        assertEquals(0L, NativeMediaUtils.clampPositionMs(-8, 100))
        assertEquals(100L, NativeMediaUtils.clampPositionMs(200, 100))
        assertEquals(200L, NativeMediaUtils.clampPositionMs(200, -1))
        assertEquals(0L to 250L, NativeMediaUtils.normalizeAbLoop(0, 250))
        assertNull(NativeMediaUtils.normalizeAbLoop(-1, 1000))
        assertNull(NativeMediaUtils.normalizeAbLoop(1000, 1249))
        assertNull(NativeMediaUtils.normalizeAbLoop(Long.MAX_VALUE, Long.MAX_VALUE))
    }

    private fun encoded(vararg bytes: Int) = Base64.getEncoder().encodeToString(bytes.map { it.toByte() }.toByteArray())

    @Test fun chunksArePublishedOnlyOnFinishAndFailedReplacementsPreserveAudio() {
        val store = NativeAudioStore(folder.root, fileLimit = 5, folderLimit = 12)
        assertTrue(store.begin("a", "ogg"))
        assertTrue(store.appendChunk("a", encoded(1, 2)))
        assertNull(store.resolveFile("a"))
        assertTrue(store.appendChunk("a", encoded(3, 4, 255)))
        assertTrue(store.finish("a"))
        val original = byteArrayOf(1, 2, 3, 4, -1)
        assertArrayEquals(original, store.resolveFile("a")!!.readBytes())
        assertTrue(store.begin("a", "mp3"))
        assertTrue(store.appendChunk("a", encoded(1, 2, 3)))
        assertFalse(store.appendChunk("a", encoded(4, 5, 6)))
        assertFalse(store.finish("a"))
        assertArrayEquals(original, store.resolveFile("a")!!.readBytes())
        for (id in listOf("../outside", "a..b", "book?")) {
            assertFalse(store.begin(id, "ogg"))
            assertFalse(store.appendChunk(id, encoded(1)))
            assertFalse(store.finish(id))
            assertNull(store.resolveFile(id))
        }
    }

    @Test fun readRefreshesLruAndStagingCountsTowardsQuota() {
        val store = NativeAudioStore(folder.root, fileLimit = 4, folderLimit = 8)
        fun stage(id: String) {
            assertTrue(store.begin(id, "m4a"))
            assertTrue(store.appendChunk(id, encoded(1, 2, 3, 4)))
            assertTrue(store.finish(id))
        }
        stage("first")
        stage("second")
        store.resolveFile("first")!!.setLastModified(1000)
        store.resolveFile("second")!!.setLastModified(2000)
        assertNotNull(store.resolveFile("first"))
        stage("third")
        assertNotNull(store.resolveFile("first"))
        assertNull(store.resolveFile("second"))
        assertNotNull(NativeAudioStore(folder.root).resolveFile("third"))
    }
}
