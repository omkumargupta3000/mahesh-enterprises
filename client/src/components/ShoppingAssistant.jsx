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
import "./shoppingAssistant.css";
const prompts=["Dove shampoo 180 ml","Soap under ₹100","Comfort 220 ml","मुझे टूथपेस्ट चाहिए"];
const initial={role:"assistant",text:"Hi! Welcome to Mahesh Enterprises. How can I help today? Ask me about the shop, products, pack sizes or prices in English, Hindi or Hinglish.",products:[]};
export default function ShoppingAssistant(){
 const [open,setOpen]=useState(false),[messages,setMessages]=useState([initial]),[input,setInput]=useState(""),[busy,setBusy]=useState(false),[configured,setConfigured]=useState(false),[docked,setDocked]=useState(false);
 const [added,setAdded]=useState({});const {addToCart}=useCart();const location=useLocation();
 const inputRef=useRef(null),endRef=useRef(null),launcherRef=useRef(null),pending=useRef(false),searchContext=useRef(""),dockRef=useRef(null);
 useEffect(()=>{const el=dockRef.current;if(!el)return;const observer=new IntersectionObserver(([entry])=>setDocked(entry.isIntersecting),{threshold:0.6});observer.observe(el);return()=>observer.disconnect();},[location.pathname]);
 useEffect(()=>{if(open){inputRef.current?.focus();request("/shopping/status").then(r=>setConfigured(r.aiConfigured===true)).catch(()=>{});}},[open]);
 useEffect(()=>{if(open)endRef.current?.scrollIntoView({block:"nearest",behavior:"smooth"});},[messages,busy,open]);
 const close=()=>{setOpen(false);requestAnimationFrame(()=>launcherRef.current?.focus());};
 const send=async(raw)=>{
  const message=String(raw||"").trim();
  if(!message||message.length>240||pending.current)return;
  pending.current=true;setBusy(true);setInput("");
  setMessages(m=>[...m.slice(-13),{role:"user",text:message}]);
  try{
    const reply=await request("/shopping",{method:"POST",body:{message,context:searchContext.current}});
    if(reply.context)searchContext.current=reply.context;
    setMessages(m=>[...m,{role:"assistant",text:reply.message,products:reply.products||[],mode:reply.mode}]);
  }catch(e){setMessages(m=>[...m,{role:"assistant",text:e.message||"Please try again.",products:[]}]);}
  finally{pending.current=false;setBusy(false);}
 };
 if(location.pathname.startsWith("/admin"))return null;
 return <div className="store-assist-dock" ref={dockRef}>
  {!publicDemo&&<a className="store-btn store-btn-light assist-whatsapp" href={whatsappUrl()} target="_blank" rel="noreferrer"><Icon name="message" size={20}/> WhatsApp</a>}
  <div className={"shopping-assistant"+(docked&&!open?" is-docked":"")}>
  <button type="button" ref={launcherRef} className="shopping-launcher" aria-label={open?"Close shopping assistant":"Open shopping assistant"} aria-expanded={open} aria-controls="shopping-panel" onClick={()=>open?close():setOpen(true)}><Icon name="message" size={23}/><span>{open?"Close assistant":"Shopping assistant"}</span></button>
  {open&&<section id="shopping-panel" className="shopping-panel" role="dialog" aria-label="Mahesh shopping assistant" onKeyDown={e=>{if(e.key==="Escape")close();}}>
   <header className="shopping-header"><div className="shopping-mark"><Icon name="bag" size={22}/></div><div><strong>Mahesh Shopping Assistant</strong><small>{configured?"AI shopping assistant":"Shopping assistant"}</small></div><button type="button" aria-label="Close shopping assistant panel" onClick={close}>×</button></header>
   <div className="shopping-conversation" role="log" aria-live="polite" aria-relevant="additions text">
    {messages.map((m,i)=><div key={i} className={"shopping-message "+m.role}>
     <p>{m.text}</p>
     {m.mode==="ai-assisted"&&<small className="shopping-mode">Catalogue results</small>}
     {m.mode==="ai-dialogue"&&<small className="shopping-mode">Shop information</small>}
     {m.products?.length>0&&<div className="shopping-results">{m.products.map(p=><article key={p._id} className="shopping-result">
      <Link to={"/products/"+p._id} className="shopping-photo" aria-label={"View "+p.name} onClick={close}><ProductPhoto image={p.image} title={p.name} category={p.category}/></Link>
      <div className="shopping-result-detail"><Link to={"/products/"+p._id} onClick={close}>{p.name}</Link>
       <small>{p.packSize||(p.reviewPending?"Pack size to confirm":"Standard pack")}</small>
       <strong>{typeof p.price==="number"?(p.priceKind==="MRP"?"MRP ":"Listed price ")+formatRupees(p.price):"Price on enquiry"}</strong>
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
    <form onSubmit={e=>{e.preventDefault();send(input);}}><label className="shopping-sr-only" htmlFor="shopping-message">Ask the shopping assistant</label><input id="shopping-message" ref={inputRef} value={input} onChange={e=>setInput(e.target.value)} maxLength={240} placeholder="Message the assistant…" autoComplete="off"/><button type="submit" disabled={busy||!input.trim()} aria-label="Send shopping question"><Icon name="arrow" size={20}/></button></form>
    <small>{configured&&"AI may interpret shopping questions. "}Don't share personal or bank details. <Link to="/cart" onClick={close}>View enquiry cart</Link></small>
   </div>
  </section>}
 </div></div>;
}
