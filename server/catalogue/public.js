import {isPublicProduct,departmentOf} from "../../shared/departments.js";
// For newly launched departments, do not expose older observations or sample
// fixtures by merely enabling the department. Explicit owner publication wins.
export const canPublishProduct=p=>isPublicProduct(p)&&
 (departmentOf(p)==="personal-care"||p.cataloguePublished===true);
// Only expose availability labels and verified public reference margins; stock
// quantities, supplier purchase rates, and SKUs stay private.
export function publicProduct(p,stock){
 const status=p.availability===false?"unavailable":stock==="sold-out"?"sold-out":stock==="available"?"available":"enquire";
 return {
  _id:String(p._id),name:p.name,category:p.category,department:departmentOf(p),cataloguePublished:p.cataloguePublished===true,packSize:p.packSize||"",price:p.price,
  priceKind:p.priceKind||"Listed",description:p.description||"",image:p.image||"",
  brand:p.brand,subcategory:p.subcategory,sourceName:p.sourceName,sourcePack:p.sourcePack,sourceMRP:p.sourceMRP,sourceLabel:p.sourceLabel,supplierDiscountPercent:p.priceKind==="Supplier"?p.supplierDiscountPercent:undefined,reviewPending:!!p.reviewPending,enquiryOnly:!!p.enquiryOnly||p.priceKind==="MRP",referencePhoto:!!p.referencePhoto,
  retailMarginPercent:departmentOf(p)==="personal-care"&&p.sourceName&&typeof p.retailMarginPercent==="number"&&Number.isFinite(p.retailMarginPercent)&&p.retailMarginPercent>=0&&p.retailMarginPercent<=100?p.retailMarginPercent:undefined,
  stockStatus:status,availability:status!=="sold-out"&&status!=="unavailable"
 };
}
export function publicCatalogue(catalogue,inventory){
 const statuses=()=>inventory?.catalogueAvailability()||new Map();
 return {
  async find(){const products=await catalogue.find(),stock=statuses();return products.filter(canPublishProduct).map(p=>publicProduct(p,stock.get(String(p._id))));},
  async findById(id){const p=await catalogue.findById(id);return p&&canPublishProduct(p)?publicProduct(p,statuses().get(String(p._id))):null;}
 };
}
