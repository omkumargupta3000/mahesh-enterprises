import {useState,useEffect} from "react";
import {Link,useNavigate} from "react-router-dom";
import {request} from "../lib/api.js";
export default function SupplierCatalogue(){
 const [csv,setCsv]=useState(""),[preview,setPreview]=useState(null),[drafts,setDrafts]=useState([]),[message,setMessage]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const navigate=useNavigate();
 const fail=e=>{if(e.status===401){localStorage.removeItem("adminToken");navigate("/admin-login");}else setError(e.message);};
 const load=()=>request("/supplier-catalogue",{admin:true}).then(setDrafts).catch(fail);
 useEffect(()=>{if(!localStorage.getItem("adminToken"))navigate("/admin-login");else load();},[]);
 const action=async(mode)=>{setError("");setMessage("");setBusy(true);try{let r=await request("/supplier-catalogue/"+mode,{admin:true,method:"POST",body:{csv}});if(mode==="preview")setPreview(r);else{setMessage(r.imported+" new drafts; "+r.existing+" already existed.");await load();}}catch(e){fail(e);}finally{setBusy(false);}};
 const change=v=>{setCsv(v);setPreview(null);setMessage("");};
 return <main className="admin-page"><div className="admin-header"><h1>Supplier catalogue</h1><Link to="/admin">Back to shop management</Link></div>
 <p>Import verified product names and pack sizes from suppliers. These are private drafts, not stock on hand or public listings. MRP is a reference, not your selling price. No supplier rates or margins are published.</p>
 <label>Upload CSV <input type="file" accept=".csv,text/csv" onChange={async e=>{const f=e.target.files?.[0];if(f){if(f.size>800000){setError("CSV exceeds 800 KB");return;}change(await f.text());}}}/></label>
 <p>Columns: name, category, pack, mrp (optional), source (optional), sourceSku (optional).</p>
 <textarea rows="7" style={{width:"100%"}} aria-label="Catalogue CSV" value={csv} onChange={e=>change(e.target.value)} placeholder={"name,category,pack,mrp,source,sourceSku\n"}/>
 <button disabled={busy||!csv.trim()} onClick={()=>action("preview")}>Validate and preview</button>
 {preview&&<section><p>{preview.valid.length} valid rows; {preview.errors.length} errors.</p>{preview.errors.map(e=><p className="shop-error" key={e.row}>Row {e.row}: {e.message}</p>)}{preview.valid.slice(0,10).map(v=><p key={v.key}>{v.name} — {v.pack} — {v.category}</p>)}<button disabled={busy||!!preview.errors.length} onClick={()=>action("import")}>Save private drafts</button></section>}
 {message&&<p role="status">{message}</p>}{error&&<p role="alert" className="shop-error">{error}</p>}
 <h2>Private supplier drafts ({drafts.length})</h2><div className="shop-table"><table className="admin-table"><thead><tr><th>Product</th><th>Category</th><th>Pack</th><th>MRP</th><th>Source</th><th>Status</th></tr></thead><tbody>{drafts.map(d=><tr key={d.key}><td>{d.name}</td><td>{d.category}</td><td>{d.pack}</td><td>{d.mrp==null?"—":"₹"+d.mrp}</td><td>{d.source}</td><td>{d.status}</td></tr>)}</tbody></table></div>
 </main>;
}
