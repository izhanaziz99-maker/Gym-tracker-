import React, { useMemo, useState } from 'react';
import { Award, TrendingUp } from 'lucide-react';
import { SessionPoint, WeightUnit } from '../types/gym';
import { formatWeightValue, toDisplayWeight } from '../utils/overload';

export type ChartMode = 'dual' | 'weight' | 'reps' | 'est1rm' | 'volume';

interface OverloadChartProps {
  sessions: SessionPoint[];
  unit: WeightUnit;
  exerciseName: string;
  compact?: boolean;
}

export const OverloadChart: React.FC<OverloadChartProps> = ({
  sessions,
  unit,
  exerciseName,
  compact = false,
}) => {
  const [mode, setMode] = useState<ChartMode>('dual');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const width = 680;
  const height = compact ? 230 : 280;
  const padLeft = 46;
  const padRight = mode === 'dual' ? 42 : 20;
  const padTop = 22;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const chartData = useMemo(() => {
    return sessions.map((s) => ({
      ...s,
      displayWeight: toDisplayWeight(s.topWeightKg, unit),
      displayEst1Rm: toDisplayWeight(s.bestEst1RmKg, unit),
      displayVolume: Math.round(toDisplayWeight(s.totalVolumeKg, unit)),
    }));
  }, [sessions, unit]);

  const activeIdx =
    hoveredIndex !== null && hoveredIndex < chartData.length
      ? hoveredIndex
      : chartData.length > 0
      ? chartData.length - 1
      : null;

  const { leftMin, leftMax, rightMin, rightMax } = useMemo(() => {
    if (chartData.length === 0) {
      return { leftMin: 0, leftMax: 100, rightMin: 0, rightMax: 15 };
    }

    const leftValues = chartData.map((d) => {
      if (mode === 'reps') return d.maxReps;
      if (mode === 'est1rm') return d.displayEst1Rm;
      if (mode === 'volume') return d.displayVolume;
      return d.displayWeight;
    });

    const minL = Math.min(...leftValues);
    const maxL = Math.max(...leftValues);
    const spanL = maxL - minL;
    const padL = spanL === 0 ? Math.max(5, maxL * 0.15) : spanL * 0.22;

    const repValues = chartData.map((d) => d.maxReps);
    const minR = Math.min(...repValues);
    const maxR = Math.max(...repValues);
    const spanR = maxR - minR;
    const padR = spanR === 0 ? 3 : Math.max(1, spanR * 0.25);

    return {
      leftMin: Math.max(0, Math.floor((minL - padL) * 10) / 10),
      leftMax: Math.ceil((maxL + padL) * 10) / 10 || 10,
      rightMin: Math.max(0, Math.floor(minR - padR)),
      rightMax: Math.ceil(maxR + padR) || 12,
    };
  }, [chartData, mode]);

  const getX = (idx: number) => {
    if (chartData.length <= 1) return padLeft + plotW / 2;
    return padLeft + (idx / (chartData.length - 1)) * plotW;
  };

  const getLeftY = (val: number) => {
    const ratio = (val - leftMin) / Math.max(0.0001, leftMax - leftMin);
    return padTop + plotH - ratio * plotH;
  };

  const getRightY = (val: number) => {
    const ratio = (val - rightMin) / Math.max(0.0001, rightMax - rightMin);
    return padTop + plotH - ratio * plotH;
  };

  const primaryPoints = chartData.map((d, i) => {
    const val =
      mode === 'reps'
        ? d.maxReps
        : mode === 'est1rm'
        ? d.displayEst1Rm
        : mode === 'volume'
        ? d.displayVolume
        : d.displayWeight;
    return { x: getX(i), y: getLeftY(val), val };
  });

  const secondaryPoints =
    mode === 'dual'
      ? chartData.map((d, i) => ({
          x: getX(i),
          y: getRightY(d.maxReps),
          val: d.maxReps,
        }))
      : [];

  const primaryPath = primaryPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const primaryAreaPath =
    primaryPoints.length > 1
      ? `${primaryPath} L ${primaryPoints[primaryPoints.length - 1].x.toFixed(1)} ${(
          padTop + plotH
        ).toFixed(1)} L ${primaryPoints[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const secondaryPath = secondaryPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  // Trend deltas from first to latest session
  const trendSummary = useMemo(() => {
    if (chartData.length < 2) return null;
    const first = chartData[0];
    const latest = chartData[chartData.length - 1];
    const weightDelta = Math.round((latest.displayWeight - first.displayWeight) * 10) / 10;
    const repDelta = latest.maxReps - first.maxReps;
    const e1rmDelta = Math.round((latest.displayEst1Rm - first.displayEst1Rm) * 10) / 10;
    return { weightDelta, repDelta, e1rmDelta };
  }, [chartData]);

  const leftTicks = useMemo(() => {
    const steps = 4;
    const arr: number[] = [];
    for (let i = 0; i <= steps; i++) {
      arr.push(leftMin + ((leftMax - leftMin) * i) / steps);
    }
    return arr;
  }, [leftMin, leftMax]);

  const rightTicks = useMemo(() => {
    const steps = 4;
    const arr: number[] = [];
    for (let i = 0; i <= steps; i++) {
      arr.push(Math.round(rightMin + ((rightMax - rightMin) * i) / steps));
    }
    return arr;
  }, [rightMin, rightMax]);

  const activeSession = activeIdx !== null ? chartData[activeIdx] : null;

  return (
    <div className="bg-[#111318] border border-[#222630] rounded-xl p-4 sm:p-5">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <TrendingUp className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span>Progressive Overload Trend</span>
            {trendSummary && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    trendSummary.e1rmDelta >= 0 ? 'text-emerald-400 font-mono' : 'text-zinc-400 font-mono'
                  }
                >
                  {trendSummary.weightDelta >= 0 ? '+' : ''}
                  {trendSummary.weightDelta} {unit} / {trendSummary.repDelta >= 0 ? '+' : ''}
                  {trendSummary.repDelta} reps
                </span>
              </>
            )}
          </div>
          <h3 className="text-base font-semibold text-zinc-100 truncate mt-0.5">{exerciseName}</h3>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#090A0D] border border-[#1E222B] rounded-lg self-start sm:self-auto overflow-x-auto max-w-full">
          {(
            [
              { id: 'dual', label: 'Weight & Reps' },
              { id: 'weight', label: 'Weight' },
              { id: 'reps', label: 'Reps' },
              { id: 'est1rm', label: 'Est. 1RM' },
              { id: 'volume', label: 'Volume' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === tab.id
                  ? 'bg-[#1D212B] text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {chartData.length === 0 ? (
        <div className="h-[220px] flex flex-col items-center justify-center text-center border border-dashed border-[#222630] rounded-lg bg-[#0C0E12] px-4">
          <TrendingUp className="w-6 h-6 text-zinc-600 mb-2" />
          <p className="text-sm font-medium text-zinc-300">No logged sessions yet</p>
          <p className="text-xs text-zinc-500 mt-1 max-w-xs">
            Log your first weight and rep set to start plotting progressive overload trends.
          </p>
        </div>
      ) : (
        <>
          {/* Active Session Readout Strip */}
          {activeSession && (
            <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-2 mb-3 rounded-lg bg-[#0B0D11] border border-[#1C2029] text-xs">
              <div className="flex items-center gap-2 text-zinc-300">
                <span className="font-medium text-zinc-100">{activeSession.label}</span>
                <span className="text-zinc-600">·</span>
                <span className="text-zinc-400">
                  {activeSession.setsCount} {activeSession.setsCount === 1 ? 'set' : 'sets'}
                </span>
                {activeSession.hasPr && (
                  <>
                    <span className="text-zinc-600">·</span>
                    <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
                      <Award className="w-3.5 h-3.5" />
                      PR Session
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-4 font-mono text-xs">
                <span className="text-zinc-200">
                  <span className="text-zinc-500 mr-1">Top</span>
                  {activeSession.displayWeight} {unit}
                </span>
                <span className="text-emerald-400">
                  <span className="text-zinc-500 mr-1">Max Reps</span>
                  {activeSession.maxReps}
                </span>
                <span className="text-zinc-300 hidden sm:inline">
                  <span className="text-zinc-500 mr-1">1RM</span>
                  {formatWeightValue(activeSession.bestEst1RmKg, unit)} {unit}
                </span>
                <span className="text-zinc-400 hidden md:inline">
                  <span className="text-zinc-500 mr-1">Vol</span>
                  {activeSession.displayVolume} {unit}
                </span>
              </div>
            </div>
          )}

          {/* SVG Line Chart */}
          <div className="relative w-full">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-auto select-none overflow-visible"
              role="img"
              aria-label={`Progressive overload chart for ${exerciseName}`}
            >
              <defs>
                <linearGradient id="ironPrimaryArea" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={mode === 'reps' ? '#34D399' : '#F4F4F5'}
                    stopOpacity="0.14"
                  />
                  <stop
                    offset="100%"
                    stopColor={mode === 'reps' ? '#34D399' : '#F4F4F5'}
                    stopOpacity="0"
                  />
                </linearGradient>
              </defs>

              {/* Horizontal Gridlines + Left Axis Labels */}
              {leftTicks.map((tick, idx) => {
                const y = getLeftY(tick);
                const label =
                  mode === 'reps' || mode === 'volume'
                    ? `${Math.round(tick)}`
                    : Number.isInteger(tick)
                    ? `${tick}`
                    : tick.toFixed(1);
                return (
                  <g key={idx}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={width - padRight}
                      y2={y}
                      stroke="#1D2028"
                      strokeWidth="1"
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      className="fill-zinc-500 text-[10px] font-mono"
                    >
                      {label}
                    </text>
                  </g>
                );
              })}

              {/* Right Axis Labels (Reps in Dual Mode) */}
              {mode === 'dual' &&
                rightTicks.map((tick, idx) => {
                  const y = getRightY(tick);
                  return (
                    <text
                      key={idx}
                      x={width - padRight + 8}
                      y={y + 3.5}
                      textAnchor="start"
                      className="fill-emerald-400/80 text-[10px] font-mono"
                    >
                      {tick}r
                    </text>
                  );
                })}

              {/* X-Axis Date Labels */}
              {chartData.map((d, i) => {
                // Skip intermediate labels if many points
                const step = chartData.length > 8 ? Math.ceil(chartData.length / 7) : 1;
                if (i !== 0 && i !== chartData.length - 1 && i % step !== 0) return null;
                const x = getX(i);
                return (
                  <text
                    key={d.date}
                    x={x}
                    y={height - 10}
                    textAnchor="middle"
                    className={`text-[10px] font-mono ${
                      activeIdx === i ? 'fill-zinc-200 font-semibold' : 'fill-zinc-500'
                    }`}
                  >
                    {d.label}
                  </text>
                );
              })}

              {/* Active Vertical Crosshair */}
              {activeIdx !== null && primaryPoints[activeIdx] && (
                <line
                  x1={primaryPoints[activeIdx].x}
                  y1={padTop}
                  x2={primaryPoints[activeIdx].x}
                  y2={padTop + plotH}
                  stroke="#343947"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
              )}

              {/* Area Fill */}
              {primaryAreaPath && <path d={primaryAreaPath} fill="url(#ironPrimaryArea)" />}

              {/* Secondary Line (Max Reps in Dual Mode) */}
              {mode === 'dual' && secondaryPoints.length > 1 && (
                <path
                  d={secondaryPath}
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Primary Line */}
              {primaryPoints.length > 1 && (
                <path
                  d={primaryPath}
                  fill="none"
                  stroke={mode === 'reps' ? '#34D399' : '#F4F4F5'}
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Data Points */}
              {secondaryPoints.map((p, i) => (
                <circle
                  key={`rep-${i}`}
                  cx={p.x}
                  cy={p.y}
                  r={activeIdx === i ? 4.5 : 3}
                  fill="#090A0D"
                  stroke="#34D399"
                  strokeWidth="2"
                />
              ))}

              {primaryPoints.map((p, i) => {
                const isPr = chartData[i].hasPr;
                const isActive = activeIdx === i;
                return (
                  <g key={`pri-${i}`}>
                    {isPr && (
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={isActive ? 9 : 7}
                        fill="rgba(245, 158, 11, 0.14)"
                        stroke="#F59E0B"
                        strokeWidth="1.2"
                      />
                    )}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isActive ? 5 : 3.5}
                      fill={isPr ? '#F59E0B' : mode === 'reps' ? '#34D399' : '#F4F4F5'}
                      stroke="#090A0D"
                      strokeWidth="1.5"
                    />
                  </g>
                );
              })}

              {/* Wide invisible hover columns for smooth scrubbing */}
              {chartData.map((d, i) => {
                const x = getX(i);
                const colWidth =
                  chartData.length <= 1 ? plotW : plotW / Math.max(1, chartData.length - 1);
                return (
                  <rect
                    key={`hit-${d.date}`}
                    x={Math.max(padLeft, x - colWidth / 2)}
                    y={padTop}
                    width={colWidth}
                    height={plotH}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIndex(i)}
                    onClick={() => setHoveredIndex(i)}
                  />
                );
              })}
            </svg>
          </div>

          {/* Chart Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 mt-2 pt-2 border-t border-[#1B1E26] text-xs text-zinc-400">
            <div className="flex items-center gap-4">
              {mode === 'dual' ? (
                <>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-zinc-100 inline-block" />
                    Top Weight ({unit})
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 border-t-2 border-dashed border-emerald-400 inline-block" />
                    Max Reps
                  </span>
                </>
              ) : (
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`w-3 h-0.5 inline-block ${
                      mode === 'reps' ? 'bg-emerald-400' : 'bg-zinc-100'
                    }`}
                  />
                  {mode === 'weight'
                    ? `Top Weight (${unit})`
                    : mode === 'reps'
                    ? 'Max Reps per Session'
                    : mode === 'est1rm'
                    ? `Estimated 1RM (${unit})`
                    : `Session Volume (${unit})`}
                </span>
              )}
            </div>

            <span className="inline-flex items-center gap-1.5 text-amber-400/90">
              <Award className="w-3.5 h-3.5" />
              PR Marker
            </span>
          </div>
        </>
      )}
    </div>
  );
};
