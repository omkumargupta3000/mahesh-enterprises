import test from "node:test";
import assert from "node:assert/strict";
import {readApiResponse} from "../src/lib/http.js";
test("JSON success payloads retain their array and object shape",async()=>{
 assert.deepEqual(await readApiResponse(Response.json([])),[]);
 assert.deepEqual(await readApiResponse(Response.json({authenticated:true})),{authenticated:true});
});
test("malformed success and error responses fail clearly without faking an empty catalogue",async()=>{
 await assert.rejects(()=>readApiResponse(new Response("<html>proxy page</html>")),{message:"Invalid server response. Please try again.",status:200});
 await assert.rejects(()=>readApiResponse(Response.json(null)),{status:200});
 await assert.rejects(()=>readApiResponse(Response.json({message:"Sign in"},{status:401})),{message:"Sign in",status:401});
 await assert.rejects(()=>readApiResponse(new Response("Bad gateway",{status:502})),{status:502});
});
