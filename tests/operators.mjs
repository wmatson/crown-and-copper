// Deterministic strategies for playtesting. All changes to the scored game
// go through the same order, step, take and amend calls as the UI.
import {run, step, take, promise, order, inspect, limit, network, thermal, capacity, fires, claims} from '../engine.mjs'
import {source, span, coord, clients, invitation, shift, demand, target, projects, closure, patents} from '../world.mjs'
import {amend, file, review} from '../report.mjs'

export const styles={
  spectator:{idle:true},
  novice:{basic:true},
  reactive:{response:true},
  restitution:{response:true,settle:true},
  returned:{response:true,settle:true,pledge:'guild'},
  apprentice:{plan:true,look:2},
  forewoman:{plan:true,civic:true,works:true,look:2,expand:1},
  generous:{plan:true,civic:true,works:true,look:2,allAid:true,pledge:'hearth'},
  cautious:{plan:true},
  impresario:{plan:true,show:true,works:true,pledge:'lights'},
  steward:{plan:true,civic:true,works:true},
  neighbour:{plan:true,civic:true,works:true,expand:1,pledge:'lights'},
  gala:{plan:true,civic:true,works:true,expand:1,design:true,pledge:'lights'},
  inventor:{plan:true,civic:true,works:true,expand:1,design:true},
  partner:{plan:true,civic:true,works:true,expand:2,pledge:'guild'},
  rescuer:{plan:true,civic:true,works:true,allAid:true,pledge:'hearth'},
  industrialist:{plan:true,civic:true,works:true,expand:3,pledge:'guild'},
  speculator:{response:true,expand:6},
  engineer:{plan:true,civic:true,works:true,expand:6}
}

function draftChoice(g,style){
  const job=g.draw.find(k=>typeof k==='number')
  if(job!=null&&g.jobs.length-4<(style.expand||0))return job
  if(style.design&&g.draw.some(k=>patents[k]))return g.draw.find(k=>patents[k])
  return ['governor','relief','steel','tank','heater','cooler'].find(k=>g.draw.includes(k))
}
function invitationChoice(g,style){
  const s=shift(g.t)
  if(!s)return null
  if(style.pledge==='lights'&&s===3)return 'show'
  if(style.allAid)return 'aid'
  if(style.show)return 'show'
  if(style.civic)return ['','aid','show','','aid','','aid',''][s]||null
  return null
}

// A less exacting rule of thumb. Try to cover the very next turn and
// leave a half tank after two. Do not search the possible firing sequences.
function twoTurnPlan(g,choice){
 const call=invitation(shift(g.t),choice)
 const need=t=>g.jobs.reduce((n,j)=>n+demand(j,t).low,call&&t>=call.first&&t<=call.last?call.extra:0)
 const supply=g.output+g.stock+(g.refill?-3:g.cylinder?3:0)
 const remaining=Math.max(0,Math.min(capacity(g),supply-need(g.t)))
 const next=need(g.t+1)
 const want=g.t>=45?7:5
 const perTurn=g.t===46?next+want-remaining:(next+need(g.t+2)+want-remaining)/2
 const goal=Math.max(next-remaining,perTurn)
 return fires.filter(n=>n>=7).sort((a,b)=>Math.abs(a-goal)-Math.abs(b-goal))[0]
}

// A dispatcher estimates demand from the public timetable. Try several
// future settings, remembering that fire only moves after delivery.
function firePlan(g,choice){
  const cap=capacity(g)
  const call=invitation(shift(g.t),choice)
  const end=Math.min(g.t+6,48)
  const needs=[]
  for(let t=g.t;t<end;t++){
    const extra=call&&t>=call.first&&t<=call.last?call.extra:0
    needs.push(g.jobs.reduce((sum,j)=>sum+demand(j,t).low,extra))
  }
  if(needs.length<=1)return g.fire
  let options=[{stock:g.stock,fire:g.fire,output:g.output,cost:0}]
  needs.forEach((need,k)=>{
    const t=g.t+k
    const last=(t+1)%span===0
    const next=new Map()
    for(const opt of options){
      const after=opt.stock+opt.output-need
      const stock=Math.max(0,Math.min(after,cap))
      let cost=opt.cost+Math.max(0,-after)*80+Math.max(0,after-cap)*4+opt.output*0.07
      if(last){
        const prize=g.goals[shift(t)]
        cost+=Math.max(0,prize-stock,stock-prize-2)*2
        if(t===47)cost+=Math.max(0,6-stock)*40
      }
      if(k===needs.length-1&&!last)cost+=Math.abs(stock-5)
      for(const fire of fires){
        if(fire<7||Math.abs(fire-opt.output)>3)continue
        const score=cost+(fire!==opt.fire?1.9:0)+(fire>13?1:0)
        const key=stock*30+fire
        if(!next.has(key)||score<next.get(key).cost)next.set(key,{stock,fire,output:fire,first:opt.first??fire,cost:score})
      }
    }
    options=[...next.values()]
  })
  return options.sort((a,b)=>a.cost-b.cost)[0].first
}

