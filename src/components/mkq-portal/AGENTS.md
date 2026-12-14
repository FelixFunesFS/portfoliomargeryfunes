# Portal architecture

- Cache imported Square invoices and subscriptions in owner-only tables, refresh on explicit request, preserve provider amounts/status, and distinguish number-inferred invoice series from verified subscription links, so portal defaults cannot misrepresent or change live billing.
- Cache completed direct Square payments without tender details, subtract refunds, and exclude payments whose order belongs to an imported invoice, so sales reporting captures non-invoice revenue without double-counting.
- Register reviewed workspace projects by unique source project ID with verified custom URLs and evidenced scopes; leave unknown contacts, fees, and addresses unconfirmed, so repeated inventory work cannot create duplicate projects or guessed billing.

- Edit invoice metadata, existing installment dates, and supported payment options through sparse Square updates; keep invoice amounts/taxes and recurring schedules in Square, so historical totals and payment allocations cannot be silently rewritten.
- Edit only STATIC subscription price overrides and tax rates, preserve cadence/card authorization, and warn that existing saved-card authorization applies to future bills; reject stale versions and claim each approval once to avoid duplicate actions.
- Store imported billing edits in owner-scoped proposals separate from live records and approve only saved proposals, so AI and draft saves never change Square.

- Store draft standard prices and fixed line discounts separately in integer cents; use explicit Square order discounts for invoices and RELATIVE subscriptions backed by DRAFT order templates containing every service catalog variation, so recurring bills retain itemized pricing and discounts.

- Confirm Square actions in a locked Radix dialog with local feedback, so outcomes stay visible.
- Preserve tax verification until rate or treatment changes; save explicit dialog verification before a Square action, so retries do not demand repeated approval or bypass server checks.
- Create recurring billing directly under the Square customer with the Subscriptions API; do not generate checkout links or attach saved cards implicitly, so owner approval creates the requested subscription without implying customer autopay authorization.
- Present one-time invoices and recurring subscriptions as the two billing types; use explicit recurring collection choices and shared action routing without converting existing invoice series, so simplifying the desk cannot change billing or imply unauthorized autopay.
- Soft-delete unused portal drafts and pending edit proposals into recoverable Trash, block Square-linked/in-flight records, and reuse one owner-scoped pending proposal per Square record with a partial unique index, so cleanup and repeat opens cannot erase live evidence or accumulate duplicates.
- Keep project delivery reviews owner-only and source-backed, distinguish manifest-only installation from offline PWAs, and attach Square records only through explicit project links, so PRD gaps and client-level billing guesses cannot be presented as verified delivery facts.
