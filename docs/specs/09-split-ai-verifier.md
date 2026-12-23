# Spec: Tách `assets/lp-ai-verifier.js` thành Core Facade + 3 Submodule (#12b)
- **Mục tiêu:** Chia nhỏ `assets/lp-ai-verifier.js` (5.916 dòng, ~316 KB) thành Core Facade nhẹ (~68 KB) và 3 submodule độc lập không phụ thuộc chéo (`lp-ai-ielts.js`, `lp-ai-writing-sample.js`, `lp-ai-exams.js`), giữ 100% tương thích ngược `window.LPAIVerifier` và `require('./lp-ai-verifier.js')`.
- **Phạm vi / Không làm:**
  - *Làm:* `assets/lp-ai-verifier.js`, `assets/lp-ai-ielts.js` [NEW], `assets/lp-ai-writing-sample.js` [NEW], `assets/lp-ai-exams.js` [NEW], 8 trang HTML + `assets/lp-vocab-custom.js`, `sw.js` (`lp-free-shell-v221`), `assets/lp-ai-verifier.test.mjs`.
  - *Không làm:* Không đổi thuật toán chấm điểm hay contract API; không gộp 4 trang từ vựng con (#11b); **KHÔNG** tự `git commit`/`git push` trên `D:\LinguaPath`.
- **Ràng buộc kỹ thuật:** Windows 11 8 GB RAM, Vanilla JS/UMD (0 npm dep), Zero-PII/Local-First (Luật 91/2025/QH15), không rò rỉ biến global ngoài `LPAIVerifier`, 0 phụ thuộc chéo giữa các submodule.

## Bảng bước & Tiêu chí nghiệm thu
| Bước | Đầu việc | Tệp dự kiến | Tiêu chí đạt (Verify) | Trạng thái |
| :---: | :--- | :--- | :--- | :---: |
| 1 | Lập `mini-spec` Đợt 2 `#12b` và đối chiếu ranh giới hàm/phụ thuộc. | `docs/specs/09-split-ai-verifier.md` | Spec gọn `<= 60` dòng, ranh giới 0 cross-submodule dep. | `[x]` |
| 2 | Tách `lp-ai-verifier.js` thành Core Facade + `lp-ai-ielts.js` + `lp-ai-writing-sample.js` + `lp-ai-exams.js` qua `_registerModule` (auto-require trên Node). | `assets/lp-ai-verifier.js`, `assets/lp-ai-ielts.js`, `assets/lp-ai-writing-sample.js`, `assets/lp-ai-exams.js` | `js-syntax` PASS; `node assets/lp-ai-verifier.test.mjs` PASS 16/16; khớp 100% public keys gốc. | `[x]` |
| 3 | Cập nhật thẻ `<script>` / dynamic loader trên 9 điểm chạm & nâng `sw.js` lên `lp-free-shell-v221` (thêm 3 tệp mới vào `CORE_ASSETS`). | `ielts/writing`, `ielts/speaking`, `library`, `index.html`, `toeic/speaking-writing`, `hsk/writing`, `hsk/speaking`, `settings`, `assets/lp-vocab-custom.js`, `sw.js` | `sw-audit` PASS (`v221`, `missing=0`). | `[x]` |
| 4 | Thêm unit test tải rời từng submodule & parity API; chạy đủ 8 test suite + Firebase + WASM + smoke HTTP localhost; tick `Converge`. | `assets/lp-ai-verifier.test.mjs`, `docs/specs/09-split-ai-verifier.md` | Toàn bộ test PASS, smoke HTTP `200` cả 4 JS & 8 HTML, `git status` sạch không rác/PII. | `[x]` |

## Đối chiếu lệch (Converge khi hoàn tất)
- [x] Mọi mục tiêu & ràng buộc `#12b` đã khớp code thực tế (100% API parity, 0 cross-submodule dep, không commit/push trên `D:\LinguaPath`).
- [x] Toàn bộ kiểm chứng tự động và smoke HTTP localhost đạt 100%.
