import {shopPhone,whatsappUrl} from "../lib/shop.js";
const address=import.meta.env.VITE_SHOP_ADDRESS;
const email=import.meta.env.VITE_SHOP_EMAIL;
const hours=import.meta.env.VITE_SHOP_HOURS;
const phone=shopPhone;
export default function Contact(){
 return <div className="contact-page"><h1>Contact Us</h1>
 <p>For wholesale orders, product availability and quotations, contact Mahesh Enterprises.</p>
 {address&&<p>Shop address: {address}</p>}
 <p>Phone / WhatsApp: <a href={"tel:"+phone.replace(/\s/g,"")}>{phone}</a></p>
 {email&&<p>Email: <a href={"mailto:"+email}>{email}</a></p>}
 {hours&&<p>Opening hours: {hours}</p>}
 <a className="whatsapp-button" href={whatsappUrl()} target="_blank" rel="noreferrer">Chat on WhatsApp</a></div>;
}
