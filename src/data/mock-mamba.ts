import {
  buildAudienceProjectDetail,
  getAudienceProject,
  saveAudienceProject,
  type SingleCountryProjectDetail,
} from '@/data/audience-project-store';
import { MOCK_COUNTRIES, type CountryOption } from '@/data/mock-project-create';
import { MULTI_COUNTRY_CATALOG } from '@/data/mock-multi-country';
import {
  attachRouterToTicket,
  requireActiveRouter,
  type MambaLivePath,
} from '@/data/mock-mamba-router';

export type MambaStatus =
  | 'bid'
  | 'quote_submitted'
  | 'win'
  | 'live'
  | 'closed'
  | 'cancelled';

export type MambaCreationPath = 'admin_bid' | 'pm_direct' | 'api_auto_create';

export type MambaDemoRole = 'admin' | 'pm';

export interface MambaClientAccount {
  orgId: string;
  accountName: string;
  userId: string;
  email: string;
  primaryContact?: string;
  region: string;
  dc: string;
  accountManager: string;
  team: string;
}

export interface MambaActor {
  id: string;
  name: string;
  role: MambaDemoRole;
}

export interface MambaAuditEvent {
  id: string;
  at: string;
  actorName: string;
  action: string;
  detail?: string;
  emailTo?: string;
  comment?: string;
}

export interface MambaContractFile {
  name: string;
  sizeLabel: string;
}

export interface MambaOpsAlert {
  id: string;
  at: string;
  message: string;
}

export interface MambaRedirectLinks {
  complete: string;
  terminate: string;
  overQuota: string;
  qualityTerminate: string;
}

export interface MambaTicket {
  id: string;
  ticketId: string;
  projectName: string;
  status: MambaStatus;
  creationPath: MambaCreationPath;
  account: MambaClientAccount;
  responsesRequired: number;
  responsesCompleted: number;
  surveyLengthMinutes: number;
  fieldTimeDays: number;
  sampleCriteriaComment: string;
  countries?: string[];
  surveyLink?: string;
  buyingCpi?: number;
  quoteComment?: string;
  sellingCpi?: number;
  deliverables?: string;
  contract?: MambaContractFile;
  vendors?: string[];
  assumedIr?: number;
  assumedLoi?: number;
  vendorProjectId?: string;
  projectMapping?: string;
  respondentMapping?: string;
  projectPin?: string;
  livePath?: MambaLivePath;
  routerId?: string;
  redirectLinks?: MambaRedirectLinks;
  finishOptionsPostedAt?: string;
  createdBy: MambaActor;
  claimedBy?: MambaActor;
  createdAt: string;
  launchedAt?: string;
  updatedAt: string;
  audienceProjectId?: string;
  audienceProjectName?: string;
  closedTotalCost?: number;
  closedCreditsDeducted?: number;
  audit: MambaAuditEvent[];
}

export const MAMBA_STATUS_LABEL: Record<MambaStatus, string> = {
  bid: 'Bid',
  quote_submitted: 'Quote submitted',
  win: 'Win',
  live: 'Live',
  closed: 'Closed',
  cancelled: 'Cancelled',
};

export const MAMBA_STATUS_TRANSITIONS: Record<MambaStatus, MambaStatus[]> = {
  bid: ['quote_submitted', 'closed', 'cancelled'],
  quote_submitted: ['win', 'closed', 'cancelled'],
  win: ['live', 'closed', 'cancelled'],
  live: ['closed', 'cancelled'],
  closed: [],
  cancelled: [],
};

export const MAMBA_PATH_LABEL: Record<MambaCreationPath, string> = {
  admin_bid: 'Admin-bid',
  pm_direct: 'PM-Direct',
  api_auto_create: 'API auto-create',
};

export const MAMBA_STATUS_OPTIONS: { value: MambaStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'bid', label: 'Bid' },
  { value: 'quote_submitted', label: 'Quote submitted' },
  { value: 'win', label: 'Win' },
  { value: 'live', label: 'Live' },
  { value: 'closed', label: 'Closed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export type CreateMambaStatus = 'bid' | 'quote_submitted' | 'win' | 'live';

export const CREATE_MAMBA_STATUS_OPTIONS: { value: CreateMambaStatus; label: string }[] = [
  { value: 'bid', label: 'Bid' },
  { value: 'quote_submitted', label: 'Quote submitted' },
  { value: 'win', label: 'Win' },
  { value: 'live', label: 'Live' },
];

export const MAMBA_PATH_OPTIONS: { value: MambaCreationPath | 'all'; label: string }[] = [
  { value: 'all', label: 'All paths' },
  { value: 'admin_bid', label: 'Admin-bid' },
  { value: 'pm_direct', label: 'PM-Direct' },
  { value: 'api_auto_create', label: 'API auto-create' },
];

export const MAMBA_ROLE_OPTIONS: { value: MambaDemoRole; label: string }[] = [
  { value: 'admin', label: 'Admin' },
  { value: 'pm', label: 'Audience PM' },
];

export const MAMBA_VENDORS: { value: string; label: string }[] = [
  { value: 'PureSpectrum', label: 'PureSpectrum' },
  { value: 'Cint', label: 'Cint' },
  { value: 'QuestionPro Panel', label: 'QuestionPro Panel' },
  { value: 'Lucid', label: 'Lucid' },
];

export const MAMBA_COUNTRY_OPTIONS: { value: string; label: string }[] = [
  ...MULTI_COUNTRY_CATALOG.map((country) => ({
    value: country.value,
    label: `${country.flag} ${country.label}`,
  })),
  { value: 'MX', label: '🇲🇽 Mexico' },
];

export function normalizeMambaCountries(input?: string[] | string | null): string[] {
  const list = Array.isArray(input) ? input : input ? [input] : [];
  const allowed = new Set(MAMBA_COUNTRY_OPTIONS.map((item) => item.value));
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of list) {
    const code = item.trim().toUpperCase();
    if (!code || !allowed.has(code) || seen.has(code)) continue;
    seen.add(code);
    result.push(code);
  }
  return result;
}

export function formatMambaCountries(input?: string[] | string | null): string {
  return normalizeMambaCountries(input)
    .map((code) => MAMBA_COUNTRY_OPTIONS.find((item) => item.value === code)?.label ?? code)
    .join(', ');
}

export function defaultMambaCountries(account: MambaClientAccount): string[] {
  if (account.region === 'EMEA') return ['GB'];
  if (account.region === 'APAC') return ['JP'];
  if (account.region === 'LATAM') return ['MX'];
  return ['US'];
}

function countryOptionForCode(code: string): CountryOption {
  const catalog = MULTI_COUNTRY_CATALOG.find((item) => item.value === code);
  if (catalog) {
    return { value: catalog.value, label: catalog.label, flag: catalog.flag };
  }
  if (code === 'MX') return { value: 'MX', label: 'Mexico', flag: '🇲🇽' };
  return MOCK_COUNTRIES.find((item) => item.value === code) ?? MOCK_COUNTRIES[0];
}

export const MAMBA_ADD_VENDOR_VALUE = '__add_new__';
export const MAMBA_REMOVE_VENDOR_VALUE = '__remove__';

export const MAMBA_ADD_VENDOR_OPTION = {
  value: MAMBA_ADD_VENDOR_VALUE,
  label: '+ Add new',
};

export const MAMBA_REMOVE_VENDOR_OPTION = {
  value: MAMBA_REMOVE_VENDOR_VALUE,
  label: '− Remove vendor',
};

export interface MambaVendorRecord {
  name: string;
  redirectLinks: MambaRedirectLinks;
}

const CUSTOM_VENDORS_KEY = 'mamba-custom-vendors-v2';
const LEGACY_CUSTOM_VENDORS_KEY = 'mamba-custom-vendors-v1';

function emptyRedirectLinks(): MambaRedirectLinks {
  return { complete: '', terminate: '', overQuota: '', qualityTerminate: '' };
}

function hasCompleteRedirectLinks(links?: MambaRedirectLinks | null): boolean {
  if (!links) return false;
  return (
    links.complete.trim().length > 0 &&
    links.terminate.trim().length > 0 &&
    links.overQuota.trim().length > 0 &&
    links.qualityTerminate.trim().length > 0
  );
}

function normalizeRedirectLinks(links?: Partial<MambaRedirectLinks> | null): MambaRedirectLinks {
  return {
    complete: links?.complete?.trim() ?? '',
    terminate: links?.terminate?.trim() ?? '',
    overQuota: links?.overQuota?.trim() ?? '',
    qualityTerminate: links?.qualityTerminate?.trim() ?? '',
  };
}

function hydrateVendorRecord(item: unknown): MambaVendorRecord | null {
  if (typeof item === 'string' && item.trim()) {
    return { name: item.trim(), redirectLinks: emptyRedirectLinks() };
  }
  if (!item || typeof item !== 'object') return null;
  const record = item as { name?: unknown; redirectLinks?: Partial<MambaRedirectLinks> };
  if (typeof record.name !== 'string' || !record.name.trim()) return null;
  return { name: record.name.trim(), redirectLinks: normalizeRedirectLinks(record.redirectLinks) };
}

function readCustomVendors(): MambaVendorRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = sessionStorage.getItem(CUSTOM_VENDORS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map(hydrateVendorRecord)
        .filter((item): item is MambaVendorRecord => Boolean(item));
    }
    const legacy = sessionStorage.getItem(LEGACY_CUSTOM_VENDORS_KEY);
    if (!legacy) return [];
    const parsed = JSON.parse(legacy) as unknown;
    if (!Array.isArray(parsed)) return [];
    const migrated = parsed
      .map(hydrateVendorRecord)
      .filter((item): item is MambaVendorRecord => Boolean(item));
    writeCustomVendors(migrated);
    return migrated;
  } catch {
    return [];
  }
}

function writeCustomVendors(vendors: MambaVendorRecord[]) {
  sessionStorage.setItem(CUSTOM_VENDORS_KEY, JSON.stringify(vendors));
}

