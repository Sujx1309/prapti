let L=[],view='list',cur=null,q='',filt='all',asc=false,state='load';
const KINDS={pdf:'PDF',video:'વિડિયો',audio:'ઑડિયો'};
const has=l=>Object.keys(KINDS).filter(k=>l[k+'_url']);
async function fetchAll(silent){
  if(!sb){state='cfg';return render()}
  if(!silent){state='load';render()}
  let {data,error}=await sb.from('lectures').select('*').order('published_at',{ascending:false}).order('created_at',{ascending:false});
  if(error){
    try{data=JSON.parse(localStorage.getItem('prapti-cache'))}catch(e){data=null}
    if(!data){if(!silent){state='err';render()}return}
  }else{try{localStorage.setItem('prapti-cache',JSON.stringify(data))}catch(e){}}
  L=data.map((l,i)=>({...l,no:data.length-i}));state='ok';
  if(!silent)render();else if(view==='list')rows();else if(view==='detail')detailView();
}
function render(){stopMedia();pdfTok++;({list:listView,detail:detailView,viewer:viewerView})[view]();window.scrollTo(0,0)}
function listView(){
  $('main').innerHTML='<div class="search">'+ic('search')+'<input id="q" type="text" placeholder="લેક્ચર શોધો" aria-label="લેક્ચર શોધો" value="'+esc(q)+'"><button class="clr" id="clr" aria-label="સાફ કરો" '+(q?'':'hidden')+'>'+ic('x')+'</button></div><div class="micro" id="fl" hidden></div><div class="card" id="rows"></div>';
  $('q').oninput=e=>{q=e.target.value;$('clr').hidden=!q;rows()};
  $('clr').onclick=()=>{q='';$('q').value='';$('clr').hidden=true;rows();$('q').focus()};
  rows();
}
function rows(){
  const box=$('rows');box.innerHTML='';
  if(state!=='ok'){box.innerHTML='<div class="empty">'+({load:'લોડ થઈ રહ્યું છે…',err:'ડેટા લોડ ન થયો. મેનુમાંથી ફરી લોડ કરો.',cfg:'config.js માં Supabase URL અને KEY ભરો.'}[state])+'</div>';return}
  const s=q.trim().toLowerCase(),fl=$('fl');
  fl.hidden=filt==='all'&&!asc;fl.textContent=(filt==='all'?'બધા':KINDS[filt])+' · '+(asc?'જૂના પહેલાં':'નવા પહેલાં');
  let a=L.filter(l=>(filt==='all'||l[filt+'_url'])&&(!s||(l.title+' '+l.description).toLowerCase().includes(s)));
  if(asc)a=a.slice().reverse();
  if(!a.length){box.innerHTML='<div class="empty">કોઈ લેક્ચર મળ્યું નથી.</div>';return}
  a.forEach(l=>{
    const k=has(l).map(x=>KINDS[x]).join(', '),b=document.createElement('button');b.className='row';
    b.innerHTML='<span class="av">'+two(l.no)+'</span><span class="grow"><div class="t">'+esc(l.title)+'</div><div class="s"><span class="num">'+fmtDate(l.published_at)+'</span>'+(k?' · '+esc(k):'')+'</div></span>'+ic('chevR');
    b.onclick=()=>{view='detail';cur=l.id;render()};box.appendChild(b);
  });
}
const IC={pdf:'file',video:'video',audio:'audio'};
let vk='pdf',M=null,pdfTok=0;
function nm(l,k){
  if(l[k+'_name'])return l[k+'_name'];
  try{return decodeURIComponent(l[k+'_url'].split('?')[0].split('/').pop())||KINDS[k]}catch(e){return KINDS[k]}
}
function stopMedia(){if(M){try{M.pause()}catch(e){}M=null}}
const mmss=t=>{t=Math.floor(t||0);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
function detailView(){
  const l=L.find(x=>x.id===cur);if(!l){view='list';return render()}
  const ks=has(l);
  $('main').innerHTML='<div class="bar"><button class="btn sec" id="back">'+ic('chevL')+'પાછળ</button></div>'+
   '<div class="card pad"><div class="micro">લેક્ચર <span class="num">'+two(l.no)+'</span></div><h2>'+esc(l.title)+'</h2>'+(l.description?'<p class="mute">'+esc(l.description)+'</p>':'')+
   '<div class="meta">'+ic('cal')+'મૂક્યું: <span class="num">'+fmtDate(l.published_at)+'</span></div></div>'+
   '<div class="card">'+(ks.length?ks.map(k=>'<div class="file"><span class="av">'+ic(IC[k])+'</span><span class="grow"><div class="micro" style="margin:0">'+KINDS[k]+'</div><div class="t">'+esc(nm(l,k))+'</div></span><button class="btn sec" data-k="'+k+'">ખોલો</button></div>').join(''):'<div class="empty">હજી કોઈ ફાઇલ નથી.</div>')+'</div>';
  $('back').onclick=()=>{view='list';render()};
  document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{vk=b.dataset.k;view='viewer';render()});
}
function viewerView(){
  const l=L.find(x=>x.id===cur);if(!l){view='list';return render()}
  $('main').innerHTML='<div class="bar"><button class="btn sec" id="back">'+ic('chevL')+'પાછળ</button></div>'+
   '<div class="card pad"><div class="micro">'+KINDS[vk]+'</div><h2>'+esc(nm(l,vk))+'</h2><div class="meta">'+ic('cal')+'<span class="num">'+fmtDate(l.published_at)+'</span> · '+esc(l.title)+'</div></div><div class="card pad" id="stage"></div>';
  $('back').onclick=()=>{view='detail';render()};
  const st=$('stage');
  if(vk==='pdf')pdfView(l.pdf_url,st);else st.appendChild(player(l[vk+'_url'],vk==='video'));
}
function player(src,vid){
  const w=document.createElement('div'),m=document.createElement(vid?'video':'audio');
  m.src=src;m.preload='metadata';m.playsInline=true;
  w.innerHTML=(vid?'<div class="stage"></div>':'')+'<div class="pl"><button class="pbtn" aria-label="Play"></button><span class="tm num" id="cur">0:00</span><input class="rg" type="range" min="0" max="1000" value="0" aria-label="Seek"><span class="tm num" id="dur">0:00</span><button class="btn sec" id="spd" style="min-height:36px;padding:0 10px">1x</button>'+(vid?'<button class="ib" id="fs" aria-label="Fullscreen">'+ic('full')+'</button>':'')+'</div>';
  if(vid)w.querySelector('.stage').appendChild(m);
  const b=w.querySelector('.pbtn'),r=w.querySelector('.rg'),c=w.querySelector('#cur'),d=w.querySelector('#dur');
  const sync=()=>{b.innerHTML=ic(m.paused?'play':'pause')};sync();
  b.onclick=()=>{m.paused?m.play():m.pause()};
  m.onplay=m.onpause=sync;
  m.ontimeupdate=()=>{c.textContent=mmss(m.currentTime);if(m.duration)r.value=m.currentTime/m.duration*1000};
  m.onloadedmetadata=()=>{d.textContent=mmss(m.duration)};
  r.oninput=()=>{if(m.duration)m.currentTime=r.value/1000*m.duration};
  const sp=[1,1.25,1.5,2,0.75];let si=0;
  w.querySelector('#spd').onclick=e=>{si=(si+1)%sp.length;m.playbackRate=sp[si];e.currentTarget.textContent=sp[si]+'x'};
  m.onerror=()=>toast('ચલાવી ન શકાયું');
  if(vid)w.querySelector('#fs').onclick=()=>{const f=m.requestFullscreen||m.webkitEnterFullscreen||m.webkitRequestFullscreen;if(f)f.call(m)};
  M=m;return w;
}
function loadPdfJs(){
  return window.pdfjsLib?Promise.resolve():new Promise((ok,no)=>{
    const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    s.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';ok()};
    s.onerror=no;document.head.appendChild(s);
  });
}
async function pdfView(url,box){
  const tok=pdfTok;
  box.innerHTML='<div class="empty">PDF લોડ થઈ રહ્યું છે…</div>';
  try{
    await loadPdfJs();
    const doc=await pdfjsLib.getDocument(url).promise;
    if(tok!==pdfTok)return;
    box.innerHTML='';
    for(let i=1;i<=doc.numPages;i++){
      const pg=await doc.getPage(i);if(tok!==pdfTok)return;
      const v0=pg.getViewport({scale:1}),sc=(box.clientWidth||320)/v0.width,v=pg.getViewport({scale:sc*Math.min(window.devicePixelRatio||1,2)});
      const cv=document.createElement('canvas');cv.className='pdfpg';cv.width=v.width;cv.height=v.height;box.appendChild(cv);
      await pg.render({canvasContext:cv.getContext('2d'),viewport:v}).promise;
    }
  }catch(e){if(tok===pdfTok)box.innerHTML='<div class="empty">PDF ખોલી ન શકાયું.</div>'}
}
const setF=f=>()=>{filt=f;view='list';render()};
$('menu').onclick=()=>popup({icon:'list',title:'મેનુ',message:'લેક્ચર ફિલ્ટર અને વિકલ્પો',buttons:[
  {label:'બધા લેક્ચર',kind:filt==='all'?'pri':'sec',run:setF('all')},
  {label:'ફક્ત PDF',kind:filt==='pdf'?'pri':'sec',run:setF('pdf')},
  {label:'ફક્ત વિડિયો',kind:filt==='video'?'pri':'sec',run:setF('video')},
  {label:'ફક્ત ઑડિયો',kind:filt==='audio'?'pri':'sec',run:setF('audio')},
  {label:asc?'નવા પહેલાં બતાવો':'જૂના પહેલાં બતાવો',kind:'sec',run:()=>{asc=!asc;view='list';render()}},
  {label:'ફરી લોડ કરો',kind:'sec',run:()=>{view='list';fetchAll()}},
  ...(isStandalone()?[]:[{label:'ફોનમાં ઇન્સ્ટૉલ કરો',kind:'sec',run:installApp}]),
  {label:'બંધ કરો',kind:'sec'}]});
fetchAll();
if(sb){
  sb.channel('lectures-live').on('postgres_changes',{event:'*',schema:'public',table:'lectures'},p=>{fetchAll(true);if(p.eventType==='INSERT')toast('નવું લેક્ચર ઉમેરાયું')}).subscribe();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)fetchAll(true)});
}
