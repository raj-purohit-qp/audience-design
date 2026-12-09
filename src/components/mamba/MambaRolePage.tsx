'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useWuShowToast } from '@npm-questionpro/wick-ui-lib';
import type { IWuTableColumnDef } from '@npm-questionpro/wick-ui-lib';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { detailPageGutter } from '@/components/ui/page-layout';
import { formatDate } from '@/data/mock-utils';
import {
  addMambaProjectManager,
  getMambaDemoRole,
  listMambaProjectManagers,
  listMambaTickets,
  removeMambaProjectManager,
  setMambaDemoRole,
  type MambaDemoRole,
  type MambaProjectManager,
} from '@/data/mock-mamba';
import { MambaDemoRoleSelect } from './MambaShared';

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

interface AddProjectManagerModalProps {
  open: boolean;
  name: string;
  email: string;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onOpenChange: (open: boolean) => void;
  onAdd: () => void;
}

interface RemoveProjectManagerModalProps {
  open: boolean;
  managerName: string;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

const AddProjectManagerModal = dynamic(
  () =>
    import('@npm-questionpro/wick-ui-lib').then((lib) => {
      const {
        WuModal,
        WuModalHeader,
        WuModalContent,
        WuModalFooter,
        WuModalClose,
        WuButton,
        WuInput,
      } = lib;

      return function AddProjectManagerModalInner({
        open,
        name,
        email,
        onNameChange,
        onEmailChange,
        onOpenChange,
        onAdd,
      }: AddProjectManagerModalProps) {
        const canAdd = name.trim().length > 0 && email.trim().length > 0;
        return (
          <WuModal open={open} onOpenChange={onOpenChange} variant="action" size="sm">
            <WuModalHeader>Add project manager</WuModalHeader>
            <WuModalContent>
              <p className="mb-4 text-sm text-[#54606b]">
                Add a person to the Project manager role. They can then claim and run Mamba tickets.
              </p>
              <div className="space-y-3">
                <WuInput
                  Label="Name"
                  labelPosition="top"
                  variant="outlined"
                  value={name}
                  onChange={(event) => onNameChange(event.target.value)}
                  className="w-full"
                  placeholder="Name"
                />
                <WuInput
                  Label="Email"
                  labelPosition="top"
                  variant="outlined"
                  value={email}
                  onChange={(event) => onEmailChange(event.target.value)}
                  className="w-full"
                  placeholder="Email"
                />
              </div>
            </WuModalContent>
            <WuModalFooter>
              <WuModalClose variant="secondary">Cancel</WuModalClose>
              <WuButton color="primary" onClick={onAdd} disabled={!canAdd}>
                Add project manager
              </WuButton>
            </WuModalFooter>
          </WuModal>
        );
      };
    }),
  { ssr: false },
);

const RemoveProjectManagerModal = dynamic(
  () =>
    import('@npm-questionpro/wick-ui-lib').then((lib) => {
      const { WuModal, WuModalHeader, WuModalContent, WuModalFooter, WuModalClose, WuButton } = lib;

      return function RemoveProjectManagerModalInner({
        open,
        managerName,
        onOpenChange,
        onConfirm,
      }: RemoveProjectManagerModalProps) {
        return (
          <WuModal open={open} onOpenChange={onOpenChange} variant="critical" size="sm">
            <WuModalHeader>Remove Project manager role</WuModalHeader>
            <WuModalContent>
              <p className="text-sm text-[#54606b]">
                {managerName
                  ? `Remove the Project manager role from ${managerName}? Existing ticket assignments stay on the ticket.`
                  : ''}
              </p>
            </WuModalContent>
            <WuModalFooter>
              <WuModalClose variant="secondary">Cancel</WuModalClose>
              <WuButton color="error" onClick={onConfirm}>
                Remove
              </WuButton>
            </WuModalFooter>
          </WuModal>
        );
      };
    }),
  { ssr: false },
);

interface ManagerRow extends MambaProjectManager {
  ticketsAssigned: number;
}

export function MambaRolePage() {
  const { showToast } = useWuShowToast();
  const [role, setRole] = useState<MambaDemoRole>('admin');
  const [managers, setManagers] = useState<MambaProjectManager[]>([]);
  const [ticketCounts, setTicketCounts] = useState<Record<string, number>>({});
  const [search, setSearch] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [pendingRemove, setPendingRemove] = useState<MambaProjectManager | null>(null);

  useEffect(() => {
    setRole(getMambaDemoRole());
    refresh();
  }, []);

  function refresh() {
    setManagers(listMambaProjectManagers());
    const counts: Record<string, number> = {};
    for (const ticket of listMambaTickets()) {
      const name = ticket.claimedBy?.name;
      if (!name) continue;
      counts[name] = (counts[name] ?? 0) + 1;
    }
    setTicketCounts(counts);
  }

  function handleRoleChange(next: MambaDemoRole) {
    setMambaDemoRole(next);
    setRole(next);
  }

  const rows = useMemo<ManagerRow[]>(() => {
    const query = search.trim().toLowerCase();
    return managers
      .filter((manager) => {
        if (!query) return true;
        return (
          manager.name.toLowerCase().includes(query) || manager.email.toLowerCase().includes(query)
        );
      })
      .map((manager) => ({
        ...manager,
        ticketsAssigned: ticketCounts[manager.name] ?? 0,
      }));
  }, [managers, search, ticketCounts]);

  function openAdd() {
    setNewName('');
    setNewEmail('');
    setAddOpen(true);
  }

  function handleAdd() {
    const result = addMambaProjectManager(newName, newEmail);
    if (!result.ok) {
      showToast({ message: result.message, variant: 'error' });
      return;
    }
    setAddOpen(false);
    refresh();
    showToast({
      message: `Project manager role added for ${result.manager.name}.`,
      variant: 'success',
    });
  }

  function handleRemove() {
    if (!pendingRemove) return;
    const result = removeMambaProjectManager(pendingRemove.id);
    setPendingRemove(null);
    if (!result.ok) {
      showToast({ message: result.message, variant: 'error' });
      return;
    }
    refresh();
    showToast({
      message: `Project manager role removed from ${result.manager.name}.`,
      variant: 'success',
    });
  }

  const columns = useMemo<IWuTableColumnDef<ManagerRow>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Name',
        enableSorting: true,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-[#1a2340]">{row.original.name}</span>
        ),
      },
      {
        accessorKey: 'email',
        header: 'Email',
        enableSorting: true,
        cell: ({ row }) => <span className="text-sm text-[#54606b]">{row.original.email}</span>,
      },
      {
        accessorKey: 'role',
        header: 'Role',
        enableSorting: false,
        cell: () => (
          <WuChip size="sm" shape="rounded" variant="secondary">
            Project manager
          </WuChip>
        ),
      },
      {
        accessorKey: 'ticketsAssigned',
        header: 'Tickets assigned',
        enableSorting: true,
        cell: ({ row }) => (
          <span className="text-sm">{row.original.ticketsAssigned.toLocaleString()}</span>
        ),
      },
      {
        accessorKey: 'addedAt',
        header: 'Added',
        enableSorting: true,
        cell: ({ row }) => (
          <span className="text-sm text-[#54606b]">{formatDate(row.original.addedAt)}</span>
        ),
      },
      {
        accessorKey: 'actions',
        header: 'Actions',
        enableSorting: false,
        cell: ({ row }) => (
          <WuButton
            variant="outlined"
            size="sm"
            color="error"
            onClick={() => setPendingRemove(row.original)}
          >
            Remove
          </WuButton>
        ),
      },
    ],
    [],
  );

  return (
    <div className="pb-8">
      <div className={`${detailPageGutter} pt-6`}>
        <PageHeader
          title="Role"
          description="Add or remove the Project manager role."
          divider
          action={
            <div className="flex flex-wrap items-center justify-end gap-3">
              <MambaDemoRoleSelect role={role} onChange={handleRoleChange} />
              <WuButton color="primary" onClick={openAdd}>
                Add project manager
              </WuButton>
            </div>
          }
        />

        <div className="rounded-lg border border-[#e0e4e8] bg-white shadow-sm">
          <div className="flex flex-wrap items-center gap-3 border-b border-[#eef0f3] px-5 py-4">
            <div className="w-80 max-w-full shrink-0">
              <WuInput
                placeholder="Search name or email"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                variant="outlined"
                Icon={<span className="wm-search" aria-hidden="true" />}
                iconPosition="left"
                aria-label="Search name or email"
              />
            </div>
            <p className="ml-auto text-xs text-[#8c9baa]">
              {rows.length} of {managers.length} project managers
            </p>
          </div>

          {rows.length === 0 ? (
            <EmptyState
              icon="wm-person"
              title={search.trim() ? 'No project managers match your search.' : 'No project managers.'}
              description={
                search.trim()
                  ? 'Try a different name or email.'
                  : 'Add a project manager to give someone this role.'
              }
              action={
                search.trim() ? undefined : (
                  <WuButton color="primary" onClick={openAdd}>
                    Add project manager
                  </WuButton>
                )
              }
            />
          ) : (
            <div className="overflow-x-auto px-2 py-2 [&_thead_tr]:bg-[#f5f5f5]">
              <WuTable
                data={rows as unknown[]}
                columns={columns as unknown as IWuTableColumnDef<unknown>[]}
                variant="unstyled"
                tableLayout="auto"
                sort={{ enabled: true }}
              />
            </div>
          )}
        </div>
      </div>

      <AddProjectManagerModal
        open={addOpen}
        name={newName}
        email={newEmail}
        onNameChange={setNewName}
        onEmailChange={setNewEmail}
        onOpenChange={setAddOpen}
        onAdd={handleAdd}
      />

      <RemoveProjectManagerModal
        open={Boolean(pendingRemove)}
        managerName={pendingRemove?.name ?? ''}
        onOpenChange={(open) => {
          if (!open) setPendingRemove(null);
        }}
        onConfirm={handleRemove}
      />
    </div>
  );
}
