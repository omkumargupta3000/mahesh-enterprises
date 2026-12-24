import {publicDemo} from "../lib/demo.js";
import {Link,useLocation} from "react-router-dom";
import {useCart} from "../context/CartContext.jsx";
import {shopPhone,shopHours} from "../lib/shop.js";
import Brand from "./Brand.jsx";
import Icon from "./Icon.jsx";
export default function Navbar(){
 const {pathname}=useLocation();
 const {cartItems}=useCart(),count=cartItems.reduce((sum,item)=>sum+item.quantity,0);
 const admin=pathname.startsWith("/admin");
 const routes=[["/","Home"],["/products","Catalogue"],["/about","About us"],["/contact","Contact"]];
 const active=path=>path==="/"?pathname==="/":pathname===path||pathname.startsWith(path+"/");
 return <header className="store-header">
 {!admin&&<div className="store-topbar"><div className="header-container"><span><Icon name="pin" size={15}/> Station Road, Silapathar, Assam</span><span className="header-hours"><Icon name="clock" size={15}/> {shopHours}</span>{!publicDemo&&<a href={"tel:"+shopPhone.replace(/\s/g,"")}><Icon name="phone" size={15}/> {shopPhone}</a>}</div></div>}
 <nav className="store-nav" aria-label="Main navigation"><div className="header-container nav-content">
  <Brand/>
  <ul className="store-nav-links">{routes.map(([path,label])=><li key={path}><Link className={active(path)?"active":""} aria-current={active(path)?"page":undefined} to={path}>{label}</Link></li>)}</ul>
  {admin?<Link className="header-cart" to="/admin">Shop admin</Link>:<Link to="/cart" className="header-cart" aria-label={"Enquiry cart ("+count+")"}><Icon name="cart" size={20}/><span>Cart</span><b>{count}</b></Link>}
 </div></nav></header>
}
