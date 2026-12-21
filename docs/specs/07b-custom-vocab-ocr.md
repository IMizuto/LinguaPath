# Spec 07b: Bộ từ cá nhân, Auto-Enrich 2 tầng & Quét ảnh OCR (`/vocab/`)

- **Mục tiêu:** Nâng cấp `/vocab/` với Bộ từ cá nhân đầy đủ (thêm tay, dán danh sách, nhập/xuất CSV, quét ảnh chụp OCR 2 chế độ), tự bổ sung thông tin còn thiếu 2 tầng (Offline → AI chỉ điền ô trống), liên kết `linkedRef` chống học lặp, ngôn ngữ mở rộng (`ja/ko/fr/de/es` + tự tạo), đồng bộ E2EE & Backup JSON.
- **Phạm vi / Không làm:**
  - *Làm:* CRUD bộ từ & thẻ cá nhân, parser dán văn bản & CSV (import/export RFC 4180), `linkedRef` dùng chung SRS & audio MP3 chuẩn, ngôn ngữ mở rộng kèm TTS locale, lõi Auto-Enrich 2 tầng + nén ảnh Canvas + OCR 2 chế độ (BYOK Vision, Proxy stateless, Copy Prompt + Dán JSON fallback), UI hộp thoại 3 tab trong `/vocab/`, đăng ký 4 key `lp_custom_*` vào E2EE Sync & Backup JSON (`auth.js`), nâng `sw.js` (`lp-free-shell-v215`).
  - *Không làm:* Không lưu ảnh chụp vào `localStorage`/IndexedDB hay máy chủ; không nhân bản dữ liệu/audio `.mp3` built-in; không thay đổi công thức SM-2 hoặc key SRS cũ.
- **Ràng buộc kỹ thuật:**
  - Vanilla JS/CSS/HTML thuần (IIFE chạy cả browser & Node CommonJS cho unit test).
  - Bảo toàn **100%** key SRS cũ (`s4_vocab_srs_v1`, `lp_toeic_vocab_srs_v1`, `lp_hsk_vocab_srs_v1`, `lp_speaking_vocab_srs_v1`, `s4_listening_srs_v1`, `s4_reading_srs_v1`, `lp_library_vocab_v1`).
  - **Zero-PII / Local-First** theo Luật 91/2025/QH15: dữ liệu lưu cục bộ trên thiết bị, không lưu ảnh chụp, nén ảnh cục bộ (`<= 1280px`, JPEG `< 400 KB`), cảnh báo không chụp giấy tờ tùy thân/thông tin nhạy cảm trước khi quét.
  - Giữ bộ nhận diện LinguaPath, **0% emoji** (chỉ inline `<svg>`), Mobile-First `100dvh`, vùng chạm `>= 44px`, tôn trọng `prefers-reduced-motion`.
  - Không tự `git commit` / `git push` tại `D:\LinguaPath`.

