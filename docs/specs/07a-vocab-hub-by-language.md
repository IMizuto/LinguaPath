# Spec 07a: Kho Từ Vựng hợp nhất theo Ngôn ngữ (`/vocab/`) — Đợt 1

- **Mục tiêu:** Tách việc học từ vựng ra khỏi từng khóa học rời rạc, gom thành 1 phân hệ độc lập **`/vocab/`** học theo **Ngôn ngữ** (`Tiếng Anh`, `Tiếng Trung`; kiến trúc sẵn sàng mở rộng ngôn ngữ tự tạo ở Đợt 2). Áp dụng **Phương án A ("1 nguồn dữ liệu, 2 cửa vào")**.
- **Phạm vi / Không làm:**
  - *Làm (Đợt 1):* Lõi kho dữ liệu hợp nhất `assets/lp-vocab-store.js`, engine học SRS 4 bước `assets/lp-vocab-hub-engine.js`, trang `vocab/index.html`, gắn thẻ `Từ Vựng` lên trang chủ `index.html`, rút/thu gọn mục Vocab chính ở `ielts/index.html`, `toeic/index.html`, `hsk/index.html`, thêm lối tắt từ tab `Vocab (88)` ở `ielts/speaking/index.html`, giữ cầu điều hướng mềm ở `*/vocab/index.html` cũ, cập nhật `sw.js` (`lp-free-shell-v213`).
  - *Không làm (đẩy sang Đợt 2–3):* Chưa làm UI thêm từ tay / dán văn bản / import CSV (`07b-custom-vocab-manual-import.md`), chưa làm OCR ảnh AI Vision (`07c-vocab-ocr-vision.md`), không nhân bản file data/audio `.mp3` gốc, không bỏ highlight từ trong bài Reading hay từ chuẩn bị bài nghe trong Listening.
- **Ràng buộc kỹ thuật:**
  - Vanilla JS/CSS/HTML thuần (IIFE chạy cả browser & Node CommonJS cho unit test).
  - Bảo toàn **100%** các key SRS cũ: `s4_vocab_srs_v1`, `lp_toeic_vocab_srs_v1`, `lp_hsk_vocab_srs_v1`, `lp_speaking_vocab_srs_v1`, `s4_listening_srs_v1`, `s4_reading_srs_v1`, `lp_library_vocab_v1`.
  - **Zero-PII / Local-First** theo Luật 91/2025/QH15: dữ liệu lưu cục bộ trên thiết bị, không gọi API ngoài.
  - Giữ bộ nhận diện LinguaPath, **0% emoji** (chỉ inline `<svg>`), Mobile-First `100dvh`, vùng chạm `>= 44px`, tôn trọng `prefers-reduced-motion`, Light/Dark contrast rõ.
  - Không tự `git commit` / `git push` tại `D:\LinguaPath`.

## Phân loại các kho từ (Phương án A)
| Ngôn ngữ | Deck trong `/vocab/` | Key SRS bảo toàn | Xử lý tại khóa cũ |
| :--- | :--- | :--- | :--- |
| **Tiếng Anh (`en`)** | `ielts_core` (2,206 từ), `toeic_core` (3,470 từ + 40 confusables), `ielts_speaking_vocab` (88 chủ đề, 9,214 mục), `library_en` | `s4_vocab_srs_v1`, `lp_toeic_vocab_srs_v1`, `lp_speaking_vocab_srs_v1`, `lp_library_vocab_v1` | Gỡ thẻ Vocab chính khỏi lưới `ielts/` & `toeic/`, giữ 1 lối tắt gọn sang `/vocab/`; thêm lối tắt ở tab `Vocab (88)` Speaking. |
| **Tiếng Anh (`en`) — Phụ trợ** | Thống kê `listening_srs` (2,176) & `reading_srs` (2,969) trong tổng EN | `s4_listening_srs_v1`, `s4_reading_srs_v1` | Giữ nguyên tô sáng & học kèm bài đọc/nghe. |
| **Tiếng Trung (`zh`)** | `hsk_core` (5,112 + 100 HSK 3.0), `library_zh` | `lp_hsk_vocab_srs_v1`, `lp_library_vocab_v1` | Gỡ thẻ Vocab chính khỏi lưới `hsk/`, giữ 1 lối tắt gọn sang `/vocab/`; giữ `HSK Shooter`. |
| **Cá nhân (sẵn nền Đợt 2)** | `lp_custom_decks_v1`, `lp_custom_vocab_v1` | `lp_custom_vocab_srs_v1` | Sẵn adapter & schema trong `lp-vocab-store.js`. |

