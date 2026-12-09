'use strict';
const K='skto_draw_v1',$=s=>document.querySelector(s);
let S;try{S=JSON.parse(localStorage.getItem(K))}catch(e){}
if(!S||!Array.isArray(S.comps))S={comps:[]};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){toast('Ошибка сохранения!')}};
const uid=()=>Math.random().toString(36).slice(2,10);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pl=(n,f)=>{const m=n%100,k=n%10;return n+' '+(m>10&&m<15?f[2]:k==1?f[0]:k>1&&k<5?f[1]:f[2])};
const DS=['100 м','300 м','500 м','1000 м','1500 м','3000 м','5000 м','10000 м','Масс-старт','Командный спринт','Командная гонка','Групповая гонка','Эстафета','Другая дистанция'];
const SPEC=['Масс-старт','Командный спринт','Командная гонка','Групповая гонка','Эстафета'];
const TL={pair:'Парный старт',quad:'Квартетный старт',mass:'Масс-старт',heat:'Забеги'};
const LN={'М':'Малая','Б':'Большая'};
const fd=(i,y)=>i?new Date(i+'T12:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long',...(y?{year:'numeric'}:{})}):'';
const dr=c=>c.start&&c.end&&c.start!==c.end?fd(c.start)+' – '+fd(c.end,1):fd(c.start||c.end,1);
const z=n=>String(n).padStart(2,'0');
const addD=(i,n)=>{const d=new Date(i+'T12:00');d.setDate(d.getDate()+n);return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())};
const todayIso=()=>{const d=new Date();return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())};
function toast(t){const e=$('#toast');e.textContent=t;e.className='show';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',2200)}
let V={s:'home',sel:new Set()};
const cp=()=>S.comps.find(c=>c.id===V.c);
const AN=(c,id)=>(c.athletes.find(a=>a.id===id)||{name:'?'}).name;
const sets=c=>c.days.flatMap(d=>d.sets.map(x=>({d,x})));
const fnd=()=>{const c=cp();for(const d of c.days)for(const x of d.sets)if(x.id===V.t)return{c,d,x}};
const prt=(x,id)=>x.parts.find(p=>p.aid===id);
const asg=(p,t)=>!!(t==='pair'?p.pair:t==='quad'?p.quad:t==='heat'?p.heat:(p.bib||p.reg));
const filled=x=>x.parts.filter(p=>asg(p,x.type)).length;
const lr=l=>l==='М'?0:l==='Б'?1:2;
const nn=v=>parseInt(v)||1e9;
const sk=(p,t)=>t==='quad'?[nn(p.quad),nn(p.half),lr(p.lane)]:t==='pair'?[nn(p.pair),lr(p.lane)]:t==='heat'?[nn(p.heat),0]:[nn(p.bib),0];
const cmp=(a,b,t)=>{const A=sk(a,t),B=sk(b,t);for(let i=0;i<A.length;i++)if(A[i]!==B[i])return A[i]-B[i];return 0};
const newPart=aid=>({aid,pair:'',quad:'',half:'',lane:'',heat:'',bib:'',reg:false,info:'',adm:false});
const kindOf=d=>d==='Масс-старт'?'mass':SPEC.includes(d)?'heat':null;

/* ---------- screens ---------- */
const hd=(t,sub,back,ex='')=>`<header>${back?'<button class=ib data-a=back>‹</button>':''}<div class=ht><h1>${esc(t)}</h1>${sub?'<small>'+esc(sub)+'</small>':''}</div>${ex}</header>`;
const Scr={
home:()=>hd('СКТО | Жеребьёвка','Быстрый контроль стартов')+`<main>`+(S.comps.length?S.comps.map(c=>`<section class=card><h3>${esc(c.name)}</h3><p class=mu>${dr(c)}</p><p class=mu>${pl(c.days.length,['день','дня','дней'])} · ${pl(c.athletes.length,['спортсмен','спортсмена','спортсменов'])} · ${pl(c.days.reduce((s,d)=>s+d.sets.length,0),['подборка','подборки','подборок'])}</p><div class=r><button class="b pri" data-a=open data-id=${c.id}>Открыть</button><button class=b data-a=delc data-id=${c.id}>Удалить</button></div></section>`).join(''):'<p class=mu style="margin:20px 0">Пока нет соревнований</p>')+`<button class="b pri big" data-a=newc>＋ Создать соревнование</button><section class=card><h3>Данные</h3><p class="mu small">Всё хранится на этом устройстве. Делайте резервную копию.</p><div class=r><button class=b data-a=bk>Резервная копия</button><button class=b data-a=rs>Восстановить</button></div><input type=file id=rf accept=".json,application/json" hidden></section><p class="mu small">Личный инструмент тренера. Не является официальным протоколом судейской коллегии.</p></main>`,
newc:()=>hd('Новое соревнование','',1)+`<main><label class=lb>Название (обязательно)</label><input data-nc=name value="${esc(V.nc.name)}" placeholder="Кубок Коломенского Кремля"><label class=lb>Дата начала</label><input type=date data-nc=start value="${V.nc.start}"><label class=lb>Дата окончания</label><input type=date data-nc=end value="${V.nc.end}"><p class="mu small" style="margin:10px 0">Дни создадутся по диапазону дат, их можно изменить.</p><button class="b pri big" data-a=mkc>Создать</button></main>`,
comp(){const c=cp();return hd(c.name,dr(c),1,'<button class=ib data-a=ren>✎</button>')+`<main><div class=r style="margin:0 0 12px"><button class=b data-a=ath>Спортсмены (${c.athletes.length})</button><button class=b data-a=today>Мои сегодня</button><button class=b data-a=find>Поиск</button></div>`+c.days.map((d,i)=>`<section class=card><div class=dh><b>День ${i+1}</b><input type=date data-dd=${d.id} value="${d.date}"><button class="b sm" data-a=delday data-id=${d.id}>✕</button></div>`+d.sets.map(x=>`<div class=item><span><b>${esc(x.dist)}</b>${x.name?' · '+esc(x.name):''}<br><small>${TL[x.type]} · ${x.parts.length} чел. · заполнено ${filled(x)}</small></span><button class="b sm pri" data-a=opset data-id=${x.id}>Открыть</button><button class="b sm" data-a=delset data-id=${x.id}>✕</button></div>`).join('')+`<button class="b big" style="margin:10px 0 0;min-height:48px" data-a=news data-id=${d.id}>＋ Новая подборка</button></section>`).join('')+`<button class=b style="width:100%" data-a=adday>＋ Добавить день</button></main>`},
ath(){const c=cp();return hd('Спортсмены',c.name,1)+`<main><div class=dh><input id=na placeholder="ФИО нового спортсмена"><button class="b pri" data-a=athadd>＋</button></div><label class=lb>Поиск по фамилии</label><input data-q=ath placeholder="Поиск"><p class="mu small" style="margin:8px 0">★ — мои спортсмены (для экрана «Мои сегодня»)</p><div id=al>${c.athletes.map(a=>`<div class="item arow" data-n="${esc(a.name.toLowerCase())}"><button class="b sm ${a.mine?'pri':''}" data-a=athmine data-id=${a.id}>★</button><span>${esc(a.name)}</span><button class="b sm" data-a=athedit data-id=${a.id}>✎</button><button class="b sm" data-a=athdel data-id=${a.id}>✕</button></div>`).join('')}</div></main>`},
new(){const c=cp(),n=V.n,k=kindOf(n.dist),std=n.dist&&!k;return hd(n.edit?'Состав подборки':'Новая подборка',c.name,1)+`<main>`+(n.edit?'':`<label class=lb>Дистанция</label><div class=grid>${DS.map((d,i)=>`<button class="b ${n.dist===d?'on':''}" data-a=dist data-v=${i}>${d}</button>`).join('')}</div>`+(n.dist==='Другая дистанция'?`<label class=lb>Название дистанции</label><input data-n=other value="${esc(n.other)}">`:'')+(std?`<label class=lb>Вид старта</label><div class=seg><button class="${n.type==='pair'?'on':''}" data-a=ntype data-v=pair>Парный</button><button class="${n.type==='quad'?'on':''}" data-a=ntype data-v=quad>Квартетный</button>${n.dist==='Другая дистанция'?`<button class="${n.type==='heat'?'on':''}" data-a=ntype data-v=heat>Забег</button>`:''}</div>`:'')+`<label class=lb>Название подборки (необязательно)</label><input data-n=name value="${esc(n.name)}" placeholder="Например: юниоры">`)+`<label class=lb>Состав (выбрано ${n.sel.size})</label><select data-c=src><option value="">Взять состав из подборки…</option>${sets(c).filter(s=>s.x.id!==n.edit).map(s=>`<option value=${s.x.id}>День ${c.days.indexOf(s.d)+1} — ${esc(s.x.dist)} (${s.x.parts.length})</option>`).join('')}</select><div class=r><button class="b sm" data-a=prev>Как в предыдущей</button><button class="b sm" data-a=all>Все</button><button class="b sm" data-a=none>Очистить</button></div><div class=dh style="margin-top:10px"><input id=na placeholder="Добавить нового спортсмена"><button class="b pri sm" data-a=addn>＋</button></div><input data-q=new placeholder="Поиск по фамилии" style="margin:10px 0"><div>${c.athletes.map(a=>`<label class=chk data-n="${esc(a.name.toLowerCase())}"><input type=checkbox data-a=tg data-id=${a.id} ${n.sel.has(a.id)?'checked':''}>${esc(a.name)}</label>`).join('')}</div><div class=bar><button class="b pri" style="flex:1;min-height:52px;font-size:17px" data-a=cont>Продолжить</button></div></main>`},
set(){const{c,d,x}=fnd(),t=x.type,std=!SPEC.includes(x.dist),adm=V.mode==='adm';let l=x.parts.slice();if(V.sort==='start')l.sort((a,b)=>cmp(a,b,t));
return hd(x.dist+(x.name?' · '+x.name:''),`${c.name} · День ${c.days.indexOf(d)+1}`,1,'<button class="b sm" data-a=editset>Состав</button>')+`<main><div class=stat id=cnt></div><div class=tabs><button class="b ${adm?'':'on'}" data-a=mode data-v=draw>Жеребьёвка</button><button class="b ${adm?'on':''}" data-a=mode data-v=adm>Допуск</button></div>`+(std&&!adm?`<div class=seg style="margin-bottom:10px">${['pair','quad','heat'].map(k=>`<button style="flex:1" class="${t===k?'on':''}" data-a=stype data-v=${k}>${k==='pair'?'Парный':k==='quad'?'Квартетный':'Забег'}</button>`).join('')}</div>`:'')+`<div class=dh style="margin-bottom:10px"><input data-q=set placeholder="Поиск по фамилии"><button class="b sm ${V.sort==='start'?'pri':''}" data-a=sort>${V.sort==='start'?'По стартам':'По списку'}</button></div>`+l.map(p=>row(c,x,p)).join('')+`<div class=bar><button class=b data-a=copy>Копировать</button><button class=b data-a=img>Фото</button><button class=b data-a=pdf>PDF</button><button class=b data-a=cards>Карточки</button></div><p class="mu small" style="text-align:center">${V.sel.size?'Экспорт: выбрано '+V.sel.size:'Экспорт: все спортсмены (отметьте ☑ для выбора)'}</p></main>`},
today(){const c=cp();if(!V.day)V.day=(c.days.find(d=>d.date===todayIso())||c.days[0]||{}).id;const d=c.days.find(x=>x.id===V.day);return hd('Мои спортсмены сегодня',c.name,1,'<button class="b sm" data-a=ctoday>Копировать</button>')+`<main><div class=r style="margin:0 0 10px">${c.days.map((y,i)=>`<button class="b sm ${y.id===V.day?'pri':''}" data-a=tday data-id=${y.id}>День ${i+1}</button>`).join('')}</div>${d?`<p class=mu>${fd(d.date,1)}</p>`:''}<div class=card>${todayHtml()}</div><p class="mu small">Время старта не указывается: порядок по дистанциям и номерам. Отметьте ★ в списке спортсменов.</p></main>`},
find:()=>hd('Поиск спортсмена',cp().name,1)+`<main><input data-q=find id=fq placeholder="Фамилия" value="${esc(V.fq||'')}"><div id=fr style="margin-top:10px">${findHtml()}</div></main>`
};
const dayN=(c,d)=>'День '+(c.days.indexOf(d)+1);
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function ds(p,x){const a=[];if(x.type==='pair'){p.pair&&a.push('пара '+p.pair)}else if(x.type==='quad'){p.quad&&a.push('квартет '+p.quad);p.half&&a.push(p.half==='1'?'первая пара':'вторая пара')}else if(x.type==='heat'){p.heat&&a.push('забег '+p.heat);p.info&&a.push(p.info)}else{p.bib&&a.push('№ '+p.bib);a.push('заявлен')}
if(x.type==='pair'||x.type==='quad')p.lane&&a.push(p.lane==='М'?'малая дорожка':'большая дорожка');return a}
function todayHtml(){const c=cp(),d=c.days.find(x=>x.id===V.day);if(!d)return'<p class=mu>Нет дней</p>';let h='';
for(const x of d.sets){const l=x.parts.filter(p=>(ath(c,p.aid)||{}).mine&&asg(p,x.type)).sort((a,b)=>cmp(a,b,x.type));if(l.length)h+=`<p class=res><b>${esc(x.dist)}</b>${x.name?' · '+esc(x.name):''}</p>`+l.map(p=>`<p>• ${esc(AN(c,p.aid))} — ${esc(ds(p,x).join(', '))}</p>`).join('')}
return h||'<p class=mu>Нет стартов у отмеченных ★ спортсменов</p>'}
const ath=(c,id)=>c.athletes.find(a=>a.id===id);
function findHtml(){const c=cp(),q=(V.fq||'').trim().toLowerCase();if(!q)return'<p class=mu>Введите фамилию</p>';let h='';
for(const a of c.athletes.filter(a=>a.name.toLowerCase().includes(q))){h+=`<p class=res><b>${esc(a.name)}</b></p>`;let k=0;for(const d of c.days)for(const x of d.sets){const p=prt(x,a.id);if(p){k++;h+=`<p>${dayN(c,d)}${d.date?' ('+fd(d.date)+')':''} · ${esc(x.dist)} — ${esc(ds(p,x).join(', ')||'в составе, жеребьёвка не заполнена')}</p>`}}if(!k)h+='<p class=mu>Стартов нет</p>'}
return h||'<p class=mu>Не найдено</p>'}
function row(c,x,p){const t=x.type,nm=AN(c,p.aid);let h='';
if(V.mode==='adm'){h=asg(p,t)?'<span class=tag>✓ внесён в жеребьёвку</span>':`<label class=adm><input type=checkbox data-a=adm data-id=${p.aid} ${p.adm?'checked':''}> Допущен</label>`}
else{const num=(f,l)=>`<label class=f>${l}<input type=number inputmode=numeric min=1 data-f=${f} data-id=${p.aid} value="${esc(p[f])}"></label>`;
const seg=(f,v)=>`<div class=seg>${v.map(([k,l])=>`<button class="${p[f]===k?'on':''}" data-a=seg data-k=${f} data-v=${k} data-id=${p.aid}>${l}</button>`).join('')}</div>`;
const lane=seg('lane',[['М','Малая'],['Б','Большая']]);
h=t==='pair'?num('pair','№ пары')+lane:t==='quad'?num('quad','№ квартета')+seg('half',[['1','1-я пара'],['2','2-я пара']])+lane:t==='heat'?num('heat','№ забега')+`<input class=txt data-f=info data-id=${p.aid} placeholder="Команда / доп. инфо" value="${esc(p.info)}">`:num('bib','Номер')+`<button class="reg ${p.reg?'on':''}" data-a=reg data-id=${p.aid}>Заявлен</button>`}
return`<div class=row data-n="${esc(nm.toLowerCase())}"><div class=top><label class=sl><input type=checkbox data-a=sel data-id=${p.aid} ${V.sel.has(p.aid)?'checked':''}></label><b>${esc(nm)}</b></div><div class=ctl>${h}</div></div>`}
function cnt(){if(V.s!=='set')return;const{x}=fnd(),e=$('#cnt');if(!e)return;const n=x.parts.length;
if(V.mode==='adm'){const ok=x.parts.filter(p=>asg(p,x.type)||p.adm).length;e.innerHTML=`<div><b>${n}</b>всего</div><div><b>${ok}</b>допущено</div><div><b>${n-ok}</b>не отмечено</div>`}
else e.innerHTML=`<div><b>${n}</b>спортсменов</div><div><b>${filled(x)}</b>заполнено</div><div><b>${n-filled(x)}</b>осталось</div>`}
function R(keep){const y=scrollY;$('#app').innerHTML=Scr[V.s]();cnt();scrollTo(0,keep?y:0)}
const go=(s,o={})=>{Object.assign(V,o,{s});R()};

/* ---------- export ---------- */
function mk(c,d,x,ps){const t=x.type,L=[{k:'t',t:'СКТО | СТАРТОВЫЙ ЛИСТ'},{k:'s',t:c.name},{k:'s',t:`${dayN(c,d)} — ${x.dist}${x.name?' ('+x.name+')':''}`},{k:'m',t:TL[t]}];
const as=ps.filter(p=>asg(p,t)).sort((a,b)=>cmp(a,b,t)),un=ps.filter(p=>!asg(p,t));let g=null,h=null;
for(const p of as){const nm=AN(c,p.aid);let lab='';
if(t==='quad'){if(g!==p.quad){g=p.quad;h=null;L.push({k:'g',t:'КВАРТЕТ № '+p.quad})}if(h!==p.half){h=p.half;L.push({k:'h',t:p.half==='2'?'Вторая пара:':p.half==='1'?'Первая пара:':'Пара не указана:'})}lab=LN[p.lane]||'—'}
else if(t==='pair'){if(g!==p.pair){g=p.pair;L.push({k:'g',t:'ПАРА № '+p.pair})}lab=LN[p.lane]||'—'}
else if(t==='heat'){if(g!==p.heat){g=p.heat;L.push({k:'g',t:'ЗАБЕГ № '+p.heat})}}
else lab=p.bib?'№ '+p.bib:'Заявлен';
L.push({k:'r',l:lab,t:nm+(t==='heat'&&p.info?' — '+p.info:'')})}
if(un.length){L.push({k:'g',t:'НЕ РАСПРЕДЕЛЕНЫ'});un.forEach(p=>L.push({k:'r',l:'',t:AN(c,p.aid)}))}return L}
const toText=L=>L.map(r=>r.k==='t'?r.t+'\n':r.k==='g'||r.k==='h'?'\n'+r.t:r.k==='r'?(r.l?r.l+' — ':'')+r.t:r.t).join('\n').trim();
const FF='"Segoe UI",Roboto,Arial,sans-serif';
function paint(L,light,H){const W=1080,P=60,pages=[],C=light?{bg:'#fff',tx:'#101114',mu:'#555',bd:'#ccc'}:{bg:'#101114',tx:'#F7F7F7',mu:'#C0C5CB',bd:'#3a3c42'},RD='#D71920';let cv,g,y;
const np=()=>{cv=document.createElement('canvas');cv.width=W;cv.height=H;g=cv.getContext('2d');g.fillStyle=C.bg;g.fillRect(0,0,W,H);g.fillStyle=RD;g.fillRect(0,0,W,16);y=P+16;pages.push(cv)};
const fit=(t,sz,w,col,x0)=>{let s=sz;g.font=`700 ${s}px ${FF}`;while(g.measureText(t).width>w&&s>20){s-=2;g.font=`700 ${s}px ${FF}`}g.fillStyle=col;g.textBaseline='alphabetic';g.fillText(t,x0,y)};
const hh={t:90,s:62,m:58,g:90,h:62,r:70},lc=L.some(r=>r.l);np();
L.forEach((r,i)=>{let need=hh[r.k];if(r.k==='g'||r.k==='h')need+=70;if(y+need>H-P-30)np();
if(r.k==='t'){y+=52;fit(r.t,54,W-2*P,RD,P);y+=22}
else if(r.k==='s'){y+=42;fit(r.t,44,W-2*P,C.tx,P);y+=14}
else if(r.k==='m'){y+=36;g.font=`500 34px ${FF}`;g.fillStyle=C.mu;g.fillText(r.t,P,y);y+=20}
else if(r.k==='g'){y+=34;g.fillStyle=RD;g.fillRect(P,y-4,W-2*P,3);y+=44;fit(r.t,46,W-2*P,C.tx,P);y+=12}
else if(r.k==='h'){y+=40;fit(r.t,36,W-2*P,C.mu,P);y+=14}
else{y+=48;const x0=lc?P+250:P+20;if(r.l){g.font=`500 34px ${FF}`;g.fillStyle=C.mu;g.fillText(r.l,P+20,y)}fit(r.t,42,W-x0-P,C.tx,x0);y+=18}});
pages.forEach((c,i)=>{const q=c.getContext('2d');q.font=`500 24px ${FF}`;q.fillStyle=C.mu;q.fillText('Личная запись тренера · не официальный протокол'+(pages.length>1?` · стр. ${i+1}/${pages.length}`:''),P,H-30)});return pages}
function cardCv(c,d,x,p){const cv=document.createElement('canvas');cv.width=1080;cv.height=1350;const g=cv.getContext('2d');g.fillStyle='#101114';g.fillRect(0,0,1080,1350);g.fillStyle='#D71920';g.fillRect(0,0,1080,18);
let y=0;const tx=(t,sz,col,w=700,x0=70)=>{let s=sz;g.font=`${w} ${s}px ${FF}`;while(g.measureText(t).width>940-(x0-70)&&s>24){s-=2;g.font=`${w} ${s}px ${FF}`}g.fillStyle=col;g.fillText(t,x0,y)};
y=120;tx('СКТО | СТАРТОВАЯ КАРТОЧКА',40,'#D71920');y=200;tx(c.name,50,'#F7F7F7');y=265;tx(`${dayN(c,d)}${d.date?' · '+fd(d.date,1):''}`,36,'#C0C5CB',500);y=345;tx(x.dist+(x.name?' · '+x.name:''),58,'#F7F7F7');
y=470;tx(AN(c,p.aid),72,'#F7F7F7');g.fillStyle='#C0C5CB';g.fillRect(70,500,940,3);
const it=ds(p,x).map(cap);if(!it.length)it.push('Жеребьёвка не заполнена');it.slice(0,5).forEach((s,i)=>{const yy=560+i*120;g.fillStyle='#202024';g.fillRect(70,yy,940,96);g.fillStyle='#D71920';g.fillRect(70,yy,12,96);y=yy+66;tx(s,48,'#F7F7F7',700,110)});
y=1300;g.font=`500 24px ${FF}`;g.fillStyle='#C0C5CB';g.fillText('Личная запись тренера · не официальный протокол',70,y);return cv}
const blob=(c,t='image/png')=>new Promise(r=>c.toBlob(r,t));
async function out(bl,names){const fs=bl.map((b,i)=>new File([b],names[i],{type:b.type}));
if(navigator.canShare&&navigator.canShare({files:fs})){try{await navigator.share({files:fs});return}catch(e){if(e.name==='AbortError')return}}
fs.forEach((f,i)=>setTimeout(()=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()},i*400))}
async function mkpdf(cvs){const enc=new TextEncoder(),ch=[],off=[];let len=0;const w=d=>{if(typeof d==='string')d=enc.encode(d);ch.push(d);len+=d.length},n=cvs.length,jp=[];
for(const c of cvs)jp.push(new Uint8Array(await(await blob(c,'image/jpeg')).arrayBuffer()));
const o=(i,s)=>{off[i]=len;w(i+' 0 obj\n'+s+'\nendobj\n')};w('%PDF-1.4\n');o(1,'<</Type/Catalog/Pages 2 0 R>>');
o(2,`<</Type/Pages/Count ${n}/Kids[${cvs.map((_,i)=>(3+3*i)+' 0 R').join(' ')}]>>`);
cvs.forEach((c,i)=>{const p=3+3*i,W=595,H=Math.round(595*c.height/c.width),ct=`q ${W} 0 0 ${H} 0 0 cm /I Do Q`;
o(p,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Contents ${p+1} 0 R/Resources<</XObject<</I ${p+2} 0 R>>>>>>`);
o(p+1,`<</Length ${ct.length}>>\nstream\n${ct}\nendstream`);off[p+2]=len;
w(`${p+2} 0 obj\n<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jp[i].length}>>\nstream\n`);w(jp[i]);w('\nendstream\nendobj\n')});
const N=3+3*n,xr=len;let x='xref\n0 '+N+'\n0000000000 65535 f \n';for(let i=1;i<N;i++)x+=String(off[i]).padStart(10,'0')+' 00000 n \n';
w(x+`trailer\n<</Size ${N}/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF`);return new Blob(ch,{type:'application/pdf'})}
async function copyT(t){try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove()}toast('Скопировано')}
const slug=s=>s.replace(/[^\wа-яё]+/gi,'_').slice(0,40);
function expParts(x){const ids=V.sel.size?[...V.sel]:x.parts.map(p=>p.aid);return x.parts.filter(p=>ids.includes(p.aid))}

/* ---------- actions ---------- */
const back={newc:'home',comp:'home',new:'comp',set:'comp',today:'comp',find:'comp'};
const A={
back(){if(V.s==='ath')go(V.from==='new'?'new':'comp');else go(back[V.s]||'home')},
open(id){go('comp',{c:id})},
delc(id){const c=S.comps.find(c=>c.id===id);if(confirm(`Удалить «${c.name}» вместе с днями, подборками и списком спортсменов? Это нельзя отменить.`)){S.comps=S.comps.filter(x=>x!==c);save();R()}},
newc(){V.nc={name:'',start:'',end:''};go('newc')},
mkc(){const n=V.nc;if(!n.name.trim())return toast('Введите название');const days=[];let s=n.start||n.end||'',e=n.end||s;if(e<s)e=s;
if(s){for(let d=s,i=0;d<=e&&i<31;d=addD(d,1),i++)days.push({id:uid(),date:d,sets:[]})}else days.push({id:uid(),date:'',sets:[]});
const c={id:uid(),name:n.name.trim(),start:n.start||n.end||'',end:e,days,athletes:[]};S.comps.unshift(c);save();go('comp',{c:c.id})},
bk(){const b=new Blob([JSON.stringify(S,null,1)],{type:'application/json'});out([b],[`skto-zherebevka-${todayIso()}.json`])},
rs(){$('#rf').click()},
ren(){const c=cp(),n=prompt('Название соревнования',c.name);if(n&&n.trim()){c.name=n.trim();save();R()}},
adday(){const c=cp(),l=c.days[c.days.length-1];c.days.push({id:uid(),date:l&&l.date?addD(l.date,1):'',sets:[]});save();R(1)},
delday(id){const c=cp(),d=c.days.find(d=>d.id===id);if(confirm(d.sets.length?`Удалить день и ${pl(d.sets.length,['подборку','подборки','подборок'])}?`:'Удалить день?')){c.days=c.days.filter(x=>x!==d);save();R(1)}},
delset(id){const c=cp();for(const d of c.days){const x=d.sets.find(s=>s.id===id);if(x&&confirm(`Удалить подборку «${x.dist}» с данными жеребьёвки?`)){d.sets=d.sets.filter(s=>s!==x);save();R(1)}}},
opset(id){V.mode='draw';V.sort='orig';V.sel=new Set();go('set',{t:id})},
news(id){V.nd=id;V.n={dist:'',other:'',name:'',type:'pair',sel:new Set(),edit:null};go('new')},
editset(){const{x}=fnd();V.n={dist:x.dist,other:'',name:x.name,type:x.type,sel:new Set(x.parts.map(p=>p.aid)),edit:x.id};go('new')},
dist(v){V.n.dist=DS[v];const k=kindOf(V.n.dist);V.n.type=k||(V.n.type==='mass'?'pair':V.n.type);R(1)},
ntype(v){V.n.type=v;R(1)},
prev(){const c=cp(),l=sets(c).filter(s=>s.x.id!==V.n.edit);if(!l.length)return toast('Подборок пока нет');V.n.sel=new Set(l[l.length-1].x.parts.map(p=>p.aid));R(1)},
all(){V.n.sel=new Set(cp().athletes.map(a=>a.id));R(1)},none(){V.n.sel=new Set();R(1)},
tg(id,e){e.checked?V.n.sel.add(id):V.n.sel.delete(id);document.querySelector('.lb:last-of-type');},
addn(){const v=$('#na').value.trim();if(!v)return;const c=cp(),a={id:uid(),name:v,mine:false};c.athletes.push(a);V.n.sel.add(a.id);save();R(1)},
cont(){const c=cp(),n=V.n;if(!n.edit&&!n.dist)return toast('Выберите дистанцию');if(!n.sel.size)return toast('Выберите спортсменов');
const ids=c.athletes.filter(a=>n.sel.has(a.id)).map(a=>a.id);
if(n.edit){const{x}=Object.assign({},sets(c).find(s=>s.x.id===n.edit));x.parts=ids.map(id=>prt(x,id)||newPart(id));save();V.t=n.edit;V.mode='draw';V.sort='orig';V.sel=new Set();return go('set')}
const dist=n.dist==='Другая дистанция'?(n.other.trim()||n.dist):n.dist,x={id:uid(),name:n.name.trim(),dist,type:kindOf(dist)||n.type,parts:ids.map(newPart)};
c.days.find(d=>d.id===V.nd).sets.push(x);save();V.t=x.id;V.mode='draw';V.sort='orig';V.sel=new Set();go('set')},
mode(v){V.mode=v;R()},sort(){V.sort=V.sort==='start'?'orig':'start';R()},
stype(v){fnd().x.type=v;save();R(1)},
sel(id,e){e.checked?V.sel.add(id):V.sel.delete(id);R(1)},
seg(id,e,b){const{x}=fnd(),p=prt(x,id),k=b.dataset.k,v=b.dataset.v;p[k]=p[k]===v?'':v;save();b.parentNode.querySelectorAll('button').forEach(o=>o.classList.toggle('on',p[k]&&o.dataset.v===p[k]));cnt();
if(k==='lane'&&p[k])nextF(b.closest('.row'))},
reg(id,e,b){const p=prt(fnd().x,id);p.reg=!p.reg;save();b.classList.toggle('on',p.reg);cnt()},
adm(id,e){prt(fnd().x,id).adm=e.checked;save();cnt()},
copy(){const{c,d,x}=fnd();copyT(toText(mk(c,d,x,expParts(x))))},
async img(){const{c,d,x}=fnd(),p=paint(mk(c,d,x,expParts(x)),false,1920);await out(await Promise.all(p.map(v=>blob(v))),p.map((_,i)=>`${slug(x.dist)}_${i+1}.png`))},
async pdf(){const{c,d,x}=fnd(),p=paint(mk(c,d,x,expParts(x)),true,1528);await out([await mkpdf(p)],[`${slug(c.name)}_${slug(x.dist)}.pdf`])},
async cards(){const{c,d,x}=fnd();if(!V.sel.size)return toast('Отметьте ☑ спортсменов для карточек');const ps=expParts(x);
await out(await Promise.all(ps.map(p=>blob(cardCv(c,d,x,p)))),ps.map(p=>slug(AN(c,p.aid))+'_'+slug(x.dist)+'.png'))},
ath(){V.from=V.s;go('ath')},today(){V.day=null;go('today')},find(){V.fq='';go('find')},
tday(id){V.day=id;R()},ctoday(){const c=cp(),d=c.days.find(x=>x.id===V.day);copyT(`СКТО | МОИ СПОРТСМЕНЫ\n${c.name}\n${d?dayN(c,d)+' · '+fd(d.date,1):''}\n\n`+todayHtml().replace(/<p class=res><b>(.*?)<\/b>(.*?)<\/p>/g,'\n$1$2\n').replace(/<p>(.*?)<\/p>/g,'$1\n').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&'))},
athadd(){const v=$('#na').value.trim();if(!v)return;cp().athletes.push({id:uid(),name:v,mine:false});save();R(1)},
athmine(id){const a=ath(cp(),id);a.mine=!a.mine;save();R(1)},
athedit(id){const a=ath(cp(),id),n=prompt('ФИО',a.name);if(n&&n.trim()){a.name=n.trim();save();R(1)}},
athdel(id){const c=cp(),a=ath(c,id);if(confirm(`Удалить «${a.name}» из списка соревнования и из всех подборок?`)){c.athletes=c.athletes.filter(x=>x!==a);sets(c).forEach(s=>s.x.parts=s.x.parts.filter(p=>p.aid!==id));save();R(1)}}
};
function nextF(r){const rows=[...document.querySelectorAll('.row')].filter(x=>x.style.display!=='none'),i=rows.indexOf(r),f=rows[i+1]&&rows[i+1].querySelector('input[type=number]');if(f){f.focus();f.scrollIntoView({block:'center',behavior:'smooth'})}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const f=A[b.dataset.a];if(f)f(b.dataset.id||b.dataset.v,e.target.type==='checkbox'?e.target:b,b)});
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;
if(d.f&&V.s==='set'){prt(fnd().x,d.id)[d.f]=t.value;save();cnt()}
else if(d.n!==undefined&&t.tagName==='INPUT'&&!d.q)V.n[d.n]=t.value;
else if(d.nc)V.nc[d.nc]=t.value;
else if(d.dd){cp().days.find(x=>x.id===d.dd).date=t.value;save()}
else if(d.q==='find'){V.fq=t.value;$('#fr').innerHTML=findHtml()}
else if(d.q){const q=t.value.toLowerCase().trim();document.querySelectorAll('.row,.chk,.arow').forEach(r=>r.style.display=r.dataset.n.includes(q)?'':'none')}});
document.addEventListener('change',e=>{const t=e.target;
if(t.dataset.c==='src'&&t.value){const x=sets(cp()).find(s=>s.x.id===t.value).x;V.n.sel=new Set(x.parts.map(p=>p.aid));R(1)}
else if(t.id==='rf'&&t.files[0]){const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(r.result);if(!Array.isArray(o.comps))throw 0;if(confirm(`Восстановить ${pl(o.comps.length,['соревнование','соревнования','соревнований'])}? Текущие данные будут заменены.`)){S=o;save();R();toast('Данные восстановлены')}}catch(x){toast('Неверный файл копии')}};r.readAsText(t.files[0])}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.f&&V.s==='set'){e.preventDefault();nextF(e.target.closest('.row'))}});
R();
