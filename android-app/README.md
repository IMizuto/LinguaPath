# LinguaPath Android (Community Edition)

Ứng dụng Android cho bản cộng đồng `IMizuto/LinguaPath`, xây dựng theo kiến trúc **Hybrid Shell + Native Disk Cache (`ETag`)**:

- **Định danh tách biệt:** `io.linguapath.community` (cài song song độc lập với bản Official).
- **Tương thích Android 8–16:** `minSdk = 26`, `targetSdk = 36`, hỗ trợ Edge-to-Edge và predictive back.
- **Tự đồng bộ khi `git push`:** `DiskWebCache` lưu tài nguyên web trong `filesDir/web_cache/` kèm kiểm tra `ETag` (`If-None-Match`) và hỗ trợ `Range/206` cho MP3.
- **Chạy nền chuẩn Android 16 (học từ SimpMusic):** `MediaPlaybackService` với `foregroundServiceType="mediaPlayback"`, `stopWithTask="false"`, `MediaSession` màn hình khóa, `AudioFocus`, tự dừng khi rút tai nghe (`ACTION_AUDIO_BECOMING_NOISY`).
- **Tự cập nhật vỏ APK:** `Updater.kt` tải `version.json` & APK qua HTTPS, xác thực `SHA-256` trước khi cài đặt qua `FileProvider`.

## Lệnh build & phát hành

```powershell
# 1. Chạy unit test + build APK Release + tạo dist/LinguaPath.apk & dist/version.json
.\release-update.ps1

# 2. Phát hành lên GitHub Releases (chỉ chạy sau khi tăng versionCode/versionName và push main)
.\release-update.ps1 -Publish -Notes "Mô tả bản cập nhật"
```

## Bảo mật khóa ký

- Khóa ký cố định nằm ngoài Git tại `D:\AndroidTools\linguapath-community-release.jks` và cấu hình tại `android-app/signing.properties`.
- Hãy sao lưu dự phòng 2 tệp này ra nơi an toàn; không bao giờ đẩy lên GitHub.
