import {publicDemo} from "../lib/demo.js";
import {Link} from "react-router-dom";
import {shopPhone,shopAddress,shopEmail,shopHours,shopMapUrl,whatsappUrl} from "../lib/shop.js";
import Icon from "../components/Icon.jsx";
export default function Contact(){
 return <main className="contact-page storefront-info">
  <header className="catalogue-heading merchant-page-heading"><div><span className="eyebrow">Contact us</span><h1>How can we help?</h1><p>Ask about products, availability or a wholesale quote.</p></div><span className="merchant-heading-icon"><Icon name="message" size={48}/></span></header>
  {publicDemo?<section className="info-card merchant-info-card"><span className="step-icon"><Icon name="cart" size={25}/></span><h2>Product enquiries</h2><p>Choose products and request a sample quote. Direct calls, email and messages are disabled in this demo.</p><div className="action-row"><Link className="store-btn store-btn-gold" to="/products">Browse products <Icon name="arrow" size={17}/></Link><Link className="store-btn store-btn-light" to="/cart">View enquiry cart</Link></div></section>:<div className="contact-grid">
    <section className="info-card merchant-info-card"><span className="step-icon"><Icon name="message" size={25}/></span><h2>WhatsApp</h2><p>Share your product requirements.</p><a href={whatsappUrl()} className="store-btn store-btn-gold" target="_blank" rel="noreferrer">Chat with us <Icon name="arrow" size={16}/></a></section>
    <section className="info-card merchant-info-card"><span className="step-icon"><Icon name="phone" size={25}/></span><h2>Call our shop</h2><p>{shopPhone}</p><a href={"tel:"+shopPhone.replace(/\s/g,"")} className="store-btn store-btn-light">Call now</a></section>
    <section className="info-card merchant-info-card"><span className="step-icon"><Icon name="mail" size={25}/></span><h2>Email</h2><p>{shopEmail}</p><a href={"mailto:"+shopEmail} className="store-btn store-btn-light">Send email</a></section>
  </div>}
  <section className="visit-panel contact-visit"><div><h2>Visit the shop</h2><div className="visit-detail"><Icon name="pin"/><div><strong>Address</strong><span>{shopAddress}</span></div></div><div className="visit-detail"><Icon name="clock"/><div><strong>Opening hours</strong><span>{shopHours}</span></div></div>{!publicDemo&&<a className="store-btn store-btn-gold" href={shopMapUrl} target="_blank" rel="noreferrer">Find on Maps <Icon name="arrow" size={18}/></a>}</div><div className="visit-location"><div className="visit-map-pattern"/><span className="location-pin"><Icon name="pin" size={35}/></span><strong>Mahesh Enterprises</strong><span>Station Road · Silapathar</span><small>ASSAM, INDIA</small></div></section>
 </main>
}
