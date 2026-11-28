/* LinguaPath TOEIC Roadmap — Dữ liệu Lộ trình học 4 Chặng chuẩn mục tiêu ETS (0 → 990)
 * 100% cấu trúc nhẹ, 0 import dữ liệu nặng; chỉ định nghĩa khung chặng & tham chiếu ID.
 */
(function (root) {
  "use strict";

  var STORAGE_KEY = "lp_toeic_roadmap_v1";
  var PLACEMENT_KEY = "lp_toeic_placement_v1";

  var READY_MODULES = {
    roadmap: true,
    vocab: true,
    grammar: true,
    listening: true,
    reading: true,
    mock: true,
    sw: true
  };

  var START_LEVELS = [
    {
      id: "zero",
      label: "Mất gốc / Từ số 0",
      shortLabel: "Mất gốc (0)",
      badge: "Chặng 1 • 450",
      targetLevel: "0 → 450",
      startStageIdx: 0,
      desc: "Bắt đầu từ số 0: 12 chuyên đề ngữ pháp lấy gốc, 750 từ tả tranh Part 1 và nghe chép chậm 0.75x."
    },
    {
      id: "basic",
      label: "Nền tảng (~450)",
      shortLabel: "Nền tảng (~450)",
      badge: "Chặng 2 • 650",
      targetLevel: "450 → 650",
      startStageIdx: 1,
      desc: "Bỏ qua Chặng 1; tập trung 920 từ Barron's 600 & văn phòng, Part 2 hỏi–đáp, Part 6 và Part 7 đoạn đơn."
    },
    {
      id: "intermediate",
      label: "Trung cấp (~650)",
      shortLabel: "Trung cấp (~650)",
      badge: "Chặng 3 • 800",
      targetLevel: "650 → 800",
      startStageIdx: 2,
      desc: "Đi thẳng vào Part 3–4 hội thoại/bài nói, Part 7 đoạn kép và cụm từ thương mại Hackers/ETS."
    },
    {
      id: "advanced",
      label: "Bứt phá (~800+)",
      shortLabel: "Bứt phá (~800+)",
      badge: "Chặng 4 • 990",
      targetLevel: "800 → 990",
      startStageIdx: 3,
      desc: "Chinh phục đảo ngữ, giả định, bẫy trả lời gián tiếp Part 2, Part 7 ba đoạn và Full Test bấm giờ 800–990."
    }
  ];

  var PACES = [
    { id: "light", label: "Nhẹ nhàng", dailyDesc: "45–60 phút/ngày", factor: 1.45 },
    { id: "standard", label: "Tiêu chuẩn", dailyDesc: "1.5–2 giờ/ngày", factor: 1.0 },
    { id: "intensive", label: "Cấp tốc", dailyDesc: "3 giờ+/ngày", factor: 0.65 }
  ];

  // Tổng 3,470 từ vựng chia 4 chặng điểm mục tiêu (tiền tố toeic1_ .. toeic4_)
  var VOCAB_LEVEL_TOTALS = {
    1: 750,
    2: 920,
    3: 900,
    4: 900
  };

  var STAGES = [
    {
      id: "stage1",
      order: 1,
      level: 1,
      icon: "m0",
      color: "#b45309",
      badge: "CHẶNG 1 • LẤY GỐC 0 → 450",
      title: "Nền tảng Từ loại, 6 Thì cốt lõi & Tả tranh Part 1",
      levelRange: "0 → 450",
      targetBenchmark: 450,
      swTarget: "S&W 0 → 110",
      baseWeeksMin: 4,
      baseWeeksMax: 5,
      goal: "Nắm vững 12 chuyên đề ngữ pháp lấy gốc, 750 từ tả tranh/hành động Part 1, nghe chậm 0.75x và vượt ngưỡng nền tảng (>= 350 điểm Mini Test) hướng tới mốc 450.",
      tip: "Chưa cần học vội đề dài 200 câu. Hãy hoàn thành 12 bài từ loại & nghe chép chậm để tai quen phát âm Mỹ–Anh–Úc.",
      tasks: [
        {
          id: "t1_grammar",
          module: "grammar",
          moduleLabel: "Ngữ pháp lấy gốc",
          title: "12 chuyên đề Từ loại & 6 Thì cơ bản",
          desc: "Phân biệt cấu trúc S–V–O, hậu tố Danh–Động–Tính–Trạng từ và 6 thì nền tảng hay gặp nhất.",
          evalType: "id_list",
          storageKey: "lp_toeic_grammar_done_v1",
          ids: { prefix: "tg_", start: 1, end: 12, pad: 2 },
          basePath: "toeic/grammar/index.html",
          idParam: "id",
          unitLabel: "chuyên đề"
        },
        {
          id: "t1_vocab",
          module: "vocab",
          moduleLabel: "Từ vựng SRS • Chặng 1",
          title: "750 từ vựng Lấy gốc & Tả tranh Part 1",
          desc: "Động từ hành động mắt/tay/chân, đồ vật văn phòng và giới từ vị trí kèm hình ảnh minh họa.",
          evalType: "toeic_vocab_level",
          storageKey: "lp_toeic_vocab_srs_v1",
          level: 1,
          target: 750,
          defaultUrl: "toeic/vocab/index.html?level=1",
          unitLabel: "từ"
        },
        {
          id: "t1_listen_dict",
          module: "listening",
          moduleLabel: "Nghe nền tảng",
          title: "6 bài Nghe chép chính tả chậm 0.75x",
          desc: "Luyện bắt âm cuối, nối âm và từ khóa ngắn theo cụm câu Part 1–2 ở tốc độ chậm.",
          evalType: "id_list",
          storageKey: "lp_toeic_listening_done_v1",
          ids: { prefix: "tl_d", start: 1, end: 6, pad: 2 },
          basePath: "toeic/listening/index.html",
          idParam: "id",
          unitLabel: "bài"
        },
        {
          id: "t1_listen_p1",
          module: "listening",
          moduleLabel: "Listening Part 1",
          title: "6 bài Luyện Part 1: Tả người & Tả vật",
          desc: "Nhận diện động tác đang diễn ra (be + V-ing) và bẫy bị động tiếp diễn (being + V-ed).",
          evalType: "id_list",
          storageKey: "lp_toeic_listening_done_v1",
          ids: { prefix: "tl_p1_", start: 1, end: 6, pad: 2 },
          basePath: "toeic/listening/index.html",
          idParam: "id",
          unitLabel: "bài"
        },
        {
          id: "t1_read_p5",
          module: "reading",
          moduleLabel: "Reading Part 5",
          title: "6 bộ Part 5: Nhận diện Từ loại 5 giây",
          desc: "Luyện phản xạ điền nhanh Danh–Động–Tính–Trạng từ theo vị trí trước/sau chỗ trống.",
          evalType: "id_list",
          storageKey: "lp_toeic_reading_done_v1",
          ids: { prefix: "tr_p5_", start: 1, end: 6, pad: 2 },
          basePath: "toeic/reading/index.html",
          idParam: "id",
          unitLabel: "bộ"
        },
        {
          id: "t1_mock",
          module: "mock",
          moduleLabel: "Kiểm tra nền tảng (>= 350)",
          title: "2 Đề Mini Test đạt >= 350 điểm",
          desc: "Bài thi rút gọn có chấm điểm quy đổi ETS để kiểm chứng vượt ngưỡng mất gốc hướng tới mốc 450.",
          evalType: "toeic_mock_tier",
          storageKey: "lp_toeic_mock_submissions_v1",
          minScore: 350,
          tier: "mini",
          target: 2,
          defaultUrl: "toeic/mock/index.html?tier=mini",
          unitLabel: "đề"
        }
      ],
      swTasks: [
        {
          id: "t1_sw_sp",
          module: "sw",
          track: "sw",
          moduleLabel: "Speaking Nền tảng • Q1–4",
          title: "2 bài Speaking Q1–4: Đọc to & Tả tranh cơ bản",
          desc: "Luyện phát âm, ngắt nghỉ đọc to thông báo (Q1–2) và miêu tả tranh văn phòng/quán cà phê (Q3–4).",
          evalType: "id_list",
          storageKey: "lp_toeic_sw_done_v1",
          ids: ["tsw_s_q12_01", "tsw_s_q34_01"],
          basePath: "toeic/speaking-writing/index.html",
          idParam: "id",
          unitLabel: "bài"
        },
        {
          id: "t1_sw_wr",
          module: "sw",
          track: "sw",
          moduleLabel: "Writing Nền tảng • Q1–5",
          title: "2 bài Writing Q1–5: Đặt câu theo tranh & 2 từ khóa",
          desc: "Viết câu đơn chuẩn ngữ pháp với thì hiện tại tiếp diễn và giới từ vị trí theo 2 từ khóa gợi ý.",
          evalType: "id_list",
          storageKey: "lp_toeic_sw_done_v1",
          ids: ["tsw_w_q15_01", "tsw_w_q15_02"],
          basePath: "toeic/speaking-writing/index.html",
          idParam: "id",
          unitLabel: "bài"
        }
      ]
    },
    {
      id: "stage2",
      order: 2,
      level: 2,
      icon: "m1",
      color: "#d97706",
      badge: "CHẶNG 2 • CHUẨN ĐẦU RA 450 → 650",
      title: "600 Essential Words, Part 2 Hỏi–Đáp & Part 6–7 Đơn",
      levelRange: "450 → 650",
      targetBenchmark: 650,
      swTarget: "S&W 110 → 140",
      baseWeeksMin: 5,
      baseWeeksMax: 6,
      goal: "Hoàn thành 920 từ Barron's 600 & văn phòng, 17 chuyên đề ngữ pháp trung cấp (Collocations giới từ, Câu hỏi đuôi & Part 6 cơ bản), Part 2, Part 6 và Part 7 đoạn đơn đạt mốc chuẩn đầu ra 650 (>= 550 điểm đề thi thử).",
      tip: "Ở Part 2, luôn tập trung 2 từ đầu câu hỏi (Who/Where/When/How) và loại ngay các đáp án lặp lại từ giống âm.",
      tasks: [
        {
          id: "t2_vocab",
          module: "vocab",
          moduleLabel: "Từ vựng SRS • Chặng 2",
          title: "920 từ Barron's 600 Essential & Văn phòng",
          desc: "Bộ chủ đề kinh điển: Hợp đồng, Tiếp thị, Bảo hành, Tuyển dụng, Mua sắm, Văn phòng kèm Word Family.",
          evalType: "toeic_vocab_level",
          storageKey: "lp_toeic_vocab_srs_v1",
          level: 2,
          target: 920,
          defaultUrl: "toeic/vocab/index.html?level=2",
          unitLabel: "từ"
        },
        {
          id: "t2_grammar",
          module: "grammar",
          moduleLabel: "Ngữ pháp Part 5–6",
          title: "17 chuyên đề Bị động, S–V, Collocations, Câu hỏi đuôi & Part 6 cơ bản",
          desc: "Hòa hợp chủ–vị, To-V/V-ing, Giới từ–Liên từ, Collocations giới từ, Câu hỏi đuôi và thực hành Part 6 cơ bản.",
          evalType: "id_list",
          storageKey: "lp_toeic_grammar_done_v1",
          ids: ["tg_13", "tg_14", "tg_15", "tg_16", "tg_17", "tg_18", "tg_19", "tg_20", "tg_21", "tg_22", "tg_23", "tg_24", "tg_25", "tg_26", "tg_51", "tg_52", "tg_53"],
          basePath: "toeic/grammar/index.html",
          idParam: "id",
          unitLabel: "chuyên đề"
        },
        {
          id: "t2_listen_p2",
          module: "listening",
          moduleLabel: "Listening Part 2",
          title: "12 bài Part 2: Hỏi–Đáp WH, Yes/No, Câu hỏi Đuôi & Trần thuật",
          desc: "Giao diện chuẩn ETS chỉ 3 đáp án A/B/C và ẩn chữ khi nghe để rèn phản xạ thực chiến.",
          evalType: "id_list",
          storageKey: "lp_toeic_listening_done_v1",
          ids: { prefix: "tl_p2_", start: 1, end: 12, pad: 2 },
          basePath: "toeic/listening/index.html",
          idParam: "id",
          unitLabel: "bài"
        },
        {
          id: "t2_read_p6",
          module: "reading",
          moduleLabel: "Reading Part 6",
          title: "8 bộ Part 6: Điền đoạn văn & Điền câu hoàn chỉnh",
          desc: "Luyện ngữ cảnh Email/Thông báo và dạng câu hỏi chọn cả câu phù hợp mạch văn.",
          evalType: "id_list",
          storageKey: "lp_toeic_reading_done_v1",
          ids: { prefix: "tr_p6_", start: 1, end: 8, pad: 2 },
          basePath: "toeic/reading/index.html",
          idParam: "id",
          unitLabel: "bộ"
        },
        {
          id: "t2_read_p7s",
          module: "reading",
          moduleLabel: "Reading Part 7",
          title: "8 bộ Part 7: Đoạn đơn (Single Passages)",
          desc: "Rèn kỹ năng Skimming/Scanning qua Email, Memo, Quảng cáo và Tin nhắn Chat.",
          evalType: "id_list",
          storageKey: "lp_toeic_reading_done_v1",
          ids: { prefix: "tr_p7s_", start: 1, end: 8, pad: 2 },
          basePath: "toeic/reading/index.html",
          idParam: "id",
          unitLabel: "bộ"
        },
        {
          id: "t2_mock",
          module: "mock",
          moduleLabel: "Kiểm tra mốc 550+ → 650",
          title: "4 Đề Mini/Full đạt >= 550 điểm",
          desc: "Đánh giá nhịp làm bài và độ chính xác 2 kỹ năng Nghe–Đọc ở ngưỡng chuẩn đầu ra 450–650.",
          evalType: "toeic_mock_tier",
          storageKey: "lp_toeic_mock_submissions_v1",
          minScore: 550,
          target: 4,
          defaultUrl: "toeic/mock/index.html",
          unitLabel: "đề"
        }
      ],
      swTasks: [
        {
          id: "t2_sw_sp",
          module: "sw",
          track: "sw",
          moduleLabel: "Speaking Cơ bản • Q1–10",
          title: "4 bài Speaking Q1–10: Tả tranh, Hỏi đáp & Bảng biểu",
          desc: "Mở rộng đọc to, tả cảnh đời sống/công trường, trả lời nhanh Q5–7 và đọc lịch trình hội nghị Q8–10.",
          evalType: "id_list",
          storageKey: "lp_toeic_sw_done_v1",
          ids: ["tsw_s_q12_02", "tsw_s_q34_02", "tsw_s_q57_01", "tsw_s_q810_01"],
          basePath: "toeic/speaking-writing/index.html",
          idParam: "id",
          unitLabel: "bài"
        },
        {
          id: "t2_sw_wr",
          module: "sw",
          track: "sw",
          moduleLabel: "Writing Cơ bản • Q1–7",
          title: "4 bài Writing Q1–7: Câu phức & Email phản hồi",
          desc: "Viết câu có cụm từ/mệnh đề thời gian (Q1–5) và viết email xử lý khiếu nại, xác nhận đơn hàng (Q6–7).",
          evalType: "id_list",
          storageKey: "lp_toeic_sw_done_v1",
          ids: ["tsw_w_q15_03", "tsw_w_q15_04", "tsw_w_q67_01", "tsw_w_q67_02"],
          basePath: "toeic/speaking-writing/index.html",
          idParam: "id",
          unitLabel: "bài"
        }
      ]
    },
    {
      id: "stage3",
      order: 3,
      level: 3,
      icon: "m3",
      color: "#0d9488",
      badge: "CHẶNG 3 • DOANH NGHIỆP 650 → 800",
      title: "Hackers/ETS Vocab, Part 3–4 Hội thoại & Part 7 Kép",
      levelRange: "650 → 800",
      targetBenchmark: 800,
      swTarget: "S&W 140 → 170",
      baseWeeksMin: 6,
      baseWeeksMax: 8,
      goal: "Nắm 900 từ & cụm từ thương mại Hackers/Susan Chyn, 16 chuyên đề ngữ pháp trung–cao & Part 6 trung cấp, thành thạo Part 3–4 Graphic, Part 7 đoạn kép hướng tới mốc 800 (đạt >= 750 điểm Full Test).",
      tip: "Khi luyện Part 3–4, hãy đọc trước 3 câu hỏi và từ khóa trong 8 giây nghỉ giữa mỗi đoạn; chú ý bảng biểu Graphic ở các cụm cuối.",
      tasks: [
        {
          id: "t3_vocab",
          module: "vocab",
          moduleLabel: "Từ vựng SRS • Chặng 3",
          title: "900 từ Hackers, ETS & Cụm từ Susan Chyn",
          desc: "Phrasal Verbs, cụm giới từ cố định và từ vựng Marketing, Vận chuyển, Ngân hàng, Bảo hiểm.",
          evalType: "toeic_vocab_level",
          storageKey: "lp_toeic_vocab_srs_v1",
          level: 3,
          target: 900,
          defaultUrl: "toeic/vocab/index.html?level=3",
          unitLabel: "từ"
        },
        {
          id: "t3_grammar",
          module: "grammar",
          moduleLabel: "Ngữ pháp trung–cao",
          title: "16 chuyên đề MĐQH rút gọn, Phân từ, Phrasal Verbs & Part 6 trung cấp",
          desc: "Rút gọn V-ing/V-ed, phân biệt mệnh đề danh ngữ/điều kiện, Phrasal Verbs thương mại và thực hành Part 6 trung cấp.",
          evalType: "id_list",
          storageKey: "lp_toeic_grammar_done_v1",
          ids: ["tg_27", "tg_28", "tg_29", "tg_30", "tg_31", "tg_32", "tg_33", "tg_34", "tg_35", "tg_36", "tg_37", "tg_38", "tg_39", "tg_40", "tg_54", "tg_55"],
          basePath: "toeic/grammar/index.html",
          idParam: "id",
          unitLabel: "chuyên đề"
        },
        {
          id: "t3_listen_p3",
          module: "listening",
          moduleLabel: "Listening Part 3",
          title: "11 bài Part 3: Hội thoại 2–3 người & Graphic",
          desc: "Luyện nghe thông tin phân vai, câu hỏi ngụ ý trong ngoặc kép và đối chiếu lịch trình/bảng biểu.",
          evalType: "id_list",
          storageKey: "lp_toeic_listening_done_v1",
          ids: { prefix: "tl_p3_", start: 1, end: 11, pad: 2 },
          basePath: "toeic/listening/index.html",
          idParam: "id",
          unitLabel: "bài"
        },
        {
          id: "t3_listen_p4",
          module: "listening",
          moduleLabel: "Listening Part 4",
          title: "8 bài Part 4: Bài nói ngắn & Câu hỏi ngụ ý",
          desc: "Thông báo sân bay, tin nhắn thoại, giới thiệu diễn giả và quảng cáo sản phẩm chuẩn ETS.",
          evalType: "id_list",
          storageKey: "lp_toeic_listening_done_v1",
          ids: { prefix: "tl_p4_", start: 1, end: 8, pad: 2 },
          basePath: "toeic/listening/index.html",
          idParam: "id",
          unitLabel: "bài"
        },
        {
          id: "t3_read_p7d",
          module: "reading",
          moduleLabel: "Reading Part 7",
          title: "11 bộ Part 7: Đoạn kép (Double Passages)",
          desc: "Chia đôi màn hình CBT đối chiếu Email đặt hàng ↔ Hóa đơn/Lịch trình kèm bảng Paraphrase.",
          evalType: "id_list",
          storageKey: "lp_toeic_reading_done_v1",
          ids: { prefix: "tr_p7d_", start: 1, end: 11, pad: 2 },
          basePath: "toeic/reading/index.html",
          idParam: "id",
          unitLabel: "bộ"
        },
        {
          id: "t3_mock",
          module: "mock",
          moduleLabel: "Full Test mốc 750+ → 800",
          title: "6 Đề Full Test 200 câu đạt >= 750 điểm",
          desc: "Làm trọn bộ 45p Nghe + 75p Đọc liên hoàn để rèn sức bền 120 phút hướng tới mốc 800.",
          evalType: "toeic_mock_tier",
          storageKey: "lp_toeic_mock_submissions_v1",
          minScore: 750,
          requireFull: true,
          target: 6,
          defaultUrl: "toeic/mock/index.html?tier=full",
          unitLabel: "đề"
        }
      ],
      swTasks: [
        {
          id: "t3_sw_sp",
          module: "sw",
          track: "sw",
          moduleLabel: "Speaking Trung cấp • Q1–11",
          title: "5 bài Speaking Q1–11: Lịch công tác & Nêu quan điểm",
          desc: "Luyện đọc to sự kiện doanh nghiệp, tả tranh nâng cao, trả lời theo lịch trình (Q8–10) và lập luận Q11.",
          evalType: "id_list",
          storageKey: "lp_toeic_sw_done_v1",
          ids: ["tsw_s_q12_03", "tsw_s_q34_03", "tsw_s_q57_02", "tsw_s_q810_02", "tsw_s_q11_01"],
          basePath: "toeic/speaking-writing/index.html",
          idParam: "id",
          unitLabel: "bài"
        },
        {
          id: "t3_sw_wr",
          module: "sw",
          track: "sw",
          moduleLabel: "Writing Trung cấp • Q1–8",
          title: "5 bài Writing Q1–8: Email nghiệp vụ & Bài luận 300+ từ",
          desc: "Câu mệnh đề quan hệ (Q1–5), email hội thảo/tuyển dụng (Q6–7) và viết bài luận nêu quan điểm Q8.",
          evalType: "id_list",
          storageKey: "lp_toeic_sw_done_v1",
          ids: ["tsw_w_q15_05", "tsw_w_q67_03", "tsw_w_q67_04", "tsw_w_q8_01", "tsw_w_q8_02"],
          basePath: "toeic/speaking-writing/index.html",
          idParam: "id",
          unitLabel: "bài"
        }
      ]
    },
    {
      id: "stage4",
      order: 4,
      level: 4,
      icon: "m5",
      color: "#7c3aed",
      badge: "CHẶNG 4 • BỨT PHÁ 800 → 990",
      title: "Paraphrase 800–990, Part 7 Ba đoạn & Full Test thực chiến",
      levelRange: "800 → 990",
      targetBenchmark: 990,
      swTarget: "S&W 170 → 200",
      baseWeeksMin: 5,
      baseWeeksMax: 7,
      goal: "Chinh phục 900 từ nâng cao & cặp Paraphrase, 11 chuyên đề đảo ngữ/giả định/bẫy 800–990, Part 2 trả lời gián tiếp, Part 7 ba đoạn và bứt phá mốc 850–990.",
      tip: "Giai đoạn 800–990 phân hóa ở tốc độ xử lý Part 7 ba đoạn (<1 phút/câu) và các câu trả lời gián tiếp Part 2 (\"Why don't we check the inventory?\" / \"I haven't received the memo yet\").",
      tasks: [
        {
          id: "t4_vocab",
          module: "vocab",
          moduleLabel: "Từ vựng SRS • Chặng 4",
          title: "900 từ 850–990 & Cặp Paraphrase Part 7",
          desc: "Kế toán, Thuế, Báo cáo tài chính, HĐQT và các cặp đồng nghĩa đổi từ giữa đoạn văn và đáp án.",
          evalType: "toeic_vocab_level",
          storageKey: "lp_toeic_vocab_srs_v1",
          level: 4,
          target: 900,
          defaultUrl: "toeic/vocab/index.html?level=4",
          unitLabel: "từ"
        },
        {
          id: "t4_grammar",
          module: "grammar",
          moduleLabel: "Ngữ pháp 850–990",
          title: "11 chuyên đề Đảo ngữ, Giả định cách, Nhờ vả & Bẫy Part 5–6",
          desc: "Subjunctive (suggest/insist that + V-bare), đảo ngữ điều kiện (Should/Were/Had), bị động nhờ vả nâng cao và bẫy 900+.",
          evalType: "id_list",
          storageKey: "lp_toeic_grammar_done_v1",
          ids: ["tg_41", "tg_42", "tg_43", "tg_44", "tg_45", "tg_46", "tg_47", "tg_48", "tg_49", "tg_50", "tg_56"],
          basePath: "toeic/grammar/index.html",
          idParam: "id",
          unitLabel: "chuyên đề"
        },
        {
          id: "t4_listen_adv",
          module: "listening",
          moduleLabel: "Listening 850–990",
          title: "11 bài Bẫy trả lời gián tiếp Part 2 & Nghe 1.2x",
          desc: "Luyện phản xạ với giọng Úc/Anh nhanh, nhiễu đồng âm, câu trả lời hàm ý gián tiếp và hội thoại 3 người.",
          evalType: "id_list",
          storageKey: "lp_toeic_listening_done_v1",
          ids: ["tl_adv_01", "tl_adv_02", "tl_adv_03", "tl_adv_04", "tl_adv_05", "tl_adv_06", "tl_adv_07", "tl_adv_08", "tl_p2_13", "tl_p2_14", "tl_p3_12"],
          basePath: "toeic/listening/index.html",
          idParam: "id",
          unitLabel: "bài"
        },
        {
          id: "t4_read_p7t",
          module: "reading",
          moduleLabel: "Reading Part 7",
          title: "13 bộ Part 7: Đoạn ba (Triple Passages) & Suy luận",
          desc: "Đối chiếu chéo 3 nguồn văn bản (Bài báo + Email + Lịch biểu) dưới áp lực thời gian.",
          evalType: "id_list",
          storageKey: "lp_toeic_reading_done_v1",
          ids: { prefix: "tr_p7t_", start: 1, end: 13, pad: 2 },
          basePath: "toeic/reading/index.html",
          idParam: "id",
          unitLabel: "bộ"
        },
        {
          id: "t4_mock",
          module: "mock",
          moduleLabel: "Full Test mốc 850–990",
          title: "8 Đề Full Test 200 câu đạt >= 850 điểm",
          desc: "Thi thử 120 phút liên tục, kiểm soát tỷ lệ sai <= 15 câu/200 câu để chinh phục 850–990.",
          evalType: "toeic_mock_tier",
          storageKey: "lp_toeic_mock_submissions_v1",
          minScore: 850,
          requireFull: true,
          target: 8,
          defaultUrl: "toeic/mock/index.html?tier=full",
          unitLabel: "đề"
        },
        {
          id: "t4_due_review",
          module: "vocab",
          moduleLabel: "Kỷ luật SRS hằng ngày",
          title: "Ôn sạch toàn bộ từ TOEIC SRS đến hạn",
          desc: "Giữ hàng đợi ôn tập bằng 0 để khóa chặt phản xạ từ vựng trước ngày thi thật.",
          evalType: "due_review",
          storageKey: "lp_toeic_vocab_srs_v1",
          defaultUrl: "toeic/vocab/index.html?filter=due",
          unitLabel: "lượt"
        }
      ],
      swTasks: [
        {
          id: "t4_sw_sp",
          module: "sw",
          track: "sw",
          moduleLabel: "Speaking Bứt phá • Full 11 câu",
          title: "6 bài Speaking nâng cao: Q5–11, Mini Sim & Full Test 11 câu",
          desc: "Phản xạ Q5–11 tốc độ chuẩn ETS, thi thử rút gọn (Mini Sim) và Full Test Speaking 11 câu (0–200).",
          evalType: "id_list",
          storageKey: "lp_toeic_sw_done_v1",
          ids: ["tsw_s_q57_03", "tsw_s_q810_03", "tsw_s_q11_02", "tsw_s_q11_03", "tsw_s_sim_01", "tsw_s_full_01"],
          basePath: "toeic/speaking-writing/index.html",
          idParam: "id",
          unitLabel: "bài"
        },
        {
          id: "t4_sw_wr",
          module: "sw",
          track: "sw",
          moduleLabel: "Writing Bứt phá • Full 8 câu",
          title: "6 bài Writing nâng cao: Email IT, Luận ESG & Full Test 8 câu",
          desc: "Viết email hạ tầng IT, 3 đề luận Band 170–200, Mini Sim và Full Test Writing 8 câu bấm giờ chuẩn ETS.",
          evalType: "id_list",
          storageKey: "lp_toeic_sw_done_v1",
          ids: ["tsw_w_q67_05", "tsw_w_q8_03", "tsw_w_q8_04", "tsw_w_q8_05", "tsw_w_sim_01", "tsw_w_full_01"],
          basePath: "toeic/speaking-writing/index.html",
          idParam: "id",
          unitLabel: "bài"
        }
      ]
    }
  ];

  var api = {
    STORAGE_KEY: STORAGE_KEY,
    PLACEMENT_KEY: PLACEMENT_KEY,
    READY_MODULES: READY_MODULES,
    START_LEVELS: START_LEVELS,
    PACES: PACES,
    VOCAB_LEVEL_TOTALS: VOCAB_LEVEL_TOTALS,
    STAGES: STAGES
  };

  if (typeof window !== "undefined") window.LP_TOEIC_ROADMAP_DATA = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
