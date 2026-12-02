import * as React from 'react';
import { cn } from '../../lib/utils';

export type DonutChartVariant =
  | 'default'
  | 'primary'
  | 'success'
  | 'warning'
  | 'error'
  | 'destructive'
  | 'info'
  | 'muted';

export type DonutChartSize = 'sm' | 'md' | 'lg';

export interface DonutChartProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Current numeric value represented by the ring. */
  value: number;
  /** Minimum value of the scale (default 0). */
  min?: number;
  /** Maximum value of the scale (default 100). */
  max?: number;
  /** Semantic color token for the filled arc. */
  variant?: DonutChartVariant;
  /** Ring diameter preset: sm (16px), md (20px), lg (28px). */
  size?: DonutChartSize;
  /** Whether to display the numeric value beside the ring (default true). */
  showValue?: boolean;
  /** Which side of the ring to place the numeric value when `showValue` is true (default "left"). */
  valuePosition?: 'left' | 'right';
  /** Optional custom formatter for the displayed value. */
  formatValue?: (value: number) => React.ReactNode;
  /** Accessible label for the meter (e.g. "Stress score"). */
  label?: string;
}

const SIZE_CONFIG: Record<DonutChartSize, { px: number; stroke: number; textClass: string }> = {
  sm: { px: 16, stroke: 2.5, textClass: 'text-xs' },
  md: { px: 20, stroke: 3, textClass: 'text-sm' },
  lg: { px: 28, stroke: 3.5, textClass: 'text-base' },
};

const VARIANT_TONE: Record<DonutChartVariant, string> = {
  default: 'var(--color-primary, #346BEA)',
  primary: 'var(--color-primary, #346BEA)',
  success: 'var(--color-success, #2E7D32)',
  warning: 'var(--color-warning, #E65100)',
  error: 'var(--color-error, #C62828)',
  destructive: 'var(--color-destructive, #C62828)',
  info: 'var(--color-info, #346BEA)',
  muted: 'var(--color-muted-foreground, #8C8C8C)',
};

/**
 * Compact inline donut / progress ring for displaying a bounded quantity with semantic color,
 * optionally paired with its numeric value beside the ring.
 */
function DonutChart({
  value,
  min = 0,
  max = 100,
  variant = 'default',
  size = 'md',
  showValue = true,
  valuePosition = 'left',
  formatValue,
  label,
  className,
  ...props
}: DonutChartProps) {
  const safeValue = Number.isFinite(value) ? value : min;
  const span = max - min;
  const ratio = span > 0 ? Math.max(0, Math.min(1, (safeValue - min) / span)) : 0;

  const { px, stroke, textClass } = SIZE_CONFIG[size];
  const radius = (px - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);
  const tone = VARIANT_TONE[variant];
  const displayValue = formatValue ? formatValue(safeValue) : String(safeValue);

  const ring = (
    <svg
      width={px}
      height={px}
      viewBox={`0 0 ${px} ${px}`}
      aria-hidden="true"
      className="shrink-0"
      style={{ transform: 'rotate(-90deg)' }}
    >
      <circle
        cx={px / 2}
        cy={px / 2}
        r={radius}
        fill="none"
        stroke="var(--color-border, rgba(255, 255, 255, 0.14))"
        strokeWidth={stroke}
      />
      {ratio > 0 && (
        <circle
          cx={px / 2}
          cy={px / 2}
          r={radius}
          fill="none"
          stroke={tone}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 200ms ease' }}
        />
      )}
    </svg>
  );

  const numberNode = showValue ? (
    <span className={cn('font-medium tabular-nums leading-none', textClass)}>{displayValue}</span>
  ) : null;

  return (
    <div
      role="meter"
      aria-valuenow={safeValue}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-label={label}
      className={cn('inline-flex items-center gap-2', className)}
      {...props}
    >
      {valuePosition === 'left' && numberNode}
      {ring}
      {valuePosition === 'right' && numberNode}
    </div>
  );
}

export { DonutChart };