const terminal=j=>j.pos+(j.inlet===8?-1:1)
// Try a customer's free route before paying for extra machinery.
function heat(g,j,act,n){
  const pos=terminal(j)
  const actual=thermal(g)[j.pos]
  const req=demand(j,g.t+n)
  if(!req.low||actual==null)return
  const output=g.output+Math.sign(g.fire-g.output)*Math.min(3*n,Math.abs(g.fire-g.output))
  const off=5*(output-g.output)
  const good=x=>x+off>=req.min&&x+off<=req.max
  if(good(actual))return
  const gate=g.pipes[j.gate]
  if(gate){
    const shape=gate.p===10?gate.loopMask:10
    const copy={...g,pipes:{...g.pipes,[j.gate]:{...gate,p:shape}}}
    if(good(thermal(copy)[j.pos]))return act('lay',j.gate,shape)
  }
  const type=actual+off<req.min?'heater':'cooler'
  const sockets=j.id===2?[pos,pos-1]:[pos]
  for(const i of sockets){
    const p=g.pipes[i]
    if(p?.part&&((p.part===type)===!!p.off)){
      if(act('switch',i)&&j.id===2&&g.actions)heat(g,j,act,n)
      return
    }
  }
  for(const i of sockets)if(!g.pipes[i]?.part&&act('fit',i,type))return
}
function operate(g,style,act){
  if(style.idle)return
  const [ward,homes,mill,rail]=g.jobs
  if(!g.t){act('rotate',g.gate);act('auto',rail.pos);return}
  const choice=invitationChoice(g,style)
  for(const [key,p] of Object.entries(g.pipes))if(p.broken)act('repair',+key)
  for(const j of g.jobs){
    if(j.gate&&g.pipes[j.gate].p===5)act('lay',j.gate,10)
    const d=demand(j,g.t)
    if(!j.auto&&(j.valve<d.low||j.valve>d.high||style.plan&&j.valve!==d.low&&!j.owed))act('valve',j.pos,d.low)
  }
  if(style.basic){
    if(g.t===4)act('fit',rail.pos-1,'heater')
    if(g.t>=8&&g.t%4===0)act('switch',rail.pos-1)
    for(const [key,p] of Object.entries(g.pipes))if(p.scale)act('clean',+key)
    return
  }
  for(const j of g.jobs)if(g.actions&&demand(j,g.t).low)heat(g,j,act,0)
  const f=inspect(g)
  for(const i of f.burst){
    if(g.pipes[i].scale)act('clean',i)
    else if(!act('steel',i))act('watch',i)
  }
  if(style.look&&g.actions&&f.deliveries.some(d=>d.cause==='Supply short'&&d.low-d.amount<=3))act('cylinder',source)
  if(style.plan&&g.actions&&g.t>=5)act('fire',source,style.look?twoTurnPlan(g,choice):firePlan(g,choice))
  if(style.response&&g.actions){
    const avg=g.jobs.reduce((s,j)=>s+Array.from({length:6},(_,i)=>demand(j,Math.min(47,g.t+i)).low).reduce((a,b)=>a+b,0),0)/6
    const fire=Math.max(7,Math.min(22,4+3*Math.round((avg+(4-g.stock)/4-4)/3)))
    act('fire',source,fire)
  }
  const event=closure(g)
  if(style.plan&&event){
    for(const [i,mask] of event.route.slice(1,-1))if(g.pipes[i].p!==mask)act('rotate',i)
  }
  if(choice&&!g.choice&&g.t%6<3)act('call',source,choice)
  if(style.plan&&g.t===4)act('fit',rail.pos-1,'heater')
  if(g.t>=6)for(const j of g.jobs.slice(2))if(!j.auto&&(g.bag.governor||g.cash>=50))act('auto',j.pos)
  if(style.works){
    if(g.t>=6&&!g.works.includes('hall')&&g.cash>=projects.hall.price+8)act('project',source,'hall')
    if(g.t>=12&&!g.works.includes('spans')&&g.cash>=projects.spans.price+14)act('project',source,'spans')
    if(g.t>=24&&!g.works.includes('foundry')&&g.cash>=projects.foundry.price+18)act('project',source,'foundry')
    if(g.t>=30&&!g.works.includes('cistern')&&g.cash>=projects.cistern.price+12)act('project',source,'cistern')
  }
  if(style.plan&&g.actions){
    for(const j of g.jobs)if(!demand(j,g.t).low&&demand(j,g.t+1).low)heat(g,j,act,1)
    if(g.t>=30&&g.t<37&&!g.pipes[41].banded)act('steel',41)
  }
  for(const i of f.danger)if(g.pipes[i].scale)act('clean',i)
  else if(g.pipes[i].stress&&!g.pipes[i].banded)act('steel',i)
  if(style.plan&&g.jobs.length>4&&g.pipes[g.bypass].p===13)act('lay',g.bypass,12)
  if(g.bag.relief&&!g.pipes[42].part)act('fit',42,'relief')
  if(g.bag.tank&&!g.pipes[43].part)act('fit',43,'tank')
  for(const [i,p] of Object.entries(g.pipes))if(p.scale)act('clean',+i)
  if(style.plan&&g.actions&&f.overflow>4)act('vent',source)
}

