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

import {groupCatalogue,selectedVariant,canEnquire,statusLabel,quantityValid,variantLabel,cartProductName} from "../src/lib/variants.js";
test("same product sizes share one photo but retain distinct ids and prices",()=>{
 const products=[
  {_id:"small",name:"Comfort Fabric Conditioner Pink",category:"Detergent",packSize:"220 ml",price:62,stockStatus:"available",image:"/reference-previews/220.jpg",referencePhoto:true},
  {_id:"large",name:"Comfort Fabric Conditioner Pink",category:"Detergent",packSize:"660 ml",price:150,stockStatus:"sold-out",availability:false,image:"/uploads/verified.jpg"},
  {_id:"blue",name:"Comfort Fabric Conditioner Blue",category:"Detergent",packSize:"220 ml",price:62}
 ];
 const groups=groupCatalogue(products);assert.equal(groups.length,2);
 const group=groups[0];assert.deepEqual(group.variants.map(p=>p._id),["small","large"]);
 assert.equal(group.image,"/uploads/verified.jpg");assert.equal(group.referencePhoto,false);
 assert.equal(selectedVariant(group,"large").price,150);
 assert.equal(statusLabel(selectedVariant(group,"large")),"Sold out");assert.equal(canEnquire(selectedVariant(group,"large")),false);
 assert.equal(canEnquire(selectedVariant(group,"small")),true);
 const matched=groupCatalogue(products,filterCatalogue(products,{search:"comfort 660"}));
 assert.equal(matched.length,1);assert.equal(matched[0].preferredId,"large");assert.equal(matched[0].variants.length,2);
 assert.equal(quantityValid("12"),true);assert.equal(quantityValid("0"),false);assert.equal(quantityValid("3.5"),false);
});
test("explicit title aliases group equivalent packs without merging formulas or unrelated sizes",()=>{
 const p=(id,name,packSize)=>({_id:id,name,category:"Hair Care",packSize,price:100});
 const groups=groupCatalogue([p("1","Dove Daily Shine Shampoo","75 ml"),p("2","Dove Daily Shine Therapy Shampoo","180 ml"),p("3","Dove Daily Shine Therapy Conditioner","180 ml"),p("4","Dove Daily Shine Shampoo","")]);
 assert.equal(groups.length,3);assert.equal(groups[0].variants.length,2);
});

test("stock setup accepts verified quantities without wholesale price",()=>{
 const csv=STOCK_HEADER.join(",")+"\n"+"test,Sample,220 ml,62,SKU-1,,12,3";
 assert.equal(parseStockSetup(csv)[0].unitPrice,"");
 assert.equal(parseStockSetup(csv)[0].quantity,"12");
});

test("Clinic Plus different formulas have separate size-only cards",()=>{
 const products=[
 {_id:"c80",name:"Clinic Plus Shampoo Strong & Long",category:"Hair Care",packSize:"80 ml",price:49,image:"/reference-previews/front.jpg"},
 {_id:"c175-long",name:"Clinic Plus Shampoo Strong & Long",category:"Hair Care",packSize:"175 ml",price:153},
 {_id:"c175",name:"Clinic Plus Shampoo",category:"Hair Care",packSize:"175 ml",price:153},
 {_id:"c650",name:"Clinic Plus Strong & Thick Shampoo",category:"Hair Care",packSize:"650 ml",price:815},
 {_id:"oil",name:"Clinic Plus Nourishing Hair Oil Non Sticky",category:"Hair Care",packSize:"200 ml",price:124}
 ];
 const groups=groupCatalogue(products);
 assert.equal(groups.length,4);
 const long=groups.find(g=>g.title==="Clinic Plus Shampoo Strong & Long");
 assert.deepEqual(long.variants.map(variantLabel),["80 ml","175 ml"]);
 const thick=groups.find(g=>g.title==="Clinic Plus Strong & Thick Shampoo");
 assert.equal(thick.variants.length,1);
 assert.equal(selectedVariant(thick,"c650").price,815);
 assert.equal(cartProductName(thick),"Clinic Plus Strong & Thick Shampoo");
 const matched=groupCatalogue(products,filterCatalogue(products,{search:"clinic thick 650"}));
 assert.equal(matched.length,1);assert.equal(matched[0].preferredId,"c650");assert.equal(matched[0].variants.length,1);
});

