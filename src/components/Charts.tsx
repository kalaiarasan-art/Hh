import { useMemo, useState } from 'react';
import type { VitalReading, VitalType } from '../types/health';
import { VITAL_META, evaluateVital, formatVitalValue } from '../utils/healthEngine';

interface MiniSparklineProps {
  readings: VitalReading[];
  color?: string;
}

export function MiniSparkline({ readings, color = '#0f766e' }: MiniSparklineProps) {
  const points = useMemo(() => {
    const ordered = [...readings]
      .sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime())
      .slice(-10);
    if (ordered.length < 2) return null;

    const values = ordered.map((r) => r.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    const width = 96;
    const height = 28;
    const pad = 3;

    const coords = ordered.map((r, i) => {
      const x = pad + (i / (ordered.length - 1)) * (width - pad * 2);
      const y = height - pad - ((r.value - min) / span) * (height - pad * 2);
      return { x, y };
    });

    const d = coords
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');
    const last = coords[coords.length - 1];
    return { d, last, width, height };
  }, [readings]);

  if (!points) {
    return <div className="h-7 w-24 text-right font-mono text-[11px] text-slate-400">—</div>;
  }

  return (
    <svg
      width={points.width}
      height={points.height}
      viewBox={`0 0 ${points.width} ${points.height}`}
      className="shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <path
        d={points.d}
        fill="none"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={points.last.x} cy={points.last.y} r="2.5" fill={color} />
    </svg>
  );
}

interface TrendChartProps {
  type: VitalType;
  readings: VitalReading[];
}

