// Curated, already approved catalogue crops; no new photos or fictional SKUs.
// These are category examples, not a new product or bundle.
const photo=(id)=>"/images/catalogue/"+id+".jpg";
export const categoryVisuals={
 "Hair Care":{layout:"row",photos:["de3690d8613e67f908243187","ad2bf89df4d3db699924aa6e","e17078d90f8578cf11675876"]},
 "Skin Care":{layout:"row",photos:["22b82286340fb8ba4d0a0f9a","6b5dc20b92bfa3f7014ab231"]},
 "Bath & Hygiene":{layout:"stack",photos:["ce6c052db2ad550a291b0737","ad11b54b9d7d898c3005225d"]},
 "Detergent":{layout:"row",photos:["b9ebb273151da99613a771aa","36f42e1357a78dc350c6368e"]},
 "Dishwash":{layout:"row",photos:["3acfe696c8686219ca23ada8","90f12593f1d5d9ff89ed907b"]},
 "Cosmetics":{layout:"row",photos:["1b2ac9d3425b7902dcccd3d6"]},
 "Oral Care":{layout:"stack",photos:["0544e1e93affcad6374f85b0","30968227ed4e4475e145b4c7"]},
 "Talc & Grooming":{layout:"row",photos:["bee19556f340956fb908cebc","39d8cdb316c5cd22be6ae259"]},
 "Feminine Hygiene":{layout:"row",photos:["4a134ca6d38f3e127956d1ca"]},
 "Fragrance & Deodorant":{layout:"row",photos:["5a91981ae6fb478dd0e033d5"]}
};
export function categoryPictures(category,products){
 const visual=categoryVisuals[category];
 if(!visual)return {layout:"row",images:[]};
 const available=new Set(products.filter(p=>p.category===category).map(p=>p.image));
 return {layout:visual.layout,images:visual.photos.map(photo).filter(path=>available.has(path))};
}
