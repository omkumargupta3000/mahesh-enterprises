import {shoppingRoutes} from "./shopping/assistant.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import supplierRoutes from "./routes/supplierRoutes.js";
import {productRoutes} from "./routes/productRoutes.js";
import Product from "./models/Product.js";
import ReferenceProduct from "./models/ReferenceProduct.js";
import {shikharCatalogue} from "./catalogue/shikhar.js";
import {departmentCatalogue} from "./catalogue/departments.js";
import {combinedCatalogue} from "./catalogue/reference.js";
import {reviewCatalogue,reviewRoutes,mountReviewPhotos} from "./catalogue/review.js";
import {publicCatalogue} from "./catalogue/public.js";
import authRoutes from "./routes/authRoutes.js";
import {enquiryRoutes} from "./routes/enquiryRoutes.js";
import Enquiry from "./models/Enquiry.js";
import connectDB from "./config/db.js";
import { mountImages } from "./routes/imageRoutes.js";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { OperationsStore } from "./operations/store.js";
import { WholesaleService } from "./operations/service.js";
import { operationsRoutes } from "./operations/routes.js";

dotenv.config();

// Existing catalogue, enquiries and admin records remain in MongoDB.
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < (process.env.NODE_ENV==="production"?32:16)) throw new Error("Configure a strong JWT_SECRET");
await connectDB();

const app = express();
app.disable("x-powered-by");
app.use((_req,res,next)=>{
  res.set({"X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"strict-origin-when-cross-origin"});
  next();
});
if(process.env.TRUST_PROXY_HOPS){
  const hops=Number(process.env.TRUST_PROXY_HOPS);
  if(!Number.isSafeInteger(hops)||hops<1||hops>5)throw new Error("Invalid TRUST_PROXY_HOPS");
  app.set("trust proxy",hops);
}

const origins=(process.env.CLIENT_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173").split(",").map(s=>s.trim());
app.use(cors({origin:origins,credentials:true}));
app.use(express.json({limit:"1mb"}));

app.get("/api", (req, res) => {
  res.send("Mahesh Enterprises API is running");
});

mountImages(app,process.env.UPLOAD_DIR||"data/uploads");
const localReferencePreviews=process.env.NODE_ENV!=="production"&&["127.0.0.1","localhost"].includes(process.env.HOST||"127.0.0.1");
if(localReferencePreviews)app.use("/reference-previews",express.static(resolve("data/reference-previews"),{index:false,dotfiles:"deny",fallthrough:false,setHeaders:res=>res.setHeader("X-Content-Type-Options","nosniff")}));
const catalogue=departmentCatalogue(shikharCatalogue(combinedCatalogue(Product,ReferenceProduct,localReferencePreviews),ReferenceProduct),ReferenceProduct);
const review=reviewCatalogue(catalogue,localReferencePreviews);
if(localReferencePreviews)mountReviewPhotos(app);
else app.use("/catalogue-review-images",(_req,res)=>res.sendStatus(404));
app.use("/api/catalogue-review",reviewRoutes(localReferencePreviews));
const operations = new WholesaleService(new OperationsStore(resolve(process.env.OPERATIONS_DB || "data/operations.sqlite")));
app.use("/api/shopping",shoppingRoutes(publicCatalogue(review,operations)));
app.use("/api/products", productRoutes(catalogue,operations,review));
app.use("/api/supplier-catalogue", supplierRoutes);
app.use("/api/admin", authRoutes);
app.use("/api/enquiries", enquiryRoutes(Enquiry,publicCatalogue(review,operations)));
app.use("/api/operations", operationsRoutes(operations,catalogue));
// Optional same-origin deployment: Express serves the built React SPA.
if(process.env.SERVE_CLIENT==="1"){
 const root=fileURLToPath(new URL("../client/dist/",import.meta.url));
 if(!existsSync(resolve(root,"index.html")))throw new Error("Build the client before serving it");
 app.use(express.static(root));
 app.get("*",(req,res,next)=>{
  if(req.path.startsWith("/api/")||req.path.startsWith("/uploads/"))return next();
  res.sendFile(resolve(root,"index.html"));
 });
}
app.use((error,req,res,next)=>{ if(res.headersSent)return next(error); res.status(error.status===413?413:error.status===404?404:400).json({message:error.status===413?"Image or request too large":"Request could not be processed"}); });
const PORT = process.env.PORT || 5001;

app.listen(PORT, process.env.HOST || "127.0.0.1", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
