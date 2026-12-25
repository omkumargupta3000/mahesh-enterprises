import {departments,departmentBySlug} from "../../shared/departments.js";

const notLive=[
 ["toys",/\b(?:toys?|toy cars?|games?|dolls?|puzzles?|play sets?)\b|खिलौने|खिलौना|गुड़िया|khilone|khilona/iu],
 ["electronics",/\b(?:electronics?|electricals?|batter(?:y|ies)|torches?|flashlights?|chargers?|bulbs?|led lights?)\b|बैटरी|टॉर्च|बल्ब|चार्जर/iu],
 ["stationery",/\b(?:stationery|pens?|pencils?|notebooks?|exercise books?|erasers?|markers?|staplers?|paper|files?)\b|स्टेशनरी|कलम|पेन|पेंसिल|कॉपी|किताब|स्टेपलर/iu],
 ["decorations",/\b(?:decorations?|decor|décor|balloons?|party supplies|party items|birthday decor|festive supplies)\b|सजावट|गुब्बारे|sajawat/iu],
 ["fashion-accessories",/\b(?:fashion accessories|sunglasses|jewell?ery|hair clips?|hair accessories|bracelets?|earrings?)\b|चश्मा|गहने|क्लिप/iu],
 ["others",/\b(?:grocer(?:y|ies)|food|beverages?|snacks?|tea(?![ -]+tree)|coffee(?![ -]+(?:scrub|face|body))|horlicks|general supplies|others department)\b|खाने का सामान|किराना|चाय|कॉफी|खाद्य/iu]
];
const labels={
 toys:["toys","खिलौनों","toys"],electronics:["electronics","इलेक्ट्रॉनिक्स","electronics"],stationery:["stationery","स्टेशनरी","stationery"],
 decorations:["decorations","सजावट के सामान","decorations"],"fashion-accessories":["fashion accessories","फैशन एक्सेसरीज़","fashion accessories"],others:["other products","अन्य उत्पादों","other products"]
};
const generalPrompt=/^(?:what (?:products|departments|categories) (?:do you (?:sell|have)|are there|are available)|which (?:departments|categories)(?: are available)?|what do you sell|show (?:me )?(?:all )?(?:departments|categories)|what can i buy|catalogue|departments|categories|kaunse products hai|kya kya milta hai|कौन से उत्पाद हैं|क्या क्या मिलता है)$/iu;
const routePrompt=/^(?:what (?:is|s|are) (?:available|stocked|in stock)(?: here| in this department)?|what do you have here|what can i buy here|show (?:me )?(?:the |all )?(?:available )?products(?: here| in this department)?|anything available(?: here)?|is anything available(?: here)?|what can i find here|what is here|here|products|available|availability|stock|yahan kya (?:milta hai|available hai)|kya available hai|यहाँ क्या मिलता है|यहां क्या मिलता है|यहाँ क्या उपलब्ध है)$/iu;
const personalPrompt=/(?:\bpersonal care\b|\bskin and hair care\b|\btoiletries\b|पर्सनल केयर|व्यक्तिगत देखभाल)/iu;
const cleaningPrompt=/(?:\b(?:home cleaning|household cleaning|cleaning supplies|house cleaning)\b|घर की सफाई|घरेलू सफाई|ghar ki safai)/iu;
// A disabled department gets an honest answer before product retrieval or AI.
// Broad shopping prompts guide to the enabled catalogue instead of guessing SKUs.
export function departmentGuide(language,message,currentDepartment=""){
 const q=message.trim().toLowerCase().replace(/[?!.,।]+$/u,"").trim();
 const explicitlyExcluded=notLive.find(([slug,pattern])=>departmentBySlug(slug)?.enabled===false&&pattern.test(q))?.[0];
 const active=departmentBySlug(currentDepartment);
 const routeGuide=routePrompt.test(q);
 const explicitPersonal=cleaningPrompt.test(q)||personalPrompt.test(q);
 const excluded=explicitlyExcluded||(!explicitPersonal&&routeGuide&&active?.enabled===false?active.slug:null);
 if(excluded){
  const slug=excluded,[en,hi,hinglish]=labels[slug];
  const copy={en:`The ${en} catalogue is not stocked here yet. Our online catalogue currently includes Personal Care, Toys and Electronics. Would you like help finding something from those sections?`,hi:`अभी ${hi} की ऑनलाइन कैटलॉग सूची उपलब्ध नहीं है। फिलहाल पर्सनल केयर, खिलौने और इलेक्ट्रॉनिक्स देख सकते हैं। इनमें कुछ ढूँढने में मैं आपकी मदद करूँ?`,hinglish:`Abhi online catalogue mein ${hinglish} stocked nahi hain. Filhaal personal care, toys aur electronics mein madad kar sakta hoon. Kya aap inmein kuch dhoondhna chahenge?`};
  return {mode:"catalogue",kind:"department-unavailable",department:slug,message:copy[language],products:[],context:""};
 }
 const explicitOpen= /^(?:(?:do you (?:sell|have)|show (?:me )?) )?(?:toys?|khilone|khilona|खिलौने|खिलौना)$/iu.test(q)?"toys":/^(?:(?:do you (?:sell|have)|show (?:me )?) )?(?:electronics?|electricals?|इलेक्ट्रॉनिक्स)$/iu.test(q)?"electronics":null;
 const selected=explicitOpen||(!explicitPersonal&&routeGuide&&active?.enabled?active.slug:null);
 if(selected==="toys"||selected==="electronics"){
  const toys=selected==="toys";
  const copy={
   en:toys?"Let's find something fun! Browse RC cars, toy vehicles, fidgets, puzzles and games. Tell me the toy or budget you have in mind.":"Of course! You can browse torches and calculators. Tell me the model or type you need. Shop price and stock are confirmed on enquiry.",
   hi:toys?"रिमोट कार, खिलौने, पज़ल और गेम देख सकते हैं। आपको कौन-सा खिलौना चाहिए?":"टॉर्च और कैलकुलेटर देख सकते हैं। मॉडल बताइए; कीमत और उपलब्धता दुकान से पक्की होगी।",
   hinglish:toys?"RC cars, toy vehicles, puzzles aur games browse kar sakte hain. Kaunsa toy ya budget chahiye?":"Torches aur calculators browse kar sakte hain. Model batayein; price aur stock enquiry par confirm hoga."
  };
  return {mode:"catalogue",kind:"department-guide",department:selected,message:copy[language],products:[],context:""};
 }
 const kind=cleaningPrompt.test(q)?"cleaning":personalPrompt.test(q)?"personal":generalPrompt.test(q)||(routeGuide&&active?.enabled)?"general":null;
 if(!kind)return null;
 const enabled=departments.filter(d=>d.enabled);
 if(!enabled.length)return {mode:"catalogue",kind:"department-unavailable",message:language==="hi"?"अभी कोई ऑनलाइन विभाग उपलब्ध नहीं है।":language==="hinglish"?"Filhaal online catalogue available nahi hai.":"No online catalogue department is available yet.",products:[],context:""};
 if(kind==="general"&&!active&&!explicitPersonal){
  const copy={en:"You can browse Personal Care, Toys and Electronics. Tell me what you need, a product name or your budget.",hi:"पर्सनल केयर, खिलौने और इलेक्ट्रॉनिक्स देख सकते हैं। उत्पाद या बजट बताइए।",hinglish:"Personal Care, Toys aur Electronics browse kar sakte hain. Product ya budget batayein."};
  return {mode:"catalogue",kind:"department-guide",message:copy[language],products:[],context:""};
 }
 const copy=kind==="cleaning"?{
  en:"Of course! We have household cleaning catalogue references such as detergent, dishwash and fabric conditioner. Which product or brand do you need, and what pack size or budget?",
  hi:"ज़रूर! घरेलू सफाई में डिटर्जेंट, बर्तन धोने और फैब्रिक कंडीशनर के कैटलॉग उत्पाद देख सकते हैं। कौन-सा उत्पाद या ब्रांड, पैक साइज़ और बजट चाहिए?",
  hinglish:"Zaroor! Household cleaning mein detergent, dishwash aur fabric conditioner ke catalogue products hain. Kaunsa product ya brand chahiye? Pack size aur budget bata sakte hain."
 }:{
  en:"Happy to help! Our Personal Care catalogue includes hair care, skincare, bath and hygiene plus everyday household cleaning. Are you looking for shampoo, soap, toothpaste, detergent or something else? Tell me your preferred brand, size or budget.",
  hi:"ज़रूर! पर्सनल केयर में हेयर केयर, स्किन केयर, साबुन, स्वच्छता और घरेलू सफाई के कैटलॉग उत्पाद हैं। आपको शैम्पू, साबुन, टूथपेस्ट, डिटर्जेंट या कुछ और चाहिए? ब्रांड, साइज़ या बजट बताइए।",
  hinglish:"Zaroor! Personal Care mein hair care, skin care, bath and hygiene aur household cleaning ka catalogue hai. Shampoo, soap, toothpaste, detergent ya kuch aur chahiye? Brand, size aur budget bata sakte hain."
 };
 return {mode:"catalogue",kind:"department-guide",department:"personal-care",message:copy[language],products:[],context:""};
}
