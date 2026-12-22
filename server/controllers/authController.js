import Admin from "../models/Admin.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const adminCookieOptions=()=>({httpOnly:true,sameSite:"strict",secure:process.env.NODE_ENV==="production",path:"/api"});
export function loginWith(model=Admin){
  return async(req,res)=>{
    try{
      const {username,password}=req.body||{};
      if(typeof username!=="string"||!username.trim()||username.length>100||
         typeof password!=="string"||!password||Buffer.byteLength(password,"utf8")>72)
        return res.status(400).json({message:"Invalid credentials"});
      const admin=await model.findOne({username:username.trim()});
      if(!admin||!await bcrypt.compare(password,admin.password))
        return res.status(401).json({message:"Invalid credentials"});
      const token=jwt.sign({id:String(admin._id)},process.env.JWT_SECRET,{algorithm:"HS256",expiresIn:"8h"});
      res.set("Cache-Control","no-store");
      res.cookie("mahesh_admin",token,{...adminCookieOptions(),maxAge:8*60*60*1000});
      res.json({authenticated:true});
    }catch{res.status(500).json({message:"Login failed"});}
  };
}
export const loginAdmin=loginWith();
export function logoutAdmin(_req,res){
  res.clearCookie("mahesh_admin",adminCookieOptions());
  res.json({authenticated:false});
}
