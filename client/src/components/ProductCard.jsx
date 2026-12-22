import {useState,useEffect} from "react";
import {productImage} from "../lib/api.js";
import {Link} from "react-router-dom";
import {useCart} from "../context/CartContext.jsx";
import {selectedVariant,canEnquire,quantityValid,cartProductName} from "../lib/variants.js";
import VariantFields from "./VariantFields.jsx";
export default function ProductCard({group}){
 const {addToCart}=useCart();
 const [id,setId]=useState(group.preferredId),[quantity,setQuantity]=useState("1"),[added,setAdded]=useState("");
 useEffect(()=>{setId(group.preferredId);setQuantity("1");setAdded("");},[group.preferredId]);
 const variant=selectedVariant(group,id);
 const changeSize=value=>{setId(value);setQuantity("1");setAdded("");};
 return <article className="product-card">
   <Link to={"/products/"+variant._id} className="product-card-link">
    <img loading="lazy" src={productImage(group.image)} onError={e=>{if(!e.currentTarget.src.endsWith("product-placeholder.svg"))e.currentTarget.src="/images/product-placeholder.svg"}} alt={group.title} className="product-image"/>
    {group.referencePhoto&&<small className="mrp-note">Reference photo · local review</small> }{group.hasTypes&&group.variants.length>1&&<small className="mrp-note">Representative photo; pack may vary</small>}
    <h3>{group.title}</h3><p className="product-category">{group.category}</p>
   </Link>
   <VariantFields group={group} variant={variant} onSelect={changeSize} quantity={quantity} onQuantity={v=>{setQuantity(v);setAdded("");}}/>
   {variant.enquiryOnly&&<small className="mrp-note">Wholesale price on enquiry</small>}
   <button type="button" className="add-to-cart-button" disabled={!canEnquire(variant)||!quantityValid(quantity)} onClick={()=>{addToCart({...variant,name:cartProductName(group,variant),image:group.image},Number(quantity));setAdded("Added to cart");}}>{!canEnquire(variant)?"Unavailable": "Add to cart"}</button>
   <small role="status" className="cart-feedback">{added}</small>
 </article>
}
