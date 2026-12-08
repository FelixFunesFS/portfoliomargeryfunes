# Portal architecture

- Cache imported Square invoices and subscriptions in owner-only tables, refresh on explicit request, preserve provider amounts/status, and distinguish number-inferred invoice series from verified subscription links, so portal defaults cannot misrepresent or change live billing.
- Register reviewed workspace projects by unique source project ID with verified custom URLs and evidenced scopes; leave unknown contacts, fees, and addresses unconfirmed, so repeated inventory work cannot create duplicate projects or guessed billing.
