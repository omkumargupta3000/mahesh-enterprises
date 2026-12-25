import {brandOf} from "./catalogue.js";
// Group product families for browsing. Keep every underlying pack ID, including formula differences.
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
 ["Vaseline Aloe Fresh Lotion","Vaseline Intensive Body Care Aloe Fresh Lotion"],
 ["Vaseline HB Gluta Hya Serum","Vaseline Hb Gluta Hya Serum"]
];
const names=new Map(equivalents.flatMap(([primary,...aliases])=>[primary,...aliases].map(name=>[normalize(name),primary])));
// Explicit retail product families where supplier titles differ. Keep the printed type
// in the selector and cart; do not imply a different formula is only a bigger bottle.
const families=[
 {title:"Clinic Plus Shampoo",types:[
   ["Clinic Plus Shampoo","Type not specified"],
   ["Clinic Plus Shampoo Strong & Long","Strong & Long"],
   ["Clinic Plus Strong & Thick Shampoo","Strong & Thick"]
 ]},
 {title:"Indulekha Bringha Shampoo",types:[
   ["Indulekha Bringha Shampoo","Bringha"],
   ["Indulekha Bringha Ayurvedic Shampoo","Ayurvedic"],
   ["Indulekha Bringha Hair Fall Control Shampoo","Hair Fall Control"]
 ]},
 {title:"Pond’s Cold Cream",types:[
   ["Ponds Cold Cream","Cold Cream"],
   ["Pond's Moisturising Cold Cream","Moisturising Cold Cream"]
 ]},
 {title:"Pond’s Light Moisturiser Cream",types:[
   ["Ponds Light Moist Cream","Light Moist Cream"],
   ["Ponds Light Moisturiser Cream","Light Moisturiser Cream"]
 ]},
 {title:"TRESemmé Hair Fall Defense Shampoo",types:[
   ["TRESemme Hair Fall Defense Shampoo","Hair Fall Defense"],
   ["TRESemme Hair Fall Defense + Shampoo","Hair Fall Defense+"],
   ["TRESemme Pro Collection Hair Fall Defense Shampoo","Pro Collection"]
 ]},
 {title:"TRESemmé Keratin Smooth Shampoo",types:[
   ["Tresemme Keratin Smooth Shampoo","Keratin Smooth"],
   ["TRESemme Keratin Smooth + Shampoo","Keratin Smooth+"]
 ]}
];
const typeByName=new Map(families.flatMap(({title,types})=>types.map(([name,type])=>[normalize(name),{title,type}])));
// Explicit format families: the customer sees one card, and chooses the formula
// BEFORE the pack size. Rules are limited by brand, actual category and product form.
const rules=[
 {category:"Hair Care",brands:["Clinic Plus","Dove","Indulekha","Sunsilk","TRESemmé"],test:/\bshampoo\b/i,title:"Shampoo",strip:/\bshampoo\b/gi},
 {category:"Hair Care",brands:["Dove","TRESemmé"],test:/\bconditioner\b/i,title:"Conditioner",strip:/\bconditioner\b/gi},
 {category:"Hair Care",brands:["Clinic Plus","Indulekha"],test:/\b(?:hair )?oil\b/i,title:"Hair Oil",strip:/\b(?:hair )?oil\b/gi},
 {category:"Bath & Hygiene",brands:["Dove","Pears","Lever Ayush"],test:/\b(?:soap|bathing bar)\b/i,title:"Bathing Soap / Bar",strip:/\b(?:soap|bathing bar)\b/gi},
 {category:"Oral Care",brands:["Closeup","Pepsodent"],test:/\btoothpaste\b/i,title:"Toothpaste",strip:/\btoothpaste\b/gi},
 {category:"Skin Care",brands:["Lakmé","Pond's","Glow & Lovely","Simple","Pears"],test:/\b(?:face\s?wash|facial gel wash)\b/i,title:"Face Wash",strip:/\b(?:face\s?wash|facial gel wash)\b/gi},
 {category:"Skin Care",brands:["Vaseline","Pond's"],test:/\blotion\b/i,title:"Body Lotion",strip:/$^/g},
 {category:"Skin Care",brands:["Lakmé"],test:/\bsun expert\b/i,title:"Sun Expert Sunscreen",strip:/\bsun expert\b/gi},
 {category:"Skin Care",brands:["Lakmé"],test:/\bpeach milk\b/i,title:"Peach Milk Moisturisers",strip:/\bpeach milk\b/gi},
 {category:"Skin Care",brands:["Lakmé"],test:/\bdeep cleanser\b/i,title:"Deep Cleanser",strip:/\bdeep cleanser\b/gi},
 {category:"Skin Care",brands:["Pond's"],test:/\bage miracle\b/i,title:"Age Miracle",strip:/\bage miracle\b/gi},
 {category:"Skin Care",brands:["Pond's"],test:/\b(?:hydra miracle|super light gel|light moist)/i,title:"Light Moisturisers",strip:/$^/g},
 {category:"Skin Care",brands:["AcneSquad","Novology","Simple","Vaseline"],test:/\bserum\b/i,title:"Serum",strip:/\bserum\b/gi},
 {category:"Skin Care",brands:["AcneSquad"],test:/\bspot corrector\b/i,title:"Spot Corrector",strip:/\bspot corrector\b/gi},
 {category:"Skin Care",brands:["Vaseline"],test:/\bjelly\b/i,title:"Petroleum Jelly",strip:/$^/g},
 {category:"Skin Care",brands:["Vaseline"],test:/\bbody (?:creme|cream|butter)\b/i,title:"Body Cream / Butter",strip:/$^/g},
 {category:"Skin Care",brands:["Glow & Lovely"],test:/\bcream\b/i,title:"Face Cream",strip:/$^/g},
 {category:"Feminine Hygiene",brands:["VWash"],test:/\bintimate hygiene\b/i,title:"Intimate Hygiene Wash",strip:/$^/g}
];
const brandPrefixes={"Pond's":/^pond['’]?s\s*/i,"Lakmé":/^lakm[eé]\s*/i,"TRESemmé":/^tresemm[eé]\s*/i,"Glow & Lovely":/^(?:fair|glow)\s*&\s*lovely\s*/i,"AcneSquad":/^acnesquad\s*/i};
function classify(p){
 const key=normalize(p.name);
 const canonical=names.get(key)||p.name;
 const explicit=typeByName.get(key);
 const brand=brandOf(p);
 const rule=rules.find(r=>r.category===p.category&&r.brands.includes(brand)&&r.test.test(canonical));
 if(rule){
   const prefix=brandPrefixes[brand]||new RegExp("^"+brand+"\\s*","i");
   let type=canonical.replace(prefix,"").replace(rule.strip,"").replace(/\s+/g," ").trim();
   // Clinic Plus generic source title doesn't identify a formula.
   if(brand==="Clinic Plus"&&rule.title==="Shampoo")type=explicit?.type||type;
   return {title:brand+" "+rule.title,type:type||"Type not specified"};
 }
 return explicit||{title:canonical,type:""};
}
export function familyTitle(p){return classify(p).title;}
export function variantType(p){return classify(p).type;}
export const variantTypeKey=p=>normalize(variantType(p));
export function variantLabel(p){return [variantType(p),p.packSize].filter(Boolean).join(" · ")||"Standard";}
export function cartProductName(group,p){return group.title+(variantType(p)?" · "+variantType(p):"");}
export function typeOptions(group){
 const types=new Map();
 for(const p of group.variants){
   const key=variantTypeKey(p);
   if(!types.has(key))types.set(key,{key,type:variantType(p),variants:[]});
   types.get(key).variants.push(p);
 }
 return [...types.values()];
}
export const variantsOfType=(group,type)=>group.variants.filter(p=>variantTypeKey(p)===normalize(type));
export function chooseTypeVariant(group,type,current){
 const choices=variantsOfType(group,type);
 return choices.find(v=>v.packSize===current?.packSize&&canEnquire(v))||choices.find(v=>v.stockStatus==="available")||choices.find(canEnquire)||choices[0];
}
const keyOf=p=>(p.packSize||p.reviewPending)?normalize(p.category)+"|"+normalize(familyTitle(p)):"single|"+p._id;
const sizeNumber=p=>Number(String(p.packSize||"").match(/\d+(?:\.\d+)?/)?.[0]||0);
const sizeSort=(a,b)=>sizeNumber(a)-sizeNumber(b)||String(a.packSize).localeCompare(String(b.packSize))||String(a._id).localeCompare(String(b._id));
export const statusLabel=p=>({available:"Available","sold-out":"Sold out",unavailable:"Not available",enquire:"Check availability"}[p.stockStatus]||(p.availability===false?"Not available":"Check availability"));
export const canEnquire=p=>p&&p.availability!==false&&p.stockStatus!=="sold-out"&&p.stockStatus!=="unavailable";
export const quantityValid=q=>/^\d+$/.test(String(q))&&Number(q)>=1&&Number(q)<=9999;
// Verified cleaner front-facing representative images already included in the
// catalogue. Preserve the original pack photos; never edit a source watermark.
// The card is labelled as representative if the family contains multiple packs.
const preferredDemoPhotos=new Set([
 "/images/catalogue/6ea822a5cf469d457c824704.jpg", // Pond's Light Moisturisers
 "/images/catalogue/7380160bad13ac906bb68273.jpg", // Clinic Plus Shampoo
 "/images/catalogue/cb177de62f307dbbe277fcec.jpg", // Lakmé Peach Milk Moisturisers
 "/images/catalogue/d1e59e723b72adeba3b4cb33.jpg"  // VWash Intimate Hygiene Wash
]);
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
   const variants=[...byKey.get(key)].sort((a,b)=>variantType(a).localeCompare(variantType(b))||sizeSort(a,b));
   // Prefer a genuine uploaded / authorized photo. A reference photo is only shown when the API allows local previews.
   const imageVariant=variants.find(p=>p.image&&!p.referencePhoto&&!p.image.startsWith("/images/catalogue/"))||variants.find(p=>preferredDemoPhotos.has(p.image)&&!p.referencePhoto)||variants.find(p=>p.image&&!p.referencePhoto)||variants.find(p=>p.image);
   const preferred=matching.length===1?matching[0]:matching.find(p=>p.stockStatus==="available")||matching.find(p=>!p.reviewPending&&canEnquire(p))||matching.find(canEnquire)||matching[0];
   return {key,title:familyTitle(variants[0]),category:variants[0].category,variants,hasTypes:variants.some(v=>!!variantType(v)),image:imageVariant?.image||"",referencePhoto:!!imageVariant?.referencePhoto,preferredId:preferred._id};
 });
}
export const selectedVariant=(group,id)=>group.variants.find(p=>p._id===id)||group.variants.find(p=>p._id===group.preferredId)||group.variants[0];
