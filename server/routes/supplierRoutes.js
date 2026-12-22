import express from "express";
import SupplierProduct from "../models/SupplierProduct.js";
import {protect} from "../middleware/authMiddleware.js";
import {parseCatalogueCsv,previewRows,importDrafts} from "../supplier/catalogue.js";
export function supplierRoutes(model=SupplierProduct){
 const r=express.Router();r.use(protect);r.use(express.json({limit:"1mb"}));
 r.get("/",async(_req,res)=>{try{res.set("Cache-Control","no-store");res.json(await model.find().sort({name:1}).limit(2000));}catch{res.status(500).json({message:"Could not load supplier drafts"});}});
 r.post("/preview",(req,res)=>{try{res.json(previewRows(parseCatalogueCsv(req.body.csv)));}catch(e){res.status(400).json({message:e.message});}});
 r.post("/import",async(req,res)=>{try{const result=await importDrafts(model,parseCatalogueCsv(req.body.csv));res.status(result.errors.length?400:201).json(result);}catch(e){res.status(400).json({message:e.message});}});
 return r;
}
export default supplierRoutes();
