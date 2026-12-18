# Spec: Đồng bộ Tự động E2EE Zero-PII (`linguapath-sync`)

- **Mục tiêu:** Tự động đồng bộ tiến độ học tập và cài đặt học tập hai chiều giữa nhiều thiết bị (Web, iOS PWA, Android APK) mà không cần thao tác xuất/nhập thủ công, vẫn tuân thủ tuyệt đối Zero-PII theo Luật 91/2025/QH15.
- **Phạm vi / Không làm:**
  - *Làm:* Tạo Worker đồng bộ riêng `cloudflare-worker-sync/` dùng Cloudflare D1 Free; tạo lõi `assets/lp-sync.js` (HKDF-SHA-256 + AES-256-GCM + gzip + QR SVG offline 100%); nối `auth.js` tự động kéo/đẩy ngầm và hiện trạng thái gọn trên Trang chủ; dựng UI quản lý trong `settings/index.html#sec-data`; cập nhật `sw.js` (`lp-free-shell-v206`).
  - *Không làm:* Không đồng bộ tên/ảnh đại diện, sách EPUB/PDF nặng hay khóa API BYOK/Passkey; không thêm thanh/nút vào 30+ trang bài học; không `git commit`/`git push`; không đụng `D:\LinguaPath_Official` hay `android-app/` ở Đợt 1.
- **Ràng buộc kỹ thuật:** Web Crypto API gốc (0 thư viện ngoài), QR SVG offline, Cloudflare D1 khóa phiên bản nguyên tử (`WHERE rev = ?`), tối đa 512 KB/hòm, dọn hòm bỏ hoang > 180 ngày, tắt 100% `invocation_logs`/`traces`, Mobile-First `100dvh`, `0% Emoji`.

## Quyết định thiết kế đã chốt (`/grill-me`)
1. Phục vụ cộng đồng theo mô hình **Zero-PII hoàn toàn**: không email, không mật khẩu, server chỉ giữ byte mã hóa vô nghĩa gắn `vault_id` và `SHA-256(auth_token)`.
2. Tách Worker riêng `linguapath-sync` dùng **Cloudflare D1 Free** (100.000 ghi/ngày), tách biệt hoàn toàn với `linguapath-ai-proxy`.
3. Đồng bộ toàn bộ **Tiến độ học** (`PROGRESS_KEYS` + `isTrackedDraftKey` + `tombstones`) + **Cài đặt học tập** (theme, giọng đọc, mục tiêu).
4. Ghép thiết bị mới qua **Mã 128-bit + QR SVG nội bộ 100% offline** (URL `#sync=...`, mặc định gộp thông minh `mergeProgress`).
5. Giao diện quản lý đặt tại `settings/index.html#sec-data` + badge/lối tắt gọn ở Trang chủ; giới hạn 512 KB/hòm, rate-limit theo hòm, cho phép xóa vĩnh viễn trên mây + tự dọn sau 180 ngày.

## Bảng bước & Tiêu chí nghiệm thu

| Bước | Đầu việc | Tệp dự kiến | Tiêu chí đạt (Verify) | Trạng thái |
| :-: | :--- | :--- | :--- | :-: |
| 1 | Lập `mini-spec` Đợt 1; dựng Worker `cloudflare-worker-sync/` (D1, `GET`/`304`/`PUT` nguyên tử `409`/`DELETE`, giới hạn 512 KB, rate-limit, cron 180 ngày, tắt logs) + unit test. | `docs/specs/04-e2ee-auto-sync.md`, `cloudflare-worker-sync/{schema.sql,wrangler.jsonc,sync-worker.js,sync-worker.test.mjs}` | `node --test cloudflare-worker-sync/sync-worker.test.mjs` đạt 100%; cấu hình `wrangler.jsonc` sạch. | `[x]` |
| 2 | Viết `assets/lp-sync.js` (HKDF, AES-256-GCM, gzip, QR SVG, pull/push/409/BroadcastChannel) + unit test; nối hook & tự nạp vào `auth.js`. | `assets/lp-sync.js`, `assets/lp-sync.test.mjs`, `auth.js` | `node --test assets/lp-sync.test.mjs` đạt 100%; `fast_check` `js-syntax` sạch. | `[x]` |
| 3 | Dựng UI Đồng bộ E2EE trong `settings/index.html#sec-data` (QR SVG, `#sync=` handler, xóa mây, Zero-PII) + cập nhật `sw.js` (`lp-free-shell-v207`) & `index.html`. | `settings/index.html`, `sw.js`, `index.html`, `auth.js` | `fast_check(presets=["js-syntax", "sw-audit"])` đạt; giao diện Mobile `390×844` sạch, `0% Emoji`. | `[x]` |
| 4 | Kiểm thử triển khai Cloudflare D1/Worker (hoặc test cầu HTTP cục bộ nếu CLI/MCP bị khóa quyền), test E2E HTTP/trình duyệt `127.0.0.1:8899` Desktop + Mobile, rà Privacy Gate & Converge. | `assets/lp-sync.js`, `cloudflare-worker-sync/wrangler.jsonc`, `docs/specs/04-e2ee-auto-sync.md` | Toàn bộ unit test (`14/14`), test tích hợp TCP + kiểm thử UI sạch; rà Luật 91/2025/QH15 đạt. | `[x]` |

## Đối chiếu lệch (Converge khi hoàn tất)
- [x] Mã hóa E2EE, ghép QR offline, gộp tiến độ + tombstones và xử lý `409 Conflict` khớp thiết kế.
- [x] Trang bài học không bị thêm thanh/nút; Mobile `390×844` không tràn ngang, `0% Emoji`.
- [x] Đạt Pre-Release Privacy Gate (Luật 91/2025/QH15) và cập nhật mọi điểm lệch (`lp-free-shell-v207`, `init()` idempotent) vào bảng trên.
