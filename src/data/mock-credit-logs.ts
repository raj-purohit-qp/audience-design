export type CreditEntryType = 'deduction' | 'refund' | 'purchase_grant' | 'adjustment';
export type CreditProjectType = 'managed_audience' | 'self_service';
export type CreditEntryStatus = 'posted' | 'pending' | 'reversed';
export type CreditReasonCode =
  | 'credit_purchase'
  | 'launch_hold'
  | 'undelivered_completes'
  | 'reconciliation'
  | 'managed_fulfillment'
  | 'unused_reserved'
  | 'wallet_reconciliation'
  | 'duplicate_posting';

export interface CreditLogUser {
  id: string;
  name: string;
  email: string;
}

export interface CreditLogEntry {
  id: string;
  timestamp: string;
  entryType: CreditEntryType;
  amount: number;
  projectId?: string;
  projectName?: string;
  audienceProjectId?: string;
  projectType?: CreditProjectType;
  user?: CreditLogUser;
  reasonCode: CreditReasonCode;
  relatedTransactionId?: string;
  status: CreditEntryStatus;
  requestedCompletes?: number;
  deliveredCompletes?: number;
  refundedCompletes?: number;
  balanceAfter?: number;
}

export interface ProjectCreditSummary {
  projectId: string;
  projectName: string;
  projectType?: CreditProjectType;
  deducted: number;
  refunded: number;
  net: number;
  requestedCompletes?: number;
  deliveredCompletes?: number;
  refundedCompletes?: number;
}

export type CreditDisplayType = 'credited' | 'debited' | 'adjustment';

export const CREDIT_DISPLAY_TYPE_LABEL: Record<CreditDisplayType, string> = {
  credited: 'Credited',
  debited: 'Debited',
  adjustment: 'Adjustment',
};

export function creditDisplayType(entry: CreditLogEntry): CreditDisplayType {
  if (entry.entryType === 'adjustment') return 'adjustment';
  if (entry.amount > 0) return 'credited';
  return 'debited';
}

export function creditComment(entry: CreditLogEntry): string {
  return CREDIT_REASON_LABEL[entry.reasonCode];
}

export const CREDIT_PROJECT_TYPE_LABEL: Record<CreditProjectType, string> = {
  managed_audience: 'Managed Audience',
  self_service: 'Self-service',
};

export const CREDIT_PROJECT_TYPE_ICON: Record<CreditProjectType, string> = {
  self_service: 'wm-person',
  managed_audience: 'wm-support-agent',
};

export const CREDIT_STATUS_LABEL: Record<CreditEntryStatus, string> = {
  posted: 'Posted',
  pending: 'Pending',
  reversed: 'Reversed',
};

export const CREDIT_REASON_LABEL: Record<CreditReasonCode, string> = {
  credit_purchase: 'Credit purchase',
  launch_hold: 'Launch hold',
  undelivered_completes: 'Undelivered completes',
  reconciliation: 'Reconciliation credit',
  managed_fulfillment: 'Managed fulfillment',
  unused_reserved: 'Unused reserved credits',
  wallet_reconciliation: 'Wallet reconciliation',
  duplicate_posting: 'Duplicate posting',
};

export const CREDIT_ENTRY_TYPE_FILTER_OPTIONS: { value: CreditDisplayType | 'all'; label: string }[] = [
  { value: 'all', label: 'All entry types' },
  { value: 'credited', label: CREDIT_DISPLAY_TYPE_LABEL.credited },
  { value: 'debited', label: CREDIT_DISPLAY_TYPE_LABEL.debited },
  { value: 'adjustment', label: CREDIT_DISPLAY_TYPE_LABEL.adjustment },
];

export const CREDIT_PROJECT_TYPE_FILTER_OPTIONS: {
  value: CreditProjectType | 'all' | 'none';
  label: string;
}[] = [
  { value: 'all', label: 'All project types' },
  { value: 'managed_audience', label: CREDIT_PROJECT_TYPE_LABEL.managed_audience },
  { value: 'self_service', label: CREDIT_PROJECT_TYPE_LABEL.self_service },
  { value: 'none', label: 'No project' },
];

