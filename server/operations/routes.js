import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { BusinessError } from "./service.js";
import { parseReceiptCsv } from "./csv.js";
export function operationsRoutes(service,catalogue) {
  const router=express.Router();
  router.use(protect);
  router.use((req,res,next)=>{ if(typeof req.adminId!=="string"||!req.adminId)return res.status(401).json({message:"Invalid admin identity"});res.set("Cache-Control","no-store");next(); });
  const route=fn=>async(req,res)=>{try{res.json(await fn(req));}catch(e){if(e instanceof BusinessError)return res.status(e.status).json({message:e.message});console.error("Operations error:",e.message);res.status(500).json({message:"Unable to complete operation"});}};
  router.get("/summary",route(()=>service.summary()));
  router.get("/reports/sales",route(req=>service.salesReport(req.query.from,req.query.to)));
  router.get("/reports/retailers",route(()=>service.retailerBalances()));
  router.get("/inventory",route(()=>service.listInventory()));
  router.post("/inventory",route(async req=>{
    const input=req.body||{};
    if(input.catalogId){
      if(!catalogue)throw new BusinessError("Catalogue unavailable",503);
      if(typeof input.catalogId!=="string")throw new BusinessError("Invalid catalogue ID");
      const p=await catalogue.findById(input.catalogId).catch(()=>null);
      if(!p)throw new BusinessError("Unknown catalogue product");
      return service.addInventory({...input,name:p.name+(p.packSize?" · "+p.packSize:"")},req.adminId);
    }
    return service.addInventory(input,req.adminId);
  }));
  router.post("/inventory/setup",route(async req=>{
    if(!catalogue)throw new BusinessError("Catalogue setup unavailable",503);
    if(typeof req.body.preview!=="boolean"||!Array.isArray(req.body.rows)||req.body.rows.length>250)throw new BusinessError("Invalid stock setup request");
    const products=await catalogue.find(),byId=new Map(products.map(p=>[String(p._id),p]));
    const rows=req.body.rows.map(r=>{const p=byId.get(r.catalogId);if(!p)throw new BusinessError("Unknown catalogue product: "+String(r.catalogId).slice(0,80));return {...r,name:p.name+(p.packSize?" · "+p.packSize:"")};});
    return service.setupInventory(rows,req.adminId,req.body.preview);
  }));
  router.post("/inventory/:id/pricing",route(req=>service.updateInventory(req.params.id,req.body,req.adminId)));
  router.post("/inventory/:id/adjust",route(req=>service.adjustStock(req.params.id,req.body,req.adminId)));
  router.get("/stock-history",route(()=>service.stockHistory()));
  router.get("/invoices",route(()=>service.listInvoices()));
  router.get("/invoices/:id",route(req=>service.invoiceDetail(req.params.id)));
  router.post("/invoices",route(req=>service.createInvoice(req.body,req.adminId)));
  router.post("/invoices/:id/void",route(req=>service.voidInvoice(req.params.id,req.adminId)));
  router.get("/receipts",route(()=>service.listReceipts()));
  router.post("/receipts",route(req=>service.recordReceipt(req.body,req.adminId)));
  router.post("/receipts/import",route(req=>{
    const rows=parseReceiptCsv(req.body.csv);
    // Each row is committed independently. Row results make partial imports safe to retry.
    return {results:rows.map(({row,record})=>{
      if(!record)return {row,status:"error",message:"Expected four columns"};
      try { const r=service.recordReceipt(record,req.adminId); return {row,reference:r.bank_ref,status:r.replayed?"duplicate":r.invoice_id?"matched":"unmatched"}; }
      catch(e){if(e instanceof BusinessError)return {row,reference:record.bankRef,status:"error",message:e.message};throw e;}
    })};
  }));
  router.post("/receipts/:id/reconcile",route(req=>service.reconcile(req.params.id,req.body.invoiceId,req.adminId)));
  router.post("/receipts/:id/unmatch",route(req=>service.unmatchReceipt(req.params.id,req.body.reason,req.adminId)));
  router.get("/audit",route(()=>service.audit()));
  return router;
}
