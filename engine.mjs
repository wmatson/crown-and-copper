import {source, span, lengthOfRun, shift, conditions, clients, essential, projects, parts, coord, goals, target, demand, invitation, roll, site, survey, annex, isolated, prepareDiversion, grantAmount, covenants, patents, patentOrder, lineCost} from './world.mjs'

// A live run is plain JSON. Rehearsing a shift never advances its clock,
// its mechanical state, the survey or the draw stream.
export const claimPrice=12
export const bridgePrice=15
export const watchPrice=4
export const fires=[4,7,10,13,16,19,22]
export function budget(g){
  return 2+Number(g.jobs.length>=5)+Number(g.works.includes('hall')&&g.t%span<2)+Number(g.patents.includes('porter')&&g.t%4===3)
}
function nextScale(g){
  const options=Object.keys(g.pipes).filter(i=>!g.pipes[i].broken&&!g.pipes[i].scale)
  return options.length?Number(options[roll(g,options.length)]):null
}
export function run(seed){
  const g={
    seed:seed>>>0,startSeed:seed>>>0,t:0,phase:'play',cash:48,rep:12,fire:7,output:7,stock:6,vent:false,cylinder:false,refill:false,releases:0,
    pledge:null,refunded:false,patents:[],designs:patentOrder(seed),pipes:{},terrain:{},river:[],jobs:[],works:[],history:[],events:[],journal:[],goals:goals(seed),
    clean:true,awards:0,bursts:0,spent:0,earned:0,fulfilled:0,pressureWatches:0,
    bag:{steel:2,heater:1,cooler:1,governor:1,tank:0,relief:0},
    deck:[3,4,5,6,7,8],choice:null,held:0,nextScale:5,draw:null
  }
  survey(g)
  g.actions=budget(g)
  g.scalePos=nextScale(g)
  return g
}
export function network(g){
  const parent=new Map([[source,null]])
  for(const i of parent.keys()){
    const mask=i===source?2:g.pipes[i]?.p||0
    for(let d=0;d<4;d++){
      if(!(mask&(1<<d))||(d===1&&i%10===9)||(d===3&&i%10===0))continue
      const j=i+[-10,1,10,-1][d],piece=g.pipes[j],back=1<<((d+2)%4)
      if(parent.has(j)||piece?.broken||piece&&isolated(g,j))continue
      if(piece?piece.p&back:g.jobs.some(c=>c.pos===j&&c.inlet===back))parent.set(j,i)
    }
  }
  return parent
}
export function capacity(g,links=network(g)){
  let size=g.works.includes('cistern')?15:10
  for(const i of links.keys())if(g.pipes[i]?.part==='tank')size+=6
  return size
}
export function limit(g,i){
  const p=g.pipes[i]
  const normal=p.banded?22:p.steel?16:g.patents.includes('corset')?10:8
  const deposit=g.patents.includes('mesh')?2:6
  return Math.max(1,normal-(p.scale?deposit:0)-(i===41&&conditions(g.t).ice?6:0))
}
export function thermal(g,links=network(g)){
  const weather=conditions(g.t)
  const temp={[source]:100+g.output*5-weather.loss}
  for(const [i,prev] of links){
    if(i===source)continue
    const p=g.pipes[i]
    const exposure=p?.bridge&&!g.works.includes('spans')?weather.chill:0
    const change=p?.off?0:p?.part==='heater'?40:p?.part==='cooler'?-35:0
    temp[i]=temp[prev]-(p?2:0)+change-exposure
  }
  return temp
}
function drawLoad(sourcePos,amount,links,load){
  for(let i=links.get(sourcePos);i!=null&&i!==source;i=links.get(i))load[i]=(load[i]||0)+amount
}
export function ticket(g){
  return invitation(shift(g.t),g.choice)
}
export function offersOpen(g){
  return shift(g.t)>0&&g.t%span<=2
}
export function ramp(g){return g.patents.includes('stoker')?6:3}
export function priceOfFuel(g){
  const saving=g.patents.includes('condenser')&&g.output<=10?1:0
  return Math.ceil(g.output/conditions(g.t).coal)-saving
}
export function wages(g){
  return lineCost*g.jobs.slice(4).filter(j=>g.t>=j.starts).length
}

