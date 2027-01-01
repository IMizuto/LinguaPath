import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { afterEach, mock, test } from 'node:test';
import { runInNewContext } from 'node:vm';

const require = createRequire(import.meta.url);
const LPAIVerifier = require('./lp-ai-verifier.js');

afterEach(() => {
  mock.restoreAll();
});

test('getOfficialBandDescriptor returns IELTS 2023+ descriptors for TA/TR, CC, LR, GRA across Bands 4-9', () => {
  for (const band of [4, 5, 6, 7, 8, 9]) {
    const ta = LPAIVerifier.getOfficialBandDescriptor('tr', band, 'task1');
    assert.equal(ta.key, 'ta');
    assert.equal(ta.bandInt, band);
    assert.equal(ta.labelEn, 'Task Achievement');
    assert.ok(ta.descriptorEn.length > 40);

    const tr = LPAIVerifier.getOfficialBandDescriptor('tr', band, 'task2');
    assert.equal(tr.key, 'tr');
    assert.equal(tr.labelEn, 'Task Response');
    assert.ok(tr.descriptorEn.length > 40);

    for (const crit of ['cc', 'lr', 'gra']) {
      const desc = LPAIVerifier.getOfficialBandDescriptor(crit, band, 'task2');
      assert.equal(desc.key, crit);
      assert.equal(desc.bandInt, band);
      assert.ok(desc.descriptorEn.length > 40);
    }
  }
  const half = LPAIVerifier.getOfficialBandDescriptor('lr', 7.5, 'task1');
  assert.equal(half.bandInt, 7);
  assert.equal(half.nextBandInt, 8);
  assert.equal(half.isHalfBand, true);
});

test('locateQuoteInSource returns accurate start/end offsets for exact, smart-quote, and fuzzy matches while rejecting hallucinations', () => {
  const essay = 'Overall, this cyclical process comprises eight distinct stages. In addition, the salmon’s journey—across estuaries—remains vital.';

  const exact = LPAIVerifier.locateQuoteInSource('eight distinct stages', essay);
  assert.equal(exact.verified, true);
  assert.equal(exact.matchType, 'exact');
  assert.equal(essay.slice(exact.start, exact.end), 'eight distinct stages');

  const smartQuote = LPAIVerifier.locateQuoteInSource("the salmon's journey", essay);
  assert.equal(smartQuote.verified, true);
  assert.equal(essay.slice(smartQuote.start, smartQuote.end), 'the salmon’s journey');

  const fuzzy = LPAIVerifier.locateQuoteInSource('cyclical proceses comprises', essay);
  assert.equal(fuzzy.verified, true);
  assert.equal(fuzzy.matchType, 'fuzzy');
  assert.ok(fuzzy.start >= 0 && fuzzy.end > fuzzy.start);
  assert.equal(essay.slice(fuzzy.start, fuzzy.end), 'cyclical process comprises');

  const hallucinated = LPAIVerifier.locateQuoteInSource('massive industrial factories polluted rivers', essay);
  assert.equal(hallucinated.verified, false);
  assert.equal(hallucinated.matchType, 'unverified_hallucination');
  assert.equal(hallucinated.start, -1);
  assert.equal(hallucinated.end, -1);

  const advisory = LPAIVerifier.verifyQuoteInSource('(Tổng thể bài viết)', essay);
  assert.equal(advisory.verified, true);
  assert.equal(advisory.isAdvisory, true);
  assert.equal(advisory.start, -1);
});

test('Band Sanity Guard calibrates weak, short/no-overview, Band 7.5-8.0 minor-tip, and Band 8.0+ essays accurately', () => {
  // 1. Weak Band 3.5-4.5 essay with heavy basic grammar errors
  const weakEssay = [
    'Nowadays peoples has big problem in city because government need many money to build good road.',
    'When city is dirty, it have many problem and people is not happy.',
    'Although weather is bad, but children goes to school every day and society need to help.',
    'In addition, technology come fast and student lack of skill for better future.'
  ].join(' ');
  const weakReport = LPAIVerifier.buildDeterministicWritingReport(weakEssay, { taskType: 'task2', minWords: 250 });
  assert.equal(weakReport.schemaVersion, 2);
  assert.ok(weakReport.overallBand <= 5.0, `Expected weak essay <= 5.0, got ${weakReport.overallBand}`);
  assert.ok(weakReport.priorityAlerts.length > 0);

  // 2. Short Task 1 without Overview and single paragraph
  const shortTask1 = 'The chart shows the percentage of households using renewable energy between 2010 and 2020. In 2010, solar power stood at 12% and wind energy accounted for 18%. By 2015, solar rose to 25% while wind reached 30%. In 2020, solar climbed further to 42% and wind increased to 48%, whereas coal dropped to 10%.';
  const shortT1Report = LPAIVerifier.buildDeterministicWritingReport(shortTask1, { taskType: 'task1', minWords: 150 });
  assert.ok(shortT1Report.scores.tr <= 6.0, `Expected missing-overview short Task 1 TA <= 6.0, got ${shortT1Report.scores.tr}`);
  assert.ok(shortT1Report.scores.cc <= 6.0, `Expected 1-paragraph Task 1 CC <= 6.0, got ${shortT1Report.scores.cc}`);

  // 3. Clean Band 7.5-8.0 essay (>= 150 words) with 2 minor style tips must NOT be capped at 6.5
  const strongEssay = [
    'The diagram illustrates the natural life cycle of a salmon, tracing its biological development from a fertilised egg to a mature adult fish across three aquatic habitats.',
    '',
    'Overall, this cyclical process comprises seven distinct stages occurring sequentially in the upper river, the estuary, and the open ocean, before adult salmon return to freshwater to spawn.',
    '',
    'Initially, adult salmon lay eggs among small stones and reeds in the upper river, where incubation takes place over several months prior to emergence. Once hatched, the young fry remain in freshwater for rearing, gradually feeding and developing the strength required to migrate downstream toward coastal waters.',
    '',
    'Subsequently, the juvenile fish enter the estuary for gradual physiological adaptation before heading out to the open ocean. In marine waters, they spend an extended period undergoing substantial growth and maturation. Eventually, fully grown salmon swim back through the estuary and return to their original river spawning grounds, thereby completing the biological cycle.'
  ].join('\n');

  const verifiedBand75 = LPAIVerifier.verifyLlmRubricResponse({
    scores: { tr: 7, cc: 8, lr: 8, gra: 8 },
    summaryVi: 'Bài viết trình bày mạch lạc và kiểm soát tốt câu phức.',
    criteriaIssues: {
      tr: [{ evidenceQuote: 'seven distinct stages', fix: 'nine distinct stages', reasonVi: 'Cần đối chiếu đúng nhãn.', howToFixVi: 'Đếm kỹ nhãn trên hình.', severity: 'minor' }],
      cc: [],
      lr: [{ evidenceQuote: 'mature adult fish', fix: 'adult fish', reasonVi: 'Hơi dư từ.', howToFixVi: 'Rút gọn cụm từ.', severity: 'minor' }],
      gra: [
        { evidenceQuote: 'where incubation takes place over several months prior to emergence', fix: 'where they incubate for several months prior to emergence', reasonVi: 'Có thể diễn đạt tự nhiên hơn.', howToFixVi: 'Thử mệnh đề chủ động.', severity: 'minor' },
        { evidenceQuote: 'thereby completing the biological cycle', fix: 'completing the biological cycle', reasonVi: 'Cụm phân từ gọn hơn.', howToFixVi: 'Bỏ thereby nếu muốn ngắn gọn.', severity: 'minor' }
      ]
    }
  }, strongEssay, { taskType: 'task1', minWords: 150 });

  assert.equal(verifiedBand75.scores.gra, 8);
  assert.equal(verifiedBand75.overallBand, 7.5);
  assert.equal(verifiedBand75.verification.sanityPassed, true);

  const verifiedBand8 = LPAIVerifier.verifyLlmRubricResponse({
    scores: { tr: 8, cc: 8, lr: 8, gra: 8 },
    summaryVi: 'Bài viết trình bày mạch lạc và kiểm soát tốt câu phức.',
    criteriaIssues: {
      tr: [],
      cc: [],
      lr: [{ evidenceQuote: 'mature adult fish', fix: 'adult fish', reasonVi: 'Hơi dư từ.', howToFixVi: 'Rút gọn cụm từ.', severity: 'minor' }],
      gra: [
        { evidenceQuote: 'where incubation takes place over several months prior to emergence', fix: 'where they incubate for several months prior to emergence', reasonVi: 'Có thể diễn đạt tự nhiên hơn.', howToFixVi: 'Thử mệnh đề chủ động.', severity: 'minor' }
      ]
    }
  }, strongEssay, { taskType: 'task1', minWords: 150 });

  assert.equal(verifiedBand8.scores.gra, 8);
  assert.equal(verifiedBand8.overallBand, 8.0);
  assert.equal(verifiedBand8.verification.sanityPassed, true);

  // 4. Clean Band 8.0+ Task 2 (>= 250 words) offline evaluation >= 6.5 without unfair caps
  const cleanTask2 = [
    'In contemporary society, governments face an ongoing dilemma regarding whether public expenditure should prioritize urban infrastructure or environmental conservation. While both sectors are essential for sustainable national development, I believe that a balanced investment strategy is indispensable so that economic expansion does not come at the expense of ecological stability.',
    '',
    'On the one hand, reliable transportation networks and resilient drainage systems are fundamental for economic productivity and public convenience. When metropolitan areas allocate funding to modern rail corridors, arterial highways, and flood-resistant roads, businesses can distribute goods more efficiently and commuters experience significantly fewer daily disruptions. Moreover, well-maintained public infrastructure attracts foreign investment, generates employment opportunities, and improves access to healthcare facilities and educational institutions across rapidly expanding urban districts.',
    '',
    'On the other hand, neglecting ecological preservation generates severe long-term consequences that ultimately undermine urban prosperity. Rising global temperatures, degraded air quality, and extreme weather events disproportionately burden municipal healthcare budgets and deteriorate overall living standards for vulnerable communities. Furthermore, once natural ecosystems, urban green spaces, or watershed forests are destroyed, restoring their biodiversity and carbon-absorption capacity becomes extraordinarily costly and sometimes impossible within a single generation.',
    '',
    'In conclusion, although infrastructure development remains vital for immediate economic competitiveness, sustainable urban planning must integrate environmental protection alongside physical construction. By enforcing green building regulations and investing in clean public transit, policymakers can ensure that modern cities remain both prosperous and genuinely livable for future generations.'
  ].join('\n');
  const t2Det = LPAIVerifier.buildDeterministicWritingReport(cleanTask2, { taskType: 'task2', minWords: 250 });
  assert.ok(t2Det.overallBand >= 6.5, `Expected clean Band 8 Task 2 offline score >= 6.5, got ${t2Det.overallBand}`);
  assert.equal(t2Det.verification.sanityPassed, true);
});

