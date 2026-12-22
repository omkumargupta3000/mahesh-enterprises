import jwt from "jsonwebtoken";

export const protect=(req,res,next)=>{
  const cookie=(req.headers.cookie||"").split(";").map(s=>s.trim()).find(s=>s.startsWith("mahesh_admin="));
  // Bearer credentials are permitted for isolated local demos/tests, never production.
  const bearer=process.env.NODE_ENV!=="production"&&req.headers.authorization?.startsWith("Bearer ")?req.headers.authorization.slice(7):null;
  const token=cookie?cookie.slice("mahesh_admin=".length):bearer;
  if(!token)return res.status(401).json({message:"Sign in to continue"});
  try {
    const decoded=jwt.verify(token,process.env.JWT_SECRET,{algorithms:["HS256"]});
    if(typeof decoded.id!=="string"||!decoded.id)throw new Error("Invalid admin identity");
    // A custom header plus strict same-site cookie prevents ordinary cross-site form submissions.
    if(cookie&&!["GET","HEAD","OPTIONS"].includes(req.method)&&req.get("X-Mahesh-Admin")!=="1")
      return res.status(403).json({message:"Invalid admin request"});
    req.adminId=decoded.id;
    res.set("Cache-Control","no-store");
    next();
  }catch{return res.status(401).json({message:"Invalid or expired session"});}
};
