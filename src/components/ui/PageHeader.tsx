'use client';

import type { ReactNode } from 'react';
import dynamic from 'next/dynamic';

const WuHeading = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuHeading })),
  { ssr: false },
);
const WuSubtext = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuSubtext })),
  { ssr: false },
);

interface PageHeaderProps {
  title?: string;
  description?: string;
  action?: ReactNode;
  /** Kept for call-site compatibility; a separator is always rendered. */
  divider?: boolean;
}

/** 1px rule using background so CSS border resets cannot hide it. */
export function PageHeaderRule({ bleed = false }: { bleed?: boolean }) {
  return (
    <div
      className={bleed ? '-mx-6 h-px bg-[#e0e4e8] lg:-mx-8' : 'h-px w-full bg-[#e0e4e8]'}
      aria-hidden="true"
    />
  );
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="sticky top-12 z-20 mb-6 bg-white">
      <div className="flex items-start justify-between gap-4 pb-4">
        <div className="min-w-0 flex-1 text-left">
          {title && <WuHeading size="lg">{title}</WuHeading>}
          {description && (
            <div className={title ? 'mt-1' : undefined}>
              <WuSubtext size="sm">{description}</WuSubtext>
            </div>
          )}
        </div>
        {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
      </div>
      <PageHeaderRule bleed />
    </div>
  );
}
