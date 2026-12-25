import {Link} from "react-router-dom";
import ProductPhoto from "./ProductPhoto.jsx";
import Icon from "./Icon.jsx";
const icons={"Hair Care":"bottles","Skin Care":"skin","Bath & Hygiene":"soap","Baby Care":"baby","Oral Care":"tooth","Cosmetics":"skin","Detergent":"box","Dishwash":"soap","Toys":"toy","Stationery":"pen","Fragrance & Deodorant":"spark","Feminine Hygiene":"bottles","Decoration":"spark","Seasonal":"spark"};
export default function CategoryCard({name,count,index=0,image=""}){
 return <Link className={"category-tile cat-tint-"+(index%4)} to={"/products?category="+encodeURIComponent(name)}>
 <span className="category-icon">{image?<ProductPhoto image={image} title={name+" product example"} category={name}/>:<Icon name={icons[name]||"box"} size={30}/>}</span>
 <span className="category-copy"><strong>{name}</strong>{Number.isInteger(count)&&<small>{count} {count===1?"product":"products"}</small>}</span>
 </Link>
}
