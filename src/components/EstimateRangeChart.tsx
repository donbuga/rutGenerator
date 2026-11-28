import React from 'react';
import { EstimateRange } from '../utils/rutAge';

interface Props {
  range: EstimateRange;
  label: string;
  format: (value: number) => string;
  formatTick?: (value: number) => string;
}

const EstimateRangeChart: React.FC<Props> = ({ range, label, format, formatTick = format }) => {
  const { min, central, max } = range;
  const magnitude = Math.max(1, 10 ** Math.floor(Math.log10(Math.max(1, (max - min) / 2))));
  const lower = Math.max(0, Math.floor(min / magnitude) * magnitude - magnitude);
  const upper = Math.ceil(max / magnitude) * magnitude + magnitude;
  const position = (value: number) => 100 * (value - lower) / (upper - lower);

  return (
    <figure className="mt-5 rounded-lg border border-gray-200 bg-white p-4">
      <figcaption className="mb-3 text-sm font-semibold text-gray-700">{label}</figcaption>
      <div aria-hidden="true">
        <div className="relative mt-4 h-3 rounded-full bg-gray-200">
          <span
            className="absolute inset-y-0 rounded-full bg-blue-300"
            style={{ left: `${position(min)}%`, width: `${position(max) - position(min)}%` }}
          />
          <span
            className="absolute -top-1 h-5 w-2 -translate-x-1/2 rounded-full bg-blue-800 ring-2 ring-white"
            style={{ left: `${position(central)}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-xs tabular-nums text-gray-600">
          <span>{formatTick(lower)}</span>
          <span>{formatTick(upper)}</span>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-1 text-center text-xs sm:text-sm">
        {([
          ['Mínimo', min], ['Estimado', central], ['Máximo', max],
        ] as const).map(([name, value]) => (
          <div key={name} className={name === 'Estimado' ? 'font-bold text-blue-800' : 'text-gray-700'}>
            <dt>{name}</dt>
            <dd className="tabular-nums">{format(value)}</dd>
          </div>
        ))}
      </dl>
    </figure>
  );
};

export default EstimateRangeChart;
