package io.linguapath.community

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class BackNavigationPolicyTest {
    private val policy = BackNavigationPolicy

    @Test
    fun internalBackTargetsKeepCallbackEnabledEvenDuringExitWindow() {
        for (armed in listOf(false, true)) {
            assertTrue(policy.shouldInterceptBack(true, false, false, armed))
            assertTrue(policy.shouldInterceptBack(false, true, false, armed))
            assertTrue(policy.shouldInterceptBack(false, false, true, armed))
        }
    }

    @Test
    fun rootReleasesBackToSystemOnlyDuringTwoSecondWindow() {
        val firstBack = 5_000L
        val deadline = firstBack + policy.EXIT_WINDOW_MS
        fun intercept(now: Long, until: Long) =
            policy.shouldInterceptBack(false, false, false, policy.isExitArmed(now, until))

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
        assertFalse(policy.isPortalRootUrl(origin + "/LinguaPath/library/index.html"))
        assertFalse(policy.isPortalRootUrl(origin + "/LinguaPath"))
        assertFalse(policy.isPortalRootUrl(null))
        assertFalse(policy.isPortalRootUrl("invalid url"))
    }
}
