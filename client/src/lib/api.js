import {publicDemo} from "./demo.js";
export const API_BASE=(import.meta.env.VITE_API_URL??"http://localhost:5001").replace(/\/$/,"");
const demo=import.meta.env.VITE_DEMO_MODE==="1";
export function clearAdminSession(){
  localStorage.removeItem("adminToken"); // remove obsolete tokens from earlier releases
  sessionStorage.removeItem("demoAdminToken");
}
export function saveDemoSession(data){
  clearAdminSession();
  if(demo&&!publicDemo&&data.token)sessionStorage.setItem("demoAdminToken",data.token);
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
  if(admin&&demo&&!publicDemo&&sessionStorage.getItem("demoAdminToken"))headers.Authorization="Bearer "+sessionStorage.getItem("demoAdminToken");
  if(body!==undefined)headers["Content-Type"]=raw?body.type:"application/json";
  const response=await fetch(API_BASE+"/api"+path,{method,headers,credentials:publicDemo?"same-origin":demo?"omit":"include",...(body===undefined?{}:{body:raw?body:JSON.stringify(body)})});
  const data=await response.json().catch(()=>({message:"Invalid server response"}));
  if(!response.ok){const e=new Error(data.message||"Request failed");e.status=response.status;throw e;}
  return data;
}
