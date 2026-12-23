/**
 * LinguaPath AI Output Verification Layer — IELTS Writing & Speaking Module
 * Descriptors (Band 4-9), Band Math, Deterministic Analyzer, Sanity Guard, Hybrid Grader & HTML.
 * Requires: assets/lp-ai-verifier.js (Core Facade)
 * Pure Vanilla JS, zero external dependencies, UMD-compatible (Browser + Node.js).
 */
(function (root, register) {
  if (typeof module === 'object' && module.exports) {
    module.exports = register;
  } else if (root && root.LPAIVerifier && typeof root.LPAIVerifier._registerModule === 'function') {
    register(root.LPAIVerifier);
  }
})(typeof self !== 'undefined' ? self : this, function (verifier) {
  'use strict';
  if (!verifier || typeof verifier._registerModule !== 'function') return verifier;
  return verifier._registerModule('ielts', function (deps) {
    var DEFAULT_GEMINI_MODEL = deps.DEFAULT_GEMINI_MODEL;
    var callLlmJson = deps.callLlmJson;
    var canUseProxy = deps.canUseProxy;
    var cleanSummaryVi = deps.cleanSummaryVi;
    var compressChartImageToBase64 = deps.compressChartImageToBase64;
    var escHtml = deps.escHtml;
    var formatFriendlyErrorVi = deps.formatFriendlyErrorVi;
    var getConfig = deps.getConfig;
    var getTokenBudgetSummary = deps.getTokenBudgetSummary;
    var isPhraseAlreadyInEssay = deps.isPhraseAlreadyInEssay;
    var locateQuoteInSource = deps.locateQuoteInSource;
    var normalizeForMatch = deps.normalizeForMatch;
    var parseJsonLenient = deps.parseJsonLenient;
    var renderQuoteBadgeHtml = deps.renderQuoteBadgeHtml;
    var safeIntOrNull = deps.safeIntOrNull;
    var svgIcon = deps.svgIcon;
    var updateByokActionAvg = deps.updateByokActionAvg;
    var verifyQuoteInSource = deps.verifyQuoteInSource;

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


    return {
      OFFICIAL_WRITING_DESCRIPTORS: OFFICIAL_WRITING_DESCRIPTORS,
      OFFICIAL_SPEAKING_DESCRIPTORS: OFFICIAL_SPEAKING_DESCRIPTORS,
      getOfficialBandDescriptor: getOfficialBandDescriptor,
      getOfficialSpeakingBandDescriptor: getOfficialSpeakingBandDescriptor,
      roundIeltsBand: roundIeltsBand,
      roundIeltsOverallBand: roundIeltsOverallBand,
      roundWritingCriterionBand: roundWritingCriterionBand,
      floorHalfBand: floorHalfBand,
      computeWritingTaskBand: computeWritingTaskBand,
      computeFullWritingBand: computeFullWritingBand,
      analyzeDeterministicMetrics: analyzeDeterministicMetrics,
      applyWritingBandSanityGuard: applyWritingBandSanityGuard,
      buildDeterministicWritingReport: buildDeterministicWritingReport,
      buildWritingGraderSystemPrompt: buildWritingGraderSystemPrompt,
      buildWritingChartPrompt: buildWritingChartPrompt,
      buildWritingScorePrompt: buildWritingScorePrompt,
      buildWritingUpgradePrompt: buildWritingUpgradePrompt,
      buildWritingCopyPrompt: buildWritingCopyPrompt,
      verifyLlmRubricResponse: verifyLlmRubricResponse,
      verifyPastedFeedbackText: verifyPastedFeedbackText,
      evaluateWritingHybrid: evaluateWritingHybrid,
      renderVerificationStripHtml: renderVerificationStripHtml,
      renderWritingReportHtml: renderWritingReportHtml
    };
  });
});
