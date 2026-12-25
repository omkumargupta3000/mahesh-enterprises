// Do not turn an HTML error page or broken API response into an apparently
// valid empty catalogue. Keep status codes for sign-in and retry handling.
export async function readApiResponse(response){
 let data;
 try{data=await response.json();}
 catch{
  const error=new Error(response.ok?"Invalid server response. Please try again.":"Request failed. Please try again.");
  error.status=response.status;
  throw error;
 }
 if(!response.ok){
  const error=new Error(typeof data?.message==="string"?data.message:"Request failed. Please try again.");
  error.status=response.status;
  throw error;
 }
 if(data===null||typeof data!=="object"){
  const error=new Error("Invalid server response. Please try again.");
  error.status=response.status;
  throw error;
 }
 return data;
}
