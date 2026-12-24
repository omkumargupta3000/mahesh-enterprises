import {publicDemo} from "../lib/demo.js";
import {useState,useEffect,useMemo} from "react";
import {Link,useNavigate} from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";
import CategoryCard from "../components/CategoryCard.jsx";
import Icon from "../components/Icon.jsx";
import {request,productImage} from "../lib/api.js";
import {brandOptions,brandOf} from "../lib/catalogue.js";
import {groupCatalogue,canEnquire} from "../lib/variants.js";
import {shopAddress,shopHours,shopPhone,shopHeroImage,shopGalleryImages,shopMapUrl,whatsappUrl} from "../lib/shop.js";
const priority=["Skin Care","Hair Care","Bath & Hygiene","Cosmetics","Oral Care","Detergent","Baby Care","Toys","Stationery"];
const preferredBrands=["Dove","Vaseline","Clinic Plus","Lakmé","Pond's","Comfort","Closeup","Surf Excel","Pears","Sunsilk","TRESemmé","VWash"];
const steps=[
 ["box","Browse the catalogue","Find products by brand, category and pack size."],
 ["cart","Build your enquiry","Choose the exact variants and quantities you need."],
 ["message","Confirm with our team","We will confirm wholesale pricing and availability directly."]
];
function HeroArtwork(){
 return <div className="hero-art" aria-hidden="true">
  <svg viewBox="0 0 454 320" fill="none" className="hero-illustration">
   <defs><linearGradient id="shelf" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#213b4e"/><stop offset="1" stopColor="#152c3e"/></linearGradient></defs>
   <rect x="19" y="19" width="416" height="282" rx="26" fill="#203a4c" stroke="#517086" strokeWidth="1.5"/>
   <path d="M51 156H400M51 255H400" stroke="#9fb3bf" strokeWidth="5" strokeLinecap="round" opacity=".58"/>
   <rect x="59" y="77" width="50" height="74" rx="11" fill="#e9f0eb"/><rect x="73" y="66" width="24" height="17" rx="4" fill="#9ec8ad"/><rect x="67" y="104" width="34" height="30" rx="5" fill="#81a990"/><path d="M78 118h11" stroke="white" strokeWidth="2"/>
   <path d="M125 49h45l-5 22v68q0 12-12 12h-11q-12 0-12-12V71Z" fill="#f0c667"/><rect x="125" y="51" width="45" height="18" rx="4" fill="#b78d43"/><path d="M139 96h17m-17 8h17" stroke="#8d7138" strokeWidth="2"/>
   <rect x="186" y="77" width="76" height="74" rx="6" fill="#c2d8e3"/><path d="M186 93h76v16H186z" fill="#678eaa"/><rect x="199" y="119" width="50" height="13" rx="3" fill="#f1f4f5"/>
   <rect x="277" y="61" width="43" height="90" rx="15" fill="#f4e6cc"/><rect x="290" y="44" width="18" height="20" rx="3" fill="#ccad73"/><rect x="284" y="92" width="29" height="33" rx="4" fill="#ddbb78"/>
   <rect x="336" y="91" width="55" height="60" rx="8" fill="#94bbad"/><rect x="343" y="101" width="41" height="28" rx="5" fill="#e5f2e9"/>
   <rect x="62" y="186" width="86" height="64" rx="6" fill="#c2dde0"/><path d="M62 202h86" stroke="#568b99" strokeWidth="12"/><path d="M80 226h50" stroke="#fff" strokeWidth="4" strokeLinecap="round"/>
   <rect x="164" y="176" width="49" height="74" rx="6" fill="#ebd5ac"/><rect x="172" y="186" width="33" height="36" rx="4" fill="#c7ad75"/>
   <rect x="229" y="183" width="57" height="67" rx="8" fill="#e5e8e7"/><rect x="239" y="194" width="37" height="37" rx="7" fill="#9eccb5"/>
   <rect x="305" y="200" width="86" height="50" rx="7" fill="#e8ba66"/><path d="M319 214h58m-58 13h39" stroke="#987134" strokeWidth="3" strokeLinecap="round"/>
   <path d="M43 42h49M351 42h60" stroke="#67849a" strokeWidth="2" strokeLinecap="round"/>
  </svg>
  <span className="hero-art-label"><span className="hero-art-dot"/> WHOLESALE ESSENTIALS</span>
 </div>
}
export default function Home(){
 const [items,setItems]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(false),[search,setSearch]=useState("");
 const navigate=useNavigate();
 useEffect(()=>{let active=true;request("/products").then(data=>{if(active)setItems(data)}).catch(()=>{if(active)setError(true)}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
 const groups=useMemo(()=>groupCatalogue(items),[items]);
 const counts=useMemo(()=>{const m=new Map();groups.forEach(g=>m.set(g.category,(m.get(g.category)||0)+1));return m},[groups]);
 const categories=[...counts.keys()].sort((a,b)=>(priority.includes(a)?priority.indexOf(a):99)-(priority.includes(b)?priority.indexOf(b):99)||a.localeCompare(b));
 const brands=brandOptions(items).filter(b=>b!=="Other").sort((a,b)=>(preferredBrands.includes(a)?preferredBrands.indexOf(a):99)-(preferredBrands.includes(b)?preferredBrands.indexOf(b):99)||a.localeCompare(b));
 const featured=useMemo(()=>{const seen=new Set();const available=groups.filter(g=>g.variants.some(canEnquire));return [...available].sort((a,b)=>Number(!!b.image)-Number(!!a.image)|| (preferredBrands.includes(brandOf(a.variants[0]))?preferredBrands.indexOf(brandOf(a.variants[0])):99)-(preferredBrands.includes(brandOf(b.variants[0]))?preferredBrands.indexOf(brandOf(b.variants[0])):99)).filter(g=>{const brand=brandOf(g.variants[0]);if(seen.has(brand))return false;seen.add(brand);return true}).slice(0,4)},[groups]);
 function startSearch(e){e.preventDefault();const q=search.trim();navigate("/products"+(q?"?q="+encodeURIComponent(q):""));}
 return <main className="home storefront">
  <section className="store-hero"><div className="store-container hero-grid">
   <div className="hero-copy"><span className="eyebrow hero-kicker"><span/> SILAPATHAR, ASSAM · WHOLESALE</span><h1>Everything your<br className="desktop-break"/> store needs.</h1>
    <p>Discover personal care, cosmetics, toys, stationery and everyday essentials. Build your wholesale enquiry and confirm the best available prices with our team.</p>
    <form className="hero-search" onSubmit={startSearch}><input aria-label="Search wholesale catalogue" placeholder={publicDemo?"Search notebook, soap, toy…":"Search Dove, Vaseline, toothpaste…"} value={search} onChange={e=>setSearch(e.target.value)}/><button className="store-btn store-btn-gold" type="submit">Search <Icon name="arrow" size={17}/></button></form>
    <div className="hero-actions"><Link className="store-btn store-btn-outline" to="/products">Browse all products <Icon name="arrow" size={18}/></Link>{publicDemo?<Link className="hero-text-link" to="/admin-login">Try shop admin <Icon name="arrow" size={18}/></Link>:<a className="hero-text-link" href={whatsappUrl()} target="_blank" rel="noreferrer"><Icon name="message" size={19}/> Contact on WhatsApp</a>}</div>
   </div>
   <div className="hero-visual">{shopHeroImage?<img className="hero-photo" src={productImage(shopHeroImage)} alt="Mahesh Enterprises shop in Silapathar"/>:<HeroArtwork/>}</div>
   <div className="hero-trust"><span><Icon name="box" size={21}/><strong>{groups.length?groups.length+" product families":"Wholesale catalogue"}</strong></span><span><Icon name="list" size={21}/><strong>Choose exact packs</strong></span><span><Icon name="pin" size={21}/><strong>Local shop support</strong></span></div>
  </div></section>
  <section className="store-container store-section">
   <div className="section-heading"><div><span className="eyebrow">FIND WHAT YOU NEED</span><h2>Shop by category</h2><p>Browse products for your store, all in one place.</p></div><Link className="section-link" to="/products">View full catalogue <Icon name="arrow" size={18}/></Link></div>
   {loading?<p role="status">Loading categories…</p>:error?<p role="alert">Catalogue temporarily unavailable. Contact our shop for assistance.</p>:<div className="category-tiles">{categories.map((name,index)=><CategoryCard key={name} name={name} count={counts.get(name)} index={index}/>)}</div>}
  </section>
  {!!brands.length&&<section className="brand-strip"><div className="store-container"><div className="section-heading"><div><span className="eyebrow">POPULAR NAMES</span><h2>Explore by brand</h2></div><Link to="/products" className="section-link">All brands <Icon name="arrow" size={18}/></Link></div><div className="brand-chips">{brands.slice(0,12).map(brand=><Link key={brand} to={"/products?brand="+encodeURIComponent(brand)}>{brand}<Icon name="arrow" size={14}/></Link>)}</div></div></section>}
  {!!featured.length&&<section className="store-container store-section featured-section-v2"><div className="section-heading"><div><span className="eyebrow">IN THE CATALOGUE</span><h2>Discover our range</h2><p>Choose a product, type and size, then add the quantity you need.</p></div><Link className="section-link" to="/products">View all products <Icon name="arrow" size={18}/></Link></div><div className="product-grid">{featured.map(g=><ProductCard key={g.key} group={g}/>)}</div></section>}
  <section className="order-guide"><div className="store-container"><div className="section-heading"><div><span className="eyebrow">HOW IT WORKS</span><h2>Wholesale ordering, made simple.</h2></div></div><div className="steps-grid">{steps.map(([icon,title,description],index)=><article key={title}><span className="step-icon"><Icon name={icon} size={25}/></span><span className="step-number">0{index+1}</span><h3>{title}</h3><p>{description}</p></article>)}</div></div></section>
  {!publicDemo&&<section className="store-container store-section"><div className="visit-panel"><div><span className="eyebrow">VISIT OUR SHOP</span><h2>Local service you can count on.</h2><p>Mahesh Enterprises serves retailers and general stores with everyday wholesale essentials in Silapathar.</p><div className="visit-detail"><Icon name="pin"/><div><strong>Find us</strong><span>{shopAddress}</span></div></div><div className="visit-detail"><Icon name="clock"/><div><strong>Opening hours</strong><span>{shopHours}</span></div></div><div className="visit-actions"><a className="store-btn store-btn-gold" href={shopMapUrl} target="_blank" rel="noreferrer"><Icon name="pin" size={19}/> Find on Maps</a><a className="store-btn store-btn-light" href={"tel:"+shopPhone.replace(/\s/g,"")}><Icon name="phone" size={18}/> Call shop</a></div></div>
  {shopGalleryImages.length?<div className="shop-gallery">{shopGalleryImages.slice(0,4).map((photo,i)=><img loading="lazy" key={photo} src={productImage(photo)} alt={"Mahesh Enterprises shop view "+(i+1)}/>)}</div>:<div className="visit-location"><div className="visit-map-pattern"/><span className="location-pin"><Icon name="pin" size={36}/></span><strong>Mahesh Enterprises</strong><span>Station Road · Silapathar</span><small>ASSAM, INDIA</small></div>}
  </div></section>}
 </main>
}
