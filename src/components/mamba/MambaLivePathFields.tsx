'use client';

import type { ReactNode } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  getMambaRouter,
  MAMBA_LIVE_PATH_OPTIONS,
  mambaRouterSelectOptions,
  type MambaLivePath,
} from '@/data/mock-mamba-router';
import { MambaRedirectLinksList } from './MambaShared';

const WuSelect = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuSelect })),
  { ssr: false },
);

export function MambaLivePathFields({
  livePath,
  onLivePathChange,
  routerId,
  onRouterIdChange,
  currentTicketId,
  disabled = false,
  children,
}: {
  livePath: MambaLivePath;
  onLivePathChange: (value: MambaLivePath) => void;
  routerId: string;
  onRouterIdChange: (value: string) => void;
  currentTicketId?: string;
  disabled?: boolean;
  children: ReactNode;
}) {
  const routerOptions = mambaRouterSelectOptions(currentTicketId);
  const selectedRouter = getMambaRouter(routerId);

  return (
    <div className="space-y-4">
      <WuSelect
        data={MAMBA_LIVE_PATH_OPTIONS as unknown as Record<string, unknown>[]}
        accessorKey={{ value: 'value', label: 'label' }}
        value={
          (MAMBA_LIVE_PATH_OPTIONS.find((item) => item.value === livePath) ??
            MAMBA_LIVE_PATH_OPTIONS[0]) as unknown as Record<string, unknown>
        }
        onSelect={(item) => {
          if (disabled) return;
          queueMicrotask(() => onLivePathChange((item as { value: MambaLivePath }).value));
        }}
        Label="Go live with"
        labelPosition="top"
        variant="outlined"
        className="w-full max-w-sm"
        disabled={disabled}
      />

      {livePath === 'router' ? (
        <div className="space-y-4">
          {routerOptions.length === 0 ? (
            <p className="text-sm text-[#54606b]">
              No unused active routers.{' '}
              <Link href="/mamba/router" className="text-[#1b87e6] hover:underline">
                Create a router
              </Link>{' '}
              first, then link it here.
            </p>
          ) : (
            <WuSelect
              data={routerOptions as unknown as Record<string, unknown>[]}
              accessorKey={{ value: 'value', label: 'label' }}
              value={
                (routerOptions.find((item) => item.value === routerId) ?? undefined) as unknown as Record<
                  string,
                  unknown
                >
              }
              onSelect={(item) => {
                if (disabled) return;
                queueMicrotask(() => onRouterIdChange((item as { value: string }).value));
              }}
              Label="Router"
              labelPosition="top"
              variant="outlined"
              className="w-full"
              disabled={disabled}
              placeholder="Select a router"
            />
          )}
          {selectedRouter ? (
            <MambaRedirectLinksList
              title="Masked QuestionPro redirects"
              note="Share these with the client for the third-party survey. Panel redirects stay on Router."
              links={selectedRouter.maskedRedirects}
            />
          ) : null}
        </div>
      ) : (
        <div className="space-y-4">{children}</div>
      )}
    </div>
  );
}
