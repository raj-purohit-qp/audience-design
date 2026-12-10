export type NotificationEventId =
  | 'MS-1'
  | 'MS-2'
  | 'MS-3'
  | 'MS-4'
  | 'MS-4C'
  | 'MS-5'
  | 'MS-5C'
  | 'SS-1'
  | 'SS-2'
  | 'SS-3'
  | 'SS-4'
  | 'SS-5'
  | 'SS-6'
  | 'SS-7'
  | 'SS-8';

export type NotificationEventGroup = 'mamba' | 'specialized_sample';

export interface NotificationEventDef {
  id: NotificationEventId;
  group: NotificationEventGroup;
  label: string;
  description: string;
  to: string;
  cc: string;
  clientFacing: boolean;
}

export const NOTIFICATION_EVENTS: NotificationEventDef[] = [
  {
    id: 'MS-1',
    group: 'mamba',
    label: 'MAMBA ticket created',
    description: 'First intake signal to Sample Ops when a ticket is submitted.',
    to: 'Sample Projects alias',
    cc: 'Ticket creator',
    clientFacing: false,
  },
  {
    id: 'MS-2',
    group: 'mamba',
    label: 'Quote submitted',
    description: 'PM shares buying CPI and moves the ticket to Quote submitted.',
    to: 'Account Manager who created the ticket',
    cc: 'Project Manager + Sample Projects alias',
    clientFacing: false,
  },
  {
    id: 'MS-3',
    group: 'mamba',
    label: 'Won',
    description: 'AM submits selling CPI and moves Quote submitted to Won.',
    to: 'Project Manager who shared the quote',
    cc: 'Sample Projects alias + ticket submitter / creator',
    clientFacing: false,
  },
  {
    id: 'MS-4',
    group: 'mamba',
    label: 'Live — internal',
    description: 'PM moves Won to Live and shares project details.',
    to: 'Account Manager / ticket creator',
    cc: 'Sample Projects alias + Project Manager',
    clientFacing: false,
  },
  {
    id: 'MS-4C',
    group: 'mamba',
    label: 'Managed project went Live (with monitor link)',
    description: 'Client notice for the same Live transition, including a project monitoring link.',
    to: 'Client',
    cc: 'Optional internal CC per settings',
    clientFacing: true,
  },
  {
    id: 'MS-5',
    group: 'mamba',
    label: 'Closed — internal',
    description: 'PM moves Live to Closed with final details.',
    to: 'Account Manager',
    cc: 'Sample Projects alias + Project Manager',
    clientFacing: false,
  },
  {
    id: 'MS-5C',
    group: 'mamba',
    label: 'Managed project Closed',
    description: 'Client notice that the managed project is closed.',
    to: 'Client',
    cc: 'Optional internal CC per settings',
    clientFacing: true,
  },
  {
    id: 'SS-1',
    group: 'specialized_sample',
    label: 'Specialized Sample launched',
    description: 'Launch confirmation when a Specialized sample project goes live — not on create draft.',
    to: 'Client',
    cc: 'Account Manager + CSM (if tagged on account)',
    clientFacing: true,
  },
  {
    id: 'SS-2',
    group: 'specialized_sample',
    label: 'Live project struggling for responses',
    description: 'Internal early-warning on first system detection. Client is not notified yet.',
    to: 'Account Manager + CSM + Sample Projects alias',
    cc: '—',
    clientFacing: false,
  },
  {
    id: 'SS-3',
    group: 'specialized_sample',
    label: 'Struggle escalation to client',
    description: 'Struggle persists after the follow-up check. Escalates to the client.',
    to: 'Client',
    cc: 'Account Manager + CSM + Sample Projects alias / PM',
    clientFacing: true,
  },
  {
    id: 'SS-4',
    group: 'specialized_sample',
    label: 'IR Management alert',
    description: 'IR drop and/or sudden LOI increase — feasibility / pricing risk.',
    to: 'Client',
    cc: 'Account Manager + Project Manager',
    clientFacing: true,
  },
  {
    id: 'SS-5',
    group: 'specialized_sample',
    label: 'Project closed summary',
    description: 'Close confirmation with corrected response count and total project price.',
    to: 'Client',
    cc: 'AM/CSM if required by settings',
    clientFacing: true,
  },
  {
    id: 'SS-6',
    group: 'specialized_sample',
    label: 'Reconciliation submitted',
    description: 'Confirmation that a reconciliation request was submitted successfully.',
    to: 'Client / submitting user',
    cc: '—',
    clientFacing: true,
  },
  {
    id: 'SS-7',
    group: 'specialized_sample',
    label: 'Progress milestones (25/50/75/100)',
    description: 'Progress heartbeat after soft launch at 25%, 50%, 75%, and 100%.',
    to: 'Client / user',
    cc: '—',
    clientFacing: true,
  },
  {
    id: 'SS-8',
    group: 'specialized_sample',
    label: 'Live > 30 days reminder',
    description: 'Prompt to review or close a project that remains Live longer than 30 days.',
    to: 'Client / user',
    cc: '—',
    clientFacing: true,
  },
];

