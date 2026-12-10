'use client';

import { useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { formatMambaProjectId, MAMBA_CUSTOM_VARIABLES } from '@/data/mock-mamba';
import { MambaLiveSurveyUrlField } from './MambaShared';
import { MambaAddVendorModal, MambaRemoveVendorModal, MambaVendorSelect } from './MambaVendorSelect';

const WuSelect = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuSelect })),
  { ssr: false },
);
const WuInput = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuInput })),
  { ssr: false },
);
const WuCopyToClipboard = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuCopyToClipboard })),
  { ssr: false },
);

function MappingSelect({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <WuSelect
      data={MAMBA_CUSTOM_VARIABLES as unknown as Record<string, unknown>[]}
      accessorKey={{ value: 'value', label: 'label' }}
      value={
        (MAMBA_CUSTOM_VARIABLES.find((item) => item.value === value) ?? undefined) as unknown as Record<
          string,
          unknown
        >
      }
      onSelect={(item) => {
        if (disabled) return;
        queueMicrotask(() => onChange((item as { value: string }).value));
      }}
      variant="outlined"
      className="w-full"
      disabled={disabled}
    />
  );
}

function LiveField({
  label,
  extra,
  className = '',
  children,
}: {
  label: string;
  extra?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`min-w-0 ${className}`}>
      <div className="mb-1.5 flex h-5 items-center gap-1.5">
        <span className="truncate text-xs font-medium text-[#54606b]">{label}</span>
        {extra}
      </div>
      {children}
    </div>
  );
}

export function MambaLiveMappingFields({
  assumedIr,
  assumedLoi,
  vendors,
  vendorProjectId,
  projectMapping,
  respondentMapping,
  projectPin,
  surveyLink = '',
  onAssumedIrChange,
  onAssumedLoiChange,
  onVendorsChange,
  onVendorProjectIdChange,
  onProjectMappingChange,
  onRespondentMappingChange,
  disabled = false,
  allowRemoveVendor = false,
}: {
  assumedIr: string;
  assumedLoi: string;
  vendors: string[];
  vendorProjectId: string;
  projectMapping: string;
  respondentMapping: string;
  projectPin?: string;
  surveyLink?: string;
  onAssumedIrChange: (value: string) => void;
  onAssumedLoiChange: (value: string) => void;
  onVendorsChange: (value: string[]) => void;
  onVendorProjectIdChange: (value: string) => void;
  onProjectMappingChange: (value: string) => void;
  onRespondentMappingChange: (value: string) => void;
  disabled?: boolean;
  allowRemoveVendor?: boolean;
}) {
  const pin = projectPin ? formatMambaProjectId(projectPin) : '';
  const [addingVendor, setAddingVendor] = useState(false);
  const [removingVendor, setRemovingVendor] = useState(false);

  return (
    <div className="space-y-3">
    <div className="grid w-full items-start gap-3 overflow-x-auto [grid-template-columns:5.5rem_5.5rem_minmax(12rem,1.4fr)_minmax(8rem,1fr)_minmax(9rem,1.1fr)_minmax(9rem,1.1fr)]">
      <LiveField label="Assumed IR">
        <WuInput
          variant="outlined"
          value={assumedIr}
          disabled={disabled}
          onChange={(event) => onAssumedIrChange(event.target.value.replace(/[^0-9]/g, '').slice(0, 3))}
          className="w-full"
        />
      </LiveField>
      <LiveField label="Assumed LOI">
        <WuInput
          variant="outlined"
          value={assumedLoi}
          disabled={disabled}
          onChange={(event) => onAssumedLoiChange(event.target.value.replace(/[^0-9]/g, '').slice(0, 3))}
          className="w-full"
        />
      </LiveField>
      <LiveField label="Vendors">
        <MambaVendorSelect
          value={vendors}
          onChange={onVendorsChange}
          disabled={disabled}
          hideLabel
          className="w-full"
          allowRemove={allowRemoveVendor}
          onRequestAdd={() => {
            window.setTimeout(() => setAddingVendor(true), 50);
          }}
          onRequestRemove={() => {
            window.setTimeout(() => setRemovingVendor(true), 50);
          }}
        />
      </LiveField>
      <LiveField label="Vendor-side project ID">
        <WuInput
          variant="outlined"
          value={vendorProjectId}
          disabled={disabled}
          onChange={(event) => onVendorProjectIdChange(event.target.value)}
          className="w-full"
        />
      </LiveField>
      <LiveField
        label="Project mapping"
        extra={
          pin ? (
            <>
              <span className="font-mono text-xs tabular-nums text-[#1a2340]">{pin}</span>
              <WuCopyToClipboard textToCopy={pin} notificationText="Copied" />
            </>
          ) : null
        }
      >
        <MappingSelect value={projectMapping} onChange={onProjectMappingChange} disabled={disabled} />
      </LiveField>
      <LiveField label="Respondent mapping">
        <MappingSelect
          value={respondentMapping}
          onChange={onRespondentMappingChange}
          disabled={disabled}
        />
      </LiveField>
    </div>
    <MambaLiveSurveyUrlField
      surveyLink={surveyLink}
      projectMapping={projectMapping}
      respondentMapping={respondentMapping}
      projectPin={projectPin}
    />
    <MambaAddVendorModal
      open={addingVendor && !disabled}
      onOpenChange={setAddingVendor}
      onAdded={(vendor) => {
        onVendorsChange([...vendors.filter((item) => item !== vendor), vendor]);
      }}
    />
    <MambaRemoveVendorModal
      open={removingVendor && !disabled}
      onOpenChange={setRemovingVendor}
      onRemoved={(vendor) => {
        onVendorsChange(vendors.filter((item) => item.toLowerCase() !== vendor.toLowerCase()));
      }}
    />
    </div>
  );
}
