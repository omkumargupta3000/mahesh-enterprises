// A strict CSV reader for the shop's own exported opening-stock template.
export const STOCK_HEADER=["catalog_id","product_name","pack_size","listed_price","sku","wholesale_price","opening_quantity","reorder_level"];
export function parseStockSetup(text){
 if(typeof text!=="string"||text.length>200000)throw new Error("Choose a CSV smaller than 200 KB.");
 text=text.replace(/^\uFEFF/,"");const rows=[];let row=[],field="",quote=false,closed=false;
 const put=()=>{row.push(field);field="";closed=false};
 const finish=()=>{put();if(row.some(v=>v.trim()))rows.push(row);row=[]};
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(quote){if(c==='"'){if(text[i+1]==='"'){field+='"';i++}else{quote=false;closed=true}}else field+=c;continue}
  if(c==='"'&&!field&&!closed){quote=true;continue}
  if(c===","){put();continue}
  if(c==="\n"||c==="\r"){if(c==="\r"&&text[i+1]==="\n")i++;finish();continue}
  if(closed||c==='"')throw new Error("Invalid quoted CSV field.");field+=c;
 }
 if(quote)throw new Error("Unclosed CSV field.");if(field||row.length||closed)finish();
 if(rows.shift()?.map(t=>t.trim().toLowerCase()).join(",")!==STOCK_HEADER.join(","))throw new Error("Use the downloaded stock setup template without changing its headers.");
 if(rows.length>250)throw new Error("At most 250 products per setup file.");
 const result=[];
 rows.forEach((r,i)=>{if(r.length!==8)throw new Error("Wrong column count on row "+(i+2));const [catalogId,,, ,sku,unitPrice,quantity,reorderLevel]=r.map(t=>t.trim());
 if(![sku,unitPrice,quantity,reorderLevel].some(Boolean))return; // blank template rows are not inventory
 if(![catalogId,sku,quantity,reorderLevel].every(Boolean))throw new Error("Complete SKU, quantity and reorder level on row "+(i+2)+". Wholesale price is optional.");
 result.push({catalogId,sku,unitPrice,quantity,reorderLevel});});
 if(!result.length)throw new Error("Fill at least one row before previewing.");
 return result;
}
