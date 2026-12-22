export const API_BASE=(import.meta.env.VITE_API_URL ?? "http://localhost:5001").replace(/\/$/,"");
export async function adminApi(path,body){
  const token=localStorage.getItem("adminToken");
  const response=await fetch(API_BASE+"/api/operations"+path,{
    method:body===undefined?"GET":"POST",
    headers:{Authorization:"Bearer "+token,...(body===undefined?{}:{"Content-Type":"application/json"})},
    ...(body===undefined?{}:{body:JSON.stringify(body)})
  });
  const data=await response.json();
  if(!response.ok){const error=new Error(data.message||"Request failed");error.status=response.status;throw error}
  return data;
}

export function productImage(path){
  if(path?.startsWith("/uploads/")||path?.startsWith("/reference-previews/"))return API_BASE+path;
  return path||"/images/product-placeholder.svg";
}
export async function request(path,{method="GET",body,admin=false,raw=false}={}){
  const headers=admin?{Authorization:"Bearer "+localStorage.getItem("adminToken")}:{};
  if(body!==undefined)headers["Content-Type"]=raw?body.type:"application/json";
  const response=await fetch(API_BASE+"/api"+path,{method,headers,...(body===undefined?{}:{body:raw?body:JSON.stringify(body)})});
  const data=await response.json().catch(()=>({message:"Invalid server response"}));
  if(!response.ok){const e=new Error(data.message||"Request failed");e.status=response.status;throw e;}
  return data;
}
