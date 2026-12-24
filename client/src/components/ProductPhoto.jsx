import {productImage} from "../lib/api.js";
import {publicDemo} from "../lib/demo.js";
import Icon from "./Icon.jsx";

const categoryIcons={
  "Stationery":"pen","Toys":"toy","Detergent":"bottles","Personal Care":"soap",
  "Skin Care":"skin","Hair Care":"bottles","Bath & Hygiene":"soap",
  "Oral Care":"tooth","Cosmetics":"skin","Baby Care":"baby",
  "Fragrance & Deodorant":"bottles","Feminine Hygiene":"box"
};
// Never substitute invented branded product photography. A clearly labeled
// line icon is useful when the owner has not supplied an authorized image.
export default function ProductPhoto({image,title,category,className="product-image"}){
  if(image)return <img loading="lazy" src={productImage(image)}
    onError={e=>{if(!e.currentTarget.src.endsWith("product-placeholder.svg"))e.currentTarget.src="/images/product-placeholder.svg"}}
    alt={title} className={className}/>;
  return <div className={"pack-placeholder "+className} role="img" aria-label={publicDemo?"Fictional "+category+" pack, not a product photo":"Product photo unavailable"}>
    <Icon name={categoryIcons[category]||"box"} size={46}/>
    <small>{publicDemo?"Sample pack":"Photo unavailable"}</small>
  </div>;
}
