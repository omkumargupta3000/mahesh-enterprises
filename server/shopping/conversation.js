// Small, predictable dialogue rules run before product retrieval, even if the
// catalogue or optional AI provider is unavailable. Store facts are public only.
const replies={
 en:{
 greeting:"Hello! Welcome to Mahesh Enterprises 👋 How can I help you today?",
 wellbeing:"I'm doing well, thank you for asking! 😊 How are you? I'm here if you'd like help finding anything in our shop.",
 thanks:"You're very welcome! Let me know if there's anything else I can help with.",
 goodbye:"Take care! Come back anytime you need help with your shopping.",
 identity:"I'm Mahesh Enterprises' shopping assistant. I can help you browse products, compare pack sizes, check listed prices and prepare a wholesale enquiry. I can chat in English, Hindi or Hinglish.",
 location:"Our shop is on Station Road, Silapathar, Assam. You can find the map and public shop details on the Contact page.",
 hours:"We're open from 8 AM to 8 PM on Monday, Tuesday and Thursday–Sunday. Wednesday is our weekly closing day.",
 contact:"The Contact page has our public shop information. In the demo, enquiries are for practice only.",
 delivery:"We can help prepare an enquiry, but I can't promise delivery or quote delivery charges. Tell the shop your requirements through the enquiry or Contact page and confirm arrangements before ordering.",
 discount:"I'd be happy to help you compare listed prices. Actual wholesale discounts depend on the quote and quantity, so I can't promise a discount. Which product and how many packs do you need?",
 compare:"Which products or packs are you comparing? I can show their catalogue prices and pack sizes to help you decide.",
 wholesale:"We're a wholesale shop. You can choose packs and quantities in the enquiry cart, then request a quote. Wholesale rates and actual availability are confirmed separately; the displayed prices are catalogue references.",
 cart:"Choose a product and pack size, select your quantity and add it to your enquiry cart. Review your items in the cart before requesting a quote. I won't send anything without your action.",
 payment:"This website prepares wholesale enquiries, not online payments. Please confirm the quote and payment arrangements with the shop.",
 clarify:"Happy to help! What are you looking for? Tell me a product, brand or category and, if you like, your preferred size or budget.",
 other:"I'm here to help with Mahesh Enterprises and shopping questions. What product or shop information can I help you with?",
 good:"Glad to hear that! Is there anything you're looking for today?"
 },
 hi:{
 greeting:"नमस्ते! महेश एंटरप्राइजेज़ में आपका स्वागत है 👋 बताइए, मैं आपकी क्या मदद करूँ?",
 wellbeing:"मैं ठीक हूँ, पूछने के लिए धन्यवाद! 😊 आप कैसे हैं? दुकान के किसी भी उत्पाद के बारे में पूछ सकते हैं।",
 thanks:"आपका स्वागत है! और किसी चीज़ की मदद चाहिए तो बताइए।",
 goodbye:"फिर मिलेंगे! खरीदारी में मदद चाहिए हो तो कभी भी पूछिए।",
 identity:"मैं महेश एंटरप्राइजेज़ का शॉपिंग असिस्टेंट हूँ। उत्पाद, पैक साइज़, कैटलॉग मूल्य और थोक पूछताछ में मदद कर सकता हूँ।",
 location:"हमारी दुकान स्टेशन रोड, सिलापथार, असम में है। Contact पेज पर नक्शा और दुकान की जानकारी है।",
 hours:"दुकान सोमवार, मंगलवार और गुरुवार से रविवार सुबह 8 से रात 8 बजे तक खुली है। बुधवार को बंद रहती है।",
 contact:"Contact पेज पर दुकान की सार्वजनिक जानकारी है। डेमो में पूछताछ केवल अभ्यास के लिए है।",
 delivery:"डिलीवरी और शुल्क दुकान से पक्के करें। मैं इसकी गारंटी नहीं दे सकता। पूछताछ या Contact पेज से जानकारी लें।",
 discount:"मैं कैटलॉग मूल्य की तुलना कर सकता हूँ। थोक छूट मात्रा और कोटेशन पर निर्भर है। कौन-सा उत्पाद और कितने पैक चाहिए?",
 compare:"कौन-से उत्पाद या पैक की तुलना करनी है? मैं उनके मूल्य और आकार दिखा सकता हूँ।",
 wholesale:"यह थोक दुकान है। उत्पाद और मात्रा पूछताछ कार्ट में चुनें। थोक मूल्य और वास्तविक उपलब्धता अलग से पक्की होगी।",
 cart:"उत्पाद, पैक साइज़ और मात्रा चुनकर पूछताछ कार्ट में जोड़ें। भेजने से पहले कार्ट की जाँच करें।",
 payment:"यह वेबसाइट थोक पूछताछ के लिए है, ऑनलाइन भुगतान के लिए नहीं। भुगतान और कोटेशन दुकान से पक्के करें।",
 clarify:"ज़रूर! आपको कौन-सा उत्पाद, ब्रांड या श्रेणी चाहिए? चाहें तो पैक साइज़ और बजट भी बताइए।",
 other:"मैं महेश एंटरप्राइजेज़ और खरीदारी से संबंधित मदद कर सकता हूँ। क्या जानना चाहेंगे?",
 good:"यह सुनकर अच्छा लगा! आज कुछ खरीदना है?"
 },
 hinglish:{
 greeting:"Namaste! Mahesh Enterprises mein aapka swagat hai 👋 Aaj main aapki kya madad karun?",
 wellbeing:"Main theek hoon, poochhne ke liye shukriya! 😊 Aap kaise ho? Shop mein kuch dhoondhna ho toh bataiye.",
 thanks:"Aapka swagat hai! Aur kuch chahiye toh batayein.",
 goodbye:"Phir milenge! Shopping mein help chahiye toh kabhi bhi pooch lena.",
 identity:"Main Mahesh Enterprises ka shopping assistant hoon. Products, pack sizes, listed prices aur wholesale enquiry mein help karta hoon.",
 location:"Hamari shop Station Road, Silapathar, Assam mein hai. Contact page par map aur shop details mil jayengi.",
 hours:"Shop Monday, Tuesday aur Thursday se Sunday, subah 8 se raat 8 baje tak khuli hai. Wednesday ko band rehti hai.",
 contact:"Contact page par shop ki public details hain. Demo mein enquiry sirf practice ke liye hai.",
 delivery:"Delivery aur charges shop se confirm kar lene chahiye. Main delivery ka promise nahi kar sakta. Enquiry ya Contact page se details pooch sakte hain.",
 discount:"Main listed prices compare kar sakta hoon. Wholesale discount quantity aur quote par depend karta hai. Kaunsa product aur kitne packs chahiye?",
 compare:"Kaunse products ya packs compare karna chahenge? Main price aur size dikha sakta hoon.",
 wholesale:"Yeh wholesale shop hai. Packs aur quantity enquiry cart mein select karein. Wholesale rate aur actual availability enquiry par confirm hogi.",
 cart:"Product, pack size aur quantity choose karke enquiry cart mein add karein. Quote maangne se pehle cart check kar lein.",
 payment:"Website wholesale enquiry ke liye hai, online payment ke liye nahi. Quote aur payment shop se confirm karein.",
 clarify:"Zaroor! Kaunsa product, brand ya category chahiye? Size aur budget bhi bata sakte hain.",
 other:"Main Mahesh Enterprises aur shopping ke baare mein madad kar sakta hoon. Kya jaanna chahenge?",
 good:"Achha laga sunkar! Aaj kuch chahiye?"
 }
};
export const dialogue=(language,kind)=>({mode:"catalogue",kind,message:replies[language][kind],products:[]});
export function conversationKind(message){
 const s=message.toLowerCase().replace(/[!?.,।…'’]/gu," ").replace(/\s+/g," ").trim();
 const text=s.replace(/^(?:hi|hello|hey|namaste|namaskar|नमस्ते|नमस्कार|good (?:morning|afternoon|evening))\s+/u,"");
 if(/^(?:hi|hello|hey|hiya|namaste|namaskar|नमस्ते|नमस्कार|good (?:morning|afternoon|evening|night)|hii+|hello there|hey there)$/u.test(s))return "greeting";
 if(/^(?:how (?:are|r) (?:you|u)(?: doing)?(?: today)?|how s it going|how are things|what s up|whats up|kaise (?:ho|hain|hai)(?: aap)?|(?:aap|ap|tum) kais[ei] (?:ho|hain|hai)|kya haal hai|आप कैसे हैं|आप कैसे हो|तुम कैसे हो|कैसे हो|कैसे हैं|क्या हाल है)$/u.test(text))return "wellbeing";
 if(/^(?:thanks(?: a lot| so much)?|thank you(?: so much| very much)?|thx|shukriya|dhanyavad|dhanyavaad|बहुत धन्यवाद|धन्यवाद|शुक्रिया)$/u.test(text))return "thanks";
 if(/^(?:bye|goodbye|see you(?: later)?|take care|alvida|phir milenge|अलविदा|फिर मिलेंगे)$/u.test(text))return "goodbye";
 if(/^(?:i am|im|i m) (?:fine|good|great|well|okay|ok)(?: thanks| thank you)?$|^(?:main|mai) (?:theek|thik|accha|achha) (?:hoon|hu|hun)$|^मैं ठीक हूँ$/u.test(text))return "good";
 if(/^(?:who are you|what are you|are you (?:a bot|ai|human)|what (?:can|do) you (?:do|help with)|what is your name|aap kaun (?:ho|hain)|आप कौन हैं|आप क्या कर सकते हैं)$/u.test(text))return "identity";
 if(/(?:where is (?:your |the )?(?:shop|store)|where are you located|shop address|store address|shop location|address of (?:the |your )?shop|(?:shop|dukan|dukaan) kaha[n]? (?:hai|hain)|दुकान कहाँ|दुकान कहां|दुकान का पता)/u.test(text))return "location";
 if(/(?:opening hours|closing time|shop timings|store hours|when (?:do you|does the shop) (?:open|close)|are you open(?: today)?|is (?:the |your )?shop open|(?:shop|dukan|dukaan) kab (?:khulti|band|khulta)|दुकान कब|खुलने का समय)/u.test(text))return "hours";
 if(/^(?:how (?:can|do) i contact (?:you|the shop)|contact details|contact|shop contact|sampark kaise karein|संपर्क कैसे करें)$/u.test(text))return "contact";
 if(/(?:\b(?:deliver(?:y|ies)?|shipping|home delivery|delivery charges)\b|घर तक|डिलीवरी|ghar (?:pe|par))/u.test(text))return "delivery";
 if(/(?:\b(?:discount|bargain|negotiate|offer|bulk discount)\b|छूट|कम दाम|chhoot|chut|discount milega)/u.test(text))return "discount";
 if(/^(?:what is wholesale|do you sell wholesale|are you a wholesaler|how (?:does|do) wholesale(?: enquiries| orders| pricing)? work|wholesale kaise|थोक में कैसे)$/u.test(text))return "wholesale";
 if(/^(?:how (?:(?:do|can) i|to) (?:order|buy|place an order|add to (?:the )?cart|request (?:a )?quote)|how (?:does|do) (?:the )?(?:enquiry|cart) work|order kaise kare(?:in)?|ऑर्डर कैसे करें)$/u.test(text))return "cart";
 if(/^(?:how (?:(?:do|can) i|to) pay|do you accept (?:online payment|upi|cash|card)|can i pay online|payment kaise kare(?:in)?|भुगतान कैसे करें)$/u.test(text))return "payment";
 if(/^(?:help|help me|can you help(?: me)?|sure|ok|okay|yes|no|i need something|show me(?: something| products)?|recommend(?: something)?|suggest(?: something)?|something cheap|kuch (?:dikhao|batao|chahiye)|मदद|कुछ दिखाओ)$/u.test(text))return "clarify";
 return null;
}

export function salesIntent(message){
 const s=message.toLowerCase().replace(/[!?.,।]/gu," ").trim();
 if(/^(?:cheaper(?: one| options?)?|any cheaper(?: one| options?)?|show (?:me )?(?:a )?cheaper(?: one| options?)?|something cheaper|sast[aei](?: wala| wali)?|aur sast[aei]|सस्ता वाला|और सस्ता)$/u.test(s))return "cheap";
 if(/^(?:which (?:one )?is better|which should i (?:buy|choose)|which one|what do you recommend|which is best|kaunsa (?:better|achha|best) hai|कौन सा बेहतर है|कौन सा अच्छा है)$/u.test(s))return "compare";
 if(/^(?:how much(?: is it| does it cost)?|what(?: is| s) (?:the |its )?price|price|mrp|kitna(?: hai)?|kitne ka hai|इसकी कीमत क्या है|कीमत)$/u.test(s))return "price";
 if(/^(?:is it (?:available|in stock)|is that available|available|availability|stock|mile[gn]?[ae]|mil jayega|मिलेगा|उपलब्ध है)$/u.test(s))return "availability";
 return null;
}
// The response is tailored to the actual result, never a model-generated price.
export function resultWording(lang,kind,products,base,{cheap=false,compare=false,availability=false,priceQuestion=false}={}){
 if(!products.length)return base;
 const first=products[0];
 const price=typeof first.price==="number"?new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2,minimumFractionDigits:0}).format(first.price):null;
 const pack=first.packSize?" ("+first.packSize+")":"";
 const item=first.name+pack;
 if(availability){
  const status=first.stockStatus==="sold-out"?"marked sold out":first.stockStatus==="unavailable"?"marked unavailable":first.stockStatus==="available"?"marked available":"listed as check availability";
  return (lang==="en"?item+" is "+status+" in the catalogue. Actual stock will be confirmed by the shop.":lang==="hi"?item+" का कैटलॉग स्टॉक स्टेटस नीचे है। वास्तविक उपलब्धता दुकान से पक्की होगी।":item+" ka catalogue stock status neeche hai. Actual stock shop se confirm hoga.");
 }
 if(lang==="hi"){
  const detail=price?item+" का कैटलॉग मूल्य "+price+" है।":item+" का मूल्य पूछताछ पर मिलेगा।";
  return [kind==="alternatives"?base:"ज़रूर! "+detail,compare?"आकार और मूल्य की तुलना करें; कौन-सा बेहतर है, यह आपकी ज़रूरत पर निर्भर करता है।":cheap?"कम सूचीबद्ध मूल्य वाले विकल्प नीचे हैं।":"आपका बजट या पसंदीदा पैक साइज़ क्या है?"].join(" ");
 }
 if(lang==="hinglish"){
  const detail=price?item+" ka catalogue price "+price+" hai.":item+" ka price enquiry par milega.";
  return [kind==="alternatives"?base:"Zaroor! "+detail,compare?"Price aur pack size compare karein; best option aapki zaroorat par depend karta hai.":cheap?"Neeche kam listed-price wale options hain.":"Aapka budget ya preferred pack size kya hai?"].join(" ");
 }
 const detail=price?item+" has a listed "+(first.priceKind==="MRP"?"MRP":first.priceKind==="Supplier"?"supplier reference price":"price")+" of "+price+".":item+" is listed with price on enquiry.";
 const lead=kind==="alternatives"?base:(cheap?"Let's look at lower listed prices. ":compare?"Let's compare the options. ":"Sure! ")+detail;
 return lead+" "+(priceQuestion?"Final wholesale rates are confirmed on enquiry.":compare?"The best choice depends on your preference and pack size. Compare the listed prices below; I can't guarantee product performance.":cheap?"Compare the pack sizes as well as the listed prices below; actual wholesale rates are confirmed on enquiry.":products.some(p=>p.availability)?"Would you prefer a different pack size or budget? You can add any suitable pack to your enquiry cart.":"These packs are currently unavailable in the catalogue. Would you like a different size or product?");
}
