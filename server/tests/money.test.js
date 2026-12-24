import test from "node:test";
import assert from "node:assert/strict";
import {validRupeeAmount} from "../money.js";
import {validatedProduct} from "../controllers/productController.js";
import {validateSupplierRow} from "../supplier/catalogue.js";
import {toReference} from "../catalogue/reference.js";
import {paise} from "../operations/service.js";
test("new catalogue, supplier and transaction prices accept only INR to two decimal places",()=>{
  const product={name:"Test",category:"Test"};
  assert.equal(validatedProduct({...product,price:"123.45"}).price,123.45);
  assert.equal(validateSupplierRow({...product,pack:"100 ml",mrp:"99.99"}).mrp,99.99);
  assert.equal(toReference({...product,packSize:"100 ml",mrp:"99.99"}).price,99.99);
  assert.equal(paise("0.10")+paise("0.20"),30);
  for(const bad of ["12.345","1e2",true,"",-1]){
    assert.equal(validRupeeAmount(bad),false);
    assert.throws(()=>validatedProduct({...product,price:bad}));
    if(bad!=="")assert.throws(()=>validateSupplierRow({...product,pack:"100 ml",mrp:bad}));
    assert.throws(()=>toReference({...product,packSize:"100 ml",mrp:bad}));
    assert.throws(()=>paise(bad));
  }
});
