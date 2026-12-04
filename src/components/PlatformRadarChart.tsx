import { useState } from 'react';
import { PlatformCoverageSummary } from '../utils/suggestions';
import { PlatformId } from '../types/controls';

interface PlatformRadarChartProps {
  coverage: PlatformCoverageSummary[];
  onSelectPlatform?: (platformId: PlatformId) => void;
}

export function PlatformRadarChart({
  coverage,
  onSelectPlatform,
}: PlatformRadarChartProps) {
  const [hoveredId, setHoveredId] = useState<PlatformId | null>(null);

  const size = 340;
  const center = size / 2;
  const radius = 112;
  const totalAxes = coverage.length;

  const angleForIndex = (index: number) =>
    (Math.PI * 2 * index) / totalAxes - Math.PI / 2;

  const pointAt = (index: number, ratio: number) => {
    const angle = angleForIndex(index);
    return {
      x: center + Math.cos(angle) * radius * ratio,
      y: center + Math.sin(angle) * radius * ratio,
    };
  };

  // Rings at 25%, 50%, 75%, 100%
  const ringLevels = [0.25, 0.5, 0.75, 1];

  // Current coverage polygon (normalized to 100% of target)
  const actualPoints = coverage
    .map((item, idx) => {
      const ratio = Math.max(0.12, Math.min(1, item.coveragePct / 100));
      const p = pointAt(idx, ratio);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  // Average skill depth polygon (avgLevel / 4)
  const depthPoints = coverage
    .map((item, idx) => {
      const ratio = Math.max(0.12, Math.min(1, item.averageLevel / 4));
      const p = pointAt(idx, ratio);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const hoveredItem =
    coverage.find((c) => c.platformId === hoveredId) ?? coverage[0];

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-4 mb-2">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Multi-Platform Redundancy Radar
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Independent coverage vs. target staffing across installed automation stacks
          </p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row items-center gap-6 my-2">
        <div className="relative shrink-0">
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="overflow-visible max-w-full h-auto"
            role="img"
            aria-label="Multi-platform redundancy radar chart"
          >
            {/* Concentric polygon grid rings */}
            {ringLevels.map((ring) => {
              const pts = coverage
                .map((_, idx) => {
                  const p = pointAt(idx, ring);
                  return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                })
                .join(' ');
              return (
                <polygon
                  key={ring}
                  points={pts}
                  fill="none"
                  stroke="currentColor"
                  className={
                    ring === 1
                      ? 'text-slate-300 dark:text-slate-700'
                      : 'text-slate-200 dark:text-slate-800'
                  }
                  strokeWidth={ring === 1 ? 1.25 : 1}
                  strokeDasharray={ring === 1 ? '4 3' : undefined}
                />
              );
            })}

            {/* Axis spokes */}
            {coverage.map((item, idx) => {
              const outer = pointAt(idx, 1);
              return (
                <line
                  key={item.platformId}
                  x1={center}
                  y1={center}
                  x2={outer.x}
                  y2={outer.y}
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-800"
                  strokeWidth={1}
                />
              );
            })}

            {/* Mean team skill depth polygon */}
            <polygon
              points={depthPoints}
              fill="rgba(100, 116, 139, 0.14)"
              stroke="#64748b"
              strokeWidth={1.5}
              strokeDasharray="3 3"
            />

            {/* Independent coverage polygon */}
            <polygon
              points={actualPoints}
              fill="rgba(37, 99, 235, 0.18)"
              stroke="#2563eb"
              strokeWidth={2}
            />

            {/* Interactive vertices & labels */}
            {coverage.map((item, idx) => {
              const ratio = Math.max(0.12, Math.min(1, item.coveragePct / 100));
              const vertex = pointAt(idx, ratio);
              const labelPos = pointAt(idx, 1.24);
              const isRisk = item.status === 'Single-Point Risk';
              const isWatch = item.status === 'Watch';
              const isHovered = hoveredId === item.platformId;

              const vertexColor = isRisk
                ? '#dc2626'
                : isWatch
                  ? '#d97706'
                  : '#2563eb';

              const angleDeg = (angleForIndex(idx) * 180) / Math.PI;
              const textAnchor =
                Math.abs(Math.cos(angleForIndex(idx))) < 0.2
                  ? 'middle'
                  : Math.cos(angleForIndex(idx)) > 0
                    ? 'start'
                    : 'end';
              const dy =
                angleDeg > -110 && angleDeg < -70
                  ? '-0.2em'
                  : angleDeg > 70 && angleDeg < 110
                    ? '0.9em'
                    : '0.35em';

              return (
                <g
                  key={item.platformId}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredId(item.platformId)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => onSelectPlatform?.(item.platformId)}
                >
                  <circle
                    cx={vertex.x}
                    cy={vertex.y}
                    r={isHovered ? 6.5 : 4.5}
                    fill={vertexColor}
                    stroke="#ffffff"
                    strokeWidth={1.5}
                  />
                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    dy={dy}
                    textAnchor={textAnchor}
                    className={`text-[11px] font-medium select-none transition-colors ${
                      isHovered
                        ? 'fill-blue-600 dark:fill-blue-400 font-semibold'
                        : isRisk
                          ? 'fill-red-600 dark:fill-red-400'
                          : 'fill-slate-600 dark:fill-slate-300'
                    }`}
                  >
                    {item.shortName}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Interactive Inspector & Legend */}
        <div className="flex-1 w-full space-y-4">
          {hoveredItem && (
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {hoveredItem.name}
                </span>
                <span
                  className={`text-xs font-medium ${
                    hoveredItem.status === 'Nominal'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : hoveredItem.status === 'Watch'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-red-700 dark:text-red-400'
                  }`}
                >
                  {hoveredItem.status}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 mt-2">
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Independent
                  </div>
                  <div className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {hoveredItem.independentCount}/{hoveredItem.targetCount}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Assisted (L2)
                  </div>
                  <div className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {hoveredItem.assistedCount} eng
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Team Mean
                  </div>
                  <div className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    L{hoveredItem.averageLevel} / 4.0
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-sm bg-blue-600/25 border border-blue-600 shrink-0" />
              <span>Independent Redundancy (% of target L3+ engineers)</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-sm bg-slate-500/20 border border-dashed border-slate-500 shrink-0" />
              <span>Mean Team Competency Depth (Level 0–4)</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full bg-red-600 shrink-0" />
              <span>Single-Point Coverage Risk (1 or fewer L3+ responders)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
