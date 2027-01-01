package io.linguapath.community

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Intent
import android.content.pm.ServiceInfo
import android.net.Uri
import android.os.Handler
import android.os.Looper
import androidx.annotation.OptIn
import androidx.core.app.ServiceCompat
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.ForwardingPlayer
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.session.DefaultMediaNotificationProvider
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService
import java.util.Locale
import java.util.UUID
import org.json.JSONObject

object MediaStateUtils {
    private val VALID_ACTIONS = setOf("play", "pause", "toggle", "previous", "next", "stop")

    fun normalizeTitle(raw: String?): String {
        val cleaned = (raw ?: "").trim().replace(Regex("\\s+"), " ")
        if (cleaned.isEmpty()) return "LinguaPath"
        return safeTake(cleaned, 100)
    }

    fun normalizeSubtitle(raw: String?): String {
        val cleaned = (raw ?: "").trim().replace(Regex("\\s+"), " ")
        if (cleaned.isEmpty()) return "Đang phát bài học âm thanh"
        return safeTake(cleaned, 120)
    }

    private fun safeTake(str: String, maxChars: Int): String {
        if (str.length <= maxChars) return str
        val end = if (Character.isHighSurrogate(str[maxChars - 1])) maxChars - 1 else maxChars
        return str.substring(0, end)
    }

    fun normalizeAction(raw: String?): String? {
        val key = (raw ?: "").trim().lowercase(Locale.ROOT)
        return if (key in VALID_ACTIONS) key else null
    }
}

object MediaCommandBus {
    @Volatile
    private var ownerId: Long = 0L

    @Volatile
    private var listener: ((String) -> Unit)? = null

    @Synchronized
    fun setListener(owner: Long, cb: (String) -> Unit) {
        ownerId = owner
        listener = cb
    }

    @Synchronized
    fun clearListener(owner: Long) {
        if (ownerId == owner) {
            ownerId = 0L
            listener = null
        }
    }

    fun hasListener(): Boolean = listener != null

    fun dispatch(action: String) {
        val safe = MediaStateUtils.normalizeAction(action) ?: return
        listener?.invoke(safe)
    }
}

@OptIn(UnstableApi::class)
class MediaPlaybackService : MediaSessionService() {
    private lateinit var exoPlayer: ExoPlayer
    private lateinit var controls: SessionPlayer
    private lateinit var mediaSession: MediaSession
    private lateinit var ttsManager: NativeTtsManager
    private lateinit var openApp: PendingIntent
    private val stopSpeechToken = UUID.randomUUID().toString()
    private val main = Handler(Looper.getMainLooper())
    private var abLoop: Pair<Long, Long>? = null
    private var releasing = false
    private val ticker = object : Runnable {
        override fun run() {
            if (!exoPlayer.isPlaying) return
            checkLoop()
            publish()
            main.postDelayed(this, 400)
        }
    }

