import express from "express";
import Product from "../models/Product.js";
import { productControllers } from "../controllers/productController.js";
import { protect } from "../middleware/authMiddleware.js";
export function productRoutes(model=Product) {
  const router=express.Router();
  const c=productControllers(model);
  router.get("/",c.getProducts);
  router.get("/:id",c.getProductById);
  router.post("/",protect,c.createProduct);
  router.put("/:id",protect,c.updateProduct);
  router.delete("/:id",protect,c.deleteProduct);
  return router;
}
export default productRoutes();
