import { useState,useEffect } from "react";
import { Link,useNavigate } from "react-router-dom";
import { request,productImage } from "../lib/api.js";

const blank={name:"",category:"",price:"",description:"",image:"",availability:true};
export default function AdminProducts(){
 const navigate=useNavigate();
 const [products,setProducts]=useState([]), [enquiries,setEnquiries]=useState([]);
 const [form,setForm]=useState(blank), [edit,setEdit]=useState(null);
 const [file,setFile]=useState(null), [fileKey,setFileKey]=useState(0), [busy,setBusy]=useState(false), [error,setError]=useState(""),[notice,setNotice]=useState("");
 const [statusFilter,setStatusFilter]=useState("All");
 function fail(e){if(e.status===401){localStorage.removeItem("adminToken");navigate("/admin-login");}else setError(e.message);}
 async function load(){
  try{const [p,e]=await Promise.all([request("/products"),request("/enquiries",{admin:true})]);setProducts(p);setEnquiries(e);}
  catch(e){fail(e);}
 }
 useEffect(()=>{if(!localStorage.getItem("adminToken"))navigate("/admin-login");else load();},[]);
 function change(e){const {name,value,checked,type}=e.target;setForm(f=>({...f,[name]:type==="checkbox"?checked:value}));}
 function startEdit(p){setEdit(p._id);setFile(null);setFileKey(k=>k+1);setForm({...blank,...Object.fromEntries(Object.keys(blank).map(k=>[k,p[k]??blank[k]])),...(p.referencePhoto?{image:""}:{})});setNotice("");}
 function reset(){setEdit(null);setForm(blank);setFile(null);setFileKey(k=>k+1);}
 async function save(e){
  e.preventDefault(); if(busy)return;
  setBusy(true);setError("");setNotice("");
  try {
    let image=form.image;
    if(file){const result=await request("/images",{method:"POST",admin:true,body:file,raw:true});image=result.image;}
    await request(edit?"/products/"+edit:"/products",{admin:true,method:edit?"PUT":"POST",body:{...form,image}});
    setNotice(edit?"Product updated":"Product added");reset();await load();
  }catch(e){fail(e);}finally{setBusy(false);}
 }
 async function archive(p){
  try{setError("");await request("/products/"+p._id,{admin:true,method:"PUT",body:{...p,...(p.referencePhoto?{image:""}:{}),availability:false}});setNotice("Product marked unavailable");await load();}
  catch(e){fail(e);}
 }
 async function updateStatus(id,status){
  try{setError("");await request("/enquiries/"+id+"/status",{admin:true,method:"PATCH",body:{status}});await load();}
  catch(e){fail(e);}
 }
 return <main className="admin-page" style={{maxWidth:1200}}>
  <div className="admin-header"><h1>Shop management</h1><Link className="cta-button" to="/admin/operations">Stock, Sales & Payments</Link><Link className="cta-button" to="/admin/supplier-catalogue">Supplier catalogue</Link>
   <button className="logout-button" onClick={()=>{localStorage.removeItem("adminToken");navigate("/admin-login");}}>Log out</button></div>
  <section className="shop-stats" aria-label="Shop dashboard">
   {[[products.length,"Products"],[products.filter(p=>p.availability!==false).length,"Available"],[enquiries.filter(e=>e.status==="Pending").length,"Pending enquiries"],[enquiries.length,"Total enquiries"]].map(([n,label])=><div key={label}><strong>{n}</strong><span>{label}</span></div>)}
  </section>
  {error && <p role="alert" className="shop-error">{error}</p>}{notice&&<p role="status">{notice}</p>}
  <h2>{edit?"Edit product":"Add a product"}</h2>
  <form className="shop-product-form" onSubmit={save}>
   <label>Name<input required maxLength={160} name="name" value={form.name} onChange={change}/></label>
   <label>Category<input required maxLength={80} name="category" value={form.category} onChange={change}/></label>
   <label>Price (₹)<input required type="number" min="0" step=".01" name="price" value={form.price} onChange={change}/></label>
   <label>Description<textarea maxLength={2000} name="description" value={form.description} onChange={change}/></label>
   <label>Product image<input key={fileKey} type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files[0]; if(f&&f.size>5*1024*1024){setError("Select a photo smaller than 5 MB");e.target.value="";setFile(null);}else{setError("");setFile(f||null);}}}/><small>JPEG, PNG or WebP, up to 5 MB.</small></label>
   <label>Existing image URL/path (optional)<input name="image" value={form.image} onChange={change}/></label>
   <label style={{display:"flex",alignItems:"center",gap:8}}><input name="availability" type="checkbox" checked={form.availability} onChange={change}/> Available for enquiries</label>
   <div><button className="cta-button" disabled={busy}>{busy?"Saving…":edit?"Save changes":"Add product"}</button>{edit&&<button type="button" onClick={reset}>Cancel</button>}</div>
  </form>
  <h2>Products</h2>
  <div className="shop-table"><table className="admin-table"><thead><tr><th>Photo</th><th>Name</th><th>Category</th><th>Price</th><th>Available</th><th>Action</th></tr></thead>
   <tbody>{products.map(p=><tr key={p._id}><td><img width="48" height="48" style={{objectFit:"contain"}} src={productImage(p.image)} onError={e=>{if(!e.currentTarget.src.endsWith("product-placeholder.svg"))e.currentTarget.src="/images/product-placeholder.svg"}} alt=""/></td><td>{p.name}</td><td>{p.category}</td><td>{p.priceKind==="MRP"?"MRP ":""}₹{p.price}{p.packSize&&<small> · {p.packSize}</small>}</td><td>{p.availability===false?"No":"Yes"}</td><td><button onClick={()=>startEdit(p)}>Edit</button>{p.availability!==false&&<button onClick={()=>archive(p)}>Mark unavailable</button>}</td></tr>)}</tbody></table></div>
  <h2>Customer enquiries</h2>
  <label>Status <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}>{["All","Pending","Contacted","Closed"].map(x=><option key={x}>{x}</option>)}</select></label>
  <div className="shop-table"><table className="admin-table"><thead><tr><th>Customer</th><th>Product(s)</th><th>Message</th><th>Status</th><th>Action</th></tr></thead>
   <tbody>{enquiries.filter(e=>statusFilter==="All"||e.status===statusFilter).map(e=><tr key={e._id}><td>{e.name}<br/>{e.phone}</td><td>{e.items?.length?e.items.map(i=>i.name+" × "+i.quantity).join(", "):e.productName}</td><td>{e.message}</td><td><select aria-label="Enquiry status" value={e.status} onChange={x=>updateStatus(e._id,x.target.value)}>{["Pending","Contacted","Closed"].map(x=><option key={x}>{x}</option>)}</select></td><td><Link to="/admin/operations" state={{enquiry:{id:e._id,name:e.name,phone:e.phone,description:e.message,items:e.items}}}>Prepare sale</Link></td></tr>)}</tbody></table></div>
 </main>;
}
