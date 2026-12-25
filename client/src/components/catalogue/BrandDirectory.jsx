import {useMemo,useState} from "react";
import {Link} from "react-router-dom";
import {brandOf} from "../../lib/catalogue.js";
import {brandStyle} from "../../lib/categoryPalette.js";
import Icon from "../Icon.jsx";

const priority=["Surf Excel","Sunsilk","Comfort","Clinic Plus","Dove","LUX","Pond's","Vim","Rin"];
export default function BrandDirectory({products}){
 const [expanded,setExpanded]=useState(false);
 const brands=useMemo(()=>{
  const names=new Set(products.map(brandOf).filter(name=>name!=="Other"));
  return [...priority.filter(name=>names.has(name)),...[...names].filter(name=>!priority.includes(name)).sort((a,b)=>a.localeCompare(b))];
 },[products]);
 if(!brands.length)return null;
 const shown=expanded?brands:brands.slice(0,8);
 return <section className="store-container store-section brand-directory" aria-label="Shop by brand">
  <div className={"brand-shortcuts"+(expanded?" brand-shortcuts-expanded":"")}>
   <button type="button" className="brand-shortcut brand-shortcut-all" aria-expanded={expanded} onClick={()=>setExpanded(value=>!value)}>
    <span className="brand-circle"><Icon name="box" size={26}/></span><strong>{expanded?"Fewer brands":"All brands"}</strong>
   </button>
   {shown.map(brand=><Link className="brand-shortcut" key={brand} to={"/products?brand="+encodeURIComponent(brand)} style={brandStyle(brand)}>
    <span className="brand-circle" aria-hidden="true"><span>{brand}</span></span><strong>{brand}</strong>
   </Link>)}
  </div>
 </section>;
}
