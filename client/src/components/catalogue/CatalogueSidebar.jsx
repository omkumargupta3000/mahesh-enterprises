import {categoryStyle} from "../../lib/categoryPalette.js";
export default function CatalogueSidebar({expanded,filters,categories,brands,hasFilters,onChange,onReset}){
 return <aside id="catalog-filter-panel" className={"catalog-filter-panel"+(expanded?" is-expanded":"")} aria-label="Catalogue filters">
  <div className="filter-heading"><h2>Filters</h2>{hasFilters&&<button type="button" onClick={onReset}>Clear all</button>}</div>
  <div className="filter-block"><h3>Categories</h3><div className="category-filter-list">
   {["All",...categories].map(category=><button key={category} type="button" style={categoryStyle(category)}
    aria-pressed={filters.category===category} onClick={()=>onChange("category",category)}>
    <span>{category==="All"?"All products":category}</span>
   </button>)}
  </div></div>
  <label className="filter-block filter-label">Brand
   <select aria-label="Filter by brand" value={filters.brand} onChange={e=>onChange("brand",e.target.value)}>
    <option>All</option>{brands.map(brand=><option key={brand}>{brand}</option>)}
   </select>
  </label>
  <label className="filter-block filter-label">Search within catalogue
   <input type="search" value={filters.search} onChange={e=>onChange("search",e.target.value)} placeholder="Name, brand or size"/>
  </label>
 </aside>;
}
