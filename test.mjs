import assert from 'node:assert/strict'
import {run,forecast,network,order,step,take,limit,capacity} from './engine.mjs'
const g=run(1893)
assert.equal(network(g).has(89),false)
assert(order(g,'rotate',86))
assert(order(g,'auto',89))
assert(!order(g,'vent',40))
assert(network(g).has(89))
const before=structuredClone(g)
const future=forecast(g)
assert.deepEqual(g,before)
for(const f of future)assert.deepEqual(step(g),f)
assert.equal(future[3].deliveries[2].amount,6)
assert.equal(g.rep,10)
assert(g.pipes[g.scalePos]?.p)
assert(Object.values(g.pipes).some(p=>p.scale))
step(g)
assert.equal(g.phase,'draft')
const old=g.jobs.length
take(g,g.draw[0])
assert.equal(g.rows,13)
assert.equal(g.jobs.length,old+1)
assert(!network(g).has(119))
assert(order(g,'rotate',116))
assert(network(g).has(119))
assert(network(g).has(89))
const h=run(4)
h.stock=10;h.output=h.fire=22
for(let k=0;k<3;k++)step(h)
assert(h.pipes[14].broken)
assert.equal(h.stock,0)
assert(order(h,'repair',14))
assert(!h.pipes[14].broken)
const r=run(3)
r.bag.tank=1
assert(order(r,'fit',41,'tank'))
assert.equal(capacity(r),16)
assert(order(r,'remove',41))
assert.equal(capacity(r),10)
assert.equal(limit({scale:true,steel:true}),10)
const wins=run(222)
for(let t=0;t<36;t++){
 if(wins.phase==='draft')take(wins,wins.draw[1])
 if(!t){order(wins,'rotate',86);order(wins,'auto',89)}
 for(const [i,p] of Object.entries(wins.pipes))if(p.scale)order(wins,'clean',+i)
 if(t%6===2)order(wins,'valve',49,5)
 if(t===4)order(wins,'fit',85,'heater')
 if(t>=8&&t%4===0)order(wins,'switch',85)
 if(t%6===4)order(wins,'valve',49,3)
 if(wins.stock>7)order(wins,'vent',40)
 step(wins)
}
assert.equal(wins.phase,'won')
const loss=run(9)
order(loss,'lay',41,5)
while(loss.phase==='play')step(loss)
assert.equal(loss.phase,'lost')
// Reconfigure the steel junction to force southern flow through the bypass.
const bypass=run(11)
assert(order(bypass,'lay',41,12))
assert.equal(network(bypass).get(74),73)
assert(network(bypass).has(19))
assert(order(bypass,'rotate',86))
assert(network(bypass).has(89))
const thermal=run(32)
order(thermal,'rotate',86)
order(thermal,'auto',89)
for(let t=0;t<6;t++)step(thermal)
take(thermal,thermal.draw[1])
assert(!forecast(thermal)[1].deliveries[2].ok)
order(thermal,'fit',85,'heater')
assert(forecast(thermal)[1].deliveries[2].ok)
const draw=run(91)
for(let i=0;i<6;i++)step(draw)
const item=draw.draw[1],count=draw.bag[item]
take(draw,item)
assert(draw.bag[item]>count)
assert.equal(draw.jobs.length,3)

// The first exhibition prize is reachable without special parts from a draw.
const prizeRun=run(17)
order(prizeRun,'rotate',86)
order(prizeRun,'auto',89)
for(let t=0;t<6;t++){
 if(t===2)order(prizeRun,'valve',49,5)
 if(t===4)order(prizeRun,'valve',49,3)
 const projection=forecast(prizeRun)[0],cash=prizeRun.cash
 assert.equal(projection.bonus,t===5?24:0)
 step(prizeRun)
 assert.equal(prizeRun.cash-cash,projection.earn)
}
assert.equal(prizeRun.awards,1)
assert.equal(prizeRun.stock,4)
assert.equal(prizeRun.rep,12)
assert.equal(draw.awards,0)
assert.deepEqual(run(17).goals,prizeRun.goals)
assert.deepEqual([...prizeRun.goals].sort(),[0,0,4,4,8,8])

// Route comparison, commissioning time and action budget across consecutive expansions.
for(const id of [3,4,5,6,7,8]){
 const city=structuredClone(prizeRun)
 city.draw[0]=id
 const amount=city.cash
 take(city,id)
 assert.equal(city.cash,amount)
 const prep=forecast(city).map(f=>f.deliveries.at(-1).setup)
 assert.deepEqual(prep,[true,true,false,false,false])
 assert.equal(city.actions,2)
 assert(order(city,'lay',116,10))
 const direct=forecast(city)[0].deliveries.at(-1)
 assert(order(city,'lay',116,3))
 const loop=forecast(city)[0].deliveries.at(-1)
 assert.equal(loop.heat-direct.heat,[3,7].includes(id)?36:-39)
 assert(loop.ok&&direct.ok)
 assert.equal(step(city).deliveries.at(-1).amount,0)
 assert.equal(step(city).deliveries.at(-1).amount,0)
 for(let i=0;i<4;i++)step(city)
 take(city,city.draw[0])
 assert.equal(city.actions,3)
 assert(order(city,'rotate',146))
 assert(network(city).has(149))
 step(city)
 assert.equal(city.actions,3)
}
// Consecutive missed trains are still consecutive across intervening closed turns.
const neglected=run(2)
for(let t=0;t<12;t++){
 if(neglected.phase==='draft')take(neglected,neglected.draw[1])
 if(t%6===2)order(neglected,'valve',49,5)
 if(t%6===4)order(neglected,'valve',49,3)
 const d=step(neglected).deliveries[2]
 assert.equal(d.penalty,t===11?2:t%4===3?1:0)
}
assert.equal(neglected.jobs[2].late,3)
take(neglected,neglected.draw[1])
order(neglected,'rotate',86)
order(neglected,'auto',89)
step(neglected)
order(neglected,'fit',85,'heater')
step(neglected);step(neglected)
assert.equal(step(neglected).deliveries[2].late,0)
console.log('Routing, forecasting, prizes, drafts, setup, trust and endings passed.')
import {rehearse} from './engine.mjs'
const opening=run(12)
const program={
 0:[['rotate',86],['auto',89]],
 2:[['valve',49,5]],4:[['valve',49,3],['fit',85,'heater']]
}
const plan=rehearse(opening,program)
assert.equal(plan.length,6)
assert.deepEqual(opening,run(12))
assert.equal(plan[5].frame.bonus,24)
assert.equal(plan[2].state.actions,1)
assert.equal(plan[3].state.actions,2)
assert.equal(plan[3].frame.deliveries[2].amount,6)
assert.equal(rehearse(opening,{1:[['valve',49,3]]})[1].skipped[0],0)
for(const v of plan){
 for(const cmd of program[opening.t]||[])assert(order(opening,...cmd))
 assert.deepEqual(opening,v.state)
 assert.deepEqual(step(opening),v.frame)
}
assert.equal(opening.phase,'draft')
console.log('Shift rehearsal and execution agree.')
