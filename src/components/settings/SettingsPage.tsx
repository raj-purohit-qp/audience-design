'use client';

import { useMemo } from 'react';
import dynamic from 'next/dynamic';
import type { IWuTabItem } from '@npm-questionpro/wick-ui-lib';
import { PageHeader } from '@/components/ui/PageHeader';
import { detailPageGutter } from '@/components/ui/page-layout';
import { InstantAnswersSettingsTab } from './InstantAnswersSettingsTab';
import { NotificationCentreTab } from './NotificationCentreTab';
import { SpecializedSampleSettingsTab } from './SpecializedSampleSettingsTab';

const WuTab = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuTab })),
  { ssr: false },
);

export function SettingsPage() {
  const tabItems = useMemo<IWuTabItem[]>(
    () => [
      {
        value: 'specialized-sample',
        Trigger: 'Specialized sample',
        Content: <SpecializedSampleSettingsTab />,
      },
      {
        value: 'instant-answers',
        Trigger: 'Instant answers',
        Content: <InstantAnswersSettingsTab />,
      },
      {
        value: 'notification-centre',
        Trigger: 'Notification centre',
        Content: <NotificationCentreTab />,
      },
    ],
    [],
  );

  return (
    <div className="pb-8">
      <div className={`${detailPageGutter} pt-6`}>
        <PageHeader title="Settings" divider />
        <WuTab className="w-full" defaultValue="specialized-sample" items={tabItems} />
      </div>
    </div>
  );
}
