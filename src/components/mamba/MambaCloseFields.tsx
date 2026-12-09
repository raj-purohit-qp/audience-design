'use client';

import dynamic from 'next/dynamic';
import { formatCurrency } from '@/data/mock-audience-projects';
import { mambaCloseCredits, mambaCloseTotalCost } from '@/data/mock-mamba';

const WuInput = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuInput })),
  { ssr: false },
);

export function MambaCloseFields({
  buyingCpi,
  sellingCpi,
  accountName,
  responses,
  totalCost,
  credits,
  onResponsesChange,
  onTotalCostChange,
  onCreditsChange,
  disabled = false,
}: {
  buyingCpi?: number;
  sellingCpi?: number;
  accountName?: string;
  responses: string;
  totalCost: string;
  credits: string;
  onResponsesChange: (value: string) => void;
  onTotalCostChange: (value: string) => void;
  onCreditsChange: (value: string) => void;
  disabled?: boolean;
}) {
  function handleResponsesChange(raw: string) {
    const next = raw.replace(/[^0-9]/g, '');
    onResponsesChange(next);
    const count = Number(next);
    const safe = Number.isFinite(count) ? count : 0;
    onTotalCostChange(mambaCloseTotalCost(buyingCpi, safe).toFixed(2));
    onCreditsChange(mambaCloseCredits(sellingCpi, safe).toFixed(2));
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-[#54606b]">
        Confirm responses collected, total cost, and credits to deduct
        {accountName ? ` from ${accountName}` : ' from the client account'}. Defaults use buying CPI
        {buyingCpi != null ? ` (${formatCurrency(buyingCpi)})` : ''}
        {', '}
        selling CPI
        {sellingCpi != null ? ` (${formatCurrency(sellingCpi)})` : ''}
        {', and responses already collected.'}
      </p>
      <div className="grid gap-4 sm:grid-cols-3">
        <WuInput
          Label="Responses collected"
          labelPosition="top"
          variant="outlined"
          value={responses}
          disabled={disabled}
          onChange={(event) => handleResponsesChange(event.target.value)}
          className="w-full"
        />
        <WuInput
          Label="Total cost"
          labelPosition="top"
          variant="outlined"
          value={totalCost}
          disabled={disabled}
          onChange={(event) => onTotalCostChange(event.target.value.replace(/[^0-9.]/g, ''))}
          className="w-full"
          Icon={<span className="text-xs text-[#8c9baa]">$</span>}
          iconPosition="left"
        />
        <WuInput
          Label="Credits to deduct"
          labelPosition="top"
          variant="outlined"
          value={credits}
          disabled={disabled}
          onChange={(event) => onCreditsChange(event.target.value.replace(/[^0-9.]/g, ''))}
          className="w-full"
          Icon={<span className="text-xs text-[#8c9baa]">$</span>}
          iconPosition="left"
        />
      </div>
      <p className="text-xs text-[#8c9baa]">
        Total cost defaults to buying CPI × responses collected. Credits to deduct default to selling CPI ×
        responses collected.
      </p>
    </div>
  );
}
