// Public résumé sandbox. Separate from production; never connects to MongoDB,
// reads shop records, sends messages, creates real payments, or accepts files.
import express from "express";
import jwt from "jsonwebtoken";
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { DemoModel } from "./demoModels.js";
import { productRoutes } from "./routes/productRoutes.js";
import { enquiryRoutes } from "./routes/enquiryRoutes.js";
import { operationsRoutes } from "./operations/routes.js";
import { publicCatalogue } from "./catalogue/public.js";
import { OperationsStore } from "./operations/store.js";
import { WholesaleService } from "./operations/service.js";

const CUSTOMER = {name:"Sample Retailer",phone:"0000000000"};
const packSeeds = [
  {_id:"demo-notebook",name:"Demo notebook pack",category:"Stationery",price:120,qty:100,reorder:20,unitPrice:"120",sku:"DEMO-N01"},
  {_id:"demo-toy",name:"Demo toy box",category:"Toys",price:250,qty:25,reorder:10,unitPrice:"250",sku:"DEMO-T01"},
  {_id:"demo-wash-220",name:"Demo fabric conditioner",category:"Detergent",packSize:"220 ml",price:62,qty:12,reorder:3,unitPrice:"50",sku:"DEMO-WASH-220"},
  {_id:"demo-wash-660",name:"Demo fabric conditioner",category:"Detergent",packSize:"660 ml",price:145,qty:0,reorder:3,unitPrice:"120",sku:"DEMO-WASH-660"},
  {_id:"demo-soap-100",name:"Demo bath soap",category:"Personal Care",packSize:"100 g",price:40,qty:48,reorder:8,unitPrice:"32.50",sku:"DEMO-SOAP-100"},
  {_id:"demo-soap-150",name:"Demo bath soap",category:"Personal Care",packSize:"150 g",price:60,qty:5,reorder:8,unitPrice:"48",sku:"DEMO-SOAP-150"},
  {_id:"demo-pencils",name:"Demo pencil set",category:"Stationery",price:80,qty:36,reorder:10,unitPrice:"65",sku:"DEMO-P01"},
  {_id:"demo-cream",name:"Demo care cream",category:"Cosmetics",packSize:"50 g",price:100,qty:22,reorder:5,unitPrice:"82.35",sku:"DEMO-C01"}
];
const cookie = (req,name) => req.headers.cookie?.split(";").map(x=>x.trim()).find(x=>x.startsWith(name+"="))?.slice(name.length+1);
function makeSession(id) {
  const store=new OperationsStore(), service=new WholesaleService(store), actor="demo-"+randomBytes(8).toString("hex");
  const catalog=new DemoModel(packSeeds.map(({qty,reorder,unitPrice,sku,...p})=>({...p,description:"Fictional demonstration product",priceKind:"MRP",availability:true})));
  const records=packSeeds.map(p=>service.addInventory({sku:p.sku,catalogId:p._id,name:p.name+(p.packSize?" · "+p.packSize:""),unitPrice:p.unitPrice,quantity:p.qty,reorderLevel:p.reorder},actor));
  const sale=service.createInvoice({...CUSTOMER,enquiryRef:"demo-enquiry-1",requestKey:"seed-order",lines:[{inventoryId:records[0].id,quantity:10},{inventoryId:records[1].id,quantity:4}]},actor);
  service.recordReceipt({bankRef:"DEMO-UPI-001",amount:"1000",receivedOn:new Date(Date.now()+19800000).toISOString().slice(0,10),invoiceNumber:sale.number},actor);
  const enquiries=new DemoModel([{...CUSTOMER,_id:"demo-enquiry-1",message:"Sample request",productName:"Demo notebook pack",status:"Closed"}]);
  const router=express.Router();
  router.use("/products",productRoutes(catalog,service));
  router.use("/enquiries",enquiryRoutes(enquiries,publicCatalogue(catalog,service)));
  router.use("/operations",operationsRoutes(service,catalog));
  router.get("/supplier-catalogue",(_req,res)=>res.status(403).json({message:"Supplier imports are disabled in the public demo."}));
  return {id,actor,store,router,expires:Date.now()+20*60*1000,mutations:0,inFlight:0,retired:false};
}

