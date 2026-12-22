# Spec 07c: Giao diện học từ kiểu cũ trong `/vocab/`

- **Mục tiêu:** Dựng lại bố cục học thẻ/SRS kiểu cũ (như `ielts/vocab`, `toeic/vocab`, `hsk/vocab`) ngay bên trong `/vocab/` mà vẫn giữ trọn tính năng mới (gộp ngôn ngữ EN/ZH/mở rộng, bộ từ cá nhân, Auto-Enrich 2 tầng, OCR, E2EE Sync).
- **Phạm vi / Không làm:**
  - *Làm:* Topbar 1 hàng gọn (dropdown mobile / tab ngang desktop), dải `stats-card` (`Hôm nay X/limit`, `Đã học`, `Ôn` + 4 panel `Chi tiết`, `Lịch`, `Âm thanh` offline, `Cài đặt`), Smart Learn 4 bước với 4 chấm `Bước 1/4` (`Flashcard → Trắc nghiệm → Điền từ → Chấm điểm SRS`), khung thẻ cũ (`fc-top-bar` + `fc-scroll-body` + `.fc-action-dock` ghim đáy) cho **Flashcard**, **Trắc nghiệm**, **Ghép cặp**, **Điền từ**, nâng `sw.js` (`lp-free-shell-v216`).
  - *Không làm:* Không thêm tab `Nghe & Chính tả` riêng; không refactor thêm `lp-dict-trigger`; không đổi định dạng/key SRS cũ; không đụng tới dữ liệu hay hộp thoại OCR/bộ từ cá nhân; không tự `git commit`/`push` tại `D:\LinguaPath`.
- **Ràng buộc kỹ thuật:**
  - Vanilla JS/CSS/HTML thuần, 0% emoji (inline `<svg>` only), Mobile-First `100dvh`, vùng chạm `>= 44px` trên nút hành động chính, tôn trọng `prefers-reduced-motion`.
  - Tương thích theme Sáng/Tối/Ghibli và màu nhấn theo khóa (IELTS xanh dương / HSK đỏ).
  - Bảo toàn 100% key SRS/day-log cũ (`s4_vocab_days_v2`, `lp_toeic_vocab_days_v1`, `lp_speaking_vocab_days_v1`, `lp_hsk_vocab_days_v1`, `lp_custom_vocab_days_v1`).

## Bảng 4 bước & Tiêu chí nghiệm thu
| Bước | Nội dung thực hiện | Tệp dự kiến | Tiêu chí kiểm chứng | Trạng thái |
| :-: | :--- | :--- | :--- | :---: |
| 1 | Tạo spec `07c-vocab-classic-card-ui.md` và cập nhật CSS/HTML khung `/vocab/` (topbar 1 hàng + dropdown mobile, slot `#statsHost`, khung `.flashcard-wrap` / `.fc-top-bar` / `.fc-scroll-body` / `.fc-action-dock` ghim đáy, `.steps`, `.stats-card`, `.cal-*`). | `docs/specs/07c-vocab-classic-card-ui.md`, `vocab/index.html` | `fast_check(js-syntax)`, HTML sạch, không tràn ngang ở `390×844`. | `[x]` |
| 2 | Nâng `assets/lp-vocab-hub-engine.js`: `stats-card` + 4 panel (`Chi tiết`, `Lịch`, `Âm thanh`, `Cài đặt` đồng bộ `state.prefs`), dropdown chế độ mobile đồng bộ `#modeBar`, Smart Learn 4 bước + 4 chấm `Bước X/4`. Export `countNewLearnedToday` ở `assets/lp-vocab-store.js`. | `assets/lp-vocab-hub-engine.js`, `assets/lp-vocab-store.js` | `fast_check(js-syntax)`, đủ luồng 4 bước Smart Learn, giữ nguyên key SRS/day-log cũ. | `[x]` |
| 3 | Dựng lại render 4 chế độ theo khung thẻ cũ (`fc-top-bar` + `fc-scroll-body` + `.fc-action-dock` ghim đáy): **Flashcard** (`def-box`/`ex-box`), **Trắc nghiệm**, **Ghép cặp**, **Điền từ**; giữ nguyên **Danh sách** và hộp thoại Thêm từ/OCR/bộ từ cá nhân. | `assets/lp-vocab-hub-engine.js` | Lật thẻ/chấm SRS/bộ từ cá nhân/OCR hoạt động trơn tru trên đủ 6 chế độ. | `[x]` |
| 4 | Nâng `sw.js` (`lp-free-shell-v216`), chạy toàn bộ unit test (`node --test`), `fast_check(js-syntax, sw-audit)`, Browser QA Desktop `1280×800` + Mobile `390×844`, `ui-audit` → `verify-evidence` → `step-review` → chốt Converge `[x]`. | `sw.js`, `docs/specs/07c-vocab-classic-card-ui.md` | 0 lỗi console / HTTP `>= 400`, 0 tràn ngang Mobile, toàn bộ test & `sw-audit` PASS. | `[x]` |

## Đối chiếu lệch (Converge khi hoàn tất)
- [x] Khớp đủ 4 bước trên code thực tế, bảo toàn 100% dữ liệu SRS/day-log cũ và bộ từ cá nhân/OCR (`+ Thêm từ` 3 tab, đóng bằng `Escape`, đổi EN ↔ ZH có `HSK Shooter`).
- [x] Đã vá 2 lỗi thật do Browser QA phát hiện: export `countNewLearnedToday` trong `assets/lp-vocab-store.js` (`?v=3`) và override `html body header.topbar.lp-vocab-hub-topbar` để không tràn 8px ở `<= 960px`.
- [x] Đã tinh chỉnh 3 chi tiết thị giác từ ảnh chụp Mobile `390×844`: scrollbar mảnh trên `.fc-scroll-body`, nhãn ngắn `Học 0 / Ôn 0` trong `#statsHost`, và nền kính mờ cho `.load-more-strip`.
- [x] Đã kiểm tra tĩnh XSS/0% emoji, inline JS OK, `ui-audit` (`44px` SRS buttons, dark/light contrast, `prefers-reduced-motion`).
- [x] **107/107 unit test PASS**, `fast_check(js-syntax, sw-audit)` PASS (`lp-free-shell-v216`, `precache_refs=34, missing=0`), Browser QA Desktop `1280×800` + Mobile `390×844` PASS (0 console error, 0 HTTP `>= 400`, 0 tràn ngang); không tự `git commit`/`push` tại `D:\LinguaPath`.
