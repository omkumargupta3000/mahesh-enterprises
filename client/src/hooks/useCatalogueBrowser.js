import {useEffect,useMemo,useState} from "react";
import {useSearchParams} from "react-router-dom";
import {brandOptions,categoryOptions,filterCatalogue,subcategoryOptions} from "../lib/catalogue.js";
import {groupCatalogue} from "../lib/variants.js";
import {useSavedProducts} from "../context/SavedProductsContext.jsx";
import {usePublicCatalogue} from "./usePublicCatalogue.js";
import {departmentOf} from "../../../shared/departments.js";

const DEFAULT_PAGE_SIZE=36;
export function useCatalogueBrowser(departmentSlug=""){
 const {products:allProducts,status}=usePublicCatalogue();
 const products=useMemo(()=>departmentSlug?allProducts.filter(p=>departmentOf(p)===departmentSlug):allProducts,[allProducts,departmentSlug]);
 const {savedIds}=useSavedProducts();
 const [params,setParams]=useSearchParams();
 const [page,setPage]=useState(1),[perPage,setPerPage]=useState(DEFAULT_PAGE_SIZE);
 const savedView=params.get("view")==="saved";
 const filters={
  search:params.get("q")||"",category:params.get("category")||"All",
  subcategory:params.get("subcategory")||"All",brand:params.get("brand")||"All",
  sort:params.get("sort")||"photos-first"
 };
 const availableProducts=useMemo(()=>savedView?products.filter(p=>savedIds.has(p._id)):products,[products,savedView,savedIds]);
 const matched=useMemo(()=>filterCatalogue(availableProducts,{...filters,sort:filters.sort==="photos-first"?"name":filters.sort}),
  [availableProducts,filters.search,filters.category,filters.subcategory,filters.brand,filters.sort]);
 const filtered=useMemo(()=>{
  const groups=groupCatalogue(products,matched);
  return filters.sort==="photos-first"?groups.sort((a,b)=>Number(Boolean(b.image))-Number(Boolean(a.image))||a.title.localeCompare(b.title)):groups;
 },[products,matched,filters.sort]);
 const categories=categoryOptions(products);
 const brands=brandOptions(availableProducts);
 const subcategories=filters.category==="All"?(categories.length===1?subcategoryOptions(products,categories[0]):[]):subcategoryOptions(products,filters.category);
 const pageSize=perPage||Math.max(1,filtered.length),totalPages=Math.max(1,Math.ceil(filtered.length/pageSize)),current=Math.min(page,totalPages);
 const visible=filtered.slice((current-1)*pageSize,current*pageSize);
 useEffect(()=>{setPage(1);},[departmentSlug,savedView,filters.search,filters.category,filters.subcategory,filters.brand,filters.sort]);
 function update(key,value){
  const next=new URLSearchParams(params),param=key==="search"?"q":key;
  if(key==="category")next.delete("subcategory");
  if(!value||value==="All"||(key==="sort"&&value==="photos-first"))next.delete(param);
  else next.set(param,value);
  setParams(next,{replace:true});setPage(1);
 }
 function reset(){setParams(savedView?{view:"saved"}:{},{replace:true});setPage(1);}
 function changePage(next){setPage(next);window.scrollTo({top:0,behavior:"smooth"});}
 function changePageSize(value){setPerPage(Number(value));setPage(1);}
 const hasFilters=Boolean(filters.search||filters.category!=="All"||filters.subcategory!=="All"||filters.brand!=="All"||filters.sort!=="photos-first");
 return {products,status,savedView,savedCount:availableProducts.length,filters,filtered,visible,
  categories,brands,subcategories,perPage,pageSize,totalPages,current,hasFilters,update,reset,changePage,changePageSize};
}
