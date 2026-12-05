package io.linguapath.community

import java.net.URI

object BackNavigationPolicy {
    const val EXIT_WINDOW_MS = 2_000L

    fun isExitArmed(nowElapsedMs: Long, armedUntilElapsedMs: Long): Boolean =
        nowElapsedMs < armedUntilElapsedMs

    fun shouldInterceptBack(
        hasCustomView: Boolean,
        webCanHandleBack: Boolean,
        webViewCanGoBack: Boolean,
        isExitArmed: Boolean
    ): Boolean = hasCustomView || webCanHandleBack || webViewCanGoBack || !isExitArmed

    fun isPortalRootUrl(url: String?): Boolean {
        if (url.isNullOrBlank()) return false
        val uri = runCatching { URI(url) }.getOrNull() ?: return false
        return uri.rawPath in setOf("/", "/index.html", "/LinguaPath/", "/LinguaPath/index.html") &&
            !uri.rawFragment.equals("ielts", ignoreCase = true)
    }
}
