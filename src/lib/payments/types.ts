export type PaymentStatus = "PAID" | "PENDING" | "FAILED" | "REFUNDED";

export type PaymentMethod = "Card" | "Cash" | "Club Credit" | "Bank Transfer";

export type PaymentCategory =
  | "Court Booking"
  | "Tournament Entry"
  | "Membership"
  | "Pro Shop"
  | "Lesson";

export interface Payment {
  id: string;
  reference: string;
  payerName: string;
  payerEmail: string;
  category: PaymentCategory;
  description: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  paidAt: string | null;
  createdAt: string;
  notes?: string;
}

export interface PaymentKPIs {
  totalRevenue: number;
  pendingAmount: number;
  refundedAmount: number;
  paidCount: number;
  pendingCount: number;
  totalCount: number;
  collectionRatePercent: number;
}

export interface PaymentFilters {
  search?: string;
  status?: string;
  method?: string;
  category?: string;
}

export interface CreatePaymentInput {
  payerName: string;
  payerEmail?: string;
  category: PaymentCategory;
  description: string;
  amount: number;
  method: PaymentMethod;
  status?: PaymentStatus;
  notes?: string;
}

export interface UpdatePaymentInput {
  payerName?: string;
  payerEmail?: string;
  category?: PaymentCategory;
  description?: string;
  amount?: number;
  method?: PaymentMethod;
  status?: PaymentStatus;
  notes?: string;
}
