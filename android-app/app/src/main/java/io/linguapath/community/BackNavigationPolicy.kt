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
     * Checks whether two URLs refer to the same HTML document (ignoring query/hash),
     * so history.replaceState/pushState updates do not tear down the active WebMessage bridge.
     */
    fun isSameDocumentPath(prevUrl: String?, nextUrl: String?): Boolean {
        if (prevUrl.isNullOrBlank() || nextUrl.isNullOrBlank()) return false
        val prev = runCatching { URI(prevUrl.trim().replace(" ", "%20")).normalize() }.getOrNull() ?: return false
        val next = runCatching { URI(nextUrl.trim().replace(" ", "%20")).normalize() }.getOrNull() ?: return false
        val prevScheme = prev.scheme?.lowercase() ?: return false
        val nextScheme = next.scheme?.lowercase() ?: return false
        val prevHost = prev.host?.lowercase() ?: return false
        val nextHost = next.host?.lowercase() ?: return false
        if (prevScheme != nextScheme || prevHost != nextHost) return false
        if (effectivePort(prev, prevScheme) != effectivePort(next, nextScheme)) return false
        return canonicalDocPath(prev.rawPath) == canonicalDocPath(next.rawPath)
    }

    private fun effectivePort(uri: URI, scheme: String): Int {
        if (uri.port != -1) return uri.port
        return when (scheme) {
            "https" -> 443
            "http" -> 80
            else -> -1
        }
    }

    private fun canonicalDocPath(rawPath: String?): String {
        val p = rawPath.orEmpty().ifEmpty { "/" }
        val normalized = p.replace(Regex("/index\\.html?$", RegexOption.IGNORE_CASE), "/")
        return if (normalized == "/LinguaPath") "/LinguaPath/" else normalized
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
        if (rel.equals("ielts/", ignoreCase = true) ||
            rel.equals("hsk/", ignoreCase = true) ||
            rel.equals("toeic/", ignoreCase = true) ||
            rel.equals("vocab/", ignoreCase = true) ||
            rel.equals("library/", ignoreCase = true) ||
            rel.equals("settings/", ignoreCase = true)
        ) {
            return "${baseRoot}index.html"
        }

        val parts = rel.split('/').filter { it.isNotEmpty() }
        val course = parts.firstOrNull()?.lowercase().orEmpty()
        val sub = parts.getOrNull(1)?.lowercase().orEmpty()

        return when (course) {
            "ielts", "hsk", "toeic" -> when {
                sub == "roadmap" -> "$baseRoot$course/index.html"
                cameFromRoadmap -> "$baseRoot$course/roadmap/index.html"
                else -> "$baseRoot$course/index.html"
            }
            else -> "${baseRoot}index.html"
        }
    }
}
