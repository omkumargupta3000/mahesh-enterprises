import test from "node:test";
import assert from "node:assert/strict";
import {existsSync,readFileSync} from "node:fs";
import {mergeShikharRows,shikharPacks,shikharCatalogue} from "../catalogue/shikhar.js";
import {publicProduct} from "../catalogue/public.js";
import demo from "../catalogue/demoPacks.json" with {type:"json"};

test("supplier snapshot preserves all verified pack identities and excludes questionable images",()=>{
 assert.equal(shikharPacks.length,164);
 assert.equal(new Set(shikharPacks.map(x=>x.id)).size,164);
 assert.equal(shikharPacks.filter(x=>x.image).length,137);
 assert.equal(shikharPacks.filter(x=>typeof x.retailMarginPercent==="number").length,156);
 for(const p of shikharPacks){
  assert(p.sourceName&&p.sourcePack&&p.price>0);
  assert.equal(p.priceKind,"MRP");assert.equal(p.enquiryOnly,true);
  assert(!/food|drink|beverage/i.test(p.category));
  if(p.image){const file=new URL("../../client/public"+p.image,import.meta.url);assert(existsSync(file));assert.equal(readFileSync(file).subarray(0,2).toString("hex"),"ffd8");assert(!/photo|image|chip\s+\d/i.test(p.sourcePack));}
 }
 const rows=mergeShikharRows(demo.map((p,i)=>({...p,_id:"base-"+i})));
 assert.equal(rows.length,338);assert.equal(rows.filter(p=>p.sourceName).length,164);
 assert.equal(new Set(rows.map(p=>p._id)).size,338);
 assert.equal(rows.filter(p=>p.name==="Comfort Fabric Conditioner Pink"&&p.packSize==="220 ml").length,1);
 const example=rows.find(p=>p.sourceName==="Sunsilk Hair Shampoo Stunning Black Shine 180ml");
 assert(example._id.startsWith("base-"));assert.equal(example.price,191);assert.equal(example.sourceMRP,173);
 const newPack=rows.find(p=>p.sourceName==="Surf Excel Detergent Powder Easy Wash 3kg");
 assert.equal(publicProduct(newPack).stockStatus,"enquire");
 assert.equal(publicProduct(newPack).sourceMRP,400);assert.equal(publicProduct(newPack).qty,undefined);
 const small=rows.find(p=>p.sourceName==="Surf Excel Detergent Powder Easy Wash 1kg");
 assert.equal(publicProduct(small).retailMarginPercent,9.6);
 const held=rows.find(p=>p.sourceName==="Clear Hair Oil 150ml");
 assert.equal(publicProduct(held).retailMarginPercent,undefined);
 assert.equal(publicProduct(held).sourceMRP,164);
 assert.equal(publicProduct({...small,retailMarginPercent:Infinity}).retailMarginPercent,undefined);
 assert.equal(publicProduct({...small,sourceName:undefined}).retailMarginPercent,undefined);
 assert.equal(publicProduct({...small,supplierRate:136.9}).supplierRate,undefined);
});

test("real catalogue snapshot is read only until explicitly adopted by administrator",async()=>{
 const stored=new Map();let writes=0;
 const base={find:async()=>[...stored.values()],findById:async id=>stored.get(id),findByIdAndUpdate:async(id,data)=>{const row={...stored.get(id),...data};stored.set(id,row);return row;}};
 const references={findOneAndUpdate:async(filter,update)=>{writes++;stored.set("ref-"+filter._id,{...update.$set,_id:"ref-"+filter._id,priceKind:"MRP",enquiryOnly:true});}};
 const catalogue=shikharCatalogue(base,references);
 const rows=await catalogue.find();assert.equal(rows.length,164);assert.equal(writes,0);
 const item=rows.find(p=>p.sourceName==="Surf Excel Detergent Powder Easy Wash 3kg");
 await catalogue.findById(item._id);assert.equal(writes,0);
 const edited=await catalogue.findByIdAndUpdate(item._id,{availability:false,image:""},{new:true});
 assert.equal(writes,1);assert.equal(edited._id,item._id);assert.equal(edited.availability,false);
 assert.equal((await catalogue.find()).length,164);
 const merged=mergeShikharRows([{_id:"actual-owner-entry",name:"Comfort Fabric Conditioner Pink",packSize:"220 ml",price:40,priceKind:"Listed",availability:false,image:"/uploads/owner.jpg"}]);
 const actual=merged.find(p=>p._id==="actual-owner-entry");assert.equal(actual.price,40);assert.equal(actual.availability,false);assert.equal(actual.image,"/uploads/owner.jpg");assert.equal(actual.sourceMRP,62);
});