## Bảng bước & Tiêu chí nghiệm thu
| Bước | Đầu việc | Tệp dự kiến | Tiêu chí đạt (Verify) | Trạng thái |
| :-: | :--- | :--- | :--- | :---: |
| 1 | Lập spec `07a`, tạo lõi `assets/lp-vocab-store.js` (Unified Store, Adapters, resolveMediaPath, SM-2 khớp 100% engine cũ, Lazy Loader, Stats/Queue) & unit test trên dữ liệu thật. | `docs/specs/07a-vocab-hub-by-language.md`, `assets/lp-vocab-store.js`, `assets/lp-vocab-store.test.mjs` | `fast_check(js-syntax)` PASS; `node --test` pass 100% cả `lp-vocab-store.test.mjs` & `lp-vocab-synonyms.test.mjs`. | `[x]` |
| 2 | Tạo `assets/lp-vocab-hub-engine.js` & `vocab/index.html` (UI Hub theo ngôn ngữ + SRS 4 bước Flashcard/Quiz/Match/Cloze + `LPVocabSynonyms` + Audio MP3/TTS + Hanzi Writer/HSK Shooter cho ZH). | `assets/lp-vocab-hub-engine.js`, `vocab/index.html` | Cú pháp sạch, inline JS sạch, đủ luồng học EN/ZH & không lỗi console. | `[x]` |
| 3 | Gắn thẻ `Từ Vựng` lên `index.html`, rút/gọn mục Vocab ở `ielts/index.html`, `toeic/index.html`, `hsk/index.html`, lối tắt ở `ielts/speaking/index.html`, cầu điều hướng mềm trên 3 trang `*/vocab/index.html` cũ. | `index.html`, `ielts/index.html`, `toeic/index.html`, `hsk/index.html`, `ielts/speaking/index.html`, `ielts/vocab/index.html`, `toeic/vocab/index.html`, `hsk/vocab/index.html` | 0 link gãy, số liệu Trang chủ & 3 khóa khớp thực tế, cú pháp JS/inline sạch. | `[x]` |
| 4 | Cập nhật `sw.js` (`lp-free-shell-v213`), chạy `fast_check`, toàn bộ unit test, Browser QA Desktop + Mobile `390×844`, `ui-audit` → `verify-evidence` → `step-review` → Converge. | `sw.js`, `docs/specs/07a-vocab-hub-by-language.md` | 0 lỗi cú pháp/console/HTTP >= 400, 0 tràn ngang Mobile, `sw-audit` PASS, unit test PASS 100%. | `[x]` |

## Lộ trình đợt sau (liên kết)
- **Đợt 2:** `docs/specs/07b-custom-vocab-manual-import.md` — Bộ từ cá nhân, thêm tay + auto-enrich 2 tầng (Offline → AI), dán văn bản/CSV, `linkedRef` chống trùng, E2EE Sync & Backup JSON, mở rộng ngôn ngữ tự tạo.
- **Đợt 3:** `docs/specs/07c-vocab-ocr-vision.md` — OCR ảnh → tự tạo thẻ từ vựng (`action: 'vocab_ocr'`), BYOK Gemini Vision + Copy Prompt fallback, Privacy Gate không lưu ảnh.

## Đối chiếu lệch (Converge khi hoàn tất)
- [x] Khớp đủ 4 bước Đợt 1 trên code thực tế và giữ nguyên 100% dữ liệu SRS cũ (`EN: 9 • ZH: 1 • 9 đến hạn` khớp đúng số liệu khi QA trên trình duyệt).
- [x] Đã kiểm tra `ui-audit`, `verify-evidence`, `step-review`: 92/92 unit test PASS, `sw-audit` PASS (`lp-free-shell-v213`, `precache_refs=33, missing=0`), 14/14 mục Browser QA Desktop + Mobile `390×844` PASS (0 console error, 0 HTTP >= 400 trên `127.0.0.1:8899`, 0 tràn ngang), 0 tệp rác & không auto commit/push tại `D:\LinguaPath`.
- [x] Ghi chú nhỏ khi QA: lần tải đầu trước khi reload còn giữ cache SW `v212`, sau reload `v213` cập nhật đầy đủ 6 thẻ trang chủ; các request tới `127.0.0.1:8897` (sync vault local không chạy) trả `ERR_CONNECTION_REFUSED`, không ảnh hưởng chức năng học từ.
