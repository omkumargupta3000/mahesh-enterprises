import express from "express";
import Enquiry from "../models/Enquiry.js";
import { enquiryControllers } from "../controllers/enquiryController.js";
import { protect } from "../middleware/authMiddleware.js";
export function enquiryRoutes(model=Enquiry){
 const r=express.Router(), c=enquiryControllers(model);
 r.post("/",c.createEnquiry);
 r.get("/",protect,c.getEnquiries);
 r.patch("/:id/status",protect,c.updateStatus);
 return r;
}
export default enquiryRoutes();
