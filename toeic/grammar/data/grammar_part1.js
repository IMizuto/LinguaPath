/* LinguaPath TOEIC Grammar — Phần 1: Chặng 1 (tg_01..tg_12, 0–350) & Chặng 2 (tg_13..tg_26, 350–550)
 * 26 chuyên đề ngữ pháp chuẩn ETS × 6 câu trắc nghiệm Part 5–6 = 156 câu có giải thích tiếng Việt chi tiết.
 */
(function () {
  "use strict";
  var DATA = [
  {
    "id": "tg_01",
    "order": 1,
    "level": 1,
    "unitTitle": "Chặng 1 • Lấy gốc Từ loại & 6 Thì cơ bản (0–350)",
    "category": "Từ loại",
    "partTag": "Part 5",
    "title": "Cấu trúc câu cơ bản S–V–O & 5 mẫu câu",
    "speedTip": "Mẹo 5 giây: Mỗi mệnh đề chỉ có ĐÚNG 1 động từ chính chia thì. Thấy câu thiếu động từ chính thì loại ngay V-ing đứng lẻ và To-V.",
    "formula": "S + V | S + V + O | S + V(linking) + C | S + V + IO + DO | S + V + O + OC",
    "summary": "Mọi câu tiếng Anh chuẩn TOEIC đều xoay quanh khung Chủ ngữ (S) và Động từ chính (V). Nắm vững 5 mẫu câu cơ bản giúp bạn xác định nhanh vị trí chỗ trống cần điền Danh từ, Động từ hay Tính từ trong Part 5.",
    "lectureHtml": "<h2>1. Bản chất cốt lõi &amp; Phản xạ 5 giây trong phòng thi ETS</h2>\n<p>Trong bài thi TOEIC Reading, thí sinh chỉ có <strong>75 phút</strong> để giải <strong>100 câu</strong>, trong đó <strong>Part 5 (30 câu)</strong> và <strong>Part 6 (16 câu)</strong> đòi hỏi tốc độ xử lý trung bình <strong>15–20 giây/câu</strong> để dành thời gian cho Part 7 đọc hiểu dài. Hơn <strong>40% câu hỏi Part 5</strong> xoay quanh khung xương sống của câu tiếng Anh: xác định đúng thành phần <strong>Chủ ngữ (S)</strong>, <strong>Động từ chính (V)</strong> và thành phần theo sau (Tân ngữ <code>O</code> hoặc Bổ ngữ <code>C</code>).</p>\n<p>Quy luật sắt bạn phải khắc cốt ghi tâm trước khi nhìn 4 đáp án A/B/C/D: <strong>Một mệnh đề hoàn chỉnh bắt buộc có ít nhất 1 Chủ ngữ (S) và ĐÚNG 1 Động từ chính đã chia thì (Finite Verb)</strong>. Mọi dạng <code>V-ing</code> đứng lẻ, <code>To-V</code> hoặc <code>V3/-ed</code> phân từ khi không có trợ động từ đi kèm chỉ là <em>động từ chưa chia (Non-finite Verb)</em> và <strong>không bao giờ</strong> được chọn làm động từ chính cho mệnh đề.</p>\n\n<h3>Kỹ thuật \"Gọt râu ria\" (Stripping Modifiers) trong 2 giây</h3>\n<p>Đề thi ETS rất thích kéo dài chủ ngữ hoặc chèn thêm thành phần phụ giữa <code>S</code> và <code>V</code> để khiến bạn hoa mắt. Hãy tập thói quen quét mắt gạt nhanh 3 lớp \"râu ria\" ra khỏi khung <code>S–V–O</code>:</p>\n<ul>\n  <li><strong>Cụm giới từ:</strong> Bắt đầu bằng <code>in / on / at / of / for / with / by / from / under / regarding</code> + Danh từ. Ví dụ: <span class=\"lp-ex\">The proposal from the regional marketing division regarding next quarter's campaign received unanimous approval.</span> — Khi gạt bỏ 2 cụm giới từ dài ở giữa, trục xương sống lộ ra ngay lập tức: <code>The proposal (S) + received (V) + approval (O)</code>.</li>\n  <li><strong>Cụm mệnh đề quan hệ hoặc phân từ rút gọn:</strong> Các cụm đứng ngay sau danh từ chủ ngữ như <span class=\"lp-ex\">All employees attending the workshop must sign in.</span> (<code>attending the workshop</code> chỉ bổ nghĩa cho <code>All employees</code>; động từ chính chia thì là <code>must sign in</code>).</li>\n  <li><strong>Trạng ngữ xen giữa:</strong> Các trạng từ như <code>recently / consistently / officially / temporarily</code> thường đứng kẹp giữa trợ động từ và động từ chính hoặc trước động từ chính để đánh lạc hướng ánh nhìn.</li>\n</ul>\n\n<h3>Mẹo kết hợp Nghe (Part 1–2) &amp; Ngữ pháp: Nhận diện đuôi Động từ chia thì</h3>\n<p>Khi luyện đọc ví dụ, hãy chú ý phát âm rõ đuôi động từ chia thì vì đây cũng là dấu hiệu nghe bắt thì trong Part 1 và Part 2:</p>\n<ul>\n  <li>Đuôi ngôi ba số ít hiện tại đơn <code>-s / -es</code>: đọc là <span class=\"lp-ipa\">/s/</span> sau âm vô thanh (<span class=\"lp-ex\">works</span>, <span class=\"lp-ex\">ships</span>), đọc là <span class=\"lp-ipa\">/z/</span> sau âm hữu thanh (<span class=\"lp-ex\">plans</span>, <span class=\"lp-ex\">approves</span>), và tách thêm vần <span class=\"lp-ipa\">/ɪz/</span> sau âm xuýt (<span class=\"lp-ex\">manages</span>, <span class=\"lp-ex\">processes</span>).</li>\n  <li>Đuôi quá khứ đơn có quy tắc <code>-ed</code>: đọc là <span class=\"lp-ipa\">/t/</span> sau âm vô thanh (<span class=\"lp-ex\">booked</span>, <span class=\"lp-ex\">faxed</span>), đọc là <span class=\"lp-ipa\">/d/</span> sau âm hữu thanh (<span class=\"lp-ex\">signed</span>, <span class=\"lp-ex\">delivered</span>), và đọc là <span class=\"lp-ipa\">/ɪd/</span> sau <span class=\"lp-ipa\">/t/</span> hoặc <span class=\"lp-ipa\">/d/</span> (<span class=\"lp-ex\">submitted</span>, <span class=\"lp-ex\">updated</span>).</li>\n</ul>\n\n<h2>2. Giải phẫu chi tiết 5 mẫu câu xương sống của đề TOEIC</h2>\n<p>Mọi câu văn thương mại trong email, biên bản cuộc họp, hợp đồng hay thông báo nhân sự chuẩn ETS đều quy về <strong>5 mẫu câu cơ bản (5 Basic Sentence Patterns)</strong>. Nắm chắc bản chất từng mẫu giúp bạn đoán trúng 100% từ loại (Danh từ, Động từ, Tính từ hay Trạng từ) cần điền vào chỗ trống.</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Mẫu câu</th>\n      <th>Công thức</th>\n      <th>Động từ \"tủ\" của ETS</th>\n      <th>Ví dụ công sở chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><strong>Mẫu 1: Tự động</strong></td>\n      <td><code>S + Vi (+ Adv)</code></td>\n      <td><code>arrive, rise, fall, occur, expire, emerge, collaborate, comply</code></td>\n      <td><span class=\"lp-ex\">The express shipment arrived safely this morning.</span><br>(Lô hàng hỏa tốc đã đến an toàn sáng nay.)</td>\n    </tr>\n    <tr>\n      <td><strong>Mẫu 2: Liên kết</strong></td>\n      <td><code>S + V-linking + C (Adj/N)</code></td>\n      <td><code>be, become, remain, stay, seem, appear, prove, look, grow</code></td>\n      <td><span class=\"lp-ex\">Our logistics costs remained stable throughout the quarter.</span><br>(Chi phí hậu cần của chúng tôi duy trì ổn định suốt cả quý.)</td>\n    </tr>\n    <tr>\n      <td><strong>Mẫu 3: Ngoại động 1 tân ngữ</strong></td>\n      <td><code>S + Vt + O (N/Pron)</code></td>\n      <td><code>review, approve, submit, launch, postpone, reduce, hire, sign</code></td>\n      <td><span class=\"lp-ex\">The board approved the expansion plan yesterday.</span><br>(Ban giám đốc đã phê duyệt kế hoạch mở rộng hôm qua.)</td>\n    </tr>\n    <tr>\n      <td><strong>Mẫu 4: Trao tặng 2 tân ngữ</strong></td>\n      <td><code>S + V + IO (Người) + DO (Vật)</code></td>\n      <td><code>offer, grant, award, send, issue, refund, assign, promise</code></td>\n      <td><span class=\"lp-ex\">The hotel offered corporate guests complimentary breakfast.</span><br>(Khách sạn đã tặng khách doanh nghiệp bữa sáng miễn phí.)</td>\n    </tr>\n    <tr>\n      <td><strong>Mẫu 5: Bổ ngữ tân ngữ</strong></td>\n      <td><code>S + V + O + OC (Adj/N)</code></td>\n      <td><code>make, keep, find, consider, deem, leave, appoint, elect</code></td>\n      <td><span class=\"lp-ex\">The new portal makes expense tracking convenient.</span><br>(Cổng thông tin mới giúp việc theo dõi chi phí thuận tiện.)</td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Phân tích nhanh dấu hiệu nhận biết từng mẫu khi điền từ Part 5</h3>\n<ul>\n  <li><strong>Thấy sau chỗ trống KHÔNG có danh từ làm tân ngữ</strong> (chỉ có cụm giới từ như <code>on time</code>, <code>in Tokyo</code>, <code>by 15%</code>): hãy cảnh giác đó là <strong>Mẫu 1 (Nội động từ <code>Vi</code>)</strong>. Đừng bao giờ chia bị động cho nội động từ như <code>was arrived</code> hay <code>was occurred</code>!</li>\n  <li><strong>Thấy động từ nối (Mẫu 2)</strong> đứng trước chỗ trống: kiểm tra ngay xem phía sau có danh từ chưa; nếu không có danh từ hoặc kết thúc câu, bắt buộc chọn <strong>Tính từ (Adj)</strong> như <code>available / competitive / profitable</code>, tuyệt đối loại Trạng từ đuôi <code>-ly</code> trừ khi ngay sau chỗ trống đã có một Tính từ khác để trạng từ đó bổ nghĩa.</li>\n  <li><strong>Thấy các \"vua bẫy Mẫu 5\"</strong> (<code>keep / make / find / consider / leave</code> + Cụm Danh từ + <code>_____</code>): 90% đáp án ETS hỏi chính là <strong>Tính từ (OC)</strong> miêu tả trạng thái của Tân ngữ đó, ví dụ <span class=\"lp-ex\">The audit team found the accounting records completely accurate.</span> (Nhóm kiểm toán nhận thấy sổ sách kế toán hoàn toàn chính xác).</li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Thông báo &amp; Hợp đồng (Part 5–6–7)</h2>\n<p>Không chỉ dùng để khoanh đáp án Part 5, nhận diện cấu trúc <code>S–V–O</code> còn giúp bạn đọc lướt văn bản Part 6 và Part 7 mà không bị ngợp bởi câu dài nhiều mệnh đề.</p>\n<ul>\n  <li><strong>Trong Email &amp; Memo nội bộ (Part 6):</strong> Khi gặp câu điền khuyết đứng giữa đoạn văn, hãy đọc câu đứng trước rồi soi khung <code>S + V + O</code> của câu chứa chỗ trống. Ví dụ: <span class=\"lp-ex\">In response to client feedback, management has implemented a faster warranty procedure. The revised policy keeps claim processing transparent for every branch.</span> — Nếu chỗ trống nằm ở cuối cụm <code>keeps claim processing _____</code>, chỉ cần nhận ra cấu trúc Mẫu 5 là bạn chốt ngay tính từ <code>transparent</code> mà không cần dịch cả đoạn.</li>\n  <li><strong>Trong Hóa đơn &amp; Thư thông báo (Part 7):</strong> Nhiều câu hỏi suy luận đòi hỏi tìm đúng người thực hiện và đối tượng nhận hành động. Với Mẫu 4, <span class=\"lp-ex\">The procurement office issued all registered vendors an updated invoice template.</span> tách bạch ngay: <em>Bên cấp</em> = Procurement office (S), <em>Bên nhận</em> = Registered vendors (IO), <em>Vật được cấp</em> = Updated invoice template (DO).</li>\n  <li><strong>Chuyển đổi Mẫu 4 sang cấu trúc có giới từ:</strong> Đề ETS rất hay viết lại Mẫu 4 trong câu hỏi Paraphrase Part 7: <span class=\"lp-ex\">The company awarded Ms. Lin the annual innovation prize.</span> tương đương với <span class=\"lp-ex\">The company awarded the annual innovation prize to Ms. Lin.</span> (chú ý giới từ <code>to</code> đi với <code>give/send/offer/award</code>, còn <code>for</code> đi với <code>buy/order/prepare/reserve</code>).</li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS trong Part 5</h2>\n<p>Dưới đây là 4 dạng bẫy lặp đi lặp lại qua nhiều bộ đề ETS gần đây. Hãy đọc kỹ từng hộp phân tích để nhận diện chiêu lừa của người ra đề:</p>\n\n<blockquote>\n  <strong>Bẫy 1 — Chủ ngữ dài + Dụ chọn V-ing / To-V làm động từ chính</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The annual financial report prepared by our external auditors _____ detailed projections for the upcoming fiscal year.</span>\n  (A) including &nbsp;|&nbsp; (B) includes &nbsp;|&nbsp; (C) to include &nbsp;|&nbsp; (D) inclusion<br>\n  <strong>Mổ xẻ:</strong> Từ khóa <code>prepared by our external auditors</code> chỉ là cụm phân từ quá khứ rút gọn bổ nghĩa cho chủ ngữ <code>The annual financial report</code> (số ít). Toàn câu <strong>chưa hề có động từ chính</strong>! Do đó loại ngay (A) V-ing, (C) To-V và (D) Danh từ; chọn ngay <strong>(B) includes</strong> (<span class=\"lp-ex\">The annual financial report includes detailed projections for the upcoming fiscal year.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Nhầm lẫn Nội động từ (Mẫu 1) và Ngoại động từ (Mẫu 3)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Construction costs for the downtown office complex have _____ significantly over the past six months.</span>\n  (A) raised &nbsp;|&nbsp; (B) arisen &nbsp;|&nbsp; (C) risen &nbsp;|&nbsp; (D) rose<br>\n  <strong>Mổ xẻ:</strong> Sau chỗ trống là trạng từ <code>significantly</code> và cụm giới từ <code>over the past six months</code> — hoàn toàn <strong>không có Tân ngữ</strong>! Ta cần nội động từ có nghĩa \"tăng lên\". Loại (A) <code>raised</code> vì <code>raise</code> là ngoại động từ bắt buộc có tân ngữ (tăng cái gì đó); loại (B) <code>arisen</code> (nghĩa là nảy sinh, dùng cho vấn đề/mâu thuẫn); loại (D) <code>rose</code> vì sau trợ động từ <code>have</code> phải là V3; chọn chuẩn <strong>(C) risen</strong> (<span class=\"lp-ex\">Construction costs have risen significantly over the past six months.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Bẫy Trạng từ đuôi -ly sau Động từ nối (Mẫu 2) &amp; Tân ngữ Mẫu 5</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Despite stiff competition from online retailers, our flagship store stayed _____ throughout the fourth quarter.</span>\n  (A) profit &nbsp;|&nbsp; (B) profitably &nbsp;|&nbsp; (C) profitable &nbsp;|&nbsp; (D) profitability<br>\n  <strong>Mổ xẻ:</strong> Nhiều thí sinh thấy động từ <code>stayed</code> liền phản xạ máy móc \"sau động từ dùng trạng từ\" và chọn nhầm (B) <code>profitably</code>! Nhưng <code>stay</code> trong ngữ cảnh \"duy trì trạng thái\" là <strong>Động từ nối (Mẫu 2)</strong>, đòi hỏi <strong>Tính từ bổ ngữ</strong> miêu tả cho chủ ngữ <code>our flagship store</code>. Đáp án đúng là <strong>(C) profitable</strong> (<span class=\"lp-ex\">Our flagship store stayed profitable throughout the fourth quarter.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Tân ngữ kép (Mẫu 4) vs Động từ bắt buộc đi kèm Giới từ</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Before signing the lease, Mr. Gomez _____ the payment terms to the new tenant.</span>\n  (A) informed &nbsp;|&nbsp; (B) explained &nbsp;|&nbsp; (C) notified &nbsp;|&nbsp; (D) provided<br>\n  <strong>Mổ xẻ:</strong> Dù đều mang nghĩa truyền đạt/cung cấp thông tin, mỗi động từ có khung tân ngữ riêng! Hãy nhìn dấu hiệu <code>... the payment terms TO the new tenant</code>: chỉ có <code>explain + something + to + someone</code> khớp khung này. Động từ <code>inform</code> và <code>notify</code> phải đi dạng <code>inform/notify + someone + OF/ABOUT + something</code> (không viết <del>inform something to someone</del>), còn <code>provide</code> dùng <code>provide + someone + WITH + something</code> hoặc <code>provide + something + FOR/TO + someone</code>. Đáp án chính xác là <strong>(B) explained</strong> (<span class=\"lp-ex\">Mr. Gomez explained the payment terms to the new tenant.</span>).\n</blockquote>\n\n<h2>5. Bảng 12 Collocations Thương mại Tần suất cao theo 5 mẫu câu</h2>\n<p>Ghi nhớ nguyên cụm theo từng mẫu câu giúp bạn tăng gấp đôi tốc độ phản xạ ở cả Part 5 và Part 6:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Mẫu câu</th>\n      <th>Cụm Collocation chuẩn ETS</th>\n      <th>Nghĩa thương mại</th>\n      <th>Ví dụ ngữ cảnh thực tế</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td>Mẫu 1</td>\n      <td><code>comply with regulations</code></td>\n      <td>tuân thủ quy định</td>\n      <td><span class=\"lp-ex\">All suppliers must comply with strict safety regulations.</span></td>\n    </tr>\n    <tr>\n      <td>Mẫu 1</td>\n      <td><code>expire at the end of</code></td>\n      <td>hết hạn vào cuối...</td>\n      <td><span class=\"lp-ex\">Your annual membership expires at the end of December.</span></td>\n    </tr>\n    <tr>\n      <td>Mẫu 2</td>\n      <td><code>remain confidential</code></td>\n      <td>vẫn được bảo mật</td>\n      <td><span class=\"lp-ex\">All applicant records remain strictly confidential.</span></td>\n    </tr>\n    <tr>\n      <td>Mẫu 2</td>\n      <td><code>prove effective / beneficial</code></td>\n      <td>tỏ ra hiệu quả / hữu ích</td>\n      <td><span class=\"lp-ex\">The automated billing system proved highly effective.</span></td>\n    </tr>\n    <tr>\n      <td>Mẫu 3</td>\n      <td><code>postpone the launch</code></td>\n      <td>trì hoãn buổi ra mắt</td>\n      <td><span class=\"lp-ex\">The company postponed the product launch until May.</span></td>\n    </tr>\n    <tr>\n      <td>Mẫu 3</td>\n      <td><code>sign a binding agreement</code></td>\n      <td>ký thỏa thuận ràng buộc</td>\n      <td><span class=\"lp-ex\">Both parties signed a binding agreement last Friday.</span></td>\n    </tr>\n    <tr>\n      <td>Mẫu 3</td>\n      <td><code>conduct a thorough review</code></td>\n      <td>tiến hành rà soát kỹ lưỡng</td>\n      <td><span class=\"lp-ex\">Specialists conducted a thorough review of the facility.</span></td>\n    </tr>\n    <tr>\n      <td>Mẫu 4</td>\n      <td><code>grant employees paid leave</code></td>\n      <td>cho nhân viên nghỉ phép hưởng lương</td>\n      <td><span class=\"lp-ex\">HR granted eligible employees five days of paid leave.</span></td>\n    </tr>\n    <tr>\n      <td>Mẫu 4</td>\n      <td><code>issue a full refund</code></td>\n      <td>hoàn tiền toàn bộ</td>\n      <td><span class=\"lp-ex\">Customer service issued the client a full refund promptly.</span></td>\n    </tr>\n    <tr>\n      <td>Mẫu 5</td>\n      <td><code>keep customers informed</code></td>\n      <td>cập nhật thông tin cho khách</td>\n      <td><span class=\"lp-ex\">We keep customers informed of any schedule changes.</span></td>\n    </tr>\n    <tr>\n      <td>Mẫu 5</td>\n      <td><code>make operations efficient</code></td>\n      <td>giúp vận hành hiệu quả</td>\n      <td><span class=\"lp-ex\">Cloud software makes daily warehouse operations efficient.</span></td>\n    </tr>\n    <tr>\n      <td>Mẫu 5</td>\n      <td><code>consider the offer reasonable</code></td>\n      <td>xem đề nghị là hợp lý</td>\n      <td><span class=\"lp-ex\">The committee considers the vendor's price quote reasonable.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người học Việt Nam</h2>\n<p>Người Việt thường dịch từng chữ từ tiếng Việt sang tiếng Anh nên hay mắc 5 lỗi cấu trúc câu dưới đây. Hãy đối chiếu để tránh mất điểm oan:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Lỗi dịch từ tiếng Việt (Sai)</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp cần nhớ</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ Our new software very helpful for accountants.</del></td>\n      <td><span class=\"lp-ex\">Our new software is very helpful for accountants.</span></td>\n      <td>Tiếng Việt nói \"Phần mềm rất hữu ích\" không cần \"là\", nhưng tiếng Anh <strong>bắt buộc có động từ <code>is/are</code></strong> làm V-linking.</td>\n    </tr>\n    <tr>\n      <td><del>❌ The manager discussed about the merger.</del></td>\n      <td><span class=\"lp-ex\">The manager discussed the merger with the team.</span></td>\n      <td><code>Discuss</code> (thảo luận), <code>mention</code> (đề cập), <code>attend</code> (tham dự), <code>reach</code> (đạt tới) là <strong>ngoại động từ (Mẫu 3)</strong> — đi thẳng vào O, <strong>không</strong> chèn giới từ thừa.</td>\n    </tr>\n    <tr>\n      <td><del>❌ The contract was expired last Tuesday.</del></td>\n      <td><span class=\"lp-ex\">The contract expired last Tuesday.</span></td>\n      <td><code>Expire</code>, <code>happen</code>, <code>occur</code>, <code>arrive</code>, <code>appear</code> là <strong>nội động từ (Mẫu 1)</strong>, tuyệt đối không chia thể bị động.</td>\n    </tr>\n    <tr>\n      <td><del>❌ The staff explained me the new software.</del></td>\n      <td><span class=\"lp-ex\">The staff explained the new software to me.</span></td>\n      <td><code>Explain</code>, <code>suggest</code>, <code>recommend</code>, <code>announce</code> <strong>không</strong> dùng được Mẫu 4 (<code>V + người + vật</code>), phải dùng <code>V + vật + to + người</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Keep your password safely and privately.</del></td>\n      <td><span class=\"lp-ex\">Keep your password safe and private.</span></td>\n      <td>Theo <strong>Mẫu 5</strong> (<code>keep + O + OC</code>), sau tân ngữ <code>your password</code> phải là Tính từ (<code>safe, private</code>), không dùng Trạng từ.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình 3 bước chốt đáp án trong 5 giây &amp; Mini-Check thực chiến</h2>\n<p>Khi gặp một câu Part 5 bất kỳ về cấu trúc câu và từ loại, đừng vội dịch cả câu dài ngay. Hãy áp dụng đúng quy trình 3 bước sau:</p>\n<ol>\n  <li><strong>Bước 1 — Tìm Động từ chính chia thì trước:</strong> Quét xem câu đã có động từ chính khớp với Chủ ngữ chưa (sau khi gạch nhẩm cụm giới từ). Nếu chưa có → loại ngay <code>V-ing</code>, <code>To-V</code>, Danh từ; chọn động từ chia đúng thì và số ít/số nhiều.</li>\n  <li><strong>Bước 2 — Đọc 2 từ trước &amp; 2 từ sau chỗ trống:</strong> Xác định động từ phía trước thuộc Mẫu 1 (<code>Vi</code>), Mẫu 2 (<code>V-linking</code> → cần <code>Adj/N</code>), Mẫu 3/4 (<code>Vt</code> → cần <code>O</code> hoặc xem lại giới từ đi kèm), hay Mẫu 5 (<code>make/keep/find/consider + O + Adj</code>).</li>\n  <li><strong>Bước 3 — Kiểm tra sự hòa hợp ngữ nghĩa &amp; loại bẫy từ loại:</strong> Chốt đáp án đúng và kiểm tra nhanh hậu tố để không khoanh nhầm trạng từ vào vị trí tính từ bổ ngữ.</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">The updated safety handbook distributed to all plant operators _____ clear instructions for emergency shutdowns.</span>\n  (A) containing &nbsp;|&nbsp; (B) contains &nbsp;|&nbsp; (C) to contain &nbsp;|&nbsp; (D) container<br>\n  <em>Đáp án:</em> <strong>(B) contains</strong> — Cụm <code>distributed to all plant operators</code> là phân từ quá khứ rút gọn bổ nghĩa cho <code>The updated safety handbook</code> (số ít). Mệnh đề thiếu động từ chính chia thì, nên chọn <span class=\"lp-ex\">The updated safety handbook contains clear instructions for emergency shutdowns.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">Due to strict quality control, our warranty claim rate remained remarkably _____ throughout the year.</span>\n  (A) low &nbsp;|&nbsp; (B) lowly &nbsp;|&nbsp; (C) lowness &nbsp;|&nbsp; (D) loweringly<br>\n  <em>Đáp án:</em> <strong>(A) low</strong> — Động từ nối <code>remained</code> (Mẫu 2) nhận <strong>Tính từ bổ ngữ</strong> miêu tả chủ ngữ <code>our warranty claim rate</code> (trạng từ <code>remarkably</code> đứng trước chỉ để bổ nghĩa cho tính từ). Loại B và D (trạng từ), loại C (danh từ). Câu chuẩn: <span class=\"lp-ex\">Our warranty claim rate remained remarkably low throughout the year.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">The human resources department will _____ all successful candidates of the final interview schedule via email.</span>\n  (A) announce &nbsp;|&nbsp; (B) explain &nbsp;|&nbsp; (C) notify &nbsp;|&nbsp; (D) say<br>\n  <em>Đáp án:</em> <strong>(C) notify</strong> — Nhìn giới từ <code>OF</code> phía sau tân ngữ chỉ người (<code>notify someone of something</code>). Loại <code>announce/explain</code> vì phải đi với <code>to someone</code>. Câu chuẩn: <span class=\"lp-ex\">The human resources department will notify all successful candidates of the final interview schedule via email.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">Installing automated sensors across the main warehouse left electricity consumption _____ even during peak production.</span>\n  (A) steady &nbsp;|&nbsp; (B) steadily &nbsp;|&nbsp; (C) steadiness &nbsp;|&nbsp; (D) steadied<br>\n  <em>Đáp án:</em> <strong>(A) steady</strong> — Mẫu 5 với động từ <code>leave + O (electricity consumption) + Adj (steady)</code> nghĩa là \"giữ mức tiêu thụ điện ổn định\". Câu chuẩn: <span class=\"lp-ex\">Automated sensors left electricity consumption steady during peak production.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">An unexpected power outage _____ across the industrial park minutes before the morning shift began.</span>\n  (A) was occurred &nbsp;|&nbsp; (B) occurred &nbsp;|&nbsp; (C) occurring &nbsp;|&nbsp; (D) occurrence<br>\n  <em>Đáp án:</em> <strong>(B) occurred</strong> — <code>Occur</code> (xảy ra) là nội động từ Mẫu 1 nên <strong>không chia bị động</strong> (loại A). Câu thiếu động từ chính quá khứ đơn (loại C và D). Câu chuẩn: <span class=\"lp-ex\">An unexpected power outage occurred across the industrial park.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. Quy tắc xương sống của một câu đơn TOEIC",
        "bullets": [
          "Một câu hoàn chỉnh bắt buộc có ít nhất 1 Chủ ngữ (S) và 1 Động từ chính đã chia thì (V).",
          "Các cụm giới từ (in the office, for the client, of the company) chỉ là thành phần phụ, KHÔNG bao giờ làm Chủ ngữ hay Động từ chính.",
          "Dạng V-ing (working), To-V (to work) hoặc V-ed phân từ đứng một mình không thể làm động từ chính của câu."
        ]
      },
      {
        "heading": "2. 5 mẫu câu cốt lõi thường gặp trong Part 5",
        "bullets": [
          "Mẫu 1 (S + Vi): Động từ tự đủ nghĩa, không cần tân ngữ (The train arrived on time).",
          "Mẫu 2 (S + V-linking + Adj/N): Sau be, become, remain, seem, appear, stay cần Tính từ hoặc Danh từ bổ nghĩa cho Chủ ngữ.",
          "Mẫu 3 (S + Vt + O): Ngoại động từ bắt buộc có Tân ngữ (Danh từ/Đại từ) theo sau (Ms. Park reviewed the contract).",
          "Mẫu 4 (S + V + IO + DO): Động từ trao tặng có 2 tân ngữ (give/send/offer/provide someone something).",
          "Mẫu 5 (S + V + O + OC): Các động từ make, keep, find, consider, leave + Tân ngữ + Tính từ/Danh từ (keep the workspace clean)."
        ]
      }
    ],
    "examples": [
      {
        "en": "The accounting department <b>submitted</b> the quarterly budget yesterday.",
        "vi": "Phòng kế toán đã nộp ngân sách quý vào hôm qua.",
        "note": "Mẫu 3 (S + Vt + O): submitted là động từ chính chia thì quá khứ đơn, tân ngữ là the quarterly budget."
      },
      {
        "en": "The new software update makes daily data entry much <b>faster</b>.",
        "vi": "Bản cập nhật phần mềm mới giúp việc nhập liệu hằng ngày nhanh hơn nhiều.",
        "note": "Mẫu 5 (make + O + Adj): sau tân ngữ daily data entry dùng tính từ (faster), không dùng trạng từ."
      },
      {
        "en": "Our supplier offered all corporate clients a substantial <b>discount</b>.",
        "vi": "Nhà cung cấp của chúng tôi đã đề xuất mức chiết khấu đáng kể cho mọi khách hàng doanh nghiệp.",
        "note": "Mẫu 4 (offer + IO + DO): all corporate clients là tân ngữ gián tiếp, a substantial discount là tân ngữ trực tiếp."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The marketing team launching a new campaign next week.",
        "right": "The marketing team <b>is launching</b> a new campaign next week.",
        "exp": "V-ing (launching) không thể làm động từ chính nếu thiếu trợ động từ be."
      },
      {
        "wrong": "The manager considers the proposal very usefully.",
        "right": "The manager considers the proposal very <b>useful</b>.",
        "exp": "Theo Mẫu 5 (consider + O + Adj), bổ ngữ cho tân ngữ phải là Tính từ (useful), không phải Trạng từ (usefully)."
      }
    ],
    "quiz": [
      {
        "q": "The regional director _____ the updated safety guidelines during Monday's briefing.",
        "qVi": "Giám đốc khu vực _____ hướng dẫn an toàn mới cập nhật trong buổi họp ngắn vào thứ Hai.",
        "opts": [
          "explaining",
          "to explain",
          "explained",
          "explanation"
        ],
        "optsVi": [
          "đang giải thích (V-ing)",
          "để giải thích (To-V)",
          "đã giải thích (V quá khứ)",
          "sự giải thích (N)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (explained). Câu đã có chủ ngữ (The regional director) và tân ngữ (the updated safety guidelines) nhưng thiếu động từ chính chia thì. Loại A (V-ing) và B (To-V) vì không làm động từ chính; loại D (explanation) là danh từ."
      },
      {
        "q": "The redesigned mobile application keeps customer checkout _____ and effortless.",
        "qVi": "Ứng dụng di động được thiết kế lại giúp quy trình thanh toán của khách hàng _____ và nhẹ nhàng.",
        "opts": [
          "simple",
          "simply",
          "simplify",
          "simplicity"
        ],
        "optsVi": [
          "đơn giản (Adj)",
          "một cách đơn giản (Adv)",
          "đơn giản hóa (V)",
          "sự đơn giản (N)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (simple). Cấu trúc Mẫu 5: keep + O (customer checkout) + Adj, song song với tính từ effortless phía sau. Loại B (trạng từ), C (động từ) và D (danh từ)."
      },
      {
        "q": "All newly hired technicians _____ a mandatory orientation session before starting work.",
        "qVi": "Tất cả kỹ thuật viên mới tuyển _____ buổi định hướng bắt buộc trước khi bắt đầu làm việc.",
        "opts": [
          "attending",
          "attend",
          "attendance",
          "to attend"
        ],
        "optsVi": [
          "đang tham dự (V-ing)",
          "tham dự (V nguyên mẫu)",
          "sự tham dự (N)",
          "để tham dự (To-V)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (attend). Chủ ngữ số nhiều All newly hired technicians cần động từ chính nguyên mẫu ở hiện tại đơn. Loại A (V-ing) và D (To-V) vì thiếu trợ động từ; loại C (danh từ)."
      },
      {
        "q": "Despite minor delays in shipping, the warehouse staff remained _____ throughout the holiday rush.",
        "qVi": "Mặc dù có một vài chậm trễ nhỏ trong khâu giao vận, nhân viên kho vẫn giữ thái độ _____ suốt đợt cao điểm lễ.",
        "opts": [
          "calmly",
          "calmness",
          "calmed",
          "calm"
        ],
        "optsVi": [
          "một cách bình tĩnh (Adv)",
          "sự bình tĩnh (N)",
          "được làm dịu (V-ed)",
          "bình tĩnh (Adj)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (calm). Remain là động từ nối (Mẫu 2: S + remain + Adj) diễn tả trạng thái duy trì. Loại A (trạng từ), B (danh từ) và C (quá khứ phân từ không dùng để chỉ trạng thái bình tĩnh tự nhiên ở đây)."
      },
      {
        "q": "Apex Logistics sent every registered vendor _____ regarding the revised delivery schedule.",
        "qVi": "Apex Logistics đã gửi cho mỗi nhà cung cấp đã đăng ký _____ liên quan đến lịch giao hàng điều chỉnh.",
        "opts": [
          "a formal notice",
          "formally notify",
          "formal noticeable",
          "notifying formally"
        ],
        "optsVi": [
          "một thông báo chính thức (Cụm N)",
          "thông báo chính thức (Adv + V)",
          "đáng chú ý trang trọng (Adj + Adj)",
          "đang thông báo trang trọng (V-ing + Adv)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (a formal notice). Cấu trúc Mẫu 4: send + IO (every registered vendor) + DO (cụm danh từ a formal notice). Loại B (cụm động từ), C (sai trật tự từ loại) và D (cụm V-ing)."
      },
      {
        "q": "Most participants found the financial planning workshop extremely _____ for their careers.",
        "qVi": "Hầu hết người tham dự nhận thấy hội thảo hoạch định tài chính cực kỳ _____ cho sự nghiệp của họ.",
        "opts": [
          "benefit",
          "beneficially",
          "beneficial",
          "benefiting"
        ],
        "optsVi": [
          "lợi ích / có lợi cho (N / V)",
          "một cách có lợi (Adv)",
          "hữu ích / có lợi (Adj)",
          "đang hưởng lợi (V-ing)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (beneficial). Cấu trúc Mẫu 5: find + O (the financial planning workshop) + Adj (beneficial) có nghĩa là nhận thấy điều gì hữu ích. Loại A (danh/động từ), B (trạng từ) và D (V-ing)."
      }
    ]
  },
  {
    "id": "tg_02",
    "order": 2,
    "level": 1,
    "unitTitle": "Chặng 1 • Lấy gốc Từ loại & 6 Thì cơ bản (0–350)",
    "category": "Từ loại",
    "partTag": "Part 5",
    "title": "Danh từ: Vị trí, hậu tố & Đếm được / Không đếm được",
    "speedTip": "Mẹo 5 giây: Thấy mạo từ (a/an/the), tính từ sở hữu (my/our/their) hoặc giới từ (in/of/for/with) phía trước, mà phía sau không có danh từ khác thì chọn ngay Danh từ.",
    "formula": "a/an/the/my/this + (Adj) + N  |  Prep + N  |  Đuôi N: -tion, -ment, -ity, -ness, -ance/-ence",
    "summary": "Danh từ là dạng câu hỏi xuất hiện dày đặc nhất trong TOEIC Part 5. Bạn cần nhận diện nhanh vị trí danh từ, thuộc lòng hậu tố đặc trưng và nhớ các danh từ không đếm được kinh điển hay bị gài bẫy.",
    "lectureHtml": "<h2>1. Bản chất &amp; Phản xạ 5 giây trong phòng thi ETS</h2>\n<p>Trong đề thi TOEIC Part 5 và Part 6, câu hỏi về <strong>Danh từ (Noun)</strong> xuất hiện dày đặc nhất — trung bình 5–7 câu mỗi đề. Để xử lý dưới <strong>10 giây</strong>, hãy bỏ thói quen dịch cả câu ngay từ đầu mà <strong>soi 2 từ ngay trước và 2 từ ngay sau chỗ trống</strong> để bắt khung cụm danh từ.</p>\n<p>Quy luật cốt lõi: <strong>Danh từ làm Chủ ngữ (S), Tân ngữ động từ (O), Tân ngữ giới từ (<code>Prep + N</code>) hoặc Bổ ngữ</strong>. Thí sinh hay vấp hai bẫy lớn: thấy mạo từ/sở hữu phía trước liền khoanh vội danh từ dù phía sau đã có danh từ chính, hoặc chọn danh từ đếm được số ít đứng trơ trọi không có mạo từ.</p>\n\n<h3>Quy tắc \"Cụm danh từ 1 trục chính\" trong 3 giây</h3>\n<ul>\n  <li><strong>Bên phải chỗ trống là Động từ, Giới từ, Liên từ hoặc dấu câu:</strong> Chỗ trống là tâm điểm cụm danh từ → chọn ngay <strong>Danh từ</strong>. Ví dụ: <span class=\"lp-ex\">The purchasing department submitted a formal request yesterday.</span></li>\n  <li><strong>Bên phải ĐÃ CÓ sẵn một Danh từ chính:</strong> Chỗ trống chỉ làm thành phần bổ nghĩa (Tính từ hoặc Danh từ ghép N1), tuyệt đối không nhét hai danh từ độc lập rời nhau.</li>\n  <li><strong>Kiểm tra tính đếm được:</strong> Danh từ đếm được số ít bắt buộc có từ hạn định (<code>a/an/the</code>, <code>this</code>, <code>our</code>) phía trước hoặc thêm <code>-s/-es</code>.</li>\n</ul>\n\n<h3>Mẹo Nghe (Part 1–3) &amp; Phát âm đuôi Danh từ chuẩn US</h3>\n<ul>\n  <li>Đuôi <code>-tion</code> đọc <span class=\"lp-ipa\">/-ʃən/</span> với trọng âm rơi ngay trước nó (<span class=\"lp-ex\">negotiation</span>, <span class=\"lp-ex\">confirmation</span>); <code>-sion</code> đọc <span class=\"lp-ipa\">/-ʒən/</span> (<span class=\"lp-ex\">decision</span>) hoặc <span class=\"lp-ipa\">/-ʃən/</span> (<span class=\"lp-ex\">expansion</span>).</li>\n  <li>Đuôi <code>-ity</code> đọc <span class=\"lp-ipa\">/-əti/</span> luôn kéo trọng âm vào âm tiết liền trước (<span class=\"lp-ex\">productivity</span>, <span class=\"lp-ex\">availability</span>).</li>\n  <li>Đuôi danh từ đặc biệt <code>-al</code> đọc nhẹ <span class=\"lp-ipa\">/-əl/</span>: <span class=\"lp-ex\">approval</span> <span class=\"lp-ipa\">/əˈpruːvəl/</span>, <span class=\"lp-ex\">renewal</span> <span class=\"lp-ipa\">/rɪˈnuːəl/</span>, <span class=\"lp-ex\">proposal</span> <span class=\"lp-ipa\">/prəˈpoʊzəl/</span>.</li>\n</ul>\n\n<h2>2. Công thức vị trí, hậu tố &amp; Bảng phân loại Danh từ chuẩn ETS</h2>\n<p>Nắm chắc 4 vị trí vàng, bộ hậu tố đặc trưng và nhóm danh từ không đếm được kinh điển của ETS:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Vị trí / Nhóm</th>\n      <th>Khung công thức</th>\n      <th>Dấu hiệu &amp; Từ khóa ETS</th>\n      <th>Ví dụ công sở chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><strong>Chủ ngữ (S)</strong></td>\n      <td><code>(Det) + (Adj) + N + V</code></td>\n      <td>Trước động từ chính hoặc cụm giới từ <code>of/from/for</code></td>\n      <td><span class=\"lp-ex\">Attendance at the safety briefing is mandatory for all technicians.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Sau Từ hạn định</strong></td>\n      <td><code>Det + (Adj) + N</code></td>\n      <td>Sau <code>a/an/the</code>, <code>our/their</code>, <code>this</code>, sở hữu cách <code>'s</code></td>\n      <td><span class=\"lp-ex\">The director's prompt authorization speeded up the customs clearance.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Sau Ngoại động từ</strong></td>\n      <td><code>Vt + (Adj) + N</code></td>\n      <td>Sau <code>require</code>, <code>submit</code>, <code>issue</code>, <code>grant</code>, <code>seek</code></td>\n      <td><span class=\"lp-ex\">All subcontractors must obtain written permission before entering the lab.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Sau Giới từ</strong></td>\n      <td><code>Prep + (Adj) + N</code></td>\n      <td>Sau <code>in</code>, <code>on</code>, <code>for</code>, <code>with</code>, <code>upon</code>, <code>regarding</code></td>\n      <td><span class=\"lp-ex\">We apologize for any inconvenience caused by the server maintenance.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Nhóm đuôi <code>-al</code></strong></td>\n      <td><code>V + -al → Noun</code></td>\n      <td><code>approval</code>, <code>proposal</code>, <code>renewal</code>, <code>arrival</code>, <code>refusal</code></td>\n      <td><span class=\"lp-ex\">Contract renewal requires a thirty-day written notice to the landlord.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Không đếm được</strong></td>\n      <td>Không <code>a/an</code>, không <code>-s</code>, <code>V(ít)</code></td>\n      <td><code>information</code>, <code>equipment</code>, <code>furniture</code>, <code>advice</code>, <code>feedback</code>, <code>access</code>, <code>merchandise</code></td>\n      <td><span class=\"lp-ex\">Updated safety information is posted on the employee portal.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Cảnh báo 3 nhóm danh từ hay gây nhiễu mặt chữ</h3>\n<ul>\n  <li><strong>Danh từ đuôi giống tính từ (<code>-al</code>, <code>-ive</code>, <code>-ant</code>):</strong> <span class=\"lp-ex\">representative</span> (người đại diện), <span class=\"lp-ex\">alternative</span> (phương án thay thế), <span class=\"lp-ex\">initiative</span> (sáng kiến) và <span class=\"lp-ex\">objective</span> (mục tiêu) đều là Danh từ đếm được.</li>\n  <li><strong>Danh từ số nhiều bất quy tắc / luôn số nhiều:</strong> <span class=\"lp-ex\">criteria</span> (các tiêu chí), <span class=\"lp-ex\">premises</span> (khuôn viên), <span class=\"lp-ex\">proceeds</span> (tiền thu), <span class=\"lp-ex\">assets</span> (tài sản); còn <span class=\"lp-ex\">data</span> tuyệt đối không viết <del>datas</del>.</li>\n  <li><strong>Danh từ không đếm được kết thúc bằng <code>-s</code>:</strong> <span class=\"lp-ex\">news</span>, <span class=\"lp-ex\">economics</span>, <span class=\"lp-ex\">logistics</span>, <span class=\"lp-ex\">headquarters</span> — đừng vội loại khi thấy động từ số ít phía sau!</li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Thông báo &amp; Hợp đồng (Part 5–6–7)</h2>\n<ul>\n  <li><strong>Trong Email xác nhận &amp; CSKH (Part 6):</strong> Câu mở đầu và kết thúc luôn theo khung <code>Prep / Sở hữu + N</code>: <span class=\"lp-ex\">Upon receipt of your payment, our fulfillment center will dispatch the order immediately.</span> và <span class=\"lp-ex\">Thank you for your patience and continued cooperation during our system upgrade.</span></li>\n  <li><strong>Trong Thông báo nội bộ (Memo):</strong> ETS hay ghép danh từ hóa kẹp trước cụm <code>of</code>: <span class=\"lp-ex\">The timely submission of quarterly expense vouchers ensures prompt reimbursement.</span></li>\n  <li><strong>Trong Hợp đồng &amp; Bảo hành (Part 7):</strong> Các danh từ không đếm được quyết định điều khoản pháp lý: <span class=\"lp-ex\">Unauthorized modification of the hardware will void the standard manufacturer warranty.</span></li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS về Danh từ</h2>\n\n<blockquote>\n  <strong>Bẫy 1 — Thấy <code>the</code> liền chọn Danh từ, quên Danh từ chính đã có ở sau</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The _____ schedule for the downtown branch renovation will be distributed to department heads on Monday.</span>\n  (A) revise &nbsp;|&nbsp; (B) revision &nbsp;|&nbsp; (C) revised &nbsp;|&nbsp; (D) revising<br>\n  <strong>Mổ xẻ:</strong> Đứng sau chỗ trống đã có danh từ chính <code>schedule</code> làm chủ ngữ cho <code>will be distributed</code>. Chỗ trống cần Tính từ/Phân từ bổ nghĩa cho <code>schedule</code>. Câu chuẩn: <span class=\"lp-ex\">The revised schedule for the downtown branch renovation will be distributed on Monday.</span> Chọn <strong>(C) revised</strong>.\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Bẫy Danh từ không đếm được sau lượng từ <code>all / extensive</code></strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Before relocating to the new wing, all office _____ must be labeled with asset tags by Friday afternoon.</span>\n  (A) equip &nbsp;|&nbsp; (B) equipment &nbsp;|&nbsp; (C) equipments &nbsp;|&nbsp; (D) equipping<br>\n  <strong>Mổ xẻ:</strong> Thấy <code>all</code> nhiều bạn chọn (C) <code>equipments</code>, nhưng <code>equipment</code> là danh từ không đếm được nên không bao giờ thêm <code>-s</code>. Câu chuẩn: <span class=\"lp-ex\">All office equipment must be labeled with asset tags by Friday afternoon.</span> Chọn <strong>(B) equipment</strong>.\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Nhầm đuôi <code>-al</code> là Tính từ thay vì Danh từ</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Any employee seeking _____ of a travel expense claim must attach all original hotel receipts.</span>\n  (A) approve &nbsp;|&nbsp; (B) approvingly &nbsp;|&nbsp; (C) approval &nbsp;|&nbsp; (D) approved<br>\n  <strong>Mổ xẻ:</strong> Sau ngoại động từ <code>seeking</code> và trước giới từ <code>of</code> cần Danh từ. <code>Approval</code> là danh từ đuôi <code>-al</code> (sự phê duyệt). Câu chuẩn: <span class=\"lp-ex\">Any employee seeking approval of a travel expense claim must attach original receipts.</span> Chọn <strong>(C) approval</strong>.\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Danh từ đếm được số ít đứng trơ trọi không có mạo từ</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The newly installed air filtration system provides _____ against airborne dust in the assembly area.</span>\n  (A) protect &nbsp;|&nbsp; (B) protective &nbsp;|&nbsp; (C) protection &nbsp;|&nbsp; (D) protector<br>\n  <strong>Mổ xẻ:</strong> Cả (C) và (D) đều là danh từ, nhưng trước chỗ trống không có <code>a/the</code> và sau không có <code>-s</code>. <code>Protector</code> là danh từ đếm được số ít nên không đứng trơ trọi được; chọn danh từ không đếm được <strong>(C) protection</strong>: <span class=\"lp-ex\">The air filtration system provides protection against airborne dust.</span>\n</blockquote>\n\n<h2>5. Bảng 10 Collocations Danh từ Thương mại Tần suất cao</h2>\n<table>\n  <thead>\n    <tr>\n      <th>Loại</th>\n      <th>Collocation chuẩn ETS</th>\n      <th>Nghĩa tiếng Việt</th>\n      <th>Ví dụ ngữ cảnh thực tế</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td>Đuôi <code>-al</code></td>\n      <td><code>written approval</code></td>\n      <td>phê duyệt bằng văn bản</td>\n      <td><span class=\"lp-ex\">Overtime work requires written approval from your department supervisor.</span></td>\n    </tr>\n    <tr>\n      <td>Đuôi <code>-tion</code></td>\n      <td><code>written confirmation</code></td>\n      <td>xác nhận bằng văn bản</td>\n      <td><span class=\"lp-ex\">Guests will receive written confirmation within twenty-four hours of booking.</span></td>\n    </tr>\n    <tr>\n      <td>Đuôi <code>-ance</code></td>\n      <td><code>strict compliance with</code></td>\n      <td>tuân thủ nghiêm ngặt</td>\n      <td><span class=\"lp-ex\">Auditors verified strict compliance with international food safety codes.</span></td>\n    </tr>\n    <tr>\n      <td>Đuôi <code>-ment</code></td>\n      <td><code>reach an agreement</code></td>\n      <td>đạt được thỏa thuận</td>\n      <td><span class=\"lp-ex\">Both labor unions and management finally reached an agreement last night.</span></td>\n    </tr>\n    <tr>\n      <td>Đuôi <code>-ity</code></td>\n      <td><code>boost productivity</code></td>\n      <td>nâng cao năng suất</td>\n      <td><span class=\"lp-ex\">Ergonomic chairs help boost employee productivity during long shifts.</span></td>\n    </tr>\n    <tr>\n      <td>Không đếm được</td>\n      <td><code>gain access to</code></td>\n      <td>truy cập / tiếp cận</td>\n      <td><span class=\"lp-ex\">Only authorized personnel can gain access to the main server vault.</span></td>\n    </tr>\n    <tr>\n      <td>Không đếm được</td>\n      <td><code>constructive feedback</code></td>\n      <td>phản hồi xây dựng</td>\n      <td><span class=\"lp-ex\">Managers offered constructive feedback during the midyear evaluation.</span></td>\n    </tr>\n    <tr>\n      <td>Không đếm được</td>\n      <td><code>conduct thorough research</code></td>\n      <td>nghiên cứu kỹ lưỡng</td>\n      <td><span class=\"lp-ex\">Our analysts conducted thorough research before entering the Nordic market.</span></td>\n    </tr>\n    <tr>\n      <td>Không đếm được</td>\n      <td><code>damaged merchandise</code></td>\n      <td>hàng hóa hư hỏng</td>\n      <td><span class=\"lp-ex\">Customers may return damaged merchandise for a full replacement.</span></td>\n    </tr>\n    <tr>\n      <td>Đuôi <code>-ship</code></td>\n      <td><code>under the leadership of</code></td>\n      <td>dưới sự lãnh đạo của</td>\n      <td><span class=\"lp-ex\">Revenue doubled under the leadership of our chief operating officer.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người học Việt Nam về Danh từ</h2>\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai thường gặp</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ We received many useful informations from the seminar.</del></td>\n      <td><span class=\"lp-ex\">We received much useful information from the seminar.</span></td>\n      <td><code>Information</code> không đếm được, cấm thêm <code>-s</code> và cấm đi với <code>many</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Please bring a luggage to the baggage drop counter.</del></td>\n      <td><span class=\"lp-ex\">Please bring a piece of luggage to the baggage drop counter.</span></td>\n      <td><code>Luggage</code> và <code>baggage</code> không đếm được; dùng <code>a piece of</code> để đếm.</td>\n    </tr>\n    <tr>\n      <td><del>❌ The consultant gave me an advice on tax planning.</del></td>\n      <td><span class=\"lp-ex\">The consultant gave me helpful advice on tax planning.</span></td>\n      <td><code>Advice</code> không đếm được nên tuyệt đối không đi với mạo từ <code>an</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Our branch hired new staff member for reception.</del></td>\n      <td><span class=\"lp-ex\">Our branch hired a new staff member for reception.</span></td>\n      <td><code>Staff member</code> đếm được số ít nên bắt buộc có <code>a/the</code> phía trước.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Thank you for attend the annual shareholders meeting.</del></td>\n      <td><span class=\"lp-ex\">Thank you for attending the annual shareholders meeting.</span></td>\n      <td>Sau giới từ <code>for</code> dùng Danh từ hoặc <code>V-ing</code>, không dùng <code>V-bare</code>.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<ol>\n  <li><strong>Bước 1 — Soi trước &amp; sau chỗ trống:</strong> Trước có từ hạn định/tính từ/giới từ và sau không có danh từ chính khác → chọn <strong>Danh từ</strong>; sau đã có danh từ chính → xét Tính từ hoặc N1.</li>\n  <li><strong>Bước 2 — Lọc hậu tố &amp; tính đếm được:</strong> Nhận diện đuôi <code>-tion</code>, <code>-ment</code>, <code>-ity</code>, <code>-ance</code>, <code>-ence</code>, <code>-al</code>; tránh đặt danh từ đếm được số ít đứng trơ trọi.</li>\n  <li><strong>Bước 3 — Kiểm tra hòa hợp Chủ–Vị:</strong> Đối chiếu danh từ chủ ngữ với động từ chính chia ít hay nhiều.</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">Upon _____ of the signed service contract, our technical team will schedule the initial site inspection.</span>\n  (A) receive &nbsp;|&nbsp; (B) receipt &nbsp;|&nbsp; (C) receptive &nbsp;|&nbsp; (D) received<br>\n  <em>Đáp án:</em> <strong>(B) receipt</strong> — Sau giới từ <code>Upon</code> và trước <code>of</code> cần danh từ <code>receipt</code>. Câu chuẩn: <span class=\"lp-ex\">Upon receipt of the signed service contract, our team will schedule the inspection.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">The IT support division ordered extra protective _____ for technicians working in the main assembly hall.</span>\n  (A) gear &nbsp;|&nbsp; (B) gears &nbsp;|&nbsp; (C) geared &nbsp;|&nbsp; (D) gearing<br>\n  <em>Đáp án:</em> <strong>(A) gear</strong> — <code>Protective gear</code> (đồ bảo hộ) là danh từ không đếm được, không thêm <code>-s</code>. Câu chuẩn: <span class=\"lp-ex\">The division ordered extra protective gear for technicians in the assembly hall.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">Ms. Holloway's sudden _____ from the steering committee surprised several senior vice presidents.</span>\n  (A) depart &nbsp;|&nbsp; (B) departed &nbsp;|&nbsp; (C) departure &nbsp;|&nbsp; (D) departing<br>\n  <em>Đáp án:</em> <strong>(C) departure</strong> — Sau <code>Ms. Holloway's sudden</code> cần danh từ làm chủ ngữ. Câu chuẩn: <span class=\"lp-ex\">Ms. Holloway's sudden departure from the committee surprised several vice presidents.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">Please store all confidential client _____ inside the locked filing cabinets at the end of each shift.</span>\n  (A) document &nbsp;|&nbsp; (B) documentary &nbsp;|&nbsp; (C) documentation &nbsp;|&nbsp; (D) documentations<br>\n  <em>Đáp án:</em> <strong>(C) documentation</strong> — Sau <code>all</code> không dùng danh từ số ít <code>document</code>; chọn danh từ không đếm được <code>documentation</code>. Câu chuẩn: <span class=\"lp-ex\">Please store all confidential client documentation inside the locked filing cabinets.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">Granting remote employees secure _____ to internal databases remains a top priority for our security engineers.</span>\n  (A) access &nbsp;|&nbsp; (B) accessible &nbsp;|&nbsp; (C) accessed &nbsp;|&nbsp; (D) accesses<br>\n  <em>Đáp án:</em> <strong>(A) access</strong> — Sau tính từ <code>secure</code> và trước <code>to</code> cần danh từ không đếm được <code>access</code>. Câu chuẩn: <span class=\"lp-ex\">Granting remote employees secure access to internal databases remains a top priority.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. 4 vị trí vàng của Danh từ trong câu",
        "bullets": [
          "Làm Chủ ngữ đứng trước động từ chính (Approval from the board is required).",
          "Đứng sau mạo từ (a, an, the), từ chỉ định (this, that, these, those), tính từ sở hữu (his, our, their) và tính từ bổ nghĩa.",
          "Làm Tân ngữ ngay sau ngoại động từ (review the proposal) hoặc sau giới từ (for confirmation, with accuracy).",
          "Lưu ý: Nếu sau chỗ trống ĐÃ có danh từ chính rồi, chỗ trống có thể cần Tính từ hoặc Danh từ ghép bổ nghĩa."
        ]
      },
      {
        "heading": "2. Hậu tố Danh từ chuẩn ETS & Danh từ không đếm được",
        "bullets": [
          "Hậu tố chỉ vật/khái niệm: -tion/-sion (production, decision), -ment (agreement), -ity (productivity), -ance/-ence (maintenance, compliance), -ship (leadership), -al (approval, renewal, proposal).",
          "Bẫy lớn TOEIC: Danh từ đếm được số ít KHÔNG BAO GIỜ đứng trơ trọi mà phải có a/an/the/sở hữu phía trước hoặc thêm -s/-es.",
          "Danh từ không đếm được cực hay thi (không thêm -s, không dùng a/an): information, equipment, furniture, advice, luggage, baggage, feedback, access, merchandise, research, staff."
        ]
      }
    ],
    "examples": [
      {
        "en": "The committee reached a final <b>agreement</b> after two hours of negotiation.",
        "vi": "Ủy ban đã đạt được thỏa thuận cuối cùng sau hai giờ đàm phán.",
        "note": "Sau mạo từ a + tính từ final là vị trí của danh từ số ít (agreement, đuôi -ment)."
      },
      {
        "en": "Please inspect all laboratory <b>equipment</b> prior to the annual safety audit.",
        "vi": "Vui lòng kiểm tra toàn bộ thiết bị phòng thí nghiệm trước đợt kiểm toán an toàn thường niên.",
        "note": "Equipment là danh từ không đếm được, không bao giờ viết equipments dù đứng sau all."
      },
      {
        "en": "Final <b>approval</b> from the finance director is needed for purchases over $5,000.",
        "vi": "Cần có sự phê duyệt cuối cùng từ giám đốc tài chính cho các giao dịch mua trên 5.000 đô la.",
        "note": "Approval là danh từ có đuôi -al đặc biệt hay gặp trong TOEIC (tương tự proposal, renewal, arrival)."
      }
    ],
    "pitfalls": [
      {
        "wrong": "We ordered new office equipments for the branch in Busan.",
        "right": "We ordered new office <b>equipment</b> for the branch in Busan.",
        "exp": "Equipment là danh từ không đếm được nên tuyệt đối không thêm -s."
      },
      {
        "wrong": "Thank you for your apply to the senior analyst position.",
        "right": "Thank you for your <b>application</b> to the senior analyst position.",
        "exp": "Sau tính từ sở hữu your phải là Danh từ (application), không dùng động từ apply."
      }
    ],
    "quiz": [
      {
        "q": "The operations manager requested immediate _____ of the revised shipping schedule.",
        "qVi": "Trưởng bộ phận vận hành đã yêu cầu _____ ngay lập tức đối với lịch trình giao hàng sửa đổi.",
        "opts": [
          "confirm",
          "confirmation",
          "confirmed",
          "confirming"
        ],
        "optsVi": [
          "xác nhận (V nguyên mẫu)",
          "sự xác nhận (N)",
          "đã xác nhận (V-ed / Adj)",
          "đang xác nhận (V-ing)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (confirmation). Sau tính từ immediate và trước giới từ of cần một danh từ làm tân ngữ cho requested. Loại A (động từ nguyên mẫu), C (V-ed) và D (V-ing)."
      },
      {
        "q": "Before launching the product, the research team gathered extensive _____ from early testers.",
        "qVi": "Trước khi ra mắt sản phẩm, nhóm nghiên cứu đã thu thập nhiều _____ chuyên sâu từ những người dùng thử đầu tiên.",
        "opts": [
          "feedbacks",
          "feed back",
          "a feedback",
          "feedback"
        ],
        "optsVi": [
          "nhiều phản hồi (N số nhiều)",
          "phản hồi lại (Cụm ĐT)",
          "một phản hồi (a + N)",
          "phản hồi / ý kiến đóng góp (N không đếm được)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (feedback). Feedback là danh từ không đếm được chuẩn TOEIC nên không thêm -s và không đi với a/an. Loại A (thêm -s sai), C (dùng a sai) và B (cụm động từ)."
      },
      {
        "q": "The board's timely _____ allowed the construction project to begin ahead of schedule.",
        "qVi": "_____ kịp thời của hội đồng quản trị đã cho phép dự án xây dựng khởi công trước tiến độ.",
        "opts": [
          "approval",
          "approving",
          "approve",
          "approved"
        ],
        "optsVi": [
          "Sự phê duyệt (N)",
          "đang phê duyệt (V-ing)",
          "phê duyệt (V nguyên mẫu)",
          "đã phê duyệt (V-ed)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (approval). Sau sở hữu cách (The board's) và tính từ (timely) cần một danh từ làm chủ ngữ. Approval là danh từ đuôi -al quen thuộc trong TOEIC. Loại C, B, D vì đều là dạng động từ."
      },
      {
        "q": "Employees must ensure full _____ with the updated data privacy regulations.",
        "qVi": "Nhân viên phải đảm bảo _____ đầy đủ các quy định mới cập nhật về bảo mật dữ liệu.",
        "opts": [
          "comply",
          "compliant",
          "compliance",
          "compliantly"
        ],
        "optsVi": [
          "tuân thủ (V)",
          "tuân thủ / biết nghe lời (Adj)",
          "sự tuân thủ (N)",
          "một cách tuân thủ (Adv)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (compliance). Sau tính từ full và trước giới từ with cần danh từ (full compliance with: sự tuân thủ hoàn toàn). Loại A (động từ), B (tính từ) và D (trạng từ)."
      },
      {
        "q": "The interior designer selected modern _____ to brighten the main reception lobby.",
        "qVi": "Nhà thiết kế nội thất đã chọn _____ hiện đại để làm sáng bừng sảnh lễ tân chính.",
        "opts": [
          "furnitures",
          "furniture",
          "a furniture",
          "furnish"
        ],
        "optsVi": [
          "nhiều đồ nội thất (N số nhiều)",
          "đồ nội thất (N không đếm được)",
          "một đồ nội thất (a + N)",
          "trang bị nội thất (V)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (furniture). Furniture (đồ nội thất) là danh từ không đếm được nên không thêm -s và không dùng với a. Loại A, C (sai ngữ pháp danh từ không đếm được) và D (động từ)."
      },
      {
        "q": "Ms. Rivera praised the logistics team for their remarkable _____ during the peak season.",
        "qVi": "Cô Rivera đã khen ngợi đội ngũ hậu cần vì _____ đáng nể của họ trong mùa cao điểm.",
        "opts": [
          "efficient",
          "efficiently",
          "efficiencies",
          "efficiency"
        ],
        "optsVi": [
          "hiệu quả (Adj)",
          "một cách hiệu quả (Adv)",
          "các mức hiệu suất (N số nhiều)",
          "hiệu quả làm việc (N không đếm được)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (efficiency). Sau tính từ sở hữu their và tính từ remarkable cần danh từ không đếm được chỉ tính hiệu quả (efficiency). Loại A (tính từ), B (trạng từ) và C (dạng số nhiều không phù hợp ngữ cảnh chỉ năng lực chung)."
      }
    ]
  },
  {
    "id": "tg_03",
    "order": 3,
    "level": 1,
    "unitTitle": "Chặng 1 • Lấy gốc Từ loại & 6 Thì cơ bản (0–350)",
    "category": "Từ loại",
    "partTag": "Part 5",
    "title": "Danh từ ghép & Phân biệt Danh từ chỉ người vs vật",
    "speedTip": "Mẹo 5 giây: Nếu 4 đáp án có cả 2 danh từ (1 chỉ người, 1 chỉ vật), hãy dịch nhanh động từ chính xem chủ thể thực hiện là Người hay Vật; với Danh từ ghép, danh từ đứng trước luôn để dạng số ít.",
    "formula": "N1 (số ít, bổ nghĩa) + N2 (chính)  |  Người: -er/-or/-ee/-ist/-ant  vs  Vật: -tion/-ment/-ity",
    "summary": "Đề ETS thường đánh đố thí sinh bằng hai bẫy danh từ: chọn đúng danh từ chỉ người hay chỉ sự vật/hoạt động (applicant vs application) và nắm quy tắc ghép hai danh từ liền kề trong tiếng Anh công sở.",
    "lectureHtml": "<h2>1. Bản chất &amp; Phản xạ 5 giây: Danh từ ghép &amp; Người vs Vật</h2>\n<p>Khi đề ETS tăng độ khó, 4 đáp án sẽ có <strong>2 đến 3 lựa chọn đều là Danh từ</strong>: một cuộc đấu giữa <strong>Danh từ chỉ Người</strong> và <strong>Danh từ chỉ Vật/Khái niệm</strong> (<code>applicant</code> vs <code>application</code>), hoặc chọn N1 đúng trong <strong>Cụm Danh từ ghép</strong> (<code>safety regulations</code>, <code>customer satisfaction</code>).</p>\n<p>Phản xạ 5 giây: Nếu có cả danh từ Người và Vật, hãy <strong>đọc ngay động từ chính hoặc giới từ lân cận</strong> để xem chủ thể hành động có phải con người không, đồng thời kiểm tra mạo từ phía trước. Nếu hai danh từ ghép liền nhau tạo cụm <code>N1 + N2</code>, nhớ quy tắc vàng: <strong>N1 bổ nghĩa nên luôn giữ dạng số ít</strong> (trừ ngoại lệ cố định).</p>\n\n<h3>Mẹo \"Khớp vai chủ thể\" trong 3 giây</h3>\n<ul>\n  <li><strong>Kiểm tra động từ đi kèm:</strong> Các động từ như <code>contact</code>, <code>hire</code>, <code>train</code>, <code>interview</code>, <code>supervise</code> đòi hỏi chủ thể hoặc tân ngữ là <strong>Người</strong>. Ví dụ: <span class=\"lp-ex\">A qualified representative will handle your warranty request.</span></li>\n  <li><strong>Kiểm tra mạo từ:</strong> Danh từ chỉ người đếm được số ít (<code>applicant</code>, <code>attendee</code>, <code>consultant</code>) <strong>cấm đứng trơ trọi</strong> không có <code>a/an/the/each/sở hữu</code> phía trước và không có <code>-s</code> phía sau.</li>\n  <li><strong>Đọc ngược Cụm Danh từ ghép:</strong> Danh từ chính nằm ở cuối (<code>N2</code>), còn <code>N1</code> nêu mục đích hoặc lĩnh vực: <span class=\"lp-ex\">The warehouse team updated the inventory tracking system.</span></li>\n</ul>\n\n<h3>Mẹo Nghe &amp; Trọng âm nhận diện Danh từ ghép và Đuôi Người</h3>\n<ul>\n  <li><strong>Danh từ ghép <code>N1 + N2</code> nhấn trọng âm chính vào <code>N1</code>:</strong> <span class=\"lp-ex\">sales report</span> <span class=\"lp-ipa\">/ˈseɪlz rɪˌpɔːrt/</span>, <span class=\"lp-ex\">budget review</span> <span class=\"lp-ipa\">/ˈbʌdʒɪt rɪˌvjuː/</span>, <span class=\"lp-ex\">safety inspection</span> <span class=\"lp-ipa\">/ˈseɪfti ɪnˌspekʃən/</span>.</li>\n  <li><strong>Đuôi người <code>-ee</code> luôn nhận trọng âm chính ngay âm cuối <span class=\"lp-ipa\">/-iː/</span>:</strong> <span class=\"lp-ex\">employee</span> <span class=\"lp-ipa\">/ɪmˈplɔɪiː/</span>, <span class=\"lp-ex\">trainee</span> <span class=\"lp-ipa\">/ˌtreɪˈniː/</span>, <span class=\"lp-ex\">attendee</span> <span class=\"lp-ipa\">/əˌtenˈdiː/</span>.</li>\n  <li><strong>Đuôi <code>-er / -or</code> đọc lướt âm cuối <span class=\"lp-ipa\">/-ər/</span>:</strong> <span class=\"lp-ex\">employer</span> <span class=\"lp-ipa\">/ɪmˈplɔɪər/</span>, <span class=\"lp-ex\">supervisor</span> <span class=\"lp-ipa\">/ˈsuːpərvaɪzər/</span>, <span class=\"lp-ex\">contractor</span> <span class=\"lp-ipa\">/ˈkɑːntræktər/</span>.</li>\n</ul>\n\n<h2>2. Công thức Danh từ ghép &amp; Bảng cặp Người vs Vật hay thi ETS</h2>\n<p>Bảng dưới đây hệ thống toàn bộ mô hình danh từ ghép chuẩn công sở (bao gồm cả ngoại lệ N1 giữ <code>-s</code>) và những cặp danh từ Người – Vật xuất hiện nhiều nhất qua các bộ đề ETS:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Phân loại</th>\n      <th>Cấu trúc / Cặp từ</th>\n      <th>Quy tắc &amp; Sự khác biệt</th>\n      <th>Ví dụ công sở chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><strong>Danh từ ghép chuẩn</strong></td>\n      <td><code>N1 (số ít) + N2</code></td>\n      <td>N1 giữ nguyên số ít dù chỉ nhiều đối tượng</td>\n      <td><span class=\"lp-ex\">Our employee wellness program covers annual dental checkups.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Ghép có gạch nối</strong></td>\n      <td><code>Số + N(ít) + N2</code></td>\n      <td><code>five-year warranty</code>, <code>two-hour workshop</code> (không thêm <code>-s</code>)</td>\n      <td><span class=\"lp-ex\">Every desktop workstation includes a three-year service warranty.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Ngoại lệ N1 giữ <code>-s</code></strong></td>\n      <td><code>sales</code>, <code>operations</code>, <code>communications</code>, <code>customs</code>, <code>savings</code></td>\n      <td>Bản thân N1 mang đuôi <code>-s</code> tự nhiên khi chỉ chuyên ngành/phòng ban</td>\n      <td><span class=\"lp-ex\">The communications director drafted an official press release.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Người vs Vật (1)</strong></td>\n      <td><code>applicant</code> vs <code>application</code></td>\n      <td>ứng viên vs đơn xin việc</td>\n      <td><span class=\"lp-ex\">Each job applicant must upload a certified academic transcript.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Người vs Vật (2)</strong></td>\n      <td><code>attendee</code> vs <code>attendance</code></td>\n      <td>người tham dự vs sự có mặt</td>\n      <td><span class=\"lp-ex\">Conference attendees received digital badges at the registration desk.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Người vs Vật (3)</strong></td>\n      <td><code>representative</code> vs <code>representation</code></td>\n      <td>người đại diện vs sự đại diện</td>\n      <td><span class=\"lp-ex\">A regional sales representative visited our showroom yesterday.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Người vs Vật (4)</strong></td>\n      <td><code>specialist</code> vs <code>specialization</code></td>\n      <td>chuyên gia vs chuyên môn hóa</td>\n      <td><span class=\"lp-ex\">We consulted a cybersecurity specialist before migrating the database.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Phân biệt nhanh <code>-er/-or</code> (Chủ động) vs <code>-ee</code> (Tiếp nhận) &amp; Đuôi <code>-er</code> chỉ Vật</h3>\n<ul>\n  <li><strong><code>Employer</code> vs <code>Employee</code> &amp; <code>Trainer</code> vs <code>Trainee</code>:</strong> <span class=\"lp-ex\">The employer provides protective uniforms to every new employee.</span> và <span class=\"lp-ex\">The senior trainer evaluated each trainee after the simulation exercise.</span></li>\n  <li><strong>Cẩn thận bẫy <code>-er/-or</code> chỉ VẬT/MÁY MÓC:</strong> <span class=\"lp-ex\">printer</span>, <span class=\"lp-ex\">scanner</span>, <span class=\"lp-ex\">projector</span>, <span class=\"lp-ex\">copier</span>, <span class=\"lp-ex\">container</span> đều chỉ thiết bị công sở, không phải người!</li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Thông báo &amp; Hợp đồng (Part 5–6–7)</h2>\n<ul>\n  <li><strong>Trong Thư tuyển dụng (Part 6):</strong> Email HR đan xen dày cặp từ cùng gốc như <code>applicant / application</code>, <code>supervisor / supervision</code>: <span class=\"lp-ex\">All shortlisted applicants will undergo a technical assessment under the supervision of our lead engineer.</span></li>\n  <li><strong>Trong Hóa đơn &amp; Đơn hàng (Part 7):</strong> Các tiêu đề cột dùng chuỗi <code>N1 + N2</code> như <code>purchase order</code>, <code>shipping address</code>, <code>unit price</code>: <span class=\"lp-ex\">Please verify the billing address on your purchase order before confirming shipment.</span></li>\n  <li><strong>Trong Hợp đồng thuê &amp; Giao nhận:</strong> Phân biệt đúng cặp đối tác <code>tenant / landlord</code>, <code>client / vendor</code>, <code>recipient / sender</code>: <span class=\"lp-ex\">The designated recipient must sign the delivery receipt upon package arrival.</span></li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS về Danh từ ghép &amp; Người/Vật</h2>\n\n<blockquote>\n  <strong>Bẫy 1 — Chọn N1 có đuôi <code>-s</code> vì thấy N2 ở số nhiều</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The human resources office revised all _____ handbooks prior to the annual orientation week.</span>\n  (A) employee &nbsp;|&nbsp; (B) employees &nbsp;|&nbsp; (C) employment &nbsp;|&nbsp; (D) employing<br>\n  <strong>Mổ xẻ:</strong> Đứng trước danh từ số nhiều <code>handbooks</code>, danh từ N1 định loại bắt buộc giữ dạng số ít <code>employee</code>. Câu chuẩn: <span class=\"lp-ex\">The human resources office revised all employee handbooks prior to orientation.</span> Chọn <strong>(A) employee</strong>.\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Bẫy cùng gốc Danh từ Người vs Vật sau Tính từ</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Due to high demand, our hospitality team hired an experienced event _____ to coordinate the trade gala.</span>\n  (A) plan &nbsp;|&nbsp; (B) planning &nbsp;|&nbsp; (C) planner &nbsp;|&nbsp; (D) planned<br>\n  <strong>Mổ xẻ:</strong> Có mạo từ <code>an</code>, tính từ <code>experienced</code> và động từ <code>hired</code> nên bắt buộc chọn danh từ chỉ người <strong>(C) planner</strong>: <span class=\"lp-ex\">Our hospitality team hired an experienced event planner to coordinate the gala.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Ngoại lệ danh từ ghép luôn giữ <code>-s</code> ở N1</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Ms. Alvarez was promoted to regional _____ manager after boosting quarterly freight efficiency by eighteen percent.</span>\n  (A) operate &nbsp;|&nbsp; (B) operational &nbsp;|&nbsp; (C) operations &nbsp;|&nbsp; (D) operator<br>\n  <strong>Mổ xẻ:</strong> Chức danh trưởng phòng vận hành chuẩn doanh nghiệp luôn dùng <code>operations manager</code> (giữ <code>-s</code> ở N1). Câu chuẩn: <span class=\"lp-ex\">Ms. Alvarez was promoted to regional operations manager last month.</span> Chọn <strong>(C) operations</strong>.\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Nhầm giữa sự kiện (<code>attendance</code>) và người tham dự (<code>attendees</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">All registered _____ are asked to pick up their printed seminar packets at the north lobby desk.</span>\n  (A) attend &nbsp;|&nbsp; (B) attendance &nbsp;|&nbsp; (C) attendees &nbsp;|&nbsp; (D) attending<br>\n  <strong>Mổ xẻ:</strong> Động từ <em>are asked to pick up their printed seminar packets</em> đòi hỏi chủ ngữ là con người số nhiều → chọn <strong>(C) attendees</strong>: <span class=\"lp-ex\">All registered attendees are asked to pick up their seminar packets at the desk.</span>\n</blockquote>\n\n<h2>5. Bảng 12 Cụm Danh từ ghép &amp; Chức danh chuẩn ETS</h2>\n<p>Ghi nhớ 12 cụm danh từ ghép và chức danh công sở sau để làm nhanh cả Part 5 lẫn Part 6:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Phân loại</th>\n      <th>Cụm chuẩn ETS</th>\n      <th>Nghĩa thương mại</th>\n      <th>Ví dụ ngữ cảnh thực tế</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td>Danh từ ghép</td>\n      <td><code>customer satisfaction</code></td>\n      <td>sự hài lòng của khách</td>\n      <td><span class=\"lp-ex\">Higher customer satisfaction remains our primary retail goal this year.</span></td>\n    </tr>\n    <tr>\n      <td>Danh từ ghép</td>\n      <td><code>safety regulations</code></td>\n      <td>quy định an toàn</td>\n      <td><span class=\"lp-ex\">Factory inspectors enforced stricter safety regulations on the shop floor.</span></td>\n    </tr>\n    <tr>\n      <td>Danh từ ghép</td>\n      <td><code>performance evaluation</code></td>\n      <td>đánh giá hiệu suất</td>\n      <td><span class=\"lp-ex\">Every associate completes an annual performance evaluation in December.</span></td>\n    </tr>\n    <tr>\n      <td>Danh từ ghép</td>\n      <td><code>inventory control</code></td>\n      <td>kiểm soát tồn kho</td>\n      <td><span class=\"lp-ex\">Barcode scanners significantly improved our warehouse inventory control.</span></td>\n    </tr>\n    <tr>\n      <td>Ngoại lệ <code>-s</code></td>\n      <td><code>sales representative</code></td>\n      <td>đại diện kinh doanh</td>\n      <td><span class=\"lp-ex\">Please contact a local sales representative for bulk pricing quotes.</span></td>\n    </tr>\n    <tr>\n      <td>Ngoại lệ <code>-s</code></td>\n      <td><code>operations director</code></td>\n      <td>giám đốc vận hành</td>\n      <td><span class=\"lp-ex\">The operations director approved the new overnight delivery route.</span></td>\n    </tr>\n    <tr>\n      <td>Gạch nối</td>\n      <td><code>two-year warranty</code></td>\n      <td>bảo hành hai năm</td>\n      <td><span class=\"lp-ex\">All industrial printers come with a comprehensive two-year warranty.</span></td>\n    </tr>\n    <tr>\n      <td>Chỉ người <code>-ant</code></td>\n      <td><code>external consultant</code></td>\n      <td>cố vấn bên ngoài</td>\n      <td><span class=\"lp-ex\">The firm hired an external consultant to streamline payroll software.</span></td>\n    </tr>\n    <tr>\n      <td>Chỉ người <code>-ee</code></td>\n      <td><code>newly hired trainee</code></td>\n      <td>thực tập sinh mới</td>\n      <td><span class=\"lp-ex\">Each newly hired trainee is paired with an experienced team mentor.</span></td>\n    </tr>\n    <tr>\n      <td>Chỉ người <code>-ent</code></td>\n      <td><code>eligible recipient</code></td>\n      <td>người nhận đủ điều kiện</td>\n      <td><span class=\"lp-ex\">Every eligible recipient received the travel reimbursement check today.</span></td>\n    </tr>\n    <tr>\n      <td>Ngoại lệ <code>-s</code></td>\n      <td><code>savings account</code></td>\n      <td>tài khoản tiết kiệm</td>\n      <td><span class=\"lp-ex\">Clients can open a corporate savings account with zero monthly fees.</span></td>\n    </tr>\n    <tr>\n      <td>Danh từ ghép</td>\n      <td><code>market research</code></td>\n      <td>nghiên cứu thị trường</td>\n      <td><span class=\"lp-ex\">Extensive market research guided our entry into Southeast Asia.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người Việt với Danh từ ghép &amp; Người/Vật</h2>\n<p>Đối chiếu 5 lỗi sai kinh điển dưới đây để tránh dịch thói quen tiếng Việt thành số nhiều ở vị trí N1:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai thường gặp</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ We offer generous employees benefits for full-time staff.</del></td>\n      <td><span class=\"lp-ex\">We offer generous employee benefits for full-time staff.</span></td>\n      <td>N1 trong danh từ ghép giữ dạng số ít <code>employee</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ The store sells a three-years extended warranty plan.</del></td>\n      <td><span class=\"lp-ex\">The store sells a three-year extended warranty plan.</span></td>\n      <td>Cụm số đếm nối gạch ngang bổ nghĩa không thêm <code>-s</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Over fifty applications arrived early for the job interview.</del></td>\n      <td><span class=\"lp-ex\">Over fifty applicants arrived early for the job interview.</span></td>\n      <td>Chủ thể đến phỏng vấn phải là người (<code>applicants</code>).</td>\n    </tr>\n    <tr>\n      <td><del>❌ A sale manager will review your discount request shortly.</del></td>\n      <td><span class=\"lp-ex\">A sales manager will review your discount request shortly.</span></td>\n      <td>Phòng kinh doanh luôn dùng <code>sales</code> có <code>-s</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Ms. Patel is a reliable accountance at our head office.</del></td>\n      <td><span class=\"lp-ex\">Ms. Patel is a reliable accountant at our head office.</span></td>\n      <td>Nhân viên kế toán là <code>accountant</code>, không có từ <code>accountance</code>.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<ol>\n  <li><strong>Bước 1 — Xác định vai trò:</strong> Cần N2 (chính) hay N1 (bổ nghĩa)? Nếu làm N1 → ưu tiên số ít (trừ <code>sales</code>, <code>operations</code>, <code>communications</code>, <code>customs</code>, <code>savings</code>).</li>\n  <li><strong>Bước 2 — Soi chủ thể Người vs Vật:</strong> Kiểm tra động từ và tính từ xung quanh để chọn đuôi người (<code>-er/-or/-ee/-ant/-ist</code>) hay vật (<code>-tion/-ment/-ance</code>).</li>\n  <li><strong>Bước 3 — Kiểm tra mạo từ &amp; số nhiều:</strong> Sau <code>each/every/a/an</code> dùng đếm được số ít; không để danh từ chỉ người số ít đứng trơ trọi.</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">The plant manager scheduled a mandatory _____ inspection after installing the new conveyor belts.</span>\n  (A) safely &nbsp;|&nbsp; (B) safe &nbsp;|&nbsp; (C) safety &nbsp;|&nbsp; (D) safeties<br>\n  <em>Đáp án:</em> <strong>(C) safety</strong> — Cụm danh từ ghép cố định là <code>safety inspection</code>. Câu chuẩn: <span class=\"lp-ex\">The plant manager scheduled a mandatory safety inspection this morning.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">Every _____ at Tuesday's leadership symposium will receive a complimentary workbook and lunch voucher.</span>\n  (A) participate &nbsp;|&nbsp; (B) participation &nbsp;|&nbsp; (C) participant &nbsp;|&nbsp; (D) participants<br>\n  <em>Đáp án:</em> <strong>(C) participant</strong> — Sau <code>Every</code> là danh từ chỉ người số ít <code>participant</code>. Câu chuẩn: <span class=\"lp-ex\">Every participant at Tuesday's symposium will receive a complimentary workbook.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">To handle rising online orders, the retailer expanded its _____ department by hiring twelve new coordinators.</span>\n  (A) custom &nbsp;|&nbsp; (B) customer &nbsp;|&nbsp; (C) customers &nbsp;|&nbsp; (D) customary<br>\n  <em>Đáp án:</em> <strong>(B) customer</strong> — Danh từ ghép dùng N1 số ít <code>customer</code>. Câu chuẩn: <span class=\"lp-ex\">The retailer expanded its customer service team by hiring twelve coordinators.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">An independent financial _____ was brought in to audit the merger accounts before the final vote.</span>\n  (A) advise &nbsp;|&nbsp; (B) advice &nbsp;|&nbsp; (C) advisory &nbsp;|&nbsp; (D) advisor<br>\n  <em>Đáp án:</em> <strong>(D) advisor</strong> — Sau <code>An independent financial</code> cần danh từ chỉ người đếm được số ít <code>advisor</code>. Câu chuẩn: <span class=\"lp-ex\">An independent financial advisor was brought in to audit the merger accounts.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">All regional _____ offices have been instructed to standardize their monthly expense reporting format.</span>\n  (A) sale &nbsp;|&nbsp; (B) sales &nbsp;|&nbsp; (C) selling &nbsp;|&nbsp; (D) seller<br>\n  <em>Đáp án:</em> <strong>(B) sales</strong> — Ngoại lệ danh từ ghép luôn giữ <code>-s</code>: <code>sales offices</code>. Câu chuẩn: <span class=\"lp-ex\">All regional sales offices have standardized their monthly reporting format.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. Quy tắc Danh từ ghép (Compound Nouns) chuẩn công sở",
        "bullets": [
          "Trong cụm N1 + N2, danh từ N1 đóng vai trò bổ nghĩa cho N2 (customer satisfaction, safety regulations, sales report, budget review).",
          "N1 gần như luôn ở dạng số ít, kể cả khi N2 là số nhiều (employee benefits, NOT employees benefits; five-year warranty, NOT five-years warranty).",
          "Một số cụm cố định N1 giữ đuôi -s tự nhiên: sales department, customs officer, communications director, operations manager, savings account."
        ]
      },
      {
        "heading": "2. Phân biệt Danh từ chỉ Người vs Danh từ chỉ Vật / Khái niệm",
        "bullets": [
          "Đuôi chỉ NGƯỜI: -er/-or (supervisor, contractor), -ee (employee, trainee, attendee), -ist (specialist, receptionist), -ant/-ent (applicant, consultant, representative).",
          "Cặp cực hay ra thi: applicant (ứng viên) vs application (đơn xin việc); attendee (người tham dự) vs attendance (sự có mặt); representative (người đại diện) vs representation (sự đại diện); critic (nhà phê bình) vs criticism (lời phê bình).",
          "Nhận diện nhanh: Nếu không có mạo từ a/an/the và không có -s phía sau, KHÔNG thể chọn danh từ chỉ người đếm được số ít!"
        ]
      }
    ],
    "examples": [
      {
        "en": "Every qualified <b>applicant</b> will receive an interview invitation by Friday.",
        "vi": "Mỗi ứng viên đủ điều kiện sẽ nhận được thư mời phỏng vấn trước thứ Sáu.",
        "note": "Hành động receive an interview invitation thuộc về người -> chọn applicant, không chọn application."
      },
      {
        "en": "The firm launched a comprehensive <b>customer</b> loyalty program last quarter.",
        "vi": "Công ty đã triển khai một chương trình khách hàng thân thiết toàn diện vào quý trước.",
        "note": "Danh từ ghép customer loyalty program: customer đứng trước ở dạng số ít bổ nghĩa cho loyalty program."
      },
      {
        "en": "The newly appointed <b>operations</b> director will oversee all regional warehouses.",
        "vi": "Giám đốc vận hành mới được bổ nhiệm sẽ giám sát toàn bộ các kho khu vực.",
        "note": "Operations là ngoại lệ quen thuộc luôn giữ -s trong danh từ ghép (operations director/manager)."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The hotel guarantees high customer satisfactory during every stay.",
        "right": "The hotel guarantees high customer <b>satisfaction</b> during every stay.",
        "exp": "Cụm danh từ ghép đúng là customer satisfaction (sự hài lòng của khách hàng), không dùng tính từ satisfactory làm danh từ chính."
      },
      {
        "wrong": "Over 200 attendances registered for the annual technology summit.",
        "right": "Over 200 <b>attendees</b> registered for the annual technology summit.",
        "exp": "Chủ ngữ thực hiện hành động registered (đăng ký) phải là danh từ chỉ người số nhiều (attendees)."
      }
    ],
    "quiz": [
      {
        "q": "Each _____ must submit a valid photo ID at the security desk upon arrival.",
        "qVi": "Mỗi _____ phải xuất trình giấy tờ tùy thân có ảnh hợp lệ tại bàn bảo vệ ngay khi đến nơi.",
        "opts": [
          "visitor",
          "visit",
          "visiting",
          "visitation"
        ],
        "optsVi": [
          "khách đến thăm (N chỉ người)",
          "chuyến thăm / thăm (N / V)",
          "đang thăm (V-ing)",
          "sự viếng thăm / thanh tra (N chỉ vật)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (visitor). Sau Each cần danh từ đếm được số ít, và chủ thể xuất trình giấy tờ tùy thân phải là người (visitor: khách đến thăm). Loại B (động/danh từ chuyến thăm), C (V-ing) và D (danh từ chỉ sự viếng thăm)."
      },
      {
        "q": "The human resources department is reviewing all _____ submitted for the marketing role.",
        "qVi": "Phòng nhân sự đang xem xét toàn bộ _____ được nộp cho vị trí tiếp thị.",
        "opts": [
          "applicants",
          "applicable",
          "applications",
          "apply"
        ],
        "optsVi": [
          "các ứng viên (N chỉ người số nhiều)",
          "có thể áp dụng (Adj)",
          "các bộ hồ sơ ứng tuyển (N chỉ vật số nhiều)",
          "nộp đơn / áp dụng (V)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (applications). Từ khóa submitted (được nộp) cho thấy đối tượng được xem xét là các bộ hồ sơ (applications), không phải bản thân ứng viên bị nộp. Loại A (người nộp đơn), B (tính từ) và D (động từ)."
      },
      {
        "q": "Harborview Corp. provides generous _____ benefits to retain experienced engineers.",
        "qVi": "Harborview Corp. cung cấp chế độ phúc lợi _____ hào phóng nhằm giữ chân các kỹ sư giàu kinh nghiệm.",
        "opts": [
          "employing",
          "employees",
          "employ",
          "employee"
        ],
        "optsVi": [
          "đang tuyển dụng (V-ing)",
          "các nhân viên (N số nhiều)",
          "tuyển dụng (V)",
          "nhân viên (N bổ nghĩa số ít)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (employee). Trong danh từ ghép employee benefits (phúc lợi nhân viên), danh từ bổ nghĩa đứng trước để dạng số ít. Loại B (số nhiều sai quy tắc danh từ ghép), C (động từ) và A (V-ing)."
      },
      {
        "q": "A senior sales _____ will contact you within 24 hours to finalize your bulk order.",
        "qVi": "Một _____ kinh doanh cấp cao sẽ liên hệ với bạn trong vòng 24 giờ để chốt đơn hàng số lượng lớn của bạn.",
        "opts": [
          "represent",
          "representative",
          "representation",
          "representing"
        ],
        "optsVi": [
          "đại diện (V)",
          "nhân viên đại diện (N chỉ người)",
          "sự đại diện (N chỉ vật)",
          "đang đại diện (V-ing)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (representative). Chủ thể thực hiện hành động will contact you (sẽ liên hệ với bạn) phải là người (sales representative: nhân viên đại diện kinh doanh). Loại A (động từ), C (sự đại diện - vật) và D (V-ing)."
      },
      {
        "q": "Strict _____ inspections are conducted monthly across all manufacturing plants.",
        "qVi": "Các đợt kiểm tra _____ nghiêm ngặt được tiến hành hằng tháng tại tất cả nhà máy sản xuất.",
        "opts": [
          "safe",
          "safely",
          "safety",
          "safeties"
        ],
        "optsVi": [
          "an toàn (Adj)",
          "một cách an toàn (Adv)",
          "sự an toàn (N ghép)",
          "các hạng mục an toàn (N số nhiều)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (safety). Danh từ ghép cố định TOEIC là safety inspections (các cuộc kiểm tra an toàn). Loại A (tính từ safe không đi với inspections thành cụm chuyên ngành chuẩn), B (trạng từ) và D (số nhiều sai)."
      },
      {
        "q": "The board hired an external _____ to evaluate the company's supply chain costs.",
        "qVi": "Ban giám đốc đã thuê một _____ bên ngoài để đánh giá chi phí chuỗi cung ứng của công ty.",
        "opts": [
          "consultant",
          "consultation",
          "consultative",
          "consult"
        ],
        "optsVi": [
          "chuyên gia tư vấn (N chỉ người)",
          "buổi tư vấn / sự tham vấn (N chỉ vật)",
          "mang tính tư vấn (Adj)",
          "tư vấn / tham khảo (V)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (consultant). Động từ hired (thuê) và mạo từ an yêu cầu một danh từ chỉ người số ít (consultant: chuyên gia tư vấn). Loại D (động từ), B (buổi tư vấn - vật) và C (tính từ)."
      }
    ]
  },
  {
    "id": "tg_04",
    "order": 4,
    "level": 1,
    "unitTitle": "Chặng 1 • Lấy gốc Từ loại & 6 Thì cơ bản (0–350)",
    "category": "Động từ",
    "partTag": "Part 5",
    "title": "Động từ: Ngoại động từ, Nội động từ & Vị trí",
    "speedTip": "Mẹo 5 giây: Sau chỗ trống là Tân ngữ (N) thì dùng Ngoại động từ (không thêm giới từ thừa); sau chỗ trống là Giới từ/Trạng từ/dấu chấm thì kiểm tra Nội động từ hoặc Thể bị động.",
    "formula": "S + Vt + O (không giới từ)  |  S + Vi + (Prep + N / Adv)",
    "summary": "Phân biệt Ngoại động từ (cần tân ngữ) và Nội động từ (không cần tân ngữ) là chìa khóa xử lý cả câu hỏi Từ loại, Giới từ thừa và Thể bị động trong TOEIC Part 5.",
    "lectureHtml": "<h2>1. Bản chất &amp; Phản xạ 5 giây: Ngoại động từ vs Nội động từ</h2>\n<p>Người Việt hay dịch \"thảo luận <em>về</em> dự án\", \"liên hệ <em>với</em> khách hàng\" nên dễ chèn thừa giới từ sau động từ tiếng Anh. Vì vậy, phân biệt <strong>Ngoại động từ (<code>Vt</code>)</strong> và <strong>Nội động từ (<code>Vi</code>)</strong> là chìa khóa ăn điểm cho cả câu hỏi Động từ, Giới từ lẫn Thể bị động trong Part 5–6.</p>\n<p>Phản xạ 5 giây: Soi ngay sau chỗ trống! Thấy <strong>Tân ngữ (Danh từ/Đại từ) đứng trực tiếp</strong> không có giới từ ngăn cách → chọn <strong>Ngoại động từ (<code>Vt</code>)</strong>. Thấy giới từ, trạng từ hoặc dấu chấm → kiểm tra <strong>Nội động từ (<code>Vi</code>)</strong> hoặc <strong>Thể bị động của <code>Vt</code></strong>.</p>\n\n<h3>3 nguyên tắc vàng phân định <code>Vt</code> và <code>Vi</code></h3>\n<ul>\n  <li><strong>Ngoại động từ (<code>Vt</code>) đi THẲNG với Tân ngữ:</strong> Tuyệt đối không chèn giới từ thừa giữa <code>Vt</code> và Tân ngữ. Ví dụ: <span class=\"lp-ex\">The board discussed the merger proposal for two hours.</span></li>\n  <li><strong>Nội động từ (<code>Vi</code>) KHÔNG có Tân ngữ &amp; CẤM chia Bị động:</strong> Các từ như <code>occur</code>, <code>happen</code>, <code>arrive</code>, <code>rise</code>, <code>exist</code>, <code>remain</code>, <code>emerge</code>, <code>expire</code> không bao giờ dùng dạng <code>be + V3</code>! Ví dụ: <span class=\"lp-ex\">A minor power failure occurred at the north facility last night.</span></li>\n  <li><strong>Động từ lưỡng tính (<code>increase</code>, <code>improve</code>, <code>expand</code>, <code>open</code>, <code>close</code>):</strong> Dùng được cả hai vai: <span class=\"lp-ex\">Online sales increased steadily last quarter.</span> vs <span class=\"lp-ex\">The firm increased its marketing budget by ten percent.</span></li>\n</ul>\n\n<h3>Mẹo Nghe (Part 1–3) &amp; Phát âm cặp Ngoại – Nội dễ nhầm</h3>\n<ul>\n  <li><code>rise</code> <span class=\"lp-ipa\">/raɪz/</span> (<code>Vi</code>: tự tăng — <code>rose</code> <span class=\"lp-ipa\">/roʊz/</span>, <code>risen</code> <span class=\"lp-ipa\">/ˈrɪzn/</span>) vs <code>raise</code> <span class=\"lp-ipa\">/reɪz/</span> (<code>Vt</code>: tăng cái gì — <code>raised</code> <span class=\"lp-ipa\">/reɪzd/</span>).</li>\n  <li><code>lie</code> <span class=\"lp-ipa\">/laɪ/</span> (<code>Vi</code>: nằm) vs <code>lay</code> <span class=\"lp-ipa\">/leɪ/</span> (<code>Vt</code>: đặt để — <code>laid</code> <span class=\"lp-ipa\">/leɪd/</span>).</li>\n  <li><code>sit</code> <span class=\"lp-ipa\">/sɪt/</span> (<code>Vi</code>: ngồi) vs <code>seat</code> <span class=\"lp-ipa\">/siːt/</span> (<code>Vt</code>: xếp chỗ). Trong Part 1, <span class=\"lp-ex\">Customers are seated at outdoor tables.</span> tương đương <span class=\"lp-ex\">Customers are sitting at outdoor tables.</span></li>\n</ul>\n\n<h2>2. Bảng hệ thống Ngoại động từ bẫy giới từ &amp; Nội động từ chuẩn ETS</h2>\n<p>Ghi nhớ hai nhóm động từ cốt lõi dưới đây giúp bạn giải quyết nhanh hàng loạt câu hỏi Động từ, Giới từ và Câu bị động trong đề thi Part 5:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Nhóm động từ</th>\n      <th>Động từ chuẩn ETS</th>\n      <th>Khung cấu trúc</th>\n      <th>Ví dụ công sở chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><strong><code>Vt</code> bẫy thừa giới từ (1)</strong></td>\n      <td><code>discuss</code>, <code>mention</code>, <code>emphasize</code></td>\n      <td><code>V + O</code> (cấm <code>about/on</code>)</td>\n      <td><span class=\"lp-ex\">The CFO emphasized cost reduction during the town hall meeting.</span></td>\n    </tr>\n    <tr>\n      <td><strong><code>Vt</code> bẫy thừa giới từ (2)</strong></td>\n      <td><code>attend</code>, <code>enter</code>, <code>reach</code>, <code>approach</code></td>\n      <td><code>V + O</code> (cấm <code>to/at/into</code>)</td>\n      <td><span class=\"lp-ex\">All new interns must attend the orientation workshop on Monday.</span></td>\n    </tr>\n    <tr>\n      <td><strong><code>Vt</code> bẫy thừa giới từ (3)</strong></td>\n      <td><code>contact</code>, <code>address</code>, <code>resemble</code></td>\n      <td><code>V + O</code> (cấm <code>with/to</code>)</td>\n      <td><span class=\"lp-ex\">Please contact our warranty desk if any component is missing.</span></td>\n    </tr>\n    <tr>\n      <td><strong><code>Vi</code> cấm Bị động</strong></td>\n      <td><code>occur</code>, <code>happen</code>, <code>arrive</code>, <code>expire</code>, <code>emerge</code>, <code>last</code></td>\n      <td><code>S + Vi</code> (không chia <code>be + V3</code>)</td>\n      <td><span class=\"lp-ex\">Your annual software license expires on December thirty-first.</span></td>\n    </tr>\n    <tr>\n      <td><strong><code>Vi</code> + Giới từ (1)</strong></td>\n      <td><code>comply with</code>, <code>specialize in</code>, <code>participate in</code></td>\n      <td><code>S + Vi + Prep + N</code></td>\n      <td><span class=\"lp-ex\">Our legal team specializes in international patent law.</span></td>\n    </tr>\n    <tr>\n      <td><strong><code>Vi</code> + Giới từ (2)</strong></td>\n      <td><code>respond to</code>, <code>apologize for</code>, <code>collaborate with</code></td>\n      <td><code>S + Vi + Prep + N</code></td>\n      <td><span class=\"lp-ex\">Marketing will collaborate with design on the holiday brochure.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Bẫy biến hình Danh từ vs Động từ</h3>\n<ul>\n  <li>Khi làm Động từ (<code>Vt</code>), không có giới từ; nhưng khi đổi sang Danh từ, <strong>bắt buộc có giới từ</strong>! Ví dụ: <span class=\"lp-ex\">We discussed the budget.</span> nhưng <span class=\"lp-ex\">We held a discussion about the budget.</span>; <span class=\"lp-ex\">Contact our office.</span> nhưng <span class=\"lp-ex\">Make contact with our office.</span></li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Thông báo &amp; Hợp đồng (Part 5–6–7)</h2>\n<ul>\n  <li><strong>Trong Email CSKH &amp; Phản hồi kỹ thuật (Part 6):</strong> Khi thấy giới từ <code>to</code> hoặc <code>with</code> ngay sau chỗ trống, hãy loại ngay ngoại động từ <code>contact</code> và chọn các nội động từ cặp đôi như <code>respond to</code>, <code>reply to</code> hoặc <code>comply with</code>: <span class=\"lp-ex\">A senior specialist will respond to your technical inquiry before noon.</span></li>\n  <li><strong>Trong Thông báo sự cố &amp; Lịch trình (Part 6–7):</strong> Sự cố tự phát sinh hoặc thời hạn hết hiệu lực luôn dùng nội động từ ở dạng chủ động để diễn tả sự việc tự diễn ra: <span class=\"lp-ex\">Unexpected delays occurred at the central sorting hub due to heavy snow.</span></li>\n  <li><strong>Trong Hợp đồng pháp lý &amp; Thỏa thuận đối tác:</strong> Phân định rõ ràng nghĩa vụ hai bên qua việc có hay không có giới từ theo sau động từ: <span class=\"lp-ex\">All contracted vendors must comply with local labor standards and sign the updated quality agreement.</span></li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS về Ngoại &amp; Nội động từ</h2>\n\n<blockquote>\n  <strong>Bẫy 1 — Thấy <code>with / about / to</code> sau chỗ trống, vội chọn Ngoại động từ quen miệng</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">If your parcel fails to arrive by Friday, please _____ with our customer relations desk immediately.</span>\n  (A) contact &nbsp;|&nbsp; (B) communicate &nbsp;|&nbsp; (C) reach &nbsp;|&nbsp; (D) inform<br>\n  <strong>Mổ xẻ:</strong> Thí sinh dịch \"liên hệ với\" rất dễ khoanh nhầm (A) <code>contact</code>! Nhưng ngay sau chỗ trống có giới từ <code>with</code>: cả <code>contact</code>, <code>reach</code> và <code>inform</code> đều là ngoại động từ đi thẳng với tân ngữ chỉ người, không kèm <code>with</code>. Chỉ có nội động từ <code>communicate with</code> khớp khung giới từ này: <span class=\"lp-ex\">Please communicate with our customer relations desk immediately.</span> Chọn <strong>(B) communicate</strong>.\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Chia Thể bị động cho Nội động từ (<code>occur / happen / arrive / expire</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">According to the logistics report, the shipment delay _____ because of severe fog at the port.</span>\n  (A) was occurred &nbsp;|&nbsp; (B) occurred &nbsp;|&nbsp; (C) occurring &nbsp;|&nbsp; (D) occurrence<br>\n  <strong>Mổ xẻ:</strong> Nhiều người nghĩ \"sự chậm trễ BỊ xảy ra bởi sương mù\" nên chọn (A) <code>was occurred</code>. Nhưng <code>occur</code> là nội động từ nên tuyệt đối không có thể bị động! Chọn quá khứ đơn chủ động <strong>(B) occurred</strong>: <span class=\"lp-ex\">The shipment delay occurred because of severe fog at the port.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Nhầm <code>rise</code> (Nội động từ) và <code>raise</code> (Ngoại động từ)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">To offset higher shipping fees, Apex Retailers plans to _____ the retail price of its leather goods next month.</span>\n  (A) rise &nbsp;|&nbsp; (B) arise &nbsp;|&nbsp; (C) raise &nbsp;|&nbsp; (D) risen<br>\n  <strong>Mổ xẻ:</strong> Phía sau có Tân ngữ trực tiếp <code>the retail price</code> nên bắt buộc chọn ngoại động từ <strong>(C) raise</strong>: <span class=\"lp-ex\">Apex Retailers plans to raise the retail price next month.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Quên <code>attend</code> đi thẳng với tên sự kiện (không có giới từ)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Every regional branch manager is expected to _____ the quarterly budget summit in Chicago next Tuesday.</span>\n  (A) participate &nbsp;|&nbsp; (B) attend &nbsp;|&nbsp; (C) arrive &nbsp;|&nbsp; (D) listen<br>\n  <strong>Mổ xẻ:</strong> Sau chỗ trống là tân ngữ <code>the quarterly budget summit</code> đứng thẳng không giới từ. Loại <code>participate (in)</code>, <code>arrive (at/in)</code>, <code>listen (to)</code>; chọn <strong>(B) attend</strong>: <span class=\"lp-ex\">Every branch manager is expected to attend the quarterly budget summit.</span>\n</blockquote>\n\n<h2>5. Bảng 12 Cụm Động từ Ngoại – Nội chuẩn ETS</h2>\n<p>Thuộc lòng 12 khung động từ có hoặc không có giới từ sau để đạt tốc độ phản xạ 5 giây/câu:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Loại</th>\n      <th>Cụm chuẩn ETS</th>\n      <th>Nghĩa thương mại</th>\n      <th>Ví dụ ngữ cảnh thực tế</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><code>Vt</code></td>\n      <td><code>discuss the proposal</code></td>\n      <td>thảo luận bản đề xuất</td>\n      <td><span class=\"lp-ex\">Directors will discuss the expansion proposal on Wednesday morning.</span></td>\n    </tr>\n    <tr>\n      <td><code>Vt</code></td>\n      <td><code>attend the workshop</code></td>\n      <td>tham dự hội thảo</td>\n      <td><span class=\"lp-ex\">All newly hired analysts attended the data security workshop.</span></td>\n    </tr>\n    <tr>\n      <td><code>Vt</code></td>\n      <td><code>mention the deadline</code></td>\n      <td>đề cập hạn chót</td>\n      <td><span class=\"lp-ex\">The memo clearly mentioned the submission deadline on page two.</span></td>\n    </tr>\n    <tr>\n      <td><code>Vt</code></td>\n      <td><code>raise capital</code></td>\n      <td>huy động vốn</td>\n      <td><span class=\"lp-ex\">The startup raised significant capital for factory automation.</span></td>\n    </tr>\n    <tr>\n      <td><code>Vt</code></td>\n      <td><code>address the issue</code></td>\n      <td>giải quyết vấn đề</td>\n      <td><span class=\"lp-ex\">Engineering promptly addressed the software compatibility issue.</span></td>\n    </tr>\n    <tr>\n      <td><code>Vi + with</code></td>\n      <td><code>comply with guidelines</code></td>\n      <td>tuân thủ hướng dẫn</td>\n      <td><span class=\"lp-ex\">Every vendor must comply with our updated packaging guidelines.</span></td>\n    </tr>\n    <tr>\n      <td><code>Vi + to</code></td>\n      <td><code>respond to inquiries</code></td>\n      <td>phản hồi thắc mắc</td>\n      <td><span class=\"lp-ex\">Support agents respond to customer inquiries within two business hours.</span></td>\n    </tr>\n    <tr>\n      <td><code>Vi + in</code></td>\n      <td><code>participate in a survey</code></td>\n      <td>tham gia khảo sát</td>\n      <td><span class=\"lp-ex\">Over eighty percent of employees participated in the annual survey.</span></td>\n    </tr>\n    <tr>\n      <td><code>Vi + in</code></td>\n      <td><code>specialize in logistics</code></td>\n      <td>chuyên về hậu cần</td>\n      <td><span class=\"lp-ex\">Our partner agency specializes in cold-chain medical logistics.</span></td>\n    </tr>\n    <tr>\n      <td><code>Vi</code></td>\n      <td><code>rise steadily</code></td>\n      <td>tăng lên đều đặn</td>\n      <td><span class=\"lp-ex\">Demand for electric delivery vans has risen steadily since January.</span></td>\n    </tr>\n    <tr>\n      <td><code>Vi</code></td>\n      <td><code>emerge as a leader</code></td>\n      <td>nổi lên dẫn đầu</td>\n      <td><span class=\"lp-ex\">Veridian Energy emerged as a leader in commercial solar panels.</span></td>\n    </tr>\n    <tr>\n      <td><code>Vt</code></td>\n      <td><code>reach an agreement</code></td>\n      <td>đạt tới thỏa thuận</td>\n      <td><span class=\"lp-ex\">Both negotiating teams reached a mutually beneficial agreement today.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người Việt với Ngoại &amp; Nội động từ</h2>\n<p>Kiểm tra ngay 5 thói quen dịch từng chữ tiếng Việt hay gây mất điểm oan dưới đây:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai thường gặp</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ We should discuss about the marketing budget tomorrow.</del></td>\n      <td><span class=\"lp-ex\">We should discuss the marketing budget tomorrow.</span></td>\n      <td><code>Discuss</code> là <code>Vt</code>, đi thẳng vào tân ngữ không cần <code>about</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Please contact with Mr. Tan regarding the lease renewal.</del></td>\n      <td><span class=\"lp-ex\">Please contact Mr. Tan regarding the lease renewal.</span></td>\n      <td><code>Contact</code> (động từ) đi thẳng với người, không thêm <code>with</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ A technical error was happened during the live broadcast.</del></td>\n      <td><span class=\"lp-ex\">A technical error happened during the live broadcast.</span></td>\n      <td><code>Happen</code> và <code>occur</code> là <code>Vi</code>, cấm chia thể bị động.</td>\n    </tr>\n    <tr>\n      <td><del>❌ The logistics firm rose its delivery rates by five percent.</del></td>\n      <td><span class=\"lp-ex\">The logistics firm raised its delivery rates by five percent.</span></td>\n      <td>Có tân ngữ <code>its delivery rates</code> phải dùng <code>Vt</code> là <code>raised</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ All interns must attend to the safety briefing at nine.</del></td>\n      <td><span class=\"lp-ex\">All interns must attend the safety briefing at nine.</span></td>\n      <td>Tham dự sự kiện dùng <code>attend + O</code>; <code>attend to</code> nghĩa là chăm lo/xử lý.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<ol>\n  <li><strong>Bước 1 — Soi thành phần sau chỗ trống:</strong> Có Tân ngữ trực tiếp → <strong><code>Vt</code> chủ động</strong>; không có Tân ngữ (là giới từ/trạng từ) → <strong><code>Vi</code></strong> hoặc <strong>Bị động</strong>.</li>\n  <li><strong>Bước 2 — Kiểm tra giới từ cố định:</strong> Thấy <code>with</code>, <code>to</code>, <code>in</code> → chọn đúng nội động từ cặp đôi (<code>comply with</code>, <code>respond to</code>, <code>specialize in</code>).</li>\n  <li><strong>Bước 3 — Rà bẫy bị động giả:</strong> Gạch bỏ ngay đáp án chia bị động cho <code>occur</code>, <code>happen</code>, <code>arrive</code>, <code>rise</code>, <code>expire</code>, <code>remain</code>.</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">During Thursday's strategy call, the regional directors will _____ the upcoming store openings in Vietnam.</span>\n  (A) talk &nbsp;|&nbsp; (B) discuss &nbsp;|&nbsp; (C) speak &nbsp;|&nbsp; (D) converse<br>\n  <em>Đáp án:</em> <strong>(B) discuss</strong> — Sau chỗ trống là tân ngữ trực tiếp không có <code>about</code>. Câu chuẩn: <span class=\"lp-ex\">The regional directors will discuss the upcoming store openings in Vietnam.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">Shipping delays frequently _____ during the holiday season due to heightened customs inspections.</span>\n  (A) are happened &nbsp;|&nbsp; (B) are occurred &nbsp;|&nbsp; (C) arise &nbsp;|&nbsp; (D) raising<br>\n  <em>Đáp án:</em> <strong>(C) arise</strong> — <code>Happen/occur</code> là <code>Vi</code> cấm bị động; chọn động từ chủ động số nhiều <code>arise</code>. Câu chuẩn: <span class=\"lp-ex\">Shipping delays frequently arise during the holiday season.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">All laboratory staff must _____ in the annual fire drill scheduled for next Wednesday morning.</span>\n  (A) attend &nbsp;|&nbsp; (B) join &nbsp;|&nbsp; (C) participate &nbsp;|&nbsp; (D) enter<br>\n  <em>Đáp án:</em> <strong>(C) participate</strong> — Giới từ <code>in</code> phía sau khóa chặt <code>participate in</code>. Câu chuẩn: <span class=\"lp-ex\">All laboratory staff must participate in the annual fire drill next Wednesday.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">Utility expenses at the main manufacturing plant have _____ by twelve percent since last winter.</span>\n  (A) raised &nbsp;|&nbsp; (B) risen &nbsp;|&nbsp; (C) arose &nbsp;|&nbsp; (D) raising<br>\n  <em>Đáp án:</em> <strong>(B) risen</strong> — Không có tân ngữ sau chỗ trống nên dùng V3 nội động từ <code>risen</code>. Câu chuẩn: <span class=\"lp-ex\">Utility expenses at the plant have risen by twelve percent since last winter.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">The procurement team is actively searching for a contractor who _____ in eco-friendly packaging materials.</span>\n  (A) produces &nbsp;|&nbsp; (B) specializes &nbsp;|&nbsp; (C) supplies &nbsp;|&nbsp; (D) manufactures<br>\n  <em>Đáp án:</em> <strong>(B) specializes</strong> — Giới từ <code>in</code> phía sau chọn <code>specializes in</code>. Câu chuẩn: <span class=\"lp-ex\">We are searching for a contractor who specializes in eco-friendly packaging.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. Ngoại động từ (Transitive Verbs) hay bị gài bẫy giới từ",
        "bullets": [
          "Ngoại động từ đi THẲNG với tân ngữ, TUYỆT ĐỐI không chèn giới từ giữa động từ và tân ngữ.",
          "Nhóm bẫy kinh điển ETS: discuss + N (KHÔNG discuss about), attend + N (KHÔNG attend to/at sự kiện), mention + N (KHÔNG mention about), reach + N (KHÔNG reach to), contact + N (KHÔNG contact with), approach + N, enter + N."
        ]
      },
      {
        "heading": "2. Nội động từ (Intransitive Verbs) quan trọng trong TOEIC",
        "bullets": [
          "Nội động từ tự đứng cuối mệnh đề hoặc đi kèm giới từ (arrive at/in, comply with, respond to, apologize for, collaborate with, specialize in, participate in).",
          "Lưu ý cực quan trọng: Nội động từ KHÔNG BAO GIỜ chia ở thể bị động (happen, occur, arrive, rise, exist, consist of, remain, last).",
          "Cặp dễ nhầm: rise (nội động từ: tự tăng) vs raise (ngoại động từ: tăng cái gì); lie (nằm) vs lay (đặt để cái gì)."
        ]
      }
    ],
    "examples": [
      {
        "en": "The management team will <b>discuss</b> the expansion budget during Friday's meeting.",
        "vi": "Ban lãnh đạo sẽ thảo luận về ngân sách mở rộng trong cuộc họp thứ Sáu.",
        "note": "Discuss là ngoại động từ, đi thẳng với the expansion budget (không có about)."
      },
      {
        "en": "All third-party suppliers must <b>comply</b> with our environmental quality standards.",
        "vi": "Mọi nhà cung cấp bên thứ ba phải tuân thủ các tiêu chuẩn chất lượng môi trường của chúng tôi.",
        "note": "Comply là nội động từ, bắt buộc đi với giới từ with trước danh từ."
      },
      {
        "en": "Raw material costs <b>rose</b> sharply in the second half of the year.",
        "vi": "Chi phí nguyên vật liệu đã tăng mạnh trong nửa cuối năm.",
        "note": "Rose (quá khứ của rise) là nội động từ nên theo sau là trạng từ sharply, không có tân ngữ."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Please contact with our customer support desk if your shipment is delayed.",
        "right": "Please <b>contact</b> our customer support desk if your shipment is delayed.",
        "exp": "Contact là ngoại động từ khi làm động từ chính nên đi trực tiếp với tân ngữ, không dùng with."
      },
      {
        "wrong": "The scheduled power outage was occurred around midnight.",
        "right": "The scheduled power outage <b>occurred</b> around midnight.",
        "exp": "Occur (xảy ra) là nội động từ nên không bao giờ dùng ở dạng bị động was occurred."
      }
    ],
    "quiz": [
      {
        "q": "Board members met yesterday to _____ the proposed merger in detail.",
        "qVi": "Các thành viên hội đồng quản trị đã họp hôm qua để _____ chi tiết về thương vụ sáp nhập được đề xuất.",
        "opts": [
          "discussed",
          "discuss about",
          "discussion",
          "discuss"
        ],
        "optsVi": [
          "đã thảo luận (V quá khứ)",
          "thảo luận về (V + giới từ about)",
          "cuộc thảo luận (N)",
          "thảo luận (V nguyên mẫu)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (discuss). Sau to chỉ mục đích cần động từ nguyên mẫu, và discuss là ngoại động từ đi thẳng với tân ngữ the proposed merger. Loại B (thừa giới từ about), C (danh từ) và A (quá khứ)."
      },
      {
        "q": "The regional warehouse plans to _____ its storage capacity by twenty percent next year.",
        "qVi": "Kho khu vực dự kiến sẽ _____ công suất lưu trữ thêm hai mươi phần trăm vào năm tới.",
        "opts": [
          "rise",
          "raise",
          "arise",
          "risen"
        ],
        "optsVi": [
          "tăng lên (Nội ĐT - tự tăng)",
          "nâng cao / tăng cường (Ngoại ĐT + O)",
          "phát sinh (Nội ĐT)",
          "đã tăng (V3)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (raise). Phía sau chỗ trống có tân ngữ its storage capacity nên bắt buộc chọn ngoại động từ raise (nâng cao/tăng cái gì). Loại A (rise - nội động từ), C (arise - phát sinh, nội động từ) và D (V3)."
      },
      {
        "q": "Over 150 industry leaders _____ the international renewable energy conference in Seoul.",
        "qVi": "Hơn 150 nhà lãnh đạo ngành đã _____ hội nghị quốc tế về năng lượng tái tạo tại Seoul.",
        "opts": [
          "participated",
          "attended to",
          "attended",
          "arrived"
        ],
        "optsVi": [
          "đã tham gia (Nội ĐT)",
          "đã chú ý đến / chăm sóc (V + to)",
          "đã tham dự (Ngoại ĐT)",
          "đã đến nơi (Nội ĐT)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (attended). Attend là ngoại động từ đi thẳng với tên sự kiện (the conference). Loại B (thừa to), A (participate cần giới từ in) và D (arrive cần giới từ at/in)."
      },
      {
        "q": "An unexpected technical glitch _____ shortly after the new billing portal went live.",
        "qVi": "Một trục trặc kỹ thuật bất ngờ đã _____ ngay sau khi cổng thanh toán mới đi vào hoạt động.",
        "opts": [
          "occurred",
          "was occurred",
          "occurring",
          "occurrence"
        ],
        "optsVi": [
          "xảy ra (QKĐ chủ động)",
          "được xảy ra (QKĐ bị động)",
          "đang xảy ra (V-ing)",
          "sự việc xảy ra (N)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (occurred). Occur là nội động từ nên không chia thể bị động, chỉ dùng dạng chủ động quá khứ đơn occurred. Loại B (sai bị động với nội động từ), C (V-ing thiếu trợ động từ) và D (danh từ)."
      },
      {
        "q": "All contracted vendors are expected to _____ with the revised packaging guidelines.",
        "qVi": "Tất cả nhà cung cấp đã ký hợp đồng được kỳ vọng phải _____ theo các hướng dẫn đóng gói sửa đổi.",
        "opts": [
          "follow",
          "obey",
          "meet",
          "comply"
        ],
        "optsVi": [
          "làm theo (Ngoại ĐT)",
          "tuân lệnh (Ngoại ĐT)",
          "đáp ứng (Ngoại ĐT)",
          "tuân thủ (Nội ĐT)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (comply). Ngay sau chỗ trống có giới từ with -> chỉ có nội động từ comply đi theo cụm comply with (tuân thủ). Loại A, B, C vì follow/obey/meet đều là ngoại động từ đi thẳng với tân ngữ."
      },
      {
        "q": "The customer service team usually _____ to urgent warranty inquiries within two hours.",
        "qVi": "Đội ngũ dịch vụ khách hàng thường _____ các yêu cầu bảo hành khẩn cấp trong vòng hai giờ.",
        "opts": [
          "answers",
          "responds",
          "addresses",
          "resolves"
        ],
        "optsVi": [
          "trả lời (Ngoại ĐT)",
          "phản hồi (Nội ĐT)",
          "giải quyết / đề cập (Ngoại ĐT)",
          "xử lý ổn thỏa (Ngoại ĐT)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (responds). Ngay sau chỗ trống có giới từ to -> chọn nội động từ respond to (phản hồi). Loại A, C, D vì answer/address/resolve là ngoại động từ không đi với to."
      }
    ]
  },
  {
    "id": "tg_05",
    "order": 5,
    "level": 1,
    "unitTitle": "Chặng 1 • Lấy gốc Từ loại & 6 Thì cơ bản (0–350)",
    "category": "Từ loại",
    "partTag": "Part 5",
    "title": "Tính từ: Vị trí, Động từ nối & Hậu tố nhận diện",
    "speedTip": "Mẹo 5 giây: Thấy [a/an/the + _____ + Danh từ] hoặc [be / become / remain / seem / make + O + _____] thì ưu tiên chọn ngay Tính từ.",
    "formula": "Det + (Adv) + Adj + N  |  S + Linking Verb + Adj  |  make/keep/find + O + Adj",
    "summary": "Tính từ bổ nghĩa cho danh từ và mô tả trạng thái chủ ngữ/tân ngữ. Nhận diện đúng vị trí và thuộc bộ hậu tố tính từ giúp bạn ăn trọn điểm Part 5 chỉ trong vài giây.",
    "lectureHtml": "<h2>1. Bản chất &amp; Phản xạ 5 giây: Tính từ trong phòng thi ETS</h2>\n<p>Câu hỏi về <strong>Tính từ (Adjective)</strong> là mỏ điểm Part 5 nhưng chứa hai bẫy tinh vi của ETS: <strong>tính từ đuôi <code>-ly</code></strong> (<code>timely</code>, <code>costly</code>, <code>friendly</code> — dễ bị gạch oan vì tưởng Trạng từ) và <strong>Động từ nối / Mẫu câu 5</strong> (<code>remain</code>, <code>prove</code>, <code>keep</code>, <code>make</code>, <code>find</code> bắt buộc đi với Tính từ chứ không phải Trạng từ).</p>\n<p>Phản xạ 5 giây: Chốt ngay chỗ trống là <strong>Tính từ</strong> khi nó đứng <strong>trước Danh từ</strong> (<code>Det + _____ + N</code>), đứng <strong>sau Động từ nối</strong> (<code>be/become/remain/seem/prove + _____</code>), hoặc đứng <strong>sau Tân ngữ Mẫu 5</strong> (<code>make/keep/find/consider + O + _____</code>).</p>\n\n<h3>3 dấu hiệu nhìn phát chốt ngay Tính từ</h3>\n<ul>\n  <li><strong>Khung Cụm Danh từ:</strong> <code>Det + (Adv) + [Adj] + N</code>. Ví dụ: <span class=\"lp-ex\">The agency proposed a highly innovative marketing strategy.</span></li>\n  <li><strong>Khung Động từ nối:</strong> Theo sau <code>be</code>, <code>become</code>, <code>remain</code>, <code>stay</code>, <code>seem</code>, <code>appear</code>, <code>prove</code>, <code>look</code>. Ví dụ: <span class=\"lp-ex\">The revised assembly process proved remarkably efficient.</span></li>\n  <li><strong>Khung Mẫu câu 5:</strong> <code>make/keep/find/consider + O + Adj</code>. Ví dụ: <span class=\"lp-ex\">Automated alerts keep warehouse supervisors informed about stock levels.</span></li>\n</ul>\n\n<h3>Mẹo Nghe &amp; Phát âm hậu tố Tính từ và cặp từ dễ nhầm</h3>\n<ul>\n  <li>Hậu tố <code>-ive</code> luôn đọc ngắn <span class=\"lp-ipa\">/-ɪv/</span>: <span class=\"lp-ex\">competitive</span> <span class=\"lp-ipa\">/kəmˈpetətɪv/</span>, <span class=\"lp-ex\">productive</span> <span class=\"lp-ipa\">/prəˈdʌktɪv/</span>.</li>\n  <li><code>-able / -ible</code> đọc nhẹ <span class=\"lp-ipa\">/-əbl/</span> (<span class=\"lp-ex\">reliable</span> <span class=\"lp-ipa\">/rɪˈlaɪəbl/</span>); <code>-ous</code> đọc <span class=\"lp-ipa\">/-əs/</span> (<span class=\"lp-ex\">generous</span> <span class=\"lp-ipa\">/ˈdʒenərəs/</span>).</li>\n  <li>Phân biệt cặp nghe đọc: <span class=\"lp-ex\">economic</span> <span class=\"lp-ipa\">/ˌiːkəˈnɑːmɪk/</span> (kinh tế) vs <span class=\"lp-ex\">economical</span> <span class=\"lp-ipa\">/ˌiːkəˈnɑːmɪkl/</span> (tiết kiệm); <span class=\"lp-ex\">timely</span> <span class=\"lp-ipa\">/ˈtaɪmli/</span> (kịp thời).</li>\n</ul>\n\n<h2>2. Công thức vị trí, Hậu tố &amp; Bảng cặp Tính từ bẫy nghĩa ETS</h2>\n<p>Đối chiếu bảng tổng hợp vị trí, bộ hậu tố đặc trưng và các cặp tính từ dễ nhầm nghĩa nhất trong bài thi TOEIC:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Nhóm kiến thức</th>\n      <th>Công thức / Cặp từ</th>\n      <th>Quy tắc ghi nhớ</th>\n      <th>Ví dụ công sở chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><strong>Trước Danh từ</strong></td>\n      <td><code>Det + (Adv) + Adj + N</code></td>\n      <td>Bổ nghĩa trực tiếp cho danh từ phía sau</td>\n      <td><span class=\"lp-ex\">We partnered with a reliable logistics provider in Singapore.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Sau Động từ nối</strong></td>\n      <td><code>V-linking + Adj</code></td>\n      <td>Sau <code>be</code>, <code>remain</code>, <code>become</code>, <code>seem</code>, <code>prove</code></td>\n      <td><span class=\"lp-ex\">Operating costs remained unusually low during the winter quarter.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Mẫu câu 5</strong></td>\n      <td><code>make/keep/find + O + Adj</code></td>\n      <td>Mô tả trạng thái của Tân ngữ <code>O</code></td>\n      <td><span class=\"lp-ex\">The audit team considered the vendor's price quote reasonable.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Hậu tố chuẩn</strong></td>\n      <td><code>-ive</code>, <code>-able</code>, <code>-al</code>, <code>-ous</code>, <code>-ful</code>, <code>-ic</code>, <code>-ent</code></td>\n      <td><code>eligible</code>, <code>confidential</code>, <code>beneficial</code>, <code>convenient</code></td>\n      <td><span class=\"lp-ex\">Full-time staff are eligible for paid parental leave benefits.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Tính từ đuôi <code>-ly</code></strong></td>\n      <td><code>timely</code>, <code>costly</code>, <code>friendly</code>, <code>likely</code>, <code>monthly</code></td>\n      <td>Cấu tạo <code>N + -ly → Adj</code> (KHÔNG phải Trạng từ!)</td>\n      <td><span class=\"lp-ex\">Replacing the entire fleet proved far more costly than repairing it.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Cặp bẫy (1)</strong></td>\n      <td><code>economic</code> vs <code>economical</code></td>\n      <td>thuộc nền kinh tế vs tiết kiệm chi phí</td>\n      <td><span class=\"lp-ex\">Hybrid delivery vans are more economical to run on city routes.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Cặp bẫy (2)</strong></td>\n      <td><code>considerable</code> vs <code>considerate</code></td>\n      <td>đáng kể (lượng lớn) vs chu đáo (tính cách)</td>\n      <td><span class=\"lp-ex\">The new billing system saved our clerks considerable time.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Phân biệt Tính từ <code>-ing</code> (Bản chất) vs <code>-ed</code> (Cảm xúc / Đã xử lý)</h3>\n<ul>\n  <li><strong>Đuôi <code>-ing</code>:</strong> Chỉ tính chất tự thân sự vật (<span class=\"lp-ex\">The startup reported promising sales figures in its first quarter.</span>).</li>\n  <li><strong>Đuôi <code>-ed</code>:</strong> Chỉ cảm xúc người hoặc trạng thái văn bản đã xử lý (<span class=\"lp-ex\">Please review the attached invoice before submitting your approval.</span>).</li>\n  <li><strong><code>Reliable</code> vs <code>Reliant</code>:</strong> <span class=\"lp-ex\">Our clients expect reliable delivery schedules.</span> (đáng tin cậy) vs <span class=\"lp-ex\">The plant is heavily reliant on imported steel.</span> (phụ thuộc vào).</li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Thông báo &amp; Hợp đồng (Part 5–6–7)</h2>\n<ul>\n  <li><strong>Trong Email xác nhận &amp; Ưu đãi khách hàng (Part 6):</strong> Các tính từ kèm giới từ cố định như <code>eligible for</code> (đủ điều kiện), <code>responsible for</code> (chịu trách nhiệm), <code>familiar with</code> (thành thạo) giúp bạn chọn nhanh từ khóa: <span class=\"lp-ex\">All registered subscribers are eligible for a twenty-percent renewal discount.</span></li>\n  <li><strong>Trong Thông báo an toàn &amp; Quy định nội bộ (Memo):</strong> Cấu trúc <code>remain / keep + Adj</code> dùng để nhấn mạnh yêu cầu tuân thủ liên tục: <span class=\"lp-ex\">Please keep all emergency exits clear and accessible throughout the workday.</span></li>\n  <li><strong>Trong Báo cáo tài chính &amp; Đánh giá dự án (Part 7):</strong> Các tính từ chỉ mức độ (<code>substantial</code>, <code>considerable</code>, <code>modest</code>, <code>unprecedented</code>) giúp bạn nhận diện nhanh xu hướng tăng giảm số liệu: <span class=\"lp-ex\">Analysts noted a substantial increase in renewable energy investments last year.</span></li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS về Tính từ</h2>\n\n<blockquote>\n  <strong>Bẫy 1 — Thấy <code>remain / prove / stay</code> liền chọn Trạng từ đuôi <code>-ly</code></strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Despite rising raw material prices, the appliance division stayed _____ throughout the fiscal year.</span>\n  (A) profit &nbsp;|&nbsp; (B) profitability &nbsp;|&nbsp; (C) profitably &nbsp;|&nbsp; (D) profitable<br>\n  <strong>Mổ xẻ:</strong> <code>Stay</code> là Động từ nối nên phải đi với <strong>Tính từ bổ ngữ</strong> miêu tả cho <code>the appliance division</code>. Câu chuẩn: <span class=\"lp-ex\">The appliance division stayed profitable throughout the fiscal year.</span> Chọn <strong>(D) profitable</strong>.\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Loại oan Tính từ đuôi <code>-ly</code> (<code>timely</code>, <code>costly</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The project coordinator thanked all external suppliers for their _____ delivery of the replacement valves.</span>\n  (A) time &nbsp;|&nbsp; (B) timely &nbsp;|&nbsp; (C) timeliness &nbsp;|&nbsp; (D) timed<br>\n  <strong>Mổ xẻ:</strong> Trước danh từ <code>delivery</code> cần tính từ nghĩa \"kịp thời\". <code>Timely</code> tuy có đuôi <code>-ly</code> nhưng là Tính từ chuẩn! Câu chuẩn: <span class=\"lp-ex\">The coordinator thanked suppliers for their timely delivery of replacement valves.</span> Chọn <strong>(B) timely</strong>.\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Nhầm giữa Tính từ và Danh từ trước Danh từ chính</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Before signing the lease, Ms. Carter requested a _____ review of the building's electrical wiring.</span>\n  (A) complete &nbsp;|&nbsp; (B) completely &nbsp;|&nbsp; (C) completion &nbsp;|&nbsp; (D) completeness<br>\n  <strong>Mổ xẻ:</strong> Trong cụm <code>a _____ review</code>, <code>review</code> đã là danh từ chính nên cần Tính từ bổ nghĩa <strong>(A) complete</strong>: <span class=\"lp-ex\">Ms. Carter requested a complete review of the building's electrical wiring.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Bẫy cặp nghĩa <code>economic</code> vs <code>economical</code></strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Switching to LED warehouse lighting proved to be a highly _____ decision that lowered utility bills by thirty percent.</span>\n  (A) economic &nbsp;|&nbsp; (B) economical &nbsp;|&nbsp; (C) economy &nbsp;|&nbsp; (D) economically<br>\n  <strong>Mổ xẻ:</strong> Ngữ cảnh giảm tiền điện đòi hỏi nghĩa \"tiết kiệm chi phí\" → chọn <strong>(B) economical</strong>: <span class=\"lp-ex\">Switching to LED warehouse lighting proved to be a highly economical decision.</span>\n</blockquote>\n\n<h2>5. Bảng 12 Cụm Tính từ chuẩn ETS</h2>\n<p>Ghi nhớ 12 cụm tính từ vàng sau để tăng tốc độ làm bài cả Part 5 lẫn Part 6:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Mẫu kết hợp</th>\n      <th>Cụm chuẩn ETS</th>\n      <th>Nghĩa thương mại</th>\n      <th>Ví dụ ngữ cảnh thực tế</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><code>Adj + Prep</code></td>\n      <td><code>eligible for</code></td>\n      <td>đủ điều kiện nhận</td>\n      <td><span class=\"lp-ex\">Temporary contractors are not eligible for annual performance bonuses.</span></td>\n    </tr>\n    <tr>\n      <td><code>Adj + Prep</code></td>\n      <td><code>responsible for</code></td>\n      <td>chịu trách nhiệm về</td>\n      <td><span class=\"lp-ex\">The operations team is responsible for daily fleet maintenance.</span></td>\n    </tr>\n    <tr>\n      <td><code>Adj + Prep</code></td>\n      <td><code>familiar with</code></td>\n      <td>quen thuộc / thành thạo</td>\n      <td><span class=\"lp-ex\">Applicants should be familiar with enterprise accounting software.</span></td>\n    </tr>\n    <tr>\n      <td><code>Adj + Prep</code></td>\n      <td><code>consistent with</code></td>\n      <td>nhất quán với</td>\n      <td><span class=\"lp-ex\">These quarterly earnings are consistent with our earlier projections.</span></td>\n    </tr>\n    <tr>\n      <td><code>Adj + N</code></td>\n      <td><code>confidential information</code></td>\n      <td>thông tin bảo mật</td>\n      <td><span class=\"lp-ex\">Employees must never share confidential information outside the firm.</span></td>\n    </tr>\n    <tr>\n      <td><code>Adj + N</code></td>\n      <td><code>competitive salary</code></td>\n      <td>mức lương cạnh tranh</td>\n      <td><span class=\"lp-ex\">The startup offers a competitive salary to attract experienced engineers.</span></td>\n    </tr>\n    <tr>\n      <td><code>Adj + N</code></td>\n      <td><code>tentative schedule</code></td>\n      <td>lịch trình dự kiến</td>\n      <td><span class=\"lp-ex\">Please review the tentative schedule for next month's trade exhibition.</span></td>\n    </tr>\n    <tr>\n      <td><code>Adj</code> đuôi <code>-ly</code></td>\n      <td><code>timely manner</code></td>\n      <td>cách thức kịp thời</td>\n      <td><span class=\"lp-ex\">Our technical desk resolves urgent tickets in a timely manner.</span></td>\n    </tr>\n    <tr>\n      <td><code>Adj</code> đuôi <code>-ly</code></td>\n      <td><code>costly mistake</code></td>\n      <td>sai lầm tốn kém</td>\n      <td><span class=\"lp-ex\">Double-checking customs forms helps prevent costly shipping delays.</span></td>\n    </tr>\n    <tr>\n      <td><code>V-linking + Adj</code></td>\n      <td><code>remain valid</code></td>\n      <td>vẫn còn hiệu lực</td>\n      <td><span class=\"lp-ex\">Your complimentary parking pass remains valid until October.</span></td>\n    </tr>\n    <tr>\n      <td><code>Adj + N</code></td>\n      <td><code>mandatory training</code></td>\n      <td>đào tạo bắt buộc</td>\n      <td><span class=\"lp-ex\">All warehouse drivers must complete mandatory safety training annually.</span></td>\n    </tr>\n    <tr>\n      <td><code>Mẫu 5</code></td>\n      <td><code>deem it necessary</code></td>\n      <td>coi điều đó cần thiết</td>\n      <td><span class=\"lp-ex\">Management deemed it necessary to postpone the factory relocation.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người Việt về Tính từ</h2>\n<p>Tránh ngay 5 lỗi phổ biến do dịch sát nghĩa tiếng Việt hoặc nhầm lẫn hậu tố dưới đây:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai thường gặp</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ The new software proved reliably during peak traffic.</del></td>\n      <td><span class=\"lp-ex\">The new software proved reliable during peak traffic.</span></td>\n      <td><code>Prove</code> là động từ nối nên bắt buộc đi với Tính từ <code>reliable</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Our team made the daily reporting workflow smoothly.</del></td>\n      <td><span class=\"lp-ex\">Our team made the daily reporting workflow smooth.</span></td>\n      <td>Mẫu 5 (<code>make + O + Adj</code>) đòi hỏi Tính từ <code>smooth</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Mr. Lee is very interesting in the director position.</del></td>\n      <td><span class=\"lp-ex\">Mr. Lee is very interested in the director position.</span></td>\n      <td>Cảm xúc con người dùng phân từ <code>-ed</code> (<code>interested in</code>).</td>\n    </tr>\n    <tr>\n      <td><del>❌ The consultant submitted a timeliness report on Monday.</del></td>\n      <td><span class=\"lp-ex\">The consultant submitted a timely report on Monday.</span></td>\n      <td>Bổ nghĩa trước danh từ <code>report</code> phải dùng Tính từ <code>timely</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ This diesel generator is very economic on fuel.</del></td>\n      <td><span class=\"lp-ex\">This diesel generator is very economical on fuel.</span></td>\n      <td>Tiết kiệm nhiên liệu là <code>economical</code>, không phải <code>economic</code>.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<ol>\n  <li><strong>Bước 1 — Nhận diện 1 trong 3 vị trí chuẩn:</strong> Trước Danh từ, sau Động từ nối (<code>be</code>, <code>remain</code>, <code>seem</code>, <code>prove</code>), hoặc sau Tân ngữ Mẫu 5 (<code>make</code>, <code>keep</code>, <code>find</code>, <code>consider</code>).</li>\n  <li><strong>Bước 2 — Lọc hậu tố &amp; bẫy <code>-ly</code>:</strong> Tìm đuôi <code>-ive</code>, <code>-able</code>, <code>-al</code>, <code>-ous</code>, <code>-ful</code>, <code>-ic</code>, <code>-ent</code> và nhớ nhóm tính từ <code>timely</code>, <code>costly</code>, <code>likely</code>.</li>\n  <li><strong>Bước 3 — Soi cặp nghĩa bẫy:</strong> Đối chiếu <code>economic / economical</code>, <code>considerable / considerate</code>, <code>V-ing / V-ed</code> trước khi chốt.</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">Because of strict non-disclosure rules, all salary negotiations must remain strictly _____ among executives.</span>\n  (A) confide &nbsp;|&nbsp; (B) confidence &nbsp;|&nbsp; (C) confidential &nbsp;|&nbsp; (D) confidentially<br>\n  <em>Đáp án:</em> <strong>(C) confidential</strong> — Sau động từ nối <code>remain</code> + trạng từ <code>strictly</code> dùng Tính từ <code>confidential</code>. Câu chuẩn: <span class=\"lp-ex\">All salary negotiations must remain strictly confidential among executives.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">The marketing director praised the graphic design team for their _____ attitude during the tight product launch.</span>\n  (A) cooperate &nbsp;|&nbsp; (B) cooperation &nbsp;|&nbsp; (C) cooperative &nbsp;|&nbsp; (D) cooperatively<br>\n  <em>Đáp án:</em> <strong>(C) cooperative</strong> — Giữa <code>their</code> và danh từ <code>attitude</code> cần Tính từ <code>cooperative</code>. Câu chuẩn: <span class=\"lp-ex\">The director praised the team for their cooperative attitude during the launch.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">After testing both prototypes, our quality engineers found the aluminum casing noticeably more _____.</span>\n  (A) durability &nbsp;|&nbsp; (B) durable &nbsp;|&nbsp; (C) durably &nbsp;|&nbsp; (D) endure<br>\n  <em>Đáp án:</em> <strong>(B) durable</strong> — Mẫu 5: <code>found + O + (Adv) + Adj</code> chọn <code>durable</code>. Câu chuẩn: <span class=\"lp-ex\">Our engineers found the aluminum casing noticeably more durable.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">Our hotel provides a _____ shuttle service between the international airport and the convention center.</span>\n  (A) compliment &nbsp;|&nbsp; (B) complimentary &nbsp;|&nbsp; (C) complimentarily &nbsp;|&nbsp; (D) complimented<br>\n  <em>Đáp án:</em> <strong>(B) complimentary</strong> — Trước cụm danh từ <code>shuttle service</code> cần Tính từ <code>complimentary</code> (miễn phí). Câu chuẩn: <span class=\"lp-ex\">Our hotel provides a complimentary shuttle service from the airport.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">Even with heavy seasonal traffic, our online checkout page stayed _____ for ninety-nine percent of users.</span>\n  (A) access &nbsp;|&nbsp; (B) accessibility &nbsp;|&nbsp; (C) accessible &nbsp;|&nbsp; (D) accessibly<br>\n  <em>Đáp án:</em> <strong>(C) accessible</strong> — Sau động từ nối <code>stayed</code> bắt buộc dùng Tính từ <code>accessible</code>. Câu chuẩn: <span class=\"lp-ex\">Our online checkout page stayed accessible for ninety-nine percent of users.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. 3 vị trí cốt lõi của Tính từ trong đề TOEIC",
        "bullets": [
          "Đứng trực tiếp trước Danh từ để bổ nghĩa (a reliable supplier, comprehensive training).",
          "Đứng sau động từ nối (Linking Verbs): be, become, remain, seem, appear, stay, grow, prove, look, feel (The results proved accurate).",
          "Đứng sau Tân ngữ trong cấu trúc Mẫu 5: make / keep / find / consider / render + O + Adj (keep records confidential)."
        ]
      },
      {
        "heading": "2. Hậu tố Tính từ hay gặp & Các cặp tính từ dễ nhầm",
        "bullets": [
          "Hậu tố chuẩn: -ive (productive, competitive), -able/-ible (reliable, accessible), -al (financial, operational), -ous (generous, continuous), -ful (successful), -ic (economic), -ent/-ant (efficient, relevant).",
          "Cẩn thận tính từ đuôi -ly (KHÔNG phải trạng từ): timely (kịp thời), costly (tốn kém), friendly (thân thiện), likely (có khả năng), monthly/quarterly/yearly.",
          "Phân biệt cặp nghĩa: economic (thuộc kinh tế) vs economical (tiết kiệm); considerable (đáng kể) vs considerate (chu đáo); reliable (đáng tin cậy) vs reliant (phụ thuộc)."
        ]
      }
    ],
    "examples": [
      {
        "en": "The firm introduced a <b>competitive</b> salary package to attract senior developers.",
        "vi": "Công ty đã đưa ra gói lương cạnh tranh để thu hút các lập trình viên cao cấp.",
        "note": "Đứng giữa mạo từ a và cụm danh từ salary package -> dùng tính từ competitive."
      },
      {
        "en": "Upgrading the entire server infrastructure proved far more <b>costly</b> than expected.",
        "vi": "Việc nâng cấp toàn bộ hạ tầng máy chủ hóa ra tốn kém hơn nhiều so với dự kiến.",
        "note": "Proved là động từ nối; costly có đuôi -ly nhưng là tính từ (tốn kém)."
      },
      {
        "en": "All client medical records must remain strictly <b>confidential</b> at all times.",
        "vi": "Mọi hồ sơ y tế của khách hàng phải luôn được giữ bảo mật nghiêm ngặt.",
        "note": "Remain + trạng từ (strictly) + tính từ (confidential)."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The newly launched printer is very economic because it uses less ink.",
        "right": "The newly launched printer is very <b>economical</b> because it uses less ink.",
        "exp": "Economical có nghĩa là tiết kiệm chi phí/nhiên liệu; còn economic có nghĩa là thuộc về nền kinh tế."
      },
      {
        "wrong": "Mr. Choi thanked the staff for their timelyly submission of the report.",
        "right": "Mr. Choi thanked the staff for their <b>timely</b> submission of the report.",
        "exp": "Timely vốn đã là tính từ bổ nghĩa cho danh từ submission (nộp đúng lúc/kịp thời)."
      }
    ],
    "quiz": [
      {
        "q": "The logistics firm is seeking a _____ partner to handle overnight freight across Europe.",
        "qVi": "Công ty hậu cần đang tìm kiếm một đối tác _____ để xử lý vận chuyển hàng hóa qua đêm khắp châu Âu.",
        "opts": [
          "rely",
          "reliably",
          "reliable",
          "reliability"
        ],
        "optsVi": [
          "dựa vào / tin cậy (V)",
          "một cách đáng tin cậy (Adv)",
          "đáng tin cậy (Adj)",
          "độ tin cậy (N)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (reliable). Chỗ trống nằm giữa mạo từ a và danh từ partner nên cần một tính từ bổ nghĩa. Loại A (động từ), B (trạng từ) và D (danh từ)."
      },
      {
        "q": "After reviewing the third-quarter figures, the auditors found the expense reports completely _____.",
        "qVi": "Sau khi rà soát số liệu quý ba, các kiểm toán viên nhận thấy báo cáo chi phí hoàn toàn _____.",
        "opts": [
          "accurate",
          "accuracy",
          "accurately",
          "accuracies"
        ],
        "optsVi": [
          "chính xác (Adj)",
          "sự chính xác (N)",
          "một cách chính xác (Adv)",
          "nhiều độ chính xác (N số nhiều)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (accurate). Cấu trúc find + O (the expense reports) + (Adv) + Adj. Trạng từ completely chỉ bổ nghĩa cho tính từ đứng sau nó. Loại B, D (danh từ) và C (trạng từ)."
      },
      {
        "q": "Our new electric delivery vans are far more _____ to operate than older diesel models.",
        "qVi": "Những chiếc xe tải giao hàng chạy điện mới của chúng tôi có chi phí vận hành _____ hơn nhiều so với các mẫu chạy dầu cũ.",
        "opts": [
          "economy",
          "economical",
          "economic",
          "economize"
        ],
        "optsVi": [
          "nền kinh tế (N)",
          "tiết kiệm chi phí (Adj)",
          "thuộc về kinh tế (Adj)",
          "tiết kiệm / cắt giảm chi phí (V)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (economical). Sau more cần tính từ mang nghĩa tiết kiệm chi phí vận hành (economical). Loại C (economic chỉ nghĩa thuộc lĩnh vực kinh tế), A (danh từ) và D (động từ)."
      },
      {
        "q": "Thank you for your _____ response to our inquiry regarding the warehouse lease.",
        "qVi": "Cảm ơn phản hồi _____ của bạn đối với thư hỏi của chúng tôi về hợp đồng thuê kho.",
        "opts": [
          "prompted",
          "promptly",
          "promptness",
          "prompt"
        ],
        "optsVi": [
          "đã thúc đẩy (V quá khứ)",
          "một cách nhanh chóng (Adv)",
          "sự nhanh chóng (N)",
          "nhanh chóng / kịp thời (Adj)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (prompt). Giữa tính từ sở hữu your và danh từ response cần tính từ prompt (nhanh chóng/kịp thời). Loại B (trạng từ), C (danh từ) và A (quá khứ động từ)."
      },
      {
        "q": "The maintenance crew worked overnight to ensure that all assembly lines remained _____.",
        "qVi": "Đội bảo trì đã làm việc xuyên đêm để đảm bảo toàn bộ dây chuyền lắp ráp vẫn _____.",
        "opts": [
          "operational",
          "operation",
          "operationally",
          "operate"
        ],
        "optsVi": [
          "sẵn sàng vận hành (Adj)",
          "sự vận hành (N)",
          "về mặt vận hành (Adv)",
          "vận hành (V)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (operational). Remain là động từ nối đi với tính từ (operational: sẵn sàng vận hành). Loại D (động từ), B (danh từ) và C (trạng từ)."
      },
      {
        "q": "The board made a _____ investment in automated quality-control scanners last spring.",
        "qVi": "Ban giám đốc đã thực hiện một khoản đầu tư _____ vào máy quét kiểm soát chất lượng tự động vào mùa xuân năm ngoái.",
        "opts": [
          "consider",
          "considerate",
          "considerable",
          "considerably"
        ],
        "optsVi": [
          "cân nhắc (V)",
          "chu đáo / ân cần (Adj)",
          "đáng kể / lớn (Adj)",
          "một cách đáng kể (Adv)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (considerable). Trước danh từ investment cần tính từ chỉ mức độ đáng kể (considerable). Loại B (considerate nghĩa là chu đáo - dùng cho người), A (động từ) và D (trạng từ)."
      }
    ]
  },
  {
    "id": "tg_06",
    "order": 6,
    "level": 1,
    "unitTitle": "Chặng 1 • Lấy gốc Từ loại & 6 Thì cơ bản (0–350)",
    "category": "Từ loại",
    "partTag": "Part 5",
    "title": "Trạng từ: 4 vị trí vàng & Bẫy đuôi -ly",
    "speedTip": "Mẹo 5 giây: Nếu bỏ chỗ trống đi mà câu VẪN ĐỦ CẤU TRÚC hoàn chỉnh (S + V + O), hoặc chỗ trống đứng giữa trợ động từ và động từ chính (have _____ finished / is _____ available), chọn ngay Trạng từ.",
    "formula": "Adv + Adj  |  Aux + Adv + V  |  S + V + (O) + Adv  |  Adv, S + V",
    "summary": "Trạng từ bổ nghĩa cho động từ, tính từ, trạng từ khác hoặc cả câu. Ngoài việc nhận diện 4 vị trí vàng, bạn cần thuộc các cặp trạng từ bẫy nghĩa khác nhau như hard vs hardly, late vs lately, close vs closely.",
    "lectureHtml": "<h2>1. Bản chất &amp; Phản xạ 5 giây: Trạng từ trong phòng thi ETS</h2>\n<p><strong>Trạng từ (Adverb)</strong> là mảnh ghép linh hoạt nhất trong TOEIC Part 5 và Part 6. Phản xạ 5 giây tối thượng mang tên <strong>\"Phép thử xóa bỏ\"</strong>: Hãy dùng tay che chỗ trống lại; nếu phần còn lại của câu vẫn đầy đủ Chủ ngữ, Động từ chính và Tân ngữ/Bổ ngữ hoàn chỉnh → chỗ trống đó <strong>95% là Trạng từ</strong>!</p>\n<p>Ngoài vị trí, ETS hay gài hai bẫy nâng cao: (1) <strong>Trạng từ không có đuôi <code>-ly</code></strong> nhưng nghĩa trái ngược bản có <code>-ly</code> (<code>hard</code> vs <code>hardly</code>, <code>late</code> vs <code>lately</code>, <code>near</code> vs <code>nearly</code>, <code>high</code> vs <code>highly</code>), và (2) <strong>Tính từ đuôi <code>-ly</code></strong> như <code>timely</code>, <code>costly</code>, <code>friendly</code>.</p>\n\n<h3>4 vị trí vàng \"nhìn phát khoanh luôn\" của Trạng từ</h3>\n<ul>\n  <li><strong>Kẹp giữa Trợ động từ và Động từ chính:</strong> <code>Aux + [Adv] + V</code>. Ví dụ: <span class=\"lp-ex\">The warehouse team has recently upgraded its barcode scanners.</span></li>\n  <li><strong>Đứng ngay trước Tính từ hoặc Phân từ:</strong> <span class=\"lp-ex\">All conference rooms are completely booked until Friday.</span></li>\n  <li><strong>Đứng đầu câu trước dấu phẩy hoặc cuối mệnh đề:</strong> <span class=\"lp-ex\">Unfortunately, the keynote speaker missed her connecting flight.</span> và <span class=\"lp-ex\">The courier delivered the confidential parcel promptly.</span></li>\n  <li><strong>Đứng ngay trước Con số / Tỷ lệ / Giới từ:</strong> <span class=\"lp-ex\">Approximately forty employees attended the morning safety drill.</span></li>\n</ul>\n\n<h3>Mẹo Nghe (Part 2–3) &amp; Phát âm Trạng từ chuẩn US</h3>\n<ul>\n  <li>Trạng từ gốc <code>-ic</code> thêm <code>-ally</code> thường nuốt âm <span class=\"lp-ipa\">/-ə-/</span> thành <span class=\"lp-ipa\">/-kli/</span>: <span class=\"lp-ex\">typically</span> <span class=\"lp-ipa\">/ˈtɪpɪkli/</span>, <span class=\"lp-ex\">automatically</span> <span class=\"lp-ipa\">/ˌɔːtəˈmætɪkli/</span>, <span class=\"lp-ex\">economically</span> <span class=\"lp-ipa\">/ˌiːkəˈnɑːmɪkli/</span>.</li>\n  <li>Phân biệt khi nghe: <span class=\"lp-ex\">hard</span> <span class=\"lp-ipa\">/hɑːrd/</span> (chăm chỉ) vs <span class=\"lp-ex\">hardly</span> <span class=\"lp-ipa\">/ˈhɑːrdli/</span> (hầu như không — phủ định ngầm!); <span class=\"lp-ex\">nearly</span> <span class=\"lp-ipa\">/ˈnɪrli/</span> (gần như) vs <span class=\"lp-ex\">lately</span> <span class=\"lp-ipa\">/ˈleɪtli/</span> (gần đây).</li>\n</ul>\n\n<h2>2. Công thức 4 vị trí &amp; Bảng cặp Trạng từ bẫy nghĩa kinh điển ETS</h2>\n<p>Bảng tổng hợp sau giúp bạn nắm chắc 4 vị trí vàng của trạng từ và phân biệt tức thì các cặp từ dễ nhầm nghĩa nhất trong đề thi:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Vị trí / Cặp bẫy</th>\n      <th>Công thức / Cặp từ</th>\n      <th>Quy tắc cốt lõi</th>\n      <th>Ví dụ công sở chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><strong>Kẹp Trợ ĐT</strong></td>\n      <td><code>Aux + Adv + V</code></td>\n      <td>Giữa <code>is/has/will/must</code> và V chính</td>\n      <td><span class=\"lp-ex\">All incoming shipments are thoroughly inspected at customs.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Bổ nghĩa Adj</strong></td>\n      <td><code>Adv + Adj (+ N)</code></td>\n      <td>Tăng/giảm mức độ cho Tính từ hoặc Phân từ</td>\n      <td><span class=\"lp-ex\">Ms. Park delivered an exceptionally persuasive budget presentation.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Cuối / Đầu câu</strong></td>\n      <td><code>Adv, S + V</code> / <code>S + V + O + Adv</code></td>\n      <td>Bổ nghĩa động từ hành động hoặc cả câu</td>\n      <td><span class=\"lp-ex\">The IT crew resolved the server outage efficiently yesterday.</span></td>\n    </tr>\n    <tr>\n      <td><strong><code>hard</code> vs <code>hardly</code></strong></td>\n      <td>chăm chỉ vs hầu như không</td>\n      <td><code>hardly</code> mang nghĩa phủ định</td>\n      <td><span class=\"lp-ex\">Because of heavy fog, drivers could hardly see the highway signs.</span></td>\n    </tr>\n    <tr>\n      <td><strong><code>late</code> vs <code>lately</code></strong></td>\n      <td>muộn/trễ vs gần đây</td>\n      <td><code>lately</code> hay đi với Hiện tại hoàn thành</td>\n      <td><span class=\"lp-ex\">Our overseas orders have grown considerably lately.</span></td>\n    </tr>\n    <tr>\n      <td><strong><code>near</code> vs <code>nearly</code></strong></td>\n      <td>gần vị trí vs gần như/xấp xỉ</td>\n      <td><code>nearly</code> đứng trước số liệu / phần trăm</td>\n      <td><span class=\"lp-ex\">Nearly ninety percent of customers renewed their annual plans.</span></td>\n    </tr>\n    <tr>\n      <td><strong><code>high</code> vs <code>highly</code></strong></td>\n      <td>cao vật lý vs rất/cực kỳ</td>\n      <td><code>highly</code> đứng trước <code>qualified</code>, <code>recommended</code></td>\n      <td><span class=\"lp-ex\">The new ergonomic desk chair is highly recommended by specialists.</span></td>\n    </tr>\n    <tr>\n      <td><strong><code>close</code> vs <code>closely</code></strong></td>\n      <td>gần khoảng cách vs chặt chẽ</td>\n      <td>Collocation: <code>work closely with</code></td>\n      <td><span class=\"lp-ex\">Legal counsel works closely with compliance officers on contracts.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Trạng từ xen giữa <code>S</code> và <code>V</code> hoặc đứng trước Giới từ</h3>\n<ul>\n  <li>Trạng từ tần suất thường đứng ngay trước động từ thường: <span class=\"lp-ex\">The logistics partner consistently meets strict delivery deadlines.</span></li>\n  <li>Trạng từ nhấn vị trí/thời điểm đứng trước giới từ/liên từ: <span class=\"lp-ex\">Please report directly to the human resources desk upon arrival.</span> và <span class=\"lp-ex\">The storm hit shortly after the ferry departed.</span></li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Thông báo &amp; Hợp đồng (Part 5–6–7)</h2>\n<ul>\n  <li><strong>Trong Email chuyển ý &amp; Thông báo khách hàng (Part 6):</strong> Các trạng từ đứng đầu câu như <code>unfortunately</code> (tiếc thay), <code>consequently</code> (do đó), <code>additionally</code> (ngoài ra), <code>previously</code> (trước đây) quyết định logic nối hai câu liền kề: <span class=\"lp-ex\">Unfortunately, the requested model is temporarily out of stock at our regional warehouse.</span></li>\n  <li><strong>Trong Thông báo bảo trì &amp; Quy định nội bộ (Memo):</strong> Bộ trạng từ <code>temporarily</code>, <code>permanently</code>, <code>currently</code>, <code>strictly</code> thường xuyên đứng kẹp giữa trợ động từ và phân từ V3: <span class=\"lp-ex\">The east parking structure will be temporarily closed for resurfacing next week.</span></li>\n  <li><strong>Trong Báo cáo kinh doanh &amp; Câu hỏi Đúng/Sai (Part 7):</strong> Nhận diện đúng các trạng từ phủ định ngầm (<code>hardly</code>, <code>rarely</code>, <code>seldom</code>, <code>barely</code>) giúp bạn tránh sập bẫy suy luận trái nghĩa trong bài đọc: <span class=\"lp-ex\">This software rarely requires manual restarts.</span></li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS về Trạng từ</h2>\n<p>Đọc kỹ 4 tình huống bẫy thường xuyên lặp lại trong đề thi thật dưới đây để loại sạch đáp án nhiễu:</p>\n\n<blockquote>\n  <strong>Bẫy 1 — Kẹp giữa Trợ động từ và Phân từ bị động (<code>is _____ V-ed</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Unauthorized copying of proprietary training manuals is _____ prohibited under company policy.</span>\n  (A) strict &nbsp;|&nbsp; (B) strictness &nbsp;|&nbsp; (C) strictly &nbsp;|&nbsp; (D) strictest<br>\n  <strong>Mổ xẻ:</strong> Đừng thấy <code>is</code> liền chọn tính từ (A) <code>strict</code>! Phía sau đã có phân từ bị động <code>prohibited</code>, nên chỗ trống kẹp giữa phải là <strong>Trạng từ (C) strictly</strong>: <span class=\"lp-ex\">Unauthorized copying of training manuals is strictly prohibited.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Bẫy cặp nghĩa trái ngược <code>hard</code> vs <code>hardly</code></strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Although the quarterly sales target was ambitious, every account executive worked _____ to surpass it.</span>\n  (A) hard &nbsp;|&nbsp; (B) hardly &nbsp;|&nbsp; (C) harden &nbsp;|&nbsp; (D) hardness<br>\n  <strong>Mổ xẻ:</strong> <code>Hardly</code> mang nghĩa \"hầu như không\" (phủ định), trái ngược với mục tiêu vượt chỉ tiêu. Trạng từ mang nghĩa \"chăm chỉ\" là <strong>(A) hard</strong>: <span class=\"lp-ex\">Every account executive worked hard to surpass the quarterly sales target.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Đứng trước con số / phần trăm (<code>nearly</code> vs <code>near</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">According to our annual audit, _____ sixty-five percent of branches reduced paper waste this year.</span>\n  (A) near &nbsp;|&nbsp; (B) nearly &nbsp;|&nbsp; (C) nearer &nbsp;|&nbsp; (D) nearest<br>\n  <strong>Mổ xẻ:</strong> Trước con số ước lượng <code>sixty-five percent</code> phải dùng trạng từ <strong>(B) nearly</strong>: <span class=\"lp-ex\">Nearly sixty-five percent of branches reduced paper waste this year.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Trạng từ bổ nghĩa cho Tính từ đứng sau Động từ nối</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Because the new cloud platform is _____ easy to navigate, staff training took only one hour.</span>\n  (A) remark &nbsp;|&nbsp; (B) remarkable &nbsp;|&nbsp; (C) remarkably &nbsp;|&nbsp; (D) remarked<br>\n  <strong>Mổ xẻ:</strong> Ngay sau chỗ trống đã có tính từ <code>easy</code>, nên chỗ trống cần Trạng từ tăng mức độ <strong>(C) remarkably</strong>: <span class=\"lp-ex\">The new cloud platform is remarkably easy to navigate.</span>\n</blockquote>\n\n<h2>5. Bảng 12 Cụm Trạng từ Collocations Tần suất cao của ETS</h2>\n<p>Ghi nhớ 12 cụm kết hợp trạng từ chuẩn công sở dưới đây để tăng tốc xử lý Part 5 và Part 6:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Mẫu kết hợp</th>\n      <th>Cụm chuẩn ETS</th>\n      <th>Nghĩa tiếng Việt</th>\n      <th>Ví dụ ngữ cảnh thực tế</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><code>Adv + Adj</code></td>\n      <td><code>highly qualified</code></td>\n      <td>trình độ chuyên môn cao</td>\n      <td><span class=\"lp-ex\">Our firm recruited several highly qualified software architects.</span></td>\n    </tr>\n    <tr>\n      <td><code>Adv + V3</code></td>\n      <td><code>strictly prohibited</code></td>\n      <td>bị nghiêm cấm</td>\n      <td><span class=\"lp-ex\">Smoking inside the cargo loading zone is strictly prohibited.</span></td>\n    </tr>\n    <tr>\n      <td><code>Adv + Adj</code></td>\n      <td><code>temporarily unavailable</code></td>\n      <td>tạm thời không khả dụng</td>\n      <td><span class=\"lp-ex\">Online bill payment is temporarily unavailable for scheduled maintenance.</span></td>\n    </tr>\n    <tr>\n      <td><code>Adv + Adj</code></td>\n      <td><code>mutually beneficial</code></td>\n      <td>có lợi cho hai bên</td>\n      <td><span class=\"lp-ex\">Both partners signed a mutually beneficial distribution contract.</span></td>\n    </tr>\n    <tr>\n      <td><code>V + Adv</code></td>\n      <td><code>work closely with</code></td>\n      <td>hợp tác chặt chẽ</td>\n      <td><span class=\"lp-ex\">Product engineers work closely with packaging designers every week.</span></td>\n    </tr>\n    <tr>\n      <td><code>Adv + V</code></td>\n      <td><code>promptly respond</code></td>\n      <td>phản hồi nhanh chóng</td>\n      <td><span class=\"lp-ex\">Customer care representatives promptly respond to warranty tickets.</span></td>\n    </tr>\n    <tr>\n      <td><code>V + Adv</code></td>\n      <td><code>expand rapidly</code></td>\n      <td>mở rộng nhanh chóng</td>\n      <td><span class=\"lp-ex\">The retail chain plans to expand rapidly across northern provinces.</span></td>\n    </tr>\n    <tr>\n      <td><code>Adv + V3</code></td>\n      <td><code>newly appointed</code></td>\n      <td>mới được bổ nhiệm</td>\n      <td><span class=\"lp-ex\">The newly appointed finance chief will address staff on Friday.</span></td>\n    </tr>\n    <tr>\n      <td><code>Adv + Số</code></td>\n      <td><code>nearly / approximately</code></td>\n      <td>gần như / xấp xỉ</td>\n      <td><span class=\"lp-ex\">Approximately three hundred vendors registered for the trade fair.</span></td>\n    </tr>\n    <tr>\n      <td><code>Đầu câu</code></td>\n      <td><code>unfortunately / consequently</code></td>\n      <td>tiếc thay / do đó</td>\n      <td><span class=\"lp-ex\">Consequently, the workshop has been rescheduled for next Thursday.</span></td>\n    </tr>\n    <tr>\n      <td><code>Adv + V</code></td>\n      <td><code>significantly reduce</code></td>\n      <td>giảm đáng kể</td>\n      <td><span class=\"lp-ex\">Solar panels significantly reduced monthly electricity expenses.</span></td>\n    </tr>\n    <tr>\n      <td><code>Adv + Adj</code></td>\n      <td><code>completely satisfied</code></td>\n      <td>hoàn toàn hài lòng</td>\n      <td><span class=\"lp-ex\">If you are not completely satisfied, return the item within thirty days.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người Việt về Trạng từ</h2>\n<p>Kiểm tra ngay 5 lỗi phổ biến do dịch sai cặp từ hoặc nhầm lẫn vị trí trạng từ dưới đây:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai thường gặp</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ Our engineers worked hardly to finish the bridge on time.</del></td>\n      <td><span class=\"lp-ex\">Our engineers worked hard to finish the bridge on time.</span></td>\n      <td><code>Hard</code> mới là chăm chỉ; <code>hardly</code> nghĩa là hầu như không.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Near 200 guests attended the annual charity dinner.</del></td>\n      <td><span class=\"lp-ex\">Nearly 200 guests attended the annual charity dinner.</span></td>\n      <td>Trước số đếm ước lượng dùng trạng từ <code>nearly</code>, không dùng <code>near</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ We have been very busy late with the audit.</del></td>\n      <td><span class=\"lp-ex\">We have been very busy lately with the audit.</span></td>\n      <td>\"Gần đây\" đi với Hiện tại hoàn thành là <code>lately</code>, không phải <code>late</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ The parcel was damaged serious during transit.</del></td>\n      <td><span class=\"lp-ex\">The parcel was seriously damaged during transit.</span></td>\n      <td>Bổ nghĩa cho phân từ <code>damaged</code> phải là Trạng từ <code>seriously</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Please review the report careful before signing it.</del></td>\n      <td><span class=\"lp-ex\">Please review the report carefully before signing it.</span></td>\n      <td>Bổ nghĩa cho ngoại động từ <code>review</code> phải là Trạng từ <code>carefully</code>.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<ol>\n  <li><strong>Bước 1 — Chạy phép thử xóa bỏ:</strong> Che chỗ trống lại; nếu phần còn lại vẫn đủ <code>S + V + (O/C)</code>, hoặc kẹp giữa <code>Aux + _____ + V</code> hay đứng trước <code>Adj / Số đếm</code> → chọn <strong>Trạng từ</strong>.</li>\n  <li><strong>Bước 2 — Rà bẫy động từ nối:</strong> Nếu phía trước là <code>remain / stay / prove</code> và sau không có tính từ khác → phải chọn Tính từ, không chọn Trạng từ!</li>\n  <li><strong>Bước 3 — Kiểm tra cặp bẫy nghĩa:</strong> Đối chiếu nhanh <code>hard / hardly</code>, <code>late / lately</code>, <code>near / nearly</code>, <code>high / highly</code>, <code>close / closely</code>.</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">The quality assurance team is _____ evaluating three new packaging suppliers for next quarter.</span>\n  (A) current &nbsp;|&nbsp; (B) currently &nbsp;|&nbsp; (C) currency &nbsp;|&nbsp; (D) currents<br>\n  <em>Đáp án:</em> <strong>(B) currently</strong> — Kẹp giữa trợ động từ <code>is</code> và <code>evaluating</code> cần Trạng từ. Câu chuẩn: <span class=\"lp-ex\">The quality assurance team is currently evaluating three packaging suppliers.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">Online retail sales have risen _____ over the past two quarters thanks to our mobile app redesign.</span>\n  (A) steady &nbsp;|&nbsp; (B) steadiness &nbsp;|&nbsp; (C) steadily &nbsp;|&nbsp; (D) steadied<br>\n  <em>Đáp án:</em> <strong>(C) steadily</strong> — Bổ nghĩa cho nội động từ <code>have risen</code> dùng Trạng từ. Câu chuẩn: <span class=\"lp-ex\">Online retail sales have risen steadily over the past two quarters.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">Our research lab cooperates _____ with university chemists to test biodegradable plastic coatings.</span>\n  (A) close &nbsp;|&nbsp; (B) closely &nbsp;|&nbsp; (C) closer &nbsp;|&nbsp; (D) closeness<br>\n  <em>Đáp án:</em> <strong>(B) closely</strong> — Cụm collocation chuẩn là <code>cooperate closely with</code>. Câu chuẩn: <span class=\"lp-ex\">Our research lab cooperates closely with university chemists.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">_____ five hundred local small-business owners registered for the free tax planning seminar.</span>\n  (A) Near &nbsp;|&nbsp; (B) Nearly &nbsp;|&nbsp; (C) Nearest &nbsp;|&nbsp; (D) Nearness<br>\n  <em>Đáp án:</em> <strong>(B) Nearly</strong> — Đứng trước số lượng <code>five hundred</code> dùng <code>nearly</code>. Câu chuẩn: <span class=\"lp-ex\">Nearly five hundred small-business owners registered for the seminar.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">Ms. Rivera was _____ impressed by the candidate's portfolio and recommended an immediate second interview.</span>\n  (A) high &nbsp;|&nbsp; (B) height &nbsp;|&nbsp; (C) highly &nbsp;|&nbsp; (D) higher<br>\n  <em>Đáp án:</em> <strong>(C) highly</strong> — Đứng trước tính từ/phân từ <code>impressed</code> chỉ mức độ \"cực kỳ\" dùng <code>highly</code>. Câu chuẩn: <span class=\"lp-ex\">Ms. Rivera was highly impressed by the candidate's portfolio.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. 4 vị trí vàng của Trạng từ trong TOEIC Part 5",
        "bullets": [
          "Đứng trước Tính từ hoặc Phân từ để tăng/giảm mức độ (highly qualified, strictly prohibited, remarkably efficient).",
          "Đứng giữa Trợ động từ (be / have / will / can / must) và Động từ chính (has recently announced, is currently reviewing).",
          "Đứng trước hoặc sau Động từ thường / sau Tân ngữ khi câu đã đủ thành phần (completed the audit accurately).",
          "Đứng đầu câu trước dấu phẩy để bổ nghĩa cho cả mệnh đề (Unfortunately, the keynote speaker was delayed)."
        ]
      },
      {
        "heading": "2. Bẫy nghĩa Trạng từ đuôi -ly cực hay gặp",
        "bullets": [
          "hard (chăm chỉ/mạnh) vs hardly (hầu như không - mang nghĩa phủ định).",
          "late (trễ/muộn) vs lately (gần đây, thường đi với thì Hiện tại hoàn thành).",
          "near (gần về khoảng cách) vs nearly (gần như/xấp xỉ, đứng trước con số: nearly 500 guests).",
          "high (cao về độ cao) vs highly (rất/cực kỳ: highly recommended, highly skilled).",
          "close (gần) vs closely (chặt chẽ/kỹ lưỡng: work closely with, monitor closely)."
        ]
      }
    ],
    "examples": [
      {
        "en": "The software engineering team has <b>recently</b> resolved the payment gateway issue.",
        "vi": "Đội kỹ sư phần mềm gần đây đã khắc phục sự cố cổng thanh toán.",
        "note": "Vị trí giữa trợ động từ has và phân từ resolved -> điền trạng từ recently."
      },
      {
        "en": "The legal department works <b>closely</b> with external auditors during tax season.",
        "vi": "Phòng pháp chế phối hợp chặt chẽ với kiểm toán viên bên ngoài trong mùa thuế.",
        "note": "Cụm cố định TOEIC: work closely with (hợp tác chặt chẽ với)."
      },
      {
        "en": "<b>Nearly</b> 400 subscribers attended the live financial webinar on Thursday.",
        "vi": "Gần 400 người đăng ký đã tham dự hội thảo trực tuyến về tài chính vào thứ Năm.",
        "note": "Trước số liệu (400 subscribers) dùng trạng từ nearly (xấp xỉ/gần như), không dùng near."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The sales representative worked hardly to exceed her quarterly quota.",
        "right": "The sales representative worked <b>hard</b> to exceed her quarterly quota.",
        "exp": "Work hard là làm việc chăm chỉ; còn hardly mang nghĩa hầu như không (trái ngược hoàn toàn nghĩa câu)."
      },
      {
        "wrong": "Ms. Sato is high qualified for the chief operating officer role.",
        "right": "Ms. Sato is <b>highly</b> qualified for the chief operating officer role.",
        "exp": "Bổ nghĩa cho tính từ qualified phải dùng trạng từ highly (rất/cực kỳ), không dùng high."
      }
    ],
    "quiz": [
      {
        "q": "The newly appointed safety inspector checked every emergency exit _____ before signing the permit.",
        "qVi": "Thanh tra an toàn mới được bổ nhiệm đã kiểm tra từng lối thoát hiểm _____ trước khi ký giấy phép.",
        "opts": [
          "thorough",
          "thoroughly",
          "thoroughness",
          "more thorough"
        ],
        "optsVi": [
          "kỹ lưỡng (Adj)",
          "một cách kỹ lưỡng (Adv)",
          "sự kỹ lưỡng (N)",
          "kỹ lưỡng hơn (Adj so sánh hơn)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (thoroughly). Câu đã đủ S + V + O (checked every emergency exit), cần trạng từ bổ nghĩa cho động từ checked. Loại A, D (tính từ) và C (danh từ)."
      },
      {
        "q": "All conference rooms on the fourth floor are _____ booked for the rest of the week.",
        "qVi": "Tất cả phòng họp trên tầng bốn đã được đặt _____ cho phần còn lại của tuần.",
        "opts": [
          "complete",
          "completed",
          "completion",
          "completely"
        ],
        "optsVi": [
          "hoàn chỉnh / hoàn thành (Adj / V)",
          "đã hoàn thành (V-ed)",
          "sự hoàn thành (N)",
          "hoàn toàn (Adv)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (completely). Chỗ trống nằm giữa động từ be (are) và phân từ tính từ (booked), cần trạng từ bổ nghĩa (completely booked: đã đặt kín hoàn toàn). Loại A (tính/động từ), B (V-ed) và C (danh từ)."
      },
      {
        "q": "Veridian Motors has been expanding its electric vehicle lineup rapidly _____.",
        "qVi": "Veridian Motors đang mở rộng nhanh chóng dòng xe điện của mình _____.",
        "opts": [
          "lately",
          "later",
          "late",
          "latest"
        ],
        "optsVi": [
          "gần đây (Adv)",
          "sau này / muộn hơn (Adv)",
          "muộn / trễ (Adj / Adv)",
          "mới nhất (Adj so sánh nhất)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (lately). Thì hiện tại hoàn thành tiếp diễn (has been expanding) đi với trạng từ lately (gần đây). Loại C (muộn), B (sau này) và D (mới nhất)."
      },
      {
        "q": "The revised employee handbook is _____ recommended for all newly promoted supervisors.",
        "qVi": "Sổ tay nhân viên sửa đổi được khuyên đọc _____ cho tất cả giám sát viên mới được thăng chức.",
        "opts": [
          "high",
          "height",
          "highly",
          "higher"
        ],
        "optsVi": [
          "cao (Adj / Adv độ cao)",
          "chiều cao (N)",
          "rất / ở mức cao (Adv mức độ)",
          "cao hơn (Adj / Adv so sánh hơn)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (highly). Cụm cố định TOEIC là highly recommended (được khuyên dùng cao độ), trạng từ highly bổ nghĩa cho recommended. Loại A, D (tính từ) và B (danh từ)."
      },
      {
        "q": "Because of the severe snowstorm, _____ anyone was able to commute to the downtown office.",
        "qVi": "Do trận bão tuyết nghiêm trọng, _____ ai có thể đi làm tới văn phòng trung tâm thành phố.",
        "opts": [
          "hard",
          "hardly",
          "harder",
          "hardness"
        ],
        "optsVi": [
          "chăm chỉ / cứng / khó (Adj / Adv)",
          "hầu như không (Adv phủ định)",
          "chăm chỉ hơn / khó hơn (Adj / Adv)",
          "độ cứng / sự khắc nghiệt (N)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (hardly). Hardly anyone nghĩa là hầu như không ai (phù hợp nguyên nhân trận bão tuyết lớn). Loại A, C (chăm chỉ/khó hơn) và D (danh từ)."
      },
      {
        "q": "_____ thirty percent of the annual IT budget has been allocated to cybersecurity upgrades.",
        "qVi": "_____ ba mươi phần trăm ngân sách CNTT hằng năm đã được phân bổ cho việc nâng cấp an ninh mạng.",
        "opts": [
          "Near",
          "Nearby",
          "Nearing",
          "Nearly"
        ],
        "optsVi": [
          "Gần (Adj / Giới từ khoảng cách)",
          "Ở gần đó (Adj / Adv vị trí)",
          "Đang tiến gần (V-ing)",
          "Gần như / Xấp xỉ (Adv mức độ)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (Nearly). Đứng trước con số/tỷ lệ phần trăm (thirty percent) phải dùng trạng từ nearly (gần như/xấp xỉ). Loại A, B (chỉ khoảng cách gần) và C (V-ing)."
      }
    ]
  },
  {
    "id": "tg_07",
    "order": 7,
    "level": 1,
    "unitTitle": "Chặng 1 • Lấy gốc Từ loại & 6 Thì cơ bản (0–350)",
    "category": "Đại từ & Mạo từ",
    "partTag": "Part 5",
    "title": "Đại từ 5 cột: Nhân xưng, Tân ngữ, Sở hữu & Phản thân",
    "speedTip": "Mẹo 5 giây: Trước V chọn cột 1 (he/they); sau V/Giới từ chọn cột 2 (him/them); trước N chọn cột 3 (his/their); thay cho cả cụm [Sở hữu + N] chọn cột 4 (his/theirs); Chủ ngữ = Tân ngữ hoặc đi sau by chọn cột 5 (himself/themselves).",
    "formula": "Cột 1 (S) | Cột 2 (O) | Cột 3 (Adj sở hữu + N) | Cột 4 (Đại từ sở hữu) | Cột 5 (Phản thân)",
    "summary": "Câu hỏi Đại từ 5 cột là dạng 'cho điểm' trong TOEIC Part 5 nếu bạn xác định đúng chức năng ngữ pháp tại chỗ trống và đối chiếu đúng giống/số (số ít hay số nhiều) với danh từ được thay thế.",
    "lectureHtml": "<h2>1. Bản chất &amp; Phản xạ 5 giây: Đại từ 5 cột trong TOEIC</h2>\n<p>Dạng câu hỏi <strong>Đại từ 5 cột (Pronouns)</strong> là \"câu cho điểm nhanh nhất\" trong TOEIC Part 5 — chỉ mất <strong>3–5 giây</strong> để khoanh chuẩn 100% mà không cần dịch hết câu. Vì 4 đáp án xoay quanh cùng một ngôi (<code>they</code>, <code>them</code>, <code>their</code>, <code>theirs</code>, <code>themselves</code>), bạn chỉ cần xác định đúng <strong>chức năng ngữ pháp tại chỗ trống</strong> và đối chiếu <strong>số ít / số nhiều</strong> với danh từ gốc.</p>\n<p>Phản xạ 5 giây: Soi ngay <strong>từ đứng trước và sau chỗ trống</strong>. Nhớ ranh giới vàng giữa 2 cột dễ nhầm nhất: <strong>Cột 3 (Tính từ sở hữu) BẮT BUỘC có Danh từ theo sau</strong>, còn <strong>Cột 4 (Đại từ sở hữu) đứng ĐỘC LẬP không kèm Danh từ</strong>!</p>\n\n<h3>Quy tắc \"Khoanh vùng 5 giây\" theo 5 cột</h3>\n<ul>\n  <li><strong>Trước Động từ chính → Cột 1 (Chủ ngữ):</strong> <code>I, you, he, she, it, we, they</code>. Ví dụ: <span class=\"lp-ex\">They finalized the distribution contract late yesterday afternoon.</span></li>\n  <li><strong>Sau Ngoại động từ / Giới từ (không có N sau) → Cột 2 (Tân ngữ):</strong> <code>me, you, him, her, it, us, them</code>. Ví dụ: <span class=\"lp-ex\">Please send the revised floor plan directly to him.</span></li>\n  <li><strong>Trước Cụm Danh từ → Cột 3 (Tính từ sở hữu):</strong> <code>my, your, his, her, its, our, their</code>. Ví dụ: <span class=\"lp-ex\">The committee submitted its quarterly audit report on Tuesday.</span></li>\n  <li><strong>Thay cho cụm <code>[Sở hữu + N]</code> đứng độc lập → Cột 4 (Đại từ sở hữu):</strong> <code>mine, yours, his, hers, ours, theirs</code>. Ví dụ: <span class=\"lp-ex\">Our branch met its sales quota, while theirs exceeded projections.</span></li>\n  <li><strong>Chủ ngữ = Tân ngữ, sau <code>by</code>, hoặc nhấn mạnh → Cột 5 (Phản thân):</strong> <code>myself</code>, <code>yourself</code>, <code>himself</code>, <code>herself</code>, <code>itself</code>, <code>ourselves</code>, <code>themselves</code>.</li>\n</ul>\n\n<h3>Mẹo Nghe (Part 2–3) &amp; Phát âm Đại từ yếu vs mạnh</h3>\n<ul>\n  <li>Trong câu nói nhanh, đại từ tân ngữ thường nuốt âm đầu: <code>him</code> nghe như <span class=\"lp-ipa\">/ɪm/</span>, <code>her</code> thành <span class=\"lp-ipa\">/ər/</span>, <code>them</code> thành <span class=\"lp-ipa\">/ðəm/</span> (<span class=\"lp-ex\">Give them the keys.</span>).</li>\n  <li>Phân biệt đồng âm khi làm bài đọc: <code>its</code> (sở hữu) và <code>it's</code> (<code>it is/has</code>) đều đọc <span class=\"lp-ipa\">/ɪts/</span>; <code>their</code>, <code>they're</code>, <code>there</code> đều đọc <span class=\"lp-ipa\">/ðer/</span>.</li>\n  <li>Đại từ sở hữu Cột 4 luôn có âm <span class=\"lp-ipa\">/z/</span> rõ ở cuối: <span class=\"lp-ex\">ours</span> <span class=\"lp-ipa\">/ˈaʊərz/</span>, <span class=\"lp-ex\">theirs</span> <span class=\"lp-ipa\">/ðerz/</span>, <span class=\"lp-ex\">hers</span> <span class=\"lp-ipa\">/hɜːrz/</span>.</li>\n</ul>\n\n<h2>2. Bảng quy chiếu 5 cột Đại từ &amp; Bẫy Số ít – Số nhiều chuẩn ETS</h2>\n<p>Thuộc lòng bảng quy chiếu 5 cột dưới đây kết hợp với quy tắc đối chiếu chủ thể số ít/nhiều sẽ giúp bạn nắm chắc 100% điểm mảng Đại từ trong Part 5:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Ngôi / Số</th>\n      <th>Cột 1 (S)</th>\n      <th>Cột 2 (O)</th>\n      <th>Cột 3 (SH + N)</th>\n      <th>Cột 4 (Đại từ SH)</th>\n      <th>Cột 5 (Phản thân)</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td>Ngôi 1 ít</td>\n      <td><code>I</code></td>\n      <td><code>me</code></td>\n      <td><code>my</code></td>\n      <td><code>mine</code></td>\n      <td><code>myself</code></td>\n    </tr>\n    <tr>\n      <td>Ngôi 2</td>\n      <td><code>you</code></td>\n      <td><code>you</code></td>\n      <td><code>your</code></td>\n      <td><code>yours</code></td>\n      <td><code>yourself / yourselves</code></td>\n    </tr>\n    <tr>\n      <td>Ngôi 3 ít (Nam)</td>\n      <td><code>he</code></td>\n      <td><code>him</code></td>\n      <td><code>his</code></td>\n      <td><code>his</code></td>\n      <td><code>himself</code></td>\n    </tr>\n    <tr>\n      <td>Ngôi 3 ít (Nữ)</td>\n      <td><code>she</code></td>\n      <td><code>her</code></td>\n      <td><code>her</code></td>\n      <td><code>hers</code></td>\n      <td><code>herself</code></td>\n    </tr>\n    <tr>\n      <td>Ngôi 3 ít (Vật/Cty)</td>\n      <td><code>it</code></td>\n      <td><code>it</code></td>\n      <td><code>its</code></td>\n      <td><em>(hiếm)</em></td>\n      <td><code>itself</code></td>\n    </tr>\n    <tr>\n      <td>Ngôi 1 nhiều</td>\n      <td><code>we</code></td>\n      <td><code>us</code></td>\n      <td><code>our</code></td>\n      <td><code>ours</code></td>\n      <td><code>ourselves</code></td>\n    </tr>\n    <tr>\n      <td>Ngôi 3 nhiều</td>\n      <td><code>they</code></td>\n      <td><code>them</code></td>\n      <td><code>their</code></td>\n      <td><code>theirs</code></td>\n      <td><code>themselves</code></td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>3 quy tắc đối chiếu Đại từ đặc biệt trong văn bản công sở</h3>\n<ul>\n  <li><strong>Tên công ty / Tổ chức quy chiếu về số ít <code>it / its / itself</code>:</strong> Kể cả tên có đuôi <code>-s</code> (<code>Veridian Motors</code>, <code>the board</code>, <code>the committee</code>): <span class=\"lp-ex\">Apex Logistics expanded its regional fleet last month.</span></li>\n  <li><strong><code>Each / Every / Anyone</code> quy chiếu số ít:</strong> <span class=\"lp-ex\">Every technician must sign his or her safety logbook.</span></li>\n  <li><strong>Danh từ số nhiều chỉ người dùng <code>they / them / their / themselves</code>:</strong> <span class=\"lp-ex\">All warehouse operators must wear their safety helmets inside the loading bay.</span></li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Thông báo &amp; Hợp đồng (Part 5–6–7)</h2>\n<ul>\n  <li><strong>Trong Email thương lượng &amp; Phản hồi khách hàng (Part 6):</strong> Để tránh lặp lại cụm danh từ quá nhiều lần, người viết dùng Đại từ sở hữu Cột 4 (<code>ours</code>, <code>theirs</code>, <code>yours</code>) hoặc Đại từ tân ngữ (<code>it</code>, <code>them</code>): <span class=\"lp-ex\">Our legal team reviewed your proposal and compared your delivery schedule with ours.</span></li>\n  <li><strong>Trong Quy định công sở &amp; Hướng dẫn sử dụng (Memo):</strong> Đại từ phản thân Cột 5 xuất hiện dày đặc với cụm <code>by oneself</code> hoặc <code>on one's own</code> để chỉ việc tự thao tác không cần hỗ trợ: <span class=\"lp-ex\">Employees can update their direct deposit details by themselves on the HR portal.</span></li>\n  <li><strong>Trong Câu hỏi tham chiếu Part 7 (Reference Questions):</strong> Khi đề thi hỏi đại từ <code>\"they\"</code> hay <code>\"its\"</code> ở dòng X ám chỉ đối tượng nào, hãy đối chiếu ngay giống/số với các danh từ ở câu liền trước để chốt chính xác 100%.</li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS về Đại từ 5 cột</h2>\n<p>Dù là dạng bài ăn điểm nhanh, ETS vẫn cài 4 cái bẫy kinh điển dưới đây để đánh vào sự vội vàng của thí sinh:</p>\n\n<blockquote>\n  <strong>Bẫy 1 — Thấy giới từ liền chọn Tân ngữ Cột 2, quên nhìn Danh từ phía sau</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Please submit your monthly travel receipts to _____ department head before five o'clock on Friday.</span>\n  (A) you &nbsp;|&nbsp; (B) your &nbsp;|&nbsp; (C) yours &nbsp;|&nbsp; (D) yourself<br>\n  <strong>Mổ xẻ:</strong> Nhiều thí sinh thấy giới từ <code>to</code> đứng ngay trước chỗ trống liền phản xạ khoanh (A) <code>you</code>! Nhưng nhìn sang phải: phía sau chỗ trống có cụm danh từ <code>department head</code> nên bắt buộc chọn Tính từ sở hữu Cột 3 <strong>(B) your</strong>: <span class=\"lp-ex\">Please submit your monthly travel receipts to your department head.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Dùng Đại từ phản thân (<code>herself / themselves</code>) làm Chủ ngữ độc lập</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Ms. Sato oversaw the software migration while _____ coordinated directly with the overseas vendor.</span>\n  (A) she &nbsp;|&nbsp; (B) her &nbsp;|&nbsp; (C) hers &nbsp;|&nbsp; (D) herself<br>\n  <strong>Mổ xẻ:</strong> Sau liên từ <code>while</code> là một mệnh đề mới thiếu Chủ ngữ đứng trước động từ <code>coordinated</code>. Đại từ phản thân Cột 5 <code>herself</code> tuyệt đối không đứng một mình làm chủ ngữ → chọn Cột 1 <strong>(A) she</strong>: <span class=\"lp-ex\">Ms. Sato oversaw the migration while she coordinated with the vendor.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Phân biệt Cột 3 (<code>our / their</code>) và Cột 4 (<code>ours / theirs</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">After comparing both catering quotes, the event committee chose _____ because of the lower delivery fee.</span>\n  (A) our &nbsp;|&nbsp; (B) ours &nbsp;|&nbsp; (C) we &nbsp;|&nbsp; (D) ourselves<br>\n  <strong>Mổ xẻ:</strong> Ngay sau chỗ trống là giới từ <code>because of</code>, hoàn toàn không có danh từ theo sau để <code>our</code> bổ nghĩa → chọn Đại từ sở hữu Cột 4 <strong>(B) ours</strong> (= <code>our catering quote</code>): <span class=\"lp-ex\">The event committee chose ours because of the lower delivery fee.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Quy chiếu sai số ít/số nhiều cho Tên công ty / Tập thể</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Harborview Electronics recently relocated _____ primary assembly facility to an industrial zone near Busan.</span>\n  (A) it &nbsp;|&nbsp; (B) its &nbsp;|&nbsp; (C) it's &nbsp;|&nbsp; (D) their<br>\n  <strong>Mổ xẻ:</strong> Dù tên công ty có chữ <code>-s</code> ở cuối, <code>Harborview Electronics</code> vẫn là một tổ chức duy nhất (số ít). Trước cụm danh từ <code>primary assembly facility</code> chọn Cột 3 <strong>(B) its</strong> (loại ngay <code>it's</code> vì nghĩa là <code>it is</code>): <span class=\"lp-ex\">Harborview Electronics recently relocated its primary assembly facility near Busan.</span>\n</blockquote>\n\n<h2>5. Bảng 12 Cụm Đại từ &amp; Cấu trúc nhấn mạnh hay thi TOEIC</h2>\n<p>Ghi nhớ 12 cụm kết hợp đại từ quen thuộc sau để tăng tốc độ làm bài và đọc hiểu tự nhiên:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Cột</th>\n      <th>Cấu trúc chuẩn ETS</th>\n      <th>Nghĩa tiếng Việt</th>\n      <th>Ví dụ ngữ cảnh thực tế</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td>Cột 5</td>\n      <td><code>by oneself</code></td>\n      <td>tự mình làm (một mình)</td>\n      <td><span class=\"lp-ex\">The junior technician repaired the broken scanner by himself.</span></td>\n    </tr>\n    <tr>\n      <td>Cột 5</td>\n      <td><code>S + V + O + oneself</code></td>\n      <td>chính chủ ngữ làm</td>\n      <td><span class=\"lp-ex\">The chief executive signed every appreciation letter herself.</span></td>\n    </tr>\n    <tr>\n      <td>Cột 5</td>\n      <td><code>among themselves</code></td>\n      <td>giữa họ với nhau</td>\n      <td><span class=\"lp-ex\">The committee members discussed the budget cuts among themselves.</span></td>\n    </tr>\n    <tr>\n      <td>Cột 5</td>\n      <td><code>in itself</code></td>\n      <td>tự bản thân nó</td>\n      <td><span class=\"lp-ex\">Delayed shipping in itself does not justify canceling the order.</span></td>\n    </tr>\n    <tr>\n      <td>Cột 4</td>\n      <td><code>compared with ours</code></td>\n      <td>so với cái của chúng tôi</td>\n      <td><span class=\"lp-ex\">Their shipping turnaround is slightly faster compared with ours.</span></td>\n    </tr>\n    <tr>\n      <td>Cột 4</td>\n      <td><code>a colleague of mine</code></td>\n      <td>một đồng nghiệp của tôi</td>\n      <td><span class=\"lp-ex\">A colleague of mine recommended this accounting software firm.</span></td>\n    </tr>\n    <tr>\n      <td>Cột 3</td>\n      <td><code>on one's own</code></td>\n      <td>tự lực / một mình</td>\n      <td><span class=\"lp-ex\">New interns should not operate heavy machinery on their own.</span></td>\n    </tr>\n    <tr>\n      <td>Cột 3</td>\n      <td><code>ahead of its schedule</code></td>\n      <td>trước tiến độ của nó</td>\n      <td><span class=\"lp-ex\">The construction team finished the bridge ahead of its schedule.</span></td>\n    </tr>\n    <tr>\n      <td>Cột 2</td>\n      <td><code>notify us of</code></td>\n      <td>thông báo chúng tôi về</td>\n      <td><span class=\"lp-ex\">Please notify us promptly of any address changes.</span></td>\n    </tr>\n    <tr>\n      <td>Cột 2</td>\n      <td><code>between you and me</code></td>\n      <td>giữa bạn và tôi</td>\n      <td><span class=\"lp-ex\">Please keep these tentative pricing figures between you and me.</span></td>\n    </tr>\n    <tr>\n      <td>Cột 3</td>\n      <td><code>upon their arrival</code></td>\n      <td>ngay khi họ đến nơi</td>\n      <td><span class=\"lp-ex\">Visiting clients received welcome packets upon their arrival at reception.</span></td>\n    </tr>\n    <tr>\n      <td>Cột 1</td>\n      <td><code>it is essential that</code></td>\n      <td>chủ ngữ giả nhấn mạnh</td>\n      <td><span class=\"lp-ex\">It is essential that all inspectors sign the safety checklist today.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người Việt về Đại từ 5 cột</h2>\n<p>Đối chiếu 5 lỗi phổ biến sau đây để không bao giờ mất điểm oan ở phần thi dễ nhất đề:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai thường gặp</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ The hotel updated it's online booking portal yesterday.</del></td>\n      <td><span class=\"lp-ex\">The hotel updated its online booking portal yesterday.</span></td>\n      <td><code>Its</code> mới là sở hữu; <code>it's</code> là viết tắt của <code>it is/has</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Please distribute these flyers between you and I.</del></td>\n      <td><span class=\"lp-ex\">Please distribute these flyers between you and me.</span></td>\n      <td>Sau giới từ <code>between</code> phải dùng tân ngữ Cột 2 <code>me</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Herself organized the entire regional sales conference.</del></td>\n      <td><span class=\"lp-ex\">She organized the entire regional sales conference herself.</span></td>\n      <td>Cột 5 không làm Chủ ngữ đứng lẻ; dùng <code>She ... herself</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Our warranty is longer than their.</del></td>\n      <td><span class=\"lp-ex\">Our warranty is longer than theirs.</span></td>\n      <td>Không có danh từ theo sau → dùng Đại từ sở hữu Cột 4 <code>theirs</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Meridian Corp. announced their new CEO this morning.</del></td>\n      <td><span class=\"lp-ex\">Meridian Corp. announced its new CEO this morning.</span></td>\n      <td>Một công ty (<code>Meridian Corp.</code>) quy chiếu số ít <code>its</code>.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<p>Áp dụng đều đặn quy trình 3 bước dưới đây chỉ trong vòng 4 giây để đạt độ chính xác tuyệt đối ở mọi câu Đại từ 5 cột:</p>\n<ol>\n  <li><strong>Bước 1 — Nhìn bên phải chỗ trống:</strong> Có Danh từ thuộc về nó → chốt ngay <strong>Cột 3 (Tính từ sở hữu)</strong>; không có → sang Bước 2.</li>\n  <li><strong>Bước 2 — Xác định vị trí trước chỗ trống:</strong> Trước V → <strong>Cột 1</strong>; sau Vt/Giới từ → <strong>Cột 2</strong> (hoặc <strong>Cột 5</strong> nếu trùng chủ ngữ / sau <code>by</code>); thay cho <code>SH + N</code> → <strong>Cột 4</strong>.</li>\n  <li><strong>Bước 3 — Đối chiếu ngôi &amp; số:</strong> Công ty/ủy ban là số ít (<code>it/its</code>); danh từ số nhiều dùng <code>they/them/their/theirs/themselves</code>.</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">The audit committee asked all branch accountants to submit _____ quarterly tax spreadsheets by Wednesday.</span>\n  (A) they &nbsp;|&nbsp; (B) them &nbsp;|&nbsp; (C) their &nbsp;|&nbsp; (D) theirs<br>\n  <em>Đáp án:</em> <strong>(C) their</strong> — Trước cụm danh từ <code>quarterly tax spreadsheets</code> dùng Cột 3 số nhiều <code>their</code>. Câu chuẩn: <span class=\"lp-ex\">The audit committee asked accountants to submit their quarterly tax spreadsheets.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">Because Mr. Okafor had already left for the airport, the receptionist forwarded the urgent fax to _____ hotel.</span>\n  (A) he &nbsp;|&nbsp; (B) him &nbsp;|&nbsp; (C) his &nbsp;|&nbsp; (D) himself<br>\n  <em>Đáp án:</em> <strong>(C) his</strong> — Phía sau có danh từ <code>hotel</code> nên bắt buộc dùng Cột 3 <code>his</code>. Câu chuẩn: <span class=\"lp-ex\">The receptionist forwarded the urgent fax to his hotel.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">Although the external agency designed the main logo, our in-house illustrators created the product brochures _____.</span>\n  (A) they &nbsp;|&nbsp; (B) their &nbsp;|&nbsp; (C) theirs &nbsp;|&nbsp; (D) themselves<br>\n  <em>Đáp án:</em> <strong>(D) themselves</strong> — Câu đã đủ S-V-O, cuối câu nhấn mạnh \"chính họ tự làm\" dùng Cột 5. Câu chuẩn: <span class=\"lp-ex\">Our in-house illustrators created the product brochures themselves.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">Summit Airlines recently announced that _____ will add three weekly direct flights to Singapore this fall.</span>\n  (A) it &nbsp;|&nbsp; (B) its &nbsp;|&nbsp; (C) itself &nbsp;|&nbsp; (D) they<br>\n  <em>Đáp án:</em> <strong>(A) it</strong> — Tên 1 công ty <code>Summit Airlines</code> quy chiếu số ít, làm Chủ ngữ cho <code>will add</code> nên chọn <code>it</code>. Câu chuẩn: <span class=\"lp-ex\">Summit Airlines announced that it will add three weekly flights to Singapore.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">If any visiting clients need parking validation, please ask _____ to speak with the front desk attendant.</span>\n  (A) they &nbsp;|&nbsp; (B) them &nbsp;|&nbsp; (C) their &nbsp;|&nbsp; (D) theirs<br>\n  <em>Đáp án:</em> <strong>(B) them</strong> — Sau ngoại động từ <code>ask</code> (không có danh từ kèm sau) dùng tân ngữ Cột 2 <code>them</code>. Câu chuẩn: <span class=\"lp-ex\">Please ask them to speak with the front desk attendant.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. Bảng quy chiếu 5 cột Đại từ bắt buộc thuộc lòng",
        "bullets": [
          "Cột 1 (Chủ ngữ - đứng trước V): I, you, he, she, it, we, they.",
          "Cột 2 (Tân ngữ - đứng sau Vt hoặc Giới từ): me, you, him, her, it, us, them.",
          "Cột 3 (Tính từ sở hữu - BẮT BUỘC có Danh từ theo sau): my, your, his, her, its, our, their.",
          "Cột 4 (Đại từ sở hữu = Cột 3 + N, đứng ĐỘC LẬP không kèm N): mine, yours, his, hers, ours, theirs.",
          "Cột 5 (Đại từ phản thân): myself, yourself/yourselves, himself, herself, itself, ourselves, themselves."
        ]
      },
      {
        "heading": "2. 2 cách dùng Đại từ phản thân cực hay thi TOEIC",
        "bullets": [
          "Chức năng Tân ngữ: khi Chủ ngữ và Tân ngữ là CÙNG MỘT ĐỐI TƯỢNG (Ms. Gomez introduced herself to the board).",
          "Chức năng Nhấn mạnh hoặc đi trong cụm by + oneself (= tự mình/một mình): The director reviewed the contract himself / Mr. Lee assembled the display by himself.",
          "Lưu ý bẫy: Đại từ phản thân KHÔNG BAO GIỜ đứng một mình làm Chủ ngữ (KHÔNG viết Himself approved the budget)."
        ]
      }
    ],
    "examples": [
      {
        "en": "Please forward the signed lease agreement directly to <b>us</b> before 4:00 P.M.",
        "vi": "Vui lòng chuyển thẳng hợp đồng thuê đã ký cho chúng tôi trước 4 giờ chiều.",
        "note": "Sau giới từ to (và không có danh từ theo sau) dùng Đại từ tân ngữ cột 2 (us)."
      },
      {
        "en": "Our warranty covers manufacturing defects for three years, whereas <b>theirs</b> covers only one.",
        "vi": "Chính sách bảo hành của chúng tôi bảo vệ lỗi sản xuất trong ba năm, trong khi của họ chỉ có một năm.",
        "note": "Theirs (cột 4) thay thế cho cụm their warranty nên đứng độc lập làm chủ ngữ mệnh đề sau."
      },
      {
        "en": "Dr. Patel prepared the entire keynote presentation by <b>himself</b> over the weekend.",
        "vi": "Tiến sĩ Patel đã tự mình chuẩn bị toàn bộ bài thuyết trình chính vào cuối tuần.",
        "note": "Cụm by himself = alone / without help (tự mình làm)."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The company recently upgraded it's inventory tracking software.",
        "right": "The company recently upgraded <b>its</b> inventory tracking software.",
        "exp": "Its (không dấu nháy) mới là tính từ sở hữu cột 3; còn it's là viết tắt của it is / it has."
      },
      {
        "wrong": "Himself approved the annual marketing budget without consulting the committee.",
        "right": "<b>He</b> approved the annual marketing budget <b>himself</b> without consulting the committee.",
        "exp": "Đại từ phản thân (himself) không thể đứng một mình làm Chủ ngữ; phải dùng đại từ nhân xưng cột 1 (He) làm chủ ngữ và đặt himself để nhấn mạnh."
      }
    ],
    "quiz": [
      {
        "q": "The graphic designers completed the product packaging revisions ahead of _____ original deadline.",
        "qVi": "Các nhà thiết kế đồ họa đã hoàn tất chỉnh sửa bao bì sản phẩm trước thời hạn ban đầu _____.",
        "opts": [
          "their",
          "them",
          "they",
          "theirs"
        ],
        "optsVi": [
          "của họ (TTSH)",
          "họ (Đại từ tân ngữ)",
          "họ (Đại từ chủ ngữ)",
          "cái của họ (ĐTSH)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (their). Sau chỗ trống có cụm danh từ original deadline nên cần tính từ sở hữu cột 3 (their). Loại C (chủ ngữ), B (tân ngữ) và D (đại từ sở hữu không đi trước danh từ)."
      },
      {
        "q": "Mr. Alvarez asked the receptionist to transfer all urgent international calls directly to _____.",
        "qVi": "Ông Alvarez yêu cầu nhân viên lễ tân chuyển trực tiếp mọi cuộc gọi quốc tế khẩn cấp cho _____.",
        "opts": [
          "he",
          "his",
          "him",
          "himself"
        ],
        "optsVi": [
          "ông ấy (Đại từ chủ ngữ)",
          "của ông ấy (TTSH / ĐTSH)",
          "ông ấy (Đại từ tân ngữ)",
          "chính ông ấy (Đại từ phản thân)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (him). Sau giới từ to cần tân ngữ cột 2 (him). Lưu ý chủ ngữ của hành động transfer là the receptionist (khác Mr. Alvarez) nên không dùng đại từ phản thân D (himself); loại A (chủ ngữ) và B (sở hữu)."
      },
      {
        "q": "Because the IT specialist was out sick, Ms. Lindqvist resolved the network issue by _____.",
        "qVi": "Vì chuyên viên CNTT nghỉ ốm, cô Lindqvist đã xử lý sự cố mạng bởi chính _____.",
        "opts": [
          "she",
          "her",
          "hers",
          "herself"
        ],
        "optsVi": [
          "cô ấy (Đại từ chủ ngữ)",
          "cô ấy / của cô ấy (Tân ngữ / TTSH)",
          "cái của cô ấy (ĐTSH)",
          "chính cô ấy (Đại từ phản thân)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (herself). Cấu trúc by + đại từ phản thân (by herself = tự mình) khớp với chủ ngữ Ms. Lindqvist. Loại A (chủ ngữ), B (tân ngữ/tính từ sở hữu) và C (đại từ sở hữu)."
      },
      {
        "q": "Although our logistics proposal was slightly more expensive, the client preferred _____ over the competitor's offer.",
        "qVi": "Mặc dù đề xuất hậu cần của chúng tôi đắt hơn một chút, khách hàng vẫn ưu tiên _____ hơn là chào giá của đối thủ.",
        "opts": [
          "we",
          "ours",
          "our",
          "us"
        ],
        "optsVi": [
          "chúng tôi (Đại từ chủ ngữ)",
          "cái của chúng tôi (ĐTSH)",
          "của chúng tôi (TTSH)",
          "chúng tôi (Đại từ tân ngữ)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (ours). Chỗ trống thay thế cho cụm our logistics proposal (tính từ sở hữu + danh từ) nên phải chọn đại từ sở hữu cột 4 (ours). Loại A (chủ ngữ), D (chỉ con người chứ không phải bản đề xuất) và C (cần danh từ phía sau)."
      },
      {
        "q": "Crestline Hotel has earned a stellar reputation for _____ attentive concierge service.",
        "qVi": "Khách sạn Crestline đã gây dựng danh tiếng xuất sắc nhờ dịch vụ hỗ trợ khách tận tâm _____.",
        "opts": [
          "it",
          "it's",
          "its",
          "itself"
        ],
        "optsVi": [
          "nó (Đại từ chủ/tân ngữ)",
          "nó là (Viết tắt it is)",
          "của nó (TTSH)",
          "chính nó (Đại từ phản thân)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (its). Trước cụm danh từ attentive concierge service cần tính từ sở hữu của danh từ số ít chỉ vật (Crestline Hotel) là its. Loại A (đại từ chủ/tân ngữ), B (it's = it is) và D (phản thân)."
      },
      {
        "q": "The regional managers _____ will greet the overseas investors at the airport terminal.",
        "qVi": "_____ các giám đốc khu vực sẽ đích thân ra đón các nhà đầu tư nước ngoài tại nhà ga sân bay.",
        "opts": [
          "themselves",
          "them",
          "their",
          "they"
        ],
        "optsVi": [
          "Chính họ (Đại từ phản thân)",
          "họ (Đại từ tân ngữ)",
          "của họ (TTSH)",
          "họ (Đại từ chủ ngữ)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (themselves). Đại từ phản thân đứng ngay sau chủ ngữ số nhiều (The regional managers) để nhấn mạnh (chính các giám đốc khu vực sẽ ra đón). Loại D, B, C vì không phù hợp chức năng nhấn mạnh."
      }
    ]
  },
  {
    "id": "tg_08",
    "order": 8,
    "level": 1,
    "unitTitle": "Chặng 1 • Lấy gốc Từ loại & 6 Thì cơ bản (0–350)",
    "category": "Thì & Bị động",
    "partTag": "Part 5–6",
    "title": "Hiện tại đơn & Hiện tại tiếp diễn (Part 1 & Lịch trình)",
    "speedTip": "Mẹo 5 giây: Thấy tần suất lặp lại (every, regularly, annually) hoặc lịch trình cố định (chuyến bay/tàu/hội thảo) -> Hiện tại đơn; thấy currently, at the moment, right now, this week (tạm thời) -> Hiện tại tiếp diễn.",
    "formula": "HTĐ: S + V(s/es)  |  HTTD: S + am/is/are + V-ing  |  Part 1: is/are + V-ing vs is/are + being + V-ed",
    "summary": "Hiện tại đơn và Hiện tại tiếp diễn là 2 thì cốt lõi nhất cho cả Listening Part 1 (tả hành động trong tranh) lẫn Reading Part 5–6 (quy trình công ty, lịch trình tàu xe và dự án đang triển khai).",
    "lectureHtml": "<h2>1. Bản chất &amp; Phản xạ 5 giây: Hiện tại đơn &amp; Hiện tại tiếp diễn</h2>\n<p><strong>Hiện tại đơn (Present Simple)</strong> và <strong>Hiện tại tiếp diễn (Present Continuous)</strong> là bộ đôi xương sống cho cả Listening Part 1 lẫn Reading Part 5–6. ETS thường kiểm tra ranh giới giữa <em>quy trình định kỳ / lịch trình cố định</em> (Hiện tại đơn) và <em>dự án đang triển khai tạm thời</em> (Hiện tại tiếp diễn).</p>\n<p>Phản xạ 5 giây: Quét ngay từ khóa thời gian! Thấy <code>every</code>, <code>regularly</code>, <code>routinely</code>, <code>annually</code> hoặc lịch trình tàu xe → chọn <strong>Hiện tại đơn</strong>. Thấy <code>currently</code>, <code>right now</code>, <code>at the moment</code>, <code>temporarily</code> → chọn <strong>Hiện tại tiếp diễn</strong>. Thấy <code>when</code>, <code>until</code>, <code>once</code>, <code>as soon as</code>, <code>if</code> → chia <strong>Hiện tại đơn thay cho <code>will</code></strong>!</p>\n\n<h3>3 quy tắc vàng phân biệt Hiện tại đơn và Hiện tại tiếp diễn</h3>\n<ul>\n  <li><strong>Lịch trình cố định dùng Hiện tại đơn:</strong> Dù có <code>tomorrow</code> hay <code>next Monday</code>, giờ tàu/chuyến bay/hội thảo theo thời gian biểu vẫn chia Hiện tại đơn: <span class=\"lp-ex\">The morning express train departs from Platform Three at seven-fifteen tomorrow.</span></li>\n  <li><strong>Cấm dùng <code>will</code> sau liên từ Thời gian &amp; Điều kiện:</strong> Sau <code>when</code>, <code>once</code>, <code>until</code>, <code>before</code>, <code>after</code>, <code>as soon as</code>, <code>if</code> phải chia Hiện tại đơn: <span class=\"lp-ex\">We will issue your refund as soon as the warehouse receives the returned parcel.</span></li>\n  <li><strong>Động từ trạng thái KHÔNG chia tiếp diễn:</strong> Các động từ như <code>contain</code>, <code>include</code>, <code>belong</code>, <code>own</code>, <code>consist</code>, <code>know</code>, <code>prefer</code>, <code>seem</code> luôn ưu tiên Hiện tại đơn.</li>\n</ul>\n\n<h3>Mẹo Nghe (Part 1) &amp; Phát âm đuôi động từ Hiện tại đơn</h3>\n<ul>\n  <li><strong>Đuôi <code>-s / -es</code>:</strong> Đọc <span class=\"lp-ipa\">/s/</span> (<span class=\"lp-ex\">ships</span>, <span class=\"lp-ex\">works</span>), <span class=\"lp-ipa\">/z/</span> (<span class=\"lp-ex\">opens</span>, <span class=\"lp-ex\">arrives</span>), và <span class=\"lp-ipa\">/ɪz/</span> sau âm xuýt (<span class=\"lp-ex\">processes</span> <span class=\"lp-ipa\">/ˈprɑːsesɪz/</span>, <span class=\"lp-ex\">manages</span> <span class=\"lp-ipa\">/ˈmænɪdʒɪz/</span>).</li>\n  <li><strong>Bẫy Part 1 (<code>is being + V3</code> vs <code>is + V3</code>):</strong> Câu <span class=\"lp-ex\">A box is being loaded onto a truck.</span> (<span class=\"lp-ipa\">/ɪz ˈbiːɪŋ/</span>) chỉ đúng khi có người đang làm; nếu chỉ có đồ vật nằm yên, chọn trạng thái <span class=\"lp-ex\">Boxes are stacked on the pallet.</span></li>\n</ul>\n\n<h2>2. Bảng Công thức, Dấu hiệu &amp; Động từ trạng thái chuẩn ETS</h2>\n<p>Đối chiếu bảng sau để phân biệt nhanh hoàn toàn Hiện tại đơn và Hiện tại tiếp diễn trong mọi ngữ cảnh Part 5–6:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Tiêu chí</th>\n      <th>Hiện tại đơn (Present Simple)</th>\n      <th>Hiện tại tiếp diễn (Present Continuous)</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><strong>Chủ động</strong></td>\n      <td><code>S(ít) + V-s/es</code> &nbsp;|&nbsp; <code>S(nhiều) + V-bare</code></td>\n      <td><code>S + am/is/are + V-ing</code></td>\n    </tr>\n    <tr>\n      <td><strong>Bị động</strong></td>\n      <td><code>S + am/is/are + V3</code></td>\n      <td><code>S + am/is/are + being + V3</code></td>\n    </tr>\n    <tr>\n      <td><strong>Từ khóa dấu hiệu</strong></td>\n      <td><code>every</code>, <code>regularly</code>, <code>routinely</code>, <code>typically</code>, <code>annually</code>, <code>always</code></td>\n      <td><code>currently</code>, <code>now</code>, <code>right now</code>, <code>at present</code>, <code>at the moment</code>, <code>temporarily</code></td>\n    </tr>\n    <tr>\n      <td><strong>Chức năng TOEIC</strong></td>\n      <td>Chính sách công ty, lịch trình cố định, mệnh đề <code>when/until/if</code></td>\n      <td>Hành động đang diễn ra (Part 1), dự án/bảo trì tạm thời (Part 5–6)</td>\n    </tr>\n    <tr>\n      <td><strong>Ví dụ chuẩn ETS</strong></td>\n      <td><span class=\"lp-ex\">Our accounting office processes employee travel claims every Friday.</span></td>\n      <td><span class=\"lp-ex\">Our engineering team is currently testing a quieter cooling fan.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Nhóm Động từ trạng thái \"miễn nhiễm\" với <code>-ing</code></h3>\n<ul>\n  <li><strong>Chứa đựng / Cấu thành:</strong> <code>contain</code>, <code>include</code>, <code>consist of</code>, <code>comprise</code> (<span class=\"lp-ex\">The welcome kit contains a security badge and a building map.</span>).</li>\n  <li><strong>Sở hữu / Thuộc về:</strong> <code>own</code>, <code>possess</code>, <code>belong to</code> (<span class=\"lp-ex\">All patent rights belong exclusively to Meridian Laboratories.</span>).</li>\n  <li><strong>Nhận thức / Mong muốn:</strong> <code>know</code>, <code>prefer</code>, <code>require</code>, <code>resemble</code> (<span class=\"lp-ex\">Most remote staff prefer flexible morning meeting schedules.</span>).</li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Thông báo &amp; Part 1–5–6</h2>\n<ul>\n  <li><strong>Trong Thông báo bảo trì &amp; Nâng cấp hệ thống (Part 6):</strong> Các thông báo thường kết hợp Tiếp diễn (tình huống bảo trì tạm thời đang diễn ra) với Hiện tại đơn (phương án thay thế cố định): <span class=\"lp-ex\">Because the north elevator is currently undergoing inspection, staff members use the south staircase.</span></li>\n  <li><strong>Trong Quy trình đặt hàng &amp; Xác nhận thanh toán:</strong> Người viết dùng Hiện tại đơn ngay sau liên từ thời gian <code>once</code>/<code>when</code>/<code>as soon as</code> để báo bước tiếp theo: <span class=\"lp-ex\">Once our billing system confirms your payment, you will receive an electronic receipt.</span></li>\n  <li><strong>Trong Lịch trình sự kiện &amp; Chuyến bay (Part 7):</strong> Các bảng giờ tàu chạy, giờ mở cửa hội chợ luôn chia Hiện tại đơn để chỉ thời gian biểu chính thức: <span class=\"lp-ex\">Registration opens at eight o'clock, and the keynote address begins at nine.</span></li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS về Hiện tại đơn &amp; Tiếp diễn</h2>\n<p>Nắm vững 4 tình huống gài bẫy quen thuộc dưới đây — đặc biệt là Bẫy 1 và Bẫy 2 xuất hiện rất đều đặn:</p>\n\n<blockquote>\n  <strong>Bẫy 1 — Dùng <code>will</code> trong Mệnh đề thời gian / điều kiện (<code>when / once / as soon as</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Please notify the shipping supervisor as soon as the replacement pallets _____ at the loading dock.</span>\n  (A) arrive &nbsp;|&nbsp; (B) will arrive &nbsp;|&nbsp; (C) arrived &nbsp;|&nbsp; (D) arriving<br>\n  <strong>Mổ xẻ:</strong> Đọc dịch \"ngay khi hàng sẽ đến\", rất nhiều thí sinh chọn nhầm (B) <code>will arrive</code>! Nhưng trong mệnh đề thời gian sau <code>as soon as</code> nói về tương lai, quy tắc bắt buộc là dùng Hiện tại đơn. Chủ ngữ số nhiều <code>pallets</code> chọn <strong>(A) arrive</strong>: <span class=\"lp-ex\">Please notify the supervisor as soon as the replacement pallets arrive.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Thấy chữ <code>tomorrow</code> ở Lịch trình liền vội loại Hiện tại đơn</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">According to the printed conference schedule, the afternoon panel on green logistics _____ at two o'clock tomorrow.</span>\n  (A) beginning &nbsp;|&nbsp; (B) has begun &nbsp;|&nbsp; (C) begins &nbsp;|&nbsp; (D) begun<br>\n  <strong>Mổ xẻ:</strong> Dù cuối câu có trạng từ <code>tomorrow</code>, sự kiện nằm trong thời gian biểu cố định (<code>the printed conference schedule</code>) luôn dùng Hiện tại đơn <strong>(C) begins</strong>: <span class=\"lp-ex\">The afternoon panel on green logistics begins at two o'clock tomorrow.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Chia tiếp diễn cho Động từ trạng thái (<code>contain / include / belong</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Every revised orientation binder _____ updated emergency contact numbers and floor maps.</span>\n  (A) is containing &nbsp;|&nbsp; (B) contains &nbsp;|&nbsp; (C) contain &nbsp;|&nbsp; (D) are containing<br>\n  <strong>Mổ xẻ:</strong> <code>Contain</code> là động từ trạng thái chỉ sự chứa đựng nên tuyệt đối không chia tiếp diễn (loại A và D). Chủ ngữ <code>Every ... binder</code> là số ít → chọn <strong>(B) contains</strong>: <span class=\"lp-ex\">Every orientation binder contains updated emergency contact numbers.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Chủ ngữ dài có cụm giới từ đánh lừa chia sai số ít / số nhiều</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The maintenance of all automated packaging machines _____ regular calibration checks every two weeks.</span>\n  (A) require &nbsp;|&nbsp; (B) requires &nbsp;|&nbsp; (C) are requiring &nbsp;|&nbsp; (D) requiring<br>\n  <strong>Mổ xẻ:</strong> Đứng ngay trước chỗ trống là danh từ số nhiều <code>machines</code> dễ gây nhầm lẫn! Khi gọt cụm giới từ <code>of all automated packaging machines</code>, chủ ngữ chính là danh từ không đếm được <code>The maintenance</code> (số ít) → chọn <strong>(B) requires</strong>: <span class=\"lp-ex\">The maintenance of all packaging machines requires regular calibration checks.</span>\n</blockquote>\n\n<h2>5. Bảng 12 Cụm Động từ gắn với Hiện tại đơn &amp; Tiếp diễn</h2>\n<p>Ghi nhớ 12 cụm ngữ cảnh công sở sau để tăng phản xạ bắt thì chuẩn ETS chỉ trong 3 giây:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Thì</th>\n      <th>Cụm từ khóa ETS</th>\n      <th>Nghĩa thương mại</th>\n      <th>Ví dụ ngữ cảnh thực tế</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td>HTĐ</td>\n      <td><code>routinely conduct</code></td>\n      <td>thường xuyên tiến hành</td>\n      <td><span class=\"lp-ex\">Inspectors routinely conduct surprise fire drills every quarter.</span></td>\n    </tr>\n    <tr>\n      <td>HTĐ</td>\n      <td><code>depart on schedule</code></td>\n      <td>khởi hành đúng lịch</td>\n      <td><span class=\"lp-ex\">The commuter ferry departs on schedule at six-thirty each morning.</span></td>\n    </tr>\n    <tr>\n      <td>HTĐ</td>\n      <td><code>consist of</code></td>\n      <td>bao gồm / cấu thành từ</td>\n      <td><span class=\"lp-ex\">The review panel consists of five senior engineering managers.</span></td>\n    </tr>\n    <tr>\n      <td>HTĐ</td>\n      <td><code>belong to</code></td>\n      <td>thuộc quyền sở hữu</td>\n      <td><span class=\"lp-ex\">All research prototypes belong strictly to our parent corporation.</span></td>\n    </tr>\n    <tr>\n      <td>HTĐ</td>\n      <td><code>once + S + V(HTĐ)</code></td>\n      <td>một khi...</td>\n      <td><span class=\"lp-ex\">Once the inspector signs the form, shipments can leave immediately.</span></td>\n    </tr>\n    <tr>\n      <td>HTTD</td>\n      <td><code>currently undergo</code></td>\n      <td>hiện đang trải qua</td>\n      <td><span class=\"lp-ex\">The west auditorium is currently undergoing acoustic renovations.</span></td>\n    </tr>\n    <tr>\n      <td>HTTD</td>\n      <td><code>temporarily relocate</code></td>\n      <td>tạm thời chuyển chỗ</td>\n      <td><span class=\"lp-ex\">Payroll staff are temporarily working from the third-floor lounge.</span></td>\n    </tr>\n    <tr>\n      <td>HTTD</td>\n      <td><code>currently seek</code></td>\n      <td>hiện đang tìm kiếm</td>\n      <td><span class=\"lp-ex\">Our Osaka branch is currently seeking a bilingual logistics coordinator.</span></td>\n    </tr>\n    <tr>\n      <td>Part 1 TD</td>\n      <td><code>is being repaired</code></td>\n      <td>đang được sửa (có người)</td>\n      <td><span class=\"lp-ex\">A photocopier is being repaired by a technician in the hallway.</span></td>\n    </tr>\n    <tr>\n      <td>HTĐ</td>\n      <td><code>take place</code></td>\n      <td>diễn ra (lịch sự kiện)</td>\n      <td><span class=\"lp-ex\">The annual shareholder briefing takes place next Thursday at nine.</span></td>\n    </tr>\n    <tr>\n      <td>HTĐ</td>\n      <td><code>until + S + V(HTĐ)</code></td>\n      <td>cho đến khi...</td>\n      <td><span class=\"lp-ex\">Wait at reception until an escort arrives to guide you upstairs.</span></td>\n    </tr>\n    <tr>\n      <td>HTTD</td>\n      <td><code>at the moment</code></td>\n      <td>ngay lúc này</td>\n      <td><span class=\"lp-ex\">All customer service agents are assisting other callers at the moment.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người Việt về Hiện tại đơn &amp; Tiếp diễn</h2>\n<p>Tránh ngay 5 lỗi phổ biến này khi làm bài thi cũng như viết email công việc hàng ngày:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai thường gặp</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ We will ship the order when payment will clear.</del></td>\n      <td><span class=\"lp-ex\">We will ship the order when payment clears.</span></td>\n      <td>Mệnh đề thời gian sau <code>when</code> không dùng <code>will</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ The new software is including three reporting tools.</del></td>\n      <td><span class=\"lp-ex\">The new software includes three reporting tools.</span></td>\n      <td><code>Include</code> là động từ trạng thái, không chia tiếp diễn.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Our department currently reviewing vendor contracts.</del></td>\n      <td><span class=\"lp-ex\">Our department is currently reviewing vendor contracts.</span></td>\n      <td>Thì tiếp diễn bắt buộc có trợ động từ <code>is/are</code> trước <code>V-ing</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ A list of qualified candidates are on your desk.</del></td>\n      <td><span class=\"lp-ex\">A list of qualified candidates is on your desk.</span></td>\n      <td>Chủ ngữ chính trước <code>of</code> là <code>A list</code> (số ít) → dùng <code>is</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Our store open at eight o'clock every morning.</del></td>\n      <td><span class=\"lp-ex\">Our store opens at eight o'clock every morning.</span></td>\n      <td>Chủ ngữ số ít <code>Our store</code> ở Hiện tại đơn phải thêm <code>-s</code>.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<ol>\n  <li><strong>Bước 1 — Soi liên từ &amp; trạng từ:</strong> Có <code>when/once/until/as soon as/if</code> hoặc <code>every/regularly/schedule</code> → Hiện tại đơn. Có <code>currently/temporarily/right now</code> → Tiếp diễn.</li>\n  <li><strong>Bước 2 — Lọc Động từ trạng thái:</strong> Thấy <code>contain</code>, <code>include</code>, <code>belong</code>, <code>own</code>, <code>consist</code>, <code>prefer</code> → loại dạng <code>be + V-ing</code>.</li>\n  <li><strong>Bước 3 — Kiểm tra Hòa hợp Chủ–Vị:</strong> Gọt cụm giới từ sau chủ ngữ để chia đúng số ít hay số nhiều.</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">Our customer support team will email you a tracking link as soon as the courier _____ up your parcel.</span>\n  (A) pick &nbsp;|&nbsp; (B) picks &nbsp;|&nbsp; (C) will pick &nbsp;|&nbsp; (D) picking<br>\n  <em>Đáp án:</em> <strong>(B) picks</strong> — Sau <code>as soon as</code> dùng Hiện tại đơn; chủ ngữ số ít <code>the courier</code> chọn <code>picks</code>. Câu chuẩn: <span class=\"lp-ex\">Our team will email you a tracking link as soon as the courier picks up your parcel.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">At the moment, civil engineers _____ the structural integrity of the north warehouse roof.</span>\n  (A) inspect &nbsp;|&nbsp; (B) inspects &nbsp;|&nbsp; (C) are inspecting &nbsp;|&nbsp; (D) will inspect<br>\n  <em>Đáp án:</em> <strong>(C) are inspecting</strong> — Dấu hiệu <code>At the moment</code> đi với Hiện tại tiếp diễn số nhiều. Câu chuẩn: <span class=\"lp-ex\">At the moment, civil engineers are inspecting the warehouse roof.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">This compact warranty booklet _____ all maintenance guidelines for the latest espresso machine series.</span>\n  (A) is containing &nbsp;|&nbsp; (B) contain &nbsp;|&nbsp; (C) contains &nbsp;|&nbsp; (D) containing<br>\n  <em>Đáp án:</em> <strong>(C) contains</strong> — <code>Contain</code> không chia tiếp diễn; chủ ngữ số ít thêm <code>-s</code>. Câu chuẩn: <span class=\"lp-ex\">This compact warranty booklet contains all maintenance guidelines.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">The quality of incoming raw textiles _____ carefully before production begins on the main floor.</span>\n  (A) verify &nbsp;|&nbsp; (B) is verified &nbsp;|&nbsp; (C) are verified &nbsp;|&nbsp; (D) verifying<br>\n  <em>Đáp án:</em> <strong>(B) is verified</strong> — Chủ ngữ chính là <code>The quality</code> (số ít), chia bị động Hiện tại đơn. Câu chuẩn: <span class=\"lp-ex\">The quality of incoming textiles is verified carefully before production begins.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">Per the official transit timetable, the final express shuttle to Terminal Two _____ at midnight tonight.</span>\n  (A) leave &nbsp;|&nbsp; (B) is leaving &nbsp;|&nbsp; (C) leaves &nbsp;|&nbsp; (D) left<br>\n  <em>Đáp án:</em> <strong>(C) leaves</strong> — Lịch trình phương tiện công cộng chia Hiện tại đơn <code>leaves</code>. Câu chuẩn: <span class=\"lp-ex\">The final express shuttle to Terminal Two leaves at midnight tonight.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. Khi nào dùng Hiện tại đơn (Present Simple)?",
        "bullets": [
          "Diễn tả chính sách, quy trình định kỳ, sự thật hiển nhiên của công ty (every week, routinely, regularly, annually, always, typically).",
          "Diễn tả lịch trình/thời gian biểu cố định trong tương lai của phương tiện, sự kiện (The express train departs at 7:15 A.M. tomorrow).",
          "QUY TẮC VÀNG TOEIC: Trong mệnh đề thời gian & điều kiện (when, before, after, until, as soon as, if) nói về tương lai, dùng HIỆN TẠI ĐƠN thay cho will."
        ]
      },
      {
        "heading": "2. Khi nào dùng Hiện tại tiếp diễn (Present Continuous) & Ứng dụng Part 1?",
        "bullets": [
          "Hành động đang diễn ra tại thời điểm nói hoặc dự án tạm thời đang tiến hành (currently, right now, at present, at the moment, this quarter).",
          "Trong Listening Part 1: dùng S + is/are + V-ing cho hành động người đang làm (A worker is inspecting a machine) và cẩn thận bẫy is/are + being + V-ed (chỉ đúng khi có người đang thực hiện trong tranh).",
          "Động từ trạng thái (belong, consist, own, know, prefer, contain, include) KHÔNG chia tiếp diễn."
        ]
      }
    ],
    "examples": [
      {
        "en": "The shuttle bus to the industrial park <b>departs</b> every twenty minutes from the main gate.",
        "vi": "Xe buýt trung chuyển đến khu công nghiệp khởi hành 20 phút một chuyến từ cổng chính.",
        "note": "Lịch trình lặp lại (every twenty minutes) -> chia hiện tại đơn số ít departs."
      },
      {
        "en": "Our engineering team <b>is currently testing</b> a prototype of the waterproof smart lock.",
        "vi": "Đội kỹ sư của chúng tôi hiện đang thử nghiệm nguyên mẫu khóa thông minh chống nước.",
        "note": "Dấu hiệu currently diễn tả dự án đang tiến hành -> is currently testing."
      },
      {
        "en": "Please notify the reception desk as soon as the visiting delegates <b>arrive</b>.",
        "vi": "Vui lòng báo cho quầy lễ tân ngay khi phái đoàn khách mời đến nơi.",
        "note": "Sau liên từ thời gian as soon as nói về tương lai, chia hiện tại đơn (arrive), không dùng will arrive."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The package is containing all the signed warranty certificates.",
        "right": "The package <b>contains</b> all the signed warranty certificates.",
        "exp": "Contain là động từ chỉ trạng thái (chứa đựng), không chia ở thì tiếp diễn."
      },
      {
        "wrong": "We will release the press statement once the CEO will sign the agreement.",
        "right": "We will release the press statement once the CEO <b>signs</b> the agreement.",
        "exp": "Mệnh đề phụ chỉ thời gian (once/when/until/as soon as) không dùng will mà chia hiện tại đơn."
      }
    ],
    "quiz": [
      {
        "q": "Our logistics division _____ over 2,000 international parcels through the Frankfurt hub every week.",
        "qVi": "Bộ phận hậu cần của chúng tôi _____ hơn 2.000 bưu kiện quốc tế qua trung tâm Frankfurt mỗi tuần.",
        "opts": [
          "process",
          "processed",
          "is processing",
          "processes"
        ],
        "optsVi": [
          "xử lý (HTĐ số nhiều)",
          "đã xử lý (QKĐ)",
          "đang xử lý (HTTD)",
          "xử lý (HTĐ số ít)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (processes). Dấu hiệu every week chỉ tần suất lặp lại đều đặn -> chia hiện tại đơn; chủ ngữ số ít Our logistics division cần thêm -es. Loại A (thiếu -es), C (tiếp diễn) và B (quá khứ)."
      },
      {
        "q": "The human resources team is _____ interviewing candidates for the regional sales director opening.",
        "qVi": "Đội ngũ nhân sự _____ đang phỏng vấn các ứng viên cho vị trí giám đốc kinh doanh khu vực.",
        "opts": [
          "yesterday",
          "currently",
          "ago",
          "soon"
        ],
        "optsVi": [
          "hôm qua (Adv quá khứ)",
          "hiện đang (Adv hiện tại)",
          "trước đây (Adv quá khứ)",
          "sớm thôi (Adv tương lai)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (currently). Thì hiện tại tiếp diễn (is ... interviewing) đi cặp kinh điển với trạng từ currently (hiện đang). Loại A, C (quá khứ đơn) và D (tương lai)."
      },
      {
        "q": "According to the revised itinerary, the morning flight to Osaka _____ at 8:40 A.M. tomorrow.",
        "qVi": "Theo lịch trình điều chỉnh, chuyến bay buổi sáng đi Osaka _____ lúc 8 giờ 40 sáng mai.",
        "opts": [
          "depart",
          "departed",
          "departs",
          "has departed"
        ],
        "optsVi": [
          "khởi hành (HTĐ số nhiều)",
          "đã khởi hành (QKĐ)",
          "khởi hành (HTĐ số ít)",
          "đã khởi hành (HTHT)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (departs). Lịch trình cố định của chuyến bay/tàu xe chia ở thì hiện tại đơn dù có từ tomorrow; chủ ngữ số ít the morning flight đi với departs. Loại A (sai chủ ngữ số ít), B và D (quá khứ/hoàn thành)."
      },
      {
        "q": "Please wait in the conference lounge until the technical crew _____ setting up the projector.",
        "qVi": "Vui lòng đợi ở phòng chờ hội nghị cho đến khi đội kỹ thuật _____ việc lắp đặt máy chiếu.",
        "opts": [
          "finishes",
          "finished",
          "will finish",
          "finishing"
        ],
        "optsVi": [
          "hoàn tất (HTĐ số ít)",
          "đã hoàn tất (QKĐ)",
          "sẽ hoàn tất (TLĐ)",
          "đang hoàn tất (V-ing)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (finishes). Trong mệnh đề thời gian bắt đầu bằng until mang nghĩa tương lai, bắt buộc chia hiện tại đơn (finishes cho chủ ngữ số ít the technical crew). Loại C (không dùng will sau until), B (quá khứ) và D (V-ing)."
      },
      {
        "q": "The newly released training kit _____ three reference manuals and an access card.",
        "qVi": "Bộ tài liệu đào tạo mới phát hành _____ ba sách hướng dẫn tham khảo và một thẻ ra vào.",
        "opts": [
          "is consisting of",
          "consisting of",
          "consist of",
          "consists of"
        ],
        "optsVi": [
          "đang bao gồm (HTTD)",
          "bao gồm (V-ing)",
          "bao gồm (HTĐ số nhiều)",
          "bao gồm (HTĐ số ít)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (consists of). Consist of (bao gồm) là động từ trạng thái nên không chia tiếp diễn; chủ ngữ số ít training kit đi với consists of. Loại A (sai tiếp diễn), C (sai hòa hợp số ít) và B (V-ing)."
      },
      {
        "q": "Because the downtown headquarters is undergoing renovation, several departments _____ temporarily from the west annex.",
        "qVi": "Vì trụ sở chính ở trung tâm đang được cải tạo, một số phòng ban _____ tạm thời tại khu nhà phụ phía tây.",
        "opts": [
          "operate",
          "are operating",
          "operated",
          "will have operated"
        ],
        "optsVi": [
          "hoạt động (HTĐ)",
          "đang hoạt động (HTTD)",
          "đã hoạt động (QKĐ)",
          "sẽ đã hoạt động (TLHT)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (are operating). Từ khóa temporarily (tạm thời) và vế đầu is undergoing renovation diễn tả hoạt động tạm thời đang diễn ra -> hiện tại tiếp diễn are operating. Loại A (thói quen lâu dài), C (quá khứ) và D (tương lai hoàn thành)."
      }
    ]
  },
  {
    "id": "tg_09",
    "order": 9,
    "level": 1,
    "unitTitle": "Chặng 1 • Lấy gốc Từ loại & 6 Thì cơ bản (0–350)",
    "category": "Thì & Bị động",
    "partTag": "Part 5–6",
    "title": "Quá khứ đơn & Tương lai đơn",
    "speedTip": "Mẹo 5 giây: Thấy mốc thời gian đã chấm dứt (yesterday, last week/year, ... ago, in 2022, previously) -> Quá khứ đơn (V-ed/V2); thấy mốc sắp tới (next month, tomorrow, soon, starting Monday, upcoming) -> Tương lai đơn (will + V-bare).",
    "formula": "QKĐ: S + V2/V-ed  |  TLĐ: S + will + V-bare (hoặc S + be going to + V-bare)",
    "summary": "Quá khứ đơn và Tương lai đơn chiếm tỷ trọng lớn trong Email công việc và Thông báo TOEIC Part 5–6. Chỉ cần xác định đúng trạng từ chỉ thời gian và quy tắc động từ nguyên mẫu sau will là bạn chốt đáp án cực nhanh.",
    "lectureHtml": "<h2>1. Bản chất &amp; Phản xạ 5 giây: Quá khứ đơn &amp; Tương lai đơn</h2>\n<p>Trong email, biên bản họp và thông báo chính sách TOEIC Part 5–6, <strong>Quá khứ đơn (Past Simple)</strong> xác định việc đã khép lại hẳn, còn <strong>Tương lai đơn (Future Simple)</strong> diễn tả kế hoạch và cam kết sắp tới. Hai thì này chứa hai bẫy rất hay thi: ranh giới với Hiện tại hoàn thành khi có mốc quá khứ cụ thể, và lỗi chia sai động từ sau <code>will</code>.</p>\n<p>Phản xạ 5 giây: Phóng mắt tới <strong>trạng từ chỉ thời gian</strong> ở đầu hoặc cuối câu! Thấy mốc đã chấm dứt (<code>yesterday</code>, <code>last week</code>, <code>ago</code>, <code>in 2019</code>, <code>previously</code>) → <strong>Quá khứ đơn (<code>V2/V-ed</code>)</strong>. Thấy mốc sắp tới (<code>tomorrow</code>, <code>next quarter</code>, <code>soon</code>, <code>shortly</code>, <code>effective May 1</code>, <code>upcoming</code>) → <strong>Tương lai đơn (<code>will + V-bare</code>)</strong>.</p>\n\n<h3>2 nguyên tắc cốt lõi chốt Quá khứ đơn vs Tương lai đơn</h3>\n<ul>\n  <li><strong>Mốc quá khứ CỤ THỂ = Khóa chết Quá khứ đơn:</strong> Có năm cũ (<code>in 2021</code>), <code>last + thời gian</code> hay <code>ago</code> là tuyệt đối không dùng Hiện tại hoàn thành. Ví dụ: <span class=\"lp-ex\">Our company opened its first European branch in Zurich in 2018.</span></li>\n  <li><strong>Sau <code>will</code> luôn là Động từ nguyên mẫu (<code>V-bare</code>):</strong> Dù có trạng từ chen giữa cũng không thêm <code>-s/-ed</code>; bị động là <code>will be + V3</code>. Ví dụ: <span class=\"lp-ex\">The revised travel policy will take effect on June first.</span></li>\n</ul>\n\n<h3>Mẹo Nghe (Part 1–3) &amp; Phát âm đuôi <code>-ed</code> + Bất quy tắc</h3>\n<ul>\n  <li><strong>3 cách đọc <code>-ed</code>:</strong> <span class=\"lp-ipa\">/t/</span> (<span class=\"lp-ex\">worked</span>, <span class=\"lp-ex\">shipped</span>), <span class=\"lp-ipa\">/d/</span> (<span class=\"lp-ex\">signed</span>, <span class=\"lp-ex\">approved</span>), và <span class=\"lp-ipa\">/ɪd/</span> sau <span class=\"lp-ipa\">/t, d/</span> (<span class=\"lp-ex\">submitted</span> <span class=\"lp-ipa\">/səbˈmɪtɪd/</span>, <span class=\"lp-ex\">updated</span> <span class=\"lp-ipa\">/ˌʌpˈdeɪtɪd/</span>).</li>\n  <li><strong>Cặp bất quy tắc dễ nhầm:</strong> <code>lead</code> <span class=\"lp-ipa\">/liːd/</span> → <code>led</code> <span class=\"lp-ipa\">/led/</span>; <code>read</code> <span class=\"lp-ipa\">/riːd/</span> → <code>read</code> <span class=\"lp-ipa\">/red/</span>; dạng rút gọn <code>I'll</code> <span class=\"lp-ipa\">/aɪl/</span>, <code>we'll</code> <span class=\"lp-ipa\">/wiːl/</span>.</li>\n</ul>\n\n<h2>2. Bảng Công thức, Từ khóa &amp; Bất quy tắc hay thi ETS</h2>\n<p>Nắm chắc bảng đối chiếu công thức chủ động/bị động và danh sách động từ bất quy tắc tần suất cao dưới đây để xử lý nhanh cả Part 5 lẫn Part 6:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Tiêu chí</th>\n      <th>Quá khứ đơn (Past Simple)</th>\n      <th>Tương lai đơn (Future Simple)</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><strong>Chủ động</strong></td>\n      <td><code>S + V2/V-ed</code> (<code>didn't + V-bare</code>)</td>\n      <td><code>S + will + V-bare</code></td>\n    </tr>\n    <tr>\n      <td><strong>Bị động</strong></td>\n      <td><code>S + was/were + V3</code></td>\n      <td><code>S + will be + V3</code></td>\n    </tr>\n    <tr>\n      <td><strong>Từ khóa thời gian</strong></td>\n      <td><code>yesterday</code>, <code>last week</code>, <code>ago</code>, <code>in 2020</code>, <code>previously</code>, <code>formerly</code></td>\n      <td><code>tomorrow</code>, <code>next month</code>, <code>soon</code>, <code>shortly</code>, <code>starting Monday</code>, <code>effective May 1</code></td>\n    </tr>\n    <tr>\n      <td><strong>Bất quy tắc tủ</strong></td>\n      <td><code>began</code>, <code>held</code>, <code>led</code>, <code>chose</code>, <code>rose</code>, <code>drew</code>, <code>sought</code>, <code>paid</code></td>\n      <td>Giữ nguyên <code>V-bare</code> sau <code>will</code> (<code>will hold</code>, <code>will seek</code>)</td>\n    </tr>\n    <tr>\n      <td><strong>Ví dụ chuẩn ETS</strong></td>\n      <td><span class=\"lp-ex\">Meridian Bank acquired two regional credit unions in 2022.</span></td>\n      <td><span class=\"lp-ex\">A certified engineer will inspect your ventilation unit tomorrow morning.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Cẩn thận hai cụm từ khóa \"giả dạng\" &amp; Cấu trúc <code>be going to</code></h3>\n<ul>\n  <li><strong><code>Previously / Formerly</code> (trước đây — đã dứt → Quá khứ đơn) vs <code>Over the past + số năm</code> (trong ... năm qua → Hiện tại hoàn thành):</strong> <span class=\"lp-ex\">Previously, Mr. Kim worked as a senior auditor in Seoul.</span></li>\n  <li><strong><code>Prior to + N / V-ing</code> (trước khi...):</strong> Thường gắn với mốc sự kiện quá khứ đã khép lại: <span class=\"lp-ex\">Prior to joining our firm, Ms. Ortiz managed a retail chain in Madrid.</span></li>\n  <li><strong><code>Be going to + V-bare</code>:</strong> Diễn đạt kế hoạch đã lên lịch sẵn trước thời điểm thông báo trong văn bản công sở: <span class=\"lp-ex\">The city council is going to renovate the central subway concourse next summer.</span></li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Thông báo &amp; Hợp đồng (Part 5–6–7)</h2>\n<ul>\n  <li><strong>Trong Email xử lý đơn hàng (Part 6):</strong> Câu đầu tường thuật việc đã nhận hoặc sự cố đã xảy ra (Quá khứ đơn), câu sau cam kết bước giải quyết tiếp theo (Tương lai đơn): <span class=\"lp-ex\">We received your damaged shipment report yesterday afternoon. Our fulfillment desk will dispatch a replacement unit tomorrow morning.</span></li>\n  <li><strong>Trong Thông báo chính sách mới (Memo):</strong> Mở đầu bằng <code>Effective + Ngày</code> hoặc <code>Starting + Thứ/Tháng</code> đi kèm động từ Tương lai đơn chủ động hoặc bị động: <span class=\"lp-ex\">Effective July first, all visitor parking permits will be issued electronically at the gate.</span></li>\n  <li><strong>Trong Tiểu sử nhân sự &amp; Lịch sử doanh nghiệp (Part 7):</strong> Các cột mốc năm sự nghiệp trước đây dùng Quá khứ đơn, trong khi định hướng mở rộng dùng Tương lai đơn: <span class=\"lp-ex\">She directed global logistics in Singapore from 2016 to 2021, and she will oversee our European hubs next year.</span></li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS về Quá khứ đơn &amp; Tương lai đơn</h2>\n\n<blockquote>\n  <strong>Bẫy 1 — Dùng Hiện tại hoàn thành khi câu đã có Mốc quá khứ cụ thể (<code>last Thursday / in 2021</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The legal compliance department _____ the updated vendor code of conduct last Thursday.</span>\n  (A) has published &nbsp;|&nbsp; (B) published &nbsp;|&nbsp; (C) publishes &nbsp;|&nbsp; (D) will publish<br>\n  <strong>Mổ xẻ:</strong> Nhiều thí sinh thấy sắc thái tin tức mới liền chọn (A) <code>has published</code>! Nhưng cuối câu có mốc thời gian <code>last Thursday</code> đã chấm dứt hoàn toàn nên bắt buộc dùng Quá khứ đơn <strong>(B) published</strong>: <span class=\"lp-ex\">The legal compliance department published the updated code of conduct last Thursday.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Chen trạng từ vào giữa <code>will _____ V</code> rồi chia nhầm đuôi <code>-s</code></strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The newly appointed regional director will officially _____ her duties at the Chicago office next Monday.</span>\n  (A) assumes &nbsp;|&nbsp; (B) assumed &nbsp;|&nbsp; (C) assume &nbsp;|&nbsp; (D) assuming<br>\n  <strong>Mổ xẻ:</strong> Trạng từ <code>officially</code> xen giữa làm bạn quên chữ <code>will</code> đứng trước và chọn nhầm (A) <code>assumes</code> theo chủ ngữ số ít! Sau trợ động từ <code>will</code> bắt buộc là động từ nguyên mẫu không chia <strong>(C) assume</strong>: <span class=\"lp-ex\">The newly appointed director will officially assume her duties next Monday.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Câu tường thuật có động từ chính Quá khứ + cam kết Tương lai</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Yesterday, the general contractor assured municipal officials that the pedestrian bridge _____ on schedule next spring.</span>\n  (A) opens &nbsp;|&nbsp; (B) opened &nbsp;|&nbsp; (C) will open &nbsp;|&nbsp; (D) has opened<br>\n  <strong>Mổ xẻ:</strong> Đừng nhìn <code>Yesterday</code> ở đầu câu mà ép cả mệnh đề sau về quá khứ! Mệnh đề sau <code>that</code> mang mốc tương lai rõ ràng <code>next spring</code> nên vẫn dùng <strong>(C) will open</strong>: <span class=\"lp-ex\">The contractor assured officials that the bridge will open on schedule next spring.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Chia nhầm dạng Bất quy tắc (<code>lead → led</code>, <code>pay → paid</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Prior to transferring to our Tokyo branch, Ms. Cho _____ the product redesign team for two years.</span>\n  (A) leads &nbsp;|&nbsp; (B) lead &nbsp;|&nbsp; (C) led &nbsp;|&nbsp; (D) leading<br>\n  <strong>Mổ xẻ:</strong> Cụm <code>Prior to transferring</code> xác định giai đoạn làm việc cũ đã chấm dứt; quá khứ đơn của <code>lead</code> là <strong>(C) led</strong> (chứ không giữ nguyên như <code>read/cost</code>): <span class=\"lp-ex\">Ms. Cho led the product redesign team for two years.</span>\n</blockquote>\n\n<h2>5. Bảng 12 Cụm Động từ &amp; Mốc Thời gian chuẩn ETS</h2>\n<p>Ghi nhớ 12 cụm ngữ cảnh sau để bắt trọn tín hiệu Quá khứ đơn và Tương lai đơn trong vòng 3 giây:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Thì</th>\n      <th>Cụm từ khóa ETS</th>\n      <th>Nghĩa thương mại</th>\n      <th>Ví dụ ngữ cảnh thực tế</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td>Quá khứ</td>\n      <td><code>founded in + Năm</code></td>\n      <td>thành lập vào năm...</td>\n      <td><span class=\"lp-ex\">Crestline Logistics was founded in 1998 as a family courier business.</span></td>\n    </tr>\n    <tr>\n      <td>Quá khứ</td>\n      <td><code>prior to + N / V-ing</code></td>\n      <td>trước khi...</td>\n      <td><span class=\"lp-ex\">Prior to becoming CFO, Mr. Alvarez worked in investment banking.</span></td>\n    </tr>\n    <tr>\n      <td>Quá khứ</td>\n      <td><code>earlier this morning</code></td>\n      <td>sáng sớm hôm nay</td>\n      <td><span class=\"lp-ex\">Our procurement office placed the bulk paper order earlier this morning.</span></td>\n    </tr>\n    <tr>\n      <td>Quá khứ</td>\n      <td><code>formerly served as</code></td>\n      <td>trước đây từng làm</td>\n      <td><span class=\"lp-ex\">Dr. Patel formerly served as lead chemist at a Zurich institute.</span></td>\n    </tr>\n    <tr>\n      <td>Quá khứ</td>\n      <td><code>several months ago</code></td>\n      <td>cách đây vài tháng</td>\n      <td><span class=\"lp-ex\">The factory upgraded its air filtration units several months ago.</span></td>\n    </tr>\n    <tr>\n      <td>Tương lai</td>\n      <td><code>effective + Ngày</code></td>\n      <td>có hiệu lực từ ngày...</td>\n      <td><span class=\"lp-ex\">Effective August first, overtime rates will increase by ten percent.</span></td>\n    </tr>\n    <tr>\n      <td>Tương lai</td>\n      <td><code>starting next month</code></td>\n      <td>bắt đầu từ tháng tới</td>\n      <td><span class=\"lp-ex\">Starting next month, all invoices will be sent digitally.</span></td>\n    </tr>\n    <tr>\n      <td>Tương lai</td>\n      <td><code>contact you shortly</code></td>\n      <td>sẽ sớm liên hệ bạn</td>\n      <td><span class=\"lp-ex\">A dedicated account representative will contact you shortly.</span></td>\n    </tr>\n    <tr>\n      <td>Tương lai</td>\n      <td><code>take effect soon</code></td>\n      <td>sẽ sớm có hiệu lực</td>\n      <td><span class=\"lp-ex\">The revised warehouse security rules will take effect next Monday.</span></td>\n    </tr>\n    <tr>\n      <td>Tương lai</td>\n      <td><code>for the upcoming quarter</code></td>\n      <td>cho quý sắp tới</td>\n      <td><span class=\"lp-ex\">Management will announce the hiring budget for the upcoming quarter.</span></td>\n    </tr>\n    <tr>\n      <td>Quá khứ</td>\n      <td><code>reached an agreement</code></td>\n      <td>đã đạt được thỏa thuận</td>\n      <td><span class=\"lp-ex\">Both labor unions reached a three-year wage agreement yesterday evening.</span></td>\n    </tr>\n    <tr>\n      <td>Tương lai</td>\n      <td><code>in the near future</code></td>\n      <td>trong tương lai gần</td>\n      <td><span class=\"lp-ex\">The company will open two additional retail outlets in the near future.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người Việt về Quá khứ đơn &amp; Tương lai đơn</h2>\n<p>Kiểm tra 5 lỗi sai thường gặp dưới đây để viết chuẩn ngữ pháp và không mất điểm oan trong Part 5–6:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai thường gặp</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ We have signed the lease agreement two days ago.</del></td>\n      <td><span class=\"lp-ex\">We signed the lease agreement two days ago.</span></td>\n      <td>Có mốc quá khứ <code>ago</code> phải dùng Quá khứ đơn.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Our technician will arrives before ten o'clock tomorrow.</del></td>\n      <td><span class=\"lp-ex\">Our technician will arrive before ten o'clock tomorrow.</span></td>\n      <td>Sau <code>will</code> là động từ nguyên mẫu không chia <code>-s</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Did the director approved the budget yesterday?</del></td>\n      <td><span class=\"lp-ex\">Did the director approve the budget yesterday?</span></td>\n      <td>Đã dùng trợ động từ <code>Did</code> thì động từ chính trả về nguyên mẫu.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Ms. Park leaded the audit team last year.</del></td>\n      <td><span class=\"lp-ex\">Ms. Park led the audit team last year.</span></td>\n      <td>Quá khứ bất quy tắc của <code>lead</code> là <code>led</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ The shipment will deliver to your office next Tuesday.</del></td>\n      <td><span class=\"lp-ex\">The shipment will be delivered to your office next Tuesday.</span></td>\n      <td>Chủ ngữ vật <code>shipment</code> dùng bị động <code>will be delivered</code>.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<p>Áp dụng đều đặn 3 bước tốc độ sau cho mọi câu hỏi chia thì Quá khứ đơn và Tương lai đơn:</p>\n<ol>\n  <li><strong>Bước 1 — Quét từ khóa thời gian:</strong> Thấy mốc đã qua (<code>yesterday</code>, <code>last</code>, <code>ago</code>, <code>in + năm cũ</code>) → Quá khứ đơn. Thấy mốc tương lai (<code>tomorrow</code>, <code>next</code>, <code>soon</code>, <code>effective</code>) → Tương lai đơn.</li>\n  <li><strong>Bước 2 — Kiểm tra Chủ động vs Bị động:</strong> Chủ ngữ vật không có tân ngữ sau → <code>was/were + V3</code> hoặc <code>will be + V3</code>.</li>\n  <li><strong>Bước 3 — Rà bẫy nguyên mẫu &amp; Bất quy tắc:</strong> Sau <code>will</code> luôn chọn <code>V-bare</code>; kiểm tra kỹ V2 bất quy tắc (<code>led</code>, <code>held</code>, <code>rose</code>, <code>paid</code>).</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">Last month, Veridian Pharma _____ a three-year supply contract with a Swiss laboratory equipment maker.</span>\n  (A) has signed &nbsp;|&nbsp; (B) signed &nbsp;|&nbsp; (C) signs &nbsp;|&nbsp; (D) will sign<br>\n  <em>Đáp án:</em> <strong>(B) signed</strong> — Có mốc quá khứ <code>Last month</code> nên chia Quá khứ đơn. Câu chuẩn: <span class=\"lp-ex\">Last month, Veridian Pharma signed a three-year supply contract.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">Starting next Monday, all overnight security guards _____ digital keycards instead of metal keys.</span>\n  (A) carries &nbsp;|&nbsp; (B) carried &nbsp;|&nbsp; (C) will carry &nbsp;|&nbsp; (D) carrying<br>\n  <em>Đáp án:</em> <strong>(C) will carry</strong> — Dấu hiệu tương lai <code>Starting next Monday</code> chọn <code>will carry</code>. Câu chuẩn: <span class=\"lp-ex\">All overnight security guards will carry digital keycards starting next Monday.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">The renovated flagship store in downtown Osaka officially _____ its doors to shoppers two weeks ago.</span>\n  (A) open &nbsp;|&nbsp; (B) opened &nbsp;|&nbsp; (C) has opened &nbsp;|&nbsp; (D) will open<br>\n  <em>Đáp án:</em> <strong>(B) opened</strong> — Có <code>two weeks ago</code> nên chia Quá khứ đơn. Câu chuẩn: <span class=\"lp-ex\">The renovated flagship store opened its doors two weeks ago.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">Due to rising demand, our customer care center will promptly _____ its weekend phone support hours next quarter.</span>\n  (A) extends &nbsp;|&nbsp; (B) extended &nbsp;|&nbsp; (C) extending &nbsp;|&nbsp; (D) extend<br>\n  <em>Đáp án:</em> <strong>(D) extend</strong> — Sau <code>will</code> + trạng từ dùng nguyên mẫu <code>extend</code>. Câu chuẩn: <span class=\"lp-ex\">Our customer care center will promptly extend its weekend support hours next quarter.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">Effective May first, all travel reimbursement claims _____ only through the new mobile expense portal.</span>\n  (A) will process &nbsp;|&nbsp; (B) processed &nbsp;|&nbsp; (C) will be processed &nbsp;|&nbsp; (D) are processing<br>\n  <em>Đáp án:</em> <strong>(C) will be processed</strong> — Dấu hiệu tương lai + chủ ngữ vật không có tân ngữ sau → bị động tương lai. Câu chuẩn: <span class=\"lp-ex\">All travel reimbursement claims will be processed through the mobile portal.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. Quá khứ đơn (Past Simple): Chốt mốc đã hoàn toàn chấm dứt",
        "bullets": [
          "Dấu hiệu nhận diện chắc chắn: yesterday, last night/week/month/quarter/year, two days ago, in 2021, formerly, previously, earlier this morning.",
          "Khi trong câu có sự kiện lịch sử của công ty đã khép lại (founded in 1998, acquired last spring), luôn chọn Quá khứ đơn (KHÔNG dùng Hiện tại hoàn thành với mốc quá khứ cụ thể).",
          "Lưu ý bất quy tắc hay gặp trong TOEIC: begin -> began, hold -> held, rise -> rose, lead -> led, choose -> chose, pay -> paid, send -> sent, draw -> drew."
        ]
      },
      {
        "heading": "2. Tương lai đơn (Future Simple): Kế hoạch, thông báo & cam kết công sở",
        "bullets": [
          "Dấu hiệu nhận diện chắc chắn: tomorrow, next week/quarter/year, in the near future, soon, shortly, starting next Monday, effective May 1, upcoming.",
          "Cấu trúc chủ động: will + V-bare (nguyên mẫu không to); bị động: will be + V3/V-ed.",
          "Thường xuất hiện trong thông báo chính sách mới (The new policy will take effect on July 1) và cam kết dịch vụ (A technician will contact you shortly)."
        ]
      }
    ],
    "examples": [
      {
        "en": "Meridian Electronics <b>opened</b> its first European distribution center in Rotterdam in 2019.",
        "vi": "Meridian Electronics đã mở trung tâm phân phối đầu tiên tại châu Âu ở Rotterdam vào năm 2019.",
        "note": "Có mốc năm cụ thể trong quá khứ (in 2019) -> dùng Quá khứ đơn opened."
      },
      {
        "en": "Effective next Monday, all parking passes <b>will require</b> electronic verification at the gate.",
        "vi": "Có hiệu lực từ thứ Hai tới, tất cả thẻ đỗ xe sẽ yêu cầu xác thực điện tử tại cổng.",
        "note": "Dấu hiệu tương lai Effective next Monday -> dùng will + V-bare (will require)."
      },
      {
        "en": "Ms. Cho <b>led</b> the product redesign initiative before transferring to the Tokyo branch.",
        "vi": "Cô Cho đã dẫn dắt sáng kiến thiết kế lại sản phẩm trước khi chuyển sang chi nhánh Tokyo.",
        "note": "Quá khứ đơn của động từ bất quy tắc lead là led (không phải leaded)."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The accounting team has finalized the tax audit last Friday.",
        "right": "The accounting team <b>finalized</b> the tax audit last Friday.",
        "exp": "Khi có mốc quá khứ cụ thể (last Friday), tuyệt đối không dùng Hiện tại hoàn thành mà phải dùng Quá khứ đơn."
      },
      {
        "wrong": "The courier will delivers the replacement parts before noon tomorrow.",
        "right": "The courier <b>will deliver</b> the replacement parts before noon tomorrow.",
        "exp": "Sau trợ động từ will luôn là động từ nguyên mẫu không chia -s/-es (deliver)."
      }
    ],
    "quiz": [
      {
        "q": "Northstar Textiles _____ its annual shareholder meeting at the Grand Pavilion last Tuesday.",
        "qVi": "Northstar Textiles _____ cuộc họp cổ đông thường niên tại Grand Pavilion vào thứ Ba tuần trước.",
        "opts": [
          "holds",
          "will hold",
          "held",
          "has held"
        ],
        "optsVi": [
          "tổ chức (HTĐ)",
          "sẽ tổ chức (TLĐ)",
          "đã tổ chức (QKĐ)",
          "đã tổ chức (HTHT)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (held). Mốc thời gian quá khứ cụ thể last Tuesday bắt buộc dùng Quá khứ đơn (quá khứ của hold là held). Loại A (hiện tại), B (tương lai) và D (hiện tại hoàn thành không đi với mốc last Tuesday)."
      },
      {
        "q": "Starting next quarter, our customer care line _____ extended support hours on weekends.",
        "qVi": "Bắt đầu từ quý tới, đường dây chăm sóc khách hàng của chúng tôi _____ giờ hỗ trợ kéo dài vào cuối tuần.",
        "opts": [
          "will offer",
          "offered",
          "has offered",
          "offering"
        ],
        "optsVi": [
          "sẽ cung cấp (TLĐ)",
          "đã cung cấp (QKĐ)",
          "đã cung cấp (HTHT)",
          "đang cung cấp (V-ing)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (will offer). Cụm Starting next quarter (bắt đầu từ quý tới) chỉ thời điểm tương lai -> chọn Tương lai đơn will offer. Loại B (quá khứ), C (hiện tại hoàn thành) và D (V-ing)."
      },
      {
        "q": "Several independent agencies _____ the new pharmaceutical compound three years ago.",
        "qVi": "Một vài cơ quan độc lập _____ hợp chất dược phẩm mới này cách đây ba năm.",
        "opts": [
          "evaluate",
          "evaluated",
          "will evaluate",
          "have evaluated"
        ],
        "optsVi": [
          "đánh giá (HTĐ)",
          "đã đánh giá (QKĐ)",
          "sẽ đánh giá (TLĐ)",
          "đã đánh giá (HTHT)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (evaluated). Dấu hiệu three years ago là mốc quá khứ đã chấm dứt -> chọn Quá khứ đơn evaluated. Loại A (hiện tại), C (tương lai) và D (hiện tại hoàn thành)."
      },
      {
        "q": "A certified technician _____ to your office tomorrow morning to inspect the ventilation unit.",
        "qVi": "Một kỹ thuật viên được cấp chứng nhận _____ văn phòng của bạn vào sáng mai để kiểm tra hệ thống thông gió.",
        "opts": [
          "comes",
          "came",
          "has come",
          "will come"
        ],
        "optsVi": [
          "đến (HTĐ)",
          "đã đến (QKĐ)",
          "đã đến (HTHT)",
          "sẽ đến (TLĐ)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (will come). Dấu hiệu tomorrow morning chỉ một lịch hẹn dịch vụ sắp diễn ra -> dùng Tương lai đơn will come. Loại A (thói quen hiện tại), B (quá khứ) và C (hiện tại hoàn thành)."
      },
      {
        "q": "Prior to joining Silverline Bank, Mr. Davis _____ as a senior risk analyst in Toronto.",
        "qVi": "Trước khi gia nhập Ngân hàng Silverline, ông Davis _____ với vai trò chuyên viên phân tích rủi ro cấp cao tại Toronto.",
        "opts": [
          "worked",
          "will work",
          "is working",
          "works"
        ],
        "optsVi": [
          "đã làm việc (QKĐ)",
          "sẽ làm việc (TLĐ)",
          "đang làm việc (HTTD)",
          "làm việc (HTĐ)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (worked). Cụm Prior to joining Silverline Bank (trước khi gia nhập ngân hàng) chỉ công việc đã kết thúc trong quá khứ -> dùng Quá khứ đơn worked. Loại B, C, D vì sai mốc thời gian."
      },
      {
        "q": "The construction contractor assured the city council that the pedestrian bridge _____ open on schedule next spring.",
        "qVi": "Nhà thầu xây dựng đã cam kết với hội đồng thành phố rằng cầu đi bộ _____ mở cửa đúng tiến độ vào mùa xuân tới.",
        "opts": [
          "was",
          "is",
          "will",
          "had"
        ],
        "optsVi": [
          "đã (be QKĐ)",
          "là (be HTĐ)",
          "sẽ (Modal TLĐ)",
          "đã (trợ ĐT QKHT)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (will). Phía sau chỗ trống là động từ nguyên mẫu open kết hợp mốc next spring -> cần trợ động từ will để tạo thì Tương lai đơn (will open). Loại A, B (be không đi trước V-bare open chủ động) và D (had cần V3)."
      }
    ]
  },
  {
    "id": "tg_10",
    "order": 10,
    "level": 1,
    "unitTitle": "Chặng 1 • Lấy gốc Từ loại & 6 Thì cơ bản (0–350)",
    "category": "Thì & Bị động",
    "partTag": "Part 5–6",
    "title": "Hiện tại hoàn thành & Quá khứ hoàn thành",
    "speedTip": "Mẹo 5 giây: Thấy since + mốc quá khứ, for + khoảng thời gian, over the past/last + số năm, recently, already, yet -> Hiện tại hoàn thành (have/has + V3); thấy 2 hành động quá khứ có by the time / before / after -> hành động xảy ra TRƯỚC chia Quá khứ hoàn thành (had + V3).",
    "formula": "HTHT: S + have/has + V3/V-ed  |  QKHT: S + had + V3/V-ed (trước QKĐ)",
    "summary": "Hiện tại hoàn thành kết nối quá khứ với hiện tại, còn Quá khứ hoàn thành dùng để chốt rõ thứ tự 'xảy ra trước' giữa hai sự kiện quá khứ. Đây là cặp thì ra thi liên tục trong cả Part 5 và Part 6.",
    "lectureHtml": "<h2>1. Bản chất &amp; Phản xạ 5 giây: Hiện tại hoàn thành &amp; Quá khứ hoàn thành</h2>\n<p>Trong TOEIC Part 5 và Part 6, <strong>Hiện tại hoàn thành (Present Perfect)</strong> nối quá khứ tới <strong>hiện tại</strong>, còn <strong>Quá khứ hoàn thành (Past Perfect)</strong> chốt rõ sự việc đã xong <strong>trước một mốc hoặc hành động quá khứ khác</strong>.</p>\n<p>Phản xạ 5 giây: Thấy <code>since</code>, <code>for</code>, <code>over the past</code>, <code>in the last + số năm</code>, <code>recently</code>, <code>already</code>, <code>yet</code> → <strong>Hiện tại hoàn thành (<code>have/has + V3</code>)</strong>. Thấy <strong>2 vế quá khứ</strong> nối bằng <code>by the time</code>, <code>before</code>, <code>after</code> → việc xảy ra TRƯỚC chia <strong>Quá khứ hoàn thành (<code>had + V3</code>)</strong>!</p>\n\n<h3>3 quy tắc vàng khóa chặt Hiện tại hoàn thành vs Quá khứ hoàn thành</h3>\n<ul>\n  <li><strong>Cụm bẫy <code>over the past</code> / <code>in the last + số năm</code>:</strong> Cụm này có nghĩa \"trong suốt ... vừa qua tính đến tận hiện tại\" nên bắt buộc chia <strong>Hiện tại hoàn thành</strong>, đừng nhìn thấy chữ <code>last</code> mà chia nhầm sang Quá khứ đơn! Ví dụ: <span class=\"lp-ex\">Our company has doubled its overseas exports over the past three years.</span></li>\n  <li><strong>Công thức <code>By the time + QKĐ, QKHT</code>:</strong> Khi sau <code>By the time</code> là động từ V2/-ed, vế còn lại chia <code>had + V3</code> để nhấn mạnh hành động đã xong từ trước đó: <span class=\"lp-ex\">By the time the courier arrived, the warehouse crew had already packed all orders.</span></li>\n  <li><strong>Cấm dùng <code>had + V3</code> trơ trọi:</strong> Câu đơn không có mốc hoặc hành động quá khứ thứ hai làm điểm tựa so sánh thì tuyệt đối không chia Quá khứ hoàn thành.</li>\n</ul>\n\n<h3>Mẹo Nghe (Part 1–3) &amp; Phát âm Dạng rút gọn &amp; V3 bất quy tắc</h3>\n<ul>\n  <li><strong>Trợ động từ đọc lướt:</strong> <code>have</code> giảm âm thành <span class=\"lp-ipa\">/həv/</span> (<span class=\"lp-ex\">We've finalized the draft.</span> <span class=\"lp-ipa\">/wiːv/</span>); <code>has</code> thành <span class=\"lp-ipa\">/z/</span>; <code>had</code> rút thành <span class=\"lp-ipa\">/'d/</span> (<span class=\"lp-ex\">They'd already left.</span> <span class=\"lp-ipa\">/ðeɪd/</span>).</li>\n  <li><strong>V3 phát âm khác V2:</strong> <span class=\"lp-ex\">written</span> <span class=\"lp-ipa\">/ˈrɪtn/</span>, <span class=\"lp-ex\">risen</span> <span class=\"lp-ipa\">/ˈrɪzn/</span>, <span class=\"lp-ex\">chosen</span> <span class=\"lp-ipa\">/ˈtʃoʊzn/</span>, <span class=\"lp-ex\">spoken</span> <span class=\"lp-ipa\">/ˈspoʊkən/</span>. Trong Part 1, phân biệt <span class=\"lp-ex\">The table has been cleared.</span> (đã dọn xong) vs <span class=\"lp-ex\">The table is being cleared.</span> (đang có người dọn).</li>\n</ul>\n\n<h2>2. Bảng Công thức, Mốc nối thời gian &amp; Đối chiếu thì Hoàn thành ETS</h2>\n<p>Đối chiếu bảng công thức chủ động/bị động và các từ khóa đặc trưng của cả hai thì hoàn thành trong TOEIC Part 5–6:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Tiêu chí</th>\n      <th>Hiện tại hoàn thành (Present Perfect)</th>\n      <th>Quá khứ hoàn thành (Past Perfect)</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><strong>Chủ động</strong></td>\n      <td><code>S + have/has + V3</code></td>\n      <td><code>S + had + V3</code></td>\n    </tr>\n    <tr>\n      <td><strong>Bị động</strong></td>\n      <td><code>S + have/has + been + V3</code></td>\n      <td><code>S + had + been + V3</code></td>\n    </tr>\n    <tr>\n      <td><strong>Từ khóa dấu hiệu</strong></td>\n      <td><code>since</code>, <code>for</code>, <code>over the past</code>, <code>recently</code>, <code>lately</code>, <code>already</code>, <code>yet</code>, <code>so far</code></td>\n      <td><code>by the time + QKĐ</code>, <code>before + mốc QK</code>, <code>already</code> (trong mạch QK)</td>\n    </tr>\n    <tr>\n      <td><strong>Phối hợp thì</strong></td>\n      <td><code>HTHT + since + QKĐ</code></td>\n      <td><code>By the time + QKĐ, QKHT</code></td>\n    </tr>\n    <tr>\n      <td><strong>Ví dụ chuẩn ETS</strong></td>\n      <td><span class=\"lp-ex\">Productivity has improved noticeably since the firm adopted cloud software.</span></td>\n      <td><span class=\"lp-ex\">Before Ms. Lin moved to Tokyo, she had managed our Seoul office for six years.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>3 lưu ý phối hợp thì với <code>since</code>, <code>yet</code> và <code>by the time</code></h3>\n<ul>\n  <li><strong>Sau <code>since</code> chia Quá khứ đơn, vế chính chia Hiện tại hoàn thành:</strong> <span class=\"lp-ex\">Ever since the new subway station opened, store foot traffic has tripled.</span></li>\n  <li><strong><code>Already</code> (khẳng định) vs <code>yet</code> (cuối câu phủ định/nghi vấn):</strong> <span class=\"lp-ex\">The contractor has not submitted the final blueprint yet.</span></li>\n  <li><strong>Phân biệt mốc sau <code>By the time</code>:</strong> Sau nó là QKĐ → chọn QKHT; sau nó là HTĐ → chọn Tương lai hoàn thành (<code>will have + V3</code>).</li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Thông báo &amp; Báo cáo (Part 5–6–7)</h2>\n<ul>\n  <li><strong>Trong Báo cáo tăng trưởng &amp; Thư cổ đông (Part 6–7):</strong> Tổng kết thành tựu gần đây bằng cụm <code>over the last + khoảng thời gian</code> đi kèm Hiện tại hoàn thành: <span class=\"lp-ex\">Over the last decade, our research division has secured more than forty international patents.</span></li>\n  <li><strong>Trong Email phàn nàn &amp; nhắc hạn (Part 6):</strong> Người viết dùng Hiện tại hoàn thành phủ định với <code>yet</code> để thông báo việc chưa hoàn tất tới thời điểm hiện tại: <span class=\"lp-ex\">Although we placed the order on Monday, we have not received a shipping confirmation yet.</span></li>\n  <li><strong>Trong Tường thuật sự kiện &amp; Hồ sơ công ty (Part 7):</strong> Dùng Quá khứ hoàn thành để chốt rõ việc đã hoàn tất trước một cuộc kiểm toán hay sáp nhập: <span class=\"lp-ex\">Prior to the external audit last month, the finance team had already reconciled all bank statements.</span></li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS về Thì Hoàn thành</h2>\n\n<blockquote>\n  <strong>Bẫy 1 — Thấy chữ <code>last</code> trong <code>in the last</code> / <code>over the last + số năm</code> liền chọn Quá khứ đơn</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">In the last five years, regional demand for organic snacks _____ by more than thirty-five percent.</span>\n  (A) grew &nbsp;|&nbsp; (B) has grown &nbsp;|&nbsp; (C) grows &nbsp;|&nbsp; (D) had grown<br>\n  <strong>Mổ xẻ:</strong> Thấy chữ <code>last</code> rất nhiều thí sinh phản xạ giống <code>last year</code> và chọn (A) <code>grew</code>! Nhưng cụm <code>In the last five years</code> tính khoảng thời gian kéo dài đến tận hiện tại nên bắt buộc chọn Hiện tại hoàn thành <strong>(B) has grown</strong>: <span class=\"lp-ex\">In the last five years, regional demand for organic snacks has grown significantly.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Vế sau <code>since</code> chọn nhầm Hiện tại hoàn thành</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Our customer retention rate has climbed steadily ever since the loyalty program _____ in January.</span>\n  (A) launches &nbsp;|&nbsp; (B) has launched &nbsp;|&nbsp; (C) launched &nbsp;|&nbsp; (D) will launch<br>\n  <strong>Mổ xẻ:</strong> Thấy vế trước có <code>has climbed</code>, nhiều bạn chọn tiếp (B) <code>has launched</code>! Theo công thức chuẩn, mệnh đề sau <code>since</code> đóng vai trò mốc khởi đầu trong quá khứ nên bắt buộc chia Quá khứ đơn <strong>(C) launched</strong>: <span class=\"lp-ex\">Customer retention has climbed steadily ever since the loyalty program launched.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Bẫy <code>for + số năm</code> nhưng đã chấm dứt trước một mốc Quá khứ</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Before retiring as chief accountant in April, Mr. Tanaka _____ at the Osaka plant for twenty-eight years.</span>\n  (A) works &nbsp;|&nbsp; (B) has worked &nbsp;|&nbsp; (C) had worked &nbsp;|&nbsp; (D) will work<br>\n  <strong>Mổ xẻ:</strong> Đừng nhìn thấy <code>for twenty-eight years</code> mà khoanh ngay (B) <code>has worked</code>! Ông Tanaka đã nghỉ hưu vào tháng Tư (mốc quá khứ đã dứt), nên quãng 28 năm làm việc xảy ra trước thời điểm đó phải chọn Quá khứ hoàn thành <strong>(C) had worked</strong>: <span class=\"lp-ex\">Before retiring in April, Mr. Tanaka had worked at the plant for twenty-eight years.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Bị động Hiện tại hoàn thành (<code>have/has been + V3</code>) bị nhầm sang Chủ động</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">All malfunctioning security cameras in the east garage _____ since yesterday afternoon.</span>\n  (A) have repaired &nbsp;|&nbsp; (B) have been repaired &nbsp;|&nbsp; (C) had repaired &nbsp;|&nbsp; (D) are repairing<br>\n  <strong>Mổ xẻ:</strong> Chủ ngữ là vật (<code>All malfunctioning security cameras</code>) và sau chỗ trống không có tân ngữ nên camera không thể tự sửa mình → bắt buộc chia bị động <strong>(B) have been repaired</strong>: <span class=\"lp-ex\">All malfunctioning security cameras have been repaired since yesterday afternoon.</span>\n</blockquote>\n\n<h2>5. Bảng 12 Cụm Dấu hiệu Thì Hoàn thành Tần suất cao</h2>\n<p>Ghi nhớ 12 cụm ngữ cảnh sau đây để xử lý nhanh cả câu hỏi thì lẫn câu hỏi bị động trong Part 5–6:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Thì</th>\n      <th>Cụm từ khóa ETS</th>\n      <th>Nghĩa tiếng Việt</th>\n      <th>Ví dụ ngữ cảnh thực tế</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td>HTHT</td>\n      <td><code>over the past few months</code></td>\n      <td>trong vài tháng qua</td>\n      <td><span class=\"lp-ex\">Shipping volume has increased over the past few months.</span></td>\n    </tr>\n    <tr>\n      <td>HTHT</td>\n      <td><code>in the last decade</code></td>\n      <td>trong thập kỷ qua</td>\n      <td><span class=\"lp-ex\">Solar battery efficiency has improved dramatically in the last decade.</span></td>\n    </tr>\n    <tr>\n      <td>HTHT</td>\n      <td><code>ever since + QKĐ</code></td>\n      <td>kể từ khi...</td>\n      <td><span class=\"lp-ex\">Sales have soared ever since the flagship store reopened.</span></td>\n    </tr>\n    <tr>\n      <td>HTHT</td>\n      <td><code>so far / up to now</code></td>\n      <td>cho đến nay</td>\n      <td><span class=\"lp-ex\">So far, over two hundred vendors have confirmed their attendance.</span></td>\n    </tr>\n    <tr>\n      <td>HTHT</td>\n      <td><code>not ... yet</code></td>\n      <td>vẫn chưa...</td>\n      <td><span class=\"lp-ex\">The safety inspector has not signed the final permit yet.</span></td>\n    </tr>\n    <tr>\n      <td>HTHT BĐ</td>\n      <td><code>has been postponed</code></td>\n      <td>đã bị hoãn lại</td>\n      <td><span class=\"lp-ex\">The outdoor ribbon-cutting ceremony has been postponed until Friday.</span></td>\n    </tr>\n    <tr>\n      <td>HTHT BĐ</td>\n      <td><code>have been notified</code></td>\n      <td>đã được thông báo</td>\n      <td><span class=\"lp-ex\">All affected subscribers have been notified via email.</span></td>\n    </tr>\n    <tr>\n      <td>QKHT</td>\n      <td><code>by the time + QKĐ</code></td>\n      <td>vào lúc ai đó làm gì (QK)</td>\n      <td><span class=\"lp-ex\">By the time the guests arrived, staff had arranged the seating.</span></td>\n    </tr>\n    <tr>\n      <td>QKHT</td>\n      <td><code>prior to + mốc QK</code></td>\n      <td>trước mốc quá khứ đó</td>\n      <td><span class=\"lp-ex\">Prior to the acquisition, both banks had shared one server network.</span></td>\n    </tr>\n    <tr>\n      <td>QKHT</td>\n      <td><code>by + năm quá khứ</code></td>\n      <td>tính đến trước năm...</td>\n      <td><span class=\"lp-ex\">By 2020, the firm had opened twelve distribution hubs in Asia.</span></td>\n    </tr>\n    <tr>\n      <td>QKHT</td>\n      <td><code>already + V3 (trong QK)</code></td>\n      <td>đã xong từ trước đó</td>\n      <td><span class=\"lp-ex\">The mechanic told us he had already ordered the spare belt.</span></td>\n    </tr>\n    <tr>\n      <td>HTHT</td>\n      <td><code>has remained steady</code></td>\n      <td>vẫn duy trì ổn định</td>\n      <td><span class=\"lp-ex\">Employee turnover has remained remarkably steady since last spring.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người Việt về Hai thì Hoàn thành</h2>\n<p>Kiểm tra ngay 5 lỗi phổ biến dưới đây để loại bỏ thói quen dùng sai thì giữa quá khứ và hiện tại:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai thường gặp</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ We have completed the audit last Monday.</del></td>\n      <td><span class=\"lp-ex\">We completed the audit last Monday.</span></td>\n      <td>Mốc quá khứ cụ thể <code>last Monday</code> phải dùng Quá khứ đơn.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Since two years, our firm opened three new stores.</del></td>\n      <td><span class=\"lp-ex\">For two years, our firm has opened three new stores.</span></td>\n      <td>Khoảng thời gian <code>two years</code> dùng <code>for</code> + Hiện tại hoàn thành.</td>\n    </tr>\n    <tr>\n      <td><del>❌ The manager has arrived at the office ten minutes ago.</del></td>\n      <td><span class=\"lp-ex\">The manager arrived at the office ten minutes ago.</span></td>\n      <td>Trạng từ <code>ago</code> luôn đi với Quá khứ đơn.</td>\n    </tr>\n    <tr>\n      <td><del>❌ By the time I called, the client already left.</del></td>\n      <td><span class=\"lp-ex\">By the time I called, the client had already left.</span></td>\n      <td>Hành động xảy ra trước một việc quá khứ khác dùng <code>had + V3</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Over the past year, expenses increased sharply.</del></td>\n      <td><span class=\"lp-ex\">Over the past year, expenses have increased sharply.</span></td>\n      <td><code>Over the past year</code> kéo đến hiện tại → Hiện tại hoàn thành.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<p>Áp dụng quy trình 3 bước tốc độ sau để phân định rạch ròi Quá khứ đơn, Hiện tại hoàn thành và Quá khứ hoàn thành trong 5 giây:</p>\n<ol>\n  <li><strong>Bước 1 — Đếm mốc/hành động quá khứ:</strong> 1 hành động kèm <code>since</code>, <code>for</code>, <code>over the past</code>, <code>already</code>, <code>yet</code> → <strong>Hiện tại hoàn thành</strong>.</li>\n  <li><strong>Bước 2 — Có 2 hành động/mốc quá khứ:</strong> Việc xảy ra <strong>trước</strong> → <strong>Quá khứ hoàn thành (<code>had + V3</code>)</strong>; việc xảy ra sau → Quá khứ đơn.</li>\n  <li><strong>Bước 3 — Soi Chủ động vs Bị động &amp; Ít/Nhiều:</strong> Chốt đúng <code>have/has</code> theo chủ ngữ chính và kiểm tra có cần <code>been</code> không.</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">Customer complaints regarding late deliveries _____ sharply since our company switched to a regional courier.</span>\n  (A) drop &nbsp;|&nbsp; (B) dropped &nbsp;|&nbsp; (C) have dropped &nbsp;|&nbsp; (D) had dropped<br>\n  <em>Đáp án:</em> <strong>(C) have dropped</strong> — Vế sau <code>since</code> ở QKĐ; vế chính chia HTHT số nhiều. Câu chuẩn: <span class=\"lp-ex\">Customer complaints have dropped sharply since we switched couriers.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">By the time the maintenance technician arrived at Building B, the office staff _____ all sensitive equipment.</span>\n  (A) unplugged &nbsp;|&nbsp; (B) have unplugged &nbsp;|&nbsp; (C) had unplugged &nbsp;|&nbsp; (D) will unplug<br>\n  <em>Đáp án:</em> <strong>(C) had unplugged</strong> — Công thức <code>By the time + QKĐ, QKHT</code>. Câu chuẩn: <span class=\"lp-ex\">By the time the technician arrived, the staff had unplugged all equipment.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">Over the past eighteen months, our engineering team _____ four new patents for lightweight battery casings.</span>\n  (A) files &nbsp;|&nbsp; (B) filed &nbsp;|&nbsp; (C) has filed &nbsp;|&nbsp; (D) had filed<br>\n  <em>Đáp án:</em> <strong>(C) has filed</strong> — Cụm <code>Over the past eighteen months</code> + chủ ngữ số ít <code>team</code> chọn <code>has filed</code>. Câu chuẩn: <span class=\"lp-ex\">Over the past eighteen months, our team has filed four new patents.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">Although the accounting department requested the signed receipts on Monday, the vendor has not sent them _____.</span>\n  (A) already &nbsp;|&nbsp; (B) yet &nbsp;|&nbsp; (C) ago &nbsp;|&nbsp; (D) since<br>\n  <em>Đáp án:</em> <strong>(B) yet</strong> — Cuối câu phủ định HTHT dùng <code>yet</code>. Câu chuẩn: <span class=\"lp-ex\">The vendor has not sent the signed receipts yet.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">All conference keynote speakers _____ with updated travel itineraries and hotel vouchers by the event desk.</span>\n  (A) have provided &nbsp;|&nbsp; (B) have been provided &nbsp;|&nbsp; (C) had provided &nbsp;|&nbsp; (D) were providing<br>\n  <em>Đáp án:</em> <strong>(B) have been provided</strong> — Diễn giả được cung cấp lịch trình (<code>provide someone with</code>) → bị động HTHT. Câu chuẩn: <span class=\"lp-ex\">All keynote speakers have been provided with updated travel itineraries.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. Hiện tại hoàn thành (Present Perfect): Từ khóa nhận diện tức thì",
        "bullets": [
          "Dấu hiệu số 1: since + mốc thời gian (since 2018 / since it opened), for + khoảng thời gian (for five years).",
          "Cụm bẫy cực hay thi ETS: over the past five years / in the last decade / during the past few months -> CHIA HIỆN TẠI HOÀN THÀNH (KHÔNG phải Quá khứ đơn!).",
          "Các trạng từ đi kèm phổ biến: recently, lately, already, yet (câu phủ định/nghi vấn), so far, up to now, ever, never."
        ]
      },
      {
        "heading": "2. Quá khứ hoàn thành (Past Perfect): Quá khứ của quá khứ",
        "bullets": [
          "Dùng cho hành động xảy ra và hoàn tất TRƯỚC một hành động hoặc mốc thời gian khác trong quá khứ.",
          "Công thức vàng: By the time + S + V(QKĐ), S + had + V3/V-ed (hoặc Before + S + V(QKĐ), S + had + V3/V-ed).",
          "Lưu ý: Không dùng Quá khứ hoàn thành trơ trọi trong câu đơn nếu không có mốc hoặc hành động quá khứ thứ hai làm chuẩn so sánh."
        ]
      }
    ],
    "examples": [
      {
        "en": "Online subscription revenue <b>has grown</b> steadily over the past three years.",
        "vi": "Doanh thu đăng ký trực tuyến đã tăng trưởng ổn định trong suốt ba năm qua.",
        "note": "Cụm over the past three years tính đến tận hiện tại -> chia Hiện tại hoàn thành has grown."
      },
      {
        "en": "The firm <b>has operated</b> three logistics hubs in Asia since 2016.",
        "vi": "Công ty đã vận hành ba trung tâm hậu cần tại châu Á kể từ năm 2016.",
        "note": "Có since 2016 -> bắt buộc dùng Hiện tại hoàn thành has operated."
      },
      {
        "en": "By the time the external auditors arrived, the finance team <b>had already prepared</b> all ledger files.",
        "vi": "Vào lúc các kiểm toán viên bên ngoài đến nơi, đội tài chính đã chuẩn bị xong toàn bộ sổ cái từ trước đó.",
        "note": "Hành động chuẩn bị xong trước lúc auditors arrived (QKĐ) -> chia Quá khứ hoàn thành had already prepared."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Over the last five years, customer satisfaction improved dramatically.",
        "right": "Over the last five years, customer satisfaction <b>has improved</b> dramatically.",
        "exp": "Đừng bị chữ last đánh lừa! Over/In the last + khoảng thời gian có nghĩa là trong suốt ... vừa qua (đến hiện tại) nên phải dùng Hiện tại hoàn thành."
      },
      {
        "wrong": "Before Mr. Han retired in May, he worked at the plant since 1995.",
        "right": "Before Mr. Han retired in May, he <b>had worked</b> at the plant since 1995.",
        "exp": "Khoảng thời gian kéo dài đến một mốc đã chấm dứt trong quá khứ (retired in May) phải dùng Quá khứ hoàn thành (had worked)."
      }
    ],
    "quiz": [
      {
        "q": "Sales of our eco-friendly kitchen appliances _____ by nearly forty percent over the past two years.",
        "qVi": "Doanh số các thiết bị nhà bếp thân thiện môi trường của chúng tôi _____ gần bốn mươi phần trăm trong hai năm qua.",
        "opts": [
          "increase",
          "have increased",
          "increased",
          "will increase"
        ],
        "optsVi": [
          "tăng (HTĐ)",
          "đã tăng (HTHT số nhiều)",
          "đã tăng (QKĐ)",
          "sẽ tăng (TLĐ)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (have increased). Cụm over the past two years (trong hai năm vừa qua tính đến nay) là dấu hiệu kinh điển của thì Hiện tại hoàn thành; chủ ngữ số nhiều Sales đi với have increased. Loại A (hiện tại đơn), C (quá khứ đơn) và D (tương lai)."
      },
      {
        "q": "Ever since the new warehouse management system was installed, order errors _____ significantly.",
        "qVi": "Kể từ khi hệ thống quản lý kho mới được cài đặt, lỗi đơn hàng _____ đáng kể.",
        "opts": [
          "declined",
          "are declining",
          "will decline",
          "have declined"
        ],
        "optsVi": [
          "đã giảm (QKĐ)",
          "đang giảm (HTTD)",
          "sẽ giảm (TLĐ)",
          "đã giảm (HTHT số nhiều)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (have declined). Cấu trúc chuẩn ETS: Ever since + S + V(QKĐ), S + have/has + V3. Chủ ngữ số nhiều order errors đi với have declined. Loại A, C, B vì sai quy tắc phối thì với since."
      },
      {
        "q": "By the time Ms. Kapoor reached the airport terminal, the shuttle bus to the hotel _____.",
        "qVi": "Vào lúc cô Kapoor đến nhà ga sân bay, xe buýt trung chuyển về khách sạn _____.",
        "opts": [
          "had already departed",
          "has already departed",
          "already departs",
          "will already depart"
        ],
        "optsVi": [
          "đã khởi hành rồi (QKHT)",
          "đã khởi hành rồi (HTHT)",
          "khởi hành rồi (HTĐ)",
          "sẽ khởi hành rồi (TLĐ)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (had already departed). Mệnh đề By the time + reached chia quá khứ đơn, nên hành động xe buýt đã rời đi từ trước đó phải chia Quá khứ hoàn thành (had + V3). Loại C (hiện tại), B (hiện tại hoàn thành) và D (tương lai)."
      },
      {
        "q": "The architectural firm _____ several prestigious urban design awards since its founding in 2010.",
        "qVi": "Công ty kiến trúc này _____ nhiều giải thưởng thiết kế đô thị danh giá kể từ khi thành lập vào năm 2010.",
        "opts": [
          "wins",
          "won",
          "has won",
          "had won"
        ],
        "optsVi": [
          "giành được (HTĐ)",
          "đã giành được (QKĐ)",
          "đã giành được (HTHT số ít)",
          "đã giành được (QKHT)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (has won). Dấu hiệu since its founding in 2010 kéo dài đến hiện tại -> Hiện tại hoàn thành has won (chủ ngữ số ít firm). Loại A (hiện tại đơn), B (quá khứ đơn) và D (quá khứ hoàn thành không có mốc quá khứ thứ 2)."
      },
      {
        "q": "Before the merger took effect last April, both companies _____ separate payroll platforms.",
        "qVi": "Trước khi vụ sáp nhập có hiệu lực vào tháng Tư năm ngoái, cả hai công ty _____ các nền tảng trả lương riêng biệt.",
        "opts": [
          "maintain",
          "had maintained",
          "have maintained",
          "will maintain"
        ],
        "optsVi": [
          "duy trì (HTĐ)",
          "đã duy trì (QKHT)",
          "đã duy trì (HTHT)",
          "sẽ duy trì (TLĐ)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (had maintained). Việc duy trì nền tảng riêng diễn ra và kết thúc trước sự kiện quá khứ the merger took effect last April -> chọn Quá khứ hoàn thành had maintained. Loại A, C, D vì lệch thời gian."
      },
      {
        "q": "Although the marketing department finalized the brochure layout yesterday, the print shop has not delivered the copies _____.",
        "qVi": "Mặc dù bộ phận tiếp thị đã chốt bố cục tờ rơi hôm qua, xưởng in vẫn chưa giao các bản in _____.",
        "opts": [
          "already",
          "ago",
          "still",
          "yet"
        ],
        "optsVi": [
          "đã rồi (Adv)",
          "trước đây (Adv quá khứ)",
          "vẫn (Adv)",
          "cho đến nay / chưa (Adv)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (yet). Trong câu phủ định của thì Hiện tại hoàn thành (has not delivered), trạng từ đứng cuối câu mang nghĩa vẫn chưa là yet. Loại A (dùng câu khẳng định), C (still đứng trước hasn't) và B (quá khứ đơn)."
      }
    ]
  },
  {
    "id": "tg_11",
    "order": 11,
    "level": 1,
    "unitTitle": "Chặng 1 • Lấy gốc Từ loại & 6 Thì cơ bản (0–350)",
    "category": "Đại từ & Mạo từ",
    "partTag": "Part 5",
    "title": "Mạo từ (a/an/the) & Lượng từ (each/every/most/many/much)",
    "speedTip": "Mẹo 5 giây: Nhìn ngay danh từ đứng sau chỗ trống! Danh từ đếm được SỐ ÍT -> chọn a/an/each/every/another; SỐ NHIỀU -> many/several/few/most/other; KHÔNG ĐẾM ĐƯỢC -> much/little/a great deal of.",
    "formula": "each/every/another + N(số ít)  |  many/few/several + N(số nhiều)  |  much/little + N(KĐĐ)  |  most + N vs most of the + N",
    "summary": "Bẫy Lượng từ và Mạo từ trong TOEIC Part 5 cực kỳ logic: chỉ cần kiểm tra danh từ theo sau là số ít, số nhiều hay không đếm được, và để ý xem có giới từ 'of' đứng sau lượng từ hay không.",
    "lectureHtml": "<h2>1. Bản chất &amp; Phản xạ 5 giây: Mạo từ &amp; Lượng từ chuẩn ETS</h2>\n<p>Câu hỏi <strong>Mạo từ (<code>a / an / the</code>)</strong> và <strong>Lượng từ</strong> trong TOEIC Part 5–6 hầu như không đòi hỏi bạn dịch hết cả câu dài: 90% đáp án quyết định ngay lập tức bằng cách kiểm tra <strong>danh từ đứng sau chỗ trống</strong> (là danh từ đếm được số ít, số nhiều hay không đếm được) và xem có chữ <strong><code>of</code></strong> hay tính từ sở hữu đi kèm hay không.</p>\n<p>Phản xạ 5 giây: Thấy Danh từ <strong>số ít</strong> → khoanh vùng <code>a</code>, <code>an</code>, <code>each</code>, <code>every</code>, <code>another</code>. Thấy Danh từ <strong>số nhiều</strong> → khoanh vùng <code>many</code>, <code>several</code>, <code>few</code>, <code>both</code>, <code>other</code>, <code>most</code>. Thấy Danh từ <strong>không đếm được</strong> (<code>information</code>, <code>equipment</code>, <code>feedback</code>) → khoanh vùng <code>much</code>, <code>little</code>, <code>a great deal of</code>, <code>most</code>. Thấy <code>of the</code> ngay sau chỗ trống → gạch bỏ ngay <code>every</code> và <code>almost</code>!</p>\n\n<h3>3 quy luật sắt về Mạo từ &amp; Từ hạn định</h3>\n<ul>\n  <li><strong><code>A</code> vs <code>An</code> dựa theo ÂM ĐỌC (không theo chữ cái):</strong> Âm phụ âm <span class=\"lp-ipa\">/j/</span> hoặc <span class=\"lp-ipa\">/w/</span> dùng <code>a</code> (<span class=\"lp-ex\">a university</span>, <span class=\"lp-ex\">a European branch</span>, <span class=\"lp-ex\">a one-year contract</span>); âm <code>h</code> câm hay từ viết tắt bắt đầu bằng âm nguyên âm dùng <code>an</code> (<span class=\"lp-ex\">an hour</span>, <span class=\"lp-ex\">an honest mistake</span>, <span class=\"lp-ex\">an MBA degree</span>, <span class=\"lp-ex\">an IT specialist</span>).</li>\n  <li><strong>Bộ ba <code>another / other / the other</code>:</strong> <code>another + N(số ít)</code> (một cái khác nữa); <code>other + N(số nhiều/KĐĐ)</code> (những cái khác); ví dụ: <span class=\"lp-ex\">Our buyer requested another quote from a second supplier.</span></li>\n  <li><strong><code>Most</code> vs <code>Most of the</code> vs <code>Almost</code>:</strong> <code>Almost</code> là Trạng từ, tuyệt đối cấm đứng thẳng trước danh từ — phải đi kèm <code>all / every / no</code>, ví dụ <span class=\"lp-ex\">Almost all employees attended the workshop.</span></li>\n</ul>\n\n<h3>Mẹo Nghe (Part 1–3) &amp; Phát âm Mạo từ <code>a / an / the</code></h3>\n<ul>\n  <li><code>a</code> đọc nhẹ <span class=\"lp-ipa\">/ə/</span> (<span class=\"lp-ex\">a uniform</span> <span class=\"lp-ipa\">/ə ˈjuːnɪfɔːrm/</span>, <span class=\"lp-ex\">a one-time fee</span> <span class=\"lp-ipa\">/ə ˈwʌn taɪm fiː/</span>); <code>an</code> đọc <span class=\"lp-ipa\">/ən/</span> (<span class=\"lp-ex\">an hour</span> <span class=\"lp-ipa\">/ən ˈaʊər/</span>, <span class=\"lp-ex\">an HR manager</span> <span class=\"lp-ipa\">/ən ˌeɪtʃ ˈɑːr/</span>).</li>\n  <li><code>the</code> đọc <span class=\"lp-ipa\">/ðə/</span> trước phụ âm và <span class=\"lp-ipa\">/ði/</span> trước nguyên âm (<span class=\"lp-ex\">the annual report</span>).</li>\n</ul>\n\n<h2>2. Bảng Phân loại Lượng từ theo Danh từ &amp; Bẫy có/không có <code>of</code></h2>\n<p>Thuộc lòng bảng phân nhóm theo loại danh từ dưới đây để loại trừ ngay lập tức 2–3 đáp án nhiễu trong vài giây:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Danh từ sau</th>\n      <th>Lượng từ đứng trực tiếp</th>\n      <th>Dạng có <code>of + the/SH</code></th>\n      <th>Ví dụ công sở chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><strong>Đếm được Số ít</strong></td>\n      <td><code>a</code>, <code>an</code>, <code>each</code>, <code>every</code>, <code>another</code></td>\n      <td><code>each of + N(nhiều) + V(ít)</code><br><em>(CẤM <code>every of</code>)</em></td>\n      <td><span class=\"lp-ex\">Each of the new interns has received an access badge.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Đếm được Số nhiều</strong></td>\n      <td><code>many</code>, <code>several</code>, <code>a few</code>, <code>few</code>, <code>both</code>, <code>other</code></td>\n      <td><code>many of</code>, <code>several of</code>, <code>both of</code></td>\n      <td><span class=\"lp-ex\">Several of our regional distributors attended the trade summit.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Không đếm được</strong></td>\n      <td><code>much</code>, <code>a little</code>, <code>little</code>, <code>a great deal of</code></td>\n      <td><code>much of</code>, <code>little of + the + N</code></td>\n      <td><span class=\"lp-ex\">There was very little equipment downtime during the server switch.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Số nhiều &amp; KĐĐ</strong></td>\n      <td><code>some</code>, <code>any</code>, <code>all</code>, <code>most</code>, <code>no</code>, <code>a lot of</code></td>\n      <td><code>some of</code>, <code>all of</code>, <code>most of + the</code></td>\n      <td><span class=\"lp-ex\">Most employees appreciate flexible remote work options.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Sắc thái <code>few / a few</code>, <code>little / a little</code> &amp; Hòa hợp <code>a number of</code> vs <code>the number of</code></h3>\n<ul>\n  <li><strong>Có <code>a</code> = Tích cực (đủ vài / đủ chút); Không có <code>a</code> = Tiêu cực (rất ít, gần như không):</strong> <span class=\"lp-ex\">A few applicants met the strict language criteria.</span> (có vài ứng viên đạt) vs <span class=\"lp-ex\">Few applicants met the strict language criteria.</span> (rất ít người đạt). Tương tự: <span class=\"lp-ex\">We still have a little time before the briefing.</span> vs <span class=\"lp-ex\">There is little hope of finishing before noon.</span></li>\n  <li><strong>Hòa hợp Chủ–Vị hay gài bẫy:</strong> <code>a number of</code> mang nghĩa \"nhiều\" nên đi với <strong>V số nhiều</strong> (<span class=\"lp-ex\">A number of clients have requested digital invoices.</span>); còn <code>the number of</code> mang nghĩa \"con số thống kê\" nên đi với <strong>V số ít</strong> (<span class=\"lp-ex\">The number of registered attendees has surpassed five hundred.</span>).</li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Thông báo &amp; Báo cáo (Part 5–6–7)</h2>\n<ul>\n  <li><strong>Trong Thông báo quy định &amp; Đào tạo (Memo):</strong> Phân biệt rõ quy định áp dụng cho từng cá nhân (<code>each / every + N số ít</code>) so với toàn bộ tập thể (<code>all + N số nhiều</code>): <span class=\"lp-ex\">Every team member must complete an online security module by Friday.</span></li>\n  <li><strong>Trong Báo cáo khảo sát &amp; Thống kê (Part 7):</strong> Lượng từ khẳng định (<code>a few</code>, <code>many</code>, <code>most</code>) hay phủ định ngầm (<code>few</code>, <code>little</code>) là chìa khóa đối chiếu câu hỏi Đúng/Sai: <span class=\"lp-ex\">Few survey participants expressed dissatisfaction with the cafeteria menu.</span></li>\n  <li><strong>Trong Email đề nghị &amp; Thương lượng (Part 6):</strong> Tránh lặp danh từ bằng bộ <code>another</code> (số ít) và <code>other</code> (số nhiều): <span class=\"lp-ex\">If this delivery date is inconvenient, we can arrange another time next week.</span></li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS về Mạo từ &amp; Lượng từ</h2>\n\n<blockquote>\n  <strong>Bẫy 1 — Dùng <code>Almost</code> đứng trực tiếp trước Danh từ thay cho <code>Most</code></strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">_____ warehouse technicians prefer using handheld barcode scanners during monthly stock checks.</span>\n  (A) Almost &nbsp;|&nbsp; (B) Most &nbsp;|&nbsp; (C) Mostly &nbsp;|&nbsp; (D) Every<br>\n  <strong>Mổ xẻ:</strong> Đứng ngay sau chỗ trống là danh từ số nhiều <code>warehouse technicians</code>. <code>Almost</code> là trạng từ nên không đứng thẳng trước danh từ (phải là <code>Almost all</code>); loại (C) <code>Mostly</code> (trạng từ = chủ yếu) và (D) <code>Every</code> (đi với số ít). Chỉ có <strong>(B) Most</strong> đứng trực tiếp trước danh từ số nhiều: <span class=\"lp-ex\">Most warehouse technicians prefer using handheld scanners.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Bẫy <code>Every of</code> vs <code>Each of</code> &amp; Động từ số ít</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">_____ of the regional sales directors is required to present a five-year growth forecast on Tuesday.</span>\n  (A) All &nbsp;|&nbsp; (B) Every &nbsp;|&nbsp; (C) Each &nbsp;|&nbsp; (D) Both<br>\n  <strong>Mổ xẻ:</strong> Có giới từ <code>of</code> ngay sau chỗ trống và động từ chính chia số ít <code>is required</code>! Loại ngay (B) <code>Every</code> vì không bao giờ có cụm <code>every of</code>; loại (A) <code>All</code> và (D) <code>Both</code> vì đi với động từ số nhiều. Chọn <strong>(C) Each</strong>: <span class=\"lp-ex\">Each of the regional sales directors is required to present a forecast.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Chọn <code>a / an</code> theo mặt chữ thay vì Âm đọc thực tế</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">After graduating, Ms. Vance earned _____ MBA degree before joining our corporate finance division.</span>\n  (A) a &nbsp;|&nbsp; (B) an &nbsp;|&nbsp; (C) some &nbsp;|&nbsp; (D) many<br>\n  <strong>Mổ xẻ:</strong> Thấy chữ cái <code>M</code> đứng đầu, nhiều bạn chọn ngay (A) <code>a</code>! Nhưng khi đọc từ viết tắt <code>MBA</code>, âm đầu tiên là nguyên âm <span class=\"lp-ipa\">/em/</span> nên bắt buộc phải dùng <strong>(B) an</strong>: <span class=\"lp-ex\">Ms. Vance earned an MBA degree before joining corporate finance.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Nhầm giữa <code>another</code> (+ số ít) và <code>other</code> (+ số nhiều)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Besides reducing electricity usage, solar panels provide _____ financial incentives for commercial factories.</span>\n  (A) another &nbsp;|&nbsp; (B) other &nbsp;|&nbsp; (C) others &nbsp;|&nbsp; (D) the others<br>\n  <strong>Mổ xẻ:</strong> Ngay sau chỗ trống là danh từ đếm được số nhiều <code>financial incentives</code>! <code>Another</code> chỉ đi với số ít (loại A), còn <code>others</code> và <code>the others</code> là đại từ đứng một mình không kèm danh từ (loại C, D). Chọn <strong>(B) other</strong>: <span class=\"lp-ex\">Solar panels provide other financial incentives for commercial factories.</span>\n</blockquote>\n\n<h2>5. Bảng 12 Cụm Mạo từ &amp; Lượng từ chuẩn mực hay thi TOEIC</h2>\n<p>Ghi nhớ 12 cụm lượng từ và mạo từ chuẩn xác sau giúp bạn chốt đáp án Part 5–6 cực nhanh:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Nhóm</th>\n      <th>Cụm chuẩn ETS</th>\n      <th>Nghĩa tiếng Việt</th>\n      <th>Ví dụ ngữ cảnh thực tế</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td>Âm <code>an</code></td>\n      <td><code>an hour</code> / <code>an MBA</code></td>\n      <td>một giờ / bằng MBA</td>\n      <td><span class=\"lp-ex\">The safety briefing lasted roughly an hour this morning.</span></td>\n    </tr>\n    <tr>\n      <td>Âm <code>a</code></td>\n      <td><code>a one-year</code> / <code>a university</code></td>\n      <td>hợp đồng 1 năm / trường ĐH</td>\n      <td><span class=\"lp-ex\">Every contractor signed a one-year confidentiality agreement.</span></td>\n    </tr>\n    <tr>\n      <td>Số ít</td>\n      <td><code>each of + N(nhiều) + V(ít)</code></td>\n      <td>mỗi một trong số...</td>\n      <td><span class=\"lp-ex\">Each of the branch managers submits a weekly sales summary.</span></td>\n    </tr>\n    <tr>\n      <td>Số ít</td>\n      <td><code>every + N(số ít)</code></td>\n      <td>mọi / mỗi...</td>\n      <td><span class=\"lp-ex\">Every registered attendee receives a complimentary lunch ticket.</span></td>\n    </tr>\n    <tr>\n      <td>Tỷ lệ</td>\n      <td><code>most of the + N</code></td>\n      <td>hầu hết trong số...</td>\n      <td><span class=\"lp-ex\">Most of the survey respondents favored extended store hours.</span></td>\n    </tr>\n    <tr>\n      <td>Trạng từ</td>\n      <td><code>almost all</code></td>\n      <td>gần như tất cả</td>\n      <td><span class=\"lp-ex\">Almost all department heads attended the budget review session.</span></td>\n    </tr>\n    <tr>\n      <td>Phân biệt</td>\n      <td><code>another + N(số ít)</code></td>\n      <td>một cái khác nữa</td>\n      <td><span class=\"lp-ex\">Let us schedule another meeting for Thursday afternoon.</span></td>\n    </tr>\n    <tr>\n      <td>Số nhiều</td>\n      <td><code>a number of + V(nhiều)</code></td>\n      <td>một số / nhiều...</td>\n      <td><span class=\"lp-ex\">A number of flights have been delayed by heavy fog.</span></td>\n    </tr>\n    <tr>\n      <td>Con số</td>\n      <td><code>the number of + V(ít)</code></td>\n      <td>con số thống kê...</td>\n      <td><span class=\"lp-ex\">The number of online subscribers has doubled since March.</span></td>\n    </tr>\n    <tr>\n      <td>Ít (KĐĐ)</td>\n      <td><code>little + N(KĐĐ)</code></td>\n      <td>rất ít (hầu như không)</td>\n      <td><span class=\"lp-ex\">Our warehouse experienced very little downtime last quarter.</span></td>\n    </tr>\n    <tr>\n      <td>Vài (Tích cực)</td>\n      <td><code>a few + N(số nhiều)</code></td>\n      <td>một vài (đủ dùng)</td>\n      <td><span class=\"lp-ex\">Only a few seats remain open for tomorrow's software seminar.</span></td>\n    </tr>\n    <tr>\n      <td>Lượng lớn</td>\n      <td><code>a great deal of + N(KĐĐ)</code></td>\n      <td>rất nhiều (không đếm được)</td>\n      <td><span class=\"lp-ex\">Developing this billing portal required a great deal of research.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người Việt về Mạo từ &amp; Lượng từ</h2>\n<p>Tránh ngay 5 lỗi kinh điển sau đây khi làm bài thi cũng như soạn thảo văn bản tiếng Anh:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai thường gặp</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ Almost employees commute to the office by train.</del></td>\n      <td><span class=\"lp-ex\">Most employees commute to the office by train.</span></td>\n      <td><code>Almost</code> không đứng thẳng trước danh từ; dùng <code>Most</code> hoặc <code>Almost all</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Every of the proposals was carefully reviewed.</del></td>\n      <td><span class=\"lp-ex\">Each of the proposals was carefully reviewed.</span></td>\n      <td>Cấm viết <code>every of</code>; phải dùng <code>Each of</code> hoặc <code>Every one of</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Please give me an one-week extension on the deadline.</del></td>\n      <td><span class=\"lp-ex\">Please give me a one-week extension on the deadline.</span></td>\n      <td><code>One</code> đọc bắt đầu bằng âm <span class=\"lp-ipa\">/w/</span> nên dùng <code>a</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ We do not have many information about the merger.</del></td>\n      <td><span class=\"lp-ex\">We do not have much information about the merger.</span></td>\n      <td><code>Information</code> không đếm được nên phải dùng <code>much</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ The company has other branch in Singapore.</del></td>\n      <td><span class=\"lp-ex\">The company has another branch in Singapore.</span></td>\n      <td><code>Branch</code> số ít không xác định phải đi với <code>another</code>.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<p>Áp dụng công thức 3 bước dưới đây cho mọi câu hỏi Mạo từ &amp; Lượng từ trong Part 5:</p>\n<ol>\n  <li><strong>Bước 1 — Phân loại Danh từ sau chỗ trống:</strong> Đếm được số ít (<code>a/an/each/every/another</code>), Số nhiều (<code>many/several/few/other/both</code>), hay Không đếm được (<code>much/little</code>).</li>\n  <li><strong>Bước 2 — Soi chữ <code>of</code> và <code>the/sở hữu</code>:</strong> Có <code>of the</code> → loại <code>every</code> và <code>almost</code>; không có <code>of</code> → loại cụm có <code>of</code>.</li>\n  <li><strong>Bước 3 — Kiểm tra âm đọc <code>a/an</code> &amp; Hòa hợp Chủ–Vị:</strong> Nhớ <code>each of + V(ít)</code> và <code>the number of + V(ít)</code> vs <code>a number of + V(nhiều)</code>.</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">To qualify for free express shipping, customers must spend _____ fifty dollars on eligible stationery items.</span>\n  (A) a &nbsp;|&nbsp; (B) an &nbsp;|&nbsp; (C) another &nbsp;|&nbsp; (D) at least<br>\n  <em>Đáp án:</em> <strong>(D) at least</strong> — Phía sau là số tiền <code>fifty dollars</code> (số nhiều) nên chọn <code>at least</code>. Câu chuẩn: <span class=\"lp-ex\">Customers must spend at least fifty dollars on eligible items.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">Because our main conference hall is being repainted, we will need to book _____ venue for Thursday's seminar.</span>\n  (A) other &nbsp;|&nbsp; (B) others &nbsp;|&nbsp; (C) another &nbsp;|&nbsp; (D) many<br>\n  <em>Đáp án:</em> <strong>(C) another</strong> — Danh từ số ít <code>venue</code> cần <code>another</code>. Câu chuẩn: <span class=\"lp-ex\">We will need to book another venue for Thursday's seminar.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">Only _____ manufacturing plants in the region have achieved full zero-waste certification so far.</span>\n  (A) a little &nbsp;|&nbsp; (B) much &nbsp;|&nbsp; (C) a few &nbsp;|&nbsp; (D) every<br>\n  <em>Đáp án:</em> <strong>(C) a few</strong> — Danh từ số nhiều <code>plants</code> đi với <code>a few</code>. Câu chuẩn: <span class=\"lp-ex\">Only a few manufacturing plants have achieved zero-waste certification.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">The legal department confirmed that _____ of the vendor agreements requires a notarized signature.</span>\n  (A) all &nbsp;|&nbsp; (B) both &nbsp;|&nbsp; (C) every &nbsp;|&nbsp; (D) each<br>\n  <em>Đáp án:</em> <strong>(D) each</strong> — Có chữ <code>of</code> (loại <code>every</code>) và động từ số ít <code>requires</code> → chọn <code>each</code>. Câu chuẩn: <span class=\"lp-ex\">Each of the vendor agreements requires a notarized signature.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">Before moving to Berlin, Dr. Nguyen held _____ honorary advisory position at a medical research center in Toronto.</span>\n  (A) a &nbsp;|&nbsp; (B) an &nbsp;|&nbsp; (C) many &nbsp;|&nbsp; (D) several<br>\n  <em>Đáp án:</em> <strong>(B) an</strong> — Tính từ <code>honorary</code> <span class=\"lp-ipa\">/ˈɑːnəreri/</span> có <code>h</code> câm, đọc bắt đầu bằng nguyên âm nên dùng <code>an</code>. Câu chuẩn: <span class=\"lp-ex\">Dr. Nguyen held an honorary advisory position at a research center.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. Mạo từ a / an / the chuẩn phát âm & ngữ cảnh",
        "bullets": [
          "Dùng an trước âm nguyên âm (KHÔNG chỉ nhìn chữ cái!): an hour, an honest mistake, an MBA degree; nhưng a university, a uniform, a European branch, a one-year contract (đọc âm /j/ hoặc /w/).",
          "Dùng the cho danh từ đã xác định, duy nhất, so sánh nhất (the largest branch) hoặc có cụm giới từ bổ nghĩa phía sau (the quality of the materials).",
          "Không dùng mạo từ trước danh từ không đếm được hoặc danh từ số nhiều nói chung chung (Information is valuable)."
        ]
      },
      {
        "heading": "2. Lượng từ hay ra thi & Bẫy có/không có 'of'",
        "bullets": [
          "Đi với Danh từ số ít: each, every, another (Lưu ý: each of + the + N số nhiều + V số ít; KHÔNG có every of!).",
          "Đi với Danh từ số nhiều: many, several, a few (vài - tích cực), few (rất ít - tiêu cực), a number of, both.",
          "Đi với Danh từ không đếm được: much, a little (một chút), little (rất ít), a great deal of.",
          "Bẫy kinh điển MOST vs ALMOST: most + N số nhiều/KĐĐ (most employees) hoặc most of the + N (most of the employees). Almost là TRẠNG TỪ, KHÔNG đứng trực tiếp trước danh từ (phải là almost all employees / almost every day)."
        ]
      }
    ],
    "examples": [
      {
        "en": "The firm signed <b>a</b> one-year maintenance agreement with an authorized local dealer.",
        "vi": "Công ty đã ký một hợp đồng bảo trì một năm với đại lý được ủy quyền tại địa phương.",
        "note": "One phát âm bắt đầu bằng phụ âm /w/ -> dùng a one-year, còn authorized bắt đầu bằng nguyên âm -> dùng an."
      },
      {
        "en": "<b>Most</b> employees prefer flexible morning hours during the winter months.",
        "vi": "Hầu hết nhân viên thích khung giờ buổi sáng linh hoạt trong những tháng mùa đông.",
        "note": "Most đi trực tiếp trước danh từ số nhiều không có mạo từ; nếu có the phải viết Most of the employees."
      },
      {
        "en": "<b>Each</b> of the regional branches must submit its monthly inventory audit by the 5th.",
        "vi": "Mỗi chi nhánh khu vực phải nộp báo cáo kiểm kê hàng tháng trước ngày mùng 5.",
        "note": "Cấu trúc Each of the + N số nhiều (branches) + động từ số ít (must submit / its)."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Almost staff members attended the cybersecurity seminar yesterday.",
        "right": "<b>Almost all</b> staff members (hoặc <b>Most</b> staff members) attended the cybersecurity seminar yesterday.",
        "exp": "Almost là trạng từ nên không đứng trực tiếp trước danh từ; phải đi với all/every/no/số từ, hoặc đổi sang Most."
      },
      {
        "wrong": "Every of the applicants received a written confirmation e-mail.",
        "right": "<b>Each of</b> the applicants (hoặc <b>Every one of</b> the applicants) received a written confirmation e-mail.",
        "exp": "Every không bao giờ đi trực tiếp với of; phải dùng each of hoặc every one of."
      }
    ],
    "quiz": [
      {
        "q": "All full-time associates are eligible for _____ annual health screening covered by the company.",
        "qVi": "Tất cả nhân viên toàn thời gian đều đủ điều kiện tham gia _____ đợt khám sức khỏe hằng năm do công ty chi trả.",
        "opts": [
          "an",
          "a",
          "many",
          "few"
        ],
        "optsVi": [
          "một (Mạo từ + nguyên âm)",
          "một (Mạo từ + phụ âm)",
          "nhiều (Lượng từ số nhiều)",
          "ít (Lượng từ số nhiều)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (an). Danh từ đếm được số ít annual health screening bắt đầu bằng âm nguyên âm /æ/ của từ annual -> dùng mạo từ an. Loại B (sai âm nguyên âm), C và D (chỉ đi với danh từ số nhiều)."
      },
      {
        "q": "_____ of the newly hired interns has been assigned an experienced mentor for the summer.",
        "qVi": "_____ trong số các thực tập sinh mới được tuyển đã được phân công một người hướng dẫn giàu kinh nghiệm cho mùa hè.",
        "opts": [
          "Every",
          "Many",
          "Each",
          "Both"
        ],
        "optsVi": [
          "Mỗi (Từ hạn định số ít)",
          "Nhiều (Lượng từ số nhiều)",
          "Mỗi một (Đại từ/Hạn định số ít)",
          "Cả hai (Lượng từ số đôi)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (Each). Ngay sau chỗ trống có giới từ of và động từ chia số ít (has been assigned) -> chỉ có Each of đáp ứng cả hai điều kiện. Loại A (không có Every of), B và D (đi với động từ số nhiều)."
      },
      {
        "q": "The logistics survey revealed that _____ respondents were satisfied with the overnight courier speed.",
        "qVi": "Khảo sát hậu cần cho thấy _____ người tham gia khảo sát hài lòng với tốc độ chuyển phát qua đêm.",
        "opts": [
          "almost",
          "every",
          "much",
          "most"
        ],
        "optsVi": [
          "hầu như / gần như (Adv)",
          "mọi (Từ hạn định số ít)",
          "nhiều (Lượng từ KĐĐ)",
          "hầu hết (Lượng từ số nhiều)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (most). Trước danh từ đếm được số nhiều không có mạo từ (respondents) dùng most (hầu hết). Loại A (almost là trạng từ, không đứng trực tiếp trước danh từ), C (much chỉ đi với N không đếm được) và B (every đi với N số ít)."
      },
      {
        "q": "Because the factory experienced _____ equipment downtime this quarter, production targets were easily exceeded.",
        "qVi": "Vì nhà máy gặp _____ thời gian dừng máy trong quý này, các chỉ tiêu sản xuất đã dễ dàng vượt mức.",
        "opts": [
          "few",
          "little",
          "many",
          "several"
        ],
        "optsVi": [
          "rất ít (Lượng từ + N đếm được)",
          "rất ít (Lượng từ + N không đếm được)",
          "nhiều (Lượng từ + N số nhiều)",
          "một vài (Lượng từ + N số nhiều)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (little). Equipment downtime (thời gian máy ngừng hoạt động) là danh từ không đếm được, và ngữ cảnh vượt mục tiêu sản xuất cần nghĩa rất ít (little). Loại A, C, D vì đều chỉ đi với danh từ đếm được số nhiều."
      },
      {
        "q": "The purchasing officer requested _____ quote from a second printing vendor to compare unit costs.",
        "qVi": "Chuyên viên mua sắm đã yêu cầu _____ bảng báo giá từ một nhà cung cấp in ấn thứ hai để so sánh đơn giá.",
        "opts": [
          "other",
          "others",
          "another",
          "many"
        ],
        "optsVi": [
          "khác (other + N số nhiều/KĐĐ)",
          "những cái khác (Đại từ)",
          "một ... khác (another + N số ít)",
          "nhiều (many + N số nhiều)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (another). Danh từ quote ở dạng đếm được số ít -> dùng another + N số ít (một bảng báo giá khác). Loại A (other đi với N số nhiều/KĐĐ), B (others là đại từ không kèm N) và D (many đi với N số nhiều)."
      },
      {
        "q": "_____ the participants who completed the online feedback form received a ten-dollar voucher.",
        "qVi": "_____ những người tham gia đã hoàn thành biểu mẫu phản hồi trực tuyến đều nhận được phiếu mua hàng mười đô la.",
        "opts": [
          "Most of",
          "Every",
          "Almost",
          "Much of"
        ],
        "optsVi": [
          "Hầu hết trong số (Cụm lượng từ + N số nhiều)",
          "Mỗi / Mọi (Từ hạn định số ít)",
          "Gần như (Trạng từ)",
          "Phần lớn (Cụm lượng từ + N KĐĐ)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (Most of). Phía sau có mạo từ the + danh từ số nhiều (the participants) -> bắt buộc dùng Most of the + N số nhiều. Loại C (thiếu all), B (every không đứng trước the + N số nhiều) và D (much chỉ dùng cho danh từ không đếm được)."
      }
    ]
  },
  {
    "id": "tg_12",
    "order": 12,
    "level": 1,
    "unitTitle": "Chặng 1 • Lấy gốc Từ loại & 6 Thì cơ bản (0–350)",
    "category": "Liên từ & Giới từ",
    "partTag": "Part 5–6",
    "title": "Giới từ Thời gian & Địa điểm (in/on/at/by/until/within)",
    "speedTip": "Mẹo 5 giây: Hạn chót nộp/gửi (submit/return/complete) chọn BY; hành động kéo dài liên tục (remain/stay/last/continue) chọn UNTIL; khoảng thời gian đếm số (5 business days / 24 hours) chọn WITHIN.",
    "formula": "at (giờ/điểm cụ thể) | on (ngày/thứ) | in (tháng/năm/mùa) | by (trước hạn) vs until (cho đến khi) | within (trong vòng)",
    "summary": "Giới từ là nhóm câu hỏi cực dễ mất điểm oan nếu dịch theo thói quen tiếng Việt. Nắm chắc sự khác biệt giữa by vs until, within vs during, và bộ ba in/on/at giúp bạn xử lý gọn gàng cả Part 5 lẫn Part 6.",
    "lectureHtml": "<h2>1. Bản chất &amp; Phản xạ 5 giây: Giới từ Thời gian &amp; Địa điểm</h2>\n<p>Câu hỏi <strong>Giới từ (Prepositions)</strong> xuất hiện trung bình 4–6 câu mỗi đề TOEIC Part 5–6 và rất dễ mất điểm oan nếu dịch theo thói quen tiếng Việt (ví dụ dịch \"cho đến thứ Sáu\" liền chọn <code>until</code> cho hành động \"nộp trước hạn chót thứ Sáu\" — trong khi tiếng Anh bắt buộc dùng <code>by</code>).</p>\n<p>Phản xạ 5 giây siêu tốc trong phòng thi: Nhìn thẳng vào <strong>Động từ đứng trước</strong> và <strong>Danh từ đứng sau chỗ trống</strong>! Hành động dứt điểm một lần trước hạn chót (<code>submit</code>, <code>pay</code>, <code>reply</code>, <code>return</code>) → <strong><code>BY</code></strong>; Trạng thái kéo dài liên tục (<code>stay</code>, <code>remain</code>, <code>last</code>, <code>be open</code>, <code>continue</code>) → <strong><code>UNTIL</code></strong>; Khoảng thời gian đếm số → <strong><code>WITHIN</code></strong>; Tên sự kiện hoặc giai đoạn → <strong><code>DURING</code></strong>.</p>\n\n<h3>Quy tắc \"Tam giác Thời gian &amp; Địa điểm\" <code>AT – ON – IN</code> (từ nhỏ đến lớn)</h3>\n<ul>\n  <li><strong><code>AT</code> (Giờ cụ thể / Địa chỉ có số nhà / Điểm chạm):</strong> <span class=\"lp-ex\">at 9:00 A.M.</span>, <span class=\"lp-ex\">at noon</span>, <span class=\"lp-ex\">at midnight</span>, <span class=\"lp-ex\">at 420 Oak Street</span>, <span class=\"lp-ex\">at the reception desk</span>, <span class=\"lp-ex\">at the main entrance</span>.</li>\n  <li><strong><code>ON</code> (Ngày / Thứ / Bề mặt / Tầng lầu / Website):</strong> <span class=\"lp-ex\">on Monday</span>, <span class=\"lp-ex\">on October 15</span>, <span class=\"lp-ex\">on weekdays</span>, <span class=\"lp-ex\">on the fourth floor</span>, <span class=\"lp-ex\">on our company website</span>.</li>\n  <li><strong><code>IN</code> (Tháng / Quý / Năm / Phòng kín / Thành phố / Quốc gia):</strong> <span class=\"lp-ex\">in March</span>, <span class=\"lp-ex\">in the third quarter</span>, <span class=\"lp-ex\">in 2026</span>, <span class=\"lp-ex\">in the morning</span>, <span class=\"lp-ex\">in the conference room</span>, <span class=\"lp-ex\">in Seattle</span>.</li>\n</ul>\n\n<h3>Mẹo Nghe (Part 2–4) &amp; Phát âm Giới từ trong lời nói nhanh</h3>\n<ul>\n  <li>Giới từ đọc lướt nhẹ: <code>at</code> <span class=\"lp-ipa\">/ət/</span> (<span class=\"lp-ex\">at nine</span>), <code>for</code> <span class=\"lp-ipa\">/fər/</span>, <code>until</code> <span class=\"lp-ipa\">/ənˈtɪl/</span>, <code>within</code> <span class=\"lp-ipa\">/wɪˈðɪn/</span>.</li>\n  <li>Bẫy Part 2: Câu hỏi <code>When is the report due?</code> trả lời bằng <code>By</code> (<span class=\"lp-ex\">By five o'clock today.</span> <span class=\"lp-ipa\">/baɪ/</span>); câu hỏi <code>How long will it stay open?</code> trả lời bằng <code>Until</code> (<span class=\"lp-ex\">Until the end of August.</span>).</li>\n</ul>\n\n<h2>2. Bảng So sánh 3 cặp Giới từ Thời gian dễ nhầm nhất ETS</h2>\n<p>Thuộc lòng bảng đối chiếu 3 cặp giới từ dưới đây giúp bạn giải quyết gọn gàng hầu hết các câu hỏi giới từ Part 5–6:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Giới từ</th>\n      <th>Quy tắc &amp; Động từ đi kèm</th>\n      <th>Cấu trúc sau giới từ</th>\n      <th>Ví dụ công sở chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><strong><code>BY</code></strong></td>\n      <td>Hành động dứt điểm trước hạn: <code>submit</code>, <code>return</code>, <code>pay</code>, <code>reply</code></td>\n      <td><code>by + mốc thời gian</code></td>\n      <td><span class=\"lp-ex\">Please return your signed badge application by Wednesday noon.</span></td>\n    </tr>\n    <tr>\n      <td><strong><code>UNTIL</code></strong></td>\n      <td>Trạng thái liên tục: <code>stay</code>, <code>remain</code>, <code>last</code>, <code>be open/closed</code></td>\n      <td><code>until + mốc thời gian</code></td>\n      <td><span class=\"lp-ex\">The west parking garage will remain closed until Monday morning.</span></td>\n    </tr>\n    <tr>\n      <td><strong><code>WITHIN</code></strong></td>\n      <td>Hoàn tất trong khung thời gian giới hạn</td>\n      <td><code>within + số lượng TG</code></td>\n      <td><span class=\"lp-ex\">Customer support resolves billing tickets within twenty-four hours.</span></td>\n    </tr>\n    <tr>\n      <td><strong><code>DURING</code></strong></td>\n      <td>Diễn ra trong một sự kiện / giai đoạn</td>\n      <td><code>during + tên sự kiện</code> (CẤM số đếm!)</td>\n      <td><span class=\"lp-ex\">Please silence all mobile phones during the keynote presentation.</span></td>\n    </tr>\n    <tr>\n      <td><strong><code>FOR</code></strong></td>\n      <td>Đo độ dài khoảng thời gian</td>\n      <td><code>for + số lượng TG</code></td>\n      <td><span class=\"lp-ex\">Our company has rented this warehouse space for six years.</span></td>\n    </tr>\n    <tr>\n      <td><strong><code>SINCE</code></strong></td>\n      <td>Mốc khởi đầu kéo tới hiện tại (HTHT)</td>\n      <td><code>since + mốc quá khứ</code></td>\n      <td><span class=\"lp-ex\">Online orders have risen steadily since last November.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>3 ngoại lệ cực hay thi với <code>IN / ON / AT</code> &amp; Cụm giới từ ghép</h3>\n<ul>\n  <li><strong>Cấm dùng <code>in/on/at</code> trước <code>this / next / last / every</code>:</strong> Hãy viết <span class=\"lp-ex\">The board meets next Tuesday.</span> (tuyệt đối không viết <del>on next Tuesday</del> hay <del>in last month</del>).</li>\n  <li><strong><code>In time</code> (vừa kịp lúc trước khi trễ) vs <code>On time</code> (đúng giờ theo lịch trình):</strong> <span class=\"lp-ex\">The morning express train always departs on time.</span> vs <span class=\"lp-ex\">We submitted the grant proposal just in time for the deadline.</span></li>\n  <li><strong><code>Monday through Friday</code>:</strong> Trong văn bản doanh nghiệp Mỹ, giới từ <code>through</code> mang nghĩa <strong>bao gồm cả ngày cuối</strong> (từ thứ Hai đến hết thứ Sáu): <span class=\"lp-ex\">Our branch offices remain open Monday through Friday.</span></li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Thông báo &amp; Hợp đồng (Part 5–6–7)</h2>\n<ul>\n  <li><strong>Trong Chính sách đổi trả &amp; Bảo hành (Part 6–7):</strong> Cụm <code>within + số ngày + of</code> quyết định chính xác điều kiện hoàn tiền cho khách hàng: <span class=\"lp-ex\">Unused merchandise may be returned for a full refund within thirty days of purchase.</span></li>\n  <li><strong>Trong Thông báo bảo trì &amp; Đóng cửa (Memo):</strong> Phối hợp đối lập giữa <code>until</code> (thời gian đóng kéo dài) và <code>by</code> (hạn hoàn tất công việc): <span class=\"lp-ex\">Elevator B will remain out of service until Thursday at five, and contractors must clear all debris by noon.</span></li>\n  <li><strong>Trong Lịch trình hội thảo &amp; Thư mời (Part 7):</strong> Kết hợp trọn bộ địa điểm <code>in + phòng</code>, <code>on + tầng</code>, <code>at + tòa nhà</code> trong cùng một câu chỉ dẫn: <span class=\"lp-ex\">The seminar will be held in Room 402 on the fourth floor at the Regent Convention Center.</span></li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS về Giới từ Thời gian &amp; Địa điểm</h2>\n<p>Hãy nắm vững 4 bẫy kinh điển dưới đây để không bao giờ mất điểm do thói quen dịch từng chữ tiếng Việt:</p>\n\n<blockquote>\n  <strong>Bẫy 1 — Dùng <code>until</code> cho hành động Nộp / Gửi trước hạn chót (phải là <code>by</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">All departmental budget proposals must be submitted to the finance office _____ five o'clock on Friday.</span>\n  (A) until &nbsp;|&nbsp; (B) by &nbsp;|&nbsp; (C) during &nbsp;|&nbsp; (D) for<br>\n  <strong>Mổ xẻ:</strong> Rất nhiều thí sinh dịch \"nộp cho đến 5 giờ\" liền chọn (A) <code>until</code>! Nhưng động từ <code>must be submitted</code> là hành động dứt điểm một lần trước hạn chót (không phải nộp liên tục suốt tuần) → bắt buộc chọn <strong>(B) by</strong>: <span class=\"lp-ex\">All budget proposals must be submitted by five o'clock on Friday.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Dùng <code>during</code> trước khoảng thời gian có Số đếm (phải dùng <code>within</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Our technical support specialists guarantee a response to all urgent system tickets _____ two hours.</span>\n  (A) during &nbsp;|&nbsp; (B) until &nbsp;|&nbsp; (C) within &nbsp;|&nbsp; (D) since<br>\n  <strong>Mổ xẻ:</strong> <code>During</code> chỉ đi với danh từ sự kiện/giai đoạn (<code>during the meeting</code>), tuyệt đối không đi với số lượng thời gian đếm được như <code>two hours</code>! Để diễn tả \"trong vòng 2 giờ\", chọn <strong>(C) within</strong>: <span class=\"lp-ex\">Support specialists guarantee a response within two hours.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Dùng <code>in</code> trước ngày có kèm tên Tháng (phải dùng <code>on</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The revised employee wellness benefits are scheduled to take effect _____ January fifteenth.</span>\n  (A) at &nbsp;|&nbsp; (B) in &nbsp;|&nbsp; (C) on &nbsp;|&nbsp; (D) for<br>\n  <strong>Mổ xẻ:</strong> Thấy chữ <code>January</code> nhiều bạn phản xạ chọn (B) <code>in</code>, nhưng phía sau có kèm ngày cụ thể <code>fifteenth</code>! Hễ có ngày cụ thể là ưu tiên giới từ <strong>(C) on</strong>: <span class=\"lp-ex\">The revised employee wellness benefits take effect on January fifteenth.</span>\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Bẫy Địa điểm: Tầng lầu dùng <code>on</code> (không dùng <code>in / at</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The orientation session for newly hired engineers will take place _____ the third floor of the West Annex.</span>\n  (A) in &nbsp;|&nbsp; (B) at &nbsp;|&nbsp; (C) on &nbsp;|&nbsp; (D) to<br>\n  <strong>Mổ xẻ:</strong> Trong tiếng Việt ta nói \"ở tầng ba\" nên dễ khoanh nhầm <code>in</code> hoặc <code>at</code>, nhưng tầng lầu (<code>the third floor</code>) được coi là một bề mặt sàn nên bắt buộc dùng <strong>(C) on</strong>: <span class=\"lp-ex\">The orientation session will take place on the third floor.</span>\n</blockquote>\n\n<h2>5. Bảng 12 Cụm Giới từ Thời gian &amp; Địa điểm Tần suất cao</h2>\n<p>Ghi nhớ 12 cụm kết hợp cố định dưới đây để phản xạ đúng ngay lập tức trong Part 5 và Part 6:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Loại</th>\n      <th>Cụm chuẩn ETS</th>\n      <th>Nghĩa thương mại</th>\n      <th>Ví dụ ngữ cảnh thực tế</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td>Hạn chót</td>\n      <td><code>by the end of the week</code></td>\n      <td>chậm nhất cuối tuần</td>\n      <td><span class=\"lp-ex\">Please finalize your travel itinerary by the end of the week.</span></td>\n    </tr>\n    <tr>\n      <td>Kéo dài</td>\n      <td><code>remain open until</code></td>\n      <td>mở cửa cho đến khi</td>\n      <td><span class=\"lp-ex\">The downtown branch will remain open until eight o'clock tonight.</span></td>\n    </tr>\n    <tr>\n      <td>Trong vòng</td>\n      <td><code>within five business days</code></td>\n      <td>trong 5 ngày làm việc</td>\n      <td><span class=\"lp-ex\">Refunds are issued automatically within five business days.</span></td>\n    </tr>\n    <tr>\n      <td>Trong suốt</td>\n      <td><code>during peak hours</code></td>\n      <td>trong giờ cao điểm</td>\n      <td><span class=\"lp-ex\">Additional cashiers are scheduled during peak holiday shopping hours.</span></td>\n    </tr>\n    <tr>\n      <td>Mốc ngày</td>\n      <td><code>on weekdays</code></td>\n      <td>vào ngày thường</td>\n      <td><span class=\"lp-ex\">Shuttle service operates every fifteen minutes on weekdays.</span></td>\n    </tr>\n    <tr>\n      <td>Mốc quý</td>\n      <td><code>in the second quarter</code></td>\n      <td>vào quý hai</td>\n      <td><span class=\"lp-ex\">Construction of the new packaging line begins in the second quarter.</span></td>\n    </tr>\n    <tr>\n      <td>Đúng giờ</td>\n      <td><code>arrive on time</code></td>\n      <td>đến đúng giờ</td>\n      <td><span class=\"lp-ex\">All panel speakers arrived on time despite heavy morning traffic.</span></td>\n    </tr>\n    <tr>\n      <td>Địa điểm</td>\n      <td><code>at the reception desk</code></td>\n      <td>tại quầy lễ tân</td>\n      <td><span class=\"lp-ex\">Visiting contractors must sign in at the reception desk first.</span></td>\n    </tr>\n    <tr>\n      <td>Địa điểm</td>\n      <td><code>on the fifth floor</code></td>\n      <td>ở tầng năm</td>\n      <td><span class=\"lp-ex\">Our human resources office is located on the fifth floor.</span></td>\n    </tr>\n    <tr>\n      <td>Nền tảng</td>\n      <td><code>on our website</code></td>\n      <td>trên trang web</td>\n      <td><span class=\"lp-ex\">Updated product manuals are available on our website free of charge.</span></td>\n    </tr>\n    <tr>\n      <td>Kịp lúc</td>\n      <td><code>just in time for</code></td>\n      <td>vừa kịp lúc cho...</td>\n      <td><span class=\"lp-ex\">The printed brochures arrived just in time for the trade expo.</span></td>\n    </tr>\n    <tr>\n      <td>Khoảng ngày</td>\n      <td><code>from Monday through Friday</code></td>\n      <td>từ thứ Hai đến hết thứ Sáu</td>\n      <td><span class=\"lp-ex\">Our customer hotline operates from Monday through Friday.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người Việt về Giới từ Thời gian &amp; Địa điểm</h2>\n<p>Kiểm tra ngay 5 thói quen dịch từng chữ tiếng Việt sau đây để không mất điểm oan:</p>\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai thường gặp</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ Please pay this invoice until October 10.</del></td>\n      <td><span class=\"lp-ex\">Please pay this invoice by October 10.</span></td>\n      <td>Hành động dứt điểm trước hạn chót dùng <code>by</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ We will ship the replacement during three days.</del></td>\n      <td><span class=\"lp-ex\">We will ship the replacement within three days.</span></td>\n      <td><code>During</code> không đi với số lượng thời gian đếm được; dùng <code>within</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Let us schedule a team lunch on next Friday.</del></td>\n      <td><span class=\"lp-ex\">Let us schedule a team lunch next Friday.</span></td>\n      <td>Không dùng <code>in/on/at</code> trước <code>next</code>, <code>last</code>, <code>this</code>, <code>every</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ The accounting suite is in the second floor.</del></td>\n      <td><span class=\"lp-ex\">The accounting suite is on the second floor.</span></td>\n      <td>Tầng lầu (<code>floor</code>) luôn đi với giới từ <code>on</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Read the instructions carefully in the website.</del></td>\n      <td><span class=\"lp-ex\">Read the instructions carefully on the website.</span></td>\n      <td>Nền tảng số (website, internet, phone) dùng giới từ <code>on</code>.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<p>Mỗi khi gặp câu hỏi giới từ Thời gian hoặc Địa điểm trong Part 5–6, hãy chạy đúng quy trình 3 bước này:</p>\n<ol>\n  <li><strong>Bước 1 — Phân biệt Động từ dứt điểm vs Liên tục:</strong> Nộp/gửi/trả trước hạn → <strong><code>by</code></strong>; giữ trạng thái kéo dài → <strong><code>until</code></strong>; khung số đếm → <strong><code>within</code></strong>; sự kiện → <strong><code>during</code></strong>.</li>\n  <li><strong>Bước 2 — Soi kích cỡ mốc Thời gian / Không gian:</strong> Giờ/số nhà/điểm chạm → <strong><code>at</code></strong>; Ngày/thứ/tầng lầu/website → <strong><code>on</code></strong>; Tháng/quý/năm/phòng/thành phố → <strong><code>in</code></strong>.</li>\n  <li><strong>Bước 3 — Rà từ cấm giới từ:</strong> Tránh chèn <code>in/on/at</code> trước <code>next</code>, <code>last</code>, <code>this</code>, <code>every</code>.</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">Employees wishing to join the company health plan must submit their enrollment forms _____ December fifteenth.</span>\n  (A) until &nbsp;|&nbsp; (B) by &nbsp;|&nbsp; (C) during &nbsp;|&nbsp; (D) for<br>\n  <em>Đáp án:</em> <strong>(B) by</strong> — Hành động <code>submit</code> trước hạn chót chọn <code>by</code>. Câu chuẩn: <span class=\"lp-ex\">Employees must submit their enrollment forms by December fifteenth.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">Due to annual inventory counting, the flagship retail store will remain closed _____ seven o'clock tomorrow morning.</span>\n  (A) by &nbsp;|&nbsp; (B) within &nbsp;|&nbsp; (C) until &nbsp;|&nbsp; (D) during<br>\n  <em>Đáp án:</em> <strong>(C) until</strong> — Trạng thái kéo dài <code>will remain closed</code> chọn <code>until</code>. Câu chuẩn: <span class=\"lp-ex\">The flagship retail store will remain closed until seven o'clock tomorrow.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">Our warranty center promises to inspect and repair any defective laptops _____ ten business days of receipt.</span>\n  (A) during &nbsp;|&nbsp; (B) until &nbsp;|&nbsp; (C) within &nbsp;|&nbsp; (D) since<br>\n  <em>Đáp án:</em> <strong>(C) within</strong> — Khoảng thời gian có số đếm <code>ten business days</code> chọn <code>within</code>. Câu chuẩn: <span class=\"lp-ex\">Our center promises to repair defective laptops within ten business days.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">All visiting suppliers should check in with the security officer _____ the main lobby entrance before entering the plant.</span>\n  (A) on &nbsp;|&nbsp; (B) at &nbsp;|&nbsp; (C) during &nbsp;|&nbsp; (D) into<br>\n  <em>Đáp án:</em> <strong>(B) at</strong> — Điểm chạm/cổng vào cụ thể dùng <code>at</code>. Câu chuẩn: <span class=\"lp-ex\">All visiting suppliers should check in at the main lobby entrance.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">Detailed safety checklists and emergency exit maps can be downloaded directly _____ our corporate intranet page.</span>\n  (A) at &nbsp;|&nbsp; (B) in &nbsp;|&nbsp; (C) on &nbsp;|&nbsp; (D) until<br>\n  <em>Đáp án:</em> <strong>(C) on</strong> — Trang mạng nội bộ / website đi với giới từ <code>on</code>. Câu chuẩn: <span class=\"lp-ex\">Detailed safety checklists can be downloaded directly on our corporate intranet page.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. Bộ ba Thời gian & Địa điểm: AT – ON – IN",
        "bullets": [
          "AT: Giờ cụ thể (at 9:00 A.M., at noon) và địa điểm/điểm chốt cụ thể (at the reception desk, at 420 Oak Street, at the entrance).",
          "ON: Thứ, ngày cụ thể, ngày lễ có chữ Day (on Monday, on October 15, on weekdays) và bề mặt/tầng lầu (on the third floor, on the website).",
          "IN: Tháng, quý, năm, mùa, buổi (in March, in the third quarter, in 2026, in the morning) và không gian bao quanh/thành phố/quốc gia (in Seattle, in the conference room)."
        ]
      },
      {
        "heading": "2. 3 cặp Giới từ thời gian hay gài bẫy nhất ETS TOEIC",
        "bullets": [
          "BY (trước hoặc chậm nhất vào hạn chót — dùng với hành động chấm dứt một lần: submit, pay, reply, register) vs UNTIL (kéo dài liên tục đến mốc đó — dùng với stay, remain, last, be open, continue).",
          "WITHIN + khoảng thời gian đếm số (within 7 days, within two weeks: trong vòng...) vs DURING + danh từ chỉ sự kiện/giai đoạn (during the meeting, during peak season — KHÔNG dùng during + số đếm như during 3 days!).",
          "FOR + khoảng thời gian đếm số (for three hours) vs SINCE + mốc thời gian bắt đầu (since last Monday)."
        ]
      }
    ],
    "examples": [
      {
        "en": "All expense reimbursement forms must be submitted <b>by</b> 5:00 P.M. on Friday.",
        "vi": "Tất cả mẫu đơn hoàn trả chi phí phải được nộp chậm nhất vào 5 giờ chiều thứ Sáu.",
        "note": "Submitted là hành động hoàn thành trước hạn chót -> dùng by; thứ Sáu cụ thể -> dùng on."
      },
      {
        "en": "The underground parking garage will remain closed for resurfacing <b>until</b> Wednesday morning.",
        "vi": "Bãi đỗ xe tầng hầm sẽ duy trì đóng cửa để trải lại mặt sàn cho đến sáng thứ Tư.",
        "note": "Remain closed là trạng thái kéo dài liên tục -> bắt buộc dùng until, không dùng by."
      },
      {
        "en": "Refunds for returned merchandise are typically processed <b>within</b> five business days.",
        "vi": "Tiền hoàn lại cho hàng hóa bị trả thường được xử lý trong vòng năm ngày làm việc.",
        "note": "Trong vòng + số ngày cụ thể (five business days) -> dùng within."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Please return the signed contract until May 20.",
        "right": "Please return the signed contract <b>by</b> May 20.",
        "exp": "Return (gửi trả) là hành động diễn ra trước hạn chót, không phải trạng thái kéo dài -> dùng by."
      },
      {
        "wrong": "Our technician will resolve the issue during 48 hours.",
        "right": "Our technician will resolve the issue <b>within</b> 48 hours.",
        "exp": "During đi với tên sự kiện/giai đoạn (during the workshop), không đi với mốc số lượng thời gian giới hạn (within 48 hours)."
      }
    ],
    "quiz": [
      {
        "q": "Applicants interested in the overseas fellowship must upload their portfolios _____ November 30.",
        "qVi": "Các ứng viên quan tâm đến học bổng nước ngoài phải tải hồ sơ năng lực lên _____ ngày 30 tháng 11.",
        "opts": [
          "until",
          "among",
          "during",
          "by"
        ],
        "optsVi": [
          "cho đến khi (Giới từ / Liên từ)",
          "trong số (Giới từ)",
          "trong suốt (Giới từ)",
          "trước / chậm nhất vào (Giới từ)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (by). Upload (tải lên) là hành động có hạn chót -> chọn by (chậm nhất vào ngày 30/11). Loại A (until dùng cho trạng thái kéo dài), C (during + sự kiện) và B (among + danh từ số nhiều)."
      },
      {
        "q": "The museum's special architecture exhibit will stay open to the public _____ the end of August.",
        "qVi": "Triển lãm kiến trúc đặc biệt của bảo tàng sẽ tiếp tục mở cửa cho công chúng _____ cuối tháng Tám.",
        "opts": [
          "by",
          "until",
          "within",
          "at"
        ],
        "optsVi": [
          "trước / chậm nhất vào (Giới từ)",
          "cho đến hết (Giới từ)",
          "trong vòng (Giới từ)",
          "vào lúc (Giới từ)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (until). Cụm stay open (duy trì mở cửa) chỉ trạng thái kéo dài liên tục đến một mốc thời gian -> chọn until. Loại A (by chỉ hạn chót một lần), C (within + khoảng thời gian) và D (at không diễn tả sự kéo dài)."
      },
      {
        "q": "Any damaged items may be exchanged for a full replacement _____ thirty days of the purchase date.",
        "qVi": "Mọi sản phẩm bị hư hỏng có thể được đổi lấy sản phẩm thay thế hoàn chỉnh _____ ba mươi ngày kể từ ngày mua.",
        "opts": [
          "during",
          "until",
          "within",
          "since"
        ],
        "optsVi": [
          "trong suốt (Giới từ)",
          "cho đến khi (Giới từ)",
          "trong vòng (Giới từ)",
          "kể từ (Giới từ / Liên từ)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (within). Đứng trước khoảng thời gian giới hạn (thirty days of the purchase date) chọn within (trong vòng 30 ngày). Loại A (during không đi với số ngày), B (until) và D (since + mốc quá khứ)."
      },
      {
        "q": "The keynote luncheon for regional franchisees will take place _____ the fourth floor of the Regent Hotel.",
        "qVi": "Bữa trưa phát biểu chính dành cho các đơn vị nhượng quyền khu vực sẽ diễn ra _____ tầng bốn của Khách sạn Regent.",
        "opts": [
          "on",
          "at",
          "in",
          "to"
        ],
        "optsVi": [
          "trên (Giới từ on)",
          "tại (Giới từ at)",
          "trong (Giới từ in)",
          "đến (Giới từ to)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (on). Tầng lầu của tòa nhà luôn đi với giới từ on (on the fourth floor). Loại C, B, D vì sai quy tắc giới từ địa điểm."
      },
      {
        "q": "No unauthorized personnel are allowed to enter the cleanroom _____ laboratory inspections.",
        "qVi": "Nhân sự không có thẩm quyền không được phép vào phòng sạch _____ các đợt kiểm tra phòng thí nghiệm.",
        "opts": [
          "within",
          "until",
          "while",
          "during"
        ],
        "optsVi": [
          "trong vòng (Giới từ)",
          "cho đến khi (Giới từ / Liên từ)",
          "trong khi (Liên từ)",
          "trong suốt (Giới từ)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (during). Laboratory inspections là cụm danh từ chỉ sự kiện/giai đoạn -> chọn giới từ during (trong suốt quá trình kiểm tra). Loại A (within + khoảng thời gian), C (while là liên từ cần mệnh đề S+V hoặc V-ing) và B (sai nghĩa)."
      },
      {
        "q": "The revised employee wellness policy is scheduled to take effect _____ January 1.",
        "qVi": "Chính sách phúc lợi sức khỏe nhân viên sửa đổi dự kiến có hiệu lực _____ ngày 1 tháng Giêng.",
        "opts": [
          "in",
          "on",
          "at",
          "by"
        ],
        "optsVi": [
          "vào (Giới từ in)",
          "vào (Giới từ on)",
          "lúc (Giới từ at)",
          "trước / chậm nhất vào (Giới từ by)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (on). Khi có ngày cụ thể đi kèm tháng (January 1), bắt buộc dùng giới từ on (khác với chỉ có tháng in January). Loại A (chỉ dùng cho tháng đơn lẻ), C (dùng cho giờ) và D (sai sắc thái ngày có hiệu lực chính xác)."
      }
    ]
  },
  {
    "id": "tg_13",
    "order": 13,
    "level": 2,
    "unitTitle": "Chặng 2 • Bị động, Hòa hợp S–V, To-V/V-ing & Liên từ (350–550)",
    "category": "Thì & Bị động",
    "partTag": "Part 5–6",
    "title": "Thể Bị động & Mẹo nhìn sau chỗ trống",
    "speedTip": "Mẹo 5 giây: Nhìn NGAY SAU chỗ trống! Nếu KHÔNG có tân ngữ (chỉ có giới từ in/by/to/for, trạng từ, to-V hoặc dấu chấm) -> 90% là BỊ ĐỘNG (be + V3/V-ed). Nếu CÓ tân ngữ (cụm danh từ trực tiếp) -> chọn CHỦ ĐỘNG (trừ nhóm Mẫu 4 & Mẫu 5).",
    "formula": "S + be (chia theo thì) + V3/V-ed (+ Prep / Adv / To-V / by + tác nhân)",
    "summary": "Thể Bị động là chuyên đề trọng tâm số 1 của Chặng 2 (350–550). Áp dụng kỹ thuật 'soi sau chỗ trống' kết hợp kiểm tra ngoại lệ động từ 2 tân ngữ giúp bạn giải chính xác trên 95% câu hỏi Chia động từ trong Part 5–6.",
    "lectureHtml": "<h2>1. Bản chất cốt lõi &amp; Phản xạ 5 giây trong phòng thi ETS</h2>\n<p>Trong bài thi TOEIC Reading, câu hỏi chia động từ thường chiếm <strong>6–8 câu trong Part 5–6</strong>, và hơn một nửa kiểm tra khả năng phân biệt <strong>Chủ động (Active)</strong> với <strong>Bị động (Passive)</strong>. Trong email thông báo, biên bản kiểm toán hay hướng dẫn vận hành chuẩn ETS, chủ ngữ thường là vật vô tri như <em>hợp đồng, lô hàng, thiết bị, báo cáo</em> — những đối tượng chịu tác động từ con người hoặc quy trình.</p>\n<p>Quy luật phản xạ 5 giây giúp bạn xử lý nhanh mà không cần dịch hết câu: <strong>Nhìn NGAY SAU chỗ trống trước khi nhìn chủ ngữ!</strong> Với ngoại động từ thông thường, nếu ngay sau chỗ trống <strong>KHÔNG có danh từ làm Tân ngữ trực tiếp</strong> (chỉ có giới từ <code>in / at / on / by / to / for / with</code>, trạng từ, <code>to-V</code> hoặc dấu chấm), trên <strong>90% đáp án là Bị động (<code>be + V3/V-ed</code>)</strong>. Nếu sau chỗ trống <strong>CÓ cụm danh từ làm Tân ngữ</strong>, ưu tiên <strong>Chủ động</strong>, trừ hai nhóm ngoại lệ ở mục 2.</p>\n\n<h3>Tại sao câu Bị động luôn \"trống tân ngữ\" phía sau động từ?</h3>\n<p>Khi câu chủ động <span class=\"lp-ex\">The compliance officer reviewed the safety report.</span> chuyển sang bị động, Tân ngữ được đẩy lên làm Chủ ngữ, còn sau <code>be + V3</code> chỉ còn cụm giới từ: <span class=\"lp-ex\">The safety report was reviewed by the compliance officer.</span> Chính sự \"trống tân ngữ\" này là dấu hiệu hình thức nhất quán nhất trong đề ETS.</p>\n\n<h3>Mẹo kết hợp Nghe (Part 1–2) &amp; Đọc: Phát âm đuôi <code>-ed</code> trong Bị động</h3>\n<p>Nắm chắc 3 cách đọc đuôi <code>-ed</code> giúp bạn bắt ngay cấu trúc bị động <code>is being + V3</code> / <code>has been + V3</code> trong Part 1–2:</p>\n<ul>\n  <li>Đọc là <span class=\"lp-ipa\">/t/</span> sau phụ âm vô thanh (<code>/p, k, f, s, ʃ, tʃ/</code>): <span class=\"lp-ex\">shipped</span>, <span class=\"lp-ex\">checked</span>, <span class=\"lp-ex\">processed</span>, <span class=\"lp-ex\">published</span>, <span class=\"lp-ex\">dispatched</span>.</li>\n  <li>Đọc là <span class=\"lp-ipa\">/d/</span> sau nguyên âm và phụ âm hữu thanh còn lại: <span class=\"lp-ex\">approved</span>, <span class=\"lp-ex\">signed</span>, <span class=\"lp-ex\">delivered</span>, <span class=\"lp-ex\">installed</span>, <span class=\"lp-ex\">revised</span>.</li>\n  <li>Tách thêm một âm tiết <span class=\"lp-ipa\">/ɪd/</span> sau âm cuối <span class=\"lp-ipa\">/t/</span> hoặc <span class=\"lp-ipa\">/d/</span>: <span class=\"lp-ex\">submitted</span>, <span class=\"lp-ex\">updated</span>, <span class=\"lp-ex\">refunded</span>, <span class=\"lp-ex\">allocated</span>, <span class=\"lp-ex\">conducted</span>.</li>\n</ul>\n\n<h2>2. Công thức Bị động theo 6 thì cốt lõi &amp; Ma trận ngoại lệ ETS</h2>\n<p>Dù chia ở thì nào, xương sống của thể bị động luôn giữ nguyên cấu trúc <strong><code>be</code> (biến đổi theo thì &amp; chủ ngữ) + <code>V3/V-ed</code></strong>. Bảng dưới đây tổng hợp toàn bộ các dạng bị động xuất hiện thường xuyên nhất trong đề thi TOEIC:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Thì / Dạng thức</th>\n      <th>Công thức Bị động</th>\n      <th>Dấu hiệu thời gian hay gặp</th>\n      <th>Ví dụ công sở chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><strong>Hiện tại đơn</strong></td>\n      <td><code>am / is / are + V3/V-ed</code></td>\n      <td><code>every day, monthly, usually, always</code></td>\n      <td><span class=\"lp-ex\">Expense vouchers are verified weekly by the finance team.</span><br>(Chứng từ chi phí được nhóm tài chính kiểm tra hằng tuần.)</td>\n    </tr>\n    <tr>\n      <td><strong>Quá khứ đơn</strong></td>\n      <td><code>was / were + V3/V-ed</code></td>\n      <td><code>yesterday, last quarter, ago, in 2022</code></td>\n      <td><span class=\"lp-ex\">Two regional warehouses were merged last November.</span><br>(Hai nhà kho khu vực đã được sáp nhập vào tháng Mười Một năm ngoái.)</td>\n    </tr>\n    <tr>\n      <td><strong>Tương lai đơn</strong></td>\n      <td><code>will be + V3/V-ed</code></td>\n      <td><code>tomorrow, next month, soon, shortly</code></td>\n      <td><span class=\"lp-ex\">The final agenda will be distributed tomorrow morning.</span><br>(Chương trình họp chính thức sẽ được phát vào sáng mai.)</td>\n    </tr>\n    <tr>\n      <td><strong>Tiếp diễn (HT/QK)</strong></td>\n      <td><code>am/is/are/was/were + being + V3</code></td>\n      <td><code>currently, right now, at the moment, today</code></td>\n      <td><span class=\"lp-ex\">The lobby flooring is currently being replaced.</span><br>(Sàn khu vực sảnh hiện đang được thay mới.)</td>\n    </tr>\n    <tr>\n      <td><strong>Hoàn thành (HT/QK)</strong></td>\n      <td><code>have/has/had + been + V3</code></td>\n      <td><code>since, for, already, yet, recently, before</code></td>\n      <td><span class=\"lp-ex\">All warranty terms have been clarified since January.</span><br>(Mọi điều khoản bảo hành đã được làm rõ từ tháng Một.)</td>\n    </tr>\n    <tr>\n      <td><strong>Động từ khuyết thiếu</strong></td>\n      <td><code>must / should / can / may + be + V3</code></td>\n      <td>Quy định, nội quy, thư nhắc nhở</td>\n      <td><span class=\"lp-ex\">Security passes must be displayed at all times.</span><br>(Thẻ an ninh phải được đeo hiển thị rõ ràng mọi lúc.)</td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Hai ngoại lệ \"bắt buộc nhớ\" khiến mẹo nhìn sau chỗ trống dễ sập bẫy</h3>\n<ul>\n  <li><strong>Ngoại lệ 1 — Động từ có 2 tân ngữ (Mẫu 4):</strong> Nhóm động từ <code>give, offer, award, grant, send</code> và <code>issue, assign, inform, notify, remind</code> khi chia bị động vẫn còn <strong>1 tân ngữ giữ nguyên phía sau</strong>. Ví dụ: <span class=\"lp-ex\">Ms. Chen was granted a three-month sabbatical for her research.</span> (Dù sau <code>was granted</code> vẫn có cụm danh từ <code>a three-month sabbatical</code>, chủ ngữ là người nhận nên vẫn chia bị động). Lúc này hãy dịch nhanh mối quan hệ: chủ ngữ LÀM hay ĐƯỢC/BỊ làm hành động đó?</li>\n  <li><strong>Ngoại lệ 2 — Nội động từ (Mẫu 1) KHÔNG bao giờ có Bị động:</strong> Các động từ như <code>arrive</code>, <code>happen</code>, <code>occur</code>, <code>rise</code>, <code>fall</code>, <code>expire</code>, <code>emerge</code>, <code>remain</code>, <code>appear</code> vốn không nhận tân ngữ nên <strong>tuyệt đối không có dạng <code>be + V3</code></strong>. Thấy sau chỗ trống không có tân ngữ nhưng động từ là <code>occur</code> hay <code>expire</code> thì vẫn phải chia chủ động: <span class=\"lp-ex\">The lease agreement expired on March 31.</span></li>\n  <li><strong>Vị trí Trạng từ trong câu Bị động:</strong> Trạng từ kẹp giữa trợ động từ và <code>V3</code>, ví dụ <span class=\"lp-ex\">The prototype was thoroughly tested.</span></li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Thông báo &amp; Hợp đồng (Part 5–6–7)</h2>\n<p>Văn bản hành chính – thương mại TOEIC ưu tiên dùng thể bị động để giữ giọng văn khách quan:</p>\n<ul>\n  <li><strong>Trong Thông báo bảo trì (Part 6–7):</strong> Đặt thiết bị hoặc khu vực lên đầu câu để nêu phạm vi ảnh hưởng: <span class=\"lp-ex\">The north parking garage will be closed for resurfacing this weekend.</span> Câu tiếp theo thường dùng <span class=\"lp-ex\">Alternative spaces have been reserved at the civic lot.</span></li>\n  <li><strong>Trong Thư xác nhận &amp; Hóa đơn (Part 7):</strong> Đáp án đúng hay đổi câu chủ động sang bị động: <span class=\"lp-ex\">Our logistics partner shipped the spare parts yesterday.</span> được viết lại thành <span class=\"lp-ex\">The replacement components were sent out the day before.</span></li>\n  <li><strong>Trong Hợp đồng &amp; Chính sách bảo hành:</strong> Cụm bị động cố định giúp câu văn súc tích: <span class=\"lp-ex\">The conference center is equipped with simultaneous translation booths.</span></li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS trong Part 5</h2>\n<p>Dưới đây là 4 kiểu bẫy điển hình mà đề ETS liên tục cài vào phần Chia động từ. Đọc kỹ phần mổ xẻ để không rơi vào bẫy dịch máy móc:</p>\n\n<blockquote>\n  <strong>Bẫy 1 — Thấy <code>has/have</code> phía trước nhưng bỏ quên <code>been</code> (Thiếu trợ từ Bị động)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The annual sustainability guidelines have _____ by the executive board ahead of the shareholders' meeting.</span>\n  (A) approved &nbsp;|&nbsp; (B) approving &nbsp;|&nbsp; (C) been approved &nbsp;|&nbsp; (D) approve<br>\n  <strong>Mổ xẻ:</strong> Rất nhiều thí sinh thấy <code>have</code> liền khoanh vội (A) <code>approved</code> vì nhớ máy móc <code>have + V3</code>! Nhưng chủ ngữ <code>The annual sustainability guidelines</code> là vật và ngay sau chỗ trống là cụm giới từ <code>by the executive board</code> (không có tân ngữ). Hiện tại hoàn thành bị động bắt buộc phải có <code>been</code> ở giữa. Đáp án đúng là <strong>(C) been approved</strong> (<span class=\"lp-ex\">The annual sustainability guidelines have been approved by the executive board.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Bị động của Động từ 2 tân ngữ (Còn danh từ ngay sau chỗ trống)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Last Friday, the engineering director _____ a special bonus for completing the factory automation ahead of schedule.</span>\n  (A) awarded &nbsp;|&nbsp; (B) was awarded &nbsp;|&nbsp; (C) awarding &nbsp;|&nbsp; (D) has awarding<br>\n  <strong>Mổ xẻ:</strong> Nếu chỉ nhìn sau chỗ trống thấy danh từ <code>a special bonus</code> rồi chọn ngay chủ động (A) <code>awarded</code> là sập bẫy! Với động từ <code>award</code> (trao thưởng: <code>award someone something</code>), khi chủ ngữ là <code>the engineering director</code> và có cụm <code>for completing...</code> giải thích lý do được thưởng, ông ấy là người <strong>nhận thưởng</strong>. Do đó chọn bị động quá khứ đơn <strong>(B) was awarded</strong> (<span class=\"lp-ex\">The engineering director was awarded a special bonus for completing the automation project.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Bẫy chia Bị động cho Nội động từ (Không bao giờ tồn tại)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">An unexpected delay in customs clearance _____ at the Rotterdam port early yesterday morning.</span>\n  (A) was occurred &nbsp;|&nbsp; (B) occurred &nbsp;|&nbsp; (C) has been occurred &nbsp;|&nbsp; (D) occurring<br>\n  <strong>Mổ xẻ:</strong> Sau chỗ trống là cụm giới từ chỉ nơi chốn <code>at the Rotterdam port</code> khiến nhiều người vội vàng chọn bị động (A) <code>was occurred</code>. Tuy nhiên, <code>occur</code> (xảy ra) là <strong>nội động từ thuần túy</strong>, không bao giờ chia thể bị động! Mốc <code>yesterday morning</code> đòi hỏi quá khứ đơn chủ động <strong>(B) occurred</strong> (<span class=\"lp-ex\">An unexpected delay occurred at the Rotterdam port yesterday morning.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Bị động Tiếp diễn nhấn mạnh hành động đang diễn ra ngay lúc nói</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Please use the side entrance today because the main reception lobby _____ for the upcoming trade summit.</span>\n  (A) is redecorating &nbsp;|&nbsp; (B) redecorated &nbsp;|&nbsp; (C) is being redecorated &nbsp;|&nbsp; (D) has redecorated<br>\n  <strong>Mổ xẻ:</strong> Chữ <code>today</code> kết hợp yêu cầu tạm thời <code>Please use the side entrance</code> cho thấy sảnh lễ tân <strong>đang trong quá trình được trang trí lại</strong>. Chủ ngữ là vật (<code>lobby</code>) và sau chỗ trống là giới từ <code>for</code> (không có tân ngữ), nên loại hết các phương án chủ động (A), (B), (D); chọn <strong>(C) is being redecorated</strong> (<span class=\"lp-ex\">The main reception lobby is being redecorated for the upcoming trade summit.</span>).\n</blockquote>\n\n<h2>5. Bảng 12 Cụm Bị động cố định không dùng <code>by</code> hay gặp nhất trong TOEIC</h2>\n<p>ETS đặc biệt ưa chuộng nhóm cụm bị động trạng thái đi kèm giới từ cố định (khác <code>by</code>). Học thuộc bảng 12 cụm này giúp bạn ăn trọn cả câu Bị động lẫn câu Giới từ:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Cụm Bị động cố định</th>\n      <th>Nghĩa tiếng Việt</th>\n      <th>Giới từ bắt buộc</th>\n      <th>Ví dụ ngữ cảnh công sở</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><code>be equipped with</code></td>\n      <td>được trang bị với</td>\n      <td><code>with</code></td>\n      <td><span class=\"lp-ex\">Every lecture hall is equipped with wireless microphones.</span></td>\n    </tr>\n    <tr>\n      <td><code>be satisfied with</code></td>\n      <td>hài lòng với</td>\n      <td><code>with</code></td>\n      <td><span class=\"lp-ex\">Clients are very satisfied with our overnight delivery speed.</span></td>\n    </tr>\n    <tr>\n      <td><code>be pleased with</code></td>\n      <td>vừa lòng / hài lòng với</td>\n      <td><code>with</code></td>\n      <td><span class=\"lp-ex\">Management was pleased with the third-quarter sales figures.</span></td>\n    </tr>\n    <tr>\n      <td><code>be covered with / by</code></td>\n      <td>được bao phủ bởi / bảo hiểm chi trả</td>\n      <td><code>with / by</code></td>\n      <td><span class=\"lp-ex\">Routine dental checkups are covered by the corporate plan.</span></td>\n    </tr>\n    <tr>\n      <td><code>be crowded with</code></td>\n      <td>đông đúc / chật kín</td>\n      <td><code>with</code></td>\n      <td><span class=\"lp-ex\">The exhibition floor was crowded with international buyers.</span></td>\n    </tr>\n    <tr>\n      <td><code>be involved in</code></td>\n      <td>tham gia vào / liên quan đến</td>\n      <td><code>in</code></td>\n      <td><span class=\"lp-ex\">Senior engineers are involved in every safety inspection.</span></td>\n    </tr>\n    <tr>\n      <td><code>be located in / at</code></td>\n      <td>tọa lạc tại</td>\n      <td><code>in / at</code></td>\n      <td><span class=\"lp-ex\">Our flagship showroom is located in the financial district.</span></td>\n    </tr>\n    <tr>\n      <td><code>be interested in</code></td>\n      <td>quan tâm đến</td>\n      <td><code>in</code></td>\n      <td><span class=\"lp-ex\">Several investors are interested in funding the solar project.</span></td>\n    </tr>\n    <tr>\n      <td><code>be dedicated to</code></td>\n      <td>tận tâm với / dành riêng cho</td>\n      <td><code>to</code></td>\n      <td><span class=\"lp-ex\">This hotline is dedicated to urgent technical emergencies.</span></td>\n    </tr>\n    <tr>\n      <td><code>be known for / as</code></td>\n      <td>nổi tiếng vì / được biết đến như</td>\n      <td><code>for / as</code></td>\n      <td><span class=\"lp-ex\">The manufacturer is known for producing durable appliances.</span></td>\n    </tr>\n    <tr>\n      <td><code>be composed of</code></td>\n      <td>bao gồm / cấu thành từ</td>\n      <td><code>of</code></td>\n      <td><span class=\"lp-ex\">The review panel is composed of five independent auditors.</span></td>\n    </tr>\n    <tr>\n      <td><code>be scheduled for / to</code></td>\n      <td>được lên lịch vào / để</td>\n      <td><code>for / to</code></td>\n      <td><span class=\"lp-ex\">The software rollout is scheduled for next Monday morning.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người học Việt Nam</h2>\n<p>Thói quen dịch từng chữ tiếng Việt (như dùng chữ \"được/bị\" thiếu trợ động từ <code>be</code> hoặc chia bị động cho mọi động từ thiếu tân ngữ) là nguyên nhân hàng đầu khiến thí sinh mất điểm đáng tiếc:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai phổ biến</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp cần sửa</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ The invoice already sent to the accounting office.</del></td>\n      <td><span class=\"lp-ex\">The invoice was already sent to the accounting office.</span></td>\n      <td>Tiếng Việt nói \"hóa đơn đã gửi rồi\" nghe xuôi, nhưng tiếng Anh bắt buộc phải có trợ động từ <code>was</code> để tạo bị động (<code>was sent</code>).</td>\n    </tr>\n    <tr>\n      <td><del>❌ The new printer is locating near the supply room.</del></td>\n      <td><span class=\"lp-ex\">The new printer is located near the supply room.</span></td>\n      <td><code>Locate</code> là ngoại động từ (đặt để cái gì), nên diễn tả vị trí của vật phải dùng bị động <code>is located</code>, không dùng <code>is locating</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Our membership card will be expired next month.</del></td>\n      <td><span class=\"lp-ex\">Our membership card will expire next month.</span></td>\n      <td><code>Expire</code> (hết hạn) là nội động từ, không chia thể bị động dù mang nghĩa bị mất hiệu lực.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Every employee must be signed the confidentiality form.</del></td>\n      <td><span class=\"lp-ex\">Every employee must sign the confidentiality form.</span></td>\n      <td>Sau chỗ trống có tân ngữ <code>the confidentiality form</code> và chủ ngữ là người thực hiện, nên phải chọn chủ động <code>must sign</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ All participants are satisfied by the seminar handbook.</del></td>\n      <td><span class=\"lp-ex\">All participants are satisfied with the seminar handbook.</span></td>\n      <td>Cụm cố định mang nghĩa hài lòng với điều gì là <code>be satisfied with</code>, không dùng giới từ <code>by</code>.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<p>Khi gặp một câu hỏi chia động từ có cả đáp án Chủ động lẫn Bị động trong Part 5–6, hãy xử lý tuần tự theo đúng 3 bước sau trong vòng 10 giây:</p>\n<ol>\n  <li><strong>Bước 1 — Soi NGAY SAU chỗ trống:</strong> Có cụm danh từ làm Tân ngữ trực tiếp không? Nếu không có (gặp giới từ, trạng từ, <code>to-V</code>, dấu câu) và động từ không phải nội động từ → khoanh vùng ngay nhóm <strong>Bị động (<code>be + V3</code>)</strong>. Nếu có tân ngữ → kiểm tra nhanh xem có thuộc nhóm 2 tân ngữ (<code>give/award/send/offer/notify</code>) không; nếu không thì chọn <strong>Chủ động</strong>.</li>\n  <li><strong>Bước 2 — Kiểm tra sự hòa hợp Chủ ngữ &amp; Thì:</strong> Đối chiếu số ít/số nhiều của Chủ ngữ (<code>is/are</code>, <code>was/were</code>, <code>has/have</code>) và các mốc thời gian (<code>last week</code>, <code>since 2020</code>, <code>currently</code>, <code>next month</code>).</li>\n  <li><strong>Bước 3 — Kiểm tra loại V-ing/To-V đứng lẻ:</strong> Đảm bảo phương án chọn đủ bộ trợ động từ chia thì (ví dụ <code>has been V3</code> thay vì <code>has V3</code> khi là bị động).</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">Preliminary blueprints for the waterfront hotel _____ to the municipal zoning board yesterday afternoon.</span>\n  (A) submitted &nbsp;|&nbsp; (B) were submitted &nbsp;|&nbsp; (C) have submitted &nbsp;|&nbsp; (D) submitting<br>\n  <em>Đáp án:</em> <strong>(B) were submitted</strong> — Sau chỗ trống là giới từ <code>to</code> (không có tân ngữ), chủ ngữ số nhiều là vật (<code>blueprints</code>) và có mốc <code>yesterday afternoon</code> → dùng bị động quá khứ đơn. Câu chuẩn: <span class=\"lp-ex\">Preliminary blueprints for the waterfront hotel were submitted to the municipal zoning board yesterday afternoon.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">Each delivery van in the regional fleet is _____ with a real-time GPS temperature monitor.</span>\n  (A) outfit &nbsp;|&nbsp; (B) outfitting &nbsp;|&nbsp; (C) outfitted &nbsp;|&nbsp; (D) outfits<br>\n  <em>Đáp án:</em> <strong>(C) outfitted</strong> — Tương tự <code>be equipped with</code>, cụm <code>be outfitted with</code> mang nghĩa \"được trang bị đầy đủ với\". Sau <code>is</code> và trước <code>with</code> cần phân từ <code>V-ed</code>. Câu chuẩn: <span class=\"lp-ex\">Each delivery van in the regional fleet is outfitted with a real-time GPS temperature monitor.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">The procurement office _____ two new raw-material suppliers during last Tuesday's vendor selection meeting.</span>\n  (A) approved &nbsp;|&nbsp; (B) was approved &nbsp;|&nbsp; (C) has been approved &nbsp;|&nbsp; (D) is approving<br>\n  <em>Đáp án:</em> <strong>(A) approved</strong> — Sau chỗ trống CÓ tân ngữ trực tiếp (<code>two new raw-material suppliers</code>) và có mốc quá khứ <code>last Tuesday's</code> → chọn chủ động quá khứ đơn. Câu chuẩn: <span class=\"lp-ex\">The procurement office approved two new raw-material suppliers during last Tuesday's meeting.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">Because the central heating boiler _____ right now, technicians expect indoor temperatures to remain cool until noon.</span>\n  (A) is repairing &nbsp;|&nbsp; (B) repairs &nbsp;|&nbsp; (C) has repaired &nbsp;|&nbsp; (D) is being repaired<br>\n  <em>Đáp án:</em> <strong>(D) is being repaired</strong> — Cụm <code>right now</code> đi kèm chủ ngữ vật (<code>the central heating boiler</code>) và không có tân ngữ sau chỗ trống → bị động hiện tại tiếp diễn. Câu chuẩn: <span class=\"lp-ex\">The central heating boiler is being repaired right now.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">Ms. Takahashi _____ an honorary fellowship by the architectural institute for her zero-energy library design.</span>\n  (A) granted &nbsp;|&nbsp; (B) granting &nbsp;|&nbsp; (C) was granted &nbsp;|&nbsp; (D) has granting<br>\n  <em>Đáp án:</em> <strong>(C) was granted</strong> — Động từ 2 tân ngữ <code>grant</code> + cụm <code>by the architectural institute</code> cho thấy Ms. Takahashi là người được trao học bổng → dùng bị động quá khứ đơn. Câu chuẩn: <span class=\"lp-ex\">Ms. Takahashi was granted an honorary fellowship by the architectural institute.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. Công thức Bị động theo 6 thì & Modal cốt lõi TOEIC",
        "bullets": [
          "Hiện tại đơn / Quá khứ đơn: am/is/are + V3  |  was/were + V3.",
          "Tiếp diễn: am/is/are/was/were + being + V3 (nhấn mạnh đang được làm).",
          "Hoàn thành: have/has/had + been + V3 (đã được làm xong).",
          "Modal & Tương lai: will / must / should / can / may + be + V3 (The invoice must be paid within 15 days)."
        ]
      },
      {
        "heading": "2. Kỹ thuật nhìn sau chỗ trống & 2 ngoại lệ bắt buộc nhớ",
        "bullets": [
          "Với ngoại động từ thông thường: Sau chỗ trống có Danh từ làm tân ngữ -> Chủ động; sau chỗ trống là Giới từ / Trạng từ / Dấu chấm -> Bị động.",
          "Ngoại lệ 1 (Động từ 2 tân ngữ — Mẫu 4): give, offer, award, grant, send, inform, notify, remind. Khi chia Bị động, sau V3 VẪN CÒN 1 tân ngữ giữ lại (Ms. Patel was awarded a lifetime achievement prize).",
          "Ngoại lệ 2 (Cụm bị động không dùng by): be satisfied with, be equipped with, be located in/at, be involved in, be covered with, be pleased with, be dedicated to."
        ]
      }
    ],
    "examples": [
      {
        "en": "All incoming shipments <b>are inspected</b> thoroughly at the port before customs clearance.",
        "vi": "Mọi lô hàng nhập về đều được kiểm tra kỹ lưỡng tại cảng trước khi thông quan.",
        "note": "Sau chỗ trống là trạng từ thoroughly + giới từ at (không có tân ngữ) -> chọn bị động hiện tại đơn are inspected."
      },
      {
        "en": "The downtown branch <b>has been renovated</b> to accommodate thirty additional workstations.",
        "vi": "Chi nhánh trung tâm đã được cải tạo để bố trí thêm ba mươi vị trí làm việc.",
        "note": "Sau chỗ trống là to-V chỉ mục đích (to accommodate), không có tân ngữ trực tiếp -> bị động hiện tại hoàn thành has been renovated."
      },
      {
        "en": "Mr. Okafor <b>was offered</b> a leadership role at the company's Singapore subsidiary.",
        "vi": "Ông Okafor đã được đề nghị một vị trí lãnh đạo tại công ty con ở Singapore.",
        "note": "Ngoại lệ Mẫu 4 (offer someone something): sau bị động was offered vẫn giữ lại tân ngữ trực tiếp a leadership role."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The quarterly financial report will review by the audit committee tomorrow.",
        "right": "The quarterly financial report <b>will be reviewed</b> by the audit committee tomorrow.",
        "exp": "Chủ ngữ là vật (report) và phía sau có by the audit committee -> bắt buộc dùng bị động will be reviewed."
      },
      {
        "wrong": "The conference center is equipping with high-speed fiber internet.",
        "right": "The conference center <b>is equipped</b> with high-speed fiber internet.",
        "exp": "Cụm bị động trạng thái cố định TOEIC là be equipped with (được trang bị với), không dùng V-ing chủ động."
      }
    ],
    "quiz": [
      {
        "q": "The revised employee handbook _____ to all regional offices via courier last Wednesday.",
        "qVi": "Sổ tay nhân viên sửa đổi _____ đến tất cả văn phòng khu vực qua dịch vụ chuyển phát nhanh vào thứ Tư tuần trước.",
        "opts": [
          "dispatched",
          "has dispatched",
          "was dispatched",
          "dispatching"
        ],
        "optsVi": [
          "đã gửi đi (QKĐ chủ động)",
          "đã gửi đi (HTHT chủ động)",
          "đã được gửi đi (QKĐ bị động)",
          "đang gửi đi (V-ing)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (was dispatched). Sau chỗ trống là giới từ to (không có tân ngữ) kết hợp mốc quá khứ last Wednesday -> chọn bị động quá khứ đơn was dispatched. Loại A, B (chủ động) và D (V-ing)."
      },
      {
        "q": "Because the main elevator _____ this morning, visitors are asked to use the east stairwell.",
        "qVi": "Vì thang máy chính _____ vào sáng nay, khách đến thăm được đề nghị sử dụng cầu thang bộ phía đông.",
        "opts": [
          "is being serviced",
          "services",
          "is servicing",
          "has serviced"
        ],
        "optsVi": [
          "đang được bảo trì (HTTD bị động)",
          "bảo trì (HTĐ chủ động)",
          "đang bảo trì (HTTD chủ động)",
          "đã bảo trì (HTHT chủ động)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (is being serviced). Chủ ngữ vật (the main elevator) đang được bảo trì ngay sáng nay và phía sau không có tân ngữ -> chọn bị động hiện tại tiếp diễn is being serviced. Loại C, B, D vì đều là dạng chủ động."
      },
      {
        "q": "All confidential legal files must _____ in locked cabinets at the end of each workday.",
        "qVi": "Tất cả hồ sơ pháp lý bảo mật phải _____ trong tủ có khóa vào cuối mỗi ngày làm việc.",
        "opts": [
          "store",
          "be stored",
          "been stored",
          "storing"
        ],
        "optsVi": [
          "lưu trữ (V nguyên mẫu)",
          "được lưu trữ (be + V3 bị động)",
          "đã được lưu trữ (been + V3)",
          "đang lưu trữ (V-ing)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (be stored). Sau động từ khuyết thiếu must và trước giới từ in (không có tân ngữ) cần cấu trúc bị động Modal: must + be + V3 (be stored). Loại A (chủ động), C (been không đi ngay sau must) và D (V-ing)."
      },
      {
        "q": "Dr. Fernandez _____ a prestigious research grant for her pioneering work in battery technology.",
        "qVi": "Tiến sĩ Fernandez _____ một khoản tài trợ nghiên cứu danh giá cho công trình tiên phong về công nghệ pin.",
        "opts": [
          "awarded",
          "awarding",
          "has awarding",
          "was awarded"
        ],
        "optsVi": [
          "đã trao (QKĐ chủ động)",
          "đang trao (V-ing)",
          "đã đang trao (has + V-ing)",
          "đã được trao (QKĐ bị động)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (was awarded). Award thuộc nhóm động từ 2 tân ngữ (award someone a grant). Dù sau chỗ trống còn a prestigious research grant, về nghĩa Dr. Fernandez là người ĐƯỢC trao giải -> chọn bị động was awarded. Loại A (nghĩa là bà ấy tự trao), C (sai ngữ pháp) và B (V-ing)."
      },
      {
        "q": "The executive board _____ the updated safety protocol at the annual assembly next month.",
        "qVi": "Ban điều hành _____ quy trình an toàn mới cập nhật tại đại hội thường niên vào tháng tới.",
        "opts": [
          "will ratify",
          "will be ratified",
          "was ratified",
          "has been ratified"
        ],
        "optsVi": [
          "sẽ phê chuẩn (TLĐ chủ động)",
          "sẽ được phê chuẩn (TLĐ bị động)",
          "đã được phê chuẩn (QKĐ bị động)",
          "đã được phê chuẩn (HTHT bị động)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (will ratify). Phía sau chỗ trống CÓ tân ngữ trực tiếp (the updated safety protocol) kết hợp mốc tương lai next month -> chọn CHỦ ĐỘNG tương lai đơn will ratify. Loại B, C, D vì đều là thể bị động."
      },
      {
        "q": "Every seminar room in the convention center is _____ with dual projectors and surround sound.",
        "qVi": "Mọi phòng hội thảo trong trung tâm hội nghị đều được _____ máy chiếu kép và âm thanh vòm.",
        "opts": [
          "equip",
          "equipping",
          "equipped",
          "equipment"
        ],
        "optsVi": [
          "trang bị (V nguyên mẫu)",
          "đang trang bị (V-ing)",
          "trang bị (V3 tính từ bị động)",
          "thiết bị (N)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (equipped). Cụm bị động cố định TOEIC: be equipped with (được trang bị với). Loại A (động từ nguyên mẫu), B (chủ động V-ing) và D (danh từ)."
      }
    ]
  },
  {
    "id": "tg_14",
    "order": 14,
    "level": 2,
    "unitTitle": "Chặng 2 • Bị động, Hòa hợp S–V, To-V/V-ing & Liên từ (350–550)",
    "category": "Động từ",
    "partTag": "Part 5",
    "title": "Hòa hợp Chủ–Vị P1: Cụm of, along with & Chủ ngữ phức",
    "speedTip": "Mẹo 5 giây: Gạch bỏ ngay mọi cụm giới từ (of..., in..., for..., along with..., as well as...) chen giữa Chủ ngữ và Động từ — động từ LUÔN chia theo Danh từ chính đứng TRƯỚC giới từ đầu tiên!",
    "formula": "N1 + Prep + N2 -> V chia theo N1  |  S1, along with/as well as + S2 -> V chia theo S1  |  V-ing / To-V / Mệnh đề (S) -> V số ít",
    "summary": "ETS rất thích kéo dài chủ ngữ bằng cụm giới từ (of/in/with) hoặc cụm phụ (along with, together with) để đánh lạc hướng thí sinh. Chỉ cần tìm đúng danh từ hạt nhân đứng đầu là bạn chia động từ chuẩn 100%.",
    "lectureHtml": "<h2>1. Bản chất cốt lõi &amp; Phản xạ 5 giây trong phòng thi ETS</h2>\n<p>Hòa hợp Chủ ngữ – Động từ (Subject–Verb Agreement) là một trong những điểm ngữ pháp \"bền bỉ\" nhất của đề thi TOEIC từ mức 350 đến 900 điểm. Dù bạn nắm chắc các thì cơ bản, đề ETS vẫn dễ dàng đánh lừa bạn bằng cách <strong>kéo dài chủ ngữ ra 10–15 từ</strong> rồi đặt một danh từ số nhiều ngay sát chỗ trống (hoặc ngược lại) để kích hoạt phản xạ chọn nhầm theo \"danh từ đứng gần nhất\".</p>\n<p>Nguyên tắc phản xạ 5 giây cho chuyên đề này gọi là <strong>Kỹ thuật Khoanh vùng Hạt nhân (Core Noun Isolation)</strong>: <strong>Khi nhìn thấy một cụm chủ ngữ dài lê thê trước chỗ trống, hãy gạch nhẩm bỏ toàn bộ các cụm giới từ (<code>of...</code>, <code>in...</code>, <code>for...</code>, <code>with...</code>, <code>at...</code>) và các cụm bổ sung bắt đầu bằng <code>along with / together with / as well as / in addition to</code></strong>. Danh từ chính đứng <strong>TRƯỚC giới từ đầu tiên</strong> mới là Chủ ngữ thật quyết định động từ chia Số ít hay Số nhiều!</p>\n\n<h3>Phân biệt nhanh 2 hướng bẫy kinh điển của Chủ ngữ phức</h3>\n<ul>\n  <li><strong>Hướng 1 — Danh từ chính số ít bị bao vây bởi danh từ phụ số nhiều:</strong> Trong câu <span class=\"lp-ex\">The quality of the imported ceramic tiles exceeds industry standards.</span>, mắt thường nhìn thấy chữ <code>tiles</code> ngay trước chỗ trống rất dễ chọn nhầm <code>exceed</code>. Nhưng danh từ hạt nhân đứng trước <code>of</code> là <code>The quality</code> (không đếm được/số ít), nên động từ bắt buộc chia <code>exceeds</code>.</li>\n  <li><strong>Hướng 2 — Chủ ngữ là Hành động hoặc Mệnh đề dài:</strong> Khi câu mở đầu bằng cụm <code>V-ing</code> (Danh động từ), <code>To-V</code> hoặc mệnh đề <code>That / What</code>, dù bên trong cụm đó chứa hàng loạt danh từ số nhiều, toàn bộ cụm chỉ tính là <strong>MỘT sự việc (Số ít)</strong>. Ví dụ: <span class=\"lp-ex\">Managing multiple regional accounts requires consistent communication.</span></li>\n</ul>\n\n<h3>Mẹo kết hợp Nghe &amp; Nói: Nhận diện đuôi <code>-s / -es</code> của Động từ số ít</h3>\n<p>Trong tiếng Anh, ngược với danh từ (<code>-s</code> là số nhiều), động từ chia ở Hiện tại đơn ngôi thứ 3 số ít lại <strong>mang đuôi <code>-s / -es</code></strong>. Hãy luyện đọc rõ 3 âm cuối sau để vừa chắc ngữ pháp vừa bắt đúng chủ ngữ số ít khi nghe Part 2–3:</p>\n<ul>\n  <li>Âm <span class=\"lp-ipa\">/s/</span> sau âm vô thanh: <span class=\"lp-ex\">works</span>, <span class=\"lp-ex\">requires</span> (chú ý <code>require</code> kết thúc bằng nguyên âm/âm <code>r</code> hữu thanh nên đọc là <span class=\"lp-ipa\">/z/</span>, còn <span class=\"lp-ex\">takes</span>, <span class=\"lp-ex\">meets</span>, <span class=\"lp-ex\">ships</span> đọc là <span class=\"lp-ipa\">/s/</span>).</li>\n  <li>Âm <span class=\"lp-ipa\">/z/</span> sau âm hữu thanh: <span class=\"lp-ex\">remains</span>, <span class=\"lp-ex\">contains</span>, <span class=\"lp-ex\">provides</span>, <span class=\"lp-ex\">shows</span>.</li>\n  <li>Thêm vần <span class=\"lp-ipa\">/ɪz/</span> sau âm xuýt (<code>-s, -sh, -ch, -x, -ge, -ce</code>): <span class=\"lp-ex\">manages</span>, <span class=\"lp-ex\">reduces</span>, <span class=\"lp-ex\">processes</span>, <span class=\"lp-ex\">increases</span>.</li>\n</ul>\n\n<h2>2. Ma trận 6 Quy tắc Hòa hợp Chủ–Vị Phần 1 chuẩn ETS</h2>\n<p>Bảng ma trận dưới đây hệ thống hóa toàn bộ 6 dạng chủ ngữ phức tạp thường gặp trong Chặng 2, giúp bạn nhìn ra ngay động từ chia Số ít (<code>is / was / has / V-s</code>) hay Số nhiều (<code>are / were / have / V-bare</code>):</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Cấu trúc Chủ ngữ</th>\n      <th>Động từ chia theo</th>\n      <th>Kết quả Số ít / Số nhiều</th>\n      <th>Ví dụ công sở chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><code>N1 + Prep (of/in/for/at) + N2</code></td>\n      <td>Chia theo <strong>N1</strong> (trước giới từ đầu tiên)</td>\n      <td>Theo N1</td>\n      <td><span class=\"lp-ex\">The schedule for the upcoming inspections is ready.</span><br>(Lịch trình cho các buổi kiểm tra sắp tới đã sẵn sàng.)</td>\n    </tr>\n    <tr>\n      <td><code>S1, along with / as well as + S2,</code></td>\n      <td>Chia theo <strong>S1</strong> (bỏ qua cụm giữa 2 dấu phẩy)</td>\n      <td>Theo S1</td>\n      <td><span class=\"lp-ex\">The CEO, along with two vice presidents, is visiting Seoul.</span><br>(Tổng giám đốc cùng hai phó chủ tịch đang thăm Seoul.)</td>\n    </tr>\n    <tr>\n      <td><code>Phần trăm / Phân số / All / Some / Most + of + N</code></td>\n      <td><strong>Ngoại lệ:</strong> Chia theo <strong>N sau of</strong></td>\n      <td>N ít/KĐĐ → Ít<br>N nhiều → Nhiều</td>\n      <td><span class=\"lp-ex\">Half of the conference rooms have projectors.</span><br>(Một nửa số phòng hội thảo có máy chiếu.)</td>\n    </tr>\n    <tr>\n      <td><code>V-ing ...</code> / <code>To-V ...</code> / <code>That S+V ...</code></td>\n      <td>Toàn cụm chỉ 1 hành động / sự việc</td>\n      <td><strong>Luôn Số ít</strong></td>\n      <td><span class=\"lp-ex\">Updating all client records takes two hours.</span><br>(Việc cập nhật toàn bộ hồ sơ khách hàng mất hai giờ.)</td>\n    </tr>\n    <tr>\n      <td>Tên công ty, tổ chức, môn học đuôi <code>-s</code></td>\n      <td>Bản chất là 1 thực thể duy nhất</td>\n      <td><strong>Luôn Số ít</strong></td>\n      <td><span class=\"lp-ex\">Apex Electronics plans to open a second plant.</span><br>(Apex Electronics dự kiến mở nhà máy thứ hai.)</td>\n    </tr>\n    <tr>\n      <td><code>There + is/are/was/were + N</code></td>\n      <td>Đảo ngữ: chia theo <strong>N đứng sau</strong></td>\n      <td>Theo N phía sau</td>\n      <td><span class=\"lp-ex\">There are several discrepancies in the invoice.</span><br>(Có một vài điểm sai lệch trong hóa đơn.)</td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Phân biệt sâu Ngoại lệ \"Lượng từ + of + N\" và Danh từ tập hợp</h3>\n<ul>\n  <li><strong>Nhóm \"Nhìn sau <code>of</code>\":</strong> Với <code>all of, some of, most of, half of</code>, <code>a lot of, plenty of, 30 percent of</code>, từ chỉ lượng chỉ đóng vai trò xác định tỷ lệ nên động từ phải nhìn vào danh từ đứng ngay sau <code>of</code>. Chẳng hạn: <span class=\"lp-ex\">Most of the annual budget has been spent.</span> (<code>budget</code> không đếm được → <code>has</code>) đối lập với <span class=\"lp-ex\">Most of the committee members have voted.</span> (<code>members</code> đếm được số nhiều → <code>have</code>).</li>\n  <li><strong>Nhóm Danh từ tập hợp trong tiếng Anh Mỹ (ETS):</strong> Các từ như <code>the committee, the board, the staff</code> và <code>the team, the panel, the audience</code> khi chỉ cả tập thể hoạt động thống nhất như một đơn vị đều chia <strong>Số ít</strong> trong đề TOEIC chuẩn Mỹ: <span class=\"lp-ex\">The hiring committee has selected three finalists.</span></li>\n  <li><strong>Nhóm Từ tận cùng bằng <code>-s</code> nhưng luôn Số ít:</strong> Ngoài tên doanh nghiệp (<code>Summit Logistics</code>, <code>Vanguard Systems</code>), hãy nhớ nhóm danh từ học thuật/tin tức: <code>news</code> (tin tức), <code>economics</code> (kinh tế học), <code>statistics</code> (môn thống kê — lưu ý khi mang nghĩa \"các số liệu thống kê\" lại chia số nhiều), <code>headquarters</code> (thường chia số ít khi chỉ một trụ sở chính: <span class=\"lp-ex\">The company's headquarters is located in Chicago.</span>).</li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Báo cáo &amp; Thông báo (Part 5–6–7)</h2>\n<p>Văn bản báo cáo tài chính và thông cáo doanh nghiệp trong TOEIC dùng rất nhiều câu chủ ngữ dài để nén thông tin:</p>\n<ul>\n  <li><strong>Trong Báo cáo doanh số &amp; Khảo sát (Part 6–7):</strong> Các câu thống kê hầu như luôn dùng mẫu <code>Phần trăm / Phân số + of + N</code> hoặc <code>The results of...</code>. Ví dụ: <span class=\"lp-ex\">Approximately sixty percent of the surveyed commuters prefer express bus routes.</span> Hiểu đúng cấu trúc giúp bạn không bị rối khi đối chiếu số liệu trong biểu đồ Part 7.</li>\n  <li><strong>Trong Memo điều động nhân sự &amp; Lịch công tác (Part 5–6):</strong> ETS hay tách danh sách người đi cùng bằng cụm <code>accompanied by</code> hoặc <code>together with</code>. Ví dụ: <span class=\"lp-ex\">The lead architect, accompanied by three structural consultants, arrives at 9:00 A.M.</span> Trong Part 7, câu hỏi có thể hỏi ai là người giữ vai trò chính hoặc tổng cộng có mấy người tham gia chuyến khảo sát.</li>\n  <li><strong>Trong Quy trình &amp; Hướng dẫn vận hành (Part 6):</strong> Câu mở đầu đoạn hướng dẫn thường lấy một hành động <code>V-ing</code> làm chủ ngữ để nhấn mạnh lợi ích của thao tác đó: <span class=\"lp-ex\">Calibrating the packaging sensors every morning prevents costly production bottlenecks.</span></li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS trong Part 5</h2>\n<p>Cùng mổ xẻ 4 chiêu gài bẫy Hòa hợp Chủ–Vị phổ biến nhất của ETS để rèn đôi mắt \"lọc nhiễu\" trong 5 giây:</p>\n\n<blockquote>\n  <strong>Bẫy 1 — Kẹp cụm giới từ nhiều tầng giữa Chủ ngữ và Động từ</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The accuracy of the inventory counts conducted across all five warehouses _____ been verified by the auditor.</span>\n  (A) have &nbsp;|&nbsp; (B) has &nbsp;|&nbsp; (C) are &nbsp;|&nbsp; (D) were<br>\n  <strong>Mổ xẻ:</strong> Từ khóa <code>warehouses</code> (số nhiều) nằm ngay sát chỗ trống để đánh lừa thí sinh chọn (A) <code>have</code>! Hãy cắt phăng hai lớp bổ nghĩa: <code>of the inventory counts</code> (cụm giới từ) và <code>conducted across all five warehouses</code> (cụm phân từ rút gọn). Danh từ hạt nhân còn lại là <code>The accuracy</code> (không đếm được/số ít). Do đó chốt ngay <strong>(B) has</strong> (<span class=\"lp-ex\">The accuracy of the inventory counts has been verified by the auditor.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Cụm nối phụ <code>along with / as well as</code> giả dạng liên từ <code>and</code></strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Ms. Alvarez, as well as two junior analysts from the Toronto office, _____ attending next week's fintech forum.</span>\n  (A) are &nbsp;|&nbsp; (B) were &nbsp;|&nbsp; (C) is &nbsp;|&nbsp; (D) have been<br>\n  <strong>Mổ xẻ:</strong> Người học hay dịch \"Cô Alvarez VÀ hai chuyên viên phân tích\" nên nghĩ có 3 người và chọn số nhiều (A) <code>are</code>. Nhưng về mặt ngữ pháp tiếng Anh, <code>as well as / along with / together with</code> là <strong>giới từ ghép nối phụ</strong>, hoàn toàn khác với <code>and</code>! Động từ chỉ chia theo <code>S1</code> là <code>Ms. Alvarez</code> (số ít). Đáp án đúng là <strong>(C) is</strong> (<span class=\"lp-ex\">Ms. Alvarez, as well as two junior analysts, is attending the forum.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Chủ ngữ là cụm <code>V-ing</code> chứa đầy danh từ số nhiều</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Reviewing hundreds of vendor applications and safety certificates _____ several days of concentrated effort.</span>\n  (A) require &nbsp;|&nbsp; (B) requires &nbsp;|&nbsp; (C) are requiring &nbsp;|&nbsp; (D) have required<br>\n  <strong>Mổ xẻ:</strong> Đứng ngay trước chỗ trống là <code>safety certificates</code> (số nhiều) và phía trước có <code>applications</code> (cũng số nhiều), dễ khiến thí sinh khoanh (A) <code>require</code>. Nhưng hãy nhìn từ đầu câu: động từ đứng đầu là <code>Reviewing</code> (một hành động xem xét hồ sơ). Cả cụm <code>V-ing</code> làm chủ ngữ luôn tính là số ít! Chọn chuẩn <strong>(B) requires</strong> (<span class=\"lp-ex\">Reviewing vendor applications and safety certificates requires several days of effort.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Tên Công ty / Lĩnh vực có đuôi <code>-s</code> đánh lừa thị giác</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Vanguard Dynamics _____ recently introduced a compact solar inverter for commercial rooftops.</span>\n  (A) have &nbsp;|&nbsp; (B) are &nbsp;|&nbsp; (C) has &nbsp;|&nbsp; (D) were<br>\n  <strong>Mổ xẻ:</strong> Hai chữ cái in hoa <code>Vanguard Dynamics</code> cho thấy đây là <strong>tên riêng của một doanh nghiệp</strong>, dù chữ <code>Dynamics</code> tận cùng bằng <code>-s</code>. Theo sau chỗ trống là <code>introduced</code> (V3) nên cần trợ động từ Hiện tại hoàn thành số ít. Đáp án đúng là <strong>(C) has</strong> (<span class=\"lp-ex\">Vanguard Dynamics has recently introduced a compact solar inverter.</span>).\n</blockquote>\n\n<h2>5. Bảng 10 Chủ ngữ &amp; Cụm dễ nhầm Số ít / Số nhiều trong TOEIC</h2>\n<p>Ghi nhớ nhanh bảng 10 cụm từ và danh từ dễ gây nhiễu dưới đây để phản xạ chuẩn xác không cần suy nghĩ lại:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Chủ ngữ / Cụm từ</th>\n      <th>Chia động từ</th>\n      <th>Lý do ngữ pháp</th>\n      <th>Ví dụ chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><code>along with / together with</code></td>\n      <td>Theo <strong>S1</strong></td>\n      <td>Cụm giới từ bổ sung, không gộp chủ ngữ</td>\n      <td><span class=\"lp-ex\">The director, together with her aides, arrives tonight.</span></td>\n    </tr>\n    <tr>\n      <td><code>accompanied by</code></td>\n      <td>Theo <strong>S1</strong></td>\n      <td>Cụm phân từ bổ nghĩa cho S1</td>\n      <td><span class=\"lp-ex\">The inspector, accompanied by two interns, tours the site.</span></td>\n    </tr>\n    <tr>\n      <td><code>in addition to</code></td>\n      <td>Theo <strong>S1</strong></td>\n      <td>Giới từ ghép, không phải <code>and</code></td>\n      <td><span class=\"lp-ex\">The bonus, in addition to paid leave, attracts talent.</span></td>\n    </tr>\n    <tr>\n      <td><code>60 percent of + N</code></td>\n      <td>Theo <strong>N sau of</strong></td>\n      <td>Tỷ lệ phụ thuộc danh từ gốc</td>\n      <td><span class=\"lp-ex\">Sixty percent of the shipment was damaged in transit.</span></td>\n    </tr>\n    <tr>\n      <td><code>All / Most of + N</code></td>\n      <td>Theo <strong>N sau of</strong></td>\n      <td>Lượng từ chia theo N đi kèm</td>\n      <td><span class=\"lp-ex\">All of the laboratory equipment is calibrated daily.</span></td>\n    </tr>\n    <tr>\n      <td><code>V-ing ...</code> (Chủ ngữ)</td>\n      <td><strong>Số ít</strong></td>\n      <td>Chỉ một hành động tổng thể</td>\n      <td><span class=\"lp-ex\">Upgrading older servers boosts network reliability.</span></td>\n    </tr>\n    <tr>\n      <td><code>That + S + V ...</code> (Chủ ngữ)</td>\n      <td><strong>Số ít</strong></td>\n      <td>Mệnh đề danh ngữ luôn là 1 sự việc</td>\n      <td><span class=\"lp-ex\">That the merger succeeded surprises few analysts.</span></td>\n    </tr>\n    <tr>\n      <td><code>Economics / Logistics / News</code></td>\n      <td><strong>Số ít</strong></td>\n      <td>Danh từ kết thúc bằng <code>-s</code> mang nghĩa đơn</td>\n      <td><span class=\"lp-ex\">The latest financial news encourages cautious optimism.</span></td>\n    </tr>\n    <tr>\n      <td><code>goods / belongings / earnings</code></td>\n      <td><strong>Số nhiều</strong></td>\n      <td>Danh từ thương mại luôn ở dạng số nhiều</td>\n      <td><span class=\"lp-ex\">Quarterly earnings were higher than analysts forecast.</span></td>\n    </tr>\n    <tr>\n      <td><code>There is / are + N</code></td>\n      <td>Theo <strong>N phía sau</strong></td>\n      <td>Chủ ngữ thật đứng sau động từ <code>be</code></td>\n      <td><span class=\"lp-ex\">There is ample parking behind the main annex.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người học Việt Nam</h2>\n<p>Người Việt hay bị ảnh hưởng bởi thói quen không chia động từ theo số ít/số nhiều trong tiếng mẹ đẻ và dễ chia theo từ đứng ngay sát chỗ trống:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai phổ biến</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp cần sửa</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ The price of the new laptops have dropped sharply.</del></td>\n      <td><span class=\"lp-ex\">The price of the new laptops has dropped sharply.</span></td>\n      <td>Danh từ chính là <code>The price</code> (số ít), không chia theo danh từ số nhiều <code>laptops</code> sau giới từ <code>of</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ The manager, along with his assistants, are attending.</del></td>\n      <td><span class=\"lp-ex\">The manager, along with his assistants, is attending.</span></td>\n      <td>Cụm <code>along with...</code> nằm giữa hai dấu phẩy chỉ là phần phụ; chia theo <code>The manager</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Preparing tax documents take a lot of patience.</del></td>\n      <td><span class=\"lp-ex\">Preparing tax documents takes a lot of patience.</span></td>\n      <td>Chủ ngữ là hành động <code>Preparing...</code> (V-ing), luôn chia động từ số ít <code>takes</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Eighty percent of the trainees has passed the test.</del></td>\n      <td><span class=\"lp-ex\">Eighty percent of the trainees have passed the test.</span></td>\n      <td>Sau <code>percent of</code> là danh từ đếm được số nhiều <code>the trainees</code> nên phải chia số nhiều <code>have passed</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ There is three urgent messages waiting on your desk.</del></td>\n      <td><span class=\"lp-ex\">There are three urgent messages waiting on your desk.</span></td>\n      <td>Trong cấu trúc <code>There + be</code>, chủ ngữ thật là <code>three urgent messages</code> (số nhiều) nên phải dùng <code>are</code>.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<p>Gặp câu hỏi có các đáp án khác nhau về Số ít/Số nhiều (<code>is/are</code>, <code>has/have</code>, <code>V/V-s</code>), hãy thực hiện đúng 3 bước sau:</p>\n<ol>\n  <li><strong>Bước 1 — Tìm Chủ ngữ thật trước cụm giới từ đầu tiên:</strong> Gạt nhẩm mọi cụm <code>of / in / for / with / along with / as well as</code> hoặc tìm từ đầu câu xem có phải <code>V-ing / To-V / That</code> hay tên công ty không. Nếu là <code>There _____</code> hoặc <code>... percent of N</code> thì nhìn ngược ra danh từ ngay sau đó.</li>\n  <li><strong>Bước 2 — Xác định nhãn Số ít hay Số nhiều của Chủ ngữ thật:</strong> Đếm được số nhiều → Số nhiều; Đếm được số ít / Không đếm được / <code>V-ing</code> / Tên công ty → Số ít.</li>\n  <li><strong>Bước 3 — Kiểm tra Thì và Chủ động/Bị động:</strong> Nếu có 2 đáp án cùng số ít (ví dụ <code>was</code> và <code>is</code>), đối chiếu trạng từ chỉ thời gian trong câu để chốt phương án duy nhất.</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">The average lifespan of these industrial batteries _____ significantly when stored in climate-controlled rooms.</span>\n  (A) increase &nbsp;|&nbsp; (B) increases &nbsp;|&nbsp; (C) are increasing &nbsp;|&nbsp; (D) have increased<br>\n  <em>Đáp án:</em> <strong>(B) increases</strong> — Chủ ngữ hạt nhân đứng trước <code>of</code> là <code>The average lifespan</code> (số ít), nên động từ chia số ít <code>increases</code> (không chia theo <code>batteries</code>). Câu chuẩn: <span class=\"lp-ex\">The average lifespan of these industrial batteries increases significantly.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">Our lead software architect, accompanied by two QA specialists, _____ flying to Dublin for the system launch.</span>\n  (A) are &nbsp;|&nbsp; (B) were &nbsp;|&nbsp; (C) is &nbsp;|&nbsp; (D) have been<br>\n  <em>Đáp án:</em> <strong>(C) is</strong> — Cụm <code>accompanied by two QA specialists</code> là thành phần phụ kẹp giữa hai dấu phẩy; động từ chia theo chủ ngữ chính <code>Our lead software architect</code> (số ít). Câu chuẩn: <span class=\"lp-ex\">Our lead software architect, accompanied by two QA specialists, is flying to Dublin.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">Coordinating travel reimbursements for forty traveling sales representatives _____ automated expense software.</span>\n  (A) necessitate &nbsp;|&nbsp; (B) necessitates &nbsp;|&nbsp; (C) are necessitating &nbsp;|&nbsp; (D) have necessitated<br>\n  <em>Đáp án:</em> <strong>(B) necessitates</strong> — Chủ ngữ là cụm danh động từ <code>Coordinating...</code> (một hành động duy nhất) → chia động từ số ít <code>necessitates</code>. Câu chuẩn: <span class=\"lp-ex\">Coordinating travel reimbursements necessitates automated expense software.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">Over seventy percent of the archival documents stored in Vault B _____ already been digitized.</span>\n  (A) has &nbsp;|&nbsp; (B) is &nbsp;|&nbsp; (C) have &nbsp;|&nbsp; (D) was<br>\n  <em>Đáp án:</em> <strong>(C) have</strong> — Với <code>Over seventy percent of + N</code>, động từ chia theo danh từ sau <code>of</code> là <code>the archival documents</code> (đếm được số nhiều) → <code>have been digitized</code>. Câu chuẩn: <span class=\"lp-ex\">Over seventy percent of the archival documents have already been digitized.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">Summit Precision Optics _____ announced a joint venture with a medical lens maker in Munich.</span>\n  (A) have &nbsp;|&nbsp; (B) are &nbsp;|&nbsp; (C) were &nbsp;|&nbsp; (D) has<br>\n  <em>Đáp án:</em> <strong>(D) has</strong> — <code>Summit Precision Optics</code> là tên riêng của một công ty (dù có chữ <code>Optics</code> tận cùng <code>-s</code>), luôn chia động từ số ít. Câu chuẩn: <span class=\"lp-ex\">Summit Precision Optics has announced a joint venture in Munich.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. Quy tắc cắt cụm giới từ & Cụm bổ sung (along with / as well as)",
        "bullets": [
          "Cấu trúc [N1 + of/in/at/for/with + N2]: Động từ chia theo N1 (The quality of the imported components IS outstanding — chia theo quality, không theo components).",
          "Các cụm nối phụ: along with, together with, as well as, in addition to, accompanied by KHÔNG làm chủ ngữ thành số nhiều — động từ luôn chia theo S1 đứng trước.",
          "Ngoại lệ PHẦN TRĂM / PHÂN SỐ / ALL / SOME / MOST + of + N: Động từ chia theo danh từ đứng SAU of (Half of the budget IS spent; Half of the employees ARE absent)."
        ]
      },
      {
        "heading": "2. Chủ ngữ là V-ing, To-V, Mệnh đề danh ngữ hoặc Tên tổ chức",
        "bullets": [
          "Chủ ngữ là Danh động từ (Managing multiple overseas accounts), To-V hoặc Mệnh đề That/What -> LUÔN chia Động từ SỐ ÍT (requires, is, has).",
          "Tên công ty, tổ chức, báo cáo, môn học/lĩnh vực tận cùng bằng -s (Economics, Logistics, Electronics, News, Global Dynamics) -> chia Động từ SỐ ÍT.",
          "Với cấu trúc There is/are + N: động từ chia theo danh từ đứng NGAY SAU chỗ trống (There are several openings)."
        ]
      }
    ],
    "examples": [
      {
        "en": "The director of marketing, along with two regional coordinators, <b>is</b> attending the trade expo in Milan.",
        "vi": "Giám đốc tiếp thị cùng với hai điều phối viên khu vực đang tham dự hội chợ thương mại tại Milan.",
        "note": "Cụm along with two regional coordinators chỉ là thành phần phụ -> chia số ít is theo The director."
      },
      {
        "en": "Implementing automated barcode scanners across all warehouses <b>reduces</b> sorting errors by half.",
        "vi": "Việc triển khai máy quét mã vạch tự động trên toàn bộ các kho giúp giảm một nửa lỗi phân loại.",
        "note": "Chủ ngữ là cụm danh động từ (Implementing...) -> luôn chia động từ số ít reduces (không chia theo warehouses)."
      },
      {
        "en": "Forty percent of the annual maintenance budget <b>has</b> already been allocated to elevator repairs.",
        "vi": "Bốn mươi phần trăm ngân sách bảo trì thường niên đã được phân bổ cho việc sửa chữa thang máy.",
        "note": "Sau phần trăm + of là danh từ không đếm được/số ít (budget) -> chia số ít has."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The list of approved travel reimbursements are posted on the intranet.",
        "right": "The list of approved travel reimbursements <b>is</b> posted on the intranet.",
        "exp": "Danh từ chính là The list (số ít), còn of approved travel reimbursements chỉ là cụm giới từ bổ nghĩa."
      },
      {
        "wrong": "Reviewing all client contracts thoroughly take considerable time.",
        "right": "Reviewing all client contracts thoroughly <b>takes</b> considerable time.",
        "exp": "Chủ ngữ là hành động V-ing (Reviewing...) nên động từ chính phải chia số ít (takes), không chia theo contracts."
      }
    ],
    "quiz": [
      {
        "q": "The cost of upgrading all factory cooling systems _____ far higher than the initial estimate.",
        "qVi": "Chi phí nâng cấp toàn bộ hệ thống làm mát nhà máy _____ cao hơn nhiều so với dự toán ban đầu.",
        "opts": [
          "were",
          "was",
          "are",
          "have been"
        ],
        "optsVi": [
          "đã là (QKĐ số nhiều)",
          "đã là (QKĐ số ít)",
          "là (HTĐ số nhiều)",
          "đã là (HTHT số nhiều)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (was). Chủ ngữ hạt nhân đứng trước giới từ of là The cost (số ít) -> cần động từ số ít was (khớp ngữ cảnh đánh giá ban đầu). Loại A, C, D vì đều chia số nhiều."
      },
      {
        "q": "Ms. Bennett, together with three senior auditors from the London branch, _____ scheduled to arrive on Tuesday.",
        "qVi": "Cô Bennett, cùng với ba kiểm toán viên cấp cao từ chi nhánh London, _____ dự kiến sẽ đến vào thứ Ba.",
        "opts": [
          "have been",
          "are",
          "were",
          "is"
        ],
        "optsVi": [
          "đã được (HTHT số nhiều)",
          "được (HTĐ số nhiều)",
          "đã được (QKĐ số nhiều)",
          "được (HTĐ số ít)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (is). Cụm together with three senior auditors không làm chủ ngữ thành số nhiều; động từ chia theo S1 (Ms. Bennett - số ít) -> is. Loại B, C, A vì đều là số nhiều."
      },
      {
        "q": "Coordinating shipping schedules across twelve regional depots _____ strong organizational skills.",
        "qVi": "Việc điều phối lịch trình giao hàng qua mười hai kho khu vực _____ kỹ năng tổ chức vững vàng.",
        "opts": [
          "requires",
          "require",
          "are requiring",
          "have required"
        ],
        "optsVi": [
          "đòi hỏi (HTĐ số ít)",
          "đòi hỏi (HTĐ số nhiều)",
          "đang đòi hỏi (HTTD số nhiều)",
          "đã đòi hỏi (HTHT số nhiều)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (requires). Chủ ngữ là cụm danh động từ (Coordinating...) nên luôn đi với động từ số ít (requires). Đừng bị danh từ số nhiều depots đánh lừa! Loại B, C, D vì đều chia số nhiều."
      },
      {
        "q": "Nearly two-thirds of the survey respondents _____ expressed interest in the expanded remote-work policy.",
        "qVi": "Gần hai phần ba số người tham gia khảo sát _____ bày tỏ sự quan tâm đến chính sách làm việc từ xa mở rộng.",
        "opts": [
          "has",
          "is",
          "have",
          "was"
        ],
        "optsVi": [
          "đã (trợ ĐT HTHT số ít)",
          "là (be số ít)",
          "đã (trợ ĐT HTHT số nhiều)",
          "đã là (be QKĐ số ít)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (have). Với phân số + of + N (two-thirds of the survey respondents), động từ chia theo danh từ sau of (respondents - số nhiều) -> have expressed. Loại A, B, D vì đều chia số ít."
      },
      {
        "q": "According to the latest memo, there _____ several vacant parking spaces reserved for visiting clients in Lot B.",
        "qVi": "Theo thông báo nội bộ mới nhất, _____ một vài chỗ đỗ xe trống dành riêng cho khách đến làm việc tại Bãi B.",
        "opts": [
          "is",
          "are",
          "was",
          "has been"
        ],
        "optsVi": [
          "có (HTĐ số ít)",
          "có (HTĐ số nhiều)",
          "đã có (QKĐ số ít)",
          "đã có (HTHT số ít)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (are). Trong cấu trúc There + be + N, động từ chia theo danh từ đứng sau là several vacant parking spaces (số nhiều) -> are. Loại A, C, D vì đều chia số ít."
      },
      {
        "q": "Horizon Logistics _____ announced plans to construct a cold-storage facility near the northern port.",
        "qVi": "Horizon Logistics _____ công bố kế hoạch xây dựng một cơ sở kho lạnh gần cảng phía bắc.",
        "opts": [
          "have",
          "are",
          "were",
          "has"
        ],
        "optsVi": [
          "đã (trợ ĐT số nhiều)",
          "là (be số nhiều)",
          "đã là (be QKĐ số nhiều)",
          "đã (trợ ĐT số ít)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (has). Horizon Logistics là tên riêng của MỘT công ty (dù từ Logistics có đuôi -s) -> luôn chia động từ số ít (has announced). Loại A, B, C vì đều chia số nhiều."
      }
    ]
  },
  {
    "id": "tg_15",
    "order": 15,
    "level": 2,
    "unitTitle": "Chặng 2 • Bị động, Hòa hợp S–V, To-V/V-ing & Liên từ (350–550)",
    "category": "Động từ",
    "partTag": "Part 5",
    "title": "Hòa hợp Chủ–Vị P2: either/neither, the/a number of & Đại từ bất định",
    "speedTip": "Mẹo 5 giây: A number of + N(nhiều) = Nhiều -> V SỐ NHIỀU; The number of + N(nhiều) = Con số -> V SỐ ÍT! Với either...or / neither...nor / not only...but also, chia động từ theo chủ ngữ GẦN ĐỘNG TỪ NHẤT (S2).",
    "formula": "Either S1 or S2 + V(theo S2)  |  A number of + N(s) + V(nhiều)  |  The number of + N(s) + V(ít)  |  Everyone/Each/Every + V(ít)",
    "summary": "Đây là 3 nhóm công thức hòa hợp Chủ–Vị có tần suất ra thi cao nhất ở mức 450–650 điểm TOEIC. Thuộc lòng mẹo phân biệt A/The number of, quy tắc gần nhất (S2) và nhóm đại từ bất định giúp bạn không bao giờ mắc bẫy.",
    "lectureHtml": "<h2>1. Bản chất cốt lõi &amp; Phản xạ 5 giây trong phòng thi ETS</h2>\n<p>Nếu Phần 1 của Hòa hợp Chủ–Vị kiểm tra khả năng gạt bỏ cụm giới từ, thì Phần 2 tập trung vào <strong>3 cấu trúc \"tủ\" có tần suất ra đề cực cao ở mức 450–650 điểm</strong>: cặp tương quan <code>either...or / neither...nor / not only...but also</code>, cặp gây nhầm lẫn kinh điển <code>A number of</code> với <code>The number of</code>, và nhóm <strong>Đại từ bất định / Từ chỉ lượng (<code>everyone, each, every, one of</code>)</strong>. Đây là dạng câu hỏi cực kỳ công bằng: chỉ cần thuộc đúng quy tắc, bạn có thể chốt đáp án trong vòng 3–5 giây mà không cần suy luận dài dòng.</p>\n<p>Bộ nhớ phản xạ 5 giây cho 3 nhóm cấu trúc này rất ngắn gọn:</p>\n<ul>\n  <li><strong>Cặp song hành <code>either...or / neither...nor / not only...but also</code>:</strong> Chia động từ theo chủ ngữ <strong>GẦN ĐỘNG TỪ NHẤT (S2)</strong>. Riêng cặp <code>both S1 and S2</code> thì <strong>LUÔN chia Số nhiều</strong>.</li>\n  <li><strong>Cặp <code>A number of</code> vs <code>The number of</code>:</strong> Hãy nhớ nghĩa gốc! <strong><code>A number of</code> (= nhiều...) + N số nhiều → V SỐ NHIỀU</strong>. Ngược lại, <strong><code>The number of</code> (= CON SỐ lượng của...) + N số nhiều → V SỐ ÍT</strong>!</li>\n  <li><strong>Nhóm Đại từ bất định &amp; <code>Each / Every / One of</code>:</strong> Mọi đại từ tận cùng bằng <code>-one, -body, -thing</code> (<code>everyone, someone, anyone, nobody, everything</code>) và các cụm mở đầu bằng <code>each, every, one of the + N(s)</code> đều <strong>LUÔN chia Số ít</strong>.</li>\n</ul>\n\n<h3>Mẹo kết hợp Nghe &amp; Đọc: Phát âm cặp <code>either / neither</code> và nhấn trọng âm</h3>\n<p>Trong bài nghe Part 2–3, bạn có thể bắt gặp cả giọng Anh–Mỹ lẫn Anh–Anh khi đọc hai từ này. Đừng bất ngờ nếu nghe thấy hai cách phát âm cùng chỉ một từ:</p>\n<ul>\n  <li><span class=\"lp-ex\">either</span>: đọc là <span class=\"lp-ipa\">/ˈiːðər/</span> (phổ biến ở Mỹ) hoặc <span class=\"lp-ipa\">/ˈaɪðər/</span> (phổ biến ở Anh).</li>\n  <li><span class=\"lp-ex\">neither</span>: đọc là <span class=\"lp-ipa\">/ˈniːðər/</span> hoặc <span class=\"lp-ipa\">/ˈnaɪðər/</span>.</li>\n  <li><span class=\"lp-ex\">everyone</span> (<span class=\"lp-ipa\">/ˈevriwʌn/</span>) và <span class=\"lp-ex\">nobody</span> (<span class=\"lp-ipa\">/ˈnoʊbɑːdi/</span>) dù mang nghĩa chỉ nhiều người hay không người nào nhưng về ngữ pháp luôn đi cùng động từ số ít có đuôi <span class=\"lp-ipa\">/s/</span>, <span class=\"lp-ipa\">/z/</span> hoặc <span class=\"lp-ipa\">/ɪz/</span> như <span class=\"lp-ex\">agrees</span>, <span class=\"lp-ex\">attends</span>, <span class=\"lp-ex\">receives</span>.</li>\n</ul>\n\n<h2>2. Ma trận phân loại chi tiết Hòa hợp Chủ–Vị Phần 2</h2>\n<p>Hãy đối chiếu kỹ bảng công thức dưới đây để phân biệt rạch ròi từng nhóm từ chỉ lượng và cặp liên từ trong đề thi ETS:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Nhóm cấu trúc</th>\n      <th>Công thức chuẩn</th>\n      <th>Quy tắc chia Động từ</th>\n      <th>Ví dụ công sở chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><strong>Quy tắc gần nhất (S2)</strong></td>\n      <td><code>Either S1 or S2 + V</code><br><code>Neither S1 nor S2 + V</code><br><code>Not only S1 but also S2 + V</code></td>\n      <td>Chia theo <strong>S2</strong> (chủ ngữ đứng sát chỗ trống)</td>\n      <td><span class=\"lp-ex\">Neither the interns nor the supervisor has the key.</span><br>(Cả các thực tập sinh lẫn người giám sát đều không có chìa khóa.)</td>\n    </tr>\n    <tr>\n      <td><strong>Cặp cộng gộp</strong></td>\n      <td><code>Both S1 and S2 + V</code></td>\n      <td><strong>Luôn Số nhiều</strong></td>\n      <td><span class=\"lp-ex\">Both the invoice and the receipt are attached.</span><br>(Cả hóa đơn và biên lai đều được đính kèm.)</td>\n    </tr>\n    <tr>\n      <td><strong>Nhiều...</strong></td>\n      <td><code>A number of + N(nhiều) + V</code></td>\n      <td><strong>Luôn Số nhiều</strong> (tương đương <code>many</code>)</td>\n      <td><span class=\"lp-ex\">A number of clients have requested refunds.</span><br>(Nhiều khách hàng đã yêu cầu hoàn tiền.)</td>\n    </tr>\n    <tr>\n      <td><strong>Con số lượng của...</strong></td>\n      <td><code>The number of + N(nhiều) + V</code></td>\n      <td><strong>Luôn Số ít</strong> (chủ ngữ chính là <code>number</code>)</td>\n      <td><span class=\"lp-ex\">The number of remote workers has doubled.</span><br>(Số lượng nhân viên làm từ xa đã tăng gấp đôi.)</td>\n    </tr>\n    <tr>\n      <td><strong>Đại từ bất định đơn</strong></td>\n      <td><code>Everyone / Anyone / Someone / Nobody / Everything / Nothing</code></td>\n      <td><strong>Luôn Số ít</strong></td>\n      <td><span class=\"lp-ex\">Everyone in the sales division receives a tablet.</span><br>(Mọi người trong bộ phận kinh doanh đều nhận một máy tính bảng.)</td>\n    </tr>\n    <tr>\n      <td><strong>Đơn vị cá thể</strong></td>\n      <td><code>Each / Every + N(ít) + V</code><br><code>Each of / One of + the N(nhiều) + V</code></td>\n      <td><strong>Luôn Số ít</strong> (nhấn vào từng cá nhân / một cái)</td>\n      <td><span class=\"lp-ex\">One of the security cameras needs repair.</span><br>(Một trong các camera an ninh cần sửa chữa.)</td>\n    </tr>\n    <tr>\n      <td><strong>Đại từ số nhiều</strong></td>\n      <td><code>Both / Several / Many / Few / Others (+ of the N) + V</code></td>\n      <td><strong>Luôn Số nhiều</strong></td>\n      <td><span class=\"lp-ex\">Several of the trainees were promoted quickly.</span><br>(Một vài học viên đã được thăng chức nhanh chóng.)</td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Bẫy tinh vi với <code>Every / Each</code> nối bằng <code>and</code> và Đại từ thay thế</h3>\n<ul>\n  <li><strong>Ngoại lệ cực hay thi — <code>Every / Each + N1 and Every / Each + N2</code>:</strong> Bình thường thấy chữ <code>and</code> ta chia số nhiều, nhưng nếu có <code>Each</code> hoặc <code>Every</code> đứng trước, động từ vẫn <strong>chia SỐ ÍT</strong>! Ví dụ: <span class=\"lp-ex\">Every desk and every chair in the new wing has been inspected.</span></li>\n  <li><strong>Cẩn thận vị trí của <code>each</code> đứng SAU chủ ngữ số nhiều:</strong> Nếu <code>each</code> đứng đầu (<code>Each of the directors has...</code>) thì chia số ít; nhưng nếu đứng sau chủ ngữ số nhiều để nhấn mạnh (<code>The directors each have their own budget.</code>), động từ chia <strong>số nhiều</strong> theo <code>The directors</code>!</li>\n  <li><strong>Thay thế đại từ tương ứng:</strong> Vì <code>everyone, everybody, each person, anyone</code> chia động từ số ít, trong văn phong trang trọng chuẩn ETS, tính từ sở hữu đi kèm thường là <code>his or her</code> (hoặc <code>their</code> trong văn phong hiện đại), nhưng động từ ngay sau nó vẫn bắt buộc chia số ít.</li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Báo cáo &amp; Thông báo (Part 5–6–7)</h2>\n<p>Những cấu trúc ở bài này xuất hiện liên tục trong thông báo nhân sự và báo cáo tổng kết quý:</p>\n<ul>\n  <li><strong>Trong Báo cáo tăng trưởng (Part 6–7):</strong> Khi mô tả xu hướng định lượng, ETS cực kỳ hay dùng <code>The number of</code> đi với hiện tại hoàn thành số ít để chốt kết quả: <span class=\"lp-ex\">The number of corporate subscribers has risen steadily over the past four quarters.</span> Trong Part 6, câu trống rất hay kiểm tra trợ động từ <code>has</code> ngay sau cụm danh từ số nhiều <code>subscribers</code>.</li>\n  <li><strong>Trong Thông báo trách nhiệm phòng ban (Part 5–6):</strong> Khi phân công giữa 2 bộ phận có thể thay thế nhau hoặc cùng không liên quan, văn bản nội bộ dùng <code>Either...or</code> hoặc <code>Neither...nor</code>: <span class=\"lp-ex\">Neither the shipping clerks nor the night guard is authorized to unlock the vault.</span></li>\n  <li><strong>Trong Thư quy định chung (Part 5–7):</strong> Thay vì liệt kê từng người, nội quy công ty dùng <code>Everyone</code> hoặc <code>Each</code> để bao quát toàn bộ nhân sự: <span class=\"lp-ex\">Each of the newly hired associates is paired with a senior mentor for ninety days.</span></li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS trong Part 5</h2>\n<p>Dưới đây là 4 cái bẫy khiến thí sinh mất điểm oan dù thuộc công thức, do đọc lướt thiếu cẩn thận:</p>\n\n<blockquote>\n  <strong>Bẫy 1 — Đánh tráo vị trí Số ít / Số nhiều trong cặp <code>Either...or / Neither...nor</code></strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Neither the accounting software nor the backup drives _____ functioning properly after the power surge.</span>\n  (A) is &nbsp;|&nbsp; (B) was &nbsp;|&nbsp; (C) are &nbsp;|&nbsp; (D) has been<br>\n  <strong>Mổ xẻ:</strong> Nhiều thí sinh nhìn lướt từ đầu câu thấy <code>the accounting software</code> (không đếm được/số ít) liền chọn ngay (A) <code>is</code>! Nhưng quy tắc của <code>Neither S1 nor S2</code> là chia theo <strong>chủ ngữ gần động từ nhất (S2)</strong>. Ở đây <code>S2</code> là <code>the backup drives</code> (số nhiều), nên động từ phải chia số nhiều là <strong>(C) are</strong> (<span class=\"lp-ex\">Neither the accounting software nor the backup drives are functioning properly.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Bẫy thị giác <code>The number of + N(nhiều)</code></strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The number of complaints filed by regional passengers _____ decreased noticeably since April.</span>\n  (A) have &nbsp;|&nbsp; (B) are &nbsp;|&nbsp; (C) has &nbsp;|&nbsp; (D) were<br>\n  <strong>Mổ xẻ:</strong> Phía trước chỗ trống có cả cụm <code>complaints filed by regional passengers</code> rất dễ kéo mắt bạn về phía số nhiều (A) <code>have</code>. Tuy nhiên mạo từ đầu câu là <strong><code>The</code></strong> (<code>The number of</code> = con số lượng khiếu nại), nên chủ ngữ thực sự là danh từ số ít <code>number</code>. Kết hợp dấu hiệu <code>since April</code>, chốt ngay <strong>(C) has</strong> (<span class=\"lp-ex\">The number of complaints has decreased noticeably since April.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Bẫy <code>One of the + N(nhiều)</code> + Mệnh đề rút gọn</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">One of the primary benefits of upgrading our assembly robots _____ reduced material waste.</span>\n  (A) are &nbsp;|&nbsp; (B) is &nbsp;|&nbsp; (C) were &nbsp;|&nbsp; (D) have been<br>\n  <strong>Mổ xẻ:</strong> Sau <code>One of the</code> bắt buộc là danh từ số nhiều (<code>primary benefits</code>), rồi kẹp thêm cụm giới từ <code>of upgrading our assembly robots</code>. Chính chữ <code>benefits</code> và <code>robots</code> khiến bạn dễ chọn nhầm số nhiều! Hãy nhớ chủ ngữ hạt nhân là <strong><code>One</code></strong> (một trong những lợi ích), nên động từ bắt buộc chia số ít <strong>(B) is</strong> (<span class=\"lp-ex\">One of the primary benefits is reduced material waste.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Phân biệt <code>Everyone</code> (Số ít) với <code>Several / Both</code> (Số nhiều) + Cụm giới từ</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Nobody among the twenty-five warehouse contractors _____ received the updated safety badge yet.</span>\n  (A) have &nbsp;|&nbsp; (B) are &nbsp;|&nbsp; (C) has &nbsp;|&nbsp; (D) were<br>\n  <strong>Mổ xẻ:</strong> Chữ <code>twenty-five warehouse contractors</code> là bẫy nhiễu nằm trong cụm giới từ <code>among...</code>. Chủ ngữ thật đứng đầu câu là đại từ bất định <code>Nobody</code> (không một ai), luôn chia số ít! Dấu hiệu <code>yet</code> + <code>received</code> đòi hỏi Hiện tại hoàn thành số ít <strong>(C) has</strong> (<span class=\"lp-ex\">Nobody among the warehouse contractors has received the updated badge yet.</span>).\n</blockquote>\n\n<h2>5. Bảng 10 Lượng từ &amp; Đại từ bất định hay thi nhất trong ETS</h2>\n<p>Ghi nhớ nhanh 10 mục sau để phản xạ tức thì giữa Số ít và Số nhiều:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Từ / Cụm mở đầu</th>\n      <th>Động từ đi kèm</th>\n      <th>Lưu ý đặc biệt</th>\n      <th>Ví dụ chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><code>A number of + N(s)</code></td>\n      <td><strong>Số nhiều</strong></td>\n      <td>Nghĩa tương đương <code>many / several</code></td>\n      <td><span class=\"lp-ex\">A number of vendors offer seasonal volume discounts.</span></td>\n    </tr>\n    <tr>\n      <td><code>The number of + N(s)</code></td>\n      <td><strong>Số ít</strong></td>\n      <td>Nhấn mạnh vào con số thống kê</td>\n      <td><span class=\"lp-ex\">The number of daily orders exceeds five hundred.</span></td>\n    </tr>\n    <tr>\n      <td><code>An amount of + N(KĐĐ)</code></td>\n      <td><strong>Số ít</strong></td>\n      <td>Luôn đi với danh từ không đếm được</td>\n      <td><span class=\"lp-ex\">A large amount of cash was stored in the safe.</span></td>\n    </tr>\n    <tr>\n      <td><code>Every / Each + N(ít)</code></td>\n      <td><strong>Số ít</strong></td>\n      <td>Áp dụng cho từng đơn vị riêng lẻ</td>\n      <td><span class=\"lp-ex\">Every shipping label requires a tracking barcode.</span></td>\n    </tr>\n    <tr>\n      <td><code>Each of the + N(s)</code></td>\n      <td><strong>Số ít</strong></td>\n      <td>N sau <code>of</code> số nhiều nhưng V số ít</td>\n      <td><span class=\"lp-ex\">Each of the candidates brings unique experience.</span></td>\n    </tr>\n    <tr>\n      <td><code>One of the + N(s)</code></td>\n      <td><strong>Số ít</strong></td>\n      <td>Chú ý không chia theo N số nhiều sau <code>of</code></td>\n      <td><span class=\"lp-ex\">One of the conference rooms is under renovation.</span></td>\n    </tr>\n    <tr>\n      <td><code>Everyone / Everybody</code></td>\n      <td><strong>Số ít</strong></td>\n      <td>Không dùng danh từ ngay sau nó</td>\n      <td><span class=\"lp-ex\">Everybody in the lab wears protective goggles.</span></td>\n    </tr>\n    <tr>\n      <td><code>Everything / Anything</code></td>\n      <td><strong>Số ít</strong></td>\n      <td>Bao hàm toàn bộ sự vật như một khối</td>\n      <td><span class=\"lp-ex\">Everything in the storage unit is insured.</span></td>\n    </tr>\n    <tr>\n      <td><code>Several / Few / Both + of + N</code></td>\n      <td><strong>Số nhiều</strong></td>\n      <td>Chỉ từ hai đối tượng trở lên</td>\n      <td><span class=\"lp-ex\">Both of the proposed schedules look feasible.</span></td>\n    </tr>\n    <tr>\n      <td><code>Not only S1 but also S2</code></td>\n      <td><strong>Theo S2</strong></td>\n      <td>Chia theo chủ ngữ đứng sau <code>but also</code></td>\n      <td><span class=\"lp-ex\">Not only the manager but also the clerks work Saturdays.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người học Việt Nam</h2>\n<p>Dưới đây là 5 lỗi phổ biến nhất khi người Việt dịch từ \"mọi người\", \"cả hai\", \"một số\" sang tiếng Anh mà quên mất quy tắc hình thức của ETS:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai phổ biến</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp cần sửa</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ Everyone in our department have a company laptop.</del></td>\n      <td><span class=\"lp-ex\">Everyone in our department has a company laptop.</span></td>\n      <td>Tiếng Việt dịch \"mọi người\" là số nhiều, nhưng <code>Everyone</code> trong tiếng Anh luôn là chủ ngữ số ít → dùng <code>has</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ A number of new regulations was introduced today.</del></td>\n      <td><span class=\"lp-ex\">A number of new regulations were introduced today.</span></td>\n      <td><code>A number of</code> mang nghĩa \"nhiều quy định\" nên phải chia động từ số nhiều <code>were</code>, khác với <code>The number of</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ One of my colleague work at the Tokyo branch.</del></td>\n      <td><span class=\"lp-ex\">One of my colleagues works at the Tokyo branch.</span></td>\n      <td>Sau <code>One of + my/the</code> phải là danh từ số nhiều (<code>colleagues</code>), nhưng động từ chính chia số ít (<code>works</code>) theo <code>One</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Neither the printer nor the scanner are working.</del></td>\n      <td><span class=\"lp-ex\">Neither the printer nor the scanner is working.</span></td>\n      <td>Trong <code>Neither...nor</code>, hai danh từ đều số ít (hoặc S2 số ít là <code>scanner</code>) thì động từ phải chia số ít <code>is</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Each of employees must submit a badge photo.</del></td>\n      <td><span class=\"lp-ex\">Each of the employees must submit a badge photo.</span></td>\n      <td>Sau <code>Each of</code> bắt buộc phải có từ hạn định (<code>the / our / these</code>) trước danh từ số nhiều, hoặc viết gọn <code>Each employee</code>.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<p>Gặp câu hỏi thuộc nhóm Hòa hợp Chủ–Vị Phần 2, bạn chỉ cần chạy 3 bước kiểm tra dưới đây:</p>\n<ol>\n  <li><strong>Bước 1 — Quét từ khóa cấu trúc ở đầu câu:</strong> Kiểm tra ngay xem chủ ngữ có mở đầu bằng <code>A/The number of</code>, <code>Either/Neither/Not only</code>, <code>Each/Every/One of</code> hay đại từ bất định <code>-one/-body/-thing</code> không.</li>\n  <li><strong>Bước 2 — Áp dụng đúng quy tắc tương ứng:</strong> Nếu là <code>Either...or / Neither...nor / Not only...but also</code> → nhìn thẳng vào <code>S2</code> ngay sát chỗ trống; nếu là <code>A number of</code> → Số nhiều; nếu là <code>The number of / Everyone / Each / One of</code> → Số ít.</li>\n  <li><strong>Bước 3 — Xác nhận Thì và Giọng (Chủ động/Bị động):</strong> Đối chiếu phần còn lại của câu (ví dụ <code>since</code>, <code>yesterday</code>, <code>by...</code>) để chọn đúng phương án duy nhất.</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">A number of mid-sized manufacturers _____ adopted automated packaging lines over the past two years.</span>\n  (A) has &nbsp;|&nbsp; (B) is &nbsp;|&nbsp; (C) have &nbsp;|&nbsp; (D) was<br>\n  <em>Đáp án:</em> <strong>(C) have</strong> — Cấu trúc <code>A number of + N(nhiều)</code> luôn chia động từ số nhiều; kết hợp <code>adopted</code> và <code>over the past two years</code> chọn <code>have</code>. Câu chuẩn: <span class=\"lp-ex\">A number of mid-sized manufacturers have adopted automated packaging lines.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">The number of applicants qualifying for the engineering scholarship _____ fallen slightly this semester.</span>\n  (A) have &nbsp;|&nbsp; (B) are &nbsp;|&nbsp; (C) has &nbsp;|&nbsp; (D) were<br>\n  <em>Đáp án:</em> <strong>(C) has</strong> — <code>The number of</code> (con số ứng viên) luôn là chủ ngữ số ít → <code>has fallen</code>. Câu chuẩn: <span class=\"lp-ex\">The number of applicants qualifying for the scholarship has fallen slightly.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">Not only the downtown showroom but also two suburban outlets _____ hosting clearance events this weekend.</span>\n  (A) is &nbsp;|&nbsp; (B) was &nbsp;|&nbsp; (C) has been &nbsp;|&nbsp; (D) are<br>\n  <em>Đáp án:</em> <strong>(D) are</strong> — Cặp <code>Not only S1 but also S2</code> chia theo <code>S2</code> gần nhất là <code>two suburban outlets</code> (số nhiều) → <code>are hosting</code>. Câu chuẩn: <span class=\"lp-ex\">Not only the downtown showroom but also two suburban outlets are hosting clearance events.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">Each of the newly installed water dispensers _____ equipped with an automatic filter-replacement alert.</span>\n  (A) are &nbsp;|&nbsp; (B) is &nbsp;|&nbsp; (C) were &nbsp;|&nbsp; (D) have been<br>\n  <em>Đáp án:</em> <strong>(B) is</strong> — Cụm <code>Each of the + N(nhiều)</code> có chủ ngữ chính là <code>Each</code> (số ít) → <code>is equipped</code>. Câu chuẩn: <span class=\"lp-ex\">Each of the newly installed water dispensers is equipped with a filter alert.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">Everything stored on the legacy backup servers _____ scheduled for permanent archiving next Friday.</span>\n  (A) are &nbsp;|&nbsp; (B) were &nbsp;|&nbsp; (C) is &nbsp;|&nbsp; (D) have been<br>\n  <em>Đáp án:</em> <strong>(C) is</strong> — Đại từ bất định <code>Everything</code> luôn chia động từ số ít, không chia theo <code>servers</code> trong cụm bổ nghĩa → <code>is scheduled</code>. Câu chuẩn: <span class=\"lp-ex\">Everything stored on the legacy backup servers is scheduled for archiving.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. Quy tắc chia theo S2 (Chủ ngữ gần động từ nhất)",
        "bullets": [
          "Áp dụng cho: Either S1 or S2, Neither S1 nor S2, Not only S1 but also S2, S1 or S2.",
          "Ví dụ: Neither the manager nor the technicians WERE notified (chia số nhiều theo technicians). Ngược lại: Neither the technicians nor the manager WAS notified (chia số ít theo manager).",
          "Lưu ý: Both S1 and S2 LUÔN chia động từ SỐ NHIỀU."
        ]
      },
      {
        "heading": "2. A number of vs The number of & Đại từ bất định",
        "bullets": [
          "A number of + N số nhiều (= nhiều...) -> Động từ SỐ NHIỀU (A number of flights WERE delayed).",
          "The number of + N số nhiều (= số lượng của...) -> Động từ SỐ ÍT (The number of applicants HAS doubled).",
          "Đại từ bất định (-one, -body, -thing: everyone, anyone, someone, nobody, everything, nothing) và Each / Every / One of the + N(s) -> LUÔN chia Động từ SỐ ÍT.",
          "Cẩn thận: Several, Both, Many, Few, Others -> luôn chia Số nhiều."
        ]
      }
    ],
    "examples": [
      {
        "en": "<b>The number of</b> online registrations for the autumn seminar <b>has</b> exceeded all projections.",
        "vi": "Số lượng lượt đăng ký trực tuyến cho hội thảo mùa thu đã vượt mọi dự báo.",
        "note": "The number of + N số nhiều (registrations) -> chủ ngữ chính là The number -> chia số ít has."
      },
      {
        "en": "<b>A number of</b> local retailers <b>have</b> agreed to sponsor the downtown charity run.",
        "vi": "Nhiều nhà bán lẻ địa phương đã đồng ý tài trợ cho giải chạy từ thiện khu trung tâm.",
        "note": "A number of (= many) + N số nhiều (retailers) -> chia số nhiều have."
      },
      {
        "en": "Neither the branch supervisors nor the regional vice president <b>was</b> informed of the server outage.",
        "vi": "Cả các giám sát chi nhánh lẫn phó chủ tịch khu vực đều không được thông báo về sự cố máy chủ.",
        "note": "Neither...nor chia theo S2 gần động từ nhất: the regional vice president (số ít) -> was."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The number of full-time employees at the Seattle plant have risen by 15 percent.",
        "right": "The number of full-time employees at the Seattle plant <b>has</b> risen by 15 percent.",
        "exp": "The number of nhấn mạnh vào 'con số' (số ít), nên bắt buộc dùng has thay vì have."
      },
      {
        "wrong": "Everyone in the engineering and design divisions are required to attend the briefing.",
        "right": "Everyone in the engineering and design divisions <b>is</b> required to attend the briefing.",
        "exp": "Đại từ bất định Everyone luôn là chủ ngữ số ít bất kể cụm giới từ phía sau có bao nhiêu bộ phận."
      }
    ],
    "quiz": [
      {
        "q": "The number of international visitors attending our annual trade show _____ grown steadily since 2021.",
        "qVi": "Số lượng khách tham quan quốc tế tham dự triển lãm thương mại hằng năm của chúng tôi _____ tăng đều đặn từ năm 2021.",
        "opts": [
          "has",
          "have",
          "are",
          "were"
        ],
        "optsVi": [
          "đã (trợ ĐT HTHT số ít)",
          "đã (trợ ĐT HTHT số nhiều)",
          "là (be số nhiều)",
          "đã là (be QKĐ số nhiều)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (has). Cấu trúc The number of + N số nhiều luôn chia động từ số ít; kết hợp dấu hiệu since 2021 -> Hiện tại hoàn thành số ít has grown. Loại B, C, D vì đều chia số nhiều."
      },
      {
        "q": "A number of experienced technicians _____ volunteered to work overtime to finish the installation.",
        "qVi": "Nhiều kỹ thuật viên giàu kinh nghiệm _____ tình nguyện làm thêm giờ để hoàn tất việc lắp đặt.",
        "opts": [
          "has",
          "is",
          "have",
          "was"
        ],
        "optsVi": [
          "đã (trợ ĐT số ít)",
          "là (be số ít)",
          "đã (trợ ĐT số nhiều)",
          "đã là (be QKĐ số ít)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (have). Cấu trúc A number of + N số nhiều (nhiều kỹ thuật viên) luôn đi với động từ số nhiều -> have volunteered. Loại A, B, D vì đều chia số ít."
      },
      {
        "q": "Neither the marketing proposal nor the revised budget charts _____ ready for today's board review.",
        "qVi": "Cả bản đề xuất tiếp thị lẫn các biểu đồ ngân sách sửa đổi đều không _____ sẵn sàng cho buổi rà soát của hội đồng hôm nay.",
        "opts": [
          "is",
          "was",
          "has been",
          "are"
        ],
        "optsVi": [
          "ở trạng thái (HTĐ số ít)",
          "đã ở trạng thái (QKĐ số ít)",
          "đã ở trạng thái (HTHT số ít)",
          "ở trạng thái (HTĐ số nhiều)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (are). Với Neither S1 nor S2, động từ chia theo S2 gần nhất là the revised budget charts (số nhiều) kết hợp today -> are. Loại A, B, C vì đều chia số ít."
      },
      {
        "q": "Either the regional warehouse or the downtown distribution office _____ responsible for processing warranty returns.",
        "qVi": "Hoặc kho khu vực hoặc văn phòng phân phối tại trung tâm _____ chịu trách nhiệm xử lý hàng trả bảo hành.",
        "opts": [
          "are",
          "is",
          "were",
          "have been"
        ],
        "optsVi": [
          "là (HTĐ số nhiều)",
          "là (HTĐ số ít)",
          "đã là (QKĐ số nhiều)",
          "đã là (HTHT số nhiều)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (is). Với Either S1 or S2, động từ chia theo S2 (the downtown distribution office - số ít) -> is. Loại A, C, D vì chia số nhiều."
      },
      {
        "q": "Everything inside the newly delivered shipping crates _____ inspected by customs officials earlier today.",
        "qVi": "Mọi thứ bên trong các thùng hàng vừa được giao _____ kiểm tra bởi cán bộ hải quan vào đầu ngày hôm nay.",
        "opts": [
          "were",
          "are",
          "was",
          "have been"
        ],
        "optsVi": [
          "đã được (QKĐ số nhiều)",
          "được (HTĐ số nhiều)",
          "đã được (QKĐ số ít)",
          "đã được (HTHT số nhiều)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (was). Đại từ bất định Everything luôn chia động từ số ít, kết hợp earlier today -> bị động quá khứ đơn số ít was inspected. Loại A, B, D vì đều chia số nhiều."
      },
      {
        "q": "One of the main advantages of switching to cloud accounting _____ real-time expense visibility.",
        "qVi": "Một trong những lợi thế chính của việc chuyển sang kế toán đám mây _____ khả năng theo dõi chi phí theo thời gian thực.",
        "opts": [
          "is",
          "are",
          "were",
          "have been"
        ],
        "optsVi": [
          "là (HTĐ số ít)",
          "là (HTĐ số nhiều)",
          "đã là (QKĐ số nhiều)",
          "đã là (HTHT số nhiều)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (is). Cấu trúc One of the + N số nhiều (advantages) luôn có chủ ngữ chính là One (một trong những) -> động từ số ít is. Loại B, C, D vì đều chia số nhiều."
      }
    ]
  },
  {
    "id": "tg_16",
    "order": 16,
    "level": 2,
    "unitTitle": "Chặng 2 • Bị động, Hòa hợp S–V, To-V/V-ing & Liên từ (350–550)",
    "category": "Động từ",
    "partTag": "Part 5–6",
    "title": "Động từ khuyết thiếu (must/should/may/can) & Bị động Modal",
    "speedTip": "Mẹo 5 giây: Sau Modal (must, should, may, might, can, could, will, would) LUÔN là V-nguyên mẫu (không to, không -s, không -ing). Nếu sau chỗ trống không có tân ngữ -> chọn ngay Bị động Modal: Modal + be + V3.",
    "formula": "Chủ động: S + Modal + (Adv) + V-bare  |  Bị động: S + Modal + (Adv) + be + V3/V-ed",
    "summary": "Động từ khuyết thiếu xuất hiện dày đặc trong nội quy công ty, thư nhắc nhở và hướng dẫn sử dụng TOEIC. Bạn cần nắm vững 2 dạng chủ động/bị động sau Modal và sắc thái nghĩa lịch sự hay bắt buộc của từng từ.",
    "lectureHtml": "<h2>1. Bản chất cốt lõi &amp; Phản xạ 5 giây trong phòng thi ETS</h2>\n<p>Động từ khuyết thiếu (Modal Verbs) gồm các từ quen thuộc như <code>must, should, may, might, can, could, will, would</code> xuất hiện dày đặc trong mọi tài liệu quy định nội bộ, thư nhắc nhở nhân sự, hướng dẫn sử dụng sản phẩm và điều khoản hợp đồng của đề thi TOEIC. Trong Part 5 và Part 6, câu hỏi về Modal chia làm hai mảng: <strong>Kiểm tra dạng thức động từ đứng sau Modal</strong> (chiếm khoảng 70%) và <strong>Kiểm tra sắc thái ý nghĩa công sở</strong> (chiếm khoảng 30%).</p>\n<p>Quy tắc phản xạ 5 giây cho câu hỏi hình thức sau Modal cực kỳ đơn giản và không có ngoại lệ: <strong>Ngay sau một Động từ khuyết thiếu, động từ chính BẮT BUỘC ở dạng Nguyên mẫu không <code>to</code> (<code>V-bare</code>)</strong> — không bao giờ chia <code>-s/-es</code> theo chủ ngữ số ít, không thêm <code>-ing</code>, không thêm <code>to</code>! Để chọn giữa Chủ động và Bị động sau Modal, bạn áp dụng lại mẹo soi sau chỗ trống: nếu sau chỗ trống có Tân ngữ trực tiếp → chọn <strong><code>Modal + V-bare</code></strong>; nếu sau chỗ trống không có Tân ngữ (chỉ có giới từ, trạng từ, dấu câu) → chọn ngay <strong><code>Modal + be + V3/V-ed</code></strong>.</p>\n\n<h3>Cảnh giác vị trí Trạng từ xen giữa và Nhóm \"Bán khuyết thiếu\"</h3>\n<ul>\n  <li><strong>Trạng từ kẹp giữa:</strong> ETS rất hay chèn một trạng từ kết thúc bằng <code>-ly</code> hoặc <code>never / always</code> ngay sau Modal để che mắt bạn khỏi động từ chính: <span class=\"lp-ex\">All supervisors must promptly report workplace incidents.</span> hoặc bị động <span class=\"lp-ex\">Sensitive files should never be left unattended.</span> Dù có trạng từ xen giữa, động từ theo sau vẫn giữ nguyên mẫu <code>V-bare</code> hoặc <code>be + V3</code>.</li>\n  <li><strong>Phân biệt Modal thuần với Bán khuyết thiếu (Semi-modals):</strong> Các từ thuần như <code>must / should / may / can</code> đi thẳng với <code>V-bare</code> (tuyệt đối không viết <del>must to submit</del>). Ngược lại, nhóm <code>have to / need to / ought to / be able to</code> <strong>bắt buộc có <code>to</code></strong> mới nối được với động từ nguyên mẫu! Đây là chiêu loại nhiễu siêu nhanh trong Part 5.</li>\n</ul>\n\n<h3>Mẹo kết hợp Nghe (Part 1–2–3): Âm câm &amp; Dạng yếu của Modal</h3>\n<p>Người bản ngữ thường đọc lướt động từ khuyết thiếu rất nhẹ trong câu khẳng định, khiến thí sinh nghe sót dấu hiệu quy định hoặc gợi ý:</p>\n<ul>\n  <li><span class=\"lp-ex\">must</span> có dạng mạnh <span class=\"lp-ipa\">/mʌst/</span> nhưng trong câu nói nhanh thường giảm âm thành <span class=\"lp-ipa\">/məst/</span> (âm <code>t</code> gần như nuốt mất trước phụ âm: <span class=\"lp-ex\">must be</span>, <span class=\"lp-ex\">must submit</span>).</li>\n  <li><span class=\"lp-ex\">should</span> (<span class=\"lp-ipa\">/ʃʊd/</span>), <span class=\"lp-ex\">would</span> (<span class=\"lp-ipa\">/wʊd/</span>) và <span class=\"lp-ex\">could</span> (<span class=\"lp-ipa\">/kʊd/</span>) đều có <strong>âm <code>l</code> hoàn toàn câm</strong>!</li>\n  <li><span class=\"lp-ex\">ought to</span> đọc là <span class=\"lp-ipa\">/ˈɔːt tə/</span> — chú ý không nhầm với <code>out of</code> trong hội thoại Part 3.</li>\n</ul>\n\n<h2>2. Ma trận Cấu trúc &amp; Sắc thái nghĩa Modal chuẩn ETS</h2>\n<p>Bảng dưới đây hệ thống toàn bộ công thức chủ động/bị động hiện tại và dạng quá khứ (<code>Modal + have + V3</code>) cùng sắc thái nghĩa công sở để bạn chọn chính xác tuyệt đối:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Modal / Cụm</th>\n      <th>Sắc thái nghĩa chuẩn ETS</th>\n      <th>Bị động tương ứng</th>\n      <th>Ví dụ ngữ cảnh công sở</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><code>must + V-bare</code></td>\n      <td>Bắt buộc theo quy định / nội quy</td>\n      <td><code>must be + V3</code></td>\n      <td><span class=\"lp-ex\">Safety helmets must be worn inside the assembly zone.</span><br>(Mũ bảo hộ phải được đội bên trong khu vực lắp ráp.)</td>\n    </tr>\n    <tr>\n      <td><code>must not + V-bare</code></td>\n      <td><strong>Cấm đoán tuyệt đối</strong> (khác <code>don't have to</code>)</td>\n      <td><code>must not be + V3</code></td>\n      <td><span class=\"lp-ex\">Lab samples must not be removed without authorization.</span><br>(Mẫu thí nghiệm tuyệt đối không được mang ra ngoài nếu chưa cấp phép.)</td>\n    </tr>\n    <tr>\n      <td><code>don't have to + V-bare</code></td>\n      <td>Không cần thiết / không bắt buộc</td>\n      <td><code>don't have to be + V3</code></td>\n      <td><span class=\"lp-ex\">Registered members do not have to pay the entry fee.</span><br>(Thành viên đã đăng ký không cần phải trả phí vào cửa.)</td>\n    </tr>\n    <tr>\n      <td><code>should / ought to + V-bare</code></td>\n      <td>Khuyến nghị, lời khuyên hợp lý</td>\n      <td><code>should be + V3</code></td>\n      <td><span class=\"lp-ex\">Applicants should submit two professional references.</span><br>(Ứng viên nên nộp hai thư giới thiệu chuyên môn.)</td>\n    </tr>\n    <tr>\n      <td><code>may / can + V-bare</code></td>\n      <td>Được phép (trang trọng) / Có thể</td>\n      <td><code>may / can be + V3</code></td>\n      <td><span class=\"lp-ex\">Parking permits may be renewed at the main reception desk.</span><br>(Giấy phép đỗ xe có thể được gia hạn tại quầy lễ tân chính.)</td>\n    </tr>\n    <tr>\n      <td><code>might / could + V-bare</code></td>\n      <td>Khả năng xảy ra (chưa chắc 100%)</td>\n      <td><code>might / could be + V3</code></td>\n      <td><span class=\"lp-ex\">Afternoon flights could be delayed due to heavy fog.</span><br>(Các chuyến bay chiều có thể bị hoãn do sương mù dày.)</td>\n    </tr>\n    <tr>\n      <td><code>must have + V3</code></td>\n      <td>Suy đoán chắc chắn về quá khứ (\"chắc hẳn đã...\")</td>\n      <td><code>must have been + V3</code></td>\n      <td><span class=\"lp-ex\">The courier must have left the parcel at the side gate.</span><br>(Nhân viên giao hàng chắc hẳn đã để kiện hàng ở cổng phụ.)</td>\n    </tr>\n    <tr>\n      <td><code>should have + V3</code></td>\n      <td>Tiếc nuối quá khứ (\"lẽ ra nên làm nhưng đã không làm\")</td>\n      <td><code>should have been + V3</code></td>\n      <td><span class=\"lp-ex\">The software patch should have been tested earlier.</span><br>(Bản vá phần mềm lẽ ra nên được kiểm thử sớm hơn.)</td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Hai lưu ý vàng giúp tránh mất điểm ở dạng câu hỏi Modal</h3>\n<ul>\n  <li><strong>Phân biệt <code>must not</code> với <code>do not have to</code> trong Part 7:</strong> Đề đọc hiểu rất hay hỏi câu suy luận dựa trên nội quy. Nếu bài đọc viết <span class=\"lp-ex\">Employees do not have to attend the optional lunch.</span> nghĩa là <em>không bắt buộc</em> (ai thích đi thì đi), hoàn toàn khác với <span class=\"lp-ex\">Employees must not enter the server room.</span> (<em>bị cấm</em>).</li>\n  <li><strong>Độ lịch sự khi đưa ra đề nghị:</strong> Trong email gửi khách hàng hoặc đối tác, ETS ưu tiên dùng <code>would / could / may</code> để giữ thái độ nhã nhặn: <span class=\"lp-ex\">Would you please confirm the revised delivery window by noon?</span> hoặc <span class=\"lp-ex\">Customers may exchange unworn apparel within thirty days.</span></li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Nội quy, Thư nhắc &amp; Chính sách (Part 5–6–7)</h2>\n<p>Nhận diện đúng động từ khuyết thiếu giúp bạn đọc hiểu ngay tính chất bắt buộc hay tùy chọn của một thông báo doanh nghiệp:</p>\n<ul>\n  <li><strong>Trong Hướng dẫn bảo mật &amp; An toàn lao động (Part 5–6):</strong> Các câu mệnh lệnh gián tiếp luôn dùng <code>must be + V3</code> hoặc <code>should be + V3</code> để hướng dẫn nhân viên mà không gây cảm giác ra lệnh thô lỗ. Ví dụ: <span class=\"lp-ex\">All temporary visitor badges must be returned to the security desk before 6:00 P.M.</span></li>\n  <li><strong>Trong Thông báo quyền lợi khách hàng (Part 6–7):</strong> Khi liệt kê tiện ích đi kèm gói dịch vụ, câu văn hay dùng <code>may + V-bare</code> hoặc <code>can be + V3</code>. Chẳng hạn: <span class=\"lp-ex\">Hotel guests may use the fitness studio around the clock, and complimentary towels can be requested at the spa counter.</span></li>\n  <li><strong>Trong Email giải trình sự cố (Part 6–7):</strong> Khi dự đoán nguyên nhân một lỗi kỹ thuật vừa xảy ra, tác giả hay dùng <code>might have + V3</code> hoặc <code>must have + V3</code>: <span class=\"lp-ex\">An outdated firewall setting must have blocked the automatic payroll upload last night.</span></li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS trong Part 5</h2>\n<p>Dưới đây là 4 dạng bẫy xoay quanh Động từ khuyết thiếu xuất hiện lặp đi lặp lại trong các bộ đề ETS gần đây:</p>\n\n<blockquote>\n  <strong>Bẫy 1 — Sau Modal có tân ngữ hay không để chọn Chủ động vs Bị động</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Original travel receipts must _____ to the reimbursement summary before Friday's payroll cutoff.</span>\n  (A) attach &nbsp;|&nbsp; (B) be attached &nbsp;|&nbsp; (C) attaching &nbsp;|&nbsp; (D) been attached<br>\n  <strong>Mổ xẻ:</strong> Chủ ngữ <code>Original travel receipts</code> (hóa đơn đi lại gốc) là vật và ngay sau chỗ trống là giới từ <code>to</code> (không có tân ngữ). Do đó ta cần cấu trúc bị động Modal: <code>must + be + V3</code>. Loại (A) <code>attach</code> (chủ động), (C) <code>attaching</code> (V-ing không đi trực tiếp sau <code>must</code>) và (D) <code>been attached</code> (<code>been</code> không đi ngay sau <code>must</code>). Đáp án đúng là <strong>(B) be attached</strong> (<span class=\"lp-ex\">Original travel receipts must be attached to the reimbursement summary.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Bẫy thiếu <code>to</code> của nhóm Bán khuyết thiếu (<code>ought / have / need</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">All regional sales coordinators _____ submit their quarterly expense forecasts by the tenth of each month.</span>\n  (A) ought &nbsp;|&nbsp; (B) have &nbsp;|&nbsp; (C) must &nbsp;|&nbsp; (D) able to<br>\n  <strong>Mổ xẻ:</strong> Ngay sau chỗ trống là động từ nguyên mẫu <code>submit</code> (không có <code>to</code>). Nhìn 4 đáp án, nhiều bạn thấy <code>ought</code> hoặc <code>have</code> hợp nghĩa \"phải/nên\" nhưng lại quên mất <code>ought to</code> và <code>have to</code> đều <strong>thiếu <code>to</code></strong>! Còn (D) <code>able to</code> thiếu động từ <code>are</code>. Chỉ có modal thuần <strong>(C) must</strong> đi thẳng được với <code>submit</code> (<span class=\"lp-ex\">All regional sales coordinators must submit their forecasts by the tenth.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Chèn trạng từ sau Modal khiến thí sinh quên dạng nguyên mẫu <code>be</code></strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Any malfunctioning laboratory equipment should promptly _____ out of service until an engineer inspects it.</span>\n  (A) takes &nbsp;|&nbsp; (B) is taken &nbsp;|&nbsp; (C) taking &nbsp;|&nbsp; (D) be taken<br>\n  <strong>Mổ xẻ:</strong> Do chữ <code>promptly</code> đứng chen vào giữa, thí sinh nhìn lướt có thể nhầm chọn (B) <code>is taken</code>! Hãy nối thẳng từ <code>should</code> qua trạng từ: sau <code>should</code> bắt buộc là <code>be</code> nguyên mẫu, không bao giờ là <code>is</code>. Kết hợp nghĩa bị động (\"được đưa ra khỏi dây chuyền hoạt động\"), chọn ngay <strong>(D) be taken</strong> (<span class=\"lp-ex\">Malfunctioning equipment should promptly be taken out of service.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Dùng <code>must / might</code> + <code>have + V3</code> suy đoán quá khứ vs chia thì sai</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The client _____ have misunderstood the revised pricing tier, because her email still cites last year's rates.</span>\n  (A) must &nbsp;|&nbsp; (B) ought &nbsp;|&nbsp; (C) has &nbsp;|&nbsp; (D) should to<br>\n  <strong>Mổ xẻ:</strong> Phía sau chỗ trống là cụm <code>have misunderstood</code> (<code>have</code> nguyên mẫu + V3). Loại (C) <code>has</code> (không có dạng <del>has have</del>), loại (B) <code>ought</code> (thiếu <code>to</code>) và loại (D) <code>should to</code> (thừa <code>to</code>). Chỉ có <strong>(A) must</strong> tạo thành cấu trúc suy đoán có căn cứ <code>must have V3</code> (<span class=\"lp-ex\">The client must have misunderstood the revised pricing tier.</span>).\n</blockquote>\n\n<h2>5. Bảng 12 Cụm Động từ khuyết thiếu &amp; Bị động Modal tần suất cao trong TOEIC</h2>\n<p>Ghi nhớ nguyên cụm theo ngữ cảnh công sở giúp bạn đọc nhanh hơn và không bao giờ nhầm dạng động từ sau Modal:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Cụm Modal chuẩn ETS</th>\n      <th>Nghĩa công sở</th>\n      <th>Ngữ cảnh hay gặp</th>\n      <th>Ví dụ thực tế</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><code>must be accompanied by</code></td>\n      <td>phải được đính kèm với</td>\n      <td>Hoàn chi phí, hồ sơ</td>\n      <td><span class=\"lp-ex\">Every return parcel must be accompanied by a receipt.</span></td>\n    </tr>\n    <tr>\n      <td><code>must be submitted by</code></td>\n      <td>phải được nộp trước hạn</td>\n      <td>Đơn từ, báo cáo</td>\n      <td><span class=\"lp-ex\">Leave applications must be submitted by Wednesday noon.</span></td>\n    </tr>\n    <tr>\n      <td><code>should be directed to</code></td>\n      <td>nên được chuyển tới (ai)</td>\n      <td>Thông báo liên hệ</td>\n      <td><span class=\"lp-ex\">Billing inquiries should be directed to the finance desk.</span></td>\n    </tr>\n    <tr>\n      <td><code>should be kept confidential</code></td>\n      <td>cần được giữ bảo mật</td>\n      <td>Hồ sơ nhân sự, hợp đồng</td>\n      <td><span class=\"lp-ex\">All salary records should be kept strictly confidential.</span></td>\n    </tr>\n    <tr>\n      <td><code>may be redeemed at</code></td>\n      <td>có thể được quy đổi tại</td>\n      <td>Phiếu quà tặng, khuyến mãi</td>\n      <td><span class=\"lp-ex\">Digital vouchers may be redeemed at any branch store.</span></td>\n    </tr>\n    <tr>\n      <td><code>may be obtained from</code></td>\n      <td>có thể nhận được từ</td>\n      <td>Biểu mẫu, thẻ ra vào</td>\n      <td><span class=\"lp-ex\">Parking decals may be obtained from building security.</span></td>\n    </tr>\n    <tr>\n      <td><code>can be reached at</code></td>\n      <td>có thể liên hệ qua (số/email)</td>\n      <td>Cuối email thương mại</td>\n      <td><span class=\"lp-ex\">Our account advisor can be reached at extension 408.</span></td>\n    </tr>\n    <tr>\n      <td><code>cannot be transferred to</code></td>\n      <td>không thể chuyển nhượng cho</td>\n      <td>Vé hội thảo, thẻ hội viên</td>\n      <td><span class=\"lp-ex\">Conference passes cannot be transferred to other guests.</span></td>\n    </tr>\n    <tr>\n      <td><code>might be postponed due to</code></td>\n      <td>có thể bị hoãn do</td>\n      <td>Lịch trình, sự kiện ngoài trời</td>\n      <td><span class=\"lp-ex\">The ribbon-cutting ceremony might be postponed due to rain.</span></td>\n    </tr>\n    <tr>\n      <td><code>could not have predicted</code></td>\n      <td>đã không thể lường trước</td>\n      <td>Giải trình biến cố</td>\n      <td><span class=\"lp-ex\">Analysts could not have predicted the sudden port strike.</span></td>\n    </tr>\n    <tr>\n      <td><code>would appreciate your + N/V-ing</code></td>\n      <td>sẽ rất cảm kích sự...</td>\n      <td>Email đề nghị lịch sự</td>\n      <td><span class=\"lp-ex\">We would appreciate your prompt confirmation by Friday.</span></td>\n    </tr>\n    <tr>\n      <td><code>should have arrived by</code></td>\n      <td>lẽ ra phải đến trước lúc</td>\n      <td>Theo dõi giao nhận</td>\n      <td><span class=\"lp-ex\">The courier van should have arrived by ten o'clock.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người học Việt Nam</h2>\n<p>Người Việt học tiếng Anh rất dễ mắc lỗi thêm <code>to</code>, chia <code>-s</code> theo chủ ngữ hoặc quên <code>be</code> khi ghép Modal vào câu:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai phổ biến</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp cần sửa</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ Every guest must to show photo identification.</del></td>\n      <td><span class=\"lp-ex\">Every guest must show photo identification.</span></td>\n      <td>Sau động từ khuyết thiếu thuần (<code>must, should, can, may</code>) đi thẳng <code>V-bare</code>, tuyệt đối không thêm <code>to</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ The supervisor should signs the safety checklist.</del></td>\n      <td><span class=\"lp-ex\">The supervisor should sign the safety checklist.</span></td>\n      <td>Dù chủ ngữ là ngôi thứ 3 số ít (<code>The supervisor</code>), động từ đứng sau Modal vẫn giữ nguyên mẫu <code>sign</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ All broken tools should report to maintenance.</del></td>\n      <td><span class=\"lp-ex\">All broken tools should be reported to maintenance.</span></td>\n      <td>Dụng cụ hỏng phải \"được báo cáo\" (không có tân ngữ sau chỗ trống) → bắt buộc dùng bị động <code>should be reported</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ We might can finish the quarterly audit tonight.</del></td>\n      <td><span class=\"lp-ex\">We might be able to finish the quarterly audit tonight.</span></td>\n      <td>Không bao giờ đặt hai Modal thuần đứng cạnh nhau (<code>might can</code>); phải thay từ thứ hai bằng <code>be able to</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ You don't must pay for standard shipping today.</del></td>\n      <td><span class=\"lp-ex\">You do not have to pay for standard shipping today.</span></td>\n      <td>Không mượn trợ động từ <code>don't</code> cho <code>must</code>, và nghĩa \"không cần thiết\" phải dùng <code>do not have to</code>.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<p>Gặp câu hỏi có Động từ khuyết thiếu trong đề thi TOEIC, bạn hãy xử lý gọn trong 3 bước:</p>\n<ol>\n  <li><strong>Bước 1 — Xác định vị trí chỗ trống đứng TRƯỚC hay SAU Modal:</strong> Nếu đứng SAU Modal (có <code>must / should / may / can...</code> phía trước) → loại ngay mọi đáp án có <code>to</code>, <code>-s</code>, <code>-ing</code> hoặc <code>is/was/been</code>; chỉ giữ <code>V-bare</code> hoặc <code>be + V3</code> (hoặc <code>have + V3</code> nếu nói về quá khứ).</li>\n  <li><strong>Bước 2 — Soi sau chỗ trống chọn Chủ động vs Bị động:</strong> Có tân ngữ trực tiếp → chọn <code>V-bare</code>; không có tân ngữ (hoặc có <code>by...</code>) → chọn <code>be + V3</code>.</li>\n  <li><strong>Bước 3 — Nếu chỗ trống chính là vị trí của Modal:</strong> Kiểm tra ngay sau chỗ trống có <code>to</code> hay không (<code>ought/have/need</code> cần <code>to</code>; <code>must/should/may/might/can</code> không có <code>to</code>) rồi chốt sắc thái nghĩa (<code>must</code> = bắt buộc, <code>should</code> = khuyên, <code>may/might</code> = được phép/có thể).</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">Any changes to the confirmed flight itinerary must _____ at least 48 hours prior to departure.</span>\n  (A) request &nbsp;|&nbsp; (B) requesting &nbsp;|&nbsp; (C) be requested &nbsp;|&nbsp; (D) have requested<br>\n  <em>Đáp án:</em> <strong>(C) be requested</strong> — Chủ ngữ <code>Any changes</code> là vật và sau chỗ trống không có tân ngữ (chỉ có trạng ngữ thời gian <code>at least 48 hours...</code>) → dùng bị động Modal <code>must + be + V3</code>. Câu chuẩn: <span class=\"lp-ex\">Any changes to the flight itinerary must be requested 48 hours prior to departure.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">Seasonal cashiers should carefully _____ each bank note with the ultraviolet detector before closing the register.</span>\n  (A) inspect &nbsp;|&nbsp; (B) inspects &nbsp;|&nbsp; (C) to inspect &nbsp;|&nbsp; (D) inspecting<br>\n  <em>Đáp án:</em> <strong>(A) inspect</strong> — Sau Modal <code>should</code> (+ trạng từ <code>carefully</code>) và trước tân ngữ <code>each bank note</code> cần động từ nguyên mẫu không <code>to</code>. Câu chuẩn: <span class=\"lp-ex\">Seasonal cashiers should carefully inspect each bank note before closing the register.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">Conference delegates _____ pick up their welcome folders at the east registration booth starting at 8:00 A.M.</span>\n  (A) ought &nbsp;|&nbsp; (B) may &nbsp;|&nbsp; (C) are able &nbsp;|&nbsp; (D) have<br>\n  <em>Đáp án:</em> <strong>(B) may</strong> — Ngay sau chỗ trống là động từ nguyên mẫu <code>pick up</code> (không có <code>to</code>), nên loại <code>ought / are able / have</code> vì đều thiếu <code>to</code>; chọn <code>may</code> (được phép/có thể). Câu chuẩn: <span class=\"lp-ex\">Conference delegates may pick up their welcome folders at the east registration booth.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">Because the downtown bridge is closed for structural testing, afternoon courier deliveries _____ experience brief delays.</span>\n  (A) might &nbsp;|&nbsp; (B) are &nbsp;|&nbsp; (C) were &nbsp;|&nbsp; (D) have<br>\n  <em>Đáp án:</em> <strong>(A) might</strong> — Phía sau có động từ nguyên mẫu <code>experience</code> + tân ngữ <code>brief delays</code>; chỉ có modal <code>might</code> đi thẳng được với <code>V-bare</code> để chỉ khả năng có thể xảy ra. Câu chuẩn: <span class=\"lp-ex\">Afternoon courier deliveries might experience brief delays.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">The maintenance contractor _____ have ordered the wrong valve size, because the replacement part does not fit the pipe.</span>\n  (A) has &nbsp;|&nbsp; (B) ought &nbsp;|&nbsp; (C) must &nbsp;|&nbsp; (D) is<br>\n  <em>Đáp án:</em> <strong>(C) must</strong> — Cấu trúc suy đoán quá khứ <code>must + have + V3 (ordered)</code> diễn tả kết luận logic từ bằng chứng hiện tại. Câu chuẩn: <span class=\"lp-ex\">The maintenance contractor must have ordered the wrong valve size.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. Quy tắc cấu trúc bất biến sau Động từ khuyết thiếu",
        "bullets": [
          "Chủ động: Modal + V-bare (KHÔNG chia theo chủ ngữ số ít, KHÔNG thêm to: He must submit, KHÔNG viết must submits hay must to submit).",
          "Bị động: Modal + be + V3/V-ed (All badges must be worn visibly; Receipts should be attached).",
          "Nếu có trạng từ xen giữa, trạng từ đặt ngay sau Modal: must strictly follow / should immediately be reported."
        ]
      },
      {
        "heading": "2. Sắc thái nghĩa chuẩn công sở TOEIC (Part 5–6)",
        "bullets": [
          "must / have to: Nghĩa vụ bắt buộc theo quy định (must not = bị cấm; don't have to = không cần thiết).",
          "should / ought to: Lời khuyên, khuyến nghị hợp lý (Applicants should arrive 15 minutes early).",
          "may / might / could: Sự cho phép trang trọng (Visitors may park in Lot C) hoặc khả năng có thể xảy ra (Shipments may be delayed due to weather).",
          "should have + V3 (nên đã làm nhưng thực tế chưa làm) vs must have + V3 (chắc hẳn đã xảy ra trong quá khứ)."
        ]
      }
    ],
    "examples": [
      {
        "en": "All reimbursement claims <b>must be accompanied</b> by itemized receipts from the vendor.",
        "vi": "Tất cả yêu cầu hoàn trả chi phí phải được đính kèm hóa đơn chi tiết từ nhà cung cấp.",
        "note": "Bị động với động từ khuyết thiếu: must + be + V3 (accompanied), theo sau là giới từ by."
      },
      {
        "en": "Registered guests <b>may</b> use the executive business center free of charge until 10:00 P.M.",
        "vi": "Khách đã đăng ký được phép sử dụng trung tâm thương mại cao cấp miễn phí cho đến 10 giờ tối.",
        "note": "May diễn tả sự cho phép trang trọng trong thông báo khách sạn/văn phòng; theo sau là V-bare use."
      },
      {
        "en": "Because the server migration is complex, minor interruptions <b>might occur</b> overnight.",
        "vi": "Vì quá trình chuyển đổi máy chủ khá phức tạp, các gián đoạn nhỏ có thể xảy ra qua đêm.",
        "note": "Occur là nội động từ (không chia bị động) -> đi dạng chủ động might occur."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Visitors must to sign in at the front security counter before entering.",
        "right": "Visitors <b>must sign in</b> at the front security counter before entering.",
        "exp": "Sau must đi thẳng với động từ nguyên mẫu không to (sign in), không dùng must to."
      },
      {
        "wrong": "Any defective merchandise can return to the nearest retail outlet within 14 days.",
        "right": "Any defective merchandise <b>can be returned</b> to the nearest retail outlet within 14 days.",
        "exp": "Hàng hóa bị lỗi phải 'được trả lại' (và sau chỗ trống là giới từ to, không có tân ngữ) -> bị động can be returned."
      }
    ],
    "quiz": [
      {
        "q": "Requests for paid vacation leave must _____ at least two weeks prior to the intended departure date.",
        "qVi": "Đơn xin nghỉ phép có lương phải _____ ít nhất hai tuần trước ngày dự kiến khởi hành.",
        "opts": [
          "submit",
          "submitting",
          "have submitted",
          "be submitted"
        ],
        "optsVi": [
          "nộp (V nguyên mẫu chủ động)",
          "đang nộp (V-ing)",
          "đã nộp (HT hoàn thành chủ động)",
          "được nộp (be + V3 bị động)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (be submitted). Chủ ngữ Requests (các đơn xin nghỉ) là vật và phía sau không có tân ngữ -> dùng bị động Modal: must + be + V3 (be submitted). Loại A, B, C vì đều là dạng chủ động."
      },
      {
        "q": "Employees who lose their security access cards should immediately _____ the facilities office.",
        "qVi": "Nhân viên làm mất thẻ ra vào an ninh nên ngay lập tức _____ văn phòng quản lý cơ sở vật chất.",
        "opts": [
          "notifies",
          "notify",
          "to notify",
          "notifying"
        ],
        "optsVi": [
          "thông báo (V chia -s)",
          "thông báo (V nguyên mẫu)",
          "để thông báo (To-V)",
          "đang thông báo (V-ing)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (notify). Sau should (+ trạng từ immediately) và có tân ngữ phía sau (the facilities office) -> cần động từ nguyên mẫu chủ động notify. Loại A (chia -s), C (thừa to) và D (V-ing)."
      },
      {
        "q": "Guests staying on the executive floor _____ request complimentary airport shuttle service at the concierge desk.",
        "qVi": "Khách lưu trú tại tầng hạng thương gia _____ yêu cầu dịch vụ xe đưa đón sân bay miễn phí tại quầy lễ tân hỗ trợ.",
        "opts": [
          "ought",
          "must to",
          "may",
          "have"
        ],
        "optsVi": [
          "nên (Động từ bán khuyết thiếu)",
          "phải (must + to)",
          "có thể / được phép (Modal)",
          "phải (Động từ thường have)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (may). May diễn tả quyền lợi/sự cho phép lịch sự và đi trực tiếp với động từ nguyên mẫu request. Loại B (sai cấu trúc must to), A và D (ought và have đều thiếu to)."
      },
      {
        "q": "Due to severe coastal winds, several ferry departures along the northern route _____ be rescheduled.",
        "qVi": "Do gió ven biển mạnh, một số chuyến phà khởi hành dọc tuyến phía bắc _____ bị dời lịch.",
        "opts": [
          "might",
          "are",
          "have",
          "were"
        ],
        "optsVi": [
          "có thể (Modal)",
          "đang / là (be HTĐ số nhiều)",
          "đã (trợ ĐT have)",
          "đã là (be QKĐ số nhiều)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (might). Phía sau chỗ trống là be rescheduled (nguyên mẫu be + V3) -> bắt buộc điền một động từ khuyết thiếu (might: có thể). Loại B, D (are/were không đứng trước be nguyên mẫu) và C (have đi với been)."
      },
      {
        "q": "Confidential client spreadsheets _____ never be downloaded onto personal unencrypted flash drives.",
        "qVi": "Bảng tính bảo mật của khách hàng _____ bao giờ được tải xuống các ổ USB cá nhân không mã hóa.",
        "opts": [
          "have",
          "need to be",
          "ought",
          "must"
        ],
        "optsVi": [
          "phải (have)",
          "cần được (need to be)",
          "nên (ought)",
          "tuyệt đối phải / không được (Modal)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (must). Phía sau có never + be downloaded -> chỉ có modal verb must ghép thành must never be downloaded (tuyệt đối không được tải xuống). Loại A, C (thiếu to) và B (thừa be)."
      },
      {
        "q": "The courier company _____ have misplaced the original parcel, because the tracking log shows no scan since Monday.",
        "qVi": "Công ty chuyển phát _____ đã làm thất lạc bưu kiện gốc, vì nhật ký theo dõi không ghi nhận lượt quét nào từ thứ Hai.",
        "opts": [
          "ought",
          "must",
          "should to",
          "has"
        ],
        "optsVi": [
          "nên (ought)",
          "chắc hẳn (Modal suy đoán)",
          "nên (should + to)",
          "có (trợ ĐT HTHT số ít)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (must). Cấu trúc must have + V3 diễn tả sự suy đoán có cơ sở chắc chắn về sự việc trong quá khứ (chắc hẳn đã làm thất lạc). Loại A (ought cần to), C (sai ngữ pháp should to) và D (has không đứng trước have nguyên mẫu)."
      }
    ]
  },
  {
    "id": "tg_17",
    "order": 17,
    "level": 2,
    "unitTitle": "Chặng 2 • Bị động, Hòa hợp S–V, To-V/V-ing & Liên từ (350–550)",
    "category": "Động từ",
    "partTag": "Part 5",
    "title": "Động từ nguyên mẫu To-V trong tiếng Anh thương mại",
    "speedTip": "Mẹo 5 giây: Thấy nhóm động từ kế hoạch/quyết định (plan, decide, agree, promise, refuse, fail, attempt, afford, aim, seek) hoặc cấu trúc [encourage / ask / remind / advise / require / enable + O + _____] -> chọn ngay To-V!",
    "formula": "V + to-V  |  V + O + to-V  |  (In order) to + V (chỉ mục đích)  |  Adj + to-V (eager/eligible/unable to V)",
    "summary": "Động từ nguyên mẫu có 'to' (To-V) xuất hiện cực nhiều trong văn bản thương mại TOEIC: diễn tả mục đích hành động, đi sau động từ yêu cầu/kế hoạch và theo sau các tính từ/danh từ quen thuộc.",
    "lectureHtml": "<h2>1. Bản chất cốt lõi &amp; Phản xạ 5 giây trong phòng thi ETS</h2>\n<p>Khi một mệnh đề đã có sẵn <strong>1 Chủ ngữ và 1 Động từ chính chia thì</strong>, động từ thứ hai đứng sau nó không thể chia thì lại nữa mà phải biến đổi sang dạng phi vị ngữ — phổ biến nhất là <strong>Động từ nguyên mẫu có <code>to</code> (To-Infinitive: <code>to + V-bare</code>)</strong> hoặc <strong>Danh động từ (<code>V-ing</code>)</strong>. Trong văn phong thương mại chuẩn ETS (thông báo chính sách, thư mời hợp tác, email giao việc), <code>To-V</code> đóng ba vai trò cốt lõi: làm tân ngữ chỉ kế hoạch/mục tiêu tương lai sau động từ, diễn tả mục đích hành động (\"để làm gì\"), và bổ nghĩa cho một số tính từ/danh từ chuyên biệt.</p>\n<p>Quy tắc phản xạ 5 giây giúp bạn chốt ngay <code>To-V</code> trong Part 5: <strong>Hễ thấy trước chỗ trống là nhóm động từ kế hoạch/nỗ lực (<code>plan, decide, agree, promise, refuse</code>, <code>fail, attempt, afford, aim, seek, manage</code>) HOẶC thấy khung <code>advise / allow / ask / authorize + O</code> (cùng <code>enable / encourage / remind / require / urge + O</code>), hãy chọn ngay <code>to + V-bare</code>!</strong> Ngoài ra, nếu chỗ trống đứng ngay đầu câu trước một dấu phẩy (<code>_____ the new target, the team...</code>) hoặc mở rộng sau tính từ (<code>eligible / eager / unable + _____</code>), <code>To-V</code> chỉ mục đích hoặc nguyên nhân-hệ quả cũng là ứng cử viên số 1.</p>\n\n<h3>Phân biệt rạch ròi <code>To-V</code> Mục đích và <code>For + N / V-ing</code></h3>\n<p>Nhiều thí sinh hay dùng sai chữ <code>for</code> để diễn đạt \"để làm gì\" do thói quen dịch từ tiếng Việt. Hãy nhớ quy tắc vàng của ETS: <strong>Dùng <code>to + V</code> (hoặc trang trọng hơn là <code>in order to + V / so as to + V</code>) khi nói về MỤC ĐÍCH hành động của con người/doanh nghiệp</strong>, ví dụ <span class=\"lp-ex\">To cut utility expenses, the facility installed motion-sensor lights.</span> Chỉ dùng <code>for + Danh từ</code> khi nói về mục đích danh từ (<span class=\"lp-ex\">for further details</span>) hoặc <code>for + V-ing</code> khi nói về <strong>công dụng của một vật/máy móc</strong> (<span class=\"lp-ex\">This tool is used for tightening heavy bolts.</span>).</p>\n\n<h3>Mẹo kết hợp Nghe (Part 1–2–3): Dạng yếu của <code>to</code> trong tốc độ nói tự nhiên</h3>\n<p>Khi nghe hội thoại văn phòng, đừng chờ nghe rõ chữ <code>to</code> đọc là <span class=\"lp-ipa\">/tuː/</span> rõ ràng từng tiếng! Trong cụm <code>To-V</code>, giới từ/tiểu từ <code>to</code> thường bị đọc lướt thành âm schwa nhẹ <span class=\"lp-ipa\">/tə/</span> trước phụ âm:</p>\n<ul>\n  <li><span class=\"lp-ex\">plan to expand</span> thường nghe như <span class=\"lp-ipa\">/plæn tə ɪkˈspænd/</span>, <span class=\"lp-ex\">agree to sign</span> đọc nối mượt thành <span class=\"lp-ipa\">/əˈɡriː tə saɪn/</span>.</li>\n  <li>Các cụm quen thuộc như <span class=\"lp-ex\">need to</span> hay <span class=\"lp-ex\">want to</span> trong giao tiếp nhanh hay biến âm nhẹ thành <span class=\"lp-ipa\">/niːd tə/</span> hoặc <span class=\"lp-ipa\">/ˈwɑːnə/</span> (dù trong bài thi TOEIC vẫn giữ chuẩn phát âm rõ ràng hơn hội thoại đời thường).</li>\n</ul>\n\n<h2>2. Ma trận 4 Nhóm cấu trúc <code>To-V</code> trọng tâm trong TOEIC</h2>\n<p>Bảng ma trận dưới đây tổng hợp toàn bộ 4 vị trí vàng của <code>To-V</code> xuất hiện đều đặn trong Part 5 và Part 6:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Nhóm cấu trúc</th>\n      <th>Công thức &amp; Động từ / Từ khóa tủ</th>\n      <th>Dạng Bị động của <code>To-V</code> (nếu có)</th>\n      <th>Ví dụ công sở chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><strong>Nhóm 1: Động từ + <code>to-V</code></strong></td>\n      <td><code>agree, aim, attempt, decide, expect, fail</code>, <code>intend, manage, offer, plan, promise, refuse</code>, <code>seek, strive, afford, hesitate</code></td>\n      <td><code>V + to be + V3</code><br>(chủ ngữ muốn/chờ được...)</td>\n      <td><span class=\"lp-ex\">The contractor promised to finish the tiling by Friday.</span><br>(Nhà thầu đã hứa hoàn thành việc lát gạch trước thứ Sáu.)</td>\n    </tr>\n    <tr>\n      <td><strong>Nhóm 2: Động từ + <code>O + to-V</code></strong></td>\n      <td><code>advise, allow, ask, authorize, enable</code>, <code>encourage, expect, invite, permit</code>, <code>persuade, remind, require, urge</code></td>\n      <td><strong>Chuyển sang bị động câu chính:</strong><br><code>S + be + V3 + to-V</code></td>\n      <td><span class=\"lp-ex\">The director urged all staff to complete the survey.</span><br>(Giám đốc hối thúc toàn bộ nhân viên hoàn thành khảo sát.)</td>\n    </tr>\n    <tr>\n      <td><strong>Nhóm 3: Chỉ Mục đích</strong></td>\n      <td><code>To-V / In order to V / So as to V</code><br>(Phủ định: <code>in order not to V</code>)</td>\n      <td><code>In order to be + V3</code></td>\n      <td><span class=\"lp-ex\">In order to prevent errors, verify each account number.</span><br>(Để ngăn ngừa sai sót, hãy kiểm tra từng số tài khoản.)</td>\n    </tr>\n    <tr>\n      <td><strong>Nhóm 4: Tính từ / Danh từ + <code>to-V</code></strong></td>\n      <td><strong>Adj:</strong> <code>eligible, able, unable, pleased</code>, <code>delighted, eager, reluctant, likely, ready</code><br><strong>N:</strong> <code>ability, opportunity, decision, effort, right, attempt</code></td>\n      <td><code>Adj/N + to be + V3</code></td>\n      <td><span class=\"lp-ex\">Full-time staff are eligible to receive annual bonuses.</span><br>(Nhân viên toàn thời gian đủ điều kiện nhận thưởng hằng năm.)</td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Bẫy biến đổi Thể Bị động ở Nhóm 2 (<code>be required / expected / asked to-V</code>)</h3>\n<p>Đây là cấu trúc xuất hiện với tần suất cực cao trong nội quy công ty. Khi câu chủ động <span class=\"lp-ex\">Management requires all visitors to sign in.</span> được chuyển sang thể bị động, tân ngữ <code>all visitors</code> lên làm chủ ngữ, động từ <code>requires</code> biến thành <code>are required</code>, còn phần <strong><code>to sign in</code> vẫn giữ nguyên phía sau</strong>: <span class=\"lp-ex\">All visitors are required to sign in at the front desk.</span> Nhờ đó, hễ thấy <code>are required / are asked / are encouraged</code> hay <code>are expected / are advised / are permitted</code>, bạn chốt ngay <code>to-V</code> phía sau!</p>\n\n<h3>Phân biệt động từ có hai lối rẽ: <code>allow / permit / advise / encourage</code></h3>\n<ul>\n  <li>Nếu <strong>CÓ Tân ngữ chỉ người</strong> phía sau → dùng <strong><code>to-V</code></strong>: <span class=\"lp-ex\">Company policy permits employees to carry over five vacation days.</span></li>\n  <li>Nếu <strong>KHÔNG có Tân ngữ</strong> (đứng ngay sát động từ) → dùng <strong><code>V-ing</code></strong>: <span class=\"lp-ex\">Building rules do not permit smoking near the main entrance.</span></li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Thông báo &amp; Hợp đồng (Part 5–6–7)</h2>\n<p>Trong văn bản doanh nghiệp, <code>To-V</code> giúp truyền đạt rõ mục tiêu chiến lược, quyền lợi nhân viên và hướng dẫn thao tác nhanh:</p>\n<ul>\n  <li><strong>Trong Thư chào hàng &amp; Thông báo dịch vụ mới (Part 6–7):</strong> Doanh nghiệp dùng cấu trúc <code>enable / allow + O + to-V</code> để nêu bật giá trị mang lại cho khách hàng: <span class=\"lp-ex\">Our upgraded mobile app enables policyholders to submit medical claims in under three minutes.</span></li>\n  <li><strong>Trong Bản tin tuyển dụng &amp; Chính sách phúc lợi (Part 5–7):</strong> Các cụm <code>eligible to V</code> (đủ điều kiện làm gì), <code>willing to V</code> (sẵn lòng làm gì) và <code>an opportunity to V</code> (cơ hội làm gì) xuất hiện liên tục: <span class=\"lp-ex\">Interns who demonstrate strong analytical skills will have an opportunity to join our permanent team.</span></li>\n  <li><strong>Trong Memo nhắc nhở tuân thủ quy định (Part 5–6):</strong> Câu mở đầu bằng <code>To-V</code> chỉ mục đích đặt ngay trước mệnh đề chính tạo giọng văn trang trọng, dứt khoát: <span class=\"lp-ex\">To avoid late-payment surcharges, please settle your balance before the fifteenth of the month.</span></li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS trong Part 5</h2>\n<p>Dưới đây là 4 cái bẫy phổ biến nhất mà đề thi TOEIC hay giăng ra xung quanh <code>To-V</code>:</p>\n\n<blockquote>\n  <strong>Bẫy 1 — Bị động của Nhóm <code>V + O + to-V</code> (<code>be required / expected / invited + _____</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">All conference speakers are kindly requested _____ their presentation slides at least forty-eight hours in advance.</span>\n  (A) upload &nbsp;|&nbsp; (B) uploading &nbsp;|&nbsp; (C) to upload &nbsp;|&nbsp; (D) uploaded<br>\n  <strong>Mổ xẻ:</strong> Động từ gốc là <code>request someone to V</code>. Khi chuyển sang bị động <code>are kindly requested</code>, phần <code>to-V</code> vẫn bắt buộc phải giữ lại! Nhiều thí sinh thấy <code>requested</code> kết thúc câu bị động liền tưởng chọn (A) <code>upload</code> hoặc (B) <code>uploading</code> là sai. Đáp án chuẩn là <strong>(C) to upload</strong> (<span class=\"lp-ex\">All conference speakers are requested to upload their slides in advance.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Bẫy <code>To-V</code> chỉ mục đích đứng đầu câu đối đầu với <code>V-ing</code> và <code>V-bare</code></strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">_____ delivery times across rural counties, Northstar Courier opened three automated sorting hubs last quarter.</span>\n  (A) Shorten &nbsp;|&nbsp; (B) To shorten &nbsp;|&nbsp; (C) Shortened &nbsp;|&nbsp; (D) Shortening<br>\n  <strong>Mổ xẻ:</strong> Hãy kiểm tra quan hệ logic với vế sau: tại sao Northstar Courier mở ba trạm phân loại? <em>Để rút ngắn thời gian giao hàng!</em> Hơn nữa phía sau chỗ trống có tân ngữ <code>delivery times</code>. Loại (A) <code>V-bare</code> (không đứng đầu câu chỉ mục đích), loại (C) <code>V-ed</code> (bị động sai vì có tân ngữ), và chọn <strong>(B) To shorten</strong> thay vì (D) <code>Shortening</code> vì vế đầu nêu rõ mục đích hành động chứ không phải hành động song song (<span class=\"lp-ex\">To shorten delivery times, Northstar Courier opened three sorting hubs.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Chọn sai <code>V-ing</code> thay cho <code>to-V</code> sau nhóm Động từ kế hoạch/nỗ lực</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Despite rising shipping tariffs, the supplier strived _____ wholesale prices steady throughout the holiday season.</span>\n  (A) keep &nbsp;|&nbsp; (B) keeping &nbsp;|&nbsp; (C) to keep &nbsp;|&nbsp; (D) kept<br>\n  <strong>Mổ xẻ:</strong> Động từ <code>strive</code> (nỗ lực phấn đấu — đồng nghĩa với <code>attempt / seek / try</code>) luôn đi với <code>to-V</code>. Phía sau còn có cấu trúc Mẫu 5 <code>keep wholesale prices steady</code>. Loại (A) thiếu <code>to</code>, (B) <code>V-ing</code> và (D) <code>V-ed</code>; chọn ngay <strong>(C) to keep</strong> (<span class=\"lp-ex\">The supplier strived to keep wholesale prices steady throughout the season.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Bẫy Danh từ + <code>to-V</code> (<code>effort / decision / ability + _____</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The board's unanimous decision _____ the outdated assembly machinery was welcomed by plant supervisors.</span>\n  (A) replace &nbsp;|&nbsp; (B) replacing &nbsp;|&nbsp; (C) replaced &nbsp;|&nbsp; (D) to replace<br>\n  <strong>Mổ xẻ:</strong> Nhìn kỹ cấu trúc câu: chủ ngữ là <code>The board's unanimous decision</code>, còn động từ chính của cả câu nằm tuốt ở phía sau là <code>was welcomed</code>! Khoảng trống đứng ngay sau danh từ <code>decision</code> để giải thích \"quyết định làm gì\", nên phải dùng cụm bổ nghĩa <code>decision + to-V</code>. Đáp án đúng là <strong>(D) to replace</strong> (<span class=\"lp-ex\">The board's decision to replace the outdated machinery was welcomed.</span>).\n</blockquote>\n\n<h2>5. Bảng 12 Cụm <code>To-V</code> Thương mại Tần suất cao nhất trong TOEIC</h2>\n<p>Thuộc lòng 12 cụm dưới đây giúp bạn tăng tốc xử lý câu hỏi từ loại và cấu trúc động từ ở cả Part 5 lẫn Part 6:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Cụm <code>To-V</code> chuẩn ETS</th>\n      <th>Nghĩa thương mại</th>\n      <th>Nhóm cấu trúc</th>\n      <th>Ví dụ thực tế</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><code>be eligible to V</code></td>\n      <td>đủ điều kiện để làm gì</td>\n      <td>Adj + <code>to-V</code></td>\n      <td><span class=\"lp-ex\">Part-time staff are eligible to receive travel stipends.</span></td>\n    </tr>\n    <tr>\n      <td><code>be reluctant to V</code></td>\n      <td>ngần ngại / miễn cưỡng làm gì</td>\n      <td>Adj + <code>to-V</code></td>\n      <td><span class=\"lp-ex\">Investors were reluctant to fund unproven startups.</span></td>\n    </tr>\n    <tr>\n      <td><code>be eager to V</code></td>\n      <td>háo hức / mong muốn làm gì</td>\n      <td>Adj + <code>to-V</code></td>\n      <td><span class=\"lp-ex\">Our design studio is eager to collaborate with local artists.</span></td>\n    </tr>\n    <tr>\n      <td><code>fail to V</code></td>\n      <td>không làm được / bỏ lỡ việc gì</td>\n      <td>V + <code>to-V</code></td>\n      <td><span class=\"lp-ex\">The contractor failed to meet the safety inspection deadline.</span></td>\n    </tr>\n    <tr>\n      <td><code>manage to V</code></td>\n      <td>xoay xở thành công làm được</td>\n      <td>V + <code>to-V</code></td>\n      <td><span class=\"lp-ex\">Technicians managed to restore server access within an hour.</span></td>\n    </tr>\n    <tr>\n      <td><code>seek / strive to V</code></td>\n      <td>tìm cách / nỗ lực làm gì</td>\n      <td>V + <code>to-V</code></td>\n      <td><span class=\"lp-ex\">We continuously strive to exceed client expectations.</span></td>\n    </tr>\n    <tr>\n      <td><code>afford to V</code></td>\n      <td>đủ khả năng tài chính/thời gian làm gì</td>\n      <td>V + <code>to-V</code></td>\n      <td><span class=\"lp-ex\">Small retailers can scarcely afford to ignore online sales.</span></td>\n    </tr>\n    <tr>\n      <td><code>enable O to V</code></td>\n      <td>giúp / tạo điều kiện cho ai làm gì</td>\n      <td>V + O + <code>to-V</code></td>\n      <td><span class=\"lp-ex\">Cloud storage enables teams to share blueprints instantly.</span></td>\n    </tr>\n    <tr>\n      <td><code>authorize O to V</code></td>\n      <td>ủy quyền / cho phép ai làm gì</td>\n      <td>V + O + <code>to-V</code></td>\n      <td><span class=\"lp-ex\">Only department heads are authorized to approve overtime.</span></td>\n    </tr>\n    <tr>\n      <td><code>urge O to V</code></td>\n      <td>khẩn thiết kêu gọi / thúc giục</td>\n      <td>V + O + <code>to-V</code></td>\n      <td><span class=\"lp-ex\">Safety officers urged workers to wear protective eyewear.</span></td>\n    </tr>\n    <tr>\n      <td><code>make an effort to V</code></td>\n      <td>nỗ lực để làm gì</td>\n      <td>N + <code>to-V</code></td>\n      <td><span class=\"lp-ex\">Staff made every effort to accommodate delayed guests.</span></td>\n    </tr>\n    <tr>\n      <td><code>in order not to V</code></td>\n      <td>để không bị / để tránh làm gì</td>\n      <td>Mục đích phủ định</td>\n      <td><span class=\"lp-ex\">Back up files nightly in order not to lose critical data.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người học Việt Nam</h2>\n<p>Người Việt hay dịch trực tiếp từ \"để làm\" sang <code>for</code> hoặc quên mất chữ <code>to</code> sau các động từ yêu cầu/khuyến khích:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai phổ biến</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp cần sửa</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ For boost quarterly sales, the team lowered prices.</del></td>\n      <td><span class=\"lp-ex\">To boost quarterly sales, the team lowered prices.</span></td>\n      <td>Không dùng <code>For + V-bare</code> để chỉ mục đích; bắt buộc dùng <code>To-V</code> hoặc <code>In order to + V</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ The supervisor advised us checking the ledger again.</del></td>\n      <td><span class=\"lp-ex\">The supervisor advised us to check the ledger again.</span></td>\n      <td>Khi có tân ngữ chỉ người (<code>us</code>), nhóm <code>advise / allow / permit / encourage</code> phải đi với <code>to-V</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Visitors are required showing ID at the lobby.</del></td>\n      <td><span class=\"lp-ex\">Visitors are required to show ID at the lobby.</span></td>\n      <td>Dạng bị động của <code>require someone to V</code> là <code>be required to V</code>, không dùng <code>V-ing</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Our new director plans expanding into Europe soon.</del></td>\n      <td><span class=\"lp-ex\">Our new director plans to expand into Europe soon.</span></td>\n      <td>Nhóm động từ định hướng tương lai (<code>plan, decide, hope, agree, intend</code>) đi với <code>to-V</code>, không đi với <code>V-ing</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ We stayed late to not miss the shipping cutoff.</del></td>\n      <td><span class=\"lp-ex\">We stayed late in order not to miss the shipping cutoff.</span></td>\n      <td>Khi phủ định mục đích, luôn dùng <code>in order not to V</code> hoặc <code>so as not to V</code> (không đặt <code>not</code> giữa <code>to</code> và <code>V</code> trong văn phong chuẩn ETS).</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<p>Gặp câu hỏi trắc nghiệm có 4 lựa chọn biến thể động từ (<code>V-bare / to-V / V-ing / V-ed</code>), hãy chạy quy trình 3 bước sau:</p>\n<ol>\n  <li><strong>Bước 1 — Kiểm tra xem câu đã có Động từ chính chia thì chưa:</strong> Nếu câu chưa có động từ chính → loại ngay <code>to-V</code> và <code>V-ing</code> lẻ! Nếu đã có động từ chính → chuyển sang Bước 2.</li>\n  <li><strong>Bước 2 — Soi từ đứng NGAY TRƯỚC chỗ trống:</strong> Nếu là nhóm <code>plan/agree/manage/fail/strive</code>, nhóm <code>advise/enable/require + O</code>, bị động <code>be required/asked/expected</code>, hoặc tính từ/danh từ <code>eligible/eager/decision/effort</code> → chọn <code>to-V</code>.</li>\n  <li><strong>Bước 3 — Kiểm tra trường hợp đầu câu chỉ mục đích:</strong> Thấy <code>_____ + O, S + V...</code> mang nghĩa \"Để làm gì nhằm đạt kết quả ở vế sau\" → chọn <code>To-V</code> (chủ động) hoặc <code>To be + V3</code> (nếu mang nghĩa bị động).</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">_____ electricity consumption during peak summer hours, the factory shifted heavy molding tasks to the night shift.</span>\n  (A) Reduce &nbsp;|&nbsp; (B) Reducing &nbsp;|&nbsp; (C) To reduce &nbsp;|&nbsp; (D) Reduced<br>\n  <em>Đáp án:</em> <strong>(C) To reduce</strong> — Đầu câu trước dấu phẩy chỉ mục đích của hành động chuyển ca làm việc (\"Để giảm lượng điện tiêu thụ...\") và phía sau có tân ngữ <code>electricity consumption</code> → chọn <code>To reduce</code>. Câu chuẩn: <span class=\"lp-ex\">To reduce electricity consumption, the factory shifted heavy tasks to the night shift.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">Full-time laboratory technicians are encouraged _____ at least one external safety workshop each calendar year.</span>\n  (A) attend &nbsp;|&nbsp; (B) attending &nbsp;|&nbsp; (C) to attend &nbsp;|&nbsp; (D) attended<br>\n  <em>Đáp án:</em> <strong>(C) to attend</strong> — Cấu trúc bị động của <code>encourage someone to V</code> là <code>be encouraged to V</code>. Câu chuẩn: <span class=\"lp-ex\">Full-time laboratory technicians are encouraged to attend at least one safety workshop each year.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">The newly introduced billing software enables regional managers _____ overdue client accounts effortlessly.</span>\n  (A) track &nbsp;|&nbsp; (B) tracking &nbsp;|&nbsp; (C) tracked &nbsp;|&nbsp; (D) to track<br>\n  <em>Đáp án:</em> <strong>(D) to track</strong> — Khung cấu trúc cố định: <code>enable + O (regional managers) + to-V (to track)</code>. Câu chuẩn: <span class=\"lp-ex\">The newly introduced billing software enables regional managers to track overdue accounts.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">Because the downtown venue was fully booked, the committee hesitated _____ an alternative date without board approval.</span>\n  (A) to announce &nbsp;|&nbsp; (B) announcing &nbsp;|&nbsp; (C) announce &nbsp;|&nbsp; (D) announcement<br>\n  <em>Đáp án:</em> <strong>(A) to announce</strong> — Động từ <code>hesitate</code> (ngần ngại/do dự làm gì) đi trực tiếp với <code>to-V</code>. Câu chuẩn: <span class=\"lp-ex\">The committee hesitated to announce an alternative date without board approval.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">Ms. Lindqvist expressed her gratitude for the opportunity _____ the Southeast Asian logistics expansion.</span>\n  (A) lead &nbsp;|&nbsp; (B) leading &nbsp;|&nbsp; (C) to lead &nbsp;|&nbsp; (D) leadership<br>\n  <em>Đáp án:</em> <strong>(C) to lead</strong> — Danh từ <code>opportunity</code> kết hợp với <code>to-V</code> (<code>opportunity to lead...</code>: cơ hội dẫn dắt...) và phía sau có tân ngữ <code>the Southeast Asian logistics expansion</code>. Câu chuẩn: <span class=\"lp-ex\">Ms. Lindqvist expressed gratitude for the opportunity to lead the logistics expansion.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. Nhóm động từ thương mại đi trực tiếp với To-V",
        "bullets": [
          "V + to-V (không tân ngữ): agree, aim, attempt, decide, expect, fail, intend, manage, offer, plan, promise, refuse, seek, strive, tend, afford, hesitate.",
          "V + O + to-V (yêu cầu/khuyến khích ai làm gì): advise, allow, ask, authorize, enable, encourage, expect, invite, permit, persuade, remind, require, urge.",
          "Khi nhóm V + O + to-V chuyển sang Bị động, vẫn giữ nguyên to-V phía sau: Staff are required to wear badges / Guests are encouraged to register online."
        ]
      },
      {
        "heading": "2. To-V chỉ mục đích, sau Tính từ & sau Danh từ",
        "bullets": [
          "To-V / In order to V / So as to V đầu câu hoặc cuối câu mang nghĩa 'để làm gì' (To reduce energy costs, the plant installed LED lights).",
          "Tính từ + to-V cực hay thi: be eligible to V (đủ điều kiện), be able/unable to V, be pleased/delighted to V, be eager to V, be reluctant to V, be likely to V.",
          "Danh từ + to-V cố định: ability to V, opportunity to V, decision to V, effort to V, right to V, attempt to V."
        ]
      }
    ],
    "examples": [
      {
        "en": "<b>To minimize</b> disruption during office hours, the IT upgrade will begin at 11:00 P.M.",
        "vi": "Để giảm thiểu gián đoạn trong giờ làm việc, việc nâng cấp CNTT sẽ bắt đầu lúc 11 giờ đêm.",
        "note": "To-V đứng đầu câu trước dấu phẩy chỉ mục đích (= In order to minimize)."
      },
      {
        "en": "The updated policy enables remote associates <b>to access</b> client files securely from home.",
        "vi": "Chính sách mới cho phép nhân viên làm việc từ xa truy cập hồ sơ khách hàng an toàn tại nhà.",
        "note": "Cấu trúc cố định: enable + O (remote associates) + to-V (to access)."
      },
      {
        "en": "Full-time employees are eligible <b>to enroll</b> in the company's tuition assistance program.",
        "vi": "Nhân viên toàn thời gian đủ điều kiện đăng ký chương trình hỗ trợ học phí của công ty.",
        "note": "Tính từ eligible luôn đi với to-V (eligible to V) hoặc giới từ for + N (eligible for N)."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The supervisor reminded all technicians checking the pressure gauges before noon.",
        "right": "The supervisor reminded all technicians <b>to check</b> the pressure gauges before noon.",
        "exp": "Remind + O luôn đi với to-V (nhắc nhở ai làm gì), không đi với V-ing."
      },
      {
        "wrong": "For improve customer retention, the store launched a digital loyalty card.",
        "right": "<b>To improve</b> (hoặc <b>In order to improve</b>) customer retention, the store launched a digital loyalty card.",
        "exp": "Không dùng For + V nguyên mẫu để chỉ mục đích; phải dùng To-V (hoặc For + N / For + V-ing khi mô tả công dụng vật)."
      }
    ],
    "quiz": [
      {
        "q": "_____ the growing demand for organic snacks, Sunbelt Foods has acquired a second packaging facility.",
        "qVi": "_____ nhu cầu ngày càng tăng đối với đồ ăn nhẹ hữu cơ, Sunbelt Foods đã mua lại một cơ sở đóng gói thứ hai.",
        "opts": [
          "Meet",
          "Meeting",
          "To meet",
          "Met"
        ],
        "optsVi": [
          "Đáp ứng (V nguyên mẫu)",
          "Đang đáp ứng (V-ing)",
          "Để đáp ứng (To-V mục đích)",
          "Đã đáp ứng (V-ed)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (To meet). Đầu câu cần cụm động từ nguyên mẫu chỉ mục đích (Để đáp ứng nhu cầu ngày càng tăng...). Loại A (động từ nguyên mẫu không to đứng đầu câu sai), B (V-ing chỉ sự việc đồng thời không hợp nghĩa mục đích ở đây) và D (V-ed bị động sai vì có tân ngữ the growing demand)."
      },
      {
        "q": "The regional director encouraged every branch manager _____ innovative cost-saving measures.",
        "qVi": "Giám đốc khu vực đã khuyến khích mỗi quản lý chi nhánh _____ các biện pháp tiết kiệm chi phí sáng tạo.",
        "opts": [
          "to propose",
          "proposing",
          "propose",
          "proposed"
        ],
        "optsVi": [
          "đề xuất (To-V)",
          "việc đề xuất (V-ing)",
          "đề xuất (V nguyên mẫu)",
          "đã đề xuất (V-ed)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (to propose). Cấu trúc chuẩn ETS: encourage + O (every branch manager) + to-V. Loại C (thiếu to), B (V-ing) và D (V-ed)."
      },
      {
        "q": "After reviewing the technical specifications, the contractor agreed _____ the lobby lighting at no extra charge.",
        "qVi": "Sau khi xem xét thông số kỹ thuật, nhà thầu đã đồng ý _____ hệ thống đèn sảnh miễn phí phát sinh.",
        "opts": [
          "replacing",
          "to replace",
          "replaced",
          "replacement"
        ],
        "optsVi": [
          "thay thế (V-ing)",
          "thay thế (To-V)",
          "đã thay thế (V-ed)",
          "sự thay thế (N)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (to replace). Động từ agree luôn đi trực tiếp với to-V (agree to V: đồng ý làm gì). Loại A (V-ing), C (quá khứ) và D (danh từ)."
      },
      {
        "q": "Members who renew their annual subscriptions before Friday are eligible _____ a complimentary consultation.",
        "qVi": "Thành viên gia hạn gói đăng ký hằng năm trước thứ Sáu đủ điều kiện _____ một buổi tư vấn miễn phí.",
        "opts": [
          "receive",
          "receiving",
          "received",
          "to receive"
        ],
        "optsVi": [
          "nhận (V nguyên mẫu)",
          "đang nhận (V-ing)",
          "đã nhận (V-ed)",
          "để nhận (To-V)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (to receive). Cấu trúc cố định: be eligible to + V-bare (đủ điều kiện để làm gì). Loại A (thiếu to), B (V-ing) và C (V-ed)."
      },
      {
        "q": "The new cloud dashboard allows project leads _____ inventory levels across all stores in real time.",
        "qVi": "Bảng điều khiển đám mây mới cho phép các trưởng dự án _____ mức tồn kho tại tất cả cửa hàng theo thời gian thực.",
        "opts": [
          "to monitor",
          "monitoring",
          "monitor",
          "monitored"
        ],
        "optsVi": [
          "giám sát (To-V)",
          "việc giám sát (V-ing)",
          "giám sát (V nguyên mẫu)",
          "đã giám sát (V-ed)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (to monitor). Cấu trúc allow + O (project leads) + to-V (cho phép ai làm gì). Loại C (thiếu to), B (allow + V-ing chỉ dùng khi KHÔNG có tân ngữ người) và D (V-ed)."
      },
      {
        "q": "Despite tight deadlines, the legal team managed _____ the international licensing contract ahead of schedule.",
        "qVi": "Mặc dù hạn chót gấp rút, đội ngũ pháp chế vẫn xoay xở _____ hợp đồng cấp phép quốc tế trước tiến độ.",
        "opts": [
          "finalize",
          "finalizing",
          "to finalize",
          "finalization"
        ],
        "optsVi": [
          "hoàn tất (V nguyên mẫu)",
          "việc hoàn tất (V-ing)",
          "hoàn tất (To-V)",
          "sự hoàn tất (N)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (to finalize). Manage + to-V mang nghĩa xoay xở/thành công làm được việc khó khăn gì. Loại A (thiếu to), B (V-ing) và D (danh từ)."
      }
    ]
  },
  {
    "id": "tg_18",
    "order": 18,
    "level": 2,
    "unitTitle": "Chặng 2 • Bị động, Hòa hợp S–V, To-V/V-ing & Liên từ (350–550)",
    "category": "Động từ",
    "partTag": "Part 5",
    "title": "Danh động từ V-ing & Cụm bẫy to + V-ing",
    "speedTip": "Mẹo 5 giây: Ngay sau MỌI giới từ (by, of, in, for, without, prior to, instead of) + có tân ngữ phía sau -> chọn V-ing! Đặc biệt thuộc 5 cụm bẫy có chữ 'to' nhưng là GIỚI TỪ nên theo sau PHẢI LÀ V-ing: look forward to, be dedicated/committed to, object to, be accustomed/used to, contribute to.",
    "formula": "Prep + V-ing + O  |  V(avoid/consider/postpone/recommend/suggest/finish) + V-ing  |  look forward to / committed to + V-ing",
    "summary": "Bẫy V-ing vs Danh từ và bẫy 'giới từ to + V-ing' là món tủ của ra đề ETS. Nắm chắc sự khác biệt giữa V-ing (giữ tân ngữ phía sau) với Danh từ thuần (không kéo tân ngữ trực tiếp) và bộ động từ bắt buộc theo sau bởi V-ing.",
    "lectureHtml": "<h2>1. Bản chất cốt lõi &amp; Phản xạ 5 giây trong phòng thi ETS</h2>\n<p>Song song với <code>To-V</code>, <strong>Danh động từ (Gerund: <code>V-ing</code>)</strong> là một trong những điểm ngữ pháp có mật độ xuất hiện cao nhất trong Part 5 và Part 6, đồng thời là nơi người ra đề ETS cài rất nhiều \"bẫy thị giác\". Về bản chất, <code>V-ing</code> là dạng động từ mang chức năng như một <strong>Danh từ chỉ hành động</strong>: nó có thể làm chủ ngữ, làm tân ngữ sau một nhóm động từ nhất định, và đặc biệt là <strong>đứng ngay sau mọi Giới từ</strong>.</p>\n<p>Bạn chỉ cần ghi nhớ <strong>3 phản xạ 5 giây</strong> sau đây để đánh bại gần như toàn bộ câu hỏi <code>V-ing</code> trong đề thi TOEIC:</p>\n<ul>\n  <li><strong>Phản xạ 1 (Sau giới từ + có Tân ngữ):</strong> Hễ thấy trước chỗ trống là Giới từ (<code>by, of, in, for, from, without</code>, <code>before, after, upon, instead of, prior to</code>) và <strong>SAU chỗ trống CÓ cụm danh từ làm tân ngữ</strong> → chọn ngay <strong><code>V-ing</code></strong>, tuyệt đối loại Danh từ thường (vì danh từ thường không thể kéo trực tiếp tân ngữ phía sau mà thiếu giới từ <code>of</code>)!</li>\n  <li><strong>Phản xạ 2 (Bộ động từ \"cứng\" + V-ing):</strong> Gặp 12 động từ thương mại kinh điển như <code>avoid, consider, delay, postpone, discontinue</code>, <code>enjoy, finish, keep, mind, recommend, suggest, involve</code> → chọn ngay <code>V-ing</code>.</li>\n  <li><strong>Phản xạ 3 (Cụm bẫy có chữ <code>to</code> nhưng là GIỚI TỪ):</strong> Không phải hễ thấy chữ <code>to</code> là chọn <code>V-bare</code>! Khi gặp <code>look forward to, be dedicated/committed to</code>, <code>object to, be accustomed/used to</code>, <code>contribute to, prior to, in addition to</code> → phải chọn <strong><code>V-ing</code></strong>!</li>\n</ul>\n\n<h3>Mẹo kết hợp Nghe &amp; Đọc: Phát âm đuôi <code>-ing</code> và Trọng âm cụm bẫy</h3>\n<p>Trong bài nghe Part 2–3, đuôi <code>-ing</code> chuẩn giọng Mỹ đọc bằng âm mũi ngạc mềm <span class=\"lp-ipa\">/ɪŋ/</span> (chứ không nuốt hẳn âm mũi), đặc biệt rõ ở các từ khóa chỉ hành động đang hoàn thành hoặc gợi ý:</p>\n<ul>\n  <li><span class=\"lp-ex\">postponing</span> (<span class=\"lp-ipa\">/poʊstˈpoʊnɪŋ/</span>), <span class=\"lp-ex\">considering</span> (<span class=\"lp-ipa\">/kənˈsɪdərɪŋ/</span>), <span class=\"lp-ex\">recommending</span> (<span class=\"lp-ipa\">/ˌrekəˈmendɪŋ/</span>).</li>\n  <li>Chú ý phân biệt khi nghe giữa <code>looking forward to</code> (<span class=\"lp-ipa\">/ˈlʊkɪŋ ˈfɔːrwərd tə/</span>) — dù chữ <code>to</code> đọc lướt nhẹ nhưng từ đi liền sau đó vẫn có đuôi <span class=\"lp-ipa\">/ɪŋ/</span> như <span class=\"lp-ex\">meeting</span> hay <span class=\"lp-ex\">working</span>.</li>\n</ul>\n\n<h2>2. Ma trận phân loại Động từ đi với <code>V-ing</code> &amp; Cụm bẫy <code>to + V-ing</code></h2>\n<p>Hãy đối chiếu thật kỹ bảng ma trận 4 nhóm dưới đây để không bao giờ chọn nhầm giữa <code>V-ing</code>, <code>to-V</code> và Danh từ thuần:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Nhóm cấu trúc</th>\n      <th>Danh sách từ khóa chuẩn ETS</th>\n      <th>Quy tắc theo sau</th>\n      <th>Ví dụ công sở chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><strong>Nhóm 1: Động từ + <code>V-ing</code></strong></td>\n      <td><code>avoid, consider, delay, postpone, discontinue</code>, <code>enjoy, finish, keep, mind, recommend</code>, <code>suggest, involve, appreciate, anticipate</code></td>\n      <td><code>V + V-ing</code><br>(Phủ định: <code>V + not + V-ing</code>)</td>\n      <td><span class=\"lp-ex\">Management is considering outsourcing night-shift logistics.</span><br>(Ban giám đốc đang cân nhắc thuê ngoài khâu hậu cần ca đêm.)</td>\n    </tr>\n    <tr>\n      <td><strong>Nhóm 2: Cụm <code>to</code> là GIỚI TỪ</strong></td>\n      <td><code>look forward to, be dedicated/committed to</code>, <code>be devoted to, object to, be accustomed to</code>, <code>contribute to, prior to, in addition to, with a view to</code></td>\n      <td><code>Cụm to + V-ing / N</code><br>(<strong>Cấm</strong> dùng <code>V-bare</code>)</td>\n      <td><span class=\"lp-ex\">Our company is committed to reducing plastic packaging.</span><br>(Công ty chúng tôi cam kết giảm thiểu bao bì nhựa.)</td>\n    </tr>\n    <tr>\n      <td><strong>Nhóm 3: Cụm đặc biệt + <code>V-ing</code></strong></td>\n      <td><code>have difficulty / trouble (in) V-ing</code>, <code>spend time / money V-ing</code>, <code>be worth V-ing</code>, <code>be busy V-ing</code></td>\n      <td><code>Cụm + V-ing</code><br>(Dù không thấy giới từ hiện ra)</td>\n      <td><span class=\"lp-ex\">Auditors spent three days reconciling the overseas accounts.</span><br>(Kiểm toán viên đã dành ba ngày đối chiếu các tài khoản nước ngoài.)</td>\n    </tr>\n    <tr>\n      <td><strong>Nhóm 4: Cặp 2 nghĩa (<code>to-V</code> vs <code>V-ing</code>)</strong></td>\n      <td><code>remember / forget / regret</code><br><code>stop / try</code></td>\n      <td><code>+ to-V</code> (sắp/phải làm)<br><code>+ V-ing</code> (đã làm / ngừng hẳn / thử)</td>\n      <td><span class=\"lp-ex\">We regret to inform you of the delay.</span> vs <span class=\"lp-ex\">I regret signing too early.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Vũ khí tối thượng của ETS: Phân biệt <code>Prep + V-ing + O</code> với <code>Prep + Noun + Prep</code></h3>\n<p>Đây là câu hỏi phân loại điểm 450–600 cực hay gặp trong Part 5: 4 đáp án có cả Danh động từ (<code>updating</code>) lẫn Danh từ thuần (<code>update</code>) đứng ngay sau một giới từ như <code>by / for / in / before / without</code>. Bí quyết giải quyết chỉ mất 2 giây:</p>\n<ul>\n  <li><strong>Trường hợp A — Có Tân ngữ trực tiếp ngay sau chỗ trống:</strong> Ví dụ <span class=\"lp-ex\">The firm cut heating bills by installing smart thermostats.</span> Sau chỗ trống là cụm danh từ <code>smart thermostats</code> đứng trơ trọi (không có chữ <code>of</code> ở giữa). Danh từ thuần <code>installation</code> không thể kéo trực tiếp tân ngữ nên <strong>bắt buộc chọn <code>V-ing</code> (<code>installing</code>)</strong>!</li>\n  <li><strong>Trường hợp B — Sau chỗ trống là giới từ <code>of</code> hoặc kết thúc cụm:</strong> Ví dụ <span class=\"lp-ex\">The firm cut heating bills through the installation of smart thermostats.</span> Khi thấy có mạo từ <code>the / a</code> ở trước và chữ <code>of</code> ở sau, lúc đó mới chọn <strong>Danh từ thuần (<code>installation</code>)</strong>!</li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Thông báo &amp; Hợp đồng (Part 5–6–7)</h2>\n<p>Hiểu cấu trúc <code>V-ing</code> giúp bạn nhận diện nhanh giọng văn chuyên nghiệp trong các loại thư tín công sở của TOEIC:</p>\n<ul>\n  <li><strong>Trong Email kết thúc thư &amp; Giao dịch khách hàng (Part 6–7):</strong> Câu chốt thư chuẩn mực gần như luôn chứa cụm <code>look forward to + V-ing</code> hoặc <code>appreciate + V-ing</code>: <span class=\"lp-ex\">We look forward to welcoming your delegation to our Frankfurt facility next Tuesday.</span> hoặc <span class=\"lp-ex\">We appreciate your taking time to complete our service questionnaire.</span></li>\n  <li><strong>Trong Thông báo thay đổi quy trình &amp; Hướng dẫn (Part 5–6):</strong> Tác giả hay dùng <code>by + V-ing</code> để chỉ phương thức thực hiện và <code>before / prior to + V-ing</code> để nhắc nhở thứ tự thao tác: <span class=\"lp-ex\">Prior to submitting an expense claim, please scan every receipt.</span></li>\n  <li><strong>Trong Biên bản họp &amp; Đề xuất dự án (Part 7):</strong> Các động từ như <code>recommend / suggest / consider / postpone + V-ing</code> giúp bạn tóm tắt ngay đề xuất hoặc quyết định hoãn kế hoạch trong câu hỏi mục đích Part 7.</li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS trong Part 5</h2>\n<p>Hãy xem kỹ 4 chiếc bẫy phổ biến nhất mà đề thi ETS thường dùng để thử phản xạ <code>V-ing</code> của thí sinh:</p>\n\n<blockquote>\n  <strong>Bẫy 1 — Thấy chữ <code>to</code> liền chọn động từ nguyên mẫu (Bẫy <code>dedicated / committed / object + to</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Our engineering division is strongly committed to _____ energy-efficient cooling systems for commercial buildings.</span>\n  (A) design &nbsp;|&nbsp; (B) designing &nbsp;|&nbsp; (C) designed &nbsp;|&nbsp; (D) designation<br>\n  <strong>Mổ xẻ:</strong> Chữ <code>to</code> ở đây không phải <code>to-V</code> mà là <strong>giới từ</strong> thuộc cụm cố định <code>be committed to</code> (cam kết với việc gì). Ngoài ra, ngay sau chỗ trống có tân ngữ <code>energy-efficient cooling systems</code> nên loại luôn danh từ (D). Đáp án đúng là <strong>(B) designing</strong> (<span class=\"lp-ex\">Our engineering division is committed to designing energy-efficient cooling systems.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Chọn nhầm Danh từ thuần thay cho <code>V-ing</code> khi phía sau có Tân ngữ trực tiếp</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Warehouse supervisors prevented shipping bottlenecks by _____ barcode scanners at every loading bay.</span>\n  (A) installation &nbsp;|&nbsp; (B) install &nbsp;|&nbsp; (C) installing &nbsp;|&nbsp; (D) installed<br>\n  <strong>Mổ xẻ:</strong> Phía trước có giới từ <code>by</code> nên nhiều thí sinh thấy (A) <code>installation</code> (Danh từ) liền khoanh ngay theo phản xạ \"sau giới từ chọn danh từ\". Nhưng hãy nhìn ngay sau chỗ trống: <code>barcode scanners</code> là tân ngữ trực tiếp (không có giới từ <code>of</code>)! Danh từ <code>installation</code> không giữ được tân ngữ, bắt buộc dùng danh động từ <strong>(C) installing</strong> (<span class=\"lp-ex\">Warehouse supervisors prevented bottlenecks by installing barcode scanners.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Dùng nhầm <code>to-V</code> sau nhóm Động từ bắt buộc đi với <code>V-ing</code></strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Several regional distributors suggested _____ the product launch until after the annual trade fair.</span>\n  (A) delay &nbsp;|&nbsp; (B) to delay &nbsp;|&nbsp; (C) delaying &nbsp;|&nbsp; (D) delayed<br>\n  <strong>Mổ xẻ:</strong> Động từ <code>suggest</code> (đề xuất), giống như <code>recommend / consider / postpone / avoid</code>, không bao giờ đi trực tiếp với <code>to-V</code> (chỉ đi với <code>V-ing</code> hoặc mệnh đề <code>that</code>). Loại (A), (B), (D); chọn ngay <strong>(C) delaying</strong> (<span class=\"lp-ex\">Several regional distributors suggested delaying the product launch.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Bẫy cấu trúc <code>have difficulty / spend time + V-ing</code> (Ẩn giới từ <code>in</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">New receptionists often have difficulty _____ complex multi-line telephone transfers during their first week.</span>\n  (A) handle &nbsp;|&nbsp; (B) to handle &nbsp;|&nbsp; (C) handling &nbsp;|&nbsp; (D) handled<br>\n  <strong>Mổ xẻ:</strong> Cụm cố định là <code>have difficulty / trouble (in) + V-ing</code> (gặp khó khăn khi làm gì). Vì giới từ <code>in</code> thường bị lược bỏ trong văn phong Mỹ, thí sinh dễ chọn nhầm (B) <code>to handle</code>! Đáp án chuẩn là <strong>(C) handling</strong> (<span class=\"lp-ex\">New receptionists often have difficulty handling multi-line telephone transfers.</span>).\n</blockquote>\n\n<h2>5. Bảng 12 Cụm <code>V-ing</code> &amp; Giới từ <code>to + V-ing</code> Tần suất cao nhất</h2>\n<p>Ghi nhớ bảng 12 cụm vàng này giúp bạn xử lý gọn cả câu hỏi động từ lẫn câu hỏi ngữ nghĩa trong Part 5–6:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Cụm chuẩn ETS</th>\n      <th>Nghĩa công sở</th>\n      <th>Loại bẫy hay gài</th>\n      <th>Ví dụ thực tế</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><code>look forward to V-ing</code></td>\n      <td>mong đợi được làm gì</td>\n      <td><code>to</code> là giới từ (cấm <code>V-bare</code>)</td>\n      <td><span class=\"lp-ex\">We look forward to reviewing your updated portfolio.</span></td>\n    </tr>\n    <tr>\n      <td><code>be dedicated / committed to V-ing</code></td>\n      <td>tận tâm / cam kết làm gì</td>\n      <td><code>to</code> là giới từ</td>\n      <td><span class=\"lp-ex\">The clinic is dedicated to providing affordable care.</span></td>\n    </tr>\n    <tr>\n      <td><code>object to V-ing</code></td>\n      <td>phản đối việc làm gì</td>\n      <td><code>to</code> là giới từ</td>\n      <td><span class=\"lp-ex\">Local merchants objected to widening the highway ramp.</span></td>\n    </tr>\n    <tr>\n      <td><code>be accustomed / used to V-ing</code></td>\n      <td>quen với việc làm gì</td>\n      <td>Khác <code>used to + V-bare</code> (đã từng)</td>\n      <td><span class=\"lp-ex\">Our auditors are accustomed to working under tight deadlines.</span></td>\n    </tr>\n    <tr>\n      <td><code>contribute to V-ing</code></td>\n      <td>góp phần vào việc gì</td>\n      <td><code>to</code> là giới từ</td>\n      <td><span class=\"lp-ex\">Automated alerts contributed to reducing late deliveries.</span></td>\n    </tr>\n    <tr>\n      <td><code>prior to V-ing</code></td>\n      <td>trước khi làm gì</td>\n      <td><code>to</code> là giới từ (= <code>before</code>)</td>\n      <td><span class=\"lp-ex\">Prior to boarding the shuttle, verify your seat tag.</span></td>\n    </tr>\n    <tr>\n      <td><code>in addition to V-ing</code></td>\n      <td>ngoài việc làm gì ra</td>\n      <td><code>to</code> là giới từ</td>\n      <td><span class=\"lp-ex\">In addition to lowering fees, the bank waived overdraft fines.</span></td>\n    </tr>\n    <tr>\n      <td><code>avoid / prevent V-ing</code></td>\n      <td>tránh làm gì</td>\n      <td>Cấm dùng <code>to-V</code></td>\n      <td><span class=\"lp-ex\">Double-check figures to avoid making billing errors.</span></td>\n    </tr>\n    <tr>\n      <td><code>consider / postpone V-ing</code></td>\n      <td>cân nhắc / trì hoãn làm gì</td>\n      <td>Cấm dùng <code>to-V</code></td>\n      <td><span class=\"lp-ex\">The board postponed relocating the regional call center.</span></td>\n    </tr>\n    <tr>\n      <td><code>discontinue V-ing</code></td>\n      <td>ngừng hẳn việc làm gì</td>\n      <td>Từ vựng thương mại hay thi</td>\n      <td><span class=\"lp-ex\">The publisher discontinued printing physical directories.</span></td>\n    </tr>\n    <tr>\n      <td><code>be worth V-ing</code></td>\n      <td>đáng để làm gì</td>\n      <td>Cấm dùng <code>to-V</code></td>\n      <td><span class=\"lp-ex\">The upgraded filtering system is well worth purchasing.</span></td>\n    </tr>\n    <tr>\n      <td><code>have trouble V-ing</code></td>\n      <td>gặp trục trặc khi làm gì</td>\n      <td>Ẩn giới từ <code>in</code></td>\n      <td><span class=\"lp-ex\">Customers had trouble accessing the payment gateway.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người học Việt Nam</h2>\n<p>Dưới đây là 5 lỗi phổ biến nhất khi người học Việt Nam sử dụng Danh động từ và cụm giới từ có <code>to</code>:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai phổ biến</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp cần sửa</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ I look forward to hear from your team soon.</del></td>\n      <td><span class=\"lp-ex\">I look forward to hearing from your team soon.</span></td>\n      <td><code>to</code> trong <code>look forward to</code> là giới từ, luôn bắt buộc dùng <code>V-ing</code> (<code>hearing</code>).</td>\n    </tr>\n    <tr>\n      <td><del>❌ The manager suggested to extend the deadline.</del></td>\n      <td><span class=\"lp-ex\">The manager suggested extending the deadline.</span></td>\n      <td>Động từ <code>suggest</code> không đi với <code>to-V</code>; phải dùng <code>suggest + V-ing</code> (hoặc <code>suggest that S + V</code>).</td>\n    </tr>\n    <tr>\n      <td><del>❌ Staff saved time by automation the invoices.</del></td>\n      <td><span class=\"lp-ex\">Staff saved time by automating the invoices.</span></td>\n      <td>Danh từ <code>automation</code> không kéo được tân ngữ trực tiếp <code>the invoices</code>; phải dùng <code>V-ing</code> (<code>automating</code>).</td>\n    </tr>\n    <tr>\n      <td><del>❌ We are used to work overnight shifts.</del></td>\n      <td><span class=\"lp-ex\">We are used to working overnight shifts.</span></td>\n      <td>Khi có <code>be / get</code> đứng trước (<code>be used to</code> = quen với), theo sau phải là <code>V-ing</code> (khác <code>used to + V-bare</code>: đã từng).</td>\n    </tr>\n    <tr>\n      <td><del>❌ Thank you for your help me organize the booth.</del></td>\n      <td><span class=\"lp-ex\">Thank you for helping me organize the booth.</span></td>\n      <td>Sau <code>for</code> có tân ngữ <code>me</code> nên không dùng danh từ <code>help</code> kèm sở hữu <code>your</code> như vậy; dùng <code>for helping me</code>.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<p>Mỗi khi gặp câu hỏi Part 5 có lựa chọn <code>V-ing</code> xen lẫn <code>V-bare</code>, <code>to-V</code> và Danh từ, hãy đi qua đúng 3 bước:</p>\n<ol>\n  <li><strong>Bước 1 — Soi từ đứng NGAY TRƯỚC chỗ trống:</strong> Có phải Giới từ (<code>by, for, in, without, prior to...</code>), cụm bẫy <code>to</code> (<code>look forward to, committed to, object to...</code>), hay nhóm Động từ/Cụm <code>V-ing</code> (<code>consider, postpone, avoid, recommend</code>, <code>have difficulty, be worth</code>) không?</li>\n  <li><strong>Bước 2 — Soi NGAY SAU chỗ trống (khi phân vân giữa <code>V-ing</code> và Danh từ thuần):</strong> Nếu sau chỗ trống có Cụm danh từ làm tân ngữ trực tiếp (không có giới từ nối như <code>of</code>) → chốt ngay <strong><code>V-ing</code></strong>; nếu trước có <code>a/the</code> và sau có <code>of</code> hoặc dấu câu → chọn Danh từ thuần.</li>\n  <li><strong>Bước 3 — Kiểm tra lại nghĩa Chủ động hay Bị động:</strong> Trong hầu hết trường hợp thông thường là chủ động <code>V-ing</code>; chỉ dùng <code>being + V3</code> nếu bản thân chủ ngữ chịu tác động (ví dụ: <span class=\"lp-ex\">avoid being penalized</span>).</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">Our research team is devoted to _____ sustainable packaging materials that decompose within ninety days.</span>\n  (A) develop &nbsp;|&nbsp; (B) developing &nbsp;|&nbsp; (C) developed &nbsp;|&nbsp; (D) development<br>\n  <em>Đáp án:</em> <strong>(B) developing</strong> — Cụm <code>be devoted to + V-ing</code> (tận tụy với việc gì) vì <code>to</code> là giới từ, và ngay sau chỗ trống có tân ngữ trực tiếp <code>sustainable packaging materials</code> nên loại danh từ (D). Câu chuẩn: <span class=\"lp-ex\">Our research team is devoted to developing sustainable packaging materials.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">To prevent security breaches, employees must avoid _____ corporate passwords on shared browser profiles.</span>\n  (A) save &nbsp;|&nbsp; (B) to save &nbsp;|&nbsp; (C) saving &nbsp;|&nbsp; (D) saved<br>\n  <em>Đáp án:</em> <strong>(C) saving</strong> — Động từ <code>avoid</code> bắt buộc đi với danh động từ <code>V-ing</code>. Câu chuẩn: <span class=\"lp-ex\">Employees must avoid saving corporate passwords on shared browser profiles.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">The maintenance crew improved air circulation across the third floor by _____ the central ventilation ducts.</span>\n  (A) cleaning &nbsp;|&nbsp; (B) clean &nbsp;|&nbsp; (C) cleanliness &nbsp;|&nbsp; (D) cleanly<br>\n  <em>Đáp án:</em> <strong>(A) cleaning</strong> — Sau giới từ <code>by</code> và trước tân ngữ trực tiếp <code>the central ventilation ducts</code> cần danh động từ <code>V-ing</code>. Câu chuẩn: <span class=\"lp-ex\">The maintenance crew improved air circulation by cleaning the central ventilation ducts.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">Prior to _____ the finalized lease agreement, please have our legal advisor verify the utility clauses.</span>\n  (A) sign &nbsp;|&nbsp; (B) signed &nbsp;|&nbsp; (C) signature &nbsp;|&nbsp; (D) signing<br>\n  <em>Đáp án:</em> <strong>(D) signing</strong> — <code>Prior to</code> là giới từ ghép (= <code>before</code>), và sau chỗ trống có tân ngữ <code>the finalized lease agreement</code> → chọn <code>signing</code>. Câu chuẩn: <span class=\"lp-ex\">Prior to signing the finalized lease agreement, consult our legal advisor.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">The regional airline discontinued _____ complimentary hot meals on domestic flights lasting under two hours.</span>\n  (A) serve &nbsp;|&nbsp; (B) to serve &nbsp;|&nbsp; (C) serving &nbsp;|&nbsp; (D) service<br>\n  <em>Đáp án:</em> <strong>(C) serving</strong> — Động từ <code>discontinue</code> (ngừng hẳn) luôn đi với <code>V-ing</code> và phía sau có tân ngữ <code>complimentary hot meals</code>. Câu chuẩn: <span class=\"lp-ex\">The regional airline discontinued serving complimentary hot meals on short flights.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. Nhóm động từ thương mại BẮT BUỘC đi với V-ing",
        "bullets": [
          "Bộ 12 động từ vàng TOEIC + V-ing: avoid, consider, delay, postpone, discontinue, enjoy, finish, keep, mind, recommend, suggest, involve.",
          "Ví dụ: The committee is considering relocating the headquarters (KHÔNG viết considering to relocate).",
          "Lưu ý cặp đặc biệt: remember/forget + to-V (nhớ/quên PHẢI làm) vs + V-ing (nhớ/quên ĐÃ làm); stop + to-V (dừng lại ĐỂ làm) vs + V-ing (ngừng hẳn việc đang làm)."
        ]
      },
      {
        "heading": "2. Cụm bẫy 'to + V-ing' & Mẹo phân biệt V-ing vs Danh từ sau Giới từ",
        "bullets": [
          "Các cụm 'to' là GIỚI TỪ nên đi với V-ing / N: look forward to, be dedicated to, be committed to, be devoted to, object to, be accustomed/used to, contribute to, prior to, in addition to, with a view to.",
          "Cụm đặc biệt + V-ing: have difficulty/trouble (in) + V-ing, spend time/money + V-ing, be worth + V-ing, be busy + V-ing.",
          "MẸO SO SÁNH [Prep + V-ing + O] vs [Prep + N + Prep]: Nếu SAU chỗ trống có tân ngữ trực tiếp (by _____ the costs) -> chọn V-ing (reducing), KHÔNG chọn danh từ (reduction) vì danh từ không kéo tân ngữ trực tiếp!"
        ]
      }
    ],
    "examples": [
      {
        "en": "We look forward to <b>welcoming</b> all regional partners to our annual summit in Osaka.",
        "vi": "Chúng tôi mong chờ được chào đón tất cả đối tác khu vực đến hội nghị thường niên tại Osaka.",
        "note": "To trong look forward to là giới từ -> bắt buộc theo sau bằng V-ing (welcoming), không dùng welcome."
      },
      {
        "en": "The board is seriously considering <b>expanding</b> its delivery network into neighboring provinces.",
        "vi": "Hội đồng quản trị đang cân nhắc nghiêm túc việc mở rộng mạng lưới giao hàng sang các tỉnh lân cận.",
        "note": "Consider luôn đi với danh động từ V-ing (expanding)."
      },
      {
        "en": "The plant lowered operating expenses by <b>upgrading</b> its outdated ventilation equipment.",
        "vi": "Nhà máy đã giảm chi phí vận hành bằng cách nâng cấp hệ thống thông gió cũ kỹ.",
        "note": "Sau giới từ by và trước tân ngữ trực tiếp its outdated ventilation equipment -> phải chọn V-ing (upgrading), không chọn danh từ upgrade."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Our firm is committed to deliver eco-friendly packaging solutions.",
        "right": "Our firm is committed to <b>delivering</b> eco-friendly packaging solutions.",
        "exp": "Be committed to + V-ing (cam kết làm gì) vì to ở đây là giới từ."
      },
      {
        "wrong": "The contractor recommended to postpone the roof inspection until Friday.",
        "right": "The contractor recommended <b>postponing</b> the roof inspection until Friday.",
        "exp": "Recommend + V-ing (khi không có tân ngữ người hoặc mệnh đề that), không dùng recommend + to-V."
      }
    ],
    "quiz": [
      {
        "q": "The hospitality group is dedicated to _____ personalized travel experiences for corporate clients.",
        "qVi": "Tập đoàn khách sạn tận tâm với việc _____ trải nghiệm du lịch cá nhân hóa cho khách hàng doanh nghiệp.",
        "opts": [
          "provide",
          "providing",
          "provided",
          "provision"
        ],
        "optsVi": [
          "cung cấp (V nguyên mẫu)",
          "cung cấp (V-ing)",
          "đã cung cấp (V-ed)",
          "sự cung cấp (N)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (providing). Cụm bẫy kinh điển: be dedicated to + V-ing (tận tâm làm gì), hơn nữa sau chỗ trống có tân ngữ trực tiếp personalized travel experiences nên phải dùng V-ing chứ không dùng danh từ D (provision). Loại A (V-bare) và C (V-ed)."
      },
      {
        "q": "Due to supply shortages, the manufacturer decided to postpone _____ the new smartwatch until October.",
        "qVi": "Do thiếu hụt nguồn cung, nhà sản xuất quyết định trì hoãn _____ mẫu đồng hồ thông minh mới đến tháng Mười.",
        "opts": [
          "release",
          "to release",
          "released",
          "releasing"
        ],
        "optsVi": [
          "phát hành (V nguyên mẫu)",
          "để phát hành (To-V)",
          "đã phát hành (V-ed)",
          "việc phát hành (V-ing)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (releasing). Động từ postpone (trì hoãn) bắt buộc đi với danh động từ V-ing (postpone releasing). Loại A (nguyên mẫu), B (to-V) và C (V-ed)."
      },
      {
        "q": "The accounting team improved quarterly accuracy by _____ all vendor invoices digitally.",
        "qVi": "Nhóm kế toán đã cải thiện độ chính xác hằng quý bằng cách _____ toàn bộ hóa đơn nhà cung cấp dạng số hóa.",
        "opts": [
          "archiving",
          "archive",
          "archives",
          "archival"
        ],
        "optsVi": [
          "lưu trữ (V-ing)",
          "lưu trữ (V nguyên mẫu / N)",
          "các kho lưu trữ (N số nhiều)",
          "thuộc lưu trữ (Adj)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (archiving). Sau giới từ by và trước tân ngữ trực tiếp all vendor invoices cần danh động từ V-ing (archiving) để giữ được tân ngữ. Loại B (động từ nguyên mẫu), C (danh từ số nhiều) và D (tính từ)."
      },
      {
        "q": "Ms. Al-Mansoor looks forward to _____ with your engineering staff on the upcoming bridge project.",
        "qVi": "Cô Al-Mansoor rất mong được _____ với đội ngũ kỹ sư của bạn trong dự án cầu sắp tới.",
        "opts": [
          "collaborate",
          "collaborated",
          "collaborating",
          "collaboration"
        ],
        "optsVi": [
          "hợp tác (V nguyên mẫu)",
          "đã hợp tác (V-ed)",
          "hợp tác (V-ing)",
          "sự hợp tác (N)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (collaborating). Cụm cố định look forward to + V-ing (mong đợi làm việc cùng ai). Loại A (bẫy V-bare sau to), B (V-ed) và D (collaboration đi với with vẫn kém tự nhiên bằng V-ing chỉ hành động sắp hợp tác cùng đội kỹ sư trong ngữ cảnh ETS)."
      },
      {
        "q": "Several neighborhood residents objected to _____ a twenty-four-hour freight terminal near the park.",
        "qVi": "Một số cư dân trong khu vực đã phản đối việc _____ một trạm trung chuyển hàng hóa hoạt động 24 giờ gần công viên.",
        "opts": [
          "build",
          "building",
          "to build",
          "built"
        ],
        "optsVi": [
          "xây dựng (V nguyên mẫu)",
          "xây dựng (V-ing)",
          "để xây dựng (To-V)",
          "đã xây dựng (V-ed)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (building). Cụm bẫy object to + V-ing (phản đối việc làm gì) vì to là giới từ. Loại A, C, D vì sai dạng động từ sau giới từ to."
      },
      {
        "q": "To avoid _____ duplicate payments, please verify each purchase order number before authorizing the wire transfer.",
        "qVi": "Để tránh _____ thanh toán trùng lặp, vui lòng kiểm tra lại từng mã đơn mua hàng trước khi duyệt lệnh chuyển khoản.",
        "opts": [
          "issue",
          "to issue",
          "issued",
          "issuing"
        ],
        "optsVi": [
          "phát hành / xuất (V nguyên mẫu)",
          "để phát hành (To-V)",
          "đã phát hành (V-ed)",
          "việc phát hành (V-ing)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (issuing). Động từ avoid (tránh) luôn đi trực tiếp với V-ing (avoid issuing). Loại A (nguyên mẫu), B (to-V) và C (V-ed)."
      }
    ]
  },
  {
    "id": "tg_19",
    "order": 19,
    "level": 2,
    "unitTitle": "Chặng 2 • Bị động, Hòa hợp S–V, To-V/V-ing & Liên từ (350–550)",
    "category": "Từ loại",
    "partTag": "Part 5",
    "title": "Phân từ tính từ: V-ing (chủ động) vs V-ed (bị động)",
    "speedTip": "Mẹo 5 giây: Xét danh từ được bổ nghĩa! Nếu danh từ TỰ GÂY RA cảm xúc / hành động chủ động -> chọn V-ing (a growing market, an encouraging report). Nếu danh từ BỊ TÁC ĐỘNG / CẢM NHẬN cảm xúc -> chọn V-ed (a revised schedule, satisfied customers).",
    "formula": "V-ing (gây ra / đang diễn ra / chủ động) + N  |  V-ed (bị tác động / đã hoàn tất / cảm xúc của người) + N",
    "summary": "Phân từ tính từ (V-ing vs V-ed) xuất hiện đều đặn 2–3 câu mỗi đề TOEIC Part 5. Chỉ cần phân biệt đúng mối quan hệ chủ động/bị động giữa phân từ và danh từ đi kèm — kèm một số cặp cực hay thi — là bạn chốt điểm dễ dàng.",
    "lectureHtml": "<h2>1. Bản chất cốt lõi &amp; Phản xạ 5 giây trong phòng thi ETS</h2>\n<p>Phân từ tính từ (Participle Adjectives) — tức cặp lựa chọn giữa đuôi <strong><code>-ing</code> (Hiện tại phân từ)</strong> và đuôi <strong><code>-ed / V3</code> (Quá khứ phân từ)</strong> — xuất hiện đều đặn từ <strong>2 đến 3 câu trong mỗi đề thi TOEIC Part 5</strong>. Đây là dạng câu hỏi dễ ghi điểm tuyệt đối nếu bạn nắm đúng bản chất: thay vì nhớ máy móc \"người dùng <code>-ed</code>, vật dùng <code>-ing</code>\" (quy tắc nửa vời rất dễ sập bẫy với cụm như <em>qualified applicants</em> hay <em>demanding boss</em>), bạn phải xét <strong>mối quan hệ Chủ động hay Bị động</strong> giữa phân từ và danh từ mà nó bổ nghĩa!</p>\n<p>Quy tắc phản xạ 5 giây chuẩn ETS gồm đúng 2 vế:</p>\n<ul>\n  <li><strong>Chọn <code>V-ing</code> (Nghĩa Chủ động / Đang diễn ra / Gây ra cảm xúc):</strong> Khi danh từ đi kèm là đối tượng <strong>TỰ thực hiện hành động đó</strong> (ví dụ <span class=\"lp-ex\">rising costs</span>: chi phí đang tự tăng lên; <span class=\"lp-ex\">existing clients</span>: khách hàng đang hiện hữu) hoặc <strong>GÂY RA cảm xúc</strong> cho người khác (ví dụ <span class=\"lp-ex\">an encouraging report</span>: bản báo cáo mang lại sự khích lệ; <span class=\"lp-ex\">a demanding schedule</span>: lịch trình đòi hỏi cao).</li>\n  <li><strong>Chọn <code>V-ed</code> (Nghĩa Bị động / Đã hoàn tất / Cảm nhận cảm xúc):</strong> Khi danh từ đi kèm <strong>BỊ/ĐƯỢC tác động bởi hành động đó</strong> (ví dụ <span class=\"lp-ex\">a revised budget</span>: ngân sách được chỉnh sửa; <span class=\"lp-ex\">damaged equipment</span>: thiết bị bị hư hỏng; <span class=\"lp-ex\">qualified candidates</span>: ứng viên đạt tiêu chuẩn/được chứng nhận) hoặc <strong>CHỊU cảm xúc</strong> (ví dụ <span class=\"lp-ex\">satisfied customers</span>: khách hàng cảm thấy hài lòng).</li>\n</ul>\n\n<h3>Mẹo kết hợp Nghe &amp; Đọc: Phát âm đuôi <code>-ed</code> và <code>-ing</code> của Phân từ tính từ</h3>\n<p>Khi đứng trước danh từ trong bài nghe Part 1–3, đuôi <code>-ed</code> của phân từ tính từ vẫn tuân theo 3 quy tắc phát âm chuẩn để bạn nhận diện ngay nghĩa bị động:</p>\n<ul>\n  <li>Âm <span class=\"lp-ipa\">/t/</span>: <span class=\"lp-ex\">attached</span> (<span class=\"lp-ipa\">/əˈtætʃt/</span>), <span class=\"lp-ex\">finished</span> (<span class=\"lp-ipa\">/ˈfɪnɪʃt/</span>), <span class=\"lp-ex\">experienced</span> (<span class=\"lp-ipa\">/ɪkˈspɪriənst/</span>).</li>\n  <li>Âm <span class=\"lp-ipa\">/d/</span>: <span class=\"lp-ex\">revised</span> (<span class=\"lp-ipa\">/rɪˈvaɪzd/</span>), <span class=\"lp-ex\">enclosed</span> (<span class=\"lp-ipa\">/ɪnˈkloʊzd/</span>), <span class=\"lp-ex\">damaged</span> (<span class=\"lp-ipa\">/ˈdæmɪdʒd/</span>), <span class=\"lp-ex\">detailed</span> (<span class=\"lp-ipa\">/ˈdiːteɪld/</span>).</li>\n  <li>Âm <span class=\"lp-ipa\">/ɪd/</span>: <span class=\"lp-ex\">designated</span> (<span class=\"lp-ipa\">/ˈdezɪɡneɪtɪd/</span>), <span class=\"lp-ex\">updated</span> (<span class=\"lp-ipa\">/ˌʌpˈdeɪtɪd/</span>), <span class=\"lp-ex\">interested</span> (<span class=\"lp-ipa\">/ˈɪntrəstɪd/</span>), <span class=\"lp-ex\">limited</span> (<span class=\"lp-ipa\">/ˈlɪmɪtɪd/</span>).</li>\n</ul>\n\n<h2>2. Ma trận phân biệt 2 Nhóm Phân từ tính từ chuẩn ETS</h2>\n<p>Trong đề TOEIC, toàn bộ câu hỏi Phân từ tính từ đều rơi vào một trong hai nhóm dưới đây:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Nhóm phân loại</th>\n      <th><code>V-ing</code> (Chủ động / Gây tác động)</th>\n      <th><code>V-ed</code> (Bị động / Chịu tác động)</th>\n      <th>Ví dụ đối chiếu chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><strong>Nhóm 1: Cảm xúc / Đánh giá</strong><br>(<code>interest, satisfy, please, disappoint</code>, <code>impress, confuse, exhaust, encourage, concern</code>)</td>\n      <td>Sự việc / vật / người <strong>tạo ra</strong> cảm xúc đó cho đối tượng khác</td>\n      <td>Người <strong>cảm nhận / tiếp nhận</strong> cảm xúc đó (thường đi với <code>with / by / about</code>)</td>\n      <td><span class=\"lp-ex\">The presentation was impressive and encouraging.</span> vs <span class=\"lp-ex\">Investors were pleased with the returns.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Nhóm 2: Trạng thái tài liệu &amp; hàng hóa</strong><br>(<code>attach, enclose, revise, damage</code>, <code>complete, sign, update, propose, designate</code>)</td>\n      <td>Hiếm dùng khi vật không tự làm hành động đó (trừ cụm cố định)</td>\n      <td>Vật <strong>đã được</strong> xử lý / đính kèm / sửa đổi / chỉ định xong</td>\n      <td><span class=\"lp-ex\">Please review the attached spreadsheet and signed contract.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Nhóm 3: Nội động từ chuyển động / tồn tại</strong><br>(<code>rise, grow, remain, exist, emerge, last, lead</code>)</td>\n      <td>Xu hướng / trạng thái <strong>đang diễn ra, đang tồn tại</strong> (chỉ dùng <code>V-ing</code>!)</td>\n      <td><strong>Không tồn tại</strong> dạng <code>V-ed</code> bổ nghĩa cho các nội động từ này</td>\n      <td><span class=\"lp-ex\">Growing demand and rising costs require careful planning.</span></td>\n    </tr>\n    <tr>\n      <td><strong>Nhóm 4: Con người với vai trò chuyên môn</strong><br>(<code>qualify, experience, dedicate, register, license</code>)</td>\n      <td>Người đang thực hiện hành động (ví dụ <code>participating branches</code>: các chi nhánh tham gia)</td>\n      <td>Người <strong>đã được</strong> đào tạo / cấp phép / chứng nhận (<code>qualified, experienced, registered</code>)</td>\n      <td><span class=\"lp-ex\">Only qualified technicians may service this turbine.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Những cặp Phân từ \"đắt giá\" hay bị nhầm nhất ở mức 450–600</h3>\n<ul>\n  <li><strong><code>existing</code> vs <del>existed</del>:</strong> <code>Exist</code> là nội động từ nên chỉ có <span class=\"lp-ex\">existing customers</span> (khách hàng hiện tại), không bao giờ có <del>existed customers</del>.</li>\n  <li><strong><code>remaining</code> vs <del>remained</del>:</strong> Chỉ có <span class=\"lp-ex\">remaining balance</span> (số dư còn lại) hoặc <span class=\"lp-ex\">remaining seats</span> (ghế còn lại).</li>\n  <li><strong><code>leading</code> vs <del>leaded</del>:</strong> Công ty dẫn đầu thị trường là <span class=\"lp-ex\">a leading manufacturer</span> (V-ing chủ động).</li>\n  <li><strong><code>detailed</code> vs <code>detailing</code>:</strong> Tài liệu/báo cáo được trình bày tỉ mỉ là <span class=\"lp-ex\">a detailed itinerary</span> hoặc <span class=\"lp-ex\">detailed instructions</span> (luôn dùng <code>-ed</code> khi đứng trực tiếp trước danh từ!).</li>\n  <li><strong><code>lasting</code> vs <del>lasted</del>:</strong> Ấn tượng hoặc giải pháp lâu dài là <span class=\"lp-ex\">a lasting impression</span> / <span class=\"lp-ex\">lasting benefits</span>.</li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Thông báo &amp; Hợp đồng (Part 5–6–7)</h2>\n<p>Phân từ tính từ giúp câu văn thương mại cô đọng gấp đôi thay vì phải viết cả mệnh đề quan hệ dài dòng:</p>\n<ul>\n  <li><strong>Trong Email đính kèm chứng từ (Part 6–7):</strong> Thay vì viết \"the document that was attached\", văn bản chuẩn ETS viết gọn thành <span class=\"lp-ex\">the attached invoice</span>, <span class=\"lp-ex\">the enclosed brochure</span>, <span class=\"lp-ex\">the updated warranty terms</span> hoặc <span class=\"lp-ex\">the proposed renovation budget</span>.</li>\n  <li><strong>Trong Thông báo tuyển dụng &amp; Quy định khu vực (Part 5–7):</strong> Đề bài luôn dùng các cụm danh từ ghép với phân từ quá khứ để chỉ tiêu chuẩn và phạm vi áp dụng: <span class=\"lp-ex\">authorized personnel only</span> (chỉ nhân viên được ủy quyền), <span class=\"lp-ex\">designated parking zones</span> (khu đỗ xe được chỉ định), <span class=\"lp-ex\">qualified applicants</span> (ứng viên đủ tiêu chuẩn).</li>\n  <li><strong>Trong Báo cáo kinh doanh &amp; Tin tức thị trường (Part 6–7):</strong> Các cụm <code>V-ing</code> miêu tả động lực thị trường xuất hiện dày đặc: <span class=\"lp-ex\">emerging markets</span> (thị trường mới nổi), <span class=\"lp-ex\">challenging economic conditions</span> (điều kiện kinh tế đầy thách thức), <span class=\"lp-ex\">promising sales projections</span> (dự báo doanh số đầy hứa hẹn).</li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS trong Part 5</h2>\n<p>Dưới đây là 4 cái bẫy tinh vi mà người học Việt Nam hay mắc phải khi làm bài tập Phân từ tính từ:</p>\n\n<blockquote>\n  <strong>Bẫy 1 — Thấy danh từ là NGƯỜI liền chọn máy móc <code>V-ed</code> (hoặc thấy VẬT liền chọn <code>V-ing</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The newly recruited regional director proved to be an _____ mentor for junior account managers.</span>\n  (A) inspired &nbsp;|&nbsp; (B) inspiring &nbsp;|&nbsp; (C) inspire &nbsp;|&nbsp; (D) inspiration<br>\n  <strong>Mổ xẻ:</strong> Đừng máy móc \"người dùng <code>-ed</code>\"! Vị giám đốc này là một người cố vấn <strong>truyền cảm hứng cho các nhân viên cấp dưới</strong> (tác động ra bên ngoài, chủ động gây cảm xúc), nên phải dùng <code>V-ing</code>! Đáp án đúng là <strong>(B) inspiring</strong> (<span class=\"lp-ex\">The regional director proved to be an inspiring mentor for junior managers.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Phân biệt danh từ chỉ sự vật với cụm <code>V-ed</code> khi vật ĐƯỢC chỉnh sửa / hoàn tất</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Please submit the _____ reimbursement form along with your boarding passes to the payroll coordinator.</span>\n  (A) complete &nbsp;|&nbsp; (B) completing &nbsp;|&nbsp; (C) completed &nbsp;|&nbsp; (D) completion<br>\n  <strong>Mổ xẻ:</strong> Đề thi hay gài cặp (A) <code>complete</code> (tính từ nghĩa là \"hoàn chỉnh, trọn vẹn\" như <code>a complete list</code>) và (C) <code>completed</code> (\"đã được điền/hoàn thành xong\"). Với biểu mẫu (<code>reimbursement form</code>), nhân viên phải nộp bản <strong>đã được điền hoàn tất</strong>. Do đó chọn <strong>(C) completed</strong> (<span class=\"lp-ex\">Please submit the completed reimbursement form with your boarding passes.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Nội động từ làm Phân từ tính từ (<code>rising / growing / remaining / existing</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">To stay competitive amid _____ raw material expenses, the manufacturer redesigned its product packaging.</span>\n  (A) rise &nbsp;|&nbsp; (B) rose &nbsp;|&nbsp; (C) risen &nbsp;|&nbsp; (D) rising<br>\n  <strong>Mổ xẻ:</strong> Nhiều thí sinh nhầm chọn (C) <code>risen</code> vì nghĩ chi phí là vật. Nhưng <code>rise</code> là nội động từ (tự tăng lên, không có bị động), nên phân từ tính từ bổ nghĩa cho \"chi phí đang tăng\" luôn phải là <code>V-ing</code>. Đáp án đúng là <strong>(D) rising</strong> (<span class=\"lp-ex\">To stay competitive amid rising raw material expenses, the firm redesigned packaging.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Tính từ phân từ đứng sau Động từ nối (<code>be / feel / seem / remain + _____ + Prep</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Several board members remained _____ about the tight construction timeline for the downtown annex.</span>\n  (A) concern &nbsp;|&nbsp; (B) concerning &nbsp;|&nbsp; (C) concerned &nbsp;|&nbsp; (D) concernment<br>\n  <strong>Mổ xẻ:</strong> Chủ ngữ <code>Several board members</code> là con người đang cảm thấy lo lắng về tiến độ (<code>concerned about...</code>). Nếu chọn (B) <code>concerning</code> thì nghĩa lại biến thành \"bản thân họ gây lo ngại\"! Loại (A) và (D); chọn chuẩn <strong>(C) concerned</strong> (<span class=\"lp-ex\">Several board members remained concerned about the construction timeline.</span>).\n</blockquote>\n\n<h2>5. Bảng 12 Cụm Phân từ Tính từ Kinh điển trong đề TOEIC</h2>\n<p>Ghi nhớ trọn 12 cụm <code>V-ing</code> và <code>V-ed</code> dưới đây để quét đáp án Part 5 trong 3 giây:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Cụm Phân từ chuẩn ETS</th>\n      <th>Dạng</th>\n      <th>Nghĩa tiếng Việt</th>\n      <th>Ví dụ công sở</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><code>attached / enclosed file</code></td>\n      <td><code>V-ed</code></td>\n      <td>tệp / tài liệu được đính kèm</td>\n      <td><span class=\"lp-ex\">Open the attached file for the updated price list.</span></td>\n    </tr>\n    <tr>\n      <td><code>revised schedule / policy</code></td>\n      <td><code>V-ed</code></td>\n      <td>lịch trình / chính sách sửa đổi</td>\n      <td><span class=\"lp-ex\">Review the revised schedule before booking flights.</span></td>\n    </tr>\n    <tr>\n      <td><code>proposed merger / budget</code></td>\n      <td><code>V-ed</code></td>\n      <td>vụ sáp nhập / ngân sách đề xuất</td>\n      <td><span class=\"lp-ex\">Shareholders voted on the proposed merger today.</span></td>\n    </tr>\n    <tr>\n      <td><code>detailed analysis / report</code></td>\n      <td><code>V-ed</code></td>\n      <td>bản phân tích / báo cáo chi tiết</td>\n      <td><span class=\"lp-ex\">The consultant delivered a detailed analysis of sales.</span></td>\n    </tr>\n    <tr>\n      <td><code>qualified candidate / staff</code></td>\n      <td><code>V-ed</code></td>\n      <td>ứng viên / nhân sự đủ năng lực</td>\n      <td><span class=\"lp-ex\">Qualified candidates will be invited for interviews.</span></td>\n    </tr>\n    <tr>\n      <td><code>limited warranty / supply</code></td>\n      <td><code>V-ed</code></td>\n      <td>bảo hành có giới hạn / nguồn cung hạn chế</td>\n      <td><span class=\"lp-ex\">Every laptop includes a two-year limited warranty.</span></td>\n    </tr>\n    <tr>\n      <td><code>upcoming conference / launch</code></td>\n      <td><code>V-ing</code></td>\n      <td>hội nghị / buổi ra mắt sắp tới</td>\n      <td><span class=\"lp-ex\">Register early for our upcoming leadership conference.</span></td>\n    </tr>\n    <tr>\n      <td><code>existing clients / software</code></td>\n      <td><code>V-ing</code></td>\n      <td>khách hàng / phần mềm hiện tại</td>\n      <td><span class=\"lp-ex\">The upgrade works seamlessly with existing software.</span></td>\n    </tr>\n    <tr>\n      <td><code>remaining balance / inventory</code></td>\n      <td><code>V-ing</code></td>\n      <td>số dư / hàng tồn kho còn lại</td>\n      <td><span class=\"lp-ex\">Pay the remaining balance upon equipment delivery.</span></td>\n    </tr>\n    <tr>\n      <td><code>leading provider / brand</code></td>\n      <td><code>V-ing</code></td>\n      <td>nhà cung cấp / thương hiệu hàng đầu</td>\n      <td><span class=\"lp-ex\">Veritas is a leading provider of cloud security tools.</span></td>\n    </tr>\n    <tr>\n      <td><code>encouraging / promising results</code></td>\n      <td><code>V-ing</code></td>\n      <td>kết quả đáng khích lệ / đầy hứa hẹn</td>\n      <td><span class=\"lp-ex\">Initial market trials showed very promising results.</span></td>\n    </tr>\n    <tr>\n      <td><code>challenging / demanding task</code></td>\n      <td><code>V-ing</code></td>\n      <td>nhiệm vụ đầy thách thức / khắt khe</td>\n      <td><span class=\"lp-ex\">Migrating legacy databases is a demanding task.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người học Việt Nam</h2>\n<p>Dưới đây là 5 lỗi nhầm lẫn kinh điển giữa đuôi <code>-ing</code> và đuôi <code>-ed</code> cần loại bỏ hoàn toàn:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai phổ biến</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp cần sửa</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ Please check the attaching invoice for details.</del></td>\n      <td><span class=\"lp-ex\">Please check the attached invoice for details.</span></td>\n      <td>Hóa đơn \"được đính kèm\" (bị động), không tự đính kèm, nên phải dùng <code>attached</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ We received some very disappointed feedback.</del></td>\n      <td><span class=\"lp-ex\">We received some very disappointing feedback.</span></td>\n      <td>Phản hồi gây ra sự thất vọng cho công ty (gây cảm xúc) → dùng <code>disappointing</code>, không dùng <code>disappointed</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Our existed facilities cannot hold more machines.</del></td>\n      <td><span class=\"lp-ex\">Our existing facilities cannot hold more machines.</span></td>\n      <td><code>Exist</code> là nội động từ, không dùng <code>V-ed</code> làm tính từ; cụm đúng là <code>existing facilities</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Only qualifying electricians may repair high-voltage panels.</del></td>\n      <td><span class=\"lp-ex\">Only qualified electricians may repair high-voltage panels.</span></td>\n      <td>Thợ điện \"được đào tạo đạt chuẩn/cấp chứng chỉ\" là nghĩa bị động → dùng <code>qualified</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ The manager was confusing by the updated tax code.</del></td>\n      <td><span class=\"lp-ex\">The manager was confused by the updated tax code.</span></td>\n      <td>Người quản lý bị bối rối bởi bộ luật thuế mới (chịu tác động cảm xúc) → dùng <code>confused</code>.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<p>Gặp câu hỏi có 2 lựa chọn <code>V-ing</code> và <code>V-ed</code> đứng trước danh từ hoặc sau động từ nối <code>be / seem / look / remain</code>, hãy áp dụng quy trình 3 bước:</p>\n<ol>\n  <li><strong>Bước 1 — Khoanh đúng Danh từ mục tiêu:</strong> Nếu chỗ trống nằm trong cụm danh từ (<code>a/the + _____ + N</code>), nhìn ngay danh từ phía sau; nếu chỗ trống nằm sau động từ nối (<code>S + be + _____</code>), nhìn ngược về Chủ ngữ phía trước.</li>\n  <li><strong>Bước 2 — Kiểm tra chiều Chủ động vs Bị động:</strong> Đặt câu hỏi nhanh: Danh từ đó <em>tự làm / gây ra cảm xúc</em> (→ <code>V-ing</code>) hay <em>được xử lý / cảm thấy cảm xúc</em> (→ <code>V-ed</code>)?</li>\n  <li><strong>Bước 3 — Kiểm tra danh sách Ngoại lệ nội động từ:</strong> Thấy các gốc từ <code>rise, grow, remain, exist, last, emerge</code> → loại ngay <code>V-ed</code>, chốt <code>V-ing</code>.</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">Please review the _____ terms of the warehouse lease before attending Friday's signing session.</span>\n  (A) propose &nbsp;|&nbsp; (B) proposing &nbsp;|&nbsp; (C) proposed &nbsp;|&nbsp; (D) proposal<br>\n  <em>Đáp án:</em> <strong>(C) proposed</strong> — Các điều khoản \"được đề xuất\" (bị động) trong hợp đồng thuê kho → dùng <code>V-ed</code>. Câu chuẩn: <span class=\"lp-ex\">Please review the proposed terms of the warehouse lease before Friday.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">Several regional carriers added fuel surcharges in response to _____ crude oil prices over the past quarter.</span>\n  (A) rise &nbsp;|&nbsp; (B) risen &nbsp;|&nbsp; (C) rose &nbsp;|&nbsp; (D) rising<br>\n  <em>Đáp án:</em> <strong>(D) rising</strong> — <code>Rise</code> là nội động từ nên tính từ chỉ giá cả đang tăng lên luôn dùng dạng phân từ chủ động <code>V-ing</code> (<code>rising prices</code>), không dùng <code>risen</code>. Câu chuẩn: <span class=\"lp-ex\">Carriers added surcharges in response to rising crude oil prices.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">Working as a customs compliance specialist can be a highly _____ career for detail-oriented graduates.</span>\n  (A) reward &nbsp;|&nbsp; (B) rewarded &nbsp;|&nbsp; (C) rewarding &nbsp;|&nbsp; (D) rewardingly<br>\n  <em>Đáp án:</em> <strong>(C) rewarding</strong> — Nghề nghiệp \"mang lại sự thỏa mãn/bổ ích\" (gây ra giá trị tích cực cho người làm) → dùng tính từ phân từ chủ động <code>rewarding</code>. Câu chuẩn: <span class=\"lp-ex\">Working as a compliance specialist can be a highly rewarding career.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">All _____ inventory from last season's winter catalog will be transferred to outlet stores at a forty-percent discount.</span>\n  (A) remain &nbsp;|&nbsp; (B) remained &nbsp;|&nbsp; (C) remaining &nbsp;|&nbsp; (D) remainder<br>\n  <em>Đáp án:</em> <strong>(C) remaining</strong> — <code>Remain</code> là nội động từ nên tính từ mang nghĩa \"còn sót lại\" luôn dùng <code>V-ing</code>. Câu chuẩn: <span class=\"lp-ex\">All remaining inventory from last season will be transferred to outlet stores.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">The quality assurance team was genuinely _____ by how quickly the assembly robots adapted to the new packaging dimensions.</span>\n  (A) impress &nbsp;|&nbsp; (B) impressive &nbsp;|&nbsp; (C) impression &nbsp;|&nbsp; (D) impressed<br>\n  <em>Đáp án:</em> <strong>(D) impressed</strong> — Chủ ngữ là con người (<code>the quality assurance team</code>) + <code>was ... by</code> (chịu tác động cảm xúc \"bị ấn tượng bởi\") → chọn <code>V-ed</code>. Câu chuẩn: <span class=\"lp-ex\">The quality assurance team was genuinely impressed by the assembly robots.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. Quy tắc 2 nhóm Phân từ tính từ chuẩn ETS",
        "bullets": [
          "Nhóm Cảm xúc (interest, satisfy, please, disappoint, excite, confuse, impress, exhaust): Dùng V-ed cho NGƯỜI cảm nhận (satisfied clients, impressed investors) và V-ing cho VẬT/SỰ VIỆC gây ra cảm xúc (an impressive presentation, disappointing figures).",
          "Nhóm Trạng thái/Hành động trước Danh từ: Dùng V-ing khi danh từ mang nghĩa chủ động/đang diễn ra (growing demand, rising costs, upcoming conference, remaining balance, existing clients).",
          "Dùng V-ed khi danh từ mang nghĩa bị động/đã được xử lý (revised contract, attached file, damaged goods, qualified applicant, designated area, completed form)."
        ]
      },
      {
        "heading": "2. Bẫy kinh điển: Tính từ phân từ đứng sau Linking Verb & Danh từ",
        "bullets": [
          "Be pleased/satisfied/impressed/disappointed + with/by + N (chỉ cảm xúc của người: The clients were pleased with the speed).",
          "Phân biệt cực hay thi: enclosed/attached document (tài liệu được đính kèm), proposed budget (ngân sách được đề xuất), detailed report (báo cáo chi tiết) vs challenging task (nhiệm vụ đầy thách thức), promising results (kết quả đầy hứa hẹn)."
        ]
      }
    ],
    "examples": [
      {
        "en": "Please review the <b>attached</b> invoice and confirm that all billing details are accurate.",
        "vi": "Vui lòng xem lại hóa đơn được đính kèm và xác nhận mọi chi tiết thanh toán đều chính xác.",
        "note": "Hóa đơn 'được đính kèm' (bị động) -> dùng quá khứ phân từ attached, không dùng attaching."
      },
      {
        "en": "The firm hired additional software engineers to keep up with <b>growing</b> demand in Asia.",
        "vi": "Công ty đã tuyển thêm kỹ sư phần mềm để theo kịp nhu cầu đang tăng trưởng tại châu Á.",
        "note": "Nhu cầu 'tự tăng lên' (chủ động/đang tiếp diễn) -> dùng hiện tại phân từ growing."
      },
      {
        "en": "Most attendees were deeply <b>impressed</b> by the keynote speaker's practical case studies.",
        "vi": "Hầu hết người tham dự đều hết sức ấn tượng trước các tình huống thực tế của diễn giả chính.",
        "note": "Attendees là người chịu tác động cảm xúc (bị ấn tượng bởi...) -> chọn V-ed impressed."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The revising policy on remote work will take effect next Monday.",
        "right": "The <b>revised</b> policy on remote work will take effect next Monday.",
        "exp": "Chính sách 'được chỉnh sửa' (bị động) nên phải dùng V-ed revised, không dùng revising."
      },
      {
        "wrong": "The quarterly sales report contained several encouraged trends.",
        "right": "The quarterly sales report contained several <b>encouraging</b> trends.",
        "exp": "Các xu hướng 'mang tính khích lệ/đáng mừng' (tự gây cảm xúc tích cực) nên dùng V-ing encouraging."
      }
    ],
    "quiz": [
      {
        "q": "All visitors must park their vehicles in the _____ spaces near the west entrance.",
        "qVi": "Tất cả khách đến thăm phải đỗ xe vào các ô _____ gần cổng vào phía tây.",
        "opts": [
          "designated",
          "designating",
          "designate",
          "designation"
        ],
        "optsVi": [
          "được chỉ định (Adj-ed bị động)",
          "đang chỉ định (Adj-ing chủ động)",
          "chỉ định (V nguyên mẫu)",
          "sự chỉ định (N)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (designated). Chỗ đỗ xe 'được chỉ định' (bị động) -> chọn quá khứ phân từ tính từ designated (designated spaces). Loại C (động từ), B (V-ing chủ động) và D (danh từ)."
      },
      {
        "q": "Shareholders were pleased with the _____ quarterly earnings announced by the chief financial officer.",
        "qVi": "Các cổ đông hài lòng với kết quả doanh thu quý _____ do giám đốc tài chính công bố.",
        "opts": [
          "encourage",
          "encouraged",
          "encouraging",
          "encouragement"
        ],
        "optsVi": [
          "khích lệ (V nguyên mẫu)",
          "được khích lệ (Adj-ed)",
          "đáng khích lệ / đầy hứa hẹn (Adj-ing)",
          "sự khích lệ (N)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (encouraging). Doanh thu quý 'mang lại sự khích lệ/đáng mừng' (gây cảm xúc) -> dùng V-ing encouraging. Loại B (encouraged dùng cho người được khích lệ), A (động từ) và D (danh từ)."
      },
      {
        "q": "Please sign the _____ agreement and return a scanned copy to the legal office by Thursday.",
        "qVi": "Vui lòng ký vào bản hợp đồng _____ và gửi lại bản quét cho văn phòng pháp chế trước thứ Năm.",
        "opts": [
          "enclose",
          "enclosing",
          "enclosure",
          "enclosed"
        ],
        "optsVi": [
          "đính kèm (V nguyên mẫu)",
          "đang đính kèm (V-ing)",
          "tài liệu đính kèm (N)",
          "được đính kèm theo (Adj-ed)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (enclosed). Bản hợp đồng 'được gửi kèm theo' (bị động) -> dùng V-ed enclosed (the enclosed agreement). Loại A (động từ), B (V-ing) và C (danh từ)."
      },
      {
        "q": "Rapidly _____ fuel prices have forced many regional carriers to adjust their freight surcharges.",
        "qVi": "Giá nhiên liệu _____ nhanh chóng đã buộc nhiều hãng vận tải khu vực phải điều chỉnh phụ phí hàng hóa.",
        "opts": [
          "rise",
          "rising",
          "risen",
          "rose"
        ],
        "optsVi": [
          "tăng (V nguyên mẫu)",
          "đang tăng lên (Adj-ing)",
          "đã tăng (V3)",
          "đã tăng (V2 quá khứ)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (rising). Rise là nội động từ nên khi dùng làm tính từ chỉ giá cả 'đang tăng lên' luôn dùng V-ing rising (rising fuel prices). Loại A (V-bare), C (V3) và D (V2)."
      },
      {
        "q": "The board was visibly _____ with the contractor's inability to resolve the acoustic defects.",
        "qVi": "Hội đồng quản trị tỏ ra _____ rõ rệt trước việc nhà thầu không khắc phục được các lỗi cách âm.",
        "opts": [
          "disappoint",
          "disappointing",
          "disappointed",
          "disappointment"
        ],
        "optsVi": [
          "làm thất vọng (V nguyên mẫu)",
          "gây thất vọng (Adj-ing)",
          "thất vọng (Adj-ed)",
          "sự thất vọng (N)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (disappointed). The board (hội đồng gồm con người) là chủ thể cảm nhận cảm xúc 'bị thất vọng về...' -> dùng V-ed disappointed + with. Loại B (dùng cho vật gây thất vọng), A (động từ) và D (danh từ)."
      },
      {
        "q": "All _____ balances on corporate travel accounts must be settled before the fiscal year closes.",
        "qVi": "Toàn bộ số dư _____ trên tài khoản công tác doanh nghiệp phải được tất toán trước khi năm tài chính khép lại.",
        "opts": [
          "remaining",
          "remain",
          "remained",
          "remainder"
        ],
        "optsVi": [
          "còn lại (Adj-ing)",
          "còn lại (V nguyên mẫu)",
          "đã còn lại (V-ed)",
          "phần còn lại (N)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (remaining). Remain là nội động từ nên tính từ mang nghĩa 'còn lại' luôn dùng V-ing remaining (remaining balances: số dư còn lại). Loại B (động từ), C (sai vì remain không dùng V-ed tính từ) và D (danh từ)."
      }
    ]
  },
  {
    "id": "tg_20",
    "order": 20,
    "level": 2,
    "unitTitle": "Chặng 2 • Bị động, Hòa hợp S–V, To-V/V-ing & Liên từ (350–550)",
    "category": "So sánh",
    "partTag": "Part 5",
    "title": "So sánh Bằng, So sánh Hơn & Từ nhấn mạnh (much/far/even)",
    "speedTip": "Mẹo 5 giây: Thấy THAN phía sau -> chọn So sánh Hơn (-er / more + Adj/Adv); thấy AS ... AS -> chọn dạng nguyên thể (không -er, không more). Đặc biệt: đứng TRƯỚC so sánh hơn chỉ được dùng much / far / even / still / a lot / slightly — TUYỆT ĐỐI loại VERY và SO!",
    "formula": "Bằng: as + Adj/Adv + as  |  Hơn: Adj-er / more + Adj/Adv + than  |  Nhấn mạnh: much / far / even / significantly + So sánh hơn",
    "summary": "Câu hỏi So sánh Bằng và So sánh Hơn trong TOEIC Part 5 cực kỳ đều đặn. Điểm ăn tiền nằm ở việc phân biệt chọn Tính từ hay Trạng từ giữa cặp as...as và nhớ bộ trạng từ nhấn mạnh trước so sánh hơn (loại bẫy very/too/more).",
    "lectureHtml": "<h2>1. Bản chất cốt lõi &amp; Phản xạ 5 giây trong phòng thi ETS</h2>\n<p>Câu hỏi về cấp độ So sánh (Comparatives &amp; Equatives) xuất hiện gần như chắc chắn ở mọi đề thi TOEIC Part 5 với <strong>1 đến 2 câu ăn điểm siêu nhanh</strong>. Ở chuyên đề này, ETS hiếm khi kiểm tra quy tắc thêm <code>-er</code> hay <code>more</code> đơn thuần, mà tập trung vào hai điểm mấu chốt: <strong>phân biệt Tính từ với Trạng từ bên trong cấu trúc so sánh</strong> và <strong>nhận diện bộ Trạng từ nhấn mạnh đứng trước So sánh hơn</strong>.</p>\n<p>Hai quy tắc phản xạ 5 giây giúp bạn giải quyết gọn gàng mọi biến thể của So sánh Bằng và So sánh Hơn:</p>\n<ul>\n  <li><strong>Phản xạ So sánh Bằng (<code>as ... as</code>):</strong> Thấy cặp <code>as _____ as</code> (hoặc phủ định <code>not as/so _____ as</code>), lập tức <strong>loại hết dạng <code>-er</code>, <code>more</code>, <code>-est</code>, <code>most</code></strong> — bên trong <code>as...as</code> chỉ được dùng <strong>Tính từ hoặc Trạng từ nguyên thể</strong>! Sau đó \"che\" hai chữ <code>as</code> đi để xem động từ đứng trước: sau động từ nối (<code>be, seem, remain, look, sound</code>) → chọn <strong>Tính từ</strong>; sau động từ thường (<code>work, process, load, operate</code>) → chọn <strong>Trạng từ</strong>.</li>\n  <li><strong>Phản xạ So sánh Hơn + Từ nhấn mạnh (<code>_____ + Adj-er / more Adj + than</code>):</strong> Thấy phía sau chỗ trống ĐÃ CÓ sẵn từ so sánh hơn (như <code>faster</code>, <code>higher</code>, <code>more efficient</code>) và phía sau có <code>than</code>, từ điền vào chỗ trống chỉ có thể là <strong>Từ nhấn mạnh So sánh hơn</strong>: <code>much / far / even / still / a lot</code> và <code>slightly / significantly / considerably</code>. <strong>TUYỆT ĐỐI loại <code>very, so, too, quite</code></strong> vì chúng không bao giờ đứng trước dạng so sánh hơn!</li>\n</ul>\n\n<h3>Mẹo kết hợp Nghe &amp; Đọc: Phân biệt âm <code>further</code> vs <code>farther</code> và nối âm <code>as...as</code></h3>\n<p>Trong bài nghe Part 2–3, hai điểm phát âm sau giúp bạn bắt nhanh ý so sánh của người nói:</p>\n<ul>\n  <li><span class=\"lp-ex\">further</span> (<span class=\"lp-ipa\">/ˈfɜːrðər/</span>) mang nghĩa \"thêm nữa / bổ sung\" (<span class=\"lp-ex\">further details</span>, <span class=\"lp-ex\">further notice</span>), trong khi <span class=\"lp-ex\">farther</span> (<span class=\"lp-ipa\">/ˈfɑːrðər/</span>) chỉ khoảng cách địa lý xa hơn (<span class=\"lp-ex\">farther from downtown</span>).</li>\n  <li>Đuôi so sánh hơn <code>-er</code> đọc nhẹ là <span class=\"lp-ipa\">/ər/</span> (<span class=\"lp-ex\">lower</span>, <span class=\"lp-ex\">quicker</span>, <span class=\"lp-ex\">cheaper</span>) và chữ <code>as</code> thường đọc giảm âm thành <span class=\"lp-ipa\">/əz/</span> trong cụm <span class=\"lp-ex\">as soon as possible</span> (<span class=\"lp-ipa\">/əz suːn əz ˈpɑːsəbl/</span>).</li>\n</ul>\n\n<h2>2. Ma trận Công thức So sánh Bằng, So sánh Hơn &amp; Bất quy tắc</h2>\n<p>Bảng ma trận dưới đây tổng hợp đầy đủ công thức, dạng bất quy tắc và các biến thể nâng cao thường xuất hiện trong Part 5–6:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Loại cấu trúc</th>\n      <th>Công thức chuẩn ETS</th>\n      <th>Lưu ý bẫy từ loại / ngoại lệ</th>\n      <th>Ví dụ công sở chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><strong>So sánh Bằng</strong></td>\n      <td><code>as + Adj/Adv + as</code><br><code>not as/so + Adj/Adv + as</code></td>\n      <td>Không dùng <code>more / -er</code>; che <code>as</code> để xét <code>Adj</code> vs <code>Adv</code></td>\n      <td><span class=\"lp-ex\">The new scanner operates as quietly as the older unit.</span><br>(Máy quét mới vận hành êm ái ngang với máy cũ.)</td>\n    </tr>\n    <tr>\n      <td><strong>So sánh Gấp bội</strong></td>\n      <td><code>twice / three times + as + Adj/Adv/much/many + as</code></td>\n      <td><strong>Luôn</strong> dùng <code>as...as</code> sau số lần, không dùng <code>more...than</code></td>\n      <td><span class=\"lp-ex\">The new turbine generates twice as much power as before.</span><br>(Tua-bin mới tạo ra công suất gấp đôi trước đây.)</td>\n    </tr>\n    <tr>\n      <td><strong>So sánh Hơn (Từ ngắn)</strong></td>\n      <td><code>Adj/Adv-er + than</code></td>\n      <td>Từ 1 âm tiết hoặc 2 âm tiết đuôi <code>-y</code> (<code>easier, busier</code>)</td>\n      <td><span class=\"lp-ex\">Online billing is faster than mailing paper checks.</span><br>(Thanh toán trực tuyến nhanh hơn gửi séc giấy qua bưu điện.)</td>\n    </tr>\n    <tr>\n      <td><strong>So sánh Hơn (Từ dài)</strong></td>\n      <td><code>more / less + Adj/Adv + than</code></td>\n      <td>Mọi từ có 2 âm tiết trở lên (trừ đuôi <code>-y</code>) và trạng từ <code>-ly</code></td>\n      <td><span class=\"lp-ex\">Regional rail is more economical than domestic flights.</span><br>(Tàu hỏa khu vực tiết kiệm chi phí hơn bay nội địa.)</td>\n    </tr>\n    <tr>\n      <td><strong>Nhấn mạnh So sánh Hơn</strong></td>\n      <td><code>much / far / even / still / a lot</code> + <code>slightly / significantly + So sánh hơn</code></td>\n      <td>Cấm dùng <code>very, so, too, more</code> trước từ đã chia so sánh hơn</td>\n      <td><span class=\"lp-ex\">Repair expenses were considerably lower than projected.</span><br>(Chi phí sửa chữa thấp hơn đáng kể so với dự kiến.)</td>\n    </tr>\n    <tr>\n      <td><strong>Dạng Bất quy tắc</strong></td>\n      <td><code>good/well → better</code><br><code>bad/badly → worse</code><br><code>many/much → more</code><br><code>little → less</code><br><code>far → farther / further</code></td>\n      <td>Cụm cố định: <code>further information / further notice</code></td>\n      <td><span class=\"lp-ex\">Contact our desk if you need any further assistance.</span><br>(Hãy liên hệ quầy hỗ trợ nếu bạn cần bất kỳ trợ giúp thêm nào.)</td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>3 Lưu ý tinh tế về So sánh trong câu thương mại ETS</h3>\n<ul>\n  <li><strong>Lược bỏ <code>than...</code> khi ngữ cảnh đã rõ vế đối chiếu:</strong> Không phải lúc nào câu So sánh Hơn cũng hiện chữ <code>than</code>! Ví dụ: <span class=\"lp-ex\">Following the renovation, customer satisfaction scores were much higher.</span> (ngầm hiểu là cao hơn trước khi cải tạo). Khi thấy một trong các từ nhấn mạnh <code>much / far / even / significantly</code> trước chỗ trống và ngữ cảnh mang tính so sánh sự thay đổi, vẫn phải chọn dạng so sánh hơn!</li>\n  <li><strong>Cấu trúc <code>as many as + Số lượng</code> và <code>more than + Số lượng</code>:</strong> Dùng để nhấn mạnh ước lượng quy mô: <span class=\"lp-ex\">As many as three hundred vendors attended the expo.</span> (Tới tận 300 nhà cung cấp...).</li>\n  <li><strong>So sánh với Danh từ (<code>more / fewer / less + N + than</code>):</strong> Dùng <code>fewer</code> trước danh từ đếm được số nhiều (<span class=\"lp-ex\">fewer complaints</span>) và <code>less</code> trước danh từ không đếm được (<span class=\"lp-ex\">less paperwork</span>).</li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Báo cáo &amp; Quảng cáo (Part 5–6–7)</h2>\n<p>Trong đề thi TOEIC, cấu trúc so sánh là công cụ chính để quảng cáo ưu điểm sản phẩm và phân tích hiệu suất trong báo cáo:</p>\n<ul>\n  <li><strong>Trong Quảng cáo sản phẩm &amp; Đề xuất nâng cấp (Part 6–7):</strong> Doanh nghiệp luôn dùng bộ từ nhấn mạnh <code>far more / significantly less / much faster</code> để thuyết phục khách hàng chuyển đổi gói dịch vụ: <span class=\"lp-ex\">Our enterprise fiber plan delivers data three times as fast as standard cable connections at a slightly lower monthly rate.</span></li>\n  <li><strong>Trong Thư thông báo chính sách &amp; Hỗ trợ (Part 5–6):</strong> Hai cụm cố định siêu kinh điển là <span class=\"lp-ex\">as soon as possible</span> (càng sớm càng tốt) và <span class=\"lp-ex\">until further notice</span> (cho đến khi có thông báo mới). Khi đọc câu có <code>further</code>, hãy hiểu ngay nghĩa \"bổ sung / tiếp theo\" chứ không dịch là \"xa hơn\".</li>\n  <li><strong>Trong Câu hỏi Đối chiếu biểu đồ (Part 7):</strong> Đề bài hay hỏi sự chênh lệch giữa hai quý hoặc hai chi nhánh bằng cách đổi từ số liệu cụ thể trong bảng sang nhận xét so sánh như <code>considerably higher than</code> hoặc <code>nearly as high as</code>.</li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS trong Part 5</h2>\n<p>Dưới đây là 4 cái bẫy phổ biến nhất mà ETS dùng để phân loại thí sinh ở chuyên đề So sánh Bằng và So sánh Hơn:</p>\n\n<blockquote>\n  <strong>Bẫy 1 — Dùng <code>very / so</code> đứng ngay trước dạng So sánh hơn</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">After installing automated conveyor belts, the warehouse fulfilled online orders _____ more rapidly than last year.</span>\n  (A) very &nbsp;|&nbsp; (B) far &nbsp;|&nbsp; (C) too &nbsp;|&nbsp; (D) so<br>\n  <strong>Mổ xẻ:</strong> Đứng ngay sau chỗ trống là cụm so sánh hơn <code>more rapidly</code>. Trong tiếng Anh chuẩn, <code>very, too, so</code> chỉ đi với tính từ/trạng từ nguyên thể, tuyệt đối không đứng trước <code>more / -er</code>! Chỉ có <strong>(B) far</strong> thuộc bộ trạng từ nhấn mạnh so sánh hơn (<span class=\"lp-ex\">The warehouse fulfilled online orders far more rapidly than last year.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Bẫy <code>Adj</code> vs <code>Adv</code> ẩn mình bên trong cặp <code>as ... as</code></strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The regional branch must submit monthly inventory audits as _____ as the central headquarters does.</span>\n  (A) accurate &nbsp;|&nbsp; (B) accuracy &nbsp;|&nbsp; (C) accurately &nbsp;|&nbsp; (D) more accurately<br>\n  <strong>Mổ xẻ:</strong> Che cặp <code>as ... as</code> đi, ta thấy từ cần điền bổ nghĩa cho hành động của động từ thường <code>submit</code> (\"nộp báo cáo một cách chính xác\"), nên bắt buộc chọn trạng từ nguyên thể! Loại (A) tính từ, (B) danh từ, và (D) không dùng <code>more</code> bên trong <code>as...as</code>. Đáp án chuẩn là <strong>(C) accurately</strong> (<span class=\"lp-ex\">The regional branch must submit audits as accurately as headquarters.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Bẫy Gấp đôi hình thức so sánh (<code>more + Adj-er</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Purchasing shipping cartons in bulk proved to be _____ than ordering small batches weekly.</span>\n  (A) more cheaper &nbsp;|&nbsp; (B) much cheaper &nbsp;|&nbsp; (C) very cheaper &nbsp;|&nbsp; (D) cheapest<br>\n  <strong>Mổ xẻ:</strong> Tính từ ngắn <code>cheap</code> đã thêm đuôi <code>-er</code> thành <code>cheaper</code> nên không bao giờ đi kèm <code>more</code> ở phía trước (loại ngay A!). Loại (C) vì <code>very</code> không đi với <code>cheaper</code>, loại (D) vì có <code>than</code>. Chọn ngay <strong>(B) much cheaper</strong> (<span class=\"lp-ex\">Purchasing cartons in bulk proved much cheaper than weekly orders.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Bẫy Danh từ đếm được vs Không đếm được với <code>fewer / less</code></strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Thanks to the upgraded checkout terminals, customers experienced _____ delays during this morning's rush hour.</span>\n  (A) less &nbsp;|&nbsp; (B) fewer &nbsp;|&nbsp; (C) few &nbsp;|&nbsp; (D) lesser<br>\n  <strong>Mổ xẻ:</strong> Sau chỗ trống là danh từ đếm được số nhiều <code>delays</code> (những sự chậm trễ) và ngữ cảnh so sánh ngầm ít hơn trước đây. Không dùng (A) <code>less</code> cho danh từ đếm được số nhiều trong chuẩn ngữ pháp ETS! Chọn chuẩn <strong>(B) fewer</strong> (<span class=\"lp-ex\">Customers experienced fewer delays during this morning's rush hour.</span>).\n</blockquote>\n\n<h2>5. Bảng 12 Cụm So sánh &amp; Từ nhấn mạnh Tần suất cao trong ETS</h2>\n<p>Ghi nhớ nhanh 12 cụm cố định dưới đây giúp bạn làm bài Part 5 và đọc hiểu Part 7 nhanh hơn rõ rệt:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Cụm chuẩn ETS</th>\n      <th>Nghĩa thương mại</th>\n      <th>Quy tắc kèm theo</th>\n      <th>Ví dụ thực tế</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><code>as soon as possible</code></td>\n      <td>càng sớm càng tốt</td>\n      <td>Viết tắt công sở: ASAP</td>\n      <td><span class=\"lp-ex\">Please return the signed waiver as soon as possible.</span></td>\n    </tr>\n    <tr>\n      <td><code>until further notice</code></td>\n      <td>cho đến khi có thông báo mới</td>\n      <td>Luôn dùng <code>further</code> (không dùng <code>farther</code>)</td>\n      <td><span class=\"lp-ex\">The north stairwell is closed until further notice.</span></td>\n    </tr>\n    <tr>\n      <td><code>for further details / inquiries</code></td>\n      <td>để biết thêm chi tiết</td>\n      <td><code>further</code> = bổ sung thêm</td>\n      <td><span class=\"lp-ex\">Visit our staff portal for further details on benefits.</span></td>\n    </tr>\n    <tr>\n      <td><code>significantly higher / lower than</code></td>\n      <td>cao hơn / thấp hơn đáng kể</td>\n      <td>Trạng từ <code>-ly</code> nhấn mạnh so sánh hơn</td>\n      <td><span class=\"lp-ex\">Energy bills were significantly lower than last winter.</span></td>\n    </tr>\n    <tr>\n      <td><code>considerably more efficient</code></td>\n      <td>hiệu quả hơn đáng kể</td>\n      <td>Trạng từ nhấn mạnh trước <code>more + Adj</code></td>\n      <td><span class=\"lp-ex\">LED fixtures are considerably more efficient than bulbs.</span></td>\n    </tr>\n    <tr>\n      <td><code>even more impressive</code></td>\n      <td>thậm chí còn ấn tượng hơn</td>\n      <td><code>even</code> nhấn mạnh mức độ tăng tiến</td>\n      <td><span class=\"lp-ex\">Third-quarter export growth was even more impressive.</span></td>\n    </tr>\n    <tr>\n      <td><code>slightly cheaper / faster</code></td>\n      <td>rẻ hơn / nhanh hơn một chút</td>\n      <td><code>slightly</code> nhấn mạnh mức chênh lệch nhỏ</td>\n      <td><span class=\"lp-ex\">Standard ground delivery is slightly cheaper than air mail.</span></td>\n    </tr>\n    <tr>\n      <td><code>much better / worse than</code></td>\n      <td>tốt hơn / tệ hơn nhiều</td>\n      <td>Dạng bất quy tắc nhấn bằng <code>much</code></td>\n      <td><span class=\"lp-ex\">Acoustic insulation in Studio B is much better now.</span></td>\n    </tr>\n    <tr>\n      <td><code>twice as large / fast as</code></td>\n      <td>lớn gấp đôi / nhanh gấp đôi</td>\n      <td>Số lần + <code>as...as</code></td>\n      <td><span class=\"lp-ex\">The new distribution depot is twice as large as the old one.</span></td>\n    </tr>\n    <tr>\n      <td><code>at least / no later than</code></td>\n      <td>ít nhất / muộn nhất là</td>\n      <td>Cụm giới hạn mốc số lượng / hạn chót</td>\n      <td><span class=\"lp-ex\">Submit travel receipts no later than Friday afternoon.</span></td>\n    </tr>\n    <tr>\n      <td><code>rather than / instead of</code></td>\n      <td>thay vì</td>\n      <td>Song song hai vế cùng loại</td>\n      <td><span class=\"lp-ex\">We prefer digital invoices rather than printed copies.</span></td>\n    </tr>\n    <tr>\n      <td><code>more than + Số lượng</code></td>\n      <td>nhiều hơn / trên (một con số)</td>\n      <td>Đồng nghĩa với <code>over</code></td>\n      <td><span class=\"lp-ex\">More than five hundred delegates attended the workshop.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người học Việt Nam</h2>\n<p>Thói quen dùng chữ \"rất\" (<code>very</code>) cho mọi tính từ và dịch thẳng \"gấp đôi\" sang <code>double more than</code> là những lỗi phổ biến nhất cần tránh:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai phổ biến</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp cần sửa</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ The new software is very faster than the old version.</del></td>\n      <td><span class=\"lp-ex\">The new software is much faster than the old version.</span></td>\n      <td>Tuyệt đối không dùng <code>very</code> trước so sánh hơn; thay bằng <code>much / far / even</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Our sales this year are double higher than last year.</del></td>\n      <td><span class=\"lp-ex\">Our sales this year are twice as high as last year.</span></td>\n      <td>So sánh gấp bội dùng <code>twice / three times + as + Adj/Adv + as</code>, không ghép <code>double + -er than</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ She works as efficient as our senior manager.</del></td>\n      <td><span class=\"lp-ex\">She works as efficiently as our senior manager.</span></td>\n      <td>Bổ nghĩa cho động từ thường <code>works</code> bên trong <code>as...as</code> phải dùng trạng từ <code>efficiently</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Please contact HR if you need farther information.</del></td>\n      <td><span class=\"lp-ex\">Please contact HR if you need further information.</span></td>\n      <td>Nghĩa \"thêm / bổ sung\" luôn dùng <code>further</code>; <code>farther</code> chỉ dùng cho khoảng cách vật lý.</td>\n    </tr>\n    <tr>\n      <td><del>❌ This method produces less errors than manual entry.</del></td>\n      <td><span class=\"lp-ex\">This method produces fewer errors than manual entry.</span></td>\n      <td><code>Errors</code> là danh từ đếm được số nhiều nên phải dùng <code>fewer</code>, không dùng <code>less</code>.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<p>Gặp câu hỏi thuộc chủ điểm So sánh Bằng / So sánh Hơn trong Part 5, hãy thực hiện nhanh 3 bước sau:</p>\n<ol>\n  <li><strong>Bước 1 — Quét dấu hiệu khung câu:</strong> Thấy <code>as _____ as</code> → khóa mục tiêu vào Tính từ/Trạng từ nguyên thể; thấy <code>than</code> (hoặc nghĩa đối chiếu 2 đối tượng) → khóa mục tiêu vào So sánh Hơn hoặc Từ nhấn mạnh So sánh Hơn.</li>\n  <li><strong>Bước 2 — Kiểm tra vị trí chỗ trống cần Từ loại gì:</strong> Nếu chỗ trống là phần từ vựng chính → xét động từ phía trước để chọn <code>Adj</code> (sau <code>be / seem / remain</code>) hay <code>Adv</code> (sau động từ thường). Nếu chỗ trống đứng NGAY TRƯỚC một từ đã có <code>more / -er</code> → chọn từ nhấn mạnh (<code>much / far / even / slightly / significantly</code>), gạch bỏ <code>very / so / too</code>.</li>\n  <li><strong>Bước 3 — Kiểm tra bẫy phụ:</strong> Không chọn trùng <code>more + Adj-er</code>, dùng <code>further</code> cho thông tin thêm, và dùng <code>fewer</code> với danh từ đếm được số nhiều.</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">Because the automated warehouse uses robotic sorters, parcel processing is _____ faster than at traditional depots.</span>\n  (A) very &nbsp;|&nbsp; (B) significantly &nbsp;|&nbsp; (C) so &nbsp;|&nbsp; (D) quite<br>\n  <em>Đáp án:</em> <strong>(B) significantly</strong> — Phía sau chỗ trống là từ so sánh hơn <code>faster</code>, nên chỉ trạng từ nhấn mạnh <code>significantly</code> đứng trước được; loại <code>very, so, quite</code>. Câu chuẩn: <span class=\"lp-ex\">Parcel processing is significantly faster than at traditional depots.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">Our customer support hotline responds to urgent billing tickets just as _____ as the dedicated enterprise desk.</span>\n  (A) prompt &nbsp;|&nbsp; (B) promptness &nbsp;|&nbsp; (C) promptly &nbsp;|&nbsp; (D) more promptly<br>\n  <em>Đáp án:</em> <strong>(C) promptly</strong> — Che cặp <code>as ... as</code> đi, từ cần điền bổ nghĩa cho động từ thường <code>responds</code> → dùng trạng từ nguyên thể <code>promptly</code>. Câu chuẩn: <span class=\"lp-ex\">Our support hotline responds to urgent tickets as promptly as the enterprise desk.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">Leasing compact hybrid vans turned out to be _____ for inner-city deliveries than maintaining heavy diesel trucks.</span>\n  (A) economical &nbsp;|&nbsp; (B) more economical &nbsp;|&nbsp; (C) most economical &nbsp;|&nbsp; (D) as economical<br>\n  <em>Đáp án:</em> <strong>(B) more economical</strong> — Phía sau có <code>than</code> và đứng sau <code>to be</code> (cần tính từ) → chọn so sánh hơn của tính từ dài <code>more economical</code>. Câu chuẩn: <span class=\"lp-ex\">Leasing compact hybrid vans turned out to be more economical than diesel trucks.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">All non-essential visitor tours of the main assembly hall are suspended until _____ notice due to equipment upgrades.</span>\n  (A) far &nbsp;|&nbsp; (B) farther &nbsp;|&nbsp; (C) further &nbsp;|&nbsp; (D) furthest<br>\n  <em>Đáp án:</em> <strong>(C) further</strong> — Cụm cố định TOEIC là <code>until further notice</code> (cho đến khi có thông báo tiếp theo). Câu chuẩn: <span class=\"lp-ex\">All visitor tours are suspended until further notice due to equipment upgrades.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">The renovated second-floor auditorium offers nearly twice as _____ seating capacity as the original conference room.</span>\n  (A) many &nbsp;|&nbsp; (B) more &nbsp;|&nbsp; (C) most &nbsp;|&nbsp; (D) much<br>\n  <em>Đáp án:</em> <strong>(D) much</strong> — Trong cấu trúc so sánh gấp bội <code>twice as ... as</code>, danh từ <code>seating capacity</code> (sức chứa chỗ ngồi) là danh từ không đếm được → dùng <code>much</code>. Câu chuẩn: <span class=\"lp-ex\">The renovated auditorium offers twice as much seating capacity as the old room.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. So sánh Bằng (as ... as) & Bẫy chọn Tính từ vs Trạng từ",
        "bullets": [
          "Cấu trúc khẳng định: as + Adj/Adv + as; phủ định: not as/so + Adj/Adv + as.",
          "Mẹo chọn Adj hay Adv giữa as...as: Che hai chữ as đi và nhìn động từ phía trước! Sau be/seem/remain/become -> Tính từ (as reliable as); sau động từ thường (work, operate, respond) -> Trạng từ (as efficiently as).",
          "Cụm cố định: as soon as possible, twice as much/many as, as many as + số lượng."
        ]
      },
      {
        "heading": "2. So sánh Hơn & Bộ 6 từ nhấn mạnh 'vàng' (tránh bẫy VERY)",
        "bullets": [
          "Tính từ/Trạng từ ngắn (1 âm tiết hoặc 2 âm tiết đuôi -y): thêm -er (faster, lower, easier); từ dài: more/less + Adj/Adv (more affordable, more accurately).",
          "Bất quy tắc: good/well -> better; bad/badly -> worse; many/much -> more; little -> less; far -> farther/further (further information = thông tin thêm).",
          "Từ nhấn mạnh ĐƯỢC DÙNG trước So sánh hơn: much, far, even, still, a lot, slightly, significantly, considerably (much more efficient, far lower). TUYỆT ĐỐI KHÔNG dùng very, so, too, quite trước dạng so sánh hơn!"
        ]
      }
    ],
    "examples": [
      {
        "en": "The upgraded laser printer operates <b>far more quietly</b> than the previous office model.",
        "vi": "Máy in laser nâng cấp vận hành êm ái hơn nhiều so với mẫu văn phòng trước đây.",
        "note": "Bổ nghĩa cho động từ thường operates -> trạng từ more quietly; nhấn mạnh trước so sánh hơn dùng far (không dùng very)."
      },
      {
        "en": "Please submit the customs declaration <b>as promptly as</b> possible to avoid port fees.",
        "vi": "Vui lòng nộp tờ khai hải quan nhanh chóng nhất có thể để tránh phí cảng.",
        "note": "Động từ thường submit cần trạng từ promptly đặt giữa cặp as ... as."
      },
      {
        "en": "Maintenance costs for the new hybrid fleet are <b>significantly lower</b> than originally projected.",
        "vi": "Chi phí bảo trì cho đội xe hybrid mới thấp hơn đáng kể so với dự tính ban đầu.",
        "note": "Sau be (are) dùng tính từ so sánh hơn lower, được nhấn mạnh bằng trạng từ significantly."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The new warehouse is very larger than our old downtown storage unit.",
        "right": "The new warehouse is <b>much larger</b> (hoặc <b>far larger</b>) than our old downtown storage unit.",
        "exp": "Không bao giờ dùng very để nhấn mạnh cho so sánh hơn; phải thay bằng much, far, even hoặc significantly."
      },
      {
        "wrong": "The trainee completed the audit as accurate as the senior accountant.",
        "right": "The trainee completed the audit <b>as accurately as</b> the senior accountant.",
        "exp": "Che as...as đi, ta thấy bổ nghĩa cho động từ thường completed -> phải dùng trạng từ accurately, không dùng tính từ accurate."
      }
    ],
    "quiz": [
      {
        "q": "The redesigned customer portal loads _____ faster than the version launched two years ago.",
        "qVi": "Cổng thông tin khách hàng được thiết kế lại tải nhanh hơn _____ so với phiên bản ra mắt hai năm trước.",
        "opts": [
          "very",
          "more",
          "so",
          "much"
        ],
        "optsVi": [
          "rất (Adv mức độ)",
          "hơn (Phó từ so sánh)",
          "quá / rất (Adv mức độ)",
          "nhiều (Adv nhấn mạnh so sánh)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (much). Phía sau chỗ trống đã có so sánh hơn faster nên chỉ chọn trạng từ nhấn mạnh so sánh hơn là much. Loại A, C (very/so không đứng trước so sánh hơn) và B (thừa more với faster)."
      },
      {
        "q": "All regional branches are expected to process warranty claims as _____ as the headquarters team.",
        "qVi": "Tất cả chi nhánh khu vực được kỳ vọng xử lý yêu cầu bảo hành _____ như đội ngũ tại trụ sở chính.",
        "opts": [
          "efficient",
          "efficiently",
          "efficiency",
          "more efficiently"
        ],
        "optsVi": [
          "hiệu quả (Adj)",
          "một cách hiệu quả (Adv nguyên thể)",
          "hiệu suất (N)",
          "hiệu quả hơn (Adv so sánh hơn)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (efficiently). Che cặp as...as đi, từ cần điền bổ nghĩa cho động từ thường process -> dùng trạng từ dạng nguyên thể efficiently. Loại A (tính từ), C (danh từ) và D (không dùng more trong cấu trúc as...as)."
      },
      {
        "q": "This year's energy conservation program achieved _____ greater savings than the committee had anticipated.",
        "qVi": "Chương trình tiết kiệm năng lượng năm nay đã đạt mức tiết kiệm _____ lớn hơn mức ủy ban dự kiến.",
        "opts": [
          "too",
          "very",
          "even",
          "most"
        ],
        "optsVi": [
          "quá (Adv)",
          "rất (Adv)",
          "thậm chí còn (Adv nhấn mạnh so sánh)",
          "nhất (So sánh nhất)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (even). Trước tính từ so sánh hơn greater cần trạng từ nhấn mạnh (even greater: thậm chí còn lớn hơn). Loại B, A (không đi với so sánh hơn) và D (most dùng cho so sánh nhất)."
      },
      {
        "q": "Because the supplier offers bulk discounts, ordering directly from the factory is _____ than buying through distributors.",
        "qVi": "Vì nhà cung cấp có chiết khấu theo số lượng lớn, đặt hàng trực tiếp từ nhà máy _____ hơn mua qua nhà phân phối.",
        "opts": [
          "more economical",
          "economical",
          "most economical",
          "as economical"
        ],
        "optsVi": [
          "tiết kiệm chi phí hơn (Adj so sánh hơn)",
          "tiết kiệm chi phí (Adj nguyên thể)",
          "tiết kiệm chi phí nhất (Adj so sánh nhất)",
          "tiết kiệm ngang bằng (So sánh bằng)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (more economical). Có dấu hiệu than phía sau và tính từ dài economical (sau động từ nối is) -> chọn so sánh hơn more economical. Loại B (nguyên thể), C (so sánh nhất) và D (as...as không đi với than)."
      },
      {
        "q": "If you require _____ details regarding the internship stipend, please contact the human resources office.",
        "qVi": "Nếu bạn cần _____ thông tin chi tiết về phụ cấp thực tập, vui lòng liên hệ phòng nhân sự.",
        "opts": [
          "far",
          "more far",
          "furthest",
          "further"
        ],
        "optsVi": [
          "xa (Adj / Adv nguyên thể)",
          "xa hơn (more + far)",
          "xa nhất (So sánh nhất)",
          "thêm / bổ sung (So sánh hơn)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (further). Cụm cố định TOEIC là further details / further information (thông tin thêm/chi tiết thêm). Loại A (nguyên thể), C (so sánh nhất) và B (sai dạng so sánh của far)."
      },
      {
        "q": "The newly hired graphic designer proved to be just as _____ as the agency's senior creative directors.",
        "qVi": "Nhà thiết kế đồ họa mới tuyển đã chứng tỏ năng lực _____ ngang bằng với các giám đốc sáng tạo cấp cao của công ty.",
        "opts": [
          "resourcefully",
          "resourceful",
          "resourcefulness",
          "more resourceful"
        ],
        "optsVi": [
          "một cách tháo vát (Adv)",
          "tháo vát / giàu ý tưởng (Adj nguyên thể)",
          "sự tháo vát (N)",
          "tháo vát hơn (Adj so sánh hơn)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (resourceful). Sau động từ nối be (proved to be) và giữa cặp as...as cần tính từ dạng nguyên thể resourceful (tháo vát/nhiều ý tưởng). Loại A (trạng từ), C (danh từ) và D (không dùng more trong so sánh bằng)."
      }
    ]
  },
  {
    "id": "tg_21",
    "order": 21,
    "level": 2,
    "unitTitle": "Chặng 2 • Bị động, Hòa hợp S–V, To-V/V-ing & Liên từ (350–550)",
    "category": "So sánh",
    "partTag": "Part 5",
    "title": "So sánh Nhất & So sánh Kép",
    "speedTip": "Mẹo 5 giây: Thấy [the + _____] hoặc [sở hữu cách/tính từ sở hữu + _____] kèm phạm vi (in the region, of all, ever, in the company's history) -> chọn So sánh Nhất (-est / most); thấy [The + so sánh hơn..., the + so sánh hơn...] -> So sánh Kép.",
    "formula": "Nhất: the / one of the / our + Adj-est / most Adj (+ in/of/ever)  |  Kép: The + So sánh hơn + S1 + V1, the + So sánh hơn + S2 + V2",
    "summary": "So sánh Nhất (cực đại trong một tập hợp) và So sánh Kép (càng... càng...) là hai cấu trúc chốt điểm nhanh trong TOEIC Part 5. Chú ý đặc biệt ngoại lệ bỏ 'the' khi đã có tính từ sở hữu đứng trước so sánh nhất.",
    "lectureHtml": "<h2>1. Bản chất cốt lõi &amp; Phản xạ 5 giây trong phòng thi ETS</h2>\n<p>Sau So sánh Bằng và So sánh Hơn, bài thi TOEIC Part 5 tiếp tục kiểm tra hai cấu trúc so sánh đỉnh cao ở mức 450–600 điểm: <strong>So sánh Nhất (Superlatives)</strong> và <strong>So sánh Kép (Double &amp; Progressive Comparatives)</strong>. So sánh Nhất dùng để xác định đối tượng đứng đầu hoặc đứng cuối trong một tập hợp từ 3 đối tượng trở lên (<em>nhanh nhất, tiết kiệm nhất, bán chạy nhất</em>), còn So sánh Kép diễn tả mối quan hệ nhân quả đồng tiến giữa hai vế (<em>càng... càng...</em>) hoặc xu hướng tăng tiến liên tục (<em>càng ngày càng...</em>).</p>\n<p>Hai quy tắc phản xạ 5 giây giúp bạn xử lý gọn nhóm câu hỏi này ngay từ cái nhìn đầu tiên:</p>\n<ul>\n  <li><strong>Phản xạ So sánh Nhất:</strong> Thấy mạo từ <strong><code>the</code></strong> (hoặc cụm <code>one of the</code>, hoặc tính từ sở hữu <code>our / its / their / the firm's</code>) đứng ngay trước chỗ trống VÀ trong câu có <strong>Cụm phạm vi tập hợp</strong> (như <code>in the region, in the industry</code>, <code>of all, among the four, on record, ever</code>) → chọn ngay dạng So sánh Nhất (<strong><code>Adj-est / most Adj / least Adj</code></strong>)!</li>\n  <li><strong>Phản xạ So sánh Kép (<code>The ..., the ...</code>):</strong> Thấy cấu trúc đối xứng mở đầu vế câu bằng <strong><code>The + _____ + S1 + V1, the + so sánh hơn + S2 + V2</code></strong> → đừng thấy chữ <code>the</code> mà chọn nhầm So sánh Nhất! Ở cấu trúc \"càng... càng...\" này, cả hai vế BẮT BUỘC dùng dạng <strong>So sánh Hơn (<code>-er / more</code>)</strong>!</li>\n</ul>\n\n<h3>Bẫy chí mạng với Mạo từ <code>the</code> trước So sánh Nhất</h3>\n<p>Mặc dù công thức kinh điển là <code>the + Adj-est / most Adj</code>, đề thi ETS cực kỳ thích gài câu có <strong>Tính từ sở hữu (<code>our, its, their</code>)</strong> hoặc <strong>Sở hữu cách (<code>the company's, Asia's</code>)</strong> đứng ngay trước chỗ trống! Khi đó, theo quy tắc từ hạn định của tiếng Anh, bạn <strong>TUYỆT ĐỐI KHÔNG được chèn thêm chữ <code>the</code></strong> vào nữa. Ví dụ đúng: <span class=\"lp-ex\">The firm posted its highest annual revenue since 2018.</span> (chứ KHÔNG viết <del>its the highest</del>).</p>\n\n<h3>Mẹo kết hợp Nghe &amp; Đọc: Phát âm đuôi <code>-est</code> và cụm <code>most / least</code></h3>\n<p>Trong bài nghe Part 2–4 (đặc biệt ở các bài giới thiệu sản phẩm hoặc thông báo thành tích), hãy nghe kỹ các âm cuối và từ nhấn mạnh sau:</p>\n<ul>\n  <li>Đuôi <code>-est</code> đọc rõ là <span class=\"lp-ipa\">/ɪst/</span>: <span class=\"lp-ex\">fastest</span> (<span class=\"lp-ipa\">/ˈfæstɪst/</span>), <span class=\"lp-ex\">largest</span> (<span class=\"lp-ipa\">/ˈlɑːrdʒɪst/</span>), <span class=\"lp-ex\">earliest</span> (<span class=\"lp-ipa\">/ˈɜːrliɪst/</span>).</li>\n  <li>Phân biệt <span class=\"lp-ex\">most</span> (<span class=\"lp-ipa\">/moʊst/</span> — nhất) với <span class=\"lp-ex\">mostly</span> (<span class=\"lp-ipa\">/ˈmoʊstli/</span> — chủ yếu là) và <span class=\"lp-ex\">almost</span> (<span class=\"lp-ipa\">/ˈɔːlmoʊst/</span> — hầu như).</li>\n</ul>\n\n<h2>2. Ma trận Công thức So sánh Nhất &amp; So sánh Kép chuẩn ETS</h2>\n<p>Hãy nắm chắc toàn bộ 5 biến thể trong bảng ma trận dưới đây để không mắc bẫy đổi dạng hay thiếu danh từ số nhiều:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Cấu trúc</th>\n      <th>Công thức chuẩn ETS</th>\n      <th>Từ khóa / Dấu hiệu đi kèm</th>\n      <th>Ví dụ công sở chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><strong>So sánh Nhất cơ bản</strong></td>\n      <td><code>the + Adj/Adv-est</code> (ngắn)<br><code>the + most / least + Adj/Adv</code> (dài)</td>\n      <td><code>in the company / industry / world</code>, <code>of all</code>, <code>among...</code>, <code>ever</code>, <code>on record</code></td>\n      <td><span class=\"lp-ex\">This model offers the fastest printing speed in its class.</span><br>(Mẫu này có tốc độ in nhanh nhất trong phân khúc.)</td>\n    </tr>\n    <tr>\n      <td><strong>Một trong những... nhất</strong></td>\n      <td><code>one of the + So sánh nhất + N(SỐ NHIỀU)</code></td>\n      <td>Danh từ phía sau <strong>bắt buộc đếm được số nhiều</strong>; động từ chính chia số ít theo <code>one</code></td>\n      <td><span class=\"lp-ex\">Vanguard is one of the largest exporters in Southeast Asia.</span><br>(Vanguard là một trong những nhà xuất khẩu lớn nhất Đông Nam Á.)</td>\n    </tr>\n    <tr>\n      <td><strong>Bỏ <code>the</code> sau Sở hữu</strong></td>\n      <td><code>our / its / their / X's + Adj-est / most Adj</code></td>\n      <td>Không lặp lại <code>the</code> sau tính từ sở hữu</td>\n      <td><span class=\"lp-ex\">October was our busiest shipping month of the year.</span><br>(Tháng Mười là tháng giao hàng bận rộn nhất năm của chúng tôi.)</td>\n    </tr>\n    <tr>\n      <td><strong>Nhấn mạnh So sánh Nhất</strong></td>\n      <td><code>by far / easily / clearly + the + So sánh nhất</code></td>\n      <td><code>very</code> và <code>much</code> KHÔNG dùng trực tiếp kiểu này trước <code>the</code></td>\n      <td><span class=\"lp-ex\">This software is by far the most intuitive tool we tested.</span><br>(Phần mềm này vượt trội là công cụ trực quan nhất chúng tôi đã thử.)</td>\n    </tr>\n    <tr>\n      <td><strong>So sánh Kép đồng tiến</strong></td>\n      <td><code>The + So sánh hơn + S1 + V1,</code><br><code>the + So sánh hơn + S2 + V2</code></td>\n      <td>Nghĩa \"càng... càng...\"; hai vế tách bằng dấu phẩy</td>\n      <td><span class=\"lp-ex\">The earlier we book flights, the lower the airfare will be.</span><br>(Chúng ta đặt vé càng sớm, giá vé máy bay sẽ càng thấp.)</td>\n    </tr>\n    <tr>\n      <td><strong>So sánh Lũy tiến</strong></td>\n      <td><code>Adj-er and Adj-er</code><br><code>more and more + Adj/Adv</code></td>\n      <td>Nghĩa \"càng ngày càng...\"; thường đi với <code>become / grow / get</code></td>\n      <td><span class=\"lp-ex\">Cybersecurity audits are becoming more and more essential.</span><br>(Kiểm toán an ninh mạng đang trở nên ngày càng thiết yếu.)</td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Phân biệt tinh tế giữa <code>most + N</code>, <code>the most + Adj</code> và <code>mostly</code></h3>\n<ul>\n  <li><strong><code>the most + Adj/Adv</code> (So sánh nhất):</strong> Bắt buộc có <code>the</code> (trừ khi có sở hữu đứng trước) để chỉ mức độ cao nhất: <span class=\"lp-ex\">the most reliable vendor</span>.</li>\n  <li><strong><code>most + N(số nhiều / không đếm được)</code> (Hầu hết):</strong> Không có <code>the</code>, mang nghĩa \"phần lớn\": <span class=\"lp-ex\">Most employees prefer flexible hours.</span> (Nếu viết <code>most of the employees</code> thì phải thêm <code>of the</code>!).</li>\n  <li><strong><code>mostly</code> (Trạng từ = chủ yếu là / phần lớn):</strong> Đứng bổ nghĩa cho động từ, tính từ hoặc cụm giới từ: <span class=\"lp-ex\">Our clients are mostly mid-sized manufacturers.</span></li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Quảng cáo &amp; Báo cáo (Part 5–6–7)</h2>\n<p>Hiểu rõ So sánh Nhất và So sánh Kép giúp bạn nắm bắt chính xác điểm nhấn thuyết phục trong tài liệu kinh doanh:</p>\n<ul>\n  <li><strong>Trong Thư chào hàng &amp; Giới thiệu sản phẩm (Part 6–7):</strong> Các câu mở đầu tờ rơi quảng cáo hay dùng <code>one of the most + Adj + N(s)</code> hoặc <code>by far the + Adj-est</code> để khẳng định vị thế dẫn đầu: <span class=\"lp-ex\">Apex Cloud is widely regarded as one of the most secure storage platforms in the banking sector.</span></li>\n  <li><strong>Trong Chính sách khuyến khích đăng ký sớm / Chiết khấu số lượng (Part 5–7):</strong> Doanh nghiệp dùng cấu trúc So sánh Kép <code>The more..., the greater...</code> để giải thích cơ chế ưu đãi: <span class=\"lp-ex\">The more units a retailer orders per quarter, the steeper the wholesale discount becomes.</span></li>\n  <li><strong>Trong Báo cáo tài chính tổng kết (Part 6–7):</strong> Cụm <code>its strongest / our highest + N + on record / in history</code> xuất hiện thường xuyên để đánh dấu cột mốc kỷ lục mà không dùng mạo từ <code>the</code>.</li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS trong Part 5</h2>\n<p>Dưới đây là 4 dạng bẫy quen thuộc nhất của đề thi ETS khi kiểm tra So sánh Nhất và So sánh Kép:</p>\n\n<blockquote>\n  <strong>Bẫy 1 — Thấy <code>The</code> ở đầu câu liền chọn nhầm So sánh Nhất trong cấu trúc So sánh Kép</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The _____ our procurement team finalizes vendor contracts, the sooner warehouse stocking can begin.</span>\n  (A) quick &nbsp;|&nbsp; (B) quickest &nbsp;|&nbsp; (C) quicker &nbsp;|&nbsp; (D) more quick<br>\n  <strong>Mổ xẻ:</strong> Phía sau có dấu phẩy và vế đối xứng <code>the sooner ... can begin</code>. Đây là cấu trúc So sánh Kép (\"Càng sớm chốt hợp đồng, việc nhập kho càng bắt đầu sớm\"), nên cả hai vế đều bắt buộc dùng <strong>So sánh Hơn</strong>! Loại (B) so sánh nhất, loại (A) nguyên thể và (D) sai cấu tạo từ của tính từ ngắn <code>quick</code>. Đáp án đúng là <strong>(C) quicker</strong> (<span class=\"lp-ex\">The quicker our team finalizes contracts, the sooner stocking can begin.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Lặp thừa mạo từ <code>the</code> sau Tính từ sở hữu / Sở hữu cách</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">During the fourth quarter, our Tokyo flagship branch recorded its _____ monthly revenue since opening.</span>\n  (A) the highest &nbsp;|&nbsp; (B) higher &nbsp;|&nbsp; (C) highest &nbsp;|&nbsp; (D) high<br>\n  <strong>Mổ xẻ:</strong> Cụm <code>since opening</code> báo hiệu kỷ lục từ trước đến nay (So sánh Nhất). Nhiều bạn chọn vội (A) <code>the highest</code> theo phản xạ thuộc lòng mà quên nhìn từ đứng ngay trước chỗ trống là <strong><code>its</code></strong>! Đã có tính từ sở hữu <code>its</code> thì tuyệt đối bỏ <code>the</code>. Đáp án đúng là <strong>(C) highest</strong> (<span class=\"lp-ex\">Our Tokyo branch recorded its highest monthly revenue since opening.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Dùng nhầm <code>very / much</code> thay cho <code>by far</code> trước <code>the + So sánh nhất</code></strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Among the five accounting packages reviewed by IT, LedgerPro is _____ the easiest for newcomers to learn.</span>\n  (A) very &nbsp;|&nbsp; (B) much more &nbsp;|&nbsp; (C) by far &nbsp;|&nbsp; (D) too<br>\n  <strong>Mổ xẻ:</strong> Đứng ngay sau chỗ trống là <code>the easiest</code> (So sánh Nhất). <code>Very</code> và <code>too</code> không nhấn mạnh trước <code>the + Adj-est</code>; <code>much more</code> lại thừa dạng so sánh hơn. Chỉ có cụm <strong>(C) by far</strong> đứng ngay trước <code>the + So sánh nhất</code> để nhấn mạnh mức độ vượt trội (<span class=\"lp-ex\">LedgerPro is by far the easiest accounting package to learn.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Sai cấu tạo So sánh Lũy tiến (<code>more and more + từ ngắn</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Finding affordable warehouse space near the metropolitan port has become _____ over the past five years.</span>\n  (A) harder and harder &nbsp;|&nbsp; (B) more and more hard &nbsp;|&nbsp; (C) hardest and hardest &nbsp;|&nbsp; (D) the harder<br>\n  <strong>Mổ xẻ:</strong> Tính từ ngắn 1 âm tiết <code>hard</code> khi lặp lũy tiến (\"càng ngày càng khó\") phải chia đuôi <code>-er</code> ở cả hai bên: <strong>(A) harder and harder</strong> (<span class=\"lp-ex\">Finding affordable warehouse space has become harder and harder.</span>). Loại (B) vì không dùng <code>more</code> cho <code>hard</code>, loại (C) vì không lặp so sánh nhất.\n</blockquote>\n\n<h2>5. Bảng 10 Cụm So sánh Nhất &amp; So sánh Kép hay gặp trong TOEIC</h2>\n<p>Ghi nhớ nhanh 10 cấu trúc chuẩn xác dưới đây giúp bạn vừa viết đúng ngữ pháp vừa nhận diện nhanh đáp án Part 5–6:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Mẫu cụm chuẩn ETS</th>\n      <th>Ý nghĩa công sở</th>\n      <th>Điểm cần lưu ý</th>\n      <th>Ví dụ thực tế</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><code>one of the most + Adj + N(s)</code></td>\n      <td>một trong những... nhất</td>\n      <td>Danh từ cuối luôn ở số nhiều</td>\n      <td><span class=\"lp-ex\">It is one of the most reliable suppliers in Europe.</span></td>\n    </tr>\n    <tr>\n      <td><code>the + Adj-est + N + on record</code></td>\n      <td>... nhất từng được ghi nhận</td>\n      <td>Dấu hiệu phạm vi quá khứ–hiện tại</td>\n      <td><span class=\"lp-ex\">Last month saw the strongest retail growth on record.</span></td>\n    </tr>\n    <tr>\n      <td><code>by far the most + Adj</code></td>\n      <td>vượt trội nhất</td>\n      <td>Cụm nhấn mạnh độc quyền</td>\n      <td><span class=\"lp-ex\">Solar panels remain by far the most popular option.</span></td>\n    </tr>\n    <tr>\n      <td><code>the second / third largest + N</code></td>\n      <td>lớn thứ hai / thứ ba</td>\n      <td>Số thứ tự kẹp giữa <code>the</code> và <code>-est</code></td>\n      <td><span class=\"lp-ex\">Osaka hosts our second largest distribution center.</span></td>\n    </tr>\n    <tr>\n      <td><code>its / our + best / highest + N</code></td>\n      <td>tốt nhất / cao nhất của chúng tôi</td>\n      <td>Không chèn <code>the</code> sau sở hữu</td>\n      <td><span class=\"lp-ex\">The airline posted its lowest cancellation rate yet.</span></td>\n    </tr>\n    <tr>\n      <td><code>The sooner..., the better</code></td>\n      <td>càng sớm càng tốt</td>\n      <td>Dạng rút gọn tự nhiên</td>\n      <td><span class=\"lp-ex\">The sooner you confirm travel dates, the better.</span></td>\n    </tr>\n    <tr>\n      <td><code>The more..., the greater...</code></td>\n      <td>càng nhiều..., càng lớn...</td>\n      <td>So sánh kép đi kèm danh từ</td>\n      <td><span class=\"lp-ex\">The more feedback we gather, the greater our insight.</span></td>\n    </tr>\n    <tr>\n      <td><code>more and more + Adj</code></td>\n      <td>ngày càng trở nên...</td>\n      <td>Dành cho tính từ dài (2+ âm tiết)</td>\n      <td><span class=\"lp-ex\">Remote teamwork is becoming more and more common.</span></td>\n    </tr>\n    <tr>\n      <td><code>at the very least / at most</code></td>\n      <td>ít nhất / tối đa là</td>\n      <td>Cụm trạng từ giới hạn số lượng</td>\n      <td><span class=\"lp-ex\">The software migration will take three days at most.</span></td>\n    </tr>\n    <tr>\n      <td><code>the least expensive option</code></td>\n      <td>lựa chọn ít tốn kém nhất</td>\n      <td>So sánh nhất chiều giảm (tích cực về giá)</td>\n      <td><span class=\"lp-ex\">Rail freight proved the least expensive option overall.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người học Việt Nam</h2>\n<p>Dưới đây là 5 lỗi phổ biến nhất mà người học Việt Nam hay gặp phải khi dùng So sánh Nhất và So sánh Kép:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai phổ biến</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp cần sửa</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ Hanoi is one of the fastest-growing city in Asia.</del></td>\n      <td><span class=\"lp-ex\">Hanoi is one of the fastest-growing cities in Asia.</span></td>\n      <td>Sau <code>one of the + so sánh nhất</code>, danh từ đếm được bắt buộc phải chia số nhiều (<code>cities</code>).</td>\n    </tr>\n    <tr>\n      <td><del>❌ Our firm reported its the lowest defect rate ever.</del></td>\n      <td><span class=\"lp-ex\">Our firm reported its lowest defect rate ever.</span></td>\n      <td>Không dùng mạo từ <code>the</code> khi phía trước đã có tính từ sở hữu <code>its / our / their</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ The fastest you submit the form, the sooner we pay.</del></td>\n      <td><span class=\"lp-ex\">The faster you submit the form, the sooner we pay.</span></td>\n      <td>So sánh kép \"càng... càng...\" bắt buộc dùng So sánh Hơn ở cả hai vế (<code>faster</code>), không dùng <code>fastest</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ This printer is very the most durable model here.</del></td>\n      <td><span class=\"lp-ex\">This printer is by far the most durable model here.</span></td>\n      <td>Không đặt <code>very</code> đứng trước <code>the + so sánh nhất</code>; dùng <code>by far</code> hoặc đặt <code>very</code> vào giữa: <code>the very best</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Competition is getting more and more fierce.</del></td>\n      <td><span class=\"lp-ex\">Competition is getting fiercer and fiercer.</span></td>\n      <td><code>Fierce</code> là tính từ 1 âm tiết nên so sánh lũy tiến chuẩn viết là <code>fiercer and fiercer</code>.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<p>Mỗi khi gặp câu hỏi Part 5 liên quan đến So sánh Nhất hoặc So sánh Kép, hãy kiểm tra tuần tự 3 bước sau:</p>\n<ol>\n  <li><strong>Bước 1 — Xác định Khung câu:</strong> Có cặp <code>The ..., the ...</code> (hai vế tách bởi dấu phẩy)? → Khóa ngay <strong>So sánh Kép (<code>-er / more</code>)</strong>. Có phạm vi tập hợp (<code>of all, among, in the industry, on record, ever</code>) + từ hạn định (<code>the / our / company's</code>)? → Khóa ngay <strong>So sánh Nhất (<code>-est / most / least</code>)</strong>.</li>\n  <li><strong>Bước 2 — Kiểm tra bẫy Mạo từ <code>the</code> và Danh từ số nhiều:</strong> Nếu trước chỗ trống đã có <code>our / its / company's</code> → chọn phương án KHÔNG có <code>the</code>. Nếu có <code>one of the + so sánh nhất + _____</code> → chọn danh từ số nhiều.</li>\n  <li><strong>Bước 3 — Kiểm tra Từ loại và Từ nhấn mạnh:</strong> Đứng sau động từ thường dùng Trạng từ (<code>the most efficiently</code>), đứng trước danh từ hoặc sau <code>be</code> dùng Tính từ; nhấn mạnh So sánh Nhất dùng <code>by far</code>.</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">Among the six logistics bids evaluated by the committee, Atlas Freight submitted the _____ cost breakdown.</span>\n  (A) comprehensive &nbsp;|&nbsp; (B) more comprehensive &nbsp;|&nbsp; (C) most comprehensive &nbsp;|&nbsp; (D) comprehensively<br>\n  <em>Đáp án:</em> <strong>(C) most comprehensive</strong> — Cụm phạm vi <code>Among the six logistics bids</code> kết hợp mạo từ <code>the</code> phía trước đòi hỏi So sánh Nhất cho tính từ dài <code>comprehensive</code>. Câu chuẩn: <span class=\"lp-ex\">Atlas Freight submitted the most comprehensive cost breakdown.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">The _____ technicians calibrate the packaging sensors, the fewer defective cartons leave the assembly line.</span>\n  (A) carefully &nbsp;|&nbsp; (B) most carefully &nbsp;|&nbsp; (C) more carefully &nbsp;|&nbsp; (D) careful<br>\n  <em>Đáp án:</em> <strong>(C) more carefully</strong> — Cấu trúc So sánh Kép <code>The ..., the fewer...</code> bổ nghĩa cho động từ thường <code>calibrate</code> → cần trạng từ so sánh hơn <code>more carefully</code>. Câu chuẩn: <span class=\"lp-ex\">The more carefully technicians calibrate the sensors, the fewer defective cartons leave the line.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">Thanks to brisk holiday demand in Europe, the retailer achieved its _____ fourth-quarter profit in twenty years.</span>\n  (A) strong &nbsp;|&nbsp; (B) stronger &nbsp;|&nbsp; (C) strongest &nbsp;|&nbsp; (D) the strongest<br>\n  <em>Đáp án:</em> <strong>(C) strongest</strong> — Phạm vi <code>in twenty years</code> cần So sánh Nhất, và vì đã có tính từ sở hữu <code>its</code> đứng ngay trước chỗ trống nên KHÔNG lặp lại <code>the</code>. Câu chuẩn: <span class=\"lp-ex\">The retailer achieved its strongest fourth-quarter profit in twenty years.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">The newly renovated harbor hotel is widely considered one of the _____ conference venues on the west coast.</span>\n  (A) prestigious &nbsp;|&nbsp; (B) more prestigious &nbsp;|&nbsp; (C) most prestigious &nbsp;|&nbsp; (D) prestige<br>\n  <em>Đáp án:</em> <strong>(C) most prestigious</strong> — Khung chuẩn <code>one of the + so sánh nhất + N(nhiều)</code> kết hợp cụm phạm vi <code>on the west coast</code>. Câu chuẩn: <span class=\"lp-ex\">The harbor hotel is one of the most prestigious conference venues on the west coast.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">Of all the prototypes tested during the winter trial, the lithium-iron model proved _____ the most dependable in sub-zero weather.</span>\n  (A) very &nbsp;|&nbsp; (B) by far &nbsp;|&nbsp; (C) much more &nbsp;|&nbsp; (D) too<br>\n  <em>Đáp án:</em> <strong>(B) by far</strong> — Trước cụm So sánh Nhất <code>the most dependable</code> chỉ dùng từ nhấn mạnh <code>by far</code> (vượt trội hẳn). Câu chuẩn: <span class=\"lp-ex\">The lithium-iron model proved by far the most dependable in sub-zero weather.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. So sánh Nhất (Superlatives) & Dấu hiệu nhận diện 5 giây",
        "bullets": [
          "Cấu trúc: the + Adj/Adv-est (từ ngắn) hoặc the + most/least + Adj/Adv (từ dài). Ví dụ: the fastest delivery, the most cost-effective solution.",
          "Dấu hiệu phạm vi cực hay gặp: in the industry, in the company's history, of all the candidates, among all branches, ever recorded, one of the + so sánh nhất + N số nhiều.",
          "Bẫy lược bỏ THE: Khi trước so sánh nhất ĐÃ CÓ tính từ sở hữu (our, its, their) hoặc sở hữu cách (the firm's), KHÔNG thêm the (our highest revenue, KHÔNG viết our the highest revenue)."
        ]
      },
      {
        "heading": "2. So sánh Kép (Double Comparatives) & Cụm nhấn mạnh so sánh nhất",
        "bullets": [
          "So sánh kép đồng tiến (Càng... càng...): The + so sánh hơn + S + V, the + so sánh hơn + S + V (The earlier you register, the lower the tuition fee will be).",
          "So sánh lũy tiến (Càng ngày càng...): Adj-er and Adj-er / more and more + Adj (Demand is becoming more and more competitive).",
          "Nhấn mạnh trước So sánh nhất: by far / easily / clearly + the + so sánh nhất (by far the most reliable supplier)."
        ]
      }
    ],
    "examples": [
      {
        "en": "The Solaris X5 is by far <b>the most durable</b> commercial coffee brewer in our catalog.",
        "vi": "Solaris X5 chắc chắn là máy pha cà phê thương mại bền bỉ nhất trong danh mục của chúng tôi.",
        "note": "Phạm vi in our catalog + nhấn mạnh by far -> dùng so sánh nhất the most durable."
      },
      {
        "en": "Last quarter marked the automaker's <b>strongest</b> export performance since 2015.",
        "vi": "Quý trước đánh dấu kết quả xuất khẩu mạnh mẽ nhất của hãng xe kể từ năm 2015.",
        "note": "Đã có sở hữu cách the automaker's phía trước nên không dùng the trước strongest."
      },
      {
        "en": "<b>The sooner</b> the warehouse confirms inventory counts, <b>the faster</b> we can dispatch client orders.",
        "vi": "Kho xác nhận số lượng tồn kho càng sớm, chúng tôi có thể giao đơn hàng cho khách càng nhanh.",
        "note": "Cấu trúc so sánh kép: The + sooner ..., the + faster ... (càng sớm... càng nhanh)."
      }
    ],
    "pitfalls": [
      {
        "wrong": "This is one of the most popular training seminar offered by our institute.",
        "right": "This is one of <b>the most popular training seminars</b> offered by our institute.",
        "exp": "Sau cấu trúc one of the + so sánh nhất, danh từ đếm được bắt buộc phải ở dạng số nhiều (seminars)."
      },
      {
        "wrong": "The company reported its the highest quarterly profit in ten years.",
        "right": "The company reported <b>its highest</b> quarterly profit in ten years.",
        "exp": "Không dùng đồng thời tính từ sở hữu (its) và mạo từ the trước dạng so sánh nhất."
      }
    ],
    "quiz": [
      {
        "q": "Among all the logistics proposals submitted this month, Apex Freight offered the _____ delivery rate.",
        "qVi": "Nhân viên hoàn thành các học phần tuân thủ trực tuyến càng _____, chi nhánh càng sớm nhận được chứng nhận hằng năm.",
        "opts": [
          "competitive",
          "more competitive",
          "most competitive",
          "competitively"
        ],
        "optsVi": [
          "sớm hơn (So sánh hơn)",
          "sớm (Adj / Adv nguyên thể)",
          "sớm nhất (So sánh nhất)",
          "sớm hơn (more + early)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (most competitive). Cụm phạm vi Among all the logistics proposals và mạo từ the phía trước báo hiệu So sánh nhất -> most competitive. Loại A (nguyên thể), B (so sánh hơn) và D (trạng từ)."
      },
      {
        "q": "The _____ employees complete the online compliance modules, the sooner the branch receives its annual certification.",
        "qVi": "Tháp Harborview được công nhận rộng rãi là một trong những tổ hợp văn phòng _____ trong khu vực đô thị.",
        "opts": [
          "earlier",
          "early",
          "earliest",
          "more early"
        ],
        "optsVi": [
          "sáng tạo / đổi mới (Adj nguyên thể)",
          "sáng tạo nhất (Adj so sánh nhất)",
          "sáng tạo hơn (Adj so sánh hơn)",
          "sự đổi mới (N)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (earlier). Đây là cấu trúc So sánh kép (The + so sánh hơn ..., the sooner ...), nên vế đầu cần so sánh hơn của early là earlier. Loại B (nguyên thể), C (so sánh nhất) và D (sai cấu tạo từ)."
      },
      {
        "q": "Harborview Tower is widely recognized as one of the _____ office complexes in the metropolitan area.",
        "qVi": "Trong số tất cả đề xuất hậu cần được nộp trong tháng này, Apex Freight đã đưa ra mức cước giao hàng _____.",
        "opts": [
          "innovative",
          "most innovative",
          "more innovative",
          "innovation"
        ],
        "optsVi": [
          "cạnh tranh (Adj nguyên thể)",
          "cạnh tranh hơn (Adj so sánh hơn)",
          "cạnh tranh nhất (Adj so sánh nhất)",
          "một cách cạnh tranh (Adv)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (most innovative). Cấu trúc kinh điển one of the + so sánh nhất + N số nhiều (office complexes) + in the metropolitan area. Loại A (nguyên thể), C (so sánh hơn) và D (danh từ)."
      },
      {
        "q": "Last month's product launch generated the company's _____ single-day online revenue on record.",
        "qVi": "Buổi ra mắt sản phẩm tháng trước đã tạo ra doanh thu trực tuyến trong một ngày _____ từng được ghi nhận của công ty.",
        "opts": [
          "high",
          "higher",
          "the highest",
          "highest"
        ],
        "optsVi": [
          "cao (Adj nguyên thể)",
          "cao hơn (Adj so sánh hơn)",
          "cao nhất (the + Adj-est)",
          "cao nhất (Adj-est)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (highest). Cụm on record (từng ghi nhận) chỉ so sánh nhất; vì đã có sở hữu cách the company's đứng ngay trước chỗ trống nên KHÔNG lặp lại mạo từ the -> chọn highest. Loại C (thừa the), A và B (không phải so sánh nhất)."
      },
      {
        "q": "Customer demand for rechargeable cordless tools has grown _____ over the last several quarters.",
        "qVi": "Nhu cầu của khách hàng đối với dụng cụ không dây sạc lại được đã tăng _____ trong vài quý vừa qua.",
        "opts": [
          "stronger and stronger",
          "more and more strong",
          "strongest and strongest",
          "the stronger"
        ],
        "optsVi": [
          "ngày càng mạnh hơn (Adj-er and Adj-er)",
          "ngày càng mạnh (more and more + Adj)",
          "mạnh nhất (Adj-est and Adj-est)",
          "cái mạnh hơn (the + Adj-er)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (stronger and stronger). Tính từ ngắn strong dùng cấu trúc so sánh lũy tiến Adj-er and Adj-er (ngày càng mạnh hơn). Loại B (strong không dùng more), C (không dùng so sánh nhất lặp) và D (sai cấu trúc)."
      },
      {
        "q": "Of the four regional retail hubs, the Nagoya flagship store recorded _____ the lowest staff turnover rate.",
        "qVi": "Trong bốn trung tâm bán lẻ khu vực, cửa hàng chủ lực tại Nagoya ghi nhận tỷ lệ nghỉ việc của nhân viên thấp nhất _____.",
        "opts": [
          "much more",
          "very",
          "by far",
          "too"
        ],
        "optsVi": [
          "hơn nhiều (Nhấn mạnh so sánh hơn)",
          "rất (Adv mức độ)",
          "vượt trội hẳn (Nhấn mạnh so sánh nhất)",
          "quá (Adv mức độ)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (by far). Trước so sánh nhất (the lowest) dùng cụm nhấn mạnh by far (vượt trội hẳn). Loại B, D (very/too không nhấn mạnh so sánh nhất) và A (much more thừa so sánh hơn)."
      }
    ]
  },
  {
    "id": "tg_22",
    "order": 22,
    "level": 2,
    "unitTitle": "Chặng 2 • Bị động, Hòa hợp S–V, To-V/V-ing & Liên từ (350–550)",
    "category": "Liên từ & Giới từ",
    "partTag": "Part 5–6",
    "title": "Liên từ kết hợp (FANBOYS) & Tương quan (both...and, not only...but also)",
    "speedTip": "Mẹo 5 giây: Thấy một nửa cặp liên từ tương quan xuất hiện trong câu (and -> chọn both; or -> chọn either; nor -> chọn neither; but also -> chọn not only) là chốt đáp án trong 3 giây! Luôn kiểm tra cấu trúc song song hai vế (N với N, V với V, Adj với Adj).",
    "formula": "FANBOYS: for, and, nor, but, or, yet, so  |  Cặp: both A and B | either A or B | neither A nor B | not only A but (also) B | whether A or B",
    "summary": "Liên từ kết hợp và Liên từ tương quan theo cặp là nhóm câu hỏi cực dễ ăn điểm trọn vẹn trong TOEIC Part 5–6. Chỉ cần thuộc đúng 5 cặp tương quan cố định và nguyên tắc đồng dạng song song giữa vế A và vế B.",
    "lectureHtml": "<h2>1. Bản chất cốt lõi &amp; Phản xạ 5 giây trong phòng thi ETS</h2>\n<p>Liên từ kết hợp (<strong>Coordinating Conjunctions — bộ 7 chữ FANBOYS</strong>) và Liên từ tương quan theo cặp (<strong>Correlative Conjunctions</strong>) là hai nhóm câu hỏi giúp thí sinh gỡ điểm siêu nhanh trong TOEIC Part 5 và Part 6. Thay vì phải suy luận ngữ nghĩa phức tạp, phần lớn câu hỏi thuộc chuyên đề này kiểm tra <strong>đúng cặp liên từ cố định</strong> và <strong>quy tắc cấu trúc song song (Parallelism)</strong> giữa các thành phần được nối với nhau.</p>\n<p>Hai quy tắc phản xạ 5 giây dưới đây sẽ giúp bạn giải quyết phần lớn câu hỏi trong nháy mắt:</p>\n<ul>\n  <li><strong>Phản xạ 1 (Bắt cặp tương quan 3 giây):</strong> Thấy một nửa cặp liên từ xuất hiện ở vế còn lại của câu → chốt ngay nửa kia! Cụ thể: thấy <code>and</code> → chọn <strong><code>both</code></strong>; thấy <code>or</code> → chọn <strong><code>either</code></strong> (hoặc <strong><code>whether</code></strong> nếu mang nghĩa \"liệu... hay...\"); thấy <code>nor</code> → chọn <strong><code>neither</code></strong>; thấy <code>but (also)</code> → chọn <strong><code>not only</code></strong>!</li>\n  <li><strong>Phản xạ 2 (Quy tắc Song song của FANBOYS):</strong> Khi thấy liên từ <code>and, but, or</code> nối chuỗi liệt kê hoặc hai vế cân bằng (<code>A, B, and _____</code> hoặc <code>both A and _____</code>), thành phần đứng sau liên từ <strong>BẮT BUỘC đồng dạng 100% về từ loại/ngữ pháp</strong> với thành phần đứng trước: Danh từ nối Danh từ, Tính từ nối Tính từ, <code>V-ing</code> nối <code>V-ing</code>, <code>to-V</code> nối <code>to-V</code>!</li>\n</ul>\n\n<h3>Lưu ý đặc biệt với hai từ dễ gây nhiễu trong bộ FANBOYS: <code>for</code> và <code>yet</code></h3>\n<p>Nhiều thí sinh chỉ quen nghĩa phổ thông của <code>for</code> (\"cho/vì\" là giới từ) và <code>yet</code> (\"vẫn chưa\" là trạng từ), nên hay bỏ sót khi chúng đóng vai trò Liên từ kết hợp đứng sau dấu phẩy nối hai mệnh đề độc lập:</p>\n<ul>\n  <li><strong><code>, for + S + V</code>:</strong> Nghĩa trang trọng là <strong>\"bởi vì\"</strong> (tương đương <code>because</code> nhưng luôn đứng giữa câu sau dấu phẩy): <span class=\"lp-ex\">The shipment arrived late, for severe fog delayed the cargo plane.</span></li>\n  <li><strong><code>, yet + S + V</code>:</strong> Nghĩa tương phản là <strong>\"nhưng / tuy nhiên\"</strong> (tương đương <code>but</code>): <span class=\"lp-ex\">The compact printer is inexpensive, yet it delivers sharp laser text.</span></li>\n</ul>\n\n<h3>Mẹo kết hợp Nghe &amp; Đọc: Phân biệt cặp âm <code>neither / whether / weather</code></h3>\n<ul>\n  <li><span class=\"lp-ex\">whether</span> (<span class=\"lp-ipa\">/ˈweðər/</span>) đồng âm hoàn toàn với <span class=\"lp-ex\">weather</span> (<span class=\"lp-ipa\">/ˈweðər/</span> — thời tiết) trong giọng Mỹ phổ thông! Khi nghe Part 2–3, dựa vào ngữ cảnh có chữ <code>or / or not</code> phía sau để nhận ra ngay liên từ <code>whether</code>.</li>\n  <li><span class=\"lp-ex\">neither</span> (<span class=\"lp-ipa\">/ˈniːðər/</span>) luôn kéo theo <span class=\"lp-ex\">nor</span> (<span class=\"lp-ipa\">/nɔːr/</span>); chú ý đừng nhầm giữa <span class=\"lp-ex\">nor</span> và <span class=\"lp-ex\">or</span> khi nghe lướt nhanh.</li>\n</ul>\n\n<h2>2. Ma trận 7 Liên từ FANBOYS &amp; 5 Cặp Tương quan chuẩn ETS</h2>\n<p>Bảng ma trận dưới đây tổng hợp đầy đủ chức năng, dấu câu và cách chia động từ của cả hai nhóm liên từ:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Nhóm / Từ khóa</th>\n      <th>Nghĩa &amp; Chức năng</th>\n      <th>Quy tắc Ngữ pháp &amp; Dấu câu</th>\n      <th>Ví dụ công sở chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><strong>F</strong> — <code>for</code></td>\n      <td>bởi vì (nêu lý do)</td>\n      <td><code>S1 + V1, for + S2 + V2</code> (chỉ đứng giữa câu)</td>\n      <td><span class=\"lp-ex\">We hired two interns, for call volume doubled in May.</span></td>\n    </tr>\n    <tr>\n      <td><strong>A</strong> — <code>and</code></td>\n      <td>và (bổ sung song song)</td>\n      <td>Nối từ/cụm đồng dạng hoặc 2 mệnh đề</td>\n      <td><span class=\"lp-ex\">The portal tracks inventory and generates invoices.</span></td>\n    </tr>\n    <tr>\n      <td><strong>N</strong> — <code>nor</code></td>\n      <td>cũng không</td>\n      <td>Nối 2 ý phủ định (đảo ngữ nếu nối 2 mệnh đề)</td>\n      <td><span class=\"lp-ex\">Neither staff nor guests may enter the lab after hours.</span></td>\n    </tr>\n    <tr>\n      <td><strong>B</strong> — <code>but</code> / <strong>Y</strong> — <code>yet</code></td>\n      <td>nhưng / tuy nhiên</td>\n      <td>Nối 2 ý tương phản trực tiếp</td>\n      <td><span class=\"lp-ex\">Tuition is modest, yet the workshop covers deep skills.</span></td>\n    </tr>\n    <tr>\n      <td><strong>O</strong> — <code>or</code></td>\n      <td>hoặc / nếu không thì</td>\n      <td>Nối lựa chọn hoặc cảnh báo hệ quả</td>\n      <td><span class=\"lp-ex\">Submit the form by Friday, or access will be paused.</span></td>\n    </tr>\n    <tr>\n      <td><strong>S</strong> — <code>so</code></td>\n      <td>vì vậy / cho nên</td>\n      <td>Nêu kết quả (không dùng chung câu với <code>because</code>)</td>\n      <td><span class=\"lp-ex\">The hall was full, so we opened an overflow room.</span></td>\n    </tr>\n    <tr>\n      <td><code>both A and B</code></td>\n      <td>cả A lẫn B</td>\n      <td>A và B song song; làm chủ ngữ → <strong>V số nhiều</strong></td>\n      <td><span class=\"lp-ex\">Both durability and price influence corporate buyers.</span></td>\n    </tr>\n    <tr>\n      <td><code>either A or B</code></td>\n      <td>hoặc A hoặc B</td>\n      <td>Đưa 2 lựa chọn; làm chủ ngữ → V chia theo <strong>B</strong></td>\n      <td><span class=\"lp-ex\">Payment is accepted either online or at the counter.</span></td>\n    </tr>\n    <tr>\n      <td><code>neither A nor B</code></td>\n      <td>không A cũng không B</td>\n      <td>Động từ chia khẳng định theo <strong>B</strong> (không thêm <code>not</code>)</td>\n      <td><span class=\"lp-ex\">The report was neither accurate nor timely.</span></td>\n    </tr>\n    <tr>\n      <td><code>not only A but (also) B</code></td>\n      <td>không những A mà còn B</td>\n      <td>Chữ <code>also</code> có thể lược bỏ; V chia theo <strong>B</strong></td>\n      <td><span class=\"lp-ex\">The update not only fixes bugs but also boosts speed.</span></td>\n    </tr>\n    <tr>\n      <td><code>whether A or B</code></td>\n      <td>dù A hay B / liệu A hay B</td>\n      <td>Dùng thay <code>if</code> khi có <code>or</code> hoặc đứng đầu câu</td>\n      <td><span class=\"lp-ex\">The warranty applies whether you buy online or in store.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Bẫy tinh vi về Vị trí đặt cặp Tương quan (Thử thách tính Song song)</h3>\n<p>Một lỗi rất hay gặp trong bài kiểm tra song song là đặt từ mở đầu cặp <code>both / either / not only</code> <strong>lệch vị trí</strong> so với vế thứ hai:</p>\n<ul>\n  <li><strong>Sai vị trí:</strong> <del>The plan will not only cut waste but also saves electricity.</del> (Vế 1 sau <code>not only</code> là <code>cut</code> nguyên mẫu sau <code>will</code>, nhưng vế 2 sau <code>but also</code> lại chia <code>saves</code> — lệch dạng!).</li>\n  <li><strong>Đúng vị trí:</strong> <span class=\"lp-ex\">The plan will not only cut waste but also save electricity.</span> (Hai động từ nguyên mẫu song song <code>cut</code> và <code>save</code> cùng đi sau <code>will</code>!).</li>\n  <li>Tương tự, nếu giới từ đứng trước <code>either</code> (<span class=\"lp-ex\">in either London or Paris</span>), thì sau <code>or</code> không cần lặp lại <code>in</code>; nhưng nếu giới từ đặt SAU <code>either</code> (<span class=\"lp-ex\">either in London or in Paris</span>), thì sau <code>or</code> phải có <code>in</code> tương ứng!</li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Thông báo &amp; Hợp đồng (Part 5–6–7)</h2>\n<p>Trong văn bản thương mại, các liên từ kết hợp và tương quan giúp diễn đạt quy trình chọn lựa, quyền lợi kép và điều kiện chính xác:</p>\n<ul>\n  <li><strong>Trong Hướng dẫn thanh toán &amp; Đăng ký (Part 5–6):</strong> Cặp <code>either...or</code> và <code>both...and</code> xuất hiện liên tục để chỉ các kênh giao dịch hoặc bộ hồ sơ cần nộp: <span class=\"lp-ex\">Candidates must submit both a detailed resume and two professional reference letters.</span></li>\n  <li><strong>Trong Quảng cáo tính năng &amp; Giới thiệu giải pháp (Part 6–7):</strong> Cặp <code>not only...but also</code> giúp nhấn mạnh giá trị gia tăng của sản phẩm mới: <span class=\"lp-ex\">Our smart thermostat not only reduces winter heating expenses but also monitors indoor air humidity.</span></li>\n  <li><strong>Trong Chính sách bảo hành &amp; Quy định chung (Part 7):</strong> Cấu trúc <code>whether A or B</code> bao phủ mọi tình huống xảy ra để tránh kẽ hở pháp lý: <span class=\"lp-ex\">Whether traveling domestically or abroad, employees must retain itemized hotel invoices.</span></li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS trong Part 5</h2>\n<p>Dưới đây là 4 cái bẫy phổ biến nhất mà đề thi TOEIC hay đặt vào chuyên đề Liên từ kết hợp và Tương quan:</p>\n\n<blockquote>\n  <strong>Bẫy 1 — Thử thách Cấu trúc Song song trong chuỗi liệt kê 3 thành phần</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The orientation program covers workplace ergonomics, emergency evacuation procedures, and _____ confidential client data.</span>\n  (A) protect &nbsp;|&nbsp; (B) protected &nbsp;|&nbsp; (C) protecting &nbsp;|&nbsp; (D) protection<br>\n  <strong>Mổ xẻ:</strong> Nhìn hai thành phần trước chữ <code>and</code> sau động từ <code>covers</code>: <code>workplace ergonomics</code> (Cụm danh từ) và <code>emergency evacuation procedures</code> (Cụm danh từ). Vậy thành phần thứ 3 cũng phải mang chức năng Danh từ để làm tân ngữ cho <code>covers</code>! Tuy nhiên, ngay sau chỗ trống lại có <strong>tân ngữ trực tiếp <code>confidential client data</code></strong> (không có <code>of</code>), nên loại danh từ thuần (D) <code>protection</code> và chọn danh động từ <strong>(C) protecting</strong> (<span class=\"lp-ex\">The orientation program covers workplace ergonomics, evacuation procedures, and protecting client data.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Bẫy nhầm cặp <code>either / neither / whether</code> khi xuất hiện chữ <code>or</code></strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Travel stipends are reimbursed promptly _____ you attend the symposium in person or join via live video.</span>\n  (A) either &nbsp;|&nbsp; (B) both &nbsp;|&nbsp; (C) whether &nbsp;|&nbsp; (D) neither<br>\n  <strong>Mổ xẻ:</strong> Thấy chữ <code>or</code> phía sau, rất nhiều thí sinh khoanh ngay (A) <code>either</code> theo phản xạ! Nhưng hãy kiểm tra vế trước: câu đã có mệnh đề hoàn chỉnh <code>Travel stipends are reimbursed promptly</code>, rồi nối sang trạng ngữ chỉ hai khả năng xảy ra đều dẫn tới kết quả giống nhau (\"dù bạn tham dự trực tiếp hay trực tuyến\") — khi nối <strong>hai mệnh đề <code>S + V</code></strong> kiểu \"dù A hay B\", chỉ có <strong>(C) whether</strong> làm liên từ phụ thuộc đúng chức năng! (<span class=\"lp-ex\">Travel stipends are reimbursed whether you attend in person or join via video.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Dùng nhầm <code>or</code> đi cặp với <code>neither</code> (hoặc <code>not only...and also</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">After inspecting the faulty shipment, the supplier offered neither a partial refund _____ an expedited replacement.</span>\n  (A) or &nbsp;|&nbsp; (B) and &nbsp;|&nbsp; (C) nor &nbsp;|&nbsp; (D) but<br>\n  <strong>Mổ xẻ:</strong> Đã có <code>neither</code> đứng trước thì bắt buộc đi cặp với <strong>(C) nor</strong>, tuyệt đối không dùng (A) <code>or</code> (<span class=\"lp-ex\">The supplier offered neither a partial refund nor an expedited replacement.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Phân biệt nghĩa tương phản <code>yet</code> với nguyên nhân <code>for / so</code></strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The compact electric forklift carries smaller loads than diesel models, _____ it navigates narrow warehouse aisles far more easily.</span>\n  (A) so &nbsp;|&nbsp; (B) for &nbsp;|&nbsp; (C) or &nbsp;|&nbsp; (D) yet<br>\n  <strong>Mổ xẻ:</strong> Đọc mối quan hệ logic hai mệnh đề: vế 1 nêu nhược điểm (chở tải nhỏ hơn), vế 2 nêu ưu điểm bù lại (di chuyển trong lối đi hẹp dễ hơn nhiều) → hai ý <strong>tương phản nhau</strong>! Do đó chọn <strong>(D) yet</strong> (= <code>but</code>) (<span class=\"lp-ex\">The electric forklift carries smaller loads, yet it navigates narrow aisles more easily.</span>).\n</blockquote>\n\n<h2>5. Bảng 10 Cặp Liên từ &amp; Cụm Song song Tần suất cao nhất trong TOEIC</h2>\n<p>Ghi nhớ nhanh 10 mẫu nối song song và cặp liên từ kinh điển sau đây để tiết kiệm thời gian đọc câu dài:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Cặp / Cấu trúc nối</th>\n      <th>Loại song song thường gặp</th>\n      <th>Nghĩa công sở</th>\n      <th>Ví dụ chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><code>both A and B</code></td>\n      <td><code>both + Adj + and + Adj</code></td>\n      <td>vừa... vừa...</td>\n      <td><span class=\"lp-ex\">The new portal is both intuitive and secure.</span></td>\n    </tr>\n    <tr>\n      <td><code>either A or B</code></td>\n      <td><code>either + Prep phrase + or + Prep phrase</code></td>\n      <td>hoặc... hoặc...</td>\n      <td><span class=\"lp-ex\">Submit claims either by email or in person.</span></td>\n    </tr>\n    <tr>\n      <td><code>neither A nor B</code></td>\n      <td><code>neither + N + nor + N</code></td>\n      <td>không... cũng không...</td>\n      <td><span class=\"lp-ex\">Neither experience nor training is required here.</span></td>\n    </tr>\n    <tr>\n      <td><code>not only A but also B</code></td>\n      <td><code>not only + V + but also + V</code></td>\n      <td>không chỉ... mà còn...</td>\n      <td><span class=\"lp-ex\">Sensors not only detect leaks but also shut valves.</span></td>\n    </tr>\n    <tr>\n      <td><code>whether A or B</code></td>\n      <td><code>whether + S+V + or + S+V</code></td>\n      <td>dù... hay...</td>\n      <td><span class=\"lp-ex\">Policies apply whether staff work onsite or remotely.</span></td>\n    </tr>\n    <tr>\n      <td><code>A as well as B</code></td>\n      <td><code>N1 + as well as + N2</code></td>\n      <td>A cũng như B (V chia theo A)</td>\n      <td><span class=\"lp-ex\">Safety as well as speed matters in assembly.</span></td>\n    </tr>\n    <tr>\n      <td><code>A rather than B</code></td>\n      <td><code>V-bare / to-V / N + rather than + ...</code></td>\n      <td>A thay vì B</td>\n      <td><span class=\"lp-ex\">We decided to upgrade rather than replace servers.</span></td>\n    </tr>\n    <tr>\n      <td><code>V1, V2, and V3</code></td>\n      <td><code>to V1, V2, and V3</code> (lược <code>to</code> sau)</td>\n      <td>chuỗi hành động kế hoạch</td>\n      <td><span class=\"lp-ex\">Staff aim to cut costs, boost quality, and expand.</span></td>\n    </tr>\n    <tr>\n      <td><code>, yet + S + V</code></td>\n      <td>Hai mệnh đề đối lập</td>\n      <td>nhưng / tuy vậy</td>\n      <td><span class=\"lp-ex\">Funds were tight, yet the clinic opened on time.</span></td>\n    </tr>\n    <tr>\n      <td><code>, so + S + V</code></td>\n      <td>Nguyên nhân → Hệ quả</td>\n      <td>vì vậy / cho nên</td>\n      <td><span class=\"lp-ex\">Traffic surged, so we added extra cloud servers.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người học Việt Nam</h2>\n<p>Thói quen ghép sai cặp từ tương quan hoặc phá vỡ cấu trúc song song là nguyên nhân chính khiến người học mất điểm ở bài này:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai phổ biến</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp cần sửa</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ Neither the invoice or the receipt was stamped.</del></td>\n      <td><span class=\"lp-ex\">Neither the invoice nor the receipt was stamped.</span></td>\n      <td><code>Neither</code> luôn đi cặp với <code>nor</code>, không bao giờ ghép với <code>or</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Not only the scanner prints fast, but also quiet.</del></td>\n      <td><span class=\"lp-ex\">The scanner is not only fast but also quiet.</span></td>\n      <td>Hai vế sau <code>not only</code> và <code>but also</code> phải cùng từ loại (ở đây là hai tính từ <code>fast</code> và <code>quiet</code>).</td>\n    </tr>\n    <tr>\n      <td><del>❌ If you join online or in person, registration is free.</del></td>\n      <td><span class=\"lp-ex\">Whether you join online or in person, registration is free.</span></td>\n      <td>Diễn tả \"dù thế này hay thế kia\" nối bởi <code>or</code> ở đầu câu bắt buộc dùng <code>Whether</code>, không dùng <code>If</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ She is responsible for drafting, editing, and to send memos.</del></td>\n      <td><span class=\"lp-ex\">She is responsible for drafting, editing, and sending memos.</span></td>\n      <td>Chuỗi liệt kê sau giới từ <code>for</code> phải đồng dạng <code>V-ing</code> hết cả 3 động từ.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Because the train was delayed, so I missed the briefing.</del></td>\n      <td><span class=\"lp-ex\">The train was delayed, so I missed the briefing.</span></td>\n      <td>Không dùng đồng thời <code>Because</code> và <code>so</code> trong một câu; chỉ giữ lại một liên từ.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<p>Khi làm câu hỏi về FANBOYS và Liên từ tương quan trong Part 5–6, hãy chạy đúng 3 bước sau trong 5 giây:</p>\n<ol>\n  <li><strong>Bước 1 — Tìm \"nửa còn lại\" của cặp Tương quan:</strong> Quét xem trong câu có sẵn <code>and, or, nor, but also</code> để ghép đúng cặp <code>both / either / whether / neither / not only</code> hay ngược lại.</li>\n  <li><strong>Bước 2 — Kiểm tra tính Song song (Parallelism):</strong> Nếu các đáp án là 4 biến thể của cùng 1 từ gốc (<code>V / V-ing / to-V / N</code>) đứng nối sau <code>and / or / but / but also</code>, nhìn ngay hình thức của vế đối diện trước đó để chọn đúng từ loại giống hệt.</li>\n  <li><strong>Bước 3 — Kiểm tra Quan hệ Logic nếu 4 đáp án là 4 từ FANBOYS khác nhau:</strong> Đọc nhanh hai mệnh đề trước và sau chỗ trống xem chúng bổ sung (<code>and</code>), tương phản (<code>but / yet</code>), lựa chọn (<code>or</code>), nêu kết quả (<code>so</code>) hay nêu nguyên nhân (<code>for</code>).</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">The redesigned courier mobile app not only displays live truck routes _____ sends instant arrival alerts to recipients.</span>\n  (A) and also &nbsp;|&nbsp; (B) or else &nbsp;|&nbsp; (C) as well &nbsp;|&nbsp; (D) but also<br>\n  <em>Đáp án:</em> <strong>(D) but also</strong> — Nửa đầu câu có <code>not only</code> nối động từ chia thì <code>displays</code>, nên vế sau cần <code>but also</code> nối động từ chia thì <code>sends</code>. Câu chuẩn: <span class=\"lp-ex\">The app not only displays live routes but also sends instant arrival alerts.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">Guests attending the architectural gala may reserve seats _____ through the online portal or by calling the concierge desk.</span>\n  (A) both &nbsp;|&nbsp; (B) either &nbsp;|&nbsp; (C) neither &nbsp;|&nbsp; (D) not only<br>\n  <em>Đáp án:</em> <strong>(B) either</strong> — Phía sau có <code>or</code> nối hai cụm phương thức song song (<code>through the online portal / by calling...</code>) → chọn <code>either</code>. Câu chuẩn: <span class=\"lp-ex\">Guests may reserve seats either through the online portal or by calling the concierge.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">Our regional compliance audit requires inspecting fire exits, testing backup alarms, and _____ staff training logs.</span>\n  (A) verify &nbsp;|&nbsp; (B) verified &nbsp;|&nbsp; (C) to verify &nbsp;|&nbsp; (D) verifying<br>\n  <em>Đáp án:</em> <strong>(D) verifying</strong> — Chuỗi liệt kê sau động từ <code>requires</code> gồm ba cụm danh động từ song song: <code>inspecting..., testing..., and verifying...</code>. Câu chuẩn: <span class=\"lp-ex\">Our audit requires inspecting fire exits, testing alarms, and verifying training logs.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">All seasonal factory workers receive identical safety equipment, _____ they are assigned to assembly or packaging lines.</span>\n  (A) either &nbsp;|&nbsp; (B) both &nbsp;|&nbsp; (C) whether &nbsp;|&nbsp; (D) neither<br>\n  <em>Đáp án:</em> <strong>(C) whether</strong> — Nối mệnh đề phụ chỉ hai khả năng ngang nhau (\"dù họ được phân công ở dây chuyền lắp ráp hay đóng gói\") → dùng liên từ <code>whether...or</code>. Câu chuẩn: <span class=\"lp-ex\">Workers receive identical gear, whether they are assigned to assembly or packaging.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">The downtown hotel raised its weekend room rates by twenty percent, _____ occupancy remained above ninety-five percent throughout summer.</span>\n  (A) so &nbsp;|&nbsp; (B) for &nbsp;|&nbsp; (C) yet &nbsp;|&nbsp; (D) or<br>\n  <em>Đáp án:</em> <strong>(C) yet</strong> — Hai mệnh đề mang ý nghĩa tương phản ngạc nhiên (\"tăng giá 20%, nhưng tỷ lệ lấp đầy phòng vẫn trên 95%\") → chọn liên từ kết hợp <code>yet</code> (= <code>but</code>). Câu chuẩn: <span class=\"lp-ex\">The hotel raised weekend rates by twenty percent, yet occupancy remained above ninety-five percent.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. 5 cặp Liên từ Tương quan bắt buộc thuộc lòng (Chốt cặp 3 giây)",
        "bullets": [
          "both A and B (cả A lẫn B) — luôn đi cặp với and.",
          "either A or B (hoặc A hoặc B) — luôn đi cặp với or.",
          "neither A nor B (không A cũng không B) — luôn đi cặp với nor.",
          "not only A but (also) B (không những A mà còn B) — lưu ý also có thể lược bỏ hoặc đặt sau chủ ngữ/trợ động từ.",
          "whether A or B (liệu A hay B / dù là A hay B) — KHÔNG dùng if...or not ở đầu câu làm chủ ngữ, dùng whether."
        ]
      },
      {
        "heading": "2. Liên từ kết hợp FANBOYS & Quy tắc Song song (Parallelism)",
        "bullets": [
          "7 từ FANBOYS nối hai thành phần cùng chức năng hoặc hai mệnh đề độc lập (trước dấu phẩy): For (vì), And (và), Nor (cũng không), But (nhưng), Or (hoặc), Yet (tuy nhiên/nhưng), So (vì vậy).",
          "Quy tắc song song: Hai vế nối bởi and / but / or / cặp tương quan PHẢI CÙNG TỪ LOẠI (to review and to sign; accurate, timely, and concise; not only reduces costs but also improves speed).",
          "Phân biệt YET (liên từ nối mệnh đề đối lập tương đương but) với trạng từ yet (vẫn chưa)."
        ]
      }
    ],
    "examples": [
      {
        "en": "The redesigned mobile wallet is <b>both</b> faster to load <b>and</b> more secure than previous versions.",
        "vi": "Ví di động thiết kế lại vừa tải nhanh hơn vừa bảo mật hơn so với các phiên bản trước.",
        "note": "Cặp tương quan cố định both...and nối hai cụm tính từ so sánh hơn song song (faster to load / more secure)."
      },
      {
        "en": "Guests may submit their room service orders <b>either</b> by phone <b>or</b> through the bedside tablet.",
        "vi": "Khách có thể gửi yêu cầu phục vụ phòng qua điện thoại hoặc thông qua máy tính bảng đầu giường.",
        "note": "Cặp either...or nối hai cụm giới từ song song (by phone / through the bedside tablet)."
      },
      {
        "en": "The new printing press operates at twice the speed, <b>yet</b> it consumes twenty percent less electricity.",
        "vi": "Máy in mới vận hành với tốc độ gấp đôi, nhưng lại tiêu thụ ít hơn hai mươi phần trăm điện năng.",
        "note": "Yet đứng sau dấu phẩy nối hai mệnh đề mang nghĩa tương phản (= but)."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The supplier offered neither a partial refund or a free replacement.",
        "right": "The supplier offered <b>neither</b> a partial refund <b>nor</b> a free replacement.",
        "exp": "Neither luôn đi cặp với nor (không dùng với or)."
      },
      {
        "wrong": "The orientation workshop covers workplace safety, data privacy, and how to report incidents quickly.",
        "right": "The orientation workshop covers workplace safety, data privacy, and <b>rapid incident reporting</b>.",
        "exp": "Quy tắc song song: các mục liệt kê sau covers nên đồng dạng cùng là cụm danh từ (safety, privacy, reporting)."
      }
    ],
    "quiz": [
      {
        "q": "All seasonal associates receive _____ a comprehensive health plan and discounted commuter rail passes.",
        "qVi": "Tất cả nhân viên thời vụ đều nhận được _____ gói bảo hiểm sức khỏe toàn diện lẫn vé tàu đi làm giảm giá.",
        "opts": [
          "either",
          "both",
          "neither",
          "whether"
        ],
        "optsVi": [
          "hoặc (Liên từ tương quan)",
          "cả hai (Liên từ tương quan)",
          "không (Liên từ tương quan)",
          "liệu (Liên từ tương quan)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (both). Phía sau có từ khóa cặp là and -> chốt ngay cặp tương quan both A and B. Loại A (đi với or), C (đi với nor) và D (đi với or)."
      },
      {
        "q": "Customers may settle their quarterly invoices _____ by direct bank transfer or through our online billing portal.",
        "qVi": "Khách hàng có thể thanh toán hóa đơn hằng quý _____ bằng chuyển khoản ngân hàng trực tiếp hoặc qua cổng thanh toán trực tuyến.",
        "opts": [
          "both",
          "neither",
          "not only",
          "either"
        ],
        "optsVi": [
          "cả hai (Liên từ tương quan)",
          "không (Liên từ tương quan)",
          "không chỉ (Liên từ tương quan)",
          "hoặc (Liên từ tương quan)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (either). Có từ khóa or phía sau và ngữ cảnh đưa ra 2 lựa chọn thanh toán -> cặp either A or B. Loại A (đi với and), B (đi với nor) và C (đi với but also)."
      },
      {
        "q": "The regional manager checked the backup generators, _____ neither the primary unit nor the auxiliary system showed any fault.",
        "qVi": "Quản lý khu vực đã kiểm tra các máy phát điện dự phòng, _____ cả hệ thống chính lẫn hệ thống phụ đều không có lỗi nào.",
        "opts": [
          "and",
          "yet",
          "or",
          "for"
        ],
        "optsVi": [
          "và (Liên từ bổ sung)",
          "tuy nhiên (Liên từ tương phản)",
          "hoặc (Liên từ lựa chọn)",
          "bởi vì (Liên từ nguyên nhân)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (and). Hai vế bổ sung thông tin tuần tự (kiểm tra máy phát dự phòng VÀ cả hai hệ thống đều không có lỗi) -> dùng liên từ and. Loại C (or chỉ lựa chọn), B (yet chỉ tương phản) và D (for chỉ nguyên nhân)."
      },
      {
        "q": "Installing motion-sensor LED panels will not only lower monthly utility bills _____ extend bulb lifespan significantly.",
        "qVi": "Việc lắp đặt bảng đèn LED cảm biến chuyển động sẽ không chỉ giảm hóa đơn tiền điện hằng tháng _____ kéo dài đáng kể tuổi thọ bóng đèn.",
        "opts": [
          "and also",
          "or else",
          "but also",
          "as well"
        ],
        "optsVi": [
          "và còn (Liên từ ghép)",
          "hoặc nếu không (Liên từ điều kiện)",
          "mà còn (Cụm tương quan)",
          "cũng vậy (Phó từ)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (but also). Nửa đầu câu có not only -> chốt cặp cố định not only ... but also nối hai động từ nguyên mẫu song song (lower / extend). Loại A, B, D vì sai cặp tương quan."
      },
      {
        "q": "The logistics coordinator could find _____ the original bill of lading nor the signed customs receipt in the archive.",
        "qVi": "Điều phối viên hậu cần không thể tìm thấy _____ vận đơn gốc lẫn biên lai hải quan đã ký trong kho lưu trữ.",
        "opts": [
          "either",
          "neither",
          "both",
          "whether"
        ],
        "optsVi": [
          "hoặc (Liên từ tương quan)",
          "không cái nào (Liên từ tương quan)",
          "cả hai (Liên từ tương quan)",
          "liệu (Liên từ tương quan)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (neither). Thấy nor phía sau -> chọn ngay cặp neither A nor B (không có cả A lẫn B). Loại A (đi với or), C (đi với and) và D (đi với or)."
      },
      {
        "q": "The executive committee praised the procurement team for negotiating lower rates, reducing waste, and _____ vendor onboarding.",
        "qVi": "Ủy ban điều hành đã khen ngợi nhóm mua sắm vì đã đàm phán mức giá thấp hơn, giảm lãng phí và _____ quy trình tiếp nhận nhà cung cấp.",
        "opts": [
          "streamlined",
          "to streamline",
          "streamline",
          "streamlining"
        ],
        "optsVi": [
          "đã tinh gọn (V-ed)",
          "để tinh gọn (To-V)",
          "tinh gọn (V nguyên mẫu)",
          "tinh gọn hóa (V-ing)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (streamlining). Theo quy tắc song song sau giới từ for (negotiating ..., reducing ..., and _____), động từ thứ 3 bắt buộc cùng dạng V-ing -> streamlining. Loại A (V-ed), B (to-V) và C (V-bare)."
      }
    ]
  },
  {
    "id": "tg_23",
    "order": 23,
    "level": 2,
    "unitTitle": "Chặng 2 • Bị động, Hòa hợp S–V, To-V/V-ing & Liên từ (350–550)",
    "category": "Liên từ & Giới từ",
    "partTag": "Part 5–6",
    "title": "Liên từ & Giới từ Nguyên nhân (because/since vs because of/due to)",
    "speedTip": "Mẹo 5 giây: Nhìn ngay thành phần ĐỨNG SAU chỗ trống! Có đầy đủ Mệnh đề (S + V chia thì) -> chọn Liên từ (because / since / as / now that). Chỉ là Cụm danh từ / V-ing (KHÔNG có động từ chia thì) -> chọn Giới từ (because of / due to / owing to / thanks to / as a result of).",
    "formula": "Liên từ + S + V: because / since / as / now that  |  Giới từ + N/V-ing: because of / due to / owing to / thanks to / on account of",
    "summary": "Phân biệt Liên từ nguyên nhân và Giới từ nguyên nhân là dạng câu hỏi 'kinh điển' xuất hiện gần như 100% ở mọi đề thi TOEIC thật. Chỉ cần kiểm tra sau chỗ trống có Động từ chia thì hay không là bạn loại ngay được ít nhất 2 phương án sai.",
    "lectureHtml": "<h2>1. Bản chất cốt lõi &amp; Phản xạ 5 giây trong phòng thi ETS</h2>\n<p>Phân biệt <strong>Liên từ Nguyên nhân</strong> và <strong>Giới từ Nguyên nhân</strong> là một trong những câu hỏi \"chắc chắn có mặt\" trong mọi bộ đề thi TOEIC từ trước đến nay (chiếm 1–2 câu ở Part 5 và thường xuyên xuất hiện trong Part 6). Điểm thú vị là trong tiếng Việt, cả hai nhóm đều dịch giống hệt nhau là <em>\"vì / bởi vì / do\"</em>, khiến thí sinh hay dịch nghĩa rồi khoanh bừa mà quên mất ranh giới ngữ pháp cứng của tiếng Anh.</p>\n<p>Quy tắc phản xạ 5 giây giúp bạn giải quyết dứt điểm dạng bài này không cần dịch cả câu: <strong>Hãy nhìn vào thành phần đứng NGAY SAU chỗ trống (tính đến dấu phẩy hoặc hết câu) để tìm ĐỘNG TỪ CHÍNH CHIA THÌ!</strong></p>\n<ul>\n  <li><strong>Có đủ Chủ ngữ + Động từ chia thì (<code>S + V</code>):</strong> Chọn ngay <strong>Liên từ Nguyên nhân</strong> (<code>because / since / as / now that</code>).</li>\n  <li><strong>Chỉ là Cụm Danh từ hoặc <code>V-ing</code> (KHÔNG có động từ chia thì):</strong> Chọn ngay <strong>Giới từ Nguyên nhân</strong> (<code>because of / due to / owing to</code> hoặc <code>thanks to / on account of / as a result of</code>).</li>\n</ul>\n\n<h3>Cảnh giác bẫy \"Động từ giả\" nằm trong Cụm Danh từ</h3>\n<p>ETS rất thích đặt một từ tận cùng bằng <code>-ed</code> hoặc <code>-ing</code> vào giữa cụm danh từ sau chỗ trống để đánh lừa mắt bạn nghĩ đó là động từ chia thì! Ví dụ: trong cụm <code>_____ the unexpected shipping delays</code> hoặc <code>_____ the newly revised customs regulations</code>, chữ <code>unexpected</code> và <code>revised</code> chỉ là <strong>Tính từ phân từ</strong> đứng trước bổ nghĩa cho danh từ <code>delays / regulations</code> — hoàn toàn <strong>không có Động từ chính</strong>! Vì vậy cả cụm đó vẫn chỉ là Cụm Danh từ và bắt buộc đi với Giới từ (<code>due to / because of</code>).</p>\n\n<h3>Mẹo kết hợp Nghe &amp; Đọc: Phát âm nhóm từ khóa Nguyên nhân</h3>\n<ul>\n  <li><span class=\"lp-ex\">because</span> đọc là <span class=\"lp-ipa\">/bɪˈkɔːz/</span> (giọng Mỹ chuẩn) hoặc rút ngắn nhẹ thành <span class=\"lp-ipa\">/bɪˈkʌz/</span> khi nói nhanh.</li>\n  <li><span class=\"lp-ex\">due to</span> đọc là <span class=\"lp-ipa\">/ˈduː tuː/</span> (hoặc <span class=\"lp-ipa\">/ˈduː tə/</span> trước phụ âm) — tránh nghe nhầm sang <code>do to</code> trong câu hỏi Part 2 bắt đầu bằng <code>Why...?</code></li>\n  <li><span class=\"lp-ex\">owing to</span> đọc là <span class=\"lp-ipa\">/ˈoʊɪŋ tuː/</span>, luôn nhấn âm tiết đầu.</li>\n</ul>\n\n<h2>2. Ma trận phân loại Liên từ &amp; Giới từ Nguyên nhân chuẩn ETS</h2>\n<p>Bảng ma trận dưới đây phân tách rạch ròi hai nhóm cấu trúc cùng sắc thái sử dụng (trung tính, tích cực, hay nhấn mạnh tình huống mới) trong văn bản công sở TOEIC:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Nhóm từ loại</th>\n      <th>Từ khóa chuẩn ETS</th>\n      <th>Theo sau là gì?</th>\n      <th>Ví dụ công sở chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><strong>Liên từ phổ thông</strong></td>\n      <td><code>because</code> (bởi vì)</td>\n      <td>Mệnh đề <code>S + V</code></td>\n      <td><span class=\"lp-ex\">The factory paused operations because a turbine overheated.</span><br>(Nhà máy tạm dừng vận hành vì một tua-bin bị quá nhiệt.)</td>\n    </tr>\n    <tr>\n      <td><strong>Liên từ trang trọng</strong></td>\n      <td><code>since / as</code> (vì / bởi vì)</td>\n      <td>Mệnh đề <code>S + V</code> (hay đặt đầu câu)</td>\n      <td><span class=\"lp-ex\">As the main hall is booked, the briefing will move to Room 4B.</span><br>(Vì hội trường chính đã kín lịch, buổi họp sẽ chuyển sang Phòng 4B.)</td>\n    </tr>\n    <tr>\n      <td><strong>Liên từ hiện tại mới</strong></td>\n      <td><code>now that</code> (bởi vì giờ đây)</td>\n      <td>Mệnh đề <code>S + V</code> (thường chia Hiện tại)</td>\n      <td><span class=\"lp-ex\">Now that the bridge has reopened, commute times are shorter.</span><br>(Vì giờ đây cây cầu đã thông xe lại, thời gian đi làm ngắn hơn.)</td>\n    </tr>\n    <tr>\n      <td><strong>Giới từ trung tính / sự cố</strong></td>\n      <td><code>because of / due to / owing to</code><br><code>on account of / as a result of</code></td>\n      <td>Cụm Danh từ / Đại từ / <code>V-ing</code></td>\n      <td><span class=\"lp-ex\">Outdoor filming was postponed due to strong coastal winds.</span><br>(Việc quay phim ngoài trời bị hoãn do gió biển mạnh.)</td>\n    </tr>\n    <tr>\n      <td><strong>Giới từ sắc thái TÍCH CỰC</strong></td>\n      <td><code>thanks to</code> (nhờ có / nhờ vào)</td>\n      <td>Cụm Danh từ / <code>V-ing</code> (chỉ kết quả tốt)</td>\n      <td><span class=\"lp-ex\">Thanks to rapid troubleshooting, server uptime stayed high.</span><br>(Nhờ xử lý sự cố nhanh, thời gian hoạt động máy chủ vẫn cao.)</td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Hai điểm phân biệt sâu giúp tránh sập bẫy ở mức 500–650</h3>\n<ul>\n  <li><strong>Phân biệt <code>Since</code> mang nghĩa \"Kể từ khi\" và \"Bởi vì\":</strong> Khi <code>Since + mốc quá khứ</code> (<code>since 2021</code>, <code>since the firm relocated</code>) đi cùng mệnh đề chính chia Hiện tại hoàn thành (<code>has/have + V3</code>), <code>since</code> chỉ thời gian (\"kể từ khi\"). Còn khi hai mệnh đề chia hiện tại/tương lai hoặc quá khứ đơn song song nêu nguyên nhân, <code>since</code> mang nghĩa \"bởi vì\" — và trong cả hai trường hợp khi là liên từ nó đều theo sau bởi <code>S + V</code> (tuyệt đối không đi với cụm danh từ không phải mốc thời gian như <del>since heavy rain</del>).</li>\n  <li><strong>Phân biệt sắc thái <code>thanks to</code> vs <code>due to</code>:</strong> Trong Part 5 và Part 6, nếu cả 4 đáp án đều có 2 giới từ (ví dụ <code>thanks to</code> và <code>due to</code>), hãy đọc vế kết quả! Nếu kết quả mang tính <strong>tích cực, thành tựu</strong> (<code>record sales, zero accidents, faster delivery</code>) → ưu tiên <code>thanks to</code>; nếu kết quả mang tính <strong>sự cố, chậm trễ, hủy bỏ</strong> (<code>flight cancellation, power outage, delay</code>) → chọn <code>due to / owing to / on account of</code> (không dùng <code>thanks to</code> cho tai nạn hay hỏng hóc trong đề ETS chuẩn!).</li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Thông báo &amp; Báo cáo (Part 5–6–7)</h2>\n<p>Cấu trúc Nguyên nhân – Kết quả là mạch logic xương sống của mọi thông báo xin lỗi, giải trình chậm trễ và báo cáo tổng kết trong đề TOEIC:</p>\n<ul>\n  <li><strong>Trong Thông báo điều chỉnh lịch trình &amp; Xin lỗi khách hàng (Part 6–7):</strong> Khi giải thích nguyên nhân bất khả kháng bằng cụm danh từ ngắn gọn, doanh nghiệp thường mở đầu bằng <code>Due to...</code> hoặc <code>Because of...</code>: <span class=\"lp-ex\">Due to scheduled electrical maintenance, our online payment portal will be offline from midnight until 3:00 A.M.</span></li>\n  <li><strong>Trong Email cập nhật dự án hoàn thành (Part 5–7):</strong> Khi một giai đoạn đã xong để mở ra giai đoạn tiếp theo, <code>Now that + S + V</code> cực kỳ phổ biến: <span class=\"lp-ex\">Now that our Tokyo office has completed staff onboarding, regional client support can operate around the clock.</span></li>\n  <li><strong>Trong Câu hỏi tìm Lý do ở Part 7 (Why did... / What caused...):</strong> Đáp án đúng ở Part 7 thường paraphrase cụm giới từ <code>due to + N</code> trong bài đọc thành mệnh đề <code>because + S + V</code> ở phương án lựa chọn (hoặc ngược lại).</li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS trong Part 5</h2>\n<p>Dưới đây là 4 kiểu gài bẫy kinh điển của ETS xoay quanh chuyên đề Nguyên nhân:</p>\n\n<blockquote>\n  <strong>Bẫy 1 — Thấy tính từ phân từ <code>-ed / -ing</code> trong Cụm Danh từ liền tưởng là Động từ</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Freight deliveries to coastal towns were rerouted _____ the collapsed highway bridge near Riverview.</span>\n  (A) because &nbsp;|&nbsp; (B) since &nbsp;|&nbsp; (C) owing to &nbsp;|&nbsp; (D) now that<br>\n  <strong>Mổ xẻ:</strong> Nhìn cụm <code>the collapsed highway bridge near Riverview</code>: chữ <code>collapsed</code> đứng giữa mạo từ <code>the</code> và danh từ chính <code>bridge</code> nên nó chỉ là <strong>tính từ bổ nghĩa</strong> (\"cây cầu bị sập\"), hoàn toàn không có động từ chính chia thì! Cả cụm phía sau chỉ là Cụm Danh từ. Loại 3 liên từ (A), (B), (D); chọn ngay giới từ <strong>(C) owing to</strong> (<span class=\"lp-ex\">Freight deliveries were rerouted owing to the collapsed highway bridge.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Bẫy <code>because</code> đi kèm <code>of</code> vs đứng một mình trước Mệnh đề</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">_____ the regional manager approved overtime hours yesterday, the assembly team finished the urgent export batch on time.</span>\n  (A) Because of &nbsp;|&nbsp; (B) Due to &nbsp;|&nbsp; (C) Because &nbsp;|&nbsp; (D) Thanks to<br>\n  <strong>Mổ xẻ:</strong> Sau chỗ trống có đủ Chủ ngữ (<code>the regional manager</code>) và Động từ quá khứ đơn chia thì (<code>approved</code>). Vì có mệnh đề hoàn chỉnh, loại ngay 3 giới từ (A), (B), (D) và chọn liên từ <strong>(C) Because</strong> (<span class=\"lp-ex\">Because the manager approved overtime, the team finished the batch on time.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Bẫy chọn <code>thanks to</code> cho Tình huống Tiêu cực (hoặc ngược lại)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The downtown flagship outlet achieved its highest quarterly turnover _____ the store manager's targeted loyalty campaign.</span>\n  (A) thanks to &nbsp;|&nbsp; (B) because &nbsp;|&nbsp; (C) since &nbsp;|&nbsp; (D) now that<br>\n  <strong>Mổ xẻ:</strong> Phía sau chỗ trống là cụm danh từ <code>the store manager's targeted loyalty campaign</code> (không có động từ chính chia thì — chữ <code>targeted</code> là tính từ!). Loại ngay 3 liên từ (B), (C), (D). Đồng thời kết quả \"đạt doanh thu quý cao nhất\" hoàn toàn khớp sắc thái tích cực của <strong>(A) thanks to</strong> (<span class=\"lp-ex\">The outlet achieved record turnover thanks to the targeted loyalty campaign.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Dùng nhầm <code>so</code> ở vế sau khi đầu câu đã có <code>Because / Since / As</code></strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">_____ all quarterly tax filings require two executive signatures, please forward the package to Ms. Sato before Friday.</span>\n  (A) Due to &nbsp;|&nbsp; (B) On account of &nbsp;|&nbsp; (C) Since &nbsp;|&nbsp; (D) As a result of<br>\n  <strong>Mổ xẻ:</strong> Sau chỗ trống là mệnh đề đầy đủ (S = <code>all quarterly tax filings</code>, V = <code>require</code>, O = <code>two executive signatures</code>). Chỉ có liên từ <strong>(C) Since</strong> nối được mệnh đề nguyên nhân; (A), (B), (D) đều là giới từ chỉ đi với cụm danh từ (<span class=\"lp-ex\">Since all tax filings require two signatures, please forward the package early.</span>).\n</blockquote>\n\n<h2>5. Bảng 12 Cụm Từ Nguyên nhân – Kết quả Chuẩn ETS (Part 5–6)</h2>\n<p>Học thuộc 12 cụm kết hợp tự nhiên dưới đây giúp bạn tăng tốc xử lý các câu hỏi giới từ và liên từ:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Cụm chuẩn ETS</th>\n      <th>Từ loại</th>\n      <th>Nghĩa công sở</th>\n      <th>Ví dụ thực tế</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><code>due to + N</code></td>\n      <td>Giới từ ghép</td>\n      <td>do / vì (thường là sự cố, lịch trình)</td>\n      <td><span class=\"lp-ex\">The morning shuttle is delayed due to heavy traffic.</span></td>\n    </tr>\n    <tr>\n      <td><code>owing to + N</code></td>\n      <td>Giới từ ghép</td>\n      <td>do / bởi vì (trang trọng)</td>\n      <td><span class=\"lp-ex\">Owing to high demand, extra seats were added.</span></td>\n    </tr>\n    <tr>\n      <td><code>on account of + N</code></td>\n      <td>Giới từ ghép</td>\n      <td>bởi vì / do (văn bản hành chính)</td>\n      <td><span class=\"lp-ex\">Construction halted on account of freezing weather.</span></td>\n    </tr>\n    <tr>\n      <td><code>as a result of + N</code></td>\n      <td>Giới từ ghép</td>\n      <td>là kết quả của / do</td>\n      <td><span class=\"lp-ex\">Sales jumped as a result of the summer promotion.</span></td>\n    </tr>\n    <tr>\n      <td><code>thanks to + N</code></td>\n      <td>Giới từ ghép</td>\n      <td>nhờ có (kết quả tích cực)</td>\n      <td><span class=\"lp-ex\">Thanks to clear labeling, sorting errors fell sharply.</span></td>\n    </tr>\n    <tr>\n      <td><code>because of + N/V-ing</code></td>\n      <td>Giới từ ghép</td>\n      <td>bởi vì</td>\n      <td><span class=\"lp-ex\">We chose rail freight because of its lower emissions.</span></td>\n    </tr>\n    <tr>\n      <td><code>now that + S + V</code></td>\n      <td>Liên từ</td>\n      <td>bởi vì giờ đây (tình huống mới)</td>\n      <td><span class=\"lp-ex\">Now that renovations are finished, the cafe is open.</span></td>\n    </tr>\n    <tr>\n      <td><code>since + S + V</code></td>\n      <td>Liên từ</td>\n      <td>vì / do (lý do đã rõ)</td>\n      <td><span class=\"lp-ex\">Since tickets are limited, reserve yours today.</span></td>\n    </tr>\n    <tr>\n      <td><code>as + S + V</code></td>\n      <td>Liên từ</td>\n      <td>vì / bởi vì</td>\n      <td><span class=\"lp-ex\">As the printer is offline, use the second-floor unit.</span></td>\n    </tr>\n    <tr>\n      <td><code>given + N / that S+V</code></td>\n      <td>Giới từ / Liên từ</td>\n      <td>xét đến việc... / dựa vào thực tế là</td>\n      <td><span class=\"lp-ex\">Given the tight deadline, we hired two extra editors.</span></td>\n    </tr>\n    <tr>\n      <td><code>in light of + N</code></td>\n      <td>Giới từ ghép</td>\n      <td>xét thấy / căn cứ vào</td>\n      <td><span class=\"lp-ex\">In light of recent audits, we tightened password rules.</span></td>\n    </tr>\n    <tr>\n      <td><code>seeing that + S + V</code></td>\n      <td>Liên từ</td>\n      <td>xét thấy rằng / bởi vì</td>\n      <td><span class=\"lp-ex\">Seeing that revenue grew, staff received bonuses.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người học Việt Nam</h2>\n<p>Thói quen nối câu theo cảm tính tiếng Việt rất hay dẫn đến 5 lỗi sai ngữ pháp dưới đây:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai phổ biến</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp cần sửa</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ The seminar was canceled because the power outage.</del></td>\n      <td><span class=\"lp-ex\">The seminar was canceled because of the power outage.</span></td>\n      <td><code>The power outage</code> là cụm danh từ nên phải dùng giới từ <code>because of / due to</code>, không dùng <code>because</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Due to the courier arrived late, we missed the briefing.</del></td>\n      <td><span class=\"lp-ex\">Because the courier arrived late, we missed the briefing.</span></td>\n      <td><code>Due to</code> là giới từ, không đứng trực tiếp trước mệnh đề <code>S + V</code> (<code>the courier arrived</code>).</td>\n    </tr>\n    <tr>\n      <td><del>❌ Because the budget was cut, so we delayed hiring.</del></td>\n      <td><span class=\"lp-ex\">Because the budget was cut, we delayed hiring.</span></td>\n      <td>Trong tiếng Anh, không dùng cặp <code>Because... so...</code> cùng lúc; chỉ chọn một trong hai.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Thanks to the server crash, orders were delayed.</del></td>\n      <td><span class=\"lp-ex\">Due to the server crash, orders were delayed.</span></td>\n      <td><code>Thanks to</code> chỉ dùng cho kết quả tích cực; sự cố tiêu cực phải dùng <code>Due to / Owing to</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Now that the signed contract, we can start work.</del></td>\n      <td><span class=\"lp-ex\">Now that the contract is signed, we can start work.</span></td>\n      <td><code>Now that</code> là liên từ nên phía sau bắt buộc phải có đầy đủ Chủ ngữ và Động từ chia thì.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<p>Gặp câu hỏi trắc nghiệm về Nguyên nhân trong Part 5–6, bạn chỉ cần thực hiện đúng 3 bước sau trong vòng 5 giây:</p>\n<ol>\n  <li><strong>Bước 1 — Đếm Động từ chính chia thì ngay sau chỗ trống:</strong> Nếu thấy đủ <code>S + V chia thì</code> → giữ lại nhóm Liên từ (<code>because, since, as, now that</code>), gạch bỏ mọi giới từ. Nếu chỉ là Cụm Danh từ / <code>V-ing</code> (cẩn thận tính từ <code>-ed/-ing</code> đứng trước danh từ) → giữ lại nhóm Giới từ (<code>due to, because of, owing to, thanks to, on account of</code>).</li>\n  <li><strong>Bước 2 — Kiểm tra xem câu có 2 mệnh đề hay 1 mệnh đề:</strong> Đảm bảo không chọn thừa liên từ nếu vế sau đã có <code>so</code>.</li>\n  <li><strong>Bước 3 — Xét sắc thái Tích cực vs Tiêu cực (nếu còn 2 phương án cùng nhóm):</strong> Kết quả tốt → ưu tiên <code>thanks to</code>; sự cố → ưu tiên <code>due to / owing to / on account of</code>.</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">All evening commuter rail services were rerouted _____ ongoing signal repairs at Central Station.</span>\n  (A) because &nbsp;|&nbsp; (B) since &nbsp;|&nbsp; (C) owing to &nbsp;|&nbsp; (D) now that<br>\n  <em>Đáp án:</em> <strong>(C) owing to</strong> — Phía sau chỗ trống là cụm danh từ <code>ongoing signal repairs at Central Station</code> (<code>ongoing</code> là tính từ bổ nghĩa, không có động từ chia thì) → chọn giới từ <code>owing to</code>. Câu chuẩn: <span class=\"lp-ex\">All evening rail services were rerouted owing to ongoing signal repairs.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">_____ the upgraded warehouse barcode system tracks stock automatically, night-shift clerks save two hours daily.</span>\n  (A) Due to &nbsp;|&nbsp; (B) Because of &nbsp;|&nbsp; (C) As a result of &nbsp;|&nbsp; (D) Now that<br>\n  <em>Đáp án:</em> <strong>(D) Now that</strong> — Sau chỗ trống có mệnh đề hoàn chỉnh (S = <code>the upgraded warehouse barcode system</code>, V = <code>tracks</code>) → chọn liên từ <code>Now that</code>. Câu chuẩn: <span class=\"lp-ex\">Now that the barcode system tracks stock automatically, clerks save two hours daily.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">The regional branch exceeded its annual recycling target _____ staff members' consistent sorting efforts.</span>\n  (A) thanks to &nbsp;|&nbsp; (B) because &nbsp;|&nbsp; (C) as &nbsp;|&nbsp; (D) since<br>\n  <em>Đáp án:</em> <strong>(A) thanks to</strong> — Phía sau là cụm danh từ <code>staff members' consistent sorting efforts</code> (không có động từ chia thì) và kết quả mang nghĩa tích cực (\"vượt mục tiêu tái chế\") → chọn giới từ <code>thanks to</code>. Câu chuẩn: <span class=\"lp-ex\">The branch exceeded its recycling target thanks to staff sorting efforts.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">_____ the keynote speaker's flight was diverted by fog, the morning workshop will begin thirty minutes later.</span>\n  (A) Because of &nbsp;|&nbsp; (B) Owing to &nbsp;|&nbsp; (C) Due to &nbsp;|&nbsp; (D) Since<br>\n  <em>Đáp án:</em> <strong>(D) Since</strong> — Sau chỗ trống có đầy đủ mệnh đề <code>the keynote speaker's flight (S) was diverted (V) by fog</code> → bắt buộc chọn liên từ <code>Since</code>. Câu chuẩn: <span class=\"lp-ex\">Since the speaker's flight was diverted, the workshop will begin later.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">Construction of the southern logistics annex was delayed _____ unexpected delays in municipal permit approvals.</span>\n  (A) because &nbsp;|&nbsp; (B) as &nbsp;|&nbsp; (C) on account of &nbsp;|&nbsp; (D) now that<br>\n  <em>Đáp án:</em> <strong>(C) on account of</strong> — Phía sau là cụm danh từ <code>unexpected delays in municipal permit approvals</code> (không có động từ chính) → chọn giới từ ghép <code>on account of</code>. Câu chuẩn: <span class=\"lp-ex\">Construction was delayed on account of unexpected delays in permit approvals.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. Nhóm Liên từ Nguyên nhân (Theo sau PHẢI là S + V chia thì)",
        "bullets": [
          "because (bởi vì): phổ biến nhất, đặt đầu câu hoặc giữa câu.",
          "since / as (vì/bởi vì): thường đứng đầu câu để nêu lý do đã biết trong thư từ công sở (Since the auditorium is fully booked, we moved the lecture).",
          "now that (bởi vì giờ đây): nhấn mạnh lý do mới xuất hiện ở hiện tại (Now that the merger is complete, both teams share one portal).",
          "Lưu ý: Bẫy 'because' vs 'so' — KHÔNG BAO GIỜ dùng cả because và so trong cùng một câu!"
        ]
      },
      {
        "heading": "2. Nhóm Giới từ Nguyên nhân (Theo sau là Cụm Danh từ / V-ing)",
        "bullets": [
          "because of, due to, owing to, on account of, as a result of: mang nghĩa trung tính hoặc nêu lý do sự cố (due to heavy rainfall, owing to unexpected demand).",
          "thanks to: mang sắc thái TÍCH CỰC (nhờ vào sự nỗ lực/hỗ trợ: thanks to the team's dedication).",
          "Mẹo tránh bẫy V-ed/V-ing trong Cụm danh từ: Trong cụm 'due to the revised schedule', chữ revised là tính từ bổ nghĩa cho schedule chứ KHÔNG phải động từ chia thì -> vẫn là Cụm danh từ nên dùng Giới từ!"
        ]
      }
    ],
    "examples": [
      {
        "en": "Several regional flights were rerouted <b>due to</b> dense fog near the coastal runway.",
        "vi": "Một số chuyến bay khu vực đã phải chuyển hướng do sương mù dày đặc gần đường băng ven biển.",
        "note": "Dense fog near the coastal runway là cụm danh từ (không có động từ chia thì) -> chọn giới từ due to."
      },
      {
        "en": "<b>Since</b> the senior accountant is on medical leave, Ms. Ortega will approve all payroll vouchers this week.",
        "vi": "Vì kế toán trưởng đang nghỉ ốm, cô Ortega sẽ phê duyệt toàn bộ chứng từ lương tuần này.",
        "note": "Sau chỗ trống có đầy đủ mệnh đề (S = the senior accountant, V = is) -> chọn liên từ Since."
      },
      {
        "en": "<b>Thanks to</b> our engineers' rapid troubleshooting, online checkout resumed in under ten minutes.",
        "vi": "Nhờ sự xử lý sự cố nhanh chóng của các kỹ sư, thanh toán trực tuyến đã hoạt động trở lại trong chưa đầy mười phút.",
        "note": "Cụm danh từ mang sắc thái kết quả tích cực -> dùng giới từ Thanks to."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The outdoor gala was moved indoors because the sudden thunderstorm.",
        "right": "The outdoor gala was moved indoors <b>because of</b> (hoặc <b>due to</b>) the sudden thunderstorm.",
        "exp": "The sudden thunderstorm là cụm danh từ (không có V), nên không được dùng liên từ because mà phải dùng giới từ because of / due to."
      },
      {
        "wrong": "Due to the freight train arrived late, the factory delayed its morning shift.",
        "right": "<b>Because</b> (hoặc <b>Since</b>) the freight train arrived late, the factory delayed its morning shift.",
        "exp": "The freight train arrived late là một mệnh đề hoàn chỉnh (có động từ arrived), nên phải dùng liên từ Because/Since."
      }
    ],
    "quiz": [
      {
        "q": "All morning ferry crossings have been suspended _____ unusually high waves in the harbor.",
        "qVi": "Tất cả các chuyến phà buổi sáng đã bị tạm hoãn _____ sóng cao bất thường trong khu vực cảng.",
        "opts": [
          "due to",
          "since",
          "because",
          "now that"
        ],
        "optsVi": [
          "do / bởi vì (Giới từ + cụm N)",
          "vì / kể từ khi (Liên từ + S+V)",
          "bởi vì (Liên từ + S+V)",
          "bởi vì giờ đây (Liên từ + S+V)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (due to). Phía sau chỗ trống là cụm danh từ unusually high waves in the harbor (không có động từ chia thì) -> phải dùng giới từ due to. Loại C, B, D vì đều là liên từ cần mệnh đề S + V."
      },
      {
        "q": "_____ the downtown branch has doubled its client base, management plans to hire six additional advisors.",
        "qVi": "_____ chi nhánh trung tâm đã tăng gấp đôi lượng khách hàng, ban giám đốc dự kiến tuyển thêm sáu chuyên viên tư vấn.",
        "opts": [
          "Because of",
          "Due to",
          "Now that",
          "Owing to"
        ],
        "optsVi": [
          "Bởi vì (Giới từ + cụm N)",
          "Do (Giới từ + cụm N)",
          "Bởi vì giờ đây (Liên từ + S+V)",
          "Do / Nhờ vào (Giới từ + cụm N)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (Now that). Sau chỗ trống có đầy đủ mệnh đề (S = the downtown branch, V = has doubled) -> bắt buộc dùng liên từ Now that (bởi vì giờ đây). Loại A, B, D vì đều là giới từ chỉ đi với cụm danh từ."
      },
      {
        "q": "The warehouse achieved zero workplace accidents this quarter _____ the supervisors' rigorous daily inspections.",
        "qVi": "Nhà kho đạt thành tích không xảy ra tai nạn lao động trong quý này _____ sự kiểm tra nghiêm ngặt hằng ngày của các giám sát viên.",
        "opts": [
          "because",
          "as",
          "since",
          "thanks to"
        ],
        "optsVi": [
          "bởi vì (Liên từ + S+V)",
          "vì / như (Liên từ + S+V)",
          "vì / kể từ khi (Liên từ + S+V)",
          "nhờ có (Giới từ + cụm N)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (thanks to). Phía sau là cụm danh từ mang nghĩa nguyên nhân tích cực (sự kiểm tra nghiêm ngặt hằng ngày) -> chọn giới từ thanks to. Loại A, C, B vì đều là liên từ cần S + V."
      },
      {
        "q": "Customers are advised to order holiday gift baskets early _____ shipping carriers experience peak volumes in December.",
        "qVi": "Khách hàng được khuyên nên đặt giỏ quà lễ sớm _____ các đơn vị vận chuyển gặp lượng hàng đỉnh điểm vào tháng Mười Hai.",
        "opts": [
          "because of",
          "as",
          "owing to",
          "due to"
        ],
        "optsVi": [
          "do / bởi vì (Giới từ + cụm N)",
          "bởi vì (Liên từ + S+V)",
          "do (Giới từ + cụm N)",
          "do (Giới từ + cụm N)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (as). Sau chỗ trống có mệnh đề hoàn chỉnh (S = shipping carriers, V = experience) -> dùng liên từ nguyên nhân as (= because). Loại A, C, D vì đều là giới từ."
      },
      {
        "q": "The board postponed the factory expansion _____ rising steel prices and stricter import tariffs.",
        "qVi": "Hội đồng quản trị đã hoãn việc mở rộng nhà máy _____ giá thép tăng cao và thuế nhập khẩu siết chặt hơn.",
        "opts": [
          "since",
          "because",
          "on account of",
          "now that"
        ],
        "optsVi": [
          "vì (Liên từ + S+V)",
          "bởi vì (Liên từ + S+V)",
          "do / bởi vì (Giới từ + cụm N)",
          "vì giờ đây (Liên từ + S+V)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (on account of). Phía sau là cụm danh từ ghép (rising steel prices and stricter import tariffs — không có động từ chính) -> chọn giới từ nguyên nhân on account of (= because of). Loại B, A, D vì đều là liên từ."
      },
      {
        "q": "_____ the updated inventory software automates reorder alerts, store managers spend far less time on manual counts.",
        "qVi": "_____ phần mềm tồn kho mới tự động hóa cảnh báo đặt lại hàng, quản lý cửa hàng dành ít thời gian hơn hẳn cho việc kiểm đếm thủ công.",
        "opts": [
          "Since",
          "Thanks to",
          "Because of",
          "Due to"
        ],
        "optsVi": [
          "Vì / Do (Liên từ + S+V)",
          "Nhờ có (Giới từ + cụm N)",
          "Bởi vì (Giới từ + cụm N)",
          "Do (Giới từ + cụm N)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (Since). Sau chỗ trống có mệnh đề hoàn chỉnh (S = the updated inventory software, V = automates) -> chọn liên từ Since. Loại D, B, C vì đều là giới từ không đứng trước mệnh đề S + V."
      }
    ]
  },
  {
    "id": "tg_24",
    "order": 24,
    "level": 2,
    "unitTitle": "Chặng 2 • Bị động, Hòa hợp S–V, To-V/V-ing & Liên từ (350–550)",
    "category": "Liên từ & Giới từ",
    "partTag": "Part 5–6",
    "title": "Liên từ & Giới từ Nhượng bộ (although/while vs despite/in spite of)",
    "speedTip": "Mẹo 5 giây: Thấy hai vế trái nghĩa/tương phản -> kiểm tra sau chỗ trống: có Mệnh đề (S + V) chọn although / though / even though / while / whereas; chỉ có Cụm danh từ / V-ing chọn despite / in spite of / notwithstanding. Đặc biệt KHÔNG BAO GIỜ chọn 'despite of'!",
    "formula": "Liên từ + S + V: although / though / even though / while / whereas  |  Giới từ + N/V-ing: despite / in spite of / notwithstanding",
    "summary": "Cặp bẫy Nhượng bộ (Although vs Despite) luôn đi song hành với cặp Nguyên nhân trong TOEIC Part 5–6. Ngoài phân biệt mệnh đề và cụm danh từ, bạn cần phân biệt rõ Trạng từ nối (However, Nevertheless) đứng tách bằng dấu chấm/chấm phẩy.",
    "lectureHtml": "<h2>1. Bản chất cốt lõi &amp; Phản xạ 5 giây trong phòng thi ETS</h2>\n<p>Song hành cùng cặp Nguyên nhân là cặp <strong>Liên từ &amp; Giới từ Nhượng bộ / Tương phản</strong> (<code>although / though / even though / while / whereas</code> đối đầu với <code>despite / in spite of / notwithstanding</code>, cùng với <strong>Trạng từ nối <code>however / nevertheless / nonetheless</code></strong>). Trong mỗi đề thi TOEIC Part 5 và Part 6, chuyên đề này xuất hiện đều đặn từ <strong>2 đến 3 câu</strong> — và điều tuyệt vời là phần lớn chúng kiểm tra <strong>cấu trúc ngữ pháp + dấu câu</strong> chứ không đánh đố từ vựng hiếm!</p>\n<p>Hãy khắc ghi bộ <strong>3 phản xạ 5 giây</strong> sau đây để giải nhanh toàn bộ câu hỏi Nhượng bộ &amp; Tương phản:</p>\n<ul>\n  <li><strong>Phản xạ 1 (Soi sau chỗ trống — Mệnh đề vs Cụm Danh từ):</strong> Có <code>S + V chia thì</code> → chọn Liên từ (<code>although / though / even though / while / whereas</code>). Chỉ có Cụm Danh từ hoặc <code>V-ing</code> → chọn Giới từ (<code>despite / in spite of / notwithstanding</code>).</li>\n  <li><strong>Phản xạ 2 (Gạch bỏ ngay phương án rác <code>despite of</code>):</strong> Trong tiếng Anh <strong>KHÔNG BAO GIỜ tồn tại cụm <del>despite of</del></strong>! Chỉ có <code>despite + N</code> hoặc <code>in spite of + N</code>. Thấy <del>despite of</del> là gạch ngay lập tức.</li>\n  <li><strong>Phản xạ 3 (Nhận diện dấu câu độc quyền của <code>however / nevertheless</code>):</strong> Nếu chỗ trống đứng sau dấu chấm (<code>.</code>) hoặc dấu chấm phẩy (<code>;</code>) và <strong>có dấu phẩy (<code>,</code>) ngay sau chỗ trống</strong> (ví dụ <code>; _____, S + V</code> hoặc <code>. _____, S + V</code>) → chọn ngay Trạng từ nối (<code>However / Nevertheless / Nonetheless</code>); ngược lại, nếu phía sau KHÔNG có dấu phẩy mà đi thẳng vào <code>S + V</code> nối với mệnh đề chính → tuyệt đối loại <code>however</code>!</li>\n</ul>\n\n<h3>Mẹo kết hợp Nghe &amp; Đọc: Phát âm bộ từ khóa Nhượng bộ chuẩn ETS</h3>\n<ul>\n  <li><span class=\"lp-ex\">although</span> đọc là <span class=\"lp-ipa\">/ɔːlˈðoʊ/</span> (âm <code>th</code> hữu thanh <span class=\"lp-ipa\">/ð/</span>, đuôi <code>gh</code> hoàn toàn câm).</li>\n  <li><span class=\"lp-ex\">despite</span> đọc là <span class=\"lp-ipa\">/dɪˈspaɪt/</span>, nhấn âm tiết thứ hai.</li>\n  <li><span class=\"lp-ex\">whereas</span> đọc là <span class=\"lp-ipa\">/ˌwerˈæz/</span> — cực hay xuất hiện trong câu đối chiếu hai sản phẩm hoặc hai khu vực ở Part 3–4.</li>\n</ul>\n\n<h2>2. Ma trận Phân biệt 3 Nhóm từ Tương phản &amp; Nhượng bộ chuẩn ETS</h2>\n<p>Lỗi phổ biến nhất của thí sinh là đánh đồng <code>Although</code>, <code>Despite</code> và <code>However</code> vì cả ba đều mang nghĩa trái ngược. Bảng ma trận dưới đây tách bạch hoàn toàn cách dùng của 3 nhóm này:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Nhóm từ loại</th>\n      <th>Từ khóa chuẩn ETS</th>\n      <th>Cấu trúc &amp; Dấu câu bắt buộc</th>\n      <th>Ví dụ công sở chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><strong>Nhóm 1: Liên từ Nhượng bộ</strong></td>\n      <td><code>although / though / even though</code> (mặc dù)</td>\n      <td><code>Liên từ + S1 + V1, S2 + V2</code><br>(<strong>Cấm</strong> thêm <code>but</code> ở vế sau!)</td>\n      <td><span class=\"lp-ex\">Although shipping costs rose, retail prices stayed unchanged.</span><br>(Mặc dù chi phí vận chuyển tăng, giá bán lẻ vẫn giữ nguyên.)</td>\n    </tr>\n    <tr>\n      <td><strong>Nhóm 1b: Liên từ Tương phản / Giả định</strong></td>\n      <td><code>while / whereas</code> (trong khi)<br><code>even if</code> (ngay cả khi)</td>\n      <td><code>S1 + V1, whereas + S2 + V2</code><br>(<code>while/whereas</code> đối chiếu 2 đối tượng)</td>\n      <td><span class=\"lp-ex\">Hardware sales rose 12%, whereas software fees held steady.</span><br>(Doanh số phần cứng tăng 12%, trong khi phí phần mềm giữ ổn định.)</td>\n    </tr>\n    <tr>\n      <td><strong>Nhóm 2: Giới từ Nhượng bộ</strong></td>\n      <td><code>despite / in spite of / notwithstanding</code> (bất chấp / mặc dù)</td>\n      <td><code>Giới từ + Cụm N / V-ing</code><br>(<code>despite the fact that + S + V</code>)</td>\n      <td><span class=\"lp-ex\">Despite strict budget limits, the team finished ahead of schedule.</span><br>(Mặc dù giới hạn ngân sách chặt chẽ, nhóm vẫn xong trước tiến độ.)</td>\n    </tr>\n    <tr>\n      <td><strong>Nhóm 3: Trạng từ nối (Conjunctive Adverbs)</strong></td>\n      <td><code>however / nevertheless / nonetheless</code> (tuy nhiên / dù vậy)</td>\n      <td><code>S1 + V1; however, S2 + V2</code><br>hoặc <code>S1 + V1. However, S2 + V2</code></td>\n      <td><span class=\"lp-ex\">The prototype passed lab tests; however, field trials remain pending.</span><br>(Mẫu thử đã qua kiểm tra phòng lab; tuy nhiên thử nghiệm thực địa vẫn đang chờ.)</td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Hai bẫy nâng cao về vị trí của <code>though</code>, <code>however</code> và cụm <code>despite the fact that</code></h3>\n<ul>\n  <li><strong><code>despite + V-ing</code> cùng chủ ngữ:</strong> Khi hai vế có chung chủ ngữ, ETS rất thích dùng <code>Despite + V-ing</code> đầu câu: <span class=\"lp-ex\">Despite facing fierce online competition, the bookstore doubled its revenue.</span> Nhìn thấy <code>V-ing</code> ngay sau chỗ trống (<code>facing</code>) mà không có chủ ngữ đứng trước → loại ngay <code>Although</code> và chọn <code>Despite / In spite of</code>!</li>\n  <li><strong>Vị trí đặc biệt của <code>however</code> đứng giữa mệnh đề:</strong> Ngoài vị trí đầu câu sau dấu chấm hoặc chấm phẩy, <code>however</code> đôi khi được kẹp giữa hai dấu phẩy ngay trong câu thứ hai: <span class=\"lp-ex\">The first draft was rejected. The revised proposal, however, won unanimous praise.</span> Dấu hiệu nhận biết vẫn là <strong>hai dấu phẩy kẹp hai bên</strong>!</li>\n  <li><strong>Cụm mở rộng <code>despite the fact that + S + V</code>:</strong> Chữ <code>the fact that</code> biến mệnh đề phía sau thành một danh ngữ, nên vẫn đi với giới từ <code>despite / in spite of</code>.</li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Báo cáo &amp; Thông báo (Part 5–6–7)</h2>\n<p>Các từ nối Nhượng bộ và Tương phản xuất hiện dày đặc trong báo cáo kinh doanh và câu hỏi suy luận Part 6–7:</p>\n<ul>\n  <li><strong>Trong Part 6 (Điền từ đoạn văn):</strong> Khi chỗ trống nằm ở đầu câu thứ 2 hoặc thứ 3 của một email thông báo (<code>_____, all walk-in appointments will still be honored.</code>), ta nhận ra ngay vị trí của Trạng từ nối <code>However / Nevertheless</code> dựa vào dấu phẩy đi kèm ngay phía sau và sự đảo chiều ý nghĩa so với câu trước đó.</li>\n  <li><strong>Trong Báo cáo đối chiếu doanh thu (Part 7):</strong> Liên từ <code>whereas / while</code> giúp tác giả đặt hai chi nhánh hoặc hai dòng sản phẩm cạnh nhau để so sánh tương phản trong một câu duy nhất: <span class=\"lp-ex\">Online subscriptions surged in Europe, whereas print circulation declined slightly in North America.</span></li>\n  <li><strong>Trong Thư ghi nhận nỗ lực / Thông cáo báo chí (Part 5–7):</strong> Cụm <code>Despite + N</code> mở đầu câu tôn vinh thành tích đạt được vượt qua trở ngại: <span class=\"lp-ex\">Despite supply-chain disruptions last winter, the plant maintained a 99% on-time delivery rate.</span></li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS trong Part 5</h2>\n<p>Dưới đây là 4 cái bẫy phổ biến nhất mà đề thi TOEIC hay dùng để thử phản xạ phân biệt Từ loại &amp; Dấu câu ở chuyên đề Nhượng bộ:</p>\n\n<blockquote>\n  <strong>Bẫy 1 — Bẫy <code>Despite + V-ing</code> (Không thấy danh từ thường, chỉ thấy <code>V-ing</code> sau chỗ trống)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">_____ operating with a smaller marketing budget than last year, the agency attracted thirty new corporate accounts.</span>\n  (A) Although &nbsp;|&nbsp; (B) Even though &nbsp;|&nbsp; (C) Despite &nbsp;|&nbsp; (D) Whereas<br>\n  <strong>Mổ xẻ:</strong> Đứng ngay sau chỗ trống là danh động từ <code>operating with a smaller marketing budget</code> — hoàn toàn <strong>không có Chủ ngữ và Động từ chia thì</strong>! Loại ngay 3 liên từ (A), (B), (D); chọn giới từ <strong>(C) Despite</strong> (<span class=\"lp-ex\">Despite operating with a smaller budget, the agency attracted thirty new accounts.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Bẫy Dấu câu kẹp giữa dấu chấm phẩy <code>; _____ ,</code> (<code>However</code> vs <code>Although / Despite</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The automated invoicing upgrade reduced data-entry time by half; _____, several overseas branches requested bilingual templates.</span>\n  (A) although &nbsp;|&nbsp; (B) despite &nbsp;|&nbsp; (C) however &nbsp;|&nbsp; (D) even though<br>\n  <strong>Mổ xẻ:</strong> Nhìn hai dấu câu bao quanh chỗ trống: dấu chấm phẩy (<code>;</code>) ở trước và dấu phẩy (<code>,</code>) ở ngay sau! Liên từ phụ thuộc (<code>although, even though</code>) và giới từ (<code>despite</code>) không đứng kẹp kiểu trạng từ độc lập như vậy. Đây là vị trí chuẩn mực của trạng từ nối <strong>(C) however</strong> (<span class=\"lp-ex\">The upgrade reduced data-entry time; however, branches requested bilingual templates.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Lỗi ghép hai mệnh đề độc lập chỉ bằng một dấu phẩy (Comma Splice Trap)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">_____ the downtown showroom experienced minor flooding on Tuesday, all weekend appointments proceeded as planned.</span>\n  (A) However &nbsp;|&nbsp; (B) Despite &nbsp;|&nbsp; (C) Although &nbsp;|&nbsp; (D) Nevertheless<br>\n  <strong>Mổ xẻ:</strong> Phía sau chỗ trống có đầy đủ mệnh đề <code>the downtown showroom experienced...</code> (loại B) và nối với mệnh đề chính ở sau bằng <strong>một dấu phẩy</strong> (không có dấu chấm phẩy hay dấu chấm tách câu, và ngay sau chỗ trống không có dấu phẩy!). <code>However</code> và <code>Nevertheless</code> không thể nối hai mệnh đề liền nhau như liên từ được! Đáp án duy nhất đúng ngữ pháp là liên từ <strong>(C) Although</strong> (<span class=\"lp-ex\">Although the showroom experienced flooding, all appointments proceeded as planned.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Dùng nhầm <code>whereas / while</code> đối chiếu số liệu vs <code>despite</code></strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Consumer electronics revenue expanded by eighteen percent in Asia, _____ domestic appliance sales remained relatively flat.</span>\n  (A) despite &nbsp;|&nbsp; (B) whereas &nbsp;|&nbsp; (C) however &nbsp;|&nbsp; (D) in spite of<br>\n  <strong>Mổ xẻ:</strong> Sau dấu phẩy là mệnh đề đầy đủ <code>domestic appliance sales (S) remained (V) relatively flat</code> (loại A và D). Không có dấu chấm phẩy trước chỗ trống và không có dấu phẩy ngay sau chỗ trống (loại C). Chọn ngay liên từ tương phản <strong>(B) whereas</strong> (<span class=\"lp-ex\">Electronics revenue expanded in Asia, whereas appliance sales remained flat.</span>).\n</blockquote>\n\n<h2>5. Bảng 10 Cụm Nhượng bộ &amp; Tương phản Tần suất cao nhất trong TOEIC</h2>\n<p>Ghi nhớ nhanh 10 cụm từ sau giúp bạn làm mượt cả câu hỏi ngữ pháp Part 5 lẫn điền đoạn văn Part 6:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Cụm chuẩn ETS</th>\n      <th>Loại từ</th>\n      <th>Theo sau là gì?</th>\n      <th>Ví dụ thực tế</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><code>although / even though</code></td>\n      <td>Liên từ</td>\n      <td><code>S + V</code></td>\n      <td><span class=\"lp-ex\">Even though costs rose, we kept client fees fixed.</span></td>\n    </tr>\n    <tr>\n      <td><code>whereas / while</code></td>\n      <td>Liên từ</td>\n      <td><code>S + V</code> (so sánh trái ngược)</td>\n      <td><span class=\"lp-ex\">Train fares rose, while bus passes remained cheap.</span></td>\n    </tr>\n    <tr>\n      <td><code>even if</code></td>\n      <td>Liên từ</td>\n      <td><code>S + V</code> (giả định tương lai)</td>\n      <td><span class=\"lp-ex\">Even if rain persists, the indoor expo will run.</span></td>\n    </tr>\n    <tr>\n      <td><code>despite + N / V-ing</code></td>\n      <td>Giới từ</td>\n      <td>Cụm N / <code>V-ing</code></td>\n      <td><span class=\"lp-ex\">Despite initial skepticism, the app gained users fast.</span></td>\n    </tr>\n    <tr>\n      <td><code>in spite of + N / V-ing</code></td>\n      <td>Giới từ ghép</td>\n      <td>Cụm N / <code>V-ing</code></td>\n      <td><span class=\"lp-ex\">In spite of heavy fog, every courier arrived on time.</span></td>\n    </tr>\n    <tr>\n      <td><code>notwithstanding + N</code></td>\n      <td>Giới từ (rất trang trọng)</td>\n      <td>Cụm N (hay gặp trong hợp đồng)</td>\n      <td><span class=\"lp-ex\">Notwithstanding minor delays, phase one concluded today.</span></td>\n    </tr>\n    <tr>\n      <td><code>despite the fact that</code></td>\n      <td>Cụm liên từ</td>\n      <td><code>S + V</code></td>\n      <td><span class=\"lp-ex\">We hired extra staff despite the fact that sales dipped.</span></td>\n    </tr>\n    <tr>\n      <td><code>however, + S + V</code></td>\n      <td>Trạng từ nối</td>\n      <td>Đứng sau <code>.</code> hoặc <code>;</code>, trước <code>,</code></td>\n      <td><span class=\"lp-ex\">The bid was low; however, delivery times were slow.</span></td>\n    </tr>\n    <tr>\n      <td><code>nevertheless / nonetheless</code></td>\n      <td>Trạng từ nối</td>\n      <td>Đứng sau <code>.</code> hoặc <code>;</code>, trước <code>,</code></td>\n      <td><span class=\"lp-ex\">Tests showed minor wear; nonetheless, parts passed.</span></td>\n    </tr>\n    <tr>\n      <td><code>on the contrary / in contrast</code></td>\n      <td>Cụm trạng từ nối</td>\n      <td>Đứng đầu câu sau <code>.</code> hoặc <code>;</code>, trước <code>,</code></td>\n      <td><span class=\"lp-ex\">In contrast, eastern depots reported record speed.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người học Việt Nam</h2>\n<p>Dưới đây là 5 lỗi sai kinh điển nhất khi người Việt dịch từ \"mặc dù\" và \"tuy nhiên\" sang tiếng Anh:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai phổ biến</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp cần sửa</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ Despite of the bad weather, the flight departed on time.</del></td>\n      <td><span class=\"lp-ex\">Despite the bad weather, the flight departed on time.</span></td>\n      <td>Tuyệt đối không thêm <code>of</code> sau <code>despite</code>; chỉ có <code>despite + N</code> hoặc <code>in spite of + N</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Although he worked hard, but he missed the quota.</del></td>\n      <td><span class=\"lp-ex\">Although he worked hard, he missed the quota.</span></td>\n      <td>Đã có liên từ <code>Although</code> ở đầu câu thì không bao giờ viết thêm <code>but</code> ở vế sau.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Although the tight deadline, we finished the report.</del></td>\n      <td><span class=\"lp-ex\">Despite the tight deadline, we finished the report.</span></td>\n      <td><code>The tight deadline</code> là cụm danh từ (thiếu động từ chia thì), phải dùng giới từ <code>Despite / In spite of</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ The printer is fast, however, it uses much ink.</del></td>\n      <td><span class=\"lp-ex\">The printer is fast; however, it uses much ink.</span></td>\n      <td>Không dùng dấu phẩy đơn trước <code>however</code> để nối hai mệnh đề độc lập; phải dùng dấu chấm phẩy <code>;</code> hoặc tách câu bằng dấu chấm.</td>\n    </tr>\n    <tr>\n      <td><del>❌ In spite of the traffic was heavy, I arrived early.</del></td>\n      <td><span class=\"lp-ex\">Although the traffic was heavy, I arrived early.</span></td>\n      <td><code>The traffic was heavy</code> là một mệnh đề <code>S + V</code>, không đi sau giới từ <code>In spite of</code>.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<p>Gặp câu hỏi có các đáp án Nhượng bộ / Tương phản, bạn chỉ cần chạy 3 bước kiểm tra kỹ thuật dưới đây:</p>\n<ol>\n  <li><strong>Bước 1 — Soi Dấu câu xung quanh chỗ trống:</strong> Nếu thấy <code>; _____ ,</code> hoặc đầu câu mới <code>_____ , S + V</code> → chốt ngay Trạng từ nối (<code>However / Nevertheless / Nonetheless</code>). Nếu nối trực tiếp 2 vế câu không có dấu phẩy ngay sau chỗ trống → loại hết Trạng từ nối!</li>\n  <li><strong>Bước 2 — Soi thành phần ngay sau chỗ trống:</strong> Thấy <code>S + V chia thì</code> → chọn Liên từ (<code>although / even though / while / whereas</code>). Thấy Cụm Danh từ hoặc <code>V-ing</code> → chọn Giới từ (<code>despite / in spite of / notwithstanding</code>).</li>\n  <li><strong>Bước 3 — Kiểm tra bẫy hình thức:</strong> Gạch bỏ <del>despite of</del> nếu thấy xuất hiện trong đáp án, và kiểm tra xem vế sau có chữ <code>but</code> thừa không.</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">_____ having fewer retail outlets than its national competitor, Horizon Books leads the province in customer loyalty.</span>\n  (A) Although &nbsp;|&nbsp; (B) Even though &nbsp;|&nbsp; (C) Despite &nbsp;|&nbsp; (D) Whereas<br>\n  <em>Đáp án:</em> <strong>(C) Despite</strong> — Sau chỗ trống là cụm danh động từ <code>having fewer retail outlets...</code> (không có chủ ngữ và động từ chia thì) → chọn giới từ <code>Despite</code>. Câu chuẩn: <span class=\"lp-ex\">Despite having fewer retail outlets, Horizon Books leads in customer loyalty.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">The solar microgrid supplied power reliably throughout winter; _____, maintenance engineers scheduled an annual checkup for April.</span>\n  (A) although &nbsp;|&nbsp; (B) nevertheless &nbsp;|&nbsp; (C) despite &nbsp;|&nbsp; (D) whereas<br>\n  <em>Đáp án:</em> <strong>(B) nevertheless</strong> — Chỗ trống kẹp giữa dấu chấm phẩy <code>;</code> và dấu phẩy <code>,</code> nối hai mệnh đề độc lập → vị trí của trạng từ nối <code>nevertheless</code>. Câu chuẩn: <span class=\"lp-ex\">The microgrid supplied power reliably; nevertheless, engineers scheduled a checkup.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">_____ the newly implemented courier tracking software cost more upfront, it reduced lost-parcel claims by forty percent.</span>\n  (A) Despite &nbsp;|&nbsp; (B) In spite of &nbsp;|&nbsp; (C) Even though &nbsp;|&nbsp; (D) However<br>\n  <em>Đáp án:</em> <strong>(C) Even though</strong> — Sau chỗ trống có mệnh đề hoàn chỉnh <code>the tracking software (S) cost (V) more upfront</code> và hai vế nối nhau bằng một dấu phẩy giữa câu → chọn liên từ <code>Even though</code>. Câu chuẩn: <span class=\"lp-ex\">Even though the tracking software cost more upfront, it reduced claims by forty percent.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">Wholesale orders from European supermarkets grew steadily last quarter, _____ shipments to domestic chains held roughly constant.</span>\n  (A) despite &nbsp;|&nbsp; (B) whereas &nbsp;|&nbsp; (C) however &nbsp;|&nbsp; (D) notwithstanding<br>\n  <em>Đáp án:</em> <strong>(B) whereas</strong> — Sau dấu phẩy là mệnh đề hoàn chỉnh nêu số liệu trái ngược (tăng đều vs giữ nguyên) → chọn liên từ tương phản <code>whereas</code>. Câu chuẩn: <span class=\"lp-ex\">European orders grew steadily, whereas domestic shipments held roughly constant.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">_____ the unexpected resignation of two lead architects, the municipal library renovation remained squarely on schedule.</span>\n  (A) In spite of &nbsp;|&nbsp; (B) Although &nbsp;|&nbsp; (C) Even if &nbsp;|&nbsp; (D) However<br>\n  <em>Đáp án:</em> <strong>(A) In spite of</strong> — Phía sau chỗ trống là cụm danh từ dài <code>the unexpected resignation of two lead architects</code> (không có động từ chia thì) → chọn giới từ ghép <code>In spite of</code>. Câu chuẩn: <span class=\"lp-ex\">In spite of the resignation of two architects, the library renovation stayed on schedule.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. Liên từ Nhượng bộ & Tương phản (+ Mệnh đề S + V)",
        "bullets": [
          "although / though / even though (mặc dù): nối mệnh đề chính và mệnh đề phụ trái nghĩa; KHÔNG dùng thêm but ở mệnh đề còn lại.",
          "while / whereas (trong khi — tương phản hai đối tượng): Sales in Europe rose sharply, whereas domestic orders remained flat.",
          "even if (ngay cả khi — mang sắc thái giả định tương lai): Even if the shipment arrives tonight, inspection starts tomorrow."
        ]
      },
      {
        "heading": "2. Giới từ Nhượng bộ (+ N/V-ing) & Phân biệt Trạng từ nối However",
        "bullets": [
          "despite / in spite of / notwithstanding (mặc dù/bất chấp) + Cụm danh từ hoặc V-ing (Despite heavy competition, the brand grew; In spite of facing delays...).",
          "Cạm bẫy kinh điển: despite KHÔNG đi với of (chỉ có in spite of hoặc despite the fact that + S + V).",
          "Phân biệt với Trạng từ nối However / Nevertheless / Nonetheless: đứng đầu câu mới (hoặc sau dấu chấm phẩy ;) và LUÔN có dấu phẩy ngay sau nó, KHÔNG dùng để nối hai mệnh đề chỉ ngăn cách bởi một dấu phẩy!"
        ]
      }
    ],
    "examples": [
      {
        "en": "<b>Despite</b> initial concerns over raw material costs, the new factory opened right on schedule.",
        "vi": "Mặc dù có những lo ngại ban đầu về chi phí nguyên liệu, nhà máy mới vẫn khai trương đúng tiến độ.",
        "note": "Initial concerns over raw material costs là cụm danh từ -> chọn giới từ Despite."
      },
      {
        "en": "<b>Even though</b> the candidate had limited management experience, her technical portfolio impressed the hiring panel.",
        "vi": "Mặc dù ứng viên có ít kinh nghiệm quản lý, hồ sơ chuyên môn của cô đã gây ấn tượng với hội đồng tuyển dụng.",
        "note": "Có đầy đủ chủ ngữ (the candidate) và động từ (had) -> chọn liên từ Even though."
      },
      {
        "en": "The west wing offices will undergo rewiring on Saturday; <b>however</b>, the main reception desk will remain open.",
        "vi": "Các văn phòng khu tây sẽ được đi lại dây điện vào thứ Bảy; tuy nhiên, quầy lễ tân chính vẫn mở cửa.",
        "note": "Nằm giữa dấu chấm phẩy (;) và dấu phẩy (,) -> vị trí chuẩn của trạng từ nối however."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Despite of the severe snowstorm, all regional couriers completed their routes.",
        "right": "<b>Despite</b> (hoặc <b>In spite of</b>) the severe snowstorm, all regional couriers completed their routes.",
        "exp": "Tuyệt đối không viết 'despite of' — chỉ dùng despite + N hoặc in spite of + N."
      },
      {
        "wrong": "Although the marketing budget was cut, but quarterly sales still increased.",
        "right": "<b>Although</b> the marketing budget was cut, quarterly sales still increased.",
        "exp": "Trong tiếng Anh, khi đã dùng Although ở vế trước thì không được thêm but ở vế sau."
      }
    ],
    "quiz": [
      {
        "q": "_____ the tight renovation schedule, the interior contractors finished refurbishing all twenty guest suites on time.",
        "qVi": "_____ tiến độ cải tạo gấp rút, các nhà thầu nội thất đã hoàn tất việc tân trang toàn bộ hai mươi phòng nghỉ đúng hạn.",
        "opts": [
          "Although",
          "Even though",
          "However",
          "Despite"
        ],
        "optsVi": [
          "Mặc dù (Liên từ + S+V)",
          "Mặc dù (Liên từ + S+V)",
          "Tuy nhiên (Trạng từ nối)",
          "Mặc dù (Giới từ + cụm N)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (Despite). Phía sau chỗ trống là cụm danh từ the tight renovation schedule (không có động từ chia thì) -> chọn giới từ nhượng bộ Despite. Loại A, B (liên từ cần S + V) và C (trạng từ nối cần dấu phẩy ngay sau)."
      },
      {
        "q": "_____ our flagship store in Zurich posted record holiday sales, online purchases declined slightly in the same period.",
        "qVi": "_____ cửa hàng chủ lực tại Zurich đạt doanh số mùa lễ kỷ lục, lượng mua trực tuyến giảm nhẹ trong cùng giai đoạn.",
        "opts": [
          "Despite",
          "While",
          "In spite of",
          "Due to"
        ],
        "optsVi": [
          "Mặc dù (Giới từ + cụm N)",
          "Trong khi / Mặc dù (Liên từ + S+V)",
          "Mặc dù (Giới từ + cụm N)",
          "Do (Giới từ + cụm N)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (While). Hai mệnh đề nêu sự tương phản (cửa hàng tăng kỷ lục vs trực tuyến giảm nhẹ) và sau chỗ trống có S + V (posted) -> chọn liên từ tương phản While. Loại A, C, D vì đều là giới từ."
      },
      {
        "q": "The software patch resolved most display errors; _____, a few older tablets still require a manual restart.",
        "qVi": "Bản vá phần mềm đã khắc phục hầu hết lỗi hiển thị; _____, một vài máy tính bảng đời cũ vẫn cần khởi động lại thủ công.",
        "opts": [
          "although",
          "despite",
          "however",
          "whereas"
        ],
        "optsVi": [
          "mặc dù (Liên từ phụ thuộc)",
          "mặc dù (Giới từ + cụm N)",
          "tuy nhiên (Trạng từ nối)",
          "trong khi đó (Liên từ phụ thuộc)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (however). Chỗ trống đứng ngay sau dấu chấm phẩy (;) và trước dấu phẩy (,) nối ý tương phản giữa hai mệnh đề độc lập -> vị trí độc quyền của trạng từ nối however. Loại A, D (liên từ phụ thuộc) và B (giới từ)."
      },
      {
        "q": "_____ the frequent upgrades to the billing system, several corporate clients continued to experience invoice delays.",
        "qVi": "_____ những lần nâng cấp thường xuyên cho hệ thống thanh toán, một số khách hàng doanh nghiệp vẫn tiếp tục gặp tình trạng chậm hóa đơn.",
        "opts": [
          "In spite of",
          "Even though",
          "Although",
          "Nevertheless"
        ],
        "optsVi": [
          "Mặc dù (Giới từ + cụm N)",
          "Mặc dù (Liên từ + S+V)",
          "Mặc dù (Liên từ + S+V)",
          "Tuy nhiên (Trạng từ nối)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (In spite of). The frequent upgrades to the billing system là cụm danh từ không có động từ chính -> chọn giới từ In spite of. Loại B, C (liên từ cần S + V) và D (trạng từ nối)."
      },
      {
        "q": "Ms. Nakamura accepted the interim director position _____ it required relocating to Osaka for six months.",
        "qVi": "Cô Nakamura đã nhận vị trí giám đốc tạm quyền _____ công việc đòi hỏi chuyển đến Osaka trong sáu tháng.",
        "opts": [
          "despite",
          "in spite of",
          "however",
          "even though"
        ],
        "optsVi": [
          "mặc dù (Giới từ + cụm N)",
          "mặc dù (Giới từ + cụm N)",
          "tuy nhiên (Trạng từ nối)",
          "mặc dù (Liên từ + S+V)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (even though). Phía sau có mệnh đề đầy đủ (S = it, V = required) mang nghĩa nhượng bộ -> chọn liên từ even though. Loại A, B (giới từ) và C (trạng từ nối không nối liền hai mệnh đề không có dấu chấm phẩy)."
      },
      {
        "q": "_____ having fewer retail branches than its largest rival, Greenleaf Pharmacy leads the region in customer satisfaction.",
        "qVi": "_____ sở hữu ít chi nhánh bán lẻ hơn đối thủ lớn nhất, Nhà thuốc Greenleaf vẫn dẫn đầu khu vực về mức độ hài lòng khách hàng.",
        "opts": [
          "Although",
          "Despite",
          "Whereas",
          "However"
        ],
        "optsVi": [
          "Mặc dù (Liên từ + S+V)",
          "Mặc dù (Giới từ + V-ing)",
          "Trong khi (Liên từ + S+V)",
          "Tuy nhiên (Trạng từ nối)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (Despite). Phía sau chỗ trống là cụm danh động từ V-ing (having fewer retail branches...) -> chọn giới từ Despite + V-ing. Loại A, C (liên từ không đi trực tiếp trước V-ing dạng sở hữu/trạng thái ở cấu trúc này như giới từ) và D (trạng từ nối)."
      }
    ]
  },
  {
    "id": "tg_25",
    "order": 25,
    "level": 2,
    "unitTitle": "Chặng 2 • Bị động, Hòa hợp S–V, To-V/V-ing & Liên từ (350–550)",
    "category": "Liên từ & Giới từ",
    "partTag": "Part 5–6",
    "title": "Liên từ Thời gian & Điều kiện cơ bản (as soon as/once/before/until)",
    "speedTip": "Mẹo 5 giây: Phân biệt 2 cụm cực hay gặp trong TOEIC: ONCE (= ngay khi / một khi + S + V) và UNLESS (= trừ khi = if...not). Nhớ quy tắc phối thì: sau liên từ thời gian & điều kiện nói về tương lai, chia HIỆN TẠI ĐƠN (tuyệt đối không dùng will).",
    "formula": "Thời gian: once / as soon as / when / before / after / until / by the time + S + V  |  Điều kiện: if / unless / provided that / as long as + S + V",
    "summary": "Các liên từ thời gian và điều kiện xuất hiện dày đặc trong quy trình công việc, hướng dẫn đặt hàng và chính sách bảo hành TOEIC. Nắm vững nghĩa chính xác của once, until, unless và provided that giúp bạn giải quyết ngọt ngào cả Part 5 lẫn Part 6.",
    "lectureHtml": "<h2>1. Bản chất cốt lõi &amp; Phản xạ 5 giây trong phòng thi ETS</h2>\n<p>Trong văn bản quy trình làm việc, hướng dẫn đặt hàng, chính sách đổi trả và điều khoản hợp đồng TOEIC, <strong>Liên từ Thời gian</strong> (<code>once, as soon as, when, while</code>, <code>before, after, until, by the time</code>) và <strong>Liên từ Điều kiện</strong> (<code>if, unless, provided that, as long as, in case</code>) xuất hiện cực kỳ dày đặc ở cả Part 5, Part 6 lẫn Part 7. Điểm đặc thù của chuyên đề này là không chỉ kiểm tra <strong>phân biệt Liên từ (+ <code>S + V</code>) với Giới từ (+ <code>N</code>)</strong> mà còn kiểm tra <strong>sự chính xác về Logic hành động</strong> và <strong>quy tắc Phối thì tương lai</strong>.</p>\n<p>Bạn hãy ghi nhớ <strong>3 quy tắc phản xạ 5 giây</strong> sau đây:</p>\n<ul>\n  <li><strong>Phản xạ 1 (Từ khóa \"tủ\" của ETS — <code>ONCE</code> và <code>UNLESS</code>):</strong> Khi thấy <code>once</code> đứng đầu mệnh đề đi kèm <code>S + V</code> (nhất là trong thông báo quy trình), đừng chỉ dịch là \"một lần\" — trong TOEIC <strong><code>once</code> là liên từ nghĩa là \"ngay khi / một khi\"</strong> (tương đương <code>as soon as</code>)! Còn khi thấy <strong><code>unless</code></strong>, hãy thay ngay bằng <strong>\"trừ khi\" (= <code>if ... not</code>)</strong> và kiểm tra xem động từ phía sau <code>unless</code> phải ở dạng khẳng định!</li>\n  <li><strong>Phản xạ 2 (Cấm dùng <code>will</code> sau Liên từ Thời gian &amp; Điều kiện):</strong> Nếu vế chính chia Tương lai đơn (<code>will + V</code>) hoặc Câu mệnh lệnh (<code>Please submit...</code>), thì mệnh đề phụ mở đầu bằng <code>when, once, as soon as, before, after, until, if, unless</code> nói về tương lai <strong>BẮT BUỘC chia Hiện tại đơn</strong>, tuyệt đối loại <code>will</code>!</li>\n  <li><strong>Phản xạ 3 (Cảnh giác nhóm \"Độc quyền Giới từ\" <code>during / within / prior to</code>):</strong> Thấy sau chỗ trống là mệnh đề <code>S + V</code> thì lập tức gạch bỏ <code>during, within, prior to</code> (vì chúng chỉ là Giới từ!).</li>\n</ul>\n\n<h3>Mẹo kết hợp Nghe &amp; Đọc: Phát âm và bắt từ khóa điều kiện trong Part 2–3</h3>\n<ul>\n  <li><span class=\"lp-ex\">once</span> đọc là <span class=\"lp-ipa\">/wʌns/</span> (âm đầu <code>w</code> giống chữ <em>one</em>!) — cực hay xuất hiện trong câu trả lời thời điểm thực hiện ở Part 2: <span class=\"lp-ex\">Once the manager signs off, we will ship the order.</span></li>\n  <li><span class=\"lp-ex\">unless</span> đọc là <span class=\"lp-ipa\">/ənˈles/</span>, nhấn âm tiết thứ hai; nghe rõ tiền tố <span class=\"lp-ipa\">/ən/</span> để không nhầm thành <code>less</code> hay <code>if</code>.</li>\n</ul>\n\n<h2>2. Ma trận Liên từ Thời gian &amp; Điều kiện chuẩn ETS</h2>\n<p>Bảng ma trận dưới đây phân chia rõ chức năng, quy tắc phối thì và bẫy từ loại (Liên từ vs Giới từ) của từng từ khóa:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Nhóm / Từ khóa</th>\n      <th>Nghĩa chuẩn TOEIC</th>\n      <th>Từ loại &amp; Lưu ý Giới từ tương ứng</th>\n      <th>Ví dụ công sở chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><code>once / as soon as</code></td>\n      <td>ngay khi / một khi</td>\n      <td><strong>Chỉ là Liên từ</strong> (+ <code>S + V</code>)<br>(Giới từ tương ứng: <code>upon + N/V-ing</code>)</td>\n      <td><span class=\"lp-ex\">Once payment clears, digital receipts are e-mailed automatically.</span><br>(Ngay khi thanh toán được xác nhận, biên lai điện tử được gửi tự động.)</td>\n    </tr>\n    <tr>\n      <td><code>when / while</code></td>\n      <td>khi / trong khi</td>\n      <td><strong>Liên từ</strong> (+ <code>S + V</code> hoặc rút gọn)<br>(Giới từ tương ứng: <code>during + N</code>)</td>\n      <td><span class=\"lp-ex\">Please wear a badge while you are inside the laboratory.</span><br>(Vui lòng đeo thẻ trong khi bạn ở bên trong phòng thí nghiệm.)</td>\n    </tr>\n    <tr>\n      <td><code>before / after / until</code></td>\n      <td>trước khi / sau khi / cho đến khi</td>\n      <td><strong>Đa năng:</strong> Vừa là Liên từ (+ <code>S+V</code>), vừa là Giới từ (+ <code>N/V-ing</code>). Lưu ý <code>prior to</code> chỉ là Giới từ</td>\n      <td><span class=\"lp-ex\">Wait at reception until the security escort arrives.</span><br>(Hãy đợi ở lễ tân cho đến khi nhân viên an ninh dẫn đường tới.)</td>\n    </tr>\n    <tr>\n      <td><code>by the time</code></td>\n      <td>vào lúc mà (trước một mốc)</td>\n      <td><strong>Liên từ</strong> (+ <code>S + V</code>); vế chính hay chia <strong>Hoàn thành</strong> (<code>will have / had + V3</code>)</td>\n      <td><span class=\"lp-ex\">By the time the audit starts, all ledgers will have been checked.</span><br>(Vào lúc cuộc kiểm toán bắt đầu, mọi sổ sách sẽ đã được kiểm tra xong.)</td>\n    </tr>\n    <tr>\n      <td><code>if / unless</code></td>\n      <td>nếu / trừ khi (<code>= if...not</code>)</td>\n      <td><strong>Liên từ</strong>; sau <code>unless</code> <strong>không</strong> dùng thêm <code>not</code></td>\n      <td><span class=\"lp-ex\">The permit expires automatically unless you renew it online.</span><br>(Giấy phép tự động hết hạn trừ khi bạn gia hạn trực tuyến.)</td>\n    </tr>\n    <tr>\n      <td><code>provided (that) / providing (that) / as long as</code></td>\n      <td>miễn là / với điều kiện là</td>\n      <td><strong>Liên từ</strong> (+ <code>S + V</code>); nhấn mạnh điều kiện bắt buộc</td>\n      <td><span class=\"lp-ex\">Refunds are granted provided that tags remain attached.</span><br>(Tiền được hoàn lại miễn là nhãn mác vẫn còn gắn nguyên.)</td>\n    </tr>\n    <tr>\n      <td><code>in case</code></td>\n      <td>phòng khi / đề phòng</td>\n      <td><strong>Liên từ</strong> (+ <code>S + V</code>) (Giới từ: <code>in case of + N</code>)</td>\n      <td><span class=\"lp-ex\">Carry a printed copy in case Wi-Fi drops in the basement.</span><br>(Hãy mang bản in phòng khi Wi-Fi mất kết nối dưới tầng hầm.)</td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Phân biệt cặp siêu hay nhầm: <code>in case + S + V</code> vs <code>in case of + N</code> &amp; <code>until</code> vs <code>by</code></h3>\n<ul>\n  <li><strong><code>in case</code> vs <code>in case of</code>:</strong> Không có chữ <code>of</code> thì là Liên từ đi với mệnh đề (<span class=\"lp-ex\">in case the power fails</span>); có chữ <code>of</code> thì là Giới từ đi với cụm danh từ (<span class=\"lp-ex\">in case of a power failure</span>).</li>\n  <li><strong><code>until</code> (kéo dài liên tục đến mốc) vs <code>by</code> (hạn chót hoàn thành trước mốc):</strong> Dùng <code>until</code> cho hành động duy trì xuyên suốt (<span class=\"lp-ex\">The helpline stays open until 8:00 P.M.</span>); dùng <code>by</code> cho hạn chót một hành động (<span class=\"lp-ex\">Submit the form by 5:00 P.M.</span>).</li>\n  <li><strong>Phủ định kép với <code>not ... until</code>:</strong> Rất hay gặp trong hướng dẫn vận hành: <span class=\"lp-ex\">Do not open the printer cover until the cooling fan stops.</span></li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Quy trình, Chính sách &amp; Hợp đồng (Part 5–6–7)</h2>\n<p>Hiểu sắc thái chính xác của từng liên từ thời gian và điều kiện giúp bạn tránh bẫy suy luận trong Part 7:</p>\n<ul>\n  <li><strong>Trong Chính sách Hoàn tiền &amp; Bảo hành (Part 6–7):</strong> Các điều khoản miễn trừ trách nhiệm hoặc điều kiện áp dụng luôn dùng <code>unless</code>, <code>provided that</code> hoặc <code>as long as</code>. Nếu văn bản viết <span class=\"lp-ex\">Warranty coverage is void unless annual servicing is logged.</span>, bạn hiểu ngay: khách hàng bắt buộc phải ghi nhận bảo dưỡng hằng năm mới được bảo hành!</li>\n  <li><strong>Trong Hướng dẫn Đặt hàng &amp; Xác nhận (Part 5–6):</strong> Trình tự các bước luôn dùng <code>Once / As soon as + Hiện tại đơn, ... will + V</code>: <span class=\"lp-ex\">As soon as our warehouse verifies stock availability, we will issue your tracking number.</span></li>\n  <li><strong>Trong Lịch trình công tác &amp; Dự án (Part 7):</strong> Cấu trúc <code>by the time</code> giúp xác định sự việc nào xảy ra xong trước một sự kiện khác trong câu hỏi trình tự thời gian.</li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS trong Part 5</h2>\n<p>Dưới đây là 4 dạng bẫy thường trực trong chuyên đề Liên từ Thời gian và Điều kiện của ETS:</p>\n\n<blockquote>\n  <strong>Bẫy 1 — Bẫy Giới từ giả dạng Liên từ (<code>During / Prior to / Within</code> đối đầu <code>While / Once / As soon as</code>)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">_____ the maintenance crew replaces the main water valve, employees on the third floor should use the east restrooms.</span>\n  (A) During &nbsp;|&nbsp; (B) While &nbsp;|&nbsp; (C) Prior to &nbsp;|&nbsp; (D) Within<br>\n  <strong>Mổ xẻ:</strong> Đứng ngay sau chỗ trống là một mệnh đề hoàn chỉnh: <code>the maintenance crew (S) replaces (V) the main water valve</code>! Dù thấy chữ <code>During</code> dịch \"trong lúc\" rất xuôi tai, nhưng <code>During</code>, <code>Prior to</code> và <code>Within</code> đều là <strong>Giới từ</strong> (chỉ đi với cụm danh từ). Chỉ có liên từ <strong>(B) While</strong> đi được với <code>S + V</code> (<span class=\"lp-ex\">While the crew replaces the valve, employees should use the east restrooms.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Bẫy Dùng nhầm thì Tương lai <code>will</code> ngay sau Liên từ Thời gian / Điều kiện</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Our billing department will refund the security deposit as soon as the tenant _____ the office keys to building management.</span>\n  (A) will return &nbsp;|&nbsp; (B) returned &nbsp;|&nbsp; (C) returns &nbsp;|&nbsp; (D) returning<br>\n  <strong>Mổ xẻ:</strong> Thấy vế trước có <code>will refund</code> nên rất nhiều thí sinh chọn theo phản xạ (A) <code>will return</code>! Nhưng sau liên từ thời gian <code>as soon as</code> nói về tương lai, tiếng Anh <strong>cấm dùng <code>will</code></strong> và bắt buộc hạ xuống <strong>Hiện tại đơn</strong>! Chủ ngữ <code>the tenant</code> số ít nên chọn chuẩn <strong>(C) returns</strong> (<span class=\"lp-ex\">Our billing department will refund the deposit as soon as the tenant returns the keys.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Bẫy Logic Ngược nghĩa giữa <code>If</code> và <code>Unless</code></strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Your monthly cloud subscription will renew automatically at standard rates _____ you cancel it before the billing cutoff.</span>\n  (A) if &nbsp;|&nbsp; (B) unless &nbsp;|&nbsp; (C) once &nbsp;|&nbsp; (D) provided that<br>\n  <strong>Mổ xẻ:</strong> Đọc kỹ logic hai vế: gói đăng ký sẽ tự gia hạn <strong>TRỪ KHI</strong> bạn hủy nó trước hạn chót (tức là nếu bạn không hủy thì nó sẽ gia hạn). Chọn (A) <code>if</code> hay (D) <code>provided that</code> sẽ biến thành \"nếu bạn hủy thì nó lại tự gia hạn\" — vô lý hoàn toàn! Đáp án đúng là <strong>(B) unless</strong> (<span class=\"lp-ex\">Your subscription will renew automatically unless you cancel it before the cutoff.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Bẫy Nghĩa điều kiện bắt buộc với <code>provided that / as long as</code></strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Full-time staff may exchange up to three unused personal days for cash bonuses _____ their department head approves the request.</span>\n  (A) unless &nbsp;|&nbsp; (B) until &nbsp;|&nbsp; (C) provided that &nbsp;|&nbsp; (D) despite<br>\n  <strong>Mổ xẻ:</strong> Phía sau chỗ trống là mệnh đề <code>their department head approves the request</code> nêu điều kiện để nhân viên được quy đổi ngày phép (\"miễn là trưởng bộ phận phê duyệt\"). Loại (D) giới từ, loại (A) ngược nghĩa, loại (B) sai nghĩa thời gian; chốt ngay <strong>(C) provided that</strong> (<span class=\"lp-ex\">Staff may exchange unused days for bonuses provided that their manager approves.</span>).\n</blockquote>\n\n<h2>5. Bảng 12 Cụm Liên từ Thời gian &amp; Điều kiện Tần suất cao nhất</h2>\n<p>Ghi nhớ bảng 12 cấu trúc dưới đây giúp bạn làm mượt mọi câu hỏi quy trình và điều khoản TOEIC:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Cụm chuẩn ETS</th>\n      <th>Loại</th>\n      <th>Nghĩa tiếng Việt</th>\n      <th>Ví dụ ngữ cảnh thực tế</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><code>once + S + V</code></td>\n      <td>Thời gian</td>\n      <td>ngay khi / một khi</td>\n      <td><span class=\"lp-ex\">Once the inspector signs off, production resumes.</span></td>\n    </tr>\n    <tr>\n      <td><code>as soon as + S + V</code></td>\n      <td>Thời gian</td>\n      <td>ngay lập tức khi</td>\n      <td><span class=\"lp-ex\">Call our dispatch desk as soon as the truck arrives.</span></td>\n    </tr>\n    <tr>\n      <td><code>by the time + S + V</code></td>\n      <td>Thời gian</td>\n      <td>vào lúc mà</td>\n      <td><span class=\"lp-ex\">By the time guests arrive, dinner will be served.</span></td>\n    </tr>\n    <tr>\n      <td><code>until + S + V / N</code></td>\n      <td>Thời gian</td>\n      <td>cho đến khi</td>\n      <td><span class=\"lp-ex\">Keep the receipt until the warranty period ends.</span></td>\n    </tr>\n    <tr>\n      <td><code>prior to + N / V-ing</code></td>\n      <td>Giới từ thời gian</td>\n      <td>trước khi (không + <code>S+V</code>)</td>\n      <td><span class=\"lp-ex\">Prior to boarding, prepare your digital ticket.</span></td>\n    </tr>\n    <tr>\n      <td><code>during + Cụm N</code></td>\n      <td>Giới từ thời gian</td>\n      <td>trong suốt (không + <code>S+V</code>)</td>\n      <td><span class=\"lp-ex\">No photography is allowed during the keynote speech.</span></td>\n    </tr>\n    <tr>\n      <td><code>unless + S + V(khẳng định)</code></td>\n      <td>Điều kiện</td>\n      <td>trừ khi (nếu không...)</td>\n      <td><span class=\"lp-ex\">Deliveries take three days unless you choose express.</span></td>\n    </tr>\n    <tr>\n      <td><code>provided (that) + S + V</code></td>\n      <td>Điều kiện</td>\n      <td>miễn là / với điều kiện là</td>\n      <td><span class=\"lp-ex\">Parking is free provided that you validate your stub.</span></td>\n    </tr>\n    <tr>\n      <td><code>as long as + S + V</code></td>\n      <td>Điều kiện</td>\n      <td>miễn là</td>\n      <td><span class=\"lp-ex\">We accept returns as long as items remain unopened.</span></td>\n    </tr>\n    <tr>\n      <td><code>in case + S + V</code></td>\n      <td>Điều kiện dự phòng</td>\n      <td>phòng khi</td>\n      <td><span class=\"lp-ex\">Save an offline backup in case the network drops.</span></td>\n    </tr>\n    <tr>\n      <td><code>in case of + N</code></td>\n      <td>Giới từ dự phòng</td>\n      <td>trong trường hợp xảy ra...</td>\n      <td><span class=\"lp-ex\">In case of fire, use the nearest marked stairwell.</span></td>\n    </tr>\n    <tr>\n      <td><code>on condition that + S + V</code></td>\n      <td>Điều kiện trang trọng</td>\n      <td>với điều kiện là</td>\n      <td><span class=\"lp-ex\">The loan was approved on condition that assets stay insured.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người học Việt Nam</h2>\n<p>Dưới đây là 5 lỗi kinh điển nhất khi người học Việt Nam sử dụng các liên từ thời gian và điều kiện:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai phổ biến</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp cần sửa</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ When you will arrive in Osaka, call our office.</del></td>\n      <td><span class=\"lp-ex\">When you arrive in Osaka, call our office.</span></td>\n      <td>Trong mệnh đề thời gian bắt đầu bằng <code>when / once / as soon as / until</code> nói về tương lai, luôn chia Hiện tại đơn, cấm dùng <code>will</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Unless you don't confirm soon, seats will expire.</del></td>\n      <td><span class=\"lp-ex\">Unless you confirm soon, seats will expire.</span></td>\n      <td><code>Unless</code> đã chứa nghĩa phủ định (<code>if...not</code>), không bao giờ dùng thêm <code>don't / not</code> ở phía sau.</td>\n    </tr>\n    <tr>\n      <td><del>❌ During the system updates, you cannot log in.</del></td>\n      <td><span class=\"lp-ex\">While the system updates, you cannot log in.</span></td>\n      <td><code>During</code> là giới từ, không đứng trước mệnh đề <code>the system updates</code>; phải dùng liên từ <code>While</code> (hoặc <code>During the system update</code>).</td>\n    </tr>\n    <tr>\n      <td><del>❌ In case of the storm worsens, cancel the trip.</del></td>\n      <td><span class=\"lp-ex\">In case the storm worsens, cancel the trip.</span></td>\n      <td>Phía sau có mệnh đề <code>S + V</code> phải dùng <code>In case</code> (bỏ chữ <code>of</code>).</td>\n    </tr>\n    <tr>\n      <td><del>❌ Wait here by the shuttle bus arrives at Gate 2.</del></td>\n      <td><span class=\"lp-ex\">Wait here until the shuttle bus arrives at Gate 2.</span></td>\n      <td><code>By</code> chỉ là giới từ (hạn chót + danh từ); trước mệnh đề chỉ khoảng chờ liên tục phải dùng liên từ <code>until</code>.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<p>Mỗi khi gặp câu hỏi Part 5–6 về Thời gian &amp; Điều kiện, hãy thực hiện nhanh 3 bước kiểm tra sau:</p>\n<ol>\n  <li><strong>Bước 1 — Phân loại thành phần sau chỗ trống:</strong> Có <code>S + V</code> → loại ngay các Giới từ thuần (<code>during, within, prior to, in case of, despite</code>). Chỉ có Cụm Danh từ → loại các Liên từ thuần (<code>once, while, as soon as, unless, provided that</code>).</li>\n  <li><strong>Bước 2 — Kiểm tra Quy tắc Thì (nếu chỗ trống hỏi Động từ):</strong> Nếu động từ nằm bên trong mệnh đề bắt đầu bằng <code>when, once, as soon as, before, until, if, unless</code> hướng về tương lai → loại <code>will + V</code>, chọn <strong>Hiện tại đơn</strong>!</li>\n  <li><strong>Bước 3 — Kiểm tra Logic Khẳng định / Phủ định:</strong> Đọc nhanh hai vế để phân biệt <code>if / provided that</code> (nếu/miễn là) với <code>unless</code> (trừ khi), hoặc <code>as soon as / once</code> (ngay khi) với <code>until</code> (cho đến khi).</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">_____ the external auditors finish reviewing our third-quarter ledgers, the CFO will publish the annual financial statement.</span>\n  (A) During &nbsp;|&nbsp; (B) Once &nbsp;|&nbsp; (C) Within &nbsp;|&nbsp; (D) Prior to<br>\n  <em>Đáp án:</em> <strong>(B) Once</strong> — Sau chỗ trống có mệnh đề hoàn chỉnh <code>the external auditors (S) finish (V) reviewing...</code> → loại 3 giới từ (A), (C), (D); chọn liên từ thời gian <code>Once</code> (= ngay khi). Câu chuẩn: <span class=\"lp-ex\">Once the external auditors finish reviewing our ledgers, the CFO will publish the statement.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">Please keep your temporary parking permit visibly displayed on the dashboard _____ you exit the underground garage.</span>\n  (A) until &nbsp;|&nbsp; (B) during &nbsp;|&nbsp; (C) in case of &nbsp;|&nbsp; (D) unless<br>\n  <em>Đáp án:</em> <strong>(A) until</strong> — Mệnh đề sau <code>you exit the underground garage</code> nêu mốc kết thúc của hành động duy trì (\"giữ thẻ hiển thị cho đến khi bạn ra khỏi hầm\"). Loại (B), (C) vì là giới từ và (D) sai nghĩa. Câu chuẩn: <span class=\"lp-ex\">Keep your parking permit displayed until you exit the underground garage.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">Discounted early-bird registration for the design symposium applies _____ delegates complete online payment before October 1.</span>\n  (A) unless &nbsp;|&nbsp; (B) during &nbsp;|&nbsp; (C) as long as &nbsp;|&nbsp; (D) prior to<br>\n  <em>Đáp án:</em> <strong>(C) as long as</strong> — Phía sau có mệnh đề <code>delegates complete online payment...</code> nêu điều kiện bắt buộc để hưởng giá ưu đãi (\"miễn là thanh toán trước 1/10\"). Câu chuẩn: <span class=\"lp-ex\">Early-bird registration applies as long as delegates complete payment before October 1.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">As soon as the regional shipping depot _____ the returned merchandise, an automatic credit will post to your corporate card.</span>\n  (A) will inspect &nbsp;|&nbsp; (B) inspects &nbsp;|&nbsp; (C) inspected &nbsp;|&nbsp; (D) inspecting<br>\n  <em>Đáp án:</em> <strong>(B) inspects</strong> — Trong mệnh đề thời gian <code>As soon as...</code> nói về tương lai (vế chính chia <code>will post</code>), phải dùng Hiện tại đơn thay cho <code>will</code>; chủ ngữ <code>depot</code> số ít → <code>inspects</code>. Câu chuẩn: <span class=\"lp-ex\">As soon as the depot inspects the returned merchandise, an automatic credit will post.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">The shuttle driver always carries printed street maps of downtown _____ the onboard GPS unit loses satellite reception.</span>\n  (A) in case &nbsp;|&nbsp; (B) in case of &nbsp;|&nbsp; (C) unless &nbsp;|&nbsp; (D) until<br>\n  <em>Đáp án:</em> <strong>(A) in case</strong> — Hành động mang bản đồ giấy dự phòng cho tình huống có thể xảy ra (\"phòng khi GPS mất sóng\"), theo sau bởi mệnh đề <code>S + V</code> → dùng <code>in case</code> (bỏ <code>of</code>). Câu chuẩn: <span class=\"lp-ex\">The driver carries printed maps in case the GPS unit loses reception.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. Liên từ Thời gian trọng yếu trong TOEIC (Đi với S + V)",
        "bullets": [
          "once / as soon as (ngay khi / một khi): Once payment is confirmed, your ticket will be e-mailed.",
          "before (trước khi) vs after (sau khi); until (cho đến khi — hành động ở vế chính dừng hoặc bắt đầu đúng mốc đó).",
          "by the time (vào lúc mà): hay đi với Hoàn thành ở mệnh đề chính (By the time you arrive, we will have started).",
          "Lưu ý: before, after, until vừa là LIÊN TỪ (+ S + V) vừa là GIỚI TỪ (+ N/V-ing), còn when, while, once, as soon as là LIÊN TỪ."
        ]
      },
      {
        "heading": "2. Liên từ Điều kiện cơ bản (Đi với S + V)",
        "bullets": [
          "if (nếu) vs unless (trừ khi = if ... not -> sau unless KHÔNG dùng động từ phủ định!).",
          "provided (that) / providing (that) / as long as (miễn là / với điều kiện là): mang nghĩa tương đương if nhưng nhấn mạnh điều kiện bắt buộc trong hợp đồng.",
          "in case (phòng khi): mang nghĩa chuẩn bị dự phòng (Keep your receipt in case you need a refund)."
        ]
      }
    ],
    "examples": [
      {
        "en": "<b>Once</b> the quality-control team approves the final batch, shipping labels will be printed immediately.",
        "vi": "Ngay khi đội kiểm soát chất lượng phê duyệt lô hàng cuối cùng, nhãn vận chuyển sẽ được in ngay lập tức.",
        "note": "Once đóng vai trò liên từ (= as soon as) + mệnh đề hiện tại đơn (approves), vế chính dùng tương lai đơn (will be printed)."
      },
      {
        "en": "The conference room reservation will be canceled automatically <b>unless</b> you confirm attendance by noon.",
        "vi": "Lịch đặt phòng họp sẽ tự động bị hủy trừ khi bạn xác nhận tham dự trước buổi trưa.",
        "note": "Unless = if you do not (trừ khi bạn xác nhận), động từ sau unless để dạng khẳng định confirm."
      },
      {
        "en": "Full refunds are issued promptly <b>as long as</b> the merchandise remains unopened in its original box.",
        "vi": "Tiền hoàn lại đầy đủ được giải quyết nhanh chóng miễn là hàng hóa vẫn còn nguyên hộp chưa mở.",
        "note": "As long as (= provided that) nêu điều kiện áp dụng chính sách hoàn tiền."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Unless you do not submit the form today, your request will be delayed.",
        "right": "<b>Unless</b> you <b>submit</b> the form today, your request will be delayed.",
        "exp": "Unless đã mang nghĩa phủ định (if...not), nên không dùng thêm do not ở mệnh đề sau unless."
      },
      {
        "wrong": "Please keep your luggage tag until you will exit the customs area.",
        "right": "Please keep your luggage tag <b>until</b> you <b>exit</b> the customs area.",
        "exp": "Trong mệnh đề thời gian bắt đầu bằng until/once/as soon as nói về tương lai, luôn chia Hiện tại đơn thay vì will."
      }
    ],
    "quiz": [
      {
        "q": "_____ the warehouse inventory audit is completed, all pending distributor orders will be released for delivery.",
        "qVi": "_____ cuộc kiểm kê hàng tồn kho hoàn tất, tất cả các đơn hàng đang chờ của nhà phân phối sẽ được xuất kho giao hàng.",
        "opts": [
          "During",
          "Despite",
          "Once",
          "Until of"
        ],
        "optsVi": [
          "Trong suốt (Giới từ)",
          "Mặc dù (Giới từ)",
          "Ngay khi (Liên từ)",
          "Cho đến (Giới từ ghép)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (Once). Sau chỗ trống có mệnh đề (S = the warehouse inventory audit, V = is completed) mang nghĩa ngay khi hoàn tất kiểm kê thì đơn hàng sẽ được xuất kho -> chọn liên từ Once (= as soon as). Loại A, B (giới từ) và D (sai ngữ pháp)."
      },
      {
        "q": "Your corporate gym membership will automatically renew for another year _____ you submit a written cancellation request by May 15.",
        "qVi": "Thẻ thành viên phòng tập doanh nghiệp của bạn sẽ tự động gia hạn thêm một năm _____ bạn gửi yêu cầu hủy bằng văn bản trước ngày 15 tháng Năm.",
        "opts": [
          "unless",
          "if",
          "once",
          "as soon as"
        ],
        "optsVi": [
          "trừ khi (Liên từ điều kiện phủ định)",
          "nếu (Liên từ điều kiện)",
          "một khi / ngay khi (Liên từ thời gian)",
          "ngay khi (Liên từ thời gian)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (unless). Về nghĩa: thẻ hội viên sẽ tự động gia hạn TRỪ KHI bạn gửi yêu cầu hủy bằng văn bản trước 15/5 -> chọn unless (= if...not). Loại B, C, D vì làm ngược nghĩa hoàn toàn."
      },
      {
        "q": "Employees may claim reimbursement for client meals _____ they attach original itemized receipts to the expense form.",
        "qVi": "Nhân viên có thể yêu cầu hoàn chi phí tiếp khách ăn uống _____ họ đính kèm hóa đơn chi tiết gốc vào biểu mẫu thanh toán.",
        "opts": [
          "unless",
          "provided that",
          "despite",
          "during"
        ],
        "optsVi": [
          "trừ khi (Liên từ điều kiện phủ định)",
          "miễn là (Liên từ điều kiện)",
          "mặc dù (Giới từ)",
          "trong suốt (Giới từ)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (provided that). Mệnh đề sau nêu điều kiện bắt buộc (miễn là họ đính kèm hóa đơn chi tiết gốc) -> chọn liên từ điều kiện provided that. Loại A (ngược nghĩa trừ khi), C và D (giới từ)."
      },
      {
        "q": "Please do not unplug the network router _____ the green status light stops flashing.",
        "qVi": "Vui lòng không rút phích cắm bộ định tuyến mạng _____ đèn trạng thái màu xanh ngừng nhấp nháy.",
        "opts": [
          "since",
          "during",
          "while",
          "until"
        ],
        "optsVi": [
          "kể từ khi / bởi vì (Liên từ)",
          "trong suốt (Giới từ)",
          "trong khi (Liên từ thời gian)",
          "cho đến khi (Liên từ thời gian)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (until). Cấu trúc phủ định not ... until (đừng rút phích cắm cho đến khi đèn xanh ngừng nhấp nháy). Loại B (giới từ), C (trong khi - sai nghĩa hướng dẫn) và A (kể từ khi/vì - sai nghĩa)."
      },
      {
        "q": "Ms. Kowalski printed three extra copies of the financial summary _____ additional board members join the meeting unexpectedly.",
        "qVi": "Cô Kowalski đã in thêm ba bản tóm tắt tài chính dự phòng _____ các thành viên hội đồng khác bất ngờ tham gia cuộc họp.",
        "opts": [
          "in case",
          "unless",
          "until",
          "as soon as"
        ],
        "optsVi": [
          "phòng khi (Liên từ điều kiện)",
          "trừ khi (Liên từ điều kiện phủ định)",
          "cho đến khi (Liên từ thời gian)",
          "ngay khi (Liên từ thời gian)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (in case). Hành động in thêm 3 bản dự phòng mang nghĩa 'phòng khi' có thêm thành viên hội đồng tham gia đột xuất -> chọn in case. Loại B (trừ khi), C (cho đến khi) và D (ngay khi)."
      },
      {
        "q": "_____ the technical support representative receives your diagnostic log, she will call you with troubleshooting steps.",
        "qVi": "_____ chuyên viên hỗ trợ kỹ thuật nhận được nhật ký chẩn đoán của bạn, cô ấy sẽ gọi cho bạn kèm các bước khắc phục sự cố.",
        "opts": [
          "Prior to",
          "Because of",
          "As soon as",
          "Within"
        ],
        "optsVi": [
          "Trước (Giới từ)",
          "Bởi vì (Giới từ)",
          "Ngay khi (Liên từ)",
          "Trong vòng (Giới từ)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (As soon as). Phía sau là mệnh đề hoàn chỉnh (S = the technical support representative, V = receives) diễn tả trình tự hành động nối tiếp ngay lập tức -> chọn liên từ As soon as. Loại B, A, D vì đều là giới từ."
      }
    ]
  },
  {
    "id": "tg_26",
    "order": 26,
    "level": 2,
    "unitTitle": "Chặng 2 • Bị động, Hòa hợp S–V, To-V/V-ing & Liên từ (350–550)",
    "category": "Đại từ & Mạo từ",
    "partTag": "Part 5–6",
    "title": "Đại từ quan hệ cơ bản (who/whom/which/that/whose)",
    "speedTip": "Mẹo 5 giây: Nhìn TRƯỚC chỗ trống xem là NGƯỜI hay VẬT, rồi nhìn NGAY SAU chỗ trống: [_____ + V] -> who/which/that; [_____ + N + V (sở hữu 'của')] -> WHOSE; sau dấu phẩy (,) hoặc sau giới từ (in/for/to + _____) -> TUYỆT ĐỐI LOẠI 'that'!",
    "formula": "Người: who (+ V) / whom (+ S+V)  |  Vật: which (+ V / S+V)  |  Sở hữu (Người & Vật): whose + N  |  Không dùng 'that' sau (,) hoặc Giới từ",
    "summary": "Đại từ quan hệ (Relative Pronouns) là cầu nối rút gọn hai câu thành một câu phức chuẩn học thuật, xuất hiện đều đặn 2–3 câu trong mỗi đề TOEIC Part 5–6. Chỉ cần áp dụng quy tắc 2 bước nhìn Trước & Sau chỗ trống là bạn chọn đúng tuyệt đối.",
    "lectureHtml": "<h2>1. Bản chất cốt lõi &amp; Phản xạ 5 giây trong phòng thi ETS</h2>\n<p>Đại từ quan hệ (Relative Pronouns) gồm 5 từ khóa cốt lõi <strong><code>who, whom, which, that, whose</code></strong> đóng vai trò cầu nối gộp hai thông tin thành một câu phức chuẩn văn phong kinh doanh – học thuật. Trong đề thi TOEIC Part 5 và Part 6, gần như đề nào cũng có ít nhất <strong>1 đến 2 câu hỏi kiểm tra trực tiếp Đại từ quan hệ</strong>, và điều may mắn là đây là dạng câu hỏi thuần cấu trúc: bạn không cần dịch cả câu mà chỉ cần nhìn đúng <strong>2 vị trí ngay sát chỗ trống</strong>!</p>\n<p>Quy trình phản xạ 5 giây <strong>\"Nhìn Trước – Soi Sau\"</strong> giúp bạn chốt đáp án chuẩn xác gần như tuyệt đối:</p>\n<ul>\n  <li><strong>Bước 1 — Nhìn Danh từ đứng NGAY TRƯỚC chỗ trống:</strong> Xác định xem nó chỉ <strong>NGƯỜI</strong> (<code>applicant, client, supervisor, employee</code>) hay chỉ <strong>VẬT / CÔNG TY / TỔ CHỨC</strong> (<code>document, policy, firm, department</code>). (Lưu ý đặc biệt: Công ty/Bộ phận dù gồm nhiều người vẫn tính là VẬT → dùng <code>which / that</code>, trừ khi nói sở hữu <code>whose</code>!).</li>\n  <li><strong>Bước 2 — Nhìn thành phần đứng NGAY SAU chỗ trống:</strong>\n    <ul>\n      <li>Nếu ngay sau chỗ trống là <strong>ĐỘNG TỪ (<code>V</code>)</strong> (câu thiếu Chủ ngữ) → chọn <strong><code>who / which / that</code></strong> (<strong>TUYỆT ĐỐI loại <code>whom</code></strong>!).</li>\n      <li>Nếu ngay sau chỗ trống là <strong>CHỦ NGỮ + ĐỘNG TỪ (<code>S + V</code>)</strong> (câu thiếu Tân ngữ) → chọn <strong><code>whom / who / which / that</code></strong>.</li>\n      <li>Nếu ngay sau chỗ trống là <strong>DANH TỪ không có mạo từ (<code>a/an/the</code>) + Động từ</strong> (mang nghĩa sở hữu \"của người đó / của công ty đó\") → chọn ngay <strong><code>whose</code></strong> (dùng được cho <strong>CẢ NGƯỜI LẪN VẬT</strong>!).</li>\n    </ul>\n  </li>\n</ul>\n\n<h3>Mẹo kết hợp Nghe &amp; Đọc: Phân biệt cặp đồng âm <code>whose</code> và <code>who's</code></h3>\n<p>Trong giọng Mỹ chuẩn, hai từ <span class=\"lp-ex\">whose</span> (<span class=\"lp-ipa\">/huːz/</span>) và <span class=\"lp-ex\">who's</span> (<span class=\"lp-ipa\">/huːz/</span>) đọc <strong>giống hệt nhau</strong>, nhưng về ngữ pháp lại khác nhau hoàn toàn:</p>\n<ul>\n  <li><strong><code>whose + Danh từ</code>:</strong> Đại từ quan hệ sở hữu (\"mà ... của họ/nó\"), ví dụ <span class=\"lp-ex\">a vendor whose products meet safety rules</span>.</li>\n  <li><strong><code>who's</code>:</strong> Dạng viết tắt của <code>who is</code> hoặc <code>who has</code>, ví dụ <span class=\"lp-ex\">the candidate who's leading the team</span> (chú ý văn bản trang trọng ETS rất ít viết tắt kiểu <code>who's</code> mà hay dùng để làm phương án nhiễu lừa thí sinh!).</li>\n  <li>Tương tự, <span class=\"lp-ex\">whom</span> (<span class=\"lp-ipa\">/huːm/</span>) kết thúc bằng âm môi khép <span class=\"lp-ipa\">/m/</span> rõ ràng khi đứng sau giới từ như <span class=\"lp-ex\">with whom</span>, <span class=\"lp-ex\">to whom</span>.</li>\n</ul>\n\n<h2>2. Ma trận 5 Đại từ quan hệ &amp; 2 Luật Cấm Tuyệt đối của ETS</h2>\n<p>Bảng ma trận dưới đây tổng hợp đầy đủ chức năng của từng đại từ quan hệ cùng hai quy tắc cấm liên quan đến dấu phẩy và giới từ:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Đại từ quan hệ</th>\n      <th>Danh từ đứng trước</th>\n      <th>Thành phần đứng sau</th>\n      <th>Ví dụ công sở chuẩn ETS</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><code>who</code></td>\n      <td>Người</td>\n      <td><code>+ V</code> (làm Chủ ngữ)<br>hoặc <code>+ S + V</code> (thân mật)</td>\n      <td><span class=\"lp-ex\">Employees who complete the course earn a certificate.</span><br>(Nhân viên hoàn thành khóa học sẽ nhận được chứng chỉ.)</td>\n    </tr>\n    <tr>\n      <td><code>whom</code></td>\n      <td>Người</td>\n      <td><code>+ S + V</code> (chỉ làm Tân ngữ) hoặc đứng ngay sau <strong>Giới từ</strong></td>\n      <td><span class=\"lp-ex\">The auditor whom we hired works in Frankfurt.</span><br>(Kiểm toán viên mà chúng tôi thuê làm việc ở Frankfurt.)</td>\n    </tr>\n    <tr>\n      <td><code>which</code></td>\n      <td>Vật / Công ty / Tổ chức</td>\n      <td><code>+ V</code> hoặc <code>+ S + V</code> hoặc đứng sau <strong>Dấu phẩy / Giới từ</strong></td>\n      <td><span class=\"lp-ex\">The proposal, which arrived today, looks promising.</span><br>(Đề xuất, cái mà đã tới hôm nay, có vẻ đầy hứa hẹn.)</td>\n    </tr>\n    <tr>\n      <td><code>that</code></td>\n      <td>Người hoặc Vật</td>\n      <td><code>+ V</code> hoặc <code>+ S + V</code><br>(<strong>Cấm</strong> sau dấu phẩy hoặc giới từ!)</td>\n      <td><span class=\"lp-ex\">This is the software that automates payroll taxes.</span><br>(Đây là phần mềm tự động hóa thuế tiền lương.)</td>\n    </tr>\n    <tr>\n      <td><code>whose</code></td>\n      <td><strong>Cả Người lẫn Vật / Tổ chức</strong></td>\n      <td><code>+ Danh từ (không mạo từ) + V...</code></td>\n      <td><span class=\"lp-ex\">We chose a firm whose rates fit our annual budget.</span><br>(Chúng tôi chọn một công ty có mức giá hợp ngân sách năm.)</td>\n    </tr>\n  </tbody>\n</table>\n\n<h3>Hai luật cấm tuyệt đối khiến phương án <code>that</code> và <code>what</code> bị loại trong 1 giây</h3>\n<ul>\n  <li><strong>Luật Cấm 1 — Không dùng <code>that</code> ngay sau Dấu phẩy (<code>,</code>) và Giới từ:</strong> Trong mệnh đề quan hệ không xác định (kẹp dấu phẩy để bổ sung thông tin cho danh từ riêng hoặc danh từ đã xác định rõ như <span class=\"lp-ex\">Mr. Sato, who oversees logistics,...</span> hay <span class=\"lp-ex\">the annual gala, which takes place in June,...</span>), tuyệt đối chỉ dùng <code>who / whom / which / whose</code>, <strong>cấm dùng <code>that</code></strong>. Tương tự, sau giới từ (<code>in, on, at, for, with, to, by</code>) chỉ dùng <code>whom</code> (cho người) hoặc <code>which</code> (cho vật): <span class=\"lp-ex\">the committee to which she belongs</span>.</li>\n  <li><strong>Luật Cấm 2 — Không dùng <code>what</code> làm Đại từ quan hệ khi ĐÃ CÓ Danh từ đứng trước:</strong> <code>What</code> (= <em>the thing that</em>: điều mà/cái mà) tự nó đã chứa danh từ bên trong nên <strong>không bao giờ đứng sau một danh từ khác</strong>! Nếu phía trước chỗ trống đã có danh từ (như <code>the manual _____ explains...</code>), lập tức gạch bỏ phương án <code>what</code>!</li>\n</ul>\n\n<h2>3. Ứng dụng thực chiến trong Email, Hợp đồng &amp; Thông báo (Part 5–6–7)</h2>\n<p>Nắm chắc mệnh đề quan hệ giúp bạn tách bạch chủ ngữ chính và thành phần bổ nghĩa trong các văn bản dài của Part 6–7:</p>\n<ul>\n  <li><strong>Trong Quy định tuyển dụng &amp; Chính sách nhân sự (Part 5–6):</strong> Câu văn thường bắt đầu bằng <code>Anyone who...</code> hoặc <code>Employees whose...</code> để xác định đúng nhóm đối tượng áp dụng: <span class=\"lp-ex\">Any technician whose safety certification expires this month must schedule a refresher session.</span></li>\n  <li><strong>Trong Thư giới thiệu đối tác &amp; Hồ sơ năng lực (Part 6–7):</strong> Khi mô tả ưu điểm của nhà cung cấp hoặc sản phẩm, cụm <code>a company whose...</code> hoặc <code>a policy under which...</code> giúp câu văn trang trọng và súc tích.</li>\n  <li><strong>Trong Câu hỏi Đọc hiểu Part 7:</strong> Khi gặp mệnh đề quan hệ kẹp giữa hai dấu phẩy (<span class=\"lp-ex\">The downtown branch, which opened in 2019, will expand next spring.</span>), hãy biết rằng thông tin giữa hai dấu phẩy là chi tiết phụ giải thích cho chủ ngữ, còn hành động chính của câu nằm sau dấu phẩy thứ hai (<code>will expand</code>).</li>\n</ul>\n\n<h2>4. Giải phẫu 4 bẫy kinh điển của ETS trong Part 5</h2>\n<p>Dưới đây là 4 dạng bẫy quen thuộc nhất của ETS khi ra đề Đại từ quan hệ:</p>\n\n<blockquote>\n  <strong>Bẫy 1 — Bẫy <code>whose</code> dùng cho VẬT / CÔNG TY (Thí sinh tưởng chỉ dùng cho người!)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">Our procurement division selected a logistics provider _____ refrigerated fleet meets strict pharmaceutical standards.</span>\n  (A) who &nbsp;|&nbsp; (B) which &nbsp;|&nbsp; (C) whose &nbsp;|&nbsp; (D) whom<br>\n  <strong>Mổ xẻ:</strong> Phía trước chỗ trống là <code>a logistics provider</code> (tổ chức/công ty). Ngay sau chỗ trống là cụm danh từ không mạo từ <code>refrigerated fleet</code> (\"đội xe đông lạnh CỦA nhà cung cấp đó\") rồi mới đến động từ <code>meets</code>! Rất nhiều bạn thấy công ty là vật nên khoanh nhầm (B) <code>which</code>, quên mất <code>which</code> không có nghĩa sở hữu \"của\". Đáp án chính xác là <strong>(C) whose</strong> (<span class=\"lp-ex\">Our division selected a provider whose refrigerated fleet meets strict standards.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 2 — Bẫy Dấu phẩy + <code>that</code> (Mệnh đề quan hệ không xác định)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The revised employee handbook, _____ was compiled by our human resources team over six months, is now posted online.</span>\n  (A) that &nbsp;|&nbsp; (B) which &nbsp;|&nbsp; (C) what &nbsp;|&nbsp; (D) who<br>\n  <strong>Mổ xẻ:</strong> Trước chỗ trống là danh từ chỉ vật <code>The revised employee handbook</code> đi kèm <strong>dấu phẩy (<code>,</code>)</strong>. Luật sắt của ngữ pháp chuẩn ETS: cấm dùng <code>that</code> sau dấu phẩy; loại (C) <code>what</code> vì đã có danh từ phía trước; loại (D) chỉ người. Chọn ngay <strong>(B) which</strong> (<span class=\"lp-ex\">The revised employee handbook, which was compiled over six months, is posted online.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 3 — Bẫy Giới từ + <code>whom / which</code> (Cấm dùng <code>who</code> hoặc <code>that</code> sau Giới từ)</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">The senior tax specialist to _____ we submitted our annual audit forms responded within twenty-four hours.</span>\n  (A) who &nbsp;|&nbsp; (B) that &nbsp;|&nbsp; (C) whose &nbsp;|&nbsp; (D) whom<br>\n  <strong>Mổ xẻ:</strong> Nhìn ngay trước chỗ trống có giới từ <strong><code>to</code></strong> (tách từ cụm <code>submitted forms to the specialist</code>) và danh từ đứng trước chỉ người (<code>The senior tax specialist</code>). Ngay sau giới từ, tiếng Anh chuẩn <strong>bắt buộc dùng <code>whom</code></strong> cho người (không dùng <code>who</code> hay <code>that</code>!). Đáp án đúng là <strong>(D) whom</strong> (<span class=\"lp-ex\">The specialist to whom we submitted our forms responded promptly.</span>).\n</blockquote>\n\n<blockquote>\n  <strong>Bẫy 4 — Bẫy nhầm <code>who</code> (Chủ ngữ) và <code>whom</code> (Tân ngữ) khi có cụm xen giữa</strong><br>\n  <em>Ví dụ mô phỏng:</em> <span class=\"lp-q-prompt\">All visiting engineers _____ require temporary laboratory access passes must register at reception before 9:00 A.M.</span>\n  (A) whom &nbsp;|&nbsp; (B) which &nbsp;|&nbsp; (C) who &nbsp;|&nbsp; (D) whose<br>\n  <strong>Mổ xẻ:</strong> Danh từ trước chỗ trống chỉ người (<code>All visiting engineers</code>) và ngay sau chỗ trống là động từ chia thì <code>require</code> (chứ không phải <code>S + V</code>!). Vì chỗ trống đóng vai trò Chủ ngữ cho <code>require</code> nên loại ngay (A) <code>whom</code>; chọn chuẩn <strong>(C) who</strong> (<span class=\"lp-ex\">All visiting engineers who require lab passes must register at reception.</span>).\n</blockquote>\n\n<h2>5. Bảng 10 Cụm Đại từ quan hệ &amp; Giới từ + Đại từ quan hệ Hay gặp nhất</h2>\n<p>Ghi nhớ nhanh 10 cấu trúc chuẩn xác dưới đây giúp bạn nhận diện nhanh đáp án trong Part 5 và Part 6:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Mẫu cấu trúc chuẩn ETS</th>\n      <th>Chức năng</th>\n      <th>Lưu ý bẫy</th>\n      <th>Ví dụ thực tế</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><code>Anyone who + V(ít)...</code></td>\n      <td>Bất kỳ ai mà...</td>\n      <td><code>Anyone</code> luôn chia động từ số ít</td>\n      <td><span class=\"lp-ex\">Anyone who wishes to volunteer should e-mail HR.</span></td>\n    </tr>\n    <tr>\n      <td><code>Those who + V(nhiều)...</code></td>\n      <td>Những người mà...</td>\n      <td><code>Those</code> luôn chia động từ số nhiều</td>\n      <td><span class=\"lp-ex\">Those who arrive early receive complimentary guides.</span></td>\n    </tr>\n    <tr>\n      <td><code>N(người/vật) + whose + N + V</code></td>\n      <td>... mà [danh từ] của họ/nó</td>\n      <td>Danh từ sau <code>whose</code> không có <code>a/the</code></td>\n      <td><span class=\"lp-ex\">We hired an editor whose background suits finance.</span></td>\n    </tr>\n    <tr>\n      <td><code>, which + V / S+V,</code></td>\n      <td>Mệnh đề bổ sung cho vật</td>\n      <td>Có dấu phẩy → cấm <code>that</code></td>\n      <td><span class=\"lp-ex\">The downtown depot, which opens Friday, hires fifty staff.</span></td>\n    </tr>\n    <tr>\n      <td><code>, who + V,</code></td>\n      <td>Mệnh đề bổ sung cho người</td>\n      <td>Thường đứng sau tên riêng / chức danh</td>\n      <td><span class=\"lp-ex\">Ms. Park, who leads R&amp;D, will present tomorrow.</span></td>\n    </tr>\n    <tr>\n      <td><code>in which / on which / at which</code></td>\n      <td>nơi mà / vào lúc mà (= <code>where / when</code>)</td>\n      <td>Không dùng <code>that</code> sau giới từ</td>\n      <td><span class=\"lp-ex\">The building in which we work won a green award.</span></td>\n    </tr>\n    <tr>\n      <td><code>with whom / to whom / for whom</code></td>\n      <td>với người mà / cho người mà</td>\n      <td>Sau giới từ chỉ người luôn là <code>whom</code></td>\n      <td><span class=\"lp-ex\">The partner with whom we signed is based in Zurich.</span></td>\n    </tr>\n    <tr>\n      <td><code>by which / through which</code></td>\n      <td>bằng cách mà / thông qua đó</td>\n      <td>Giới từ đi cùng danh từ phương thức</td>\n      <td><span class=\"lp-ex\">The portal through which claims pass is encrypted.</span></td>\n    </tr>\n    <tr>\n      <td><code>all of whom / most of which</code></td>\n      <td>tất cả những người/cái đó</td>\n      <td>Đặt sau dấu phẩy; cấm dùng <code>them/it</code></td>\n      <td><span class=\"lp-ex\">We hired six analysts, all of whom speak Spanish.</span></td>\n    </tr>\n    <tr>\n      <td><code>that + V / S+V</code> (không dấu phẩy)</td>\n      <td>Mệnh đề xác định (người/vật)</td>\n      <td>Không đứng sau <code>,</code> hoặc giới từ</td>\n      <td><span class=\"lp-ex\">The printer that jams frequently needs servicing.</span></td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>6. 5 lỗi sai cố hữu của người học Việt Nam</h2>\n<p>Dưới đây là 5 lỗi phổ biến nhất khi người Việt sử dụng mệnh đề quan hệ trong bài thi TOEIC:</p>\n\n<table>\n  <thead>\n    <tr>\n      <th>Câu sai phổ biến</th>\n      <th>Câu chuẩn ETS (Đúng)</th>\n      <th>Gốc rễ ngữ pháp cần sửa</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td><del>❌ The new factory, that employs 200 workers, opens soon.</del></td>\n      <td><span class=\"lp-ex\">The new factory, which employs 200 workers, opens soon.</span></td>\n      <td>Không bao giờ dùng <code>that</code> ngay sau dấu phẩy trong mệnh đề không xác định; thay bằng <code>which</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ The client who's order arrived damaged called us.</del></td>\n      <td><span class=\"lp-ex\">The client whose order arrived damaged called us.</span></td>\n      <td>Sở hữu (\"đơn hàng của khách hàng\") phải viết là <code>whose</code>; còn <code>who's</code> là viết tắt của <code>who is / who has</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ The manager with who I spoke approved the leave.</del></td>\n      <td><span class=\"lp-ex\">The manager with whom I spoke approved the leave.</span></td>\n      <td>Đứng ngay sau giới từ (<code>with, to, for, by</code>) chỉ người bắt buộc dùng <code>whom</code>, không dùng <code>who</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ Please check the document what I sent this morning.</del></td>\n      <td><span class=\"lp-ex\">Please check the document that I sent this morning.</span></td>\n      <td>Đã có danh từ đứng trước (<code>the document</code>) thì không dùng <code>what</code>; phải dùng <code>which</code> hoặc <code>that</code>.</td>\n    </tr>\n    <tr>\n      <td><del>❌ The firm bought a van which its capacity is huge.</del></td>\n      <td><span class=\"lp-ex\">The firm bought a van whose capacity is huge.</span></td>\n      <td>Không lặp lại tính từ sở hữu <code>its</code> sau <code>which</code>; gộp lại thành đại từ sở hữu <code>whose</code>.</td>\n    </tr>\n  </tbody>\n</table>\n\n<h2>7. Quy trình chốt đáp án 3 bước &amp; Mini-Check thực chiến</h2>\n<p>Mỗi khi gặp câu hỏi Đại từ quan hệ trong Part 5–6, bạn hãy thực hiện tuần tự 3 bước sau chỉ trong 5 giây:</p>\n<ol>\n  <li><strong>Bước 1 — Kiểm tra Dấu phẩy &amp; Giới từ ngay trước chỗ trống:</strong> Có dấu phẩy (<code>,</code>) hoặc Giới từ (<code>to, with, in, for...</code>) → gạch ngay phương án <code>that</code> và <code>what</code>! Nếu có Giới từ + danh từ chỉ người → chốt thẳng <code>whom</code>; nếu Giới từ + vật → chốt <code>which</code>.</li>\n  <li><strong>Bước 2 — Kiểm tra Nhanh <code>whose</code>:</strong> Nhìn ngay sau chỗ trống xem có một Danh từ đứng trơ trọi (không có <code>a/an/the/his</code>) mang nghĩa \"của danh từ phía trước\" không. Nếu có → chốt ngay <strong><code>whose</code></strong> (cho cả người và vật).</li>\n  <li><strong>Bước 3 — Khớp Người vs Vật và Chủ ngữ vs Tân ngữ:</strong> Sau chỗ trống là <code>V</code> → chọn <code>who</code> (người) hoặc <code>which / that</code> (vật). Sau chỗ trống là <code>S + V</code> → chọn <code>whom / who</code> (người) hoặc <code>which / that</code> (vật).</li>\n</ol>\n\n<details>\n  <summary>Mini-Check Tốc độ (5 câu Part 5 mới — Bấm để tự kiểm tra &amp; xem đáp án)</summary>\n  <p><strong>Câu 1:</strong> <span class=\"lp-q-prompt\">Applicants _____ have completed at least three years of hospital administration will be prioritized for interviews.</span>\n  (A) whom &nbsp;|&nbsp; (B) which &nbsp;|&nbsp; (C) whose &nbsp;|&nbsp; (D) who<br>\n  <em>Đáp án:</em> <strong>(D) who</strong> — Danh từ phía trước chỉ người (<code>Applicants</code>) và ngay sau chỗ trống là động từ <code>have completed</code> (thiếu chủ ngữ) → chọn <code>who</code>. Câu chuẩn: <span class=\"lp-ex\">Applicants who have completed three years of administration will be prioritized.</span></p>\n\n  <p><strong>Câu 2:</strong> <span class=\"lp-q-prompt\">Clearwater Logistics partnered with a software startup _____ route-planning algorithm trimmed fuel use by twelve percent.</span>\n  (A) which &nbsp;|&nbsp; (B) whose &nbsp;|&nbsp; (C) who &nbsp;|&nbsp; (D) whom<br>\n  <em>Đáp án:</em> <strong>(B) whose</strong> — Phía trước là công ty (<code>a software startup</code>), ngay sau là cụm danh từ <code>route-planning algorithm</code> (\"thuật toán của startup đó\") → chọn đại từ sở hữu <code>whose</code>. Câu chuẩn: <span class=\"lp-ex\">Clearwater partnered with a startup whose algorithm trimmed fuel use by twelve percent.</span></p>\n\n  <p><strong>Câu 3:</strong> <span class=\"lp-q-prompt\">The annual safety inspection report, _____ was finalized by external engineers yesterday, contains zero critical violations.</span>\n  (A) that &nbsp;|&nbsp; (B) what &nbsp;|&nbsp; (C) which &nbsp;|&nbsp; (D) whose<br>\n  <em>Đáp án:</em> <strong>(C) which</strong> — Có dấu phẩy trước chỗ trống và danh từ chỉ vật (<code>report</code>) → cấm dùng <code>that</code> và <code>what</code>; chọn <code>which</code>. Câu chuẩn: <span class=\"lp-ex\">The annual inspection report, which was finalized yesterday, contains zero violations.</span></p>\n\n  <p><strong>Câu 4:</strong> <span class=\"lp-q-prompt\">The municipal zoning officer to _____ our construction blueprints were mailed has requested two minor revisions.</span>\n  (A) who &nbsp;|&nbsp; (B) whom &nbsp;|&nbsp; (C) that &nbsp;|&nbsp; (D) which<br>\n  <em>Đáp án:</em> <strong>(B) whom</strong> — Đứng ngay sau giới từ <code>to</code> và thay cho danh từ chỉ người (<code>officer</code>) → bắt buộc dùng <code>whom</code>. Câu chuẩn: <span class=\"lp-ex\">The zoning officer to whom our blueprints were mailed requested two revisions.</span></p>\n\n  <p><strong>Câu 5:</strong> <span class=\"lp-q-prompt\">Please label any archival boxes _____ contain confidential client tax returns before transferring them to Vault C.</span>\n  (A) who &nbsp;|&nbsp; (B) whom &nbsp;|&nbsp; (C) whose &nbsp;|&nbsp; (D) that<br>\n  <em>Đáp án:</em> <strong>(D) that</strong> — Danh từ phía trước chỉ vật (<code>any archival boxes</code>), không có dấu phẩy và ngay sau là động từ <code>contain</code> → chọn <code>that</code> (hoặc <code>which</code>). Câu chuẩn: <span class=\"lp-ex\">Please label any archival boxes that contain confidential client tax returns.</span></p>\n</details>",
    "theorySections": [
      {
        "heading": "1. Quy tắc 2 bước chọn đúng who / whom / which / that / whose",
        "bullets": [
          "Bước 1 (Nhìn danh từ đứng TRƯỚC): Chỉ NGƯỜI dùng who/whom/that; chỉ VẬT/CÔNG TY/TỔ CHỨC dùng which/that.",
          "Bước 2 (Nhìn ngay SAU chỗ trống): Nếu sau là ĐỘNG TỪ (thiếu chủ ngữ) -> who / which / that (KHÔNG dùng whom!). Nếu sau là S + V (thiếu tân ngữ) -> whom / who / which / that.",
          "Dấu hiệu WHOSE (của ai / của cái gì): Ngay sau chỗ trống là một DANH TỪ không có mạo từ (whose proposal, whose headquarters, whose contract) tạo thành mối quan hệ sở hữu với danh từ phía trước (dùng cho CẢ NGƯỜI LẪN VẬT!)."
        ]
      },
      {
        "heading": "2. 2 bẫy kinh điển ETS về dấu phẩy (,) & Giới từ + Đại từ quan hệ",
        "bullets": [
          "Bẫy 1 (Mệnh đề quan hệ không xác định — có dấu phẩy): KHÔNG BAO GIỜ dùng THAT sau dấu phẩy (Mr. Patel, who leads the division,...; The merger, which took effect in May,...).",
          "Bẫy 2 (Giới từ + Đại từ quan hệ): Ngay sau giới từ (in, on, at, for, with, to, by) CHỈ dùng whom (cho người) hoặc which (cho vật) — TUYỆT ĐỐI KHÔNG dùng that hay who (the committee to which he belongs; the vendor with whom we partnered)."
        ]
      }
    ],
    "examples": [
      {
        "en": "Applicants <b>who</b> possess bilingual fluency in Japanese and English will be given priority.",
        "vi": "Những ứng viên có khả năng sử dụng thành thạo song ngữ Nhật – Anh sẽ được ưu tiên.",
        "note": "Trước là người (Applicants), ngay sau là động từ (possess) -> chọn đại từ chủ ngữ who."
      },
      {
        "en": "We partnered with a local packaging firm <b>whose</b> eco-friendly cartons reduced our shipping weight by 15 percent.",
        "vi": "Chúng tôi hợp tác với một công ty bao bì địa phương mà thùng carton thân thiện môi trường của họ đã giúp giảm 15% trọng lượng vận chuyển.",
        "note": "Whose + N (eco-friendly cartons = thùng carton của công ty đó); whose dùng được cho cả danh từ chỉ vật/tổ chức."
      },
      {
        "en": "The regional training manual, <b>which</b> was revised last month, is now available on the staff portal.",
        "vi": "Sổ tay đào tạo khu vực, vốn đã được chỉnh sửa tháng trước, hiện đã có sẵn trên cổng nhân viên.",
        "note": "Có dấu phẩy phía trước (mệnh đề không xác định) chỉ vật -> bắt buộc dùng which, tuyệt đối không dùng that."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The new Osaka distribution hub, that opens next month, will employ 120 staff.",
        "right": "The new Osaka distribution hub, <b>which</b> opens next month, will employ 120 staff.",
        "exp": "Không bao giờ dùng đại từ quan hệ that ngay sau dấu phẩy; phải dùng which cho danh từ chỉ vật/địa điểm."
      },
      {
        "wrong": "The client who's shipment was delayed received a full freight waiver.",
        "right": "The client <b>whose</b> shipment was delayed received a full freight waiver.",
        "exp": "Whose là đại từ quan hệ sở hữu (lô hàng của khách hàng); còn who's là viết tắt của who is / who has."
      }
    ],
    "quiz": [
      {
        "q": "Any associate _____ wishes to enroll in the leadership seminar should submit a registration form by Wednesday.",
        "qVi": "Bất kỳ nhân viên nào _____ muốn đăng ký tham dự hội thảo lãnh đạo nên nộp phiếu đăng ký trước thứ Tư.",
        "opts": [
          "which",
          "who",
          "whom",
          "whose"
        ],
        "optsVi": [
          "mà / cái mà (ĐTQH chỉ vật)",
          "người mà (ĐTQH chủ ngữ chỉ người)",
          "người mà (ĐTQH tân ngữ chỉ người)",
          "của người mà (ĐTQH sở hữu)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (who). Danh từ phía trước chỉ người (Any associate) và ngay sau chỗ trống là động từ chia thì (wishes) -> cần đại từ quan hệ làm chủ ngữ cho người là who. Loại A (chỉ vật), C (whom chỉ làm tân ngữ, không đứng trước V) và D (whose cần danh từ phía sau)."
      },
      {
        "q": "Meridian Bank is looking for an architectural firm _____ previous portfolio includes sustainable commercial towers.",
        "qVi": "Ngân hàng Meridian đang tìm kiếm một công ty kiến trúc _____ hồ sơ năng lực trước đây bao gồm các tòa tháp thương mại bền vững.",
        "opts": [
          "who",
          "which",
          "whom",
          "whose"
        ],
        "optsVi": [
          "người mà (ĐTQH chỉ người)",
          "cái mà (ĐTQH chỉ vật)",
          "người mà (ĐTQH tân ngữ chỉ người)",
          "mà ... của công ty đó (ĐTQH sở hữu)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (whose). Sau chỗ trống là cụm danh từ previous portfolio (hồ sơ năng lực trước đây CỦA công ty kiến trúc) -> cần đại từ quan hệ sở hữu whose. Loại A, C (chỉ người) và B (which không biểu thị sở hữu)."
      },
      {
        "q": "The redesigned ergonomic chair, _____ earned top durability ratings in independent tests, will launch in September.",
        "qVi": "Mẫu ghế công thái học được thiết kế lại, _____ đạt xếp hạng độ bền cao nhất trong các thử nghiệm độc lập, sẽ ra mắt vào tháng Chín.",
        "opts": [
          "which",
          "that",
          "who",
          "what"
        ],
        "optsVi": [
          "cái mà (ĐTQH vật: which)",
          "cái mà / người mà (ĐTQH that)",
          "người mà (ĐTQH chỉ người)",
          "cái gì / điều mà (Đại từ danh từ)"
        ],
        "ans": 0,
        "exp": "Đáp án đúng là A (which). Danh từ phía trước là vật (chair) và ngay trước chỗ trống có dấu phẩy (mệnh đề không xác định) -> bắt buộc dùng which. Loại B (cấm dùng that sau dấu phẩy), C (chỉ người) và D (what không làm đại từ quan hệ sau danh từ)."
      },
      {
        "q": "The logistics consultants with _____ we collaborated last autumn have been invited back for phase two.",
        "qVi": "Các chuyên gia tư vấn hậu cần mà với _____ chúng tôi đã hợp tác vào mùa thu năm ngoái đã được mời trở lại cho giai đoạn hai.",
        "opts": [
          "who",
          "that",
          "whom",
          "which"
        ],
        "optsVi": [
          "người mà (ĐTQH chủ ngữ)",
          "người mà / cái mà (ĐTQH that)",
          "người mà (ĐTQH tân ngữ)",
          "cái mà (ĐTQH chỉ vật)"
        ],
        "ans": 2,
        "exp": "Đáp án đúng là C (whom). Trước chỗ trống có giới từ with thay thế cho danh từ chỉ người (The logistics consultants) -> sau giới từ chỉ người BẮT BUỘC dùng whom. Loại A, B (không dùng who/that ngay sau giới từ) và D (chỉ vật)."
      },
      {
        "q": "Please review the quarterly sales targets _____ the regional vice president shared during this morning's call.",
        "qVi": "Vui lòng rà soát các chỉ tiêu doanh số quý _____ phó chủ tịch khu vực đã chia sẻ trong cuộc gọi sáng nay.",
        "opts": [
          "who",
          "which",
          "whom",
          "whose"
        ],
        "optsVi": [
          "người mà (ĐTQH chỉ người)",
          "cái mà (ĐTQH chỉ vật)",
          "người mà (ĐTQH tân ngữ chỉ người)",
          "của ai / của cái gì (ĐTQH sở hữu)"
        ],
        "ans": 1,
        "exp": "Đáp án đúng là B (which). Danh từ phía trước chỉ vật (the quarterly sales targets) và sau chỗ trống là mệnh đề S + V thiếu tân ngữ (the regional vice president shared) -> dùng which. Loại A, C (chỉ người) và D (sở hữu)."
      },
      {
        "q": "The municipal council awarded the bridge maintenance contract to the bidder _____ technical plan met every safety benchmark.",
        "qVi": "Hội đồng thành phố đã trao hợp đồng bảo trì cầu cho nhà thầu _____ kế hoạch kỹ thuật đáp ứng mọi chuẩn mực an toàn.",
        "opts": [
          "whom",
          "which",
          "who",
          "whose"
        ],
        "optsVi": [
          "người mà (ĐTQH tân ngữ)",
          "cái mà (ĐTQH chỉ vật)",
          "người mà (ĐTQH chủ ngữ)",
          "có ... của nhà thầu đó (ĐTQH sở hữu)"
        ],
        "ans": 3,
        "exp": "Đáp án đúng là D (whose). Phía trước là người/nhà thầu (the bidder), ngay sau là danh từ technical plan (kế hoạch kỹ thuật của nhà thầu đó) -> dùng đại từ quan hệ sở hữu whose. Loại A, C, B vì không mang nghĩa sở hữu trước danh từ."
      }
    ]
  }
];
  if (typeof window !== "undefined") window.__LP_TOEIC_GRAMMAR_P1 = DATA;
  if (typeof module !== "undefined" && module.exports) module.exports = DATA;
})();
