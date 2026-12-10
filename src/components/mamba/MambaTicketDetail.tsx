'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useWuShowToast } from '@npm-questionpro/wick-ui-lib';
import type { IWuTabItem } from '@npm-questionpro/wick-ui-lib';
import { EmptyState } from '@/components/ui/EmptyState';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { PageHeaderRule } from '@/components/ui/PageHeader';
import { detailPageGutter } from '@/components/ui/page-layout';
import { formatCurrency } from '@/data/mock-audience-projects';
import { formatDate } from '@/data/mock-utils';
import { format } from 'date-fns';
import {
  closeOrCancelMamba,
  currentMambaActor,
  defaultMambaCloseValues,
  defaultMambaCountries,
  editMambaTicket,
  formatMambaCountries,
  getMambaDemoRole,
  getMambaTicket,
  mambaOwnerName,
  markMambaWin,
  buildMambaLiveSurveyUrl,
  formatMambaProjectId,
  formatMambaVendors,
  mambaProjectPinForTicket,
  moveMambaLive,
  postMambaFinishOptions,
  normalizeMambaCountries,
  normalizeMambaVendors,
  setMambaDemoRole,
  submitMambaQuote,
  ticketNetProfit,
  ticketProjectCost,
  vendorRedirectGroups,
  type MambaAuditEvent,
  type MambaDemoRole,
  type MambaStatus,
  type MambaTicket,
} from '@/data/mock-mamba';
import { getMambaRouter, type MambaLivePath } from '@/data/mock-mamba-router';
import {
  FieldLabel,
  MambaCopyField,
  MambaDemoRoleSelect,
  MambaInlineCopy,
  MambaRedirectLinksList,
  MambaStatusCell,
} from './MambaShared';
import { MambaCloseFields } from './MambaCloseFields';
import { MambaCountrySelect } from './MambaCountrySelect';
import { MambaLiveMappingFields } from './MambaLiveMappingFields';
import { MambaLivePathFields } from './MambaLivePathFields';
import { MambaSurveyFields } from './MambaSurveyFields';

const WuButton = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuButton })),
  { ssr: false },
);
const WuInput = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuInput })),
  { ssr: false },
);
const WuTextarea = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuTextarea })),
  { ssr: false },
);
const WuHeading = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuHeading })),
  { ssr: false },
);
const WuSubtext = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuSubtext })),
  { ssr: false },
);
const WuTab = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuTab })),
  { ssr: false },
);

function hasDetailValue(value: ReactNode): boolean {
  if (value == null || value === false) return false;
  if (typeof value === 'string' && value.trim() === '') return false;
  return true;
}

function DetailField({
  label,
  value,
  className = '',
}: {
  label: string;
  value?: ReactNode;
  className?: string;
}) {
  if (!hasDetailValue(value)) return null;
  return (
    <div className={`min-w-0 ${className}`}>
      <dt className="text-xs text-[#8c9baa]">{label}</dt>
      <dd className="mt-0.5 text-sm text-[#1a2340]">{value}</dd>
    </div>
  );
}

const ACTOR_LOG_PROFILES: Record<string, { email: string; initials: string; roleTag: string }> = {
  'Sarah Chen': { email: 'sarah.chen@questionpro.com', initials: 'SC', roleTag: 'Admin' },
  'Maya Patel': { email: 'maya.patel@questionpro.com', initials: 'MP', roleTag: 'Audience PM' },
  'James Okonkwo': { email: 'james.okonkwo@questionpro.com', initials: 'JO', roleTag: 'Audience PM' },
  'Priya Nair': { email: 'priya.nair@questionpro.com', initials: 'PN', roleTag: 'Audience PM' },
  Audience: { email: 'audience@questionpro.com', initials: 'AU', roleTag: 'Audience' },
};

function actorLogProfile(name: string) {
  const known = ACTOR_LOG_PROFILES[name];
  if (known) return known;
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U';
  const slug = name.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '') || 'user';
  return { email: `${slug}@questionpro.com`, initials, roleTag: 'User' };
}

function activityPrimaryTag(action: string): string {
  const value = action.toLowerCase();
  if (value.includes('created') || value.includes('auto-create')) return 'Created';
  if (value.includes('claim')) return 'Claimed';
  if (value.includes('quote')) return 'Quote submitted';
  if (value.includes('edit')) return 'Edited';
  if (value.includes('client')) return 'Account change';
  if (
    value.includes('win') ||
    value.includes('live') ||
    value.includes('closed') ||
    value.includes('cancel')
  ) {
    return 'Status change';
  }
  return action;
}

function activityHeadline(action: string): string {
  switch (action) {
    case 'Created ticket':
    case 'Created PM-Direct ticket':
    case 'API auto-create':
      return 'Ticket created';
    case 'Claimed ticket':
      return 'Ticket claimed';
    case 'Submitted quote':
      return 'Status: Bid → Quote submitted';
    case 'Marked as win':
      return 'Status: Quote submitted → Win';
    case 'Moved to live':
      return 'Status: Win → Live';
    case 'Closed ticket':
      return 'Ticket closed';
    case 'Cancelled ticket':
      return 'Ticket cancelled';
    case 'Edited ticket':
      return 'Ticket edited';
    case 'Changed client account':
      return 'Client account changed';
    default:
      return action;
  }
}