export function listMambaVendors(): { value: string; label: string }[] {
  const seen = new Set(MAMBA_VENDORS.map((item) => item.value.toLowerCase()));
  const extras = readCustomVendors()
    .filter((vendor) => {
      const key = vendor.name.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((vendor) => ({ value: vendor.name, label: vendor.name }));
  return [...MAMBA_VENDORS, ...extras];
}

export function mambaVendorSelectOptions(options?: {
  allowRemove?: boolean;
}): { value: string; label: string }[] {
  const extras = options?.allowRemove ? [MAMBA_REMOVE_VENDOR_OPTION] : [];
  return [MAMBA_ADD_VENDOR_OPTION, ...extras, ...listMambaVendors()];
}

export function getMambaVendorRecord(name: string): MambaVendorRecord | undefined {
  const key = name.trim().toLowerCase();
  if (!key) return undefined;
  return readCustomVendors().find((vendor) => vendor.name.toLowerCase() === key);
}

export function vendorRedirectGroups(
  vendors?: string[] | string | null,
): { vendor: string; links: MambaRedirectLinks }[] {
  return normalizeMambaVendors(vendors).flatMap((name) => {
    const record = getMambaVendorRecord(name);
    if (!record || !hasCompleteRedirectLinks(record.redirectLinks)) return [];
    return [{ vendor: record.name, links: record.redirectLinks }];
  });
}

export function addMambaVendor(
  name: string,
  redirectLinks: MambaRedirectLinks,
): { ok: true; vendor: string; created: boolean } | { ok: false; message: string } {
  const trimmed = name.trim();
  if (!trimmed) return { ok: false, message: 'Vendor name is required.' };
  const links = normalizeRedirectLinks(redirectLinks);
  if (!hasCompleteRedirectLinks(links)) {
    return { ok: false, message: 'Complete, Terminate, OverQuota, and Quality terminate links are required.' };
  }
  const existingBuiltIn = MAMBA_VENDORS.find((item) => item.value.toLowerCase() === trimmed.toLowerCase());
  if (existingBuiltIn) {
    return { ok: true, vendor: existingBuiltIn.value, created: false };
  }
  const current = readCustomVendors();
  const existing = current.find((item) => item.name.toLowerCase() === trimmed.toLowerCase());
  if (existing) {
    return { ok: true, vendor: existing.name, created: false };
  }
  writeCustomVendors([...current, { name: trimmed, redirectLinks: links }]);
  return { ok: true, vendor: trimmed, created: true };
}

export function listCustomMambaVendors(): MambaVendorRecord[] {
  return readCustomVendors();
}

export function removeMambaVendor(
  name: string,
): { ok: true; vendor: string } | { ok: false; message: string } {
  const trimmed = name.trim();
  if (!trimmed) return { ok: false, message: 'Vendor name is required.' };
  if (MAMBA_VENDORS.some((item) => item.value.toLowerCase() === trimmed.toLowerCase())) {
    return { ok: false, message: 'Built-in vendors cannot be removed.' };
  }
  const current = readCustomVendors();
  const existing = current.find((item) => item.name.toLowerCase() === trimmed.toLowerCase());
  if (!existing) return { ok: false, message: 'Vendor not found.' };
  writeCustomVendors(current.filter((item) => item.name.toLowerCase() !== trimmed.toLowerCase()));
  return { ok: true, vendor: existing.name };
}

export function normalizeMambaVendors(input?: string[] | string | null): string[] {
  const list = Array.isArray(input) ? input : input ? [input] : [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of list) {
    const name = item.trim();
    if (!name || name === MAMBA_ADD_VENDOR_VALUE || name === MAMBA_REMOVE_VENDOR_VALUE) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(name);
  }
  return result;
}

export function formatMambaVendors(input?: string[] | string | null): string {
  return normalizeMambaVendors(input).join(', ');
}

export const MAMBA_CUSTOM_VARIABLES: { value: string; label: string }[] = Array.from(
  { length: 50 },
  (_, index) => {
    const value = `custom${index + 1}`;
    return { value, label: value };
  },
);

export const MAMBA_REDIRECT_BASE = 'https://audience-api.questionpro.com/webhook/ps-redirect';

export const MAMBA_REDIRECT_STATUSES = {
  complete: '21',
  terminate: '17',
  overQuota: '18',
  qualityTerminate: '20',
} as const;

export const MAMBA_REDIRECT_LINK_LABELS: { key: keyof MambaRedirectLinks; label: string }[] = [
  { key: 'complete', label: 'Complete' },
  { key: 'terminate', label: 'Terminate' },
  { key: 'overQuota', label: 'OverQuota' },
  { key: 'qualityTerminate', label: 'Quality terminate' },
];

export function buildMambaRedirectLinks(): MambaRedirectLinks {
  const extRef = '${ext_ref}';
  return {
    complete: `${MAMBA_REDIRECT_BASE}?st=${MAMBA_REDIRECT_STATUSES.complete}&transaction_id=${extRef}`,
    terminate: `${MAMBA_REDIRECT_BASE}?st=${MAMBA_REDIRECT_STATUSES.terminate}&transaction_id=${extRef}`,
    overQuota: `${MAMBA_REDIRECT_BASE}?st=${MAMBA_REDIRECT_STATUSES.overQuota}&transaction_id=${extRef}`,
    qualityTerminate: `${MAMBA_REDIRECT_BASE}?st=${MAMBA_REDIRECT_STATUSES.qualityTerminate}&transaction_id=${extRef}`,
  };
}

export function formatMambaProjectId(value: string): string {
  const digits = value.replace(/\D/g, '').slice(-4);
  return digits.padStart(4, '0');
}

/** Live survey URL: `{survey}?{projectMapping}={projectId}&{respondentMapping}` with no QuestionPro variable. */
export function buildMambaLiveSurveyUrl(
  surveyLink: string,
  projectMapping?: string,
  respondentMapping?: string,
  projectPin?: string,
): string {
  const base = surveyLink.trim();
  const mapping = projectMapping?.trim() ?? '';
  const respondent = respondentMapping?.trim() ?? '';
  const pin = projectPin ? formatMambaProjectId(projectPin) : '';
  if (!base) return '';
  if (!mapping || !respondent || pin.length !== 4) return base;

  const hashIndex = base.indexOf('#');
  const beforeHash = hashIndex >= 0 ? base.slice(0, hashIndex) : base;
  const hash = hashIndex >= 0 ? base.slice(hashIndex) : '';
  const joiner = beforeHash.includes('?') ? '&' : '?';
  return `${beforeHash}${joiner}${mapping}=${pin}&${respondent}${hash}`;
}

export function mambaProjectPinForTicket(ticketId: string): string {
  let hash = 2166136261;
  for (let index = 0; index < ticketId.length; index += 1) {
    hash ^= ticketId.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return formatMambaProjectId(String(1000 + (hash % 9000)));
}

export function generateMambaProjectPin(): string {
  return formatMambaProjectId(String(1000 + Math.floor(Math.random() * 9000)));
}

export const ADMIN_ACTOR: MambaActor = {
  id: 'admin-sarah',
  name: 'Sarah Chen',
  role: 'admin',
};

export const PM_ACTORS: MambaActor[] = [
  { id: 'pm-maya', name: 'Maya Patel', role: 'pm' },
  { id: 'pm-james', name: 'James Okonkwo', role: 'pm' },
  { id: 'pm-priya', name: 'Priya Nair', role: 'pm' },
];

export const DEMO_PM_ACTOR = PM_ACTORS[0];

export interface MambaProjectManager {
  id: string;
  name: string;
  email: string;
  addedAt: string;
}

const PM_ROLES_KEY = 'mamba-pm-roles-v1';

const SEED_PROJECT_MANAGERS: MambaProjectManager[] = [
  {
    id: 'pm-maya',
    name: 'Maya Patel',
    email: 'maya.patel@questionpro.com',
    addedAt: '2025-03-12T10:00:00.000Z',
  },
  {
    id: 'pm-james',
    name: 'James Okonkwo',
    email: 'james.okonkwo@questionpro.com',
    addedAt: '2025-04-02T09:30:00.000Z',
  },
  {
    id: 'pm-priya',
    name: 'Priya Nair',
    email: 'priya.nair@questionpro.com',
    addedAt: '2025-05-18T14:15:00.000Z',
  },
  {
    id: 'pm-daniel',
    name: 'Daniel Ruiz',
    email: 'daniel.ruiz@questionpro.com',
    addedAt: '2025-07-09T11:00:00.000Z',
  },
  {
    id: 'pm-elena',
    name: 'Elena Voss',
    email: 'elena.voss@questionpro.com',
    addedAt: '2025-08-21T08:45:00.000Z',
  },
  {
    id: 'pm-noah',
    name: 'Noah Bergstrom',
    email: 'noah.bergstrom@questionpro.com',
    addedAt: '2025-09-14T16:20:00.000Z',
  },
  {
    id: 'pm-aisha',
    name: 'Aisha Rahman',
    email: 'aisha.rahman@questionpro.com',
    addedAt: '2025-10-03T12:10:00.000Z',
  },
  {
    id: 'pm-luca',
    name: 'Luca Moretti',
    email: 'luca.moretti@questionpro.com',
    addedAt: '2025-11-11T09:05:00.000Z',
  },
  {
    id: 'pm-catherine',
    name: 'Catherine Montgomery-Whitfield',
    email: 'catherine.montgomery-whitfield@questionpro.com',
    addedAt: '2026-01-08T13:40:00.000Z',
  },
];

function readProjectManagers(): MambaProjectManager[] {
  if (typeof window === 'undefined') return clone(SEED_PROJECT_MANAGERS);
  const raw = sessionStorage.getItem(PM_ROLES_KEY);
  if (!raw) {
    const seed = clone(SEED_PROJECT_MANAGERS);
    sessionStorage.setItem(PM_ROLES_KEY, JSON.stringify(seed));
    return seed;
  }
  try {
    const parsed = JSON.parse(raw) as MambaProjectManager[];
    return Array.isArray(parsed) ? parsed : clone(SEED_PROJECT_MANAGERS);
  } catch {
    return clone(SEED_PROJECT_MANAGERS);
  }
}

function writeProjectManagers(managers: MambaProjectManager[]): void {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(PM_ROLES_KEY, JSON.stringify(managers));
}

export function listMambaProjectManagers(): MambaProjectManager[] {
  return readProjectManagers().sort((a, b) => a.name.localeCompare(b.name));
}

export function addMambaProjectManager(
  name: string,
  email: string,
): { ok: true; manager: MambaProjectManager } | { ok: false; message: string } {
  const trimmedName = name.trim();
  const trimmedEmail = email.trim().toLowerCase();
  if (!trimmedName) return { ok: false, message: 'Name is required.' };
  if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return { ok: false, message: 'Enter a valid email address.' };
  }
  const current = readProjectManagers();
  if (current.some((item) => item.email.toLowerCase() === trimmedEmail)) {
    return { ok: false, message: 'That email already has the Project manager role.' };
  }
  if (current.some((item) => item.name.toLowerCase() === trimmedName.toLowerCase())) {
    return { ok: false, message: 'That name already has the Project manager role.' };
  }
  const manager: MambaProjectManager = {
    id: `pm-${Date.now()}`,
    name: trimmedName,
    email: trimmedEmail,
    addedAt: new Date().toISOString(),
  };
  writeProjectManagers([...current, manager]);
  return { ok: true, manager };
}

export function removeMambaProjectManager(
  id: string,
): { ok: true; manager: MambaProjectManager } | { ok: false; message: string } {
  const current = readProjectManagers();
  const manager = current.find((item) => item.id === id);
  if (!manager) return { ok: false, message: 'That project manager was not found.' };
  writeProjectManagers(current.filter((item) => item.id !== id));
  return { ok: true, manager };
}

export const AUDIENCE_PLATFORM_ACTOR: MambaActor = {
  id: 'audience-platform',
  name: 'Audience',
  role: 'admin',
};

/** Display name for the person who created the ticket. API auto-creates show Audience. */
export function mambaOwnerName(ticket: MambaTicket): string {
  if (ticket.creationPath === 'api_auto_create') return AUDIENCE_PLATFORM_ACTOR.name;
  return ticket.createdBy.name;
}

export const MAMBA_CLIENT_ACCOUNTS: MambaClientAccount[] = [
  {
    orgId: '103284',
    accountName: 'Northstar Insights',
    userId: 'user-sarah',
    email: 'sarah.chen@northstar.com',
    primaryContact: 'Sarah Chen',
    region: 'North America',
    dc: 'Austin',
    accountManager: 'Raj Purohit',
    team: 'Enterprise',
  },
  {
    orgId: '204891',
    accountName: 'Apex Retail — Consumer Insights',
    userId: 'user-lena',
    email: 'lena.brooks@apexretail.com',
    primaryContact: 'Lena Brooks',
    region: 'North America',
    dc: 'Austin',
    accountManager: 'Raj Purohit',
    team: 'Retail',
  },
  {
    orgId: '318002',
    accountName: 'Helios Mobility',
    userId: 'user-omar',
    email: 'omar.hassan@heliosmobility.io',
    primaryContact: 'Omar Hassan',
    region: 'EMEA',
    dc: 'London',
    accountManager: 'Priya Shah',
    team: 'Automotive',
  },
  {
    orgId: '441190',
    accountName: 'Harbor Bank CX',
    userId: 'user-nina',
    email: 'nina.walsh@harborbank.com',
    primaryContact: 'Nina Walsh',
    region: 'North America',
    dc: 'Austin',
    accountManager: 'James Cole',
    team: 'Financial services',
  },
  {
    orgId: '552773',
    accountName: 'Lumen Health Systems',
    userId: 'user-diego',
    email: 'diego.martinez@lumenhealth.org',
    primaryContact: 'Diego Martinez',
    region: 'LATAM',
    dc: 'Mexico City',
    accountManager: 'Priya Shah',
    team: 'Healthcare',
  },
  {
    orgId: '667401',
    accountName: 'Brightline Media Group for Multi-Market Brand Tracking And Shopper Insights With An Unusually Long Account Title',
    userId: 'user-aisha',
    email: 'aisha.rahman@brightlinemedia.example',
    primaryContact: 'Aisha Rahman',
    region: 'APAC',
    dc: 'Pune',
    accountManager: 'Mei Lin',
    team: 'Media',
  },
  {
    orgId: '778920',
    accountName: 'Orion SaaS',
    userId: 'user-tom',
    email: 'tom.ellis@orionsaas.com',
    region: 'EMEA',
    dc: 'London',
    accountManager: 'James Cole',
    team: 'B2B',
  },
  {
    orgId: '889334',
    accountName: 'Cinder Grocery',
    userId: 'user-hana',
    email: 'hana.sato@cindergrocery.jp',
    primaryContact: 'Hana Sato',
    region: 'APAC',
    dc: 'Pune',
    accountManager: 'Mei Lin',
    team: 'Retail',
  },
  {
    orgId: '990118',
    accountName: 'Peak Outdoor Co.',
    userId: 'user-eli',
    email: 'eli.novak@peakoutdoor.com',
    primaryContact: 'Eli Novak',
    region: 'North America',
    dc: 'Austin',
    accountManager: 'Raj Purohit',
    team: 'CPG',
  },
  {
    orgId: '112045',
    accountName: 'Vivid Streaming',
    userId: 'user-cara',
    email: 'cara.nguyen@vividstream.com',
    primaryContact: 'Cara Nguyen',
    region: 'North America',
    dc: 'Austin',
    accountManager: 'James Cole',
    team: 'Media',
  },
];

const TICKETS_KEY = 'mamba-tickets-v14';
const ROLE_KEY = 'mamba-demo-role';
const ALERTS_KEY = 'mamba-ops-alerts';
const AUDIENCE_INBOX = 'audience-pm@questionpro.com';

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function nowIso(): string {
  return new Date().toISOString();
}

function eventId(): string {
  return `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function ticketSlug(): string {
  return `mb-${Date.now()}`;
}

function mambaCodePrefix(region: string): 'QP' | 'EU' {
  return region === 'EMEA' ? 'EU' : 'QP';
}

function nextTicketCode(existing: MambaTicket[], region: string): string {
  const nums = existing.map((ticket) => {
    const match = ticket.ticketId.match(/^[A-Z]{2}-M(\d+)$/);
    return match ? Number(match[1]) : 54000;
  });
  const next = Math.max(54253, ...nums) + 1;
  return `${mambaCodePrefix(region)}-M${next}`;
}

function audit(
  actorName: string,
  action: string,
  detail?: string,
  emailTo?: string,
  comment?: string,
): MambaAuditEvent {
  return {
    id: eventId(),
    at: nowIso(),
    actorName,
    action,
    detail,
    emailTo,
    comment: comment?.trim() || undefined,
  };
}

const SEED_TICKETS: MambaTicket[] = [
  {
    id: 'mb-001',
    ticketId: 'QP-M54254',
    projectName: 'Q1 Grocery Mission Study',
    status: 'bid',
    creationPath: 'admin_bid',
    account: MAMBA_CLIENT_ACCOUNTS[7],
    responsesRequired: 800,
    responsesCompleted: 0,
    surveyLengthMinutes: 12,
    fieldTimeDays: 10,
    sampleCriteriaComment: 'Primary shoppers 25–54, weekly grocery buyers, exclude employees.',
    createdBy: ADMIN_ACTOR,
    createdAt: '2026-12-05T14:10:00.000Z',
    updatedAt: '2026-12-05T14:10:00.000Z',
    audit: [
      {
        id: 'evt-001a',
        at: '2026-12-05T14:10:00.000Z',
        actorName: ADMIN_ACTOR.name,
        action: 'Created ticket',
        detail: 'Created in bid. Waiting in the shared queue.',
        emailTo: AUDIENCE_INBOX,
        comment: 'Primary shoppers 25–54, weekly grocery buyers, exclude employees.',
      },
    ],
  },
  {
    id: 'mb-002',
    ticketId: 'EU-M54812',
    projectName: 'EV Purchase Intent — California Households',
    status: 'bid',
    creationPath: 'admin_bid',
    account: MAMBA_CLIENT_ACCOUNTS[2],
    responsesRequired: 1200,
    responsesCompleted: 0,
    surveyLengthMinutes: 15,
    fieldTimeDays: 14,
    sampleCriteriaComment: 'Licensed drivers intending to buy a vehicle in the next 12 months.',
    surveyLink: 'https://surveys.questionpro.com/t/ev-ca-2026',
    createdBy: ADMIN_ACTOR,
    claimedBy: DEMO_PM_ACTOR,
    createdAt: '2026-12-04T09:40:00.000Z',
    updatedAt: '2026-12-06T11:15:00.000Z',
    audit: [
      {
        id: 'evt-002a',
        at: '2026-12-04T09:40:00.000Z',
        actorName: ADMIN_ACTOR.name,
        action: 'Created ticket',
        emailTo: AUDIENCE_INBOX,
        comment: 'Licensed drivers intending to buy a vehicle in the next 12 months.',
      },
      {
        id: 'evt-002b',
        at: '2026-12-06T11:15:00.000Z',
        actorName: DEMO_PM_ACTOR.name,
        action: 'Claimed ticket',
        detail: 'Claimed from the shared queue.',
      },
    ],
  },
  {
    id: 'mb-003',
    ticketId: 'QP-M54255',
    projectName: 'Harbor Bank NPS Pulse',
    status: 'quote_submitted',
    creationPath: 'admin_bid',
    account: MAMBA_CLIENT_ACCOUNTS[3],
    responsesRequired: 500,
    responsesCompleted: 0,
    surveyLengthMinutes: 8,
    fieldTimeDays: 7,
    sampleCriteriaComment: 'Checking-account holders, 18+.',
    buyingCpi: 2.4,
    quoteComment: 'Feasible in 7 days at $2.40 buying CPI with PureSpectrum backup.',
    createdBy: ADMIN_ACTOR,
    claimedBy: DEMO_PM_ACTOR,
    createdAt: '2026-12-01T16:00:00.000Z',
    updatedAt: '2026-12-03T10:05:00.000Z',
    audit: [
      {
        id: 'evt-003a',
        at: '2026-12-01T16:00:00.000Z',
        actorName: ADMIN_ACTOR.name,
        action: 'Created ticket',
        emailTo: AUDIENCE_INBOX,
        comment: 'Checking-account holders, 18+.',
      },
      {
        id: 'evt-003b',
        at: '2026-12-02T09:20:00.000Z',
        actorName: DEMO_PM_ACTOR.name,
        action: 'Claimed ticket',
      },
      {
        id: 'evt-003c',
        at: '2026-12-03T10:05:00.000Z',
        actorName: DEMO_PM_ACTOR.name,
        action: 'Submitted quote',
        detail: 'Buying CPI $2.40',
        emailTo: 'sarah.chen@northstar.com',
        comment: 'Feasible in 7 days at $2.40 buying CPI with PureSpectrum backup.',
      },
    ],
  },
  {
    id: 'mb-004',
    ticketId: 'QP-M54256',
    projectName: 'Lumen Benefits Decision Makers',
    status: 'win',
    creationPath: 'admin_bid',
    account: MAMBA_CLIENT_ACCOUNTS[4],
    responsesRequired: 400,
    responsesCompleted: 0,
    surveyLengthMinutes: 18,
    fieldTimeDays: 12,
    sampleCriteriaComment: 'HR decision makers at hospitals with 200+ employees.',
    buyingCpi: 18.5,
    quoteComment: 'B2B sample, dual-source recommended.',
    sellingCpi: 32.0,
    deliverables: '400 completes, weekly crosstabs, raw SPSS file.',
    contract: { name: 'Lumen-SOW-Q4.pdf', sizeLabel: '184 KB' },
    createdBy: ADMIN_ACTOR,
    claimedBy: DEMO_PM_ACTOR,
    createdAt: '2026-11-20T13:00:00.000Z',
    updatedAt: '2026-11-28T15:40:00.000Z',
    audit: [
      {
        id: 'evt-004a',
        at: '2026-11-20T13:00:00.000Z',
        actorName: ADMIN_ACTOR.name,
        action: 'Created ticket',
        emailTo: AUDIENCE_INBOX,
        comment: 'HR decision makers at hospitals with 200+ employees.',
      },
      {
        id: 'evt-004b',
        at: '2026-11-21T08:10:00.000Z',
        actorName: DEMO_PM_ACTOR.name,
        action: 'Claimed ticket',
      },
      {
        id: 'evt-004c',
        at: '2026-11-24T11:00:00.000Z',
        actorName: DEMO_PM_ACTOR.name,
        action: 'Submitted quote',
        detail: 'Buying CPI $18.50',
        emailTo: 'sarah.chen@northstar.com',
        comment: 'B2B sample, dual-source recommended.',
      },
      {
        id: 'evt-004d',
        at: '2026-11-28T15:40:00.000Z',
        actorName: ADMIN_ACTOR.name,
        action: 'Marked as win',
        detail: 'Selling CPI $32.00',
        comment: '400 completes, weekly crosstabs, raw SPSS file.',
      },
    ],
  },
  {
    id: 'mb-005',
    ticketId: 'QP-M54257',
    projectName: 'Peak Outdoor Brand Tracker Wave 2',
    status: 'live',
    creationPath: 'admin_bid',
    account: MAMBA_CLIENT_ACCOUNTS[8],
    responsesRequired: 1000,
    responsesCompleted: 412,
    surveyLengthMinutes: 10,
    fieldTimeDays: 14,
    sampleCriteriaComment: 'Outdoor enthusiasts who purchased gear in the last 12 months.',
    surveyLink: 'https://surveys.questionpro.com/t/peak-w2',
    buyingCpi: 3.1,
    quoteComment: 'US census-balanced.',
    sellingCpi: 5.25,
    deliverables: '1,000 completes, weekly progress, banner tables.',
    vendors: ['PureSpectrum', 'Cint'],
    assumedIr: 38,
    assumedLoi: 10,
    vendorProjectId: 'PS-88421',
    projectMapping: 'custom3',
    respondentMapping: 'custom4',
    projectPin: '4821',
    redirectLinks: buildMambaRedirectLinks(),
    createdBy: ADMIN_ACTOR,
    claimedBy: DEMO_PM_ACTOR,
    createdAt: '2026-11-02T10:00:00.000Z',
    launchedAt: '2026-11-08T09:00:00.000Z',
    updatedAt: '2026-12-06T18:00:00.000Z',
    audienceProjectId: 'ap-mamba-2405',
    audienceProjectName: 'Peak Outdoor Brand Tracker Wave 2',
    audit: [
      {
        id: 'evt-005a',
        at: '2026-11-02T10:00:00.000Z',
        actorName: ADMIN_ACTOR.name,
        action: 'Created ticket',
        emailTo: AUDIENCE_INBOX,
        comment: 'Outdoor enthusiasts who purchased gear in the last 12 months.',
      },
      {
        id: 'evt-005b',
        at: '2026-11-08T09:00:00.000Z',
        actorName: DEMO_PM_ACTOR.name,
        action: 'Moved to live',
        detail: 'Audience project created under Peak Outdoor Co.',
      },
    ],
  },
  {
    id: 'mb-006',
    ticketId: 'QP-M54258',
    projectName: 'Northstar Employee Experience Pulse',
    status: 'closed',
    creationPath: 'admin_bid',
    account: MAMBA_CLIENT_ACCOUNTS[0],
    responsesRequired: 300,
    responsesCompleted: 300,
    surveyLengthMinutes: 9,
    fieldTimeDays: 8,
    sampleCriteriaComment: 'Full-time employees, all departments.',
    surveyLink: 'https://surveys.questionpro.com/t/northstar-ex',
    buyingCpi: 1.8,
    sellingCpi: 3.4,
    deliverables: '300 completes and a summary deck.',
    vendors: ['QuestionPro Panel'],
    assumedIr: 72,
    assumedLoi: 9,
    vendorProjectId: 'QP-EX-19',
    projectMapping: 'custom1',
    respondentMapping: 'custom2',
    projectPin: '1904',
    redirectLinks: buildMambaRedirectLinks(),
    createdBy: ADMIN_ACTOR,
    claimedBy: PM_ACTORS[2],
    createdAt: '2026-10-01T12:00:00.000Z',
    launchedAt: '2026-10-06T09:00:00.000Z',
    updatedAt: '2026-10-20T16:00:00.000Z',
    audienceProjectId: 'ap-mamba-2406',
    audienceProjectName: 'Northstar Employee Experience Pulse',
    audit: [
      {
        id: 'evt-006a',
        at: '2026-10-20T16:00:00.000Z',
        actorName: PM_ACTORS[2].name,
        action: 'Closed ticket',
        comment: 'Completes delivered. Client signed off on the summary deck.',
      },
    ],
  },
  {
    id: 'mb-007',
    ticketId: 'EU-M54813',
    projectName: 'Orion SaaS Champion Study',
    status: 'cancelled',
    creationPath: 'admin_bid',
    account: MAMBA_CLIENT_ACCOUNTS[6],
    responsesRequired: 200,
    responsesCompleted: 0,
    surveyLengthMinutes: 20,
    fieldTimeDays: 21,
    sampleCriteriaComment: 'IT buyers at companies with 500+ employees.',
    createdBy: ADMIN_ACTOR,
    claimedBy: DEMO_PM_ACTOR,
    createdAt: '2026-11-12T11:00:00.000Z',
    updatedAt: '2026-11-18T09:30:00.000Z',
    audit: [
      {
        id: 'evt-007a',
        at: '2026-11-18T09:30:00.000Z',
        actorName: DEMO_PM_ACTOR.name,
        action: 'Cancelled ticket',
        comment: 'Client paused the brief.',
      },
    ],
  },
  {
    id: 'mb-008',
    ticketId: 'QP-M54259',
    projectName: 'Vivid Streaming Ad Recall',
    status: 'live',
    creationPath: 'pm_direct',
    account: MAMBA_CLIENT_ACCOUNTS[9],
    responsesRequired: 1500,
    responsesCompleted: 980,
    surveyLengthMinutes: 6,
    fieldTimeDays: 5,
    sampleCriteriaComment: 'Weekly streamers 18–44, US.',
    surveyLink: 'https://www.purespectrum.com/survey/vivid-recall',
    buyingCpi: 1.15,
    sellingCpi: 2.05,
    deliverables: '1,500 completes, daily incidence report.',
    vendors: ['PureSpectrum', 'Lucid'],
    assumedIr: 55,
    assumedLoi: 6,
    vendorProjectId: 'PS-99102',
    projectMapping: 'custom12',
    respondentMapping: 'custom13',
    projectPin: '7738',
    redirectLinks: buildMambaRedirectLinks(),
    createdBy: DEMO_PM_ACTOR,
    claimedBy: DEMO_PM_ACTOR,
    createdAt: '2026-12-02T08:20:00.000Z',
    launchedAt: '2026-12-02T08:20:00.000Z',
    updatedAt: '2026-12-07T07:00:00.000Z',
    audienceProjectId: 'ap-mamba-2408',
    audienceProjectName: 'Vivid Streaming Ad Recall',
    audit: [
      {
        id: 'evt-008a',
        at: '2026-12-02T08:20:00.000Z',
        actorName: DEMO_PM_ACTOR.name,
        action: 'Created PM-Direct ticket',
        detail: 'Created directly in live. Audience project auto-created.',
        comment: 'Weekly streamers 18–44, US.',
      },
    ],
  },
  {
    id: 'mb-009',
    ticketId: 'QP-M54260',
    projectName: 'Apex Retail Shelf Test — Midwest',
    status: 'live',
    creationPath: 'api_auto_create',
    account: MAMBA_CLIENT_ACCOUNTS[1],
    responsesRequired: 600,
    responsesCompleted: 240,
    surveyLengthMinutes: 11,
    fieldTimeDays: 9,
    sampleCriteriaComment: 'Auto-created from native Audience launch.',
    surveyLink: 'https://surveys.questionpro.com/t/apex-shelf',
    buyingCpi: 2.9,
    sellingCpi: 4.75,
    deliverables: 'Linked from the Audience launch.',
    vendors: ['QuestionPro Panel'],
    assumedIr: 44,
    assumedLoi: 11,
    vendorProjectId: 'QP-W18890',
    projectMapping: 'custom1',
    respondentMapping: 'custom7',
    projectPin: '6102',
    redirectLinks: buildMambaRedirectLinks(),
    createdBy: AUDIENCE_PLATFORM_ACTOR,
    claimedBy: PM_ACTORS[2],
    createdAt: '2026-12-03T19:05:00.000Z',
    launchedAt: '2026-12-03T19:05:00.000Z',
    updatedAt: '2026-12-07T12:00:00.000Z',
    audienceProjectId: 'ap-001',
    audienceProjectName: 'US Customer Experience Study Q2 2026',
    audit: [
      {
        id: 'evt-009a',
        at: '2026-12-03T19:05:00.000Z',
        actorName: 'Audience platform',
        action: 'API auto-create',
        detail: 'Atomic bid → live. Linked existing Audience project QP-W18873.',
      },
    ],
  },
  {
    id: 'mb-010',
    ticketId: 'QP-M54261',
    projectName: 'Brightline Multi-Market Shopper Insights Tracker For Holiday Promotions Across Grocery, Drug, And Mass With Extra-Long Title For Truncation',
    status: 'closed',
    creationPath: 'pm_direct',
    account: MAMBA_CLIENT_ACCOUNTS[5],
    responsesRequired: 2200,
    responsesCompleted: 2200,
    surveyLengthMinutes: 14,
    fieldTimeDays: 18,
    sampleCriteriaComment: 'Category buyers in US, UK, and AU.',
    countries: ['US', 'GB', 'AU'],
    surveyLink: 'https://www.cint.com/surveys/brightline-holiday',
    buyingCpi: 4.2,
    sellingCpi: 6.8,
    deliverables: 'Country banners and a combined SPSS file.',
    vendors: ['Cint'],
    assumedIr: 29,
    assumedLoi: 14,
    vendorProjectId: 'CINT-44190',
    projectMapping: 'custom8',
    respondentMapping: 'custom9',
    projectPin: '4419',
    redirectLinks: buildMambaRedirectLinks(),
    createdBy: PM_ACTORS[1],
    claimedBy: PM_ACTORS[1],
    createdAt: '2026-09-15T10:00:00.000Z',
    launchedAt: '2026-09-15T10:00:00.000Z',
    updatedAt: '2026-10-12T17:00:00.000Z',
    audienceProjectId: 'ap-mamba-2410',
    audienceProjectName:
      'Brightline Multi-Market Shopper Insights Tracker For Holiday Promotions Across Grocery, Drug, And Mass With Extra-Long Title For Truncation',
    audit: [
      {
        id: 'evt-010a',
        at: '2026-10-12T17:00:00.000Z',
        actorName: PM_ACTORS[1].name,
        action: 'Closed ticket',
        comment: 'Fielding complete. Raw file and banners delivered to Brightline.',
      },
    ],
  },
  {
    id: 'mb-011',
    ticketId: 'EU-M54814',
    projectName: 'Helios Aftersales CSAT',
    status: 'live',
    creationPath: 'api_auto_create',
    account: MAMBA_CLIENT_ACCOUNTS[2],
    responsesRequired: 750,
    responsesCompleted: 190,
    surveyLengthMinutes: 7,
    fieldTimeDays: 10,
    sampleCriteriaComment: 'Recent service-center visitors.',
    surveyLink: 'https://surveys.questionpro.com/t/helios-csat',
    buyingCpi: 2.2,
    sellingCpi: 3.9,
    vendors: ['Cint', 'PureSpectrum'],
    assumedIr: 61,
    assumedLoi: 7,
    vendorProjectId: 'CINT-77811',
    projectMapping: 'custom5',
    respondentMapping: 'custom6',
    projectPin: '7781',
    redirectLinks: buildMambaRedirectLinks(),
    createdBy: AUDIENCE_PLATFORM_ACTOR,
    claimedBy: DEMO_PM_ACTOR,
    createdAt: '2026-11-22T07:45:00.000Z',
    launchedAt: '2026-11-22T07:45:00.000Z',
    updatedAt: '2026-12-06T09:00:00.000Z',
    audienceProjectId: 'ap-mamba-2411',
    audienceProjectName: 'Helios Aftersales CSAT',
    audit: [
      {
        id: 'evt-011a',
        at: '2026-11-22T07:45:00.000Z',
        actorName: 'Audience platform',
        action: 'API auto-create',
        detail: 'Atomic bid → live. Linked existing Audience project.',
      },
    ],
  },
  {
    id: 'mb-012',
    ticketId: 'QP-M54262',
    projectName: 'Harbor Youth Banking Concept',
    status: 'bid',
    creationPath: 'admin_bid',
    account: MAMBA_CLIENT_ACCOUNTS[3],
    responsesRequired: 350,
    responsesCompleted: 0,
    surveyLengthMinutes: 11,
    fieldTimeDays: 9,
    sampleCriteriaComment: 'Parents of teens 13–17 with a debit card.',
    createdBy: ADMIN_ACTOR,
    createdAt: '2026-12-07T08:15:00.000Z',
    updatedAt: '2026-12-07T08:15:00.000Z',
    audit: [
      {
        id: 'evt-012a',
        at: '2026-12-07T08:15:00.000Z',
        actorName: ADMIN_ACTOR.name,
        action: 'Created ticket',
        emailTo: AUDIENCE_INBOX,
        comment: 'Parents of teens 13–17 with a debit card.',
      },
    ],
  },
  {
    id: 'mb-013',
    ticketId: 'QP-M54263',
    projectName: 'Cinder Grocery Festival Shopper',
    status: 'closed',
    creationPath: 'admin_bid',
    account: MAMBA_CLIENT_ACCOUNTS[7],
    responsesRequired: 900,
    responsesCompleted: 900,
    surveyLengthMinutes: 8,
    fieldTimeDays: 12,
    sampleCriteriaComment: 'Weekly grocery buyers in Tokyo and Osaka.',
    buyingCpi: 2.4,
    sellingCpi: 4.1,
    vendors: ['Cint'],
    claimedBy: PM_ACTORS[1],
    createdBy: ADMIN_ACTOR,
    createdAt: '2026-08-12T09:00:00.000Z',
    launchedAt: '2026-08-18T10:00:00.000Z',
    updatedAt: '2026-09-02T16:00:00.000Z',
    closedTotalCost: 2160,
    closedCreditsDeducted: 3690,
    audit: [],
  },
  {
    id: 'mb-014',
    ticketId: 'EU-M54815',
    projectName: 'Orion Renewal Intent Wave 4',
    status: 'closed',
    creationPath: 'pm_direct',
    account: MAMBA_CLIENT_ACCOUNTS[6],
    responsesRequired: 450,
    responsesCompleted: 450,
    surveyLengthMinutes: 13,
    fieldTimeDays: 10,
    sampleCriteriaComment: 'SaaS admins at mid-market firms.',
    buyingCpi: 6.5,
    sellingCpi: 11.2,
    vendors: ['PureSpectrum'],
    claimedBy: PM_ACTORS[2],
    createdBy: PM_ACTORS[2],
    createdAt: '2026-09-04T11:20:00.000Z',
    launchedAt: '2026-09-04T11:20:00.000Z',
    updatedAt: '2026-09-28T15:00:00.000Z',
    closedTotalCost: 2925,
    closedCreditsDeducted: 5040,
    audit: [],
  },
  {
    id: 'mb-015',
    ticketId: 'QP-M54264',
    projectName: 'Harbor Small-Business Credit Pulse',
    status: 'live',
    creationPath: 'admin_bid',
    account: MAMBA_CLIENT_ACCOUNTS[3],
    responsesRequired: 500,
    responsesCompleted: 268,
    surveyLengthMinutes: 10,
    fieldTimeDays: 14,
    sampleCriteriaComment: 'US small-business owners with a commercial account.',
    buyingCpi: 5.1,
    sellingCpi: 8.4,
    vendors: ['Lucid', 'PureSpectrum'],
    claimedBy: DEMO_PM_ACTOR,
    createdBy: ADMIN_ACTOR,
    createdAt: '2026-10-08T13:00:00.000Z',
    launchedAt: '2026-10-14T09:30:00.000Z',
    updatedAt: '2026-12-01T12:00:00.000Z',
    audit: [],
  },
  {
    id: 'mb-016',
    ticketId: 'QP-M54265',
    projectName: 'Lumen Inpatient Journey',
    status: 'closed',
    creationPath: 'pm_direct',
    account: MAMBA_CLIENT_ACCOUNTS[4],
    responsesRequired: 320,
    responsesCompleted: 320,
    surveyLengthMinutes: 16,
    fieldTimeDays: 20,
    sampleCriteriaComment: 'Discharged patients 18+ in Mexico.',
    buyingCpi: 3.8,
    sellingCpi: 6.9,
    vendors: ['QuestionPro Panel'],
    claimedBy: PM_ACTORS[1],
    createdBy: PM_ACTORS[1],
    createdAt: '2026-10-20T08:00:00.000Z',
    launchedAt: '2026-10-20T08:00:00.000Z',
    updatedAt: '2026-11-15T17:20:00.000Z',
    closedTotalCost: 1216,
    closedCreditsDeducted: 2208,
    audit: [],
  },
  {
    id: 'mb-017',
    ticketId: 'EU-M54816',
    projectName: 'Helios Dealer Staff Pulse',
    status: 'live',
    creationPath: 'api_auto_create',
    account: MAMBA_CLIENT_ACCOUNTS[2],
    responsesRequired: 400,
    responsesCompleted: 155,
    surveyLengthMinutes: 7,
    fieldTimeDays: 9,
    sampleCriteriaComment: 'Auto-created from native Audience launch.',
    buyingCpi: 2.6,
    sellingCpi: 4.4,
    vendors: ['Cint', 'PureSpectrum'],
    claimedBy: PM_ACTORS[2],
    createdBy: AUDIENCE_PLATFORM_ACTOR,
    createdAt: '2026-11-06T07:10:00.000Z',
    launchedAt: '2026-11-06T07:10:00.000Z',
    updatedAt: '2026-12-08T09:00:00.000Z',
    audit: [],
  },
  {
    id: 'mb-018',
    ticketId: 'QP-M54266',
    projectName: 'Peak Outdoor Winter Layer Test',
    status: 'closed',
    creationPath: 'admin_bid',
    account: MAMBA_CLIENT_ACCOUNTS[8],
    responsesRequired: 700,
    responsesCompleted: 700,
    surveyLengthMinutes: 9,
    fieldTimeDays: 11,
    sampleCriteriaComment: 'Outdoor enthusiasts who camped in the last 24 months.',
    buyingCpi: 3.0,
    sellingCpi: 5.1,
    vendors: ['Dynata'],
    claimedBy: DEMO_PM_ACTOR,
    createdBy: ADMIN_ACTOR,
    createdAt: '2026-11-10T10:40:00.000Z',
    launchedAt: '2026-11-16T12:00:00.000Z',
    updatedAt: '2026-12-04T18:00:00.000Z',
    closedTotalCost: 2100,
    closedCreditsDeducted: 3570,
    audit: [],
  },
];

const SEED_ALERTS: MambaOpsAlert[] = [
  {
    id: 'alert-001',
    at: '2026-12-04T21:12:00.000Z',
    message:
      'Path 3 auto-create failed for Healthcare Pulse Wave 7. Ops alert sent. Audience project launch was not blocked.',
  },
];

function hydrateTicket(ticket: MambaTicket & { vendor?: string }): MambaTicket {
  const vendors = normalizeMambaVendors(ticket.vendors?.length ? ticket.vendors : ticket.vendor);
  const { vendor: _legacyVendor, ...rest } = ticket;
  const countries = normalizeMambaCountries(rest.countries);
  return {
    ...rest,
    account: { ...rest.account, dc: mambaAccountDc(rest.account) },
    vendors: vendors.length ? vendors : undefined,
    countries: countries.length ? countries : defaultMambaCountries(rest.account),
  };
}

function readTickets(): MambaTicket[] {
  if (typeof window === 'undefined') return clone(SEED_TICKETS).map(hydrateTicket);
  const raw = sessionStorage.getItem(TICKETS_KEY);
  if (!raw) {
    const seed = clone(SEED_TICKETS).map(hydrateTicket);
    sessionStorage.setItem(TICKETS_KEY, JSON.stringify(seed));
    return seed;
  }
  try {
    const parsed = JSON.parse(raw) as (MambaTicket & { vendor?: string })[];
    return parsed.map(hydrateTicket);
  } catch {
    return clone(SEED_TICKETS).map(hydrateTicket);
  }
}

function writeTickets(tickets: MambaTicket[]): void {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
}

function readAlerts(): MambaOpsAlert[] {
  if (typeof window === 'undefined') return clone(SEED_ALERTS);
  const raw = sessionStorage.getItem(ALERTS_KEY);
  if (!raw) {
    const seed = clone(SEED_ALERTS);
    sessionStorage.setItem(ALERTS_KEY, JSON.stringify(seed));
    return seed;
  }
  try {
    return JSON.parse(raw) as MambaOpsAlert[];
  } catch {
    return clone(SEED_ALERTS);
  }
}

function writeAlerts(alerts: MambaOpsAlert[]): void {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
}

export function getMambaDemoRole(): MambaDemoRole {
  if (typeof window === 'undefined') return 'admin';
  const stored = sessionStorage.getItem(ROLE_KEY);
  return stored === 'pm' ? 'pm' : 'admin';
}

export function setMambaDemoRole(role: MambaDemoRole): void {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(ROLE_KEY, role);
}

export function currentMambaActor(role: MambaDemoRole): MambaActor {
  return role === 'admin' ? ADMIN_ACTOR : DEMO_PM_ACTOR;
}

export function listMambaTickets(): MambaTicket[] {
  return readTickets().sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

export function getMambaTicket(id: string): MambaTicket | null {
  return readTickets().find((ticket) => ticket.id === id || ticket.ticketId === id) ?? null;
}

export function listMambaOpsAlerts(): MambaOpsAlert[] {
  return readAlerts().sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
}

export function searchMambaAccounts(query: string): MambaClientAccount[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return MAMBA_CLIENT_ACCOUNTS.filter((account) => {
    return (
      account.email.toLowerCase().includes(q) ||
      account.userId.toLowerCase().includes(q) ||
      account.orgId.toLowerCase().includes(q) ||
      account.accountName.toLowerCase().includes(q)
    );
  });
}

export interface BidFormPayload {
  projectName: string;
  responsesRequired: number;
  surveyLengthMinutes: number;
  fieldTimeDays: number;
  sampleCriteriaComment: string;
  countries: string[];
  surveyLink?: string;
}

export interface TicketEditPayload extends BidFormPayload {
  buyingCpi?: number;
  quoteComment?: string;
  sellingCpi?: number;
  deliverables?: string;
  contract?: MambaContractFile;
  vendors?: string[];
  assumedIr?: number;
  assumedLoi?: number;
  vendorProjectId?: string;
  projectMapping?: string;
  respondentMapping?: string;
  projectPin?: string;
  livePath?: MambaLivePath;
  routerId?: string;
}

export interface QuotePayload {
  buyingCpi: number;
  quoteComment: string;
}

export interface WinPayload {
  sellingCpi: number;
  deliverables: string;
  contract?: MambaContractFile;
}

export interface LivePayload {
  livePath?: MambaLivePath;
  routerId?: string;
  vendors?: string[];
  surveyLink?: string;
  assumedIr?: number;
  assumedLoi?: number;
  vendorProjectId?: string;
  projectMapping?: string;
  respondentMapping?: string;
  projectPin?: string;
}

export interface CreateMambaPayload extends TicketEditPayload {
  account: MambaClientAccount;
  status?: CreateMambaStatus;
}

export interface PmDirectPayload
  extends Omit<BidFormPayload, 'surveyLink'>,
    QuotePayload,
    WinPayload,
    LivePayload {
  account: MambaClientAccount;
}

export interface TransitionError {
  ok: false;
  message: string;
}

export interface TransitionOk<T = MambaTicket> {
  ok: true;
  ticket: T;
  toast: string;
}

export type TransitionResult<T = MambaTicket> = TransitionError | TransitionOk<T>;

function upsert(ticket: MambaTicket): MambaTicket {
  const tickets = readTickets();
  const index = tickets.findIndex((item) => item.id === ticket.id);
  const next = { ...ticket, updatedAt: nowIso() };
  if (index >= 0) tickets[index] = next;
  else tickets.unshift(next);
  writeTickets(tickets);
  return next;
}

function fail(message: string): TransitionError {
  return { ok: false, message };
}

function createLinkedProject(
  ticket: MambaTicket,
  projectType: 'self_service' | 'managed_audience' = 'managed_audience',
): SingleCountryProjectDetail {
  const country = countryOptionForCode(ticket.countries?.[0] ?? 'US');
  const project = buildAudienceProjectDetail({
    name: ticket.projectName,
    country,
    responses: ticket.responsesRequired,
    incidenceRate: ticket.assumedIr ?? 50,
    surveyLengthMinutes: ticket.surveyLengthMinutes,
    status: 'Live',
    projectType,
  });
  project.client = ticket.account.accountName;
  project.costPerInterview = ticket.buyingCpi ?? project.costPerInterview;
  project.createdAt = ticket.launchedAt ?? ticket.createdAt;
  saveAudienceProject(project);
  return project;
}

export function createMambaTicket(payload: CreateMambaPayload, actor: MambaActor): TransitionResult {
  const status: CreateMambaStatus = actor.role === 'admin' ? 'bid' : (payload.status ?? 'bid');
  if (!payload.projectName.trim()) return fail('Project name is required.');
  if (payload.responsesRequired <= 0) return fail('Responses required must be greater than 0.');
  if (payload.surveyLengthMinutes <= 0) return fail('Survey length must be greater than 0.');
  if (payload.fieldTimeDays <= 0) return fail('Field time must be greater than 0.');
  if (!payload.sampleCriteriaComment.trim()) return fail('Comment on sample criteria is required.');
  if (!normalizeMambaCountries(payload.countries).length) {
    return fail('Select at least one country the project is supposed to target.');
  }

  const needsQuote = status === 'quote_submitted' || status === 'win' || status === 'live';
  const needsWin = status === 'win' || status === 'live';
  const needsLive = status === 'live';

  if (needsQuote) {
    if (actor.role !== 'pm') return fail('Only an Audience PM can create a ticket past bid.');
    if (!payload.buyingCpi || payload.buyingCpi <= 0) return fail('Buying CPI is required.');
    if (!payload.quoteComment?.trim()) return fail('Quote comment is required.');
  }
  if (needsWin) {
    if (!payload.sellingCpi || payload.sellingCpi <= 0) return fail('Selling CPI is required.');
    if (!payload.deliverables?.trim()) return fail('Deliverables are required.');
  }
  const liveViaRouter = needsLive && payload.livePath === 'router';
  if (needsLive && !liveViaRouter) {
    if (!normalizeMambaVendors(payload.vendors).length) return fail('At least one vendor is required.');
    if (!payload.surveyLink?.trim()) return fail('Survey link is required.');
    if (!payload.assumedIr || payload.assumedIr <= 0) return fail('Assumed IR is required.');
    if (!payload.assumedLoi || payload.assumedLoi <= 0) return fail('Assumed LOI is required.');
    if (!payload.vendorProjectId?.trim()) return fail('Vendor project ID is required.');
    if (!payload.projectMapping?.trim()) return fail('Project mapping is required.');
    if (!payload.respondentMapping?.trim()) return fail('Respondent mapping is required.');
  }
  const routerReady = liveViaRouter ? requireActiveRouter(payload.routerId) : null;
  if (routerReady && !routerReady.ok) return fail(routerReady.message);

  const tickets = readTickets();
  const createdAt = nowIso();
  let ticket: MambaTicket = {
    id: ticketSlug(),
    ticketId: nextTicketCode(tickets, payload.account.region),
    projectName: payload.projectName.trim(),
    status,
    creationPath: actor.role === 'admin' ? 'admin_bid' : 'pm_direct',
    account: payload.account,
    responsesRequired: payload.responsesRequired,
    responsesCompleted: 0,
    surveyLengthMinutes: payload.surveyLengthMinutes,
    fieldTimeDays: payload.fieldTimeDays,
    sampleCriteriaComment: payload.sampleCriteriaComment.trim(),
    countries: normalizeMambaCountries(payload.countries),
    surveyLink: payload.surveyLink?.trim() || undefined,
    buyingCpi: needsQuote ? payload.buyingCpi : undefined,
    quoteComment: needsQuote ? payload.quoteComment?.trim() : undefined,
    sellingCpi: needsWin ? payload.sellingCpi : undefined,
    deliverables: needsWin ? payload.deliverables?.trim() : undefined,
    contract: needsWin ? payload.contract : undefined,
    vendors: needsLive && !liveViaRouter ? normalizeMambaVendors(payload.vendors) : undefined,
    assumedIr: needsLive && !liveViaRouter ? payload.assumedIr : undefined,
    assumedLoi: needsLive && !liveViaRouter ? payload.assumedLoi : undefined,
    vendorProjectId: needsLive && !liveViaRouter ? payload.vendorProjectId?.trim() : undefined,
    projectMapping: needsLive && !liveViaRouter ? payload.projectMapping?.trim() : undefined,
    respondentMapping: needsLive && !liveViaRouter ? payload.respondentMapping?.trim() : undefined,
    projectPin:
      needsLive && !liveViaRouter
        ? formatMambaProjectId(payload.projectPin?.trim() || generateMambaProjectPin())
        : undefined,
    livePath: needsLive ? (liveViaRouter ? 'router' : 'mapping') : undefined,
    routerId: liveViaRouter && routerReady?.ok ? routerReady.item.id : undefined,
    redirectLinks: liveViaRouter && routerReady?.ok
      ? routerReady.item.maskedRedirects
      : needsLive
        ? buildMambaRedirectLinks()
        : undefined,
    createdBy: actor,
    claimedBy: actor.role === 'pm' && status !== 'bid' ? actor : undefined,
    createdAt,
    launchedAt: needsLive ? createdAt : undefined,
    updatedAt: createdAt,
    audit: [],
  };

  let detail = `Created in ${MAMBA_STATUS_LABEL[status]}.`;
  let toast = `Ticket created in ${MAMBA_STATUS_LABEL[status].toLowerCase()}.`;
  let emailTo: string | undefined;
  if (status === 'bid') {
    detail = 'Created in bid. Email sent to the Audience team inbox.';
    toast = 'Ticket created in bid. Email sent to the Audience team inbox.';
    emailTo = AUDIENCE_INBOX;
  }

  if (needsLive && liveViaRouter && routerReady?.ok) {
    const linked = attachRouterToTicket(routerReady.item.id, {
      id: ticket.id,
      ticketId: ticket.ticketId,
      projectName: ticket.projectName,
    });
    if (!linked.ok) return fail(linked.message);
    ticket = { ...ticket, routerId: linked.item.id, redirectLinks: linked.item.maskedRedirects };
    detail = `Created in live with router ${linked.item.name}. Masked QuestionPro redirects are ready to share with the client.`;
    toast = `Ticket created in live and linked to ${linked.item.name}.`;
  } else if (needsLive) {
    const project = createLinkedProject(ticket);
    ticket = {
      ...ticket,
      audienceProjectId: project.id,
      audienceProjectName: project.name,
    };
    const liveSurveyUrl = buildMambaLiveSurveyUrl(
      payload.surveyLink ?? '',
      payload.projectMapping,
      payload.respondentMapping,
      ticket.projectPin,
    );
    detail = `Created in live. Audience project ${project.projectId} created under ${payload.account.accountName}. Survey URL ${liveSurveyUrl}.`;
    toast = `Ticket created in live. Audience project ${project.projectId} created under ${payload.account.accountName}.`;
  }

  const events = [
    audit(actor.name, 'Created ticket', detail, emailTo, payload.sampleCriteriaComment.trim()),
  ];
  if (needsQuote && payload.quoteComment?.trim()) {
    events.push(
      audit(
        actor.name,
        `Created in ${MAMBA_STATUS_LABEL[status]}`,
        `Ticket opened at ${MAMBA_STATUS_LABEL[status].toLowerCase()}.`,
        undefined,
        payload.quoteComment.trim(),
      ),
    );
  }
  ticket = { ...ticket, audit: events };

  return { ok: true, ticket: upsert(ticket), toast };
}

export function createAdminBid(
  account: MambaClientAccount,
  payload: BidFormPayload,
  actor: MambaActor,
): TransitionResult {
  return createMambaTicket({ account, ...payload, status: 'bid' }, actor);
}

export function editAdminBid(
  id: string,
  payload: BidFormPayload,
  actor: MambaActor,
): TransitionResult {
  return editMambaTicket(id, payload, actor);
}

export function editMambaTicket(
  id: string,
  payload: TicketEditPayload,
  actor: MambaActor,
): TransitionResult {
  const ticket = getMambaTicket(id);
  if (!ticket) return fail('Ticket not found.');
  if (actor.role === 'admin') {
    if (ticket.status !== 'bid') {
      return fail(
        `Admin cannot edit ticket fields once status moves to ${MAMBA_STATUS_LABEL[ticket.status].toLowerCase()} or beyond.`,
      );
    }
  } else if (actor.role !== 'pm') {
    return fail('An Audience PM can edit this ticket at every stage.');
  }

  const next: MambaTicket = {
    ...ticket,
    projectName: payload.projectName.trim(),
    responsesRequired: payload.responsesRequired,
    surveyLengthMinutes: payload.surveyLengthMinutes,
    fieldTimeDays: payload.fieldTimeDays,
    sampleCriteriaComment: payload.sampleCriteriaComment.trim(),
    countries: normalizeMambaCountries(payload.countries).length
      ? normalizeMambaCountries(payload.countries)
      : ticket.countries,
    surveyLink: payload.surveyLink?.trim() || undefined,
  };

  if (actor.role === 'pm') {
    if (payload.buyingCpi != null && Number.isFinite(payload.buyingCpi) && payload.buyingCpi > 0) {
      next.buyingCpi = payload.buyingCpi;
    }
    if (payload.quoteComment != null) next.quoteComment = payload.quoteComment.trim() || undefined;
    if (payload.sellingCpi != null && Number.isFinite(payload.sellingCpi) && payload.sellingCpi > 0) {
      next.sellingCpi = payload.sellingCpi;
    }
    if (payload.deliverables != null) next.deliverables = payload.deliverables.trim() || undefined;
    if (payload.contract) next.contract = payload.contract;
    if (payload.vendors != null) {
      const nextVendors = normalizeMambaVendors(payload.vendors);
      next.vendors = nextVendors.length ? nextVendors : undefined;
    }
    if (payload.assumedIr != null && Number.isFinite(payload.assumedIr) && payload.assumedIr > 0) {
      next.assumedIr = payload.assumedIr;
    }
    if (payload.assumedLoi != null && Number.isFinite(payload.assumedLoi) && payload.assumedLoi > 0) {
      next.assumedLoi = payload.assumedLoi;
    }
    if (payload.vendorProjectId != null) {
      next.vendorProjectId = payload.vendorProjectId.trim() || undefined;
    }
    if (payload.projectMapping != null) {
      next.projectMapping = payload.projectMapping.trim() || undefined;
    }
    if (payload.respondentMapping != null) {
      next.respondentMapping = payload.respondentMapping.trim() || undefined;
    }
    if (payload.projectPin != null && payload.projectPin.trim()) {
      next.projectPin = formatMambaProjectId(payload.projectPin);
    }
    if (payload.livePath === 'router' && payload.routerId) {
      const routerReady = requireActiveRouter(payload.routerId);
      if (!routerReady.ok) return fail(routerReady.message);
      const linked = attachRouterToTicket(routerReady.item.id, {
        id: ticket.id,
        ticketId: ticket.ticketId,
        projectName: payload.projectName.trim() || ticket.projectName,
      });
      if (!linked.ok) return fail(linked.message);
      next.livePath = 'router';
      next.routerId = linked.item.id;
      next.redirectLinks = linked.item.maskedRedirects;
    }
  }

  next.audit = [
    audit(
      actor.name,
      'Edited ticket',
      actor.role === 'admin' ? 'Bid fields updated. Team re-notified.' : 'Ticket details updated.',
      actor.role === 'admin' ? AUDIENCE_INBOX : undefined,
      payload.sampleCriteriaComment,
    ),
    ...ticket.audit,
  ];

  return {
    ok: true,
    ticket: upsert(next),
    toast:
      actor.role === 'admin'
        ? 'Ticket updated. Email sent to the Audience team inbox.'
        : 'Ticket updated.',
  };
}

export function changeMambaClientAccount(
  id: string,
  account: MambaClientAccount,
  actor: MambaActor,
): TransitionResult {
  const ticket = getMambaTicket(id);
  if (!ticket) return fail('Ticket not found.');
  if (actor.role !== 'pm') {
    return fail('An Audience PM must change the client account.');
  }
  if (ticket.account.orgId === account.orgId && ticket.account.userId === account.userId) {
    return fail('Select a different client account than the one already on this ticket.');
  }

  if (ticket.audienceProjectId) {
    const project = getAudienceProject(ticket.audienceProjectId);
    if (project) {
      saveAudienceProject({ ...project, client: account.accountName });
    }
  }

  const next: MambaTicket = {
    ...ticket,
    account,
    audit: [
      audit(
        actor.name,
        'Changed client account',
        `Moved from ${ticket.account.accountName} (Org ID ${ticket.account.orgId}) to ${account.accountName} (Org ID ${account.orgId}).`,
      ),
      ...ticket.audit,
    ],
  };
  return {
    ok: true,
    ticket: upsert(next),
    toast: `Client account changed to ${account.accountName}.`,
  };
}

export function claimMambaTicket(id: string, actor: MambaActor): TransitionResult {
  const ticket = getMambaTicket(id);
  if (!ticket) return fail('Ticket not found.');
  if (actor.role !== 'pm') {
    return fail('An Audience PM must claim an unclaimed bid from the shared queue.');
  }
  if (ticket.status !== 'bid') {
    return fail(`A ticket can only be claimed from bid. This ticket is ${MAMBA_STATUS_LABEL[ticket.status].toLowerCase()}.`);
  }
  if (ticket.claimedBy) {
    return fail(`${ticket.claimedBy.name} already claimed this ticket.`);
  }
  const next: MambaTicket = {
    ...ticket,
    claimedBy: actor,
    audit: [audit(actor.name, 'Claimed ticket', 'Claimed from the shared queue.'), ...ticket.audit],
  };
  return { ok: true, ticket: upsert(next), toast: 'Ticket claimed.' };
}

export function submitMambaQuote(
  id: string,
  payload: QuotePayload,
  actor: MambaActor,
): TransitionResult {
  const ticket = getMambaTicket(id);
  if (!ticket) return fail('Ticket not found.');
  if (actor.role !== 'pm') {
    return fail('An Audience PM must move this ticket from bid to quote submitted.');
  }
  if (ticket.status !== 'bid') {
    return fail(
      `Quote can only be submitted from bid. This ticket is ${MAMBA_STATUS_LABEL[ticket.status].toLowerCase()}.`,
    );
  }
  if (ticket.claimedBy && ticket.claimedBy.id !== actor.id) {
    return fail(`Only ${ticket.claimedBy.name} can submit a quote for this ticket.`);
  }
  const claimedNow = !ticket.claimedBy;
  const next: MambaTicket = {
    ...ticket,
    claimedBy: ticket.claimedBy ?? actor,
    status: 'quote_submitted',
    buyingCpi: payload.buyingCpi,
    quoteComment: payload.quoteComment.trim(),
    audit: [
      audit(
        actor.name,
        'Submitted quote',
        `Buying CPI $${payload.buyingCpi.toFixed(2)}`,
        ticket.account.email,
        payload.quoteComment.trim(),
      ),
      ...(claimedNow
        ? [audit(actor.name, 'Claimed ticket', 'Claimed when submitting the quote.')]
        : []),
      ...ticket.audit,
    ],
  };
  return {
    ok: true,
    ticket: upsert(next),
    toast: 'Quote submitted. Email sent to the ticket creator.',
  };
}

export function markMambaWin(id: string, payload: WinPayload, actor: MambaActor): TransitionResult {
  const ticket = getMambaTicket(id);
  if (!ticket) return fail('Ticket not found.');
  if (actor.role !== 'admin' && actor.role !== 'pm') {
    return fail('An Admin or Audience PM must move this ticket from quote submitted to win.');
  }
  if (ticket.status !== 'quote_submitted') {
    return fail(
      `Win can only be recorded from quote submitted. This ticket is ${MAMBA_STATUS_LABEL[ticket.status].toLowerCase()}.`,
    );
  }
  const next: MambaTicket = {
    ...ticket,
    status: 'win',
    sellingCpi: payload.sellingCpi,
    deliverables: payload.deliverables.trim(),
    contract: payload.contract,
    audit: [
      audit(
        actor.name,
        'Marked as win',
        `Selling CPI $${payload.sellingCpi.toFixed(2)}${payload.contract ? ` · ${payload.contract.name}` : ''}`,
        undefined,
        payload.deliverables.trim(),
      ),
      ...ticket.audit,
    ],
  };
  return { ok: true, ticket: upsert(next), toast: 'Ticket moved to win.' };
}

export function moveMambaLive(id: string, payload: LivePayload, actor: MambaActor): TransitionResult {
  const ticket = getMambaTicket(id);
  if (!ticket) return fail('Ticket not found.');
  if (actor.role !== 'pm') {
    return fail('An Audience PM must move this ticket from win to live.');
  }
  if (ticket.status !== 'win') {
    return fail(
      `Live is only available from win for Admin-bid tickets. This ticket is ${MAMBA_STATUS_LABEL[ticket.status].toLowerCase()}.`,
    );
  }
  if (!ticket.claimedBy || ticket.claimedBy.id !== actor.id) {
    return fail(
      `Only the Audience PM who claimed this ticket (${ticket.claimedBy?.name ?? 'unclaimed'}) can move it from win to live.`,
    );
  }
  if (payload.livePath === 'router') {
    const routerReady = requireActiveRouter(payload.routerId);
    if (!routerReady.ok) return fail(routerReady.message);
    const linked = attachRouterToTicket(routerReady.item.id, {
      id: ticket.id,
      ticketId: ticket.ticketId,
      projectName: ticket.projectName,
    });
    if (!linked.ok) return fail(linked.message);
    const next: MambaTicket = {
      ...ticket,
      status: 'live',
      livePath: 'router',
      routerId: linked.item.id,
      redirectLinks: linked.item.maskedRedirects,
      launchedAt: nowIso(),
      audit: [
        audit(
          actor.name,
          'Moved to live',
          `Linked router ${linked.item.name} (${linked.item.code}). Masked QuestionPro redirects are ready to share with the client.`,
        ),
        ...ticket.audit,
      ],
    };
    return {
      ok: true,
      ticket: upsert(next),
      toast: `Moved to live with router ${linked.item.name}.`,
    };
  }

  if (!normalizeMambaVendors(payload.vendors).length) {
    return fail('At least one vendor is required before moving to live.');
  }
  if (!payload.surveyLink?.trim()) {
    return fail('Survey link is mandatory before moving to live.');
  }
  if (!payload.projectMapping?.trim()) {
    return fail('Project mapping is mandatory before moving to live.');
  }
  if (!payload.respondentMapping?.trim()) {
    return fail('Respondent mapping is mandatory before moving to live.');
  }
  let next: MambaTicket = {
    ...ticket,
    status: 'live',
    livePath: 'mapping',
    routerId: undefined,
    vendors: normalizeMambaVendors(payload.vendors),
    surveyLink: payload.surveyLink.trim(),
    assumedIr: payload.assumedIr,
    assumedLoi: payload.assumedLoi,
    vendorProjectId: payload.vendorProjectId?.trim(),
    projectMapping: payload.projectMapping.trim(),
    respondentMapping: payload.respondentMapping.trim(),
    projectPin: formatMambaProjectId(payload.projectPin ?? ''),
    redirectLinks: buildMambaRedirectLinks(),
    launchedAt: nowIso(),
  };
  const project = createLinkedProject(next);
  next = {
    ...next,
    audienceProjectId: project.id,
    audienceProjectName: project.name,
    audit: [
      audit(
        actor.name,
        'Moved to live',
        `Audience project ${project.projectId} created under ${ticket.account.accountName}. Vendors ${formatMambaVendors(payload.vendors)}. Project mapping ${payload.projectMapping}. Respondent mapping ${payload.respondentMapping}. Survey URL ${buildMambaLiveSurveyUrl(payload.surveyLink, payload.projectMapping, payload.respondentMapping, payload.projectPin)}.`,
      ),
      ...ticket.audit,
    ],
  };
  return {
    ok: true,
    ticket: upsert(next),
    toast: `Moved to live. Audience project ${project.projectId} created under ${ticket.account.accountName}.`,
  };
}

export function postMambaFinishOptions(id: string, actor: MambaActor): TransitionResult {
  const ticket = getMambaTicket(id);
  if (!ticket) return fail('Ticket not found.');
  if (actor.role !== 'pm') {
    return fail('An Audience PM must post redirect links to the survey’s Finish options.');
  }
  if (!ticket.redirectLinks) {
    return fail('Redirect links are not available until the ticket is live.');
  }
  if (ticket.livePath === 'router') {
    return fail('Router tickets share masked QuestionPro redirects with the client. There is no survey Finish options post.');
  }
  if (!ticket.surveyLink?.trim()) {
    return fail('Select a survey before posting redirect links to Finish options.');
  }

  const updated = Boolean(ticket.finishOptionsPostedAt);
  const next: MambaTicket = {
    ...ticket,
    finishOptionsPostedAt: nowIso(),
    audit: [
      audit(
        actor.name,
        updated ? 'Updated Finish options' : 'Posted redirect links',
        `Complete, Terminate, OverQuota, and Quality terminate posted under the survey’s Finish options for ${ticket.surveyLink.trim()}.`,
      ),
      ...ticket.audit,
    ],
  };
  return {
    ok: true,
    ticket: upsert(next),
    toast: updated
      ? 'Redirect links updated under the survey’s Finish options.'
      : 'Redirect links posted under the survey’s Finish options.',
  };
}

export interface CloseMambaPayload {
  responsesCollected: number;
  totalCost: number;
  creditsDeducted: number;
  comment?: string;
}

export function mambaCloseTotalCost(buyingCpi: number | undefined, responsesCollected: number): number {
  if (buyingCpi == null || !Number.isFinite(buyingCpi) || !Number.isFinite(responsesCollected)) return 0;
  return Number((buyingCpi * Math.max(0, responsesCollected)).toFixed(2));
}

export function mambaCloseCredits(sellingCpi: number | undefined, responsesCollected: number): number {
  if (sellingCpi == null || !Number.isFinite(sellingCpi) || !Number.isFinite(responsesCollected)) return 0;
  return Number((sellingCpi * Math.max(0, responsesCollected)).toFixed(2));
}

export function defaultMambaCloseValues(ticket: MambaTicket): CloseMambaPayload {
  const responsesCollected = ticket.responsesCompleted;
  return {
    responsesCollected,
    totalCost: mambaCloseTotalCost(ticket.buyingCpi, responsesCollected),
    creditsDeducted: mambaCloseCredits(ticket.sellingCpi, responsesCollected),
  };
}

export function closeOrCancelMamba(
  id: string,
  nextStatus: 'closed' | 'cancelled',
  actor: MambaActor,
  options?: CloseMambaPayload | { comment?: string },
): TransitionResult {
  const ticket = getMambaTicket(id);
  if (!ticket) return fail('Ticket not found.');
  if (actor.role !== 'pm') {
    return fail(
      'Only the Audience PM can move a ticket to closed or cancelled. Admin can request via a comment but cannot execute the status change directly.',
    );
  }
  if (ticket.status !== 'live' && ticket.status !== 'win' && ticket.status !== 'quote_submitted' && ticket.status !== 'bid') {
    return fail(
      `Cannot move a ${MAMBA_STATUS_LABEL[ticket.status].toLowerCase()} ticket to ${nextStatus}.`,
    );
  }
  if (ticket.claimedBy && ticket.claimedBy.id !== actor.id) {
    return fail(`Only ${ticket.claimedBy.name} can move this ticket to ${nextStatus}.`);
  }

  const comment = options && 'comment' in options ? options.comment : undefined;
  const closePayload =
    nextStatus === 'closed' && options && 'responsesCollected' in options
      ? (options as CloseMambaPayload)
      : undefined;

  if (nextStatus === 'closed') {
    if (!closePayload) return fail('Confirm responses collected, total cost, and credits to deduct.');
    if (!Number.isInteger(closePayload.responsesCollected) || closePayload.responsesCollected < 0) {
      return fail('Responses collected must be zero or a whole number.');
    }
    if (!Number.isFinite(closePayload.totalCost) || closePayload.totalCost < 0) {
      return fail('Total cost is required.');
    }
    if (!Number.isFinite(closePayload.creditsDeducted) || closePayload.creditsDeducted < 0) {
      return fail('Credits to deduct are required.');
    }
  }

  const next: MambaTicket = {
    ...ticket,
    status: nextStatus,
    responsesCompleted:
      nextStatus === 'closed' && closePayload
        ? closePayload.responsesCollected
        : ticket.responsesCompleted,
    closedTotalCost: nextStatus === 'closed' && closePayload ? closePayload.totalCost : ticket.closedTotalCost,
    closedCreditsDeducted:
      nextStatus === 'closed' && closePayload ? closePayload.creditsDeducted : ticket.closedCreditsDeducted,
    audit: [
      audit(
        actor.name,
        nextStatus === 'closed' ? 'Closed ticket' : 'Cancelled ticket',
        nextStatus === 'closed' && closePayload
          ? `${closePayload.responsesCollected.toLocaleString()} responses collected. Total cost $${closePayload.totalCost.toFixed(2)}. Credits deducted $${closePayload.creditsDeducted.toFixed(2)} from ${ticket.account.accountName}.`
          : undefined,
        undefined,
        comment?.trim(),
      ),
      ...ticket.audit,
    ],
  };
  return {
    ok: true,
    ticket: upsert(next),
    toast:
      nextStatus === 'closed' && closePayload
        ? `Ticket closed. $${closePayload.creditsDeducted.toFixed(2)} deducted from ${ticket.account.accountName}.`
        : nextStatus === 'closed'
          ? 'Ticket closed.'
          : 'Ticket cancelled.',
  };
}

export function requestMambaClose(id: string, actor: MambaActor, comment: string): TransitionResult {
  const ticket = getMambaTicket(id);
  if (!ticket) return fail('Ticket not found.');
  if (actor.role !== 'admin') {
    return fail('Admin requests close or cancel with a comment. An Audience PM must execute the status change.');
  }
  const next: MambaTicket = {
    ...ticket,
    audit: [
      audit(
        actor.name,
        'Requested close or cancel',
        undefined,
        undefined,
        comment.trim() || 'Please close or cancel this ticket.',
      ),
      ...ticket.audit,
    ],
  };
  return {
    ok: true,
    ticket: upsert(next),
    toast: 'Request added. Only the Audience PM can move this ticket to closed or cancelled.',
  };
}

export function createPmDirectTicket(payload: PmDirectPayload, actor: MambaActor): TransitionResult {
  return createMambaTicket({ ...payload, status: 'live' }, actor);
}

export function simulateApiAutoCreate(
  account: MambaClientAccount,
  projectName: string,
  failCreate = false,
): TransitionResult {
  if (failCreate) {
    const alerts = readAlerts();
    alerts.unshift({
      id: `alert-${Date.now()}`,
      at: nowIso(),
      message: `Path 3 auto-create failed for ${projectName}. Ops alert sent. Audience project launch was not blocked.`,
    });
    writeAlerts(alerts);
    return fail(
      `Path 3 auto-create failed for ${projectName}. Ops alert sent. Audience project launch was not blocked.`,
    );
  }
  const tickets = readTickets();
  const createdAt = nowIso();
  const actor = AUDIENCE_PLATFORM_ACTOR;
  let ticket: MambaTicket = {
    id: ticketSlug(),
    ticketId: nextTicketCode(tickets, account.region),
    projectName,
    status: 'live',
    creationPath: 'api_auto_create',
    account,
    responsesRequired: 500,
    responsesCompleted: 0,
    surveyLengthMinutes: 10,
    fieldTimeDays: 8,
    sampleCriteriaComment: 'Captured from the native Audience launch.',
    countries: defaultMambaCountries(account),
    surveyLink: 'https://surveys.questionpro.com/t/native-launch',
    buyingCpi: 2.5,
    sellingCpi: 4.1,
    vendors: ['QuestionPro Panel'],
    assumedIr: 50,
    assumedLoi: 10,
    vendorProjectId: `QP-${Math.floor(10000 + Math.random() * 90000)}`,
    projectMapping: 'custom1',
    respondentMapping: 'custom2',
    projectPin: generateMambaProjectPin(),
    redirectLinks: buildMambaRedirectLinks(),
    createdBy: actor,
    claimedBy: DEMO_PM_ACTOR,
    createdAt,
    launchedAt: createdAt,
    updatedAt: createdAt,
    audit: [],
  };
  const project = createLinkedProject(ticket, 'self_service');
  ticket = {
    ...ticket,
    audienceProjectId: project.id,
    audienceProjectName: project.name,
    audit: [
      audit(
        'Audience platform',
        'API auto-create',
        `Atomic bid → live. Linked Audience project ${project.projectId}.`,
      ),
    ],
  };
  return {
    ok: true,
    ticket: upsert(ticket),
    toast: `API auto-create completed. Ticket linked to ${project.projectId}.`,
  };
}

export function ticketNetProfit(ticket: MambaTicket): number | null {
  if (ticket.closedCreditsDeducted != null && ticket.closedTotalCost != null) {
    return Number((ticket.closedCreditsDeducted - ticket.closedTotalCost).toFixed(2));
  }
  if (ticket.buyingCpi == null || ticket.sellingCpi == null) return null;
  return Number(((ticket.sellingCpi - ticket.buyingCpi) * ticket.responsesCompleted).toFixed(2));
}

export function ticketProjectCost(ticket: MambaTicket): number | null {
  if (ticket.closedTotalCost != null) return ticket.closedTotalCost;
  if (ticket.buyingCpi == null) return null;
  return Number((ticket.buyingCpi * ticket.responsesCompleted).toFixed(2));
}

export function ticketGross(ticket: MambaTicket): number | null {
  if (ticket.closedCreditsDeducted != null) return ticket.closedCreditsDeducted;
  if (ticket.sellingCpi == null) return null;
  return Number((ticket.sellingCpi * ticket.responsesCompleted).toFixed(2));
}

export const MAMBA_DC_BY_REGION: Record<string, string> = {
  'North America': 'Austin',
  EMEA: 'London',
  APAC: 'Pune',
  LATAM: 'Mexico City',
};

export function mambaAccountDc(account: MambaClientAccount): string {
  return account.dc || MAMBA_DC_BY_REGION[account.region] || 'Austin';
}

export type MambaPeriod = 'mtd' | 'qtd' | 'ytd' | 'all';

export const MAMBA_ANALYTICS_NOW = new Date('2026-12-09T18:00:00.000Z');

export const MAMBA_PERIOD_OPTIONS: { value: MambaPeriod; label: string }[] = [
  { value: 'mtd', label: 'Month' },
  { value: 'qtd', label: 'Quarter' },
  { value: 'ytd', label: 'Year' },
];

export const MAMBA_MONTH_OPTIONS: { value: string; label: string }[] = [
  { value: '0', label: 'January' },
  { value: '1', label: 'February' },
  { value: '2', label: 'March' },
  { value: '3', label: 'April' },
  { value: '4', label: 'May' },
  { value: '5', label: 'June' },
  { value: '6', label: 'July' },
  { value: '7', label: 'August' },
  { value: '8', label: 'September' },
  { value: '9', label: 'October' },
  { value: '10', label: 'November' },
  { value: '11', label: 'December' },
];

export const MAMBA_QUARTER_OPTIONS: { value: string; label: string }[] = [
  { value: '1', label: 'Q1' },
  { value: '2', label: 'Q2' },
  { value: '3', label: 'Q3' },
  { value: '4', label: 'Q4' },
];

export function mambaDashboardYearOptions(
  now = MAMBA_ANALYTICS_NOW,
): { value: string; label: string }[] {
  const current = now.getFullYear();
  return [current - 2, current - 1, current].map((year) => ({
    value: String(year),
    label: String(year),
  }));
}

function defaultMonth(now = MAMBA_ANALYTICS_NOW): number {
  return now.getMonth();
}

function defaultQuarter(now = MAMBA_ANALYTICS_NOW): number {
  return Math.floor(now.getMonth() / 3) + 1;
}

function inPeriod(
  iso: string,
  filters: Pick<MambaDashboardFilters, 'period' | 'year' | 'month' | 'quarter'>,
  now = MAMBA_ANALYTICS_NOW,
): boolean {
  if (filters.period === 'all') return true;
  const date = new Date(iso);
  const year = filters.year ?? now.getFullYear();
  if (date.getFullYear() !== year) return false;
  if (filters.period === 'mtd') {
    return date.getMonth() === (filters.month ?? defaultMonth(now));
  }
  if (filters.period === 'qtd') {
    return Math.floor(date.getMonth() / 3) + 1 === (filters.quarter ?? defaultQuarter(now));
  }
  return true;
}

export interface MambaDateRange {
  from: Date | undefined;
  to?: Date;
}

export interface MambaDashboardFilters {
  period: MambaPeriod;
  year: number;
  month: number;
  quarter: number;
  dateRange?: MambaDateRange;
  /** Client account email; `'all'` or undefined means no client filter. */
  clientEmail?: string;
}

export const EMPTY_DASHBOARD_FILTERS: MambaDashboardFilters = {
  period: 'ytd',
  year: MAMBA_ANALYTICS_NOW.getFullYear(),
  month: defaultMonth(),
  quarter: defaultQuarter(),
  clientEmail: 'all',
};

export function dashboardPeriodLabel(filters: MambaDashboardFilters): string {
  if (filters.period === 'mtd') {
    const month =
      MAMBA_MONTH_OPTIONS.find((item) => Number(item.value) === filters.month)?.label ?? 'Month';
    return `${month} ${filters.year}`;
  }
  if (filters.period === 'qtd') {
    return `Q${filters.quarter} ${filters.year}`;
  }
  return String(filters.year);
}

function startOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function endOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(23, 59, 59, 999);
  return next;
}

export function ticketInDateRange(iso: string, range?: MambaDateRange): boolean {
  if (!range?.from) return true;
  const at = new Date(iso);
  const from = startOfDay(range.from);
  const to = endOfDay(range.to ?? range.from);
  return at >= from && at <= to;
}

export function filterDashboardTickets(
  tickets: MambaTicket[],
  filters: MambaDashboardFilters,
): MambaTicket[] {
  return tickets.filter((ticket) => {
    if (
      filters.clientEmail &&
      filters.clientEmail !== 'all' &&
      ticket.account.email.toLowerCase() !== filters.clientEmail.toLowerCase()
    ) {
      return false;
    }
    if (filters.dateRange?.from) return ticketInDateRange(ticket.createdAt, filters.dateRange);
    return inPeriod(ticket.createdAt, filters);
  });
}

export function dashboardSummary(tickets: MambaTicket[], period: MambaPeriod) {
  const inScope = tickets.filter((ticket) =>
    inPeriod(ticket.createdAt, { ...EMPTY_DASHBOARD_FILTERS, period }),
  );
  const live = inScope.filter((ticket) => ticket.status === 'live');
  const profit = inScope.reduce((sum, ticket) => sum + (ticketNetProfit(ticket) ?? 0), 0);
  const responses = inScope.reduce((sum, ticket) => sum + ticket.responsesCompleted, 0);
  return {
    ticketsCreated: inScope.length,
    liveProjects: live.length,
    responsesBought: responses,
    netProfit: Number(profit.toFixed(2)),
  };
}

export function uniqueFilterValues(tickets: MambaTicket[]) {
  const values = (pick: (ticket: MambaTicket) => string | undefined) =>
    Array.from(new Set(tickets.map(pick).filter((value): value is string => Boolean(value)))).sort();
  return {
    accountManagers: values((ticket) => ticket.account.accountManager),
    teams: values((ticket) => ticket.account.team),
    regions: values((ticket) => ticket.account.region),
    clients: values((ticket) => ticket.account.accountName),
    pms: values((ticket) => ticket.claimedBy?.name ?? ticket.createdBy.name),
    vendors: Array.from(
      new Set(tickets.flatMap((ticket) => normalizeMambaVendors(ticket.vendors))),
    ).sort(),
  };
}

export function ticketsToCsv(tickets: MambaTicket[]): string {
  const headers = [
    'Ticket ID',
    'Project name',
    'Status',
    'Creation path',
    'Created date',
    'Launched date',
    'Account manager',
    'Team',
    'Region',
    'Client',
    'Audience PM',
    'Vendor',
    'Buying CPI',
    'Selling CPI',
    'Project cost',
    'NET profit',
    'Responses bought',
  ];
  const rows = tickets.map((ticket) => [
    ticket.ticketId,
    ticket.projectName,
    MAMBA_STATUS_LABEL[ticket.status],
    MAMBA_PATH_LABEL[ticket.creationPath],
    ticket.createdAt,
    ticket.launchedAt ?? '',
    ticket.account.accountManager,
    ticket.account.team,
    ticket.account.region,
    ticket.account.accountName,
    ticket.claimedBy?.name ?? '',
    formatMambaVendors(ticket.vendors),
    ticket.buyingCpi?.toFixed(2) ?? '',
    ticket.sellingCpi?.toFixed(2) ?? '',
    ticketProjectCost(ticket)?.toFixed(2) ?? '',
    ticketNetProfit(ticket)?.toFixed(2) ?? '',
    String(ticket.responsesCompleted),
  ]);
  const escape = (value: string) => `"${value.replaceAll('"', '""')}"`;
  return [headers, ...rows].map((row) => row.map(escape).join(',')).join('\n');
}

export function downloadMambaCsv(tickets: MambaTicket[]): void {
  const blob = new Blob([ticketsToCsv(tickets)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'mamba-dashboard.csv';
  link.click();
  URL.revokeObjectURL(url);
}