export function play(seed,role='steward',trace=false){
  const style=typeof role==='string'?styles[role]:role
  const g=run(seed)
  let idle=0,miss=0,first=49,orders=0,stress=0,extra=0
  const log=[]
  while(['play','draft','council'].includes(g.phase)){
    if(g.phase==='council'){
      const pledge=style.pledge||'none'
      if(!promise(g,pledge))throw Error('Invalid grant')
      log.push({pledge})
    }
    if(g.phase==='draft'){
      const card=draftChoice(g,style)
      log.push({draw:card,index:g.draw.indexOf(card)})
      if(!take(g,card))throw Error('Invalid draft')
    }
    const commands=[]
    const act=(...cmd)=>{
      if(!order(g,...cmd))return false
      commands.push(cmd)
      return true
    }
    operate(g,style,act)
    const f=step(g)
    log.push({t:g.t-1,commands})
    if(trace)console.log(g.t,g.output,g.stock,'£'+g.cash,'T'+g.rep,commands.map(([t,p,v])=>t+' '+coord(p)+(v?' '+v:'')).join(', '),f.deliveries.map((d,i)=>!d.ok?clients[g.jobs[i].id].name+' '+d.cause+' '+d.amount+'/'+d.low+' '+d.heat+'°':'').filter(Boolean).join(' '),g.events.join(', '),f.danger.map(coord).join(','))
    if(f.misses)first=Math.min(g.t,first)
    miss+=f.misses
    stress+=Number(f.danger.length>0)
    if(!commands.length)idle++
    orders+=commands.length
    if(f.aided)extra++
  }
  if(g.phase==='handover'){
    const commands=[]
    const act=(...cmd)=>{
      if(!amend(g,...cmd))return false
      commands.push(cmd)
      return true
    }
    if(style.plan||style.settle){
      for(const j of g.jobs)if(j.owed)act('pay',j.pos)
      if(g.pledge)act('refund',source)
      for(const i of review(g).broken)act('repair',i)
      let best=Infinity,setting
      for(const fire of fires){
        const trial=review({...g,fire})
        const cost=Number(!trial.selfSufficient)*500+trial.frame.misses*50+trial.frame.danger.length*5+Number(fire!==g.fire)
        if(cost<best){best=cost;setting=fire}
      }
      act('fire',source,setting)
      for(const i of review(g).frame.danger)act(g.pipes[i].scale?'clean':'steel',i)
    }
    log.push({t:48,commands})
    file(g)
  }
  const r=review(g)
  if(trace)console.log(r.title,r.basics.filter(v=>!v[0]),r.excellent.filter(v=>!v[0]))
  return {g,log,stats:{finish:+(r.rank>0),win:+(r.rank>=2),top:+(r.rank===3),turn:g.t,miss,first,bursts:g.bursts,stress,idle,orders,paid:r.paid,aid:r.relief,fair:r.fairs,jobs:g.jobs.length,prizes:g.awards,works:g.works.length,trust:g.rep,cash:g.cash}}
}
