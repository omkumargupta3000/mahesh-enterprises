import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import bcrypt from "bcryptjs";
import {once} from "node:events";
import {authRoutes} from "../routes/authRoutes.js";

test("production admin login sets safe cookie, requires protected mutation header and logs out",async()=>{
 process.env.JWT_SECRET="test-only-secret-with-at-least-thirty-two-characters";
 process.env.NODE_ENV="production";
 const password=await bcrypt.hash("FictionalPassword",4);
 let queries=0;
 const app=express();app.use(express.json());
 app.use("/api/admin",authRoutes({findOne:async({username})=>{queries++;return username==="test"?{_id:"test-admin",password}:null}}));
 const server=app.listen(0,"127.0.0.1");await once(server,"listening");
 const base="http://127.0.0.1:"+server.address().port+"/api/admin";
 const login=body=>fetch(base+"/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
 try{
  assert.equal((await login({username:{$ne:""},password:"x"})).status,400);assert.equal(queries,0);
  assert.equal((await login({username:"test",password:"wrong"})).status,401);
  const response=await login({username:"test",password:"FictionalPassword"});assert.equal(response.status,200);
  assert.deepEqual(await response.json(),{authenticated:true});
  const value=response.headers.get("set-cookie");assert.match(value,/HttpOnly/i);assert.match(value,/Secure/i);assert.match(value,/SameSite=Strict/i);
  const cookie=value.split(";")[0];
  assert.equal((await fetch(base+"/session",{headers:{Cookie:cookie}})).status,200);
  assert.equal((await fetch(base+"/session",{headers:{Authorization:"Bearer "+cookie.split("=")[1]}})).status,401);
  assert.equal((await fetch(base+"/logout",{method:"POST",headers:{Cookie:cookie}})).status,403);
  const logout=await fetch(base+"/logout",{method:"POST",headers:{Cookie:cookie,"X-Mahesh-Admin":"1"}});
  assert.equal(logout.status,200);assert.match(logout.headers.get("set-cookie"),/mahesh_admin=;/);
  for(let i=0;i<17;i++)await login({username:"test",password:"wrong"});
  assert.equal((await login({username:"test",password:"wrong"})).status,429);
 }finally{await new Promise(resolve=>server.close(resolve));}
});