function toActivityLogs(events: MambaAuditEvent[]) {
  return [...events]
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .map((event) => {
      const profile = actorLogProfile(event.actorName);
      const lines = [event.detail, event.emailTo ? `Email sent to ${event.emailTo}` : undefined].filter(
        (line): line is string => Boolean(line),
      );
      return {
        id: event.id,
        date: format(new Date(event.at), 'MMM d, yyyy'),
        time: format(new Date(event.at), 'h:mm a'),
        userName: profile.email,
        userInitials: profile.initials,
        tags: [activityPrimaryTag(event.action), profile.roleTag],
        headline: activityHeadline(event.action),
        lines,
        comment: event.comment?.trim() || undefined,
      };
    });
}

function MambaActivityLog({ events }: { events: MambaAuditEvent[] }) {
  const logs = toActivityLogs(events);
  const groups = logs.reduce<Record<string, typeof logs>>((grouped, log) => {
    grouped[log.date] = grouped[log.date] ?? [];
    grouped[log.date].push(log);
    return grouped;
  }, {});

  return (
    <div className="relative">
      <div className="absolute bottom-0 left-[5px] top-2 w-px bg-[#e5e7eb]" aria-hidden="true" />
      {Object.entries(groups).map(([date, items]) => (
        <div key={date} className="relative mb-5">
          <div className="mb-4 flex items-center gap-4">
            <div
              className="relative z-10 h-3 w-3 shrink-0 rounded-full bg-[#1b87e6] ring-[6px] ring-white"
              aria-hidden="true"
            />
            <p className="text-base text-[#1a2340]">{date}</p>
          </div>
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.id} className="relative pl-10">
                <div
                  className="absolute left-[1.5px] top-1 z-10 h-2 w-2 rounded-full bg-[#d1d5db] ring-4 ring-white"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-3 lg:flex-row lg:items-stretch lg:gap-8">
                  <div className="min-w-0 lg:w-[28rem] lg:shrink-0">
                    <p className="text-xs font-medium text-[#9ca3af]">{item.time}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {item.tags.map((tag, index) => (
                        <span
                          key={tag}
                          className={`rounded-full px-3 py-0.5 text-xs ${
                            index === 0
                              ? 'bg-[#1b87e6]/15 text-[#54606b]'
                              : 'bg-[#f3f4f6] text-[#54606b]'
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="mt-2 flex items-start gap-2">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#94a3b8] text-[10px] font-medium text-white">
                        {item.userInitials}
                      </span>
                      <div className="min-w-0 text-sm leading-5">
                        <p className="font-medium text-[#1a2340]">{item.userName}</p>
                        <p className="font-medium text-[#1a2340]">{item.headline}</p>
                        {item.lines.map((line) => (
                          <p key={line} className="text-[#54606b]">
                            {line}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                  {item.comment ? (
                    <aside className="flex min-h-[5.5rem] min-w-0 flex-1 flex-col rounded-lg border border-[#e8eef5] bg-[#f5f8fc] px-4 py-3">
                      <p className="text-xs font-medium text-[#8c9baa]">Comment</p>
                      <p className="mt-1 flex-1 text-sm leading-6 text-[#1a2340]">{item.comment}</p>
                    </aside>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function MambaTicketDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useWuShowToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [role, setRole] = useState<MambaDemoRole>('admin');
  const [ticket, setTicket] = useState<MambaTicket | null>(null);
  const [projectName, setProjectName] = useState('');
  const [countries, setCountries] = useState<string[]>([]);
  const [responses, setResponses] = useState('');
  const [surveyLength, setSurveyLength] = useState('');
  const [fieldTime, setFieldTime] = useState('');
  const [criteria, setCriteria] = useState('');
  const [surveyLink, setSurveyLink] = useState('');
  const [selectedSurveyId, setSelectedSurveyId] = useState('');
  const [buyingCpi, setBuyingCpi] = useState('');
  const [quoteComment, setQuoteComment] = useState('');
  const [sellingCpi, setSellingCpi] = useState('');
  const [deliverables, setDeliverables] = useState('');
  const [contractName, setContractName] = useState('');
  const [vendors, setVendors] = useState<string[]>([]);
  const [assumedIr, setAssumedIr] = useState('');
  const [assumedLoi, setAssumedLoi] = useState('');
  const [vendorProjectId, setVendorProjectId] = useState('');
  const [projectMapping, setProjectMapping] = useState('');
  const [respondentMapping, setRespondentMapping] = useState('');
  const [projectPin, setProjectPin] = useState('');
  const [livePath, setLivePath] = useState<MambaLivePath>('router');
  const [routerId, setRouterId] = useState('');
  const [intentStatus, setIntentStatus] = useState<MambaStatus | null>(null);
  const [closeResponses, setCloseResponses] = useState('');
  const [closeTotalCost, setCloseTotalCost] = useState('');
  const [closeCredits, setCloseCredits] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);
  const actor = currentMambaActor(role);

  useEffect(() => {
    const nextRole = getMambaDemoRole();
    setRole(nextRole);
    const found = getMambaTicket(id);
    setTicket(found);
    if (!found) return;
    setProjectName(found.projectName);
    setCountries(
      normalizeMambaCountries(found.countries).length
        ? normalizeMambaCountries(found.countries)
        : defaultMambaCountries(found.account),
    );
    setResponses(String(found.responsesRequired));
    setSurveyLength(String(found.surveyLengthMinutes));
    setFieldTime(String(found.fieldTimeDays));
    setCriteria(found.sampleCriteriaComment);
    setSurveyLink(found.surveyLink ?? '');
    setSelectedSurveyId('');
    setBuyingCpi(found.buyingCpi != null ? String(found.buyingCpi) : '');
    setQuoteComment(found.quoteComment ?? '');
    setSellingCpi(found.sellingCpi != null ? String(found.sellingCpi) : '');
    setDeliverables(found.deliverables ?? '');
    setContractName(found.contract?.name ?? '');
    setVendors(normalizeMambaVendors(found.vendors));
    setAssumedIr(found.assumedIr != null ? String(found.assumedIr) : '');
    setAssumedLoi(found.assumedLoi != null ? String(found.assumedLoi) : '');
    setVendorProjectId(found.vendorProjectId ?? '');
    setProjectMapping(found.projectMapping ?? '');
    setRespondentMapping(found.respondentMapping ?? '');
    setProjectPin(found.projectPin ?? mambaProjectPinForTicket(found.id));
    setLivePath(found.livePath === 'mapping' ? 'mapping' : 'router');
    setRouterId(found.routerId ?? '');
    const closeDefaults = defaultMambaCloseValues(found);
    setCloseResponses(String(closeDefaults.responsesCollected));
    setCloseTotalCost(closeDefaults.totalCost.toFixed(2));
    setCloseCredits(closeDefaults.creditsDeducted.toFixed(2));
    setIntentStatus(null);
  }, [id]);

  function handleRoleChange(next: MambaDemoRole) {
    setMambaDemoRole(next);
    setRole(next);
    setIntentStatus(null);
  }

  function applyResult(result: ReturnType<typeof submitMambaQuote>) {
    if (!result.ok) {
      showToast({ message: result.message, variant: 'error' });
      return;
    }
    setTicket(result.ticket);
    setIntentStatus(null);
    showToast({ message: result.toast, variant: 'success' });
  }

  function handlePostFinishOptions() {
    if (!ticket) return;
    applyResult(postMambaFinishOptions(ticket.id, actor));
  }

  function handleHeaderStatus(next: MambaStatus) {
    if (!ticket) return;
    if (next === ticket.status) {
      setIntentStatus(null);
      return;
    }

    if (next === 'quote_submitted') {
      if (role !== 'pm') {
        showToast({
          message: 'An Audience PM must move this ticket from bid to quote submitted.',
          variant: 'error',
        });
        return;
      }
      if (ticket.claimedBy && ticket.claimedBy.id !== actor.id) {
        showToast({
          message: `Only ${ticket.claimedBy.name} can submit a quote for this ticket.`,
          variant: 'error',
        });
        return;
      }
    } else if (next === 'live') {
      if (role !== 'pm') {
        showToast({
          message: 'An Audience PM must move this ticket from win to live.',
          variant: 'error',
        });
        return;
      }
      if (ticket.claimedBy && ticket.claimedBy.id !== actor.id) {
        showToast({
          message: `Only ${ticket.claimedBy.name} can move this ticket to live.`,
          variant: 'error',
        });
        return;
      }
    } else if (next === 'closed' || next === 'cancelled') {
      if (role !== 'pm') {
        showToast({
          message: 'Only the Audience PM can move a ticket to closed or cancelled.',
          variant: 'error',
        });
        return;
      }
      if (next === 'cancelled') {
        setCancelOpen(true);
        return;
      }
      const closeDefaults = defaultMambaCloseValues(ticket);
      setCloseResponses(String(closeDefaults.responsesCollected));
      setCloseTotalCost(closeDefaults.totalCost.toFixed(2));
      setCloseCredits(closeDefaults.creditsDeducted.toFixed(2));
      setIntentStatus('closed');
      return;
    }

    setIntentStatus(next);
  }

  if (!ticket) {
    return (
      <div className={`${detailPageGutter} pt-6`}>
        <EmptyState
          icon="wm-search"
          title="Ticket not found."
          description="It may have been removed from this demo session."
          action={
            <WuButton color="primary" onClick={() => router.push('/mamba')}>
              Back to Mamba
            </WuButton>
          }
        />
      </div>
    );
  }

  const shownStatus = intentStatus ?? ticket.status;
  const canEditAsAdmin = role === 'admin' && ticket.status === 'bid' && shownStatus === 'bid';
  const canEditAsPm = role === 'pm';
  const showTicketEditor = canEditAsAdmin || canEditAsPm;
  const pmShowsQuote =
    canEditAsPm &&
    (ticket.status === 'quote_submitted' ||
      ticket.status === 'win' ||
      ticket.status === 'live' ||
      ticket.buyingCpi != null ||
      Boolean(ticket.quoteComment));
  const pmShowsWin =
    canEditAsPm &&
    (ticket.status === 'win' ||
      ticket.status === 'live' ||
      ticket.sellingCpi != null ||
      Boolean(ticket.deliverables) ||
      Boolean(ticket.contract));
  const pmShowsLive =
    canEditAsPm &&
    (ticket.status === 'live' ||
      Boolean(ticket.vendors?.length) ||
      Boolean(ticket.projectMapping) ||
      Boolean(ticket.respondentMapping) ||
      Boolean(ticket.vendorProjectId) ||
      Boolean(ticket.routerId) ||
      Boolean(ticket.redirectLinks));
  const quoteFormOpen = shownStatus === 'quote_submitted' && ticket.status === 'bid';
  const winFormOpen = shownStatus === 'win' && ticket.status === 'quote_submitted';
  const liveFormOpen = shownStatus === 'live' && ticket.status === 'win';
  const closeFormOpen =
    shownStatus === 'closed' && ticket.status !== 'closed' && ticket.status !== 'cancelled';
  const quoteFieldsInactive = role !== 'pm';
  const winFieldsInactive = role !== 'pm' && role !== 'admin';
  const liveFieldsInactive = role !== 'pm';
  const closeFieldsInactive = role !== 'pm';
  const canSubmitQuote =
    quoteFormOpen &&
    !quoteFieldsInactive &&
    Number(buyingCpi) > 0 &&
    quoteComment.trim().length > 0;
  const canMarkWin =
    winFormOpen && !winFieldsInactive && Number(sellingCpi) > 0 && deliverables.trim().length > 0;
  const canMoveLive =
    liveFormOpen &&
    !liveFieldsInactive &&
    (livePath === 'router'
      ? routerId.length > 0
      : vendors.length > 0 &&
        surveyLink.trim().length > 0 &&
        vendorProjectId.trim().length > 0 &&
        projectMapping.trim().length > 0 &&
        respondentMapping.trim().length > 0 &&
        projectPin.trim().length === 4 &&
        Number(assumedIr) > 0 &&
        Number(assumedLoi) > 0);
  const parsedCloseResponses = Number(closeResponses);
  const parsedCloseCost = Number(closeTotalCost);
  const parsedCloseCredits = Number(closeCredits);
  const canSubmitClose =
    closeFormOpen &&
    !closeFieldsInactive &&
    Number.isInteger(parsedCloseResponses) &&
    parsedCloseResponses >= 0 &&
    Number.isFinite(parsedCloseCost) &&
    parsedCloseCost >= 0 &&
    Number.isFinite(parsedCloseCredits) &&
    parsedCloseCredits >= 0;
  const profit = ticketNetProfit(ticket);
  const cost = ticketProjectCost(ticket);
  const statusFormOpen = quoteFormOpen || winFormOpen || liveFormOpen || closeFormOpen;
  const statusFieldsInactive =
    (quoteFormOpen && quoteFieldsInactive) ||
    (winFormOpen && winFieldsInactive) ||
    (liveFormOpen && liveFieldsInactive) ||
    (closeFormOpen && closeFieldsInactive);
  const canSubmitStatus =
    (quoteFormOpen && canSubmitQuote) ||
    (winFormOpen && canMarkWin) ||
    (liveFormOpen && canMoveLive) ||
    (closeFormOpen && canSubmitClose);

  function handleSaveTicket() {
    if (!ticket) return;
    applyResult(
      editMambaTicket(
        ticket.id,
        {
          projectName,
          countries,
          responsesRequired: Number(responses),
          surveyLengthMinutes: Number(surveyLength),
          fieldTimeDays: Number(fieldTime),
          sampleCriteriaComment: criteria,
          surveyLink,
          ...(pmShowsQuote
            ? {
                buyingCpi: Number(buyingCpi) > 0 ? Number(buyingCpi) : undefined,
                quoteComment,
              }
            : {}),
          ...(pmShowsWin
            ? {
                sellingCpi: Number(sellingCpi) > 0 ? Number(sellingCpi) : undefined,
                deliverables,
                contract: contractName
                  ? { name: contractName, sizeLabel: ticket.contract?.sizeLabel ?? 'Uploaded' }
                  : undefined,
              }
            : {}),
          ...(pmShowsLive
            ? {
                livePath,
                routerId: livePath === 'router' ? routerId : undefined,
                vendors,
                assumedIr: Number(assumedIr) > 0 ? Number(assumedIr) : undefined,
                assumedLoi: Number(assumedLoi) > 0 ? Number(assumedLoi) : undefined,
                vendorProjectId,
                projectMapping,
                respondentMapping,
                projectPin,
              }
            : {}),
        },
        actor,
      ),
    );
  }

  function handleSubmitStatus() {
    if (!ticket) return;
    if (quoteFormOpen) {
      applyResult(
        submitMambaQuote(ticket.id, { buyingCpi: Number(buyingCpi), quoteComment }, actor),
      );
      return;
    }
    if (winFormOpen) {
      applyResult(
        markMambaWin(
          ticket.id,
          {
            sellingCpi: Number(sellingCpi),
            deliverables,
            contract: contractName ? { name: contractName, sizeLabel: 'Uploaded' } : undefined,
          },
          actor,
        ),
      );
      return;
    }
    if (liveFormOpen) {
      applyResult(
        moveMambaLive(
          ticket.id,
          {
            livePath,
            routerId: livePath === 'router' ? routerId : undefined,
            vendors,
            surveyLink,
            assumedIr: Number(assumedIr),
            assumedLoi: Number(assumedLoi),
            vendorProjectId,
            projectMapping,
            respondentMapping,
            projectPin,
          },
          actor,
        ),
      );
      return;
    }
    if (closeFormOpen) {
      applyResult(
        closeOrCancelMamba(ticket.id, 'closed', actor, {
          responsesCollected: parsedCloseResponses,
          totalCost: parsedCloseCost,
          creditsDeducted: parsedCloseCredits,
        }),
      );
    }
  }

  return (
    <div className="pb-10">
      <header className="sticky top-12 z-20 bg-white">
        <div className={`${detailPageGutter} py-4`}>
          <div className="flex items-center justify-between gap-4">
            <WuHeading size="lg" className="min-w-0 flex-1 truncate">
              {ticket.projectName}
            </WuHeading>
            <div className="shrink-0">
              <MambaStatusCell
                status={ticket.status}
                selected={shownStatus}
                align="end"
                trigger="secondary"
                onChange={handleHeaderStatus}
              />
            </div>
          </div>
          <div className="mt-1">
            <WuSubtext size="sm">
              {`${ticket.ticketId} · ${ticket.account.accountName}${
                ticket.claimedBy
                  ? ` · Claimed by ${ticket.claimedBy.name}`
                  : ' · Unclaimed · shared queue'
              }`}
            </WuSubtext>
          </div>
        </div>
        <PageHeaderRule />
      </header>

      <div className="border-b border-[#e0e4e8] bg-white">
        <div className={detailPageGutter}>
          <WuTab
            className="w-full"
            defaultValue="ticket-details"
            items={[
              {
                value: 'ticket-details',
                Trigger: 'Ticket details',
                Content: (
                  <div className="py-6">
                    <div className="rounded-lg border border-[#e0e4e8] bg-white p-5 shadow-sm">
          {showTicketEditor ? (
            <div className="space-y-4">
              <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-4">
                <DetailField label="Client" value={ticket.account.accountName} />
                <DetailField label="Org ID" value={ticket.account.orgId} />
                <DetailField label="Primary contact" value={ticket.account.email} />
                <DetailField label="Owner" value={mambaOwnerName(ticket)} />
                <DetailField
                  label="Responses completed"
                  value={ticket.responsesCompleted.toLocaleString()}
                />
                <DetailField
                  label="Project cost"
                  value={cost != null ? formatCurrency(cost) : undefined}
                />
                <DetailField
                  label="Credits deducted"
                  value={
                    ticket.closedCreditsDeducted != null
                      ? formatCurrency(ticket.closedCreditsDeducted)
                      : undefined
                  }
                />
                <DetailField
                  label="NET profit"
                  value={profit != null ? formatCurrency(profit) : undefined}
                />
              </dl>
              <WuInput
                Label="Project name"
                labelPosition="top"
                variant="outlined"
                value={projectName}
                onChange={(event) => setProjectName(event.target.value)}
                className="w-full"
              />
              <MambaCountrySelect value={countries} onChange={setCountries} />
              <div className="grid gap-4 sm:grid-cols-3">
                <WuInput
                  Label="Responses required"
                  labelPosition="top"
                  variant="outlined"
                  value={responses}
                  onChange={(event) => setResponses(event.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full"
                />
                <WuInput
                  Label="Survey length (mins)"
                  labelPosition="top"
                  variant="outlined"
                  value={surveyLength}
                  onChange={(event) => setSurveyLength(event.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full"
                />
                <WuInput
                  Label="Field time (days)"
                  labelPosition="top"
                  variant="outlined"
                  value={fieldTime}
                  onChange={(event) => setFieldTime(event.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full"
                />
              </div>
              <div>
                <FieldLabel>Comment on sample criteria</FieldLabel>
                <WuTextarea value={criteria} onChange={(event) => setCriteria(event.target.value)} className="w-full" />
              </div>
              {!liveFormOpen ? (
                pmShowsLive ? (
                  <MambaSurveyFields
                    surveyLink={surveyLink}
                    onSurveyLinkChange={setSurveyLink}
                    selectedSurveyId={selectedSurveyId}
                    onSurveyIdChange={setSelectedSurveyId}
                    optional
                    buttonPosition="right"
                  />
                ) : (
                  <WuInput
                    Label="Survey link (optional)"
                    labelPosition="top"
                    variant="outlined"
                    value={surveyLink}
                    onChange={(event) => setSurveyLink(event.target.value)}
                    className="w-full"
                  />
                )
              ) : null}
              {pmShowsQuote ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <WuInput
                    Label="Buying CPI"
                    labelPosition="top"
                    variant="outlined"
                    value={buyingCpi}
                    onChange={(event) => setBuyingCpi(event.target.value.replace(/[^0-9.]/g, ''))}
                    className="w-full"
                    Icon={<span className="text-xs text-[#8c9baa]">$</span>}
                    iconPosition="left"
                  />
                  <div className="sm:col-span-2 xl:col-span-3">
                    <FieldLabel>Quote comment</FieldLabel>
                    <WuTextarea
                      value={quoteComment}
                      onChange={(event) => setQuoteComment(event.target.value)}
                      className="w-full"
                    />
                  </div>
                </div>
              ) : null}
              {pmShowsWin ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <WuInput
                    Label="Selling CPI"
                    labelPosition="top"
                    variant="outlined"
                    value={sellingCpi}
                    onChange={(event) => setSellingCpi(event.target.value.replace(/[^0-9.]/g, ''))}
                    className="w-full"
                    Icon={<span className="text-xs text-[#8c9baa]">$</span>}
                    iconPosition="left"
                  />
                  <div className="sm:col-span-2">
                    <FieldLabel>Deliverables</FieldLabel>
                    <WuTextarea
                      value={deliverables}
                      onChange={(event) => setDeliverables(event.target.value)}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <FieldLabel>Contract (optional)</FieldLabel>
                    <input
                      ref={fileRef}
                      type="file"
                      className="hidden"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) setContractName(file.name);
                      }}
                    />
                    <WuButton
                      variant="outlined"
                      className="w-full"
                      onClick={() => fileRef.current?.click()}
                    >
                      {contractName || 'Upload contract'}
                    </WuButton>
                  </div>
                </div>
              ) : null}
              {pmShowsLive ? (
                <div className="space-y-4">
                  <MambaLivePathFields
                    livePath={livePath}
                    onLivePathChange={setLivePath}
                    routerId={routerId}
                    onRouterIdChange={setRouterId}
                    currentTicketId={ticket.id}
                  >
                    <MambaLiveMappingFields
                      assumedIr={assumedIr}
                      assumedLoi={assumedLoi}
                      vendors={vendors}
                      vendorProjectId={vendorProjectId}
                      projectMapping={projectMapping}
                      respondentMapping={respondentMapping}
                      projectPin={projectPin}
                      surveyLink={surveyLink}
                      onAssumedIrChange={setAssumedIr}
                      onAssumedLoiChange={setAssumedLoi}
                      onVendorsChange={setVendors}
                      onVendorProjectIdChange={setVendorProjectId}
                      onProjectMappingChange={setProjectMapping}
                      onRespondentMappingChange={setRespondentMapping}
                      allowRemoveVendor={role === 'pm'}
                    />
                  </MambaLivePathFields>
                </div>
              ) : null}
              {!(pmShowsLive && livePath === 'router') &&
              (ticket.redirectLinks || vendorRedirectGroups(ticket.vendors).length > 0) ? (
                <div className="border-t border-[#eef0f3] pt-5">
                  <MambaRedirectLinksList
                    title={
                      ticket.livePath === 'router'
                        ? 'Masked QuestionPro redirects'
                        : 'Redirect links'
                    }
                    note={
                      ticket.livePath === 'router'
                        ? 'Share these with the client for the third-party survey. Panel redirects stay on Router.'
                        : undefined
                    }
                    links={ticket.redirectLinks}
                    vendorGroups={
                      ticket.livePath === 'router' ? [] : vendorRedirectGroups(ticket.vendors)
                    }
                    posted={Boolean(ticket.finishOptionsPostedAt)}
                    onPost={ticket.livePath === 'router' ? undefined : handlePostFinishOptions}
                  />
                </div>
              ) : null}
              {ticket.audienceProjectId ? (
                <DetailField
                  label="Audience project"
                  value={
                    <Link href={`/projects/${ticket.audienceProjectId}`} className="text-[#1b87e6] hover:underline">
                      {ticket.audienceProjectName ?? ticket.audienceProjectId}
                    </Link>
                  }
                />
              ) : null}
              {!statusFormOpen ? (
                <WuButton color="primary" onClick={handleSaveTicket}>
                  Save changes
                </WuButton>
              ) : null}
            </div>
          ) : (
            <>
            <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-4">
              <DetailField label="Client" value={ticket.account.accountName} />
              <DetailField label="Org ID" value={ticket.account.orgId} />
              <DetailField label="Primary contact" value={ticket.account.email} />
              <DetailField label="Owner" value={mambaOwnerName(ticket)} />
              <DetailField
                label="Responses required"
                value={ticket.responsesRequired.toLocaleString()}
              />
              <DetailField
                label="Responses completed"
                value={ticket.responsesCompleted.toLocaleString()}
              />
              <DetailField label="Survey length" value={`${ticket.surveyLengthMinutes} mins`} />
              <DetailField label="Field time" value={`${ticket.fieldTimeDays} days`} />
              <DetailField
                label="Countries"
                className="sm:col-span-2"
                value={formatMambaCountries(ticket.countries) || undefined}
              />
              {ticket.status !== 'bid' ? (
                <>
                  <DetailField
                    label="Buying CPI"
                    value={ticket.buyingCpi != null ? formatCurrency(ticket.buyingCpi) : undefined}
                  />
                  <DetailField
                    label="Selling CPI"
                    value={ticket.sellingCpi != null ? formatCurrency(ticket.sellingCpi) : undefined}
                  />
                  <DetailField label="Project cost" value={cost != null ? formatCurrency(cost) : undefined} />
                  <DetailField
                    label="Credits deducted"
                    value={
                      ticket.closedCreditsDeducted != null
                        ? formatCurrency(ticket.closedCreditsDeducted)
                        : undefined
                    }
                  />
                  <DetailField label="NET profit" value={profit != null ? formatCurrency(profit) : undefined} />
                  <DetailField label="Vendors" value={formatMambaVendors(ticket.vendors) || undefined} />
                  <DetailField
                    label="Router"
                    className="sm:col-span-2"
                    value={
                      ticket.routerId ? (
                        <Link href="/mamba/router" className="text-[#1b87e6] hover:underline">
                          {getMambaRouter(ticket.routerId)?.name ?? ticket.routerId}
                        </Link>
                      ) : undefined
                    }
                  />
                  <DetailField
                    label="Assumed IR"
                    value={ticket.assumedIr != null ? `${ticket.assumedIr}%` : undefined}
                  />
                  <DetailField
                    label="Assumed LOI"
                    value={ticket.assumedLoi != null ? `${ticket.assumedLoi} mins` : undefined}
                  />
                  <DetailField label="Vendor project ID" value={ticket.vendorProjectId} />
                  <DetailField
                    label="Project mapping"
                    value={
                      ticket.projectMapping ? (
                        <span className="inline-flex items-center gap-2">
                          <span>{ticket.projectMapping}</span>
                          {ticket.projectPin ? (
                            <MambaInlineCopy value={formatMambaProjectId(ticket.projectPin)} />
                          ) : null}
                        </span>
                      ) : undefined
                    }
                  />
                  <DetailField label="Respondent mapping" value={ticket.respondentMapping} />
                  <DetailField label="Contract" value={ticket.contract?.name} />
                  <DetailField
                    label="Audience project"
                    value={
                      ticket.audienceProjectId ? (
                        <Link href={`/projects/${ticket.audienceProjectId}`} className="text-[#1b87e6] hover:underline">
                          {ticket.audienceProjectName ?? ticket.audienceProjectId}
                        </Link>
                      ) : undefined
                    }
                  />
                  <DetailField
                    label="Launched"
                    value={ticket.launchedAt ? formatDate(ticket.launchedAt) : undefined}
                  />
                </>
              ) : null}
              {ticket.surveyLink ? (
                <div className="sm:col-span-2 xl:col-span-4">
                  <MambaCopyField
                    label="Survey URL"
                    value={buildMambaLiveSurveyUrl(
                      ticket.surveyLink,
                      ticket.projectMapping,
                      ticket.respondentMapping,
                      ticket.projectPin,
                    )}
                  />
                </div>
              ) : (
                <DetailField label="Survey link" className="sm:col-span-2 xl:col-span-4" />
              )}
              <DetailField
                label="Sample criteria"
                className="sm:col-span-2 xl:col-span-4"
                value={ticket.sampleCriteriaComment}
              />
              {ticket.status !== 'bid' ? (
                <>
                  <DetailField
                    label="Quote comment"
                    className="sm:col-span-2"
                    value={ticket.quoteComment}
                  />
                  <DetailField
                    label="Deliverables"
                    className="sm:col-span-2"
                    value={ticket.deliverables}
                  />
                </>
              ) : null}
            </dl>
            {ticket.redirectLinks || vendorRedirectGroups(ticket.vendors).length > 0 ? (
              <div className="mt-6 border-t border-[#eef0f3] pt-5">
                <MambaRedirectLinksList
                  title={
                    ticket.livePath === 'router'
                      ? 'Masked QuestionPro redirects'
                      : 'Redirect links'
                  }
                  note={
                    ticket.livePath === 'router'
                      ? 'Share these with the client for the third-party survey. Panel redirects stay on Router.'
                      : undefined
                  }
                  links={ticket.redirectLinks}
                  vendorGroups={
                    ticket.livePath === 'router' ? [] : vendorRedirectGroups(ticket.vendors)
                  }
                  posted={Boolean(ticket.finishOptionsPostedAt)}
                  onPost={ticket.livePath === 'router' ? undefined : handlePostFinishOptions}
                />
              </div>
            ) : null}
            </>
          )}

          {quoteFormOpen ? (
            <div className="mt-6 border-t border-[#eef0f3] pt-5">
              <p className="mb-4 text-sm font-semibold text-[#1a2340]">Quote submitted</p>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <WuInput
                  Label="Buying CPI"
                  labelPosition="top"
                  variant="outlined"
                  value={buyingCpi}
                  disabled={quoteFieldsInactive}
                  onChange={(event) => setBuyingCpi(event.target.value.replace(/[^0-9.]/g, ''))}
                  className="w-full"
                  Icon={<span className="text-xs text-[#8c9baa]">$</span>}
                  iconPosition="left"
                />
                <div className="sm:col-span-2 xl:col-span-3">
                  <FieldLabel>Comments</FieldLabel>
                  <WuTextarea
                    value={quoteComment}
                    disabled={quoteFieldsInactive}
                    onChange={(event) => setQuoteComment(event.target.value)}
                    className="w-full"
                    placeholder="Notes for the ticket creator"
                  />
                </div>
              </div>
            </div>
          ) : null}

          {winFormOpen ? (
            <div className="mt-6 border-t border-[#eef0f3] pt-5">
              <p className="mb-4 text-sm font-semibold text-[#1a2340]">Win</p>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <WuInput
                  Label="Selling CPI"
                  labelPosition="top"
                  variant="outlined"
                  value={sellingCpi}
                  disabled={winFieldsInactive}
                  onChange={(event) => setSellingCpi(event.target.value.replace(/[^0-9.]/g, ''))}
                  className="w-full"
                  Icon={<span className="text-xs text-[#8c9baa]">$</span>}
                  iconPosition="left"
                />
                <div className="sm:col-span-2">
                  <FieldLabel>Comments</FieldLabel>
                  <WuTextarea
                    value={deliverables}
                    disabled={winFieldsInactive}
                    onChange={(event) => setDeliverables(event.target.value)}
                    className="w-full"
                    placeholder="Client deliverables"
                  />
                </div>
                <div>
                  <FieldLabel>Contract (optional)</FieldLabel>
                  <input
                    ref={fileRef}
                    type="file"
                    className="hidden"
                    disabled={winFieldsInactive}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) setContractName(file.name);
                    }}
                  />
                  <WuButton
                    variant="outlined"
                    className="w-full"
                    disabled={winFieldsInactive}
                    onClick={() => fileRef.current?.click()}
                  >
                    {contractName || 'Upload contract'}
                  </WuButton>
                </div>
              </div>
            </div>
          ) : null}

          {liveFormOpen ? (
            <div className="mt-6 space-y-4 border-t border-[#eef0f3] pt-5">
              <p className="text-sm font-semibold text-[#1a2340]">Live</p>
              <MambaLivePathFields
                livePath={livePath}
                onLivePathChange={setLivePath}
                routerId={routerId}
                onRouterIdChange={setRouterId}
                currentTicketId={ticket.id}
                disabled={liveFieldsInactive}
              >
                <MambaSurveyFields
                  surveyLink={surveyLink}
                  onSurveyLinkChange={setSurveyLink}
                  selectedSurveyId={selectedSurveyId}
                  onSurveyIdChange={setSelectedSurveyId}
                  disabled={liveFieldsInactive}
                  buttonPosition="right"
                />
                <MambaLiveMappingFields
                  assumedIr={assumedIr}
                  assumedLoi={assumedLoi}
                  vendors={vendors}
                  vendorProjectId={vendorProjectId}
                  projectMapping={projectMapping}
                  respondentMapping={respondentMapping}
                  projectPin={projectPin}
                  surveyLink={surveyLink}
                  onAssumedIrChange={setAssumedIr}
                  onAssumedLoiChange={setAssumedLoi}
                  onVendorsChange={setVendors}
                  onVendorProjectIdChange={setVendorProjectId}
                  onProjectMappingChange={setProjectMapping}
                  onRespondentMappingChange={setRespondentMapping}
                  disabled={liveFieldsInactive}
                  allowRemoveVendor={role === 'pm'}
                />
              </MambaLivePathFields>
            </div>
          ) : null}

          {closeFormOpen ? (
            <div className="mt-6 space-y-4 border-t border-[#eef0f3] pt-5">
              <p className="text-sm font-semibold text-[#1a2340]">Close ticket</p>
              <MambaCloseFields
                buyingCpi={ticket.buyingCpi}
                sellingCpi={ticket.sellingCpi}
                accountName={ticket.account.accountName}
                responses={closeResponses}
                totalCost={closeTotalCost}
                credits={closeCredits}
                onResponsesChange={setCloseResponses}
                onTotalCostChange={setCloseTotalCost}
                onCreditsChange={setCloseCredits}
                disabled={closeFieldsInactive}
              />
            </div>
          ) : null}

          {statusFormOpen ? (
            <div className="mt-6 flex items-center justify-end border-t border-[#eef0f3] pt-4">
              {statusFieldsInactive ? (
                <p className="text-xs text-[#8c9baa]">
                  {quoteFormOpen || liveFormOpen || closeFormOpen
                    ? 'Only the Audience PM can update these fields and submit.'
                    : 'Only an Admin or Audience PM can update these fields and submit.'}
                </p>
              ) : (
                <WuButton color="primary" disabled={!canSubmitStatus} onClick={handleSubmitStatus}>
                  {closeFormOpen ? 'Submit closure' : 'Submit'}
                </WuButton>
              )}
            </div>
          ) : null}
                    </div>
                  </div>
                ),
              },
              {
                value: 'activity-log',
                Trigger: 'Activity log',
                Content: (
                  <div className="py-6">
                    <div className="rounded-lg border border-[#e0e4e8] bg-white p-5 shadow-sm">
                    {ticket.audit.length === 0 ? (
                      <p className="text-sm text-[#8c9baa]">No activity recorded yet.</p>
                    ) : (
                      <MambaActivityLog events={ticket.audit} />
                    )}
                    </div>
                  </div>
                ),
              },
            ] as IWuTabItem[]}
          />
        </div>
      </div>

      <div className={`${detailPageGutter} mt-6`}>
        <MambaDemoRoleSelect role={role} onChange={handleRoleChange} />
      </div>

      <ConfirmModal
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel ticket?"
        description="Only the Audience PM can cancel. This cannot be reopened in V1."
        confirmLabel="Cancel ticket"
        variant="critical"
        onConfirm={() => applyResult(closeOrCancelMamba(ticket.id, 'cancelled', actor))}
      />
    </div>
  );
}
