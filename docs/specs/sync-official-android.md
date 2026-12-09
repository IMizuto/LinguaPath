# Spec: Cập nhật Android Navigation & Đồng bộ UI/HSK Shooter sang LinguaPath_Official

- **Mục tiêu:** Đồng bộ chuẩn điều hướng `ielts/index.html` cho Android Native ở `D:\LinguaPath` và đưa trọn bộ 5 bước nâng cấp UI Unification + Mobile UX + 3-Hub/3-Vocab Parity + HSK Shooter từ `D:\LinguaPath` sang `D:\LinguaPath_Official`, bảo toàn 100% đặc thù bản cộng đồng phi lợi nhuận.
- **Phạm vi / Không làm:**
  - *Làm:* Cập nhật `BackNavigationPolicy.kt` + `BackNavigationPolicyTest.kt` ở `D:\LinguaPath`; áp patch sạch 34 tệp UI sang `D:\LinguaPath_Official`; tạo 2 trang mới `ielts/index.html` (số liệu Official) & `hsk/shooter/index.html` trên Official; merge có kiểm soát 5 tệp đặc thù Official (`index.html`, `sw.js`, `hsk/index.html`, `toeic/index.html`, `ielts/writing/index.html`); kiểm chứng toàn diện & chốt mốc commit cục bộ Official.
  - *Không làm:* Không ghi đè 4 tệp cấu hình riêng Official (`auth.js`, `settings/index.html`, `assets/s4-whisper.js`, `assets/s4-word-dict.js`); không chép `docs/specs/` hay `android-app/` sang Official; không tự `git commit` ở `D:\LinguaPath` và không `git push` khi chưa có lệnh rõ.
- **Ràng buộc kỹ thuật:** Zero-PII / Local-First (Luật 91/2025/QH15), prefix cache `lp-off-shell-v183` trên Official, giữ đúng số liệu IELTS Official (`2,876 từ SRS` / `359 bài`: Foundation `5 mục / 64 từ`, Vocab `2,206 từ`, Grammar `156 bài`, Listening `44 bài / 90 từ / 2 CBT`, Reading `24 bài / 162 từ / 2 CBT`, Writing `39 bài / 24 CBT`, Speaking `96 bài / 418 từ / 26 Mock`), giữ 2 nút `Minh bạch AI` (`#btnAiTransparency`) & `Thực nghiệm` (`#btnImpactReport`) trên `D:\LinguaPath_Official\index.html`, `fast_check(presets=["js-syntax", "sw-audit"])` đạt 0 lỗi.

## Bảng bước & Tiêu chí nghiệm thu

| Bước | Đầu việc | Tệp dự kiến | Tiêu chí đạt (Verify) | Trạng thái |
| :-: | :--- | :--- | :--- | :---: |
| 1 | Cập nhật Android `BackNavigationPolicy` nhận diện `ielts/` ngang hàng `hsk/`, `toeic/` (giữ tương thích ngược `#ielts`) & cập nhật unit test. | `android-app/app/src/main/java/io/linguapath/community/BackNavigationPolicy.kt`, `BackNavigationPolicyTest.kt` | Đọc đối chiếu logic 3 Hub đồng nhất; chạy Gradle unit test (nếu JDK sẵn) hoặc kiểm tra tĩnh sạch. | `[x]` |
| 2 | Áp patch sạch 34 tệp UI + tạo 2 trang mới `ielts/index.html` (đúng số liệu Official `2,876 từ / 359 bài`) & `hsk/shooter/index.html` trên `D:\LinguaPath_Official`. | 34 tệp UI sạch + `D:\LinguaPath_Official\ielts\index.html` [NEW] + `D:\LinguaPath_Official\hsk\shooter\index.html` [NEW] | `git apply --ignore-whitespace` sạch 0 conflict; 0 missing refs; số liệu IELTS Official khớp 100%. | `[x]` |
| 3 | Merge thủ công có kiểm soát 5 tệp đặc thù Official (`index.html`, `sw.js` → `lp-off-shell-v183`, `hsk/index.html`, `toeic/index.html`, `ielts/writing/index.html`). | 5 tệp trên tại `D:\LinguaPath_Official` | Giữ nguyên `Minh bạch AI`, `Thực nghiệm`, `lp-impact-telemetry.js`, prefix `lp-off-`, Zero-PII; đủ `./ielts/index.html` trong `CORE_ASSETS` & `./hsk/shooter/index.html` trong `OFFLINE_PACKS.hsk`. | `[x]` |
| 4 | Kiểm chứng toàn diện `D:\LinguaPath_Official` (`js-syntax`, `sw-audit`, HTML/inline JS/refs/0% Emoji, HTTP 200) & tạo 1 `git commit` cục bộ gọn trên Official (chưa push trừ khi có lệnh rõ). | Toàn bộ `D:\LinguaPath_Official` | `fast_check(presets=["js-syntax", "sw-audit"])` PASS 0 lỗi; HTTP 200 các tuyến chính; `git status` sạch không lẫn rác/PII. | `[x]` |

## Đối chiếu lệch (Converge khi hoàn tất)
- [x] Mọi mục tiêu & ràng buộc đã khớp code thực tế ở cả 2 repo.
- [x] Không mất bất kỳ tính năng, số liệu bài học hay chính sách Zero-PII đặc thù nào của `D:\LinguaPath_Official`.
- [x] Các điểm lệch phát sinh (nếu có) đã cập nhật lại vào bảng trên.
