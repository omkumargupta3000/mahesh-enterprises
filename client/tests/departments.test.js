import test from "node:test";
import assert from "node:assert/strict";
import {departments,departmentOf,isPublicProduct,departmentBySlug} from "../../shared/departments.js";
test("seven stable departments, three launched departments",()=>{
 assert.deepEqual(departments.map(d=>d.slug),["personal-care","toys","electronics","stationery","decorations","fashion-accessories","others"]);
 for(const d of departments)assert.equal(departmentBySlug(d.slug),d);
 for(const category of ["Hair Care","Skin Care","Detergent","Dishwash","Personal Care","Shaving","Baby Care"]){
  assert.equal(departmentOf({category}),"personal-care");
  assert.equal(isPublicProduct({category}),true);
 }
 for(const [category,slug] of [["Toys","toys"],["Electrical","electronics"],["Stationery","stationery"],["Party & Gifts","decorations"],["Accessories","fashion-accessories"],["Household","others"]]){
  assert.equal(departmentOf({category}),slug);
  assert.equal(isPublicProduct({category}),["toys","electronics"].includes(slug));
 }
 assert.equal(isPublicProduct({category:"unknown"}),false);
});
