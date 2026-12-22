import test from "node:test";
import assert from "node:assert/strict";
import {toReference,importReferences} from "../catalogue/reference.js";
test("MRP reference records are separated, validated, deduplicated and never overwrite existing listings",async()=>{
 const row={name:"Test lotion",category:"Skin Care",packSize:"100 ml",mrp:80,sourceLabel:"Reference"};
 const item=toReference(row);
 assert.equal(item.price,80);assert.equal(item.availability,true);
 assert.throws(()=>toReference({...row,mrp:undefined}));
 const fake={bulkWrite:async cmds=>{assert.equal(cmds.length,1);assert(cmds[0].updateOne.update.$setOnInsert);assert(!cmds[0].updateOne.update.$set);return {upsertedCount:1};}};
 assert.equal((await importReferences(fake,[row,row])).inserted,1);
});
