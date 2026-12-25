// Brand is inferred from the displayed product name, not claimed supplier metadata.
const brands=[
 ["Baby Dove",/^baby dove\b/i],["Glow & Lovely",/^(?:glow|fair)\s*&\s*lovely\b/i],
 ["Clinic Plus",/^clinic plus\b/i],["Surf Excel",/^surf excel\b/i],["Wheel",/^wheel\b/i],["Rin",/^rin\b/i],["Vim",/^vim\b/i],["Sunlight",/^sunlight\b/i],["LUX",/^lux\b/i],["Lifebuoy",/^lifebuoy\b/i],["Hamam",/^hamam\b/i],["Liril",/^liril\b/i],["Closeup",/^close\s?up\b/i],["Rexona",/^rexona\b/i],["Clear",/^clear\b/i],["Domex",/^domex\b/i],["Lever Ayush",/^lever ayush\b/i],
 ["Swiss Beauty",/^swiss beauty\b/i],["Pond's",/^pond['’]?s\b/i],["TRESemmé",/^tresemme\b/i],
 ["Lakmé",/^lakm[eé]\b/i],["AcneSquad",/^acnesquad\b/i],["VWash",/^vwash\b/i],
 ...["Dove","Vaseline","Simple","Novology","Pears","Sunsilk","Indulekha","AXE","Comfort","Closeup","Pepsodent"].map(name=>[name,new RegExp("^"+name+"\\b","i")])
];
export const brandOf=p=>p.brand||brands.find(([,pattern])=>pattern.test(p.name||""))?.[0]||"Other";
const normalize=v=>String(v||"").normalize("NFKD").replace(/\p{Diacritic}/gu,"").toLowerCase().replace(/['’]/g,"").replace(/\s+/g," ").trim();
export const brandOptions=products=>[...new Set(products.map(brandOf))].sort((a,b)=>a.localeCompare(b));
const categoryOrder=["Hair Care","Skin Care","Bath & Hygiene","Detergent","Dishwash","Oral Care","Fragrance & Deodorant","Cosmetics","Talc & Grooming","Feminine Hygiene","Baby Care","Stationery"];
const categoryRank=name=>categoryOrder.includes(name)?categoryOrder.indexOf(name):categoryOrder.length;
export const categoryOptions=products=>[...new Set(products.map(p=>p.category).filter(Boolean))].sort((a,b)=>categoryRank(a)-categoryRank(b)||a.localeCompare(b));
// Imported supplier labels are preferred. Classify older records from their
// existing public title only; an unmatched record remains in its category.
const subcategoryRules=[
 ["Hair Care","Shampoo",/shampoo|shmp/i],["Hair Care","Conditioner",/conditioner/i],["Hair Care","Hair Oil",/hair oil/i],["Hair Care","Serum",/serum/i],
 ["Bath & Hygiene","Body Wash",/body wash|shower gel/i],["Bath & Hygiene","Hand Wash",/hand wash|handwash/i],["Bath & Hygiene","Soaps",/soap|bathing bar|cream bar|beauty bar/i],
 ["Skin Care","Face Wash",/face\s?wash|facial wash/i],["Skin Care","Sunscreen",/sunscreen|sun expert|spf/i],["Skin Care","Body Lotion",/lotion/i],["Skin Care","Petroleum Jelly",/jelly/i],["Skin Care","Lip Care",/lip/i],["Skin Care","Cream",/cream|creme/i],["Skin Care","Moisturiser",/moisturis|moisturiz|gel/i],
 ["Oral Care","Toothbrush",/tooth\s?brush/i],["Oral Care","Toothpaste",/tooth\s?paste|gel/i],
 ["Detergent","Fabric Conditioner",/comfort|fabric conditioner/i],["Detergent","Powder",/powder/i],["Detergent","Bars",/bar/i],["Detergent","Liquid",/liquid/i],
 ["Dishwash","Bars",/bar/i],["Dishwash","Liquid",/gel|liquid/i]
];
export function subcategoryOf(product){
 return product.subcategory||subcategoryRules.find(([category,,pattern])=>category===product.category&&pattern.test(product.name||""))?.[1]||"Other";
}
export const subcategoryOptions=(products,category)=>[...new Set(products.filter(p=>p.category===category).map(subcategoryOf))].sort((a,b)=>a.localeCompare(b));
export const labelOf=p=>p.name+(p.packSize?" · "+p.packSize:"");
export function filterCatalogue(products,{search="",category="All",subcategory="All",brand="All",sort="name"}={}){
 const searchText=v=>normalize(v).replace(/(\d)\s*(ml|ltr|kg|gm|g|l)\b/g,"$1$2");
 const terms=searchText(search).split(" ").filter(Boolean);
 const result=products.filter(p=>(category==="All"||p.category===category)&&(subcategory==="All"||subcategoryOf(p)===subcategory)&&(brand==="All"||brandOf(p)===brand)&&terms.every(t=>searchText([p.name,p.packSize,p.sourceName,p.sourcePack,p.category,subcategoryOf(p),brandOf(p)].join(" ")).includes(t)));
 return result.sort((a,b)=>sort==="name"?labelOf(a).localeCompare(labelOf(b)):typeof a.price!=="number"?typeof b.price!=="number"?labelOf(a).localeCompare(labelOf(b)):1:typeof b.price!=="number"?-1:(sort==="price-low"?a.price-b.price:b.price-a.price)||labelOf(a).localeCompare(labelOf(b)));
}
