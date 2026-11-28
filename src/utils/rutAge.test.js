import { ageModelPoints, estimateAge, estimateAgeWithLegacyFormula, estimateRut, supportedAges, supportedRuts } from './rutAge';

test('uses observed annual differences to set continuous interpolation segments', () => {
  for (let index = 1; index < ageModelPoints.length - 1; index += 1) {
    const point = ageModelPoints[index];
    const left = estimateAge(Math.floor(point.rut), 2026);
    const right = estimateAge(Math.ceil(point.rut), 2026);
    expect(left.birthYear).toBe(point.year - 1);
    expect(right.birthYear).toBe(point.year);
    expect(left.ages.central - right.ages.central).toBe(1);
  }
  expect(ageModelPoints[1].rut - ageModelPoints[0].rut).toBe(250643);
  expect(ageModelPoints[2].rut - ageModelPoints[1].rut).toBe(247358);
});

test('direct and inverse modes agree across cohorts and their scenario limits', () => {
  const { min, max } = supportedAges(2026);
  for (let age = min; age <= max; age += 1) {
    const { ruts, birthYear } = estimateRut(age, 2026);
    expect(estimateAge(ruts.central, 2026)).toMatchObject({ birthYear, ages: { central: age } });
    for (const rut of [ruts.min, ruts.max]) {
      const { ages } = estimateAge(rut, 2026);
      expect(ages.min).toBeLessThanOrEqual(age);
      expect(ages.max).toBeGreaterThanOrEqual(age);
    }
  }
});

test('includes model boundaries and rejects extrapolation or noninteger input', () => {
  const { min, max } = supportedAges(2026);
  expect(estimateAge(supportedRuts.min, 2026).ages.central).toBe(max);
  expect(estimateAge(supportedRuts.max, 2026).ages.central).toBe(min);
  expect(estimateAge(supportedRuts.min - 1, 2026)).toBeNull();
  expect(estimateAge(supportedRuts.max + 1, 2026)).toBeNull();
  expect(estimateAge(supportedRuts.min + 0.5, 2026)).toBeNull();
  expect(estimateRut(min - 1, 2026)).toBeNull();
  expect(estimateRut(max + 1, 2026)).toBeNull();
  expect(estimateRut(min + 0.5, 2026)).toBeNull();
});

test('picks up a new local calendar year at runtime', () => {
  jest.useFakeTimers();
  try {
    jest.setSystemTime(new Date(2026, 11, 31, 12));
    const before = estimateAge(27000000);
    const bounds = supportedAges();
    jest.setSystemTime(new Date(2027, 0, 1, 12));
    expect(estimateAge(27000000).ages.central).toBe(before.ages.central + 1);
    expect(supportedAges().max).toBe(bounds.max + 1);
    expect(estimateRut(before.ages.central + 1).birthYear).toBe(before.birthYear);
  } finally {
    jest.useRealTimers();
  }
});

test('the legacy formula rounds the birth year and uses the supplied calendar year', () => {
  expect(estimateAgeWithLegacyFormula(12345678, 2026)).toEqual({ birthYear: 1973, age: 53 });
  expect(estimateAgeWithLegacyFormula(12345678, 2027)).toEqual({ birthYear: 1973, age: 54 });
  expect(estimateAgeWithLegacyFormula(30000000, 2026)).toEqual({ birthYear: 2035, age: null });
});
