import {Link} from "react-router-dom";
import {useState} from "react";
import Icon from "./Icon.jsx";
import {categoryStyle} from "../lib/categoryPalette.js";
import {categoryPictures} from "../lib/categoryVisuals.js";

const icons={"Hair Care":"bottles","Skin Care":"skin","Bath & Hygiene":"soap","Baby Care":"baby","Oral Care":"tooth","Cosmetics":"skin","Detergent":"box","Dishwash":"soap","Toys":"toy","Stationery":"pen","Fragrance & Deodorant":"spark","Feminine Hygiene":"bottles","Electrical":"spark","Accessories":"box","Party & Gifts":"toy","Shaving":"soap","Personal Care":"bottles"};

function CategoryVisual({name,products}){
 const [failed,setFailed]=useState([]);
 const {layout,images}=categoryPictures(name,products);
 const visible=images.filter(path=>!failed.includes(path));
 return <span className={"category-visual category-visual-"+layout} aria-hidden="true">
  {visible.length?visible.map(path=><img key={path} src={path} alt="" loading="lazy" onError={()=>setFailed(previous=>[...previous,path])}/>):<span className="category-illustration"><Icon name={icons[name]||"box"} size={55}/></span>}
 </span>;
}
export default function CategoryCard({name,products}){
 return <Link className="category-tile" style={categoryStyle(name)} to={"/products?category="+encodeURIComponent(name)}>
  <CategoryVisual name={name} products={products}/>
  <span className="category-copy"><strong>{name}</strong></span>
 </Link>;
}
