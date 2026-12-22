import {shopPhone,shopAddress,shopEmail,shopHours,whatsappUrl} from "../lib/shop.js";
export default function Contact(){
 return <main className="contact-page"><h1>Contact Us</h1>
 <p>For wholesale orders, product availability and quotations, contact Mahesh Enterprises.</p>
 <div className="contact-details">
 <p><strong>Shop address:</strong> {shopAddress}</p>
 <p><strong>Phone / WhatsApp:</strong> <a href={"tel:"+shopPhone.replace(/\s/g,"")}>{shopPhone}</a></p>
 <p><strong>Email:</strong> <a href={"mailto:"+shopEmail}>{shopEmail}</a></p>
 <p><strong>Opening hours:</strong> {shopHours}</p></div>
 <a className="whatsapp-button" href={whatsappUrl()} target="_blank" rel="noreferrer">Chat on WhatsApp</a></main>;
}
