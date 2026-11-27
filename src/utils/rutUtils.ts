export const calculateDV = (rut: number): string => {
    let suma = 0;
    let multiplicador = 2;
    rut
      .toString()
      .split('')
      .reverse()
      .forEach((digit) => {
        suma += parseInt(digit, 10) * multiplicador;
        multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
      });
    const resto = suma % 11;
    const dv = 11 - resto;
    return dv === 11 ? '0' : dv === 10 ? 'K' : dv.toString();
  };
  
  export const generateRut = (prefix: number): string => {
    const randomNumber = prefix * 1000000 + Math.floor(Math.random() * 1000000);
    const dv = calculateDV(randomNumber);
    return `${randomNumber}-${dv}`;
  };

export type RutOperation = 'validate' | 'calculate';

type RutResult =
  | { status: 'empty' | 'invalid-format' }
  | {
      status: 'valid' | 'invalid-verifier' | 'calculated';
      verifier: string;
      formats: { dotted: string; hyphenated: string; compact: string };
    };

const rutBodyPattern = '(\\d{1,8}|\\d{1,3}(?:\\.\\d{3}){1,2})';
const rutNumberPattern = new RegExp(`^${rutBodyPattern}$`);
const fullRutPattern = new RegExp(`^${rutBodyPattern}-?([0-9K])$`, 'i');

export const analyzeRut = (input: string, operation: RutOperation): RutResult => {
  const value = input.trim();
  if (!value) return { status: 'empty' };

  const match = value.match(operation === 'validate' ? fullRutPattern : rutNumberPattern);
  if (!match) return { status: 'invalid-format' };

  const body = match[1].replace(/\./g, '');
  if (body.length > 8 || Number(body) === 0) return { status: 'invalid-format' };

  const verifier = calculateDV(Number(body));
  const dottedBody = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const status = operation === 'calculate'
    ? 'calculated'
    : match[2].toUpperCase() === verifier ? 'valid' : 'invalid-verifier';

  return {
    status,
    verifier,
    formats: {
      dotted: `${dottedBody}-${verifier}`,
      hyphenated: `${body}-${verifier}`,
      compact: `${body}${verifier}`,
    },
  };
};
