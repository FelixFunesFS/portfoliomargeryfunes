export type BillingCadence = 'once' | 'monthly' | 'yearly';

/** Recurring billing always creates a real customer subscription, never a checkout link. */
export function billingWorkflow(draft: { cadence: string; save_card: boolean }) {
  if (draft.cadence === 'once') return { action: 'create_invoice', label: 'Create Square draft', kind: 'One-time invoice' };
  return { action: 'activate_subscription', label: 'Create subscription', kind: 'Recurring subscription' };
}

export function cadencePatch(cadence: BillingCadence) {
  return cadence === 'once' ? { cadence } : { cadence, card_enabled: true, ach_enabled: false, save_card: false };
}