import {validRupeeAmount} from "../money.js";
import {createHash} from "node:crypto";
// One canonical row per product/pack, identified by supplier SKU when available.
const normalize=v=>String(v??"").normalize("NFKC").trim().replace(/\s+/g," ");
export function validateSupplierRow(row){
 const name=normalize(row.name),category=normalize(row.category),pack=normalize(row.pack),sourceSku=normalize(row.sourceSku);
 const source=normalize(row.source||"Distributor catalogue");
 const mrp=row.mrp==null||String(row.mrp).trim()===""?null:Number(row.mrp);
 if(!name||name.length>180||!category||category.length>80||!pack||pack.length>80||sourceSku.length>100||
 !["HUL Shikhar","Distributor catalogue","Shop inventory"].includes(source)|| (mrp!==null&&!validRupeeAmount(row.mrp)))throw Error("Invalid name, category, pack size, source, SKU or MRP");
 const identity=sourceSku?source.toLowerCase()+"|sku|"+sourceSku.toLowerCase():[source,name,pack].map(v=>v.toLowerCase()).join("|");
 return {key:createHash("sha256").update(identity).digest("hex"),source,name,category,pack,mrp,sourceSku,observedAt:new Date().toISOString().slice(0,10)};
}
export function parseCatalogueCsv(text){
 if(typeof text!=="string"||text.length>800000)throw Error("CSV exceeds 800 KB");
 let rows=[],row=[],field="",quoted=false;
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}
  else if(!quoted&&c===','){row.push(field);field="";}
  else if(!quoted&&(c==='\r'||c==='\n')){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);if(row.some(x=>x.trim()))rows.push(row);row=[];field="";}
  else field+=c;
 }
 if(quoted)throw Error("Unclosed quoted CSV field");
 row.push(field);if(row.some(x=>x.trim()))rows.push(row);
 const header=rows.shift()?.map(s=>s.replace(/^\uFEFF/,"").trim())||[];
 if(!["name","category","pack"].every(k=>header.includes(k))||new Set(header).size!==header.length)throw Error("CSV must contain name,category,pack; optional mrp,source,sourceSku");
 if(rows.length>2000)throw Error("Import up to 2000 rows at a time");
 return rows.map((r,i)=>{if(r.length!==header.length)throw Error("Wrong number of columns on CSV row "+(i+2));return Object.fromEntries(header.map((h,j)=>[h,r[j]]));});
}
export function previewRows(input){
 if(!Array.isArray(input)||input.length<1||input.length>2000)throw Error("Supply 1–2000 rows");
 const seen=new Set(),valid=[],errors=[];
 input.forEach((row,i)=>{try{let v=validateSupplierRow(row);if(seen.has(v.key))throw Error("Duplicate SKU/product pack in this file");seen.add(v.key);valid.push(v)}catch(e){errors.push({row:i+1,message:e.message})}});
 return {valid,errors};
}
export async function importDrafts(model,rows){
 const {valid,errors}=previewRows(rows);
 if(errors.length)return {imported:0,errors};
 const result=await model.bulkWrite(valid.map(v=>({updateOne:{filter:{key:v.key},update:{$setOnInsert:{...v,status:"Draft"}},upsert:true}})),{ordered:false});
 return {imported:result.upsertedCount,existing:valid.length-result.upsertedCount,errors:[]};
}
