type TaxDetails = { tax_mode: string; tax_percent: number; tax_confirmed: boolean };

export function updateTaxVerification<T extends TaxDetails>(current: T, patch: Partial<T>): T {
  const next = { ...current, ...patch };
  if (next.tax_mode !== current.tax_mode || next.tax_percent !== current.tax_percent) next.tax_confirmed = false;
  return next;
}

export function aiTaxVerification(current: TaxDetails & { client_id: string }, proposed: Omit<TaxDetails, 'tax_confirmed'> & { client_id: string }) {
  return current.client_id === proposed.client_id && current.tax_confirmed && current.tax_mode === proposed.tax_mode && current.tax_percent === proposed.tax_percent;
}

export async function approveWithTax<T extends TaxDetails, R>(draft: T, verified: boolean, save: (draft: T) => Promise<void>, apply: () => Promise<R>) {
  if (!verified) throw new Error('Confirm the tax treatment and rate before continuing.');
  if (!draft.tax_confirmed) await save({ ...draft, tax_confirmed: true });
  return apply();
}