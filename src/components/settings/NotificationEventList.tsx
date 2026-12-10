'use client';

import dynamic from 'next/dynamic';
import type {
  NotificationEventDef,
  NotificationEventGroup,
  NotificationEventId,
  NotificationToggleMap,
} from '@/data/mock-notification-settings';
import { notificationGroupLabel } from '@/data/mock-notification-settings';

const WuToggle = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuToggle })),
  { ssr: false },
);
const WuButton = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuButton })),
  { ssr: false },
);

function GroupBlock({
  group,
  events,
  values,
  showRouting,
  onToggle,
  onSetGroup,
}: {
  group: NotificationEventGroup;
  events: NotificationEventDef[];
  values: NotificationToggleMap;
  showRouting: boolean;
  onToggle: (id: NotificationEventId, enabled: boolean) => void;
  onSetGroup: (group: NotificationEventGroup, enabled: boolean) => void;
}) {
  const rows = events.filter((event) => event.group === group);
  if (rows.length === 0) return null;

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-medium text-[#1a2340]">{notificationGroupLabel(group)}</h3>
        <div className="flex flex-wrap gap-2">
          <WuButton variant="outlined" size="sm" onClick={() => onSetGroup(group, true)}>
            Turn all on
          </WuButton>
          <WuButton variant="outlined" size="sm" onClick={() => onSetGroup(group, false)}>
            Turn all off
          </WuButton>
        </div>
      </div>
      <div className="space-y-3">
        {rows.map((event) => {
          const enabled = values[event.id] !== false;
          return (
            <div
              key={event.id}
              className="flex items-start justify-between gap-6 rounded-md border border-[#e0e4e8] bg-white px-4 py-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#1a2340]">{event.label}</p>
                <p className="mt-0.5 text-xs text-[#8c9baa]">
                  {event.id}
                  {' · '}
                  {event.description}
                </p>
                {showRouting ? (
                  <p className="mt-1 text-xs text-[#54606b]">
                    To: {event.to}
                    {event.cc !== '—' ? ` · CC: ${event.cc}` : ''}
                  </p>
                ) : null}
              </div>
              <WuToggle
                checked={enabled}
                Label={enabled ? 'On' : 'Off'}
                labelPosition="right"
                onChange={(checked) => onToggle(event.id, checked)}
                aria-label={event.label}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function NotificationEventList({
  events,
  values,
  showRouting,
  onToggle,
  onSetGroup,
}: {
  events: NotificationEventDef[];
  values: NotificationToggleMap;
  showRouting?: boolean;
  onToggle: (id: NotificationEventId, enabled: boolean) => void;
  onSetGroup: (group: NotificationEventGroup, enabled: boolean) => void;
}) {
  return (
    <div className="space-y-8">
      <GroupBlock
        group="mamba"
        events={events}
        values={values}
        showRouting={Boolean(showRouting)}
        onToggle={onToggle}
        onSetGroup={onSetGroup}
      />
      <GroupBlock
        group="specialized_sample"
        events={events}
        values={values}
        showRouting={Boolean(showRouting)}
        onToggle={onToggle}
        onSetGroup={onSetGroup}
      />
    </div>
  );
}
