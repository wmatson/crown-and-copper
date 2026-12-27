// Reproducible policy probes, using only normal player actions and visible information.
const {run,step,take,forecast,order,demand,spec}=await import(process.argv[2]||'./engine.mjs')
const roles=['spectator','skip trains','newcomer','caretaker','mechanic','builder','tycoon','dispatcher','foreman']
// Estimate demand with all valves matching their minimums. This calculation
// never modifies the scored run, where governors must be acquired and fitted.
function cost(state){
 const model=structuredClone(state)
 for(const j of model.jobs)j.auto=true
 return forecast(model).reduce((total,f,k)=>{
  const failures=f.deliveries.reduce((s,d)=>{
   const badHeat=d.low&&d.heat!=null&&(d.heat<d.min||d.heat>d.max)
   return s+Math.max(0,d.low-d.amount)*5+(badHeat?6:0)
  },0)
  return total+(failures+f.danger.length+15*f.burst.length+f.overflow-0.3*(f.bonus||0))/(1+k)
 },0)
}
function play(role,seed){
 const g=run(seed)
 const plans=['dispatcher','foreman'].includes(role)
 let idle=0,miss=0,bursts=0,dry=0,cold=0,first,streak=0,passive=0
 const managed=['mechanic','builder','tycoon','dispatcher','foreman'].includes(role)
 while(g.phase==='play'||g.phase==='draft'){
  if(g.phase==='draft'){
   const [job,...items]=g.draw
   const orderOfParts=['governor','heater','relief','tank','cooler','steel']
   const equipment=orderOfParts.find(k=>items.includes(k))
   const expand=role==='tycoon'||role==='foreman'
    ||(role==='dispatcher'&&g.jobs.length<5)
    ||(role==='builder'&&g.jobs.length<5&&![3,7].includes(job))
   take(g,expand?job:equipment)
  }
  const budget=g.actions
  const act=(...args)=>order(g,...args)
  if(role!=='spectator'){
   if(!g.t&&role!=='skip trains'){act('rotate',86);act('auto',89)}
   const mill=g.jobs[1]
   if(role==='skip trains'||role==='caretaker'){
    act('valve',49,demand(mill,g.t).low)
    if(role==='caretaker'){
     if(g.t===4)act('fit',85,'heater')
     if(g.t>=8&&g.t%4===0)act('switch',85)
    }
    for(const [i,p] of Object.entries(g.pipes))if(p.scale)act('clean',+i)
   }else if(g.actions){
    for(const [i,p] of Object.entries(g.pipes))if(p.broken)act('repair',+i)
    for(const j of g.jobs){
     if(g.pipes[j.pos-3]?.p===5)act('rotate',j.pos-3)
     const d=demand(j,g.t)
     if(!j.auto&&(j.valve<d.low||j.valve>d.high))act('valve',j.pos,d.low)
    }
    if(managed&&g.actions){
     if(plans){
      // Spend spare actions on imminent heat problems. Evaluate both branches when available.
      for(const j of g.jobs){
       if(!g.actions)break
       const i=j.pos-3,p=g.pipes[i],k=g.jobs.indexOf(j)
       const d=forecast(g).slice(0,3).map(x=>x.deliveries[k]).find(x=>x.low)
       if(!d||d.heat==null||d.heat>=d.min&&d.heat<=d.max)continue
       if(p.diverter){
        const trial=structuredClone(g)
        order(trial,'lay',i,p.p===10?3:10)
        const check=forecast(trial)[0].deliveries[k].heat
        if(check>=d.min&&check<=d.max){act('lay',i,p.p===10?3:10);continue}
       }
       if(g.pipes[i-1].part)act('switch',i-1)
       else act('fit',i-1,d.heat<d.min?'heater':'cooler')
      }
      if(g.actions){
       let best=cost(g),setting=g.fire
       for(const n of [4,7,10,13,16,19]){
        const trial=structuredClone(g)
        if(!order(trial,'fire',40,n))continue
        const score=cost(trial)+0.25
        if(score<best){best=score;setting=n}
       }
       act('fire',40,setting)
      }
     }
     const f=forecast(g)
     // Aim for half-full storage after the next five turns.
     const needed=f.reduce((s,x)=>s+x.deliveries.reduce((a,d)=>a+d.low,0),0)
     const target=Math.max(7,Math.min(16,4+3*Math.round(((needed+5-g.stock)/f.length-4)/3)))
     if(!plans&&g.fire!==target&&g.t<35)act('fire',40,target)
     for(const j of plans?[]:g.jobs){
      if(!g.actions)break
      const d=f.map(x=>x.deliveries[g.jobs.indexOf(j)]).find(x=>x.low)
      if(!d||d.heat==null||d.heat>=d.min&&d.heat<=d.max)continue
      const i=j.pos-4
      if(g.pipes[i].part)act('switch',i)
      else act('fit',i,d.heat<d.min?'heater':'cooler')
     }
     for(const j of g.jobs.slice(1))if(!j.auto&&g.bag.governor)act('auto',j.pos)
     for(const [i,p] of Object.entries(g.pipes))if(p.scale)act('clean',+i)
     for(const i of f[0].danger)if(!g.pipes[i].steel)act('steel',i)
     if(g.bag.relief)act('fit',42,'relief')
     if(g.bag.tank)act('fit',43,'tank')
    }
   }
  }
  if(g.actions===budget){idle++;passive=Math.max(passive,++streak)}else streak=0
  const f=step(g)
  if(f.misses&&!first)first=g.t
  miss+=f.misses;bursts+=f.burst.length
  for(const d of f.deliveries)if(!d.ok){
   if(d.low>d.amount)dry++
   else if(d.heat<d.min||d.heat>d.max)cold++
  }
  if(process.env.TRACE===role&&seed===1893)console.log(g.t,g.fire,g.stock,f.deliveries.map((d,i)=>d.ok?'.':spec(g.jobs[i].id)[0]+' '+d.amount+'/'+d.low+' '+d.heat+'°').join(' '),g.events)
 }
 return {win:g.phase==='won'?100:0,turn:g.t,cash:g.cash,trust:g.rep,miss,dry,cold,bursts,idle,passive,jobs:g.jobs.length,prizes:g.awards||0,first:first||37}
}
const count=Number(process.env.RUNS||40)
const table={}
for(const role of roles){
 const rows=Array.from({length:count},(_,i)=>play(role,(1893+i*2654435761)>>>0))
 table[role]=Object.fromEntries(Object.keys(rows[0]).map(k=>[k,+(rows.reduce((s,r)=>s+r[k],0)/count).toFixed(1)]))
}
console.table(table)
