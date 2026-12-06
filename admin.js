let L=[],view='login',cur=null,q='',busy=false;
const K=['pdf','video','audio'],LBL={pdf:'PDF',video:'વિડિયો',audio:'ઑડિયો'},ACC={pdf:'application/pdf',video:'video/*',audio:'audio/*'};
function fail(m){const e=$('err');e.textContent=m;e.hidden=false;const f=$('form');f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake')}
async function fetchAll(){
  const {data,error}=await sb.from('lectures').select('*').order('published_at',{ascending:false}).order('created_at',{ascending:false});
  if(error){toast('ડેટા લોડ ન થયો');return}
  L=data.map((l,i)=>({...l,no:data.length-i}));
}
async function init(){
  if(!sb){view='cfg';return render()}
  const {data}=await sb.auth.getSession();
  if(data.session){await fetchAll();view='list'}else view='login';
  render();
}
function render(){
  $('fab').hidden=view!=='list';
  ({cfg:cfgView,login:loginView,list:listView,edit:editView})[view]();window.scrollTo(0,0);
}
function cfgView(){$('main').innerHTML='<div class="card empty">config.js માં Supabase URL અને KEY ભરો.</div>'}
function loginView(){
  $('main').innerHTML='<div class="card pad" id="form"><div class="badge">'+ic('lock')+'</div><h2>Admin લૉગિન</h2><p class="mute" style="margin-bottom:16px">Supabase માં બનાવેલ admin ઈમેલ અને પાસવર્ડ.</p><div class="micro">ઈમેલ</div><input id="em" type="email" autocomplete="username"><div class="micro">પાસવર્ડ</div><input id="pw" type="password" autocomplete="current-password"><p class="err" id="err" hidden></p><button class="btn pri full" id="go">લૉગિન</button></div>';
  $('pw').onkeydown=e=>{if(e.key==='Enter')$('go').click()};
  $('go').onclick=async()=>{
    const {error}=await sb.auth.signInWithPassword({email:$('em').value.trim(),password:$('pw').value});
    if(error)return fail('ઈમેલ અથવા પાસવર્ડ ખોટો છે.');
    await fetchAll();view='list';render();toast('લૉગિન થયું');
  };
}
function listView(){
  $('main').innerHTML='<div class="search">'+ic('search')+'<input id="q" type="text" placeholder="લેક્ચર શોધો" aria-label="લેક્ચર શોધો" value="'+esc(q)+'"><button class="clr" id="clr" aria-label="સાફ કરો" '+(q?'':'hidden')+'>'+ic('x')+'</button></div><div class="card" id="rows"></div>';
  $('q').oninput=e=>{q=e.target.value;$('clr').hidden=!q;rows()};
  $('clr').onclick=()=>{q='';$('q').value='';$('clr').hidden=true;rows();$('q').focus()};
  rows();
}
function rows(){
  const box=$('rows'),s=q.trim().toLowerCase();box.innerHTML='';
  const a=L.filter(l=>!s||(l.title+' '+l.description).toLowerCase().includes(s));
  if(!a.length){box.innerHTML='<div class="empty">'+(L.length?'કોઈ લેક્ચર મળ્યું નથી.':'હજી કોઈ લેક્ચર નથી. + દબાવી ઉમેરો.')+'</div>';return}
  a.forEach(l=>{
    const k=K.filter(x=>l[x+'_url']).map(x=>LBL[x]).join(', '),b=document.createElement('button');b.className='row';
    b.innerHTML='<span class="av">'+two(l.no)+'</span><span class="grow"><div class="t">'+esc(l.title)+'</div><div class="s"><span class="num">'+fmtDate(l.published_at)+'</span>'+(k?' · '+esc(k):'')+'</div></span>'+ic('chevR');
    b.onclick=()=>{cur=l.id;view='edit';render()};box.appendChild(b);
  });
}
async function up(k,f){
  const ext=(f.name.split('.').pop()||'bin').toLowerCase().replace(/[^a-z0-9]/g,'');
  const path=k+'/'+Date.now()+'-'+Math.random().toString(36).slice(2,7)+'.'+ext;
  const {error}=await sb.storage.from('lectures').upload(path,f,{contentType:f.type||undefined});
  if(error)throw error;
  return sb.storage.from('lectures').getPublicUrl(path).data.publicUrl;
}
function editView(){
  const l=L.find(x=>x.id===cur),isNew=!l,v=l||{title:'',description:'',published_at:today()};
  const inp=(id,lab,val,ph)=>'<div class="micro">'+lab+'</div><input id="'+id+'" type="text" value="'+esc(val||'')+'" placeholder="'+ph+'" autocomplete="off">';
  const med=k=>'<div class="micro">'+LBL[k]+'</div><input class="vh" id="f-'+k+'" type="file" accept="'+ACC[k]+'"><label class="pick'+(v[k+'_url']?' has':'')+'" for="f-'+k+'">'+ic('upload')+'<span id="fn-'+k+'">'+esc(v[k+'_url']?(v[k+'_name']||'ફાઇલ જોડેલી છે'):'ફાઇલ પસંદ કરો')+'</span></label><input id="u-'+k+'" type="text" style="margin-bottom:8px" value="'+esc(v[k+'_url']||'')+'" placeholder="અથવા https:// લિંક મૂકો"><input id="n-'+k+'" type="text" value="'+esc(v[k+'_name']||'')+'" placeholder="નામ (એપમાં બતાવવા માટે)">';
  $('main').innerHTML='<div class="bar"><button class="btn sec" id="back">'+ic('chevL')+'પાછળ</button></div>'+
   '<div class="card pad" id="form"><h2 style="margin-bottom:12px">'+(isNew?'નવું લેક્ચર':'લેક્ચર સુધારો')+'</h2>'+
   inp('f-title','શીર્ષક',v.title,'દા.ત. લેક્ચર ૫')+inp('f-desc','વર્ણન',v.description,'વિષય')+
   '<div class="micro">તારીખ (ક્યારે મૂક્યું)</div><input id="f-date" type="date" value="'+esc(v.published_at)+'">'+
   '<p class="hint">દરેક માટે ફાઇલ પસંદ કરો (અપલોડ થશે) અથવા લિંક મૂકો.</p>'+K.map(med).join('')+
   '<p class="err" id="err" hidden></p><div class="btns col"><button class="btn pri" id="save">સાચવો</button>'+(isNew?'':'<button class="btn dan" id="del">'+ic('trash')+'કાઢી નાખો</button>')+'</div></div>';
  $('back').onclick=()=>{view='list';render()};
  K.forEach(k=>{$('f-'+k).onchange=e=>{const f=e.target.files[0];if(!f)return;const s=$('fn-'+k);s.textContent=f.name;s.parentNode.classList.add('has');$('n-'+k).value=f.name.replace(/\.[^.]+$/,'')}});
  $('save').onclick=async()=>{
    if(busy)return;
    const r={title:$('f-title').value.trim(),description:$('f-desc').value.trim(),published_at:$('f-date').value||today()};
    if(!r.title)return fail('શીર્ષક લખવું જરૂરી છે.');
    busy=true;const sv=$('save');sv.disabled=true;
    try{
      for(const k of K){
        const f=$('f-'+k).files[0];let u=$('u-'+k).value.trim();
        if(f){sv.textContent=LBL[k]+' અપલોડ થઈ રહ્યું છે…';u=await up(k,f)}
        else if(u&&!/^https?:\/\//i.test(u))throw new Error('લિંક http:// અથવા https:// થી શરૂ થવી જોઈએ.');
        r[k+'_url']=u||null;r[k+'_name']=u?($('n-'+k).value.trim()||(f?f.name:null)):null;
      }
      const {error}=await (isNew?sb.from('lectures').insert(r):sb.from('lectures').update(r).eq('id',cur));
      if(error)throw error;
      await fetchAll();view='list';render();toast('સાચવ્યું');
    }catch(e){fail(e.message||'સાચવી ન શકાયું.');sv.disabled=false;sv.textContent='સાચવો'}
    busy=false;
  };
  if(!isNew)$('del').onclick=()=>popup({icon:'trash',tone:'red',title:'લેક્ચર કાઢી નાખીએ?',message:'“'+v.title+'” મુખ્ય એપમાંથી પણ કાયમ માટે જશે.',
    buttons:[{label:'રદ કરો',kind:'sec',focus:true},{label:'કાઢી નાખો',kind:'dan',run:async()=>{
      const {error}=await sb.from('lectures').delete().eq('id',cur);
      if(error)return toast('કાઢી ન શકાયું');
      await fetchAll();view='list';render();toast('કાઢી નાખ્યું')}}]});
}
$('fab').onclick=()=>{cur=null;view='edit';render()};
$('menu').onclick=()=>{
  const b=[{label:'મુખ્ય એપ જુઓ',kind:'pri',run:()=>{location.href='index.html'}}];
  if(view==='list'||view==='edit'){
    b.push({label:'ફરી લોડ કરો',kind:'sec',run:async()=>{await fetchAll();view='list';render();toast('અપડેટ થયું')}});
    b.push({label:'લૉગ આઉટ',kind:'sec',run:async()=>{await sb.auth.signOut();view='login';render()}});
  }
  b.push({label:'બંધ કરો',kind:'sec'});
  popup({icon:'shield',title:'Admin મેનુ',message:'લેક્ચર મેનેજમેન્ટ',buttons:b});
};
init();