// Resolve all current orders against a single shared supply. Requests use
// ledger order, with the two public lines first. Dry pipes draw no steam.
export function inspect(g){
  const links=network(g),temp=thermal(g,links),load={}
  const advance=g.cylinder?3:g.refill?-3:0
  let spare=g.output+advance+g.stock,income=0,misses=0
  const deliveries=g.jobs.map(j=>{
    const req=demand(j,g.t)
    const automated=j.owed&&g.patents.includes('redress')?req.high:req.low
    const amount=links.has(j.pos)?Math.min(spare,j.auto?automated:j.valve):0
    spare-=amount
    drawLoad(j.pos,amount,links,load)
    const heat=temp[j.pos],civic=essential(j.id)
    const ok=amount>=req.low&&amount<=req.high&&(!amount||heat>=req.min&&heat<=req.max)
    const late=req.low?(ok?0:j.late+1):j.late
    const penalty=ok?0:civic||req.low&&late>=3?2:1
    const cause=ok?'':!links.has(j.pos)?'Line cut':
      amount<req.low?(j.auto||j.valve>=req.low?'Supply short':'Open valve'):
      amount>req.high?(req.high?'Reduce flow':'Shut valve'):heat<req.min?'Too cold':'Too hot'
    const makeup=!civic&&ok&&req.low>0&&amount===req.high&&j.owed>0
    if(!ok)misses++
    else if(req.low)income+=req.pay
    return {...req,amount,heat,ok,late,penalty,cause,makeup}
  })
  const call=ticket(g)
  const active=!!call&&g.t>=call.first&&g.t<=call.last
  let aided=false,extra=0,reason='',callPay=0
  if(active){
    const k=g.jobs.findIndex(j=>j.id===call.id)
    const d=deliveries[k]
    if(!d.ok)reason='Restore '+clients[call.id].name+' first'
    else if(spare<call.extra)reason='Need '+(call.extra-spare)+' more steam'
    else{
      extra=call.extra
      aided=true
      drawLoad(g.jobs[k].pos,extra,links,load)
      spare-=extra
      if(g.t===call.last&&g.held===1)callPay=call.fee
    }
  }
  const cap=capacity(g,links)
  let vented=0
  if(g.vent){vented=Math.min(8,spare);spare-=vented}
  for(const i of links.keys())if(g.pipes[i]?.part==='relief'){
    const amount=Math.min(5,Math.max(0,spare-cap))
    spare-=amount
    vented+=amount
  }
  const overflow=Math.max(0,spare-cap),danger=[],burst=[],watched=[]
  const surge=g.patents.includes('equaliser')?Math.ceil(overflow/2):overflow
  for(const key of Object.keys(g.pipes)){
    const i=Number(key),p=g.pipes[i]
    const pressure=(load[i]||0)+(links.has(i)?surge:0)
    const hot=load[i]&&temp[i]>(p.steel?220:185)
    if(!p.broken&&(pressure>limit(g,i)||hot||i===41&&g.cylinder)){
      danger.push(i)
      if(p.watch)watched.push(i)
      // The first rupture dumps the reserve and vents the whole main.
      else if(p.stress>=2&&!burst.length)burst.push(i)
    }
  }
  const stock=burst.length?0:Math.min(spare,cap)
  const clean=g.clean&&!misses&&!burst.length
  const bonus=g.t%span===span-1&&clean&&stock>=target(g)&&stock<=target(g)+2?16:0
  const fuel=priceOfFuel(g),upkeep=wages(g)
  const cost=fuel+upkeep+10*burst.length
  return {output:g.output,advance,links,temp,load,deliveries,cap,overflow,surge,fuel,upkeep,danger,burst,stock,clean,bonus,
    income,cost,earn:income+callPay+bonus-cost,misses,call,extra,aided,active,reason,watched,vented,callPay}
}
function draft(g){
  // One permanent contract or a free box of parts. At most six commercial
  // additions can be accepted. Keep the last winter shift about survival.
  const items=Object.keys(parts)
  const draws=[]
  if(g.deck.length&&g.t<42)draws.push(g.deck.splice(roll(g,g.deck.length),1)[0])
  while(draws.length<3)draws.push(items.splice(roll(g,items.length),1)[0])
  if(g.t>=12)draws[2]=g.designs.shift()
  g.draw=draws
  g.phase=g.t===12?'council':'draft'
}
export function promise(g,key){
  if(g.phase!=='council'||(key!=='none'&&!Object.hasOwn(covenants,key)))return false
  if(key!=='none'){
    g.pledge=key
    g.cash+=grantAmount
    g.earned+=grantAmount
  }
  g.phase='draft'
  return true
}
export function take(g,card){
  if(g.phase!=='draft'||!g.draw.includes(card))return false
  if(typeof card==='number')annex(g,card)
  else if(Object.hasOwn(patents,card))g.patents.push(card)
  else g.bag[card]+=card==='steel'?3:1
  g.phase='play'
  g.draw=null
  prepareDiversion(g)
  g.actions=budget(g)
  return true
}

