import {useEffect,useMemo,useState} from "react";
import {Link,useLocation,useNavigate} from "react-router-dom";
import {usePublicCatalogue} from "../../hooks/usePublicCatalogue.js";
import {filterCatalogue} from "../../lib/catalogue.js";
import {groupCatalogue,selectedVariant} from "../../lib/variants.js";
import ProductPhoto from "../ProductPhoto.jsx";
import Icon from "../Icon.jsx";

export default function SearchBar(){
 const {pathname,search}=useLocation(),navigate=useNavigate();
 const [query,setQuery]=useState(""),[focused,setFocused]=useState(false),[loaded,setLoaded]=useState(false);
 const {products}=usePublicCatalogue(loaded);
 useEffect(()=>{
  setQuery(pathname==="/products"?new URLSearchParams(search).get("q")||"":"");
  setFocused(false);
 },[pathname,search]);
 const suggestions=useMemo(()=>{
  if(!focused||query.trim().length<2)return [];
  return groupCatalogue(products,filterCatalogue(products,{search:query})).slice(0,5);
 },[products,query,focused]);
 const submit=e=>{e.preventDefault();setFocused(false);const q=query.trim();navigate("/products"+(q?"?q="+encodeURIComponent(q):""));};
 return <div className="header-search-wrap" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false);}} onKeyDown={e=>{if(e.key==="Escape")setFocused(false);}}>
  <form className="header-search" role="search" onSubmit={submit}>
   <Icon name="search" size={20}/>
   <input type="search" aria-label="Search catalogue" aria-controls="search-suggestions" placeholder="Search products…" value={query}
    onFocus={()=>{setFocused(true);setLoaded(true);}}
    onChange={e=>{setQuery(e.target.value);setFocused(true);setLoaded(true);}}/>
   <button type="submit">Search</button>
  </form>
  {suggestions.length>0&&<div id="search-suggestions" className="search-suggestions" aria-label="Matching products">
   <p>Matching products</p>
   {suggestions.map(group=>{
     const p=selectedVariant(group,group.preferredId);
     return <Link key={group.key} to={"/products/"+p._id} onClick={()=>setFocused(false)}>
      <span className="suggestion-photo"><ProductPhoto image={p.image} title={p.name} category={p.category}/></span>
      <span><strong>{group.title}</strong><small>{p.packSize||p.category}</small></span><Icon name="arrow" size={16}/>
     </Link>;
   })}
   <button type="button" onClick={submit}>See all matches <Icon name="arrow" size={16}/></button>
  </div>}
 </div>;
}
