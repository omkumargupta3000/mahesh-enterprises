import {validRupeeAmount} from "../money.js";
import Product from "../models/Product.js";
export function validatedProduct(body) {
  const { name, category, price, packSize="", priceKind="Listed", description="", image="", availability=true, cataloguePublished } = body || {};
  if (typeof name!=="string" || !name.trim() || name.length>160 ||
      typeof category!=="string" || !category.trim() || category.length>80 ||
      typeof packSize!=="string" || packSize.length>80 || !["Listed","MRP","Supplier","Enquiry"].includes(priceKind) ||
      !(priceKind==="Enquiry"?(price===null||price===""):validRupeeAmount(price)) ||
      (cataloguePublished!==undefined&&typeof cataloguePublished!=="boolean") ||
      typeof description!=="string" || description.length>2000 ||
      typeof image!=="string" || image.length>1000 ||
      (image && !/^\/(?:images|uploads)\/[\w .-]+$/.test(image) && !/^\/images\/catalogue\/[a-f0-9]{24}\.jpg$/.test(image) && !/^https:\/\//.test(image)) ||
      typeof availability!=="boolean") throw new Error("Invalid product details");
  return {name:name.trim(),category:category.trim(),price:priceKind==="Enquiry"?null:Number(price),...(cataloguePublished===undefined?{}:{cataloguePublished}),packSize:packSize.trim(),priceKind,description:description.trim(),image,availability};
}
export function productControllers(model) {
  return {
    getProducts: async (_req,res) => {
      try { res.json(await model.find()); } catch { res.status(500).json({message:"Failed to fetch products"}); }
    },
    getProductById: async (req,res) => {
      try {
        const p=await model.findById(req.params.id);
        if(!p)return res.status(404).json({message:"Product not found"});
        res.json(p);
      } catch { res.status(404).json({message:"Product not found"}); }
    },
    createProduct: async (req,res) => {
      try {res.status(201).json(await model.create(validatedProduct(req.body))); }
      catch {res.status(400).json({message:"Invalid product details or unable to save."});}
    },
    updateProduct: async (req,res) => {
      try {
        const data=validatedProduct(req.body);
        const old=await model.findById(req.params.id);
        if(!old)return res.status(404).json({message:"Product not found"});
        // Preserve source identity for reference variants; regular products can be edited.
        if(String(req.params.id).startsWith("ref-")&&old.catalogueSource!=="department"){if(data.price===null)throw Error("Reference MRP required");data.packSize=old.packSize;data.priceKind="MRP";}
        const p=await model.findByIdAndUpdate(req.params.id,data,{new:true,runValidators:true});
        if(!p)return res.status(404).json({message:"Product not found"});
        res.json(p);
      } catch {res.status(400).json({message:"Invalid product details or unable to save."});}
    },
    deleteProduct: async (req,res) => {
      try {
        const p=await model.findByIdAndUpdate(req.params.id,{availability:false},{new:true,runValidators:true});
        if(!p)return res.status(404).json({message:"Product not found"});
        res.json({message:"Product marked unavailable"});
      }catch{res.status(400).json({message:"Failed to delete product"});}
    }
  };
}
export const {getProducts,getProductById,createProduct,updateProduct,deleteProduct}=productControllers(Product);
