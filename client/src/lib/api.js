import {publicDemo} from "./demo.js";
import {readApiResponse} from "./http.js";
export const API_BASE=(import.meta.env.VITE_API_URL??"http://localhost:5001").replace(/\/$/,"");
const demo=import.meta.env.VITE_DEMO_MODE==="1";
export function clearAdminSession(){
  try{localStorage.removeItem("adminToken");}catch{} // obsolete tokens
  try{sessionStorage.removeItem("demoAdminToken");}catch{}
}
export function saveDemoSession(data){
  clearAdminSession();
  if(demo&&!publicDemo&&data.token){try{sessionStorage.setItem("demoAdminToken",data.token);}catch{throw new Error("Enable browser session storage to use the local operations demo.");}}
}
export function adminApi(path,body){
  return request("/operations"+path,{method:body===undefined?"GET":"POST",body,admin:true});
}
export function productImage(path){
  if(path?.startsWith("/uploads/")||path?.startsWith("/reference-previews/")||path?.startsWith("/catalogue-review-images/"))return API_BASE+path;
  return path||"/images/product-placeholder.svg";
}
export async function request(path,{method="GET",body,admin=false,raw=false}={}){
  const headers=admin?{"X-Mahesh-Admin":"1"}:{};
  if(admin&&demo&&!publicDemo){try{const token=sessionStorage.getItem("demoAdminToken");if(token)headers.Authorization="Bearer "+token;}catch{}}
  if(body!==undefined)headers["Content-Type"]=raw?body.type:"application/json";
  const response=await fetch(API_BASE+"/api"+path,{method,headers,credentials:publicDemo?"same-origin":demo?"omit":"include",...(body===undefined?{}:{body:raw?body:JSON.stringify(body)})});
  return readApiResponse(response);
}
