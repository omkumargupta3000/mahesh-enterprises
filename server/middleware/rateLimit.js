// Bounded process-local admission control. Use a shared gateway limiter in multi-instance deployments.
export function rateLimit({windowMs, max}) {
  const clients = new Map();
  return (req,res,next)=>{
    const now=Date.now(), key=req.ip||req.socket.remoteAddress||"unknown";
    if(clients.size>=10000){
      for(const [id,entry] of clients)if(entry.until<=now)clients.delete(id);
      if(clients.size>=10000&&!clients.has(key))return res.status(503).json({message:"Please try again later"});
    }
    let entry=clients.get(key);
    if(!entry||entry.until<=now){entry={count:0,until:now+windowMs};clients.set(key,entry);}
    if(++entry.count>max){
      res.set("Retry-After",String(Math.ceil((entry.until-now)/1000)));
      return res.status(429).json({message:"Too many requests. Please try again later."});
    }
    next();
  };
}
