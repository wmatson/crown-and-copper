// Commission, adjudication and the successor's trial. No part of the
// inspection can trade surplus money for another customer's service record.
import {lengthOfRun, essential, clients, projects, coord, invitation, grantAmount, progressOn, streetNews, redressNotes, span, contractKept} from './world.mjs'
import {inspect, claims, loss, order, settle} from './engine.mjs'

export const verdicts = [
  ['Charter revoked', 'The council sent another crew to take the controls.'],
  ['Winter survived', 'The fires held until the thaw. The council has asked for a further season of repairs.'],
  ['Commission fulfilled', 'The new crew signed for the works. At daybreak the chief engineer handed over the keys.'],
  ['A flourishing city', 'At first light, the new crew opened the mains unaided. The bells rang on both banks of the river.']
]

// Set the fire to its settled output. A trained crew operates the valves
// at the new year's first minimums. No fittings move and no watch is set.
export function spring(g){
  const trial=structuredClone(g)
  trial.t=0
  trial.output=trial.fire
  trial.choice=null
  trial.held=0
  trial.vent=false
  trial.cylinder=false
  trial.refill=false
  trial.scalePos=null
  for(const j of trial.jobs){j.starts=0;j.auto=true}
  for(const p of Object.values(trial.pipes))delete p.watch
  return trial
}
export function review(g){
  const trial=spring(g)
  const frame=inspect(trial)
  const minimum=frame.deliveries.reduce((n,d)=>n+d.low,0)
  const selfSufficient=trial.output>=minimum
  const broken=Object.keys(g.pipes).filter(i=>g.pipes[i].broken).map(Number)
  const cut=g.jobs.filter(j=>!frame.links.has(j.pos))
  const faults=frame.deliveries.flatMap((d,i)=>d.ok?[]:[{...d,...g.jobs[i]}])
  const critical=g.jobs.filter(j=>essential(j.id))
  const commerce=g.jobs.filter(j=>!essential(j.id))
  const total=(list,key)=>list.reduce((n,j)=>n+j[key],0)
  const interruptions=total(critical,'due')-total(critical,'served')
  const cold=total(critical,'winterMisses')
  const served=total(commerce,'served'),due=total(commerce,'due')
  const behind=commerce.filter(j=>!contractKept(j))
  const outstanding=claims(g)
  const relief=g.history.filter(h=>h.held===2&&h.choice==='aid').length
  const winter=g.history.slice(6).some(h=>h.held===2&&h.choice==='aid')
  const fairs=g.history.filter(h=>h.held===2&&h.choice==='show').length
  const bad=critical.filter(j=>j.late>0)
  const basics=[
    [interruptions<=4&&!bad.length,'Public lines restored, at most 4 outages',bad.length?bad.map(j=>clients[j.id].name).join(', ')+' out':interruptions+' outages'],
    [!behind.length,'Each contract covers at least 5 in 6 orders',behind.length?behind.map(j=>clients[j.id].name).join(', '):commerce.length+' on track'],
    [!outstanding,'All commercial claims settled',outstanding+' open'],
    [!broken.length&&!cut.length,'No broken pipes or disconnected stations',broken.length?broken.map(coord).join(', '):cut.length?cut.map(j=>coord(j.pos)).join(', ') : 'Intact'],
    [g.stock>=4,'Leave 4 or more steam in reserve',g.stock+' stored'],
    [selfSufficient&&!frame.misses&&!frame.burst.length,'Spring trial without a miss, burst or reserve draw',!selfSufficient?'Fire '+minimum+'+ needed':faults.length?faults.map(j=>clients[j.id].name).join(', '):frame.burst.length?'Burst at '+coord(frame.burst[0]):'Service clear']
  ]
  const excellent=[
    [interruptions<=2&&!cold,'At most 2 public outages, none in winter',interruptions+' total · '+cold+' winter'],
    [served*100>=due*95,'95% of all commercial orders on time',served+' / '+due],
    [g.works.length>=2,'Build at least 2 public works',g.works.length+' built'],
    [relief>=2&&winter,'Complete 2 relief calls, including 1 in winter',relief+' total · '+(winter?'winter served':'winter due')],
    [g.stock>=6&&!frame.danger.length,'Leave 6 steam and a strain-free spring trial',g.stock+' stored · '+frame.danger.length+' strained']
  ]
  const pledge=progressOn(g)
  if(pledge){
    basics.push([pledge.done||g.refunded,pledge.name+' · keep pledge or repay £'+grantAmount,g.refunded?'Repaid':pledge.note])
    excellent.push([pledge.done,'Keep your voluntary pledge',pledge.done?'Kept':g.refunded?'Released':'Pending'])
  }
  const pass=basics.every(([ok])=>ok)
  const flourish=pass&&excellent.every(([ok])=>ok)
  const rank=g.phase==='lost'?0:g.t<lengthOfRun?null:flourish?3:pass?2:1
  return {basics,excellent,minimum,selfSufficient,pledge,rank,pass,flourish,trial,frame,faults,broken,cut,cold,served,due,interruptions,
    behind,relief,winter,fairs,outstanding,paid:total(commerce,'paid'),madeUp:total(commerce,'madeUp'),
    title:verdicts[rank]?.[0],summary:rank===0?loss(g):verdicts[rank]?.[1]}
}

