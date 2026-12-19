# Spec 06: Chống chọn nhầm từ đồng nghĩa khi học từ mới (`LPVocabSynonyms`)

- **Mục tiêu:** Ngăn các từ đồng nghĩa / trùng nghĩa cốt lõi (`narrate` / `recount` / `relate`, `clear-cut` / `explicit`, HSK `孩子` / `儿童`…) hoặc đồng âm Pinyin xuất hiện gây chọn nhầm ở Trắc nghiệm, Ghép cặp và Điền từ trên toàn bộ 4 phân hệ học từ LinguaPath; đồng thời hiển thị thẻ phân biệt sắc thái gọn, rõ, dễ đọc.
- **Phạm vi / Không làm:**
  - *Làm:* `assets/lp-vocab-synonyms.js` dùng chung, tích hợp vào `ielts/vocab`, `assets/s4-vocab-engine.js` (IELTS L/R/S), `toeic/vocab`, `hsk/vocab`, thêm vào `sw.js` (`lp-free-shell-v212`), unit test & QA trình duyệt Desktop + Mobile.
  - *Không làm:* Không gọi API ngoài/AI proxy, không đổi cấu trúc dữ liệu bài học gốc (`vocab_data.js`, `confusables_data.js`), không trộn `LP_TOEIC_CONFUSABLES` (phần lớn là cặp khác nghĩa kiểu `economic`/`economical`) vào đồng nghĩa.
- **Ràng buộc kỹ thuật:** Vanilla JS thuần (IIFE hỗ trợ cả browser & Node CommonJS), 100% Zero-PII & offline, 0 emoji (chỉ inline `<svg>`), Mobile-first `100dvh` (`>= 44px` vùng chạm, không tràn ngang `390×844`), tôn trọng `prefers-reduced-motion`, Light/Dark contrast rõ, không tự `git commit`/`git push` tại `D:\LinguaPath`.

## 5 Quyết định đã chốt (`/grill-me`) & Phát hiện thêm
1. **Chiến lược kết hợp:** Chặn đồng nghĩa làm đáp án nhiễu ở Trắc nghiệm, tách ván Ghép cặp, và hiện thẻ phân biệt sắc thái ngắn sau khi trả lời.
2. **Ghép cặp (`Match`) ván cuối bắt buộc va chạm:** Tự gắn gợi ý sắc thái ngắn (nghĩa Anh / Hán-Việt / collocation / từ loại / fallback chữ cái đầu) lên thẻ nghĩa bị trùng **VÀ** vẫn chấp nhận ghép khớp chéo nếu 2 thẻ hiển thị giống hệt nhau (rebind `data-pair` chống deadlock).
3. **Điền từ (`Cloze`) mềm dẻo:** Gõ trúng từ đồng nghĩa đã biết → nhắc nhẹ *"Gần đúng — đó là từ đồng nghĩa…"* kèm chữ cái đầu & độ dài (hoặc Hán-Việt/số chữ) và cho gõ lại **không trừ điểm SRS**. (Không áp dụng cho `dictation`.)
4. **Hiển thị phân biệt & nhịp chuyển câu:** Hiện sẵn mặt sau Flashcard / Intro + hiện bảng gọn sau khi trả lời Trắc nghiệm; chạm vào bảng hoặc bấm **"Giữ xem"** sẽ tạm dừng tự chuyển câu.
5. **Phạm vi đồng bộ:** Áp dụng cả 4 phân hệ (`ielts/vocab`, `toeic/vocab`, `hsk/vocab`, `s4-vocab-engine.js` cho L/R/S) qua helper dùng chung.
6. **Phát hiện thêm:** (a) HSK `zh2py` & `listen_choice` cần lọc trùng Pinyin chuẩn hóa (`excludeSamePinyin`); (b) `ielts/vocab/vocab_data.js` có vài từ lặp khác chủ đề (`crucial`, `craving`, `diminish`, `essential`) nên `Match` phải chặn trùng `word`; (c) `vocab_collocations.js` lazy-load nên cần hydrate lại slot đồng nghĩa & đọc động `LINGUAPATH_VOCAB_COLLOCATIONS`; (d) thêm helper vào `CORE_ASSETS` & nâng `sw.js` lên `lp-free-shell-v212`.

## Bảng bước & Tiêu chí nghiệm thu
| Bước | Đầu việc | Tệp dự kiến | Tiêu chí đạt (Verify) | Trạng thái |
| :-: | :--- | :--- | :--- | :---: |
| 1 | Lập đặc tả, tạo lõi `assets/lp-vocab-synonyms.js` & unit test trên dữ liệu thật IELTS/TOEIC/HSK. | `docs/specs/06-vocab-synonym-guard.md`, `assets/lp-vocab-synonyms.js`, `assets/lp-vocab-synonyms.test.mjs` | `node --check` & `node --test` pass 100% (case `narrate/recount/relate`, HSK `孩子/儿童`, trùng Pinyin, Match collision, Cloze hint). | `[x]` |
| 2 | Tích hợp vào **IELTS Vocab** & **S4VocabEngine** (IELTS L/R/S): lọc nhiễu Quiz, tách ván/cứu cánh Match, Cloze nhắc nhẹ không trừ SRS, thẻ phân biệt + nút **Giữ xem**. | `ielts/vocab/index.html`, `assets/s4-vocab-engine.js`, `ielts/listening/index.html`, `ielts/reading/index.html`, `ielts/speaking/index.html` | `node --check` + kiểm tra cú pháp inline `<script>` 5 file sạch lỗi. | `[x]` |
| 3 | Tích hợp vào **TOEIC Vocab** & **HSK Vocab** (+ lọc trùng Pinyin `zh2py`/`listen` cho HSK). | `toeic/vocab/index.html`, `hsk/vocab/index.html` | Kiểm tra cú pháp inline `<script>` 2 file sạch lỗi. | `[x]` |
| 4 | Cập nhật `sw.js` (`lp-free-shell-v212`), chạy `fast_check`, toàn bộ unit test, Browser QA Desktop + Mobile `390×844`, `ui-audit` → `verify-evidence` → `step-review` → Converge. | `sw.js`, `docs/specs/06-vocab-synonym-guard.md` | 0 lỗi cú pháp, 0 console/HTTP >= 400, 0 tràn ngang Mobile, toàn bộ unit test PASS, offline `sw-audit` PASS. | `[x]` |

## Đối chiếu lệch (Converge khi hoàn tất)
- [x] Mọi mục tiêu & ràng buộc đã khớp code thực tế trên cả 4 phân hệ (`ielts/vocab`, `toeic/vocab`, `hsk/vocab`, `s4-vocab-engine.js` cho L/R/S).
- [x] Điểm phát hiện khi Browser QA đã vá ngay: đổi `.slice(0, maxDefLen)` sang `truncateAtWord(getViDef(w), maxDefLen)` trong `assets/lp-vocab-synonyms.js` để không cắt cụt giữa từ trên ô Match, kèm bổ sung assert trong `assets/lp-vocab-synonyms.test.mjs`.
- [x] Đã khắc phục luôn lỗi nhỏ phát hiện khi QA: thêm `flex-wrap: wrap` cho `.top-switch` ở desktop/tablet hẹp (`>= 641px`) và giữ cuộn ngang 1 dòng ở Mobile (`<= 640px`) trên cả `ielts/reading/index.html` và `ielts/listening/index.html` để pill `Video chữa` không bị cắt mép phải.
- [x] Đã kiểm tra `ui-audit`, `verify-evidence`, `step-review`, 85/85 unit test PASS, 0 tệp rác & không auto commit/push tại `D:\LinguaPath`.
