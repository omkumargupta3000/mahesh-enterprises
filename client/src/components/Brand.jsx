import {Link} from "react-router-dom";
export default function Brand({footer=false}){
 return <Link className={"brand-lockup"+(footer?" brand-footer":"")} to="/" aria-label="Mahesh Enterprises home">
 <span className="brand-mark" aria-hidden="true"><img src="/images/mahesh-mark.svg" alt="" width="48" height="48"/></span>
 <span><strong>MAHESH <span>ENTERPRISES</span></strong><small>WHOLESALE · SILAPATHAR</small></span>
 </Link>;
}
