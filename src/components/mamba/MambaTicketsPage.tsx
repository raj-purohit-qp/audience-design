'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useWuShowToast } from '@npm-questionpro/wick-ui-lib';
import type { IWuTableColumnDef } from '@npm-questionpro/wick-ui-lib';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { detailPageGutter } from '@/components/ui/page-layout';
import {
  closeOrCancelMamba,
  currentMambaActor,
  getMambaDemoRole,
  listMambaTickets,
  mambaOwnerName,
  markMambaWin,
  moveMambaLive,
  MAMBA_STATUS_LABEL,
  MAMBA_STATUS_OPTIONS,
  setMambaDemoRole,
  simulateApiAutoCreate,
  submitMambaQuote,
  MAMBA_CLIENT_ACCOUNTS,
  type MambaDemoRole,
  type MambaStatus,
  type MambaTicket,
} from '@/data/mock-mamba';
import { MambaClientEmailFilter } from './MambaClientEmailFilter';
import { MambaDemoRoleSelect, MambaStatusCell } from './MambaShared';
import {
  MambaStatusChangeModal,
  type MambaStatusChangePayload,
} from './MambaStatusChangeModal';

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
const WuDateRangePicker = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuDateRangePicker })),
  { ssr: false },
);
const WuTable = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuTable })),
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

type TicketDateRange = { from: Date | undefined; to?: Date };

function startOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function endOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(23, 59, 59, 999);
  return next;
}

function ticketInDateRange(iso: string, range?: TicketDateRange): boolean {
  if (!range?.from) return true;
  const at = new Date(iso);
  const from = startOfDay(range.from);
  const to = endOfDay(range.to ?? range.from);
  return at >= from && at <= to;
}

const FILTER_SELECT_CLASS =
  'w-[11.5rem] shrink-0 [&_button]:!h-8 [&_button]:!min-h-8 [&_button]:!px-2 [&_button]:!text-xs';
const FILTER_CLIENT_CLASS =
  'w-[16rem] shrink-0 [&_button]:!h-8 [&_button]:!min-h-8 [&_button]:!px-2 [&_button]:!text-xs';
const FILTER_DATE_CLASS =
  'h-8 !min-h-8 w-full !max-w-full !flex-none';

