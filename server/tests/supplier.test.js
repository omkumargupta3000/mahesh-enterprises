import test from "node:test";
import assert from "node:assert/strict";
import {parseCatalogueCsv,previewRows,importDrafts} from "../supplier/catalogue.js";
test("supplier import validates quoted fields, ignores unapproved supplier rates, deduplicates and never replaces an existing record",async()=>{
 const rows=parseCatalogueCsv('name,category,pack,mrp,source,rate\n"Example, one",Cosmetics,220ml,62,HUL Shikhar,40');
 const result=previewRows(rows);assert.equal(result.valid[0].mrp,62);assert(!("rate" in result.valid[0]));
 assert.equal(previewRows([...rows,...rows]).errors.length,1);
 assert.equal(previewRows([{name:"x",category:"y",pack:"",mrp:1}]).errors.length,1);
 let input; const model={bulkWrite:async a=>{input=a;return {upsertedCount:1}}};
 let r=await importDrafts(model,rows);assert.equal(r.imported,1);assert.equal(input[0].updateOne.update.$setOnInsert.status,"Draft");assert(!("$set" in input[0].updateOne.update));
});
