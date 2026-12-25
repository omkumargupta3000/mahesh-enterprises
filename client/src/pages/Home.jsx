import {publicDemo} from "../lib/demo.js";
import {useState,useEffect,useMemo} from "react";
import {Link} from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";
import CategoryCard from "../components/CategoryCard.jsx";
import Icon from "../components/Icon.jsx";
import {request,productImage} from "../lib/api.js";
import {brandOptions} from "../lib/catalogue.js";
import {groupCatalogue,canEnquire} from "../lib/variants.js";
import {shopAddress,shopHours,shopPhone,shopHeroImage,shopGalleryImages,shopMapUrl} from "../lib/shop.js";
const priority=["Skin Care","Hair Care","Bath & Hygiene","Cosmetics","Oral Care","Detergent","Baby Care","Toys","Stationery"];
const categoryRank=name=>priority.includes(name)?priority.indexOf(name):priority.length;
export default function Home(){
 const [items,setItems]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(false),[allCategories,setAllCategories]=useState(false);
 useEffect(()=>{let active=true;request("/products").then(data=>{if(active)setItems(data)}).catch(()=>{if(active)setError(true)}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
 const groups=useMemo(()=>groupCatalogue(items),[items]);
 const counts=useMemo(()=>{const m=new Map();groups.forEach(g=>m.set(g.category,(m.get(g.category)||0)+1));return m},[groups]);
 const categories=[...counts.keys()].sort((a,b)=>categoryRank(a)-categoryRank(b)||a.localeCompare(b));
 const brands=brandOptions(items).filter(b=>b!=="Other");
 const categoryImages=useMemo(()=>{const m=new Map();for(const p of items){if(p.image&&!m.has(p.category))m.set(p.category,p.image);}return m;},[items]);
 // Feature photographed products first, while representing different categories.
 const featured=useMemo(()=>{
   const available=groups.filter(g=>g.variants.some(canEnquire)).sort((a,b)=>Number(Boolean(b.image))-Number(Boolean(a.image))),seen=new Set(),first=[],remaining=[];
   for(const group of available){if(seen.has(group.category))remaining.push(group);else{seen.add(group.category);first.push(group)}}
   return [...first,...remaining].sort((a,b)=>Number(Boolean(b.image))-Number(Boolean(a.image))).slice(0,8);
 },[groups]);
 return <main className="home storefront">
   <div className="store-container merchant-banner">
     <div className="merchant-banner-copy"><span className="merchant-label">Mahesh Enterprises · Silapathar</span><h1>Shop wholesale essentials</h1><p>Find your brands, choose pack sizes, and prepare your enquiry.</p></div>
     <div className="merchant-banner-action"><Link className="store-btn store-btn-gold" to="/products">Shop now</Link><span>{groups.length?groups.length+" products · "+items.length+" packs":"Products by category"}</span></div>
     {!publicDemo&&shopHeroImage&&<img className="merchant-banner-photo" src={productImage(shopHeroImage)} alt="Mahesh Enterprises shop"/>}
   </div>
   <section className="store-container store-section categories-section">
     <div className="section-heading"><h2>Shop by category</h2><Link className="section-link" to="/products">All categories</Link></div>
     {loading?<p role="status">Loading categories…</p>:error?<p role="alert">Catalogue temporarily unavailable. Try again later.</p>:<div className="category-tiles">{(allCategories?categories:categories.slice(0,9)).map((name,index)=><CategoryCard key={name} name={name} count={counts.get(name)} index={index} image={categoryImages.get(name)}/>)}</div>}
     {categories.length>9&&<button type="button" className="category-expand" aria-expanded={allCategories} onClick={()=>setAllCategories(v=>!v)}>{allCategories?"Show fewer categories":"Show "+(categories.length-9)+" more categories"}</button>}
   </section>
   {!!featured.length&&<section className="store-container store-section featured-section-v2"><div className="section-heading"><div><h2>Browse products</h2><p>Wholesale rates are confirmed on enquiry.</p></div><Link className="section-link" to="/products">View all {groups.length} products</Link></div><div className="product-grid">{featured.map(g=><ProductCard key={g.key} group={g}/>)}</div></section>}
   {!!brands.length&&<section className="store-container store-section brand-directory"><div className="section-heading"><h2>Shop by brand</h2></div><div className="brand-chips">{brands.map(brand=><Link key={brand} to={"/products?brand="+encodeURIComponent(brand)}>{brand}</Link>)}</div></section>}
   <section className="store-container order-strip">
     <div><Icon name="box"/><span><strong>Choose products</strong><small>Select pack size and quantity.</small></span></div>
     <div><Icon name="cart"/><span><strong>Review your cart</strong><small>Review all items in your cart.</small></span></div>
     <div><Icon name="message"/><span><strong>{publicDemo?"Sample quotation":"Get a quotation"}</strong><small>{publicDemo?"No real orders or payments.":"Our shop confirms final prices."}</small></span></div>
   </section>
   {!publicDemo&&<section className="store-container store-section"><div className="visit-panel merchant-visit"><div><h2>Visit Mahesh Enterprises</h2><div className="visit-detail"><Icon name="pin"/><span>{shopAddress}</span></div><div className="visit-detail"><Icon name="clock"/><span>{shopHours}</span></div><div className="visit-actions"><a className="store-btn store-btn-gold" href={shopMapUrl} target="_blank" rel="noreferrer">Find on Maps</a><a className="store-btn store-btn-light" href={"tel:"+shopPhone.replace(/\s/g,"")}>Call shop</a></div></div>
   {!!shopGalleryImages.length&&<div className="shop-gallery">{shopGalleryImages.slice(0,4).map((photo,i)=><img loading="lazy" key={photo} src={productImage(photo)} alt={"Mahesh Enterprises shop view "+(i+1)}/>)}</div>}
   </div></section>}
 </main>
}
