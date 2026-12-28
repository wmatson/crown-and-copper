import assert from 'node:assert/strict'
import test from 'node:test'
import {run,step,order,inspect,rehearse,forecast,take,limit,capacity,network,thermal,loss,claims,priceOfFuel,budget,promise,fireStudy,ramp,wages,planResult} from './engine.mjs'
import {source,coord,season,shift,conditions,clients,parts,projects,annex,invitation,closure,isolated,prepareDiversion,demand,quotation,progressOn,patents,winterPeak,contractKept,commitment,customer} from './world.mjs'
import {review,spring,lastOrders,amend,file,chronicle,serviceNote,shiftLetter} from './report.mjs'
import {play} from './tests/operators.mjs'

const seed=n=>(1893+n*2654435761)>>>0
function training(g){
 const train=g.jobs[3],mill=g.jobs[2]
 return {0:[['rotate',g.gate],['auto',train.pos]],2:[['valve',mill.pos,5]],4:[['valve',mill.pos,3],['fit',train.pos-1,'heater']]}
}
function perfect(seed=1893){
 const g=run(seed)
 const list=training(g)
 while(g.phase==='play'){
  for(const cmd of list[g.t]||[])assert.ok(order(g,...cmd))
  step(g)
 }
 return g
}
function fullTank(g){g.stock=10;g.output=22;g.fire=22}

test('the first shift can be planned, reversed and played exactly as previewed',()=>{
 const g=run(1893),before=structuredClone(g),list=training(g)
 const views=rehearse(g,list)
 assert.deepEqual(g,before)
 assert.equal(views.length,6)
 assert.deepEqual(views.map(v=>v.frame.stock),[7,8,7,0,1,2])
 assert.equal(views[5].frame.bonus,16)
 const failed=rehearse(g,{...list,2:[]})
 assert.deepEqual(failed[4].skipped,[0])
 const money=g.cash
 for(const v of views){
  for(const cmd of list[g.t]||[])assert.equal(order(g,...cmd),true)
  assert.deepEqual(v.state,g)
  assert.deepEqual(step(g),v.frame)
 }
 assert.equal(g.cash,money+52)
 assert.equal(g.rep,12)
 assert.equal(g.phase,'draft')
 assert.equal(g.awards,1)
 assert.deepEqual(rehearse(g),[])
})

test('the city survey, hazards and deck are reproducible and the opening works across 500 maps',()=>{
 const gates=new Set(),wards=new Set(),mills=new Set(),rivers=new Set(),decks=new Set()
 for(let i=0;i<500;i++){
  const g=run(seed(i))
  assert.deepEqual(g,run(seed(i)))
  gates.add(g.gate);wards.add(g.jobs[0].pos);mills.add(g.jobs[2].pos)
  rivers.add(g.river.join(''))
  assert.equal(g.river.length,g.rows)
  assert.equal(g.terrain[source],undefined)
  assert.equal(network(g).has(g.jobs[3].pos),false)
  for(const [index,p] of Object.entries(g.pipes)){
   assert.ok(+index>=0&&+index<g.rows*10)
   assert.equal(Boolean(p.bridge),g.terrain[index]==='river')
   assert.ok([3,5,6,7,9,10,11,12,13,14,15].includes(p.p))
  }
  for(const job of g.jobs)assert.equal(g.terrain[job.pos],undefined)
  const result=perfect(seed(i))
  assert.equal(result.cash,100)
  assert.equal(result.stock,2)
  assert.equal(result.bursts,0)
  assert.equal(result.rep,12)
  decks.add(result.draw.join(','))
 }
 assert.equal(gates.size,8)
 assert.equal(wards.size,3)
 assert.equal(mills.size,3)
 assert.ok(rivers.size>200&&decks.size>40)
})

