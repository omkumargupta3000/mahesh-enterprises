import {useEffect,useState} from "react";
import {request} from "../lib/api.js";

// Customer pages use the same public endpoint. No admin or supplier-only data
// enters this hook. Late responses are ignored when the view is unmounted.
export function usePublicCatalogue(enabled=true){
 const [products,setProducts]=useState([]);
 const [status,setStatus]=useState("Loading products…");
 useEffect(()=>{
  if(!enabled)return;
  let active=true;
  setStatus("Loading products…");
  request("/products")
   .then(rows=>{if(!Array.isArray(rows))throw new Error("Invalid catalogue response");if(active){setProducts(rows);setStatus("");}})
   .catch(()=>{if(active)setStatus("Catalogue unavailable. Try again or contact us.");});
  return()=>{active=false;};
 },[enabled]);
 return {products,status};
}
