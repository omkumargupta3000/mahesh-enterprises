import mongoose from "mongoose";

// Shop-owned catalogue records persisted in MongoDB.

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  category: {
    type: String,
    required: true,
  },
  packSize: {type:String,default:""},
  priceKind: {type:String,enum:["Listed","MRP","Enquiry","Supplier"],default:"Listed"},
  price: {
    type: Number,
    required: function(){return this.priceKind!=="Enquiry";},
    default:null,
  },
  cataloguePublished:{type:Boolean},
  image: {
    type: String,
  },
  availability: {
    type: Boolean,
    default: true,
  },
});

const Product = mongoose.model("Product", productSchema);

export default Product;
