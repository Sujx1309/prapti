const P={
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
chevR:'<path d="m9 18 6-6-6-6"/>',chevL:'<path d="m15 18-6-6 6-6"/>',
search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
x:'<path d="M18 6 6 18M6 6l12 12"/>',plus:'<path d="M5 12h14M12 5v14"/>',
edit:'<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
trash:'<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',
book:'<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2ZM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7Z"/>',
alert:'<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
link:'<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>'
};
const ic=n=>'<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+P[n]+'</svg>';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const two=n=>String(n).padStart(2,'0');
Object.assign(P,{
cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
shield:'<path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1Z"/>',
list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
play:'<path d="m6 3 14 9-14 9Z"/>',
pause:'<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
full:'<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
file:'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
video:'<path d="m16 13 5.2 3.5a.5.5 0 0 0 .8-.4V7.9a.5.5 0 0 0-.8-.4L16 11"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
audio:'<path d="M3 14v-2a9 9 0 0 1 18 0v2M21 15a2 2 0 0 1-2 2h-1v-6h1a2 2 0 0 1 2 2ZM3 15a2 2 0 0 0 2 2h1v-6H5a2 2 0 0 0-2 2Z"/>',
download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>'});
/* theme */
const root=document.documentElement;
try{const t=localStorage.getItem('prapti-theme');if(t==='light'||t==='dark')root.dataset.theme=t}catch(e){}
const isDark=()=>root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
function themeIcon(){$('theme').innerHTML=ic(isDark()?'sun':'moon')}
$('theme').onclick=()=>{const n=isDark()?'light':'dark';root.dataset.theme=n;try{localStorage.setItem('prapti-theme',n)}catch(e){}themeIcon()};
$('logo').innerHTML=ic('book');$('menu').innerHTML=ic('menu');if($('fab'))$('fab').innerHTML=ic('plus');themeIcon();

/* toast */
let tt;function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),2200)}

/* popup */
function popup(o){
  const prev=document.activeElement,rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ov=document.createElement('div');ov.className='overlay';
  const box=document.createElement('div');box.className='box';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
  box.innerHTML='<div class="badge '+(o.tone||'')+'">'+ic(o.icon)+'</div><h3>'+esc(o.title)+'</h3>'+(o.message?'<p class="msg">'+esc(o.message)+'</p>':'');
  const bs=document.createElement('div');bs.className='btns'+(o.buttons.length>=3?' col':'');
  let first=null;
  function close(){document.removeEventListener('keydown',key,true);ov.classList.add('out');setTimeout(()=>{ov.remove();if(prev&&prev.focus)prev.focus()},rm?0:140)}
  o.buttons.forEach(b=>{const e=document.createElement('button');e.type='button';e.className='btn '+b.kind;e.textContent=b.label;
    e.onclick=()=>{close();if(b.run)setTimeout(b.run,rm?0:150)};bs.appendChild(e);if(b.focus)first=e});
  box.appendChild(bs);ov.appendChild(box);document.body.appendChild(ov);
  function key(e){
    if(e.key==='Escape'){e.preventDefault();close();return}
    if(e.key==='Tab'){const f=[...box.querySelectorAll('button,input,textarea,a[href]')];if(!f.length)return;
      const a=f[0],z=f[f.length-1];
      if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}
      else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
      else if(!box.contains(document.activeElement)){e.preventDefault();a.focus()}}
  }
  document.addEventListener('keydown',key,true);
  ov.addEventListener('click',e=>{if(e.target===ov)close()});
  (first||bs.querySelector('button')).focus();
}


const CFG=window.CFG||{};
const sb=(CFG.URL&&window.supabase)?window.supabase.createClient(CFG.URL,CFG.KEY):null;
const fmtDate=d=>d?new Date(d+'T00:00:00').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}):'';
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);

$('logo').innerHTML='<img src="icons/icon-192.png" alt="" width="36" height="36" style="border-radius:10px;display:block">';
let dip=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e});
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
function installApp(){
  if(dip){dip.prompt();dip=null;return}
  popup({icon:'download',title:'ફોનમાં ઇન્સ્ટૉલ કરો',message:'iPhone: Share બટન દબાવો, પછી Add to Home Screen. Android: બ્રાઉઝર મેનુ ખોલો, પછી Install app અથવા Add to Home screen.',buttons:[{label:'બરાબર',kind:'pri',focus:true}]});
}
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
