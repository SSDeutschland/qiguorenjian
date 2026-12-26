'use strict';
const mapCenters=[[795,466],[726,598],[912,782],[545,652],[513,404],[258,693],[222,415],[392,81]];
const mapLabels=['风城与港口','沉玉谷与商路','群岛之间','雨林与沙漠','内湖与水道','火山与六部','北城与南岛','雪国铁路'];
const maxLabel={7001:'试验设计局',7102:'蛋卷工坊',5705:'霜精村落',5701:'赫斯珀利德斯之馆'};
function toMap(area='',at='',from=''){
 const key=regions[names.indexOf(area)];
 return queryURL(key?'map/'+key:'map',{at,from});
}
function mapContext(geo){
 const cache={};geo.areas.forEach(a=>a.places.forEach(p=>cache[p.id]={...p,region:a.region}));
 return cache;
}
async function locationSheet(){
 const {r}=pageModel;
 const [geo,index]=await Promise.all([load('geo'),load('locations')]);
 const refs=index[r.id]||[],places=mapContext(geo);
 const areas=names.filter(n=>hasRegion(r,n));
 const jump=areas.map(n=>`<a class="outline" href="${esc(toMap(n,'',r.id))}">${icon('map',17)}${n}</a>`).join('');
 const html=refs.map(([id,pid])=>{
  const place=places[id];
  const line=paragraph(pageModel.article,pid);
  return `<section class="placeref"><div class="bar"><h3>${place.name}</h3><a class="textlink" href="${esc(toMap(place.region,place.id,r.id))}">${place.region}舆图${icon('next',15)}</a></div><a href="#${pid}" class="go-pass">${esc(line)} ${icon('links',17)}</a></section>`
 }).join('');
 sheet('篇中地点',`<div class="mapjump">${jump}<a class="outline" href="${esc(toMap('','',r.id))}">全图</a></div>${html||'<p class="lede">本篇未设地表标记，可从全图浏览地区志。</p>'}`);
}
handlers.locations=locationSheet;
function mapIntro(geo,p){
 return `<div class="atlas-caption"><div class="overline">地区志 · 地表</div><h2>山川与人间</h2>
 <p>点选图中地名，沿当地的水路、山道与铁路，读城镇里的人和事。</p></div>
 <div class="area-list">${geo.areas.map((a,i)=>`<a href="${esc(toMap(a.region,'',p.from))}">${imageTag(row(a.books[0]).thumb)}<span><strong>${a.region}</strong><small>${mapLabels[i]}</small></span>${icon('next',16)}</a>`).join('')}</div>`;
}
function mapExcerpt(id,quote){
 return `<a class="location-quote" href="#${id}"><p>${esc(quote)}</p><span>${esc(row(id).title)}</span></a>`;
}
function mapDetail(a,loc,geo,p){
 if(!a)return mapIntro(geo,p);
 const id=loc?.article||a.entry;
 const head=loc?.name||a.headline;
 const refs=loc?.refs||[];
 const pts=loc?[loc]:a.line.map(id=>a.places.find(q=>q.id===id));
 const tour=loc?'':`<div class="tour">${pts.map(q=>`<a href="${esc(toMap(a.region,q.id,p.from))}">${esc(q.name)}</a>`).join(' · ')}</div>`;
 const atlasNav=loc?`<a class="textlink" href="${esc(toMap(a.region,'',p.from))}">${icon('prev',15)} ${esc(a.region)}全境</a>`:
 `<a class="textlink" href="${esc(toMap('','',p.from))}">${icon('prev',15)} 全图</a>`;
 const groups=[['地区志','g'],['纪传','bsz'],['小传','x'],['通史','h']];
 const list=loc?groups.map(([k,types])=>{
  const part=refs.filter(pid=>types.includes(pid[0]));
  return part.length?`<h3>${k}</h3>${part.map(pid=>compact(row(pid),row(pid).topic||row(pid).area,pid)).join('')}`:''
 }).join(''):`<h3>${a.region}地区志 <small>${a.books.length} 篇</small></h3>${a.books.map(k=>compact(row(k))).join('')}`;
 return `<div class="atlas-caption detail"><div class="bar">${atlasNav}<a class="textlink" href="${esc(queryURL('catalog',{vol:'all',area:a.region}))}">本地纪传 ${icon('next',14)}</a></div>
 <h2 tabindex="-1">${esc(head)}</h2>${tour}</div>${mapExcerpt(id,loc?.quote||a.quote)}<div class="maplist">${list}</div>`;
}
pages.set('map',async(p,slug)=>{
 const [geo]=await Promise.all([load('geo'),load('chart')]);
 const a=geo.areas[regions.indexOf(slug)],loc=a?.places.find(q=>String(q.id)===p.at);
 if(loc)await ensure(loc.refs);
 const from=isText(p.from||'')?p.from:'';
 if(from)await ensure([from]);
 const back=from&&row(from)?`<button class="textlink map-back" data-do="resumeMap" data-id="${from}">${icon('prev',16)}返回《${esc(row(from).title)}》</button>`:'';
 const seg=select('world','切换地区',[['','提瓦特全图'],...geo.areas.map((q,i)=>[regions[i],q.region])],a?slug:'');
 const alt=`<button class="textlink" data-do="elsewhere">图外诸境 ${icon('next',15)}</button>`;
 const heading=`<div class="headingbar"><h1>提瓦特舆图</h1><div class="flex">${seg}${alt}</div></div>`;
 const mobile=loc?`<a class="quickplace" href="#${loc.article}">${icon('book',17)}读${esc(loc.name)}</a>`:'';
 const markup=`<div class="wrap atlas">${back}${heading}
 <div class="atlas-layout"><section class="chart-side" aria-label="${esc(a?.region||'提瓦特')}地表方位">
 <div id="stage" class="${a?'regional':'global'}"><div id="map-frame"><div id="map-layer"></div></div><span class="pan-note">可左右滑动</span></div>
 <div class="legend">${a?`<a class="home-map" href="${esc(toMap('','',from))}">${icon('map',16)} 全图</a>`:''}
 <span>${a&&!loc&&a.line.length>1?'虚线连接文中提及的地点。':''}岸线与地貌为示意</span>${mobile}${ib('method','info','舆图说明')}</div>
 </section>
 <section id="map-scroll" aria-label="地点阅读">${mapDetail(a,loc,geo,p)}<button class="textlink also-out" data-do="elsewhere">图外诸境 ${icon('next',15)}</button></section>
 </div></div>${foot()}`;
 return {markup,model:{geo,a,loc,from},title:loc?.name||a?.region||'提瓦特舆图'}
});
handlers.resumeMap=node=>{
 const at=profile.recents.find(r=>r.id===node.dataset.id);
 const point=history.state?.returnPoint;
 if(point?.id===node.dataset.id)go('#'+point.slug,{fromMap:point});
 else go('#'+(at?.pid||node.dataset.id))
};
handlers.method=()=>sheet('舆图说明',`<div class="article-note">
 <p>本图只帮助辨认方位。图钉取 7.3 版地表区域的代表点，按同一比例换算。标签随屏幕大小让位，细线一端的小圆点才是所指地点。</p><p>山形、岸线、河流与道路为示意。虚线依文中地点相连，只表示相对位置，不能当作行走路线。枫丹南线从白淞镇上方经过，船在镇上不停靠。</p>
 <p>地名用的是今天的称呼。古代城邦的疆界、地下或异境的位置没有据此补画。篇中地点按原文提及的地名索引，不能一概视为传主籍贯。</p>
 <p>资料依据为 ${external('https://github.com/DimbreathBot/AnimeGameData/blob/main/BinOutput/Scene/WorldArea/scene3_worldArea.json','区域范围')}、${external('https://github.com/DimbreathBot/AnimeGameData/blob/main/ExcelBinOutput/WorldAreaConfigData.json','地名表')}与《七国人间》地区志。</p></div>`);
