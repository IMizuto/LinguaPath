/**
 * LinguaPath IELTS Writing Practice Zone Toolkit (v1.2)
 * 100% nội dung học thuật gốc:
 * - Ngân hàng Ý tưởng Task 2 (19 chủ đề lớn: 2 chiều For/Against + Ví dụ + Collocations)
 * - Cẩm nang Paraphrase & Cấu trúc Task 1 (Line/Bar/Pie/Table, Map, Process, Mixed + Academic Power Phrases)
 * - Khung dàn ý 5 dạng câu hỏi Task 2 (kèm Hedging, Cause-Effect & Discourse Band 7.5+)
 * - Checklist soát lỗi 4 tiêu chí TR/TA, CC, LR, GRA
 * - 16 Bẫy mất điểm kinh điển trong IELTS Writing (Từ vựng, Ngữ pháp & Dấu câu)
 */
(function (global) {
  'use strict';

  var LP_WRITING_TOOLKIT = {
    version: '1.2',

    // =========================================================================
    // 1. CẨM NANG PARAPHRASE & CẤU TRÚC TASK 1 THEO ĐÚNG DẠNG
    // =========================================================================
    task1Paraphrase: {
      line_bar_table: {
        id: 'line_bar_table',
        label: 'Line Graph / Bar Chart / Table / Pie Chart',
        keywords: ['line', 'bar', 'pie', 'table', 'graph', 'chart', 'percentage', 'proportion', 'number', 'amount', 'expenditure', 'sales', 'income', 'population', 'survey', 'figure'],
        introVerbs: [
          'illustrates / depicts / delineates (minh họa / mô tả)',
          'compares ... in terms of ... (so sánh ... xét về mặt ...)',
          'provides a breakdown of ... across ... (cung cấp bảng phân bổ của ... qua ...)',
          'tracks changes in ... over a [X]-year period from ... to ... (theo dõi sự thay đổi ... trong giai đoạn X năm)'
        ],
        overviewFrames: [
          'Overall, it is immediately apparent that [A] followed an upward trajectory, whereas [B] exhibited a downward trend over the period.',
          'Looking from an overall perspective, [Category X] consistently accounted for the lion’s share of [Metric], while [Category Y] constituted a negligible proportion.',
          'In general, there was a marked discrepancy between [Group A] and [Group B] initially, though both figures gradually converged at a similar level by [Year].',
          'Broadly speaking, [Category A] predominated over the other categories throughout, while [Group B] mirrored a similar trend at a lower level.'
        ],
        bodyPhrases: [
          'Tăng mạnh & Hồi phục: surged dramatically / experienced exponential growth (tăng cấp số nhân) / followed a steep upward trajectory / witnessed a sharp resurgence (tăng trở lại mạnh)',
          'Giảm sâu & Chạm đáy: declined steadily / suffered a steep decline (giảm mạnh) / exhibited a downward trend / experienced a marked contraction / bottomed out at...',
          'Bình ổn & Dao động nhẹ: reached a plateau at... (chạm ngưỡng bình ổn) / remained relatively static / showed only marginal fluctuations around... (biến động không đáng kể)',
          'So sánh & Tỷ trọng: outstripped rivals by a wide margin / accounted for the lion’s share / represented a negligible proportion / predominated over / narrowed the gap between...',
          'Tương đồng & Mốc thời gian: mirrored a similar trend / By [Year], ... had overtaken ... / Following a brief dip in [Year], figures rebounded to...'
        ],
        band8Structures: [
          'There was a [adj] [noun] in [X], rising from [A] to [B] before reaching a plateau at [C].',
          'Having experienced exponential growth until [Year], [X] eventually exhibited a downward trend, dropping by [Y]%.',
          '[A] outstripped [B] by a wide margin at [X]%, whereas [C] constituted merely a negligible proportion at [Y]%.',
          'Mirroring a similar trend, [B] showed only marginal fluctuations while [A] and [C] converged at a similar level in [Year].',
          'Respectively: [A] and [B] accounted for 42% and 28% of total spending, respectively.'
        ],
        commonTraps: [
          'Không suy đoán nguyên nhân ngoài biểu đồ (tránh "because of economic crisis").',
          'Nhất quán đơn vị (%, million, per capita) và thì động từ (quá khứ cho năm đã qua, hiện tại cho bảng tĩnh, "is projected to" cho tương lai).',
          'Overview tuyệt đối không liệt kê số liệu chi tiết; chỉ nêu 2–3 xu hướng/đặc điểm nổi bật nhất.'
        ]
      },

      map: {
        id: 'map',
        label: 'Map / Floor Plan (Bản đồ & Quy hoạch)',
        keywords: ['map', 'plan', 'town', 'city', 'village', 'island', 'school', 'library', 'hospital', 'park', 'redevelopment', 'layout', 'floor', 'site', 'harbour', 'campus'],
        introVerbs: [
          'illustrates the layout of [Place] in [Year 1] and its subsequent transformation by [Year 2]',
          'depicts the current configuration of [Place] alongside proposed redevelopment plans',
          'compares the spatial changes that took place in [Place] over a [X]-year timeframe'
        ],
        overviewFrames: [
          'Overall, [Place] underwent substantial modernisation and urbanisation, shifting from a predominantly rural/residential area into a commercial/recreational hub.',
          'In general, the most notable alterations involved the replacement of green spaces with infrastructure, while [Landmark X] remained virtually unchanged.',
          'Broadly speaking, the proposed renovations aim to enhance accessibility and expand visitor amenities at the expense of [Old Feature].'
        ],
        bodyPhrases: [
          'Phá bỏ / Thay thế: was demolished / knocked down / cleared to make way for ... / was converted into ... / gave way to ...',
          'Xây mới / Mở rộng: was erected / constructed / introduced / underwent significant expansion / was extended eastward',
          'Di dời / Giữ nguyên: was relocated from ... to ... / remained intact / stayed unaltered in the north-west corner',
          'Định vị không gian: to the north-east of / adjacent to / directly opposite / flanked by / running along the southern perimeter / in close proximity to'
        ],
        band8Structures: [
          'Where [Old Feature] once stood, a brand-new [New Feature] has been constructed.',
          'The [Feature] in the northern section was demolished, making room for an expanded [New Feature].',
          'Running horizontally across the centre of the town, the main road was pedestrianised to improve safety.',
          'Dùng thì Hiện tại Hoàn thành (has been replaced) nếu so sánh Quá khứ → Hiện tại; dùng "is slated to / is set to be built" cho bản đồ tương lai.'
        ],
        commonTraps: [
          'Nhóm mô tả theo khu vực địa lý (Bắc–Nam hoặc Trong–Ngoài) thay vì liệt kê rời rạc từng công trình.',
          'Luôn dùng bị động (was built, has been transformed) vì chủ thể xây dựng không quan trọng.',
          'Không nhầm lẫn "to the north of" (nằm bên ngoài phía bắc) và "in the north of" (nằm bên trong phía bắc).'
        ]
      },

      process: {
        id: 'process',
        label: 'Process / Diagram / Life Cycle (Quy trình & Chu trình)',
        keywords: ['process', 'diagram', 'cycle', 'life cycle', 'stages', 'manufactur', 'produc', 'recycl', 'how ', 'system', 'machine', 'flow chart', 'geothermal', 'electricity', 'water', 'brick', 'cement', 'glass', 'paper'],
        introVerbs: [
          'illustrates the sequential stages involved in the production/manufacturing of [Product]',
          'depicts the natural life cycle of [Species], spanning from [Stage 1] to [Final Stage]',
          'outlines how [System/Device] operates to generate/convert [Input] into [Output]'
        ],
        overviewFrames: [
          'Overall, the linear/cyclical process comprises [N] distinct stages, commencing with [First Step] and culminating in [Final Step].',
          'In general, this man-made procedure requires both mechanical processing and thermal treatment before the final product is ready for distribution.',
          'Looking at the diagram as a whole, the biological cycle takes approximately [Duration] to complete and involves [N] major developmental phases.'
        ],
        bodyPhrases: [
          'Khởi đầu: At the initial stage, / The procedure commences when / Initially, raw [X] is extracted/harvested...',
          'Chuyển tiếp: Subsequently, / Once this step is complete, / Following this, / Next, the mixture is transferred via a conveyor belt to...',
          'Song song & Điều kiện: Simultaneously, / While [A] is being heated, [B] is filtered / Prior to packaging, ...',
          'Kết thúc & Lặp lại: Finally, / The process culminates in ... / Ultimately, the cycle repeats itself as...'
        ],
        band8Structures: [
          'Having been thoroughly washed and sorted, the raw materials are fed into a high-temperature furnace.',
          'Once cooled to ambient temperature, the molten glass is moulded into bottles of uniform size.',
          'Quy trình nhân tạo (man-made): ưu tiên Hiện tại đơn bị động (is crushed, are sorted).',
          'Chu trình tự nhiên (natural cycle): ưu tiên Hiện tại đơn chủ động (hatches, migrates, develops into).'
        ],
        commonTraps: [
          'Không bỏ sót bất kỳ mũi tên hay nhãn phụ (nhiệt độ, thời gian, kích thước) nào trên sơ đồ.',
          'Tránh lặp đi lặp lại "Then... Then... Next..." — đa dạng bằng mệnh đề phân từ (Once + V3, Before + V-ing).',
          'Đếm chính xác số bước hoặc phân chia rõ 2 nửa quy trình (ví dụ: Thu hoạch & Sơ chế ở Body 1; Tinh chế & Đóng gói ở Body 2).'
        ]
      },

      mixed: {
        id: 'mixed',
        label: 'Mixed Charts / Multiple Graphs (Biểu đồ kết hợp)',
        keywords: ['mixed', 'multiple', 'two charts', 'two graphs', 'first chart', 'second chart', 'charts below', 'graphs below', 'tables below', 'pie chart and', 'bar chart and', 'line graph and'],
        introVerbs: [
          'The [first chart] illustrates ..., while the [second chart] provides information about ...',
          'The two visuals compare [Metric A] alongside [Metric B] during [Period/Context]'
        ],
        overviewFrames: [
          'Overall, [Main Trend of Chart 1], whereas [Main Trend of Chart 2]. Notably, [Factor A] appears to operate in tandem with [Factor B].',
          'In general, while [Chart 1] highlights a marked discrepancy in [X], [Chart 2] reveals that [Y] was arguably the primary driver behind this shift.'
        ],
        bodyPhrases: [
          'Mở Body 1: Turning first to the [first visual], ... / With regard to [Chart 1], ...',
          'Mở Body 2: Shifting focus to the [second visual], ... / To put these figures in perspective, the accompanying table shows...',
          'Liên kết 2 biểu đồ: This pattern closely mirrors a similar trend in... / Correspondingly, ... / In stark contrast to the first chart, ...'
        ],
        band8Structures: [
          'Dedicated 1 body paragraph per chart to maintain crystal-clear Cohesion & Coherence (CC).',
          'Link both visuals in the Overview or a brief closing comparison if they share a common subject or country (e.g., "In light of the second chart...").'
        ],
        commonTraps: [
          'Không cố nhồi nhét tất cả số liệu của cả 2 biểu đồ; chọn lọc 3–4 con số tiêu biểu nhất mỗi biểu đồ.',
          'Đảm bảo Overview bao quát ĐỦ CẢ HAI biểu đồ — nếu thiếu 1 biểu đồ, Task Achievement bị chặn ở Band 5–6.'
        ]
      }
    },

    // =========================================================================
    // 2. KHUNG DÀN Ý 5 DẠNG CÂU HỎI TASK 2
    // =========================================================================
    task2Frameworks: {
      opinion: {
        id: 'opinion',
        label: 'Opinion (Agree / Disagree · Positive / Negative)',
        keywords: ['agree', 'disagree', 'to what extent', 'positive or negative', 'opinion', 'do you think', 'good thing', 'bad thing'],
        blueprint: [
          'Introduction (2 câu): Paraphrase bối cảnh đề bài + Nêu rõ lập trường dứt khoát (strongly agree / largely disagree / partially agree with clear conditions).',
          'Body 1 (1 luận điểm trụ cột): Topic sentence nêu lý do 1 → Giải thích cơ chế (Why/How) → Ví dụ cụ thể → Chốt liên hệ lại đề.',
          'Body 2 (Luận điểm 2 hoặc Nhượng bộ + Phản biện): Nếu nghiêng hẳn 1 phía: nêu lý do 2 sâu hơn. Nếu cân bằng: "Notwithstanding the benefits, ... / Be that as it may, ...".',
          'Conclusion (2 câu): Khẳng định lại lập trường bằng từ ngữ mới + Tóm gọn 2 lý do chính (không thêm ý mới).',
          'Cụm 7.5+ (Hedging & Đánh giá): "is arguably the primary driver", "far from being a panacea", "it would be overly simplistic to assume", "carry inherent trade-offs", "strike a delicate balance".'
        ],
        signposts: [
          'I firmly contend that ... / While I acknowledge that ..., I remain convinced that ...',
          'It would be overly simplistic to assume that ..., as such policies carry inherent trade-offs.',
          'Notwithstanding the benefits of ..., this approach is far from being a panacea for ...',
          'Be that as it may, authorities must strike a delicate balance between ... and ...',
          'In conclusion, for the reasons outlined above, the benefits/drawbacks clearly outweigh...'
        ]
      },
      discussion: {
        id: 'discussion',
        label: 'Discuss Both Views & Give Your Opinion',
        keywords: ['discuss both', 'both views', 'both sides', 'some people think', 'others believe', 'others argue', 'discussion'],
        blueprint: [
          'Introduction (2 câu): Paraphrase 2 luồng quan điểm đối lập + Khẳng định bài viết sẽ phân tích cả hai và nêu rõ nghiêng về phía nào.',
          'Body 1 (Quan điểm bạn KHÔNG/ÍT ủng hộ hơn): Phân tích công bằng, khách quan lý do người ta tin vào phía A (dùng "Proponents of the former view argue that...").',
          'Body 2 (Quan điểm bạn ỦNG HỘ): Dùng cấu trúc chuyển mạnh ("Despite these arguments, I side with those who maintain that...") + 2 lý lẽ thuyết phục kèm ví dụ.',
          'Conclusion (2 câu): Tóm tắt giá trị của cả 2 phía và tái khẳng định quan điểm cá nhân.',
          'Cụm 7.5+ (Chuyển ý & Phản biện): "remains a matter of contention", "by the same token", "it is plausible that", "may well be overstated", "there is compelling evidence to suggest".'
        ],
        signposts: [
          'Whether [X] outweighs [Y] remains a matter of contention; however, there is compelling evidence to suggest that ...',
          'Advocates of [View A] often cite ... as a primary rationale, though such claims may well be overstated.',
          'By the same token, I am more inclined to support the view that ...',
          'Although [View A] is plausible to a certain extent, [View B] offers a more sustainable long-term outcome.'
        ]
      },
      adv_disadv: {
        id: 'adv_disadv',
        label: 'Advantages & Disadvantages (Outweigh)',
        keywords: ['advantage', 'disadvantage', 'outweigh', 'benefit', 'drawback', 'merit', 'demerit'],
        blueprint: [
          'Introduction: Paraphrase xu hướng + Trả lời thẳng câu hỏi "outweigh" (nếu có) ngay từ mở bài.',
          'Body 1 (Phía yếu thế hơn): Phân tích 1–2 lợi ích hoặc hạn chế đáng chú ý nhưng có tính cục bộ/ngắn hạn.',
          'Body 2 (Phía chiếm ưu thế): Phân tích 2 yếu tố cốt lõi có tác động sâu rộng/dài hạn hơn để chứng minh vì sao chúng vượt trội.',
          'Conclusion: Cân đối lại và khẳng định phía nào lớn hơn.',
          'Cụm 7.5+ (Cân đo lợi–hại): "offset the drawbacks", "yield diminishing returns", "at the expense of", "tip the scales in favour of", "have far-reaching ramifications".'
        ],
        signposts: [
          'Admittedly, this trend brings about several tangible drawbacks, foremost among which is...',
          'Left unchecked, however, such expansion may yield diminishing returns at the expense of social equity.',
          'Nevertheless, these concerns are offset by the far-reaching advantages that decisively tip the scales in favour of...',
          'Weighing both sides, the long-term gains demonstrably surpass the initial setbacks.'
        ]
      },
      problem_solution: {
        id: 'problem_solution',
        label: 'Problems / Causes & Solutions',
        keywords: ['cause', 'reason', 'problem', 'issue', 'solution', 'measure', 'tackle', 'solve', 'what can be done'],
        blueprint: [
          'Introduction: Paraphrase thực trạng đáng lo ngại + Nêu ngắn gọn bài viết sẽ mổ xẻ nguyên nhân/hệ quả và đề xuất giải pháp khả thi.',
          'Body 1 (Causes hoặc Problems — 2 ý sắc nét): Tránh liệt kê lan man 4–5 ý; chọn 2 nguyên nhân/hệ quả gốc rễ và đào sâu cơ chế.',
          'Body 2 (Solutions — tương ứng trực tiếp với Body 1): Gắn rõ chủ thể hành động (Chính phủ: luật/thuế/hạ tầng; Cá nhân/Doanh nghiệp: nhận thức/thói quen).',
          'Conclusion: Nhấn mạnh cần sự phối hợp đồng bộ giữa các bên để giải quyết tận gốc.',
          'Cụm 7.5+ (Nhân–Quả & Chính sách): "stem from", "give rise to", "trigger a chain reaction", "compound the underlying problem", "mitigate the adverse effects", "is contingent upon", "in tandem with".'
        ],
        signposts: [
          'This alarming phenomenon stems primarily from two interconnected factors and may precipitate a wider crisis if left unaddressed.',
          'Unchecked, this trend could trigger a chain reaction and further compound the underlying problem.',
          'To mitigate these adverse effects, policymakers should enact stringent regulations working in tandem with public education.',
          'Ultimately, long-term success is heavily contingent upon sustained enforcement and merit serious consideration.'
        ]
      },
      two_part: {
        id: 'two_part',
        label: 'Two-Part / Direct Questions',
        keywords: ['why is this', 'what effect', 'how does', 'two-part', 'multi'],
        blueprint: [
          'Introduction: Paraphrase bối cảnh + Trả lời sơ lược CẢ HAI câu hỏi trong Thesis Statement.',
          'Body 1: Trả lời trọn vẹn Câu hỏi 1 (2 ý rõ ràng + giải thích + ví dụ).',
          'Body 2: Trả lời trọn vẹn Câu hỏi 2 (đảm bảo cân xứng dung lượng với Body 1).',
          'Conclusion: Tóm tắt câu trả lời cho cả hai vế hỏi.',
          'Cụm 7.5+ (Phân tích đa chiều): "be inextricably linked to", "exert a profound influence on", "shed light on", "in the wake of", "by virtue of", "warrant further scrutiny".'
        ],
        signposts: [
          'Regarding the first question, this shift is inextricably linked to ... and warrants further scrutiny.',
          'Turning to the second issue, in the wake of rapid change, this development exerts a profound influence on ...',
          'In light of recent evidence, these dynamics shed light on why ... merits serious consideration.'
        ]
      }
    },

    // =========================================================================
    // 3. NGÂN HÀNG Ý TƯỞNG TASK 2 (19 CHỦ ĐỀ LỚN — 2 CHIỀU + VÍ DỤ + COLLOCATIONS)
    // =========================================================================
    task2Ideas: [
      {
        id: 'education',
        label: 'Education & Schooling (Giáo dục & Học đường)',
        keywords: ['school', 'educat', 'student', 'teacher', 'universit', 'college', 'curriculum', 'exam', 'homework', 'tuition', 'degree', 'learn', 'study', 'academic', 'literacy', 'foreign language'],
        forArgs: [
          'Phát triển tư duy phản biện, năng lực giải quyết vấn đề và khả năng thích ứng dài hạn thay vì học vẹt ngắn hạn.',
          'Giáo dục công lập/miễn phí thu hẹp khoảng cách giàu nghèo, tạo cơ hội dịch chuyển xã hội (upward social mobility) cho học sinh vùng khó khăn.',
          'Ứng dụng công nghệ và học trực tuyến cá nhân hóa tốc độ học, mở rộng tiếp cận tri thức toàn cầu với chi phí thấp.'
        ],
        againstArgs: [
          'Áp lực thi cử chuẩn hóa quá mức dễ triệt tiêu sáng tạo, gây kiệt sức tinh thần ở tuổi vị thành niên.',
          'Học hoàn toàn trực tuyến thiếu tương tác trực diện, làm suy giảm kỹ năng giao tiếp, kỷ luật tự giác và sự kèm cặp sát sao từ giáo viên.',
          'Miễn học phí đại học đại trà có thể tạo gánh nặng ngân sách và làm giảm giá trị bằng cấp nếu đầu vào không được kiểm soát.'
        ],
        examples: [
          'Hệ thống giáo dục Phần Lan giảm bài tập về nhà và thi chuẩn hóa nhưng vẫn đứng nhóm đầu PISA nhờ chú trọng học theo dự án.',
          'Các khóa học MOOCs (Coursera, edX) giúp sinh viên ở các nước đang phát triển tiếp cận bài giảng từ MIT hay Oxford với chi phí rất thấp.'
        ],
        collocations: [
          { en: 'holistic development', vi: 'phát triển toàn diện' },
          { en: 'rote memorisation', vi: 'học vẹt máy móc' },
          { en: 'upward social mobility', vi: 'dịch chuyển xã hội đi lên' },
          { en: 'vocational training', vi: 'đào tạo nghề thực tiễn' },
          { en: 'standardised testing', vi: 'thi cử chuẩn hóa' },
          { en: 'lifelong learning mindset', vi: 'tư duy học tập suốt đời' },
          { en: 'bridging the educational divide', vi: 'thu hẹp khoảng cách giáo dục' }
        ]
      },
      {
        id: 'environment',
        label: 'Environment & Climate Change (Môi trường & Khí hậu)',
        keywords: ['environment', 'climate', 'pollut', 'emission', 'carbon', 'waste', 'plastic', 'recycl', 'renewable', 'fossil', 'global warming', 'deforest', 'green', 'energy', 'eco'],
        forArgs: [
          'Chuyển dịch sang năng lượng tái tạo và đánh thuế carbon tạo đòn bẩy kinh tế buộc doanh nghiệp cắt giảm phát thải nhà kính.',
          'Bảo vệ hệ sinh thái giúp giảm thiểu thiên tai cực đoan, bảo đảm an ninh lương thực và sức khỏe cộng đồng về dài hạn.',
          'Trách nhiệm cá nhân (giảm nhựa dùng một lần, đi phương tiện công cộng) tạo hiệu ứng cộng hưởng và áp lực thị trường lên nhà sản xuất.'
        ],
        againstArgs: [
          'Chính sách môi trường quá khắt khe trong ngắn hạn có thể làm tăng chi phí sản xuất, gây mất việc làm ở các ngành công nghiệp truyền thống.',
          'Các quốc gia đang phát triển cần nguồn năng lượng giá rẻ để xóa đói giảm nghèo nên khó đạt mục tiêu phát thải ròng bằng 0 cùng tốc độ với nước giàu.',
          'Chỉ trông chờ vào ý thức cá nhân là chưa đủ nếu thiếu khung pháp lý mạnh mẽ kiểm soát các tập đoàn phát thải lớn.'
        ],
        examples: [
          'Đan Mạch đầu tư mạnh vào điện gió ngoài khơi và hiện tạo ra hơn một nửa sản lượng điện từ năng lượng gió.',
          'Chính sách thu phí túi ni-lông tại Anh và Ireland đã giúp giảm hơn 80% lượng túi nhựa sử dụng một lần chỉ trong vài năm.'
        ],
        collocations: [
          { en: 'mitigate climate change', vi: 'giảm thiểu biến đổi khí hậu' },
          { en: 'carbon footprint', vi: 'dấu chân carbon' },
          { en: 'stringent environmental regulations', vi: 'quy định môi trường nghiêm ngặt' },
          { en: 'non-biodegradable waste', vi: 'rác thải khó phân hủy sinh học' },
          { en: 'transition to renewable energy', vi: 'chuyển dịch sang năng lượng tái tạo' },
          { en: 'irreversible ecological damage', vi: 'tổn hại sinh thái không thể đảo ngược' },
          { en: 'circular economy', vi: 'kinh tế tuần hoàn' }
        ]
      },
      {
        id: 'technology',
        label: 'Technology, AI & Digital Life (Công nghệ & AI)',
        keywords: ['technolog', 'internet', 'computer', 'smartphone', 'phone', 'artificial intelligence', 'robot', 'automat', 'digital', 'screen', 'online', 'cyber', 'data', 'privacy', 'device'],
        forArgs: [
          'Tự động hóa và AI giải phóng con người khỏi công việc lặp lại nguy hiểm, tăng năng suất lao động và hỗ trợ chẩn đoán y khoa chính xác hơn.',
          'Internet xóa nhòa rào cản địa lý, giúp làm việc từ xa, kết nối gia đình xuyên biên giới và phổ cập tri thức tức thì.',
          'Thương mại điện tử và ngân hàng số thúc đẩy tăng trưởng kinh tế và tối ưu hóa chuỗi cung ứng.'
        ],
        againstArgs: [
          'Nguy cơ thay thế hàng loạt việc làm trình độ thấp và trung bình, làm trầm trọng thêm bất bình đẳng thu nhập nếu không kịp đào tạo lại.',
          'Lệ thuộc màn hình gây lối sống ít vận động, rối loạn giấc ngủ, suy giảm khả năng tập trung sâu và cô lập xã hội.',
          'Rủi ro rò rỉ dữ liệu cá nhân, lừa đảo trực tuyến và lan truyền tin giả (misinformation) khó kiểm soát.'
        ],
        examples: [
          'Hệ thống AI hỗ trợ đọc ảnh X-quang tại nhiều bệnh viện lớn giúp bác sĩ phát hiện sớm khối u với độ chính xác cao và rút ngắn thời gian chờ.',
          'Nhiều trường học tại Pháp và Hà Lan đã hạn chế điện thoại thông minh trong lớp để cải thiện khả năng tập trung của học sinh.'
        ],
        collocations: [
          { en: 'technological displacement', vi: 'sự thay thế lao động do công nghệ' },
          { en: 'digital literacy', vi: 'năng lực số' },
          { en: 'data privacy breaches', vi: 'rò rỉ quyền riêng tư dữ liệu' },
          { en: 'ubiquitous connectivity', vi: 'kết nối phổ khắp mọi nơi' },
          { en: 'reskill the workforce', vi: 'đào tạo lại lực lượng lao động' },
          { en: 'algorithmic echo chambers', vi: 'buồng vang thuật toán' },
          { en: 'sedentary digital habits', vi: 'thói quen số ít vận động' }
        ]
      },
      {
        id: 'health',
        label: 'Health, Diet & Lifestyle (Sức khỏe & Lối sống)',
        keywords: ['health', 'hospital', 'doctor', 'medic', 'disease', 'diet', 'fast food', 'obesity', 'exercis', 'fitness', 'mental', 'stress', 'sleep', 'smoking', 'sugar', 'public health'],
        forArgs: [
          'Đầu tư y tế dự phòng (tiêm chủng, giáo dục dinh dưỡng, công viên công cộng) tiết kiệm chi phí điều trị khổng lồ cho ngân sách về lâu dài.',
          'Đánh thuế đồ uống nhiều đường và dán nhãn dinh dưỡng rõ ràng giúp người tiêu dùng điều chỉnh hành vi ăn uống lành mạnh hơn.',
          'Khuyến khích thể thao cộng đồng đồng thời cải thiện sức khỏe thể chất lẫn giảm tỷ lệ trầm cảm, lo âu.'
        ],
        againstArgs: [
          'Thuế thực phẩm không lành mạnh có thể tác động nặng hơn lên nhóm thu nhập thấp vốn ít lựa chọn thực phẩm tươi giá rẻ.',
          'Thay đổi thói quen cá nhân đòi hỏi động lực nội tại; các lệnh cấm cứng nhắc từ nhà nước dễ gây phản ứng ngược về quyền tự do lựa chọn.',
          'Chi phí y tế hiện đại tăng nhanh do già hóa dân số nên cần kết hợp bảo hiểm công và khu vực tư nhân.'
        ],
        examples: [
          'Thuế đường (Sugar Tax) áp dụng tại Anh từ năm 2018 đã thúc đẩy nhiều hãng nước giải khát chủ động giảm hàm lượng đường trong công thức.',
          'Mô hình đi bộ và đạp xe hằng ngày kết hợp chế độ ăn ít thực phẩm chế biến sẵn giúp Nhật Bản duy trì tuổi thọ trung bình cao hàng đầu thế giới.'
        ],
        collocations: [
          { en: 'preventive healthcare', vi: 'y tế dự phòng' },
          { en: 'sedentary lifestyle', vi: 'lối sống ít vận động' },
          { en: 'chronic non-communicable diseases', vi: 'bệnh mạn tính không lây' },
          { en: 'nutritional awareness', vi: 'nhận thức dinh dưỡng' },
          { en: 'strain on public healthcare systems', vi: 'áp lực lên hệ thống y tế công' },
          { en: 'mental well-being', vi: 'sức khỏe tinh thần' },
          { en: 'ultra-processed foods', vi: 'thực phẩm siêu chế biến' }
        ]
      },
      {
        id: 'work',
        label: 'Work, Careers & Economy (Công việc & Kinh tế)',
        keywords: ['work', 'job', 'career', 'employ', 'unemploy', 'salary', 'wage', 'income', 'company', 'business', 'retire', 'remote', 'work-life', 'economy', 'economic', 'money', 'wealth', 'burnout', 'gig economy', 'telecommut', 'upskill', 'meritocracy', 'pay gap', 'turnover', 'apprenticeship', 'freelance', 'entrepreneur'],
        forArgs: [
          'Làm việc linh hoạt (telecommuting/hybrid) cắt giảm thời gian di chuyển, tăng quyền tự chủ (workplace autonomy) và nâng cao cân bằng công việc–cuộc sống.',
          'Đào tạo nghề (apprenticeship) và liên tục nâng cấp kỹ năng (upskilling) giúp người lao động thích nghi trước tự động hóa và biến động thị trường.',
          'Xây dựng môi trường trọng dụng nhân tài (meritocracy) với chế độ đãi ngộ tương xứng (commensurate compensation) giúp giữ chân nhân sự và nâng cao năng suất.',
          'Nền kinh tế việc làm tự do (gig economy) tạo cơ hội thu nhập bổ sung và lộ trình khởi nghiệp linh hoạt.'
        ],
        againstArgs: [
          'Làm việc từ xa kéo dài làm mờ ranh giới giờ nghỉ, giảm tinh thần tập thể (staff morale) và gây khó khăn cho nhân sự mới cần kèm cặp (mentorship).',
          'Việc làm gig ngắn hạn thường thiếu mạng lưới an sinh xã hội, lương hưu và dễ dẫn đến bất ổn kế sinh nhai (livelihood).',
          'Chạy theo hiệu suất quá mức, rào cản vô hình (glass ceiling) và chênh lệch thu nhập (pay gap) làm gia tăng tỷ lệ nghỉ việc (staff turnover) và kiệt sức nghề nghiệp (burnout).'
        ],
        examples: [
          'Thử nghiệm tuần làm việc 4 ngày tại Anh cho thấy phần lớn doanh nghiệp tham gia duy trì năng suất ổn định trong khi tình trạng vắng mặt và căng thẳng giảm mạnh.',
          'Nhiều tập đoàn công nghệ áp dụng mô hình hybrid (3 ngày văn phòng, 2 ngày tại nhà) để cân bằng hiệu suất cộng tác và quyền tự chủ.',
          'Chương trình SkillsFuture tại Singapore trợ cấp học phí nâng cấp kỹ năng (upskilling) cho công dân trưởng thành nhằm phòng ngừa thất nghiệp công nghệ.'
        ],
        collocations: [
          { en: 'work-life balance', vi: 'cân bằng công việc và cuộc sống' },
          { en: 'occupational burnout', vi: 'kiệt sức nghề nghiệp' },
          { en: 'workplace autonomy', vi: 'quyền tự chủ trong công việc' },
          { en: 'competitive remuneration', vi: 'chế độ đãi ngộ cạnh tranh' },
          { en: 'upskill the workforce', vi: 'nâng cấp kỹ năng lực lượng lao động' },
          { en: 'employee retention', vi: 'khả năng giữ chân nhân viên' },
          { en: 'break the glass ceiling', vi: 'phá vỡ rào cản thăng tiến vô hình' },
          { en: 'close the gender pay gap', vi: 'thu hẹp khoảng cách thu nhập giới' },
          { en: 'gig economy workers', vi: 'lao động kinh tế việc làm tự do' },
          { en: 'staff turnover rate', vi: 'tỷ lệ biến động nghỉ việc nhân sự' }
        ]
      },
      {
        id: 'government',
        label: 'Government & Public Spending (Chính phủ & Ngân sách công)',
        keywords: ['government', 'tax', 'public spending', 'fund', 'subsid', 'budget', 'state', 'policy', 'authority', 'welfare', 'charity', 'aid', 'foreign aid', 'legislation', 'regulation', 'austerity', 'fiscal', 'transparency', 'accountability', 'deficit', 'bailout', 'levy', 'bureaucracy'],
        forArgs: [
          'Ưu tiên ngân sách cho hạ tầng thiết yếu (y tế, giáo dục, giao thông công cộng) và mạng lưới an sinh xã hội mang lại công bằng xã hội (social equity) bền vững.',
          'Đầu tư công vào nghiên cứu khoa học và nghệ thuật nuôi dưỡng bản sắc văn hóa và tạo đột phá mà khu vực tư nhân ngại mạo hiểm.',
          'Thuế lũy tiến (progressive taxation) và thuế môi trường (carbon levy) giúp vừa tạo nguồn thu giảm thâm hụt ngân sách vừa điều tiết hành vi có hại.',
          'Tăng cường minh bạch tài chính (financial transparency), kiểm toán độc lập và trách nhiệm giải trình (public accountability) giúp chống tham nhũng hiệu quả.'
        ],
        againstArgs: [
          'Ngân sách nhà nước hữu hạn; chi tiêu dàn trải hoặc các gói cứu trợ doanh nghiệp lớn (bailouts) bằng tiền thuế có thể làm phình to thâm hụt tài khóa (fiscal deficit).',
          'Chính sách thắt lưng buộc bụng (austerity measures) kéo dài thường cắt giảm phúc lợi và đẩy nhóm yếu thế vào cảnh bấp bênh.',
          'Bộ máy quan liêu rườm rà (excessive bureaucracy) và quy định chồng chéo làm tăng chi phí tuân thủ pháp lý của doanh nghiệp nhỏ.'
        ],
        examples: [
          'Singapore đầu tư mạnh ngân sách công vào nhà ở xã hội (HDB) và hệ thống tàu điện MRT, giúp đa số người dân có chỗ ở ổn định.',
          'Chính phủ Estonia số hóa 99% dịch vụ công giúp cắt giảm thủ tục quan liêu, tăng tính minh bạch và tiết kiệm hàng trăm triệu giờ làm việc mỗi năm.',
          'Cơ chế ngân sách mở (participatory budgeting) tại nhiều thành phố châu Âu cho phép cử tri trực tiếp giám sát và đề xuất phân bổ ngân sách địa phương.'
        ],
        collocations: [
          { en: 'allocate public funds', vi: 'phân bổ ngân sách công' },
          { en: 'public accountability', vi: 'trách nhiệm giải trình công' },
          { en: 'fiscal deficit / responsibility', vi: 'thâm hụt / trách nhiệm tài khóa' },
          { en: 'progressive taxation', vi: 'thuế lũy tiến' },
          { en: 'austerity measures', vi: 'biện pháp thắt lưng buộc bụng' },
          { en: 'excessive bureaucracy', vi: 'bộ máy quan liêu rườm rà' },
          { en: 'regulatory compliance', vi: 'sự tuân thủ quy định pháp lý' },
          { en: 'social safety net', vi: 'mạng lưới an sinh xã hội' },
          { en: 'financial transparency', vi: 'tính minh bạch tài chính' },
          { en: 'public-private partnership', vi: 'hợp tác công - tư' }
        ]
      },
      {
        id: 'transport',
        label: 'Transport & Urbanisation (Giao thông & Đô thị hóa)',
        keywords: ['traffic', 'transport', 'car', 'vehicle', 'road', 'congestion', 'public transport', 'city', 'urban', 'rural', 'commut', 'bicycle', 'train', 'flight', 'aviation', 'pedestrian', 'walkability', 'metro', 'freight', 'high-speed rail', 'electrification', 'carpool', 'mobility', 'gridlock', 'decarbonize'],
        forArgs: [
          'Đầu tư giao thông công cộng sức chở lớn (mass transit), đường sắt tốc độ cao và điện khí hóa đường sắt giúp giảm ùn tắc và phi carbon hóa vận tải.',
          'Phát triển đô thị thân thiện với người đi bộ (urban walkability), phố đi bộ (pedestrianized zones) và đi chung xe (carpooling) cải thiện sức khỏe và an toàn cộng đồng.',
          'Thu phí tắc nghẽn ở khu trung tâm tạo nguồn thu ổn định tái đầu tư bảo trì hạ tầng và kết nối đa phương thức (multimodal connectivity).'
        ],
        againstArgs: [
          'Hạn chế xe cá nhân khi kết nối công cộng vùng ngoại ô còn thưa thớt gây bất tiện nghiêm trọng cho người đi làm xa (suburban commuters).',
          'Đô thị hóa quá nhanh gây quá tải hạ tầng, tắc nghẽn tê liệt (total gridlock), điểm nghẽn vận tải hàng hóa (freight bottlenecks) và giá nhà tăng cao.',
          'Mở rộng thêm làn đường cao tốc đơn thuần thường tạo hiệu ứng cầu cảm ứng, khiến xe cá nhân tăng theo và nhanh chóng tắc nghẽn trở lại.'
        ],
        examples: [
          'London áp dụng phí tắc nghẽn trung tâm (Congestion Charge) giúp giảm rõ rệt lưu lượng xe cá nhân và tăng nguồn ngân sách cho mạng lưới xe buýt.',
          'Barcelona triển khai mô hình "Siêu khối phố" (Superblocks) ưu tiên người đi bộ và xe đạp, giúp giảm tiếng ồn, bụi mịn và tăng không gian sinh hoạt cộng đồng.',
          'Hệ thống tàu cao tốc Shinkansen của Nhật Bản và mạng lưới TGV tại Pháp giúp thay thế hiệu quả nhiều chặng bay nội địa ngắn vốn phát thải cao.'
        ],
        collocations: [
          { en: 'alleviate traffic congestion', vi: 'giảm thiểu ùn tắc giao thông' },
          { en: 'mass transit system', vi: 'hệ thống giao thông công cộng sức chở lớn' },
          { en: 'urban walkability', vi: 'mức độ thân thiện cho người đi bộ' },
          { en: 'decarbonize transport', vi: 'phi carbon hóa ngành giao thông' },
          { en: 'high-speed rail corridor', vi: 'hành lang đường sắt tốc độ cao' },
          { en: 'multimodal connectivity', vi: 'kết nối giao thông đa phương thức' },
          { en: 'pedestrianize city centres', vi: 'chuyển trung tâm thành phố thành phố đi bộ' },
          { en: 'total gridlock', vi: 'tắc nghẽn giao thông tê liệt hoàn toàn' },
          { en: 'sustainable urban planning', vi: 'quy hoạch đô thị bền vững' },
          { en: 'commuting bottlenecks', vi: 'điểm nghẽn giao thông giờ cao điểm' }
        ]
      },
      {
        id: 'crime',
        label: 'Crime, Law & Justice (Tội phạm & Pháp luật)',
        keywords: ['crime', 'criminal', 'prison', 'jail', 'police', 'punish', 'law', 'court', 'illegal', 'offend', 'juvenile', 'rehabilitat', 'sentence', 'cctv', 'surveillance'],
        forArgs: [
          'Hình phạt nghiêm khắc đóng vai trò răn đe (deterrence), bảo vệ cộng đồng khỏi tội phạm nguy hiểm và duy trì trật tự pháp quyền.',
          'Cải tạo, giáo dục nghề và hỗ trợ tâm lý trong trại giam giúp giảm mạnh tỷ lệ tái phạm (recidivism) sau khi mãn hạn tù.',
          'Giải quyết gốc rễ tội phạm (nghèo đói, thất nghiệp, bỏ học) hiệu quả và nhân văn hơn việc chỉ tăng án tù.'
        ],
        againstArgs: [
          'Án tù dài hạn tốn kém ngân sách khổng lồ và có thể biến người phạm tội nhẹ thành tội phạm chuyên nghiệp trong môi trường nhà tù.',
          'Giám sát bằng camera (CCTV) dày đặc giúp phá án nhanh hơn nhưng làm dấy lên lo ngại xâm phạm quyền riêng tư công dân.',
          'Bỏ qua trách nhiệm cá nhân khi quá nhấn mạnh hoàn cảnh xã hội có thể làm suy giảm tính công bằng của pháp luật.'
        ],
        examples: [
          'Na Uy tập trung vào mô hình nhà tù phục hồi kết hợp đào tạo nghề và ghi nhận tỷ lệ tái phạm thuộc nhóm thấp nhất thế giới (~20%).',
          'Các chương trình lao động công ích (community service) giúp người phạm tội lần đầu bồi đắp cho xã hội thay vì mất việc và tách khỏi gia đình.'
        ],
        collocations: [
          { en: 'act as a strong deterrent', vi: 'đóng vai trò răn đe mạnh mẽ' },
          { en: 'curb recidivism rates', vi: 'kéo giảm tỷ lệ tái phạm' },
          { en: 'rehabilitation programmes', vi: 'chương trình cải tạo hòa nhập' },
          { en: 'root causes of delinquency', vi: 'nguyên nhân gốc rễ của phạm pháp' },
          { en: 'law-abiding citizens', vi: 'công dân tuân thủ pháp luật' },
          { en: 'juvenile offenders', vi: 'người phạm tội vị thành niên' }
        ]
      },
      {
        id: 'media',
        label: 'Media, News & Advertising (Truyền thông & Quảng cáo)',
        keywords: ['media', 'news', 'newspaper', 'television', 'tv', 'advertis', 'commercial', 'social media', 'celebrity', 'influencer', 'journalis', 'fake news', 'broadcast'],
        forArgs: [
          'Quảng cáo giúp người tiêu dùng biết tới sản phẩm mới, thúc đẩy cạnh tranh lành mạnh giữa doanh nghiệp và tài trợ cho nội dung miễn phí.',
          'Truyền thông số và mạng xã hội dân chủ hóa thông tin, giúp tin tức khẩn cấp lan truyền tức thời và tạo diễn đàn cho cộng đồng.',
          'Báo chí điều tra uy tín giữ vai trò giám sát xã hội, phanh phui sai phạm và nâng cao dân trí.'
        ],
        againstArgs: [
          'Quảng cáo nhắm vào trẻ em hoặc thổi phồng công dụng thúc đẩy chủ nghĩa tiêu dùng quá mức và thói quen ăn uống kém lành mạnh.',
          'Mạng xã hội ưu tiên nội dung giật gân gây lan truyền tin giả, phân cực dư luận và áp lực ngoại hình ở giới trẻ.',
          'Văn hóa thần tượng người nổi tiếng quá đà có thể truyền tải giá trị vật chất lệch lạc cho thanh thiếu niên.'
        ],
        examples: [
          'Nhiều quốc gia châu Âu cấm quảng cáo đồ ăn nhanh và nước ngọt trong khung giờ chương trình thiếu nhi để hạn chế béo phì trẻ em.',
          'Các hãng tin lâu đời như BBC hay Reuters áp dụng quy trình kiểm chứng chéo nhiều nguồn để đối phó với tin giả trực tuyến.'
        ],
        collocations: [
          { en: 'consumerist culture', vi: 'văn hóa tiêu dùng' },
          { en: 'sensationalised headlines', vi: 'tiêu đề giật gân câu khách' },
          { en: 'misinformation and disinformation', vi: 'thông tin sai lệch và xuyên tạc' },
          { en: 'targeted advertising', vi: 'quảng cáo nhắm mục tiêu' },
          { en: 'media literacy', vi: 'năng lực đọc hiểu truyền thông' },
          { en: 'editorial integrity', vi: 'tính liêm chính báo chí' }
        ]
      },
      {
        id: 'family',
        label: 'Family, Children & Generations (Gia đình & Thế hệ)',
        keywords: ['parent', 'child', 'kid', 'teen', 'youth', 'young people', 'family', 'elderly', 'older people', 'ageing', 'aging', 'generation', 'childcare', 'upbringing'],
        forArgs: [
          'Gia đình hạt nhân và việc sinh con muộn giúp cha mẹ chuẩn bị tài chính vững vàng hơn và có sự trưởng thành tâm lý khi nuôi dạy con.',
          'Đầu tư chăm sóc người cao tuổi và tôn vinh kinh nghiệm sống của thế hệ đi trước tạo nên xã hội gắn kết và nhân văn.',
          'Trao cho trẻ em sự tự lập có định hướng giúp phát triển kỹ năng giải quyết vấn đề và sự tự tin sớm.'
        ],
        againstArgs: [
          'Nhịp sống bận rộn làm giảm thời gian quây quần gia đình, dễ tạo khoảng cách thế hệ và khiến trẻ lệ thuộc thiết bị điện tử.',
          'Già hóa dân số nhanh gây áp lực lên quỹ hưu trí, dịch vụ y tế và thiếu hụt lực lượng lao động trẻ.',
          'Nuôi dạy quá bao bọc (helicopter parenting) cản trở trẻ rèn luyện bản lĩnh trước thất bại.'
        ],
        examples: [
          'Chính sách nghỉ thai sản có lương cho cả cha và mẹ tại Thụy Điển khuyến khích sự san sẻ trách nhiệm nuôi con bình đẳng.',
          'Tại Nhật Bản, nhiều trung tâm cộng đồng kết hợp nhà trẻ và câu lạc bộ người cao tuổi giúp giảm cô đơn ở người già và nuôi dưỡng sự đồng cảm cho trẻ nhỏ.'
        ],
        collocations: [
          { en: 'intergenerational bond', vi: 'sự gắn kết giữa các thế hệ' },
          { en: 'ageing population', vi: 'dân số già hóa' },
          { en: 'parental guidance', vi: 'sự định hướng của cha mẹ' },
          { en: 'nuclear vs extended family', vi: 'gia đình hạt nhân và gia đình đa thế hệ' },
          { en: 'formative years', vi: 'những năm tháng định hình nhân cách' },
          { en: 'filial responsibility', vi: 'trách nhiệm hiếu thảo' }
        ]
      },
      {
        id: 'culture',
        label: 'Culture, Art, Language & Heritage (Văn hóa, Nghệ thuật & Ngôn ngữ)',
        keywords: ['cultur', 'art', 'artist', 'museum', 'music', 'heritage', 'tradition', 'historic', 'history', 'language', 'die out', 'custom', 'festival', 'film', 'book', 'literature', 'pluralism', 'assimilation', 'homogenis', 'homogeniz', 'indigenous', 'stereotype', 'folklore', 'acculturation', 'vernacular', 'revitaliz'],
        forArgs: [
          'Bảo tồn di sản, văn hóa dân gian (folklore) và tiếng nói bản địa (local vernacular) gìn giữ ký ức lịch sử, tri thức bản địa và sức sống cộng đồng.',
          'Chủ nghĩa đa nguyên văn hóa (cultural pluralism) thúc đẩy sự chung sống hòa bình (peaceful coexistence), tôn trọng khác biệt và làm giàu đời sống tinh thần.',
          'Nghệ thuật và các ngành công nghiệp sáng tạo nuôi dưỡng trí tưởng tượng, đồng thời tạo động lực kinh tế cho du lịch văn hóa bền vững.',
          'Ngôn ngữ chung toàn cầu giúp tăng tốc hợp tác khoa học, thương mại và đối thoại liên thế hệ.'
        ],
        againstArgs: [
          'Sự thống trị của văn hóa đại chúng toàn cầu có nguy cơ gây xói mòn văn hóa (cultural erosion) và đồng nhất hóa bản sắc (cultural homogenization).',
          'Ép buộc đồng hóa (assimilation) hoặc chiếm dụng văn hóa (cultural appropriation) dễ tạo tâm lý xa lánh và làm suy giảm đa dạng văn hóa.',
          'Chủ nghĩa truyền thống cực đoan đôi khi duy trì định kiến rập khuôn (stereotypes) hoặc cản trở quá trình hiện đại hóa hạ tầng đô thị.'
        ],
        examples: [
          'Bảo tàng Anh (British Museum) mở cửa miễn phí giúp hàng triệu người dân và du khách tiếp cận di sản nhân loại mà không rào cản tài chính.',
          'Nỗ lực phục hồi tiếng Wales qua hệ thống trường song ngữ đã giúp ngôn ngữ này thoát khỏi nguy cơ mai một.',
          'New Zealand đưa ngôn ngữ và tri thức bản địa Māori vào chương trình giáo dục quốc gia và nghi lễ công cộng nhằm hồi sinh bản sắc truyền thống.'
        ],
        collocations: [
          { en: 'cultural heritage preservation', vi: 'bảo tồn di sản văn hóa' },
          { en: 'cultural erosion & homogenization', vi: 'xói mòn và đồng nhất hóa văn hóa' },
          { en: 'cultural pluralism', vi: 'chủ nghĩa đa nguyên văn hóa' },
          { en: 'revitalize ancestral traditions', vi: 'hồi sinh các truyền thống tổ tiên' },
          { en: 'indigenous knowledge & folklore', vi: 'tri thức bản địa và văn hóa dân gian' },
          { en: 'local vernacular', vi: 'ngôn ngữ/tiếng nói bản địa' },
          { en: 'peaceful coexistence', vi: 'sự chung sống hòa bình' },
          { en: 'cultural appropriation', vi: 'sự chiếm dụng văn hóa' },
          { en: 'linguistic diversity', vi: 'đa dạng ngôn ngữ' },
          { en: 'creative industries', vi: 'các ngành công nghiệp sáng tạo' }
        ]
      },
      {
        id: 'society',
        label: 'Society, Inequality & Community (Xã hội & Cộng đồng)',
        keywords: ['society', 'social', 'community', 'gap', 'inequal', 'poverty', 'rich', 'poor', 'volunteer', 'community service', 'shopping', 'consumer', 'fashion', 'gender', 'equal', 'stigma', 'marginaliz', 'segregation', 'gentrification', 'altruism', 'solidarity', 'inclusion', 'disparity', 'deprivation', 'philanthropy'],
        forArgs: [
          'Thúc đẩy hòa nhập xã hội (social inclusion), tinh thần đoàn kết (solidarity) và lòng vị tha (altruism) giúp bảo vệ các nhóm yếu thế khỏi bị đẩy ra bên lề.',
          'Thu hẹp bất bình đẳng qua thuế lũy tiến, nhà ở hợp túi tiền và giáo dục công thúc đẩy dịch chuyển xã hội đi lên (upward social mobility).',
          'Bình đẳng giới và loại bỏ kỳ thị xã hội (social stigma) giúp khai thác trọn vẹn tiềm năng nhân lực của quốc gia.'
        ],
        againstArgs: [
          'Chỉnh trang đô thị quá nhanh (rapid gentrification) và phân tách khu dân cư (residential segregation) đẩy người thu nhập thấp ra ngoại ô xa dịch vụ thiết yếu.',
          'Chủ nghĩa cá nhân cực đoan và áp lực tuân theo số đông (social conformity) làm xói mòn tình làng nghĩa xóm hoặc gây cảm giác bị cô lập (alienation).',
          'Khoảng cách giàu nghèo kéo dài (socio-economic disparity) làm trầm trọng thêm tình trạng thiếu thốn và bất ổn xã hội.'
        ],
        examples: [
          'Các chương trình học bổng và hỗ trợ bữa ăn học đường tại nhiều quốc gia giúp trẻ em gia đình thu nhập thấp duy trì tỷ lệ đến trường.',
          'Trào lưu thời trang bền vững và cửa hàng đồ cũ đang góp phần giảm lãng phí tiêu dùng ở giới trẻ thành thị.'
        ],
        collocations: [
          { en: 'social cohesion & solidarity', vi: 'sự gắn kết và đoàn kết xã hội' },
          { en: 'socio-economic disparity', vi: 'chênh lệch kinh tế - xã hội' },
          { en: 'social inclusion', vi: 'sự hòa nhập xã hội' },
          { en: 'marginalized and vulnerable groups', vi: 'các nhóm yếu thế bị đẩy ra bên lề' },
          { en: 'combat social stigma', vi: 'xóa bỏ kỳ thị xã hội' },
          { en: 'rapid gentrification', vi: 'chỉnh trang đô thị đẩy giá sinh hoạt' },
          { en: 'civic engagement', vi: 'sự tham gia đóng góp cộng đồng' },
          { en: 'equal opportunities', vi: 'cơ hội bình đẳng' }
        ]
      },
      {
        id: 'globalisation',
        label: 'Globalisation & Tourism (Toàn cầu hóa & Du lịch)',
        keywords: ['global', 'international', 'touris', 'travel', 'holiday', 'vacation', 'multinational', 'import', 'export', 'foreign', 'abroad', 'migrat'],
        forArgs: [
          'Du lịch quốc tế tạo nguồn thu ngoại tệ, việc làm địa phương và thúc đẩy sự thấu hiểu đa văn hóa giữa các dân tộc.',
          'Toàn cầu hóa mở rộng thị trường xuất khẩu, thu hút đầu tư công nghệ và hạ giá hàng hóa cho người tiêu dùng.',
          'Du học và trao đổi nhân lực quốc tế đẩy nhanh tiến bộ khoa học và đổi mới sáng tạo.'
        ],
        againstArgs: [
          'Du lịch quá tải (overtourism) gây hủy hoại cảnh quan tự nhiên, đội giá sinh hoạt của người dân bản địa và thương mại hóa văn hóa.',
          'Tập đoàn đa quốc gia có thể lấn át doanh nghiệp nhỏ địa phương và tạo ra sự phụ thuộc vào chuỗi cung ứng nước ngoài.',
          'Hàng không giá rẻ làm gia tăng nhanh lượng khí thải carbon toàn cầu.'
        ],
        examples: [
          'Thành phố Venice (Ý) đã triển khai thu phí vào cửa ngày cao điểm và hạn chế tàu du lịch cỡ lớn nhằm bảo vệ di sản khỏi tình trạng quá tải.',
          'Du lịch sinh thái (ecotourism) tại Costa Rica gắn nguồn thu du khách trực tiếp với quỹ bảo vệ rừng mưa nhiệt đới.'
        ],
        collocations: [
          { en: 'overtourism and environmental strain', vi: 'du lịch quá tải và áp lực môi trường' },
          { en: 'cross-cultural understanding', vi: 'thấu hiểu liên văn hóa' },
          { en: 'sustainable ecotourism', vi: 'du lịch sinh thái bền vững' },
          { en: 'economic interdependence', vi: 'sự phụ thuộc kinh tế lẫn nhau' },
          { en: 'local small-scale enterprises', vi: 'doanh nghiệp nhỏ địa phương' },
          { en: 'brain drain', vi: 'chảy máu chất xám' }
        ]
      },
      {
        id: 'animals',
        label: 'Animals & Wildlife Conservation (Động vật & Bảo tồn)',
        keywords: ['animal', 'wildlife', 'species', 'endangered', 'zoo', 'pet', 'extinct', 'biodiversity', 'experiment', 'testing', 'vegetar', 'meat'],
        forArgs: [
          'Bảo tồn loài nguy cấp duy trì cân bằng hệ sinh thái, chuỗi thức ăn và nguồn gen quý giá cho y học tương lai.',
          'Các sở thú hiện đại đạt chuẩn tham gia nhân giống bảo tồn, cứu hộ động vật hoang dã và giáo dục thế hệ trẻ về thiên nhiên.',
          'Phát triển mô hình thử nghiệm thay thế (mô phỏng máy tính, nuôi cấy tế bào) giúp giảm dần việc thử nghiệm trên động vật.'
        ],
        againstArgs: [
          'Nuôi nhốt động vật hoang dã trong không gian chật hẹp chỉ nhằm mục đích giải trí vi phạm phúc lợi động vật và làm mất bản năng tự nhiên.',
          'Một số ý kiến cho rằng nguồn lực tài chính nên ưu tiên xóa đói giảm nghèo cho con người thay vì chi tiêu quá lớn cho một số loài đơn lẻ.',
          'Trong nghiên cứu dược phẩm đặc thù, một số giai đoạn kiểm nghiệm sinh học vẫn chưa có phương pháp thay thế hoàn toàn.'
        ],
        examples: [
          'Chương trình bảo tồn gấu trúc lớn tại Trung Quốc kết hợp khôi phục rừng tre đã giúp loài này thoát khỏi danh sách "Nguy cấp" xuống "Sắp nguy cấp".',
          'Liên minh châu Âu đã cấm thử nghiệm mỹ phẩm trên động vật từ năm 2013, thúc đẩy các phương pháp kiểm nghiệm in-vitro.'
        ],
        collocations: [
          { en: 'biodiversity conservation', vi: 'bảo tồn đa dạng sinh học' },
          { en: 'ecological equilibrium', vi: 'cân bằng sinh thái' },
          { en: 'habitat destruction', vi: 'phá hủy môi trường sống' },
          { en: 'captive breeding programmes', vi: 'chương trình nhân giống bảo tồn' },
          { en: 'animal welfare standards', vi: 'tiêu chuẩn phúc lợi động vật' },
          { en: 'on the brink of extinction', vi: 'bên bờ vực tuyệt chủng' }
        ]
      },
      {
        id: 'housing',
        label: 'Housing, Architecture & Space (Nhà ở & Kiến trúc)',
        keywords: ['house', 'housing', 'building', 'architect', 'home', 'apartment', 'flat', 'skyscraper', 'rent', 'accommodation', 'design', 'historic building'],
        forArgs: [
          'Kiến trúc công trình cần ưu tiên công năng, tiết kiệm năng lượng và không gian sống thoải mái cho cư dân.',
          'Nhà cao tầng và chung cư tối ưu hóa quỹ đất đô thị, giảm chi phí hạ tầng và cho phép nhiều người sống gần nơi làm việc.',
          'Bảo tồn kiến trúc cổ giữ lại nét thẩm mỹ độc đáo và thu hút du lịch văn hóa.'
        ],
        againstArgs: [
          'Xây dựng công trình chỉ chạy theo chi phí rẻ tạo ra đô thị đơn điệu, thiếu bản sắc và ảnh hưởng tiêu cực đến tâm trạng cư dân.',
          'Giá bất động sản tăng vượt xa thu nhập khiến người trẻ khó sở hữu nhà ở nếu thiếu chính sách nhà ở xã hội.',
          'Giữ lại những tòa nhà xuống cấp nghiêm trọng tốn chi phí bảo trì cao và tiềm ẩn rủi ro an toàn.'
        ],
        examples: [
          'Các công trình kiến trúc xanh tại Singapore tích hợp vườn đứng và thông gió tự nhiên giúp giảm đáng kể điện năng điều hòa.',
          'Viên (Áo) duy trì tỷ lệ nhà ở xã hội chất lượng cao giúp kiểm soát giá thuê nhà ổn định cho người lao động.'
        ],
        collocations: [
          { en: 'affordable housing crisis', vi: 'khủng hoảng nhà ở giá phải chăng' },
          { en: 'aesthetic appeal vs functionality', vi: 'tính thẩm mỹ so với công năng' },
          { en: 'energy-efficient architecture', vi: 'kiến trúc tiết kiệm năng lượng' },
          { en: 'high-density residential blocks', vi: 'khu chung cư mật độ cao' },
          { en: 'urban sprawl', vi: 'sự mở rộng đô thị thiếu kiểm soát' }
        ]
      },
      {
        id: 'food',
        label: 'Food, Agriculture & Water (Thực phẩm & Nông nghiệp)',
        keywords: ['food', 'agricult', 'farm', 'crop', 'organic', 'import', 'hunger', 'water', 'waste', 'supermarket', 'cook', 'meal'],
        forArgs: [
          'Nông nghiệp công nghệ cao và giống cây trồng cải tiến giúp tăng năng suất, đảm bảo an ninh lương thực trước biến đổi khí hậu.',
          'Ưu tiên thực phẩm địa phương theo mùa cắt giảm khí thải vận chuyển (food miles) và hỗ trợ trực tiếp nông dân trong nước.',
          'Giảm lãng phí thực phẩm tại siêu thị và hộ gia đình là cách nhanh nhất để tiết kiệm tài nguyên đất và nước.'
        ],
        againstArgs: [
          'Lạm dụng phân bón hóa học và thuốc trừ sâu làm suy thoái đất, ô nhiễm nguồn nước ngầm và ảnh hưởng sức khỏe người tiêu dùng.',
          'Thực phẩm hữu cơ có giá thành cao nên khó tiếp cận với đại đa số hộ gia đình thu nhập trung bình và thấp.',
          'Cấm nhập khẩu thực phẩm hoàn toàn làm giảm sự đa dạng dinh dưỡng quanh năm ở các vùng khí hậu khắc nghiệt.'
        ],
        examples: [
          'Pháp ban hành luật cấm siêu thị lớn tiêu hủy thực phẩm chưa bán hết còn hạn sử dụng, yêu cầu quyên góp cho ngân hàng thực phẩm.',
          'Hà Lan ứng dụng nhà kính thông minh tiết kiệm nước, trở thành một trong những nước xuất khẩu nông sản lớn nhất thế giới dù diện tích nhỏ.'
        ],
        collocations: [
          { en: 'global food security', vi: 'an ninh lương thực toàn cầu' },
          { en: 'reduce food miles', vi: 'giảm quãng đường vận chuyển thực phẩm' },
          { en: 'sustainable farming practices', vi: 'canh tác nông nghiệp bền vững' },
          { en: 'curb food wastage', vi: 'hạn chế lãng phí thực phẩm' },
          { en: 'locally sourced produce', vi: 'nông sản có nguồn gốc địa phương' }
        ]
      },
      {
        id: 'sports',
        label: 'Sports, Leisure & Competitions (Thể thao & Giải trí)',
        keywords: ['sport', 'athlete', 'olympic', 'football', 'game', 'leisure', 'hobby', 'recreation', 'competition', 'team', 'extreme sport', 'stadium'],
        forArgs: [
          'Thể thao rèn luyện thể lực, tinh thần đồng đội, kỷ luật bản thân và khả năng vượt qua áp lực thất bại.',
          'Các giải đấu quốc tế như Olympic hay World Cup thúc đẩy ngoại giao nhân dân, niềm tự hào dân tộc và đầu tư hạ tầng thể thao.',
          'Hoạt động giải trí lành mạnh giúp tái tạo năng lượng tinh thần và giảm căng thẳng học tập, công việc.'
        ],
        againstArgs: [
          'Chi phí tổ chức các sự kiện thể thao khổng lồ thường vượt dự toán, để lại nhiều sân vận động bỏ hoang (white elephants) sau giải đấu.',
          'Thương mại hóa quá mức và chênh lệch thu nhập khổng lồ của vận động viên đỉnh cao so với giáo viên hay bác sĩ gây tranh cãi về giá trị xã hội.',
          'Thể thao mạo hiểm tiềm ẩn nguy cơ chấn thương nghiêm trọng và chi phí cứu hộ cao.'
        ],
        examples: [
          'Thế vận hội London 2012 được quy hoạch để chuyển đổi nhiều công trình thành khu dân cư và công viên cộng đồng sau sự kiện.',
          'Các giải chạy bộ cộng đồng miễn phí như Parkrun giúp hàng trăm nghìn người duy trì thói quen vận động cuối tuần.'
        ],
        collocations: [
          { en: 'foster teamwork and sportsmanship', vi: 'nuôi dưỡng tinh thần đồng đội và thượng võ' },
          { en: 'international sporting events', vi: 'sự kiện thể thao quốc tế' },
          { en: 'grassroots sports facilities', vi: 'cơ sở thể thao phong trào' },
          { en: 'commercialisation of sport', vi: 'thương mại hóa thể thao' },
          { en: 'productive leisure pursuits', vi: 'hoạt động giải trí bổ ích' }
        ]
      },
      {
        id: 'space',
        label: 'Science & Space Exploration (Khoa học & Vũ trụ)',
        keywords: ['space', 'planet', 'mars', 'universe', 'astronaut', 'science', 'scientific', 'research', 'discover', 'experiment', 'satellite'],
        forArgs: [
          'Nghiên cứu không gian tạo ra hàng loạt công nghệ ứng dụng thiết thực trên Trái Đất như vệ tinh thời tiết, GPS, vật liệu nhẹ và lọc nước.',
          'Khám phá vũ trụ mở rộng hiểu biết khoa học, truyền cảm hứng học tập ngành STEM cho thế hệ trẻ và chuẩn bị phương án dài hạn cho nhân loại.',
          'Hợp tác không gian quốc tế thúc đẩy hòa bình và chia sẻ tri thức khoa học toàn cầu.'
        ],
        againstArgs: [
          'Ngân sách hàng tỷ đô la cho các sứ mệnh sao Hỏa có thể tạo tác động tức thì hơn nếu dùng để giải quyết đói nghèo, nước sạch và biến đổi khí hậu trên Trái Đất.',
          'Rác thải vũ trụ (space debris) ngày càng dày đặc đe dọa an toàn của các vệ tinh viễn thông thiết yếu.',
          'Lợi ích từ du lịch vũ trụ hiện chỉ phục vụ nhóm siêu giàu nhưng lại thải ra lượng khí nhà kính lớn.'
        ],
        examples: [
          'Công nghệ vệ tinh quan sát Trái Đất của NASA và ESA giúp dự báo bão sớm, theo dõi nạn phá rừng và băng tan chính xác theo thời gian thực.',
          'Trạm Vũ trụ Quốc tế (ISS) là minh chứng cho hợp tác khoa học bền bỉ giữa nhiều quốc gia bất chấp khác biệt địa chính trị.'
        ],
        collocations: [
          { en: 'scientific breakthroughs', vi: 'đột phá khoa học' },
          { en: 'spin-off technologies', vi: 'công nghệ ứng dụng phái sinh' },
          { en: 'pressing terrestrial challenges', vi: 'thách thức cấp bách trên Trái Đất' },
          { en: 'orbital space debris', vi: 'rác thải không gian trên quỹ đạo' },
          { en: 'inspire STEM careers', vi: 'truyền cảm hứng theo đuổi ngành STEM' }
        ]
      },
      {
        id: 'psychology',
        label: 'Psychology, Emotions & Human Behaviour (Tâm lý, Cảm xúc & Hành vi)',
        keywords: ['psycholog', 'emotion', 'behav', 'mind', 'habit', 'motivation', 'intrinsic', 'resilience', 'procrastinat', 'peer pressure', 'cognitive', 'bias', 'empathy', 'happiness', 'well-being', 'wellbeing', 'trauma', 'mindfulness', 'attitude', 'personality', 'decision', 'consumer behaviour', 'conformity', 'herd mentality', 'narcissis'],
        forArgs: [
          'Nuôi dưỡng trí tuệ cảm xúc (emotional intelligence), sự thấu cảm và sức bật phục hồi tâm lý (emotional resilience) giúp cá nhân thích ứng vững vàng trước áp lực và nghịch cảnh.',
          'Hiểu rõ các thiên kiến nhận thức (confirmation bias, cognitive dissonance) và tâm lý bầy đàn (herd mentality) giúp công dân ra quyết định tiêu dùng, tài chính và thông tin lý trí hơn.',
          'Khuyến khích động lực nội tại (intrinsic motivation) và năng lực trì hoãn hưởng thụ tức thời (deferred gratification) tạo nền tảng cho thành công học thuật và hạnh phúc bền vững.',
          'Phổ cập chánh niệm (mindfulness) và cơ chế đối phó lành mạnh giúp giảm dồn nén cảm xúc, cải thiện năng suất làm việc và giảm gánh nặng y tế.'
        ],
        againstArgs: [
          'Thuật toán mạng xã hội khai thác tâm lý kích thích nhanh dễ dẫn đến hành vi cưỡng bức (compulsive habits), ái kỷ số (digital narcissism) và suy nghĩ quẩn quanh (overthinking).',
          'Áp lực đồng trang lứa (peer pressure) và chủ nghĩa hoàn hảo cực đoan dễ gây hội chứng kẻ mạo danh (impostor syndrome), trì hoãn mạn tính và kiệt sức tinh thần.',
          'Lạm dụng trào lưu tự lực (self-help) hời hợt có thể khiến người gặp sang chấn tâm lý (trauma) hoặc cơ chế kém thích nghi (maladaptive coping) chậm tìm tới hỗ trợ chuyên môn.'
        ],
        examples: [
          'Nhiều trường học tại Anh và Australia đã đưa chương trình rèn luyện trí tuệ cảm xúc và chánh niệm vào giờ sinh hoạt, giúp giảm rõ rệt hành vi bắt nạt và lo âu học đường.',
          'Nghiên cứu kinh điển "Marshmallow Experiment" tại Stanford cho thấy khả năng trì hoãn hưởng thụ tức thời (deferred gratification) ở trẻ liên hệ mật thiết với thành tựu dài hạn.',
          'Các chiến dịch sức khỏe tâm thần tại nơi làm việc ở Bắc Âu khuyến khích nhân viên trao đổi cởi mở về áp lực thay vì dồn nén cảm xúc (emotional repression).'
        ],
        collocations: [
          { en: 'emotional resilience', vi: 'sức bật phục hồi tâm lý' },
          { en: 'intrinsic motivation', vi: 'động lực nội tại' },
          { en: 'cognitive dissonance', vi: 'sự bất hòa nhận thức' },
          { en: 'confirmation bias', vi: 'thiên kiến xác nhận' },
          { en: 'deferred gratification', vi: 'trì hoãn hưởng thụ tức thời' },
          { en: 'herd mentality', vi: 'tâm lý bầy đàn' },
          { en: 'healthy coping mechanisms', vi: 'cơ chế đối phó căng thẳng lành mạnh' },
          { en: 'succumb to peer pressure', vi: 'nhượng bộ trước áp lực đồng trang lứa' },
          { en: 'emotional intelligence', vi: 'trí tuệ cảm xúc' },
          { en: 'chronic procrastination', vi: 'sự trì hoãn mạn tính' }
        ]
      }
    ],

    // =========================================================================
    // 4. CHECKLIST SOÁT LỖI 4 TIÊU CHÍ (TR/TA · CC · LR · GRA)
    // =========================================================================
    checklist: {
      task1: [
        { code: 'TA', title: 'Task Achievement', items: [
          'Đã viết đủ tối thiểu 150 từ (lý tưởng 170–200 từ).',
          'Có đoạn Overview rõ ràng nêu 2–3 xu hướng/đặc điểm nổi bật nhất, KHÔNG nhồi số liệu chi tiết.',
          'Số liệu trích dẫn chính xác đơn vị (%, triệu, năm) và có so sánh giữa các nhóm/mốc thời gian.',
          'Tuyệt đối không suy diễn nguyên nhân ngoài biểu đồ hoặc đưa ý kiến cá nhân.'
        ]},
        { code: 'CC', title: 'Coherence & Cohesion', items: [
          'Chia đúng 4 đoạn mạch lạc: Intro → Overview → Body 1 → Body 2.',
          'Nhóm thông tin logic (theo xu hướng tăng/giảm, nhóm cao/thấp, hoặc nửa đầu/nửa sau quy trình).',
          'Dùng từ nối đa dạng (Whereas, By contrast, Subsequently, Turning to...) không lạm dụng đầu mọi câu.'
        ]},
        { code: 'LR', title: 'Lexical Resource', items: [
          'Đã paraphrase đề bài ở Introduction, không chép nguyên văn câu đề.',
          'Đa dạng động từ/danh từ mô tả xu hướng & tỷ trọng (surged, accounted for, outstripped, reached a plateau...).',
          'Không sai chính tả từ khóa trọng tâm và đơn vị đo lường.'
        ]},
        { code: 'GRA', title: 'Grammatical Range & Accuracy', items: [
          'Dùng đúng thì động từ (Quá khứ đơn cho năm cũ, Hiện tại đơn cho quy trình/bảng tĩnh, Tương lai dự báo cho năm sau).',
          'Kết hợp câu phức (While/Whereas, mệnh đề quan hệ, cụm phân từ, cấu trúc with + N + V-ing).',
          'Kiểm tra kỹ hòa hợp chủ–vị (The number of + V số ít vs A number of + V số nhiều) và mạo từ (the).'
        ]}
      ],
      task2: [
        { code: 'TR', title: 'Task Response', items: [
          'Đã viết đủ tối thiểu 250 từ (lý tưởng 270–310 từ).',
          'Trả lời ĐẦY ĐỦ tất cả các vế của đề bài (không bỏ sót vế "give your own opinion" hoặc vế hỏi thứ 2).',
          'Lập trường xuyên suốt, nhất quán từ Mở bài đến Kết luận (không tự mâu thuẫn).',
          'Mỗi đoạn Body có Topic Sentence rõ ràng + Giải thích sâu (Why/How) + Ví dụ cụ thể.'
        ]},
        { code: 'CC', title: 'Coherence & Cohesion', items: [
          'Bố cục chuẩn 4 đoạn (Intro – Body 1 – Body 2 – Conclusion), mỗi Body tập trung 1 trục ý rõ ràng.',
          'Sử dụng phép quy chiếu & chuyển ý học thuật tự nhiên (this trend, notwithstanding the benefits, be that as it may, by the same token).',
          'Tránh nhồi máy móc "Firstly, Secondly, Moreover, Furthermore" ở đầu mọi câu.'
        ]},
        { code: 'LR', title: 'Lexical Resource', items: [
          'Dùng collocations đúng ngữ cảnh chủ đề & cụm nguyên nhân–hệ quả Band 7.5+ (stem from, mitigate the adverse effects, in tandem with, contingent upon).',
          'Giữ văn phong học thuật trang trọng và biết rào đón (hedging: far from being a panacea, may well be overstated, to a certain extent).',
          'Paraphrase linh hoạt từ khóa chủ đề xuyên suốt bài để tránh lặp từ.'
        ]},
        { code: 'GRA', title: 'Grammatical Range & Accuracy', items: [
          'Đa dạng cấu trúc câu phức: nhượng bộ (Although/While), điều kiện (If/Were...to), mệnh đề quan hệ, bị động.',
          'Không mắc lỗi câu chạy (run-on sentence), nối 2 mệnh đề bằng dấu phẩy (comma splice) hay thiếu động từ chính.',
          'Soát kỹ số ít/số nhiều, chia động từ, giới từ và dấu câu ở 3 phút cuối.'
        ]}
      ]
    },

    // =========================================================================
    // 5. 16 BẪY MẤT ĐIỂM KINH ĐIỂN TRONG IELTS WRITING (TR/LR/GRA)
    // =========================================================================
    commonMistakes: [
      {
        group: 'Word Choice & Spelling',
        title: '1. Affect (động từ) vs. Effect (danh từ)',
        rule: 'Dùng affect cho hành động tác động; dùng effect cho danh từ kết quả (hoặc verb "mang lại/thực thi").',
        wrong: 'Air pollution seriously effects urban residents.',
        right: 'Air pollution seriously affects urban residents / has a severe effect on them.'
      },
      {
        group: 'Word Choice & Spelling',
        title: '2. Economic (thuộc kinh tế) vs. Economical (tiết kiệm)',
        rule: 'Economic nói về nền kinh tế/chính sách; economical nghĩa là ít tốn kém, hiệu quả chi phí.',
        wrong: 'Public buses are an economic way to commute daily.',
        right: 'Public buses are an economical way to reduce household transport costs and boost economic productivity.'
      },
      {
        group: 'Word Choice & Spelling',
        title: '3. Historic (mang tính lịch sử) vs. Historical (thuộc quá khứ)',
        rule: 'Historic = bước ngoặt/trọng đại trong lịch sử; historical = thuộc về/liên quan đến lịch sử nói chung.',
        wrong: 'Preserving historic records helps citizens understand past events.',
        right: 'Preserving historical records helps protect historic monuments for future generations.'
      },
      {
        group: 'Word Choice & Spelling',
        title: '4. Fewer / Many vs. Less / Much',
        rule: 'Fewer & many dùng với danh từ đếm được số nhiều (jobs, cars, emissions); less & much dùng với danh từ không đếm được (time, money, pollution).',
        wrong: 'Less people choose to commute by bicycle nowadays.',
        right: 'Fewer people choose to commute by bicycle, spending less time outdoors.'
      },
      {
        group: 'Word Choice & Spelling',
        title: '5. Everyday (tính từ liền) vs. Every day (trạng ngữ tách rời)',
        rule: 'Everyday = hằng ngày (đứng trước danh từ: everyday life); every day = mỗi ngày (đứng cuối/đầu câu).',
        wrong: 'Young people use smartphones for communication everyday.',
        right: 'Smartphones have become an integral part of everyday life as people use them every day.'
      },
      {
        group: 'Word Choice & Spelling',
        title: '6. Chính tả dễ sai & Từ ghép viết sai',
        rule: 'Không viết a lot thành alot, every day thành everyday khi là trạng từ, hay pronunciation thành pronounciation.',
        wrong: 'Alot of governments overlook environmental pronounciation of policies.',
        right: 'A large proportion of governments overlook environmental legislation (viết chuẩn: government, environment, accommodation).'
      },
      {
        group: 'Grammar Traps',
        title: '7. Lỗi nối mệnh đề bằng dấu phẩy (Comma Splice) & Câu chạy',
        rule: 'Hai mệnh đề độc lập KHÔNG thể nối chỉ bằng dấu phẩy — phải dùng dấu chấm, chấm phẩy (;) hoặc liên từ (while, whereas, and).',
        wrong: 'Automation increases productivity, however it eliminates routine jobs.',
        right: 'Automation increases productivity; however, it eliminates routine jobs.'
      },
      {
        group: 'Grammar Traps',
        title: '8. Mệnh đề phân từ treo (Dangling Participle)',
        rule: 'Chủ ngữ của mệnh đề chính đứng ngay sau cụm V-ing / V3 phải khớp đúng đối tượng thực hiện hành động đó.',
        wrong: 'Working longer hours, stress levels have risen sharply across cities.',
        right: 'Working longer hours, urban employees have experienced sharply higher stress levels.'
      },
      {
        group: 'Grammar Traps',
        title: '9. Hòa hợp Subject–Verb với The number of / Percent / Data',
        rule: '"The number of + N(nhiều)" đi với động từ SỐ ÍT; "A number of + N(nhiều)" đi với động từ SỐ NHIỀU.',
        wrong: 'The number of university graduates have risen steadily since 2015.',
        right: 'The number of university graduates has risen steadily since 2015.'
      },
      {
        group: 'Grammar Traps',
        title: '10. Điều kiện giả định (If I were / Third Conditional)',
        rule: 'KHÔNG dùng "would" bên trong mệnh đề "if"; dùng "were" hoặc "had + V3" cho giả định trái thực tế.',
        wrong: 'If authorities would invest more earlier, traffic congestion would decrease.',
        right: 'If authorities had invested more in rail networks earlier, congestion would have declined.'
      },
      {
        group: 'Grammar Traps',
        title: '11. So sánh khập khiễng (Incomplete / Faulty Comparison)',
        rule: 'Phải so sánh 2 đối tượng cùng loại (dân số với dân số, tỷ lệ với tỷ lệ) bằng "that of / those of", không so số liệu với quốc gia.',
        wrong: 'The carbon emissions of China were higher than India in 2020.',
        right: 'The carbon emissions of China were higher than those of India in 2020.'
      },
      {
        group: 'Grammar Traps',
        title: '12. Giới từ thừa/sai với động từ học thuật',
        rule: 'Discuss, emphasise, address, solve, reach, enter KHÔNG đi với giới từ (KHÔNG viết discuss about, emphasise on).',
        wrong: 'The essay will discuss about solutions to address to rising crime.',
        right: 'This essay will discuss viable solutions to address rising crime rates.'
      },
      {
        group: 'Task 1 & Data Traps',
        title: '13. Nhầm lẫn Preposition số liệu (to / by / at / of)',
        rule: 'Rose TO 60% (đạt mức 60%), rose BY 15% (tăng thêm 15%), stood AT 40%, an increase OF 15%.',
        wrong: 'The figure increased to 20% from 30% to 50% in five years.',
        right: 'The figure rose by 20 percentage points, climbing from 30% to 50% over five years.'
      },
      {
        group: 'Task 1 & Data Traps',
        title: '14. Overview lẫn số liệu & Suy đoán ngoài biểu đồ',
        rule: 'Overview chỉ tóm tắt xu hướng lớn nhất/cao-thấp nhất (không đưa % chi tiết) và không tự bịa nguyên nhân ngoài bài.',
        wrong: 'Overall, sales jumped to 85% probably because customers got richer.',
        right: 'Overall, sales across all categories experienced an upward trend, with electronics leading throughout.'
      },
      {
        group: 'Tone & Punctuation',
        title: '15. Văn phong suồng sã, viết tắt & Khẳng định tuyệt đối',
        rule: 'Tránh don’t/can’t, kids/a lot of, dấu chấm than (!) và từ tuyệt đối hóa (always, every, prove 100%). Hãy hedge bằng tend to, may, arguably.',
        wrong: 'Nowadays, kids can’t focus because social media always destroys their brains!',
        right: 'Currently, excessive social media use may undermine adolescents’ attention spans.'
      },
      {
        group: 'Tone & Punctuation',
        title: '16. Dấu phẩy sau cụm mở đầu & Tránh dấu nháy sai (it’s vs its)',
        rule: 'Luôn đặt dấu phẩy sau mệnh đề trạng ngữ/cụm giới từ mở đầu câu; nhớ "its" = sở hữu (không viết "it’s" cho sở hữu).',
        wrong: 'Despite it’s benefits online learning also limits peer interaction.',
        right: 'Despite its benefits, online learning also limits face-to-face peer interaction.'
      }
    ]
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = LP_WRITING_TOOLKIT;
  } else {
    global.LP_WRITING_TOOLKIT = LP_WRITING_TOOLKIT;
  }
})(typeof window !== 'undefined' ? window : this);
