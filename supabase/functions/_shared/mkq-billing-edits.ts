export type EditKind = 'invoice' | 'subscription';
export type EditValues = { title: string; notes: string; due_date: string; payment_uid: string; card_enabled: boolean; ach_enabled: boolean; save_card: boolean; amount_cents: number | null; tax_percent: number; tax_confirmed: boolean };
export type EditOriginal = { version: number; status: string; values: EditValues; amount_editable: boolean; currency: string; label: string; payment_dates: { uid: string; due_date: string; label: string }[]; has_saved_card: boolean };
export const invoiceEditable = (status: string) => ['DRAFT', 'SCHEDULED', 'UNPAID', 'PARTIALLY_PAID'].includes(status);
export function editBlocker(kind: EditKind, original: EditOriginal, values: EditValues): string | null {
  if (kind === 'invoice') {
    if (!invoiceEditable(original.status)) return 'Square does not allow edits in this invoice status.';
    if (!values.card_enabled && !values.ach_enabled) return 'Enable at least one payment method.';
    if (values.due_date && !original.payment_dates.some(p => p.uid === values.payment_uid)) return 'Choose an existing payment installment.';
    if (values.amount_cents !== original.values.amount_cents || values.tax_percent !== original.values.tax_percent) return 'Invoice line items and tax must be edited in Square.';
  } else {
    if (!['ACTIVE', 'PAUSED'].includes(original.status)) return 'Only active or paused subscriptions can be edited.';
    if (!values.tax_confirmed) return 'Confirm the subscription tax rate before approval.';
    if (values.amount_cents !== original.values.amount_cents && !original.amount_editable) return 'This itemized subscription’s price must be edited in Square.';
    if (values.amount_cents !== original.values.amount_cents && (values.amount_cents === null || !Number.isSafeInteger(values.amount_cents) || values.amount_cents < 1)) return 'Enter a positive subscription amount in cents.';
  }
  return null;
}
export function squareEditPayload(kind: EditKind, original: EditOriginal, values: EditValues, id: string) {
  const blocked = editBlocker(kind, original, values);
  if (blocked) throw new Error(blocked);
  if (kind === 'invoice') return { idempotency_key: `edit-${id}`, invoice: { version: original.version, title: values.title, description: values.notes, ...(values.due_date ? { payment_requests: [{ uid: values.payment_uid, due_date: values.due_date }] } : {}), accepted_payment_methods: { card: values.card_enabled, bank_account: values.ach_enabled }, store_payment_method_enabled: values.save_card } };
  return { idempotency_key: `edit-${id}`, subscription: { version: original.version, tax_percentage: String(values.tax_percent), ...(values.amount_cents !== original.values.amount_cents ? { price_override_money: { amount: values.amount_cents, currency: original.currency } } : {}) } };
}