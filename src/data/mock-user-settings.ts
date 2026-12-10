import { MOCK_COUNTRIES } from '@/data/mock-project-create';
import { MULTI_COUNTRY_CATALOG } from '@/data/mock-multi-country';
import { CUSTOM_VARIABLE_OPTIONS } from '@/data/mock-org-panel-settings';

export const SPECIALIZED_SAMPLE_CUSTOM_VARIABLE_OPTIONS = CUSTOM_VARIABLE_OPTIONS.map((item) => ({
  value: item.value,
  label: item.label,
}));

export const SPECIALIZED_SAMPLE_COUNTRY_OPTIONS = MULTI_COUNTRY_CATALOG.map((country) => ({
  value: country.value,
  label: country.label,
}));

export const INSTANT_ANSWERS_COUNTRY_OPTIONS = MOCK_COUNTRIES.map((country) => ({
  value: country.value,
  label: country.label,
}));

export const INSTANT_ANSWERS_SURVEY_LOCATIONS = [
  { value: 'my-surveys', label: 'My surveys' },
  { value: 'research', label: 'Research projects' },
  { value: 'cx', label: 'Customer Experience' },
  { value: 'brand', label: 'Brand trackers' },
  { value: 'shared', label: 'Shared with me' },
];

export const INSTANT_ANSWERS_QUESTION_TYPES = [
  { value: 'single_select', label: 'Single select' },
  { value: 'multiple_select', label: 'Multiple select' },
  { value: 'rating', label: 'Rating' },
  { value: 'nps', label: 'NPS' },
  { value: 'open_ended', label: 'Open ended' },
];

export const INSTANT_ANSWERS_RESPONSE_PRESETS = [10, 100, 300, 600, 1000] as const;

export interface SpecializedSampleUserSettings {
  country: string;
  requiredResponses: number;
  irPercent: number;
  completionDays: number;
  customVariable: string;
}

export interface InstantAnswersUserSettings {
  surveyLocation: string;
  country: string;
  questionType: string;
  responses: number;
  slackConnected: boolean;
}

export const DEFAULT_SPECIALIZED_SAMPLE_SETTINGS: SpecializedSampleUserSettings = {
  country: 'US',
  requiredResponses: 1000,
  irPercent: 50,
  completionDays: 7,
  customVariable: 'Custom1',
};

export const DEFAULT_INSTANT_ANSWERS_SETTINGS: InstantAnswersUserSettings = {
  surveyLocation: '',
  country: 'US',
  questionType: 'single_select',
  responses: 300,
  slackConnected: false,
};

const SPECIALIZED_KEY = 'audience-specialized-sample-user-settings-v1';
const INSTANT_KEY = 'audience-instant-answers-user-settings-v1';

function readJson(key: string): unknown {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as unknown) : null;
  } catch {
    return null;
  }
}

function hydrateSpecialized(raw: unknown): SpecializedSampleUserSettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SPECIALIZED_SAMPLE_SETTINGS };
  const value = raw as Partial<SpecializedSampleUserSettings>;
  const country =
    SPECIALIZED_SAMPLE_COUNTRY_OPTIONS.some((item) => item.value === value.country)
      ? value.country
      : DEFAULT_SPECIALIZED_SAMPLE_SETTINGS.country;
  const customVariable =
    SPECIALIZED_SAMPLE_CUSTOM_VARIABLE_OPTIONS.some((item) => item.value === value.customVariable)
      ? value.customVariable
      : DEFAULT_SPECIALIZED_SAMPLE_SETTINGS.customVariable;
  return {
    country: country ?? DEFAULT_SPECIALIZED_SAMPLE_SETTINGS.country,
    requiredResponses:
      typeof value.requiredResponses === 'number' && value.requiredResponses > 0
        ? Math.round(value.requiredResponses)
        : DEFAULT_SPECIALIZED_SAMPLE_SETTINGS.requiredResponses,
    irPercent:
      typeof value.irPercent === 'number' && value.irPercent > 0 && value.irPercent <= 100
        ? Math.round(value.irPercent)
        : DEFAULT_SPECIALIZED_SAMPLE_SETTINGS.irPercent,
    completionDays:
      typeof value.completionDays === 'number' && value.completionDays > 0
        ? Math.round(value.completionDays)
        : DEFAULT_SPECIALIZED_SAMPLE_SETTINGS.completionDays,
    customVariable: customVariable ?? DEFAULT_SPECIALIZED_SAMPLE_SETTINGS.customVariable,
  };
}

function hydrateInstant(raw: unknown): InstantAnswersUserSettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_INSTANT_ANSWERS_SETTINGS };
  const value = raw as Partial<InstantAnswersUserSettings>;
  const country =
    INSTANT_ANSWERS_COUNTRY_OPTIONS.some((item) => item.value === value.country)
      ? value.country
      : DEFAULT_INSTANT_ANSWERS_SETTINGS.country;
  const questionType =
    INSTANT_ANSWERS_QUESTION_TYPES.some((item) => item.value === value.questionType)
      ? value.questionType
      : DEFAULT_INSTANT_ANSWERS_SETTINGS.questionType;
  const surveyLocation =
    value.surveyLocation &&
    INSTANT_ANSWERS_SURVEY_LOCATIONS.some((item) => item.value === value.surveyLocation)
      ? value.surveyLocation
      : '';
  return {
    surveyLocation,
    country: country ?? DEFAULT_INSTANT_ANSWERS_SETTINGS.country,
    questionType: questionType ?? DEFAULT_INSTANT_ANSWERS_SETTINGS.questionType,
    responses:
      typeof value.responses === 'number' && value.responses > 0
        ? Math.round(value.responses)
        : DEFAULT_INSTANT_ANSWERS_SETTINGS.responses,
    slackConnected: Boolean(value.slackConnected),
  };
}

export function getSpecializedSampleUserSettings(): SpecializedSampleUserSettings {
  return hydrateSpecialized(readJson(SPECIALIZED_KEY));
}

export function saveSpecializedSampleUserSettings(
  settings: SpecializedSampleUserSettings,
): SpecializedSampleUserSettings {
  const next = hydrateSpecialized(settings);
  sessionStorage.setItem(SPECIALIZED_KEY, JSON.stringify(next));
  return next;
}

export function getInstantAnswersUserSettings(): InstantAnswersUserSettings {
  return hydrateInstant(readJson(INSTANT_KEY));
}

export function saveInstantAnswersUserSettings(
  settings: InstantAnswersUserSettings,
): InstantAnswersUserSettings {
  const next = hydrateInstant(settings);
  sessionStorage.setItem(INSTANT_KEY, JSON.stringify(next));
  return next;
}
