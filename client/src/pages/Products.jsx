import {useState} from "react";
import {Link} from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";
import Icon from "../components/Icon.jsx";
import CatalogueRail from "../components/catalogue/CatalogueRail.jsx";
import CatalogueSidebar from "../components/catalogue/CatalogueSidebar.jsx";
import CatalogueToolbar from "../components/catalogue/CatalogueToolbar.jsx";
import {useCatalogueBrowser} from "../hooks/useCatalogueBrowser.js";

export default function Products(){
 const browser=useCatalogueBrowser(),[showFilters,setShowFilters]=useState(false);
 const {savedView,savedCount,status,filters,filtered,visible,categories,brands,subcategories,current,totalPages,hasFilters,update,reset,changePage}=browser;
 const allProducts=!savedView&&filters.category==="All";
 const title=savedView?"Saved products":allProducts?"Products":filters.category;
 return <main className="products-page catalogue-page retailer-catalogue">
   <nav className="catalogue-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>›</span><span>{savedView?"Saved":"Products"}</span>
    {filters.category!=="All"&&<><span>›</span><span>{filters.category}</span></>}
   </nav>
   <header className={"catalogue-title"+(allProducts?" is-all":"")}>
    <div><h1 className={allProducts?"shop-sr-only":""}>{title}</h1>{savedView&&<p>Keep frequently requested packs handy on this device.</p>}</div>
    <button className="filter-toggle" type="button" aria-expanded={showFilters} aria-controls="catalog-filter-panel" onClick={()=>setShowFilters(x=>!x)}><Icon name="filter" size={18}/> Filters</button>
   </header>
   <CatalogueRail {...{categories,subcategories,filters}} onChange={update}/>
   <div className="catalogue-shell">
    <CatalogueSidebar expanded={showFilters} {...{filters,categories,brands,hasFilters}} onChange={update} onReset={reset}/>
    <section className="catalogue-list" aria-label="Products">
     <CatalogueToolbar browser={browser}/>
     <div className="product-grid">{visible.map(group=><ProductCard key={group.key} group={group}/>)}</div>
     {!status&&filtered.length===0&&<div className="no-results">
       <h2>{savedView&&!savedCount?"No saved products yet":"No matching products"}</h2>
       <p>{savedView&&!savedCount?"Tap a product's heart to save that pack for later.":"Try a different name, brand or category."}</p>
       {savedView&&!savedCount?<Link className="store-btn store-btn-gold" to="/products">Browse catalogue</Link>:<button type="button" onClick={reset}>Clear filters</button>}
     </div>}
     {totalPages>1&&<nav className="catalogue-pagination" aria-label="Product pages">
      <button disabled={current===1} onClick={()=>changePage(current-1)}>Previous</button><span>Page {current}</span>
      <button disabled={current===totalPages} onClick={()=>changePage(current+1)}>Next</button>
     </nav>}
    </section>
   </div>
 </main>;
}
