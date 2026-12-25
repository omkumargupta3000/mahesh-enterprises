export default function CatalogueToolbar({browser}){
 const {status,filtered,perPage,filters,hasFilters,update,reset,changePageSize}=browser;
 return <>
  <div className="catalogue-toolbar">
   <p role="status" className="shop-sr-only">{status||(filtered.length?"Matching products shown":"No matching products")}</p>
   {status&&<p aria-hidden="true">{status}</p>}
   <label>Sort by <select aria-label="Sort products" value={filters.sort} onChange={e=>update("sort",e.target.value)}>
     <option value="photos-first">Recommended</option><option value="name">Name A–Z</option>
     <option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option>
   </select></label>
   {!status&&filtered.length>0&&<label>View <select aria-label="Display products" value={perPage===0?"all":"pages"} onChange={e=>changePageSize(e.target.value==="all"?0:36)}>
    <option value="pages">Page by page</option><option value="all">All products</option>
   </select></label>}
  </div>
  {hasFilters&&<div className="applied-filters">
   {filters.search&&<button type="button" onClick={()=>update("search","")}>Search: {filters.search} ×</button>}
   {filters.category!=="All"&&<button type="button" onClick={()=>update("category","All")}>{filters.category} ×</button>}
   {filters.subcategory!=="All"&&<button type="button" onClick={()=>update("subcategory","All")}>{filters.subcategory} ×</button>}
   {filters.brand!=="All"&&<button type="button" onClick={()=>update("brand","All")}>{filters.brand} ×</button>}
   <button type="button" className="clear-filters-mobile" onClick={reset}>Clear all</button>
  </div>}
 </>;
}
