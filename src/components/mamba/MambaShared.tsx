'use client';

import type { CSSProperties, ReactNode } from 'react';
import dynamic from 'next/dynamic';
import {
  buildMambaLiveSurveyUrl,
  formatMambaProjectId,
  MAMBA_PATH_LABEL,
  MAMBA_REDIRECT_LINK_LABELS,
  MAMBA_ROLE_OPTIONS,
  MAMBA_STATUS_LABEL,
  MAMBA_STATUS_TRANSITIONS,
  type MambaClientAccount,
  type MambaCreationPath,
  type MambaDemoRole,
  type MambaRedirectLinks,
  type MambaStatus,
} from '@/data/mock-mamba';

const WuChip = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuChip })),
  { ssr: false },
);
const WuSelect = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuSelect })),
  { ssr: false },
);
const WuButton = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuButton })),
  { ssr: false },
);
const WuMenu = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuMenu })),
  { ssr: false },
);
const WuMenuItem = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuMenuItem })),
  { ssr: false },
);
const WuText = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuText })),
  { ssr: false },
);
const WuSubtext = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuSubtext })),
  { ssr: false },
);
const WuCopyToClipboard = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuCopyToClipboard })),
  { ssr: false },
);

const STATUS_DOT: Record<MambaStatus, string> = {
  bid: 'bg-[#1b87e6]',
  quote_submitted: 'bg-[#f9ab00]',
  win: 'bg-[#f9ab00]',
  live: 'bg-[#188038]',
  closed: 'bg-[#9aa0a6]',
  cancelled: 'bg-[#d93025]',
};

export const compactSelectClass =
  'w-[10.5rem] shrink-0 [&_button]:!h-8 [&_button]:!min-h-8 [&_button]:!px-2 [&_button]:!text-xs';

export function statusChipColor(
  status: MambaStatus,
): 'success' | 'warning' | 'danger' | undefined {
  if (status === 'live') return 'success';
  if (status === 'quote_submitted' || status === 'win') return 'warning';
  if (status === 'cancelled' || status === 'closed') return 'danger';
  return undefined;
}

export function MambaStatusChip({ status }: { status: MambaStatus }) {
  return (
    <WuChip
      size="sm"
      shape="rounded"
      color={statusChipColor(status)}
      variant="secondary"
      className="whitespace-nowrap"
    >
      {MAMBA_STATUS_LABEL[status]}
    </WuChip>
  );
}

const STATUS_SECONDARY_BUTTON_CLASS = 'w-full justify-between';
const STATUS_SECONDARY_BUTTON_STYLE = {
  '--btn-border': '#dadce0',
} as CSSProperties;

