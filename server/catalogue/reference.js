import {createHash} from "node:crypto";
const norm=v=>String(v??"").normalize("NFKC").trim().replace(/\s+/g," ");
export function toReference(row){
 const name=norm(row.name),category=norm(row.category),packSize=norm(row.packSize),price=Number(row.mrp);
 if(!name||name.length>180||!category||!packSize||!Number.isFinite(price)||price<=0||price>1e6)throw Error("Invalid reference product");
 const key=createHash("sha256").update([name.toLowerCase().replace(/['’]/g,""),packSize.toLowerCase()].join("|")).digest("hex");
 return {name,category,packSize,price,key,description:"",image:"",availability:true,sourceUrl:row.sourceUrl||"",sourceLabel:row.sourceLabel||"",observedAt:"2026-12-22"};
}
const isRef=id=>String(id).startsWith("ref-");
const serialize=(r,showPreview)=>{if(!r)return null;const {previewImage,previewSource,...safe}=r;const canPreview=!!showPreview&&!r.image&&!!previewImage;return {...safe,_id:"ref-"+String(r._id),priceKind:"MRP",enquiryOnly:true,...(canPreview?{image:previewImage,referencePhoto:true}:{})};};
// Public catalogue reads both collections. Admin edits keep reference price semantics and provenance.
export function combinedCatalogue(products,references,showPreview=false){
 return {
  async find(){const [p,r]=await Promise.all([products.find(),references.find().lean()]);return [...p,...r.map(item=>serialize(item,showPreview))];},
  async findById(id){return isRef(id)?serialize(await references.findById(String(id).slice(4)).lean(),showPreview):products.findById(id);},
  async create(data){return products.create(data);},
  async findByIdAndUpdate(id,data,opts){if(!isRef(id))return products.findByIdAndUpdate(id,data,opts);return serialize(await references.findByIdAndUpdate(String(id).slice(4),data,{...opts,new:true}).lean(),showPreview);},
  async findByIdAndDelete(id){return isRef(id)?references.findByIdAndDelete(String(id).slice(4)):products.findByIdAndDelete(id);}
 };
}
export async function importReferences(model,input){
 const items=[...new Map(input.map(toReference).map(v=>[v.key,v])).values()];
 const result=await model.bulkWrite(items.map(v=>({updateOne:{filter:{key:v.key},update:{$setOnInsert:v},upsert:true}})),{ordered:false});
 return {input:input.length,unique:items.length,inserted:result.upsertedCount,existing:items.length-result.upsertedCount};
}
