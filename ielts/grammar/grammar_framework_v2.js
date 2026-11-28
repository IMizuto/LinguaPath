/**
 * LinguaPath — IELTS Grammar Framework v2.0 (5-Tier Spiral Curriculum + 36 New Lessons)
 * Mở rộng từ 120 bài gốc (item_1..120) lên 156 bài (item_1..156):
 * - Lấp đủ ngữ pháp Cơ bản–Trung cấp chuẩn English Grammar in Use (item_121..132)
 * - Bổ sung ngữ pháp Học thuật & Band 7.5–8.5+ (item_133..156)
 * - Giữ nguyên 100% ID cũ để bảo toàn tiến độ s4_grammar_done.
 */
(function (root) {
  "use strict";

  var TIERS = [
    {
      id: "t1",
      order: 1,
      badge: "TẦNG 1 • BAND 3.5 → 5.0",
      shortTitle: "Tầng 1: Nền tảng & Mẫu câu cốt lõi",
      bandRange: "Band 3.5 → 5.0",
      desc: "Từ loại, danh/đại/tính/trạng từ, giới từ, 5 mẫu câu cơ bản, câu hỏi đuôi, thứ tự tính từ (OSASCOMP) và cấu tạo từ.",
      unitTitles: ["[Grammar] Parts of speech - Từ loại", "[Grammar] Foundation Patterns - Mẫu câu & Nền tảng"]
    },
    {
      id: "t2",
      order: 2,
      badge: "TẦNG 2 • BAND 4.5 → 6.0",
      shortTitle: "Tầng 2: Thì, Động từ & Giới từ cố định",
      bandRange: "Band 4.5 → 6.0",
      desc: "Hệ thống 12 thì, Modals, V-ing/to-V, Do/Make/Have/Get, Thể sai khiến (Causative), Wish, Phrasal Verbs & Collocations giới từ.",
      unitTitles: ["[Grammar] Tenses - Thì"]
    },
    {
      id: "t3",
      order: 3,
      badge: "TẦNG 3 • BAND 5.5 → 6.5",
      shortTitle: "Tầng 3: Mệnh đề, Câu phức & Hòa hợp",
      bandRange: "Band 5.5 → 6.5",
      desc: "Mệnh đề quan hệ, Điều kiện, Gián tiếp, Bị động, Hòa hợp Chủ ngữ–Động từ, Mệnh đề danh từ (Noun Clauses) & Cấu trúc song song.",
      unitTitles: ["[Grammar] Clauses - Mệnh đề"]
    },
    {
      id: "t4",
      order: 4,
      badge: "TẦNG 4 • BAND 6.0 → 7.5",
      shortTitle: "Tầng 4: Ngữ pháp Học thuật & Writing",
      bandRange: "Band 6.0 → 7.5",
      desc: "Liên kết văn bản, Danh từ hóa, Rút gọn mệnh đề phân từ, Hedging, Ngữ pháp mô tả số liệu Task 1, Dấu câu & Cặp từ dễ nhầm.",
      unitTitles: ["[Grammar] in Writing - Văn viết"]
    },
    {
      id: "t5",
      order: 5,
      badge: "TẦNG 5 • BAND 7.5 → 8.5+",
      shortTitle: "Tầng 5: Cấu trúc Ăn điểm GRA Mastery",
      bandRange: "Band 7.5 → 8.5+",
      desc: "Đảo ngữ (Inversion), Câu chẻ nhấn mạnh, Điều kiện hỗn hợp & Giả định thức, Tỉnh lược/Thay thế, Speaking Grammar 7.5+ & Tổng ôn 50 lỗi kinh điển.",
      unitTitles: ["[Grammar] Band 7.5–8.5+ Mastery"]
    }
  ];

  function escAttr(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function makeTheoryHtml(mainTitle, sections, tipText) {
    var html = "<h1>" + mainTitle + "</h1><div class=\"contentblock\">";
    for (var i = 0; i < sections.length; i++) {
      var s = sections[i];
      html += "<ol start=\"" + (i + 1) + "\"><li style=\"list-style-type:upper-roman\"><h1><strong>" + s.heading + "</strong></h1></li></ol>";
      html += s.body;
    }
    if (tipText) {
      html += "<p>Lưu ý: " + tipText + "</p>";
    }
    html += "</div>";
    return html;
  }

  function makeDropdownProblem(problemId, order, instruction, sentences, ruleSummary, tipText) {
    var liHtml = sentences.map(function (item) {
      var opts = "<option value=\"\" disabled selected></option>" + item.options.map(function (op) {
        return "<option value=\"" + escAttr(op) + "\">" + op + "</option>";
      }).join("");
      var sel = "<select class=\"vocab-select\" data-answer=\"" + escAttr(item.answer) + "\">" + opts + "</select>";
      return "<li>" + item.prompt.replace("___", sel) + "</li>";
    }).join("");
    var bodyHtml = "<div><div class=\"g-problem-context\"><p><strong>" + instruction + "</strong></p></div>" +
      "<div class=\"g-problem-data\" data-type=\"dropdown\"><ol start=\"1\">" + liHtml + "</ol></div></div>";
    var expHtml = makeExpBox(ruleSummary, sentences.map(function (s) {
      return "<strong>" + s.answer + "</strong>" + (s.why ? " — " + s.why : "");
    }), tipText);
    return {
      problem: { problemId: problemId, order: order, contextHtml: "<p><strong>" + instruction + "</strong></p>", dataType: "dropdown", bodyHtml: bodyHtml },
      explanation: expHtml
    };
  }

  function makeGapfillProblem(problemId, order, instruction, sentences, ruleSummary, tipText) {
    var liHtml = sentences.map(function (item) {
      var cls = item.wide ? "vocab-input vocab-question vocab-input-sentence" : "vocab-input vocab-question";
      var inp = "<input class=\"" + cls + "\" data-answer=\"" + escAttr(item.answer) + "\" placeholder=\"" + escAttr(item.placeholder || "Nhập đáp án...") + "\">";
      return "<li>" + item.prompt.replace("___", inp) + "</li>";
    }).join("");
    var bodyHtml = "<div><div class=\"g-problem-context\"><p><strong>" + instruction + "</strong></p></div>" +
      "<div class=\"g-problem-data\" data-type=\"gapfill\"><ol start=\"1\">" + liHtml + "</ol></div></div>";
    var expHtml = makeExpBox(ruleSummary, sentences.map(function (s) {
      return "<strong>" + s.answer.split("|")[0] + "</strong>" + (s.why ? " — " + s.why : "");
    }), tipText);
    return {
      problem: { problemId: problemId, order: order, contextHtml: "<p><strong>" + instruction + "</strong></p>", dataType: "gapfill", bodyHtml: bodyHtml },
      explanation: expHtml
    };
  }

  function makeErrorProblem(problemId, order, instruction, sentences, ruleSummary, tipText) {
    var liHtml = sentences.map(function (item) {
      var span = "<span class=\"vocab-error\" data-error=\"" + escAttr(item.wrong) + "\">" + item.right + "</span>";
      return "<li>" + item.prompt.replace("___", span) + "</li>";
    }).join("");
    var bodyHtml = "<div><div class=\"g-problem-context\"><p><strong>" + instruction + "</strong></p></div>" +
      "<div class=\"g-problem-data\" data-type=\"error\"><ol start=\"1\">" + liHtml + "</ol></div></div>";
    var expHtml = makeExpBox(ruleSummary, sentences.map(function (s) {
      return "<del>" + s.wrong + "</del> &rarr; <strong>" + s.right + "</strong>" + (s.why ? " — " + s.why : "");
    }), tipText);
    return {
      problem: { problemId: problemId, order: order, contextHtml: "<p><strong>" + instruction + "</strong></p>", dataType: "error", bodyHtml: bodyHtml },
      explanation: expHtml
    };
  }

  function makeExpBox(ruleSummary, itemsList, tipText) {
    var rows = itemsList.map(function (txt, idx) {
      return "<li><span class=\"g-exp-idx\">" + (idx + 1) + ".</span> " + txt + "</li>";
    }).join("");
    return "<div class=\"g-exp-rich\">" +
      "<p class=\"g-exp-rule\"><strong>Quy tắc trọng tâm:</strong> " + ruleSummary + "</p>" +
      "<div class=\"g-exp-keys\"><div class=\"g-exp-sub\">Đáp án &amp; giải thích từng câu:</div><ul class=\"g-exp-list\">" + rows + "</ul></div>" +
      (tipText ? "<p class=\"g-exp-tip\"><strong>Mẹo IELTS:</strong> " + tipText + "</p>" : "") +
      "</div>";
  }

  var NEW_EXPLANATIONS = {};
  var NEW_ITEMS = [];

  function addLessonPair(cfg) {
    NEW_ITEMS.push({
      id: cfg.theoryId,
      index: cfg.theoryIndex,
      tierId: cfg.tierId,
      band: cfg.band,
      skills: cfg.skills,
      unitTitle: cfg.unitTitle,
      sectionName: cfg.sectionName,
      title: "Lý thuyết: " + cfg.title,
      isPractice: false,
      notesHtml: cfg.notesHtml,
      questions: []
    });

    var qs = [];
    cfg.practiceParts.forEach(function (part) {
      qs.push(part.problem);
      NEW_EXPLANATIONS[String(part.problem.problemId)] = part.explanation;
    });

    NEW_ITEMS.push({
      id: cfg.practiceId,
      index: cfg.practiceIndex,
      tierId: cfg.tierId,
      band: cfg.band,
      skills: cfg.skills,
      unitTitle: cfg.unitTitle,
      sectionName: cfg.sectionName,
      title: "Luyện tập: " + cfg.title,
      isPractice: true,
      notesHtml: "",
      questions: qs
    });
  }

  // =========================================================================
  // TẦNG 1: NỀN TẢNG MẪU CÂU CỐT LÕI (item_121 .. item_128)
  // =========================================================================

  // 1. item_121 - 122: 5 Mẫu câu cốt lõi & Trật tự thành phần câu
  addLessonPair({
    theoryId: "item_121", theoryIndex: 121,
    practiceId: "item_122", practiceIndex: 122,
    tierId: "t1", band: "3.5–5.0", skills: ["Core", "Writing", "Speaking"],
    unitTitle: "[Grammar] Foundation Patterns - Mẫu câu & Nền tảng",
    sectionName: "5 Mẫu câu cốt lõi & Trật tự từ",
    title: "5 Mẫu câu cốt lõi & Trật tự câu",
    notesHtml: makeTheoryHtml(
      "5 Mẫu Câu Cốt Lõi & Trật Tự Thành Phần Câu",
      [
        {
          heading: "5 Mẫu câu nền tảng trong tiếng Anh",
          body: "<table><thead><tr><th>Mẫu câu</th><th>Cấu trúc</th><th>Ví dụ chuẩn</th></tr></thead><tbody>" +
            "<tr><td><strong>1. S + V</strong> (Nội động từ)</td><td>Chủ ngữ + Động từ tự đủ nghĩa</td><td><em>The population <strong>grew</strong> rapidly.</em> / <em>Prices <strong>fell</strong>.</em></td></tr>" +
            "<tr><td><strong>2. S + V + O</strong> (Ngoại động từ)</td><td>Chủ ngữ + Động từ + Tân ngữ</td><td><em>Schools <strong>provide</strong> free textbooks.</em></td></tr>" +
            "<tr><td><strong>3. S + V + C</strong> (Liên động từ)</td><td><em>be, become, seem, remain, feel, look</em> + Tính từ/Danh từ</td><td><em>Air pollution <strong>remains serious</strong>.</em> (KHÔNG dùng <em>seriously</em>)</td></tr>" +
            "<tr><td><strong>4. S + V + IO + DO</strong></td><td><em>give/offer/send/teach</em> + Người + Vật (hoặc + Vật + to/for + Người)</td><td><em>Technology <strong>gives students access</strong> to knowledge.</em></td></tr>" +
            "<tr><td><strong>5. S + V + O + OC</strong></td><td><em>make/keep/consider/find</em> + Tân ngữ + Tính/Danh từ</td><td><em>Public parks <strong>make cities greener</strong>.</em></td></tr></tbody></table>"
        },
        {
          heading: "Trật tự từ chuẩn (Murphy Units 109–110)",
          body: "<ul>" +
            "<li><strong>Động từ đi liền với Tân ngữ:</strong> KHÔNG chen trạng ngữ vào giữa <em>Verb + Object</em>.<br>Sai: <em>I speak very well English.</em> &rarr; Đúng: <em>I speak English <strong>very well</strong>.</em></li>" +
            "<li><strong>Nơi chốn trước Thời gian (Place before Time):</strong><br><em>We arrived <strong>at the airport early this morning</strong>.</em></li>" +
            "<li><strong>Vị trí trạng từ tần suất (always, often, never, usually):</strong> đứng <strong>trước động từ thường</strong>, đứng <strong>sau to be / trợ động từ đầu tiên</strong>.<br><em>He <strong>often commutes</strong> by bus.</em> / <em>She <strong>has never visited</strong> Japan.</em></li>" +
            "</ul>"
        }
      ],
      "Sau các động từ nối (look, feel, sound, become, remain, stay) luôn dùng Tính từ chứ không dùng Trạng từ đuôi -ly."
    ),
    practiceParts: [
      makeDropdownProblem(
        "lp_g_122a", 1,
        "Chọn câu hoặc cụm từ đúng trật tự & mẫu câu chuẩn:",
        [
          { prompt: "Remote work makes employees ___ at home.", options: ["more productive", "more productively", "productivity"], answer: "more productive", why: "Mẫu S + V + O + OC: make + O + Adj." },
          { prompt: "Despite the new policy, housing prices remain ___.", options: ["high", "highly", "height"], answer: "high", why: "Remain là linking verb nên đi với tính từ high." },
          { prompt: "The government ___ last year.", options: ["spent a lot of money on healthcare", "spent on healthcare a lot of money", "spent last year a lot of money"], answer: "spent a lot of money on healthcare", why: "Động từ spend đi liền tân ngữ trực tiếp rồi mới tới giới từ." },
          { prompt: "We attended a seminar ___.", options: ["in Hanoi yesterday", "yesterday in Hanoi", "at yesterday Hanoi"], answer: "in Hanoi yesterday", why: "Quy tắc Place before Time (Nơi chốn trước Thời gian)." },
          { prompt: "Online courses ___ to learn at their own pace.", options: ["allow students", "allow to students", "let students to"], answer: "allow students", why: "Allow + sb + to V (không có giới từ to sau allow)." },
          { prompt: "Students ___ their homework before class.", options: ["usually finish", "finish usually", "are usually finish"], answer: "usually finish", why: "Trạng từ tần suất đứng trước động từ thường." }
        ],
        "Giữ Động từ liền Tân ngữ, Nơi chốn trước Thời gian, Trạng từ tần suất trước V thường / sau be, và dùng Tính từ sau Linking Verbs.",
        "Tránh lỗi 'make + O + adv' hoặc nhét trạng từ vào giữa động từ và tân ngữ trong Speaking & Writing."
      ),
      makeErrorProblem(
        "lp_g_122b", 2,
        "Sửa lỗi sai trật tự từ hoặc mẫu câu trong các câu sau:",
        [
          { prompt: "Maria speaks ___.", wrong: "very fluently English", right: "English very fluently", why: "Không tách động từ speak và tân ngữ English." },
          { prompt: "The city became ___ after the festival.", wrong: "crowdedly", right: "crowded", why: "Become là linking verb, dùng tính từ crowded." },
          { prompt: "They went ___ to attend a conference.", wrong: "last week to London", right: "to London last week", why: "Place (to London) đặt trước Time (last week)." },
          { prompt: "He ___ late for his morning lecture.", wrong: "is never", right: "is never", why: "" }
        ].slice(0, 3).concat([
          { prompt: "My teacher ___ when we ask questions.", wrong: "always is patient", right: "is always patient", why: "Trạng từ tần suất always đứng sau động từ to be." },
          { prompt: "Good lighting keeps workers ___ all day.", wrong: "attentively", right: "attentive", why: "Keep + O + Adjective (mẫu S-V-O-OC)." }
        ]),
        "Luôn kiểm tra 3 mốc: (1) V + O liền nhau, (2) Place + Time, (3) Linking verb + Adjective.",
        "Trong IELTS Writing, dùng cấu trúc 'keep/make + N + Adj' giúp câu súc tích hơn hẳn."
      )
    ]
  });

  // 2. item_123 - 124: Câu hỏi, Phủ định, Question Tags & Short Answers
  addLessonPair({
    theoryId: "item_123", theoryIndex: 123,
    practiceId: "item_124", practiceIndex: 124,
    tierId: "t1", band: "3.5–5.0", skills: ["Core", "Speaking", "Listening"],
    unitTitle: "[Grammar] Foundation Patterns - Mẫu câu & Nền tảng",
    sectionName: "Câu hỏi, Phủ định & Question Tags",
    title: "Câu hỏi, Câu hỏi đuôi & Short Answers",
    notesHtml: makeTheoryHtml(
      "Câu Hỏi, Câu Hỏi Gián Tiếp, Question Tags & Short Answers (Murphy Units 49–52)",
      [
        {
          heading: "Câu hỏi trực tiếp vs. Câu hỏi gián tiếp (Embedded Questions)",
          body: "<ul>" +
            "<li><strong>Câu hỏi trực tiếp (có đảo trợ động từ):</strong> <em>Where <strong>does</strong> she live?</em> / <em>Why <strong>did</strong> costs rise?</em></li>" +
            "<li><strong>Câu hỏi chủ ngữ (Who/What làm chủ ngữ — KHÔNG đảo trợ động từ):</strong> <em>Who <strong>invented</strong> this machine?</em> (KHÔNG nói <em>Who did invent</em>).</li>" +
            "<li><strong>Câu hỏi lồng / gián tiếp (sau <em>Do you know, Could you tell me, I wonder...</em>):</strong> quay về trật tự <strong>S + V</strong> (không đảo ngữ, bỏ <em>do/does/did</em>).<br>Đúng: <em>Could you tell me <strong>where the station is</strong>?</em> (Sai: <em>...where is the station?</em>)</li>" +
            "</ul>"
        },
        {
          heading: "Câu hỏi đuôi (Question Tags) — Nguyên tắc 'Trái dấu'",
          body: "<table><thead><tr><th>Vế chính</th><th>Câu hỏi đuôi</th><th>Ngoại lệ đặc biệt cần nhớ</th></tr></thead><tbody>" +
            "<tr><td>Khẳng định</td><td>Phủ định (<em>You work here, <strong>don't you</strong>?</em>)</td><td><em>I am ..., <strong>aren't I</strong>?</em></td></tr>" +
            "<tr><td>Phủ định / có từ mang nghĩa phủ định (<em>never, rarely, hardly, little, few</em>)</td><td>Khẳng định (<em>He rarely complains, <strong>does he</strong>?</em>)</td><td><em>Let's go, <strong>shall we</strong>?</em><br>Câu mệnh lệnh: <em>Open the door, <strong>will you</strong>?</em><br><em>Everyone/Nobody</em> &rarr; dùng đại từ <strong>they</strong></td></tr>" +
            "</tbody></table>"
        },
        {
          heading: "Đồng tình & Rút gọn (So / Neither / I think so)",
          body: "<ul>" +
            "<li><strong>Đồng tình khẳng định:</strong> <em>So + trợ động từ + S</em> (<em>A: I love reading. — B: <strong>So do I</strong>.</em>)</li>" +
            "<li><strong>Đồng tình phủ định:</strong> <em>Neither + trợ động từ + S</em> (<em>A: I haven't finished. — B: <strong>Neither have I</strong>.</em>)</li>" +
            "<li><strong>Phản hồi ngắn:</strong> <em>I think so / I hope so</em>; phủ định: <em>I don't think so / I hope not</em> (KHÔNG nói <em>I don't hope so</em>).</li>" +
            "</ul>"
        }
      ],
      "Trong IELTS Listening Part 1 & Speaking, câu hỏi gián tiếp (Do you know when it starts?) và question tag rất hay kiểm tra trật tự từ."
    ),
    practiceParts: [
      makeDropdownProblem(
        "lp_g_124a", 1,
        "Chọn đáp án đúng cho Câu hỏi gián tiếp, Question Tag và Đồng tình:",
        [
          { prompt: "Could you tell me ___?", options: ["what time the train leaves", "what time does the train leave", "what time leaves the train"], answer: "what time the train leaves", why: "Sau 'Could you tell me' không đảo trợ động từ." },
          { prompt: "Students rarely miss deadlines here, ___?", options: ["do they", "don't they", "aren't they"], answer: "do they", why: "Rarely mang nghĩa phủ định nên câu hỏi đuôi dùng khẳng định." },
          { prompt: "I'm a bit late for the meeting, ___?", options: ["aren't I", "amn't I", "don't I"], answer: "aren't I", why: "Ngoại lệ cố định: I am ..., aren't I?" },
          { prompt: "Nobody called while I was out, ___?", options: ["did they", "didn't they", "did he"], answer: "did they", why: "Nobody phủ định + quy đổi đại từ số nhiều they." },
          { prompt: "A: I can't swim very well. — B: ___.", options: ["Neither can I", "So can I", "Neither I can"], answer: "Neither can I", why: "Đồng tình với câu phủ định: Neither + modal + S." },
          { prompt: "A: Will it rain this afternoon? — B: ___.", options: ["I hope not", "I don't hope so", "I hope no"], answer: "I hope not", why: "Động từ hope dùng 'I hope not', không dùng 'I don't hope so'." }
        ],
        "Câu hỏi gián tiếp giữ trật tự S + V; Question Tag đảo cực khẳng định/phủ định (chú ý never, rarely, nobody là phủ định); So/Neither luôn đảo trợ động từ lên trước S.",
        "Gặp nobody/everyone/someone trong câu hỏi đuôi luôn đổi sang 'they'."
      ),
      makeGapfillProblem(
        "lp_g_124b", 2,
        "Điền phần câu hỏi đuôi hoặc câu hỏi gián tiếp thích hợp (viết chữ thường):",
        [
          { prompt: "Let's review the grammar rules together, ___?", answer: "shall we", why: "Cấu trúc cố định với Let's." },
          { prompt: "She has lived in Melbourne for five years, ___?", answer: "hasn't she|has not she", why: "Trợ động từ ở thì Hiện tại hoàn thành là has -> hasn't she." },
          { prompt: "Do you know whether ___ open on Sundays? (the library / is)", answer: "the library is", why: "Câu hỏi gián tiếp dạng Yes/No dùng whether + S + V." },
          { prompt: "A: David prefers studying at night. — B: ___ do I.", answer: "so|So", why: "Đồng tình khẳng định dùng So + do/does/did + S." },
          { prompt: "Everyone enjoyed the workshop, ___?", answer: "didn't they|did not they", why: "Everyone lấy đại từ they; enjoyed quá khứ đơn -> didn't they." }
        ],
        "Nắm chắc các ngoại lệ Question Tag: Let's -> shall we; Nobody/Everyone -> they; I am -> aren't I.",
        "Tránh dùng trợ động từ do/does/did trong câu hỏi gián tiếp khẳng định."
      )
    ]
  });

  // 3. item_125 - 126: Thứ tự tính từ (OSASCOMP), Too/Enough, So...that/Such...that & Liên từ
  addLessonPair({
    theoryId: "item_125", theoryIndex: 125,
    practiceId: "item_126", practiceIndex: 126,
    tierId: "t1", band: "3.5–5.0", skills: ["Core", "Writing", "Speaking", "Reading"],
    unitTitle: "[Grammar] Foundation Patterns - Mẫu câu & Nền tảng",
    sectionName: "OSASCOMP, Too/Enough, So...that & Liên từ",
    title: "OSASCOMP, Too/Enough, So/Such & Liên từ",
    notesHtml: makeTheoryHtml(
      "Thứ Tự Tính Từ (OSASCOMP), Too/Enough, So...that & Liên Từ Nền Tảng",
      [
        {
          heading: "Thứ tự nhiều Tính từ đứng trước Danh từ: O-S-A-S-C-O-M-P",
          body: "<table><thead><tr><th>Chữ cái</th><th>Loại tính từ</th><th>Ví dụ</th></tr></thead><tbody>" +
            "<tr><td><strong>O</strong>pinion</td><td>Ý kiến, đánh giá</td><td><em>beautiful, modern, comfortable</em></td></tr>" +
            "<tr><td><strong>S</strong>ize</td><td>Kích cỡ</td><td><em>small, huge, spacious</em></td></tr>" +
            "<tr><td><strong>A</strong>ge</td><td>Tuổi tác</td><td><em>ancient, new, old</em></td></tr>" +
            "<tr><td><strong>S</strong>hape</td><td>Hình dáng</td><td><em>round, square, rectangular</em></td></tr>" +
            "<tr><td><strong>C</strong>olour</td><td>Màu sắc</td><td><em>white, dark blue</em></td></tr>" +
            "<tr><td><strong>O</strong>rigin</td><td>Nguồn gốc</td><td><em>Vietnamese, Japanese, European</em></td></tr>" +
            "<tr><td><strong>M</strong>aterial</td><td>Chất liệu</td><td><em>wooden, plastic, silk</em></td></tr>" +
            "<tr><td><strong>P</strong>urpose</td><td>Mục đích</td><td><em>sleeping (bag), running (shoes)</em></td></tr></tbody></table>" +
            "<p>→ Ví dụ: <em>a <strong>charming small old wooden</strong> house</em> (O-S-A-M).</p>"
        },
        {
          heading: "Too / Enough và So...that / Such...that (Murphy Units 102–103)",
          body: "<ul>" +
            "<li><strong>Too + Adj/Adv + (for sb) + to V</strong> (quá... đến nỗi không thể): <em>Housing is <strong>too expensive for young people to buy</strong>.</em></li>" +
            "<li><strong>Adj/Adv + enough + (for sb) + to V</strong> (đủ... để) ≠ <strong>enough + Noun</strong>: <em>fast <strong>enough</strong></em> nhưng <em><strong>enough money</strong></em>.</li>" +
            "<li><strong>So + Adj/Adv + that + S + V</strong> ≠ <strong>Such + (a/an) + Adj + Noun + that + S + V</strong>.<br><em>The traffic was <strong>so heavy that</strong> I missed the bus.</em> = <em>It was <strong>such heavy traffic that</strong>...</em> (<em>traffic</em> không đếm được nên không có <em>a</em>).</li>" +
            "</ul>"
        },
        {
          heading: "Liên từ Nguyên nhân – Nhượng bộ – Điều kiện (Murphy Units 113–115)",
          body: "<ul>" +
            "<li><strong>Nguyên nhân:</strong> <em>Because / Since / As + <strong>S + V</strong></em> ≠ <em>Because of / Due to + <strong>Noun / V-ing</strong></em>.</li>" +
            "<li><strong>Nhượng bộ:</strong> <em>Although / Even though / Though + <strong>S + V</strong></em> ≠ <em>Despite / In spite of + <strong>Noun / V-ing</strong></em> (KHÔNG viết <em>Despite of</em> hay <em>Although... but...</em>).</li>" +
            "<li><strong>Điều kiện khác If:</strong> <em>Unless</em> (= if not), <em>Provided (that) / As long as</em> (miễn là), <em>In case</em> (phòng khi).</li>" +
            "</ul>"
        }
      ],
      "Trong IELTS Writing không bao giờ ghép chung cặp 'Although ... but ...' hoặc 'Because ... so ...' trong cùng một câu."
    ),
    practiceParts: [
      makeDropdownProblem(
        "lp_g_126a", 1,
        "Chọn phương án chính xác nhất về OSASCOMP, So/Such/Too/Enough và Liên từ:",
        [
          { prompt: "She bought ___ for her grandfather.", options: ["a lovely small antique wooden clock", "a wooden antique lovely small clock", "an antique wooden lovely small clock"], answer: "a lovely small antique wooden clock", why: "OSASCOMP: lovely (Opinion) -> small (Size) -> antique (Age) -> wooden (Material)." },
          { prompt: "It was ___ that all outdoor events were cancelled.", options: ["such severe weather", "so severe weather", "such a severe weather"], answer: "such severe weather", why: "Weather không đếm được nên dùng such + Adj + N (không có a)." },
          { prompt: "Do we have ___ to finish the research project on time?", options: ["enough time", "time enough", "too time"], answer: "enough time", why: "Enough đứng TRƯỚC danh từ (enough + N) và SAU tính/trạng từ." },
          { prompt: "___ the heavy rain, the marathon attracted thousands of runners.", options: ["Despite", "Although", "Despite of"], answer: "Despite", why: "'the heavy rain' là cụm danh từ nên dùng Despite (không bao giờ có 'Despite of')." },
          { prompt: "Take an umbrella with you ___ it rains later.", options: ["in case", "unless", "as long as"], answer: "in case", why: "'In case' = phòng khi điều gì xảy ra." },
          { prompt: "___ there is sufficient funding, the clinic will open next month.", options: ["Provided that", "Unless", "Despite"], answer: "Provided that", why: "'Provided that' = miễn là, với điều kiện là." }
        ],
        "Nhớ vị trí enough (Adj + enough ≠ enough + N), so + Adj ≠ such + (a/an) + Adj + N, và sau Despite/Because of là N/V-ing.",
        "Speaking Part 2 tả đồ vật dùng đúng 2–3 tính từ theo trật tự OSASCOMP giúp tự nhiên và ghi điểm LR ngay."
      ),
      makeErrorProblem(
        "lp_g_126b", 2,
        "Tìm và sửa lỗi sai trong các câu sau:",
        [
          { prompt: "___ he had little experience, he performed brilliantly.", wrong: "Although he had little experience, but", right: "Although he had little experience,", why: "Không dùng đồng thời Although và but." },
          { prompt: "The coffee is ___.", wrong: "enough hot to drink", right: "hot enough to drink", why: "Enough đứng sau tính từ hot." },
          { prompt: "The noise was ___ I couldn't concentrate.", wrong: "such loud that", right: "so loud that", why: "Trước tính từ đứng một mình (không có danh từ) phải dùng so." },
          { prompt: "Many flights were delayed ___.", wrong: "because the dense fog", right: "because of the dense fog", why: "'the dense fog' là cụm danh từ nên cần because of / due to." },
          { prompt: "I brought a coat ___ it gets cold.", wrong: "unless", right: "in case", why: "Mang áo phòng khi trời lạnh dùng 'in case', không phải 'unless' (trừ khi)." }
        ],
        "Tránh dùng cặp liên từ thừa (Although... but, Because... so) và nhớ quy tắc sau Although/Because là mệnh đề S+V.",
        "Trong Writing Task 2, thay 'Because of + N' bằng 'Owing to the fact that + S + V' giúp đa dạng cấu trúc câu."
      )
    ]
  });

  // 4. item_127 - 128: Cấu tạo từ (Word Formation)
  addLessonPair({
    theoryId: "item_127", theoryIndex: 127,
    practiceId: "item_128", practiceIndex: 128,
    tierId: "t1", band: "3.5–5.0", skills: ["Core", "Reading", "Listening", "Writing"],
    unitTitle: "[Grammar] Foundation Patterns - Mẫu câu & Nền tảng",
    sectionName: "Cấu tạo từ (Tiền tố & Hậu tố)",
    title: "Cấu tạo từ (Word Formation)",
    notesHtml: makeTheoryHtml(
      "Cấu Tạo Từ: Tiền Tố (Prefixes) & Hậu Tố (Suffixes)",
      [
        {
          heading: "Hậu tố nhận diện nhanh 4 Từ loại chính",
          body: "<table><thead><tr><th>Từ loại</th><th>Hậu tố phổ biến</th><th>Ví dụ học thuật</th></tr></thead><tbody>" +
            "<tr><td><strong>Danh từ (Noun)</strong></td><td><em>-tion/-sion, -ment, -ness, -ity, -ance/-ence, -ship, -er/-or/-ist</em></td><td><em>education, development, awareness, diversity, importance, economist</em></td></tr>" +
            "<tr><td><strong>Tính từ (Adj)</strong></td><td><em>-al, -able/-ible, -ive, -ous, -ful/-less, -ic, -ant/-ent</em></td><td><em>global, sustainable, effective, hazardous, harmful, economic, significant</em></td></tr>" +
            "<tr><td><strong>Động từ (Verb)</strong></td><td><em>-ize/-ise, -ify, -en, -ate</em></td><td><em>modernize, simplify, strengthen, broaden, allocate</em></td></tr>" +
            "<tr><td><strong>Trạng từ (Adv)</strong></td><td><em>Adj + -ly</em> (cẩn thận từ ngoại lệ: <em>friendly, likely, costly</em> là Tính từ!)</td><td><em>dramatically, significantly, increasingly</em></td></tr></tbody></table>"
        },
        {
          heading: "Tiền tố phủ định & Tiền tố nghĩa học thuật (Reading/Listening)",
          body: "<ul>" +
            "<li><strong>Phủ định / Trái nghĩa:</strong> <em>un-</em> (<em>unfair</em>), <em>in-/im-/il-/ir-</em> (<em>inadequate, impossible, illegal, irresponsible</em>), <em>dis-</em> (<em>disagree</em>), <em>non-</em> (<em>non-renewable</em>).</li>" +
            "<li><strong>Mức độ & Số lượng:</strong> <em>over-</em> (quá mức: <em>overpopulation</em>), <em>under-</em> (thiếu: <em>underfunded</em>), <em>re-</em> (lại: <em>redevelop</em>), <em>multi-</em> (đa: <em>multicultural</em>), <em>inter-</em> (liên: <em>international</em>).</li>" +
            "</ul>"
        }
      ],
      "Trong IELTS Listening/Reading điền từ (Gap-fill), nhìn cấu trúc quanh chỗ trống (the ___ of, a ___ policy, ___ affect) để khóa chính xác từ loại cần điền."
    ),
    practiceParts: [
      makeGapfillProblem(
        "lp_g_128a", 1,
        "Biến đổi từ trong ngoặc sang đúng từ loại để hoàn thành câu học thuật:",
        [
          { prompt: "Governments must raise public ___ of climate change. (AWARE)", answer: "awareness", why: "Sau tính từ public cần danh từ awareness." },
          { prompt: "Solar panels offer a ___ source of energy for cities. (SUSTAIN)", answer: "sustainable", why: "Trước danh từ source cần tính từ sustainable." },
          { prompt: "New sports facilities will ___ community ties. (STRONG)", answer: "strengthen", why: "Sau trợ động từ will cần động từ nguyên thể strengthen (strong -> strength -> strengthen)." },
          { prompt: "Online sales increased ___ during the last decade. (DRAMATIC)", answer: "dramatically", why: "Bổ nghĩa cho động từ increased cần trạng từ dramatically (thêm -ally)." },
          { prompt: "Driving without a licence is ___ in every country. (LEGAL)", answer: "illegal", why: "Tiền tố phủ định cho từ bắt đầu bằng l- là il- (illegal)." },
          { prompt: "Many rural hospitals remain ___ compared to urban ones. (FUND — thiếu kinh phí)", answer: "underfunded", why: "Tiền tố under- nghĩa là thiếu, không đủ." }
        ],
        "Xác định vị trí ngữ pháp của chỗ trống (sau mạo từ/tính từ là Danh từ; trước danh từ là Tính từ; bổ nghĩa động từ là Trạng từ; dùng tiền tố phù hợp với chữ cái đầu).",
        "Ghi nhớ động từ hóa bằng hậu tố -en: wide -> widen, short -> shorten, broad -> broaden, strength -> strengthen."
      ),
      makeDropdownProblem(
        "lp_g_128b", 2,
        "Chọn từ đúng (chú ý phân biệt các tính từ dễ nhầm có đuôi -ly):",
        [
          { prompt: "Investing in public libraries is a ___ solution.", options: ["costly", "cost", "costlily"], answer: "costly", why: "Costly là tính từ nghĩa là tốn kém (không có trạng từ costlily)." },
          { prompt: "People in small towns tend to behave in a ___ way.", options: ["friendly", "friend", "friendlily"], answer: "friendly", why: "Friendly là tính từ (in a friendly way)." },
          { prompt: "Parents have a great ___ to guide their children.", options: ["responsibility", "responsible", "responsibly"], answer: "responsibility", why: "Sau 'a great' cần danh từ responsibility." },
          { prompt: "We need to ___ the registration process for users.", options: ["simplify", "simple", "simply"], answer: "simplify", why: "Sau 'need to' cần động từ simplify." },
          { prompt: "The company is trying to ___ its waste management.", options: ["modernize", "modern", "modernity"], answer: "modernize", why: "Cần động từ modernize." }
        ],
        "Không phải từ nào kết thúc bằng -ly cũng là trạng từ: friendly, lovely, costly, likely, elderly đều là TÍNH TỪ.",
        "Học theo Word Family (1 gốc từ -> 4 dạng N/V/Adj/Adv) giúp tăng tốc Paraphrase trong Writing & Reading."
      )
    ]
  });

  // =========================================================================
  // TẦNG 2: THÌ, ĐỘNG TỪ & GIỚI TỪ CỐ ĐỊNH (item_129 .. item_132)
  // =========================================================================

  // 5. item_129 - 130: Do/Make/Have/Get, Causative, Wish & Had better
  addLessonPair({
    theoryId: "item_129", theoryIndex: 129,
    practiceId: "item_130", practiceIndex: 130,
    tierId: "t2", band: "4.5–6.0", skills: ["Core", "Speaking", "Writing"],
    unitTitle: "[Grammar] Tenses - Thì",
    sectionName: "Do/Make/Have/Get, Causative & Wish",
    title: "Do/Make, Thể sai khiến, Wish & Had better",
    notesHtml: makeTheoryHtml(
      "Động Từ Do/Make/Have/Get, Thể Sai Khiến (Causative) & Cấu Trúc Wish (Murphy Units 35, 39–41, 46)",
      [
        {
          heading: "Phân biệt Collocations kinh điển: DO vs. MAKE",
          body: "<table><thead><tr><th>DO (hoạt động, công việc, trách nhiệm chung)</th><th>MAKE (tạo ra, quyết định, âm thanh, tác động)</th></tr></thead><tbody>" +
            "<tr><td><em>do research / homework / housework / business / exercise</em></td><td><em>make a decision / progress / an effort / a mistake / money</em></td></tr>" +
            "<tr><td><em>do someone a favour / do harm / do damage / do one's best</em></td><td><em>make an impact / sense / an exception / changes / up one's mind</em></td></tr></tbody></table>"
        },
        {
          heading: "Thể Sai Khiến (Causative): Have / Get something done",
          body: "<ul>" +
            "<li><strong>Bị động sai khiến (thuê/nhờ người khác làm gì):</strong> <em>S + have/get + something + <strong>V3/ed</strong></em>.<br><em>Citizens should <strong>have their vehicles inspected</strong> annually.</em></li>" +
            "<li><strong>Chủ động nhờ/thuyết phục:</strong> <em>have sb <strong>V (bare)</strong></em> ≠ <em>get sb <strong>to V</strong></em>.<br><em>The manager had staff <strong>submit</strong> reports</em> = <em>got staff <strong>to submit</strong> reports.</em></li>" +
            "</ul>"
        },
        {
          heading: "Wish / If only & Had better / It's time (Murphy Units 35, 41)",
          body: "<ul>" +
            "<li><strong>Ước ở hiện tại:</strong> <em>S + wish + S + <strong>V2/ed (hoặc were)</strong></em> — <em>I wish cities <strong>had</strong> more cycle lanes.</em></li>" +
            "<li><strong>Tiếc nuối quá khứ:</strong> <em>S + wish + S + <strong>had + V3/ed</strong></em> — <em>I wish I <strong>had studied</strong> harder.</em></li>" +
            "<li><strong>Phàn nàn/Mong thay đổi:</strong> <em>wish + sb + <strong>would + V</strong></em> (không dùng *I wish I would*).</li>" +
            "<li><strong>Had better + V (nguyên mẫu không to):</strong> khuyên/cảnh báo điều nên làm ngay (phủ định: <em>had better not + V</em>).</li>" +
            "<li><strong>It's (high) time + S + V2/ed:</strong> đã đến lúc ai đó phải làm gì — <em>It's high time authorities <strong>took</strong> action.</em></li>" +
            "</ul>"
        }
      ],
      "Trong Writing Task 2, cụm 'It is high time governments took decisive action' là cấu trúc giả định cực kỳ đắt giá."
    ),
    practiceParts: [
      makeDropdownProblem(
        "lp_g_130a", 1,
        "Chọn động từ và cấu trúc chính xác nhất:",
        [
          { prompt: "Universities should ___ more research into renewable energy.", options: ["do", "make", "take"], answer: "do", why: "Collocation cố định: do research." },
          { prompt: "Strict laws can ___ a significant impact on road safety.", options: ["make", "do", "give"], answer: "make", why: "Collocation: make an impact / a difference." },
          { prompt: "We need to have the roof ___ before the rainy season starts.", options: ["repaired", "repair", "repairing"], answer: "repaired", why: "Thể sai khiến bị động: have + something + V3/ed." },
          { prompt: "I wish public transport ___ more reliable in my city.", options: ["were", "is", "will be"], answer: "were", why: "Ước không thật ở hiện tại dùng were / V2." },
          { prompt: "It's high time the council ___ the outdated bridges.", options: ["renovated", "renovates", "will renovate"], answer: "renovated", why: "Cấu trúc 'It's high time + S + V2/ed'." },
          { prompt: "You had better ___ late for the IELTS speaking test.", options: ["not be", "not to be", "don't be"], answer: "not be", why: "Had better + (not) + V nguyên thể không to." }
        ],
        "Nhớ do research/harm/exercise ≠ make progress/decision/impact; have + sth + V3; wish/It's high time lùi thì về quá khứ; had better không đi với to.",
        "Tránh lỗi 'do a mistake / make homework / had better to do'."
      ),
      makeGapfillProblem(
        "lp_g_130b", 2,
        "Hoàn thành câu với từ gợi ý (Causative, Wish, Make/Do):",
        [
          { prompt: "She didn't have time to cut her hair, so she had it ___ at a salon. (cut)", answer: "cut", why: "V3 của cut vẫn là cut (have it cut)." },
          { prompt: "Our boss got everyone ___ an hour earlier yesterday. (leave)", answer: "to leave", why: "Get + somebody + to V (khác với have + sb + V)." },
          { prompt: "I regret missing the deadline. I wish I ___ earlier. (start)", answer: "had started|'d started", why: "Ước ngược với quá khứ dùng had + V3." },
          { prompt: "Careless factories ___ serious damage to local rivers every year. (do/make)", answer: "do", why: "Collocation chuẩn: do damage / do harm to." },
          { prompt: "I would rather ___ by train than drive for five hours. (travel)", answer: "travel", why: "Would rather + V nguyên mẫu (không to)." }
        ],
        "Phân biệt get sb TO V với have sb V, và nhớ I wish + QKHT cho hối tiếc quá khứ.",
        "I would rather + V (cùng chủ ngữ) nhưng I would rather you + V2 (khác chủ ngữ)."
      )
    ]
  });

  // 6. item_131 - 132: Giới từ sau N/Adj/V & Thực hành Phrasal Verbs
  addLessonPair({
    theoryId: "item_131", theoryIndex: 131,
    practiceId: "item_132", practiceIndex: 132,
    tierId: "t2", band: "4.5–6.0", skills: ["Core", "Writing", "Speaking", "Reading"],
    unitTitle: "[Grammar] Tenses - Thì",
    sectionName: "Giới từ cố định & Thực hành Phrasal Verbs",
    title: "Giới từ sau N/Adj/V & Phrasal Verbs học thuật",
    notesHtml: makeTheoryHtml(
      "Giới Từ Cố Định (Murphy Units 129–136) & Cụm Động Từ Học Thuật",
      [
        {
          heading: "Cụm Giới từ cố định sau Danh từ, Tính từ & Động từ",
          body: "<table><thead><tr><th>Loại</th><th>Cụm cố định hay dùng trong IELTS</th></tr></thead><tbody>" +
            "<tr><td><strong>Noun + Prep</strong></td><td><em>demand <strong>for</strong>, reason <strong>for</strong>, solution <strong>to</strong>, impact <strong>on</strong>, increase/decrease <strong>in</strong>, access <strong>to</strong>, lack <strong>of</strong> (N)</em></td></tr>" +
            "<tr><td><strong>Adj + Prep</strong></td><td><em>aware <strong>of</strong>, responsible <strong>for</strong>, dependent <strong>on</strong>, capable <strong>of</strong>, concerned <strong>about</strong>, beneficial <strong>to</strong>, immune <strong>to</strong></em></td></tr>" +
            "<tr><td><strong>Verb + Prep</strong></td><td><em>result <strong>in</strong> (gây ra) ≠ result <strong>from</strong> (do bởi), rely <strong>on</strong>, invest <strong>in</strong>, suffer <strong>from</strong>, cope <strong>with</strong>, lead <strong>to</strong> (+ V-ing)</em></td></tr>" +
            "<tr><td><strong>Không giới từ!</strong></td><td><em>discuss, emphasise, enter, reach, approach, lack (V), mention</em> &rarr; đi thẳng tới tân ngữ!</td></tr></tbody></table>"
        },
        {
          heading: "Phrasal Verbs thiết yếu trong Speaking & Reading (Murphy 137–145)",
          body: "<ul>" +
            "<li><em><strong>carry out</strong></em> (tiến hành nghiên cứu) · <em><strong>bring about</strong></em> (gây ra, mang lại thay đổi)</li>" +
            "<li><em><strong>cut down on</strong></em> (cắt giảm) · <em><strong>phase out</strong></em> (loại bỏ dần) · <em><strong>run out of</strong></em> (cạn kiệt)</li>" +
            "<li><em><strong>keep up with</strong></em> (theo kịp) · <em><strong>look up to</strong></em> (ngưỡng mộ) · <em><strong>put off</strong></em> (trì hoãn)</li>" +
            "<li><em><strong>turn out</strong></em> (hóa ra là) · <em><strong>make up for</strong></em> (bù đắp cho) · <em><strong>end up</strong></em> (kết cục là)</li>" +
            "</ul>"
        }
      ],
      "Sau giới từ 'to' trong 'lead to, contribute to, object to, be used to, look forward to', động từ luôn chia ở dạng V-ing."
    ),
    practiceParts: [
      makeDropdownProblem(
        "lp_g_132a", 1,
        "Chọn giới từ chuẩn xác đi sau Danh từ / Tính từ / Động từ:",
        [
          { prompt: "Heavy traffic often results ___ air pollution in megacities.", options: ["in", "from", "to"], answer: "in", why: "Result in = dẫn đến, gây ra (kết quả)." },
          { prompt: "Public libraries provide free access ___ educational resources.", options: ["to", "for", "with"], answer: "to", why: "Access to + Noun = quyền tiếp cận tới." },
          { prompt: "Many rural clinics suffer ___ a shortage of qualified doctors.", options: ["from", "of", "with"], answer: "from", why: "Suffer from = chịu đựng vấn đề gì." },
          { prompt: "Young people should be aware ___ online privacy risks.", options: ["of", "about", "for"], answer: "of", why: "Be aware of = nhận thức về." },
          { prompt: "There has been a sharp rise ___ demand for electric cars.", options: ["in", "of", "on"], answer: "in", why: "Rise / increase / drop + IN + something." },
          { prompt: "These strategies are highly beneficial ___ working parents.", options: ["to", "for", "with"], answer: "to", why: "Beneficial to (hoặc for, nhưng chuẩn IELTS hay kiểm tra beneficial to sb)." }
        ],
        "Phân biệt rõ 'result in' (gây ra) vs 'result from' (bắt nguồn từ); increase/rise + in; solution/access + to.",
        "Nhớ cặp đối xứng: lack of + N (danh từ) ≠ lack + N (động từ không có of)."
      ),
      makeGapfillProblem(
        "lp_g_132b", 2,
        "Điền Phrasal Verb hoặc tiểu từ thích hợp vào chỗ trống:",
        [
          { prompt: "Governments should phase ___ single-use plastics within five years. (loại bỏ dần)", answer: "out", why: "Phase out = loại bỏ dần." },
          { prompt: "Scientists carried ___ a large survey across 12 countries. (tiến hành)", answer: "out", why: "Carry out a survey/research = tiến hành." },
          { prompt: "We need to cut down ___ sugar intake to prevent diabetes. (cắt giảm)", answer: "on", why: "Cut down on = cắt giảm." },
          { prompt: "It is hard to keep up ___ rapid technological changes. (theo kịp)", answer: "with", why: "Keep up with = theo kịp." },
          { prompt: "Reforms in education can bring ___ long-term economic growth. (mang lại)", answer: "about", why: "Bring about = tạo ra, mang lại." },
          { prompt: "Never put ___ until tomorrow what you can revise today. (trì hoãn)", answer: "off", why: "Put off = trì hoãn (tương đương postpone)." }
        ],
        "Học trọn cụm động từ 2–3 từ đi kèm giới từ cố định (cut down on, keep up with, phase out, carry out, bring about).",
        "Không lạm dụng quá nhiều phrasal verb suồng sã (như kid around) trong Writing Task 2; nhưng carry out, bring about, phase out dùng rất tốt."
      )
    ]
  });

  // =========================================================================
  // TẦNG 3: MỆNH ĐỀ, CÂU PHỨC & SỰ HÒA HỢP (item_133 .. item_138)
  // =========================================================================

  // 7. item_133 - 134: Subject-Verb Agreement
  addLessonPair({
    theoryId: "item_133", theoryIndex: 133,
    practiceId: "item_134", practiceIndex: 134,
    tierId: "t3", band: "5.5–6.5", skills: ["Writing", "Speaking", "Reading"],
    unitTitle: "[Grammar] Clauses - Mệnh đề",
    sectionName: "Hòa hợp Chủ ngữ – Động từ",
    title: "Sự hòa hợp Chủ ngữ – Động từ (S-V Agreement)",
    notesHtml: makeTheoryHtml(
      "Sự Hòa Hợp Chủ Ngữ – Động Từ (Subject–Verb Agreement)",
      [
        {
          heading: "5 Quy tắc dễ mất điểm nhất trong IELTS",
          body: "<table><thead><tr><th>Cấu trúc chủ ngữ</th><th>Động từ chia</th><th>Ví dụ chuẩn</th></tr></thead><tbody>" +
            "<tr><td><em><strong>The number of</strong> + N(số nhiều)</em></td><td><strong>Số ít</strong></td><td><em>The number of commuters <strong>has risen</strong>.</em></td></tr>" +
            "<tr><td><em><strong>A number of</strong> + N(số nhiều)</em> (= many)</td><td><strong>Số nhiều</strong></td><td><em>A number of students <strong>prefer</strong> e-books.</em></td></tr>" +
            "<tr><td><em>Danh từ 1 + giới từ (of/in/with) + Danh từ 2</em></td><td>Chia theo <strong>Danh từ 1</strong></td><td><em>The <strong>quality</strong> of local schools <strong>is</strong> improving.</em></td></tr>" +
            "<tr><td><em>Each / Every / Neither / Either / None of + N(nhiều)</em></td><td><strong>Số ít</strong> (trang trọng)</td><td><em><strong>Each</strong> of the proposals <strong>has</strong> clear merits.</em></td></tr>" +
            "<tr><td><em>V-ing / To-V / Mệnh đề danh từ làm chủ ngữ</em></td><td><strong>Số ít</strong></td><td><em><strong>Investing</strong> in parks <strong>benefits</strong> residents.</em></td></tr>" +
            "</tbody></table>"
        },
        {
          heading: "Cặp liên từ: Neither...nor, Either...or, Not only...but also",
          body: "<ul>" +
            "<li><strong>Chia theo chủ ngữ đứng gần động từ nhất:</strong> <em>Neither the mayor nor <strong>the councillors agree</strong> on the budget.</em></li>" +
            "<li><strong>Cụm từ nối <em>as well as, along with, together with, accompanied by</em>:</strong> chia theo <strong>chủ ngữ đầu tiên</strong>.<br><em>The <strong>teacher</strong>, along with her students, <strong>is</strong> attending the fair.</em></li>" +
            "<li><strong>Phần trăm & Phân số (% of / half of / majority of):</strong> chia theo <strong>danh từ đứng sau of</strong>.<br><em>Over 60% of <strong>water is</strong> wasted</em> ≠ <em>60% of <strong>households recycle</strong> waste.</em></li>" +
            "</ul>"
        }
      ],
      "Gặp chủ ngữ dài trong Writing Task 1 & 2, hãy gạch chân Danh từ chính nằm TRƯỚC giới từ đầu tiên để chia đúng động từ."
    ),
    practiceParts: [
      makeDropdownProblem(
        "lp_g_134a", 1,
        "Chọn dạng động từ hòa hợp đúng với chủ ngữ:",
        [
          { prompt: "The number of university graduates ___ significantly since 2015.", options: ["has increased", "have increased", "are increasing"], answer: "has increased", why: "'The number of + N(nhiều)' luôn đi với động từ số ít." },
          { prompt: "A large number of residents ___ concerned about air quality.", options: ["are", "is", "was"], answer: "are", why: "'A number of' (= nhiều) đi với động từ số nhiều." },
          { prompt: "The rapid growth of online platforms ___ changed shopping habits.", options: ["has", "have", "were"], answer: "has", why: "Danh từ chính đứng trước 'of' là 'growth' (số ít)." },
          { prompt: "Neither the employers nor the manager ___ willing to compromise.", options: ["is", "are", "were"], answer: "is", why: "'Neither A nor B' chia theo B ('the manager' - số ít)." },
          { prompt: "Recycling household waste ___ one of the simplest ways to cut emissions.", options: ["is", "are", "were"], answer: "is", why: "Cụm V-ing làm chủ ngữ luôn chia động từ số ít." },
          { prompt: "Around 70% of global freshwater ___ used for agriculture.", options: ["is", "are", "have been"], answer: "is", why: "Sau '% of' là danh từ không đếm được 'freshwater' -> chia số ít." }
        ],
        "Phân biệt The number of (ít) vs A number of (nhiều); N1 + giới từ + N2 chia theo N1; Neither A nor B chia theo B.",
        "Các danh từ luôn không đếm được (information, equipment, research, traffic, news, economics) luôn đi với động từ số ít."
      ),
      makeErrorProblem(
        "lp_g_134b", 2,
        "Sửa lỗi chia động từ không hòa hợp với chủ ngữ:",
        [
          { prompt: "The price of imported electric cars ___ risen this year.", wrong: "have", right: "has", why: "Chủ ngữ chính là 'The price' (số ít)." },
          { prompt: "Each of the participants ___ given a feedback sheet.", wrong: "were", right: "was", why: "'Each of + N(nhiều)' luôn chia động từ số ít." },
          { prompt: "Learning foreign languages ___ children improve memory.", wrong: "help", right: "helps", why: "Chủ ngữ V-ing 'Learning...' chia động từ số ít." },
          { prompt: "The CEO, along with two assistants, ___ visiting Tokyo today.", wrong: "are", right: "is", why: "Cụm 'along with...' không đổi số lượng của chủ ngữ chính 'The CEO'." },
          { prompt: "There ___ a lot of traffic congestion on the ring road.", wrong: "are", right: "is", why: "Traffic là danh từ không đếm được -> There is." }
        ],
        "Cẩn thận bẫy chủ ngữ giả 'There is/are' và mệnh đề V-ing làm chủ ngữ.",
        "Luôn rà soát chia động từ ở các câu dài có mệnh đề quan hệ chen giữa S và V."
      )
    ]
  });

  // 8. item_135 - 136: Noun Clauses (Mệnh đề danh từ)
  addLessonPair({
    theoryId: "item_135", theoryIndex: 135,
    practiceId: "item_136", practiceIndex: 136,
    tierId: "t3", band: "5.5–6.5", skills: ["Writing", "Speaking", "Reading"],
    unitTitle: "[Grammar] Clauses - Mệnh đề",
    sectionName: "Mệnh đề Danh từ (Noun Clauses)",
    title: "Mệnh đề Danh từ (That / Whether / Wh-clauses)",
    notesHtml: makeTheoryHtml(
      "Mệnh Đề Danh Từ (Noun Clauses) — Vũ Khí Câu Phức Writing & Speaking",
      [
        {
          heading: "Khái niệm & 3 nhóm từ dẫn mệnh đề danh từ",
          body: "<p>Mệnh đề danh từ là một mệnh đề có đủ <strong>S + V</strong> nhưng đóng vai trò như <strong>một danh từ</strong> (làm Chủ ngữ, Tân ngữ hoặc Bổ ngữ).</p>" +
            "<ul>" +
            "<li><strong>Dẫn bằng <em>That</em> (rằng / việc mà):</strong> <em><strong>That</strong> air quality is worsening</em> concerns experts. / <em>Studies show <strong>that</strong> sleep boosts focus.</em></li>" +
            "<li><strong>Dẫn bằng <em>Whether / If</em> (liệu rằng... hay không):</strong> <em><strong>Whether</strong> remote work stays popular depends on company culture.</em> (Đầu câu dùng <em>Whether</em>, KHÔNG dùng <em>If</em>).</li>" +
            "<li><strong>Dẫn bằng <em>What / Why / How / Where / Who</em> (giữ trật tự S + V!):</strong> <em><strong>What</strong> governments should prioritise is healthcare.</em> / <em><strong>How</strong> we spend public funds matters.</em></li>" +
            "</ul>"
        },
        {
          heading: "Phân biệt nhanh WHICH vs. WHAT (Lỗi rất hay gặp)",
          body: "<ul>" +
            "<li><strong>WHAT = <em>the thing(s) that</em></strong> (KHÔNG đứng sau danh từ có sẵn): <em>This is <strong>what</strong> we need.</em></li>" +
            "<li><strong>WHICH</strong> (phải có danh từ đứng trước, hoặc thay cả mệnh đề trước dấu phẩy): <em>This policy, <strong>which</strong> cuts emissions, is popular.</em></li>" +
            "</ul>"
        }
      ],
      "Mẫu câu mở đoạn Task 2 cực hay: 'It is widely believed that + [S+V]' hoặc 'What matters most is that + [S+V]'."
    ),
    practiceParts: [
      makeDropdownProblem(
        "lp_g_136a", 1,
        "Chọn từ dẫn và trật tự đúng cho Mệnh đề danh từ:",
        [
          { prompt: "___ this policy will succeed remains uncertain.", options: ["Whether", "If", "What"], answer: "Whether", why: "Làm chủ ngữ đầu câu mang nghĩa 'liệu rằng' chỉ dùng Whether, không dùng If." },
          { prompt: "Citizens do not fully understand ___.", options: ["why taxes were raised", "why were taxes raised", "that taxes raised"], answer: "why taxes were raised", why: "Trong mệnh đề danh từ giữ nguyên trật tự S + V." },
          { prompt: "___ young graduates need most is practical work experience.", options: ["What", "Which", "That"], answer: "What", why: "What (= the thing that) làm chủ ngữ khi không có danh từ đứng trước." },
          { prompt: "The fact ___ many species face extinction requires urgent action.", options: ["that", "what", "which"], answer: "that", why: "Cấu trúc 'The fact that + mệnh đề đầy đủ' để đồng vị ngữ." },
          { prompt: "Online courses are convenient, ___ explains their rapid growth.", options: ["which", "what", "that"], answer: "which", why: "Thay thế cho cả mệnh đề phía trước sau dấu phẩy chỉ dùng which." },
          { prompt: "How ___ public money directly affects living standards.", options: ["authorities allocate", "do authorities allocate", "allocating"], answer: "authorities allocate", why: "Sau từ để hỏi How trong mệnh đề danh từ phải là S + V." }
        ],
        "Mệnh đề danh từ luôn giữ trật tự khẳng định S + V (không đảo ngữ); đầu câu dùng Whether thay vì If; phân biệt What (không có tiền ngữ) vs Which.",
        "Cấu trúc 'The fact that + S + V + V(số ít)' giúp biến cả một câu thành chủ ngữ hợp lệ rất học thuật."
      ),
      makeGapfillProblem(
        "lp_g_136b", 2,
        "Điền đúng từ dẫn (that / what / which / whether / how) vào chỗ trống:",
        [
          { prompt: "It is undeniable ___ urban greenery improves mental well-being.", answer: "that", why: "Mệnh đề bổ ngữ sau tính từ undeniable dùng that." },
          { prompt: "Nobody knows for sure ___ the economy will recover quickly or not.", answer: "whether", why: "Có cặp 'or not' nên dùng whether." },
          { prompt: "Quality healthcare is ___ every citizen deserves.", answer: "what", why: "What = the thing that." },
          { prompt: "Cities should improve public transit, ___ could reduce traffic congestion.", answer: "which", why: "Which sau dấu phẩy thay cho cả ý trước đó." },
          { prompt: "The problem is ___ we can fund these clean energy projects.", answer: "how", why: "Hỏi về phương thức thực hiện dùng how." }
        ],
        "Ghi nhớ: không có danh từ đứng trước -> dùng What; có danh từ hoặc cả mệnh đề trước dấu phẩy -> dùng Which.",
        "Khi dùng What/That/Whether clause làm chủ ngữ, động từ chính luôn chia ở số ít."
      )
    ]
  });

  // 9. item_137 - 138: Parallel Structure
  addLessonPair({
    theoryId: "item_137", theoryIndex: 137,
    practiceId: "item_138", practiceIndex: 138,
    tierId: "t3", band: "5.5–6.5", skills: ["Writing", "Speaking", "Reading"],
    unitTitle: "[Grammar] Clauses - Mệnh đề",
    sectionName: "Cấu trúc Song song (Parallel Structure)",
    title: "Cấu trúc Song song & Liên từ tương quan",
    notesHtml: makeTheoryHtml(
      "Cấu Trúc Song Song (Parallel Structure) & Liên Từ Tương Quan",
      [
        {
          heading: "Nguyên tắc đồng nhất hình thức ngữ pháp",
          body: "<p>Khi nối các ý bằng <strong>and, or, but, as well as</strong>, mọi thành phần được liệt kê phải <strong>cùng một dạng từ loại hoặc cấu trúc</strong>:</p>" +
            "<ul>" +
            "<li><strong>Cùng Danh từ / Cụm danh từ:</strong> <em>Education develops <strong>creativity, critical thinking, and discipline</strong>.</em></li>" +
            "<li><strong>Cùng V-ing:</strong> <em>She enjoys <strong>reading journals, analysing data, and writing essays</strong>.</em></li>" +
            "<li><strong>Cùng Động từ nguyên thể / to-V:</strong> <em>Authorities aim to <strong>reduce emissions and promote clean transit</strong>.</em></li>" +
            "<li><strong>Cùng Mệnh đề:</strong> <em>Research shows <strong>that exercise lowers stress</strong> and <strong>that sleep restores focus</strong>.</em></li>" +
            "</ul>"
        },
        {
          heading: "Cấu trúc song song với 4 cặp Liên từ Tương quan",
          body: "<ul>" +
            "<li><strong>both A and B</strong> (cả A và B)</li>" +
            "<li><strong>not only A but also B</strong> (không chỉ A mà còn B)</li>" +
            "<li><strong>either A or B</strong> (hoặc A hoặc B) · <strong>neither A nor B</strong> (không A cũng không B)</li>" +
            "<li><strong>rather than / instead of</strong>: <em>It is wiser to invest in schools <strong>rather than build</strong> larger prisons.</em></li>" +
            "</ul>"
        }
      ],
      "Khi dùng 'not only ... but also', kiểm tra ngay xem phần đứng sau 'not only' và 'but also' có cùng loại (cùng V, cùng Prep+N hay cùng Adj) không!"
    ),
    practiceParts: [
      makeDropdownProblem(
        "lp_g_138a", 1,
        "Chọn phương án đảm bảo tính song song ngữ pháp hoàn hảo:",
        [
          { prompt: "Governments should fund schools, build hospitals, and ___ green transport.", options: ["expand", "expanding", "to expand"], answer: "expand", why: "Liệt kê động từ sau should: fund, build, and expand." },
          { prompt: "The campaign aims not only to reduce plastic waste but also ___ recycling.", options: ["to encourage", "encouraging", "encourages"], answer: "to encourage", why: "Cặp song song 'not only to reduce ... but also to encourage'." },
          { prompt: "Success requires patience, determination, and ___.", options: ["adaptability", "being adaptable", "to adapt"], answer: "adaptability", why: "Cùng danh từ trừu tượng: patience, determination, and adaptability." },
          { prompt: "People prefer shopping online because it is fast, convenient, and ___.", options: ["affordable", "offers low prices", "cost-effectively"], answer: "affordable", why: "Cùng tính từ sau 'is': fast, convenient, and affordable." },
          { prompt: "Reading improves vocabulary more effectively than ___ passively.", options: ["watching TV", "to watch TV", "watch TV"], answer: "watching TV", why: "So sánh trực tiếp hai V-ing: Reading ... than watching TV." }
        ],
        "Các thành phần nối bởi liên từ đơn và liên từ tương quan (and, or, than, both...and, not only...but also) phải cùng loại ngữ pháp.",
        "Sửa lỗi song song là cách nhanh nhất để câu Writing Task 2 mượt và đạt band GRA 7.0+."
      ),
      makeErrorProblem(
        "lp_g_138b", 2,
        "Chỉnh lại cụm sai cấu trúc song song trong mỗi câu:",
        [
          { prompt: "The job involves answering emails, scheduling meetings, and ___.", wrong: "to greet visitors", right: "greeting visitors", why: "Đồng bộ chuỗi V-ing: answering, scheduling, greeting." },
          { prompt: "She is both intelligent ___.", wrong: "and works hard", right: "and hardworking", why: "Both + Adj (intelligent) and Adj (hardworking)." },
          { prompt: "We can either take the train or ___.", wrong: "driving there", right: "drive there", why: "Either + V (take) or V (drive) sau can." },
          { prompt: "Not only did the project save money, but it also ___.", wrong: "creating jobs", right: "created jobs", why: "Vế sau it cần động từ chia thì quá khứ created." },
          { prompt: "Walking is healthier and ___ than driving.", wrong: "more cheap", right: "cheaper", why: "Tính từ ngắn cheap dùng cheaper." }
        ],
        "Kiểm tra hai vế trái–phải quanh dấu phẩy liệt kê và quanh chữ and/or/but.",
        "Tránh trộn lẫn 'N, N, and V-ing' trong cùng một chuỗi liệt kê."
      )
    ]
  });

  // =========================================================================
  // TẦNG 4: NGỮ PHÁP HỌC THUẬT & WRITING (item_139 .. item_144)
  // =========================================================================

  // 10. item_139 - 140: Participle Clauses
  addLessonPair({
    theoryId: "item_139", theoryIndex: 139,
    practiceId: "item_140", practiceIndex: 140,
    tierId: "t4", band: "6.0–7.5", skills: ["Writing", "Reading"],
    unitTitle: "[Grammar] in Writing - Văn viết",
    sectionName: "Mệnh đề Phân từ & Rút gọn mệnh đề",
    title: "Mệnh đề Phân từ (Participle Clauses)",
    notesHtml: makeTheoryHtml(
      "Mệnh Đề Phân Từ & Rút Gọn Mệnh Đề (Murphy Units 68, 97)",
      [
        {
          heading: "Rút gọn Mệnh đề Quan hệ (Relative Clause Reduction)",
          body: "<ul>" +
            "<li><strong>Nghĩa Chủ động &rarr; V-ing:</strong> <em>Students <strong>who study</strong> abroad gain independence</em> &rarr; <em>Students <strong>studying</strong> abroad gain independence.</em></li>" +
            "<li><strong>Nghĩa Bị động &rarr; V3/ed:</strong> <em>Policies <strong>which were introduced</strong> in 2020 cut pollution</em> &rarr; <em>Policies <strong>introduced</strong> in 2020 cut pollution.</em></li>" +
            "</ul>"
        },
        {
          heading: "Mệnh đề Phân từ ở đầu câu & Bẫy Dangling Participle",
          body: "<ul>" +
            "<li><strong>Nguyên nhân / Điều kiện chủ động (V-ing / Having + V3):</strong> <em><strong>Facing</strong> rising living costs, young workers delay buying homes.</em> / <em><strong>Having completed</strong> the degree, she applied for a scholarship.</em></li>" +
            "<li><strong>Bị động (V3/ed):</strong> <em><strong>Faced</strong> with heavy congestion, the city expanded its metro network.</em></li>" +
            "<li><strong>Mệnh đề phân từ chỉ hệ quả ở cuối câu (, V-ing):</strong> <em>Car usage rose sharply, <strong>causing</strong> severe air pollution.</em></li>" +
            "<li><strong>QUY TẮC VÀNG tránh Dangling Participle:</strong> Chủ ngữ đứng ngay sau dấu phẩy <strong>BẮT BUỘC</strong> phải là chủ ngữ thực hiện/chịu tác động của cụm phân từ đứng đầu câu.<br>" +
            "Sai: <em><strong>Walking</strong> through the park, the trees looked beautiful.</em> (Cây không thể đi bộ!)<br>" +
            "Đúng: <em><strong>Walking</strong> through the park, <strong>visitors</strong> admired the beautiful trees.</em></li>" +
            "</ul>"
        }
      ],
      "Trong Writing Task 1, dùng ', reaching a peak of...' hoặc ', followed by a decline...' là cách gọn nhất để mô tả chuỗi số liệu."
    ),
    practiceParts: [
      makeDropdownProblem(
        "lp_g_140a", 1,
        "Chọn cụm phân từ đúng ngữ pháp và tránh lỗi sai chủ ngữ (Dangling Participle):",
        [
          { prompt: "___ in heavy traffic every day, commuters often feel stressed.", options: ["Stuck", "Sticking", "Having stuck"], answer: "Stuck", why: "Nghĩa bị động (bị kẹt xe) -> dùng V3 Stuck." },
          { prompt: "The report ___ by the ministry highlights urban poverty.", options: ["published", "publishing", "was published"], answer: "published", why: "Rút gọn mệnh đề quan hệ bị động (which was published -> published)." },
          { prompt: "___ all necessary data, the researchers wrote their final paper.", options: ["Having collected", "Collected", "Collecting by"], answer: "Having collected", why: "Nhấn mạnh hành động thu thập đã xong trước khi viết -> Having + V3." },
          { prompt: "Faced with rising housing prices, ___.", options: ["authorities built more social apartments", "social apartments became an urgent need", "the construction budget was discussed"], answer: "authorities built more social apartments", why: "'authorities' mới là chủ thể đối mặt với giá nhà tăng (Faced with...)." },
          { prompt: "Oil consumption dropped in 2020, ___ a 15-year low.", options: ["reaching", "reached", "and reaching"], answer: "reaching", why: "Mệnh đề phân từ chỉ hệ quả chủ động ở cuối câu dùng ', reaching...'." },
          { prompt: "Applicants ___ fluent English will have a clear advantage.", options: ["possessing", "possessed", "who possessing"], answer: "possessing", why: "Rút gọn mệnh đề chủ động (who possess -> possessing)." }
        ],
        "Chủ động dùng V-ing (hoặc Having V3 nếu xảy ra trước); Bị động dùng V3/ed; luôn kiểm tra chủ ngữ sau dấu phẩy khớp với phân từ đầu câu.",
        "Cặp 'Looking at the chart, ...' rất hay sai: phía sau phải là 'we can see...', tránh viết 'the number rose'."
      ),
      makeErrorProblem(
        "lp_g_140b", 2,
        "Sửa lỗi phân từ bị động/chủ động hoặc sai chủ ngữ:",
        [
          { prompt: "Products ___ online can be delivered within hours.", wrong: "purchasing", right: "purchased", why: "Sản phẩm ĐƯỢC mua online (bị động) -> purchased." },
          { prompt: "___ from the hill, the old town looks peaceful.", wrong: "Seeing", right: "Seen", why: "Thị trấn ĐƯỢC nhìn từ đồi -> Seen." },
          { prompt: "People ___ near airports suffer from noise pollution.", wrong: "lived", right: "living", why: "Rút gọn chủ động (who live -> living)." },
          { prompt: "___ with this issue, students need better guidance.", wrong: "Confronting", right: "Confronted", why: "Be confronted with = đối mặt với -> rút gọn bị động Confronted." },
          { prompt: "Emissions fell by 10%, ___ air quality noticeably.", wrong: "improved", right: "improving", why: "Chỉ kết quả chủ động sau dấu phẩy dùng V-ing (improving)." }
        ],
        "Hỏi nhanh danh từ đứng gần phân từ: nó 'tự làm' (V-ing) hay 'bị tác động' (V3/ed)?",
        "Hạn chế lạm dụng rút gọn khi chủ ngữ hai vế khác nhau hoàn toàn."
      )
    ]
  });

  // 11. item_141 - 142: Hedging & Task 1 Data Grammar
  addLessonPair({
    theoryId: "item_141", theoryIndex: 141,
    practiceId: "item_142", practiceIndex: 142,
    tierId: "t4", band: "6.0–7.5", skills: ["Writing", "Speaking"],
    unitTitle: "[Grammar] in Writing - Văn viết",
    sectionName: "Hedging & Ngữ pháp Số liệu Task 1",
    title: "Hedging Học thuật & Ngữ pháp Số liệu Task 1",
    notesHtml: makeTheoryHtml(
      "Ngôn Ngữ Rào Đón (Hedging) & Ngữ Pháp Mô Tả Số Liệu Task 1",
      [
        {
          heading: "Hedging — Tránh khẳng định tuyệt đối 100% trong Task 2",
          body: "<p>Văn phong học thuật Band 7.0+ tránh dùng <em>always, never, everyone, prove, definitely</em>. Thay bằng:</p>" +
            "<ul>" +
            "<li><strong>Động từ rào đón:</strong> <em>tend to, appear to, seem to, suggest, indicate, may/might/could</em>.</li>" +
            "<li><strong>Trạng từ & Tính từ:</strong> <em>arguably, generally, potentially, likely to, it is possible that</em>.</li>" +
            "<li><strong>Lượng từ chừng mực:</strong> <em>a significant proportion of, many, the majority of</em> (thay vì <em>all people</em>).</li>" +
            "</ul>"
        },
        {
          heading: "4 Bẫy Ngữ pháp kinh điển khi tả số liệu Task 1",
          body: "<table><thead><tr><th>Cấu trúc chuẩn</th><th>Lỗi hay gặp cần tránh</th></tr></thead><tbody>" +
            "<tr><td><strong>by</strong> (chênh lệch tăng/giảm) vs. <strong>to</strong> (chạm mức cuối) vs. <strong>at</strong> (đứng ở mức)</td><td><em>rose <strong>to</strong> 50%</em> (lên tới 50%) ≠ <em>rose <strong>by</strong> 10%</em> (tăng thêm 10%) ≠ <em>peaked <strong>at</strong> 80%</em> (đạt đỉnh tại 80%).</td></tr>" +
            "<tr><td><strong>that of / those of</strong> (đồng nhất đối tượng so sánh)</td><td>Sai: <em>UK spending was higher than France.</em> &rarr; Đúng: <em>...higher than <strong>that of</strong> France.</em></td></tr>" +
            "<tr><td><strong>respectively</strong> (lần lượt tương ứng)</td><td><em>Bus and rail accounted for 20% and 35%, <strong>respectively</strong>.</em></td></tr>" +
            "<tr><td><strong>account for / make up / comprise</strong> (chiếm %)</td><td><em>Solar energy <strong>accounted for</strong> 15%</em> (KHÔNG chia bị động <em>was accounted for</em> hay thêm <em>of</em> sau <em>comprise</em>).</td></tr>" +
            "</tbody></table>"
        }
      ],
      "Trong biểu đồ quá khứ + tương lai (dự báo đến 2040), giữ thì Quá khứ cho phần đã qua và chuyển sang 'is projected/expected/forecast to + V' cho năm tương lai."
    ),
    practiceParts: [
      makeDropdownProblem(
        "lp_g_142a", 1,
        "Chọn từ/cấu trúc chuẩn cho văn phong học thuật & số liệu Task 1:",
        [
          { prompt: "Between 2000 and 2010, the literacy rate rose from 60% ___ 85%.", options: ["to", "by", "at"], answer: "to", why: "Từ mức A đến mức B dùng 'from A to B'." },
          { prompt: "The unemployment rate grew ___ 4% between 2018 and 2020 (từ 5% lên 9%).", options: ["by", "to", "at"], answer: "by", why: "Chỉ mức độ chênh lệch tăng thêm (+4%) dùng 'by'." },
          { prompt: "Water consumption in Brazil was noticeably higher than ___ in Chile.", options: ["that", "those", "it"], answer: "that", why: "'consumption' là danh từ không đếm được số ít -> dùng 'that' (của)." },
          { prompt: "Transport and housing ___ 22% and 38% of total household spending, respectively.", options: ["accounted for", "were accounted for", "comprised of"], answer: "accounted for", why: "Account for = chiếm bao nhiêu % (chủ động)." },
          { prompt: "Spending on clean energy ___ to triple by 2040.", options: ["is projected", "projects", "was projected"], answer: "is projected", why: "Dự đoán tương lai: is projected/expected to + V." },
          { prompt: "Excessive screen time ___ affect children's sleep quality negatively.", options: ["tends to", "proves to", "must always"], answer: "tends to", why: "Hedging chuẩn: tend to + V." }
        ],
        "Nhớ chuẩn giới từ số liệu: from A to B (chạm mức), rise by X (tăng thêm X), peak at Y (đạt đỉnh tại Y); so sánh cùng đối tượng dùng that of / those of.",
        "Thêm trạng từ mức độ như slightly, marginally, steadily, dramatically trước động từ tả xu hướng để nâng Lexical Resource."
      ),
      makeErrorProblem(
        "lp_g_142b", 2,
        "Sửa lỗi giới từ, so sánh hoặc bị động sai trong các câu Task 1/2 sau:",
        [
          { prompt: "The population of Tokyo is larger than ___.", wrong: "Osaka", right: "that of Osaka", why: "So sánh dân số với dân số (số ít) dùng 'that of'." },
          { prompt: "Internet access in rural areas peaked ___ 45% in 2019.", wrong: "to", right: "at", why: "Đạt đỉnh tại mức cụ thể dùng 'peak at'." },
          { prompt: "Coal ___ over half of total electricity output in 1990.", wrong: "was consisted of", right: "accounted for", why: "Consist of là nội động từ, không chia bị động; hoặc dùng accounted for." },
          { prompt: "Advertising ___ every consumer to buy unnecessary items.", wrong: "always forces", right: "often encourages", why: "Tránh khẳng định tuyệt đối 'always forces' bằng hedging." },
          { prompt: "A sharp decline ___ in print newspaper sales.", wrong: "was occurred", right: "occurred", why: "Occur là nội động từ, không chia bị động." }
        ],
        "Không chia bị động cho nội động từ (occur, happen, rise, fall, consist of) và không quên 'that of / those of'.",
        "Đọc lại Task 1 chỉ cần kiểm tra đúng 3 thứ: Thì của năm, Giới từ (to/by/at), và So sánh (that of/those of)."
      )
    ]
  });

  // 12. item_143 - 144: 20 Cặp từ Học thuật dễ nhầm
  addLessonPair({
    theoryId: "item_143", theoryIndex: 143,
    practiceId: "item_144", practiceIndex: 144,
    tierId: "t4", band: "6.0–7.5", skills: ["Writing", "Speaking", "Reading"],
    unitTitle: "[Grammar] in Writing - Văn viết",
    sectionName: "20 Cặp từ Học thuật Dễ nhầm",
    title: "20 Cặp Động/Tính từ Học thuật Dễ nhầm",
    notesHtml: makeTheoryHtml(
      "Phân Biệt 20 Cặp Động Từ & Tính Từ Học Thuật Dễ Nhầm (Top 50 & 100 Mistakes)",
      [
        {
          heading: "Cặp Động từ & Cấu trúc đi kèm dễ sai nhất",
          body: "<table><thead><tr><th>Cặp từ dễ nhầm</th><th>Cách phân biệt chính xác</th></tr></thead><tbody>" +
            "<tr><td><strong>affect (V) vs. effect (N)</strong></td><td><em>Noise <strong>affects</strong> sleep</em> ≠ <em>has a negative <strong>effect on</strong> sleep</em>.</td></tr>" +
            "<tr><td><strong>rise / rose / risen</strong> (tự tăng — Nội) vs. <strong>raise / raised</strong> (làm tăng cái gì — Ngoại)</td><td><em>Prices <strong>rose</strong></em> ≠ <em>The bank <strong>raised</strong> interest rates.</em></td></tr>" +
            "<tr><td><strong>suggest / recommend</strong> vs. <strong>advise / allow / enable</strong></td><td><em>suggest <strong>doing / that S (should) V</strong></em> (KHÔNG <em>suggest sb to do</em>) ≠ <em>allow/enable sb <strong>to V</strong></em>.</td></tr>" +
            "<tr><td><strong>make / let + sb + V (bare)</strong></td><td>Chủ động KHÔNG có <em>to</em> (bị động của make mới có: <em>be made <strong>to V</strong></em>).</td></tr>" +
            "<tr><td><strong>spend + time/money + (on) + V-ing</strong> vs. <strong>waste / invest</strong></td><td><em>spend funds <strong>building</strong> schools</em> (KHÔNG <em>to build</em>).</td></tr>" +
            "</tbody></table>"
        },
        {
          heading: "Cặp Tính từ & Danh từ Học thuật dễ nhầm nghĩa",
          body: "<ul>" +
            "<li><strong>economic</strong> (thuộc về kinh tế: <em>economic growth</em>) ≠ <strong>economical</strong> (tiết kiệm, ít tốn kém: <em>an economical car</em>).</li>" +
            "<li><strong>historic</strong> (mang ý nghĩa lịch sử lớn: <em>a historic treaty</em>) ≠ <strong>historical</strong> (thuộc về lịch sử: <em>historical records</em>).</li>" +
            "<li><strong>effective</strong> (hiệu quả, đạt kết quả) ≠ <strong>efficient</strong> (năng suất cao, ít tốn thời gian/tiền bạc).</li>" +
            "<li><strong>continual</strong> (lặp đi lặp lại có ngắt quãng) ≠ <strong>continuous</strong> (liên tục không ngừng).</li>" +
            "<li><strong>fewer + N(nhiều)</strong> ≠ <strong>less + N(không đếm được)</strong> · <strong>amount of + N(không đếm được)</strong> ≠ <strong>number of + N(nhiều)</strong>.</li>" +
            "</ul>"
        }
      ],
      "Trong Writing Task 2, cặp 'affect / effect' và 'suggest + V-ing / that S V' là hai vị trí giám khảo chấm lỗi GRA và LR rất kỹ."
    ),
    practiceParts: [
      makeDropdownProblem(
        "lp_g_144a", 1,
        "Chọn từ đúng ngữ pháp & đúng sắc thái học thuật trong ngữ cảnh:",
        [
          { prompt: "Long working hours can seriously ___ employees' mental health.", options: ["affect", "effect", "effecting"], answer: "affect", why: "Sau 'can' cần động từ affect (tác động)." },
          { prompt: "Governments should raise taxes on sugary drinks to achieve an ___ policy.", options: ["effective", "affect", "effect"], answer: "effective", why: "Trước danh từ policy cần tính từ effective (hiệu quả)." },
          { prompt: "Small electric cars are much more ___ to run than large SUVs.", options: ["economical", "economic", "economy"], answer: "economical", why: "Economical = tiết kiệm nhiên liệu/chi phí." },
          { prompt: "The central bank decided to ___ interest rates last month.", options: ["raise", "rise", "arouse"], answer: "raise", why: "Cần ngoại động từ có tân ngữ (interest rates) -> raise." },
          { prompt: "Experts recommend ___ public transit networks before banning private cars.", options: ["expanding", "to expand", "authorities to expand"], answer: "expanding", why: "Recommend + V-ing hoặc + that S (should) V." },
          { prompt: "The museum preserves ___ documents from the 18th century.", options: ["historical", "historic", "history"], answer: "historical", why: "Tài liệu thuộc về lĩnh vực lịch sử dùng historical." }
        ],
        "Phân biệt rõ: affect (V) vs effect (N); rise (nội) vs raise (ngoại + O); economic (kinh tế) vs economical (tiết kiệm); recommend + V-ing.",
        "Không bao giờ viết 'suggest someone to do something' hay 'effect on' khi thiếu động từ have."
      ),
      makeErrorProblem(
        "lp_g_144b", 2,
        "Sửa lỗi dùng sai cặp từ dễ nhầm trong các câu IELTS sau:",
        [
          { prompt: "The coach suggested ___ twice a week before the match.", wrong: "the team to practise", right: "that the team practise", why: "Suggest không đi với sb + to V; phải dùng 'that S + V' hoặc 'practising'." },
          { prompt: "Strict fines will have a positive ___ traffic discipline.", wrong: "affect on", right: "effect on", why: "Sau 'have a positive' cần danh từ effect." },
          { prompt: "Hybrid buses allow commuters ___ money on fuel.", wrong: "saving", right: "to save", why: "Allow + somebody + to V." },
          { prompt: "___ young adults read printed newspapers nowadays.", wrong: "Less", right: "Fewer", why: "Young adults đếm được số nhiều -> dùng Fewer." },
          { prompt: "Cities spend billions of dollars ___ highways each year.", wrong: "to maintain", right: "maintaining", why: "Spend + money + (on) + V-ing." }
        ],
        "Kiểm tra cấu trúc theo sau từng động từ (allow sb to V ≠ suggest that S V ≠ spend money V-ing).",
        "Ghi nhớ: let/make + sb + V không 'to', nhưng be made + to V (khi chia bị động)."
      )
    ]
  });

  // =========================================================================
  // TẦNG 5: BAND 7.5–8.5+ MASTERY (item_145 .. item_156)
  // =========================================================================

  // 13. item_145 - 146: Inversion (Đảo ngữ)
  addLessonPair({
    theoryId: "item_145", theoryIndex: 145,
    practiceId: "item_146", practiceIndex: 146,
    tierId: "t5", band: "7.5–8.5+", skills: ["Writing", "Reading"],
    unitTitle: "[Grammar] Band 7.5–8.5+ Mastery",
    sectionName: "Đảo ngữ (Inversion)",
    title: "Đảo ngữ Học thuật (Inversion)",
    notesHtml: makeTheoryHtml(
      "Đảo Ngữ Học Thuật (Inversion) — Cấu Trúc GRA Band 8.0+",
      [
        {
          heading: "Công thức vàng: Trạng từ phủ định/giới hạn + Trợ động từ + S + V",
          body: "<table><thead><tr><th>Cụm mở đầu câu</th><th>Lưu ý chia đảo ngữ</th><th>Ví dụ chuẩn Band 8.0+</th></tr></thead><tbody>" +
            "<tr><td><strong>Not only ... but also</strong></td><td>Đảo ở <strong>vế đầu</strong> (sau <em>Not only</em>)</td><td><em><strong>Not only does</strong> cycling cut emissions, but it also improves health.</em></td></tr>" +
            "<tr><td><strong>Only by + V-ing / Only when / Only after + Mệnh đề</strong></td><td>Đảo ở <strong>mệnh đề chính phía sau</strong>!</td><td><em>Only when governments invest in transit <strong>will congestion ease</strong>.</em></td></tr>" +
            "<tr><td><strong>Seldom / Rarely / Never / Little</strong></td><td>Đảo ngay ở mệnh đề đầu</td><td><em><strong>Rarely have</strong> researchers observed such a rapid shift.</em></td></tr>" +
            "<tr><td><strong>Under no circumstances / On no account / In no way</strong></td><td>Cấm tuyệt đối / Không bao giờ</td><td><em><strong>Under no circumstances should</strong> personal data be shared.</em></td></tr>" +
            "<tr><td><strong>No sooner ... than / Hardly ... when</strong></td><td>Vế đầu dùng <em>had + S + V3</em></td><td><em><strong>No sooner had</strong> the policy started <strong>than</strong> sales surged.</em></td></tr>" +
            "</tbody></table>"
        },
        {
          heading: "Đảo ngữ Câu điều kiện bỏ IF (giọng văn trang trọng)",
          body: "<ul>" +
            "<li><strong>Loại 1:</strong> <em><strong>Should</strong> the government fail to act, coastal cities will flood.</em> (= If the government fails...)</li>" +
            "<li><strong>Loại 2:</strong> <em><strong>Were</strong> cities to ban cars, air quality would soar.</em> (= If cities banned...)</li>" +
            "<li><strong>Loại 3:</strong> <em><strong>Had</strong> authorities invested earlier, this crisis would have been avoided.</em> (= If authorities had invested...)</li>" +
            "</ul>"
        }
      ],
      "Mỗi bài Writing Task 2 chỉ nên dùng TỐI ĐA 1–2 câu đảo ngữ tự nhiên (ví dụ 1 câu 'Not only does...' hoặc 'Only by... can we...') để tránh gượng ép."
    ),
    practiceParts: [
      makeDropdownProblem(
        "lp_g_146a", 1,
        "Chọn cấu trúc đảo ngữ đúng trật tự chuẩn:",
        [
          { prompt: "Not only ___ carbon emissions, but public transit also saves commuters money.", options: ["does it reduce", "it reduces", "reduces it"], answer: "does it reduce", why: "Not only đứng đầu câu -> đảo trợ động từ does lên trước S." },
          { prompt: "Only by educating young citizens ___.", options: ["can we solve littering", "we can solve littering", "will solved littering"], answer: "can we solve littering", why: "'Only by + V-ing' đảo trợ động từ ở mệnh đề chính phía sau." },
          { prompt: "Under no circumstances ___ to enter the laboratory unsupervised.", options: ["should visitors be allowed", "visitors should be allowed", "are allowed visitors"], answer: "should visitors be allowed", why: "Under no circumstances + modal (should) + S + V." },
          { prompt: "___ earlier, the bridge would not have collapsed.", options: ["Had engineers inspected it", "If engineers would inspect it", "Did engineers inspect it"], answer: "Had engineers inspected it", why: "Đảo ngữ điều kiện loại 3 bỏ If: Had + S + V3." },
          { prompt: "Little ___ how severely the policy would affect small businesses.", options: ["did lawmakers realise", "lawmakers realised", "had realised lawmakers"], answer: "did lawmakers realise", why: "Little đứng đầu câu (nghĩa hầu như không) -> did + S + V(nguyên thể)." },
          { prompt: "___ to introduce stricter penalties, illegal dumping would drop.", options: ["Were the council", "Should the council", "Had the council"], answer: "Were the council", why: "Đảo ngữ điều kiện loại 2 giả định: Were + S + to V, ... would + V." }
        ],
        "Phân biệt 2 nhóm: đảo ngay lập tức (Not only, Seldom, Rarely, Under no circumstances) vs đảo ở mệnh đề chính (Only when, Only by, Only after).",
        "Với No sooner... than và Hardly... when, không nhầm cặp liên từ giữa hai vế."
      ),
      makeGapfillProblem(
        "lp_g_146b", 2,
        "Viết lại phần đảo ngữ cho đúng vào chỗ trống (không viết lặp lại vế còn lại):",
        [
          { prompt: "If you need further assistance, contact the office. -> ___ further assistance, contact the office.", answer: "Should you need", why: "Đảo ngữ điều kiện loại 1: Should + S + V." },
          { prompt: "Seldom (have / experts / seen) ___ such rapid urban expansion.", answer: "have experts seen", why: "Seldom + trợ động từ (have) + S + V3." },
          { prompt: "Only when taxes were raised ___ (did / consumption / fall).", answer: "did consumption fall", why: "'Only when + mệnh đề' chỉ đảo ở vế sau." },
          { prompt: "If they had acted promptly, lives would have been saved. -> ___ promptly, lives would have been saved.", answer: "Had they acted", why: "Đảo ngữ loại 3: Had + S + V3." },
          { prompt: "No sooner had the new metro opened ___ commuter traffic declined.", answer: "than", why: "Cặp cố định: No sooner ... than." }
        ],
        "Khi đưa trạng từ phủ định hoặc Only + cụm phụ lên đầu câu, luôn dùng trật tự [Trợ động từ + Chủ ngữ + Động từ chính].",
        "Tránh chia sai động từ chính về V2/s-es sau khi đã mượn did/does ở đầu câu."
      )
    ]
  });

  // 14. item_147 - 148: Cleft Sentences & Emphasis
  addLessonPair({
    theoryId: "item_147", theoryIndex: 147,
    practiceId: "item_148", practiceIndex: 148,
    tierId: "t5", band: "7.5–8.5+", skills: ["Writing", "Speaking"],
    unitTitle: "[Grammar] Band 7.5–8.5+ Mastery",
    sectionName: "Câu Chẻ & Nhấn mạnh (Cleft Sentences)",
    title: "Câu Chẻ & Cấu trúc Nhấn mạnh",
    notesHtml: makeTheoryHtml(
      "Câu Chẻ (Cleft Sentences) & Các Cách Nhấn Mạnh Trong Writing/Speaking",
      [
        {
          heading: "Câu chẻ It-cleft: It is/was + [Thành phần nhấn mạnh] + that/who + ...",
          body: "<ul>" +
            "<li><strong>Nhấn mạnh Chủ ngữ:</strong> <em><strong>It is</strong> chronic stress <strong>that</strong> triggers burnout.</em></li>" +
            "<li><strong>Nhấn mạnh Thời gian / Nguyên nhân:</strong> <em><strong>It was</strong> only after 2010 <strong>that</strong> smartphone usage surged.</em></li>" +
            "<li><strong>Cẩn thận Bẫy:</strong> Dù phần nhấn mạnh số nhiều, động từ sau <em>It</em> vẫn luôn là <strong>is / was</strong> (KHÔNG viết <em>It are parents that...</em>). Và không dùng <em>which</em> ở câu chẻ chuẩn — dùng <strong>that</strong> hoặc <strong>who</strong> (cho người).</li>" +
            "</ul>"
        },
        {
          heading: "Câu chẻ Wh-cleft (Pseudo-cleft) & Nhấn mạnh với Do/Did",
          body: "<ul>" +
            "<li><strong>What + S + V + is/was + ...:</strong> <em><strong>What</strong> developing nations need most <strong>is</strong> affordable clean energy.</em></li>" +
            "<li><strong>All (that) + S + V + is + ...:</strong> <em><strong>All</strong> I want to emphasise <strong>is</strong> consistency.</em></li>" +
            "<li><strong>The reason why / The main thing that ... is (that)...:</strong> cực tự nhiên trong Speaking Part 2–3!</li>" +
            "<li><strong>Nhấn mạnh bằng trợ động từ (do/does/did + V):</strong> <em>Admittedly, automation <strong>does eliminate</strong> routine jobs.</em> (rất hay dùng khi nhượng bộ ở Task 2).</li>" +
            "</ul>"
        }
      ],
      "Trong Writing Task 2 đoạn phản đề (Concession), mẫu 'While technology does bring convenience, it also creates isolation' rất ghi điểm mạch lạc và sắc thái."
    ),
    practiceParts: [
      makeDropdownProblem(
        "lp_g_148a", 1,
        "Chọn cấu trúc câu chẻ & nhấn mạnh đúng ngữ pháp:",
        [
          { prompt: "___ young adults that struggle most with rising housing prices.", options: ["It is", "It are", "There are"], answer: "It is", why: "Câu chẻ luôn bắt đầu bằng 'It is/was + N + that...', bất kể N số nhiều." },
          { prompt: "___ governments need to prioritise is preventive healthcare.", options: ["What", "Which", "That"], answer: "What", why: "Câu chẻ Wh-cleft: What + S + V + is..." },
          { prompt: "Although online learning ___ some drawbacks, its flexibility is unmatched.", options: ["does have", "do have", "is have"], answer: "does have", why: "Nhấn mạnh ý nhượng bộ với chủ ngữ số ít 'online learning' -> does have." },
          { prompt: "It was the lack of funding, rather than poor planning, ___ caused the delay.", options: ["that", "what", "who"], answer: "that", why: "Câu chẻ nhấn mạnh sự vật dùng that." },
          { prompt: "___ matters most in a team is open communication.", options: ["What", "It", "Which"], answer: "What", why: "What matters most = Điều quan trọng nhất." }
        ],
        "It is/was + [X] + that/who ... (luôn dùng It is/was); What + S + V + is ...; và dùng do/does/did + V(nguyên thể) để nhấn mạnh động từ.",
        "Tránh lạm dụng nhiều câu chẻ It is... that trong cùng 1 đoạn văn."
      ),
      makeGapfillProblem(
        "lp_g_148b", 2,
        "Điền từ còn thiếu để hoàn thành câu chẻ / câu nhấn mạnh:",
        [
          { prompt: "It ___ only in 2015 that solar power became cheaper than coal here.", answer: "was", why: "Mốc quá khứ 2015 -> It was." },
          { prompt: "___ frustrates commuters most is unpredictable bus arrival times.", answer: "What|what", why: "What + V + is..." },
          { prompt: "It is local communities ___ suffer most from industrial pollution.", answer: "that|who", why: "Câu chẻ It is ... that/who." },
          { prompt: "While advertising ___ inform buyers, it can also promote overconsumption.", answer: "does", why: "Nhấn mạnh động từ chia ngôi 3 số ít: does inform." },
          { prompt: "___ that citizens ask for is transparent governance. (Tất cả những gì)", answer: "All|all", why: "Cấu trúc nhấn mạnh All (that) S + V + is..." }
        ],
        "Câu chẻ giúp làm nổi bật thông tin trọng tâm (focus) ngay đầu câu.",
        "Rất hiệu quả cho câu Topic Sentence hoặc câu Concluding Sentence của đoạn Body Task 2."
      )
    ]
  });

  // 15. item_149 - 150: Mixed Conditionals & Subjunctive
  addLessonPair({
    theoryId: "item_149", theoryIndex: 149,
    practiceId: "item_150", practiceIndex: 150,
    tierId: "t5", band: "7.5–8.5+", skills: ["Writing", "Speaking", "Reading"],
    unitTitle: "[Grammar] Band 7.5–8.5+ Mastery",
    sectionName: "Điều kiện Hỗn hợp & Thức Giả định",
    title: "Điều kiện Hỗn hợp, But for & Giả định thức",
    notesHtml: makeTheoryHtml(
      "Điều Kiện Hỗn Hợp (Mixed Conditionals), But For & Thức Giả Định (Subjunctive)",
      [
        {
          heading: "Điều kiện Hỗn hợp (Mixed Conditionals)",
          body: "<ul>" +
            "<li><strong>Loại 3 &rarr; Loại 2 (Giả thiết Quá khứ &rarr; Kết quả Hiện tại):</strong> <em>If + S + <strong>had + V3</strong>, S + <strong>would/could + V (now/today)</strong></em>.<br><em>If authorities <strong>had invested</strong> in rail decades ago, cities <strong>would be</strong> less congested <strong>today</strong>.</em></li>" +
            "<li><strong>Loại 2 &rarr; Loại 3 (Tính chất Hiện tại/Luôn đúng &rarr; Kết quả Quá khứ):</strong> <em>If + S + <strong>V2/were</strong>, S + <strong>would have + V3</strong></em>.<br><em>If he <strong>weren't</strong> so disciplined, he <strong>would have given up</strong> last year.</em></li>" +
            "</ul>"
        },
        {
          heading: "Thay thế If bằng But for / Without & Thức Giả định (Subjunctive)",
          body: "<ul>" +
            "<li><strong>Without / But for + Cụm Danh từ</strong> (= Nếu không có...):<br>Hiện tại: <em><strong>Without</strong> strict regulations, air quality <strong>would worsen</strong>.</em><br>Quá khứ: <em><strong>But for</strong> emergency aid, thousands <strong>would have perished</strong>.</em></li>" +
            "<li><strong>Thức Giả định trang trọng (Subjunctive):</strong> Sau các động từ/tính từ mang tính đề xuất, yêu cầu bắt buộc (<em>suggest, recommend, insist, demand, propose; vital, essential, imperative, crucial</em> + <em>that</em>), động từ ở mệnh đề sau luôn ở dạng <strong>nguyên thể không to (kể cả ngôi thứ 3 số ít!)</strong> hoặc <strong>be + V3</strong>:<br><em>It is imperative that every citizen <strong>recycle</strong></em> (hoặc <em><strong>should recycle</strong></em>).<br><em>Experts insisted that the dam <strong>be inspected</strong> immediately.</em></li>" +
            "</ul>"
        }
      ],
      "Cấu trúc 'It is essential that the government invest/allocate...' (động từ nguyên mẫu không thêm -s) là điểm sáng GRA cực mạnh trong phần giải pháp Task 2."
    ),
    practiceParts: [
      makeDropdownProblem(
        "lp_g_150a", 1,
        "Chọn dạng động từ đúng cho Điều kiện hỗn hợp, Without/But for & Subjunctive:",
        [
          { prompt: "If I had accepted that job in Tokyo, I ___ there right now.", options: ["would be living", "would have lived", "will live"], answer: "would be living", why: "Giả thiết quá khứ (had accepted) -> kết quả đang ở hiện tại (right now): would + V / be V-ing." },
          { prompt: "But for international funding, this wildlife reserve ___ years ago.", options: ["would have closed", "would close", "closed"], answer: "would have closed", why: "Mốc quá khứ 'years ago' -> điều kiện loại 3: would have + V3." },
          { prompt: "It is vital that every hospital ___ adequate emergency supplies.", options: ["maintain", "maintains", "maintained"], answer: "maintain", why: "Thức giả định sau 'It is vital that': S + V nguyên mẫu không chia." },
          { prompt: "The committee recommended that the outdated law ___ repealed.", options: ["be", "is", "was"], answer: "be", why: "Thức giả định bị động: (should) be + V3." },
          { prompt: "If she spoke fluent Mandarin, she ___ that contract yesterday.", options: ["would have won", "would win", "wins"], answer: "would have won", why: "Năng lực chung hiện tại (spoke) -> kết quả hôm qua (yesterday): would have V3." }
        ],
        "Điều kiện hỗn hợp (3->2) có dấu hiệu hiện tại như 'now/today' ở vế kết quả; Subjunctive sau vital/recommend/insist dùng V nguyên thể hoặc be + V3.",
        "Dùng 'Without + N, ... would...' giúp viết câu điều kiện ngắn gọn mà không cần dùng 'If'."
      ),
      makeGapfillProblem(
        "lp_g_150b", 2,
        "Điền dạng động từ hoặc từ nối đúng vào chỗ trống:",
        [
          { prompt: "If we had planted more trees ten years ago, the air ___ cleaner today. (be)", answer: "would be", why: "Kết quả hiện tại (today) của hành động quá khứ -> would be." },
          { prompt: "___ for public donations, the charity could not operate. (Nếu không có)", answer: "But|but", why: "Cụm cố định: But for + Noun." },
          { prompt: "Doctors insist that every patient ___ the full course of treatment. (complete)", answer: "complete|should complete", why: "Subjunctive sau insist that: động từ nguyên mẫu complete." },
          { prompt: "It is crucial that children ___ exposed to diverse books early. (be)", answer: "be|should be", why: "Subjunctive bị động: be exposed." },
          { prompt: "Had the city built bike lanes earlier, fewer commuters ___ cars now. (drive)", answer: "would drive|would be driving", why: "Đảo ngữ hỗn hợp (Had + V3 -> would + V now)." }
        ],
        "Ghi nhớ công thức hỗn hợp: Had + V3, S + would + V (now); và V nguyên mẫu sau vital/essential/insist/recommend + that.",
        "Đừng quên 'But for' đi liền với danh từ, KHÔNG đi với mệnh đề S+V."
      )
    ]
  });

  // 16. item_151 - 152: Ellipsis & Substitution
  addLessonPair({
    theoryId: "item_151", theoryIndex: 151,
    practiceId: "item_152", practiceIndex: 152,
    tierId: "t5", band: "7.5–8.5+", skills: ["Writing", "Reading"],
    unitTitle: "[Grammar] Band 7.5–8.5+ Mastery",
    sectionName: "Tỉnh lược & Thay thế (Cohesion)",
    title: "Tỉnh lược & Thay thế (Ellipsis & Substitution)",
    notesHtml: makeTheoryHtml(
      "Tỉnh Lược & Thay Thế (Ellipsis & Substitution) — Nâng Điểm Coherence & Cohesion",
      [
        {
          heading: "Thay thế (Substitution) để không lặp từ trong Writing & Reading",
          body: "<table><thead><tr><th>Loại thay thế</th><th>Cách dùng chính xác</th><th>Ví dụ chuẩn</th></tr></thead><tbody>" +
            "<tr><td><strong>one / ones</strong></td><td>Thay thế danh từ <strong>đếm được</strong> (tránh lặp)</td><td><em>Small firms struggle more than large <strong>ones</strong>.</em></td></tr>" +
            "<tr><td><strong>that / those</strong></td><td>Thay thế danh từ trong so sánh có <em>of/in</em> (cả không đếm được)</td><td><em>Clean energy costs fell below <strong>those</strong> of fossil fuels.</em></td></tr>" +
            "<tr><td><strong>do so / did so / does so</strong></td><td>Thay thế cả cụm <strong>động từ + tân ngữ</strong> đã nêu trước</td><td><em>Schools encourage students to read, and parents should <strong>do so</strong> too.</em></td></tr>" +
            "<tr><td><strong>the former ... the latter</strong></td><td>Thay thế đối tượng đứng trước (former) / đứng sau (latter) trong 2 đối tượng</td><td><em>Both cars and trains pollute, though <strong>the latter</strong> emits far less per passenger.</em></td></tr>" +
            "<tr><td><strong>so / not</strong> (sau động từ nhận thức)</td><td><em>if so / if not; appear so; seem not</em></td><td><em>Will solar capacity double? If <strong>so</strong>, bills will drop.</em></td></tr>" +
            "</tbody></table>"
        },
        {
          heading: "Tỉnh lược (Ellipsis) tránh lặp thừa",
          body: "<ul>" +
            "<li><strong>Lược trợ động từ / động từ lặp sau liên từ hoặc to-V:</strong> <em>She promised to apply, even though she didn't really want <strong>to</strong> (apply).</em></li>" +
            "<li><strong>Lược S + be sau <em>when, while, if, unless, although</em> khi cùng chủ ngữ:</strong> <em><strong>While (they are) waiting</strong> for buses, commuters check news on phones.</em></li>" +
            "</ul>"
        }
      ],
      "Trong IELTS Reading, câu hỏi tham chiếu (Reference) thường hỏi chữ 'ones', 'those', 'do so', 'the latter' thay cho đối tượng nào ở câu trước."
    ),
    practiceParts: [
      makeDropdownProblem(
        "lp_g_152a", 1,
        "Chọn phép thay thế hoặc tỉnh lược chuẩn ngữ pháp nhất:",
        [
          { prompt: "Rural schools often lack resources that urban ___ take for granted.", options: ["ones", "one", "that"], answer: "ones", why: "Thay thế cho danh từ đếm được số nhiều 'schools' -> ones." },
          { prompt: "Authorities pledged to plant a million trees, and they ___ within three years.", options: ["did so", "made so", "did it so"], answer: "did so", why: "Thay cho cả cụm hành động 'planted a million trees' dùng 'did so'." },
          { prompt: "Compare online learning with traditional classrooms: ___ offers much greater flexibility.", options: ["the former", "the latter", "the ones"], answer: "the former", why: "Online learning được nhắc đến ĐẦU TIÊN trong cặp 2 thứ -> the former." },
          { prompt: "Do emissions need to fall by 2030? If ___, green investment must double.", options: ["so", "yes", "that"], answer: "so", why: "Cụm cố định: 'If so' (Nếu đúng như vậy) / 'If not' (Nếu không)." },
          { prompt: "The salaries of software engineers exceed ___ of manual workers.", options: ["those", "that", "ones"], answer: "those", why: "'salaries' là số nhiều đứng trước 'of' -> dùng those." },
          { prompt: "I wanted to attend the conference, but I wasn't able ___.", options: ["to", "so", "for"], answer: "to", why: "Tỉnh lược giữ lại dấu 'to' ở cuối (wasn't able to)." }
        ],
        "One/ones thay N đếm được đứng sau tính từ; that/those thay N trước of/in; do so thay cụm V+O; the former (cái 1) vs the latter (cái 2).",
        "Dùng 'the former / the latter' khi so sánh 2 phương án trong Discussion Essay giúp bài viết cô đọng và tránh lặp từ."
      ),
      makeGapfillProblem(
        "lp_g_152b", 2,
        "Điền đúng từ thay thế/tỉnh lược (ones / those / do so / so / former / latter):",
        [
          { prompt: "Entrepreneurs who adapt quickly outperform ___ who resist change.", answer: "those", why: "Thay cho nhóm đối tượng có mệnh đề quan hệ theo sau: those who..." },
          { prompt: "Old buses emit more fumes than modern ___.", answer: "ones", why: "Sau tính từ modern thay cho buses (đếm được số nhiều) -> ones." },
          { prompt: "Both coal and wind generate power, yet the ___ is renewable.", answer: "latter", why: "Wind đứng thứ 2 trong cặp -> the latter." },
          { prompt: "Citizens should sort waste, and factories must ___ as well.", answer: "do so", why: "Thay cho cụm động từ 'sort waste' -> do so." },
          { prompt: "Cities may need stricter parking limits. If ___, public transit must be expanded first.", answer: "so", why: "If so = Nếu vậy." }
        ],
        "Thay thế chuẩn giúp tăng mạch liên kết tự nhiên (Cohesion) mà không cần lặp lại danh từ hay động từ dài.",
        "Tránh dùng 'the later' (sai chính tả — phải là 'the latter' với hai chữ t)."
      )
    ]
  });

  // 17. item_153 - 154: Grammar for Speaking Band 7.5+
  addLessonPair({
    theoryId: "item_153", theoryIndex: 153,
    practiceId: "item_154", practiceIndex: 154,
    tierId: "t5", band: "7.5–8.5+", skills: ["Speaking"],
    unitTitle: "[Grammar] Band 7.5–8.5+ Mastery",
    sectionName: "Ngữ pháp Thực chiến Speaking Band 7.5+",
    title: "Ngữ pháp Thực chiến IELTS Speaking Band 7.5+",
    notesHtml: makeTheoryHtml(
      "Ngữ Pháp Thực Chiến Cho IELTS Speaking (Tránh Lỗi Thì & Kéo Điểm GRA)",
      [
        {
          heading: "1. Khung chuyển Thì mượt khi nói Part 1 & Part 2",
          body: "<ul>" +
            "<li><strong>Thói quen tuổi thơ vs. Hiện tại:</strong> <em>When I was little, I <strong>used to / would</strong> spend hours..., whereas nowadays I <strong>tend to</strong>...</em></li>" +
            "<li><strong>Kể chuyện Part 2 (Quá khứ đơn + Tiếp diễn + Hoàn thành):</strong> <em>I <strong>was walking</strong> home when I noticed... I <strong>had never seen</strong> anything like it before!</em></li>" +
            "<li><strong>Tương lai khi nói:</strong> <em>I'm <strong>hoping to / planning to</strong>...; Ideally, I<strong>'d love to</strong>...</em></li>" +
            "</ul>"
        },
        {
          heading: "2. 4 Mẫu câu ăn điểm Band 7.5–8.0 dễ nói tự nhiên khi thi",
          body: "<ul>" +
            "<li><strong>Giả định tự nhiên (Part 1 & 3):</strong> <em>If I <strong>had the chance</strong>, I<strong>'d definitely</strong>... / Without smartphones, life <strong>would feel</strong>...</em></li>" +
            "<li><strong>Nhượng bộ ngắn gọn:</strong> <em><strong>Even though</strong> it's pricey, it's totally worth it. / <strong>Despite</strong> being busy, I make time for...</em></li>" +
            "<li><strong>Tự sửa lỗi nhanh mượt mà (Self-correction):</strong> Nếu lỡ nói sai thì (VD <em>Yesterday I go...</em>), sửa ngay tức thì: <em>&rarr; \"Yesterday I go—<strong>sorry, I went</strong> to the museum...\"</em> Giám khảo đánh giá cao khả năng tự kiểm soát ngữ pháp!</li>" +
            "</ul>"
        }
      ],
      "Lý do lớn nhất khiến người nói lưu loát vẫn kẹt GRA ở Band 6.0 là quên chia quá khứ đơn (-ed / V2) khi kể Part 2 và thiếu -s ở danh từ số nhiều / ngôi 3 số ít."
    ),
    practiceParts: [
      makeDropdownProblem(
        "lp_g_154a", 1,
        "Chọn câu nói tự nhiên và chuẩn ngữ pháp Band 7.5+ cho Speaking:",
        [
          { prompt: "Back in primary school, I ___ ride my bike to class every day.", options: ["used to", "am used to", "use to"], answer: "used to", why: "Thói quen trong quá khứ: used to + V." },
          { prompt: "When the rain started, I ___ for the bus with my headphones on.", options: ["was waiting", "am waiting", "waited been"], answer: "was waiting", why: "Hành động nền đang diễn ra trong câu chuyện Part 2 dùng Quá khứ tiếp diễn." },
          { prompt: "To be honest, I'm not used ___ up before 6 a.m.", options: ["to waking", "to wake", "waking"], answer: "to waking", why: "Be used to + V-ing = quen với việc gì." },
          { prompt: "I wish I ___ more free time to pick up photography.", options: ["had", "have", "would have"], answer: "had", why: "I wish + QKĐ cho mong muốn ở hiện tại." },
          { prompt: "___ my heavy workload, I still try to work out three times a week.", options: ["Despite", "Although", "Even though"], answer: "Despite", why: "'my heavy workload' là cụm danh từ -> Despite." },
          { prompt: "If I could live anywhere in the world, I ___ probably choose Kyoto.", options: ["would", "will", "did"], answer: "would", why: "Câu trả lời giả định loại 2: If + V2/could, I'd + V." }
        ],
        "Phân biệt 'used to V' (thói quen cũ) vs 'be used to V-ing' (quen với); kể Part 2 kết hợp Past Simple + Past Continuous + Past Perfect.",
        "Đừng chỉ nói toàn câu đơn thì Hiện tại đơn; cố gắng chèn 1–2 câu 'If I had..., I'd...' hoặc 'When I was younger, I used to...'."
      ),
      makeErrorProblem(
        "lp_g_154b", 2,
        "Bắt và sửa 5 lỗi ngữ pháp thí sinh Việt hay mắc nhất trong phòng thi Speaking:",
        [
          { prompt: "Last summer my family ___ to Da Nang for a short break.", wrong: "go", right: "went", why: "Có 'Last summer' -> bắt buộc chia Quá khứ đơn went." },
          { prompt: "In my opinion, there ___ many advantages of living in a big city.", wrong: "have", right: "are", why: "KHÔNG dịch 'có' là 'There have' — luôn dùng 'There is / There are'." },
          { prompt: "Although the ticket was expensive, ___ we still enjoyed the concert.", wrong: "but", right: "", why: "Bỏ 'but' sau mệnh đề Although (hoặc giữ 'we')." }
        ].slice(0, 2).concat([
          { prompt: "Actually, my brother ___ engineering at a university in Ho Chi Minh City.", wrong: "study", right: "studies", why: "Ngôi 3 số ít 'my brother' ở hiện tại đơn phải thêm -s/es -> studies." },
          { prompt: "I think young people spend too much time ___ social media.", wrong: "to scroll", right: "scrolling", why: "Spend time + V-ing (không dùng to V)." },
          { prompt: "Actually, it really depends ___ the weather and my mood.", wrong: "about", right: "on", why: "Depend ON (không phải depend about)." }
        ]),
        "5 lỗi Speaking phổ biến nhất: quên V2 quá khứ, 'There have' (sai -> There are), quên chia -s ngôi 3, spend time to V, depend about.",
        "Nếu lỡ buột miệng sai, hãy tự sửa mượt mà ngay câu đó — giám khảo đánh giá rất tốt khả năng nhận thức lỗi."
      )
    ]
  });

  // 18. item_155 - 156: Tổng ôn 50 Lỗi Ngữ pháp & Chính tả Kinh điển
  addLessonPair({
    theoryId: "item_155", theoryIndex: 155,
    practiceId: "item_156", practiceIndex: 156,
    tierId: "t5", band: "7.5–8.5+", skills: ["Writing", "Speaking", "Core", "Mistakes"],
    unitTitle: "[Grammar] Band 7.5–8.5+ Mastery",
    sectionName: "Tổng ôn 50 Lỗi Kinh điển IELTS",
    title: "Tổng ôn 50 Lỗi Ngữ pháp & Chính tả IELTS",
    notesHtml: makeTheoryHtml(
      "Checklist Tổng Ôn 50 Lỗi Ngữ Pháp & Chính Tả Kinh Điển (Top 50 & 100 Mistakes)",
      [
        {
          heading: "Nhóm A — Lỗi Động từ, Thì & Trợ động từ (1–15)",
          body: "<ul>" +
            "<li>1. Quên <em>to be</em> với <em>be born</em>: Sai <em>I born in 2003</em> &rarr; Đúng <em>I <strong>was born</strong> in 2003</em>.</li>" +
            "<li>2. Nhầm <em>been</em> vs. <em>gone</em>: <em>She has <strong>been</strong> to Paris</em> (đã đi và về) ≠ <em>has <strong>gone</strong> to Paris</em> (đang ở đó).</li>" +
            "<li>3. Nhầm <em>mustn't</em> (cấm) vs. <em>don't have to</em> (không cần thiết).</li>" +
            "<li>4. <em>Stop V-ing</em> (dừng hẳn việc đang làm) ≠ <em>stop to V</em> (dừng lại để làm việc khác); <em>Remember V-ing</em> (nhớ đã làm) ≠ <em>to V</em> (nhớ phải làm).</li>" +
            "<li>5. <em>Used to V</em> (đã từng) ≠ <em>be/get used to V-ing</em> (quen với); <em>advise/allow sb to V</em> ≠ <em>suggest/recommend that S V / V-ing</em>.</li>" +
            "<li>6. Dùng sai <em>will/would</em> sau <em>If / When / As soon as / Unless</em>.</li>" +
            "</ul>"
        },
        {
          heading: "Nhóm B — Lỗi Danh từ, Mạo từ, Lượng từ & So sánh (16–35)",
          body: "<ul>" +
            "<li>7. Thêm <em>-s</em> vào danh từ không đếm được: <em>information, advice, equipment, research, traffic, accommodation, knowledge, luggage</em>.</li>" +
            "<li>8. Dùng <em>the</em> sai trước danh từ số nhiều nói chung (<em>The students need...</em> &rarr; <em>Students need...</em>).</li>" +
            "<li>9. Nhầm <em>few/a few</em> (đếm được) với <em>little/a little</em> (không đếm được); <em>every</em> (+ N ít) với <em>all</em> (+ N nhiều/không đếm được).</li>" +
            "<li>10. Lỗi <em>on time</em> (đúng giờ hẹn) ≠ <em>in time</em> (kịp lúc trước khi quá muộn); <em>at the end of (+ N)</em> ≠ <em>in the end</em> (cuối cùng thì).</li>" +
            "<li>11. So sánh khập khiễng thiếu <em>that of / those of</em> hoặc gộp <em>more + adj-er</em>.</li>" +
            "</ul>"
        },
        {
          heading: "Nhóm C — Lỗi Viết câu, Dấu câu & Chính tả (36–50)",
          body: "<ul>" +
            "<li>12. <strong>Comma Splice:</strong> nối 2 mệnh đề bằng dấu phẩy + <em>however/therefore</em> &rarr; đổi thành dấu chấm phẩy <code>;</code> hoặc tách 2 câu.</li>" +
            "<li>13. <strong>Dangling Participle:</strong> sai chủ ngữ sau cụm phân từ đầu câu.</li>" +
            "<li>14. Nhầm chính tả cặp từ: <em>its / it's</em>, <em>their / there / they're</em>, <em>than / then</em>, <em>principle / principal</em>, <em>everyday / every day</em>, <em>accept / except</em>, <em>lose / loose</em>.</li>" +
            "<li>15. Lỗi chính tả hay gặp nhất: <em>government, environment, accommodation, necessary, successful, separate, definitely, nowadays, benefits, writing (1 chữ t)</em>.</li>" +
            "</ul>"
        }
      ],
      "Trước khi nộp bài Writing 2 phút cuối, hãy rà đúng 5 điểm: (1) Chủ ngữ-Động từ, (2) Mạo từ a/an/the, (3) Danh từ không đếm được, (4) Comma splice, (5) Chính tả từ khóa."
    ),
    practiceParts: [
      makeErrorProblem(
        "lp_g_156a", 1,
        "Sửa lỗi sai tổng hợp (Phần 1 — Ngữ pháp cốt lõi & Mệnh đề):",
        [
          { prompt: "You ___ wear a uniform on Fridays; it is completely optional.", wrong: "mustn't", right: "don't have to", why: "'Optional' (tự chọn, không bắt buộc) dùng don't have to, không phải mustn't (cấm)." },
          { prompt: "She left early so she arrived ___ to catch the 8 o'clock train.", wrong: "at time", right: "in time", why: "Kịp lúc làm gì dùng 'in time' (còn 'on time' = đúng giờ lịch trình)." },
          { prompt: "The university bought new ___ for the chemistry lab.", wrong: "equipments", right: "equipment", why: "Equipment luôn là danh từ không đếm được." },
          { prompt: "Please remember ___ the door before you leave the office.", wrong: "locking", right: "to lock", why: "Nhớ phải làm việc sắp tới dùng remember + to V." },
          { prompt: "He asked me where ___ for my summer holiday.", wrong: "did I go", right: "I went", why: "Câu tường thuật / gián tiếp không đảo trợ động từ did." },
          { prompt: "Air travel is fast___ it produces heavy carbon emissions.", wrong: ", however,", right: "; however,", why: "Sửa lỗi Comma Splice: dùng dấu chấm phẩy (;) trước however giữa hai mệnh đề độc lập." }
        ],
        "Ôn tập tổng hợp các bẫy kinh điển: mustn't ≠ don't have to, in time ≠ on time, remember to V ≠ V-ing, uncountable nouns, và Comma Splice.",
        "Học cách tự phát hiện Comma Splice bằng cách kiểm tra xem hai bên dấu phẩy có đều là câu hoàn chỉnh S+V không."
      ),
      makeErrorProblem(
        "lp_g_156b", 2,
        "Sửa lỗi sai tổng hợp (Phần 2 — Chính tả, Từ dễ nhầm & Văn viết):",
        [
          { prompt: "The company is proud of ___ innovative training programme.", wrong: "it's", right: "its", why: "Tính từ sở hữu (của nó) viết liền 'its', KHÔNG có dấu nháy." },
          { prompt: "Reading academic journals is part of my ___ routine.", wrong: "every day", right: "everyday", why: "Trước danh từ routine cần tính từ viết liền 'everyday'." },
          { prompt: "___, remote workers save considerable commuting time.", wrong: "In the end of the day", right: "At the end of the day", why: "Có 'of...' đứng sau luôn dùng 'At the end of...'." },
          { prompt: "Everyone ___ David agreed with the new schedule.", wrong: "accept", right: "except", why: "Except (giới từ) = ngoại trừ; còn accept (V) = chấp nhận." },
          { prompt: "The ___ has announced fresh subsidies for solar farms.", wrong: "goverment", right: "government", why: "Chính tả chuẩn có chữ n: gov-ern-ment." },
          { prompt: "If more people recycle, cities will ___ less landfill waste.", wrong: "have", right: "produce", why: "Collocation học thuật chuẩn: produce waste (hoặc generate waste)." }
        ],
        "Tránh các lỗi chính tả và dùng từ kinh điển khiến bài Writing bị hạ điểm LR & GRA: its/it's, everyday/every day, accept/except, government.",
        "Hoàn thành xong toàn bộ 156 bài, bạn đã phủ trọn ngữ pháp từ gốc English Grammar in Use đến IELTS Band 8.5+!"
      )
    ]
  });

  //Cheat Sheet cho Tầng 5 (để nối vào LINGUAPATH_GRAMMAR_SIDECAR.cheatSheets)
  var TIER5_CHEATSHEET = {
    shortTitle: "Tầng 5: Cấu trúc Ăn điểm GRA Band 7.5–8.5+",
    summary: "Làm chủ Đảo ngữ, Câu chẻ, Điều kiện hỗn hợp, Giả định thức, Tỉnh lược/Thay thế và kiểm soát 50 lỗi ngữ pháp kinh điển.",
    nodes: [
      {
        group: "Đảo ngữ (Inversion) & Câu chẻ (Cleft)",
        formulas: [
          "Đảo ngay: Not only + Aux + S + V, but ... also · Rarely / Seldom / Under no circumstances + Aux + S + V",
          "Đảo vế sau: Only when/after + S + V / Only by + V-ing + Aux + S + V",
          "It-cleft: It is/was + [X] + that/who ... · Wh-cleft: What + S + V + is ..."
        ]
      },
      {
        group: "Điều kiện Hỗn hợp & Giả định thức (Subjunctive)",
        formulas: [
          "Mixed (3 -> 2): If + S + had V3, S + would + V (now/today)",
          "Đảo ngữ If: Should + S + V (L1) · Were + S + to V (L2) · Had + S + V3 (L3)",
          "Subjunctive: It is vital/imperative that S + V(bare) / be V3 · Without / But for + N"
        ]
      },
      {
        group: "Tỉnh lược, Thay thế & Chống lỗi mất điểm",
        formulas: [
          "Thay thế: N đếm được -> one/ones · So sánh có 'of' -> that/those · Cụm V+O -> do so",
          "2 đối tượng: the former (đầu) ... the latter (sau)",
          "Chống lỗi: không Comma Splice, không Dangling Participle, không suggest sb to V"
        ]
      }
    ]
  };

  var TIER1_EXTRA_CHEATSHEET_NODE = {
    group: "5 Mẫu câu, Câu hỏi đuôi, OSASCOMP & Word Formation",
    formulas: [
      "Trật tự: V + O liền nhau · Place before Time · Linking Verb + Adjective",
      "Question Tags: Khẳng định <-> Phủ định (rarely/nobody -> khẳng định + they; Let's -> shall we)",
      "OSASCOMP: Opinion - Size - Age - Shape - Colour - Origin - Material - Purpose"
    ]
  };

  // Tự động gắn vào window.LINGUAPATH_GRAMMAR_SIDECAR nếu đã nạp
  if (root.LINGUAPATH_GRAMMAR_SIDECAR) {
    var sc = root.LINGUAPATH_GRAMMAR_SIDECAR;
    if (sc.explanations) {
      Object.keys(NEW_EXPLANATIONS).forEach(function (k) {
        if (!sc.explanations[k]) sc.explanations[k] = NEW_EXPLANATIONS[k];
      });
    }
    if (sc.cheatSheets) {
      sc.cheatSheets["[Grammar] Band 7.5–8.5+ Mastery"] = TIER5_CHEATSHEET;
      var t1Cs = sc.cheatSheets["[Grammar] Parts of speech - Từ loại"];
      if (t1Cs && Array.isArray(t1Cs.nodes)) {
        t1Cs.nodes.push(TIER1_EXTRA_CHEATSHEET_NODE);
      }
    }
  }

  var api = {
    version: "2.0",
    tiers: TIERS,
    items: NEW_ITEMS,
    explanations: NEW_EXPLANATIONS,
    tier5CheatSheet: TIER5_CHEATSHEET
  };

  root.LP_GRAMMAR_FRAMEWORK_V2 = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
