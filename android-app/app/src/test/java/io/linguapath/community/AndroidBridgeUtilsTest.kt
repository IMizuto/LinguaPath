package io.linguapath.community

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class AndroidBridgeUtilsTest {
    private val baseUrl = "https://imizuto.github.io/LinguaPath/"

    @Test
    fun sanitizeFilenameBlocksTraversalPreservesExtensionAndSanitizes() {
        assertEquals("evil.json", AndroidBridgeUtils.sanitizeFilename("../../etc/evil.json"))
        assertEquals("a_b_c_.json", AndroidBridgeUtils.sanitizeFilename("a:b*c?.json"))
        assertEquals("LinguaPath_Backup.json", AndroidBridgeUtils.sanitizeFilename("   "))
        assertEquals("LinguaPath_Backup.json", AndroidBridgeUtils.sanitizeFilename(null))

        val longName = "a".repeat(160) + ".json"
        val sanitized = AndroidBridgeUtils.sanitizeFilename(longName)
        assertTrue(sanitized.length <= 120)
        assertTrue(sanitized.endsWith(".json"))
    }

    @Test
    fun allowedOriginPdfYouTubeAndMimeValidation() {
        assertTrue(AndroidBridgeUtils.isAllowedAppOrigin("https://imizuto.github.io/LinguaPath/", baseUrl))
        assertTrue(AndroidBridgeUtils.isAllowedAppOrigin("https://imizuto.github.io/LinguaPath/ielts/grammar/index.html", baseUrl))

        assertFalse(AndroidBridgeUtils.isAllowedAppOrigin("http://imizuto.github.io/LinguaPath/", baseUrl))
        assertFalse(AndroidBridgeUtils.isAllowedAppOrigin("https://evil.com/LinguaPath/", baseUrl))
        assertFalse(AndroidBridgeUtils.isAllowedAppOrigin("https://imizuto.github.io/OtherRepo/", baseUrl))
        assertFalse(AndroidBridgeUtils.isAllowedAppOrigin("https://user@imizuto.github.io/LinguaPath/", baseUrl))
        assertFalse(AndroidBridgeUtils.isAllowedAppOrigin("https://imizuto.github.io/LinguaPath/%2e%2e/OtherRepo/", baseUrl))
        assertFalse(AndroidBridgeUtils.isAllowedAppOrigin(null, baseUrl))

        assertTrue(AndroidBridgeUtils.isLinguaPathPdfUrl("https://imizuto.github.io/LinguaPath/ielts/grammar/slides/05_Mao_tu.pdf", baseUrl))
        assertTrue(AndroidBridgeUtils.isLinguaPathPdfUrl("https://imizuto.github.io/LinguaPath/ielts/grammar/slides/05.PDF?v=2#page=1", baseUrl))
        assertFalse(AndroidBridgeUtils.isLinguaPathPdfUrl("https://imizuto.github.io/LinguaPath/ielts/grammar/index.html", baseUrl))
        assertFalse(AndroidBridgeUtils.isLinguaPathPdfUrl("https://evil.com/LinguaPath/slide.pdf", baseUrl))
        assertFalse(AndroidBridgeUtils.isLinguaPathPdfUrl("https://imizuto.github.io/LinguaPath/%2e%2e/Other/slide.pdf", baseUrl))

        assertEquals(
            "05_Mao_tu.pdf",
            AndroidBridgeUtils.extractPdfFilename("https://imizuto.github.io/LinguaPath/ielts/grammar/slides/05_Mao_tu.pdf?v=1")
        )
        assertEquals(
            "Band_7+_100%.pdf",
            AndroidBridgeUtils.extractPdfFilename("https://imizuto.github.io/LinguaPath/ielts/grammar/slides/Band_7+_100%.pdf")
        )

        assertTrue(AndroidBridgeUtils.isTrustedYouTubeOrigin("https://www.youtube.com"))
        assertTrue(AndroidBridgeUtils.isTrustedYouTubeOrigin("https://www.youtube-nocookie.com"))
        assertFalse(AndroidBridgeUtils.isTrustedYouTubeOrigin("https://youtube.com.evil.com"))
        assertFalse(AndroidBridgeUtils.isTrustedYouTubeOrigin("http://www.youtube.com"))

        assertTrue(AndroidBridgeUtils.isValidMimeType("application/json"))
        assertTrue(AndroidBridgeUtils.isValidMimeType("text/plain; charset=utf-8"))
        assertFalse(AndroidBridgeUtils.isValidMimeType("application/json\r\nX-Inject: 1"))
        assertFalse(AndroidBridgeUtils.isValidMimeType("invalid-mime"))
    }
}
