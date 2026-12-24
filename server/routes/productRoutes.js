import express from "express";
import Product from "../models/Product.js";
import { productControllers } from "../controllers/productController.js";
import { protect } from "../middleware/authMiddleware.js";
import {publicCatalogue} from "../catalogue/public.js";
export function productRoutes(model=Product,inventory,publicModel=model) {
  const router=express.Router();
  const c=productControllers(model),view=publicCatalogue(publicModel,inventory),pub=productControllers(view);
  router.get("/",(req,res)=>{res.set("Cache-Control","no-store");return pub.getProducts(req,res);});
  router.get("/admin",protect,c.getProducts);
  router.get("/:id",(req,res)=>{res.set("Cache-Control","no-store");return pub.getProductById(req,res);});
  router.post("/",protect,c.createProduct);
  router.put("/:id",protect,c.updateProduct);
  router.delete("/:id",protect,c.deleteProduct);
  return router;
}
export default productRoutes();