export function TrendChart({ type, readings }: TrendChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const meta = VITAL_META[type];

  const ordered = useMemo(
    () =>
      [...readings].sort(
        (a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime(),
      ),
    [readings],
  );

  if (ordered.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center border border-dashed border-slate-200 rounded-lg bg-slate-50/70 px-6 text-center">
        <div>
          <p className="text-sm font-medium text-slate-700">No {meta.label.toLowerCase()} readings in this timeframe</p>
          <p className="mt-1 text-xs text-slate-500">Log a reading or switch to a wider timeframe to inspect trends.</p>
        </div>
      </div>
    );
  }

  const width = 760;
  const height = 250;
  const padLeft = 48;
  const padRight = 24;
  const padTop = 22;
  const padBottom = 36;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const primaryVals = ordered.map((r) => r.value);
  const secondaryVals =
    type === 'blood_pressure'
      ? ordered.map((r) => r.secondaryValue).filter((v): v is number => typeof v === 'number')
      : [];

  const rawMin = Math.min(...primaryVals, ...secondaryVals, meta.normalMin);
  const rawMax = Math.max(...primaryVals, ...secondaryVals, meta.normalMax);
  const margin = Math.max((rawMax - rawMin) * 0.14, meta.decimals > 0 ? 0.5 : 4);
  const yMin = Math.floor(rawMin - margin);
  const yMax = Math.ceil(rawMax + margin);
  const ySpan = yMax - yMin || 1;

  const xAt = (idx: number) =>
    ordered.length === 1
      ? padLeft + plotW / 2
      : padLeft + (idx / (ordered.length - 1)) * plotW;

  const yAt = (val: number) => padTop + ((yMax - val) / ySpan) * plotH;

  const linePath = ordered
    .map((r, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(r.value).toFixed(1)}`)
    .join(' ');

  const secondaryPath =
    type === 'blood_pressure' && ordered.every((r) => typeof r.secondaryValue === 'number')
      ? ordered
          .map(
            (r, i) =>
              `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(r.secondaryValue as number).toFixed(1)}`,
          )
          .join(' ')
      : null;

  const areaPath =
    ordered.length > 1
      ? `${linePath} L ${xAt(ordered.length - 1).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${xAt(0).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : null;

  const bandTop = Math.max(padTop, Math.min(padTop + plotH, yAt(meta.normalMax)));
  const bandBottom = Math.max(padTop, Math.min(padTop + plotH, yAt(meta.normalMin)));
  const bandHeight = Math.max(0, bandBottom - bandTop);

  const yTicks = [yMin, yMin + ySpan * 0.33, yMin + ySpan * 0.66, yMax];
  const labelIndices =
    ordered.length <= 6
      ? ordered.map((_, i) => i)
      : [
          0,
          Math.floor((ordered.length - 1) * 0.33),
          Math.floor((ordered.length - 1) * 0.66),
          ordered.length - 1,
        ];

  const activePoint = hoveredIdx !== null ? ordered[hoveredIdx] : null;
  const activeEval = activePoint
    ? evaluateVital(type, activePoint.value, activePoint.secondaryValue, activePoint.context)
    : null;

  return (
    <div className="relative">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-teal-700" aria-hidden="true" />
            {type === 'blood_pressure' ? 'Systolic' : meta.label}
          </span>
          {secondaryPath && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-slate-500" aria-hidden="true" />
              Diastolic
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-3.5 rounded-[2px] bg-emerald-500/15 border border-emerald-600/20" aria-hidden="true" />
            {type === 'blood_pressure' ? 'Systolic target' : 'Reference band'} ({meta.normalMin}–{meta.normalMax} {meta.unit})
          </span>
        </div>
        {activePoint && activeEval ? (
          <div className="font-mono text-xs text-slate-800 tabular-nums">
            <span className="font-semibold">
              {formatVitalValue(type, activePoint.value, activePoint.secondaryValue)} {meta.unit}
            </span>
            <span className="mx-1.5 text-slate-300">·</span>
            <span>{activeEval.label}</span>
            <span className="mx-1.5 text-slate-300">·</span>
            <span className="text-slate-500">
              {new Date(activePoint.recordedAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </div>
        ) : (
          <span className="text-xs text-slate-400">Hover data points for exact reading</span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto max-h-64 select-none"
        role="img"
        aria-label={`${meta.label} trend chart showing ${ordered.length} readings`}
        onMouseLeave={() => setHoveredIdx(null)}
      >
        {/* Reference normal band */}
        {bandHeight > 0 && (
          <rect
            x={padLeft}
            y={bandTop}
            width={plotW}
            height={bandHeight}
            fill="#10b981"
            fillOpacity="0.08"
          />
        )}

        {/* Horizontal grid lines */}
        {yTicks.map((tick, i) => {
          const y = yAt(tick);
          return (
            <g key={i}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
              <text
                x={padLeft - 10}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 font-mono text-[11px] tabular-nums"
              >
                {meta.decimals > 0 ? tick.toFixed(1) : Math.round(tick)}
              </text>
            </g>
          );
        })}

        {/* Area under primary curve */}
        {areaPath && type !== 'blood_pressure' && (
          <path d={areaPath} fill="#0f766e" fillOpacity="0.06" />
        )}

        {/* Diastolic secondary line */}
        {secondaryPath && (
          <path
            d={secondaryPath}
            fill="none"
            stroke="#64748b"
            strokeWidth="1.75"
            strokeDasharray="4 4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Primary line */}
        <path
          d={linePath}
          fill="none"
          stroke="#0f766e"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Hover hairline */}
        {hoveredIdx !== null && (
          <line
            x1={xAt(hoveredIdx)}
            y1={padTop}
            x2={xAt(hoveredIdx)}
            y2={padTop + plotH}
            stroke="#94a3b8"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        )}

        {/* Interactive points */}
        {ordered.map((r, i) => {
          const cx = xAt(i);
          const cy = yAt(r.value);
          const status = evaluateVital(type, r.value, r.secondaryValue, r.context).status;
          const dotColor =
            status === 'alert' ? '#be123c' : status === 'watch' ? '#b45309' : '#0f766e';
          const isHovered = hoveredIdx === i;

          return (
            <g key={r.id}>
              {typeof r.secondaryValue === 'number' && type === 'blood_pressure' && (
                <circle
                  cx={cx}
                  cy={yAt(r.secondaryValue)}
                  r={isHovered ? 4.5 : 3}
                  fill="#ffffff"
                  stroke="#64748b"
                  strokeWidth="1.75"
                />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={isHovered ? 5.5 : 3.5}
                fill={dotColor}
                stroke="#ffffff"
                strokeWidth="1.75"
              />
              <rect
                x={cx - Math.max(18, plotW / Math.max(ordered.length * 2, 2))}
                y={padTop}
                width={Math.max(36, plotW / Math.max(ordered.length, 1))}
                height={plotH}
                fill="transparent"
                className="cursor-crosshair"
                onMouseEnter={() => setHoveredIdx(i)}
                onFocus={() => setHoveredIdx(i)}
              />
            </g>
          );
        })}

        {/* X-axis date labels */}
        {labelIndices.map((idx) => {
          const r = ordered[idx];
          const label = new Date(r.recordedAt).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
          });
          return (
            <text
              key={idx}
              x={xAt(idx)}
              y={height - 10}
              textAnchor="middle"
              className="fill-slate-400 font-mono text-[11px]"
            >
              {label}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
