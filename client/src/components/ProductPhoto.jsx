import {productImage} from "../lib/api.js";
import {useState} from "react";
import Icon from "./Icon.jsx";

const categoryIcons={
  "Stationery":"pen","Toys":"toy","Detergent":"bottles","Personal Care":"soap",
  "Skin Care":"skin","Hair Care":"bottles","Bath & Hygiene":"soap",
  "Oral Care":"tooth","Cosmetics":"skin","Baby Care":"baby",
  "Fragrance & Deodorant":"bottles","Feminine Hygiene":"box","Electrical":"spark","Electronics":"spark","Accessories":"box","Household":"box","Party & Gifts":"toy","Shaving":"soap"
};
// Never substitute invented branded product photography. A clearly labeled
// line icon is useful when the owner has not supplied an authorized image.
export default function ProductPhoto({image,title,category,className="product-image"}){
  const [failed,setFailed]=useState("");
  const src=image?productImage(image):"";
  if(src&&failed!==src)return <img loading="lazy" src={src} onError={()=>setFailed(src)} alt={title} className={className}/>;
  return <div className={"pack-placeholder "+className} role="img" aria-label={category+" illustration, photo pending"}>
    <span className="placeholder-emblem"><Icon name={categoryIcons[category]||"box"} size={38}/></span>
    <small>Photo pending</small>
  </div>;
}