test('you can compare a full-term contract without taking it or advancing the draw',()=>{
 for(let i=0;i<24;i++){
  const g=perfect(seed(i)),old=structuredClone(g),card=g.draw[0]
  const q=quotation(g,card)
  assert.deepEqual(g,old)
  assert.equal(q.due.length,42)
  assert.equal(q.next.length,6)
  assert.equal(q.due[0].offer+q.due[1].offer,0)
  assert.equal(q.peak.total,Math.max(...q.due.map(d=>d.total)))
  assert.ok(q.count>0)
  assert.equal(q.value,q.count*clients[card].pay)
  assert.equal(quotation(g,0),null)
  assert.equal(take(g,0),false)
  assert.equal(take(g,card),true)
  assert.equal(take(g,card),false)
  assert.deepEqual(q.job,g.jobs.at(-1))
  assert.equal(g.rows,old.rows+q.rows)
  assert.equal(g.actions,3)
 }
})

test('new districts on either bank connect by direct, heated and cooled routes with two setup turns',()=>{
 const banks=new Set()
 for(let n=0;n<60;n++){
  const g=run(seed(n))
  assert.ok(order(g,'rotate',g.gate))
  for(const id of [3,4,5,6,7,8]){
   const before=g.rows
   const gate=annex(g,id),j=g.jobs.at(-1),p=g.pipes[gate]
   banks.add(j.inlet)
   assert.ok([3,4].includes(g.rows-before))
   assert.equal(g.rows,g.river.length)
   assert.equal(network(g).has(j.pos),false)
   assert.equal(demand(j,g.t+1).setup,true)
   assert.equal(demand(j,g.t+2).setup,false)
   g.actions=budget(g)
   assert.ok(order(g,'lay',gate,10))
   const direct=thermal(g)[j.pos]
   assert.ok(order(g,'lay',gate,p.loopMask))
   const via=thermal(g)[j.pos]
   assert.equal(via-direct,[3,7].includes(id)?36:-39)
   assert.ok(g.jobs.every(j=>network(g).has(j.pos)))
   assert.ok(g.jobs.every(j=>g.terrain[j.pos]===undefined))
  }
 }
 assert.equal(banks.size,2)
})

test('ledger order gives the two public lines first claim on scarce steam',()=>{
 const g=run(99)
 g.t=42;g.output=7;g.stock=0;g.works=['spans'];g.jobs[2].valve=5
 g.jobs[0].valve=3;g.jobs[1].valve=4
 const f=inspect(g)
 assert.deepEqual(f.deliveries.map(d=>d.amount),[3,4,0,0])
 assert.equal(f.deliveries[2].cause,'Supply short')
 assert.equal(f.deliveries[0].ok,true)
 assert.equal(f.deliveries[1].ok,true)
})

test('trust, outstanding claims and the service record are independent',()=>{
 const g=run(1893),mill=g.jobs[2]
 assert.ok(order(g,'valve',mill.pos,0))
 step(g)
 assert.deepEqual([g.rep,mill.due,mill.served,mill.owed],[11,1,0,1])
 const cashCopy=structuredClone(g),before=cashCopy.cash
 assert.ok(order(cashCopy,'pay',mill.pos))
 assert.equal(cashCopy.cash,before-12)
 assert.equal(cashCopy.rep,11)
 assert.equal(claims(cashCopy),0)
 assert.equal(cashCopy.jobs[2].paid,1)
 assert.equal(cashCopy.jobs[2].served,0)
 assert.ok(order(g,'valve',mill.pos,4))
 const d=step(g).deliveries[2]
 assert.equal(d.makeup,true)
 assert.deepEqual([g.rep,mill.due,mill.served,mill.owed,mill.madeUp],[12,2,1,0,1])
 assert.equal(order(g,'pay',mill.pos),false)
})

test('three uninterrupted public outages revoke a charter even with trust and cash',()=>{
 const g=run(8)
 order(g,'valve',g.jobs[0].pos,0)
 const preview=rehearse(g)
 assert.equal(preview.length,3)
 assert.ok(preview.at(-1).failed)
 for(let i=0;i<3;i++)step(g)
 assert.equal(g.phase,'lost')
 assert.ok(g.rep>0&&g.cash>0)
 assert.match(loss(g),/outages/)
 assert.equal(review(g).rank,0)
 assert.equal(step(g),undefined)
 assert.ok(!file(g))
})

