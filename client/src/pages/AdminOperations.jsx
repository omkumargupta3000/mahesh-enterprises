import { useEffect, useState } from "react";
import { Link,useLocation,useNavigate } from "react-router-dom";
import { API_BASE,adminApi } from "../lib/api.js";
import "./operations.css";
const fmt=n=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"}).format((n||0)/100);
const today=()=>new Date().toISOString().slice(0,10);
const emptyItem={sku:"",name:"",catalogId:"",unitPrice:"",quantity:"0",reorderLevel:"5"};
const blankLine={inventoryId:"",quantity:"1",unitPrice:""};
const emptyInvoice={name:"",phone:"",enquiryRef:"",lines:[{...blankLine}]};
const emptyReceipt=()=>({bankRef:"",amount:"",receivedOn:today(),invoiceNumber:""});
function Field({label,children}){return <label className="ops-field">{label}{children}</label>}
function Table({headers,children}){return <div className="ops-scroll"><table className="ops-table"><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>}
function Empty({cols}){return <tr><td colSpan={cols}>No records yet.</td></tr>}
function downloadCsv(filename,rows){
  const encode=v=>{let s=String(v??"");if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
  const blob=new Blob([rows.map(r=>r.map(encode).join(",")).join("\r\n")],{type:"text/csv"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function AdminOperations(){
  const navigate=useNavigate(),location=useLocation();
  const enq=location.state?.enquiry;
  const [tab,setTab]=useState(enq?"invoices":"inventory");
  const [summary,setSummary]=useState({}),[inventory,setInventory]=useState([]),[invoices,setInvoices]=useState([]),[receipts,setReceipts]=useState([]),[audit,setAudit]=useState([]),[movements,setMovements]=useState([]),[catalog,setCatalog]=useState([]);
  const [item,setItem]=useState(emptyItem),[adjust,setAdjust]=useState({id:"",delta:"",reason:""});
  const [invoice,setInvoice]=useState(enq?{...emptyInvoice,name:enq.name||"",phone:enq.phone||"",enquiryRef:enq.id||""}:emptyInvoice),[requestKey,setRequestKey]=useState(null),[frozenPayload,setFrozenPayload]=useState(null);
  const [receipt,setReceipt]=useState(emptyReceipt),[allocation,setAllocation]=useState({}),[detail,setDetail]=useState(null);
  const [csvText,setCsvText]=useState(""),[importResult,setImportResult]=useState([]);
  const [feedback,setFeedback]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  const refresh=async()=>{
    const [s,i,o,r,a,m]=await Promise.all(["/summary","/inventory","/invoices","/receipts","/audit","/stock-history"].map(p=>adminApi(p)));
    setSummary(s);setInventory(i);setInvoices(o);setReceipts(r);setAudit(a);setMovements(m);
    setDetail(prev=>prev?{...prev,...(o.find(row=>row.id===prev.id)||{})}:prev);
  };
  const fail=e=>{if(e.status===401){localStorage.removeItem("adminToken");navigate("/admin-login");return}setError(e.message||"Unable to load operations");};
  useEffect(()=>{if(!localStorage.getItem("adminToken")){navigate("/admin-login");return;}refresh().catch(fail);fetch(API_BASE+"/api/products").then(r=>r.ok?r.json():[]).then(v=>setCatalog(Array.isArray(v)?v:[])).catch(()=>{});},[]);
  const work=(fn,message)=>async(e)=>{e?.preventDefault();if(busy)return;setBusy(true);setError("");setFeedback("");try{await fn();setFeedback(message);try{await refresh()}catch(refreshError){fail(refreshError);}}catch(ex){fail(ex)}finally{setBusy(false)}};
  const set=(setter,key)=>(e)=>setter(prev=>({...prev,[key]:e.target.value}));
  const setLine=(index,key,value)=>setInvoice(prev=>({...prev,lines:prev.lines.map((l,i)=>i===index?{...l,[key]:value}:l)}));
  const open=inventory.filter(i=>i.qty>0);
  const unpaid=invoices.filter(i=>i.status==="ISSUED"&&i.due_paise>0);
  const estimated=invoice.lines.reduce((sum,l)=>sum+Number(l.quantity||0)*Number(l.unitPrice||((inventory.find(i=>String(i.id)===String(l.inventoryId))?.unit_paise||0)/100))*100,0);
  const saveOrder=work(async()=>{
    const payload=frozenPayload||{...invoice,requestKey:requestKey||crypto.randomUUID()};
    setRequestKey(payload.requestKey);setFrozenPayload(payload);
    const result=await adminApi("/invoices",payload);setDetail(result);setInvoice({...emptyInvoice,lines:[{...blankLine}]});setFrozenPayload(null);setRequestKey(null);
  },"Invoice saved and stock updated.");
  const clearAttempt=()=>{setFrozenPayload(null);setRequestKey(null);setError("")};
  const saveReceipt=work(async()=>{await adminApi("/receipts",receipt);setReceipt(emptyReceipt())},"Receipt recorded. Review whether it was matched below.");
  return <main className="ops-page">
    <div className="ops-heading"><div><p className="ops-kicker">MAHESH ENTERPRISES / ADMIN</p><h1>Wholesale operations</h1><p>Manage stock, confirmed sales, outstanding balances and verified payment records.</p></div><div className="ops-links"><Link to="/admin">Catalogue & enquiries</Link><button onClick={work(refresh,"Updated.")} disabled={busy}>Refresh</button></div></div>
    <p className="ops-notice">This is an internal recordkeeping workspace. It does not charge customers, connect to a bank or issue GST tax invoices. Record only payments already verified by the business.</p>
    <div className="ops-stats">{[["Stock units",summary.units],["Low-stock SKUs",summary.low_stock],["Sales recorded",fmt(summary.sales_paise)],["Payment outstanding",fmt(summary.outstanding_paise)],["Unmatched receipts",fmt(summary.unmatched_paise)]].map(([title,v])=><div key={title}><span>{title}</span><strong>{v??"—"}</strong></div>)}</div>
    <nav className="ops-tabs">{[["inventory","Inventory"],["invoices","Wholesale sales"],["receipts","Payment reconciliation"],["audit","Audit trail"]].map(([key,label])=><button className={tab===key?"active":""} onClick={()=>setTab(key)} key={key}>{label}</button>)}</nav>
    {feedback&&<p className="ops-success" role="status">{feedback}</p>}{error&&<p className="ops-error" role="alert">{error}</p>}
    {tab==="inventory"&&<>
      <div className="ops-grid">
      <form className="ops-card" onSubmit={work(async()=>{await adminApi("/inventory",item);setItem(emptyItem)},"Inventory item saved.")}><h2>Register stock item</h2><p>Optionally link to an existing catalogue product. Stock and quoted wholesale prices are managed here.</p>
      <Field label="Catalogue product"><select value={item.catalogId} onChange={e=>{const p=catalog.find(v=>v._id===e.target.value);setItem(prev=>({...prev,catalogId:e.target.value,...(p?{name:p.name+(p.packSize?" · "+p.packSize:""),unitPrice:p.priceKind==="MRP"?"":String(p.price)}:{})}))}}><option value="">Manual item</option>{catalog.map(p=><option key={p._id} value={p._id}>{p.name}</option>)}</select></Field>
      <Field label="SKU"><input required value={item.sku} onChange={set(setItem,"sku")} placeholder="TOY-001"/></Field><Field label="Item name"><input required value={item.name} onChange={set(setItem,"name")}/></Field>
      <div className="ops-row"><Field label="Unit price (₹)"><input required type="number" min=".01" step=".01" value={item.unitPrice} onChange={set(setItem,"unitPrice")}/></Field><Field label="Opening quantity"><input required type="number" min="0" value={item.quantity} onChange={set(setItem,"quantity")}/></Field><Field label="Reorder level"><input required type="number" min="0" value={item.reorderLevel} onChange={set(setItem,"reorderLevel")}/></Field></div>
      <button className="ops-primary" disabled={busy}>Save item</button></form>
      <form className="ops-card" onSubmit={work(async()=>{await adminApi("/inventory/"+adjust.id+"/adjust",{delta:adjust.delta,reason:adjust.reason});setAdjust({id:"",delta:"",reason:""})},"Stock movement recorded.")}><h2>Adjust stock</h2><p>Use a positive number for incoming stock or a negative number for damage/physical-count corrections.</p>
      <Field label="Item"><select required value={adjust.id} onChange={set(setAdjust,"id")}><option value="">Select stock item</option>{inventory.map(i=><option key={i.id} value={i.id}>{i.sku} – {i.name} ({i.qty})</option>)}</select></Field>
      <Field label="Change in units"><input required type="number" value={adjust.delta} onChange={set(setAdjust,"delta")} placeholder="10 or -2"/></Field><Field label="Reason"><input required value={adjust.reason} onChange={set(setAdjust,"reason")} placeholder="Supplier delivery / stock count"/></Field><button className="ops-primary" disabled={busy}>Record movement</button></form></div>
      <section className="ops-card"><h2>Stock register</h2><Table headers={["SKU","Item","Price","In stock","Reorder threshold","Status"]}>{inventory.map(i=><tr key={i.id}><td>{i.sku}</td><td>{i.name}</td><td>{fmt(i.unit_paise)}</td><td>{i.qty}</td><td>{i.reorder_level}</td><td><span className={i.qty<=i.reorder_level?"ops-badge warning":"ops-badge"}>{i.qty<=i.reorder_level?"Reorder":"Available"}</span></td></tr>)}{!inventory.length&&<Empty cols={6}/>}</Table></section>
    </>}
    {tab==="invoices"&&<>
      <form className="ops-card" onSubmit={saveOrder}><h2>Confirm wholesale sale</h2><p>Issue an internal sale record after agreeing quantity and price with the customer. Stock is deducted atomically.</p>{enq&&<div className="ops-notice">From enquiry: {enq.description||"No additional message"}{enq.items?.length>0&&<p>{enq.items.map(i=>i.name+" × "+i.quantity).join(", ")}</p>}{enq.items?.length>0&&<button type="button" disabled={!!frozenPayload||busy} onClick={()=>{const lines=enq.items.map(i=>({inventoryId:String(inventory.find(p=>p.catalog_id===i.productId)?.id||""),quantity:String(i.quantity),unitPrice:""}));setInvoice(p=>({...p,lines}));}}>Load requested quantities</button>}</div>}
      <fieldset disabled={!!frozenPayload||busy}><div className="ops-row"><Field label="Customer / retailer"><input required value={invoice.name} onChange={set(setInvoice,"name")}/></Field><Field label="Phone"><input required value={invoice.phone} onChange={set(setInvoice,"phone")}/></Field><Field label="Enquiry reference (optional)"><input value={invoice.enquiryRef} onChange={set(setInvoice,"enquiryRef")}/></Field></div>
      {invoice.lines.map((l,index)=><div key={index} className="ops-line"><Field label="Stock item"><select required value={l.inventoryId} onChange={e=>setLine(index,"inventoryId",e.target.value)}><option value="">Choose product</option>{open.map(i=><option key={i.id} value={i.id}>{i.sku} – {i.name} (available {i.qty})</option>)}</select></Field><Field label="Quantity"><input required type="number" min="1" value={l.quantity} onChange={e=>setLine(index,"quantity",e.target.value)}/></Field><Field label="Price override (₹)"><input type="number" min=".01" step=".01" placeholder="Default price" value={l.unitPrice} onChange={e=>setLine(index,"unitPrice",e.target.value)}/></Field><button type="button" disabled={invoice.lines.length===1} onClick={()=>setInvoice(p=>({...p,lines:p.lines.filter((_,i)=>i!==index)}))}>Remove</button></div>)}
      <button type="button" onClick={()=>setInvoice(p=>({...p,lines:[...p.lines,{...blankLine}]}))}>+ Add line</button></fieldset>
      <div className="ops-foot"><strong>Estimated total: {fmt(Math.round(estimated))}</strong><button className="ops-primary" disabled={busy||!open.length}>{frozenPayload?"Retry same request":"Confirm and issue"}</button></div>
      {frozenPayload&&<div className="ops-notice">Unconfirmed submission. Retry the same request key to avoid duplicate sales. <button type="button" onClick={clearAttempt}>Edit a new attempt</button></div>}
      </form>
      <section className="ops-card"><div className="ops-heading"><h2>Recent sales</h2><button onClick={()=>downloadCsv("mahesh-receivables.csv",[["Invoice","Retailer","Status","Total INR","Paid INR","Outstanding INR"],...invoices.map(i=>[i.number,i.customer_name,i.status,i.total_paise/100,i.paid_paise/100,i.due_paise/100])])}>Export sales CSV</button></div><Table headers={["Number","Customer","Total","Paid","Outstanding","Status","Action"]}>{invoices.map(i=><tr key={i.id}><td>{i.number}</td><td>{i.customer_name}</td><td>{fmt(i.total_paise)}</td><td>{fmt(i.paid_paise)}</td><td>{fmt(i.due_paise)}</td><td>{i.status==="VOID"?"Void":i.due_paise===0?"Paid":i.paid_paise?"Partial":"Unpaid"}</td><td><button onClick={work(async()=>setDetail(await adminApi("/invoices/"+i.id)),"Sale record loaded.")}>View</button></td></tr>)}{!invoices.length&&<Empty cols={7}/>}</Table></section>
      {detail&&<section className="ops-card ops-print"><div className="ops-heading"><div><h2>{detail.number}</h2><p>{detail.customer_name} • {detail.customer_phone} • {detail.status}</p></div><button onClick={()=>setDetail(null)}>Close</button></div><Table headers={["SKU","Description","Qty","Unit price","Line total"]}>{detail.lines.map(l=><tr key={l.id}><td>{l.sku}</td><td>{l.name}</td><td>{l.quantity}</td><td>{fmt(l.unit_paise)}</td><td>{fmt(l.quantity*l.unit_paise)}</td></tr>)}</Table><p className="ops-total">Total {fmt(detail.total_paise)} | Paid {fmt(detail.paid_paise)} | Due {fmt(detail.due_paise)}</p><div className="ops-foot"><p>Internal sale record only — not a tax invoice.</p>{detail.status==="ISSUED"&&detail.paid_paise===0&&<button disabled={busy} onClick={()=>{if(window.confirm("Void this unpaid sale and restore its stock?"))work(async()=>setDetail(await adminApi("/invoices/"+detail.id+"/void",{})),"Sale voided and stock restored.")()}}>Void unpaid sale</button>}</div></section>}
    </>}
    {tab==="receipts"&&<>
      <form className="ops-card" onSubmit={saveReceipt}><h2>Record payment from bank statement</h2><p>Only enter transactions verified in the actual bank or UPI statement. A matching invoice number will allocate the receipt automatically if there is sufficient outstanding balance.</p><div className="ops-row"><Field label="Unique UTR / receipt reference"><input required value={receipt.bankRef} onChange={set(setReceipt,"bankRef")} placeholder="Bank transaction reference"/></Field><Field label="Amount paid (₹)"><input required type="number" min=".01" step=".01" value={receipt.amount} onChange={set(setReceipt,"amount")}/></Field><Field label="Payment date"><input required type="date" value={receipt.receivedOn} onChange={set(setReceipt,"receivedOn")}/></Field><Field label="Invoice number (if known)"><input value={receipt.invoiceNumber} onChange={set(setReceipt,"invoiceNumber")} placeholder="ME-..."/></Field></div><button disabled={busy} className="ops-primary">Record verified receipt</button></form>
      <form className="ops-card" onSubmit={work(async()=>{const r=await adminApi("/receipts/import",{csv:csvText});setImportResult(r.results)},"Import processed. Review each row result.")}><h2>Import verified statement CSV</h2><p>Use a simplified CSV containing only the verified incoming payment rows, not an entire private bank statement. Unknown invoice references remain unmatched.</p><button type="button" onClick={()=>downloadCsv("receipt-import-template.csv",[["bank_ref","amount","received_on","invoice_number"]])}>Download CSV template</button><Field label="Paste CSV or select a local file"><input type="file" accept=".csv,text/csv" onChange={async e=>{const f=e.target.files?.[0];if(f){if(f.size>100000){setError("CSV must be under 100 KB");return;}setCsvText(await f.text())}}}/><textarea required rows="5" value={csvText} onChange={e=>setCsvText(e.target.value)} placeholder={"bank_ref,amount,received_on,invoice_number\nUTR-123,500.00,2026-12-22,"}/></Field><button disabled={busy} className="ops-primary">Import verified payments</button>{importResult.length>0&&<Table headers={["Row","Reference","Result","Details"]}>{importResult.map(r=><tr key={r.row}><td>{r.row}</td><td>{r.reference||"—"}</td><td>{r.status}</td><td>{r.message||"—"}</td></tr>)}</Table>}</form>
      <section className="ops-card"><h2>Receipts & manual matching</h2><Table headers={["Reference","Amount","Date","Invoice / status","Manual match"]}>{receipts.map(r=><tr key={r.id}><td>{r.bank_ref}</td><td>{fmt(r.amount_paise)}</td><td>{r.received_on}</td><td>{r.invoice_number||<span className="ops-badge warning">Unmatched</span>}</td><td>{!r.invoice_id&&<div className="ops-match"><select value={allocation[r.id]||""} onChange={e=>setAllocation(prev=>({...prev,[r.id]:e.target.value}))}><option value="">Choose outstanding invoice</option>{unpaid.filter(i=>i.due_paise>=r.amount_paise).map(i=><option key={i.id} value={i.id}>{i.number} · {i.customer_name} · due {fmt(i.due_paise)}</option>)}</select><button disabled={busy||!allocation[r.id]} onClick={()=>work(()=>adminApi("/receipts/"+r.id+"/reconcile",{invoiceId:allocation[r.id]}),"Verified payment allocated.")()}>Match</button></div>}</td></tr>)}{!receipts.length&&<Empty cols={5}/>}</Table></section>
    </>}
    {tab==="audit"&&<>
      <section className="ops-card"><h2>Stock movement history</h2><Table headers={["Time","SKU","Change","Reason","Invoice","Actor"]}>{movements.map(m=><tr key={m.id}><td>{m.created_at}</td><td>{m.sku}</td><td>{m.delta>0?"+":""}{m.delta}</td><td>{m.reason}</td><td>{m.invoice_id??"—"}</td><td>{m.actor}</td></tr>)}{!movements.length&&<Empty cols={6}/>}</Table></section>
      <section className="ops-card"><h2>Recent audit events</h2><Table headers={["Time","Actor","Action","Detail"]}>{audit.map(a=><tr key={a.id}><td>{a.created_at}</td><td>{a.actor}</td><td>{a.action}</td><td>{a.detail}</td></tr>)}{!audit.length&&<Empty cols={4}/>}</Table></section></>}
    </main>;
}
export default AdminOperations;
