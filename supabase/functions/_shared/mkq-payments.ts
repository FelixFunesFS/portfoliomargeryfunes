type Money = { amount: number; currency: string };

export type SquarePayment = {
  id: string;
  location_id: string;
  order_id?: string;
  customer_id?: string;
  status: string;
  source_type?: string;
  total_money?: Money;
  amount_money?: Money;
  refunded_money?: Money;
  receipt_url?: string;
  note?: string;
  created_at?: string;
  updated_at?: string;
};

const safeAmount = (money?: Money) => money && Number.isSafeInteger(money.amount) && money.amount >= 0 ? money.amount : null;

/** Keep only reporting fields; never persist card, bank, wallet, or buyer tokens. */
export function paymentRecord(payment: SquarePayment, clientId: string | null) {
  const total = payment.total_money ?? payment.amount_money;
  return {
    id: payment.id,
    client_id: clientId,
    location_id: payment.location_id,
    order_id: payment.order_id ?? null,
    status: payment.status,
    source_type: payment.source_type ?? '',
    currency: total?.currency ?? null,
    amount_cents: safeAmount(total),
    refunded_cents: safeAmount(payment.refunded_money) ?? 0,
    receipt_url: payment.receipt_url ?? null,
    note: payment.note ?? '',
    created_at: payment.created_at ?? null,
    updated_at: payment.updated_at ?? null,
    synced_at: new Date().toISOString(),
  };
}
