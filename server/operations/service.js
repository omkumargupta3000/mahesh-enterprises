import { createHash, randomUUID } from "node:crypto";
import { BusinessError } from "./errors.js";
import { salesReport, retailerBalances } from "./reports.js";
export { BusinessError };
const requireValue=(cond,msg,status)=>{if(!cond)throw new BusinessError(msg,status)};
function str(value,label,max=100,optional=false) {
  if(optional && (value==null || value==="")) return null;
  requireValue(typeof value==="string" && value.trim().length>0 && value.trim().length<=max, "Invalid "+label);
  return value.trim();
}
function whole(value,label,min=0,max=1000000) {
  const number=Number(value);
  requireValue((typeof value==="number" || (typeof value==="string" && /^-?\d+$/.test(value))) && Number.isSafeInteger(number) && number>=min && number<=max,"Invalid "+label);
  return number;
}
export function paise(value) {
  const v=String(value);
  requireValue(/^\d{1,8}(\.\d{1,2})?$/.test(v),"Enter an INR amount with at most two decimal places");
  const [a,b=""]=v.split(".");
  const n=Number(a)*100+Number(b.padEnd(2,"0"));
  requireValue(n>0,"Amount must be positive");
  return n;
}
function date(value) {
  const s=str(value,"payment date",10);
  requireValue(/^\d{4}-\d{2}-\d{2}$/.test(s),"Use YYYY-MM-DD for payment date");
  const d=new Date(s+"T00:00:00Z");
  requireValue(!Number.isNaN(d.getTime()) && d.toISOString().slice(0,10)===s,"Invalid payment date");
  return s;
}