function resolveService(g,f){
  f.deliveries.forEach((d,i)=>{
    const j=g.jobs[i],name=clients[j.id].name
    if(j.late&&d.ok&&d.low&&essential(j.id))g.journal.push({t:g.t,id:j.id,kind:'back'})
    j.late=d.late
    if(d.low||!d.ok)j.due++
    if(d.ok&&d.low){j.served++;g.fulfilled++}
    if(!d.ok){
      g.journal.push({t:g.t,id:j.id,kind:'miss',cause:d.cause})
      g.rep-=d.penalty
      if(g.t>=36)j.winterMisses++
      if(!essential(j.id))j.owed++
      g.events.push(name+' · '+d.cause+' (−'+d.penalty+' trust)')
    }else if(d.makeup){
      j.owed--
      j.madeUp++
      g.journal.push({t:g.t,id:j.id,kind:'extra'})
      g.rep=Math.min(12,g.rep+1)
      g.events.push(name+' · made good one claim')
    }
  })
  if(f.active){
    if(f.aided)g.held++
    else g.events.push(f.reason)
    if(g.t===f.call.last){
      if(g.held===2){
        g.events.push(f.call.done)
        if(g.choice==='aid')g.rep=Math.min(12,g.rep+1)
      }else g.events.push('The extra line fell short.')
    }
  }
}
function resolveStress(g,f){
  for(const [key,p] of Object.entries(g.pipes)){
    const i=Number(key)
    if(!f.danger.includes(i))p.stress=g.patents.includes('spring')?0:Math.max(0,p.stress-1)
    else if(!p.watch)p.stress=Math.min(2,p.stress+1)
    if(p.watch){g.pressureWatches++;delete p.watch}
    if(f.burst.includes(i)){
      p.broken=true
      p.stress=0
      g.rep--
      g.bursts++
      g.events.push('Rupture at '+coord(i))
    }
  }
}
export function loss(g){
  if(g.jobs.some(j=>essential(j.id)&&j.late>=3))return 'Three consecutive outages closed a public line.'
  if(g.rep<=0)return 'The council withdrew its trust.'
  if(g.cash<0)return 'The works could no longer buy coal.'
  return ''
}
export function step(g){
  if(g.phase!=='play')return
  const f=inspect(g)
  g.events=[]
  g.cash+=f.earn
  g.earned+=f.income+f.bonus+f.callPay
  g.spent+=f.cost
  g.clean=f.clean
  if(f.bonus){g.awards++;g.events.push('Exhibition prize +£16')}
  resolveService(g,f)
  resolveStress(g,f)
  g.stock=f.stock
  g.output+=Math.sign(g.fire-g.output)*Math.min(ramp(g),Math.abs(g.fire-g.output))
  g.vent=false
  if(g.cylinder){
    g.releases++
    g.events.push('Cylinder refills from the next 3 steam')
  }
  g.refill=g.cylinder
  g.cylinder=false
  g.t++
  if(g.t===g.nextScale&&g.t<lengthOfRun){
    if(g.scalePos!==null&&g.pipes[g.scalePos]&&!g.pipes[g.scalePos].broken){
      g.pipes[g.scalePos].scale=true
      g.events.push('Scale at '+coord(g.scalePos))
    }
    g.nextScale+=5
    g.scalePos=nextScale(g)
  }
  g.actions=budget(g)
  if(g.t%span===0){
    g.history.push({choice:g.choice,held:g.held,bonus:f.bonus,missFree:g.clean,stock:g.stock,
      jobs:g.jobs.length,works:g.works.length,served:g.fulfilled,rep:g.rep,cash:g.cash,claims:claims(g)})
    g.choice=null
    g.held=0
    g.clean=true
  }
  if(loss(g))g.phase='lost'
  else if(g.t>=lengthOfRun){g.phase='handover';g.actions=3}
  else if(g.t%span===0)draft(g)
  return f
}

