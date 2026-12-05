package io.linguapath.community

import java.net.InetAddress
import java.net.URI
import java.util.Locale

object NativeMediaUtils {
    private val stagedId = Regex("[A-Za-z0-9_-]{1,64}")
    private val extensions = setOf("mp3", "m4a", "wav", "ogg", "aac", "flac", "mp4", "webm")

    fun isAllowedStreamUrl(rawUrl: String?): Boolean {
        val uri = runCatching { URI(rawUrl ?: return false) }.getOrNull() ?: return false
        if (!uri.scheme.equals("https", true) || uri.rawUserInfo != null) return false
        val host = uri.host?.lowercase(Locale.ROOT)?.trimEnd('.')?.removeSurrounding("[", "]").orEmpty()
        if (host.isEmpty() || host == "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) return false
        if (':' in host) {
            if ('%' in host) return false
            val ip = runCatching { InetAddress.getByName(host) }.getOrNull() ?: return false
            return !ip.isAnyLocalAddress && !ip.isLoopbackAddress && !ip.isLinkLocalAddress &&
                !ip.isSiteLocalAddress && (ip.address.size != 16 || (ip.address[0].toInt() and 0xfe) != 0xfc) &&
                (ip.address.size != 4 || ip.address[0].toInt() != 0)
        }
        val parts = host.split('.')
        if (!parts.all { it.all(Char::isDigit) || it.startsWith("0x") }) return true
        if (parts.size != 4 || parts.any { it.length > 1 && it.startsWith('0') }) return false
        val octets = parts.map { it.toIntOrNull()?.takeIf { n -> n in 0..255 } ?: return false }
        val (first, second) = octets
        return first !in setOf(0, 10, 127) && !(first == 192 && second == 168) &&
            !(first == 169 && second == 254) && !(first == 172 && second in 16..31)
    }

    fun isValidStagedAudioId(rawId: String?) = rawId != null && stagedId.matches(rawId)

    fun sanitizeAudioExtension(rawExt: String?): String =
        rawExt?.trim()?.removePrefix(".")?.lowercase(Locale.ROOT)?.takeIf { it in extensions } ?: "mp3"

    fun clampPlaybackRate(rate: Float) = if (rate.isFinite()) rate.coerceIn(0.5f, 2.5f) else 1f

    fun clampPositionMs(posMs: Long, durationMs: Long): Long =
        posMs.coerceAtLeast(0L).let { if (durationMs > 0) it.coerceAtMost(durationMs) else it }

    fun normalizeAbLoop(startMs: Long, endMs: Long): Pair<Long, Long>? =
        if (startMs >= 0 && endMs >= startMs && endMs - startMs >= 250) startMs to endMs else null
}
