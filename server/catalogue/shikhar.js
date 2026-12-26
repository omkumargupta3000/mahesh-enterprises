import captures from "./shikharPacks.json" with {type:"json"};

// Snapshot contains only verified normal-stock non-food supplier product labels,
// pack selection, per-unit MRP and approved cropped product photos.
// Supplier availability says nothing about the shop's actual inventory.
export const shikharPacks=captures;
const plain=row=>typeof row?.toObject==="function"?row.toObject():row;
const norm=value=>String(value??"").normalize("NFKD").replace(/\p{Diacritic}/gu,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const identity=product=>norm(product.name)+"|"+norm(product.packSize);
const key=product=>"shikhar-"+product.id;
const refId=product=>"ref-"+product.id;
const captureKeys=product=>new Set([identity(product),...(product.aliases||[]).map(identity)]);
const fields=product=>({
 sourceName:product.sourceName,sourcePack:product.sourcePack,sourceMRP:product.sourceMRP,
 subcategory:product.subcategory,sourceLabel:product.sourceLabel,
 retailMarginPercent:product.retailMarginPercent
});

// Preserve original database identity, price, availability and existing photo when
// there is no trustworthy matching crop. Keep a separate dated supplier MRP.
function enrichExisting(existing,product,preferCapturePhoto){
 const replaceImage=product.image&&(!existing.image||existing.referencePhoto||(preferCapturePhoto&&!existing.image.startsWith("/uploads/")));
 return {...plain(existing),...fields(product),...(replaceImage?{image:product.image,referencePhoto:false}:{})};
}
function standalone(product,id){
 const {name,category,packSize,price,priceKind,description,image,enquiryOnly,availability}=product;
 return {_id:id,name,category,packSize,price,priceKind,description,image,enquiryOnly,availability,...fields(product)};
}
export function mergeShikharRows(base,idFor=refId,{preferCapturePhoto=true}={}){
 const rows=base.map(plain),byIdentity=new Map(),byId=new Map();
 for(let i=0;i<rows.length;i++){byIdentity.set(identity(rows[i]),i);if(rows[i]._id)byId.set(String(rows[i]._id),i);}
 for(const product of shikharPacks){
  // An admin-adopted reference (or demo seed) always keeps its existing identity.
  const adopted=byId.get(idFor(product));
  const matched=adopted??[...captureKeys(product)].map(k=>byIdentity.get(k)).find(i=>i!==undefined);
  if(matched!==undefined){
   // Adopted reference's explicit admin edits, including picture, must remain.
   rows[matched]=adopted!==undefined?{...rows[matched],...fields(product)}:enrichExisting(rows[matched],product,preferCapturePhoto);
  }else{
   const row=standalone(product,idFor(product));byIdentity.set(identity(row),rows.length);byId.set(String(row._id),rows.length);rows.push(row);
  }
 }
 return rows;
}

// Read-only snapshot overlay for new captured references. Real operational
// data is untouched. An explicit administrator edit of a snapshot record adopts
// it into the existing reference collection with that same stable id.
export function shikharCatalogue(base,references){
 const find=async()=>mergeShikharRows(await base.find(),refId,{preferCapturePhoto:false});
 async function findById(id){return (await find()).find(p=>String(p._id)===String(id))||null;}
 return {
  find,findById,create:(data)=>base.create(data),
  async findByIdAndUpdate(id,data,opts){
   const existing=await base.findById(id);
   if(existing)return base.findByIdAndUpdate(id,data,opts);
   const capture=shikharPacks.find(p=>refId(p)===String(id));
   if(!capture||!references)return null;
   const seed=standalone(capture,id);
   const {_id,priceKind,enquiryOnly,...record}=seed;
   // Only persistence on a normal, explicit authenticated admin edit. Keep
   // snapshot ID stable so existing enquiries/inventory links do not break.
   const set={...record,...data,packSize:seed.packSize,sourceLabel:capture.sourceLabel,observedAt:"2026-12-25"};
   await references.findOneAndUpdate({_id:capture.id},{$set:set,$setOnInsert:{key:key(capture)}},{upsert:true,new:true,runValidators:true});
   return findById(id);
  }
 };
}
