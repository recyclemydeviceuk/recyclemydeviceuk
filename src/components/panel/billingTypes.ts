// Shapes of the billing replies from /admin/billing and /recycler/billing

export type InvoiceStatus = 'unpaid' | 'part_paid' | 'overdue' | 'paid' | 'void';

export interface Party {
  name?: string;
  address?: string;
  email?: string;
  companyNumber?: string;
  vatNumber?: string;
}

export interface PayTo {
  accountName?: string;
  bankName?: string;
  sortCode?: string;
  accountNumber?: string;
  note?: string;
}

export interface BillingTerms {
  fees: { order: number; received: number };
  startsOn: string;
  dueDays: number;
  vatRate: number;
  business: Party;
  payTo?: PayTo;
}

export interface InvoiceSummary {
  id: string;
  number: string;
  month: string;
  recyclerId: string;
  recycler: string;
  issuedAt: string;
  dueAt: string;
  total: number;
  paid: number;
  balance: number;
  status: InvoiceStatus;
  recyclerSaysPaid: { at: string; reference?: string } | null;
}

export interface ChargeRow {
  id: string;
  recyclerId: string;
  recycler?: string;
  orderNumber: string;
  kind: 'order' | 'received';
  at: string;
  month: string;
  amount: number;
  state: 'due' | 'invoiced' | 'waived';
  invoiceNumber: string;
  waived: { at: string; by?: string; reason: string } | null;
  query: { reason: string; at: string; status: 'open' | 'accepted' | 'declined'; answer?: string; answeredAt?: string } | null;
  device: string;
  storage: string;
  condition: string;
  status: string;
}

export interface Payment {
  _id: string;
  amount: number;
  paidAt: string;
  method: string;
  reference?: string;
  recordedBy?: string;
}

export interface InvoiceDetail {
  id: string;
  number: string;
  month: string;
  recyclerId: string;
  issuedAt: string;
  dueAt: string;
  seller: Party;
  buyer: Party;
  lines: { kind: string; description: string; quantity: number; unitPrice: number; amount: number }[];
  waived: { count: number; amount: number };
  subtotal: number;
  vatRate: number;
  vat: number;
  total: number;
  payTo: PayTo;
  payments: Payment[];
  recyclerSaysPaid?: { at: string; reference?: string };
  remindedAt?: string;
  voided?: { at: string; by?: string; reason: string };
  paid: number;
  balance: number;
  status: InvoiceStatus;
  charges: ChargeRow[];
}

export interface MonthOverview {
  month: string;
  orders: number;
  received: number;
  amount: number;
  waived: number;
  openQueries: number;
  recyclers: number;
  invoices: number;
  notInvoiced: number;
  notInvoicedRecyclers: number;
  finished: boolean;
}

export const KIND_LABEL = { order: 'Order fee', received: 'Phone fee' } as const;
