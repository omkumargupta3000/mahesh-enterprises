import {Link} from "react-router-dom";
import {departments} from "../../../shared/departments.js";
import DepartmentArt from "./DepartmentArt.jsx";
import Icon from "./Icon.jsx";

export default function DepartmentGrid(){
 return <section className="department-block store-container" id="departments">
  <div className="department-heading"><h1>Shop by department</h1><p>Everything your store needs, organized in one place.</p></div>
  <div className="department-grid">
   {departments.map(d=><Link className={"department-tile theme-"+d.theme} to={"/departments/"+d.slug} key={d.slug}>
    <div className="department-tile-copy"><h2>{d.name}</h2><p>{d.description}</p><span>{d.enabled?"Explore products":"Catalogue coming soon"} <Icon name="arrow" size={17}/></span></div>
    <DepartmentArt slug={d.slug}/>
   </Link>)}
  </div>
 </section>;
}
