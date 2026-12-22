import express from "express";
import { enquiryControllers } from "../controllers/enquiryController.js";
import { protect } from "../middleware/authMiddleware.js";
import {rateLimit} from "../middleware/rateLimit.js";
export function enquiryRoutes(model,catalogue){
 const r=express.Router(), c=enquiryControllers(model,catalogue);
 r.post("/",rateLimit({windowMs:10*60*1000,max:30}),c.createEnquiry);
 r.get("/",protect,c.getEnquiries);
 r.patch("/:id/status",protect,c.updateStatus);
 return r;
}
