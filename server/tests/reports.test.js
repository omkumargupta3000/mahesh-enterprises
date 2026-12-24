import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import jwt from "jsonwebtoken";
import { OperationsStore } from "../operations/store.js";
import { WholesaleService } from "../operations/service.js";
import { operationsRoutes } from "../operations/routes.js";
import {reportRange} from "../operations/reports.js";
import {shopToday} from "../../client/src/lib/shopDate.js";

test("report range validates dates and uses midnight in Assam",()=>{
  assert.deepEqual(reportRange("2026-12-24","2026-12-24"),{from:"2026-12-24",to:"2026-12-24",startUtc:"2026-12-23 18:30:00",endUtc:"2026-12-24 18:30:00"});
  assert.equal(shopToday(new Date("2026-12-23T18:30:00Z")),"2026-12-24");
  for(const pair of [["2026-02-30","2026-03-01"],["2026-12-24","2026-12-23"],["2025-01-01","2026-12-31"],[undefined,"2026-12-24"]])assert.throws(()=>reportRange(...pair),/date|range/i);
});

test("reports separate sales and receipts, count each payment once and exclude void sales",()=>{
  const store=new OperationsStore(),service=new WholesaleService(store);
  try{
    const a=service.addInventory({sku:"A",name:"Sample pack A",quantity:20,unitPrice:100,reorderLevel:3},"test");
    const b=service.addInventory({sku:"B",name:"Sample pack B",quantity:20,unitPrice:50,reorderLevel:3},"test");
    const sale=(key,at,phone="9999999999",name="Retailer")=>{
      const i=service.createInvoice({name,phone,requestKey:key,lines:[{inventoryId:a.id,quantity:2},{inventoryId:b.id,quantity:1}]},"test");
      store.run("UPDATE invoices SET created_at=? WHERE id=?",at,i.id);
      return i;
    };
    const old=sale("old","2026-12-23 18:29:59");
    const current=sale("now","2026-12-23 18:30:00");
    const last=sale("last","2026-12-24 18:29:59","8888888888","Other retailer");
    const next=sale("next","2026-12-24 18:30:00");
    const voided=sale("void","2026-12-24 00:00:00");service.voidInvoice(voided.id,"test");
    for(const [bankRef,amount,receivedOn,invoiceNumber] of [
      ["part1",100,"2026-12-24",current.number],
      ["part2",50,"2026-12-24",current.number],
      ["old-paid",100,"2026-12-24",old.number],
      ["later",20,"2026-12-25",last.number],
      ["unmatched",30,"2026-12-24",""]
    ])service.recordReceipt({bankRef,amount,receivedOn,invoiceNumber},"test");
    const report=service.salesReport("2026-12-24","2026-12-24");
    assert.deepEqual(report.totals,{invoices:2,sales_paise:50000,receipts:4,matched_paise:25000,unmatched_paise:3000});
    assert.equal(report.daily.length,1);
    assert.deepEqual(report.products.map(p=>[p.sku,p.units,p.sales_paise]),[["A",4,40000],["B",2,10000]]);
    const balances=service.retailerBalances();
    assert.deepEqual(balances.map(r=>[r.name,r.invoices,r.sales_paise,r.paid_paise,r.due_paise]),[["Retailer",3,75000,25000,50000],["Other retailer",1,25000,2000,23000]]);
    assert.equal(balances.reduce((n,r)=>n+r.due_paise,0),service.summary().outstanding_paise);
    assert.equal(service.salesReport("2026-12-01","2026-12-02").daily.length,0);
    // No write during report: comparing stock shows only sales and void changes.
    assert.equal(service.listInventory().find(i=>i.sku==="A").qty,12);
  }finally{store.close()}
});

test("report HTTP endpoints require an admin, handle invalid dates and return no-store",async()=>{
  const store=new OperationsStore(),service=new WholesaleService(store);
  process.env.JWT_SECRET="report-test-secret-not-a-real-account";
  const app=express();app.use("/operations",operationsRoutes(service));
  const server=app.listen(0,"127.0.0.1");
  try{
    await new Promise(resolve=>server.once("listening",resolve));
    const url="http://127.0.0.1:"+server.address().port+"/operations";
    const headers={Authorization:"Bearer "+jwt.sign({id:"test-admin"},process.env.JWT_SECRET)};
    for(const path of ["/reports/sales?from=2026-12-24&to=2026-12-24","/reports/retailers"]){
      assert.equal((await fetch(url+path)).status,401);
      const response=await fetch(url+path,{headers});
      assert.equal(response.status,200);assert.equal(response.headers.get("cache-control"),"no-store");
    }
    assert.equal((await fetch(url+"/reports/sales?from=bad&to=2026-12-24",{headers})).status,400);
  }finally{await new Promise(resolve=>server.close(resolve));store.close()}
});
