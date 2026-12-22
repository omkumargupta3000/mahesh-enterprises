import { API_BASE } from "../lib/api.js";
import { useState, useEffect } from "react";
import ProductCard from "../components/ProductCard.jsx";

const categories = ["All", "Cosmetics", "Toys", "Stationery", "Decoration", "Seasonal"];

function Products() {
  const [products, setProducts] = useState([]);
  const [status,setStatus]=useState("Loading products…");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    fetch(API_BASE + "/api/products")
      .then((res) => { if(!res.ok)throw new Error();return res.json(); })
      .then((data) => {setProducts(data);setStatus("");})
      .catch(()=>setStatus("Catalogue unavailable. Try again or contact us."));
  }, []);

  const filteredProducts = products.filter((product) => {
    const matchesSearch = (product.name+" "+(product.packSize||"")+" "+product.category).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="products-page">
      <h1>Our Products</h1>

      <input
        type="text"
        placeholder="Search products..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="search-input"
      />

      <div className="category-filters">
        {[...new Set([...categories,...products.map(p=>p.category)])].map((cat) => (
          <button
            key={cat}
            className={selectedCategory === cat ? "filter-button active" : "filter-button"}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="product-grid">
        {filteredProducts.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>

      {status && <p role="status">{status}</p>}
      {!status && filteredProducts.length === 0 && <p className="no-results">No products found.</p>}
    </div>
  );
}

export default Products;