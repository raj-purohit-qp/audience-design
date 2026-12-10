'use client';

import { useMemo, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useWuShowToast } from '@npm-questionpro/wick-ui-lib';
import type { IWuTableColumnDef } from '@npm-questionpro/wick-ui-lib';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { detailPageGutter } from '@/components/ui/page-layout';
import { formatCurrency } from '@/data/mock-audience-projects';
import { formatDateTime } from '@/data/mock-utils';
import {
  CREDIT_DISPLAY_TYPE_LABEL,
  CREDIT_ENTRY_TYPE_FILTER_OPTIONS,
  CREDIT_LOGS_CURRENT_BALANCE,
  CREDIT_PROJECT_TYPE_FILTER_OPTIONS,
  CREDIT_PROJECT_TYPE_ICON,
  CREDIT_PROJECT_TYPE_LABEL,
  CREDIT_STATUS_LABEL,
  CREDIT_USER_FILTER_OPTIONS,
  MOCK_CREDIT_LOGS,
  creditComment,
  creditDisplayType,
  creditLogCsv,
  getProjectCreditSummary,
  type CreditDisplayType,
  type CreditLogEntry,
  type CreditProjectType,
} from '@/data/mock-credit-logs';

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
const WuChip = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuChip })),
  { ssr: false },
);
const WuTooltip = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuTooltip })),
  { ssr: false },
);
const WuDrawer = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuDrawer })),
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

type LedgerDateRange = { from: Date | undefined; to?: Date };

const FILTER_SELECT_CLASS =
  'w-[13.5rem] shrink-0 [&_button]:!h-8 [&_button]:!min-h-8 [&_button]:!px-2 [&_button]:!text-xs';
const FILTER_DATE_CLASS = 'h-8 !min-h-8 w-full !max-w-full !flex-none';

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

function entryInDateRange(iso: string, range?: LedgerDateRange): boolean {
  if (!range?.from) return true;
  const at = new Date(iso);
  const from = startOfDay(range.from);
  const to = endOfDay(range.to ?? range.from);
  return at >= from && at <= to;
}

function signedCurrency(amount: number): string {
  const formatted = formatCurrency(Math.abs(amount));
  if (amount > 0) return `+${formatted}`;
  if (amount < 0) return `-${formatted}`;
  return formatted;
}

function entryTypeChipColor(
  type: CreditDisplayType,
): 'success' | 'danger' | 'warning' | undefined {
  if (type === 'credited') return 'success';
  if (type === 'debited') return 'danger';
  return 'warning';
}

function ProjectTypeCell({ projectType }: { projectType?: CreditProjectType }) {
  if (!projectType) {
    return <span className="text-sm text-[#8c9baa]">—</span>;
  }
  const label = CREDIT_PROJECT_TYPE_LABEL[projectType];
  return (
    <WuTooltip content={label} position="top" showArrow>
      <span
        className={`${CREDIT_PROJECT_TYPE_ICON[projectType]} inline-flex text-lg text-[#5f6368]`}
        aria-label={label}
        role="img"
      />
    </WuTooltip>
  );
}

function SummaryCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg border border-[#e0e4e8] bg-white px-4 py-3 shadow-sm">
      <p className="text-xs font-medium text-[#8c9baa]">{label}</p>
      <p className="mt-1 text-xl font-semibold text-[#1a2340]">{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-[#8c9baa]">{hint}</p> : null}
    </div>
  );
}

function DetailField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-[11px] font-medium text-[#8c9baa]">{label}</p>
      <div className="mt-1 text-sm text-[#1a2340]">{children}</div>
    </div>
  );
}

