import {publicDemo} from "./lib/demo.js";
import {request,clearAdminSession} from "./lib/api.js";
import {useCart} from "./context/CartContext.jsx";
import { Routes, Route, useLocation, Link } from "react-router-dom";
import Icon from "./components/Icon.jsx";
import {whatsappUrl} from "./lib/shop.js";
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
  const {pathname}=useLocation();
  const {clearCart}=useCart();
  async function resetDemo(){await request("/demo/reset",{method:"POST",body:{}});clearAdminSession();clearCart();window.location.assign("/");}
  return (
    <div className="app">
      <Navbar />
      {publicDemo?<aside className="public-demo-banner"><strong>Portfolio demo</strong> · Reference catalogue and product photos. Stock, sales and payments are simulated. Your sandbox resets after 20 minutes. Do not enter personal information or bank references. <Link to="/admin-login">Try the admin</Link><button type="button" onClick={()=>resetDemo().catch(()=>window.location.reload())}>Reset demo</button></aside>:import.meta.env.VITE_DEMO_MODE==="1"&&<div role="status" style={{background:"#fff3cd",color:"#664d03",padding:"10px 16px",textAlign:"center"}}>LOCAL DEMO • Fictional data only • No real orders or payments</div>}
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
      {!publicDemo&&!pathname.startsWith("/admin")&&<a className="floating-wa" aria-label="Chat with Mahesh Enterprises on WhatsApp" href={whatsappUrl()} target="_blank" rel="noreferrer"><Icon name="message" size={24}/><span>WhatsApp</span></a>}
      <ShoppingAssistant/>
      <Footer />
    </div>
  );
}

export default App;