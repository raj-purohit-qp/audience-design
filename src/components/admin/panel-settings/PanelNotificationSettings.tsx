'use client';

import { useEffect, useState } from 'react';
import { useWuShowToast } from '@npm-questionpro/wick-ui-lib';
import { NotificationEventList } from '@/components/settings/NotificationEventList';
import {
  ADMIN_NOTIFICATION_EVENTS,
  getAdminNotificationSettings,
  setAdminNotificationEvent,
  setAdminNotificationGroup,
  type NotificationEventGroup,
  type NotificationEventId,
  type NotificationToggleMap,
} from '@/data/mock-notification-settings';

export function PanelNotificationSettings({ orgId }: { orgId: string }) {
  const { showToast } = useWuShowToast();
  const [values, setValues] = useState<NotificationToggleMap>({} as NotificationToggleMap);

  useEffect(() => {
    setValues(getAdminNotificationSettings(orgId));
  }, [orgId]);

  function handleToggle(id: NotificationEventId, enabled: boolean) {
    const next = setAdminNotificationEvent(orgId, id, enabled);
    setValues(next);
    const event = ADMIN_NOTIFICATION_EVENTS.find((item) => item.id === id);
    showToast({
      message: enabled
        ? `Account emails for ${event?.label ?? id} are on.`
        : `Account emails for ${event?.label ?? id} are off.`,
      variant: 'success',
    });
  }

  function handleSetGroup(group: NotificationEventGroup, enabled: boolean) {
    const next = setAdminNotificationGroup(orgId, group, enabled);
    setValues(next);
    showToast({
      message: enabled
        ? 'Account emails for this group are on.'
        : 'Account emails for this group are off.',
      variant: 'success',
    });
  }

  return (
    <div className="pt-5">
      <p className="mb-2 font-['Fira_Sans',sans-serif] text-[14px] font-normal text-[#1a2340]">
        Notifications
      </p>
      <p className="mb-6 text-sm text-[#8c9baa]">
        Switch on or off email notifications for this account, per event. Client Notification Center
        can still mute client-facing emails. These toggles are not part of pricing approval.
      </p>
      <NotificationEventList
        events={ADMIN_NOTIFICATION_EVENTS}
        values={values}
        showRouting
        onToggle={handleToggle}
        onSetGroup={handleSetGroup}
      />
    </div>
  );
}
