import {publicDemo} from "../lib/demo.js";
import {Link} from "react-router-dom";
import {shopPhone,shopAddress,shopEmail,shopHours,shopMapUrl,whatsappUrl} from "../lib/shop.js";
import Icon from "../components/Icon.jsx";
export default function Contact(){
 if(publicDemo)return <main className="contact-page storefront-info"><header className="catalogue-heading"><span>PORTFOLIO DEMO</span><h1>Contact is disabled.</h1><p>This is a fictional demonstration. No messages are sent to the shop. Try the enquiry cart to see the sample workflow.</p><Link className="store-btn store-btn-gold" to="/products">Browse demo catalogue</Link></header></main>;
 return <main className="contact-page storefront-info"><header className="catalogue-heading"><span>CONTACT MAHESH ENTERPRISES</span><h1>We're here to help.</h1><p>Speak to our team about wholesale products, availability and quotations.</p></header>
 <div className="contact-grid">
  <section className="info-card"><span className="step-icon"><Icon name="message" size={25}/></span><h2>WhatsApp</h2><p>Share your product requirements or enquiries directly.</p><a href={whatsappUrl()} className="store-btn store-btn-gold" target="_blank" rel="noreferrer">Chat with us <Icon name="arrow" size={16}/></a></section>
  <section className="info-card"><span className="step-icon"><Icon name="phone" size={25}/></span><h2>Call our shop</h2><p>{shopPhone}</p><a href={"tel:"+shopPhone.replace(/\s/g,"")} className="store-btn store-btn-light">Call now</a></section>
  <section className="info-card"><span className="step-icon"><Icon name="mail" size={25}/></span><h2>Email</h2><p>{shopEmail}</p><a href={"mailto:"+shopEmail} className="store-btn store-btn-light">Send email</a></section>
 </div>
 <section className="visit-panel contact-visit"><div><span className="eyebrow">FIND US IN SILAPATHAR</span><h2>Visit the shop.</h2><div className="visit-detail"><Icon name="pin"/><div><strong>Address</strong><span>{shopAddress}</span></div></div><div className="visit-detail"><Icon name="clock"/><div><strong>Opening hours</strong><span>{shopHours}</span></div></div><a className="store-btn store-btn-gold" href={shopMapUrl} target="_blank" rel="noreferrer">Search location on Maps <Icon name="arrow" size={18}/></a></div><div className="visit-location"><div className="visit-map-pattern"/><span className="location-pin"><Icon name="pin" size={35}/></span><strong>Mahesh Enterprises</strong><span>Station Road · Silapathar</span><small>ASSAM, INDIA</small></div></section>
 </main>
}
