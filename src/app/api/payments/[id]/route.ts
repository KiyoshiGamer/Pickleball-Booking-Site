import { NextResponse } from "next/server";
import {
  deletePayment,
  getPaymentById,
  PaymentDomainError,
  updatePayment,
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

export async function GET(
  _req: Request,
  context: { params: { id: string } }
) {
  try {
    const payment = getPaymentById(context.params.id);
    return NextResponse.json({ success: true, payment });
  } catch (err) {
    return handleApiError(err, "Failed to fetch payment.");
  }
}

export async function PATCH(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const payment = updatePayment(context.params.id, body);
    return NextResponse.json({ success: true, payment });
  } catch (err) {
    return handleApiError(err, "Failed to update payment.");
  }
}

export async function DELETE(
  _req: Request,
  context: { params: { id: string } }
) {
  try {
    const result = deletePayment(context.params.id);
    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    return handleApiError(err, "Failed to delete payment.");
  }
}
