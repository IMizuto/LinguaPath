package io.linguapath.community

import java.io.File
import java.nio.file.AtomicMoveNotSupportedException
import java.nio.file.Files
import java.nio.file.StandardCopyOption
import java.util.Base64

class NativeAudioStore(cacheDir: File, private val fileLimit: Long = 60L shl 20, private val folderLimit: Long = 150L shl 20) {
    private val dir = File(cacheDir, "native_audio")
    private val pending = mutableMapOf<String, File>()

    init {
        dir.mkdirs()
        dir.listFiles()?.filter { it.extension == "part" }?.forEach { it.delete() }
        makeRoom(0, null)
    }

    @Synchronized
    fun begin(id: String, ext: String): Boolean {
        if (!NativeMediaUtils.isValidStagedAudioId(id)) return false
        val target = File(dir, id + "." + NativeMediaUtils.sanitizeAudioExtension(ext))
        val part = partial(id)
        pending.remove(id)
        return runCatching {
            dir.mkdirs()
            part.outputStream().close()
            pending[id] = target
            true
        }.getOrDefault(false)
    }

    @Synchronized
    fun appendChunk(id: String, base64Chunk: String): Boolean {
        val target = pending[id] ?: return false
        val part = partial(id)
        val ok = runCatching {
            require(base64Chunk.isNotEmpty() && base64Chunk.length <= 256 * 1024)
            val bytes = Base64.getDecoder().decode(base64Chunk)
            require(part.isFile && part.length() + bytes.size <= fileLimit && makeRoom(bytes.size.toLong(), target))
            part.appendBytes(bytes)
            true
        }.getOrDefault(false)
        if (!ok) {
            pending.remove(id)
            part.delete()
        }
        return ok
    }

    @Synchronized
    fun finish(id: String): Boolean {
        val target = pending.remove(id) ?: return false
        val part = partial(id)
        return runCatching {
            require(part.length() in 1..fileLimit)
            try {
                Files.move(part.toPath(), target.toPath(), StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING)
            } catch (_: AtomicMoveNotSupportedException) {
                Files.move(part.toPath(), target.toPath(), StandardCopyOption.REPLACE_EXISTING)
            }
            dir.listFiles()?.filter { it.nameWithoutExtension == id && it != target }?.forEach { it.delete() }
            target.setLastModified(System.currentTimeMillis())
            true
        }.getOrElse { part.delete(); false }
    }

    @Synchronized
    fun resolveFile(id: String): File? {
        if (!NativeMediaUtils.isValidStagedAudioId(id)) return null
        return dir.listFiles()?.firstOrNull { it.nameWithoutExtension == id && it.extension != "part" && it.isFile }
            ?.also { it.setLastModified(System.currentTimeMillis()) }
    }

    private fun partial(id: String) = File(dir, "$id.part")

    private fun makeRoom(extra: Long, protected: File?): Boolean {
        val files = dir.listFiles().orEmpty()
        var total = files.sumOf { it.length() } + extra
        if (total <= folderLimit) return true
        for (file in files.filter { it.extension != "part" && it != protected }.sortedBy { it.lastModified() }) {
            val size = file.length()
            if (file.delete()) total -= size
            if (total <= folderLimit) return true
        }
        return false
    }
}
