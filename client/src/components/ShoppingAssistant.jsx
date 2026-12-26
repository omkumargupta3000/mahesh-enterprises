import {RetailMargin} from "./VariantFields.jsx";
import {useEffect,useRef,useState} from "react";
import {Link,useLocation} from "react-router-dom";
import {request} from "../lib/api.js";
import {formatRupees} from "../lib/money.js";
import {useCart} from "../context/CartContext.jsx";
import {statusLabel,canEnquire} from "../lib/variants.js";
import ProductPhoto from "./ProductPhoto.jsx";
import Icon from "./Icon.jsx";
import {publicDemo} from "../lib/demo.js";
import {whatsappUrl} from "../lib/shop.js";
import {departmentBySlug} from "../../../shared/departments.js";
import {speechConstructor,createSpeechSession} from "./ShoppingVoice.js";
import "./shoppingAssistant.css";
const prompts=["Personal care","Toys","Electronics","Soap under ₹100"];
const initial={role:"assistant",text:"Namaste! Welcome to Mahesh Enterprises. What are you shopping for today? I can help with personal care, toys, electronics, pack sizes and prices in English, Hindi or Hinglish.",products:[]};
export default function ShoppingAssistant(){
 const [open,setOpen]=useState(false),[messages,setMessages]=useState([initial]),[input,setInput]=useState(""),[busy,setBusy]=useState(false),[configured,setConfigured]=useState(false),[docked,setDocked]=useState(false);
 const [listening,setListening]=useState(false),[voiceLanguage,setVoiceLanguage]=useState("en-IN"),[voiceNote,setVoiceNote]=useState("");
 const voiceSession=useRef(null),Recognition=speechConstructor();
 const [added,setAdded]=useState({});const {addToCart}=useCart();const location=useLocation();
 const routeDepartment=location.pathname.match(/^\/departments\/([a-z-]+)\/?$/)?.[1]||"";
 const department=departmentBySlug(routeDepartment)?.slug||"";
 const inputRef=useRef(null),endRef=useRef(null),launcherRef=useRef(null),pending=useRef(false),searchContext=useRef(""),dockRef=useRef(null);
 useEffect(()=>{const el=dockRef.current;if(!el||!globalThis.IntersectionObserver)return;const observer=new IntersectionObserver(([entry])=>setDocked(entry.isIntersecting),{threshold:0.6});observer.observe(el);return()=>observer.disconnect();},[location.pathname]);
 useEffect(()=>{if(open){inputRef.current?.focus();request("/shopping/status").then(r=>setConfigured(r.aiConfigured===true)).catch(()=>{});}},[open]);
 useEffect(()=>{if(open)endRef.current?.scrollIntoView({block:"nearest",behavior:globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});},[messages,busy,open]);
 useEffect(()=>()=>voiceSession.current?.abort(),[]);
 useEffect(()=>{if(location.pathname.startsWith("/admin")){voiceSession.current?.abort();voiceSession.current=null;setListening(false);setOpen(false);}},[location.pathname]);
 const stopVoice=()=>{voiceSession.current?.abort();voiceSession.current=null;setListening(false);};
 const close=()=>{stopVoice();setOpen(false);requestAnimationFrame(()=>launcherRef.current?.focus());};
 const toggleVoice=()=>{
  if(listening){voiceSession.current?.stop();return;}
  if(!Recognition){setVoiceNote("Voice input is not available here. Type your question instead.");return;}
  voiceSession.current?.abort();setVoiceNote("");setListening(true);
  try{
   voiceSession.current=createSpeechSession({Recognition,language:voiceLanguage,onState:setListening,onError:setVoiceNote,onText:text=>{setInput(text);setVoiceNote("Review the transcription, then press Send.");inputRef.current?.focus();}});
   voiceSession.current.start();
  }catch{setListening(false);setVoiceNote("Voice input could not start. Please type instead.");}
 };
 const send=async(raw)=>{
  const message=String(raw||"").trim();
  if(!message||message.length>240||pending.current)return;
  stopVoice();setVoiceNote("");pending.current=true;setBusy(true);setInput("");
  setMessages(m=>[...m.slice(-13),{role:"user",text:message}]);
  try{
    const reply=await request("/shopping",{method:"POST",body:{message,context:searchContext.current,...(department?{department}:{})}});
    if(typeof reply.context==="string")searchContext.current=reply.context;
    setMessages(m=>[...m,{role:"assistant",text:reply.message,products:reply.products||[],mode:reply.mode,department:departmentBySlug(reply.department)?.slug}]);
  }catch(e){setMessages(m=>[...m,{role:"assistant",text:e.message||"Please try again.",products:[]}]);}
  finally{pending.current=false;setBusy(false);}
 };
 if(location.pathname.startsWith("/admin"))return null;
 return <div className="store-assist-dock" ref={dockRef}>
  {!publicDemo&&<a className="store-btn store-btn-light assist-whatsapp" href={whatsappUrl()} target="_blank" rel="noreferrer"><Icon name="message" size={20}/> WhatsApp</a>}
  <div className={"shopping-assistant"+(docked&&!open?" is-docked":"")}>
  <button type="button" ref={launcherRef} className="shopping-launcher" aria-label={open?"Close shopping assistant":"Open shopping assistant"} aria-expanded={open} aria-controls="shopping-panel" onClick={()=>open?close():setOpen(true)}><span className="shopping-launcher-icon"><Icon name="spark" size={23}/></span><span className="shopping-launcher-label">{open?"Close assistant":configured?"AI shopping assistant":"Shopping assistant"}</span></button>
  {open&&<section id="shopping-panel" className="shopping-panel" role="dialog" aria-label="Mahesh shopping assistant" onKeyDown={e=>{if(e.key==="Escape")close();}}>
   <header className="shopping-header"><div className="shopping-mark"><Icon name="spark" size={22}/></div><div><strong>Mahesh Shopping Assistant</strong><small>{configured?"AI assisted · product guidance":"Catalogue assistant · product guidance"}</small></div><button type="button" aria-label="Close shopping assistant panel" onClick={close}>×</button></header>
   <div className="shopping-conversation" role="log" aria-live="polite" aria-relevant="additions text">
    {messages.map((m,i)=><div key={i} className={"shopping-message "+m.role}>
     <p>{m.text}</p>
     {departmentBySlug(m.department)&&<Link className="shopping-department-link" to={"/departments/"+m.department} onClick={close}>{departmentBySlug(m.department).enabled?"Browse ":"Preview "}{departmentBySlug(m.department).name}<Icon name="arrow" size={15}/></Link>}
     {m.mode==="ai-assisted"&&<small className="shopping-mode">Catalogue results</small>}
     {m.mode==="ai-dialogue"&&<small className="shopping-mode">Shop information</small>}
     {m.products?.length>0&&<div className="shopping-results">{m.products.map(p=><article key={p._id} className="shopping-result">
      <Link to={"/products/"+p._id} className="shopping-photo" aria-label={"View "+p.name} onClick={close}><ProductPhoto image={p.image} title={p.name} category={p.category}/></Link>
      <div className="shopping-result-detail"><Link to={"/products/"+p._id} onClick={close}>{p.name}</Link>
       <small>{p.packSize||(p.reviewPending?"Pack size to confirm":"Standard pack")}</small>
       <strong>{typeof p.price==="number"?(p.priceKind==="MRP"?"MRP ":p.priceKind==="Supplier"?"Reference price ":"Listed price ")+formatRupees(p.price):"Price on enquiry"}</strong>
       {typeof p.sourceMRP==="number"&&p.sourceMRP!==p.price&&<small>Supplier snapshot MRP {formatRupees(p.sourceMRP)}</small>}
       <RetailMargin variant={p}/>
       <small>{statusLabel(p)}{p.reviewPending?" · reference only":""}</small>
       {canEnquire(p)?<button type="button" onClick={()=>{addToCart(p,1);setAdded(a=>({...a,[p._id]:(a[p._id]||0)+1}));}}>{added[p._id]?"Add another · "+added[p._id]+" added":"Add to enquiry cart"}</button>:<button disabled>Unavailable</button>}
      </div>
     </article>)}</div>}
    </div>)}
    {busy&&<p className="shopping-wait" role="status">Thinking…</p>}
    <div ref={endRef}/>
   </div>
   <div className="shopping-controls">
    {messages.length===1&&<div className="shopping-prompts">{prompts.map(p=><button key={p} type="button" onClick={()=>send(p)}>{p}</button>)}</div>}
    <div className="shopping-voice-options"><span>Speak or type</span><label className="shopping-sr-only" htmlFor="shopping-voice-language">Voice language</label><select id="shopping-voice-language" value={voiceLanguage} onChange={e=>setVoiceLanguage(e.target.value)} disabled={listening||!Recognition}><option value="en-IN">English / Hinglish</option><option value="hi-IN">Hindi</option></select></div>
    <form onSubmit={e=>{e.preventDefault();send(input);}}><label className="shopping-sr-only" htmlFor="shopping-message">Ask the shopping assistant</label><input id="shopping-message" ref={inputRef} value={input} onChange={e=>setInput(e.target.value)} maxLength={240} placeholder="Message the assistant…" autoComplete="off"/><button className={"shopping-mic"+(listening?" listening":"")} type="button" aria-label={listening?"Stop voice input":"Start voice input"} aria-pressed={listening} disabled={busy||!Recognition} title={Recognition?(listening?"Stop listening":"Start voice input"):"Voice input unsupported"} onClick={toggleVoice}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"/></svg></button><button type="submit" disabled={busy||!input.trim()} aria-label="Send shopping question"><Icon name="arrow" size={20}/></button></form>
    <p role="status" className="shopping-voice-note">{listening?"Listening… speak your shopping question.":voiceNote||(!Recognition?"Voice not supported in this browser; typing works.":"Voice uses your browser's speech service; review before sending.")}</p>
    <small>{configured&&"AI may interpret shopping questions. "}Don't share personal or bank details. <Link to="/cart" onClick={close}>View enquiry cart</Link></small>
   </div>
  </section>}
 </div></div>;
}
