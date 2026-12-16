'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import type { IWuTabItem, IWuTableColumnDef } from '@npm-questionpro/wick-ui-lib';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { detailPageGutter } from '@/components/ui/page-layout';
import { formatCurrency } from '@/data/mock-audience-projects';
import {
  analyticsByMonth,
  audiencePlatformCount,
  dcRows,
  financialTotals,
  funnelTotals,
  pmRows,
  regionalRows,
  vendorRows,
  type NamedMetricRow,
} from '@/data/mamba-analytics';
import {
  dashboardPeriodLabel,
  EMPTY_DASHBOARD_FILTERS,
  filterDashboardTickets,
  getMambaDemoRole,
  listMambaTickets,
  MAMBA_MONTH_OPTIONS,
  MAMBA_PERIOD_OPTIONS,
  MAMBA_QUARTER_OPTIONS,
  mambaDashboardYearOptions,
  setMambaDemoRole,
  type MambaDateRange,
  type MambaDashboardFilters,
  type MambaDemoRole,
  type MambaPeriod,
  type MambaTicket,
} from '@/data/mock-mamba';
import { MambaClientEmailFilter } from './MambaClientEmailFilter';
import { MAMBA_CHART_COLORS, MambaBarChart, MambaPieChart } from './MambaCharts';
import { MambaDemoRoleSelect } from './MambaShared';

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
const WuTab = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuTab })),
  { ssr: false },
);

const FILTER_SELECT_CLASS =
  'w-[11.5rem] shrink-0 [&_button]:!h-8 [&_button]:!min-h-8 [&_button]:!px-2 [&_button]:!text-xs';
const FILTER_NARROW_CLASS =
  'w-[8.5rem] shrink-0 [&_button]:!h-8 [&_button]:!min-h-8 [&_button]:!px-2 [&_button]:!text-xs';
const FILTER_CLIENT_CLASS =
  'w-[16rem] shrink-0 [&_button]:!h-8 [&_button]:!min-h-8 [&_button]:!px-2 [&_button]:!text-xs';
const FILTER_DATE_CLASS = 'h-8 !min-h-8 w-full !max-w-full !flex-none';
const YEAR_OPTIONS = mambaDashboardYearOptions();

function Widget({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[#e0e4e8] bg-white px-4 py-3 shadow-sm">
      <p className="text-xs font-medium text-[#8c9baa]">{label}</p>
      <p className="mt-1 text-xl font-semibold text-[#1a2340]">{value}</p>
    </div>
  );
}

function Panel({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="space-y-4 py-2">
      <div>
        <p className="text-base font-semibold text-[#1a2340]">{title}</p>
        <p className="mt-1 text-sm text-[#54606b]">{description}</p>
      </div>
      {children}
    </section>
  );
}

function ChartCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-[#e0e4e8] bg-white p-4 shadow-sm">
      <p className="mb-3 text-sm font-medium text-[#1a2340]">{title}</p>
      {children}
    </div>
  );
}

function metricColumns(
  extras: IWuTableColumnDef<NamedMetricRow>[] = [],
): IWuTableColumnDef<NamedMetricRow>[] {
  return [
    {
      accessorKey: 'name',
      header: 'Name',
      enableSorting: true,
      cell: ({ row }) => <span className="text-sm font-medium text-[#1a2340]">{row.original.name}</span>,
    },
    ...extras,
    {
      accessorKey: 'responses',
      header: 'Responses collected',
      enableSorting: true,
      cell: ({ row }) => <span className="text-sm">{row.original.responses.toLocaleString()}</span>,
    },
    {
      accessorKey: 'gross',
      header: 'Gross',
      enableSorting: true,
      cell: ({ row }) => <span className="text-sm">{formatCurrency(row.original.gross)}</span>,
    },
    {
      accessorKey: 'cost',
      header: 'Cost basis',
      enableSorting: true,
      cell: ({ row }) => <span className="text-sm">{formatCurrency(row.original.cost)}</span>,
    },
    {
      accessorKey: 'net',
      header: 'NET',
      enableSorting: true,
      cell: ({ row }) => <span className="text-sm">{formatCurrency(row.original.net)}</span>,
    },
  ];
}

function MetricTable({
  rows,
  columns,
  empty,
}: {
  rows: NamedMetricRow[];
  columns: IWuTableColumnDef<NamedMetricRow>[];
  empty: string;
}) {
  if (rows.length === 0) {
    return (
      <EmptyState
        icon="wm-bar-chart"
        title={empty}
        description="Try a different month, quarter, year, client email, or date range."
      />
    );
  }
  return (
    <div className="overflow-hidden rounded-lg border border-[#e0e4e8] bg-white shadow-sm">
      <div className="overflow-x-auto px-2 py-2 [&_thead_tr]:bg-[#f5f5f5]">
        <WuTable
          data={rows as unknown[]}
          columns={columns as unknown as IWuTableColumnDef<unknown>[]}
          variant="unstyled"
          tableLayout="auto"
          sort={{ enabled: true }}
        />
      </div>
    </div>
  );
}

