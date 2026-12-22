// Group only variants with the same product identity. Keep every underlying catalogue ID.
const normalize=value=>String(value||"").normalize("NFKC").toLowerCase().replace(/['’]/g,"").replace(/\s+/g," ").trim();
// Explicit equivalent labels seen in the catalogue. Never fuzzy-match different formulas, fragrances or SPF.
const equivalents=[
 ["Dove Daily Shine Shampoo","Dove Daily Shine Therapy Shampoo"],
 ["Dove Intense Repair Conditioner","Dove Intense Repair Conditioner 175 Conditioner"],
 ["Dove Cream Beauty Bathing Bar","Dove Cream Beauty Bathing Bar (125gm Each)","Dove Cream Beauty Bathing Soap"],
 ["Dove Pink Beauty Bathing Bar","Dove Pink Beauty Bathing Bar (125gm Each) 3 units","Dove Pink Beauty Bathing Bar (125gm Each) 5 units"],
 ["Lakme Peach Milk Soft Cream","Lakme Peach Milk Soft Creme"],
 ["Sunsilk Black Shine Shampoo","Sunsilk Shampoo Stunning Black Shine"],
 ["VWash Plus Expert Intimate Hygiene Liquid","VWash Plus Expert Intimate Hygiene Liquid Wash"],
 ["Vaseline Intensive Body Care Cocoa Glow Lotion","Vaseline Intensive Body Care Lotion Cocoa Glow","Vaseline Body Care Lotion Cocoa Glow","Vaseline Cocoa Glow Lotion"],
 ["Vaseline Intensive Body Care Deep Moisture Lotion","Vaseline Intensive Body Care Deep Moisturising Lotion","Vaseline Deep Moisture Lotion"],
 ["Vaseline Aloe Fresh Lotion","Vaseline Intensive Body Care Aloe Fresh Lotion"]
];
const names=new Map(equivalents.flatMap(([primary,...aliases])=>[primary,...aliases].map(name=>[normalize(name),primary])));
export function familyTitle(p){return names.get(normalize(p.name))||p.name;}
const keyOf=p=>p.packSize?normalize(p.category)+"|"+normalize(familyTitle(p)):"single|"+p._id;
const sizeNumber=p=>Number(String(p.packSize||"").match(/\d+(?:\.\d+)?/)?.[0]||0);
const sizeSort=(a,b)=>sizeNumber(a)-sizeNumber(b)||String(a.packSize).localeCompare(String(b.packSize))||String(a._id).localeCompare(String(b._id));
export const statusLabel=p=>({available:"Available","sold-out":"Sold out",unavailable:"Not available",enquire:"Check availability"}[p.stockStatus]||(p.availability===false?"Not available":"Check availability"));
export const canEnquire=p=>p&&p.availability!==false&&p.stockStatus!=="sold-out"&&p.stockStatus!=="unavailable";
export const quantityValid=q=>/^\d+$/.test(String(q))&&Number(q)>=1&&Number(q)<=9999;
export function groupCatalogue(products,matched=products){
 const byKey=new Map();
 for(const p of products){
   const key=keyOf(p);
   if(!byKey.has(key))byKey.set(key,[]);
   byKey.get(key).push(p);
 }
 const matches=new Map();
 for(const p of matched){
   const key=keyOf(p);
   if(!matches.has(key))matches.set(key,[]);
   matches.get(key).push(p);
 }
 return [...matches].map(([key,matching])=>{
   const variants=[...byKey.get(key)].sort(sizeSort);
   // Prefer a genuine uploaded / authorized photo. A reference photo is only shown when the API allows local previews.
   const imageVariant=variants.find(p=>p.image&&!p.referencePhoto)||variants.find(p=>p.image);
   const preferred=matching.length===1?matching[0]:matching.find(p=>p.stockStatus==="available")||matching.find(canEnquire)||matching[0];
   return {key,title:familyTitle(variants[0]),category:variants[0].category,variants,image:imageVariant?.image||"",referencePhoto:!!imageVariant?.referencePhoto,preferredId:preferred._id};
 });
}
export const selectedVariant=(group,id)=>group.variants.find(p=>p._id===id)||group.variants.find(p=>p._id===group.preferredId)||group.variants[0];
