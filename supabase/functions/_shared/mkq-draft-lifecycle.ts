/** Portal trash never mutates Square or erases live billing evidence. */
export function trashBlocker(record: {status:string;square_order_id?:string|null;square_invoice_id?:string|null;square_subscription_id?:string|null}, isEdit:boolean):string|null {
 if(isEdit)return record.status==='draft'?null:'Only unapproved proposals can be deleted or restored.';
 if(record.square_subscription_id||record.square_invoice_id||record.square_order_id)return 'Square-linked billing is retained. Manage the live record in Square.';
 return ['draft','autopay_link'].includes(record.status)?null:'Only unused portal drafts can be deleted or restored.';
}
