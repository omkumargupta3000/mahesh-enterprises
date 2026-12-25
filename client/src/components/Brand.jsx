import {Link} from "react-router-dom";
import {publicDemo} from "../lib/demo.js";
export default function Brand({footer=false}){
 return <Link className={"brand-lockup"+(footer?" brand-footer":"")} to="/" aria-label="Mahesh Enterprises home">
 <span className="brand-mark" aria-hidden="true"><img src="/images/mahesh-mark.svg" alt="" width="48" height="48"/></span>
 <span><strong>MAHESH <span>ENTERPRISES</span></strong><small>WHOLESALE · SILAPATHAR</small>{!footer&&(publicDemo||import.meta.env.VITE_DEMO_MODE==="1")&&<small className="sample-store-label">Sample storefront</small>}</span>
 </Link>;
}