// Matching behavior is pluggable. Exact references may auto-match; explicit
// selection is used by a staff member for unmatched bank records.
export class ReferenceMatchPolicy {
  find(store, receipt) { return receipt.invoice_hint ? store.get("SELECT id FROM invoices WHERE number=? AND status='ISSUED'",receipt.invoice_hint)?.id : null; }
}
export class ExplicitMatchPolicy {
  #invoiceId;
  constructor(invoiceId){ this.#invoiceId=invoiceId; }
  find(){ return this.#invoiceId; }
}

export class WholesaleService {
  #store;
  constructor(store){ this.#store=store; }
  #audit(actor,action,detail){this.#store.run("INSERT INTO audit(actor,action,detail) VALUES (?,?,?)",actor,action,detail)}
  #item(id){ return this.#store.get("SELECT * FROM inventory WHERE id=?",id) }
  #invoice(id) {
    return this.#store.get(`SELECT i.*,c.name AS customer_name,c.phone AS customer_phone,
      COALESCE((SELECT SUM(r.amount_paise) FROM receipts r WHERE r.invoice_id=i.id),0) AS paid_paise
      FROM invoices i JOIN customers c ON c.id=i.customer_id WHERE i.id=?`,id);
  }
  #movement(id,delta,reason,actor,invoiceId=null) {
    this.#store.run("INSERT INTO stock_movements(inventory_id,delta,reason,actor,invoice_id) VALUES (?,?,?,?,?)",id,delta,reason,actor,invoiceId);
  }
  listInventory(){return this.#store.all("SELECT * FROM inventory ORDER BY name")}
  catalogueAvailability(){
    return new Map(this.#store.all("SELECT catalog_id, CASE WHEN qty>0 THEN 'available' ELSE 'sold-out' END AS status FROM inventory WHERE catalog_id IS NOT NULL").map(r=>[r.catalog_id,r.status]));
  }
  #inventoryInput(input) {
    const catalogId=str(input.catalogId,"catalog link",80,true);
    const sku=(input.sku==null||input.sku==="")&&catalogId?"ME-"+createHash("sha256").update(catalogId).digest("hex").slice(0,16).toUpperCase():str(input.sku,"SKU",50).toUpperCase();
    return {sku,name:str(input.name,"item name",265),catalogId,quantity:whole(input.quantity,"opening quantity"),
      reorder:whole(input.reorderLevel,"reorder level"),price:input.unitPrice==null||input.unitPrice===""?null:paise(input.unitPrice)};
  }
  #assertNew(v){
    requireValue(!this.#store.get("SELECT id FROM inventory WHERE sku=? OR (catalog_id IS NOT NULL AND catalog_id=?)",v.sku,v.catalogId),"SKU or catalog link already exists: "+v.sku,409);
  }
  #insertInventory(v,actor){
    this.#assertNew(v);
    const id=Number(this.#store.run("INSERT INTO inventory(sku,catalog_id,name,unit_paise,qty,reorder_level) VALUES (?,?,?,?,?,?)",v.sku,v.catalogId,v.name,v.price,v.quantity,v.reorder).lastInsertRowid);
    if(v.quantity)this.#movement(id,v.quantity,"Opening stock",actor);
    this.#audit(actor,"Stock item created",v.sku);return this.#item(id);
  }
  addInventory(input,actor){const v=this.#inventoryInput(input);return this.#store.transaction(()=>this.#insertInventory(v,actor));}
  setupInventory(rows,actor,preview=true){
    requireValue(Array.isArray(rows)&&rows.length>0&&rows.length<=250,"Provide 1–250 completed stock rows");
    const prepared=rows.map(r=>this.#inventoryInput(r));const sku=new Set(),catalog=new Set();
    for(const v of prepared){requireValue(v.catalogId,"Catalogue link required");requireValue(!sku.has(v.sku)&&!catalog.has(v.catalogId),"Duplicate SKU or catalogue row: "+v.sku);sku.add(v.sku);catalog.add(v.catalogId);}
    const result=()=>{for(const v of prepared)this.#assertNew(v);return {count:prepared.length,items:preview?prepared:prepared.map(v=>this.#insertInventory(v,actor))};};
    return preview?result():this.#store.transaction(result);
  }
  updateInventory(id,input,actor){
    id=whole(id,"item ID",1);const price=paise(input.unitPrice),reorder=whole(input.reorderLevel,"reorder level"),reason=str(input.reason,"reason",150);
    return this.#store.transaction(()=>{
      const item=this.#item(id);requireValue(item,"Item not found",404);
      this.#store.run("UPDATE inventory SET unit_paise=?,reorder_level=? WHERE id=?",price,reorder,id);
      this.#audit(actor,"Inventory pricing updated",`${item.sku}: price ${item.unit_paise==null?"not set":"₹"+(item.unit_paise/100).toFixed(2)} → ₹${(price/100).toFixed(2)}; reorder ${item.reorder_level} → ${reorder}; ${reason}`);
      return this.#item(id);
    });
  }
  adjustStock(id,input,actor){
    id=whole(id,"item ID",1);
    const delta=whole(input.delta,"stock change",-1000000,1000000), reason=str(input.reason,"reason",150);
    requireValue(delta!==0,"Stock adjustment cannot be zero");
    return this.#store.transaction(()=>{
      requireValue(this.#item(id),"Item not found",404);
      const result=this.#store.run("UPDATE inventory SET qty=qty+? WHERE id=? AND qty+?>=0 AND qty+?<=1000000",delta,id,delta,delta);
      requireValue(result.changes===1,"Stock adjustment would exceed quantity bounds",409);
      this.#movement(id,delta,reason,actor);
      this.#audit(actor,"Inventory adjusted",`#${id}: ${delta}`);
      return this.#item(id);
    });
  }
  createInvoice(input,actor){
    const name=str(input.name,"customer name",120), phone=str(input.phone,"phone",30).replace(/[\s()+-]/g,"");
    requireValue(/^\d{7,15}$/.test(phone),"Enter a valid customer phone");
    const enquiryRef=str(input.enquiryRef,"enquiry reference",80,true), requestKey=str(input.requestKey,"order request key",80);
    requireValue(Array.isArray(input.lines)&&input.lines.length>0&&input.lines.length<=50,"Add between one and fifty invoice lines");
    const lines=input.lines.map(l=>({id:whole(l.inventoryId,"item ID",1),qty:whole(l.quantity,"quantity",1,1000000),unit:l.unitPrice==null || l.unitPrice===""?null:paise(l.unitPrice)})).sort((a,b)=>a.id-b.id);
    requireValue(new Set(lines.map(l=>l.id)).size===lines.length,"An item can only appear once");
    const hash=createHash("sha256").update(JSON.stringify({name,phone,enquiryRef,lines})).digest("hex");
    return this.#store.transaction(()=>{
      const previous=this.#store.get("SELECT id,payload_hash FROM invoices WHERE request_key=?",requestKey);
      if(previous){requireValue(previous.payload_hash===hash,"Request key already used for a different invoice",409);return {...this.invoiceDetail(previous.id),replayed:true};}
      if(enquiryRef)requireValue(!this.#store.get("SELECT id FROM invoices WHERE enquiry_ref=? AND status='ISSUED'",enquiryRef),"This enquiry already has an active invoice",409);
      const prepared=lines.map(l=>{
        const item=this.#item(l.id);requireValue(item,"Unknown stock item",404);
        requireValue(item.qty>=l.qty,`Insufficient stock for ${item.name}`,409);
        const unit=l.unit??item.unit_paise;
        requireValue(unit!=null&&unit>0,`Set an agreed wholesale price for ${item.name} before issuing the sale`,409);
        return {...l,item,unit};
      });
      const total=prepared.reduce((n,l)=>n+l.qty*l.unit,0);
      requireValue(Number.isSafeInteger(total)&&total>0&&total<=999999999999,"Invoice total exceeds supported size");
      this.#store.run("INSERT OR IGNORE INTO customers(name,phone) VALUES (?,?)",name,phone);
      const customer=this.#store.get("SELECT id,name FROM customers WHERE phone=?",phone);
      requireValue(customer.name.toLowerCase()===name.toLowerCase(),"This phone is already registered to a different customer. Verify the customer name before issuing the sale.",409);
      const number="ME-"+randomUUID().slice(0,13).toUpperCase();
      const id=Number(this.#store.run("INSERT INTO invoices(number,customer_id,enquiry_ref,request_key,payload_hash,total_paise) VALUES (?,?,?,?,?,?)",number,customer.id,enquiryRef,requestKey,hash,total).lastInsertRowid);
      for(const l of prepared){
        const changed=this.#store.run("UPDATE inventory SET qty=qty-? WHERE id=? AND qty>=?",l.qty,l.id,l.qty);
        requireValue(changed.changes===1,`Insufficient stock for ${l.item.name}`,409);
        this.#store.run("INSERT INTO invoice_lines(invoice_id,inventory_id,sku,name,quantity,unit_paise) VALUES (?,?,?,?,?,?)",id,l.id,l.item.sku,l.item.name,l.qty,l.unit);
        this.#movement(l.id,-l.qty,"Confirmed wholesale sale",actor,id);
      }
      this.#audit(actor,"Invoice issued",number);
      return {...this.invoiceDetail(id),replayed:false};
    });
  }
  invoiceDetail(id){
    const invoice=this.#invoice(whole(id,"invoice ID",1));requireValue(invoice,"Invoice not found",404);
    return {...invoice,due_paise:invoice.status==="VOID"?0:invoice.total_paise-invoice.paid_paise,
      lines:this.#store.all("SELECT * FROM invoice_lines WHERE invoice_id=? ORDER BY id",invoice.id),
      receipts:this.#store.all("SELECT bank_ref,amount_paise,received_on FROM receipts WHERE invoice_id=? ORDER BY id",invoice.id)};
  }
  listInvoices(){return this.#store.all(`SELECT i.id,i.number,i.status,i.total_paise,i.created_at,i.enquiry_ref,c.name AS customer_name,
    COALESCE(SUM(r.amount_paise),0) AS paid_paise,
    CASE WHEN i.status='VOID' THEN 0 ELSE i.total_paise-COALESCE(SUM(r.amount_paise),0) END AS due_paise
    FROM invoices i JOIN customers c ON c.id=i.customer_id LEFT JOIN receipts r ON r.invoice_id=i.id
    GROUP BY i.id ORDER BY i.id DESC LIMIT 500`)}
  voidInvoice(id,actor){
    id=whole(id,"invoice ID",1);
    return this.#store.transaction(()=>{
      const inv=this.invoiceDetail(id);requireValue(inv.status==="ISSUED","Invoice already void",409);
      requireValue(inv.paid_paise===0,"Paid invoices cannot be voided; resolve payments separately",409);
      for(const l of inv.lines){
        requireValue(this.#store.run("UPDATE inventory SET qty=qty+? WHERE id=? AND qty+?<=1000000",l.quantity,l.inventory_id,l.quantity).changes===1,"Restock would exceed quantity bounds",409);
        this.#movement(l.inventory_id,l.quantity,"Voided invoice",actor,id);
      }
      this.#store.run("UPDATE invoices SET status='VOID' WHERE id=?",id);
      this.#audit(actor,"Invoice voided",inv.number);
      return this.invoiceDetail(id);
    });
  }
  #allocate(receipt,policy,actor,strict){
    const id=policy.find(this.#store,receipt);
    if(!id) {requireValue(!strict,"Invoice not found",404);return false}
    const inv=this.#invoice(id);
    if(!inv||inv.status!=="ISSUED"||inv.total_paise-inv.paid_paise<receipt.amount_paise){
      requireValue(!strict,"Invoice is void, missing or has insufficient outstanding balance",409);return false;
    }
    requireValue(receipt.invoice_id==null,"Receipt already reconciled",409);
    this.#store.run("UPDATE receipts SET invoice_id=? WHERE id=?",id,receipt.id);
    this.#audit(actor,"Receipt reconciled",`${receipt.bank_ref} → ${inv.number}`);
    return true;
  }
  recordReceipt(input,actor){
    const ref=str(input.bankRef,"bank/UPI reference",100).toUpperCase();
    const amount=paise(input.amount), received=date(input.receivedOn), hint=str(input.invoiceNumber,"invoice reference",80,true)?.toUpperCase()??null;
    return this.#store.transaction(()=>{
      const previous=this.#store.get("SELECT * FROM receipts WHERE bank_ref=?",ref);
      if(previous){
        requireValue(previous.amount_paise===amount&&previous.received_on===received&&previous.invoice_hint===hint,"Duplicate bank reference has conflicting details",409);
        return {...previous,replayed:true};
      }
      const id=Number(this.#store.run("INSERT INTO receipts(bank_ref,amount_paise,received_on,invoice_hint) VALUES (?,?,?,?)",ref,amount,received,hint).lastInsertRowid);
      const receipt=this.#store.get("SELECT * FROM receipts WHERE id=?",id);
      this.#audit(actor,"Receipt recorded",ref);
      this.#allocate(receipt,new ReferenceMatchPolicy(),actor,false);
      return {...this.#store.get("SELECT * FROM receipts WHERE id=?",id),replayed:false};
    });
  }
  reconcile(id,invoiceId,actor){
    id=whole(id,"receipt ID",1);invoiceId=whole(invoiceId,"invoice ID",1);
    return this.#store.transaction(()=>{
      const receipt=this.#store.get("SELECT * FROM receipts WHERE id=?",id);requireValue(receipt,"Receipt not found",404);
      this.#allocate(receipt,new ExplicitMatchPolicy(invoiceId),actor,true);
      return this.#store.get("SELECT * FROM receipts WHERE id=?",id);
    });
  }
  unmatchReceipt(id,reason,actor){
    id=whole(id,"receipt ID",1);reason=str(reason,"correction reason",150);
    return this.#store.transaction(()=>{
      const receipt=this.#store.get("SELECT * FROM receipts WHERE id=?",id);
      requireValue(receipt,"Receipt not found",404);
      requireValue(receipt.invoice_id!=null,"Receipt is already unmatched",409);
      const invoice=this.#invoice(receipt.invoice_id);
      this.#store.run("UPDATE receipts SET invoice_id=NULL WHERE id=?",id);
      this.#audit(actor,"Receipt matching corrected",`${receipt.bank_ref}: removed from ${invoice.number}; ${reason}`);
      return this.#store.get("SELECT * FROM receipts WHERE id=?",id);
    });
  }
  listReceipts(){return this.#store.all("SELECT r.*,i.number AS invoice_number FROM receipts r LEFT JOIN invoices i ON i.id=r.invoice_id ORDER BY r.id DESC LIMIT 500")}
  audit(){return this.#store.all("SELECT * FROM audit ORDER BY id DESC LIMIT 100")}
  stockHistory(){return this.#store.all("SELECT s.*,i.sku,i.name FROM stock_movements s JOIN inventory i ON i.id=s.inventory_id ORDER BY s.id DESC LIMIT 100")}
  salesReport(from,to){return salesReport(this.#store,from,to)}
  retailerBalances(){return retailerBalances(this.#store)}
  summary(){
    // Aggregate in SQL over ALL records rather than the bounded recent lists.
    const stock=this.#store.get("SELECT COUNT(*) AS skus,COALESCE(SUM(qty),0) AS units,COALESCE(SUM(CASE WHEN qty<=reorder_level THEN 1 ELSE 0 END),0) AS low_stock FROM inventory");
    const inv=this.#store.get(`SELECT COUNT(*) AS invoice_count,COALESCE(SUM(total_paise),0) AS sales_paise FROM invoices WHERE status='ISSUED'`);
    const rec=this.#store.get("SELECT COALESCE(SUM(CASE WHEN invoice_id IS NOT NULL THEN amount_paise ELSE 0 END),0) AS reconciled_paise,COALESCE(SUM(CASE WHEN invoice_id IS NULL THEN amount_paise ELSE 0 END),0) AS unmatched_paise FROM receipts");
    return {...stock,...inv,...rec,outstanding_paise:inv.sales_paise-rec.reconciled_paise};
  }
}
