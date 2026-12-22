import mongoose from "mongoose";
// Separate collection protects old storefront deployments from interpreting reference MRP as selling price.
const schema=new mongoose.Schema({
 key:{type:String,required:true,unique:true},
 name:{type:String,required:true},category:{type:String,required:true},
 packSize:{type:String,required:true},price:{type:Number,required:true,min:0},
 image:{type:String,default:""},previewImage:{type:String,default:""},previewSource:{type:String,default:""},description:{type:String,default:""},
 availability:{type:Boolean,default:true}, // available for ENQUIRIES, not physical stock
 sourceUrl:{type:String,default:""},sourceLabel:String,observedAt:String
},{timestamps:true});
export default mongoose.model("ReferenceProduct",schema);
