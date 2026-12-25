const inquiry=document.getElementById('inquiry');
const statusLine=inquiry.querySelector('[role=status]');
let submission=crypto.randomUUID();
inquiry.oninput=()=>{submission=crypto.randomUUID();statusLine.textContent=''};
const fields=inquiry.querySelectorAll('input,textarea');
inquiry.onsubmit=async e=>{
 e.preventDefault();
 const btn=inquiry.querySelector('button');
 if(btn.disabled)return;
 const payload=JSON.stringify({...Object.fromEntries(new FormData(inquiry)),id:submission});
 fields.forEach(field=>field.readOnly=true);
 btn.disabled=true;
 statusLine.textContent='Sending…';
 try{
 const response=await fetch(inquiry.action,{method:'POST',headers:{'Content-Type':'application/json'},body:payload,signal:AbortSignal.timeout(15000)});
 if(response.status===201&&(await response.json()).ok){
 inquiry.reset();submission=crypto.randomUUID();statusLine.textContent='Thank you. Your message has been received.';
 }else if(response.status===400)statusLine.textContent='Please check your name, email, phone and message.';
 else if(response.status===429)statusLine.textContent='Too many attempts. Please try again in an hour.';
 else throw Error();
 }catch{statusLine.textContent='Delivery could not be confirmed. Please retry or contact me on LinkedIn.'}
 finally{fields.forEach(field=>field.readOnly=false);btn.disabled=false}
};
