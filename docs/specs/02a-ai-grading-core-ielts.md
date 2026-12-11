# Spec: Đợt 2A — Lõi AI Proxy / BYOK / Settings + Hiệu chuẩn & UI Báo cáo IELTS

- **Mục tiêu:** Chuẩn hóa danh sách Model & luồng BYOK/Passkey Fail-Closed; bổ sung mục cấu hình & kiểm tra kết nối AI trong Trung tâm Cài đặt; nâng cấp Cloudflare Worker (`speaking_grade`, `exam_grade`, JSON repair); hiệu chuẩn chấm IELTS Writing/Speaking (Overview Task 1, chống copy đề bài, hậu kiểm Speaking v2); nâng cấp UI/UX báo cáo IELTS Writing & Speaking (so sánh Gốc ↔ Band 8.0+, lời giải thích tiếng Việt, `0% Emoji`, Mobile `390×844`).
- **Phạm vi / Không làm:**
  - *Làm:* Sửa trên `D:\LinguaPath`; giữ nguyên 100% Zero-PII / Local-First (Luật 91/2025/QH15), `REQUIRE_JUDGE_PASSKEY = "true"`, `observability.enabled = false`; không làm gãy 55 unit test hiện có.
  - *Không làm:* Chưa mở rộng sang TOEIC SW & HSK (tách sang Đợt 2B); chưa đồng bộ `D:\LinguaPath_Official`; chưa chạy `wrangler deploy`, chưa build APK, chưa tự `git commit`/`git push`.

## Bảng bước & Tiêu chí nghiệm thu

| Bước | Đầu việc | Tệp dự kiến | Tiêu chí đạt (Verify) | Trạng thái |
| :-: | :--- | :--- | :--- | :-: |
| 1 | Lập `mini-spec` Đợt 2A; chuẩn hóa bảng Model/BYOK/Fallback, sửa `canUseProxy` fail-closed, bổ sung `getAiConnectionMode` / `formatFriendlyErrorVi` / `testAiConnection` / JSON repair; thêm cấu hình & Test kết nối AI vào Trung tâm Cài đặt. | `docs/specs/02a-ai-grading-core-ielts.md` [NEW], `assets/lp-ai-verifier.js`, `settings/index.html` | `js-syntax` PASS; inline JS `settings/index.html` sạch; lưu/xóa/test BYOK & Passkey hoạt động trên `localStorage`, Zero-PII. | `[x]` |
| 2 | Nâng cấp Cloudflare Worker (`speaking_grade`, `exam_grade` đủ hạn mức prompt/tokens, fallback model Gemini, repair JSON an toàn, giữ 100% Fail-Closed & Zero-PII) + bổ sung unit test Worker. | `cloudflare-worker/ai-proxy-worker.js`, `cloudflare-worker/ai-proxy-worker.test.mjs`, `assets/lp-ai-verifier.js` | `node --test` PASS 100% (tất cả test cũ + test mới cho `speaking_grade`, `exam_grade`, JSON repair). | `[x]` |
| 3 | Hiệu chuẩn IELTS Writing & Speaking (mở rộng `hasOverviewSignal` & vá điều kiện thiếu Overview Task 1, thêm `promptCopyRatio`, hỗ trợ CJK trong `locateQuoteInSource`, hậu kiểm Speaking v2, nối `verifyPastedFeedbackText`) + unit test verifier. | `assets/lp-ai-verifier.js`, `assets/lp-ai-verifier.test.mjs`, `ielts/writing/writing.js`, `ielts/speaking/speaking.js` | `js-syntax` & `node --test` PASS 100%; không làm gãy 55 test cũ. | `[x]` |
| 4 | Nâng cấp UI/UX báo cáo IELTS Writing & Speaking (badge `Offline 0ms · Zero-PII` / `BYOK` / `Passkey`, thông báo lỗi tiếng Việt + nút mở Cài đặt AI / Copy Prompt, nút Copy bài mẫu Speaking, đối chiếu Gốc ↔ Band 8.0+, Mobile `390×844` & `0% Emoji`). | `ielts/writing/writing.js`, `ielts/writing/writing.css`, `ielts/speaking/speaking.js`, `ielts/speaking/speaking.css`, `assets/lp-ai-verifier.js` | `fast_check(presets=["js-syntax", "sw-audit"])` PASS; kiểm thử thực tế trên `127.0.0.1:8899` (Desktop + Mobile `390×844`) sạch. | `[x]` |

## Đối chiếu lệch (Converge khi hoàn tất)
- [x] Mọi model preset, BYOK, Passkey Fail-Closed và Worker actions khớp 100% giữa Client & Worker.
- [x] IELTS Writing & Speaking đạt chuẩn hiệu chuẩn, UI Mobile `390×844` không tràn ngang, `0% Emoji`.
- [x] Các điểm lệch phát sinh (nếu có) đã cập nhật lại vào bảng trên.
