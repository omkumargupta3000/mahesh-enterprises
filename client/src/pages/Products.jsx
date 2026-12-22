import { useEffect,useMemo,useState } from "react";
import { useSearchParams } from "react-router-dom";
import {request} from "../lib/api.js";
import {filterCatalogue} from "../lib/catalogue.js";
import CatalogueFilters from "../components/CatalogueFilters.jsx";
import ProductCard from "../components/ProductCard.jsx";
import {groupCatalogue} from "../lib/variants.js";
const PAGE_SIZE=24;
export default function Products(){
 const [products,setProducts]=useState([]),[status,setStatus]=useState("Loading products…");
 const [params,setParams]=useSearchParams(),[page,setPage]=useState(1);
 const filters={search:params.get("q")||"",category:params.get("category")||"All",brand:params.get("brand")||"All",sort:params.get("sort")||"name"};
 useEffect(()=>{let active=true;request("/products").then(data=>{if(active){setProducts(data);setStatus("")}}).catch(()=>{if(active)setStatus("Catalogue unavailable. Try again or contact us.")});return()=>{active=false}},[]);
 const allGroups=useMemo(()=>groupCatalogue(products),[products]);
 const filtered=useMemo(()=>groupCatalogue(products,filterCatalogue(products,filters)),[products,filters.search,filters.category,filters.brand,filters.sort]);
 const totalPages=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE)),current=Math.min(page,totalPages);
 const update=(key,value)=>{const next=new URLSearchParams(params);const param=key==="search"?"q":key;if(!value||value==="All"||(key==="sort"&&value==="name"))next.delete(param);else next.set(param,value);setParams(next,{replace:true});setPage(1)};
 const reset=()=>{setParams({},{replace:true});setPage(1)};
 return <main className="products-page catalogue-page">
   <header className="catalogue-heading"><span>MAHESH ENTERPRISES / CATALOGUE</span><h1>Shop wholesale essentials.</h1><p>Choose the product, then type, size and quantity to build your wholesale enquiry.</p></header>
   <CatalogueFilters products={products} filters={filters} onChange={update}/>
   <div className="catalogue-results"><p role="status">{status||filtered.length+" of "+allGroups.length+" products"}{!status&&filtered.length>0&&" · Page "+current+" of "+totalPages}</p><button type="button" onClick={reset}>Clear filters</button></div>
   <div className="product-grid">{filtered.slice((current-1)*PAGE_SIZE,current*PAGE_SIZE).map(group=><ProductCard key={group.key} group={group}/>)}</div>
   {!status&&filtered.length===0&&<p className="no-results">No products match. Try a different name, brand or category.</p>}
   {totalPages>1&&<nav className="catalogue-pagination" aria-label="Product pages"><button disabled={current===1} onClick={()=>{setPage(current-1);window.scrollTo({top:0,behavior:"smooth"})}}>Previous</button><span>{current} / {totalPages}</span><button disabled={current===totalPages} onClick={()=>{setPage(current+1);window.scrollTo({top:0,behavior:"smooth"})}}>Next</button></nav>}
 </main>
}
