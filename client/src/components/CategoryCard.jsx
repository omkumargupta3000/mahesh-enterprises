import {Link} from "react-router-dom";
export default function CategoryCard({name}){return <Link className="category-card" to={"/products?category="+encodeURIComponent(name)}>{name}</Link>}