test('missing a train costs a claim, shut days preserve a streak, a delivery ends it',()=>{
 const g=run(9),rail=g.jobs[3]
 for(let t=0;t<12;t++){
  if(g.phase==='draft')take(g,g.draw[1])
  const mill=g.jobs[2]
  order(g,'valve',mill.pos,demand(mill,t).low)
  for(const [i,p] of Object.entries(g.pipes))if(p.scale)order(g,'clean',+i)
  const d=step(g).deliveries[3]
  if(t===11)assert.equal(d.penalty,2)
 }
 assert.equal(rail.late,3)
 assert.equal(rail.owed,3)
 promise(g,'none')
 take(g,g.draw[1])
 g.t=15;g.stock=10;g.output=13
 order(g,'rotate',g.gate)
 order(g,'auto',rail.pos)
 const terminal=rail.pos-1
 g.actions=1
 order(g,'fit',terminal,'heater')
 assert.equal(step(g).deliveries[3].ok,true)
 assert.equal(rail.late,0)
 assert.equal(rail.owed,3)
})

test('a sleeve, a watch, a vent and a repair have different effects',()=>{
 const g=run(77)
 assert.equal(limit(g,41),16)
 assert.ok(order(g,'steel',41))
 assert.equal(limit(g,41),22)
 assert.equal(order(g,'steel',41),false)
 g.t=38
 assert.equal(limit(g,41),16)
 g.pipes[41].scale=true
 assert.equal(limit(g,41),10)
 assert.ok(order(g,'clean',41))
 assert.equal(limit(g,41),16)
 const h=run(77)
 fullTank(h)
 h.pipes[41].stress=2
 assert.equal(inspect(h).burst[0],41)
 assert.ok(order(h,'watch',41))
 assert.deepEqual(inspect(h).watched,[41])
 step(h)
 assert.equal(h.pipes[41].stress,2)
 assert.ok(!h.pipes[41].watch)
 const release=structuredClone(h)
 const before=inspect(release).overflow
 order(release,'vent',source)
 assert.equal(inspect(release).overflow,Math.max(0,before-8))
 const burst=step(h)
 assert.equal(burst.burst.length,1)
 assert.ok(h.pipes[41].broken)
 assert.equal(h.stock,0)
 assert.equal(network(h).size,1)
 assert.ok(order(h,'repair',41))
 assert.deepEqual([h.pipes[41].broken,h.pipes[41].stress],[false,0])
})

test('dredging and viaduct work need real reciprocal pipe routes or a temporary watch',()=>{
 for(let n=0;n<80;n++)for(let e=0;e<2;e++){
  const g=run(seed(n))
  order(g,'rotate',g.gate)
  const event=g.closures[e],job=g.jobs[event.station]
  g.t=event.shiftIndex*6
  prepareDiversion(g)
  assert.equal(closure(g),event)
  assert.ok(network(g).has(job.pos))
  g.t=event.first
  assert.ok(isolated(g,event.joint))
  assert.ok(!network(g).has(job.pos))
  const held=structuredClone(g)
  assert.ok(order(held,'watch',event.joint))
  assert.ok(network(held).has(job.pos))
  step(held)
  assert.ok(!network(held).has(job.pos))
  g.actions=2
  for(const [i,p] of event.route)if(g.pipes[i].p!==p)assert.ok(order(g,'rotate',i))
  assert.equal(g.actions,0)
  assert.ok(network(g).has(job.pos))
  g.t=event.last+1
  assert.ok(!isolated(g,event.joint))
 }
})

test('the calendar changes heat, fuel and basic demand on the advertised turns',()=>{
 const g=run(3)
 for(let i=0;i<48;i++){
  g.t=i
  assert.equal(season(i),Math.floor(i/12))
  assert.equal(shift(i),Math.floor(i/6))
  const c=conditions(i)
  assert.equal(c.ice,[39,40,41,44,45,46,47].includes(i+1))
  assert.equal(priceOfFuel(g),[3,2,3,4][season(i)])
  assert.equal(thermal(g)[source],135-c.loss)
  const peak=winterPeak(g,shift(i))
  const extra=j=>peak?.job===j&&i>=peak.first&&i<=peak.last?peak.extra:0
  assert.equal(demand(g.jobs[0],i).low,(i>=36?3:2)+extra(g.jobs[0]))
  assert.equal(demand(g.jobs[1],i).low,(i>=42?4:i>=36?3:i>=24?2:1)+extra(g.jobs[1]))
 }
})

