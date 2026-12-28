import {source,span,lengthOfRun,season,shift,seasons,coord,conditions,clients,essential,projects,parts,demand,invitation,closure,isolated,target,patentOrder,winterPeak} from './world.mjs'
import {run,step,take,promise,inspect,rehearse,limit,fires,order,claims,claimPrice,watchPrice,bridgePrice,offersOpen,ticket,ramp,fireStudy,planResult} from './engine.mjs'
import {lastOrders,amend,file,review} from './report.mjs'
import {city,logo,station,piping,dial,face,icon,terrainArt,plate} from './art.mjs'
import {btn,signed,smallStat,plural,quote,amountText,opening,surveyPage,guide,shiftPrize,weatherText,drawPage,closureText,bookLedger,cityDesk,inspection,charter,conclusion,quotationPage,councilPage,pledgePage,restPage,restSelector,remainingTerms} from './pages.mjs'
import {forecastTable,forecastPage,serviceAdvice,stokerPage,plansPage} from './planning.mjs'
import {sound,toolMotion,deliveryMotion} from './effects.mjs'

const root=document.querySelector('main')
const modal=document.querySelector('dialog')
const announce=document.querySelector('#announce')
const pocket=matchMedia('(max-width: 960px)')
const storageKey='cc03'
const fresh=()=>run(Math.floor(Math.random()*2**32))
const badges={heater:'H',cooler:'R',tank:'T',relief:'V'}
const names={fire:'Fire',vent:'Vent',cylinder:'Cylinder',valve:'Valve',auto:'Governor',rotate:'Rotate',lay:'Lay',steel:'Sleeve',clean:'Clean',watch:'Watch',repair:'Repair',switch:'Switch',remove:'Remove',pay:'Settle',refund:'Refund'}
let live,program={},pinned=null,intro=true,prefs={sound:false,coach:true},stored=true
let resting=false,memo=''
let sel,offset=0,views=[],g,f,finalReview,hand=false,playing=false,timer,zoom=false,notice=''
let coach,focus,sheet='',receipt=null
try{
 const saved=JSON.parse(localStorage.getItem(storageKey))
 if(saved?.live?.closures&&saved.live.jobs?.length>=4){
  live=saved.live
  live.journal??=[]
  live.patents??=[]
  live.designs??=patentOrder(live.startSeed)
  prefs={...prefs,...saved.prefs}
  intro=saved.intro
  resting=!!saved.resting
  memo=typeof saved.memo==='string'?saved.memo.slice(0,240):''
  program=saved.program||{}
  if(saved.pinned?.at===live.t&&live.phase==='play')pinned=saved.pinned
  offset=saved.offset||0
  sel=saved.sel
 }
}catch{stored=false}
live??=fresh()
sel??=live.gate
function preserve(){
 if(stored)try{localStorage.setItem(storageKey,JSON.stringify({live,program,pinned,prefs,sel,offset,intro,resting,memo}))}catch{stored=false}
}
function noiseFor(cue){
 if(prefs.sound&&!sound(cue))prefs.sound=false
}
const act=(cmd,label,css='',disabled=false,aria='')=>btn(cmd,label,css+(coach?.cmd===cmd&&coach?.pos===sel&&coach?.when===g.t?' lead':''),disabled||!g.actions||playing,aria)
const cashTag=key=>g.bag[key]?'×'+g.bag[key]:'£'+parts[key][2]
const unaffordable=key=>!g.bag[key]&&g.cash<parts[key][2]
const jump=(i,label,css='mini')=>btn('select:'+i,label,css)
const blocked=v=>v.skipped.length||v.failed||v.frame.misses||v.frame.burst.length||v.frame.active&&!v.frame.aided
const labelFor=(job)=>clients[job.id].name

