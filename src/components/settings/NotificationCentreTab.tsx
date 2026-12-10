'use client';

import { useEffect, useState } from 'react';
import { useWuShowToast } from '@npm-questionpro/wick-ui-lib';
import {
  CLIENT_NOTIFICATION_EVENTS,
  getClientNotificationSettings,
  setClientNotificationEvent,
  setClientNotificationGroup,
  type NotificationEventGroup,
  type NotificationEventId,
  type NotificationToggleMap,
} from '@/data/mock-notification-settings';
import { NotificationEventList } from './NotificationEventList';

export function NotificationCentreTab() {
  const { showToast } = useWuShowToast();
  const [values, setValues] = useState<NotificationToggleMap>({} as NotificationToggleMap);

  useEffect(() => {
    setValues(getClientNotificationSettings());
  }, []);

  function handleToggle(id: NotificationEventId, enabled: boolean) {
    const next = setClientNotificationEvent(id, enabled);
    setValues(next);
    const event = CLIENT_NOTIFICATION_EVENTS.find((item) => item.id === id);
    showToast({
      message: enabled
        ? `Client emails for ${event?.label ?? id} are on.`
        : `Client emails for ${event?.label ?? id} are off. Internal stakeholders still receive theirs.`,
      variant: 'success',
    });
  }

  function handleSetGroup(group: NotificationEventGroup, enabled: boolean) {
    const next = setClientNotificationGroup(group, enabled);
    setValues(next);
    showToast({
      message: enabled ? 'Client emails for this group are on.' : 'Client emails for this group are off.',
      variant: 'success',
    });
  }

  return (
    <div className="rounded-lg border border-[#e0e4e8] bg-white px-5 py-5 shadow-sm">
      <p className="mb-6 text-sm text-[#54606b]">
        Switch on or off client-facing email events. Turning an event off suppresses email to the
        client for that event. It does not suppress emails to Account Managers, Project Managers,
        CSMs, or Sample Projects alias.
      </p>
      <NotificationEventList
        events={CLIENT_NOTIFICATION_EVENTS}
        values={values}
        onToggle={handleToggle}
        onSetGroup={handleSetGroup}
      />
    </div>
  );
}
