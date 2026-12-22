import { API_BASE, productImage } from "../lib/api.js";
import {whatsappUrl} from "../lib/shop.js";
import { useState, useEffect, useRef } from "react";
import { useCart } from "../context/CartContext.jsx";
import { useParams, Link } from "react-router-dom";

function ProductDetails() {
  const { id } = useParams();
  const {addToCart}=useCart();
  const [product, setProduct] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [enquiryData, setEnquiryData] = useState({ name: "", phone: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [busy,setBusy]=useState(false);const submitting=useRef(false);

  useEffect(() => {
    setProduct(null); setNotFound(false); setSubmitted(false);
    fetch(`${API_BASE}/api/products/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Not found");
        return res.json();
      })
      .then((data) => setProduct(data))
      .catch(() => setNotFound(true));
  }, [id]);

  const handleChange = (e) => {
    setEnquiryData({ ...enquiryData, [e.target.name]: e.target.value });
  };

  const handleEnquirySubmit = (e) => {
    e.preventDefault();
    if(submitting.current||product.availability===false)return;
    submitting.current=true;setBusy(true);setSubmitError("");
    fetch(API_BASE + "/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...enquiryData, productName: product.name, items:[{productId:product._id,name:product.name+(product.packSize?" "+product.packSize:""),quantity:1}] }),
    }).then((res) => {
      if (!res.ok) throw new Error("Unable to submit enquiry. Please try again.");
      setSubmitted(true);
      setEnquiryData({ name: "", phone: "", message: "" });
    }).catch(error => setSubmitError(error.message)).finally(()=>{submitting.current=false;setBusy(false)});
  };

  if (notFound) {
    return (
      <div className="product-details-page">
        <h1>Product not found</h1>
        <Link to="/products">Back to Products</Link>
      </div>
    );
  }

  if (!product) {
    return <div className="product-details-page"><p>Loading...</p></div>;
  }

  return (
    <div className="product-details-page">
      <img src={productImage(product.image)} onError={e=>{if(!e.currentTarget.src.endsWith("product-placeholder.svg"))e.currentTarget.src="/images/product-placeholder.svg"}} alt={product.name} className="product-details-image" />
      {product.referencePhoto&&<p className="mrp-note">Reference photo for local review only; final image pending.</p>}<h1>{product.name}</h1>
      <p className="product-category">{product.category}{product.packSize?" · "+product.packSize:""}</p>
      <p className="product-price">{product.priceKind==="MRP"?"MRP ":""}₹{product.price}</p>{product.enquiryOnly&&<p>Reference MRP only. Final price and actual availability are confirmed by Mahesh Enterprises. MRP may vary with product batch.</p>}
      {product.description && <p>{product.description}</p>}
      <p>{product.availability===false?"Currently unavailable":"Contact us to confirm wholesale price and availability."}</p>
      <button className="cta-button" disabled={product.availability===false} onClick={()=>addToCart(product)}>Add to enquiry cart</button>
      <Link to="/products">Back to Products</Link>

      <a href={whatsappUrl(`Hi, I'm interested in ${product.name} (${product.category}, ${product.packSize||""}, ${product.priceKind==="MRP"?"MRP ":""}₹${product.price}). Is it available?`)} target="_blank" rel="noreferrer" className="whatsapp-button">
        Enquire on WhatsApp
      </a>

      <div className="enquiry-box">
        <h2>Enquire About This Product</h2>
        {submitError && <p role="alert">{submitError}</p>}
        {submitted ? (
          <p className="enquiry-success">Thanks! We'll get back to you soon.</p>
        ) : (
          <form onSubmit={handleEnquirySubmit} className="admin-form">
            <input
              type="text"
              name="name"
              placeholder="Your name"
              value={enquiryData.name}
              onChange={handleChange}
              required
            />
            <input
              type="tel"
              name="phone"
              placeholder="Your phone number"
              value={enquiryData.phone}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="message"
              placeholder="Message (optional)"
              value={enquiryData.message}
              onChange={handleChange}
            />
            <button type="submit" disabled={busy||product.availability===false}>{busy?"Submitting…":"Send Enquiry"}</button>
          </form>
        )}
      </div>
    </div>
  );
}

export default ProductDetails;