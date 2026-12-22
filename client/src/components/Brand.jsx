import {Link} from "react-router-dom";
export default function Brand({footer=false}){
 return <Link className={"brand-lockup"+(footer?" brand-footer":"")} to="/" aria-label="Mahesh Enterprises home">
 <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 44 44" fill="none"><path d="M8 32V12l10 12 10-12v20M34 12v20" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M7 37h29" stroke="#eab94f" strokeWidth="2.5" strokeLinecap="round"/></svg></span>
 <span><strong>MAHESH <span>ENTERPRISES</span></strong><small>WHOLESALE · SILAPATHAR</small></span>
 </Link>;
}
