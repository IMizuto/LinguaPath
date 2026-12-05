package io.linguapath.community

import android.content.Context
import android.content.Intent
import androidx.core.content.ContextCompat
import org.json.JSONObject
import java.util.UUID

data class NativeMediaSnapshot(
    val id: String, val playing: Boolean = false, val buffering: Boolean = false,
    val ended: Boolean = false, val error: String? = null, val positionMs: Long = 0,
    val durationMs: Long = 0, val rate: Float = 1f
) {
    fun json() = JSONObject().put("id", id).put("playing", playing).put("buffering", buffering)
        .put("ended", ended).put("error", error ?: JSONObject.NULL).put("positionMs", positionMs)
        .put("durationMs", durationMs).put("rate", rate.toDouble())
}

// Commands and events stay on the main looper. Intent extras never contain a book or a chapter.
object NativePlaybackHub {
    const val MEDIA = "lp-native-media-state"
    const val ACTION = "lp-native-media-action"
    const val TTS = "lp-native-tts-state"
    const val STAGED = "lp-native-audio-staged"
    private var owner = 0L
    private var listener: ((String, JSONObject) -> Unit)? = null
    private var snapshot: NativeMediaSnapshot? = null
    private var speech: JSONObject? = null
    private var instance: MediaPlaybackService? = null
    private var launchToken: String? = null
    private val pending = ArrayDeque<JSONObject>()
    private var audioStore: NativeAudioStore? = null

    @Synchronized
    fun store(context: Context): NativeAudioStore = audioStore ?: NativeAudioStore(context.cacheDir).also { audioStore = it }

    fun listen(id: Long, callback: (String, JSONObject) -> Unit) { owner = id; listener = callback }
    fun unlisten(id: Long) { if (owner == id) listener = null }
    fun emit(type: String, detail: JSONObject) { listener?.invoke(type, detail) }
    fun publish(value: NativeMediaSnapshot?) {
        snapshot = value
        if (value != null) emit(MEDIA, value.json())
    }
    fun tts(playing: Boolean, index: Int, total: Int, error: String?) {
        val value = JSONObject().put("playing", playing).put("index", index).put("total", total)
            .put("error", error ?: JSONObject.NULL)
        speech = value.takeIf { playing }
        emit(TTS, value)
    }
    fun replay() {
        snapshot?.let { emit(MEDIA, it.json()) }
        speech?.let { emit(TTS, it) }
    }
    fun isActivelyPlaying() = launchToken != null || instance?.ongoing() == true

    fun submit(context: Context, command: JSONObject) {
        val service = instance
        if (service != null) {
            service.execute(command)
            return
        }
        if (launchToken != null) {
            pending.addLast(command)
            return
        }
        val action = command.optString("action")
        if (action !in setOf("playUrl", "playStaged", "ttsSpeakQueue")) return
        val token = UUID.randomUUID().toString()
        launchToken = token
        pending.addLast(command)
        val intent = Intent(context, MediaPlaybackService::class.java).setAction(token)
        try {
            ContextCompat.startForegroundService(context, intent)
        } catch (_: IllegalStateException) {
            launchToken = null
            pending.clear()
            if (action == "ttsSpeakQueue") tts(false, 0, 0, "foreground_unavailable")
            else emit(MEDIA, NativeMediaSnapshot(command.optString("id"), error = "foreground_unavailable").json())
        }
    }

    fun accept(token: String?, service: MediaPlaybackService): List<JSONObject>? {
        if (token == null || token != launchToken) return null
        launchToken = null
        instance = service
        return pending.toList().also { pending.clear() }
    }

    fun detach(service: MediaPlaybackService) {
        if (instance === service) {
            instance = null
            snapshot = null
            speech = null
        }
    }
}
