import {rehearse,source,lengthOfRun,run,step,forecast,parts,spec,serviceLoop,target,take,order,limit,coord} from './engine.mjs'
import {city,logo,station,piping,dial} from './art.mjs'
const root=document.querySelector('main'),modal=document.querySelector('dialog')
const fresh=()=>run(Math.floor(Math.random()*2**32))
let program={},offset=0,views=[],live,playing=false,notice=""
let zoom=false
let g,save=true,best=0,sel=86,undo=[],frames
try{
 const data=JSON.parse(localStorage.getItem('cc02'))
 g=data?.g;best=data?.best||0;undo=data?.undo||[];program=data?.program||{}
}catch{save=false}
live=g??fresh()
const btn=(action,label,cls='',disabled=false)=>`<button data-act="${action}" class="${cls}" ${disabled?'disabled':''}>${label}</button>`
const act=(a,t,c='',off=false)=>btn(a,t,c,off||!g.actions||playing)
const range=d=>d.setup?'Setup':d.low?d.low+'–'+d.high:'Shut'
const caption=(a,b)=>`<div class="pair"><small>${a}</small><strong>${b}</strong></div>`
const badge={heater:'H',cooler:'R',tank:'T',relief:'V'}
function board(f){
 const paths=new Map(),trace=new Set()
 for(const [i,j] of g.jobs.entries()){
  const served=f.deliveries[i].amount
  for(let next=j.pos;f.links.has(next)&&next!==source;next=f.links.get(next)){
   const at=f.links.get(next)
   if(at===source)break
   if(sel===j.pos)trace.add(at)
   if(!served)continue
   if(!paths.has(at))paths.set(at,[f.links.get(at)-at])
   paths.get(at).push(next-at)
  }
 }
 let html=''
 for(let i=0;i<g.rows*10;i++){
  const p=g.pipes[i],job=g.jobs.findIndex(j=>j.pos===i)
  const label=job>=0?spec(g.jobs[job].id)[0]:i===source?'Boiler':p?.broken?'Burst':p?'Pipe':'Build'
  const warning=f.danger.includes(i)||job>=0&&!f.deliveries[job].ok
  const icon=job>=0?station(g.jobs[job].id):i===source?station():p?piping(p,f.links.has(i),paths.get(i)):''
  const location=i<10?String.fromCharCode(65+i):i%10===0&&i!==source?1+Math.floor(i/10):''
  const flag=p?.scale?'S':p?.part?badge[p.part]:i===g.scalePos?'◷':''
  html+=`<button class="tile ${trace.has(i)?'trace':''} ${i===sel?'selected':''} ${warning?'alert':''} ${p?.stress?'strained':''}" aria-label="${coord(i)} ${label}" data-act="select:${i}">${icon|| (location?`<span class="axis">${location}</span>`:'')}${flag?`<i class="${p?.off?'muted':''}">${flag}</i>`:''}${p?.stress?`<em>${'•'.repeat(p.stress)}</em>`:''}</button>`
 }
 return html
}
function diverter(f,p){
 if(!p?.diverter)return ''
 const routes=[[10,'Direct'],[3,'Loop']]
 const station=g.jobs.findIndex(j=>j.pos===sel+3)
 return `<small>Route to ${spec(g.jobs[station].id)[0]}</small><div class="flex">${routes.map(([shape,name])=>{
  const trial=structuredClone(g)
  trial.pipes[sel].p=shape
  const d=forecast(trial)[0].deliveries[station]
  return act('lay:'+shape,name+' · '+(d.heat==null?'Offline':d.heat+'°'),shape===p.p?'gold':'',shape===p.p)
 }).join('')}</div><p>Customer needs ${f.deliveries[station].min}–${f.deliveries[station].max}°. Routing costs one action.</p>`
}
function risk(d){
 return d.ok?'':d.cause+' · −'+d.penalty+' trust'
}
function prize(){
 const end=g.t+6-g.t%6
 return g.clean===false?'Prize missed · try again next shift':'£24 for a perfect shift · End turn '+end+' with '+target(g)+'–'+(target(g)+2)+' stored'
}
function panel(f){
 const p=g.pipes[sel],job=g.jobs.find(j=>j.pos===sel)
 if(sel===source)return `<h3>Boiler · A5</h3><p>Output moves up to 3 toward your fire setting after each turn. Higher fire makes hotter steam.</p><div class="flex">${[4,7,10,13,16,19,22].map(n=>act('fire:'+n,n,n===g.fire?'gold':'',n===g.fire)).join('')}</div>${act('vent',g.vent?'Vent armed':'Vent up to 8 after delivery','wide',g.vent)}`
 if(job){
  const d=f.deliveries[g.jobs.indexOf(job)]
  return `<h3>${spec(job.id)[0]} · ${coord(sel)}</h3>
  ${job.id===2?'<p>Trains alternate · cool 90–130° then hot 140–215°. Toggle a reheater on the final branch.</p>':''}
  ${d.ok?'':'<p class="bad">'+risk(d)+'</p>'}
  ${job.late>=2?'<p class="bad">Service overdue. Miss the next required delivery and lose 2 trust.</p>':''}
  <p>${d.setup?'Keep shut through turn '+job.starts+'. Service':'Needs '+range(d)} at ${d.min}–${d.max}° · £${d.pay} per delivery. ${f.links.has(sel)?'Inlet '+d.heat+'°':'No connection'}</p>
  <small>Valve · ${job.auto?'Automatic':job.valve}</small><div class="flex">${Array.from({length:8},(_,n)=>act('valve:'+n,n,n===job.valve&&!job.auto?'gold':'',job.auto||n===job.valve)).join('')}</div>
  ${act('auto',job.auto?'Recover governor':'Fit governor · '+g.bag.governor+' left','wide',!job.auto&&!g.bag.governor)}`
 }
 const fit=Object.keys(badge).filter(key=>g.bag[key])
 return `<h3>${coord(sel)} · ${p?(p.broken?'Rupture':p.steel?'Steel':'Copper'):'Empty site'} ${p?.scale?' · Scale':''}</h3>
 ${p?.broken?act('repair','Repair pipe','gold wide'):`
 ${p?`<p>${f.links.has(sel)?(f.load[sel]||0)+' flow + '+f.overflow+' excess / '+limit(p)+' limit · '+f.temp[sel]+'°':'Disconnected'} · Stress ${p.stress}/3</p>
 ${diverter(f,p)}<div class="flex">${act('rotate','↻ Rotate','',p.p===15)}${p.scale?act('clean','Clear scale','gold'):''}${!p.steel?act('steel','Steel ×'+g.bag.steel,'',!g.bag.steel):''}</div>`:''}
 <details ${!p?'open':''}><summary>Lay or reshape pipe</summary><div class="flex shapes">${[10,5,3,6,12,9,7,14,13,11,15].map(n=>act('lay:'+n,piping({p:n},false,false),'',n===p?.p)).join('')}</div></details>
 ${p?.part?`<p>${parts[p.part].join(' · ')}</p><div class="flex">${['heater','cooler'].includes(p.part)?act('switch',p.off?'Enable':'Disable'):''}${act('remove','Recover')}</div>`:p&&fit.length?`<small>Install fitting</small><div class="flex">${fit.map(k=>act('fit:'+k,parts[k][0]+' ×'+g.bag[k])).join('')}</div>`:''}`}`
}
function ledger(f){
 return g.jobs.map((j,i)=>{
  const d=f.deliveries[i],title=spec(j.id)[0]
  return btn('select:'+j.pos,`<span>${title} ${j.auto?'⚙':''}<small>${coord(j.pos)} · ${d.heat==null?'Unlinked':d.heat+'°'}</small></span><span class="${d.ok?'good':'bad'}">${d.amount} / ${range(d)}<small>£${d.pay} · ${d.ok?(j.late>=2?'Overdue':'OK'):d.cause}</small></span>`,'job '+(j.pos===sel?'active':''))
 }).join('')
}
function timeline(){
 const cells=views.map(({state,frame,skipped,failed},i)=>{
  const queued=program[state.t]?.length||0
  const warning=skipped.length||failed||frame.misses||frame.burst.length
  const icon=skipped.length?'!':failed?'✕':frame.misses?'!':frame.burst.length?'✕':frame.danger.length?'▲':frame.bonus?'★':'✓'
  return btn('time:'+i,`<span>${i===0?'Now':state.t+1}</span><b class="${warning?'bad':frame.danger.length?'':'good'}">${icon}</b><small>${queued?'●'.repeat(queued):'–'}</small>`,
   'tick '+(offset===i?'here':''),playing)
 }).join('')
 return `<div class="timeline" aria-label="Select a turn to plan">${cells}</div>`
}
function actionList(){
 const selected=views[offset]
 const cmds=program[g.t]||[]
 return cmds.map(([type,index,value],i)=>{
  const name=type==='fit'?parts[value][0]:type==='auto'?'Governor':type==='lay'?'Reshape':type
  const detail=['valve','fire'].includes(type)?' '+value:''
  return btn('cancel:'+i,`${coord(index)} ${name}${detail} ×`,selected.skipped.includes(i)?'bad':'',playing)
 }).join('')
}
function chart(){
 const row=(title,fn)=>`<tr><th>${title}</th>${frames.map((f,k)=>`<td class="${k===offset?'focused':''}">${fn(f,k)}</td>`).join('')}</tr>`
 return `<table>${row('Turn',(_,i)=>live.t+i+1)}${g.jobs.map((j,i)=>row(spec(j.id)[0],f=>{
  const d=f.deliveries[i]
  return `<span class="${d.ok?'good':'bad'}">${d.setup?'Prep':d.amount+'/'+(d.low||'–')}</span>${!d.ok&&d.heat!=null&&d.amount>=d.low&&d.amount<=d.high?'<small class="bad">'+d.heat+'°</small>':''}${j.id===2&&d.low?`<small>${d.min===140?'Hot':'Cool'}</small>`:''}`
 })).join('')}${row('Total due',f=>f.deliveries.reduce((sum,d)=>sum+d.low,0))}${row('Output',f=>f.output)}${row('Reserve',f=>f.bonus?'<b class="good">'+f.stock+' ★</b>':f.stock)}${row('Excess',f=>f.overflow)}${row('Strain',f=>f.danger.length?`<span class="bad">${coord(f.danger[0])}${f.danger.length>1?' +':''}</span>`:'–')}${row('Burst',f=>f.burst.length?`<span class="bad">${f.burst.map(coord).join(' ')}</span>`:'–')}</table><p class="prize">${prize()}</p>`
}
function service(f){
 return `<div class="row"><h2>Service ledger</h2><small>£${f.earn} net</small></div>
 <p>Next delivery / required</p>${ledger(f)}
 <hr><small>Last turn</small><p>${g.events.join(' · ')||(g.t?'No incidents':'Rotate G9, then fit the governor at J9. Select a station to set its valve.')}</p>
 <small>Railway</small><p>Every fourth turn · alternates cool (90–130°) and hot (140–215°).</p><small>Next scale</small><p>${g.scalePos===null||g.nextScale>=lengthOfRun?'None':coord(g.scalePos)+' after turn '+g.nextScale}</p>`
}
function render(){
 if(live.phase==='won')best=Math.max(best,live.cash)
 if(save)try{localStorage.setItem('cc02',JSON.stringify({g:live,program,undo,best}))}catch{save=false}
 g=live
 if(live.phase!=='play')return ending()
 views=rehearse(live,program)
 offset=Math.min(offset,views.length-1)
 g=views[offset].state
 frames=views.map(v=>v.frame)
 const f=frames[offset]
 const conflict=views[offset].skipped.length
 const queued=program[g.t]?.length
 const focus=views.find(v=>v.skipped.length||v.failed||v.frame.burst.length||v.frame.misses)
 const alert=focus?'Check turn '+(focus.state.t+1):'Service clear'
 const description=conflict?'Remove red order':notice||(
  offset?'Preview · Turn '+(g.t+1):playing?'Running shift':alert)
 const problem=f.deliveries.findIndex(d=>!d.ok)
 const issue=problem<0?'':spec(g.jobs[problem].id)[0]+' · '+risk(f.deliveries[problem])+(f.misses>1?' (+'+(f.misses-1)+')':'')
 const msg=f.burst.length?'Burst on advance · '+f.burst.map(coord).join(', '):f.danger.length?'Strain · '+f.danger.slice(0,3).map(coord).join(', ')+(f.danger.length>3?' +'+(f.danger.length-3):''):issue||(f.bonus?'Perfect shift · +£24':'All orders covered')
 root.innerHTML=`<header>${city(g.t,f.deliveries)}<div class="brand">${logo}<div><h1>Crown &amp; Copper</h1><small>The Grand Exhibition</small></div></div>
 <div class="stats">${caption('Shift',1+Math.floor(g.t/6)+' / 6')}${caption(offset?'Plan':'Turn',g.t+1+' / 36')}${caption('Trust',g.rep+' / 12')}${caption('Funds','£'+g.cash)}${btn('help','Guide')}${btn('reset','Restart')}</div></header>
 ${save?'':'<p>Storage blocked · session only</p>'}
 <div class="layout">
 <section class="panel orders">${service(f)}</section>
 <section class="panel map ${offset?'preview':''}"><div class="row plate"><h2>Plan shift</h2><small class="${conflict?'bad':''}">${description}</small>${btn('zoom',zoom?'Fit board':'Zoom +','mobile')}</div>
 ${timeline()}
 <div class="viewport"><div class="board ${zoom?'zoomed':''}">${board(f)}</div></div>
 ${queued?`<div class="commands">${actionList()}</div>`:''}
 <div class="row readout"><span class="${f.misses||f.danger.length?'bad':'good'}">${msg}</span><div class="shortcuts">${btn('ledger','Ledger','mobile')}${btn('forecast','Forecast')}</div></div></section>
 <div class="mobile dispatch">
 <div class="tickets">${g.jobs.map((j,i)=>{
  const d=f.deliveries[i]
  return btn('select:'+j.pos,`<span>${spec(j.id)[0]}</span><strong class="${d.ok?'good':'bad'}">${d.amount} / ${range(d)}</strong>`)
 }).join('')}</div><div class="land-warning ${f.misses||f.danger.length?'bad':'good'}">${msg}</div>
 <div class="log"><span class="prize">${prize()}</span><br>${g.events.join(' · ')||(!g.t?'Rotate G9, then fit the governor at J9.':g.scalePos!=null&&g.nextScale<lengthOfRun?'Scale due at '+coord(g.scalePos)+' after turn '+g.nextScale:'No incidents')}</div></div>
 <aside><section class="panel"><div class="row"><h2>Difference engine</h2></div><p>Delivered / minimum · scheduled orders</p>${chart()}</section>
 <section class="panel inspector">${panel(f)}</section></aside>
 </div>
 <footer><div class="controls">${btn('select:40',dial(g.output/22)+'<span>Fire<strong>'+g.output+' → '+g.fire+'</strong></span>','meter')}<div class="meter">${dial(g.stock/f.cap)}<span>Reserve<strong>${g.stock}/${f.cap}</strong></span></div><strong>${g.actions} ${g.actions===1?'action':'actions'}</strong>${btn('undo','Undo','',playing||(!queued&&(offset>0||!undo.length)))}
 ${offset?btn('time:0','Back to now','gold return'):playing?btn('stop','Pause','gold return'):btn('run','Run shift')+btn('next','Advance ▸','gold',!!conflict)}</div></footer>`
}
function ending(){
 const draft=g.phase==='draft'
 const cards=draft?g.draw.map((item,i)=>{
  if(typeof item!=='number')return btn('take:'+i,`<small>Workshop · ${item==='steel'?3:1} available</small><h2>${parts[item][0]}</h2><p>${parts[item][1]}</p>`,'reward')
  const [title,cycle,min,max,pay]=spec(item)
  return btn('take:'+i,`<small>Contract · ${parts[serviceLoop(item)][0]} loop</small><h2>${title}</h2><p>£${pay} each · ${min}–${max}°<br>Two setup turns. Next four minimums<br>${Array.from({length:4},(_,k)=>cycle[(g.t+2+k)%cycle.length]).join(' · ')}</p><p>Three more rows. Set the route at ${coord(g.jobs.at(-1).pos+27)}.${g.jobs.length===4?' Fifth customer unlocks a third action per turn.':''}</p>`,'reward contract')
 }).join(''):''
 root.innerHTML=`<article>${logo}<small>Grand Exhibition · ${g.t} turns</small><h1>${draft?'Choose a commission':g.phase==='won'?'Exhibition complete':'Charter revoked'}</h1>
 <p>£${g.cash} · ${Math.max(0,g.rep)} trust · ${g.fulfilled} orders served · ${g.awards||0} prizes</p>
 <p>${draft?'Take one offer. All signed contracts stay in force.':g.phase==='won'?'Best finishing treasury · £'+best:g.rep<=0?'The city lost confidence in your service.':'The works ran out of funds.'}</p>
 ${draft?`<p class="good">${g.events.includes('Exhibition prize +£24')?'Perfect shift · +£24 earned':'Next shift · '+prize()}</p><p>${g.events.filter(x=>!x.startsWith('Exhibition')).join(' · ')}</p>`:''}
 <div class="rewards">${cards}</div>${draft?'':btn('new','Start a new run','gold')}</article>`
}
function show(body){
 modal.innerHTML=body+btn('close','Return to main','wide')
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
const guide=`<h2>Engineer’s guide</h2>
 <p>Keep your charter for 36 turns. Finish with the largest treasury you can. Zero trust or negative funds ends the run. Every six turns, draw one new contract or machine.</p>
 <p>Earn £24 for a shift with no misses or bursts if your final reserve also meets the exhibition target. A star in the forecast marks a projected prize.</p>
 <p>New customers allow two setup turns. Leave their valve shut during setup. Select the highlighted G junction and choose direct or loop. Check its temperature again after changing fire.</p>
 <h3>Plan the shift</h3>
 <p>Choose a numbered turn to preview the city and schedule work. Each dot represents one order. Select a customer to trace its supply line in gold. Tap an order to cancel it. Undo affects the selected turn only. Return to Now to advance. A red order can no longer run after earlier edits. Remove it or restore its prerequisites.</p>
 <p>Run shift stops before a missed order, burst, invalid command or loss. Advance plays one turn even if service will fail. Each draft starts a fresh plan. Lit windows show successful service. A train crosses when its order is filled.</p>
 <h3>First train</h3><p>Rotate G9 to link the railway. Select the locomotive at J9 and fit your governor. It opens the valve only when a train is due. Train 4 needs 90–130°. Train 8 needs 140–215°. Fit a reheater on F9 after the first train. Toggle it for later trains. Inspect the ledger before advancing.</p>
 <p>Each turn allows two changes, rising to three with five customers. Select a pipe to inspect or reshape it. Empty squares accept new pipe. Matching ends connect. Steam takes the shortest connected path, checking north, east, south then west. Stations accept steam from the left.</p>
 <p>Customers draw in ledger order. Their valves stay set. Supply within the stated range and temperature to earn the fee. Shut means zero. Every miss costs £6 and one trust. From the third consecutive missed delivery to the same customer, each costs two trust. Shut turns don’t reset the streak. A successful delivery does. Select a station to check its heat range. A governor tracks its minimum but cannot fix temperature or missing supply.</p>
 <p>Fire changes take effect after delivery, moving output by up to three each turn. Each three units or fraction costs £1. Boiler heat starts at 100° plus 5° per unit. Each pipe loses 2°. Fit H heaters or R radiators to adjust heat. T tanks add storage and V relief valves vent excess.</p>
 <p>Surplus fills storage. Overflow adds pressure to every connected pipe. Vent from A5 to dump up to eight after delivery. Copper tolerates 8 flow and 185°, steel 16 and 220°. S scale reduces flow tolerance by 6. The clock marks the next deposit.</p>
 <p>Strain adds a dot per turn. Rest removes one. A third dot bursts one pipe per turn, empties storage and costs £10 and one trust. Select broken pipe to repair it. Forecasts include queued work through the next draft.</p>`
function progress(){
 const resolved=step(g)
 notice='Turn '+g.t+' · '+(resolved.earn<0?'−':'+')+'£'+Math.abs(resolved.earn)
 delete program[live.t]
 live=g;undo=[];offset=0
 if(live.phase!=='play'){playing=false;program={}}
}
let timer
function autoplay(){
 if(!playing)return
 const view=views[0]
 if(view.skipped.length||view.failed||view.frame.misses||view.frame.burst.length){
  playing=false
  notice='Paused · check service'
 }else progress()
 const {scrollLeft,scrollTop}=document.querySelector('.viewport')
 render()
 const next=document.querySelector('.viewport')
 if(next)next.scrollTo(scrollLeft,scrollTop)
 else window.scrollTo(0,0)
 if(playing)timer=setTimeout(autoplay,1150)
}
document.addEventListener('click',e=>{
 const raw=e.target.closest('button')?.dataset.act
 if(!raw)return
 const [type,arg]=raw.split(':'),n=arg==null?null:Number(arg)
 if(playing&&type!=='stop'){
  clearTimeout(timer)
  playing=false
  const {scrollLeft,scrollTop}=document.querySelector('.viewport')
  render()
  document.querySelector('.viewport').scrollTo(scrollLeft,scrollTop)
 }
 const viewport=document.querySelector('.viewport'),scroll=viewport?.scrollTop||0,left=viewport?.scrollLeft||0
 if(type==='close')return modal.close()
 if(type==='ledger')return show(service(frames[offset]))
 if(type==='help')return show(guide)
 if(type==='reset')return show('<h2>Abandon this run?</h2><p>Your best finishing treasury will remain.</p>'+btn('new','Start over','gold'))
 if(type==='forecast')return show('<h2>Difference engine</h2><p>Delivered / minimum · scheduled orders</p>'+chart())
 const old=g.phase,expanded=type==='take'&&typeof g.draw[n]==='number'
 notice=''
 if(type==='run'){playing=true;autoplay();return}
 if(type==='stop'){clearTimeout(timer);playing=false}
 else if(type==='time'){offset=n;modal.close()}
 else if(type==='zoom')zoom=!zoom
 else if(type==='new'){zoom=false;live=fresh();offset=0;program={};sel=86;undo=[];modal.close()}
 else if(type==='take'){
  const item=g.draw[n]
  take(g,item)
  if(typeof item==='number')sel=g.jobs.at(-1).pos-3
 }else if(type==='next')progress()
 else if(type==='cancel')program[g.t].splice(n,1)
 else if(type==='undo'){
  if(program[g.t]?.length)program[g.t].pop()
  else if(!offset&&undo.length)live=undo.pop()
 }
 else if(type==='select')sel=n
 else{
  const cmd=[type,sel,type==='fit'?arg:n]
  if(!order(structuredClone(g),...cmd))return
  if(!program[g.t])program[g.t]=[]
  program[g.t].push(cmd)
  modal.close()
 }
 render()
 const view=document.querySelector('.viewport')
 if(view){
  view.scrollTop=scroll
  view.scrollLeft=left
  if(type==='select'||type==='take'||type==='zoom'||type==='rotate'){
   const el=view.querySelector('.selected')
   const r=el.getBoundingClientRect(),box=view.getBoundingClientRect()
   if(r.right>box.right||r.left<box.left)view.scrollLeft+=r.left-box.left+(r.width-box.width)/2
   if(r.bottom>box.bottom||r.top<box.top)view.scrollTop+=r.top-box.top-box.height/2
  }
 }
 if(type==='select'||expanded){
  if(matchMedia('(max-width:960px)').matches)show(panel(frames[offset]))
  else modal.close()
 }
 if(old!==g.phase||type==='new')window.scrollTo(0,0)
})
render()
