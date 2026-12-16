'use client';

import { useMemo } from 'react';
import dynamic from 'next/dynamic';
import { MAMBA_CLIENT_ACCOUNTS } from '@/data/mock-mamba';

const WuCombobox = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuCombobox })),
  { ssr: false },
);

export type ClientEmailFilterOption = {
  value: string;
  label: string;
};

const ALL_CLIENTS_OPTION: ClientEmailFilterOption = {
  value: 'all',
  label: 'All clients',
};

interface MambaClientEmailFilterProps {
  value: string;
  onChange: (email: string) => void;
  /** When true, shows a top label (dashboard). Tickets use aria-label only. */
  showLabel?: boolean;
  className?: string;
}

export function mambaClientEmailOptions(): ClientEmailFilterOption[] {
  const accounts = [...MAMBA_CLIENT_ACCOUNTS]
    .sort((a, b) => a.email.localeCompare(b.email))
    .map((account) => ({
      value: account.email,
      label: account.email,
    }));
  return [ALL_CLIENTS_OPTION, ...accounts];
}

export function MambaClientEmailFilter({
  value,
  onChange,
  showLabel = false,
  className,
}: MambaClientEmailFilterProps) {
  const options = useMemo(() => mambaClientEmailOptions(), []);
  const selected =
    options.find((option) => option.value === value) ?? ALL_CLIENTS_OPTION;

  return (
    <WuCombobox
      data={options as unknown as Record<string, unknown>[]}
      accessorKey={{ value: 'value', label: 'label' }}
      value={selected as unknown as Record<string, unknown>}
      onSelect={(item) =>
        queueMicrotask(() => onChange((item as ClientEmailFilterOption).value))
      }
      enableSearch
      variant="outlined"
      placeholder="Search client email"
      Label={showLabel ? 'Client' : undefined}
      labelPosition={showLabel ? 'top' : undefined}
      className={className}
      aria-label="Client"
      maxHeight={280}
      noDataContent={
        <p className="px-3 py-2 text-xs text-[#8c9baa]">No clients match that email.</p>
      }
    />
  );
}
