import {brandOptions,categoryOptions} from "../lib/catalogue.js";
export default function CatalogueFilters({products,filters,onChange,showSort=true}){
 return <div className="catalogue-controls">
  <label className="catalogue-search">Search products<input type="search" placeholder="Try Dove shampoo 180 ml" value={filters.search||""} onChange={e=>onChange("search",e.target.value)}/></label>
  <label>Category<select value={filters.category||"All"} onChange={e=>onChange("category",e.target.value)}><option>All</option>{categoryOptions(products).map(c=><option key={c}>{c}</option>)}</select></label>
  <label>Brand<select value={filters.brand||"All"} onChange={e=>onChange("brand",e.target.value)}><option>All</option>{brandOptions(products).map(b=><option key={b}>{b}</option>)}</select></label>
  {showSort&&<label>Sort by<select value={filters.sort||"name"} onChange={e=>onChange("sort",e.target.value)}><option value="name">Name A–Z</option><option value="price-low">Listed price: low to high</option><option value="price-high">Listed price: high to low</option></select></label>}
 </div>
}
