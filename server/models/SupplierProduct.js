import mongoose from "mongoose";
// Private staging collection. Retailer trade rates and margins are intentionally not collected.
const schema=new mongoose.Schema({
 key:{type:String,required:true,unique:true},
 source:{type:String,required:true,enum:["HUL Shikhar","Distributor catalogue","Shop inventory"]},
 name:{type:String,required:true},
 category:{type:String,required:true},
 pack:{type:String,required:true},
 mrp:{type:Number,default:null},
 sourceSku:{type:String,default:""},
 status:{type:String,enum:["Draft","Reviewed"],default:"Draft"},
 observedAt:{type:String,required:true}
},{timestamps:true});
export default mongoose.model("SupplierProduct",schema);