function debit(g,cost){
  if(cost>g.cash)return false
  g.cash-=cost
  g.spent+=cost
  return true
}
function stockPart(g,key){
  if(g.bag[key]>0){g.bag[key]--;return true}
  return debit(g,parts[key][2])
}
function repair(p){
  p.broken=false
  p.scale=false
  p.stress=0
}
export function claims(g){return g.jobs.reduce((sum,j)=>sum+j.owed,0)}
function payClaim(g,pos){
  const j=g.jobs.find(job=>job.pos===pos)
  if(!j?.owed||!debit(g,j.owed*claimPrice))return false
  g.journal.push({t:g.t,id:j.id,kind:'paid',count:j.owed})
  j.paid+=j.owed
  j.owed=0
  return true
}
export function settle(g,pos){
  return g.phase==='handover'&&payClaim(g,pos)
}
export function order(g,type,i,value){
  if(g.phase!=='play'||!g.actions)return false
  const p=g.pipes[i],job=g.jobs.find(j=>j.pos===i)
  if(type==='fire'&&fires.includes(value)&&value!==g.fire)g.fire=value
  else if(type==='vent'&&!g.vent)g.vent=true
  else if(type==='cylinder'&&g.t<lengthOfRun-1&&!g.cylinder&&!g.refill&&!g.pipes[41].broken)g.cylinder=true
  else if(type==='valve'&&job&&!job.auto&&job.valve!==value&&Number.isInteger(value)&&value>=0&&value<=7)job.valve=value
  else if(type==='auto'&&job&&(job.auto||stockPart(g,'governor'))){
    if(job.auto)g.bag.governor++
    job.auto=!job.auto
  }
  else if(type==='repair'&&p?.broken)repair(p)
  else if(type==='clean'&&p?.scale)p.scale=false
  else if(type==='rotate'&&p&&!p.broken&&p.p!==15)p.p=(p.p<<1&15)|(p.p>>3)
  else if(type==='lay'&&Number.isInteger(i)&&i>=0&&i<g.rows*10&&i!==source&&!job&&!p?.broken
    &&p?.p!==value&&Number.isInteger(value)&&[3,5,6,7,9,10,11,12,13,14,15].includes(value)){
    if(p)p.p=value
    else if(!g.terrain[i])g.pipes[i]=site(value)
    else if(g.terrain[i]==='river'&&debit(g,bridgePrice))g.pipes[i]={...site(value),bridge:true}
    else return false
  }
  else if(type==='steel'&&p&&!p.banded&&stockPart(g,'steel')){
    if(p.steel)p.banded=true
    p.steel=true
  }
  else if(type==='fit'&&p&&!p.part&&['tank','heater','cooler','relief'].includes(value)&&stockPart(g,value)){
    p.part=value
    p.off=false
  }
  else if(type==='switch'&&['heater','cooler'].includes(p?.part))p.off=!p.off
  else if(type==='remove'&&p?.part){g.bag[p.part]++;delete p.part}
  else if(type==='watch'&&p&&!p.broken&&!p.watch&&debit(g,watchPrice))p.watch=true
  else if(type==='pay'&&payClaim(g,i)){}
  else if(type==='project'&&Object.hasOwn(projects,value)&&!g.works.includes(value)&&debit(g,projects[value].price)){
    g.works.push(value)
    if(value==='cistern')g.stock+=3
    if(value==='foundry'){
      g.bag.steel+=2
      for(const pipe of Object.values(g.pipes)){
        if(pipe.broken)repair(pipe)
        pipe.scale=false
      }
    }
  }
  else if(type==='call'&&offersOpen(g)&&['aid','show',null].includes(value)&&g.choice!==value)g.choice=value
  else return false
  g.actions--
  return true
}

