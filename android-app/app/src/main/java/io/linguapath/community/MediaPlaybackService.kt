package io.linguapath.community

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.ServiceInfo
import android.graphics.drawable.Icon
import android.media.AudioManager
import android.media.MediaMetadata
import android.media.session.MediaSession
import android.media.session.PlaybackState
import android.os.IBinder
import android.os.PowerManager
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat
import java.util.Locale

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

class MediaPlaybackService : Service() {
    private lateinit var mediaSession: MediaSession
    private lateinit var notificationManager: NotificationManager
    private var wakeLock: PowerManager.WakeLock? = null

    private var currentTitle: String = "LinguaPath"
    private var currentSubtitle: String = "Đang phát bài học âm thanh"
    private var isPlaying: Boolean = false
    private var noisyReceiverRegistered: Boolean = false

    private val becomingNoisyReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action == AudioManager.ACTION_AUDIO_BECOMING_NOISY && isPlaying) {
                applyPlaybackState(false)
                MediaCommandBus.dispatch("pause")
            }
        }
    }

    override fun onCreate() {
        super.onCreate()
        notificationManager = getSystemService(NotificationManager::class.java)
        ensureNotificationChannel()

        val powerManager = getSystemService(PowerManager::class.java)
        wakeLock = powerManager?.newWakeLock(
            PowerManager.PARTIAL_WAKE_LOCK,
            "${BuildConfig.APPLICATION_ID}:MediaPlaybackWakeLock"
        )?.apply {
            setReferenceCounted(false)
        }

        mediaSession = MediaSession(this, "LinguaPathMediaSession").apply {
            setCallback(object : MediaSession.Callback() {
                override fun onPlay() {
                    handleUserMediaAction("play")
                }

                override fun onPause() {
                    handleUserMediaAction("pause")
                }

                override fun onSkipToPrevious() {
                    handleUserMediaAction("previous")
                }

                override fun onSkipToNext() {
                    handleUserMediaAction("next")
                }

                override fun onStop() {
                    stopPlaybackService()
                    MediaCommandBus.dispatch("stop")
                }
            })
            isActive = true
        }
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_UPDATE -> {
                val nextPlaying = intent.getBooleanExtra(EXTRA_PLAYING, false)
                if (!MediaCommandBus.hasListener() || (!nextPlaying && !isRunning)) {
                    stopPlaybackService()
                } else {
                    currentTitle = MediaStateUtils.normalizeTitle(intent.getStringExtra(EXTRA_TITLE))
                    currentSubtitle = MediaStateUtils.normalizeSubtitle(intent.getStringExtra(EXTRA_SUBTITLE))
                    applyPlaybackState(nextPlaying)
                }
            }
            ACTION_PREV -> handleUserMediaAction("previous")
            ACTION_TOGGLE -> handleUserMediaAction("toggle")
            ACTION_NEXT -> handleUserMediaAction("next")
            ACTION_STOP -> {
                stopPlaybackService()
                MediaCommandBus.dispatch("stop")
            }
            else -> stopPlaybackService()
        }
        return START_NOT_STICKY
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onTaskRemoved(rootIntent: Intent?) {
        if (!isPlaying || !MediaCommandBus.hasListener()) {
            stopPlaybackService()
        }
        super.onTaskRemoved(rootIntent)
    }

    override fun onDestroy() {
        isRunning = false
        unregisterNoisyReceiver()
        releaseWakeLock()
        notificationManager.cancel(NOTIFICATION_ID)
        try {
            mediaSession.isActive = false
            mediaSession.release()
        } catch (_: Exception) {
        }
        super.onDestroy()
    }

    private fun handleUserMediaAction(action: String) {
        if (!isRunning || !MediaCommandBus.hasListener()) {
            stopPlaybackService()
            return
        }
        MediaCommandBus.dispatch(action)
    }

    private fun applyPlaybackState(playing: Boolean) {
        isPlaying = playing
        if (playing) {
            registerNoisyReceiver()
            acquireWakeLock()
        } else {
            unregisterNoisyReceiver()
            releaseWakeLock()
        }
        updateSessionAndNotification()
    }

    private fun updateSessionAndNotification() {
        val stateCode = if (isPlaying) PlaybackState.STATE_PLAYING else PlaybackState.STATE_PAUSED
        val state = PlaybackState.Builder()
            .setActions(
                PlaybackState.ACTION_PLAY or
                    PlaybackState.ACTION_PAUSE or
                    PlaybackState.ACTION_PLAY_PAUSE or
                    PlaybackState.ACTION_SKIP_TO_PREVIOUS or
                    PlaybackState.ACTION_SKIP_TO_NEXT or
                    PlaybackState.ACTION_STOP
            )
            .setState(stateCode, PlaybackState.PLAYBACK_POSITION_UNKNOWN, if (isPlaying) 1.0f else 0.0f)
            .build()
        mediaSession.setPlaybackState(state)

        val meta = MediaMetadata.Builder()
            .putString(MediaMetadata.METADATA_KEY_TITLE, currentTitle)
            .putString(MediaMetadata.METADATA_KEY_ARTIST, currentSubtitle)
            .putString(MediaMetadata.METADATA_KEY_ALBUM, "LinguaPath")
            .build()
        mediaSession.setMetadata(meta)

        if (isPlaying) {
            try {
                ServiceCompat.startForeground(
                    this,
                    NOTIFICATION_ID,
                    buildNotification(),
                    ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
                )
                isRunning = true
            } catch (_: Exception) {
                stopPlaybackService()
            }
        } else {
            ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_DETACH)
            notificationManager.notify(NOTIFICATION_ID, buildNotification())
        }
    }

    private fun buildNotification(): Notification {
        val openAppIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val contentPi = PendingIntent.getActivity(
            this,
            100,
            openAppIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val prevAction = Notification.Action.Builder(
            Icon.createWithResource(this, R.drawable.ic_media_prev),
            "Trước",
            serviceActionPendingIntent(ACTION_PREV, 101)
        ).build()

        val toggleIcon = if (isPlaying) R.drawable.ic_media_pause else R.drawable.ic_media_play
        val toggleLabel = if (isPlaying) "Tạm dừng" else "Phát"
        val toggleAction = Notification.Action.Builder(
            Icon.createWithResource(this, toggleIcon),
            toggleLabel,
            serviceActionPendingIntent(ACTION_TOGGLE, 102)
        ).build()

        val nextAction = Notification.Action.Builder(
            Icon.createWithResource(this, R.drawable.ic_media_next),
            "Tiếp",
            serviceActionPendingIntent(ACTION_NEXT, 103)
        ).build()

        val stopAction = Notification.Action.Builder(
            Icon.createWithResource(this, R.drawable.ic_media_close),
            "Đóng",
            serviceActionPendingIntent(ACTION_STOP, 104)
        ).build()

        return Notification.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_linguapath)
            .setContentTitle(currentTitle)
            .setContentText(currentSubtitle)
            .setContentIntent(contentPi)
            .setDeleteIntent(serviceActionPendingIntent(ACTION_STOP, 105))
            .setOnlyAlertOnce(true)
            .setOngoing(isPlaying)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .addAction(prevAction)
            .addAction(toggleAction)
            .addAction(nextAction)
            .addAction(stopAction)
            .setStyle(
                Notification.MediaStyle()
                    .setMediaSession(mediaSession.sessionToken)
                    .setShowActionsInCompactView(0, 1, 2)
            )
            .build()
    }

    private fun serviceActionPendingIntent(action: String, reqCode: Int): PendingIntent {
        val intent = Intent(this, MediaPlaybackService::class.java).apply {
            this.action = action
        }
        return PendingIntent.getService(
            this,
            reqCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
    }

    private fun ensureNotificationChannel() {
        val channel = NotificationChannel(
            CHANNEL_ID,
            "Phát âm thanh nền",
            NotificationManager.IMPORTANCE_LOW
        ).apply {
            description = "Giữ ổn định âm thanh TED Podcast, Audiobook và bài nghe khi khóa màn hình."
            setShowBadge(false)
        }
        notificationManager.createNotificationChannel(channel)
    }

    private fun registerNoisyReceiver() {
        if (noisyReceiverRegistered) return
        try {
            ContextCompat.registerReceiver(
                this,
                becomingNoisyReceiver,
                IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY),
                ContextCompat.RECEIVER_NOT_EXPORTED
            )
            noisyReceiverRegistered = true
        } catch (_: Exception) {
        }
    }

    private fun unregisterNoisyReceiver() {
        if (!noisyReceiverRegistered) return
        try {
            unregisterReceiver(becomingNoisyReceiver)
        } catch (_: Exception) {
        } finally {
            noisyReceiverRegistered = false
        }
    }

    private fun acquireWakeLock() {
        try {
            wakeLock?.acquire(WAKE_LOCK_TIMEOUT_MS)
        } catch (_: Exception) {
        }
    }

    private fun releaseWakeLock() {
        try {
            val wl = wakeLock ?: return
            if (wl.isHeld) {
                wl.release()
            }
        } catch (_: Exception) {
        }
    }

    private fun stopPlaybackService() {
        isPlaying = false
        isRunning = false
        mediaSession.isActive = false
        unregisterNoisyReceiver()
        releaseWakeLock()
        try {
            ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE)
        } catch (_: Exception) {
        }
        stopSelf()
    }

    companion object {
        @Volatile
        var isRunning: Boolean = false
            private set

        private const val CHANNEL_ID = "lp_media_playback"
        private const val NOTIFICATION_ID = 4102
        private const val WAKE_LOCK_TIMEOUT_MS = 2L * 60 * 60 * 1000L

        const val ACTION_UPDATE = "io.linguapath.community.media.UPDATE"
        const val ACTION_PREV = "io.linguapath.community.media.PREV"
        const val ACTION_TOGGLE = "io.linguapath.community.media.TOGGLE"
        const val ACTION_NEXT = "io.linguapath.community.media.NEXT"
        const val ACTION_STOP = "io.linguapath.community.media.STOP"

        const val EXTRA_PLAYING = "playing"
        const val EXTRA_TITLE = "title"
        const val EXTRA_SUBTITLE = "subtitle"
    }
}