const SARAH: CreditLogUser = {
  id: 'user-sarah',
  name: 'Sarah Chen',
  email: 'sarah.chen@northstar-insights.com',
};
const JOHN: CreditLogUser = {
  id: 'user-john',
  name: 'John Smith',
  email: 'john.smith@northstar-insights.com',
};
const MIKE: CreditLogUser = {
  id: 'user-mike',
  name: 'Mike Torres',
  email: 'mike.torres@northstar-insights.com',
};
const PRIYA: CreditLogUser = {
  id: 'user-priya',
  name: 'Priya Nair',
  email: 'priya.nair@northstar-insights.com',
};
const DANIEL: CreditLogUser = {
  id: 'user-daniel',
  name: 'Daniel Okonkwo',
  email: 'daniel.okonkwo@northstar-insights.com',
};

type RawCreditLogEntry = Omit<CreditLogEntry, 'balanceAfter'>;

const RAW_CREDIT_LOGS: RawCreditLogEntry[] = [
  {
    id: 'CL-10001',
    timestamp: '2026-06-01T08:00:00.000Z',
    entryType: 'purchase_grant',
    amount: 25000,
    reasonCode: 'credit_purchase',
    relatedTransactionId: 'PUR-44012',
    status: 'posted',
    user: JOHN,
  },
  {
    id: 'CL-10002',
    timestamp: '2026-06-02T09:15:00.000Z',
    entryType: 'deduction',
    amount: -1750,
    projectId: 'QP-W18873',
    projectName: 'US Customer Experience Study Q2 2026',
    audienceProjectId: 'ap-001',
    projectType: 'self_service',
    user: SARAH,
    reasonCode: 'launch_hold',
    relatedTransactionId: 'HLD-18873',
    status: 'posted',
    requestedCompletes: 500,
    deliveredCompletes: 420,
    refundedCompletes: 80,
  },
  {
    id: 'CL-10003',
    timestamp: '2026-06-15T11:40:00.000Z',
    entryType: 'deduction',
    amount: -139,
    projectId: 'QP-W18878',
    projectName: 'Gamers — Xbox UK',
    audienceProjectId: 'ap-006',
    projectType: 'self_service',
    user: JOHN,
    reasonCode: 'launch_hold',
    relatedTransactionId: 'HLD-18878',
    status: 'posted',
    requestedCompletes: 50,
    deliveredCompletes: 50,
  },
  {
    id: 'CL-10004',
    timestamp: '2026-07-02T16:20:00.000Z',
    entryType: 'refund',
    amount: 280,
    projectId: 'QP-W18873',
    projectName: 'US Customer Experience Study Q2 2026',
    audienceProjectId: 'ap-001',
    projectType: 'self_service',
    user: SARAH,
    reasonCode: 'undelivered_completes',
    relatedTransactionId: 'STL-18873',
    status: 'posted',
    requestedCompletes: 500,
    deliveredCompletes: 420,
    refundedCompletes: 80,
  },
  {
    id: 'CL-10005',
    timestamp: '2026-07-14T10:05:00.000Z',
    entryType: 'refund',
    amount: 245,
    projectId: 'QP-W18873',
    projectName: 'US Customer Experience Study Q2 2026',
    audienceProjectId: 'ap-001',
    projectType: 'self_service',
    user: SARAH,
    reasonCode: 'reconciliation',
    relatedTransactionId: 'REC-18873',
    status: 'posted',
    requestedCompletes: 500,
    deliveredCompletes: 420,
  },
  {
    id: 'CL-10006',
    timestamp: '2026-09-08T12:00:00.000Z',
    entryType: 'deduction',
    amount: -2300,
    projectId: 'QP-W18882',
    projectName: 'Travel Loyalty Program Satisfaction',
    audienceProjectId: 'ap-010',
    projectType: 'self_service',
    user: MIKE,
    reasonCode: 'launch_hold',
    relatedTransactionId: 'HLD-18882',
    status: 'posted',
    requestedCompletes: 500,
    deliveredCompletes: 225,
  },
  {
    id: 'CL-10015',
    timestamp: '2026-09-10T09:00:00.000Z',
    entryType: 'refund',
    amount: 230,
    projectId: 'QP-W18882',
    projectName: 'Travel Loyalty Program Satisfaction',
    audienceProjectId: 'ap-010',
    projectType: 'self_service',
    user: MIKE,
    reasonCode: 'unused_reserved',
    relatedTransactionId: 'STL-18882',
    status: 'posted',
    requestedCompletes: 500,
    deliveredCompletes: 225,
  },
  {
    id: 'CL-10007',
    timestamp: '2026-09-22T11:40:00.000Z',
    entryType: 'deduction',
    amount: -2600,
    projectId: 'QP-W18876',
    projectName: 'Auto Insurance Shoppers — National Panel',
    audienceProjectId: 'ap-004',
    projectType: 'managed_audience',
    user: PRIYA,
    reasonCode: 'managed_fulfillment',
    relatedTransactionId: 'MAM-22014',
    status: 'posted',
    requestedCompletes: 500,
    deliveredCompletes: 170,
  },
  {
    id: 'CL-10008',
    timestamp: '2026-10-12T09:15:00.000Z',
    entryType: 'deduction',
    amount: -2736,
    projectId: 'QP-W18875',
    projectName: 'Streaming Subscribers Brand Tracker Wave 2',
    audienceProjectId: 'ap-003',
    projectType: 'self_service',
    user: SARAH,
    reasonCode: 'launch_hold',
    relatedTransactionId: 'HLD-18875',
    status: 'posted',
    requestedCompletes: 800,
    deliveredCompletes: 96,
  },
  {
    id: 'CL-10009',
    timestamp: '2026-10-28T15:10:00.000Z',
    entryType: 'deduction',
    amount: -400,
    projectId: 'QP-W18881',
    projectName: 'Enterprise IT Security Decision Makers',
    audienceProjectId: 'ap-009',
    projectType: 'managed_audience',
    user: JOHN,
    reasonCode: 'duplicate_posting',
    relatedTransactionId: 'MAM-22108-DUP',
    status: 'reversed',
  },
  {
    id: 'CL-10010',
    timestamp: '2026-11-05T13:30:00.000Z',
    entryType: 'deduction',
    amount: -1950,
    projectId: 'QP-W18879',
    projectName: 'Retail Banking Mobile App UX',
    audienceProjectId: 'ap-007',
    projectType: 'managed_audience',
    user: DANIEL,
    reasonCode: 'managed_fulfillment',
    relatedTransactionId: 'MAM-22140',
    status: 'posted',
    requestedCompletes: 500,
    deliveredCompletes: 390,
  },
  {
    id: 'CL-10011',
    timestamp: '2026-11-18T14:20:00.000Z',
    entryType: 'deduction',
    amount: -2075,
    projectId: 'QP-W18874',
    projectName: 'Healthcare Benefits — Decision Makers US',
    audienceProjectId: 'ap-002',
    projectType: 'managed_audience',
    user: SARAH,
    reasonCode: 'managed_fulfillment',
    relatedTransactionId: 'MAM-22188',
    status: 'posted',
    requestedCompletes: 500,
    deliveredCompletes: 310,
  },
  {
    id: 'CL-10012',
    timestamp: '2026-11-21T09:50:00.000Z',
    entryType: 'deduction',
    amount: -2925,
    projectId: 'QP-W18883',
    projectName: 'Telehealth Adoption — Medicare Beneficiaries',
    audienceProjectId: 'ap-011',
    projectType: 'self_service',
    user: PRIYA,
    reasonCode: 'launch_hold',
    relatedTransactionId: 'HLD-18883',
    status: 'posted',
    requestedCompletes: 500,
    deliveredCompletes: 455,
  },
  {
    id: 'CL-10013',
    timestamp: '2026-12-04T16:05:00.000Z',
    entryType: 'adjustment',
    amount: -280,
    reasonCode: 'wallet_reconciliation',
    relatedTransactionId: 'ADJ-1204',
    status: 'posted',
    user: JOHN,
  },
  {
    id: 'CL-10014',
    timestamp: '2026-12-08T11:25:00.000Z',
    entryType: 'deduction',
    amount: -1700,
    projectId: 'QP-W18884',
    projectName:
      'EV Purchase Intent — California Households with Very Long Project Title for Truncation Testing',
    audienceProjectId: 'ap-012',
    projectType: 'self_service',
    user: SARAH,
    reasonCode: 'launch_hold',
    relatedTransactionId: 'HLD-18884',
    status: 'pending',
    requestedCompletes: 400,
  },
];