test('heat, flow and time must all be right, and a governor cannot control heat',()=>{
 const g=run(1),rail=g.jobs[3]
 order(g,'rotate',g.gate)
 order(g,'auto',rail.pos)
 g.t=3;g.stock=10
 const before=inspect(g)
 assert.equal(before.deliveries[3].ok,true)
 g.t=7
 const f=inspect(g)
 assert.equal(f.deliveries[3].cause,'Too cold')
 assert.equal(f.deliveries[3].amount,6)
 g.actions=2
 assert.ok(order(g,'fit',rail.pos-1,'heater'))
 assert.equal(inspect(g).deliveries[3].ok,true)
 g.t=11
 assert.equal(inspect(g).deliveries[3].cause,'Too hot')
 assert.ok(order(g,'switch',rail.pos-1))
 assert.equal(inspect(g).deliveries[3].ok,true)
})

test('voluntary calls use real spare steam and raise pressure on the chosen line',()=>{
 const g=perfect()
 take(g,g.draw[1])
 g.t=8;g.stock=0;g.output=8
 const mill=g.jobs[2]
 order(g,'valve',mill.pos,5)
 const initial=inspect(g)
 assert.equal(initial.stock,0)
 order(g,'call',source,'show')
 let f=inspect(g)
 assert.equal(f.reason,'Need 5 more steam')
 assert.equal(f.misses,0)
 assert.equal(f.extra,0)
 g.stock=5
 f=inspect(g)
 assert.deepEqual(f.deliveries,initial.deliveries)
 assert.equal(f.load[mill.pos-1],10)
 assert.equal(f.aided,true)
 assert.ok(f.danger.includes(mill.pos-1))
 assert.equal(f.callPay,0)
 step(g)
 assert.equal(g.held,1)
 assert.equal(order(g,'call',source,'aid'),false)
 g.stock=8
 assert.equal(step(g).callPay,34)
 assert.equal(g.held,2)
 assert.equal(inspect(g).active,false)
 assert.equal(invitation(2,'show').fee,55)
})

test('relief restores trust only after both turns and never pays a fee',()=>{
 const g=perfect()
 take(g,g.draw[1])
 g.rep=8
 g.t=8;g.stock=10
 order(g,'valve',g.jobs[2].pos,5)
 order(g,'call',source,'aid')
 assert.equal(step(g).callPay,0)
 assert.equal(g.rep,8)
 assert.equal(step(g).callPay,0)
 assert.equal(g.rep,9)
 assert.equal(g.held,2)
})

test('the steel bypass relieves the upper main without cutting the railway',()=>{
 const g=run(812)
 order(g,'rotate',g.gate)
 order(g,'auto',g.jobs[3].pos)
 g.actions=2;g.t=3;g.stock=10
 const before=inspect(g)
 assert.ok(order(g,'lay',g.bypass,12))
 const after=inspect(g)
 assert.equal(before.load[42]-after.load[42],6)
 assert.equal(after.load[51],6)
 assert.equal(after.deliveries[3].ok,true)
 assert.equal(before.load[41],after.load[41])
})

test('paid works cannot be bought twice and alter the mechanics immediately',()=>{
 const g=run(2)
 g.cash=500
 assert.ok(order(g,'project',source,'hall'))
 assert.equal(order(g,'project',source,'hall'),false)
 assert.equal(budget(g),3)
 assert.ok(order(g,'project',source,'cistern'))
 assert.equal(g.stock,9)
 assert.equal(capacity(g),15)
 g.t=38;g.actions=2
 const ward=g.jobs[0].pos,heat=thermal(g)[ward]
 assert.ok(order(g,'project',source,'spans'))
 assert.ok(thermal(g)[ward]>heat)
 g.pipes[41].broken=true;g.pipes[42].scale=true
 assert.ok(order(g,'project',source,'foundry'))
 assert.ok(!g.pipes[41].broken&&!g.pipes[42].scale)
 assert.equal(g.bag.steel,4)
 assert.equal(g.cash,500-Object.values(projects).reduce((sum,p)=>sum+p.price,0))
})

