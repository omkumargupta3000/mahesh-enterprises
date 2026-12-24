import {publicDemo,fictionalCustomer} from "../lib/demo.js";
import {request,productImage} from "../lib/api.js";
import {whatsappUrl} from "../lib/shop.js";
import {useState,useEffect,useRef} from "react";
import {useCart} from "../context/CartContext.jsx";
import {useParams,Link} from "react-router-dom";
import {groupCatalogue,selectedVariant,canEnquire,quantityValid,cartProductName,variantLabel} from "../lib/variants.js";
import VariantFields from "../components/VariantFields.jsx";
export default function ProductDetails(){
 const {id}=useParams(),{addToCart}=useCart();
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
   <Link to="/products">← Back to Products</Link>
   <div className="product-detail-grid">
    <div><img src={productImage(group.image)} onError={e=>{if(!e.currentTarget.src.endsWith("product-placeholder.svg"))e.currentTarget.src="/images/product-placeholder.svg"}} alt={group.title} className="product-details-image"/>
    {group.referencePhoto&&<p className="mrp-note">Reference photo for local review only; final image pending.</p>}{group.hasTypes&&group.variants.length>1&&<p className="mrp-note">Representative photo. Please select the exact type and pack size.</p>}</div>
    <div><h1>{group.title}</h1><p className="product-category">{group.category}</p>
    {variant.description&&<p>{variant.description}</p>}
    <VariantFields group={group} variant={variant} onSelect={select} quantity={quantity} onQuantity={v=>{setQuantity(v);setAdded("");setSubmitted(false);}}/>
    <p className="mrp-note">Wholesale price and requested quantity are confirmed by the shop. MRP may vary by batch.</p>
    <button className="cta-button" disabled={!valid} onClick={()=>{addToCart({...variant,name:cartProductName(group,variant),image:group.image},Number(quantity));setAdded("Added to cart");}}>Add to enquiry cart</button> <Link to="/cart">View cart</Link>
    <p role="status" className="cart-feedback">{added}</p>
    {!publicDemo&&<a className="whatsapp-button" href={whatsappUrl("Hi, I am interested in "+group.title+" ("+variantLabel(variant)+")"+". Quantity: "+(quantityValid(quantity)?quantity:1)+". Please confirm price and availability.")} target="_blank" rel="noreferrer">Enquire on WhatsApp</a>}
    </div>
   </div>
   <div className="enquiry-box"><h2>Enquire about this size</h2>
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
