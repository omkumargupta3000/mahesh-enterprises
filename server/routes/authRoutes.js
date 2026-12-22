import express from "express";
import {loginAdmin,logoutAdmin,loginWith} from "../controllers/authController.js";
import {rateLimit} from "../middleware/rateLimit.js";
import {protect} from "../middleware/authMiddleware.js";

export function authRoutes(model){
 const router=express.Router();
 router.post("/login",rateLimit({windowMs:15*60*1000,max:20}),model?loginWith(model):loginAdmin);
 router.post("/logout",protect,logoutAdmin);
 router.get("/session",protect,(_req,res)=>res.json({authenticated:true}));
 return router;
}
export default authRoutes();
