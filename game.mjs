import {source,lengthOfRun,run,step,forecast,parts,spec,demand,take,order,limit,coord} from './engine.mjs'
import {logo,station,piping,dial} from './art.mjs'
const root=document.querySelector('main'),modal=document.querySelector('dialog')
const fresh=()=>run(Math.floor(Math.random()*2**32))
let zoom=false
let g,save=true,best=0,sel=86,undo=[],frames
try{
 const data=JSON.parse(localStorage.getItem('cc02'))
 g=data?.g;best=data?.best||0;undo=data?.undo||[]
}catch{save=false}
g??=fresh()
const btn=(action,label,cls='',disabled=false)=>`<button data-act="${action}" class="${cls}" ${disabled?'disabled':''}>${label}</button>`
const act=(a,t,c='',off=false)=>btn(a,t,c,off||!g.actions)
const range=d=>d.low?d.low+'–'+d.high:'Shut'
const caption=(a,b)=>`<div class="pair"><small>${a}</small><strong>${b}</strong></div>`
const badge={heater:'H',cooler:'R',tank:'T',relief:'V'}
function board(f){
 let html=''
 for(let i=0;i<g.rows*10;i++){
  const p=g.pipes[i],job=g.jobs.findIndex(j=>j.pos===i)
  const label=job>=0?spec(g.jobs[job].id)[0]:i===source?'Boiler':p?.broken?'Burst':p?'Pipe':'Build'
  const warning=f.danger.includes(i)||job>=0&&!f.deliveries[job].ok
  const icon=job>=0?station(g.jobs[job].id):i===source?station():p?piping(p,f.links.has(i),f.load[i]):''
  const location=i<10?String.fromCharCode(65+i):i%10===0&&i!==source?1+Math.floor(i/10):''
  const flag=p?.scale?'S':p?.part?badge[p.part]:i===g.scalePos?'◷':''
  html+=`<button class="tile ${i===sel?'selected':''} ${warning?'alert':''} ${p?.stress?'strained':''}" aria-label="${coord(i)} ${label}" data-act="select:${i}">${icon|| (location?`<span class="axis">${location}</span>`:'')}${flag?`<i class="${p?.off?'muted':''}">${flag}</i>`:''}${p?.stress?`<em>${'•'.repeat(p.stress)}</em>`:''}</button>`
 }
 return html
}
function panel(f){
 const p=g.pipes[sel],job=g.jobs.find(j=>j.pos===sel)
 if(sel===source)return `<h3>Boiler · A5</h3><p>Output moves up to 3 toward your fire setting after each turn. Higher fire makes hotter steam.</p><div class="flex">${[4,7,10,13,16,19,22].map(n=>act('fire:'+n,n,n===g.fire?'gold':'',n===g.fire)).join('')}</div>${act('vent',g.vent?'Vent armed':'Vent up to 8 after delivery','wide',g.vent)}`
 if(job){
  const d=f.deliveries[g.jobs.indexOf(job)]
  return `<h3>${spec(job.id)[0]} · ${coord(sel)}</h3>
  ${job.id===2?'<p>Trains alternate · cool 90–130° then hot 140–215°. Toggle a reheater on the final branch.</p>':''}
  <p>Needs ${range(d)} at ${d.min}–${d.max}° · £${d.pay} per delivery. ${f.links.has(sel)?'Inlet '+d.heat+'°':'No connection'}</p>
  <small>Valve · ${job.auto?'Automatic':job.valve}</small><div class="flex">${Array.from({length:8},(_,n)=>act('valve:'+n,n,n===job.valve&&!job.auto?'gold':'',job.auto||n===job.valve)).join('')}</div>
  ${act('auto',job.auto?'Recover governor':'Fit governor · '+g.bag.governor+' left','wide',!job.auto&&!g.bag.governor)}`
 }
 const fit=Object.keys(badge).filter(key=>g.bag[key])
 return `<h3>${coord(sel)} · ${p?(p.broken?'Rupture':p.steel?'Steel':'Copper'):'Empty site'} ${p?.scale?' · Scale':''}</h3>
 ${p?.broken?act('repair','Repair pipe','gold wide'):`
 ${p?`<p>${f.links.has(sel)?(f.load[sel]||0)+' flow + '+f.overflow+' excess / '+limit(p)+' limit · '+f.temp[sel]+'°':'Disconnected'} · Stress ${p.stress}/3</p>
 <div class="flex">${act('rotate','↻ Rotate','',p.p===15)}${p.scale?act('clean','Clear scale','gold'):''}${!p.steel?act('steel','Steel ×'+g.bag.steel,'',!g.bag.steel):''}</div>`:''}
 <details ${!p?'open':''}><summary>Lay or reshape pipe</summary><div class="flex shapes">${[10,5,3,6,12,9,7,14,13,11,15].map(n=>act('lay:'+n,piping({p:n},false,false),'',n===p?.p)).join('')}</div></details>
 ${p?.part?`<p>${parts[p.part].join(' · ')}</p><div class="flex">${['heater','cooler'].includes(p.part)?act('switch',p.off?'Enable':'Disable'):''}${act('remove','Recover')}</div>`:p&&fit.length?`<small>Install fitting</small><div class="flex">${fit.map(k=>act('fit:'+k,parts[k][0]+' ×'+g.bag[k])).join('')}</div>`:''}`}`
}
function ledger(f){
 return g.jobs.map((j,i)=>{
  const d=f.deliveries[i],title=spec(j.id)[0]
  return btn('select:'+j.pos,`<span>${title} ${j.auto?'⚙':''}<small>${coord(j.pos)} · ${d.heat==null?'Unlinked':d.heat+'°'}</small></span><span class="${d.ok?'good':'bad'}">${d.amount} / ${range(d)}<small>£${d.pay} · ${d.ok?'OK':d.amount>=d.low&&d.amount<=d.high?'Heat':'Flow'}</small></span>`,'job '+(j.pos===sel?'active':''))
 }).join('')
}
function chart(){
 const row=(title,fn)=>`<tr><th>${title}</th>${frames.map((f,k)=>`<td>${fn(f,k)}</td>`).join('')}</tr>`
 return `<table>${row('Turn',(_,i)=>g.t+i+1)}${g.jobs.map((j,i)=>row(spec(j.id)[0],f=>{
  const d=f.deliveries[i]
  return `<span class="${d.ok?'good':'bad'}">${d.amount}/${d.low||'–'}</span>${j.id===2&&d.low?`<small>${d.min===140?'Hot':'Cool'}</small>`:''}`
 })).join('')}${row('Reserve',f=>f.stock)}${row('Excess',f=>f.overflow)}${row('Strain',f=>f.danger.length?`<span class="bad">${coord(f.danger[0])}${f.danger.length>1?' +':''}</span>`:'–')}${row('Burst',f=>f.burst.length?`<span class="bad">${f.burst.map(coord).join(' ')}</span>`:'–')}</table>`
}
function service(f){
 return `<div class="row"><h2>Service ledger</h2><small>£${f.earn} net</small></div>
 <p>Next delivery / required</p>${ledger(f)}
 <hr><small>Last turn</small><p>${g.events.join(' · ')||(g.t?'No incidents':'Rotate G9, then fit the governor at J9. Select a station to set its valve.')}</p>
 <small>Railway</small><p>Every fourth turn · alternates cool (90–130°) and hot (140–215°).</p><small>Next scale</small><p>${g.scalePos===null||g.nextScale>=lengthOfRun?'None':coord(g.scalePos)+' after turn '+g.nextScale}</p>`
}
function render(){
 frames=forecast(g)
 if(g.phase==='won')best=Math.max(best,g.cash)
 if(save)try{localStorage.setItem('cc02',JSON.stringify({g,undo,best}))}catch{save=false}
 if(g.phase!=='play')return ending()
 const f=frames[0]
 const msg=f.burst.length?'Burst on advance · '+f.burst.map(coord).join(', '):f.danger.length?'Strain · '+f.danger.slice(0,3).map(coord).join(', ')+(f.danger.length>3?' +'+(f.danger.length-3):''):f.misses?f.misses+' deliveries at risk':'All orders covered'
 root.innerHTML=`<header><div class="brand">${logo}<div><h1>Crown &amp; Copper</h1><small>The Grand Exhibition · 0.2</small></div></div>
 <div class="stats">${caption('Shift',1+Math.floor(g.t/6)+' / 6')}${caption('Turn',g.t+1+' / 36')}${caption('Trust',g.rep+' / 12')}${caption('Funds','£'+g.cash)}${btn('help','Guide')}${btn('reset','Restart')}</div></header>
 ${save?'':'<p>Storage blocked · session only</p>'}
 <div class="layout">
 <section class="panel orders">${service(f)}</section>
 <section class="panel map"><div class="row plate"><h2>Steam main</h2><small>${g.rows*10} sites</small>${btn('zoom',zoom?'Fit board':'Zoom +','mobile')}</div>
 <div class="viewport"><div class="board ${zoom?'zoomed':''}">${board(f)}</div></div>
 <div class="row readout"><span class="${f.misses||f.danger.length?'bad':'good'}">${msg}</span><div class="shortcuts">${btn('ledger','Ledger','mobile')}${btn('forecast','Forecast')}</div></div></section>
 <div class="mobile dispatch">
 <div class="tickets">${g.jobs.map((j,i)=>{
  const d=f.deliveries[i]
  return btn('select:'+j.pos,`<span>${spec(j.id)[0]}</span><strong class="${d.ok?'good':'bad'}">${d.amount} / ${range(d)}</strong>`)
 }).join('')}</div><div class="land-warning ${f.misses||f.danger.length?'bad':'good'}">${msg}</div>
 <div class="log">${g.events.join(' · ')||(!g.t?'Rotate G9, then fit the governor at J9.':g.scalePos!=null&&g.nextScale<lengthOfRun?'Scale due at '+coord(g.scalePos)+' after turn '+g.nextScale:'No incidents')}</div></div>
 <aside><section class="panel"><div class="row"><h2>Difference engine</h2></div><p>Delivered / minimum · unchanged settings</p>${chart()}</section>
 <section class="panel inspector">${panel(f)}</section></aside>
 </div>
 <footer><div class="controls">${btn('select:40',dial(g.output/22)+'<span>Fire<strong>'+g.output+' → '+g.fire+'</strong></span>','meter')}<div class="meter">${dial(g.stock/f.cap)}<span>Reserve<strong>${g.stock}/${f.cap}</strong></span></div><strong>${g.actions} ${g.actions===1?'action':'actions'}</strong>${btn('undo','Undo','',!undo.length)}${btn('next','Advance ▸','gold')}</div></footer>`
}
function ending(){
 const draft=g.phase==='draft'
 const cards=draft?g.draw.map((item,i)=>{
  if(typeof item!=='number')return btn('take:'+i,`<small>Workshop · ${item==='steel'?3:1} available</small><h2>${parts[item][0]}</h2><p>${parts[item][1]}</p>`,'reward')
  const [title,cycle,min,max,pay]=spec(item)
  return btn('take:'+i,`<small>Contract · £24 signing fee</small><h2>${title}</h2><p>£${pay} each · ${min}–${max}°<br>Next six minimums<br>${Array.from({length:6},(_,k)=>cycle[(g.t+k)%cycle.length]).join(' · ')}</p><p>Extends the main by three rows. Rotate the new branch to connect.</p>`,'reward contract')
 }).join(''):''
 root.innerHTML=`<article>${logo}<small>Grand Exhibition · ${g.t} turns</small><h1>${draft?'Choose a commission':g.phase==='won'?'Exhibition complete':'Charter revoked'}</h1>
 <p>£${g.cash} · ${g.rep} trust · ${g.fulfilled} orders served</p>
 <p>${draft?'Take one offer. All signed contracts stay in force.':g.phase==='won'?'Best finishing treasury · £'+best:g.rep<=0?'The city lost confidence in your service.':'The works ran out of funds.'}</p>
 <div class="rewards">${cards}</div>${draft?'':btn('new','Start a new run','gold')}</article>`
}
function show(body){
 modal.innerHTML=body+btn('close','Return to main','wide')
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
const guide=`<h2>Engineer’s guide</h2>
 <p>Keep your charter for 36 turns. Finish with the largest treasury you can. Zero trust or negative funds ends the run. Every six turns, draw one new contract or machine.</p>
 <h3>First train</h3><p>Rotate G9 to link the railway. Select the locomotive at J9 and fit your governor. It opens the valve only when a train is due. Train 4 needs 90–130°. Train 8 needs 140–215°. Fit a reheater on F9 after the first train. Toggle it for later trains. Inspect the ledger before advancing.</p>
 <p>Each turn allows two changes. Select a pipe to inspect or reshape it. Empty squares accept new pipe. Matching ends connect. Steam takes the shortest connected path, checking north, east, south then west. Stations accept steam from the left.</p>
 <p>Customers draw in ledger order. Their valves stay set. Supply within the stated range and temperature to earn the fee. Shut means zero. Every miss costs £6 and one trust. Select a station to check its heat range. A governor tracks its minimum but cannot fix temperature or missing supply.</p>
 <p>Fire changes take effect after delivery, moving output by up to three each turn. Each three units or fraction costs £1. Boiler heat starts at 100° plus 5° per unit. Each pipe loses 2°. Fit H heaters or R radiators to adjust heat. T tanks add storage and V relief valves vent excess.</p>
 <p>Surplus fills storage. Overflow adds pressure to every connected pipe. Vent from A5 to dump up to eight after delivery. Copper tolerates 8 flow and 185°, steel 16 and 220°. S scale reduces flow tolerance by 6. The clock marks the next deposit.</p>
 <p>Strain adds a dot per turn. Rest removes one. A third dot bursts one pipe per turn, empties storage and costs £10 and one trust. Select broken pipe to repair it. Forecasts assume unchanged settings and no new draws.</p>`
document.addEventListener('click',e=>{
 const raw=e.target.closest('button')?.dataset.act
 if(!raw)return
 const [type,arg]=raw.split(':'),n=Number(arg)
 const viewport=document.querySelector('.viewport'),scroll=viewport?.scrollTop||0,left=viewport?.scrollLeft||0
 if(type==='close')return modal.close()
 if(type==='ledger')return show(service(frames[0]))
 if(type==='help')return show(guide)
 if(type==='reset')return show('<h2>Abandon this run?</h2><p>Your best finishing treasury will remain.</p>'+btn('new','Start over','gold'))
 if(type==='forecast')return show('<h2>Difference engine</h2><p>Delivered / minimum · unchanged settings</p>'+chart())
 const old=g.phase
 if(type==='zoom')zoom=!zoom
 else if(type==='new'){zoom=false;g=fresh();sel=86;undo=[];modal.close()}
 else if(type==='take'){
  const item=g.draw[n]
  take(g,item)
  if(typeof item==='number')sel=g.jobs.at(-1).pos-3
 }else if(type==='next'){step(g);undo=[]}
 else if(type==='undo'){g=undo.pop()}
 else if(type==='select')sel=n
 else{
  const before=structuredClone(g)
  if(!order(g,type,sel,type==='fit'?arg:n))return
  undo.push(before)
  modal.close()
 }
 render()
 const view=document.querySelector('.viewport')
 if(view){
  view.scrollTop=scroll
  view.scrollLeft=left
  if(type==='select'||type==='take'||type==='zoom'){
   const el=view.querySelector('.selected')
   const r=el.getBoundingClientRect(),box=view.getBoundingClientRect()
   if(r.right>box.right||r.left<box.left)view.scrollLeft+=r.left-box.left+(r.width-box.width)/2
   if(r.bottom>box.bottom||r.top<box.top)view.scrollTop+=r.top-box.top-box.height/2
  }
 }
 if(type==='select'){
  if(matchMedia('(max-width:960px)').matches)show(panel(frames[0]))
  else modal.close()
 }
 if(old!==g.phase||type==='new')window.scrollTo(0,0)
})
render()
