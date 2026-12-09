# Spec: Đồng bộ Giao diện, Chức năng, Mobile UX & Tách Game Bắn từ HSK

- **Mục tiêu:** Đồng nhất bố cục, tên chức năng, hệ thống icon SVG và khung ảnh minh họa giữa 3 khóa học (`IELTS`, `HSK`, `TOEIC`) và Trang chủ; sửa triệt để lỗi thanh trên cố định che vùng đọc trên điện thoại; tách và tối ưu Game Bắn từ Hán tự thành phân hệ độc lập ngoài Hub HSK.
- **Phạm vi / Không làm:**
  - *Làm:* Tách `ielts/index.html` đồng cấu trúc với `hsk/index.html` & `toeic/index.html`; làm gọn Trang chủ `index.html`; chuẩn hóa thứ tự Topbar + đổi nhãn modal chiến thuật thành `Chiến thuật`; xóa 100% Emoji & đồng nhất khung ảnh minh họa; sửa toàn bộ Modal & thanh phụ trên Mobile (`92dvh`, tab 1 hàng cuộn ngang, bỏ sticky phụ); đồng bộ 3 trang Từ vựng; tách `hsk/shooter/index.html` + tối ưu `hsk-shooter.js`; cập nhật `sw.js`.
  - *Không làm:* Không đổi bộ nhận diện Liquid Glass / Ghibli / Sổ tay / Gốc hiện có; không đổi schema dữ liệu bài học hay `localStorage` keys tiến độ/SRS/kỷ lục (`lp_hsk_shooter_best_v1`); không thêm bundler/framework nặng; không tự `git commit`/`git push`; không đụng vào 12 tệp WIP khác ngoài phạm vi (riêng `index.html`, `sw.js` chỉ sửa đúng vùng liên quan ở các bước sau).
- **Ràng buộc kỹ thuật:** Vanilla HTML/CSS/JS, tối ưu RAM 8 GB, Mobile-First `100dvh` (vùng chạm `>= 44px`, hỗ trợ `safe-area-inset` và bàn phím ảo Android/iOS), Zero-PII / Local-First (Luật 91/2025/QH15), giữ redirect ngược `#ielts` -> `ielts/index.html` và lối tắt `hsk/vocab/index.html?mode=shooter` -> `hsk/shooter/index.html`, chạy `fast_check(presets=["js-syntax", "sw-audit"])` sạch.

## Quyết định thiết kế đã chốt (`/grill-me`)
1. **3 Hub đồng bộ:** Tách `ielts/index.html` giống `hsk/index.html` & `toeic/index.html` (kèm bộ lọc Band/Mốc, giữ redirect `#ielts`).
2. **Tên & Topbar đồng nhất:** Tên card Hub gọn đồng dạng (`Từ vựng`, `Ngữ pháp`, `Luyện nghe`, `Đọc hiểu`, `Luyện viết`, `Luyện nói`, `Thi thử`, giữ `Bài giảng HSK`); nút/modal chiến thuật thống nhất tên **`Chiến thuật`**; Topbar cố định `[Trái: Quay lại | Mục lục | Tên trang]` — `[Phải: Chiến thuật | Lịch sử | Ủng hộ | Sáng/Tối]`.
3. **Hình ảnh & Biểu tượng:** Xóa sạch Emoji (kể cả Game Bắn từ & thông báo), chuẩn hóa 1 bộ icon SVG `stroke-width: 1.8` và khung ảnh minh họa thống nhất tỷ lệ, bo góc, nền kính.
4. **Game Bắn từ HSK:** Tách thành `hsk/shooter/index.html` + thẻ nổi bật trên `hsk/index.html`, giữ nút mở nhanh từ Từ vựng & Bài giảng HSK, tối ưu Mobile `100dvh` + chọn cấp HSK 1–6 / 3.0 / SRS tại sảnh.
5. **Mobile UX:** Modal dùng `92dvh`/bottom-sheet, đầu 1 dòng gọn + tab 1 hàng vuốt ngang (`overflow-x: auto`); trang học bỏ sticky thanh phụ, mode/unit-bar dùng 1 hàng cuộn ngang hoặc dropdown.
6. **Trang chủ & Từ vựng:** Trang chủ chỉ giữ Khóa học + AI Study Coach + lối tắt gọn tới `settings/index.html#sec-data`; đồng bộ 3 trang Từ vựng dùng Topbar + dropdown chọn chế độ trên Mobile.