test('verifyLlmRubricResponse validates Schema v2 fields, synthesizes v1 compatibility, and preserves Speaking branch', () => {
  const essay = [
    'The chart compares renewable energy production across three countries between 2010 and 2020.',
    '',
    'Overall, solar power experienced the steepest rise over the decade, whereas hydro output remained relatively stable.',
    '',
    'In 2010, solar generation stood at 10 percent and rose steadily to 45 percent by 2020. By contrast, wind energy increased moderately from 15 percent to 28 percent.',
    '',
    'Meanwhile, hydroelectric output fluctuated slightly around 30 percent throughout the period.'
  ].join('\n');

  const report = LPAIVerifier.verifyLlmRubricResponse({
    scores: { tr: 7.0, cc: 7.5, lr: 7.0, gra: 7.5 },
    chartReadingVi: 'Biểu đồ cột so sánh sản lượng điện tái tạo tại ba quốc gia giai đoạn 2010–2020 theo đơn vị phần trăm.',
    summaryVi: 'Bài viết có Overview rõ và nhóm số liệu hợp lý. Cần đa dạng hơn động từ mô tả tăng trưởng.',
    priorityAlerts: [{ severity: 'major', criterion: 'LR', titleVi: 'Lặp động từ tăng trưởng', detailVi: 'Cần thay đổi cấu trúc diễn đạt xu hướng tăng.' }],
    criteriaFeedback: {
      tr: 'Đáp ứng tốt yêu cầu đề bài và có Overview rõ ràng.',
      cc: 'Chia 4 đoạn hợp lý, chuyển ý mượt mà.',
      lr: 'Từ vựng mô tả số liệu khá chính xác nhưng còn lặp nhẹ.',
      gra: 'Câu phức kiểm soát tốt, ít lỗi.'
    },
    nextBandTips: {
      tr: 'Bổ sung so sánh chênh lệch tuyệt đối giữa các quốc gia.',
      cc: 'Dùng thêm phép quy chiếu danh từ thay vì lặp từ nối đầu đoạn.',
      lr: 'Đa dạng hóa cụm danh từ hóa xu hướng tăng.',
      gra: 'Kết hợp thêm câu bị động và mệnh đề quan hệ không xác định.'
    },
    criteriaIssues: {
      tr: [],
      cc: [{ evidenceQuote: 'By contrast,', fix: 'Similarly,', reasonVi: 'Hai số liệu đều tăng nên không đối lập.', howToFixVi: 'Đổi từ nối sang hướng tương đồng.', severity: 'major' }],
      lr: [{ evidenceQuote: 'rose steadily', fix: 'witnessed a pronounced surge', reasonVi: 'Cách dùng động từ còn đơn giản.', howToFixVi: 'Dùng cấu trúc danh từ hóa.', severity: 'minor' }],
      gra: [{ evidenceQuote: 'solar generation stood at 10 percent', fix: 'solar generation accounted for 10%', reasonVi: 'Có thể nén cụm đơn vị gọn hơn.', howToFixVi: 'Dùng ký hiệu % thống nhất.', severity: 'minor' }]
    },
    sentenceUpgrades: [{
      evidenceQuote: 'solar power experienced the steepest rise over the decade',
      upgradedSentence: 'solar power recorded the most pronounced expansion over the ten-year period',
      targetBand: 8.0,
      techniqueVi: 'Nâng cấp collocation học thuật.'
    }],
    vocabTable: [{ word: 'pronounced expansion', pos: '(n.phr)', band: '8.0', meaningVi: 'sự mở rộng rõ rệt', replaceFrom: 'steepest rise', exampleEn: 'Solar recorded a pronounced expansion.' }],
    upgradedEssay: 'The chart compares renewable energy output.\n\nOverall, solar surged.'
  }, essay, { taskType: 'task1', minWords: 150, visionUsed: true, quota: { limit: 5, remaining: 4 } });

  assert.equal(report.schemaVersion, 2);
  assert.equal(report.visionUsed, true);
  assert.equal(report.quota.remaining, 4);
  assert.match(report.chartReadingVi, /Biểu đồ cột/);
  assert.equal(report.criteriaIssues.cc[0].verified, true);
  assert.equal(report.criteriaIssues.lr[0].verified, true);
  assert.equal(report.sentenceUpgrades[0].verified, true);
  assert.equal(report.vocabTable[0].word, 'pronounced expansion');
  assert.ok(report.grammarFixes.length >= 1);
  assert.ok(report.lexicalUpgrades.length >= 1);
  assert.equal(report.verification.groundingRatePct, 100);

  // Speaking compatibility check
  const spVerify = LPAIVerifier.verifyLlmRubricResponse({
    scores: { fc: 7.0, lr: 7.0, gra: 7.0, pr: 6.5 },
    grammarFixes: [{ evidenceQuote: 'solar generation stood at 10 percent', corrected: 'solar generation accounted for 10%', noteVi: 'ok' }],
    vocabUpgrades: [{ evidenceQuote: 'rose steadily', upgrade: 'surged steadily', meaningVi: 'tăng' }]
  }, essay, { skill: 'speaking', evidence: { caps: { fc: 8, lr: 8, gra: 8, pr: 8 } } });
  assert.equal(spVerify.grammarFixes[0].verified, true);
  assert.equal(spVerify.vocabUpgrades[0].verified, true);
});

test('evaluateWritingHybrid routes full essays via writing_grade, micro-drills via llm, handles 429, and fetches quota_status', async () => {
  const calls = [];
  mock.method(globalThis, 'fetch', async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, headers: init.headers, body });
    if (body.action === 'quota_status') {
      return Response.json({
        ok: true,
        judgeMode: false,
        quotas: { writing: { used: 1, limit: 5, remaining: 4, period: '24h' } }
      });
    }
    if (body.action === 'writing_grade' && body.userPrompt.includes('TRIGGER_429')) {
      return Response.json(
        { error: 'Rate limit exceeded', code: 'RATE_LIMITED', quota: { used: 5, limit: 5, remaining: 0, retryAfterSec: 3600 } },
        { status: 429, headers: { 'Retry-After': '3600' } }
      );
    }
    return Response.json({
      text: JSON.stringify({
        scores: { tr: 7.0, cc: 7.0, lr: 7.0, gra: 7.0 },
        chartReadingVi: 'Đọc biểu đồ thành công.',
        summaryVi: 'Tốt.',
        criteriaFeedback: { tr: 'Tốt', cc: 'Tốt', lr: 'Tốt', gra: 'Tốt' },
        criteriaIssues: { tr: [], cc: [], lr: [], gra: [] },
        sentenceUpgrades: [],
        vocabTable: [],
        upgradedEssay: 'Upgraded.'
      }),
      model: 'gemini-3.5-flash-lite',
      visionUsed: Boolean(body.chartImage),
      quota: { used: 1, limit: 5, remaining: 4, period: '24h' }
    });
  });

  const fullEssay = new Array(160).fill('word').join(' ') + '. Overall, growth increased steadily by 20%.';
  const t1Res = await LPAIVerifier.evaluateWritingHybrid({
    essayText: fullEssay,
    prompt: 'Describe chart',
    taskType: 'task1',
    minWords: 150,
    chartImage: { mimeType: 'image/webp', base64: 'QUJDRA==' }
  }, { proxyUrl: 'https://proxy.test/', apiKey: '' });

  assert.equal(calls[0].headers['X-LP-Action'], 'writing_grade');
  assert.equal(calls[0].body.action, 'writing_grade');
  assert.equal(calls[0].body.chartImage.mimeType, 'image/webp');
  assert.equal(t1Res.visionUsed, true);
  assert.equal(t1Res.quota.remaining, 4);

  const drillText = new Array(65).fill('word').join(' ') + '.';
  await LPAIVerifier.evaluateWritingHybrid({
    essayText: drillText,
    prompt: 'Micro drill',
    taskType: 'task2',
    minWords: 60
  }, { proxyUrl: 'https://proxy.test/', apiKey: '' });
  assert.equal(calls[1].body.action, undefined);
  assert.equal(calls[1].headers['X-LP-Action'], undefined);

  const limitedRes = await LPAIVerifier.evaluateWritingHybrid({
    essayText: fullEssay,
    prompt: 'TRIGGER_429',
    taskType: 'task1',
    minWords: 150
  }, { proxyUrl: 'https://proxy.test/', apiKey: '' });
  assert.equal(limitedRes.rateLimited, true);
  assert.equal(limitedRes.quota.remaining, 0);
  assert.match(limitedRes.fallbackReason, /5 lượt/);

  const qStatus = await LPAIVerifier.fetchProxyQuotaStatus({ proxyUrl: 'https://proxy.test/' });
  assert.equal(qStatus.quotas.writing.remaining, 4);

  const copyPrompt = LPAIVerifier.buildWritingCopyPrompt({
    taskType: 'task1',
    prompt: 'Chart prompt',
    essayText: 'Sample user text'
  });
  assert.match(copyPrompt, /Task Achievement/);
  assert.match(copyPrompt, /Cách bạn đọc biểu đồ/);
});

test('getOfficialSpeakingBandDescriptor & Speaking v2 criteriaIssues verification preserve v1 compatibility', () => {
  for (const band of [4, 5, 6, 7, 8, 9]) {
    for (const crit of ['fc', 'lr', 'gra', 'pr']) {
      const d = LPAIVerifier.getOfficialSpeakingBandDescriptor(crit, band);
      assert.equal(d.key, crit);
      assert.equal(d.bandInt, band);
      assert.ok(d.descriptorEn.length > 25);
    }
  }

  const transcript = 'Well, to be honest, I really enjoy living in Hanoi because people is friendly and the food is very good. Whenever I have free time, I go for a walk.';
  const spV2 = LPAIVerifier.verifyLlmRubricResponse({
    scores: { fc: 6.5, lr: 6.5, gra: 6.0, pr: 6.5 },
    criteriaIssues: {
      fc: [{ evidenceQuote: 'Well, to be honest,', fix: 'Keep natural pacing', reasonVi: 'Khởi đầu tự nhiên nhưng nên mở rộng lý do sâu hơn.', howToFixVi: 'Thêm 1 ví dụ cụ thể.', severity: 'minor' }],
      lr: [{ evidenceQuote: 'food is very good', fix: 'cuisine is remarkably diverse', reasonVi: 'Tính từ còn đơn giản.', howToFixVi: 'Dùng cụm tính từ C1.', severity: 'minor' }],
      gra: [{ evidenceQuote: 'people is friendly', fix: 'people are hospitable', reasonVi: 'Sai chia động từ số nhiều với people.', howToFixVi: 'Đổi is thành are.', severity: 'major' }],
      pr: []
    },
    sentenceUpgrades: [{
      evidenceQuote: 'the food is very good',
      upgradedSentence: 'the street food scene is remarkably vibrant and affordable',
      targetBand: 8.0,
      techniqueVi: 'Dùng collocation tự nhiên cho Speaking.'
    }],
    vocabTable: [{ word: 'hospitable', pos: '(adj)', band: '7.5', meaningVi: 'hiếu khách', replaceFrom: 'friendly', exampleEn: 'Local residents are genuinely hospitable.' }],
    improvedSample: 'To be honest, what draws me to Hanoi most is how genuinely hospitable the locals are and how vibrant the street food culture feels.'
  }, transcript, { skill: 'speaking', evidence: { caps: { fc: 8, lr: 8, gra: 8, pr: 8 } } });

  assert.equal(spV2.schemaVersion, 2);
  assert.equal(spV2.criteriaIssues.gra[0].verified, true);
  assert.equal(transcript.slice(spV2.criteriaIssues.gra[0].start, spV2.criteriaIssues.gra[0].end), 'people is friendly');
  assert.equal(spV2.criteriaIssues.lr[0].verified, true);
  assert.equal(spV2.sentenceUpgrades[0].verified, true);
  assert.equal(spV2.vocabTable[0].word, 'hospitable');
  assert.ok(spV2.improvedSample.includes('hospitable'));
  assert.equal(spV2.verification.groundingRatePct, 100);
});

