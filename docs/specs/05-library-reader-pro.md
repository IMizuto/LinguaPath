# Spec 05: Nâng cấp Tủ Sách & Reader Pro (`parchment-sticker`)

## Mục tiêu & Quyết định đã chốt (`/grill-me`)
- **Phong cách (`style-picker`):** `parchment-sticker` (`light+dark`, nền giấy `#F3EAD6` / `#17120C`, nhấn oxblood `#7C1F2C` / `#D0707C`, serif tiếng Việt rõ dấu `Lora`/`Merriweather`/Georgia + nút `Be Vietnam Pro`/`Plus Jakarta Sans`). Áp dụng **riêng cho `/library/`**, giữ nguyên theme Ghibli ở trang chủ LinguaPath.
- **TTS (Đọc truyện):** Web Speech API nâng cao (miễn phí, chạy offline) — chọn giọng theo ngôn ngữ (`EN`/`ZH`/`VI`), tốc độ, pitch, nghỉ giữa câu, highlight câu + auto-scroll karaoke, mini-player nổi, Sleep Timer, nhớ vị trí đọc; giữ nguyên Audiobook `.mp3/.m4a/.wav` offline.
- **Dịch thuật:** Đa tầng + cache IndexedDB: (1) Từ điển nội bộ `s4-word-dict.js` cho từ đơn, (2) AI BYOK/Proxy sẵn có của LinguaPath (Settings) cho dịch câu/đoạn & song ngữ từng chương, (3) Paste/xuất-nhập bản dịch thủ công offline 100%.
- **Tủ sách / Bộ sách / Yêu thích:** Thanh tab gọn `Tất cả | Yêu thích | Bộ sách | Đang đọc | Đã xong` kèm filter khóa học (`IELTS/HSK/TOEIC/Song ngữ`), gán nhiều sách vào 1 Bộ sách (Series/Kệ) theo thứ tự tập.
- **Định dạng file:** Client-side thuần, không thêm CDN/WASM nặng. Giữ `.epub/.pdf/.txt/.md/.srt/.vtt`, mở rộng thêm `.docx`, `.html/.htm`, `.fb2`, `.rtf`, `.json/.csv` (song ngữ), `.cbz/.zip` (truyện tranh/ảnh), và hướng dẫn chuyển đổi rõ ràng cho `.mobi/.azw3/.cbr`/PDF scan.
- **Zero-PII & RAM 8 GB:** Lưu cục bộ IndexedDB 100%, không hardcode key, không đẩy văn bản người dùng lên server bên thứ 3 nếu không phải BYOK/Proxy do user tự cấu hình (tuân thủ Luật 91/2025/QH15).

## Kiến trúc tệp mục tiêu (giữ `library.js` gọn nhẹ)
- `library/tokens-parchment.css` — Token duy nhất cho `parchment-sticker` (`light`/`dark`), imported trước `library.css`.
- `library/library-collections.js` — Logic Bộ sách (Series/Kệ), Yêu thích, Trạng thái đọc, Tag & sắp xếp tập.
- `library/library-tts.js` — Engine Web Speech nâng cao, highlight câu, auto-scroll, Sleep Timer, mini-player.
- `library/library-translate.js` — Dịch đa tầng (Dict / BYOK Proxy / Offline Import), song ngữ inline/side-by-side, cache DB.
- `assets/lp-library-db.js` — Nâng `DB_VERSION = 2 -> 3`, thêm store `collections`, `translations` (tương thích ngược dữ liệu cũ).
- `assets/lp-library-parsers.js` — Mở rộng parser cho `.docx`, `.html/.htm`, `.fb2`, `.rtf`, `.json/.csv`, `.cbz/.zip`.
- `sw.js` — Cập nhật cache version & danh sách asset mới khi chốt từng đợt.

## Lộ trình 3 Đợt (Checklist Converge)

