# Spec: Đợt 1 — Xóa ảnh Từ vựng, Fix ảnh Task 2 Writing & Vá lỗi đè âm thanh

- **Mục tiêu:** Sửa triệt để lỗi ảnh Task 1 chèn sang Task 2 trong IELTS Writing; bỏ hiển thị và xóa ảnh học từ mới (IELTS & TOEIC, giữ 100% file `.mp3`); vá triệt để lỗi âm thanh học từ mới bị đè lên nhau trên IELTS, TOEIC, HSK & `s4-vocab-engine.js`.
- **Phạm vi / Không làm:**
  - *Làm:* Sửa trên `D:\LinguaPath`; giữ nguyên 100% 4.169 `.mp3` trong `ielts/vocab/media/` và `assets/packs/vocab-audio-manifest.json`; xóa 1.805 tệp ảnh (~54 MB) ở IELTS Vocab và 20 `.svg` ở `toeic/vocab/media/`, cập nhật `sw.js` (`lp-free-shell-v194`).
  - *Không làm:* Chưa đụng hệ thống chấm điểm AI (tách sang Đợt 2); chưa đồng bộ `D:\LinguaPath_Official`; chưa tự `git commit`/`git push`.
- **Quyết định đã chốt (`/grill-me`):**
  1. Xóa ảnh cả IELTS Vocab & TOEIC Vocab (gỡ UI + CSS + xóa tệp ảnh trên đĩa + dọn `sw.js`), giữ nguyên 100% `.mp3`.
  2. Âm thanh từ vựng thống nhất 1 luồng duy nhất: cắt âm cũ & hủy timer cũ tức thì khi chuyển thẻ/bấm loa; giữ đọc lại 1 lần gọn sau khi trả lời (chặn chồng sang thẻ tiếp).
  3. Chặn ảnh ở Task 2 trong cả UI CBT, Review/AI Vision, Retake/Submit và `writing_parser.js`.
  4. Tách 2 Đợt rõ ràng (`D:\LinguaPath` trước -> Đợt 2 chấm điểm -> mới đồng bộ Official/Worker/APK).

## Bảng bước & Tiêu chí nghiệm thu

| Bước | Đầu việc | Tệp dự kiến | Tiêu chí đạt (Verify) | Trạng thái |
| :-: | :--- | :--- | :--- | :-: |
| 1 | Lập `mini-spec` Đợt 1 & sửa triệt để lỗi ảnh Task 1 chèn sang Task 2 (Practice Zone, Review/AI Vision, Retake/Submit, `writing_parser.js`). | `docs/specs/01-vocab-media-audio-writing-img.md` [NEW], `ielts/writing/writing.js`, `ielts/writing/writing_parser.js` | `js-syntax` PASS; mọi bài Task 2 PZ (`buildPzLessonFromPart`, `buildPzPairLesson`) có `task2.images.length === 0`, Task 1 giữ nguyên ảnh. | `[x]` |
| 2 | Bỏ hiển thị ảnh ở IELTS & TOEIC Vocab, dọn CSS/fallback thừa, xóa 1.805 tệp ảnh IELTS + 20 `.svg` TOEIC, cập nhật `sw.js` (`lp-free-shell-v194`). | `ielts/vocab/index.html`, `toeic/vocab/index.html`, `ielts/vocab/media/*`, `toeic/vocab/media/*`, `sw.js` | `js-syntax` & `sw-audit` PASS (`missing=0`); còn đủ 4.169 `.mp3`, 0 ảnh; localhost không lỗi 404. | `[x]` |
| 3 | Vá triệt để lỗi âm thanh từ mới đè nhau (cắt chéo `s4-ui.js`/`hsk-tts.js`, hủy `autoPlayTimer`, kiểm tra token sau `await play()`). | `assets/s4-ui.js`, `assets/s4-vocab-engine.js`, `ielts/vocab/index.html`, `toeic/vocab/index.html`, `hsk/vocab/index.html`, `hsk/hsk-tts.js` | `js-syntax` PASS; test bấm loa/chuyển thẻ nhanh/trả lời/từ điển trên cả 3 trang Vocab không đè âm. | `[x]` |
| 4 | Nghiệm thu tổng thể Đợt 1 (`verify-evidence` → `step-review`), chạy lại 55 unit test không hồi quy, chốt Converge. | `docs/specs/01-vocab-media-audio-writing-img.md` | Toàn bộ check & kiểm thử localhost sạch; tick Converge `[x]` và chờ duyệt sang Đợt 2. | `[x]` |

## Đối chiếu lệch (Converge khi hoàn tất)
- [x] Mọi mục tiêu & quyết định `/grill-me` đã khớp code thực tế.
- [x] Không còn ảnh trong học từ mới; Task 2 Writing không dính ảnh; âm thanh không đè nhau.
- [x] Các điểm lệch phát sinh (nếu có) đã cập nhật lại vào bảng trên.
