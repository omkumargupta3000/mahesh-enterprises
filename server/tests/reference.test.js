import test from "node:test";
import assert from "node:assert/strict";
import {toReference,importReferences,combinedCatalogue} from "../catalogue/reference.js";
test("MRP reference records are separated, validated, deduplicated and never overwrite existing listings",async()=>{
 const row={name:"Test lotion",category:"Skin Care",packSize:"100 ml",mrp:80,sourceLabel:"Reference"};
 const item=toReference(row);
 assert.equal(item.price,80);assert.equal(item.availability,true);
 assert.throws(()=>toReference({...row,mrp:undefined}));
 const fake={bulkWrite:async cmds=>{assert.equal(cmds.length,1);assert(cmds[0].updateOne.update.$setOnInsert);assert(!cmds[0].updateOne.update.$set);return {upsertedCount:1};}};
 assert.equal((await importReferences(fake,[row,row])).inserted,1);
});

test("reference photos are local-only, never expose metadata, and do not replace actual listing photos",async()=>{
 const row={_id:"test",name:"Test",image:"",previewImage:"/reference-previews/test.jpg",previewSource:"https://example.com"};
 const products={find:async()=>[]};
 const references={find:()=>({lean:async()=>[row]})};
 const pub=(await combinedCatalogue(products,references,false).find())[0];
 const local=(await combinedCatalogue(products,references,true).find())[0];
 assert.equal(pub.image,"");assert.equal(pub.referencePhoto,undefined);
 assert.equal(pub.previewImage,undefined);assert.equal(pub.previewSource,undefined);
 assert.equal(local.image,row.previewImage);assert.equal(local.referencePhoto,true);
 row.image="/uploads/verified.jpg";
 assert.equal((await combinedCatalogue(products,references,true).find())[0].image,row.image);
 assert.equal((await combinedCatalogue(products,references,true).find())[0].referencePhoto,undefined);
});
