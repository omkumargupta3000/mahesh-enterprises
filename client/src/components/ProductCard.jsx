import {useState,useEffect} from "react";
import ProductPhoto from "./ProductPhoto.jsx";
import {Link} from "react-router-dom";
import {useCart} from "../context/CartContext.jsx";
import {selectedVariant,canEnquire,quantityValid,cartProductName} from "../lib/variants.js";
import VariantFields from "./VariantFields.jsx";
import Icon from "./Icon.jsx";
export default function ProductCard({group}){
 const {addToCart}=useCart();
 const [id,setId]=useState(group.preferredId),[quantity,setQuantity]=useState("1"),[added,setAdded]=useState("");
 useEffect(()=>{setId(group.preferredId);setQuantity("1");setAdded("");},[group.preferredId]);
 const variant=selectedVariant(group,id);
 const changeSize=value=>{setId(value);setQuantity("1");setAdded("");};
 return <article className="product-card">
   <Link to={"/products/"+variant._id} className="product-card-link">
    <div className="product-photo"><ProductPhoto image={group.image} title={group.title} category={group.category}/>
     {group.variants.length>1&&<span className="product-option-badge">{group.variants.length} options</span>}
    </div>
    {(group.referencePhoto||group.image&&group.variants.length>1)&&<small className="product-photo-note">{group.referencePhoto?"Reference photo · local preview":"Representative image · pack may vary"}</small>}
    <p className="product-category">{group.category}</p><h3>{group.title}</h3>
   </Link>
   <VariantFields group={group} variant={variant} onSelect={changeSize} quantity={quantity} onQuantity={v=>{setQuantity(v);setAdded("");}}/>
   {variant.enquiryOnly&&<small className="mrp-note">Wholesale rate on enquiry</small>}
   <button type="button" className="add-to-cart-button" disabled={!canEnquire(variant)||!quantityValid(quantity)} onClick={()=>{addToCart({...variant,name:cartProductName(group,variant),image:group.image},Number(quantity));setAdded("Added to cart");}}>{!canEnquire(variant)?"Unavailable":<><Icon name="cart" size={17}/> Add to cart</>}</button>
   <small role="status" className="cart-feedback">{added}</small>
 </article>
}
