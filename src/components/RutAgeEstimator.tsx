import React, { useState } from 'react';
import { rutAgeSources } from '../data/rutAgeReference';
import { estimateAge, estimateAgeWithLegacyFormula, estimateRut, supportedAges } from '../utils/rutAge';
import { analyzeRut } from '../utils/rutUtils';
import EstimateRangeChart from './EstimateRangeChart';

const fieldClass = 'w-full rounded border border-gray-300 px-4 py-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200';
const labelClass = 'mb-2 block text-sm font-semibold text-gray-700';
const numberFormat = new Intl.NumberFormat('es-CL');
const formatRut = (value: number) => numberFormat.format(value);
const formatAge = (value: number) => `${value} ${value === 1 ? 'año' : 'años'}`;
const formatMillions = (value: number) => `${numberFormat.format(value / 1000000)} M`;

const RutAgeEstimator: React.FC = () => {
  const [mode, setMode] = useState('rut');
  const [rutInput, setRutInput] = useState('');
  const [ageInput, setAgeInput] = useState('');
  const year = new Date().getFullYear();
  const ageBounds = supportedAges(year);
  const parsed = analyzeRut(rutInput, 'validate');
  const rutNumber = parsed.status === 'valid' && 'formats' in parsed
    ? Number(parsed.formats.hyphenated.split('-')[0])
    : null;
  const ageEstimate = rutNumber === null ? null : estimateAge(rutNumber, year);
  const legacyEstimate = rutNumber !== null && !ageEstimate
    ? estimateAgeWithLegacyFormula(rutNumber, year)
    : null;
  const age = ageInput === '' ? undefined : Number(ageInput);
  const rutEstimate = age === undefined ? null : estimateRut(age, year);
  const sliderValue = age !== undefined && Number.isInteger(age)
    ? Math.max(ageBounds.min, Math.min(ageBounds.max, age))
    : Math.round((ageBounds.min + ageBounds.max) / 2);
  const direct = mode === 'rut';

  let message = '';
  if (direct && parsed.status !== 'empty' && rutNumber === null) {
    message = 'Ingresa un RUT completo con un dígito verificador válido.';
  } else if (!direct && age !== undefined && !rutEstimate) {
    message = `Ingresa una edad entera de ${ageBounds.min} a ${ageBounds.max} años para ${year}.`;
  }

  return (
    <>
      <h2 className="mb-5 text-2xl font-bold text-gray-800">Estimador de edad</h2>
      <label htmlFor="age-mode" className={labelClass}>Operación</label>
      <select
        id="age-mode" value={mode} className={fieldClass}
        onChange={event => {
          setMode(event.target.value);
          if (event.target.value === 'age' && ageInput === '') setAgeInput(String(sliderValue));
        }}
      >
        <option value="rut">Estimar edad por RUT</option>
        <option value="age">Estimar RUT por edad</option>
      </select>

      <div className="mt-5">
        {direct ? (
          <>
            <label htmlFor="rut-age-input" className={labelClass}>RUT completo</label>
            <input
              id="rut-age-input" value={rutInput} onChange={event => setRutInput(event.target.value)}
              placeholder="Ej. 27.000.000-2" autoComplete="off" spellCheck={false}
              aria-invalid={Boolean(message)} aria-describedby="rut-age-message" className={fieldClass}
            />
          </>
        ) : (
          <>
            <label htmlFor="age-in-years" className={labelClass}>Edad que cumple en {year}</label>
            <input
              id="age-in-years" type="number" step={1} min={ageBounds.min} max={ageBounds.max}
              value={ageInput} onChange={event => setAgeInput(event.target.value)}
              placeholder={String(sliderValue)} aria-invalid={Boolean(message)} aria-describedby="supported-ages rut-age-message"
              className={fieldClass}
            />
            <label htmlFor="age-slider" className="sr-only">Ajustar edad en años</label>
            <input
              id="age-slider" type="range" step={1} min={ageBounds.min} max={ageBounds.max}
              value={sliderValue} onChange={event => setAgeInput(event.target.value)}
              className="mt-3 w-full accent-blue-700"
            />
            <p id="supported-ages" className="text-sm text-gray-600">Cobertura del modelo de {ageBounds.min} a {ageBounds.max} años.</p>
          </>
        )}
      </div>

      <p id="rut-age-message" role="status" className={message ? 'mt-4 rounded border border-yellow-200 bg-yellow-50 p-3 text-sm text-amber-900' : ''}>{message}</p>
      <div aria-live="polite">
        {direct && ageEstimate && (
          <>
            <div className="mt-5 rounded-lg border border-blue-100 bg-blue-50 p-4">
              <p className="text-sm font-semibold text-blue-800">Edad estimada en {year}</p>
              <p className="text-3xl font-bold text-blue-800">{formatAge(ageEstimate.ages.central)}</p>
              <p className="mt-2 text-sm text-gray-700">Año de nacimiento estimado <strong>{ageEstimate.birthYear}</strong></p>
            </div>
            <EstimateRangeChart range={ageEstimate.ages} label="Rango aproximado de edades" format={formatAge} />
          </>
        )}
        {direct && legacyEstimate && (
          <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-900">
            <div className="relative flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold">Estimación con la fórmula genérica</p>
              <details>
                <summary className="flex min-h-8 cursor-pointer items-center rounded px-2 text-sm underline focus-visible:outline-amber-700">
                  Ver fórmula
                </summary>
                <div className="absolute right-0 top-full z-10 mt-1 w-full rounded-lg border border-amber-200 bg-white p-3 text-sm shadow-md sm:w-80">
                  <p><strong>Año de nacimiento</strong> = redondear(1930 + 3,5 × (RUT sin dígito verificador ÷ 1.000.000)).</p>
                  <p className="mt-2"><strong>Edad estimada</strong> = año actual − año de nacimiento.</p>
                </div>
              </details>
            </div>
            <p className="mt-1 text-sm">Para este RUT, la fórmula genérica entrega una edad aproximada sin rango.</p>
            {legacyEstimate.age === null ? (
              <p className="mt-2 font-semibold">
                Edad no estimable. La fórmula devuelve un año futuro ({legacyEstimate.birthYear}).
              </p>
            ) : (
              <>
                <p className="mt-2 text-3xl font-bold">{formatAge(legacyEstimate.age)}</p>
                <p className="mt-2 text-sm">Año de nacimiento estimado <strong>{legacyEstimate.birthYear}</strong></p>
              </>
            )}
          </div>
        )}
        {!direct && rutEstimate && (
          <>
            <div className="mt-5 rounded-lg border border-blue-100 bg-blue-50 p-4">
              <p className="text-sm font-semibold text-blue-800">Número de RUT estimado</p>
              <p className="text-3xl font-bold text-blue-800">{formatRut(rutEstimate.ruts.central)}</p>
              <p className="mt-2 text-sm text-gray-700">Año de nacimiento correspondiente <strong>{rutEstimate.birthYear}</strong></p>
            </div>
            <EstimateRangeChart range={rutEstimate.ruts} label="Rango aproximado de RUT sin dígito verificador" format={formatRut} formatTick={formatMillions} />
          </>
        )}
      </div>

      <p className="mt-5 rounded border border-yellow-200 bg-yellow-50 p-3 text-sm text-gray-700">
        El RUT por sí solo no determina la edad de una persona. Esta aproximación supone una inscripción cercana al nacimiento y usa la edad que se cumple durante el año. Los límites muestran la sensibilidad al número de referencia, sin una probabilidad asociada.
      </p>
      <details className="mt-4 text-sm text-gray-700">
        <summary className="cursor-pointer font-semibold text-blue-800">Metodología y fuentes</summary>
        <p className="mt-2">
          El modelo usa los nacimientos anuales del INE para reconstruir por tramos una secuencia hipotética desde la serie de 28 millones reportada en septiembre de 2025. Los nacimientos son una aproximación al ritmo de asignación. El enrolamiento de extranjeros y las inscripciones tardías pueden desplazar las estimaciones.
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {rutAgeSources.map(source => (
            <li key={source.url}><a href={source.url} className="text-blue-800 underline">{source.name}</a></li>
          ))}
        </ul>
      </details>
    </>
  );
};

export default RutAgeEstimator;
