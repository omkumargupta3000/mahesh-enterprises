import ProductCard from "../components/ProductCard.jsx";
import CategoryCard from "../components/CategoryCard.jsx";
import { useState,useEffect } from "react";
import { request } from "../lib/api.js";
import { Link } from "react-router-dom";
import { categoryOptions } from "../lib/catalogue.js";
import {whatsappUrl} from "../lib/shop.js";

const categories = ["Cosmetics", "Toys", "Stationery", "Decoration", "Seasonal"];

function Home() {
  const [featuredProducts,setFeatured]=useState([]);
  const [actualCategories,setActualCategories]=useState(categories);
  const [loadError,setLoadError]=useState(false);
  useEffect(()=>{request("/products").then(items=>(setFeatured(items.filter(p=>p.availability!==false&&p.image).slice(0,3)),setActualCategories(categoryOptions(items)))).catch(()=>setLoadError(true));},[]);

  return (
    <div className="home">
      <section className="hero">
        <h1>MAHESH ENTERPRISES</h1>
        <p>Your trusted wholesale partner for cosmetics, toys, stationery and more.</p>
        <Link className="cta-button" to="/products">
            View Products
         </Link>
      </section>

      <section className="about-preview">
        <p>
          Mahesh Enterprises has been supplying quality wholesale products for
          general stores and retailers. We deal in cosmetics, toys, stationery,
          decoration items, and seasonal/festival products.
        </p>
      </section>

      <section className="categories-section">
        <h2>Our Categories</h2>
        <div className="category-grid">
          {actualCategories.map((cat) => (
            <CategoryCard key={cat} name={cat} />
          ))}
        </div>
      </section>

      <section className="featured-section">
        <h2>Featured Products</h2>
        {loadError && <p>Catalogue temporarily unavailable. Please contact us on WhatsApp.</p>}
        <div className="product-grid">
          {featuredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      <section className="contact-preview">
        <h2>Get in Touch</h2>
        <p>Have a query? Contact us directly on WhatsApp.</p>
        <a
          className="whatsapp-button"
          href={whatsappUrl()}
          target="_blank"
          rel="noreferrer"
        >
          Chat on WhatsApp
        </a>
      </section>
    </div>
  );
}

export default Home;