test('IELTS Writing scoring math floors half bands and avoids double rounding on full tests', () => {
  assert.equal(LPAIVerifier.floorHalfBand(7.0), 7.0);
  assert.equal(LPAIVerifier.floorHalfBand(7.25), 7.0);
  assert.equal(LPAIVerifier.floorHalfBand(7.5), 7.5);
  assert.equal(LPAIVerifier.floorHalfBand(7.75), 7.5);
  assert.equal(LPAIVerifier.floorHalfBand(7.9999999999), 8.0);
  assert.equal(LPAIVerifier.roundWritingCriterionBand(7.4), 7);
  assert.equal(LPAIVerifier.roundWritingCriterionBand(7.6), 8);
  assert.equal(LPAIVerifier.roundWritingCriterionBand(7.5, { allowHalf: true }), 7.5);
  assert.equal(LPAIVerifier.roundIeltsOverallBand(6.25), 6.5);
  assert.equal(LPAIVerifier.roundIeltsOverallBand(6.75), 7.0);

  assert.equal(LPAIVerifier.computeWritingTaskBand({ tr: 7, cc: 7, lr: 7, gra: 7 }), 7.0);
  assert.equal(LPAIVerifier.computeWritingTaskBand({ tr: 7, cc: 7, lr: 7, gra: 8 }), 7.0);
  assert.equal(LPAIVerifier.computeWritingTaskBand({ tr: 7, cc: 7, lr: 8, gra: 8 }), 7.5);
  assert.equal(LPAIVerifier.computeWritingTaskBand({ tr: 7, cc: 8, lr: 8, gra: 8 }), 7.5);
  assert.equal(LPAIVerifier.computeWritingTaskBand({ tr: 8, cc: 8, lr: 8, gra: 8 }), 8.0);
  assert.equal(
    LPAIVerifier.computeWritingTaskBand({ tr: 7.5, cc: 8.0, lr: 7.5, gra: 8.0 }, { wholeCriteria: false }),
    7.5
  );

  // Full Test anti-double-rounding: T1(7,7,7,8)=29 + 2*T2(7,8,8,8)=62 => 91/12 = 7.5833 => 7.5 (not 7.0!)
  const fullNoDoubleRound = LPAIVerifier.computeFullWritingBand(
    { bandTR: 7, bandCC: 7, bandLR: 7, bandGRA: 8, bandOverall: '7.0' },
    { bandTR: 7, bandCC: 8, bandLR: 8, bandGRA: 8, bandOverall: '7.5' }
  );
  assert.equal(fullNoDoubleRound.method, 'criteria_8');
  assert.equal(fullNoDoubleRound.overall, 7.5);
  assert.equal(fullNoDoubleRound.task1Band, 7.0);
  assert.equal(fullNoDoubleRound.task2Band, 7.5);

  const full65 = LPAIVerifier.computeFullWritingBand(
    { tr: 6, cc: 6, lr: 6, gra: 6 },
    { tr: 7, cc: 7, lr: 7, gra: 7 }
  );
  assert.equal(full65.overall, 6.5);

  const fallbackTask2 = LPAIVerifier.computeFullWritingBand(
    { bandOverall: '6.0' },
    { bandOverall: '6.5' }
  );
  assert.equal(fallbackTask2.method, 'task_2');
  assert.equal(fallbackTask2.overall, 6.0);

  const fallback65 = LPAIVerifier.computeFullWritingBand(
    { bandOverall: '6.0' },
    { bandOverall: '7.0' }
  );
  assert.equal(fallback65.overall, 6.5);
});

test('stripThinkingTags, 3-phase prompt builders, and 4 post-checks enforce quality', () => {
  const withThink = '<think>Internal reasoning step\ncheck rubric</think>{"ok":true}';
  assert.equal(LPAIVerifier.stripThinkingTags(withThink), '{"ok":true}');

  const chartPrompt = LPAIVerifier.buildWritingChartPrompt({ prompt: 'Salmon life cycle' });
  const scorePrompt = LPAIVerifier.buildWritingScorePrompt('task1');
  const upgradePrompt = LPAIVerifier.buildWritingUpgradePrompt('task1');
  assert.match(chartPrompt, /chartReadingVi/);
  assert.match(scorePrompt, /WHOLE INTEGER BANDS/);
  assert.match(upgradePrompt, /TASK 1 STRICT BOUNDARY/);

  // Test post-checks on Task 2: duplicate vocabTable filtering, nextBandTips N+1 normalization, missing-evidence advisory
  const t2Essay = [
    'While some people argue that staying in a single position throughout one’s career brings valuable stability, others contend that switching jobs yields greater advantages for individuals, companies, and society as a whole. Although long-term loyalty offers undeniable security, I believe that periodic career transitions are ultimately more beneficial in a rapidly evolving economy.',
    '',
    'Advocates of career longevity highlight financial predictability and deep institutional expertise. When employees stay with one organization for decades, they master the nuances of company operations, avoid unnecessary disruption, and maintain consistent workflow standards across teams. From an employer perspective, low turnover preserves institutional knowledge and eliminates substantial recruitment and onboarding costs. However, remaining in one static environment can gradually foster groupthink, reduce creative problem-solving, and limit long-term operational efficiency when market conditions shift rapidly.',
    '',
    'Nevertheless, changing jobs strategically accelerates upward mobility and exposes professionals to diverse working cultures, modern tools, and demanding client expectations. For individuals, transitioning to a new role often prevents professional stagnation and brings faster salary progression than internal promotions typically allow. For companies, recruiting external talent injects fresh perspectives, transfers proven best practices across industries, and strengthens organizational resilience. On a societal level, a fluid labor market ensures that skilled workers migrate efficiently from declining sectors toward emerging industries such as clean energy and artificial intelligence, stimulating sustainable economic dynamism.',
    '',
    'In conclusion, although staying in one job provides comfort and operational continuity, the drawbacks of stagnation outweigh these perks. Encouraging responsible job mobility empowers workers to reach their potential while helping businesses innovate and remain competitive.'
  ].join('\n');

  const t2Report = LPAIVerifier.verifyLlmRubricResponse(
    '<think>checking</think>' + JSON.stringify({
      scores: { tr: 7, cc: 6, lr: 8, gra: 7 },
      overallBand: 7.5,
      summaryVi: 'Bài viết lập luận rõ ràng.',
      criteriaFeedback: {
        tr: 'Ý tưởng đầy đủ nhưng có thể đào sâu ví dụ hơn.',
        cc: 'Cấu trúc rõ nhưng liên kết giữa một số câu còn hơi máy móc.',
        lr: 'Từ vựng học thuật chính xác và tự nhiên.',
        gra: 'Câu phức đa dạng.'
      },
      nextBandTips: {
        tr: 'Để đạt được band 8.0, hãy mở rộng thêm ví dụ thực tế.',
        cc: 'Để đạt được band 6.5, cần đa dạng phương tiện liên kết.',
        lr: 'Để đạt được band 9.0, duy trì sự tự nhiên.',
        gra: 'Để đạt được band 8.0, tăng độ chính xác dấu câu.'
      },
      criteriaIssues: {
        tr: [{ evidenceQuote: 'greater advantages', fix: 'tangible benefits', reasonVi: 'Hơi chung chung.', howToFixVi: 'Cụ thể hóa.', severity: 'minor' }],
        cc: [],
        lr: [],
        gra: [{ evidenceQuote: 'stay for decades', fix: 'remain with one employer for decades', reasonVi: 'Cụm ngắn.', howToFixVi: 'Mở rộng.', severity: 'minor' }]
      },
      vocabTable: [
        { word: 'nuances', pos: '(n)', band: '8.0', meaningVi: 'sắc thái', replaceFrom: 'details', exampleEn: 'Nuances matter.' },
        { word: 'groupthink', pos: '(n)', band: '8.0', meaningVi: 'tư duy nhóm', replaceFrom: 'consensus', exampleEn: 'Avoid groupthink.' },
        { word: 'operational efficiency', pos: '(phrase)', band: '8.0', meaningVi: 'hiệu suất', replaceFrom: 'productivity', exampleEn: 'Improve operational efficiency.' },
        { word: 'career stagnation', pos: '(n.phr)', band: '8.0', meaningVi: 'sự trì trệ nghề nghiệp', replaceFrom: 'slow progress', exampleEn: 'Job mobility prevents career stagnation.' }
      ],
      upgradedEssay: 'Paragraph 1.\n\nParagraph 2.'
    }),
    t2Essay,
    { taskType: 'task2', minWords: 250 }
  );

  // Overall (7+6+8+7)/4 = 7.0; reportedOverall 7.5 adjusted to 7.0
  assert.equal(t2Report.overallBand, 7.0);
  assert.equal(t2Report.verification.scoringMethod, 'ielts_writing_floor_half');
  // Duplicate vocab filtered: nuances, groupthink, operational efficiency => 3 filtered, only career stagnation remains
  assert.equal(t2Report.verification.filteredDuplicateVocabCount, 3);
  assert.deepEqual(t2Report.vocabTable.map(v => v.word), ['career stagnation']);
  // nextBandTips for CC (score 6) normalized from "band 8.0" -> "Band 7"
  assert.match(t2Report.nextBandTips.cc, /Band 7/);
  assert.doesNotMatch(t2Report.nextBandTips.cc, /band 8/i);
  // Missing evidence on CC (score 6 <= 7 with 0 issues) flagged + advisory synthesized
  assert.ok(t2Report.verification.missingEvidenceCriteria.includes('CC'));
  assert.equal(t2Report.criteriaIssues.cc.length, 1);
  assert.equal(t2Report.criteriaIssues.cc[0].isAdvisory, true);

  // Test Task 1 rewrite speculation guard
  const t1Essay = 'The diagram shows the life cycle of a salmon.\n\nOverall, there are nine stages.\n\nFirst, eggs hatch in the river.\n\nFinally, adult fish return to spawn.';
  const t1Report = LPAIVerifier.verifyLlmRubricResponse({
    scores: { tr: 7, cc: 7, lr: 7, gra: 7 },
    criteriaIssues: {
      tr: [{ evidenceQuote: 'nine stages', fix: 'nine stages', reasonVi: 'Đúng.', howToFixVi: 'Giữ nguyên.', severity: 'minor' }],
      cc: [{ evidenceQuote: 'First,', fix: 'Initially,', reasonVi: 'Ổn.', howToFixVi: 'Đa dạng.', severity: 'minor' }],
      lr: [{ evidenceQuote: 'adult fish', fix: 'mature salmon', reasonVi: 'Đơn giản.', howToFixVi: 'Dùng thuật ngữ.', severity: 'minor' }],
      gra: [{ evidenceQuote: 'eggs hatch in the river', fix: 'the eggs hatch in freshwater', reasonVi: 'Ổn.', howToFixVi: 'Mở rộng.', severity: 'minor' }]
    },
    upgradedEssay: [
      'The diagram illustrates the life cycle of a salmon.',
      'Overall, the process comprises nine main stages across freshwater and marine habitats.',
      'Initially, eggs hatch in the upper river before salmon migrate to the ocean and later return to spawn.',
      'In conclusion, this demonstrates the importance of preserving the delicate balance of aquatic ecosystems for future generations.'
    ].join('\n\n')
  }, t1Essay, { taskType: 'task1', minWords: 150 });

  assert.equal(t1Report.verification.trimmedTask1Speculation, true);
  assert.doesNotMatch(t1Report.upgradedEssay, /preserving the delicate balance/i);
  assert.match(t1Report.upgradedEssay, /return to spawn/);
});

