import {createContext,useContext,useEffect,useMemo,useState} from "react";
import {publicDemo} from "../lib/demo.js";
import {parseSavedPacks,toggleSavedPack} from "../lib/savedProducts.js";

const storageKey=publicDemo?"mahesh-demo-saved-packs":"mahesh-saved-packs";
const SavedContext=createContext(null);
function initialSaved(){
 try{return parseSavedPacks(localStorage.getItem(storageKey));}catch{return [];}
}

// A browser-local wishlist, keyed by exact pack ID. No accounts or shop stock
// are needed, and saved products never place an order automatically.
export function SavedProductsProvider({children}){
 const [ids,setIds]=useState(initialSaved);
 useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify(ids));}catch{}},[ids]);
 const savedIds=useMemo(()=>new Set(ids),[ids]);
 const toggleSaved=id=>setIds(current=>toggleSavedPack(current,id));
 const clearSaved=()=>setIds([]);
 return <SavedContext.Provider value={{savedIds,toggleSaved,clearSaved}}>{children}</SavedContext.Provider>;
}
export const useSavedProducts=()=>useContext(SavedContext);
