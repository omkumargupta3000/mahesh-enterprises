import {useEffect,useState} from "react";
import {Link,useLocation,useNavigate} from "react-router-dom";
import {useCart} from "../context/CartContext.jsx";
import {shopPhone,shopHours} from "../lib/shop.js";
import {publicDemo} from "../lib/demo.js";
import Brand from "./Brand.jsx";
import Icon from "./Icon.jsx";
export default function Navbar(){
 const {pathname,search}=useLocation(),navigate=useNavigate();
 const {cartItems}=useCart(),count=cartItems.reduce((sum,item)=>sum+item.quantity,0);
 const admin=pathname.startsWith("/admin");
 const [query,setQuery]=useState("");
 useEffect(()=>{setQuery(pathname==="/products"?new URLSearchParams(search).get("q")||"":"")},[pathname,search]);
 const submit=e=>{e.preventDefault();const q=query.trim();navigate("/products"+(q?"?q="+encodeURIComponent(q):""));};
 const routes=[["/","Home"],["/products","Products"],["/about","About us"],["/contact","Contact"]];
 const active=path=>path==="/"?pathname==="/":pathname===path||pathname.startsWith(path+"/");
 return <header className="store-header">
 {!admin&&<div className="store-topbar"><div className="header-container"><span><Icon name="pin" size={14}/> Station Road, Silapathar, Assam</span><span className="header-hours"><Icon name="clock" size={14}/> {shopHours}</span>{!publicDemo&&<a href={"tel:"+shopPhone.replace(/\s/g,"")}><Icon name="phone" size={14}/> {shopPhone}</a>}</div></div>}
 <nav className="store-nav" aria-label="Main navigation">
 <div className="header-container nav-content">
  <Brand/>
  {admin?<span className="header-admin-label">Store management</span>:<form className="header-search" role="search" onSubmit={submit}>
    <Icon name="search" size={20}/><input type="search" aria-label="Search catalogue" placeholder="Search products…" value={query} onChange={e=>setQuery(e.target.value)}/><button type="submit">Search</button>
  </form>}
  {admin?<Link className="header-cart" to="/admin">Shop admin</Link>:<Link to="/cart" className="header-cart" aria-label={"Enquiry cart ("+count+")"}><Icon name="cart" size={21}/><span>Enquiry cart</span><b>{count}</b></Link>}
 </div>
 <div className="nav-subrow"><div className="header-container">
  <ul className="store-nav-links">{routes.map(([path,label])=><li key={path}><Link className={active(path)?"active":""} aria-current={active(path)?"page":undefined} to={path}>{label}</Link></li>)}</ul>
  {!admin&&<span className="nav-retailer-note">Wholesale for local retailers</span>}
 </div></div>
 </nav>
 {!admin&&<nav className="mobile-store-nav" aria-label="Mobile shop navigation">
  {[["/","Home","home"],["/products","Categories","grid"],["/cart","Cart","cart"],["/contact","Contact","phone"]].map(([path,label,icon])=><Link key={path} to={path} aria-current={active(path)?"page":undefined} className={active(path)?"active":""}><span className="mobile-nav-icon"><Icon name={icon} size={23}/>{path==="/cart"&&count>0&&<b>{count}</b>}</span>{label}</Link>)}
 </nav>}
 </header>
}
