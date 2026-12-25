// One small semantic palette: text and accents stay high contrast on pale
// surfaces. Category colours are independent of brands and do not imply deals.
export const categoryPalette={
 "Hair Care":["#6842a6","#f3edff","#ddcffa"],
 "Skin Care":["#a53768","#fff0f5","#f1cddd"],
 "Bath & Hygiene":["#176b74","#e8f7f7","#bee6e8"],
 "Detergent":["#245abe","#eaf2ff","#c9daf6"],
 "Dishwash":["#8a580b","#fff8df","#f3d99b"],
 "Oral Care":["#28704c","#eaf8ed","#bde5c8"],
 "Fragrance & Deodorant":["#885317","#fff0df","#efd1ae"],
 "Cosmetics":["#9a4064","#fceef4","#e9c6d9"],
 "Talc & Grooming":["#6250a4","#f2eeff","#dcd3f7"],
 "Feminine Hygiene":["#8b3d83","#f9edf8","#eccde8"],
 "Baby Care":["#246b8a","#e6f5fb","#c7e7f3"],
 "Stationery":["#866512","#fff7dd","#ead49a"],
 "Toys":["#a34e23","#fff1d9","#efc486"],
 "Electronics":["#315b9c","#eaf2ff","#c4d8f4"]
};
const neutral=["#435a78","#eef4fc","#d3e1f3"];
export function categoryStyle(category){
 const [accent,surface,border]=categoryPalette[category]||neutral;
 return {"--category-accent":accent,"--category-surface":surface,"--category-border":border};
}
const brandColors=Object.values(categoryPalette);
export function brandStyle(brand){
 const key=[...String(brand)].reduce((n,c)=>n+c.charCodeAt(0),0);
 const [accent,surface,border]=brandColors[key%brandColors.length];
 return {"--category-accent":accent,"--category-surface":surface,"--category-border":border};
}
