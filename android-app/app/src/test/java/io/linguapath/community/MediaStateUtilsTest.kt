package io.linguapath.community

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Test

class MediaStateUtilsTest {
    @Test
    fun normalizeTitleAndSubtitleClampAndFallback() {
        assertEquals("LinguaPath", MediaStateUtils.normalizeTitle(null))
        assertEquals("LinguaPath", MediaStateUtils.normalizeTitle("   \n  "))
        assertEquals("TED Talk 01", MediaStateUtils.normalizeTitle("  TED   Talk\n01 "))
        assertEquals(100, MediaStateUtils.normalizeTitle("a".repeat(150)).length)

        assertEquals("Đang phát bài học âm thanh", MediaStateUtils.normalizeSubtitle(null))
        assertEquals("Đang phát bài học âm thanh", MediaStateUtils.normalizeSubtitle("   "))
        assertEquals("Podcast TED", MediaStateUtils.normalizeSubtitle("  Podcast   TED "))
        assertEquals(120, MediaStateUtils.normalizeSubtitle("b".repeat(180)).length)
    }

    @Test
    fun normalizeTitleAndSubtitleAtLengthLimits() {
        val title = "a".repeat(100)
        assertEquals(title, MediaStateUtils.normalizeTitle(title))
        assertEquals(title, MediaStateUtils.normalizeTitle(title + "b"))

        val subtitle = "b".repeat(120)
        assertEquals(subtitle, MediaStateUtils.normalizeSubtitle(subtitle))
        assertEquals(subtitle, MediaStateUtils.normalizeSubtitle(subtitle + "a"))
    }

    @Test
    fun normalizeTitleAndSubtitlePreserveWholeEmoji() {
        val emoji = "\uD83C\uDFB5"
        val titlePrefix = "a".repeat(99)
        val subtitlePrefix = "b".repeat(119)
        assertEquals(titlePrefix, MediaStateUtils.normalizeTitle(titlePrefix + emoji))
        assertEquals(subtitlePrefix, MediaStateUtils.normalizeSubtitle(subtitlePrefix + emoji))

        val titleWithEmoji = "a".repeat(98) + emoji
        val subtitleWithEmoji = "b".repeat(118) + emoji
        assertEquals(titleWithEmoji, MediaStateUtils.normalizeTitle(titleWithEmoji + "b"))
        assertEquals(subtitleWithEmoji, MediaStateUtils.normalizeSubtitle(subtitleWithEmoji + "a"))
    }

    @Test
    fun clearingOldMediaOwnerDoesNotRemoveCurrentListener() {
        val oldActions = mutableListOf<String>()
        val currentActions = mutableListOf<String>()
        MediaCommandBus.setListener(1L) { oldActions.add(it) }
        MediaCommandBus.setListener(2L) { currentActions.add(it) }
        try {
            MediaCommandBus.clearListener(1L)
            MediaCommandBus.dispatch("play")
            assertEquals(emptyList<String>(), oldActions)
            assertEquals(listOf("play"), currentActions)
        } finally {
            MediaCommandBus.clearListener(2L)
        }
        assertFalse(MediaCommandBus.hasListener())
    }

    @Test
    fun normalizeActionAcceptsKnownAndRejectsArbitraryInput() {
        assertEquals("play", MediaStateUtils.normalizeAction("PLAY"))
        assertEquals("pause", MediaStateUtils.normalizeAction(" pause "))
        assertEquals("toggle", MediaStateUtils.normalizeAction("Toggle"))
        assertEquals("previous", MediaStateUtils.normalizeAction("previous"))
        assertEquals("next", MediaStateUtils.normalizeAction("NEXT"))
        assertEquals("stop", MediaStateUtils.normalizeAction("stop"))

        assertNull(MediaStateUtils.normalizeAction(null))
        assertNull(MediaStateUtils.normalizeAction(""))
        assertNull(MediaStateUtils.normalizeAction("'; alert(1); //"))
        assertNull(MediaStateUtils.normalizeAction("seek"))
    }

    @Test
    fun pendingLaunchQueueRecoversAfterTimeoutAndBoundsPendingCommands() {
        val queue = PendingLaunchQueue<String>(timeoutMs = 8_000L, maxPending = 3)
        assertFalse(queue.isLaunching(1_000L))
        assertFalse(queue.enqueueIfLaunching("orphan", 1_000L))

        queue.beginLaunch("tok-1", "cmd-1", 1_000L)
        assertEquals(true, queue.isLaunching(5_000L))
        assertEquals(true, queue.enqueueIfLaunching("cmd-2", 5_000L))
        assertEquals(true, queue.enqueueIfLaunching("cmd-3", 5_500L))
        assertEquals(true, queue.enqueueIfLaunching("cmd-4", 6_000L))

        // Token sai không được xóa trạng thái đang khởi chạy
        assertNull(queue.accept("wrong-token"))
        // Quá hạn 8s tự giải phóng để phiên phát sau không bị treo vĩnh viễn
        assertFalse(queue.isLaunching(9_000L))
        assertNull(queue.accept("tok-1"))

        // Phiên mới gom đúng thứ tự và giới hạn kích thước maxPending = 3
        queue.beginLaunch("tok-2", "a", 10_000L)
        queue.enqueueIfLaunching("b", 10_100L)
        queue.enqueueIfLaunching("c", 10_200L)
        queue.enqueueIfLaunching("d", 10_300L)
        assertEquals(listOf("b", "c", "d"), queue.accept("tok-2"))
        assertFalse(queue.isLaunching(10_400L))
    }
}
