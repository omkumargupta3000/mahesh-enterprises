import { BusinessError } from "./service.js";
// A small RFC-style CSV reader: commas, quotes, escaped quotes, CRLF and newlines.
export function parseReceiptCsv(text){
  if(typeof text!=="string"||text.length>100000)throw new BusinessError("CSV must be text under 100 KB");
  text=text.replace(/^\uFEFF/,"");
  let rows=[], row=[], field="",quoted=false,closed=false;
  function put(){row.push(field);field="";closed=false;}
  function finish(){put();if(row.some(x=>x.trim()!==""))rows.push(row);row=[];}
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++}else{quoted=false;closed=true}}else field+=c;continue;}
    if(c==='"'&&!field&&!closed){quoted=true;continue}
    if(c===","){put();continue}
    if(c==="\n"||c==="\r"){if(c==="\r"&&text[i+1]==="\n")i++;finish();continue}
    if(closed||c==='"')throw new BusinessError("Malformed CSV quote");
    field+=c;
  }
  if(quoted)throw new BusinessError("Unclosed CSV quote");
  if(field||row.length||closed)finish();
  const header=rows.shift()?.map(x=>x.trim().toLowerCase());
  if(!header||header.join(",")!=="bank_ref,amount,received_on,invoice_number")
    throw new BusinessError("CSV header must be bank_ref,amount,received_on,invoice_number");
  if(rows.length<1||rows.length>250)throw new BusinessError("CSV must contain 1–250 payment rows");
  return rows.map((r,i)=>({row:i+2,record:r.length===4?{bankRef:r[0].trim(),amount:r[1].trim(),receivedOn:r[2].trim(),invoiceNumber:r[3].trim()}:null}));
}