test('empty ground, river and protected sites obey price and action rules',()=>{
 const g=run(0)
 const site=type=>+Object.keys(g.terrain).find(i=>g.terrain[i]===type&&!g.pipes[i])
 const cash=g.cash
 assert.equal(order(g,'lay',site('house'),10),false)
 assert.equal(order(g,'lay',source,10),false)
 assert.equal(order(g,'lay',g.jobs[0].pos,10),false)
 assert.equal(order(g,'lay',-1,10),false)
 assert.equal(g.actions,2)
 const river=site('river')
 assert.ok(order(g,'lay',river,10))
 assert.equal(g.cash,cash-15)
 assert.ok(g.pipes[river].bridge)
 assert.ok(order(g,'lay',river,3))
 assert.equal(g.cash,cash-15)
 assert.equal(order(g,'vent',source),false)
})

test('the council offers one optional advance, without rerolling the draft',()=>{
 const g=perfect()
 take(g,g.draw[1])
 for(let i=0;i<6;i++)step(g)
 assert.equal(g.phase,'council')
 assert.ok(!take(g,g.draw[0]))
 const before=structuredClone(g)
 assert.ok(!promise(g,'missing'))
 assert.deepEqual(g,before)
 const decline=structuredClone(g)
 assert.ok(promise(decline,'none'))
 assert.equal(decline.cash,g.cash)
 assert.ok(promise(g,'hearth'))
 assert.deepEqual(g.draw,decline.draw)
 assert.equal(g.cash,before.cash+60)
 assert.equal(g.pledge,'hearth')
 assert.equal(promise(g,'none'),false)
 assert.equal(g.phase,'draft')
})

test('winter survival, the commission, flourishing, and revocation are distinct outcomes',()=>{
 const results=['spectator','reactive','cautious','steward'].map(role=>play(1893,role))
 assert.deepEqual(results.map(({g})=>review(g).rank),[0,1,2,3])
 for(const {g} of results){
  const r=review(g)
  assert.equal(review({...g,cash:999999}).rank,r.rank)
  assert.equal(g.cash,48+g.earned-g.spent)
 }
 const good=results[3].g
 const sick=structuredClone(good)
 sick.jobs[0].winterMisses=1;sick.jobs[0].served--
 assert.equal(review(sick).rank,2)
 const abandoned=structuredClone(good)
 abandoned.jobs[3].served=9
 assert.equal(review(abandoned).rank,1)
 assert.ok(review(abandoned).behind.some(j=>j.id===2))
 assert.equal(review({...good,stock:3}).rank,1)
 assert.equal(review({...good,stock:4}).rank,2)
 assert.equal(review({...good,works:[]}).rank,2)
 assert.ok(chronicle(good).some(e=>e.title==='The flood ward'))
})

test('the successor gets a spring trial with three reversible maintenance actions',()=>{
 const g=play(1893,'steward').g
 g.phase='handover';g.actions=3;g.fire=22;g.pipes[41].broken=true
 const base=structuredClone(g)
 assert.ok(!review(g).pass)
 const result=lastOrders(g,[['repair',41],['fire',source,7],['steel',42],['rotate',43]])
 assert.deepEqual(g,base)
 assert.deepEqual(result.skipped,[3])
 assert.equal(result.state.actions,0)
 assert.equal(result.report.trial.output,7)
 assert.equal(result.report.trial.t,0)
 assert.ok(result.report.trial.jobs.every(j=>j.auto))
 assert.equal(result.state.stock,g.stock)
 assert.ok(result.report.pass)
 assert.ok(!amend(g,'project',source,'hall'))
 assert.ok(!amend(g,'valve',g.jobs[0].pos,2))
 assert.ok(file(g))
 assert.ok(!file(g))
 assert.ok(!amend(g,'repair',41))
})

