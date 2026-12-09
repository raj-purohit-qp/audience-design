'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { SelectSurveyModal } from '@/components/projects/SelectSurveyModal';
import { NO_SURVEY_OPTION, type SurveyOption } from '@/data/mock-project-create';

const WuButton = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuButton })),
  { ssr: false },
);
const WuInput = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuInput })),
  { ssr: false },
);

export function mambaSurveyLinkFromOption(survey: SurveyOption): string {
  if (survey.id === NO_SURVEY_OPTION.id) return '';
  return `https://surveys.questionpro.com/t/${survey.id}`;
}

export function MambaSurveyFields({
  surveyLink,
  onSurveyLinkChange,
  selectedSurveyId,
  onSurveyIdChange,
  optional = false,
  disabled = false,
  buttonPosition = 'left',
}: {
  surveyLink: string;
  onSurveyLinkChange: (value: string) => void;
  selectedSurveyId: string;
  onSurveyIdChange: (id: string) => void;
  optional?: boolean;
  disabled?: boolean;
  buttonPosition?: 'left' | 'right';
}) {
  const [open, setOpen] = useState(false);

  function handleSelect(survey: SurveyOption) {
    onSurveyIdChange(survey.id);
    if (survey.id !== NO_SURVEY_OPTION.id) {
      onSurveyLinkChange(mambaSurveyLinkFromOption(survey));
    }
  }

  const selectButton = (
    <WuButton
      variant="outlined"
      color="primary"
      className={buttonPosition === 'right' ? 'w-auto shrink-0' : 'shrink-0'}
      disabled={disabled}
      Icon={<span className="wm-add" aria-hidden="true" />}
      iconPosition="left"
      onClick={() => setOpen(true)}
    >
      Select survey
    </WuButton>
  );

  const linkField = (
    <div className="min-w-0 flex-1">
      <WuInput
        Label={optional ? 'Survey link (optional)' : 'Survey link'}
        labelPosition="top"
        variant="outlined"
        value={surveyLink}
        disabled={disabled}
        onChange={(event) => onSurveyLinkChange(event.target.value)}
        className="w-full"
        placeholder="https://"
      />
    </div>
  );

  return (
    <>
      <div
        className={
          buttonPosition === 'right'
            ? 'flex items-end gap-3'
            : 'flex flex-col gap-3 sm:flex-row sm:items-end'
        }
      >
        {buttonPosition === 'right' ? (
          <>
            {linkField}
            {selectButton}
          </>
        ) : (
          <>
            {selectButton}
            {linkField}
          </>
        )}
      </div>
      <SelectSurveyModal
        open={open}
        onOpenChange={setOpen}
        selectedSurveyId={selectedSurveyId}
        onSelect={handleSelect}
      />
    </>
  );
}
