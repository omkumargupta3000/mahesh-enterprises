import {Link,useParams} from "react-router-dom";
import {departmentBySlug} from "../../../shared/departments.js";
import DepartmentArt from "../components/DepartmentArt.jsx";
import PersonalCare from "./PersonalCare.jsx";
import Products from "./Products.jsx";
import Icon from "../components/Icon.jsx";

export default function Department(){
 const {slug}=useParams(),department=departmentBySlug(slug);
 if(!department)return <main className="store-container department-empty"><h1>Department not found</h1><Link className="store-btn store-btn-gold" to="/">Explore departments</Link></main>;
 if(slug==="personal-care"&&department.enabled)return <PersonalCare/>;
 if(department.enabled)return <Products department={department}/>;
 return <main className={"store-container department-page theme-"+department.theme}>
  <nav className="department-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>›</span>{department.name}</nav>
  <header className="department-hero"><div><span className="department-kicker">Mahesh Enterprises</span><h1>{department.name}</h1><p>{department.description}</p></div><DepartmentArt slug={department.slug}/></header>
  <section className="department-empty"><Icon name="bag" size={40}/><h2>Catalogue coming soon</h2><p>Product photos, packs and prices will appear here after the shop confirms its listings.</p><Link to="/departments/personal-care" className="store-btn store-btn-gold">Browse Personal Care <Icon name="arrow" size={18}/></Link><Link to="/">All departments</Link></section>
  <section className="department-planning"><h2>Planned categories</h2><div className="department-type-grid">{department.types.map(type=><div key={type}><Icon name="box"/><strong>{type}</strong></div>)}</div></section>
 </main>;
}
