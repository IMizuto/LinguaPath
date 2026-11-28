/* LinguaPath TOEIC Grammar — Phần 2: Chặng 3 (tg_27..tg_40, 550–750), Chặng 4 (tg_41..tg_50, 750–990) & 6 Chuyên đề Mở rộng Part 5–6 (tg_51..tg_56)
 * 30 chuyên đề ngữ pháp chuẩn ETS × 6 câu trắc nghiệm Part 5–6 = 180 câu có bản dịch Việt (qVi/optsVi) & giải thích chi tiết.
 */
(function () {
  "use strict";
  var DATA = [
  {
    "id": "tg_27",
    "order": 27,
    "level": 3,
    "unitTitle": "Chặng 3 • MĐQH rút gọn, Phân từ, Điều kiện & Từ nối (550–750)",
    "category": "Mệnh đề quan hệ",
    "partTag": "Part 5–6",
    "title": "Trạng từ quan hệ (where/when/why) & Giới từ + which/whom",
    "speedTip": "Mẹo 5 giây: Kiểm tra mệnh đề SAU chỗ trống — nếu đã ĐỦ S-V-O (hoặc bị động đầy đủ) thì chọn where/when/why hoặc Giới từ + which; nếu THIẾU S hoặc O thì phải chọn which/that!",
    "formula": "N(nơi chốn) + where (= in/at/on which) + S + V (đủ) | N(thời gian) + when + S + V (đủ) | Prep + which (vật) / whom (người)",
    "summary": "Chuyên đề giải quyết bẫy phân biệt Đại từ quan hệ (which/whom) với Trạng từ quan hệ (where/when/why) — dạng câu hỏi phân hóa mạnh ở mức 600–750 TOEIC. Người học nắm chắc quy tắc đếm thành phần đầy đủ của mệnh đề phụ và quy tắc cấm dùng that/who ngay sau giới từ.",
    "theorySections": [
      {
        "heading": "1. Quy tắc ĐỦ vs THIẾU khi chọn where/when hay which",
        "bullets": [
          "where (= in/at/on which): thay thế trạng ngữ chỉ nơi chốn; mệnh đề phía sau đã ĐẦY ĐỦ thành phần (ví dụ: the warehouse where goods are stored).",
          "which/that: thay thế chủ ngữ hoặc tân ngữ; mệnh đề phía sau còn THIẾU S hoặc O (ví dụ: the warehouse which stores electronic goods — thiếu chủ ngữ; the warehouse which we rented — thiếu tân ngữ của rented).",
          "when (= on/in/at which) dùng cho mốc thời gian (day, date, month, period); why (= for which) đứng ngay sau the reason."
        ]
      },
      {
        "heading": "2. Cấu trúc Giới từ + which / whom chuẩn công sở ETS",
        "bullets": [
          "Sau giới từ (in, on, at, by, for, with, to, through, during, under) CHỈ được dùng which (cho vật) hoặc whom (cho người).",
          "TUYỆT ĐỐI KHÔNG dùng Giới từ + that và KHÔNG dùng Giới từ + who trong văn phong học thuật/thương mại TOEIC.",
          "Cụm hay ra thi: the process by which (quy trình nhờ đó), the terms under which (điều khoản theo đó), the client to whom (khách hàng mà tới người đó), the period during which (giai đoạn trong đó)."
        ]
      },
      {
        "heading": "3. Lượng từ + of + which / whom",
        "bullets": [
          "Sau dấu phẩy để nối hai mệnh đề có cụm lượng từ: most of whom, several of which, half of which, none of whom.",
          "Lưu ý: Nếu giữa 2 mệnh đề chỉ có dấu phẩy mà KHÔNG có liên từ (and/but), bắt buộc dùng đại từ quan hệ (many of which), KHÔNG dùng đại từ nhân xưng (many of them)."
        ]
      }
    ],
    "examples": [
      {
        "en": "The new logistics hub <b>where</b> international orders are processed will open next Monday.",
        "vi": "Trung tâm hậu cần mới nơi các đơn hàng quốc tế được xử lý sẽ khai trương vào thứ Hai tới.",
        "note": "Mệnh đề sau 'international orders are processed' ở thể bị động đã đủ nghĩa → chọn 'where' (= at which)."
      },
      {
        "en": "Please review the revised policy <b>under which</b> employees can request remote workdays.",
        "vi": "Vui lòng xem lại chính sách sửa đổi mà theo đó nhân viên có thể đăng ký ngày làm việc từ xa.",
        "note": "Giới từ 'under' + 'which' thay cho 'under the revised policy'; không được dùng 'under that'."
      },
      {
        "en": "The committee interviewed twelve finalists, three of <b>whom</b> have over ten years of auditing experience.",
        "vi": "Hội đồng đã phỏng vấn mười hai ứng viên vòng cuối, ba người trong số họ có hơn mười năm kinh nghiệm kiểm toán.",
        "note": "Sau dấu phẩy không có 'and' và chỉ người → dùng 'three of whom', không dùng 'three of them'."
      }
    ],
    "pitfalls": [
      {
        "wrong": "We visited the manufacturing plant where produces solar panels.",
        "right": "We visited the manufacturing plant <b>which</b> produces solar panels.",
        "exp": "Sau chỗ trống là động từ 'produces' (thiếu chủ ngữ), nên dù 'plant' là nơi chốn vẫn phải dùng 'which/that', không dùng 'where'."
      },
      {
        "wrong": "The supplier with who we signed the agreement offered a bulk discount.",
        "right": "The supplier with <b>whom</b> we signed the agreement offered a bulk discount.",
        "exp": "Ngay sau giới từ 'with' chỉ người bắt buộc dùng 'whom', không bao giờ dùng 'who' hay 'that'."
      }
    ],
    "quiz": [
      {
        "q": "The conference hall _____ the annual shareholders' meeting will be held can accommodate 500 guests.",
        "qVi": "Hội trường _____ cuộc họp cổ đông thường niên sẽ được tổ chức có sức chứa 500 khách.",
        "opts": [
          "which",
          "where",
          "what",
          "who"
        ],
        "optsVi": [
          "cái mà (ĐTQH vật)",
          "nơi mà (Trạng từ QH)",
          "những gì (MĐ danh ngữ)",
          "người mà (ĐTQH người)"
        ],
        "ans": 1,
        "exp": "Mệnh đề sau chỗ trống 'the annual shareholders' meeting will be held' là câu bị động đã đầy đủ thành phần, bổ nghĩa cho địa điểm 'conference hall' → chọn trạng từ quan hệ 'where' (= in which). Loại 'which' (chỉ dùng khi thiếu S/O), 'what' (không đứng sau danh từ), 'who' (chỉ người)."
      },
      {
        "q": "Ms. Takahashi is looking for a reliable vendor _____ can supply eco-friendly packaging materials.",
        "qVi": "Bà Takahashi đang tìm kiếm một nhà cung cấp đáng tin cậy _____ có thể cung ứng vật liệu đóng gói thân thiện môi trường.",
        "opts": [
          "where",
          "whom",
          "whose",
          "which"
        ],
        "optsVi": [
          "nơi mà (Trạng từ QH)",
          "người mà (ĐTQH tân ngữ)",
          "của ai/cái gì (ĐTQH sở hữu)",
          "cái mà / đơn vị mà (ĐTQH chủ ngữ)"
        ],
        "ans": 3,
        "exp": "Sau chỗ trống là động từ 'can supply' đang thiếu chủ ngữ, và 'vendor' (nhà cung cấp/đơn vị bán) trong ngữ cảnh công ty dùng được 'which' làm chủ ngữ. Loại 'where' (phải có S+V đủ), 'whom' (chỉ làm tân ngữ), 'whose' (cần danh từ đi liền sau)."
      },
      {
        "q": "The financial report outlines the criteria _____ bonuses will be distributed this quarter.",
        "qVi": "Báo cáo tài chính nêu rõ các tiêu chí _____ tiền thưởng sẽ được phân bổ trong quý này.",
        "opts": [
          "by which",
          "by that",
          "which",
          "in what"
        ],
        "optsVi": [
          "dựa vào đó (Giới từ + which)",
          "sai ngữ pháp (cấm Prep + that)",
          "cái mà (ĐTQH thiếu giới từ)",
          "sai cấu trúc (Prep + what)"
        ],
        "ans": 0,
        "exp": "Cụm cố định 'the criteria by which + S + V' (các tiêu chí dựa vào đó...). Loại 'by that' (cấm dùng that sau giới từ), 'which' (thiếu giới từ 'by' vì mệnh đề sau bị động đã đủ), 'in what' (sai cấu trúc mệnh đề quan hệ)."
      },
      {
        "q": "October 15 is the final date _____ all departmental budget proposals must be submitted.",
        "qVi": "Ngày 15 tháng 10 là hạn cuối _____ tất cả đề xuất ngân sách phòng ban phải được nộp.",
        "opts": [
          "who",
          "which",
          "when",
          "what"
        ],
        "optsVi": [
          "người mà (ĐTQH người)",
          "cái mà (ĐTQH thiếu giới từ)",
          "khi mà (Trạng từ QH thời gian)",
          "cái gì (MĐ danh ngữ)"
        ],
        "ans": 2,
        "exp": "'October 15 / the final date' chỉ thời gian và mệnh đề sau 'all departmental budget proposals must be submitted' đã hoàn chỉnh → chọn 'when' (= on which). Loại 'which' (thiếu giới từ 'on'), 'who' (chỉ người), 'what' (không có tiền ngữ)."
      },
      {
        "q": "The regional director to _____ you addressed the inquiry is currently attending a summit in Seoul.",
        "qVi": "Giám đốc khu vực người _____ bạn đã gửi yêu cầu hiện đang tham dự hội nghị thượng đỉnh tại Seoul.",
        "opts": [
          "who",
          "whose",
          "that",
          "whom"
        ],
        "optsVi": [
          "người mà (ĐTQH, không đi sau Prep)",
          "của người mà (ĐTQH sở hữu)",
          "mà (cấm đứng sau Prep)",
          "người mà (ĐTQH sau giới từ)"
        ],
        "ans": 3,
        "exp": "Đứng ngay sau giới từ 'to' và thay cho danh từ chỉ người 'regional director' nên bắt buộc chọn 'whom'. Loại 'who' và 'that' (không đứng ngay sau giới từ), 'whose' (cần danh từ theo sau)."
      },
      {
        "q": "Our research division patented fourteen prototypes last year, most of _____ are now in commercial production.",
        "qVi": "Bộ phận nghiên cứu của chúng tôi đã đăng ký bằng sáng chế cho mười bốn nguyên mẫu vào năm ngoái, hầu hết trong số _____ hiện đang được sản xuất thương mại.",
        "opts": [
          "them",
          "which",
          "that",
          "what"
        ],
        "optsVi": [
          "chúng (ĐT nhân xưng, lỗi nối phẩy)",
          "chúng / cái mà (ĐTQH sau Prep)",
          "mà (cấm sau giới từ of)",
          "cái gì (sai ngữ pháp)"
        ],
        "ans": 1,
        "exp": "Hai mệnh đề nối nhau chỉ bằng dấu phẩy (không có liên từ 'and') và thay cho vật 'fourteen prototypes' → dùng đại từ quan hệ 'most of which'. Loại 'them' (gây lỗi comma splice), 'that' (không đứng sau giới từ 'of'), 'what' (sai ngữ pháp)."
      }
    ]
  },
  {
    "id": "tg_28",
    "order": 28,
    "level": 3,
    "unitTitle": "Chặng 3 • MĐQH rút gọn, Phân từ, Điều kiện & Từ nối (550–750)",
    "category": "Phân từ & Rút gọn",
    "partTag": "Part 5–6",
    "title": "Rút gọn Mệnh đề Quan hệ Chủ động (V-ing) & Bị động (V-ed)",
    "speedTip": "Mẹo 5 giây: Thấy câu đã có 1 động từ chính chia thì và danh từ đứng ngay trước chỗ trống → loại động từ chia thì; nhìn SAU chỗ trống có Tân ngữ (N) thì chọn V-ing, có Giới từ/Trạng từ/hết câu thì chọn V-ed!",
    "formula": "N + V-ing (+ O) [Chủ động]  |  N + V3/ed (+ prep / by + N) [Bị động]  |  the first/only/so sánh nhất + N + to-V",
    "summary": "Một trong những điểm ngữ pháp xuất hiện nhiều nhất ở TOEIC Part 5–6 mức 550–750. Việc nhận diện nhanh động từ chính của câu giúp bạn loại ngay các đáp án chia thì sai và quyết định chính xác giữa phân từ chủ động V-ing và bị động V-ed.",
    "theorySections": [
      {
        "heading": "1. Quy tắc 1 câu đơn = 1 động từ chính chia thì",
        "bullets": [
          "Trước khi chọn đáp án, hãy quét toàn câu xem đã có động từ chính (is, are, will be, announced, requires...) hay chưa.",
          "Nếu câu đã có động từ chính và KHÔNG có liên từ (and/but/that/which), chỗ trống bổ nghĩa cho danh từ đứng trước chắc chắn là MĐQH rút gọn (V-ing, V3/ed hoặc to-V)."
        ]
      },
      {
        "heading": "2. Phân biệt Chủ động (V-ing) và Bị động (V3/ed)",
        "bullets": [
          "Chủ động (V-ing): Danh từ tự thực hiện hành động; thường có Tân ngữ đứng ngay sau chỗ trống (ví dụ: employees seeking reimbursement, a document detailing the procedure).",
          "Bị động (V3/ed): Danh từ chịu tác động; thường có giới từ (by, in, at, for, to, on) hoặc động từ chính của câu đứng ngay sau chỗ trống (ví dụ: orders placed after 5 P.M. will be shipped tomorrow).",
          "Chú ý các nội động từ không có dạng bị động nên luôn rút gọn thành V-ing: consisting of, resulting from, belonging to, remaining, existing, occurring."
        ]
      },
      {
        "heading": "3. Rút gọn bằng To-V",
        "bullets": [
          "Dùng to-V (hoặc to be V3 nếu bị động) khi danh từ có từ chỉ thứ tự hoặc cực trị đứng trước: the first, the second, the last, the only, so sánh nhất (the largest company to adopt...)."
        ]
      }
    ],
    "examples": [
      {
        "en": "All expenses <b>incurred</b> during the business trip must be documented with original receipts.",
        "vi": "Mọi chi phí phát sinh trong chuyến công tác phải được chứng minh bằng hóa đơn gốc.",
        "note": "Động từ chính là 'must be documented'; 'expenses' bị/được phát sinh + sau chỗ trống là giới từ 'during' → rút gọn bị động 'incurred'."
      },
      {
        "en": "Candidates <b>possessing</b> fluency in two Asian languages will receive priority consideration.",
        "vi": "Các ứng viên sở hữu khả năng thông thạo hai ngôn ngữ châu Á sẽ được ưu tiên xem xét.",
        "note": "Động từ chính là 'will receive'; sau chỗ trống có tân ngữ 'fluency' → rút gọn chủ động 'possessing'."
      },
      {
        "en": "A team <b>consisting</b> of engineers from three branches designed the new battery.",
        "vi": "Một nhóm gồm các kỹ sư từ ba chi nhánh đã thiết kế loại pin mới.",
        "note": "'Consist of' là nội động từ không chia bị động → luôn dùng 'consisting'."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The invoice was sent to the accounting office needs immediate verification.",
        "right": "The invoice <b>sent</b> to the accounting office needs immediate verification.",
        "exp": "Câu đã có động từ chính 'needs'; nếu dùng 'was sent' sẽ thừa 1 động từ chia thì (thiếu 'which'). Phải rút gọn thành 'sent'."
      },
      {
        "wrong": "The package consisted of fragile lab equipment arrived intact.",
        "right": "The package <b>consisting</b> of fragile lab equipment arrived intact.",
        "exp": "'Consist of' (bao gồm) là nội động từ, không bao giờ dùng phân từ bị động 'consisted of'."
      }
    ],
    "quiz": [
      {
        "q": "All warranty claims _____ after the thirty-day grace period will be reviewed on a case-by-case basis.",
        "qVi": "Tất cả yêu cầu bảo hành _____ sau thời gian gia hạn ba mươi ngày sẽ được xem xét theo từng trường hợp cụ thể.",
        "opts": [
          "submit",
          "submitting",
          "submitted",
          "are submitted"
        ],
        "optsVi": [
          "nộp (V nguyên mẫu)",
          "đang nộp (V-ing chủ động)",
          "được nộp (V3/ed bị động)",
          "được nộp (V chia thì bị động)"
        ],
        "ans": 2,
        "exp": "Câu đã có động từ chính 'will be reviewed', loại 'submit' và 'are submitted' (động từ chia thì). 'Warranty claims' (yêu cầu bảo hành) được nộp (bị động) và sau chỗ trống là giới từ 'after' → chọn 'submitted'."
      },
      {
        "q": "The software update addresses several security flaws _____ the mobile banking application.",
        "qVi": "Bản cập nhật phần mềm xử lý một số lỗ hổng bảo mật _____ ứng dụng ngân hàng di động.",
        "opts": [
          "affecting",
          "affected",
          "affects",
          "affect"
        ],
        "optsVi": [
          "ảnh hưởng đến (V-ing chủ động)",
          "bị ảnh hưởng (V3/ed bị động)",
          "ảnh hưởng (V chia thì số ít)",
          "ảnh hưởng (V nguyên mẫu)"
        ],
        "ans": 0,
        "exp": "Động từ chính của câu là 'addresses', nên loại 'affects' và 'affect'. Sau chỗ trống có cụm tân ngữ trực tiếp 'the mobile banking application' (các lỗi ảnh hưởng đến ứng dụng — chủ động) → chọn 'affecting'."
      },
      {
        "q": "A committee _____ of five senior managers will oversee the office relocation project.",
        "qVi": "Một ủy ban _____ năm quản lý cấp cao sẽ giám sát dự án chuyển văn phòng.",
        "opts": [
          "consists",
          "consisted",
          "to consist",
          "consisting"
        ],
        "optsVi": [
          "bao gồm (V chia thì số ít)",
          "bị bao gồm (sai — nội ĐT)",
          "để bao gồm (To-V)",
          "bao gồm (V-ing nội động từ)"
        ],
        "ans": 3,
        "exp": "Động từ chính là 'will oversee', loại 'consists'. 'Consist of' là nội động từ nên không có dạng bị động 'consisted' → luôn rút gọn chủ động thành 'consisting'."
      },
      {
        "q": "NexGen Logistics became the first regional carrier _____ zero-emission electric vans across its fleet.",
        "qVi": "NexGen Logistics đã trở thành hãng vận tải khu vực đầu tiên _____ xe tải điện không phát thải trên toàn đội xe của mình.",
        "opts": [
          "deployed",
          "to deploy",
          "deploying",
          "deploys"
        ],
        "optsVi": [
          "được triển khai (V3/ed)",
          "triển khai (To-V sau the first)",
          "đang triển khai (V-ing)",
          "triển khai (V chia thì số ít)"
        ],
        "ans": 1,
        "exp": "Cấu trúc 'the first + N + to-V' để rút gọn mệnh đề quan hệ sau số thứ tự. Do đó chọn 'to deploy', loại 'deployed', 'deploying' và động từ chia thì 'deploys'."
      },
      {
        "q": "Passengers _____ to upgrade their seats should speak with a gate agent before boarding begins.",
        "qVi": "Hành khách _____ nâng hạng ghế nên trao đổi với nhân viên cửa ra máy bay trước khi bắt đầu lên tàu bay.",
        "opts": [
          "wishing",
          "wish",
          "wished",
          "are wishing"
        ],
        "optsVi": [
          "mong muốn (V-ing chủ động)",
          "mong muốn (V chia thì)",
          "được mong muốn (V3/ed)",
          "đang mong muốn (V chia thì)"
        ],
        "ans": 0,
        "exp": "Câu đã có động từ chính 'should speak', loại 'wish' và 'are wishing'. 'Passengers' chủ động mong muốn nâng hạng ghế ('who wish to upgrade') → rút gọn chủ động 'wishing'."
      },
      {
        "q": "The revised blueprint _____ by the chief architect reflects all safety recommendations from the city council.",
        "qVi": "Bản thiết kế sửa đổi _____ bởi kiến trúc sư trưởng phản ánh đầy đủ các khuyến nghị an toàn của hội đồng thành phố.",
        "opts": [
          "approving",
          "approves",
          "approved",
          "was approved"
        ],
        "optsVi": [
          "phê duyệt (V-ing chủ động)",
          "phê duyệt (V chia thì số ít)",
          "được phê duyệt (V3/ed bị động)",
          "đã được phê duyệt (V chia thì)"
        ],
        "ans": 2,
        "exp": "Động từ chính là 'reflects', loại 'approves' và 'was approved'. Sau chỗ trống có 'by the chief architect' báo hiệu rõ bị động ('bản thiết kế được phê duyệt bởi...') → chọn 'approved'."
      }
    ]
  },
  {
    "id": "tg_29",
    "order": 29,
    "level": 3,
    "unitTitle": "Chặng 3 • MĐQH rút gọn, Phân từ, Điều kiện & Từ nối (550–750)",
    "category": "Phân từ & Rút gọn",
    "partTag": "Part 5–6",
    "title": "Mệnh đề Phân từ đầu câu (V-ing / V-ed, S + V & Having V3)",
    "speedTip": "Mẹo 5 giây: Gặp chỗ trống ở ĐẦU câu kèm dấu phẩy ở giữa → nhảy thẳng tới Chủ ngữ SAU dấu phẩy! S tự làm → V-ing / Having V3; S bị tác động → V3/ed / Having been V3.",
    "formula": "V-ing / Having V3, S + V (S chủ động)  |  V3/ed / Having been V3, S + V (S bị động)  |  Not + V-ing/V3, S + V",
    "summary": "Mệnh đề phân từ đầu câu (Participle Clauses) dùng để rút gọn hai mệnh đề có CÙNG chủ ngữ nhằm tăng tính súc tích trong email, thông cáo báo chí và báo cáo doanh nghiệp TOEIC. Bẫy kinh điển nhất là đặt sai chủ ngữ hoặc nhầm giữa chủ động và bị động.",
    "theorySections": [
      {
        "heading": "1. Quy tắc đối chiếu Chủ ngữ chính sau dấu phẩy",
        "bullets": [
          "Điều kiện bắt buộc để rút gọn mệnh đề đầu câu thành phân từ: chủ ngữ của hành động ở vế đầu PHẢI trùng với chủ ngữ (S) ngay sau dấu phẩy.",
          "Ví dụ đúng: Founded in 1998, the firm now operates in 14 countries ('the firm' được thành lập → V-ed).",
          "Ví dụ chủ động: Recognizing the surge in demand, management expanded production ('management' nhận ra → V-ing)."
        ]
      },
      {
        "heading": "2. Phân biệt V-ing với Having + V3 (Phân từ hoàn thành)",
        "bullets": [
          "V-ing / V3-ed: diễn tả hai hành động xảy ra đồng thời, liên tiếp hoặc chỉ nguyên nhân–kết quả trực tiếp.",
          "Having + V3 (chủ động) / Having been + V3 (bị động): nhấn mạnh hành động ở vế đầu đã HOÀN TẤT TRƯỚC hành động ở mệnh đề chính (ví dụ: Having completed the audit, the accountant submitted her summary)."
        ]
      },
      {
        "heading": "3. Thể phủ định & Bẫy động từ chia thì",
        "bullets": [
          "Đặt 'Not' đứng ngay trước phân từ: Not knowing the password, he contacted IT support.",
          "Tuyệt đối không chọn V chia thì (chẳng hạn 'Completed' đi kèm S ẩn mà không có liên từ, hay 'Received' khi thực tế là 'Having received + O') làm sai logic chủ–bị động."
        ]
      }
    ],
    "examples": [
      {
        "en": "<b>Located</b> just two blocks from the central station, the hotel attracts many corporate travelers.",
        "vi": "Tọa lạc chỉ cách ga trung tâm hai dãy nhà, khách sạn thu hút nhiều khách công tác doanh nghiệp.",
        "note": "Chủ ngữ sau dấu phẩy là 'the hotel' được đặt vị trí (be located) → dùng quá khứ phân từ 'Located'."
      },
      {
        "en": "<b>Having reviewed</b> all vendor bids carefully, the procurement team selected Apex Industrial.",
        "vi": "Sau khi đã xem xét kỹ mọi hồ sơ chào giá của nhà cung cấp, đội mua hàng đã chọn Apex Industrial.",
        "note": "'The procurement team' chủ động xem xét trước khi chọn, có tân ngữ 'all vendor bids' → dùng 'Having reviewed'."
      },
      {
        "en": "<b>Not wishing</b> to delay the product launch, the director approved overtime pay for the testing group.",
        "vi": "Không muốn làm chậm ngày ra mắt sản phẩm, giám đốc đã duyệt tiền tăng ca cho nhóm kiểm thử.",
        "note": "Phủ định của mệnh đề phân từ chủ động đặt 'Not' ngay trước 'V-ing'."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Designing for heavy industrial use, the new drill lasts twice as long as older models.",
        "right": "<b>Designed</b> for heavy industrial use, the new drill lasts twice as long as older models.",
        "exp": "Chủ ngữ sau dấu phẩy là 'the new drill' (chiếc máy khoan) ĐƯỢC thiết kế (bị động), không thể tự thiết kế → phải dùng 'Designed'."
      },
      {
        "wrong": "Finished the quarterly presentation, Ms. Park answered questions from investors.",
        "right": "<b>Having finished</b> the quarterly presentation, Ms. Park answered questions from investors.",
        "exp": "Sau chỗ trống có tân ngữ 'the quarterly presentation' và 'Ms. Park' chủ động hoàn thành trước đó → phải dùng chủ động 'Having finished' (không dùng bị động 'Finished')."
      }
    ],
    "quiz": [
      {
        "q": "_____ in downtown Chicago in 1985, Mercer Consulting now advises Fortune 500 corporations worldwide.",
        "qVi": "_____ tại trung tâm thành phố Chicago vào năm 1985, Mercer Consulting hiện cố vấn cho các tập đoàn Fortune 500 trên toàn cầu.",
        "opts": [
          "Founding",
          "Having founded",
          "To found",
          "Founded"
        ],
        "optsVi": [
          "Đang thành lập (V-ing chủ động)",
          "Đã thành lập (Having V3 chủ động)",
          "Để thành lập (To-V mục đích)",
          "Được thành lập (V3/ed bị động)"
        ],
        "ans": 3,
        "exp": "Chủ ngữ sau dấu phẩy là 'Mercer Consulting' (công ty) ĐƯỢC thành lập vào năm 1985 (bị động) → chọn quá khứ phân từ 'Founded'. Loại 'Founding' và 'Having founded' (chủ động, đòi hỏi tân ngữ sau nó), 'To found' (chỉ mục đích)."
      },
      {
        "q": "_____ the rising cost of raw materials, the manufacturer decided to renegotiate its supplier contracts.",
        "qVi": "_____ chi phí nguyên liệu thô tăng cao, nhà sản xuất quyết định đàm phán lại hợp đồng với các nhà cung cấp.",
        "opts": [
          "Faced",
          "Facing",
          "To be faced",
          "Face"
        ],
        "optsVi": [
          "Bị đối mặt (V3/ed thiếu with)",
          "Đối mặt với (V-ing chủ động)",
          "Để bị đối mặt (To be V3)",
          "Đối mặt (V nguyên mẫu)"
        ],
        "ans": 1,
        "exp": "Sau chỗ trống có tân ngữ trực tiếp 'the rising cost of raw materials' và chủ ngữ 'the manufacturer' chủ động đối mặt (face sth) → chọn 'Facing'. Nếu muốn dùng bị động phải có 'with' ('Faced with...'). Loại 'Face' (động từ nguyên thể không tạo mệnh đề phân từ)."
      },
      {
        "q": "_____ the mandatory safety orientation, new hires are permitted to enter the assembly floor.",
        "qVi": "_____ buổi định hướng an toàn bắt buộc, nhân viên mới được phép bước vào khu vực lắp ráp.",
        "opts": [
          "Completed",
          "Completing",
          "Having completed",
          "Being completed"
        ],
        "optsVi": [
          "Được hoàn thành (V3/ed bị động)",
          "Đang hoàn thành (V-ing)",
          "Sau khi đã hoàn thành (Having V3)",
          "Đang được hoàn thành (Being V3)"
        ],
        "ans": 2,
        "exp": "Nhân viên mới phải HOÀN THÀNH xong buổi định hướng TRƯỚC khi được phép vào khu lắp ráp, lại có tân ngữ 'the mandatory safety orientation' (chủ động) → chọn phân từ hoàn thành 'Having completed'. Loại 'Completed' và 'Being completed' (bị động)."
      },
      {
        "q": "_____ with a tighter marketing budget this year, the agency focused primarily on digital campaigns.",
        "qVi": "_____ với ngân sách tiếp thị eo hẹp hơn trong năm nay, công ty quảng cáo tập trung chủ yếu vào các chiến dịch kỹ thuật số.",
        "opts": [
          "Confronted",
          "Confronting",
          "To confront",
          "Confronts"
        ],
        "optsVi": [
          "Phải đối mặt (V3/ed bị động + with)",
          "Đang đối mặt (V-ing chủ động)",
          "Để đối mặt (To-V)",
          "Đối mặt (V chia thì số ít)"
        ],
        "ans": 0,
        "exp": "Cấu trúc 'be confronted with + N' (đối mặt với) rút gọn thành quá khứ phân từ bị động 'Confronted with...'. Sau chỗ trống có giới từ 'with' (không có tân ngữ trực tiếp) → chọn 'Confronted'."
      },
      {
        "q": "_____ enough feedback from beta testers, the engineering lead postponed the public software release.",
        "qVi": "_____ đủ phản hồi từ người dùng thử nghiệm, trưởng nhóm kỹ thuật đã hoãn đợt phát hành phần mềm công khai.",
        "opts": [
          "Not received",
          "Not having received",
          "Did not receive",
          "Having not been received"
        ],
        "optsVi": [
          "Không được nhận (V3/ed bị động)",
          "Vì chưa nhận được (Not having V3)",
          "Đã không nhận (V chia thì)",
          "Chưa được nhận (bị động hoàn thành)"
        ],
        "ans": 1,
        "exp": "'The engineering lead' chủ động không nhận đủ phản hồi (có tân ngữ 'enough feedback') trước khi hoãn lịch → chọn 'Not having received'. Loại 'Not received' và 'Having not been received' (bị động), 'Did not receive' (thiếu chủ ngữ và liên từ)."
      },
      {
        "q": "_____ carefully according to the manufacturer's instructions, the espresso machine will operate smoothly for years.",
        "qVi": "_____ cẩn thận theo hướng dẫn của nhà sản xuất, máy pha cà phê espresso sẽ vận hành êm ái trong nhiều năm.",
        "opts": [
          "Maintaining",
          "Having maintained",
          "To maintain",
          "Maintained"
        ],
        "optsVi": [
          "Đang bảo trì (V-ing chủ động)",
          "Đã bảo trì (Having V3 chủ động)",
          "Để bảo trì (To-V mục đích)",
          "Nếu được bảo trì (V3/ed bị động)"
        ],
        "ans": 3,
        "exp": "Chủ ngữ sau dấu phẩy là 'the espresso machine' (máy pha cà phê) ĐƯỢC bảo dưỡng (bị động: 'If it is maintained carefully...') → chọn 'Maintained'. Ba phương án còn lại đều mang nghĩa chủ động hoặc mục đích sai chủ ngữ."
      }
    ]
  },
  {
    "id": "tg_30",
    "order": 30,
    "level": 3,
    "unitTitle": "Chặng 3 • MĐQH rút gọn, Phân từ, Điều kiện & Từ nối (550–750)",
    "category": "Mệnh đề danh ngữ",
    "partTag": "Part 5–6",
    "title": "Mệnh đề Danh ngữ (that / what / whether / whoever)",
    "speedTip": "Mẹo 5 giây: Mệnh đề danh ngữ làm Chủ ngữ luôn đi với Động từ SỐ ÍT; chọn 'that' khi mệnh đề sau ĐỦ, chọn 'what' khi THIẾU S/O, chọn 'whether' khi có 'or not' hoặc đứng đầu câu/sau giới từ!",
    "formula": "That + S + V(đủ) + V(số ít)  |  What + (S) + V(thiếu S/O)  |  Whether + S + V (+ or not)  |  Whoever/Whatever + V",
    "summary": "Mệnh đề danh ngữ (Noun Clauses) hoạt động hệt như một danh từ số ít: làm chủ ngữ, tân ngữ sau động từ tường thuật/nhận thức hoặc tân ngữ sau giới từ. TOEIC kiểm tra dày đặc 4 cặp dễ nhầm: that vs what, whether vs if, whoever vs whomever, và hòa hợp động từ số ít.",
    "theorySections": [
      {
        "heading": "1. Phân biệt 'that' và 'what' trong 3 giây",
        "bullets": [
          "that + mệnh đề ĐẦY ĐỦ (không thiếu S hay O): Management announced that the merger had been finalized.",
          "what (= the thing that) + mệnh đề THIẾU S hoặc O: Please clarify what caused the shipping delay (thiếu S) / Tell us what the client requested (thiếu O).",
          "Lưu ý vàng: 'what' KHÔNG BAO GIỜ đứng sau danh từ làm đại từ quan hệ (sai: 'the policy what...')."
        ]
      },
      {
        "heading": "2. Khi nào BẮT BUỘC dùng 'whether' thay vì 'if'",
        "bullets": [
          "Đứng đầu câu làm chủ ngữ: Whether the branch stays open depends on quarterly sales (KHÔNG dùng If).",
          "Đứng ngay sau giới từ: They are debating about whether the discount applies to bulk orders.",
          "Đứng trước 'or not' viết liền nhau (whether or not) hoặc trước 'to-V' (decide whether to lease or buy)."
        ]
      },
      {
        "heading": "3. Đại từ quan hệ ghép: whoever / whatever / whichever",
        "bullets": [
          "whoever (= anyone who) làm chủ ngữ cho động từ theo sau: Whoever finishes the inventory check first should lock the storage room.",
          "whichever + (N): chọn từ một nhóm phương án giới hạn/có sẵn (choose whichever schedule suits your team); whatever: bất cứ thứ gì không giới hạn."
        ]
      }
    ],
    "examples": [
      {
        "en": "<b>Whether</b> the proposed renovation fits within this year's budget remains uncertain.",
        "vi": "Liệu đợt cải tạo được đề xuất có nằm trong ngân sách năm nay hay không vẫn chưa chắc chắn.",
        "note": "Mệnh đề danh ngữ đứng đầu câu làm chủ ngữ → bắt buộc dùng 'Whether' (không dùng 'If') và chia động từ số ít 'remains'."
      },
      {
        "en": "The survey reveals <b>what</b> customers value most when selecting a cloud storage provider.",
        "vi": "Cuộc khảo sát tiết lộ điều mà khách hàng coi trọng nhất khi chọn nhà cung cấp lưu trữ đám mây.",
        "note": "Động từ 'value' đang thiếu tân ngữ (value what?) và không có danh từ đứng trước → chọn 'what'."
      },
      {
        "en": "<b>Whoever</b> is appointed to lead the Tokyo office will relocate in September.",
        "vi": "Bất kỳ ai được bổ nhiệm dẫn dắt văn phòng Tokyo sẽ chuyển công tác vào tháng Chín.",
        "note": "Chỗ trống làm chủ ngữ của động từ 'is appointed' (chỉ người bất kỳ) → chọn 'Whoever'."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The HR department confirmed what the new health plan takes effect next month.",
        "right": "The HR department confirmed <b>that</b> the new health plan takes effect next month.",
        "exp": "Mệnh đề 'the new health plan takes effect next month' đã đầy đủ S-V-O, không thiếu thành phần nào → phải dùng 'that', không dùng 'what'."
      },
      {
        "wrong": "If the contract will be renewed or not has not been decided yet.",
        "right": "<b>Whether</b> the contract will be renewed or not has not been decided yet.",
        "exp": "Không được dùng 'If' mở đầu mệnh đề danh ngữ làm chủ ngữ ở đầu câu → phải dùng 'Whether'."
      }
    ],
    "quiz": [
      {
        "q": "The operations team has not yet determined _____ the new automated conveyor system will arrive on schedule.",
        "qVi": "Đội vận hành vẫn chưa xác định _____ hệ thống băng chuyền tự động mới sẽ đến đúng lịch trình hay không.",
        "opts": [
          "whether",
          "what",
          "whoever",
          "which"
        ],
        "optsVi": [
          "liệu rằng (Liên từ danh ngữ)",
          "cái gì (ĐT danh ngữ thiếu S/O)",
          "bất cứ ai (ĐT danh ngữ chỉ người)",
          "cái nào (ĐT lựa chọn)"
        ],
        "ans": 0,
        "exp": "Động từ 'determined' (xác định xem liệu...) kết hợp với mệnh đề đầy đủ 'the new automated conveyor system will arrive on schedule' mang nghĩa phân vân có hay không → chọn 'whether'. Loại 'what' (phải thiếu S/O), 'whoever' (chỉ người), 'which' (chọn lựa trong nhóm)."
      },
      {
        "q": "_____ impressed the panel of judges most was the candidate's clear strategy for reducing logistics costs.",
        "qVi": "_____ gây ấn tượng mạnh nhất với hội đồng giám khảo là chiến lược cắt giảm chi phí hậu cần rõ ràng của ứng viên.",
        "opts": [
          "That",
          "Which",
          "What",
          "Whether"
        ],
        "optsVi": [
          "Việc rằng (MĐ đầy đủ)",
          "Cái nào (ĐT lựa chọn)",
          "Điều mà (What = the thing that)",
          "Liệu rằng (Liên từ nghi vấn)"
        ],
        "ans": 2,
        "exp": "Đứng ngay trước động từ 'impressed' (thiếu chủ ngữ) để tạo thành cụm danh ngữ 'Điều gây ấn tượng nhất với ban giám khảo là...' → chọn 'What'. Loại 'That' và 'Whether' (cần S+V đầy đủ), 'Which' (không có tiền ngữ hay lựa chọn sẵn)."
      },
      {
        "q": "Please forward the revised press release to _____ is currently handling media inquiries at headquarters.",
        "qVi": "Vui lòng chuyển tiếp bản thông cáo báo chí đã sửa đổi tới _____ hiện đang phụ trách các yêu cầu truyền thông tại trụ sở chính.",
        "opts": [
          "whomever",
          "whoever",
          "whose",
          "whatever"
        ],
        "optsVi": [
          "bất cứ ai (tân ngữ)",
          "bất cứ ai (chủ ngữ MĐ sau)",
          "của ai (tính từ sở hữu)",
          "bất cứ thứ gì (chỉ vật)"
        ],
        "ans": 1,
        "exp": "Dù đứng sau giới từ 'to', cả mệnh đề danh ngữ mới là tân ngữ của 'to', còn bên trong mệnh đề chỗ trống làm CHỦ NGỮ của động từ 'is currently handling' → bắt buộc chọn 'whoever' (không phải 'whomever'). Loại 'whatever' (chỉ vật) và 'whose' (sở hữu)."
      },
      {
        "q": "That all regional branches exceeded their quarterly revenue targets _____ a remarkable achievement.",
        "qVi": "Việc tất cả các chi nhánh khu vực đều vượt mục tiêu doanh thu quý _____ một thành tựu đáng nể.",
        "opts": [
          "are",
          "were",
          "have been",
          "is"
        ],
        "optsVi": [
          "là (V số nhiều hiện tại)",
          "đã là (V số nhiều quá khứ)",
          "đã là (V số nhiều HTHT)",
          "là (V số ít cho MĐ danh ngữ)"
        ],
        "ans": 3,
        "exp": "Chủ ngữ là cả mệnh đề danh ngữ 'That all regional branches exceeded their quarterly revenue targets' → luôn chia động từ SỐ ÍT → chọn 'is'. Các đáp án 'are', 'were', 'have been' đều là động từ số nhiều (bẫy nhìn vào danh từ số nhiều 'targets' ngay trước chỗ trống)."
      },
      {
        "q": "Board members discussed the proposal at length before deciding _____ to expand into the European market.",
        "qVi": "Các thành viên hội đồng quản trị đã thảo luận kỹ đề xuất trước khi quyết định _____ mở rộng sang thị trường châu Âu hay không.",
        "opts": [
          "if",
          "that",
          "whether",
          "what"
        ],
        "optsVi": [
          "liệu (không đi trước to-V)",
          "rằng (không đi trước to-V)",
          "liệu có nên (whether + to-V)",
          "cái gì (không hợp nghĩa)"
        ],
        "ans": 2,
        "exp": "Trước cụm nguyên mẫu 'to-V' ('to expand') để chỉ sự cân nhắc nên làm hay không, chỉ dùng được 'whether to-V', KHÔNG dùng 'if to-V' hay 'that to-V'. Loại 'what' vì 'expand' không thiếu tân ngữ."
      },
      {
        "q": "The client requested _____ our accounting department send an itemized breakdown of the consulting fees.",
        "qVi": "Khách hàng yêu cầu _____ phòng kế toán của chúng tôi gửi bảng kê chi tiết các khoản phí tư vấn.",
        "opts": [
          "that",
          "what",
          "which",
          "whom"
        ],
        "optsVi": [
          "rằng (Liên từ MĐ danh ngữ đủ)",
          "điều mà (thiếu S/O)",
          "cái mà (ĐTQH)",
          "người mà (ĐTQH tân ngữ)"
        ],
        "ans": 0,
        "exp": "Mệnh đề sau chỗ trống 'our accounting department send an itemized breakdown...' đã đủ S-V-O (kết hợp thức giả định 'send'), bổ ngữ cho động từ 'requested' → chọn 'that'. Loại 'what', 'which', 'whom' vì mệnh đề không thiếu chủ hay tân ngữ."
      }
    ]
  },
  {
    "id": "tg_31",
    "order": 31,
    "level": 3,
    "unitTitle": "Chặng 3 • MĐQH rút gọn, Phân từ, Điều kiện & Từ nối (550–750)",
    "category": "Câu điều kiện",
    "partTag": "Part 5–6",
    "title": "Câu Điều kiện Loại 1–2–3 Thương mại",
    "speedTip": "Mẹo 5 giây: Nhìn vế CÒN LẠI để khớp cặp thì: will/can/V-bare (mệnh lệnh) ↔ HTĐ (Loại 1); would + V ↔ QKĐ/were (Loại 2); would have V3 ↔ had V3 (Loại 3). Cấm dùng will/would trong vế If!",
    "formula": "Loại 1: If + HTĐ, S + will/can/should + V  |  Loại 2: If + QKĐ(were), S + would/could + V  |  Loại 3: If + had V3, S + would/could have V3",
    "summary": "Câu điều kiện trong TOEIC luôn gắn với bối cảnh đàm phán, chính sách hoàn tiền, lịch giao hàng và rút kinh nghiệm dự án quá khứ. Chỉ cần nhận diện đúng động từ ở vế đã cho là bạn giải được câu điều kiện trong dưới 5 giây.",
    "theorySections": [
      {
        "heading": "1. Điều kiện Loại 0 & Loại 1 (Quy định & Khả năng thực tế)",
        "bullets": [
          "Loại 0 (chính sách luôn đúng): If + HTĐ, S + HTĐ (If an order exceeds $500, shipping is free).",
          "Loại 1 (có thể xảy ra ở hiện tại/tương lai): If + HTĐ, S + will/can/may/should + V-bare — hoặc mệnh đề chính ở dạng câu mệnh lệnh (please contact our help desk).",
          "Bẫy lớn nhất: Tuyệt đối KHÔNG chia 'will' trong mệnh đề chứa 'If' (sai: 'If the client will approve...')."
        ]
      },
      {
        "heading": "2. Điều kiện Loại 2 (Giả định trái hiện tại / Đề xuất lịch sự)",
        "bullets": [
          "Cấu trúc: If + S + V2/ed (động từ 'to be' ưu tiên dùng 'were' cho mọi ngôi), S + would/could/might + V-bare.",
          "Dùng khi giả định tình huống chưa có thật lúc này (ví dụ: If our warehouse were closer to the port, transportation costs would drop significantly)."
        ]
      },
      {
        "heading": "3. Điều kiện Loại 3 & Điều kiện Hỗn hợp (Tiếc nuối quá khứ)",
        "bullets": [
          "Loại 3 (trái sự thật quá khứ): If + S + had + V3/ed, S + would/could/might + have + V3/ed (ví dụ: If we had inspected the batch earlier, we would have avoided the recall).",
          "Điều kiện hỗn hợp (Mixed): If + had V3 (quá khứ), S + would + V-bare + now/today (kết quả ở hiện tại)."
        ]
      }
    ],
    "examples": [
      {
        "en": "If the shipment <b>arrives</b> after 4:00 P.M., please notify the night-shift supervisor immediately.",
        "vi": "Nếu lô hàng đến sau 4 giờ chiều, vui lòng thông báo ngay cho giám sát ca đêm.",
        "note": "Mệnh đề chính là câu mệnh lệnh 'please notify' → Điều kiện loại 1, vế If chia hiện tại đơn 'arrives'."
      },
      {
        "en": "If the company <b>had invested</b> in cloud backups earlier, it would have prevented last week's data outage.",
        "vi": "Nếu công ty đầu tư vào sao lưu đám mây sớm hơn, họ đã ngăn chặn được sự cố mất dữ liệu tuần trước.",
        "note": "Vế chính có 'would have prevented' → Điều kiện loại 3, vế If chia quá khứ hoàn thành 'had invested'."
      },
      {
        "en": "We <b>would expand</b> our customer support hours if we had sufficient staff on the evening shift.",
        "vi": "Chúng tôi sẽ mở rộng giờ hỗ trợ khách hàng nếu có đủ nhân sự cho ca tối.",
        "note": "Vế If có quá khứ đơn 'had' (trái hiện tại) → Điều kiện loại 2, vế chính dùng 'would expand'."
      }
    ],
    "pitfalls": [
      {
        "wrong": "If you will register before May 10, you will receive a twenty-percent early-bird discount.",
        "right": "If you <b>register</b> before May 10, you will receive a twenty-percent early-bird discount.",
        "exp": "Không dùng 'will' trong mệnh đề điều kiện bắt đầu bằng 'If'; phải chia hiện tại đơn 'register'."
      },
      {
        "wrong": "If the technician would have replaced the valve yesterday, the pipeline would not have leaked.",
        "right": "If the technician <b>had replaced</b> the valve yesterday, the pipeline would not have leaked.",
        "exp": "Mệnh đề If loại 3 dùng 'had + V3/ed', tuyệt đối không dùng 'would have + V3' trong mệnh đề If."
      }
    ],
    "quiz": [
      {
        "q": "If the client _____ the revised contract by noon, the legal team can finalize the paperwork today.",
        "qVi": "Nếu khách hàng _____ bản hợp đồng sửa đổi trước buổi trưa, bộ phận pháp chế có thể hoàn tất giấy tờ ngay hôm nay.",
        "opts": [
          "will sign",
          "signs",
          "signed",
          "had signed"
        ],
        "optsVi": [
          "sẽ ký (TLĐ — cấm trong mệnh đề If)",
          "ký (HTĐ — ĐK loại 1)",
          "đã ký (QKĐ — ĐK loại 2)",
          "đã ký (QKHT — ĐK loại 3)"
        ],
        "ans": 1,
        "exp": "Mệnh đề chính dùng 'can finalize ... today' (Điều kiện loại 1 có thật ở hiện tại/tương lai) → mệnh đề If chia hiện tại đơn 'signs'. Loại 'will sign' (không dùng will sau If), 'signed' (loại 2), 'had signed' (loại 3)."
      },
      {
        "q": "If the printing vendor had notified us of the paper shortage sooner, we _____ an alternative supplier.",
        "qVi": "Giá mà nhà cung cấp in ấn thông báo sớm hơn về tình trạng thiếu giấy, chúng tôi _____ một đơn vị cung ứng thay thế.",
        "opts": [
          "will contact",
          "would contact",
          "had contacted",
          "would have contacted"
        ],
        "optsVi": [
          "sẽ liên hệ (TLĐ — ĐK loại 1)",
          "sẽ liên hệ (ĐK loại 2)",
          "đã liên hệ (QKHT)",
          "hẳn đã liên hệ (ĐK loại 3)"
        ],
        "ans": 3,
        "exp": "Mệnh đề If chia quá khứ hoàn thành 'had notified' (Điều kiện loại 3 trái quá khứ) → mệnh đề chính phải là 'would have + V3/ed' → chọn 'would have contacted'."
      },
      {
        "q": "If Ms. Alvarez _____ more time before the trade show, she would redesign all the product brochures.",
        "qVi": "Nếu bà Alvarez _____ nhiều thời gian hơn trước hội chợ thương mại, bà ấy sẽ thiết kế lại toàn bộ tờ rơi sản phẩm.",
        "opts": [
          "had",
          "has",
          "will have",
          "had had"
        ],
        "optsVi": [
          "có (QKĐ — ĐK loại 2)",
          "có (HTĐ — ĐK loại 1)",
          "sẽ có (TLĐ — cấm sau If)",
          "đã có (QKHT — ĐK loại 3)"
        ],
        "ans": 0,
        "exp": "Mệnh đề chính dùng 'would redesign' (Điều kiện loại 2 giả định hiện tại) → mệnh đề If chia quá khứ đơn 'had'. Loại 'has' (loại 1), 'will have' (sai sau If), 'had had' (loại 3)."
      },
      {
        "q": "If you experience any technical issues during the webinar, _____ the support desk via live chat.",
        "qVi": "Nếu bạn gặp bất kỳ sự cố kỹ thuật nào trong hội thảo trực tuyến, hãy _____ bộ phận hỗ trợ qua trò chuyện trực tiếp.",
        "opts": [
          "contacting",
          "contacted",
          "contact",
          "will contact"
        ],
        "optsVi": [
          "đang liên hệ (V-ing)",
          "đã liên hệ (V2/ed)",
          "liên hệ (V mệnh lệnh ĐK loại 1)",
          "sẽ liên hệ (TLĐ thiếu chủ ngữ)"
        ],
        "ans": 2,
        "exp": "Mệnh đề chính không có chủ ngữ riêng và mệnh đề If ở hiện tại đơn ('experience') → đây là câu điều kiện loại 1 kết hợp câu mệnh lệnh lịch sự → chọn động từ nguyên mẫu 'contact'."
      },
      {
        "q": "Had we known about the flight cancellation, we would have rescheduled — or, if the train _____ still running, we could take it now.",
        "qVi": "Giá mà chúng ta biết trước về việc hủy chuyến bay, chúng ta đã dời lịch — hoặc nếu tàu hỏa _____ vẫn đang chạy, chúng ta có thể đi ngay bây giờ.",
        "opts": [
          "had been",
          "was being",
          "will be",
          "were"
        ],
        "optsVi": [
          "đã từng (QKHT — quá khứ)",
          "đang là (QKTD sai ngữ pháp)",
          "sẽ là (TLĐ — cấm sau If)",
          "vẫn đang (were — giả định hiện tại)"
        ],
        "ans": 3,
        "exp": "Vế sau là điều kiện loại 2 giả định ngay lúc này ('could take it now') → với động từ 'to be' trong mệnh đề If loại 2 chuẩn văn viết ETS, chọn 'were'."
      },
      {
        "q": "Our logistics expenses would have been significantly lower if the parcels _____ by standard ground shipping.",
        "qVi": "Chi phí hậu cần của chúng tôi hẳn đã thấp hơn đáng kể nếu các kiện hàng _____ bằng hình thức vận chuyển đường bộ tiêu chuẩn.",
        "opts": [
          "sent",
          "had been sent",
          "were sent",
          "would be sent"
        ],
        "optsVi": [
          "đã gửi (QKĐ chủ động)",
          "đã được gửi (QKHT bị động ĐK 3)",
          "đã được gửi (QKĐ bị động ĐK 2)",
          "sẽ được gửi (would — cấm sau If)"
        ],
        "ans": 1,
        "exp": "Vế chính có 'would have been' (Điều kiện loại 3) và 'the parcels' (bưu kiện) ở thể bị động (được gửi) → mệnh đề If phải dùng quá khứ hoàn thành bị động 'had been sent'."
      }
    ]
  },
  {
    "id": "tg_32",
    "order": 32,
    "level": 3,
    "unitTitle": "Chặng 3 • MĐQH rút gọn, Phân từ, Điều kiện & Từ nối (550–750)",
    "category": "Câu điều kiện",
    "partTag": "Part 5–6",
    "title": "Từ thay thế If (unless / provided that / as long as / in case / otherwise)",
    "speedTip": "Mẹo 5 giây: Phân biệt theo NGHĨA & CẤU TRÚC — 'unless' = nếu không (+ khẳng định); 'provided that / as long as' = miễn là; 'in case' (+ S+V) vs 'in case of' (+ N); 'otherwise' đứng sau dấu chấm/chấm phẩy!",
    "formula": "Unless / Provided (that) / As long as / In case + S + V  |  In case of / In the event of + N  |  S+V; otherwise, S+will/would+V",
    "summary": "ETS rất thích thay 'If' bằng các liên từ điều kiện thương mại trang trọng để kiểm tra đồng thời vốn từ ngữ cảnh và cấu trúc theo sau (mệnh đề vs cụm danh từ). Đây là nhóm điểm dễ ăn chắc 100% nếu thuộc bộ 5 công thức chuẩn.",
    "theorySections": [
      {
        "heading": "1. Nhóm 'Miễn là / Với điều kiện là' (= If)",
        "bullets": [
          "Provided (that) / Providing (that) / As long as / So long as / On condition that + S + V: dùng trong điều khoản hợp đồng, bảo hành, hoàn tiền.",
          "Ví dụ: Full refunds are issued provided that items are returned unopened within 14 days."
        ]
      },
      {
        "heading": "2. 'Unless' (Trừ khi = If ... not) & Bẫy phủ định kép",
        "bullets": [
          "Unless mang sẵn nghĩa phủ định nên mệnh đề sau nó thường ở thể khẳng định (Unless otherwise stated = trừ khi có quy định khác).",
          "Kiểm tra nhanh: thay 'unless' bằng 'nếu không' xem câu có hợp lý với bối cảnh không."
        ]
      },
      {
        "heading": "3. 'In case' vs 'In case of' & Trạng từ 'Otherwise'",
        "bullets": [
          "In case / In the event that + S + V (phòng khi / trong trường hợp) ≠ In case of / In the event of + Cụm danh từ (In case of fire / In the event of a power outage).",
          "Otherwise (nếu không thì): là TRẠNG TỪ LIÊN KẾT, đứng đầu câu mới hoặc sau dấu chấm phẩy/dấu phẩy đi kèm 'or', không làm liên từ nối trực tiếp hai mệnh đề ở đầu câu."
        ]
      }
    ],
    "examples": [
      {
        "en": "The warranty remains valid for two years <b>provided that</b> the device is serviced only by authorized technicians.",
        "vi": "Chế độ bảo hành vẫn còn hiệu lực trong hai năm miễn là thiết bị chỉ được bảo trì bởi kỹ thuật viên ủy quyền.",
        "note": "'Provided that' (= miễn là) nối điều kiện tích cực với mệnh đề S+V."
      },
      {
        "en": "No visitors may enter the laboratory <b>unless</b> they are accompanied by a staff member.",
        "vi": "Không khách tham quan nào được vào phòng thí nghiệm trừ khi họ có nhân viên đi cùng.",
        "note": "'Unless' (= nếu không) phù hợp logic cấm đoán ở mệnh đề chính."
      },
      {
        "en": "Please submit your travel voucher by Friday; <b>otherwise</b>, reimbursement will be postponed until next month.",
        "vi": "Vui lòng nộp chứng từ công tác trước thứ Sáu; nếu không thì khoản hoàn ứng sẽ bị hoãn đến tháng sau.",
        "note": "Sau dấu chấm phẩy và trước dấu phẩy chỉ hệ quả ngược lại → chọn trạng từ liên kết 'otherwise'."
      }
    ],
    "pitfalls": [
      {
        "wrong": "In case of the train is delayed, please call the reception desk.",
        "right": "<b>In case</b> the train is delayed, please call the reception desk.",
        "exp": "Sau chỗ trống là mệnh đề S+V ('the train is delayed'), phải dùng liên từ 'In case' hoặc 'In the event that', không dùng giới từ 'In case of'."
      },
      {
        "wrong": "The outdoor gala will proceed as scheduled unless it does not rain.",
        "right": "The outdoor gala will proceed as scheduled <b>unless</b> it rains.",
        "exp": "'Unless' đã mang nghĩa 'nếu không', thêm 'does not' sẽ gây lỗi phủ định kép làm ngược nghĩa câu."
      }
    ],
    "quiz": [
      {
        "q": "Employees may carry over up to five unused vacation days _____ they obtain written approval from their supervisor.",
        "qVi": "Nhân viên có thể chuyển tối đa năm ngày phép chưa sử dụng sang năm sau _____ họ nhận được chấp thuận bằng văn bản từ quản lý trực tiếp.",
        "opts": [
          "unless",
          "otherwise",
          "provided that",
          "in case of"
        ],
        "optsVi": [
          "trừ khi (Liên từ phủ định)",
          "nếu không thì (Trạng từ nối)",
          "với điều kiện là (Liên từ + S+V)",
          "trong trường hợp (Giới từ + N)"
        ],
        "ans": 2,
        "exp": "Bối cảnh điều kiện tích cực: 'miễn là họ có phê duyệt bằng văn bản' + theo sau là mệnh đề S+V → chọn 'provided that'. Loại 'unless' (ngược nghĩa), 'otherwise' (không làm liên từ nối), 'in case of' (cần cụm danh từ)."
      },
      {
        "q": "Access to the executive lounge is restricted _____ you hold a gold-tier membership card.",
        "qVi": "Quyền vào phòng chờ hạng thương gia bị hạn chế _____ bạn sở hữu thẻ hội viên hạng vàng.",
        "opts": [
          "unless",
          "as long as",
          "in the event of",
          "otherwise"
        ],
        "optsVi": [
          "trừ khi (Liên từ = if...not)",
          "miễn là (ngược logic)",
          "trong trường hợp (Giới từ + N)",
          "nếu không thì (Trạng từ nối)"
        ],
        "ans": 0,
        "exp": "Mệnh đề chính nói quyền vào phòng chờ 'bị hạn chế' (restricted) → logic đúng là 'trừ khi bạn có thẻ hội viên hạng vàng' → chọn 'unless'. Loại 'as long as' (ngược nghĩa), 'in the event of' (+ N), 'otherwise' (trạng từ)."
      },
      {
        "q": "_____ a severe weather emergency, all regional distribution centers will follow the evacuation protocol.",
        "qVi": "_____ xảy ra tình huống khẩn cấp do thời tiết khắc nghiệt, tất cả trung tâm phân phối khu vực sẽ tuân thủ quy trình sơ tán.",
        "opts": [
          "In case",
          "Unless",
          "Provided that",
          "In the event of"
        ],
        "optsVi": [
          "Trong trường hợp (Liên từ + S+V)",
          "Trừ khi (Liên từ + S+V)",
          "Miễn là (Liên từ + S+V)",
          "Trong trường hợp (Giới từ + N)"
        ],
        "ans": 3,
        "exp": "Sau chỗ trống là cụm danh từ 'a severe weather emergency' (không có động từ chia thì) → bắt buộc chọn cụm giới từ 'In the event of'. Ba đáp án còn lại đều là liên từ đòi hỏi S+V."
      },
      {
        "q": "All participants must confirm their attendance by Tuesday; _____, their seats will be reassigned to the waitlist.",
        "qVi": "Tất cả người tham dự phải xác nhận sự có mặt trước thứ Ba; _____, chỗ ngồi của họ sẽ được chuyển cho danh sách chờ.",
        "opts": [
          "unless",
          "otherwise",
          "provided",
          "in case"
        ],
        "optsVi": [
          "trừ khi (Liên từ)",
          "nếu không thì (Trạng từ nối)",
          "miễn là (Liên từ)",
          "phòng khi (Liên từ)"
        ],
        "ans": 1,
        "exp": "Đứng giữa dấu chấm phẩy (;) và dấu phẩy (,) diễn tả hệ quả nếu không làm vế trước → chọn trạng từ liên kết 'otherwise' (nếu không thì). Ba phương án còn lại là liên từ không đứng độc lập trước dấu phẩy kiểu này."
      },
      {
        "q": "Keep a printed copy of the boarding pass in your briefcase _____ the airport scanner fails to read your phone.",
        "qVi": "Hãy giữ một bản in thẻ lên máy bay trong cặp _____ máy quét sân bay không đọc được điện thoại của bạn.",
        "opts": [
          "in case",
          "in case of",
          "otherwise",
          "unless"
        ],
        "optsVi": [
          "phòng khi (Liên từ + S+V)",
          "trong trường hợp (Giới từ + N)",
          "nếu không thì (Trạng từ nối)",
          "trừ khi (ngược nghĩa)"
        ],
        "ans": 0,
        "exp": "Nghĩa câu là 'phòng khi máy quét sân bay không đọc được điện thoại' + theo sau là mệnh đề S+V → chọn 'in case'. Loại 'in case of' (+ N), 'otherwise' (trạng từ), 'unless' (sai nghĩa)."
      },
      {
        "q": "The vendor agreed to maintain current wholesale prices _____ we commit to a minimum quarterly order of 2,000 units.",
        "qVi": "Nhà cung cấp đồng ý duy trì mức giá bán sỉ hiện tại _____ chúng tôi cam kết đơn hàng tối thiểu 2.000 sản phẩm mỗi quý.",
        "opts": [
          "unless",
          "otherwise",
          "as long as",
          "in the event of"
        ],
        "optsVi": [
          "trừ khi (ngược nghĩa)",
          "nếu không thì (Trạng từ nối)",
          "miễn là (Liên từ + S+V)",
          "trong trường hợp (Giới từ + N)"
        ],
        "ans": 2,
        "exp": "Điều kiện để nhà cung cấp giữ nguyên giá sỉ là 'miễn là chúng ta cam kết đặt tối thiểu 2.000 sản phẩm mỗi quý' + mệnh đề S+V → chọn 'as long as'. Loại 'unless' (ngược nghĩa), 'otherwise' (sai vị trí cú pháp), 'in the event of' (+ N)."
      }
    ]
  },
  {
    "id": "tg_33",
    "order": 33,
    "level": 3,
    "unitTitle": "Chặng 3 • MĐQH rút gọn, Phân từ, Điều kiện & Từ nối (550–750)",
    "category": "Liên từ & Giới từ",
    "partTag": "Part 5–6",
    "title": "Trạng từ liên kết Part 5–6 (however / therefore / nevertheless / furthermore / meanwhile)",
    "speedTip": "Mẹo 5 giây: Thấy dấu chấm (.) hoặc chấm phẩy (;) rồi đến CHỖ TRỐNG + DẤU PHẨY (,) → 95% là Trạng từ liên kết (LOẠI ngay liên từ although/because/but và giới từ despite/due to), sau đó chốt nghĩa 2 câu!",
    "formula": "Câu 1. [Trạng từ nối], Câu 2.  |  Mệnh đề 1; [Trạng từ nối], Mệnh đề 2.  |  S, [Trạng từ nối], V...",
    "summary": "Trạng từ liên kết (Conjunctive Adverbs) là mạch máu của TOEIC Part 6 và cũng xuất hiện đều đặn trong Part 5. Chìa khóa đạt điểm tối đa là phân biệt rạch ròi dấu câu của Trạng từ nối với Liên từ/Giới từ và nắm chắc 5 nhóm quan hệ logic.",
    "theorySections": [
      {
        "heading": "1. Dấu hiệu cú pháp để loại nhanh Liên từ & Giới từ",
        "bullets": [
          "Trạng từ liên kết đứng tách biệt bằng dấu phẩy ở đầu câu mới (However, ...), sau dấu chấm phẩy (; therefore, ...), hoặc kẹp giữa chủ ngữ và động từ (The plan, however, was delayed).",
          "KHÔNG BAO GIỜ dùng dấu phẩy đơn để nối 2 mệnh đề bằng trạng từ liên kết (sai: 'Sales rose, however profits fell' → phải đổi thành '; however,' hoặc dùng 'but').",
          "Ngược lại, liên từ phụ thuộc (although, because) KHÔNG đứng một mình trước dấu phẩy (sai: 'Although, sales rose')."
        ]
      },
      {
        "heading": "2. Bốn nhóm nghĩa trọng tâm trong Email & Thông báo ETS",
        "bullets": [
          "Tương phản / Nhượng bộ: however (tuy nhiên), nevertheless / nonetheless (tuy thế mà vẫn), instead (thay vào đó), conversely (ngược lại).",
          "Kết quả / Hệ quả: therefore / consequently / thus / accordingly / as a result (do đó, vì vậy).",
          "Bổ sung ý cùng chiều: furthermore / moreover / in addition / additionally (hơn nữa, ngoài ra).",
          "Thời gian song song / Trình tự: meanwhile (trong lúc đó), subsequently / afterward (sau đó)."
        ]
      },
      {
        "heading": "3. Bẫy phân biệt 'however' vs 'therefore' vs 'instead' trong Part 6",
        "bullets": [
          "Đọc nhanh câu đứng TRƯỚC và câu đứng SAU chỗ trống: cùng chiều tích cực/tiêu cực → furthermore/moreover; nguyên nhân → kết quả → therefore/consequently; trái chiều mong đợi → however/nevertheless; hủy phương án A làm phương án B → instead."
        ]
      }
    ],
    "examples": [
      {
        "en": "The software upgrade was expected to take two hours; <b>however</b>, technicians completed it in just forty minutes.",
        "vi": "Bản nâng cấp phần mềm dự kiến mất hai giờ; tuy nhiên, các kỹ thuật viên đã hoàn tất chỉ trong bốn mươi phút.",
        "note": "Sau dấu chấm phẩy, trước dấu phẩy và hai vế đối lập thời gian → chọn 'however'."
      },
      {
        "en": "Demand for electric bicycles rose sharply in Q2. <b>Consequently</b>, the factory added a third assembly shift.",
        "vi": "Nhu cầu xe đạp điện tăng mạnh trong quý 2. Do đó, nhà máy đã bổ sung thêm ca lắp ráp thứ ba.",
        "note": "Câu 1 là nguyên nhân (nhu cầu tăng), câu 2 là kết quả (tăng ca) → chọn 'Consequently'."
      },
      {
        "en": "The marketing team is finalizing the ad campaign. <b>Meanwhile</b>, the IT group is testing the new checkout page.",
        "vi": "Đội tiếp thị đang hoàn thiện chiến dịch quảng cáo. Trong lúc đó, nhóm CNTT đang kiểm thử trang thanh toán mới.",
        "note": "Hai hoạt động diễn ra đồng thời song song → chọn 'Meanwhile'."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The supplier missed the delivery deadline, therefore, we incurred a penalty fee.",
        "right": "The supplier missed the delivery deadline; <b>therefore</b>, we incurred a penalty fee.",
        "exp": "'Therefore' là trạng từ liên kết, không nối được hai mệnh đề chỉ bằng dấu phẩy; phải dùng dấu chấm phẩy (;) hoặc tách thành câu mới."
      },
      {
        "wrong": "Despite, the outdoor concert was postponed due to high winds.",
        "right": "<b>Consequently</b>, the outdoor concert was postponed due to high winds.",
        "exp": "'Despite' là giới từ (phải có cụm danh từ ngay sau), không thể đứng độc lập trước dấu phẩy như trạng từ liên kết."
      }
    ],
    "quiz": [
      {
        "q": "The keynote speaker's flight was delayed by three hours; _____, the conference organizers rearranged the morning schedule.",
        "qVi": "Chuyến bay của diễn giả chính bị hoãn ba giờ; _____, ban tổ chức hội nghị đã sắp xếp lại lịch trình buổi sáng.",
        "opts": [
          "however",
          "despite",
          "although",
          "therefore"
        ],
        "optsVi": [
          "tuy nhiên (Trạng từ đối lập)",
          "mặc dù (Giới từ + N)",
          "mặc dù (Liên từ + S+V)",
          "do đó (Trạng từ kết quả)"
        ],
        "ans": 3,
        "exp": "Sau dấu chấm phẩy và trước dấu phẩy phải là trạng từ liên kết → loại liên từ 'although' và giới từ 'despite'. Chuyến bay bị hoãn (nguyên nhân) dẫn đến việc sắp xếp lại lịch (kết quả) → chọn 'therefore'."
      },
      {
        "q": "The new ergonomic chairs cost more than standard office models. _____, they come with a ten-year warranty and reduce employee fatigue.",
        "qVi": "Những chiếc ghế công thái học mới có giá cao hơn mẫu văn phòng tiêu chuẩn. _____, chúng đi kèm bảo hành mười năm và giảm mệt mỏi cho nhân viên.",
        "opts": [
          "Because",
          "Nevertheless",
          "Even though",
          "Unless"
        ],
        "optsVi": [
          "Bởi vì (Liên từ nguyên nhân)",
          "Tuy nhiên (Trạng từ nhượng bộ)",
          "Mặc dù (Liên từ + S+V)",
          "Trừ khi (Liên từ điều kiện)"
        ],
        "ans": 1,
        "exp": "Đứng đầu câu trước dấu phẩy cần trạng từ liên kết → loại ngay 'Because', 'Even though', 'Unless'. Vế trước nêu nhược điểm (giá cao), vế sau nêu ưu điểm bù đắp → chọn 'Nevertheless' (tuy nhiên/dù vậy)."
      },
      {
        "q": "The renovated flagship store features an expanded showroom. _____, it includes a dedicated repair counter for express service.",
        "qVi": "Cửa hàng chủ lực sau cải tạo sở hữu khu trưng bày mở rộng. _____, nơi đây còn có quầy sửa chữa riêng dành cho dịch vụ siêu tốc.",
        "opts": [
          "Otherwise",
          "Instead",
          "Furthermore",
          "Conversely"
        ],
        "optsVi": [
          "Nếu không thì (Trạng từ điều kiện)",
          "Thay vào đó (Trạng từ thay thế)",
          "Hơn nữa (Trạng từ bổ sung)",
          "Ngược lại (Trạng từ tương phản)"
        ],
        "ans": 2,
        "exp": "Cả hai câu đều bổ sung tiện ích cùng chiều cho cửa hàng mới cải tạo → chọn trạng từ bổ sung 'Furthermore' (hơn nữa). Loại 'Otherwise' (nếu không thì), 'Instead' (thay vào đó), 'Conversely' (ngược lại)."
      },
      {
        "q": "The main elevator will be closed for inspection until 3:00 P.M. _____, please use the freight lift at the east corridor.",
        "qVi": "Thang máy chính sẽ tạm đóng để kiểm định đến 3 giờ chiều. _____, vui lòng sử dụng thang hàng ở hành lang phía đông.",
        "opts": [
          "Meanwhile",
          "Consequently",
          "Moreover",
          "Although"
        ],
        "optsVi": [
          "Trong lúc đó (Trạng từ thời gian)",
          "Hệ quả là (Trạng từ kết quả)",
          "Hơn nữa (Trạng từ bổ sung)",
          "Mặc dù (Liên từ)"
        ],
        "ans": 0,
        "exp": "Ngữ cảnh chỉ việc làm tạm thời 'trong lúc thang máy chính đang bảo trì' → chọn 'Meanwhile' (trong lúc đó). Loại 'Although' (liên từ không đứng trước dấu phẩy), 'Moreover' (bổ sung), 'Consequently' (kém sát mốc thời gian song song hơn 'Meanwhile')."
      },
      {
        "q": "The board decided not to open a second branch in Osaka. _____, it will invest those funds in strengthening online distribution.",
        "qVi": "Hội đồng quản trị quyết định không mở chi nhánh thứ hai tại Osaka. _____, công ty sẽ đầu tư nguồn vốn đó để củng cố kênh phân phối trực tuyến.",
        "opts": [
          "Besides",
          "Instead",
          "Since",
          "While"
        ],
        "optsVi": [
          "Ngoài ra (Trạng từ bổ sung)",
          "Thay vào đó (Trạng từ thay thế)",
          "Kể từ khi / Bởi vì (Liên từ)",
          "Trong khi (Liên từ)"
        ],
        "ans": 1,
        "exp": "Câu 1 phủ định phương án A (không mở chi nhánh thứ hai), câu 2 đưa ra phương án B thay thế (đầu tư phân phối trực tuyến) → chọn 'Instead' (thay vào đó). Loại liên từ 'Since', 'While' và 'Besides' (bổ sung)."
      },
      {
        "q": "Several trainees struggled with the accounting module; the overall pass rate, _____, reached an all-time high of 94 percent.",
        "qVi": "Một số thực tập sinh gặp khó khăn ở học phần kế toán; tỷ lệ đỗ chung, _____, lại đạt mức cao kỷ lục 94 phần trăm.",
        "opts": [
          "therefore",
          "thus",
          "moreover",
          "however"
        ],
        "optsVi": [
          "do đó (Trạng từ kết quả)",
          "vì vậy (Trạng từ kết quả)",
          "hơn nữa (Trạng từ bổ sung)",
          "tuy nhiên (Trạng từ đối lập)"
        ],
        "ans": 3,
        "exp": "Kẹp giữa hai dấu phẩy để nối hai vế đối lập (nhiều học viên gặp khó khăn >< tỷ lệ đỗ đạt mức cao kỷ lục 94%) → chọn 'however'. Loại 'therefore/thus' (kết quả) và 'moreover' (bổ sung)."
      }
    ]
  },
  {
    "id": "tg_34",
    "order": 34,
    "level": 3,
    "unitTitle": "Chặng 3 • MĐQH rút gọn, Phân từ, Điều kiện & Từ nối (550–750)",
    "category": "Cấu trúc câu",
    "partTag": "Part 5–6",
    "title": "Cấu trúc Song song (Parallelism)",
    "speedTip": "Mẹo 5 giây: Thấy and / or / but / both...and / not only...but also / rather than → soi ngay từ loại/dạng thức ở vế ĐÃ CHO (V-ing, to-V, V-ed, N, Adj, Adv) và chọn đáp án GIỐNG HỆT dạng đó!",
    "formula": "A and/or/but B (cùng từ loại)  |  A, B, and C  |  not only A but also B  |  both A and B  |  A rather than B",
    "summary": "Cấu trúc song song là quy tắc thẩm mỹ và ngữ pháp chuẩn mực trong văn bản doanh nghiệp (mô tả công việc, bản tin sản phẩm, báo cáo). Nắm chắc quy tắc đối xứng giúp bạn giải nhanh hàng loạt câu từ loại và dạng động từ mà không cần dịch toàn câu.",
    "theorySections": [
      {
        "heading": "1. Song song với Liên từ kết hợp (and, or, but) & Chuỗi liệt kê",
        "bullets": [
          "Tất cả các phần tử trong chuỗi A, B, and C phải đồng nhất dạng ngữ pháp: Danh từ với Danh từ, Tính từ với Tính từ, V-ing với V-ing, Động từ cùng thì với Động từ cùng thì.",
          "Ví dụ: The assistant is responsible for scheduling meetings, preparing budgets, and coordinating travel (3 cụm V-ing)."
        ]
      },
      {
        "heading": "2. Song song với Liên từ tương quan & Cấu trúc thay thế",
        "bullets": [
          "both A and B | either A or B | neither A nor B | not only A but also B: hai vế A và B phải ngang hàng tuyệt đối.",
          "rather than / as well as / instead of: ví dụ 'prefer to train existing staff rather than hire outside consultants' (V-bare ↔ V-bare)."
        ]
      },
      {
        "heading": "3. Bẫy động từ chia chung Trợ động từ & 'to' ẩn",
        "bullets": [
          "Khi dùng chung 'will / should / must / to', vế sau 'and' thường lược bỏ trợ động từ/to nhưng vẫn giữ nguyên V-bare: The app lets users track invoices and (to) generate tax summaries.",
          "Cẩn thận bẫy đổi chủ thể: chỉ được song song những thành phần thực sự cùng cấp trong câu."
        ]
      }
    ],
    "examples": [
      {
        "en": "The ideal candidate must be detail-oriented, proactive, and <b>adaptable</b> to changing priorities.",
        "vi": "Ứng viên lý tưởng phải chú trọng tiểu tiết, chủ động và dễ thích nghi với các ưu tiên thay đổi.",
        "note": "Chuỗi 3 tính từ sau 'must be': detail-oriented (Adj), proactive (Adj), and adaptable (Adj)."
      },
      {
        "en": "Our logistics upgrade aims to reduce delivery times and <b>lower</b> operational expenses.",
        "vi": "Đợt nâng cấp hậu cần của chúng tôi nhằm giảm thời gian giao hàng và hạ thấp chi phí vận hành.",
        "note": "Dùng chung 'to': aims to [reduce ... and lower ...] (hai động từ nguyên mẫu song song)."
      },
      {
        "en": "Customers can pay either by corporate credit card or <b>through</b> direct bank transfer.",
        "vi": "Khách hàng có thể thanh toán bằng thẻ tín dụng doanh nghiệp hoặc thông qua chuyển khoản ngân hàng trực tiếp.",
        "note": "Song song 2 cụm giới từ sau 'either ... or': by corporate credit card ↔ through direct bank transfer."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The workshop covers contract negotiation, risk assessment, and how to resolve disputes.",
        "right": "The workshop covers contract negotiation, risk assessment, and <b>dispute resolution</b>.",
        "exp": "Hai mục đầu là cụm danh từ ('contract negotiation', 'risk assessment') nên mục thứ ba cũng phải là cụm danh từ để bảo đảm tính song song."
      },
      {
        "wrong": "Ms. Cho reviewed the quarterly ledger and preparing a summary for the board.",
        "right": "Ms. Cho reviewed the quarterly ledger and <b>prepared</b> a summary for the board.",
        "exp": "Vế trước là động từ quá khứ đơn 'reviewed' nên sau 'and' phải chia cùng thì 'prepared', không chuyển sang 'preparing'."
      }
    ],
    "quiz": [
      {
        "q": "The newly hired coordinator will be in charge of onboarding interns, updating the database, and _____ weekly status reports.",
        "qVi": "Điều phối viên mới tuyển sẽ phụ trách hướng dẫn thực tập sinh, cập nhật cơ sở dữ liệu và _____ các báo cáo tiến độ hằng tuần.",
        "opts": [
          "compiling",
          "compiled",
          "compile",
          "compilation"
        ],
        "optsVi": [
          "tổng hợp (V-ing song song)",
          "đã tổng hợp (V2/ed)",
          "tổng hợp (V nguyên mẫu)",
          "sự tổng hợp (N)"
        ],
        "ans": 0,
        "exp": "Sau giới từ 'of' là chuỗi 3 cụm V-ing song song: 'onboarding ..., updating ..., and compiling ...'. Loại 'compile' (V-bare), 'compiled' (V-ed), 'compilation' (N)."
      },
      {
        "q": "Our accounting software was designed to be fast, intuitive, and _____ for small business owners.",
        "qVi": "Phần mềm kế toán của chúng tôi được thiết kế để nhanh chóng, trực quan và _____ đối với các chủ doanh nghiệp nhỏ.",
        "opts": [
          "afford",
          "affordably",
          "affordable",
          "affordability"
        ],
        "optsVi": [
          "có khả năng chi trả (V)",
          "một cách phải chăng (Adv)",
          "giá cả phải chăng (Adj song song)",
          "tính phải chăng (N)"
        ],
        "ans": 2,
        "exp": "Sau 'to be' là chuỗi 3 tính từ: 'fast, intuitive, and affordable'. Loại 'afford' (V), 'affordably' (Adv), 'affordability' (N)."
      },
      {
        "q": "The facility upgrade will not only improve air circulation but also _____ annual energy consumption by 18 percent.",
        "qVi": "Đợt nâng cấp cơ sở vật chất sẽ không chỉ cải thiện lưu thông không khí mà còn _____ mức tiêu thụ điện năng hằng năm thêm 18 phần trăm.",
        "opts": [
          "reduces",
          "reduce",
          "reducing",
          "reduced"
        ],
        "optsVi": [
          "cắt giảm (V chia số ít)",
          "cắt giảm (V-bare sau will)",
          "đang cắt giảm (V-ing)",
          "đã cắt giảm (V2/ed)"
        ],
        "ans": 1,
        "exp": "'will not only [improve] but also [reduce]' dùng chung trợ động từ khuyết thiếu 'will' nên sau 'but also' phải là động từ nguyên mẫu 'reduce'."
      },
      {
        "q": "Technicians inspected the cooling unit thoroughly and _____ two worn valves before restarting the server.",
        "qVi": "Các kỹ thuật viên đã kiểm tra kỹ bộ phận làm mát và _____ hai van bị mòn trước khi khởi động lại máy chủ.",
        "opts": [
          "replace",
          "replacement",
          "replacing",
          "replaced"
        ],
        "optsVi": [
          "thay thế (V nguyên mẫu)",
          "sự thay thế (N)",
          "đang thay thế (V-ing)",
          "đã thay thế (V2/ed song song)"
        ],
        "ans": 3,
        "exp": "Chủ ngữ 'Technicians' thực hiện hai hành động liên tiếp trong quá khứ nối bằng 'and': 'inspected ... and replaced ...'. Chọn 'replaced'."
      },
      {
        "q": "Management prefers to promote qualified employees from within rather than _____ external executives.",
        "qVi": "Ban lãnh đạo ưu tiên đề bạt nhân viên đủ năng lực trong nội bộ hơn là _____ các giám đốc điều hành từ bên ngoài.",
        "opts": [
          "recruited",
          "recruiting",
          "recruit",
          "recruitment"
        ],
        "optsVi": [
          "đã tuyển dụng (V2/ed)",
          "việc tuyển dụng (V-ing)",
          "tuyển dụng (V-bare sau rather than)",
          "sự tuyển dụng (N)"
        ],
        "ans": 2,
        "exp": "Cấu trúc 'prefer to V1 rather than V2' yêu cầu động từ nguyên mẫu song song với 'promote' → chọn 'recruit'."
      },
      {
        "q": "During the audit, inspectors checked the accuracy of payroll records as well as the _____ of tax filings.",
        "qVi": "Trong đợt kiểm toán, thanh tra đã kiểm tra độ chính xác của hồ sơ bảng lương cũng như _____ của các tờ khai thuế.",
        "opts": [
          "completeness",
          "completely",
          "complete",
          "completed"
        ],
        "optsVi": [
          "tính đầy đủ (N song song)",
          "hoàn toàn (Adv)",
          "đầy đủ / hoàn thành (Adj/V)",
          "đã hoàn thành (V2/ed)"
        ],
        "ans": 0,
        "exp": "Sau 'as well as' có cấu trúc 'the _____ of tax filings' song song tuyệt đối với 'the accuracy of payroll records' → cần danh từ 'completeness' (tính đầy đủ)."
      }
    ]
  },
  {
    "id": "tg_35",
    "order": 35,
    "level": 3,
    "unitTitle": "Chặng 3 • MĐQH rút gọn, Phân từ, Điều kiện & Từ nối (550–750)",
    "category": "Động từ",
    "partTag": "Part 5–6",
    "title": "Động từ gây khiến & 5 thành phần (make/keep/find + O + Adj, have/get sth done)",
    "speedTip": "Mẹo 5 giây: Thấy make/keep/find/consider/leave + O + _____ → 90% chọn TÍNH TỪ (không chọn Adv!); thấy have/get + VẬT + _____ → chọn V3/ed (bị động sai khiến)!",
    "formula": "make/keep/find/consider/leave + O + Adj  |  have/make/let + sb + V-bare  |  get + sb + to-V  |  have/get + sth + V3/ed",
    "summary": "Hai cấu trúc động từ 5 thành phần (S-V-O-OC) và thể sai khiến (Causative) là 'mỏ điểm' kinh điển ở Part 5. Người học hay bị bẫy dịch nghĩa tiếng Việt nên chọn nhầm trạng từ đuôi -ly thay vì tính từ bổ ngữ tân ngữ.",
    "theorySections": [
      {
        "heading": "1. Động từ 5 thành phần: V + O + Tính từ (Object Complement)",
        "bullets": [
          "Các động từ kinh điển trong TOEIC: make (làm cho), keep (giữ cho), find (nhận thấy), consider/deem (coi là), leave (để lại tình trạng), render (khiến cho).",
          "Bổ ngữ đứng sau Tân ngữ mô tả trạng thái của chính Tân ngữ đó → PHẢI dùng TÍNH TỪ (Adj), không dùng Trạng từ (Adv). Ví dụ: keep the lobby clean, find the manual helpful.",
          "Trường hợp đặc biệt: keep + sb + informed / updated (V-ed đóng vai trò tính từ bị động)."
        ]
      },
      {
        "heading": "2. Thể sai khiến Chủ động (Nhờ / Bắt / Cho phép AI làm gì)",
        "bullets": [
          "have / make / let + someone + V-bare (nguyên mẫu không 'to'): The manager had an intern verify the invoices.",
          "get + someone + to-V (CÓ 'to'): We got a certified translator to review the agreement.",
          "help + someone + (to) V-bare: chấp nhận cả V-bare lẫn to-V."
        ]
      },
      {
        "heading": "3. Thể sai khiến Bị động (Nhờ CÁI GÌ ĐƯỢC làm)",
        "bullets": [
          "have / get + something + V3/ed: dùng cho cả 'have' lẫn 'get' khi tân ngữ là vật/việc chịu tác động.",
          "Ví dụ: Please have the projector repaired before the board meeting; We need to get our logo trademarked."
        ]
      }
    ],
    "examples": [
      {
        "en": "The new scheduling tool makes daily shift planning much more <b>efficient</b> for store managers.",
        "vi": "Công cụ xếp lịch mới giúp việc lập ca hằng ngày hiệu quả hơn nhiều đối với quản lý cửa hàng.",
        "note": "Cấu trúc 'make + O (daily shift planning) + Adj (efficient)' — không dùng trạng từ 'efficiently'."
      },
      {
        "en": "Please keep our regional sales director <b>informed</b> of any changes to the shipment timetable.",
        "vi": "Vui lòng giữ cho giám đốc kinh doanh khu vực luôn được cập nhật về mọi thay đổi trong lịch giao hàng.",
        "note": "'keep + sb + informed' (phân từ tính từ bị động rất hay ra trong email TOEIC)."
      },
      {
        "en": "Before launching the website, the team will have all product descriptions <b>proofread</b> by a native editor.",
        "vi": "Trước khi ra mắt trang web, nhóm sẽ cho hiệu đính toàn bộ mô tả sản phẩm bởi biên tập viên bản ngữ.",
        "note": "Sai khiến bị động: have + something (all product descriptions) + V3/ed (proofread)."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The clear navigation menu makes the portal easily for first-time visitors.",
        "right": "The clear navigation menu makes the portal <b>accessible</b> for first-time visitors.",
        "exp": "Sau 'make + O' cần tính từ bổ nghĩa cho tân ngữ ('portal'), không dùng trạng từ đuôi -ly ('easily')."
      },
      {
        "wrong": "Ms. Lin got the contractor inspect the ventilation ducts this morning.",
        "right": "Ms. Lin got the contractor <b>to inspect</b> the ventilation ducts this morning.",
        "exp": "Khác với 'have + sb + V-bare', cấu trúc chủ động với 'get' bắt buộc phải có 'to': 'get + sb + to-V'."
      }
    ],
    "quiz": [
      {
        "q": "Most attendees found the keynote speaker's presentation on renewable energy highly _____.",
        "qVi": "Hầu hết người tham dự nhận thấy bài thuyết trình của diễn giả chính về năng lượng tái tạo cực kỳ _____.",
        "opts": [
          "inform",
          "informative",
          "information",
          "informatively"
        ],
        "optsVi": [
          "thông báo (V)",
          "giàu thông tin (Adj bổ ngữ O)",
          "thông tin (N)",
          "một cách giàu thông tin (Adv)"
        ],
        "ans": 1,
        "exp": "Cấu trúc 'find + O (the presentation) + Adj' (nhận thấy cái gì như thế nào). Trạng từ 'highly' đứng trước bổ nghĩa cho tính từ cần điền → chọn 'informative'. Loại 'informatively' (Adv), 'information' (N), 'inform' (V)."
      },
      {
        "q": "The legal department strongly recommends that the firm have all supplier agreements _____ annually.",
        "qVi": "Phòng pháp chế khuyến nghị mạnh mẽ rằng công ty nên cho toàn bộ hợp đồng nhà cung cấp _____ hằng năm.",
        "opts": [
          "review",
          "to review",
          "reviewing",
          "reviewed"
        ],
        "optsVi": [
          "rà soát (V nguyên mẫu)",
          "để rà soát (To-V)",
          "đang rà soát (V-ing)",
          "được rà soát (V3/ed bị động nhờ vả)"
        ],
        "ans": 3,
        "exp": "Thể sai khiến bị động 'have + something (all supplier agreements) + V3/ed' (cho rà soát các hợp đồng). Tân ngữ là vật chịu tác động → chọn 'reviewed'."
      },
      {
        "q": "To ensure safety, warehouse personnel must keep all emergency exits _____ at all times.",
        "qVi": "Để đảm bảo an toàn, nhân viên kho phải luôn giữ tất cả lối thoát hiểm _____ vào mọi thời điểm.",
        "opts": [
          "clear",
          "clearly",
          "clarity",
          "clearing"
        ],
        "optsVi": [
          "thông thoáng (Adj sau keep + O)",
          "một cách rõ ràng (Adv)",
          "sự rõ ràng (N)",
          "đang dọn dẹp (V-ing)"
        ],
        "ans": 0,
        "exp": "Cấu trúc 'keep + O (all emergency exits) + Adj' (giữ lối thoát hiểm thông thoáng) → chọn tính từ 'clear'. Loại 'clearly' (Adv), 'clarity' (N), 'clearing' (V-ing/N)."
      },
      {
        "q": "The facility director had the maintenance crew _____ the backup generator ahead of the storm season.",
        "qVi": "Giám đốc cơ sở vật chất đã yêu cầu đội bảo trì _____ máy phát điện dự phòng trước mùa bão.",
        "opts": [
          "testing",
          "tested",
          "test",
          "to test"
        ],
        "optsVi": [
          "đang kiểm tra (V-ing)",
          "được kiểm tra (V3/ed)",
          "kiểm tra (V-bare sau have + người)",
          "để kiểm tra (To-V)"
        ],
        "ans": 2,
        "exp": "Thể sai khiến chủ động 'have + someone (the maintenance crew) + V-bare' (nhờ đội bảo trì kiểm tra máy phát điện) → chọn động từ nguyên mẫu 'test'."
      },
      {
        "q": "After several rounds of negotiation, the purchasing agent finally got the vendor _____ the minimum order quantity.",
        "qVi": "Sau vài vòng đàm phán, nhân viên mua hàng cuối cùng đã thuyết phục được nhà cung cấp _____ số lượng đặt hàng tối thiểu.",
        "opts": [
          "lower",
          "lowering",
          "lowered",
          "to lower"
        ],
        "optsVi": [
          "giảm (V-bare)",
          "đang giảm (V-ing)",
          "đã giảm (V3/ed)",
          "giảm (To-V sau get + người)"
        ],
        "ans": 3,
        "exp": "Thể sai khiến chủ động với 'get': 'get + someone (the vendor) + to-V' (thuyết phục nhà cung cấp giảm số lượng đặt tối thiểu) → chọn 'to lower'."
      },
      {
        "q": "Industry analysts consider the company's rapid recovery after the recall truly _____.",
        "qVi": "Các nhà phân tích ngành đánh giá sự phục hồi nhanh chóng của công ty sau đợt thu hồi sản phẩm thực sự _____.",
        "opts": [
          "remark",
          "remarkable",
          "remarkably",
          "remarked"
        ],
        "optsVi": [
          "nhận xét (V/N)",
          "đáng kinh ngạc (Adj sau consider + O)",
          "một cách đáng kể (Adv)",
          "đã nhận xét (V2/ed)"
        ],
        "ans": 1,
        "exp": "Cấu trúc 'consider + O (the company's rapid recovery) + Adj' (coi việc gì là đáng kinh ngạc). 'truly' là trạng từ nhấn mạnh cho tính từ đứng sau → chọn 'remarkable'."
      }
    ]
  },
  {
    "id": "tg_36",
    "order": 36,
    "level": 3,
    "unitTitle": "Chặng 3 • MĐQH rút gọn, Phân từ, Điều kiện & Từ nối (550–750)",
    "category": "Đại từ & Lượng từ",
    "partTag": "Part 5–6",
    "title": "Phân biệt other / another / the other / others / the others",
    "speedTip": "Mẹo 5 giây: Có Danh từ sau chỗ trống → loại ngay others & the others! Nếu N số ít → another (bất kỳ) / the other (cái còn lại trong 2); nếu N số nhiều/không đếm được → other!",
    "formula": "another + N(số ít)  |  other + N(số nhiều/KĐĐ)  |  the other + N(số ít/nhiều xác định)  |  others / the others (KHÔNG + N)",
    "summary": "Bộ 5 từ họ 'other' xuất hiện cực kỳ đều đặn trong TOEIC Part 5 và Part 6 nhờ cơ chế phân biệt rạch ròi giữa vai trò Tính từ hạn định (đứng trước danh từ) và Đại từ độc lập (thay thế danh từ).",
    "theorySections": [
      {
        "heading": "1. Nhóm đứng TRƯỚC Danh từ (Hạn định từ)",
        "bullets": [
          "another + N đếm được SỐ ÍT: thêm một cái khác bất kỳ (need another printer, schedule another meeting). Ngoại lệ: another + số đếm + N số nhiều (another two weeks = thêm 2 tuần nữa).",
          "other + N SỐ NHIỀU hoặc N KHÔNG ĐẾM ĐƯỢC: các cái khác nói chung (other departments, other equipment).",
          "the other + N số ít (cái còn lại duy nhất trong cặp 2 cái) HOẶC the other + N số nhiều (tất cả những cái còn lại trong nhóm đã xác định)."
        ]
      },
      {
        "heading": "2. Nhóm đứng ĐỘC LẬP làm Đại từ (KHÔNG có N theo sau)",
        "bullets": [
          "others (= other + N số nhiều): những người/vật khác nói chung (Some delegates arrived early, while others came after lunch).",
          "the others (= the other + N số nhiều): tất cả những người/vật còn lại trong nhóm đã biết tổng số (Three invoices are paid, and the others are pending).",
          "another / the other cũng có thể đứng một mình làm đại từ số ít khi thay cho danh từ số ít vừa nhắc."
        ]
      },
      {
        "heading": "3. Cụm cố định hay gặp trong đề ETS",
        "bullets": [
          "other than (= except for / besides): ngoại trừ (No one other than authorized staff may enter).",
          "each other / one another: lẫn nhau (collaborate with one another).",
          "every other + N số ít: cách một ... một lần (every other Friday = thứ Sáu cách tuần)."
        ]
      }
    ],
    "examples": [
      {
        "en": "If this conference room is fully booked, we can reserve <b>another</b> space on the fourth floor.",
        "vi": "Nếu phòng họp này đã kín lịch, chúng ta có thể đặt một không gian khác ở tầng bốn.",
        "note": "Sau chỗ trống là danh từ đếm được số ít 'space' (một phòng bất kỳ khác) → dùng 'another'."
      },
      {
        "en": "Some participants preferred virtual sessions, whereas <b>others</b> favored in-person networking.",
        "vi": "Một số người tham dự thích các phiên trực tuyến, trong khi những người khác lại ưa kết nối trực tiếp.",
        "note": "Không có danh từ theo sau, chỉ một bộ phận khác chưa xác định hết → dùng đại từ 'others'."
      },
      {
        "en": "Of the two proposals submitted yesterday, one focuses on branding and <b>the other</b> prioritizes supply-chain speed.",
        "vi": "Trong hai đề xuất nộp hôm qua, một bản tập trung vào thương hiệu và bản còn lại ưu tiên tốc độ chuỗi cung ứng.",
        "note": "Nhóm có đúng 2 đối tượng ('two proposals'): một là 'one', cái còn lại duy nhất là 'the other'."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The warranty does not cover damages caused by others accessories.",
        "right": "The warranty does not cover damages caused by <b>other</b> accessories.",
        "exp": "Đã có danh từ số nhiều 'accessories' phía sau nên không được dùng đại từ 'others'; phải dùng hạn định từ 'other'."
      },
      {
        "wrong": "We need other technician to assist with the network installation.",
        "right": "We need <b>another</b> technician to assist with the network installation.",
        "exp": "'technician' là danh từ đếm được số ít mang nghĩa 'thêm một người nữa' → phải dùng 'another', không dùng 'other'."
      }
    ],
    "quiz": [
      {
        "q": "The regional manager asked for _____ week to evaluate the updated marketing metrics before signing off.",
        "qVi": "Giám đốc khu vực đã xin thêm _____ tuần để đánh giá các chỉ số tiếp thị cập nhật trước khi ký duyệt.",
        "opts": [
          "other",
          "others",
          "another",
          "the others"
        ],
        "optsVi": [
          "khác (other + N nhiều)",
          "những cái khác (ĐT không + N)",
          "một ... khác/thêm (another + N ít)",
          "những cái còn lại (ĐT không + N)"
        ],
        "ans": 2,
        "exp": "Sau chỗ trống là danh từ đếm được số ít 'week' mang nghĩa 'thêm một tuần nữa' → chọn 'another'. Loại 'other' (+ N số nhiều/KĐĐ), 'others' và 'the others' (không đi trước danh từ)."
      },
      {
        "q": "Aside from the Tokyo flagship, all _____ retail outlets in the region reported higher foot traffic last month.",
        "qVi": "Ngoại trừ cửa hàng chủ lực tại Tokyo, tất cả các điểm bán lẻ _____ trong khu vực đều ghi nhận lượng khách ghé thăm cao hơn tháng trước.",
        "opts": [
          "other",
          "another",
          "others",
          "one another"
        ],
        "optsVi": [
          "khác (other + N số nhiều)",
          "một ... khác (another + N ít)",
          "những cái khác (ĐT không + N)",
          "lẫn nhau (ĐT tương hỗ)"
        ],
        "ans": 0,
        "exp": "Trước chỗ trống có 'all' và sau chỗ trống là danh từ số nhiều 'retail outlets' → chọn 'other' ('all other + N số nhiều'). Loại 'another' (số ít), 'others' và 'one another' (đại từ không đứng trước danh từ)."
      },
      {
        "q": "Two of the five delivery trucks are currently undergoing maintenance, while _____ are operating on standard routes.",
        "qVi": "Hai trong số năm xe tải giao hàng hiện đang được bảo dưỡng, trong khi _____ vẫn hoạt động trên các tuyến tiêu chuẩn.",
        "opts": [
          "other",
          "another",
          "each other",
          "the others"
        ],
        "optsVi": [
          "khác (cần N theo sau)",
          "một cái khác (số ít)",
          "lẫn nhau (ĐT tương hỗ)",
          "những chiếc còn lại (ĐT xác định)"
        ],
        "ans": 3,
        "exp": "Tổng số xác định là 5 xe ('five delivery trucks'); trừ 2 xe đang bảo trì thì 3 xe CÒN LẠI xác định và không có danh từ sau chỗ trống → chọn đại từ 'the others'."
      },
      {
        "q": "No personnel _____ than certified lab specialists are allowed to handle the chemical samples.",
        "qVi": "Không nhân sự nào _____ các chuyên viên phòng thí nghiệm có chứng chỉ được phép xử lý các mẫu hóa chất.",
        "opts": [
          "another",
          "other",
          "others",
          "the other"
        ],
        "optsVi": [
          "một ... khác (sai cụm)",
          "khác (cụm cố định other than)",
          "những người khác (sai cụm)",
          "người còn lại (sai cụm)"
        ],
        "ans": 1,
        "exp": "Cụm giới từ cố định 'other than' (= ngoại trừ, ngoài... ra). Do đó chọn 'other'."
      },
      {
        "q": "The HR portal allows mentors and newly hired engineers to exchange feedback with _____ directly.",
        "qVi": "Cổng nhân sự cho phép các cố vấn và kỹ sư mới tuyển trao đổi phản hồi trực tiếp với _____.",
        "opts": [
          "one another",
          "other",
          "another",
          "the others"
        ],
        "optsVi": [
          "lẫn nhau (ĐT tương hỗ)",
          "khác (tính từ thiếu N)",
          "một người khác (không hợp nghĩa)",
          "những người còn lại (sai ngữ cảnh)"
        ],
        "ans": 0,
        "exp": "Diễn tả hành động tương tác 'lẫn nhau' giữa các thành viên sau giới từ 'with' → chọn đại từ tương hỗ 'one another'."
      },
      {
        "q": "Because the software license expires soon, the IT team must either renew it or migrate to _____ platform.",
        "qVi": "Vì giấy phép phần mềm sắp hết hạn, đội CNTT phải gia hạn nó hoặc chuyển sang _____ nền tảng khác.",
        "opts": [
          "other",
          "others",
          "another",
          "the others"
        ],
        "optsVi": [
          "khác (other + N nhiều)",
          "những cái khác (không + N)",
          "một ... khác (another + N ít)",
          "những cái còn lại (không + N)"
        ],
        "ans": 2,
        "exp": "Sau chỗ trống là danh từ đếm được số ít 'platform' (chuyển sang một nền tảng khác) → chọn 'another'. Loại 'other' (không đi với N đếm được số ít thiếu mạo từ), 'others' và 'the others' (đại từ)."
      }
    ]
  },
  {
    "id": "tg_37",
    "order": 37,
    "level": 3,
    "unitTitle": "Chặng 3 • MĐQH rút gọn, Phân từ, Điều kiện & Từ nối (550–750)",
    "category": "Liên từ & Giới từ",
    "partTag": "Part 5–6",
    "title": "Cặp Giới từ & Liên từ dễ nhầm (during/while, until/by, between/among)",
    "speedTip": "Mẹo 5 giây: during + N ≠ while + S+V/V-ing; until = kéo dài liên tục ĐẾN lúc ≠ by = hoàn thành CHẬM NHẤT trước lúc; between = 2 đối tượng ≠ among = từ 3 đối tượng / tập thể!",
    "formula": "during + N  |  while + S+V / V-ing  |  for + số + thời gian  |  by (hạn chót) vs until (kéo dài)  |  between (2) vs among (3+)",
    "summary": "Các cặp từ tiếng Việt dịch na ná nhau ('trong khi', 'đến lúc', 'giữa') lại khác hẳn nhau về ngữ pháp và sắc thái hành động trong tiếng Anh. Đây là nhóm câu hỏi bẫy kinh điển ở Part 5 đòi hỏi phản xạ phân tách cực nhanh.",
    "theorySections": [
      {
        "heading": "1. Bộ ba chỉ thời gian diễn tiến: during / while / for",
        "bullets": [
          "during + Cụm danh từ chỉ sự kiện/giai đoạn (during the briefing, during peak season) — KHÔNG cộng S+V và KHÔNG cộng số lượng thời gian (sai: 'during three days').",
          "while + S + V (hoặc rút gọn while V-ing/V-ed): diễn tả hành động diễn ra song song (while waiting for approval).",
          "for + khoảng thời gian có số đếm/lượng từ (for two weeks, for several months)."
        ]
      },
      {
        "heading": "2. Phân biệt hạn chót 'by' với kéo dài 'until'",
        "bullets": [
          "by + mốc thời gian: dùng với hành động KẾT THÚC 1 LẦN trước hạn chót (submit, finish, arrive, pay, return, complete by Friday).",
          "until + mốc thời gian: dùng với trạng thái/hành động DUY TRÌ LIÊN TỤC cho tới mốc đó rồi dừng (remain open, stay, wait, continue, be available until 6 P.M.)."
        ]
      },
      {
        "heading": "3. 'between' vs 'among' & 'within' vs 'throughout'",
        "bullets": [
          "between: giữa 2 đối tượng (between March and May, between the buyer and the seller) hoặc mối quan hệ từng cặp rõ ràng.",
          "among: trong số từ 3 đối tượng trở lên hoặc trong nội bộ một nhóm/tập thể (popular among consumers, distributed among staff members).",
          "within + khoảng thời gian/khoảng cách (trong vòng: within 24 hours); throughout + giai đoạn/địa bàn (xuyên suốt: throughout the year / throughout Europe)."
        ]
      }
    ],
    "examples": [
      {
        "en": "All expense reports must be submitted to accounting <b>by</b> 5:00 P.M. this Thursday.",
        "vi": "Mọi báo cáo chi phí phải được nộp cho phòng kế toán chậm nhất là 5 giờ chiều thứ Năm này.",
        "note": "Động từ 'submit' là hành động hoàn tất trước hạn chót → chọn 'by' (không dùng 'until')."
      },
      {
        "en": "The exhibition booth will remain open <b>until</b> Sunday evening to accommodate weekend visitors.",
        "vi": "Gian hàng triển lãm sẽ tiếp tục mở cửa cho đến tối Chủ nhật để đón khách cuối tuần.",
        "note": "Cụm 'remain open' diễn tả trạng thái duy trì liên tục tới mốc dừng → chọn 'until'."
      },
      {
        "en": "The new wellness benefit has proven highly popular <b>among</b> employees across all seven branches.",
        "vi": "Phúc lợi chăm sóc sức khỏe mới đã chứng tỏ rất được ưa chuộng trong số nhân viên ở cả bảy chi nhánh.",
        "note": "Nhóm tập thể đông người ('employees across all seven branches') → chọn 'among'."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Please turn off mobile notifications during you are attending the client briefing.",
        "right": "Please turn off mobile notifications <b>while</b> you are attending the client briefing.",
        "exp": "Sau chỗ trống là mệnh đề S+V ('you are attending'), không thể dùng giới từ 'during'; phải dùng liên từ 'while'."
      },
      {
        "wrong": "Candidates must return the signed offer letter until May 20.",
        "right": "Candidates must return the signed offer letter <b>by</b> May 20.",
        "exp": "'Return the letter' là hành động nộp 1 lần trước hạn chót (deadline), không phải hành động kéo dài liên tục → phải dùng 'by'."
      }
    ],
    "quiz": [
      {
        "q": "Please refrain from entering the recording studio _____ the red warning light is illuminated.",
        "qVi": "Vui lòng không bước vào phòng thu âm _____ đèn cảnh báo màu đỏ đang bật sáng.",
        "opts": [
          "during",
          "within",
          "for",
          "while"
        ],
        "optsVi": [
          "trong suốt (Giới từ + N)",
          "trong vòng (Giới từ + N)",
          "trong khoảng (Giới từ + N)",
          "trong khi (Liên từ + S+V)"
        ],
        "ans": 3,
        "exp": "Sau chỗ trống là mệnh đề đầy đủ S+V ('the red warning light is illuminated') → bắt buộc chọn liên từ 'while'. Các phương án 'during', 'for', 'within' đều là giới từ chỉ đi với cụm danh từ."
      },
      {
        "q": "Contractors must complete all exterior painting _____ the end of next week so the store can reopen on schedule.",
        "qVi": "Các nhà thầu phải hoàn thành toàn bộ việc sơn ngoại thất _____ cuối tuần tới để cửa hàng có thể mở cửa trở lại đúng lịch.",
        "opts": [
          "until",
          "by",
          "during",
          "while"
        ],
        "optsVi": [
          "cho đến tận (kéo dài liên tục)",
          "trước hạn chót (by + mốc TG)",
          "trong suốt (Giới từ + sự kiện)",
          "trong khi (Liên từ + S+V)"
        ],
        "ans": 1,
        "exp": "Động từ 'complete' diễn tả hạn chót phải xong trước thời điểm cuối tuần sau → chọn 'by'. Loại 'until' (dùng cho hành động kéo dài liên tục), 'during' (trong suốt), 'while' (liên từ)."
      },
      {
        "q": "The customer service hotline will stay operational _____ midnight to assist travelers affected by the storm.",
        "qVi": "Đường dây nóng chăm sóc khách hàng sẽ duy trì hoạt động _____ nửa đêm để hỗ trợ du khách bị ảnh hưởng bởi cơn bão.",
        "opts": [
          "by",
          "within",
          "until",
          "during"
        ],
        "optsVi": [
          "trước hạn (chỉ mốc hoàn tất)",
          "trong vòng (chỉ phạm vi TG)",
          "cho đến tận (until + mốc dừng)",
          "trong suốt (Giới từ + sự kiện)"
        ],
        "ans": 2,
        "exp": "'Stay operational' (duy trì hoạt động liên tục cho đến nửa đêm rồi mới dừng) → chọn 'until'. Loại 'by' (hạn chót hoàn thành), 'within' (+ khoảng thời gian), 'during' (+ sự kiện)."
      },
      {
        "q": "The bonus pool will be divided equally _____ all twelve members of the product engineering squad.",
        "qVi": "Quỹ tiền thưởng sẽ được chia đều _____ toàn bộ mười hai thành viên của đội ngũ kỹ thuật sản phẩm.",
        "opts": [
          "among",
          "between",
          "within",
          "during"
        ],
        "optsVi": [
          "giữa (từ 3 đối tượng trở lên)",
          "giữa (chỉ 2 đối tượng)",
          "trong phạm vi (Giới từ)",
          "trong suốt (Giới từ thời gian)"
        ],
        "ans": 0,
        "exp": "Chia thưởng cho một tập thể 12 thành viên (từ 3 đối tượng trở lên) → chọn 'among'. Loại 'between' (2 đối tượng), 'within' (trong phạm vi), 'during' (thời gian)."
      },
      {
        "q": "The pharmacy experienced a sharp rise in flu vaccine appointments _____ the final two weeks of October.",
        "qVi": "Hiệu thuốc ghi nhận sự gia tăng mạnh các lịch hẹn tiêm vắc-xin cúm _____ hai tuần cuối tháng Mười.",
        "opts": [
          "while",
          "during",
          "for",
          "until"
        ],
        "optsVi": [
          "trong khi (Liên từ + S+V)",
          "trong suốt (Giới từ + cụm N xác định)",
          "trong khoảng (đi với con số không the)",
          "cho đến tận (mốc dừng)"
        ],
        "ans": 1,
        "exp": "Sau chỗ trống là cụm danh từ xác định một giai đoạn cụ thể ('the final two weeks of October') → chọn 'during'. Loại 'while' (+ S+V), 'for' (không đi với 'the final... of October' chỉ mốc cụ thể trong bối cảnh sự kiện tăng đột biến), 'until' (sai nghĩa)."
      },
      {
        "q": "Any damaged merchandise returned _____ thirty days of purchase is eligible for a full store credit.",
        "qVi": "Mọi hàng hóa hư hỏng được trả lại _____ ba mươi ngày kể từ ngày mua đều đủ điều kiện nhận hoàn tiền đầy đủ bằng phiếu mua hàng.",
        "opts": [
          "throughout",
          "until",
          "among",
          "within"
        ],
        "optsVi": [
          "xuyên suốt (Giới từ)",
          "cho đến khi (mốc dừng)",
          "trong số (Giới từ)",
          "trong vòng (within + khoảng TG)"
        ],
        "ans": 3,
        "exp": "Diễn tả giới hạn thời gian 'trong vòng 30 ngày kể từ ngày mua' → chọn 'within'. Loại 'throughout' (xuyên suốt), 'until' (+ mốc), 'among' (giữa nhóm)."
      }
    ]
  },
  {
    "id": "tg_38",
    "order": 38,
    "level": 3,
    "unitTitle": "Chặng 3 • MĐQH rút gọn, Phân từ, Điều kiện & Từ nối (550–750)",
    "category": "Liên từ & Giới từ",
    "partTag": "Part 5–6",
    "title": "Giới từ phức ETS (in accordance with / prior to / regardless of / on behalf of)",
    "speedTip": "Mẹo 5 giây: Tất cả Giới từ phức đều kết thúc bằng giới từ (with/to/of) nên SAU CHỖ TRỐNG là Cụm danh từ hoặc V-ing — đặc biệt chú ý bẫy 'prior to + V-ing' và 'in addition to + N'!",
    "formula": "in accordance with / prior to / regardless of / on behalf of / in addition to / subject to / pursuant to + N / V-ing",
    "summary": "Giới từ phức (Compound Prepositions) là đặc sản nhận diện văn phong trang trọng của TOEIC Business English (hợp đồng, thông báo nhân sự, hướng dẫn an toàn). Học thuộc 10 cụm cốt lõi giúp bạn xử lý gọn gàng cả câu ngữ pháp lẫn câu từ vựng Part 5–6.",
    "theorySections": [
      {
        "heading": "1. Nhóm Quy định & Thời gian: in accordance with / prior to / subject to",
        "bullets": [
          "in accordance with / in compliance with / pursuant to + N: tuân thủ theo (luật định, hướng dẫn, tiêu chuẩn an toàn).",
          "prior to + N / V-ing: trước khi (= before). Bẫy ETS kinh điển: 'to' ở đây là giới từ nên đi với V-ing (prior to signing the lease), KHÔNG đi với V-bare!",
          "subject to + N: chịu sự điều chỉnh của / tùy thuộc vào (subject to approval / availability)."
        ]
      },
      {
        "heading": "2. Nhóm Đại diện, Bất kể & Bổ sung: on behalf of / regardless of / in addition to",
        "bullets": [
          "on behalf of + N: thay mặt cho ai/tổ chức nào (thường gặp trong email cảm ơn, lễ trao giải).",
          "regardless of + N / whether-clause: bất kể, không phân biệt (regardless of seniority / weather conditions).",
          "in addition to + N / V-ing (ngoài... ra) ≠ in addition, S + V (trạng từ nối đứng độc lập)."
        ]
      },
      {
        "heading": "3. Nhóm Chủ đề & Nguyên nhân: regarding / in light of / owing to",
        "bullets": [
          "with regard to / regarding / concerning + N: liên quan đến, về vấn đề.",
          "in light of + N: xét đến, căn cứ vào (tình hình/dữ liệu mới).",
          "owing to / due to / as a result of + N: do, bởi vì; contrary to + N: trái ngược với."
        ]
      }
    ],
    "examples": [
      {
        "en": "All medical devices are tested <b>in accordance with</b> international quality standards before shipment.",
        "vi": "Mọi thiết bị y tế đều được kiểm định tuân thủ theo các tiêu chuẩn chất lượng quốc tế trước khi xuất xưởng.",
        "note": "'In accordance with + N' đi cặp kinh điển với standards, regulations, guidelines, policies."
      },
      {
        "en": "<b>Prior to</b> finalizing the merger, both corporations conducted thorough financial audits.",
        "vi": "Trước khi hoàn tất thương vụ sáp nhập, cả hai tập đoàn đều tiến hành kiểm toán tài chính kỹ lưỡng.",
        "note": "Sau 'Prior to' là danh động từ 'finalizing' (KHÔNG phải 'finalize')."
      },
      {
        "en": "<b>On behalf of</b> the entire board of directors, I would like to thank Ms. Okafor for twenty years of service.",
        "vi": "Thay mặt toàn thể hội đồng quản trị, tôi xin gửi lời cảm ơn bà Okafor vì hai mươi năm cống hiến.",
        "note": "'On behalf of' dùng khi người nói đại diện cho một tập thể/cá nhân."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Passengers must check in online prior to board the shuttle bus.",
        "right": "Passengers must check in online <b>prior to boarding</b> the shuttle bus.",
        "exp": "'to' trong 'prior to' là giới từ, không phải dấu hiệu to-V; do đó phải cộng V-ing ('boarding')."
      },
      {
        "wrong": "In addition the base salary, sales representatives earn quarterly commissions.",
        "right": "<b>In addition to</b> the base salary, sales representatives earn quarterly commissions.",
        "exp": "Khi có cụm danh từ đi liền sau ('the base salary') phải dùng đủ cụm giới từ 'In addition to' (không lược 'to')."
      }
    ],
    "quiz": [
      {
        "q": "Every employee must wear a protective badge inside the plant _____ company security regulations.",
        "qVi": "Mọi nhân viên phải đeo thẻ bảo vệ bên trong nhà máy _____ các quy định an ninh của công ty.",
        "opts": [
          "in accordance with",
          "on behalf of",
          "regardless of",
          "in addition to"
        ],
        "optsVi": [
          "tuân theo / phù hợp với (Giới từ phức)",
          "thay mặt cho (Giới từ phức)",
          "bất kể (Giới từ phức)",
          "ngoài ra / thêm vào (Giới từ phức)"
        ],
        "ans": 0,
        "exp": "Đi với 'company security regulations' (quy định an ninh công ty) cần nghĩa 'tuân thủ theo' → chọn 'in accordance with'. Loại 'on behalf of' (thay mặt), 'regardless of' (bất kể), 'in addition to' (ngoài ra)."
      },
      {
        "q": "All guests are kindly requested to present a valid photo ID _____ entering the research wing.",
        "qVi": "Tất cả khách mời vui lòng xuất trình giấy tờ tùy thân có ảnh hợp lệ _____ bước vào khu nghiên cứu.",
        "opts": [
          "in spite of",
          "because of",
          "prior to",
          "owing to"
        ],
        "optsVi": [
          "mặc dù (Giới từ nhượng bộ)",
          "bởi vì (Giới từ nguyên nhân)",
          "trước khi (prior to + V-ing)",
          "do bởi (Giới từ nguyên nhân)"
        ],
        "ans": 2,
        "exp": "Hành động xuất trình giấy tờ diễn ra TRƯỚC KHI vào khu nghiên cứu + sau chỗ trống là V-ing ('entering') → chọn 'prior to'."
      },
      {
        "q": "The annual leadership seminar is open to all staff members _____ their department or job title.",
        "qVi": "Hội thảo lãnh đạo thường niên mở cửa cho tất cả nhân viên _____ phòng ban hay chức danh công việc của họ.",
        "opts": [
          "pursuant to",
          "regardless of",
          "on behalf of",
          "as a result of"
        ],
        "optsVi": [
          "chiếu theo (Giới từ pháp lý)",
          "bất kể (Giới từ phức)",
          "thay mặt cho (Giới từ phức)",
          "do kết quả của (Giới từ phức)"
        ],
        "ans": 1,
        "exp": "Nghĩa câu: hội thảo mở cho toàn bộ nhân viên 'bất kể phòng ban hay chức danh' → chọn 'regardless of'."
      },
      {
        "q": "_____ the recent drop in shipping costs, the board voted to lower retail prices on twelve flagship models.",
        "qVi": "_____ mức giảm chi phí vận chuyển gần đây, hội đồng quản trị đã biểu quyết hạ giá bán lẻ cho mười hai dòng sản phẩm chủ lực.",
        "opts": [
          "Prior to",
          "Contrary to",
          "On behalf of",
          "In light of"
        ],
        "optsVi": [
          "Trước khi (Giới từ thời gian)",
          "Trái ngược với (Giới từ đối lập)",
          "Thay mặt cho (Giới từ đại diện)",
          "Xét đến / Căn cứ vào (Giới từ phức)"
        ],
        "ans": 3,
        "exp": "'Xét đến / Căn cứ vào sự sụt giảm chi phí vận chuyển gần đây', hội đồng quyết định giảm giá bán lẻ → chọn 'In light of'. Loại 'Contrary to' (trái ngược), 'On behalf of' (thay mặt), 'Prior to' (trước khi)."
      },
      {
        "q": "_____ expanding our warehouse capacity, the capital grant will fund three automated sorting lines.",
        "qVi": "_____ việc mở rộng sức chứa kho bãi, khoản tài trợ vốn sẽ cấp kinh phí cho ba dây chuyền phân loại tự động.",
        "opts": [
          "In addition",
          "Furthermore",
          "In addition to",
          "Moreover"
        ],
        "optsVi": [
          "Ngoài ra (Trạng từ nối, cần dấu phẩy)",
          "Hơn nữa (Trạng từ nối + S+V)",
          "Bên cạnh / Ngoài (Giới từ + V-ing)",
          "Hơn thế nữa (Trạng từ nối + S+V)"
        ],
        "ans": 2,
        "exp": "Sau chỗ trống là cụm V-ing ('expanding our warehouse capacity') nên bắt buộc chọn cụm giới từ 'In addition to'. Ba đáp án còn lại đều là trạng từ nối (phải có dấu phẩy và mệnh đề S+V)."
      },
      {
        "q": "All promotional room rates advertised on our website are _____ availability during holiday weekends.",
        "qVi": "Tất cả mức giá phòng khuyến mãi quảng cáo trên trang web của chúng tôi đều _____ tình trạng phòng trống vào các dịp cuối tuần lễ.",
        "opts": [
          "subject to",
          "regardless of",
          "in compliance with",
          "on behalf of"
        ],
        "optsVi": [
          "tùy thuộc vào (subject to + N)",
          "bất kể (Giới từ phức)",
          "tuân thủ theo (Giới từ phức)",
          "thay mặt cho (Giới từ phức)"
        ],
        "ans": 0,
        "exp": "Cụm thương mại cố định 'be subject to availability' (tùy thuộc vào tình trạng phòng còn trống). Do đó chọn 'subject to'."
      }
    ]
  },
  {
    "id": "tg_39",
    "order": 39,
    "level": 3,
    "unitTitle": "Chặng 3 • MĐQH rút gọn, Phân từ, Điều kiện & Từ nối (550–750)",
    "category": "Thì & Bị động",
    "partTag": "Part 5–6",
    "title": "Phối hợp Thì & Tương lai hoàn thành (by + mốc tương lai)",
    "speedTip": "Mẹo 5 giây: Thấy 'By + mốc tương lai' hoặc 'By the time + S + HTĐ' → chốt ngay Tương lai hoàn thành (will have V3)! Thấy 'when/once/as soon as/before/until' chỉ tương lai → CẤM chọn 'will', chọn HTĐ!",
    "formula": "By + mốc TL / By the time + HTĐ, S + will have + V3/ed  |  By the time + QKĐ, S + had + V3/ed  |  When/Once/Before + HTĐ, S + will + V",
    "summary": "Ở mức 600–750, TOEIC không chỉ hỏi từng thì đơn lẻ mà kiểm tra sự phối hợp thì giữa hai mệnh đề trong cùng một câu. Trọng tâm lớn nhất là Tương lai hoàn thành (Future Perfect) và quy tắc cấm dùng 'will' trong mệnh đề trạng ngữ chỉ thời gian.",
    "theorySections": [
      {
        "heading": "1. Tương lai hoàn thành (will have + V3/ed) — Dấu hiệu vàng 'By'",
        "bullets": [
          "Diễn tả hành động sẽ HOÀN TẤT TRƯỚC một mốc thời gian trong tương lai.",
          "Dấu hiệu nhận diện gần như 100%: by next month, by the end of this fiscal year, by 2028, by the time + S + V(HTĐ).",
          "Thể bị động: will have been + V3/ed (By Friday, all workstations will have been upgraded)."
        ]
      },
      {
        "heading": "2. Quy tắc CẤM 'will' trong Mệnh đề Thời gian tương lai",
        "bullets": [
          "Sau when, once, as soon as, before, after, until, by the time: dù nghĩa ở tương lai, động từ PHẢI chia Hiện tại đơn (hoặc Hiện tại hoàn thành để nhấn mạnh hoàn tất trước).",
          "Ví dụ đúng: Once the inspector approves (KHÔNG dùng will approve) the blueprint, construction will begin."
        ]
      },
      {
        "heading": "3. Phối hợp Quá khứ (By the time + QKĐ ↔ QKHT) & Since",
        "bullets": [
          "By the time + S + QKĐ, S + had + V3/ed: một việc đã xong trước mốc quá khứ (By the time the courier arrived, the office had closed).",
          "Since + mốc QK / S + QKĐ, S + have/has + V3/ed: kéo dài từ quá khứ đến hiện tại (Ever since the firm relocated, sales have doubled)."
        ]
      }
    ],
    "examples": [
      {
        "en": "By the end of this fiscal quarter, the sales division <b>will have exceeded</b> its annual revenue target.",
        "vi": "Tính đến cuối quý tài chính này, bộ phận kinh doanh sẽ đã vượt mục tiêu doanh thu cả năm.",
        "note": "Cụm 'By the end of this fiscal quarter' (mốc tương lai) → Tương lai hoàn thành 'will have exceeded'."
      },
      {
        "en": "As soon as the customs office <b>clears</b> the cargo, our carrier will deliver it to your warehouse.",
        "vi": "Ngay khi cơ quan hải quan thông quan lô hàng, đơn vị vận tải của chúng tôi sẽ giao hàng tới kho của bạn.",
        "note": "Mệnh đề chính chia 'will deliver', nhưng trong mệnh đề thời gian 'As soon as' bắt buộc chia hiện tại đơn 'clears'."
      },
      {
        "en": "Since Mr. Ito <b>became</b> chief financial officer three years ago, operating margins have improved steadily.",
        "vi": "Kể từ khi ông Ito trở thành giám đốc tài chính ba năm trước, biên lợi nhuận hoạt động đã cải thiện đều đặn.",
        "note": "Cấu trúc 'Since + QKĐ, HTHT': sau 'Since' chia quá khứ đơn 'became', mệnh đề chính chia 'have improved'."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Before the keynote speaker will arrive, please test all wireless microphones.",
        "right": "Before the keynote speaker <b>arrives</b>, please test all wireless microphones.",
        "exp": "Tuyệt đối không chia thì tương lai 'will' trong mệnh đề thời gian bắt đầu bằng 'before/when/once/as soon as'."
      },
      {
        "wrong": "By next June, Dr. Patel worked at our research institute for exactly twenty years.",
        "right": "By next June, Dr. Patel <b>will have worked</b> at our research institute for exactly twenty years.",
        "exp": "'By next June' là mốc thời gian tương lai kết hợp 'for twenty years' → phải dùng Tương lai hoàn thành 'will have worked'."
      }
    ],
    "quiz": [
      {
        "q": "By the time the trade expo opens in November, the design studio _____ all promotional displays.",
        "qVi": "Tính đến thời điểm hội chợ thương mại khai mạc vào tháng Mười Một, xưởng thiết kế _____ tất cả các gian trưng bày quảng bá.",
        "opts": [
          "completes",
          "will have completed",
          "completed",
          "has completed"
        ],
        "optsVi": [
          "hoàn thành (HTĐ)",
          "sẽ đã hoàn thành (TLHT)",
          "đã hoàn thành (QKĐ)",
          "đã hoàn thành (HTHT)"
        ],
        "ans": 1,
        "exp": "Cấu trúc 'By the time + S + HTĐ (opens in November)' báo hiệu hành động sẽ hoàn tất trước một mốc tương lai → chọn Tương lai hoàn thành 'will have completed'."
      },
      {
        "q": "Once the pharmacy _____ your doctor's digital prescription, you will receive an automated text alert.",
        "qVi": "Ngay khi hiệu thuốc _____ đơn thuốc điện tử của bác sĩ, bạn sẽ nhận được tin nhắn thông báo tự động.",
        "opts": [
          "will verify",
          "had verified",
          "verified",
          "verifies"
        ],
        "optsVi": [
          "sẽ xác minh (TLĐ — cấm sau Once)",
          "đã xác minh (QKHT)",
          "đã xác minh (QKĐ)",
          "xác minh (HTĐ sau Once)"
        ],
        "ans": 3,
        "exp": "Trong mệnh đề trạng ngữ chỉ thời gian bắt đầu bằng 'Once' đi với mệnh đề chính tương lai ('will receive'), không dùng 'will' mà phải chia hiện tại đơn → chọn 'verifies'."
      },
      {
        "q": "By the time the emergency repair crew reached the substation, the backup battery _____ power to the building.",
        "qVi": "Vào lúc đội sửa chữa khẩn cấp đến trạm biến áp, ắc-quy dự phòng _____ điện cho tòa nhà.",
        "opts": [
          "had already restored",
          "will restore",
          "restores",
          "has restored"
        ],
        "optsVi": [
          "đã khôi phục xong trước đó (QKHT)",
          "sẽ khôi phục (TLĐ)",
          "khôi phục (HTĐ)",
          "đã khôi phục (HTHT)"
        ],
        "ans": 0,
        "exp": "Vế 'By the time' chia quá khứ đơn ('reached') → hành động xảy ra và hoàn tất TRƯỚC mốc quá khứ đó phải chia Quá khứ hoàn thành → chọn 'had already restored'."
      },
      {
        "q": "Ever since Horizon Air _____ its nonstop route to Zurich last spring, business-class bookings have risen by 25 percent.",
        "qVi": "Kể từ khi Horizon Air _____ đường bay thẳng tới Zurich vào mùa xuân năm ngoái, lượng đặt vé hạng thương gia đã tăng 25 phần trăm.",
        "opts": [
          "launches",
          "has launched",
          "launched",
          "will launch"
        ],
        "optsVi": [
          "khai trương (HTĐ)",
          "đã khai trương (HTHT)",
          "đã khai trương (QKĐ sau since)",
          "sẽ khai trương (TLĐ)"
        ],
        "ans": 2,
        "exp": "Mệnh đề chính đã chia Hiện tại hoàn thành ('have risen') và có dấu hiệu 'last spring' sau 'Ever since' → mệnh đề sau 'since' bắt buộc chia Quá khứ đơn 'launched'."
      },
      {
        "q": "By the end of next year, more than 400 charging stations _____ along the coastal highway.",
        "qVi": "Tính đến cuối năm sau, hơn 400 trạm sạc _____ dọc theo tuyến cao tốc ven biển.",
        "opts": [
          "will install",
          "were installed",
          "have been installed",
          "will have been installed"
        ],
        "optsVi": [
          "sẽ lắp đặt (TLĐ chủ động)",
          "đã được lắp đặt (QKĐ bị động)",
          "đã được lắp đặt (HTHT bị động)",
          "sẽ đã được lắp đặt (TLHT bị động)"
        ],
        "ans": 3,
        "exp": "'By the end of next year' (mốc tương lai) + chủ ngữ '400 charging stations' ở thể bị động (được lắp đặt) → chọn Tương lai hoàn thành bị động 'will have been installed'."
      },
      {
        "q": "Please do not distribute the preliminary draft until the legal counsel _____ the confidentiality clause.",
        "qVi": "Vui lòng không phát hành bản thảo sơ bộ cho đến khi cố vấn pháp lý _____ điều khoản bảo mật.",
        "opts": [
          "will approve",
          "approves",
          "approved",
          "had approved"
        ],
        "optsVi": [
          "sẽ phê duyệt (TLĐ — cấm sau until)",
          "phê duyệt (HTĐ sau until)",
          "đã phê duyệt (QKĐ)",
          "đã phê duyệt (QKHT)"
        ],
        "ans": 1,
        "exp": "Mệnh đề thời gian sau 'until' mang nghĩa tương lai (đi với câu mệnh lệnh hiện tại 'Please do not distribute') → chia hiện tại đơn 'approves', tuyệt đối không dùng 'will approve'."
      }
    ]
  },
  {
    "id": "tg_40",
    "order": 40,
    "level": 3,
    "unitTitle": "Chặng 3 • MĐQH rút gọn, Phân từ, Điều kiện & Từ nối (550–750)",
    "category": "Kỹ thuật Part 6",
    "partTag": "Part 5–6",
    "title": "Mạch liên kết & Kỹ thuật điền câu hoàn chỉnh Part 6",
    "speedTip": "Mẹo 5 giây: Khi gặp câu điền CẢ CÂU trong Part 6, khóa chặt 3 dấu neo giữa câu TRƯỚC và câu SAU chỗ trống: (1) Từ chỉ định this/these/such/it/they, (2) Mạch nguyên nhân–giải pháp, (3) Thì động từ nhất quán!",
    "formula": "Câu trước (Giới thiệu N / Vấn đề) → [Câu cần điền: this/these + giải thích/hệ quả] → Câu sau (Bước tiếp theo / Chi tiết khớp đại từ)",
    "summary": "Part 6 gồm 4 đoạn văn (16 câu), trong đó có 4 câu chọn cả câu hoàn chỉnh (Sentence Insertion) quyết định việc bứt phá qua mốc 700+. Thay vì đọc lan man, áp dụng kỹ thuật 3 dấu neo liên kết giúp bạn chọn đúng nhanh và chắc chắn.",
    "theorySections": [
      {
        "heading": "1. Dấu neo #1: Đại từ thay thế & Từ chỉ định (Reference Anchors)",
        "bullets": [
          "Chú ý các từ 'this/these/that/such + N', 'it/they/them', 'the + N' ở câu cần điền HOẶC ở câu đứng ngay sau chỗ trống.",
          "Ví dụ: Nếu câu ngay sau chỗ trống viết 'This upgrade will reduce wait times...', thì câu cần điền chắc chắn phải nhắc đến một sự nâng cấp (upgrade/new system/renovation)!"
        ]
      },
      {
        "heading": "2. Dấu neo #2: Cấu trúc chuẩn của Email / Thông báo thương mại",
        "bullets": [
          "Đầu đoạn: Nêu mục đích thông báo / giới thiệu sự kiện hoặc vấn đề phát sinh.",
          "Giữa đoạn: Giải thích nguyên nhân → Đưa ra hướng xử lý / phương án thay thế / lời xin lỗi.",
          "Cuối đoạn: Kêu gọi hành động (Call to action: liên hệ, đăng ký, phản hồi trước hạn chót) hoặc lời cảm ơn."
        ]
      },
      {
        "heading": "3. Dấu neo #3: Nhất quán Thì & Loại đáp án lạc đề",
        "bullets": [
          "Nếu đoạn văn đang kể sự kiện sắp diễn ra tuần tới (tương lai), loại ngay câu có mốc quá khứ mâu thuẫn ('Last year's event was canceled').",
          "Đáp án đúng luôn đóng vai trò 'cầu nối' ăn khớp với CẢ câu đứng trước LẪN câu đứng sau, không chỉ hợp với 1 phía."
        ]
      }
    ],
    "examples": [
      {
        "en": "The west parking garage will be repaved from June 3 to June 5. <b>During this period, employees may park free of charge at the Pine Street lot.</b> Shuttle vans will run between that lot and headquarters every ten minutes.",
        "vi": "Bãi đỗ xe phía tây sẽ được trải nhựa lại từ ngày 3 đến ngày 5 tháng 6. Trong thời gian này, nhân viên có thể đỗ xe miễn phí tại bãi phố Pine. Xe trung chuyển sẽ chạy giữa bãi đó và trụ sở mỗi mười phút.",
        "note": "'During this period' nối khớp với 'June 3 to June 5' ở câu trước, còn 'the Pine Street lot' làm tiền ngữ cho 'that lot' ở câu sau!"
      },
      {
        "en": "Thank you for subscribing to FinTrack Weekly. <b>Your first digital issue will arrive in your inbox this Friday morning.</b> You can update your delivery preferences anytime in your account dashboard.",
        "vi": "Cảm ơn bạn đã đăng ký FinTrack Weekly. Số báo kỹ thuật số đầu tiên sẽ gửi tới hộp thư của bạn vào sáng thứ Sáu này. Bạn có thể cập nhật tùy chọn nhận báo bất cứ lúc nào trong trang tài khoản.",
        "note": "Mạch logic chuẩn email xác nhận đăng ký: Cảm ơn đăng ký → Thông báo thời điểm nhận số đầu → Hướng dẫn tùy chỉnh giao nhận."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Chỉ đọc câu đứng TRƯỚC chỗ trống rồi chọn ngay câu nghe có vẻ hợp lý mà bỏ qua câu đứng SAU.",
        "right": "Luôn đọc cả <b>câu liền trước VÀ câu liền sau</b> để kiểm tra xem từ 'this/that/they' ở câu sau có bị hụt tiền ngữ không.",
        "exp": "ETS thường đặt bẫy có tới 2 phương án hợp với câu trước, nhưng chỉ 1 phương án tạo cầu nối chính xác cho câu sau."
      }
    ],
    "quiz": [
      {
        "q": "[Email nội bộ] Our cafeteria kitchen is undergoing electrical repairs this Wednesday morning. _____. Regular hot lunch service will resume at 12:30 P.M.",
        "qVi": "[Email nội bộ] Bếp ăn căng-tin của chúng ta đang được sửa chữa hệ thống điện vào sáng thứ Tư này. _____. Dịch vụ cơm trưa nóng thông thường sẽ hoạt động lại lúc 12:30 trưa.",
        "opts": [
          "Please submit your annual cafeteria satisfaction survey by Friday.",
          "The head chef won a regional culinary award three years ago.",
          "As a result, only cold beverages and prepackaged snacks will be available until noon.",
          "All electrical invoices were already approved by the accounting director."
        ],
        "optsVi": [
          "Vui lòng nộp khảo sát hài lòng căng-tin trước thứ Sáu. (Lệch chủ đề)",
          "Bếp trưởng đã giành giải thưởng ẩm thực khu vực ba năm trước. (Lệch mạch)",
          "Do đó, chỉ có đồ uống lạnh và đồ ăn nhẹ đóng gói sẵn phục vụ đến trưa. (Đúng mạch)",
          "Tất cả hóa đơn điện đã được giám đốc kế toán phê duyệt. (Lệch chủ đề)"
        ],
        "ans": 2,
        "exp": "Câu trước nêu sự cố sửa điện sáng thứ Tư, câu sau nói bữa trưa nóng trở lại lúc 12:30 → cầu nối duy nhất khớp mạch nguyên nhân–tạm thời là câu 'As a result, only cold beverages and prepackaged snacks will be available until noon.' (Do đó, chỉ có đồ uống lạnh và đồ ăn nhẹ đóng gói sẵn phục vụ đến trưa). Ba câu còn lại đều lạc mạch chủ đề hoặc mốc thời gian."
      },
      {
        "q": "[Thông báo khách hàng] We are pleased to introduce our new mobile check-in feature for all hotel guests. _____. Simply tap the link in your confirmation email twenty-four hours before arrival.",
        "qVi": "[Thông báo khách hàng] Chúng tôi hân hạnh giới thiệu tính năng làm thủ tục nhận phòng di động mới cho mọi khách lưu trú. _____. Chỉ cần nhấn vào đường dẫn trong email xác nhận 24 giờ trước khi đến.",
        "opts": [
          "This convenient option allows you to bypass the front-desk queue completely.",
          "Parking rates at the downtown garage have recently increased.",
          "Guests who checked out yesterday should keep their paper receipts.",
          "Our rooftop restaurant will remain closed for a private banquet."
        ],
        "optsVi": [
          "Tùy chọn tiện lợi này giúp bạn bỏ qua hoàn toàn hàng chờ quầy lễ tân. (Đúng mạch)",
          "Phí gửi xe tại nhà xe trung tâm gần đây đã tăng lên. (Lệch chủ đề)",
          "Khách đã trả phòng hôm qua nên giữ lại hóa đơn giấy. (Sai thì & đối tượng)",
          "Nhà hàng sân thượng của chúng tôi sẽ đóng cửa cho tiệc riêng. (Lệch chủ đề)"
        ],
        "ans": 0,
        "exp": "'This convenient option' nối trực tiếp với 'our new mobile check-in feature' ở câu trước, và giới thiệu lợi ích ngay trước câu hướng dẫn thao tác 'Simply tap the link...'. Các đáp án khác chuyển sang chủ đề không liên quan (đỗ xe, trả phòng hôm qua, nhà hàng)."
      },
      {
        "q": "[Thư mời hội thảo] Registration for the Autumn Supply-Chain Forum is filling up rapidly. _____. After that deadline, standard walk-in pricing will apply to all attendees.",
        "qVi": "[Thư mời hội thảo] Lượt đăng ký Diễn đàn Chuỗi cung ứng Mùa thu đang kín chỗ nhanh chóng. _____. Sau hạn chót đó, mức giá mua vé trực tiếp tiêu chuẩn sẽ áp dụng cho mọi người tham dự.",
        "opts": [
          "Last autumn's forum attracted speakers from fourteen countries.",
          "Refreshments will be served in the atrium following the closing panel.",
          "The keynote presentation will focus on maritime freight regulations.",
          "To secure the reduced early-bird rate, please complete your enrollment by September 15."
        ],
        "optsVi": [
          "Diễn đàn mùa thu năm ngoái thu hút diễn giả từ mười bốn quốc gia. (Thiếu mốc deadline)",
          "Đồ ăn nhẹ sẽ được phục vụ tại sảnh sau phiên thảo luận bế mạc. (Lệch mạch)",
          "Bài thuyết trình chính sẽ tập trung vào quy định vận tải biển. (Thiếu mốc deadline)",
          "Để hưởng mức giá ưu đãi đăng ký sớm, vui lòng hoàn tất ghi danh trước ngày 15/9. (Khớp 'that deadline')"
        ],
        "ans": 3,
        "exp": "Câu liền sau có neo chỉ định cực mạnh 'After that deadline' và 'standard walk-in pricing' → câu cần điền BẮT BUỘC phải nêu một mốc hạn chót (September 15) và mức giá ưu đãi (early-bird rate) → chọn câu 'To secure the reduced early-bird rate, please complete your enrollment by September 15.'"
      },
      {
        "q": "[Phản hồi đơn hàng] We sincerely apologize that two glass vases in your recent order arrived damaged. _____. You do not need to return the broken items.",
        "qVi": "[Phản hồi đơn hàng] Chúng tôi chân thành xin lỗi vì hai bình thủy tinh trong đơn hàng gần đây của bạn bị hư hỏng khi giao tới. _____. Bạn không cần gửi trả lại các sản phẩm bị vỡ.",
        "opts": [
          "Glassware should always be washed gently with warm water.",
          "Replacement units have already been dispatched via express courier at no additional charge.",
          "Our seasonal home-decor catalog will be published next spring.",
          "The original payment method must be verified before placing a new order."
        ],
        "optsVi": [
          "Đồ thủy tinh nên luôn được rửa nhẹ nhàng bằng nước ấm. (Lệch mục đích)",
          "Sản phẩm thay thế đã được gửi chuyển phát nhanh mà không tính thêm phí. (Đúng giải pháp)",
          "Danh mục trang trí nhà cửa theo mùa sẽ ra mắt vào mùa xuân tới. (Lệch chủ đề)",
          "Phương thức thanh toán gốc cần được xác minh trước khi đặt đơn mới. (Sai ngữ cảnh)"
        ],
        "ans": 1,
        "exp": "Mạch thư xin lỗi khách hàng: Xin lỗi hàng vỡ → Đưa ngay giải pháp gửi hàng thay thế miễn phí → Chốt thêm 'không cần gửi trả hàng vỡ'. Ba phương án còn lại lệch hẳn mạch giải quyết khiếu nại."
      },
      {
        "q": "[Thông báo nhân sự] Starting next Monday, all staff must scan their ID cards when entering the printing room. _____. Anyone who has misplaced their badge should visit the security desk today.",
        "qVi": "[Thông báo nhân sự] Bắt đầu từ thứ Hai tới, toàn bộ nhân viên phải quét thẻ định danh khi vào phòng in. _____. Bất kỳ ai làm thất lạc thẻ nên ghé bàn an ninh ngay hôm nay.",
        "opts": [
          "The new policy helps management track paper usage and reduce unnecessary waste.",
          "Color laser printers typically consume more toner than monochrome models.",
          "The security desk was relocated to the lobby two years ago.",
          "All department heads attended a budgeting workshop last Tuesday."
        ],
        "optsVi": [
          "Chính sách mới giúp ban quản lý theo dõi lượng giấy dùng và giảm lãng phí. (Khớp mạch)",
          "Máy in laser màu thường tiêu tốn nhiều mực hơn dòng đơn sắc. (Lệch mục đích)",
          "Bàn an ninh đã được dời ra sảnh chính cách đây hai năm. (Lệch mạch)",
          "Tất cả trưởng phòng đã dự hội thảo lập ngân sách vào thứ Ba tuần trước. (Lệch chủ đề)"
        ],
        "ans": 0,
        "exp": "'The new policy' liên kết chặt chẽ với quy định mới vừa nêu ở câu trước (quét thẻ khi vào phòng in) và giải thích mục đích trước khi nhắc người mất thẻ đi làm lại. Ba lựa chọn kia không kết nối mạch thông báo quy định mới."
      },
      {
        "q": "[Bản tin nội bộ] The R&D division successfully tested its prototype solar charger under extreme temperatures last week. _____, the manufacturing team is preparing the production line for a summer launch.",
        "qVi": "[Bản tin nội bộ] Bộ phận R&D đã thử nghiệm thành công bộ sạc năng lượng mặt trời nguyên mẫu dưới nhiệt độ khắc nghiệt tuần trước. _____, đội sản xuất đang chuẩn bị dây chuyền cho đợt ra mắt mùa hè.",
        "opts": [
          "Nevertheless",
          "On the contrary",
          "Encouraged by these results",
          "Despite the malfunction"
        ],
        "optsVi": [
          "Tuy nhiên (Trạng từ đối lập)",
          "Ngược lại (Cụm đối lập)",
          "Được khích lệ bởi kết quả này (Cụm phân từ cùng chiều)",
          "Mặc dù có sự cố hỏng hóc (Sai thông tin)"
        ],
        "ans": 2,
        "exp": "Câu trước báo tin tích cực (thử nghiệm thành công), câu sau nêu bước tiến tiếp theo (chuẩn bị dây chuyền sản xuất) → cần cụm liên kết cùng chiều có từ chỉ định 'these results' → chọn 'Encouraged by these results'. Loại 'Nevertheless', 'On the contrary' và 'Despite the malfunction' (đều mang nghĩa trái ngược/sự cố)."
      }
    ]
  },
  {
    "id": "tg_41",
    "order": 41,
    "level": 4,
    "unitTitle": "Chặng 4 • Đảo ngữ, Giả định cách & Bẫy 850–990 (750–990)",
    "category": "Đảo ngữ",
    "partTag": "Part 5–6",
    "title": "Đảo ngữ Câu Điều kiện (Should / Were / Had)",
    "speedTip": "Mẹo 5 giây: Thấy CHỖ TRỐNG ĐẦU CÂU + S + V(bare/to-V/V3) mà KHÔNG có 'If' và KHÔNG có dấu chấm hỏi cuối câu → chốt ngay Đảo ngữ Điều kiện: Should (+ V-bare) | Were (+ to-V/Adj/N) | Had (+ V3/ed)!",
    "formula": "Should + S + (not) + V-bare, ...  |  Were + S + (not) + to-V/Adj/N, S + would V  |  Had + S + (not) + V3/ed, S + would have V3",
    "summary": "Đảo ngữ câu điều kiện là dấu hiệu đặc trưng của văn phong email và hợp đồng trang trọng trong TOEIC 750–990. Chỉ cần bỏ 'If' và đưa đúng trợ động từ (Should / Were / Had) lên đầu câu là bạn vừa ăn chắc điểm Part 5 vừa đọc hiểu nhanh thông báo Part 7.",
    "theorySections": [
      {
        "heading": "1. Đảo ngữ Điều kiện Loại 1: Should + S + V-bare",
        "bullets": [
          "Thay cho 'If + S + (should) + V': diễn tả giả thiết lịch sự hoặc cảnh báo trong thông báo khách hàng.",
          "Ví dụ cực phổ biến ở TOEIC: Should you have any questions regarding your invoice, please call our billing desk.",
          "Chú ý: Dù chủ ngữ là số ít ('the client', 'any item'), động từ sau S vẫn luôn là NGUYÊN MẪU KHÔNG 's/es' (Should the package arrive damaged...)."
        ]
      },
      {
        "heading": "2. Đảo ngữ Điều kiện Loại 2: Were + S + (to-V / Adj / N)",
        "bullets": [
          "Với 'to be': Were I in charge of procurement, I would audit every vendor.",
          "Với động từ thường: thêm 'to' trước động từ gốc → Were the company to relocate its headquarters, operating costs would fall.",
          "Mệnh đề chính luôn chứa 'would / could / might + V-bare'."
        ]
      },
      {
        "heading": "3. Đảo ngữ Điều kiện Loại 3: Had + S + V3/ed & Quy tắc Phủ định",
        "bullets": [
          "Thay cho 'If + S + had + V3/ed': Had the technicians inspected the valve earlier, the outage would have been avoided.",
          "Quy tắc phủ định BẮT BUỘC: đặt 'not' SAU chủ ngữ (Had we not secured backup funding..., Should the payment not clear...). TUYỆT ĐỐI KHÔNG viết dạng rút gọn 'Hadn't / Shouldn't / Weren't' ở đầu câu đảo ngữ!"
        ]
      }
    ],
    "examples": [
      {
        "en": "<b>Should</b> you require additional copies of the training manual, please notify the HR coordinator.",
        "vi": "Nếu bạn cần thêm bản sao của sổ tay đào tạo, vui lòng thông báo cho điều phối viên nhân sự.",
        "note": "Đảo ngữ Loại 1: 'Should' + S ('you') + V-bare ('require'), vế sau là câu mệnh lệnh 'please notify'."
      },
      {
        "en": "<b>Had</b> the freight carrier arrived on time, the exhibition booth would have been assembled before noon.",
        "vi": "Giá mà đơn vị vận tải đến đúng giờ, gian hàng triển lãm hẳn đã được lắp ráp xong trước trưa.",
        "note": "Vế chính có 'would have been assembled' (Loại 3) + vế đầu có V3 'arrived' → đảo 'Had' lên đầu."
      },
      {
        "en": "<b>Were</b> the firm to launch the new software prematurely, customer trust would suffer.",
        "vi": "Nếu công ty tung ra phần mềm mới quá sớm, niềm tin của khách hàng sẽ bị ảnh hưởng.",
        "note": "Cấu trúc 'Were + S + to-V, S + would + V' là đảo ngữ Loại 2 trang trọng."
      }
    ],
    "pitfalls": [
      {
        "wrong": "If should the shipment be delayed, our logistics desk will email an updated tracking number.",
        "right": "<b>Should</b> the shipment be delayed, our logistics desk will email an updated tracking number.",
        "exp": "Đã đảo 'Should' lên đầu câu thì phải BỎ 'If' (không bao giờ viết cùng lúc 'If should')."
      },
      {
        "wrong": "Hadn't the manager checked the figures twice, the error would have gone unnoticed.",
        "right": "<b>Had</b> the manager <b>not</b> checked the figures twice, the error would have gone unnoticed.",
        "exp": "Trong đảo ngữ điều kiện phủ định, không viết rút gọn 'Hadn't' ở đầu câu; phải đặt 'not' sau chủ ngữ."
      }
    ],
    "quiz": [
      {
        "q": "_____ any attendee need special dietary accommodations for the banquet, please inform the catering desk by Wednesday.",
        "qVi": "_____ bất kỳ người tham dự nào cần sắp xếp chế độ ăn đặc biệt cho buổi tiệc, vui lòng báo cho bộ phận ẩm thực trước thứ Tư.",
        "opts": [
          "If",
          "Had",
          "Were",
          "Should"
        ],
        "optsVi": [
          "Nếu (Liên từ — cần V chia 'needs')",
          "Giá mà (Đảo ngữ ĐK loại 3 + V3)",
          "Nếu như (Đảo ngữ ĐK loại 2 + to-V)",
          "Nếu có (Đảo ngữ ĐK loại 1 + V-bare)"
        ],
        "ans": 3,
        "exp": "Chủ ngữ số ít 'any attendee' đi với động từ nguyên mẫu 'need' (không chia 'needs') và mệnh đề chính là câu mệnh lệnh 'please inform' → đây chính là đảo ngữ Điều kiện Loại 1: 'Should + S + V-bare'. Loại 'If' (vì 'any attendee' đòi hỏi 'needs'), 'Were' (+ to-V), 'Had' (+ V3)."
      },
      {
        "q": "_____ the contractor followed the updated wiring diagram, the inspection would have passed on the first attempt.",
        "qVi": "_____ nhà thầu tuân theo sơ đồ đấu dây cập nhật, cuộc kiểm định hẳn đã đạt ngay từ lần đầu tiên.",
        "opts": [
          "Should",
          "Had",
          "Were",
          "If"
        ],
        "optsVi": [
          "Nếu có (Đảo ngữ ĐK loại 1)",
          "Giá mà (Đảo ngữ ĐK loại 3 + V3)",
          "Nếu như (Đảo ngữ ĐK loại 2)",
          "Nếu (thiếu trợ ĐT 'had')"
        ],
        "ans": 1,
        "exp": "Mệnh đề chính dùng 'would have passed' (Điều kiện loại 3) và sau chủ ngữ là phân từ 'followed' → đảo ngữ Loại 3 chọn 'Had'. Loại 'If' (vì thiếu 'had' sau 'the contractor'), 'Should' (Loại 1), 'Were' (Loại 2)."
      },
      {
        "q": "_____ the board to approve the acquisition next week, our market share in Southeast Asia would double.",
        "qVi": "_____ hội đồng quản trị phê duyệt thương vụ mua lại vào tuần tới, thị phần của chúng ta tại Đông Nam Á sẽ tăng gấp đôi.",
        "opts": [
          "Had",
          "Should",
          "Were",
          "Unless"
        ],
        "optsVi": [
          "Giá mà (Đảo ngữ ĐK loại 3)",
          "Nếu có (Đảo ngữ ĐK loại 1 + V-bare)",
          "Nếu như (Đảo ngữ ĐK loại 2 + to-V)",
          "Trừ khi (Liên từ, sai cấu trúc to-V)"
        ],
        "ans": 2,
        "exp": "Thấy cấu trúc '_____ + S (the board) + to-V (to approve)' đi với mệnh đề chính 'would double' → chính là đảo ngữ Điều kiện Loại 2 'Were + S + to-V'. Chọn 'Were'."
      },
      {
        "q": "Had the regional office _____ earlier for the trade permit, the exhibition samples would not have been held at customs.",
        "qVi": "Giá mà văn phòng khu vực _____ sớm hơn cho giấy phép thương mại, các mẫu trưng bày triển lãm hẳn đã không bị giữ ở hải quan.",
        "opts": [
          "applied",
          "apply",
          "applying",
          "to apply"
        ],
        "optsVi": [
          "đã nộp đơn (V3/ed sau Had + S)",
          "nộp đơn (V nguyên mẫu)",
          "đang nộp đơn (V-ing)",
          "để nộp đơn (To-V)"
        ],
        "ans": 0,
        "exp": "Đảo ngữ Điều kiện Loại 3: 'Had + S + V3/ed'. Do đó sau chủ ngữ 'the regional office' cần quá khứ phân từ 'applied'."
      },
      {
        "q": "Should the courier _____ to locate the recipient at the front desk, the parcel must be returned to the depot.",
        "qVi": "Nếu nhân viên giao hàng _____ trong việc tìm người nhận tại quầy lễ tân, kiện hàng phải được hoàn về kho trung chuyển.",
        "opts": [
          "fails",
          "fail",
          "failed",
          "failing"
        ],
        "optsVi": [
          "thất bại (V chia số ít)",
          "không thể (V-bare sau Should + S)",
          "đã thất bại (V2/ed)",
          "đang thất bại (V-ing)"
        ],
        "ans": 1,
        "exp": "Trong đảo ngữ Loại 1 'Should + S + V-bare', động từ luôn ở dạng nguyên mẫu bất kể chủ ngữ số ít ('the courier') → chọn 'fail'."
      },
      {
        "q": "_____ we not installed surge protectors last month, last night's lightning storm would have damaged all server racks.",
        "qVi": "_____ chúng ta không lắp đặt thiết bị chống sét tháng trước, cơn bão sấm sét đêm qua hẳn đã làm hỏng toàn bộ tủ máy chủ.",
        "opts": [
          "Should",
          "Hadn't",
          "Were",
          "Had"
        ],
        "optsVi": [
          "Nếu có (Đảo ngữ ĐK loại 1)",
          "Giá không (cấm viết rút gọn đầu câu)",
          "Nếu như (Đảo ngữ ĐK loại 2)",
          "Giá mà (Đảo ngữ ĐK loại 3: Had + S + not)"
        ],
        "ans": 3,
        "exp": "Mệnh đề chính dùng 'would have damaged' (Loại 3) và sau chủ ngữ 'we' đã có 'not installed' → chọn 'Had' (tuyệt đối không dùng 'Hadn't' vừa sai phủ định kép vừa sai chuẩn đảo ngữ)."
      }
    ]
  },
  {
    "id": "tg_42",
    "order": 42,
    "level": 4,
    "unitTitle": "Chặng 4 • Đảo ngữ, Giả định cách & Bẫy 850–990 (750–990)",
    "category": "Đảo ngữ",
    "partTag": "Part 5–6",
    "title": "Đảo ngữ với Trạng từ Phủ định & Only (Never / Not only / Only after)",
    "speedTip": "Mẹo 5 giây: Thấy từ phủ định (Never / Rarely / Seldom / Not only / Under no circumstances / Little) ở ĐẦU câu → đảo ngay Trợ động từ lên TRƯỚC Chủ ngữ (do/does/did/have/has/can/will + S + V)! Với Only after/when/if/Not until → đảo ở MỆNH ĐỀ CHÍNH!",
    "formula": "[Trạng từ phủ định] + Trợ ĐT + S + V  |  Only after/when/by/if + [vế 1], Trợ ĐT + S + V (mệnh đề chính)",
    "summary": "Đảo ngữ với yếu tố phủ định và cụm 'Only' là điểm phân loại kinh điển ở nhóm câu khó nhất Part 5 (mức 800–990). Hiểu đúng nguyên tắc 'đảo như câu hỏi' và biết vị trí đảo ngữ của cụm 'Only' giúp bạn né bẫy mất điểm đáng tiếc.",
    "theorySections": [
      {
        "heading": "1. Đảo ngữ ngay lập tức sau Trạng từ Phủ định / Giới hạn",
        "bullets": [
          "Nhóm tần suất & phủ định: Never, Rarely, Seldom, Little, Hardly/Scarcely (... when), No sooner (... than).",
          "Nhóm cụm giới từ phủ định: Under no circumstances, In no way, On no account, At no time, By no means.",
          "Nhóm song hành: Not only + Trợ ĐT + S + V ... but also (Not only did sales climb, but customer retention also improved)."
        ]
      },
      {
        "heading": "2. Cặp tương quan Hardly...when & No sooner...than",
        "bullets": [
          "Hardly / Scarcely + had + S + V3 + WHEN + S + V2/ed (Vừa mới... thì...).",
          "No sooner + had + S + V3 + THAN + S + V2/ed (Chú ý cặp đi liền: No sooner đi với THAN, Hardly đi với WHEN!)."
        ]
      },
      {
        "heading": "3. Bẫy chí mạng với 'Only after / Only when / Only if / Only by / Not until'",
        "bullets": [
          "KHÔNG đảo ngữ trong mệnh đề phụ đi ngay sau 'Only after/when/if' hoặc 'Not until'!",
          "CHỈ đảo ngữ ở MỆNH ĐỀ CHÍNH phía sau: Only after the audit was completed DID the CEO sign the report; Not until Friday WILL the committee announce the winner."
        ]
      }
    ],
    "examples": [
      {
        "en": "<b>Under no circumstances</b> should confidential client records be stored on personal flash drives.",
        "vi": "Trong bất kỳ trường hợp nào cũng không được lưu trữ hồ sơ khách hàng bảo mật trên USB cá nhân.",
        "note": "Cụm phủ định 'Under no circumstances' đứng đầu câu → đảo trợ động từ 'should' lên trước chủ ngữ 'confidential client records'."
      },
      {
        "en": "<b>Not only did</b> the new logistics app cut transit times, but it also reduced fuel usage by 14 percent.",
        "vi": "Ứng dụng hậu cần mới không chỉ rút ngắn thời gian vận chuyển mà còn giảm lượng tiêu thụ nhiên liệu 14 phần trăm.",
        "note": "'Not only' đứng đầu câu + thì quá khứ đơn → đảo trợ động từ 'did' lên trước chủ ngữ và giữ động từ nguyên mẫu 'cut'."
      },
      {
        "en": "<b>Only after</b> all safety checks had been verified <b>did</b> the plant resume full production.",
        "vi": "Chỉ sau khi mọi khâu kiểm tra an toàn được xác minh thì nhà máy mới khôi phục toàn bộ sản xuất.",
        "note": "Mệnh đề phụ sau 'Only after' giữ trật tự bình thường; đảo ngữ 'did the plant resume' diễn ra ở mệnh đề chính."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Seldom the company has experienced such rapid growth in overseas orders.",
        "right": "Seldom <b>has the company</b> experienced such rapid growth in overseas orders.",
        "exp": "Khi trạng từ phủ định 'Seldom' đặt ở đầu câu, bắt buộc đảo trợ động từ 'has' lên trước chủ ngữ 'the company'."
      },
      {
        "wrong": "No sooner had the keynote ended when attendees rushed to the demo booths.",
        "right": "No sooner had the keynote ended <b>than</b> attendees rushed to the demo booths.",
        "exp": "'No sooner' là dạng so sánh hơn nên luôn đi cặp với 'than', không đi với 'when' ('when' đi với Hardly/Scarcely)."
      }
    ],
    "quiz": [
      {
        "q": "Rarely _____ such unanimous support from both shareholders and union representatives.",
        "qVi": "Hiếm khi _____ sự ủng hộ đồng thuận lớn đến vậy từ cả cổ đông lẫn đại diện công đoàn.",
        "opts": [
          "has a restructuring plan received",
          "a restructuring plan has received",
          "received a restructuring plan",
          "a restructuring plan received"
        ],
        "optsVi": [
          "một kế hoạch tái cấu trúc nhận được (đảo Trợ ĐT + S + V3)",
          "trật tự xuôi (chưa đảo ngữ)",
          "đảo sai (thiếu trợ động từ)",
          "trật tự xuôi QKĐ (chưa đảo ngữ)"
        ],
        "ans": 0,
        "exp": "Trạng từ mang nghĩa phủ định 'Rarely' đứng đầu câu → bắt buộc đảo ngữ: 'Trợ động từ (has) + S (a restructuring plan) + V3 (received)' → chọn 'has a restructuring plan received'."
      },
      {
        "q": "Not only _____ the prototype ahead of schedule, but the lab also kept expenses twelve percent under budget.",
        "qVi": "Không chỉ _____ nguyên mẫu trước thời hạn, phòng thí nghiệm còn giữ chi phí thấp hơn ngân sách mười hai phần trăm.",
        "opts": [
          "the engineers completed",
          "completed the engineers",
          "did the engineers complete",
          "were the engineers complete"
        ],
        "optsVi": [
          "trật tự xuôi (chưa đảo ngữ)",
          "đảo sai (không mượn trợ ĐT did)",
          "các kỹ sư hoàn thành (đảo did + S + V-bare)",
          "sai dạng trợ động từ (were + V-bare)"
        ],
        "ans": 2,
        "exp": "'Not only' đứng đầu câu kết hợp động từ thường ở thì quá khứ (khớp với 'kept' ở vế sau) → đảo trợ động từ 'did' + S + V-bare → chọn 'did the engineers complete'."
      },
      {
        "q": "Only by streamlining the approval workflow _____ able to meet the aggressive Q4 launch date.",
        "qVi": "Chỉ bằng cách tinh gọn quy trình phê duyệt _____ có thể đáp ứng ngày ra mắt quý 4 đầy thách thức.",
        "opts": [
          "the team will be",
          "will the team be",
          "the team was",
          "be the team will"
        ],
        "optsVi": [
          "trật tự xuôi (chưa đảo ngữ)",
          "đội ngũ mới sẽ (đảo will + S + be)",
          "trật tự xuôi quá khứ (chưa đảo)",
          "sai trật tự trợ động từ"
        ],
        "ans": 1,
        "exp": "Cụm giới hạn 'Only by + V-ing' đứng đầu câu → đảo trợ động từ lên trước chủ ngữ ở mệnh đề chính: 'will the team be'. Loại ba phương án sai trật tự từ."
      },
      {
        "q": "Under no circumstances _____ permitted to share administrative passwords with external contractors.",
        "qVi": "Trong bất kỳ hoàn cảnh nào cũng không _____ được phép chia sẻ mật khẩu quản trị với nhà thầu bên ngoài.",
        "opts": [
          "employees are",
          "employees should be",
          "do employees",
          "are employees"
        ],
        "optsVi": [
          "trật tự xuôi (chưa đảo ngữ)",
          "trật tự xuôi (chưa đảo ngữ)",
          "sai trợ ĐT (do không đi với permitted)",
          "nhân viên (đảo are + S + V3)"
        ],
        "ans": 3,
        "exp": "Cụm giới từ phủ định 'Under no circumstances' đứng đầu câu → đảo trợ động từ 'are' lên trước chủ ngữ 'employees' để ghép với phân từ bị động 'permitted' → chọn 'are employees'. Loại 'employees are' và 'employees should be' (không đảo ngữ), 'do employees' (không đi với 'permitted')."
      },
      {
        "q": "No sooner had the airline opened its promotional fare sale _____ all seats on the Tokyo route sold out.",
        "qVi": "Hãng hàng không vừa mới mở đợt bán vé khuyến mãi _____ toàn bộ ghế trên chặng bay Tokyo đã bán hết sạch.",
        "opts": [
          "when",
          "before",
          "than",
          "that"
        ],
        "optsVi": [
          "khi (đi với Hardly/Scarcely)",
          "trước khi (sai cặp cố định)",
          "thì ngay lập tức (No sooner... than)",
          "rằng (sai cặp cố định)"
        ],
        "ans": 2,
        "exp": "Cặp cấu trúc cố định: 'No sooner + had + S + V3 + THAN + S + V2/ed' (Vừa mới... thì...). Chọn 'than', loại 'when' (dùng cho Hardly/Scarcely)."
      },
      {
        "q": "Not until the independent laboratory published its findings _____ the full scope of the battery defect.",
        "qVi": "Phải đến khi phòng thí nghiệm độc lập công bố phát hiện của mình _____ toàn bộ quy mô lỗi pin.",
        "opts": [
          "did management realize",
          "management realized",
          "had management realize",
          "realized management"
        ],
        "optsVi": [
          "ban quản lý mới nhận ra (đảo did + S + V-bare)",
          "trật tự xuôi (chưa đảo ngữ)",
          "sai dạng V sau had (phải là V3)",
          "đảo sai (thiếu trợ ĐT did)"
        ],
        "ans": 0,
        "exp": "Với 'Not until + mệnh đề thời gian' ở đầu câu, giữ nguyên trật tự mệnh đề phụ ('the independent laboratory published') và ĐẢO NGỮ ở mệnh đề chính → 'did management realize'. Loại 'had management realize' (sai vì 'had' phải đi với V3)."
      }
    ]
  },
  {
    "id": "tg_43",
    "order": 43,
    "level": 4,
    "unitTitle": "Chặng 4 • Đảo ngữ, Giả định cách & Bẫy 850–990 (750–990)",
    "category": "Giả định cách",
    "partTag": "Part 5–6",
    "title": "Thức Giả định (Subjunctive: suggest / insist / mandatory that + S + V-bare)",
    "speedTip": "Mẹo 5 giây: Thấy Động từ / Tính từ / Danh từ mang nghĩa YÊU CẦU–ĐỀ XUẤT + 'that' + Chủ ngữ (kể cả số ít/quá khứ!) → NHẮM MẮT chọn V-bare (hoặc 'be + V3' nếu bị động, 'not + V-bare' nếu phủ định)! Cấm chia -s/-es hay is/was!",
    "formula": "suggest/recommend/insist/require/demand/propose + that + S + (not) + V-bare / be V3  |  It is mandatory/essential/imperative + that + S + V-bare",
    "summary": "Thức Giả định (Mandative Subjunctive) là một trong những 'đặc sản' bẫy điểm cao kinh điển nhất của ETS TOEIC. Người học hay bị bản năng chia động từ số ít (-s/is) đánh lừa khi thấy chủ ngữ số ít đứng sau 'that'.",
    "theorySections": [
      {
        "heading": "1. Bộ từ kích hoạt Thức Giả định cần thuộc lòng",
        "bullets": [
          "Động từ (V): suggest, recommend, advise, propose, request, require, demand, insist, urge, ask, stipulate, order.",
          "Tính từ (Adj — trong 'It is + Adj + that'): mandatory, essential, imperative, vital, crucial, necessary, urgent, advisable, recommended, important.",
          "Danh từ (N): recommendation, suggestion, requirement, proposal, demand, request (The requirement that every applicant submit a portfolio...)."
        ]
      },
      {
        "heading": "2. Ba dạng động từ CHUẨN trong mệnh đề 'that'",
        "bullets": [
          "Chủ động khẳng định: V-bare (KHÔNG thêm -s/-es, KHÔNG chia quá khứ dù động từ chính ở quá khứ! Ví dụ: The auditor insisted that the branch revise its ledger).",
          "Bị động: be + V3/ed (KHÔNG dùng is/are/was/were! Ví dụ: Management requested that the invoice be verified immediately).",
          "Phủ định: not + V-bare / not be + V3 (KHÔNG mượn do/does/did! Ví dụ: Counsel advised that the firm not disclose pricing details)."
        ]
      },
      {
        "heading": "3. Bẫy phân biệt với nghĩa kể sự thật (Không dùng giả định)",
        "bullets": [
          "Động từ 'insist / suggest' chỉ dùng giả định khi mang nghĩa 'khăng khăng yêu cầu / đề xuất LÀM GÌ'. Nếu chỉ mang nghĩa 'khẳng định một sự thật đã xảy ra / gợi ý rằng' (The study suggests that traffic rose 10%), động từ chia thì bình thường."
        ]
      }
    ],
    "examples": [
      {
        "en": "The compliance officer recommended that every department head <b>review</b> the updated privacy handbook.",
        "vi": "Cán bộ tuân thủ khuyến nghị rằng mọi trưởng phòng nên xem lại sổ tay bảo mật cập nhật.",
        "note": "Sau 'recommended that' + chủ ngữ số ít 'every department head' vẫn bắt buộc dùng nguyên mẫu 'review' (không 'reviews' hay 'reviewed')."
      },
      {
        "en": "It is imperative that all hazardous materials <b>be stored</b> in temperature-controlled cabinets.",
        "vi": "Điều cấp thiết là tất cả vật liệu nguy hại phải được lưu trữ trong tủ kiểm soát nhiệt độ.",
        "note": "Bị động của thức giả định sau 'It is imperative that': dùng 'be stored' (không dùng 'are stored')."
      },
      {
        "en": "The legal team advised that the spokesperson <b>not comment</b> on the pending litigation.",
        "vi": "Đội ngũ pháp lý khuyên rằng người phát ngôn không bình luận về vụ kiện đang chờ xử lý.",
        "note": "Phủ định thức giả định đặt trực tiếp 'not' trước V-bare ('not comment'), không dùng 'does not comment'."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The director insisted that Ms. Chen submits the quarterly audit before Friday.",
        "right": "The director insisted that Ms. Chen <b>submit</b> the quarterly audit before Friday.",
        "exp": "Sau 'insisted that' yêu cầu làm gì phải dùng thức giả định nguyên mẫu 'submit', không chia '-s' theo ngôi ba số ít."
      },
      {
        "wrong": "It is mandatory that each visitor is escorted by an employee inside the laboratory.",
        "right": "It is mandatory that each visitor <b>be escorted</b> by an employee inside the laboratory.",
        "exp": "Thể bị động trong mệnh đề giả định phải là 'be + V3/ed' ('be escorted'), tuyệt đối không chia 'is escorted'."
      }
    ],
    "quiz": [
      {
        "q": "The city fire inspector demanded that the warehouse _____ an additional sprinkler line within thirty days.",
        "qVi": "Thanh tra phòng cháy chữa cháy thành phố yêu cầu nhà kho _____ thêm một đường ống phun nước trong vòng ba mươi ngày.",
        "opts": [
          "installs",
          "install",
          "installed",
          "installing"
        ],
        "optsVi": [
          "lắp đặt (V chia số ít)",
          "lắp đặt (V-bare giả định cách)",
          "đã lắp đặt (V2/ed)",
          "đang lắp đặt (V-ing)"
        ],
        "ans": 1,
        "exp": "Động từ kích hoạt giả định 'demanded that' + chủ ngữ số ít 'the warehouse' → bắt buộc chọn động từ nguyên mẫu 'install' (ngầm ẩn 'should'). Loại 'installs' (chia số ít), 'installed' (quá khứ), 'installing' (V-ing)."
      },
      {
        "q": "It is essential that every incoming shipment _____ for moisture damage prior to entering storage.",
        "qVi": "Điều thiết yếu là mọi lô hàng nhập về _____ để phát hiện hư hại do ẩm ướt trước khi đưa vào kho.",
        "opts": [
          "is inspected",
          "was inspected",
          "inspects",
          "be inspected"
        ],
        "optsVi": [
          "được kiểm tra (bị động HTĐ)",
          "đã được kiểm tra (bị động QKĐ)",
          "kiểm tra (V chủ động)",
          "phải được kiểm tra (be + V3 giả định)"
        ],
        "ans": 3,
        "exp": "Cấu trúc giả định 'It is essential that + S + be + V3/ed' (mọi lô hàng đến phải được kiểm tra — thể bị động) → chọn 'be inspected'. Loại 'is inspected' và 'was inspected' (sai thức giả định), 'inspects' (chủ động)."
      },
      {
        "q": "Our financial advisor suggested that the startup _____ its cash reserves until the second funding round closes.",
        "qVi": "Cố vấn tài chính của chúng tôi gợi ý rằng công ty khởi nghiệp _____ nguồn dự trữ tiền mặt cho đến khi vòng gọi vốn thứ hai hoàn tất.",
        "opts": [
          "not deplete",
          "does not deplete",
          "did not deplete",
          "not depleting"
        ],
        "optsVi": [
          "không làm cạn kiệt (not + V-bare giả định)",
          "không làm cạn (mượn does — sai)",
          "đã không làm cạn (mượn did — sai)",
          "không đang làm cạn (not + V-ing)"
        ],
        "ans": 0,
        "exp": "Thể phủ định của thức giả định sau 'suggested that' đặt 'not' ngay trước V-bare, KHÔNG mượn trợ động từ does/did → chọn 'not deplete'."
      },
      {
        "q": "The board upheld its longstanding requirement that a senior partner _____ all international contracts exceeding $500,000.",
        "qVi": "Hội đồng quản trị giữ vững yêu cầu lâu năm rằng một đối tác cấp cao phải _____ tất cả hợp đồng quốc tế vượt quá 500.000 đô-la.",
        "opts": [
          "countersigns",
          "countersigned",
          "countersign",
          "to countersign"
        ],
        "optsVi": [
          "đồng ký duyệt (V chia số ít)",
          "đã đồng ký duyệt (V2/ed)",
          "đồng ký duyệt (V-bare giả định)",
          "để đồng ký duyệt (To-V)"
        ],
        "ans": 2,
        "exp": "Danh từ kích hoạt giả định 'requirement that' + chủ ngữ số ít 'a senior partner' → chọn nguyên mẫu 'countersign' (đồng ký xác nhận). Loại 'countersigns', 'countersigned', 'to countersign'."
      },
      {
        "q": "Human Resources strongly urges that any employee experiencing payroll discrepancies _____ the accounting portal promptly.",
        "qVi": "Phòng Nhân sự khẩn thiết đề nghị bất kỳ nhân viên nào gặp chênh lệch bảng lương hãy _____ ngay trên cổng kế toán.",
        "opts": [
          "notifies",
          "notifying",
          "notified",
          "notify"
        ],
        "optsVi": [
          "thông báo (V chia số ít)",
          "đang thông báo (V-ing)",
          "đã thông báo (V2/ed)",
          "thông báo (V-bare giả định)"
        ],
        "ans": 3,
        "exp": "Động từ 'urges that' kích hoạt thức giả định; cụm 'experiencing payroll discrepancies' chỉ là MĐQH rút gọn bổ nghĩa cho 'any employee' → động từ chính của mệnh đề 'that' phải ở nguyên mẫu 'notify'."
      },
      {
        "q": "The committee's proposal that the branch _____ open on Saturday mornings received overwhelming approval from local clients.",
        "qVi": "Đề xuất của ủy ban rằng chi nhánh _____ mở cửa vào các sáng thứ Bảy đã nhận được sự đồng thuận áp đảo từ khách hàng địa phương.",
        "opts": [
          "remains",
          "remain",
          "remained",
          "remaining"
        ],
        "optsVi": [
          "duy trì (V chia số ít)",
          "duy trì (V-bare giả định sau proposal that)",
          "đã duy trì (V2/ed)",
          "đang duy trì (V-ing)"
        ],
        "ans": 1,
        "exp": "Danh từ 'proposal that' yêu cầu thức giả định → chọn nguyên mẫu 'remain' (không chia 'remains' hay 'remained')."
      }
    ]
  },
  {
    "id": "tg_44",
    "order": 44,
    "level": 4,
    "unitTitle": "Chặng 4 • Đảo ngữ, Giả định cách & Bẫy 850–990 (750–990)",
    "category": "Phân từ & Rút gọn",
    "partTag": "Part 5–6",
    "title": "Rút gọn Mệnh đề Trạng ngữ (While V-ing, Once V-ed, If necessary)",
    "speedTip": "Mẹo 5 giây: Thấy Liên từ (while/when/once/until/although/unless/if) + CHỖ TRỐNG (không có Chủ ngữ riêng) → nhìn Chủ ngữ SAU dấu phẩy! S chủ động → V-ing; S bị động → V3/ed; cụm cố định → Adj (if necessary/possible)!",
    "formula": "While/When/Before/After + V-ing (chủ động)  |  Once/When/Unless/Although/If + V3/ed (bị động)  |  If/When + Adj (necessary/available)",
    "summary": "Rút gọn mệnh đề trạng ngữ (Reduced Adverb Clauses) xuất hiện dày đặc trong hướng dẫn sử dụng, quy chế công ty và email TOEIC. Đây là bẫy nặng với những bạn chỉ thuộc vẹt 'sau liên từ phải có S+V' mà quên mất dạng rút gọn lược 'S + be'.",
    "theorySections": [
      {
        "heading": "1. Điều kiện & Cách rút gọn Mệnh đề Trạng ngữ",
        "bullets": [
          "Điều kiện: Hai mệnh đề có CÙNG chủ ngữ (hoặc chủ ngữ giả 'it is' với tính từ như 'if it is necessary').",
          "Cách làm: GIỮ LẠI liên từ (while, when, once, until, although, though, if, unless, before, after) và LƯỢC BỎ 'S + be' (hoặc đổi V chủ động sang V-ing).",
          "Chú ý: KHÔNG rút gọn kiểu này sau 'because / since / as (bởi vì)' — muốn đi với cụm ngắn phải đổi sang 'because of / due to + N/V-ing'."
        ]
      },
      {
        "heading": "2. Phân biệt V-ing (Chủ động) vs V3/ed (Bị động) sau Liên từ",
        "bullets": [
          "Chủ động: While reviewing the lease, Mr. Gomez spotted an error (= While he was reviewing...).",
          "Bị động: Once approved by finance, the voucher will be paid (= Once it is approved...).",
          "Cụm hay gặp nhất đề ETS: unless otherwise noted/specified (trừ khi có ghi chú khác), when properly maintained (khi được bảo trì đúng cách), once finalized (một khi được chốt)."
        ]
      },
      {
        "heading": "3. Cụm Liên từ + Tính từ rút gọn cố định (Siêu ăn điểm)",
        "bullets": [
          "if necessary (nếu cần), if possible (nếu có thể), if applicable (nếu áp dụng), when available (khi sẵn có), whenever appropriate (bất cứ khi nào phù hợp), though brief (dù ngắn gọn)."
        ]
      }
    ],
    "examples": [
      {
        "en": "<b>Once finalized</b> by the editorial team, the annual sustainability report will be published online.",
        "vi": "Một khi được đội biên tập hoàn thiện, báo cáo phát triển bền vững thường niên sẽ được đăng trực tuyến.",
        "note": "Rút gọn từ 'Once the report is finalized' → giữ liên từ 'Once' + quá khứ phân từ bị động 'finalized'."
      },
      {
        "en": "<b>While traveling</b> on official company business, employees may claim up to $75 per day for meals.",
        "vi": "Trong khi đi công tác chính thức cho công ty, nhân viên có thể kê khai tối đa 75 đô la mỗi ngày tiền ăn.",
        "note": "Rút gọn từ 'While employees are traveling' → chủ ngữ 'employees' chủ động đi công tác → 'While traveling'."
      },
      {
        "en": "Please attach copies of prior tax returns, <b>if applicable</b>, to expedite your loan assessment.",
        "vi": "Vui lòng đính kèm bản sao tờ khai thuế trước đây, nếu có áp dụng, để đẩy nhanh quá trình thẩm định khoản vay.",
        "note": "Rút gọn chủ ngữ giả 'if it is applicable' → 'if applicable'."
      }
    ],
    "pitfalls": [
      {
        "wrong": "During waiting for the connecting flight, Ms. Kim drafted her presentation slides.",
        "right": "<b>While waiting</b> for the connecting flight, Ms. Kim drafted her presentation slides.",
        "exp": "'During' là giới từ chỉ đi với danh từ, KHÔNG đi với động từ rút gọn V-ing; phải dùng liên từ 'While' + V-ing."
      },
      {
        "wrong": "When assembling properly, the modular shelving unit supports up to 200 kilograms.",
        "right": "When <b>assembled</b> properly, the modular shelving unit supports up to 200 kilograms.",
        "exp": "Chủ ngữ sau dấu phẩy là 'the modular shelving unit' (kệ lắp ghép) ĐƯỢC lắp ráp (bị động) → phải dùng 'assembled', không dùng 'assembling'."
      }
    ],
    "quiz": [
      {
        "q": "Once _____ by the quality assurance inspector, the electronics batch will be cleared for international shipping.",
        "qVi": "Một khi _____ bởi thanh tra đảm bảo chất lượng, lô hàng điện tử sẽ được thông quan để vận chuyển quốc tế.",
        "opts": [
          "certifying",
          "certifies",
          "certified",
          "to certify"
        ],
        "optsVi": [
          "đang chứng nhận (V-ing chủ động)",
          "chứng nhận (V chia số ít)",
          "được chứng nhận (V3/ed bị động)",
          "để chứng nhận (To-V)"
        ],
        "ans": 2,
        "exp": "Chủ ngữ sau dấu phẩy là 'the electronics batch' (lô hàng điện tử) ĐƯỢC chứng nhận bởi thanh tra ('by the quality assurance inspector') → rút gọn bị động sau 'Once' chọn 'certified'."
      },
      {
        "q": "Please double-check all invoice numbers before _____ the payment batch to the commercial bank.",
        "qVi": "Vui lòng kiểm tra kỹ tất cả số hóa đơn trước khi _____ lô thanh toán tới ngân hàng thương mại.",
        "opts": [
          "transmitting",
          "transmitted",
          "transmit",
          "transmission"
        ],
        "optsVi": [
          "chuyển đi (V-ing chủ động sau before)",
          "được chuyển đi (V3/ed bị động)",
          "chuyển đi (V nguyên mẫu)",
          "sự truyền tải (N — không có O trực tiếp)"
        ],
        "ans": 0,
        "exp": "Sau giới từ/liên từ 'before' có tân ngữ trực tiếp 'the payment batch' (hành động chủ động truyền lệnh thanh toán) → chọn 'transmitting'. Loại 'transmission' (N không nhận trực tiếp tân ngữ phía sau mà thiếu 'of')."
      },
      {
        "q": "Although _____ less than half the price of competing models, the compact laser printer delivers crisp output.",
        "qVi": "Mặc dù _____ chưa bằng một nửa giá của các dòng cạnh tranh, chiếc máy in laser nhỏ gọn vẫn cho bản in sắc nét.",
        "opts": [
          "cost",
          "costs",
          "costed",
          "costing"
        ],
        "optsVi": [
          "có giá (V nguyên mẫu)",
          "có giá (V chia thì thiếu S)",
          "sai dạng quá khứ (cost bất quy tắc)",
          "có giá (V-ing chủ động rút gọn)"
        ],
        "ans": 3,
        "exp": "Động từ 'cost' (có giá là) mang nghĩa chủ động, không chia bị động ('Although it costs less...'), nên khi rút gọn sau 'Although' ta dùng hiện tại phân từ 'costing'."
      },
      {
        "q": "All promotional vouchers expire on December 31 unless otherwise _____ on the back of the card.",
        "qVi": "Tất cả phiếu khuyến mãi sẽ hết hạn vào ngày 31 tháng 12 trừ khi _____ khác ở mặt sau của thẻ.",
        "opts": [
          "stating",
          "stated",
          "state",
          "to state"
        ],
        "optsVi": [
          "đang ghi rõ (V-ing chủ động)",
          "được ghi rõ (V3/ed bị động: unless otherwise stated)",
          "ghi rõ (V nguyên mẫu)",
          "để ghi rõ (To-V)"
        ],
        "ans": 1,
        "exp": "Cụm rút gọn cố định trong điều khoản thương mại TOEIC: 'unless otherwise stated/noted/specified' (= trừ khi có quy định khác — bị động của 'unless it is otherwise stated'). Chọn 'stated'."
      },
      {
        "q": "_____ negotiating with overseas distributors, our sales directors always consult the regional tariff guide.",
        "qVi": "_____ đàm phán với các nhà phân phối nước ngoài, giám đốc kinh doanh của chúng tôi luôn tham khảo cẩm nang thuế quan khu vực.",
        "opts": [
          "While",
          "During",
          "Despite",
          "Because of"
        ],
        "optsVi": [
          "Trong khi (Liên từ + V-ing rút gọn)",
          "Trong suốt (Giới từ + N, không + V-ing)",
          "Mặc dù (ngược nghĩa)",
          "Bởi vì (ngược logic)"
        ],
        "ans": 0,
        "exp": "Sau chỗ trống là phân từ rút gọn 'negotiating' mang nghĩa 'trong khi đàm phán' → chỉ có liên từ 'While' kết hợp được với V-ing trong mệnh đề trạng ngữ rút gọn. Loại 'During' (chỉ + N), 'Despite' và 'Because of' (sai nghĩa)."
      },
      {
        "q": "Our technical crew can schedule an overnight server migration, if _____, to avoid disrupting daytime operations.",
        "qVi": "Đội kỹ thuật của chúng tôi có thể lên lịch chuyển đổi máy chủ qua đêm, nếu _____, nhằm tránh làm gián đoạn hoạt động ban ngày.",
        "opts": [
          "necessity",
          "necessarily",
          "necessary",
          "necessitate"
        ],
        "optsVi": [
          "sự cần thiết (N)",
          "một cách cần thiết (Adv)",
          "cần thiết (Adj — cụm if necessary)",
          "đòi hỏi (V)"
        ],
        "ans": 2,
        "exp": "Cụm rút gọn cố định 'if necessary' (= if it is necessary: nếu cần thiết). Do đó chọn tính từ 'necessary', loại danh từ 'necessity', trạng từ 'necessarily' và động từ 'necessitate'."
      }
    ]
  },
  {
    "id": "tg_45",
    "order": 45,
    "level": 4,
    "unitTitle": "Chặng 4 • Đảo ngữ, Giả định cách & Bẫy 850–990 (750–990)",
    "category": "Bẫy Từ loại & Từ vựng",
    "partTag": "Part 5–6",
    "title": "Bẫy Tính từ–Danh từ đặc biệt (economic/economical, considerable/considerate, đuôi -al/-ive)",
    "speedTip": "Mẹo 5 giây: Khi 4 đáp án có CÙNG TỪ LOẠI (2 tính từ gần giống nhau hoặc danh từ giả tính từ đuôi -al/-ive) → ĐỪNG chỉ nhìn hậu tố! Soi nhanh sắc thái nghĩa thương mại và phân biệt rõ từ gốc!",
    "formula": "economic (kinh tế) ≠ economical (tiết kiệm) | considerable (đáng kể) ≠ considerate (chu đáo) | reliable (đáng tin) ≠ reliant on (phụ thuộc) | N đuôi -al/-ive",
    "summary": "Ở vùng điểm 750–990, ETS đặt bẫy cực tinh vi bằng hai nhóm từ: (1) cặp tính từ cùng gốc nhưng khác nghĩa hoàn toàn, và (2) những danh từ mang hậu tố trông như tính từ (-al, -ive) khiến thí sinh loại nhầm ngay từ vòng quét hậu tố.",
    "theorySections": [
      {
        "heading": "1. Sáu cặp Tính từ cùng gốc dễ sập bẫy nhất ETS",
        "bullets": [
          "economic (thuộc nền kinh tế: economic growth/policy) ≠ economical (tiết kiệm chi phí/nhiên liệu: an economical vehicle).",
          "considerable (đáng kể, lớn lao: considerable progress/expense) ≠ considerate (chu đáo, biết nghĩ cho người khác: a considerate manager).",
          "reliable (đáng tin cậy: reliable supplier) ≠ reliant (on) (phụ thuộc vào: heavily reliant on imports).",
          "confident (tự tin: confident in our team) ≠ confidential (tuyệt mật: confidential records).",
          "respective (tương ứng riêng từng cái: their respective departments) ≠ respectful (lễ phép, tôn trọng) ≠ respectable (đáng kính trọng).",
          "industrial (thuộc công nghiệp) ≠ industrious (siêng năng); comparable (có thể sánh ngang) ≠ comparative (tương đối)."
        ]
      },
      {
        "heading": "2. Danh từ 'đội lốt' Tính từ đuôi -al & -ive cực hay ra thi",
        "bullets": [
          "Đuôi -al là DANH TỪ đếm được/không đếm được: proposal (đề xuất), approval (phê duyệt), renewal (gia hạn), arrival (sự đến), removal (di dời), dismissal (sa thải), manual (sổ tay), potential (tiềm năng), individual (cá nhân), professional (chuyên gia).",
          "Đuôi -ive là DANH TỪ chỉ người/vật: executive (giám đốc điều hành), representative (người đại diện), initiative (sáng kiến), objective (mục tiêu), alternative (phương án thay thế), incentive (chính sách khuyến khích), directive (chỉ thị)."
        ]
      },
      {
        "heading": "3. Bẫy cặp Tính từ & Danh từ gần mặt chữ khác",
        "bullets": [
          "beneficial (Adj: có lợi) ≠ beneficiary (N: người thụ hưởng bảo hiểm/quỹ).",
          "collaborative (Adj: mang tính hợp tác) ≠ collaborator (N: cộng tác viên).",
          "explanatory (Adj: có tính giải thích) ≠ explanation (N: lời giải thích)."
        ]
      }
    ],
    "examples": [
      {
        "en": "Hybrid delivery vans have proven far more <b>economical</b> to operate on urban routes than diesel trucks.",
        "vi": "Xe tải giao hàng hybrid đã chứng tỏ tiết kiệm chi phí vận hành trên tuyến đô thị hơn nhiều so với xe tải dầu diesel.",
        "note": "Nghĩa 'tiết kiệm chi phí/nhiên liệu' dùng 'economical', KHÔNG dùng 'economic' (thuộc kinh tế vĩ mô)."
      },
      {
        "en": "Because the factory is heavily <b>reliant</b> on imported microchips, management is diversifying its supplier base.",
        "vi": "Vì nhà máy phụ thuộc nặng nề vào vi mạch nhập khẩu, ban lãnh đạo đang đa dạng hóa nguồn cung ứng.",
        "note": "Đi với giới từ 'on' mang nghĩa 'phụ thuộc vào' → dùng 'reliant', không dùng 'reliable' (đáng tin cậy)."
      },
      {
        "en": "Following the merger briefing, department leads returned to their <b>respective</b> offices to update staff.",
        "vi": "Sau cuộc họp thông báo sáp nhập, các trưởng phòng quay về văn phòng riêng tương ứng của họ để cập nhật cho nhân viên.",
        "note": "Sau tính từ sở hữu số nhiều 'their' chỉ 'tương ứng của từng người' → dùng 'respective'."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The engineering firm invested a considerate amount of capital into solar battery research.",
        "right": "The engineering firm invested a <b>considerable</b> amount of capital into solar battery research.",
        "exp": "'Considerate' nghĩa là 'chu đáo/tâm lý' (dùng cho người/hành vi); muốn nói số tiền/lượng 'đáng kể, lớn' phải dùng 'considerable'."
      },
      {
        "wrong": "All employee medical files are kept strictly confident inside the encrypted HR system.",
        "right": "All employee medical files are kept strictly <b>confidential</b> inside the encrypted HR system.",
        "exp": "'Confident' là 'tự tin'; hồ sơ mật/bảo mật bắt buộc phải dùng 'confidential'."
      }
    ],
    "quiz": [
      {
        "q": "Switching to LED warehouse lighting proved to be the most _____ solution for lowering monthly utility bills.",
        "qVi": "Chuyển sang hệ thống chiếu sáng kho bằng đèn LED đã chứng tỏ là giải pháp _____ nhất để giảm hóa đơn tiện ích hằng tháng.",
        "opts": [
          "economic",
          "economize",
          "economy",
          "economical"
        ],
        "optsVi": [
          "thuộc kinh tế (Adj)",
          "tiết kiệm (V)",
          "nền kinh tế (N)",
          "tiết kiệm chi phí (Adj)"
        ],
        "ans": 3,
        "exp": "Sau 'the most' trước danh từ 'solution' cần tính từ mang nghĩa 'tiết kiệm chi phí' → chọn 'economical'. Loại 'economic' (thuộc về nền kinh tế), 'economy' (N), 'economize' (V)."
      },
      {
        "q": "The R&D department has made _____ progress in reducing the charging time of its lithium-ion batteries.",
        "qVi": "Bộ phận R&D đã đạt được tiến bộ _____ trong việc rút ngắn thời gian sạc cho pin lithium-ion của mình.",
        "opts": [
          "considerate",
          "considerable",
          "considering",
          "consideration"
        ],
        "optsVi": [
          "chu đáo / ân cần (Adj cho người)",
          "đáng kể / lớn lao (Adj chỉ mức độ)",
          "xét đến (V-ing/Prep)",
          "sự cân nhắc (N)"
        ],
        "ans": 1,
        "exp": "Trước danh từ 'progress' (tiến bộ) cần tính từ mang nghĩa 'đáng kể, rõ rệt' → chọn 'considerable'. Loại 'considerate' (chu đáo — chỉ tính cách), 'considering' (giới từ/V-ing), 'consideration' (N)."
      },
      {
        "q": "Smaller retail chains often remain overly _____ on seasonal holiday sales to meet their annual revenue goals.",
        "qVi": "Các chuỗi bán lẻ nhỏ hơn thường vẫn quá _____ vào doanh số mùa lễ hội để đạt mục tiêu doanh thu hằng năm.",
        "opts": [
          "reliable",
          "reliability",
          "reliant",
          "relying"
        ],
        "optsVi": [
          "đáng tin cậy (Adj)",
          "độ tin cậy (N)",
          "phụ thuộc vào (Adj: reliant on)",
          "đang phụ thuộc (V-ing)"
        ],
        "ans": 2,
        "exp": "Đứng sau 'remain overly' (liên động từ + trạng từ) và đi trước giới từ 'on' mang nghĩa 'phụ thuộc vào' → chọn tính từ 'reliant'. Loại 'reliable' (đáng tin cậy, không đi với 'on'), 'reliability' (N), 'relying' (không kết hợp với 'overly' sau 'remain')."
      },
      {
        "q": "All finalists must sign a nondisclosure form before viewing the client's _____ product specifications.",
        "qVi": "Tất cả ứng viên vòng cuối phải ký thỏa thuận bảo mật trước khi xem các thông số sản phẩm _____ của khách hàng.",
        "opts": [
          "confidential",
          "confident",
          "confidence",
          "confidentially"
        ],
        "optsVi": [
          "bảo mật / kín (Adj)",
          "tự tin (Adj)",
          "sự tự tin (N)",
          "một cách bảo mật (Adv)"
        ],
        "ans": 0,
        "exp": "Trước cụm danh từ 'product specifications' cần tính từ mang nghĩa 'bảo mật, tuyệt mật' (khớp với 'nondisclosure form' — thỏa thuận bảo mật) → chọn 'confidential'. Loại 'confident' (tự tin), 'confidence' (N), 'confidentially' (Adv)."
      },
      {
        "q": "The board approved a new green-commuting _____ that offers transit subsidies to employees who travel by rail.",
        "qVi": "Hội đồng quản trị đã phê duyệt một _____ đi làm xanh mới hỗ trợ trợ cấp đi lại cho nhân viên di chuyển bằng tàu điện.",
        "opts": [
          "initiate",
          "initiative",
          "initial",
          "initially"
        ],
        "optsVi": [
          "khởi xướng (V)",
          "sáng kiến / chương trình (N đuôi -ive)",
          "ban đầu (Adj)",
          "lúc đầu (Adv)"
        ],
        "ans": 1,
        "exp": "Sau 'a new green-commuting' cần một DANH TỪ số ít đóng vai trò làm tân ngữ của 'approved' và tiền ngữ của 'that offers...' → chọn danh từ đuôi '-ive' 'initiative' (sáng kiến/chương trình). Loại 'initiate' (V), 'initial' (Adj), 'initially' (Adv)."
      },
      {
        "q": "After the orientation seminar, new hires were escorted to their _____ divisions to meet their team supervisors.",
        "qVi": "Sau hội thảo định hướng, nhân viên mới được đưa về các phòng ban _____ của họ để gặp người giám sát nhóm.",
        "opts": [
          "respectful",
          "respectable",
          "respectively",
          "respective"
        ],
        "optsVi": [
          "lễ phép / tôn trọng (Adj)",
          "đáng kính (Adj)",
          "tương ứng / lần lượt (Adv)",
          "tương ứng / riêng từng người (Adj)"
        ],
        "ans": 3,
        "exp": "Sau 'their' và trước danh từ 'divisions' cần tính từ mang nghĩa 'tương ứng riêng của từng người' → chọn 'respective'. Loại 'respectful' (lễ phép), 'respectable' (đáng kính), 'respectively' (Adv)."
      }
    ]
  },
  {
    "id": "tg_46",
    "order": 46,
    "level": 4,
    "unitTitle": "Chặng 4 • Đảo ngữ, Giả định cách & Bẫy 850–990 (750–990)",
    "category": "Bẫy Từ loại & Từ vựng",
    "partTag": "Part 5–6",
    "title": "Bẫy Trạng từ dễ nhầm (hard/hardly, late/lately, high/highly, near/nearly, most/almost)",
    "speedTip": "Mẹo 5 giây: KHÔNG phải cứ thêm -ly là giữ nguyên nghĩa gốc! Thuộc nằm lòng 6 cặp 'đổi nghĩa hoàn toàn': hard≠hardly (hầu như không), late≠lately (gần đây + HTHT), high≠highly (rất), near≠nearly (gần như), close≠closely (chặt chẽ), most (+N) ≠ almost (+all/every/số)!",
    "formula": "hardly (hầu như không) | lately (= recently + HTHT) | highly (+ Adj/V-ed) | nearly/almost (+ all/every/số) | closely (+ V: monitor/work)",
    "summary": "Đây là nhóm bẫy trạng từ 'kinh điển' mà ETS dùng để đánh rớt thí sinh máy móc chọn đại từ có đuôi -ly ở vị trí trạng từ. Mỗi cặp từ khác biệt hoàn toàn cả về nghĩa lẫn vị trí kết hợp từ (collocation).",
    "theorySections": [
      {
        "heading": "1. Bộ 4 cặp Trạng từ đổi nghĩa hoàn toàn khi thêm -ly",
        "bullets": [
          "hard (Adj/Adv: chăm chỉ, mạnh: work hard) ≠ hardly (Adv phủ định: hầu như không — hardly ever, hardly any; KHÔNG dùng chung với 'not'!).",
          "late (Adj/Adv: trễ, muộn: arrive late) ≠ lately (= recently: gần đây — dấu hiệu vàng của Hiện tại hoàn thành!).",
          "high (Adj/Adv: cao về vật lý: climb high) ≠ highly (Adv chỉ mức độ: rất, cực kỳ — highly qualified, highly recommended, think highly of).",
          "near (Prep/Adv: gần địa điểm: near the station) ≠ nearly (= almost: gần như — nearly 200 delegates, nearly finished)."
        ]
      },
      {
        "heading": "2. Cặp 'close / closely' & 'free / freely'",
        "bullets": [
          "close (gần về khoảng cách: sit close to the stage) ≠ closely (kỹ lưỡng, sát sao, chặt chẽ: work closely with, monitor closely, examine closely).",
          "free (miễn phí: enter free of charge) ≠ freely (tự do, thoải mái: speak freely, move freely)."
        ]
      },
      {
        "heading": "3. Bẫy chết người giữa 'most' và 'almost'",
        "bullets": [
          "most (Lượng từ): đứng trực tiếp trước danh từ số nhiều/KĐĐ (most employees) hoặc 'most of the + N' (most of the budget).",
          "almost (Trạng từ): KHÔNG BAO GIỜ đứng ngay trước danh từ! Phải đứng trước lượng từ/con số/tính từ: almost all employees, almost every branch, almost 80%, almost complete."
        ]
      }
    ],
    "examples": [
      {
        "en": "Our engineering division works <b>closely</b> with overseas suppliers to maintain strict quality control.",
        "vi": "Bộ phận kỹ thuật của chúng tôi làm việc chặt chẽ với các nhà cung cấp nước ngoài để duy trì kiểm soát chất lượng nghiêm ngặt.",
        "note": "Cụm cố định TOEIC 'work closely with' (phối hợp sát sao), không dùng 'close'."
      },
      {
        "en": "Sales of portable solar generators have increased noticeably <b>lately</b> due to seasonal camping demand.",
        "vi": "Doanh số máy phát điện năng lượng mặt trời di động gần đây đã tăng rõ rệt nhờ nhu cầu cắm trại theo mùa.",
        "note": "Thì hiện tại hoàn thành 'have increased' khớp với trạng từ 'lately' (= gần đây), không phải 'late' (muộn)."
      },
      {
        "en": "<b>Almost</b> all of the seats for the keynote workshop were reserved within two hours of opening.",
        "vi": "Gần như tất cả chỗ ngồi cho hội thảo chính đã được đặt kín trong vòng hai giờ sau khi mở đăng ký.",
        "note": "Trước lượng từ 'all of the seats' phải dùng trạng từ 'Almost' (không viết 'Most all')."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Almost employees at the branch commute via the regional light-rail line.",
        "right": "<b>Most</b> employees (hoặc <b>Almost all</b> employees) at the branch commute via the regional light-rail line.",
        "exp": "'Almost' là trạng từ nên không đứng trực tiếp trước danh từ 'employees'; phải dùng 'Most' hoặc 'Almost all'."
      },
      {
        "wrong": "Because of the storm, the afternoon express train arrived lately by forty minutes.",
        "right": "Because of the storm, the afternoon express train arrived <b>late</b> by forty minutes.",
        "exp": "Muốn diễn tả 'đến muộn/trễ giờ' phải dùng trạng từ 'late', không dùng 'lately' (nghĩa là 'gần đây')."
      }
    ],
    "quiz": [
      {
        "q": "The newly launched accounting platform has received _____ favorable reviews from independent software analysts.",
        "qVi": "Nền tảng kế toán mới ra mắt đã nhận được những đánh giá _____ tích cực từ các nhà phân tích phần mềm độc lập.",
        "opts": [
          "highly",
          "high",
          "height",
          "higher"
        ],
        "optsVi": [
          "rất / hết sức (Adv mức độ)",
          "cao (Adj/Adv vị trí)",
          "chiều cao (N)",
          "cao hơn (Adj so sánh hơn)"
        ],
        "ans": 0,
        "exp": "Trước tính từ 'favorable' cần trạng từ chỉ mức độ mang nghĩa 'rất, cực kỳ' → chọn 'highly'. Loại 'high' (độ cao vật lý), 'height' (N), 'higher' (so sánh hơn)."
      },
      {
        "q": "Because the conference venue is so spacious, there was _____ any crowding even during the opening keynote.",
        "qVi": "Vì địa điểm tổ chức hội nghị rất rộng rãi nên _____ có bất kỳ cảnh chen chúc nào ngay cả trong bài phát biểu khai mạc.",
        "opts": [
          "hard",
          "harder",
          "hardly",
          "hardness"
        ],
        "optsVi": [
          "chăm chỉ / cứng (Adj/Adv)",
          "vất vả hơn (So sánh hơn)",
          "hầu như không (Adv phủ định + any)",
          "độ cứng (N)"
        ],
        "ans": 2,
        "exp": "Đi với 'any' ('hardly any' = hầu như không có) phù hợp với bối cảnh hội trường rất rộng rãi → chọn 'hardly'. Loại 'hard' (chăm chỉ/cứng), 'harder', 'hardness'."
      },
      {
        "q": "_____ every retail outlet in the network has transitioned to the contactless payment terminal.",
        "qVi": "_____ mọi cửa hàng bán lẻ trong hệ thống đều đã chuyển sang thiết bị thanh toán không tiếp xúc.",
        "opts": [
          "Most",
          "Almost",
          "Mostly",
          "Near"
        ],
        "optsVi": [
          "Hầu hết (Hạn định từ, không + every)",
          "Gần như (Adv + every/all)",
          "Chủ yếu là (Adv)",
          "Gần (Adj/Prep)"
        ],
        "ans": 1,
        "exp": "Đứng ngay trước hạn định từ 'every' để diễn tả 'gần như mọi cửa hàng' → bắt buộc chọn trạng từ 'Almost' ('almost every'). Loại 'Most' (không viết 'most every'), 'Mostly' (chủ yếu), 'Near' (gần vị trí)."
      },
      {
        "q": "The compliance unit will monitor transaction logs _____ throughout the transition to the new banking server.",
        "qVi": "Đội tuân thủ sẽ giám sát nhật ký giao dịch _____ trong suốt quá trình chuyển đổi sang máy chủ ngân hàng mới.",
        "opts": [
          "close",
          "closing",
          "closer",
          "closely"
        ],
        "optsVi": [
          "gần (Adj/Adv khoảng cách)",
          "đang đóng (V-ing)",
          "gần hơn (So sánh hơn)",
          "chặt chẽ / sát sao (Adv)"
        ],
        "ans": 3,
        "exp": "Cụm kết hợp chuẩn TOEIC 'monitor + O + closely' (theo dõi sát sao, chặt chẽ) → chọn 'closely'. Loại 'close' (khoảng cách gần), 'closer', 'closing'."
      },
      {
        "q": "Several regional airlines have adjusted their baggage fee policies _____ in response to rising fuel prices.",
        "qVi": "Một số hãng hàng không khu vực đã điều chỉnh chính sách phí hành lý _____ nhằm ứng phó với giá nhiên liệu tăng cao.",
        "opts": [
          "late",
          "later",
          "lately",
          "latest"
        ],
        "optsVi": [
          "muộn / trễ (Adj/Adv)",
          "sau đó (Adv thời gian)",
          "gần đây (Adv đi với HTHT)",
          "mới nhất (Adj so sánh nhất)"
        ],
        "ans": 2,
        "exp": "Động từ chia Hiện tại hoàn thành ('have adjusted') kết hợp nghĩa 'gần đây' → chọn 'lately' (= recently). Loại 'late' (muộn), 'later' (sau này), 'latest' (mới nhất — tính từ)."
      },
      {
        "q": "The charitable auction raised _____ $45,000 for local vocational scholarships—surpassing last year's record.",
        "qVi": "Buổi đấu giá từ thiện đã quyên góp được _____ 45.000 đô-la cho học bổng nghề địa phương—vượt kỷ lục năm ngoái.",
        "opts": [
          "nearly",
          "near",
          "most",
          "hardly"
        ],
        "optsVi": [
          "gần / xấp xỉ (Adv + con số)",
          "gần (Prep vị trí)",
          "hầu hết (không + con số)",
          "hầu như không (ngược nghĩa vượt kỷ lục)"
        ],
        "ans": 0,
        "exp": "Đứng trước con số '$45,000' với nghĩa tích cực 'gần đạt mức 45.000 đô la' (khớp vế sau 'vượt kỷ lục năm ngoái') → chọn 'nearly'. Loại 'near' (vị trí), 'most' (không đi trước số tiền), 'hardly' (hầu như không — mâu thuẫn vế sau)."
      }
    ]
  },
  {
    "id": "tg_47",
    "order": 47,
    "level": 4,
    "unitTitle": "Chặng 4 • Đảo ngữ, Giả định cách & Bẫy 850–990 (750–990)",
    "category": "Cấu trúc câu",
    "partTag": "Part 5–6",
    "title": "Câu chẻ (It is...that), No matter how/what & However + Adj",
    "speedTip": "Mẹo 5 giây: Thấy 'It is/was + [N/Cụm giới từ] + _____' → chốt ngay 'that' (hoặc 'who' nếu nhấn người)! Thấy '_____ + Adj/Adv + S + V, S + V' (không dấu phẩy ngay sau chỗ trống!) → chọn 'However' (= No matter how)!",
    "formula": "It is/was + X + that/who + ...  |  However + Adj/Adv + S + V, ... (= No matter how)  |  No matter what/who/where/when + S + V, ...",
    "summary": "Câu chẻ nhấn mạnh và mệnh đề nhượng bộ cấu trúc 'However + Adj' / 'No matter + Wh-' là những cấu trúc nâng cao giúp bài viết thương mại nhấn mạnh trọng tâm hoặc lập luận chặt chẽ, thường xuất hiện ở 5 câu cuối Part 5.",
    "theorySections": [
      {
        "heading": "1. Câu chẻ nhấn mạnh (Cleft Sentences: It is/was ... that)",
        "bullets": [
          "Cấu trúc: It is/was + [Chủ ngữ / Tân ngữ / Trạng ngữ cần nhấn mạnh] + that + phần còn lại của câu.",
          "Khi nhấn mạnh NGƯỜI, có thể dùng 'who' hoặc 'that' (It was Ms. Ortega who redesigned the workflow); khi nhấn mạnh VẬT, THỜI GIAN, NƠI CHỐN hoặc CỤM GIỚI TỪ, BẮT BUỘC dùng 'that' (KHÔNG dùng when/where/which trong câu chẻ chuẩn!).",
          "Biến thể nhấn mạnh thời điểm: It was not until + mốc/mệnh đề + THAT + S + V (Mãi đến tận khi... thì mới...)."
        ]
      },
      {
        "heading": "2. Phân biệt 'However + Adj/Adv' (Liên từ) vs 'However,' (Trạng từ nối)",
        "bullets": [
          "However + Adj/Adv + S + V, S + V (= Dù ... đến mức nào đi nữa): KHÔNG có dấu phẩy ngay sau However; bắt buộc kéo Tính từ hoặc Trạng từ lên đứng ngay sát sau However (However busy the season becomes, ...).",
          "However, S + V (Tuy nhiên): trạng từ liên kết tách bằng dấu phẩy, không nối 2 mệnh đề bằng dấu phẩy đơn."
        ]
      },
      {
        "heading": "3. Cấu trúc 'No matter + Wh-' & Nhóm '-ever' tương đương",
        "bullets": [
          "No matter how + Adj/Adv = However + Adj/Adv.",
          "No matter what/who/which/where/when + S + V = Whatever / Whoever / Whichever / Wherever / Whenever + S + V (khi làm mệnh đề trạng ngữ nhượng bộ: No matter how small the order is, we guarantee tracking)."
        ]
      }
    ],
    "examples": [
      {
        "en": "It was the logistics coordinator <b>who</b> first noticed the discrepancy on the customs manifest.",
        "vi": "Chính điều phối viên hậu cần là người đầu tiên phát hiện ra sự chênh lệch trên bản kê khai hải quan.",
        "note": "Câu chẻ nhấn mạnh chủ ngữ chỉ người 'the logistics coordinator' → dùng 'who' (hoặc 'that')."
      },
      {
        "en": "It was not until Tuesday afternoon <b>that</b> the accounting team received the corrected invoice.",
        "vi": "Mãi cho đến chiều thứ Ba, đội kế toán mới nhận được hóa đơn đã chỉnh sửa.",
        "note": "Cấu trúc cố định 'It was not until + [thời gian] + that + S + V' (KHÔNG dùng 'when' hay 'until' ở chỗ trống thứ hai!)."
      },
      {
        "en": "<b>However</b> tight the production deadline may be, safety inspections are never skipped.",
        "vi": "Dù thời hạn sản xuất có gấp rút đến mức nào đi nữa, các khâu kiểm tra an toàn không bao giờ bị bỏ qua.",
        "note": "'However' + tính từ 'tight' + S + V tạo mệnh đề nhượng bộ nối với mệnh đề chính qua dấu phẩy."
      }
    ],
    "pitfalls": [
      {
        "wrong": "It was during the autumn trade fair when we signed our largest European distributor.",
        "right": "It was during the autumn trade fair <b>that</b> we signed our largest European distributor.",
        "exp": "Trong câu chẻ nhấn mạnh cụm trạng ngữ thời gian/nơi chốn ('It was during...'), bắt buộc dùng 'that', không dùng 'when' hay 'where'."
      },
      {
        "wrong": "No matter what rapidly technology evolves, clear customer communication remains vital.",
        "right": "<b>No matter how</b> rapidly technology evolves, clear customer communication remains vital.",
        "exp": "Đi trước trạng từ 'rapidly' (hay tính từ) phải dùng 'No matter how' (hoặc 'However'), không dùng 'No matter what'."
      }
    ],
    "quiz": [
      {
        "q": "It was not until the final round of testing _____ engineers identified the source of the battery drain.",
        "qVi": "Phải đến tận vòng thử nghiệm cuối cùng _____ các kỹ sư mới xác định được nguyên nhân gây hao pin.",
        "opts": [
          "when",
          "that",
          "which",
          "what"
        ],
        "optsVi": [
          "khi (không dùng trong câu chẻ)",
          "mới / mà (Câu chẻ: It was... that)",
          "cái mà (ĐTQH)",
          "điều mà (MĐ danh ngữ)"
        ],
        "ans": 1,
        "exp": "Cấu trúc câu chẻ nhấn mạnh thời điểm cố định: 'It was not until + [mốc thời gian] + THAT + S + V'. Không dùng 'when', 'which', hay 'what'."
      },
      {
        "q": "_____ complex the tax regulations may appear, our payroll software calculates all deductions automatically.",
        "qVi": "_____ các quy định thuế có vẻ phức tạp đến đâu đi nữa, phần mềm bảng lương của chúng tôi vẫn tự động tính toàn bộ khoản khấu trừ.",
        "opts": [
          "Whatever",
          "Despite",
          "Although",
          "However"
        ],
        "optsVi": [
          "Bất cứ gì (Whatever + N)",
          "Mặc dù (Giới từ + N)",
          "Mặc dù (Liên từ + S+V)",
          "Dù ... đến mức nào (However + Adj + S+V)"
        ],
        "ans": 3,
        "exp": "Ngay sau chỗ trống là tính từ 'complex' đứng trước S+V ('the tax regulations may appear') tạo mệnh đề nhượng bộ 'Dù phức tạp đến mức nào' → chọn 'However' (= No matter how). Loại 'Whatever' (+ N/S+V), 'Although' (+ S+V bình thường), 'Despite' (+ N)."
      },
      {
        "q": "No matter _____ route the regional shuttle takes, morning traffic near the bridge remains heavy.",
        "qVi": "Bất kể xe trung chuyển khu vực đi theo tuyến đường _____ nào, giao thông buổi sáng gần cây cầu vẫn luôn đông đúc.",
        "opts": [
          "which",
          "how",
          "who",
          "when"
        ],
        "optsVi": [
          "nào (No matter which + N)",
          "như thế nào (+ Adj/Adv)",
          "ai (chỉ người)",
          "khi nào (chỉ thời gian)"
        ],
        "ans": 0,
        "exp": "Sau chỗ trống là danh từ 'route' (tuyến đường — chọn trong các tuyến có sẵn) → 'No matter which + N' (= Dù chọn tuyến đường nào đi nữa). Loại 'how' (+ Adj/Adv), 'who' (người), 'when' (thời gian)."
      },
      {
        "q": "It is through continuous employee training _____ Vertex Manufacturing maintains its industry-leading safety record.",
        "qVi": "Chính nhờ công tác đào tạo nhân viên liên tục _____ Vertex Manufacturing duy trì được thành tích an toàn dẫn đầu ngành.",
        "opts": [
          "which",
          "where",
          "that",
          "what"
        ],
        "optsVi": [
          "cái mà (sai cấu trúc câu chẻ)",
          "nơi mà (sai cấu trúc câu chẻ)",
          "mà (Câu chẻ: It is + Prep phrase + that)",
          "điều mà (MĐ danh ngữ)"
        ],
        "ans": 2,
        "exp": "Câu chẻ nhấn mạnh cụm giới từ chỉ phương thức 'through continuous employee training' → cấu trúc 'It is + [cụm giới từ] + THAT + S + V' → chọn 'that'."
      },
      {
        "q": "_____ hard the sales representatives worked to negotiate an extension, the client opted for an earlier launch date.",
        "qVi": "_____ các nhân viên kinh doanh đã nỗ lực đàm phán gia hạn đến mức nào, khách hàng vẫn chọn ngày ra mắt sớm hơn.",
        "opts": [
          "Regardless of",
          "No matter what",
          "Even though",
          "No matter how"
        ],
        "optsVi": [
          "Bất kể (Giới từ + N)",
          "Bất kể cái gì (+ N/S+V, không + Adv)",
          "Mặc dù (+ S+V, không + Adv đầu câu)",
          "Dù ... đến mức nào (No matter how + Adv)"
        ],
        "ans": 3,
        "exp": "Sau chỗ trống là trạng từ 'hard' đặt trước S+V ('the sales representatives worked') → cấu trúc nhượng bộ 'No matter how + Adv + S + V'. Loại 'No matter what' (không đi với Adv), 'Even though' (phải viết 'Even though the sales representatives worked hard'), 'Regardless of' (+ N)."
      },
      {
        "q": "_____ department you transfer to within the group, your accumulated pension benefits remain fully intact.",
        "qVi": "_____ phòng ban nào bạn chuyển sang trong nội bộ tập đoàn, quyền lợi hưu trí tích lũy của bạn vẫn được giữ nguyên vẹn.",
        "opts": [
          "However",
          "Whichever",
          "Whoever",
          "Whenever"
        ],
        "optsVi": [
          "Dù thế nào (+ Adj/Adv)",
          "Bất cứ ... nào (Whichever + N)",
          "Bất cứ ai (chỉ người)",
          "Bất cứ khi nào (chỉ thời gian)"
        ],
        "ans": 1,
        "exp": "Trước danh từ 'department' (phòng ban trong nhóm giới hạn các phòng ban của tập đoàn) mang nghĩa 'Bất kỳ phòng ban nào bạn chuyển tới' → chọn 'Whichever'. Loại 'However' (+ Adj/Adv), 'Whoever' (người), 'Whenever' (thời gian)."
      }
    ]
  },
  {
    "id": "tg_48",
    "order": 48,
    "level": 4,
    "unitTitle": "Chặng 4 • Đảo ngữ, Giả định cách & Bẫy 850–990 (750–990)",
    "category": "Động từ",
    "partTag": "Part 5–6",
    "title": "Ngoại động từ KHÔNG dùng giới từ (discuss / attend / mention / contact / approach)",
    "speedTip": "Mẹo 5 giây: Cảnh giác bẫy dịch từng chữ tiếng Việt! Thấy 'discuss / attend / mention / contact / approach / enter / await / address / comprise / accompany' → nhận TÂN NGỮ TRỰC TIẾP, tuyệt đối LOẠI các đáp án chèn giới từ thừa (about/with/to/for)!",
    "formula": "discuss / mention / address / approach / contact / attend / enter / await / accompany / comprise + O (0 giới từ!)",
    "summary": "Người học Việt Nam rất dễ mất điểm oan ở câu hỏi ngoại động từ vì dịch theo thói quen tiếng Việt ('thảo luận về' → discuss about, 'liên hệ với' → contact with). Chuyên đề hệ thống hóa 12 ngoại động từ ETS hay bẫy nhất và các cặp nội/ngoại động từ song song.",
    "theorySections": [
      {
        "heading": "1. 12 Ngoại động từ KHÔNG kèm giới từ hay ra nhất TOEIC",
        "bullets": [
          "discuss sth (thảo luận về — KHÔNG 'discuss about') | mention sth (đề cập đến — KHÔNG 'mention about').",
          "contact / reach sb (liên hệ với — KHÔNG 'contact with') | attend an event (tham dự — KHÔNG 'attend to/at'; chú ý: 'attend to' = giải quyết/chăm sóc!).",
          "approach a deadline/problem (tiếp cận — KHÔNG 'approach to') | enter a building/market (bước vào — KHÔNG 'enter into' cho không gian vật lý; chỉ dùng 'enter into a contract').",
          "await sth (= wait for: chờ đợi) | comprise sth (= consist of: bao gồm) | accompany sb (đi cùng ai) | address an issue (giải quyết vấn đề) | exceed a target (vượt mục tiêu) | oppose a plan (phản đối)."
        ]
      },
      {
        "heading": "2. Bẫy đảo chiều: Động từ BẮT BUỘC đi với giới từ cố định",
        "bullets": [
          "explain sth TO sb (giải thích cái gì cho ai — KHÔNG viết 'explain me the policy'!).",
          "inform / notify / remind sb OF/ABOUT sth (thông báo/nhắc ai về việc gì).",
          "provide / supply / equip sb WITH sth = provide sth FOR/TO sb.",
          "comply WITH, adhere TO, participate IN, apologize FOR, account FOR, refrain FROM."
        ]
      },
      {
        "heading": "3. Phân biệt nhanh khi cùng nghĩa: Ngoại động từ vs Nội động từ + Giới từ",
        "bullets": [
          "await + N  ↔  wait FOR + N  |  comprise + N  ↔  consist OF + N.",
          "attend + N (tham dự)  ↔  participate IN + N  |  reach + N (đến nơi)  ↔  arrive AT/IN + N.",
          "Nếu SAU chỗ trống ĐÃ CÓ sẵn giới từ (ví dụ: _____ for approval / _____ in the seminar), phải chọn nội động từ (wait / participate), KHÔNG chọn ngoại động từ (await / attend)!"
        ]
      }
    ],
    "examples": [
      {
        "en": "The steering committee will <b>discuss</b> the revised expansion budget during Friday's executive session.",
        "vi": "Ban chỉ đạo sẽ thảo luận về ngân sách mở rộng sửa đổi trong phiên họp điều hành thứ Sáu.",
        "note": "'Discuss' là ngoại động từ nhận trực tiếp 'the revised expansion budget', không thêm 'about'."
      },
      {
        "en": "Should you encounter billing errors, please <b>contact</b> our customer care center immediately.",
        "vi": "Nếu bạn gặp sai sót hóa đơn, vui lòng liên hệ ngay trung tâm chăm sóc khách hàng của chúng tôi.",
        "note": "'Contact' (động từ) không đi với 'with'; chỉ khi là danh từ mới dùng 'be in contact with'."
      },
      {
        "en": "The regional warehouse is still <b>awaiting</b> final customs clearance for the autumn apparel shipment.",
        "vi": "Kho khu vực vẫn đang chờ thông quan hải quan cuối cùng cho lô hàng trang phục mùa thu.",
        "note": "'Await' (= wait for) không có giới từ 'for' đi kèm; nếu có sẵn 'for' phía sau thì mới chọn 'waiting'."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Over three hundred delegates will attend to the International Logistics Forum next month.",
        "right": "Over three hundred delegates will <b>attend</b> the International Logistics Forum next month.",
        "exp": "'Attend' (tham dự sự kiện) là ngoại động từ không dùng giới từ 'to' ('attend to' nghĩa là xử lý/chú tâm chăm sóc)."
      },
      {
        "wrong": "The instructor clearly explained the trainees how to calibrate the laser scanner.",
        "right": "The instructor clearly <b>explained to</b> the trainees how to calibrate the laser scanner.",
        "exp": "'Explain' không nhận trực tiếp tân ngữ chỉ người ngay sau nó; phải dùng 'explain to + người'."
      }
    ],
    "quiz": [
      {
        "q": "All department supervisors are required to _____ the mandatory cybersecurity briefing on Thursday morning.",
        "qVi": "Tất cả giám sát viên phòng ban được yêu cầu _____ buổi phổ biến an ninh mạng bắt buộc vào sáng thứ Năm.",
        "opts": [
          "participate",
          "arrive",
          "attend",
          "listen"
        ],
        "optsVi": [
          "tham gia (nội ĐT, thiếu 'in')",
          "đến nơi (nội ĐT, thiếu 'at')",
          "tham dự (ngoại ĐT không cần Prep)",
          "lắng nghe (nội ĐT, thiếu 'to')"
        ],
        "ans": 2,
        "exp": "Sau chỗ trống là cụm tân ngữ trực tiếp 'the mandatory cybersecurity briefing' (KHÔNG có giới từ 'in/at/to') → bắt buộc chọn ngoại động từ 'attend'. Loại 'participate' (thiếu 'in'), 'arrive' (thiếu 'at'), 'listen' (thiếu 'to')."
      },
      {
        "q": "Management is currently _____ final written confirmation from the municipal zoning board before signing the lease.",
        "qVi": "Ban lãnh đạo hiện đang _____ xác nhận chính thức bằng văn bản từ hội đồng quy hoạch thành phố trước khi ký hợp đồng thuê.",
        "opts": [
          "awaiting",
          "waiting",
          "looking",
          "depending"
        ],
        "optsVi": [
          "chờ đợi (ngoại ĐT không cần 'for')",
          "đang chờ (nội ĐT, thiếu 'for')",
          "đang tìm/nhìn (thiếu giới từ)",
          "đang phụ thuộc (thiếu 'on')"
        ],
        "ans": 0,
        "exp": "Sau chỗ trống là tân ngữ trực tiếp 'final written confirmation' (không có 'for' hay 'on') → chọn ngoại động từ 'awaiting' (= waiting for). Loại 'waiting' (thiếu 'for'), 'looking' (thiếu 'for'), 'depending' (thiếu 'on')."
      },
      {
        "q": "Please _____ the human resources office directly if you need to update your emergency contact information.",
        "qVi": "Vui lòng _____ trực tiếp văn phòng nhân sự nếu bạn cần cập nhật thông tin liên hệ khẩn cấp.",
        "opts": [
          "speak",
          "contact with",
          "communicate",
          "contact"
        ],
        "optsVi": [
          "nói chuyện (thiếu 'to/with')",
          "thừa giới từ (cấm contact with)",
          "giao tiếp (thiếu 'with')",
          "liên hệ (ngoại ĐT không cần Prep)"
        ],
        "ans": 3,
        "exp": "Sau chỗ trống là tân ngữ trực tiếp 'the human resources office' → chọn ngoại động từ 'contact' (không dùng 'contact with'). Loại 'communicate' và 'speak' vì thiếu giới từ 'with/to'."
      },
      {
        "q": "The newly assembled task force _____ twelve senior engineers representing six European subsidiaries.",
        "qVi": "Nhóm đặc nhiệm mới thành lập _____ mười hai kỹ sư cấp cao đại diện cho sáu công ty con tại châu Âu.",
        "opts": [
          "consists",
          "comprises",
          "contains of",
          "makes up of"
        ],
        "optsVi": [
          "bao gồm (nội ĐT, thiếu 'of')",
          "gồm có (ngoại ĐT không cần 'of')",
          "thừa giới từ (contain không + of)",
          "sai dạng (phải là 'is made up of')"
        ],
        "ans": 1,
        "exp": "'Comprise' (= consist of) là ngoại động từ đi thẳng với tân ngữ 'twelve senior engineers' không cần 'of'. Loại 'consists' (thiếu 'of'), 'contains of' (sai vì 'contain' không có 'of'), 'makes up of' (sai thể chủ động)."
      },
      {
        "q": "The keynote speaker spent twenty minutes _____ the logistical challenges of zero-waste packaging.",
        "qVi": "Diễn giả chính đã dành hai mươi phút _____ những thách thức hậu cần của bao bì không rác thải.",
        "opts": [
          "addressing",
          "mentioning about",
          "discussing about",
          "talking"
        ],
        "optsVi": [
          "giải quyết / đề cập (ngoại ĐT 0 Prep)",
          "thừa giới từ (mention không + about)",
          "thừa giới từ (discuss không + about)",
          "trò chuyện (nội ĐT, thiếu 'about')"
        ],
        "ans": 0,
        "exp": "Cấu trúc 'spend + time + V-ing' + tân ngữ trực tiếp 'the logistical challenges' → chọn ngoại động từ 'addressing' (giải quyết/bàn về vấn đề). Loại 'discussing about' và 'mentioning about' (thừa 'about'), 'talking' (thiếu 'about')."
      },
      {
        "q": "Before the contract renewal date _____, our account manager will schedule a comprehensive service review.",
        "qVi": "Trước khi ngày gia hạn hợp đồng _____, quản lý tài khoản của chúng tôi sẽ lên lịch đánh giá dịch vụ toàn diện.",
        "opts": [
          "arrives to",
          "approaches to",
          "approaches",
          "reaches at"
        ],
        "optsVi": [
          "sai giới từ (arrive at/in)",
          "thừa giới từ (approach không + to)",
          "đến gần (V không cần giới từ)",
          "thừa giới từ (reach không + at)"
        ],
        "ans": 2,
        "exp": "'Approach' vừa làm ngoại động từ không giới từ vừa làm nội động từ mang nghĩa 'đến gần' ('the renewal date approaches'). Ba phương án còn lại đều gắn sai giới từ thừa ('approaches to', 'arrives to', 'reaches at')."
      }
    ]
  },
  {
    "id": "tg_49",
    "order": 49,
    "level": 4,
    "unitTitle": "Chặng 4 • Đảo ngữ, Giả định cách & Bẫy 850–990 (750–990)",
    "category": "Danh từ đặc biệt",
    "partTag": "Part 5–6",
    "title": "Danh từ Không đếm được & Luôn số nhiều thương mại (equipment / premises / belongings)",
    "speedTip": "Mẹo 5 giây: Thấy equipment / furniture / luggage / merchandise / machinery / software / information / feedback / access / funding → CẤM 'a/an', CẤM thêm '-s', chia ĐT SỐ ÍT! Thấy premises / belongings / earnings / proceeds / savings / goods → chia ĐT SỐ NHIỀU!",
    "formula": "Không đếm được (0 a/an, 0 -s, V số ít): equipment, furniture, merchandise, information, access  |  Luôn số nhiều (V số nhiều): premises, belongings, earnings, proceeds",
    "summary": "Bẫy danh từ đếm được/không đếm được và danh từ luôn số nhiều là lỗi kinh điển ngay cả ở thí sinh trình độ 750+. Nắm chắc danh sách từ vựng thương mại cốt lõi giúp bạn xử lý tức thì câu hỏi mạo từ, lượng từ và hòa hợp chủ–vị.",
    "theorySections": [
      {
        "heading": "1. Danh từ Không đếm được kinh điển trong đề ETS (Chia SỐ ÍT)",
        "bullets": [
          "Nhóm vật tư & hàng hóa: equipment (thiết bị), furniture (nội thất), machinery (máy móc), merchandise (hàng hóa), luggage/baggage (hành lý), stationery (văn phòng phẩm), clothing (quần áo), software/hardware.",
          "Nhóm thông tin & tài chính: information, advice, feedback, news, research, evidence, access, funding, progress, legislation, correspondence (thư từ giao dịch).",
          "Quy tắc sắt: KHÔNG đi với 'a/an', KHÔNG thêm '-s', đi với 'much / little / a great deal of / an amount of / some / any', dùng đơn vị 'a piece of / an item of' khi cần đếm."
        ]
      },
      {
        "heading": "2. Danh từ Luôn ở dạng Số nhiều thương mại (Chia SỐ NHIỀU)",
        "bullets": [
          "premises (khuôn viên, cơ sở kinh doanh — on the premises), belongings (đồ đạc cá nhân), surroundings (môi trường xung quanh).",
          "earnings (lợi nhuận, thu nhập), proceeds (tiền thu được từ sự kiện/bán đấu giá), savings (khoản tiết kiệm), funds (nguồn quỹ), goods (hàng hóa), customs (cơ quan hải quan), congratulations, regards.",
          "Đi kèm động từ số nhiều ('The proceeds from the gala ARE donated...') và hạn định từ số nhiều ('these premises', 'personal belongings')."
        ]
      },
      {
        "heading": "3. Bẫy Danh từ tận cùng bằng '-s' nhưng lại là SỐ ÍT",
        "bullets": [
          "news (tin tức), economics (kinh tế học), logistics (hậu cần), electronics (ngành điện tử), mathematics, statistics (ngành thống kê), physics → chia động từ SỐ ÍT khi chỉ môn học/lĩnh vực!",
          "Cẩn thận: 'series', 'means', 'species', 'headquarters' giữ nguyên chữ '-s' cho cả số ít lẫn số nhiều (a new series of workshops IS... / two series ARE...)."
        ]
      }
    ],
    "examples": [
      {
        "en": "All newly purchased laboratory <b>equipment has</b> been calibrated according to ISO standards.",
        "vi": "Toàn bộ thiết bị phòng thí nghiệm mới mua đã được hiệu chuẩn theo tiêu chuẩn ISO.",
        "note": "'Equipment' không đếm được → không viết 'equipments' và chia động từ số ít 'has'."
      },
      {
        "en": "All <b>proceeds</b> from Saturday's charity auction <b>are</b> earmarked for community literacy programs.",
        "vi": "Toàn bộ tiền thu được từ buổi đấu giá từ thiện thứ Bảy được dành riêng cho các chương trình xóa mù chữ cộng đồng.",
        "note": "'Proceeds' luôn ở dạng số nhiều → chia động từ số nhiều 'are'."
      },
      {
        "en": "Visitors are kindly reminded not to leave personal <b>belongings</b> unattended on the company <b>premises</b>.",
        "vi": "Khách tham quan được nhắc nhở không để tư trang cá nhân không có người trông coi trong khuôn viên công ty.",
        "note": "Cả 'belongings' và 'premises' đều là danh từ luôn có '-s' cực phổ biến trong thông báo TOEIC."
      }
    ],
    "pitfalls": [
      {
        "wrong": "The hotel provided many useful informations about local shuttle services.",
        "right": "The hotel provided <b>much useful information</b> (hoặc a great deal of useful information) about local shuttle services.",
        "exp": "'Information' là danh từ không đếm được: không thêm '-s' và không dùng với 'many' (chỉ dùng 'much / some / a lot of')."
      },
      {
        "wrong": "Smoking is strictly prohibited anywhere on the factory premise.",
        "right": "Smoking is strictly prohibited anywhere on the factory <b>premises</b>.",
        "exp": "Nghĩa 'khuôn viên/mặt bằng cơ sở' luôn ở dạng số nhiều 'premises' (còn 'premise' số ít nghĩa là 'tiền đề lập luận')."
      }
    ],
    "quiz": [
      {
        "q": "The renovated flagship store displays seasonal _____ from more than thirty independent European designers.",
        "qVi": "Cửa hàng chủ lực sau cải tạo trưng bày _____ theo mùa từ hơn ba mươi nhà thiết kế độc lập châu Âu.",
        "opts": [
          "merchandises",
          "a merchandise",
          "many merchandise",
          "merchandise"
        ],
        "optsVi": [
          "sai số nhiều (N không đếm được)",
          "sai mạo từ 'a' (N không đếm được)",
          "sai lượng từ 'many' (dùng cho N đếm được)",
          "hàng hóa (N không đếm được chuẩn)"
        ],
        "ans": 3,
        "exp": "'Merchandise' (hàng hóa) là danh từ không đếm được: không thêm '-s', không dùng mạo từ 'a' và không đi với 'many' → chọn 'merchandise'."
      },
      {
        "q": "All net _____ from the annual corporate marathon will be donated to the regional children's hospital.",
        "qVi": "Toàn bộ _____ ròng từ giải chạy marathon doanh nghiệp hằng năm sẽ được quyên góp cho bệnh viện nhi khu vực.",
        "opts": [
          "proceed",
          "proceeds",
          "proceeding",
          "a proceed"
        ],
        "optsVi": [
          "tiến hành (V — không phải N số tiền)",
          "tiền thu được (N luôn số nhiều)",
          "đang tiến hành (V-ing)",
          "sai mạo từ + N"
        ],
        "ans": 1,
        "exp": "Danh từ thương mại mang nghĩa 'tiền thu được từ hoạt động/sự kiện' luôn ở dạng số nhiều 'proceeds' → chọn 'proceeds'."
      },
      {
        "q": "Before the relocation begins, the facilities team must verify that every piece of medical _____ properly packaged.",
        "qVi": "Trước khi việc chuyển địa điểm bắt đầu, đội cơ sở vật chất phải xác nhận rằng từng món _____ y tế đều được đóng gói đúng chuẩn.",
        "opts": [
          "equipments are",
          "equipment are",
          "equipment is",
          "equipments is"
        ],
        "optsVi": [
          "sai số nhiều + V số nhiều",
          "sai động từ số nhiều (chủ ngữ every piece)",
          "thiết bị được (N KĐĐ + V số ít)",
          "sai số nhiều 'equipments'"
        ],
        "ans": 2,
        "exp": "'Equipment' không đếm được (loại 'equipments') và chủ ngữ 'every piece of medical equipment' chia động từ SỐ ÍT → chọn 'equipment is'."
      },
      {
        "q": "Security badges must be visibly worn at all times while employees are on company _____.",
        "qVi": "Thẻ an ninh phải được đeo rõ ràng vào mọi thời điểm khi nhân viên đang ở trong _____ của công ty.",
        "opts": [
          "premises",
          "premise",
          "a premise",
          "premising"
        ],
        "optsVi": [
          "khuôn viên / cơ sở (N luôn số nhiều)",
          "tiền đề / giả thuyết (sai nghĩa)",
          "một tiền đề (sai nghĩa)",
          "sai từ loại"
        ],
        "ans": 0,
        "exp": "Cụm cố định TOEIC 'on (company) premises' (trong khuôn viên cơ sở công ty) luôn dùng danh từ số nhiều 'premises'."
      },
      {
        "q": "Because the startup received _____ constructive feedback from early adopters, it redesigned the mobile dashboard.",
        "qVi": "Vì công ty khởi nghiệp nhận được _____ phản hồi mang tính xây dựng từ nhóm người dùng đầu tiên, họ đã thiết kế lại bảng điều khiển di động.",
        "opts": [
          "many",
          "a great deal of",
          "several",
          "a few"
        ],
        "optsVi": [
          "nhiều (+ N đếm được số nhiều)",
          "rất nhiều (+ N không đếm được)",
          "một vài (+ N đếm được số nhiều)",
          "một ít (+ N đếm được số nhiều)"
        ],
        "ans": 1,
        "exp": "'Feedback' (phản hồi) là danh từ không đếm được nên chỉ đi với lượng từ dành cho N không đếm được → chọn 'a great deal of'. Loại 'many', 'several', 'a few' (chỉ đi với N đếm được số nhiều)."
      },
      {
        "q": "Quarterly _____ for the telecommunications giant exceeded analysts' projections by nearly nine percent.",
        "qVi": "_____ theo quý của tập đoàn viễn thông lớn đã vượt dự báo của các nhà phân tích gần chín phần trăm.",
        "opts": [
          "earning",
          "an earning",
          "earned",
          "earnings"
        ],
        "optsVi": [
          "việc kiếm tiền (sai — doanh thu luôn có -s)",
          "sai mạo từ + số ít",
          "đã kiếm được (V2/ed)",
          "thu nhập / lợi nhuận (N luôn số nhiều)"
        ],
        "ans": 3,
        "exp": "Trong báo cáo tài chính TOEIC, danh từ mang nghĩa 'lợi nhuận / thu nhập doanh nghiệp' luôn dùng dạng số nhiều 'earnings' ('quarterly earnings'). Chọn 'earnings'."
      }
    ]
  },
  {
    "id": "tg_50",
    "order": 50,
    "level": 4,
    "unitTitle": "Chặng 4 • Đảo ngữ, Giả định cách & Bẫy 850–990 (750–990)",
    "category": "Tổng ôn 850–990",
    "partTag": "Part 5–6",
    "title": "Tổng ôn 15 Bẫy Kinh điển Part 5–6 mức 850–990",
    "speedTip": "Mẹo 5 giây 900+: Trước khi khoanh bất kỳ câu khó nào, chạy nhanh bộ lọc 4 bước: (1) Đếm Động từ chính chia thì, (2) Soi Chủ–Bị động & Giới từ sau chỗ trống, (3) Quét dấu hiệu Đảo ngữ/Giả định, (4) Chốt bẫy nghĩa từ đồng gốc!",
    "formula": "Bộ lọc 4 bước: [1. Đếm ĐT chính] → [2. Soi O/Prep & S-V] → [3. Đảo ngữ/Giả định] → [4. Bẫy từ loại -al/-ive & Trạng từ -ly]",
    "summary": "Chuyên đề chốt hạ toàn bộ lộ trình 50 bài ngữ pháp TOEIC, cô đọng 15 cạm bẫy phân hóa điểm 850–990 phổ biến nhất của đề ETS thực chiến. Hoàn thành 100% bài kiểm tra tổng hợp này xác nhận bạn đã đủ phản xạ ngữ pháp cho mục tiêu 900+.",
    "theorySections": [
      {
        "heading": "1. Top 5 Bẫy Cấu trúc Câu (Đảo ngữ, Giả định, Mệnh đề)",
        "bullets": [
          "Bẫy #1 — Đảo ngữ điều kiện mất 'If': Should + S + V-bare | Were + S + to-V | Had + S + V3 (phủ định đặt 'not' sau S).",
          "Bẫy #2 — Đảo ngữ phủ định & Only: Never/Rarely/Not only + Trợ ĐT + S + V; Only after/when + mệnh đề phụ, Trợ ĐT + S + V (đảo vế chính).",
          "Bẫy #3 — Thức Giả định (Subjunctive): suggest/insist/require/mandatory + that + S + (not) + V-bare / be V3 (cấm chia -s/is!).",
          "Bẫy #4 — Mệnh đề Danh ngữ làm chủ ngữ & 'whoever': That + S+V + V(số ít); to + whoever + V (làm chủ ngữ của vế sau).",
          "Bẫy #5 — Câu chẻ nhấn mạnh: It is/was + [N/Cụm giới từ/not until...] + THAT + S + V (không dùng when/where)."
        ]
      },
      {
        "heading": "2. Top 5 Bẫy Động từ & Phân từ",
        "bullets": [
          "Bẫy #6 — 1 câu đơn = 1 động từ chính: còn lại bổ nghĩa cho N phải rút gọn V-ing (có O/nội ĐT) hoặc V3/ed (bị động).",
          "Bẫy #7 — Phân từ đầu câu & Mệnh đề trạng ngữ rút gọn: luôn chiếu Chủ ngữ SAU dấu phẩy (Designed for..., Once approved...).",
          "Bẫy #8 — Ngoại động từ 0 giới từ: discuss, attend, mention, contact, approach, await, comprise, address + O trực tiếp.",
          "Bẫy #9 — Động từ 5 thành phần & Sai khiến: make/keep/find/consider + O + Adj; have/get + sth + V3/ed; get + sb + to-V.",
          "Bẫy #10 — Cấm 'will' trong mệnh đề thời gian/điều kiện (when/once/if/before/until + HTĐ) & Tương lai hoàn thành với 'by + mốc TL'."
        ]
      },
      {
        "heading": "3. Top 5 Bẫy Từ loại, Giới từ & Từ vựng đồng gốc",
        "bullets": [
          "Bẫy #11 — Giới từ vs Liên từ vs Trạng từ nối: despite/due to/prior to (+ N/V-ing) ≠ although/because (+ S+V) ≠ however/therefore (sau dấu . / ; trước dấu ,).",
          "Bẫy #12 — Danh từ đuôi -al/-ive giả tính từ: proposal, renewal, approval, manual, initiative, representative, objective, alternative.",
          "Bẫy #13 — Tính từ đồng gốc dễ nhầm: economic/economical, considerable/considerate, reliable/reliant, confident/confidential, respective/respectful.",
          "Bẫy #14 — Trạng từ đổi nghĩa khi thêm -ly: hard/hardly, late/lately, high/highly, near/nearly, close/closely, most/almost.",
          "Bẫy #15 — Danh từ không đếm được (equipment, merchandise, information, feedback) & luôn số nhiều (premises, proceeds, earnings, belongings)."
        ]
      }
    ],
    "examples": [
      {
        "en": "<b>Had</b> the procurement office notified suppliers earlier, the revised <b>proposal</b> would have received unanimous <b>approval</b>.",
        "vi": "Giá mà phòng mua sắm thông báo sớm hơn cho các nhà cung cấp, bản đề xuất sửa đổi hẳn đã nhận được sự phê duyệt nhất trí.",
        "note": "Kết hợp Đảo ngữ Loại 3 ('Had...') với 2 danh từ đuôi '-al' ('proposal', 'approval')."
      },
      {
        "en": "The auditor insisted that every regional branch <b>retain</b> original receipts, <b>however</b> minor the expense may appear.",
        "vi": "Kiểm toán viên yêu cầu mọi chi nhánh khu vực phải lưu giữ hóa đơn gốc, dù khoản chi phí có vẻ nhỏ đến đâu.",
        "note": "Kết hợp Thức Giả định ('insisted that ... retain') và mệnh đề nhượng bộ ('however + Adj + S + V')."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Thấy từ quen mắt ở đáp án A liền chọn ngay mà không kiểm tra động từ chính hay dấu câu phía sau.",
        "right": "Luôn dành 2 giây cuối rà soát <b>động từ chia thì, giới từ đi kèm và chủ ngữ sau dấu phẩy</b> trước khi chốt đáp án.",
        "exp": "Ở mức 850–990, phần lớn câu sai không phải do thiếu kiến thức mà do sập bẫy phản xạ vội ở 1 chi tiết nhỏ (thiếu 'to', thừa 'about', quên chia nguyên mẫu giả định)."
      }
    ],
    "quiz": [
      {
        "q": "_____ the quality-control engineers conducted one additional stress test, the faulty seal would have been detected before shipment.",
        "qVi": "_____ các kỹ sư kiểm soát chất lượng thực hiện thêm một bài kiểm tra chịu lực nữa, lỗi mối hàn hẳn đã được phát hiện trước khi xuất xưởng.",
        "opts": [
          "Had",
          "Were",
          "Should",
          "If"
        ],
        "optsVi": [
          "Giá mà (Đảo ngữ ĐK loại 3: Had + S + V3)",
          "Nếu như (Đảo ngữ ĐK loại 2)",
          "Nếu có (Đảo ngữ ĐK loại 1)",
          "Nếu (thiếu trợ ĐT 'had')"
        ],
        "ans": 0,
        "exp": "Bẫy #1 (Đảo ngữ Điều kiện Loại 3): Mệnh đề chính có 'would have been detected' và sau chủ ngữ là phân từ 'conducted' → chọn 'Had' (= If the quality-control engineers had conducted...)."
      },
      {
        "q": "The regulatory agency mandated that all newly manufactured medical scanners _____ rigorous radiation screening prior to sale.",
        "qVi": "Cơ quan quản lý bắt buộc tất cả máy quét y tế mới sản xuất phải _____ quy trình sàng lọc bức xạ nghiêm ngặt trước khi bán ra.",
        "opts": [
          "undergoes",
          "underwent",
          "undergo",
          "undergoing"
        ],
        "optsVi": [
          "trải qua (V chia số ít)",
          "đã trải qua (V2/ed)",
          "trải qua (V-bare thức giả định)",
          "đang trải qua (V-ing)"
        ],
        "ans": 2,
        "exp": "Bẫy #3 (Thức Giả định): Động từ 'mandated that' (yêu cầu bắt buộc) kích hoạt thức giả định → chọn nguyên mẫu 'undergo' bất kể động từ chính ở thì quá khứ."
      },
      {
        "q": "All customer inquiries submitted through the portal are routed automatically to _____ is on duty in the corresponding time zone.",
        "qVi": "Mọi yêu cầu của khách hàng gửi qua cổng thông tin đều được định tuyến tự động đến _____ đang trực ở múi giờ tương ứng.",
        "opts": [
          "whomever",
          "whoever",
          "whose",
          "whatever"
        ],
        "optsVi": [
          "bất cứ ai (tân ngữ)",
          "bất cứ ai (chủ ngữ MĐ danh ngữ)",
          "của ai (sở hữu)",
          "bất cứ thứ gì (chỉ vật)"
        ],
        "ans": 1,
        "exp": "Bẫy #4 (Mệnh đề danh ngữ sau giới từ): Cả mệnh đề là tân ngữ của 'to', còn bên trong mệnh đề chỗ trống làm CHỦ NGỮ cho động từ 'is on duty' → chọn 'whoever' (không phải 'whomever')."
      },
      {
        "q": "Only after the independent audit confirmed full regulatory compliance _____ to release the final installment of the grant.",
        "qVi": "Chỉ sau khi cuộc kiểm toán độc lập xác nhận tuân thủ đầy đủ quy định _____ giải ngân đợt cuối cùng của khoản tài trợ.",
        "opts": [
          "the foundation agreed",
          "agreed the foundation",
          "has the foundation agreed",
          "did the foundation agree"
        ],
        "optsVi": [
          "trật tự xuôi (chưa đảo ngữ)",
          "đảo sai (thiếu trợ ĐT did)",
          "lệch thì (HTHT không khớp 'confirmed')",
          "quỹ mới đồng ý (đảo did + S + V-bare)"
        ],
        "ans": 3,
        "exp": "Bẫy #2 (Đảo ngữ với 'Only after'): Mệnh đề phụ sau 'Only after' giữ nguyên trật tự ('confirmed' — quá khứ đơn), và MỆNH ĐỀ CHÍNH phải đảo trợ động từ quá khứ → chọn 'did the foundation agree'."
      },
      {
        "q": "Because the flagship store's lease expires next quarter, executives are reviewing several viable _____ in the financial district.",
        "qVi": "Vì hợp đồng thuê cửa hàng chủ lực hết hạn vào quý tới, ban giám đốc đang xem xét một vài _____ khả thi tại khu tài chính.",
        "opts": [
          "alternate",
          "alternatively",
          "alternatives",
          "alternating"
        ],
        "optsVi": [
          "xen kẽ / thay phiên (V/Adj)",
          "thay vào đó (Adv)",
          "phương án thay thế (N số nhiều đuôi -ive)",
          "đang luân phiên (V-ing)"
        ],
        "ans": 2,
        "exp": "Bẫy #12 (Danh từ đuôi '-ive'): Sau 'several viable' (lượng từ số nhiều + tính từ) cần một danh từ số nhiều mang nghĩa 'các phương án/địa điểm thay thế khả thi' → chọn 'alternatives'."
      },
      {
        "q": "Despite working _____ with three external logistics consultants, the retailer still found the new customs rules difficult to navigate.",
        "qVi": "Mặc dù đã phối hợp _____ với ba đơn vị tư vấn hậu cần bên ngoài, nhà bán lẻ vẫn thấy các quy định hải quan mới khó xoay xở.",
        "opts": [
          "closely",
          "close",
          "nearly",
          "hardly"
        ],
        "optsVi": [
          "chặt chẽ / sát sao (Adv)",
          "gần (Adj/Adv vị trí)",
          "gần như (Adv mức độ)",
          "hầu như không (Adv phủ định)"
        ],
        "ans": 0,
        "exp": "Bẫy #14 (Trạng từ dễ nhầm): Cụm kết hợp 'work closely with' (phối hợp chặt chẽ với) + chú ý câu kết hợp sẵn cấu trúc 'find + O + Adj' ('found the new customs rules difficult') → chọn 'closely'."
      }
    ]
  },
  {
    "id": "tg_51",
    "order": 51,
    "level": 2,
    "unitTitle": "Chặng 2 • Bị động, Hòa hợp S–V, To-V/V-ing & Liên từ (350–550)",
    "category": "Giới từ & Collocations",
    "partTag": "Part 5–6",
    "title": "Collocations Giới từ theo Động từ & Tính từ (comply with / adhere to / eligible for / exempt from)",
    "speedTip": "Mẹo 5 giây: Gặp 4 đáp án là 4 giới từ đơn (with / to / for / from / in / of) → khoanh tròn NGAY Động từ hoặc Tính từ đứng sát trước chỗ trống và khớp đúng cặp cố định ETS!",
    "formula": "comply with | adhere/conform to | eligible/responsible/accountable for | exempt from | proficient/specialize in | familiar/associated with",
    "summary": "Trong TOEIC Part 5–6, có một nhóm câu hỏi giới từ KHÔNG thể dịch từng chữ từ tiếng Việt sang tiếng Anh mà phải nhớ theo cụm kết hợp cố định (Collocations) đi kèm Động từ và Tính từ công sở. Học thuộc 15 cụm tần suất cao giúp bạn chốt đáp án chính xác trong 3 giây.",
    "theorySections": [
      {
        "heading": "1. Nhóm Động từ + Giới từ cố định tần suất cao",
        "bullets": [
          "comply with + N = abide by + N = conform to + N = adhere to + N (tuân thủ quy định, tiêu chuẩn, chính sách).",
          "rely on / depend on (phụ thuộc vào); specialize in (chuyên về lĩnh vực); inquire about (hỏi thăm thông tin về); account for (chiếm tỷ lệ / giải thích cho).",
          "contribute to / lead to / object to / refer to + N hoặc V-ing (chú ý 'to' ở đây là giới từ, không đi với V-bare)."
        ]
      },
      {
        "heading": "2. Nhóm Tính từ + Giới từ cố định chuẩn công sở ETS",
        "bullets": [
          "be eligible for + N (đủ điều kiện hưởng quyền lợi/học bổng/trợ cấp) — phân biệt với 'be eligible to + V' (đủ điều kiện làm gì).",
          "be exempt from + N/V-ing (được miễn trừ thuế, lệ phí, nghĩa vụ); be free from/of (không chứa, thoát khỏi).",
          "be proficient in + kỹ năng/ngôn ngữ (thành thạo); be familiar with (quen thuộc với); be associated with (gắn liền với); be responsible/accountable for (chịu trách nhiệm về); be capable of + V-ing (có khả năng)."
        ]
      },
      {
        "heading": "3. Bẫy đổi giới từ giữa các từ đồng nghĩa",
        "bullets": [
          "Cùng mang nghĩa 'tuân thủ', nhưng 'comply' đi với WITH, còn 'adhere' và 'conform' bắt buộc đi với TO.",
          "Cùng mang nghĩa 'quan tâm / liên quan', nhưng 'familiar / satisfied / pleased / associated' đi với WITH, còn 'dedicated / committed / accustomed' đi với TO."
        ]
      }
    ],
    "examples": [
      {
        "en": "All manufacturing plants must <b>comply with</b> the revised environmental safety standards.",
        "vi": "Tất cả nhà máy sản xuất phải tuân thủ các tiêu chuẩn an toàn môi trường sửa đổi.",
        "note": "Cụm động từ cố định 'comply with' (tuân thủ); tuyệt đối không dùng 'comply to' hay 'comply for'."
      },
      {
        "en": "Full-time employees with over one year of service are <b>eligible for</b> annual tuition reimbursement.",
        "vi": "Nhân viên toàn thời gian có trên một năm thâm niên đủ điều kiện hưởng khoản hoàn trả học phí hằng năm.",
        "note": "Sau chỗ trống là cụm danh từ 'annual tuition reimbursement' → dùng 'eligible for'."
      },
      {
        "en": "Registered nonprofit organizations are <b>exempt from</b> paying municipal property taxes.",
        "vi": "Các tổ chức phi lợi nhuận đã đăng ký được miễn nộp thuế tài sản của thành phố.",
        "note": "'be exempt from + N/V-ing' (được miễn trừ khỏi nghĩa vụ nào đó)."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Every contractor must adhere with the security guidelines outlined in the handbook.",
        "right": "Every contractor must <b>adhere to</b> the security guidelines outlined in the handbook.",
        "exp": "'comply' đi với 'with', nhưng 'adhere' và 'conform' bắt buộc đi với giới từ 'to'."
      },
      {
        "wrong": "Applicants must be proficient on spreadsheet modeling and financial forecasting.",
        "right": "Applicants must be <b>proficient in</b> spreadsheet modeling and financial forecasting.",
        "exp": "Tính từ 'proficient' (thành thạo) kết hợp chuẩn với giới từ 'in' (hoặc 'at'), không dùng 'on'."
      }
    ],
    "quiz": [
      {
        "q": "All regional warehouses must strictly comply _____ the updated fire-prevention regulations issued by the city.",
        "qVi": "Tất cả nhà kho khu vực phải tuân thủ nghiêm ngặt _____ các quy định phòng cháy chữa cháy cập nhật do thành phố ban hành.",
        "opts": [
          "to",
          "with",
          "for",
          "from"
        ],
        "optsVi": [
          "với / tới (đi với adhere/conform)",
          "với (cụm cố định comply with)",
          "cho (đi với eligible/responsible)",
          "khỏi (đi với exempt/refrain)"
        ],
        "ans": 1,
        "exp": "Cụm kết hợp bắt buộc trong TOEIC là 'comply with + N' (tuân thủ quy định). Loại 'to' (dùng cho adhere to / conform to), 'for' và 'from'."
      },
      {
        "q": "Part-time associates who log more than twenty hours per week are eligible _____ the company's dental insurance plan.",
        "qVi": "Nhân viên bán thời gian làm việc trên hai mươi giờ mỗi tuần đủ điều kiện _____ gói bảo hiểm nha khoa của công ty.",
        "opts": [
          "for",
          "in",
          "with",
          "from"
        ],
        "optsVi": [
          "cho / hưởng (cụm eligible for + N)",
          "trong (đi với proficient/specialize)",
          "với (đi với familiar/comply)",
          "khỏi (đi với exempt)"
        ],
        "ans": 0,
        "exp": "Cấu trúc 'be eligible for + N' (đủ điều kiện hưởng quyền lợi gì). Vì sau chỗ trống là cụm danh từ 'the company's dental insurance plan' nên chọn 'for'."
      },
      {
        "q": "Temporary exhibition booths operating for fewer than three days are exempt _____ the municipal licensing fee.",
        "qVi": "Các gian hàng triển lãm tạm thời hoạt động dưới ba ngày được miễn _____ lệ phí cấp phép của thành phố.",
        "opts": [
          "of",
          "to",
          "from",
          "with"
        ],
        "optsVi": [
          "của (đi với capable/aware)",
          "tới (đi với subject/committed)",
          "khỏi (cụm exempt from + N)",
          "với (đi với comply/associated)"
        ],
        "ans": 2,
        "exp": "Cụm tính từ cố định 'be exempt from + N/V-ing' mang nghĩa 'được miễn trừ khỏi thuế/phí/quy định'. Chọn 'from'."
      },
      {
        "q": "Candidates applying for the senior analyst position should be highly proficient _____ enterprise database software.",
        "qVi": "Các ứng viên nộp hồ sơ vào vị trí chuyên viên phân tích cấp cao nên rất thành thạo _____ phần mềm cơ sở dữ liệu doanh nghiệp.",
        "opts": [
          "on",
          "for",
          "from",
          "in"
        ],
        "optsVi": [
          "trên (đi với rely/depend)",
          "cho (đi với eligible/qualified)",
          "từ / khỏi (đi với exempt)",
          "trong / về (cụm proficient in)"
        ],
        "ans": 3,
        "exp": "Tính từ 'proficient' (thành thạo kỹ năng, ngôn ngữ, công cụ) đi với giới từ 'in' ('proficient in enterprise database software'). Loại 'on', 'for', 'from'."
      },
      {
        "q": "External auditors are expected to adhere _____ strict confidentiality standards throughout the annual review.",
        "qVi": "Các kiểm toán viên bên ngoài được yêu cầu tuân theo _____ các tiêu chuẩn bảo mật nghiêm ngặt trong suốt đợt rà soát thường niên.",
        "opts": [
          "with",
          "to",
          "by",
          "for"
        ],
        "optsVi": [
          "với (đi với comply, không đi adhere)",
          "theo (cụm cố định adhere to)",
          "bởi / theo (đi với abide by)",
          "cho (đi với account for)"
        ],
        "ans": 1,
        "exp": "Động từ 'adhere' (tuân thủ, bám sát) luôn đi với giới từ 'to' ('adhere to standards'). Đừng nhầm với 'comply with' hay 'abide by'."
      },
      {
        "q": "Before leading client onboarding sessions independently, new hires must become thoroughly familiar _____ our billing workflow.",
        "qVi": "Trước khi tự phụ trách các buổi hướng dẫn khách hàng mới, nhân viên mới phải nắm thật vững _____ quy trình xuất hóa đơn của chúng tôi.",
        "opts": [
          "with",
          "to",
          "for",
          "in"
        ],
        "optsVi": [
          "với (cụm familiar with + N)",
          "đối với (familiar to sb = quen thuộc với ai)",
          "cho (sai cụm)",
          "trong (đi với proficient in)"
        ],
        "ans": 0,
        "exp": "Cấu trúc 'sb + be familiar with + sth' (ai đó am hiểu/quen thuộc với cái gì). Ngược lại 'sth + be familiar to + sb'. Ở đây chủ ngữ là 'new hires' (người) → chọn 'with'."
      }
    ]
  },
  {
    "id": "tg_52",
    "order": 52,
    "level": 2,
    "unitTitle": "Chặng 2 • Bị động, Hòa hợp S–V, To-V/V-ing & Liên từ (350–550)",
    "category": "Câu hỏi & Phản xạ",
    "partTag": "Part 2 & 5",
    "title": "Câu hỏi Đuôi (Tag Questions), Phủ định kép & Phản xạ Part 2",
    "speedTip": "Mẹo 5 giây: Câu hỏi đuôi theo nguyên tắc TRÁI DẤU (Khẳng định → Phủ định; có never/hardly/rarely/seldom → đuôi KHẲNG ĐỊNH). Với câu hỏi phủ định Part 2, trả lời Yes/No theo SỰ THẬT, tuyệt đối không dịch kiểu Việt!",
    "formula": "S + V(+), trợ ĐT(-) + S?  |  S + hardly/rarely + V, trợ ĐT(+) + S?  |  Let's ..., shall we?  |  Tránh phủ định kép (never/hardly + any)",
    "summary": "Câu hỏi đuôi (Tag Questions) và câu hỏi phủ định (Negative Questions) chiếm tỷ trọng lớn trong Listening Part 2 đồng thời xuất hiện bẫy phủ định kép ở Reading Part 5. Chuyên đề giúp bạn làm chủ ngữ pháp trợ động từ đuôi và phản xạ chọn câu trả lời gián tiếp chuẩn ETS.",
    "theorySections": [
      {
        "heading": "1. Quy tắc Trái dấu & Trợ động từ trong Câu hỏi Đuôi",
        "bullets": [
          "Mệnh đề chính KHẲNG ĐỊNH → đuôi PHỦ ĐỊNH rút gọn (is → isn't, will → won't, has V3 → hasn't, V2 → didn't, Vs → doesn't). Mệnh đề chính PHỦ ĐỊNH → đuôi KHẲNG ĐỊNH.",
          "Chủ ngữ ở phần đuôi BẮT BUỘC phải đổi thành Đại từ nhân xưng (the branch → it, Ms. Park → she, the reports → they, there is → isn't there).",
          "Trường hợp đặc biệt: Let's + V → shall we?; Câu mệnh lệnh (Please send...) → will you?; I am → aren't I?; Everything/Nothing → it; Everyone/Nobody → they."
        ]
      },
      {
        "heading": "2. Bẫy Từ bán phủ định & Quy tắc Cấm Phủ định kép",
        "bullets": [
          "Các từ mang nghĩa phủ định ngầm: hardly, rarely, seldom, barely, scarcely, never, little, few, nobody, nothing → mệnh đề chính đã mang nghĩa PHỦ ĐỊNH nên câu hỏi đuôi PHẢI ở dạng KHẲNG ĐỊNH (Ms. Chen rarely travels, does she?).",
          "Cấm phủ định kép trong Part 5: đã có not / never / hardly / neither / without thì phía sau dùng ANY / EVER / ANYTHING, tuyệt đối không viết 'hardly no' hay 'doesn't contain no'."
        ]
      },
      {
        "heading": "3. Chiến thuật Phản xạ Câu hỏi Đuôi & Phủ định trong Listening Part 2",
        "bullets": [
          "Quy tắc Yes/No theo SỰ THẬT: 'Didn't you email the invoice?' — Nếu ĐÃ gửi: 'Yes, I sent it at noon' (không nói 'No, I sent it'); Nếu CHƯA gửi: 'No, I'm finishing it now'.",
          "Trong đề TOEIC mới, trên 50% đáp án đúng Part 2 cho Tag/Negative Question là câu trả lời GIÁN TIẾP (đính chính nhẹ với 'Actually...', chuyển người khác 'Ask...', hoặc nêu lý do) và loại ngay đáp án lặp từ đồng âm."
        ]
      }
    ],
    "examples": [
      {
        "en": "The finance committee approved the travel budget yesterday, <b>didn't it</b>?",
        "vi": "Ủy ban tài chính đã phê duyệt ngân sách công tác hôm qua, phải không?",
        "note": "Động từ quá khứ khẳng định 'approved' → mượn 'didn't'; chủ ngữ 'the finance committee' (tổ chức số ít) → 'it'."
      },
      {
        "en": "Our regional office <b>hardly</b> ever experiences network outages, <b>does it</b>?",
        "vi": "Văn phòng khu vực của chúng ta hầu như chẳng bao giờ bị mất mạng, đúng không?",
        "note": "'hardly' mang nghĩa phủ định nên phần đuôi phải là khẳng định 'does it'."
      },
      {
        "en": "Q: Haven't the exhibition brochures arrived yet? — A: <b>Actually, the printer called to say they'll be here at two.</b>",
        "vi": "Hỏi: Tờ rơi triển lãm vẫn chưa tới sao? — Đáp: Thực ra nhà in vừa gọi báo hai giờ họ sẽ giao tới.",
        "note": "Phản xạ chuẩn Part 2: câu trả lời gián tiếp cung cấp thông tin cập nhật thay vì chỉ đáp Yes/No máy móc."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Mr. Sato seldom works on weekends, doesn't he?",
        "right": "Mr. Sato seldom works on weekends, <b>does he</b>?",
        "exp": "'seldom' (hiếm khi) đã mang nghĩa phủ định, nên câu hỏi đuôi bắt buộc ở dạng khẳng định 'does he'."
      },
      {
        "wrong": "The updated safety manual does not include no emergency maps.",
        "right": "The updated safety manual does not include <b>any</b> emergency maps.",
        "exp": "Không dùng phủ định kép ('does not' + 'no') trong tiếng Anh chuẩn TOEIC; phải đổi thành 'any'."
      }
    ],
    "quiz": [
      {
        "q": "The procurement office finalized the revised supplier list yesterday afternoon, _____?",
        "qVi": "Phòng mua hàng đã chốt danh sách nhà cung cấp sửa đổi vào chiều hôm qua, _____?",
        "opts": [
          "isn't it",
          "didn't it",
          "hasn't it",
          "doesn't it"
        ],
        "optsVi": [
          "phải không (sai trợ ĐT 'to be')",
          "phải không (trợ ĐT QKĐ phủ định)",
          "chưa phải không (sai thì HTHT)",
          "phải không (sai thì HTĐ)"
        ],
        "ans": 1,
        "exp": "Động từ chính 'finalized' chia Quá khứ đơn ở thể khẳng định và chủ ngữ 'the procurement office' là danh từ số ít chỉ đơn vị → đuôi phủ định dùng 'didn't it'."
      },
      {
        "q": "Ms. Chen rarely misses the Monday morning operations briefing, _____?",
        "qVi": "Bà Chen hiếm khi vắng mặt trong buổi họp giao ban vận hành sáng thứ Hai, _____?",
        "opts": [
          "doesn't she",
          "isn't she",
          "does she",
          "did she"
        ],
        "optsVi": [
          "phải không (sai vì trùng phủ định)",
          "phải không (sai trợ ĐT 'to be')",
          "đúng không (trợ ĐT HTĐ khẳng định)",
          "đúng không (sai thì quá khứ)"
        ],
        "ans": 2,
        "exp": "Trạng từ 'rarely' (hiếm khi) mang nghĩa phủ định ngầm, còn 'misses' chia Hiện tại đơn → phần đuôi phải ở dạng KHẲNG ĐỊNH hiện tại đơn 'does she'."
      },
      {
        "q": "Let's double-check the audiovisual equipment in Auditorium B before the keynote guests arrive, _____?",
        "qVi": "Chúng ta hãy kiểm tra kỹ thiết bị nghe nhìn tại Hội trường B trước khi các khách mời diễn giả tới, _____?",
        "opts": [
          "shall we",
          "will you",
          "don't we",
          "aren't we"
        ],
        "optsVi": [
          "được không (đuôi chuẩn của Let's)",
          "nhé (dùng cho câu mệnh lệnh)",
          "phải không (sai mẫu Let's)",
          "phải không (sai trợ ĐT)"
        ],
        "ans": 0,
        "exp": "Câu đề nghị bắt đầu bằng 'Let's + V-bare' luôn có câu hỏi đuôi cố định là 'shall we?'."
      },
      {
        "q": "Because the technicians ran a seamless overnight backup, the transition caused _____ disruption to morning client calls.",
        "qVi": "Nhờ các kỹ thuật viên sao lưu xuyên đêm trơn tru, quá trình chuyển đổi hầu như không gây ra _____ gián đoạn nào cho các cuộc gọi khách hàng buổi sáng.",
        "opts": [
          "hardly no",
          "not hardly",
          "hardly any",
          "never no"
        ],
        "optsVi": [
          "sai phủ định kép (hardly + no)",
          "sai phủ định kép (not + hardly)",
          "hầu như không chút nào (chuẩn ngữ pháp)",
          "sai phủ định kép (never + no)"
        ],
        "ans": 2,
        "exp": "Quy tắc cấm phủ định kép: 'hardly' tự nó đã mang nghĩa phủ định nên kết hợp chuẩn với 'any' ('hardly any disruption'). Loại A, B, D vì đều phạm lỗi phủ định kép."
      },
      {
        "q": "[Phản xạ Part 2] 'Didn't the express courier drop off the prototype samples this morning?' — '_____'",
        "qVi": "[Phản xạ Part 2] 'Nhân viên chuyển phát nhanh sáng nay không giao mẫu nguyên mẫu tới sao?' — '_____'",
        "opts": [
          "Yes, I placed the sealed box on your desk an hour ago.",
          "No, the samples were dropped off early this morning.",
          "Yes, we haven't received any delivery from them yet.",
          "A morning express train departs from Platform 4."
        ],
        "optsVi": [
          "Có chứ, tôi đã đặt chiếc hộp niêm phong trên bàn bạn một giờ trước. (Đúng quy tắc Yes/No)",
          "Sai logic (đã giao mà lại đáp No)",
          "Sai logic (chưa nhận mà lại đáp Yes)",
          "Bẫy lặp từ đồng âm (morning express)"
        ],
        "ans": 0,
        "exp": "Với câu hỏi phủ định Part 2, trả lời dựa theo SỰ THẬT: đã giao rồi → 'Yes, I placed the sealed box on your desk...'. Loại B và C vì tự mâu thuẫn Yes/No, loại D vì bẫy lặp từ 'morning express'."
      },
      {
        "q": "[Phản xạ Part 2] 'You're representing our division at the Frankfurt trade fair next Tuesday, aren't you?' — '_____'",
        "qVi": "[Phản xạ Part 2] 'Bạn sẽ đại diện bộ phận chúng ta dự hội chợ thương mại Frankfurt thứ Ba tới, phải không?' — '_____'",
        "opts": [
          "The trade agreement was fair to both parties.",
          "Actually, Mr. Patel is flying out in my place this year.",
          "Next Tuesday is the fifteenth of the month.",
          "Yes, I represented the division three years ago."
        ],
        "optsVi": [
          "Bẫy lặp từ đồng âm (trade / fair)",
          "Thực ra ông Patel sẽ bay đi thay tôi năm nay. (Đáp án gián tiếp chuẩn Part 2)",
          "Lạc đề (chỉ nêu ngày dương lịch)",
          "Lệch thì (hỏi tương lai nhưng đáp quá khứ)"
        ],
        "ans": 1,
        "exp": "Dạng đáp án chuẩn ETS Part 2 cho câu hỏi đuôi là câu đính chính gián tiếp mở đầu bằng 'Actually...'. Loại A (bẫy lặp từ 'trade/fair'), C (không trả lời ý chính), D (sai thì quá khứ)."
      }
    ]
  },
  {
    "id": "tg_53",
    "order": 53,
    "level": 2,
    "unitTitle": "Chặng 2 • Bị động, Hòa hợp S–V, To-V/V-ing & Liên từ (350–550)",
    "category": "Thực hành Part 6",
    "partTag": "Part 6",
    "title": "Thực hành Part 6 Cơ bản: Đoạn văn 4 lỗ trống (Email & Thông báo)",
    "speedTip": "Mẹo 5 giây Part 6: Đọc lướt tiêu đề Email/Thông báo trước để nắm Bối cảnh & Mốc thời gian; giải nhanh 3 lỗ trống ngữ pháp/từ vựng trước, rồi ghép câu trước + câu sau để khóa chắc câu điền cả câu!",
    "formula": "Bước 1: Đọc From/To/Subject → Bước 2: Chốt Từ loại / Thì / Giới từ theo mạch đoạn → Bước 3: Điền câu bằng 3 neo (Từ chỉ định + Logic + Thì)",
    "summary": "TOEIC Part 6 yêu cầu hoàn thiện 4 lỗ trống liền mạch trong cùng một văn bản công sở (Email nội bộ, Thông báo, Thư mời), trong đó luôn có đúng 1 câu điền cả câu hoàn chỉnh. Chuyên đề này giúp bạn thực hành trực tiếp trên đoạn văn 4 lỗ trống trọn vẹn như đề thi thật.",
    "theorySections": [
      {
        "heading": "1. Cấu trúc chuẩn 4 lỗ trống trong một đoạn Part 6",
        "bullets": [
          "Mỗi bài đọc Part 6 gồm 4 câu hỏi đan xen: (1) Từ loại / Danh từ ghép, (2) Chia thì hoặc Chủ–Bị động bám theo mốc thời gian của đoạn, (3) Giới từ / Từ vựng / Từ nối phù hợp ngữ cảnh, và (4) Điền 1 câu hoàn chỉnh.",
          "Khác với Part 5 chỉ cần đọc 1 câu đơn, ở Part 6 dấu hiệu chia thì hoặc đại từ tham chiếu thường nằm ở câu TRƯỚC hoặc câu SAU lỗ trống."
        ]
      },
      {
        "heading": "2. Chiến thuật xử lý câu Điền câu hoàn chỉnh ở mức Cơ bản",
        "bullets": [
          "Đọc kỹ câu ngay TRƯỚC và câu ngay SAU lỗ trống để xác định mạch thông tin (Giới thiệu thay đổi → Lợi ích/Chi tiết → Hướng dẫn bước tiếp theo).",
          "Tìm từ nối mạch (Neo tham chiếu): 'These digital passes', 'This new policy', 'Such requests' phải trỏ ngược chính xác về danh từ vừa xuất hiện ở câu trước."
        ]
      }
    ],
    "examples": [
      {
        "en": "All staff must submit a permit <b>renewal</b> request online. <b>These digital passes</b> will replace paper hangtags next month.",
        "vi": "Toàn bộ nhân viên phải nộp yêu cầu gia hạn thẻ trực tuyến. Các thẻ kỹ thuật số này sẽ thay thế thẻ treo giấy vào tháng tới.",
        "note": "Từ loại danh từ ghép 'renewal request' + neo tham chiếu 'These digital passes' giúp nối liền hai câu tự nhiên."
      },
      {
        "en": "Please confirm your parking preference <b>by</b> Friday so HR can update the garage roster.",
        "vi": "Vui lòng xác nhận lựa chọn gửi xe trước thứ Sáu để Nhân sự cập nhật danh sách nhà xe.",
        "note": "Hành động hoàn tất chậm nhất trước hạn chót ('confirm') luôn dùng giới từ 'by', không dùng 'until'."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Làm Part 6 bằng cách chỉ nhìn mỗi câu chứa lỗ trống mà bỏ qua dòng Subject và câu liền kề.",
        "right": "Luôn đọc dòng <b>Subject</b> và tối thiểu 1 câu trước + 1 câu sau lỗ trống để chốt đúng thì và câu điền vào đoạn.",
        "exp": "Nhiều câu chia thì và câu điền câu trong Part 6 giấu dấu hiệu thời gian hoặc danh từ tham chiếu ở câu kế bên."
      },
      {
        "wrong": "Paper hangtags will replace by digital passes starting January 2.",
        "right": "Paper hangtags <b>will be replaced</b> by digital passes starting January 2.",
        "exp": "Thấy 'by digital passes' phía sau và chủ ngữ vật 'paper hangtags' → bắt buộc chia bị động tương lai 'will be replaced'."
      }
    ],
    "part6Passage": {
      "label": "Đoạn văn thực hành Part 6 • Email nội bộ",
      "meta": "From: HR Operations | To: All Staff | Subject: Updated Parking Permit Renewal",
      "paragraphs": [
        "Dear Colleagues, All employees who currently use the west underground garage are reminded that existing parking permits will expire on December 31. To avoid any interruption in access, please submit your [1] _____ request through the Employee Portal no later than November 25.",
        "Starting January 2, the facilities team will upgrade the entrance gates to an automated QR-code scanner. Therefore, paper hangtags [2] _____ by digital passes linked to each employee's mobile device. [3] _____ Once your form is approved, you will receive an activation email with step-by-step setup instructions.",
        "Employees who do not plan to keep their parking spot next year should notify HR Operations [4] _____ Friday so that spaces can be reassigned to staff on the waiting list. Thank you for your prompt cooperation."
      ],
      "vi": [
        "Thân gửi đồng nghiệp, Toàn bộ nhân viên hiện đang sử dụng hầm gửi xe phía tây được nhắc rằng thẻ gửi xe hiện tại sẽ hết hạn vào ngày 31 tháng 12. Để tránh mọi gián đoạn ra vào, vui lòng nộp yêu cầu [1] _____ của bạn qua Cổng Nhân viên chậm nhất là ngày 25 tháng 11.",
        "Bắt đầu từ ngày 2 tháng 1, đội cơ sở vật chất sẽ nâng cấp cổng vào lên máy quét mã QR tự động. Do đó, thẻ treo giấy [2] _____ bằng thẻ kỹ thuật số liên kết với thiết bị di động của từng nhân viên. [3] _____ Ngay khi biểu mẫu của bạn được duyệt, bạn sẽ nhận email kích hoạt kèm hướng dẫn cài đặt từng bước.",
        "Nhân viên không có kế hoạch giữ chỗ đỗ xe năm tới nên thông báo cho Bộ phận Vận hành Nhân sự [4] _____ thứ Sáu để chỗ trống có thể được phân bổ lại cho nhân sự trong danh sách chờ. Cảm ơn sự phối hợp kịp thời của các bạn."
      ]
    },
    "quiz": [
      {
        "q": "[Chỗ trống 1] To avoid any interruption in access, please submit your _____ request through the Employee Portal no later than November 25.",
        "qVi": "[Chỗ trống 1] Để tránh mọi gián đoạn ra vào, vui lòng nộp yêu cầu _____ của bạn qua Cổng Nhân viên chậm nhất là ngày 25 tháng 11.",
        "opts": [
          "renew",
          "renewal",
          "renewed",
          "renewing"
        ],
        "optsVi": [
          "gia hạn (V nguyên mẫu)",
          "sự gia hạn (N tạo danh từ ghép)",
          "đã gia hạn (V2/ed)",
          "đang gia hạn (V-ing)"
        ],
        "ans": 1,
        "exp": "Dựa vào tiêu đề 'Updated Parking Permit Renewal' và vị trí giữa 'your' và danh từ 'request' → cần danh từ đuôi '-al' ('renewal') tạo thành cụm danh từ ghép chuẩn công sở 'renewal request' (yêu cầu gia hạn)."
      },
      {
        "q": "[Chỗ trống 2] Therefore, paper hangtags _____ by digital passes linked to each employee's mobile device.",
        "qVi": "[Chỗ trống 2] Do đó, thẻ treo giấy _____ bằng thẻ kỹ thuật số liên kết với thiết bị di động của từng nhân viên.",
        "opts": [
          "will replace",
          "replaced",
          "will be replaced",
          "are replacing"
        ],
        "optsVi": [
          "sẽ thay thế (TLĐ chủ động)",
          "đã thay thế (QKĐ chủ động)",
          "sẽ được thay thế (TLĐ bị động)",
          "đang thay thế (HTTD chủ động)"
        ],
        "ans": 2,
        "exp": "Câu trước có mốc tương lai 'Starting January 2... will upgrade', chủ ngữ 'paper hangtags' là vật và ngay sau chỗ trống có 'by digital passes' → chọn bị động tương lai đơn 'will be replaced'."
      },
      {
        "q": "[Chỗ trống 3 — Điền câu] Choose the best sentence to complete blank [3] in the email above: _____",
        "qVi": "[Chỗ trống 3 — Điền câu] Chọn câu hoàn chỉnh phù hợp nhất để điền vào vị trí [3] trong email trên: _____",
        "opts": [
          "These digital passes will allow drivers to enter the garage much faster during peak morning hours.",
          "The downtown shuttle bus operates every fifteen minutes between the main station and our lobby.",
          "Paper invoices from last quarter should be archived in the accounting storage room.",
          "All newly hired interns attended a campus tour hosted by the facilities director yesterday."
        ],
        "optsVi": [
          "Các thẻ kỹ thuật số này sẽ giúp tài xế vào hầm xe nhanh hơn nhiều vào giờ cao điểm sáng. (Khớp neo)",
          "Xe buýt trung chuyển chạy mỗi 15 phút từ ga chính tới sảnh. (Lệch chủ đề)",
          "Hóa đơn giấy quý trước cần lưu trữ ở phòng kế toán. (Lệch chủ đề)",
          "Thực tập sinh mới đã tham gia tham quan trụ sở hôm qua. (Sai thì & chủ đề)"
        ],
        "ans": 0,
        "exp": "Câu ngay trước vừa giới thiệu 'digital passes' và câu sau hướng dẫn kích hoạt qua email. Lựa chọn A có từ neo 'These digital passes' giải thích trực tiếp lợi ích của thẻ mới, nối mượt mạch đoạn văn."
      },
      {
        "q": "[Chỗ trống 4] Employees who do not plan to keep their parking spot next year should notify HR Operations _____ Friday so that spaces can be reassigned.",
        "qVi": "[Chỗ trống 4] Nhân viên không dự định giữ chỗ đỗ xe năm tới nên thông báo cho Bộ phận Nhân sự _____ thứ Sáu để chỗ trống có thể được phân bổ lại.",
        "opts": [
          "until",
          "during",
          "among",
          "by"
        ],
        "optsVi": [
          "cho đến tận (hành động kéo dài)",
          "trong suốt (+ sự kiện)",
          "giữa (+ 3 đối tượng trở lên)",
          "trước hạn chót (by + mốc thời gian)"
        ],
        "ans": 3,
        "exp": "Động từ 'notify' là hành động cần hoàn tất chậm nhất trước hạn chót thứ Sáu → bắt buộc chọn 'by' ('notify HR Operations by Friday'). Loại 'until' (chỉ dùng cho trạng thái duy trì liên tục)."
      },
      {
        "q": "[Củng cố liên kết Part 6] The lobby coffee bar will undergo plumbing maintenance on Thursday morning. _____. Complimentary tea and pastries will be placed in the third-floor lounge instead.",
        "qVi": "[Củng cố liên kết Part 6] Quầy cà phê ở sảnh sẽ bảo trì hệ thống nước vào sáng thứ Năm. _____. Trà và bánh ngọt miễn phí sẽ được đặt tại phòng chờ tầng ba để thay thế.",
        "opts": [
          "During this brief closure, the counter will not serve any hot beverages.",
          "Our new espresso blend received excellent feedback from morning visitors.",
          "The third-floor lounge was recently repainted in light neutral tones.",
          "Plumbing inspectors certified the building's water pipes two years ago."
        ],
        "optsVi": [
          "Trong đợt tạm đóng ngắn này, quầy sẽ không phục vụ đồ uống nóng. (Đúng mạch)",
          "Hương vị espresso mới nhận được phản hồi tốt. (Lệch logic)",
          "Phòng chờ tầng ba vừa mới sơn lại màu sáng. (Không giải thích lý do 'instead')",
          "Thanh tra cấp nước đã chứng nhận ống nước hai năm trước. (Lệch chủ đề)"
        ],
        "ans": 0,
        "exp": "Câu trước thông báo bảo trì (nguyên nhân), câu sau nêu phương án thay thế có từ 'instead'. Do đó câu ở giữa phải nêu hệ quả tạm ngưng phục vụ có từ neo 'this brief closure' → chọn A."
      },
      {
        "q": "[Củng cố liên kết Part 6] All meeting rooms on the fifth floor have been upgraded with interactive whiteboards. _____, the IT help desk will host two short demonstrations tomorrow afternoon.",
        "qVi": "[Củng cố liên kết Part 6] Tất cả phòng họp tầng năm đã được nâng cấp bảng tương tác thông minh. _____, bộ phận hỗ trợ CNTT sẽ tổ chức hai buổi hướng dẫn ngắn vào chiều mai.",
        "opts": [
          "However",
          "Otherwise",
          "To help staff use them effectively",
          "Despite the budget cut"
        ],
        "optsVi": [
          "Tuy nhiên (trái ngược logic)",
          "Nếu không thì (điều kiện ngược)",
          "Để giúp nhân viên sử dụng chúng hiệu quả (mục đích cùng chiều)",
          "Mặc dù bị cắt ngân sách (sai thông tin)"
        ],
        "ans": 2,
        "exp": "Câu trước thông báo vừa lắp thiết bị mới ('interactive whiteboards'), câu sau thông báo tổ chức buổi hướng dẫn → mối quan hệ mục đích cùng chiều kèm đại từ thay thế 'them' (= whiteboards) → chọn C."
      }
    ]
  },
  {
    "id": "tg_54",
    "order": 54,
    "level": 3,
    "unitTitle": "Chặng 3 • MĐQH rút gọn, Phân từ, Điều kiện & Từ nối (550–750)",
    "category": "Thực hành Part 6",
    "partTag": "Part 6",
    "title": "Thực hành Part 6 Trung cấp: Chia thì theo mạch đoạn, Từ nối & Điền câu (Memo & Thư khách hàng)",
    "speedTip": "Mẹo 5 giây Part 6 Trung cấp: Với lỗ trống chia thì, soi cụm thời gian xuyên câu (Over the past... → HTHT; next month → TL); với trạng từ nối đầu câu, tóm tắt vế trước và vế sau thành Nguyên nhân → Kết quả hay Tương phản!",
    "formula": "Mạch thời gian (Over the past... ↔ HTHT | QKĐ ↔ QKHT)  |  Mạch logic (Consequently / Nevertheless / Meanwhile)  |  Rút gọn V3 + Điền câu chuyển đoạn",
    "summary": "Ở mức 550–750, Part 6 nâng độ khó bằng các văn bản Memo nội bộ và Thư gửi đối tác/khách hàng: yêu cầu phối hợp thì theo bối cảnh toàn đoạn, phân biệt trạng từ liên kết đầu câu, nhận diện mệnh đề quan hệ rút gọn và chọn câu mở đoạn chuyển ý mạch lạc.",
    "theorySections": [
      {
        "heading": "1. Chia thì xuyên câu trong Memo & Thư khách hàng",
        "bullets": [
          "Cụm chỉ quãng thời gian kéo dài đến hiện tại ('Over the past eighteen months', 'Since last quarter') → chia Hiện tại hoàn thành ('has grown', 'has expanded').",
          "Khi văn bản tường thuật một kế hoạch trong tương lai ('next month', 'on April 12'), các hành động hệ quả phía sau tiếp tục dùng Tương lai đơn hoặc 'will be + V3'."
        ]
      },
      {
        "heading": "2. Phân biệt Trạng từ liên kết ở đầu câu Part 6",
        "bullets": [
          "Consequently / Therefore / As a result (Do đó — câu trước là Nguyên nhân, câu sau là Hệ quả trực tiếp).",
          "Nevertheless / However (Tuy nhiên — câu sau tương phản hoặc đưa ra ngoại lệ bất ngờ so với câu trước).",
          "Meanwhile (Trong lúc đó — hai hành động diễn ra song song); Otherwise (Nếu không thì — nêu hậu quả nếu không làm theo vế trước)."
        ]
      },
      {
        "heading": "3. Câu điền ở VỊ TRÍ ĐẦU ĐOẠN (Topic / Transition Sentence)",
        "bullets": [
          "Khi lỗ trống điền câu đứng ngay đầu đoạn cuối của thư khách hàng, câu đó thường đóng vai trò Trấn an / Chốt cam kết trước khi chuyển sang lời đề nghị hỗ trợ khẩn cấp ('If your business requires...')."
        ]
      }
    ],
    "examples": [
      {
        "en": "Over the past year, online orders <b>have risen</b> steadily. <b>Consequently</b>, we are opening a second fulfillment center.",
        "vi": "Trong suốt năm qua, đơn hàng trực tuyến đã tăng đều đặn. Do đó, chúng tôi đang mở trung tâm xử lý đơn hàng thứ hai.",
        "note": "'Over the past year' kéo Hiện tại hoàn thành; quan hệ nguyên nhân → kết quả kéo trạng từ nối 'Consequently'."
      },
      {
        "en": "Orders <b>placed</b> after noon on Friday will be shipped from the new warehouse on Monday.",
        "vi": "Các đơn hàng được đặt sau buổi trưa thứ Sáu sẽ được xuất đi từ kho mới vào thứ Hai.",
        "note": "Câu đã có động từ chính 'will be shipped' → rút gọn MĐQH bị động 'placed' (= which are placed)."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Over the past eighteen months, demand for our equipment grew steadily.",
        "right": "Over the past eighteen months, demand for our equipment <b>has grown</b> steadily.",
        "exp": "'Over the past + khoảng thời gian' diễn tả xu hướng kéo dài tới hiện tại → dùng Hiện tại hoàn thành, không dùng Quá khứ đơn."
      },
      {
        "wrong": "The hub is relocating next weekend. Otherwise, Friday order cutoffs will move to noon.",
        "right": "The hub is relocating next weekend. <b>Consequently</b>, Friday order cutoffs will move to noon.",
        "exp": "Dời giờ chốt đơn là HỆ QUẢ trực tiếp của việc chuyển kho → dùng 'Consequently', không dùng 'Otherwise' (nếu không thì)."
      }
    ],
    "part6Passage": {
      "label": "Đoạn văn thực hành Part 6 • Thư khách hàng (Memo & Customer Letter)",
      "meta": "From: Client Services, Meridian Supply Co. | To: Valued Wholesale Partners | Subject: Warehouse Relocation & Order Schedule",
      "paragraphs": [
        "Dear Wholesale Partners, Over the past eighteen months, demand for Meridian Supply's commercial kitchen equipment [1] _____ steadily across all regional markets. To keep pace with these growing order volumes, we will relocate our main distribution hub to a larger automated facility in Portside Logistics Park next month.",
        "Our operations crew will transfer existing inventory over the weekend of April 12–13. [2] _____, standard shipping cutoffs on Friday, April 11, will move forward from 4:00 P.M. to 12:00 P.M. Orders [3] _____ after noon on that Friday will be processed first thing Monday morning from the new warehouse.",
        "[4] _____ If your business requires an urgent shipment during the transition window, please contact your dedicated account representative by April 8 so we can arrange priority dispatch. We sincerely appreciate your continued partnership."
      ],
      "vi": [
        "Kính gửi Quý đối tác bán sỉ, Trong suốt mười tám tháng qua, nhu cầu đối với thiết bị bếp thương mại của Meridian Supply [1] _____ đều đặn trên tất cả thị trường khu vực. Để bắt kịp khối lượng đơn hàng ngày càng tăng này, chúng tôi sẽ chuyển trung tâm phân phối chính sang cơ sở tự động hóa lớn hơn tại Khu hậu cần Portside vào tháng tới.",
        "Đội vận hành của chúng tôi sẽ di dời hàng tồn kho hiện có vào cuối tuần ngày 12–13 tháng 4. [2] _____, giờ chốt đơn giao hàng tiêu chuẩn vào thứ Sáu ngày 11 tháng 4 sẽ được đẩy sớm từ 4 giờ chiều lên 12 giờ trưa. Các đơn hàng [3] _____ sau trưa thứ Sáu đó sẽ được xử lý ngay đầu sáng thứ Hai từ nhà kho mới.",
        "[4] _____ Nếu doanh nghiệp của quý vị cần lô hàng gấp trong giai đoạn chuyển đổi, vui lòng liên hệ chuyên viên phụ trách tài khoản trước ngày 8 tháng 4 để chúng tôi sắp xếp giao ưu tiên. Chúng tôi chân thành cảm ơn sự hợp tác bền chặt của quý vị."
      ]
    },
    "quiz": [
      {
        "q": "[Chỗ trống 1] Over the past eighteen months, demand for Meridian Supply's commercial kitchen equipment _____ steadily across all regional markets.",
        "qVi": "[Chỗ trống 1] Trong suốt mười tám tháng qua, nhu cầu đối với thiết bị bếp thương mại của Meridian Supply _____ đều đặn trên tất cả thị trường khu vực.",
        "opts": [
          "grew",
          "has grown",
          "will grow",
          "growing"
        ],
        "optsVi": [
          "đã tăng (QKĐ — sự việc đã chấm dứt)",
          "đã và đang tăng (HTHT với Over the past)",
          "sẽ tăng (TLĐ — sai mốc quá khứ–hiện tại)",
          "đang tăng (V-ing thiếu trợ ĐT)"
        ],
        "ans": 1,
        "exp": "Cụm thời gian 'Over the past eighteen months' (trong 18 tháng qua tính tới nay) kết hợp với cụm 'these growing order volumes' ở câu sau → bắt buộc chia Hiện tại hoàn thành 'has grown' (chủ ngữ số ít 'demand')."
      },
      {
        "q": "[Chỗ trống 2] Our operations crew will transfer existing inventory over the weekend of April 12–13. _____, standard shipping cutoffs on Friday, April 11, will move forward from 4:00 P.M. to 12:00 P.M.",
        "qVi": "[Chỗ trống 2] Đội vận hành sẽ di dời hàng tồn kho vào cuối tuần 12–13/4. _____, giờ chốt đơn tiêu chuẩn vào thứ Sáu 11/4 sẽ đẩy sớm từ 4 giờ chiều lên 12 giờ trưa.",
        "opts": [
          "Nevertheless",
          "Otherwise",
          "Consequently",
          "In contrast"
        ],
        "optsVi": [
          "Tuy nhiên (Trạng từ tương phản)",
          "Nếu không thì (Trạng từ điều kiện)",
          "Do đó / Hệ quả là (Trạng từ kết quả)",
          "Ngược lại (Cụm tương phản)"
        ],
        "ans": 2,
        "exp": "Vì phải chuyển kho vào cuối tuần (nguyên nhân) nên giờ chốt đơn chiều thứ Sáu phải đẩy sớm lên 12 giờ trưa (hệ quả trực tiếp) → chọn 'Consequently'."
      },
      {
        "q": "[Chỗ trống 3] Orders _____ after noon on that Friday will be processed first thing Monday morning from the new warehouse.",
        "qVi": "[Chỗ trống 3] Các đơn hàng _____ sau trưa thứ Sáu đó sẽ được xử lý ngay đầu sáng thứ Hai từ nhà kho mới.",
        "opts": [
          "placed",
          "placing",
          "place",
          "are placed"
        ],
        "optsVi": [
          "được đặt (V3/ed rút gọn bị động)",
          "đang đặt (V-ing chủ động)",
          "đặt (V nguyên mẫu)",
          "được đặt (V chia thì — thừa động từ)"
        ],
        "ans": 0,
        "exp": "Câu đã có động từ chính 'will be processed' nên loại 'place' và 'are placed'. 'Orders' (đơn hàng) ĐƯỢC đặt (bị động) và sau chỗ trống là giới từ 'after' → rút gọn MĐQH bị động 'placed'."
      },
      {
        "q": "[Chỗ trống 4 — Điền câu] Choose the best sentence to open the final paragraph at blank [4]: _____",
        "qVi": "[Chỗ trống 4 — Điền câu] Chọn câu hoàn chỉnh phù hợp nhất để mở đầu đoạn cuối tại vị trí [4]: _____",
        "opts": [
          "Commercial ovens require quarterly thermostat calibration to preserve warranty coverage.",
          "Our accounting office relocated to the east business district three years ago.",
          "Most wholesale buyers prefer stainless-steel cookware over cast-iron models.",
          "We do not anticipate any further delays once operations resume at the Portside facility."
        ],
        "optsVi": [
          "Lò nướng thương mại cần hiệu chỉnh nhiệt độ theo quý. (Lệch chủ đề)",
          "Phòng kế toán đã chuyển địa điểm ba năm trước. (Lệch chủ đề)",
          "Đa số khách sỉ thích nồi inox hơn gang. (Lệch chủ đề)",
          "Chúng tôi không dự kiến bất kỳ chậm trễ nào thêm khi kho Portside hoạt động lại. (Đúng mạch trấn an)"
        ],
        "ans": 3,
        "exp": "Đoạn 2 vừa báo lịch lùi xử lý đơn sang sáng thứ Hai, câu sau đoạn 3 đưa ra giải pháp cho đơn khẩn cấp. Câu mở đoạn D vừa có từ neo 'Portside facility' (khớp đoạn 1) vừa trấn an khách hàng rằng không còn chậm trễ nào khác."
      },
      {
        "q": "[Mạch thì Memo Part 6] By the time the new billing software goes live on May 1, every accounting specialist _____ the mandatory two-day training module.",
        "qVi": "[Mạch thì Memo Part 6] Tính đến lúc phần mềm xuất hóa đơn mới vận hành vào ngày 1/5, mọi chuyên viên kế toán _____ khóa đào tạo hai ngày bắt buộc.",
        "opts": [
          "completed",
          "will have completed",
          "completes",
          "has been completing"
        ],
        "optsVi": [
          "đã hoàn thành (QKĐ)",
          "sẽ đã hoàn thành (TLHT với By the time + HTĐ)",
          "hoàn thành (HTĐ)",
          "đang hoàn thành liên tục (HTHTTD)"
        ],
        "ans": 1,
        "exp": "Cấu trúc phối hợp thì kinh điển trong Memo thông báo kế hoạch: 'By the time + Hiện tại đơn (goes live on May 1)' → mệnh đề chính chia Tương lai hoàn thành 'will have completed'."
      },
      {
        "q": "[Chuyển ý Thư khách hàng Part 6] Raw material tariffs increased sharply during the first quarter. _____, Meridian Supply has kept catalog prices unchanged for loyal contract partners.",
        "qVi": "[Chuyển ý Thư khách hàng Part 6] Thuế quan nguyên liệu thô đã tăng mạnh trong quý đầu tiên. _____, Meridian Supply vẫn giữ nguyên bảng giá cho các đối tác hợp đồng thân thiết.",
        "opts": [
          "Therefore",
          "Furthermore",
          "Nevertheless",
          "For instance"
        ],
        "optsVi": [
          "Do đó (Trạng từ kết quả)",
          "Hơn nữa (Trạng từ bổ sung)",
          "Tuy nhiên / Dẫu vậy (Trạng từ nhượng bộ)",
          "Ví dụ như (Cụm minh họa)"
        ],
        "ans": 2,
        "exp": "Vế trước nêu khó khăn chi phí tăng mạnh, vế sau nêu hành động trái ngược đầy thiện chí (vẫn giữ nguyên giá) → cần trạng từ liên kết chỉ sự tương phản/nhượng bộ 'Nevertheless'."
      }
    ]
  },
  {
    "id": "tg_55",
    "order": 55,
    "level": 3,
    "unitTitle": "Chặng 3 • MĐQH rút gọn, Phân từ, Điều kiện & Từ nối (550–750)",
    "category": "Cụm động từ",
    "partTag": "Part 5–6",
    "title": "Phrasal Verbs Thương mại hay bẫy Part 5–6 (carry out / turn down / put off / cut back on)",
    "speedTip": "Mẹo 5 giây: Cụm động từ (Phrasal Verbs) có nghĩa khác hẳn động từ gốc! Khi tân ngữ là Đại từ (it/them), BẮT BUỘC đặt giữa cụm tách được ('turn it down', CẤM 'turn down it')!",
    "formula": "carry out (tiến hành) | turn down (từ chối) | put off (hoãn) | call off (hủy) | fill in for (làm thay) | follow up on (theo sát) | cut back on (cắt giảm)",
    "summary": "ETS thường xuyên thay thế các động từ trang trọng (conduct, reject, postpone, reduce) bằng Cụm động từ thương mại (Phrasal Verbs) trong cả Part 5–6 lẫn bài nghe Part 3–4. Ghi nhớ 12 cụm cốt lõi và quy tắc tách đại từ giúp bạn không bị sập bẫy dịch từng chữ.",
    "theorySections": [
      {
        "heading": "1. Nhóm Cụm động từ Điều hành & Dự án cốt lõi",
        "bullets": [
          "carry out (= conduct / execute): tiến hành, thực thi (carry out an inspection / survey / audit).",
          "put off (= postpone / delay): trì hoãn sang lúc khác — phân biệt với call off (= cancel): hủy bỏ hoàn toàn!",
          "turn down (= reject / decline): từ chối lời đề nghị, đơn ứng tuyển hoặc mức giá; cũng có nghĩa là vặn nhỏ âm lượng.",
          "look into (= investigate): điều tra, xem xét kỹ sự cố; take over: tiếp quản vị trí hoặc doanh nghiệp."
        ]
      },
      {
        "heading": "2. Nhóm Cụm động từ 3 từ & Văn phòng hay ra đề",
        "bullets": [
          "cut back on (= reduce): cắt giảm chi phí, ngân sách, nhân sự; run out of: cạn kiệt nguồn hàng/vật tư.",
          "fill in (a form) = điền biểu mẫu; fill in for (someone) = làm thay ca/công việc khi đồng nghiệp nghỉ phép.",
          "follow up on (an issue / inquiry) = theo sát xử lý tiếp; follow up with (a client) = liên hệ lại với khách hàng.",
          "come up with (= devise): nảy ra ý tưởng/giải pháp; put up with (= tolerate): chịu đựng."
        ]
      },
      {
        "heading": "3. Quy tắc vị trí Tân ngữ (Separable vs Inseparable)",
        "bullets": [
          "Với cụm TÁCH ĐƯỢC (turn down, put off, call off, carry out): nếu tân ngữ là DANH TỪ thì đặt giữa hay sau đều đúng (turn down the offer / turn the offer down); nhưng nếu là ĐẠI TỪ (it, them, him) thì BẮT BUỘC đặt ở giữa ('turn it down', KHÔNG viết 'turn down it').",
          "Với cụm 3 từ (cut back on, follow up on, come up with, fill in for): KHÔNG tách giới từ cuối, tân ngữ luôn đứng sau cùng."
        ]
      }
    ],
    "examples": [
      {
        "en": "An independent engineering firm was hired to <b>carry out</b> a structural inspection of the bridge.",
        "vi": "Một công ty kỹ thuật độc lập đã được thuê để tiến hành kiểm định kết cấu cây cầu.",
        "note": "'carry out' đồng nghĩa với 'conduct' (tiến hành cuộc kiểm tra/khảo sát)."
      },
      {
        "en": "The board reviewed the merger offer carefully before deciding to <b>turn it down</b>.",
        "vi": "Hội đồng quản trị đã xem xét kỹ đề nghị sáp nhập trước khi quyết định từ chối nó.",
        "note": "'turn down' = reject; tân ngữ là đại từ 'it' nên bắt buộc chen vào giữa ('turn it down')."
      },
      {
        "en": "To protect profit margins, the retailer plans to <b>cut back on</b> nonessential travel expenses.",
        "vi": "Để bảo vệ biên lợi nhuận, nhà bán lẻ dự kiến cắt giảm các chi phí công tác không thiết yếu.",
        "note": "Cụm động từ 3 từ 'cut back on + N' = cắt giảm ngân sách/chi tiêu."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Because the proposal exceeded our budget, the committee had to turn down it.",
        "right": "Because the proposal exceeded our budget, the committee had to <b>turn it down</b>.",
        "exp": "Khi tân ngữ là đại từ ('it / them'), bắt buộc đặt ở giữa động từ và tiểu từ ('turn it down')."
      },
      {
        "wrong": "Due to the blizzard, the organizer had to put off the outdoor festival permanently.",
        "right": "Due to the blizzard, the organizer had to <b>call off</b> the outdoor festival permanently.",
        "exp": "'put off' = trì hoãn sang ngày khác; hủy bỏ vĩnh viễn phải dùng 'call off' (= cancel)."
      }
    ],
    "quiz": [
      {
        "q": "The quality assurance division will _____ a comprehensive audit of all packaging lines before the holiday season.",
        "qVi": "Bộ phận đảm bảo chất lượng sẽ _____ một cuộc kiểm toán toàn diện tất cả dây chuyền đóng gói trước mùa lễ hội.",
        "opts": [
          "carry out",
          "turn down",
          "put off",
          "run out of"
        ],
        "optsVi": [
          "tiến hành / thực hiện (Phrasal V)",
          "từ chối (Phrasal V)",
          "trì hoãn (Phrasal V)",
          "hết / cạn kiệt (Phrasal V)"
        ],
        "ans": 0,
        "exp": "'carry out an audit' = tiến hành cuộc kiểm toán (đồng nghĩa 'conduct'). Loại 'turn down' (từ chối), 'put off' (trì hoãn) và 'run out of' (hết hàng)."
      },
      {
        "q": "Although the competing firm offered a generous buyout price, the founders chose to _____ in order to stay independent.",
        "qVi": "Mặc dù công ty đối thủ đưa ra mức giá mua lại hậu hĩnh, những người sáng lập vẫn quyết định _____ để duy trì sự độc lập.",
        "opts": [
          "turn down it",
          "turn it down",
          "turn off it",
          "turn it out"
        ],
        "optsVi": [
          "sai vị trí đại từ 'it'",
          "từ chối nó (tách đại từ đúng chuẩn)",
          "tắt nó đi (sai nghĩa & vị trí)",
          "hóa ra / sản xuất ra (sai nghĩa)"
        ],
        "ans": 1,
        "exp": "'turn down' = từ chối (lời đề nghị mua lại). Vì tân ngữ là đại từ 'it' nên bắt buộc chèn vào giữa thành 'turn it down'."
      },
      {
        "q": "Because two keynote speakers experienced flight cancellations, the committee decided to _____ the product unveiling until next Wednesday.",
        "qVi": "Vì hai diễn giả chính bị hủy chuyến bay, ban tổ chức quyết định _____ buổi ra mắt sản phẩm sang thứ Tư tuần sau.",
        "opts": [
          "call off",
          "look into",
          "put off",
          "take over"
        ],
        "optsVi": [
          "hủy bỏ hoàn toàn (Phrasal V)",
          "điều tra / xem xét (Phrasal V)",
          "trì hoãn sang lúc khác (Phrasal V)",
          "tiếp quản (Phrasal V)"
        ],
        "ans": 2,
        "exp": "Có cụm 'until next Wednesday' (dời sang thứ Tư tuần sau chứ không hủy vĩnh viễn) → chọn 'put off' (= postpone). Không dùng 'call off' (= cancel)."
      },
      {
        "q": "Ms. Ortiz has agreed to _____ the payroll coordinator while he is away on parental leave for three weeks.",
        "qVi": "Bà Ortiz đã đồng ý _____ điều phối viên bảng lương trong khi anh ấy nghỉ chế độ thai sản ba tuần.",
        "opts": [
          "fill out",
          "fill in for",
          "cut back on",
          "come up with"
        ],
        "optsVi": [
          "điền thông tin vào đơn (Phrasal V)",
          "làm thay / đảm nhiệm thay ai (Phrasal V)",
          "cắt giảm (Phrasal V)",
          "nảy ra ý tưởng (Phrasal V)"
        ],
        "ans": 1,
        "exp": "Cụm động từ 'fill in for + người' mang nghĩa làm thay công việc tạm thời khi đồng nghiệp vắng mặt. Phân biệt với 'fill out + biểu mẫu'."
      },
      {
        "q": "Account executives are expected to _____ every trade-show lead within forty-eight hours of returning to the office.",
        "qVi": "Các chuyên viên quản lý khách hàng được yêu cầu _____ mọi đầu mối tiềm năng từ hội chợ trong vòng 48 giờ kể từ khi trở lại văn phòng.",
        "opts": [
          "follow up on",
          "put up with",
          "run out of",
          "break down"
        ],
        "optsVi": [
          "theo sát / liên hệ xử lý tiếp (Phrasal V)",
          "chịu đựng (Phrasal V)",
          "cạn kiệt (Phrasal V)",
          "hỏng hóc / phân tách (Phrasal V)"
        ],
        "ans": 0,
        "exp": "'follow up on + N' (theo sát, tiếp nối xử lý đầu mối khách hàng/vấn đề sau sự kiện) là cụm cực kỳ phổ biến trong môi trường kinh doanh TOEIC."
      },
      {
        "q": "In response to rising energy costs, the regional director instructed all branches to _____ discretionary printing and travel expenses.",
        "qVi": "Để ứng phó với chi phí năng lượng leo thang, giám đốc khu vực chỉ đạo toàn bộ chi nhánh phải _____ chi phí in ấn và đi lại không thiết yếu.",
        "opts": [
          "bring about",
          "catch up with",
          "look forward to",
          "cut back on"
        ],
        "optsVi": [
          "gây ra / mang lại (Phrasal V)",
          "bắt kịp với (Phrasal V)",
          "mong đợi (Phrasal V)",
          "cắt giảm (Phrasal V)"
        ],
        "ans": 3,
        "exp": "Ngữ cảnh ứng phó chi phí tăng cao → cần cụm động từ mang nghĩa 'cắt giảm chi tiêu': 'cut back on + expenses'. Loại 'bring about', 'catch up with' và 'look forward to'."
      }
    ]
  },
  {
    "id": "tg_56",
    "order": 56,
    "level": 4,
    "unitTitle": "Chặng 4 • Đảo ngữ, Giả định cách & Bẫy 850–990 (750–990)",
    "category": "Nâng cao 850–990",
    "partTag": "Part 5–6",
    "title": "Bị động Nhờ vả Nâng cao, Danh động từ Sở hữu (his/their + V-ing) & Rút gọn Đảo ngữ 900+",
    "speedTip": "Mẹo 5 giây 900+: (1) 'be made' ở bị động phải lấy lại 'to-V'; (2) Trước V-ing làm tân ngữ của appreciate/despite dùng TÍNH TỪ SỞ HỮU (their/his + V-ing); (3) Đầu câu có 'So + Adj' hoặc 'Adj + though/as' là cấu trúc đảo ngữ nhấn mạnh!",
    "formula": "have/get + O(vật) + V3 | be made + to-V | Possessive (his/their/N's) + V-ing | So + Adj + V/Aux + S + that | Adj + though/as + S + V",
    "summary": "Chuyên đề chốt chặn vùng điểm 850–990 tổng hợp ba cấu trúc ngữ pháp phân hóa mạnh nhất trong đề ETS khó: bị động nhờ vả phức hợp (kể cả bị động của make), danh động từ có chủ thể sở hữu (Possessive + Gerund) và đảo ngữ nhấn mạnh/nhượng bộ rút gọn.",
    "theorySections": [
      {
        "heading": "1. Bị động Nhờ vả Phức hợp & Bị động của 'make'",
        "bullets": [
          "Cấu trúc nhờ vả bị động vẫn giữ nguyên V3/ed kể cả khi lồng trong cụm giới từ hoặc danh động từ: 'insist on having all assets valued', 'plan to get the contract notarized'.",
          "Ngoại lệ cực hay bẫy: Chủ động là 'make + O + V-bare' (không to), nhưng khi chuyển sang BỊ ĐỘNG phải khôi phục 'to' → 'be made + to-V' (Supervisors were made to produce itemized logs).",
          "Cấu trúc 'Vật + need / require + V-ing' mang nghĩa bị động tương đương 'need to be + V3' (The backup turbine needs servicing)."
        ]
      },
      {
        "heading": "2. Danh động từ Sở hữu (Possessive + V-ing) chuẩn văn phong trang trọng",
        "bullets": [
          "Trong văn phong kinh doanh chuẩn ETS, chủ thể thực hiện hành động của Danh động từ (Gerund) được đặt ở dạng SỞ HỮU (my, your, his, her, our, their, the client's) ngay trước V-ing.",
          "Gặp nhiều sau: appreciate, resent, delay, prevent, insist on, object to, despite, surprised by (Ví dụ: 'We appreciate their submitting the audit early'; 'We were impressed by his securing the contract')."
        ]
      },
      {
        "heading": "3. Đảo ngữ Nhấn mạnh (So/Such) & Đảo ngữ Nhượng bộ (Adj + though/as)",
        "bullets": [
          "So + Adj/Adv + V(be)/Trợ ĐT + S + that + S + V: 'So overwhelming was the demand that the plant added a third shift.'",
          "Such + be + Cụm N + that + S + V: 'Such was the success of the launch that shares rose 14%.'",
          "Adj/Adv + though / as + S + V (tương đương 'Although S + V + Adj'): 'Steep though the initial fee may appear, the software pays for itself within a year.' Lưu ý KHÔNG dùng 'although' trong cấu trúc đảo tính từ này!"
        ]
      }
    ],
    "examples": [
      {
        "en": "The audit committee insisted on <b>having all overseas properties appraised</b> before signing the merger.",
        "vi": "Ủy ban kiểm toán khăng khăng đòi thẩm định toàn bộ bất động sản nước ngoài trước khi ký sáp nhập.",
        "note": "Cấu trúc nhờ vả bị động lồng sau giới từ 'on': 'having + O (properties — vật) + V3 (appraised)'."
      },
      {
        "en": "Management greatly appreciated <b>their completing</b> the server migration ahead of schedule.",
        "vi": "Ban lãnh đạo đánh giá rất cao việc họ đã hoàn tất chuyển đổi máy chủ trước thời hạn.",
        "note": "Danh động từ sở hữu trang trọng: 'appreciate + their + V-ing', không chọn 'they completed' hay 'them complete'."
      },
      {
        "en": "<b>So severe was</b> the winter storm <b>that</b> all regional cargo flights were suspended overnight.",
        "vi": "Cơn bão mùa đông nghiêm trọng đến mức toàn bộ chuyến bay chở hàng khu vực bị tạm ngừng qua đêm.",
        "note": "Đảo ngữ nhấn mạnh với 'So + Adj + was + S + that...'."
      }
    ],
    "pitfalls": [
      {
        "wrong": "Contractors were made submit original safety certificates at the gate.",
        "right": "Contractors were <b>made to submit</b> original safety certificates at the gate.",
        "exp": "Chủ động là 'make sb submit' (V-bare), nhưng khi chia bị động 'be made' bắt buộc phải có 'to' ('made to submit')."
      },
      {
        "wrong": "Expensive although the automated press may be, it doubles daily output.",
        "right": "<b>Expensive though</b> (hoặc <b>Expensive as</b>) the automated press may be, it doubles daily output.",
        "exp": "Cấu trúc đảo tính từ nhượng bộ đầu câu chỉ dùng 'though' hoặc 'as' ngay sau tính từ, TUYỆT ĐỐI không dùng 'although'."
      }
    ],
    "quiz": [
      {
        "q": "Before finalizing the cross-border acquisition, the board insisted on having all overseas assets _____ by an independent accounting firm.",
        "qVi": "Trước khi chốt thương vụ mua lại xuyên biên giới, hội đồng quản trị khăng khăng phải cho toàn bộ tài sản ở nước ngoài _____ bởi một công ty kế toán độc lập.",
        "opts": [
          "value",
          "valuing",
          "valued",
          "to value"
        ],
        "optsVi": [
          "định giá (V nguyên mẫu)",
          "đang định giá (V-ing chủ động)",
          "được định giá (V3/ed bị động nhờ vả)",
          "để định giá (To-V)"
        ],
        "ans": 2,
        "exp": "Cấu trúc nhờ vả bị động lồng sau giới từ 'on': 'having + O(vật: all overseas assets) + V3/ed (valued)' kết hợp dấu hiệu 'by an independent accounting firm' → chọn 'valued'."
      },
      {
        "q": "During the federal compliance review, branch supervisors were made _____ itemized logs of every petty-cash disbursement.",
        "qVi": "Trong đợt kiểm tra tuân thủ liên bang, các giám sát viên chi nhánh bị yêu cầu phải _____ sổ nhật ký chi tiết của mọi khoản chi tiền mặt nhỏ.",
        "opts": [
          "produce",
          "to produce",
          "producing",
          "produced"
        ],
        "optsVi": [
          "xuất trình (V-bare — chỉ dùng chủ động)",
          "xuất trình (To-V sau bị động be made)",
          "đang xuất trình (V-ing)",
          "đã xuất trình (V3/ed)"
        ],
        "ans": 1,
        "exp": "Bẫy kinh điển 850+: 'make + O + V-bare' ở thể chủ động nhưng sang thể BỊ ĐỘNG ('were made') BẮT BUỘC phải khôi phục 'to-V' → chọn 'to produce'."
      },
      {
        "q": "The operations director greatly appreciated _____ the quarterly inventory report ahead of the revised deadline despite the server outage.",
        "qVi": "Giám đốc vận hành đánh giá rất cao _____ báo cáo tồn kho quý trước thời hạn sửa đổi bất chấp sự cố máy chủ.",
        "opts": [
          "them submit",
          "they submitted",
          "theirs submitting",
          "their submitting"
        ],
        "optsVi": [
          "sai cấu trúc (O + V-bare sau appreciate)",
          "sai cấu trúc (appreciate không + mệnh đề không that)",
          "sai đại từ sở hữu (theirs không + V-ing)",
          "việc họ nộp (Tính từ sở hữu + V-ing)"
        ],
        "ans": 3,
        "exp": "Động từ 'appreciate' đi với Danh động từ (V-ing); khi chỉ rõ chủ thể hành động trong văn phong trang trọng TOEIC, dùng Tính từ sở hữu + V-ing → 'their submitting'."
      },
      {
        "q": "Executive board members were impressed by _____ three major distribution contracts within his first quarter at the company.",
        "qVi": "Các thành viên hội đồng điều hành rất ấn tượng trước _____ ba hợp đồng phân phối lớn ngay trong quý đầu tiên làm việc tại công ty.",
        "opts": [
          "his securing",
          "he secured",
          "him secure",
          "himself securing"
        ],
        "optsVi": [
          "việc anh ấy giành được (Sở hữu + V-ing)",
          "sai cấu trúc (sau giới từ 'by' không dùng S+V)",
          "sai cấu trúc (tân ngữ + V-bare)",
          "sai đại từ phản thân"
        ],
        "ans": 0,
        "exp": "Sau giới từ 'by' cần cụm danh từ hoặc danh động từ (Gerund). Cấu trúc Possessive + Gerund chuẩn ngữ pháp trang trọng là 'his securing' (= việc anh ấy ký kết thành công)."
      },
      {
        "q": "So _____ the demand for the new electric delivery vans that the factory immediately added a third overnight assembly shift.",
        "qVi": "Nhu cầu đối với dòng xe tải giao hàng chạy điện mới _____ đến mức nhà máy lập tức bổ sung ca lắp ráp đêm thứ ba.",
        "opts": [
          "was overwhelming",
          "overwhelming was",
          "overwhelmingly was",
          "overwhelmingly did"
        ],
        "optsVi": [
          "sai trật tự (So phải đứng ngay trước Adj)",
          "áp đảo đến mức (So + Adj + be + S)",
          "sai từ loại (trạng từ không đi với 'was')",
          "sai từ loại và trợ động từ"
        ],
        "ans": 1,
        "exp": "Cấu trúc đảo ngữ nhấn mạnh 900+: 'So + Adj (overwhelming) + be (was) + S (the demand...) + that...'. Chọn 'overwhelming was'."
      },
      {
        "q": "_____ the initial licensing fee may appear, the enterprise analytics suite saves clients over $40,000 annually in labor costs.",
        "qVi": "_____ mức phí bản quyền ban đầu có vẻ đắt đỏ, bộ công cụ phân tích doanh nghiệp vẫn giúp khách hàng tiết kiệm hơn 40.000 đô-la chi phí nhân công mỗi năm.",
        "opts": [
          "Although steep",
          "Despite steep",
          "Steep though",
          "However steeply"
        ],
        "optsVi": [
          "sai ngữ pháp (Although không đứng trước Adj + S + V)",
          "sai ngữ pháp (Despite + N, không + Adj + S + V)",
          "Dù có cao đi nữa (Đảo ngữ Adj + though + S + V)",
          "sai từ loại (appear đi với Adj, không + Adv)"
        ],
        "ans": 2,
        "exp": "Động từ nối 'appear' cần Tính từ ('steep', loại 'steeply'). Cấu trúc đảo ngữ nhượng bộ rút gọn đầu câu là 'Adj + though / as + S + V' → chọn 'Steep though'. Không dùng 'Although' hay 'Despite' ở vị trí này."
      }
    ]
  }
];
  if (typeof window !== "undefined") window.__LP_TOEIC_GRAMMAR_P2 = DATA;
  if (typeof module !== "undefined" && module.exports) module.exports = DATA;
})();
