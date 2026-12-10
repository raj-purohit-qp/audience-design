'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useWuShowToast } from '@npm-questionpro/wick-ui-lib';
import { SettingsCard } from '@/components/admin/panel-settings/SettingsCard';
import {
  DEFAULT_INSTANT_ANSWERS_SETTINGS,
  getInstantAnswersUserSettings,
  INSTANT_ANSWERS_COUNTRY_OPTIONS,
  INSTANT_ANSWERS_QUESTION_TYPES,
  INSTANT_ANSWERS_RESPONSE_PRESETS,
  INSTANT_ANSWERS_SURVEY_LOCATIONS,
  saveInstantAnswersUserSettings,
  type InstantAnswersUserSettings,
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

function SlackMark() {
  return (
    <svg width="36" height="36" viewBox="0 0 122.8 122.8" aria-hidden="true" className="shrink-0">
      <path
        fill="#E01E5A"
        d="M25.8 77.6c0 7.1-5.8 12.9-12.9 12.9S0 84.7 0 77.6s5.8-12.9 12.9-12.9h12.9v12.9zm6.5 0c0-7.1 5.8-12.9 12.9-12.9s12.9 5.8 12.9 12.9v32.3c0 7.1-5.8 12.9-12.9 12.9s-12.9-5.8-12.9-12.9V77.6z"
      />
      <path
        fill="#36C5F0"
        d="M45.2 25.8c-7.1 0-12.9-5.8-12.9-12.9S38.1 0 45.2 0s12.9 5.8 12.9 12.9v12.9H45.2zm0 6.5c7.1 0 12.9 5.8 12.9 12.9s-5.8 12.9-12.9 12.9H12.9C5.8 58.1 0 52.3 0 45.2s5.8-12.9 12.9-12.9h32.3z"
      />
      <path
        fill="#2EB67D"
        d="M97 45.2c0-7.1 5.8-12.9 12.9-12.9s12.9 5.8 12.9 12.9-5.8 12.9-12.9 12.9H97V45.2zm-6.5 0c0 7.1-5.8 12.9-12.9 12.9s-12.9-5.8-12.9-12.9V12.9C64.7 5.8 70.5 0 77.6 0s12.9 5.8 12.9 12.9v32.3z"
      />
      <path
        fill="#ECB22E"
        d="M77.6 97c7.1 0 12.9 5.8 12.9 12.9s-5.8 12.9-12.9 12.9-12.9-5.8-12.9-12.9V97h12.9zm0-6.5c-7.1 0-12.9-5.8-12.9-12.9s5.8-12.9 12.9-12.9h32.3c7.1 0 12.9 5.8 12.9 12.9s-5.8 12.9-12.9 12.9H77.6z"
      />
    </svg>
  );
}

export function InstantAnswersSettingsTab() {
  const { showToast } = useWuShowToast();
  const [saved, setSaved] = useState<InstantAnswersUserSettings>(DEFAULT_INSTANT_ANSWERS_SETTINGS);
  const [draft, setDraft] = useState<InstantAnswersUserSettings>(DEFAULT_INSTANT_ANSWERS_SETTINGS);
  const [customOpen, setCustomOpen] = useState(false);
  const [customValue, setCustomValue] = useState('');

  useEffect(() => {
    const next = getInstantAnswersUserSettings();
    setSaved(next);
    setDraft(next);
    const isPreset = INSTANT_ANSWERS_RESPONSE_PRESETS.some((item) => item === next.responses);
    setCustomOpen(!isPreset);
    setCustomValue(String(next.responses));
  }, []);

  const dirty =
    draft.surveyLocation !== saved.surveyLocation ||
    draft.country !== saved.country ||
    draft.questionType !== saved.questionType ||
    draft.responses !== saved.responses;

  function persist(next: InstantAnswersUserSettings, message: string) {
    const savedNext = saveInstantAnswersUserSettings(next);
    setSaved(savedNext);
    setDraft(savedNext);
    showToast({ message, variant: 'success' });
  }

  function handleSave() {
    persist(draft, 'Survey creation defaults saved.');
  }

  function handleReset() {
    setDraft(saved);
    const isPreset = INSTANT_ANSWERS_RESPONSE_PRESETS.some((item) => item === saved.responses);
    setCustomOpen(!isPreset);
    setCustomValue(String(saved.responses));
    showToast({ message: 'Survey creation defaults reset.', variant: 'success' });
  }

  function handleSlack() {
    const next = { ...draft, slackConnected: !draft.slackConnected };
    persist(
      next,
      next.slackConnected ? 'Slack connected for Instant answers.' : 'Slack disconnected.',
    );
  }

  const selectedCountry =
    INSTANT_ANSWERS_COUNTRY_OPTIONS.find((item) => item.value === draft.country) ??
    INSTANT_ANSWERS_COUNTRY_OPTIONS[0];
  const selectedQuestion =
    INSTANT_ANSWERS_QUESTION_TYPES.find((item) => item.value === draft.questionType) ??
    INSTANT_ANSWERS_QUESTION_TYPES[0];
  const selectedLocation =
    INSTANT_ANSWERS_SURVEY_LOCATIONS.find((item) => item.value === draft.surveyLocation) ?? undefined;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <SettingsCard title="Survey creation defaults">
        <div className="space-y-4">
          <SettingsFieldRow label="Default survey location">
            <WuSelect
              data={INSTANT_ANSWERS_SURVEY_LOCATIONS as unknown as Record<string, unknown>[]}
              accessorKey={{ value: 'value', label: 'label' }}
              value={(selectedLocation as unknown as Record<string, unknown>) ?? undefined}
              onSelect={(item) =>
                queueMicrotask(() =>
                  setDraft((current) => ({ ...current, surveyLocation: (item as { value: string }).value })),
                )
              }
              variant="outlined"
              className="w-44"
              placeholder="Select..."
              aria-label="Default survey location"
            />
          </SettingsFieldRow>
          <SettingsFieldRow label="Default country">
            <WuSelect
              data={INSTANT_ANSWERS_COUNTRY_OPTIONS as unknown as Record<string, unknown>[]}
              accessorKey={{ value: 'value', label: 'label' }}
              value={selectedCountry as unknown as Record<string, unknown>}
              onSelect={(item) =>
                queueMicrotask(() =>
                  setDraft((current) => ({ ...current, country: (item as { value: string }).value })),
                )
              }
              variant="outlined"
              className="w-44"
              aria-label="Default country"
            />
          </SettingsFieldRow>
          <SettingsFieldRow label="Default question type">
            <WuSelect
              data={INSTANT_ANSWERS_QUESTION_TYPES as unknown as Record<string, unknown>[]}
              accessorKey={{ value: 'value', label: 'label' }}
              value={selectedQuestion as unknown as Record<string, unknown>}
              onSelect={(item) =>
                queueMicrotask(() =>
                  setDraft((current) => ({ ...current, questionType: (item as { value: string }).value })),
                )
              }
              variant="outlined"
              className="w-44"
              aria-label="Default question type"
            />
          </SettingsFieldRow>
          <SettingsFieldRow label="Default number of responses">
            <div className="flex flex-wrap items-center gap-2">
              {INSTANT_ANSWERS_RESPONSE_PRESETS.map((count) => {
                const active = draft.responses === count && !customOpen;
                return (
                  <WuButton
                    key={count}
                    size="sm"
                    variant={active ? 'primary' : 'outlined'}
                    color={active ? 'deep' : 'neutral'}
                    onClick={() => {
                      setCustomOpen(false);
                      setCustomValue(String(count));
                      setDraft((current) => ({ ...current, responses: count }));
                    }}
                  >
                    {count}
                  </WuButton>
                );
              })}
              <WuButton
                size="sm"
                variant="outlined"
                color="neutral"
                iconOnly
                Icon={<span className="wm-edit" aria-hidden="true" />}
                aria-label="Custom number of responses"
                onClick={() => {
                  setCustomOpen(true);
                  setCustomValue(String(draft.responses));
                }}
              />
              {customOpen ? (
                <WuInput
                  variant="outlined"
                  value={customValue}
                  onChange={(event) => {
                    const next = event.target.value.replace(/[^0-9]/g, '').slice(0, 6);
                    setCustomValue(next);
                    const parsed = Number(next);
                    if (parsed > 0) setDraft((current) => ({ ...current, responses: parsed }));
                  }}
                  className="w-24"
                  aria-label="Custom number of responses"
                />
              ) : null}
            </div>
          </SettingsFieldRow>
          <div className="flex items-center gap-4 pt-2">
            <WuButton color="primary" onClick={handleSave} disabled={!dirty}>
              Save
            </WuButton>
            <WuButton variant="link" color="primary" onClick={handleReset} disabled={!dirty}>
              Reset
            </WuButton>
          </div>
        </div>
      </SettingsCard>

      <SettingsCard title="Slack integration">
        <div className="flex gap-4">
          <SlackMark />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-[#54606b]">
              Swiftly obtain the data you need to make informed decisions. Launch quick, targeted
              surveys and gather immediate insights from a pool of 22 million verified respondents.
              Embrace a smarter, faster approach to market research by connecting Audience to your
              Slack
            </p>
            <p className="mt-3 text-sm text-[#54606b]">
              Type /questionpro in the message field of any channel to directly launch a QuestionPro
              Instant Answers survey
            </p>
            <div className="mt-4 flex justify-end">
              <WuButton variant="outlined" color="primary" onClick={handleSlack}>
                {draft.slackConnected ? 'Disconnect Slack' : 'Add to Slack'}
              </WuButton>
            </div>
          </div>
        </div>
      </SettingsCard>
    </div>
  );
}
