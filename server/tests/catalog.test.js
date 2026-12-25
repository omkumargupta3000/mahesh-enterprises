import test from "node:test";
import assert from "node:assert/strict";
import {mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {once} from "node:events";
import express from "express";
import jwt from "jsonwebtoken";
import { productRoutes } from "../routes/productRoutes.js";
import { enquiryRoutes } from "../routes/enquiryRoutes.js";
import { mountImages } from "../routes/imageRoutes.js";
import { DemoModel } from "../demoModels.js";

test("shop catalogue, protected edits, photo upload, enquiry tracking",async()=>{
 process.env.JWT_SECRET="integration-test-only-secret";
 const dir=await mkdtemp(join(tmpdir(),"mahesh-test-"));
 const app=express();app.use(express.json());
 const catalogue=new DemoModel();
 app.use("/api/products",productRoutes(catalogue));
 app.use("/api/enquiries",enquiryRoutes(new DemoModel(),catalogue));
 mountImages(app,dir);
 app.use((error,req,res,next)=>res.status(error.status||500).json({message:"Request failed"}));
 const server=app.listen(0,"127.0.0.1");await once(server,"listening");
 const base="http://127.0.0.1:"+server.address().port;
 const auth={Authorization:"Bearer "+jwt.sign({id:"test-admin"},process.env.JWT_SECRET)};
 const json=(body,method="POST",admin=true)=>({method,headers:{"Content-Type":"application/json",...(admin?auth:{})},body:JSON.stringify(body)});
 try{
  const p={name:"Sample shampoo",category:"Hair Care",price:"50.25",description:"Pack",availability:true};
  assert.equal((await fetch(base+"/api/products",json(p,"POST",false))).status,401);
  assert.equal((await fetch(base+"/api/products",json({...p,price:-5}))).status,400);
  // Valid 1x1 PNG; check stored bytes and returned content type.
  const bytes=Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j6WQAAAAASUVORK5CYII=","base64");
  assert.equal((await fetch(base+"/api/images",{method:"POST",headers:{"Content-Type":"image/png"},body:bytes})).status,401);
  assert.equal((await fetch(base+"/api/images",{method:"POST",headers:{...auth,"Content-Type":"image/svg+xml"},body:"<svg/>"})).status,415);
  assert.equal((await fetch(base+"/api/images",{method:"POST",headers:{...auth,"Content-Type":"image/png"},body:"not a png"})).status,415);
  assert.equal((await fetch(base+"/api/images",{method:"POST",headers:{...auth,"Content-Type":"image/png"},body:Buffer.alloc(5*1024*1024+1)})).status,413);
  const upload=await fetch(base+"/api/images",{method:"POST",headers:{...auth,"Content-Type":"image/png"},body:bytes});assert.equal(upload.status,201);const {image}=await upload.json();
  const download=await fetch(base+image);assert.equal(download.headers.get("content-type"),"image/png");assert.deepEqual(Buffer.from(await download.arrayBuffer()),bytes);
  let result=await fetch(base+"/api/products",json({...p,image}));assert.equal(result.status,201);const product=await result.json();
  assert.equal((await (await fetch(base+"/api/products/"+product._id)).json()).price,50.25);
  assert.equal((await fetch(base+"/api/products/"+product._id,json({...p,image,availability:false},"PUT"))).status,200);
  assert.equal((await (await fetch(base+"/api/products")).json())[0].availability,false);
  const enquiry={name:"Fictitious retailer",phone:"9999999999",items:[{productId:product._id,name:"Untrusted name",quantity:5}],status:"Closed"};
  const submit=body=>fetch(base+"/api/enquiries",json(body,"POST",false));
  assert.equal((await submit(enquiry)).status,400); // unavailable product
  assert.equal((await fetch(base+"/api/products/"+product._id,json({...p,image,availability:true},"PUT"))).status,200);
  assert.equal((await submit({...enquiry,phone:"not-a-phone"})).status,400);
  assert.equal((await submit({...enquiry,items:[{productId:"missing",quantity:1}]})).status,400);
  assert.equal((await submit({...enquiry,items:[...enquiry.items,...enquiry.items]})).status,400);
  result=await submit(enquiry);
  assert.equal(result.status,201);const {id}=await result.json();
  assert.equal((await fetch(base+"/api/enquiries")).status,401);
  const saved=(await (await fetch(base+"/api/enquiries",{headers:auth})).json())[0];
  assert.equal(saved.status,"Pending");assert.equal(saved.items[0].name,p.name);
  assert.equal((await fetch(base+"/api/products/"+product._id,{method:"DELETE",headers:auth})).status,200);
  assert.equal((await (await fetch(base+"/api/products/"+product._id)).json()).availability,false);
  assert.equal((await fetch(base+"/api/enquiries/"+id+"/status",json({status:"Contacted"},"PATCH"))).status,200);
  assert.equal((await (await fetch(base+"/api/enquiries",{headers:auth})).json())[0].status,"Contacted");
 }finally{server.close();await once(server,"close");await rm(dir,{recursive:true,force:true});}
});

import {OperationsStore} from "../operations/store.js";
import {WholesaleService} from "../operations/service.js";
import {publicCatalogue} from "../catalogue/public.js";
import {operationsRoutes} from "../operations/routes.js";
test("public API returns only stock status, private sizes remain independently adjustable",async()=>{
 process.env.JWT_SECRET="test-only-secret-for-catalogue-variants";
 const store=new OperationsStore(),service=new WholesaleService(store);
 const productModel=new DemoModel([
 {_id:"small",name:"Fictional conditioner",category:"Detergent",packSize:"220 ml",price:62,priceKind:"MRP",qty:999,sku:"PRIVATE"},
 {_id:"large",name:"Fictional conditioner",category:"Detergent",packSize:"660 ml",price:150,priceKind:"MRP"},
 {_id:"unknown",name:"Other product",category:"Detergent",packSize:"50 ml",price:10},
 {_id:"disabled",name:"Unavailable product",category:"Detergent",packSize:"50 ml",price:10,availability:false}
 ]);
 const small=service.addInventory({sku:"PRIVATE-S",catalogId:"small",name:"Small",quantity:2,unitPrice:"41",reorderLevel:1},"test");
 const large=service.addInventory({sku:"PRIVATE-L",catalogId:"large",name:"Large",quantity:0,unitPrice:"99",reorderLevel:1},"test");
 const app=express();app.use(express.json());
 app.use("/api/products",productRoutes(productModel,service));
 app.use("/api/enquiries",enquiryRoutes(new DemoModel(),publicCatalogue(productModel,service)));
 app.use("/api/operations",operationsRoutes(service,productModel));
 const server=app.listen(0,"127.0.0.1");await once(server,"listening");
 const base="http://127.0.0.1:"+server.address().port+"/api";
 const auth={Authorization:"Bearer "+jwt.sign({id:"test-admin"},process.env.JWT_SECRET),"Content-Type":"application/json"};
 const view=async()=>await (await fetch(base+"/products")).json();
 try{
  const rows=await view();
  assert.deepEqual(rows.map(x=>x.stockStatus),["available","sold-out","enquire","unavailable"]);
  for(const p of rows){for(const k of ["qty","sku","unit_paise","reorder_level","catalog_id"])assert.equal(p[k],undefined)}
  assert.equal((await fetch(base+"/products/admin")).status,401);
  assert.equal((await fetch(base+"/operations/inventory")).status,401);
  const privateRows=await (await fetch(base+"/operations/inventory",{headers:auth})).json();
  assert.equal(privateRows.find(i=>i.id===small.id).qty,2);
  const enquire=productId=>fetch(base+"/enquiries",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:"Test retailer",phone:"9999999999",items:[{productId,quantity:1}]})});
  assert.equal((await enquire("large")).status,400);
  assert.equal((await enquire("small")).status,201);
  service.createInvoice({name:"Test retailer",phone:"9999999999",requestKey:"last-units",lines:[{inventoryId:small.id,quantity:2}]},"test");
  assert.equal((await view()).find(p=>p._id==="small").stockStatus,"sold-out");
  service.adjustStock(large.id,{delta:3,reason:"Fictional delivery"},"test");
  assert.equal((await view()).find(p=>p._id==="large").stockStatus,"available");
  assert.equal((await enquire("large")).status,201);
  assert.equal((await (await fetch(base+"/products/small")).json()).stockStatus,"sold-out");
 }finally{await new Promise(resolve=>server.close(resolve));store.close()}
});
