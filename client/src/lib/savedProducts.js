// The saved list contains only immutable public pack IDs. Keeping this pure
// makes persistence and toggle behaviour independently testable.
export const MAX_SAVED_PACKS=500;
export function parseSavedPacks(value){
 try{
  const rows=JSON.parse(value||"[]");
  return Array.isArray(rows)?[...new Set(rows.filter(id=>typeof id==="string"&&id.trim()))].slice(0,MAX_SAVED_PACKS):[];
 }catch{return [];}
}
export function toggleSavedPack(ids,id){
 if(typeof id!=="string"||!id.trim())return ids;
 return ids.includes(id)?ids.filter(value=>value!==id):[...ids,id].slice(-MAX_SAVED_PACKS);
}