test('evaluateWritingHybrid streams NDJSON progress in v2 pipeline and passes chartImageUrl when client canvas CORS fails', async () => {
  const progressEvents = [];
  const sentBodies = [];
  mock.method(globalThis, 'fetch', async (_url, init) => {
    const body = JSON.parse(init.body);
    sentBodies.push(body);
    const enc = new TextEncoder();
    const lines = [
      JSON.stringify({ type: 'progress', phase: 'chart', step: 1, totalSteps: 3, percent: 20, messageVi: 'Đang đọc biểu đồ...' }) + '\n',
      JSON.stringify({ type: 'chart', visionUsed: true, chartReadingVi: 'Đọc được 9 giai đoạn.' }) + '\n',
      JSON.stringify({ type: 'progress', phase: 'score', step: 2, totalSteps: 3, percent: 55, messageVi: 'Đang chấm 4 tiêu chí...' }) + '\n',
      JSON.stringify({
        type: 'result',
        data: {
          text: JSON.stringify({
            scores: { tr: 7, cc: 8, lr: 8, gra: 7 },
            chartReadingVi: 'Đọc được 9 giai đoạn.',
            summaryVi: 'Bài viết rõ ràng.',
            criteriaFeedback: { tr: 'Đủ ý.', cc: 'Mạch lạc.', lr: 'Từ tốt.', gra: 'Ít lỗi.' },
            nextBandTips: { tr: 'Nâng cấp chi tiết.', cc: 'Đa dạng nối.', lr: 'Thêm collocation.', gra: 'Giữ độ chính xác.' },
            criteriaIssues: {
              tr: [{ evidenceQuote: 'nine stages', fix: 'nine distinct stages', reasonVi: 'Cần rõ hơn.', howToFixVi: 'Thêm distinct.', severity: 'minor' }],
              cc: [],
              lr: [],
              gra: [{ evidenceQuote: 'eggs hatch', fix: 'the eggs hatch', reasonVi: 'Thiếu mạo từ.', howToFixVi: 'Thêm the.', severity: 'minor' }]
            },
            sentenceUpgrades: [],
            vocabTable: [],
            upgradedEssay: 'The diagram illustrates nine stages.\n\nOverall, the cycle repeats.'
          }),
          model: '@cf/google/gemma-4-26b-a4b-it',
          visionUsed: true,
          quota: { used: 1, limit: 5, remaining: 4 }
        }
      }) + '\n'
    ];
    const stream = new ReadableStream({
      start(controller) {
        for (const l of lines) controller.enqueue(enc.encode(l));
        controller.close();
      }
    });
    return new Response(stream, {
      status: 200,
      headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8' }
    });
  });

  const essay = [
    'The diagram illustrates the natural life cycle of a salmon, tracing its biological development from an egg to a mature adult fish across three distinct aquatic environments.',
    '',
    'Overall, there are nine stages in this cyclical process occurring sequentially in the river, the estuary, and the open ocean, before mature salmon return to freshwater spawning areas.',
    '',
    'Initially, adult salmon lay eggs in the upper river where incubation takes place over several months before the eggs hatch during the emergence stage. Once hatched, the young fish remain in freshwater for rearing, gradually feeding and gaining strength before migrating downstream toward coastal waters.',
    '',
    'Subsequently, the young salmon enter the estuary, where they undergo estuary rearing and physiological adaptation to saltwater. After this transitional phase, they migrate to rearing areas in the open ocean, experiencing substantial growth and maturation. Finally, fully grown salmon swim back toward the river to spawn, restarting the natural cycle.'
  ].join('\n');

  const res = await LPAIVerifier.evaluateWritingHybrid({
    essayText: essay,
    prompt: 'Describe salmon life cycle',
    taskType: 'task1',
    minWords: 150,
    chartImageUrl: 'https://s4-media1.study4.com/media/salmon.png'
  }, {
    proxyUrl: 'https://proxy.test/',
    apiKey: '',
    onProgress: (evt) => progressEvents.push(evt)
  });

  assert.equal(sentBodies[0].pipeline, 'v2');
  assert.equal(sentBodies[0].streamProgress, true);
  assert.equal(sentBodies[0].chartImageUrl, 'https://s4-media1.study4.com/media/salmon.png');
  assert.ok(progressEvents.some(e => e.phase === 'chart'));
  assert.ok(progressEvents.some(e => e.type === 'chart' && e.visionUsed === true));
  assert.equal(res.visionUsed, true);
  assert.equal(res.overallBand, 7.5);
  assert.equal(res.scores.tr, 7);
  assert.equal(res.scores.cc, 8);
});

