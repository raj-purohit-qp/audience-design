'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useWuShowToast } from '@npm-questionpro/wick-ui-lib';
import type { IWuTabItem, IWuTableColumnDef } from '@npm-questionpro/wick-ui-lib';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { detailPageGutter } from '@/components/ui/page-layout';
import { formatDate } from '@/data/mock-utils';
import {
  getMambaDemoRole,
  setMambaDemoRole,
  type MambaDemoRole,
} from '@/data/mock-mamba';
import {
  formatMambaPanelName,
  listMambaPanels,
  listMambaRouters,
  removeMambaPanel,
  setMambaPanelStatus,
  type MambaPanel,
  type MambaPanelStatus,
  type MambaRouterProject,
} from '@/data/mock-mamba-router';
import { MambaDemoRoleSelect } from './MambaShared';
import {
  MambaCreateRouterModal,
  MambaPanelModal,
  MambaViewRouterLinksModal,
} from './MambaRouterModals';

const WuButton = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuButton })),
  { ssr: false },
);
const WuInput = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuInput })),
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
const WuTab = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuTab })),
  { ssr: false },
);
const WuSelect = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuSelect })),
  { ssr: false },
);

const STATUS_FILTER = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

function StatusChip({ status }: { status: 'active' | 'inactive' | 'draft' }) {
  const label = status === 'inactive' ? 'Inactive' : status === 'draft' ? 'Draft' : 'Active';
  return (
    <WuChip size="sm" shape="rounded" variant={status === 'active' ? 'primary' : 'secondary'}>
      {label}
    </WuChip>
  );
}

