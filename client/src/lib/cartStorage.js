// Local storage is an optional convenience, not a trusted order source.
// Preserve valid existing packs, including the old department's saved lines;
// the public catalogue and enquiry endpoint decide whether they can be used.
const validText=(value,max)=>typeof value==="string"&&value.trim().length>0&&value.length<=max;
export function parseCart(raw) {
 try{
  const rows=JSON.parse(raw||"[]");
  if(!Array.isArray(rows))return [];
  const unique=new Map();
  for(const row of rows){
   if(!row||!validText(row._id,80)||!validText(row.name,200)||!validText(row.category,80)||!Number.isInteger(row.quantity)||row.quantity<1||row.quantity>9999)continue;
   if(unique.has(row._id)){
    const first=unique.get(row._id);
    first.quantity=Math.min(9999,first.quantity+row.quantity);
    continue;
   }
   unique.set(row._id,{_id:row._id,name:row.name,category:row.category,packSize:typeof row.packSize==="string"?row.packSize:"",image:typeof row.image==="string"?row.image:"",price:typeof row.price==="number"&&Number.isFinite(row.price)&&row.price>=0?row.price:null,priceKind:["MRP","Supplier","Enquiry"].includes(row.priceKind)?row.priceKind:"Listed",...(row.cataloguePublished===undefined?{}:{cataloguePublished:row.cataloguePublished===true}),quantity:row.quantity});
  }
  return [...unique.values()];
 }catch{return [];}
}
