package io.linguapath.community

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.ClipData
import android.content.Intent
import android.content.pm.PackageManager
import android.content.res.ColorStateList
import android.graphics.Bitmap
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.SystemClock
import android.provider.MediaStore
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.PermissionRequest
import android.webkit.ServiceWorkerClient
import android.webkit.ServiceWorkerController
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.ProgressBar
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.JavaScriptReplyProxy
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import java.io.File
import java.net.URI
import java.nio.charset.StandardCharsets
import java.util.Locale
import java.util.concurrent.atomic.AtomicLong
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject

private class AppServiceWorkerClient(private val cache: DiskWebCache) : ServiceWorkerClient() {
    override fun shouldInterceptRequest(request: WebResourceRequest): WebResourceResponse? {
        val url = request.url?.toString() ?: return null
        if (!cache.shouldHandle(url, request.method ?: "GET")) {
            return null
        }
        return cache.intercept(request)
    }
}

class MainActivity : ComponentActivity(), AndroidBridge.Host, AndroidUpdaterBridge.Host {
    private sealed class PendingSavePayload {
        data class Text(val filename: String, val content: String, val mimeType: String) : PendingSavePayload()
        data class LocalFile(val filename: String, val file: File, val mimeType: String) : PendingSavePayload()
    }

    private lateinit var rootContainer: FrameLayout
    private lateinit var webView: WebView
    private lateinit var progressBar: ProgressBar
    private lateinit var fullscreenContainer: FrameLayout
    private lateinit var diskWebCache: DiskWebCache
    private lateinit var androidBridge: AndroidBridge
    private lateinit var updater: Updater
    private lateinit var updaterBridge: AndroidUpdaterBridge
    private lateinit var backCallback: OnBackPressedCallback
    @Volatile private var webCanHandleBack: Boolean = false
    @Volatile private var webIsPortalRoot: Boolean = true
    private var exitArmedUntilElapsedMs: Long = 0L
    private var exitArmResetJob: Job? = null
    private var backDispatchInFlight: Boolean = false
    private var documentGeneration = 0L
    private var mediaToken = java.util.UUID.randomUUID().toString()
    private val stageWorker = java.util.concurrent.Executors.newSingleThreadExecutor()

    private val activityScope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private val activityOwnerId: Long = nextOwnerId.incrementAndGet()

    @Volatile
    private var currentMainUrl: String = BuildConfig.WEB_BASE_URL
    @Volatile
    private var updateState: UpdateUiState = UpdateUiState()
    @Volatile
    private var mainReplyProxy: JavaScriptReplyProxy? = null
    private var latestUpdateInfo: UpdateInfo? = null
    private var isUpdateBusy: Boolean = false
    private var activeCheckSilent: Boolean = false
    private var pendingUpdateRestore: Job? = null
    private var lastFailedUrl: String = BuildConfig.WEB_BASE_URL
    private var askedNotificationPermission: Boolean = false
    private var usingWebMessageBridge: Boolean = false

    private var customView: View? = null
    private var customViewCallback: WebChromeClient.CustomViewCallback? = null

    private var pendingPermissionRequest: PermissionRequest? = null
    private var filePathCallback: ValueCallback<Array<Uri>>? = null
    private var pendingSavePayload: PendingSavePayload? = null