test("Dove Daily Shine, Hair Fall Rescue and conditioner get separate cards; only equivalent sizes combine",()=>{
 const p=(id,name,packSize,price)=>({_id:id,name,category:"Hair Care",packSize,price});
 const packs=[p("fall75","Dove Hair Fall Rescue Shampoo","75 ml",60),p("fall180","Dove Hair Fall Rescue Shampoo","180 ml",189),p("daily75","Dove Daily Shine Shampoo","75 ml",60),p("daily180","Dove Daily Shine Therapy Shampoo","180 ml",189),p("cond","Dove Daily Shine Therapy Conditioner","180 ml",285)];
 const groups=groupCatalogue(packs);assert.equal(groups.length,3);
 const fall=groups.find(g=>g.title==="Dove Hair Fall Rescue Shampoo"),daily=groups.find(g=>g.title==="Dove Daily Shine Shampoo");
 assert.deepEqual(fall.variants.map(v=>v._id),["fall75","fall180"]);assert.deepEqual(daily.variants.map(v=>v._id),["daily75","daily180"]);
 assert.equal(selectedVariant(fall,"fall180").price,189);
 assert.equal(cartProductName(daily),"Dove Daily Shine Shampoo");
 const search=groupCatalogue(packs,filterCatalogue(packs,{search:"dove daily 180 shampoo"}));
 assert.equal(search.length,1);assert.equal(search[0].preferredId,"daily180");assert.equal(search[0].variants.length,2);
 assert.deepEqual(new Set(groups.flatMap(g=>g.variants.map(v=>v._id))),new Set(packs.map(p=>p._id)));
});

test("case-only product names share one identity and preserve both sizes",()=>{
 const items=[{_id:"a",name:"Vaseline HB Gluta Hya Serum",category:"Skin Care",packSize:"70 ml",price:99},{_id:"b",name:"Vaseline Hb Gluta Hya Serum",category:"Skin Care",packSize:"200 ml",price:415}];
 const groups=groupCatalogue(items);assert.equal(groups.length,1);
 assert.equal(groups[0].variants.length,2);
});

test("a visually verified cleaner catalogue photo is preferred only within one product identity",()=>{
 const rows=[
  {_id:"old",name:"Clinic Plus Strong & Thick Shampoo",category:"Hair Care",packSize:"175 ml",image:"/images/catalogue/old.jpg"},
  {_id:"clean",name:"Clinic Plus Strong & Thick Shampoo",category:"Hair Care",packSize:"650 ml",image:"/images/catalogue/7380160bad13ac906bb68273.jpg"}
 ];
 assert.equal(groupCatalogue(rows)[0].image,rows[1].image);
 assert.equal(groupCatalogue([...rows,{_id:"verified",name:"Clinic Plus Strong & Thick Shampoo",category:"Hair Care",packSize:"80 ml",image:"/uploads/owner-photo.jpg"}])[0].image,"/uploads/owner-photo.jpg");
 const unrelated=groupCatalogue([...rows,{_id:"unrelated",name:"Clinic Plus Shampoo",category:"Hair Care",packSize:"80 ml",image:"/uploads/unrelated.jpg"}]);
 assert.equal(unrelated.length,2);assert.equal(unrelated[0].image,rows[1].image);
});

test("different fragrance, shade and SPF remain separate cards",()=>{
 const p=(id,name,packSize,category="Skin Care")=>({_id:id,name,packSize,category,price:100});
 const products=[p("pink1","Comfort Fabric Conditioner Pink","220 ml","Detergent"),p("pink2","Comfort Fabric Conditioner Pink","860 ml","Detergent"),p("blue","Comfort Fabric Conditioner Blue","220 ml","Detergent"),p("spf50","Lakme Sun Expert SPF 50 Sunscreen","18 g"),p("spf30","Lakme Sun Expert SPF 30 Sunscreen","18 g"),p("bronze","Lakme CC Bronze","9 g"),p("beige","Lakme CC Beige","9 g")];
 const groups=groupCatalogue(products);assert.equal(groups.length,6);assert.equal(groups[0].variants.length,2);
 assert.equal(groups.flatMap(g=>g.variants).length,products.length);
});

test("supplier source labels, size search and subcategory navigation work together",()=>{
 const rows=[
 {_id:"a",name:"Pond's White Beauty Facewash",sourceName:"Pond's Facewash White Beauty Spot Less Fairness 100g",packSize:"100 g",subcategory:"Women",category:"Face Wash",price:230},
 {_id:"b",name:"Dove Men Facewash",packSize:"100 ml",subcategory:"Men",category:"Face Wash",price:345},
 {_id:"c",name:"Rin Detergent Bar",packSize:"250 g",category:"Detergent",price:25}
 ];
 assert.equal(brandOf(rows[2]),"Rin");
 assert.deepEqual(filterCatalogue(rows,{category:"Face Wash",subcategory:"Women",search:"spot less 100g"}),[rows[0]]);
 assert.deepEqual(filterCatalogue(rows,{category:"Face Wash",subcategory:"Men",search:"dove 100 ml"}),[rows[1]]);
 assert.deepEqual(filterCatalogue(rows,{category:"Detergent",subcategory:"Bars"}),[rows[2]]);
});
