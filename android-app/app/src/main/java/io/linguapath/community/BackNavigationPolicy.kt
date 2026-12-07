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
        isPortalRoot: Boolean = false,
        isExitArmed: Boolean
    ): Boolean = hasCustomView || webCanHandleBack || (!isPortalRoot && webViewCanGoBack) || !isExitArmed

    fun isPortalRootUrl(url: String?): Boolean {
        if (url.isNullOrBlank()) return false
        val uri = runCatching { URI(url) }.getOrNull() ?: return false
        return uri.rawPath in setOf("/", "/index.html", "/LinguaPath/", "/LinguaPath/index.html") &&
            !uri.rawFragment.equals("ielts", ignoreCase = true)
    }

    /**
     * Resolves the canonical parent URL for hierarchical Up/Back navigation so course hubs
     * always return to the portal root and never jump back into previously visited lessons.
     */
    fun resolveParentUrl(currentUrl: String?, baseUrl: String): String? {
        if (currentUrl.isNullOrBlank()) return null
        val uri = runCatching { URI(currentUrl) }.getOrNull() ?: return null
        val base = runCatching { URI(baseUrl) }.getOrNull() ?: return null
        val basePrefix = (base.rawPath ?: "/").let { p ->
            val dir = if (p.endsWith("/")) p else p.substringBeforeLast('/', "") + "/"
            if (dir.startsWith("/")) dir else "/$dir"
        }
        val rawPath = uri.rawPath ?: "/"
        var rel = if (rawPath.startsWith(basePrefix, ignoreCase = true)) {
            rawPath.substring(basePrefix.length)
        } else {
            rawPath.removePrefix("/LinguaPath/").removePrefix("/")
        }
        rel = rel.trimStart('/').replace(Regex("index\\.html?$", RegexOption.IGNORE_CASE), "")
        val cameFromRoadmap = (uri.rawQuery ?: "").split('&').any {
            it.equals("from=roadmap", ignoreCase = true)
        }
        val baseRoot = base.resolve(basePrefix).toString()

        if (rel.isEmpty()) {
            return if (uri.rawFragment.equals("ielts", ignoreCase = true)) {
                "${baseRoot}index.html"
            } else {
                null
            }
        }

        if (rel.equals("tedtalks/", ignoreCase = true)) {
            return if (cameFromRoadmap) "${baseRoot}ielts/roadmap/index.html" else "${baseRoot}index.html"
        }
        if (rel.equals("hsk/", ignoreCase = true) ||
            rel.equals("toeic/", ignoreCase = true) ||
            rel.equals("library/", ignoreCase = true) ||
            rel.equals("settings/", ignoreCase = true)
        ) {
            return "${baseRoot}index.html"
        }

        val parts = rel.split('/').filter { it.isNotEmpty() }
        val course = parts.firstOrNull()?.lowercase().orEmpty()
        val sub = parts.getOrNull(1)?.lowercase().orEmpty()

        return when (course) {
            "ielts" -> when {
                sub == "roadmap" -> "${baseRoot}index.html#ielts"
                cameFromRoadmap -> "${baseRoot}ielts/roadmap/index.html"
                else -> "${baseRoot}index.html#ielts"
            }
            "hsk", "toeic" -> when {
                sub == "roadmap" -> "$baseRoot$course/index.html"
                cameFromRoadmap -> "$baseRoot$course/roadmap/index.html"
                else -> "$baseRoot$course/index.html"
            }
            else -> "${baseRoot}index.html"
        }
    }
}