## Bảng bước & Tiêu chí nghiệm thu

| Bước | Đầu việc | Tệp dự kiến | Tiêu chí đạt (Verify) | Trạng thái |
| :-: | :--- | :--- | :--- | :---: |
| 1 | Sửa triệt để lỗi thanh trên cố định Modal/Sticky trên Mobile; thêm class khung ảnh `.lp-media-frame` & bổ sung icon SVG thiếu (0% Emoji). | `assets/s4-ui.css`, `assets/s4-ui.js`, `ielts/speaking/speaking.css`, `hsk/hsk-lectures-modal.js`, `toeic/toeic-lectures-modal.js`, `ielts/grammar/index.html`, `toeic/grammar/index.html` | `fast_check(presets=["js-syntax"])` đạt; mở modal Chiến thuật & Bài giảng ở 390×844 hiển thị >70% vùng đọc. | `[x]` |
| 2 | Tách `ielts/index.html` đồng bộ HSK/TOEIC; làm gọn `index.html` (redirect `#ielts`, gom Offline/Backup); chuẩn hóa tên/icon 3 Hub & link Back thông minh. | `ielts/index.html` [NEW], `index.html`, `hsk/index.html`, `toeic/index.html`, `assets/s4-ui.js`, `assets/s4-global-search.js`, `ielts/*/index.html`, `ielts/speaking/speaking.js`, `ielts/writing/writing.js` | `js-syntax` đạt; điều hướng Portal <-> 3 Hub <-> trang con và `#ielts` redirect hoạt động chuẩn. | `[x]` |
| 3 | Chuẩn hóa Topbar, đổi nhãn `Cẩm nang`/`Cheat Sheet`/`Bài giảng Chiến thuật` -> `Chiến thuật`, bỏ sticky phụ & đồng bộ khung ảnh đề thi. | `ielts/{listening,reading,writing,speaking,grammar,foundation}/index.html`, `hsk/{listening,reading,writing,speaking,grammar,lessons,mock}/index.html`, `toeic/{listening,reading,grammar,speaking-writing,mock}/index.html` | `js-syntax` đạt; kiểm tra đồng nhất thứ tự Topbar, nút `Chiến thuật` & thanh trượt 1 hàng ở 390×844. | `[x]` |
| 4 | Đồng bộ 3 trang Từ vựng (đưa `hsk/vocab` về Topbar + dropdown chế độ Mobile, chuẩn tên 7 chế độ, nút `Dễ nhầm`, khung ảnh `.fc-front-img`/`.word-card-img`, 0% Emoji). | `hsk/vocab/index.html`, `ielts/vocab/index.html`, `toeic/vocab/index.html` | `js-syntax` đạt; chuyển chế độ & xem Flashcard trên 390×844 đồng bộ cả 3 khóa. | `[x]` |
| 5 | Tách Game Bắn từ sang `hsk/shooter/index.html`, tối ưu `hsk-shooter.js` (0% Emoji, chọn cấp HSK tại sảnh, Mobile `100dvh` + `visualViewport`), gắn thẻ lên `hsk/index.html`, cập nhật `sw.js`. | `hsk/shooter/index.html` [NEW], `hsk/vocab/hsk-shooter.js`, `hsk/index.html`, `hsk/vocab/index.html`, `hsk/lessons/index.html`, `hsk/lessons/lessons-slides-workbook.js`, `sw.js` | `fast_check(presets=["js-syntax", "sw-audit"])` đạt; chơi đủ 3 chế độ trên `127.0.0.1:8899` (390×844), giữ nguyên `lp_hsk_shooter_best_v1`. | `[x]` |

## Đối chiếu lệch (Converge khi hoàn tất)
- [x] Mọi mục tiêu & ràng buộc đã khớp code thực tế.
- [x] Không còn Emoji trong UI/Game; không còn modal hay thanh phụ che khuất vùng đọc Mobile.
- [x] Các điểm lệch phát sinh (nếu có) đã cập nhật lại vào bảng trên.
