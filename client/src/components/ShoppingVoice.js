// Optional browser speech recognition. Never starts until the customer clicks
// the microphone; no audio is sent to our backend and no message auto-submits.
export function speechConstructor(browser=globalThis){
 return browser?.SpeechRecognition||browser?.webkitSpeechRecognition||null;
}
export function createSpeechSession({Recognition,language="en-IN",onText,onState,onError}){
 if(!Recognition)throw new Error("Voice input is not supported in this browser.");
 const recognition=new Recognition();
 recognition.lang=language==="hi-IN"?"hi-IN":"en-IN";
 recognition.continuous=false;recognition.interimResults=false;recognition.maxAlternatives=1;
 let closed=false;
 const active=()=>!closed;
 recognition.onstart=()=>{if(active())onState(true)};
 recognition.onend=()=>{if(active())onState(false)};
 recognition.onresult=event=>{
  if(!active())return;
  const text=Array.from(event.results).filter(result=>result.isFinal).map(result=>result[0]?.transcript||"").join(" ").trim().slice(0,240);
  if(text)onText(text);
 };
 recognition.onerror=event=>{
  if(!active())return;
  onState(false);
  if(event.error==="aborted")return;
  const messages={"not-allowed":"Microphone access was denied. You can type instead.","service-not-allowed":"Voice service unavailable. You can type instead.","no-speech":"No speech detected. Try again or type instead.","audio-capture":"No microphone detected. You can type instead.","network":"Voice service unavailable. Please type your question."};
  onError(messages[event.error]||"Voice input did not work. Please type instead.");
 };
 return {start(){recognition.start()},stop(){if(active()){try{recognition.stop()}catch{}onState(false)}},abort(){closed=true;try{recognition.abort()}catch{}}};
}
