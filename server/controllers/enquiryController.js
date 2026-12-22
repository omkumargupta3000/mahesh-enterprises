import Enquiry from "../models/Enquiry.js";

export function enquiryControllers(model) {
  return {
    createEnquiry:async(req,res)=>{
      try{
        const {name,phone,message,productName,items}=req.body;
        if(typeof name!=="string"||!name.trim()||name.length>120 || typeof phone!=="string"||!phone.trim()||phone.length>30 ||
          (message!=null&&(typeof message!=="string"||message.length>3000)) ||
          (productName!=null&&(typeof productName!=="string"||productName.length>160)) ||
          (items!=null&&(!Array.isArray(items)||items.length>50||items.some(i=>typeof i.productId!=="string"||i.productId.length>80||typeof i.name!=="string"||i.name.length>160||!Number.isInteger(i.quantity)||i.quantity<1||i.quantity>9999))))
          return res.status(400).json({message:"Invalid enquiry details"});
        const e=await model.create({name:name.trim(),phone:phone.trim(),message,productName,items:items?.map(({productId,name,quantity})=>({productId,name,quantity})),status:"Pending"});
        res.status(201).json({id:e._id,message:"Enquiry received"});
      }catch{res.status(400).json({message:"Failed to submit enquiry"});}
    },
    getEnquiries:async(_req,res)=>{
      try{res.json(await model.find().sort({createdAt:-1}));}
      catch{res.status(500).json({message:"Failed to fetch enquiries"});}
    },
    updateStatus:async(req,res)=>{
      try{
        const {status}=req.body;
        if(!["Pending","Contacted","Closed"].includes(status))return res.status(400).json({message:"Invalid status"});
        const e=await model.findByIdAndUpdate(req.params.id,{status},{new:true,runValidators:true});
        if(!e)return res.status(404).json({message:"Enquiry not found"});
        res.json(e);
      }catch{res.status(400).json({message:"Could not update enquiry"});}
    }
  };
}
export const {createEnquiry,getEnquiries,updateStatus}=enquiryControllers(Enquiry);