export function MambaDashboardPage() {
  const [role, setRole] = useState<MambaDemoRole>('admin');
  const [tickets, setTickets] = useState<MambaTicket[]>([]);
  const [filters, setFilters] = useState<MambaDashboardFilters>(EMPTY_DASHBOARD_FILTERS);

  useEffect(() => {
    setRole(getMambaDemoRole());
    setTickets(listMambaTickets());
  }, []);

  const filtered = useMemo(() => filterDashboardTickets(tickets, filters), [tickets, filters]);
  const totals = useMemo(() => financialTotals(filtered), [filtered]);
  const months = useMemo(() => analyticsByMonth(filtered), [filtered]);
  const regions = useMemo(() => regionalRows(filtered), [filtered]);
  const dcs = useMemo(() => dcRows(filtered), [filtered]);
  const vendors = useMemo(() => vendorRows(filtered), [filtered]);
  const pms = useMemo(() => pmRows(filtered), [filtered]);
  const funnel = useMemo(() => funnelTotals(filtered), [filtered]);
  const audienceProjects = useMemo(() => audiencePlatformCount(filtered), [filtered]);

  const regionColumns = useMemo(
    () =>
      metricColumns([
        {
          accessorKey: 'completed',
          header: 'Projects delivered',
          enableSorting: true,
        },
      ]),
    [],
  );
  const dcColumns = useMemo(
    () =>
      metricColumns([
        { accessorKey: 'created', header: 'Created', enableSorting: true },
        { accessorKey: 'launched', header: 'Launched', enableSorting: true },
      ]),
    [],
  );
  const vendorColumns = useMemo(() => metricColumns(), []);
  const pmColumns = useMemo(
    () =>
      metricColumns([
        { accessorKey: 'projects', header: 'Projects managed', enableSorting: true },
        { accessorKey: 'launched', header: 'Launched', enableSorting: true },
        { accessorKey: 'audiencePlatform', header: 'Audience platform', enableSorting: true },
      ]),
    [],
  );

  const tabItems = useMemo<IWuTabItem[]>(
    () => [
      {
        value: 'financials',
        Trigger: 'Financials',
        Content: (
          <Panel
            title="Financials (Gross, Cost basis and NET)"
            description="Total Gross, Cost basis, and NET delivered for the selected month, quarter, or year."
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <Widget label="Gross" value={formatCurrency(totals.gross)} />
              <Widget label="Cost basis" value={formatCurrency(totals.cost)} />
              <Widget label="NET" value={formatCurrency(totals.net)} />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <ChartCard title="Gross, Cost basis, and NET by month">
                <MambaBarChart
                  categories={months.map((item) => item.label)}
                  series={[
                    { label: 'Gross', color: MAMBA_CHART_COLORS.gross, values: months.map((item) => item.gross) },
                    { label: 'Cost basis', color: MAMBA_CHART_COLORS.cost, values: months.map((item) => item.cost) },
                    { label: 'NET', color: MAMBA_CHART_COLORS.net, values: months.map((item) => item.net) },
                  ]}
                  formatTick={formatCurrency}
                />
              </ChartCard>
              <ChartCard title="Gross vs Cost basis">
                <MambaPieChart
                  slices={[
                    { label: 'Gross', value: totals.gross, color: MAMBA_CHART_COLORS.gross },
                    { label: 'Cost basis', value: totals.cost, color: MAMBA_CHART_COLORS.cost },
                  ]}
                />
              </ChartCard>
            </div>
          </Panel>
        ),
      },
      {
        value: 'regional',
        Trigger: 'Regional projects',
        Content: (
          <Panel
            title="Regional projects"
            description="Projects delivered, Gross, and profit / NET by region for Region GMs."
          >
            <div className="grid gap-4 lg:grid-cols-2">
              <ChartCard title="NET by region">
                <MambaBarChart
                  categories={regions.map((item) => item.name)}
                  series={[{ label: 'NET', color: MAMBA_CHART_COLORS.net, values: regions.map((item) => item.net) }]}
                  formatTick={formatCurrency}
                />
              </ChartCard>
              <ChartCard title="Projects delivered by region">
                <MambaPieChart
                  slices={regions.map((item) => ({ label: item.name, value: item.completed || item.projects }))}
                />
              </ChartCard>
            </div>
            <MetricTable rows={regions} columns={regionColumns} empty="No regional projects in this period." />
          </Panel>
        ),
      },
      {
        value: 'dc',
        Trigger: 'DC wise projects',
        Content: (
          <Panel
            title="DC wise projects"
            description="Projects created vs launched, responses collected, and profit made by delivery center."
          >
            <div className="grid gap-4 lg:grid-cols-2">
              <ChartCard title="Created vs launched by DC">
                <MambaBarChart
                  categories={dcs.map((item) => item.name)}
                  series={[
                    { label: 'Created', color: MAMBA_CHART_COLORS.created, values: dcs.map((item) => item.created) },
                    { label: 'Launched', color: MAMBA_CHART_COLORS.launched, values: dcs.map((item) => item.launched) },
                  ]}
                />
              </ChartCard>
              <ChartCard title="Responses collected by DC">
                <MambaPieChart slices={dcs.map((item) => ({ label: item.name, value: item.responses }))} />
              </ChartCard>
            </div>
            <MetricTable rows={dcs} columns={dcColumns} empty="No DC projects in this period." />
          </Panel>
        ),
      },
      {
        value: 'funnel',
        Trigger: 'Created vs launched vs completed',
        Content: (
          <Panel
            title="Created vs launched vs completed"
            description="How many projects were created vs converted (launched) vs marked complete."
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <Widget label="Created" value={String(funnel.created)} />
              <Widget label="Launched" value={String(funnel.launched)} />
              <Widget label="Completed" value={String(funnel.completed)} />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <ChartCard title="Created vs launched vs completed by month">
                <MambaBarChart
                  categories={months.map((item) => item.label)}
                  series={[
                    { label: 'Created', color: MAMBA_CHART_COLORS.created, values: months.map((item) => item.created) },
                    { label: 'Launched', color: MAMBA_CHART_COLORS.launched, values: months.map((item) => item.launched) },
                    {
                      label: 'Completed',
                      color: MAMBA_CHART_COLORS.completed,
                      values: months.map((item) => item.completed),
                    },
                  ]}
                />
              </ChartCard>
              <ChartCard title="Share of created, launched, and completed">
                <MambaPieChart
                  slices={[
                    { label: 'Created', value: funnel.created, color: MAMBA_CHART_COLORS.created },
                    { label: 'Launched', value: funnel.launched, color: MAMBA_CHART_COLORS.launched },
                    { label: 'Completed', value: funnel.completed, color: MAMBA_CHART_COLORS.completed },
                  ]}
                />
              </ChartCard>
            </div>
          </Panel>
        ),
      },
      {
        value: 'vendors',
        Trigger: 'Vendor specific details',
        Content: (
          <Panel
            title="Vendor specific details"
            description="Responses delivered by vendor, amount paid to the vendor, and margin made through that vendor."
          >
            <div className="grid gap-4 lg:grid-cols-2">
              <ChartCard title="Responses delivered by vendor">
                <MambaBarChart
                  categories={vendors.map((item) => item.name)}
                  series={[
                    {
                      label: 'Responses',
                      color: MAMBA_CHART_COLORS.created,
                      values: vendors.map((item) => item.responses),
                    },
                  ]}
                />
              </ChartCard>
              <ChartCard title="Margin (NET) by vendor">
                <MambaPieChart slices={vendors.map((item) => ({ label: item.name, value: item.net }))} />
              </ChartCard>
            </div>
            <MetricTable rows={vendors} columns={vendorColumns} empty="No vendor delivery in this period." />
          </Panel>
        ),
      },
      {
        value: 'pm',
        Trigger: 'Project manager',
        Content: (
          <Panel
            title="Project manager"
            description="Projects managed by each PM, responses delivered, Cost basis, NET, Gross, launches, and Audience platform projects."
          >
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Widget label="PMs with projects" value={String(pms.filter((item) => item.name !== 'Unclaimed').length)} />
              <Widget label="Launched by PMs" value={String(pms.reduce((sum, item) => sum + item.launched, 0))} />
              <Widget label="Audience platform" value={String(audienceProjects)} />
              <Widget label="Responses delivered" value={totals.responses.toLocaleString()} />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <ChartCard title="Projects managed by PM">
                <MambaBarChart
                  categories={pms.map((item) => item.name)}
                  series={[
                    { label: 'Projects', color: MAMBA_CHART_COLORS.created, values: pms.map((item) => item.projects) },
                    { label: 'Launched', color: MAMBA_CHART_COLORS.launched, values: pms.map((item) => item.launched) },
                  ]}
                />
              </ChartCard>
              <ChartCard title="NET by PM">
                <MambaPieChart slices={pms.map((item) => ({ label: item.name, value: Math.max(0, item.net) }))} />
              </ChartCard>
            </div>
            <MetricTable rows={pms} columns={pmColumns} empty="No project manager activity in this period." />
          </Panel>
        ),
      },
    ],
    [
      audienceProjects,
      dcColumns,
      dcs,
      funnel,
      months,
      pmColumns,
      pms,
      regionColumns,
      regions,
      totals,
      vendorColumns,
      vendors,
    ],
  );

  return (
    <div className="pb-8">
      <div className={`${detailPageGutter} pt-6`}>
        <PageHeader
          title="Mamba dashboard"
          divider
          action={
            <MambaDemoRoleSelect
              role={role}
              onChange={(next) => {
                setMambaDemoRole(next);
                setRole(next);
              }}
            />
          }
        />

        <div className="mb-5 flex flex-wrap items-end gap-3 rounded-lg border border-[#e0e4e8] bg-white p-4">
          <WuSelect
            data={MAMBA_PERIOD_OPTIONS as unknown as Record<string, unknown>[]}
            accessorKey={{ value: 'value', label: 'label' }}
            value={
              MAMBA_PERIOD_OPTIONS.find((item) => item.value === filters.period) as unknown as Record<
                string,
                unknown
              >
            }
            onSelect={(item) =>
              queueMicrotask(() =>
                setFilters((current) => ({
                  ...current,
                  period: (item as { value: MambaPeriod }).value,
                  dateRange: undefined,
                })),
              )
            }
            Label="Period"
            labelPosition="top"
            variant="outlined"
            className={FILTER_SELECT_CLASS}
          />
          <div className={filters.period === 'mtd' ? undefined : 'hidden'}>
            <WuSelect
              data={MAMBA_MONTH_OPTIONS as unknown as Record<string, unknown>[]}
              accessorKey={{ value: 'value', label: 'label' }}
              value={
                MAMBA_MONTH_OPTIONS.find(
                  (item) => Number(item.value) === filters.month,
                ) as unknown as Record<string, unknown>
              }
              onSelect={(item) =>
                queueMicrotask(() =>
                  setFilters((current) => ({
                    ...current,
                    month: Number((item as { value: string }).value),
                    dateRange: undefined,
                  })),
                )
              }
              Label="Month"
              labelPosition="top"
              variant="outlined"
              className={FILTER_SELECT_CLASS}
            />
          </div>
          <div className={filters.period === 'qtd' ? undefined : 'hidden'}>
            <WuSelect
              data={MAMBA_QUARTER_OPTIONS as unknown as Record<string, unknown>[]}
              accessorKey={{ value: 'value', label: 'label' }}
              value={
                MAMBA_QUARTER_OPTIONS.find(
                  (item) => Number(item.value) === filters.quarter,
                ) as unknown as Record<string, unknown>
              }
              onSelect={(item) =>
                queueMicrotask(() =>
                  setFilters((current) => ({
                    ...current,
                    quarter: Number((item as { value: string }).value),
                    dateRange: undefined,
                  })),
                )
              }
              Label="Quarter"
              labelPosition="top"
              variant="outlined"
              className={FILTER_NARROW_CLASS}
            />
          </div>
          <WuSelect
            data={YEAR_OPTIONS as unknown as Record<string, unknown>[]}
            accessorKey={{ value: 'value', label: 'label' }}
            value={
              YEAR_OPTIONS.find(
                (item) => Number(item.value) === filters.year,
              ) as unknown as Record<string, unknown>
            }
            onSelect={(item) =>
              queueMicrotask(() =>
                setFilters((current) => ({
                  ...current,
                  year: Number((item as { value: string }).value),
                  dateRange: undefined,
                })),
              )
            }
            Label="Year"
            labelPosition="top"
            variant="outlined"
            className={FILTER_NARROW_CLASS}
          />
          <MambaClientEmailFilter
            value={filters.clientEmail ?? 'all'}
            onChange={(email) =>
              setFilters((current) => ({ ...current, clientEmail: email }))
            }
            showLabel
            className={FILTER_CLIENT_CLASS}
          />
          <div className="w-[16rem] shrink-0">
            <p className="mb-1.5 text-xs font-medium text-[#54606b]">Date</p>
            <WuDateRangePicker
              variant="outlined"
              placeholder="Date"
              value={filters.dateRange}
              onChange={(range) =>
                setFilters((current) => ({ ...current, dateRange: range as MambaDateRange | undefined }))
              }
              onReset={() => setFilters((current) => ({ ...current, dateRange: undefined }))}
              className={FILTER_DATE_CLASS}
              aria-label="Date"
            />
          </div>
          <p className="ml-auto pb-1 text-xs text-[#8c9baa]">
            {filters.dateRange?.from
              ? `${filtered.length} projects in selected dates`
              : `${filtered.length} projects · ${dashboardPeriodLabel(filters)}`}
          </p>
        </div>

        <WuTab className="w-full" defaultValue="financials" items={tabItems} />
      </div>
    </div>
  );
}
