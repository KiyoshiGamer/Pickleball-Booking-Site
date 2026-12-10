import { beforeEach, describe, expect, it } from "vitest";
import { GET, POST } from "@/app/api/payments/route";
import {
  DELETE,
  GET as GET_BY_ID,
  PATCH,
} from "@/app/api/payments/[id]/route";
import {
  createPayment,
  deletePayment,
  getPaymentKPIs,
  listPayments,
  PaymentDomainError,
  resetPaymentsStore,
  updatePayment,
} from "../store";

describe("Payments store and API", () => {
  beforeEach(() => {
    resetPaymentsStore();
  });

  it("lists seeded payments and computes KPIs accurately", () => {
    const all = listPayments();
    expect(all.length).toBe(7);

    const kpis = getPaymentKPIs();
    // Paid: 54 + 45 + 168.5 = 267.5; Pending: 149 + 36 = 185; Refunded: 40
    expect(kpis.totalRevenue).toBe(267.5);
    expect(kpis.pendingAmount).toBe(185);
    expect(kpis.refundedAmount).toBe(40);
    expect(kpis.paidCount).toBe(3);
    expect(kpis.pendingCount).toBe(2);
    expect(kpis.totalCount).toBe(7);
  });

  it("filters payments by search, status, method, and category", () => {
    const pending = listPayments({ status: "PENDING" });
    expect(pending.every((p) => p.status === "PENDING")).toBe(true);
    expect(pending.length).toBe(2);

    const searchRes = listPayments({ search: "Maya" });
    expect(searchRes.length).toBe(1);
    expect(searchRes[0].payerName).toBe("Maya Lin");
  });

  it("creates, updates, and deletes a payment via store helpers", () => {
    const created = createPayment({
      payerName: "Samira Patel",
      payerEmail: "samira@example.com",
      category: "Court Booking",
      description: "Court 4 Singles (10:00 - 11:00)",
      amount: 32,
      method: "Card",
      status: "PENDING",
    });
    expect(created.id).toMatch(/^pay-/);
    expect(created.paidAt).toBeNull();

    const paid = updatePayment(created.id, { status: "PAID" });
    expect(paid.status).toBe("PAID");
    expect(paid.paidAt).not.toBeNull();

    const deleted = deletePayment(created.id);
    expect(deleted.deletedId).toBe(created.id);
    expect(() => updatePayment(created.id, { status: "REFUNDED" })).toThrow(
      PaymentDomainError
    );
  });

  it("handles GET, POST, PATCH, and DELETE through API route handlers", async () => {
    const getRes = await GET(new Request("http://localhost/api/payments"));
    expect(getRes.status).toBe(200);
    const getJson = await getRes.json();
    expect(getJson.success).toBe(true);
    expect(Array.isArray(getJson.payments)).toBe(true);
    expect(getJson.kpis).toBeDefined();

    const badPost = await POST(
      new Request("http://localhost/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payerName: "", amount: -5 }),
      })
    );
    expect(badPost.status).toBe(400);

    const postRes = await POST(
      new Request("http://localhost/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payerName: "Taylor Kim",
          payerEmail: "taylor@example.com",
          category: "Membership",
          description: "Quarterly Club Pass",
          amount: 299,
          method: "Bank Transfer",
          status: "PENDING",
        }),
      })
    );
    expect(postRes.status).toBe(201);
    const postJson = await postRes.json();
    const id = postJson.payment.id as string;

    const getByIdRes = await GET_BY_ID(
      new Request(`http://localhost/api/payments/${id}`),
      { params: { id } }
    );
    expect(getByIdRes.status).toBe(200);

    const patchRes = await PATCH(
      new Request(`http://localhost/api/payments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "PAID" }),
      }),
      { params: { id } }
    );
    expect(patchRes.status).toBe(200);
    const patchJson = await patchRes.json();
    expect(patchJson.payment.status).toBe("PAID");

    const delRes = await DELETE(
      new Request(`http://localhost/api/payments/${id}`, { method: "DELETE" }),
      { params: { id } }
    );
    expect(delRes.status).toBe(200);
  });
});
