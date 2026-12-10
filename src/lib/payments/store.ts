import type {
  CreatePaymentInput,
  Payment,
  PaymentCategory,
  PaymentFilters,
  PaymentKPIs,
  PaymentMethod,
  PaymentStatus,
  UpdatePaymentInput,
} from "./types";

export class PaymentDomainError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "PaymentDomainError";
    this.statusCode = statusCode;
  }
}

const VALID_STATUSES: PaymentStatus[] = ["PAID", "PENDING", "FAILED", "REFUNDED"];
const VALID_METHODS: PaymentMethod[] = ["Card", "Cash", "Club Credit", "Bank Transfer"];
const VALID_CATEGORIES: PaymentCategory[] = [
  "Court Booking",
  "Tournament Entry",
  "Membership",
  "Pro Shop",
  "Lesson",
];

function hoursAgoIso(hours: number): string {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

function createInitialPayments(): Payment[] {
  return [
    {
      id: "pay-1001",
      reference: "INV-2026-1001",
      payerName: "Maya Lin",
      payerEmail: "maya.lin@example.com",
      category: "Court Booking",
      description: "Center Court 1 — Doubles (18:00 - 19:30)",
      amount: 54,
      method: "Card",
      status: "PAID",
      paidAt: hoursAgoIso(2),
      createdAt: hoursAgoIso(3),
      notes: "Paid at front desk terminal",
    },
    {
      id: "pay-1002",
      reference: "INV-2026-1002",
      payerName: "Jordan Vance",
      payerEmail: "jordan.v@example.com",
      category: "Tournament Entry",
      description: "DinkClub Winter Classic — 4.0 Doubles Team",
      amount: 45,
      method: "Card",
      status: "PAID",
      paidAt: hoursAgoIso(6),
      createdAt: hoursAgoIso(6),
    },
    {
      id: "pay-1003",
      reference: "INV-2026-1003",
      payerName: "Elena Rostova",
      payerEmail: "elena.r@example.com",
      category: "Membership",
      description: "Monthly Unlimited Indoor Pass",
      amount: 149,
      method: "Bank Transfer",
      status: "PENDING",
      paidAt: null,
      createdAt: hoursAgoIso(12),
      notes: "Awaiting ACH settlement",
    },
    {
      id: "pay-1004",
      reference: "INV-2026-1004",
      payerName: "Marcus Cole",
      payerEmail: "marcus.cole@example.com",
      category: "Pro Shop",
      description: "Carbon Pro Paddle + 6 Outdoor Balls",
      amount: 168.5,
      method: "Club Credit",
      status: "PAID",
      paidAt: hoursAgoIso(18),
      createdAt: hoursAgoIso(18),
    },
    {
      id: "pay-1005",
      reference: "INV-2026-1005",
      payerName: "Priya Nair",
      payerEmail: "priya.nair@example.com",
      category: "Lesson",
      description: "Private 1-on-1 Third-Shot Drop Clinic",
      amount: 85,
      method: "Card",
      status: "FAILED",
      paidAt: null,
      createdAt: hoursAgoIso(24),
      notes: "Card declined — follow up before next session",
    },
    {
      id: "pay-1006",
      reference: "INV-2026-1006",
      payerName: "Devon Brooks",
      payerEmail: "devon.b@example.com",
      category: "Court Booking",
      description: "Indoor Arena A — Rainout Cancellation",
      amount: 40,
      method: "Card",
      status: "REFUNDED",
      paidAt: hoursAgoIso(48),
      createdAt: hoursAgoIso(50),
      notes: "Full refund issued",
    },
    {
      id: "pay-1007",
      reference: "INV-2026-1007",
      payerName: "Chloe Park",
      payerEmail: "chloe.park@example.com",
      category: "Court Booking",
      description: "Sunset Court 3 — Open Play (2 hrs)",
      amount: 36,
      method: "Cash",
      status: "PENDING",
      paidAt: null,
      createdAt: hoursAgoIso(1),
      notes: "Pay on arrival",
    },
  ];
}

interface PaymentsStoreState {
  payments: Payment[];
  nextSeq: number;
}

const globalForPayments = globalThis as unknown as {
  __pickleballPaymentsStore?: PaymentsStoreState;
};

function getStore(): PaymentsStoreState {
  if (!globalForPayments.__pickleballPaymentsStore) {
    globalForPayments.__pickleballPaymentsStore = {
      payments: createInitialPayments(),
      nextSeq: 1008,
    };
  }
  return globalForPayments.__pickleballPaymentsStore;
}

export function resetPaymentsStore(): void {
  globalForPayments.__pickleballPaymentsStore = {
    payments: createInitialPayments(),
    nextSeq: 1008,
  };
}

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

export function listPayments(filters?: PaymentFilters): Payment[] {
  const { payments } = getStore();
  const search = filters?.search?.trim().toLowerCase() ?? "";
  const status = filters?.status && filters.status !== "ALL" ? filters.status : undefined;
  const method = filters?.method && filters.method !== "ALL" ? filters.method : undefined;
  const category =
    filters?.category && filters.category !== "ALL" ? filters.category : undefined;

  return payments
    .filter((item) => {
      if (status && item.status !== status) return false;
      if (method && item.method !== method) return false;
      if (category && item.category !== category) return false;
      if (search) {
        const haystack = [
          item.reference,
          item.payerName,
          item.payerEmail,
          item.category,
          item.description,
          item.method,
          item.notes ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    })
    .map((item) => ({ ...item }));
}

export function getPaymentById(id: string): Payment {
  const found = getStore().payments.find((p) => p.id === id);
  if (!found) {
    throw new PaymentDomainError(`Payment "${id}" not found.`, 404);
  }
  return { ...found };
}

export function getPaymentKPIs(list?: Payment[]): PaymentKPIs {
  const source = list ?? getStore().payments;
  let totalRevenue = 0;
  let pendingAmount = 0;
  let refundedAmount = 0;
  let paidCount = 0;
  let pendingCount = 0;

  for (const p of source) {
    if (p.status === "PAID") {
      totalRevenue += p.amount;
      paidCount += 1;
    } else if (p.status === "PENDING") {
      pendingAmount += p.amount;
      pendingCount += 1;
    } else if (p.status === "REFUNDED") {
      refundedAmount += p.amount;
    }
  }

  const totalCount = source.length;
  const collectable = totalRevenue + pendingAmount;
  const collectionRatePercent =
    collectable > 0 ? Math.round((totalRevenue / collectable) * 100) : 100;

  return {
    totalRevenue: roundCurrency(totalRevenue),
    pendingAmount: roundCurrency(pendingAmount),
    refundedAmount: roundCurrency(refundedAmount),
    paidCount,
    pendingCount,
    totalCount,
    collectionRatePercent,
  };
}

export function createPayment(input: CreatePaymentInput): Payment {
  const payerName = typeof input.payerName === "string" ? input.payerName.trim() : "";
  const payerEmail = typeof input.payerEmail === "string" ? input.payerEmail.trim() : "";
  const description = typeof input.description === "string" ? input.description.trim() : "";
  const amount = Number(input.amount);
  const status: PaymentStatus = input.status ?? "PAID";

  if (!payerName) {
    throw new PaymentDomainError("Payer name is required.", 400);
  }
  if (!description) {
    throw new PaymentDomainError("Payment description is required.", 400);
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new PaymentDomainError("Amount must be greater than zero.", 400);
  }
  if (!VALID_CATEGORIES.includes(input.category)) {
    throw new PaymentDomainError("Invalid payment category.", 400);
  }
  if (!VALID_METHODS.includes(input.method)) {
    throw new PaymentDomainError("Invalid payment method.", 400);
  }
  if (!VALID_STATUSES.includes(status)) {
    throw new PaymentDomainError("Invalid payment status.", 400);
  }

  const store = getStore();
  const seq = store.nextSeq++;
  const now = new Date().toISOString();

  const payment: Payment = {
    id: `pay-${seq}`,
    reference: `INV-${new Date().getFullYear()}-${seq}`,
    payerName,
    payerEmail,
    category: input.category,
    description,
    amount: roundCurrency(amount),
    method: input.method,
    status,
    paidAt: status === "PAID" ? now : null,
    createdAt: now,
    notes: input.notes?.trim() || undefined,
  };

  store.payments.unshift(payment);
  return { ...payment };
}

export function updatePayment(id: string, input: UpdatePaymentInput): Payment {
  const store = getStore();
  const idx = store.payments.findIndex((p) => p.id === id);
  if (idx === -1) {
    throw new PaymentDomainError(`Payment "${id}" not found.`, 404);
  }

  const current = store.payments[idx];
  const next: Payment = { ...current };

  if (input.payerName !== undefined) {
    const trimmed = input.payerName.trim();
    if (!trimmed) throw new PaymentDomainError("Payer name cannot be empty.", 400);
    next.payerName = trimmed;
  }
  if (input.payerEmail !== undefined) {
    next.payerEmail = input.payerEmail.trim();
  }
  if (input.description !== undefined) {
    const trimmed = input.description.trim();
    if (!trimmed) throw new PaymentDomainError("Description cannot be empty.", 400);
    next.description = trimmed;
  }
  if (input.amount !== undefined) {
    const amount = Number(input.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new PaymentDomainError("Amount must be greater than zero.", 400);
    }
    next.amount = roundCurrency(amount);
  }
  if (input.category !== undefined) {
    if (!VALID_CATEGORIES.includes(input.category)) {
      throw new PaymentDomainError("Invalid payment category.", 400);
    }
    next.category = input.category;
  }
  if (input.method !== undefined) {
    if (!VALID_METHODS.includes(input.method)) {
      throw new PaymentDomainError("Invalid payment method.", 400);
    }
    next.method = input.method;
  }
  if (input.status !== undefined) {
    if (!VALID_STATUSES.includes(input.status)) {
      throw new PaymentDomainError("Invalid payment status.", 400);
    }
    next.status = input.status;
    if (input.status === "PAID" && !next.paidAt) {
      next.paidAt = new Date().toISOString();
    } else if (input.status === "PENDING" || input.status === "FAILED") {
      next.paidAt = null;
    }
  }
  if (input.notes !== undefined) {
    next.notes = input.notes.trim() || undefined;
  }

  store.payments[idx] = next;
  return { ...next };
}

export function deletePayment(id: string): { deletedId: string } {
  const store = getStore();
  const idx = store.payments.findIndex((p) => p.id === id);
  if (idx === -1) {
    throw new PaymentDomainError(`Payment "${id}" not found.`, 404);
  }
  store.payments.splice(idx, 1);
  return { deletedId: id };
}
