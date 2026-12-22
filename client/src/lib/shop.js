export const shopPhone=import.meta.env.VITE_SHOP_PHONE||"+91 70021 20568";
export const whatsappUrl=(message="")=>"https://wa.me/"+shopPhone.replace(/\D/g,"")+(message?"?text="+encodeURIComponent(message):"");