function applyBalances(entries: RawCreditLogEntry[]): CreditLogEntry[] {
  const sorted = [...entries].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
  );
  let balance = 0;
  return sorted.map((entry) => {
    if (entry.status !== 'posted') {
      return { ...entry };
    }
    balance = Number((balance + entry.amount).toFixed(2));
    return { ...entry, balanceAfter: balance };
  });
}

export const MOCK_CREDIT_LOGS: CreditLogEntry[] = applyBalances(RAW_CREDIT_LOGS);

export const CREDIT_LOGS_CURRENT_BALANCE =
  [...MOCK_CREDIT_LOGS]
    .reverse()
    .find((entry) => entry.status === 'posted' && entry.balanceAfter != null)?.balanceAfter ?? 0;

export const CREDIT_LOG_USERS: CreditLogUser[] = [SARAH, JOHN, MIKE, PRIYA, DANIEL];

export const CREDIT_USER_FILTER_OPTIONS: { value: string; label: string }[] = [
  { value: 'all', label: 'All users' },
  ...CREDIT_LOG_USERS.map((user) => ({ value: user.id, label: user.name })),
];

export function getProjectCreditSummary(
  entries: CreditLogEntry[],
  projectId: string,
): ProjectCreditSummary | undefined {
  const related = entries.filter((entry) => entry.projectId === projectId);
  if (related.length === 0) return undefined;
  const posted = related.filter((entry) => entry.status === 'posted');
  const deducted = posted
    .filter((entry) => entry.entryType === 'deduction' || (entry.entryType === 'adjustment' && entry.amount < 0))
    .reduce((sum, entry) => sum + Math.abs(entry.amount), 0);
  const refunded = posted
    .filter((entry) => entry.entryType === 'refund' || (entry.entryType === 'adjustment' && entry.amount > 0))
    .reduce((sum, entry) => sum + Math.abs(entry.amount), 0);
  const sample = related[0];
  const withCounts = [...related].reverse().find(
    (entry) =>
      entry.requestedCompletes != null ||
      entry.deliveredCompletes != null ||
      entry.refundedCompletes != null,
  );
  return {
    projectId,
    projectName: sample.projectName ?? projectId,
    projectType: sample.projectType,
    deducted: Number(deducted.toFixed(2)),
    refunded: Number(refunded.toFixed(2)),
    net: Number((deducted - refunded).toFixed(2)),
    requestedCompletes: withCounts?.requestedCompletes,
    deliveredCompletes: withCounts?.deliveredCompletes,
    refundedCompletes: withCounts?.refundedCompletes,
  };
}

export function creditLogCsv(entries: CreditLogEntry[]): string {
  const header = ['Time', 'Entry type', 'Project ID', 'Project type', 'Amount', 'Comment'];
  const rows = entries.map((entry) =>
    [
      entry.timestamp,
      CREDIT_DISPLAY_TYPE_LABEL[creditDisplayType(entry)],
      entry.projectId ?? '',
      entry.projectType ? CREDIT_PROJECT_TYPE_LABEL[entry.projectType] : '',
      entry.amount.toFixed(2),
      creditComment(entry),
    ]
      .map(csvCell)
      .join(','),
  );
  return [header.join(','), ...rows].join('\n');
}

function csvCell(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
