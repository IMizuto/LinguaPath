# Spec: Đợt 3 — Đồng bộ Lõi AI/Model & Viết Bài mẫu AI chuẩn Simon (IELTS Writing)

- **Mục tiêu:** (1) Vá 4 lỗi/lệch đồng bộ AI & Model ở IELTS Speaking, Từ điển AI, Dàn ý AI Writing và Cloudflare Worker; (2) Thêm chức năng tạo **Bài mẫu AI độc lập chuẩn Simon Band 8.0–8.5** theo nhu cầu (on-demand) ngay trong tab `Bài mẫu` phần chấm IELTS Writing cho các đề chưa có bài mẫu Simon.
- **Phạm vi / Không làm:**
  - *Làm:* Sửa trên `D:\LinguaPath`; tách biệt hoàn toàn Bài mẫu AI độc lập với mục `Bài viết lại Band 8.0+ (giữ ý của bạn)`; chuẩn 4 đoạn có nhãn vai trò + bật/tắt dịch từng đoạn (VN) + 5–6 cụm từ hay có `+ Lưu SRS` + Sao chép + Tạo lại + Copy Prompt + tự đọc ảnh biểu đồ Task 1 + lưu cache cục bộ LRU tối đa 30 đề (`lp_writing_ai_samples_v1`); giữ nguyên 100% bài mẫu Simon gốc; tuân thủ Zero-PII (Luật 91/2025/QH15), `0% Emoji`, Mobile-First `390×844`.
  - *Không làm:* Chưa mở rộng tạo bài mẫu độc lập sang Speaking/TOEIC/HSK; chưa đồng bộ `D:\LinguaPath_Official`, chưa deploy Cloudflare Worker, chưa build APK, chưa tự `git commit`/`git push`.
- **Ràng buộc kỹ thuật:** Vanilla JS/CSS/HTML nhẹ cho máy 8 GB RAM; không truyền API key qua URL query (`?key=`); giữ `REQUIRE_JUDGE_PASSKEY="true"` và `observability.enabled=false` trên Worker.

## Bảng bước & Tiêu chí nghiệm thu

| Bước | Đầu việc | Tệp dự kiến | Tiêu chí đạt (Verify) | Trạng thái |
| :-: | :--- | :--- | :--- | :-: |
| 1 | Vá Speaking & đồng bộ Model 2 chiều với Settings: xoá option ảo `gpt-6-luna`, nạp preset từ `LPAIVerifier.MODEL_PRESETS` (+ hỗ trợ custom model), đồng bộ 2 chiều `prefs.pzGeminiModel` ↔ `lp_ai_verifier_model_v1`, xoá nhánh `gemini-4-`/`gemini-3.8-flash`. | `ielts/speaking/index.html`, `ielts/speaking/speaking.js` | `js-syntax` PASS; `0` hit `gpt-6-luna`; dropdown Speaking hiển thị đúng model chọn ở Settings và đồng bộ ngược lại. | `[x]` |
| 2 | Hợp nhất BYOK cho Từ điển AI (`s4-word-dict.js`) & Dàn ý AI Writing (`requestPzAiOutline`) qua `LPAIVerifier.callLlmJson` (bỏ `?key=` trên URL, hỗ trợ mọi nhà cung cấp); bổ sung retry `429/503` trong `runGemini` và action `writing_sample` (+ ảnh Task 1) ở Worker + unit test. | `assets/s4-word-dict.js`, `ielts/writing/writing.js`, `cloudflare-worker/ai-proxy-worker.js`, `cloudflare-worker/ai-proxy-worker.test.mjs` | `js-syntax` PASS; `0` truyền `?key=` trên URL; `node --test cloudflare-worker/ai-proxy-worker.test.mjs` PASS 100%. | `[x]` |
| 3 | Bổ sung lõi sinh Bài mẫu AI chuẩn Simon vào `LPAIVerifier` (`buildWritingSampleCopyPrompt`, `parseWritingSampleResult`, `generateWritingSample`, Task 1 conclusion guard, cache cục bộ LRU 30 đề `lp_writing_ai_samples_v1`) + unit test. | `assets/lp-ai-verifier.js`, `assets/lp-ai-verifier.test.mjs` | `js-syntax` PASS; `node --test assets/lp-ai-verifier.test.mjs` PASS 100% (parse/repair JSON, Task 1 guard, wordCount, LRU 30 đề). | `[x]` |
| 4 | Dựng UI tab `Bài mẫu` phần chấm Writing (khi `!sampleText`: nút Tạo bài mẫu AI + Copy Prompt; khi có kết quả/cache: 4 đoạn có nhãn vai trò, bật/tắt dịch VN, 5–6 cụm từ `+ Lưu SRS`, Sao chép, Tạo lại, nhãn nguồn AI); bump `sw.js` (`lp-free-shell-v197`); QA trình duyệt Desktop + Mobile `390×844` và chốt Converge. | `ielts/writing/writing.js`, `ielts/writing/writing.css`, `ielts/writing/index.html`, `sw.js`, `docs/specs/03-ai-model-sync-writing-sample.md` | `sw-audit` PASS (`missing=0`); toàn bộ `node --test` PASS; Browser QA 0 lỗi console, 0 tràn ngang, giữ nguyên bài mẫu Simon gốc; tick Converge `[x]`. | `[x]` |

## Đối chiếu lệch (Converge khi hoàn tất)
- [x] Speaking, Settings, Từ điển AI, Dàn ý Writing và Worker đồng bộ Model/BYOK/retry sạch, không còn `gpt-6-luna` hay `?key=` trên URL.
- [x] Tab `Bài mẫu` phần chấm IELTS Writing hoạt động on-demand + cache LRU 30 đề cho đề chưa có Simon, giữ nguyên 100% bài mẫu Simon gốc.
- [x] Các điểm lệch phát sinh (nếu có) đã cập nhật lại vào bảng trên.
