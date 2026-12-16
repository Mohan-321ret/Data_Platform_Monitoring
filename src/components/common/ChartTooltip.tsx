interface TooltipPayloadEntry {
  name?: string;
  value?: number | string;
  color?: string;
  unit?: string;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
  valueSuffix?: string;
}

export function ChartTooltip({
  active,
  payload,
  label,
  valueSuffix = '',
}: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <div className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 shadow-lg">
      {label && (
        <div className="mb-1.5 border-b border-[var(--border-subtle)] pb-1 text-xs font-semibold text-[var(--text-primary)]">
          {label}
        </div>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div
            key={`${entry.name ?? idx}`}
            className="flex items-center justify-between gap-4 text-xs"
          >
            <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
              <span
                className="h-2 w-2 shrink-0 rounded-sm"
                style={{ backgroundColor: entry.color ?? 'var(--accent-primary)' }}
                aria-hidden="true"
              />
              <span>{entry.name}</span>
            </span>
            <span className="font-mono font-medium tabular-nums text-[var(--text-primary)]">
              {typeof entry.value === 'number'
                ? entry.value.toLocaleString()
                : entry.value}
              {entry.unit ?? valueSuffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
