# Spec 07c: Khôi phục giao diện học từ gốc trong 3 khóa & đồng bộ 7 chế độ cổ điển ở `/vocab/` (PA1)

- **Mục tiêu:**
  1. Khôi phục **100% nguyên bản** thẻ **`Từ vựng`** trong lưới cả 3 khóa (`IELTS` 7 phân hệ, `TOEIC` 6 phân hệ, `HSK` 9 phân hệ), gỡ `.lp-vocab-shortcut` thừa & gỡ `#lpVocabHubBanner` ở cả 3 trang từ vựng gốc (`ielts/vocab`, `toeic/vocab`, `hsk/vocab`).
  2. Giữ thẻ **`Từ Vựng`** ở trang chủ (`index.html` → `vocab/index.html`) cho bộ từ cá nhân, OCR, Auto-Enrich, ngôn ngữ mở rộng & E2EE Sync — và nâng `/vocab/` lên đủ **7 chế độ** khớp luồng học gốc (`Học` mở sẵn + nút xanh `Đã hiểu →` → `Trắc nghiệm` 1 cột → `Nghe` → `Điền từ` câu có `_____`, `Ghép cặp` lưới trộn, nút `Gốc từ`, chuyển `Nạp thêm` vào Sidebar).
- **Ràng buộc kỹ thuật:**
  - Vanilla JS/CSS/HTML thuần, 0% emoji, Mobile-First `100dvh`, vùng chạm `>= 44px` trên nút chính, tôn trọng `prefers-reduced-motion`, bảo toàn 100% key SRS/day-log cũ.
  - Không tự `git commit` / `git push` tại `D:\LinguaPath`.

## Bảng 4 bước & Tiêu chí nghiệm thu
| Bước | Nội dung thực hiện | Tệp tác động | Trạng thái |
| :-: | :--- | :--- | :---: |
| 1 | Khôi phục thẻ `Từ vựng` trong lưới ở 3 khóa (`ielts`, `toeic`, `hsk`), khôi phục nhãn số phân hệ trên `index.html`, gỡ `.lp-vocab-shortcut` & `#lpVocabHubBanner` ở 3 trang từ vựng gốc. | `index.html`, `ielts/index.html`, `toeic/index.html`, `hsk/index.html`, `ielts/vocab/index.html`, `toeic/vocab/index.html`, `hsk/vocab/index.html` | `[x]` |
| 2 | Cập nhật CSS/HTML `/vocab/index.html`: `.quiz-grid` 1 cột, `.match-grid` lưới trộn auto-fill, `.prompt-box`/`.blank`/`.cloze-input.{correct,wrong}`, `.sub-pill-row`, `.dock-btn-row`, slot `#sidebarLoadMore`, script `?v=4`. | `vocab/index.html` | `[x]` |
| 3 | Nâng `assets/lp-vocab-hub-engine.js`: đủ 7 chế độ (`Học`, `Flashcard`, `Trắc nghiệm`, `Nghe`, `Ghép cặp`, `Điền từ`, `Danh sách`), Smart Learn 4 bước mở sẵn + nút xanh `Đã hiểu →`, `makeClozeSentence`, đổi chiều Trắc nghiệm, `Nghe` (`Chọn từ / Chính tả`), `Ghép cặp` lưới trộn, nút `Gốc từ`, chuyển `Nạp thêm` vào Sidebar. | `assets/lp-vocab-hub-engine.js` | `[x]` |
| 4 | Nâng `sw.js` (`lp-free-shell-v217`), chạy toàn bộ kiểm tra tự động (107/107 unit test, `js-syntax`, `sw-audit`, inline JS, 0% emoji, 9 HTTP 200 + 24 DOM assertions). | `sw.js`, `docs/specs/07c-vocab-classic-card-ui.md` | `[x]` |

## Đối chiếu lệch (Converge)
- [x] **107/107** unit test PASS (`lp-vocab-store`, `lp-vocab-custom`, `lp-sync`, `lp-vocab-synonyms`, `lp-ai-verifier`, `ai-proxy-worker`, `sync-worker`).
- [x] `fast_check(js-syntax, sw-audit)` PASS (`lp-free-shell-v217`, `precache_refs=34, missing=0`); inline `<script>` của cả 9 tệp `OK`; **0** emoji.
- [x] **9/9 HTTP `200`** trên `127.0.0.1:8899` + **24/24 assertions** DOM/link/code PA1 PASS + **0** link lệch `../vocab/index.html` trong cả 3 khóa/roadmap.
- [x] **13/13 E2E engine assertions PASS** (VM + toàn bộ ID thật từ `vocab/index.html` + `lp-vocab-synonyms.js` + `lp-vocab-store.js` + `lp-vocab-custom.js` + `lp-vocab-hub-engine.js`): đủ 7 chế độ ở `#modeBar` & `#modeDdMenu`, `Nạp thêm` chuyển sang `#sidebarLoadMore`, Smart Learn Bước 1 mở sẵn + nút xanh `Đã hiểu` + `Gốc từ` → Bước 2 `Trắc nghiệm` → Bước 3 `Nghe & Nhớ` → Bước 4 `Điền từ` có `_____`, `Flashcard` úp mặc định, `Trắc nghiệm` 3 nút hướng, `Nghe` 2 sub-mode, `Ghép cặp` lưới trộn 12 ô (`6 L + 6 R`), chuyển `ZH` hiện `HSK Shooter` & `data-course="hsk"`.
- [ ] *Hạn chế môi trường (chưa chụp live Chrome):* `chrome_devtools` MCP không tìm thấy `DevToolsActivePort` (Chrome chưa bật `chrome://inspect/#remote-debugging`). Cần người dùng mở trực tiếp trên trình duyệt hoặc bật remote debugging nếu muốn chụp đối chiếu Desktop/Mobile.
- [x] Chưa `git commit`/`push` tại `D:\LinguaPath` (đang chờ lệnh rõ từ bạn).
