import { analyzeRut } from './rutUtils';

test.each([
  ['12.345.678-5', '5'],
  ['12345678-5', '5'],
  ['123456785', '5'],
  ['12.345.6785', '5'],
  ['  12.345.670-k  ', 'K'],
  ['12345670K', 'K'],
  ['12.345.675-0', '0'],
  ['1-9', '9'],
])('validates %s with verifier %s', (input, verifier) => {
  expect(analyzeRut(input, 'validate')).toMatchObject({ status: 'valid', verifier });
});

test('returns the expected verifier and all corrected formats', () => {
  expect(analyzeRut('12.345.678-K', 'validate')).toEqual({
    status: 'invalid-verifier',
    verifier: '5',
    formats: {
      dotted: '12.345.678-5',
      hyphenated: '12345678-5',
      compact: '123456785',
    },
  });
});

test.each([
  '12.34.567-5', '123.456.789-5', '1234567895', '1',
  '12.345.678-', '12.345.678--5', '12.345.678- 5',
  '12 345678-5', '12.345.678-X', '00-0', '１２３４５６７８-5',
])('rejects malformed full RUT %s', (input) => {
  expect(analyzeRut(input, 'validate')).toEqual({ status: 'invalid-format' });
});

test.each([
  [' 12.345.670 ', 'K', '12.345.670-K'],
  ['12345675', '0', '12.345.675-0'],
])('calculates the verifier of %s', (input, verifier, dotted) => {
  expect(analyzeRut(input, 'calculate')).toMatchObject({
    status: 'calculated',
    verifier,
    formats: { dotted },
  });
});

test.each(['123456789', '00000000', '12.345.678-5', '1234.ABC', '1.23.456'])(
  'rejects malformed base number %s',
  (input) => {
    expect(analyzeRut(input, 'calculate')).toEqual({ status: 'invalid-format' });
  }
);

test.each(['', '  \t  '])('treats blank input %p as empty in both modes', (input) => {
  expect(analyzeRut(input, 'validate')).toEqual({ status: 'empty' });
  expect(analyzeRut(input, 'calculate')).toEqual({ status: 'empty' });
});