// Rehearse through the next draft. Only the copy spends steam, money and actions.
export function rehearse(live,program={}){
  const model=structuredClone(live),views=[]
  const end=Math.min(lengthOfRun,live.t+span-live.t%span)
  while(model.phase==='play'&&model.t<end){
    const skipped=[]
    const jobs=program[model.t]||[]
    jobs.forEach((cmd,i)=>{
      if(!order(model,...cmd))skipped.push(i)
    })
    const state=structuredClone(model)
    const frame=step(model)
    const failed=model.phase==='lost'
    views.push({state,frame,skipped,failed})
    if(failed)break
  }
  return views
}
export function forecast(g){
  return rehearse(g).map(v=>v.frame)
}

// Compare plans at the same instant, immediately after the final delivery
// of this shift. Never expose the next draw or advance the underlying game.
export function planResult(views){
  const conflict=views.find(v=>v.skipped.length)
  if(conflict)return {conflict:conflict.state.t+1}
  const last=views.at(-1)
  if(!last)return null
  const end=structuredClone(last.state)
  step(end)
  const due=views.flatMap(v=>v.frame.deliveries.filter(d=>d.low||!d.ok))
  const trouble=views.find(v=>v.failed||v.frame.misses||v.frame.burst.length||v.frame.active&&!v.frame.aided)
  const first=trouble?.frame
  const index=first?.deliveries.findIndex(d=>!d.ok)
  const reason=first?.burst.length?'Burst at '+coord(first.burst[0]):
    index>=0?clients[trouble.state.jobs[index].id].name:
    first?.active&&!first.aided?first.call.title:trouble?'Charter lost':''
  return {
    turn:end.t,failed:end.phase==='lost',first:trouble?trouble.state.t+1:null,reason,
    served:due.filter(d=>d.ok).length,due:due.length,claims:claims(end),
    call:last.frame.call?.title,held:last.state.held+Number(last.frame.aided),
    strain:views.filter(v=>v.frame.danger.some(i=>!v.frame.watched.includes(i))).length,
    bursts:views.reduce((sum,v)=>sum+v.frame.burst.length,0),
    stock:end.stock,cash:end.cash,trust:end.rep,bonus:last.frame.bonus,works:end.works.length
  }
}

// Compare settings against exactly the same future orders as the turn strip.
// Replacing this turn's existing setting must never cost a second action.
export function fireStudy(live,program,when){
 if(live.phase!=='play')return []
 const list=(program[when]||[]).filter(([op])=>op!=='fire')
 const prior={...program,[when]:list}
 const index=when-live.t
 const start=rehearse(live,prior)[index]?.state
 if(!start)return []
 return fires.map(setting=>{
  const commands=setting===start.fire?list:[...list,['fire',source,setting]]
  const views=rehearse(live,{...program,[when]:commands}).slice(index)
  const trouble=views.find(v=>v.frame.misses||v.frame.burst.length||v.failed||v.frame.active&&!v.frame.aided)
  const next=start.output+Math.sign(setting-start.output)*Math.min(ramp(start),Math.abs(setting-start.output))
  return {setting,commands,next,blocked:views.some(v=>v.skipped.length>0),
    first:trouble?trouble.state.t+1:0,alarm:trouble?.frame.burst.length?'Burst':trouble?.failed?'Loss':trouble?.frame.deliveries.find(d=>!d.ok)?.cause||'Extra short',
    strained:views.reduce((n,v)=>n+Number(v.frame.danger.length>0),0),
    stock:views.at(-1).frame.stock,bonus:views.at(-1).frame.bonus}
 })
}