test('refunds restore eligibility for the commission without rewarding a released pledge',()=>{
 const g=play(1893,'partner').g
 g.phase='handover';g.actions=0
 assert.ok(review(g).flourish)
 const j=g.jobs.at(-1)
 j.served--;j.owed++
 assert.ok(!progressOn(g).done)
 const held=structuredClone(g)
 assert.ok(amend(held,'pay',j.pos))
 assert.ok(progressOn(held).done)
 assert.ok(!amend(held,'refund'))
 const cash=g.cash
 assert.ok(amend(g,'refund'))
 assert.equal(g.cash,cash-60)
 assert.equal(amend(g,'refund'),false)
 assert.ok(amend(g,'pay',j.pos))
 assert.equal(g.actions,0)
 assert.equal(review(g).rank,2)
 assert.equal(progressOn(g).done,false)
})

test('skilled runs can fulfil all three voluntary pledges and win without one',()=>{
 for(const [role,key] of [['partner','guild'],['rescuer','hearth'],['neighbour','lights'],['steward',null]]){
  const {g}=play(1893,role)
  const r=review(g)
  assert.equal(g.pledge,key)
  assert.equal(g.refunded,false)
  assert.equal(g.t,48)
  assert.equal(g.history.length,8)
  assert.equal(r.rank,3)
  if(key)assert.ok(r.pledge.done)
  assert.equal(g.cash,48+g.earned-g.spent)
 }
})

test('the stoker compares actual plans and can replace one order on a full turn',()=>{
 const g=perfect()
 take(g,g.draw[1])
 const mill=g.jobs[2]
 const plan={6:[['fire',40,13],['auto',mill.pos]]}
 const original=structuredClone({g,plan})
 const rows=fireStudy(g,plan,6)
 assert.equal(rows.length,7)
 assert.deepEqual({g,plan},original)
 const lower=rows.find(r=>r.setting===10)
 assert.equal(lower.blocked,false)
 assert.equal(lower.next,10)
 assert.equal(lower.commands.length,2)
 assert.equal(lower.commands.filter(([k])=>k==='fire').length,1)
 const same=rows.find(r=>r.setting===7)
 assert.equal(same.commands.length,1)
 assert.equal(same.next,7)
 for(const r of rows){
  const preview=rehearse(g,{...plan,6:r.commands})
  assert.equal(preview.at(-1).frame.stock,r.stock)
  assert.equal(preview[1].state.output,r.next)
  assert.equal(preview.at(-1).frame.bonus,r.bonus)
 }
 const noRoom=fireStudy(run(20),training(run(20)),0)
 assert.equal(noRoom.filter(r=>!r.blocked).length,1)
})

test('each workshop patent is unique, persistent and changes a mechanical rule',()=>{
 const designs=new Set()
 for(let n=0;n<18;n++){
  const {g}=play(seed(n),'inventor')
  assert.equal(new Set(g.patents).size,g.patents.length)
  assert.ok(g.patents.length>0)
  g.patents.forEach(d=>designs.add(d))
 }
 assert.deepEqual([...designs].sort(),Object.keys(patents).sort())
 const g=run(1893)
 g.patents.push(...designs)
 assert.equal(limit(g,45),10)
 g.pipes[45].scale=true
 assert.equal(limit(g,45),8)
 assert.equal(priceOfFuel(g),2)
 assert.equal(ramp(g),6)
 assert.equal(budget({...g,t:3}),3)
 g.pipes[42].stress=2
 g.jobs[2].auto=true;g.jobs[2].owed=1
 order(g,'fire',source,19)
 const f=step(g)
 assert.equal(g.output,13)
 assert.equal(g.pipes[42].stress,0)
 assert.equal(f.deliveries[2].makeup,true)
 assert.equal(g.jobs[2].madeUp,1)
 fullTank(g)
 const over=inspect(g)
 assert.ok(over.overflow>1)
 assert.equal(over.surge,Math.ceil(over.overflow/2))
})

test('additional lines pay wages after setup, with off days included in the quotation',()=>{
 const g=perfect()
 const card=g.draw[0],q=quotation(g,card)
 take(g,card)
 assert.equal(wages(g),0)
 let actual=0
 for(let t=g.t;t<48;t++){
  const amount=wages({...g,t})
  assert.equal(amount,t<8?0:2)
  actual+=amount
 }
 assert.equal(actual,q.upkeep)
})

