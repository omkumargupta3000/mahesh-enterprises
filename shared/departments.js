// Shared public department policy. Disabled departments retain all stored
// catalogue records for owner review, but never expose them to customers.
export const departments=[
 {slug:"personal-care",name:"Personal Care",enabled:true,description:"Hair, skin, bath & household essentials",types:["Hair care","Skin care","Bath & hygiene","Household cleaning"],theme:"aqua"},
 {slug:"toys",name:"Toys",enabled:false,description:"Play, learning & fun",types:["Games","Learning toys","Play sets"],theme:"playful"},
 {slug:"electronics",name:"Electronics",enabled:false,description:"Everyday electrical essentials",types:["Lighting","Batteries","Electrical accessories"],theme:"technical"},
 {slug:"stationery",name:"Stationery",enabled:false,description:"School, office & everyday writing",types:["Writing","Paper","Office supplies"],theme:"paper"},
 {slug:"decorations",name:"Decorations",enabled:false,description:"Celebrate and decorate",types:["Party décor","Home décor","Festive supplies"],theme:"warm"},
 {slug:"fashion-accessories",name:"Fashion Accessories",enabled:false,description:"Style and everyday accessories",types:["Sunglasses","Hair accessories","Fashion essentials"],theme:"style"},
 {slug:"others",name:"Others",enabled:false,description:"More wholesale essentials",types:["Household","General supplies"],theme:"neutral"}
];
export const personalCategories=["Hair Care","Skin Care","Bath & Hygiene","Detergent","Dishwash","Oral Care","Fragrance & Deodorant","Cosmetics","Talc & Grooming","Feminine Hygiene","Baby Care","Personal Care","Shaving"];
export function departmentOf(product){
 const category=String(product?.category||"").trim().toLowerCase();
 if(personalCategories.some(x=>x.toLowerCase()===category))return "personal-care";
 if(["toys","toy","games"].includes(category))return "toys";
 if(["electronics","electrical"].includes(category))return "electronics";
 if(category==="stationery")return "stationery";
 if(["decorations","decoration","party & gifts","seasonal"].includes(category))return "decorations";
 if(["fashion accessories","accessories","sunglasses"].includes(category))return "fashion-accessories";
 return "others";
}
export const departmentBySlug=slug=>departments.find(d=>d.slug===slug);
export const isPublicProduct=product=>departmentBySlug(departmentOf(product))?.enabled===true;
