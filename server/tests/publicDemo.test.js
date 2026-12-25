import test from "node:test";
import assert from "node:assert/strict";
import { createPublicDemo } from "../publicDemo.js";
import { existsSync } from "node:fs";
import { groupCatalogue } from "../../client/src/lib/variants.js";

test("public demo: isolated sessions, atomic sale, reports, resets and guarded routes",async()=>{
  process.env.NODE_ENV="production";
  const {app,close}=createPublicDemo({secureCookies:false,maxSessions:3});
  const listener=app.listen(0,"127.0.0.1");
  await new Promise(r=>listener.once("listening",r));
  const base="http://127.0.0.1:"+listener.address().port;
  function browser(){
    const cookies=new Map();
    return {cookies,request:async(path,body,extra={})=>{
      const headers={"X-Mahesh-Admin":"1",Cookie:[...cookies].map(([k,v])=>k+"="+v).join("; "),...extra};
      if(body!==undefined)headers["Content-Type"]="application/json";
      const r=await fetch(base+path,{method:body===undefined?"GET":"POST",headers,...(body===undefined?{}:{body:JSON.stringify(body)})});
      for(const c of r.headers.getSetCookie()){
        const [k,v]=c.split(";")[0].split("=");
        if(v)cookies.set(k,v);else cookies.delete(k);
      }
      return {status:r.status,data:await r.json()};
    }};
  }
  try {
    const a=browser(),b=browser(),c=browser();
    assert.equal((await a.request("/health")).status,200);
    const products=await a.request("/api/products");
    assert.equal(products.data.length,565);
    assert.equal(products.data.filter(p=>p.department==="personal-care").length,358);
    assert.equal(products.data.filter(p=>p.department==="toys").length,182);
    assert.equal(products.data.filter(p=>p.department==="electronics").length,25);
    assert.equal(new Set(products.data.map(p=>p._id)).size,565);
    assert.equal(products.data.filter(p=>p.sourceName).length,164);
    const groups=groupCatalogue(products.data);
    assert(groups.length>114);
    assert.equal(groups.flatMap(g=>g.variants).length,565);
    assert(products.data.every(p=>!p.referencePhoto&&p.enquiryOnly));
    const review=products.data.filter(p=>p.reviewPending);
    assert.equal(review.length,22);
    assert(review.every(p=>p.price===null&&p.stockStatus==="enquire"&&!p.image&&(!p.packSize||(p.name==="Tiger Fancy Party Balloons"&&p.packSize==="50 pcs"))));
    assert.equal((await a.request("/api/catalogue-review")).status,401);
    assert.equal((await a.request("/api/products/review-ME-056")).status,404);
    const pictured=products.data.filter(p=>p.image);
    assert.equal(pictured.filter(p=>p.department==="personal-care").length,300);
    assert(groups.filter(g=>g.image).length>=67);
    assert(pictured.every(p=>/^\/images\/catalogue\/[a-f0-9]{24}\.jpg$/.test(p.image)&&existsSync(new URL("../../client/public"+p.image,import.meta.url))));
    assert(products.data.every(p=>p.qty===undefined&&p.sku===undefined&&p.unitPrice===undefined));
    const dove=products.data.filter(p=>p.name==="Dove Hair Fall Rescue Shampoo");
    assert.deepEqual(dove.map(p=>p.packSize).sort(),["180 ml","340 ml","75 ml"]);
    assert.equal(dove.find(p=>p.packSize==="340 ml").stockStatus,"sold-out");
    assert.equal(dove.find(p=>p.packSize==="75 ml").stockStatus,"enquire");
    assert.equal((await a.request("/api/operations/summary")).status,401);
    assert.equal((await a.request("/api/admin/login",{})).status,200);
    assert.equal((await b.request("/api/admin/login",{})).status,200);
    const staging=(await a.request("/api/catalogue-review")).data;
    assert.deepEqual(staging.candidates,[]);assert.deepEqual(staging.observations,[]);
    assert.equal(staging.observedLines.length,42);
    const adminPacks=(await a.request("/api/products/admin")).data;
    assert.equal(adminPacks.length,545);
    assert(adminPacks.some(p=>p._id==="demo-notebook"));
    assert(adminPacks.some(p=>p._id==="demo-toy"));
    assert.equal((await a.request("/api/products/demo-notebook")).status,404);
    assert.equal((await a.request("/api/products/demo-toy")).status,404);
    assert.equal((await a.request("/api/enquiries",{items:[{productId:"demo-notebook",quantity:1}]})).status,400);
    const captured=products.data.find(p=>p.sourceName==="Surf Excel Detergent Powder Easy Wash 1kg");
    assert.equal(captured.price,150);assert.equal(captured.stockStatus,"enquire");assert.equal(captured.priceKind,"MRP");
    assert.equal((await a.request("/api/products/"+captured._id)).data.sourceMRP,150);
    assert.equal((await a.request("/api/enquiries",{items:[{productId:captured._id,quantity:2}]})).status,201);
    const reviewEnquiry=await a.request("/api/enquiries",{name:"Sample Retailer",phone:"0000000000",items:[{productId:review[0]._id,quantity:2}]});
    assert.equal(reviewEnquiry.status,201);
    const start=(await a.request("/api/operations/inventory")).data;
    const id=start[0].id;
    const initialQty=start[0].qty;
    const inv={name:"Must not store this name",phone:"1234567890",requestKey:"test-public-demo",lines:[{inventoryId:id,quantity:3,unitPrice:"12.35"}]};
    const sale=await a.request("/api/operations/invoices",inv);
    assert.equal(sale.status,200);
    assert.equal(sale.data.total_paise,3705);
    assert.equal(sale.data.customer_name,"Sample Retailer");
    assert.equal(sale.data.customer_phone,"0000000000");
    assert.equal((await a.request("/api/operations/invoices",inv)).status,200);
    assert.equal((await a.request("/api/operations/inventory")).data.find(i=>i.id===id).qty,initialQty-3);
    assert.equal((await b.request("/api/operations/inventory")).data.find(i=>i.id===id).qty,initialQty);
    assert.equal((await b.request("/api/operations/summary")).data.sales_paise,160000);
    assert.equal((await a.request("/api/operations/summary")).data.sales_paise,163705);
    const receipt={bankRef:"DEMO-TEST",amount:"20.05",receivedOn:new Date().toISOString().slice(0,10),invoiceNumber:sale.data.number};
    assert.equal((await a.request("/api/operations/receipts",receipt)).status,200);
    assert.equal((await a.request("/api/operations/summary")).data.outstanding_paise,61700);
    assert.equal((await a.request("/api/operations/receipts",{...receipt,bankRef:"REAL"})).status,400);
    const enquiry=await c.request("/api/enquiries",{name:"Private name",phone:"1234567890",message:"Secret",items:[{productId:captured._id,quantity:1}]});
    assert.equal(enquiry.status,201);
    await c.request("/api/admin/login",{});
    const record=(await c.request("/api/enquiries")).data.find(e=>e._id===enquiry.data.id);
    assert.equal(record.name,"Sample Retailer");
    assert.equal(record.phone,"0000000000");
    assert.equal(record.message,"Fictional demonstration enquiry");
    // Cross-session cookie and bearer-token misuse rejected.
    const token=a.cookies.get("mahesh_admin"),sid=b.cookies.get("mahesh_demo");
    assert.equal((await a.request("/api/operations/inventory",undefined,{Cookie:`mahesh_demo=${sid}; mahesh_admin=${token}`})).status,401);
    assert.equal((await b.request("/api/operations/inventory",undefined,{Authorization:"Bearer "+token})).status,400);
    assert.equal((await a.request("/api/images",{})).status,403);
    assert.equal((await a.request("/api/operations/receipts/import",{csv:"secret"})).status,403);
    assert.equal((await browser().request("/api/products")).status,503);
    assert.equal((await b.request("/api/demo/reset",{})).status,200);
    await b.request("/api/admin/login",{});
    assert.equal((await b.request("/api/operations/summary")).data.sales_paise,160000);
  }finally{listener.close();close();}
});
