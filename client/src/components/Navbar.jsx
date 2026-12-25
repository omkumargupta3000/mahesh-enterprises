import {Link,useLocation} from "react-router-dom";
import {useCart} from "../context/CartContext.jsx";
import {useSavedProducts} from "../context/SavedProductsContext.jsx";
import {shopPhone,shopHours} from "../lib/shop.js";
import {publicDemo} from "../lib/demo.js";
import Brand from "./Brand.jsx";
import Icon from "./Icon.jsx";
import SearchBar from "./catalogue/SearchBar.jsx";

const savedPath="/products?view=saved";
export default function Navbar(){
 const {pathname,search,hash}=useLocation();
 const {cartItems}=useCart(),count=cartItems.reduce((sum,item)=>sum+item.quantity,0);
 const {savedIds}=useSavedProducts(),savedCount=savedIds.size;
 const admin=pathname.startsWith("/admin"),savedView=pathname==="/products"&&new URLSearchParams(search).get("view")==="saved";
 const routes=[["/","Home"],["/#departments","Departments"],["/products","Products"],[savedPath,"Saved"],["/about","About us"],["/contact","Contact"]];
 const active=path=>path===savedPath?savedView:path==="/products"?!savedView&&(pathname==="/products"||pathname.startsWith("/products/")):path==="/#departments"?(pathname.startsWith("/departments/")||(pathname==="/"&&hash==="#departments")):path==="/"?pathname==="/"&&hash!=="#departments":pathname===path||pathname.startsWith(path+"/");
 return <header className="store-header">
  {!admin&&<div className="store-topbar"><div className="header-container"><span><Icon name="pin" size={14}/> Station Road, Silapathar, Assam</span><span className="header-hours"><Icon name="clock" size={14}/> {shopHours}</span>{!publicDemo&&<a href={"tel:"+shopPhone.replace(/\s/g,"")}><Icon name="phone" size={14}/> {shopPhone}</a>}</div></div>}
  <nav className="store-nav" aria-label="Main navigation">
   <div className="header-container nav-content">
    <Brand/>
    {admin?<span className="header-admin-label">Store management</span>:<SearchBar/>}
    {admin?<Link className="header-cart" to="/admin">Shop admin</Link>:<Link to="/cart" className="header-cart" aria-label={"Enquiry cart ("+count+")"}><Icon name="cart" size={21}/><span>Enquiry cart</span><b>{count}</b></Link>}
   </div>
   <div className="nav-subrow"><div className="header-container">
    <ul className="store-nav-links">{routes.map(([path,label])=><li key={path}><Link className={active(path)?"active":""} aria-current={active(path)?"page":undefined} to={path}>{label}{path===savedPath&&savedCount>0?" ("+savedCount+")":""}</Link></li>)}</ul>
    {!admin&&<span className="nav-retailer-note">Wholesale for local retailers</span>}
   </div></div>
  </nav>
  {!admin&&<nav className="mobile-store-nav" aria-label="Mobile shop navigation">
    {[["/","Home","home",0],["/#departments","Departments","grid",0],[savedPath,"Saved","heart",savedCount],["/cart","Cart","cart",count],["/contact","Contact","phone",0]].map(([path,label,icon,badge])=><Link key={path} to={path} aria-current={active(path)?"page":undefined} className={active(path)?"active":""}><span className="mobile-nav-icon"><Icon name={icon} size={23}/>{badge>0&&<b>{badge}</b>}</span>{label}</Link>)}
  </nav>}
 </header>;
}
