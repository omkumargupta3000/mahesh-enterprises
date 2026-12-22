import express from "express";
import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { join, resolve } from "node:path";
import { protect } from "../middleware/authMiddleware.js";

const formats = {
  "image/png": { ext: "png", valid: b => b.length > 24 && b.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) },
  "image/jpeg": { ext: "jpg", valid: b => b.length > 4 && b[0]===255 && b[1]===216 && b[2]===255 && b.at(-2)===255 && b.at(-1)===217 },
  "image/webp": { ext: "webp", valid: b => b.length > 16 && b.toString("ascii",0,4)==="RIFF" && b.toString("ascii",8,12)==="WEBP" }
};
export function mountImages(app, directory) {
  const storage = resolve(directory);
  app.use("/uploads", express.static(storage, {
    fallthrough: false, dotfiles: "deny", index: false, immutable: true, maxAge: "7d",
    setHeaders: res => res.setHeader("X-Content-Type-Options","nosniff")
  }));
  app.post("/api/images", protect, express.raw({type:"image/*",limit:"5mb"}), async(req,res)=>{
    const format = formats[req.headers["content-type"]];
    if (!format || !Buffer.isBuffer(req.body) || !format.valid(req.body))
      return res.status(415).json({message:"Choose a valid JPEG, PNG or WebP photo under 5 MB."});
    try {
      await mkdir(storage,{recursive:true});
      const name = randomUUID()+"."+format.ext;
      await writeFile(join(storage,name),req.body,{flag:"wx"});
      res.status(201).json({image:"/uploads/"+name});
    } catch {
      res.status(500).json({message:"Could not save the image. Check the server's storage."});
    }
  });
}
