import {publicDemo} from "../lib/demo.js";
import {Link} from "react-router-dom";
import {shopAddress,shopEmail,shopPhone,shopHours,whatsappUrl} from "../lib/shop.js";
import Brand from "./Brand.jsx";
import Icon from "./Icon.jsx";
export default function Footer(){
 return <footer className="store-footer"><div className="store-container footer-grid">
 <div><Brand footer/><p>Wholesale essentials for retailers and general stores.</p></div>
 <div><h3>Explore</h3><Link to="/products">All products</Link><Link to="/about">About us</Link><Link to="/cart">Enquiry cart</Link><Link to="/contact">Contact us</Link></div>
 <div><h3>Visit us</h3><p>{shopAddress}</p><p>{shopHours}</p></div>
 <div><h3>Get in touch</h3>{publicDemo?<><Link to="/contact">Shop details</Link><p>Contact disabled in demo.</p></>:<><a href={"tel:"+shopPhone.replace(/\s/g,"")}>{shopPhone}</a><a href={"mailto:"+shopEmail}>{shopEmail}</a><a className="footer-wa" href={whatsappUrl()} target="_blank" rel="noreferrer"><Icon name="message" size={17}/> WhatsApp us</a></>}</div>
 </div><div className="store-container footer-bottom"><span>© {new Date().getFullYear()} Mahesh Enterprises. All rights reserved.</span><span>Wholesale prices and availability confirmed on enquiry.</span></div></footer>
}
