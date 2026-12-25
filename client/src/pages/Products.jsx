import {useEffect,useMemo,useState} from "react";
import {Link,useSearchParams} from "react-router-dom";
import {request} from "../lib/api.js";
import {filterCatalogue,brandOptions,categoryOptions,subcategoryOptions} from "../lib/catalogue.js";
import ProductCard from "../components/ProductCard.jsx";
import Icon from "../components/Icon.jsx";
import {groupCatalogue} from "../lib/variants.js";
const DEFAULT_PAGE_SIZE=36;
export default function Products(){
 const [products,setProducts]=useState([]),[status,setStatus]=useState("Loading products…"),[showFilters,setShowFilters]=useState(false);
 const [params,setParams]=useSearchParams(),[page,setPage]=useState(1),[perPage,setPerPage]=useState(DEFAULT_PAGE_SIZE);
 const filters={search:params.get("q")||"",category:params.get("category")||"All",subcategory:params.get("subcategory")||"All",brand:params.get("brand")||"All",sort:params.get("sort")||"photos-first"};
 useEffect(()=>{let active=true;request("/products").then(data=>{if(active){setProducts(data);setStatus("")}}).catch(()=>{if(active)setStatus("Catalogue unavailable. Try again or contact us.")});return()=>{active=false}},[]);
 const allGroups=useMemo(()=>groupCatalogue(products),[products]);
 const filtered=useMemo(()=>{const groups=groupCatalogue(products,filterCatalogue(products,{...filters,sort:filters.sort==="photos-first"?"name":filters.sort}));return filters.sort==="photos-first"?groups.sort((a,b)=>Number(Boolean(b.image))-Number(Boolean(a.image))||a.title.localeCompare(b.title)):groups;},[products,filters.search,filters.category,filters.subcategory,filters.brand,filters.sort]);
 const pageSize=perPage||Math.max(1,filtered.length),totalPages=Math.max(1,Math.ceil(filtered.length/pageSize)),current=Math.min(page,totalPages);
 const counts=useMemo(()=>{const m={};for(const group of allGroups)m[group.category]=(m[group.category]||0)+1;return m},[allGroups]);
 const categories=categoryOptions(products),brands=brandOptions(products),subcategories=filters.category==="All"?[]:subcategoryOptions(products,filters.category);
 useEffect(()=>{setPage(1)},[filters.search,filters.category,filters.subcategory,filters.brand,filters.sort]);
 const update=(key,value)=>{const next=new URLSearchParams(params);const param=key==="search"?"q":key;if(key==="category")next.delete("subcategory");if(!value||value==="All"||(key==="sort"&&value==="photos-first"))next.delete(param);else next.set(param,value);setParams(next,{replace:true});setPage(1)};
 const reset=()=>{setParams({},{replace:true});setPage(1)};
 const hasFilters=filters.search||filters.category!=="All"||filters.subcategory!=="All"||filters.brand!=="All"||filters.sort!=="photos-first";
 return <main className="products-page catalogue-page retailer-catalogue">
   <nav className="catalogue-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>›</span><span>Catalogue</span>{filters.category!=="All"&&<><span>›</span><span>{filters.category}</span></>}</nav>
   <header className="catalogue-title"><div><h1>{filters.category==="All"?"Wholesale catalogue":filters.category}</h1><p>Choose pack sizes and quantities. Wholesale prices confirmed on enquiry.</p></div><button className="filter-toggle" type="button" aria-expanded={showFilters} aria-controls="catalog-filter-panel" onClick={()=>setShowFilters(x=>!x)}><Icon name="filter" size={18}/> Filters</button></header>
   <nav className="catalogue-category-rail" aria-label="Browse categories">{["All",...categories].map(c=><button key={c} type="button" aria-pressed={filters.category===c} onClick={()=>update("category",c)}>{c==="All"?"All products":c}</button>)}</nav>
   {subcategories.length>1&&<nav className="catalogue-subcategory-rail" aria-label="Browse product types">{["All",...subcategories].map(c=><button key={c} type="button" aria-pressed={filters.subcategory===c} onClick={()=>update("subcategory",c)}>{c==="All"?"All "+filters.category:c}</button>)}</nav>}
   <div className="catalogue-shell">
    <aside id="catalog-filter-panel" className={"catalog-filter-panel"+(showFilters?" is-expanded":"")} aria-label="Catalogue filters">
      <div className="filter-heading"><h2>Filters</h2>{hasFilters&&<button type="button" onClick={reset}>Clear all</button>}</div>
      <div className="filter-block"><h3>Categories</h3><div className="category-filter-list">{["All",...categories].map(c=><button key={c} type="button" aria-pressed={filters.category===c} onClick={()=>update("category",c)}><span>{c==="All"?"All products":c}</span><small>{c==="All"?allGroups.length:counts[c]}</small></button>)}</div></div>
      <label className="filter-block filter-label">Brand<select aria-label="Filter by brand" value={filters.brand} onChange={e=>update("brand",e.target.value)}><option>All</option>{brands.map(b=><option key={b}>{b}</option>)}</select></label>
      <label className="filter-block filter-label">Search within catalogue<input type="search" value={filters.search} onChange={e=>update("search",e.target.value)} placeholder="Name, brand or size"/></label>
    </aside>
    <section className="catalogue-list" aria-label="Products">
     <div className="catalogue-toolbar"><p role="status">{status||filtered.length+" of "+allGroups.length+" products · "+filtered.reduce((n,g)=>n+g.variants.length,0)+" packs/references"}{!status&&filtered.length>0&&totalPages>1&&" · Page "+current+" of "+totalPages}</p><label>Sort by <select aria-label="Sort products" value={filters.sort} onChange={e=>update("sort",e.target.value)}><option value="photos-first">Photos first</option><option value="name">Name A–Z</option><option value="price-low">Listed price: low to high</option><option value="price-high">Listed price: high to low</option></select></label></div>
     {!status&&filtered.length>0&&<div className="catalogue-page-size"><span>Showing {((current-1)*pageSize)+1}–{Math.min(current*pageSize,filtered.length)} of {filtered.length}</span><label>Display <select aria-label="Products per page" value={perPage} onChange={e=>{setPerPage(Number(e.target.value));setPage(1);}}><option value={36}>36</option><option value={72}>72</option><option value={0}>All products</option></select></label></div>}
     {hasFilters&&<div className="applied-filters">{filters.search&&<button type="button" onClick={()=>update("search","")}>Search: {filters.search} ×</button>}{filters.category!=="All"&&<button type="button" onClick={()=>update("category","All")}>{filters.category} ×</button>}{filters.subcategory!=="All"&&<button type="button" onClick={()=>update("subcategory","All")}>{filters.subcategory} ×</button>}{filters.brand!=="All"&&<button type="button" onClick={()=>update("brand","All")}>{filters.brand} ×</button>}<button className="clear-filters-mobile" type="button" onClick={reset}>Clear all</button></div>}
     <div className="product-grid">{filtered.slice((current-1)*pageSize,current*pageSize).map(group=><ProductCard key={group.key} group={group}/>)}</div>
     {!status&&filtered.length===0&&<div className="no-results"><h2>No matching products</h2><p>Try a different name, brand or category.</p><button type="button" onClick={reset}>Clear filters</button></div>}
     {totalPages>1&&<nav className="catalogue-pagination" aria-label="Product pages"><button disabled={current===1} onClick={()=>{setPage(current-1);window.scrollTo({top:0,behavior:"smooth"})}}>Previous</button><span>{current} / {totalPages}</span><button disabled={current===totalPages} onClick={()=>{setPage(current+1);window.scrollTo({top:0,behavior:"smooth"})}}>Next</button></nav>}
    </section>
   </div>
 </main>
}