// The first-shift coach follows the actual plan, including edits out of
// order. Point the player to a control, never enter an order on their behalf.
function tutorial(){
 if(!prefs.coach||live.t>6||hand||playing)return null
 if(live.t===6){
  const next=views[1]?.frame
  if(!next?.deliveries.some(d=>d.cause==='Supply short')||views[0].state.fire>=10)return null
  return {when:6,pos:source,cmd:'fire:10',action:offset?'time:0':'select:40',text:'The next train is short. Raise fire to 10 now. Output changes after delivery.'}
 }
 const train=live.jobs[3].pos,mill=live.jobs[2].pos
 function tip(when,pos,cmd,text){
  const i=when-live.t
  if(i<0||!views[i])return null
  const at=when===g.t
  if(!views[i].state.actions)return {action:'time:'+i,text:'Turn '+(when+1)+' is full. Cancel a queued order to free an action.'}
  return {when,pos,cmd,action:at?'select:'+pos:'time:'+i,text:at?text:'Choose turn '+(when+1)+' to plan ahead. '+text}
 }
 // If the player ran before planning, reserve turn 3 for the mill.
 // A railway order can still use the following turn's action budget.
 const busy=Math.max(2,live.t),slow=Math.max(4,live.t)
 const rush=views[busy-live.t]?.state.jobs[2]
 const setMill=busy<=3&&rush&&rush.valve<5&&!rush.auto
 const millHint=()=>tip(busy,mill,'valve:5','The mill needs 5 at '+coord(mill)+' for the double shift.')
 if(views[offset].skipped.length)return {action:'orders',text:'An earlier edit changed this turn. Cancel the red order or restore the earlier setting.'}
 if(setMill&&busy===live.t)return millHint()
 const trainTurn=views[3-live.t]
 if(trainTurn){
  const slot=views.find(v=>v.state.t<=3&&v.state.actions)?.state.t??live.t
  if(!trainTurn.frame.links.has(train)&&trainTurn.state.pipes[live.gate].p===5)
   return tip(slot,live.gate,'rotate','Rotate '+coord(live.gate)+' to connect the railway.')
  if(!trainTurn.state.jobs[3].auto&&trainTurn.state.bag.governor)
   return tip(slot,train,'auto','Fit a governor at '+coord(train)+'. It opens the valve for each train.')
 }
 if(setMill)return millHint()
 const quiet=views[slow-live.t]?.state.jobs[2]
 if(quiet?.valve>4&&!quiet.auto)return tip(slow,mill,'valve:3','Set the mill at '+coord(mill)+' back to 3.')
 if(!views.at(-1).state.pipes[train-1]?.part&&views.at(-1).state.bag.heater){
  const fitTurn=views.find(v=>v.state.t>=slow&&v.state.actions)?.state.t??slow
  return tip(fitTurn,train-1,'fit:heater','Fit a reheater at '+coord(train-1)+' for the hot train on turn 8.')
 }
 if(focus)return null
 return offset?{action:'time:0',text:'Plan ready. Return to Now to run it.'}:{action:'run',text:'Run the shift. The engine will pause before trouble.'}
}
function board(){
 const paths=new Map(),trace=new Set()
 for(const [i,j] of g.jobs.entries()){
  const served=f.deliveries[i].amount
  for(let next=j.pos;f.links.has(next)&&next!==source;next=f.links.get(next)){
   const at=f.links.get(next)
   if(at===source)break
   if(sel===j.pos)trace.add(at)
   if(!served)continue
   if(!paths.has(at))paths.set(at,[f.links.get(at)-at])
   if(!paths.get(at).includes(next-at))paths.get(at).push(next-at)
  }
 }
 const detour=hand?null:closure(g)
 let html=''
 for(let i=0;i<g.rows*10;i++){
  const p=g.pipes[i],k=g.jobs.findIndex(j=>j.pos===i),job=g.jobs[k]
  const terrain=g.terrain[i]
  const label=job?labelFor(job):i===source?'Boiler':p?.broken?'Burst':p?'Pipe':terrain||'Building site'
  const warned=f.danger.includes(i)||job&&!f.deliveries[k].ok
  const img=job?station(job.id):i===source?station():p?piping(p,f.links.has(i),paths.get(i)):terrainArt[terrain]
  const axis=i<10?String.fromCharCode(65+i):i%10===0&&i!==source?1+Math.floor(i/10):''
  const stage=detour?.route.some(([j])=>i===j)
  const shut=detour?.joint===i
  const flag=shut?'⚒':p?.watch?'W':p?.scale?'S':p?.part?badges[p.part]:!hand&&i===g.scalePos&&g.nextScale<48?'◷':p?.diverter||i===g.bypass?'Y':p?.banded?'Ⅱ':job?.owed||job&&warned?'!':job?.auto?'⚙':''
  const mark=coach?.pos===i&&coach?.when===g.t
  const classes=['tile',terrain,trace.has(i)&&'trace',i===sel&&'selected',warned&&'alert',p?.stress&&'strained',p?.broken&&'rupture',mark&&'pulse',stage&&'stage',shut&&'cut',shut&&isolated(g,i)&&'closed',p?.watch&&'watched',!hand&&i===41&&conditions(g.t).ice&&'ice'].filter(Boolean).join(' ')
  const extra=[warned&&'warning',p?.part&&parts[p.part][0],p?.scale&&'scaled',stage&&'detour',mark&&'coach hint'].filter(Boolean).join(', ')
  const title=coord(i)+' '+label+(extra?', '+extra:'')
  html+=`<button type="button" class="${classes}" aria-label="${title}" title="${title}" data-act="select:${i}">${img||(axis?`<span class="axis">${axis}</span>`:'')}${flag?`<i class="${p?.off?'muted':''}">${flag}</i>`:''}${p?.stress?`<em>${'•'.repeat(p.stress)}</em>`:''}</button>`
 }
 return html
}
function routing(p){
 if(!p.diverter&&sel!==g.bypass)return ''
 const bypass=sel===g.bypass
 const k=bypass?3:g.jobs.findIndex(j=>j.pos===p.diverter)
 const routes=bypass?[[13,'Main'],[12,'Bypass']]:[[10,'Direct'],[p.loopMask,'Loop']]
 return `<small>${bypass?'Southern branches':'Route to '+labelFor(g.jobs[k])}</small><div class="flex">${routes.map(([shape,name])=>{
  const trial=structuredClone(hand?finalReview.trial:g)
  trial.pipes[sel].p=shape
  const d=inspect(trial).deliveries[k]
  return act('lay:'+shape,name+' · '+(d.heat==null?'Cut':d.heat+'°'),shape===p.p?'chosen':'',shape===p.p)
 }).join('')}</div><p>${bypass?'Use the steel bypass to take the railway and outer districts off the upper main.':'Customer needs '+f.deliveries[k].min+'–'+f.deliveries[k].max+'°. Pick a route, then set the valve.'}</p>${!bypass?jump(p.diverter,'Set delivery · '+coord(p.diverter),'wide'):''}`
}
function pipePanel(p){
 const event=hand?null:closure(g)
 const cut=event?.joint===sel
 const alternate=event?.route.some(([i])=>i===sel)
 const rating=p?.banded?'Reinforced steel':p?.steel?'Steel pipe':'Copper pipe'
 const terrain=g.terrain[sel]
 const siteName=terrain==='river'?'River crossing':terrain?'Protected land':'Building site'
 const part=p?.part,livePipe=f.links.has(sel)
 const fee=!p&&terrain==='river'?bridgePrice:0
 const burden=(f.load[sel]||0)+(livePipe?f.surge:0)
 const strain=f.danger.includes(sel)
 let html=`<div class="row"><h3>${coord(sel)} · ${p?(p.broken?'Burst pipe':rating):siteName}</h3>${p?.scale?'<small class="bad">Scale</small>':''}</div>`
 if(p?.broken)return html+'<p class="bad">Isolated. Repair the rupture to restore flow and clear scale.</p>'+act('repair','Repair pipe','gold wide')
 if(!p&&terrain&&terrain!=='river')return html+'<p>The borough has reserved this site. Lay pipe on open land or buy a crossing over the river.</p>'
 if(p){
  html+=`<p class="${strain?'bad':''}">${livePipe?burden+' / '+limit(g,sel)+' pressure · '+f.temp[sel]+'° / '+(p.steel?220:185)+'°':cut&&isolated(g,sel)?'Closed for repairs':'No steam'} · ${p.stress}/3 strain</p>`
  if(strain||p.scale||cut||alternate||sel===41&&conditions(g.t).ice){
   const danger=f.burst.includes(sel)?'Bursts after delivery. ':strain&&!p.watch?'Gains one strain this turn. ':''
   const reason=sel===41&&g.cylinder?'The emergency cylinder strains B5. ':p.scale?'Scale costs '+(g.patents.includes('mesh')?2:6)+' capacity. ':sel===41&&conditions(g.t).ice?'Ice costs 6 capacity. ':''
   html+='<p>'+danger+reason+(cut||alternate?closureText(g):livePipe?((f.load[sel]||0)+' flow + '+f.surge+' excess.'):'')+'</p>'
  }
  html+=routing(p)
  html+=`<div class="flex">${act('rotate',icon('rotate')+' Rotate','',p.p===15)}${p.scale?act('clean','Clear scale','gold'):''}
   ${!p.banded?act('steel',(p.steel?'Reinforce ':'Sleeve ')+cashTag('steel'),'',unaffordable('steel')):''}
   ${!hand&&(cut||strain||p.stress||p.watch)?act('watch',p.watch?'On watch':'Watch £'+watchPrice,'',p.watch||g.cash<watchPrice):''}</div>`
  if(p.watch||!hand&&(strain||cut))html+='<p>A watch holds the connection and prevents added strain for one turn.</p>'
  if(part){
   html+=`<small>${parts[part][0]}${p.off?' · off':''}</small><p>${parts[part][1]}</p><div class="flex">${['heater','cooler'].includes(part)?act('switch',p.off?'Switch on':'Switch off','gold'):''}${act('remove','Recover')}</div>`
  }else{
   html+=`<small>Fit from stock or buy</small><div class="fitgrid">${Object.keys(badges).map(k=>act('fit:'+k,icon(k)+'<span>'+parts[k][0]+'</span>'+cashTag(k),'',unaffordable(k),parts[k][1])).join('')}</div>`
  }
 }
 return html+`<details ${!p?'open':''}><summary>${p?'Reshape this pipe':fee?'Build a bridge · £'+fee:'Lay a pipe'}</summary>
 <div class="shapes">${[10,5,3,6,12,9,7,14,13,11,15].map(n=>act('lay:'+n,piping({p:n},false,false),'',n===p?.p||fee>g.cash,'Join '+['north','east','south','west'].filter((_,i)=>n&(1<<i)).join(', '))).join('')}</div></details>`
}
function stationPanel(j){
 const c=clients[j.id],d=f.deliveries[g.jobs.indexOf(j)]
 const gate=j.gate??(j.id===2?g.gate:null)
 const jumpTo=gate!=null&&(!f.links.has(j.pos)||j.gate!=null)?gate:j.pos+(j.inlet===8?-1:1)
 const tip=j.id===2?'Cool trains need 90–130°. Hot trains need 140–215°. Use the final railway pipes to adjust heat.':c.note
 const problem=!d.ok?'<p class="bad">'+d.cause+' · '+(hand?'trial failed':'−'+d.penalty+' trust')+'</p>':''
 const payment=j.owed?btn((hand?'settle:':'pay:')+sel,'Pay £'+j.owed*claimPrice,'',g.cash<j.owed*claimPrice||(!hand&&!g.actions)):''
 return `<div class="row"><h3>${c.name} · ${coord(sel)}</h3><small>${c.kind}</small></div>
 ${problem}
 <p>${d.setup?'Keep shut until turn '+(j.starts+1):'Need '+amountText(d)+' · '+d.min+'–'+d.max+'°'} · £${d.pay} per delivery.<br>${d.heat==null?'Line cut':'Receiving '+d.amount+' at '+d.heat+'°'}${d.makeup?' · claim replaced':''}</p>
 ${serviceAdvice(g,j,d,offset,hand)}
 ${j.late>=2&&!hand?'<p class="bad">'+(essential(j.id)?'Another outage here revokes your charter.':'Missing again costs 2 trust.')+'</p>':''}
 ${hand?'<small>Spring crew manages all valves</small>':`
 <small>Valve · ${j.auto?'Automatic':j.valve}</small><div class="valves">${Array.from({length:8},(_,n)=>act('valve:'+n,n,n===j.valve&&!j.auto?'chosen':'',j.auto||n===j.valve)).join('')}</div>
 ${act('auto',j.auto?'Recover governor':'Fit governor · '+cashTag('governor'),'wide',!j.auto&&unaffordable('governor'))}`}
 ${j.owed?`<div class="claim"><div class="row"><small>${plural(j.owed,'claim')}</small>${payment}</div>${remainingTerms(g,j)}${hand?'':'<p>Pay now or deliver the top of the range manually to replace one order and regain 1 trust.</p>'}</div>`:''}
 ${jump(jumpTo,(jumpTo===gate?'Route':'Inlet')+' · '+coord(jumpTo),'wide')}
 ${quote(j.id,tip)}`
}
function inspector(){
 if(sel===source){
  return `<h3>Boiler · A5</h3>
  <p>${hand?'Meet the new crew’s opening demand of '+finalReview.minimum+' without drawing from the tank.':'Output moves up to '+ramp(g)+' toward your fire setting after each turn. Higher fire makes hotter steam.'}</p>
  <div class="measure"><b>${f.output} steam · ${f.temp[source]}°</b><span>£${f.fuel} coal</span></div>
  <small>Fire setting</small><div class="valves fire">${fires.map(n=>act('fire:'+n,n,n===g.fire?'chosen':'',n===g.fire)).join('')}</div>
  ${hand?'':btn('compare','Compare fire settings','wide')}
  ${hand?'':act('vent',g.vent?'Vent armed':'Vent up to 8 after delivery','wide',g.vent)}
  <p>${f.overflow?'Excess adds '+f.surge+' pressure to every connected pipe.':'No excess pressure.'} ${f.vented?f.vented+' steam vented.':''}</p>
  ${!hand&&g.t<47||g.refill?`<section class="cylinder"><small>Emergency cylinder</small><p>${g.refill?'Refilling. Three steam come off this turn’s supply.':g.cylinder?'Open. B5 takes strain and the cylinder will draw 3 steam next turn.':'Borrow 3 steam now. B5 takes strain. Repay 3 automatically next turn.'}</p>
  ${act('cylinder',g.refill?'Refilling · −3':g.cylinder?'Open · +3':'Open cylinder · +3','wide',g.refill||g.cylinder||g.pipes[41].broken)}</section>`:''}
  <small>Conditions</small><p>${weatherText(hand?0:g.t)}${g.works.includes('spans')?' · Bridges covered':''}</p>`
 }
 const j=g.jobs.find(job=>job.pos===sel)
 return j?stationPanel(j):pipePanel(g.pipes[sel])
}

