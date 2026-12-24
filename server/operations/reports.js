// All currency values are integer paise. Sales and bank receipts have
// different dates; don't confuse turnover with money received.
import { BusinessError } from "./errors.js";

function validDay(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new BusinessError("Use YYYY-MM-DD dates");
  const time = Date.parse(value + "T00:00:00Z");
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== value) throw new BusinessError("Invalid report date");
  return time;
}

export function reportRange(from, to) {
  const start = validDay(from), end = validDay(to);
  if (end < start || end - start > 365 * 86400000) throw new BusinessError("Select a range of 1–366 days");
  // Business is in Assam. SQLite CURRENT_TIMESTAMP is UTC.
  const utc = ms => new Date(ms - 19800000).toISOString().slice(0, 19).replace("T", " ");
  return { from, to, startUtc: utc(start), endUtc: utc(end + 86400000) };
}

export function salesReport(store, from, to) {
  const {startUtc, endUtc} = reportRange(from, to);
  // Independent pre-aggregation prevents multiplying amounts when an invoice
  // has multiple products and receipts. Voided sales never count as revenue.
  const sales = store.all(`SELECT date(created_at, '+330 minutes') AS day,
    COUNT(*) AS invoices, SUM(total_paise) AS sales_paise
    FROM invoices WHERE status='ISSUED' AND created_at>=? AND created_at<?
    GROUP BY day ORDER BY day`, startUtc, endUtc);
  const receipts = store.all(`SELECT received_on AS day, COUNT(*) AS receipts,
    SUM(CASE WHEN invoice_id IS NOT NULL THEN amount_paise ELSE 0 END) AS matched_paise,
    SUM(CASE WHEN invoice_id IS NULL THEN amount_paise ELSE 0 END) AS unmatched_paise
    FROM receipts WHERE received_on>=? AND received_on<=? GROUP BY day ORDER BY day`, from, to);
  const days = new Map();
  const empty = day => ({day,invoices:0,sales_paise:0,receipts:0,matched_paise:0,unmatched_paise:0});
  for (const row of sales) days.set(row.day,{...empty(row.day),...row});
  for (const row of receipts) days.set(row.day,{...(days.get(row.day)||empty(row.day)),...row});
  const daily = [...days.values()].sort((a,b)=>a.day.localeCompare(b.day));
  const totals = daily.reduce((sum,row)=>{
    for (const key of Object.keys(sum)) sum[key]+=row[key];
    return sum;
  },{invoices:0,sales_paise:0,receipts:0,matched_paise:0,unmatched_paise:0});
  const products = store.all(`SELECT l.sku, MAX(l.name) AS name, SUM(l.quantity) AS units,
    SUM(l.unit_paise*l.quantity) AS sales_paise
    FROM invoices i JOIN invoice_lines l ON l.invoice_id=i.id
    WHERE i.status='ISSUED' AND i.created_at>=? AND i.created_at<?
    GROUP BY l.inventory_id,l.sku ORDER BY units DESC,l.sku LIMIT 20`, startUtc,endUtc);
  return {from,to,totals,daily,products};
}

export function retailerBalances(store) {
  return store.all(`WITH paid AS (
    SELECT invoice_id,SUM(amount_paise) AS amount FROM receipts
    WHERE invoice_id IS NOT NULL GROUP BY invoice_id
  )
  SELECT c.id,c.name,c.phone,COUNT(i.id) AS invoices,
    COALESCE(SUM(i.total_paise),0) AS sales_paise,
    COALESCE(SUM(p.amount),0) AS paid_paise,
    COALESCE(SUM(i.total_paise-COALESCE(p.amount,0)),0) AS due_paise
  FROM customers c LEFT JOIN invoices i ON i.customer_id=c.id AND i.status='ISSUED'
  LEFT JOIN paid p ON p.invoice_id=i.id
  GROUP BY c.id ORDER BY due_paise DESC,c.name,c.id`);
}
