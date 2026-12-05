package io.linguapath.community

import android.webkit.JavascriptInterface
import org.json.JSONObject

data class UpdateUiState(
    val state: String = "idle",
    val versionCode: Int = 0,
    val versionName: String = "",
    val notes: String = "",
    val progress: Int = 0,
    val message: String = "",
    val silent: Boolean = false
) {
    fun toJson(): String {
        return JSONObject().apply {
            put("state", state)
            put("versionCode", versionCode)
            put("versionName", versionName)
            put("notes", notes)
            put("progress", progress)
            put("message", message)
            put("silent", silent)
            put("currentVersionCode", BuildConfig.VERSION_CODE)
            put("currentVersionName", BuildConfig.VERSION_NAME)
        }.toString()
    }
}

class AndroidUpdaterBridge(private val host: Host) {
    interface Host {
        fun currentPageUrl(): String?
        fun currentUpdateState(): UpdateUiState
        fun onCheckUpdate(silent: Boolean)
        fun onDownloadAndInstall()
    }

    @JavascriptInterface
    fun getVersionJson(): String {
        if (!AndroidBridgeUtils.isAllowedAppOrigin(host.currentPageUrl(), BuildConfig.WEB_BASE_URL)) {
            return "{}"
        }
        return JSONObject().apply {
            put("versionCode", BuildConfig.VERSION_CODE)
            put("versionName", BuildConfig.VERSION_NAME)
            put("packageName", BuildConfig.APPLICATION_ID)
        }.toString()
    }

    @JavascriptInterface
    fun getStateJson(): String {
        if (!AndroidBridgeUtils.isAllowedAppOrigin(host.currentPageUrl(), BuildConfig.WEB_BASE_URL)) {
            return "{}"
        }
        return host.currentUpdateState().toJson()
    }

    @JavascriptInterface
    fun checkUpdate(silent: Boolean) {
        if (!AndroidBridgeUtils.isAllowedAppOrigin(host.currentPageUrl(), BuildConfig.WEB_BASE_URL)) {
            return
        }
        host.onCheckUpdate(silent)
    }

    @JavascriptInterface
    fun downloadAndInstall() {
        if (!AndroidBridgeUtils.isAllowedAppOrigin(host.currentPageUrl(), BuildConfig.WEB_BASE_URL)) {
            return
        }
        host.onDownloadAndInstall()
    }
}
