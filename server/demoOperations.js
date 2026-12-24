// Local-only portfolio walkthrough. Never run this as the public business server.
import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import { mkdtempSync, rmSync } from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import { supplierRoutes } from "./routes/supplierRoutes.js";
import { productRoutes } from "./routes/productRoutes.js";
import { enquiryRoutes } from "./routes/enquiryRoutes.js";
import { mountImages } from "./routes/imageRoutes.js";
import {DemoModel} from "./demoModels.js";
import { randomBytes } from "node:crypto";
import {protect} from "./middleware/authMiddleware.js";
import { OperationsStore } from "./operations/store.js";
import { WholesaleService } from "./operations/service.js";
import { operationsRoutes } from "./operations/routes.js";
import {publicCatalogue} from "./catalogue/public.js";

process.env.JWT_SECRET=randomBytes(32).toString("hex");
const store=new OperationsStore(); // no live database, resets whenever this process restarts
const service=new WholesaleService(store);
const actor="demo-admin";
const stationery=service.addInventory({sku:"DEMO-N01",catalogId:"demo-notebook",name:"Demo notebook pack",unitPrice:"120",quantity:100,reorderLevel:20},actor);
const toy=service.addInventory({sku:"DEMO-T01",catalogId:"demo-toy",name:"Demo toy box",unitPrice:"250",quantity:25,reorderLevel:10},actor);
service.addInventory({sku:"DEMO-WASH-220",catalogId:"demo-wash-220",name:"Demo fabric conditioner · 220 ml",unitPrice:"50",quantity:12,reorderLevel:3},actor);
service.addInventory({sku:"DEMO-WASH-660",catalogId:"demo-wash-660",name:"Demo fabric conditioner · 660 ml",unitPrice:"120",quantity:0,reorderLevel:3},actor);
const inv=service.createInvoice({name:"Sample Retailer",phone:"9999999999",enquiryRef:"demo-enquiry-1",requestKey:"seed-order",lines:[{inventoryId:stationery.id,quantity:10},{inventoryId:toy.id,quantity:4}]},actor);
service.recordReceipt({bankRef:"DEMO-UPI-001",amount:"1000",receivedOn:new Date(Date.now()+19800000).toISOString().slice(0,10),invoiceNumber:inv.number},actor);

const app=express();
app.use(cors({origin:["http://localhost:5173","http://127.0.0.1:5173"]}));
app.use(express.json());
app.get("/api",(_req,res)=>res.send("Mahesh operations demo — fictional data only"));
app.post("/api/admin/login",(req,res)=>{
  if(req.body.username!=="demo"||req.body.password!=="DemoOnly!2027")return res.status(401).json({message:"Invalid demo credentials"});
  res.json({token:jwt.sign({id:actor},process.env.JWT_SECRET,{expiresIn:"2h"})});
});
app.post("/api/admin/logout",protect,(_req,res)=>res.json({authenticated:false}));
const images=mkdtempSync(join(tmpdir(),"mahesh-demo-images-"));
const catalog=new DemoModel([
  {_id:"demo-notebook",name:"Demo notebook pack",category:"Stationery",price:120,description:"Fictional sample product",availability:true},
  {_id:"demo-toy",name:"Demo toy box",category:"Toys",price:250,description:"Fictional sample product",availability:true},
  {_id:"demo-wash-220",name:"Demo fabric conditioner",category:"Detergent",packSize:"220 ml",price:62,priceKind:"MRP",availability:true},
  {_id:"demo-wash-660",name:"Demo fabric conditioner",category:"Detergent",packSize:"660 ml",price:145,priceKind:"MRP",availability:true}
]);
const enquiries=new DemoModel([{_id:"demo-enquiry-1",name:"Sample Retailer",phone:"9999999999",message:"Sample request",productName:"Demo notebook pack",status:"Pending"}]);
// Private supplier draft sandbox: no production models or credentials.
const supplierDrafts=new Map();
const supplierModel={
 find:()=>({sort:()=>({limit:()=>Promise.resolve([...supplierDrafts.values()])})}),
 bulkWrite:async commands=>{let upsertedCount=0;for(const command of commands){const row=command.updateOne.update.$setOnInsert;if(!supplierDrafts.has(row.key)){supplierDrafts.set(row.key,row);upsertedCount++;}}return {upsertedCount};}
};
app.use("/api/supplier-catalogue",supplierRoutes(supplierModel));
app.use("/api/products",productRoutes(catalog,service));
app.use("/api/enquiries",enquiryRoutes(enquiries,publicCatalogue(catalog,service)));
mountImages(app,images);
app.use((error,req,res,next)=>{if(res.headersSent)return next(error);res.status(error.status===413?413:error.status===404?404:400).json({message:error.status===413?"Image too large":"Request failed"});});
app.use("/api/operations",operationsRoutes(service,catalog));
const server=app.listen(5001,"127.0.0.1",()=>console.log("Local fictional ops demo: http://127.0.0.1:5001 • demo / DemoOnly!2027 • open http://localhost:5173/admin/operations"));
const shutdown=()=>server.close(()=>{store.close();rmSync(images,{recursive:true,force:true});process.exit(0)});
process.once("SIGINT",shutdown);process.once("SIGTERM",shutdown);