export function CreditLogsPage() {
  const { showToast } = useWuShowToast();
  const [search, setSearch] = useState('');
  const [userFilter, setUserFilter] = useState('all');
  const [projectTypeFilter, setProjectTypeFilter] = useState<CreditProjectType | 'all' | 'none'>(
    'all',
  );
  const [entryTypeFilter, setEntryTypeFilter] = useState<CreditDisplayType | 'all'>('all');
  const [dateRange, setDateRange] = useState<LedgerDateRange | undefined>();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MOCK_CREDIT_LOGS.filter((entry) => {
      if (userFilter !== 'all' && entry.user?.id !== userFilter) return false;
      if (projectTypeFilter === 'none') {
        if (entry.projectType) return false;
      } else if (projectTypeFilter !== 'all' && entry.projectType !== projectTypeFilter) {
        return false;
      }
      if (entryTypeFilter !== 'all' && creditDisplayType(entry) !== entryTypeFilter) return false;
      if (!entryInDateRange(entry.timestamp, dateRange)) return false;
      if (!q) return true;
      return (
        entry.id.toLowerCase().includes(q) ||
        (entry.projectName?.toLowerCase().includes(q) ?? false) ||
        (entry.projectId?.toLowerCase().includes(q) ?? false) ||
        (entry.audienceProjectId?.toLowerCase().includes(q) ?? false)
      );
    }).slice().reverse();
  }, [search, userFilter, projectTypeFilter, entryTypeFilter, dateRange]);

  const postedInView = useMemo(
    () => filtered.filter((entry) => entry.status === 'posted'),
    [filtered],
  );
  const creditsUsed = postedInView
    .filter((entry) => entry.amount < 0)
    .reduce((sum, entry) => sum + Math.abs(entry.amount), 0);
  const creditsRefunded = postedInView
    .filter((entry) => entry.entryType === 'refund')
    .reduce((sum, entry) => sum + entry.amount, 0);
  const periodHint = dateRange?.from ? 'Selected date range' : 'All time';

  const selected = MOCK_CREDIT_LOGS.find((entry) => entry.id === selectedId) ?? null;
  const projectSummary = selected?.projectId
    ? getProjectCreditSummary(MOCK_CREDIT_LOGS, selected.projectId)
    : undefined;

  const hasFilters =
    search.trim() !== '' ||
    userFilter !== 'all' ||
    projectTypeFilter !== 'all' ||
    entryTypeFilter !== 'all' ||
    Boolean(dateRange?.from);

  function clearFilters() {
    setSearch('');
    setUserFilter('all');
    setProjectTypeFilter('all');
    setEntryTypeFilter('all');
    setDateRange(undefined);
  }

  function handleExport() {
    const csv = creditLogCsv(filtered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'credit-logs.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast({ message: 'Credit logs exported', variant: 'success' });
  }

  const columns = useMemo<IWuTableColumnDef<CreditLogEntry>[]>(
    () => [
      {
        accessorKey: 'timestamp',
        header: 'Time',
        enableSorting: true,
        cell: ({ row }) => (
          <WuButton
            variant="link"
            className="h-auto px-0 py-0 text-left"
            onClick={() => setSelectedId(row.original.id)}
          >
            {formatDateTime(row.original.timestamp)}
          </WuButton>
        ),
      },
      {
        accessorKey: 'entryType',
        header: 'Entry type',
        enableSorting: true,
        accessorFn: (row) => creditDisplayType(row),
        cell: ({ row }) => {
          const type = creditDisplayType(row.original);
          return (
            <WuButton
              variant="link"
              className="h-auto px-0 py-0"
              onClick={() => setSelectedId(row.original.id)}
            >
              <WuChip
                size="sm"
                shape="rounded"
                variant="secondary"
                color={entryTypeChipColor(type)}
                className="whitespace-nowrap"
              >
                {CREDIT_DISPLAY_TYPE_LABEL[type]}
              </WuChip>
            </WuButton>
          );
        },
      },
      {
        accessorKey: 'projectId',
        header: 'Project ID',
        enableSorting: true,
        cell: ({ row }) => {
          const entry = row.original;
          if (!entry.projectId) {
            return <span className="text-sm text-[#8c9baa]">—</span>;
          }
          if (!entry.audienceProjectId) {
            return <span className="text-sm text-[#1a2340]">{entry.projectId}</span>;
          }
          return (
            <Link
              href={`/projects/${entry.audienceProjectId}`}
              className="text-sm font-medium text-[rgb(var(--wu-blue-p))] no-underline hover:underline"
              title={entry.projectName}
            >
              {entry.projectId}
            </Link>
          );
        },
      },
      {
        accessorKey: 'projectType',
        header: 'Project type',
        enableSorting: true,
        cell: ({ row }) => <ProjectTypeCell projectType={row.original.projectType} />,
      },
      {
        accessorKey: 'amount',
        header: 'Amount',
        enableSorting: true,
        cell: ({ row }) => {
          const amount = row.original.amount;
          const tone = amount > 0 ? 'text-[#188038]' : amount < 0 ? 'text-[#d93025]' : 'text-[#1a2340]';
          return <span className={`text-sm font-medium tabular-nums ${tone}`}>{signedCurrency(amount)}</span>;
        },
      },
      {
        accessorKey: 'reasonCode',
        header: 'Comment',
        enableSorting: true,
        accessorFn: (row) => creditComment(row),
        cell: ({ row }) => (
          <span className="text-sm text-[#54606b]">{creditComment(row.original)}</span>
        ),
      },
    ],
    [],
  );

  return (
    <div className="pb-8">
      <div className={`${detailPageGutter} pt-6`}>
        <PageHeader
          title="Credit Logs"
          action={
            <WuButton variant="outlined" onClick={handleExport}>
              Export CSV
            </WuButton>
          }
        />

        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <SummaryCard label="Current balance" value={formatCurrency(CREDIT_LOGS_CURRENT_BALANCE)} />
          <SummaryCard
            label="Credits used"
            value={formatCurrency(creditsUsed)}
            hint={periodHint}
          />
          <SummaryCard
            label="Credits refunded"
            value={formatCurrency(creditsRefunded)}
            hint={periodHint}
          />
        </div>

        <div className="rounded-lg border border-[#e0e4e8] bg-white shadow-sm">
          <div className="flex flex-wrap items-center gap-3 border-b border-[#eef0f3] px-5 py-4">
            <div className="w-[16rem] max-w-full shrink-0">
              <WuInput
                placeholder="Search project name or ID"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                variant="outlined"
                Icon={<span className="wm-search" aria-hidden="true" />}
                iconPosition="left"
                aria-label="Search project name or ID"
              />
            </div>
            <div className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-3">
              <WuSelect
                data={CREDIT_USER_FILTER_OPTIONS as unknown as Record<string, unknown>[]}
                accessorKey={{ value: 'value', label: 'label' }}
                value={
                  CREDIT_USER_FILTER_OPTIONS.find((option) => option.value === userFilter) as unknown as Record<
                    string,
                    unknown
                  >
                }
                onSelect={(item) =>
                  queueMicrotask(() => setUserFilter((item as { value: string }).value))
                }
                variant="outlined"
                className={FILTER_SELECT_CLASS}
                aria-label="User"
              />
              <WuSelect
                data={CREDIT_PROJECT_TYPE_FILTER_OPTIONS as unknown as Record<string, unknown>[]}
                accessorKey={{ value: 'value', label: 'label' }}
                value={
                  CREDIT_PROJECT_TYPE_FILTER_OPTIONS.find(
                    (option) => option.value === projectTypeFilter,
                  ) as unknown as Record<string, unknown>
                }
                onSelect={(item) =>
                  queueMicrotask(() =>
                    setProjectTypeFilter((item as { value: CreditProjectType | 'all' | 'none' }).value),
                  )
                }
                variant="outlined"
                className={FILTER_SELECT_CLASS}
                aria-label="Project type"
              />
              <WuSelect
                data={CREDIT_ENTRY_TYPE_FILTER_OPTIONS as unknown as Record<string, unknown>[]}
                accessorKey={{ value: 'value', label: 'label' }}
                value={
                  CREDIT_ENTRY_TYPE_FILTER_OPTIONS.find(
                    (option) => option.value === entryTypeFilter,
                  ) as unknown as Record<string, unknown>
                }
                onSelect={(item) =>
                  queueMicrotask(() =>
                    setEntryTypeFilter((item as { value: CreditDisplayType | 'all' }).value),
                  )
                }
                variant="outlined"
                className={FILTER_SELECT_CLASS}
                aria-label="Entry type"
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
              icon="wm-account-balance-wallet"
              title="No credit movements in this range."
              description="Try a different date, user, project type, entry type, or search."
              action={
                hasFilters ? (
                  <WuButton color="primary" onClick={clearFilters}>
                    Clear filters
                  </WuButton>
                ) : undefined
              }
            />
          ) : (
            <div className="overflow-x-auto px-2 py-2 [&_thead_tr]:bg-[#f5f5f5] [&_th]:text-[#54606b]">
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

      <WuDrawer
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
        side="right"
        className="w-[28rem] max-w-[calc(100vw-1.5rem)] p-6"
      >
        {selected ? (
          <div className="space-y-5">
            <div>
              <WuHeading size="md">Credit log entry</WuHeading>
              <WuSubtext size="sm" className="mt-1">
                {selected.id}
              </WuSubtext>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <DetailField label="Time">{formatDateTime(selected.timestamp)}</DetailField>
              <DetailField label="Entry type">
                <WuChip
                  size="sm"
                  shape="rounded"
                  variant="secondary"
                  color={entryTypeChipColor(creditDisplayType(selected))}
                >
                  {CREDIT_DISPLAY_TYPE_LABEL[creditDisplayType(selected)]}
                </WuChip>
              </DetailField>
              <DetailField label="Amount">
                <span
                  className={
                    selected.amount > 0
                      ? 'font-medium text-[#188038]'
                      : selected.amount < 0
                        ? 'font-medium text-[#d93025]'
                        : 'font-medium'
                  }
                >
                  {signedCurrency(selected.amount)}
                </span>
              </DetailField>
              <DetailField label="Running balance">
                {selected.balanceAfter != null ? formatCurrency(selected.balanceAfter) : '—'}
              </DetailField>
              <DetailField label="Status">{CREDIT_STATUS_LABEL[selected.status]}</DetailField>
              <DetailField label="Comment">{creditComment(selected)}</DetailField>
              <DetailField label="Acting user">
                {selected.user ? (
                  <div>
                    <p>{selected.user.name}</p>
                    <p className="text-xs text-[#8c9baa]">{selected.user.email}</p>
                  </div>
                ) : (
                  '—'
                )}
              </DetailField>
              <DetailField label="Project">
                {selected.audienceProjectId && selected.projectName ? (
                  <Link
                    href={`/projects/${selected.audienceProjectId}`}
                    className="text-[rgb(var(--wu-blue-p))] no-underline hover:underline"
                  >
                    {selected.projectName}
                    <span className="mt-0.5 block text-xs text-[#8c9baa]">{selected.projectId}</span>
                  </Link>
                ) : (
                  '—'
                )}
              </DetailField>
              <DetailField label="Project type">
                {selected.projectType ? CREDIT_PROJECT_TYPE_LABEL[selected.projectType] : '—'}
              </DetailField>
              {selected.relatedTransactionId ? (
                <DetailField label="Related transaction ID">{selected.relatedTransactionId}</DetailField>
              ) : null}
            </div>

            {projectSummary ? (
              <div className="rounded-lg border border-[#e0e4e8] bg-[#f8f9fa] p-4">
                <p className="text-sm font-medium text-[#1a2340]">Project credit summary</p>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#8c9baa]">Credits deducted</dt>
                    <dd className="tabular-nums text-[#1a2340]">{formatCurrency(projectSummary.deducted)}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#8c9baa]">Credits refunded</dt>
                    <dd className="tabular-nums text-[#188038]">{formatCurrency(projectSummary.refunded)}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#8c9baa]">Net credits consumed</dt>
                    <dd className="font-medium tabular-nums text-[#1a2340]">{formatCurrency(projectSummary.net)}</dd>
                  </div>
                  {projectSummary.requestedCompletes != null ? (
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#8c9baa]">Requested / delivered</dt>
                      <dd className="tabular-nums text-[#1a2340]">
                        {projectSummary.requestedCompletes.toLocaleString()} /{' '}
                        {(projectSummary.deliveredCompletes ?? 0).toLocaleString()}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              </div>
            ) : null}
          </div>
        ) : null}
      </WuDrawer>
    </div>
  );
}