export function MambaTicketsPage() {
  const router = useRouter();
  const { showToast } = useWuShowToast();
  const [role, setRole] = useState<MambaDemoRole>('admin');
  const [tickets, setTickets] = useState<MambaTicket[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<MambaStatus | 'all'>('all');
  const [audiencePm, setAudiencePm] = useState('all');
  const [owner, setOwner] = useState('all');
  const [clientEmail, setClientEmail] = useState('all');
  const [dateRange, setDateRange] = useState<TicketDateRange | undefined>();
  const [pendingStatus, setPendingStatus] = useState<{
    ticket: MambaTicket;
    next: Exclude<MambaStatus, 'bid'>;
  } | null>(null);
  const [submittingStatus, setSubmittingStatus] = useState(false);

  useEffect(() => {
    setRole(getMambaDemoRole());
    setTickets(listMambaTickets());
  }, []);

  function refresh() {
    setTickets(listMambaTickets());
  }

  function handleRoleChange(next: MambaDemoRole) {
    setMambaDemoRole(next);
    setRole(next);
  }

  const actor = currentMambaActor(role);

  const pmOptions = useMemo(() => {
    const names = Array.from(
      new Set(tickets.map((ticket) => ticket.claimedBy?.name).filter((name): name is string => Boolean(name))),
    ).sort();
    return [
      { value: 'all', label: 'All Audience PMs' },
      { value: 'unclaimed', label: 'Unclaimed' },
      ...names.map((name) => ({ value: name, label: name })),
    ];
  }, [tickets]);

  const ownerOptions = useMemo(() => {
    const names = Array.from(new Set(tickets.map((ticket) => mambaOwnerName(ticket)))).sort();
    return [
      { value: 'all', label: 'All owners' },
      ...names.map((name) => ({ value: name, label: name })),
    ];
  }, [tickets]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((ticket) => {
      if (status !== 'all' && ticket.status !== status) return false;
      if (audiencePm === 'unclaimed') {
        if (ticket.claimedBy) return false;
      } else if (audiencePm !== 'all' && ticket.claimedBy?.name !== audiencePm) {
        return false;
      }
      if (owner !== 'all' && mambaOwnerName(ticket) !== owner) return false;
      if (
        clientEmail !== 'all' &&
        ticket.account.email.toLowerCase() !== clientEmail.toLowerCase()
      ) {
        return false;
      }
      if (!ticketInDateRange(ticket.createdAt, dateRange)) return false;
      if (!q) return true;
      return (
        ticket.projectName.toLowerCase().includes(q) ||
        ticket.ticketId.toLowerCase().includes(q) ||
        ticket.account.accountName.toLowerCase().includes(q) ||
        ticket.account.orgId.includes(q) ||
        ticket.account.email.toLowerCase().includes(q)
      );
    });
  }, [tickets, search, status, audiencePm, owner, clientEmail, dateRange]);

  function handleSelectStatus(ticket: MambaTicket, next: MambaStatus) {
    if (next === ticket.status) return;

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
          message:
            'Only the Audience PM can move a ticket to closed or cancelled. Admin can request via a comment but cannot execute the status change directly.',
          variant: 'error',
        });
        return;
      }
      if (ticket.claimedBy && ticket.claimedBy.id !== actor.id) {
        showToast({
          message: `Only ${ticket.claimedBy.name} can move this ticket to ${MAMBA_STATUS_LABEL[next].toLowerCase()}.`,
          variant: 'error',
        });
        return;
      }
    }

    if (next === 'bid') return;
    setPendingStatus({ ticket, next });
  }

  function handleSubmitStatus(payload: MambaStatusChangePayload) {
    if (!pendingStatus) return;
    const { ticket } = pendingStatus;
    setSubmittingStatus(true);
    const result =
      payload.status === 'quote_submitted'
        ? submitMambaQuote(
            ticket.id,
            { buyingCpi: payload.buyingCpi, quoteComment: payload.quoteComment },
            actor,
          )
        : payload.status === 'win'
          ? markMambaWin(
              ticket.id,
              {
                sellingCpi: payload.sellingCpi,
                deliverables: payload.deliverables,
                contract: payload.contractName
                  ? { name: payload.contractName, sizeLabel: 'Uploaded' }
                  : undefined,
              },
              actor,
            )
          : payload.status === 'live'
            ? moveMambaLive(
                ticket.id,
                {
                  livePath: payload.livePath,
                  routerId: payload.routerId,
                  vendors: payload.vendors,
                  surveyLink: payload.surveyLink,
                  assumedIr: payload.assumedIr,
                  assumedLoi: payload.assumedLoi,
                  vendorProjectId: payload.vendorProjectId,
                  projectMapping: payload.projectMapping,
                  respondentMapping: payload.respondentMapping,
                  projectPin: payload.projectPin,
                },
                actor,
              )
            : payload.status === 'closed'
              ? closeOrCancelMamba(ticket.id, 'closed', actor, {
                  responsesCollected: payload.responsesCollected,
                  totalCost: payload.totalCost,
                  creditsDeducted: payload.creditsDeducted,
                  comment: payload.comment,
                })
              : closeOrCancelMamba(ticket.id, payload.status, actor, { comment: payload.comment });
    setSubmittingStatus(false);
    if (!result.ok) {
      showToast({ message: result.message, variant: 'error' });
      return;
    }
    showToast({ message: result.toast, variant: 'success' });
    setPendingStatus(null);
    refresh();
  }

  function handleSimulateLaunch(fail = false) {
    const account = MAMBA_CLIENT_ACCOUNTS[1];
    const result = simulateApiAutoCreate(
      account,
      fail ? 'Healthcare Pulse Wave 7' : `${account.accountName} native launch`,
      fail,
    );
    if (!result.ok) {
      showToast({ message: result.message, variant: 'error' });
      refresh();
      return;
    }
    showToast({ message: result.toast, variant: 'success' });
    refresh();
    router.push(`/mamba/${result.ticket.id}`);
  }

  const columns = useMemo<IWuTableColumnDef<MambaTicket>[]>(
    () => [
      {
        accessorKey: 'projectName',
        header: 'Project name',
        enableSorting: true,
        cell: ({ row }) => {
          const ticket = row.original;
          return (
            <div className="min-w-0">
              <Link
                href={`/mamba/${ticket.id}`}
                className="block max-w-[22rem] truncate no-underline"
                title={ticket.projectName}
              >
                <WuText
                  size="sm"
                  as="span"
                  className="font-medium text-[rgb(var(--wu-blue-p))] hover:text-[rgb(var(--wu-blue-pHover-deep))] hover:underline"
                >
                  {ticket.projectName}
                </WuText>
              </Link>
              <WuSubtext size="sm" as="span" className="mt-0.5 block">
                {ticket.ticketId}
              </WuSubtext>
            </div>
          );
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        enableSorting: true,
        size: 188,
        minSize: 188,
        cell: ({ row }) => (
          <MambaStatusCell
            status={row.original.status}
            onChange={(next) => handleSelectStatus(row.original, next)}
          />
        ),
      },
      {
        accessorKey: 'responsesCompleted',
        header: 'Completes',
        enableSorting: true,
        accessorFn: (row) => row.responsesCompleted,
        cell: ({ row }) => (
          <span className="text-sm text-[#1a2340]">
            {row.original.responsesCompleted.toLocaleString()} of{' '}
            {row.original.responsesRequired.toLocaleString()}
          </span>
        ),
      },
      {
        accessorKey: 'account',
        header: 'Client',
        enableSorting: true,
        accessorFn: (row) => row.account.accountName,
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="max-w-[14rem] truncate text-sm text-[#1a2340]" title={row.original.account.accountName}>
              {row.original.account.accountName}
            </p>
            <p className="text-xs text-[#8c9baa]">Org ID: {row.original.account.orgId}</p>
          </div>
        ),
      },
      {
        accessorKey: 'mambaOwner',
        header: 'Owner',
        enableSorting: true,
        accessorFn: (row) => mambaOwnerName(row),
        cell: ({ row }) => (
          <span className="text-sm text-[#54606b]">{mambaOwnerName(row.original)}</span>
        ),
      },
      {
        accessorKey: 'claimedBy',
        header: 'PM',
        enableSorting: true,
        accessorFn: (row) => row.claimedBy?.name ?? '',
        cell: ({ row }) => (
          <span className="text-sm text-[#54606b]">{row.original.claimedBy?.name ?? 'Unclaimed'}</span>
        ),
      },
    ],
    [role],
  );

  return (
    <div className="pb-8">
      <div className={`${detailPageGutter} pt-6`}>
        <PageHeader
          title="Mamba"
          divider
          action={
            <div className="flex flex-wrap items-center justify-end gap-3">
              <MambaDemoRoleSelect role={role} onChange={handleRoleChange} />
              <WuButton
                color="primary"
                onClick={() => router.push('/mamba/create')}
              >
                Create Mamba
              </WuButton>
            </div>
          }
        />

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <WuButton variant="outlined" size="sm" onClick={() => handleSimulateLaunch(false)}>
              Simulate Audience launch
            </WuButton>
            <WuButton variant="outlined" size="sm" color="error" onClick={() => handleSimulateLaunch(true)}>
              Simulate failed auto-create
            </WuButton>
          </div>
          <p className="text-xs text-[#8c9baa]">
            Acting as {actor.name} · {filtered.length} of {tickets.length} tickets
          </p>
        </div>

        <div className="rounded-lg border border-[#e0e4e8] bg-white shadow-sm">
          <div className="flex flex-wrap items-center gap-3 border-b border-[#eef0f3] px-5 py-4">
            <div className="w-80 max-w-full shrink-0">
              <WuInput
                placeholder="Search tickets"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                variant="outlined"
                Icon={<span className="wm-search" aria-hidden="true" />}
                iconPosition="left"
                aria-label="Search tickets"
              />
            </div>
            <div className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-3">
              <WuSelect
                data={MAMBA_STATUS_OPTIONS as unknown as Record<string, unknown>[]}
                accessorKey={{ value: 'value', label: 'label' }}
                value={
                  MAMBA_STATUS_OPTIONS.find((option) => option.value === status) as unknown as Record<
                    string,
                    unknown
                  >
                }
                onSelect={(item) =>
                  queueMicrotask(() => setStatus((item as { value: MambaStatus | 'all' }).value))
                }
                variant="outlined"
                className={FILTER_SELECT_CLASS}
                aria-label="Status"
              />
              <WuSelect
                data={pmOptions as unknown as Record<string, unknown>[]}
                accessorKey={{ value: 'value', label: 'label' }}
                value={
                  pmOptions.find((option) => option.value === audiencePm) as unknown as Record<
                    string,
                    unknown
                  >
                }
                onSelect={(item) =>
                  queueMicrotask(() => setAudiencePm((item as { value: string }).value))
                }
                variant="outlined"
                className={FILTER_SELECT_CLASS}
                aria-label="Audience PM"
              />
              <WuSelect
                data={ownerOptions as unknown as Record<string, unknown>[]}
                accessorKey={{ value: 'value', label: 'label' }}
                value={
                  ownerOptions.find((option) => option.value === owner) as unknown as Record<
                    string,
                    unknown
                  >
                }
                onSelect={(item) =>
                  queueMicrotask(() => setOwner((item as { value: string }).value))
                }
                variant="outlined"
                className={FILTER_SELECT_CLASS}
                aria-label="Owner"
              />
              <MambaClientEmailFilter
                value={clientEmail}
                onChange={setClientEmail}
                className={FILTER_CLIENT_CLASS}
              />
              <div className="w-[16rem] shrink-0">
                <WuDateRangePicker
                  variant="outlined"
                  placeholder="Date"
                  value={dateRange}
                  onChange={(range) => setDateRange(range)}
                  onReset={() => setDateRange(undefined)}
                  className={FILTER_DATE_CLASS}
                  aria-label="Date"
                />
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon="wm-search"
              title="No tickets match your search."
              description="Try a different name, status, Audience PM, owner, client email, or date."
              action={
                <WuButton
                  color="primary"
                  onClick={() => router.push('/mamba/create')}
                >
                  Create Mamba
                </WuButton>
              }
            />
          ) : (
            <div className="px-2 py-2 [&_thead_tr]:bg-[#f5f5f5] [&_th]:text-[#54606b]">
              <WuTable
                data={filtered as unknown[]}
                columns={columns as unknown as IWuTableColumnDef<unknown>[]}
                variant="unstyled"
                tableLayout="auto"
                sort={{ enabled: true }}
              />
            </div>
          )}
        </div>
      </div>

      <MambaStatusChangeModal
        open={Boolean(pendingStatus)}
        onOpenChange={(open) => {
          if (!open) setPendingStatus(null);
        }}
        ticket={pendingStatus?.ticket}
        targetStatus={pendingStatus?.next}
        submitting={submittingStatus}
        onSubmit={handleSubmitStatus}
      />
    </div>
  );
}
