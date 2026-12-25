import records from "./departmentPacks.json" with {type:"json"};

// Only the owner's collected, reviewed product references are launchable.
// The older observations and fictional demo fixtures remain private.
export const departmentPacks=records;
const plain=row=>typeof row?.toObject==="function"?row.toObject():row;
const norm=v=>String(v??"").normalize("NFKC").trim().toLowerCase().replace(/\s+/g," ");
const identity=p=>[norm(p.category),norm(p.name),norm(p.packSize)].join("|");
const refId=p=>"ref-"+p.id;
const metadata=p=>({
 catalogueSource:"department",brand:p.brand,subcategory:p.subcategory,
 sourceLabel:p.sourceLabel,sourceMRP:p.sourceMRP,supplierDiscountPercent:p.supplierDiscountPercent
});
function seed(p,id){const {id:ignored,...product}=p;return {...product,...metadata(p),_id:id};}

export function mergeDepartmentRows(base,idFor=refId){
 const rows=base.map(plain);
 const byId=new Map(rows.map((p,i)=>[String(p._id),i]));
 const byIdentity=new Map(rows.map((p,i)=>[identity(p),i]));
 for(const p of departmentPacks){
  const id=idFor(p),adopted=byId.get(id),matched=adopted??byIdentity.get(identity(p));
  if(matched!==undefined){
   const old=rows[matched];
   // A previously saved change wins, including explicitly hidden or unavailable products.
   rows[matched]={...seed(p,id),...old,...metadata(p),
    cataloguePublished:old.cataloguePublished??true,
    image:adopted!==undefined?old.image:(old.image||p.image)};
  }else{
   byId.set(id,rows.length);byIdentity.set(identity(p),rows.length);rows.push(seed(p,id));
  }
 }
 return rows;
}

// Production reads the same reviewed snapshot without mutating MongoDB.
// Only an authenticated admin edit adopts a snapshot into the reference collection.
export function departmentCatalogue(base,references){
 const find=async()=>mergeDepartmentRows(await base.find());
 const findById=async id=>(await find()).find(p=>String(p._id)===String(id))||null;
 return {
  find,findById,create:data=>base.create(data),
  async findByIdAndUpdate(id,data,opts){
   const existing=await base.findById(id);
   if(existing)return base.findByIdAndUpdate(id,data,opts);
   const capture=departmentPacks.find(p=>refId(p)===String(id));
   if(!capture||!references)return null;
   const {_id,...record}=seed(capture,id);
   await references.findOneAndUpdate({_id:capture.id},{
    $set:{...record,...data,observedAt:"2026-12-25"},
    $setOnInsert:{key:"department-"+capture.id}
   },{upsert:true,new:true,runValidators:true});
   return findById(id);
  }
 };
}
