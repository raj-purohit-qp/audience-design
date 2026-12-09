import {
  mambaAccountDc,
  normalizeMambaVendors,
  ticketGross,
  ticketNetProfit,
  ticketProjectCost,
  type MambaTicket,
} from '@/data/mock-mamba';
import { format } from 'date-fns';

export interface NamedMetricRow {
  name: string;
  projects: number;
  created: number;
  launched: number;
  completed: number;
  responses: number;
  gross: number;
  cost: number;
  net: number;
  audiencePlatform: number;
}

export interface MonthBucket {
  key: string;
  label: string;
  created: number;
  launched: number;
  completed: number;
  gross: number;
  cost: number;
  net: number;
  responses: number;
}

function round2(value: number): number {
  return Number(value.toFixed(2));
}

function isLaunched(ticket: MambaTicket): boolean {
  return Boolean(ticket.launchedAt) || ticket.status === 'live' || ticket.status === 'closed';
}

function isCompleted(ticket: MambaTicket): boolean {
  return ticket.status === 'closed';
}

export function financialTotals(tickets: MambaTicket[]) {
  const gross = tickets.reduce((sum, ticket) => sum + (ticketGross(ticket) ?? 0), 0);
  const cost = tickets.reduce((sum, ticket) => sum + (ticketProjectCost(ticket) ?? 0), 0);
  const net = tickets.reduce((sum, ticket) => sum + (ticketNetProfit(ticket) ?? 0), 0);
  return {
    gross: round2(gross),
    cost: round2(cost),
    net: round2(net),
    responses: tickets.reduce((sum, ticket) => sum + ticket.responsesCompleted, 0),
    created: tickets.length,
    launched: tickets.filter(isLaunched).length,
    completed: tickets.filter(isCompleted).length,
  };
}

export function analyticsByMonth(tickets: MambaTicket[]): MonthBucket[] {
  const map = new Map<string, MonthBucket>();
  function bucket(iso: string): MonthBucket {
    const date = new Date(iso);
    const key = format(date, 'yyyy-MM');
    const current = map.get(key);
    if (current) return current;
    const next: MonthBucket = {
      key,
      label: format(date, 'MMM yyyy'),
      created: 0,
      launched: 0,
      completed: 0,
      gross: 0,
      cost: 0,
      net: 0,
      responses: 0,
    };
    map.set(key, next);
    return next;
  }

  for (const ticket of tickets) {
    const created = bucket(ticket.createdAt);
    created.created += 1;
    created.gross = round2(created.gross + (ticketGross(ticket) ?? 0));
    created.cost = round2(created.cost + (ticketProjectCost(ticket) ?? 0));
    created.net = round2(created.net + (ticketNetProfit(ticket) ?? 0));
    created.responses += ticket.responsesCompleted;
    if (ticket.launchedAt) bucket(ticket.launchedAt).launched += 1;
    else if (isLaunched(ticket)) created.launched += 1;
    if (isCompleted(ticket)) {
      const closedAt = ticket.updatedAt || ticket.createdAt;
      bucket(closedAt).completed += 1;
    }
  }

  return Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key));
}

function emptyRow(name: string): NamedMetricRow {
  return {
    name,
    projects: 0,
    created: 0,
    launched: 0,
    completed: 0,
    responses: 0,
    gross: 0,
    cost: 0,
    net: 0,
    audiencePlatform: 0,
  };
}

function addTicketToRow(row: NamedMetricRow, ticket: MambaTicket, share = 1): NamedMetricRow {
  return {
    ...row,
    projects: row.projects + 1,
    created: row.created + 1,
    launched: row.launched + (isLaunched(ticket) ? 1 : 0),
    completed: row.completed + (isCompleted(ticket) ? 1 : 0),
    responses: row.responses + Math.round(ticket.responsesCompleted * share),
    gross: round2(row.gross + (ticketGross(ticket) ?? 0) * share),
    cost: round2(row.cost + (ticketProjectCost(ticket) ?? 0) * share),
    net: round2(row.net + (ticketNetProfit(ticket) ?? 0) * share),
    audiencePlatform: row.audiencePlatform + (ticket.creationPath === 'api_auto_create' ? 1 : 0),
  };
}

function groupRows(
  tickets: MambaTicket[],
  nameOf: (ticket: MambaTicket) => string,
  shareOf?: (ticket: MambaTicket) => { name: string; share: number }[],
): NamedMetricRow[] {
  const map = new Map<string, NamedMetricRow>();
  for (const ticket of tickets) {
    if (shareOf) {
      const parts = shareOf(ticket);
      for (const part of parts) {
        const current = map.get(part.name) ?? emptyRow(part.name);
        map.set(part.name, addTicketToRow(current, ticket, part.share));
      }
    } else {
      const name = nameOf(ticket);
      const current = map.get(name) ?? emptyRow(name);
      map.set(name, addTicketToRow(current, ticket));
    }
  }
  return Array.from(map.values()).sort((a, b) => b.net - a.net || a.name.localeCompare(b.name));
}

export function regionalRows(tickets: MambaTicket[]): NamedMetricRow[] {
  return groupRows(tickets, (ticket) => ticket.account.region);
}

export function dcRows(tickets: MambaTicket[]): NamedMetricRow[] {
  return groupRows(tickets, (ticket) => mambaAccountDc(ticket.account));
}

export function vendorRows(tickets: MambaTicket[]): NamedMetricRow[] {
  return groupRows(
    tickets.filter((ticket) => normalizeMambaVendors(ticket.vendors).length > 0),
    (ticket) => formatVendorFallback(ticket),
    (ticket) => {
      const vendors = normalizeMambaVendors(ticket.vendors);
      const share = vendors.length ? 1 / vendors.length : 1;
      return vendors.map((name) => ({ name, share }));
    },
  );
}

function formatVendorFallback(ticket: MambaTicket): string {
  return normalizeMambaVendors(ticket.vendors)[0] ?? 'Unassigned';
}

export function pmRows(tickets: MambaTicket[]): NamedMetricRow[] {
  return groupRows(tickets, (ticket) => ticket.claimedBy?.name ?? 'Unclaimed');
}

export function funnelTotals(tickets: MambaTicket[]) {
  return {
    created: tickets.length,
    launched: tickets.filter(isLaunched).length,
    completed: tickets.filter(isCompleted).length,
  };
}

export function audiencePlatformCount(tickets: MambaTicket[]): number {
  return tickets.filter((ticket) => ticket.creationPath === 'api_auto_create').length;
}
