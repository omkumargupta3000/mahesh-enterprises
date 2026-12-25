import {publicDemo} from "../lib/demo.js";
import {useState,useMemo} from "react";
import {Link} from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";
import CategoryCard from "../components/CategoryCard.jsx";
import Icon from "../components/Icon.jsx";
import {productImage} from "../lib/api.js";
import {categoryOptions} from "../lib/catalogue.js";
import {usePublicCatalogue} from "../hooks/usePublicCatalogue.js";
import {departmentOf} from "../../../shared/departments.js";
import BrandDirectory from "../components/catalogue/BrandDirectory.jsx";
import {groupCatalogue,canEnquire} from "../lib/variants.js";
import {shopAddress,shopHours,shopPhone,shopHeroImage,shopGalleryImages,shopMapUrl} from "../lib/shop.js";
export default function PersonalCare(){
 const {products,status}=usePublicCatalogue();
 const items=useMemo(()=>products.filter(p=>departmentOf(p)==="personal-care"),[products]);
 const [allCategories,setAllCategories]=useState(false);
 const loading=status==="Loading products…",error=Boolean(status&&!loading);
 const groups=useMemo(()=>groupCatalogue(items),[items]);
 const categories=categoryOptions(items);
 // Feature photographed products first, while representing different categories.
 const featured=useMemo(()=>{
   const available=groups.filter(g=>g.variants.some(canEnquire)).sort((a,b)=>Number(Boolean(b.image))-Number(Boolean(a.image))),seen=new Set(),first=[],remaining=[];
   for(const group of available){if(seen.has(group.category))remaining.push(group);else{seen.add(group.category);first.push(group)}}
   return [...first,...remaining].sort((a,b)=>Number(Boolean(b.image))-Number(Boolean(a.image))).slice(0,8);
 },[groups]);
 return <main className="home storefront personal-care-department">
   <nav className="department-breadcrumb store-container" aria-label="Breadcrumb"><Link to="/">Home</Link> <span>›</span> Personal Care</nav>
   <BrandDirectory products={items}/>
   <div className="store-container merchant-banner">
     <div className="merchant-banner-copy"><span className="merchant-label">Mahesh Enterprises · Silapathar</span><h1>Personal care & household cleaning</h1><p>Personal care, hygiene and household cleaning essentials.</p></div>
     <div className="merchant-banner-action"><Link className="store-btn store-btn-gold" to="/products">Shop now</Link></div>
     {!publicDemo&&shopHeroImage&&<img className="merchant-banner-photo" src={productImage(shopHeroImage)} alt="Mahesh Enterprises shop"/>}
   </div>
   <section className="store-container store-section categories-section">
     <div className="category-showcase">
       <div className="section-heading"><h2>Shop by category</h2><button type="button" className="category-view-more" aria-expanded={allCategories} onClick={()=>setAllCategories(v=>!v)}>{allCategories?"View fewer":"View more"} <span aria-hidden="true">›</span></button></div>
       {loading?<p role="status">Loading categories…</p>:error?<p role="alert">Catalogue temporarily unavailable. Try again later.</p>:<div className="category-tiles">{(allCategories?categories:categories.slice(0,9)).map(name=><CategoryCard key={name} name={name} products={items}/>)}</div>}
     </div>
   </section>
   {!!featured.length&&<section className="store-container store-section featured-section-v2"><div className="section-heading"><div><h2>Browse products</h2><p>Wholesale rates are confirmed on enquiry.</p></div><Link className="section-link" to="/products">View all products</Link></div><div className="product-grid">{featured.map(g=><ProductCard key={g.key} group={g}/>)}</div></section>}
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
