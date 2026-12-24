import {publicDemo} from "./demo.js";
export const shopPhone=publicDemo?"Not available in demo":(import.meta.env.VITE_SHOP_PHONE||"+91 70021 20568");
export const shopAddress=import.meta.env.VITE_SHOP_ADDRESS||"Station Road, Silapathar, Assam";
export const shopEmail=publicDemo?"Not available in demo":(import.meta.env.VITE_SHOP_EMAIL||"om4gupta@gmail.com");
export const shopHours=import.meta.env.VITE_SHOP_HOURS||"Monday, Tuesday, Thursday–Sunday: 8 AM–8 PM. Wednesday: Closed.";
export const whatsappUrl=(message="")=>publicDemo?"/contact":"https://wa.me/"+shopPhone.replace(/\D/g,"")+(message?"?text="+encodeURIComponent(message):"");

// Optional owner-authorized shop images; never invent a storefront photograph.
export const shopHeroImage=publicDemo?"":(import.meta.env.VITE_SHOP_HERO_IMAGE||"");
export const shopGalleryImages=(publicDemo?"":import.meta.env.VITE_SHOP_GALLERY_IMAGES||"").split(",").map(path=>path.trim()).filter(Boolean);
export const shopMapUrl=publicDemo?"/contact":"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent("Mahesh Enterprises, "+shopAddress);
