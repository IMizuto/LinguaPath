package io.linguapath.community

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import java.util.Locale

class NativeTtsManager(context: Context, private val state: (Boolean, Int, Int, String?) -> Unit) {
    private data class Queue(val chunks: List<String>, val locale: Locale, val rate: Float)

    private val main = Handler(Looper.getMainLooper())
    private val audio = context.getSystemService(AudioManager::class.java)
    private val attributes = AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build()
    private val lock = context.getSystemService(PowerManager::class.java)
        .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "LinguaPath:ChapterSpeech").apply { setReferenceCounted(false) }
    private var focus: AudioFocusRequest? = null
    private var ready: Boolean? = null
    private var released = false
    private var sessionId = 0L
    private var index = 0
    private var queue: Queue? = null
    private val tts = TextToSpeech(context.applicationContext) { status ->
        main.post {
            if (!released) {
                ready = status == TextToSpeech.SUCCESS
                queue?.let { start(it) }
            }
        }
    }

    init {
        tts.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
            override fun onStart(utteranceId: String?) = progress(utteranceId, false, null)
            override fun onDone(utteranceId: String?) = progress(utteranceId, true, null)
            @Deprecated("Android callback")
            override fun onError(utteranceId: String?) = progress(utteranceId, true, "tts_error")
        })
    }

    private fun progress(id: String?, done: Boolean, error: String?) {
        main.post {
            val q = queue ?: return@post
            val prefix = "lp_tts_${sessionId}_"
            if (id == null || !id.startsWith(prefix)) return@post
            index = id.removePrefix(prefix).toIntOrNull() ?: return@post
            if (error != null || (done && index == q.chunks.lastIndex)) finish(error)
            else if (!done) state(true, index, q.chunks.size, null)
        }
    }

    fun isSpeaking() = queue != null

    fun speakQueue(chunks: List<String>, langTag: String, rate: Float) {
        stop()
        val lines = chunks.asSequence().map { it.trim().take(1000) }.filter { it.isNotEmpty() }.take(400).toList()
        if (released || lines.isEmpty()) {
            state(false, 0, 0, "empty_queue")
            return
        }
        val q = Queue(lines, Locale.forLanguageTag(langTag), NativeMediaUtils.clampPlaybackRate(rate))
        sessionId++
        index = 0
        queue = q
        lock.acquire(2L * 60 * 60 * 1000)
        state(true, 0, lines.size, null)
        if (ready != null) start(q)
    }

    private fun start(q: Queue) {
        if (ready != true || tts.setLanguage(q.locale) < 0) {
            finish("tts_language_unavailable")
            return
        }
        val owner = sessionId
        val request = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN).setAudioAttributes(attributes)
            .setOnAudioFocusChangeListener({ change ->
                if (owner == sessionId && change < 0) stop()
            }, main).build()
        if (audio.requestAudioFocus(request) != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) {
            finish("audio_focus_denied")
            return
        }
        focus = request
        tts.setAudioAttributes(attributes)
        tts.setSpeechRate(q.rate)
        for ((idx, line) in q.chunks.withIndex()) {
            if (tts.speak(line, TextToSpeech.QUEUE_ADD, null, "lp_tts_${sessionId}_$idx") == TextToSpeech.ERROR) {
                finish("tts_error")
                return
            }
        }
    }

    private fun finish(error: String?) {
        val q = queue ?: return
        queue = null
        sessionId++
        tts.stop()
        focus?.let { audio.abandonAudioFocusRequest(it) }
        focus = null
        if (lock.isHeld) lock.release()
        state(false, index, q.chunks.size, error)
    }

    fun stop() = finish(null)

    fun release() {
        released = true
        stop()
        tts.shutdown()
    }
}
