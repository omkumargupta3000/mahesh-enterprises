export function enquiryControllers(model,catalogue) {
  return {
    createEnquiry:async(req,res)=>{
      try{
        const {name,phone,message,items}=req.body||{};
        const normalizedPhone=typeof phone==="string"?phone.replace(/[\s()+-]/g,""):"";
        if(typeof name!=="string"||!name.trim()||name.length>120 ||
          typeof phone!=="string"||phone.length>30||!/^\d{7,15}$/.test(normalizedPhone)||
          (message!=null&&(typeof message!=="string"||message.length>3000)) ||
          !Array.isArray(items)||!items.length||items.length>50||
          items.some(i=>!i||typeof i.productId!=="string"||!i.productId.trim()||i.productId.length>80||!Number.isInteger(i.quantity)||i.quantity<1||i.quantity>9999)||
          new Set(items.map(i=>i.productId)).size!==items.length)
          return res.status(400).json({message:"Invalid enquiry details. Check contact number and selected quantities."});
        if(!catalogue)return res.status(503).json({message:"Catalogue temporarily unavailable"});
        const checked=await Promise.all(items.map(async({productId,quantity})=>{
          const p=await catalogue.findById(productId);
          if(!p||p.availability===false)return null;
          return {productId:String(p._id),name:p.name+(p.packSize?" · "+p.packSize:""),quantity};
        }));
        if(checked.some(i=>!i))return res.status(400).json({message:"One or more products are unavailable. Refresh your catalogue."});
        const productName=checked.length===1?checked[0].name:"Multiple products";
        const e=await model.create({name:name.trim(),phone:normalizedPhone,message,productName,items:checked,status:"Pending"});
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
