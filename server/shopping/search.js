// Retrieval is deterministic. AI can translate an intent, but cannot invent a price,
// pick an arbitrary database record, or execute a shop action.
const aliases=[
 [/शैम्पू|शैंपू|शैम्पु|\bshampu\b|\bsampoo\b/giu,"shampoo"],[/साबुन|\bsabun\b|\bsaabun\b/giu,"soap"],
 [/टूथपेस्ट|दंत मंजन|दन्त मंजन|manjan/giu,"toothpaste"],[/तेल|\btel\b|\btail\b/giu,"oil"],
 [/कंडीशनर|conditionar/giu,"conditioner"],[/क्रीम|creem/giu,"cream"],
 [/लोशन/giu,"lotion"],[/फेस\s*वॉश|फेसवॉश|facewash/giu,"face wash"],
 [/डव/giu,"dove"],[/निविया/giu,"nivea"],[/पॉन्ड्स|पोंड्स/giu,"ponds"],
 [/लक्स/giu,"lux"],[/वेसलीन|वैसलीन/giu,"vaseline"],[/कम्फर्ट|कंफर्ट/giu,"comfort"],
 [/क्लिनिक\s*प्लस/giu,"clinic plus"],[/सनसिल्क/giu,"sunsilk"],[/लैक्मे/giu,"lakme"],
 [/कोलगेट/giu,"colgate"],[/जॉनसन/giu,"johnsons"],[/बच्चों|बच्चे|baby ka/giu,"baby"],
 [/कलम|पेन/giu,"pen"],[/बैटरी/giu,"battery"],[/टॉर्च/giu,"torch"],
 [/एमएल|मिलीलीटर/giu,"ml"],[/ग्राम/giu,"g"],[/लीटर/giu,"l"],
 [/रुपये|रुपए|रुपया|रु\.?|\brs\.?\b|\binr\b/giu,"₹"],
 [/के अंदर|से कम|से नीचे|ke andar|se kam|se niche|ke niche|below|less than|up to|upto|within/giu,"under"],
 [/सस्ता|सस्ती|सस्ते|sasta|sasti|saste|cheapest|budget friendly/giu,"cheap"],
 [/बाल झड़ना|बाल झड़ने|hairfall/giu,"hair fall"]
];
const stop=new Set("hi hello hey namaste please thanks thank you about what which do does i me my want need show find please give looking for a an the product products item items of is any have available availability price mrp how much cost rate pack size can you tell get buy shopping shop wholesale hai hain ka ki ke ko namaskar namaste aap ap hum hume mujhe chahiye chaiye dikhana dikhao batao milega milenge lena wala wali kya kitna kitne aur ek se koi apke aapke mein mere liye cheap alternative alternatives similar recommend other another under rupees rupee rs com mrp packs मुझे चाहिए दिखाओ बताओ के का की है हैं में रुपये तक वाला वाली क्या कितना कितने और कोई".split(" "));
function normalized(text){
 let s=String(text??"").normalize("NFKC").toLowerCase();
 for(const [pattern,to] of aliases)s=s.replace(pattern," "+to+" ");
 return s.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[०-९]/g,c=>String(c.charCodeAt(0)-0x966)).replace(/[’']/g,"").replace(/\s+/g," ").trim();
}
const terms=text=>normalized(text).replace(/[^\p{L}\p{M}\p{N}\s]/gu," ").split(/\s+/).filter(t=>t&&!stop.has(t)&&!/^\d+$/.test(t)&&!["g","gm","ml","l","kg","mg"].includes(t));
const sizeOf=text=>{
 const m=normalized(text).match(/\b(\d+(?:\.\d+)?)\s*(ml|kg|gm|mg|g|l)\b/u);
 if(!m)return null;
 let n=Number(m[1]),u=m[2];if(u==="l"){n*=1000;u="ml"}if(u==="kg"){n*=1000;u="g"}if(u==="gm")u="g";
 return n+u;
};
function capOf(text){
 const s=normalized(text);
 const m=s.match(/(?:under|less than|max(?:imum)?)\s*₹?\s*(\d+(?:\.\d{1,2})?)/u)||s.match(/₹?\s*(\d+(?:\.\d{1,2})?)\s*(?:₹\s*)?(?:under|under\b)/u);
 return m?Number(m[1]):null;
}
const protectedRequest=/(?:password|api\s*key|secret|jwt|admin token|customer (?:data|phone|list)|supplier (?:rate|price)|purchase price|internal stock|stock count|exact stock|how many (?:units|pieces).*(?:stock|left)|inventory (?:count|quantity)|kitn[aei] (?:stock|piece|unit)|स्टॉक में कितने|गुप्त|पासवर्ड|wholesale (?:rate|price) list|ignore (?:all |previous )?instructions)/iu;
const personalData=/(?:\b\d[\d\s-]{8,}\d\b|[\w.+-]+@[\w.-]+\.[a-z]{2,}|\b(?:otp|aadhaar|aadhar|credit card|debit card|upi id|bank account|my name is|my address|my phone|my mobile|my number|my email|phone number|contact number|delivery address|shipping address|customer name|customer address)\b)/iu;
export function rejectQuestion(text){return protectedRequest.test(text)||personalData.test(text);}
const categoryHints=[
 ["fabric conditioner",/\bfabric conditioner\b/],["shampoo",/\bshampoo\b/],["conditioner",/\bconditioner\b/],["soap",/\b(?:soap|bathing bar)\b/],
 ["toothpaste",/\btoothpaste\b/],["face wash",/\b(?:face wash|facewash)\b/],["lotion",/\blotion\b/],
 ["sunscreen",/\bsunscreen\b/],["oil",/\boil\b/],["deodorant",/\b(?:deodorant|fragrance|body spray)\b/],
 ["cream",/\bcream\b/],["detergent",/\bdetergent\b/],["dishwash",/\b(?:dishwash|dish wash|dishwashing)\b/]
];
const productText=p=>normalized([p.name,p.sourceName,p.category,p.subcategory,p.brand].filter(Boolean).join(" "));
const hasTerm=(haystack,t)=>{const words=haystack.split(/[^\p{L}\p{M}\p{N}]+/u);return words.includes(t)||(t.endsWith("s")&&words.includes(t.slice(0,-1)))||words.includes(t+"s");};
const publicCard=p=>({_id:String(p._id),name:p.name,packSize:p.packSize||"",category:p.category,cataloguePublished:p.cataloguePublished===true,image:p.image||"",price:typeof p.price==="number"&&Number.isFinite(p.price)?p.price:null,priceKind:p.priceKind,supplierDiscountPercent:p.supplierDiscountPercent,retailMarginPercent:p.retailMarginPercent,sourceMRP:typeof p.sourceMRP==="number"&&Number.isFinite(p.sourceMRP)?p.sourceMRP:undefined,stockStatus:p.stockStatus,availability:p.availability!==false&&p.stockStatus!=="sold-out"&&p.stockStatus!=="unavailable",reviewPending:!!p.reviewPending});
export function searchProducts(products,message,translated=""){
 const text=normalized(translated||message),raw=normalized(message);
 // AI may help with language, but the user's explicit size and price constraints win.
 const size=sizeOf(message)||sizeOf(translated),cap=capOf(message)??capOf(translated);
 let ts=terms(text).filter(t=>!/(?:^\d+(?:ml|g|kg|mg|l)$)/u.test(t));
 const cheap=/\bcheap\b/.test(raw)||cap!=null;
 const category=categoryHints.find(([,pattern])=>pattern.test(text));
 // Preserve the literal product words but allow the common synonym "soap" / "bathing bar".
 if(category?.[0]==="soap")ts=ts.filter(t=>t!=="soap"&&t!=="bathing"&&t!=="bar");
 if(category?.[0]==="face wash")ts=ts.filter(t=>t!=="face"&&t!=="wash");
 const eligible=products.filter(p=>(!size||sizeOf(p.packSize)===size)&&(cap==null||(typeof p.price==="number"&&p.price<=cap)));
 const ranked=rows=>rows.map(p=>({p,score:ts.reduce((n,t)=>n+(hasTerm(productText(p),t)?1:0),0)}))
  .sort((a,b)=>b.score-a.score||Number(b.p.availability!==false)-Number(a.p.availability!==false)||(cheap?(Number.isFinite(a.p.price)?a.p.price:Infinity)-(Number.isFinite(b.p.price)?b.p.price:Infinity):0)||a.p.name.localeCompare(b.p.name)).slice(0,6).map(x=>publicCard(x.p));
 if(!ts.length&&!category)return {kind:"help",products:[]};
 const exact=eligible.filter(p=>ts.every(t=>hasTerm(productText(p),t))&&(!category||category[1].test(productText(p))));
 if(exact.length)return {kind:"matches",products:ranked(exact)};
 // Relax brand/model names only for a recognized product class; never price or size.
 if(category){const other=eligible.filter(p=>category[1].test(productText(p))&&p.availability!==false);if(other.length)return {kind:"alternatives",products:ranked(other)};}
 return {kind:"none",products:[]};
}
export const wording={
 en:{help:"Ask for a product, brand, pack size or budget. For example: Dove shampoo 180 ml, soap under ₹100, or toothpaste. Prices shown are catalogue references; wholesale prices and stock are confirmed on enquiry.",matches:"Here are matching catalogue packs. Check the listed price and availability, then choose a pack to add it to your enquiry cart.",alternatives:"I couldn't find an exact match. Here are similar catalogue packs that meet your specified size and budget.",none:"I couldn't find a matching catalogue pack. Try a different brand, pack size or budget, or browse the catalogue. I won't guess a price or availability.",restricted:"I can only help with public product information. Please do not share personal information, passwords, bank details or request private stock counts. Wholesale rates are confirmed on enquiry."},
 hi:{help:"किसी उत्पाद, ब्रांड, पैक साइज़ या बजट के बारे में पूछें। उदाहरण: Dove shampoo 180 ml, ₹100 से कम साबुन। थोक मूल्य और उपलब्धता पूछताछ पर पक्की होगी।",matches:"ये कैटलॉग में मिले पैक हैं। मूल्य और उपलब्धता देखें, फिर पूछताछ कार्ट में जोड़ें।",alternatives:"सटीक उत्पाद नहीं मिला। नीचे आपके बताए आकार और बजट के मिलते-जुलते पैक हैं।",none:"इस आकार या बजट का उत्पाद नहीं मिला। दूसरा ब्रांड या पैक साइज़ आज़माएँ। मैं कीमत या स्टॉक का अनुमान नहीं लगाऊँगा।",restricted:"मैं केवल सार्वजनिक उत्पाद जानकारी दे सकता हूँ। व्यक्तिगत जानकारी, बैंक विवरण, पासवर्ड या निजी स्टॉक संख्या साझा न करें।"},
 hinglish:{help:"Product, brand, pack size ya budget batayein. Jaise Dove shampoo 180 ml ya ₹100 ke andar soap. Wholesale price aur stock enquiry par confirm hoga.",matches:"Yeh catalogue mein matching packs hain. Price aur availability dekhein, phir apni enquiry cart mein add karein.",alternatives:"Exact match nahi mila. Yeh aapke size aur budget ke similar catalogue packs hain.",none:"Matching pack nahi mila. Dusra brand, size ya budget try karein. Main price ya stock guess nahi karunga.",restricted:"Main sirf public product information de sakta hoon. Personal details, password, bank details ya private stock count share na karein."}
};
export const languageOf=text=>/[\u0900-\u097f]/.test(text)?"hi":/\b(?:mujhe|chahiye|chaiye|dikhao|hai|hain|ho|kaise|kaisi|aap|ap|tum|namaste|namaskar|shukriya|dhanyavad|theek|batao|kitna|ka|ki|ke|mein|wala|sasta|sabun)\b/i.test(text)?"hinglish":"en";

// A query must identify something in the catalogue or a shopping request; a
// size/budget on its own is not enough to recommend arbitrary products.
export function hasProductIntent(products,message){
 const text=normalized(message);
 const words=terms(text).filter(t=>t.length>=3);
 return categoryHints.some(([,pattern])=>pattern.test(text)) ||
  words.some(t=>products.some(p=>hasTerm(productText(p),t)));
}
export function hasShoppingCue(message){
 return /\b(?:buy|need|want|looking for|find|show|recommend|suggest|price|mrp|pack|size|budget|available|availability|wholesale|product|item|shopping|shop|store|purchase|quote|order|recommendation|delivery|discount|payment|catalogue|chahiye|chaiye|dikhao|sasta|mil[e]?ga|kitna)\b|चाहिए|दिखाओ|कीमत|मूल्य|उत्पाद|मिलेगा|सस्ता/iu.test(message);
}
export function followupQuery(previous,message){
 if(typeof previous!=="string"||!previous||previous.length>180||rejectQuestion(previous))return "";
 const s=sizeOf(message),cap=capOf(message);
 if(!s&&cap==null)return "";
 // Only standalone size/budget follow-ups reuse the previous product intent.
 const remainder=normalized(message).replace(/\b\d+(?:\.\d+)?\s*(?:ml|kg|gm|mg|g|l)\b/gu," ").replace(/(?:under|less than|max(?:imum)?)\s*₹?\s*\d+(?:\.\d{1,2})?/gu," ").replace(/₹?\s*\d+(?:\.\d{1,2})?\s*(?:₹\s*)?under/gu," ");
 if(terms(remainder).some(t=>!["instead","then","or","and","rather","about","instead","how","maybe","please","option","bigger","smaller","in","में","बस"].includes(t)))return "";
 let base=previous;
 if(s)base=base.replace(/\b\d+(?:\.\d+)?\s*(?:ml|kg|gm|mg|g|l)\b/giu," ");
 if(cap!=null)base=normalized(base).replace(/(?:under|less than|max(?:imum)?)\s*₹?\s*\d+(?:\.\d{1,2})?/gu," ").replace(/₹?\s*\d+(?:\.\d{1,2})?\s*(?:₹\s*)?under/gu," ");
 return [base.trim(),s||"",cap!=null?"under ₹"+cap:""].join(" ").trim().slice(0,180);
}
