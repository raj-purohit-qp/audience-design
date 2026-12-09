'use client';

import dynamic from 'next/dynamic';
import { MAMBA_COUNTRY_OPTIONS, normalizeMambaCountries } from '@/data/mock-mamba';

const WuSelect = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuSelect })),
  { ssr: false },
);

export function MambaCountrySelect({
  value,
  onChange,
  disabled = false,
  className = 'w-full',
}: {
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  className?: string;
}) {
  const selectedValues = normalizeMambaCountries(value);
  const selected = MAMBA_COUNTRY_OPTIONS.filter((item) => selectedValues.includes(item.value));

  return (
    <WuSelect
      multiple
      data={MAMBA_COUNTRY_OPTIONS as unknown as Record<string, unknown>[]}
      accessorKey={{ value: 'value', label: 'label' }}
      value={selected as unknown as Record<string, unknown>[]}
      onSelect={(item) => {
        if (disabled) return;
        queueMicrotask(() => {
          const items = (Array.isArray(item) ? item : item ? [item] : []) as { value: string }[];
          onChange(normalizeMambaCountries(items.map((entry) => entry.value)));
        });
      }}
      Label="Countries"
      labelPosition="top"
      variant="outlined"
      className={className}
      disabled={disabled}
      placeholder="Select countries"
    />
  );
}
