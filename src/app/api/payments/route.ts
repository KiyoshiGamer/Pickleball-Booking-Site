import { NextResponse } from "next/server";
import {
  createPayment,
  getPaymentKPIs,
  listPayments,
  PaymentDomainError,
} from "@/lib/payments/store";

function handleApiError(err: unknown, fallbackMessage: string) {
  if (err instanceof PaymentDomainError) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: err.statusCode }
    );
  }
  const message =
    err instanceof Error && err.message ? err.message : fallbackMessage;
  return NextResponse.json({ success: false, error: message }, { status: 500 });
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") ?? undefined;
    const status = searchParams.get("status") ?? undefined;
    const method = searchParams.get("method") ?? undefined;
    const category = searchParams.get("category") ?? undefined;

    const payments = listPayments({ search, status, method, category });
    const kpis = getPaymentKPIs();
    return NextResponse.json({ success: true, payments, kpis });
  } catch (err) {
    return handleApiError(err, "Failed to fetch payments.");
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const payment = createPayment(body);
    return NextResponse.json({ success: true, payment }, { status: 201 });
  } catch (err) {
    return handleApiError(err, "Failed to create payment.");
  }
}
