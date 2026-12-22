import test from "node:test";
import assert from "node:assert/strict";
import {filterCatalogue,brandOf} from "../src/lib/catalogue.js";
import {parseStockSetup,STOCK_HEADER} from "../src/lib/stockSetup.js";
test("brand aliases and multi-word pack search do not mix variants",()=>{
 const products=[{name:"Dove Hair Fall Shampoo",packSize:"180 ml",price:189,category:"Hair Care"},{name:"Dove Hair Fall Shampoo",packSize:"75 ml",price:60,category:"Hair Care"},{name:"Baby Dove Wash",packSize:"180 ml",price:200,category:"Baby Care"}];
 assert.equal(brandOf({name:"Ponds Super Light Gel"}),"Pond's");
 assert.equal(brandOf({name:"Fair & Lovely Cream"}),"Glow & Lovely");
 assert.equal(brandOf(products[2]),"Baby Dove");
 assert.deepEqual(filterCatalogue(products,{search:"dove 180 shampoo",brand:"Dove"}),[products[0]]);
 assert.deepEqual(filterCatalogue(products,{category:"Hair Care",sort:"price-low"}),[products[1],products[0]]);
});
test("stock spreadsheet parser skips blank rows and rejects incomplete ones",()=>{
 const head=STOCK_HEADER.join(",")+"\n";
 assert.deepEqual(parseStockSetup(head+'a,"Dove, shampoo",180 ml,189,SKU-1,150,0,4\nb,Other,75 ml,60,,,,'),[{catalogId:"a",sku:"SKU-1",unitPrice:"150",quantity:"0",reorderLevel:"4"}]);
 assert.throws(()=>parseStockSetup(head+"a,Dove,180 ml,189,SKU-1,150,,4"),/Complete/);
 assert.throws(()=>parseStockSetup(head+"a,Dove,180 ml,189,,,,"),/Fill/);
});
