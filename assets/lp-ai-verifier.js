/**
 * LinguaPath AI Output Verification Layer (LPAIVerifier) — v1.0
 * 3-Tier Hybrid Architecture for IELTS Writing & Speaking:
 *   Tier 1: Deterministic Linguistic & Rubric Analyzer (0ms local, zero API key)
 *   Tier 2: Optional Rate-Limited Cloudflare Worker Proxy / Judge Passkey
 *   Tier 3: BYOK Gemini / OpenRouter + Mandatory Quote-Grounding & Band Sanity Guard
 *
 * Designed for TLU AI Challenge 2027 (AI Depth, Output Verification & Academic Integrity).
 * Pure Vanilla JS, zero external dependencies, UMD-compatible (Browser + Node.js).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LPAIVerifier = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var STORAGE_KEYS = {
    apiKey: 'lp_speaking_gemini_key_v1',
    proxyUrl: 'lp_ai_proxy_url_v1',
    judgePasskey: 'lp_ai_judge_passkey_v1',
    model: 'lp_ai_verifier_model_v1',
    baseUrl: 'lp_ai_base_url_v1',
    quotaCache: 'lp_ai_quota_cache_v1',
    byokUsage: 'lp_ai_byok_usage_v1',
    byokDailyTokenBudget: 'lp_ai_byok_daily_tokens_v1'
  };
  var DEFAULT_WRITING_TOKENS_AVG = 4800;
  var DEFAULT_SAMPLE_TOKENS_AVG = 2400;
  var DEFAULT_PROXY_DAILY_NEURONS = 10000;
  var DEFAULT_PROXY_DAILY_TOKENS_REF = 184615;

  var DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';
  var DEFAULT_OPENAI_MODEL = 'gpt-4o-mini';
  var GEMINI_FALLBACK_CHAIN = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-3.5-flash-lite'];
  var MODEL_PRESETS = [
    { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Mặc định)', provider: 'gemini' },
    { id: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash-Lite (Nhanh)', provider: 'gemini' },
    { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro (Chuyên sâu)', provider: 'gemini' },
    { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite', provider: 'gemini' },
    { id: 'gpt-4o-mini', label: 'GPT-4o Mini (OpenAI / OpenRouter)', provider: 'openai' },
    { id: 'gpt-4.1-mini', label: 'GPT-4.1 Mini (OpenAI / OpenRouter)', provider: 'openai' }
  ];
  var DEFAULT_PROXY_URL = 'https://linguapath-ai-proxy.hoangtheanh398.workers.dev';

  function normalizeProxyUrl(url) {
    return String(url || '').trim().replace(/\/+$/, '');
  }

  function isSafeAiBaseUrl(url) {
    var s = String(url || '').trim();
    if (!s) return false;
    return /^https:\/\//i.test(s) || /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/i.test(s);
  }

  function canUseProxy(proxyUrl, judgePasskey) {
    var cleanUrl = normalizeProxyUrl(proxyUrl);
    if (!cleanUrl) return false;
    if (String(judgePasskey || '').trim()) return true;
    return cleanUrl !== normalizeProxyUrl(DEFAULT_PROXY_URL);
  }

  // IELTS Writing Public Band Descriptors (2023+ revised) — Band 4 to 9
  var OFFICIAL_WRITING_DESCRIPTORS = {
    ta: {
      4: 'Attempts to address the task, but does not cover all key features/bullet points. The format may be inappropriate. Fails to clearly identify key trends or presents inaccurate/irrelevant details.',
      5: 'Generally addresses the task; the format may be inappropriate in places. Recounts detail mechanically with no clear overview, or presents data inadequately without clear comparison.',
      6: 'Addresses the requirements of the task. Presents an overview with information appropriately selected, though some key details may be missing, over-generalised, or slightly inaccurate.',
      7: 'Covers the requirements of the task. Presents a clear overview of main trends, differences or stages, and clearly highlights key features, though details could be more fully extended.',
      8: 'Covers all requirements of the task sufficiently. Presents, highlights and illustrates key features/bullet points clearly and appropriately, with no irrelevant speculation.',
      9: 'All the requirements of the task are fully and appropriately satisfied. Presents a fully developed response with clear overview and precise selection of key features.'
    },
    tr: {
      4: 'Responds to the task only in a minimal way or the answer is tangential. The position is unclear and main ideas are difficult to identify or largely unsupported.',
      5: 'Expresses a position, but development is not always clear and there may be no conclusions drawn. Addresses the task only partially; main ideas are limited and insufficiently developed.',
      6: 'Addresses all parts of the prompt, although some parts may be more fully covered than others. Presents a relevant position, though conclusions may become unclear or repetitive and ideas inadequately developed.',
      7: 'Addresses all parts of the prompt and presents a clear position throughout. Main ideas are extended and supported, though there may be a tendency to over-generalise or lack full focus.',
      8: 'Sufficiently addresses all parts of the prompt. Presents a well-developed response to the question with relevant, extended and well-supported ideas.',
      9: 'The prompt is appropriately and sufficiently explored in depth. Presents a clear, fully developed position with relevant, fully extended and well-supported ideas.'
    },
    cc: {
      4: 'Information and ideas are not arranged coherently and there is no clear progression. Uses some basic cohesive devices, but these may be inaccurate or repetitive; paragraphing may be absent.',
      5: 'Organisation is evident, though not wholly logical and lacks overall progression. Makes inadequate, inaccurate or over-use of cohesive devices; paragraphing may be inadequate or missing.',
      6: 'Arranges information and ideas coherently and there is a clear overall progression. Uses cohesive devices effectively, but cohesion within and/or between sentences may be faulty or mechanical.',
      7: 'Logically organises information and ideas with clear progression throughout. Uses a range of cohesive devices appropriately although there may be some under-/over-use, and each paragraph has a clear central topic.',
      8: 'Sequences information and ideas logically and manages all aspects of cohesion well. Uses paragraphing sufficiently and appropriately.',
      9: 'Message can be followed effortlessly. Cohesion is used in such a way that it very rarely attracts attention, and any lapses in coherence or cohesion are minimal.'
    },
    lr: {
      4: 'Uses only basic vocabulary which may be used repetitively or inappropriately for the task. Has limited control of word formation and/or spelling, causing noticeable strain for the reader.',
      5: 'Uses a limited range of vocabulary, minimally adequate for the task. Makes noticeable errors in spelling and/or word formation that may cause some difficulty for the reader.',
      6: 'Uses an adequate range of vocabulary for the task. Attempts to use less common vocabulary but with some inaccuracy; makes some errors in spelling and/or word formation without impeding communication.',
      7: 'Uses a sufficient range of vocabulary to allow some flexibility and precision. Uses less common lexical items with some awareness of style and collocation, though occasional errors in word choice or spelling occur.',
      8: 'Uses a wide range of vocabulary fluently and flexibly to convey precise meanings. Skilfully uses uncommon lexical items with only occasional inaccuracies in word choice and collocation; errors in spelling are rare.',
      9: 'Full flexibility and precise use are widely evident. Uses a wide range of vocabulary with very natural and sophisticated control of lexical features; rare minor errors occur only as slips.'
    },
    gra: {
      4: 'Uses only a very limited range of structures with only rare use of subordinate clauses. Some structures are accurate, but errors predominate and punctuation is often faulty.',
      5: 'Uses only a limited range of structures. Attempts complex sentences, but these tend to be less accurate than simple sentences; frequent grammatical errors and faulty punctuation cause difficulty.',
      6: 'Uses a mix of simple and complex sentence forms. Makes some errors in grammar and punctuation, but these rarely reduce communication.',
      7: 'Uses a variety of complex structures. Produces frequent error-free sentences and has good control of grammar and punctuation, though a few errors may persist.',
      8: 'Uses a wide range of structures flexibly. The majority of sentences are error-free, with only very occasional unsystematic errors or minor inappropriacies.',
      9: 'Uses a wide range of structures with full flexibility and accuracy; rare minor errors occur only as slips.'
    }
  };

  function getOfficialBandDescriptor(criterionKey, bandScore, taskType) {
    var k = String(criterionKey || '').toLowerCase();
    var lookupKey = (k === 'ta' || (k === 'tr' && taskType === 'task1')) ? 'ta' : (OFFICIAL_WRITING_DESCRIPTORS[k] ? k : 'tr');
    var num = Number(bandScore);
    var bandInt = isFinite(num) && num > 0 ? Math.max(4, Math.min(9, Math.floor(num))) : 5;
    var nextBandInt = Math.min(9, bandInt + 1);
    var isHalfBand = isFinite(num) && (num % 1) >= 0.25;
    var labels = {
      ta: { en: 'Task Achievement', vi: 'Đáp ứng yêu cầu đề (Task 1)' },
      tr: { en: 'Task Response', vi: 'Đáp ứng yêu cầu đề (Task 2)' },
      cc: { en: 'Coherence & Cohesion', vi: 'Mạch lạc & Liên kết' },
      lr: { en: 'Lexical Resource', vi: 'Vốn từ vựng' },
      gra: { en: 'Grammatical Range & Accuracy', vi: 'Ngữ pháp & Độ chính xác' }
    };
    return {
      key: lookupKey,
      bandInt: bandInt,
      nextBandInt: nextBandInt,
      isHalfBand: isHalfBand,
      labelEn: labels[lookupKey].en,
      labelVi: labels[lookupKey].vi,
      descriptorEn: OFFICIAL_WRITING_DESCRIPTORS[lookupKey][bandInt] || ''
    };
  }

  // IELTS Speaking Public Band Descriptors — Band 4 to 9
  var OFFICIAL_SPEAKING_DESCRIPTORS = {
    fc: {
      4: 'Cannot respond without noticeable pauses and may speak slowly, with frequent repetition and self-correction. Links basic sentences using repetitive simple connectives.',
      5: 'Usually maintains flow of speech, but uses repetition, self-correction and/or slow speech to keep going. May over-use certain connectives and discourse markers.',
      6: 'Is willing to speak at length, though may lose coherence at times due to occasional repetition, self-correction or hesitation. Uses a range of connectives and discourse markers but not always appropriately.',
      7: 'Speaks at length without noticeable effort or loss of coherence. May demonstrate language-related hesitation at times, or some repetition and/or self-correction. Uses a range of connectives and discourse markers with some flexibility.',
      8: 'Speaks fluently with only occasional repetition or self-correction; hesitation is usually content-related and only rarely to search for language. Develops topics coherently and appropriately.',
      9: 'Speaks fluently with only rare repetition or self-correction; any hesitation is content-related rather than to find words or grammar. Speaks coherently with fully appropriate cohesive features and develops topics fully.'
    },
    lr: {
      4: 'Is able to talk about familiar topics but can only convey basic meaning on unfamiliar topics and makes frequent errors in word choice. Rarely attempts paraphrase.',
      5: 'Manages to talk about familiar and unfamiliar topics but uses vocabulary with limited flexibility. Attempts to use paraphrase but with mixed success.',
      6: 'Has a wide enough vocabulary to discuss topics at length and make meaning clear in spite of inappropriacies. Generally paraphrases successfully.',
      7: 'Uses vocabulary resource flexibly to discuss a variety of topics. Uses some less common and idiomatic vocabulary and shows some awareness of style and collocation, with some inappropriate choices. Uses paraphrase effectively.',
      8: 'Uses a wide vocabulary resource readily and flexibly to convey precise meaning. Uses less common and idiomatic vocabulary skilfully, with occasional inaccuracies. Uses paraphrase effectively as required.',
      9: 'Uses vocabulary with full flexibility and precision in all topics. Uses idiomatic language naturally and accurately.'
    },
    gra: {
      4: 'Produces basic sentence forms and some correct simple sentences, but subordinate structures are rare. Errors are frequent and may lead to misunderstanding.',
      5: 'Produces basic sentence forms with reasonable accuracy. Uses a limited range of more complex structures, but these usually contain errors and may cause some comprehension problems.',
      6: 'Uses a mix of simple and complex structures, but with limited flexibility. May make frequent mistakes with complex structures, though these rarely cause comprehension problems.',
      7: 'Uses a range of complex structures with some flexibility. Frequently produces error-free sentences, though some grammatical mistakes persist.',
      8: 'Uses a wide range of structures flexibly. Produces a majority of error-free sentences with only very occasional inappropriacies or basic/non-systematic errors.',
      9: 'Uses a full range of structures naturally and appropriately. Produces consistently accurate structures apart from slips characteristic of native speaker speech.'
    },
    pr: {
      4: 'Uses a limited range of pronunciation features. Attempts to control features but lapses are frequent. Mispronunciations are frequent and cause some difficulty for the listener.',
      5: 'Shows all the positive features of Band 4 and some, but not all, of the positive features of Band 6.',
      6: 'Uses a range of pronunciation features with mixed control. Shows some effective use of features but this is not sustained. Can generally be understood throughout, though mispronunciation of individual words or sounds reduces clarity at times.',
      7: 'Shows all the positive features of Band 6 and some, but not all, of the positive features of Band 8.',
      8: 'Uses a wide range of pronunciation features. Sustains flexible use of features, with only occasional lapses. Is easy to understand throughout; L1 accent has minimal effect on intelligibility.',
      9: 'Uses a full range of pronunciation features with precision and subtlety. Sustains flexible use of features throughout and is effortless to understand.'
    }
  };

  function getOfficialSpeakingBandDescriptor(criterionKey, bandScore) {
    var k = String(criterionKey || '').toLowerCase();
    var lookupKey = OFFICIAL_SPEAKING_DESCRIPTORS[k] ? k : 'fc';
    var num = Number(bandScore);
    var bandInt = isFinite(num) && num > 0 ? Math.max(4, Math.min(9, Math.floor(num))) : 5;
    var nextBandInt = Math.min(9, bandInt + 1);
    var isHalfBand = isFinite(num) && (num % 1) >= 0.25;
    var labels = {
      fc: { en: 'Fluency & Coherence', vi: 'Độ trôi chảy & Mạch lạc' },
      lr: { en: 'Lexical Resource', vi: 'Vốn từ vựng' },
      gra: { en: 'Grammatical Range & Accuracy', vi: 'Ngữ pháp & Độ chính xác' },
      pr: { en: 'Pronunciation', vi: 'Phát âm' }
    };
    return {
      key: lookupKey,
      bandInt: bandInt,
      nextBandInt: nextBandInt,
      isHalfBand: isHalfBand,
      labelEn: labels[lookupKey].en,
      labelVi: labels[lookupKey].vi,
      descriptorEn: OFFICIAL_SPEAKING_DESCRIPTORS[lookupKey][bandInt] || ''
    };
  }

  // Curated Academic Word List (AWL) & Band 7.0-9.0 IELTS academic stems (open linguistic inventory)
  var AWL_WORDS = new Set([
    'abundant', 'academic', 'access', 'accessible', 'accommodate', 'accompany', 'accumulate', 'accurate',
    'achieve', 'achievement', 'acknowledge', 'acquire', 'adapt', 'adequate', 'adjacent', 'adjust',
    'administrate', 'administration', 'advocate', 'affect', 'aggregate', 'allocate', 'allocation',
    'alter', 'alternative', 'ambiguous', 'amend', 'analogy', 'analyse', 'analyze', 'analysis', 'annual',
    'anticipate', 'apparent', 'appreciate', 'approach', 'appropriate', 'approximate', 'arbitrary',
    'aspect', 'assemble', 'assess', 'assessment', 'assign', 'assist', 'assume', 'assumption', 'assure',
    'attain', 'attitude', 'attribute', 'authority', 'automate', 'automation', 'available', 'aware',
    'awareness', 'beneficial', 'benefit', 'bias', 'burden', 'capable', 'capacity', 'category', 'cease',
    'challenge', 'channel', 'circumstance', 'cite', 'clarify', 'coherent', 'cohesion', 'coincide',
    'collapse', 'commence', 'comment', 'commission', 'commit', 'commitment', 'commodity', 'communicate',
    'community', 'compatible', 'compensate', 'compile', 'complement', 'complex', 'complexity',
    'component', 'comprehensive', 'comprise', 'compute', 'conceive', 'concentrate', 'concept',
    'conclude', 'conclusion', 'concurrent', 'conduct', 'confer', 'confine', 'confirm', 'conflict',
    'conform', 'consent', 'consequence', 'consequent', 'consequently', 'considerable', 'consistent',
    'constitute', 'constrain', 'constraint', 'construct', 'consume', 'consumption', 'contemporary',
    'context', 'contract', 'contradict', 'contrary', 'contrast', 'contribute', 'contribution',
    'controversy', 'controversial', 'convene', 'convention', 'conventional', 'conversely', 'convert',
    'convince', 'cooperate', 'coordinate', 'core', 'corporate', 'correspond', 'crucial', 'cultivate',
    'cultural', 'cumulative', 'currency', 'cycle', 'debate', 'decade', 'decline', 'deduce', 'define',
    'definite', 'demonstrate', 'denote', 'deny', 'depress', 'derive', 'design', 'despite', 'detect',
    'deteriorate', 'detrimental', 'deviate', 'device', 'devote', 'differentiate', 'dimension',
    'diminish', 'discrete', 'discriminate', 'displace', 'display', 'dispose', 'distinct', 'distort',
    'distribute', 'distribution', 'diverse', 'diversity', 'document', 'domain', 'domestic', 'dominate',
    'dominant', 'downside', 'dramatic', 'dramatically', 'drawback', 'duration', 'dynamic', 'economic',
    'economy', 'ecosystem', 'educate', 'effective', 'efficiency', 'efficient', 'elaborate', 'element',
    'eliminate', 'emerge', 'emphasis', 'emphasise', 'emphasize', 'empirical', 'enable', 'encounter',
    'encourage', 'energy', 'enforce', 'enhance', 'enormous', 'ensure', 'entity', 'environment',
    'environmental', 'equate', 'equip', 'equivalent', 'erode', 'establish', 'estate', 'estimate',
    'ethic', 'ethical', 'ethnic', 'evaluate', 'evaluation', 'eventual', 'eventually', 'evident',
    'evidently', 'evolve', 'evolution', 'exacerbate', 'exceed', 'exclude', 'exhibit', 'expand',
    'expansion', 'expert', 'explicit', 'exploit', 'export', 'expose', 'exposure', 'external', 'extract',
    'facilitate', 'factor', 'feature', 'federal', 'fee', 'financial', 'finite', 'flexible', 'flexibility',
    'fluctuate', 'fluctuation', 'focus', 'formula', 'forthcoming', 'foundation', 'framework', 'function',
    'fund', 'fundamental', 'fundamentally', 'furthermore', 'generate', 'generation', 'global',
    'globalisation', 'globalization', 'govern', 'governance', 'grade', 'gradual', 'gradually', 'grant',
    'guarantee', 'guideline', 'hence', 'hierarchy', 'highlight', 'hypothesis', 'identical', 'identify',
    'ideology', 'ignorant', 'illustrate', 'image', 'immigrate', 'impact', 'implement', 'implementation',
    'implicate', 'implication', 'implicit', 'imply', 'impose', 'incentive', 'incidence', 'incline',
    'income', 'incorporate', 'index', 'indicate', 'indication', 'indispensable', 'individual', 'induce',
    'inevitable', 'inevitably', 'infer', 'infrastructure', 'inherent', 'inhibit', 'initial', 'initially',
    'initiate', 'initiative', 'injure', 'innovate', 'innovation', 'innovative', 'input', 'insert',
    'insight', 'inspect', 'instance', 'institute', 'institution', 'instruct', 'integral', 'integrate',
    'integration', 'integrity', 'intelligence', 'intense', 'interact', 'interaction', 'intermediate',
    'internal', 'interpret', 'interval', 'intervene', 'intervention', 'intrinsic', 'invest',
    'investigate', 'investment', 'invoke', 'involve', 'isolate', 'issue', 'justify', 'justification',
    'labour', 'labor', 'layer', 'lecture', 'legal', 'legislate', 'legislation', 'legitimate', 'levy',
    'liberal', 'licence', 'license', 'likewise', 'link', 'locate', 'logic', 'logical', 'maintain',
    'maintenance', 'major', 'majority', 'manipulate', 'manual', 'margin', 'marginal', 'mature',
    'maximise', 'maximize', 'mechanism', 'media', 'mediate', 'medical', 'medium', 'mental', 'method',
    'methodology', 'migrate', 'migration', 'military', 'minimal', 'minimise', 'minimize', 'minimum',
    'ministry', 'minor', 'minority', 'mitigate', 'mode', 'modify', 'monitor', 'moreover', 'motive',
    'mutual', 'negate', 'negative', 'neglect', 'network', 'neutral', 'nevertheless', 'nonetheless',
    'norm', 'normal', 'notable', 'notably', 'notion', 'nuclear', 'objective', 'obtain', 'obvious',
    'occupy', 'occur', 'occurrence', 'offset', 'ongoing', 'option', 'orient', 'outcome', 'output',
    'overall', 'overlap', 'overseas', 'overwhelming', 'panel', 'paradigm', 'paragraph', 'parallel',
    'parameter', 'paramount', 'participate', 'participation', 'partner', 'passive', 'perceive',
    'perception', 'percent', 'percentage', 'period', 'persist', 'persistent', 'perspective', 'phase',
    'phenomenon', 'philosophy', 'physical', 'plausible', 'policy', 'portion', 'pose', 'positive',
    'potential', 'potentially', 'practitioner', 'precede', 'precise', 'predict', 'predominant',
    'predominantly', 'preliminary', 'presume', 'previous', 'previously', 'primary', 'primarily',
    'prime', 'principal', 'principle', 'prior', 'prioritise', 'prioritize', 'priority', 'proceed',
    'process', 'professional', 'prohibit', 'project', 'proliferate', 'prominent', 'promote',
    'proportion', 'proportional', 'prospect', 'protocol', 'psychology', 'publication', 'publish',
    'purchase', 'pursue', 'qualitative', 'quantitative', 'radical', 'random', 'range', 'ratio',
    'rational', 'react', 'recover', 'recovery', 'refine', 'regime', 'region', 'regional', 'register',
    'regulate', 'regulation', 'reinforce', 'reject', 'relax', 'release', 'relevant', 'relevance',
    'reliable', 'reliability', 'reluctance', 'reluctant', 'rely', 'remove', 'require', 'requirement',
    'research', 'reside', 'resolve', 'resource', 'respond', 'response', 'restore', 'restrain',
    'restrict', 'restriction', 'retain', 'reveal', 'revenue', 'reverse', 'revise', 'revolution',
    'rigid', 'role', 'route', 'rural', 'scenario', 'schedule', 'scheme', 'scope', 'section', 'sector',
    'secure', 'security', 'seek', 'select', 'sequence', 'series', 'severe', 'shift', 'significant',
    'significantly', 'similar', 'simulate', 'simultaneous', 'site', 'so-called', 'sole', 'somewhat',
    'source', 'specific', 'specifically', 'specify', 'sphere', 'stable', 'stability', 'statistic',
    'statistical', 'status', 'straightforward', 'strategy', 'strategic', 'stress', 'structure',
    'structural', 'style', 'submit', 'subordinate', 'subsequent', 'subsequently', 'subsidy', 'subsidize',
    'substantial', 'substantially', 'substitute', 'successor', 'sufficient', 'sufficiently', 'sum',
    'summary', 'supplement', 'survey', 'survive', 'suspend', 'sustain', 'sustainable', 'sustainability',
    'symbol', 'target', 'task', 'technical', 'technique', 'technology', 'technological', 'temporary',
    'tense', 'terminate', 'text', 'theme', 'theory', 'theoretical', 'thereby', 'therefore', 'thesis',
    'topic', 'trace', 'tradition', 'traditional', 'transfer', 'transform', 'transformation', 'transit',
    'transition', 'transmit', 'transparent', 'transport', 'transportation', 'trend', 'trigger',
    'ultimate', 'ultimately', 'undergo', 'underlie', 'underlying', 'undertake', 'uniform', 'unify',
    'unique', 'urban', 'urbanisation', 'urbanization', 'utilize', 'utilise', 'valid', 'validity',
    'vary', 'variable', 'variation', 'vehicle', 'version', 'via', 'violate', 'virtual', 'visible',
    'vision', 'visual', 'vital', 'volume', 'voluntary', 'welfare', 'whereas', 'whereby', 'widespread'
  ]);

  var COHESIVE_MARKERS = [
    'however', 'furthermore', 'moreover', 'consequently', 'therefore', 'nevertheless', 'nonetheless',
    'additionally', 'conversely', 'meanwhile', 'subsequently', 'ultimately', 'overall', 'notably',
    'similarly', 'likewise', 'whereas', 'although', 'even though', 'despite', 'in spite of',
    'on the other hand', 'in contrast', 'as a result', 'for instance', 'for example', 'in addition',
    'in conclusion', 'to conclude', 'in summary', 'on the whole', 'firstly', 'secondly', 'finally',
    'by contrast', 'in particular', 'that is to say', 'as a consequence', 'to begin with',
    'from my perspective', 'to be honest', 'as far as i am concerned', 'in other words'
  ];

  // Deterministic grammar checks with exact quote extraction
  var GRAMMAR_RULES = [
    {
      id: 'uncountable_plural',
      category: 'Grammar (Noun Form)',
      rx: /\b(peoples|childrens|informations|advices|equipments|knowledges|researches|homeworks|traffics|furnitures)\b/gi,
      fix: function (m) { return m.replace(/s$/i, ''); },
      noteVi: 'Danh từ không đếm được hoặc bất quy tắc — bỏ "-s" (vd: information, equipment, knowledge, people, children).'
    },
    {
      id: 'double_comparative',
      category: 'Grammar (Comparative)',
      rx: /\bmore\s+(better|easier|cheaper|faster|harder|worse|bigger|smaller|older|younger|higher|lower)\b/gi,
      fix: function (m) { return m.replace(/^more\s+/i, ''); },
      noteVi: 'Lỗi so sánh kép — không dùng "more" trước tính từ so sánh ngắn.'
    },
    {
      id: 'be_agree',
      category: 'Grammar (Verb Form)',
      rx: /\b(i\s+am\s+agree|i'm\s+agree|people\s+are\s+agree|they\s+are\s+agree)\b/gi,
      fix: function (m) { return m.replace(/\b(am|are|'m)\s+agree/i, 'agree'); },
      noteVi: '"Agree" là động từ thường, không dùng kèm "to be" trước nó (dùng "I agree" / "I strongly agree").'
    },
    {
      id: 'discuss_about',
      category: 'Grammar (Preposition)',
      rx: /\bdiscuss(es|ed|ing)?\s+about\b/gi,
      fix: function (m) { return m.replace(/\s+about$/i, ''); },
      noteVi: '"Discuss" là ngoại động từ, không đi với giới từ "about" ("discuss this issue").'
    },
    {
      id: 'depend_of',
      category: 'Grammar (Preposition)',
      rx: /\bdepend(s|ed|ing)?\s+of\b/gi,
      fix: function (m) { return m.replace(/\bof$/i, 'on'); },
      noteVi: 'Giới từ đúng đi với "depend" là "on" ("depend on").'
    },
    {
      id: 'there_have',
      category: 'Grammar (Existential)',
      rx: /\bthere\s+(have|has)\s+(?:many|several|some|a\s+lot\s+of|numerous|various|two|three)\b/gi,
      fix: function (m) { return m.replace(/^there\s+(?:have|has)/i, 'there are'); },
      noteVi: 'Cấu trúc chỉ sự tồn tại dùng "there is / there are", không dùng "there have".'
    },
    {
      id: 'people_is',
      category: 'Grammar (Subject-Verb)',
      rx: /\bpeople\s+(is|was|has)\b/gi,
      fix: function (m) {
        if (/was$/i.test(m)) return 'people were';
        if (/has$/i.test(m)) return 'people have';
        return 'people are';
      },
      noteVi: '"People" là danh từ số nhiều, động từ theo sau phải chia số nhiều ("people are / were / have").'
    },
    {
      id: 'although_but',
      category: 'Grammar (Clause Connector)',
      rx: /\b(although|though|even though)\b[^.!?]{3,90},\s*but\b/gi,
      fix: function (m) { return m.replace(/,\s*but$/i, ','); },
      noteVi: 'Không dùng đồng thời "although / even though" và "but" trong cùng một câu phức.'
    },
    {
      id: 'because_so',
      category: 'Grammar (Clause Connector)',
      rx: /\bbecause\b[^.!?]{3,90},\s*so\b/gi,
      fix: function (m) { return m.replace(/,\s*so$/i, ','); },
      noteVi: 'Không dùng đồng thời "because" và "so" trong cùng một câu — bỏ một trong hai liên từ.'
    },
    {
      id: 'affect_on',
      category: 'Grammar (Collocation)',
      rx: /\baffect(s|ed|ing)?\s+on\b/gi,
      fix: function (m) { return m.replace(/\s+on$/i, ''); },
      noteVi: '"Affect" là ngoại động từ ("affect society"), hoặc dùng danh từ "have an effect on".'
    },
    {
      id: 'lack_of_verb',
      category: 'Grammar (Verb/Noun)',
      rx: /\b(they|we|students|people|governments)\s+lack\s+of\b/gi,
      fix: function (m) { return m.replace(/\black\s+of$/i, 'lack'); },
      noteVi: 'Khi "lack" là động từ thì không dùng "of" ("students lack experience" hoặc "there is a lack of...").'
    },
    {
      id: 'can_to_verb',
      category: 'Grammar (Modal Verb)',
      rx: /\b(can|could|should|must|will|would|may|might)\s+to\s+[a-z]{2,}\b/gi,
      fix: function (m) { return m.replace(/\s+to\s+/i, ' '); },
      noteVi: 'Sau động từ khuyết thiếu (can, should, must, will...) dùng động từ nguyên thể không "to".'
    },
    {
      id: 'modal_ving',
      category: 'Grammar (Modal Verb)',
      rx: /\b(can|could|should|must|will|would|may|might)\s+[a-z]{3,}ing\b/gi,
      fix: function (m) { return m.replace(/ing$/i, ''); },
      noteVi: 'Sau động từ khuyết thiếu dùng động từ nguyên thể (V0), không dùng V-ing.'
    },
    {
      id: 'it_he_she_have',
      category: 'Grammar (Subject-Verb)',
      rx: /\b(it|he|she)\s+have\b/gi,
      fix: function (m) { return m.replace(/\bhave$/i, 'has'); },
      noteVi: 'Chủ ngữ ngôi thứ 3 số ít ("it / he / she") đi với "has", không dùng "have".'
    },
    {
      id: 'it_he_she_bare_verb',
      category: 'Grammar (Subject-Verb)',
      rx: /\b(it|he|she)\s+(need|make|come|go|do|cause|help|give|take|show|get|become|provide|create|lead|bring|keep|remain|seem|allow)\b/gi,
      fix: function (m) {
        if (/\bgo$/i.test(m)) return m + 'es';
        if (/\bdo$/i.test(m)) return m + 'es';
        return m + 's';
      },
      noteVi: 'Động từ sau chủ ngữ ngôi 3 số ít ("it / he / she") ở thì hiện tại đơn phải thêm "-s/-es".'
    },
    {
      id: 'singular_subj_bare_verb',
      category: 'Grammar (Subject-Verb)',
      rx: /\b(?:the\s+)?(government|society|technology|education|weather|rain|pollution|traffic|economy|city|country|internet|company|system|student|child|person|teacher|problem|climate|environment|population|industry)\s+(need|have|come|make|do|go|cause|help|give|take|show|get|become|create|increase|decrease|reduce|affect|lead|allow|require|depend)\b/gi,
      fix: function (m) {
        if (/\bhave$/i.test(m)) return m.replace(/\bhave$/i, 'has');
        if (/\b(go|do)$/i.test(m)) return m + 'es';
        return m + 's';
      },
      noteVi: 'Chủ ngữ danh từ số ít/không đếm được cần chia động từ ngôi 3 số ít (thêm "-s/-es" hoặc "has") — hoặc dùng chủ ngữ số nhiều (vd: "governments need").'
    },
    {
      id: 'many_uncountable',
      category: 'Grammar (Quantifier)',
      rx: /\bmany\s+(money|information|water|time|work|traffic|pollution|research|advice|equipment|knowledge|furniture|news|energy|funding|waste|garbage|noise|electricity|food|rain|weather)\b/gi,
      fix: function (m) { return m.replace(/^many\b/i, 'much / substantial'); },
      noteVi: 'Không dùng "many" trước danh từ không đếm được — dùng "much", "a large amount of" hoặc "substantial".'
    },
    {
      id: 'much_plural',
      category: 'Grammar (Quantifier)',
      rx: /\bmuch\s+(people|students|trees|cities|cars|problems|reasons|solutions|ways|things|years|days|children|roads|buildings|books|jobs)\b/gi,
      fix: function (m) { return m.replace(/^much\b/i, 'many'); },
      noteVi: 'Danh từ đếm được số nhiều phải dùng "many / numerous", không dùng "much".'
    },
    {
      id: 'plural_quant_singular_noun',
      category: 'Grammar (Plural Form)',
      rx: /\b(many|several|various|numerous|few|two|three|four|five|six|seven|eight|nine|ten)\s+(tree|city|problem|road|student|car|house|country|solution|reason|way|factor|issue|benefit|day|year|hour|month|child|person|woman|man|building|school|hospital|company|job|book|word|skill|challenge|effect|impact|advantage|disadvantage|flood|street)\b(?![a-z-])/gi,
      fix: function (m) {
        if (/\bcity$/i.test(m)) return m.replace(/city$/i, 'cities');
        if (/\bcountry$/i.test(m)) return m.replace(/country$/i, 'countries');
        if (/\bchild$/i.test(m)) return m.replace(/child$/i, 'children');
        if (/\bperson$/i.test(m)) return m.replace(/person$/i, 'people');
        if (/\bwoman$/i.test(m)) return m.replace(/woman$/i, 'women');
        if (/\bman$/i.test(m)) return m.replace(/man$/i, 'men');
        return m + 's';
      },
      noteVi: 'Sau lượng từ số nhiều (many, several, various, two...) danh từ đếm được phải chia số nhiều (thêm "-s/-es" hoặc dạng bất quy tắc).'
    },
    {
      id: 'people_possessive',
      category: 'Grammar (Possessive)',
      rx: /\b(people|children)\s+(life|lives|health|mind|minds|future|safety|income|happiness|wellbeing)\b/gi,
      fix: function (m) {
        return m.replace(/^(people|children)\s+(life)\b/i, "$1's lives")
          .replace(/^(people|children)\s+/i, "$1's ");
      },
      noteVi: 'Thiếu sở hữu cách ("people\'s lives / children\'s future") khi diễn tả sự sở hữu của người.'
    },
    {
      id: 'missing_article_verb_adj_noun',
      category: 'Grammar (Article)',
      rx: /\b(have|has|had|make|makes|build|create|face|cause|solve)\s+(big|small|good|bad|new|old|safe|clean|sustainable|serious|major|large|huge|high|low)\s+(problem|city|road|solution|impact|effect|issue|challenge|system|country|place|area|community|job|life|school|flood)\b/gi,
      fix: function (m) { return m.replace(/^([a-z]+)\s+/i, '$1 a '); },
      noteVi: 'Danh từ đếm được số ít cần có mạo từ "a / an / the" phía trước (vd: "have a major problem", "build a reliable road") hoặc chia số nhiều.'
    },
    {
      id: 'missing_article_prep_noun',
      category: 'Grammar (Article)',
      rx: /\b(in|on|across)\s+(street|city|village|park|road|river)\b(?![a-z-])/gi,
      fix: function (m) { return m.replace(/^([a-z]+)\s+/i, '$1 the '); },
      noteVi: 'Thiếu mạo từ "the" (hoặc chia số nhiều) trước danh từ đếm được sau giới từ (vd: "in the streets", "in the city").'
    },
    {
      id: 'if_when_bare_noun',
      category: 'Grammar (Article)',
      rx: /\b(if|when)\s+(city|country|government|road|street|river|school|system|company|student|person|child|economy|environment)\s+(is|was|has|have|become|becomes|get|gets|fail|fails|grow|grows)\b/gi,
      fix: function (m) { return m.replace(/^(if|when)\s+/i, '$1 a '); },
      noteVi: 'Danh từ đếm được số ít làm chủ ngữ cần có mạo từ "a / the" hoặc chia số nhiều (vd: "If a city is..." / "If cities are...").'
    },
    {
      id: 'for_bare_adj_noun',
      category: 'Grammar (Article)',
      rx: /\b(for)\s+(sustainable|modern|safe|clean|better|good|bad|big|small|old|new)\s+(city|country|society|environment|future|economy|community|world|road|system|school)\b(?![a-z-])/gi,
      fix: function (m) { return m.replace(/^for\s+/i, 'for a '); },
      noteVi: 'Thiếu mạo từ "a" trước cụm danh từ đếm được số ít (vd: "for a sustainable city" hoặc "for sustainable cities").'
    },
    {
      id: 'very_verb',
      category: 'Grammar (Adverb)',
      rx: /\bvery\s+(like|love|hate|need|want|enjoy|agree|disagree)\b/gi,
      fix: function (m) { return m.replace(/^very\b/i, 'strongly / really'); },
      noteVi: 'Không dùng "very" trực tiếp trước động từ thường — dùng "really / strongly / greatly".'
    }
  ];

  // Deterministic lexical upgrades with exact phrase matching
  var LEXICAL_UPGRADE_RULES = [
    { rx: /\b(very|really|so)\s+good\b/gi, upgrade: 'highly beneficial / advantageous / exemplary', meaningVi: 'rất có lợi / ưu việt (học thuật hơn)' },
    { rx: /\b(very|really|so)\s+bad\b/gi, upgrade: 'detrimental / adverse / severe', meaningVi: 'gây hại / bất lợi / nghiêm trọng' },
    { rx: /\b(very|really|so)\s+important\b/gi, upgrade: 'crucial / indispensable / paramount', meaningVi: 'then chốt / thiết yếu / tối quan trọng' },
    { rx: /\b(very|really|so)\s+big\b/gi, upgrade: 'substantial / considerable / significant', meaningVi: 'đáng kể / to lớn' },
    { rx: /\b(very|really|so)\s+small\b/gi, upgrade: 'marginal / negligible / minimal', meaningVi: 'không đáng kể / tối thiểu' },
    { rx: /\b(big\s+problem|big\s+problems)\b/gi, upgrade: 'severe challenge(s) / pressing issue(s)', meaningVi: 'thách thức nghiêm trọng / vấn đề cấp bách' },
    { rx: /\b(good\s+road|good\s+roads)\b/gi, upgrade: 'well-engineered infrastructure / resilient drainage roads', meaningVi: 'hạ tầng giao thông chất lượng cao' },
    { rx: /\b(a\s+lot\s+of|lots\s+of)\b/gi, upgrade: 'a substantial number of / numerous / a wide array of', meaningVi: 'số lượng lớn / đa dạng (tránh văn nói trong Writing)' },
    { rx: /\b(more\s+and\s+more)\b/gi, upgrade: 'an increasing number of / progressively more', meaningVi: 'ngày càng nhiều (trang trọng hơn)' },
    { rx: /\b(nowadays|these\s+days)\b/gi, upgrade: 'in contemporary society / in the modern era', meaningVi: 'trong xã hội hiện đại' },
    { rx: /\b(kids)\b/gi, upgrade: 'children / young learners / adolescents', meaningVi: 'trẻ em / thanh thiếu niên (tránh từ thông tục)' },
    { rx: /\b(things|stuff)\b/gi, upgrade: 'factors / aspects / elements / initiatives', meaningVi: 'yếu tố / khía cạnh (cụ thể, học thuật hơn)' },
    { rx: /\b(get\s+better)\b/gi, upgrade: 'improve substantially / enhance / progress', meaningVi: 'cải thiện rõ rệt / nâng cao' },
    { rx: /\b(go\s+up|went\s+up)\b/gi, upgrade: 'increase / rise steadily / surge', meaningVi: 'tăng lên / tăng trưởng (chuẩn Task 1)' },
    { rx: /\b(go\s+down|went\s+down)\b/gi, upgrade: 'decline / decrease / plummet', meaningVi: 'giảm xuống / suy giảm (chuẩn Task 1)' },
    { rx: /\b(very\s+busy|so\s+busy)\b/gi, upgrade: 'hectic / demanding / pressed for time', meaningVi: 'bận rộn / áp lực thời gian' },
    { rx: /\b(interesting)\b/gi, upgrade: 'compelling / thought-provoking / engaging', meaningVi: 'lôi cuốn / gợi suy ngẫm' },
    { rx: /\b(save\s+money\s+too)\b/gi, upgrade: 'reduce long-term public expenditure as well', meaningVi: 'giảm chi tiêu công dài hạn (trang trọng hơn "too")' }
  ];

  var CONTRACTION_RX = /\b(don't|doesn't|didn't|can't|won't|isn't|aren't|wasn't|weren't|haven't|hasn't|wouldn't|shouldn't|couldn't|it's|that's|there's|i'm|we're|they're)\b/gi;

  function roundIeltsBand(n) {
    var val = Number(n);
    if (!isFinite(val)) return 0;
    val = Math.max(1.0, Math.min(9.0, val));
    return Math.round(val * 2) / 2;
  }

  function roundIeltsOverallBand(n) {
    return roundIeltsBand(n);
  }

  function roundWritingCriterionBand(n, opts) {
    var val = Number(n);
    if (!isFinite(val) || val <= 0) return 0;
    val = Math.max(1.0, Math.min(9.0, val));
    if (opts && opts.allowHalf === true) {
      return Math.round(val * 2) / 2;
    }
    return Math.round(val);
  }

  function floorHalfBand(n) {
    var val = Number(n);
    if (!isFinite(val) || val <= 0) return 0;
    val = Math.max(1.0, Math.min(9.0, val));
    return Math.floor(val * 2 + 1e-9) / 2;
  }

  function computeWritingTaskBand(scoresObj, opts) {
    var s = scoresObj || {};
    var o = opts || {};
    var raw1 = s.tr != null ? s.tr : s.ta;
    var vals = [Number(raw1), Number(s.cc), Number(s.lr), Number(s.gra)];
    if (vals.some(function (v) { return !isFinite(v) || v <= 0; })) return 0;
    if (o.wholeCriteria === true) {
      vals = vals.map(function (v) { return roundWritingCriterionBand(v); });
    } else {
      vals = vals.map(function (v) { return Math.max(1.0, Math.min(9.0, v)); });
    }
    return floorHalfBand((vals[0] + vals[1] + vals[2] + vals[3]) / 4);
  }

  function extractTaskCriteria(d) {
    if (!d || typeof d !== 'object') return null;
    var sc = (d.scores && typeof d.scores === 'object') ? d.scores : d;
    var tr = Number(d.bandTR != null ? d.bandTR : (sc.tr != null ? sc.tr : sc.ta));
    var cc = Number(d.bandCC != null ? d.bandCC : sc.cc);
    var lr = Number(d.bandLR != null ? d.bandLR : sc.lr);
    var gra = Number(d.bandGRA != null ? d.bandGRA : sc.gra);
    var ov = Number(d.bandOverall != null ? d.bandOverall : (d.overallBand != null ? d.overallBand : d.overall));
    var hasCriteria = [tr, cc, lr, gra].every(function (v) { return isFinite(v) && v > 0 && v <= 9; });
    var band = hasCriteria
      ? floorHalfBand((tr + cc + lr + gra) / 4)
      : (isFinite(ov) && ov > 0 ? floorHalfBand(ov) : 0);
    return {
      tr: hasCriteria ? tr : 0,
      cc: hasCriteria ? cc : 0,
      lr: hasCriteria ? lr : 0,
      gra: hasCriteria ? gra : 0,
      hasCriteria: hasCriteria,
      band: band
    };
  }

  function computeFullWritingBand(task1Data, task2Data) {
    var e1 = extractTaskCriteria(task1Data);
    var e2 = extractTaskCriteria(task2Data);
    if (e1 && e1.hasCriteria && e2 && e2.hasCriteria) {
      var sum1 = e1.tr + e1.cc + e1.lr + e1.gra;
      var sum2 = e2.tr + e2.cc + e2.lr + e2.gra;
      var raw = (sum1 + 2 * sum2) / 12;
      return {
        overall: floorHalfBand(raw),
        rawAverage: Math.round(raw * 1000) / 1000,
        method: 'criteria_8',
        task1Band: e1.band,
        task2Band: e2.band,
        formulaVi: 'Tính trực tiếp từ 8 tiêu chí gốc (Task 1 × 1/3 + Task 2 × 2/3), làm tròn xuống nửa band.'
      };
    }
    var b1 = (e1 && e1.band > 0) ? e1.band : 0;
    var b2 = (e2 && e2.band > 0) ? e2.band : 0;
    if (b1 > 0 && b2 > 0) {
      var raw2 = (b1 + 2 * b2) / 3;
      return {
        overall: floorHalfBand(raw2),
        rawAverage: Math.round(raw2 * 1000) / 1000,
        method: 'task_2',
        task1Band: b1,
        task2Band: b2,
        formulaVi: 'Tính từ điểm tổng 2 bài (Task 1 + 2 × Task 2) / 3, làm tròn xuống nửa band.'
      };
    }
    var single = b2 || b1 || 0;
    return {
      overall: single,
      rawAverage: single,
      method: 'single',
      task1Band: b1,
      task2Band: b2,
      formulaVi: single > 0 ? 'Mới chấm 1 phần — tổng điểm full đề sẽ cập nhật khi hoàn tất cả 2 Task.' : ''
    };
  }

  function stripThinkingTags(rawText) {
    return String(rawText || '')
      .replace(/<(?:think|thought)>[\s\S]*?<\/(?:think|thought)>/gi, '')
      .trim();
  }

  function cleanSummaryVi(rawText) {
    return String(rawText || '')
      .replace(/^\s*(?:Sentence|Câu)\s*1\s*[:.\-\u2013]\s*/i, '')
      .replace(/\s*(?:Sentence|Câu)\s*2\s*[:.\-\u2013]\s*/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeForMatch(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[\u2018\u2019\u201A\u2032`]/g, "'")
      .replace(/[\u201C\u201D\u201E]/g, '"')
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/[^a-z0-9'\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function tokenizeNorm(text) {
    var norm = normalizeForMatch(text);
    return norm ? norm.split(' ').filter(Boolean) : [];
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    var prev = new Array(b.length + 1);
    var curr = new Array(b.length + 1);
    for (var j = 0; j <= b.length; j++) prev[j] = j;
    for (var i = 1; i <= a.length; i++) {
      curr[0] = i;
      for (var k = 1; k <= b.length; k++) {
        var cost = a.charCodeAt(i - 1) === b.charCodeAt(k - 1) ? 0 : 1;
        curr[k] = Math.min(prev[k] + 1, curr[k - 1] + 1, prev[k - 1] + cost);
      }
      var tmp = prev; prev = curr; curr = tmp;
    }
    return prev[b.length];
  }

  function isAdvisoryLabel(quote) {
    var s = String(quote || '').trim();
    if (!s) return true;
    return /^\(.*\)$/.test(s) || /^(gợi ý|thiếu|chưa dùng|general|n\/a|none|missing)/i.test(s);
  }

  /**
   * Anti-Hallucination Quote Grounding & Exact Offset Locator.
   * Verifies whether a quoted phrase exists in the learner's essay/transcript and returns { start, end }.
   */
  function extractTokensWithOffsets(sourceText) {
    var src = String(sourceText || '');
    var rx = /[A-Za-z0-9]+(?:['\u2018\u2019\u2032`-][A-Za-z0-9]+)*/g;
    var tokens = [];
    var m;
    while ((m = rx.exec(src)) !== null) {
      tokens.push({
        raw: m[0],
        norm: m[0].toLowerCase().replace(/[\u2018\u2019\u2032`]/g, "'").replace(/[\u2013\u2014]/g, '-'),
        start: m.index,
        end: m.index + m[0].length
      });
    }
    return tokens;
  }

  function locateQuoteInSource(quote, sourceText) {
    var rawQuote = String(quote || '').trim().replace(/^["'\u201C\u2018]+|["'\u201D\u2019]+$/g, '').trim();
    if (isAdvisoryLabel(rawQuote)) {
      return {
        quote: rawQuote,
        verified: true,
        isAdvisory: true,
        matchType: 'advisory',
        similarity: 1.0,
        matchedSpan: '',
        start: -1,
        end: -1
      };
    }

    var srcStr = String(sourceText || '');
    if (!srcStr.trim() || !rawQuote) {
      return {
        quote: rawQuote,
        verified: false,
        isAdvisory: false,
        matchType: 'unverified_hallucination',
        similarity: 0,
        matchedSpan: '',
        start: -1,
        end: -1
      };
    }

    // 1. Direct case-insensitive substring match with exact offsets
    var lowerSrc = srcStr.toLowerCase();
    var lowerQ = rawQuote.toLowerCase();
    var directIdx = lowerQ.length >= 2 ? lowerSrc.indexOf(lowerQ) : -1;
    if (directIdx !== -1) {
      var prevCh = directIdx > 0 ? lowerSrc.charAt(directIdx - 1) : '';
      var nextCh = directIdx + rawQuote.length < lowerSrc.length ? lowerSrc.charAt(directIdx + rawQuote.length) : '';
      var qStartsWord = /[a-z0-9]/.test(lowerQ.charAt(0));
      var qEndsWord = /[a-z0-9]/.test(lowerQ.charAt(lowerQ.length - 1));
      var boundaryOk = (!qStartsWord || !/[a-z0-9]/.test(prevCh)) && (!qEndsWord || !/[a-z0-9]/.test(nextCh));
      if (boundaryOk) {
        return {
          quote: rawQuote,
          verified: true,
          isAdvisory: false,
          matchType: 'exact',
          similarity: 1.0,
          matchedSpan: srcStr.slice(directIdx, directIdx + rawQuote.length),
          start: directIdx,
          end: directIdx + rawQuote.length
        };
      }
    }

    // 1b. CJK (Hanzi) punctuation-insensitive match & fuzzy window
    if (/[\u4e00-\u9fff\u3400-\u4dbf]/.test(rawQuote)) {
      var cjkMap = [];
      var srcCompact = '';
      for (var ci = 0; ci < srcStr.length; ci++) {
        var ch = srcStr.charAt(ci);
        if (/[\u4e00-\u9fff\u3400-\u4dbfA-Za-z0-9]/.test(ch)) {
          cjkMap.push(ci);
          srcCompact += ch.toLowerCase();
        }
      }
      var qCompact = rawQuote.replace(/[^\u4e00-\u9fff\u3400-\u4dbfA-Za-z0-9]/g, '').toLowerCase();
      if (qCompact.length >= 2 && srcCompact.length >= qCompact.length) {
        var cjkIdx = srcCompact.indexOf(qCompact);
        if (cjkIdx !== -1) {
          var sOffCjk = cjkMap[cjkIdx];
          var eOffCjk = cjkMap[cjkIdx + qCompact.length - 1] + 1;
          return {
            quote: rawQuote,
            verified: true,
            isAdvisory: false,
            matchType: 'exact',
            similarity: 1.0,
            matchedSpan: srcStr.slice(sOffCjk, eOffCjk),
            start: sOffCjk,
            end: eOffCjk
          };
        }
        if (qCompact.length >= 4) {
          var bestCjkSim = 0;
          var bestCjkStart = -1;
          var bestCjkEnd = -1;
          for (var cs = 0; cs <= srcCompact.length - qCompact.length; cs++) {
            var win = srcCompact.slice(cs, cs + qCompact.length);
            var cjkSim = 1 - (levenshtein(qCompact, win) / qCompact.length);
            if (cjkSim > bestCjkSim) {
              bestCjkSim = cjkSim;
              bestCjkStart = cjkMap[cs];
              bestCjkEnd = cjkMap[cs + qCompact.length - 1] + 1;
            }
          }
          if (bestCjkSim >= 0.85 && bestCjkStart !== -1) {
            return {
              quote: rawQuote,
              verified: true,
              isAdvisory: false,
              matchType: 'fuzzy',
              similarity: Math.round(bestCjkSim * 100) / 100,
              matchedSpan: srcStr.slice(bestCjkStart, bestCjkEnd),
              start: bestCjkStart,
              end: bestCjkEnd
            };
          }
        }
      }
      return {
        quote: rawQuote,
        verified: false,
        isAdvisory: false,
        matchType: 'unverified_hallucination',
        similarity: 0,
        matchedSpan: '',
        start: -1,
        end: -1
      };
    }

    var normSrc = normalizeForMatch(srcStr);
    var normQ = normalizeForMatch(rawQuote);
    var qTokens = tokenizeNorm(rawQuote);
    var srcTokens = extractTokensWithOffsets(srcStr);
    if (!normSrc || !normQ || !qTokens.length || !srcTokens.length) {
      return {
        quote: rawQuote,
        verified: false,
        isAdvisory: false,
        matchType: 'unverified_hallucination',
        similarity: 0,
        matchedSpan: '',
        start: -1,
        end: -1
      };
    }

    // 2. Token-offset normalized exact sequence match
    if (srcTokens.length >= qTokens.length) {
      for (var ti = 0; ti <= srcTokens.length - qTokens.length; ti++) {
        var seqOk = true;
        for (var tj = 0; tj < qTokens.length; tj++) {
          if (srcTokens[ti + tj].norm !== qTokens[tj]) {
            seqOk = false;
            break;
          }
        }
        if (seqOk) {
          var sOff = srcTokens[ti].start;
          var eOff = srcTokens[ti + qTokens.length - 1].end;
          return {
            quote: rawQuote,
            verified: true,
            isAdvisory: false,
            matchType: 'exact',
            similarity: 1.0,
            matchedSpan: srcStr.slice(sOff, eOff),
            start: sOff,
            end: eOff
          };
        }
      }
    }

    // 3. Single-token near-exact match (for minor typo/stem normalization, >= 0.88 similarity)
    if (qTokens.length === 1) {
      var bestSingle = 0;
      var bestTok = null;
      var qt = qTokens[0];
      for (var s = 0; s < srcTokens.length; s++) {
        var st = srcTokens[s].norm;
        var maxLen = Math.max(qt.length, st.length);
        if (!maxLen) continue;
        var sim = 1 - (levenshtein(qt, st) / maxLen);
        if (sim > bestSingle) {
          bestSingle = sim;
          bestTok = srcTokens[s];
        }
      }
      var okSingle = bestSingle >= 0.88 && bestTok;
      return {
        quote: rawQuote,
        verified: Boolean(okSingle),
        isAdvisory: false,
        matchType: okSingle ? 'fuzzy' : 'unverified_hallucination',
        similarity: Math.round(bestSingle * 100) / 100,
        matchedSpan: okSingle ? srcStr.slice(bestTok.start, bestTok.end) : '',
        start: okSingle ? bestTok.start : -1,
        end: okSingle ? bestTok.end : -1
      };
    }

    // 4. Multi-token sliding window similarity (>= 0.88 threshold)
    var bestSim = 0;
    var bestStart = -1;
    var bestEnd = -1;
    var winSizes = [qTokens.length];
    if (qTokens.length > 2) winSizes.push(qTokens.length - 1);
    if (qTokens.length + 1 <= srcTokens.length) winSizes.push(qTokens.length + 1);

    for (var wIdx = 0; wIdx < winSizes.length; wIdx++) {
      var wSize = winSizes[wIdx];
      if (wSize <= 0 || wSize > srcTokens.length) continue;
      for (var start = 0; start <= srcTokens.length - wSize; start++) {
        var slice = srcTokens.slice(start, start + wSize);
        var freq = {};
        for (var a = 0; a < slice.length; a++) freq[slice[a].norm] = (freq[slice[a].norm] || 0) + 1;
        var hits = 0;
        for (var b = 0; b < qTokens.length; b++) {
          var tok = qTokens[b];
          if (freq[tok] > 0) {
            hits++;
            freq[tok]--;
          }
        }
        var dice = (2 * hits) / (qTokens.length + slice.length);
        var simScore = dice;
        if (dice >= 0.5) {
          var candStr = slice.map(function (item) { return item.norm; }).join(' ');
          var maxC = Math.max(normQ.length, candStr.length);
          var charSim = maxC ? (1 - levenshtein(normQ, candStr) / maxC) : 0;
          simScore = Math.max(dice, charSim);
        }
        if (simScore > bestSim) {
          bestSim = simScore;
          bestStart = slice[0].start;
          bestEnd = slice[slice.length - 1].end;
        }
      }
    }

    var verified = bestSim >= 0.88 && bestStart !== -1;
    return {
      quote: rawQuote,
      verified: verified,
      isAdvisory: false,
      matchType: verified ? 'fuzzy' : 'unverified_hallucination',
      similarity: Math.round(bestSim * 100) / 100,
      matchedSpan: verified ? srcStr.slice(bestStart, bestEnd) : '',
      start: verified ? bestStart : -1,
      end: verified ? bestEnd : -1
    };
  }

  function verifyQuoteInSource(quote, sourceText) {
    return locateQuoteInSource(quote, sourceText);
  }

  /**
   * Tier 1: Deterministic Linguistic Metrics & Findings (0ms local)
   */
  function analyzeDeterministicMetrics(text, opts) {
    var o = opts || {};
    var raw = String(text || '').trim();
    var paragraphs = raw ? raw.split(/\n\s*\n+/).map(function (p) { return p.trim(); }).filter(Boolean) : [];
    var wordMatches = raw.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || [];
    var wordsLower = wordMatches.map(function (w) { return w.toLowerCase().replace(/’/g, "'"); });
    var wordCount = wordsLower.length;

    // Sentence splitting
    var sentences = raw
      ? raw.split(/(?<=[.!?])\s+|\n+/).map(function (s) { return s.trim(); }).filter(function (s) { return /[a-zA-Z]{2,}/.test(s); })
      : [];
    var sentenceCount = sentences.length || (wordCount > 0 ? 1 : 0);
    var avgSentenceLength = sentenceCount > 0 ? Math.round((wordCount / sentenceCount) * 10) / 10 : 0;

    // Unique words & Lexical Diversity
    var uniqSet = new Set();
    var awlSet = new Set();
    var awlTotalHits = 0;
    for (var i = 0; i < wordsLower.length; i++) {
      var w = wordsLower[i];
      if (w.length >= 2) uniqSet.add(w);
      if (AWL_WORDS.has(w)) {
        awlSet.add(w);
        awlTotalHits++;
      }
    }
    var uniqueWords = uniqSet.size;
    var ttr = wordCount > 0 ? Math.round((uniqueWords / wordCount) * 1000) / 1000 : 0;
    var guiraudIndex = wordCount > 0 ? Math.round((uniqueWords / Math.sqrt(wordCount)) * 100) / 100 : 0;
    var awlHits = Array.from(awlSet);
    var awlDensityPct = wordCount > 0 ? Math.round((awlTotalHits / wordCount) * 1000) / 10 : 0;

    // Cohesion markers
    var normText = ' ' + normalizeForMatch(raw) + ' ';
    var cohesionHits = [];
    for (var c = 0; c < COHESIVE_MARKERS.length; c++) {
      var marker = COHESIVE_MARKERS[c];
      if (normText.indexOf(' ' + marker + ' ') !== -1) {
        cohesionHits.push(marker);
      }
    }

    // Complex clause signals
    var subCount = (raw.match(/\b(because|since|although|though|even though|whereas|while|unless|provided that|so that|whenever|even if|despite|in spite of)\b/gi) || []).length;
    var relCount = (raw.match(/\b(which|who|whom|whose|whereby)\b|\bthat\s+(?:is|are|was|were|has|have|can|will|may|might|helps?|makes?|leads?|causes?)\b/gi) || []).length;
    var condCount = (raw.match(/\b(if\s+[^,.!?]{2,55}\b(?:will|would|could|might|were)\b|were\s+[a-z]+\s+to\b|had\s+[a-z]+\s+[a-z]+ed\b)/gi) || []).length;
    var passiveCount = (raw.match(/\b(?:is|are|was|were|be|been|being)\s+[a-z]{3,}(?:ed|en|wn|ht|lt)\b/gi) || []).length;
    var complexClauseCount = subCount + relCount + condCount + Math.min(4, passiveCount);

    var complexSentenceCount = 0;
    for (var sIdx = 0; sIdx < sentences.length; sIdx++) {
      var sent = sentences[sIdx];
      if (/\b(although|though|whereas|while|because|since|unless|which|who|whose|whereby|if|despite)\b/i.test(sent) || (sent.split(/\s+/).length >= 18 && /,/.test(sent))) {
        complexSentenceCount++;
      }
    }
    var complexSentenceRatioPct = sentenceCount > 0 ? Math.round((complexSentenceCount / sentenceCount) * 100) : 0;

    // Informal / contractions (important for academic IELTS Writing)
    var contractionHits = Array.from(new Set((raw.match(CONTRACTION_RX) || []).map(function (x) { return x.toLowerCase(); })));

    // Deterministic Grammar Findings (100% verbatim evidenceQuote, up to 10 findings)
    var grammarFindings = [];
    var seenG = new Set();
    for (var g = 0; g < GRAMMAR_RULES.length && grammarFindings.length < 10; g++) {
      var rule = GRAMMAR_RULES[g];
      rule.rx.lastIndex = 0;
      var gm;
      while ((gm = rule.rx.exec(raw)) !== null && grammarFindings.length < 10) {
        var quote = gm[0];
        var key = rule.id + ':' + quote.toLowerCase();
        if (seenG.has(key)) continue;
        seenG.add(key);
        grammarFindings.push({
          id: rule.id,
          category: rule.category,
          evidenceQuote: quote,
          original: quote,
          corrected: rule.fix(quote),
          noteVi: rule.noteVi,
          verified: true,
          matchType: 'exact',
          similarity: 1.0,
          source: 'deterministic'
        });
      }
    }

    // Add contraction finding for Academic Writing
    if (o.skill === 'writing' && contractionHits.length > 0 && grammarFindings.length < 6) {
      var sampleContr = contractionHits[0];
      grammarFindings.push({
        id: 'academic_contraction',
        category: 'Academic Register',
        evidenceQuote: sampleContr,
        original: sampleContr,
        corrected: sampleContr.replace(/n't$/i, ' not').replace(/'s$/i, ' is').replace(/'m$/i, ' am').replace(/'re$/i, ' are'),
        noteVi: 'IELTS Writing Academic nên viết đầy đủ dạng không rút gọn (vd: do not, cannot, it is) để giữ văn phong học thuật.',
        verified: true,
        matchType: 'exact',
        similarity: 1.0,
        source: 'deterministic'
      });
    }

    // Deterministic Lexical Upgrades (100% verbatim evidenceQuote)
    var lexicalUpgrades = [];
    var seenL = new Set();
    for (var l = 0; l < LEXICAL_UPGRADE_RULES.length && lexicalUpgrades.length < 5; l++) {
      var lRule = LEXICAL_UPGRADE_RULES[l];
      lRule.rx.lastIndex = 0;
      var lm = lRule.rx.exec(raw);
      if (lm) {
        var lQuote = lm[0];
        var lKey = lQuote.toLowerCase();
        if (seenL.has(lKey)) continue;
        seenL.add(lKey);
        lexicalUpgrades.push({
          evidenceQuote: lQuote,
          from: lQuote,
          upgrade: lRule.upgrade,
          meaningVi: lRule.meaningVi,
          verified: true,
          matchType: 'exact',
          similarity: 1.0,
          source: 'deterministic'
        });
      }
    }

    // Repeated non-stop content words (>= 4 times)
    var stop = {
      the: 1, and: 1, that: 1, for: 1, with: 1, you: 1, this: 1, are: 1, have: 1, was: 1,
      were: 1, they: 1, not: 1, but: 1, from: 1, about: 1, can: 1, will: 1, just: 1, very: 1,
      also: 1, because: 1, there: 1, their: 1, would: 1, could: 1, should: 1, which: 1, when: 1,
      what: 1, into: 1, than: 1, then: 1, them: 1, some: 1, more: 1, most: 1, only: 1, other: 1,
      many: 1, much: 1, such: 1, being: 1, been: 1, does: 1, done: 1, make: 1, made: 1, over: 1
    };
    var freq = {};
    for (var f = 0; f < wordsLower.length; f++) {
      var fw = wordsLower[f];
      if (fw.length >= 4 && !stop[fw]) freq[fw] = (freq[fw] || 0) + 1;
    }
    var repeatedWords = Object.keys(freq)
      .filter(function (k) { return freq[k] >= 4; })
      .sort(function (a, b) { return freq[b] - freq[a]; })
      .slice(0, 4);

    // Task 1 data signals (numbers/percentages/years/trends)
    var hasTask1Numbers = /\b(\d+(?:\.\d+)?%|\d{4}|\d+(?:,\d{3})+|\bpercent\b|\bmillion\b|\bthousand\b|\btripled\b|\bdoubled\b|\bhalved\b)/i.test(raw);
    var hasOverviewSignal = /\b(overall|in\s+general|generally\s+speaking|broadly\s+speaking|as\s+a\s+whole|at\s+first\s+glance|most\s+notably|the\s+most\s+notable|it\s+is\s+(?:clear|evident|apparent|noticeable)\s+that|it\s+can\s+be\s+seen\s+that|in\s+summary|to\s+summari[sz]e|clearly\s+shows\s+that)\b/i.test(raw);
    var hasConclusionSignal = /\b(in\s+conclusion|to\s+conclude|to\s+sum\s+up|in\s+summary|all\s+things\s+considered)\b/i.test(raw);

    // Prompt copy ratio (4-gram overlap with prompt when prompt >= 15 words and essay >= 40 words)
    var promptCopyRatioPct = 0;
    var promptRaw = String(o.prompt || '').trim();
    if (promptRaw && wordCount >= 40) {
      var promptTokens = normalizeForMatch(promptRaw).split(/\s+/).filter(Boolean);
      if (promptTokens.length >= 15 && wordsLower.length >= 12) {
        var promptGrams = new Set();
        for (var pi = 0; pi <= promptTokens.length - 4; pi++) {
          promptGrams.add(promptTokens[pi] + ' ' + promptTokens[pi + 1] + ' ' + promptTokens[pi + 2] + ' ' + promptTokens[pi + 3]);
        }
        var essayNormTokens = normalizeForMatch(raw).split(/\s+/).filter(Boolean);
        var totalEssayGrams = Math.max(1, essayNormTokens.length - 3);
        var copiedGrams = 0;
        for (var ei = 0; ei <= essayNormTokens.length - 4; ei++) {
          var g4 = essayNormTokens[ei] + ' ' + essayNormTokens[ei + 1] + ' ' + essayNormTokens[ei + 2] + ' ' + essayNormTokens[ei + 3];
          if (promptGrams.has(g4)) copiedGrams++;
        }
        promptCopyRatioPct = Math.min(100, Math.round((copiedGrams / totalEssayGrams) * 100));
      }
    }

    return {
      wordCount: wordCount,
      sentenceCount: sentenceCount,
      paragraphCount: paragraphs.length,
      avgSentenceLength: avgSentenceLength,
      uniqueWords: uniqueWords,
      ttr: ttr,
      guiraudIndex: guiraudIndex,
      awlHits: awlHits,
      awlCount: awlHits.length,
      awlTotalHits: awlTotalHits,
      awlDensityPct: awlDensityPct,
      cohesionHits: cohesionHits,
      cohesionCount: cohesionHits.length,
      complexClauseCount: complexClauseCount,
      complexSentenceRatioPct: complexSentenceRatioPct,
      subordinateCount: subCount,
      relativeCount: relCount,
      conditionalCount: condCount,
      passiveCount: passiveCount,
      contractionHits: contractionHits,
      repeatedWords: repeatedWords,
      hasTask1Numbers: hasTask1Numbers,
      hasOverviewSignal: hasOverviewSignal,
      hasConclusionSignal: hasConclusionSignal,
      promptCopyRatioPct: promptCopyRatioPct,
      grammarFindings: grammarFindings,
      lexicalUpgrades: lexicalUpgrades,
      wpm: typeof o.wpm === 'number' ? o.wpm : null,
      fillerCount: typeof o.fillerCount === 'number' ? o.fillerCount : null
    };
  }

  /**
   * Deterministic Band Sanity Guard (Prevents LLM Over-Scoring / Inflation)
   */
  function applyWritingBandSanityGuard(rawScores, metrics, opts) {
    var o = opts || {};
    var isTask1 = o.taskType === 'task1' || Number(o.minWords) === 150;
    var minWords = Number(o.minWords) || (isTask1 ? 150 : 250);
    var wc = metrics.wordCount;
    var wholeCriteria = o.wholeCriteria !== false;

    var critRound = function (val) {
      return roundWritingCriterionBand(val, { allowHalf: !wholeCriteria });
    };

    var scores = {
      tr: critRound(rawScores.tr),
      cc: critRound(rawScores.cc),
      lr: critRound(rawScores.lr),
      gra: critRound(rawScores.gra)
    };
    var adjustments = [];

    function capCriterion(key, maxBand, reasonVi) {
      if (scores[key] > maxBand) {
        adjustments.push({
          criterion: key.toUpperCase(),
          original: scores[key],
          adjusted: maxBand,
          reasonVi: reasonVi
        });
        scores[key] = maxBand;
      }
    }

    if (wc < 15) {
      ['tr', 'cc', 'lr', 'gra'].forEach(function (k) {
        capCriterion(k, 2, 'Bài viết chỉ có ' + wc + ' từ (< 15 từ), không đủ dữ liệu chứng minh năng lực Band cao.');
      });
    } else if (wc < Math.round(minWords * 0.35)) {
      var capShort = 4;
      capCriterion('tr', capShort, 'Bài viết quá ngắn (' + wc + '/' + minWords + ' từ — dưới 35% chuẩn tối thiểu IELTS) → trần TR tối đa ' + capShort.toFixed(1) + '.');
      capCriterion('cc', wholeCriteria ? 4 : 4.5, 'Chưa đủ dung lượng đoạn văn (' + wc + ' từ) để chứng minh mạch liên kết Band cao.');
      capCriterion('lr', 5, 'Dung lượng từ quá ít (' + wc + ' từ) để đánh giá dải từ vựng học thuật rộng.');
      capCriterion('gra', 5, 'Số câu quá ít (' + metrics.sentenceCount + ' câu) để chứng minh dải cấu trúc ngữ pháp.');
    } else if (wc < Math.round(minWords * 0.65)) {
      capCriterion('tr', 5, 'Thiếu hụt dung lượng nghiêm trọng (' + wc + '/' + minWords + ' từ) → theo IELTS Public Descriptors, TR tối đa 5.');
      capCriterion('cc', wholeCriteria ? 5 : 5.5, 'Bài viết dưới 65% ngưỡng từ tối thiểu (' + wc + ' từ) → giới hạn CC tối đa ' + (wholeCriteria ? '5.' : '5.5.'));
      capCriterion('lr', 6, 'Bài viết ngắn (' + wc + ' từ) giới hạn bằng chứng về độ rộng từ vựng.');
      capCriterion('gra', 6, 'Bài viết ngắn (' + wc + ' từ) giới hạn bằng chứng về độ đa dạng ngữ pháp.');
    } else if (wc < Math.round(minWords * 0.92)) {
      capCriterion('tr', 6, 'Chưa đạt đủ số từ tối thiểu (' + wc + '/' + minWords + ' từ) → trần TR tối đa 6.');
    }

    // Paragraphing sanity check
    if (wc >= 110 && metrics.paragraphCount <= 1) {
      capCriterion('cc', 6, 'Toàn bộ bài viết gộp thành 1 đoạn duy nhất (chưa chia đoạn logic) → theo IELTS Rubric, CC không vượt quá 6.');
    }

    // Grammar error density sanity check (major errors only; never penalize minor style tips on strong essays)
    var detMajorErrCount = Array.isArray(metrics.grammarFindings)
      ? metrics.grammarFindings.filter(function (g) { return g && g.id !== 'academic_contraction'; }).length
      : 0;
    var llmMajorErrCount = o.majorGrammarCount != null
      ? Number(o.majorGrammarCount)
      : (o.verifiedGrammarCount != null ? Number(o.verifiedGrammarCount) : 0);
    var majorErrCount = Math.max(detMajorErrCount, llmMajorErrCount);
    var majorPer100 = wc > 0 ? Math.round((majorErrCount / Math.max(40, wc)) * 1000) / 10 : 0;

    if (majorPer100 >= 7.0 || majorErrCount >= 8) {
      var capGraLow = wholeCriteria ? 4 : 4.5;
      capCriterion('gra', capGraLow, 'Mật độ lỗi ngữ pháp nền tảng cao (' + majorErrCount + ' lỗi / ' + wc + ' từ ≈ ' + majorPer100 + ' lỗi/100 từ) → theo IELTS Rubric, GRA tối đa ' + capGraLow + '.');
      capCriterion('lr', 5, 'Lỗi dùng từ & cấu trúc xuất hiện dày đặc (' + majorErrCount + ' lỗi) → giới hạn LR tối đa 5.');
      capCriterion('cc', 5, 'Nhiều lỗi cấu trúc làm gián đoạn độ mượt liên kết → giới hạn CC tối đa 5.');
    } else if (majorPer100 >= 4.0 || majorErrCount >= 5) {
      var capGraMid = wholeCriteria ? 5 : 5.5;
      capCriterion('gra', capGraMid, 'Phát hiện ' + majorErrCount + ' lỗi ngữ pháp đáng kể có trích dẫn (' + majorPer100 + ' lỗi/100 từ) → giới hạn GRA tối đa ' + capGraMid + '.');
    } else if (majorPer100 >= 2.2 || majorErrCount >= 3) {
      var capGraHigh = wholeCriteria ? 6 : 6.5;
      capCriterion('gra', capGraHigh, 'Phát hiện ' + majorErrCount + ' lỗi ngữ pháp có trích dẫn (' + majorPer100 + ' lỗi/100 từ) → giới hạn GRA tối đa ' + capGraHigh + '.');
    }

    // Task 1 missing overview check (applies regardless of paragraph count when >= 100 words)
    if (isTask1 && wc >= 100 && !metrics.hasOverviewSignal) {
      capCriterion('tr', 6, 'Task 1 chưa thấy đoạn Overview rõ ràng (vd: "Overall, ...") → theo chuẩn IELTS 2023+, TA tối đa 6.');
    }

    // Heavy prompt-copying check (4-gram overlap with prompt)
    if (Number(metrics.promptCopyRatioPct) >= 60) {
      capCriterion('tr', 5, 'Phát hiện ~' + metrics.promptCopyRatioPct + '% cụm từ chép nguyên văn đề bài (cần paraphrase) → theo chuẩn IELTS, TA/TR tối đa 5.');
    } else if (Number(metrics.promptCopyRatioPct) >= 40) {
      capCriterion('tr', 6, 'Tỷ lệ trùng nguyên văn đề bài cao (~' + metrics.promptCopyRatioPct + '%) → cần tự diễn đạt lại để đạt TA/TR Band 7+.');
    }

    var overall = computeWritingTaskBand(scores, { wholeCriteria: wholeCriteria });
    var reportedRaw = o.reportedOverall != null ? o.reportedOverall : rawScores.overall;
    var reportedVal = Number(reportedRaw);
    if (isFinite(reportedVal) && reportedVal > overall && adjustments.length === 0) {
      adjustments.push({
        criterion: 'OVERALL',
        original: floorHalfBand(reportedVal) || reportedVal,
        adjusted: overall,
        reasonVi: 'Chuẩn hóa điểm Overall theo trung bình cộng chính xác của 4 tiêu chí (làm tròn xuống nửa band chuẩn IELTS Writing).'
      });
    }

    return {
      scores: scores,
      overall: overall,
      adjustments: adjustments,
      capped: adjustments.length > 0
    };
  }

  function buildDeterministicNextBandTips(scores, m, isTask1, minWords) {
    var trTarget = Math.min(9, Math.floor(Number(scores.tr) || 5) + 1);
    var ccTarget = Math.min(9, Math.floor(Number(scores.cc) || 5) + 1);
    var lrTarget = Math.min(9, Math.floor(Number(scores.lr) || 5) + 1);
    var graTarget = Math.min(9, Math.floor(Number(scores.gra) || 5) + 1);

    var trTip = isTask1
      ? (!m.hasOverviewSignal
        ? 'Thêm đoạn Overview bắt đầu bằng "Overall, ..." tóm tắt 2 xu hướng/khác biệt lớn nhất không kèm số liệu chi tiết để đạt chuẩn Band ' + trTarget + '.'
        : (!m.hasTask1Numbers
          ? 'Bổ sung số liệu minh họa trực tiếp từ biểu đồ cho từng nhóm so sánh và tránh suy diễn nguyên nhân ngoài hình để lên Band ' + trTarget + '.'
          : 'Chọn lọc nhóm số liệu đối chiếu nổi bật (cao nhất, thấp nhất, điểm giao cắt) thay vì liệt kê tuần tự để hướng tới Band ' + trTarget + '.'))
      : (m.wordCount < minWords
        ? 'Mở rộng hai đoạn thân bài đủ ' + minWords + '+ từ với lập luận nguyên nhân – hệ quả – ví dụ cụ thể để đạt Band ' + trTarget + '.'
        : (!m.hasConclusionSignal
          ? 'Giữ lập trường nhất quán từ Mở bài đến Kết bài và đào sâu ví dụ chứng minh cho từng luận điểm chính để lên Band ' + trTarget + '.'
          : 'Đào sâu phân tích phản biện (counter-argument/nuance) và trả lời trọn vẹn mọi vế đề để vươn tới Band ' + trTarget + '.'));

    var ccTip = m.paragraphCount < 3
      ? 'Chia rõ 4 đoạn logic (Mở bài – ' + (isTask1 ? 'Overview – Body 1 – Body 2' : 'Body 1 – Body 2 – Kết bài') + ') với một câu chủ đề rõ ràng mỗi đoạn để đạt Band ' + ccTarget + '.'
      : (m.cohesionCount < 3
        ? 'Bổ sung phương tiện liên kết đa dạng (however, whereas, consequently, this trend...) và phép thay thế (this, such measures) để lên Band ' + ccTarget + '.'
        : 'Giảm từ nối máy móc đầu câu (Firstly/Finally), thay bằng quy chiếu danh từ và mạch chuyển ý tự nhiên để tiến tới Band ' + ccTarget + '.');

    var lrTip = m.repeatedWords.length > 0
      ? 'Paraphrase các từ bị lặp nhiều (' + m.repeatedWords.slice(0, 3).join(', ') + ') bằng từ đồng nghĩa và collocation học thuật sát ngữ cảnh để đạt Band ' + lrTarget + '.'
      : (m.awlCount < 6
        ? 'Tăng mật độ từ vựng học thuật chính xác theo chủ đề và dùng collocation tự nhiên thay cho cụm thông tục để lên Band ' + lrTarget + '.'
        : 'Tinh chỉnh sắc thái chọn từ và độ chính xác collocation, tránh lặp nguyên văn từ khóa đề bài để hướng tới Band ' + lrTarget + '.');

    var graTip = m.grammarFindings.length > 0
      ? 'Xử lý triệt để các lỗi ngữ pháp nền tảng (chia động từ, mạo từ, lượng từ) để nâng tỷ lệ câu hoàn toàn sạch lỗi lên mức Band ' + graTarget + '.'
      : (m.complexSentenceRatioPct < 40
        ? 'Kết hợp đa dạng mệnh đề quan hệ (which/whereby), trạng ngữ nhượng bộ (although/while) và cụm phân từ để tăng dải cấu trúc lên Band ' + graTarget + '.'
        : 'Duy trì độ chính xác ở các câu phức đa tầng và kiểm soát dấu câu (phẩy, chấm phẩy) gọn gàng để chạm ngưỡng Band ' + graTarget + '.');

    return { tr: trTip, cc: ccTip, lr: lrTip, gra: graTip };
  }

  /**
   * Tier 1: Full Offline / Zero-Key IELTS Writing Rubric Report (0ms, Schema v2)
   */
  function buildDeterministicWritingReport(text, opts) {
    var o = opts || {};
    var isTask1 = o.taskType === 'task1' || Number(o.minWords) === 150;
    var taskType = isTask1 ? 'task1' : 'task2';
    var minWords = Number(o.minWords) || (isTask1 ? 150 : 250);
    var m = analyzeDeterministicMetrics(text, { skill: 'writing', prompt: o.prompt });

    if (m.wordCount < 5) {
      return {
        schemaVersion: 2,
        taskType: taskType,
        source: 'deterministic',
        tierLabel: 'Kiểm định định lượng cục bộ',
        model: 'lp-deterministic-rubric-v2',
        visionUsed: false,
        chartReadingVi: '',
        notRated: true,
        metrics: m,
        scores: { tr: 0, cc: 0, lr: 0, gra: 0 },
        overallBand: 0,
        summaryVi: 'Bài viết mới có ' + m.wordCount + ' từ — chưa đủ dữ liệu tối thiểu để chấm điểm IELTS Writing.',
        priorityAlerts: [{
          severity: 'critical',
          criterion: isTask1 ? 'TA' : 'TR',
          titleVi: 'Chưa đủ dữ liệu để chấm điểm',
          detailVi: 'Bài viết cần tối thiểu ' + minWords + ' từ theo bố cục chuẩn IELTS ' + (isTask1 ? 'Task 1' : 'Task 2') + '.'
        }],
        criteriaFeedback: {
          tr: 'Chưa đủ nội dung để đánh giá Task ' + (isTask1 ? 'Achievement' : 'Response') + '.',
          cc: 'Chưa có cấu trúc đoạn văn để phân tích mạch liên kết.',
          lr: 'Chưa đủ từ vựng để đo độ đa dạng học thuật.',
          gra: 'Chưa có câu hoàn chỉnh để kiểm tra ngữ pháp.'
        },
        nextBandTips: {
          tr: 'Viết đủ ' + minWords + '+ từ trả lời đúng trọng tâm đề bài.',
          cc: 'Chia rõ 4 đoạn văn mạch lạc.',
          lr: 'Sử dụng từ vựng học thuật đúng ngữ cảnh.',
          gra: 'Kết hợp câu đơn và câu phức sạch lỗi cơ bản.'
        },
        criteriaIssues: { tr: [], cc: [], lr: [], gra: [] },
        sentenceUpgrades: [],
        vocabTable: [],
        upgradedEssay: '',
        strengths: [],
        improvements: ['Viết ít nhất ' + minWords + ' từ theo bố cục 4 đoạn chuẩn IELTS ' + (isTask1 ? 'Task 1 (Intro – Overview – Body 1 – Body 2)' : 'Task 2 (Intro – Body 1 – Body 2 – Conclusion)') + '.'],
        grammarFixes: [],
        lexicalUpgrades: [],
        verification: {
          totalChecked: 0,
          verifiedCount: 0,
          unverifiedCount: 0,
          advisoryCount: 0,
          groundingRatePct: 100,
          status: 'verified',
          sanityAdjustments: [],
          sanityPassed: true
        },
        gradedAt: Date.now()
      };
    }

    // 1. TR / TA raw score
    var lenRatio = Math.min(1.15, m.wordCount / minWords);
    var trRaw = 3.2 + lenRatio * 2.9;
    if (isTask1) {
      if (m.hasOverviewSignal) trRaw += 0.65;
      if (m.hasTask1Numbers) trRaw += 0.55;
    } else {
      if (m.paragraphCount >= 4) trRaw += 0.65;
      else if (m.paragraphCount >= 3) trRaw += 0.35;
      if (m.hasConclusionSignal) trRaw += 0.35;
    }
    if (m.avgSentenceLength >= 13 && m.avgSentenceLength <= 24) trRaw += 0.25;

    // 2. CC raw score (adapts cleanly for single-paragraph micro-drills when minWords <= 100)
    var isMicroDrill = minWords <= 100;
    var ccRaw = 3.5;
    if (isMicroDrill) {
      if (m.paragraphCount >= 1 && m.sentenceCount >= 3) ccRaw += 1.25;
      ccRaw += Math.min(2.0, m.cohesionCount * 0.45);
      if (m.sentenceCount >= 4 && m.avgSentenceLength >= 13) ccRaw += 0.55;
    } else {
      if (m.paragraphCount >= 4) ccRaw += 1.4;
      else if (m.paragraphCount === 3) ccRaw += 1.0;
      else if (m.paragraphCount === 2) ccRaw += 0.6;
      ccRaw += Math.min(1.8, m.cohesionCount * 0.32);
      if (m.sentenceCount >= (isTask1 ? 7 : 11)) ccRaw += 0.55;
    }

    // 3. LR raw score
    var lrRaw = 3.3;
    if (m.guiraudIndex >= 8.2) lrRaw += 2.2;
    else if (m.guiraudIndex >= 6.8) lrRaw += 1.75;
    else if (m.guiraudIndex >= 5.5) lrRaw += 1.25;
    else lrRaw += 0.65;
    lrRaw += Math.min(1.6, m.awlCount * 0.16);
    if (m.awlDensityPct >= 6.5) lrRaw += 0.35;
    lrRaw -= Math.min(0.8, m.lexicalUpgrades.length * 0.2);
    lrRaw -= Math.min(0.6, m.repeatedWords.length * 0.18);
    if (m.contractionHits.length > 0) lrRaw -= 0.25;

    // 4. GRA raw score (stricter error-density penalty)
    var graRaw = 3.5;
    graRaw += Math.min(1.8, (m.complexSentenceRatioPct / 100) * 2.5);
    var structTypes = (m.subordinateCount > 0 ? 1 : 0) + (m.relativeCount > 0 ? 1 : 0) + (m.conditionalCount > 0 ? 1 : 0) + (m.passiveCount > 0 ? 1 : 0);
    graRaw += Math.min(1.4, structTypes * 0.38);
    if (m.avgSentenceLength >= 14 && m.avgSentenceLength <= 25) graRaw += 0.35;
    var errDensity = m.wordCount > 0 ? (m.grammarFindings.length / Math.max(25, m.wordCount)) * 100 : 0;
    graRaw -= Math.min(2.4, m.grammarFindings.length * 0.36 + Math.max(0, errDensity - 4) * 0.1);
    if (m.wordCount >= 40 && m.sentenceCount >= 3) graRaw = Math.max(3.0, graRaw);
    if (m.grammarFindings.length === 0 && m.complexSentenceRatioPct >= 50 && m.avgSentenceLength >= 15) graRaw += 0.7;

    var majorGrammarDetCount = m.grammarFindings.filter(function (g) { return g && g.id !== 'academic_contraction'; }).length;
    var guarded = applyWritingBandSanityGuard({ tr: trRaw, cc: ccRaw, lr: lrRaw, gra: graRaw }, m, {
      taskType: taskType,
      minWords: minWords,
      majorGrammarCount: majorGrammarDetCount
    });

    // Enrich deterministic findings with exact character offsets
    var enrichedGrammar = m.grammarFindings.map(function (g) {
      var loc = locateQuoteInSource(g.evidenceQuote || g.original, text);
      return Object.assign({}, g, { start: loc.start, end: loc.end, matchedSpan: loc.matchedSpan || g.evidenceQuote });
    });
    var enrichedLex = m.lexicalUpgrades.map(function (u) {
      var loc = locateQuoteInSource(u.evidenceQuote || u.from, text);
      return Object.assign({}, u, { start: loc.start, end: loc.end, matchedSpan: loc.matchedSpan || u.evidenceQuote });
    });

    var criteriaIssues = { tr: [], cc: [], lr: [], gra: [] };
    enrichedGrammar.forEach(function (g) {
      if (g.id === 'academic_contraction') {
        if (criteriaIssues.lr.length < 5) {
          criteriaIssues.lr.push({
            evidenceQuote: g.evidenceQuote,
            fix: g.corrected,
            reasonVi: g.noteVi,
            howToFixVi: 'Viết đầy đủ dạng không rút gọn để giữ văn phong học thuật IELTS.',
            severity: 'minor',
            verified: g.verified,
            isAdvisory: false,
            matchType: g.matchType,
            similarity: g.similarity,
            matchedSpan: g.matchedSpan,
            start: g.start,
            end: g.end
          });
        }
      } else if (criteriaIssues.gra.length < 5) {
        criteriaIssues.gra.push({
          evidenceQuote: g.evidenceQuote,
          fix: g.corrected,
          reasonVi: g.noteVi,
          howToFixVi: 'Chỉnh sửa lại cụm theo đúng quy tắc ngữ pháp ("' + g.corrected + '").',
          severity: 'major',
          verified: g.verified,
          isAdvisory: false,
          matchType: g.matchType,
          similarity: g.similarity,
          matchedSpan: g.matchedSpan,
          start: g.start,
          end: g.end
        });
      }
    });

    enrichedLex.forEach(function (u) {
      if (criteriaIssues.lr.length < 5) {
        criteriaIssues.lr.push({
          evidenceQuote: u.evidenceQuote,
          fix: u.upgrade,
          reasonVi: 'Cụm từ còn mang sắc thái thông dụng/chưa học thuật (' + (u.meaningVi || 'nên nâng cấp') + ').',
          howToFixVi: 'Thay bằng cách diễn đạt chính xác hơn: "' + u.upgrade + '".',
          severity: 'minor',
          verified: u.verified,
          isAdvisory: false,
          matchType: u.matchType,
          similarity: u.similarity,
          matchedSpan: u.matchedSpan,
          start: u.start,
          end: u.end
        });
      }
    });

    m.repeatedWords.slice(0, 2).forEach(function (rw) {
      if (criteriaIssues.lr.length >= 5) return;
      var loc = locateQuoteInSource(rw, text);
      if (loc.verified && loc.start !== -1) {
        criteriaIssues.lr.push({
          evidenceQuote: loc.matchedSpan || rw,
          fix: '(paraphrase đa dạng)',
          reasonVi: 'Từ "' + rw + '" xuất hiện lặp lại nhiều lần trong bài làm giảm độ đa dạng từ vựng.',
          howToFixVi: 'Dùng từ đồng nghĩa hoặc đại từ quy chiếu thay cho "' + rw + '" ở các lần xuất hiện sau.',
          severity: 'minor',
          verified: true,
          isAdvisory: false,
          matchType: loc.matchType,
          similarity: loc.similarity,
          matchedSpan: loc.matchedSpan,
          start: loc.start,
          end: loc.end
        });
      }
    });

    if (m.wordCount < minWords) {
      criteriaIssues.tr.push({
        evidenceQuote: '(Tổng thể bài viết)',
        fix: 'Đạt tối thiểu ' + minWords + ' từ',
        reasonVi: 'Bài viết mới có ' + m.wordCount + '/' + minWords + ' từ, chưa đủ dung lượng tối thiểu để khai triển đầy đủ ý.',
        howToFixVi: 'Bổ sung thêm ' + (minWords - m.wordCount) + ' từ bằng dẫn chứng số liệu hoặc ví dụ phân tích sâu.',
        severity: 'critical',
        verified: true,
        isAdvisory: true,
        matchType: 'advisory',
        similarity: 1.0,
        matchedSpan: '',
        start: -1,
        end: -1
      });
    } else if (isTask1 && !m.hasOverviewSignal) {
      criteriaIssues.tr.push({
        evidenceQuote: '(Tổng thể bài viết)',
        fix: 'Bổ sung đoạn Overview (Overall, ...)',
        reasonVi: 'Chưa phát hiện tín hiệu đoạn Overview khái quát xu hướng chính — yếu tố bắt buộc để vượt Band 6.0 Task 1.',
        howToFixVi: 'Viết 2 câu mở đầu bằng "Overall, ..." nêu xu hướng nổi bật nhất mà không đưa số liệu chi tiết.',
        severity: 'critical',
        verified: true,
        isAdvisory: true,
        matchType: 'advisory',
        similarity: 1.0,
        matchedSpan: '',
        start: -1,
        end: -1
      });
    }

    if (!isMicroDrill && m.paragraphCount < 3) {
      criteriaIssues.cc.push({
        evidenceQuote: '(Bố cục đoạn văn)',
        fix: 'Tách thành 4 đoạn chuẩn IELTS',
        reasonVi: 'Bài mới chia ' + m.paragraphCount + ' đoạn nên mạch phân nhóm thông tin chưa rõ ràng.',
        howToFixVi: 'Tách rõ Mở bài – ' + (isTask1 ? 'Overview – Body 1 – Body 2' : 'Body 1 – Body 2 – Kết bài') + '.',
        severity: 'major',
        verified: true,
        isAdvisory: true,
        matchType: 'advisory',
        similarity: 1.0,
        matchedSpan: '',
        start: -1,
        end: -1
      });
    }

    var priorityAlerts = [];
    if (m.wordCount < minWords) {
      priorityAlerts.push({
        severity: 'critical',
        criterion: isTask1 ? 'TA' : 'TR',
        titleVi: 'Thiếu độ dài tối thiểu (' + m.wordCount + '/' + minWords + ' từ)',
        detailVi: 'Thiếu số từ sẽ kéo trần điểm ' + (isTask1 ? 'Task Achievement' : 'Task Response') + ' xuống theo thang IELTS.'
      });
    }
    if (Number(m.promptCopyRatioPct) >= 40) {
      priorityAlerts.push({
        severity: m.promptCopyRatioPct >= 60 ? 'critical' : 'major',
        criterion: isTask1 ? 'TA' : 'TR',
        titleVi: 'Chép nguyên văn nhiều từ đề bài (~' + m.promptCopyRatioPct + '%)',
        detailVi: 'Giám khảo IELTS sẽ trừ các đoạn chép nguyên đề khi tính dung lượng và vốn từ. Hãy paraphrase phần mở bài.'
      });
    }
    if (isTask1 && !m.hasOverviewSignal && m.wordCount >= 80) {
      priorityAlerts.push({
        severity: 'critical',
        criterion: 'TA',
        titleVi: 'Chưa thấy tín hiệu Overview rõ ràng',
        detailVi: 'Task 1 bắt buộc có đoạn tổng quan xu hướng/đặc điểm chính (vd: "Overall, ...") để đạt từ Band 6.5+.'
      });
    }
    if (!isMicroDrill && m.paragraphCount <= 1 && m.wordCount >= 110) {
      priorityAlerts.push({
        severity: 'major',
        criterion: 'CC',
        titleVi: 'Bài viết gộp thành 1 đoạn duy nhất',
        detailVi: 'Không chia đoạn hợp lý khiến Coherence & Cohesion bị giới hạn tối đa ở Band 6.0.'
      });
    }
    if (majorGrammarDetCount > 0) {
      priorityAlerts.push({
        severity: majorGrammarDetCount >= 4 ? 'critical' : 'major',
        criterion: 'GRA',
        titleVi: 'Phát hiện ' + majorGrammarDetCount + ' lỗi ngữ pháp nền tảng',
        detailVi: 'Cần sửa trước các lỗi chia động từ, mạo từ hoặc lượng từ đã trích dẫn nguyên văn.'
      });
    }
    if (!priorityAlerts.length && m.repeatedWords.length > 0) {
      priorityAlerts.push({
        severity: 'tip',
        criterion: 'LR',
        titleVi: 'Lặp từ vựng: ' + m.repeatedWords.slice(0, 3).join(', '),
        detailVi: 'Paraphrase các từ lặp nhiều giúp nâng điểm Lexical Resource lên mức Band 7.5+.'
      });
    }

    var vocabTable = enrichedLex.map(function (u) {
      return {
        word: u.upgrade,
        pos: '(phrase)',
        band: '7.5+',
        meaningVi: u.meaningVi || '',
        replaceFrom: u.evidenceQuote || u.from || '',
        exampleEn: ''
      };
    });

    var strengths = [];
    if (m.wordCount >= minWords) strengths.push('Đạt đủ chuẩn độ dài tối thiểu (' + m.wordCount + '/' + minWords + ' từ) với ' + m.paragraphCount + ' đoạn văn.');
    if (m.awlCount >= 6) strengths.push('Vận dụng tốt ' + m.awlCount + ' từ học thuật AWL (' + m.awlHits.slice(0, 5).join(', ') + ' — mật độ ' + m.awlDensityPct + '%).');
    if (m.cohesionCount >= 3) strengths.push('Sử dụng mạch lạc ' + m.cohesionCount + ' phương tiện liên kết (' + m.cohesionHits.slice(0, 4).join(', ') + ').');
    if (m.complexSentenceRatioPct >= 40) strengths.push('Tỷ lệ câu phức đạt ' + m.complexSentenceRatioPct + '% (trung bình ' + m.avgSentenceLength + ' từ/câu).');
    if (isTask1 && m.hasOverviewSignal) strengths.push('Có tín hiệu đoạn Overview khái quát xu hướng chính.');
    if (!strengths.length) strengths.push('Bài viết trình bày câu rõ ràng (' + m.sentenceCount + ' câu, ' + m.wordCount + ' từ).');

    var improvements = [];
    if (m.wordCount < minWords) improvements.push('Mở rộng thêm ít nhất ' + (minWords - m.wordCount) + ' từ để đạt ngưỡng tối thiểu ' + minWords + ' từ của IELTS ' + (isTask1 ? 'Task 1' : 'Task 2') + '.');
    if (m.paragraphCount < 3) improvements.push('Tách rõ bố cục 4 đoạn (Mở bài – ' + (isTask1 ? 'Overview – Body 1 – Body 2' : 'Body 1 – Body 2 – Kết bài') + ') để nâng điểm Coherence & Cohesion.');
    if (isTask1 && !m.hasOverviewSignal) improvements.push('Bổ sung đoạn Overview mở đầu bằng "Overall, ..." nêu 2 xu hướng/đặc điểm nổi bật nhất.');
    if (m.awlCount < 5) improvements.push('Tăng cường từ vựng học thuật AWL (hiện mới có ' + m.awlCount + ' từ) và tránh các cụm thông tục.');
    if (m.grammarFindings.length > 0) improvements.push('Sửa ngay ' + m.grammarFindings.length + ' lỗi ngữ pháp/văn phong đã được xác thực trích dẫn nguyên văn bên dưới.');
    if (m.repeatedWords.length > 0) improvements.push('Paraphrase các từ bị lặp nhiều: ' + m.repeatedWords.map(function (w) { return '"' + w + '"'; }).join(', ') + '.');
    if (m.complexSentenceRatioPct < 35) improvements.push('Kết hợp thêm mệnh đề quan hệ (which/whereby), nhượng bộ (although/whereas) hoặc câu điều kiện để nâng GRA.');

    var totalGrounded = enrichedGrammar.length + enrichedLex.length;

    return {
      schemaVersion: 2,
      taskType: taskType,
      source: 'deterministic',
      tierLabel: 'Kiểm định định lượng cục bộ',
      model: 'lp-deterministic-rubric-v2',
      visionUsed: false,
      chartReadingVi: '',
      notRated: false,
      metrics: m,
      scores: guarded.scores,
      overallBand: guarded.overall,
      summaryVi: 'Band ước lượng kiểm định cục bộ: ' + guarded.overall.toFixed(1)
        + ' (' + m.wordCount + ' từ • ' + m.paragraphCount + ' đoạn • ' + m.awlCount + ' từ học thuật AWL • ' + m.complexSentenceRatioPct + '% câu phức).'
        + (guarded.capped ? ' Đã áp dụng giới hạn Band theo ngưỡng định lượng IELTS.' : ' Các chỉ số độ dài và cấu trúc hợp lệ với khung điểm.'),
      priorityAlerts: priorityAlerts.slice(0, 4),
      criteriaFeedback: {
        tr: (isTask1 ? 'Task Achievement: ' : 'Task Response: ') + m.wordCount + '/' + minWords + ' từ' + (isTask1 ? (m.hasOverviewSignal ? ', có tín hiệu Overview' : ', thiếu tín hiệu Overview') + (m.hasTask1Numbers ? ', có dẫn chứng số liệu.' : ', cần thêm số liệu cụ thể.') : (m.hasConclusionSignal ? ', có đoạn kết luận rõ ràng.' : ', nên bổ sung câu kết luận khẳng định lại quan điểm.')),
        cc: 'Bố cục ' + m.paragraphCount + ' đoạn văn, ' + m.sentenceCount + ' câu (TB ' + m.avgSentenceLength + ' từ/câu), sử dụng ' + m.cohesionCount + ' từ nối học thuật.',
        lr: 'Chỉ số đa dạng Guiraud ' + m.guiraudIndex + ' (' + m.uniqueWords + ' từ khác nhau), ' + m.awlCount + ' từ học thuật AWL (' + m.awlDensityPct + '%)' + (m.lexicalUpgrades.length ? ', có ' + m.lexicalUpgrades.length + ' cụm nên nâng cấp.' : '.'),
        gra: 'Tỷ lệ câu phức ' + m.complexSentenceRatioPct + '% (' + m.subordinateCount + ' phụ thuộc, ' + m.relativeCount + ' quan hệ, ' + m.passiveCount + ' bị động).' + (m.grammarFindings.length ? ' Phát hiện ' + m.grammarFindings.length + ' lỗi cần sửa.' : ' Không phát hiện lỗi ngữ pháp nền tảng trong bộ kiểm tra.')
      },
      nextBandTips: buildDeterministicNextBandTips(guarded.scores, m, isTask1, minWords),
      criteriaIssues: criteriaIssues,
      sentenceUpgrades: [],
      vocabTable: vocabTable,
      upgradedEssay: '',
      strengths: strengths.slice(0, 4),
      improvements: improvements.slice(0, 4),
      grammarFixes: enrichedGrammar,
      lexicalUpgrades: enrichedLex,
      verification: {
        totalChecked: totalGrounded,
        verifiedCount: totalGrounded,
        unverifiedCount: 0,
        advisoryCount: criteriaIssues.tr.length + criteriaIssues.cc.length,
        groundingRatePct: 100,
        status: 'verified',
        sanityAdjustments: guarded.adjustments,
        sanityPassed: !guarded.capped
      },
      gradedAt: Date.now()
    };
  }

  /**
   * Build calibrated IELTS 2023+ Public Band Descriptors System Prompt (Task 1 & Task 2)
   */
  function buildWritingGraderSystemPrompt(taskType, opts) {
    var o = opts || {};
    var isTask1 = taskType === 'task1';
    var isMicroDrill = Boolean(o.isMicroDrill);

    if (isMicroDrill) {
      return [
        'You are a Senior Certified IELTS Writing Examiner evaluating a short 60-90 word Active Production micro-drill.',
        'Score the 4 criteria (tr, cc, lr, gra) using WHOLE BANDS 1-9 (integers 1, 2, ..., 9). Overall is computed separately by rounding down to 0.5.',
        'APPLY 2023+ FIT-EVERY-FEATURE RULE: Never inflate weak writing. Band 4 = frequent A1/A2 errors; Band 5 = noticeable errors in complex clauses; Band 6 = mix of simple & complex with some errors; Band 7+ = frequent error-free complex sentences & accurate collocations.',
        'ANTI-HALLUCINATION RULE: Every evidenceQuote MUST be copied VERBATIM from studentEssay.',
        'Respond ONLY with valid JSON:',
        '{"scores":{"tr":6,"cc":6,"lr":6,"gra":6},"summaryVi":"2 concise Vietnamese sentences","priorityAlerts":[{"severity":"major","criterion":"GRA","titleVi":"...","detailVi":"..."}],"criteriaFeedback":{"tr":"Vietnamese","cc":"Vietnamese","lr":"Vietnamese","gra":"Vietnamese"},"nextBandTips":{"tr":"Vietnamese","cc":"Vietnamese","lr":"Vietnamese","gra":"Vietnamese"},"criteriaIssues":{"tr":[],"cc":[],"lr":[{"evidenceQuote":"exact phrase","fix":"better phrase","reasonVi":"Vietnamese","howToFixVi":"Vietnamese","severity":"minor"}],"gra":[{"evidenceQuote":"exact phrase","fix":"fixed phrase","reasonVi":"Vietnamese","howToFixVi":"Vietnamese","severity":"major"}]},"sentenceUpgrades":[{"evidenceQuote":"exact sentence","upgradedSentence":"Band 8.0 version","targetBand":8,"techniqueVi":"Vietnamese"}],"vocabTable":[],"upgradedEssay":"","strengths":["Vietnamese"],"improvements":["Vietnamese"]}'
      ].join(' ');
    }

    var rubricAnchors = isTask1
      ? [
          'TASK 1 ACADEMIC CALIBRATION (2023+ Public Band Descriptors, WHOLE BANDS 1-9):',
          '- TA (scores.tr, 25%): Band 5 = mechanical detail recount, no clear overview or inaccurate data; Band 6 = overview attempted & appropriate selection, minor gaps/inaccuracies; Band 7 = clear overview of main trends/stages + key features highlighted without irrelevant speculation; Band 8 = all requirements covered sufficiently, accurate data grouping and zero outside speculation.',
          '- VISUAL TOLERANCE: On charts without printed data labels, do NOT penalise minor +-1% estimation differences; flag ONLY clear misreads (>=2-3% off), wrong trends, or omitted key categories/years.',
          '- TIMEFRAME & TENSE: Check whether chart years are past, present, or future projections (e.g. 2030/2040); diagnose tense errors accurately (future projections require future/projection phrasing like "is projected to rise", NOT past tense).',
          '- VISION 2-PHASE RULE: If a chart/diagram image is attached, FIRST write chartReadingVi (2-4 factual Vietnamese sentences listing chart type, axes/units, exact count of stages/categories/arrows seen on the image, and overall trends), THEN audit every number/stage/arrow in studentEssay against that image. If no image is attached, state clearly that visual audit is based on prompt description only.',
          '- TASK 1 REWRITE GUARD: In upgradedEssay for Task 1, NEVER add an emotional/opinionated conclusion (e.g. "demonstrates the importance of preserving..."). End strictly after reporting the final stage/data.'
        ].join(' ')
      : [
          'TASK 2 CALIBRATION (2023+ Public Band Descriptors, WHOLE BANDS 1-9):',
          '- TR (scores.tr, 25%): Band 5 = partial answer, unclear position or underdeveloped main ideas; Band 6 = all parts addressed unevenly, relevant position but thin/repetitive development; Band 7 = all parts clearly addressed with a clear position throughout, though some arguments or concessions contain unelaborated assertions, mild over-generalisation, or minor focus drift (e.g. shifting to gym cost instead of outdoor health); Band 8 = thorough, tightly focused, well-extended arguments AND well-reasoned concessions with nuanced hedging — reserve Band 8 ONLY when support is genuinely deep without unsubstantiated claims.',
          '- PENALISE memorised/formulaic template chunks, over-generalised claims (e.g. absolute verbs like guarantees/eliminates without hedging), and irrelevant padding.'
        ].join(' ');

    var sharedRubric = [
      'SHARED CALIBRATION (25% each, Fit-Every-Feature rule — scores.tr, cc, lr, gra MUST be WHOLE INTEGERS 1-9; overall is floored to nearest 0.5 separately):',
      '- CC: Band 5 = choppy/repetitive linkers or comma splices; Band 6 = clear overall progression but mechanical/faulty cohesion or comma splices; Band 7 = logical progression and clear central paragraph topics, BUT mechanical paragraph openers ("Firstly, ... / Secondly, ... / On the other hand, ...") or bare vague pronouns ("As a result, this creates...") cap CC at 7; Band 8 = seamless, unobtrusive sequencing and precise referencing throughout.',
      '- LR: Band 4 = very basic/repetitive lexis with frequent word-choice, word-form, or spelling errors causing strain; Band 5 = limited/repetitive lexis with noticeable errors or informal phrasing; Band 6 = adequate range OR clean/readable essay that relies on basic repetitive modifiers ("big parks", "big cities", "important role") and 3+ unnatural/imprecise collocations (e.g. "high buildings", "release stress", "a big amount of money", "more friendly") — CAP LR AT 6 when these unnatural collocations/basic repetitions appear even if grammar is fairly clean; Band 7 = flexible & natural collocations with style awareness and only rare slips; Band 8 = wide, fluent, sophisticated lexis used naturally (e.g. "upward mobility", "institutional knowledge", "groupthink", "operational efficiency") with rare slips.',
      '- GRA: Band 5 = basic structures, frequent errors causing strain; Band 6 = mix of simple/complex with recurring errors/comma splices; Band 7 = good variety of complex structures and frequent error-free sentences, BUT subtle article/preposition slips (e.g. missing "the", "people from different ages") or mostly standard clause patterns cap GRA at 7; Band 8 = genuinely wide structural range (participle clauses, parallel/concessive variety, clean punctuation) used flexibly with the vast majority of sentences error-free.'
    ].join(' ');

    var rulesAndSchema = [
      'STRICT FEEDBACK RULES:',
      '1. STRICT CRITERION ISOLATION: Place each flaw in ONLY its primary criterion under criteriaIssues.{tr,cc,lr,gra} (max 5 highest-impact issues per criterion). Do NOT put vocabulary issues in TA/TR or sentence complexity advice in CC.',
      '2. SCORE-EVIDENCE CONSISTENCY: For EVERY criterion scored <= 7, provide 1-3 concise concrete issues in criteriaIssues[criterion] with VERBATIM evidenceQuote from studentEssay; for Band 8, provide 1 concise polish issue. NEVER leave criteriaIssues[k] empty for any score <= 8.',
      '3. SURGICAL EVIDENCE & NEXT BAND TARGET: Every evidenceQuote in criteriaIssues and sentenceUpgrades MUST be copied VERBATIM from studentEssay. NEVER downgrade existing C1/C2 lexis (e.g. "master the nuances"). In nextBandTips[k], target EXACTLY Band (score[k] + 1).',
      '4. UPGRADES REQUIRED FOR BOTH TASK 1 & TASK 2: Provide 3-4 sentenceUpgrades, 5-7 NEW concise vocabTable items (collocations/words NOT already appearing in studentEssay, exampleEn <= 14 words), and upgradedEssay (preserving original paragraph boundaries with "\\n\\n"). Use single quotes (\'...\') inside Vietnamese explanations; NEVER put unescaped double quotes inside JSON strings.',
      '5. Respond ONLY in valid JSON with exact keys:',
      '{"scores":{"tr":7,"cc":7,"lr":7,"gra":7},"chartReadingVi":"' + (isTask1 ? '2-4 Vietnamese sentences reading the chart/prompt objectively' : '') + '","summaryVi":"2 natural Vietnamese sentences stating main strength and top priority fix (NO English prefixes)","priorityAlerts":[{"severity":"critical|major|tip","criterion":"' + (isTask1 ? 'TA' : 'TR') + '|CC|LR|GRA","titleVi":"short title","detailVi":"1 concise Vietnamese sentence"}],"criteriaFeedback":{"tr":"1-2 concise Vietnamese sentences","cc":"1-2 concise Vietnamese sentences","lr":"1-2 concise Vietnamese sentences","gra":"1-2 concise Vietnamese sentences"},"nextBandTips":{"tr":"1 concise Vietnamese sentence to reach Band N+1","cc":"...","lr":"...","gra":"..."},"criteriaIssues":{"tr":[{"evidenceQuote":"exact phrase","fix":"minimal fix","reasonVi":"1 concise Vietnamese sentence","howToFixVi":"1 short Vietnamese fix","severity":"major"}],"cc":[{"evidenceQuote":"exact phrase","fix":"minimal fix","reasonVi":"1 concise Vietnamese sentence","howToFixVi":"1 short Vietnamese fix","severity":"major"}],"lr":[{"evidenceQuote":"exact phrase","fix":"minimal fix","reasonVi":"1 concise Vietnamese sentence","howToFixVi":"1 short Vietnamese fix","severity":"minor"}],"gra":[{"evidenceQuote":"exact phrase","fix":"minimal fix","reasonVi":"1 concise Vietnamese sentence","howToFixVi":"1 short Vietnamese fix","severity":"major"}]},"sentenceUpgrades":[{"evidenceQuote":"exact sentence","upgradedSentence":"Band 8.0+ sentence","targetBand":8,"techniqueVi":"1 concise Vietnamese explanation"}],"vocabTable":[{"word":"new academic phrase not in essay","pos":"(n/v/adj/phrase)","band":"8.0","meaningVi":"Vietnamese meaning","replaceFrom":"simpler word from essay or empty","exampleEn":"concise academic sentence <= 14 words"}],"upgradedEssay":"Full Band 8.0+ rewrite preserving student ideas & paragraph structure with \\n\\n between paragraphs","strengths":["Vietnamese"],"improvements":["Vietnamese"]}'
    ].join(' ');

    return [
      'You are a Senior Certified IELTS Writing Examiner grading strictly with WHOLE BANDS (1-9) per criterion. NEVER over-score weak writing.',
      rubricAnchors,
      sharedRubric,
      rulesAndSchema
    ].join(' ');
  }

  /**
   * Phase 1 (Task 1 Vision): Extract objective visual facts from chart/diagram image
   */
  function buildWritingChartPrompt(opts) {
    var o = opts || {};
    return [
      'You are an IELTS Academic Writing Task 1 Visual Fact-Checker.',
      'Inspect the attached chart/diagram/process/map image carefully. Read Y-axis tick marks and horizontal/vertical gridlines precisely; do NOT guess or invent unseen labels or values.',
      'For bar/line/pie/table charts: list chart type, axes, units, exact time periods, and a compact structured "series -> {year/category: value}" table in chartFactsEn (prefix "~" only when estimating between gridlines without printed numbers), plus highest/lowest points and crossovers.',
      'For process diagrams or maps: list EXACT count and exact spelling of every stage/label/zone and all arrow directions.',
      o.prompt ? ('Task prompt context: ' + String(o.prompt).slice(0, 600)) : '',
      'Respond ONLY in valid JSON with exact keys:',
      '{"chartReadingVi":"2-4 concise objective Vietnamese sentences summarizing the image (type, exact count of stages/categories, units/zones, key trends or cycle direction).","chartFactsEn":"Single English text string (NOT a nested JSON object) containing a factual inventory with a compact series -> {year/category: value} table (or stage count & arrow flow), every visible label, and main trends."}'
    ].filter(Boolean).join(' ');
  }

  /**
   * Phase 2 (Examiner Scoring & Surgical Audit): Whole-band scores (1-9) + isolated criterion issues
   */
  function buildWritingScorePrompt(taskType, opts) {
    var o = opts || {};
    var isTask1 = taskType === 'task1';
    var rubricAnchors = isTask1
      ? [
          'TASK 1 ACADEMIC CALIBRATION (2023+ Public Band Descriptors, WHOLE BANDS 1-9):',
          '- TA (scores.tr, 25%): Band 5 = mechanical detail recount, missing overview or inaccurate data/stage count; Band 6 = overview attempted, some inaccurate details or minor speculation; Band 7 = clear overview of main trends/stages + key features highlighted accurately without speculation; Band 8 = all requirements covered sufficiently, accurate data/stages and zero outside speculation.',
          '- Cross-check every number, stage count, label, and arrow direction in studentEssay against chartFactsEn (if provided).',
          '- VISUAL TOLERANCE: On charts without printed data labels, do NOT penalise minor +-1% estimation differences; flag ONLY clear misreads (>=2-3% off), wrong trends, or omitted key categories/years.',
          '- TIMEFRAME & TENSE: Check whether chart years are past, present, or future projections (e.g. 2030/2040); diagnose tense errors accurately (future projections need future/projection phrasing like "is projected to rise", NOT past tense).'
        ].join(' ')
      : [
          'TASK 2 CALIBRATION (2023+ Public Band Descriptors, WHOLE BANDS 1-9):',
          '- TR (scores.tr, 25%): Band 5 = partial answer, unclear position or underdeveloped main ideas; Band 6 = all parts addressed unevenly, relevant position but thin/over-generalised support; Band 7 = all parts clearly addressed with a clear position throughout, though some arguments or concessions contain unelaborated assertions, mild over-generalisation, or minor focus drift (e.g. shifting to gym cost instead of outdoor health); Band 8 = thorough, tightly focused, well-extended arguments AND well-reasoned concessions with nuanced hedging — reserve Band 8 ONLY when support is genuinely deep without unsubstantiated claims.',
          '- Flag absolute/over-generalised claims (e.g. guarantees/eliminates without qualification) under TR.'
        ].join(' ');

    return [
      'You are a Senior Certified IELTS Writing Examiner.',
      'Assign WHOLE INTEGER BANDS (1-9: 4, 5, 6, 7, 8, 9 — NO .5 increments) to the 4 criteria: scores.tr, scores.cc, scores.lr, scores.gra. Overall is computed separately by flooring to 0.5.',
      rubricAnchors,
      'SHARED CALIBRATION (25% each, Fit-Every-Feature rule):',
      '- CC: Band 5 = choppy/repetitive linkers or comma splices; Band 6 = clear progression but mechanical/faulty cohesion or comma splices; Band 7 = logical progression & clear central paragraph topics, BUT mechanical paragraph openers ("Firstly, ... / Secondly, ... / On the other hand, ...") or bare vague pronouns ("As a result, this creates...") cap CC at 7; Band 8 = seamless, unobtrusive sequencing and precise referencing.',
      '- LR: Band 4 = very basic/repetitive lexis with frequent word-choice/form/spelling errors causing strain; Band 5 = limited/repetitive lexis with noticeable errors/informal phrasing; Band 6 = adequate range OR clean/readable essay that relies on basic repetitive modifiers ("big parks", "big cities", "important role") and 3+ unnatural/imprecise collocations (e.g. "high buildings", "release stress", "a big amount of money", "more friendly") — CAP LR AT 6 when these unnatural collocations/basic repetitions appear even if grammar is fairly clean; Band 7 = flexible & natural collocations with style awareness and rare slips; Band 8 = wide, fluent, sophisticated lexis used naturally (e.g. "upward mobility", "institutional knowledge", "groupthink", "operational efficiency") with rare slips.',
      '- GRA: Band 5 = basic structures, frequent errors; Band 6 = mix of simple/complex with recurring grammar/punctuation errors (e.g. comma splices); Band 7 = good variety of complex structures & frequent error-free sentences, BUT subtle article/preposition slips (e.g. missing "the", "people from different ages") or mostly standard clause patterns cap GRA at 7; Band 8 = genuinely wide structural range (participle clauses, parallel/concessive variety, clean punctuation) used flexibly with the vast majority error-free.',
      'STRICT AUDIT RULES:',
      '1. CRITERION ISOLATION: Put data/stage/prompt-coverage flaws ONLY in tr; paragraphing/linking/referencing flaws ONLY in cc; register/collocation/repetition flaws ONLY in lr; grammar/punctuation/clause-structure/tense flaws ONLY in gra.',
      '2. SCORE-EVIDENCE CONSISTENCY: Every criterion scored <= 7 MUST provide 1-3 concise concrete issues in criteriaIssues[criterion] with VERBATIM evidenceQuote from studentEssay; Band 8 MUST have 1 concise polish issue. NEVER leave criteriaIssues[k] empty for any score <= 8.',
      '3. NEVER downgrade genuine Band 8-9 vocabulary/collocations (e.g. "master the nuances", "upward mobility"). Fix only real flaws or register slips.',
      '4. In nextBandTips[k], state concisely in 1 sentence what is needed to reach Band (scores[k] + 1), matching exact target band. Use single quotes (\'...\') inside Vietnamese explanations; NEVER put unescaped double quotes inside JSON string values.',
      '5. Respond ONLY in valid JSON (do NOT output sentenceUpgrades, vocabTable, or upgradedEssay in this phase):',
      '{"scores":{"tr":7,"cc":7,"lr":7,"gra":7},"chartReadingVi":"' + (isTask1 ? '2-4 Vietnamese sentences summarizing chart facts or prompt' : '') + '","summaryVi":"2 natural Vietnamese sentences stating main strength and top priority fix (NO English prefixes)","priorityAlerts":[{"severity":"critical|major|tip","criterion":"' + (isTask1 ? 'TA' : 'TR') + '|CC|LR|GRA","titleVi":"short title","detailVi":"1 concise Vietnamese sentence"}],"criteriaFeedback":{"tr":"1-2 concise Vietnamese sentences","cc":"1-2 concise Vietnamese sentences","lr":"1-2 concise Vietnamese sentences","gra":"1-2 concise Vietnamese sentences"},"nextBandTips":{"tr":"1 concise Vietnamese sentence to reach Band (scores.tr + 1)","cc":"...","lr":"...","gra":"..."},"criteriaIssues":{"tr":[{"evidenceQuote":"exact phrase","fix":"minimal fix","reasonVi":"1 concise Vietnamese sentence","howToFixVi":"1 short Vietnamese fix","severity":"major"}],"cc":[{"evidenceQuote":"exact phrase","fix":"minimal fix","reasonVi":"1 concise Vietnamese sentence","howToFixVi":"1 short Vietnamese fix","severity":"major"}],"lr":[{"evidenceQuote":"exact phrase","fix":"minimal fix","reasonVi":"1 concise Vietnamese sentence","howToFixVi":"1 short Vietnamese fix","severity":"minor"}],"gra":[{"evidenceQuote":"exact phrase","fix":"minimal fix","reasonVi":"1 concise Vietnamese sentence","howToFixVi":"1 short Vietnamese fix","severity":"major"}]},"strengths":["Vietnamese"],"improvements":["Vietnamese"]}'
    ].join(' ');
  }

  /**
   * Phase 3 (Upgrades & Band 8.0+ Rewrite): Sentence upgrades, genuinely new vocabTable, structured rewrite
   */
  function buildWritingUpgradePrompt(taskType, opts) {
    var isTask1 = taskType === 'task1';
    return [
      'You are an IELTS Band 8.5+ Writing Coach upgrading a candidate essay.',
      'You will receive prompt, chartFactsEn (if Task 1), studentEssay, and examiner findings from Phase 2.',
      'STRICT RULES:',
      '1. sentenceUpgrades: Pick 3-4 weakest/improvable sentences from studentEssay. Copy evidenceQuote VERBATIM, provide a natural Band 8.0+ upgradedSentence, and explain the technique concisely in Vietnamese.',
      '2. vocabTable: Provide 5-7 high-value academic words or collocations relevant to this topic that DO NOT ALREADY APPEAR anywhere in studentEssay (never list words the student already used). Include Vietnamese meaning, replaceFrom (exact simpler/weak phrase from studentEssay or empty), and a concise exampleEn (<= 14 words).',
      isTask1
        ? '3. upgradedEssay: Rewrite the full essay at Band 8.0+ preserving the student core ideas and exact paragraph structure separated by "\\n\\n", keeping at least 150 words (target 165-205 words).'
        : '3. upgradedEssay: Rewrite the full essay at Band 8.0+ preserving the student core ideas and exact paragraph structure separated by "\\n\\n", developing body arguments so total length is ALWAYS at least 250 words (target 270-310 words).',
      isTask1
        ? '4. TASK 1 STRICT BOUNDARY & DATA FIDELITY: Keep Task 1 factual (Intro -> Overview -> Body 1 -> Body 2). Use ONLY the exact figures, years, and trends verified in chartFactsEn — NEVER alter or invent percentages/years, and NEVER add an opinion/moralizing conclusion paragraph.'
        : '4. TASK 2 STRICT BOUNDARY: Preserve logical paragraph separation (Intro -> Body 1 -> Body 2 -> Conclusion). Do NOT move body arguments into the introduction or mix paragraphs.',
      '5. Respond ONLY in valid JSON with exact keys:',
      '{"sentenceUpgrades":[{"evidenceQuote":"exact sentence","upgradedSentence":"Band 8.0+ sentence","targetBand":8,"techniqueVi":"Vietnamese explanation"}],"vocabTable":[{"word":"brand-new academic phrase","pos":"(n/v/adj/phrase)","band":"8.0","meaningVi":"Vietnamese meaning","replaceFrom":"simpler word from essay or empty","exampleEn":"concise academic sentence"}],"upgradedEssay":"Full Band 8.0+ rewrite with \\n\\n between paragraphs"}'
    ].join(' ');
  }

  function buildWritingCopyPrompt(payload) {
    var p = payload || {};
    var isTask1 = p.taskType === 'task1' || Number(p.minWords) === 150;
    var promptText = String(p.prompt || '').trim();
    var essayText = String(p.essayText || '').trim();
    var sampleText = String(p.sampleText || '').trim();
    var taskLabel = isTask1 ? 'IELTS Academic Writing Task 1' : 'IELTS Writing Task 2';
    var crit1Label = isTask1 ? 'Task Achievement (TA)' : 'Task Response (TR)';

    var lines = [
      'Hãy đóng vai Giám khảo IELTS chính thức (Senior Certified IELTS Examiner), chấm thật chặt theo chuẩn IELTS Public Band Descriptors (2023+ Fit-Every-Feature).',
      'Quy tắc chấm điểm: 4 tiêu chí thành phần chấm theo SỐ NGUYÊN 1–9; điểm Overall của bài viết là trung bình cộng 4 tiêu chí LÀM TRÒN XUỐNG nửa band gần nhất (0.5) — ví dụ TB 7.25 → 7.0, TB 7.75 → 7.5.',
      'Đề bài: ' + taskLabel,
      '',
      '=== ĐỀ BÀI ===',
      promptText || '(Xem đề bài đính kèm)',
      '',
      '=== BÀI VIẾT CỦA TÔI ===',
      essayText || '(Chưa nhập bài làm)'
    ];
    if (sampleText) {
      lines.push('', '=== BÀI MẪU THAM KHẢO BAND 8.0+ ===', sampleText);
    }
    lines.push(
      '',
      '=== YÊU CẦU CHẤM ĐIỂM & NÂNG CẤP CHI TIẾT ===',
      isTask1 ? '0. Nếu có hình biểu đồ đính kèm, hãy tóm tắt trước "Cách bạn đọc biểu đồ" (loại biểu đồ, trục, đơn vị, đếm đúng số giai đoạn/nhãn và chiều mũi tên) rồi mới đối chiếu số liệu trong bài.' : '',
      '1. Bảng điểm 4 tiêu chí nguyên 1–9 (mỗi tiêu chí 25%): ' + crit1Label + ', Coherence & Cohesion (CC), Lexical Resource (LR), Grammatical Range & Accuracy (GRA) và Overall Band (làm tròn xuống 0.5).',
      '2. Điểm chú ý ưu tiên (1–3 lỗi kéo tụt điểm nặng nhất cần sửa trước).',
      '3. Phân tích từng tiêu chí (cô lập đúng tiêu chí, mọi tiêu chí dưới Band 9 bắt buộc có dẫn chứng cụ thể, không hạ cấp từ vựng C1/C2 sẵn có) theo đúng cấu trúc:',
      "   'trích dẫn nguyên văn từ bài' → 'bản sửa tối thiểu'",
      '   • Lý do mất điểm (2 câu) + Cách sửa (1 câu) + Gợi ý "Để lên Band N+1" đúng mốc kế tiếp.',
      '4. Bảng từ vựng/collocations học thuật gợi ý MỚI (chưa có trong bài viết của tôi) + nâng cấp 3–5 câu yếu nhất lên Band 8.0+.',
      '5. Một bài viết lại hoàn chỉnh ở mức Band 8.0+ giữ nguyên ý chính & cấu trúc đoạn' + (isTask1 ? ' (KHÔNG thêm đoạn kết luận cảm tính ngoài biểu đồ).' : '.')
    );
    return lines.filter(function (x) { return x !== null; }).join('\n').replace(/\n{3,}/g, '\n\n');
  }

  function isPhraseAlreadyInEssay(phrase, sourceText) {
    var p = String(phrase || '').trim();
    if (!p || !sourceText) return false;
    var normPhrase = normalizeForMatch(p);
    var normEssay = normalizeForMatch(sourceText);
    if (!normPhrase || !normEssay) return false;
    var escaped = normPhrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp('(?:^|\\s)' + escaped + '(?:\\s|$)', 'i').test(normEssay)) {
      return true;
    }
    var chk = locateQuoteInSource(p, sourceText);
    return Boolean(chk && chk.verified && (chk.matchType === 'exact' || chk.matchType === 'normalized_punct'));
  }

  /**
   * Tier 2/3 Verification Pipeline: Verify ANY LLM JSON response against the learner's source text.
   * Checks every grammarFix & lexicalUpgrade quote against sourceText + applies Band Sanity Guard.
   */
  function verifyLlmRubricResponse(rawJson, sourceText, opts) {
    var o = opts || {};
    var skill = o.skill === 'speaking' ? 'speaking' : 'writing';
    var parsed = rawJson;
    if (typeof rawJson === 'string') {
      parsed = parseJsonLenient(rawJson);
    }
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('LLM payload không phải đối tượng JSON hợp lệ.');
    }

    var metrics = o.metrics || analyzeDeterministicMetrics(sourceText, { skill: skill, prompt: o.prompt });
    var verifiedCount = 0;
    var unverifiedCount = 0;
    var advisoryCount = 0;

    function verifyItemList(list, quoteKeys, maxCount) {
      if (!Array.isArray(list)) return [];
      var sliced = typeof maxCount === 'number' ? list.slice(0, maxCount) : list;
      return sliced.map(function (item) {
        if (!item || typeof item !== 'object') return null;
        var quote = '';
        for (var i = 0; i < quoteKeys.length; i++) {
          if (item[quoteKeys[i]] && String(item[quoteKeys[i]]).trim()) {
            quote = String(item[quoteKeys[i]]).trim();
            break;
          }
        }
        var chk = locateQuoteInSource(quote, sourceText);
        if (chk.isAdvisory) {
          advisoryCount++;
        } else if (chk.verified) {
          verifiedCount++;
        } else {
          unverifiedCount++;
        }
        return Object.assign({}, item, {
          evidenceQuote: quote,
          verified: chk.verified,
          isAdvisory: chk.isAdvisory,
          matchType: chk.matchType,
          similarity: chk.similarity,
          matchedSpan: chk.matchedSpan,
          start: chk.start,
          end: chk.end
        });
      }).filter(Boolean);
    }

    var rawScores = parsed.scores || {};
    var sanityAdjustments = [];
    var finalScores = {};
    var overallBand = 0;

    if (skill === 'writing') {
      var isTask1 = o.taskType === 'task1' || Number(o.minWords) === 150;
      var taskType = isTask1 ? 'task1' : 'task2';
      var fallback = buildDeterministicWritingReport(sourceText, o);

      var rawIssues = (parsed.criteriaIssues && typeof parsed.criteriaIssues === 'object') ? parsed.criteriaIssues : {};
      var v2Issues = {
        tr: verifyItemList(rawIssues.tr || rawIssues.ta || [], ['evidenceQuote', 'original', 'quote', 'from'], 5).map(function (it) {
          return Object.assign({}, it, {
            fix: String(it.fix || it.corrected || it.upgrade || '').trim(),
            reasonVi: String(it.reasonVi || it.noteVi || '').trim(),
            howToFixVi: String(it.howToFixVi || '').trim(),
            severity: /^(critical|major|minor)$/i.test(String(it.severity || '')) ? String(it.severity).toLowerCase() : 'major'
          });
        }),
        cc: verifyItemList(rawIssues.cc || [], ['evidenceQuote', 'original', 'quote', 'from'], 5).map(function (it) {
          return Object.assign({}, it, {
            fix: String(it.fix || it.corrected || it.upgrade || '').trim(),
            reasonVi: String(it.reasonVi || it.noteVi || '').trim(),
            howToFixVi: String(it.howToFixVi || '').trim(),
            severity: /^(critical|major|minor)$/i.test(String(it.severity || '')) ? String(it.severity).toLowerCase() : 'major'
          });
        }),
        lr: verifyItemList(rawIssues.lr || [], ['evidenceQuote', 'original', 'quote', 'from'], 5).map(function (it) {
          return Object.assign({}, it, {
            fix: String(it.fix || it.corrected || it.upgrade || '').trim(),
            reasonVi: String(it.reasonVi || it.noteVi || '').trim(),
            howToFixVi: String(it.howToFixVi || '').trim(),
            severity: /^(critical|major|minor)$/i.test(String(it.severity || '')) ? String(it.severity).toLowerCase() : 'minor'
          });
        }),
        gra: verifyItemList(rawIssues.gra || [], ['evidenceQuote', 'original', 'quote', 'from'], 5).map(function (it) {
          return Object.assign({}, it, {
            fix: String(it.fix || it.corrected || it.upgrade || '').trim(),
            reasonVi: String(it.reasonVi || it.noteVi || '').trim(),
            howToFixVi: String(it.howToFixVi || '').trim(),
            severity: /^(critical|major|minor)$/i.test(String(it.severity || '')) ? String(it.severity).toLowerCase() : 'major'
          });
        })
      };

      var hasV2Issues = Boolean(v2Issues.tr.length || v2Issues.cc.length || v2Issues.lr.length || v2Issues.gra.length);
      var rawGrammarFixes = verifyItemList(parsed.grammarFixes || parsed.corrections || [], ['evidenceQuote', 'original', 'quote', 'from'], 10);
      var rawLexicalUpgrades = verifyItemList(parsed.lexicalUpgrades || parsed.vocabUpgrades || [], ['evidenceQuote', 'from', 'original', 'quote'], 10);
      var sentenceUpgrades = verifyItemList(parsed.sentenceUpgrades || [], ['evidenceQuote', 'original', 'from'], 5).map(function (su) {
        return {
          evidenceQuote: su.evidenceQuote,
          upgradedSentence: String(su.upgradedSentence || su.upgraded || su.fix || '').trim(),
          targetBand: roundIeltsBand(su.targetBand || 8.0),
          techniqueVi: String(su.techniqueVi || su.noteVi || '').trim(),
          verified: su.verified,
          isAdvisory: su.isAdvisory,
          matchType: su.matchType,
          similarity: su.similarity,
          matchedSpan: su.matchedSpan,
          start: su.start,
          end: su.end
        };
      });

      // Bidirectional compatibility between v1 flat lists and v2 per-criterion lists (without double-counting verification stats)
      if (!hasV2Issues) {
        v2Issues.gra = rawGrammarFixes.slice(0, 5).map(function (g) {
          return Object.assign({}, g, {
            fix: String(g.corrected || g.fix || '').trim(),
            reasonVi: String(g.noteVi || g.reasonVi || '').trim(),
            howToFixVi: String(g.howToFixVi || '').trim(),
            severity: /^(critical|major|minor)$/i.test(String(g.severity || '')) ? String(g.severity).toLowerCase() : 'major'
          });
        });
        v2Issues.lr = rawLexicalUpgrades.slice(0, 5).map(function (u) {
          return Object.assign({}, u, {
            fix: String(u.upgrade || u.fix || '').trim(),
            reasonVi: String(u.meaningVi || u.reasonVi || '').trim(),
            howToFixVi: String(u.howToFixVi || '').trim(),
            severity: 'minor'
          });
        });
      }

      var grammarFixes = rawGrammarFixes.length
        ? rawGrammarFixes
        : v2Issues.gra.concat(v2Issues.cc).slice(0, 8).map(function (it) {
          return Object.assign({}, it, {
            original: it.evidenceQuote,
            corrected: it.fix,
            noteVi: [it.reasonVi, it.howToFixVi].filter(Boolean).join(' ')
          });
        });

      // Post-check 1: Filter vocabTable items that already appear verbatim in sourceText
      var filteredDuplicateVocabCount = 0;
      var vocabTable = Array.isArray(parsed.vocabTable)
        ? parsed.vocabTable.slice(0, 12).map(function (v) {
          if (!v || typeof v !== 'object') return null;
          var word = String(v.word || v.term || '').trim();
          if (!word) return null;
          if (isPhraseAlreadyInEssay(word, sourceText)) {
            filteredDuplicateVocabCount++;
            return null;
          }
          return {
            word: word,
            pos: String(v.pos || '(phrase)').trim(),
            band: String(v.band || '8.0').trim(),
            meaningVi: String(v.meaningVi || v.meaning || '').trim(),
            replaceFrom: String(v.replaceFrom || v.from || '').trim(),
            exampleEn: String(v.exampleEn || v.example || '').trim()
          };
        }).filter(Boolean).slice(0, 10)
        : fallback.vocabTable;

      var lexicalUpgrades = rawLexicalUpgrades.length
        ? rawLexicalUpgrades
        : v2Issues.lr.slice(0, 8).map(function (it) {
          return Object.assign({}, it, {
            from: it.evidenceQuote,
            upgrade: it.fix,
            meaningVi: [it.reasonVi, it.howToFixVi].filter(Boolean).join(' ')
          });
        });

      var totalChecked = verifiedCount + unverifiedCount;
      var groundingRatePct = totalChecked > 0 ? Math.round((verifiedCount / totalChecked) * 100) : 100;
      var status = unverifiedCount === 0 ? 'verified' : (groundingRatePct >= 60 ? 'partial_warning' : 'flagged');

      var inputScores = {
        tr: rawScores.tr != null ? rawScores.tr : (rawScores.ta != null ? rawScores.ta : fallback.scores.tr),
        cc: rawScores.cc != null ? rawScores.cc : fallback.scores.cc,
        lr: rawScores.lr != null ? rawScores.lr : fallback.scores.lr,
        gra: rawScores.gra != null ? rawScores.gra : fallback.scores.gra
      };

      var majorGrammarCount = (hasV2Issues ? v2Issues.gra : rawGrammarFixes).filter(function (g) {
        return g && g.verified && !g.isAdvisory && String(g.severity || 'major').toLowerCase() !== 'minor';
      }).length;

      var guarded = applyWritingBandSanityGuard(inputScores, metrics, Object.assign({}, o, {
        majorGrammarCount: majorGrammarCount,
        reportedOverall: parsed.overallBand != null ? parsed.overallBand : parsed.overall
      }));
      finalScores = guarded.scores;
      overallBand = guarded.overall;
      sanityAdjustments = guarded.adjustments;

      var cf = parsed.criteriaFeedback || {};
      var nbt = parsed.nextBandTips || {};
      var fallbackTips = buildDeterministicNextBandTips(finalScores, metrics, isTask1, Number(o.minWords) || (isTask1 ? 150 : 250));

      var criteriaFeedback = {
        tr: String(cf.tr || cf.ta || fallback.criteriaFeedback.tr).trim(),
        cc: String(cf.cc || fallback.criteriaFeedback.cc).trim(),
        lr: String(cf.lr || fallback.criteriaFeedback.lr).trim(),
        gra: String(cf.gra || fallback.criteriaFeedback.gra).trim()
      };

      // Post-check 2: Normalize nextBandTips to exact Band (N + 1)
      var normalizedTips = {};
      ['tr', 'cc', 'lr', 'gra'].forEach(function (ck) {
        var rawTip = String((ck === 'tr' ? (nbt.tr || nbt.ta) : nbt[ck]) || fallbackTips[ck] || '').trim();
        var curInt = Math.max(4, Math.min(9, Math.floor(Number(finalScores[ck]) || 5)));
        var targetInt = Math.min(9, curInt + 1);
        if (rawTip && curInt < 9) {
          rawTip = rawTip.replace(/(đạt(?:\s+được)?|lên(?:\s+mức)?|chạm(?:\s+ngưỡng)?|vươn\s+tới|hướng\s+tới|reach)\s+band\s+(\d(?:\.[05])?)/gi, function (full, verb, numStr) {
            var mentionedVal = parseFloat(numStr);
            return (Math.abs(mentionedVal - targetInt) > 0.01) ? (verb + ' Band ' + targetInt) : full;
          });
        }
        normalizedTips[ck] = rawTip;
      });

      // Post-check 3: Score-evidence consistency (flag & attach advisory if score <= 7 has 0 issues)
      var missingEvidenceCriteria = [];
      ['tr', 'cc', 'lr', 'gra'].forEach(function (ck) {
        if (Number(finalScores[ck]) <= 7 && v2Issues[ck].length === 0) {
          missingEvidenceCriteria.push(ck.toUpperCase());
          if (criteriaFeedback[ck] && criteriaFeedback[ck].length >= 15) {
            v2Issues[ck].push({
              evidenceQuote: '(Tổng thể tiêu chí)',
              fix: '',
              reasonVi: criteriaFeedback[ck],
              howToFixVi: normalizedTips[ck] || fallbackTips[ck] || '',
              severity: Number(finalScores[ck]) <= 6 ? 'major' : 'minor',
              verified: true,
              isAdvisory: true,
              matchType: 'advisory',
              similarity: 1.0,
              matchedSpan: '',
              start: -1,
              end: -1
            });
            advisoryCount++;
          }
        }
      });

      // Post-check 4: Trim speculative/emotional concluding paragraph invented in Task 1 upgradedEssay
      var upgradedEssay = String(parsed.upgradedEssay || '').trim();
      var trimmedTask1Speculation = false;
      if (isTask1 && upgradedEssay) {
        var paras = upgradedEssay.split(/\r?\n\s*\r?\n+/).map(function (p) { return p.trim(); }).filter(Boolean);
        if (paras.length >= 3) {
          var lastPara = paras[paras.length - 1];
          var looksLikeClosingOverview = /^overall,\s+(?:the|this\s+(?:diagram|chart|graph|process|cycle|table|map)|there\s+are|it\s+is\s+clear)/i.test(lastPara);
          var hasSpeculativeEnding = /\b(in conclusion|to conclude|overall,?\s+this\s+highlights|demonstrates the importance|highlights the (?:complex|fascinating)|preserving the delicate balance|vital to protect|crucial for (?:our|its|human|future)|we must preserve)\b/i.test(lastPara);
          var hasConcreteData = /\d+%|\b(?:19|20)\d{2}\b/.test(lastPara);
          if (!looksLikeClosingOverview && hasSpeculativeEnding && !hasConcreteData) {
            paras.pop();
            upgradedEssay = paras.join('\n\n');
            trimmedTask1Speculation = true;
          }
        }
      }

      var priorityAlerts = Array.isArray(parsed.priorityAlerts) && parsed.priorityAlerts.length
        ? parsed.priorityAlerts.slice(0, 4).map(function (al) {
          if (!al || typeof al !== 'object') return null;
          return {
            severity: /^(critical|major|tip)$/i.test(String(al.severity || '')) ? String(al.severity).toLowerCase() : 'major',
            criterion: String(al.criterion || (isTask1 ? 'TA' : 'TR')).toUpperCase().slice(0, 4),
            titleVi: String(al.titleVi || al.title || '').trim(),
            detailVi: String(al.detailVi || al.detail || '').trim()
          };
        }).filter(function (x) { return x && (x.titleVi || x.detailVi); })
        : fallback.priorityAlerts;

      return {
        schemaVersion: 2,
        taskType: taskType,
        source: o.source || 'llm_verified',
        tierLabel: o.tierLabel || 'Tầng 3 · AI Examiner + Lớp Kiểm Chứng Trích Dẫn',
        model: o.model || parsed.model || DEFAULT_GEMINI_MODEL,
        visionUsed: Boolean(o.visionUsed),
        quota: o.quota || null,
        usage: o.usage || null,
        tokenBudget: o.tokenBudget || null,
        chartReadingVi: String(parsed.chartReadingVi || '').trim(),
        notRated: false,
        metrics: metrics,
        scores: finalScores,
        overallBand: overallBand,
        summaryVi: cleanSummaryVi(parsed.summaryVi || fallback.summaryVi),
        priorityAlerts: priorityAlerts,
        criteriaFeedback: criteriaFeedback,
        nextBandTips: normalizedTips,
        criteriaIssues: v2Issues,
        sentenceUpgrades: sentenceUpgrades,
        vocabTable: vocabTable,
        upgradedEssay: upgradedEssay,
        strengths: Array.isArray(parsed.strengths) && parsed.strengths.length ? parsed.strengths.slice(0, 4) : fallback.strengths,
        improvements: Array.isArray(parsed.improvements) && parsed.improvements.length ? parsed.improvements.slice(0, 4) : fallback.improvements,
        grammarFixes: grammarFixes.length ? grammarFixes : fallback.grammarFixes,
        lexicalUpgrades: lexicalUpgrades.length ? lexicalUpgrades : fallback.lexicalUpgrades,
        verification: {
          totalChecked: totalChecked,
          verifiedCount: verifiedCount,
          unverifiedCount: unverifiedCount,
          advisoryCount: advisoryCount,
          groundingRatePct: groundingRatePct,
          status: status,
          sanityAdjustments: sanityAdjustments,
          sanityPassed: sanityAdjustments.length === 0,
          filteredDuplicateVocabCount: filteredDuplicateVocabCount,
          missingEvidenceCriteria: missingEvidenceCriteria,
          trimmedTask1Speculation: trimmedTask1Speculation,
          scoringMethod: 'ielts_writing_floor_half'
        },
        gradedAt: Date.now()
      };
    }

    var rawSpIssues = (parsed.criteriaIssues && typeof parsed.criteriaIssues === 'object') ? parsed.criteriaIssues : {};
    var spIssues = {
      fc: verifyItemList(rawSpIssues.fc || [], ['evidenceQuote', 'original', 'quote', 'from'], 5).map(function (it) {
        return Object.assign({}, it, {
          fix: String(it.fix || it.corrected || it.upgrade || '').trim(),
          reasonVi: String(it.reasonVi || it.noteVi || '').trim(),
          howToFixVi: String(it.howToFixVi || '').trim(),
          severity: /^(critical|major|minor)$/i.test(String(it.severity || '')) ? String(it.severity).toLowerCase() : 'major'
        });
      }),
      lr: verifyItemList(rawSpIssues.lr || [], ['evidenceQuote', 'original', 'quote', 'from'], 5).map(function (it) {
        return Object.assign({}, it, {
          fix: String(it.fix || it.corrected || it.upgrade || '').trim(),
          reasonVi: String(it.reasonVi || it.noteVi || '').trim(),
          howToFixVi: String(it.howToFixVi || '').trim(),
          severity: /^(critical|major|minor)$/i.test(String(it.severity || '')) ? String(it.severity).toLowerCase() : 'minor'
        });
      }),
      gra: verifyItemList(rawSpIssues.gra || [], ['evidenceQuote', 'original', 'quote', 'from'], 5).map(function (it) {
        return Object.assign({}, it, {
          fix: String(it.fix || it.corrected || it.upgrade || '').trim(),
          reasonVi: String(it.reasonVi || it.noteVi || '').trim(),
          howToFixVi: String(it.howToFixVi || '').trim(),
          severity: /^(critical|major|minor)$/i.test(String(it.severity || '')) ? String(it.severity).toLowerCase() : 'major'
        });
      }),
      pr: verifyItemList(rawSpIssues.pr || [], ['evidenceQuote', 'original', 'quote', 'from'], 5).map(function (it) {
        return Object.assign({}, it, {
          fix: String(it.fix || it.corrected || it.upgrade || '').trim(),
          reasonVi: String(it.reasonVi || it.noteVi || '').trim(),
          howToFixVi: String(it.howToFixVi || '').trim(),
          severity: /^(critical|major|minor)$/i.test(String(it.severity || '')) ? String(it.severity).toLowerCase() : 'minor'
        });
      })
    };

    var hasSpV2Issues = Boolean(spIssues.fc.length || spIssues.lr.length || spIssues.gra.length || spIssues.pr.length);
    var grammarFixes = verifyItemList(parsed.grammarFixes || parsed.corrections || [], ['evidenceQuote', 'original', 'quote', 'from'], 8);
    var lexicalUpgrades = verifyItemList(parsed.lexicalUpgrades || parsed.vocabUpgrades || [], ['evidenceQuote', 'from', 'original', 'quote'], 8);
    var spSentenceUpgrades = verifyItemList(parsed.sentenceUpgrades || [], ['evidenceQuote', 'original', 'from'], 5).map(function (su) {
      return {
        evidenceQuote: su.evidenceQuote,
        upgradedSentence: String(su.upgradedSentence || su.upgraded || su.fix || '').trim(),
        targetBand: roundIeltsBand(su.targetBand || 8.0),
        techniqueVi: String(su.techniqueVi || su.noteVi || '').trim(),
        verified: su.verified,
        isAdvisory: su.isAdvisory,
        matchType: su.matchType,
        similarity: su.similarity,
        matchedSpan: su.matchedSpan,
        start: su.start,
        end: su.end
      };
    });

    if (!hasSpV2Issues) {
      spIssues.gra = grammarFixes.slice(0, 5).map(function (g) {
        return Object.assign({}, g, {
          fix: String(g.corrected || g.fix || '').trim(),
          reasonVi: String(g.noteVi || g.reasonVi || '').trim(),
          howToFixVi: String(g.howToFixVi || '').trim(),
          severity: 'major'
        });
      });
      spIssues.lr = lexicalUpgrades.slice(0, 5).map(function (u) {
        return Object.assign({}, u, {
          fix: String(u.upgrade || u.fix || '').trim(),
          reasonVi: String(u.meaningVi || u.reasonVi || '').trim(),
          howToFixVi: String(u.howToFixVi || '').trim(),
          severity: 'minor'
        });
      });
    }

    var spFilteredVocabCount = 0;
    var spVocabTable = Array.isArray(parsed.vocabTable)
      ? parsed.vocabTable.slice(0, 12).map(function (v) {
        if (!v || typeof v !== 'object') return null;
        var word = String(v.word || v.term || '').trim();
        if (!word) return null;
        if (isPhraseAlreadyInEssay(word, sourceText)) {
          spFilteredVocabCount++;
          return null;
        }
        return {
          word: word,
          pos: String(v.pos || '(phrase)').trim(),
          band: String(v.band || '8.0').trim(),
          meaningVi: String(v.meaningVi || v.meaning || '').trim(),
          replaceFrom: String(v.replaceFrom || v.from || '').trim(),
          exampleEn: String(v.exampleEn || v.example || '').trim()
        };
      }).filter(Boolean).slice(0, 10)
      : [];

    var spMissingEvidenceCriteria = [];
    var spCf = parsed.criteriaFeedback || {};
    var spNbt = parsed.nextBandTips || {};
    var spRawScoresCheck = parsed.scores || {};
    ['fc', 'lr', 'gra', 'pr'].forEach(function (ck) {
      var sVal = Number(spRawScoresCheck[ck]);
      if (isFinite(sVal) && sVal > 0 && sVal <= 7 && spIssues[ck].length === 0) {
        spMissingEvidenceCriteria.push(ck.toUpperCase());
        var fbStr = String(spCf[ck] || '').trim();
        if (fbStr.length >= 15) {
          spIssues[ck].push({
            evidenceQuote: '(Tổng thể tiêu chí)',
            fix: '',
            reasonVi: fbStr,
            howToFixVi: String(spNbt[ck] || '').trim(),
            severity: sVal <= 6 ? 'major' : 'minor',
            verified: true,
            isAdvisory: true,
            matchType: 'advisory',
            similarity: 1.0,
            matchedSpan: '',
            start: -1,
            end: -1
          });
          advisoryCount++;
        }
      }
    });

    var totalChecked = verifiedCount + unverifiedCount;
    var groundingRatePct = totalChecked > 0 ? Math.round((verifiedCount / totalChecked) * 100) : 100;
    var status = unverifiedCount === 0 ? 'verified' : (groundingRatePct >= 60 ? 'partial_warning' : 'flagged');

    // Speaking verification pass
    var spCaps = (o.evidence && o.evidence.caps) || { fc: 9, lr: 9, gra: 9, pr: 9 };
    var spRaw = o.rawScores || rawScores || {};
    var spFinal = parsed.scores || {};
    ['fc', 'lr', 'gra', 'pr'].forEach(function (k) {
      var orig = Number(spRaw[k]);
      var fin = Number(spFinal[k]);
      var capVal = Number(spCaps[k]);
      if (isFinite(orig) && orig > 0 && isFinite(capVal) && orig > capVal) {
        sanityAdjustments.push({
          criterion: k.toUpperCase(),
          original: roundIeltsBand(orig),
          adjusted: roundIeltsBand(isFinite(fin) && fin > 0 ? fin : capVal),
          reasonVi: (o.evidence && o.evidence.reasons && o.evidence.reasons.length)
            ? o.evidence.reasons[0]
            : ('Giới hạn trần bằng chứng nói (' + capVal.toFixed(1) + ').')
        });
      }
    });

    return {
      schemaVersion: 2,
      summaryVi: cleanSummaryVi(parsed.summaryVi || ''),
      grammarFixes: grammarFixes,
      vocabUpgrades: lexicalUpgrades,
      criteriaIssues: spIssues,
      sentenceUpgrades: spSentenceUpgrades,
      vocabTable: spVocabTable,
      nextBandTips: (parsed.nextBandTips && typeof parsed.nextBandTips === 'object') ? parsed.nextBandTips : {},
      improvedSample: String(parsed.improvedSample || parsed.upgradedEssay || '').trim(),
      metrics: metrics,
      verification: {
        totalChecked: totalChecked,
        verifiedCount: verifiedCount,
        unverifiedCount: unverifiedCount,
        advisoryCount: advisoryCount,
        groundingRatePct: groundingRatePct,
        status: status,
        sanityAdjustments: sanityAdjustments,
        sanityPassed: sanityAdjustments.length === 0,
        filteredDuplicateVocabCount: spFilteredVocabCount,
        missingEvidenceCriteria: spMissingEvidenceCriteria
      }
    };
  }

  /**
   * Verify free-text pasted AI feedback (e.g., from ChatGPT/Claude Clipboard) by extracting quoted phrases.
   */
  function verifyPastedFeedbackText(pastedText, sourceText, opts) {
    var o = opts || {};
    var raw = String(pastedText || '');
    var metrics = analyzeDeterministicMetrics(sourceText, { skill: o.skill || 'writing' });

    // Extract quoted phrases like '...' or "..." or "..." -> "..."
    var quoteRx = /['"\u201C\u2018]([A-Za-z][A-Za-z0-9\s,'’-]{3,90})['"\u201D\u2019]\s*(?:->|→|=>|:)/g;
    var items = [];
    var seen = new Set();
    var m;
    while ((m = quoteRx.exec(raw)) !== null && items.length < 10) {
      var q = m[1].trim();
      if (q.split(/\s+/).length < 2 && q.length < 5) continue;
      if (seen.has(q.toLowerCase())) continue;
      seen.add(q.toLowerCase());
      var chk = verifyQuoteInSource(q, sourceText);
      items.push({
        evidenceQuote: q,
        original: q,
        corrected: '(Từ nhận xét AI bên ngoài)',
        noteVi: chk.verified ? 'Khớp với nội dung trong bài làm của bạn.' : 'Cụm từ này không xuất hiện trong bài làm — AI ngoài có thể đã suy diễn/ảo giác.',
        verified: chk.verified,
        isAdvisory: chk.isAdvisory,
        matchType: chk.matchType,
        similarity: chk.similarity
      });
    }

    var verifiedCount = items.filter(function (x) { return x.verified && !x.isAdvisory; }).length;
    var unverifiedCount = items.filter(function (x) { return !x.verified; }).length;
    var totalChecked = verifiedCount + unverifiedCount;
    var groundingRatePct = totalChecked > 0 ? Math.round((verifiedCount / totalChecked) * 100) : 100;

    var scores = Object.assign({}, o.scores || {});
    if (!(scores.tr || scores.cc || scores.lr || scores.gra)) {
      var pickBand = function (rx) {
        var mm = raw.match(rx);
        var val = mm ? parseFloat(mm[1]) : 0;
        return (val >= 1 && val <= 9) ? val : 0;
      };
      scores.tr = pickBand(/\b(?:TR|TA)\s*[:=]\s*([0-9](?:\.[05])?)/i);
      scores.cc = pickBand(/\bCC\s*[:=]\s*([0-9](?:\.[05])?)/i);
      scores.lr = pickBand(/\bLR\s*[:=]\s*([0-9](?:\.[05])?)/i);
      scores.gra = pickBand(/\bGRA\s*[:=]\s*([0-9](?:\.[05])?)/i);
    }
    var sanityAdjustments = [];
    if (scores.tr || scores.cc || scores.lr || scores.gra) {
      var guarded = applyWritingBandSanityGuard({
        tr: scores.tr || 6.0,
        cc: scores.cc || 6.0,
        lr: scores.lr || 6.0,
        gra: scores.gra || 6.0
      }, metrics, o);
      sanityAdjustments = guarded.adjustments;
    }

    return {
      source: 'external_verified',
      tierLabel: 'Kiểm tra trích dẫn nhận xét đã dán',
      metrics: metrics,
      items: items,
      verification: {
        totalChecked: totalChecked,
        verifiedCount: verifiedCount,
        unverifiedCount: unverifiedCount,
        advisoryCount: 0,
        groundingRatePct: groundingRatePct,
        status: unverifiedCount === 0 ? 'verified' : (groundingRatePct >= 60 ? 'partial_warning' : 'flagged'),
        sanityAdjustments: sanityAdjustments,
        sanityPassed: sanityAdjustments.length === 0
      }
    };
  }

  function normalizeGeminiModel(rawModel) {
    var m = String(rawModel || '').trim().replace(/^models\//i, '');
    if (!m) return DEFAULT_GEMINI_MODEL;
    if (/^[a-zA-Z0-9._:/-]{2,80}$/.test(m)) return m;
    return DEFAULT_GEMINI_MODEL;
  }

  // Config helpers (safe in both Browser & Node)
  function getConfig() {
    var cfg = { apiKey: '', proxyUrl: DEFAULT_PROXY_URL, judgePasskey: '', model: DEFAULT_GEMINI_MODEL, baseUrl: '', byokDailyTokenBudget: 0 };
    try {
      if (typeof localStorage !== 'undefined') {
        cfg.apiKey = String(localStorage.getItem(STORAGE_KEYS.apiKey) || '').trim();
        var storedProxy = localStorage.getItem(STORAGE_KEYS.proxyUrl);
        cfg.proxyUrl = storedProxy !== null ? String(storedProxy).trim() : DEFAULT_PROXY_URL;
        cfg.judgePasskey = String(localStorage.getItem(STORAGE_KEYS.judgePasskey) || '').trim();
        var rawM = String(localStorage.getItem(STORAGE_KEYS.model) || '').trim();
        cfg.model = normalizeGeminiModel(rawM);
        var rawBase = String(localStorage.getItem(STORAGE_KEYS.baseUrl) || '').trim();
        cfg.baseUrl = isSafeAiBaseUrl(rawBase) ? normalizeProxyUrl(rawBase) : '';
        var rawByokBudget = Number(String(localStorage.getItem(STORAGE_KEYS.byokDailyTokenBudget) || '').trim());
        cfg.byokDailyTokenBudget = (Number.isFinite(rawByokBudget) && rawByokBudget >= 1000) ? Math.round(rawByokBudget) : 0;
      }
    } catch (e) {}
    return cfg;
  }

  function saveConfig(partial) {
    try {
      if (typeof localStorage === 'undefined' || !partial) return;
      if (partial.apiKey !== undefined) {
        if (partial.apiKey) localStorage.setItem(STORAGE_KEYS.apiKey, String(partial.apiKey).trim());
        else localStorage.removeItem(STORAGE_KEYS.apiKey);
      }
      if (partial.proxyUrl !== undefined) {
        if (partial.proxyUrl) localStorage.setItem(STORAGE_KEYS.proxyUrl, String(partial.proxyUrl).trim());
        else localStorage.removeItem(STORAGE_KEYS.proxyUrl);
      }
      if (partial.judgePasskey !== undefined) {
        if (partial.judgePasskey) localStorage.setItem(STORAGE_KEYS.judgePasskey, String(partial.judgePasskey).trim());
        else localStorage.removeItem(STORAGE_KEYS.judgePasskey);
      }
      if (partial.model !== undefined) {
        var cleanModel = String(partial.model || '').trim();
        if (cleanModel) localStorage.setItem(STORAGE_KEYS.model, normalizeGeminiModel(cleanModel));
        else localStorage.removeItem(STORAGE_KEYS.model);
      }
      if (partial.baseUrl !== undefined) {
        var cleanBase = String(partial.baseUrl || '').trim();
        if (cleanBase && isSafeAiBaseUrl(cleanBase)) localStorage.setItem(STORAGE_KEYS.baseUrl, normalizeProxyUrl(cleanBase));
        else localStorage.removeItem(STORAGE_KEYS.baseUrl);
      }
      if (partial.byokDailyTokenBudget !== undefined) {
        var bNum = Number(String(partial.byokDailyTokenBudget || '').trim());
        if (Number.isFinite(bNum) && bNum >= 1000) {
          localStorage.setItem(STORAGE_KEYS.byokDailyTokenBudget, String(Math.round(bNum)));
        } else {
          localStorage.removeItem(STORAGE_KEYS.byokDailyTokenBudget);
        }
      }
    } catch (e) {}
  }

  function getAiConnectionMode(cfgOverride) {
    var cfg = cfgOverride || getConfig();
    var hasKey = Boolean(String(cfg.apiKey || '').trim());
    var hasProxy = canUseProxy(cfg.proxyUrl, cfg.judgePasskey);
    if (hasKey) {
      return {
        mode: 'byok',
        labelVi: 'BYOK · Không giới hạn',
        detailVi: 'Đang dùng API Key cá nhân lưu trên thiết bị (' + (cfg.model || DEFAULT_GEMINI_MODEL) + ').',
        canCallAi: true
      };
    }
    if (hasProxy) {
      return {
        mode: 'proxy',
        labelVi: 'Proxy Cá nhân',
        detailVi: 'Kết nối qua Proxy AI riêng đã xác thực Passkey.',
        canCallAi: true
      };
    }
    return {
      mode: 'offline',
      labelVi: 'Offline 0ms · Zero-PII',
      detailVi: 'Đang chấm định lượng 0ms trên thiết bị. Dán API Key cá nhân (BYOK) hoặc Passkey trong Cài đặt để bật chấm sâu AI.',
      canCallAi: false
    };
  }

  function formatFriendlyErrorVi(err) {
    if (!err) return 'Không thể kết nối AI lúc này, đang dùng kết quả chấm định lượng 0ms trên thiết bị.';
    var raw = typeof err === 'string' ? err : String(err.message || err.code || '');
    var status = typeof err === 'object' && err.status ? Number(err.status) : 0;
    var code = typeof err === 'object' && err.code ? String(err.code) : '';
    if (code === 'PASSKEY_REQUIRED' || status === 403 || /PASSKEY_REQUIRED|Personal AI Passkey/i.test(raw)) {
      return 'Proxy AI riêng đang bật khóa Passkey (Zero-PII). Hãy nhập API Key cá nhân (BYOK) hoặc Passkey trong Cài đặt AI để bật chấm sâu AI.';
    }
    if (raw === 'NO_KEY_OR_PROXY' || raw === 'NO_PROXY_CONFIGURED') {
      return 'Chưa cấu hình API Key cá nhân (BYOK) hoặc Passkey. Đang dùng kết quả chấm định lượng 0ms trên thiết bị (Zero-PII).';
    }
    if (status === 401 || /API_KEY_INVALID|API key not valid|incorrect api key|invalid_api_key/i.test(raw)) {
      return 'API Key không hợp lệ hoặc đã hết hạn. Vui lòng kiểm tra lại khóa trong Cài đặt AI.';
    }
    if (status === 429 || /rate limit|quota|resource_exhausted/i.test(raw)) {
      return 'AI tạm chạm giới hạn tần suất (429). Vui lòng đợi ít phút, đổi model dự phòng hoặc dùng nút Copy Prompt.';
    }
    if (status === 502 || status === 503 || /LLM_FAILED|AI_UNAVAILABLE/i.test(raw)) {
      return 'Máy chủ AI tạm bận hoặc phản hồi không ổn định. Hệ thống đã tự giữ kết quả chấm 0ms để bạn không mất bài.';
    }
    if (/timeout|aborted|Hết thời gian/i.test(raw)) {
      return 'Kết nối AI quá thời gian chờ. Hãy kiểm tra mạng hoặc thử lại với model nhanh hơn (vd: gemini-2.5-flash-lite).';
    }
    if (/Invalid JSON/i.test(raw)) {
      return 'AI trả về định dạng chưa chuẩn JSON. Hãy thử chấm lại hoặc đổi model trong Cài đặt AI.';
    }
    if (/Failed to fetch|NetworkError|Load failed/i.test(raw)) {
      return 'Không thể kết nối mạng tới nhà cung cấp AI (kiểm tra kết nối Internet hoặc Base URL).';
    }
    return raw;
  }

  function getUtcDayStamp(dateObj) {
    return (dateObj || new Date()).toISOString().slice(0, 10);
  }

  function getUtcResetIso(dayUtc) {
    var ms = Date.parse(dayUtc + 'T00:00:00Z');
    return Number.isFinite(ms) ? new Date(ms + 86400000).toISOString() : new Date(Date.now() + 86400000).toISOString();
  }

  function safeIntOrNull(n) {
    return Number.isSafeInteger(n) && n >= 0 ? n : null;
  }

  function formatCompactTokenCount(tokens) {
    var n = Math.max(0, Math.round(Number(tokens) || 0));
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 10000) return Math.round(n / 1000) + 'k';
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return String(n);
  }

  function formatResetTimeVnLabel(resetIso) {
    var ms = Date.parse(String(resetIso || ''));
    if (!Number.isFinite(ms)) return '07:00 VN (00:00 UTC)';
    var vnMs = ms + 7 * 3600000;
    var d = new Date(vnMs);
    var hh = String(d.getUTCHours()).padStart(2, '0');
    var mm = String(d.getUTCMinutes()).padStart(2, '0');
    return hh + ':' + mm + ' VN (00:00 UTC)';
  }

  function extractClientUsage(raw, promptChars, completionChars) {
    var r = (raw && typeof raw === 'object') ? raw : {};
    var p = safeIntOrNull(r.prompt_tokens != null ? r.prompt_tokens : r.promptTokenCount);
    var c = safeIntOrNull(r.completion_tokens != null ? r.completion_tokens : r.candidatesTokenCount);
    var t = safeIntOrNull(r.total_tokens != null ? r.total_tokens : r.totalTokenCount);
    var h = safeIntOrNull(r.thoughtsTokenCount) || 0;
    var estimated = false;
    if (c != null) c += h;
    if (p == null && c != null && t != null) p = Math.max(0, t - c);
    if (c == null && p != null && t != null) c = Math.max(0, t - p);
    if (p == null) {
      estimated = true;
      p = Math.ceil(Math.max(0, Number(promptChars) || 0) / 4);
      if (t != null) p = Math.min(p, t);
    }
    if (c == null) {
      estimated = true;
      c = t == null ? Math.ceil(Math.max(0, Number(completionChars) || 0) / 4) : Math.max(0, t - p);
    }
    var total = t != null ? Math.max(t, p + c) : (p + c);
    return {
      promptTokens: p,
      completionTokens: c,
      totalTokens: total,
      source: estimated ? (t == null ? 'estimated' : 'mixed') : 'upstream'
    };
  }

  function getByokDailyUsage(nowDate) {
    var day = getUtcDayStamp(nowDate);
    var base = {
      dayUtc: day,
      usedTokens: 0,
      usedPromptTokens: 0,
      usedCompletionTokens: 0,
      calls: 0,
      avgTokensPerWriting: DEFAULT_WRITING_TOKENS_AVG,
      avgTokensPerSample: DEFAULT_SAMPLE_TOKENS_AVG,
      lastCallTokens: 0,
      lastModel: '',
      updatedAt: null
    };
    try {
      if (typeof localStorage === 'undefined') return base;
      var raw = localStorage.getItem(STORAGE_KEYS.byokUsage);
      if (!raw) return base;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      if (parsed.dayUtc !== day) {
        return {
          dayUtc: day,
          usedTokens: 0,
          usedPromptTokens: 0,
          usedCompletionTokens: 0,
          calls: 0,
          avgTokensPerWriting: Math.max(400, safeIntOrNull(parsed.avgTokensPerWriting) || DEFAULT_WRITING_TOKENS_AVG),
          avgTokensPerSample: Math.max(300, safeIntOrNull(parsed.avgTokensPerSample) || DEFAULT_SAMPLE_TOKENS_AVG),
          lastCallTokens: 0,
          lastModel: '',
          updatedAt: null
        };
      }
      return {
        dayUtc: day,
        usedTokens: safeIntOrNull(parsed.usedTokens) || 0,
        usedPromptTokens: safeIntOrNull(parsed.usedPromptTokens) || 0,
        usedCompletionTokens: safeIntOrNull(parsed.usedCompletionTokens) || 0,
        calls: safeIntOrNull(parsed.calls) || 0,
        avgTokensPerWriting: Math.max(400, safeIntOrNull(parsed.avgTokensPerWriting) || DEFAULT_WRITING_TOKENS_AVG),
        avgTokensPerSample: Math.max(300, safeIntOrNull(parsed.avgTokensPerSample) || DEFAULT_SAMPLE_TOKENS_AVG),
        lastCallTokens: safeIntOrNull(parsed.lastCallTokens) || 0,
        lastModel: String(parsed.lastModel || '').slice(0, 80),
        updatedAt: parsed.updatedAt || null
      };
    } catch (e) {
      return base;
    }
  }

  function saveByokDailyUsageState(state) {
    try {
      if (typeof localStorage === 'undefined' || !state || typeof state !== 'object') return;
      state.updatedAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.byokUsage, JSON.stringify(state));
    } catch (e) {}
  }

  function applyByokEma(state, action, tokens) {
    var cleanTok = safeIntOrNull(tokens);
    if (!cleanTok || cleanTok <= 0) return false;
    var key = action === 'writing_grade'
      ? 'avgTokensPerWriting'
      : ((action === 'writing_sample' || action === 'speaking_grade' || action === 'exam_grade') ? 'avgTokensPerSample' : null);
    if (!key) return false;
    var minVal = key === 'avgTokensPerWriting' ? 400 : 300;
    state[key] = Math.max(minVal, Math.round(0.75 * state[key] + 0.25 * cleanTok));
    return true;
  }

  function recordByokTokenUsage(action, model, usage, opts) {
    if (!usage || typeof usage !== 'object') return getByokDailyUsage();
    var o = opts || {};
    var state = getByokDailyUsage();
    var pTok = safeIntOrNull(usage.promptTokens) || 0;
    var cTok = safeIntOrNull(usage.completionTokens) || 0;
    var tTok = safeIntOrNull(usage.totalTokens);
    if (tTok == null) tTok = pTok + cTok;
    state.usedPromptTokens += pTok;
    state.usedCompletionTokens += cTok;
    state.usedTokens += tTok;
    state.calls += 1;
    state.lastCallTokens = tTok;
    if (model) state.lastModel = String(model).trim().slice(0, 80);
    if (!o.skipEma) {
      applyByokEma(state, action, tTok);
    }
    saveByokDailyUsageState(state);
    return state;
  }

  function updateByokActionAvg(action, tokens) {
    var state = getByokDailyUsage();
    if (applyByokEma(state, action, tokens)) {
      saveByokDailyUsageState(state);
    }
    return state;
  }

  function resetByokDailyUsage() {
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(STORAGE_KEYS.byokUsage);
    } catch (e) {}
    return getByokDailyUsage();
  }

  function resolveByokDefaultDailyBudget(cfg) {
    var explicit = Number(cfg && cfg.byokDailyTokenBudget);
    if (Number.isFinite(explicit) && explicit >= 1000) return Math.round(explicit);
    try {
      if (typeof localStorage !== 'undefined') {
        var raw = String(localStorage.getItem(STORAGE_KEYS.byokDailyTokenBudget) || '').trim();
        var storedNum = Number(raw);
        if (/^\d+$/.test(raw) && Number.isFinite(storedNum) && storedNum >= 1000) return Math.round(storedNum);
      }
    } catch (e) {}
    var key = String((cfg && cfg.apiKey) || '').trim();
    var mdl = String((cfg && cfg.model) || '').toLowerCase();
    var base = String((cfg && cfg.baseUrl) || '').toLowerCase();
    var isGroq = /^gsk_/i.test(key) || /api\.groq\.com/i.test(base);
    var isOpenRouter = /^sk-or-/i.test(key) || /openrouter\.ai/i.test(base);
    var isGeminiPro = !isOpenRouter && /gemini.*pro/i.test(mdl);
    return (isGroq || isGeminiPro) ? 100000 : 250000;
  }

  function getCachedQuotaStatus() {
    try {
      if (typeof localStorage === 'undefined') return null;
      var raw = localStorage.getItem(STORAGE_KEYS.quotaCache);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object') ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function saveCachedQuotaStatus(data) {
    try {
      if (typeof localStorage === 'undefined' || !data || typeof data !== 'object') return;
      localStorage.setItem(STORAGE_KEYS.quotaCache, JSON.stringify(data));
    } catch (e) {}
  }

  function mergeCachedWritingQuota(writingQuota) {
    if (!writingQuota || typeof writingQuota !== 'object') return;
    var prev = getCachedQuotaStatus() || { ok: true, judgeMode: false, quotas: {} };
    var nextQuotas = Object.assign({}, prev.quotas || {}, { writing: writingQuota });
    saveCachedQuotaStatus(Object.assign({}, prev, {
      ok: true,
      judgeMode: Boolean(prev.judgeMode),
      quotas: nextQuotas,
      fetchedAt: Date.now()
    }));
  }

  function mergeCachedTokenBudget(tokenBudget) {
    if (!tokenBudget || typeof tokenBudget !== 'object') return;
    var prev = getCachedQuotaStatus() || { ok: true, judgeMode: false, quotas: {} };
    saveCachedQuotaStatus(Object.assign({}, prev, {
      ok: true,
      tokenBudget: tokenBudget,
      tokenBudgetDayUtc: tokenBudget.dayUtc || getUtcDayStamp(),
      fetchedAt: Date.now()
    }));
  }

  function getTokenBudgetSummary(cfgOverride) {
    var cfg = Object.assign({}, getConfig(), cfgOverride || {});
    var conn = getAiConnectionMode(cfg);
    var mode = conn.mode === 'byok' ? 'byok' : (conn.mode === 'proxy' ? 'proxy' : 'offline');
    var day = getUtcDayStamp();
    var resetAt = getUtcResetIso(day);
    var resetVn = formatResetTimeVnLabel(resetAt);

    if (mode === 'offline') {
      return {
        mode: 'offline',
        dayUtc: day,
        resetAt: resetAt,
        usedTokens: 0,
        dailyTokenBudget: 0,
        remainingTokensEst: 0,
        usedNeurons: 0,
        dailyNeuronBudget: 0,
        remainingNeurons: 0,
        avgTokensPerWriting: DEFAULT_WRITING_TOKENS_AVG,
        avgTokensPerSample: DEFAULT_SAMPLE_TOKENS_AVG,
        estWritingLeft: 0,
        estSampleOrSpeakingLeft: 0,
        lastCallTokens: 0,
        hasEstimate: false,
        synced: false,
        pillTextVi: 'Offline 0ms · Zero-PII',
        detailVi: conn.detailVi
      };
    }

    if (mode === 'byok') {
      var byok = getByokDailyUsage();
      var limitTok = resolveByokDefaultDailyBudget(cfg);
      var remTok = Math.max(0, limitTok - byok.usedTokens);
      var avgW = Math.max(400, byok.avgTokensPerWriting || DEFAULT_WRITING_TOKENS_AVG);
      var avgS = Math.max(300, byok.avgTokensPerSample || DEFAULT_SAMPLE_TOKENS_AVG);
      var estW = Math.floor(remTok / avgW);
      var estS = Math.floor(remTok / avgS);
      return {
        mode: 'byok',
        dayUtc: day,
        resetAt: resetAt,
        usedTokens: byok.usedTokens,
        dailyTokenBudget: limitTok,
        remainingTokensEst: remTok,
        usedNeurons: 0,
        dailyNeuronBudget: 0,
        remainingNeurons: 0,
        avgTokensPerWriting: avgW,
        avgTokensPerSample: avgS,
        estWritingLeft: estW,
        estSampleOrSpeakingLeft: estS,
        lastCallTokens: byok.lastCallTokens,
        hasEstimate: true,
        synced: true,
        pillTextVi: 'BYOK · ~' + estW + ' bài nữa · ' + formatCompactTokenCount(remTok) + ' tok',
        detailVi: 'Đã dùng ' + byok.usedTokens.toLocaleString('en-US') + ' / ' + limitTok.toLocaleString('en-US')
          + ' tok hôm nay (TB ~' + avgW.toLocaleString('en-US') + ' tok/bài Writing). Ước lượng còn ~' + estW
          + ' bài chấm Writing hoặc ~' + estS + ' lượt bài mẫu/Speaking trước khi reset lúc ' + resetVn + '.'
      };
    }

    var cache = getCachedQuotaStatus() || {};
    var tb = (cache.tokenBudget && typeof cache.tokenBudget === 'object') ? cache.tokenBudget : null;
    var tbDay = tb ? (tb.dayUtc || cache.tokenBudgetDayUtc || '') : '';
    var hasTodayTb = Boolean(tb && tbDay === day);
    if (hasTodayTb) {
      var avgWProxy = Math.max(400, Math.round(Number(tb.avgTokensPerWriting) || DEFAULT_WRITING_TOKENS_AVG));
      var avgSProxy = Math.max(300, Math.round(Number(tb.avgTokensPerSample) || DEFAULT_SAMPLE_TOKENS_AVG));
      var usedTokP = safeIntOrNull(tb.usedTokens) || 0;
      var remTokP = safeIntOrNull(tb.remainingTokensEst);
      var limitTokP = safeIntOrNull(tb.dailyTokenBudgetEst);
      if (remTokP == null && limitTokP != null) remTokP = Math.max(0, limitTokP - usedTokP);
      var estWP = safeIntOrNull(tb.estWritingLeft);
      if (estWP == null && remTokP != null) estWP = Math.floor(remTokP / avgWProxy);
      var estSP = safeIntOrNull(tb.estSampleOrSpeakingLeft);
      if (estSP == null && remTokP != null) estSP = Math.floor(remTokP / avgSProxy);
      var neuronStr = (safeIntOrNull(tb.dailyNeuronBudget) && safeIntOrNull(tb.remainingNeurons) != null)
        ? (' (' + Number(tb.remainingNeurons).toLocaleString('en-US') + '/' + Number(tb.dailyNeuronBudget).toLocaleString('en-US') + ' Neurons)')
        : '';
      return {
        mode: 'proxy',
        dayUtc: day,
        resetAt: tb.resetAt || resetAt,
        usedTokens: usedTokP,
        dailyTokenBudget: limitTokP || DEFAULT_PROXY_DAILY_TOKENS_REF,
        remainingTokensEst: remTokP != null ? remTokP : DEFAULT_PROXY_DAILY_TOKENS_REF,
        usedNeurons: safeIntOrNull(tb.usedNeurons) || 0,
        dailyNeuronBudget: safeIntOrNull(tb.dailyNeuronBudget) || DEFAULT_PROXY_DAILY_NEURONS,
        remainingNeurons: safeIntOrNull(tb.remainingNeurons) != null ? tb.remainingNeurons : DEFAULT_PROXY_DAILY_NEURONS,
        avgTokensPerWriting: avgWProxy,
        avgTokensPerSample: avgSProxy,
        estWritingLeft: estWP != null ? estWP : 0,
        estSampleOrSpeakingLeft: estSP != null ? estSP : 0,
        lastCallTokens: safeIntOrNull(tb.lastCallTokens) || 0,
        hasEstimate: true,
        synced: true,
        pillTextVi: '~' + (estWP != null ? estWP : 0) + ' bài nữa · ~' + formatCompactTokenCount(remTokP != null ? remTokP : 0) + ' tok',
        detailVi: 'Proxy Cá nhân đã dùng ' + usedTokP.toLocaleString('en-US') + ' tok hôm nay · Ước còn ~'
          + formatCompactTokenCount(remTokP != null ? remTokP : 0) + ' tok' + neuronStr
          + ' (~' + (estWP != null ? estWP : 0) + ' bài Writing hoặc ~' + (estSP != null ? estSP : 0)
          + ' lượt bài mẫu/Speaking; TB ~' + avgWProxy.toLocaleString('en-US') + ' tok/bài). Reset lúc ' + formatResetTimeVnLabel(tb.resetAt || resetAt) + '.'
      };
    }

    var fallbackLeftW = Math.floor(DEFAULT_PROXY_DAILY_TOKENS_REF / DEFAULT_WRITING_TOKENS_AVG);
    var fallbackLeftS = Math.floor(DEFAULT_PROXY_DAILY_TOKENS_REF / DEFAULT_SAMPLE_TOKENS_AVG);
    return {
      mode: 'proxy',
      dayUtc: day,
      resetAt: resetAt,
      usedTokens: 0,
      dailyTokenBudget: DEFAULT_PROXY_DAILY_TOKENS_REF,
      remainingTokensEst: DEFAULT_PROXY_DAILY_TOKENS_REF,
      usedNeurons: 0,
      dailyNeuronBudget: DEFAULT_PROXY_DAILY_NEURONS,
      remainingNeurons: DEFAULT_PROXY_DAILY_NEURONS,
      avgTokensPerWriting: DEFAULT_WRITING_TOKENS_AVG,
      avgTokensPerSample: DEFAULT_SAMPLE_TOKENS_AVG,
      estWritingLeft: fallbackLeftW,
      estSampleOrSpeakingLeft: fallbackLeftS,
      lastCallTokens: 0,
      hasEstimate: true,
      synced: false,
      pillTextVi: 'Proxy · ~' + fallbackLeftW + ' bài/ngày (~185k tok)',
      detailVi: 'Proxy Cá nhân (Passkey): mốc Free Tier ~10.000 Neurons (~185k token/ngày ≈ ~' + fallbackLeftW
        + ' bài Writing hoặc ~' + fallbackLeftS + ' bài mẫu). Hệ thống sẽ cập nhật số chính xác sau lượt gọi đầu tiên hoặc khi bấm Kiểm tra kết nối.'
    };
  }

  async function fetchProxyQuotaStatus(opts) {
    var o = opts || {};
    var cfg = getConfig();
    var proxyUrl = String(o.proxyUrl !== undefined ? o.proxyUrl : (cfg.proxyUrl || '')).trim();
    var judgePasskey = String(o.judgePasskey !== undefined ? o.judgePasskey : (cfg.judgePasskey || '')).trim();
    if (!canUseProxy(proxyUrl, judgePasskey) || typeof fetch !== 'function') {
      return null;
    }
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, Number(o.timeoutMs) || 6000) : null;
    try {
      var headers = { 'Content-Type': 'application/json', 'X-LP-Action': 'quota_status' };
      if (judgePasskey) headers['X-LP-Judge-Passkey'] = judgePasskey;
      var res = await fetch(proxyUrl, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ action: 'quota_status' }),
        signal: controller ? controller.signal : undefined
      });
      if (!res.ok) return getCachedQuotaStatus();
      var data = await res.json().catch(function () { return null; });
      if (!data || !data.quotas) return getCachedQuotaStatus();
      var record = {
        ok: true,
        judgeMode: Boolean(data.judgeMode),
        quotas: data.quotas,
        tokenBudget: data.tokenBudget || null,
        tokenBudgetDayUtc: (data.tokenBudget && data.tokenBudget.dayUtc) ? data.tokenBudget.dayUtc : getUtcDayStamp(),
        fetchedAt: Date.now()
      };
      saveCachedQuotaStatus(record);
      return record;
    } catch (e) {
      return getCachedQuotaStatus();
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function compressChartImageToBase64(imageSrc, opts) {
    var o = opts || {};
    var src = String(imageSrc || '').trim();
    var maxBytes = Number(o.maxBytes) || (380 * 1024);
    if (!src) return null;

    var dataMatch = src.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/i);
    if (dataMatch) {
      var cleanExisting = dataMatch[2].replace(/\s+/g, '');
      var estBytes = Math.floor((cleanExisting.length * 3) / 4);
      if (estBytes > 0 && estBytes <= maxBytes) {
        return { mimeType: dataMatch[1].toLowerCase(), base64: cleanExisting };
      }
    }

    if (typeof document === 'undefined' || typeof Image === 'undefined') return null;

    var objectUrl = '';
    try {
      var loadSrc = src;
      if (typeof fetch === 'function' && !/^data:/i.test(src) && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        try {
          var imgRes = await fetch(src, { mode: 'cors' });
          if (imgRes.ok) {
            var blob = await imgRes.blob();
            objectUrl = URL.createObjectURL(blob);
            loadSrc = objectUrl;
          }
        } catch (fetchErr) {
          // Fallback to Image element directly below
        }
      }

      var img = await new Promise(function (resolve, reject) {
        var el = new Image();
        if (!/^data:|^blob:/i.test(loadSrc)) el.crossOrigin = 'anonymous';
        el.onload = function () { resolve(el); };
        el.onerror = function () { reject(new Error('Image load failed')); };
        el.src = loadSrc;
      });

      var w0 = img.naturalWidth || img.width || 0;
      var h0 = img.naturalHeight || img.height || 0;
      if (!w0 || !h0) return null;

      var attempts = [
        { maxDim: Number(o.maxDim) || 1024, quality: 0.82 },
        { maxDim: 768, quality: 0.65 },
        { maxDim: 640, quality: 0.55 }
      ];
      for (var ai = 0; ai < attempts.length; ai++) {
        var maxDim = attempts[ai].maxDim;
        var quality = attempts[ai].quality;
        var scale = Math.min(1, maxDim / Math.max(w0, h0));
        var w = Math.max(1, Math.round(w0 * scale));
        var h = Math.max(1, Math.round(h0 * scale));
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext('2d');
        if (!ctx) return null;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        var outUrl = '';
        try { outUrl = canvas.toDataURL('image/webp', quality); } catch (e) {}
        if (!/^data:image\/webp/i.test(outUrl)) {
          try { outUrl = canvas.toDataURL('image/jpeg', quality); } catch (e2) { outUrl = ''; }
        }
        var outMatch = outUrl.match(/^data:(image\/(?:webp|jpeg|png));base64,(.+)$/i);
        if (outMatch) {
          var b64 = outMatch[2].replace(/\s+/g, '');
          var approx = Math.floor((b64.length * 3) / 4);
          if (approx <= maxBytes || ai === attempts.length - 1) {
            return approx <= maxBytes ? { mimeType: outMatch[1].toLowerCase(), base64: b64 } : null;
          }
        }
      }
      return null;
    } catch (err) {
      return null;
    } finally {
      if (objectUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
        try { URL.revokeObjectURL(objectUrl); } catch (e) {}
      }
    }
  }

  /**
   * Tier 2/3 Network Caller:
   *   - If BYOK apiKey is set: try BYOK (with Gemini model fallback chain), and if BYOK fails/429/404 ->
   *     AUTOMATICALLY FAIL OVER to Tier 2 Cloudflare Workers AI Proxy before ever falling back to Offline!
   *   - If no apiKey is set: call Tier 2 Cloudflare Workers AI Proxy directly (Zero-Key Judge Mode).
   */
  async function callLlmJson(params) {
    var p = params || {};
    var cfg = getConfig();
    var proxyUrl = String(p.proxyUrl !== undefined ? p.proxyUrl : (cfg.proxyUrl || '')).trim();
    var judgePasskey = String(p.judgePasskey || cfg.judgePasskey || '').trim();
    if (!canUseProxy(proxyUrl, judgePasskey)) proxyUrl = '';
    var apiKey = String(p.apiKey !== undefined ? p.apiKey : (cfg.apiKey || '')).trim();
    var customBaseUrl = String(p.baseUrl !== undefined ? p.baseUrl : (cfg.baseUrl || '')).trim();
    var model = normalizeGeminiModel(p.model || cfg.model || DEFAULT_GEMINI_MODEL);
    var defaultTimeout = (p.action === 'writing_grade' || p.action === 'writing_sample' || p.action === 'speaking_grade' || p.action === 'exam_grade')
      ? (p.pipeline === 'v2' ? 120000 : 48000)
      : 28000;
    var timeoutMs = Number(p.timeoutMs) || defaultTimeout;
    var validChartImage = (p.chartImage && p.chartImage.base64 && p.chartImage.mimeType)
      ? { mimeType: String(p.chartImage.mimeType), base64: String(p.chartImage.base64) }
      : null;
    var onProgress = typeof p.onProgress === 'function' ? p.onProgress : null;
    var emitProgress = function (evt) {
      if (!onProgress || !evt) return;
      try { onProgress(evt); } catch (_) {}
    };

    if (typeof fetch !== 'function') {
      throw new Error('Môi trường không hỗ trợ fetch.');
    }

    async function invokeProxy(signal, failoverNote) {
      if (!proxyUrl) throw new Error('NO_PROXY_CONFIGURED');
      var headers = { 'Content-Type': 'application/json' };
      if (judgePasskey) headers['X-LP-Judge-Passkey'] = judgePasskey;
      if (p.action) headers['X-LP-Action'] = String(p.action);
      var payloadObj = {
        model: model,
        liveTurn: Boolean(p.liveTurn),
        systemPrompt: p.systemPrompt || '',
        userPrompt: p.userPrompt || '',
        temperature: p.temperature != null ? p.temperature : 0.25,
        maxOutputTokens: p.maxOutputTokens || 2048
      };
      if (p.action) payloadObj.action = String(p.action);
      if (validChartImage) payloadObj.chartImage = validChartImage;
      else if (p.chartImageUrl && /^https:\/\//i.test(String(p.chartImageUrl).trim())) {
        payloadObj.chartImageUrl = String(p.chartImageUrl).trim();
      }
      if (p.pipeline) payloadObj.pipeline = String(p.pipeline);
      if (p.stages && typeof p.stages === 'object') payloadObj.stages = p.stages;
      if (p.streamProgress) payloadObj.streamProgress = true;

      var reqBody = JSON.stringify(payloadObj);
      var pRes = null;
      var lastNetErr = null;
      for (var attempt = 0; attempt < 2; attempt++) {
        try {
          pRes = await fetch(proxyUrl, {
            method: 'POST',
            headers: headers,
            body: reqBody,
            signal: signal
          });
          lastNetErr = null;
          break;
        } catch (netErr) {
          lastNetErr = netErr;
          if ((signal && signal.aborted) || attempt === 1) throw netErr;
          await new Promise(function (r) { setTimeout(r, 260); });
        }
      }
      if (lastNetErr) throw lastNetErr;

      if (!pRes.ok) {
        var errData = await pRes.json().catch(function () { return {}; });
        var proxyErr = new Error(errData.error || ('Proxy HTTP ' + pRes.status));
        proxyErr.status = pRes.status;
        proxyErr.code = errData.code || '';
        proxyErr.quota = errData.quota || null;
        var retryHdr = pRes.headers && typeof pRes.headers.get === 'function' ? pRes.headers.get('Retry-After') : '';
        proxyErr.retryAfterSec = Number(retryHdr) || (errData.quota && Number(errData.quota.retryAfterSec)) || 0;
        if (p.action === 'writing_grade' && errData.quota) {
          mergeCachedWritingQuota(errData.quota);
        }
        throw proxyErr;
      }

      var pData = null;
      var resCt = (pRes.headers && typeof pRes.headers.get === 'function')
        ? String(pRes.headers.get('Content-Type') || '').toLowerCase()
        : '';
      if (resCt.indexOf('ndjson') !== -1 && pRes.body && typeof pRes.body.getReader === 'function') {
        var reader = pRes.body.getReader();
        var decoder = typeof TextDecoder === 'function' ? new TextDecoder() : null;
        var buf = '';
        while (true) {
          var rd = await reader.read();
          if (rd.done) break;
          if (rd.value) {
            buf += decoder ? decoder.decode(rd.value, { stream: true }) : String(rd.value);
            var lines = buf.split('\n');
            buf = lines.pop() || '';
            for (var li = 0; li < lines.length; li++) {
              var line = lines[li].trim();
              if (!line) continue;
              var evt = null;
              try { evt = JSON.parse(line); } catch (_) { evt = null; }
              if (!evt || typeof evt !== 'object') continue;
              if (evt.type === 'progress' || evt.type === 'chart' || evt.type === 'scored') {
                emitProgress(evt);
              } else if (evt.type === 'result') {
                pData = evt.data || {};
              } else if (evt.type === 'error') {
                var stErr = new Error(evt.error || 'Proxy inference failed');
                stErr.code = evt.code || 'LLM_FAILED';
                throw stErr;
              }
            }
          }
        }
        if (decoder) buf += decoder.decode();
        var tail = buf.trim();
        if (tail) {
          try {
            var tailEvt = JSON.parse(tail);
            if (tailEvt && tailEvt.type === 'result') pData = tailEvt.data || {};
            else if (tailEvt && tailEvt.type === 'error') throw new Error(tailEvt.error || 'Proxy inference failed');
          } catch (tailErr) {
            if (tailErr && tailErr.message && tailErr.message !== 'Unexpected end of JSON input') throw tailErr;
          }
        }
        if (!pData) throw new Error('Stream ended without final grading result');
      } else {
        pData = await pRes.json().catch(function () { return {}; });
      }

      if (p.action === 'writing_grade' && pData.quota) {
        mergeCachedWritingQuota(pData.quota);
      }
      if (pData.tokenBudget) {
        mergeCachedTokenBudget(pData.tokenBudget);
      }
      var pText = String(pData.text || pData.content || '');
      var proxyUsage = pData.usage || extractClientUsage(null, (p.systemPrompt || '').length + (p.userPrompt || '').length, pText.length);
      return {
        rawText: pText,
        tier: 'proxy',
        tierLabel: failoverNote
          ? 'Tầng 2 · Judge Proxy AI (Tự động chuyển dự phòng từ BYOK)'
          : 'Tầng 2 · Judge Proxy AI + Lớp Kiểm Chứng',
        model: pData.model || model,
        provider: pData.provider || 'proxy',
        visionUsed: Boolean(pData.visionUsed),
        quota: pData.quota || null,
        tokenBudget: pData.tokenBudget || null,
        usage: proxyUsage,
        remainingQuota: pData.remainingQuota
      };
    }

    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, timeoutMs) : null;

    try {
      // Zero-Key Mode -> Tier 2 Cloudflare Worker Proxy directly
      if (!apiKey) {
        if (proxyUrl) {
          return await invokeProxy(controller ? controller.signal : undefined, false);
        }
        throw new Error('NO_KEY_OR_PROXY');
      }

      // Tier 3 BYOK (with automatic failover to Tier 2 Cloudflare Proxy on any error!)
      try {
        var multiModalUserContent = validChartImage
          ? [
              { type: 'text', text: p.userPrompt || '' },
              { type: 'image_url', image_url: { url: 'data:' + validChartImage.mimeType + ';base64,' + validChartImage.base64 } }
            ]
          : (p.userPrompt || '');

        var hasCustomBase = isSafeAiBaseUrl(customBaseUrl);
        var isOpenAiKey = /^(sk-|gsk_)/i.test(apiKey) || (!/^(AIza|AQ\.)/i.test(apiKey) && hasCustomBase);

        // Tier 3A/3B: OpenAI-compatible BYOK (OpenRouter, Groq, OpenAI, Custom Base URL)
        if (isOpenAiKey) {
          var endpointBase = hasCustomBase
            ? normalizeProxyUrl(customBaseUrl).replace(/\/chat\/completions$/i, '')
            : (/^gsk_/i.test(apiKey)
              ? 'https://api.groq.com/openai/v1'
              : (/^sk-or-/i.test(apiKey) ? 'https://openrouter.ai/api/v1' : 'https://api.openai.com/v1'));
          var isOpenRouter = /openrouter\.ai/i.test(endpointBase) || /^sk-or-/i.test(apiKey);
          var isGroq = /api\.groq\.com/i.test(endpointBase) || /^gsk_/i.test(apiKey);
          var compatModel = model;
          if (isOpenRouter) {
            if (compatModel.indexOf('/') === -1) {
              compatModel = /^gpt-/i.test(compatModel) ? ('openai/' + compatModel) : ('google/' + compatModel);
            }
          } else if (isGroq) {
            if (/^(gemini-|gpt-)/i.test(compatModel)) compatModel = 'llama-3.3-70b-versatile';
          } else if (!hasCustomBase && /^gemini-/i.test(compatModel)) {
            compatModel = DEFAULT_OPENAI_MODEL;
          }
          var compatHeaders = {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + apiKey
          };
          if (isOpenRouter) {
            compatHeaders['HTTP-Referer'] = (typeof location !== 'undefined' && location.origin && location.origin !== 'null') ? location.origin : 'https://imizuto.github.io';
            compatHeaders['X-Title'] = 'LinguaPath AI Verifier';
          }
          var oaRes = await fetch(endpointBase + '/chat/completions', {
            method: 'POST',
            headers: compatHeaders,
            body: JSON.stringify({
              model: compatModel,
              temperature: p.temperature != null ? p.temperature : 0.25,
              max_tokens: p.maxOutputTokens || 2048,
              response_format: { type: 'json_object' },
              messages: [
                { role: 'system', content: p.systemPrompt || '' },
                { role: 'user', content: multiModalUserContent }
              ]
            }),
            signal: controller ? controller.signal : undefined
          });
          var oaJson = await oaRes.json().catch(function () { return {}; });
          if (!oaRes.ok) {
            var oaErr = new Error((oaJson.error && oaJson.error.message) || ('OpenAI/Compatible HTTP ' + oaRes.status));
            oaErr.status = oaRes.status;
            throw oaErr;
          }
          var oaText = oaJson.choices && oaJson.choices[0] && oaJson.choices[0].message ? oaJson.choices[0].message.content : '';
          var oaRawStr = String(oaText || '');
          var oaPromptChars = String(p.systemPrompt || '').length + String(p.userPrompt || '').length;
          var oaUsage = extractClientUsage(oaJson.usage, oaPromptChars, oaRawStr.length);
          recordByokTokenUsage(p.action, compatModel, oaUsage, { skipEma: Boolean(p.skipEma) });
          var tierTag = isOpenRouter ? 'byok_openrouter' : (isGroq ? 'byok_groq' : 'byok_openai');
          var tierTitle = isOpenRouter
            ? 'AI Examiner (OpenRouter) + Kiểm chứng trích dẫn'
            : (isGroq ? 'AI Examiner (Groq) + Kiểm chứng trích dẫn' : 'AI Examiner (BYOK) + Kiểm chứng trích dẫn');
          return {
            rawText: oaRawStr,
            tier: tierTag,
            tierLabel: tierTitle,
            model: compatModel,
            visionUsed: Boolean(validChartImage),
            quota: null,
            usage: oaUsage
          };
        }

        // Tier 3C: Google Gemini BYOK (API key via header, never in URL)
        var candidates = [/gemini-/i.test(model) ? model : DEFAULT_GEMINI_MODEL];
        for (var ci = 0; ci < GEMINI_FALLBACK_CHAIN.length; ci++) {
          if (candidates.indexOf(GEMINI_FALLBACK_CHAIN[ci]) === -1) candidates.push(GEMINI_FALLBACK_CHAIN[ci]);
        }
        var gemParts = [{ text: p.userPrompt || '' }];
        if (validChartImage) {
          gemParts.push({ inlineData: { mimeType: validChartImage.mimeType, data: validChartImage.base64 } });
        }
        var lastGeminiErr = null;
        for (var gi = 0; gi < candidates.length; gi++) {
          var gModel = candidates[gi];
          var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(gModel) + ':generateContent';
          var gRes = await fetch(url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey
            },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: p.systemPrompt || '' }] },
              contents: [{ role: 'user', parts: gemParts }],
              generationConfig: {
                temperature: p.temperature != null ? p.temperature : 0.25,
                maxOutputTokens: p.maxOutputTokens || 2048,
                responseMimeType: 'application/json'
              }
            }),
            signal: controller ? controller.signal : undefined
          });
          var gJson = await gRes.json().catch(function () { return {}; });
          if (gRes.ok) {
            var gText = '';
            if (gJson.candidates && gJson.candidates[0] && gJson.candidates[0].content && Array.isArray(gJson.candidates[0].content.parts)) {
              gText = gJson.candidates[0].content.parts.map(function (pt) { return (pt && pt.text && !pt.thought) ? pt.text : ''; }).join('\n');
            }
            if (gText) {
              var gRawStr = String(gText);
              var gPromptChars = String(p.systemPrompt || '').length + String(p.userPrompt || '').length;
              var gUsage = extractClientUsage(gJson.usageMetadata, gPromptChars, gRawStr.length);
              recordByokTokenUsage(p.action, gModel, gUsage, { skipEma: Boolean(p.skipEma) });
              return {
                rawText: gRawStr,
                tier: 'byok_gemini',
                tierLabel: 'Tầng 3 · BYOK Gemini + Lớp Kiểm Chứng',
                model: gModel,
                visionUsed: Boolean(validChartImage),
                quota: null,
                usage: gUsage
              };
            }
          }
          lastGeminiErr = new Error((gJson.error && gJson.error.message) || ('Gemini HTTP ' + gRes.status));
          lastGeminiErr.status = gRes.status;
          // Stop trying other models if key itself is invalid
          if ((gRes.status === 400 || gRes.status === 401 || gRes.status === 403) && /API_KEY_INVALID|API key not valid|PERMISSION_DENIED/i.test(lastGeminiErr.message)) break;
        }
        throw lastGeminiErr || new Error('Gemini BYOK failed');
      } catch (byokErr) {
        // Automatic seamless failover to Tier 2 Cloudflare Workers AI Proxy only when allowed!
        if (proxyUrl && canUseProxy(proxyUrl, judgePasskey) && !(controller && controller.signal && controller.signal.aborted)) {
          return await invokeProxy(controller ? controller.signal : undefined, true);
        }
        throw byokErr;
      }
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function repairJsonString(str) {
    var s = String(str || '');
    // Fix unescaped newlines/tabs inside JSON string literals and strip trailing commas before } or ]
    var out = '';
    var inStr = false;
    var esc = false;
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (esc) {
        out += ch;
        esc = false;
        continue;
      }
      if (ch === '\\') {
        out += ch;
        esc = true;
        continue;
      }
      if (ch === '"') {
        inStr = !inStr;
        out += ch;
        continue;
      }
      if (inStr) {
        if (ch === '\n') out += '\\n';
        else if (ch === '\r') out += '\\r';
        else if (ch === '\t') out += '\\t';
        else out += ch;
      } else {
        out += ch;
      }
    }
    return out.replace(/,\s*([}\]])/g, '$1');
  }

  function parseJsonLenient(rawText) {
    var cleaned = stripThinkingTags(rawText).replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    try {
      return JSON.parse(cleaned);
    } catch (_) {
      var s = cleaned.indexOf('{');
      var e = cleaned.lastIndexOf('}');
      var slice = (s !== -1 && e > s) ? cleaned.slice(s, e + 1) : cleaned;
      try {
        return JSON.parse(slice);
      } catch (_2) {
        try {
          return JSON.parse(repairJsonString(slice));
        } catch (_3) {
          throw new Error('Invalid JSON response');
        }
      }
    }
  }

  async function testAiConnection(cfgOverride) {
    var cfg = Object.assign({}, getConfig(), cfgOverride || {});
    var started = Date.now();
    var hasKey = Boolean(String(cfg.apiKey || '').trim());
    var hasProxy = canUseProxy(cfg.proxyUrl, cfg.judgePasskey);
    if (!hasKey && !hasProxy) {
      return {
        ok: false,
        mode: 'offline',
        messageVi: 'Chưa có API Key cá nhân (BYOK) hoặc Passkey. Hệ thống đang chạy chế độ Offline 0ms (Zero-PII).'
      };
    }
    try {
      if (hasKey) {
        var res = await callLlmJson({
          apiKey: cfg.apiKey,
          proxyUrl: '',
          judgePasskey: '',
          model: cfg.model,
          baseUrl: cfg.baseUrl,
          systemPrompt: 'Respond ONLY with valid JSON: {"ok":true}',
          userPrompt: 'Ping',
          temperature: 0,
          maxOutputTokens: 48,
          timeoutMs: 14000
        });
        parseJsonLenient(res.rawText);
        return {
          ok: true,
          mode: 'byok',
          model: res.model || cfg.model,
          latencyMs: Date.now() - started,
          messageVi: 'Kết nối BYOK thành công (' + (res.model || cfg.model) + ', ' + (Date.now() - started) + 'ms).'
        };
      }
      var headers = { 'Content-Type': 'application/json', 'X-LP-Action': 'quota_status' };
      if (cfg.judgePasskey) headers['X-LP-Judge-Passkey'] = cfg.judgePasskey;
      var qRes = await fetch(normalizeProxyUrl(cfg.proxyUrl), {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ action: 'quota_status' })
      });
      var qJson = await qRes.json().catch(function () { return {}; });
      if (!qRes.ok) {
        var err = new Error(qJson.error || ('Proxy HTTP ' + qRes.status));
        err.status = qRes.status;
        err.code = qJson.code || '';
        throw err;
      }
      return {
        ok: true,
        mode: 'proxy',
        judgeMode: Boolean(qJson.judgeMode),
        quota: qJson.quotas || null,
        latencyMs: Date.now() - started,
        messageVi: 'Kết nối Proxy AI thành công (' + (Date.now() - started) + 'ms).'
      };
    } catch (err) {
      return {
        ok: false,
        mode: hasKey ? 'byok' : 'proxy',
        latencyMs: Date.now() - started,
        messageVi: formatFriendlyErrorVi(err)
      };
    }
  }

  /**
   * End-to-End 3-Tier Verified IELTS Writing Evaluation
   */
  async function evaluateWritingHybrid(payload, opts) {
    var p = payload || {};
    var o = opts || {};
    var essayText = String(p.essayText || '').trim();
    var isTask1 = p.taskType === 'task1' || Number(p.minWords) === 150;
    var taskType = isTask1 ? 'task1' : 'task2';
    var minWords = Number(p.minWords) || (isTask1 ? 150 : 250);
    var isMicroDrill = minWords <= 100;
    var localReport = buildDeterministicWritingReport(essayText, { taskType: taskType, minWords: minWords, prompt: p.prompt });
    var onProgress = typeof o.onProgress === 'function' ? o.onProgress : null;
    var emitProg = function (evt) {
      if (!onProgress || !evt) return;
      try { onProgress(evt); } catch (_) {}
    };

    if (o.mode === 'local' || localReport.notRated) {
      return localReport;
    }

    var cfg = getConfig();
    var effectiveApiKey = String(o.apiKey !== undefined ? o.apiKey : (cfg.apiKey || '')).trim();
    var effectiveProxyUrl = String(o.proxyUrl !== undefined ? o.proxyUrl : (cfg.proxyUrl || '')).trim();
    var effectiveJudge = String(o.judgePasskey !== undefined ? o.judgePasskey : (cfg.judgePasskey || '')).trim();
    var effectiveModel = o.model || cfg.model;

    var proxyAllowed = canUseProxy(effectiveProxyUrl, effectiveJudge);
    var hasRemote = Boolean(effectiveApiKey || proxyAllowed);
    if (!hasRemote) {
      return Object.assign({}, localReport, {
        fallbackErrorCode: 'NO_KEY_OR_PROXY',
        fallbackReason: 'Đang dùng Chấm Định lượng Offline 100% trên thiết bị (Zero-PII). Hãy dán API Key cá nhân (BYOK) hoặc Passkey AI riêng trong Cài đặt để bật chấm sâu AI.'
      });
    }

    var chartImage = null;
    var remoteChartUrl = '';
    if (!isMicroDrill && isTask1) {
      if (p.chartImage && p.chartImage.base64 && p.chartImage.mimeType) {
        chartImage = { mimeType: p.chartImage.mimeType, base64: p.chartImage.base64 };
      } else if (p.chartImageUrl) {
        chartImage = await compressChartImageToBase64(p.chartImageUrl);
        if (!chartImage && /^https:\/\//i.test(String(p.chartImageUrl).trim())) {
          remoteChartUrl = String(p.chartImageUrl).trim();
        }
      }
    }

    if (isMicroDrill) {
      var microSys = buildWritingGraderSystemPrompt(taskType, { isMicroDrill: true, hasChartImage: false });
      var microUser = JSON.stringify({
        taskType: 'IELTS Writing Task 2',
        minWords: minWords,
        hasChartImageAttached: false,
        prompt: String(p.prompt || '').slice(0, 1400),
        deterministicMetrics: {
          wordCount: localReport.metrics.wordCount,
          paragraphCount: localReport.metrics.paragraphCount,
          avgSentenceLength: localReport.metrics.avgSentenceLength,
          awlAcademicWordCount: localReport.metrics.awlCount,
          complexSentenceRatioPct: localReport.metrics.complexSentenceRatioPct
        },
        studentEssay: essayText.slice(0, 8000)
      });
      try {
        var microNet = await callLlmJson({
          action: undefined,
          apiKey: effectiveApiKey,
          proxyUrl: effectiveProxyUrl,
          judgePasskey: effectiveJudge,
          model: effectiveModel,
          systemPrompt: microSys,
          userPrompt: microUser,
          temperature: 0.25,
          maxOutputTokens: 1600,
          timeoutMs: 28000
        });
        return verifyLlmRubricResponse(microNet.rawText, essayText, {
          skill: 'writing',
          taskType: taskType,
          minWords: minWords,
          metrics: localReport.metrics,
          source: microNet.tier,
          tierLabel: microNet.tierLabel,
          model: microNet.model,
          visionUsed: Boolean(microNet.visionUsed),
          quota: microNet.quota || null
        });
      } catch (microErr) {
        return Object.assign({}, localReport, {
          source: 'deterministic_fallback',
          tierLabel: 'Tầng 1 · Dự phòng Định lượng (0ms)',
          fallbackErrorCode: (microErr && microErr.code) ? String(microErr.code) : ((microErr && microErr.status === 403) ? 'PASSKEY_REQUIRED' : ((microErr && microErr.message === 'NO_KEY_OR_PROXY') ? 'NO_KEY_OR_PROXY' : '')),
          fallbackReason: formatFriendlyErrorVi(microErr)
        });
      }
    }

    var hasChartSource = Boolean(chartImage || remoteChartUrl);
    var baseEssayPayload = {
      taskType: isTask1 ? 'IELTS Academic Writing Task 1' : 'IELTS Writing Task 2',
      minWords: minWords,
      hasChartImageAttached: hasChartSource,
      prompt: String(p.prompt || '').slice(0, 1400),
      deterministicMetrics: {
        wordCount: localReport.metrics.wordCount,
        paragraphCount: localReport.metrics.paragraphCount,
        avgSentenceLength: localReport.metrics.avgSentenceLength,
        awlAcademicWordCount: localReport.metrics.awlCount,
        complexSentenceRatioPct: localReport.metrics.complexSentenceRatioPct
      },
      studentEssay: essayText.slice(0, 8000)
    };

    var chartSys = isTask1 ? buildWritingChartPrompt({ prompt: p.prompt }) : '';
    var chartUsr = isTask1
      ? ('Inspect this IELTS Academic Writing Task 1 diagram/chart carefully. Prompt: ' + String(p.prompt || '').slice(0, 600))
      : '';
    var scoreSys = buildWritingScorePrompt(taskType, { hasChartImage: hasChartSource });
    var scoreUsr = JSON.stringify(baseEssayPayload);
    var upgradeSys = buildWritingUpgradePrompt(taskType);
    var upgradeUsr = JSON.stringify({
      taskType: baseEssayPayload.taskType,
      prompt: baseEssayPayload.prompt,
      studentEssay: baseEssayPayload.studentEssay
    });

    var stagesPayload = {
      chartSystemPrompt: chartSys,
      chartUserPrompt: chartUsr,
      scoreSystemPrompt: scoreSys,
      scoreUserPrompt: scoreUsr,
      upgradeSystemPrompt: upgradeSys,
      upgradeUserPrompt: upgradeUsr
    };

    async function runProxyPipelineV2() {
      if (!proxyAllowed) throw new Error('NO_PROXY_CONFIGURED');
      if (!onProgress) {
        emitProg({
          type: 'progress',
          phase: hasChartSource ? 'chart' : 'score',
          step: 1,
          totalSteps: hasChartSource ? 3 : 2,
          percent: 25,
          messageVi: hasChartSource
            ? 'AI Vision đang đọc biểu đồ và chấm bốn tiêu chí IELTS...'
            : 'AI đang chấm bốn tiêu chí IELTS...'
        });
      }
      return callLlmJson({
        action: 'writing_grade',
        pipeline: 'v2',
        streamProgress: Boolean(onProgress),
        onProgress: onProgress,
        stages: stagesPayload,
        chartImage: chartImage,
        chartImageUrl: !chartImage ? remoteChartUrl : '',
        apiKey: '',
        proxyUrl: effectiveProxyUrl,
        judgePasskey: effectiveJudge,
        model: effectiveModel,
        systemPrompt: scoreSys,
        userPrompt: scoreUsr,
        temperature: 0.2,
        maxOutputTokens: 3000,
        timeoutMs: 120000
      });
    }

    try {
      var net = null;
      if (!effectiveApiKey) {
        net = await runProxyPipelineV2();
      } else {
        try {
          var hasByokChart = Boolean(isTask1 && chartImage);
          var totalSteps = hasByokChart ? 3 : 2;
          var byokChartReadingVi = '';
          var byokChartFactsEn = '';
          var byokVisionUsed = false;
          var byokPromptTok = 0;
          var byokCompTok = 0;
          var byokTotalTok = 0;
          var accumulateByokUsage = function (u) {
            if (!u || typeof u !== 'object') return;
            byokPromptTok += safeIntOrNull(u.promptTokens) || 0;
            byokCompTok += safeIntOrNull(u.completionTokens) || 0;
            byokTotalTok += safeIntOrNull(u.totalTokens) || 0;
          };

          if (hasByokChart) {
            emitProg({
              type: 'progress',
              phase: 'chart',
              step: 1,
              totalSteps: totalSteps,
              percent: 18,
              messageVi: 'AI Vision đang đọc biểu đồ, trục và các giai đoạn...'
            });
            var cRes = await callLlmJson({
              action: 'writing_grade',
              skipEma: true,
              chartImage: chartImage,
              apiKey: effectiveApiKey,
              proxyUrl: '',
              model: effectiveModel,
              systemPrompt: chartSys,
              userPrompt: chartUsr,
              temperature: 0.15,
              maxOutputTokens: 1200,
              timeoutMs: 32000
            });
            accumulateByokUsage(cRes.usage);
            byokVisionUsed = Boolean(cRes.visionUsed);
            var cObj = parseJsonLenient(cRes.rawText);
            byokChartReadingVi = (cObj && typeof cObj.chartReadingVi === 'string')
              ? cObj.chartReadingVi.trim()
              : ((cObj && cObj.chartReadingVi) ? JSON.stringify(cObj.chartReadingVi) : '');
            byokChartFactsEn = (cObj && typeof cObj.chartFactsEn === 'string')
              ? cObj.chartFactsEn.trim()
              : ((cObj && cObj.chartFactsEn) ? JSON.stringify(cObj.chartFactsEn) : '');
            emitProg({ type: 'chart', visionUsed: byokVisionUsed, chartReadingVi: byokChartReadingVi });
          }

          emitProg({
            type: 'progress',
            phase: 'score',
            step: hasByokChart ? 2 : 1,
            totalSteps: totalSteps,
            percent: hasByokChart ? 52 : 38,
            messageVi: 'AI đang chấm bốn tiêu chí IELTS (TA/TR, CC, LR, GRA)...'
          });
          var byokScorePayload = Object.assign({}, baseEssayPayload, {
            chartReadingVi: byokChartReadingVi || undefined,
            chartFactsEn: byokChartFactsEn || undefined
          });
          var sRes = await callLlmJson({
            action: 'writing_grade',
            skipEma: true,
            chartImage: (!byokChartFactsEn && chartImage) ? chartImage : null,
            apiKey: effectiveApiKey,
            proxyUrl: '',
            model: effectiveModel,
            systemPrompt: scoreSys,
            userPrompt: JSON.stringify(byokScorePayload),
            temperature: 0.2,
            maxOutputTokens: 3400,
            timeoutMs: 48000
          });
          accumulateByokUsage(sRes.usage);
          var sObj = parseJsonLenient(sRes.rawText);
          if (byokChartReadingVi && !String(sObj.chartReadingVi || '').trim()) {
            sObj.chartReadingVi = byokChartReadingVi;
          }
          byokVisionUsed = byokVisionUsed || Boolean(sRes.visionUsed);
          emitProg({ type: 'scored', scores: sObj.scores || null });

          emitProg({
            type: 'progress',
            phase: 'upgrade',
            step: totalSteps,
            totalSteps: totalSteps,
            percent: 82,
            messageVi: 'AI đang soạn bảng từ vựng học thuật và bài viết lại Band 8.0+...'
          });
          try {
            var compactByokFindings = {};
            if (sObj.criteriaIssues && typeof sObj.criteriaIssues === 'object') {
              ['tr', 'cc', 'lr', 'gra'].forEach(function (ck) {
                var arr = Array.isArray(sObj.criteriaIssues[ck]) ? sObj.criteriaIssues[ck] : [];
                if (arr.length) {
                  compactByokFindings[ck] = arr.slice(0, 4).map(function (it) {
                    return { q: String((it && it.evidenceQuote) || '').slice(0, 140), fix: String((it && it.fix) || '').slice(0, 140) };
                  });
                }
              });
            }
            var uRes = await callLlmJson({
              action: 'writing_grade',
              skipEma: true,
              apiKey: effectiveApiKey,
              proxyUrl: '',
              model: effectiveModel,
              systemPrompt: upgradeSys,
              userPrompt: JSON.stringify({
                taskType: baseEssayPayload.taskType,
                prompt: baseEssayPayload.prompt,
                studentEssay: baseEssayPayload.studentEssay,
                chartFactsEn: byokChartFactsEn ? byokChartFactsEn.slice(0, 1400) : undefined,
                examinerScores: sObj.scores || undefined,
                examinerFindings: Object.keys(compactByokFindings).length ? compactByokFindings : undefined
              }),
              temperature: 0.25,
              maxOutputTokens: 2600,
              timeoutMs: 48000
            });
            accumulateByokUsage(uRes.usage);
            var uObj = parseJsonLenient(uRes.rawText);
            if (uObj) {
              if (Array.isArray(uObj.sentenceUpgrades)) sObj.sentenceUpgrades = uObj.sentenceUpgrades;
              if (Array.isArray(uObj.vocabTable)) sObj.vocabTable = uObj.vocabTable;
              if (typeof uObj.upgradedEssay === 'string' && uObj.upgradedEssay.trim()) {
                sObj.upgradedEssay = uObj.upgradedEssay;
              }
            }
          } catch (_) {
            // Keep Phase 2 score & issues even if Phase 3 upgrade times out
          }

          if (byokTotalTok > 0) {
            updateByokActionAvg('writing_grade', byokTotalTok);
          }

          net = {
            rawText: JSON.stringify(sObj),
            tier: sRes.tier,
            tierLabel: sRes.tierLabel,
            model: sRes.model,
            visionUsed: byokVisionUsed,
            quota: null,
            usage: { promptTokens: byokPromptTok, completionTokens: byokCompTok, totalTokens: byokTotalTok, source: 'aggregated' },
            tokenBudget: getTokenBudgetSummary(Object.assign({}, cfg, { apiKey: effectiveApiKey, model: effectiveModel }))
          };
        } catch (byokErr) {
          if (proxyAllowed) {
            net = await runProxyPipelineV2();
          } else {
            throw byokErr;
          }
        }
      }

      emitProg({ type: 'progress', phase: 'verify', step: 3, totalSteps: 3, percent: 96, messageVi: 'Đang kiểm chứng trích dẫn và chuẩn hóa Overall...' });
      return verifyLlmRubricResponse(net.rawText, essayText, {
        skill: 'writing',
        taskType: taskType,
        minWords: minWords,
        prompt: p.prompt,
        metrics: localReport.metrics,
        source: net.tier,
        tierLabel: net.tierLabel,
        model: net.model,
        visionUsed: Boolean(net.visionUsed),
        quota: net.quota || null,
        usage: net.usage || null,
        tokenBudget: net.tokenBudget || getTokenBudgetSummary(Object.assign({}, cfg, { apiKey: effectiveApiKey, proxyUrl: effectiveProxyUrl, judgePasskey: effectiveJudge, model: effectiveModel }))
      });
    } catch (err) {
      var is429 = Boolean(err && err.status === 429);
      var msg = formatFriendlyErrorVi(err);
      if (is429) {
        var q = err.quota || {};
        var waitMin = err.retryAfterSec ? Math.max(1, Math.ceil(err.retryAfterSec / 60)) : 0;
        var dayLim = q.limit || 5;
        var burstLim = q.burstLimit || 3;
        if (q.remaining === 0) {
          msg = 'Bạn đã dùng hết ' + dayLim + ' lượt Chấm sâu AI Writing trong 24h' + (waitMin ? ' (còn khoảng ' + waitMin + ' phút nữa có lượt mới)' : '') + '. Vẫn có thể dùng Chấm nhanh 0ms, nhập API Key cá nhân (BYOK) hoặc Copy Prompt gửi ChatGPT/Gemini.';
        } else if (q.burstRemaining === 0) {
          msg = 'Tạm chạm ngưỡng nhịp chấm nhanh (tối đa ' + burstLim + ' lượt/giờ' + (waitMin ? ', thử lại sau ~' + waitMin + ' phút' : '') + '). Đang dùng kết quả Kiểm định Định lượng 0ms.';
        }
      }
      return Object.assign({}, localReport, {
        source: 'deterministic_fallback',
        tierLabel: 'Tầng 1 · Dự phòng Định lượng (0ms)',
        rateLimited: is429,
        quota: (err && err.quota) || null,
        retryAfterSec: (err && err.retryAfterSec) || 0,
        fallbackErrorCode: (err && err.code) ? String(err.code) : ((err && err.status === 403) ? 'PASSKEY_REQUIRED' : ((err && err.message === 'NO_KEY_OR_PROXY') ? 'NO_KEY_OR_PROXY' : '')),
        fallbackErrorStatus: (err && err.status) ? Number(err.status) : 0,
        fallbackReason: msg
      });
    }
  }

  // =========================================================================
  // STANDALONE SIMON BAND 8.0-8.5 WRITING SAMPLE GENERATOR + LRU CACHE (30)
  // =========================================================================
  var WRITING_SAMPLE_CACHE_KEY = 'lp_writing_ai_samples_v1';
  var WRITING_SAMPLE_CACHE_MAX = 30;

  function hashFnv1aHex(input) {
    var s = String(input || '');
    var h1 = 0x811c9dc5;
    var h2 = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= (c + (i & 255));
      h2 = Math.imul(h2, 0x01000193);
    }
    return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
  }

  function resolveWritingSampleTaskType(payload) {
    var p = payload || {};
    var raw = String(p.taskType || '').trim().toLowerCase();
    if (raw === 'task1') return 'task1';
    if (raw === 'task2') return 'task2';
    return Number(p.minWords) === 150 ? 'task1' : 'task2';
  }

  function getWritingSampleMinWords(taskType, customMinWords) {
    var resolved = taskType === 'task1' ? 'task1' : 'task2';
    var floor = resolved === 'task1' ? 150 : 250;
    var num = Number(customMinWords);
    if (Number.isFinite(num) && num >= floor) {
      return Math.ceil(num);
    }
    return floor;
  }

  function getWritingSampleTargets(taskType, customMinWords) {
    var resolved = taskType === 'task1' ? 'task1' : 'task2';
    var isTask1 = resolved === 'task1';
    var minWords = getWritingSampleMinWords(resolved, customMinWords);
    var targetMin = Math.max(isTask1 ? 175 : 280, minWords + (isTask1 ? 20 : 30));
    var targetMax = Math.max(targetMin + 30, minWords + (isTask1 ? 50 : 65));
    var hardFloor = Math.max(minWords + 10, Math.min(targetMin - 15, minWords + (isTask1 ? 10 : 15)));
    return {
      minWords: minWords,
      hardFloor: hardFloor,
      targetMin: targetMin,
      targetMax: targetMax,
      targetRange: targetMin + '-' + targetMax
    };
  }

  function buildWritingSampleCacheKey(payload) {
    var p = payload || {};
    var taskType = resolveWritingSampleTaskType(p);
    var isTask1 = taskType === 'task1';
    var normPrompt = String(p.prompt || p.title || '').trim().toLowerCase().replace(/\s+/g, ' ');
    var imgSig = '';
    if (isTask1) {
      if (p.chartImageUrl) {
        imgSig = String(p.chartImageUrl).trim();
      } else if (p.chartImage && p.chartImage.base64) {
        var b64 = String(p.chartImage.base64);
        imgSig = 'b64:' + b64.length + ':' + hashFnv1aHex(b64);
      }
    }
    return 'ws_' + taskType + '_' + hashFnv1aHex(taskType + '|' + normPrompt + '|' + imgSig);
  }

  function readWritingSampleCacheStore() {
    try {
      if (typeof localStorage === 'undefined') return { version: 1, entries: {} };
      var raw = localStorage.getItem(WRITING_SAMPLE_CACHE_KEY);
      if (!raw) return { version: 1, entries: {} };
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.entries && typeof parsed.entries === 'object') {
        return { version: 1, entries: parsed.entries };
      }
    } catch (e) {}
    return { version: 1, entries: {} };
  }

  function pruneWritingSampleEntries(entries, maxCount) {
    var limit = Math.max(1, Number(maxCount) || WRITING_SAMPLE_CACHE_MAX);
    var keys = Object.keys(entries || {});
    if (keys.length <= limit) return entries;
    keys.sort(function (a, b) {
      var ta = Number((entries[a] && entries[a].lastAccessedAt) || (entries[a] && entries[a].updatedAt) || 0);
      var tb = Number((entries[b] && entries[b].lastAccessedAt) || (entries[b] && entries[b].updatedAt) || 0);
      return tb - ta;
    });
    var next = {};
    for (var i = 0; i < limit && i < keys.length; i++) {
      next[keys[i]] = entries[keys[i]];
    }
    return next;
  }

  function writeWritingSampleCacheStore(store) {
    try {
      if (typeof localStorage === 'undefined') return false;
      var safeEntries = pruneWritingSampleEntries((store && store.entries) || {}, WRITING_SAMPLE_CACHE_MAX);
      localStorage.setItem(WRITING_SAMPLE_CACHE_KEY, JSON.stringify({ version: 1, entries: safeEntries }));
      return true;
    } catch (e) {
      try {
        if (typeof localStorage === 'undefined') return false;
        var half = Math.max(1, Math.floor(WRITING_SAMPLE_CACHE_MAX / 2));
        var trimmed = pruneWritingSampleEntries((store && store.entries) || {}, half);
        localStorage.setItem(WRITING_SAMPLE_CACHE_KEY, JSON.stringify({ version: 1, entries: trimmed }));
        return true;
      } catch (e2) {
        return false;
      }
    }
  }

  function resolveSampleCacheKey(keyOrPayload) {
    if (typeof keyOrPayload === 'string') return keyOrPayload.trim();
    return buildWritingSampleCacheKey(keyOrPayload || {});
  }

  function getCachedWritingSample(keyOrPayload, opts) {
    var o = opts || {};
    var key = resolveSampleCacheKey(keyOrPayload);
    if (!key) return null;
    var store = readWritingSampleCacheStore();
    var entry = store.entries[key];
    if (!entry || !entry.data) return null;

    var inferredType = (keyOrPayload && typeof keyOrPayload === 'object')
      ? resolveWritingSampleTaskType(keyOrPayload)
      : ((/^ws_task1_/.test(key) || entry.data.taskType === 'task1') ? 'task1' : 'task2');
    var customMin = (keyOrPayload && typeof keyOrPayload === 'object') ? keyOrPayload.minWords : entry.data.minWords;
    var minWords = getWritingSampleMinWords(inferredType, customMin);
    var paras = Array.isArray(entry.data.paragraphs) ? entry.data.paragraphs : [];
    var renderedText = paras.length
      ? paras.map(function (para) { return String((para && (para.en || para.text || para.content)) || '').trim(); }).filter(Boolean).join('\n\n')
      : String(entry.data.fullText || '').trim();
    var actualWords = countSampleWords(renderedText);

    if (actualWords <= 0 || (o.allowUnderLength !== true && actualWords < minWords)) {
      delete store.entries[key];
      writeWritingSampleCacheStore(store);
      return null;
    }

    entry.lastAccessedAt = Date.now();
    store.entries[key] = entry;
    writeWritingSampleCacheStore(store);
    return Object.assign({}, entry.data, {
      cacheKey: key,
      fullText: renderedText,
      wordCount: actualWords,
      minWords: minWords,
      meetsMinWords: actualWords >= minWords,
      underLengthWarning: actualWords < minWords,
      shortfallWords: Math.max(0, minWords - actualWords),
      fromCache: true
    });
  }

  function removeCachedWritingSample(keyOrPayload) {
    var key = resolveSampleCacheKey(keyOrPayload);
    if (!key) return false;
    var store = readWritingSampleCacheStore();
    if (!store.entries || !store.entries[key]) return false;
    delete store.entries[key];
    return writeWritingSampleCacheStore(store);
  }

  function saveCachedWritingSample(keyOrPayload, sampleObj) {
    var key = resolveSampleCacheKey(keyOrPayload);
    if (!key || !sampleObj || typeof sampleObj !== 'object') return false;
    var store = readWritingSampleCacheStore();
    var now = Date.now();
    store.entries[key] = {
      key: key,
      updatedAt: now,
      lastAccessedAt: now,
      data: Object.assign({}, sampleObj, { cacheKey: key })
    };
    store.entries = pruneWritingSampleEntries(store.entries, WRITING_SAMPLE_CACHE_MAX);
    return writeWritingSampleCacheStore(store);
  }

  function buildWritingSampleSystemPrompt(taskType, opts) {
    var o = opts || {};
    var resolvedType = taskType === 'task1' ? 'task1' : 'task2';
    var isTask1 = resolvedType === 'task1';
    var hasChartImage = Boolean(o.hasChartImage);
    var tgt = getWritingSampleTargets(resolvedType, o.minWords);
    var t2BodyTarget = tgt.minWords > 250
      ? Math.round((tgt.targetMin - 85) / 2) + '-' + Math.round((tgt.targetMax - 90) / 2)
      : '95-115';
    var t1BodyTarget = tgt.minWords > 150
      ? Math.round((tgt.targetMin - 75) / 2) + '-' + Math.round((tgt.targetMax - 80) / 2)
      : '55-65';

    var taskRules = isTask1
      ? [
          'TASK: IELTS Academic Writing Task 1 (Simon IELTS Band 8.0-8.5 standard).',
          'TARGET LENGTH: ' + tgt.targetRange + ' English words total (MANDATORY HARD FLOOR: AT LEAST ' + tgt.hardFloor + ' English words — NEVER under ' + tgt.minWords + ' words).',
          'STYLE: Write in the authentic Simon IELTS style — crystal-clear, natural, concise, factual academic English without flowery/memorised filler.',
          'STRUCTURE & WORD BUDGET (EXACTLY 4 paragraphs):',
          '1. role="intro", labelVi="Mở bài (Paraphrase)" (25-35 words): 1-2 sentences paraphrasing what the chart/diagram/map shows (mentioning categories, units, timeframe).',
          '2. role="overview", labelVi="Tổng quan (Overview)" (40-50 words): 2 clear sentences starting with "Overall, ..." highlighting the 2-3 most prominent trends/differences/stages with NO detailed figures.',
          '3. role="body1", labelVi="Thân bài 1 (Chi tiết nhóm 1)" (' + t1BodyTarget + ' words): well-grouped factual comparisons/stages with accurate figures and dates.',
          '4. role="body2", labelVi="Thân bài 2 (Chi tiết nhóm 2)" (' + t1BodyTarget + ' words): remaining grouped comparisons/stages with accurate figures and dates.',
          'CRITICAL TASK 1 RULES: NEVER include a 5th conclusion paragraph, personal opinion, or emotional/speculative closing (e.g. "In conclusion...", "demonstrates the importance..."). End strictly after the final factual detail.',
          hasChartImage
            ? 'VISION RULE: Inspect the attached chart/diagram/map image directly. Use ONLY exact labels, units, stage counts, arrow directions, and values visible on the image; never invent numbers.'
            : 'DATA RULE: Rely strictly on the facts, timeframe, and categories provided in the prompt without inventing out-of-scope speculation.'
        ].join(' ')
      : [
          'TASK: IELTS Writing Task 2 (Simon IELTS Band 8.0-8.5 standard).',
          'TARGET LENGTH: ' + tgt.targetRange + ' English words total (MANDATORY HARD FLOOR: AT LEAST ' + tgt.hardFloor + ' English words — an IELTS Task 2 essay under ' + tgt.minWords + ' words FAILS Task Response penalty).',
          'STYLE: Write in the authentic Simon IELTS style — clear topic sentences, direct position, well-developed arguments with concrete examples, natural academic collocations, and zero robotic clichés.',
          'STRUCTURE & WORD BUDGET (EXACTLY 4 paragraphs — hit each paragraph target so total >= ' + tgt.targetMin + ' words):',
          '1. role="intro", labelVi="Mở bài (Introduction)" (40-50 words): 2 sentences (neutral topic context + clear thesis/direct answer to every part of the prompt).',
          '2. role="body1", labelVi="Thân bài 1 (Body 1)" (' + t2BodyTarget + ' words): 4-5 well-developed sentences — topic sentence, clear cause-effect explanation, one concrete specific example, and closing mini-result.',
          '3. role="body2", labelVi="Thân bài 2 (Body 2)" (' + t2BodyTarget + ' words): 4-5 well-developed sentences — second main argument/viewpoint with nuanced reasoning and a concrete real-world example.',
          '4. role="conclusion", labelVi="Kết bài (Conclusion)" (35-45 words): 2 sentences starting with "In conclusion, ..." summarising the main points and restating your position clearly without new ideas.'
        ].join(' ');

    var schema = '{"targetBand":"8.0–8.5","approachNoteVi":"1-2 concise Vietnamese sentences explaining why this 4-paragraph Simon structure scores Band 8.0+","paragraphs":[{"role":"' + (isTask1 ? 'intro|overview|body1|body2' : 'intro|body1|body2|conclusion') + '","labelVi":"Vietnamese role label","en":"English paragraph text","vi":"Natural accurate Vietnamese translation of this paragraph"}],"keyPhrases":[{"phrase":"exact academic collocation/phrase from the essay","pos":"(n/v/adj/phrase)","band":"8.0","meaningVi":"concise Vietnamese meaning","noteVi":"1 short usage/grammar note in Vietnamese","exampleEn":"concise natural example sentence <= 15 words"}]}';

    return [
      'You are Simon, a Senior Certified IELTS Examiner writing a clean Band 8.0-8.5 model essay.',
      taskRules,
      'Before returning JSON, verify that the sum of English words across the 4 "en" paragraphs hits the TARGET LENGTH.',
      'Include 5-6 genuinely useful high-value academic collocations/phrases actually used in your English paragraphs inside keyPhrases.',
      'Use single quotes (\'...\') inside Vietnamese strings instead of unescaped double quotes.',
      'Respond ONLY with valid JSON matching this exact schema:',
      schema
    ].join(' ');
  }

  function buildWritingSampleExpandSystemPrompt(taskType, minWords, currentWordCount, opts) {
    var o = opts || {};
    var resolvedType = taskType === 'task1' ? 'task1' : 'task2';
    var isTask1 = resolvedType === 'task1';
    var tgt = getWritingSampleTargets(resolvedType, minWords);
    var cur = Math.max(0, Number(currentWordCount) || 0);
    var hardTarget = 'AT LEAST ' + Math.max(tgt.minWords + (isTask1 ? 15 : 20), tgt.hardFloor);
    var bodyHint = isTask1
      ? 'Expand body1 and body2 with exact comparisons/groupings from the data. NEVER invent numbers and NEVER add a 5th conclusion paragraph.'
      : ('Deepen body1 (' + (tgt.minWords > 250 ? Math.round((tgt.targetMin - 85) / 2) + '-' + Math.round((tgt.targetMax - 90) / 2) : '95-115') + ' words) and body2 (' + (tgt.minWords > 250 ? Math.round((tgt.targetMin - 85) / 2) + '-' + Math.round((tgt.targetMax - 90) / 2) : '95-115') + ' words) with sharper cause-effect reasoning and concrete specific examples in clean Simon style (no fluff).');
    var hasChartImage = Boolean(o.hasChartImage);
    var schema = '{"targetBand":"8.0–8.5","approachNoteVi":"1-2 concise Vietnamese sentences","paragraphs":[{"role":"' + (isTask1 ? 'intro|overview|body1|body2' : 'intro|body1|body2|conclusion') + '","labelVi":"Vietnamese role label","en":"Expanded English paragraph text","vi":"Updated Vietnamese translation matching the expanded English paragraph"}],"keyPhrases":[{"phrase":"exact academic collocation/phrase from the essay","pos":"(n/v/adj/phrase)","band":"8.0","meaningVi":"concise Vietnamese meaning","noteVi":"1 short usage/grammar note in Vietnamese","exampleEn":"concise natural example sentence <= 15 words"}]}';

    return [
      'You are Simon, a Senior Certified IELTS Examiner revising a Band 8.0-8.5 ' + (isTask1 ? 'Task 1' : 'Task 2') + ' draft.',
      'CRITICAL LENGTH FIX: The previous draft only contained ' + cur + ' English words, which is BELOW the mandatory IELTS minimum of ' + tgt.minWords + ' words.',
      'Expand and deepen the essay so the English paragraphs reach ' + tgt.targetRange + ' words total (' + hardTarget + ' words — NEVER under ' + tgt.minWords + ' words).',
      isTask1
        ? ('KEEP STRICTLY 4 PARAGRAPHS (intro -> overview -> body1 -> body2). ' + bodyHint)
        : ('KEEP STRICTLY 4 PARAGRAPHS (intro -> body1 -> body2 -> conclusion). ' + bodyHint),
      hasChartImage ? 'Stay 100% faithful to the attached chart/diagram image.' : '',
      'Update each paragraph\'s "vi" translation accurately and keep 5-6 academic keyPhrases actually present in the expanded English essay.',
      'Use single quotes (\'...\') inside Vietnamese strings instead of unescaped double quotes.',
      'Respond ONLY with valid JSON matching this exact schema:',
      schema
    ].filter(Boolean).join(' ');
  }

  function buildWritingSampleCopyPrompt(payload) {
    var p = payload || {};
    var taskType = resolveWritingSampleTaskType(p);
    var isTask1 = taskType === 'task1';
    var tgt = getWritingSampleTargets(taskType, p.minWords);
    var promptText = String(p.prompt || p.title || '').trim();
    var hasChart = Boolean(isTask1 && (p.chartImageUrl || p.chartImage || (Array.isArray(p.images) && p.images.length)));

    var lines = [
      'Hãy đóng vai thầy Simon (cựu giám khảo IELTS), viết MỘT bài mẫu độc lập chuẩn Band 8.0–8.5 cho đề IELTS Academic ' + (isTask1 ? 'Writing Task 1' : 'Writing Task 2') + ' dưới đây.',
      'Phong cách yêu cầu: văn phong tự nhiên, súc tích, lập luận/gom số liệu rõ ràng, không dùng từ đao to búa lớn sáo rỗng.',
      '',
      '=== ĐỀ BÀI ===',
      promptText || '(Xem đề bài hoặc ảnh biểu đồ đính kèm)',
      '',
      '=== YÊU CẦU CẤU TRÚC & ĐẦU RA ===',
      isTask1
        ? (hasChart ? '0. (Nếu có hình biểu đồ đính kèm, hãy đọc kỹ trục, đơn vị, nhãn và số liệu thực tế trên hình trước khi viết.)' : '')
        : '',
      isTask1
        ? ('1. Độ dài tối thiểu ≥ ' + tgt.minWords + ' từ (mục tiêu ' + tgt.targetMin + '–' + tgt.targetMax + ' từ), chia đúng 4 đoạn có nhãn vai trò: Mở bài (Paraphrase) → Tổng quan (Overview bắt đầu bằng "Overall, ...") → Thân bài 1 → Thân bài 2. TUYỆT ĐỐI KHÔNG viết đoạn kết luận cảm tính hay suy đoán ngoài biểu đồ.')
        : ('1. Độ dài BẮT BUỘC tối thiểu ≥ ' + tgt.minWords + ' từ (mục tiêu ' + tgt.targetMin + '–' + tgt.targetMax + ' từ), chia đúng 4 đoạn có nhãn vai trò: Mở bài (Introduction) → Thân bài 1 (Body 1) → Thân bài 2 (Body 2) → Kết bài (Conclusion).'),
      '2. Kèm bản dịch tiếng Việt tự nhiên ngay dưới từng đoạn.',
      '3. Trích xuất 5–6 cụm từ/collocations học thuật đắt giá có trong bài mẫu (kèm từ loại, nghĩa tiếng Việt và lưu ý cách dùng ngắn).'
    ];
    return lines.filter(Boolean).join('\n');
  }

  function countSampleWords(text) {
    var tokens = String(text || '').trim().match(/[A-Za-z0-9]+(?:[',’.-][A-Za-z0-9]+)*/g);
    return tokens ? tokens.length : 0;
  }

  function getDefaultSampleRoleMeta(taskType, idx, total) {
    if (taskType === 'task1') {
      var t1 = [
        { role: 'intro', labelVi: 'Mở bài (Paraphrase)' },
        { role: 'overview', labelVi: 'Tổng quan (Overview)' },
        { role: 'body1', labelVi: 'Thân bài 1 (Chi tiết nhóm 1)' },
        { role: 'body2', labelVi: 'Thân bài 2 (Chi tiết nhóm 2)' }
      ];
      return t1[idx] || { role: 'body' + Math.max(1, idx - 1), labelVi: 'Thân bài ' + Math.max(1, idx - 1) };
    }
    if (idx === total - 1 && total >= 3) {
      return { role: 'conclusion', labelVi: 'Kết bài (Conclusion)' };
    }
    var t2 = [
      { role: 'intro', labelVi: 'Mở bài (Introduction)' },
      { role: 'body1', labelVi: 'Thân bài 1 (Body 1)' },
      { role: 'body2', labelVi: 'Thân bài 2 (Body 2)' },
      { role: 'conclusion', labelVi: 'Kết bài (Conclusion)' }
    ];
    return t2[idx] || { role: 'body' + idx, labelVi: 'Thân bài ' + idx };
  }

  function isTask1SpeculativeConclusionPara(para, index, totalCount) {
    if (!para || totalCount < 3) return false;
    var en = String(para.en || '').trim();
    var role = String(para.role || '').toLowerCase();
    var label = String(para.labelVi || '').toLowerCase();
    var looksLikeClosingOverview = /^overall,\s+(?:the|this\s+(?:diagram|chart|graph|process|cycle|table|map)|there\s+are|it\s+is\s+clear)/i.test(en);
    var hasSpeculativeEnding = /\b(in conclusion|to conclude|to sum up|in summary|all things considered|overall,?\s+this\s+highlights|demonstrates the importance|highlights the (?:complex|fascinating)|preserving the delicate balance|vital to protect|crucial for (?:our|its|human|future)|we must preserve)\b/i.test(en);
    var hasConcreteData = /\d+%|\b(?:19|20)\d{2}\b|\b\d+(?:\.\d+)?\b/.test(en);
    var explicitlyConclusion = role === 'conclusion' || /\b(?:kết bài|kết luận|conclusion)\b/.test(label);

    if (looksLikeClosingOverview && !explicitlyConclusion) return false;
    if (index >= 4 && (explicitlyConclusion || hasSpeculativeEnding || !hasConcreteData)) return true;
    if (explicitlyConclusion && (hasSpeculativeEnding || !hasConcreteData)) return true;
    if (hasSpeculativeEnding && !/\d+%|\b(?:19|20)\d{2}\b/.test(en)) return true;
    return false;
  }

  function parseWritingSampleResult(rawInput, opts) {
    var o = opts || {};
    var taskType = resolveWritingSampleTaskType(o);
    var isTask1 = taskType === 'task1';
    var minWords = getWritingSampleMinWords(taskType, o.minWords);
    var parsed = rawInput;
    if (typeof rawInput === 'string') {
      parsed = parseJsonLenient(rawInput);
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Dữ liệu bài mẫu AI không phải đối tượng JSON hợp lệ.');
    }

    var rawParas = Array.isArray(parsed.paragraphs) ? parsed.paragraphs : [];
    if (!rawParas.length) {
      var fallbackEssay = String(parsed.fullEssay || parsed.essay || parsed.sampleText || '').trim();
      if (fallbackEssay) {
        rawParas = fallbackEssay.split(/\r?\n\s*\r?\n+/).map(function (seg) {
          return { en: seg.trim(), vi: '' };
        }).filter(function (item) { return Boolean(item.en); });
      }
    }

    var paragraphs = [];
    for (var i = 0; i < rawParas.length; i++) {
      var item = rawParas[i];
      if (typeof item === 'string') {
        var strEn = item.trim();
        if (!strEn) continue;
        var defMeta = getDefaultSampleRoleMeta(taskType, paragraphs.length, rawParas.length);
        paragraphs.push({
          role: defMeta.role,
          labelVi: defMeta.labelVi,
          en: strEn,
          vi: ''
        });
        continue;
      }
      if (!item || typeof item !== 'object') continue;
      var enText = String(item.en || item.text || item.content || '').trim();
      if (!enText) continue;
      var meta = getDefaultSampleRoleMeta(taskType, paragraphs.length, rawParas.length);
      paragraphs.push({
        role: String(item.role || meta.role).trim().toLowerCase(),
        labelVi: String(item.labelVi || item.label || meta.labelVi).trim(),
        en: enText,
        vi: String(item.vi || item.translationVi || '').trim()
      });
    }

    var guardApplied = false;
    if (isTask1 && paragraphs.length >= 3) {
      while (paragraphs.length >= 3 && isTask1SpeculativeConclusionPara(paragraphs[paragraphs.length - 1], paragraphs.length - 1, paragraphs.length)) {
        paragraphs.pop();
        guardApplied = true;
      }
      for (var ti = 0; ti < paragraphs.length; ti++) {
        if (paragraphs[ti].role === 'conclusion') {
          var repairedMeta = getDefaultSampleRoleMeta('task1', ti, paragraphs.length);
          paragraphs[ti].role = repairedMeta.role;
          paragraphs[ti].labelVi = repairedMeta.labelVi;
          guardApplied = true;
        }
      }
    }

    var fullText = paragraphs.map(function (p) { return p.en; }).join('\n\n');
    var wordCount = countSampleWords(fullText);
    if (paragraphs.length < 2 || wordCount < 40) {
      throw new Error('Bài mẫu AI trả về quá ngắn hoặc thiếu cấu trúc đoạn.');
    }

    var rawPhrases = Array.isArray(parsed.keyPhrases)
      ? parsed.keyPhrases
      : (Array.isArray(parsed.vocabTable) ? parsed.vocabTable : []);
    var seenPhrases = {};
    var keyPhrases = [];
    for (var ki = 0; ki < rawPhrases.length && keyPhrases.length < 6; ki++) {
      var kp = rawPhrases[ki];
      if (!kp || typeof kp !== 'object') continue;
      var phrase = String(kp.phrase || kp.word || kp.term || '').trim();
      if (!phrase) continue;
      var dedupeKey = phrase.toLowerCase();
      if (seenPhrases[dedupeKey]) continue;
      seenPhrases[dedupeKey] = true;
      keyPhrases.push({
        phrase: phrase,
        pos: String(kp.pos || '').trim(),
        band: String(kp.band || '8.0').trim(),
        meaningVi: String(kp.meaningVi || kp.vi || '').trim(),
        noteVi: String(kp.noteVi || kp.note || '').trim(),
        exampleEn: String(kp.exampleEn || kp.example || '').trim()
      });
    }

    var meetsMinWords = wordCount >= minWords;
    var shortfallWords = Math.max(0, minWords - wordCount);

    return {
      schemaVersion: 1,
      source: 'ai_simon_sample',
      taskType: taskType,
      minWords: minWords,
      targetBand: String(parsed.targetBand || '8.0–8.5').trim(),
      approachNoteVi: String(parsed.approachNoteVi || '').trim(),
      paragraphs: paragraphs,
      fullText: fullText,
      wordCount: wordCount,
      meetsMinWords: meetsMinWords,
      underLengthWarning: !meetsMinWords,
      shortfallWords: shortfallWords,
      keyPhrases: keyPhrases,
      model: o.model || parsed.model || DEFAULT_GEMINI_MODEL,
      tier: o.tier || 'llm',
      tierLabel: o.tierLabel || 'Bài mẫu AI · chuẩn Simon Band 8.0–8.5',
      visionUsed: Boolean(o.visionUsed),
      guardApplied: guardApplied,
      generatedAt: Date.now()
    };
  }

  function mergeSampleUsage(u1, u2) {
    if (!u1) return u2 || null;
    if (!u2) return u1 || null;
    return Object.assign({}, u2, {
      promptTokens: (Number(u1.promptTokens) || 0) + (Number(u2.promptTokens) || 0),
      completionTokens: (Number(u1.completionTokens) || 0) + (Number(u2.completionTokens) || 0),
      totalTokens: (Number(u1.totalTokens) || 0) + (Number(u2.totalTokens) || 0)
    });
  }

  async function generateWritingSample(payload, opts) {
    var p = payload || {};
    var o = opts || {};
    var taskType = resolveWritingSampleTaskType(p);
    var isTask1 = taskType === 'task1';
    var targets = getWritingSampleTargets(taskType, p.minWords);
    var minWords = targets.minWords;
    var promptText = String(p.prompt || p.title || '').trim();

    if (!o.forceRefresh) {
      var cached = getCachedWritingSample(p);
      if (cached) {
        return Object.assign({}, cached, { fromCache: true });
      }
    }

    var cfg = getConfig();
    var effectiveApiKey = String(o.apiKey !== undefined ? o.apiKey : (cfg.apiKey || '')).trim();
    var effectiveProxyUrl = String(o.proxyUrl !== undefined ? o.proxyUrl : (cfg.proxyUrl || '')).trim();
    var effectiveJudge = String(o.judgePasskey !== undefined ? o.judgePasskey : (cfg.judgePasskey || '')).trim();
    var effectiveBaseUrl = String(o.baseUrl !== undefined ? o.baseUrl : (cfg.baseUrl || '')).trim();
    var effectiveModel = o.model || cfg.model;

    var proxyAllowed = canUseProxy(effectiveProxyUrl, effectiveJudge);
    if (!effectiveApiKey && !proxyAllowed) {
      var noCredErr = new Error('Chưa có API Key cá nhân (BYOK) hoặc Passkey để tạo bài mẫu AI.');
      noCredErr.code = 'NO_KEY_OR_PROXY';
      throw noCredErr;
    }

    var chartImage = null;
    var remoteChartUrl = '';
    if (isTask1) {
      if (p.chartImage && p.chartImage.base64 && p.chartImage.mimeType) {
        chartImage = { mimeType: p.chartImage.mimeType, base64: p.chartImage.base64 };
      } else if (p.chartImageUrl) {
        chartImage = await compressChartImageToBase64(p.chartImageUrl);
        if (!chartImage && /^https:\/\//i.test(String(p.chartImageUrl).trim())) {
          remoteChartUrl = String(p.chartImageUrl).trim();
        }
      }
    }

    var hasChartSource = Boolean(chartImage || remoteChartUrl);
    var sysPrompt = buildWritingSampleSystemPrompt(taskType, {
      hasChartImage: hasChartSource,
      minWords: minWords
    });
    var userPromptObj = {
      taskType: isTask1 ? 'IELTS Academic Writing Task 1' : 'IELTS Writing Task 2',
      requiredMinWords: minWords,
      targetWordRange: targets.targetRange,
      title: String(p.title || '').slice(0, 240),
      chartType: String(p.chartType || '').slice(0, 120),
      questionType: String(p.questionType || '').slice(0, 120),
      hasChartImageAttached: hasChartSource,
      prompt: promptText.slice(0, 2400)
    };

    var net = await callLlmJson({
      action: 'writing_sample',
      apiKey: effectiveApiKey,
      proxyUrl: effectiveProxyUrl,
      judgePasskey: effectiveJudge,
      baseUrl: effectiveBaseUrl,
      model: effectiveModel,
      chartImage: chartImage,
      chartImageUrl: !chartImage ? remoteChartUrl : '',
      systemPrompt: sysPrompt,
      userPrompt: JSON.stringify(userPromptObj),
      temperature: 0.3,
      maxOutputTokens: isTask1 ? 3000 : 3600,
      timeoutMs: Number(o.timeoutMs) || 48000
    });

    var result = parseWritingSampleResult(net.rawText, {
      taskType: taskType,
      minWords: minWords,
      model: net.model || effectiveModel,
      tier: net.tier,
      tierLabel: net.tierLabel,
      visionUsed: Boolean(net.visionUsed)
    });
    var mergedUsage = net.usage || null;
    var latestTokenBudget = net.tokenBudget || null;
    var expandedRetryUsed = false;
    var expandRetryFailed = false;
    var expandRetryError = '';
    var expandRetryErrorCode = '';
    var initialWordCount = result.wordCount;

    if (!result.meetsMinWords && o.autoExpand !== false) {
      expandedRetryUsed = true;
      try {
        var expandSys = buildWritingSampleExpandSystemPrompt(taskType, minWords, result.wordCount, {
          hasChartImage: hasChartSource
        });
        var expandUser = JSON.stringify({
          taskType: userPromptObj.taskType,
          requiredMinWords: minWords,
          targetWordRange: userPromptObj.targetWordRange,
          currentWordCount: result.wordCount,
          shortfallWords: result.shortfallWords,
          prompt: userPromptObj.prompt,
          draftParagraphs: result.paragraphs
        });
        var expandNet = await callLlmJson({
          action: 'writing_sample',
          apiKey: effectiveApiKey,
          proxyUrl: effectiveProxyUrl,
          judgePasskey: effectiveJudge,
          baseUrl: effectiveBaseUrl,
          model: effectiveModel,
          chartImage: chartImage,
          chartImageUrl: !chartImage ? remoteChartUrl : '',
          systemPrompt: expandSys,
          userPrompt: expandUser,
          temperature: 0.32,
          maxOutputTokens: isTask1 ? 3200 : 3800,
          timeoutMs: Number(o.timeoutMs) || 52000
        });
        mergedUsage = mergeSampleUsage(mergedUsage, expandNet.usage || null);
        if (expandNet.tokenBudget) latestTokenBudget = expandNet.tokenBudget;
        var expandedResult = parseWritingSampleResult(expandNet.rawText, {
          taskType: taskType,
          minWords: minWords,
          model: expandNet.model || effectiveModel,
          tier: expandNet.tier,
          tierLabel: expandNet.tierLabel,
          visionUsed: Boolean(expandNet.visionUsed || result.visionUsed)
        });
        if (expandedResult.wordCount > result.wordCount) {
          result = expandedResult;
        }
      } catch (expandErr) {
        expandRetryFailed = true;
        expandRetryErrorCode = String((expandErr && expandErr.code) || '');
        expandRetryError = formatFriendlyErrorVi(expandErr);
      }
    }

    result.expandedRetryUsed = expandedRetryUsed;
    result.expandRetryFailed = expandRetryFailed;
    result.expandRetryError = expandRetryError;
    result.expandRetryErrorCode = expandRetryErrorCode;
    result.initialWordCount = initialWordCount;

    if (result.meetsMinWords) {
      saveCachedWritingSample(p, result);
    }
    // Bỏ qua thao tác ghi nếu bài vẫn dưới sàn để không xóa bản đạt chuẩn trước đó (nếu có).

    return Object.assign({}, result, {
      cacheKey: buildWritingSampleCacheKey(p),
      fromCache: false,
      usage: mergedUsage,
      tokenBudget: latestTokenBudget || getTokenBudgetSummary(Object.assign({}, cfg, {
        apiKey: effectiveApiKey,
        proxyUrl: effectiveProxyUrl,
        judgePasskey: effectiveJudge,
        model: effectiveModel
      }))
    });
  }

  /**
   * Shared SVG Icon Helper (Zero raw emojis)
   */
  function svgIcon(name, size) {
    var sz = size || 14;
    var base = 'width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;"';
    if (name === 'shield-check') return '<svg ' + base + '><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>';
    if (name === 'alert') return '<svg ' + base + '><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
    if (name === 'check') return '<svg ' + base + '><polyline points="20 6 9 17 4 12"/></svg>';
    if (name === 'copy') return '<svg ' + base + '><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
    if (name === 'volume') return '<svg ' + base + '><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
    if (name === 'sliders') return '<svg ' + base + '><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>';
    return '<svg ' + base + '><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>';
  }

  function renderQuoteBadgeHtml(item) {
    if (!item) return '';
    if (item.isAdvisory) {
      return '<span class="lp-v-badge lp-v-advisory" title="Gợi ý mở rộng tổng quát">' + svgIcon('info', 11) + '<span>Gợi ý mở rộng</span></span>';
    }
    if (item.verified) {
      var lbl = item.matchType === 'fuzzy'
        ? ('Xác thực trích dẫn (' + Math.round((item.similarity || 0.9) * 100) + '%)')
        : 'Trích dẫn xác thực từ bài làm';
      return '<span class="lp-v-badge lp-v-ok" title="Đã đối khớp trực tiếp với nguyên văn bài làm">' + svgIcon('check', 11) + '<span>' + lbl + '</span></span>';
    }
    return '<span class="lp-v-badge lp-v-warn" title="Không tìm thấy cụm từ này trong nguyên văn bài làm — cần người học tự kiểm tra lại">' + svgIcon('alert', 11) + '<span>Cảnh báo trích dẫn lệch</span></span>';
  }

  function renderVerificationStripHtml(verification, metrics, extra) {
    var v = verification || { totalChecked: 0, verifiedCount: 0, unverifiedCount: 0, groundingRatePct: 100, status: 'verified', sanityAdjustments: [] };
    var m = metrics || {};
    var ex = extra || {};
    var isOk = v.status === 'verified';
    var shieldTone = isOk ? 'ok' : (v.status === 'partial_warning' ? 'warn' : 'danger');
    var statusText = v.totalChecked === 0
      ? 'Đạt chuẩn đối khớp trích dẫn (chưa phát hiện cụm lỗi trích xuất)'
      : ('Xác thực trích dẫn: ' + v.verifiedCount + '/' + v.totalChecked + ' (' + v.groundingRatePct + '%)' + (v.unverifiedCount > 0 ? (' · ' + v.unverifiedCount + ' cảnh báo lệch') : ' · 0 ảo giác'));

    var sanityHtml = '';
    if (Array.isArray(v.sanityAdjustments) && v.sanityAdjustments.length > 0) {
      sanityHtml = '<div class="lp-v-sanity-box lp-v-sanity-capped">'
        + '<div class="lp-v-sanity-title">' + svgIcon('sliders', 13) + '<span>Bộ khóa chuẩn Band (Band Sanity Guard) đã điều chỉnh trần điểm:</span></div>'
        + '<ul>' + v.sanityAdjustments.map(function (adj) {
          return '<li><b>' + escHtml(adj.criterion) + ':</b> ' + Number(adj.original).toFixed(1) + ' → <b>' + Number(adj.adjusted).toFixed(1) + '</b> — ' + escHtml(adj.reasonVi) + '</li>';
        }).join('') + '</ul>'
        + '</div>';
    } else if (!ex.hideSanityOk) {
      sanityHtml = '<div class="lp-v-sanity-box lp-v-sanity-ok">'
        + svgIcon('shield-check', 13)
        + '<span><b>Band Sanity Guard:</b> Điểm số khớp với ngưỡng độ dài &amp; bằng chứng ngôn ngữ thực tế.</span>'
        + '</div>';
    }

    var metricsChips = [];
    if (typeof m.wordCount === 'number') metricsChips.push('<span>Số từ: <b>' + m.wordCount + '</b></span>');
    if (typeof m.paragraphCount === 'number' && ex.skill !== 'speaking') metricsChips.push('<span>Đoạn văn: <b>' + m.paragraphCount + '</b></span>');
    if (typeof m.avgSentenceLength === 'number' && m.avgSentenceLength > 0 && ex.skill !== 'speaking') metricsChips.push('<span>TB/câu: <b>' + m.avgSentenceLength + ' từ</b></span>');
    if (typeof m.awlCount === 'number') metricsChips.push('<span>Từ học thuật AWL: <b>' + m.awlCount + '</b> (' + (m.awlDensityPct || 0) + '%)</span>');
    if (typeof m.complexSentenceRatioPct === 'number') metricsChips.push('<span>Câu phức: <b>' + m.complexSentenceRatioPct + '%</b></span>');
    if (typeof m.cohesionCount === 'number') metricsChips.push('<span>Từ nối: <b>' + m.cohesionCount + '</b></span>');

    return '<div class="lp-v-strip lp-v-tone-' + shieldTone + '">'
      + '  <div class="lp-v-strip-head">'
      + '    <div class="lp-v-strip-title">' + svgIcon(isOk ? 'shield-check' : 'alert', 15) + '<span>Kiểm chứng đầu ra AI</span></div>'
      + '    <span class="lp-v-pill lp-v-pill-' + shieldTone + '">' + escHtml(statusText) + '</span>'
      + '  </div>'
      + (metricsChips.length ? '<div class="lp-v-metrics-row">' + metricsChips.join('') + '</div>' : '')
      + sanityHtml
      + '</div>';
  }

  function renderWritingReportHtml(report) {
    if (!report) return '';
    var v = report.verification || {};
    var m = report.metrics || {};
    var cf = report.criteriaFeedback || {};

    var fallbackBanner = report.fallbackReason
      ? '<div class="lp-v-fallback-note">' + svgIcon('info', 13) + '<span>' + escHtml(report.fallbackReason) + '</span></div>'
      : '';

    var grammarHtml = (report.grammarFixes || []).length
      ? '<div class="lp-v-list-card">'
        + '<h5>Sửa Lỗi Ngữ Pháp &amp; Văn Phong (Có Kiểm Chứng Trích Dẫn)</h5>'
        + '<div class="lp-v-items">' + report.grammarFixes.map(function (g) {
          return '<div class="lp-v-item ' + (g.verified ? '' : 'is-flagged') + '">'
            + '<div class="lp-v-item-top">'
            + '  <div class="lp-v-diff"><span class="lp-v-orig">' + escHtml(g.evidenceQuote || g.original || '') + '</span><span class="lp-v-arrow">→</span><b class="lp-v-fix">' + escHtml(g.corrected || '') + '</b></div>'
            + renderQuoteBadgeHtml(g)
            + '</div>'
            + (g.noteVi ? '<div class="lp-v-note">' + escHtml(g.noteVi) + '</div>' : '')
            + '</div>';
        }).join('') + '</div></div>'
      : '';

    var lexHtml = (report.lexicalUpgrades || []).length
      ? '<div class="lp-v-list-card">'
        + '<h5>Nâng Cấp Từ Vựng Học Thuật (Band 7.5–8.5)</h5>'
        + '<div class="lp-v-items">' + report.lexicalUpgrades.map(function (u) {
          return '<div class="lp-v-item ' + (u.verified ? '' : 'is-flagged') + '">'
            + '<div class="lp-v-item-top">'
            + '  <div class="lp-v-diff"><span class="lp-v-orig">' + escHtml(u.evidenceQuote || u.from || '') + '</span><span class="lp-v-arrow">→</span><b class="lp-v-fix">' + escHtml(u.upgrade || '') + '</b></div>'
            + renderQuoteBadgeHtml(u)
            + '</div>'
            + (u.meaningVi ? '<div class="lp-v-note">' + escHtml(u.meaningVi) + '</div>' : '')
            + '</div>';
        }).join('') + '</div></div>'
      : '';

    var chartBoxHtml = report.chartReadingVi
      ? '<div class="lp-v-summary" style="border-left:3px solid #10b981;"><b>Cách AI đọc biểu đồ:</b> ' + escHtml(report.chartReadingVi) + '</div>'
      : '';

    var alertsHtml = Array.isArray(report.priorityAlerts) && report.priorityAlerts.length
      ? '<div class="lp-v-list-card"><h5>Điểm chú ý ưu tiên</h5><div class="lp-v-items">' + report.priorityAlerts.map(function (al) {
        var flagCls = al.severity === 'critical' ? 'is-flagged' : '';
        return '<div class="lp-v-item ' + flagCls + '"><div class="lp-v-item-top"><b>[' + escHtml(al.criterion || '') + '] ' + escHtml(al.titleVi || '') + '</b></div>'
          + (al.detailVi ? '<div class="lp-v-note">' + escHtml(al.detailVi) + '</div>' : '') + '</div>';
      }).join('') + '</div></div>'
      : '';

    return '<div class="lp-v-report">'
      + '  <div class="lp-v-tier-bar">'
      + '    <span class="lp-v-tier-tag">' + svgIcon('shield-check', 13) + '<span>' + escHtml(report.tierLabel || 'Kiểm định 3 tầng') + '</span></span>'
      + '    <span class="lp-v-model-tag">' + escHtml(report.model || '') + '</span>'
      + '  </div>'
      + fallbackBanner
      + renderVerificationStripHtml(v, m, { skill: 'writing' })
      + '  <div class="lp-v-summary">' + escHtml(report.summaryVi || '') + '</div>'
      + chartBoxHtml
      + alertsHtml
      + '  <div class="lp-v-crit-grid">'
      + '    <div class="lp-v-crit-box"><b>TR/TA (' + (report.notRated ? '--' : Number(report.scores.tr || 0).toFixed(1)) + ')</b><p>' + escHtml(cf.tr || '') + '</p></div>'
      + '    <div class="lp-v-crit-box"><b>CC (' + (report.notRated ? '--' : Number(report.scores.cc || 0).toFixed(1)) + ')</b><p>' + escHtml(cf.cc || '') + '</p></div>'
      + '    <div class="lp-v-crit-box"><b>LR (' + (report.notRated ? '--' : Number(report.scores.lr || 0).toFixed(1)) + ')</b><p>' + escHtml(cf.lr || '') + '</p></div>'
      + '    <div class="lp-v-crit-box"><b>GRA (' + (report.notRated ? '--' : Number(report.scores.gra || 0).toFixed(1)) + ')</b><p>' + escHtml(cf.gra || '') + '</p></div>'
      + '  </div>'
      + ((grammarHtml || lexHtml) ? '<div class="lp-v-lists-grid">' + grammarHtml + lexHtml + '</div>' : '')
      + '</div>';
  }

  function injectSharedStyles() {
    if (typeof document === 'undefined' || document.getElementById('lpAiVerifierStyles')) return;
    var style = document.createElement('style');
    style.id = 'lpAiVerifierStyles';
    style.textContent = [
      '.lp-v-report{margin-top:12px;display:flex;flex-direction:column;gap:10px;}',
      '.lp-v-tier-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;}',
      '.lp-v-tier-tag{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font-size:11.5px;font-weight:700;background:rgba(16,185,129,0.14);color:#10b981;border:1px solid rgba(16,185,129,0.28);}',
      '.lp-v-model-tag{font-size:11px;font-family:ui-monospace,monospace;color:var(--muted,var(--lg-ink-muted,#94a3b8));}',
      '.lp-v-fallback-note{display:flex;align-items:center;gap:7px;padding:8px 10px;border-radius:10px;font-size:12px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.28);color:#d97706;}',
      'html.dark .lp-v-fallback-note{color:#fbbf24;}',
      '.lp-v-strip{padding:11px 13px;border-radius:12px;border:1px solid rgba(16,185,129,0.28);background:rgba(16,185,129,0.06);display:flex;flex-direction:column;gap:8px;}',
      '.lp-v-strip.lp-v-tone-warn{border-color:rgba(245,158,11,0.38);background:rgba(245,158,11,0.08);}',
      '.lp-v-strip.lp-v-tone-danger{border-color:rgba(239,68,68,0.4);background:rgba(239,68,68,0.08);}',
      '.lp-v-strip-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;}',
      '.lp-v-strip-title{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:800;color:var(--text,var(--lg-ink,#e2e8f0));}',
      '.lp-v-pill{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:700;}',
      '.lp-v-pill-ok{background:rgba(16,185,129,0.16);color:#059669;}',
      'html.dark .lp-v-pill-ok{color:#34d399;}',
      '.lp-v-pill-warn{background:rgba(245,158,11,0.18);color:#b45309;}',
      'html.dark .lp-v-pill-warn{color:#fbbf24;}',
      '.lp-v-pill-danger{background:rgba(239,68,68,0.18);color:#dc2626;}',
      'html.dark .lp-v-pill-danger{color:#f87171;}',
      '.lp-v-metrics-row{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:12px;color:var(--muted,var(--lg-ink-muted,#64748b));}',
      '.lp-v-metrics-row b{color:var(--text,var(--lg-ink,#0f172a));}',
      '.lp-v-sanity-box{padding:7px 10px;border-radius:9px;font-size:12px;line-height:1.45;}',
      '.lp-v-sanity-ok{display:flex;align-items:center;gap:6px;background:rgba(16,185,129,0.1);color:#047857;}',
      'html.dark .lp-v-sanity-ok{color:#6ee7b7;}',
      '.lp-v-sanity-capped{background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.32);color:#92400e;}',
      'html.dark .lp-v-sanity-capped{color:#fde68a;}',
      '.lp-v-sanity-title{display:flex;align-items:center;gap:6px;font-weight:700;margin-bottom:4px;}',
      '.lp-v-sanity-capped ul{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:2px;}',
      '.lp-v-summary{font-size:13px;line-height:1.55;color:var(--text,var(--lg-ink,#1e293b));padding:9px 12px;border-radius:10px;background:var(--bg-soft,var(--lg-wash,rgba(148,163,184,0.08)));border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.2)));}',
      '.lp-v-crit-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;}',
      '.lp-v-crit-box{padding:9px 11px;border-radius:10px;background:var(--bg-soft,var(--lg-wash,rgba(148,163,184,0.07)));border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.18)));font-size:12px;line-height:1.45;}',
      '.lp-v-crit-box b{display:block;margin-bottom:3px;color:var(--primary,#10b981);}',
      '.lp-v-crit-box p{margin:0;color:var(--text,var(--lg-ink,#334155));}',
      '.lp-v-lists-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;}',
      '.lp-v-list-card{padding:11px 12px;border-radius:11px;background:var(--bg-soft,var(--lg-wash,rgba(148,163,184,0.06)));border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.2)));}',
      '.lp-v-list-card h5{margin:0 0 8px;font-size:12.5px;font-weight:800;color:var(--text,var(--lg-ink,#1e293b));}',
      '.lp-v-items{display:flex;flex-direction:column;gap:7px;}',
      '.lp-v-item{padding:8px 10px;border-radius:9px;background:var(--card,rgba(255,255,255,0.04));border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.16)));}',
      '.lp-v-item.is-flagged{border-color:rgba(239,68,68,0.45);background:rgba(239,68,68,0.07);}',
      '.lp-v-item-top{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;flex-wrap:wrap;}',
      '.lp-v-diff{font-size:12.5px;line-height:1.4;}',
      '.lp-v-orig{color:#e11d48;text-decoration:line-through;text-decoration-color:rgba(225,29,72,0.45);}',
      'html.dark .lp-v-orig{color:#fda4af;}',
      '.lp-v-arrow{margin:0 5px;color:var(--muted,#94a3b8);}',
      '.lp-v-fix{color:#059669;}',
      'html.dark .lp-v-fix{color:#34d399;}',
      '.lp-v-note{margin-top:4px;font-size:11.5px;color:var(--muted,var(--lg-ink-muted,#64748b));line-height:1.4;}',
      '.lp-v-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:700;white-space:nowrap;}',
      '.lp-v-ok{background:rgba(16,185,129,0.14);color:#059669;border:1px solid rgba(16,185,129,0.28);}',
      'html.dark .lp-v-ok{color:#34d399;}',
      '.lp-v-warn{background:rgba(239,68,68,0.16);color:#dc2626;border:1px solid rgba(239,68,68,0.34);}',
      'html.dark .lp-v-warn{color:#f87171;}',
      '.lp-v-advisory{background:rgba(59,130,246,0.14);color:#2563eb;border:1px solid rgba(59,130,246,0.26);}',
      'html.dark .lp-v-advisory{color:#60a5fa;}',
      '.lp-u-shell{margin-top:12px;display:flex;flex-direction:column;gap:10px;}',
      '.lp-u-hero{display:grid;grid-template-columns:165px minmax(0,1fr);gap:12px;padding:13px 15px;border-radius:14px;border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.24)));background:var(--bg-soft,var(--lg-wash,rgba(148,163,184,0.08)));}',
      '.lp-u-score-col{display:flex;flex-direction:column;justify-content:center;padding-right:12px;border-right:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.2)));}',
      '.lp-u-kicker{font-size:10.5px;font-weight:800;letter-spacing:0.45px;text-transform:uppercase;color:var(--muted,var(--lg-ink-muted,#64748b));}',
      '.lp-u-score{font-size:28px;font-weight:900;line-height:1.15;color:var(--primary,var(--lg-accent,#10b981));margin:3px 0;}',
      '.lp-u-level{font-size:12px;font-weight:700;color:var(--text,var(--lg-ink,#1e293b));}',
      '.lp-u-meta-col{display:flex;flex-direction:column;gap:8px;min-width:0;}',
      '.lp-u-badges{display:flex;flex-wrap:wrap;gap:6px;align-items:center;}',
      '.lp-u-tabs{display:flex;gap:6px;overflow-x:auto;flex-wrap:nowrap;padding-bottom:4px;scroll-snap-type:x proximity;}',
      '.lp-u-tab{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:7px 12px;border-radius:11px;border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.22)));background:var(--bg-soft,var(--lg-wash,rgba(148,163,184,0.06)));color:var(--text,var(--lg-ink,#1e293b));font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap;flex-shrink:0;scroll-snap-align:start;transition:border-color 0.15s ease,background 0.15s ease;}',
      '.lp-u-tab.active{border-color:var(--primary,var(--lg-accent,#10b981));background:rgba(16,185,129,0.13);}',
      '.lp-u-tab-sc{padding:2px 7px;border-radius:999px;font-size:11px;font-weight:800;background:rgba(148,163,184,0.18);}',
      '.lp-u-tab.active .lp-u-tab-sc{background:var(--primary,var(--lg-accent,#10b981));color:#ffffff;}',
      '.lp-u-panel{padding:13px 14px;border-radius:13px;border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.22)));background:var(--bg-soft,var(--lg-wash,rgba(148,163,184,0.06)));display:flex;flex-direction:column;gap:10px;}',
      '.lp-u-panel-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;}',
      '.lp-u-panel-head h4{margin:0;font-size:14.5px;font-weight:800;color:var(--text,var(--lg-ink,#1e293b));}',
      '.lp-u-tip{padding:9px 11px;border-radius:10px;border-left:3px solid var(--primary,var(--lg-accent,#10b981));background:rgba(16,185,129,0.08);font-size:12.5px;line-height:1.5;color:var(--text,var(--lg-ink,#1e293b));}',
      '.lp-u-vocab-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;}',
      '.lp-u-vocab-card{padding:9px 11px;border-radius:10px;border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.2)));background:var(--card,rgba(255,255,255,0.04));display:flex;flex-direction:column;gap:4px;font-size:12px;}',
      '.lp-u-btn{display:inline-flex;align-items:center;gap:5px;min-height:36px;padding:5px 10px;border-radius:9px;border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.26)));background:var(--card,rgba(255,255,255,0.06));color:var(--text,var(--lg-ink,#1e293b));font-size:12px;font-weight:700;cursor:pointer;text-decoration:none;}',
      '.lp-u-btn.is-active,.lp-u-btn.is-saved{border-color:var(--primary,var(--lg-accent,#10b981));background:rgba(16,185,129,0.15);color:#059669;}',
      'html.dark .lp-u-btn.is-active,html.dark .lp-u-btn.is-saved{color:#34d399;}',
      '.lp-u-sample-box{padding:11px 13px;border-radius:11px;border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.22)));background:var(--card,rgba(255,255,255,0.04));font-size:13.5px;line-height:1.7;white-space:pre-line;overflow-wrap:anywhere;}',
      '.lp-u-compare{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}',
      '.lp-u-compare-col{padding:10px 12px;border-radius:10px;border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.2)));background:var(--card,rgba(255,255,255,0.04));font-size:12.8px;line-height:1.65;white-space:pre-line;overflow-wrap:anywhere;}',
      '.lp-u-compare-col.is-up{border-color:rgba(16,185,129,0.38);background:rgba(16,185,129,0.07);}',
      '@media (max-width:768px){.lp-u-hero{grid-template-columns:minmax(0,1fr);}.lp-u-score-col{border-right:none;border-bottom:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.2)));padding-right:0;padding-bottom:8px;}.lp-u-compare{grid-template-columns:minmax(0,1fr);}.lp-u-btn{min-height:44px;}}'
    ].join('');
    document.head.appendChild(style);
  }

  // =========================================================================
  // TOEIC Speaking & Writing + HSK Writing (5-6) + HSKK Unified AI Graders
  // =========================================================================
  function countHanziChars(text) {
    var m = String(text || '').match(/[\u4e00-\u9fff\u3400-\u4dbf]/g);
    return m ? m.length : 0;
  }

  function countEnWords(text) {
    var m = String(text || '').trim().match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g);
    return m ? m.length : 0;
  }

  function clampNum(v, minV, maxV) {
    var n = Number(v);
    if (!isFinite(n)) return minV;
    return Math.max(minV, Math.min(maxV, n));
  }

  function roundEtsScore200(pctOrVal, isAlready200) {
    var raw = isAlready200 ? Number(pctOrVal) : (Number(pctOrVal) * 2);
    if (!isFinite(raw)) return 20;
    var rounded = Math.round(raw / 10) * 10;
    return Math.max(20, Math.min(200, rounded));
  }

  function toeicProficiencyLabel(score200, skill) {
    var s = Number(score200) || 0;
    if (skill === 'speaking') {
      if (s >= 190) return 'Level 8 · Rất xuất sắc';
      if (s >= 160) return 'Level 7 · Lưu loát, chuyên nghiệp';
      if (s >= 130) return 'Level 6 · Giao tiếp tốt nơi công sở';
      if (s >= 110) return 'Level 5 · Cơ bản, đôi lúc ngắt quãng';
      return 'Level 1–4 · Cần củng cố phản xạ';
    }
    if (s >= 190) return 'Level 9 · Viết học thuật/công sở xuất sắc';
    if (s >= 170) return 'Level 8 · Rõ ràng, chuẩn xác';
    if (s >= 140) return 'Level 7 · Mạch lạc, đạt chuẩn văn phòng';
    if (s >= 110) return 'Level 6 · Đủ ý nhưng còn lỗi diễn đạt';
    return 'Level 1–5 · Cần rèn câu & cấu trúc';
  }

  function hskScoreLabel(score100) {
    var s = Number(score100) || 0;
    if (s >= 90) return 'Xuất sắc (优)';
    if (s >= 75) return 'Khá giỏi (良)';
    if (s >= 60) return 'Đạt chuẩn HSK (合格)';
    return 'Cần luyện thêm (待提高)';
  }

  function verifyUnifiedExamOutput(rawText, sourceText, cfgSpec) {
    var parsed = typeof rawText === 'string' ? parseJsonLenient(rawText) : rawText;
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Invalid JSON response');
    }
    var src = String(sourceText || '');
    var verifiedCount = 0;
    var unverifiedCount = 0;
    var advisoryCount = 0;

    function verifyList(list, keys, maxLen) {
      if (!Array.isArray(list)) return [];
      return list.slice(0, maxLen).map(function (it) {
        if (!it || typeof it !== 'object') return null;
        var quote = '';
        for (var i = 0; i < keys.length; i++) {
          if (it[keys[i]] && String(it[keys[i]]).trim()) {
            quote = String(it[keys[i]]).trim();
            break;
          }
        }
        var chk = locateQuoteInSource(quote, src);
        if (chk.isAdvisory) advisoryCount++;
        else if (chk.verified) verifiedCount++;
        else unverifiedCount++;
        return Object.assign({}, it, {
          evidenceQuote: quote,
          fix: String(it.fix || it.corrected || it.upgrade || '').trim(),
          reasonVi: String(it.reasonVi || it.noteVi || '').trim(),
          howToFixVi: String(it.howToFixVi || '').trim(),
          verified: chk.verified,
          isAdvisory: chk.isAdvisory,
          matchType: chk.matchType,
          similarity: chk.similarity,
          matchedSpan: chk.matchedSpan,
          start: chk.start,
          end: chk.end
        });
      }).filter(Boolean);
    }

    var rawCritScores = (parsed.criteriaScores && typeof parsed.criteriaScores === 'object') ? parsed.criteriaScores : (parsed.scores || {});
    var rawCritFb = (parsed.criteriaFeedback && typeof parsed.criteriaFeedback === 'object') ? parsed.criteriaFeedback : {};
    var rawCritTips = (parsed.nextBandTips && typeof parsed.nextBandTips === 'object') ? parsed.nextBandTips : {};
    var rawCritIssues = (parsed.criteriaIssues && typeof parsed.criteriaIssues === 'object') ? parsed.criteriaIssues : {};

    var criteria = cfgSpec.criteriaDefs.map(function (def) {
      var rawSc = rawCritScores[def.key] != null ? Number(rawCritScores[def.key]) : def.fallbackScore;
      var sc = Math.round(clampNum(rawSc, 0, def.max) * 10) / 10;
      var iss = verifyList(rawCritIssues[def.key] || [], ['evidenceQuote', 'original', 'quote', 'from'], 5);
      return {
        key: def.key,
        label: def.label,
        score: sc,
        max: def.max,
        feedbackVi: String(rawCritFb[def.key] || def.fallbackFb || '').trim(),
        nextTipVi: String(rawCritTips[def.key] || def.fallbackTip || '').trim(),
        issues: iss
      };
    });

    var sentenceUpgrades = verifyList(parsed.sentenceUpgrades || [], ['evidenceQuote', 'original', 'from'], 5).map(function (su) {
      return {
        evidenceQuote: su.evidenceQuote,
        upgradedSentence: String(su.upgradedSentence || su.upgraded || su.fix || '').trim(),
        techniqueVi: String(su.techniqueVi || su.noteVi || '').trim(),
        verified: su.verified,
        isAdvisory: su.isAdvisory,
        matchType: su.matchType,
        similarity: su.similarity,
        matchedSpan: su.matchedSpan,
        start: su.start,
        end: su.end
      };
    });

    var filteredDuplicateVocabCount = 0;
    var vocabTable = Array.isArray(parsed.vocabTable)
      ? parsed.vocabTable.slice(0, 10).map(function (v) {
        if (!v || typeof v !== 'object') return null;
        var word = String(v.word || v.term || '').trim();
        if (!word) return null;
        var alreadyUsed = /[\u4e00-\u9fff]/.test(word)
          ? (src.indexOf(word) !== -1)
          : isPhraseAlreadyInEssay(word, src);
        if (alreadyUsed) {
          filteredDuplicateVocabCount++;
          return null;
        }
        return {
          word: word,
          pinyin: String(v.pinyin || v.py || '').trim(),
          pos: String(v.pos || '').trim(),
          band: String(v.band || v.level || cfgSpec.targetBandLabel || '').trim(),
          meaningVi: String(v.meaningVi || v.meaning || '').trim(),
          replaceFrom: String(v.replaceFrom || v.from || '').trim(),
          exampleEn: String(v.exampleEn || v.exampleZh || v.example || '').trim()
        };
      }).filter(Boolean).slice(0, 8)
      : [];

    var totalChecked = verifiedCount + unverifiedCount;
    var groundingRatePct = totalChecked > 0 ? Math.round((verifiedCount / totalChecked) * 100) : 100;
    var status = unverifiedCount === 0 ? 'verified' : (groundingRatePct >= 60 ? 'partial_warning' : 'flagged');

    var scoreNumeric = cfgSpec.computeFinalScore(parsed, criteria);
    var sanityAdjustments = [];
    if (typeof cfgSpec.applySanity === 'function') {
      scoreNumeric = cfgSpec.applySanity(scoreNumeric, criteria, sanityAdjustments);
    }

    return {
      schemaVersion: 2,
      exam: cfgSpec.exam,
      skill: cfgSpec.skill,
      notRated: false,
      sourceText: src,
      scoreNumeric: scoreNumeric,
      maxScore: cfgSpec.maxScore,
      scoreDisplay: String(scoreNumeric) + '/' + String(cfgSpec.maxScore),
      levelLabel: cfgSpec.labelForScore(scoreNumeric),
      summaryVi: cleanSummaryVi(parsed.summaryVi || cfgSpec.defaultSummaryVi),
      criteria: criteria,
      sentenceUpgrades: sentenceUpgrades,
      vocabTable: vocabTable,
      upgradedSample: String(parsed.upgradedSample || parsed.improvedSample || parsed.upgradedEssay || '').trim(),
      upgradedSamplePy: String(parsed.upgradedSamplePy || parsed.pinyin || '').trim(),
      upgradedSampleVi: String(parsed.upgradedSampleVi || parsed.translationVi || '').trim(),
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 4) : [],
      improvements: Array.isArray(parsed.improvements) ? parsed.improvements.slice(0, 4) : [],
      verification: {
        totalChecked: totalChecked,
        verifiedCount: verifiedCount,
        unverifiedCount: unverifiedCount,
        advisoryCount: advisoryCount,
        groundingRatePct: groundingRatePct,
        status: status,
        sanityAdjustments: sanityAdjustments,
        sanityPassed: sanityAdjustments.length === 0,
        filteredDuplicateVocabCount: filteredDuplicateVocabCount
      },
      source: cfgSpec.source || 'llm_verified',
      tierLabel: cfgSpec.tierLabel || 'AI Examiner + Kiểm chứng trích dẫn',
      model: cfgSpec.model || DEFAULT_GEMINI_MODEL,
      quota: cfgSpec.quota || null,
      fallbackReason: '',
      gradedAt: Date.now()
    };
  }

  function buildToeicSwCombinedText(payload) {
    var p = payload || {};
    if (Array.isArray(p.items) && p.items.length) {
      return p.items.map(function (it, idx) {
        var txt = String(it.userText || it.transcript || '').trim();
        if (!txt) return '';
        var tag = it.code || ('Q' + (idx + 1));
        return '[' + tag + '] ' + txt;
      }).filter(Boolean).join('\n\n');
    }
    return String(p.userText || p.essayText || '').trim();
  }

  function buildDeterministicToeicSwReport(payload) {
    var p = payload || {};
    var skill = p.skill === 'speaking' ? 'speaking' : 'writing';
    var combined = buildToeicSwCombinedText(p);
    var wc = countEnWords(combined);
    if (wc === 0) {
      return {
        schemaVersion: 2,
        exam: 'toeic_sw',
        skill: skill,
        notRated: true,
        sourceText: '',
        scoreNumeric: 0,
        maxScore: 200,
        scoreDisplay: '--/200',
        levelLabel: 'Chưa có bài làm',
        summaryVi: skill === 'speaking'
          ? 'Chưa có transcript/bài nói TOEIC Speaking để chấm điểm.'
          : 'Chưa có nội dung TOEIC Writing để chấm điểm.',
        criteria: [],
        sentenceUpgrades: [],
        vocabTable: [],
        upgradedSample: '',
        strengths: [],
        improvements: ['Nhập hoặc ghi âm câu trả lời trước khi chấm điểm.'],
        verification: { totalChecked: 0, verifiedCount: 0, unverifiedCount: 0, advisoryCount: 0, groundingRatePct: 100, status: 'verified', sanityAdjustments: [], sanityPassed: true },
        source: 'deterministic',
        tierLabel: 'Tầng 1 · Định lượng ETS 0ms (Zero-PII)',
        model: 'lp-ets-deterministic-v1',
        fallbackReason: '',
        gradedAt: Date.now()
      };
    }
    var base200 = p.localScore200 ? roundEtsScore200(p.localScore200, true) : roundEtsScore200(Math.min(85, 30 + wc * 0.7), false);
    var sanityAdjustments = [];
    var isShortComplex = wc < 12 && p.taskType !== 'wr_q15' && p.taskType !== 'sp_q12';
    if (isShortComplex && base200 > 80) {
      sanityAdjustments.push({
        criterion: 'ETS 0–200',
        original: base200,
        adjusted: 80,
        reasonVi: 'Bài làm mới có ' + wc + ' từ (< 12 từ) — giới hạn trần điểm ETS tối đa 80/200.'
      });
      base200 = 80;
    }
    var critScale = Math.round(((base200 / 200) * 5) * 10) / 10;
    var defs = skill === 'speaking'
      ? [
          { key: 'task', label: 'Đáp ứng yêu cầu & Ý chính', score: critScale, max: 5, feedbackVi: 'Đánh giá mức độ trả lời đúng trọng tâm câu hỏi/tranh/bảng biểu ETS.', nextTipVi: 'Nêu trực tiếp ý chính trong 1–2 câu đầu, tránh vòng vo.', issues: [] },
          { key: 'fluency', label: 'Độ lưu loát & Mạch lạc', score: critScale, max: 5, feedbackVi: 'Ghi nhận ' + wc + ' từ trong phần trả lời.', nextTipVi: 'Giữ nhịp nói đều và thêm từ nối chuyển ý (In addition, Therefore).', issues: [] },
          { key: 'vocab', label: 'Từ vựng & Diễn đạt công sở', score: critScale, max: 5, feedbackVi: 'Cần từ khóa đúng ngữ cảnh doanh nghiệp TOEIC.', nextTipVi: 'Ưu tiên collocations công sở (schedule a meeting, address the issue).', issues: [] },
          { key: 'grammar', label: 'Ngữ pháp & Phát âm (transcript)', score: critScale, max: 5, feedbackVi: 'Kiểm tra thì động từ, giới từ và độ rõ ràng của câu.', nextTipVi: 'Dùng câu phức gọn và đọc rõ âm cuối (-s/-ed) khi thu âm.', issues: [] }
        ]
      : [
          { key: 'task', label: 'Hoàn thành nhiệm vụ & Từ khóa', score: critScale, max: 5, feedbackVi: 'Kiểm tra đủ nhiệm vụ đề bài và từ khóa yêu cầu.', nextTipVi: 'Đối chiếu từng gạch đầu dòng của đề email/luận để không sót ý.', issues: [] },
          { key: 'grammar', label: 'Ngữ pháp & Chính tả', score: critScale, max: 5, feedbackVi: 'Kiểm tra cấu trúc câu, dấu câu và chia động từ.', nextTipVi: 'Kiểm tra kỹ hòa hợp chủ-vị và viết hoa/dấu kết câu.', issues: [] },
          { key: 'vocab', label: 'Từ vựng & Văn phong công sở', score: critScale, max: 5, feedbackVi: 'Cần văn phong lịch sự, chuyên nghiệp chuẩn ETS.', nextTipVi: 'Thay từ thông tục bằng cụm trang trọng (assist, clarify, appreciate).', issues: [] },
          { key: 'org', label: 'Tổ chức ý & Liên kết đoạn', score: critScale, max: 5, feedbackVi: 'Phân đoạn rõ Mở – Thân – Kết giúp dễ theo dõi.', nextTipVi: 'Mỗi đoạn triển khai 1 ý chính kèm 1 ví dụ công sở cụ thể.', issues: [] }
        ];
    return {
      schemaVersion: 2,
      exam: 'toeic_sw',
      skill: skill,
      notRated: false,
      sourceText: combined,
      scoreNumeric: base200,
      maxScore: 200,
      scoreDisplay: base200 + '/200',
      levelLabel: toeicProficiencyLabel(base200, skill),
      summaryVi: p.localSummary || ('Ước lượng định lượng TOEIC ' + (skill === 'speaking' ? 'Speaking' : 'Writing') + ': ' + base200 + '/200 (' + wc + ' từ).'),
      criteria: defs,
      sentenceUpgrades: [],
      vocabTable: [],
      upgradedSample: '',
      strengths: ['Đã hoàn thành ' + wc + ' từ nội dung tiếng Anh.'],
      improvements: ['Bấm Chấm sâu AI hoặc dùng Copy Prompt để nhận sửa lỗi trích dẫn chi tiết theo từng câu.'],
      verification: { totalChecked: 0, verifiedCount: 0, unverifiedCount: 0, advisoryCount: 0, groundingRatePct: 100, status: 'verified', sanityAdjustments: sanityAdjustments, sanityPassed: sanityAdjustments.length === 0 },
      source: 'deterministic',
      tierLabel: 'Tầng 1 · Định lượng ETS 0ms (Zero-PII)',
      model: 'lp-ets-deterministic-v1',
      fallbackReason: '',
      gradedAt: Date.now()
    };
  }

  function buildToeicSwCopyPrompt(payload) {
    var p = payload || {};
    var skill = p.skill === 'speaking' ? 'TOEIC Speaking' : 'TOEIC Writing';
    var combined = buildToeicSwCombinedText(p);
    var itemsBlock = Array.isArray(p.items) && p.items.length
      ? p.items.map(function (it, i) {
          return '--- Mục ' + (it.code || ('#' + (i + 1))) + ' ---\nĐề: ' + (it.prompt || '') + '\nBài làm: ' + (it.userText || it.transcript || '(Chưa làm)');
        }).join('\n\n')
      : ('Đề: ' + (p.prompt || p.title || '') + '\nBài làm:\n' + (combined || '(Chưa làm)'));
    return [
      'Hãy đóng vai Giám khảo ETS chính thức chấm bài ' + skill + ' theo thang điểm 0–200 (bội số 10).',
      'Bộ đề: ' + (p.title || skill),
      '',
      itemsBlock,
      '',
      '=== YÊU CẦU CHẤM ĐIỂM ===',
      '1. Điểm tổng quy đổi 0–200 (bội số 10) + mức Proficiency Level ETS.',
      '2. Điểm 4 tiêu chí (thang 0–5): Hoàn thành yêu cầu, Ngữ pháp & Chính tả, Từ vựng công sở, Tổ chức ý / Độ lưu loát.',
      "3. Trích dẫn NGUYÊN VĂN cụm cần sửa theo mẫu 'trích dẫn gốc' -> 'bản sửa' + giải thích ngắn bằng tiếng Việt.",
      '4. Đề xuất 4–6 collocations công sở (kèm nghĩa Việt) và 1 bài sửa mẫu hoàn chỉnh đạt mức 180–200/200.'
    ].join('\n');
  }

  async function evaluateToeicSwHybrid(payload, opts) {
    var p = payload || {};
    var o = opts || {};
    var skill = p.skill === 'speaking' ? 'speaking' : 'writing';
    var localRep = buildDeterministicToeicSwReport(p);
    if (o.mode === 'local' || localRep.notRated) return localRep;

    var cfg = getConfig();
    var apiKey = String(o.apiKey !== undefined ? o.apiKey : (cfg.apiKey || '')).trim();
    var proxyUrl = String(o.proxyUrl !== undefined ? o.proxyUrl : (cfg.proxyUrl || '')).trim();
    var judgePasskey = String(o.judgePasskey !== undefined ? o.judgePasskey : (cfg.judgePasskey || '')).trim();
    var model = o.model || cfg.model;
    if (!apiKey && !canUseProxy(proxyUrl, judgePasskey)) {
      return Object.assign({}, localRep, {
        fallbackReason: 'Chưa cấu hình API Key cá nhân (BYOK) hoặc Passkey. Đang hiển thị kết quả chấm định lượng 0ms (Zero-PII).'
      });
    }

    var critKeys = skill === 'speaking' ? ['task', 'fluency', 'vocab', 'grammar'] : ['task', 'grammar', 'vocab', 'org'];
    var sysPrompt = [
      'You are an Official ETS Certified ' + (skill === 'speaking' ? 'TOEIC Speaking' : 'TOEIC Writing') + ' Rater.',
      'Score on ETS 0-200 scale (integer multiple of 10, 20 to 200) and score the 4 criteria (' + critKeys.join(', ') + ') on 0.0-5.0 scale.',
      'ANTI-HALLUCINATION: Every evidenceQuote in criteriaIssues and sentenceUpgrades MUST be copied VERBATIM from the candidate response text.',
      'Do NOT include words already used in the candidate response inside vocabTable.',
      'Respond ONLY in valid JSON with exact keys:',
      '{"score200":150,"criteriaScores":{"' + critKeys[0] + '":4.0,"' + critKeys[1] + '":3.5,"' + critKeys[2] + '":4.0,"' + critKeys[3] + '":3.5},"summaryVi":"2 concise Vietnamese sentences","criteriaFeedback":{"' + critKeys[0] + '":"Vietnamese","' + critKeys[1] + '":"Vietnamese","' + critKeys[2] + '":"Vietnamese","' + critKeys[3] + '":"Vietnamese"},"nextBandTips":{"' + critKeys[0] + '":"1 Vietnamese tip","' + critKeys[1] + '":"...","' + critKeys[2] + '":"...","' + critKeys[3] + '":"..."},"criteriaIssues":{"' + critKeys[0] + '":[{"evidenceQuote":"exact phrase","fix":"better phrase","reasonVi":"Vietnamese","howToFixVi":"Vietnamese"}],"' + critKeys[1] + '":[],"' + critKeys[2] + '":[],"' + critKeys[3] + '":[]},"sentenceUpgrades":[{"evidenceQuote":"exact sentence","upgradedSentence":"Band 180-200 version","techniqueVi":"Vietnamese"}],"vocabTable":[{"word":"office collocation","pos":"(phrase)","band":"180+","meaningVi":"Vietnamese","replaceFrom":"simpler word","exampleEn":"concise business sentence"}],"upgradedSample":"Complete Band 180-200 sample response","strengths":["Vietnamese"],"improvements":["Vietnamese"]}'
    ].join(' ');

    var userPrompt = JSON.stringify({
      exam: 'TOEIC_' + skill.toUpperCase(),
      title: String(p.title || '').slice(0, 240),
      taskType: p.taskType || '',
      items: Array.isArray(p.items)
        ? p.items.slice(0, 12).map(function (it) {
            return {
              code: it.code || '',
              prompt: String(it.prompt || '').slice(0, 500),
              keywords: Array.isArray(it.keywords) ? it.keywords.slice(0, 6) : [],
              candidateResponse: String(it.userText || it.transcript || '').slice(0, 1800)
            };
          })
        : [{ prompt: String(p.prompt || '').slice(0, 800), candidateResponse: localRep.sourceText.slice(0, 4500) }]
    });

    try {
      var net = await callLlmJson({
        action: 'exam_grade',
        apiKey: apiKey,
        proxyUrl: proxyUrl,
        judgePasskey: judgePasskey,
        model: model,
        systemPrompt: sysPrompt,
        userPrompt: userPrompt,
        temperature: 0.25,
        maxOutputTokens: 3000,
        timeoutMs: 42000
      });
      var wc = countEnWords(localRep.sourceText);
      var defs = localRep.criteria.map(function (c) {
        return { key: c.key, label: c.label, max: 5, fallbackScore: c.score, fallbackFb: c.feedbackVi, fallbackTip: c.nextTipVi };
      });
      return verifyUnifiedExamOutput(net.rawText, localRep.sourceText, {
        exam: 'toeic_sw',
        skill: skill,
        maxScore: 200,
        targetBandLabel: '180+',
        defaultSummaryVi: localRep.summaryVi,
        criteriaDefs: defs,
        computeFinalScore: function (parsed, criteria) {
          if (parsed.score200 != null && isFinite(Number(parsed.score200))) {
            return roundEtsScore200(parsed.score200, true);
          }
          var avg5 = criteria.reduce(function (a, c) { return a + c.score; }, 0) / Math.max(1, criteria.length);
          return roundEtsScore200((avg5 / 5) * 100, false);
        },
        applySanity: function (score200, _criteria, adjs) {
          if (wc < 12 && p.taskType !== 'wr_q15' && p.taskType !== 'sp_q12' && score200 > 80) {
            adjs.push({
              criterion: 'ETS 0–200',
              original: score200,
              adjusted: 80,
              reasonVi: 'Bài làm quá ngắn (' + wc + ' từ < 12 từ) → áp trần ETS tối đa 80/200.'
            });
            return 80;
          }
          return score200;
        },
        labelForScore: function (sc) { return toeicProficiencyLabel(sc, skill); },
        source: net.tier,
        tierLabel: net.tierLabel,
        model: net.model,
        quota: net.quota
      });
    } catch (err) {
      return Object.assign({}, localRep, {
        source: 'deterministic_fallback',
        tierLabel: 'Tầng 1 · Dự phòng Định lượng 0ms',
        fallbackReason: formatFriendlyErrorVi(err)
      });
    }
  }

  function buildDeterministicHskWritingReport(payload) {
    var p = payload || {};
    var essay = String(p.essayText || '').trim();
    var hanziCount = countHanziChars(essay);
    var target = Number(p.targetChars) || (Number(p.level) === 6 ? 400 : 80);
    if (hanziCount < 5) {
      return {
        schemaVersion: 2,
        exam: 'hsk_writing',
        skill: 'writing',
        notRated: true,
        sourceText: essay,
        scoreNumeric: 0,
        maxScore: 100,
        scoreDisplay: '--/100',
        levelLabel: 'Chưa đủ dữ liệu',
        summaryVi: 'Bài viết mới có ' + hanziCount + ' chữ Hán — hãy viết ít nhất 5 chữ Hán để chấm điểm.',
        criteria: [],
        sentenceUpgrades: [],
        vocabTable: [],
        upgradedSample: '',
        upgradedSamplePy: '',
        upgradedSampleVi: '',
        strengths: [],
        improvements: ['Viết khoảng ~' + target + ' chữ Hán đúng trọng tâm đề HSK ' + (p.level || 5) + '.'],
        verification: { totalChecked: 0, verifiedCount: 0, unverifiedCount: 0, advisoryCount: 0, groundingRatePct: 100, status: 'verified', sanityAdjustments: [], sanityPassed: true },
        source: 'deterministic',
        tierLabel: 'Tầng 1 · Định lượng HSK 0ms (Zero-PII)',
        model: 'lp-hsk-deterministic-v1',
        fallbackReason: '',
        gradedAt: Date.now()
      };
    }

    var kws = Array.isArray(p.keywords) ? p.keywords : [];
    var kwHits = kws.filter(function (k) {
      var zh = typeof k === 'string' ? k : (k && k.zh);
      return zh && essay.indexOf(zh) !== -1;
    }).length;
    var lenRatio = Math.min(1.05, hanziCount / Math.max(20, target));
    var hasCjkPunc = /[，。！？、；：]/.test(essay);
    var paras = essay.split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean).length;

    var cContent = Math.round(clampNum(10 + lenRatio * 11 + (paras >= 2 ? 2 : 0), 5, 23));
    var cVocab = Math.round(clampNum(11 + (kws.length ? (kwHits / kws.length) * 11 : lenRatio * 10), 5, 23));
    var cGrammar = Math.round(clampNum(12 + lenRatio * 9 + (hasCjkPunc ? 2 : 0), 5, 23));
    var cHanzi = Math.round(clampNum(11 + (hasCjkPunc ? 4 : 0) + Math.min(7, lenRatio * 7), 5, 23));
    var total = cContent + cVocab + cGrammar + cHanzi;
    var sanityAdjustments = [];
    if (hanziCount < 15 && total > 30) {
      sanityAdjustments.push({ criterion: 'HSK 0–100', original: total, adjusted: 30, reasonVi: 'Bài mới có ' + hanziCount + ' chữ Hán (< 15 chữ) → áp trần tối đa 30/100.' });
      total = 30;
    } else if (hanziCount < Math.round(target * 0.35) && total > 55) {
      sanityAdjustments.push({ criterion: 'HSK 0–100', original: total, adjusted: 55, reasonVi: 'Số chữ Hán (' + hanziCount + '/' + target + ') dưới 35% yêu cầu → áp trần tối đa 55/100.' });
      total = 55;
    }

    return {
      schemaVersion: 2,
      exam: 'hsk_writing',
      skill: 'writing',
      notRated: false,
      sourceText: essay,
      scoreNumeric: total,
      maxScore: 100,
      scoreDisplay: total + '/100',
      levelLabel: hskScoreLabel(total),
      summaryVi: 'Ước lượng định lượng HSK ' + (p.level || 5) + ': ' + total + '/100 (' + hanziCount + '/' + target + ' chữ Hán' + (kws.length ? ', dùng ' + kwHits + '/' + kws.length + ' từ khóa' : '') + ').',
      criteria: [
        { key: 'content', label: 'Nội dung & Đáp ứng đề', score: cContent, max: 25, feedbackVi: 'Dung lượng ' + hanziCount + '/' + target + ' chữ Hán, ' + paras + ' đoạn.', nextTipVi: Number(p.level) === 6 ? 'Tóm tắt đủ mở đầu – diễn biến – kết quả từ bài gốc, không thêm bình luận cá nhân.' : 'Triển khai đủ nguyên nhân, chi tiết minh họa và kết đoạn gọn.', issues: [] },
        { key: 'vocab', label: 'Từ vựng & Từ khóa HSK', score: cVocab, max: 25, feedbackVi: kws.length ? ('Đã lồng ghép ' + kwHits + '/' + kws.length + ' từ khóa gợi ý.') : 'Đo lường độ phủ từ vựng theo ngữ cảnh.', nextTipVi: 'Kết hợp thêm kết cấu liên từ HSK 5–6 (不仅…而且…, 尽管…但是…).', issues: [] },
        { key: 'grammar', label: 'Ngữ pháp & Bệnh cú (病句)', score: cGrammar, max: 25, feedbackVi: 'Kiểm tra trật tự câu chữ 把/被, bổ ngữ kết quả và định ngữ.', nextTipVi: 'Bấm Chấm sâu AI để phát hiện và sửa chi tiết các lỗi bệnh cú (病句).', issues: [] },
        { key: 'hanzi', label: 'Chữ Hán, Dấu câu & Bố cục', score: cHanzi, max: 25, feedbackVi: hasCjkPunc ? 'Có sử dụng dấu câu tiếng Trung chuẩn.' : 'Nên dùng dấu câu tiếng Trung đầy đủ (，。！？).', nextTipVi: 'Tách đoạn rõ ràng và tránh lặp một liên từ đầu câu nhiều lần.', issues: [] }
      ],
      sentenceUpgrades: [],
      vocabTable: [],
      upgradedSample: '',
      upgradedSamplePy: '',
      upgradedSampleVi: '',
      strengths: ['Đã viết ' + hanziCount + ' chữ Hán (' + paras + ' đoạn).'],
      improvements: ['Dùng Chấm sâu AI hoặc Copy Prompt để AI rà lỗi bệnh cú (病句) và viết lại mẫu kèm Pinyin.'],
      verification: { totalChecked: 0, verifiedCount: 0, unverifiedCount: 0, advisoryCount: 0, groundingRatePct: 100, status: 'verified', sanityAdjustments: sanityAdjustments, sanityPassed: sanityAdjustments.length === 0 },
      source: 'deterministic',
      tierLabel: 'Tầng 1 · Định lượng HSK 0ms (Zero-PII)',
      model: 'lp-hsk-deterministic-v1',
      fallbackReason: '',
      gradedAt: Date.now()
    };
  }

  function buildHskWritingCopyPrompt(payload) {
    var p = payload || {};
    var level = Number(p.level) || 5;
    var kws = Array.isArray(p.keywords) ? p.keywords.map(function (k) { return typeof k === 'string' ? k : (k && k.zh); }).filter(Boolean) : [];
    return [
      'Hãy đóng vai Giám khảo HSK ' + level + ' chính thức, chấm bài viết tiếng Trung theo thang 0–100 (4 tiêu chí mỗi mục 25 điểm).',
      'Đề bài: ' + (p.title || ''),
      p.instruction ? ('Yêu cầu: ' + p.instruction) : '',
      kws.length ? ('Từ khóa bắt buộc: ' + kws.join('、')) : '',
      p.sceneDesc ? ('Mô tả tranh: ' + p.sceneDesc) : '',
      p.sourceText ? ('Bài văn gốc cần tóm tắt (HSK 6):\n' + p.sourceText) : '',
      '',
      '=== BÀI VIẾT CỦA TÔI ===',
      String(p.essayText || '').trim() || '(Chưa nhập bài làm)',
      '',
      '=== YÊU CẦU CHẤM CHI TIẾT ===',
      '1. Chấm 4 tiêu chí (mỗi tiêu chí /25): Nội dung & Đáp ứng đề, Từ vựng & Từ khóa, Ngữ pháp & Sửa bệnh cú (病句), Chữ Hán & Dấu câu.',
      "2. Trích dẫn NGUYÊN VĂN câu/cụm tiếng Trung mắc bệnh cú theo mẫu 'cụm gốc' -> 'câu sửa tự nhiên' + giải thích bằng tiếng Việt.",
      '3. Gợi ý 4–6 từ vựng/cấu trúc HSK ' + level + ' nâng cao (kèm Pinyin + nghĩa Việt) và 1 bài viết lại chuẩn HSK ' + level + ' kèm Pinyin + dịch tiếng Việt.'
    ].filter(Boolean).join('\n');
  }

  async function evaluateHskWritingHybrid(payload, opts) {
    var p = payload || {};
    var o = opts || {};
    var localRep = buildDeterministicHskWritingReport(p);
    if (o.mode === 'local' || localRep.notRated) return localRep;

    var cfg = getConfig();
    var apiKey = String(o.apiKey !== undefined ? o.apiKey : (cfg.apiKey || '')).trim();
    var proxyUrl = String(o.proxyUrl !== undefined ? o.proxyUrl : (cfg.proxyUrl || '')).trim();
    var judgePasskey = String(o.judgePasskey !== undefined ? o.judgePasskey : (cfg.judgePasskey || '')).trim();
    var model = o.model || cfg.model;
    if (!apiKey && !canUseProxy(proxyUrl, judgePasskey)) {
      return Object.assign({}, localRep, {
        fallbackReason: 'Chưa cấu hình API Key cá nhân (BYOK) hoặc Passkey. Đang hiển thị kết quả chấm định lượng 0ms (Zero-PII).'
      });
    }

    var level = Number(p.level) || 5;
    var target = Number(p.targetChars) || (level === 6 ? 400 : 80);
    var hanziCount = countHanziChars(p.essayText);
    var sysPrompt = [
      'You are an Official HSK ' + level + ' Writing Examiner grading on a 0-100 scale (4 criteria, 25 points each: content, vocab, grammar, hanzi).',
      level === 6 ? 'For HSK 6 summary (缩写), verify factual faithfulness to sourceText and penalize personal opinions or missed key plot points.' : 'For HSK 5 writing, check required keywords/picture accuracy and idiomatic phrasing.',
      'ANTI-HALLUCINATION: Every evidenceQuote in criteriaIssues and sentenceUpgrades MUST be copied VERBATIM in Chinese characters from studentEssay.',
      'Explain flaws clearly in Vietnamese, diagnose 病句 (grammar/collocation errors), and provide upgradedSample (Chinese), upgradedSamplePy (Pinyin with tone marks), and upgradedSampleVi (Vietnamese translation).',
      'Respond ONLY in valid JSON with exact keys:',
      '{"totalScore":78,"criteriaScores":{"content":20,"vocab":19,"grammar":19,"hanzi":20},"summaryVi":"2 concise Vietnamese sentences","criteriaFeedback":{"content":"Vietnamese","vocab":"Vietnamese","grammar":"Vietnamese","hanzi":"Vietnamese"},"nextBandTips":{"content":"1 Vietnamese tip","vocab":"...","grammar":"...","hanzi":"..."},"criteriaIssues":{"content":[{"evidenceQuote":"原文句子","fix":"修改后句子","reasonVi":"Vietnamese","howToFixVi":"Vietnamese"}],"vocab":[],"grammar":[],"hanzi":[]},"sentenceUpgrades":[{"evidenceQuote":"原文句子","upgradedSentence":"地道高分句","techniqueVi":"Vietnamese"}],"vocabTable":[{"word":"高级词汇","pinyin":"gāojí cíhuì","pos":"(n/v/adj)","band":"HSK ' + level + '","meaningVi":"Vietnamese","replaceFrom":"简单词","exampleEn":"中文例句"}],"upgradedSample":"Complete HSK ' + level + ' model essay in Chinese","upgradedSamplePy":"Full Pinyin with tone marks","upgradedSampleVi":"Full Vietnamese translation","strengths":["Vietnamese"],"improvements":["Vietnamese"]}'
    ].join(' ');

    var userPrompt = JSON.stringify({
      exam: 'HSK_' + level + '_WRITING',
      title: String(p.title || '').slice(0, 200),
      instruction: String(p.instruction || '').slice(0, 400),
      targetHanzi: target,
      actualHanzi: hanziCount,
      keywords: Array.isArray(p.keywords) ? p.keywords.slice(0, 8).map(function (k) { return typeof k === 'string' ? k : (k && k.zh); }).filter(Boolean) : [],
      sceneDesc: String(p.sceneDesc || '').slice(0, 600),
      sourceText: String(p.sourceText || '').slice(0, 2200),
      studentEssay: String(p.essayText || '').slice(0, 3500)
    });

    try {
      var net = await callLlmJson({
        action: 'exam_grade',
        apiKey: apiKey,
        proxyUrl: proxyUrl,
        judgePasskey: judgePasskey,
        model: model,
        systemPrompt: sysPrompt,
        userPrompt: userPrompt,
        temperature: 0.25,
        maxOutputTokens: 3200,
        timeoutMs: 42000
      });
      var defs = localRep.criteria.map(function (c) {
        return { key: c.key, label: c.label, max: 25, fallbackScore: c.score, fallbackFb: c.feedbackVi, fallbackTip: c.nextTipVi };
      });
      return verifyUnifiedExamOutput(net.rawText, localRep.sourceText, {
        exam: 'hsk_writing',
        skill: 'writing',
        maxScore: 100,
        targetBandLabel: 'HSK ' + level,
        defaultSummaryVi: localRep.summaryVi,
        criteriaDefs: defs,
        computeFinalScore: function (_parsed, criteria) {
          var sum = Math.round(criteria.reduce(function (a, c) { return a + c.score; }, 0));
          return Math.max(0, Math.min(100, sum));
        },
        applySanity: function (score, _criteria, adjs) {
          if (hanziCount < 15 && score > 30) {
            adjs.push({ criterion: 'HSK 0–100', original: score, adjusted: 30, reasonVi: 'Bài mới có ' + hanziCount + ' chữ Hán (< 15 chữ) → áp trần tối đa 30/100.' });
            return 30;
          }
          if (hanziCount < Math.round(target * 0.35) && score > 55) {
            adjs.push({ criterion: 'HSK 0–100', original: score, adjusted: 55, reasonVi: 'Số chữ Hán (' + hanziCount + '/' + target + ') dưới 35% chuẩn → áp trần tối đa 55/100.' });
            return 55;
          }
          return score;
        },
        labelForScore: hskScoreLabel,
        source: net.tier,
        tierLabel: net.tierLabel,
        model: net.model,
        quota: net.quota
      });
    } catch (err) {
      return Object.assign({}, localRep, {
        source: 'deterministic_fallback',
        tierLabel: 'Tầng 1 · Dự phòng Định lượng 0ms',
        fallbackReason: formatFriendlyErrorVi(err)
      });
    }
  }

  function buildDeterministicHskSpeakingReport(payload) {
    var p = payload || {};
    var transcript = String(p.transcriptZh || p.transcript || '').trim();
    var hanziCount = countHanziChars(transcript);
    if (hanziCount < 3) {
      return {
        schemaVersion: 2,
        exam: 'hsk_speaking',
        skill: 'speaking',
        notRated: true,
        sourceText: transcript,
        scoreNumeric: 0,
        maxScore: 100,
        scoreDisplay: '--/100',
        levelLabel: 'Chưa có transcript',
        summaryVi: 'Chưa có transcript tiếng Trung đủ dài để chấm HSKK — hãy thu âm (zh-CN) hoặc gõ trực tiếp bài nói của bạn.',
        criteria: [],
        sentenceUpgrades: [],
        vocabTable: [],
        upgradedSample: '',
        upgradedSamplePy: '',
        upgradedSampleVi: '',
        strengths: [],
        improvements: ['Thu âm hoặc gõ câu trả lời tiếng Trung vào ô transcript trước khi chấm điểm.'],
        verification: { totalChecked: 0, verifiedCount: 0, unverifiedCount: 0, advisoryCount: 0, groundingRatePct: 100, status: 'verified', sanityAdjustments: [], sanityPassed: true },
        source: 'deterministic',
        tierLabel: 'Tầng 1 · Định lượng HSKK 0ms (Zero-PII)',
        model: 'lp-hskk-deterministic-v1',
        fallbackReason: '',
        gradedAt: Date.now()
      };
    }

    var kws = Array.isArray(p.keyVocab) ? p.keyVocab : [];
    var kwHits = kws.filter(function (w) { return w && transcript.indexOf(String(w).trim()) !== -1; }).length;
    var targetMin = p.level === 'Cao cấp' ? 90 : (p.level === 'Trung cấp' ? 50 : 25);
    var lenRatio = Math.min(1.05, hanziCount / targetMin);
    var cContent = Math.round(clampNum(11 + lenRatio * 11, 6, 23));
    var cFluency = Math.round(clampNum(12 + lenRatio * 10, 6, 23));
    var cVocab = Math.round(clampNum(11 + (kws.length ? (kwHits / kws.length) * 11 : lenRatio * 10), 6, 23));
    var cGrammar = Math.round(clampNum(12 + lenRatio * 9, 6, 23));
    var total = cContent + cFluency + cVocab + cGrammar;
    var sanityAdjustments = [];
    if (hanziCount < 8 && total > 40) {
      sanityAdjustments.push({ criterion: 'HSKK 0–100', original: total, adjusted: 40, reasonVi: 'Transcript mới có ' + hanziCount + ' chữ Hán (< 8 chữ) → áp trần tối đa 40/100.' });
      total = 40;
    }

    return {
      schemaVersion: 2,
      exam: 'hsk_speaking',
      skill: 'speaking',
      notRated: false,
      sourceText: transcript,
      scoreNumeric: total,
      maxScore: 100,
      scoreDisplay: total + '/100',
      levelLabel: hskScoreLabel(total),
      summaryVi: 'Ước lượng HSKK ' + (p.level || '') + ' từ transcript: ' + total + '/100 (' + hanziCount + ' chữ Hán' + (kws.length ? ', dùng ' + kwHits + '/' + kws.length + ' từ gợi ý' : '') + '). Lưu ý: thanh điệu thực tế cần kiểm tra bằng tai nghe hoặc bài mẫu.',
      criteria: [
        { key: 'content', label: 'Nội dung & Độ đầy đủ ý', score: cContent, max: 25, feedbackVi: 'Ghi nhận ' + hanziCount + ' chữ Hán trả lời đúng chủ đề.', nextTipVi: 'Mở rộng thêm nguyên nhân, ví dụ hoặc cảm nghĩ cá nhân ở cuối câu trả lời.', issues: [] },
        { key: 'fluency', label: 'Độ trôi chảy & Mạch lạc', score: cFluency, max: 25, feedbackVi: 'Dựa trên độ liền mạch và liên kết câu trong transcript.', nextTipVi: 'Sử dụng liên từ khẩu ngữ tự nhiên (首先…其次…最后…, 其实…).', issues: [] },
        { key: 'vocab', label: 'Từ vựng khẩu ngữ HSKK', score: cVocab, max: 25, feedbackVi: kws.length ? ('Đã dùng ' + kwHits + '/' + kws.length + ' từ khóa gợi ý.') : 'Đánh giá độ phong phú từ vựng.', nextTipVi: 'Thay từ lặp đơn giản bằng cụm diễn đạt tự nhiên hơn.', issues: [] },
        { key: 'grammar', label: 'Ngữ pháp & Diễn đạt tự nhiên', score: cGrammar, max: 25, feedbackVi: 'Kiểm tra trật tự ngữ pháp khẩu ngữ (chưa đánh giá thanh điệu âm thanh từ văn bản thuần).', nextTipVi: 'Bấm Chấm sâu AI để rà lỗi khẩu ngữ và lấy câu nói mẫu kèm Pinyin.', issues: [] }
      ],
      sentenceUpgrades: [],
      vocabTable: [],
      upgradedSample: '',
      upgradedSamplePy: '',
      upgradedSampleVi: '',
      strengths: ['Đã ghi nhận ' + hanziCount + ' chữ Hán cho phần thi HSKK.'],
      improvements: ['Dùng Chấm sâu AI hoặc Copy Prompt để nhận sửa lỗi khẩu ngữ & mẫu câu kèm Pinyin.'],
      verification: { totalChecked: 0, verifiedCount: 0, unverifiedCount: 0, advisoryCount: 0, groundingRatePct: 100, status: 'verified', sanityAdjustments: sanityAdjustments, sanityPassed: sanityAdjustments.length === 0 },
      source: 'deterministic',
      tierLabel: 'Tầng 1 · Định lượng HSKK 0ms (Zero-PII)',
      model: 'lp-hskk-deterministic-v1',
      fallbackReason: '',
      gradedAt: Date.now()
    };
  }

  function buildHskSpeakingCopyPrompt(payload) {
    var p = payload || {};
    var kws = Array.isArray(p.keyVocab) ? p.keyVocab.filter(Boolean) : [];
    return [
      'Hãy đóng vai Giám khảo HSKK (' + (p.level || 'Trung cấp') + ') chấm phần thi khẩu ngữ tiếng Trung theo thang 0–100 (4 tiêu chí mỗi mục 25 điểm).',
      'Đề bài: ' + (p.title || ''),
      p.promptZh ? ('Câu hỏi tiếng Trung: ' + p.promptZh) : '',
      p.promptVi ? ('Nghĩa tiếng Việt: ' + p.promptVi) : '',
      p.listenPassageZh ? ('Đoạn văn gốc (听后复述): ' + p.listenPassageZh) : '',
      kws.length ? ('Từ khóa gợi ý: ' + kws.join('、')) : '',
      '',
      '=== TRANSCRIPT BÀI NÓI CỦA TÔI ===',
      String(p.transcriptZh || p.transcript || '').trim() || '(Chưa nhập transcript)',
      '',
      '=== YÊU CẦU CHẤM CHI TIẾT ===',
      '1. Điểm 4 tiêu chí (/25 mỗi mục): Nội dung & Đầy đủ ý, Trôi chảy & Mạch lạc, Từ vựng HSKK, Ngữ pháp khẩu ngữ (lưu ý thanh điệu chưa chấm qua audio).',
      "2. Trích dẫn NGUYÊN VĂN cụm tiếng Trung cần sửa theo mẫu 'cụm gốc' -> 'cách nói tự nhiên' + giải thích bằng tiếng Việt.",
      '3. Đề xuất 4–6 cụm từ khẩu ngữ hay (kèm Pinyin + nghĩa Việt) và 1 câu trả lời mẫu HSKK hoàn chỉnh kèm Pinyin + dịch Việt.'
    ].filter(Boolean).join('\n');
  }

  async function evaluateHskSpeakingHybrid(payload, opts) {
    var p = payload || {};
    var o = opts || {};
    var localRep = buildDeterministicHskSpeakingReport(p);
    if (o.mode === 'local' || localRep.notRated) return localRep;

    var cfg = getConfig();
    var apiKey = String(o.apiKey !== undefined ? o.apiKey : (cfg.apiKey || '')).trim();
    var proxyUrl = String(o.proxyUrl !== undefined ? o.proxyUrl : (cfg.proxyUrl || '')).trim();
    var judgePasskey = String(o.judgePasskey !== undefined ? o.judgePasskey : (cfg.judgePasskey || '')).trim();
    var model = o.model || cfg.model;
    if (!apiKey && !canUseProxy(proxyUrl, judgePasskey)) {
      return Object.assign({}, localRep, {
        fallbackReason: 'Chưa cấu hình API Key cá nhân (BYOK) hoặc Passkey. Đang hiển thị kết quả chấm định lượng 0ms (Zero-PII).'
      });
    }

    var hanziCount = countHanziChars(localRep.sourceText);
    var sysPrompt = [
      'You are an Official HSKK (' + (p.level || 'Trung cấp') + ') Speaking Examiner grading a candidate Chinese transcript on a 0-100 scale (4 criteria, 25 points each: content, fluency, vocab, grammar).',
      'Note: Since only text transcript is provided (no audio), state clearly in grammar/summary that tones/pronunciation cannot be acoustically graded.',
      'ANTI-HALLUCINATION: Every evidenceQuote MUST be copied VERBATIM in Chinese characters from studentTranscript.',
      'Respond ONLY in valid JSON with exact keys:',
      '{"totalScore":80,"criteriaScores":{"content":20,"fluency":20,"vocab":20,"grammar":20},"summaryVi":"2 concise Vietnamese sentences","criteriaFeedback":{"content":"Vietnamese","fluency":"Vietnamese","vocab":"Vietnamese","grammar":"Vietnamese"},"nextBandTips":{"content":"1 Vietnamese tip","fluency":"...","vocab":"...","grammar":"..."},"criteriaIssues":{"content":[{"evidenceQuote":"原文句子","fix":"自然口语表达","reasonVi":"Vietnamese","howToFixVi":"Vietnamese"}],"fluency":[],"vocab":[],"grammar":[]},"sentenceUpgrades":[{"evidenceQuote":"原文句子","upgradedSentence":"地道口语句子","techniqueVi":"Vietnamese"}],"vocabTable":[{"word":"口语表达","pinyin":"kǒuyǔ biǎodá","pos":"(phrase)","band":"HSKK","meaningVi":"Vietnamese","replaceFrom":"简单词","exampleEn":"中文口语例句"}],"upgradedSample":"Natural HSKK sample answer in Chinese","upgradedSamplePy":"Full Pinyin with tone marks","upgradedSampleVi":"Full Vietnamese translation","strengths":["Vietnamese"],"improvements":["Vietnamese"]}'
    ].join(' ');

    var userPrompt = JSON.stringify({
      exam: 'HSKK_' + String(p.level || 'Trung cấp'),
      part: p.part || '',
      title: String(p.title || '').slice(0, 200),
      promptZh: String(p.promptZh || '').slice(0, 400),
      listenPassageZh: String(p.listenPassageZh || '').slice(0, 1200),
      keyVocab: Array.isArray(p.keyVocab) ? p.keyVocab.slice(0, 8) : [],
      studentTranscript: localRep.sourceText.slice(0, 3000)
    });

    try {
      var net = await callLlmJson({
        action: 'exam_grade',
        apiKey: apiKey,
        proxyUrl: proxyUrl,
        judgePasskey: judgePasskey,
        model: model,
        systemPrompt: sysPrompt,
        userPrompt: userPrompt,
        temperature: 0.25,
        maxOutputTokens: 3200,
        timeoutMs: 42000
      });
      var defs = localRep.criteria.map(function (c) {
        return { key: c.key, label: c.label, max: 25, fallbackScore: c.score, fallbackFb: c.feedbackVi, fallbackTip: c.nextTipVi };
      });
      return verifyUnifiedExamOutput(net.rawText, localRep.sourceText, {
        exam: 'hsk_speaking',
        skill: 'speaking',
        maxScore: 100,
        targetBandLabel: 'HSKK',
        defaultSummaryVi: localRep.summaryVi,
        criteriaDefs: defs,
        computeFinalScore: function (_parsed, criteria) {
          var sum = Math.round(criteria.reduce(function (a, c) { return a + c.score; }, 0));
          return Math.max(0, Math.min(100, sum));
        },
        applySanity: function (score, _criteria, adjs) {
          if (hanziCount < 8 && score > 40) {
            adjs.push({ criterion: 'HSKK 0–100', original: score, adjusted: 40, reasonVi: 'Transcript quá ngắn (' + hanziCount + ' chữ Hán < 8 chữ) → áp trần tối đa 40/100.' });
            return 40;
          }
          return score;
        },
        labelForScore: hskScoreLabel,
        source: net.tier,
        tierLabel: net.tierLabel,
        model: net.model,
        quota: net.quota
      });
    } catch (err) {
      return Object.assign({}, localRep, {
        source: 'deterministic_fallback',
        tierLabel: 'Tầng 1 · Dự phòng Định lượng 0ms',
        fallbackReason: formatFriendlyErrorVi(err)
      });
    }
  }

  var UNIFIED_PANELS = Object.create(null);
  var UNIFIED_UI_STATE = Object.create(null);

  function renderUnifiedPanelInner(panelId) {
    var entry = UNIFIED_PANELS[panelId];
    if (!entry || !entry.report) return '';
    var rep = entry.report;
    var opts = entry.opts || {};
    var ui = UNIFIED_UI_STATE[panelId] || { tab: (rep.criteria && rep.criteria[0] ? rep.criteria[0].key : 'upgrade'), compareMode: false };
    var activeTab = ui.tab || 'upgrade';
    var v = rep.verification || { totalChecked: 0, verifiedCount: 0, unverifiedCount: 0, groundingRatePct: 100, status: 'verified', sanityAdjustments: [] };
    var isOk = v.status === 'verified';
    var pillCls = isOk ? 'lp-v-pill-ok' : (v.status === 'partial_warning' ? 'lp-v-pill-warn' : 'lp-v-pill-danger');
    var groundText = v.totalChecked > 0
      ? ('Xác thực trích dẫn: ' + v.verifiedCount + '/' + v.totalChecked + ' (' + v.groundingRatePct + '%)')
      : 'Khớp nguyên văn 100%';
    var settingsHref = opts.settingsHref || '../../settings/index.html#sec-account';

    var fallbackBanner = rep.fallbackReason
      ? '<div class="lp-v-fallback-note" style="flex-wrap:wrap;justify-content:space-between;gap:8px;">'
        + '  <span style="display:inline-flex;align-items:center;gap:6px;flex:1;min-width:190px;">' + svgIcon('info', 13) + '<span>' + escHtml(rep.fallbackReason) + '</span></span>'
        + '  <span style="display:inline-flex;gap:6px;flex-wrap:wrap;">'
        + '    <a class="lp-u-btn" href="' + escHtml(settingsHref) + '">Cấu hình AI</a>'
        + (opts.onCopyPromptFn ? ('<button type="button" class="lp-u-btn" onclick="' + escHtml(opts.onCopyPromptFn) + '">Copy Prompt</button>') : '')
        + '  </span>'
        + '</div>'
      : '';

    var sanityBox = (Array.isArray(v.sanityAdjustments) && v.sanityAdjustments.length)
      ? '<div class="lp-v-sanity-box lp-v-sanity-capped"><div class="lp-v-sanity-title">' + svgIcon('sliders', 13) + '<span>Band Sanity Guard:</span></div><ul>'
        + v.sanityAdjustments.map(function (a) { return '<li><b>' + escHtml(a.criterion) + ':</b> ' + escHtml(a.original) + ' → <b>' + escHtml(a.adjusted) + '</b> — ' + escHtml(a.reasonVi) + '</li>'; }).join('')
        + '</ul></div>'
      : '';

    var heroHtml = ''
      + '<div class="lp-u-hero">'
      + '  <div class="lp-u-score-col">'
      + '    <div class="lp-u-kicker">ĐIỂM ƯỚC LƯỢNG</div>'
      + '    <div class="lp-u-score">' + escHtml(rep.scoreDisplay || '--') + '</div>'
      + '    <div class="lp-u-level">' + escHtml(rep.levelLabel || '') + '</div>'
      + '  </div>'
      + '  <div class="lp-u-meta-col">'
      + '    <div class="lp-u-badges">'
      + '      <span class="lp-v-tier-tag">' + svgIcon('shield-check', 12) + '<span>' + escHtml(rep.tierLabel || 'Kiểm định AI') + '</span></span>'
      + '      <span class="lp-v-pill ' + pillCls + '">' + escHtml(groundText) + '</span>'
      + '      <span class="lp-v-model-tag">' + escHtml(rep.model || '') + '</span>'
      + '    </div>'
      + '    <div class="lp-v-summary">' + escHtml(rep.summaryVi || '') + '</div>'
      + '    ' + sanityBox
      + '  </div>'
      + '</div>';

    if (rep.notRated) {
      return '<div class="lp-u-shell" id="lpUBox_' + escHtml(panelId) + '">' + fallbackBanner + heroHtml + '</div>';
    }

    var tabs = (rep.criteria || []).map(function (c) {
      return { key: c.key, label: c.label, badge: c.score + '/' + c.max };
    });
    tabs.push({ key: 'upgrade', label: 'Nâng cấp & Bài mẫu', badge: String((rep.vocabTable || []).length || 'Mẫu') });

    var tabsHtml = '<div class="lp-u-tabs" role="tablist">'
      + tabs.map(function (t) {
        var act = activeTab === t.key;
        return '<button type="button" role="tab" aria-selected="' + (act ? 'true' : 'false') + '" class="lp-u-tab' + (act ? ' active' : '') + '" onclick="window.LPAIVerifier._switchUnifiedTab(\'' + escHtml(panelId) + '\',\'' + escHtml(t.key) + '\')">'
          + '<span>' + escHtml(t.label) + '</span>'
          + '<span class="lp-u-tab-sc">' + escHtml(t.badge) + '</span>'
          + '</button>';
      }).join('')
      + '</div>';

    var bodyHtml = '';
    if (activeTab === 'upgrade') {
      var sentsHtml = (rep.sentenceUpgrades || []).length
        ? '<div><b style="font-size:12.5px;">1. Nâng cấp câu yếu</b><div class="lp-v-items" style="margin-top:6px;">'
          + rep.sentenceUpgrades.map(function (su) {
            return '<div class="lp-v-item ' + (su.verified === false ? 'is-flagged' : '') + '">'
              + '<div class="lp-v-item-top"><div class="lp-v-diff"><span class="lp-v-orig">' + escHtml(su.evidenceQuote || '') + '</span><span class="lp-v-arrow">→</span><b class="lp-v-fix">' + escHtml(su.upgradedSentence || '') + '</b></div>' + renderQuoteBadgeHtml(su) + '</div>'
              + (su.techniqueVi ? '<div class="lp-v-note">' + escHtml(su.techniqueVi) + '</div>' : '')
              + '</div>';
          }).join('') + '</div></div>'
        : '';

      var vocabHtml = (rep.vocabTable || []).length
        ? '<div><b style="font-size:12.5px;">2. Từ vựng &amp; Cấu trúc gợi ý (Lưu SRS)</b><div class="lp-u-vocab-grid" style="margin-top:6px;">'
          + rep.vocabTable.map(function (vb, idx) {
            return '<div class="lp-u-vocab-card">'
              + '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;">'
              + '  <div><b style="font-size:13.5px;">' + escHtml(vb.word) + '</b>' + (vb.pinyin ? ' <span style="color:var(--primary,#10b981);">(' + escHtml(vb.pinyin) + ')</span>' : '') + (vb.pos ? ' <span style="opacity:0.75;">' + escHtml(vb.pos) + '</span>' : '') + '</div>'
              + '  <button type="button" class="lp-u-btn" onclick="window.LPAIVerifier._saveUnifiedVocab(\'' + escHtml(panelId) + '\',' + idx + ',this)">+ Lưu SRS</button>'
              + '</div>'
              + (vb.meaningVi ? '<div>' + escHtml(vb.meaningVi) + '</div>' : '')
              + (vb.replaceFrom ? '<div style="opacity:0.75;">Thay cho: “' + escHtml(vb.replaceFrom) + '”</div>' : '')
              + (vb.exampleEn ? '<div style="font-style:italic;opacity:0.85;">“' + escHtml(vb.exampleEn) + '”</div>' : '')
              + '</div>';
          }).join('') + '</div></div>'
        : '';

      var sampleHtml = rep.upgradedSample
        ? '<div>'
          + '<div class="lp-u-panel-head" style="margin-bottom:6px;">'
          + '  <b style="font-size:12.5px;">3. Bài mẫu nâng cấp chuẩn mực</b>'
          + '  <div style="display:flex;gap:6px;flex-wrap:wrap;">'
          + '    <button type="button" class="lp-u-btn' + (ui.compareMode ? ' is-active' : '') + '" onclick="window.LPAIVerifier._toggleUnifiedCompare(\'' + escHtml(panelId) + '\')">' + (ui.compareMode ? 'Xem bài mẫu' : 'So sánh Gốc ↔ Nâng cấp') + '</button>'
          + '    <button type="button" class="lp-u-btn" onclick="window.LPAIVerifier._copyUnifiedSample(\'' + escHtml(panelId) + '\')">' + svgIcon('copy', 13) + '<span>Sao chép</span></button>'
          + (opts.canSpeak !== false ? ('<button type="button" class="lp-u-btn" onclick="window.LPAIVerifier._speakUnifiedText(\'' + escHtml(panelId) + '\')">' + svgIcon('volume', 13) + '<span>Nghe mẫu</span></button>') : '')
          + '  </div>'
          + '</div>'
          + (ui.compareMode
            ? '<div class="lp-u-compare">'
              + '<div class="lp-u-compare-col"><b style="display:block;font-size:11px;margin-bottom:4px;opacity:0.75;">BÀI CỦA BẠN</b>' + escHtml(rep.sourceText || '') + '</div>'
              + '<div class="lp-u-compare-col is-up"><b style="display:block;font-size:11px;margin-bottom:4px;color:var(--primary,#10b981);">BÀI MẪU NÂNG CẤP</b>' + escHtml(rep.upgradedSample) + (rep.upgradedSamplePy ? ('\n\nPinyin: ' + escHtml(rep.upgradedSamplePy)) : '') + (rep.upgradedSampleVi ? ('\n\nDịch Việt: ' + escHtml(rep.upgradedSampleVi)) : '') + '</div>'
              + '</div>'
            : '<div class="lp-u-sample-box">' + escHtml(rep.upgradedSample)
              + (rep.upgradedSamplePy ? ('<div style="margin-top:8px;font-size:12.5px;color:var(--primary,#10b981);"><b>Pinyin:</b> ' + escHtml(rep.upgradedSamplePy) + '</div>') : '')
              + (rep.upgradedSampleVi ? ('<div style="margin-top:6px;font-size:12.5px;opacity:0.82;"><b>Dịch nghĩa:</b> ' + escHtml(rep.upgradedSampleVi) + '</div>') : '')
              + '</div>')
          + '</div>'
        : '';

      bodyHtml = '<div class="lp-u-panel">'
        + ((sentsHtml || vocabHtml || sampleHtml) ? (sentsHtml + vocabHtml + sampleHtml) : '<div class="lp-v-summary">Bấm <b>Chấm sâu AI</b> để nhận phân tích nâng cấp từng câu yếu, từ vựng chuyên sâu và bài mẫu hoàn chỉnh.</div>')
        + '</div>';
    } else {
      var curCrit = (rep.criteria || []).filter(function (c) { return c.key === activeTab; })[0] || (rep.criteria || [])[0];
      if (curCrit) {
        var issHtml = (curCrit.issues && curCrit.issues.length)
          ? '<div class="lp-v-items">' + curCrit.issues.map(function (it) {
              return '<div class="lp-v-item ' + (it.verified === false ? 'is-flagged' : '') + '">'
                + '<div class="lp-v-item-top"><div class="lp-v-diff"><span class="lp-v-orig">' + escHtml(it.evidenceQuote || '') + '</span>' + (it.fix ? '<span class="lp-v-arrow">→</span><b class="lp-v-fix">' + escHtml(it.fix) + '</b>' : '') + '</div>' + renderQuoteBadgeHtml(it) + '</div>'
                + (it.reasonVi ? '<div class="lp-v-note">' + escHtml(it.reasonVi) + '</div>' : '')
                + (it.howToFixVi ? '<div class="lp-v-note"><b>Cách sửa:</b> ' + escHtml(it.howToFixVi) + '</div>' : '')
                + '</div>';
            }).join('') + '</div>'
          : '<div class="lp-v-note">Chưa phát hiện lỗi trích xuất ở tiêu chí này — giữ vững cấu trúc hiện tại.</div>';

        bodyHtml = '<div class="lp-u-panel">'
          + '<div class="lp-u-panel-head"><h4>' + escHtml(curCrit.label) + '</h4><span class="lp-v-pill lp-v-pill-ok">' + escHtml(curCrit.score + '/' + curCrit.max) + '</span></div>'
          + (curCrit.feedbackVi ? '<div style="font-size:13px;line-height:1.55;">' + escHtml(curCrit.feedbackVi) + '</div>' : '')
          + issHtml
          + (curCrit.nextTipVi ? '<div class="lp-u-tip"><b>Mẹo tăng điểm:</b> ' + escHtml(curCrit.nextTipVi) + '</div>' : '')
          + '</div>';
      }
    }

    return '<div class="lp-u-shell" id="lpUBox_' + escHtml(panelId) + '">' + fallbackBanner + heroHtml + tabsHtml + bodyHtml + '</div>';
  }

  function renderUnifiedExamReportHtml(report, opts) {
    if (!report) return '';
    var o = opts || {};
    var panelId = String(o.panelId || ('u_' + (report.exam || 'exam')));
    UNIFIED_PANELS[panelId] = { report: report, opts: o };
    if (!UNIFIED_UI_STATE[panelId] || o.defaultTab) {
      var firstWithIssues = (report.criteria || []).find(function (c) { return c.issues && c.issues.length; });
      UNIFIED_UI_STATE[panelId] = {
        tab: o.defaultTab || (firstWithIssues ? firstWithIssues.key : ((report.criteria && report.criteria[0]) ? report.criteria[0].key : 'upgrade')),
        compareMode: Boolean(UNIFIED_UI_STATE[panelId] && UNIFIED_UI_STATE[panelId].compareMode)
      };
    } else if (o.resetTab) {
      var firstIss = (report.criteria || []).find(function (c) { return c.issues && c.issues.length; });
      UNIFIED_UI_STATE[panelId].tab = firstIss ? firstIss.key : ((report.criteria && report.criteria[0]) ? report.criteria[0].key : 'upgrade');
    }
    return renderUnifiedPanelInner(panelId);
  }

  function _switchUnifiedTab(panelId, tabKey) {
    if (!UNIFIED_UI_STATE[panelId]) UNIFIED_UI_STATE[panelId] = { tab: tabKey, compareMode: false };
    UNIFIED_UI_STATE[panelId].tab = tabKey;
    var el = typeof document !== 'undefined' ? document.getElementById('lpUBox_' + panelId) : null;
    if (el && el.parentNode) el.outerHTML = renderUnifiedPanelInner(panelId);
  }

  function _toggleUnifiedCompare(panelId) {
    if (!UNIFIED_UI_STATE[panelId]) UNIFIED_UI_STATE[panelId] = { tab: 'upgrade', compareMode: false };
    UNIFIED_UI_STATE[panelId].compareMode = !UNIFIED_UI_STATE[panelId].compareMode;
    var el = typeof document !== 'undefined' ? document.getElementById('lpUBox_' + panelId) : null;
    if (el && el.parentNode) el.outerHTML = renderUnifiedPanelInner(panelId);
  }

  function _copyUnifiedSample(panelId) {
    var entry = UNIFIED_PANELS[panelId];
    var txt = entry && entry.report && entry.report.upgradedSample ? String(entry.report.upgradedSample).trim() : '';
    if (!txt || typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(txt).then(function () {
      if (typeof window !== 'undefined' && window.S4UI && window.S4UI.toast) {
        window.S4UI.toast('success', 'Đã sao chép bài mẫu nâng cấp vào bộ nhớ tạm.');
      }
    }).catch(function () {});
  }

  function _speakUnifiedText(panelId) {
    var entry = UNIFIED_PANELS[panelId];
    var txt = entry && entry.report && entry.report.upgradedSample ? String(entry.report.upgradedSample).trim() : '';
    if (!txt) return;
    if (entry.opts && typeof entry.opts.onSpeak === 'function') {
      entry.opts.onSpeak(txt);
      return;
    }
    if (typeof window !== 'undefined' && window.S4UI && window.S4UI.speakEnglish && entry.report.exam === 'toeic_sw') {
      window.S4UI.speakEnglish(txt);
      return;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(txt);
        u.lang = entry.report.exam === 'toeic_sw' ? 'en-US' : 'zh-CN';
        window.speechSynthesis.speak(u);
      } catch (_) {}
    }
  }

  function _saveUnifiedVocab(panelId, idx, btnEl) {
    var entry = UNIFIED_PANELS[panelId];
    var item = entry && entry.report && Array.isArray(entry.report.vocabTable) ? entry.report.vocabTable[idx] : null;
    if (!item || !item.word) return;
    var isHsk = entry.report.exam === 'hsk_writing' || entry.report.exam === 'hsk_speaking';
    var collector = typeof window !== 'undefined' ? window.LPVocabCollector : null;
    if (collector && typeof collector.saveWord === 'function') {
      var saved = collector.saveWord({
        term: item.word,
        pinyin: item.pinyin || '',
        lang: isHsk ? 'zh' : 'en',
        targetCourse: isHsk ? 'hsk' : 'toeic',
        pos: item.pos || '',
        meaningVi: item.meaningVi || '',
        contextSentence: item.exampleEn || '',
        source: isHsk ? 'HSK AI Grader' : 'TOEIC SW AI Grader'
      });
      if (saved && btnEl) {
        btnEl.classList.add('is-saved');
        btnEl.textContent = 'Đã lưu SRS';
      }
      if (typeof window !== 'undefined' && window.S4UI && window.S4UI.toast) {
        window.S4UI.toast(saved ? 'success' : 'warn', saved ? ('Đã lưu “' + item.word + '” vào kho SRS.') : 'Không thể lưu từ này.');
      }
    } else if (typeof window !== 'undefined' && window.S4UI && window.S4UI.toast) {
      window.S4UI.toast('warn', 'Kho từ vựng SRS chưa sẵn sàng trên trang này.');
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', injectSharedStyles);
    } else {
      injectSharedStyles();
    }
  }

  return {
    version: '2.3.0',
    STORAGE_KEYS: STORAGE_KEYS,
    WRITING_SAMPLE_CACHE_KEY: WRITING_SAMPLE_CACHE_KEY,
    WRITING_SAMPLE_CACHE_MAX: WRITING_SAMPLE_CACHE_MAX,
    DEFAULT_GEMINI_MODEL: DEFAULT_GEMINI_MODEL,
    DEFAULT_OPENAI_MODEL: DEFAULT_OPENAI_MODEL,
    MODEL_PRESETS: MODEL_PRESETS,
    OFFICIAL_WRITING_DESCRIPTORS: OFFICIAL_WRITING_DESCRIPTORS,
    OFFICIAL_SPEAKING_DESCRIPTORS: OFFICIAL_SPEAKING_DESCRIPTORS,
    normalizeGeminiModel: normalizeGeminiModel,
    canUseProxy: canUseProxy,
    isSafeAiBaseUrl: isSafeAiBaseUrl,
    getAiConnectionMode: getAiConnectionMode,
    formatFriendlyErrorVi: formatFriendlyErrorVi,
    testAiConnection: testAiConnection,
    parseJsonLenient: parseJsonLenient,
    getOfficialBandDescriptor: getOfficialBandDescriptor,
    getOfficialSpeakingBandDescriptor: getOfficialSpeakingBandDescriptor,
    roundIeltsBand: roundIeltsBand,
    roundIeltsOverallBand: roundIeltsOverallBand,
    roundWritingCriterionBand: roundWritingCriterionBand,
    floorHalfBand: floorHalfBand,
    computeWritingTaskBand: computeWritingTaskBand,
    computeFullWritingBand: computeFullWritingBand,
    stripThinkingTags: stripThinkingTags,
    cleanSummaryVi: cleanSummaryVi,
    normalizeForMatch: normalizeForMatch,
    locateQuoteInSource: locateQuoteInSource,
    verifyQuoteInSource: verifyQuoteInSource,
    analyzeDeterministicMetrics: analyzeDeterministicMetrics,
    applyWritingBandSanityGuard: applyWritingBandSanityGuard,
    buildDeterministicWritingReport: buildDeterministicWritingReport,
    buildWritingGraderSystemPrompt: buildWritingGraderSystemPrompt,
    buildWritingChartPrompt: buildWritingChartPrompt,
    buildWritingScorePrompt: buildWritingScorePrompt,
    buildWritingUpgradePrompt: buildWritingUpgradePrompt,
    buildWritingCopyPrompt: buildWritingCopyPrompt,
    resolveWritingSampleTaskType: resolveWritingSampleTaskType,
    getWritingSampleMinWords: getWritingSampleMinWords,
    buildWritingSampleCacheKey: buildWritingSampleCacheKey,
    getCachedWritingSample: getCachedWritingSample,
    removeCachedWritingSample: removeCachedWritingSample,
    saveCachedWritingSample: saveCachedWritingSample,
    buildWritingSampleSystemPrompt: buildWritingSampleSystemPrompt,
    buildWritingSampleExpandSystemPrompt: buildWritingSampleExpandSystemPrompt,
    buildWritingSampleCopyPrompt: buildWritingSampleCopyPrompt,
    parseWritingSampleResult: parseWritingSampleResult,
    generateWritingSample: generateWritingSample,
    verifyLlmRubricResponse: verifyLlmRubricResponse,
    verifyPastedFeedbackText: verifyPastedFeedbackText,
    evaluateWritingHybrid: evaluateWritingHybrid,
    callLlmJson: callLlmJson,
    compressChartImageToBase64: compressChartImageToBase64,
    fetchProxyQuotaStatus: fetchProxyQuotaStatus,
    getCachedQuotaStatus: getCachedQuotaStatus,
    extractClientUsage: extractClientUsage,
    getByokDailyUsage: getByokDailyUsage,
    recordByokTokenUsage: recordByokTokenUsage,
    updateByokActionAvg: updateByokActionAvg,
    resetByokDailyUsage: resetByokDailyUsage,
    getTokenBudgetSummary: getTokenBudgetSummary,
    getConfig: getConfig,
    saveConfig: saveConfig,
    renderQuoteBadgeHtml: renderQuoteBadgeHtml,
    renderVerificationStripHtml: renderVerificationStripHtml,
    renderWritingReportHtml: renderWritingReportHtml,
    buildDeterministicToeicSwReport: buildDeterministicToeicSwReport,
    buildToeicSwCopyPrompt: buildToeicSwCopyPrompt,
    evaluateToeicSwHybrid: evaluateToeicSwHybrid,
    buildDeterministicHskWritingReport: buildDeterministicHskWritingReport,
    buildHskWritingCopyPrompt: buildHskWritingCopyPrompt,
    evaluateHskWritingHybrid: evaluateHskWritingHybrid,
    buildDeterministicHskSpeakingReport: buildDeterministicHskSpeakingReport,
    buildHskSpeakingCopyPrompt: buildHskSpeakingCopyPrompt,
    evaluateHskSpeakingHybrid: evaluateHskSpeakingHybrid,
    renderUnifiedExamReportHtml: renderUnifiedExamReportHtml,
    _switchUnifiedTab: _switchUnifiedTab,
    _toggleUnifiedCompare: _toggleUnifiedCompare,
    _copyUnifiedSample: _copyUnifiedSample,
    _speakUnifiedText: _speakUnifiedText,
    _saveUnifiedVocab: _saveUnifiedVocab,
    injectSharedStyles: injectSharedStyles
  };
});