    private val audioPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        val req = pendingPermissionRequest
        pendingPermissionRequest = null
        if (req != null) {
            if (granted) {
                req.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))
            } else {
                req.deny()
                Toast.makeText(
                    this,
                    "Cần cấp quyền Micro để luyện nói và chấm phát âm.",
                    Toast.LENGTH_SHORT
                ).show()
            }
        }
    }

    private val notificationPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { _ ->
        // Người dùng có thể tắt thông báo; dịch vụ mediaPlayback vẫn giữ chạy nền ổn định
    }

    private var fileChooserSeq: Long = 0L
    private var activeFileChooserSeq: Long = 0L
    private var fileChooserLauncher: androidx.activity.result.ActivityResultLauncher<Intent>? = null
    private var pendingCameraOutputUri: Uri? = null
    private var pendingCameraFile: File? = null
    private val chooserKeyPrefix = "fileChooser-" + java.util.UUID.randomUUID()

    private fun clearPendingCameraCapture() {
        runCatching { pendingCameraFile?.delete() }
        pendingCameraFile = null
        pendingCameraOutputUri = null
    }

    private fun cleanupStaleOcrCaptures() {
        val dir = File(cacheDir, "ocr-captures")
        if (!dir.isDirectory) return
        val cutoff = System.currentTimeMillis() - 15 * 60 * 1000L
        dir.listFiles()?.forEach { file ->
            if (file.isFile && file.lastModified() < cutoff) {
                runCatching { file.delete() }
            }
        }
    }

    private fun finishFileChooser(seq: Long, result: androidx.activity.result.ActivityResult) {
        if (seq != activeFileChooserSeq) return
        activeFileChooserSeq = 0L
        fileChooserLauncher?.unregister()
        fileChooserLauncher = null
        val capturedUri = pendingCameraOutputUri
        val capturedFile = pendingCameraFile
        pendingCameraOutputUri = null
        pendingCameraFile = null
        val callback = filePathCallback
        filePathCallback = null
        if (callback == null) {
            runCatching { capturedFile?.delete() }
            return
        }

        if (result.resultCode != Activity.RESULT_OK) {
            runCatching { capturedFile?.delete() }
            callback.onReceiveValue(null)
            return
        }

        val uris = mutableListOf<Uri>()
        val data = result.data
        val clip = data?.clipData
        if (clip != null && clip.itemCount > 0) {
            for (i in 0 until clip.itemCount) {
                clip.getItemAt(i)?.uri?.let { uris.add(it) }
            }
        } else {
            data?.data?.let { uris.add(it) }
        }
        if (uris.isEmpty() && capturedUri != null && capturedFile != null && capturedFile.exists()) {
            if (capturedFile.length() > 0L) {
                uris.add(capturedUri)
            } else {
                runCatching { capturedFile.delete() }
            }
        } else if (capturedFile != null && capturedUri !in uris) {
            runCatching { capturedFile.delete() }
        }
        callback.onReceiveValue(if (uris.isNotEmpty()) uris.toTypedArray() else null)
    }

    private val createDocumentLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        val payload = pendingSavePayload
        pendingSavePayload = null
        if (payload == null) return@registerForActivityResult

        val uri = if (result.resultCode == Activity.RESULT_OK) result.data?.data else null
        if (uri == null) {
            dispatchSaveResult(ok = false, cancelled = true, message = "Đã hủy lưu tệp.")
            return@registerForActivityResult
        }

        activityScope.launch {
            val savedOk = withContext(Dispatchers.IO) {
                try {
                    val outStream = try {
                        contentResolver.openOutputStream(uri, "wt")
                    } catch (_: Exception) {
                        contentResolver.openOutputStream(uri)
                    }
                    outStream?.use { out ->
                        when (payload) {
                            is PendingSavePayload.Text -> {
                                out.write(payload.content.toByteArray(StandardCharsets.UTF_8))
                            }
                            is PendingSavePayload.LocalFile -> {
                                payload.file.inputStream().use { input ->
                                    input.copyTo(out)
                                }
                            }
                        }
                        out.flush()
                    } != null
                } catch (_: Exception) {
                    false
                }
            }

            if (savedOk) {
                Toast.makeText(this@MainActivity, "Đã lưu tệp thành công.", Toast.LENGTH_SHORT).show()
                dispatchSaveResult(ok = true, cancelled = false, message = "Đã lưu tệp thành công.")
            } else {
                Toast.makeText(this@MainActivity, "Không thể ghi tệp vào vị trí đã chọn.", Toast.LENGTH_SHORT).show()
                dispatchSaveResult(ok = false, cancelled = false, message = "Không thể ghi tệp.")
            }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(Color.TRANSPARENT)
        )

        diskWebCache = DiskWebCache.getInstance(
            cacheDir = File(filesDir, "web_cache"),
            baseUrl = BuildConfig.WEB_BASE_URL
        )
        val shellPrefs = getSharedPreferences("lp_shell_meta", MODE_PRIVATE)
        val needsShellRefresh = shellPrefs.getInt("last_version_code", -1) != BuildConfig.VERSION_CODE
        androidBridge = AndroidBridge(this)
        updater = Updater(this)
        updaterBridge = AndroidUpdaterBridge(this)

        try {
            ServiceWorkerController.getInstance().setServiceWorkerClient(AppServiceWorkerClient(diskWebCache))
        } catch (_: Exception) {
            // Một số thiết bị không hỗ trợ ServiceWorkerController
        }

        rootContainer = FrameLayout(this).apply {
            setBackgroundColor(Color.parseColor("#0d1813"))
            filterTouchesWhenObscured = true
        }

        webView = WebView(this).apply {
            setBackgroundColor(Color.parseColor("#0d1813"))
            overScrollMode = View.OVER_SCROLL_NEVER
            filterTouchesWhenObscured = true
            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                mediaPlaybackRequiresUserGesture = false
                useWideViewPort = true
                loadWithOverviewMode = true
                allowFileAccess = false
                allowContentAccess = false
                mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                cacheMode = WebSettings.LOAD_DEFAULT
                disabledActionModeMenuItems = WebSettings.MENU_ITEM_SHARE or
                    WebSettings.MENU_ITEM_WEB_SEARCH or
                    WebSettings.MENU_ITEM_PROCESS_TEXT
                userAgentString = "$userAgentString LinguaPathAndroid/${BuildConfig.VERSION_NAME}"
            }

            WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)
            setupSecureBridge(this)

            setDownloadListener { url, _, _, mimeType, _ ->
                if (url.isNullOrBlank()) return@setDownloadListener
                if (AndroidBridgeUtils.isLinguaPathPdfUrl(url, BuildConfig.WEB_BASE_URL) ||
                    (mimeType.equals("application/pdf", ignoreCase = true) && isAppWebScope(url))
                ) {
                    handlePdfUrl(url, saveOnly = true)
                    return@setDownloadListener
                }
                if (url.startsWith("https://")) {
                    openExternalUri(Uri.parse(url))
                }
            }

            webViewClient = object : WebViewClient() {
                override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                    updateBackNavigationUrl(url.orEmpty(), documentStarted = true)
                }

                override fun doUpdateVisitedHistory(view: WebView?, url: String?, isReload: Boolean) {
                    updateBackNavigationUrl(url.orEmpty(), documentStarted = false)
                }

                override fun onPageFinished(view: WebView?, url: String?) {
                    syncBackCallbackState()
                    if (!url.isNullOrBlank() && isAppWebScope(url)) {
                        view?.evaluateJavascript(MEDIA_HOOK_SCRIPT, null)
                        if (usingWebMessageBridge) {
                            pushStateSyncToWeb()
                            NativePlaybackHub.replay()
                        } else installFallbackMedia(view)
                    }
                }

                override fun shouldInterceptRequest(
                    view: WebView?,
                    request: WebResourceRequest?
                ): WebResourceResponse? {
                    val req = request ?: return null
                    val url = req.url?.toString() ?: return null
                    if (!diskWebCache.shouldHandle(url, req.method ?: "GET")) {
                        return null
                    }
                    return diskWebCache.intercept(req)
                }

                override fun shouldOverrideUrlLoading(
                    view: WebView?,
                    request: WebResourceRequest?
                ): Boolean {
                    val req = request ?: return true
                    if (!req.isForMainFrame) return false
                    val uri = req.url ?: return true
                    val urlStr = uri.toString()

                    if (AndroidBridgeUtils.isLinguaPathPdfUrl(urlStr, BuildConfig.WEB_BASE_URL)) {
                        handlePdfUrl(urlStr, saveOnly = false)
                        return true
                    }
                    if (isAppWebScope(urlStr)) {
                        return false
                    }
                    val scheme = uri.scheme?.lowercase(Locale.ROOT)
                    if (scheme == "http" || scheme == "https") {
                        openExternalUri(uri, browsable = true)
                        return true
                    }
                    if ((scheme == "mailto" || scheme == "tel") && req.hasGesture()) {
                        openExternalUri(uri, browsable = false)
                        return true
                    }
                    // Default-deny: chặn javascript:, data:, file:, content:, intent:// ở main frame
                    return true
                }

                override fun onReceivedError(
                    view: WebView?,
                    request: WebResourceRequest?,
                    error: WebResourceError?
                ) {
                    if (request?.isForMainFrame != true) return
                    val failedUrl = request.url?.toString().orEmpty()
                    lastFailedUrl = if (isAppWebScope(failedUrl)) {
                        failedUrl
                    } else {
                        BuildConfig.WEB_BASE_URL
                    }
                    val html = buildOfflineFallbackHtml(lastFailedUrl)
                    view?.loadDataWithBaseURL(
                        BuildConfig.WEB_BASE_URL,
                        html,
                        "text/html",
                        "utf-8",
                        lastFailedUrl
                    )
                }
            }

            webChromeClient = object : WebChromeClient() {
                override fun onProgressChanged(view: WebView?, newProgress: Int) {
                    if (newProgress in 1..99) {
                        progressBar.visibility = View.VISIBLE
                        progressBar.progress = newProgress
                    } else {
                        progressBar.visibility = View.GONE
                    }
                }

                override fun onPermissionRequest(request: PermissionRequest?) {
                    if (request == null) return
                    val resources = request.resources ?: emptyArray()
                    val wantsAudio = resources.contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)
                    val originUrl = request.origin?.toString() ?: ""

                    if (wantsAudio) {
                        if (!isAllowedMicOrigin(originUrl)) {
                            request.deny()
                            return
                        }
                        val granted = ContextCompat.checkSelfPermission(
                            this@MainActivity,
                            Manifest.permission.RECORD_AUDIO
                        ) == PackageManager.PERMISSION_GRANTED
                        if (granted) {
                            request.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))
                        } else {
                            pendingPermissionRequest?.deny()
                            pendingPermissionRequest = request
                            audioPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
                        }
                        return
                    }

                    if (resources.contains(PermissionRequest.RESOURCE_PROTECTED_MEDIA_ID) &&
                        (isAllowedMicOrigin(originUrl) || AndroidBridgeUtils.isTrustedYouTubeOrigin(originUrl))
                    ) {
                        request.grant(arrayOf(PermissionRequest.RESOURCE_PROTECTED_MEDIA_ID))
                        return
                    }
                    request.deny()
                }

                override fun onPermissionRequestCanceled(request: PermissionRequest?) {
                    if (request != null && pendingPermissionRequest === request) {
                        pendingPermissionRequest = null
                    }
                }

                override fun onShowFileChooser(
                    webView: WebView?,
                    filePathCallback: ValueCallback<Array<Uri>>?,
                    fileChooserParams: FileChooserParams?
                ): Boolean {
                    val seq = ++fileChooserSeq
                    activeFileChooserSeq = seq
                    fileChooserLauncher?.unregister()
                    clearPendingCameraCapture()
                    this@MainActivity.filePathCallback?.onReceiveValue(null)
                    this@MainActivity.filePathCallback = filePathCallback
                    val mimeTypes = AndroidBridgeUtils.resolveChooserMimeTypes(fileChooserParams?.acceptTypes)

                    val wantsImageCapture = (fileChooserParams?.isCaptureEnabled == true) &&
                        mimeTypes.any { it.startsWith("image/") }
                    val launchIntent: Intent = if (wantsImageCapture) {
                        var cameraReady: Intent? = null
                        try {
                            cleanupStaleOcrCaptures()
                            val captureDir = File(cacheDir, "ocr-captures").apply { mkdirs() }
                            val tmpFile = File(captureDir, "ocr_${System.currentTimeMillis()}.jpg")
                            val outputUri = FileProvider.getUriForFile(
                                this@MainActivity,
                                "${BuildConfig.APPLICATION_ID}.fileprovider",
                                tmpFile
                            )
                            val camIntent = Intent(MediaStore.ACTION_IMAGE_CAPTURE).apply {
                                putExtra(MediaStore.EXTRA_OUTPUT, outputUri)
                                clipData = ClipData.newRawUri("", outputUri)
                                addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_READ_URI_PERMISSION)
                            }
                            if (camIntent.resolveActivity(packageManager) != null) {
                                pendingCameraOutputUri = outputUri
                                pendingCameraFile = tmpFile
                                cameraReady = camIntent
                            } else {
                                runCatching { tmpFile.delete() }
                            }
                        } catch (_: Exception) {
                            clearPendingCameraCapture()
                        }
                        cameraReady ?: Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                            addCategory(Intent.CATEGORY_OPENABLE)
                            type = "*/*"
                            if (mimeTypes.isNotEmpty()) putExtra(Intent.EXTRA_MIME_TYPES, mimeTypes)
                            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                        }
                    } else {
                        val allowMultiple =
                            fileChooserParams?.mode == FileChooserParams.MODE_OPEN_MULTIPLE
                        Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                            addCategory(Intent.CATEGORY_OPENABLE)
                            type = "*/*"
                            if (mimeTypes.isNotEmpty()) putExtra(Intent.EXTRA_MIME_TYPES, mimeTypes)
                            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                            if (allowMultiple) {
                                putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true)
                            }
                        }
                    }

                    return try {
                        val launcher = activityResultRegistry.register(
                            "$chooserKeyPrefix-$seq", ActivityResultContracts.StartActivityForResult()
                        ) { result -> finishFileChooser(seq, result) }
                        fileChooserLauncher = launcher
                        launcher.launch(launchIntent)
                        true
                    } catch (_: Exception) {
                        activeFileChooserSeq = 0L
                        fileChooserLauncher?.unregister()
                        fileChooserLauncher = null
                        clearPendingCameraCapture()
                        this@MainActivity.filePathCallback = null
                        filePathCallback?.onReceiveValue(null)
                        true
                    }
                }

                override fun onShowCustomView(view: View?, callback: CustomViewCallback?) {
                    if (view == null) {
                        callback?.onCustomViewHidden()
                        return
                    }
                    if (customView != null) {
                        callback?.onCustomViewHidden()
                        return
                    }
                    customView = view
                    customViewCallback = callback
                    fullscreenContainer.addView(
                        view,
                        FrameLayout.LayoutParams(
                            ViewGroup.LayoutParams.MATCH_PARENT,
                            ViewGroup.LayoutParams.MATCH_PARENT
                        )
                    )
                    fullscreenContainer.visibility = View.VISIBLE
                    webView.visibility = View.GONE
                    setFullscreenInsets(true)
                    syncBackCallbackState()
                }

                override fun onHideCustomView() {
                    hideCustomVideoView()
                }
            }
        }

        CookieManager.getInstance().apply {
            setAcceptCookie(true)
            setAcceptThirdPartyCookies(webView, true)
        }

        val density = resources.displayMetrics.density
        progressBar = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply {
            max = 100
            progress = 0
            visibility = View.GONE
            progressTintList = ColorStateList.valueOf(Color.parseColor("#22c55e"))
            progressBackgroundTintList = ColorStateList.valueOf(Color.TRANSPARENT)
        }

        fullscreenContainer = FrameLayout(this).apply {
            setBackgroundColor(Color.BLACK)
            visibility = View.GONE
        }

        rootContainer.addView(
            webView,
            FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        )
        rootContainer.addView(
            progressBar,
            FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                (3 * density).toInt(),
                Gravity.TOP
            )
        )
        rootContainer.addView(
            fullscreenContainer,
            FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        )

        ViewCompat.setOnApplyWindowInsetsListener(rootContainer) { view, insets ->
            if (customView != null) {
                view.setPadding(0, 0, 0, 0)
            } else {
                val bars = insets.getInsets(
                    WindowInsetsCompat.Type.systemBars() or
                        WindowInsetsCompat.Type.displayCutout() or
                        WindowInsetsCompat.Type.ime()
                )
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            }
            insets
        }

        setContentView(rootContainer)

        backCallback = object : OnBackPressedCallback(false) {
            override fun handleOnBackPressed() {
                if (customView != null) {
                    hideCustomVideoView()
                    return
                }
                if (backDispatchInFlight) return
                if (!webCanHandleBack) {
                    fallbackNativeBack()
                    return
                }
                val generation = documentGeneration
                backDispatchInFlight = true
                webView.evaluateJavascript(
                    "(function(){try{return !!(window.__lpHandleBack && window.__lpHandleBack());}catch(e){return false;}})()"
                ) { raw ->
                    if (generation != documentGeneration || isDestroyed) return@evaluateJavascript
                    backDispatchInFlight = false
                    if (raw == "true") {
                        syncBackCallbackState()
                    } else {
                        webCanHandleBack = false
                        fallbackNativeBack()
                    }
                }
            }
        }
        onBackPressedDispatcher.addCallback(this, backCallback)

        NativePlaybackHub.listen(activityOwnerId, ::sendNativeEvent)
        MediaCommandBus.setListener(activityOwnerId) { action ->
            if (WebAudioService.isRunning) runOnUiThread { dispatchMediaActionToWeb(action) }
        }

        val startWebView = {
            val restored = if (savedInstanceState != null) webView.restoreState(savedInstanceState) else null
            if (restored == null) {
                webView.loadUrl(BuildConfig.WEB_BASE_URL)
            }
            syncBackCallbackState()
        }
        if (needsShellRefresh) {
            activityScope.launch {
                val shellClearedOk = withContext(Dispatchers.IO) {
                    runCatching { diskWebCache.clearShellCache() }.isSuccess
                }
                if (isDestroyed || isFinishing) return@launch
                val webCacheOk = runCatching { webView.clearCache(false) }.isSuccess
                if (shellClearedOk && webCacheOk) {
                    shellPrefs.edit().putInt("last_version_code", BuildConfig.VERSION_CODE).apply()
                }
                startWebView()
            }
        } else {
            startWebView()
        }
        restorePendingUpdateIfAny()
    }

    private fun updateBackNavigationUrl(nextUrl: String, documentStarted: Boolean) {
        val inScope = isAppWebScope(nextUrl)
        val sameDocument = !documentStarted && inScope &&
            BackNavigationPolicy.isSameDocumentPath(currentMainUrl, nextUrl)
        val nextPortalRoot = BackNavigationPolicy.isPortalRootUrl(nextUrl)
        if (!sameDocument) {
            documentGeneration++
            mainReplyProxy = null
            mediaToken = java.util.UUID.randomUUID().toString()
            backDispatchInFlight = false
            webCanHandleBack = false
            webIsPortalRoot = nextPortalRoot
            resetExitArm()
        } else if (webIsPortalRoot != nextPortalRoot) {
            webIsPortalRoot = nextPortalRoot
            resetExitArm()
        }
        currentMainUrl = nextUrl
        if (!inScope) mainReplyProxy = null
        syncBackCallbackState()
    }

    override fun onWebBackStateChanged(canHandleBack: Boolean, isPortalRoot: Boolean) {
        runOnUiThread {
            if (isDestroyed || !isAppWebScope(currentMainUrl)) return@runOnUiThread
            if (webIsPortalRoot != isPortalRoot || canHandleBack) resetExitArm()
            webCanHandleBack = canHandleBack
            webIsPortalRoot = isPortalRoot
            syncBackCallbackState()
        }
    }

    private fun fallbackNativeBack() {
        val atPortalRoot = webIsPortalRoot || BackNavigationPolicy.isPortalRootUrl(currentMainUrl)
        if (atPortalRoot) {
            armDoubleBackExit()
            return
        }
        val parentUrl = BackNavigationPolicy.resolveParentUrl(currentMainUrl, BuildConfig.WEB_BASE_URL)
        if (!parentUrl.isNullOrBlank()) {
            webView.loadUrl(parentUrl)
            syncBackCallbackState()
        } else if (webView.canGoBack()) {
            webView.goBack()
            syncBackCallbackState()
        } else {
            armDoubleBackExit()
        }
    }

    private fun resetExitArm() {
        exitArmResetJob?.cancel()
        exitArmResetJob = null
        exitArmedUntilElapsedMs = 0L
    }

    private fun armDoubleBackExit() {
        resetExitArm()
        exitArmedUntilElapsedMs = SystemClock.elapsedRealtime() + BackNavigationPolicy.EXIT_WINDOW_MS
        Toast.makeText(this, "Nhấn quay lại lần nữa để thoát LinguaPath", Toast.LENGTH_SHORT).show()
        exitArmResetJob = activityScope.launch {
            delay(BackNavigationPolicy.EXIT_WINDOW_MS)
            exitArmedUntilElapsedMs = 0L
            syncBackCallbackState()
        }
        syncBackCallbackState()
    }

    private fun syncBackCallbackState() {
        if (::backCallback.isInitialized && ::webView.isInitialized) {
            val atPortalRoot = webIsPortalRoot || BackNavigationPolicy.isPortalRootUrl(currentMainUrl)
            backCallback.isEnabled = BackNavigationPolicy.shouldInterceptBack(
                hasCustomView = customView != null,
                webCanHandleBack = webCanHandleBack,
                webViewCanGoBack = webView.canGoBack(),
                isPortalRoot = atPortalRoot,
                isExitArmed = BackNavigationPolicy.isExitArmed(SystemClock.elapsedRealtime(), exitArmedUntilElapsedMs)
            )
        }
    }

    private fun setupSecureBridge(wv: WebView) {
        val allowedOrigin = setOf(allowedWebOriginRule())
        val supportsMessageBridge =
            WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER) &&
                WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)

        if (supportsMessageBridge) {
            usingWebMessageBridge = true
            WebViewCompat.addWebMessageListener(
                wv,
                "__lpNative",
                allowedOrigin
            ) { _, message, sourceOrigin, isMainFrame, replyProxy ->
                val originStr = sourceOrigin.toString()
                val raw = message.data ?: return@addWebMessageListener
                if (!isMainFrame ||
                    !originStr.equals(allowedWebOriginRule(), ignoreCase = true) ||
                    !AndroidBridgeUtils.isAllowedAppOrigin(currentMainUrl, BuildConfig.WEB_BASE_URL)
                ) {
                    return@addWebMessageListener
                }
                handleSecureWebMessage(raw, replyProxy)
            }
            WebViewCompat.addDocumentStartJavaScript(
                wv,
                buildDocumentStartBridgeShim(),
                allowedOrigin
            )
        } else {
            usingWebMessageBridge = false
            wv.addJavascriptInterface(androidBridge, "AndroidBridge")
            wv.addJavascriptInterface(updaterBridge, "AndroidUpdater")
        }
    }

    private fun handleSecureWebMessage(rawJson: String, replyProxy: JavaScriptReplyProxy) {
        val obj = try {
            JSONObject(rawJson)
        } catch (_: Exception) {
            return
        }
        when (obj.optString("cmd")) {
            "init" -> {
                mainReplyProxy = replyProxy
                pushStateSyncToWeb(replyProxy)
                NativePlaybackHub.replay()
            }
            "nativeMedia" -> handleMediaCommand(obj)
            "refreshCacheStats" -> {
                mainReplyProxy = replyProxy
                onRefreshCacheStatsAsync()
            }
            "clearWebCache" -> {
                mainReplyProxy = replyProxy
                onClearWebCacheAsync()
            }
            "saveTextFile" -> {
                val filename = obj.optString("filename", "LinguaPath_Backup.json")
                val content = if (obj.has("content") && !obj.isNull("content")) obj.optString("content", "") else null
                val mimeType = obj.optString("mimeType", "application/json")
                if (content == null) {
                    onSaveRejected("Nội dung sao lưu trống.")
                    return
                }
                if (content.length > AndroidBridge.MAX_TEXT_SAVE_CHARS) {
                    onSaveRejected("Dữ liệu sao lưu vượt quá giới hạn 8 MB.")
                    return
                }
                val safeName = AndroidBridgeUtils.sanitizeFilename(filename, "LinguaPath_Backup.json")
                val safeMime = mimeType.trim().takeIf { AndroidBridgeUtils.isValidMimeType(it) }
                    ?: "application/json"
                onSaveTextFile(safeName, content, safeMime)
            }
            "openPdf" -> {
                val url = obj.optString("url", "")
                if (AndroidBridgeUtils.isLinguaPathPdfUrl(url, BuildConfig.WEB_BASE_URL)) {
                    onOpenPdf(url.trim(), saveOnly = false)
                }
            }
            "downloadPdf" -> {
                val url = obj.optString("url", "")
                if (AndroidBridgeUtils.isLinguaPathPdfUrl(url, BuildConfig.WEB_BASE_URL)) {
                    onOpenPdf(url.trim(), saveOnly = true)
                }
            }
            "checkUpdate" -> {
                onCheckUpdate(obj.optBoolean("silent", false))
            }
            "downloadAndInstall" -> {
                onDownloadAndInstall()
            }
            "backState" -> onWebBackStateChanged(obj.optBoolean("canHandleBack"), obj.optBoolean("isPortalRoot"))
            "mediaState" -> {
                val playing = obj.optBoolean("playing", false)
                val title = MediaStateUtils.normalizeTitle(obj.optString("title", ""))
                val subtitle = MediaStateUtils.normalizeSubtitle(obj.optString("subtitle", ""))
                onMediaStateChanged(playing, title, subtitle)
            }
        }
    }

    private fun pushStateSyncToWeb(targetProxy: JavaScriptReplyProxy? = mainReplyProxy) {
        if (!usingWebMessageBridge) return
        val proxy = targetProxy ?: return
        activityScope.launch {
            val stats = withContext(Dispatchers.IO) { diskWebCache.getCacheStats() }
            val envelope = JSONObject().apply {
                put("type", "state_sync")
                put("version", JSONObject().apply {
                    put("versionCode", BuildConfig.VERSION_CODE)
                    put("versionName", BuildConfig.VERSION_NAME)
                    put("packageName", BuildConfig.APPLICATION_ID)
                })
                put("updateState", JSONObject(updateState.toJson()))
                put("cacheStats", JSONObject().apply {
                    put("fileCount", stats.fileCount)
                    put("totalBytes", stats.totalBytes)
                })
            }.toString()
            if (AndroidBridgeUtils.isAllowedAppOrigin(currentMainUrl, BuildConfig.WEB_BASE_URL)) {
                try {
                    proxy.postMessage(envelope)
                } catch (_: Exception) {
                }
            }
        }
    }

    private fun allowedWebOriginRule(): String {
        return try {
            val u = URI(BuildConfig.WEB_BASE_URL).normalize()
            val scheme = (u.scheme ?: "https").lowercase(Locale.ROOT)
            val host = (u.host ?: "imizuto.github.io").lowercase(Locale.ROOT)
            if (u.port != -1 && ((scheme == "https" && u.port != 443) || (scheme == "http" && u.port != 80))) {
                "$scheme://$host:${u.port}"
            } else {
                "$scheme://$host"
            }
        } catch (_: Exception) {
            "https://imizuto.github.io"
        }
    }

    override fun onResume() {
        super.onResume()
        NativePlaybackHub.replay()
        restorePendingUpdateIfAny()
    }

    private fun restorePendingUpdateIfAny() {
        if (isUpdateBusy || pendingUpdateRestore?.isActive == true) return
        val knownInfo = latestUpdateInfo
        val previousState = updateState
        val returningFromInstaller =
            previousState.state == "needs_permission" || previousState.state == "installing"
        if (knownInfo != null && !returningFromInstaller) return

        pendingUpdateRestore = activityScope.launch {
            val readyInfo = withContext(Dispatchers.IO) {
                val candidate = knownInfo ?: updater.loadPendingUpdate()
                candidate?.takeIf { updater.readyApk(it) != null }
            }
            if (isUpdateBusy || updateState !== previousState) return@launch
            if (readyInfo == null) {
                if (knownInfo != null && returningFromInstaller) {
                    publishUpdateState(
                        previousState.copy(
                            state = "available",
                            progress = 0,
                            message = "Tệp cập nhật không còn hợp lệ. Hãy tải lại bản cập nhật."
                        )
                    )
                }
                return@launch
            }

            latestUpdateInfo = readyInfo
            val canInstall = updater.canInstallPackages()
            publishUpdateState(
                UpdateUiState(
                    state = if (canInstall) "ready" else "needs_permission",
                    versionCode = readyInfo.versionCode,
                    versionName = readyInfo.versionName,
                    notes = readyInfo.notes,
                    progress = 100,
                    message = if (canInstall) {
                        "Đã sẵn sàng cài đặt bản v${readyInfo.versionName}."
                    } else {
                        "Hãy bật 'Cho phép từ nguồn này' để cài đặt bản cập nhật."
                    }
                )
            )
        }
    }

    override fun currentPageUrl(): String? = currentMainUrl

    override fun currentUpdateState(): UpdateUiState = updateState

    override fun onCheckUpdate(silent: Boolean) {
        runOnUiThread {
            if (isUpdateBusy) {
                if (!silent && updateState.state == "checking" && activeCheckSilent) {
                    activeCheckSilent = false
                    publishUpdateState(updateState.copy(silent = false))
                }
                return@runOnUiThread
            }
            val restore = pendingUpdateRestore
            if (restore?.isActive == true) {
                activityScope.launch {
                    restore.join()
                    onCheckUpdate(silent)
                }
                return@runOnUiThread
            }
            if (silent && updateState.state in listOf("ready", "needs_permission", "installing")) {
                return@runOnUiThread
            }
            isUpdateBusy = true
            activeCheckSilent = silent
            publishUpdateState(
                UpdateUiState(
                    state = "checking",
                    message = "Đang kiểm tra phiên bản mới...",
                    silent = activeCheckSilent
                )
            )
            activityScope.launch {
                try {
                    val info = withContext(Dispatchers.IO) { updater.checkForUpdate() }
                    latestUpdateInfo = info
                    if (info == null) {
                        publishUpdateState(
                            UpdateUiState(
                                state = "up_to_date",
                                message = "Bạn đang dùng phiên bản mới nhất (v${BuildConfig.VERSION_NAME}).",
                                silent = activeCheckSilent
                            )
                        )
                    } else {
                        val readyFile = withContext(Dispatchers.IO) { updater.readyApk(info) }
                        if (readyFile != null) {
                            publishUpdateState(
                                UpdateUiState(
                                    state = "ready",
                                    versionCode = info.versionCode,
                                    versionName = info.versionName,
                                    notes = info.notes,
                                    progress = 100,
                                    message = "Bản v${info.versionName} đã tải sẵn, sẵn sàng cài đặt.",
                                    silent = activeCheckSilent
                                )
                            )
                        } else {
                            publishUpdateState(
                                UpdateUiState(
                                    state = "available",
                                    versionCode = info.versionCode,
                                    versionName = info.versionName,
                                    notes = info.notes,
                                    progress = 0,
                                    message = "Có phiên bản mới v${info.versionName}.",
                                    silent = activeCheckSilent
                                )
                            )
                        }
                    }
                } catch (e: CancellationException) {
                    throw e
                } catch (err: Exception) {
                    if (activeCheckSilent) {
                        publishUpdateState(UpdateUiState(state = "idle", silent = true))
                    } else {
                        publishUpdateState(
                            UpdateUiState(
                                state = "error",
                                message = err.message ?: "Không kiểm tra được bản cập nhật.",
                                silent = false
                            )
                        )
                    }
                } finally {
                    activeCheckSilent = false
                    isUpdateBusy = false
                }
            }
        }
    }

    override fun onDownloadAndInstall() {
        runOnUiThread {
            if (isUpdateBusy) return@runOnUiThread
            val restore = pendingUpdateRestore
            if (restore?.isActive == true) {
                activityScope.launch {
                    restore.join()
                    onDownloadAndInstall()
                }
                return@runOnUiThread
            }
            isUpdateBusy = true
            activityScope.launch {
                try {
                    val info = latestUpdateInfo ?: withContext(Dispatchers.IO) { updater.checkForUpdate() }
                    latestUpdateInfo = info
                    if (info == null) {
                        publishUpdateState(
                            UpdateUiState(
                                state = "up_to_date",
                                message = "Bạn đang dùng phiên bản mới nhất (v${BuildConfig.VERSION_NAME})."
                            )
                        )
                        return@launch
                    }

                    val existingReady = withContext(Dispatchers.IO) {
                        updater.readyApk(info)?.also { updater.savePendingUpdate(info) }
                    }
                    if (existingReady != null) {
                        triggerInstall(info, existingReady)
                        return@launch
                    }

                    var lastPublishedPct = -1
                    publishUpdateState(
                        UpdateUiState(
                            state = "downloading",
                            versionCode = info.versionCode,
                            versionName = info.versionName,
                            notes = info.notes,
                            progress = 0,
                            message = "Đang tải bản v${info.versionName} (0%)..."
                        )
                    )

                    val apkFile = withContext(Dispatchers.IO) {
                        updater.downloadAndVerify(info) { pct ->
                            if (pct == 100 || lastPublishedPct < 0 || pct - lastPublishedPct >= 2) {
                                lastPublishedPct = pct
                                runOnUiThread {
                                    publishUpdateState(
                                        UpdateUiState(
                                            state = "downloading",
                                            versionCode = info.versionCode,
                                            versionName = info.versionName,
                                            notes = info.notes,
                                            progress = pct,
                                            message = "Đang tải bản v${info.versionName} ($pct%)..."
                                        )
                                    )
                                }
                            }
                        }
                    }
                    triggerInstall(info, apkFile)
                } catch (e: CancellationException) {
                    throw e
                } catch (err: Exception) {
                    publishUpdateState(
                        UpdateUiState(
                            state = "error",
                            versionCode = latestUpdateInfo?.versionCode ?: 0,
                            versionName = latestUpdateInfo?.versionName.orEmpty(),
                            notes = latestUpdateInfo?.notes.orEmpty(),
                            message = err.message ?: "Tải bản cập nhật thất bại."
                        )
                    )
                } finally {
                    isUpdateBusy = false
                }
            }
        }
    }

    private suspend fun triggerInstall(info: UpdateInfo, apkFile: File) {
        val launched = try {
            withContext(Dispatchers.IO) { updater.verifyApkBeforeInstall(apkFile, info.versionCode) }
            if (isDestroyed || isFinishing) return
            updater.launchInstallIntent(apkFile)
        } catch (e: CancellationException) {
            throw e
        } catch (err: Exception) {
            publishUpdateState(
                UpdateUiState(
                    state = "error",
                    versionCode = info.versionCode,
                    versionName = info.versionName,
                    notes = info.notes,
                    message = err.message ?: "Không thể mở trình cài đặt bản cập nhật."
                )
            )
            return
        }
        if (launched) {
            publishUpdateState(
                UpdateUiState(
                    state = "installing",
                    versionCode = info.versionCode,
                    versionName = info.versionName,
                    notes = info.notes,
                    progress = 100,
                    message = "Đang mở trình cài đặt Android..."
                )
            )
        } else {
            publishUpdateState(
                UpdateUiState(
                    state = "needs_permission",
                    versionCode = info.versionCode,
                    versionName = info.versionName,
                    notes = info.notes,
                    progress = 100,
                    message = "Hãy bật 'Cho phép từ nguồn này' rồi quay lại bấm Cài đặt bản cập nhật."
                )
            )
        }
    }

    private fun publishUpdateState(next: UpdateUiState) {
        updateState = next
        val proxy = mainReplyProxy
        if (usingWebMessageBridge && proxy != null &&
            AndroidBridgeUtils.isAllowedAppOrigin(currentMainUrl, BuildConfig.WEB_BASE_URL)
        ) {
            val msg = JSONObject().apply {
                put("type", "update_status")
                put("detail", JSONObject(next.toJson()))
            }.toString()
            try {
                proxy.postMessage(msg)
                return
            } catch (_: Exception) {
            }
        }
        val js = "window.dispatchEvent(new CustomEvent('lp-update-status',{detail:${next.toJson()}}));"
        webView.post {
            if (!isDestroyed && AndroidBridgeUtils.isAllowedAppOrigin(currentMainUrl, BuildConfig.WEB_BASE_URL)) {
                webView.evaluateJavascript(js, null)
            }
        }
    }

    override fun onSaveTextFile(filename: String, content: String, mimeType: String) {
        runOnUiThread {
            launchSaveDocument(PendingSavePayload.Text(filename, content, mimeType))
        }
    }

    override fun onSaveRejected(message: String) {
        runOnUiThread {
            Toast.makeText(this, message, Toast.LENGTH_SHORT).show()
            dispatchSaveResult(ok = false, cancelled = false, message = message)
        }
    }

    override fun onOpenPdf(url: String, saveOnly: Boolean) {
        runOnUiThread {
            handlePdfUrl(url, saveOnly)
        }
    }

    override fun getWebCacheStats(): CacheStats = diskWebCache.getCacheStats()

    override fun clearWebCache(): Boolean = diskWebCache.clearCache()

    override fun onRefreshCacheStatsAsync() {
        pushStateSyncToWeb()
    }

    override fun onClearWebCacheAsync() {
        activityScope.launch {
            val ok = withContext(Dispatchers.IO) { diskWebCache.clearCache() }
            val stats = withContext(Dispatchers.IO) { diskWebCache.getCacheStats() }
            val proxy = mainReplyProxy
            if (usingWebMessageBridge && proxy != null &&
                AndroidBridgeUtils.isAllowedAppOrigin(currentMainUrl, BuildConfig.WEB_BASE_URL)
            ) {
                val msg = JSONObject().apply {
                    put("type", "cache_cleared")
                    put("ok", ok)
                    put("cacheStats", JSONObject().apply {
                        put("fileCount", stats.fileCount)
                        put("totalBytes", stats.totalBytes)
                    })
                }.toString()
                try {
                    proxy.postMessage(msg)
                } catch (_: Exception) {
                }
            }
        }
    }

    override fun onMediaStateChanged(playing: Boolean, title: String, subtitle: String) {
        runOnUiThread {
            if (isDestroyed || isFinishing) return@runOnUiThread
            if (playing) {
                if (NativePlaybackHub.isActivelyPlaying()) {
                    NativePlaybackHub.submit(this, JSONObject().put("action", "pause"))
                    NativePlaybackHub.submit(this, JSONObject().put("action", "ttsStop"))
                }
                ensureNotificationPermissionOnce()
                val intent = Intent(this, WebAudioService::class.java).apply {
                    action = WebAudioService.ACTION_UPDATE
                    putExtra(WebAudioService.EXTRA_PLAYING, true)
                    putExtra(WebAudioService.EXTRA_TITLE, title)
                    putExtra(WebAudioService.EXTRA_SUBTITLE, subtitle)
                    putExtra(WebAudioService.EXTRA_STARTED_FOREGROUND, true)
                }
                try {
                    ContextCompat.startForegroundService(this, intent)
                } catch (_: Exception) {
                    // Android 16 chặn khởi tạo FGS nếu app đã xuống nền trước lúc gọi
                }
            } else if (WebAudioService.isRunning) {
                val intent = Intent(this, WebAudioService::class.java).apply {
                    action = WebAudioService.ACTION_UPDATE
                    putExtra(WebAudioService.EXTRA_PLAYING, false)
                    putExtra(WebAudioService.EXTRA_TITLE, title)
                    putExtra(WebAudioService.EXTRA_SUBTITLE, subtitle)
                }
                try {
                    startService(intent)
                } catch (_: Exception) {
                }
            }
        }
    }

    private fun ensureNotificationPermissionOnce() {
        if (askedNotificationPermission || Build.VERSION.SDK_INT < 33) return
        askedNotificationPermission = true
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) !=
            PackageManager.PERMISSION_GRANTED
        ) {
            notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
        }
    }

    private fun dispatchMediaActionToWeb(action: String) {
        val safeAction = MediaStateUtils.normalizeAction(action) ?: return
        val js = "if (window.__lpHandleAndroidMediaAction) { window.__lpHandleAndroidMediaAction('$safeAction'); }"
        if (!isDestroyed && !isFinishing) {
            webView.evaluateJavascript(js, null)
        }
    }

    private fun launchSaveDocument(payload: PendingSavePayload) {
        if (pendingSavePayload != null) {
            Toast.makeText(this, "Đang mở hộp thoại lưu tệp trước đó.", Toast.LENGTH_SHORT).show()
            dispatchSaveResult(ok = false, cancelled = true, message = "Đang có hộp thoại lưu khác mở.")
            return
        }
        val (filename, mimeType) = when (payload) {
            is PendingSavePayload.Text -> payload.filename to payload.mimeType
            is PendingSavePayload.LocalFile -> payload.filename to payload.mimeType
        }
        pendingSavePayload = payload
        val intent = Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
            addCategory(Intent.CATEGORY_OPENABLE)
            type = mimeType
            putExtra(Intent.EXTRA_TITLE, filename)
        }
        try {
            createDocumentLauncher.launch(intent)
        } catch (_: Exception) {
            pendingSavePayload = null
            Toast.makeText(this, "Không mở được hộp thoại lưu tệp.", Toast.LENGTH_SHORT).show()
            dispatchSaveResult(ok = false, cancelled = false, message = "Không mở được hộp thoại lưu.")
        }
    }

    private fun dispatchSaveResult(ok: Boolean, cancelled: Boolean, message: String) {
        val detailObj = JSONObject().apply {
            put("ok", ok)
            put("cancelled", cancelled)
            put("message", message)
        }
        val proxy = mainReplyProxy
        if (usingWebMessageBridge && proxy != null &&
            AndroidBridgeUtils.isAllowedAppOrigin(currentMainUrl, BuildConfig.WEB_BASE_URL)
        ) {
            val msg = JSONObject().apply {
                put("type", "save_result")
                put("detail", detailObj)
            }.toString()
            try {
                proxy.postMessage(msg)
                return
            } catch (_: Exception) {
            }
        }
        val js = "window.dispatchEvent(new CustomEvent('lp-android-save-result',{detail:$detailObj}));"
        webView.post {
            if (!isDestroyed && AndroidBridgeUtils.isAllowedAppOrigin(currentMainUrl, BuildConfig.WEB_BASE_URL)) {
                webView.evaluateJavascript(js, null)
            }
        }
    }

    private fun handlePdfUrl(url: String, saveOnly: Boolean) {
        if (!AndroidBridgeUtils.isLinguaPathPdfUrl(url, BuildConfig.WEB_BASE_URL)) return
        Toast.makeText(
            this,
            if (saveOnly) "Đang chuẩn bị Slide PDF để lưu..." else "Đang mở Slide PDF...",
            Toast.LENGTH_SHORT
        ).show()

        val safeName = AndroidBridgeUtils.extractPdfFilename(url)
        activityScope.launch {
            val sharedFile = withContext(Dispatchers.IO) {
                diskWebCache.fetchOrServe(url)?.body?.use {
                    // Đảm bảo tải & ghi xong cache trước khi copy an toàn dưới khóa đọc
                }
                val dir = File(cacheDir, "shared_docs").apply { mkdirs() }
                val existing = dir.listFiles()?.sortedBy { it.lastModified() }.orEmpty()
                if (existing.size > 20) {
                    existing.take(existing.size - 20).forEach { it.delete() }
                }
                val dest = File(dir, safeName)
                if (diskWebCache.copyCachedFileTo(url, dest)) dest else null
            }

            if (sharedFile == null || !sharedFile.isFile) {
                Toast.makeText(
                    this@MainActivity,
                    "Chưa tải được Slide PDF. Hãy kiểm tra kết nối mạng.",
                    Toast.LENGTH_SHORT
                ).show()
                return@launch
            }

            if (saveOnly) {
                launchSaveDocument(PendingSavePayload.LocalFile(safeName, sharedFile, "application/pdf"))
                return@launch
            }

            try {
                val uri = FileProvider.getUriForFile(
                    this@MainActivity,
                    "${BuildConfig.APPLICATION_ID}.fileprovider",
                    sharedFile
                )
                val viewIntent = Intent(Intent.ACTION_VIEW).apply {
                    setDataAndType(uri, "application/pdf")
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                }
                startActivity(Intent.createChooser(viewIntent, "Mở Slide PDF"))
            } catch (_: Exception) {
                Toast.makeText(
                    this@MainActivity,
                    "Máy chưa có ứng dụng đọc PDF — chọn nơi để lưu slide về máy.",
                    Toast.LENGTH_SHORT
                ).show()
                launchSaveDocument(PendingSavePayload.LocalFile(safeName, sharedFile, "application/pdf"))
            }
        }
    }

    private fun isAllowedMicOrigin(originUrl: String): Boolean {
        return AndroidBridgeUtils.isAllowedAppOrigin(originUrl, allowedWebOriginRule())
    }

    private fun isAppWebScope(url: String): Boolean {
        return AndroidBridgeUtils.isAllowedAppOrigin(url, BuildConfig.WEB_BASE_URL)
    }

    private fun openExternalUri(uri: Uri, browsable: Boolean = true) {
        try {
            val intent = Intent(Intent.ACTION_VIEW, uri).apply {
                if (browsable) {
                    addCategory(Intent.CATEGORY_BROWSABLE)
                }
            }
            startActivity(intent)
        } catch (_: ActivityNotFoundException) {
            // Không có ứng dụng xử lý liên kết ngoài
        }
    }

    private fun hideCustomVideoView() {
        val view = customView ?: return
        fullscreenContainer.removeView(view)
        fullscreenContainer.visibility = View.GONE
        webView.visibility = View.VISIBLE
        customView = null
        customViewCallback?.onCustomViewHidden()
        customViewCallback = null
        setFullscreenInsets(false)
        syncBackCallbackState()
    }

    private fun setFullscreenInsets(fullscreen: Boolean) {
        val controller = WindowCompat.getInsetsController(window, rootContainer)
        if (fullscreen) {
            controller.systemBarsBehavior =
                WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            controller.hide(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.ime())
        } else {
            controller.show(WindowInsetsCompat.Type.systemBars())
        }
        ViewCompat.requestApplyInsets(rootContainer)
    }

    private fun buildOfflineFallbackHtml(retryUrl: String): String {
        val safeTarget = if (isAppWebScope(retryUrl)) retryUrl else BuildConfig.WEB_BASE_URL
        val safeAttrUrl = escapeHtmlAttr(safeTarget)
        val homeAttrUrl = escapeHtmlAttr(BuildConfig.WEB_BASE_URL)
        return """
            <!doctype html>
            <html lang="vi">
            <head>
              <meta charset="utf-8">
              <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
              <title>LinguaPath — Ngoại tuyến</title>
              <style>
                body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
                     background:#0d1813;color:#ecf5ef;font-family:system-ui,-apple-system,sans-serif;padding:24px;box-sizing:border-box;}
                .card{max-width:420px;width:100%;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);
                      border-radius:20px;padding:24px;text-align:center;}
                h1{font-size:19px;margin:0 0 10px;}
                p{font-size:14px;line-height:1.55;color:#b8ccc0;margin:0 0 18px;}
                .actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;}
                button{border:0;border-radius:12px;padding:11px 18px;font-size:14px;font-weight:700;cursor:pointer;}
                .primary{background:#22c55e;color:#082012;}
                .ghost{background:rgba(255,255,255,0.1);color:#ecf5ef;}
              </style>
            </head>
            <body>
              <div class="card">
                <h1>Chưa có dữ liệu ngoại tuyến cho trang này</h1>
                <p>Hãy kiểm tra kết nối Wi-Fi hoặc 4G để tải trang lần đầu. Sau khi đã mở một lần, LinguaPath sẽ tự lưu để bạn học khi mất mạng.</p>
                <div class="actions">
                  <button id="lpBtnRetry" class="primary" data-url="$safeAttrUrl">Thử tải lại</button>
                  <button id="lpBtnHome" class="ghost" data-url="$homeAttrUrl">Về trang chủ</button>
                </div>
              </div>
              <script>
                (function(){
                  function go(el){
                    var u = el && el.getAttribute('data-url');
                    if (u && u.indexOf('${BuildConfig.WEB_BASE_URL.removeSuffix("/")}') === 0) {
                      location.replace(u);
                    }
                  }
                  var r = document.getElementById('lpBtnRetry');
                  var h = document.getElementById('lpBtnHome');
                  if (r) r.addEventListener('click', function(){ go(r); });
                  if (h) h.addEventListener('click', function(){ go(h); });
                })();
              </script>
            </body>
            </html>
        """.trimIndent()
    }

    private fun escapeHtmlAttr(raw: String): String {
        return raw
            .replace("&", "&amp;")
            .replace("\"", "&quot;")
            .replace("'", "&#39;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
    }

    private fun mediaApiScript(post: String): String = """
        (function(post) {
          if (window.AndroidMedia) return;
          function send(action, spec) {
            post(Object.assign({}, spec, {cmd: 'nativeMedia', action: action}));
          }
          var api = window.AndroidMedia = {
            isAvailable: function() { return true; },
            playUrl: function(spec) { send('playUrl', spec); },
            playStaged: function(spec) { send('playStaged', spec); },
            seekTo: function(ms) { send('seekTo', {posMs: ms}); },
            setRate: function(rate) { send('setRate', {rate: rate}); },
            setAbLoop: function(a, b) { send('setAbLoop', {startMs: a, endMs: b}); },
            stageAudioBegin: function(id, ext) { send('stageAudioBegin', {stagedId: id, ext: ext}); },
            stageAudioChunk: function(id, b64) { send('stageAudioChunk', {stagedId: id, b64: b64}); },
            stageAudioFinish: function(id) { send('stageAudioFinish', {stagedId: id}); },
            ttsSpeakQueue: function(chunks, langTag, rate) { send('ttsSpeakQueue', {chunks: chunks, langTag: langTag, rate: rate}); }
          };
          ['pause','resume','stop','clearAbLoop','ttsStop'].forEach(function(action) {
            api[action] = function() { send(action); };
          });
          window.addEventListener('lp-native-media-state', function(e) { api.currentState = e.detail; });
          window.addEventListener('lp-native-tts-state', function(e) { api.ttsState = e.detail; });
          window.dispatchEvent(new Event('lp-native-media-ready'));
        })($post);
    """.trimIndent()

    private fun installFallbackMedia(view: WebView?) {
        val token = JSONObject.quote(mediaToken)
        val origin = JSONObject.quote(allowedWebOriginRule())
        val path = JSONObject.quote(URI(BuildConfig.WEB_BASE_URL).path.trimEnd('/'))
        val script = mediaApiScript("function(obj){window.AndroidBridge.nativeMediaCommand($token, JSON.stringify(obj));}")
        view?.evaluateJavascript("""
            if (self === top && location.origin === $origin &&
                (location.pathname === $path || location.pathname.startsWith($path + '/'))) { $script }
        """.trimIndent()) { if (!isDestroyed) NativePlaybackHub.replay() }
    }

    override fun onNativeMediaCommand(token: String, raw: String) {
        runOnUiThread {
            if (usingWebMessageBridge || isDestroyed || token != mediaToken || !isAppWebScope(currentMainUrl)) return@runOnUiThread
            val obj = runCatching { JSONObject(raw) }.getOrNull() ?: return@runOnUiThread
            handleMediaCommand(obj)
        }
    }

    private fun handleMediaCommand(obj: JSONObject) {
        val action = obj.optString("action")
        if (action in setOf("stageAudioBegin", "stageAudioChunk", "stageAudioFinish")) {
            if (isDestroyed || stageWorker.isShutdown) return
            val generation = documentGeneration
            val id = obj.optString("stagedId")
            runCatching {
                stageWorker.execute {
                    val store = NativePlaybackHub.store(applicationContext)
                    val ok = when (action) {
                        "stageAudioBegin" -> store.begin(id, obj.optString("ext"))
                        "stageAudioChunk" -> store.appendChunk(id, obj.optString("b64"))
                        else -> store.finish(id)
                    }
                    runOnUiThread {
                        if (!isDestroyed && generation == documentGeneration) {
                            NativePlaybackHub.emit(NativePlaybackHub.STAGED, JSONObject()
                                .put("stagedId", id).put("action", action).put("ok", ok))
                        }
                    }
                }
            }
            return
        }
        if (action in setOf("playUrl", "playStaged", "ttsSpeakQueue")) {
            ensureNotificationPermissionOnce()
            if (WebAudioService.isRunning) stopService(Intent(this, WebAudioService::class.java))
        }
        NativePlaybackHub.submit(this, obj)
    }

    private fun sendNativeEvent(name: String, detail: JSONObject) {
        if (isDestroyed || !::webView.isInitialized || !isAppWebScope(currentMainUrl)) return
        val proxy = mainReplyProxy
        if (proxy != null && usingWebMessageBridge) {
            val envelope = JSONObject().put("type", name).put("detail", detail)
            if (runCatching { proxy.postMessage(envelope.toString()) }.isSuccess) return
        }
        val path = JSONObject.quote(URI(BuildConfig.WEB_BASE_URL).path.trimEnd('/'))
        val origin = JSONObject.quote(allowedWebOriginRule())
        webView.evaluateJavascript("""
            if (location.origin === $origin && (location.pathname === $path || location.pathname.startsWith($path + '/'))) {
              window.dispatchEvent(new CustomEvent('${name}', {detail: $detail}));
            }
        """.trimIndent(), null)
    }

    private fun buildDocumentStartBridgeShim(): String {
        val basePath = try {
            (URI(BuildConfig.WEB_BASE_URL).normalize().rawPath ?: "/LinguaPath").trimEnd('/')
        } catch (_: Exception) {
            "/LinguaPath"
        }
        val initialVersion = JSONObject().apply {
            put("versionCode", BuildConfig.VERSION_CODE)
            put("versionName", BuildConfig.VERSION_NAME)
            put("packageName", BuildConfig.APPLICATION_ID)
        }.toString()
        val initialState = updateState.toJson()
        return """
            (function(){
              if (window.top !== window.self) return;
              var bp = '${basePath}';
              var pn = location.pathname || '/';
              if (bp && pn !== bp && pn.indexOf(bp + '/') !== 0) return;
              if (typeof window.__lpNative === 'undefined' || window.__lpNativeShimReady) return;
              window.__lpNativeShimReady = true;

              var nativePort = window.__lpNative;
              var cachedVersion = $initialVersion;
              var cachedState = $initialState;
              var cachedStats = { fileCount: 0, totalBytes: 0 };

              function sendCmd(obj) {
                try { nativePort.postMessage(JSON.stringify(obj)); } catch (e) {}
              }

              nativePort.onmessage = function(ev) {
                try {
                  var msg = JSON.parse(ev && ev.data ? ev.data : '{}');
                  if (['lp-native-media-state','lp-native-media-action','lp-native-tts-state','lp-native-audio-staged'].indexOf(msg.type) >= 0) {
                    window.dispatchEvent(new CustomEvent(msg.type, {detail: msg.detail}));
                  } else if (msg.type === 'state_sync') {
                    if (msg.version) cachedVersion = msg.version;
                    if (msg.updateState) cachedState = msg.updateState;
                    if (msg.cacheStats) cachedStats = msg.cacheStats;
                  } else if (msg.type === 'update_status' && msg.detail) {
                    cachedState = msg.detail;
                    window.dispatchEvent(new CustomEvent('lp-update-status', { detail: msg.detail }));
                  } else if (msg.type === 'save_result' && msg.detail) {
                    window.dispatchEvent(new CustomEvent('lp-android-save-result', { detail: msg.detail }));
                  } else if (msg.type === 'cache_cleared') {
                    if (msg.cacheStats) cachedStats = msg.cacheStats;
                    window.dispatchEvent(new CustomEvent('lp-android-cache-cleared', { detail: msg }));
                  }
                } catch (e) {}
              };

              ${mediaApiScript("sendCmd")}
              sendCmd({ cmd: 'init' });
              window.addEventListener('pageshow', function() { sendCmd({cmd: 'init'}); });

              window.AndroidBridge = {
                isAndroidApp: function() { return true; },
                setWebCanHandleBack: function(canHandleBack, isPortalRoot) {
                  sendCmd({ cmd: 'backState', canHandleBack: !!canHandleBack, isPortalRoot: !!isPortalRoot });
                },
                getAppVersionJson: function() { return JSON.stringify(cachedVersion); },
                saveTextFile: function(filename, content, mimeType) {
                  sendCmd({ cmd: 'saveTextFile', filename: filename, content: content, mimeType: mimeType || 'application/json' });
                },
                openPdf: function(url) {
                  sendCmd({ cmd: 'openPdf', url: url });
                },
                downloadPdf: function(url) {
                  sendCmd({ cmd: 'downloadPdf', url: url });
                },
                getWebCacheStatsJson: function() {
                  sendCmd({ cmd: 'refreshCacheStats' });
                  return JSON.stringify(cachedStats);
                },
                clearWebCache: function() {
                  cachedStats = { fileCount: 0, totalBytes: 0 };
                  sendCmd({ cmd: 'clearWebCache' });
                  return true;
                },
                onMediaStateChanged: function(playing, title, subtitle) {
                  sendCmd({ cmd: 'mediaState', playing: !!playing, title: title || '', subtitle: subtitle || '' });
                }
              };

              window.AndroidUpdater = {
                getVersionJson: function() { return JSON.stringify(cachedVersion); },
                getStateJson: function() { return JSON.stringify(cachedState); },
                checkUpdate: function(silent) {
                  sendCmd({ cmd: 'checkUpdate', silent: !!silent });
                },
                downloadAndInstall: function() {
                  sendCmd({ cmd: 'downloadAndInstall' });
                }
              };

              $MEDIA_HOOK_SCRIPT
            })();
        """.trimIndent()
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView.saveState(outState)
    }

    override fun onDestroy() {
        resetExitArm()
        documentGeneration++
        stageWorker.shutdownNow()
        NativePlaybackHub.unlisten(activityOwnerId)
        MediaCommandBus.clearListener(activityOwnerId)
        mainReplyProxy = null
        if (isFinishing || !isChangingConfigurations) {
            try {
                stopService(Intent(this, WebAudioService::class.java))
                if (!NativePlaybackHub.isActivelyPlaying()) stopService(Intent(this, MediaPlaybackService::class.java))
            } catch (_: Exception) {
            }
        }
        activityScope.cancel()
        pendingPermissionRequest?.deny()
        pendingPermissionRequest = null
        activeFileChooserSeq = 0L
        fileChooserLauncher?.unregister()
        fileChooserLauncher = null
        clearPendingCameraCapture()
        filePathCallback?.onReceiveValue(null)
        filePathCallback = null
        if (::webView.isInitialized) {
            hideCustomVideoView()
            webView.stopLoading()
            if (!usingWebMessageBridge) {
                webView.removeJavascriptInterface("AndroidBridge")
                webView.removeJavascriptInterface("AndroidUpdater")
            }
            rootContainer.removeView(webView)
            webView.destroy()
        }
        super.onDestroy()
    }

    companion object {
        private val nextOwnerId = AtomicLong()

        private val MEDIA_HOOK_SCRIPT = """
            (function(){
              if (window.__lpAndroidMediaHooked) return;
              window.__lpAndroidMediaHooked = true;
              var handlers = window.__lpMediaActionHandlers = window.__lpMediaActionHandlers || {};
              var mediaSession = navigator.mediaSession;
              var awaitingMetadata = new WeakSet();
              var boundDetachedElements = new WeakSet();
              var lastEl = null;
              var pauseTimer = null;

              if (mediaSession && typeof mediaSession.setActionHandler === 'function') {
                var origSet = mediaSession.setActionHandler.bind(mediaSession);
                mediaSession.setActionHandler = function(type, fn) {
                  if (fn) handlers[type] = fn; else delete handlers[type];
                  return origSet(type, fn);
                };
              }

              if (mediaSession) {
                try {
                  var metadata = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(mediaSession), 'metadata');
                  if (metadata && metadata.get && metadata.set) {
                    Object.defineProperty(mediaSession, 'metadata', {
                      configurable: true,
                      enumerable: metadata.enumerable,
                      get: metadata.get,
                      set: function(value) {
                        metadata.set.call(this, value);
                        onPlaying(lastEl);
                      }
                    });
                  }
                } catch (e) {}
              }

              function readMeta() {
                var ms = mediaSession && mediaSession.metadata;
                var title = (ms && ms.title) ? ms.title : (document.title || 'LinguaPath');
                var artist = (ms && ms.artist) ? ms.artist : 'LinguaPath';
                return { title: String(title), artist: String(artist) };
              }

              function isKnownLongEl(el) {
                return el.id === 'bgPodcastAudio' || el.id === 'readerHtmlAudio' || el.id === 'tedVideoPlayer';
              }

              function isLongMedia(el) {
                if (!el || el.id === 'shadUserAudio') return false;
                if (isKnownLongEl(el)) return true;
                var d = el.duration;
                return typeof d === 'number' && !isNaN(d) && (d === Infinity || d >= 4);
              }

              function isPlaying(el) {
                return !!el && !el.paused && !el.ended;
              }

              function findPlayingLongMedia() {
                if (isPlaying(lastEl) && isLongMedia(lastEl)) return lastEl;
                return Array.prototype.find.call(document.querySelectorAll('audio,video'), function(el) {
                  return isPlaying(el) && isLongMedia(el);
                });
              }

              function notify(playing) {
                if (!window.AndroidBridge || typeof window.AndroidBridge.onMediaStateChanged !== 'function') return;
                var m = readMeta();
                window.AndroidBridge.onMediaStateChanged(!!playing, m.title, m.artist);
              }

              function onPlay(el) {
                if (!isPlaying(el) || el.id === 'shadUserAudio') return;
                if (!isLongMedia(el)) {
                  if (isNaN(el.duration) && !awaitingMetadata.has(el)) {
                    awaitingMetadata.add(el);
                    el.addEventListener('loadedmetadata', function() {
                      awaitingMetadata.delete(el);
                      if (isLongMedia(el) && isPlaying(el)) onPlay(el);
                    }, { once: true });
                  }
                  return;
                }
                clearTimeout(pauseTimer);
                pauseTimer = null;
                lastEl = el;
                notify(true);
              }

              function onPlaying(el) {
                if (el === lastEl && isPlaying(el) && isLongMedia(el)) notify(true);
              }

              function onPauseOrEnd(el) {
                if (el.id === 'shadUserAudio' || (el !== lastEl && !isLongMedia(el))) return;
                clearTimeout(pauseTimer);
                pauseTimer = setTimeout(function() {
                  pauseTimer = null;
                  var playingEl = findPlayingLongMedia();
                  if (playingEl) onPlay(playingEl);
                  else notify(false);
                }, 1200);
              }

              var mediaEvents = { play: onPlay, pause: onPauseOrEnd, ended: onPauseOrEnd, playing: onPlaying };
              var eventTypes = Object.keys(mediaEvents);
              function handleMediaEvent(event) {
                if (event.target instanceof HTMLMediaElement) mediaEvents[event.type](event.target);
              }

              function bindDetachedEl(el) {
                if (boundDetachedElements.has(el)) return;
                boundDetachedElements.add(el);
                eventTypes.forEach(function(type) {
                  el.addEventListener(type, function(event) {
                    if (el.isConnected) return;
                    handleMediaEvent(event);
                  });
                });
              }

              eventTypes.forEach(function(type) {
                document.addEventListener(type, handleMediaEvent, true);
              });

              if (window.HTMLMediaElement && HTMLMediaElement.prototype && HTMLMediaElement.prototype.play) {
                var origPlay = HTMLMediaElement.prototype.play;
                HTMLMediaElement.prototype.play = function() {
                  if (!this.isConnected) bindDetachedEl(this);
                  return origPlay.apply(this, arguments);
                };
              }

              window.__lpHandleAndroidMediaAction = function(action) {
                try {
                  if (action === 'toggle') {
                    var playing = isPlaying(lastEl) ||
                      Array.prototype.some.call(document.querySelectorAll('audio,video'), function(el) {
                        return el.id !== 'shadUserAudio' && isPlaying(el);
                      });
                    action = playing ? 'pause' : 'play';
                  }

                  if (action === 'play') {
                    if (lastEl && lastEl.id !== 'bgPodcastAudio') lastEl.play().catch(function(){});
                    else if (handlers.play) handlers.play();
                    else if (lastEl) lastEl.play().catch(function(){});
                  } else if (action === 'pause' || action === 'stop') {
                    var podcastPlaying = isPlaying(document.getElementById('bgPodcastAudio'));
                    var videoPlaying = isPlaying(lastEl) && lastEl.tagName === 'VIDEO';
                    document.querySelectorAll('audio,video').forEach(function(el) {
                      if (!isPlaying(el)) return;
                      if (el.tagName === 'VIDEO') videoPlaying = true;
                      el.pause();
                    });
                    if (isPlaying(lastEl)) lastEl.pause();
                    if (handlers.pause && (podcastPlaying || !videoPlaying)) handlers.pause();
                  } else if (action === 'previous') {
                    if (handlers.previoustrack) handlers.previoustrack();
                  } else if (action === 'next') {
                    if (handlers.nexttrack) handlers.nexttrack();
                  }
                } catch (e) {}
              };

              var playingEl = findPlayingLongMedia();
              if (playingEl) onPlay(playingEl);
            })();
        """.trimIndent()
    }
}