export function createPublicDemo({clientDir,secureCookies=true,maxSessions=24}={}) {
  const app=express();
  const sessions=new Map();
  // The key is generated on boot and used only by this demonstration process.
  process.env.JWT_SECRET=randomBytes(32).toString("hex");
  app.disable("x-powered-by");
  app.use((_req,res,next)=>{
    res.set({"X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"});
    next();
  });
  app.get("/health",(_req,res)=>res.json({status:"ok",mode:"portfolio-demo"}));
  app.get("/robots.txt",(_req,res)=>res.type("text/plain").send("User-agent: *\nDisallow: /\n"));
  app.use("/api",express.json({limit:"60kb"}));
  app.use("/api",(req,res,next)=>{
    res.set("Cache-Control","no-store");
    if(req.headers.authorization)return res.status(400).json({message:"Use the browser demo session only."});
    const now=Date.now();
    function retire(s){sessions.delete(s.id);s.retired=true;if(!s.inFlight)s.store.close();}
    for(const s of sessions.values())if(s.expires<=now)retire(s);
    let s=sessions.get(cookie(req,"mahesh_demo"));
    if(!s){
      if(sessions.size>=maxSessions)return res.status(503).json({message:"The demo is busy. Try again in a few minutes."});
      const id=randomBytes(24).toString("hex");
      s=makeSession(id);sessions.set(id,s);
      res.cookie("mahesh_demo",id,{httpOnly:true,sameSite:"strict",secure:secureCookies,maxAge:20*60*1000,path:"/"});
      res.clearCookie("mahesh_admin",{httpOnly:true,sameSite:"strict",secure:secureCookies,path:"/"});
    }
    s.inFlight++;
    let done=false; const finish=()=>{if(!done){done=true;s.inFlight--;if(!s.inFlight&&s.retired)s.store.close();}};
    res.on("finish",finish);res.on("close",finish);
    req.demo=s;
    req.retireDemo=()=>retire(s);
    // A demo admin token must belong to this specific random sandbox.
    const token=cookie(req,"mahesh_admin");
    if(token)try{
      if(jwt.verify(token,process.env.JWT_SECRET,{algorithms:["HS256"]}).id!==s.actor)return res.status(401).json({message:"Please reopen the demo admin."});
    }catch{return res.status(401).json({message:"Demo session expired. Refresh the page."});}
    // Disable public file uploads, private imports and external image URLs.
    if(/(?:^\/images|^\/supplier-catalogue|^\/operations\/(?:inventory\/setup|receipts\/import))/.test(req.path))
      return res.status(403).json({message:"Files and imports are disabled in the public demo. Use fictional manual entries instead."});
    if(!["GET","HEAD"].includes(req.method)){
      if(req.path!=="/demo/reset"&&++s.mutations>100)return res.status(429).json({message:"Demo action limit reached. Start a fresh demo later."});
      if(req.body&&typeof req.body==="object"){
        if(req.body.image)req.body.image="";
        if(req.path==="/operations/receipts"&&!/^DEMO-[A-Z0-9-]{1,40}$/i.test(req.body.bankRef??""))return res.status(400).json({message:"Use a fictional reference starting DEMO-, e.g. DEMO-002."});
        if(req.path==="/enquiries"||req.path==="/operations/invoices")Object.assign(req.body,CUSTOMER);
        if(req.path==="/enquiries")req.body.message="Fictional demonstration enquiry";
      }
    }
    next();
  });
  app.get("/api",(_req,res)=>res.json({mode:"portfolio-demo",description:"Fictional data only"}));
  app.post("/api/admin/login",(req,res)=>{
    // Intentionally open demo login, not real admin authentication. Tokens
    // are scoped to the current session and cannot access the production app.
    const token=jwt.sign({id:req.demo.actor},process.env.JWT_SECRET,{algorithm:"HS256",expiresIn:"20m"});
    res.cookie("mahesh_admin",token,{httpOnly:true,sameSite:"strict",secure:secureCookies,maxAge:20*60*1000,path:"/"});
    res.json({authenticated:true});
  });
  app.post("/api/admin/logout",(_req,res)=>{
    res.clearCookie("mahesh_admin",{httpOnly:true,sameSite:"strict",secure:secureCookies,path:"/"});res.json({authenticated:false});
  });
  app.post("/api/demo/reset",(req,res)=>{
    req.retireDemo();res.clearCookie("mahesh_demo",{httpOnly:true,sameSite:"strict",secure:secureCookies,path:"/"});
    res.clearCookie("mahesh_admin",{httpOnly:true,sameSite:"strict",secure:secureCookies,path:"/"});res.json({reset:true});
  });
  app.use("/api",(req,res,next)=>req.demo.router(req,res,next));
  app.use("/api",(_req,res)=>res.status(404).json({message:"Demo route not found"}));
  if(clientDir){
    app.get("/images/lipstick-real.jpg",(_req,res)=>res.sendStatus(404));
    app.use(express.static(clientDir));
    app.get("*",(_req,res)=>res.sendFile(resolve(clientDir,"index.html")));
  }
  app.use((_error,_req,res,_next)=>res.status(400).json({message:"Invalid demo request."}));
  return {app,close:()=>{for(const s of sessions.values())s.store.close();sessions.clear();}};
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const clientDir=fileURLToPath(new URL("../client/dist",import.meta.url));
  const {app}=createPublicDemo({clientDir,secureCookies:process.env.DEMO_LOCAL!=="1"});
  app.listen(Number(process.env.PORT||5001),process.env.DEMO_LOCAL==="1"?"127.0.0.1":"0.0.0.0",()=>console.log("Fictional résumé demo ready"));
}
