import {useMemo,useState} from "react";
import {Link} from "react-router-dom";
import {brandOf} from "../../lib/catalogue.js";
import {brandStyle} from "../../lib/categoryPalette.js";

export default function BrandDirectory({products}){
 const [expanded,setExpanded]=useState(false);
 const brands=useMemo(()=>{
  const counts=new Map();
  for(const p of products){const brand=brandOf(p);if(brand!=="Other")counts.set(brand,(counts.get(brand)||0)+1);}
  return [...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
 },[products]);
 if(!brands.length)return null;
 return <section className="store-container store-section brand-directory">
  <div className="section-heading"><h2>Shop by brand</h2><Link className="section-link" to="/products">All products</Link></div>
  <div className="brand-tiles">
   {(expanded?brands:brands.slice(0,12)).map(([brand])=><Link key={brand} to={"/products?brand="+encodeURIComponent(brand)} style={brandStyle(brand)}>
    <strong>{brand}</strong>
   </Link>)}
  </div>
  {brands.length>12&&<button type="button" className="category-expand" aria-expanded={expanded} onClick={()=>setExpanded(value=>!value)}>{expanded?"Show fewer brands":"Show all brands"}</button>}
 </section>;
}
