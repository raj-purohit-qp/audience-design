'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useWuShowToast } from '@npm-questionpro/wick-ui-lib';
import { SettingsCard } from '@/components/admin/panel-settings/SettingsCard';
import {
  DEFAULT_SPECIALIZED_SAMPLE_SETTINGS,
  getSpecializedSampleUserSettings,
  saveSpecializedSampleUserSettings,
  SPECIALIZED_SAMPLE_COUNTRY_OPTIONS,
  SPECIALIZED_SAMPLE_CUSTOM_VARIABLE_OPTIONS,
  type SpecializedSampleUserSettings,
} from '@/data/mock-user-settings';
import { SettingsFieldRow } from './SettingsFieldRow';

const WuButton = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuButton })),
  { ssr: false },
);
const WuInput = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuInput })),
  { ssr: false },
);
const WuSelect = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuSelect })),
  { ssr: false },
);

function digits(value: string, maxLength: number) {
  return value.replace(/[^0-9]/g, '').slice(0, maxLength);
}

export function SpecializedSampleSettingsTab() {
  const { showToast } = useWuShowToast();
  const [saved, setSaved] = useState<SpecializedSampleUserSettings>(DEFAULT_SPECIALIZED_SAMPLE_SETTINGS);
  const [draft, setDraft] = useState<SpecializedSampleUserSettings>(DEFAULT_SPECIALIZED_SAMPLE_SETTINGS);
  const [responses, setResponses] = useState(String(DEFAULT_SPECIALIZED_SAMPLE_SETTINGS.requiredResponses));
  const [ir, setIr] = useState(String(DEFAULT_SPECIALIZED_SAMPLE_SETTINGS.irPercent));
  const [days, setDays] = useState(String(DEFAULT_SPECIALIZED_SAMPLE_SETTINGS.completionDays));

  useEffect(() => {
    const next = getSpecializedSampleUserSettings();
    setSaved(next);
    setDraft(next);
    setResponses(String(next.requiredResponses));
    setIr(String(next.irPercent));
    setDays(String(next.completionDays));
  }, []);

  const dirty =
    Number(responses) !== saved.requiredResponses ||
    Number(ir) !== saved.irPercent ||
    Number(days) !== saved.completionDays ||
    draft.country !== saved.country ||
    draft.customVariable !== saved.customVariable;

  const canSave =
    Number(responses) > 0 &&
    Number(ir) > 0 &&
    Number(ir) <= 100 &&
    Number(days) > 0 &&
    Boolean(draft.country) &&
    Boolean(draft.customVariable);

  function handleSave() {
    if (!canSave) {
      showToast({
        message: 'Enter country, required responses, IR, completion days, and custom variable.',
        variant: 'error',
      });
      return;
    }
    const next = saveSpecializedSampleUserSettings({
      country: draft.country,
      requiredResponses: Number(responses),
      irPercent: Number(ir),
      completionDays: Number(days),
      customVariable: draft.customVariable,
    });
    setSaved(next);
    setDraft(next);
    showToast({ message: 'Specialized sample defaults saved.', variant: 'success' });
  }

  function handleReset() {
    setDraft(saved);
    setResponses(String(saved.requiredResponses));
    setIr(String(saved.irPercent));
    setDays(String(saved.completionDays));
    showToast({ message: 'Specialized sample defaults reset.', variant: 'success' });
  }

  const selectedCountry =
    SPECIALIZED_SAMPLE_COUNTRY_OPTIONS.find((item) => item.value === draft.country) ??
    SPECIALIZED_SAMPLE_COUNTRY_OPTIONS[0];
  const selectedCustomVariable =
    SPECIALIZED_SAMPLE_CUSTOM_VARIABLE_OPTIONS.find((item) => item.value === draft.customVariable) ??
    SPECIALIZED_SAMPLE_CUSTOM_VARIABLE_OPTIONS[0];

  return (
    <SettingsCard title="Default settings">
      <div className="max-w-xl space-y-4">
        <SettingsFieldRow label="Country">
          <WuSelect
            data={SPECIALIZED_SAMPLE_COUNTRY_OPTIONS as unknown as Record<string, unknown>[]}
            accessorKey={{ value: 'value', label: 'label' }}
            value={selectedCountry as unknown as Record<string, unknown>}
            onSelect={(item) =>
              queueMicrotask(() => setDraft((current) => ({ ...current, country: (item as { value: string }).value })))
            }
            variant="outlined"
            className="w-56"
            aria-label="Country"
          />
        </SettingsFieldRow>
        <SettingsFieldRow label="Required responses in count" htmlFor="ss-responses">
          <WuInput
            id="ss-responses"
            variant="outlined"
            value={responses}
            onChange={(event) => setResponses(digits(event.target.value, 7))}
            className="w-40"
            aria-label="Required responses in count"
          />
        </SettingsFieldRow>
        <SettingsFieldRow label="IR in percentage" htmlFor="ss-ir">
          <WuInput
            id="ss-ir"
            variant="outlined"
            value={ir}
            onChange={(event) => setIr(digits(event.target.value, 3))}
            className="w-40"
            aria-label="IR in percentage"
          />
        </SettingsFieldRow>
        <SettingsFieldRow label="Completion in days" htmlFor="ss-days">
          <WuInput
            id="ss-days"
            variant="outlined"
            value={days}
            onChange={(event) => setDays(digits(event.target.value, 3))}
            className="w-40"
            aria-label="Completion in days"
          />
        </SettingsFieldRow>
        <SettingsFieldRow label="Custom variable">
          <WuSelect
            data={SPECIALIZED_SAMPLE_CUSTOM_VARIABLE_OPTIONS as unknown as Record<string, unknown>[]}
            accessorKey={{ value: 'value', label: 'label' }}
            value={selectedCustomVariable as unknown as Record<string, unknown>}
            onSelect={(item) =>
              queueMicrotask(() =>
                setDraft((current) => ({ ...current, customVariable: (item as { value: string }).value })),
              )
            }
            variant="outlined"
            className="w-56"
            aria-label="Custom variable"
          />
        </SettingsFieldRow>
        <div className="flex items-center gap-4 pt-2">
          <WuButton color="primary" onClick={handleSave} disabled={!canSave || !dirty}>
            Save
          </WuButton>
          <WuButton variant="link" color="primary" onClick={handleReset} disabled={!dirty}>
            Reset
          </WuButton>
        </div>
      </div>
    </SettingsCard>
  );
}