// After the last delivery the council allows one short maintenance window.
// Settlements are bookkeeping. They don't use the three engineering actions.
export const maintenance=['fire','repair','clean','rotate','lay','steel','fit','switch','remove']
export function amend(g,type,i,value){
  if(g.phase!=='handover')return false
  if(type==='pay')return settle(g,i)
  if(type==='refund'){
    if(!g.pledge||g.refunded||g.cash<grantAmount||progressOn(g).done)return false
    g.cash-=grantAmount
    g.spent+=grantAmount
    g.refunded=true
    return true
  }
  if(!maintenance.includes(type))return false
  g.phase='play'
  const ok=order(g,type,i,value)
  g.phase='handover'
  return ok
}
export function lastOrders(live,list=[]){
  const state=structuredClone(live),skipped=[]
  list.forEach((cmd,i)=>{if(!amend(state,...cmd))skipped.push(i)})
  return {state,skipped,report:review(state)}
}
export function file(g){
  if(g.phase!=='handover')return false
  g.phase='filed'
  return true
}
export function chronicle(g){
  const result=[]
  const pledge=progressOn(g)
  if(pledge)result.push({title:pledge.name,line:g.refunded?'The council recovered its advance. The plan has been set aside.':pledge.done&&g.phase==='filed'?pledge.after:pledge.note})
  g.history.forEach((h,s)=>{
    if(!h.choice)return
    const call=invitation(s,h.choice)
    if(h.held===2)result.push({s,title:call.title,line:call.done})
    else result.push({s,title:call.title,line:'Steam reached the extra line for '+h.held+' of two turns.'})
  })
  for(const key of g.works)result.push({title:projects[key].name,line:projects[key].after})
  return result
}

function reply(kind,id){
 if(kind==='extra')return redressNotes[id]
 if(kind==='back')return id===0?'The theatre has steam again. The next patient can come in.':'The radiators are warm again. Everyone is back upstairs.'
 return 'The compensation covered the wages we lost. Thank you for coming back to put it right.'
}
export function serviceNote(g,j){
 const c=clients[j.id]
 if(!j.due)return c.note
 if(j.served===j.due)return g.phase==='filed'?c.after:'Service held until the last watch.'
 const response=g.journal.findLast(e=>e.id===j.id)
 return c.lapse+(response&&response.kind!=='miss'&&!j.owed?' '+reply(response.kind,j.id):'')
}
export function shiftLetter(g,s){
 const h=g.history[s]
 if(!h)return null
 const events=g.journal.filter(e=>Math.floor(e.t/span)===s)
 const call=invitation(s,h.choice)
 const unsolved=events.find(e=>e.kind==='miss'&&g.jobs.some(j=>j.id===e.id&&(essential(j.id)?j.late:j.owed)))
 if(unsolved)return {id:unsolved.id,line:clients[unsolved.id].lapse}
 const answered=events.findLast(e=>e.kind!=='miss')
 if(answered)return {id:answered.id,line:reply(answered.kind,answered.id)}
 if(call)return {id:call.id,line:h.held===2?call.done+(call.fee?' +£'+call.fee+'.':''):'We received '+h.held+' of two extra deliveries.'}
 if(h.works>(g.history[s-1]?.works??0))return {id:10,name:'Nell Briggs · Chief fitter',line:projects[g.works[h.works-1]].after}
 const branch=g.jobs.find(j=>j.starts===s*span+2&&j.served)
 if(branch)return {id:branch.id,line:streetNews[branch.id]}
 if(!h.missFree)return null
 const id=[2,0,1,9,0,1,9,2][s]
 return {id,line:streetNews[id]+(!s?' The next train needs hot steam on turn 8.':'')}
}
