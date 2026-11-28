import React, { useRef, useState } from 'react';
import { analyzeRut, RutOperation } from '../utils/rutUtils';

const copyFormats = [
  { key: 'dotted', label: 'Con puntos y guion' },
  { key: 'hyphenated', label: 'Sin puntos, con guion' },
  { key: 'compact', label: 'Sin puntos ni guion' },
] as const;

const fieldClass = 'w-full rounded border border-gray-300 px-4 py-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200';

const RutValidator: React.FC = () => {
  const [operation, setOperation] = useState<RutOperation>('validate');
  const [input, setInput] = useState('');
  const [copyMessage, setCopyMessage] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const copyRequest = useRef(0);
  const validating = operation === 'validate';
  const result = analyzeRut(input, operation);
  const invalid = result.status === 'invalid-format' || result.status === 'invalid-verifier';

  const resetCopyMessage = () => {
    copyRequest.current += 1;
    setCopyMessage('');
  };

  const copyRut = async (value: string) => {
    const request = ++copyRequest.current;
    setCopyMessage('');

    try {
      await navigator.clipboard.writeText(value);
      if (request === copyRequest.current) setCopyMessage(`Copiado: ${value}`);
    } catch {
      if (request === copyRequest.current) setCopyMessage('No se pudo copiar. Puedes seleccionar el RUT y copiarlo manualmente.');
    }
  };

  return (
    <>
      <h2 className="mb-5 text-2xl font-bold text-gray-800">Validador de RUT</h2>

      <label htmlFor="rut-operation" className="mb-2 block text-sm font-semibold text-gray-700">Operación</label>
      <select
        id="rut-operation"
        value={operation}
        onChange={(event) => {
          setOperation(event.target.value as RutOperation);
          resetCopyMessage();
        }}
        className={fieldClass}
      >
        <option value="validate">Validar RUT completo</option>
        <option value="calculate">Calcular dígito verificador</option>
      </select>

      <label htmlFor="rut-validator-input" className="mb-2 mt-5 block text-sm font-semibold text-gray-700">
        {validating ? 'RUT completo' : 'Número de RUT sin dígito verificador'}
      </label>
      <div className="flex gap-2">
        <input
          ref={inputRef}
          id="rut-validator-input"
          type="text"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={invalid}
          aria-describedby="rut-validation-result"
          value={input}
          placeholder={validating ? 'Ej. 12.345.678-5' : 'Ej. 12345678'}
          onChange={(event) => {
            setInput(event.target.value);
            resetCopyMessage();
          }}
          className={`min-w-0 ${fieldClass}`}
        />
        <button
          type="button"
          disabled={!input}
          onClick={() => {
            setInput('');
            resetCopyMessage();
            inputRef.current?.focus();
          }}
          className="rounded border border-gray-300 px-3 text-sm font-semibold text-gray-700 hover:bg-gray-100 focus-visible:outline-blue-600 disabled:opacity-50"
        >
          Limpiar
        </button>
      </div>

      <div id="rut-validation-result" role="status">
        {result.status === 'invalid-format' && (
          <div className="mt-5 rounded border border-red-200 bg-red-50 p-4 text-red-800">
            <p className="font-semibold">{validating ? 'RUT inválido: formato incorrecto' : 'Número de RUT inválido'}</p>
            <p className="mt-1 text-sm">
              {validating
                ? 'Ingresa un número de 1 a 8 cifras con su dígito verificador, por ejemplo 12.345.678-5.'
                : 'Ingresa un número de 1 a 8 cifras mayor que cero, con o sin puntos, sin dígito verificador.'}
            </p>
          </div>
        )}
        {'formats' in result && (
          <div className={`mt-5 rounded border p-4 ${invalid
            ? 'border-red-200 bg-red-50 text-red-800'
            : 'border-green-200 bg-green-50 text-green-800'}`}>
            <p className="font-semibold">
              {result.status === 'valid' && 'RUT válido según módulo 11'}
              {result.status === 'invalid-verifier' && 'RUT inválido: dígito verificador incorrecto'}
              {result.status === 'calculated' && 'Dígito verificador calculado'}
            </p>
            <p className="mt-1 text-sm">Dígito verificador correcto <strong>{result.verifier}</strong></p>
            <p className="mt-1 text-sm">
              {invalid ? 'RUT corregido' : 'RUT completo'} <strong>{result.formats.dotted}</strong>
            </p>
          </div>
        )}
      </div>

      {'formats' in result && (
        <fieldset className="mt-5">
          <legend className="text-sm font-semibold text-gray-700">Copiar RUT</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {copyFormats.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                aria-label={`Copiar RUT ${result.formats[key]} (${label.toLowerCase()})`}
                onClick={() => copyRut(result.formats[key])}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-semibold tabular-nums text-blue-800 hover:bg-blue-100 focus-visible:outline-blue-600"
              >
                {result.formats[key]}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 shrink-0"
                >
                  <rect x="8" y="8" width="12" height="12" rx="2" />
                  <path d="M16 4H6a2 2 0 0 0-2 2v10" />
                </svg>
              </button>
            ))}
          </div>
          <p role="status" className="mt-2 text-sm text-gray-700">{copyMessage}</p>
        </fieldset>
      )}

      <p className="mt-5 text-sm text-gray-600">
        La validación es matemática y no confirma que el RUT esté asignado a una persona.
      </p>
    </>
  );
};

export default RutValidator;
