import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { CartProvider } from "./context/CartContext.jsx";
import App from "./App.jsx";
import {SavedProductsProvider} from "./context/SavedProductsContext.jsx";
import "./index.css";
import "./storefront.css";
import "./blueTheme.css";
import "./wholesale.css";
import "./retailFeatures.css";
import "./homeDiscovery.css";
import "./departments.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <CartProvider>
        <SavedProductsProvider><App /></SavedProductsProvider>
      </CartProvider>
    </BrowserRouter>
  </React.StrictMode>
);