test('stripThinkingTags, summaryVi cleanup, and Chặng 2A calibrated prompts enforce rubric & schema rules', () => {
  assert.equal(
    LPAIVerifier.stripThinkingTags('<think>internal plan</think>\n<thought>second trace</thought>{"ok":1}'),
    '{"ok":1}'
  );

  const essay = 'In modern cities, urban areas have high buildings and big parks. Firstly, this creates a calm space to release stress and maintain physical health of residents for a better daily routine.';
  const rep = LPAIVerifier.verifyLlmRubricResponse({
    scores: { tr: 7, cc: 7, lr: 6, gra: 7 },
    summaryVi: 'Sentence 1: Bài viết rõ bố cục. Sentence 2: Cần sửa collocation.',
    criteriaFeedback: { tr: 'Ổn.', cc: 'Rõ.', lr: 'Từ cơ bản.', gra: 'Ổn.' },
    nextBandTips: { tr: 'Mở rộng ý.', cc: 'Liên kết tự nhiên.', lr: 'Nâng collocation.', gra: 'Đa dạng câu.' },
    criteriaIssues: {
      tr: [{ evidenceQuote: 'maintain physical health', fix: 'promote physical wellbeing', reasonVi: 'Hơi ngắn.', howToFixVi: 'Mở rộng.', severity: 'minor' }],
      cc: [{ evidenceQuote: 'Firstly, this creates', fix: 'First, such spaces create', reasonVi: 'Đại từ mơ hồ.', howToFixVi: 'Nêu rõ chủ ngữ.', severity: 'minor' }],
      lr: [{ evidenceQuote: 'high buildings', fix: 'high-rise buildings', reasonVi: 'Collocation chưa tự nhiên.', howToFixVi: 'Đổi cụm từ.', severity: 'major' }],
      gra: [{ evidenceQuote: 'physical health of residents', fix: 'the physical health of residents', reasonVi: 'Thiếu mạo từ the.', howToFixVi: 'Thêm the.', severity: 'minor' }]
    }
  }, essay, { taskType: 'task2', minWords: 250 });

  assert.doesNotMatch(rep.summaryVi, /Sentence\s*[12]\s*:/i);
  assert.match(rep.summaryVi, /^Bài viết rõ bố cục/);
  assert.match(rep.summaryVi, /Cần sửa collocation/);

  const t2ScoreSys = LPAIVerifier.buildWritingScorePrompt('task2');
  assert.match(t2ScoreSys, /CAP LR AT 6/);
  assert.match(t2ScoreSys, /"cc":\[\{"evidenceQuote":/);
  assert.match(t2ScoreSys, /"lr":\[\{"evidenceQuote":/);
  assert.match(t2ScoreSys, /"gra":\[\{"evidenceQuote":/);
  assert.match(t2ScoreSys, /NEVER leave criteriaIssues\[k\] empty/);

  const t1ScoreSys = LPAIVerifier.buildWritingScorePrompt('task1');
  assert.match(t1ScoreSys, /VISUAL TOLERANCE/);
  assert.match(t1ScoreSys, /TIMEFRAME & TENSE/);
});

test('Zero-PII guard skips default Cloudflare proxy when neither BYOK apiKey nor judgePasskey is set', async () => {
  const fetchSpy = mock.method(globalThis, 'fetch', async () => {
    throw new Error('Default proxy must not be called without Passkey or BYOK');
  });

  const essay = [
    'In recent years, urban green spaces have become increasingly vital for public health and climate adaptation.',
    '',
    'Overall, expanding city parks reduces heat islands while encouraging daily physical activity among residents.'
  ].join('\n');

  const res = await LPAIVerifier.evaluateWritingHybrid({
    essayText: essay,
    prompt: 'Discuss urban green spaces',
    taskType: 'task2',
    minWords: 250
  }, { apiKey: '', judgePasskey: '' });

  assert.equal(fetchSpy.mock.callCount(), 0);
  assert.equal(res.source, 'deterministic');
  assert.match(res.fallbackReason || '', /Zero-PII/i);

  const quotaRes = await LPAIVerifier.fetchProxyQuotaStatus({ judgePasskey: '' });
  assert.equal(quotaRes, null);
  assert.equal(fetchSpy.mock.callCount(), 0);
});

test('Đợt 2A calibration: 4-para Task 1 without overview, prompt copy guard, CJK quote matching, model/error helpers, and JSON repair', () => {
  // 1. 4-paragraph Task 1 without any overview signal must still cap TA <= 6.0
  const noOv4Para = [
    'The bar chart illustrates electricity production across three European countries between 2010 and 2020.',
    '',
    'In 2010, Germany generated 450 terawatt hours while France produced 380 terawatt hours and Italy reached 210 terawatt hours.',
    '',
    'By 2015, output in Germany rose to 490 terawatt hours, whereas France declined slightly to 360 terawatt hours and Italy grew to 240.',
    '',
    'Finally, in 2020, Germany reached 520 terawatt hours, France recorded 410 terawatt hours, and Italy finished at 265 terawatt hours.'
  ].join('\n');
  const noOvRep = LPAIVerifier.buildDeterministicWritingReport(noOv4Para, { taskType: 'task1', minWords: 150 });
  assert.equal(noOvRep.metrics.paragraphCount, 4);
  assert.equal(noOvRep.metrics.hasOverviewSignal, false);
  assert.ok(noOvRep.scores.tr <= 6, `Expected 4-para no-overview Task 1 TA <= 6, got ${noOvRep.scores.tr}`);

  // 2. Heavy prompt copying triggers promptCopyRatioPct sanity cap
  const longPrompt = 'Some people believe that governments should invest heavily in public transportation networks in major cities while others argue that building wider highways is more beneficial for economic growth and commuter convenience.';
  const copiedEssay = longPrompt + ' ' + longPrompt + ' Therefore, both investments deserve careful consideration in modern urban planning policies.';
  const copyRep = LPAIVerifier.buildDeterministicWritingReport(copiedEssay, { taskType: 'task2', minWords: 250, prompt: longPrompt });
  assert.ok(copyRep.metrics.promptCopyRatioPct >= 60, `Expected high promptCopyRatioPct, got ${copyRep.metrics.promptCopyRatioPct}`);
  assert.ok(copyRep.scores.tr <= 5, `Expected copied essay TR <= 5, got ${copyRep.scores.tr}`);
  assert.ok(copyRep.priorityAlerts.some(a => /Chép nguyên văn/i.test(a.titleVi)));

  // 3. CJK punctuation-insensitive quote matching
  const zhEssay = '我认为保护环境非常重要。每天我们应该少用塑料袋，多骑自行车上班！';
  const zhExact = LPAIVerifier.locateQuoteInSource('少用塑料袋多骑自行车上班', zhEssay);
  assert.equal(zhExact.verified, true);
  assert.equal(zhEssay.slice(zhExact.start, zhExact.end), '少用塑料袋，多骑自行车上班');
  const zhHallu = LPAIVerifier.locateQuoteInSource('飞机污染非常严重', zhEssay);
  assert.equal(zhHallu.verified, false);

  // 4. Custom model normalization, Fail-Closed proxy check, friendly errors, JSON repair
  assert.equal(LPAIVerifier.normalizeGeminiModel('gemini-2.5-pro'), 'gemini-2.5-pro');
  assert.equal(LPAIVerifier.normalizeGeminiModel('deepseek/deepseek-chat'), 'deepseek/deepseek-chat');
  assert.equal(LPAIVerifier.normalizeGeminiModel(''), 'gemini-2.5-flash');
  assert.equal(LPAIVerifier.canUseProxy('https://linguapath-ai-proxy.hoangtheanh398.workers.dev', ''), false);
  assert.equal(LPAIVerifier.canUseProxy('https://linguapath-ai-proxy.hoangtheanh398.workers.dev', 'secret'), true);
  assert.match(LPAIVerifier.formatFriendlyErrorVi({ code: 'PASSKEY_REQUIRED', status: 403 }), /Passkey/i);
  assert.match(LPAIVerifier.formatFriendlyErrorVi('NO_KEY_OR_PROXY'), /Zero-PII/i);

  const repairedJson = LPAIVerifier.parseJsonLenient('<think>ok</think>```json\n{"summaryVi":"Line A\nLine B","arr":[1,2,],}\n```');
  assert.deepEqual(repairedJson, { summaryVi: 'Line A\nLine B', arr: [1, 2] });

  // 5. Speaking v2 dedupes vocabTable already spoken and cleans summaryVi
  const spTxt = 'I really enjoy resilient cities because resilient architecture helps communities adapt.';
  const spDedup = LPAIVerifier.verifyLlmRubricResponse({
    scores: { fc: 7, lr: 7, gra: 7, pr: 7 },
    summaryVi: 'Sentence 1: Phát âm khá rõ. Sentence 2: Cần đa dạng từ vựng.',
    criteriaFeedback: { fc: 'Trôi chảy tốt.', lr: 'Có dùng từ học thuật.', gra: 'Câu phức ổn.', pr: 'Ngữ điệu tự nhiên.' },
    vocabTable: [
      { word: 'resilient', pos: '(adj)', band: '7.5', meaningVi: 'kiên cường', replaceFrom: 'strong', exampleEn: 'Cities are resilient.' },
      { word: 'sustainable urbanism', pos: '(n.phr)', band: '8.0', meaningVi: 'đô thị bền vững', replaceFrom: 'good city', exampleEn: 'Sustainable urbanism matters.' }
    ]
  }, spTxt, { skill: 'speaking', evidence: { caps: { fc: 8, lr: 8, gra: 8, pr: 8 } } });
  assert.doesNotMatch(spDedup.summaryVi, /Sentence\s*1/i);
  assert.deepEqual(spDedup.vocabTable.map(v => v.word), ['sustainable urbanism']);
  assert.equal(spDedup.verification.filteredDuplicateVocabCount, 1);
});

test('Đợt 2B: TOEIC SW (0-200), HSK Writing 5-6 (0-100), HSKK (0-100) engines, Sanity Guard, CJK grounding & Unified Report HTML', async () => {
  // 1. TOEIC SW offline + Sanity Guard on ultra-short email + AI mock + Copy Prompt
  const shortToeic = await LPAIVerifier.evaluateToeicSwHybrid({
    skill: 'writing',
    taskType: 'wr_q67',
    title: 'Email Test',
    items: [{ code: 'Q6', prompt: 'Reply email', userText: 'Thank you very much.' }],
    localScore200: 150
  }, { mode: 'local' });
  assert.equal(shortToeic.exam, 'toeic_sw');
  assert.ok(shortToeic.scoreNumeric <= 80, `Short TOEIC email must cap <= 80/200, got ${shortToeic.scoreNumeric}`);
  assert.ok(shortToeic.verification.sanityAdjustments.length > 0);

  const toeicPrompt = LPAIVerifier.buildToeicSwCopyPrompt({
    skill: 'writing',
    title: 'Q6-7 Email',
    items: [{ code: 'Q6', prompt: 'Ask for refund', userText: 'Dear Manager, I am writing to request a refund for my order.' }]
  });
  assert.match(toeicPrompt, /TOEIC Writing/);
  assert.match(toeicPrompt, /0–200/);

  // 2. HSK Writing 5-6 offline + Sanity Guard + AI mock with CJK quote grounding
  const hskShort = await LPAIVerifier.evaluateHskWritingHybrid({
    level: 5,
    title: '我的爱好',
    targetChars: 80,
    essayText: '我喜欢看书。'
  }, { mode: 'local' });
  assert.equal(hskShort.exam, 'hsk_writing');
  assert.ok(hskShort.scoreNumeric <= 30, `Ultra-short HSK essay must cap <= 30/100, got ${hskShort.scoreNumeric}`);

  const hskEssay = '我认为运动对健康非常重要。每天早上我都会去公园跑步半个小时，而且我经常和朋友一起打篮球。虽然有时候学习很忙，但是坚持锻炼让我精力充沛，学习效率也提高了很多。';
  const hskMockPayload = {
    totalScore: 84,
    criteriaScores: { content: 22, vocab: 21, grammar: 20, hanzi: 21 },
    summaryVi: 'Bài viết đúng trọng tâm và dùng liên từ tự nhiên.',
    criteriaFeedback: { content: 'Đủ ý.', vocab: 'Từ vựng tốt.', grammar: 'Ngữ pháp ổn.', hanzi: 'Chữ chuẩn.' },
    nextBandTips: { content: 'Thêm ví dụ.', vocab: 'Dùng thành ngữ.', grammar: 'Đa dạng cấu trúc.', hanzi: 'Tách 2 đoạn.' },
    criteriaIssues: {
      content: [],
      vocab: [{ evidenceQuote: '学习效率也提高了很多', fix: '学习效率显著提升', reasonVi: 'Có thể dùng cụm học thuật hơn.', howToFixVi: 'Thay 提高 thành 显著提升.' }],
      grammar: [],
      hanzi: []
    },
    sentenceUpgrades: [{ evidenceQuote: '坚持锻炼让我精力充沛', upgradedSentence: '长期坚持体育锻炼不仅令我精力充沛，还缓解了学习压力', techniqueVi: 'Dùng cấu trúc 不仅…还…' }],
    vocabTable: [
      { word: '运动', pinyin: 'yùndòng', pos: '(n)', band: 'HSK 5', meaningVi: 'vận động (trùng -> phải bị lọc)', exampleEn: '运动很重要。' },
      { word: '受益匪浅', pinyin: 'shòuyì fěiqiǎn', pos: '(idiom)', band: 'HSK 6', meaningVi: 'gặt hái nhiều lợi ích', replaceFrom: '提高了很多', exampleEn: '坚持阅读让我受益匪浅。' }
    ],
    upgradedSample: '坚持体育锻炼不仅有助于强健体魄，更能显著提升学习效率。',
    upgradedSamplePy: 'Jiānchí tǐyù duànliàn...',
    upgradedSampleVi: 'Kiên trì rèn luyện thể thao không chỉ giúp khỏe mạnh mà còn nâng cao hiệu suất học tập.'
  };
  mock.method(globalThis, 'fetch', async () => Response.json({
    candidates: [{ content: { parts: [{ text: JSON.stringify(hskMockPayload) }] } }]
  }));

  const hskAi = await LPAIVerifier.evaluateHskWritingHybrid({
    level: 5,
    title: '运动与健康',
    targetChars: 80,
    essayText: hskEssay
  }, { apiKey: 'AIzaTestKey123456', proxyUrl: '' });
  assert.equal(hskAi.scoreNumeric, 84);
  assert.equal(hskAi.criteria[1].issues[0].verified, true);
  assert.equal(hskAi.sentenceUpgrades[0].verified, true);
  assert.deepEqual(hskAi.vocabTable.map(v => v.word), ['受益匪浅']);
  assert.equal(hskAi.verification.filteredDuplicateVocabCount, 1);

  const html = LPAIVerifier.renderUnifiedExamReportHtml(hskAi, { panelId: 'test_hsk_w' });
  assert.match(html, /84\/100/);
  assert.match(html, /学习效率也提高了很多/);
  const htmlUpgrade = LPAIVerifier.renderUnifiedExamReportHtml(hskAi, { panelId: 'test_hsk_w_up', defaultTab: 'upgrade' });
  assert.match(htmlUpgrade, /受益匪浅/);
  assert.match(htmlUpgrade, /So sánh Gốc ↔ Nâng cấp/);

  // 3. HSK Speaking / HSKK offline + Copy Prompt
  const hskkDet = await LPAIVerifier.evaluateHskSpeakingHybrid({
    level: 'Trung cấp',
    part: 'p3_talk',
    title: 'Bảo vệ môi trường',
    promptZh: '谈谈你对保护环境的看法',
    keyVocab: ['保护环境', '垃圾分类'],
    transcriptZh: '我觉得保护环境非常重要，每个人都可以从垃圾分类做起，少开车多坐地铁。'
  }, { mode: 'local' });
  assert.equal(hskkDet.exam, 'hsk_speaking');
  assert.ok(hskkDet.scoreNumeric >= 50);
  const hskkPrompt = LPAIVerifier.buildHskSpeakingCopyPrompt({
    level: 'Trung cấp',
    promptZh: '谈谈你对保护环境的看法',
    transcriptZh: '我觉得保护环境非常重要。'
  });
  assert.match(hskkPrompt, /HSKK/);
});

test('Đợt 3: Simon Band 8.0-8.5 writing sample parser, Task 1 conclusion guard, copy prompt, and LRU 30 cache', async () => {
  const t1Copy = LPAIVerifier.buildWritingSampleCopyPrompt({
    taskType: 'task1',
    prompt: 'The line graph illustrates renewable energy share between 2010 and 2020.',
    chartImageUrl: 'https://s4-media1.study4.com/chart.png'
  });
  assert.match(t1Copy, /Task 1/);
  assert.match(t1Copy, /KHÔNG viết đoạn kết luận/);
  assert.match(t1Copy, /đọc kỹ trục/);

  const t2Copy = LPAIVerifier.buildWritingSampleCopyPrompt({
    taskType: 'task2',
    prompt: 'Some people think public transport should be free.'
  });
  assert.match(t2Copy, /Task 2/);
  assert.match(t2Copy, /Kết bài \(Conclusion\)/);

  // Parse raw LLM output with <think> block, markdown fence, unescaped newline, trailing comma, AND 5th Task 1 conclusion
  const rawTask1WithSpeculation = [
    '<think>planning 4 paragraphs...</think>',
    '```json',
    '{',
    '  "targetBand": "8.0–8.5",',
    '  "approachNoteVi": "Chia 4 đoạn chuẩn Simon\nkhông thêm kết luận.",',
    '  "paragraphs": [',
    '    {"role":"intro","labelVi":"Mở bài","en":"The line graph compares electricity generation from solar and wind power across four European countries between 2010 and 2020, measured as a percentage of total national supply.","vi":"Biểu đồ đường so sánh sản lượng điện mặt trời và gió tại bốn quốc gia châu Âu từ năm 2010 đến 2020."},',
    '    {"role":"overview","labelVi":"Tổng quan","en":"Overall, solar output experienced the steepest growth over the entire decade in every surveyed country, whereas wind generation rose at a much steadier pace from higher initial levels. By the end of the period, solar power overtook wind as the leading renewable source in most regions.","vi":"Nhìn chung, sản lượng điện mặt trời tăng mạnh nhất trong thập kỷ, trong khi điện gió tăng đều từ nền cao hơn."},',
    '    {"role":"body1","labelVi":"Thân bài 1","en":"In 2010, solar generation stood at only 12 percent on average and climbed steadily to 28 percent by 2015 before accelerating sharply to reach a peak of 45 percent in 2020. Growth was particularly pronounced in southern markets where sunlight hours were longest.","vi":"Năm 2010, điện mặt trời đạt 12%, tăng lên 28% vào 2015 trước khi chạm mốc 45% năm 2020."},',
    '    {"role":"body2","labelVi":"Thân bài 2","en":"Meanwhile, wind energy accounted for 18 percent of total electricity output in 2010 and expanded gradually to 24 percent in 2015 and 32 percent by the end of the period. Despite this consistent upward trajectory, its overall rate of increase remained roughly half that of solar power.","vi":"Trong khi đó, điện gió chiếm 18% vào năm 2010 và mở rộng dần lên 32% vào cuối giai đoạn."},',
    '    {"role":"conclusion","labelVi":"Kết bài","en":"In conclusion, this demonstrates the importance of preserving renewable investments for our future.","vi":"Kết luận lại, điều này cho thấy tầm quan trọng của việc bảo vệ đầu tư năng lượng tái tạo."},',
    '  ],',
    '  "keyPhrases": [',
    '    {"phrase":"steepest growth","pos":"(n phrase)","band":"8.0","meaningVi":"mức tăng dốc nhất","noteVi":"Dùng cho xu hướng tăng mạnh","exampleEn":"Solar power saw the steepest growth."},',
    '    {"phrase":"accounted for","pos":"(v phrase)","band":"7.5","meaningVi":"chiếm tỷ trọng","noteVi":"Đi kèm số liệu %","exampleEn":"Wind energy accounted for 18 percent."},',
    '    {"phrase":"steepest growth","pos":"(n phrase)","band":"8.0","meaningVi":"trùng lặp phải lọc","noteVi":"","exampleEn":""},',
    '  ],',
    '}',
    '```'
  ].join('\n');

  const parsedT1 = LPAIVerifier.parseWritingSampleResult(rawTask1WithSpeculation, { taskType: 'task1', model: 'gemini-2.5-flash' });
  assert.equal(parsedT1.guardApplied, true);
  assert.equal(parsedT1.paragraphs.length, 4);
  assert.ok(!/demonstrates the importance/i.test(parsedT1.fullText));
  assert.equal(parsedT1.keyPhrases.length, 2);
  assert.ok(parsedT1.wordCount >= 150, `Expected Task 1 sample >= 150 words, got ${parsedT1.wordCount}`);
  assert.equal(parsedT1.meetsMinWords, true);
  assert.equal(parsedT1.underLengthWarning, false);
  assert.equal(parsedT1.approachNoteVi, 'Chia 4 đoạn chuẩn Simon\nkhông thêm kết luận.');

  // Valid 4-paragraph Task 1 without speculation must keep guardApplied=false
  const cleanT1 = LPAIVerifier.parseWritingSampleResult({
    paragraphs: parsedT1.paragraphs,
    keyPhrases: parsedT1.keyPhrases
  }, { taskType: 'task1' });
  assert.equal(cleanT1.guardApplied, false);
  assert.equal(cleanT1.paragraphs.length, 4);

  const makeWords = (count, prefix = 'word') => Array.from({ length: count }, (_, idx) => `${prefix}${idx + 1}`).join(' ');
  const buildTask2Paras = (totalWords) => {
    const introW = 40;
    const concW = 35;
    const remain = Math.max(20, totalWords - introW - concW);
    const b1W = Math.floor(remain / 2);
    const b2W = remain - b1W;
    return [
      { role: 'intro', labelVi: 'Mở bài (Introduction)', en: makeWords(introW, 'intro'), vi: 'Mở bài dịch.' },
      { role: 'body1', labelVi: 'Thân bài 1 (Body 1)', en: makeWords(b1W, 'bodya'), vi: 'Thân bài 1 dịch.' },
      { role: 'body2', labelVi: 'Thân bài 2 (Body 2)', en: makeWords(b2W, 'bodyb'), vi: 'Thân bài 2 dịch.' },
      { role: 'conclusion', labelVi: 'Kết bài (Conclusion)', en: makeWords(concW, 'conc'), vi: 'Kết bài dịch.' }
    ];
  };
  const validT2Paras = buildTask2Paras(275);
  const validT2FullText = validT2Paras.map(p => p.en).join('\n\n');

  // Mock localStorage to verify LRU 30-item eviction and generateWritingSample caching
  const lsMap = new Map();
  const prevLs = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: k => (lsMap.has(k) ? lsMap.get(k) : null),
      setItem: (k, v) => { lsMap.set(k, String(v)); },
      removeItem: k => { lsMap.delete(k); }
    }
  });

  try {
    let clock = 1000;
    mock.method(Date, 'now', () => ++clock);

    for (let i = 1; i <= 30; i++) {
      LPAIVerifier.saveCachedWritingSample({ taskType: 'task2', prompt: 'Prompt ' + i }, {
        taskType: 'task2',
        minWords: 250,
        paragraphs: validT2Paras,
        fullText: validT2FullText,
        wordCount: 275,
        keyPhrases: []
      });
    }
    // Touch Prompt 1 so it becomes the most recently accessed before adding 31..35
    const hit1 = LPAIVerifier.getCachedWritingSample({ taskType: 'task2', prompt: 'Prompt 1' });
    assert.ok(hit1);
    assert.equal(hit1.meetsMinWords, true);

    for (let i = 31; i <= 35; i++) {
      LPAIVerifier.saveCachedWritingSample({ taskType: 'task2', prompt: 'Prompt ' + i }, {
        taskType: 'task2',
        minWords: 250,
        paragraphs: validT2Paras,
        fullText: validT2FullText,
        wordCount: 275,
        keyPhrases: []
      });
    }
    const rawCache = JSON.parse(lsMap.get(LPAIVerifier.WRITING_SAMPLE_CACHE_KEY));
    assert.equal(Object.keys(rawCache.entries).length, 30);
    assert.ok(LPAIVerifier.getCachedWritingSample({ taskType: 'task2', prompt: 'Prompt 1' }), 'Recently accessed item #1 must survive LRU eviction');
    assert.equal(LPAIVerifier.getCachedWritingSample({ taskType: 'task2', prompt: 'Prompt 2' }), null, 'Oldest unaccessed item #2 must be evicted');

    // generateWritingSample calls action='writing_sample' with chartImage, caches, and respects forceRefresh
    const validPngB64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const samplePayload = {
      targetBand: '8.0–8.5',
      approachNoteVi: 'Cấu trúc 4 đoạn rõ ràng.',
      paragraphs: parsedT1.paragraphs,
      keyPhrases: parsedT1.keyPhrases
    };
    const fetchStub = mock.method(globalThis, 'fetch', async (_url, init) => {
      const body = JSON.parse(init.body);
      assert.equal(body.action, 'writing_sample');
      assert.equal(body.chartImage.mimeType, 'image/png');
      return Response.json({ text: JSON.stringify(samplePayload), model: 'gemini-2.5-flash', visionUsed: true });
    });

    const promptSpec = {
      taskType: 'task1',
      prompt: 'Chart about solar and wind share',
      chartImage: { mimeType: 'image/png', base64: validPngB64 }
    };
    const firstGen = await LPAIVerifier.generateWritingSample(promptSpec, {
      apiKey: '',
      proxyUrl: 'https://custom-proxy.test',
      judgePasskey: 'judge-key'
    });
    assert.equal(firstGen.fromCache, false);
    assert.equal(firstGen.visionUsed, true);
    assert.equal(firstGen.meetsMinWords, true);
    assert.equal(fetchStub.mock.callCount(), 1);

    const cachedGen = await LPAIVerifier.generateWritingSample(promptSpec, {
      apiKey: '',
      proxyUrl: 'https://custom-proxy.test',
      judgePasskey: 'judge-key'
    });
    assert.equal(cachedGen.fromCache, true);
    assert.equal(fetchStub.mock.callCount(), 1);

    const refreshedGen = await LPAIVerifier.generateWritingSample(promptSpec, {
      apiKey: '',
      proxyUrl: 'https://custom-proxy.test',
      judgePasskey: 'judge-key',
      forceRefresh: true
    });
    assert.equal(refreshedGen.fromCache, false);
    assert.equal(fetchStub.mock.callCount(), 2);
  } finally {
    if (prevLs) Object.defineProperty(globalThis, 'localStorage', prevLs);
    else delete globalThis.localStorage;
  }
});

test('Task 2 minWords guard (222 words -> auto-expand >= 250), non-caching of short drafts, and taskType safety', async () => {
  assert.equal(LPAIVerifier.resolveWritingSampleTaskType({ taskType: 'task2', minWords: 150 }), 'task2');
  assert.equal(LPAIVerifier.resolveWritingSampleTaskType({ minWords: 150 }), 'task1');
  assert.equal(LPAIVerifier.getWritingSampleMinWords('task2', 150), 250);
  assert.equal(LPAIVerifier.getWritingSampleMinWords('task2', 250.4), 251);
  assert.equal(LPAIVerifier.getWritingSampleMinWords('task2', 350), 350);
  assert.equal(LPAIVerifier.getWritingSampleMinWords('task1', 120), 150);
  assert.match(LPAIVerifier.buildWritingSampleSystemPrompt('task2'), /AT LEAST 265/);
  assert.match(LPAIVerifier.buildWritingSampleSystemPrompt('task2', { minWords: 350 }), /380-415 English words/);
  assert.match(LPAIVerifier.buildWritingSampleExpandSystemPrompt('task2', 350, 290), /minimum of 350 words/);
  assert.match(LPAIVerifier.buildWritingSampleCopyPrompt({ taskType: 'task2', minWords: 350, prompt: 'P' }), /≥ 350 từ \(mục tiêu 380–415 từ\)/);
  assert.match(LPAIVerifier.buildWritingUpgradePrompt('task2'), /at least 250 words/);

  const makeEssayParas = (totalWords, tag) => {
    const introW = 40;
    const concW = 32;
    const b1W = Math.floor((totalWords - introW - concW) / 2);
    const b2W = totalWords - introW - concW - b1W;
    const gen = (n, p) => Array.from({ length: n }, (_, i) => `${p}${i + 1}`).join(' ');
    return [
      { role: 'intro', labelVi: 'Mở bài', en: gen(introW, `${tag}i`), vi: 'Dịch mở.' },
      { role: 'body1', labelVi: 'Thân bài 1', en: gen(b1W, `${tag}a`), vi: 'Dịch 1.' },
      { role: 'body2', labelVi: 'Thân bài 2', en: gen(b2W, `${tag}b`), vi: 'Dịch 2.' },
      { role: 'conclusion', labelVi: 'Kết bài', en: gen(concW, `${tag}c`), vi: 'Dịch kết.' }
    ];
  };

  const makeTask1Paras = (totalWords, tag) => {
    const introW = 30;
    const overW = 40;
    const b1W = Math.floor((totalWords - introW - overW) / 2);
    const b2W = totalWords - introW - overW - b1W;
    const genNum = (n, p, prefixWord) => [prefixWord].concat(Array.from({ length: Math.max(0, n - 1) }, (_, i) => `${p}${i + 1}`)).join(' ');
    return [
      { role: 'intro', labelVi: 'Mở bài', en: genNum(introW, `${tag}i`, 'Chart'), vi: 'Mở bài.' },
      { role: 'overview', labelVi: 'Tổng quan', en: genNum(overW, `${tag}o`, 'Overall,'), vi: 'Tổng quan.' },
      { role: 'body1', labelVi: 'Thân bài 1', en: genNum(b1W, `${tag}a`, '2010'), vi: 'Thân bài 1.' },
      { role: 'body2', labelVi: 'Thân bài 2', en: genNum(b2W, `${tag}b`, '2020'), vi: 'Thân bài 2.' }
    ];
  };

  // Boundary checks: 149 vs 150 (Task 1) and 249 vs 250 (Task 2)
  assert.equal(LPAIVerifier.parseWritingSampleResult({ paragraphs: makeTask1Paras(149, 'b1') }, { taskType: 'task1' }).meetsMinWords, false);
  assert.equal(LPAIVerifier.parseWritingSampleResult({ paragraphs: makeTask1Paras(150, 'b2') }, { taskType: 'task1' }).meetsMinWords, true);
  assert.equal(LPAIVerifier.parseWritingSampleResult({ paragraphs: makeEssayParas(249, 'b3') }, { taskType: 'task2' }).meetsMinWords, false);
  assert.equal(LPAIVerifier.parseWritingSampleResult({ paragraphs: makeEssayParas(250, 'b4') }, { taskType: 'task2' }).meetsMinWords, true);

  const lsMap = new Map();
  const prevLs = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: k => (lsMap.has(k) ? lsMap.get(k) : null),
      setItem: (k, v) => { lsMap.set(k, String(v)); },
      removeItem: k => { lsMap.delete(k); }
    }
  });

  try {
    // 1. Seed stale 222-word cache AND inflated-wordCount mismatch -> must reject & purge both; valid cache syncs displayed count
    const promptAutoExpand = {
      taskType: 'task2',
      minWords: 150, // even if caller accidentally passed 150, Task 2 floor must enforce 250
      prompt: 'Some people argue universities should focus solely on academic subjects rather than practical skills.'
    };
    const staleParas = makeEssayParas(222, 'stale');
    LPAIVerifier.saveCachedWritingSample(promptAutoExpand, {
      taskType: 'task2',
      paragraphs: staleParas,
      fullText: staleParas.map(p => p.en).join('\n\n'),
      wordCount: 999, // inflated stored count must NOT fool cache check
      keyPhrases: []
    });
    assert.equal(LPAIVerifier.getCachedWritingSample(promptAutoExpand), null, 'Under-length cached Task 2 draft must be rejected even with stale wordCount');

    // Empty paragraph/text cache entry must also be purged cleanly
    LPAIVerifier.saveCachedWritingSample(promptAutoExpand, {
      taskType: 'task2',
      paragraphs: [],
      fullText: '',
      wordCount: 300,
      keyPhrases: []
    });
    assert.equal(LPAIVerifier.getCachedWritingSample(promptAutoExpand, { allowUnderLength: true }), null, 'Empty cached essay text must be rejected');

    // 2. Call 1 returns 222 words -> automatically triggers 1 expand retry -> Call 2 returns 284 words + usage summed
    let callIdx = 0;
    const expandStub = mock.method(globalThis, 'fetch', async (_url, init) => {
      callIdx++;
      const req = JSON.parse(init.body);
      assert.equal(req.action, 'writing_sample');
      assert.ok(req.maxOutputTokens >= 3600, `Expected Task 2 maxOutputTokens >= 3600, got ${req.maxOutputTokens}`);
      const usr = JSON.parse(req.userPrompt);
      if (callIdx === 1) {
        assert.equal(usr.requiredMinWords, 250);
        return Response.json({
          text: JSON.stringify({ targetBand: '8.0–8.5', paragraphs: makeEssayParas(222, 'draft'), keyPhrases: [] }),
          model: 'gemini-2.5-flash',
          usage: { promptTokens: 400, completionTokens: 600, totalTokens: 1000 }
        });
      }
      assert.equal(usr.currentWordCount, 222);
      assert.equal(usr.requiredMinWords, 250);
      assert.equal(usr.shortfallWords, 28);
      return Response.json({
        text: JSON.stringify({ targetBand: '8.0–8.5', paragraphs: makeEssayParas(284, 'exp'), keyPhrases: [] }),
        model: 'gemini-2.5-flash',
        usage: { promptTokens: 550, completionTokens: 750, totalTokens: 1300 }
      });
    });

    const expanded = await LPAIVerifier.generateWritingSample(promptAutoExpand, {
      apiKey: '',
      proxyUrl: 'https://custom-proxy.test',
      judgePasskey: 'judge-key'
    });
    assert.equal(expandStub.mock.callCount(), 2);
    assert.equal(expanded.initialWordCount, 222);
    assert.equal(expanded.wordCount, 284);
    assert.equal(expanded.minWords, 250);
    assert.equal(expanded.meetsMinWords, true);
    assert.equal(expanded.underLengthWarning, false);
    assert.equal(expanded.expandedRetryUsed, true);
    assert.equal(expanded.usage.promptTokens, 950);
    assert.equal(expanded.usage.completionTokens, 1350);
    assert.equal(expanded.usage.totalTokens, 2300);

    const fromCache = await LPAIVerifier.generateWritingSample(promptAutoExpand, {
      apiKey: '',
      proxyUrl: 'https://custom-proxy.test',
      judgePasskey: 'judge-key'
    });
    assert.equal(fromCache.fromCache, true);
    assert.equal(expandStub.mock.callCount(), 2, 'Compliant 284-word sample must be cached');

    // 3. Refresh returning a short 222-word draft must NOT wipe out the existing valid 284-word cache entry
    expandStub.mock.restore();
    mock.method(globalThis, 'fetch', async () => Response.json({
      text: JSON.stringify({ targetBand: '8.0–8.5', paragraphs: makeEssayParas(222, 'shortref'), keyPhrases: [] }),
      model: 'gemini-2.5-flash'
    }));
    const failedRefresh = await LPAIVerifier.generateWritingSample(promptAutoExpand, {
      apiKey: '',
      proxyUrl: 'https://custom-proxy.test',
      judgePasskey: 'judge-key',
      forceRefresh: true
    });
    assert.equal(failedRefresh.underLengthWarning, true);
    const preserved = LPAIVerifier.getCachedWritingSample(promptAutoExpand);
    assert.ok(preserved && preserved.wordCount === 284, 'Previous compliant cache must stay intact if refresh returns short draft');

    // 4. New prompt where both attempts return 222 words -> stops after 1 retry, NOT saved in raw localStorage
    const promptStillShort = {
      taskType: 'task2',
      prompt: 'Governments should invest more in railways than in roads.'
    };
    const stillShort = await LPAIVerifier.generateWritingSample(promptStillShort, {
      apiKey: '',
      proxyUrl: 'https://custom-proxy.test',
      judgePasskey: 'judge-key'
    });
    assert.equal(stillShort.wordCount, 222);
    assert.equal(stillShort.meetsMinWords, false);
    assert.equal(stillShort.underLengthWarning, true);
    assert.equal(stillShort.shortfallWords, 28);
    assert.equal(stillShort.expandedRetryUsed, true);
    const rawStore = JSON.parse(lsMap.get(LPAIVerifier.WRITING_SAMPLE_CACHE_KEY));
    assert.equal(rawStore.entries[stillShort.cacheKey], undefined, 'Short draft must NEVER be persisted in raw localStorage store');
    assert.equal(LPAIVerifier.getCachedWritingSample(promptStillShort, { allowUnderLength: true }), null);

    // 5. autoExpand: false skips retry & retry failure (HTTP 429) surfaces expandRetryError
    mock.restoreAll();
    const singleCallStub = mock.method(globalThis, 'fetch', async () => Response.json({
      text: JSON.stringify({ targetBand: '8.0–8.5', paragraphs: makeEssayParas(222, 'noexp'), keyPhrases: [] }),
      model: 'gemini-2.5-flash'
    }));
    const noAutoExp = await LPAIVerifier.generateWritingSample({
      taskType: 'task2',
      prompt: 'Some argue music education is essential for children.'
    }, {
      apiKey: '',
      proxyUrl: 'https://custom-proxy.test',
      judgePasskey: 'judge-key',
      autoExpand: false
    });
    assert.equal(singleCallStub.mock.callCount(), 1);
    assert.equal(noAutoExp.expandedRetryUsed, false);
    assert.equal(noAutoExp.underLengthWarning, true);

    mock.restoreAll();
    let failStep = 0;
    mock.method(globalThis, 'fetch', async () => {
      failStep++;
      if (failStep === 1) {
        return Response.json({
          text: JSON.stringify({ targetBand: '8.0–8.5', paragraphs: makeEssayParas(222, 'quota'), keyPhrases: [] }),
          model: 'gemini-2.5-flash'
        });
      }
      return Response.json({ error: 'Rate limit exceeded', code: 'DAILY_QUOTA_EXCEEDED' }, { status: 429 });
    });
    const retryQuotaFail = await LPAIVerifier.generateWritingSample({
      taskType: 'task2',
      prompt: 'Online learning is replacing traditional classrooms.'
    }, {
      apiKey: '',
      proxyUrl: 'https://custom-proxy.test',
      judgePasskey: 'judge-key'
    });
    assert.equal(retryQuotaFail.wordCount, 222);
    assert.equal(retryQuotaFail.expandedRetryUsed, true);
    assert.equal(retryQuotaFail.expandRetryFailed, true);
    assert.ok(retryQuotaFail.expandRetryError.length > 0, 'Must retain Vietnamese reason when auto-expand retry fails');
  } finally {
    mock.restoreAll();
    if (prevLs) Object.defineProperty(globalThis, 'localStorage', prevLs);
    else delete globalThis.localStorage;
  }
});

