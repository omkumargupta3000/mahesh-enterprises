import mongoose from "mongoose";
// Separate collection protects old storefront deployments from interpreting reference MRP as selling price.
const schema=new mongoose.Schema({
 key:{type:String,required:true,unique:true},
 name:{type:String,required:true},category:{type:String,required:true},
 packSize:{type:String,default:""},price:{type:Number,default:null,min:0},
 priceKind:{type:String,enum:["Listed","MRP","Supplier","Enquiry"]},
 catalogueSource:String,cataloguePublished:Boolean,brand:String,subcategory:String,sourceMRP:Number,supplierDiscountPercent:Number,retailMarginPercent:{type:Number,min:0,max:100},
 image:{type:String,default:""},previewImage:{type:String,default:""},previewSource:{type:String,default:""},description:{type:String,default:""},
 availability:{type:Boolean,default:true}, // available for ENQUIRIES, not physical stock
 sourceUrl:{type:String,default:""},sourceLabel:String,observedAt:String
},{timestamps:true});
export default mongoose.model("ReferenceProduct",schema);
