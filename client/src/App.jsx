import { Routes, Route, useLocation } from "react-router-dom";
import Icon from "./components/Icon.jsx";
import {whatsappUrl} from "./lib/shop.js";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import Products from "./pages/Products.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import ProductDetails from "./pages/ProductDetails.jsx";
import AdminProducts from "./pages/AdminProducts.jsx";
import AdminLogin from "./pages/AdminLogin.jsx";
import Cart from "./pages/Cart.jsx";
import SupplierCatalogue from "./pages/SupplierCatalogue.jsx";
import AdminOperations from "./pages/AdminOperations.jsx";


function App() {
  const {pathname}=useLocation();
  return (
    <div className="app">
      <Navbar />
      {import.meta.env.VITE_DEMO_MODE==="1" && <div role="status" style={{background:"#fff3cd",color:"#664d03",padding:"10px 16px",textAlign:"center"}}>LOCAL DEMO • Fictional data only • No real orders or payments</div>}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
         <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/admin" element={<AdminProducts />} />
        <Route path="/admin/supplier-catalogue" element={<SupplierCatalogue />} />
        <Route path="/admin/operations" element={<AdminOperations />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/cart" element={<Cart />} />
      </Routes>
      {!pathname.startsWith("/admin")&&<a className="floating-wa" aria-label="Chat with Mahesh Enterprises on WhatsApp" href={whatsappUrl()} target="_blank" rel="noreferrer"><Icon name="message" size={24}/><span>WhatsApp</span></a>}
      <Footer />
    </div>
  );
}

export default App;