function timeline(){
 if(hand)return `<div class="handover"><small>Spring inspection · ${plural(g.actions,'action')} left</small><h3>${finalReview.title}</h3></div>`
 return `<div class="timeline" aria-label="Select a turn to plan">${views.map(({state,frame,skipped,failed},i)=>{
  const queued=program[state.t]?.length||0
  const warning=skipped.length||failed||frame.misses||frame.burst.length||frame.active&&!frame.aided
  const symbol=skipped.length?'!':failed||frame.burst.length?'×':frame.misses?'!':frame.active&&!frame.aided?'!':frame.danger.length?'▲':frame.bonus?'★':'✓'
  const note=failed?'Charter at risk':warning?'Check orders':frame.danger.length?'Strain':'Service clear'
  return btn('time:'+i,`<span>${i===0?'Now':state.t+1} <b class="${warning?'bad':frame.danger.length?'warn':'good'}">${symbol}</b></span><small>${queued?'●'.repeat(queued):'–'}</small>`,
   'tick '+(offset===i?'here ':'')+(coach?.when===state.t&&offset!==i?'point':''),playing,'Turn '+(state.t+1)+'. '+note+'. '+plural(queued,'order'))
 }).join('')}</div>`
}
function actionList(){
 const list=program[g.t]||[]
 return list.map(([type,index,value],i)=>{
  const name=type==='fit'?parts[value][0]:type==='project'?projects[value].name:type==='call'?value==='aid'?'Relief':value==='show'?'Fair':'Stand down':names[type]
  const detail=['valve','fire'].includes(type)?' '+value:''
  return btn('cancel:'+i,(type==='project'||type==='call'?'':coord(index)+' ')+name+detail+' ×',views[offset].skipped.includes(i)?'invalid':'',playing,'Cancel '+name+detail)
 }).join('')
}
function ledger(){
 const list=g.jobs.map((j,i)=>{
  const d=f.deliveries[i],title=labelFor(j)
  const status=!d.ok?d.cause:j.owed?plural(j.owed,'claim'):d.setup?'Setup':!d.low?'On call':d.makeup?'Replaced':d.amount>d.low?'+1 spare':'Serving'
  return btn('select:'+j.pos,`${face(j.id)}<span>${title}${j.auto||hand?' ⚙':''}<small>${coord(j.pos)} · ${d.heat==null?'Unlinked':d.heat+'°'}</small></span><span class="${!d.ok?'bad':j.owed?'warn':'good'}">${d.amount} / ${amountText(d)}<small>${status}</small></span>`,'job '+(j.pos===sel?'selected':''))
 })
 return `<div class="row"><h2>Service ledger</h2><small>${hand?'Trial':signed(f.earn)+' net'}</small></div>
 <p>Delivery / required range</p><div class="ledger"><small>Public lines · First draw</small>${list.slice(0,2).join('')}
 <small>Contracts · ${plural(claims(g),'claim')}</small>${list.slice(2).join('')}</div>`
}
function office(){
 const call=f.call
 if(hand)return `<h3>Last maintenance</h3><p>Test the spring fire, check the main and settle any claims. The new crew operates the valves.</p>${btn('review','Review the charter','wide gold')}`
 const possible=offersOpen(g)
 const a=invitation(shift(g.t))
 const nextDeposit=g.scalePos!=null&&g.nextScale<48
 const status=g.held===2&&call?call.done:call?call.title+' · '+g.held+'/2 extra turns':possible?a.title+' or the Great Wheel':'Telegraph office'
 const event=closure(g)
 return `<section class="office">
 <div class="miniScene">${plate(season(g.t))}<h3>${conditions(g.t).title}</h3></div>
 <p>${conditions(g.t).note}</p>
 ${winterPeak(g)?'<p class="warn">'+winterPeak(g).line+'</p>':''}
 ${event?`<p class="warn">${closureText(g)}</p>`:''}
 ${a?btn('desk:calls',icon('mail')+status,'wide '+(possible?'invite':'')):''}
 <div class="flex">${btn('desk:works',icon('works')+' Works · '+g.works.length)}${btn('desk:charter','Charter')}</div>
 <p class="log">£${f.income} fees · £${f.fuel} coal${f.upkeep?' · £'+f.upkeep+' line crews':''}${f.callPay+f.bonus?' · £'+(f.callPay+f.bonus)+' bonus':''}${f.burst.length?' · £10 repairs':''}</p>
 <p class="log">${g.events.join(' · ')||(!g.t?'First light. No steam delivered yet.':'No incidents last turn.')}</p>
 ${nextDeposit?jump(g.scalePos,'Scale at '+coord(g.scalePos)+' after turn '+g.nextScale,'bare deposit'):''}</section>`
}
function issueText(){
 if(views[offset].skipped.length)return {text:'Order conflict. Cancel the red order below the map.',level:'bad',action:'orders'}
 if(f.burst.length)return {text:'Rupture at '+coord(f.burst[0])+' after delivery',action:'select:'+f.burst[0],level:'bad'}
 const k=f.deliveries.findIndex(d=>!d.ok)
 if(k>=0){
  const d=f.deliveries[k]
  return {text:labelFor(g.jobs[k])+' · '+d.cause+(hand?'':' · −'+d.penalty+' trust')+(f.misses>1?' (+'+(f.misses-1)+')':''),action:'select:'+g.jobs[k].pos,level:'bad'}
 }
 if(f.active&&!f.aided)return {text:f.call.title+' · '+f.reason,level:'bad',action:'select:40'}
 const exposed=f.danger.filter(i=>!f.watched.includes(i))
 if(exposed.length)return {text:'Strain · '+exposed.slice(0,3).map(coord).join(', ')+(exposed.length>3?' +'+(exposed.length-3):''),action:'select:'+exposed[0],level:'warn'}
 if(f.watched.length)return {text:'Watch holds · '+f.watched.map(coord).join(', '),action:'select:'+f.watched[0],level:'good'}
 if(hand&&!finalReview.selfSufficient)return {text:'Spring demand needs fire '+finalReview.minimum+' or higher',action:'select:40',level:'bad'}
 if(hand)return {text:'Spring trial clear · review handover',action:'review',level:'good'}
 if(focus)return {text:'Check turn '+(focus.state.t+1)+' · '+(focus.frame.burst.length?'rupture':focus.skipped.length?'order conflict':'service due'),level:'warn',action:'time:'+views.indexOf(focus)}
 return {text:f.bonus?'Perfect shift · +£16':f.active&&f.aided?f.call.title+' · supplied':'All scheduled service covered',action:'forecast',level:'good'}
}
function briefing(){
 if(coach)return btn(coach.action,face(10)+'<span>'+coach.text+'</span>'+icon('next'),'tip mentor')
 if(hand)return btn('review',icon('book')+'<span>Three maintenance actions. Settle claims before signing.</span>'+icon('next'),'tip')
 const event=closure(g)
 const a=invitation(shift(g.t))
 const ice=conditions(g.t).ice,peak=winterPeak(g)
 const blockedJoint=event?.route.slice(1,-1).find(([i,n])=>g.pipes[i]?.p!==n)
 if(event&&blockedJoint)return btn('select:'+blockedJoint[0],icon('gear')+'<span>'+coord(event.joint)+' closes '+(event.first+1)+'–'+(event.last+1)+'. Check the detour at '+coord(blockedJoint[0])+'.</span>'+icon('next'),'tip special')
 if(peak&&g.t>=peak.first-1&&g.t<=peak.last&&!peak.job.auto&&peak.job.valve!==peak.low)
  return btn((g.t<peak.first&&views[offset+1]?'plan:'+(offset+1)+',':'select:')+peak.job.pos,face(peak.job.id)+'<span>'+peak.title+' · '+peak.line+'</span>'+icon('next'),'tip special')
 if(ice&&f.danger.includes(41)&&!g.pipes[41].watch)return btn('select:41',icon('cooler')+'<span>Ice at B5. '+(g.pipes[41].banded?'Watch or reduce excess pressure.':'Reinforce or stand watch.')+'</span>'+icon('next'),'tip special')
 if(offersOpen(g)&&!f.call)return btn('desk:calls',icon('mail')+'<span>'+a.title+' or the Great Wheel · '+(a.first+1)+'–'+(a.last+1)+'</span>'+icon('next'),'tip')
 if(g.choice){
  const call=f.call
  const text=g.held===2?call.done:call.title+' · +'+call.extra+' on '+(call.first+1)+'–'+(call.last+1)+' · '+g.held+'/2 served'
  return btn('desk:calls',face(call.id)+'<span>'+text+'</span>'+icon('next'),'tip')
 }
 if(g.refill&&!hand)return btn('select:40',icon('clock')+'<span>Recharging the cylinder takes 3 steam this turn.</span>'+icon('next'),'tip special')
 if(g.events.length)return btn('ledger',icon('book')+'<span>'+g.events.join(' · ')+'</span>'+icon('next'),'tip')
 return btn('forecast',icon('chart')+'<span>'+shiftPrize(g)+'</span>'+icon('next'),'tip')
}
function header(){
 const current=hand?'Spring':seasons[season(g.t)]
 return `<header><div class="skyline">${city(g,f.deliveries,f.active&&f.aided&&f.call?.fee>0)}</div>
 <div class="headerbody">
 <div class="brand">${logo}<div><h1>Crown <i>&amp;</i> Copper</h1><small>${g.name} · ${current} ${hand?1894:1893}</small></div></div>
 <div class="stats">${smallStat('Trust',g.rep+'/12')}${smallStat('Funds','£'+g.cash)}${btn('menu',icon('menu')+'<span>Menu</span>','menu',false,'Game menu')}</div>
 </div></header>`
}
function dashboard(){
 const status=issueText(),queued=program[g.t]?.length
 const planLabel=hand?(queued?plural(queued,'order'):'Orders'):pinned?'Compare':'Plans'+(queued?' · '+queued:'')
 return `${header()}
 ${stored?'':'<p role="status">Storage unavailable. This session will end when you leave.</p>'}
 <nav class="compact">${btn(hand?'review':'desk:works',icon('works')+(hand?'Report':'Town hall'))}${btn('ledger',icon('book')+' Ledger')}${btn('forecast',icon('chart')+' Forecast')}${btn('zoom',icon('zoom')+(zoom?' Fit':' Zoom'))}</nav>
 <div class="layout" style="--rows:${(g.jobs[3].pos-9)/10+2}">
 <aside class="left"><section class="panel services">${ledger()}</section><section class="panel news">${office()}</section></aside>
 <section class="panel map ${offset?'preview':''}">
 <div class="row plate"><h2>${hand?'The thaw':(offset?'Plan ':'Turn ')+(g.t+1)+' / 48'}</h2><span>${playing?'Running…':notice||(hand?'Handover':'Shift '+(shift(g.t)+1)+' · '+conditions(g.t).title)}</span></div>
 ${timeline()}${briefing()}
 <div class="viewport" aria-label="Steam main"><div class="board ${zoom?'zoomed':''}">${board()}</div></div>
 ${queued?`<div class="commands">${actionList()}</div>`:''}
 <div class="readout">${btn(status.action,status.text+' ›',status.level+' bare')}${btn('orders',planLabel,'bare'+(pinned?' pinned':''))}</div>
 </section>
 <aside class="right"><section class="panel inspector">${inspector()}</section>
 <section class="panel prediction"><div class="row"><h2>Forecast</h2>${btn('forecast','Full table','mini')}</div><p>Delivery / minimum · after orders</p>${forecastTable(g,views,offset,hand)}</section></aside>
 </div>
 <section class="compact tickets">${g.jobs.map((j,i)=>{
  const d=f.deliveries[i]
  return btn('select:'+j.pos,`<span>${labelFor(j)}${j.owed?' !':''}</span><strong class="${d.ok?'good':'bad'}">${d.amount} / ${amountText(d)}</strong>`)
 }).join('')}</section>
 ${footer()}`
}
function footer(){
 const queued=program[g.t]?.length
 const conflict=!!views[offset].skipped.length
 const spent=(program[g.t]||[]).filter(([type],i)=>!views[offset].skipped.includes(i)&&(!hand||!['pay','refund'].includes(type))).length
 const risky=f.burst.length||f.misses||views[offset].failed
 const buttons=hand?btn('review','Review handover','gold return'):offset?btn('time:0','Back to now','gold return'):playing?btn('stop','Pause','gold return'):btn('run','Run shift','',false,'Run shift')+btn('next','Advance ▸',risky?'caution':'gold',conflict)
 return `<footer><div class="controls">
 ${btn('select:40',dial(f.output/22)+'<span>Fire'+(f.advance?(f.advance>0?' +3':' −3'):'')+'<strong>'+f.output+(hand?'':' → '+g.fire)+'</strong></span>','meter')}
 ${btn('forecast',dial(Math.min(1,g.stock/f.cap))+'<span>Tank · '+f.cap+'<strong>'+g.stock+' → '+f.stock+'</strong></span>','meter')}
 <div class="balance"><small>${offset?'Plan ':''}${plural(g.actions,'action')}</small><span>${'◆'.repeat(g.actions)}${'◇'.repeat(spent)}</span></div>
 ${btn('undo',icon('undo')+' Undo','undo',playing||!queued)}
 ${buttons}</div></footer>`
}

