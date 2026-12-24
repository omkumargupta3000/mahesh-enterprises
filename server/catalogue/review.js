import {existsSync,readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {resolve,basename} from "node:path";
import lines from "./observedLines.json" with {type:"json"};
import express from "express";
import {protect} from "../middleware/authMiddleware.js";
const normal=s=>String(s??"").normalize("NFKD").replace(/\p{Diacritic}/gu,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const key=p=>normal(p.name);
const folder=fileURLToPath(new URL("../data/catalogue-review/",import.meta.url));
export const observedLines=lines;
function privateRows(name,local){
 const file=resolve(folder,name);
 return local&&existsSync(file)?JSON.parse(readFileSync(file,"utf8")):[];
}
function localImage(row,local){
 const file=row.file;
 return local&&file&&basename(file)===file&&existsSync(resolve(folder,"images",file))?"/catalogue-review-images/"+file:"";
}
function candidate(row,local){
 const image=localImage(row,local);
 return {_id:"review-"+row.id,name:row.name,brand:row.brand,category:row.category,packSize:row.packSize,
  price:null,priceKind:"Enquiry",enquiryOnly:true,availability:true,reviewPending:true,
  description:"Catalogue reference only. Exact pack, stock and price must be confirmed by the shop.",
  image,referencePhoto:Boolean(image)};
}
// Read-only supplementary catalogue. Existing shop rows always win on identity.
export function reviewCatalogue(base){
 async function find(){const original=await base.find(),keys=new Set(original.map(key));return [...original,...lines.filter(r=>!keys.has(key(r))).map(r=>candidate(r,false))];}
 return {find,async findById(id){if(String(id).startsWith("review-"))return (await find()).find(p=>p._id===id)||null;return base.findById(id);}};
}
export function reviewRoutes(local=false){
 const router=express.Router();
 router.get("/",protect,(_req,res)=>{
  res.set("Cache-Control","no-store");
  const packs=privateRows("reviewPacks.json",local),reconciled=privateRows("reviewSourceIndex.json",local),observations=privateRows("observations.json",local);
  res.json({candidates:packs.map(r=>({...r,image:localImage(r,local)})),reconciled:reconciled.map(r=>({...r,image:localImage(r,local)})),observations,observedLines:lines});
 });
 return router;
}
export function mountReviewPhotos(app){
 app.use("/catalogue-review-images",express.static(resolve(folder,"images"),{index:false,dotfiles:"deny",fallthrough:false,setHeaders:res=>res.setHeader("X-Content-Type-Options","nosniff")}));
}