test('the journal keeps the harm and the remedy, even across the last inspection',()=>{
 const g=run(1893)
 const mill=g.jobs[2]
 order(g,'valve',mill.pos,0)
 step(g)
 order(g,'valve',mill.pos,4)
 step(g)
 assert.deepEqual(g.journal.map(e=>e.kind),['miss','extra'])
 assert.ok(serviceNote(g,mill).includes(clients[1].lapse))
 assert.match(serviceNote(g,mill),/late wagon/)
 const alternate=structuredClone(g)
 alternate.history=[{choice:null,held:0,works:0,missFree:false}]
 assert.equal(shiftLetter(alternate,0).id,1)
 const won=play(1893,'steward').g
 won.phase='handover'
 won.jobs[2].owed++
 assert.ok(amend(won,'pay',won.jobs[2].pos))
 assert.deepEqual(won.journal.at(-1),{t:48,id:1,kind:'paid',count:1})
})

test('a full year of scheduled actions is identical to immediate play, including pay, weather and each new district',()=>{
 for(let n=0;n<8;n++){
  const {g:expected,log}=play(seed(n),n%2?'partner':'inventor')
  const real=run(seed(n))
  let queued={}
  for(const entry of log){
   if(entry.pledge){assert.ok(promise(real,entry.pledge));continue}
   if(entry.index!==undefined){assert.ok(take(real,entry.draw));continue}
   if(entry.t===48){
    const result=lastOrders(real,entry.commands)
    assert.deepEqual(result.skipped,[])
    assert.ok(file(result.state))
    assert.deepEqual(result.state,expected)
    continue
   }
   queued[entry.t]=entry.commands
   if(entry.t%6!==5&&entry.t<expected.t-1)continue
   const preview=rehearse(real,queued)
   for(const v of preview){
    for(const cmd of queued[real.t])assert.ok(order(real,...cmd))
    assert.deepEqual(v.skipped,[])
    assert.deepEqual(v.state,real)
    assert.deepEqual(step(real),v.frame)
    assert.equal(real.cash,48+real.earned-real.spent)
   }
   queued={}
  }
 }
})

test('the emergency cylinder rescues a train with real strain and a timed obligation',()=>{
 const g=perfect()
 take(g,g.draw[1])
 step(g)
 assert.equal(g.t,7)
 const prior=inspect(g)
 assert.equal(prior.deliveries[3].cause,'Supply short')
 const original=structuredClone(g)
 const predicted=rehearse(g,{7:[['cylinder',40],['fire',40,10]],8:[['valve',g.jobs[2].pos,5]]})
 assert.deepEqual(g,original)
 assert.ok(order(g,'cylinder',40))
 assert.equal(order(g,'cylinder',40),false)
 order(g,'fire',40,10)
 const resolved=step(g)
 assert.deepEqual(resolved,predicted[0].frame)
 assert.equal(resolved.deliveries[3].ok,true)
 assert.equal(resolved.advance,3)
 assert.equal(resolved.temp[source],prior.temp[source])
 assert.equal(g.pipes[41].stress,1)
 assert.equal(order(g,'cylinder',40),false)
 assert.ok(order(g,'valve',g.jobs[2].pos,5))
 const after=step(g)
 assert.deepEqual(after,predicted[1].frame)
 assert.equal(after.advance,-3)
 assert.equal(after.misses,0)
 assert.equal(after.stock,0)
 assert.equal(g.releases,1)
 assert.ok(order(g,'cylinder',40))
 const end=run(33)
 end.t=47
 assert.equal(order(end,'cylinder',40),false)
})

test('the council accepts one real replacement per contract and never counts compensation as service',()=>{
 const g=run(19),j=customer(5,110,0)
 g.t=45
 Object.assign(j,{served:1,due:2,owed:1})
 const term=commitment(g,j)
 assert.equal(term.floor,3)
 assert.equal(term.remaining,1)
 assert.equal(term.needed,2)
 assert.equal(term.canReplace,true)
 assert.equal(term.possible,true)
 j.due++;j.served++;j.owed--
 assert.equal(contractKept({...j,paid:1}),false)
 assert.equal(contractKept({...j,madeUp:1}),true)
 assert.equal(contractKept({...j,served:1,madeUp:2}),false)
 const finished=play(1893,'steward').g
 const rail=finished.jobs[3]
 Object.assign(rail,{served:9,due:12,madeUp:1,paid:2,owed:0})
 const r=review(finished)
 assert.ok(!r.behind.length)
 assert.equal(r.served,finished.jobs[2].served+9)
 rail.madeUp=0;rail.paid=3
 assert.deepEqual(review(finished).behind,[rail])
})

