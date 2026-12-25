import {categoryStyle} from "../../lib/categoryPalette.js";

// Horizontal departments on mobile, and applicable subcategories on all
// viewports. Product formulas never appear here as size choices.
export default function CatalogueRail({categories,subcategories,filters,onChange}){
 return <>
  <nav className="catalogue-category-rail" aria-label="Browse categories">
   {["All",...categories].map(category=><button key={category} type="button"
    style={categoryStyle(category)} aria-pressed={filters.category===category}
    onClick={()=>onChange("category",category)}>{category==="All"?"All products":category}</button>)}
  </nav>
  {subcategories.length>1&&<nav className="catalogue-subcategory-rail" aria-label="Browse product types" style={categoryStyle(filters.category)}>
    {["All",...subcategories].map(category=><button key={category} type="button"
      aria-pressed={filters.subcategory===category} onClick={()=>onChange("subcategory",category)}>
      {category==="All"?(filters.category==="All"?"All types":"All "+filters.category):category}
    </button>)}
  </nav>}
 </>;
}
