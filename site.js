(()=>{
'use strict';
const offline=null;
const fragment=()=>offline?offline.anchor():location.hash.slice(1);
const attach=(to,event,callback,opts={})=>to.addEventListener(event,callback,{...opts,...(offline?{signal:offline.controller.signal}:{})});
const one=(s,b=document)=>b.querySelector(s),all=(s,b=document)=>Array.from(b.querySelectorAll(s));
const menu=one('#navigation'),menuBtn=one('#menubtn'),toc=one('#chapters'),tocBtn=one('.toc-btn'),finder=one('#finder'),query=one('#query'),hits=one('#matches');
let size=0,section='';
const layout=(btn,box,state)=>{if(!btn||!box)return;btn.setAttribute('aria-expanded',String(state));box.classList.toggle('shown',state)};
function closeGroups(except){all('.disclose').forEach(b=>{if(b!==except){b.setAttribute('aria-expanded','false');one('#'+b.dataset.menu).hidden=true}})}
function dismiss(){layout(menuBtn,menu,false);closeGroups();layout(tocBtn,toc,false)}
attach(document,'focusin',ev=>{if(!ev.target.closest('.primary,#menubtn,.contents'))dismiss()});
menuBtn.onclick=()=>{const was=menu.classList.contains('shown');dismiss();layout(menuBtn,menu,!was);if(!was)one('a',menu)?.focus({preventScroll:true})};
all('.disclose').forEach(b=>b.onclick=()=>{let target=one('#'+b.dataset.menu);closeGroups(b);target.hidden=!target.hidden;b.setAttribute('aria-expanded',String(!target.hidden))});
if(toc){tocBtn.setAttribute('aria-label',toc.getAttribute('aria-label'))}if(toc)tocBtn.onclick=()=>{const was=toc.classList.contains('shown');dismiss();layout(tocBtn,toc,!was)};
attach(document,'click',ev=>{if(!ev.target.closest('.primary,#menubtn,.contents')||ev.target.closest('a'))dismiss()});
attach(document,'keydown',e=>{if(e.key==='Escape'){
 if(one('dialog[open]'))return;
 const restore=one('.disclose[aria-expanded=true]')||(toc?.classList.contains('shown')?tocBtn:menu.classList.contains('shown')?menuBtn:null);
 if(restore?.classList.contains('disclose'))closeGroups();else dismiss();restore?.focus();return}
if((e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'))&&!one('dialog[open]')&&!e.target.closest('input,textarea')){e.preventDefault();one('.findbtn').click()}});
all('dialog').forEach(d=>{one('button.close',d).onclick=()=>d.close();d.addEventListener('click',event=>{if(event.target===d){let b=d.getBoundingClientRect();if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)d.close()}})});
all('.shopbtn').forEach(b=>b.onclick=()=>one('#shop').showModal());
const locale=document.documentElement.lang.slice(0,2);
const L=(zh,en,fr)=>({zh,en,fr}[locale]||zh);
const cleanChar=char=>char.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f’'\s\-‑–—·《》“”·:：,，]/g,'').replace(/œ/g,'oe').replace(/æ/g,'ae');
const fold=s=>cleanChar(s);
function locate(source,term){
 if(!term)return null;
 let mapped=[],normalized='',i=0;
 for(const c of source){
  const part=cleanChar(c);normalized+=part;
  for(let j=0;j<part.length;j++)mapped.push([i,i+c.length]);
  i+=c.length
 }
 const at=normalized.indexOf(term);
 return at<0?null:[mapped[at][0],mapped[at+term.length-1][1]]
}
function highlight(el,t,term,snippet=false){
 const span=locate(t,term);
 if(!span){el.textContent=snippet&&t.length>128?t.slice(0,128)+'…':t;return}
 const [start,end]=span,low=snippet?Math.max(0,start-36):0,high=snippet?Math.max(end+54,low+124):t.length;
 const mark=document.createElement('mark');mark.textContent=t.slice(start,end);
 el.append((low?'…':'')+t.slice(low,start),mark,t.slice(end,high)+(high<t.length?'…':''))
}
function lookup(index,raw){
 const term=fold(raw.trim());
 const matches=index.map(([page,label,url,t])=>{
  if(!term)return {page,label,url,t,rank:url.includes('#')?0:2};
  const n=fold(t).indexOf(term);
  const inHead=fold(label).includes(term);
  const rank=(!url.includes('#')&&fold(page).includes(term))?7:(url.includes('#book-')&&inHead)?6:n===0?5:n>0?4:0;
  return {page,label,url,t,rank};
 }).filter(x=>x.rank).sort((a,b)=>b.rank-a.rank);
 return matches
}
const found=one('#found'),quick=one('.suggestions');
function renderSearch(){
 const raw=query.value.trim(),term=fold(raw);
 const matches=lookup(window.libraryIndex,raw);
 hits.replaceChildren();quick.hidden=!!term;
 found.textContent=term?(matches.length?L('找到 '+matches.length+' 条内容',matches.length+' results',matches.length+' résultats'):hits.dataset.empty):L('浏览全站','Browse the site','Parcourir le site');
 let cursor=0;const batch=18;
 function renderNext(){
  const chunk=document.createDocumentFragment(),last=Math.min(cursor+batch,matches.length);
  for(;cursor<last;cursor++){
   const {page,label,url,t}=matches[cursor];
   const el=document.createElement('a'),cat=document.createElement('small'),head=document.createElement('b'),snip=document.createElement('p');
   el.setAttribute('href',offline?offline.resolve(url):url);cat.textContent=page;highlight(head,label,term);
   if(label!==page)el.append(cat);el.append(head);
   if(t!==label){highlight(snip,t,term,true);el.append(snip)}
   el.onclick=()=>{finder.close();if(!offline&&location.hash==='#'+url.split('#')[1])target()};chunk.append(el)
  }
  if(cursor<matches.length){
   const more=document.createElement('button');
   more.className='next-hits';more.textContent=L('查看更多','Show more','Afficher la suite');
   more.onclick=()=>{const previous=more.previousElementSibling;more.remove();renderNext();previous.nextElementSibling.focus()};
   chunk.append(more)
  }
  hits.append(chunk)
 }
 renderNext()
}
all('a',quick).forEach(a=>a.onclick=()=>finder.close());
one('.findbtn').onclick=()=>{dismiss();query.value='';renderSearch();finder.showModal();finder.scrollTop=0;query.focus()};
query.oninput=ev=>{if(!ev.isComposing)renderSearch()};
query.addEventListener('compositionend',renderSearch);
query.addEventListener('keydown',ev=>{
 if(ev.isComposing||ev.keyCode===229)return;
 if(ev.key==='Enter'&&hits.firstElementChild&&fold(query.value)){ev.preventDefault();hits.firstElementChild.click()}
 if(ev.key==='ArrowDown'&&hits.firstElementChild){ev.preventDefault();hits.firstElementChild.focus()}
});
attach(finder,'keydown',ev=>{
 const a=ev.target.closest('#matches a');if(!a)return;
 const next=ev.key==='ArrowDown'?a.nextElementSibling:ev.key==='ArrowUp'?a.previousElementSibling||query:null;
 if(next){ev.preventDefault();next.focus()}
});
const openers=all('.expand-photo');
if(openers.length){
 const viewer=document.createElement('dialog');
 viewer.id='album-view';viewer.setAttribute('aria-label',L('课堂与论坛掠影','Workshop photographs','Photos des ateliers'));
 viewer.innerHTML='<div class="screen"><span></span><button type="button" class="close">×</button></div><img alt=""><div class="controls"><button type="button">←</button><p aria-live="polite"></p><button type="button">→</button></div>';
 document.body.append(viewer);
 const [exit,back,forward]=all('button',viewer);
 let active=0;
 const show=n=>{
  active=(n+openers.length)%openers.length;
  const item=openers[active],cap=item.nextElementSibling,photo=one('img',viewer);
  photo.src=one('img',item).src;photo.alt=one('img',item).alt;
  one('.screen span',viewer).textContent=(active+1)+' / '+openers.length+'　'+one('b',cap).textContent;
  one('p',viewer).textContent=one('span',cap).textContent;
 };
 [L('关闭','Close','Fermer'),L('上一张','Previous photo','Photo précédente'),L('下一张','Next photo','Photo suivante')].forEach((v,i)=>[exit,back,forward][i].setAttribute('aria-label',v));
 exit.onclick=()=>viewer.close();back.onclick=()=>show(active-1);forward.onclick=()=>show(active+1);
 viewer.onkeydown=e=>{if(e.key==='ArrowLeft')back.click();if(e.key==='ArrowRight')forward.click()};
 viewer.onclick=e=>{if(e.target===viewer){const r=viewer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close()}};
 viewer.onclose=()=>{one('img',viewer).removeAttribute('src');openers[active]?.focus({preventScroll:true})};
 openers.forEach((el,i)=>el.onclick=()=>{show(i);viewer.showModal()})
}

function filter(c){all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===c)));all('.book[data-shelf]').forEach(b=>b.hidden=c!=='0'&&b.dataset.shelf!==c)}
all('[data-filter]').forEach(b=>b.onclick=()=>{filter(b.dataset.filter);if(!offline&&location.hash.startsWith('#book-')){try{history.replaceState(null,'',location.href.split('#')[0])}catch{}}});
function target(){
 let h=fragment();let t=document.getElementById(h);
 if(!t)return;
 if(t.hidden&&t.classList.contains('book'))filter('0');
 if(t.closest('details'))t.closest('details').open=true;
 if(h==='top'){window.scrollTo({top:0,behavior:'instant'});return}
 requestAnimationFrame(()=>{if(!t.isConnected)return;
  t.scrollIntoView({behavior:'instant',block:'start'});
  if(!t.hasAttribute('tabindex'))t.setAttribute('tabindex','-1');
  t.focus({preventScroll:true});tick()
 })
}
if(!offline){attach(window,'hashchange',target);if(fragment())target()}else offline.target=target;
function updateSize(){let base=matchMedia('(max-width:810px)').matches?1.09:1.17;
 document.documentElement.style.setProperty('--read',(base+size*.115)+'rem');
 all('[data-size]').forEach(b=>b.disabled=size*Number(b.dataset.size)>= (size<0?1:3));}
try{size=Math.min(3,Math.max(-1,Number(localStorage.getItem('mc-size'))||0))}catch{}
all('[data-size]').forEach(b=>b.onclick=()=>{const guide=all('.reading [data-source]').find(p=>p.getBoundingClientRect().bottom>Math.max(150,innerHeight*.28));
 const was=guide?.getBoundingClientRect().top;size=Math.max(-1,Math.min(3,size+Number(b.dataset.size)));updateSize();
 if(guide)window.scrollBy({top:guide.getBoundingClientRect().top-was,behavior:'instant'});try{localStorage.setItem('mc-size',String(size))}catch{}});
const chapters=all('.chapter'),links=all('.chapter-link'),progress=one('#progress');
const qs=all('.interview-anchor'),books=all('.book[data-shelf]'),langLinks=all('[data-lang]');
const homeSections=all('main>section[id]'),tocText=tocBtn&&one('span',tocBtn);
function activeSection(list,threshold){
 let answer='';
 for(const item of list){
  if(item.hidden)continue;
  if(item.getBoundingClientRect().top>threshold)break;
  answer=item.id
 }
 return answer
}
function tick(){
 const span=document.documentElement.scrollHeight-innerHeight;
 const line=Math.max(170,Math.min(300,innerHeight*.36));
 const group=activeSection(chapters,line);
 let current=group||activeSection(homeSections,line);
 if(qs.length&&group){
  const subset=qs.filter(q=>q.closest('.chapter').id===group);
  current=activeSection(subset,line)||group
 }
 if(books.length)current=activeSection(books,line)||'';
 const percent=span>0?Math.max(0,Math.min(1,scrollY/span)):0;
 progress.style.transform='scaleX('+percent+')';
 if(section===current&&progress.dataset.ready)return;
 progress.dataset.ready='1';section=current;
 links.forEach((a,i)=>{
  const on=(group||chapters[0]?.id)===chapters[i]?.id;
  a.classList.toggle('on',on);
  if(on){a.setAttribute('aria-current','location');if(tocText)tocText.textContent=a.textContent}
  else a.removeAttribute('aria-current')
 });
 langLinks.forEach(a=>{const route=offline?a.dataset.base:a.getAttribute('href').split('#')[0];a.setAttribute('href',route+(section?'#'+section:''))})
}
let queued=false;
attach(window,'scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{if(!offline||progress.isConnected)tick();queued=false})}},{passive:true});
attach(window,'resize',()=>{updateSize();tick()});
updateSize();tick();
})();
