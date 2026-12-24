import {publicDemo} from "../lib/demo.js";
import {Link} from "react-router-dom";
import Icon from "../components/Icon.jsx";
import {shopAddress,shopHours,shopPhone,shopGalleryImages,shopMapUrl,whatsappUrl} from "../lib/shop.js";
import {productImage} from "../lib/api.js";
export default function About(){
 return <main className="about-page storefront-info">
  <header className="catalogue-heading merchant-page-heading">
   <div><span className="eyebrow">About us</span><h1>Wholesale essentials,<br/>close to home.</h1><p>Mahesh Enterprises · Silapathar, Assam</p></div>
   <span className="merchant-heading-icon"><Icon name="bag" size={48}/></span>
  </header>
  <div className="about-info-grid">
   <section className="info-card merchant-info-card"><span className="step-icon"><Icon name="box" size={25}/></span><h2>For your shop</h2><p>Personal care, cosmetics, household essentials, toys and stationery for retailers and general stores.</p><p>Choose your packs and request a wholesale quotation.</p><Link to="/products" className="store-btn store-btn-gold">Browse products <Icon name="arrow" size={18}/></Link></section>
   <section className="info-card merchant-info-card"><span className="step-icon"><Icon name="pin" size={25}/></span><h2>Visit us</h2><div className="visit-detail"><Icon name="pin"/><div><strong>Address</strong><span>{shopAddress}</span></div></div><div className="visit-detail"><Icon name="clock"/><div><strong>Opening hours</strong><span>{shopHours}</span></div></div>{!publicDemo&&<div className="visit-detail"><Icon name="phone"/><span>{shopPhone}</span></div>}{publicDemo?<Link to="/contact" className="store-btn store-btn-light">Shop details <Icon name="arrow" size={18}/></Link>:<a className="store-btn store-btn-light" href={shopMapUrl} target="_blank" rel="noreferrer">Find on Maps <Icon name="arrow" size={18}/></a>}</section>
  </div>
  {!publicDemo&&!!shopGalleryImages.length&&<section className="info-card"><h2>Our shop</h2><div className="shop-gallery">{shopGalleryImages.map((photo,i)=><img loading="lazy" key={photo} src={productImage(photo)} alt={"Mahesh Enterprises shop view "+(i+1)}/>)}</div></section>}
  <section className="info-callout merchant-callout"><div><h2>Need a bulk quotation?</h2><p>{publicDemo?"Choose products and request a sample quote.":"Choose products and quantities. We’ll confirm the final price and availability."}</p></div>{publicDemo?<Link to="/cart" className="store-btn store-btn-gold"><Icon name="cart" size={19}/> View enquiry cart</Link>:<a href={whatsappUrl()} target="_blank" rel="noreferrer" className="store-btn store-btn-gold"><Icon name="message" size={18}/> Chat on WhatsApp</a>}</section>
 </main>
}
