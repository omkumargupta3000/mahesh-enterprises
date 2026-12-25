import test from "node:test";
import assert from "node:assert/strict";
import {parseCart} from "../src/lib/cartStorage.js";

const pack={_id:"pack-a",name:"Sample shampoo",category:"Hair Care",packSize:"180 ml",price:189,priceKind:"MRP",quantity:2};
test("cart storage tolerates invalid JSON, validates each record and merges duplicate exact packs",()=>{
 for(const value of ["not json","null","{}","1"])assert.deepEqual(parseCart(value),[]);
 const result=parseCart(JSON.stringify([pack,{...pack,quantity:3},{_id:"missing-name",quantity:1},{...pack,_id:"invalid-qty",quantity:10000},{...pack,_id:"archived-toy",category:"Toys",name:"Archived toy",quantity:1}]));
 assert.deepEqual(result.map(x=>[x._id,x.quantity]),[["pack-a",5],["archived-toy",1]]);
 assert.equal(result[0].price,189);
 assert.equal(result[0].packSize,"180 ml");
});
test("cart preserves a valid unpriced reference and does not trust negative or nonnumeric prices",()=>{
 const result=parseCart(JSON.stringify([{...pack,price:null},{...pack,_id:"b",price:-1},{...pack,_id:"c",price:"5"}]));
 assert.deepEqual(result.map(x=>x.price),[null,null,null]);
});
