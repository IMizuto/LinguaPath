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
    model: 'lp_ai_verifier_model_v1'
  };

  var DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
  var DEFAULT_OPENAI_MODEL = 'gpt-6-luna';
  var GEMINI_FALLBACK_CHAIN = ['gemini-3.5-flash-lite'];
  var DEFAULT_PROXY_URL = 'https://linguapath-ai-proxy.hoangtheanh398.workers.dev';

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
   * Anti-Hallucination Quote Grounding Check.
   * Verifies whether a quoted phrase actually exists in the learner's original essay/transcript.
   * Threshold: exact normalized substring OR >= 0.88 sliding-window token similarity (or char similarity for 1-word quote).
   */
  function verifyQuoteInSource(quote, sourceText) {
    var rawQuote = String(quote || '').trim().replace(/^["'\u201C\u2018]+|["'\u201D\u2019]+$/g, '').trim();
    if (isAdvisoryLabel(rawQuote)) {
      return {
        quote: rawQuote,
        verified: true,
        isAdvisory: true,
        matchType: 'advisory',
        similarity: 1.0,
        matchedSpan: ''
      };
    }

    var normSrc = normalizeForMatch(sourceText);
    var normQ = normalizeForMatch(rawQuote);
    if (!normSrc || !normQ) {
      return {
        quote: rawQuote,
        verified: false,
        isAdvisory: false,
        matchType: 'unverified_hallucination',
        similarity: 0,
        matchedSpan: ''
      };
    }

    // 1. Exact normalized substring check
    var exactIdx = normSrc.indexOf(normQ);
    if (exactIdx !== -1) {
      return {
        quote: rawQuote,
        verified: true,
        isAdvisory: false,
        matchType: 'exact',
        similarity: 1.0,
        matchedSpan: rawQuote
      };
    }

    var qTokens = tokenizeNorm(rawQuote);
    var srcTokens = tokenizeNorm(sourceText);
    if (!qTokens.length || !srcTokens.length) {
      return {
        quote: rawQuote,
        verified: false,
        isAdvisory: false,
        matchType: 'unverified_hallucination',
        similarity: 0,
        matchedSpan: ''
      };
    }

    // 2. Single-token near-exact match (for minor typo/stem normalization, >= 0.88 similarity)
    if (qTokens.length === 1) {
      var bestSingle = 0;
      var bestWord = '';
      var qt = qTokens[0];
      for (var s = 0; s < srcTokens.length; s++) {
        var st = srcTokens[s];
        var maxLen = Math.max(qt.length, st.length);
        if (!maxLen) continue;
        var sim = 1 - (levenshtein(qt, st) / maxLen);
        if (sim > bestSingle) {
          bestSingle = sim;
          bestWord = st;
        }
      }
      var okSingle = bestSingle >= 0.88;
      return {
        quote: rawQuote,
        verified: okSingle,
        isAdvisory: false,
        matchType: okSingle ? 'fuzzy' : 'unverified_hallucination',
        similarity: Math.round(bestSingle * 100) / 100,
        matchedSpan: okSingle ? bestWord : ''
      };
    }

    // 3. Multi-token sliding window similarity (>= 0.88 threshold)
    var bestSim = 0;
    var bestSpan = '';
    var winSizes = [qTokens.length];
    if (qTokens.length > 2) winSizes.push(qTokens.length - 1);
    if (qTokens.length + 1 <= srcTokens.length) winSizes.push(qTokens.length + 1);

    for (var wIdx = 0; wIdx < winSizes.length; wIdx++) {
      var wSize = winSizes[wIdx];
      if (wSize <= 0 || wSize > srcTokens.length) continue;
      for (var start = 0; start <= srcTokens.length - wSize; start++) {
        var slice = srcTokens.slice(start, start + wSize);
        // Count ordered + multiset token matches
        var freq = {};
        for (var a = 0; a < slice.length; a++) freq[slice[a]] = (freq[slice[a]] || 0) + 1;
        var hits = 0;
        for (var b = 0; b < qTokens.length; b++) {
          var tok = qTokens[b];
          if (freq[tok] > 0) {
            hits++;
            freq[tok]--;
          }
        }
        var dice = (2 * hits) / (qTokens.length + slice.length);
        // Also check char-level similarity on candidate window when token overlap is promising
        var simScore = dice;
        if (dice >= 0.72) {
          var candStr = slice.join(' ');
          var maxC = Math.max(normQ.length, candStr.length);
          var charSim = maxC ? (1 - levenshtein(normQ, candStr) / maxC) : 0;
          simScore = Math.max(dice, charSim);
        }
        if (simScore > bestSim) {
          bestSim = simScore;
          bestSpan = slice.join(' ');
        }
      }
    }

    var verified = bestSim >= 0.88;
    return {
      quote: rawQuote,
      verified: verified,
      isAdvisory: false,
      matchType: verified ? 'fuzzy' : 'unverified_hallucination',
      similarity: Math.round(bestSim * 100) / 100,
      matchedSpan: verified ? bestSpan : ''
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
    var hasOverviewSignal = /\b(overall|in\s+general|generally\s+speaking|it\s+is\s+clear\s+that|it\s+can\s+be\s+seen\s+that|broadly\s+speaking)\b/i.test(raw);
    var hasConclusionSignal = /\b(in\s+conclusion|to\s+conclude|to\s+sum\s+up|in\s+summary|all\s+things\s+considered)\b/i.test(raw);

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

    var scores = {
      tr: roundIeltsBand(rawScores.tr),
      cc: roundIeltsBand(rawScores.cc),
      lr: roundIeltsBand(rawScores.lr),
      gra: roundIeltsBand(rawScores.gra)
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
        capCriterion(k, 2.0, 'Bài viết chỉ có ' + wc + ' từ (< 15 từ), không đủ dữ liệu chứng minh năng lực Band cao.');
      });
    } else if (wc < Math.round(minWords * 0.35)) {
      var capShort = 4.0;
      capCriterion('tr', capShort, 'Bài viết quá ngắn (' + wc + '/' + minWords + ' từ — dưới 35% chuẩn tối thiểu IELTS) → trần TR tối đa ' + capShort.toFixed(1) + '.');
      capCriterion('cc', 4.5, 'Chưa đủ dung lượng đoạn văn (' + wc + ' từ) để chứng minh mạch liên kết Band cao.');
      capCriterion('lr', 5.0, 'Dung lượng từ quá ít (' + wc + ' từ) để đánh giá dải từ vựng học thuật rộng.');
      capCriterion('gra', 5.0, 'Số câu quá ít (' + metrics.sentenceCount + ' câu) để chứng minh dải cấu trúc ngữ pháp.');
    } else if (wc < Math.round(minWords * 0.65)) {
      capCriterion('tr', 5.0, 'Thiếu hụt dung lượng nghiêm trọng (' + wc + '/' + minWords + ' từ) → theo IELTS Public Descriptors, TR tối đa 5.0.');
      capCriterion('cc', 5.5, 'Bài viết dưới 65% ngưỡng từ tối thiểu (' + wc + ' từ) → giới hạn CC tối đa 5.5.');
      capCriterion('lr', 6.0, 'Bài viết ngắn (' + wc + ' từ) giới hạn bằng chứng về độ rộng từ vựng.');
      capCriterion('gra', 6.0, 'Bài viết ngắn (' + wc + ' từ) giới hạn bằng chứng về độ đa dạng ngữ pháp.');
    } else if (wc < Math.round(minWords * 0.92)) {
      capCriterion('tr', 6.0, 'Chưa đạt đủ số từ tối thiểu (' + wc + '/' + minWords + ' từ) → trần TR tối đa 6.0.');
    }

    // Paragraphing sanity check
    if (wc >= 110 && metrics.paragraphCount <= 1) {
      capCriterion('cc', 6.0, 'Toàn bộ bài viết gộp thành 1 đoạn duy nhất (chưa chia đoạn logic) → theo IELTS Rubric, CC không vượt quá 6.0.');
    }

    // Grammar error density sanity check (combines deterministic findings + verified LLM error quotes)
    var detErrCount = Array.isArray(metrics.grammarFindings) ? metrics.grammarFindings.length : 0;
    var verifiedLlmErrCount = Number(o.verifiedGrammarCount) || 0;
    var effectiveErrCount = Math.max(detErrCount, verifiedLlmErrCount);
    var errorsPer100 = wc > 0 ? Math.round((effectiveErrCount / Math.max(25, wc)) * 1000) / 10 : 0;

    if (errorsPer100 >= 9.0 || (wc < 90 && effectiveErrCount >= 6)) {
      capCriterion('gra', 3.5, 'Mật độ lỗi ngữ pháp cơ bản rất cao (' + effectiveErrCount + ' lỗi / ' + wc + ' từ ≈ ' + errorsPer100 + ' lỗi/100 từ) → theo IELTS Rubric, GRA tối đa 3.5.');
      capCriterion('lr', 4.5, 'Lỗi diễn đạt & chọn từ cơ bản xuất hiện dày đặc (' + effectiveErrCount + ' lỗi) → giới hạn LR tối đa 4.5.');
      capCriterion('cc', 4.5, 'Lỗi cấu trúc liên tiếp làm gián đoạn độ mạch lạc câu → giới hạn CC tối đa 4.5.');
      capCriterion('tr', 4.5, 'Lỗi ngôn ngữ dày đặc cản trở việc truyền đạt ý học thuật rõ ràng → giới hạn TR tối đa 4.5.');
    } else if (errorsPer100 >= 6.0 || (wc < 100 && effectiveErrCount >= 4)) {
      capCriterion('gra', 4.0, 'Phát hiện ' + effectiveErrCount + ' lỗi ngữ pháp nền tảng trong ' + wc + ' từ (' + errorsPer100 + ' lỗi/100 từ) → theo IELTS Rubric, GRA tối đa 4.0.');
      capCriterion('lr', 5.0, 'Mật độ lỗi dùng từ & ngữ pháp cao (' + errorsPer100 + ' lỗi/100 từ) → giới hạn LR tối đa 5.0.');
      capCriterion('cc', 5.0, 'Nhiều lỗi cơ bản làm giảm độ mượt liên kết → giới hạn CC tối đa 5.0.');
    } else if (errorsPer100 >= 3.5 || effectiveErrCount >= 4) {
      capCriterion('gra', 5.0, 'Bộ kiểm định phát hiện ' + effectiveErrCount + ' lỗi ngữ pháp có trích dẫn nguyên văn (' + errorsPer100 + ' lỗi/100 từ) → giới hạn GRA tối đa 5.0.');
    } else if (effectiveErrCount >= 2) {
      capCriterion('gra', 6.5, 'Phát hiện ' + effectiveErrCount + ' lỗi ngữ pháp cơ bản có trích dẫn → giới hạn GRA tối đa 6.5.');
    }

    // Task 1 missing overview check
    if (isTask1 && wc >= 100 && !metrics.hasOverviewSignal && metrics.paragraphCount < 3) {
      capCriterion('tr', 6.5, 'Task 1 chưa thấy dấu hiệu đoạn Overview rõ ràng (vd: "Overall, ...") → giới hạn TA tối đa 6.5.');
    }

    var overall = roundIeltsBand((scores.tr + scores.cc + scores.lr + scores.gra) / 4);
    var rawOverall = roundIeltsBand(((Number(rawScores.tr) || 0) + (Number(rawScores.cc) || 0) + (Number(rawScores.lr) || 0) + (Number(rawScores.gra) || 0)) / 4);
    if (rawOverall > overall && adjustments.length === 0) {
      adjustments.push({
        criterion: 'OVERALL',
        original: rawOverall,
        adjusted: overall,
        reasonVi: 'Chuẩn hóa điểm Overall theo trung bình cộng chính xác của 4 tiêu chí (làm tròn 0.5 chuẩn IELTS).'
      });
    }

    return {
      scores: scores,
      overall: overall,
      adjustments: adjustments,
      capped: adjustments.length > 0
    };
  }

  /**
   * Tier 1: Full Offline / Zero-Key IELTS Writing Rubric Report (0ms)
   */
  function buildDeterministicWritingReport(text, opts) {
    var o = opts || {};
    var isTask1 = o.taskType === 'task1' || Number(o.minWords) === 150;
    var minWords = Number(o.minWords) || (isTask1 ? 150 : 250);
    var m = analyzeDeterministicMetrics(text, { skill: 'writing' });

    if (m.wordCount < 5) {
      return {
        source: 'deterministic',
        tierLabel: 'Kiểm định định lượng cục bộ',
        model: 'lp-deterministic-rubric-v1',
        notRated: true,
        metrics: m,
        scores: { tr: 0, cc: 0, lr: 0, gra: 0 },
        overallBand: 0,
        summaryVi: 'Bài viết mới có ' + m.wordCount + ' từ — chưa đủ dữ liệu tối thiểu để chấm điểm IELTS Writing.',
        criteriaFeedback: {
          tr: 'Chưa đủ nội dung để đánh giá Task ' + (isTask1 ? 'Achievement' : 'Response') + '.',
          cc: 'Chưa có cấu trúc đoạn văn để phân tích mạch liên kết.',
          lr: 'Chưa đủ từ vựng để đo độ đa dạng học thuật.',
          gra: 'Chưa có câu hoàn chỉnh để kiểm tra ngữ pháp.'
        },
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

    var guarded = applyWritingBandSanityGuard({ tr: trRaw, cc: ccRaw, lr: lrRaw, gra: graRaw }, m, {
      taskType: isTask1 ? 'task1' : 'task2',
      minWords: minWords,
      verifiedGrammarCount: m.grammarFindings.length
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

    var totalGrounded = m.grammarFindings.length + m.lexicalUpgrades.length;

    return {
      source: 'deterministic',
      tierLabel: 'Kiểm định định lượng cục bộ',
      model: 'lp-deterministic-rubric-v1',
      notRated: false,
      metrics: m,
      scores: guarded.scores,
      overallBand: guarded.overall,
      summaryVi: 'Band ước lượng kiểm định cục bộ: ' + guarded.overall.toFixed(1)
        + ' (' + m.wordCount + ' từ • ' + m.paragraphCount + ' đoạn • ' + m.awlCount + ' từ học thuật AWL • ' + m.complexSentenceRatioPct + '% câu phức).'
        + (guarded.capped ? ' Đã áp dụng giới hạn Band theo ngưỡng định lượng IELTS.' : ' Các chỉ số độ dài và cấu trúc hợp lệ với khung điểm.'),
      criteriaFeedback: {
        tr: (isTask1 ? 'Task Achievement: ' : 'Task Response: ') + m.wordCount + '/' + minWords + ' từ' + (isTask1 ? (m.hasOverviewSignal ? ', có tín hiệu Overview' : ', thiếu tín hiệu Overview') + (m.hasTask1Numbers ? ', có dẫn chứng số liệu.' : ', cần thêm số liệu cụ thể.') : (m.hasConclusionSignal ? ', có đoạn kết luận rõ ràng.' : ', nên bổ sung câu kết luận khẳng định lại quan điểm.')),
        cc: 'Bố cục ' + m.paragraphCount + ' đoạn văn, ' + m.sentenceCount + ' câu (TB ' + m.avgSentenceLength + ' từ/câu), sử dụng ' + m.cohesionCount + ' từ nối học thuật.',
        lr: 'Chỉ số đa dạng Guiraud ' + m.guiraudIndex + ' (' + m.uniqueWords + ' từ khác nhau), ' + m.awlCount + ' từ học thuật AWL (' + m.awlDensityPct + '%)' + (m.lexicalUpgrades.length ? ', có ' + m.lexicalUpgrades.length + ' cụm nên nâng cấp.' : '.'),
        gra: 'Tỷ lệ câu phức ' + m.complexSentenceRatioPct + '% (' + m.subordinateCount + ' phụ thuộc, ' + m.relativeCount + ' quan hệ, ' + m.passiveCount + ' bị động).' + (m.grammarFindings.length ? ' Phát hiện ' + m.grammarFindings.length + ' lỗi cần sửa.' : ' Không phát hiện lỗi ngữ pháp nền tảng trong bộ kiểm tra.')
      },
      strengths: strengths.slice(0, 4),
      improvements: improvements.slice(0, 4),
      grammarFixes: m.grammarFindings,
      lexicalUpgrades: m.lexicalUpgrades,
      verification: {
        totalChecked: totalGrounded,
        verifiedCount: totalGrounded,
        unverifiedCount: 0,
        advisoryCount: 0,
        groundingRatePct: 100,
        status: 'verified',
        sanityAdjustments: guarded.adjustments,
        sanityPassed: !guarded.capped
      },
      gradedAt: Date.now()
    };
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
      var cleaned = rawJson.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
      var startIdx = cleaned.indexOf('{');
      var endIdx = cleaned.lastIndexOf('}');
      if (startIdx !== -1 && endIdx > startIdx) cleaned = cleaned.slice(startIdx, endIdx + 1);
      parsed = JSON.parse(cleaned);
    }
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('LLM payload không phải đối tượng JSON hợp lệ.');
    }

    var metrics = o.metrics || analyzeDeterministicMetrics(sourceText, { skill: skill });
    var verifiedCount = 0;
    var unverifiedCount = 0;
    var advisoryCount = 0;

    function verifyItemList(list, quoteKeys) {
      if (!Array.isArray(list)) return [];
      return list.map(function (item) {
        if (!item || typeof item !== 'object') return null;
        var quote = '';
        for (var i = 0; i < quoteKeys.length; i++) {
          if (item[quoteKeys[i]] && String(item[quoteKeys[i]]).trim()) {
            quote = String(item[quoteKeys[i]]).trim();
            break;
          }
        }
        var chk = verifyQuoteInSource(quote, sourceText);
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
          matchedSpan: chk.matchedSpan
        });
      }).filter(Boolean);
    }

    var grammarFixes = verifyItemList(parsed.grammarFixes || parsed.corrections || [], ['evidenceQuote', 'original', 'quote', 'from']);
    var lexicalUpgrades = verifyItemList(parsed.lexicalUpgrades || parsed.vocabUpgrades || [], ['evidenceQuote', 'from', 'original', 'quote']);

    var totalChecked = verifiedCount + unverifiedCount;
    var groundingRatePct = totalChecked > 0 ? Math.round((verifiedCount / totalChecked) * 100) : 100;
    var status = unverifiedCount === 0 ? 'verified' : (groundingRatePct >= 60 ? 'partial_warning' : 'flagged');

    var rawScores = parsed.scores || {};
    var sanityAdjustments = [];
    var finalScores = {};
    var overallBand = 0;

    if (skill === 'writing') {
      var fallback = buildDeterministicWritingReport(sourceText, o);
      var inputScores = {
        tr: rawScores.tr != null ? rawScores.tr : (rawScores.ta != null ? rawScores.ta : fallback.scores.tr),
        cc: rawScores.cc != null ? rawScores.cc : fallback.scores.cc,
        lr: rawScores.lr != null ? rawScores.lr : fallback.scores.lr,
        gra: rawScores.gra != null ? rawScores.gra : fallback.scores.gra
      };
      var verifiedLlmGrammarCount = grammarFixes.filter(function (g) { return g && g.verified && !g.isAdvisory; }).length;
      var guarded = applyWritingBandSanityGuard(inputScores, metrics, Object.assign({}, o, {
        verifiedGrammarCount: verifiedLlmGrammarCount
      }));
      finalScores = guarded.scores;
      overallBand = guarded.overall;
      sanityAdjustments = guarded.adjustments;

      var cf = parsed.criteriaFeedback || {};
      return {
        source: o.source || 'llm_verified',
        tierLabel: o.tierLabel || 'Tầng 3 · AI Examiner + Lớp Kiểm Chứng Trích Dẫn',
        model: o.model || parsed.model || DEFAULT_GEMINI_MODEL,
        notRated: false,
        metrics: metrics,
        scores: finalScores,
        overallBand: overallBand,
        summaryVi: String(parsed.summaryVi || fallback.summaryVi).trim(),
        criteriaFeedback: {
          tr: String(cf.tr || cf.ta || fallback.criteriaFeedback.tr).trim(),
          cc: String(cf.cc || fallback.criteriaFeedback.cc).trim(),
          lr: String(cf.lr || fallback.criteriaFeedback.lr).trim(),
          gra: String(cf.gra || fallback.criteriaFeedback.gra).trim()
        },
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
          sanityPassed: sanityAdjustments.length === 0
        },
        gradedAt: Date.now()
      };
    }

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
      grammarFixes: grammarFixes,
      vocabUpgrades: lexicalUpgrades,
      metrics: metrics,
      verification: {
        totalChecked: totalChecked,
        verifiedCount: verifiedCount,
        unverifiedCount: unverifiedCount,
        advisoryCount: advisoryCount,
        groundingRatePct: groundingRatePct,
        status: status,
        sanityAdjustments: sanityAdjustments,
        sanityPassed: sanityAdjustments.length === 0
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
    if (m === DEFAULT_OPENAI_MODEL) return DEFAULT_OPENAI_MODEL;
    if (m === DEFAULT_GEMINI_MODEL) return DEFAULT_GEMINI_MODEL;
    if (/^gpt-/i.test(m)) return DEFAULT_OPENAI_MODEL;
    return DEFAULT_GEMINI_MODEL;
  }

  // Config helpers (safe in both Browser & Node)
  function getConfig() {
    var cfg = { apiKey: '', proxyUrl: DEFAULT_PROXY_URL, judgePasskey: '', model: DEFAULT_GEMINI_MODEL };
    try {
      if (typeof localStorage !== 'undefined') {
        cfg.apiKey = String(localStorage.getItem(STORAGE_KEYS.apiKey) || '').trim();
        var storedProxy = localStorage.getItem(STORAGE_KEYS.proxyUrl);
        cfg.proxyUrl = storedProxy !== null ? String(storedProxy).trim() : DEFAULT_PROXY_URL;
        cfg.judgePasskey = String(localStorage.getItem(STORAGE_KEYS.judgePasskey) || '').trim();
        var rawM = String(localStorage.getItem(STORAGE_KEYS.model) || '').trim();
        cfg.model = normalizeGeminiModel(rawM);
        if (rawM && cfg.model !== rawM) {
          localStorage.setItem(STORAGE_KEYS.model, cfg.model);
        }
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
      if (partial.model !== undefined && partial.model) {
        localStorage.setItem(STORAGE_KEYS.model, String(partial.model).trim());
      }
    } catch (e) {}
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
    var apiKey = String(p.apiKey !== undefined ? p.apiKey : (cfg.apiKey || '')).trim();
    var model = normalizeGeminiModel(p.model || cfg.model || DEFAULT_GEMINI_MODEL);
    var timeoutMs = Number(p.timeoutMs) || 28000;

    if (typeof fetch !== 'function') {
      throw new Error('Môi trường không hỗ trợ fetch.');
    }

    async function invokeProxy(signal, failoverNote) {
      if (!proxyUrl) throw new Error('NO_PROXY_CONFIGURED');
      var headers = { 'Content-Type': 'application/json' };
      if (judgePasskey) headers['X-LP-Judge-Passkey'] = judgePasskey;
      var reqBody = JSON.stringify({
        model: model,
        liveTurn: Boolean(p.liveTurn),
        systemPrompt: p.systemPrompt || '',
        userPrompt: p.userPrompt || '',
        temperature: p.temperature != null ? p.temperature : 0.25,
        maxOutputTokens: p.maxOutputTokens || 2048
      });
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
      var pData = await pRes.json().catch(function () { return {}; });
      if (!pRes.ok) {
        throw new Error(pData.error || ('Proxy HTTP ' + pRes.status));
      }
      return {
        rawText: String(pData.text || pData.content || ''),
        tier: 'proxy',
        tierLabel: failoverNote
          ? 'Tầng 2 · Judge Proxy AI (Tự động chuyển dự phòng từ BYOK)'
          : 'Tầng 2 · Judge Proxy AI + Lớp Kiểm Chứng',
        model: pData.model || model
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
        // Tier 3A: OpenRouter BYOK
        if (/^sk-or-/i.test(apiKey)) {
          var orModel = /gpt-/i.test(model) ? ('openai/' + model.replace(/^openai\//i, '')) : ('google/' + DEFAULT_GEMINI_MODEL);
          var orRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer ' + apiKey,
              'HTTP-Referer': (typeof location !== 'undefined' && location.origin && location.origin !== 'null') ? location.origin : 'https://imizuto.github.io',
              'X-Title': 'LinguaPath AI Verifier'
            },
            body: JSON.stringify({
              model: orModel,
              temperature: p.temperature != null ? p.temperature : 0.25,
              max_tokens: p.maxOutputTokens || 2048,
              response_format: { type: 'json_object' },
              messages: [
                { role: 'system', content: p.systemPrompt || '' },
                { role: 'user', content: p.userPrompt || '' }
              ]
            }),
            signal: controller ? controller.signal : undefined
          });
          var orJson = await orRes.json().catch(function () { return {}; });
          if (!orRes.ok) {
            throw new Error((orJson.error && orJson.error.message) || ('OpenRouter HTTP ' + orRes.status));
          }
          var orText = orJson.choices && orJson.choices[0] && orJson.choices[0].message ? orJson.choices[0].message.content : '';
          return {
            rawText: String(orText || ''),
            tier: 'byok_openrouter',
            tierLabel: 'AI Examiner (OpenRouter) + Kiểm chứng trích dẫn',
            model: orModel
          };
        }

        // Tier 3B: OpenAI Direct BYOK (gpt-6-luna)
        if (/^sk-/i.test(apiKey)) {
          var oaModel = /^gpt-/i.test(model) ? model : DEFAULT_OPENAI_MODEL;
          var oaRes = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer ' + apiKey
            },
            body: JSON.stringify({
              model: oaModel,
              temperature: p.temperature != null ? p.temperature : 0.25,
              max_tokens: p.maxOutputTokens || 2048,
              response_format: { type: 'json_object' },
              messages: [
                { role: 'system', content: p.systemPrompt || '' },
                { role: 'user', content: p.userPrompt || '' }
              ]
            }),
            signal: controller ? controller.signal : undefined
          });
          var oaJson = await oaRes.json().catch(function () { return {}; });
          if (!oaRes.ok) {
            throw new Error((oaJson.error && oaJson.error.message) || ('OpenAI HTTP ' + oaRes.status));
          }
          var oaText = oaJson.choices && oaJson.choices[0] && oaJson.choices[0].message ? oaJson.choices[0].message.content : '';
          return {
            rawText: String(oaText || ''),
            tier: 'byok_openai',
            tierLabel: 'AI Examiner (OpenAI) + Kiểm chứng trích dẫn',
            model: oaModel
          };
        }

        // Tier 3C: Google Gemini BYOK (API key via header, never in URL)
        var candidates = [/gemini-/i.test(model) ? model : DEFAULT_GEMINI_MODEL];
        for (var ci = 0; ci < GEMINI_FALLBACK_CHAIN.length; ci++) {
          if (candidates.indexOf(GEMINI_FALLBACK_CHAIN[ci]) === -1) candidates.push(GEMINI_FALLBACK_CHAIN[ci]);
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
              contents: [{ role: 'user', parts: [{ text: p.userPrompt || '' }] }],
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
              return {
                rawText: String(gText),
                tier: 'byok_gemini',
                tierLabel: 'Tầng 3 · BYOK Gemini + Lớp Kiểm Chứng',
                model: gModel
              };
            }
          }
          lastGeminiErr = new Error((gJson.error && gJson.error.message) || ('Gemini HTTP ' + gRes.status));
          // Stop trying other models if key itself is invalid
          if (gRes.status === 400 && /API_KEY_INVALID|API key not valid/i.test(lastGeminiErr.message)) break;
        }
        throw lastGeminiErr || new Error('Gemini BYOK failed');
      } catch (byokErr) {
        // Automatic seamless failover to Tier 2 Cloudflare Workers AI Proxy!
        if (proxyUrl && !(controller && controller.signal && controller.signal.aborted)) {
          return await invokeProxy(controller ? controller.signal : undefined, true);
        }
        throw byokErr;
      }
    } finally {
      if (timer) clearTimeout(timer);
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
    var minWords = Number(p.minWords) || (isTask1 ? 150 : 250);
    var localReport = buildDeterministicWritingReport(essayText, { taskType: isTask1 ? 'task1' : 'task2', minWords: minWords });

    if (o.mode === 'local' || localReport.notRated) {
      return localReport;
    }

    var cfg = getConfig();
    var hasRemote = Boolean((o.apiKey || cfg.apiKey) || (o.proxyUrl || cfg.proxyUrl));
    if (!hasRemote) {
      return Object.assign({}, localReport, {
        fallbackReason: 'Chưa cấu hình Proxy hoặc API Key cá nhân — đang dùng kết quả Kiểm định Định lượng Tầng 1 (0ms).'
      });
    }

    var systemPrompt = [
      'You are a Senior Certified IELTS Writing Examiner grading strictly on the official 1.0–9.0 scale (0.5 increments). NEVER be overly generous or inflate weak writing.',
      'STRICT CALIBRATION ANCHORS: Band 3.5–4.0 = frequent basic A1/A2 errors (subject-verb agreement like "government need / it have / rain come", wrong quantifiers like "many money / many tree", missing articles, basic repetitive words like "good / bad / big") causing noticeable strain; Band 5.0 = noticeable errors but mostly accurate simple sentences and clearer control; Band 6.0 = mix of simple and complex sentences with occasional errors; Band 7.0+ = frequent error-free complex sentences, precise academic lexis, clear academic register.',
      'CRITICAL ANTI-HALLUCINATION RULE: Every item in grammarFixes[].evidenceQuote and lexicalUpgrades[].evidenceQuote MUST be copied VERBATIM (exact substring) from the student essay. Never invent or paraphrase quotes.',
      'Respond ONLY in valid JSON with exact keys:',
      '{"scores":{"tr":5.0,"cc":5.0,"lr":5.0,"gra":4.5},"summaryVi":"2-3 concise Vietnamese sentences","criteriaFeedback":{"tr":"Vietnamese","cc":"Vietnamese","lr":"Vietnamese","gra":"Vietnamese"},"strengths":["Vietnamese"],"improvements":["Vietnamese"],"grammarFixes":[{"evidenceQuote":"exact phrase from essay","corrected":"fixed phrase","noteVi":"Vietnamese explanation"}],"lexicalUpgrades":[{"evidenceQuote":"exact weak phrase from essay","upgrade":"Band 7.5+ academic alternative","meaningVi":"Vietnamese meaning"}]}'
    ].join(' ');

    var userPrompt = JSON.stringify({
      taskType: isTask1 ? 'IELTS Academic Writing Task 1' : 'IELTS Writing Task 2',
      minWords: minWords,
      prompt: String(p.prompt || '').slice(0, 900),
      deterministicMetrics: {
        wordCount: localReport.metrics.wordCount,
        paragraphCount: localReport.metrics.paragraphCount,
        avgSentenceLength: localReport.metrics.avgSentenceLength,
        awlAcademicWordCount: localReport.metrics.awlCount,
        complexSentenceRatioPct: localReport.metrics.complexSentenceRatioPct
      },
      studentEssay: essayText.slice(0, 6000)
    });

    try {
      var net = await callLlmJson({
        apiKey: o.apiKey || cfg.apiKey,
        proxyUrl: o.proxyUrl || cfg.proxyUrl,
        judgePasskey: o.judgePasskey || cfg.judgePasskey,
        model: o.model || cfg.model,
        systemPrompt: systemPrompt,
        userPrompt: userPrompt,
        temperature: 0.25,
        maxOutputTokens: 2400
      });
      return verifyLlmRubricResponse(net.rawText, essayText, {
        skill: 'writing',
        taskType: isTask1 ? 'task1' : 'task2',
        minWords: minWords,
        metrics: localReport.metrics,
        source: net.tier,
        tierLabel: net.tierLabel,
        model: net.model
      });
    } catch (err) {
      return Object.assign({}, localReport, {
        source: 'deterministic_fallback',
        tierLabel: 'Tầng 1 · Dự phòng Định lượng (0ms)',
        fallbackReason: (err && err.message) ? err.message : 'Lỗi kết nối AI'
      });
    }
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

    return '<div class="lp-v-report">'
      + '  <div class="lp-v-tier-bar">'
      + '    <span class="lp-v-tier-tag">' + svgIcon('shield-check', 13) + '<span>' + escHtml(report.tierLabel || 'Kiểm định 3 tầng') + '</span></span>'
      + '    <span class="lp-v-model-tag">' + escHtml(report.model || '') + '</span>'
      + '  </div>'
      + fallbackBanner
      + renderVerificationStripHtml(v, m, { skill: 'writing' })
      + '  <div class="lp-v-summary">' + escHtml(report.summaryVi || '') + '</div>'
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
      'html.dark .lp-v-advisory{color:#60a5fa;}'
    ].join('');
    document.head.appendChild(style);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', injectSharedStyles);
    } else {
      injectSharedStyles();
    }
  }

  return {
    version: '1.0.0',
    STORAGE_KEYS: STORAGE_KEYS,
    roundIeltsBand: roundIeltsBand,
    normalizeForMatch: normalizeForMatch,
    verifyQuoteInSource: verifyQuoteInSource,
    analyzeDeterministicMetrics: analyzeDeterministicMetrics,
    applyWritingBandSanityGuard: applyWritingBandSanityGuard,
    buildDeterministicWritingReport: buildDeterministicWritingReport,
    verifyLlmRubricResponse: verifyLlmRubricResponse,
    verifyPastedFeedbackText: verifyPastedFeedbackText,
    evaluateWritingHybrid: evaluateWritingHybrid,
    callLlmJson: callLlmJson,
    getConfig: getConfig,
    saveConfig: saveConfig,
    renderQuoteBadgeHtml: renderQuoteBadgeHtml,
    renderVerificationStripHtml: renderVerificationStripHtml,
    renderWritingReportHtml: renderWritingReportHtml,
    injectSharedStyles: injectSharedStyles
  };
});
