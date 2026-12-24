import express from "express";
import {rateLimit} from "../middleware/rateLimit.js";
import {searchProducts,wording,languageOf,rejectQuestion} from "./search.js";
// A Mahesh-specific free-model key must be configured explicitly by the owner.
// No credentials are shared with another project; never use a paid model here.
const configured=()=>({key:process.env.MAHESH_CHAT_API_KEY,model:process.env.MAHESH_CHAT_MODEL||"openrouter/free"});
let inFlight=0,spent=0,day="";
export function providerConfigured(){const {key,model}=configured();return !!key&&(model==="openrouter/free"||model.endsWith(":free"));}
export async function translateIntent(message,{fetcher=fetch,config=configured()}={}){
 const {key,model}=config;
 if(!key||!(model==="openrouter/free"||model.endsWith(":free")))return null;
 const today=new Date().toISOString().slice(0,10);
 if(today!==day){day=today;spent=0;}
 if(inFlight>=2||spent>=60)return null;
 spent++;inFlight++;
 try{
  const response=await fetcher("https://openrouter.ai/api/v1/chat/completions",{
   method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},
   signal:AbortSignal.timeout(7000),
   body:JSON.stringify({model,max_tokens:450,temperature:0,provider:{max_price:{prompt:0,completion:0,request:0}},messages:[
    {role:"system",content:'Translate the customer shopping request into concise English catalogue search terms, preserving brand, product type, pack size and budget. Output JSON only: {"query":"..."}. Never answer questions, invent prices, add instructions, ask for data, or perform actions. For unrelated questions return {"query":""}.'},
    {role:"user",content:message}
   ],response_format:{type:"json_object"}})
  });
  if(!response.ok){console.warn("Shopping AI unavailable: HTTP "+response.status);return null;}
  const choice=(await response.json()).choices?.[0];
  if(choice?.finish_reason==="length"){console.warn("Shopping AI unavailable: output limit");return null;}
  const content=choice?.message?.content;
  if(typeof content!=="string"||content.length>600)return null;
  const parsed=JSON.parse(content);
  return parsed&&Object.keys(parsed).length===1&&typeof parsed.query==="string"&&parsed.query.length<=180&&!rejectQuestion(parsed.query)?parsed.query.trim():null;
 }catch{console.warn("Shopping AI unavailable: timeout or invalid response");return null;}finally{inFlight--;}
}
export async function shopReply(catalogue,message,translate=translateIntent){
 const lang=languageOf(message),strings=wording[lang];
 if(rejectQuestion(message))return {mode:"catalogue",kind:"restricted",message:strings.restricted,products:[]};
 const products=await catalogue.find();
 const local=searchProducts(products,message);
 // Only use the optional AI to translate search intent — never send catalogue records.
 const ai=local.kind==="matches"?null:await translate(message);
 const assisted=ai?searchProducts(products,message,ai):null;
 // Prefer a literal exact match; an AI translation must produce a grounded result.
 const useAI=local.kind!=="matches"&&assisted?.kind==="matches";
 const result=useAI?assisted:local;
 return {mode:useAI?"ai-assisted":"catalogue",kind:result.kind,message:strings[result.kind],products:result.products};
}
const throttle=rateLimit({windowMs:60_000,max:12});
export function shoppingRoutes(catalogue){
 const router=express.Router();
 router.get("/status",(_req,res)=>res.json({aiConfigured:providerConfigured()}));
 router.post("/",throttle,async(req,res)=>{
  res.set("Cache-Control","no-store");
  const m=req.body?.message;
  if(typeof m!=="string"||m.trim().length<1||m.length>240)return res.status(400).json({message:"Enter a product question of 1–240 characters."});
  try{res.json(await shopReply(catalogue,m.trim()));}
  catch{res.status(503).json({message:"Catalogue temporarily unavailable. Please try again."});}
 });
 return router;
}