test('winter peaks vary with the survey and are included in the pre-signing quotation',()=>{
 const patterns=new Set()
 for(let n=0;n<32;n++){
  const g=perfect(seed(n))
  const first=winterPeak(g,6),last=winterPeak(g,7)
  assert.notEqual(first.job.id,last.job.id)
  const q=quotation(g,g.draw[0])
  for(const peak of [first,last]){
   assert.equal(demand(peak.job,peak.first).low,peak.low)
   assert.equal(demand(peak.job,peak.last).low,peak.low)
   assert.ok(peak.low<=6)
   const actual=q.due.find(d=>d.turn===peak.first+1)
   assert.equal(actual.base,g.jobs.reduce((s,j)=>s+demand(j,peak.first).low,0))
  }
  patterns.add([first.job.id,first.first,first.extra,last.first,last.extra].join('/'))
 }
 assert.ok(patterns.size>=9)
})

test('a full tank cannot disguise a spring fire too small for ordinary service',()=>{
 const {g}=play(1893,'steward')
 const r=review({...g,fire:4,stock:10})
 assert.equal(r.minimum,6)
 assert.equal(r.frame.misses,0)
 assert.equal(r.selfSufficient,false)
 assert.equal(r.rank,1)
 assert.ok(review({...g,fire:7,stock:6}).pass)
})

test('the same fire and valve orders can be compared with and without sending spare steam to the flood ward',()=>{
 const g=perfect()
 assert.equal(take(g,'governor'),true)
 const before=structuredClone(g)
 const base={6:[['fire',40,10],['auto',49]],8:[['fire',40,13]],10:[['fire',40,10],['switch',88]]}
 const fireAndValves=structuredClone(base)
 const quiet=planResult(rehearse(g,base))
 const help={...base,7:[['call',40,'aid']]}
 const other=planResult(rehearse(g,help))
 assert.deepEqual(g,before)
 assert.deepEqual(base,fireAndValves)
 assert.deepEqual([quiet.served,quiet.due,quiet.stock,quiet.cash,quiet.strain,quiet.bonus],[20,20,8,157,3,16])
 assert.deepEqual([other.served,other.due,other.stock,other.cash,other.strain,other.bonus],[20,20,7,141,2,0])
 assert.equal(other.held,2)
 assert.equal(other.call,'The flood ward')
 assert.equal(other.first,null)
 const fair=planResult(rehearse(g,{...base,7:[['call',40,'show']]}))
 assert.equal(fair.held,1)
 assert.equal(fair.first,9)
 assert.equal(fair.reason,'The Great Wheel')
 for(let t=6;t<12;t++){
  for(const cmd of help[t]||[])assert.ok(order(g,...cmd))
  step(g)
 }
 assert.deepEqual([g.t,g.cash,g.stock,g.rep,g.history.at(-1).held],[other.turn,other.cash,other.stock,other.trust,other.held])
})

test('conflicting orders receive no spurious forecast and a revoked charter ends the comparison early',()=>{
 const g=run(1893)
 const p=training(g)
 delete p[2]
 assert.deepEqual(planResult(rehearse(g,p)),{conflict:5})
 const plan={0:[['fire',40,22]]}
 const v=rehearse(g,plan)
 const bad=planResult(v)
 assert.equal(bad.failed,true)
 assert.equal(bad.turn,6)
 assert.equal(bad.bursts,2)
 assert.equal(bad.first,3)
 assert.equal(bad.reason,'Cotton mill')
 assert.equal(bad.claims,3)
 assert.equal(bad.cash,22)
 assert.equal(g.t,0)
 assert.equal(planResult([]),null)
})
