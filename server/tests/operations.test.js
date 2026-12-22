import test from "node:test";
import assert from "node:assert/strict";
import { OperationsStore } from "../operations/store.js";
import { WholesaleService } from "../operations/service.js";
import express from "express";
import jwt from "jsonwebtoken";
import { operationsRoutes } from "../operations/routes.js";
import { parseReceiptCsv } from "../operations/csv.js";
import { mkdtempSync,rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

function setup(){
  const store=new OperationsStore();
  const service=new WholesaleService(store);
  const item=service.addInventory({sku:"T-01",name:"Test toy",unitPrice:"120.50",quantity:20,reorderLevel:3},"admin");
  function invoice(overrides={}){return service.createInvoice({name:"Test Shop",phone:"9999999999",requestKey:"test-1",enquiryRef:"E-1",lines:[{inventoryId:item.id,quantity:5}],...overrides},"admin")}
  return {store,service,item,invoice};
}
test("normalized invoice writes, accurate paise, stock decrement and retry safety",()=>{
  const {store,service,item,invoice}=setup();
  try{
    const inv=invoice();
    assert.equal(inv.total_paise,60250);
    assert.equal(service.listInventory()[0].qty,15);
    assert.equal(inv.lines[0].quantity,5);
    assert.equal(invoice().replayed,true);
    assert.equal(service.listInventory()[0].qty,15);
    assert.throws(()=>invoice({lines:[{inventoryId:item.id,quantity:6}]}),/key already used/);
    assert.throws(()=>invoice({requestKey:"test-2"}),/already has an active invoice/);
  }finally{store.close()}
});
test("multi-product insufficient stock rolls back the whole order and prevents negative stock",()=>{
  const {store,service,item}=setup();
  try{
    const second=service.addInventory({sku:"T-02",name:"Low Stock",unitPrice:"5",quantity:1,reorderLevel:1},"admin");
    assert.throws(()=>service.createInvoice({name:"Test",phone:"9999999999",requestKey:"bad",lines:[{inventoryId:item.id,quantity:2},{inventoryId:second.id,quantity:2}]},"admin"),/Insufficient stock/);
    assert.equal(service.listInvoices().length,0);
    assert.equal(service.listInventory().find(i=>i.id===item.id).qty,20);
    assert.throws(()=>service.adjustStock(item.id,{delta:-21,reason:"Count"},"admin"),/quantity bounds/);
    assert.equal(service.listInventory().find(i=>i.id===item.id).qty,20);
  }finally{store.close()}
});
test("partial and exact-reference receipts, duplicate UTR, unmatched review and overpayment prevention",()=>{
  const {store,service,invoice}=setup();
  try{
    const inv=invoice();
    const r=service.recordReceipt({bankRef:"UTR-1",amount:"200",receivedOn:"2026-12-22",invoiceNumber:inv.number},"admin");
    assert.equal(r.invoice_id,inv.id);
    assert.equal(service.invoiceDetail(inv.id).due_paise,40250);
    assert.equal(service.recordReceipt({bankRef:"utr-1",amount:"200",receivedOn:"2026-12-22",invoiceNumber:inv.number},"admin").replayed,true);
    assert.throws(()=>service.recordReceipt({bankRef:"UTR-1",amount:"201",receivedOn:"2026-12-22",invoiceNumber:inv.number},"admin"),/conflicting details/);
    const unmatched=service.recordReceipt({bankRef:"UTR-2",amount:"402.50",receivedOn:"2026-12-22"},"admin");
    assert.equal(unmatched.invoice_id,null);
    service.reconcile(unmatched.id,inv.id,"admin");
    assert.equal(service.invoiceDetail(inv.id).due_paise,0);
    assert.equal(service.summary().outstanding_paise,0);
    assert.equal(service.summary().unmatched_paise,0);
    const excess=service.recordReceipt({bankRef:"UTR-3",amount:"100",receivedOn:"2026-12-22",invoiceNumber:inv.number},"admin");
    assert.equal(excess.invoice_id,null);
    assert.throws(()=>service.reconcile(excess.id,inv.id,"admin"),/insufficient outstanding/);
    assert.throws(()=>service.voidInvoice(inv.id,"admin"),/Paid invoices/);
    assert.equal(service.summary().unmatched_paise,10000);
    assert.ok(service.audit().some(a=>a.action==="Receipt reconciled"));
    assert.throws(()=>service.recordReceipt({bankRef:"BAD",amount:"9",receivedOn:"2026-02-30"},"admin"),/Invalid payment date/);
  }finally{store.close()}
});
test("voiding an unpaid invoice restores stock once, stock ledger reconciles",()=>{
  const {store,service,item,invoice}=setup();
  try{
    const inv=invoice();
    service.voidInvoice(inv.id,"admin");
    assert.equal(service.invoiceDetail(inv.id).status,"VOID");
    assert.equal(service.summary().sales_paise,0);
    assert.equal(service.listInventory()[0].qty,20);
    assert.throws(()=>service.voidInvoice(inv.id,"admin"),/already void/);
    assert.equal(store.get("SELECT SUM(delta) AS qty FROM stock_movements WHERE inventory_id=?",item.id).qty,20);
  }finally{store.close()}
});
test("routes are protected and real HTTP requests use service and database",async()=>{
  const {store,service,item}=setup();
  process.env.JWT_SECRET="test-only-secret-for-operations-no-real-data";
  const app=express();app.use(express.json());app.use("/api/operations",operationsRoutes(service));
  const server=app.listen(0,"127.0.0.1");
  try{
    await new Promise(resolve=>server.once("listening",resolve));
    const url="http://127.0.0.1:"+server.address().port+"/api/operations";
    let r=await fetch(url+"/summary");assert.equal(r.status,401);
    r=await fetch(url+"/summary",{headers:{Authorization:"Bearer bad"}});assert.equal(r.status,401);
    const headers={Authorization:"Bearer "+jwt.sign({id:"test-admin"},process.env.JWT_SECRET,{expiresIn:"5m"}),"Content-Type":"application/json"};
    r=await fetch(url+"/invoices",{method:"POST",headers,body:JSON.stringify({name:"Test retailer",phone:"9999999999",requestKey:"http-1",lines:[{inventoryId:item.id,quantity:2}]})});
    assert.equal(r.status,200);const inv=await r.json();assert.equal(inv.total_paise,24100);
    r=await fetch(url+"/summary",{headers});assert.equal((await r.json()).outstanding_paise,24100);
    r=await fetch(url+"/invoices/"+inv.id,{headers});assert.equal((await r.json()).lines.length,1);
    const csv="bank_ref,amount,received_on,invoice_number\nUTR-CSV,100.50,2026-12-22,"+inv.number+"\nUTR-ERR,not-an-amount,2026-12-22,";
    r=await fetch(url+"/receipts/import",{method:"POST",headers,body:JSON.stringify({csv})});
    const imported=await r.json();
    assert.deepEqual(imported.results.map(r=>r.status),["matched","error"]);
    r=await fetch(url+"/receipts/import",{method:"POST",headers,body:JSON.stringify({csv})});
    assert.equal((await r.json()).results[0].status,"duplicate");
    r=await fetch(url+"/summary",{headers});assert.equal((await r.json()).outstanding_paise,14050);
    assert.equal(parseReceiptCsv('bank_ref,amount,received_on,invoice_number\r\n"REF,123",5,2026-12-22,')[0].record.bankRef,"REF,123");
    assert.throws(()=>parseReceiptCsv("bad,header"),/header/);
  }finally{await new Promise(resolve=>server.close(resolve));store.close()}
});

test("records persist after closing and reopening the SQL database",()=>{
  const dir=mkdtempSync(join(tmpdir(),"mahesh-op-test-"));const file=join(dir,"operations.sqlite");
  let store=new OperationsStore(file);
  try{
    new WholesaleService(store).addInventory({sku:"PERSIST",name:"Persistent Item",unitPrice:"9.99",quantity:6,reorderLevel:2},"admin");
    store.close();store=new OperationsStore(file);
    assert.equal(new WholesaleService(store).summary().units,6);
  }finally{store.close();rmSync(dir,{recursive:true,force:true})}
});
test("two concurrent orders cannot both reserve eight units from ten",async()=>{
  const {Worker}=await import("node:worker_threads");
  const dir=mkdtempSync(join(tmpdir(),"mahesh-concurrent-"));const file=join(dir,"race.sqlite");
  const store=new OperationsStore(file);
  try{
    const service=new WholesaleService(store);
    const item=service.addInventory({sku:"RACE",name:"Race test",unitPrice:"10",quantity:10,reorderLevel:2},"admin");
    const worker=key=>new Promise((resolve,reject)=>{
      const w=new Worker(new URL("./stock-worker.js",import.meta.url),{workerData:{file,key,itemId:item.id}});
      let result;
      w.on("message",r=>result=r);w.once("error",reject);w.once("exit",code=>code||!result?reject(new Error("worker failed")):resolve(result));
    });
    const results=await Promise.all([worker("race-a"),worker("race-b")]);
    assert.equal(results.filter(r=>r.ok).length,1);
    assert.match(results.find(r=>!r.ok).message,/Insufficient stock/);
    assert.equal(service.listInventory()[0].qty,2);
    assert.equal(service.listInvoices().length,1);
  }finally{store.close();rmSync(dir,{recursive:true,force:true})}
});

test("bulk catalogue onboarding is preview-only until confirmed and rolls back on collisions",()=>{
 const {store,service}=setup();
 try{
 const rows=[{sku:"BULK-1",name:"Sample 100 g",catalogId:"ref-a",unitPrice:"40.50",quantity:"7",reorderLevel:"2"},{sku:"BULK-2",name:"Sample 200 g",catalogId:"ref-b",unitPrice:"65",quantity:"0",reorderLevel:"3"}];
 const before=service.listInventory().length;
 assert.equal(service.setupInventory(rows,"admin",true).count,2);
 assert.equal(service.listInventory().length,before);
 assert.throws(()=>service.setupInventory([rows[0],{...rows[1],sku:"T-01"}],"admin",false),/already exists/);
 assert.equal(service.listInventory().length,before);
 assert.throws(()=>service.setupInventory([rows[0],{...rows[1],catalogId:"ref-a"}],"admin",false),/Duplicate/);
 assert.throws(()=>service.setupInventory([{...rows[0],unitPrice:"invalid"}],"admin",false),/amount/i);
 assert.equal(service.setupInventory(rows,"admin",false).count,2);
 assert.equal(service.listInventory().length,before+2);
 assert.throws(()=>service.setupInventory(rows,"admin",false),/already exists/);
 assert.equal(store.get("SELECT SUM(delta) AS qty FROM stock_movements WHERE inventory_id=(SELECT id FROM inventory WHERE sku='BULK-1')").qty,7);
 }finally{store.close()}
});
test("wholesale price changes are audited without altering historical invoices or stock",()=>{
 const {store,service,item,invoice}=setup();
 try{
 const inv=invoice();
 const updated=service.updateInventory(item.id,{unitPrice:"99.99",reorderLevel:"4",reason:"Supplier quote"},"admin");
 assert.equal(updated.unit_paise,9999);assert.equal(updated.qty,15); assert.equal(updated.reorder_level,4);
 assert.equal(service.invoiceDetail(inv.id).total_paise,60250);
 assert.equal(invoice({requestKey:"new",enquiryRef:"new"}).total_paise,49995);
 assert.ok(service.audit().some(r=>r.action==="Inventory pricing updated"));
 assert.throws(()=>service.updateInventory(item.id,{unitPrice:"0",reorderLevel:"1",reason:"Bad"},"admin"),/positive/);
 }finally{store.close()}
});

test("wrong receipt matching can be corrected with audit, without deleting the verified receipt",()=>{
 const {store,service,invoice}=setup();
 try{
  const inv=invoice();
  const r=service.recordReceipt({bankRef:"CORRECT-ME",amount:"100",receivedOn:"2026-12-22",invoiceNumber:inv.number},"admin");
  assert.equal(service.invoiceDetail(inv.id).due_paise,50250);
  assert.throws(()=>service.unmatchReceipt(r.id,"","admin"),/reason/);
  assert.equal(service.unmatchReceipt(r.id,"Wrong invoice","admin").invoice_id,null);
  assert.equal(service.invoiceDetail(inv.id).due_paise,60250);
  assert.equal(service.summary().unmatched_paise,10000);
  assert.ok(service.audit().some(a=>a.action==="Receipt matching corrected"));
  assert.throws(()=>service.unmatchReceipt(r.id,"Repeat","admin"),/already unmatched/);
  service.reconcile(r.id,inv.id,"admin");
  assert.equal(service.invoiceDetail(inv.id).due_paise,50250);
 }finally{store.close()}
});
test("a new invoice cannot silently use a different customer with the same phone",()=>{
 const {store,service,invoice}=setup();
 try{
  invoice();
  assert.throws(()=>invoice({requestKey:"different",enquiryRef:"different",name:"Another shop"}),/different customer/);
  assert.equal(service.listInventory()[0].qty,15);
 }finally{store.close()}
});

test("manual inventory registration checks catalogue identity over HTTP",async()=>{
 const store=new OperationsStore(),service=new WholesaleService(store);
 process.env.JWT_SECRET="test-only-secret-for-operations-no-real-data";
 const app=express();app.use(express.json());
 app.use("/api/operations",operationsRoutes(service,{findById:async id=>id==="known"?{_id:id,name:"Known product",packSize:"200 ml"}:null}));
 const server=app.listen(0,"127.0.0.1");
 try{
  await new Promise(resolve=>server.once("listening",resolve));
  const url="http://127.0.0.1:"+server.address().port+"/api/operations/inventory";
  const headers={Authorization:"Bearer "+jwt.sign({id:"test-admin"},process.env.JWT_SECRET),"Content-Type":"application/json"};
  const item={sku:"LINKED",name:"Fabricated name",unitPrice:"10",quantity:4,reorderLevel:1};
  const post=data=>fetch(url,{method:"POST",headers,body:JSON.stringify(data)});
  assert.equal((await post({...item,catalogId:"unknown"})).status,400);
  assert.equal(service.listInventory().length,0);
  const res=await post({...item,catalogId:"known"});
  assert.equal(res.status,200);assert.equal((await res.json()).name,"Known product · 200 ml");
 }finally{await new Promise(resolve=>server.close(resolve));store.close()}
});

test("verified stock can be entered before a wholesale price without inventing a price",()=>{
 const store=new OperationsStore(),service=new WholesaleService(store);
 try{
  const item=service.addInventory({catalogId:"ref-stock-only",name:"Stock only",quantity:5,reorderLevel:1},"admin");
  assert.match(item.sku,/^ME-/);assert.equal(item.unit_paise,null);assert.equal(item.qty,5);
  assert.equal(service.catalogueAvailability().get("ref-stock-only"),"available");
  const invoice={name:"Test shop",phone:"9999999999",requestKey:"price-pending",lines:[{inventoryId:item.id,quantity:2}]};
  assert.throws(()=>service.createInvoice(invoice,"admin"),/agreed wholesale price/);
  assert.equal(service.listInventory()[0].qty,5);
  const result=service.createInvoice({...invoice,lines:[{inventoryId:item.id,quantity:2,unitPrice:"12.50"}]},"admin");
  assert.equal(result.total_paise,2500);assert.equal(service.listInventory()[0].qty,3);
  service.updateInventory(item.id,{unitPrice:"13",reorderLevel:2,reason:"Agreed standard price"},"admin");
  assert.equal(service.listInventory()[0].unit_paise,1300);
  assert.equal(service.invoiceDetail(result.id).total_paise,2500);
 }finally{store.close()}
});
test("legacy stock schema is upgraded with an intact backup and preserved foreign keys",async()=>{
 const {DatabaseSync}=await import("node:sqlite");
 const {readdirSync}=await import("node:fs");
 const dir=mkdtempSync(join(tmpdir(),"mahesh-legacy-inventory-")),file=join(dir,"legacy.sqlite");
 const legacy=new DatabaseSync(file);
 try{
  legacy.exec(`
   PRAGMA foreign_keys=ON;
   CREATE TABLE inventory(id INTEGER PRIMARY KEY,sku TEXT NOT NULL UNIQUE,catalog_id TEXT UNIQUE,name TEXT NOT NULL,unit_paise INTEGER NOT NULL CHECK(unit_paise>0),qty INTEGER NOT NULL DEFAULT 0 CHECK(qty>=0),reorder_level INTEGER NOT NULL CHECK(reorder_level>=0),created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP) STRICT;
   CREATE TABLE stock_movements(id INTEGER PRIMARY KEY,inventory_id INTEGER NOT NULL REFERENCES inventory(id),delta INTEGER NOT NULL CHECK(delta<>0),invoice_id INTEGER REFERENCES invoices(id),reason TEXT NOT NULL,actor TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP) STRICT;
   INSERT INTO inventory(id,sku,catalog_id,name,unit_paise,qty,reorder_level) VALUES(77,'LEGACY','old-ref','Old Stock',500,9,2);
  `);
  // Insert the old movement after the referenced invoice table exists; first create it as in the old schema.
  legacy.exec("CREATE TABLE invoices(id INTEGER PRIMARY KEY, number TEXT NOT NULL UNIQUE, customer_id INTEGER NOT NULL REFERENCES customers(id), enquiry_ref TEXT, request_key TEXT NOT NULL UNIQUE, payload_hash TEXT NOT NULL,total_paise INTEGER NOT NULL CHECK(total_paise>0),status TEXT NOT NULL DEFAULT 'ISSUED' CHECK(status IN ('ISSUED','VOID')),created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP) STRICT;");
  legacy.exec("INSERT INTO stock_movements(inventory_id,delta,reason,actor) VALUES(77,9,'Opening','admin');");
  legacy.close();
  const store=new OperationsStore(file);
  try{
   const service=new WholesaleService(store);
   assert.equal(service.listInventory()[0].id,77);assert.equal(service.listInventory()[0].unit_paise,500);
   assert.equal(service.stockHistory()[0].inventory_id,77);assert.equal(store.all("PRAGMA foreign_key_check").length,0);
   assert.equal(service.addInventory({catalogId:"new-ref",name:"New Stock",quantity:2,reorderLevel:1},"admin").unit_paise,null);
   const backup=readdirSync(dir).find(n=>n.includes("pre-price-pending"));assert.ok(backup);
   const copy=new DatabaseSync(join(dir,backup),{readOnly:true});
   try{assert.equal(copy.prepare("SELECT qty FROM inventory WHERE id=77").get().qty,9);assert.equal(copy.prepare("PRAGMA table_info(inventory)").all().find(c=>c.name==="unit_paise").notnull,1);}finally{copy.close();}
  }finally{store.close();}
 }finally{rmSync(dir,{recursive:true,force:true})}
});
