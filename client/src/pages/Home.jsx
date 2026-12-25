import {Link} from "react-router-dom";
import DepartmentGrid from "../components/DepartmentGrid.jsx";
import Icon from "../components/Icon.jsx";
import {publicDemo} from "../lib/demo.js";
import {shopAddress,shopHours,shopPhone,shopMapUrl,shopGalleryImages} from "../lib/shop.js";
import {productImage} from "../lib/api.js";

export default function Home(){
 return <main className="home storefront department-home">
  <DepartmentGrid/>
  <section className="store-container order-strip">
   <div><Icon name="box"/><span><strong>Choose products</strong><small>Select pack size and quantity.</small></span></div>
   <div><Icon name="cart"/><span><strong>Review your cart</strong><small>Review the requested packs.</small></span></div>
   <div><Icon name="message"/><span><strong>{publicDemo?"Sample quotation":"Get a quotation"}</strong><small>{publicDemo?"No real orders or payments.":"Our shop confirms final prices."}</small></span></div>
  </section>
  <section className="store-container store-section"><div className="visit-panel merchant-visit"><div><h2>Mahesh Enterprises, Silapathar</h2><div className="visit-detail"><Icon name="pin"/><span>{shopAddress}</span></div><div className="visit-detail"><Icon name="clock"/><span>{shopHours}</span></div><div className="visit-actions"><Link className="store-btn store-btn-light" to="/contact">Shop details</Link>{!publicDemo&&<><a className="store-btn store-btn-gold" href={shopMapUrl} target="_blank" rel="noreferrer">Find on Maps</a><a className="store-btn store-btn-light" href={"tel:"+shopPhone.replace(/\s/g,"")}>Call shop</a></>}</div></div>
   {!publicDemo&&!!shopGalleryImages.length&&<div className="shop-gallery">{shopGalleryImages.slice(0,4).map((photo,i)=><img loading="lazy" key={photo} src={productImage(photo)} alt={"Mahesh Enterprises shop view "+(i+1)}/>)}</div>}
  </div></section>
 </main>;
}
