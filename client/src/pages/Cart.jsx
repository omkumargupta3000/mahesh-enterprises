import {publicDemo,fictionalCustomer} from "../lib/demo.js";
import {formatRupees} from "../lib/money.js";
import {request} from "../lib/api.js";
import ProductPhoto from "../components/ProductPhoto.jsx";
import {whatsappUrl} from "../lib/shop.js";
import {useState,useRef} from "react";
import {useCart} from "../context/CartContext.jsx";
import {Link} from "react-router-dom";
import Icon from "../components/Icon.jsx";
import {isPublicProduct} from "../../../shared/departments.js";
import {QuantityStepper} from "../components/VariantFields.jsx";

export default function Cart(){
 const {cartItems,removeFromCart,clearCart,updateQuantity}=useCart();
 const [formData,setFormData]=useState(publicDemo?fictionalCustomer:{name:"",phone:""});
 const [submitted,setSubmitted]=useState(false),[reference,setReference]=useState(""),[submitError,setSubmitError]=useState(""),[busy,setBusy]=useState(false);
 const submitting=useRef(false);
 const hasArchived=cartItems.some(item=>!isPublicProduct(item));
 const totalItems=cartItems.reduce((sum,item)=>sum+item.quantity,0);
 const cartMessage=["Hello Mahesh Enterprises, I would like a wholesale quotation for:","",...cartItems.map((item,index)=>(index+1)+". "+item.name+(item.packSize?" ("+item.packSize+")":"")+" × "+item.quantity),"","Please confirm availability and bulk pricing."].join("\n");
 const change=e=>setFormData(p=>({...p,[e.target.name]:e.target.value}));
 const submit=async e=>{
   e.preventDefault();
   if(submitting.current)return;
   if(hasArchived){setSubmitError("Remove packs from departments that are not yet open.");return;}
   if(cartItems.length>50){setSubmitError("Submit up to 50 product variants per enquiry.");return;}
   submitting.current=true;setBusy(true);setSubmitError("");
   try{
     const result=await request("/enquiries",{method:"POST",body:{...formData,items:cartItems.map(({_id,quantity})=>({productId:_id,quantity}))}});
     setReference(result.id||"");setSubmitted(true);clearCart();
   }catch(e){setSubmitError(e.message)}finally{submitting.current=false;setBusy(false)}
 };
 if(submitted)return <main className="cart-page"><div className="cart-empty"><span className="cart-empty-icon"><Icon name="check" size={34}/></span><h1>Enquiry received!</h1><p>{publicDemo?"Sample enquiry saved. No message was sent.":"Thank you. We will contact you to confirm price and availability."}</p>{reference&&<p className="enquiry-reference">Reference: <strong>{reference}</strong></p>}<Link className="store-btn store-btn-gold" to="/products">Continue browsing <Icon name="arrow" size={17}/></Link></div></main>;
 if(!cartItems.length)return <main className="cart-page"><div className="cart-empty"><span className="cart-empty-icon"><Icon name="bag" size={34}/></span><h1>Your enquiry cart is empty</h1><p>Browse the catalogue, choose the products and pack sizes you need, then request a wholesale quote.</p><Link className="store-btn store-btn-gold" to="/products">Browse catalogue <Icon name="arrow" size={17}/></Link></div></main>;
 return <main className="cart-page customer-cart">
  <div className="section-heading cart-heading"><div><span className="eyebrow">YOUR WHOLESALE ENQUIRY</span><h1>Review your cart</h1><p>Review the selected sizes and quantities before sending your request.</p></div><Link to="/products" className="section-link">Continue browsing <Icon name="arrow" size={17}/></Link></div>
  <div className="customer-cart-grid">
   <section className="cart-list" aria-label="Selected product packs"><div className="cart-list-header"><strong>{cartItems.length} {cartItems.length===1?"pack":"packs"}</strong><span>{totalItems} requested units</span></div>
    {cartItems.map(item=><article className="cart-line" key={item._id}>
     <Link to={"/products/"+item._id} className="cart-image-link"><ProductPhoto image={item.image} title={item.name} category={item.category} className="cart-pack-image"/></Link>
     <div className="cart-product-name">{!isPublicProduct(item)&&<small>Catalogue not open yet</small>}<Link to={"/products/"+item._id}>{item.name}</Link><span>{item.packSize||"Standard pack"}</span>{typeof item.price==="number"?<small>{item.priceKind==="MRP"?"MRP ":item.priceKind==="Supplier"?"Reference price ":"Listed price "}{formatRupees(item.price)}</small>:<small>Price on enquiry · pack and stock to confirm</small>}</div>
     <QuantityStepper label={item.name+" "+(item.packSize||"")} quantity={item.quantity} onChange={value=>updateQuantity(item._id,Number(value))}/>
     <button type="button" className="cart-remove" aria-label={"Remove "+item.name+" "+(item.packSize||"")} onClick={()=>removeFromCart(item._id)}>Remove</button>
    </article>)}
   </section>
   <aside className="cart-summary"><span className="eyebrow">NEXT STEP</span><h2>Send your enquiry</h2>
    <p>Final price and stock are confirmed before any payment.</p>
    <div className="cart-summary-count"><span>Total requested quantity</span><strong>{totalItems}</strong></div>
    {hasArchived&&<p role="status" className="sample-enquiry-notice">Some saved cart packs are in departments whose catalogues are not open yet. Remove those packs to request a quote.</p>}
    {submitError&&<p role="alert" className="shop-error">{submitError}</p>}
    {publicDemo&&<p className="sample-enquiry-notice">Sample quote only. No real order, payment or message. Use the provided sample details.</p>}
    <form className="quote-form" onSubmit={submit}>
      <label>Your name<input name="name" placeholder="Your name or store name" value={formData.name} onChange={change} readOnly={publicDemo} required/></label>
      <label>Phone number<input type="tel" name="phone" placeholder="Contact number" value={formData.phone} onChange={change} readOnly={publicDemo} required/></label>
      <button type="submit" className="store-btn store-btn-gold" disabled={busy||hasArchived}>{busy?"Submitting…":publicDemo?"Request sample quote":"Request wholesale quote"} <Icon name="arrow" size={17}/></button>
    </form>
    {!publicDemo&&!hasArchived&&<><div className="quote-divider"><span>or share directly</span></div>
    <a className="quote-wa" href={whatsappUrl(cartMessage)} target="_blank" rel="noreferrer"><Icon name="message" size={20}/> Share list on WhatsApp</a>
    <small>You'll review and send the message in WhatsApp.</small></>}
   </aside>
  </div>
 </main>
}