test('v1.5.4 client tokenBudget: tracks BYOK & Proxy usage, EMA, UTC reset, custom limit, and offline fallbackErrorCode', async () => {
  const prevLs = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const mem = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k) => (mem.has(k) ? mem.get(k) : null),
      setItem: (k, v) => mem.set(k, String(v)),
      removeItem: (k) => mem.delete(k)
    }
  });
  try {
    // 1. Offline mode
    const off = LPAIVerifier.getTokenBudgetSummary();
    assert.equal(off.mode, 'offline');
    assert.equal(off.hasEstimate, false);

    // 2. Offline fallback exposes fallbackErrorCode === 'NO_KEY_OR_PROXY'
    const noAuthRep = await LPAIVerifier.evaluateWritingHybrid({
      essayText: 'The chart shows global energy usage over time in detail with significant growth across renewable sources and declining coal share between 2000 and 2020.',
      prompt: 'Energy chart',
      taskType: 'task1',
      minWords: 150
    }, { mode: 'hybrid' });
    assert.equal(noAuthRep.fallbackErrorCode, 'NO_KEY_OR_PROXY');

    // 3. extractClientUsage handles OpenAI, Gemini thoughtsTokenCount, and chars/4 fallback
    const uOai = LPAIVerifier.extractClientUsage({ prompt_tokens: 1000, completion_tokens: 500, total_tokens: 1500 }, 0, 0);
    assert.equal(uOai.totalTokens, 1500);
    assert.equal(uOai.source, 'upstream');
    const uGem = LPAIVerifier.extractClientUsage({ promptTokenCount: 800, candidatesTokenCount: 300, thoughtsTokenCount: 100, totalTokenCount: 1200 }, 0, 0);
    assert.equal(uGem.completionTokens, 400);
    assert.equal(uGem.totalTokens, 1200);
    const uEst = LPAIVerifier.extractClientUsage(null, 400, 120);
    assert.equal(uEst.source, 'estimated');
    assert.equal(uEst.totalTokens, 130);

    // 4. BYOK token tracking + EMA + custom daily token budget
    LPAIVerifier.saveConfig({ apiKey: 'sk-test-byok-1234', model: 'gpt-4o-mini', byokDailyTokenBudget: 100000 });
    LPAIVerifier.recordByokTokenUsage('writing_grade', 'gpt-4o-mini', { promptTokens: 3200, completionTokens: 1600, totalTokens: 4800 }, { skipEma: true });
    LPAIVerifier.updateByokActionAvg('writing_grade', 4800);
    const sumByok = LPAIVerifier.getTokenBudgetSummary();
    assert.equal(sumByok.mode, 'byok');
    assert.equal(sumByok.usedTokens, 4800);
    assert.equal(sumByok.dailyTokenBudget, 100000);
    assert.equal(sumByok.remainingTokensEst, 95200);
    assert.equal(sumByok.estWritingLeft, 19);
    assert.match(sumByok.pillTextVi, /~19 bài nữa/);

    // 5. UTC day rollover resets usedTokens while keeping calibrated EMA
    const rawUsage = JSON.parse(mem.get(LPAIVerifier.STORAGE_KEYS.byokUsage));
    rawUsage.dayUtc = '2000-01-01';
    mem.set(LPAIVerifier.STORAGE_KEYS.byokUsage, JSON.stringify(rawUsage));
    const rolled = LPAIVerifier.getByokDailyUsage();
    assert.equal(rolled.usedTokens, 0);
    assert.equal(rolled.avgTokensPerWriting, 4800);

    // 6. Proxy mode reads synced tokenBudget
    LPAIVerifier.saveConfig({ apiKey: '', judgePasskey: 'judge-pass' });
    const fetchStub = mock.method(globalThis, 'fetch', async () => Response.json({
      ok: true,
      judgeMode: true,
      quotas: { writing: { used: 2, limit: 200, remaining: 198, burstRemaining: 58, burstLimit: 60 } },
      tokenBudget: {
        dayUtc: new Date().toISOString().slice(0, 10),
        usedTokens: 9600,
        dailyTokenBudgetEst: 184615,
        remainingTokensEst: 175015,
        usedNeurons: 520,
        dailyNeuronBudget: 10000,
        remainingNeurons: 9480,
        avgTokensPerWriting: 4800,
        avgTokensPerSample: 2400,
        estWritingLeft: 36,
        estSampleOrSpeakingLeft: 72,
        lastCallTokens: 4800
      }
    }));
    await LPAIVerifier.fetchProxyQuotaStatus({ proxyUrl: 'https://custom-proxy.test', judgePasskey: 'judge-pass' });
    assert.equal(fetchStub.mock.callCount(), 1);
    const sumProxy = LPAIVerifier.getTokenBudgetSummary({ proxyUrl: 'https://custom-proxy.test', judgePasskey: 'judge-pass' });
    assert.equal(sumProxy.mode, 'proxy');
    assert.equal(sumProxy.synced, true);
    assert.equal(sumProxy.estWritingLeft, 36);
    assert.equal(sumProxy.remainingNeurons, 9480);
    assert.match(sumProxy.pillTextVi, /~36 bài nữa/);
  } finally {
    if (prevLs) Object.defineProperty(globalThis, 'localStorage', prevLs);
    else delete globalThis.localStorage;
  }
});

