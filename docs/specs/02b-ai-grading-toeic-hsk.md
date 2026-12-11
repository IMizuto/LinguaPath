# Spec: Đợt 2B — Mở rộng Chấm điểm AI sang TOEIC Speaking-Writing & HSK Writing/Speaking

- **Mục tiêu:** Xây dựng engine chấm điểm 3 tầng (Offline 0ms / Proxy Passkey `exam_grade` / BYOK) kèm kiểm chứng trích dẫn (`locateQuoteInSource` bao gồm CJK), Sanity Guard, Copy Prompt và UI báo cáo chuẩn hóa Liquid Glass dùng chung cho **TOEIC Speaking & Writing (ETS 0–200)**, **HSK Writing 5–6 (0–100 + sửa `病句`)**, và **HSK Speaking / HSKK (0–100 + Pinyin/dịch Việt)**.
- **Phạm vi / Không làm:**
  - *Làm:* Sửa trên `D:\LinguaPath`; giữ nguyên 100% chấm nhanh 0ms và `localStorage` keys tiến độ cũ của TOEIC SW, HSK Writing, HSK Speaking; tuân thủ Zero-PII (Luật 91/2025/QH15), `0% Emoji`, Mobile-First `390×844` (`>= 44px`).
  - *Không làm:* Chưa đồng bộ sang `D:\LinguaPath_Official`, chưa deploy Worker, chưa build APK, chưa tự `git commit`/`git push`.

## Bảng bước & Tiêu chí nghiệm thu

| Bước | Đầu việc | Tệp dự kiến | Tiêu chí đạt (Verify) | Trạng thái |
| :-: | :--- | :--- | :--- | :-: |
| 1 | Lập `mini-spec` Đợt 2B; bổ sung `evaluateToeicSwHybrid`, `buildToeicSwCopyPrompt`, `evaluateHskWritingHybrid`, `buildHskWritingCopyPrompt`, `evaluateHskSpeakingHybrid`, `buildHskSpeakingCopyPrompt`, và `renderUnifiedExamReportHtml` vào `assets/lp-ai-verifier.js` + unit test. | `docs/specs/02b-ai-grading-toeic-hsk.md` [NEW], `assets/lp-ai-verifier.js`, `assets/lp-ai-verifier.test.mjs` | `js-syntax` & `node --test` PASS 100% (bao gồm test TOEIC SW, HSK Writing 5–6, HSKK, CJK quote grounding, Unified Report HTML). | `[x]` |
| 2 | Tích hợp Chấm sâu AI (ETS `0–200`), Copy Prompt AI, badge trạng thái AI & báo cáo chuẩn hóa `#swAiReportMount` vào `toeic/speaking-writing/index.html` (giữ nguyên 100% `gradeActiveSet()` 0ms). | `toeic/speaking-writing/index.html` | Inline JS sạch; test chấm 0ms + AI fallback + Copy Prompt + `+ Lưu SRS` (`toeic`) hoạt động mượt. | `[x]` |
| 3 | Tích hợp Chấm sâu AI, Copy Prompt AI, badge trạng thái AI & báo cáo chuẩn hóa vào `hsk/writing/index.html` (HSK 5–6) và `hsk/speaking/index.html` (HSKK + ô transcript sửa tay). | `hsk/writing/index.html`, `hsk/speaking/index.html` | Inline JS sạch; test trích dẫn chữ Hán, Pinyin/dịch Việt, Nghe mẫu (`speak`/`speakZh`) & `+ Lưu SRS` (`hsk`). | `[x]` |
| 4 | Cập nhật `sw.js` (`lp-free-shell-v195`), kiểm chứng toàn diện (`js-syntax`, `sw-audit`, inline JS, `node --test`, Zero-PII, kiểm thử trình duyệt `127.0.0.1:8899` Desktop + Mobile `390×844`) và chốt Converge. | `sw.js`, `docs/specs/02b-ai-grading-toeic-hsk.md` | Toàn bộ check & kiểm thử thực tế đạt 0 lỗi console, 0 HTTP 404, 0 tràn ngang Mobile; tick Converge `[x]`. | `[x]` |

## Đối chiếu lệch (Converge khi hoàn tất)
- [x] Cả 3 phân hệ TOEIC SW, HSK Writing 5–6 và HSKK hỗ trợ đầy đủ 3 tầng chấm điểm + Copy Prompt + Lưu SRS.
- [x] Giao diện báo cáo chuẩn hóa Liquid Glass `0% Emoji`, không tràn ngang ở `390×844`, giữ nguyên dữ liệu cũ.
- [x] Các điểm lệch phát sinh (nếu có) đã cập nhật lại vào bảng trên.
