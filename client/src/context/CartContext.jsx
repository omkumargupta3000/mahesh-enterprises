import {isPublicProduct} from "../../../shared/departments.js";
import {publicDemo} from "../lib/demo.js";
import {parseCart} from "../lib/cartStorage.js";
const storageKey=publicDemo?"mahesh-demo-cart":"mahesh-cart";
import { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(()=>{try{return parseCart(localStorage.getItem(storageKey));}catch{return []}});
  useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify(cartItems));}catch{/* Cart remains usable in memory. */}},[cartItems]);

  const addToCart = (product,quantity=1) => {
    if(!Number.isInteger(quantity)||quantity<1||quantity>9999||product.availability===false||!isPublicProduct(product))return;
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item._id === product._id);

      if (existingItem) {
        return prevItems.map((item) =>
          item._id === product._id ? { ...item, quantity: Math.min(9999,item.quantity + quantity) } : item
        );
      }

      return [...prevItems, {_id:product._id,name:product.name,category:product.category,packSize:product.packSize||"",image:product.image||"",price:product.price,priceKind:product.priceKind,cataloguePublished:product.cataloguePublished===true,quantity}];
    });
  };

  const updateQuantity=(productId,quantity)=>{if(Number.isInteger(quantity)&&quantity>=1&&quantity<=9999)setCartItems(items=>items.map(i=>i._id===productId?{...i,quantity}:i))};

  const removeFromCart = (productId) => {
    setCartItems((prevItems) => prevItems.filter((item) => item._id !== productId));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  return (
    <CartContext.Provider value={{ cartItems, addToCart, updateQuantity, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}