test('#12b modular split: full Node require preserves 100% public API without undefined keys', () => {
  const expectedKeys = [
    'version', 'STORAGE_KEYS', 'DEFAULT_GEMINI_MODEL', 'DEFAULT_OPENAI_MODEL', 'MODEL_PRESETS',
    'normalizeGeminiModel', 'canUseProxy', 'isSafeAiBaseUrl', 'getAiConnectionMode',
    'formatFriendlyErrorVi', 'testAiConnection', 'parseJsonLenient', 'stripThinkingTags',
    'cleanSummaryVi', 'normalizeForMatch', 'locateQuoteInSource', 'verifyQuoteInSource',
    'callLlmJson', 'compressChartImageToBase64', 'fetchProxyQuotaStatus', 'getCachedQuotaStatus',
    'extractClientUsage', 'getByokDailyUsage', 'recordByokTokenUsage', 'updateByokActionAvg',
    'resetByokDailyUsage', 'getTokenBudgetSummary', 'getConfig', 'saveConfig',
    'renderQuoteBadgeHtml', 'injectSharedStyles',
    'OFFICIAL_WRITING_DESCRIPTORS', 'OFFICIAL_SPEAKING_DESCRIPTORS', 'getOfficialBandDescriptor',
    'getOfficialSpeakingBandDescriptor', 'roundIeltsBand', 'roundIeltsOverallBand',
    'roundWritingCriterionBand', 'floorHalfBand', 'computeWritingTaskBand', 'computeFullWritingBand',
    'analyzeDeterministicMetrics', 'applyWritingBandSanityGuard', 'buildDeterministicWritingReport',
    'buildWritingGraderSystemPrompt', 'buildWritingChartPrompt', 'buildWritingScorePrompt',
    'buildWritingUpgradePrompt', 'buildWritingCopyPrompt', 'verifyLlmRubricResponse',
    'verifyPastedFeedbackText', 'evaluateWritingHybrid', 'renderVerificationStripHtml',
    'renderWritingReportHtml',
    'WRITING_SAMPLE_CACHE_KEY', 'WRITING_SAMPLE_CACHE_MAX', 'resolveWritingSampleTaskType',
    'getWritingSampleMinWords', 'buildWritingSampleCacheKey', 'getCachedWritingSample',
    'removeCachedWritingSample', 'saveCachedWritingSample', 'buildWritingSampleSystemPrompt',
    'buildWritingSampleExpandSystemPrompt', 'buildWritingSampleCopyPrompt',
    'parseWritingSampleResult', 'generateWritingSample',
    'buildDeterministicToeicSwReport', 'buildToeicSwCopyPrompt', 'evaluateToeicSwHybrid',
    'buildDeterministicHskWritingReport', 'buildHskWritingCopyPrompt', 'evaluateHskWritingHybrid',
    'buildDeterministicHskSpeakingReport', 'buildHskSpeakingCopyPrompt', 'evaluateHskSpeakingHybrid',
    'renderUnifiedExamReportHtml', '_switchUnifiedTab', '_toggleUnifiedCompare',
    '_copyUnifiedSample', '_speakUnifiedText', '_saveUnifiedVocab'
  ];

  assert.deepEqual([...LPAIVerifier._loadedModules].sort(), ['exams', 'ielts', 'writing-sample']);
  assert.equal(expectedKeys.length, 82);
  for (const key of expectedKeys) {
    assert.ok(Object.hasOwn(LPAIVerifier, key), `Missing public export: ${key}`);
    assert.notEqual(LPAIVerifier[key], undefined, `Public export is undefined: ${key}`);
  }
});

