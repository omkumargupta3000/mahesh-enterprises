import {publicDemo} from "./lib/demo.js";
import {request,clearAdminSession} from "./lib/api.js";
import {useCart} from "./context/CartContext.jsx";
import {useEffect} from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import ShoppingAssistant from "./components/ShoppingAssistant.jsx";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import Products from "./pages/Products.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import ProductDetails from "./pages/ProductDetails.jsx";
import CatalogueReview from "./pages/CatalogueReview.jsx";
import AdminProducts from "./pages/AdminProducts.jsx";
import AdminLogin from "./pages/AdminLogin.jsx";
import Cart from "./pages/Cart.jsx";
import SupplierCatalogue from "./pages/SupplierCatalogue.jsx";
import AdminOperations from "./pages/AdminOperations.jsx";


function App() {
  const {clearCart}=useCart();
  const {pathname}=useLocation();
  useEffect(()=>{window.scrollTo({top:0,behavior:"instant"});},[pathname]);
  async function resetDemo(){await request("/demo/reset",{method:"POST",body:{}});clearAdminSession();clearCart();window.location.assign("/");}
  return (
    <div className="app">
      <Navbar />
      {publicDemo?<aside className="public-demo-banner" aria-label="Demo notice"><div className="demo-notice-copy"><strong>Demo</strong><span>Sample enquiries, stock, sales and payments. Resets after 20 min. No personal or bank details.</span></div><div className="demo-notice-actions"><Link to="/admin-login">Admin demo</Link><button type="button" onClick={()=>resetDemo().catch(()=>window.location.reload())}>Reset demo</button></div></aside>:import.meta.env.VITE_DEMO_MODE==="1"&&<div role="status" className="public-demo-banner">Local demo · Fictional data · No real orders or payments</div>}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
         <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/admin/catalogue-review" element={<CatalogueReview />} />
        <Route path="/admin" element={<AdminProducts />} />
        <Route path="/admin/supplier-catalogue" element={<SupplierCatalogue />} />
        <Route path="/admin/operations" element={<AdminOperations />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/cart" element={<Cart />} />
      </Routes>
      <ShoppingAssistant/>
      <Footer />
    </div>
  );
}

export default App;