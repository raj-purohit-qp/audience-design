import type { MambaRedirectLinks } from '@/data/mock-mamba';

export type MambaPanelStatus = 'active' | 'inactive';
export type MambaRouterStatus = 'draft' | 'active';
export type MambaLivePath = 'mapping' | 'router';

export interface MambaPanel {
  id: string;
  name: string;
  notes?: string;
  status: MambaPanelStatus;
  redirects: MambaRedirectLinks;
  createdAt: string;
  updatedAt: string;
}

export interface MambaRouterProject {
  id: string;
  code: string;
  name: string;
  panelId: string;
  notes?: string;
  status: MambaRouterStatus;
  maskedRedirects: MambaRedirectLinks;
  ticketId?: string;
  ticketCode?: string;
  ticketName?: string;
  createdAt: string;
  updatedAt: string;
}

export const MAMBA_LIVE_PATH_OPTIONS: { value: MambaLivePath; label: string }[] = [
  { value: 'router', label: 'Router' },
  { value: 'mapping', label: 'QuestionPro survey' },
];

export const MAMBA_PANEL_STATUS_OPTIONS: { value: MambaPanelStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

export const ROUTER_MASKED_BASE = 'https://audience-api.questionpro.com/webhook/router';

const PANELS_KEY = 'mamba-router-panels-v1';
const ROUTERS_KEY = 'mamba-router-projects-v1';

const ROUTER_OUTCOMES: { key: keyof MambaRedirectLinks; st: string }[] = [
  { key: 'complete', st: '21' },
  { key: 'terminate', st: '17' },
  { key: 'overQuota', st: '18' },
  { key: 'qualityTerminate', st: '20' },
];

function nowIso(): string {
  return new Date().toISOString();
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function emptyRedirects(): MambaRedirectLinks {
  return { complete: '', terminate: '', overQuota: '', qualityTerminate: '' };
}

function normalizeRedirects(links?: Partial<MambaRedirectLinks> | null): MambaRedirectLinks {
  return {
    complete: links?.complete?.trim() ?? '',
    terminate: links?.terminate?.trim() ?? '',
    overQuota: links?.overQuota?.trim() ?? '',
    qualityTerminate: links?.qualityTerminate?.trim() ?? '',
  };
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function hasCompleteRedirects(links?: MambaRedirectLinks | null): boolean {
  if (!links) return false;
  return ROUTER_OUTCOMES.every(({ key }) => isValidHttpUrl(links[key]));
}

export function buildMaskedRouterRedirects(code: string): MambaRedirectLinks {
  const rid = encodeURIComponent(code);
  return {
    complete: `${ROUTER_MASKED_BASE}?rid=${rid}&st=21`,
    terminate: `${ROUTER_MASKED_BASE}?rid=${rid}&st=17`,
    overQuota: `${ROUTER_MASKED_BASE}?rid=${rid}&st=18`,
    qualityTerminate: `${ROUTER_MASKED_BASE}?rid=${rid}&st=20`,
  };
}

function vendorRedirect(host: string, status: string): string {
  return `https://${host}/surveydone?st=${status}&transaction_id`;
}

const SEED_PANELS: MambaPanel[] = [
  {
    id: 'panel-cint',
    name: 'Cint Marketplace',
    notes: 'Primary US / UK marketplace supply.',
    status: 'active',
    redirects: {
      complete: vendorRedirect('spectrumsurveys.com', '21'),
      terminate: vendorRedirect('spectrumsurveys.com', '17'),
      overQuota: vendorRedirect('spectrumsurveys.com', '18'),
      qualityTerminate: vendorRedirect('spectrumsurveys.com', '20'),
    },
    createdAt: '2026-09-12T14:10:00.000Z',
    updatedAt: '2026-11-02T09:40:00.000Z',
  },
  {
    id: 'panel-purespectrum',
    name: 'PureSpectrum',
    notes: 'Used for Qualtrics-hosted trackers.',
    status: 'active',
    redirects: {
      complete: vendorRedirect('ps.purespectrum.com', '21'),
      terminate: vendorRedirect('ps.purespectrum.com', '17'),
      overQuota: vendorRedirect('ps.purespectrum.com', '18'),
      qualityTerminate: vendorRedirect('ps.purespectrum.com', '20'),
    },
    createdAt: '2026-08-04T11:22:00.000Z',
    updatedAt: '2026-10-18T16:05:00.000Z',
  },
  {
    id: 'panel-lucid',
    name: 'Lucid Marketplace',
    notes: 'High-volume consumer studies.',
    status: 'active',
    redirects: {
      complete: vendorRedirect('www.lucidhq.com', '21'),
      terminate: vendorRedirect('www.lucidhq.com', '17'),
      overQuota: vendorRedirect('www.lucidhq.com', '18'),
      qualityTerminate: vendorRedirect('www.lucidhq.com', '20'),
    },
    createdAt: '2026-07-21T08:00:00.000Z',
    updatedAt: '2026-07-21T08:00:00.000Z',
  },
  {
    id: 'panel-dynata',
    name: 'Dynata',
    status: 'active',
    redirects: {
      complete: vendorRedirect('surveys.dynata.com', '21'),
      terminate: vendorRedirect('surveys.dynata.com', '17'),
      overQuota: vendorRedirect('surveys.dynata.com', '18'),
      qualityTerminate: vendorRedirect('surveys.dynata.com', '20'),
    },
    createdAt: '2026-06-30T13:45:00.000Z',
    updatedAt: '2026-09-09T10:12:00.000Z',
  },
  {
    id: 'panel-prodege',
    name: 'Prodege',
    status: 'active',
    redirects: {
      complete: vendorRedirect('www.swagbucks.com', '21'),
      terminate: vendorRedirect('www.swagbucks.com', '17'),
      overQuota: vendorRedirect('www.swagbucks.com', '18'),
      qualityTerminate: vendorRedirect('www.swagbucks.com', '20'),
    },
    createdAt: '2026-05-14T15:18:00.000Z',
    updatedAt: '2026-05-14T15:18:00.000Z',
  },
  {
    id: 'panel-toluna',
    name: 'Toluna',
    notes: 'EMEA healthcare and B2B.',
    status: 'active',
    redirects: {
      complete: vendorRedirect('survey.toluna.com', '21'),
      terminate: vendorRedirect('survey.toluna.com', '17'),
      overQuota: vendorRedirect('survey.toluna.com', '18'),
      qualityTerminate: vendorRedirect('survey.toluna.com', '20'),
    },
    createdAt: '2026-04-02T09:30:00.000Z',
    updatedAt: '2026-11-20T12:00:00.000Z',
  },
  {
    id: 'panel-kantar',
    name: 'Kantar Profiles',
    status: 'active',
    redirects: {
      complete: vendorRedirect('profiles.kantar.com', '21'),
      terminate: vendorRedirect('profiles.kantar.com', '17'),
      overQuota: vendorRedirect('profiles.kantar.com', '18'),
      qualityTerminate: vendorRedirect('profiles.kantar.com', '20'),
    },
    createdAt: '2026-03-18T10:00:00.000Z',
    updatedAt: '2026-03-18T10:00:00.000Z',
  },
  {
    id: 'panel-innovatemr',
    name: 'InnovateMR',
    status: 'active',
    redirects: {
      complete: vendorRedirect('redirect.innovatemr.com', '21'),
      terminate: vendorRedirect('redirect.innovatemr.com', '17'),
      overQuota: vendorRedirect('redirect.innovatemr.com', '18'),
      qualityTerminate: vendorRedirect('redirect.innovatemr.com', '20'),
    },
    createdAt: '2026-02-11T17:40:00.000Z',
    updatedAt: '2026-08-22T08:15:00.000Z',
  },
  {
    id: 'panel-cint-connect',
    name: 'Cint Connect',
    notes: 'Held inactive while vendor URLs are refreshed.',
    status: 'inactive',
    redirects: {
      complete: vendorRedirect('connect.cint.com', '21'),
      terminate: vendorRedirect('connect.cint.com', '17'),
      overQuota: vendorRedirect('connect.cint.com', '18'),
      qualityTerminate: vendorRedirect('connect.cint.com', '20'),
    },
    createdAt: '2026-01-09T12:00:00.000Z',
    updatedAt: '2026-12-01T11:20:00.000Z',
  },
  {
    id: 'panel-borderless',
    name: 'Borderless Access',
    notes: 'APAC specialty sample.',
    status: 'active',
    redirects: {
      complete: vendorRedirect('panel.borderlessaccess.com', '21'),
      terminate: vendorRedirect('panel.borderlessaccess.com', '17'),
      overQuota: vendorRedirect('panel.borderlessaccess.com', '18'),
      qualityTerminate: vendorRedirect('panel.borderlessaccess.com', '20'),
    },
    createdAt: '2025-12-16T06:50:00.000Z',
    updatedAt: '2026-09-01T04:10:00.000Z',
  },
];

const SEED_ROUTERS: MambaRouterProject[] = [
  seedRouter('rt-northstar-brand', 'RT-18421', 'Northstar Qualtrics Brand Tracker', 'panel-cint', '2026-11-04T10:12:00.000Z'),
  seedRouter('rt-apex-shelf', 'RT-18488', 'Apex Retail SurveyMonkey Shelf Test', 'panel-purespectrum', '2026-10-22T14:30:00.000Z'),
  seedRouter('rt-harbor-nps', 'RT-18502', 'Harbor Bank Qualtrics NPS', 'panel-lucid', '2026-10-09T09:05:00.000Z'),
  seedRouter('rt-vivid-ad', 'RT-18540', 'Vivid Streaming Ad Recall Router', 'panel-dynata', '2026-09-28T16:44:00.000Z'),
  seedRouter('rt-peak-concept', 'RT-18577', 'Peak Outdoor Concept Test', 'panel-prodege', '2026-09-12T11:18:00.000Z'),
  seedRouter('rt-lumen-benefits', 'RT-18601', 'Lumen Benefits Decision Makers Router', 'panel-toluna', '2026-08-30T08:22:00.000Z'),
  seedRouter('rt-orion-champion', 'RT-18644', 'Orion SaaS Champion Router', 'panel-kantar', '2026-08-14T13:55:00.000Z'),
  seedRouter(
    'rt-cinder-festival',
    'RT-18690',
    'Cinder Grocery Festival Router For Holiday Promotions Across Grocery, Drug, And Mass',
    'panel-innovatemr',
    '2026-07-19T15:10:00.000Z',
  ),
  seedRouter('rt-helios-csat', 'RT-18712', 'Helios Aftersales CSAT Router', 'panel-cint', '2026-07-02T10:40:00.000Z'),
  seedRouter('rt-brightline-shopper', 'RT-18755', 'Brightline Multi-Market Shopper Router', 'panel-lucid', '2026-06-21T12:00:00.000Z'),
];

function seedRouter(
  id: string,
  code: string,
  name: string,
  panelId: string,
  createdAt: string,
): MambaRouterProject {
  return {
    id,
    code,
    name,
    panelId,
    status: 'active',
    maskedRedirects: buildMaskedRouterRedirects(code),
    createdAt,
    updatedAt: createdAt,
  };
}

function hydratePanel(item: unknown): MambaPanel | null {
  if (!item || typeof item !== 'object') return null;
  const record = item as Partial<MambaPanel>;
  if (typeof record.id !== 'string' || typeof record.name !== 'string') return null;
  return {
    id: record.id,
    name: record.name,
    notes: typeof record.notes === 'string' && record.notes.trim() ? record.notes.trim() : undefined,
    status: record.status === 'inactive' ? 'inactive' : 'active',
    redirects: normalizeRedirects(record.redirects),
    createdAt: typeof record.createdAt === 'string' ? record.createdAt : nowIso(),
    updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt : nowIso(),
  };
}

function hydrateRouter(item: unknown): MambaRouterProject | null {
  if (!item || typeof item !== 'object') return null;
  const record = item as Partial<MambaRouterProject>;
  if (typeof record.id !== 'string' || typeof record.name !== 'string' || typeof record.panelId !== 'string') {
    return null;
  }
  const code = typeof record.code === 'string' && record.code.trim() ? record.code.trim() : nextRouterCode([]);
  return {
    id: record.id,
    code,
    name: record.name,
    panelId: record.panelId,
    notes: typeof record.notes === 'string' && record.notes.trim() ? record.notes.trim() : undefined,
    status: record.status === 'draft' ? 'draft' : 'active',
    maskedRedirects: hasCompleteRedirects(record.maskedRedirects)
      ? normalizeRedirects(record.maskedRedirects)
      : buildMaskedRouterRedirects(code),
    ticketId: typeof record.ticketId === 'string' ? record.ticketId : undefined,
    ticketCode: typeof record.ticketCode === 'string' ? record.ticketCode : undefined,
    ticketName: typeof record.ticketName === 'string' ? record.ticketName : undefined,
    createdAt: typeof record.createdAt === 'string' ? record.createdAt : nowIso(),
    updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt : nowIso(),
  };
}

function readStore<T>(key: string, seed: T[], hydrate: (item: unknown) => T | null): T[] {
  if (typeof window === 'undefined') return clone(seed);
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) {
      sessionStorage.setItem(key, JSON.stringify(seed));
      return clone(seed);
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return clone(seed);
    const hydrated = parsed.map(hydrate).filter((item): item is T => Boolean(item));
    return hydrated.length ? hydrated : clone(seed);
  } catch {
    return clone(seed);
  }
}

function writeStore<T>(key: string, value: T[]) {
  sessionStorage.setItem(key, JSON.stringify(value));
}

function readPanels(): MambaPanel[] {
  return readStore(PANELS_KEY, SEED_PANELS, hydratePanel);
}

function writePanels(panels: MambaPanel[]) {
  writeStore(PANELS_KEY, panels);
}

function readRouters(): MambaRouterProject[] {
  return readStore(ROUTERS_KEY, SEED_ROUTERS, hydrateRouter);
}

function writeRouters(routers: MambaRouterProject[]) {
  writeStore(ROUTERS_KEY, routers);
}

function nextRouterCode(existing: MambaRouterProject[]): string {
  const used = new Set(existing.map((item) => item.code));
  let n = 18400 + existing.length;
  let code = `RT-${n}`;
  while (used.has(code)) {
    n += 1;
    code = `RT-${n}`;
  }
  return code;
}

export type RouterMutationError = { ok: false; message: string };
export type RouterMutationOk<T> = { ok: true; item: T; toast: string };
export type RouterMutationResult<T> = RouterMutationError | RouterMutationOk<T>;

function fail(message: string): RouterMutationError {
  return { ok: false, message };
}

export function listMambaPanels(): MambaPanel[] {
  return readPanels().sort((a, b) => a.name.localeCompare(b.name));
}

export function listActiveMambaPanels(): MambaPanel[] {
  return listMambaPanels().filter((panel) => panel.status === 'active' && hasCompleteRedirects(panel.redirects));
}

export function getMambaPanel(id: string): MambaPanel | undefined {
  return readPanels().find((panel) => panel.id === id);
}

export function mambaPanelSelectOptions(): { value: string; label: string }[] {
  return listActiveMambaPanels().map((panel) => ({ value: panel.id, label: panel.name }));
}

export function addMambaPanel(payload: {
  name: string;
  notes?: string;
  redirects: MambaRedirectLinks;
}): RouterMutationResult<MambaPanel> {
  const name = payload.name.trim();
  if (!name) return fail('Panel name is required.');
  const redirects = normalizeRedirects(payload.redirects);
  if (!hasCompleteRedirects(redirects)) {
    return fail('Enter a valid http(s) URL for Complete, Terminate, OverQuota, and Quality terminate.');
  }
  const panels = readPanels();
  if (panels.some((panel) => panel.name.toLowerCase() === name.toLowerCase())) {
    return fail('A panel with this name already exists.');
  }
  const at = nowIso();
  const panel: MambaPanel = {
    id: `panel-${Date.now()}`,
    name,
    notes: payload.notes?.trim() || undefined,
    status: 'active',
    redirects,
    createdAt: at,
    updatedAt: at,
  };
  writePanels([panel, ...panels]);
  return { ok: true, item: panel, toast: `${panel.name} added as a panel.` };
}

export function updateMambaPanel(
  id: string,
  payload: { name: string; notes?: string; redirects: MambaRedirectLinks; status?: MambaPanelStatus },
): RouterMutationResult<MambaPanel> {
  const panels = readPanels();
  const index = panels.findIndex((panel) => panel.id === id);
  if (index < 0) return fail('Panel not found.');
  const name = payload.name.trim();
  if (!name) return fail('Panel name is required.');
  const redirects = normalizeRedirects(payload.redirects);
  if (!hasCompleteRedirects(redirects)) {
    return fail('Enter a valid http(s) URL for Complete, Terminate, OverQuota, and Quality terminate.');
  }
  if (panels.some((panel) => panel.id !== id && panel.name.toLowerCase() === name.toLowerCase())) {
    return fail('A panel with this name already exists.');
  }
  const next: MambaPanel = {
    ...panels[index],
    name,
    notes: payload.notes?.trim() || undefined,
    redirects,
    status: payload.status ?? panels[index].status,
    updatedAt: nowIso(),
  };
  panels[index] = next;
  writePanels(panels);
  return { ok: true, item: next, toast: `${next.name} updated.` };
}

export function setMambaPanelStatus(id: string, status: MambaPanelStatus): RouterMutationResult<MambaPanel> {
  const panels = readPanels();
  const index = panels.findIndex((panel) => panel.id === id);
  if (index < 0) return fail('Panel not found.');
  if (status === 'inactive') {
    const linked = readRouters().filter((router) => router.panelId === id && router.status === 'active');
    if (linked.length) {
      return fail('Set linked routers to draft before making this panel inactive.');
    }
  }
  const next: MambaPanel = { ...panels[index], status, updatedAt: nowIso() };
  panels[index] = next;
  writePanels(panels);
  return {
    ok: true,
    item: next,
    toast: status === 'inactive' ? `${next.name} is inactive.` : `${next.name} is active.`,
  };
}

export function removeMambaPanel(id: string): RouterMutationResult<MambaPanel> {
  const panels = readPanels();
  const panel = panels.find((item) => item.id === id);
  if (!panel) return fail('Panel not found.');
  const linked = readRouters().filter((router) => router.panelId === id);
  if (linked.length) {
    return fail(
      `${panel.name} is used by ${linked.length === 1 ? 'a router' : `${linked.length} routers`}. Remove or reassign those routers first.`,
    );
  }
  writePanels(panels.filter((item) => item.id !== id));
  return { ok: true, item: panel, toast: `${panel.name} removed.` };
}

export function listMambaRouters(): MambaRouterProject[] {
  return readRouters().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function listActiveMambaRouters(): MambaRouterProject[] {
  return listMambaRouters().filter((router) => router.status === 'active');
}

export function getMambaRouter(id?: string | null): MambaRouterProject | undefined {
  if (!id) return undefined;
  return readRouters().find((router) => router.id === id);
}

export function mambaRouterSelectOptions(currentTicketId?: string): { value: string; label: string }[] {
  return listActiveMambaRouters()
    .filter((router) => !router.ticketId || router.ticketId === currentTicketId)
    .map((router) => {
      const panel = getMambaPanel(router.panelId);
      return {
        value: router.id,
        label: panel ? `${router.name} · ${panel.name}` : router.name,
      };
    });
}

export function createMambaRouter(payload: {
  name: string;
  panelId: string;
  notes?: string;
}): RouterMutationResult<MambaRouterProject> {
  const name = payload.name.trim();
  if (!name) return fail('Router name is required.');
  const panel = getMambaPanel(payload.panelId);
  if (!panel) return fail('Select a panel.');
  if (panel.status !== 'active' || !hasCompleteRedirects(panel.redirects)) {
    return fail('Select an active panel with all four redirects.');
  }
  const routers = readRouters();
  const at = nowIso();
  const code = nextRouterCode(routers);
  const router: MambaRouterProject = {
    id: `rt-${Date.now()}`,
    code,
    name,
    panelId: panel.id,
    notes: payload.notes?.trim() || undefined,
    status: 'active',
    maskedRedirects: buildMaskedRouterRedirects(code),
    createdAt: at,
    updatedAt: at,
  };
  writeRouters([router, ...routers]);
  return {
    ok: true,
    item: router,
    toast: `${router.name} created. Masked QuestionPro redirects are ready to share.`,
  };
}

export function attachRouterToTicket(
  routerId: string,
  ticket: { id: string; ticketId: string; projectName: string },
): RouterMutationResult<MambaRouterProject> {
  const routers = readRouters();
  const index = routers.findIndex((router) => router.id === routerId);
  if (index < 0) return fail('Router not found.');
  const router = routers[index];
  if (router.status !== 'active') return fail('Select an active router.');
  if (router.ticketId && router.ticketId !== ticket.id) {
    return fail(`${router.name} is already linked to ${router.ticketCode ?? 'another ticket'}.`);
  }
  const next = routers.map((item) => {
    if (item.ticketId === ticket.id && item.id !== routerId) {
      return {
        ...item,
        ticketId: undefined,
        ticketCode: undefined,
        ticketName: undefined,
        updatedAt: nowIso(),
      };
    }
    if (item.id !== routerId) return item;
    return {
      ...item,
      ticketId: ticket.id,
      ticketCode: ticket.ticketId,
      ticketName: ticket.projectName,
      updatedAt: nowIso(),
    };
  });
  writeRouters(next);
  const attached = next.find((item) => item.id === routerId);
  if (!attached) return fail('Router not found.');
  return { ok: true, item: attached, toast: `${attached.name} linked to ${ticket.ticketId}.` };
}

export function requireActiveRouter(routerId?: string | null): RouterMutationResult<MambaRouterProject> {
  const router = getMambaRouter(routerId);
  if (!router) return fail('Select a router.');
  if (router.status !== 'active') return fail('Select an active router.');
  const panel = getMambaPanel(router.panelId);
  if (!panel || panel.status !== 'active') {
    return fail('This router’s panel is inactive. Choose another router.');
  }
  return { ok: true, item: router, toast: router.name };
}

export function formatMambaPanelName(panelId?: string): string {
  return getMambaPanel(panelId ?? '')?.name ?? '';
}

export { emptyRedirects as emptyRouterRedirects };
