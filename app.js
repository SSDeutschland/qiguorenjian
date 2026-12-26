'use strict';
history.scrollRestoration='manual';
function parseLocation(){
 const [key,params]=location.hash.slice(1).split('?');
 let base=key||'front';
 let p=Object.fromEntries(new URLSearchParams(params||''));
 if(base==='openings'){base='catalog';p.vol='all'}
 if(base==='index')base='catalog';
 let [name,slug]=base.split('/');
 if(isText(base)){name='read';slug=base}
 return {name,slug,p,hash:location.hash||'#front'}
}
const routes=[
 ['front','卷首','home'],['catalog','图录','grid'],['map','舆图','map'],['pairs','对读','pair'],['shelf','书签','mark']
];
function navItem(current,[id,name,glyph],small=false){
 return `<a href="#${id}" ${current===id?'aria-current="page"':''}>${small?icon(glyph,22):''}${name}</a>`;
}
function navbar(){
 const reading=route.name==='read'&&pageModel?.article;
 const current=({album:'catalog',study:'catalog'})[route.name]||route.name;
 const signature=`<a class="signature" href="#front"><img src="mark.svg" alt="" width="36" height="34">七国人间</a>`;
 const search=`<a href="#search" class="find" title="检索全书" aria-label="检索全书">${icon('search',20)}<span>检索</span></a>`;
 const marks=`<a class="to-shelf" href="#shelf" aria-label="书签与足迹" title="书签与足迹" ${current==='shelf'?'aria-current="page"':''}>${icon(reading?'shelf':'mark',21,!reading&&!!profile.marks.length)}<span>书签</span></a>`;
 header.innerHTML=reading?readerNav(search,marks):
  `<div class="headrow">${signature}<nav aria-label="主导航" class="desktop-nav">${routes.slice(0,4).map(r=>navItem(current,r)).join('')}</nav><div class="tools">${search}${marks}</div></div>`;
 bottom.innerHTML=reading?readerBottom():routes.map(r=>navItem(current,r,true)).join('');
 bottom.className=reading?'reading':'';
 document.body.classList.toggle('reading',!!reading);
}
function savePosition(){
 if(!route||route.hash!==(location.hash||'#front')||paper.open||!everOpened)return;
 const state={...history.state,y:Math.round(scrollY),howMany:pageModel?.howMany};
 if(route.name==='read'&&pageModel?.article){
  const at=rememberReading();
  if(at)Object.assign(state,at);
 }
 if(route.name==='front'&&$('.picks'))state.pick=$('.picks').scrollLeft;
 if(route.name==='map'&&$('#map-scroll'))state.mapY=$('#map-scroll').scrollTop;
 try{history.replaceState(state,'')}catch{}
}
function go(dest,options={}){
 if(!dest||dest[0]!=='#')return;
 if(paper.open)hidePaper(dest===route?.hash);
 if(dest===route?.hash&&!options.force){
  if(route.name==='read')return jumpInText(route.slug,true);
  window.scrollTo({top:0,behavior:reduced()?'instant':'smooth'});return;
 }
 const current=history.state||{};
 const replace=options.replace||current.sheet;
 const goBackTo=replace?current.back:route?.hash;
 const state={back:goBackTo,depth:replace?current.depth||0:(current.depth||0)+1};
 savePosition();
 if(dest.startsWith('#map')){
  if(route?.name==='read')state.returnPoint={...history.state,slug:route.slug,id:pageModel?.r?.id};
  else if(route?.name==='map')state.returnPoint=current.returnPoint;
 }
 history[replace?'replaceState':'pushState'](state,'',dest);
 return paint(null,options);
}
function retreat(fallback){
 if(history.state?.depth>0&&history.state?.back)history.back();
 else go(fallback||'#front',{replace:true});
}
function fail(err){
 console.error(err);
 return empty('这一步未能打开',err.message||'请确认书稿完整，稍后重试。','<button class="outline" data-do="reload">重新载入</button> <a class="outline" href="#front">回卷首</a>');
}
async function paint(prev,opts={}){
 const e=++epoch;
 const target=parseLocation();
 const old=route;
 route=target;
 const {name,p,slug}=target;
 const keepReader=name==='read'&&old?.name==='read'&&owner(slug)===pageModel?.r?.id&&pageModel?.article;
 if(keepReader){
  restoreReader(prev,slug);
  return;
 }
 everOpened=false;
 document.documentElement.removeAttribute('data-page');
 let loader=setTimeout(()=>{if(epoch===e)app.setAttribute('aria-busy','true')},180);
 let html,addedTitle;
 try{
  const mk=pages.get(name);
  const out=mk?await mk(p,slug,prev):null;
  if(e!==epoch)return;
  html=typeof out==='string'?out:out?.markup;
  pageModel=out?.model||null;
  addedTitle=out?.title;
  if(!html)html=empty('未找到这一篇','请在图录按人物或地名查找。','<a href="#catalog" class="outline">查看图录</a>');
 }catch(err){
  if(e!==epoch)return;pageModel=null;html=fail(err);
 }finally{clearTimeout(loader)}
 if(e!==epoch)return;
 app.removeAttribute('aria-busy');
 document.documentElement.dataset.page=name;
 document.title=(addedTitle||routes.find(r=>r[0]===name)?.[1]||'七国人间')+' · '+(name==='front'?'七国人间 · 提瓦特纪传与史志':'七国人间');
 app.innerHTML=html;
 navbar();
 app.focus({preventScroll:true});
 const top=opts.top??prev?.y??0;
 if(name==='front'&&prev?.pick&&$('.picks'))$('.picks').scrollLeft=prev.pick;
 if(!reduced()&&!prev&&!opts.silent)app.animate([{opacity:.64},{opacity:1}],{duration:175,easing:'ease-out'});
 window.scrollTo({top,behavior:'instant'});
 if(afterRender[name])await afterRender[name](prev,opts);
 if(e!==epoch)return;
 if(opts.field){
  const el=$('form[data-q] input');
  if(el){el.focus({preventScroll:true});el.setSelectionRange(opts.cursor,opts.cursor)}
 }
 everOpened=true;
}
let stack=[],sheetFocus=null,sheetJob=0;
function installSheet(node){
 const {title,content,wide,kind}=node;
 paper.className=[wide?'wide':'',kind||''].join(' ');
 paper.innerHTML=`<div class="paper-inner"><header class="sheetbar">${stack.length>1?ib('layerBack','prev','返回上一层'):''}<h2 id="sheet-title">${esc(title)}</h2>${ib('close','close','关闭')}</header><div class="sheetbody">${content}</div></div>`;
 $('.sheetbody',paper).scrollTop=node.scroll||0;
}
function sheet(title,content,wide=false,kind='',replace=false){
 const node={title,content,wide,kind};
 if(!paper.open){
  savePosition();sheetFocus=document.activeElement;
  stack=[];
  if(!history.state?.sheet)history.pushState({...history.state,sheet:true},'',location.href);
 }else if(stack.length){
  stack.at(-1).scroll=$('.sheetbody',paper).scrollTop;
  if(replace)stack.pop();
 }
 stack.push(node);
 installSheet(node);
 if(!paper.open)paper.showModal();
 $('button[data-do="close"]',paper).focus({preventScroll:true});
}
function hidePaper(pop=true){
 sheetJob++;stack=[];
 if(paper.open)paper.close();
 if(pageModel?.prefFocus){
  restoreReader(pageModel.prefFocus,route.slug);delete pageModel.prefFocus;
 }
 if(sheetFocus?.isConnected)sheetFocus.focus({preventScroll:true});
 if(pop&&history.state?.sheet)history.back();
}
handlers.close=()=>hidePaper();
handlers.layerBack=()=>{
 if(stack.length<=1)return hidePaper();
 stack.pop();installSheet(stack.at(-1));
 $('button',paper)?.focus({preventScroll:true})
};
handlers.back=el=>retreat(el.dataset.fallback);
handlers.reload=()=>location.reload();
handlers.skip=()=>{app.focus();window.scrollTo(0,0)};
handlers.top=()=>window.scrollTo({top:0,behavior:reduced()?'instant':'smooth'});
handlers.clearQ=el=>{
 const form=el.closest('form');
 form.q.value='';
 if(route.name==='search'&&!route.p.q){el.hidden=true;form.q.focus();return}
 requery(form,true)
};
handlers.about=()=>sheet('编读说明',`<div class="article-note">
 <h3>七国人间</h3>
 <p>这部纪传与史志据《原神》截至 7.3 版的任务、对白、书籍、物件和角色资料编写。书中涉及各地故事结局。</p>
 <p>本纪、世家、列传以人为经，小传收录散见于旅途中的人。追索往事可从<a href="#catalog?vol=h">通史</a>读起，查城镇与风土可循<a href="#map">舆图</a>进入地区志。</p>
 <h3>怎样对读</h3><p>正文中带点线的人名可以展开一小段别传。点段末的书签符号可保存此处或核对材料。互见跳至相关章节，对读把两处原段并列。</p>
 <p>书稿包含编者的推断与串联。每段的材料索引列出书名、任务名及可核的行次。部分原始文件在本地底本中，网页只列出处。来自同一组小传的编注共用。</p>
 <h3>关于插画与地图</h3><p>本书为非官方读本。游戏图像及设定属于原权利人。补绘、意象画在图注中标明，不能据此推定人物原貌。点开篇首图可查来源，<a href="#album">画中人</a>另列参照作品与作者。</p>
 <p>舆图按游戏地表区域的代表点绘制，岸线、山脉为阅读示意。${external('https://github.com/DimbreathBot/AnimeGameData/blob/main/BinOutput/Scene/WorldArea/scene3_worldArea.json','地表区域')} · ${external('https://github.com/DimbreathBot/AnimeGameData/blob/main/ExcelBinOutput/WorldAreaConfigData.json','地名资料')}</p>
 <p>书签、阅读位置与排版偏好只保存在当前浏览器。清除网站数据后将会丢失。</p></div>`);
