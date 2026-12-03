/**
 * LinguaPath — English Etymology, Word Roots & Morpheme Analyzer (v1.0)
 * Offline-first Latin/Greek roots (~260 roots), ~68 prefixes, ~55 suffixes,
 * curated academic breakdowns, and strict false-positive blocklist.
 * Exposes: window.LP_WORD_ROOTS_DATA = { version, PREFIXES, ROOTS, SUFFIXES, CURATED, BLOCKLIST, analyze }
 */
(function (global) {
  "use strict";

  // [canonical, forms[], vi, en, examples[]]
  const PREFIX_ROWS = [
    ["un-", ["un"], "không, phủ định, ngược lại", "not, opposite of", ["unprecedented", "unreliable", "unemployed"]],
    ["in-", ["in", "im", "il", "ir"], "không (phủ định) / vào bên trong", "not / into", ["inequality", "impossible", "illegal", "irrelevant", "infrastructure"]],
    ["dis-", ["dis", "di", "dif"], "tách ra, không, đảo ngược", "apart, not, reverse", ["disparity", "disrupt", "differentiate", "discharge"]],
    ["re-", ["re"], "lại, trở lại, lần nữa", "again, back", ["renewable", "resilience", "rehabilitate", "redundant"]],
    ["pre-", ["pre"], "trước (thời gian / thứ tự)", "before", ["preventive", "precedent", "predominate", "preliminary"]],
    ["post-", ["post"], "sau (thời gian / thứ tự)", "after", ["postpone", "postgraduate", "postwar"]],
    ["pro-", ["pro"], "về phía trước, ủng hộ, thay cho", "forward, in favor of", ["promote", "proactive", "progress", "prohibit"]],
    ["con-", ["con", "com", "col", "cor", "co"], "cùng nhau, hoàn toàn", "together, with", ["consensus", "collaboration", "comprehensive", "cohesion", "correlate"]],
    ["ex-", ["ex", "ef", "e"], "ra ngoài, vượt khỏi, trước đây", "out of, former", ["exponential", "exacerbate", "export", "emit", "efficient"]],
    ["ad-", ["ad", "ac", "af", "ag", "al", "ap", "ar", "as", "at"], "hướng tới, tiến gần, thêm vào", "toward, to", ["accommodate", "allocate", "assimilation", "attribute", "affluent"]],
    ["sub-", ["sub", "suc", "suf", "sug", "sup", "sus"], "bên dưới, phụ, gần bằng", "under, below", ["subsidize", "sustainable", "subsequent", "suppress", "sufficient"]],
    ["super-", ["super", "sur"], "ở trên, vượt trội, quá mức", "above, beyond", ["supervise", "surplus", "superior", "surpass"]],
    ["trans-", ["trans", "tra"], "xuyên qua, chuyển đổi, vượt qua", "across, beyond, change", ["transport", "transformation", "transition", "transparent", "trajectory"]],
    ["inter-", ["inter"], "giữa, lẫn nhau, tương tác", "between, among", ["interaction", "international", "intervene", "interdependent"]],
    ["intra-", ["intra", "intro"], "bên trong, hướng vào trong", "within, inward", ["intranet", "introduce", "introvert", "intravenous"]],
    ["de-", ["de"], "xuống, giảm đi, gỡ bỏ, đảo ngược", "down, away, reverse", ["deforestation", "deteriorate", "decline", "deprive", "deduce"]],
    ["anti-", ["anti", "ant"], "chống lại, đối lập", "against, opposite", ["antibiotic", "antisocial", "antagonist", "antidote"]],
    ["counter-", ["counter", "contra", "contro"], "ngược lại, phản tác dụng, chống lại", "against, opposite", ["counterproductive", "controversial", "contradict", "counteract"]],
    ["mis-", ["mis"], "sai lệch, nhầm lẫn, tồi tệ", "wrongly, badly", ["misleading", "misconception", "mismanage", "misfortune"]],
    ["mal-", ["mal"], "xấu, sai hỏng, kém", "bad, ill", ["malfunction", "malnutrition", "malpractice", "malevolent"]],
    ["non-", ["non"], "không, phi-", "not, without", ["nonprofit", "nonrenewable", "nonverbal", "nonsense"]],
    ["over-", ["over"], "quá mức, vượt lên trên", "excessively, above", ["overwhelming", "overcome", "overlook", "overpopulation"]],
    ["under-", ["under"], "dưới mức, thiếu, bên dưới", "below, insufficient", ["underestimate", "undermine", "undergraduate", "underdeveloped"]],
    ["out-", ["out"], "vượt trội hơn, ra ngoài", "surpassing, outward", ["outperform", "outweigh", "outnumber", "outbreak"]],
    ["fore-", ["fore"], "phía trước, báo trước", "before, in front", ["forecast", "foresee", "forefront", "forerunner"]],
    ["en-", ["en", "em"], "làm cho, đưa vào trạng thái", "cause to be, put into", ["encourage", "enhance", "empower", "embrace", "encompass"]],
    ["ab-", ["ab", "abs"], "tách rời, xa khỏi", "away from", ["abstract", "abstain", "abnormal", "abolish"]],
    ["per-", ["per"], "xuyên suốt, hoàn toàn", "through, thoroughly", ["persist", "pervasive", "perceive", "permanent"]],
    ["ob-", ["ob", "oc", "of", "op"], "đối diện, cản trở, hướng về", "against, toward", ["obstacle", "opponent", "oppose", "occupy", "offend"]],
    ["se-", ["se"], "tách riêng, rẽ ra", "apart, aside", ["segregate", "select", "seclude", "separate"]],
    ["bi-", ["bi"], "hai, kép", "two, twice", ["bilingual", "bilateral", "bicycle", "biannual"]],
    ["tri-", ["tri"], "ba", "three", ["triangle", "trilingual", "triple"]],
    ["uni-", ["uni"], "một, đồng nhất", "one, single", ["universal", "uniform", "unify", "unanimous"]],
    ["mono-", ["mono"], "đơn, một", "one, single", ["monopoly", "monotonous", "monologue"]],
    ["multi-", ["multi"], "nhiều, đa", "many", ["multicultural", "multinational", "multimedia", "multiply"]],
    ["poly-", ["poly"], "nhiều, đa", "many", ["polygon", "polyglot", "polymer"]],
    ["omni-", ["omni"], "tất cả, mọi nơi", "all, every", ["omnipresent", "omnivore"]],
    ["pan-", ["pan"], "toàn thể, khắp", "all, across", ["pandemic", "panorama", "panacea"]],
    ["semi-", ["semi", "hemi"], "một nửa, bán phần", "half, partly", ["semiconductor", "semifinal", "hemisphere"]],
    ["micro-", ["micro"], "siêu nhỏ, vi mô", "small, minute", ["microeconomics", "microorganism", "microscope"]],
    ["macro-", ["macro", "mega"], "lớn, vĩ mô", "large, great", ["macroeconomics", "megacity", "megabyte"]],
    ["auto-", ["auto"], "tự động, tự thân", "self", ["automation", "autonomous", "autobiography"]],
    ["bio-", ["bio"], "sự sống, sinh học", "life", ["biodiversity", "biodegradable", "biography", "biology"]],
    ["eco-", ["eco"], "sinh thái, môi trường sống", "environment, house", ["ecosystem", "ecology", "economy", "ecotourism"]],
    ["geo-", ["geo"], "trái đất, địa lý", "earth", ["geography", "geology", "geothermal", "geopolitical"]],
    ["hydro-", ["hydro", "hydr"], "nước, thủy lực", "water", ["hydroelectric", "dehydrate", "hydrogen"]],
    ["thermo-", ["thermo", "therm"], "nhiệt", "heat", ["geothermal", "thermometer", "thermostat"]],
    ["chrono-", ["chrono", "chron"], "thời gian", "time", ["chronological", "chronic", "synchronize"]],
    ["tele-", ["tele"], "xa, từ xa", "far, distant", ["telecommunication", "telecommute", "television"]],
    ["infra-", ["infra"], "bên dưới, nền tảng", "below, beneath", ["infrastructure", "infrared"]],
    ["ultra-", ["ultra"], "cực độ, vượt ngưỡng", "beyond, extreme", ["ultraviolet", "ultramodern", "ultrasonic"]],
    ["extra-", ["extra", "extro"], "ngoài phạm vi, đặc biệt", "outside, beyond", ["extraordinary", "extrovert", "extracurricular"]],
    ["hyper-", ["hyper"], "quá mức, tăng động", "over, excessive", ["hyperactive", "hypertension", "hyperbole"]],
    ["hypo-", ["hypo"], "dưới mức, giả định", "under, beneath", ["hypothesis", "hypothermia", "hypocrite"]],
    ["meta-", ["meta"], "biến đổi, siêu tầng", "change, beyond", ["metaphor", "metabolism", "metamorphosis"]],
    ["para-", ["para"], "bên cạnh, song song, vượt qua", "beside, beyond", ["paradox", "parallel", "paradigm", "paraphrase"]],
    ["peri-", ["peri"], "xung quanh", "around", ["perimeter", "peripheral", "period"]],
    ["dia-", ["dia"], "xuyên qua, giữa hai bên", "through, across", ["dialogue", "diagnose", "diagram", "diameter"]],
    ["syn-", ["syn", "sym", "syl"], "cùng nhau, tổng hợp", "together, with", ["synthesis", "sympathy", "symptom", "synchronize", "synergy"]],
    ["bene-", ["bene", "ben"], "tốt, lợi ích", "good, well", ["beneficial", "benevolent", "benefit"]],
    ["eu-", ["eu"], "tốt đẹp, hài hòa", "good, well", ["euphemism", "euphoria"]],
    ["neo-", ["neo"], "mới, tân", "new", ["neoliberal", "neonatal", "neologism"]],
    ["proto-", ["proto"], "đầu tiên, nguyên mẫu", "first, original", ["prototype", "protocol"]],
    ["pseudo-", ["pseudo"], "giả, không thật", "false", ["pseudonym", "pseudoscience"]],
    ["circum-", ["circum"], "xung quanh, vòng quanh", "around", ["circumstance", "circumvent", "circulate"]],
    ["equi-", ["equi"], "bằng nhau, cân bằng", "equal", ["equilibrium", "equivalent", "equitable"]],
    ["socio-", ["socio"], "xã hội", "society", ["socioeconomic", "sociology", "sociocultural"]],
    ["psycho-", ["psycho", "psych"], "tâm lý, tinh thần", "mind, soul", ["psychology", "psychological", "psychiatrist"]],
    ["neuro-", ["neuro", "neur"], "thần kinh", "nerve, brain", ["neuroscience", "neurological", "neuron"]],
    ["demo-", ["demo", "dem"], "dân chúng, cộng đồng", "people", ["democracy", "demographic", "epidemic"]],
    ["a-", ["a", "an"], "không có, thiếu (gốc Hy Lạp)", "without, lacking", ["anonymous", "apathy", "asymmetric", "anarchy"]]
  ];

  // ~260 high-yield Latin & Greek roots: [id, forms[], origin, vi, en, cognates[]]
  const ROOT_ROWS = [
    ["act", ["act", "ag"], "Latin", "hành động, thúc đẩy, làm", "do, drive, act", ["action", "proactive", "interact", "agenda", "agile"]],
    ["aer", ["aer", "aero"], "Greek", "không khí", "air", ["aerobic", "aerospace", "aerosol"]],
    ["agr", ["agr", "agri", "agro"], "Latin/Greek", "đồng ruộng, nông nghiệp", "field, farming", ["agriculture", "agrarian", "agronomy"]],
    ["ali", ["ali", "alter"], "Latin", "khác, thay đổi", "other, another", ["alternative", "alienate", "altruism", "alteration"]],
    ["alt", ["alt"], "Latin", "cao, độ cao", "high", ["altitude", "exalt", "altimeter"]],
    ["am", ["am", "amic", "amor"], "Latin", "yêu quý, thân thiện", "love, friend", ["amiable", "amicable", "amateur"]],
    ["ambul", ["ambul"], "Latin", "đi bộ, di chuyển", "walk, move", ["ambulance", "preamble", "ambulatory"]],
    ["anim", ["anim"], "Latin", "tinh thần, sự sống, hơi thở", "spirit, life, mind", ["unanimous", "animate", "animosity", "magnanimous"]],
    ["ann", ["ann", "enn"], "Latin", "năm, hằng năm", "year", ["annual", "anniversary", "perennial", "millennium", "biannual"]],
    ["anthrop", ["anthrop"], "Greek", "con người, nhân loại", "human", ["anthropology", "philanthropy", "misanthrope"]],
    ["apt", ["apt", "ept"], "Latin", "phù hợp, thích nghi, khéo léo", "fit, join, suitable", ["adapt", "aptitude", "inept", "adaptable"]],
    ["aqu", ["aqu"], "Latin", "nước", "water", ["aquatic", "aquarium", "aquifer", "aquaculture"]],
    ["arch", ["arch"], "Greek", "cai trị, đứng đầu, cổ xưa", "rule, chief, ancient", ["hierarchy", "monarchy", "archaeology", "architect", "anarchy"]],
    ["art", ["art"], "Latin", "kỹ năng, nghệ thuật, nhân tạo", "skill, craft", ["artificial", "artisan", "artifact", "artistic"]],
    ["aster", ["aster", "astr"], "Greek", "ngôi sao, vũ trụ", "star", ["astronomy", "disaster", "asteroid", "astronaut"]],
    ["aud", ["aud", "audit"], "Latin", "nghe", "hear, listen", ["audience", "audible", "auditorium", "audit"]],
    ["aug", ["aug", "auct", "auth"], "Latin", "tăng thêm, khởi xướng", "increase, originate", ["augment", "auction", "authority", "author"]],
    ["bar", ["bar"], "Greek", "áp suất, trọng lượng", "weight, pressure", ["barometer", "barometric"]],
    ["bell", ["bell"], "Latin", "chiến tranh, xung đột", "war", ["rebellion", "belligerent", "antebellum"]],
    ["biblio", ["biblio", "bibl"], "Greek", "sách", "book", ["bibliography", "bibliophile"]],
    ["bio", ["bio"], "Greek", "sự sống, sinh học", "life", ["biodiversity", "biodegradable", "symbiosis", "antibiotic"]],
    ["brev", ["brev"], "Latin", "ngắn gọn", "short, brief", ["abbreviate", "brevity", "brief"]],
    ["cad", ["cad", "cas", "cid"], "Latin", "rơi xuống, xảy ra", "fall, happen", ["cascade", "casual", "coincide", "incident", "decadence"]],
    ["cand", ["cand"], "Latin", "sáng rực, thẳng thắn", "glow, white, clear", ["candidate", "candid", "incandescent"]],
    ["cant", ["cant", "cent", "chant"], "Latin", "hát, vang lên", "sing", ["incentive", "accent", "enchant", "recant"]],
    ["cap", ["cap", "capt", "cep", "cept", "cip"], "Latin", "nắm giữ, đón nhận, chứa đựng", "take, seize, hold", ["capable", "capacity", "capture", "concept", "perception", "participate", "recipient", "susceptible"]],
    ["capit", ["capit", "capt"], "Latin", "đầu, thủ đô, vốn", "head, chief", ["capital", "capitalism", "decapitate", "recapitulate"]],
    ["carn", ["carn"], "Latin", "thịt, xác thịt", "flesh", ["carnivore", "incarnation", "carnival"]],
    ["cav", ["cav"], "Latin", "rỗng, hố, hang", "hollow", ["excavate", "cavity", "concave"]],
    ["ced", ["ced", "ceed", "cess"], "Latin", "đi, nhượng bước, tiến tới", "go, yield, move", ["unprecedented", "proceed", "exceed", "recession", "accessible", "concession", "predecessor", "succeed"]],
    ["celer", ["celer"], "Latin", "nhanh, tốc độ", "swift, fast", ["accelerate", "decelerate", "celerity"]],
    ["cent", ["cent"], "Latin", "một trăm", "hundred", ["century", "percentage", "centennial", "incentive"]],
    ["centr", ["centr", "center"], "Greek/Latin", "trung tâm", "center", ["centralize", "concentrate", "eccentric", "egocentric"]],
    ["cert", ["cert"], "Latin", "chắc chắn, xác nhận", "sure, decide", ["certainty", "certificate", "ascertain", "disconcert"]],
    ["chron", ["chron"], "Greek", "thời gian", "time", ["chronic", "chronological", "synchronize", "anachronism"]],
    ["cid", ["cid", "cis"], "Latin", "cắt, diệt, quyết định", "cut, kill", ["decision", "precise", "concise", "incision", "pesticide", "homicide"]],
    ["circ", ["circ", "circum"], "Latin", "vòng tròn, xung quanh", "ring, around", ["circulate", "circulation", "circumstance", "circuit"]],
    ["cit", ["cit"], "Latin", "gọi, trích dẫn, khuấy động", "call, rouse, quote", ["cite", "citation", "excite", "incite", "recite", "solicit"]],
    ["civ", ["civ"], "Latin", "công dân, văn minh", "citizen", ["civic", "civilization", "civilian", "uncivilized"]],
    ["clam", ["clam", "claim"], "Latin", "hô vang, tuyên bố", "shout, declare", ["proclaim", "exclaim", "reclaim", "acclaim", "exclamation"]],
    ["clar", ["clar"], "Latin", "rõ ràng, sáng tỏ", "clear", ["clarify", "clarity", "declare", "clarification"]],
    ["claud", ["claud", "claus", "clud", "clus", "clos"], "Latin", "đóng lại, khép kín", "close, shut", ["conclude", "exclude", "include", "exclusive", "disclosure", "seclude", "clause"]],
    ["clin", ["clin"], "Latin", "nghiêng về, dốc xuống", "lean, bend", ["decline", "incline", "inclination", "recline"]],
    ["cogn", ["cogn", "gnos", "not"], "Latin/Greek", "nhận biết, tri thức", "know, learn", ["cognitive", "recognize", "diagnose", "prognosis", "notable", "notify", "ignorant"]],
    ["cord", ["cord", "cour"], "Latin", "trái tim, đồng lòng", "heart", ["accord", "accordance", "discord", "cordial", "encourage"]],
    ["corp", ["corp"], "Latin", "cơ thể, tổ chức, tập đoàn", "body", ["corporate", "corporation", "incorporate", "corps"]],
    ["cosm", ["cosm"], "Greek", "vũ trụ, trật tự thế giới", "universe, world", ["cosmopolitan", "cosmos", "microcosm"]],
    ["crat", ["crat", "cracy"], "Greek", "quyền lực, thể chế cai trị", "rule, power", ["bureaucracy", "democracy", "meritocracy", "autocratic", "aristocracy"]],
    ["crea", ["crea", "cresc", "cret"], "Latin", "tạo ra, lớn lên", "create, grow", ["creative", "recreation", "increase", "decrease", "concrete", "crescent"]],
    ["cred", ["cred"], "Latin", "tin tưởng, tín dụng", "believe, trust", ["credible", "credibility", "credential", "credit", "incredible", "discredit"]],
    ["crim", ["crim"], "Latin", "tội lỗi, phán xét", "fault, accusation", ["criminal", "discriminate", "discrimination", "incriminate"]],
    ["crit", ["crit", "cris"], "Greek", "phán đoán, phân tách, khủng hoảng", "judge, separate", ["critical", "criterion", "criticize", "crisis", "hypocrite"]],
    ["cruc", ["cruc"], "Latin", "chữ thập, mang tính quyết định", "cross", ["crucial", "excruciating", "crusade"]],
    ["crypt", ["crypt"], "Greek", "ẩn giấu, mã hóa", "hidden, secret", ["encrypt", "cryptocurrency", "cryptic"]],
    ["culp", ["culp"], "Latin", "lỗi, tội", "blame, guilt", ["culprit", "culpable", "exculpate"]],
    ["cult", ["cult"], "Latin", "trồng trọt, vun đắp, văn hóa", "till, care, grow", ["cultivate", "culture", "agriculture", "multicultural", "horticulture"]],
    ["cur", ["cur", "curr", "curs", "cour"], "Latin", "chạy, dòng chảy, diễn ra", "run, flow", ["current", "currency", "curriculum", "occur", "recur", "excursion", "discourse", "precursor"]],
    ["cura", ["cur", "cura"], "Latin", "chăm sóc, chữa trị, cẩn thận", "care, heal", ["accurate", "curate", "secure", "procure", "incurable", "curiosity"]],
    ["cycl", ["cycl"], "Greek", "vòng tròn, chu kỳ", "circle, wheel", ["recycle", "cyclical", "bicycle", "cyclone", "encyclopedia"]],
    ["dam", ["dam", "demn"], "Latin", "thiệt hại, kết án", "harm, condemn", ["damage", "condemn", "indemnity"]],
    ["dat", ["dat", "don", "dit"], "Latin", "cho đi, ban tặng, dữ liệu", "give", ["data", "donate", "tradition", "edition", "editorial", "condone"]],
    ["deb", ["deb", "du"], "Latin", "nợ, bổn phận", "owe", ["debt", "debit", "indebted", "duty", "due"]],
    ["dem", ["dem", "demo"], "Greek", "người dân, dân số", "people", ["democracy", "demographic", "pandemic", "epidemic", "endemic"]],
    ["derm", ["derm"], "Greek", "da", "skin", ["dermatology", "epidermis"]],
    ["dic", ["dic", "dict"], "Latin", "nói, tuyên bố, chỉ định", "say, speak, declare", ["predict", "contradict", "indicate", "verdict", "dictate", "dedicate", "addict", "jurisdiction"]],
    ["dign", ["dign"], "Latin", "xứng đáng, phẩm giá", "worthy", ["dignity", "indignant", "dignitary"]],
    ["doc", ["doc", "doct"], "Latin", "dạy dỗ, học thuyết, tài liệu", "teach", ["document", "doctrine", "doctorate", "indoctrinate", "docile"]],
    ["dom", ["dom", "domin"], "Latin", "nhà, làm chủ, thống trị", "house, master", ["domestic", "dominate", "predominate", "dominant", "domain"]],
    ["dorm", ["dorm"], "Latin", "ngủ, tạm lắng", "sleep", ["dormant", "dormitory"]],
    ["duc", ["duc", "duct"], "Latin", "dẫn dắt, tạo ra", "lead, bring", ["produce", "productive", "counterproductive", "reduce", "deduce", "induce", "conduct", "introduce", "educate", "infrastructure"]],
    ["dur", ["dur"], "Latin", "cứng, bền bỉ, kéo dài", "hard, last", ["endure", "durable", "duration", "endurance", "during"]],
    ["dyn", ["dyn", "dynam"], "Greek", "sức mạnh, năng động", "power, force", ["dynamic", "aerodynamic", "dynasty", "thermodynamics"]],
    ["eco", ["eco"], "Greek", "ngôi nhà, sinh thái, kinh tế", "house, habitat", ["economy", "economic", "ecology", "ecosystem", "ecotourism"]],
    ["ego", ["ego"], "Latin", "cái tôi, bản ngã", "self, I", ["egocentric", "egoism", "alter ego"]],
    ["em", ["em", "empt"], "Latin", "mua, lấy ra", "buy, take", ["exempt", "redeem", "preempt", "premium", "example"]],
    ["equ", ["equ", "iqu"], "Latin", "bằng nhau, công bằng", "equal, fair", ["equality", "inequality", "equity", "equitable", "equilibrium", "equivalent", "adequate", "ubiquitous"]],
    ["erg", ["erg", "urg"], "Greek", "công việc, năng lượng", "work, energy", ["energy", "synergy", "ergonomic", "surgery", "allergy"]],
    ["err", ["err"], "Latin", "đi lạc, sai sót", "wander, stray", ["error", "erratic", "erroneous", "aberration"]],
    ["ess", ["ess", "est"], "Latin", "tồn tại, bản chất", "be, exist", ["essential", "essence", "interest", "absent", "present"]],
    ["eth", ["eth"], "Greek", "đạo đức, tập quán", "character, custom", ["ethical", "ethics", "ethos", "ethnic"]],
    ["fab", ["fab", "fess"], "Latin", "nói, công nhận, chế tạo", "speak, make", ["fabricate", "fabulous", "confess", "profession", "professional"]],
    ["fac", ["fac", "fact", "fect", "fic", "fy"], "Latin", "làm, chế tạo, tác động", "make, do", ["manufacture", "facilitate", "effective", "efficient", "beneficial", "artificial", "sufficient", "significant", "modify", "justify", "affect", "defect"]],
    ["fall", ["fall", "fals"], "Latin", "lừa dối, sai lầm", "deceive, fail", ["fallacy", "falsify", "infallible", "default"]],
    ["fend", ["fend", "fens"], "Latin", "đánh trả, bảo vệ", "strike, ward off", ["defend", "defensive", "offend", "offensive", "defendant"]],
    ["fer", ["fer"], "Latin", "mang, chở, truyền tải", "bear, carry, bring", ["transfer", "differ", "prefer", "refer", "confer", "infer", "suffer", "offer", "fertile", "proliferate"]],
    ["fid", ["fid"], "Latin", "tin cậy, trung thành", "faith, trust", ["confident", "confidential", "fidelity", "diffident", "bonafide"]],
    ["fig", ["fig", "fict", "feig"], "Latin", "tạo hình, hư cấu", "shape, form", ["figure", "configure", "fiction", "fictitious", "effigy"]],
    ["fin", ["fin"], "Latin", "giới hạn, kết thúc", "end, limit", ["final", "finance", "financial", "define", "definite", "infinite", "confine", "refine", "affinity"]],
    ["firm", ["firm"], "Latin", "vững chắc, khẳng định", "strong, steady", ["confirm", "affirm", "infirm", "firmly", "reaffirm"]],
    ["fix", ["fix"], "Latin", "gắn chặt, cố định", "fasten", ["fixation", "affix", "prefix", "suffix", "transfix"]],
    ["flam", ["flam", "flagr"], "Latin", "ngọn lửa, bùng cháy", "burn, flame", ["flammable", "inflammation", "inflammatory", "flagrant"]],
    ["flect", ["flect", "flex"], "Latin", "uốn cong, phản chiếu, linh hoạt", "bend", ["flexible", "flexibility", "reflect", "reflection", "deflect", "inflection"]],
    ["flict", ["flict"], "Latin", "va đập, giáng xuống", "strike", ["conflict", "inflict", "afflict", "affliction"]],
    ["flu", ["flu", "flux", "fluct"], "Latin", "chảy, trôi chảy, biến động", "flow", ["fluctuate", "fluctuation", "fluent", "influence", "affluent", "influx", "superfluous", "fluid"]],
    ["form", ["form"], "Latin", "hình dạng, định hình", "shape, form", ["transform", "transformation", "reform", "inform", "conform", "uniform", "perform", "formula", "format"]],
    ["fort", ["fort"], "Latin", "mạnh mẽ, vững vàng", "strong", ["comfort", "effort", "fortify", "reinforce", "fortress"]],
    ["frag", ["frag", "fract"], "Latin", "vỡ, gãy, mảnh nhỏ", "break", ["fragile", "fragment", "fraction", "infrastructure", "refract", "infraction"]],
    ["fug", ["fug"], "Latin", "chạy trốn, lánh nạn", "flee", ["refugee", "refuge", "fugitive", "centrifugal"]],
    ["funct", ["funct"], "Latin", "thực hiện, chức năng", "perform, work", ["function", "functional", "malfunction", "defunct"]],
    ["fund", ["fund", "found", "fus"], "Latin", "đổ ra, hòa tan, nền tảng", "pour, melt, bottom", ["fundamental", "foundation", "profound", "confuse", "diffuse", "infuse", "refuse", "refund", "profuse"]],
    ["gam", ["gam"], "Greek", "hôn nhân, kết hợp", "marriage", ["monogamy", "polygamy", "amalgamate"]],
    ["gen", ["gen", "gener", "gn"], "Greek/Latin", "sinh ra, giống loài, thế hệ", "birth, race, produce", ["generation", "generate", "genetic", "indigenous", "homogeneous", "heterogeneous", "regenerate", "generous", "genuine", "gender"]],
    ["geo", ["geo"], "Greek", "trái đất", "earth", ["geography", "geology", "geothermal", "geometry"]],
    ["gest", ["gest", "ger"], "Latin", "mang, tiêu hóa, tắc nghẽn", "carry, bear", ["congestion", "digest", "suggest", "gesture", "exaggerate", "register"]],
    ["glob", ["glob"], "Latin", "hình cầu, toàn cầu", "sphere, world", ["global", "globalisation", "globalization", "globe"]],
    ["grad", ["grad", "gress"], "Latin", "bước đi, cấp bậc", "step, go", ["progress", "gradual", "graduate", "degrade", "biodegradable", "aggressive", "congress", "digress", "regress", "upgrade"]],
    ["gram", ["gram", "graph"], "Greek", "viết, vẽ, ghi chép", "write, draw", ["demographic", "biography", "geography", "diagram", "programme", "paragraph", "telegraph", "monograph"]],
    ["grat", ["grat", "grac"], "Latin", "biết ơn, hài lòng, miễn phí", "pleasing, thankful", ["gratitude", "gratifying", "congratulate", "integrate", "graceful", "ingratiate"]],
    ["grav", ["grav", "griev"], "Latin", "nặng nề, nghiêm trọng", "heavy, serious", ["aggravate", "gravity", "grave", "grievance", "aggrieved"]],
    ["greg", ["greg"], "Latin", "bầy đàn, tập hợp", "flock, group", ["segregate", "segregation", "congregate", "aggregate", "gregarious", "egregious"]],
    ["hab", ["hab", "hibit"], "Latin", "có, giữ, cư trú", "have, hold, dwell", ["habitat", "inhabit", "prohibit", "exhibit", "inhibit", "rehabilitate", "habitual"]],
    ["her", ["her", "hes"], "Latin", "dính chặt, gắn kết", "stick, cling", ["cohesion", "cohesive", "coherent", "adhere", "adherence", "inherent", "hesitate"]],
    ["hom", ["hom", "hum"], "Latin/Greek", "con người / đất / đồng nhất", "human / earth / same", ["humanity", "humane", "humble", "humiliate", "homogeneous", "homicide"]],
    ["hosp", ["hosp", "host"], "Latin", "khách, hiếu khách", "guest, host", ["hospitality", "hospitable", "hostel", "hostile"]],
    ["hydr", ["hydr"], "Greek", "nước", "water", ["hydroelectric", "dehydrate", "hydrate", "hydrogen", "hydraulic"]],
    ["ide", ["ide"], "Greek", "ý tưởng, hình thái", "idea, form", ["ideology", "idealism", "identical", "identify", "identity"]],
    ["imag", ["imag"], "Latin", "hình ảnh", "likeness, image", ["imagination", "imaginative", "imagery"]],
    ["init", ["init"], "Latin", "bắt đầu, khởi xướng", "beginning", ["initial", "initiate", "initiative"]],
    ["insul", ["insul"], "Latin", "hòn đảo, cách ly", "island", ["insulate", "insulation", "peninsula", "insular", "insulin"]],
    ["integr", ["integr"], "Latin", "nguyên vẹn, hội nhập", "whole, intact", ["integrate", "integration", "integrity", "integral", "disintegrate"]],
    ["it", ["it"], "Latin", "đi, hành trình", "go", ["transit", "transition", "exit", "initial", "ambition", "itinerary", "circuit", "obituary"]],
    ["ject", ["jac", "ject"], "Latin", "ném, phóng, hướng tới", "throw, cast", ["trajectory", "project", "reject", "object", "objective", "subject", "subjective", "inject", "adjacent", "dejected"]],
    ["junct", ["join", "junct", "jug"], "Latin", "nối liền, kết hợp", "join, yoke", ["conjunction", "junction", "adjunct", "subjugate", "rejoin", "enjoin"]],
    ["jur", ["jud", "jur", "jus"], "Latin", "luật pháp, công lý, phán xét", "law, right, judge", ["justice", "justify", "prejudice", "jurisdiction", "jury", "judicial", "adjust", "injure"]],
    ["juv", ["juv", "jun"], "Latin", "trẻ tuổi", "young", ["juvenile", "rejuvenate", "junior"]],
    ["lab", ["lab", "labor"], "Latin", "lao động, làm việc", "work", ["collaborate", "collaboration", "elaborate", "laboratory", "laborious"]],
    ["laps", ["laps"], "Latin", "trượt, sụp đổ", "slip, fall", ["collapse", "relapse", "elapse", "lapse"]],
    ["lat", ["lat"], "Latin", "mang / rộng, bên cạnh", "carry / wide, side", ["relative", "translate", "legislate", "correlate", "bilateral", "multilateral", "collateral", "latitude"]],
    ["laud", ["laud"], "Latin", "khen ngợi", "praise", ["applaud", "applause", "laudable", "plausible"]],
    ["lax", ["lax", "leas"], "Latin", "nới lỏng, thư giãn", "loose", ["relax", "relaxation", "laxity", "release"]],
    ["lect", ["lect", "leg", "lig"], "Latin", "chọn, đọc, luật pháp", "choose, read, law", ["legislation", "legitimate", "select", "collect", "neglect", "intellect", "intelligent", "eligible", "diligent", "privilege", "delegate", "allege"]],
    ["lev", ["lev"], "Latin", "nhẹ, nâng lên", "light, lift", ["alleviate", "elevate", "relevant", "irrelevant", "leverage", "levy"]],
    ["lex", ["lex"], "Greek", "từ ngữ", "word", ["lexical", "lexicon", "dyslexia"]],
    ["liber", ["liber", "liver"], "Latin", "tự do, giải phóng", "free", ["liberty", "liberate", "liberal", "deliberate", "deliver"]],
    ["lig", ["lig"], "Latin", "trói buộc, nghĩa vụ", "bind, tie", ["obligation", "obligatory", "religion", "ally", "alliance", "liable", "rely"]],
    ["limin", ["limin", "limit"], "Latin", "ngưỡng cửa, giới hạn", "threshold, boundary", ["eliminate", "preliminary", "limitation", "unlimited", "subliminal"]],
    ["lin", ["lin", "line"], "Latin", "đường thẳng, dòng", "line, thread", ["linear", "align", "alignment", "streamline", "outline", "deadline"]],
    ["lingu", ["lingu"], "Latin", "ngôn ngữ, cái lưỡi", "tongue, language", ["linguistic", "bilingual", "multilingual", "linguistics"]],
    ["liqu", ["liqu"], "Latin", "lỏng, chảy, thanh khoản", "fluid, liquid", ["liquid", "liquidity", "liquidate"]],
    ["liter", ["liter"], "Latin", "chữ cái, văn chương", "letter", ["literacy", "illiterate", "literature", "literal", "obliterate"]],
    ["loc", ["loc"], "Latin", "vị trí, nơi chốn", "place", ["allocate", "allocation", "relocate", "local", "locality", "dislocate"]],
    ["log", ["log", "logy", "logu"], "Greek", "lời nói, lý lẽ, khoa học về", "word, reason, study", ["psychology", "technology", "ecology", "sociology", "archaeology", "ideology", "dialogue", "analogy", "logical", "apology"]],
    ["long", ["long"], "Latin", "dài, kéo dài", "long", ["prolong", "longevity", "elongate", "belong"]],
    ["loqu", ["loqu", "locut"], "Latin", "nói năng, diễn đạt", "speak, talk", ["eloquent", "colloquial", "soliloquy", "interlocutor", "circumlocution"]],
    ["luc", ["luc", "lum", "lustr"], "Latin", "ánh sáng, soi sáng", "light, shine", ["illustrate", "illuminate", "elucidate", "lucid", "translucent", "luminous"]],
    ["lud", ["lud", "lus"], "Latin", "chơi, ảo giác, ám chỉ", "play, mock", ["illusion", "delusion", "allude", "elude", "elusive", "prelude", "collusion"]],
    ["magn", ["magn", "maj", "max"], "Latin", "to lớn, vĩ đại", "great, large", ["magnify", "magnitude", "magnificent", "majority", "maximize", "maximum"]],
    ["man", ["man", "manu"], "Latin", "bàn tay, thủ công", "hand", ["manufacture", "manual", "manipulate", "manuscript", "manage", "emancipate", "maintain"]],
    ["mand", ["mand", "mend"], "Latin", "ra lệnh, giao phó", "order, entrust", ["mandatory", "mandate", "command", "demand", "recommend", "commend"]],
    ["mar", ["mar", "mer"], "Latin", "biển, đại dương", "sea", ["marine", "maritime", "submarine"]],
    ["mater", ["mater", "matr"], "Latin", "mẹ", "mother", ["maternal", "maternity", "matriarch", "material"]],
    ["matur", ["matur"], "Latin", "chín chắn, trưởng thành", "ripe, mature", ["mature", "maturity", "premature", "immature"]],
    ["mech", ["mech"], "Greek", "máy móc, cơ chế", "machine", ["mechanism", "mechanical", "mechanize", "mechanic"]],
    ["med", ["med", "medi"], "Latin", "ở giữa, trung gian", "middle", ["mediate", "mediator", "immediate", "intermediate", "medium", "media", "mediocre", "medieval"]],
    ["medic", ["medic"], "Latin", "chữa bệnh, y học", "heal, physician", ["medical", "medication", "medicine", "remedy", "biomedical"]],
    ["mem", ["mem", "mnem"], "Latin/Greek", "trí nhớ, ghi nhớ", "mindful, remember", ["memory", "memorize", "memorable", "commemorate", "memoir"]],
    ["ment", ["ment"], "Latin", "tâm trí, tinh thần", "mind", ["mental", "mentality", "dementia", "comment", "mention"]],
    ["merc", ["merc"], "Latin", "thương mại, hàng hóa", "trade, goods", ["commercial", "commerce", "merchant", "merchandise", "mercenary"]],
    ["merg", ["merg", "mers"], "Latin", "nhúng chìm, nổi lên, hợp nhất", "dip, plunge", ["emerge", "emerging", "emergency", "immerse", "immersion", "merge", "submerge"]],
    ["metr", ["meter", "metr", "mens"], "Greek/Latin", "đo lường, kích thước", "measure", ["dimension", "immense", "parameter", "asymmetric", "thermometer", "diameter", "metric", "commensurate"]],
    ["migr", ["migr"], "Latin", "di cư, chuyển chỗ", "move, wander", ["migrate", "migration", "immigrate", "emigrate", "migrant"]],
    ["milit", ["milit"], "Latin", "quân sự, chiến đấu", "soldier", ["military", "militant", "demilitarize"]],
    ["min", ["min"], "Latin", "nhỏ, ít / nhô ra", "small, less / jut", ["minimize", "minimum", "minority", "diminish", "prominent", "imminent", "eminent", "administer"]],
    ["mir", ["mir"], "Latin", "ngạc nhiên, ngắm nhìn", "wonder, look", ["admire", "miracle", "mirage", "mirror"]],
    ["mit", ["mit", "miss"], "Latin", "gửi đi, thả ra, phát thải", "send, let go", ["emission", "emit", "transmit", "submit", "permit", "commit", "omit", "dismiss", "commission", "promise", "compromise", "intermittent"]],
    ["mob", ["mob", "mot", "mov"], "Latin", "di chuyển, động lực", "move", ["mobility", "promote", "motivation", "intrinsic", "emotion", "remote", "automotive", "momentum", "demote", "remove", "commotion"]],
    ["mod", ["mod"], "Latin", "cách thức, điều độ, khuôn mẫu", "manner, measure", ["moderate", "modify", "modification", "modern", "accommodate", "commodity", "modest", "module"]],
    ["mon", ["mon"], "Latin", "nhắc nhở, cảnh báo", "warn, remind", ["monitor", "monument", "admonish", "demonstrate", "premonition"]],
    ["morph", ["morph"], "Greek", "hình thái, biến đổi", "form, shape", ["metamorphosis", "amorphous", "morphology"]],
    ["mort", ["mort"], "Latin", "cái chết, tử vong", "death", ["mortality", "immortal", "mortgage", "mortal"]],
    ["mun", ["mun"], "Latin", "dịch vụ công, cộng đồng, miễn trừ", "service, public, gift", ["community", "communicate", "communication", "municipal", "immune", "immunity", "remuneration"]],
    ["mut", ["mut"], "Latin", "thay đổi, hoán đổi", "change", ["commute", "commuter", "mutual", "mutate", "mutation", "immutable"]],
    ["nat", ["nat", "nasc"], "Latin", "sinh ra, bản chất, quốc gia", "born, birth", ["native", "innate", "nation", "national", "multinational", "nature", "natural", "nascent", "prenatal", "renaissance"]],
    ["nav", ["nav", "naut"], "Latin/Greek", "tàu thuyền, điều hướng", "ship, sailor", ["navigate", "navigation", "naval", "astronaut"]],
    ["neg", ["neg"], "Latin", "phủ nhận, từ chối", "deny", ["negative", "negotiate", "negligible", "neglect", "renegade"]],
    ["neur", ["neur"], "Greek", "dây thần kinh, não bộ", "nerve", ["neuroscience", "neurological", "neuron"]],
    ["noc", ["noc", "nox", "nec"], "Latin", "gây hại, độc hại", "harm", ["innocent", "noxious", "obnoxious", "innocuous"]],
    ["nom", ["nom", "nym"], "Latin/Greek", "tên gọi / quy luật", "name / law", ["anonymous", "synonym", "antonym", "nominate", "phenomenon", "economy", "autonomous", "astronomy"]],
    ["norm", ["norm"], "Latin", "chuẩn mực, quy tắc", "rule, pattern", ["normal", "enormous", "abnormal", "normative"]],
    ["nov", ["nov"], "Latin", "mới mẻ, đổi mới", "new", ["innovate", "innovation", "innovative", "renovate", "novelty", "novice"]],
    ["numer", ["numer"], "Latin", "con số, đếm", "number", ["numerous", "enumerate", "innumerable", "numerical"]],
    ["nunc", ["nunc", "nounc"], "Latin", "thông báo, tuyên bố", "declare, report", ["announce", "pronounce", "denounce", "renounce", "enunciate"]],
    ["nutr", ["nutr", "nurt"], "Latin", "nuôi dưỡng, dinh dưỡng", "nourish", ["nutrition", "nutritional", "malnutrition", "nurture", "nutrient"]],
    ["oper", ["oper"], "Latin", "vận hành, hợp tác", "work, operate", ["cooperate", "cooperation", "operate", "operational"]],
    ["opt", ["opt"], "Latin/Greek", "lựa chọn / mắt, thị giác", "choose / eye, sight", ["option", "optional", "optimism", "optimal", "adopt", "optical"]],
    ["ord", ["ord", "ordin"], "Latin", "thứ tự, sắp xếp", "order, rank", ["coordinate", "subordinate", "extraordinary", "ordinary", "disorder", "ordinance"]],
    ["ori", ["ori", "ort"], "Latin", "mọc lên, khởi nguồn", "rise, begin", ["origin", "original", "orient", "orientation", "disoriented"]],
    ["ortho", ["ortho"], "Greek", "thẳng, chính thống", "straight, correct", ["orthodox", "unorthodox", "orthopedic"]],
    ["pac", ["pac", "peas"], "Latin", "hòa bình, xoa dịu", "peace", ["pacific", "pacify", "appease", "compact"]],
    ["par", ["par"], "Latin", "ngang bằng / chuẩn bị / xuất hiện", "equal / prepare / appear", ["disparity", "compare", "comparable", "separate", "prepare", "apparent", "transparent", "apparatus"]],
    ["part", ["part", "pars", "port"], "Latin", "phần, chia sẻ", "part, share", ["participate", "impartial", "compartment", "department", "proportion", "disproportionate", "counterpart"]],
    ["path", ["path", "pass", "pat"], "Greek/Latin", "cảm xúc, chịu đựng, bệnh lý", "feeling, suffer", ["empathy", "sympathy", "apathy", "compassion", "compatible", "patient", "passive", "pathology"]],
    ["pater", ["pater", "patr"], "Latin/Greek", "cha, quê hương", "father", ["paternal", "patriot", "patriotic", "patron", "patriarch", "expatriate"]],
    ["ped", ["ped", "pod"], "Latin/Greek", "bàn chân / trẻ em (paed)", "foot / child", ["pedestrian", "pedestrianize", "impede", "expedite", "expedition", "pedagogy", "pediatric"]],
    ["pel", ["pel", "puls"], "Latin", "đẩy, thúc đẩy", "drive, push", ["compel", "compelling", "propel", "repel", "expel", "dispel", "impulse", "compulsory"]],
    ["pend", ["pend", "pens"], "Latin", "treo, cân nhắc, chi tiêu", "hang, weigh, pay", ["depend", "independent", "interdependent", "suspend", "expenditure", "compensate", "indispensable", "pension", "propensity"]],
    ["pet", ["pet", "peat"], "Latin", "tìm kiếm, lao tới, cạnh tranh", "seek, strive", ["compete", "competitive", "competent", "impetus", "petition", "appetite", "repeat", "perpetual"]],
    ["phan", ["phan", "phen", "phas"], "Greek", "xuất hiện, tỏa sáng", "show, appear", ["phenomenon", "emphasis", "emphasize", "phase", "fantasy"]],
    ["phil", ["phil"], "Greek", "yêu thích", "love", ["philosophy", "philanthropy", "anglophile"]],
    ["phob", ["phob"], "Greek", "nỗi sợ hãi", "fear", ["phobia", "xenophobia", "claustrophobia"]],
    ["phon", ["phon"], "Greek", "âm thanh, giọng nói", "sound, voice", ["phonetics", "symphony", "telephone", "microphone", "cacophony"]],
    ["phot", ["phot", "phos"], "Greek", "ánh sáng", "light", ["photosynthesis", "photograph", "photon"]],
    ["phys", ["phys"], "Greek", "tự nhiên, thể chất", "nature, body", ["physical", "physician", "physiology", "metaphysics"]],
    ["pict", ["pict"], "Latin", "vẽ, mô tả", "paint, depict", ["depict", "picture", "picturesque", "pictorial"]],
    ["plac", ["plac", "plais"], "Latin", "làm hài lòng, êm dịu", "please, calm", ["complacent", "placate", "placebo", "implacable"]],
    ["plen", ["plen", "plet", "ply"], "Latin", "đầy đủ, lấp đầy", "fill, full", ["deplete", "depletion", "complete", "complement", "supplement", "implement", "plentiful", "accomplish", "supply"]],
    ["plic", ["plic", "ply", "plex", "plo"], "Latin", "gấp lại, đan xen, hàm ý", "fold, tangle", ["complex", "complicate", "imply", "implication", "explicit", "implicit", "apply", "comply", "duplicate", "multiply", "exploit", "deploy", "employ", "replica"]],
    ["pol", ["pol", "polit", "polis"], "Greek", "thành phố, công dân, chính sách", "city, state", ["policy", "politics", "metropolis", "metropolitan", "cosmopolitan", "police"]],
    ["pon", ["pon", "pos", "pound"], "Latin", "đặt, để, bố trí", "place, put", ["exponential", "propose", "proposal", "impose", "expose", "compose", "component", "opponent", "oppose", "dispose", "deposit", "postpone", "purpose", "repository", "juxtapose"]],
    ["pop", ["pop", "publ"], "Latin", "dân chúng, công cộng", "people", ["population", "overpopulation", "popular", "public", "publication", "republic"]],
    ["port", ["port"], "Latin", "mang, chở, cảng", "carry, gate", ["transport", "transportation", "export", "import", "portable", "support", "report", "opportunity", "portfolio", "proportion"]],
    ["pot", ["pot", "poss"], "Latin", "có khả năng, quyền lực", "power, able", ["potential", "potent", "omnipotent", "possible", "impossible", "possess"]],
    ["prec", ["prec", "prais", "pric"], "Latin", "giá trị, đánh giá", "price, value", ["appreciate", "depreciate", "precious", "appraise", "appraisal"]],
    ["prehend", ["prehend", "prehens", "pris"], "Latin", "nắm bắt, thấu hiểu", "grasp, seize", ["comprehensive", "comprehend", "apprehension", "enterprise", "entrepreneur", "comprise", "imprison"]],
    ["press", ["press"], "Latin", "ép, ấn, nén", "press", ["pressure", "depress", "depression", "suppress", "oppress", "express", "impress", "compress"]],
    ["prim", ["prim", "prin"], "Latin", "đầu tiên, hàng đầu", "first", ["primary", "primitive", "prime", "principle", "principal", "prior", "priority"]],
    ["priv", ["priv"], "Latin", "riêng tư, tách biệt", "private, own", ["privacy", "private", "privatize", "deprive", "deprivation", "privilege"]],
    ["prob", ["prob", "prov"], "Latin", "kiểm nghiệm, chứng minh, tốt", "test, prove", ["approve", "disapprove", "improve", "probability", "probe", "reprove"]],
    ["proper", ["proper", "propri"], "Latin", "riêng, thích hợp", "one's own, fitting", ["appropriate", "inappropriate", "property", "proprietary", "expropriate"]],
    ["psych", ["psych"], "Greek", "tâm trí, tâm lý", "mind, soul", ["psychology", "psychological", "psychiatrist", "psychosomatic"]],
    ["punct", ["punct", "pung", "point"], "Latin", "chấm, mũi nhọn, đúng giờ", "prick, point", ["punctual", "punctuation", "acupuncture", "poignant", "appoint", "disappoint"]],
    ["pur", ["pur", "purg"], "Latin", "tinh khiết, làm sạch", "pure, clean", ["purify", "purity", "impurity", "purge"]],
    ["put", ["put"], "Latin", "suy nghĩ, tính toán", "think, reckon", ["reputation", "dispute", "compute", "computer", "deputy", "impute", "putative"]],
    ["quir", ["quer", "quir", "ques", "quis"], "Latin", "hỏi, tìm kiếm, đòi hỏi", "ask, seek", ["acquire", "acquisition", "require", "requirement", "inquire", "inquiry", "exquisite", "prerequisite", "conquer", "questionnaire"]],
    ["radic", ["rad", "radic"], "Latin", "rễ cây, gốc rễ", "root", ["radical", "eradicate", "eradication"]],
    ["rat", ["rat", "reas"], "Latin", "tính toán, lý trí, tỷ lệ", "reason, reckon", ["rational", "irrational", "ratio", "rationale", "rate", "reasonable"]],
    ["rect", ["rect", "reg", "rig"], "Latin", "thẳng, đúng, điều hành", "straight, rule", ["regulate", "regulation", "deregulate", "direct", "correct", "rectify", "regime", "region", "rigid", "erect"]],
    ["rog", ["rog"], "Latin", "hỏi, đòi hỏi", "ask", ["interrogate", "arrogant", "derogatory", "prerogative", "surrogate"]],
    ["rot", ["rot"], "Latin", "xoay tròn, bánh xe", "wheel, turn", ["rotate", "rotation", "rotary"]],
    ["rupt", ["rupt"], "Latin", "vỡ, đứt đoạn, gián đoạn", "break, burst", ["disrupt", "disruption", "corrupt", "corruption", "interrupt", "bankrupt", "erupt", "abrupt"]],
    ["sacr", ["sacr", "sanct", "secr"], "Latin", "thiêng liêng, chế tài", "sacred, holy", ["sanction", "sanctuary", "sacred", "sacrifice", "consecrate"]],
    ["sal", ["sal", "sult", "sail", "sil"], "Latin", "nhảy bật lên, phục hồi", "leap, jump", ["resilience", "resilient", "result", "consult", "consultant", "insult", "assault", "salient"]],
    ["salv", ["salv", "sav"], "Latin", "cứu vớt, an toàn", "save, safe", ["salvage", "salvation", "safeguard"]],
    ["san", ["san"], "Latin", "khỏe mạnh, vệ sinh", "healthy, sound", ["sanitation", "sanitary", "sanity", "insane"]],
    ["sat", ["sat", "satis"], "Latin", "đủ, thỏa mãn", "enough", ["satisfy", "satisfaction", "saturate", "asset", "insatiable"]],
    ["scend", ["scend", "scens"], "Latin", "leo lên, vượt lên", "climb", ["ascend", "descend", "transcend", "condescend"]],
    ["sci", ["sci"], "Latin", "biết, nhận thức, khoa học", "know", ["science", "scientific", "conscious", "subconscious", "conscience", "conscientious", "omniscient"]],
    ["scop", ["scop"], "Greek", "nhìn, quan sát, phạm vi", "look, watch", ["scope", "microscope", "telescope", "horoscope", "kaleidoscope"]],
    ["scrib", ["scrib", "script"], "Latin", "viết, mô tả, quy định", "write", ["describe", "prescribe", "prescription", "subscribe", "subscription", "inscribe", "transcribe", "transcript", "manuscript", "postscript", "conscript"]],
    ["sect", ["sec", "sect", "seg"], "Latin", "cắt, phân khu, lĩnh vực", "cut, divide", ["sector", "section", "segment", "intersect", "intersection", "dissect", "insect"]],
    ["sed", ["sed", "sid", "sess"], "Latin", "ngồi, định cư, trợ cấp", "sit, settle", ["sedentary", "subsidize", "subsidy", "reside", "resident", "preside", "president", "subside", "assess", "assessment", "obsess", "session", "supersede"]],
    ["sem", ["sem", "sim", "simul"], "Latin", "giống nhau, cùng lúc", "like, together", ["similar", "assimilate", "assimilation", "resemblance", "simulate", "simultaneous", "assemble", "ensemble"]],
    ["sen", ["sen"], "Latin", "già, cao niên", "old", ["senior", "seniority", "senate", "senator", "senile"]],
    ["sens", ["sent", "sens"], "Latin", "cảm giác, suy nghĩ, đồng thuận", "feel, think", ["consensus", "sensitive", "sensible", "sensation", "sentiment", "consent", "dissent", "resent", "nonsense", "sensory"]],
    ["sequ", ["sequ", "secut", "sue"], "Latin", "đi theo, kế tiếp", "follow", ["consequence", "consequent", "subsequent", "sequence", "consecutive", "execute", "executive", "prosecute", "persecute", "pursue", "pursuit", "ensue"]],
    ["serv", ["serv"], "Latin", "giữ gìn, bảo tồn, phục vụ", "keep, save, serve", ["preserve", "preservation", "conserve", "conservation", "observe", "reserve", "deserve", "service", "servitude", "subservient"]],
    ["sign", ["sign"], "Latin", "dấu hiệu, ý nghĩa, ký tên", "mark, sign", ["significant", "significance", "design", "designate", "assign", "resign", "signature", "insignificant"]],
    ["soc", ["soc"], "Latin", "bạn đồng hành, xã hội", "companion, ally", ["society", "social", "associate", "association", "sociology", "antisocial", "dissociate"]],
    ["sol", ["sol"], "Latin", "một mình / mặt trời / vững chắc", "alone / sun / solid", ["solitary", "solitude", "isolate", "isolation", "solar", "solidarity", "consolidate"]],
    ["solv", ["solv", "solut"], "Latin", "nới lỏng, giải quyết, hòa tan", "loosen, free", ["solve", "solution", "resolve", "resolution", "dissolve", "absolute", "solvent", "insolvent"]],
    ["somn", ["somn"], "Latin", "giấc ngủ", "sleep", ["insomnia", "somnolent"]],
    ["son", ["son"], "Latin", "âm thanh", "sound", ["resonate", "consonant", "dissonance", "ultrasonic", "unison"]],
    ["soph", ["soph"], "Greek", "khôn ngoan, tinh vi", "wise", ["sophisticated", "philosophy", "philosopher"]],
    ["spec", ["spect", "spic", "spec"], "Latin", "nhìn, quan sát, khía cạnh", "look, see", ["perspective", "aspect", "prospect", "respect", "inspect", "expect", "suspect", "spectator", "speculate", "conspicuous", "despise", "retrospect", "introspection"]],
    ["spher", ["spher"], "Greek", "hình cầu, khí quyển, lĩnh vực", "ball, sphere", ["atmosphere", "hemisphere", "biosphere", "stratosphere"]],
    ["spir", ["spir"], "Latin", "thở, truyền cảm hứng, khát vọng", "breathe", ["inspire", "inspiration", "aspire", "aspiration", "conspire", "expire", "perspire", "respiratory", "spirit"]],
    ["spond", ["spond", "spons"], "Latin", "hứa hẹn, đáp lại, chịu trách nhiệm", "pledge, answer", ["respond", "response", "responsible", "responsibility", "correspond", "sponsor", "spontaneous"]],
    ["sta", ["sta", "stat", "sist", "stit", "stant"], "Latin", "đứng vững, thiết lập, tồn tại", "stand, set up", ["stable", "stability", "establish", "institution", "constitute", "substitute", "consistent", "persist", "resist", "assist", "insist", "substantial", "circumstance", "constant", "obstacle", "status", "statistics", "stagnant"]],
    ["stinct", ["stingu", "stinct"], "Latin", "đâm dấu, phân biệt, dập tắt", "prick, quench", ["instinct", "distinct", "distinguish", "extinct", "extinction", "extinguish"]],
    ["strict", ["strict", "string", "strain"], "Latin", "siết chặt, ràng buộc, hạn chế", "draw tight, bind", ["restrict", "restriction", "strict", "stringent", "constrain", "constraint", "restrain", "district", "strain"]],
    ["struct", ["struct", "stru"], "Latin", "xây dựng, kiến trúc", "build", ["infrastructure", "structure", "construct", "constructive", "destruct", "destructive", "obstruct", "instruct", "instrument", "reconstruct"]],
    ["suad", ["suad", "suas"], "Latin", "thuyết phục, khuyên nhủ", "advise, urge", ["persuade", "persuasive", "dissuade"]],
    ["sum", ["sum", "sumpt"], "Latin", "lấy, tiêu thụ, giả định", "take, buy", ["consume", "consumer", "consumption", "assume", "assumption", "presume", "resume"]],
    ["surg", ["surg", "surrect"], "Latin", "dâng trào, trỗi dậy", "rise", ["surge", "resurgence", "insurgent", "resurrect"]],
    ["tact", ["tact", "tang", "tag", "tig", "ting"], "Latin", "chạm, tiếp xúc", "touch", ["contact", "intact", "tangible", "intangible", "contagious", "contingent", "tactile", "tactics"]],
    ["techn", ["techn"], "Greek", "kỹ thuật, nghệ thuật chế tác", "art, skill, craft", ["technology", "technological", "technique", "technical", "biotechnology"]],
    ["tect", ["tect", "teg"], "Latin", "che chở, bảo vệ, phát hiện", "cover", ["protect", "protection", "detect", "detective", "architect", "architecture"]],
    ["tempor", ["tempor"], "Latin", "thời gian, đương đại", "time", ["contemporary", "temporary", "extemporaneous"]],
    ["ten", ["ten", "tain", "tin", "tent"], "Latin", "nắm giữ, duy trì, chứa đựng", "hold, keep", ["sustain", "sustainable", "sustainability", "maintain", "retain", "obtain", "contain", "entertain", "detain", "abstain", "tenure", "content", "continent", "pertinent", "tenacious"]],
    ["tend", ["tend", "tens", "tent"], "Latin", "kéo căng, hướng tới, mở rộng", "stretch, strive", ["extend", "extensive", "intensive", "tension", "tendency", "intend", "intention", "attend", "contend", "pretend", "distend"]],
    ["term", ["term", "termin"], "Latin", "ranh giới, kết thúc, thuật ngữ", "boundary, end", ["determine", "determination", "terminate", "terminal", "exterminate", "terminology", "long-term"]],
    ["terr", ["terr"], "Latin", "đất, lãnh thổ", "earth, land", ["territory", "territorial", "terrain", "terrestrial", "Mediterranean", "subterranean"]],
    ["test", ["test"], "Latin", "chứng nhân, kiểm chứng", "witness", ["testify", "testimony", "protest", "contest", "attest", "detest"]],
    ["text", ["text"], "Latin", "dệt, văn bản, bối cảnh", "weave", ["context", "contextual", "textile", "texture", "pretext"]],
    ["therm", ["therm"], "Greek", "nhiệt độ", "heat", ["geothermal", "thermometer", "hypothermia", "thermal"]],
    ["tol", ["tol", "toler"], "Latin", "chịu đựng, khoan dung", "bear, lift", ["tolerate", "tolerance", "intolerant", "tolerable"]],
    ["top", ["top"], "Greek", "nơi chốn, chủ đề", "place", ["topic", "topical", "utopia", "dystopia", "topography"]],
    ["tort", ["tort", "torqu"], "Latin", "xoắn, bóp méo", "twist", ["distort", "distortion", "extort", "retort", "torture", "contort"]],
    ["tox", ["tox"], "Greek", "chất độc", "poison", ["toxic", "toxicity", "intoxicate", "detox"]],
    ["tract", ["tract"], "Latin", "kéo, lôi cuốn, rút ra", "drag, pull, draw", ["attract", "attractive", "distract", "extract", "contract", "abstract", "subtract", "retract", "protracted", "tractor", "traction"]],
    ["trib", ["trib"], "Latin", "ban phát, quy cho, đóng góp", "give, assign, pay", ["contribute", "contribution", "distribute", "distribution", "attribute", "tribute", "retribution"]],
    ["trud", ["trud", "trus"], "Latin", "đẩy vào, xâm nhập", "thrust, push", ["intrude", "intrusive", "protrude", "extrude", "obtrusive"]],
    ["turb", ["turb"], "Latin", "khuấy động, hỗn loạn", "disturb, whirl", ["disturb", "turbulent", "turbulence", "perturb", "turbine"]],
    ["tut", ["tut", "tui"], "Latin", "trông nom, hướng dẫn, trực giác", "watch, guard", ["tutor", "tuition", "intuition", "intuitive", "tutorial"]],
    ["ultim", ["ultim"], "Latin", "cuối cùng, tối hậu", "last, farthest", ["ultimate", "ultimately", "ultimatum"]],
    ["und", ["und"], "Latin", "làn sóng, tràn ngập", "wave, flow", ["redundant", "redundancy", "abundant", "abundance", "inundate", "undulate"]],
    ["urb", ["urb"], "Latin", "đô thị, thành phố", "city", ["urban", "urbanisation", "urbanization", "suburb", "suburban", "urbane"]],
    ["us", ["us", "ut"], "Latin", "sử dụng, tận dụng", "use", ["utilize", "utility", "abuse", "misuse", "usage", "utensil"]],
    ["vac", ["vac", "van", "void"], "Latin", "trống rỗng, bỏ trống", "empty", ["vacant", "vacancy", "evacuate", "vacuum", "vacation", "vanish", "devoid", "avoid"]],
    ["vad", ["vad", "vas"], "Latin", "bước vào, xâm chiếm, né tránh", "go, walk", ["invade", "invasion", "evade", "evasion", "pervade", "pervasive"]],
    ["val", ["val", "vail"], "Latin", "giá trị, mạnh mẽ, có hiệu lực", "worth, strong", ["evaluate", "evaluation", "value", "valuable", "valid", "validate", "prevail", "prevalent", "equivalent", "ambivalent", "avail", "available"]],
    ["var", ["var", "vari"], "Latin", "khác nhau, đa dạng", "different, change", ["various", "variety", "variable", "variation", "invariable", "vary"]],
    ["veh", ["veh", "vect"], "Latin", "chuyên chở, phương tiện", "carry", ["vehicle", "convey", "convection", "invective"]],
    ["vel", ["vel", "velop"], "Latin/French", "che phủ, bao bọc, phát triển", "wrap, cover", ["develop", "development", "underdeveloped", "envelop", "reveal", "revelation"]],
    ["ven", ["ven", "vent"], "Latin", "đến, tụ họp, phát minh", "come", ["intervene", "intervention", "prevent", "preventive", "convention", "conventional", "convenient", "invent", "revenue", "avenue", "event", "eventually", "venture", "circumvent", "souvenir"]],
    ["ver", ["ver", "veri"], "Latin", "sự thật, xác minh", "true", ["verify", "verification", "verdict", "very", "veracity", "aver"]],
    ["verb", ["verb"], "Latin", "lời nói, từ ngữ", "word", ["verbal", "nonverbal", "verbose", "proverb", "verbatim"]],
    ["vert", ["vert", "vers"], "Latin", "quay, chuyển hướng, đảo ngược", "turn", ["diverse", "diversity", "biodiversity", "adverse", "adversity", "reverse", "convert", "controversial", "controversy", "divert", "introvert", "extrovert", "universal", "versatile", "vertical", "version", "avert", "invert", "subvert"]],
    ["vest", ["vest"], "Latin", "trang phục, đầu tư, trao quyền", "garment, clothe", ["invest", "investment", "investor", "divest", "investigate", "investigation", "vested"]],
    ["via", ["via", "voy"], "Latin", "con đường, hành trình", "way, road", ["viable", "viability", "deviate", "obvious", "previous", "trivial", "convey", "voyage", "via"]],
    ["vic", ["vic", "vinc", "vict"], "Latin", "chinh phục, thuyết phục", "conquer, overcome", ["convince", "convincing", "conviction", "victory", "victim", "evict", "invincible", "province"]],
    ["vid", ["vid", "vis"], "Latin", "nhìn thấy, giám sát", "see", ["evidence", "evident", "provide", "provision", "supervise", "supervision", "vision", "visual", "revise", "revision", "advise", "visible", "invisible", "envisage", "improvise", "interview", "review"]],
    ["viv", ["viv", "vit"], "Latin", "sống, sức sống, thiết yếu", "live, life", ["survive", "survival", "vital", "vitality", "revive", "vivid", "viable", "vitamin", "convivial"]],
    ["voc", ["voc", "vok"], "Latin", "gọi, tiếng nói, ủng hộ", "call, voice", ["advocate", "provoke", "provocative", "evoke", "invoke", "revoke", "vocational", "vocabulary", "vocal", "equivocal"]],
    ["vol", ["vol", "volunt"], "Latin", "ý chí, tự nguyện", "wish, will", ["voluntary", "volunteer", "benevolent", "malevolent", "involuntary"]],
    ["volv", ["volv", "volut"], "Latin", "cuộn, xoay chuyển, tiến hóa", "roll, turn", ["evolve", "evolution", "involve", "involvement", "revolve", "revolution", "revolutionary", "resolve", "volume", "convoluted"]],
    ["vor", ["vor"], "Latin", "ăn, nuốt", "eat, devour", ["carnivore", "herbivore", "omnivore", "voracious", "devour"]],
    ["vulner", ["vulner"], "Latin", "vết thương, dễ tổn thương", "wound", ["vulnerable", "vulnerability", "invulnerable"]]
  ];

  // [suffix, posVi, meaningVi]
  const SUFFIX_ROWS = [
    ["-ation", "(n)", "danh từ chỉ quá trình / kết quả"],
    ["-ition", "(n)", "danh từ chỉ trạng thái / hành động"],
    ["-tion", "(n)", "danh từ chỉ hành động / khái niệm"],
    ["-sion", "(n)", "danh từ chỉ hành động / trạng thái"],
    ["-ion", "(n)", "danh từ chỉ hành động / kết quả"],
    ["-ment", "(n)", "danh từ chỉ kết quả / phương tiện"],
    ["-ness", "(n)", "danh từ chỉ tính chất / trạng thái"],
    ["-ity", "(n)", "danh từ trừu tượng chỉ phẩm chất"],
    ["-ty", "(n)", "danh từ chỉ trạng thái / phẩm chất"],
    ["-ance", "(n)", "danh từ chỉ trạng thái / hành động"],
    ["-ence", "(n)", "danh từ chỉ trạng thái / chất lượng"],
    ["-ancy", "(n)", "danh từ chỉ tình trạng"],
    ["-ency", "(n)", "danh từ chỉ tính chất / trạng thái"],
    ["-ism", "(n)", "học thuyết, chủ nghĩa, hiện tượng"],
    ["-ist", "(n)", "người theo / chuyên gia lĩnh vực"],
    ["-er", "(n)", "người / vật thực hiện hành động"],
    ["-or", "(n)", "người / tác nhân thực hiện"],
    ["-ee", "(n)", "người tiếp nhận hành động"],
    ["-ant", "(n/adj)", "người thực hiện / mang tính chất"],
    ["-ent", "(n/adj)", "tác nhân / mang tính chất"],
    ["-ship", "(n)", "mối quan hệ, cương vị, kỹ năng"],
    ["-hood", "(n)", "giai đoạn, tình trạng, cộng đồng"],
    ["-dom", "(n)", "lĩnh vực, trạng thái, quyền lực"],
    ["-ure", "(n)", "quá trình, cấu trúc, kết quả"],
    ["-age", "(n)", "tập hợp, trạng thái, chi phí"],
    ["-ery", "(n)", "nơi chốn, hành vi, ngành nghề"],
    ["-ory", "(n/adj)", "nơi chốn / mang tính chất"],
    ["-ary", "(n/adj)", "liên quan tới / người / nơi"],
    ["-logy", "(n)", "ngành khoa học, học thuyết"],
    ["-graphy", "(n)", "nghệ thuật ghi chép / mô tả"],
    ["-cracy", "(n)", "hệ thống cai trị, bộ máy"],
    ["-phobia", "(n)", "chứng sợ hãi"],
    ["-able", "(adj)", "có thể, đáng để"],
    ["-ible", "(adj)", "có thể được"],
    ["-al", "(adj)", "thuộc về, mang tính"],
    ["-ial", "(adj)", "thuộc về, có bản chất"],
    ["-ical", "(adj)", "thuộc về lĩnh vực / tính chất"],
    ["-ic", "(adj)", "thuộc về, có đặc trưng"],
    ["-ive", "(adj)", "có xu hướng, mang tính"],
    ["-ative", "(adj)", "có tính chất / khả năng"],
    ["-ous", "(adj)", "đầy, mang nhiều tính chất"],
    ["-ious", "(adj)", "đầy, mang tính"],
    ["-eous", "(adj)", "có bản chất giống"],
    ["-ful", "(adj)", "đầy, giàu tính chất"],
    ["-less", "(adj)", "không có, thiếu"],
    ["-ish", "(adj)", "hơi, có vẻ giống"],
    ["-ward", "(adj/adv)", "hướng về phía"],
    ["-wise", "(adv)", "theo cách / xét về mặt"],
    ["-ize", "(v)", "động từ: làm cho trở nên / hóa"],
    ["-ise", "(v)", "động từ (Anh-Anh): làm cho trở nên"],
    ["-ify", "(v)", "động từ: biến thành, làm cho"],
    ["-ate", "(v/adj)", "động từ hành động / tính từ trạng thái"],
    ["-en", "(v/adj)", "làm cho trở nên / làm bằng"],
    ["-ly", "(adv)", "trạng từ chỉ cách thức / mức độ"],
    ["-ing", "(v/adj/n)", "đang diễn ra / tính từ chủ động"],
    ["-ed", "(v/adj)", "đã hoàn tất / tính từ bị động"]
  ];

  // Hand-curated high-yield IELTS & TOEIC words so flagship cards are 100% accurate.
  // Format: word -> { parts: [[piece, vi, role], ...], logic: "Vietnamese synthesis", cognates: [...] }
  const CURATED = {
    "exponential": { parts: [["ex-", "ra ngoài", "prefix"], ["pon", "đặt (Latin ponere)", "root"], ["-ential", "thuộc tính chất (adj)", "suffix"]], logic: "Đặt mũ vọt ra ngoài → tăng trưởng theo cấp số nhân cực nhanh.", cognates: ["exponent", "exponentially", "component", "propose", "opponent"] },
    "exponentially": { parts: [["ex-", "ra ngoài", "prefix"], ["pon", "đặt (ponere)", "root"], ["-ential", "tính từ", "suffix"], ["-ly", "trạng từ", "suffix"]], logic: "Theo tốc độ lũy thừa, tăng vọt ngày càng nhanh.", cognates: ["exponential", "component", "propose"] },
    "infrastructure": { parts: [["infra-", "bên dưới, nền móng", "prefix"], ["struct", "xây dựng (Latin struere)", "root"], ["-ure", "hệ thống, kết quả (n)", "suffix"]], logic: "Hệ thống được xây dựng bên dưới làm nền tảng → cơ sở hạ tầng.", cognates: ["structure", "construct", "destructive", "obstruct", "reconstruct"] },
    "biodegradable": { parts: [["bio-", "sự sống, vi sinh", "prefix"], ["de-", "xuống, phân rã", "prefix"], ["grad", "bước, cấp độ", "root"], ["-able", "có thể (adj)", "suffix"]], logic: "Có thể bị vi sinh vật phân hủy dần xuống cấp cơ bản → tự phân hủy sinh học.", cognates: ["degrade", "biodiversity", "gradual", "progress"] },
    "counterproductive": { parts: [["counter-", "ngược lại, chống lại", "prefix"], ["pro-", "về phía trước", "prefix"], ["duct", "dẫn dắt, tạo ra", "root"], ["-ive", "mang tính (adj)", "suffix"]], logic: "Dẫn kết quả đi ngược lại mục tiêu sản xuất → phản tác dụng.", cognates: ["productive", "productivity", "conduct", "deduce", "counteract"] },
    "unprecedented": { parts: [["un-", "không, chưa từng", "prefix"], ["pre-", "trước đó", "prefix"], ["ced", "đi trước (Latin cedere)", "root"], ["-ent/-ed", "tính từ", "suffix"]], logic: "Chưa từng có điều gì đi trước làm tiền lệ → chưa từng có tiền lệ.", cognates: ["precedent", "predecessor", "proceed", "exceed", "concession"] },
    "sustainability": { parts: [["sus-", "từ bên dưới (sub-)", "prefix"], ["tain", "nắm giữ, chống đỡ (tenere)", "root"], ["-able", "có thể", "suffix"], ["-ity", "danh từ trừu tượng", "suffix"]], logic: "Khả năng nâng đỡ và duy trì lâu dài từ nền tảng → tính bền vững.", cognates: ["sustain", "sustainable", "maintain", "retain", "obtain"] },
    "sustainable": { parts: [["sus-", "từ bên dưới (sub-)", "prefix"], ["tain", "giữ vững (tenere)", "root"], ["-able", "có thể (adj)", "suffix"]], logic: "Có thể duy trì ổn định lâu dài mà không làm cạn kiệt nguồn lực → bền vững.", cognates: ["sustainability", "sustain", "maintain", "retain"] },
    "psychology": { parts: [["psych-", "tâm trí, linh hồn (Greek psykhe)", "root"], ["-logy", "khoa học nghiên cứu (n)", "suffix"]], logic: "Ngành khoa học nghiên cứu tâm trí và hành vi con người → tâm lý học.", cognates: ["psychological", "psychologist", "psychiatrist"] },
    "psychological": { parts: [["psych-", "tâm trí (psykhe)", "root"], ["-log", "nghiên cứu", "root"], ["-ical", "thuộc về (adj)", "suffix"]], logic: "Thuộc về tâm lý, tinh thần.", cognates: ["psychology", "psychologist", "sociological"] },
    "redundancy": { parts: [["re-", "lại, tràn ngược", "prefix"], ["und", "làn sóng (Latin unda)", "root"], ["-ancy", "tình trạng (n)", "suffix"]], logic: "Tràn sóng ra ngoài mức cần thiết → sự dư thừa / sa thải do thừa nhân sự.", cognates: ["redundant", "abundant", "inundate"] },
    "redundant": { parts: [["re-", "lại, thừa ra", "prefix"], ["und", "làn sóng (unda)", "root"], ["-ant", "tính từ", "suffix"]], logic: "Dư thừa vượt quá nhu cầu thực tế (công việc hoặc câu chữ).", cognates: ["redundancy", "abundant", "inundate"] },
    "accommodate": { parts: [["ac-", "hướng tới (ad-)", "prefix"], ["com-", "cùng, trọn vẹn", "prefix"], ["mod", "khuôn mẫu, mức độ (modus)", "root"], ["-ate", "động từ", "suffix"]], logic: "Điều chỉnh khuôn khổ cho khớp với nhu cầu → đáp ứng nhu cầu, thu xếp chỗ ở.", cognates: ["accommodation", "moderate", "modify", "commodity"] },
    "bureaucracy": { parts: [["bureau", "bàn làm việc / cơ quan (French)", "root"], ["-cracy", "quyền lực cai trị (Greek kratos)", "suffix"]], logic: "Bộ máy cai trị qua bàn giấy hành chính → chế độ quan liêu / thủ tục rườm rà.", cognates: ["bureaucratic", "democracy", "meritocracy", "autocratic"] },
    "legislation": { parts: [["legis", "luật pháp (Latin lex/legis)", "root"], ["lat", "đưa ra, ban hành (ferre/latus)", "root"], ["-ion", "danh từ quá trình", "suffix"]], logic: "Hành động đưa luật ra ban hành → hệ thống pháp luật / đạo luật.", cognates: ["legislate", "legislative", "legitimate", "privilege"] },
    "subsidize": { parts: [["sub-", "bên dưới, nâng đỡ", "prefix"], ["sid", "ngồi giữ (Latin sedere)", "root"], ["-ize", "động từ hóa", "suffix"]], logic: "Đứng phía dưới hỗ trợ tài chính → trợ cấp (của chính phủ).", cognates: ["subsidy", "reside", "president", "sedentary"] },
    "subsidy": { parts: [["sub-", "bên dưới, hỗ trợ", "prefix"], ["sid", "ngồi, hậu thuẫn (sedere)", "root"], ["-y", "danh từ", "suffix"]], logic: "Khoản tiền hỗ trợ từ phía sau → tiền trợ cấp.", cognates: ["subsidize", "reside", "subside"] },
    "remuneration": { parts: [["re-", "đáp trả lại", "prefix"], ["muner", "món quà, dịch vụ (Latin munus)", "root"], ["-ation", "danh từ", "suffix"]], logic: "Khoản đền đáp cho công sức phục vụ → tiền thù lao, chế độ đãi ngộ.", cognates: ["community", "municipal", "immune", "communicate"] },
    "pedestrianize": { parts: [["ped", "bàn chân (Latin pes/pedis)", "root"], ["-estrian", "người đi bộ", "suffix"], ["-ize", "chuyển hóa thành (v)", "suffix"]], logic: "Biến tuyến phố thành khu dành riêng cho người đi bộ.", cognates: ["pedestrian", "expedite", "impede", "expedition"] },
    "assimilation": { parts: [["as-", "tiến tới (ad-)", "prefix"], ["simil", "giống nhau (Latin similis)", "root"], ["-ation", "quá trình (n)", "suffix"]], logic: "Quá trình trở nên giống với cộng đồng xung quanh → sự đồng hóa / hòa nhập văn hóa.", cognates: ["assimilate", "similar", "simultaneous", "resemblance"] },
    "resilience": { parts: [["re-", "trở lại", "prefix"], ["sil", "bật nhảy (Latin salire)", "root"], ["-ence", "khả năng, trạng thái (n)", "suffix"]], logic: "Khả năng bật nảy trở lại sau va đập → sức bền tinh thần, khả năng phục hồi.", cognates: ["resilient", "result", "salient", "assault"] },
    "mitigate": { parts: [["mit", "dịu nhẹ, mềm (Latin mitis)", "root"], ["ig", "làm cho (agere)", "root"], ["-ate", "động từ", "suffix"]], logic: "Làm dịu nhẹ bớt tác hại → giảm nhẹ (hậu quả, rủi ro).", cognates: ["mitigation", "alleviate", "ameliorate"] },
    "exacerbate": { parts: [["ex-", "làm tăng mạnh ra ngoài", "prefix"], ["acerb", "cay đắng, gay gắt (Latin acerbus)", "root"], ["-ate", "động từ", "suffix"]], logic: "Làm cho tình trạng vốn đã gay gắt trở nên tồi tệ hơn → làm trầm trọng thêm.", cognates: ["exacerbation", "acerbity"] },
    "trajectory": { parts: [["tra-", "xuyên qua (trans-)", "prefix"], ["ject", "ném, phóng (Latin jacere)", "root"], ["-ory", "đường đi, quỹ đạo (n)", "suffix"]], logic: "Đường phóng xuyên qua không gian → quỹ đạo, xu hướng diễn biến.", cognates: ["project", "reject", "objective", "inject"] },
    "discrepancy": { parts: [["dis-", "tách lệch nhau", "prefix"], ["crep", "vang tiếng (Latin crepare)", "root"], ["-ancy", "tình trạng (n)", "suffix"]], logic: "Hai nguồn dữ liệu không đồng thanh, lệch nhau → sự chênh lệch, bất nhất.", cognates: ["disparity", "divergence"] },
    "equilibrium": { parts: [["equi-", "ngang bằng", "prefix"], ["libr", "cái cân (Latin libra)", "root"], ["-ium", "trạng thái (n)", "suffix"]], logic: "Hai bên cán cân ngang bằng nhau → trạng thái cân bằng.", cognates: ["equal", "equivalent", "equitable", "deliberate"] },
    "research": { parts: [["re-", "lặp đi lặp lại, đào sâu", "prefix"], ["search", "tìm kiếm (Latin circare)", "root"]], logic: "Tìm kiếm kỹ lưỡng, đào sâu nhiều lần theo hệ thống → nghiên cứu.", cognates: ["researcher", "search", "searchable"] },
    "dismissal": { parts: [["dis-", "tách ra, gạt bỏ", "prefix"], ["miss", "gửi đi, cho đi (Latin mittere)", "root"], ["-al", "danh từ quá trình (n)", "suffix"]], logic: "Cho rời đi hoặc gạt bỏ khỏi vị trí → sự sa thải, sự bác bỏ.", cognates: ["dismiss", "mission", "emit", "transmit", "submit"] },
    "biodiversity": { parts: [["bio-", "sự sống, sinh vật", "prefix"], ["di-", "tách ra nhiều hướng", "prefix"], ["vers", "quay, biến hóa (vertere)", "root"], ["-ity", "danh từ", "suffix"]], logic: "Sự đa dạng phong phú của các dạng sống → đa dạng sinh học.", cognates: ["diverse", "diversity", "biodegradable", "reverse"] },
    "deforestation": { parts: [["de-", "xóa bỏ, làm mất đi", "prefix"], ["forest", "rừng", "root"], ["-ation", "quá trình (n)", "suffix"]], logic: "Quá trình xóa bỏ diện tích rừng → nạn phá rừng.", cognates: ["reforestation", "afforestation", "forestry"] },
    "globalisation": { parts: [["glob", "quả địa cầu (Latin globus)", "root"], ["-al", "thuộc về", "suffix"], ["-isation", "quá trình hóa (n)", "suffix"]], logic: "Quá trình kết nối kinh tế–văn hóa trên phạm vi toàn cầu → toàn cầu hóa.", cognates: ["global", "globalization", "globe"] },
    "globalization": { parts: [["glob", "quả địa cầu (Latin globus)", "root"], ["-al", "thuộc về", "suffix"], ["-ization", "quá trình hóa (n)", "suffix"]], logic: "Quá trình kết nối kinh tế–văn hóa trên phạm vi toàn cầu → toàn cầu hóa.", cognates: ["global", "globalisation", "globe"] },
    "urbanisation": { parts: [["urb", "thành phố (Latin urbs)", "root"], ["-an", "thuộc về", "suffix"], ["-isation", "quá trình hóa (n)", "suffix"]], logic: "Quá trình chuyển dịch dân cư và hạ tầng sang đô thị → đô thị hóa.", cognates: ["urban", "suburb", "suburban", "urbanization"] },
    "urbanization": { parts: [["urb", "thành phố (Latin urbs)", "root"], ["-an", "thuộc về", "suffix"], ["-ization", "quá trình hóa (n)", "suffix"]], logic: "Quá trình chuyển dịch dân cư và hạ tầng sang đô thị → đô thị hóa.", cognates: ["urban", "suburb", "suburban", "urbanisation"] },
    "adolescence": { parts: [["ad-", "hướng tới", "prefix"], ["olesc", "lớn lên, nuôi dưỡng (Latin alescere)", "root"], ["-ence", "giai đoạn (n)", "suffix"]], logic: "Giai đoạn đang lớn lên thành người trưởng thành → tuổi vị thành niên.", cognates: ["adolescent", "adult", "adulthood"] },
    "congestion": { parts: [["con-", "dồn lại cùng nhau", "prefix"], ["gest", "mang, chất đống (Latin gerere)", "root"], ["-ion", "trạng thái (n)", "suffix"]], logic: "Chất dồn quá nhiều vào một chỗ → sự tắc nghẽn (giao thông).", cognates: ["congested", "digest", "suggest", "gesture"] },
    "commute": { parts: [["com-", "trao đổi, cùng nhau", "prefix"], ["mut", "thay đổi (Latin mutare)", "root"]], logic: "Đi lại đổi chỗ đều đặn mỗi ngày giữa nhà và nơi làm việc → đi làm hằng ngày.", cognates: ["commuter", "mutual", "mutation", "immutable"] },
    "cohesion": { parts: [["co-", "cùng nhau", "prefix"], ["hes", "dính chặt (Latin haerere)", "root"], ["-ion", "sự gắn kết (n)", "suffix"]], logic: "Sự gắn dính bền chặt giữa các thành phần → sự gắn kết xã hội / mạch lạc văn bản.", cognates: ["cohesive", "coherent", "adhere", "inherent"] },
    "indigenous": { parts: [["indi-", "bên trong (endo-)", "prefix"], ["gen", "sinh ra (Latin gignere)", "root"], ["-ous", "thuộc tính chất (adj)", "suffix"]], logic: "Sinh ra ngay tại vùng đất đó từ thuở ban đầu → bản địa, nguyên bản.", cognates: ["generation", "genetic", "homogeneous", "genuine"] },
    "inequality": { parts: [["in-", "không", "prefix"], ["equ", "bằng nhau (Latin aequus)", "root"], ["-al/-ity", "tình trạng (n)", "suffix"]], logic: "Tình trạng không đồng đều về quyền lợi/thu nhập → sự bất bình đẳng.", cognates: ["equality", "equity", "equitable", "equivalent"] },
    "controversial": { parts: [["contro-", "ngược chiều nhau", "prefix"], ["vers", "quay hướng (Latin vertere)", "root"], ["-ial", "tính từ", "suffix"]], logic: "Gây ra các quan điểm quay ngược chiều nhau → gây tranh cãi.", cognates: ["controversy", "reverse", "adverse", "diverse"] },
    "comprehensive": { parts: [["com-", "trọn vẹn, gom hết", "prefix"], ["prehens", "nắm bắt (Latin prehendere)", "root"], ["-ive", "mang tính (adj)", "suffix"]], logic: "Nắm bắt bao quát trọn vẹn mọi khía cạnh → toàn diện, bao quát.", cognates: ["comprehend", "comprehension", "apprehension", "enterprise"] },
    "contemporary": { parts: [["con-", "cùng nhau", "prefix"], ["tempor", "thời gian (Latin tempus)", "root"], ["-ary", "thuộc về (adj)", "suffix"]], logic: "Cùng thuộc về một thời đại → đương đại, hiện đại.", cognates: ["temporary", "extemporaneous"] },
    "deteriorate": { parts: [["deterior", "tệ hơn, thấp hơn (Latin)", "root"], ["-ate", "động từ", "suffix"]], logic: "Trở nên kém hơn theo thời gian → suy thoái, xấu đi.", cognates: ["deterioration", "degrade", "decline"] },
    "indispensable": { parts: [["in-", "không thể", "prefix"], ["dis-", "tách bỏ ra", "prefix"], ["pens", "cân đo, phân phát (pendere)", "root"], ["-able", "có thể (adj)", "suffix"]], logic: "Không thể lược bỏ hay thiếu vắng → thiết yếu, không thể thiếu.", cognates: ["dispense", "compensate", "expenditure", "depend"] },
    "entrepreneur": { parts: [["entre-", "giữa, nhận vào (inter-)", "prefix"], ["pren", "nắm lấy (Latin prehendere)", "root"], ["-eur", "người thực hiện (n)", "suffix"]], logic: "Người chủ động nắm bắt cơ hội và gánh rủi ro kinh doanh → doanh nhân khởi nghiệp.", cognates: ["enterprise", "comprehend", "comprehensive"] },
    "collaboration": { parts: [["col-", "cùng nhau (con-)", "prefix"], ["labor", "lao động, làm việc", "root"], ["-ation", "quá trình (n)", "suffix"]], logic: "Cùng chung sức làm việc hướng tới mục tiêu chung → sự hợp tác.", cognates: ["collaborate", "collaborative", "elaborate", "laboratory"] },
    "accountability": { parts: [["ac-", "hướng tới", "prefix"], ["count", "tính toán, giải trình (computare)", "root"], ["-able/-ity", "trách nhiệm (n)", "suffix"]], logic: "Nghĩa vụ phải giải trình minh bạch về quyết định → trách nhiệm giải trình.", cognates: ["accountable", "account", "compute"] },
    "transparency": { parts: [["trans-", "xuyên qua", "prefix"], ["par", "hiện rõ (Latin parere)", "root"], ["-ency", "tính chất (n)", "suffix"]], logic: "Nhìn xuyên qua thấy rõ mọi thứ → tính minh bạch.", cognates: ["transparent", "apparent", "appear"] },
    "perspective": { parts: [["per-", "xuyên qua", "prefix"], ["spect", "nhìn (Latin specere)", "root"], ["-ive", "góc nhìn (n/adj)", "suffix"]], logic: "Cách nhìn xuyên suốt vấn đề từ một vị trí → góc nhìn, quan điểm.", cognates: ["aspect", "prospect", "respect", "inspect", "retrospect"] },
    "procrastinate": { parts: [["pro-", "đẩy về phía trước", "prefix"], ["crastin", "ngày mai (Latin cras)", "root"], ["-ate", "động từ", "suffix"]], logic: "Đẩy công việc sang tận ngày mai → trì hoãn.", cognates: ["procrastination"] },
    "rehabilitation": { parts: [["re-", "khôi phục lại", "prefix"], ["habil", "khả năng, phù hợp (habere)", "root"], ["-itation", "quá trình (n)", "suffix"]], logic: "Quá trình khôi phục lại năng lực sống/hòa nhập → sự phục hồi chức năng / tái hòa nhập.", cognates: ["rehabilitate", "habitat", "inhabit", "habitual"] },
    "simultaneous": { parts: [["simul", "cùng một lúc (Latin)", "root"], ["-aneous", "thuộc tính chất (adj)", "suffix"]], logic: "Xảy ra song song trong cùng một thời điểm → đồng thời.", cognates: ["simultaneously", "simulate", "assimilate", "similar"] },
    "sophisticated": { parts: [["soph", "khôn ngoan, tinh xảo (Greek sophos)", "root"], ["-istic/-ated", "tính từ", "suffix"]], logic: "Đạt trình độ tinh vi, phức tạp hoặc lịch lãm cao → tinh vi, sành điệu.", cognates: ["sophistication", "philosophy", "philosopher"] },
    "vulnerability": { parts: [["vulner", "vết thương (Latin vulnus)", "root"], ["-able", "có thể", "suffix"], ["-ity", "trạng thái (n)", "suffix"]], logic: "Tình trạng dễ bị tổn thương trước tác động bên ngoài → tính dễ bị tổn thương.", cognates: ["vulnerable", "invulnerable"] },
    "intrinsic": { parts: [["intra-", "bên trong", "prefix"], ["sec", "đi theo (Latin sequi)", "root"], ["-ic", "tính từ", "suffix"]], logic: "Nằm sẵn từ bên trong bản chất chứ không do bên ngoài áp vào → nội tại.", cognates: ["extrinsic", "sequence", "consequence"] },
    "empathy": { parts: [["em-", "đi vào bên trong (en-)", "prefix"], ["path", "cảm xúc, nỗi đau (Greek pathos)", "root"], ["-y", "danh từ", "suffix"]], logic: "Đặt mình vào bên trong cảm xúc của người khác → sự thấu cảm.", cognates: ["empathetic", "sympathy", "apathy", "compassion"] },
    "sympathy": { parts: [["sym-", "cùng chung (syn-)", "prefix"], ["path", "cảm xúc (Greek pathos)", "root"], ["-y", "danh từ", "suffix"]], logic: "Cùng sẻ chia nỗi buồn/cảm xúc với người khác → sự đồng cảm, thương cảm.", cognates: ["sympathetic", "empathy", "apathy", "compassion"] },
    "consensus": { parts: [["con-", "cùng nhau", "prefix"], ["sens", "cảm nhận, suy nghĩ (Latin sentire)", "root"], ["-us", "danh từ", "suffix"]], logic: "Mọi người cùng đi tới một quan điểm chung → sự đồng thuận.", cognates: ["consent", "dissent", "sensitive", "sensible"] },
    "predominate": { parts: [["pre-", "vượt lên trước", "prefix"], ["domin", "làm chủ (Latin dominus)", "root"], ["-ate", "động từ", "suffix"]], logic: "Đứng đầu và chiếm ưu thế vượt trội → chiếm ưu thế, áp đảo.", cognates: ["predominant", "dominate", "dominant", "domain", "domestic"] },
    "fluctuation": { parts: [["fluct", "làn sóng dao động (Latin fluctus)", "root"], ["-ation", "quá trình (n)", "suffix"]], logic: "Chuyển động lên xuống như sóng → sự biến động, dao động.", cognates: ["fluctuate", "fluid", "fluent", "influence", "affluent"] },
    "multicultural": { parts: [["multi-", "nhiều, đa", "prefix"], ["cult", "vun đắp, văn hóa (colere)", "root"], ["-ural", "thuộc về (adj)", "suffix"]], logic: "Bao gồm nhiều nền văn hóa cùng chung sống → đa văn hóa.", cognates: ["culture", "cultivate", "agriculture", "multinational"] },
    "interdependent": { parts: [["inter-", "lẫn nhau", "prefix"], ["de-", "xuống", "prefix"], ["pend", "treo vào, phụ thuộc (pendere)", "root"], ["-ent", "tính từ", "suffix"]], logic: "Dựa vào và ràng buộc lẫn nhau → phụ thuộc lẫn nhau.", cognates: ["depend", "independent", "dependence", "suspend"] },
    "telecommunication": { parts: [["tele-", "từ xa (Greek)", "prefix"], ["com-", "cùng nhau", "prefix"], ["mun", "chia sẻ, công cộng (munus)", "root"], ["-ication", "quá trình (n)", "suffix"]], logic: "Truyền tải thông tin chia sẻ từ khoảng cách xa → viễn thông.", cognates: ["communicate", "communication", "community", "telecommute"] },
    "conservation": { parts: [["con-", "giữ trọn vẹn", "prefix"], ["serv", "bảo vệ, giữ gìn (Latin servare)", "root"], ["-ation", "quá trình (n)", "suffix"]], logic: "Giữ gìn nguyên vẹn nguồn tài nguyên thiên nhiên → sự bảo tồn.", cognates: ["conserve", "preserve", "preservation", "reserve", "observe"] },
    "preservation": { parts: [["pre-", "từ trước", "prefix"], ["serv", "giữ gìn (Latin servare)", "root"], ["-ation", "quá trình (n)", "suffix"]], logic: "Bảo vệ từ trước để không bị hư hại hay mai một → sự gìn giữ, bảo tồn di sản.", cognates: ["preserve", "conservation", "conserve", "reserve"] },
    "alleviate": { parts: [["al-", "hướng tới (ad-)", "prefix"], ["lev", "nhẹ đi (Latin levis)", "root"], ["-iate", "động từ", "suffix"]], logic: "Làm cho gánh nặng/nỗi đau nhẹ bớt đi → làm dịu, giảm nhẹ.", cognates: ["elevate", "relevant", "leverage", "relief"] },
    "eradicate": { parts: [["e-", "nhổ ra ngoài (ex-)", "prefix"], ["radic", "rễ cây (Latin radix)", "root"], ["-ate", "động từ", "suffix"]], logic: "Nhổ bật tận gốc rễ → xóa sổ triệt để (dịch bệnh, đói nghèo).", cognates: ["radical", "radically"] },
    "pervasive": { parts: [["per-", "xuyên suốt mọi nơi", "prefix"], ["vas", "đi vào, lan tới (Latin vadere)", "root"], ["-ive", "mang tính (adj)", "suffix"]], logic: "Lan tỏa xuyên khắp mọi ngóc ngách → lan rộng, phổ biến khắp nơi.", cognates: ["pervade", "invade", "invasion", "evade"] },
    "ubiquitous": { parts: [["ubique", "ở khắp mọi nơi (Latin)", "root"], ["-ous", "mang tính (adj)", "suffix"]], logic: "Có mặt ở khắp mọi nơi cùng một lúc → phổ biến khắp chốn.", cognates: ["ubiquity", "omnipresent"] },
    "proliferate": { parts: [["proli-", "con cháu, thế hệ (Latin proles)", "root"], ["fer", "sinh sản, mang lại (ferre)", "root"], ["-ate", "động từ", "suffix"]], logic: "Sinh sôi nảy nở nhanh chóng về số lượng → tăng nhanh, lan rộng.", cognates: ["proliferation", "fertile", "transfer", "confer"] },
    "disparity": { parts: [["dis-", "tách lệch", "prefix"], ["par", "ngang bằng (Latin par)", "root"], ["-ity", "trạng thái (n)", "suffix"]], logic: "Trạng thái không còn ngang bằng nhau → sự chênh lệch, khoảng cách lớn.", cognates: ["compare", "comparable", "parity", "disparate"] },
    "allocate": { parts: [["al-", "hướng tới (ad-)", "prefix"], ["loc", "vị trí, nơi (Latin locus)", "root"], ["-ate", "động từ", "suffix"]], logic: "Đặt nguồn lực vào đúng từng vị trí/hạng mục → phân bổ (ngân sách, thời gian).", cognates: ["allocation", "relocate", "local", "dislocate"] },
    "apprenticeship": { parts: [["ap-", "vào (ad-)", "prefix"], ["prehend", "nắm bắt, học (prehendere)", "root"], ["-ice/-ship", "cương vị học việc (n)", "suffix"]], logic: "Giai đoạn vừa làm vừa nắm bắt tay nghề thực tế → thời gian học việc / thực tập nghề.", cognates: ["apprentice", "comprehend", "enterprise"] },
    "cognitive": { parts: [["co-", "cùng nhau", "prefix"], ["gn", "biết, nhận thức (Latin gnoscere)", "root"], ["-itive", "thuộc về (adj)", "suffix"]], logic: "Liên quan tới quá trình tiếp nhận và xử lý tri thức của não bộ → thuộc nhận thức.", cognates: ["cognition", "recognize", "recognition", "diagnose", "ignorant"] },
    "consequence": { parts: [["con-", "đi cùng", "prefix"], ["sequ", "theo sau (Latin sequi)", "root"], ["-ence", "kết quả (n)", "suffix"]], logic: "Điều kéo theo sau một hành động → hệ quả, hậu quả.", cognates: ["consequent", "subsequent", "sequence", "pursue"] },
    "subsequent": { parts: [["sub-", "ngay phía sau", "prefix"], ["sequ", "theo sau (Latin sequi)", "root"], ["-ent", "tính từ", "suffix"]], logic: "Diễn ra kế tiếp ngay sau một sự kiện → tiếp theo, sau đó.", cognates: ["subsequently", "consequence", "sequence", "consecutive"] },
    "conventional": { parts: [["con-", "tụ họp cùng nhau", "prefix"], ["vent", "đến (Latin venire)", "root"], ["-ional", "thuộc thông lệ (adj)", "suffix"]], logic: "Theo đúng những gì số đông cùng quy ước → truyền thống, theo lối mòn.", cognates: ["convention", "unconventional", "convenient", "intervene"] },
    "intervention": { parts: [["inter-", "vào giữa", "prefix"], ["vent", "bước đến (Latin venire)", "root"], ["-ion", "hành động (n)", "suffix"]], logic: "Bước vào giữa một tình huống để điều chỉnh → sự can thiệp.", cognates: ["intervene", "prevent", "convention", "revenue"] },
    "preventive": { parts: [["pre-", "từ trước", "prefix"], ["vent", "đến (Latin venire)", "root"], ["-ive", "mang tính (adj)", "suffix"]], logic: "Đi đón đầu từ trước để chặn rủi ro → mang tính phòng ngừa.", cognates: ["prevent", "prevention", "intervene", "event"] },
    "correlation": { parts: [["cor-", "cùng nhau (con-)", "prefix"], ["re-", "qua lại", "prefix"], ["lat", "liên hệ (latus)", "root"], ["-ion", "danh từ", "suffix"]], logic: "Mối liên hệ biến thiên qua lại giữa hai yếu tố → sự tương quan.", cognates: ["correlate", "relate", "relative", "bilateral"] },
    "transformation": { parts: [["trans-", "vượt qua, chuyển đổi", "prefix"], ["form", "hình dạng", "root"], ["-ation", "quá trình (n)", "suffix"]], logic: "Quá trình thay đổi hoàn toàn hình thái → sự chuyển đổi toàn diện.", cognates: ["transform", "reform", "uniform", "perform"] },
    "demographic": { parts: [["demo-", "dân số, người dân (Greek demos)", "root"], ["graph", "ghi chép, biểu đồ", "root"], ["-ic", "thuộc về (adj)", "suffix"]], logic: "Liên quan đến thống kê cơ cấu dân số → thuộc nhân khẩu học.", cognates: ["demographics", "democracy", "pandemic", "geography"] },
    "pandemic": { parts: [["pan-", "toàn bộ, khắp nơi", "prefix"], ["dem", "dân chúng (Greek demos)", "root"], ["-ic", "tính từ/danh từ", "suffix"]], logic: "Dịch bệnh lan rộng khắp toàn thể dân cư toàn cầu → đại dịch.", cognates: ["epidemic", "endemic", "democracy", "demographic"] },
    "epidemic": { parts: [["epi-", "trên, bao trùm lên", "prefix"], ["dem", "dân chúng (demos)", "root"], ["-ic", "danh từ/tính từ", "suffix"]], logic: "Bệnh bùng phát lan tràn trên diện rộng trong cộng đồng → dịch bệnh.", cognates: ["pandemic", "endemic", "demographic"] },
    "anonymous": { parts: [["an-", "không có (Greek a-)", "prefix"], ["onym", "tên gọi (Greek onoma)", "root"], ["-ous", "tính từ", "suffix"]], logic: "Không để lộ tên gọi → ẩn danh.", cognates: ["anonymity", "synonym", "antonym", "pseudonym"] },
    "autonomous": { parts: [["auto-", "tự thân", "prefix"], ["nom", "luật lệ, quản lý (Greek nomos)", "root"], ["-ous", "tính từ", "suffix"]], logic: "Tự vận hành theo quy luật riêng mà không cần điều khiển ngoài → tự chủ, tự hành.", cognates: ["autonomy", "automation", "economy", "astronomy"] },
    "automation": { parts: [["auto-", "tự mình", "prefix"], ["mat", "hành động, chuyển động (Greek)", "root"], ["-ion", "quá trình (n)", "suffix"]], logic: "Quá trình máy móc tự vận hành thay con người → tự động hóa.", cognates: ["automate", "automatic", "autonomous"] },
    "emission": { parts: [["e-", "ra ngoài (ex-)", "prefix"], ["miss", "gửi, phóng ra (Latin mittere)", "root"], ["-ion", "danh từ", "suffix"]], logic: "Lượng khí hoặc bức xạ thải phóng ra môi trường → khí thải, sự phát thải.", cognates: ["emit", "transmit", "submit", "permit", "commit"] },
    "consumption": { parts: [["con-", "hết, hoàn toàn", "prefix"], ["sumpt", "lấy dùng (Latin sumere)", "root"], ["-ion", "danh từ", "suffix"]], logic: "Quá trình sử dụng cạn nguồn hàng/năng lượng → sự tiêu thụ.", cognates: ["consume", "consumer", "assume", "presume", "resume"] },
    "expenditure": { parts: [["ex-", "ra ngoài", "prefix"], ["pend", "cân tiền, chi trả (Latin pendere)", "root"], ["-iture", "khoản chi (n)", "suffix"]], logic: "Số tiền cân đong chi trả ra ngoài → khoản chi tiêu, ngân sách chi.", cognates: ["expense", "expensive", "compensate", "depend"] },
    "compensate": { parts: [["com-", "cùng, đối trọng", "prefix"], ["pens", "cân nặng, trả (Latin pendere)", "root"], ["-ate", "động từ", "suffix"]], logic: "Đặt thêm trọng lượng để cân bằng phần thiếu hụt → bù đắp, bồi thường.", cognates: ["compensation", "expenditure", "indispensable"] },
    "incentive": { parts: [["in-", "vào trong", "prefix"], ["cent", "hát, thúc giục (Latin canere)", "root"], ["-ive", "tác nhân (n/adj)", "suffix"]], logic: "Yếu tố cổ vũ, kích thích hành động → động lực, chính sách khuyến khích.", cognates: ["accent", "enchant"] },
    "implement": { parts: [["im-", "vào bên trong (in-)", "prefix"], ["ple", "lấp đầy (Latin plere)", "root"], ["-ment", "hành động/công cụ", "suffix"]], logic: "Đưa kế hoạch vào lấp đầy thực tế → triển khai, thực thi.", cognates: ["implementation", "complete", "complement", "supplement", "deplete"] },
    "deplete": { parts: [["de-", "làm cạn xuống", "prefix"], ["plet", "đầy (Latin plere)", "root"]], logic: "Rút hết phần đầy đi → làm cạn kiệt (tài nguyên).", cognates: ["depletion", "complete", "implement", "supplement"] },
    "renewable": { parts: [["re-", "lại, lặp lại", "prefix"], ["new", "mới", "root"], ["-able", "có thể (adj)", "suffix"]], logic: "Có thể tái tạo làm mới liên tục theo tự nhiên → tái tạo được.", cognates: ["renew", "renewal", "nonrenewable", "innovate"] },
    "innovation": { parts: [["in-", "vào trong", "prefix"], ["nov", "mới (Latin novus)", "root"], ["-ation", "quá trình (n)", "suffix"]], logic: "Đưa cái mới đột phá vào thực tiễn → sự đổi mới, sáng tạo.", cognates: ["innovate", "innovative", "renovate", "novelty", "novice"] },
    "renovate": { parts: [["re-", "trở lại", "prefix"], ["nov", "mới (Latin novus)", "root"], ["-ate", "động từ", "suffix"]], logic: "Làm cho công trình cũ trở nên mới lại → cải tạo, tân trang.", cognates: ["renovation", "innovate", "innovation", "novelty"] },
    "revenue": { parts: [["re-", "quay trở lại", "prefix"], ["ven", "đi về (Latin venire)", "root"], ["-ue", "danh từ", "suffix"]], logic: "Dòng tiền quay trở về ngân sách/doanh nghiệp → doanh thu, nguồn thu thuế.", cognates: ["intervene", "convention", "event", "avenue"] },
    "sedentary": { parts: [["sed", "ngồi yên (Latin sedere)", "root"], ["-entary", "mang tính (adj)", "suffix"]], logic: "Gắn liền với thói quen ngồi lâu ít di chuyển → ít vận động.", cognates: ["reside", "subsidy", "president", "session"] },
    "mortality": { parts: [["mort", "cái chết (Latin mors/mortis)", "root"], ["-al/-ity", "tỷ lệ, tính chất (n)", "suffix"]], logic: "Tỷ lệ tử vong hoặc quy luật hữu hạn của sự sống.", cognates: ["mortal", "immortal", "mortgage"] },
    "longevity": { parts: [["long", "dài lâu (Latin longus)", "root"], ["ev", "tuổi tác, thời đại (Latin aevum)", "root"], ["-ity", "danh từ", "suffix"]], logic: "Khoảng thời gian sống kéo dài → tuổi thọ cao, sự trường tồn.", cognates: ["prolong", "elongate", "medieval"] },
    "mandatory": { parts: [["mand", "ra lệnh, giao phó (Latin mandare)", "root"], ["-atory", "mang tính bắt buộc (adj)", "suffix"]], logic: "Được quy định bằng mệnh lệnh/luật pháp → bắt buộc.", cognates: ["mandate", "command", "demand", "recommend"] },
    "voluntary": { parts: [["volunt", "ý muốn (Latin voluntas)", "root"], ["-ary", "thuộc về (adj)", "suffix"]], logic: "Xuất phát từ ý muốn tự thân không bị ép buộc → tự nguyện.", cognates: ["volunteer", "involuntary", "benevolent"] },
    "compatible": { parts: [["com-", "cùng nhau", "prefix"], ["pat", "chịu đựng, cảm nhận (Latin pati)", "root"], ["-ible", "có thể (adj)", "suffix"]], logic: "Có thể cùng tồn tại hòa hợp với nhau → tương thích, hợp nhau.", cognates: ["incompatible", "compassion", "patient", "empathy"] },
    "ambivalent": { parts: [["ambi-", "cả hai phía", "prefix"], ["val", "mạnh, giá trị (Latin valere)", "root"], ["-ent", "tính từ", "suffix"]], logic: "Mang hai luồng cảm xúc/giá trị trái ngược mạnh ngang nhau → mâu thuẫn nội tâm, lưỡng lự.", cognates: ["evaluate", "equivalent", "prevalent", "valid"] },
    "prevalent": { parts: [["pre-", "vượt lên trước", "prefix"], ["val", "mạnh mẽ (Latin valere)", "root"], ["-ent", "tính từ", "suffix"]], logic: "Chiếm sức ảnh hưởng rộng khắp tại một thời điểm → phổ biến, thịnh hành.", cognates: ["prevalence", "prevail", "valid", "evaluate"] },
    "detrimental": { parts: [["de-", "mài mòn xuống", "prefix"], ["tri", "cọ xát, mòn (Latin terere)", "root"], ["-mental", "tính từ", "suffix"]], logic: "Gây bào mòn, tổn hại nặng → có hại, bất lợi.", cognates: ["detriment", "attrition"] },
    "beneficial": { parts: [["bene-", "tốt đẹp", "prefix"], ["fic", "làm ra (Latin facere)", "root"], ["-ial", "tính từ", "suffix"]], logic: "Tạo ra kết quả tốt đẹp → có lợi, hữu ích.", cognates: ["benefit", "benevolent", "efficient", "sufficient"] },
    "significant": { parts: [["sign", "dấu hiệu, ý nghĩa", "root"], ["fic", "tạo nên (facere)", "root"], ["-ant", "tính từ", "suffix"]], logic: "Tạo ra dấu ấn/ý nghĩa rõ rệt → đáng kể, quan trọng.", cognates: ["significance", "insignificant", "design", "assign"] },
    "negligible": { parts: [["neg-", "không (nec)", "prefix"], ["lig", "chọn, nhặt lên (Latin legere)", "root"], ["-ible", "có thể (adj)", "suffix"]], logic: "Nhỏ đến mức có thể bỏ qua không cần chọn tính → không đáng kể.", cognates: ["neglect", "negligent", "eligible", "select"] },
    "feasible": { parts: [["feas", "làm được (Latin facere / French faire)", "root"], ["-ible", "có thể (adj)", "suffix"]], logic: "Có thể thực hiện được trên thực tế → khả thi.", cognates: ["feasibility", "infeasible", "facilitate", "effective"] },
    "viable": { parts: [["vi", "sự sống (Latin vita)", "root"], ["-able", "có thể (adj)", "suffix"]], logic: "Có sức sống để tồn tại và thành công lâu dài → khả thi, có triển vọng.", cognates: ["viability", "vital", "survive", "revive"] },
    "plausible": { parts: [["plaus", "vỗ tay tán thưởng (Latin plaudere)", "root"], ["-ible", "đáng để (adj)", "suffix"]], logic: "Nghe có lý đến mức đáng tin/tán đồng → hợp lý, có vẻ đáng tin.", cognates: ["applaud", "applause", "implausible"] },
    "pragmatic": { parts: [["pragma", "việc làm thực tế (Greek)", "root"], ["-atic", "thuộc về (adj)", "suffix"]], logic: "Tập trung vào kết quả thực tế thay vì lý thuyết suông → thực dụng, thực tế.", cognates: ["pragmatism", "practical"] },
    "paradox": { parts: [["para-", "đi ngược lại", "prefix"], ["dox", "niềm tin, ý kiến (Greek doxa)", "root"]], logic: "Điều tưởng chừng trái ngược lẽ thường nhưng lại có thật → nghịch lý.", cognates: ["paradoxical", "orthodox", "unorthodox"] },
    "hypothesis": { parts: [["hypo-", "đặt ở dưới làm nền", "prefix"], ["thesis", "luận điểm đặt ra (Greek tithenai)", "root"]], logic: "Luận điểm đặt làm nền tạm thời để kiểm chứng → giả thuyết.", cognates: ["hypothetical", "synthesis", "thesis", "antithesis"] },
    "synthesis": { parts: [["syn-", "gộp cùng nhau", "prefix"], ["thesis", "đặt, sắp xếp (Greek)", "root"]], logic: "Kết hợp nhiều thành phần rời thành một chỉnh thể mới → sự tổng hợp.", cognates: ["synthesize", "synthetic", "photosynthesis", "hypothesis"] },
    "photosynthesis": { parts: [["photo-", "ánh sáng", "prefix"], ["syn-", "tổng hợp cùng nhau", "prefix"], ["thesis", "đặt, tạo thành", "root"]], logic: "Quá trình cây dùng ánh sáng tổng hợp chất hữu cơ → quang hợp.", cognates: ["photograph", "synthesis", "synthetic"] },
    "discriminate": { parts: [["dis-", "tách riêng ra", "prefix"], ["crimin", "phân biệt, phán xét (Latin crimen)", "root"], ["-ate", "động từ", "suffix"]], logic: "Phân tách đối xử khác biệt giữa các nhóm → phân biệt đối xử / nhận biết tinh tế.", cognates: ["discrimination", "indiscriminate", "criminal"] },
    "segregation": { parts: [["se-", "tách riêng", "prefix"], ["greg", "bầy đàn, nhóm (Latin grex)", "root"], ["-ation", "quá trình (n)", "suffix"]], logic: "Tách riêng một nhóm người ra khỏi cộng đồng chung → sự phân biệt / tách biệt.", cognates: ["segregate", "congregate", "aggregate", "gregarious"] },
    "immigration": { parts: [["im-", "đi vào (in-)", "prefix"], ["migr", "di chuyển chỗ ở (Latin migrare)", "root"], ["-ation", "quá trình (n)", "suffix"]], logic: "Di chuyển từ nước khác vào định cư → sự nhập cư.", cognates: ["immigrate", "emigrate", "migrate", "migrant"] },
    "emigration": { parts: [["e-", "đi ra ngoài (ex-)", "prefix"], ["migr", "di chuyển chỗ ở (migrare)", "root"], ["-ation", "quá trình (n)", "suffix"]], logic: "Rời bỏ quê hương đi sang nước khác sinh sống → sự di cư / xuất cư.", cognates: ["emigrate", "immigrate", "migrate", "migrant"] },
    "urban": { parts: [["urb", "thành phố (Latin urbs)", "root"], ["-an", "thuộc về (adj)", "suffix"]], logic: "Thuộc về thành thị, đô thị.", cognates: ["urbanisation", "suburb", "suburban"] },
    "suburb": { parts: [["sub-", "gần sát bên ngoài/dưới", "prefix"], ["urb", "thành phố (Latin urbs)", "root"]], logic: "Khu dân cư nằm bao quanh sát rìa thành phố → vùng ngoại ô.", cognates: ["suburban", "urban", "urbanisation"] },
    "metropolitan": { parts: [["metro-", "mẹ, trung tâm (Greek meter)", "prefix"], ["polit", "thành phố (Greek polis)", "root"], ["-an", "thuộc về (adj)", "suffix"]], logic: "Thuộc về đô thị lớn trung tâm → thuộc đô thị lớn.", cognates: ["metropolis", "cosmopolitan", "politics", "policy"] },
    "cosmopolitan": { parts: [["cosmo-", "thế giới, vũ trụ (Greek kosmos)", "prefix"], ["polit", "công dân thành phố (Greek polis)", "root"], ["-an", "tính từ/danh từ", "suffix"]], logic: "Mang tầm vóc toàn cầu, đa quốc tịch → đa văn hóa, mang tính quốc tế.", cognates: ["cosmos", "metropolitan", "policy"] },
    "surveillance": { parts: [["sur-", "từ trên cao (super-)", "prefix"], ["veill", "canh thức, quan sát (French veiller)", "root"], ["-ance", "hành động (n)", "suffix"]], logic: "Theo dõi sát sao từ trên cao → sự giám sát.", cognates: ["vigilant", "vigilance", "supervise"] },
    "supervise": { parts: [["super-", "ở phía trên", "prefix"], ["vis", "nhìn (Latin videre)", "root"]], logic: "Quan sát từ trên để hướng dẫn và kiểm tra → giám sát.", cognates: ["supervision", "supervisor", "vision", "revise", "evidence"] },
    "evident": { parts: [["e-", "rõ ra ngoài (ex-)", "prefix"], ["vid", "nhìn thấy (Latin videre)", "root"], ["-ent", "tính từ", "suffix"]], logic: "Hiện rõ ra trước mắt không cần nghi ngờ → hiển nhiên, rõ ràng.", cognates: ["evidence", "vision", "provide", "visible"] },
    "improvise": { parts: [["im-", "không", "prefix"], ["pro-", "trước", "prefix"], ["vis", "nhìn thấy (Latin videre)", "root"]], logic: "Ứng biến ngay tại chỗ không chuẩn bị nhìn trước → ứng biến, ngẫu hứng.", cognates: ["provide", "vision", "revise", "supervise"] },
    "unanimous": { parts: [["un-", "một (uni-)", "prefix"], ["anim", "tâm trí, tinh thần (Latin animus)", "root"], ["-ous", "tính từ", "suffix"]], logic: "Tất cả cùng chung một ý chí/tâm trí → nhất trí hoàn toàn.", cognates: ["animate", "animosity", "magnanimous", "uniform"] },
    "anonymous": { parts: [["an-", "không có", "prefix"], ["onym", "tên gọi (Greek onoma)", "root"], ["-ous", "tính từ", "suffix"]], logic: "Không mang tên người viết/người gửi → ẩn danh.", cognates: ["synonym", "antonym", "pseudonym"] },
    "monopoly": { parts: [["mono-", "một, đơn độc", "prefix"], ["poly", "bán (Greek polein)", "root"]], logic: "Chỉ có duy nhất một bên nắm quyền bán → thế độc quyền.", cognates: ["monopolize", "monotonous", "oligopoly"] },
    "monotonous": { parts: [["mono-", "một", "prefix"], ["ton", "âm điệu (Greek tonos)", "root"], ["-ous", "tính từ", "suffix"]], logic: "Chỉ lặp đi lặp lại đúng một tông điệu → đơn điệu, nhàm chán.", cognates: ["monotony", "tone", "intonation"] },
    "incurable": { parts: [["in-", "không thể", "prefix"], ["cur", "chữa trị (Latin curare)", "root"], ["-able", "có thể (adj)", "suffix"]], logic: "Không thể chữa khỏi được → nan y, vô phương cứu chữa.", cognates: ["cure", "accurate", "curate", "secure"] },
    "malnutrition": { parts: [["mal-", "kém, xấu", "prefix"], ["nutr", "nuôi dưỡng (Latin nutrire)", "root"], ["-ition", "tình trạng (n)", "suffix"]], logic: "Tình trạng nuôi dưỡng thiếu cân bằng hoặc thiếu chất → suy dinh dưỡng.", cognates: ["nutrition", "nutritional", "nutrient", "nurture"] },
    "misconception": { parts: [["mis-", "sai lệch", "prefix"], ["con-", "gom lại", "prefix"], ["cept", "nắm bắt (Latin capere)", "root"], ["-ion", "danh từ", "suffix"]], logic: "Khái niệm bị nhận thức sai lệch → quan niệm sai lầm.", cognates: ["concept", "conceive", "perception", "deception"] },
    "perception": { parts: [["per-", "xuyên suốt", "prefix"], ["cept", "nắm bắt (Latin capere)", "root"], ["-ion", "danh từ", "suffix"]], logic: "Cách giác quan và trí óc tiếp nhận, hiểu sự vật → nhận thức, quan niệm.", cognates: ["perceive", "concept", "reception", "susceptible"] },
    "susceptible": { parts: [["sus-", "từ bên dưới (sub-)", "prefix"], ["cept", "đón nhận (capere)", "root"], ["-ible", "có thể (adj)", "suffix"]], logic: "Dễ dàng đón nhận tác động từ bên ngoài → dễ bị ảnh hưởng / dễ mắc (bệnh).", cognates: ["perception", "recipient", "accept", "concept"] },
    "participate": { parts: [["part", "phần (Latin pars)", "root"], ["cip", "nắm lấy (capere)", "root"], ["-ate", "động từ", "suffix"]], logic: "Nắm lấy một phần vai trò trong hoạt động chung → tham gia.", cognates: ["participation", "participant", "impartial", "proportion"] },
    "proportion": { parts: [["pro-", "tương ứng với", "prefix"], ["port", "phần (Latin portio)", "root"], ["-ion", "danh từ", "suffix"]], logic: "Mối tương quan kích thước giữa một phần và tổng thể → tỷ lệ, tỷ trọng.", cognates: ["disproportionate", "portion", "participate"] },
    "disproportionate": { parts: [["dis-", "mất, lệch", "prefix"], ["pro-", "tương ứng", "prefix"], ["port", "phần", "root"], ["-ionate", "tính từ", "suffix"]], logic: "Mất cân đối về tỷ lệ so với mức hợp lý → không cân xứng.", cognates: ["proportion", "portion"] },
    "recession": { parts: [["re-", "lùi lại", "prefix"], ["cess", "đi (Latin cedere)", "root"], ["-ion", "danh từ", "suffix"]], logic: "Nền kinh tế đi lùi so với đà tăng trưởng → suy thoái kinh tế.", cognates: ["recede", "proceed", "exceed", "concession", "predecessor"] },
    "predecessor": { parts: [["pre-", "trước", "prefix"], ["de-", "rời đi", "prefix"], ["cess", "đi (cedere)", "root"], ["-or", "người (n)", "suffix"]], logic: "Người đi trước và đã nhường lại vị trí → người tiền nhiệm / phiên bản trước.", cognates: ["successor", "precedent", "unprecedented", "recession"] },
    "accessible": { parts: [["ac-", "hướng tới (ad-)", "prefix"], ["cess", "đi tới (cedere)", "root"], ["-ible", "có thể (adj)", "suffix"]], logic: "Có thể đi tới hoặc tiếp cận dễ dàng → dễ tiếp cận.", cognates: ["access", "accessibility", "exceed", "proceed"] },
    "credibility": { parts: [["cred", "tin tưởng (Latin credere)", "root"], ["-ible", "đáng để", "suffix"], ["-ity", "danh từ", "suffix"]], logic: "Mức độ đáng được người khác tin cậy → độ uy tín, độ tin cậy.", cognates: ["credible", "credential", "credit", "incredible"] },
    "contradict": { parts: [["contra-", "ngược lại", "prefix"], ["dict", "nói (Latin dicere)", "root"]], logic: "Nói ngược lại điều vừa tuyên bố → mâu thuẫn, phủ nhận.", cognates: ["contradiction", "predict", "indicate", "verdict"] },
    "predict": { parts: [["pre-", "trước", "prefix"], ["dict", "nói (Latin dicere)", "root"]], logic: "Nói trước điều sắp xảy ra → dự đoán.", cognates: ["prediction", "predictable", "contradict", "indicate", "verdict"] },
    "jurisdiction": { parts: [["juris", "luật pháp (Latin jus/juris)", "root"], ["dict", "tuyên bố (dicere)", "root"], ["-ion", "quyền hạn (n)", "suffix"]], logic: "Phạm vi địa lý/lĩnh vực được quyền tuyên luật → thẩm quyền pháp lý.", cognates: ["jury", "justice", "judicial", "verdict", "predict"] },
    "corrupt": { parts: [["cor-", "hoàn toàn (con-)", "prefix"], ["rupt", "phá vỡ (Latin rumpere)", "root"]], logic: "Làm hư hỏng, bẻ gãy tính liêm chính → tham nhũng, biến chất.", cognates: ["corruption", "disrupt", "interrupt", "bankrupt", "abrupt"] },
    "disrupt": { parts: [["dis-", "tách vỡ ra", "prefix"], ["rupt", "bẻ gãy (Latin rumpere)", "root"]], logic: "Phá vỡ mạch vận hành bình thường → làm gián đoạn, gây xáo trộn.", cognates: ["disruption", "disruptive", "corrupt", "interrupt", "bankrupt"] },
    "bankrupt": { parts: [["bank", "bàn đổi tiền / ngân hàng (Italian banca)", "root"], ["rupt", "vỡ (Latin rumpere)", "root"]], logic: "Bàn giao dịch bị đập vỡ (không còn khả năng thanh toán) → phá sản.", cognates: ["bankruptcy", "disrupt", "corrupt", "erupt"] },
    "conflict": { parts: [["con-", "va vào nhau", "prefix"], ["flict", "đập, đánh (Latin fligere)", "root"]], logic: "Hai luồng lợi ích hoặc quan điểm va đập nhau → xung đột, mâu thuẫn.", cognates: ["inflict", "afflict", "conflicting"] },
    "influence": { parts: [["in-", "chảy vào", "prefix"], ["flu", "dòng chảy (Latin fluere)", "root"], ["-ence", "tác động (n)", "suffix"]], logic: "Dòng tác động chảy thấm vào suy nghĩ/hành vi người khác → sự ảnh hưởng.", cognates: ["influential", "fluent", "affluent", "fluctuate", "influx"] },
    "affluent": { parts: [["af-", "chảy dồi dào tới (ad-)", "prefix"], ["flu", "dòng chảy (fluere)", "root"], ["-ent", "tính từ", "suffix"]], logic: "Của cải chảy tới dồi dào → giàu có, sung túc.", cognates: ["affluence", "influence", "fluent", "influx"] },
    "transport": { parts: [["trans-", "xuyên qua, sang bên kia", "prefix"], ["port", "mang chở (Latin portare)", "root"]], logic: "Chở người hoặc hàng hóa qua quãng đường → giao thông vận tải.", cognates: ["transportation", "export", "import", "portable", "support"] },
    "opportunity": { parts: [["op-", "hướng về (ob-)", "prefix"], ["port", "bến cảng (Latin portus)", "root"], ["-unity", "thời điểm (n)", "suffix"]], logic: "Gió thuận thổi thuyền thẳng hướng vào bến cảng → cơ hội thuận lợi.", cognates: ["opportune", "transport", "import", "export"] },
    "negotiate": { parts: [["neg-", "không (nec)", "prefix"], ["oti", "nhàn rỗi (Latin otium)", "root"], ["-ate", "động từ", "suffix"]], logic: "Không nhàn rỗi mà bàn bạc kinh doanh → đàm phán, thương lượng.", cognates: ["negotiation", "negotiable"] },
    "commercial": { parts: [["com-", "cùng trao đổi", "prefix"], ["merc", "hàng hóa (Latin merx)", "root"], ["-ial", "thuộc về (adj)", "suffix"]], logic: "Thuộc về mua bán, kinh doanh vì lợi nhuận → thuộc thương mại.", cognates: ["commerce", "merchant", "merchandise", "commercialize"] },
    "mandatory": { parts: [["mand", "ra lệnh, ủy thác (mandare)", "root"], ["-atory", "tính từ", "suffix"]], logic: "Được áp đặt theo quy định bắt buộc → bắt buộc.", cognates: ["mandate", "command", "demand", "recommend"] },
    "reimburse": { parts: [["re-", "trả lại", "prefix"], ["im-", "vào trong (in-)", "prefix"], ["burs", "túi tiền (Latin bursa)", "root"]], logic: "Bỏ tiền trở lại vào ví của người đã ứng trước → hoàn trả chi phí.", cognates: ["reimbursement", "disburse", "purse"] },
    "invoice": { parts: [["en-", "gửi đi (French envoyer)", "prefix"], ["voi", "đường đi (Latin via)", "root"]], logic: "Chứng từ gửi kèm lô hàng trên đường vận chuyển → hóa đơn thanh toán.", cognates: ["voyage", "convey", "via"] },
    "inventory": { parts: [["in-", "vào", "prefix"], ["vent", "tìm đến (Latin venire)", "root"], ["-ory", "danh sách (n)", "suffix"]], logic: "Bảng kiểm kê những gì tìm thấy trong kho → hàng tồn kho / bảng kiểm kê.", cognates: ["invent", "invention", "revenue", "convention"] },
    "procurement": { parts: [["pro-", "thay mặt, trước", "prefix"], ["cur", "chăm lo (Latin curare)", "root"], ["-ment", "hoạt động (n)", "suffix"]], logic: "Hoạt động lo liệu thu mua vật tư cho tổ chức → thu mua, đấu thầu mua sắm.", cognates: ["procure", "accurate", "secure", "curate"] },
    "logistics": { parts: [["log", "tính toán, sắp xếp (Greek logistikos)", "root"], ["-istics", "nghệ thuật vận hành (n)", "suffix"]], logic: "Nghệ thuật tính toán luân chuyển và lưu kho hàng hóa → hậu cần, logistics.", cognates: ["logical", "logic", "analogy"] },
    "merchandise": { parts: [["merc", "buôn bán (Latin merx)", "root"], ["-andise", "hàng hóa (n)", "suffix"]], logic: "Hàng hóa trưng bày để mua bán → hàng hóa thương mại.", cognates: ["merchant", "commerce", "commercial"] },
    "acquisition": { parts: [["ac-", "hướng tới (ad-)", "prefix"], ["quis", "tìm kiếm, giành lấy (quaerere)", "root"], ["-ition", "quá trình (n)", "suffix"]], logic: "Quá trình tiếp thu kiến thức hoặc mua lại doanh nghiệp → sự tiếp thu / thâu tóm.", cognates: ["acquire", "require", "inquire", "prerequisite"] },
    "prerequisite": { parts: [["pre-", "trước", "prefix"], ["re-", "đòi hỏi lại", "prefix"], ["quis", "tìm kiếm (quaerere)", "root"], ["-ite", "điều kiện (n/adj)", "suffix"]], logic: "Điều kiện bắt buộc phải đạt trước khi đi bước kế tiếp → điều kiện tiên quyết.", cognates: ["require", "requirement", "acquire", "inquire"] },
    "curriculum": { parts: [["curr", "chạy, chặng đua (Latin currere)", "root"], ["-iculum", "lộ trình (n)", "suffix"]], logic: "Lộ trình các môn học cần đi qua → chương trình giảng dạy.", cognates: ["current", "currency", "occur", "excursion", "extracurricular"] },
    "extracurricular": { parts: [["extra-", "bên ngoài", "prefix"], ["curr", "chương trình chạy (currere)", "root"], ["-icular", "thuộc về (adj)", "suffix"]], logic: "Hoạt động nằm ngoài khung chương trình học chính khóa → ngoại khóa.", cognates: ["curriculum", "extraordinary", "current"] },
    "adolescent": { parts: [["ad-", "hướng tới", "prefix"], ["olesc", "trưởng thành (Latin alescere)", "root"], ["-ent", "người/tính từ", "suffix"]], logic: "Người đang ở giai đoạn lớn lên thành người lớn → thanh thiếu niên.", cognates: ["adolescence", "adult", "adulthood"] },
    "nutrition": { parts: [["nutr", "nuôi dưỡng (Latin nutrire)", "root"], ["-ition", "quá trình (n)", "suffix"]], logic: "Quá trình hấp thụ dưỡng chất nuôi cơ thể → dinh dưỡng.", cognates: ["nutritional", "nutrient", "malnutrition", "nurture"] },
    "obese": { parts: [["ob-", "quá mức, hoàn toàn", "prefix"], ["es", "ăn (Latin edere)", "root"]], logic: "Tích trữ năng lượng quá mức → béo phì.", cognates: ["obesity", "edible"] },
    "obesity": { parts: [["ob-", "quá mức", "prefix"], ["es", "ăn (Latin edere)", "root"], ["-ity", "tình trạng (n)", "suffix"]], logic: "Tình trạng thừa cân tích mỡ quá mức → bệnh béo phì.", cognates: ["obese", "edible"] },
    "insomnia": { parts: [["in-", "không", "prefix"], ["somn", "giấc ngủ (Latin somnus)", "root"], ["-ia", "chứng bệnh (n)", "suffix"]], logic: "Chứng khó hoặc không thể ngủ → chứng mất ngủ.", cognates: ["somnolent"] },
    "chronological": { parts: [["chrono-", "thời gian (Greek khronos)", "root"], ["log", "trật tự, sắp xếp", "root"], ["-ical", "tính từ", "suffix"]], logic: "Sắp xếp theo đúng trình tự thời gian trước–sau.", cognates: ["chronic", "synchronize", "chronicle"] },
    "chronic": { parts: [["chron", "thời gian (Greek khronos)", "root"], ["-ic", "tính từ", "suffix"]], logic: "Kéo dài dai dẳng theo thời gian → mạn tính, kinh niên.", cognates: ["chronological", "synchronize"] },
    "synchronize": { parts: [["syn-", "cùng nhau", "prefix"], ["chron", "thời gian", "root"], ["-ize", "động từ", "suffix"]], logic: "Làm cho nhiều hoạt động diễn ra khớp cùng thời điểm → đồng bộ hóa.", cognates: ["chronic", "chronological", "synthesis"] },
    "archaeology": { parts: [["archaeo-", "cổ xưa (Greek arkhaios)", "root"], ["-logy", "ngành nghiên cứu (n)", "suffix"]], logic: "Khoa học nghiên cứu di vật cổ xưa → khảo cổ học.", cognates: ["archaeological", "archaic", "archive", "architect"] },
    "architect": { parts: [["archi-", "đứng đầu, bậc thầy (Greek)", "prefix"], ["tect", "thợ xây (Greek tekton)", "root"]], logic: "Bậc thầy thiết kế xây dựng → kiến trúc sư.", cognates: ["architecture", "architectural", "hierarchy", "monarchy"] },
    "hierarchy": { parts: [["hier", "thiêng liêng, thứ bậc (Greek hieros)", "root"], ["arch", "cai trị, đứng đầu", "root"], ["-y", "hệ thống (n)", "suffix"]], logic: "Hệ thống phân tầng quyền lực từ trên xuống dưới → hệ thống thứ bậc.", cognates: ["hierarchical", "monarchy", "anarchy", "architect"] },
    "democracy": { parts: [["demo-", "nhân dân (Greek demos)", "root"], ["-cracy", "quyền cai trị (Greek kratos)", "suffix"]], logic: "Thể chế quyền lực thuộc về người dân → nền dân chủ.", cognates: ["democratic", "demographic", "bureaucracy", "pandemic"] },
    "agriculture": { parts: [["agri-", "đồng ruộng (Latin ager)", "root"], ["cult", "canh tác (Latin colere)", "root"], ["-ure", "ngành nghề (n)", "suffix"]], logic: "Hoạt động canh tác trồng trọt trên đồng ruộng → nông nghiệp.", cognates: ["agricultural", "cultivate", "culture", "horticulture"] },
    "ecosystem": { parts: [["eco-", "ngôi nhà tự nhiên (Greek oikos)", "prefix"], ["sy-", "cùng nhau (syn-)", "prefix"], ["stem", "đứng cùng thành hệ (Greek histanai)", "root"]], logic: "Hệ thống sinh vật và môi trường gắn kết với nhau → hệ sinh thái.", cognates: ["ecology", "economy", "ecotourism"] },
    "atmosphere": { parts: [["atmo-", "hơi, khí (Greek atmos)", "root"], ["sphere", "khối cầu (Greek sphaira)", "root"]], logic: "Lớp khí bao quanh quả cầu trái đất → bầu khí quyển / bầu không khí.", cognates: ["atmospheric", "hemisphere", "biosphere"] },
    "hemisphere": { parts: [["hemi-", "một nửa (Greek)", "prefix"], ["sphere", "khối cầu", "root"]], logic: "Một nửa quả cầu → bán cầu (Bắc/Nam hoặc não trái/phải).", cognates: ["atmosphere", "biosphere", "semicircle"] },
    "geothermal": { parts: [["geo-", "trái đất (Greek ge)", "prefix"], ["therm", "nhiệt (Greek therme)", "root"], ["-al", "tính từ", "suffix"]], logic: "Nguồn nhiệt sinh ra từ sâu trong lòng đất → địa nhiệt.", cognates: ["geography", "geology", "thermal", "thermometer"] },
    "hydroelectric": { parts: [["hydro-", "nước (Greek hydor)", "prefix"], ["electr", "điện", "root"], ["-ic", "tính từ", "suffix"]], logic: "Tạo ra điện năng nhờ sức nước → thủy điện.", cognates: ["hydrogen", "dehydrate", "electricity"] },
    "telescope": { parts: [["tele-", "từ xa", "prefix"], ["scop", "nhìn, quan sát (Greek skopein)", "root"]], logic: "Dụng cụ quan sát vật thể ở rất xa → kính thiên văn.", cognates: ["microscope", "telecommunication", "scope"] },
    "microscope": { parts: [["micro-", "siêu nhỏ", "prefix"], ["scop", "quan sát (Greek skopein)", "root"]], logic: "Dụng cụ phóng đại để nhìn vật siêu nhỏ → kính hiển vi.", cognates: ["microscopic", "telescope", "microorganism", "scope"] },
    "astronomy": { parts: [["astro-", "ngôi sao (Greek astron)", "root"], ["-nomy", "quy luật, khoa học (nomos)", "suffix"]], logic: "Khoa học nghiên cứu quy luật của các vì sao và vũ trụ → thiên văn học.", cognates: ["astronomer", "astronaut", "asteroid", "disaster"] },
    "disaster": { parts: [["dis-", "xấu, trái ngược", "prefix"], ["aster", "ngôi sao (Greek astron)", "root"]], logic: "Ngôi sao xấu chiếu mệnh (theo quan niệm cổ) → thảm họa.", cognates: ["disastrous", "astronomy", "asteroid"] },
    "literature": { parts: [["liter", "chữ cái (Latin littera)", "root"], ["-ature", "tác phẩm (n)", "suffix"]], logic: "Kho tàng tác phẩm viết bằng con chữ → văn học / tài liệu nghiên cứu.", cognates: ["literacy", "illiterate", "literal", "literary"] },
    "literacy": { parts: [["liter", "chữ cái (littera)", "root"], ["-acy", "năng lực (n)", "suffix"]], logic: "Năng lực đọc và viết thành thạo → trình độ biết chữ / hiểu biết chuyên môn.", cognates: ["illiterate", "literature", "literal"] },
    "bilingual": { parts: [["bi-", "hai", "prefix"], ["lingu", "ngôn ngữ (Latin lingua)", "root"], ["-al", "tính từ", "suffix"]], logic: "Sử dụng thành thạo hai ngôn ngữ → song ngữ.", cognates: ["multilingual", "linguistic", "linguistics"] },
    "multilingual": { parts: [["multi-", "nhiều", "prefix"], ["lingu", "ngôn ngữ (lingua)", "root"], ["-al", "tính từ", "suffix"]], logic: "Sử dụng nhiều ngôn ngữ khác nhau → đa ngữ.", cognates: ["bilingual", "linguistic", "multicultural"] },
    "vocabulary": { parts: [["voc", "lời nói, gọi tên (Latin vox/vocare)", "root"], ["-abulary", "kho từ ngữ (n)", "suffix"]], logic: "Kho các từ ngữ dùng để gọi tên và diễn đạt → từ vựng.", cognates: ["vocal", "advocate", "vocational", "provoke", "evoke"] },
    "advocate": { parts: [["ad-", "hướng tới, đứng về phía", "prefix"], ["voc", "lên tiếng gọi (Latin vocare)", "root"], ["-ate", "động từ/danh từ", "suffix"]], logic: "Lên tiếng đứng về phía bảo vệ một quan điểm/chính sách → ủng hộ, người ủng hộ.", cognates: ["advocacy", "provoke", "evoke", "vocal", "vocabulary"] },
    "provoke": { parts: [["pro-", "kéo ra phía trước", "prefix"], ["vok", "gọi lên (Latin vocare)", "root"]], logic: "Gọi bùng lên phản ứng mạnh → khiêu khích, khơi gợi (tranh luận).", cognates: ["provocative", "evoke", "invoke", "advocate", "revoke"] },
    "evoke": { parts: [["e-", "gọi ra ngoài (ex-)", "prefix"], ["vok", "gọi (vocare)", "root"]], logic: "Gọi trỗi dậy ký ức hoặc cảm xúc trong tâm trí → gợi lên.", cognates: ["evocative", "provoke", "invoke", "advocate"] },
    "philanthropy": { parts: [["phil", "yêu thương (Greek philos)", "root"], ["anthrop", "nhân loại (Greek anthropos)", "root"], ["-y", "danh từ", "suffix"]], logic: "Tình yêu thương con người thể hiện qua đóng góp cộng đồng → hoạt động thiện nguyện.", cognates: ["philanthropist", "anthropology", "philosophy"] },
    "xenophobia": { parts: [["xeno-", "người lạ, ngoại quốc (Greek xenos)", "root"], ["-phobia", "nỗi sợ hãi (Greek phobos)", "suffix"]], logic: "Tâm lý e sợ hoặc bài xích người nước ngoài → tâm lý bài ngoại.", cognates: ["phobia", "claustrophobia"] },
    "euphemism": { parts: [["eu-", "tốt đẹp, nhẹ nhàng (Greek)", "prefix"], ["phem", "lời nói (Greek pheme)", "root"], ["-ism", "lối nói (n)", "suffix"]], logic: "Cách nói uyển chuyển nhẹ nhàng thay cho từ nặng nề → uyển ngữ, nói giảm nói tránh.", cognates: ["euphoria", "emphasis"] },
    "metaphor": { parts: [["meta-", "chuyển sang tầng khác", "prefix"], ["phor", "mang đi (Greek pherein)", "root"]], logic: "Chuyển nghĩa từ sự vật này sang sự vật khác → phép ẩn dụ.", cognates: ["metaphorical", "metamorphosis", "euphoria"] },
    "paraphrase": { parts: [["para-", "bên cạnh, song song", "prefix"], ["phrase", "cách diễn đạt (Greek phrasis)", "root"]], logic: "Diễn đạt song song cùng một ý bằng từ ngữ khác → diễn giải lại (paraphrase).", cognates: ["parallel", "paradigm", "paradox"] },
    "magnify": { parts: [["magn", "to lớn (Latin magnus)", "root"], ["-ify", "làm cho (v)", "suffix"]], logic: "Làm cho kích thước hoặc mức độ trông lớn hơn → phóng đại.", cognates: ["magnitude", "magnificent", "majority", "maximize"] },
    "manufacture": { parts: [["manu", "bàn tay (Latin manus)", "root"], ["fact", "làm ra (Latin facere)", "root"], ["-ure", "quá trình (n)", "suffix"]], logic: "Ban đầu là làm bằng tay, nay chỉ chế tạo hàng loạt → sản xuất công nghiệp.", cognates: ["manufacturer", "manual", "manipulate", "manuscript", "facilitate"] },
    "manipulate": { parts: [["mani", "bàn tay (manus)", "root"], ["pul", "lấp đầy, nắm (plere)", "root"], ["-ate", "động từ", "suffix"]], logic: "Dùng tay (hoặc thủ thuật) điều khiển khéo léo → thao túng, vận hành tinh vi.", cognates: ["manipulation", "manual", "manufacture"] },
    "facilitate": { parts: [["facil", "dễ làm (Latin facilis ← facere)", "root"], ["-itate", "động từ", "suffix"]], logic: "Làm cho một quá trình diễn ra dễ dàng trơn tru hơn → tạo điều kiện thuận lợi.", cognates: ["facility", "faculty", "effective", "manufacture"] },
    "deterioration": { parts: [["deterior", "xấu đi, kém hơn (Latin)", "root"], ["-ation", "quá trình (n)", "suffix"]], logic: "Quá trình xuống cấp dần theo thời gian → sự suy thoái, xuống cấp.", cognates: ["deteriorate", "degrade"] },
    "develop": { parts: [["de-", "mở gỡ ra", "prefix"], ["velop", "lớp bọc (Old French voloper)", "root"]], logic: "Mở lớp vỏ bọc để dần lộ ra và lớn mạnh → phát triển.", cognates: ["development", "underdeveloped", "envelop", "developer"] },
    "development": { parts: [["de-", "mở ra", "prefix"], ["velop", "lớp bọc", "root"], ["-ment", "quá trình (n)", "suffix"]], logic: "Quá trình mở rộng và trưởng thành → sự phát triển.", cognates: ["develop", "underdeveloped", "envelop"] },
    "environment": { parts: [["en-", "bao quanh", "prefix"], ["viron", "vòng tròn xung quanh (French)", "root"], ["-ment", "danh từ", "suffix"]], logic: "Không gian bao quanh vạn vật → môi trường.", cognates: ["environmental", "environmentalist"] },
    "technology": { parts: [["techno-", "kỹ thuật, chế tác (Greek tekhne)", "root"], ["-logy", "khoa học nghiên cứu (n)", "suffix"]], logic: "Khoa học ứng dụng kỹ thuật vào đời sống → công nghệ.", cognates: ["technological", "technique", "technical", "biotechnology"] },
    "education": { parts: [["e-", "dẫn ra ngoài (ex-)", "prefix"], ["duc", "dẫn dắt (Latin ducere)", "root"], ["-ation", "quá trình (n)", "suffix"]], logic: "Dẫn dắt khơi mở tiềm năng bên trong con người → giáo dục.", cognates: ["educate", "educational", "produce", "introduce", "conduct"] },
    "economy": { parts: [["eco-", "ngôi nhà (Greek oikos)", "root"], ["-nomy", "quản lý, quy luật (nomos)", "suffix"]], logic: "Nghệ thuật quản lý nguồn lực của ngôi nhà lớn (quốc gia) → nền kinh tế.", cognates: ["economic", "economical", "economics", "ecology", "ecosystem"] },
    "government": { parts: [["govern", "lái tàu, điều hành (Greek kybernan)", "root"], ["-ment", "bộ máy (n)", "suffix"]], logic: "Bộ máy cầm lái điều hành quốc gia → chính phủ.", cognates: ["governance", "governor", "cybernetic"] },
    "employment": { parts: [["em-", "đưa vào (en-)", "prefix"], ["ploy", "gấp vào, gắn kết (Latin plicare)", "root"], ["-ment", "tình trạng (n)", "suffix"]], logic: "Gắn nhân lực vào công việc sản xuất → việc làm, sự tuyển dụng.", cognates: ["employ", "unemployment", "employer", "employee", "deploy"] },
    "unemployment": { parts: [["un-", "không", "prefix"], ["em-", "đưa vào", "prefix"], ["ploy", "gắn việc (plicare)", "root"], ["-ment", "tình trạng (n)", "suffix"]], logic: "Tình trạng người lao động không có việc làm → nạn thất nghiệp.", cognates: ["employment", "employ", "employee"] },
    "motivation": { parts: [["mot", "chuyển động (Latin movere)", "root"], ["-iv/-ation", "quá trình thúc đẩy (n)", "suffix"]], logic: "Lực đẩy bên trong khiến con người hành động → động lực.", cognates: ["motivate", "emotion", "promote", "mobility", "momentum"] },
    "emotion": { parts: [["e-", "bộc lộ ra ngoài (ex-)", "prefix"], ["mot", "chuyển động (Latin movere)", "root"], ["-ion", "trạng thái (n)", "suffix"]], logic: "Sự xao động bên trong biểu lộ ra ngoài → cảm xúc.", cognates: ["emotional", "motivation", "promote", "commotion"] },
    "communication": { parts: [["com-", "cùng chung", "prefix"], ["mun", "chia sẻ (Latin munis)", "root"], ["-ication", "quá trình (n)", "suffix"]], logic: "Làm cho thông tin trở thành tài sản chung giữa hai phía → giao tiếp, truyền thông.", cognates: ["communicate", "community", "telecommunication", "municipal"] },
    "relationship": { parts: [["re-", "qua lại", "prefix"], ["lat", "mang nối (latus)", "root"], ["-ion/-ship", "mối gắn kết (n)", "suffix"]], logic: "Sự gắn nối qua lại giữa người với người hoặc hai sự vật → mối quan hệ.", cognates: ["relate", "relative", "correlation", "translate"] },
    "competition": { parts: [["com-", "cùng nhau", "prefix"], ["pet", "lao tới giành lấy (Latin petere)", "root"], ["-ition", "quá trình (n)", "suffix"]], logic: "Cùng hướng tới giành một mục tiêu hữu hạn → sự cạnh tranh.", cognates: ["compete", "competitive", "competent", "impetus"] },
    "international": { parts: [["inter-", "giữa các bên", "prefix"], ["nat", "sinh ra, dân tộc (Latin nasci)", "root"], ["-ional", "thuộc về (adj)", "suffix"]], logic: "Diễn ra giữa nhiều quốc gia với nhau → quốc tế.", cognates: ["nation", "national", "multinational", "native", "innate"] },
    "multinational": { parts: [["multi-", "nhiều", "prefix"], ["nat", "quốc gia (nasci)", "root"], ["-ional", "tính từ", "suffix"]], logic: "Hoạt động trải rộng trên nhiều quốc gia → đa quốc gia.", cognates: ["international", "nation", "multicultural"] },
    "overwhelming": { parts: [["over-", "tràn ngập lên trên", "prefix"], ["whelm", "nhấn chìm, phủ trùm", "root"], ["-ing", "tính từ chủ động", "suffix"]], logic: "Mạnh đến mức bao trùm, lấn át hoàn toàn → áp đảo, choáng ngợp.", cognates: ["overwhelm", "overwhelmingly"] },
    "undermine": { parts: [["under-", "bên dưới", "prefix"], ["mine", "đào hầm mỏ", "root"]], logic: "Đào rỗng phần chân nền bên dưới cho công trình suy yếu → làm suy yếu dần.", cognates: ["underestimate", "underdeveloped"] },
    "outweigh": { parts: [["out-", "vượt trội hơn", "prefix"], ["weigh", "cân nặng", "root"]], logic: "Nặng ký hơn trên bàn cân so sánh → vượt trội hơn (lợi ích vượt trội bất lợi).", cognates: ["outperform", "outnumber", "weight"] }
  };

  // Strict false-positive blocklist: common non-Latin/Anglo-Saxon or deceptive words
  // that look like prefix+root+suffix by accident and MUST NOT be falsely split.
  const BLOCKLIST = new Set([
    "understand", "understood", "deadline", "industry", "industrial", "hospital", "mother", "father", "brother", "sister", "daughter",
    "carpet", "island", "butter", "water", "winter", "summer", "silver", "letter", "better", "matter", "number", "member",
    "finger", "dinner", "corner", "danger", "garden", "market", "master", "person", "reason", "season", "prison", "lesson",
    "button", "cotton", "bottom", "common", "custom", "system", "listen", "happen", "candle", "handle", "sample", "simple",
    "temple", "purple", "circle", "muscle", "uncle", "angle", "jungle", "single", "double", "trouble", "couple", "people",
    "apple", "bottle", "battle", "cattle", "little", "middle", "riddle", "needle", "noodle", "puzzle", "basket", "blanket",
    "bucket", "jacket", "pocket", "rocket", "socket", "ticket", "wallet", "hammer", "ladder", "shoulder", "window", "shadow",
    "pillow", "yellow", "fellow", "hollow", "follow", "borrow", "sorrow", "tomorrow", "narrow", "arrow", "sparrow", "husband",
    "thousand", "monkey", "donkey", "turkey", "journey", "money", "honey", "funny", "sunny", "penny", "sorry", "worry",
    "carry", "marry", "berry", "ferry", "merry", "cherry", "hurry", "belly", "jelly", "rally", "valley", "alley", "trolley",
    "family", "ugly", "silly", "only", "early", "daily", "never", "ever", "every", "after", "under", "over", "other", "another",
    "together", "weather", "whether", "feather", "leather", "bother", "rather", "gather", "either", "neither", "further",
    "farther", "onion", "canyon", "ribbon", "carbon", "dragon", "wagon", "bacon", "lemon", "melon", "demon", "salmon",
    "apron", "iron", "icon", "acorn", "target", "budget", "gadget", "puppet", "trumpet", "buffet", "ballet", "bullet",
    "carrot", "parrot", "chariot", "pilot", "pivot", "ballot", "robot", "depot", "sugar", "cigar", "guitar", "collar",
    "dollar", "pillar", "cellar", "butter", "gutter", "shutter", "clutter", "flutter", "mutter", "stutter", "whisper",
    "thunder", "wonder", "blunder", "plunder", "wander", "slender", "tender", "gender", "render", "vendor", "sensor",
    "forest", "honest", "modest", "harvest", "earnest", "interest", "protest", "contest", "student", "parent", "moment",
    "talent", "silent", "violent", "client", "orient", "garment", "element", "cement", "ferment", "segment", "pigment",
    "orange", "strange", "change", "range", "angel", "anger", "hunger", "linger", "singer", "ginger", "trigger", "bigger",
    "copper", "pepper", "proper", "paper", "super", "upper", "supper", "rubber", "timber", "chamber", "plumbing", "plumber",
    "answer", "shower", "flower", "power", "tower", "lower", "slower", "drawer", "lawyer", "player", "prayer", "layer",
    "coffee", "toffee", "degree", "agree", "referee", "committee", "guarantee", "employee", "trainee", "engine", "imagine",
    "machine", "magazine", "routine", "cuisine", "vaccine", "medicine", "doctrine", "famine", "examine", "determine",
    "morning", "evening", "nothing", "something", "anything", "everything", "wedding", "pudding", "building", "ceiling",
    "feeling", "meaning", "warning", "learning", "earning", "turning", "burning", "running", "winning", "beginning",
    "kitchen", "chicken", "garden", "burden", "sudden", "hidden", "wooden", "golden", "broken", "spoken", "written",
    "driven", "given", "forgiven", "forgotten", "rotten", "bitten", "kittens", "mitten", "written", "flatten", "threaten",
    "brighten", "tighten", "lighten", "frighten", "shorten", "soften", "often", "listen", "glisten", "moisten", "fasten",
    "hasten", "castle", "whistle", "bristle", "thistle", "wrestle", "nestle", "bustle", "hustle", "rustle", "muscle",
    "bicycle", "icicle", "article", "particle", "vehicle", "miracle", "obstacle", "spectacle", "chronicle", "pinnacle",
    "animal", "mineral", "general", "several", "federal", "funeral", "liberal", "literal", "natural", "neutral", "central",
    "capital", "digital", "medical", "musical", "optical", "physical", "typical", "vertical", "critical", "chemical",
    "practical", "tropical", "classical", "clinical", "cynical", "ethical", "logical", "magical", "radical", "tactical",
    "english", "british", "spanish", "polish", "finish", "punish", "vanish", "banish", "furnish", "garnish", "tarnish",
    "flourish", "nourish", "cherish", "perish", "relishes", "publish", "establish", "accomplish", "distinguish", "extinguish",
    "country", "century", "factory", "history", "mystery", "victory", "battery", "gallery", "grocery", "jewelry", "laundry",
    "library", "lottery", "machinery", "memory", "mercury", "nursery", "pottery", "robbery", "scenery", "slavery", "surgery",
    "theory", "therapy", "tragedy", "academy", "anatomy", "balcony", "company", "destiny", "economy", "harmony", "journey",
    "penalty", "poverty", "privacy", "quality", "reality", "royalty", "society", "variety", "warranty", "anxiety", "charity",
    "clarity", "density", "dignity", "gravity", "loyalty", "novelty", "obesity", "utility", "ability", "agility", "brutality",
    "holiday", "birthday", "weekday", "weekend", "today", "tonight", "yesterday", "already", "always", "almost", "although",
    "because", "between", "without", "within", "against", "towards", "through", "thought", "brought", "bought", "caught",
    "taught", "fought", "sought", "daughter", "laughter", "slaughter", "quarter", "shelter", "chapter", "character", "theater",
    "theatre", "weather", "measure", "pleasure", "treasure", "leisure", "feature", "creature", "picture", "mixture", "fixture",
    "texture", "lecture", "gesture", "posture", "moisture", "pasture", "capture", "rapture", "rupture", "venture", "century",
    "kitchen", "service", "surface", "office", "police", "notice", "practice", "justice", "invoice", "advice", "device",
    "choice", "voice", "noise", "poise", "poison", "prison", "person", "lesson", "reason", "season", "treason", "crimson",
    "balance", "distance", "instance", "substance", "entrance", "guidance", "romance", "finance", "advance", "enhance",
    "science", "silence", "patience", "audience", "evidence", "sentence", "presence", "absence", "essence", "license",
    "defense", "offense", "expense", "response", "promise", "premise", "purpose", "suppose", "propose", "dispose", "compose",
    "disease", "release", "increase", "decrease", "purchase", "database", "showcase", "suitcase", "staircase", "briefcase",
    "archive", "receive", "believe", "achieve", "relieve", "deceive", "perceive", "conceive", "survive", "revive", "arrive",
    "derive", "deprive", "forgive", "massive", "passive", "active", "native", "motive", "festive", "captive", "furtive",
    "airport", "passport", "support", "report", "import", "export", "resort", "escort", "comfort", "effort", "airport",
    "project", "subject", "object", "reject", "inject", "collect", "connect", "correct", "protect", "respect", "inspect",
    "suspect", "expect", "aspect", "effect", "affect", "defect", "infect", "detect", "select", "elect", "neglect", "reflect",
    "perfect", "direct", "predict", "verdict", "addict", "conflict", "inflict", "afflict", "restrict", "district", "strict"
  ]);

  // Wait: Notice curated overrides take precedence over BLOCKLIST! Remove any true Latin words from BLOCKLIST
  // so only genuine false-splits remain blocked!
  const TRUE_LATIN_KEEP = [
    "interest","protest","contest","segment","hospital","predict","verdict","conflict","inflict","afflict","restrict",
    "district","project","subject","object","reject","inject","collect","connect","correct","protect","respect","inspect",
    "suspect","expect","aspect","effect","affect","defect","infect","detect","select","neglect","reflect","direct",
    "support","report","import","export","comfort","effort","survive","revive","deprive","receive","perceive","conceive",
    "deceive","achieve","relieve","archive","science","audience","evidence","presence","absence","essence","expense",
    "response","propose","dispose","compose","increase","decrease","finance","advance","enhance","substance","distance",
    "balance","justice","invoice","practice","capture","venture","gesture","texture","lecture","mixture","measure",
    "character","industrial","industry","ability","clarity","density","dignity","gravity","novelty","obesity","utility",
    "charity","privacy","quality","reality","society","variety","economy","harmony","company","anatomy","academy",
    "tragedy","therapy","theory","surgery","memory","library","victory","history","century","publish","establish",
    "accomplish","distinguish","extinguish","nourish","vanish","banish","punish","radical","logical","ethical","clinical",
    "tropical","practical","chemical","critical","vertical","typical","physical","optical","medical","digital","capital",
    "central","neutral","natural","literal","liberal","federal","general","mineral","animal","chronicle","spectacle",
    "obstacle","miracle","vehicle","particle","article","bicycle","determine","examine","doctrine","medicine","vaccine",
    "employee","committee","guarantee","referee","degree","agree","vendor","sensor","gender","render","modern","system",
    "prison","reason","person","master","danger","member","number","simple","temple","circle","single","double","couple",
    "hospital"
  ];
  // Keep truly deceptive words blocked; remove valid decomposable Latin ones EXCEPT deceptive ones like hospital/industry/understand/number/member/simple/master/person/reason/prison/danger/gender/render/system
  const DECEPTIVE_KEEP_BLOCKED = new Set([
    "understand","understood","industry","industrial","hospital","mother","father","brother","sister","daughter",
    "carpet","island","butter","water","winter","summer","silver","letter","better","matter","number","member",
    "finger","dinner","corner","danger","garden","market","master","person","reason","season","prison","lesson",
    "button","cotton","bottom","common","custom","system","listen","happen","candle","handle","sample","simple",
    "temple","purple","circle","muscle","uncle","angle","jungle","single","double","trouble","couple","people",
    "apple","bottle","battle","cattle","little","middle","riddle","needle","noodle","puzzle","basket","blanket",
    "bucket","jacket","pocket","rocket","socket","ticket","wallet","hammer","ladder","shoulder","window","shadow",
    "pillow","yellow","fellow","hollow","follow","borrow","sorrow","tomorrow","narrow","arrow","sparrow","husband",
    "thousand","monkey","donkey","turkey","journey","money","honey","funny","sunny","penny","sorry","worry",
    "carry","marry","berry","ferry","merry","cherry","hurry","belly","jelly","rally","valley","alley","trolley",
    "family","ugly","silly","only","early","daily","never","ever","every","after","under","over","other","another",
    "together","weather","whether","feather","leather","bother","rather","gather","either","neither","further",
    "farther","onion","canyon","ribbon","carbon","dragon","wagon","bacon","lemon","melon","demon","salmon",
    "apron","iron","icon","acorn","target","budget","gadget","puppet","trumpet","buffet","ballet","bullet",
    "carrot","parrot","chariot","pilot","pivot","ballot","robot","depot","sugar","cigar","guitar","collar",
    "dollar","pillar","cellar","gutter","shutter","clutter","flutter","mutter","stutter","whisper","thunder",
    "wonder","blunder","plunder","wander","slender","tender","copper","pepper","proper","paper","upper","supper",
    "rubber","timber","chamber","plumber","answer","shower","flower","power","tower","lower","drawer","lawyer",
    "player","prayer","layer","coffee","toffee","kitchen","chicken","burden","sudden","hidden","wooden","golden",
    "broken","spoken","written","driven","given","rotten","bitten","mitten","castle","whistle","bristle","thistle",
    "wrestle","nestle","bustle","hustle","rustle","orange","strange","change","range","angel","anger","hunger",
    "linger","singer","ginger","trigger","bigger","holiday","birthday","weekday","weekend","today","tonight",
    "yesterday","already","always","almost","although","because","between","without","within","against","towards",
    "through","thought","brought","bought","caught","taught","fought","sought","laughter","slaughter","quarter",
    "shelter","chapter","theater","theatre","poison","crimson","morning","evening","nothing","something","anything",
    "everything","wedding","pudding","building","ceiling","feeling","meaning","warning","learning","earning",
    "turning","burning","running","winning","beginning","english","british","spanish","polish","finish","country",
    "factory","mystery","battery","gallery","grocery","jewelry","laundry","lottery","pottery","robbery","scenery",
    "slavery","balcony","destiny","penalty","poverty","royalty","anxiety","loyalty","brutality","agility","surface",
    "office","notice","advice","device","choice","voice","noise","poise","machine","magazine","routine","cuisine",
    "famine","engine","garment","cement","pigment","talent","silent","client","moment","parent","student","forest",
    "honest","modest","harvest","earnest","airport","passport","resort","escort","gender","render","vendor"
  ]);
  BLOCKLIST.clear();
  DECEPTIVE_KEEP_BLOCKED.forEach(w => BLOCKLIST.add(w));

  // Build fast lookup maps
  const PREFIX_LIST = [];
  for (const [canon, forms, vi, en, examples] of PREFIX_ROWS) {
    for (const f of forms) {
      PREFIX_LIST.push({ form: f, canon, vi, en, examples });
    }
  }
  // Sort longest form first so "counter-" matches before "con-", "inter-" before "in-"
  PREFIX_LIST.sort((a, b) => b.form.length - a.form.length);

  const ROOT_MAP = Object.create(null);
  const ROOT_LIST = [];
  for (const [id, forms, origin, vi, en, cognates] of ROOT_ROWS) {
    const obj = { id, forms, origin, vi, en, cognates };
    for (const f of forms) {
      if (f.length >= 3) {
        if (!ROOT_MAP[f]) ROOT_MAP[f] = obj;
        ROOT_LIST.push({ form: f, root: obj });
      }
    }
  }
  ROOT_LIST.sort((a, b) => b.form.length - a.form.length);

  const SUFFIX_LIST = SUFFIX_ROWS.map(([s, pos, vi]) => ({
    form: s.slice(1),
    label: s,
    pos,
    vi
  })).sort((a, b) => b.form.length - a.form.length);

  function matchRootExactOrStem(stem) {
    if (!stem || stem.length < 3) return null;
    if (ROOT_MAP[stem]) return { form: stem, root: ROOT_MAP[stem] };
    // Try adding silent 'e' or stripping trailing vowel linking letter ('i','o','e','a','u')
    if (ROOT_MAP[stem + "e"]) return { form: stem + "e", root: ROOT_MAP[stem + "e"] };
    if (stem.length >= 4 && /[aeiou]$/.test(stem) && ROOT_MAP[stem.slice(0, -1)]) {
      return { form: stem.slice(0, -1), root: ROOT_MAP[stem.slice(0, -1)] };
    }
    // Doubled final consonant before suffix (e.g., "mit" -> "mitt" in "transmitting")
    if (stem.length >= 4 && stem[stem.length - 1] === stem[stem.length - 2] && ROOT_MAP[stem.slice(0, -1)]) {
      return { form: stem.slice(0, -1), root: ROOT_MAP[stem.slice(0, -1)] };
    }
    return null;
  }

  function stripSuffixes(str) {
    const found = [];
    let cur = str;
    for (let pass = 0; pass < 2; pass++) {
      let matched = null;
      for (const sf of SUFFIX_LIST) {
        if (cur.length - sf.form.length < 3) continue;
        if (cur.endsWith(sf.form)) {
          matched = sf;
          cur = cur.slice(0, -sf.form.length);
          // Handle i -> y restoration for -ness/-ly/-ful/-less/-ment if needed
          break;
        }
      }
      if (!matched) break;
      found.unshift(matched);
    }
    return { stem: cur, suffixes: found };
  }

  function analyzeSingleWord(rawWord) {
    const clean = String(rawWord || "")
      .replace(/\s*\([^)]*\)\s*/g, "")
      .trim()
      .toLowerCase();
    if (!clean || !/^[a-z-]{4,36}$/.test(clean)) return null;

    // 1. Hand-curated exact match (100% precision)
    if (CURATED[clean]) {
      const c = CURATED[clean];
      return {
        word: clean,
        confidence: "curated",
        parts: c.parts,
        logic: c.logic,
        cognates: (c.cognates || []).filter(x => x !== clean)
      };
    }

    // 2. Blocklist check (zero false positives)
    if (BLOCKLIST.has(clean)) return null;
    // Short words (< 5 letters) rarely decompose meaningfully unless curated
    const wordNoHyphen = clean.replace(/-/g, "");
    if (wordNoHyphen.length < 5) return null;

    // 3. Try hyphenated word prefix (e.g. "co-founder", "non-profit", "self-esteem", "multi-task")
    if (clean.includes("-")) {
      const segs = clean.split("-").filter(Boolean);
      if (segs.length === 2) {
        const pf = PREFIX_LIST.find(p => p.form === segs[0]);
        if (pf && segs[1].length >= 3) {
          const rMatch = matchRootExactOrStem(segs[1]) || matchRootExactOrStem(stripSuffixes(segs[1]).stem);
          const parts = [[pf.canon, pf.vi, "prefix"]];
          if (rMatch) {
            parts.push([rMatch.form, rMatch.root.vi + " (" + rMatch.root.origin + ")", "root"]);
            const sf = stripSuffixes(segs[1]).suffixes;
            sf.forEach(s => parts.push([s.label, s.vi, "suffix"]));
          } else {
            parts.push([segs[1], "từ gốc ghép", "root"]);
          }
          return {
            word: clean,
            confidence: "high",
            parts,
            logic: `Tiền tố "${pf.canon}" (${pf.vi}) kết hợp với "${segs[1]}".`,
            cognates: rMatch ? (rMatch.root.cognates || []).filter(x => x !== clean).slice(0, 5) : (pf.examples || []).filter(x => x !== clean).slice(0, 4)
          };
        }
      }
      return null;
    }

    // 4. Structured morphological search: [0..2 Prefixes] + [Exact Latin/Greek Root] + [0..2 Suffixes]
    // Require a verified ROOT_MAP match so we never invent bogus roots!
    const candidates = [];

    const ALLOWED_OUTER_2PF = new Set([
      "un-", "in-", "non-", "re-", "de-", "dis-", "over-", "under-",
      "pre-", "post-", "mis-", "inter-", "sub-", "super-", "anti-", "counter-"
    ]);
    const NOISY_PF2_FORMS = new Set(["se", "ad", "ab", "ob", "di", "bi", "ex", "en"]);

    function tryRootAndSuffixes(rest, pfList) {
      if (!rest || rest.length < 3) return;
      const pfLenSum = pfList.reduce((s, p) => s + p.form.length, 0);
      const isDoublePf = pfList.length >= 2;
      const minDirectRootLen = isDoublePf ? 4 : 3;

      // Exact root with no suffix
      const direct = matchRootExactOrStem(rest);
      if (direct && direct.form.length >= minDirectRootLen && (direct.form.length >= 4 || pfLenSum >= 2)) {
        candidates.push({
          score: direct.form.length * 10 + pfLenSum * 4 + 22,
          prefixes: pfList,
          rootMatch: direct,
          suffixes: []
        });
      }

      // Root + Suffixes
      const { stem, suffixes } = stripSuffixes(rest);
      if (suffixes.length && stem.length >= 3) {
        const rm = matchRootExactOrStem(stem);
        if (rm && (!isDoublePf || rm.form.length >= 4) && (rm.form.length >= 4 || (rm.form.length === 3 && pfLenSum >= 2))) {
          candidates.push({
            score: rm.form.length * 10 + pfLenSum * 4 + suffixes.length * 6,
            prefixes: pfList,
            rootMatch: rm,
            suffixes
          });
        }
      }
    }

    // 4a. 1 Prefix (and 2 Stacked Prefixes, e.g. un+pre+dict+able, de+con+struct, re+con+struct)
    for (const pf1 of PREFIX_LIST) {
      if (!clean.startsWith(pf1.form)) continue;
      if (pf1.form.length === 1 && clean.length < 6) continue;
      const rest1 = clean.slice(pf1.form.length);
      if (rest1.length < 3) continue;

      tryRootAndSuffixes(rest1, [pf1]);

      if (rest1.length >= 6 && pf1.form.length >= 2 && ALLOWED_OUTER_2PF.has(pf1.canon)) {
        for (const pf2 of PREFIX_LIST) {
          if (pf2.form.length < 2 || !rest1.startsWith(pf2.form)) continue;
          if (NOISY_PF2_FORMS.has(pf2.form)) continue;
          if (pf2.canon === pf1.canon) continue;
          const rest2 = rest1.slice(pf2.form.length);
          if (rest2.length < 4) continue;
          tryRootAndSuffixes(rest2, [pf1, pf2]);
        }
      }
    }

    // 4b. Root + Suffixes (no prefix) — require root length >= 4 to avoid accidental 3-letter matches
    const { stem: noPfStem, suffixes: noPfSuffixes } = stripSuffixes(clean);
    if (noPfSuffixes.length && noPfStem.length >= 4) {
      const rm = matchRootExactOrStem(noPfStem);
      if (rm && rm.form.length >= 4) {
        candidates.push({
          score: rm.form.length * 10 + noPfSuffixes.length * 5,
          prefixes: [],
          rootMatch: rm,
          suffixes: noPfSuffixes
        });
      }
    }

    // 4c. Compound Greek/Latin Root + Root (e.g., "bibliography", "anthropology", "democracy", "photovoltaic")
    if (!candidates.length && clean.length >= 7) {
      const { stem: cmpStem, suffixes: cmpSuffixes } = stripSuffixes(clean);
      const target = cmpStem.length >= 6 ? cmpStem : clean;
      for (const r1 of ROOT_LIST) {
        if (r1.form.length < 3 || !target.startsWith(r1.form)) continue;
        let tail = target.slice(r1.form.length);
        if (tail.startsWith("o") || tail.startsWith("i")) tail = tail.slice(1);
        if (tail.length < 3) continue;
        const r2 = matchRootExactOrStem(tail);
        if (r2 && r2.form.length >= 3 && r1.root.id !== r2.root.id) {
          const parts = [
            [r1.form, `${r1.root.vi} (${r1.root.origin})`, "root"],
            [r2.form, `${r2.root.vi} (${r2.root.origin})`, "root"]
          ];
          if (cmpStem.length >= 6) cmpSuffixes.forEach(s => parts.push([s.label, s.vi, "suffix"]));
          const cognates = Array.from(new Set([...(r1.root.cognates || []), ...(r2.root.cognates || [])])).filter(x => x !== clean).slice(0, 6);
          return {
            word: clean,
            confidence: "high",
            parts,
            logic: `Ghép 2 gốc "${r1.form}" (${r1.root.vi}) + "${r2.form}" (${r2.root.vi}).`,
            cognates
          };
        }
      }
    }

    if (!candidates.length) return null;
    candidates.sort((a, b) => b.score - a.score);
    const best = candidates[0];
    const parts = [];
    best.prefixes.forEach(pf => parts.push([pf.form + "-", pf.vi, "prefix"]));
    parts.push([best.rootMatch.form, `${best.rootMatch.root.vi} (${best.rootMatch.root.origin})`, "root"]);
    best.suffixes.forEach(s => parts.push([s.label, s.vi, "suffix"]));

    const logicPieces = [];
    if (best.prefixes.length) {
      best.prefixes.forEach(pf => logicPieces.push(`Tiền tố "${pf.form}-" (${pf.vi})`));
    }
    logicPieces.push(`gốc "${best.rootMatch.form}" (${best.rootMatch.root.vi})`);
    if (best.suffixes.length) {
      const lastS = best.suffixes[best.suffixes.length - 1];
      logicPieces.push(`hậu tố "${lastS.label}" (${lastS.pos})`);
    }
    const cognates = (best.rootMatch.root.cognates || []).filter(x => x !== clean).slice(0, 6);

    return {
      word: clean,
      confidence: best.rootMatch.form.length >= 4 ? "high" : "medium",
      parts,
      logic: logicPieces.join(" + ") + ".",
      cognates
    };
  }

  /**
   * Public analyzer: supports both single word and multi-word collocation/phrase.
   * For a single word -> returns breakdown object or null.
   * For a multi-word phrase -> returns { isPhrase: true, word, items: [analyzeSingleWord(w)...] } or null if none found.
   */
  function analyze(rawInput) {
    const cleaned = String(rawInput || "").replace(/\s*\([^)]*\)\s*/g, "").trim();
    if (!cleaned) return null;
    const tokens = cleaned.split(/\s+/).filter(Boolean);
    if (tokens.length === 1) {
      return analyzeSingleWord(tokens[0]);
    }
    const STOP = new Set(["the","a","an","of","in","on","at","to","for","with","by","from","into","onto","out","up","down","off","over","under","and","or","but","be","is","are","was","were","as","than","one's","sb","sth","someone","something"]);
    const seen = new Set();
    const items = [];
    for (const tok of tokens) {
      const w = tok.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, "").toLowerCase();
      if (!w || w.length < 4 || STOP.has(w) || seen.has(w)) continue;
      seen.add(w);
      const res = analyzeSingleWord(w);
      if (res) items.push(res);
    }
    if (!items.length) return null;
    return { isPhrase: true, word: cleaned, items };
  }

  global.LP_WORD_ROOTS_DATA = {
    version: "1.0",
    PREFIX_COUNT: PREFIX_ROWS.length,
    ROOT_COUNT: ROOT_ROWS.length,
    SUFFIX_COUNT: SUFFIX_ROWS.length,
    CURATED_COUNT: Object.keys(CURATED).length,
    BLOCKLIST_COUNT: BLOCKLIST.size,
    PREFIXES: PREFIX_ROWS,
    ROOTS: ROOT_ROWS,
    SUFFIXES: SUFFIX_ROWS,
    CURATED: CURATED,
    BLOCKLIST: BLOCKLIST,
    analyze: analyze
  };
})(window);
