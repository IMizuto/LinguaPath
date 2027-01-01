package io.linguapath.community

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class BackNavigationPolicyTest {
    private val policy = BackNavigationPolicy

    @Test
    fun internalBackTargetsKeepCallbackEnabledEvenDuringExitWindow() {
        for (armed in listOf(false, true)) {
            assertTrue(policy.shouldInterceptBack(true, false, false, false, armed))
            assertTrue(policy.shouldInterceptBack(false, true, false, false, armed))
            assertTrue(policy.shouldInterceptBack(false, false, true, false, armed))
        }
    }

    @Test
    fun portalRootIgnoresStaleWebViewHistoryAndReleasesDuringExitWindow() {
        val firstBack = 5_000L
        val deadline = firstBack + policy.EXIT_WINDOW_MS
        fun intercept(now: Long, until: Long) =
            policy.shouldInterceptBack(false, false, true, true, policy.isExitArmed(now, until))

        assertTrue(intercept(firstBack, 0L))
        assertFalse(intercept(firstBack + 1, deadline))
        assertFalse(intercept(firstBack + 1_999, deadline))
        assertTrue(intercept(firstBack + 2_000, deadline))
    }

    @Test
    fun portalRootRecognizesHomePathsAndExcludesIeltsView() {
        val origin = "https://imizuto.github.io"
        for (path in listOf("/", "/index.html", "/LinguaPath/", "/LinguaPath/index.html")) {
            assertTrue(policy.isPortalRootUrl(origin + path))
            assertTrue(policy.isPortalRootUrl(origin + path + "?source=app#other"))
            assertFalse(policy.isPortalRootUrl(origin + path + "?source=app#IELTS"))
        }
        assertFalse(policy.isPortalRootUrl(origin + "/LinguaPath/ielts/index.html"))
        assertFalse(policy.isPortalRootUrl(origin + "/LinguaPath/vocab/index.html"))
        assertFalse(policy.isPortalRootUrl(origin + "/LinguaPath/library/index.html"))
        assertFalse(policy.isPortalRootUrl(origin + "/LinguaPath"))
        assertFalse(policy.isPortalRootUrl(null))
        assertFalse(policy.isPortalRootUrl("invalid url"))
    }

    @Test
    fun resolvesCanonicalParentAcrossAllCourseTiers() {
        val base = "https://appassets.androidplatform.net/assets/www/"
        val prefix = "https://appassets.androidplatform.net/assets/www/"

        assertNull(policy.resolveParentUrl("${prefix}index.html", base))
        assertEquals("${prefix}index.html", policy.resolveParentUrl("${prefix}index.html#ielts", base))
        assertEquals("${prefix}index.html", policy.resolveParentUrl("${prefix}ielts/index.html", base))
        assertEquals("${prefix}index.html", policy.resolveParentUrl("${prefix}ielts/", base))
        assertEquals("${prefix}index.html", policy.resolveParentUrl("${prefix}hsk/index.html", base))
        assertEquals("${prefix}index.html", policy.resolveParentUrl("${prefix}toeic/index.html", base))
        assertEquals("${prefix}index.html", policy.resolveParentUrl("${prefix}tedtalks/index.html", base))
        assertEquals("${prefix}ielts/roadmap/index.html", policy.resolveParentUrl("${prefix}tedtalks/index.html?from=roadmap", base))
        assertEquals("${prefix}index.html", policy.resolveParentUrl("${prefix}vocab/index.html", base))
        assertEquals("${prefix}index.html", policy.resolveParentUrl("${prefix}vocab/", base))
        assertEquals("${prefix}index.html", policy.resolveParentUrl("${prefix}library/index.html", base))
        assertEquals("${prefix}index.html", policy.resolveParentUrl("${prefix}settings/index.html", base))
        assertEquals("${prefix}ielts/index.html", policy.resolveParentUrl("${prefix}ielts/roadmap/index.html", base))
        assertEquals("${prefix}ielts/index.html", policy.resolveParentUrl("${prefix}ielts/vocab/index.html", base))
        assertEquals("${prefix}ielts/roadmap/index.html", policy.resolveParentUrl("${prefix}ielts/vocab/index.html?from=roadmap", base))
        assertEquals("${prefix}hsk/index.html", policy.resolveParentUrl("${prefix}hsk/vocab/index.html", base))
        assertEquals("${prefix}hsk/index.html", policy.resolveParentUrl("${prefix}hsk/shooter/index.html", base))
        assertEquals("${prefix}hsk/roadmap/index.html", policy.resolveParentUrl("${prefix}hsk/vocab/index.html?from=roadmap", base))
    }

    @Test
    fun sameDocumentPathDistinguishesReplaceStateFromCrossPageNavigation() {
        val base = "https://imizuto.github.io/LinguaPath"
        assertTrue(policy.isSameDocumentPath("$base/vocab/index.html", "$base/vocab/index.html?lang=zh&deck=hsk1"))
        assertTrue(policy.isSameDocumentPath("$base/index.html", "$base/index.html#ielts"))
        assertTrue(policy.isSameDocumentPath("$base/", "$base/index.html"))
        assertTrue(policy.isSameDocumentPath(base, "$base/index.html?v=1"))

        assertFalse(policy.isSameDocumentPath("$base/vocab/index.html", "$base/index.html"))
        assertFalse(policy.isSameDocumentPath("$base/ielts/vocab/index.html", "$base/ielts/reading/index.html"))
        assertFalse(policy.isSameDocumentPath("http://imizuto.github.io/LinguaPath/", "$base/"))
        assertFalse(policy.isSameDocumentPath("https://evil.com/LinguaPath/", "$base/"))
        assertFalse(policy.isSameDocumentPath(null, "$base/"))
    }
}
