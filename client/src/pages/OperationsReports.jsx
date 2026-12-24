import { useEffect, useState } from "react";
import { adminApi } from "../lib/api.js";
import { shopToday } from "../lib/shopDate.js";
import { downloadCsv } from "../lib/csvDownload.js";

import { formatPaise as money, rupeesForCsv as rupees } from "../lib/money.js";
function ReportTable({headers,rows,empty="No records to show."}) {
  return <div className="ops-scroll"><table className="ops-table"><thead><tr>{headers.map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
    <tbody>{rows.length?rows.map(({id,cells})=><tr key={id}>{cells.map((cell,i)=><td key={i}>{cell}</td>)}</tr>):<tr><td colSpan={headers.length}>{empty}</td></tr>}</tbody></table></div>;
}
export default function OperationsReports({inventory,onError}) {
  const [from,setFrom]=useState(()=>shopToday().slice(0,8)+"01");
  const [to,setTo]=useState(shopToday);
  const [report,setReport]=useState(null),[retailers,setRetailers]=useState([]);
  const [search,setSearch]=useState(""),[onlyDue,setOnlyDue]=useState(true);
  const [busy,setBusy]=useState(false),[error,setError]=useState("");
  async function load(start=from,end=to) {
    setBusy(true);setError("");
    try {
      const [sales,customers]=await Promise.all([
        adminApi("/reports/sales?"+new URLSearchParams({from:start,to:end})),
        adminApi("/reports/retailers")
      ]);
      setReport(sales);setRetailers(customers);
    } catch(e) {
      setError(e.message||"Unable to load reports");
      if(e.status===401)onError(e);
    } finally {setBusy(false)}
  }
  useEffect(()=>{load()},[]);
  const low=inventory.filter(i=>i.qty<=i.reorder_level).sort((a,b)=>a.qty-b.qty||a.name.localeCompare(b.name));
  const filtered=retailers.filter(r=>(!onlyDue||r.due_paise>0)&&(r.name+" "+r.phone).toLowerCase().includes(search.trim().toLowerCase()));
  const totals=report?.totals;
  return <div className="ops-reports">
    <section className="ops-card">
      <h2>Daily business report</h2><p>Understand turnover and verified incoming payments separately. Dates are India time; cancelled sales are excluded. This is not a profit or GST report.</p>
      <form className="ops-row" onSubmit={e=>{e.preventDefault();load()}}>
        <label className="ops-field">From<input type="date" required value={from} max={to} onChange={e=>setFrom(e.target.value)}/></label>
        <label className="ops-field">To<input type="date" required value={to} min={from} onChange={e=>setTo(e.target.value)}/></label>
        <button className="ops-primary" disabled={busy}> {busy?"Loading…":"Apply date range"}</button>
      </form>
      <div className="ops-links"><button disabled={busy} onClick={()=>{const d=shopToday();setFrom(d);setTo(d);load(d,d)}}>Today</button><button disabled={busy} onClick={()=>{const d=shopToday(),m=d.slice(0,8)+"01";setFrom(m);setTo(d);load(m,d)}}>This month</button></div>
      {error&&<p className="ops-error" role="alert">{error}</p>}
      {totals&&<>
        <p>Showing <strong>{report.from} to {report.to}</strong> (inclusive). Receipt matching reflects current allocations.</p>
        <div className="ops-stats">{[["Confirmed sales",money(totals.sales_paise)],["Sale records",totals.invoices],["Verified money received",money(totals.matched_paise+totals.unmatched_paise)],["Unmatched money received",money(totals.unmatched_paise)]].map(([label,value])=><div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
        <div className="ops-heading"><h3>Day-by-day breakdown</h3><button onClick={()=>downloadCsv("mahesh-daily-"+report.from+"-to-"+report.to+".csv",[["Date (IST)","Confirmed invoices","Sales INR","Matched receipts INR","Unmatched receipts INR"],...report.daily.map(d=>[d.day,d.invoices,rupees(d.sales_paise),rupees(d.matched_paise),rupees(d.unmatched_paise)])])}>Export daily CSV</button></div>
        <ReportTable headers={["Date","Sales","Invoices","Matched receipts","Unmatched receipts"]} rows={report.daily.map(d=>({id:d.day,cells:[d.day,money(d.sales_paise),d.invoices,money(d.matched_paise),money(d.unmatched_paise)]}))}/>
        <h3>Top 20 selling packs by units</h3><ReportTable headers={["SKU","Product","Units sold","Sales value"]} rows={report.products.map(p=>({id:p.sku,cells:[p.sku,p.name,p.units,money(p.sales_paise)]}))}/>
      </>}
    </section>
    <section className="ops-card"><div className="ops-heading"><h2>Retailer payment balances</h2><button disabled={!filtered.length} onClick={()=>downloadCsv("mahesh-retailer-balances.csv",[["Retailer","Phone","Invoices","Sales INR","Paid INR","Due INR"],...filtered.map(r=>[r.name,r.phone,r.invoices,rupees(r.sales_paise),rupees(r.paid_paise),rupees(r.due_paise)])])}>Export displayed balances</button></div>
      <p>All-time current balances, not restricted to the date range above. Unmatched receipts are not applied to a retailer until verified.</p>
      <div className="ops-row"><label className="ops-field">Find a retailer<input type="search" placeholder="Name or phone" value={search} onChange={e=>setSearch(e.target.value)}/></label><label className="ops-check"><input type="checkbox" checked={onlyDue} onChange={e=>setOnlyDue(e.target.checked)}/> Outstanding only</label></div>
      <p><strong>Total outstanding: {money(retailers.reduce((n,r)=>n+r.due_paise,0))}</strong></p>
      <ReportTable headers={["Retailer","Phone","Sales","Paid","Due"]} rows={filtered.map(r=>({id:r.id,cells:[r.name,r.phone,money(r.sales_paise),money(r.paid_paise),money(r.due_paise)]}))} empty="No matching retailer balances."/>
    </section>
    <section className="ops-card"><div className="ops-heading"><h2>Reorder watchlist</h2><button disabled={!low.length} onClick={()=>downloadCsv("mahesh-reorder-watchlist.csv",[["SKU","Product","Stock","Reorder threshold"],...low.map(i=>[i.sku,i.name,i.qty,i.reorder_level])])}>Export reorder CSV</button></div><p>Registered stock at or below the item's reorder threshold. Check supplier pack sizes before ordering. Unconfigured catalogue packs are not included.</p>
      <ReportTable headers={["SKU","Product","Stock","Threshold","Status"]} rows={low.map(i=>({id:i.id,cells:[i.sku,i.name,i.qty,i.reorder_level,i.qty===0?"Sold out":"Low stock"]}))}/>
    </section>
  </div>;
}