## Bảng 5 bước & Tiêu chí nghiệm thu
| Bước | Nội dung thực hiện | Tệp dự kiến | Tiêu chí kiểm chứng | Trạng thái |
| :-: | :--- | :--- | :--- | :---: |
| 1 | Tạo `docs/specs/07b-custom-vocab-ocr.md`. Nâng lõi `assets/lp-vocab-store.js`: CRUD bộ từ & thẻ cá nhân, ngôn ngữ mở rộng (`ja/ko/fr/de/es` + tự tạo), `linkedRef` dùng chung SRS/audio & chống đếm trùng, phát hiện trùng `findDuplicatesForImport`, parser dán văn bản & CSV (import/export). | `docs/specs/07b-custom-vocab-ocr.md`, `assets/lp-vocab-store.js`, `assets/lp-vocab-store.test.mjs` | `fast_check(js-syntax)` PASS; `node --test` pass 100% test mới + test cũ không hồi quy. | `[x]` |
| 2 | Xây lõi Auto-Enrich 2 tầng & Quét ảnh OCR (`assets/lp-vocab-custom.js`): tra Offline kho LinguaPath/`S4Dict`/Free Dict → gọi AI theo lô chỉ điền ô trống; nén ảnh Canvas (`<= 1280px`, `< 400 KB`); OCR 2 chế độ (BYOK Vision + Proxy + Copy Prompt & Dán JSON). Mở rộng `vocab_ocr` & `vocab_enrich` trong `cloudflare-worker/ai-proxy-worker.js`. | `assets/lp-vocab-custom.js`, `assets/lp-vocab-custom.test.mjs`, `cloudflare-worker/ai-proxy-worker.js`, `cloudflare-worker/ai-proxy-worker.test.mjs` | `fast_check(js-syntax)` PASS; `node --test` pass 100% cả custom enrich/OCR parser & worker proxy tests. | `[x]` |
| 3 | Dựng UI trong `vocab/index.html` & `assets/lp-vocab-hub-engine.js`: quản lý Bộ từ cá nhân, `+ Thêm ngôn ngữ`, hộp thoại **Thêm từ (3 tab: Thêm tay / Dán & CSV / Quét ảnh)**, bảng Xem trước (nhãn `AI`, nhãn `Liên kết`, sửa nhanh từng ô), sửa/xóa thẻ trong Danh sách, TTS đa ngôn ngữ. | `vocab/index.html`, `assets/lp-vocab-hub-engine.js` | Cú pháp JS & inline HTML sạch; đủ luồng Thêm tay / Dán / CSV / Quét ảnh + học SRS 4 bước cho cả bộ cá nhân & ngôn ngữ mới. | `[x]` |
| 4 | Đăng ký 4 key `lp_custom_*` vào `auth.js` (E2EE Sync + Backup JSON + merge an toàn cho bộ từ & thẻ cá nhân) và nâng `sw.js` (`lp-free-shell-v215`, thêm `lp-vocab-custom.js` vào precache). | `auth.js`, `assets/lp-sync.test.mjs`, `sw.js` | `fast_check(js-syntax, sw-audit)` PASS; `lp-sync.test.mjs` pass 100%. | `[x]` |
| 5 | Nghiệm thu tổng thể: chạy toàn bộ unit test, kiểm thử trình duyệt thật trên `127.0.0.1:8899` (Desktop + Mobile `390×844`), chạy `ui-audit` → `verify-evidence` → `step-review` → Privacy Gate Luật 91/2025/QH15 → chốt Converge `[x]`. | `docs/specs/07b-custom-vocab-ocr.md` | 0 lỗi console / HTTP `>= 400`, 0 tràn ngang Mobile, toàn bộ test & `sw-audit` PASS; không tự `git commit`/`push`. | `[x]` |

## Đối chiếu lệch (Converge khi hoàn tất)
- [x] Khớp đủ 5 bước trên code thực tế và bảo toàn 100% dữ liệu SRS cũ (`EN: 220 đến hạn • 235 đã học • 14 thành thạo` giữ nguyên khi QA trên trình duyệt).
- [x] Đã kiểm tra tĩnh XSS/0% emoji, `step-review`, sửa lỗi double-toggle checkbox `[data-pick]` trong bảng Xem trước (`assets/lp-vocab-hub-engine.js`) và Privacy Gate Luật 91/2025/QH15 (không lưu ảnh chụp, không hardcode secret/PII, Worker `vocab_ocr` & `vocab_enrich` stateless 100%, banner cảnh báo rõ trong tab Quét ảnh).
- [x] Toàn bộ **97/97 unit test PASS**, `fast_check(js-syntax, sw-audit)` PASS (`lp-free-shell-v215`, `precache_refs=34, missing=0`), Browser QA Desktop `1280×800` + Mobile `390×844` PASS (0 console error, 0 HTTP `>= 400` trên `127.0.0.1:8899`, 0 tràn ngang); 0 tệp rác & không tự `git commit`/`push` tại `D:\LinguaPath`.
- [x] Lưu ý vận hành: `ai_bridge_codex` hoàn tất Bước 3 & Bước 4 (`$0.00`); bản review chéo Codex `read-only` bị timeout MCP `3m0s` nên đã tự hoàn tất rà soát tĩnh + phát hiện & vá lỗi `[data-pick]` checkbox trước khi chạy lại 97/97 test.
