// Price request and technical sheet form for saunas and ice tubs.
// Any element with data-lead="price" or data-lead="sheet" plus data-slug and data-name opens the form.
(function(){
const RED='#b0141f';
const INDUSTRIES=['Spa & wellness','Gym & fitness','Hotel & hospitality','Clinic & physiotherapy','Sports club','Architecture & interior design','Private home','Other'];
const css=`
.ld{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;padding:16px}
.ld[hidden]{display:none}
.ld .bg{position:absolute;inset:0;background:rgba(0,0,0,.45)}
.ld .pn{position:relative;background:#fff;width:min(480px,100%);max-height:calc(100vh - 32px);overflow:auto;padding:28px 28px 24px;box-shadow:0 24px 48px rgba(0,0,0,.2);font-family:"Hanken Grotesk","Helvetica Neue",Arial,sans-serif;color:#111}
.ld .x{position:absolute;top:10px;right:10px;border:0;background:none;cursor:pointer;padding:8px;border-radius:50%;line-height:0}
.ld .x:hover{background:#f3f3f1}
.ld .x svg{width:20px;height:20px;stroke:#111;fill:none;stroke-width:1.8}
.ld .ey{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#6b6b6b;font-weight:600}
.ld h3{margin:6px 0 4px;font-size:24px;font-weight:600;letter-spacing:-.02em;line-height:1.15}
.ld p.in{margin:0 0 18px;color:#6b6b6b;font-size:14px;line-height:1.5}
.ld label{display:block;font-size:13px;font-weight:600;margin:0 0 12px}
.ld input,.ld select{display:block;width:100%;margin-top:6px;font:inherit;font-weight:400;font-size:15px;border:1px solid #d6d6d3;padding:11px 12px;border-radius:2px;background:#fff;color:#111;box-sizing:border-box}
.ld input:focus,.ld select:focus{outline:2px solid #111;outline-offset:0;border-color:#111}
.ld .hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.ld .go{width:100%;margin-top:6px;border:0;background:${RED};color:#fff;font:inherit;font-size:15px;font-weight:600;padding:14px;border-radius:999px;cursor:pointer}
.ld .go:hover{filter:brightness(1.08)}
.ld .go[disabled]{opacity:.6;cursor:wait}
.ld .err{color:${RED};font-size:13px;margin:10px 0 0}
.ld .fine{font-size:12px;color:#6b6b6b;margin:12px 0 0;line-height:1.5}
.ld .fine a{text-decoration:underline}
.ld .ok{text-align:center;padding:12px 0 4px}
.ld .ok .tick{width:48px;height:48px;border-radius:50%;background:#f6f1e7;display:grid;place-items:center;margin:0 auto 12px}
.ld .ok .tick svg{width:24px;height:24px;stroke:#111;fill:none;stroke-width:2}
.ld .ok a.dl{display:inline-block;margin-top:14px;background:#111;color:#fff;padding:12px 22px;border-radius:999px;font-weight:600;font-size:14px;text-decoration:none}
.lead-btns{display:flex;gap:8px;flex-wrap:wrap}
.lead-btn{flex:1 1 auto;border:1px solid #111;background:#fff;color:#111;font:inherit;font-size:14px;font-weight:600;padding:11px 16px;border-radius:999px;cursor:pointer;white-space:nowrap;text-align:center}
.lead-btn:hover{background:#f3f3f1}
.lead-btn.red{background:${RED};border-color:${RED};color:#fff}
.lead-btn.red:hover{background:${RED};filter:brightness(1.08)}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const el=document.createElement('div');el.className='ld';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','ldT');
document.body.appendChild(el);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const X='<button class="x" type="button" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
let last=null;
function close(){el.hidden=true;document.body.style.overflow='';last&&last.focus&&last.focus()}
function open(type,slug,name){
  last=document.activeElement;
  const sheet=type==='sheet';
  el.innerHTML=`<div class="bg"></div><div class="pn">${X}
  <span class="ey">${esc(name)}</span>
  <h3 id="ldT">${sheet?'Download the technical sheet':'Request the price'}</h3>
  <p class="in">${sheet?'Tell us who you are and the technical sheet downloads straight away.':'Tell us who you are and we will email you the price straight away.'}</p>
  <form novalidate>
    <label>Name<input name="name" autocomplete="name" required maxlength="120"></label>
    <label>Phone number<input name="phone" type="tel" autocomplete="tel" required maxlength="40" placeholder="+351 …"></label>
    <label>Email<input name="email" type="email" autocomplete="email" required maxlength="160"></label>
    <label>Industry<select name="industry" required><option value="">Choose your industry</option>${INDUSTRIES.map(i=>`<option>${esc(i)}</option>`).join('')}</select></label>
    <div class="hp" aria-hidden="true"><label>Company website<input name="website" tabindex="-1" autocomplete="off"></label></div>
    <button class="go" type="submit">${sheet?'Download technical sheet':'Send price request'}</button>
    <p class="err" role="alert" hidden></p>
    <p class="fine">We use your details only to answer this request. <a href="/privacy" target="_blank">Privacy</a></p>
  </form></div>`;
  el.hidden=false;document.body.style.overflow='hidden';
  el.querySelector('.bg').onclick=close;el.querySelector('.x').onclick=close;
  const f=el.querySelector('form'),err=el.querySelector('.err'),go=el.querySelector('.go');
  setTimeout(()=>f.name.focus(),30);
  f.onsubmit=async e=>{e.preventDefault();err.hidden=true;
    const d=Object.fromEntries(new FormData(f));
    const bad=!d.name.trim()?'Please write your name.':!/^[+()\d\s.-]{6,}$/.test(d.phone.trim())?'Please write a valid phone number.':!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())?'Please write a valid email.':!d.industry?'Please choose your industry.':'';
    if(bad){err.textContent=bad;err.hidden=false;return}
    go.disabled=true;go.textContent='Sending…';
    let r={};try{const res=await fetch('/api/lead',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...d,type,slug,page:location.href})});r=await res.json().catch(()=>({}));if(!res.ok&&!r.error)r.error='Something went wrong.'}catch(_){r={error:'No connection. Please try again.'}}
    if(r.error){err.innerHTML=esc(r.error)+' You can also write to <a href="mailto:sales@ladata.shop">sales@ladata.shop</a>.';err.hidden=false;go.disabled=false;go.textContent=sheet?'Download technical sheet':'Send price request';return}
    const pn=el.querySelector('.pn');
    pn.innerHTML=`${X}<div class="ok"><div class="tick"><svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg></div>
      <h3 id="ldT">${sheet?'Your technical sheet is ready':'Thank you, we have your request'}</h3>
      <p class="in" style="margin:0">${sheet?'The download should start now. If it does not, use the button below.':(r.priceSent?'We have sent the price of the '+esc(name)+' to '+esc(d.email)+'. If you cannot find it, check your spam folder.':'We will send the price for the '+esc(name)+' to '+esc(d.email)+', usually within one working day.')}</p>
      ${sheet&&r.sheet?`<a class="dl" href="${esc(r.sheet)}" download>Download PDF</a>`:''}</div>`;
    pn.querySelector('.x').onclick=close;
    if(sheet&&r.sheet){const a=document.createElement('a');a.href=r.sheet;a.download='';document.body.appendChild(a);a.click();a.remove()}
  };
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!el.hidden)close()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-lead]');if(!b)return;e.preventDefault();e.stopPropagation();open(b.dataset.lead,b.dataset.slug,b.dataset.name)},true);
window.LadataLead={open,buttons:(slug,name,cls='')=>`<div class="lead-btns ${cls}"><button type="button" class="lead-btn red" data-lead="price" data-slug="${esc(slug)}" data-name="${esc(name)}">Price request</button><button type="button" class="lead-btn" data-lead="sheet" data-slug="${esc(slug)}" data-name="${esc(name)}">Download technical sheet</button></div>`};
})();