export const CLIENT_NOTIFICATION_EVENTS = NOTIFICATION_EVENTS.filter((event) => event.clientFacing);
export const ADMIN_NOTIFICATION_EVENTS = NOTIFICATION_EVENTS;

export type NotificationToggleMap = Record<NotificationEventId, boolean>;

const CLIENT_KEY = 'audience-client-notification-settings-v1';
const ADMIN_KEY = 'audience-admin-notification-settings-v1';

function defaultMap(events: NotificationEventDef[]): NotificationToggleMap {
  return Object.fromEntries(events.map((event) => [event.id, true])) as NotificationToggleMap;
}

function isEventId(value: string): value is NotificationEventId {
  return NOTIFICATION_EVENTS.some((event) => event.id === value);
}

function hydrateMap(raw: unknown, events: NotificationEventDef[]): NotificationToggleMap {
  const next = defaultMap(events);
  if (!raw || typeof raw !== 'object') return next;
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (isEventId(key) && typeof value === 'boolean' && key in next) {
      next[key] = value;
    }
  }
  return next;
}

function readClientMap(): NotificationToggleMap {
  try {
    const raw = sessionStorage.getItem(CLIENT_KEY);
    return hydrateMap(raw ? (JSON.parse(raw) as unknown) : null, CLIENT_NOTIFICATION_EVENTS);
  } catch {
    return defaultMap(CLIENT_NOTIFICATION_EVENTS);
  }
}

function writeClientMap(map: NotificationToggleMap) {
  sessionStorage.setItem(CLIENT_KEY, JSON.stringify(map));
}

function readAdminStore(): Record<string, NotificationToggleMap> {
  try {
    const raw = sessionStorage.getItem(ADMIN_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    if (!parsed || typeof parsed !== 'object') return {};
    const store: Record<string, NotificationToggleMap> = {};
    for (const [orgId, value] of Object.entries(parsed as Record<string, unknown>)) {
      store[orgId] = hydrateMap(value, ADMIN_NOTIFICATION_EVENTS);
    }
    return store;
  } catch {
    return {};
  }
}

function writeAdminStore(store: Record<string, NotificationToggleMap>) {
  sessionStorage.setItem(ADMIN_KEY, JSON.stringify(store));
}

export function getClientNotificationSettings(): NotificationToggleMap {
  return readClientMap();
}

export function setClientNotificationEvent(
  id: NotificationEventId,
  enabled: boolean,
): NotificationToggleMap {
  const next = { ...readClientMap(), [id]: enabled };
  writeClientMap(next);
  return next;
}

export function setClientNotificationGroup(
  group: NotificationEventGroup,
  enabled: boolean,
): NotificationToggleMap {
  const next = { ...readClientMap() };
  for (const event of CLIENT_NOTIFICATION_EVENTS) {
    if (event.group === group) next[event.id] = enabled;
  }
  writeClientMap(next);
  return next;
}

export function getAdminNotificationSettings(orgId: string): NotificationToggleMap {
  const store = readAdminStore();
  return store[orgId] ?? defaultMap(ADMIN_NOTIFICATION_EVENTS);
}

export function setAdminNotificationEvent(
  orgId: string,
  id: NotificationEventId,
  enabled: boolean,
): NotificationToggleMap {
  const store = readAdminStore();
  const next = { ...(store[orgId] ?? defaultMap(ADMIN_NOTIFICATION_EVENTS)), [id]: enabled };
  store[orgId] = next;
  writeAdminStore(store);
  return next;
}

export function setAdminNotificationGroup(
  orgId: string,
  group: NotificationEventGroup,
  enabled: boolean,
): NotificationToggleMap {
  const store = readAdminStore();
  const next = { ...(store[orgId] ?? defaultMap(ADMIN_NOTIFICATION_EVENTS)) };
  for (const event of ADMIN_NOTIFICATION_EVENTS) {
    if (event.group === group) next[event.id] = enabled;
  }
  store[orgId] = next;
  writeAdminStore(store);
  return next;
}

export function notificationGroupLabel(group: NotificationEventGroup): string {
  return group === 'mamba' ? 'Managed services' : 'Specialized sample';
}