export function MambaRouterPage() {
  const { showToast } = useWuShowToast();
  const [role, setRole] = useState<MambaDemoRole>('admin');
  const [panels, setPanels] = useState<MambaPanel[]>([]);
  const [routers, setRouters] = useState<MambaRouterProject[]>([]);
  const [panelSearch, setPanelSearch] = useState('');
  const [panelStatus, setPanelStatus] = useState<MambaPanelStatus | 'all'>('all');
  const [routerSearch, setRouterSearch] = useState('');
  const [panelModalOpen, setPanelModalOpen] = useState(false);
  const [editingPanel, setEditingPanel] = useState<MambaPanel | null>(null);
  const [pendingInactive, setPendingInactive] = useState<MambaPanel | null>(null);
  const [pendingRemove, setPendingRemove] = useState<MambaPanel | null>(null);
  const [createRouterOpen, setCreateRouterOpen] = useState(false);
  const [viewingRouter, setViewingRouter] = useState<MambaRouterProject | null>(null);

  function refresh() {
    setPanels(listMambaPanels());
    setRouters(listMambaRouters());
  }

  useEffect(() => {
    setRole(getMambaDemoRole());
    refresh();
  }, []);

  function handleRoleChange(next: MambaDemoRole) {
    setMambaDemoRole(next);
    setRole(next);
  }

  const panelRows = useMemo(() => {
    const q = panelSearch.trim().toLowerCase();
    return panels.filter((panel) => {
      if (panelStatus !== 'all' && panel.status !== panelStatus) return false;
      if (!q) return true;
      return (
        panel.name.toLowerCase().includes(q) ||
        (panel.notes ?? '').toLowerCase().includes(q)
      );
    });
  }, [panels, panelSearch, panelStatus]);

  const routerRows = useMemo(() => {
    const q = routerSearch.trim().toLowerCase();
    return routers.filter((router) => {
      if (!q) return true;
      const panelName = formatMambaPanelName(router.panelId).toLowerCase();
      return (
        router.name.toLowerCase().includes(q) ||
        router.code.toLowerCase().includes(q) ||
        panelName.includes(q) ||
        (router.ticketCode ?? '').toLowerCase().includes(q) ||
        (router.ticketName ?? '').toLowerCase().includes(q)
      );
    });
  }, [routers, routerSearch]);

  function handleSetInactive() {
    if (!pendingInactive) return;
    const result = setMambaPanelStatus(pendingInactive.id, 'inactive');
    setPendingInactive(null);
    if (!result.ok) {
      showToast({ message: result.message, variant: 'error' });
      return;
    }
    refresh();
    showToast({ message: result.toast, variant: 'success' });
  }

  function handleActivate(panel: MambaPanel) {
    const result = setMambaPanelStatus(panel.id, 'active');
    if (!result.ok) {
      showToast({ message: result.message, variant: 'error' });
      return;
    }
    refresh();
    showToast({ message: result.toast, variant: 'success' });
  }

  function handleRemovePanel() {
    if (!pendingRemove) return;
    const result = removeMambaPanel(pendingRemove.id);
    setPendingRemove(null);
    if (!result.ok) {
      showToast({ message: result.message, variant: 'error' });
      return;
    }
    refresh();
    showToast({ message: result.toast, variant: 'success' });
  }

  const panelColumns = useMemo<IWuTableColumnDef<MambaPanel>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Panel',
        enableSorting: true,
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="text-sm font-medium text-[#1a2340]">{row.original.name}</p>
            {row.original.notes ? (
              <p className="mt-0.5 max-w-[22rem] truncate text-xs text-[#8c9baa]">{row.original.notes}</p>
            ) : null}
          </div>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        enableSorting: true,
        cell: ({ row }) => <StatusChip status={row.original.status} />,
      },
      {
        accessorKey: 'updatedAt',
        header: 'Updated',
        enableSorting: true,
        cell: ({ row }) => (
          <span className="text-sm text-[#54606b]">{formatDate(row.original.updatedAt)}</span>
        ),
      },
      {
        accessorKey: 'actions',
        header: 'Actions',
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-2">
            <WuButton
              variant="outlined"
              size="sm"
              onClick={() => {
                setEditingPanel(row.original);
                setPanelModalOpen(true);
              }}
            >
              Edit
            </WuButton>
            {row.original.status === 'active' ? (
              <WuButton
                variant="outlined"
                size="sm"
                color="error"
                onClick={() => setPendingInactive(row.original)}
              >
                Make inactive
              </WuButton>
            ) : (
              <WuButton variant="outlined" size="sm" onClick={() => handleActivate(row.original)}>
                Make active
              </WuButton>
            )}
            {role === 'pm' ? (
              <WuButton
                variant="outlined"
                size="sm"
                color="error"
                onClick={() => setPendingRemove(row.original)}
              >
                Remove
              </WuButton>
            ) : null}
          </div>
        ),
      },
    ],
    [role],
  );

  const routerColumns = useMemo<IWuTableColumnDef<MambaRouterProject>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Router',
        enableSorting: true,
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="max-w-[22rem] truncate text-sm font-medium text-[#1a2340]" title={row.original.name}>
              {row.original.name}
            </p>
            <p className="mt-0.5 text-xs text-[#8c9baa]">{row.original.code}</p>
          </div>
        ),
      },
      {
        accessorKey: 'panelId',
        header: 'Panel',
        enableSorting: true,
        cell: ({ row }) => (
          <span className="text-sm text-[#54606b]">{formatMambaPanelName(row.original.panelId) || '—'}</span>
        ),
      },
      {
        accessorKey: 'ticketName',
        header: 'Mamba ticket',
        enableSorting: true,
        cell: ({ row }) =>
          row.original.ticketId ? (
            <Link
              href={`/mamba/${row.original.ticketId}`}
              className="text-sm text-[#1b87e6] hover:underline"
            >
              {row.original.ticketCode ?? 'Ticket'}
            </Link>
          ) : (
            <span className="text-sm text-[#8c9baa]">Not linked</span>
          ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        enableSorting: true,
        cell: ({ row }) => <StatusChip status={row.original.status} />,
      },
      {
        accessorKey: 'createdAt',
        header: 'Created',
        enableSorting: true,
        cell: ({ row }) => (
          <span className="text-sm text-[#54606b]">{formatDate(row.original.createdAt)}</span>
        ),
      },
      {
        accessorKey: 'actions',
        header: 'Actions',
        enableSorting: false,
        cell: ({ row }) => (
          <WuButton variant="outlined" size="sm" onClick={() => setViewingRouter(row.original)}>
            View links
          </WuButton>
        ),
      },
    ],
    [],
  );

  const tabItems = useMemo<IWuTabItem[]>(
    () => [
      {
        value: 'router-projects',
        Trigger: 'Router',
        Content: (
          <div className="rounded-lg border border-[#e0e4e8] bg-white shadow-sm">
            <div className="flex flex-wrap items-center gap-3 border-b border-[#eef0f3] px-5 py-4">
              <div className="w-80 max-w-full shrink-0">
                <WuInput
                  placeholder="Search routers"
                  value={routerSearch}
                  onChange={(event) => setRouterSearch(event.target.value)}
                  variant="outlined"
                  Icon={<span className="wm-search" aria-hidden="true" />}
                  iconPosition="left"
                  aria-label="Search routers"
                />
              </div>
              <WuButton color="primary" className="ml-auto" onClick={() => setCreateRouterOpen(true)}>
                Create router
              </WuButton>
            </div>
            {routerRows.length === 0 ? (
              <EmptyState
                icon="wm-router"
                title={routerSearch.trim() ? 'No routers match your search.' : 'No routers.'}
                description={
                  routerSearch.trim()
                    ? 'Try a different name, code, panel, or ticket.'
                    : 'Create a router, pick a panel, and generate masked QuestionPro redirects.'
                }
                action={
                  routerSearch.trim() ? undefined : (
                    <WuButton color="primary" onClick={() => setCreateRouterOpen(true)}>
                      Create router
                    </WuButton>
                  )
                }
              />
            ) : (
              <div className="overflow-x-auto px-2 py-2 [&_thead_tr]:bg-[#f5f5f5]">
                <WuTable
                  data={routerRows as unknown[]}
                  columns={routerColumns as unknown as IWuTableColumnDef<unknown>[]}
                  variant="unstyled"
                  tableLayout="auto"
                  sort={{ enabled: true }}
                />
              </div>
            )}
          </div>
        ),
      },
      {
        value: 'panels',
        Trigger: 'Panel',
        Content: (
          <div className="rounded-lg border border-[#e0e4e8] bg-white shadow-sm">
            <div className="flex flex-wrap items-center gap-3 border-b border-[#eef0f3] px-5 py-4">
              <div className="w-72 max-w-full shrink-0">
                <WuInput
                  placeholder="Search panels"
                  value={panelSearch}
                  onChange={(event) => setPanelSearch(event.target.value)}
                  variant="outlined"
                  Icon={<span className="wm-search" aria-hidden="true" />}
                  iconPosition="left"
                  aria-label="Search panels"
                />
              </div>
              <WuSelect
                data={STATUS_FILTER as unknown as Record<string, unknown>[]}
                accessorKey={{ value: 'value', label: 'label' }}
                value={
                  (STATUS_FILTER.find((item) => item.value === panelStatus) ??
                    STATUS_FILTER[0]) as unknown as Record<string, unknown>
                }
                onSelect={(item) =>
                  queueMicrotask(() =>
                    setPanelStatus((item as { value: MambaPanelStatus | 'all' }).value),
                  )
                }
                variant="outlined"
                className="w-[11.5rem]"
                aria-label="Status"
              />
              <WuButton
                color="primary"
                className="ml-auto"
                onClick={() => {
                  setEditingPanel(null);
                  setPanelModalOpen(true);
                }}
              >
                Add panel
              </WuButton>
            </div>
            {panelRows.length === 0 ? (
              <EmptyState
                icon="wm-group"
                title={panelSearch.trim() ? 'No panels match your search.' : 'No panels.'}
                description={
                  panelSearch.trim()
                    ? 'Try a different name or note.'
                    : 'Add a panel with Complete, Terminate, OverQuota, and Quality terminate redirects.'
                }
                action={
                  panelSearch.trim() ? undefined : (
                    <WuButton
                      color="primary"
                      onClick={() => {
                        setEditingPanel(null);
                        setPanelModalOpen(true);
                      }}
                    >
                      Add panel
                    </WuButton>
                  )
                }
              />
            ) : (
              <div className="overflow-x-auto px-2 py-2 [&_thead_tr]:bg-[#f5f5f5]">
                <WuTable
                  data={panelRows as unknown[]}
                  columns={panelColumns as unknown as IWuTableColumnDef<unknown>[]}
                  variant="unstyled"
                  tableLayout="auto"
                  sort={{ enabled: true }}
                />
              </div>
            )}
          </div>
        ),
      },
    ],
    [panelRows, panelColumns, panelSearch, panelStatus, routerRows, routerColumns, routerSearch],
  );

  return (
    <div className="pb-8">
      <div className={`${detailPageGutter} pt-6`}>
        <PageHeader
          title="Router"
          divider
          action={<MambaDemoRoleSelect role={role} onChange={handleRoleChange} />}
        />
        <WuTab className="w-full" defaultValue="router-projects" items={tabItems} />
      </div>

      <MambaPanelModal
        open={panelModalOpen}
        panel={editingPanel}
        onOpenChange={(open) => {
          setPanelModalOpen(open);
          if (!open) setEditingPanel(null);
        }}
        onSaved={refresh}
      />
      <MambaCreateRouterModal
        open={createRouterOpen}
        onOpenChange={setCreateRouterOpen}
        onSaved={(router) => {
          refresh();
          setViewingRouter(router);
        }}
      />
      <MambaViewRouterLinksModal
        open={Boolean(viewingRouter)}
        router={viewingRouter}
        onOpenChange={(open) => {
          if (!open) setViewingRouter(null);
        }}
      />
      <ConfirmModal
        open={Boolean(pendingInactive)}
        onOpenChange={(open) => {
          if (!open) setPendingInactive(null);
        }}
        title="Make this panel inactive?"
        description="Inactive panels cannot be used on new routers. Existing routers keep their masked redirects."
        confirmLabel="Make inactive"
        variant="critical"
        onConfirm={handleSetInactive}
      />
      <ConfirmModal
        open={Boolean(pendingRemove)}
        onOpenChange={(open) => {
          if (!open) setPendingRemove(null);
        }}
        title="Remove this panel?"
        description={
          pendingRemove
            ? `Remove ${pendingRemove.name} from the panel list? This cannot be undone.`
            : 'Remove this panel from the list?'
        }
        confirmLabel="Remove"
        variant="critical"
        onConfirm={handleRemovePanel}
      />
    </div>
  );
}