### Đợt 1 — Giao diện `parchment-sticker` + DB v3 + Tủ sách/Bộ sách/Yêu thích
- [x] **1.1** Tạo `library/tokens-parchment.css` + gắn vào `library/index.html` (Light/Dark parity, font serif tiếng Việt, nút espresso slab + hairline ghost, giữ nguyên mọi control cũ).
- [x] **1.2** Nâng `assets/lp-library-db.js` lên `DB_VERSION = 3` (thêm `collections` & `translations`, field `isFavorite`, `readStatus`, `seriesId`, `seriesOrder`, `tags` trên `books`, migration an toàn).
- [x] **1.3** Tạo `library/library-collections.js` + nâng cấp giao diện Tủ sách (`Tất cả | Yêu thích | Bộ sách | Đang đọc | Đã xong`, nút tim ❤️, modal tạo/sửa Bộ sách, gán hàng loạt).
- [x] **1.4** Kiểm chứng Đợt 1 (`fast_check` `js-syntax` + `sw-audit`, kiểm tra localhost `127.0.0.1:8899/library/index.html`, Light/Dark, dữ liệu sách cũ không mất).

### Đợt 2 — TTS Reader Pro + Dịch song ngữ có cache offline
- [x] **2.1** Tạo `library/library-tts.js` + mini-player nổi ở đáy Reader (chọn giọng EN/ZH/VI, rate/pitch/pause, highlight câu + auto-scroll, Sleep Timer, nhớ câu đang đọc).
- [x] **2.2** Tạo `library/library-translate.js` + UI dịch câu/đoạn khi chọn văn bản, chế độ Song ngữ inline theo chương, cache vào store `translations`, paste/xuất-nhập JSON bản dịch offline.
- [x] **2.3** Kiểm chứng Đợt 2 (cú pháp, test phát TTS/Sleep Timer/mini-player, test dịch & reload offline từ IndexedDB).

### Đợt 3 — Mở rộng định dạng file + Chốt `sw.js` & Nghiệm thu
- [x] **3.1** Bổ sung parser `.html/.htm`, `.fb2`, `.rtf`, `.json/.csv` (song ngữ) trong `assets/lp-library-parsers.js`.
- [x] **3.2** Bổ sung parser `.docx` (tái dùng `readZipIndex` sẵn có) và `.cbz/.zip` (truyện tranh/ảnh lật trang dùng `lightbox`/asset store sẵn có).
- [x] **3.3** Thêm hướng dẫn chuyển đổi rõ ràng trong modal thêm sách cho `.mobi/.azw3/.cbr`/PDF scan.
- [x] **3.4** Cập nhật `sw.js` (asset list + cache version), chạy `verify-evidence` + `ui-audit` + `step-review`, kiểm chứng localhost & offline reload.

## Ràng buộc an toàn
- Không tự `git commit` / `git push` tại `D:\LinguaPath`.
- Luôn giữ nguyên 100% tính năng SRS/Từ điển/Audio/Whisper/AI Coach đang hoạt động.
- Mọi bước hoàn tất phải kiểm tra cú pháp (`node --check`) và giao diện thực tế rồi mới dừng chờ duyệt.

## Đối chiếu lệch (Converge khi hoàn tất)
- [x] Vá `readZipIndex` (`ArrayBuffer` / `ArrayBufferView`) cho `.docx` & `.cbz`, nén ảnh bìa CBZ và chặn lặp đoạn lồng nhau trong `parseHtmlBook`.
- [x] Đảm bảo toàn vẹn `collections` trong `lp-library-db.js` (gỡ ID sách khi xóa sách và loại trùng giữa các Bộ sách khi gán mới).
- [x] Chuẩn hóa ánh xạ đoạn dịch (`hasOwnProperty`, `BATCH_SIZE = 6`, `maxOutputTokens = 4096`) trong `library-translate.js`.
- [x] Thay 100% emoji/ký tự thô bằng inline `<svg>`, gắn click `#ttsSleepBadge`, dọn nhánh chết `paused`, vùng chạm `>= 44px` trên Mobile, `prefers-reduced-motion` và nâng `sw.js` lên `lp-free-shell-v211`.
- [x] Nghiệm thu toàn diện (`fast_check` `js-syntax` + `sw-audit`, 78 unit test `node --test`, Node smoke test parser và Browser QA Desktop + Mobile `390×844` kèm import thực tế `.html`/`.docx`/`.cbz`) đạt 0 lỗi console, 0 HTTP >= 400, 0 tràn ngang.
