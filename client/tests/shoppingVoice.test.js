import test from "node:test";
import assert from "node:assert/strict";
import {speechConstructor,createSpeechSession} from "../src/components/ShoppingVoice.js";

test("speech support is optional and construction never begins listening",()=>{
 assert.equal(speechConstructor({}),null);
 let recognizer;
 class FakeSpeech{constructor(){recognizer=this;this.starts=0;}start(){this.starts++;this.onstart?.()}stop(){this.onend?.()}abort(){}}
 assert.equal(speechConstructor({webkitSpeechRecognition:FakeSpeech}),FakeSpeech);
 const state=[],text=[],errors=[];
 const session=createSpeechSession({Recognition:FakeSpeech,language:"hi-IN",onState:v=>state.push(v),onText:v=>text.push(v),onError:v=>errors.push(v)});
 assert.equal(recognizer.starts,0);assert.equal(recognizer.lang,"hi-IN");
 session.start();assert.equal(recognizer.starts,1);assert.deepEqual(state,[true]);
 recognizer.onresult({results:[{isFinal:false,0:{transcript:"interim"}},{isFinal:true,0:{transcript:"मुझे साबुन चाहिए"}}]});
 assert.deepEqual(text,["मुझे साबुन चाहिए"]);assert.equal(errors.length,0);
 session.abort();recognizer.onresult({results:[{isFinal:true,0:{transcript:"after close"}}]});assert.equal(text.length,1);
});
test("denied permissions and service failures retain typed fallback",()=>{
 let recognizer;
 class FakeSpeech{constructor(){recognizer=this;}start(){}stop(){}abort(){}}
 const state=[],errors=[];
 const session=createSpeechSession({Recognition:FakeSpeech,language:"unknown",onState:v=>state.push(v),onText:()=>assert.fail("No text on error"),onError:v=>errors.push(v)});
 assert.equal(recognizer.lang,"en-IN");session.start();
 recognizer.onerror({error:"not-allowed"});assert.match(errors[0],/type instead/i);
 recognizer.onerror({error:"network"});assert.match(errors[1],/type your question/i);
 assert.deepEqual(state,[false,false]);session.stop();
});