    private inner class SessionPlayer : ForwardingPlayer(exoPlayer) {
        private val skips = intArrayOf(Player.COMMAND_SEEK_TO_NEXT, Player.COMMAND_SEEK_TO_NEXT_MEDIA_ITEM,
            Player.COMMAND_SEEK_TO_PREVIOUS, Player.COMMAND_SEEK_TO_PREVIOUS_MEDIA_ITEM)
        private val listeners = mutableMapOf<Player.Listener, Player.Listener>()
        var allowSkip = false
            set(value) {
                if (field == value) return
                field = value
                for (listener in listeners.keys.toList()) listener.onAvailableCommandsChanged(availableCommands)
            }
        override fun getAvailableCommands(): Player.Commands {
            val builder = super.getAvailableCommands().buildUpon()
            for (command in skips) if (allowSkip) builder.add(command) else builder.remove(command)
            return builder.build()
        }
        override fun addListener(listener: Player.Listener) {
            if (listeners.containsKey(listener)) return
            val forwarding = object : Player.Listener by listener {
                override fun onAvailableCommandsChanged(commands: Player.Commands) {
                    listener.onAvailableCommandsChanged(this@SessionPlayer.availableCommands)
                }
            }
            listeners[listener] = forwarding
            super.addListener(forwarding)
        }
        override fun removeListener(listener: Player.Listener) {
            listeners.remove(listener)?.let { super.removeListener(it) }
        }
        override fun isCommandAvailable(command: Int) = availableCommands.contains(command)
        override fun play() { ttsManager.stop(); super.play() }
        override fun setPlayWhenReady(playWhenReady: Boolean) {
            if (playWhenReady) ttsManager.stop()
            super.setPlayWhenReady(playWhenReady)
        }
        override fun seekToNext() = skip("next")
        override fun seekToNextMediaItem() = skip("next")
        override fun seekToPrevious() = skip("previous")
        override fun seekToPreviousMediaItem() = skip("previous")
        private fun skip(action: String) {
            if (allowSkip) {
                MediaCommandBus.dispatch(action)
                NativePlaybackHub.emit(NativePlaybackHub.ACTION, JSONObject().put("action", action)
                    .put("id", exoPlayer.currentMediaItem?.mediaId))
            }
        }
    }

