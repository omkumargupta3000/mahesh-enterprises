// Brand is inferred from the displayed product name, not claimed supplier metadata.
const brands=[
 ["Baby Dove",/^baby dove\b/i],["Glow & Lovely",/^(?:glow|fair)\s*&\s*lovely\b/i],
 ["Clinic Plus",/^clinic plus\b/i],["Surf Excel",/^surf excel\b/i],["Lever Ayush",/^lever ayush\b/i],
 ["Swiss Beauty",/^swiss beauty\b/i],["Pond's",/^pond['’]?s\b/i],["TRESemmé",/^tresemme\b/i],
 ["Lakmé",/^lakm[eé]\b/i],["AcneSquad",/^acnesquad\b/i],["VWash",/^vwash\b/i],
 ...["Dove","Vaseline","Simple","Novology","Pears","Sunsilk","Indulekha","AXE","Comfort","Closeup","Pepsodent"].map(name=>[name,new RegExp("^"+name+"\\b","i")])
];
export const brandOf=p=>p.brand||brands.find(([,pattern])=>pattern.test(p.name||""))?.[0]||"Other";
const normalize=v=>String(v||"").normalize("NFKD").replace(/\p{Diacritic}/gu,"").toLowerCase().replace(/['’]/g,"").replace(/\s+/g," ").trim();
export const brandOptions=products=>[...new Set(products.map(brandOf))].sort((a,b)=>a.localeCompare(b));
export const categoryOptions=products=>[...new Set(products.map(p=>p.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
export const labelOf=p=>p.name+(p.packSize?" · "+p.packSize:"");
export function filterCatalogue(products,{search="",category="All",brand="All",sort="name"}={}){
 const terms=normalize(search).split(" ").filter(Boolean);
 const result=products.filter(p=>(category==="All"||p.category===category)&&(brand==="All"||brandOf(p)===brand)&&terms.every(t=>normalize([p.name,p.packSize,p.category,brandOf(p)].join(" ")).includes(t)));
 return result.sort((a,b)=>sort==="name"?labelOf(a).localeCompare(labelOf(b)):typeof a.price!=="number"?typeof b.price!=="number"?labelOf(a).localeCompare(labelOf(b)):1:typeof b.price!=="number"?-1:(sort==="price-low"?a.price-b.price:b.price-a.price)||labelOf(a).localeCompare(labelOf(b)));
}
