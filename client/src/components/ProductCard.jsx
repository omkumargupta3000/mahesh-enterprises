import {useState,useEffect} from "react";
import ProductPhoto from "./ProductPhoto.jsx";
import {Link} from "react-router-dom";
import {useCart} from "../context/CartContext.jsx";
import {useSavedProducts} from "../context/SavedProductsContext.jsx";
import {categoryStyle} from "../lib/categoryPalette.js";
import {selectedVariant,canEnquire,quantityValid,cartProductName} from "../lib/variants.js";
import VariantFields,{VariantPrice,QuantityStepper} from "./VariantFields.jsx";
import Icon from "./Icon.jsx";

export default function ProductCard({group}){
 const {addToCart}=useCart();
 const {savedIds,toggleSaved}=useSavedProducts();
 const [id,setId]=useState(group.preferredId),[quantity,setQuantity]=useState("1"),[added,setAdded]=useState("");
 useEffect(()=>{setId(group.preferredId);setQuantity("1");setAdded("");},[group.preferredId]);
 const variant=selectedVariant(group,id),valid=canEnquire(variant)&&quantityValid(quantity);
 const changeSize=value=>{setId(value);setQuantity("1");setAdded("");};
 const changeQuantity=value=>{setQuantity(value);setAdded("");};
 // Show the chosen pack's own image, not a different formula or size.
 const image=variant.image||"";
 const add=()=>{addToCart({...variant,name:cartProductName(group),image},Number(quantity));setAdded("Added to enquiry cart");};
 const saved=savedIds.has(variant._id);
 return <article className="product-card wholesale-card" style={categoryStyle(group.category)}>
   <div className="wholesale-card-head">
    <Link to={"/products/"+variant._id} className="wholesale-card-photo" aria-label={"View "+variant.name}>
     <div className="product-photo"><ProductPhoto image={image} title={variant.name} category={group.category}/></div>
     {variant.referencePhoto&&<small className="product-photo-note">Reference photo</small>}
    </Link>
    <div className="wholesale-card-summary">
     <div className="wholesale-summary-label"><p className="product-category">{variant.subcategory||group.category}</p><button type="button" className="save-pack-button" aria-label={(saved?"Remove saved ":"Save ")+variant.name+" "+(variant.packSize||"")} aria-pressed={saved} onClick={()=>toggleSaved(variant._id)}><Icon name="heart" size={21}/></button></div>
     <Link to={"/products/"+variant._id} className="product-card-link"><h3>{group.title}</h3></Link>
     <VariantPrice variant={variant}/>
    </div>
   </div>
   <VariantFields group={group} variant={variant} onSelect={changeSize} quantity={quantity} onQuantity={changeQuantity} showPrice={false} showQuantity={false}/>
   <div className="wholesale-card-actions">
    <QuantityStepper label={group.title} quantity={quantity} onChange={changeQuantity} disabled={!canEnquire(variant)}/>
    <button type="button" className="add-to-cart-button" disabled={!valid} onClick={add}>{!canEnquire(variant)?"Unavailable":<><Icon name="cart" size={17}/> Add to cart</>}</button>
   </div>
   <small role="status" className="cart-feedback">{added}</small>
 </article>
}
