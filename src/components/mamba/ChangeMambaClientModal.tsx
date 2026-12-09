'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { searchMambaAccounts, type MambaClientAccount, type MambaTicket } from '@/data/mock-mamba';
import { MambaAccountResultRow } from './MambaShared';

interface ChangeMambaClientModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticket?: MambaTicket | null;
  submitting?: boolean;
  onConfirm: (account: MambaClientAccount) => void;
}

const ChangeMambaClientModalInner = dynamic(
  () =>
    import('@npm-questionpro/wick-ui-lib').then((lib) => {
      const { WuModal, WuModalHeader, WuModalContent, WuModalFooter, WuModalClose, WuButton, WuInput } =
        lib;

      return function ChangeMambaClientModalInner({
        open,
        onOpenChange,
        ticket,
        submitting = false,
        onConfirm,
      }: ChangeMambaClientModalProps) {
        const [query, setQuery] = useState('');
        const [results, setResults] = useState<MambaClientAccount[]>([]);
        const [searched, setSearched] = useState(false);
        const [selected, setSelected] = useState<MambaClientAccount | null>(null);

        useEffect(() => {
          if (!open) return;
          setQuery('');
          setResults([]);
          setSearched(false);
          setSelected(null);
        }, [open, ticket?.id]);

        function handleSearch() {
          setSearched(true);
          setResults(searchMambaAccounts(query));
          setSelected(null);
        }

        const sameAccount =
          selected != null &&
          ticket != null &&
          selected.orgId === ticket.account.orgId &&
          selected.userId === ticket.account.userId;

        return (
          <WuModal open={open} onOpenChange={onOpenChange} variant="action" size="md">
            <WuModalHeader>Change client account</WuModalHeader>
            <WuModalContent>
              <p className="mb-4 text-sm text-[#54606b]">
                {ticket
                  ? `Search by email, user ID, or org ID to move ${ticket.ticketId} to a different client account.`
                  : 'Search by email, user ID, or org ID to choose a different client account.'}
              </p>
              {ticket ? (
                <p className="mb-4 text-sm text-[#1a2340]">
                  Current client:{' '}
                  <span className="font-medium">{ticket.account.accountName}</span>
                  <span className="text-[#8c9baa]"> · Org ID {ticket.account.orgId}</span>
                </p>
              ) : null}
              <div className="flex items-end gap-3">
                <div className="w-80 max-w-full shrink-0">
                  <WuInput
                    Label="Search by email, user ID, or org ID"
                    labelPosition="top"
                    variant="outlined"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="sarah.chen@northstar.com"
                    Icon={<span className="wm-search" aria-hidden="true" />}
                    iconPosition="left"
                    className="w-full"
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        handleSearch();
                      }
                    }}
                  />
                </div>
                <WuButton onClick={handleSearch}>Search</WuButton>
              </div>
              {results.length > 0 ? (
                <div className="mt-3 max-h-64 divide-y divide-[#eef0f3] overflow-y-auto rounded-md border border-[#e0e4e8]">
                  {results.map((item) => (
                    <MambaAccountResultRow
                      key={`${item.orgId}-${item.userId}`}
                      account={item}
                      selected={selected?.orgId === item.orgId && selected.userId === item.userId}
                      onSelect={() => setSelected(item)}
                      details={[
                        `Org ID: ${item.orgId} · Primary contact: ${item.email}`,
                        item.userId,
                      ]}
                    />
                  ))}
                </div>
              ) : null}
              {searched && query.trim() && results.length === 0 ? (
                <p className="mt-2 text-sm text-[#8c9baa]">
                  No accounts match that email, user ID, or org ID.
                </p>
              ) : null}
              {sameAccount ? (
                <p className="mt-2 text-sm text-[#d93025]">
                  Select a different client account than the one already on this ticket.
                </p>
              ) : null}
            </WuModalContent>
            <WuModalFooter>
              <WuModalClose variant="secondary">Cancel</WuModalClose>
              <WuButton
                color="primary"
                disabled={!selected || sameAccount}
                loading={submitting}
                onClick={() => {
                  if (!selected || sameAccount) return;
                  onConfirm(selected);
                  onOpenChange(false);
                }}
              >
                Change client account
              </WuButton>
            </WuModalFooter>
          </WuModal>
        );
      };
    }),
  { ssr: false },
);

export function ChangeMambaClientModal(props: ChangeMambaClientModalProps) {
  return <ChangeMambaClientModalInner {...props} />;
}