    override fun onCreate() {
        super.onCreate()
        openApp = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java)
            .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP), PendingIntent.FLAG_IMMUTABLE)
        getSystemService(NotificationManager::class.java).createNotificationChannel(
            NotificationChannel(CHANNEL, "Phát âm thanh nền", NotificationManager.IMPORTANCE_LOW))
        setMediaNotificationProvider(DefaultMediaNotificationProvider.Builder(this)
            .setChannelId(CHANNEL).setNotificationId(NOTIFICATION_ID).build())
        exoPlayer = ExoPlayer.Builder(this)
            .setAudioAttributes(AudioAttributes.Builder().setUsage(C.USAGE_MEDIA)
                .setContentType(C.AUDIO_CONTENT_TYPE_SPEECH).build(), true)
            .setHandleAudioBecomingNoisy(true).setWakeMode(C.WAKE_MODE_NETWORK).build()
        exoPlayer.trackSelectionParameters = exoPlayer.trackSelectionParameters.buildUpon()
            .setTrackTypeDisabled(C.TRACK_TYPE_VIDEO, true).build()
        ttsManager = NativeTtsManager(this) { playing, index, total, error ->
            NativePlaybackHub.tts(playing, index, total, error)
            if (!playing && !releasing) {
                ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE)
                triggerNotificationUpdate()
                main.post { if (!releasing && !ttsManager.isSpeaking() && exoPlayer.mediaItemCount == 0) finishService() }
            }
        }
        controls = SessionPlayer()
        mediaSession = MediaSession.Builder(this, controls).setSessionActivity(openApp)
            .setCallback(object : MediaSession.Callback {
                override fun onConnect(session: MediaSession, controller: MediaSession.ControllerInfo): MediaSession.ConnectionResult {
                    if (!controller.isTrusted) return MediaSession.ConnectionResult.reject()
                    val commands = MediaSession.ConnectionResult.DEFAULT_PLAYER_COMMANDS.buildUpon()
                        .remove(Player.COMMAND_CHANGE_MEDIA_ITEMS).remove(Player.COMMAND_SET_MEDIA_ITEM).build()
                    return MediaSession.ConnectionResult.AcceptedResultBuilder(session).setAvailablePlayerCommands(commands).build()
                }
            }).build()
        addSession(mediaSession)
        exoPlayer.addListener(object : Player.Listener {
            override fun onEvents(player: Player, events: Player.Events) {
                if (releasing) return
                if (player.playbackState == Player.STATE_ENDED && player.playWhenReady) checkLoop()
                publish()
                if (events.contains(Player.EVENT_IS_PLAYING_CHANGED)) {
                    main.removeCallbacks(ticker)
                    if (player.isPlaying) main.postDelayed(ticker, 400)
                }
            }
        })
    }

    override fun onGetSession(controllerInfo: MediaSession.ControllerInfo) = mediaSession

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == stopSpeechToken) {
            ttsManager.stop()
            return START_NOT_STICKY
        }
        val commands = NativePlaybackHub.accept(intent?.action, this)
        if (commands == null) {
            if (intent?.getBooleanExtra(EXTRA_STARTED_FOREGROUND, false) == true) {
                foreground("Đang chuẩn bị âm thanh")
                if (!ongoing() && exoPlayer.mediaItemCount == 0) finishService()
                return START_NOT_STICKY
            }
            return super.onStartCommand(intent, flags, startId)
        }
        foreground("Đang chuẩn bị âm thanh")
        commands.forEach(::execute)
        if (!ttsManager.isSpeaking() && exoPlayer.mediaItemCount == 0) finishService()
        return START_NOT_STICKY
    }

    private fun foreground(label: String, speech: Boolean = false) {
        val notification = Notification.Builder(this, CHANNEL).setSmallIcon(R.drawable.ic_stat_linguapath)
            .setContentTitle("LinguaPath").setContentText(label).setContentIntent(openApp).setOnlyAlertOnce(true)
        if (speech) {
            val stop = PendingIntent.getService(this, 1, Intent(this, MediaPlaybackService::class.java)
                .setAction(stopSpeechToken), PendingIntent.FLAG_IMMUTABLE)
            notification.addAction(Notification.Action.Builder(android.graphics.drawable.Icon.createWithResource(
                this, R.drawable.ic_media_close), "Dừng đọc", stop).build())
        }
        try {
            ServiceCompat.startForeground(this, NOTIFICATION_ID, notification.build(), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK)
        } catch (_: Exception) {
        }
    }

    override fun onUpdateNotification(session: MediaSession, startInForegroundRequired: Boolean) {
        if (!ttsManager.isSpeaking()) super.onUpdateNotification(session, startInForegroundRequired)
    }

    fun ongoing() = ttsManager.isSpeaking() || (exoPlayer.playWhenReady &&
        exoPlayer.playbackState != Player.STATE_IDLE && exoPlayer.playbackState != Player.STATE_ENDED)

    fun execute(spec: JSONObject) {
        when (val action = spec.optString("action")) {
            ACTION_PLAY_URL, ACTION_PLAY_STAGED -> play(spec, action == ACTION_PLAY_STAGED)
            ACTION_PAUSE -> exoPlayer.pause()
            ACTION_RESUME -> {
                if (exoPlayer.mediaItemCount == 0) return
                ttsManager.stop()
                if (exoPlayer.playbackState == Player.STATE_ENDED) exoPlayer.seekTo(0)
                if (exoPlayer.playbackState == Player.STATE_IDLE) exoPlayer.prepare()
                exoPlayer.play()
            }
            ACTION_STOP -> {
                exoPlayer.pause()
                exoPlayer.stop()
                publish()
                exoPlayer.clearMediaItems()
                abLoop = null
                NativePlaybackHub.publish(null)
                if (!ttsManager.isSpeaking()) finishService()
            }
            ACTION_SEEK -> exoPlayer.seekTo(NativeMediaUtils.clampPositionMs(spec.optLong("posMs"), exoPlayer.duration))
            ACTION_SET_RATE -> exoPlayer.setPlaybackSpeed(rate(spec))
            ACTION_SET_AB -> abLoop = NativeMediaUtils.normalizeAbLoop(spec.optLong("startMs", -1), spec.optLong("endMs", -1))
            ACTION_CLEAR_AB -> abLoop = null
            ACTION_TTS_SPEAK -> {
                val chunks = spec.optJSONArray("chunks")
                val lines = List(minOf(chunks?.length() ?: 0, 400)) { chunks!!.optString(it) }
                exoPlayer.pause()
                ttsManager.stop()
                foreground("Đang đọc chương", speech = true)
                ttsManager.speakQueue(lines, spec.optString("langTag", "en-US"), rate(spec))
            }
            ACTION_TTS_STOP -> ttsManager.stop()
        }
    }

    private fun play(spec: JSONObject, staged: Boolean) {
        val id = spec.optString("id").take(256)
        val uri = if (staged) NativePlaybackHub.store(this).resolveFile(spec.optString("stagedId"))?.let(Uri::fromFile)
            else spec.optString("url").takeIf(NativeMediaUtils::isAllowedStreamUrl)?.let(Uri::parse)
        if (id.isBlank() || uri == null) {
            NativePlaybackHub.emit(NativePlaybackHub.MEDIA, NativeMediaSnapshot(id,
                error = if (staged) "missing_staged_audio" else "invalid_stream").json())
            return
        }
        ttsManager.stop()
        abLoop = null
        controls.allowSkip = spec.optBoolean("allowSkip")
        val meta = MediaMetadata.Builder().setTitle(MediaStateUtils.normalizeTitle(spec.optString("title")))
            .setArtist(MediaStateUtils.normalizeSubtitle(spec.optString("subtitle")))
        spec.optString("artworkUrl").takeIf(NativeMediaUtils::isAllowedStreamUrl)?.let { meta.setArtworkUri(Uri.parse(it)) }
        val item = MediaItem.Builder().setMediaId(id).setUri(uri).setMediaMetadata(meta.build())
        if (spec.optBoolean("hls")) item.setMimeType("application/x-mpegURL")
        exoPlayer.setMediaItem(item.build(), spec.optLong("startMs").coerceAtLeast(0L))
        exoPlayer.setPlaybackSpeed(rate(spec))
        exoPlayer.prepare()
        exoPlayer.play()
    }

    private fun rate(spec: JSONObject) = NativeMediaUtils.clampPlaybackRate(spec.optDouble("rate", 1.0).toFloat())

    private fun checkLoop() {
        val (a, b) = abLoop ?: return
        if (exoPlayer.currentPosition >= b) exoPlayer.seekTo(a)
    }

    private fun publish() {
        val id = exoPlayer.currentMediaItem?.mediaId ?: return
        NativePlaybackHub.publish(NativeMediaSnapshot(id, exoPlayer.isPlaying,
            exoPlayer.playWhenReady && exoPlayer.playbackState == Player.STATE_BUFFERING,
            exoPlayer.playbackState == Player.STATE_ENDED, exoPlayer.playerError?.errorCodeName,
            exoPlayer.currentPosition.coerceAtLeast(0), exoPlayer.duration.coerceAtLeast(0),
            exoPlayer.playbackParameters.speed))
    }

    private fun finishService() {
        NativePlaybackHub.detach(this)
        ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    override fun onTaskRemoved(rootIntent: Intent?) {
        if (!ongoing()) finishService()
    }

    override fun onDestroy() {
        releasing = true
        main.removeCallbacksAndMessages(null)
        ttsManager.release()
        NativePlaybackHub.detach(this)
        mediaSession.release()
        exoPlayer.release()
        super.onDestroy()
    }

    companion object {
        private const val NOTIFICATION_ID = 4103
        private const val CHANNEL = "lp_native_playback"
        const val EXTRA_STARTED_FOREGROUND = "started_foreground"
        const val ACTION_PLAY_URL = "playUrl"
        const val ACTION_PLAY_STAGED = "playStaged"
        const val ACTION_PAUSE = "pause"
        const val ACTION_RESUME = "resume"
        const val ACTION_STOP = "stop"
        const val ACTION_SEEK = "seekTo"
        const val ACTION_SET_RATE = "setRate"
        const val ACTION_SET_AB = "setAbLoop"
        const val ACTION_CLEAR_AB = "clearAbLoop"
        const val ACTION_TTS_SPEAK = "ttsSpeakQueue"
        const val ACTION_TTS_STOP = "ttsStop"
    }
}