test('#12b modular split: browser Core & each submodule load independently with zero cross-submodule coupling and SW parity', async () => {
  const loadSrc = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
  const coreCode = loadSrc('./lp-ai-verifier.js');
  const ieltsCode = loadSrc('./lp-ai-ielts.js');
  const sampleCode = loadSrc('./lp-ai-writing-sample.js');
  const examsCode = loadSrc('./lp-ai-exams.js');

  function makeBrowserCtx() {
    const ctx = {
      URL, console, setTimeout, clearTimeout,
      TextEncoder, TextDecoder, Date, Math, JSON, Object, Array, String, Number, Boolean, RegExp, Error, Promise, Map, Set,
      isFinite, isNaN, parseInt, parseFloat, encodeURIComponent, decodeURIComponent
    };
    ctx.self = ctx;
    ctx.window = ctx;
    ctx.globalThis = ctx;
    return ctx;
  }

  // 1. Core only: no submodule exports, no leaked globals
  const coreCtx = makeBrowserCtx();
  const baseKeys = new Set(Object.keys(coreCtx));
  runInNewContext(coreCode, coreCtx, { filename: 'lp-ai-verifier.js' });
  const addedGlobals = Object.keys(coreCtx).filter(k => !baseKeys.has(k));
  assert.deepEqual(addedGlobals, ['LPAIVerifier']);
  assert.equal(typeof coreCtx.LPAIVerifier.getConfig, 'function');
  assert.equal(typeof coreCtx.LPAIVerifier.callLlmJson, 'function');
  assert.equal(coreCtx.LPAIVerifier.locateQuoteInSource('hello world', 'say hello world!').verified, true);
  assert.match(coreCtx.LPAIVerifier.renderQuoteBadgeHtml({ verified: true, matchType: 'exact' }), /lp-v-ok/);
  assert.equal(typeof coreCtx.LPAIVerifier.getTokenBudgetSummary(), 'object');
  assert.equal(coreCtx.LPAIVerifier.evaluateWritingHybrid, undefined);
  assert.equal(coreCtx.LPAIVerifier.generateWritingSample, undefined);
  assert.equal(coreCtx.LPAIVerifier.evaluateToeicSwHybrid, undefined);

  // 2. Core + exams (without ielts / writing-sample)
  const examsCtx = makeBrowserCtx();
  runInNewContext(coreCode, examsCtx, { filename: 'lp-ai-verifier.js' });
  runInNewContext(examsCode, examsCtx, { filename: 'lp-ai-exams.js' });
  assert.deepEqual(examsCtx.LPAIVerifier._loadedModules, ['exams']);
  const toeicRep = await examsCtx.LPAIVerifier.evaluateToeicSwHybrid({
    skill: 'writing',
    taskType: 'wr_q8',
    title: 'Essay Test',
    items: [{ code: 'Q8', prompt: 'Do you agree?', userText: 'I strongly agree because remote work saves commuting time and improves focus.' }],
    localScore200: 120
  }, { mode: 'local' });
  assert.equal(toeicRep.exam, 'toeic_sw');
  assert.ok(toeicRep.scoreNumeric >= 20);
  const hskWRep = await examsCtx.LPAIVerifier.evaluateHskWritingHybrid({
    level: 5,
    title: '公园散步',
    targetChars: 80,
    essayText: '今天天气很好，我和朋友一起去公园散步，感觉非常愉快。'
  }, { mode: 'local' });
  assert.equal(hskWRep.exam, 'hsk_writing');
  assert.ok(hskWRep.scoreNumeric >= 0);
  assert.match(examsCtx.LPAIVerifier.renderUnifiedExamReportHtml(hskWRep, { panelId: 'iso_hsk_w' }), /lp-u-/);
  const hskkRep = await examsCtx.LPAIVerifier.evaluateHskSpeakingHybrid({
    level: 'Trung cấp',
    part: 'p3_talk',
    title: 'Sport',
    promptZh: '你喜欢什么运动？',
    transcriptZh: '我最喜欢跑步，因为跑步可以让身体健康。'
  }, { mode: 'local' });
  assert.equal(hskkRep.exam, 'hsk_speaking');
  assert.ok(hskkRep.scoreNumeric >= 0);

  // 3. Core + writing-sample (without ielts / exams)
  const sampleCtx = makeBrowserCtx();
  runInNewContext(coreCode, sampleCtx, { filename: 'lp-ai-verifier.js' });
  runInNewContext(sampleCode, sampleCtx, { filename: 'lp-ai-writing-sample.js' });
  assert.deepEqual(sampleCtx.LPAIVerifier._loadedModules, ['writing-sample']);
  assert.match(sampleCtx.LPAIVerifier.buildWritingSampleCopyPrompt({ taskType: 'task2', prompt: 'Discuss both views.' }), /250/);
  const parsedSample = sampleCtx.LPAIVerifier.parseWritingSampleResult(
    JSON.stringify({
      targetBand: '8.0–8.5',
      paragraphs: [
        { role: 'intro', labelVi: 'Mở bài', en: 'Public investment in education and healthcare remains central to long-term social stability and economic resilience across modern nations worldwide.' },
        { role: 'body1', labelVi: 'Thân bài 1', en: 'On the one hand, allocating sufficient funding to schools equips young citizens with analytical skills and vocational competence required for competitive labor markets, while reducing structural inequality over successive generations.' },
        { role: 'body2', labelVi: 'Thân bài 2', en: 'On the other hand, robust public healthcare systems prevent avoidable productivity losses and shield households from catastrophic medical expenses, enabling workers and families to contribute consistently to community prosperity.' },
        { role: 'conclusion', labelVi: 'Kết bài', en: 'In conclusion, balanced expenditure across both education and healthcare delivers durable social benefits that neither sector can achieve in isolation.' }
      ],
      keyPhrases: []
    }),
    { taskType: 'task2' }
  );
  assert.ok(parsedSample && parsedSample.paragraphs.length === 4 && parsedSample.fullText.includes('Public investment'));

  // 4. Core + ielts (without exams / writing-sample)
  const ieltsCtx = makeBrowserCtx();
  runInNewContext(coreCode, ieltsCtx, { filename: 'lp-ai-verifier.js' });
  runInNewContext(ieltsCode, ieltsCtx, { filename: 'lp-ai-ielts.js' });
  assert.deepEqual(ieltsCtx.LPAIVerifier._loadedModules, ['ielts']);
  const ieltsRep = ieltsCtx.LPAIVerifier.buildDeterministicWritingReport('The chart shows steady growth from 2010 to 2020.', { taskType: 'task1', minWords: 150 });
  assert.equal(ieltsRep.schemaVersion, 2);
  assert.match(ieltsCtx.LPAIVerifier.renderWritingReportHtml(ieltsRep), /lp-v-report/);

  // 5. SW CORE_ASSETS & HTML script tags parity
  const swSrc = loadSrc('../sw.js');
  for (const asset of [
    './assets/lp-ai-verifier.js',
    './assets/lp-ai-ielts.js',
    './assets/lp-ai-writing-sample.js',
    './assets/lp-ai-exams.js'
  ]) {
    assert.ok(swSrc.includes(`"${asset}"`), `sw.js missing ${asset} in CORE_ASSETS`);
  }
  const expectedScripts = [
    ['../ielts/writing/index.html', ['lp-ai-verifier.js?v=14', 'lp-ai-ielts.js?v=1', 'lp-ai-writing-sample.js?v=1']],
    ['../ielts/speaking/index.html', ['lp-ai-verifier.js?v=14', 'lp-ai-ielts.js?v=1']],
    ['../library/index.html', ['lp-ai-verifier.js?v=14', 'lp-ai-ielts.js?v=1']],
    ['../index.html', ['lp-ai-verifier.js?v=14', 'lp-ai-ielts.js?v=1']],
    ['../toeic/speaking-writing/index.html', ['lp-ai-verifier.js?v=14', 'lp-ai-exams.js?v=1']],
    ['../hsk/writing/index.html', ['lp-ai-verifier.js?v=14', 'lp-ai-exams.js?v=1']],
    ['../hsk/speaking/index.html', ['lp-ai-verifier.js?v=14', 'lp-ai-exams.js?v=1']],
    ['../settings/index.html', ['lp-ai-verifier.js?v=14']],
    ['./lp-vocab-custom.js', ['lp-ai-verifier.js?v=28']]
  ];
  for (const [rel, tokens] of expectedScripts) {
    const content = loadSrc(rel);
    for (const tok of tokens) {
      assert.ok(content.includes(tok), `${rel} missing ${tok}`);
    }
  }
});

test('renderUnifiedExamReportHtml uses data-* delegation (no JS onclick string injection) and passes phonetic for HSK SRS', () => {
  const rep = {
    exam: 'hsk_writing',
    scoreDisplay: '78/100',
    levelLabel: 'Đạt HSK 5',
    tierLabel: 'Kiểm định AI',
    summaryVi: 'Tốt',
    sourceText: '测试',
    upgradedSample: '这是一个很好的例子。',
    verification: { verifiedCount: 1, totalChecked: 1, groundingRatePct: 100 },
    criteria: [{ key: "crit'\\x", label: 'Nội dung', score: 20, max: 25, issues: [] }],
    vocabTable: [{ word: '突破', pinyin: 'tū pò', pos: 'v', meaningVi: 'đột phá' }]
  };
  const html = LPAIVerifier.renderUnifiedExamReportHtml(rep, { panelId: "p'\\1", defaultTab: 'upgrade' });
  assert.doesNotMatch(html, /onclick="window\.LPAIVerifier\._/);
  assert.match(html, /data-lp-u-act="tab"/);
  assert.match(html, /data-lp-u-act="save-vocab"/);

  let savedPayload = null;
  const prevWin = globalThis.window;
  globalThis.window = {
    LPVocabCollector: {
      saveWord(payload) {
        savedPayload = payload;
        return payload;
      }
    }
  };
  try {
    LPAIVerifier._saveUnifiedVocab("p'\\1", 0, null);
  } finally {
    if (prevWin === undefined) delete globalThis.window;
    else globalThis.window = prevWin;
  }
  assert.equal(savedPayload?.term, '突破');
  assert.equal(savedPayload?.phonetic, 'tū pò');
  assert.equal(savedPayload?.targetCourse, 'hsk');
});
