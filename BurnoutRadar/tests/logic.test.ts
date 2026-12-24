function assertEqual(actual: unknown, expected: unknown, msg?: string) {
  if (actual !== expected) {
    throw new Error(`${msg || 'Assertion failed'}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

function assertDeepEqual(actual: unknown, expected: unknown, msg?: string) {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) {
    throw new Error(`${msg || 'Deep assertion failed'}: expected ${b}, got ${a}`);
  }
}

function assertOk(value: unknown, msg?: string) {
  if (!value) {
    throw new Error(msg || 'Expected truthy value');
  }
}

function assertThrows(fn: () => void, pattern: RegExp) {
  let threw = false;
  try {
    fn();
  } catch (err) {
    threw = true;
    const text = err instanceof Error ? err.message : String(err);
    if (!pattern.test(text)) {
      throw new Error(`Expected error matching ${pattern}, got "${text}"`);
    }
  }
  if (!threw) {
    throw new Error(`Expected function to throw error matching ${pattern}`);
  }
}

const assert = {
  equal: assertEqual,
  deepEqual: assertDeepEqual,
  ok: assertOk,
  throws: assertThrows,
};
import {
  calculateAssessmentScore,
  getRiskLevel,
  normalizeQuestionRisk,
} from '../src/utils/scoringUtils';
import {
  calculateWeeklyStreak,
  getWeekStartKey,
  parseLocalDate,
  toLocalDateString,
} from '../src/utils/dateUtils';
import {
  evaluatePasswordStrength,
  isValidEmail,
  validateRegistrationInput,
} from '../src/utils/validationUtils';
import { generateSmartInsights } from '../src/utils/insightUtils';
import { selectPriorityTemplates } from '../src/utils/recommendationUtils';
import { analyticsService } from '../src/services/analyticsService';
import { AssessmentRecord } from '../src/types';

function makeAllAnswers(val: 1 | 2 | 3 | 4 | 5): Record<string, 1 | 2 | 3 | 4 | 5> {
  return {
    w1: val, w2: val, w3: val, w4: val,
    s1: val, s2: val, s3: val, s4: val,
    c1: val, c2: val, c3: val, c4: val,
    r1: val, r2: val, r3: val, r4: val,
  };
}

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`PASS: ${name}`);
}

// 1. Polarity normalization
test('positive wording reverse-scores correctly', () => {
  assert.equal(normalizeQuestionRisk(5, 'positive'), 0);
  assert.equal(normalizeQuestionRisk(4, 'positive'), 25);
  assert.equal(normalizeQuestionRisk(3, 'positive'), 50);
  assert.equal(normalizeQuestionRisk(2, 'positive'), 75);
  assert.equal(normalizeQuestionRisk(1, 'positive'), 100);
});

test('negative wording forward-scores correctly', () => {
  assert.equal(normalizeQuestionRisk(1, 'negative'), 0);
  assert.equal(normalizeQuestionRisk(2, 'negative'), 25);
  assert.equal(normalizeQuestionRisk(3, 'negative'), 50);
  assert.equal(normalizeQuestionRisk(4, 'negative'), 75);
  assert.equal(normalizeQuestionRisk(5, 'negative'), 100);
});

// 2. Risk categorization thresholds
test('risk level thresholds match specification exactly', () => {
  assert.equal(getRiskLevel(0), 'low');
  assert.equal(getRiskLevel(29), 'low');
  assert.equal(getRiskLevel(30), 'moderate');
  assert.equal(getRiskLevel(59), 'moderate');
  assert.equal(getRiskLevel(60), 'high');
  assert.equal(getRiskLevel(79), 'high');
  assert.equal(getRiskLevel(80), 'very_high');
  assert.equal(getRiskLevel(100), 'very_high');
});

// 3. Full assessment scoring
test('best possible responses yield 0 overall risk', () => {
  const answers = makeAllAnswers(5);
  // negatively worded questions: w3, w4, s3 -> 1 is best
  answers.w3 = 1;
  answers.w4 = 1;
  answers.s3 = 1;
  const result = calculateAssessmentScore(answers);
  assert.equal(result.overallScore, 0);
  assert.equal(result.riskLevel, 'low');
  assert.deepEqual(result.categoryScores, { workload: 0, sleep: 0, control: 0, recovery: 0 });
});

test('worst possible responses yield 100 overall risk', () => {
  const answers = makeAllAnswers(1);
  answers.w3 = 5;
  answers.w4 = 5;
  answers.s3 = 5;
  const result = calculateAssessmentScore(answers);
  assert.equal(result.overallScore, 100);
  assert.equal(result.riskLevel, 'very_high');
});

test('incomplete assessment throws descriptive error', () => {
  const answers = makeAllAnswers(3);
  delete answers.r4;
  assert.throws(() => calculateAssessmentScore(answers), /remaining/i);
});

test('identifies highest risk and strongest category accurately', () => {
  const answers = makeAllAnswers(4);
  answers.w3 = 1; answers.w4 = 1; answers.s3 = 1;
  // Make recovery very poor (high risk)
  answers.r1 = 1; answers.r2 = 1; answers.r3 = 1; answers.r4 = 1;
  // Make control great (0 risk)
  answers.c1 = 5; answers.c2 = 5; answers.c3 = 5; answers.c4 = 5;
  const result = calculateAssessmentScore(answers);
  assert.equal(result.highestRiskCategory, 'recovery');
  assert.equal(result.strongestCategory, 'control');
  assert.equal(result.categoryScores.recovery, 100);
  assert.equal(result.categoryScores.control, 0);
});

// 4. Date utils & streaks
test('local date round-trip avoids timezone drift', () => {
  const d = parseLocalDate('2026-12-24');
  assert.equal(toLocalDateString(d), '2026-12-24');
});

test('weekly streak counts consecutive weeks and resets when broken', () => {
  const today = parseLocalDate('2026-12-24');
  assert.equal(calculateWeeklyStreak([], today), 0);
  assert.equal(calculateWeeklyStreak(['2026-12-22', '2026-12-15', '2026-12-08'], today), 3);
  assert.equal(calculateWeeklyStreak(['2026-12-22', '2026-12-01'], today), 1);
  assert.equal(calculateWeeklyStreak(['2026-11-01'], today), 0);
  assert.equal(getWeekStartKey('2026-12-24'), '2026-12-21');
});

// 5. Validation utils
test('validates emails, password strength, and registration form', () => {
  assert.equal(isValidEmail('alex@example.com'), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(evaluatePasswordStrength('abc').score, 1);
  assert.equal(evaluatePasswordStrength('StrongPass1!').score, 4);

  const errs = validateRegistrationInput({
    fullName: 'A',
    email: 'bad',
    password: 'short',
    confirmPassword: 'diff',
    acceptedTerms: false,
  });
  assert.ok(errs.fullName && errs.email && errs.password && errs.confirmPassword && errs.acceptedTerms);
});

// 6. Smart insights, recommendations & analytics
test('smart insights strictly require real records and stay empty when none exist', () => {
  assert.deepEqual(generateSmartInsights([]), []);
});

test('insights, recommendations, and monthly report aggregate accurately', () => {
  const records: AssessmentRecord[] = [
    {
      id: 'a3', userId: 'u1', overallScore: 60, riskLevel: 'high',
      categoryScores: { workload: 80, sleep: 50, control: 55, recovery: 55 },
      responses: [], highestRiskCategory: 'workload', strongestCategory: 'sleep',
      assessmentDate: '2026-12-21', createdAt: '2026-12-21T10:00:00Z',
    },
    {
      id: 'a2', userId: 'u1', overallScore: 45, riskLevel: 'moderate',
      categoryScores: { workload: 55, sleep: 40, control: 40, recovery: 45 },
      responses: [], highestRiskCategory: 'workload', strongestCategory: 'sleep',
      assessmentDate: '2026-12-14', createdAt: '2026-12-14T10:00:00Z',
    },
    {
      id: 'a1', userId: 'u1', overallScore: 35, riskLevel: 'moderate',
      categoryScores: { workload: 40, sleep: 35, control: 30, recovery: 35 },
      responses: [], highestRiskCategory: 'workload', strongestCategory: 'control',
      assessmentDate: '2026-11-28', createdAt: '2026-11-28T10:00:00Z',
    },
  ];

  const insights = generateSmartInsights(records);
  assert.ok(insights.length > 0);
  assert.ok(insights.some((i) => i.id === 'pattern-rising'));

  const picked = selectPriorityTemplates(records[0]);
  assert.equal(picked.length, 3);
  assert.equal(picked[0].category, 'workload');
  assert.equal(picked[1].category, 'workload');

  const buckets = analyticsService.getMonthlyBuckets(records, 2026);
  assert.equal(buckets.length, 12);
  assert.equal(buckets[11].count, 2); // December
  assert.equal(buckets[11].averageScore, 53);
  assert.equal(buckets[10].count, 1); // November
  assert.equal(buckets[0].averageScore, null); // January has no fake data!

  const decReport = analyticsService.buildMonthlyReport(records, [], 2026, 11);
  assert.equal(decReport.totalAssessments, 2);
  assert.equal(decReport.averageScore, 53);
  assert.equal(decReport.highestRiskCategory, 'workload');
});

console.log(`\nALL ${passed} TESTS PASSED!`);
