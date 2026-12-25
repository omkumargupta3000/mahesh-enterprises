import {publicDemo} from "../lib/demo.js";
import {formatRupees} from "../lib/money.js";
import { useState,useEffect } from "react";
import { Link,useNavigate } from "react-router-dom";
import { request,productImage,adminApi,clearAdminSession } from "../lib/api.js";

import {filterCatalogue,brandOf,labelOf} from "../lib/catalogue.js";
import CatalogueFilters from "../components/CatalogueFilters.jsx";

const blank={name:"",category:"",packSize:"",priceKind:"MRP",price:"",description:"",image:"",availability:true,cataloguePublished:true};
export default function AdminProducts(){
 const navigate=useNavigate();
 const [products,setProducts]=useState([]), [enquiries,setEnquiries]=useState([]);
 const [form,setForm]=useState(blank), [edit,setEdit]=useState(null);
 const [file,setFile]=useState(null), [fileKey,setFileKey]=useState(0), [busy,setBusy]=useState(false), [error,setError]=useState(""),[notice,setNotice]=useState("");
 const [statusFilter,setStatusFilter]=useState("All");
 const [inventory,setInventory]=useState([]),[filters,setFilters]=useState({search:"",brand:"All",category:"All",sort:"name"}),[stockFilter,setStockFilter]=useState("All"),[page,setPage]=useState(1);
 const linked=new Map(inventory.filter(i=>i.catalog_id).map(i=>[i.catalog_id,i]));
 const matching=filterCatalogue(products,filters).filter(p=>stockFilter==="All"||(stockFilter==="Configured"?linked.has(p._id):!linked.has(p._id)));
 const current=Math.min(page,Math.max(1,Math.ceil(matching.length/30)));
 function fail(e){if(e.status===401){clearAdminSession();navigate("/admin-login");}else setError(e.message);}
 async function load(){
  try{const [p,e,i]=await Promise.all([request("/products/admin",{admin:true}),request("/enquiries",{admin:true}),adminApi("/inventory")]);setProducts(p);setEnquiries(e);setInventory(i);}
  catch(e){fail(e);}
 }
 useEffect(()=>{load();},[]);
 function change(e){const {name,value,checked,type}=e.target;setForm(f=>({...f,[name]:type==="checkbox"?checked:value}));}
 function startEdit(p){setEdit(p._id);setFile(null);setFileKey(k=>k+1);setForm({...blank,...Object.fromEntries(Object.keys(blank).map(k=>[k,p[k]??blank[k]])),...(p.referencePhoto?{image:""}:{}),price:typeof p.price==="number"?p.price.toFixed(2):"",priceKind:p.priceKind||"Listed",cataloguePublished:p.cataloguePublished===true});setNotice("");}
 function addSize(p){setEdit(null);setFile(null);setFileKey(k=>k+1);setForm({...blank,name:p.name,category:p.category,description:p.description||"",image:p.referencePhoto?"":p.image||"",priceKind:p.priceKind||"MRP"});setNotice("Enter the new pack size and verified listed price.");window.scrollTo({top:0,behavior:"smooth"});}
 function reset(){setEdit(null);setForm(blank);setFile(null);setFileKey(k=>k+1);}
 async function save(e){
  e.preventDefault(); if(busy)return;
  setBusy(true);setError("");setNotice("");
  try {
    let image=form.image;
    if(file){const result=await request("/images",{method:"POST",admin:true,body:file,raw:true});image=result.image;}
    await request(edit?"/products/"+edit:"/products",{admin:true,method:edit?"PUT":"POST",body:{...form,price:form.priceKind==="Enquiry"?null:form.price,image}});
    setNotice(edit?"Product updated":"Product added");reset();await load();
  }catch(e){fail(e);}finally{setBusy(false);}
 }
 async function archive(p){
  try{setError("");await request("/products/"+p._id,{admin:true,method:"DELETE"});setNotice("Product marked unavailable");await load();}
  catch(e){fail(e);}
 }
 async function updateStatus(id,status){
  try{setError("");await request("/enquiries/"+id+"/status",{admin:true,method:"PATCH",body:{status}});await load();}
  catch(e){fail(e);}
 }
 return <main className="admin-page" style={{maxWidth:1200}}>
  <div className="admin-header"><h1>Shop management</h1><Link className="cta-button" to="/admin/catalogue-review">Catalogue review</Link><Link className="cta-button" to="/admin/operations">Stock, Sales & Payments</Link>{!publicDemo&&<Link className="cta-button" to="/admin/supplier-catalogue">Supplier catalogue</Link>}
   <button className="logout-button" onClick={async()=>{try{await request("/admin/logout",{admin:true,method:"POST",body:{}});}catch(e){if(e.status!==401){setError("Logout failed. Try again.");return;}}clearAdminSession();navigate("/admin-login");}}>Log out</button></div>
  <section className="shop-stats" aria-label="Shop dashboard">
   {[[products.length,"Pack variants"],[linked.size,"Stock configured"],[enquiries.filter(e=>e.status==="Pending").length,"Pending enquiries"],[enquiries.length,"Total enquiries"]].map(([n,label])=><div key={label}><strong>{n}</strong><span>{label}</span></div>)}
  </section>
  {error && <p role="alert" className="shop-error">{error}</p>}{notice&&<p role="status">{notice}</p>}
  <h2>{edit?"Edit product":"Add a product"}</h2>
  <form className="shop-product-form" onSubmit={save}>
   <label>Name<input required maxLength={160} name="name" value={form.name} onChange={change}/></label>
   <label>Category<input required maxLength={80} name="category" value={form.category} onChange={change}/></label>
   <label>Pack size (e.g. 220 ml)<input name="packSize" maxLength={80} value={form.packSize} onChange={change} readOnly={!!edit&&String(edit).startsWith("ref-")&&products.find(p=>p._id===edit)?.catalogueSource!=="department"}/></label>
   <label>Price type<select name="priceKind" value={form.priceKind} onChange={change} disabled={!!edit&&String(edit).startsWith("ref-")&&products.find(p=>p._id===edit)?.catalogueSource!=="department"}><option value="MRP">MRP (reference)</option><option value="Listed">Listed price</option><option value="Supplier">Supplier reference</option><option value="Enquiry">Price on enquiry</option></select></label>
   <label>{form.priceKind==="MRP"?"Listed MRP (₹)":"Listed price (₹)"}<input required={form.priceKind!=="Enquiry"} disabled={form.priceKind==="Enquiry"} type="number" min="0" step=".01" name="price" value={form.priceKind==="Enquiry"?"":form.price} onChange={change}/></label>
   <label>Description<textarea maxLength={2000} name="description" value={form.description} onChange={change}/></label>
   {!publicDemo&&<><label>Product image<input key={fileKey} type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files[0]; if(f&&f.size>5*1024*1024){setError("Select a photo smaller than 5 MB");e.target.value="";setFile(null);}else{setError("");setFile(f||null);}}}/><small>JPEG, PNG or WebP, up to 5 MB.</small></label>
   <label>Existing image URL/path (optional)<input name="image" value={form.image} onChange={change}/></label></>}
   <label style={{display:"flex",alignItems:"center",gap:8}}><input name="availability" type="checkbox" checked={form.availability} onChange={change}/> Available for enquiries</label>
   <label style={{display:"flex",alignItems:"center",gap:8}}><input name="cataloguePublished" type="checkbox" checked={form.cataloguePublished} onChange={change}/> Publish in open Toys / Electronics departments</label>
   <div><button className="cta-button" disabled={busy}>{busy?"Saving…":edit?"Save changes":"Add product"}</button>{edit&&<button type="button" onClick={reset}>Cancel</button>}</div>
  </form>
  <h2>Products</h2>
  <CatalogueFilters products={products} filters={filters} onChange={(k,v)=>{setFilters(f=>({...f,[k]:v}));setPage(1)}}/>
  <div className="catalogue-results"><p>{matching.length} variants · Page {current} of {Math.max(1,Math.ceil(matching.length/30))}</p><label>Stock setup <select value={stockFilter} onChange={e=>{setStockFilter(e.target.value);setPage(1)}}>{["All","Configured","Not configured"].map(v=><option key={v}>{v}</option>)}</select></label></div>
  <p>MRP is not the wholesale selling price. Configure stock and your actual wholesale price separately.</p>
  <div className="shop-table"><table className="admin-table admin-product-table"><thead><tr><th>Photo</th><th>Product / brand</th><th>Category</th><th>Listed price</th><th>Stock / wholesale</th><th>Action</th></tr></thead>
   <tbody>{matching.slice((current-1)*30,current*30).map(p=><tr key={p._id}><td><img width="48" height="48" style={{objectFit:"contain"}} src={productImage(p.image)} onError={e=>{if(!e.currentTarget.src.endsWith("product-placeholder.svg"))e.currentTarget.src="/images/product-placeholder.svg"}} alt=""/></td><td>{labelOf(p)}<small>{brandOf(p)}</small></td><td>{p.category}</td><td>{p.priceKind==="MRP"?"MRP ":p.priceKind==="Supplier"?"Reference ":""}{p.price===null?"On enquiry":formatRupees(p.price)}{p.availability===false&&<small>Unavailable (manual)</small>}</td><td>{linked.has(p._id)?<>{linked.get(p._id).qty} units<small>{linked.get(p._id).unit_paise==null?"Wholesale price not set":formatRupees(linked.get(p._id).unit_paise/100)+" wholesale"}</small></>:<span className="stock-unconfigured">Not configured</span>}</td><td><Link to="/admin/operations" state={{catalogProduct:p._id}}>{linked.has(p._id)?"Manage stock":"Set stock & price"}</Link> <button onClick={()=>{startEdit(p);window.scrollTo({top:0,behavior:"smooth"})}}>Edit</button> <button onClick={()=>addSize(p)}>Add size</button>{p.availability!==false&&<button onClick={()=>archive(p)}>Mark unavailable</button>}</td></tr>)}</tbody></table></div>
  <nav className="catalogue-pagination"><button disabled={current===1} onClick={()=>setPage(current-1)}>Previous</button><span>{current} / {Math.max(1,Math.ceil(matching.length/30))}</span><button disabled={current*30>=matching.length} onClick={()=>setPage(current+1)}>Next</button></nav>
  <h2>Customer enquiries</h2>
  <label>Status <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}>{["All","Pending","Contacted","Closed"].map(x=><option key={x}>{x}</option>)}</select></label>
  <div className="shop-table"><table className="admin-table"><thead><tr><th>Customer</th><th>Product(s)</th><th>Message</th><th>Status</th><th>Action</th></tr></thead>
   <tbody>{enquiries.filter(e=>statusFilter==="All"||e.status===statusFilter).map(e=><tr key={e._id}><td>{e.name}<br/>{e.phone}</td><td>{e.items?.length?e.items.map(i=>i.name+" × "+i.quantity).join(", "):e.productName}</td><td>{e.message}</td><td><select aria-label="Enquiry status" value={e.status} onChange={x=>updateStatus(e._id,x.target.value)}>{["Pending","Contacted","Closed"].map(x=><option key={x}>{x}</option>)}</select></td><td><Link to="/admin/operations" state={{enquiry:{id:e._id,name:e.name,phone:e.phone,description:e.message,items:e.items}}}>Prepare sale</Link></td></tr>)}</tbody></table></div>
 </main>;
}
