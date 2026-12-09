'use client';

export const MAMBA_CHART_COLORS = {
  gross: '#1b87e6',
  cost: '#f9ab00',
  net: '#188038',
  created: '#1b87e6',
  launched: '#7c5cbf',
  completed: '#188038',
  palette: ['#1b87e6', '#188038', '#f9ab00', '#7c5cbf', '#0d7377', '#d93025', '#54606b'],
};

export interface BarSeries {
  label: string;
  color: string;
  values: number[];
}

export interface PieSlice {
  label: string;
  value: number;
  color?: string;
}

function maxValue(series: BarSeries[]): number {
  return Math.max(1, ...series.flatMap((item) => item.values));
}

export function MambaBarChart({
  categories,
  series,
  formatTick,
}: {
  categories: string[];
  series: BarSeries[];
  formatTick?: (value: number) => string;
}) {
  const peak = maxValue(series);
  const format = formatTick ?? ((value: number) => value.toLocaleString());

  if (categories.length === 0) {
    return <p className="text-sm text-[#8c9baa]">No data for this period.</p>;
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4 text-xs text-[#54606b]">
        {series.map((item) => (
          <span key={item.label} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
            {item.label}
          </span>
        ))}
      </div>
      <div className="flex items-end gap-3 overflow-x-auto pb-1 pt-2">
        {categories.map((category, index) => (
          <div key={category} className="flex min-w-[4.5rem] flex-1 flex-col items-center gap-2">
            <div className="flex h-40 items-end justify-center gap-1">
              {series.map((item) => {
                const value = item.values[index] ?? 0;
                const height = Math.max(value > 0 ? 6 : 0, Math.round((value / peak) * 160));
                return (
                  <div
                    key={item.label}
                    className="w-3.5 rounded-t-sm"
                    style={{ height, backgroundColor: item.color }}
                    title={`${item.label}: ${format(value)}`}
                  />
                );
              })}
            </div>
            <p className="max-w-[5.5rem] truncate text-center text-[11px] text-[#54606b]" title={category}>
              {category}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MambaPieChart({ slices }: { slices: PieSlice[] }) {
  const total = slices.reduce((sum, item) => sum + item.value, 0);
  if (total <= 0) {
    return <p className="text-sm text-[#8c9baa]">No data for this period.</p>;
  }

  const colored = slices.map((item, index) => ({
    ...item,
    color: item.color ?? MAMBA_CHART_COLORS.palette[index % MAMBA_CHART_COLORS.palette.length],
  }));

  let cursor = 0;
  const stops = colored.map((item) => {
    const start = (cursor / total) * 360;
    cursor += item.value;
    const end = (cursor / total) * 360;
    return `${item.color} ${start}deg ${end}deg`;
  });

  return (
    <div className="flex flex-wrap items-center gap-6">
      <div
        className="h-40 w-40 shrink-0 rounded-full"
        style={{ background: `conic-gradient(${stops.join(', ')})` }}
        role="img"
        aria-label={colored.map((item) => `${item.label} ${item.value}`).join(', ')}
      />
      <ul className="space-y-2 text-sm text-[#1a2340]">
        {colored.map((item) => (
          <li key={item.label} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
            <span>{item.label}</span>
            <span className="text-[#8c9baa]">
              {item.value.toLocaleString()} ({Math.round((item.value / total) * 100)}%)
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
