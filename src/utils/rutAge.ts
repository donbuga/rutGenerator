import { annualBirths, runReference } from '../data/rutAgeReference';

export interface EstimateRange {
  min: number;
  central: number;
  max: number;
}

const referenceMidpoint = (runReference.min + runReference.max) / 2;
const referenceRadius = (runReference.max - runReference.min) / 2;

export const ageModelPoints = (() => {
  const points = [{ year: runReference.year, rut: referenceMidpoint }];
  for (const [year, births] of [...annualBirths].reverse()) {
    const next = points[points.length - 1];
    if (year < next.year) points.push({ year, rut: next.rut - births * (next.year - year) });
  }
  return points.reverse();
})();

const first = ageModelPoints[0];
const last = ageModelPoints[ageModelPoints.length - 1];
export const supportedRuts = { min: Math.ceil(first.rut), max: Math.floor(last.rut) };

const interpolate = (value: number, from: 'year' | 'rut', to: 'year' | 'rut') => {
  const index = ageModelPoints.findIndex((point, i) => i > 0 && value <= point[from]);
  const lower = ageModelPoints[index - 1];
  const upper = ageModelPoints[index];
  return lower[to] + (upper[to] - lower[to]) * (value - lower[from]) / (upper[from] - lower[from]);
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export const supportedAges = (year = new Date().getFullYear()) => ({
  min: year - Math.floor(last.year),
  max: year - Math.floor(first.year),
});

export const estimateAge = (rut: number, year = new Date().getFullYear()) => {
  if (!Number.isInteger(rut) || rut < supportedRuts.min || rut > supportedRuts.max) return null;

  const birthYear = (offset: number) =>
    Math.floor(interpolate(clamp(rut + offset, first.rut, last.rut), 'rut', 'year'));

  const centralBirthYear = birthYear(0);
  return {
    birthYear: centralBirthYear,
    ages: {
      min: year - birthYear(referenceRadius),
      central: year - centralBirthYear,
      max: year - birthYear(-referenceRadius),
    } as EstimateRange,
  };
};

export const estimateAgeWithLegacyFormula = (rut: number, year = new Date().getFullYear()) => {
  const birthYear = Math.round(1930 + 3.5 * (rut / 1000000));
  return { birthYear, age: birthYear <= year ? year - birthYear : null };
};

export const estimateRut = (age: number, year = new Date().getFullYear()) => {
  const { min, max } = supportedAges(year);
  if (!Number.isInteger(age) || age < min || age > max) return null;

  const birthYear = year - age;
  const endYear = Math.min(birthYear + 1, last.year);
  const firstRut = interpolate(birthYear, 'year', 'rut');
  const lastRut = interpolate(endYear, 'year', 'rut');
  // El comienzo de la cohorte siguiente es exclusivo, salvo en el corte del modelo.
  const centralUpper = endYear === last.year ? Math.floor(lastRut) : Math.ceil(lastRut) - 1;

  return {
    birthYear,
    ruts: {
      min: Math.max(supportedRuts.min, Math.ceil(firstRut - referenceRadius)),
      central: clamp(Math.round((firstRut + lastRut) / 2), Math.ceil(firstRut), centralUpper),
      max: Math.min(supportedRuts.max, Math.ceil(lastRut + referenceRadius) - 1),
    } as EstimateRange,
  };
};
