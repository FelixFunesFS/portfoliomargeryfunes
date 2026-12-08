export type BillingCadence = 'once' | 'monthly' | 'yearly';

/** Both recurring collection choices create subscriptions, but autopay requires client consent. */
export function billingWorkflow(draft: { cadence: string; save_card: boolean }) {
  if (draft.cadence === 'once') return { action: 'create_invoice', label: 'Create Square draft', kind: 'One-time invoice' };
  if (draft.save_card) return { action: 'create_autopay_link', label: 'Set up subscription autopay', kind: 'Recurring subscription' };
  return { action: 'activate_subscription', label: 'Create subscription', kind: 'Recurring subscription' };
}

export function cadencePatch(cadence: BillingCadence) {
  return cadence === 'once' ? { cadence } : { cadence, card_enabled: true, ach_enabled: false };
}