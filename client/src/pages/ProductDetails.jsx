import {publicDemo,fictionalCustomer} from "../lib/demo.js";
import {request} from "../lib/api.js";
import ProductPhoto from "../components/ProductPhoto.jsx";
import {whatsappUrl} from "../lib/shop.js";
import {useState,useEffect,useRef} from "react";
import {useCart} from "../context/CartContext.jsx";
import {useSavedProducts} from "../context/SavedProductsContext.jsx";
import Icon from "../components/Icon.jsx";
import {useParams,Link} from "react-router-dom";
import {groupCatalogue,selectedVariant,canEnquire,quantityValid,cartProductName,variantLabel} from "../lib/variants.js";
import VariantFields from "../components/VariantFields.jsx";
export default function ProductDetails(){
 const {id}=useParams(),{addToCart}=useCart();
 const {savedIds,toggleSaved}=useSavedProducts();
 const [group,setGroup]=useState(null),[variantId,setVariantId]=useState(id),[quantity,setQuantity]=useState("1");
 const [error,setError]=useState(""),[submitError,setSubmitError]=useState(""),[added,setAdded]=useState("");
 const [enquiryData,setEnquiryData]=useState(publicDemo?{...fictionalCustomer,message:""}:{name:"",phone:"",message:""}),[submitted,setSubmitted]=useState(false),[busy,setBusy]=useState(false);
 const submitting=useRef(false);
 useEffect(()=>{
   let active=true;setGroup(null);setError("");setSubmitted(false);setAdded("");setVariantId(id);setQuantity("1");
   request("/products").then(items=>{
     if(!active)return;
     const g=groupCatalogue(items).find(f=>f.variants.some(v=>v._id===id));
     if(g)setGroup(g);else setError("Product not found");
   }).catch(()=>{if(active)setError("Catalogue temporarily unavailable")});
   return()=>{active=false};
 },[id]);
 if(error)return <main className="product-details-page"><h1>{error}</h1><Link to="/products">Back to products</Link></main>;
 if(!group)return <main className="product-details-page"><p>Loading...</p></main>;
 const variant=selectedVariant(group,variantId),valid=canEnquire(variant)&&quantityValid(quantity);
 const select=value=>{setVariantId(value);setQuantity("1");setAdded("");setSubmitted(false);setSubmitError("");};
 const handleEnquiry=async e=>{
   e.preventDefault();if(submitting.current||!valid)return;
   submitting.current=true;setBusy(true);setSubmitError("");
   try{
     await request("/enquiries",{method:"POST",body:{...enquiryData,items:[{productId:variant._id,quantity:Number(quantity)}]}});
     setSubmitted(true);setEnquiryData(publicDemo?{...fictionalCustomer,message:""}:{name:"",phone:"",message:""});
   }catch(e){setSubmitError(e.message)}finally{submitting.current=false;setBusy(false)}
 };
 const change=e=>setEnquiryData(p=>({...p,[e.target.name]:e.target.value}));
 return <main className="product-details-page">
   <Link className="back-to-products" to="/products">← All products</Link>
   <div className="product-detail-grid">
    <div><ProductPhoto image={variant.image} title={variant.name} category={group.category} className="product-details-image"/>
    {variant.referencePhoto&&<p className="mrp-note">Reference photo; actual pack may differ.</p>}</div>
    <div><div className="product-detail-title"><h1>{group.title}</h1><button type="button" className="save-pack-button" aria-pressed={savedIds.has(variant._id)} aria-label={(savedIds.has(variant._id)?"Remove saved ":"Save ")+variant.name+" "+(variant.packSize||"")} onClick={()=>toggleSaved(variant._id)}><Icon name="heart" size={23}/></button></div><p className="product-category">{variant.subcategory||group.category}</p>
    {variant.description&&<p>{variant.description}</p>}
    {variant.sourceName&&<div className="supplier-pack-note"><strong>Supplier pack</strong><span>{variant.sourceName}</span>{variant.sourcePack&&<small>{variant.sourcePack}</small>}</div>}
    <VariantFields group={group} variant={variant} onSelect={select} quantity={quantity} onQuantity={v=>{setQuantity(v);setAdded("");setSubmitted(false);}}/>
    {typeof variant.retailMarginPercent==="number"&&<p className="mrp-note">Retail margin is a supplier reference, not a discount off MRP.</p>}
    <p className="mrp-note">{variant.priceKind==="Supplier"?"Reference offer; final wholesale price and stock confirmed on enquiry.":"Wholesale price and stock confirmed on enquiry. MRP may vary by batch."}</p>
    <div className="action-row product-detail-actions"><button className="store-btn store-btn-gold" disabled={!valid} onClick={()=>{addToCart({...variant,name:cartProductName(group),image:variant.image},Number(quantity));setAdded("Added to cart");}}>Add to cart</button><Link to="/cart" className="store-btn store-btn-light">View cart</Link></div>
    <p role="status" className="cart-feedback">{added}</p>
    {!publicDemo&&<a className="whatsapp-button" href={whatsappUrl("Hi, I am interested in "+group.title+" ("+variantLabel(variant)+")"+". Quantity: "+(quantityValid(quantity)?quantity:1)+". Please confirm price and availability.")} target="_blank" rel="noreferrer">Enquire on WhatsApp</a>}
    </div>
   </div>
   <div className="enquiry-box"><h2>Enquire about this product</h2>
    {publicDemo&&<p className="sample-enquiry-notice">Sample enquiry only. No real order, payment or message; do not enter personal or bank details.</p>}
    {submitError&&<p role="alert">{submitError}</p>}
    {submitted?<p className="enquiry-success">{publicDemo?"Sample enquiry recorded. No message was sent.":"Thanks! We’ll get back to you soon."}</p>:<form onSubmit={handleEnquiry} className="admin-form">
     <input name="name" aria-label="Your name" placeholder="Your name" value={enquiryData.name} onChange={change} readOnly={publicDemo} required/>
     <input type="tel" name="phone" aria-label="Phone number" placeholder="Your phone number" value={enquiryData.phone} onChange={change} readOnly={publicDemo} required/>
     {!publicDemo&&<input name="message" placeholder="Message (optional)" value={enquiryData.message} onChange={change}/>}
     <button type="submit" disabled={busy||!valid}>{busy?"Submitting…":"Send enquiry"}</button>
    </form>}
   </div>
 </main>
}