function requery(form,clear=false){
 const p=route.name==='search'?{...route.p,q:form.q.value.trim()}:{...route.p,q:form.q.value.trim()};
 const state=clear||route.name!=='search'?{field:true,cursor:form.q.selectionStart,top:Math.min(scrollY,80)}:{};
 go(queryURL(form.dataset.q,p),{...state,replace:true,silent:true,force:true});
}
document.addEventListener('submit',e=>{
 const f=e.target.closest('form[data-q]');
 if(f){e.preventDefault();clearTimeout(inputJob);requery(f)}
});
let inputJob;
document.addEventListener('input',e=>{
 const f=e.target.closest('form[data-q]');if(!f)return;
 const clear=$('.clear-it',f);if(clear)clear.hidden=!f.q.value;
 if(route.name==='search'||e.isComposing)return;
 clearTimeout(inputJob);
 inputJob=setTimeout(()=>{if(f.isConnected)requery(f)},260);
});
document.addEventListener('change',e=>{
 const k=e.target.dataset.select;if(!k)return;
 if(k==='world'){go(toMap(names[regions.indexOf(e.target.value)],'',pageModel.from));return}
 const p={...route.p,[k]:e.target.value};
 if(k==='area')delete p.topic;
 go(queryURL(route.name,p),{silent:true});
});
document.addEventListener('click',async e=>{
 if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
 if(e.target===paper){hidePaper();return}
 const node=e.target.closest('[data-do],a[href^="#"]');if(!node)return;
 if(node.dataset.do){
  e.preventDefault();const run=handlers[node.dataset.do];
  if(run)try{await run(node,e)}catch(error){console.error(error);flash('未能打开，请稍后重试')}
  return
 }
 const dest=node.getAttribute('href');
 if(dest){
  e.preventDefault();
  if(node.hasAttribute('data-replace'))go(dest,{replace:true});else go(dest)
 }
});
paper.addEventListener('cancel',e=>{e.preventDefault();handlers.layerBack()});
document.addEventListener('keydown',e=>{
 if(paper.open){if(typeof viewerKey==='function')viewerKey(e);return}
 if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.target.closest('input,textarea,select,[contenteditable]'))return;
 if(e.key==='/'){e.preventDefault();go('#search')}
 if(e.key==='Escape'&&route.name==='search')retreat();
});
let scrollTask=0,saveTimer;
window.addEventListener('scroll',()=>{
 if(!everOpened)return;
 if(!scrollTask)scrollTask=requestAnimationFrame(()=>{
  scrollTask=0;
  if(route.name==='read'&&pageModel?.article)track();
 });
 clearTimeout(saveTimer);saveTimer=setTimeout(savePosition,250);
},{passive:true});
window.addEventListener('pagehide',savePosition);
document.addEventListener('visibilitychange',()=>{if(document.hidden)savePosition()});
window.addEventListener('popstate',e=>{
 if(location.hash===route.hash||(location.hash===''&&route.hash==='#front')){
  if(paper.open)hidePaper(false);
  if(e.state?.sheet){history.replaceState({...e.state,sheet:false},'')}
  return;
 }
 if(paper.open)hidePaper(false);
 paint(e.state||null)
});
function init(){
 core=data.get('core');
 if(!core){app.innerHTML=empty('未找到书稿','请将网页部署包完整解压后，重新打开 index.html。');return}
 register(core.rows);register([core.guest],true);
 history.replaceState({...history.state,sheet:false},'');
 paint(history.state);
}
init();