function MambaStatusBadge({ status }: { status: MambaStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm text-[#3c4043]">
      <span className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[status]}`} aria-hidden="true" />
      {MAMBA_STATUS_LABEL[status]}
    </span>
  );
}

export function MambaStatusCell({
  status,
  selected,
  align = 'start',
  trigger = 'cell',
  onChange,
}: {
  status: MambaStatus;
  selected?: MambaStatus;
  align?: 'start' | 'end';
  trigger?: 'cell' | 'secondary';
  onChange: (next: MambaStatus) => void;
}) {
  const shown = selected ?? status;
  const transitionOptions = MAMBA_STATUS_TRANSITIONS[status];
  const options =
    shown !== status
      ? [status, ...transitionOptions.filter((option) => option !== status)]
      : transitionOptions;
  const isSecondary = trigger === 'secondary';

  if (options.length === 0) {
    if (!isSecondary) return <MambaStatusBadge status={shown} />;
    return (
      <WuButton
        type="button"
        variant="secondary"
        color="neutral"
        disabled
        className={STATUS_SECONDARY_BUTTON_CLASS}
        style={STATUS_SECONDARY_BUTTON_STYLE}
        Icon={<span className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[shown]}`} aria-hidden="true" />}
        iconPosition="left"
      >
        {MAMBA_STATUS_LABEL[shown]}
      </WuButton>
    );
  }

  const triggerButton = isSecondary ? (
    <WuButton
      type="button"
      variant="secondary"
      color="neutral"
      className={STATUS_SECONDARY_BUTTON_CLASS}
      style={STATUS_SECONDARY_BUTTON_STYLE}
      Icon={<span className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[shown]}`} aria-hidden="true" />}
      iconPosition="left"
      aria-label={`Change status from ${MAMBA_STATUS_LABEL[shown]}`}
    >
      <span className="min-w-0 flex-1 truncate text-left">{MAMBA_STATUS_LABEL[shown]}</span>
      <span className="wm-expand-more shrink-0 text-base" aria-hidden="true" />
    </WuButton>
  ) : (
    <button
      type="button"
      className="flex w-full flex-nowrap items-center gap-1.5 whitespace-nowrap rounded border border-[#dadce0] bg-white px-2 py-0.5 text-sm text-[#3c4043] hover:bg-[#f8f9fa]"
      aria-label={`Change status from ${MAMBA_STATUS_LABEL[shown]}`}
    >
      <span className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[shown]}`} aria-hidden="true" />
      <span className="min-w-0 flex-1 whitespace-nowrap text-left">
        {MAMBA_STATUS_LABEL[shown]}
      </span>
      <span className="wm-expand-more ml-auto shrink-0 text-sm text-[#5f6368]" aria-hidden="true" />
    </button>
  );

  return (
    <div
      className="w-[10.5rem]"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <WuMenu
        variant={isSecondary ? 'flat' : 'outlined'}
        position={{ side: 'bottom', align, sideOffset: 4 }}
        Trigger={triggerButton}
      >
        {options.map((option) => (
          <WuMenuItem key={option} onClick={() => onChange(option)}>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[option]}`}
                aria-hidden="true"
              />
              {MAMBA_STATUS_LABEL[option]}
            </span>
          </WuMenuItem>
        ))}
      </WuMenu>
    </div>
  );
}

export function MambaPathChip({ path }: { path: MambaCreationPath }) {
  return (
    <WuChip size="sm" shape="rounded" variant="secondary">
      {MAMBA_PATH_LABEL[path]}
    </WuChip>
  );
}

export function MambaDemoRoleSelect({
  role,
  onChange,
}: {
  role: MambaDemoRole;
  onChange: (role: MambaDemoRole) => void;
}) {
  return (
    <div className="inline-flex w-[13.5rem] max-w-full shrink-0 items-center">
      <WuSelect
        data={MAMBA_ROLE_OPTIONS as unknown as Record<string, unknown>[]}
        accessorKey={{ value: 'value', label: 'label' }}
        value={
          MAMBA_ROLE_OPTIONS.find((option) => option.value === role) as unknown as Record<
            string,
            unknown
          >
        }
        onSelect={(item) =>
          queueMicrotask(() => onChange((item as { value: MambaDemoRole }).value))
        }
        variant="outlined"
        labelPosition="left"
        Label={<span className="whitespace-nowrap text-xs font-medium text-[#8c9baa]">Demo role</span>}
        className={compactSelectClass}
      />
    </div>
  );
}

export function FieldLabel({ children }: { children: ReactNode }) {
  return <span className="mb-1.5 block text-xs font-medium text-[#54606b]">{children}</span>;
}

export function MambaInlineCopy({ value, mono = true }: { value: string; mono?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className={`text-sm text-[#1a2340] ${mono ? 'font-mono tabular-nums' : ''}`}>{value}</span>
      <WuCopyToClipboard textToCopy={value} notificationText="Copied" />
    </span>
  );
}

export function MambaLiveSurveyUrlField({
  surveyLink,
  projectMapping,
  respondentMapping,
  projectPin,
}: {
  surveyLink: string;
  projectMapping: string;
  respondentMapping: string;
  projectPin?: string;
}) {
  const pin = projectPin ? formatMambaProjectId(projectPin) : '';
  const ready =
    surveyLink.trim().length > 0 &&
    projectMapping.trim().length > 0 &&
    respondentMapping.trim().length > 0 &&
    pin.length === 4;
  if (!ready) return null;

  return (
    <MambaCopyField
      label="Survey URL"
      value={buildMambaLiveSurveyUrl(surveyLink, projectMapping, respondentMapping, pin)}
    />
  );
}

export function MambaCopyField({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0">
      <FieldLabel>{label}</FieldLabel>
      <div className="flex items-center gap-1 rounded border border-[#dadce0] bg-[#f8f9fa] px-2 py-1">
        <span
          className={`min-w-0 flex-1 truncate text-sm text-[#1a2340] ${mono ? 'font-mono tabular-nums' : ''}`}
          title={value}
        >
          {value}
        </span>
        <WuCopyToClipboard textToCopy={value} notificationText="Copied" />
      </div>
    </div>
  );
}

function RedirectLinkGrid({ links }: { links: MambaRedirectLinks }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {MAMBA_REDIRECT_LINK_LABELS.map((item) => (
        <MambaCopyField key={item.key} label={item.label} value={links[item.key]} />
      ))}
    </div>
  );
}

export function MambaRedirectLinksList({
  links,
  vendorGroups = [],
  posted = false,
  onPost,
  title = 'Redirect links',
  note,
}: {
  links?: MambaRedirectLinks;
  vendorGroups?: { vendor: string; links: MambaRedirectLinks }[];
  posted?: boolean;
  onPost?: () => void;
  title?: string;
  note?: string;
}) {
  if (!links && vendorGroups.length === 0) return null;

  return (
    <div className="min-w-0 space-y-5 sm:col-span-2 xl:col-span-4">
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-sm font-semibold text-[#1a2340]">{title}</p>
        {onPost ? (
          <WuButton type="button" variant="secondary" onClick={onPost}>
            Post
          </WuButton>
        ) : null}
        {posted ? (
          <span className="text-xs text-[#8c9baa]">Posted to Finish options</span>
        ) : null}
      </div>
      {note ? <p className="text-sm text-[#54606b]">{note}</p> : null}
      {links ? (
        <div className="space-y-3">
          {vendorGroups.length > 0 ? (
            <p className="text-xs font-medium text-[#54606b]">Project</p>
          ) : null}
          <RedirectLinkGrid links={links} />
        </div>
      ) : null}
      {vendorGroups.map((group) => (
        <div key={group.vendor} className="space-y-3">
          <p className="text-xs font-medium text-[#54606b]">{group.vendor}</p>
          <RedirectLinkGrid links={group.links} />
        </div>
      ))}
    </div>
  );
}

export function MambaAccountResultRow({
  account,
  selected,
  onSelect,
  details,
}: {
  account: MambaClientAccount;
  selected: boolean;
  onSelect: () => void;
  details: string[];
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={account.accountName}
      className={`flex w-full flex-col gap-0.5 px-4 py-3 text-left ${
        selected ? 'bg-[#f0f7ff]' : 'bg-white hover:bg-[#f7f9fb]'
      }`}
    >
      <WuText
        size="sm"
        as="span"
        className="font-medium text-[rgb(var(--wu-blue-p))] hover:text-[rgb(var(--wu-blue-pHover-deep))] hover:underline"
      >
        {account.accountName}
      </WuText>
      {details.map((line) => (
        <WuSubtext key={line} size="sm" as="span">
          {line}
        </WuSubtext>
      ))}
    </button>
  );
}