function render(){
 g=live
 hand=live.phase==='handover'
 document.body.dataset.season=hand?'spring':seasons[season(g.t)].toLowerCase()
 if(intro)root.innerHTML=opening(live,prefs,stored)
 else if(resting){
  root.innerHTML=restPage(live,prefs,stored)
  document.getElementById('memo').value=memo
 }
 else if(g.phase==='council')root.innerHTML=councilPage(g)
 else if(g.phase==='draft')root.innerHTML=drawPage(g)
 else if(['lost','filed'].includes(g.phase))root.innerHTML=conclusion(g)
 else{
  if(hand){
   const last=lastOrders(live,program[48])
   finalReview=last.report
   views=[{state:last.state,frame:finalReview.frame,skipped:last.skipped,failed:false}]
  }else views=rehearse(live,program)
  offset=Math.max(0,Math.min(offset,views.length-1))
  g=views[offset].state
  f=views[offset].frame
  focus=views.find(blocked)
  coach=tutorial()
  root.innerHTML=dashboard()
  announce.textContent=(hand?'Spring trial':(offset?'Planning turn ':'Turn ')+(g.t+1))+'. '+plural(g.actions,'action')+' left. '+issueText().text
 }
 preserve()
}
function closeSheet(){
 if(modal.open)modal.close()
 sheet=''
}
function show(body,page='',large=false){
 sheet=page
 modal.className=large?'large':''
 modal.innerHTML=`<div class="dialog-top"><small>${intro?'The Winter Commission':live.phase==='council'?'Summer council':live.phase==='draft'?'Between shifts':hand?'Spring 1894':g.phase==='play'?(offset?'Planning ':'')+'Turn '+(g.t+1)+' · '+plural(g.actions,'action'):'Council record'}</small>${btn('close',icon('close'),'close',false,'Close')}</div><div class="dialog-body">${body}</div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function menu(){
 return `<h2>Steam office</h2><p>Map № ${g.startSeed} · ${stored?'Saved on this device':'Session only'}</p>
 <div class="menurows">${btn('help',icon('book')+' Handbook')}${btn('desk:charter',icon('works')+' Charter')}
 ${btn('sound',icon(prefs.sound?'sound':'mute')+' Sound '+(prefs.sound?'on':'off'))}${btn('tips','Coaching '+(prefs.coach?'on':'off'))}
 ${btn('desk:log','Service record')}${btn('reset','Restart…')}</div>
 <p>Each turn waits for you. Select a numbered turn to plan work. Run shift stops before trouble. Advance commits the selected orders for the present turn.</p>
 ${restSelector(prefs)}
 ${btn('rest',icon('clock')+' Put away the keys','wide')}
 <small>Version 0.3 · Winter Commission</small>`
}
function sheetInspection(){show(inspection(g,finalReview,views[0].skipped.length),'review',true)}
function shiftAhead(){
 const previous=live.t
 pinned=null
 const resolved=step(views[0].state)
 receipt=resolved
 live=views[0].state
 delete program[previous]
 offset=0
 notice='Turn '+live.t+' · '+signed(resolved.earn)
 noiseFor(resolved.burst.length?'burst':live.phase!=='play'?'stamp':resolved.active||resolved.vented||resolved.deliveries[3].amount?'steam':'turn')
 if(live.phase!=='play'){
  playing=false
  program={}
  if(live.phase==='handover')sel=source
  if(['draft','council'].includes(live.phase))resting=prefs.pause==='shift'||prefs.pause==='season'&&live.t%12===0
 }
}
function position(){
 const view=document.querySelector('.viewport')
 return [view?.scrollLeft||0,view?.scrollTop||0]
}
function repaint([x,y]=[0,0],follow=false){
 render()
 if(receipt){
  deliveryMotion(live,receipt)
  receipt=null
 }
 const view=document.querySelector('.viewport')
 if(!view)return
 view.scrollLeft=x
 view.scrollTop=y
 if(follow){
  const tile=view.querySelector('.selected')
  if(!tile)return
  const r=tile.getBoundingClientRect(),box=view.getBoundingClientRect()
  if(r.right>box.right+1||r.left<box.left-1)view.scrollLeft+=r.left-box.left+(r.width-box.width)/2
  if(r.bottom>box.bottom+1)view.scrollTop+=r.bottom-box.bottom+4
  if(r.top<box.top-1)view.scrollTop+=r.top-box.top-4
 }
}
function pause(){
 playing=false
 clearTimeout(timer)
}
function autoplay(){
 if(!playing)return
 const pos=position(),old=live.phase
 if(blocked(views[0])){
  pause()
  notice='Paused · check service'
 }else shiftAhead()
 repaint(pos)
 if(live.phase!==old){
  window.scrollTo(0,0)
  if(hand)sheetInspection()
 }
 if(playing)timer=setTimeout(autoplay,820)
}
function startOver(seed){
 live=seed==null?fresh():run(seed)
 sel=live.gate
 intro=true
 resting=false
 memo=''
 offset=0
 program={}
 pinned=null
 zoom=false
 notice=''
 views=[]
 closeSheet()
 render()
 window.scrollTo(0,0)
}
function addCommand(type,arg,n){
 const op=type==='settle'?'pay':type
 const who=type==='settle'?n:['call','project','fire','vent','cylinder'].includes(type)?source:sel
 const value=op==='call'&&arg==='none'?null:['fit','call','project'].includes(op)?arg:n
 const cmd=[op,who,value]
 if(!(hand?amend:order)(structuredClone(g),...cmd))return false
 ;(program[g.t]??=[]).push(cmd)
 noiseFor(['vent','cylinder'].includes(type)?'steam':op==='project'||op==='pay'?'stamp':'turn')
 return true
}
function dispatch(raw){
 const [type,arg]=raw.split(':'),n=arg==null?null:Number(arg)
 const pos=position(),oldPhase=live.phase,prior=sheet
 if(playing){pause();if(type!=='stop')repaint(pos)}
 if(type==='close')return closeSheet()
 if(type==='rest'||type==='resume'){
  closeSheet()
  resting=type==='rest'
  repaint([0,0],!resting)
  window.scrollTo(0,0)
  return
 }
 if(type==='menu')return show(menu(),'menu')
 if(type==='help')return show(guide(g),'help',true)
 if(type==='details')return show(charter(g),'details',true)
 if(type==='review')return sheetInspection()
 if(type==='pledge')return show(pledgePage(live,arg),'pledge')
 if(type==='quote')return show(quotationPage(live,n),'contract',true)
 if(type==='survey')return show(surveyPage(live),'survey')
 if(type==='loadseed'){
  const val=modal.querySelector('#seed').value.trim()
  if(!/^\d{1,10}$/.test(val)||Number(val)>4294967295){
   modal.querySelector('#input-error').textContent='Use a whole number from 0 to 4294967295.'
   return
  }
  return startOver(Number(val))
 }
 if(type==='reroll'||type==='new')return startOver()
 if(type==='same')return startOver(live.startSeed)
 if(type==='tips'||type==='sound'){
  const key=type==='tips'?'coach':'sound'
  prefs[key]=!prefs[key]
  if(key==='sound')noiseFor('steam')
  repaint(pos)
  if(modal.open)show(menu(),'menu')
  return
 }
 if(type==='reset')return show('<h2>Return the keys?</h2><p>Restarting replaces this commission and its plan on this device.</p><div class="flex">'+btn('same','Replay map')+btn('new','New survey')+btn('close','Keep playing','gold')+'</div>')
 if(type==='desk')return show(cityDesk(g,arg,hand||intro||live.phase!=='play'),'desk',arg==='charter')
 if(type==='ledger')return show(g.phase==='draft'?bookLedger(g,false):ledger()+office()+btn('desk:log','Full record','wide'),'ledger')
 if(type==='compare')return show(stokerPage(g,fireStudy(live,program,g.t)),'compare',true)
 if(type==='forecast')return show(forecastPage(g,views,offset,hand),'forecast',true)
 if(type==='orders'){
  if(hand)return show('<h2>Maintenance orders</h2><p>Tap an order to cancel it. A red order needs a prerequisite or a free action.</p><div class="flex">'+(actionList()||'No orders yet.')+'</div>','orders')
  const current=planResult(views)
  const other=pinned&&planResult(rehearse(live,pinned.program))
  const same=pinned&&views.every(v=>JSON.stringify(pinned.program[v.state.t]||[])===JSON.stringify(program[v.state.t]||[]))
  return show(plansPage(g,current,other,same,actionList()),'orders',true)
 }
 if(['pin','swapplan','unpin'].includes(type)){
  if(live.phase!=='play'||intro||resting)return
  if(type==='pin'&&!pinned)pinned={at:live.t,program:structuredClone(program)}
  else if(type==='swapplan'&&pinned)[program,pinned.program]=[pinned.program,program]
  else if(type==='unpin')pinned=null
  else return
  closeSheet()
  notice=type==='pin'?'Plan pinned':type==='swapplan'?'Plans swapped':''
  repaint(pos)
  noiseFor('stamp')
  if(type==='swapplan')dispatch('orders')
  return
 }
 if(type==='run'){
  if(offset!==0||hand||live.phase!=='play')return
  closeSheet()
  playing=true
  autoplay()
  return
 }
 const grow=type==='take'&&typeof live.draw[n]==='number'
 notice=''
 if(type==='start'){
  intro=false
  noiseFor('stamp')
 }else if(type==='stop')pause()
 else if(type==='time')offset=n
 else if(type==='zoom')zoom=!zoom
 else if(type==='promise'){
  if(!promise(live,arg))return
  noiseFor('stamp')
 }else if(type==='take'){
  const card=live.draw[n]
  if(!take(live,card))return
  sel=grow?live.jobs.at(-1).gate:closure(live)?.route[2][0]??source
  zoom=false
  noiseFor('stamp')
 }else if(type==='next'||type==='force'){
  if(offset||hand||live.phase!=='play'||views[0].skipped.length)return
  if(type==='next'&&views[0].failed)return show('<h2>Charter in jeopardy</h2><p>These orders will end the commission. Inspect the red indicators to change your plan.</p><div class="flex">'+btn('close','Keep planning','gold')+btn('force','Advance anyway','caution')+'</div>')
  shiftAhead()
 }else if(type==='file'){
  if(!hand||views[0].skipped.length||!file(g))return
  live=g
  if(finalReview.rank>1&&finalReview.pledge?.done){
   prefs.seals??=[]
   if(!prefs.seals.includes(g.pledge))prefs.seals.push(g.pledge)
  }
  program={}
  noiseFor('stamp')
 }else if(type==='choosefire'){
  const choice=fireStudy(live,program,g.t).find(c=>c.setting===n)
  if(!choice||choice.blocked)return
  program[g.t]=choice.commands
  sel=source
  noiseFor('turn')
 }else if(type==='cancel'){
  program[g.t].splice(n,1)
 }else if(type==='undo'){
  program[g.t]?.pop()
 }else if(type==='plan'){
  const [time,site]=arg.split(',').map(Number)
  offset=time
  sel=site
 }else if(type==='select'){
  sel=n
 }else if(!addCommand(type,arg,n))return
 closeSheet()
 repaint(pos,['select','plan','take','start','zoom'].includes(type))
 toolMotion(type,['vent','cylinder'].includes(type)?source:sel)
 if(oldPhase!==live.phase||type==='start')window.scrollTo(0,0)
 if(hand&&oldPhase!=='handover'||['refund','settle'].includes(type)&&prior==='review')sheetInspection()
 else if((type==='select'||type==='plan'||grow)&&pocket.matches)show(inspector(),'inspect')
 else if(type==='cancel'&&prior==='orders'&&program[g.t]?.length)dispatch('orders')
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-act]')
 if(!button||button.disabled)return
 const raw=button.dataset.act
 const viaKeyboard=e.detail===0
 if(!['sound','next','run','take','start','force','file'].includes(raw))noiseFor('click')
 dispatch(raw)
 if(viaKeyboard&&!modal.open)root.querySelector('[data-act="'+raw+'"]:not(:disabled)')?.focus({preventScroll:true})
})
modal.addEventListener('cancel',()=>{sheet=''})
modal.addEventListener('click',e=>{
 if(e.target!==modal)return
 const r=modal.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSheet()
})
document.addEventListener('change',e=>{
 if(e.target.id==='restSetting'){
  prefs.pause=e.target.value
  preserve()
 }
})
document.addEventListener('input',e=>{
 if(e.target.id==='memo'){
  memo=e.target.value
  preserve()
 }
})
document.addEventListener('keydown',e=>{
 if(modal.open){
  if(sheet==='survey'&&e.key==='Enter'&&e.target.id==='seed')dispatch('loadseed')
  return
 }
 if(intro||resting||!['play','handover'].includes(live.phase))return
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();dispatch('undo')}
 else if(e.key==='Escape'&&playing)dispatch('stop')
 else if(e.key==='Escape'&&offset)dispatch('time:0')
 else if(e.key==='?'&&!playing)dispatch('help')
 else if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!playing&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault()
  dispatch('time:'+Math.max(0,Math.min(views.length-1,offset+(e.key==='ArrowLeft'?-1:1))))
 }
})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&playing)dispatch('stop')
})
render()