handlers.elsewhere=()=>sheet('图外诸境',`<p class="atlas-text">海岛、地下古国、书中异境与天外遗址，另从原篇读起。</p>${pageModel.geo.others.map(k=>compact(row(k))).join('')}`);

// Place labels in screen pixels so country and city names stay legible even on a phone.
// Every leader terminates at the exact area representative. Dense labels move, their dots don't.
function mapLabelsFor(points,w,h,world,routePoints=[]){
 const size=world?(w<530?16:20):(w<360?13:14+(w>=465?1:0));
 const height=world?size+20:size+18;
 const border=9;
 function hit(a,b,c,d,r,pad=1){
  // Liang-Barsky clipping against the padded label bounds.
  let start=0,finish=1;
  const dx=c-a,dy=d-b;
  if(Math.max(a,c)<r.x-pad||Math.min(a,c)>r.X+pad||Math.max(b,d)<r.y-pad||Math.min(b,d)>r.Y+pad)return false;
  if(dx){
   const l=(r.x-pad-a)/dx,u=(r.X+pad-a)/dx;
   start=Math.max(start,Math.min(l,u));finish=Math.min(finish,Math.max(l,u));
  }
  if(dy){
   const l=(r.y-pad-b)/dy,u=(r.Y+pad-b)/dy;
   start=Math.max(start,Math.min(l,u));finish=Math.min(finish,Math.max(l,u));
  }
  return finish>=start;
 }
 function crossing(r,s){
  const side=(t,x,y)=>(x-t.a.u)*(t.ty-t.a.v)-(y-t.a.v)*(t.tx-t.a.u);
  return side(r,s.tx,s.ty)*side(r,s.a.u,s.a.v)<0&&side(s,r.tx,r.ty)*side(s,r.a.u,r.a.v)<0;
 }
 function collision(r,s){
  const ox=Math.min(r.X,s.X)-Math.max(r.x,s.x);
  const oy=Math.min(r.Y,s.Y)-Math.max(r.y,s.y);
  if(ox>-4&&oy>-6)return 2800+(ox+4)*(oy+6);
  if(hit(r.a.u,r.a.v,r.tx,r.ty,s)||hit(s.a.u,s.a.v,s.tx,s.ty,r))return 1450;
  if(crossing(r,s))return 900;
  return 0
 }
 function give(a){
  const width=Math.ceil(a.text.length*size+(world?27:20)),options=[],seen=new Set();
  const propose=(cx,cy,bias)=>{
   const x=Math.round(Math.max(border,Math.min(w-width-border,cx-width/2)));
   const y=Math.round(Math.max(border,Math.min(h-height-border,cy-height/2)));
   const key=y*10000+x;
   if(seen.has(key))return;seen.add(key);
   const X=x+width,Y=y+height;
   const tx=Math.min(X-7,Math.max(x+7,a.u)),ty=Math.min(Y-5,Math.max(y+5,a.v));
   const length=Math.hypot(tx-a.u,ty-a.v);
   const r={a,x,y,X,Y,width,height,size,tx,ty};
   let cost=length+bias+Math.abs(cx-(x+width/2))*.15+Math.abs(cy-(y+height/2))*.15;
   for(const p of points){
    const dx=Math.max(x-p.u,p.u-X,0),dy=Math.max(y-p.v,p.v-Y,0);
    const d=Math.hypot(dx,dy);
    if(d<7)return;
    if(d<10)cost+=12;
    if(a!==p&&hit(a.u,a.v,tx,ty,{x:p.u-4,y:p.v-4,X:p.u+4,Y:p.v+4},1))cost+=310;
   }
   for(let i=1;i<routePoints.length;i++){
    const b=routePoints[i-1],c=routePoints[i];
    if(hit(b.u,b.v,c.u,c.v,r,3))cost+=102;
   }
   r.cost=cost;
   options.push(r)
  };
  for(const gap of [12,24,41,61,83,104,130,157]){
   for(const s of [-1,1]){
    for(const side of [0,.24,-.24,.48,-.48,.71,-.71,.98,-.98]){
     propose(a.u+width*side,a.v+s*(height/2+gap),(s>0?2:0)+Math.abs(side)*14)
    }
    if(gap<83)for(const side of [0,.45,-.45,1,-1])propose(a.u+s*(width/2+gap),a.v+height*side,5+Math.abs(side)*8);
   }
  }
  options.sort((l,r)=>l.cost-r.cost);
  if(!options.length)options.push({a,x:9,y:9,X:width+9,Y:height+9,width,height,size,tx:9,ty:9,cost:1e5});
  return options;
 }
 const choices=points.map(give);
 const density=a=>points.reduce((total,q)=>total+(q===a?0:100/Math.max(3,Math.hypot(q.u-a.u,q.v-a.v))),0);
 const rank=points.map((a,i)=>[i,density(a)+a.text.length*.17]);
 let seed=283;
 const random=()=>((seed=(seed*16807)%2147483647)/2147483647);
 let best=Infinity,solution;
 for(let round=0;round<14;round++){
  const order=rank.map(([i,d])=>[i,d+(round?random()*9:0)]).sort((l,r)=>r[1]-l[1]).map(([i])=>i);
  const chosen=[];
  for(let sweep=0;sweep<3;sweep++){
   for(const i of order){
    let score=Infinity,winner;
    for(const r of choices[i]){
     if(r.cost>=score)break;
     let c=r.cost;
     for(const s of chosen)if(s&&s.a!==r.a){c+=collision(r,s);if(c>=score)break}
     if(c<score){score=c;winner=r}
    }
    chosen[i]=winner
   }
   order.reverse()
  }
  let total=0,hard=0;
  for(const [i,r]of chosen.entries()){
   total+=r.cost;
   for(let j=0;j<i;j++)hard+=collision(r,chosen[j])
  }
  if(total+hard<best){solution=chosen;best=total+hard}
  if(!hard&&(round>=2||total<points.length*23))break;
 }
 return solution;
}
function drawMap(){
 const stage=$('#stage');if(!stage||route.name!=='map')return;
 const {geo,a,loc,from}=pageModel;
 const viewport=stage.clientWidth,h=stage.clientHeight;
 const w=a?.region==='至冬'?Math.max(482,viewport):viewport;
 stage.classList.toggle('pan',w!==viewport);
 $('#map-layer').style.width=w+'px';
 const points=a?a.places.map(p=>({...p,text:maxLabel[p.id]||p.name,href:toMap(a.region,p.id,from)})):
   geo.areas.map((q,i)=>({id:regions[i],name:q.region,text:q.region,x:mapCenters[i][0],y:mapCenters[i][1],href:toMap(q.region,'',from)}));
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
 const left=a?Math.min(...xs):-45, right=a?Math.max(...xs):1050,top=a?Math.min(...ys):0,base=a?Math.max(...ys):948;
 const scale=Math.min((w-(a?w<530?58:118:15))/(right-left),(h-(a?124:20))/(base-top));
 const cx=(left+right)/2,cy=(top+base)/2;
 const ux=x=>(x-cx)*scale+w/2,uy=y=>(y-cy)*scale+h/2;
 for(const point of points){point.u=ux(point.x);point.v=uy(point.y)}
 const anchorsOnRoute=a?.region==='枫丹'?[3301,3303,3511]:a?.line;
 const pts=a?anchorsOnRoute.map(id=>points.find(o=>o.id===id)):[];
 const labels=mapLabelsFor(points,w,h,!a,loc?[]:pts);
 const plate=`<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" class="plate-map" width="${w}" height="${h}" viewBox="${cx-w/(2*scale)} ${cy-h/(2*scale)} ${w/scale} ${h/scale}">${data.get('chart')}</svg>`;
 const follow=a&&!loc&&pts.length>1?`<polyline class="trip-border" points="${pts.map(o=>o.u+','+o.v).join(' ')}"/><polyline class="trip" points="${pts.map(o=>o.u+','+o.v).join(' ')}"/>`:'';
 const diagram=`<svg class="leaders" aria-hidden="true" width="${w}" height="${h}">${follow}${labels.map(({tx,ty,a:q})=>{
   return `<line x1="${tx}" y1="${ty}" x2="${q.u}" y2="${q.v}"/><circle class="${q.id===loc?.id?'current':''}" cx="${q.u}" cy="${q.v}" r="${!a?5:q.id===loc?.id?6:4}"/>`
 }).join('')}</svg>`;
 const anchors=labels.map(({x,y,width,height,size,a:q})=>`<a href="${esc(q.href)}" class="map-pin" aria-label="${esc(q.name)}" ${q.id===loc?.id?'aria-current="location"':''} style="width:${width}px;height:${height}px;font-size:${size}px;left:${x}px;top:${y}px">${esc(q.text)}</a>`).join('');
 const compass=a?'':`<div class="compass" aria-hidden="true"><small>北</small><svg viewBox="0 0 80 80" fill="none" stroke="currentColor"><circle cx="40" cy="40" r="26"/><circle cx="40" cy="40" r="22"/><path d="M4 40 34 34 40 2 46 34 76 40 46 46 40 78 34 46Z" fill="#fff5d6"/><path d="M4 40 34 34 40 40M40 2 46 34 40 40M76 40 46 46 40 40M40 78 34 46 40 40" fill="currentColor"/></svg></div>`;
 $('#map-layer').innerHTML=plate+diagram+anchors+compass;
 if(w>viewport){
  const pick=points.find(q=>q.id===loc?.id);
  const label=labels.find(l=>l.a.id===loc?.id);
  $('#map-frame').scrollLeft=pick?(pick.u+label.x+label.width/2)/2-viewport/2:0;
 }
}
let atlasObserver;
afterRender.map=(prev)=>{
 atlasObserver?.disconnect();
 if(!pageModel)return;
 drawMap();
 let w=$('#stage').clientWidth,h=$('#stage').clientHeight;
 atlasObserver=new ResizeObserver(()=>{
  const stage=$('#stage');if(!stage)return;
  if(w!==stage.clientWidth||h!==stage.clientHeight){w=stage.clientWidth;h=stage.clientHeight;drawMap()}
 });
 atlasObserver.observe($('#stage'));
 if(prev?.mapY)$('#map-scroll').scrollTop=prev.mapY;
};
