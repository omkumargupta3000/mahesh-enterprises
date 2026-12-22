import { productImage } from "../lib/api.js";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";

function ProductCard({ product }) {
  const { addToCart } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart(product);
  };

  return (
    <div className="product-card">
      <Link to={`/products/${product._id}`} className="product-card-link">
        <img loading="lazy" src={productImage(product.image)} onError={e=>{if(!e.currentTarget.src.endsWith("product-placeholder.svg"))e.currentTarget.src="/images/product-placeholder.svg"}} alt={product.name} className="product-image" />
        {product.referencePhoto&&<small className="mrp-note">Reference photo · local review</small>}<h3>{product.name}</h3>
        <p className="product-category">{product.category}{product.packSize?" · "+product.packSize:""}</p>
        <p className="product-price">{product.priceKind==="MRP"?"MRP ":""}₹{product.price}</p>{product.enquiryOnly&&<small className="mrp-note">Enquire for availability and wholesale price</small>}
      </Link>
      <button disabled={product.availability===false} className="add-to-cart-button" onClick={handleAddToCart}>
        {product.availability===false?"Currently unavailable":product.enquiryOnly?"Add to enquiry":"Add to Cart"}
      </button>
    </div>
  );
}

export default ProductCard;