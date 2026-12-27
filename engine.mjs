// Ports are bit flags, clockwise from north. All maps have ten columns.
export const source=40, lengthOfRun=36
export const parts={
 steel:['Steel sleeve','Raises the limit from 8 to 16.'],
 heater:['Reheater','Adds 40° downstream while engaged.'],
 cooler:['Radiator','Removes 35° downstream while engaged.'],
 tank:['Accumulator','Adds 6 storage while linked to the boiler.'],
 governor:['Governor','Tracks one customer’s minimum automatically.'],
 relief:['Safety valve','Vents up to 5 excess steam each turn.']
}
const clients=[
 ['Infirmary',[2,2,2,2,2,2],95,165,4],
 ['Cotton mill',[3,3,5,5,3,3],85,200,4],
 ['Railway',[0,0,0,6],90,215,12],
 ['Glassworks',[0,4,4,0],145,230,13],
 ['Bathhouse',[2,2,3,2],55,115,8],
 ['Shipyard',[0,0,5],80,200,15],
 ['Printworks',[2,3,2,3],75,165,8],
 ['Foundry',[4,0,0,4],155,230,14],
 ['Laundry',[2,2,0],70,125,10]
]
export function spec(id){return clients[id]}
function roll(g,n){
 g.seed=(Math.imul(g.seed,1664525)+1013904223)>>>0
 return Math.floor(g.seed/4294967296*n)
}
function tile(p,steel=false){return {p,steel,stress:0}}
function customer(id,pos,valve){return {id,pos,valve,auto:false,late:0}}
export function target(g){
 return (g.goals||[4,8,0,8,4,0])[Math.floor(g.t/6)]
}
export function serviceLoop(id){
 return [3,7].includes(id)?'heater':'cooler'
}
// Keep reserve targets independent from the contract and scale draws.
function goals(seed){
 const bag=[8,0,8,4,0],schedule=[4],calendar={seed:seed^0x5555}
 while(bag.length)schedule.push(bag.splice(roll(calendar,bag.length),1)[0])
 return schedule
}
export function run(seed){
 const g={seed,t:0,cash:60,rep:12,rows:10,fire:7,output:7,stock:2,vent:false,
  pipes:{},jobs:[customer(0,19,2),customer(1,49,3),customer(2,89,0)],
  goals:goals(seed),clean:true,awards:0,bag:{steel:2,heater:1,cooler:1,governor:1,tank:0,relief:0},
  deck:[3,4,5,6,7,8],phase:'play',actions:2,events:[],fulfilled:0}
 for(let i=41;i<=48;i++)g.pipes[i]=tile(10,i<=44)
 for(let i=14;i<=84;i+=10)if(i!==44)g.pipes[i]=tile(5)
 for(const i of [15,16,17,18,85,86,87,88])g.pipes[i]=tile(10)
 g.pipes[14].p=6;g.pipes[44].p=15;g.pipes[84].p=3
 g.pipes[86].p=5
 // A parallel line can carry the southern districts around the copper riser.
 g.pipes[41].p=14
 for(const i of [51,61])g.pipes[i]=tile(5,true)
 g.pipes[71]=tile(3,true)
 g.pipes[72]=tile(10,true)
 g.pipes[73]=tile(10,true)
 g.pipes[74].p=13
 g.nextScale=5
 g.scalePos=pickScale(g)
 return g
}
function pickScale(g){
 const candidates=Object.keys(g.pipes).filter(i=>!g.pipes[i].broken&&!g.pipes[i].scale)
 return candidates.length?Number(candidates[roll(g,candidates.length)]):null
}
export function demand(job,t){
 let [,cycle,min,max,pay]=clients[job.id]
 // Passenger and freight locomotives alternate every four turns.
 if(job.id===2){
  if(t%8>=4)min=140
  else max=130
 }
 const low=cycle[t%cycle.length]
 const setup=t<job.starts
 return {low:setup?0:low,high:low&&!setup?low+1:0,min,max,pay,setup}
}
export function network(g){
 const parent=new Map([[source,null]])
 for(const i of parent.keys()){
  const mask=i===source?2:g.pipes[i]?.p||0
  for(let d=0;d<4;d++){
   if(!(mask&(1<<d))||(d===1&&i%10===9)||(d===3&&i%10===0))continue
   const j=i+[-10,1,10,-1][d],piece=g.pipes[j]
   if(parent.has(j)||piece?.broken)continue
   if(piece?piece.p&(1<<((d+2)%4)):d===1&&g.jobs.some(c=>c.pos===j))parent.set(j,i)
  }
 }
 return parent
}
export function capacity(g,links=network(g)){
 let size=10
 for(const i of links.keys())if(g.pipes[i]?.part==='tank')size+=6
 return size
}
export const limit=p=>(p.steel?16:8)-(p.scale?6:0)
function stage(g){
 const links=network(g),temp={[source]:100+g.output*5},load={}
 let spare=g.output+g.stock,earn=0,misses=0
 for(const [i,prev] of links){
  if(i===source)continue
  const p=g.pipes[i]
  temp[i]=p?temp[prev]-2+(p.off?0:p.part==='heater'?40:p.part==='cooler'?-35:0):temp[prev]
 }
 const deliveries=g.jobs.map(j=>{
  const req=demand(j,g.t)
  const amount=links.has(j.pos)?Math.min(spare,j.auto?req.low:j.valve):0
  spare-=amount
  for(let i=links.get(j.pos);i!=null&&i!==source;i=links.get(i))load[i]=(load[i]||0)+amount
  const heat=temp[j.pos]
  const ok=amount>=req.low&&amount<=req.high&&(!amount||heat>=req.min&&heat<=req.max)
  // A shut period cannot erase a missed delivery. Restoring service clears the streak.
  const late=req.low?(ok?0:(j.late||0)+1):j.late||0
  const penalty=ok?0:req.low&&late>=3?2:1
  const cause=ok?'':!links.has(j.pos)?'No connection':
   amount<req.low?(j.auto||j.valve>=req.low?'Supply short':'Open valve'):
   amount>req.high?(req.high?'Reduce flow':'Shut valve'):heat<req.min?'Too cold':'Too hot'
  if(!ok){misses++;earn-=6}
  else if(req.low)earn+=req.pay
  return {...req,amount,heat,ok,late,penalty,cause}
 })
 const cap=capacity(g,links)
 if(g.vent)spare=Math.max(0,spare-8)
 for(const i of links.keys())if(g.pipes[i]?.part==='relief')spare-=Math.min(5,Math.max(0,spare-cap))
 const overflow=Math.max(0,spare-cap)
 const danger=[],burst=[]
 for(const [key,p] of Object.entries(g.pipes)){
  const i=Number(key)
  const pressure=(load[i]||0)+(links.has(i)?overflow:0)
  const hot=load[i]&&temp[i]>(p.steel?220:185)
  if(!p.broken&&(pressure>limit(p)||hot)){
   danger.push(i)
   if(p.stress>=2&&!burst.length)burst.push(i)
  }
 }
 const stock=burst.length?0:Math.min(spare,cap)
 const clean=g.clean!==false&&!misses&&!burst.length
 const bonus=g.t%6===5&&clean&&stock>=target(g)&&stock<=target(g)+2?24:0
 return {output:g.output,links,temp,load,deliveries,cap,overflow,danger,burst,stock,clean,bonus,
  earn:earn-Math.ceil(g.output/3)-10*burst.length+bonus,misses}
}
function draft(g){
 const items=Object.keys(parts)
 const job=g.deck.splice(roll(g,g.deck.length),1)[0]
 g.draw=[job,items.splice(roll(g,items.length),1)[0],items[roll(g,items.length)]]
 g.phase='draft'
}
export function take(g,card){
 if(g.phase!=='draft'||!g.draw.includes(card))return
 if(typeof card==='number'){
  const old=g.jobs.at(-1).pos-5
  g.pipes[old]??=tile(3)
  g.pipes[old].p|=4
  const end=old+30
  for(let i=old+10;i<end;i+=10)g.pipes[i]??=tile(5)
  g.pipes[end]=tile(3)
  for(let i=end+1;i<end+5;i++)g.pipes[i]=tile(i===end+2?5:10)
  // G switches between the direct line and a parallel temperature treatment loop.
  g.pipes[end+1].p=11
  g.pipes[end-9]={...tile(6),part:serviceLoop(card)}
  g.pipes[end-8]=tile(12)
  g.pipes[end+2].diverter=true
  g.jobs.push({...customer(card,end+5,0),starts:g.t+2})
  g.rows+=3
 }else g.bag[card]+=card==='steel'?3:1
 g.phase='play';g.draw=null;g.actions=g.jobs.length>=5?3:2
}
export function step(g,preview=false){
 if(!preview&&g.phase!=='play')return
 const f=stage(g)
 g.events=[]
 g.cash+=f.earn
 g.clean=f.clean
 if(f.bonus){
  g.awards=(g.awards||0)+1
  g.events.push('Exhibition prize +£24')
 }
 if(g.t%6===5)g.clean=true
 g.fulfilled+=f.deliveries.filter(d=>d.ok&&d.low).length
 f.deliveries.forEach((d,i)=>{
  const j=g.jobs[i]
  g.rep-=d.penalty
  j.late=d.late
  if(!d.ok)g.events.push(clients[j.id][0]+' · '+d.cause+' (−'+d.penalty+' trust)')
 })
 for(const [key,p] of Object.entries(g.pipes)){
  const i=Number(key)
  p.stress=f.danger.includes(i)?Math.min(2,p.stress+1):Math.max(0,p.stress-1)
  if(f.burst.includes(i)){
   p.broken=true;p.stress=0;g.rep--
   g.events.push('Burst at '+coord(i))
  }
 }
 g.stock=f.stock
 g.output+=Math.sign(g.fire-g.output)*Math.min(3,Math.abs(g.fire-g.output))
 g.actions=g.jobs.length>=5?3:2;g.vent=false;g.t++
 if(g.t===g.nextScale){
  if(g.scalePos!==null&&g.pipes[g.scalePos]){
   g.pipes[g.scalePos].scale=true
   g.events.push('Scale at '+coord(g.scalePos))
  }
  g.nextScale+=5;g.scalePos=pickScale(g)
 }
 if(!preview){
  if(g.rep<=0||g.cash<0)g.phase='lost'
  else if(g.t>=lengthOfRun)g.phase='won'
  else if(g.t%6===0)draft(g)
 }
 return f
}
export function forecast(g){
 const copy=structuredClone(g)
 return Array.from({length:Math.min(5,lengthOfRun-g.t)},()=>step(copy,true))
}
export function coord(i){return String.fromCharCode(65+i%10)+(1+Math.floor(i/10))}
export function order(g,type,i,value){
 if(g.phase!=='play'||!g.actions)return false
 const p=g.pipes[i],job=g.jobs.find(j=>j.pos===i)
 if(type==='fire'&&[4,7,10,13,16,19,22].includes(value)&&value!==g.fire)g.fire=value
 else if(type==='vent'&&!g.vent)g.vent=true
 else if(type==='valve'&&job&&!job.auto&&job.valve!==value&&value>=0&&value<=7)job.valve=value
 else if(type==='auto'&&job&&(job.auto||g.bag.governor)){
  g.bag.governor+=job.auto?1:-1;job.auto=!job.auto
 }
 else if(type==='repair'&&p?.broken){p.broken=false;p.scale=false}
 else if(type==='clean'&&p?.scale)p.scale=false
 else if(type==='rotate'&&p&&!p.broken&&p.p!==15)p.p=(p.p<<1&15)|(p.p>>3)
 else if(type==='lay'&&i>=0&&i<g.rows*10&&i!==source&&!job&&!p?.broken&&p?.p!==value&&value>0&&value<=15){
  if(p)p.p=value
  else g.pipes[i]=tile(value)
 }
 else if(type==='steel'&&p&&!p.steel&&g.bag.steel){p.steel=true;g.bag.steel--}
 else if(type==='fit'&&p&&g.bag[value]&&!p.part&&['tank','heater','cooler','relief'].includes(value)){
  p.part=value;p.off=false;g.bag[value]--
 }
 else if(type==='switch'&&['heater','cooler'].includes(p?.part))p.off=!p.off
 else if(type==='remove'&&p?.part){g.bag[p.part]++;delete p.part}
 else return false
 g.actions--
 return true
}

// Program entries use absolute zero-based turn numbers. A draft is a hard
// boundary because the customer list and the action budget can both change.
export function rehearse(live,program){
 const model=structuredClone(live),views=[]
 const end=Math.min(lengthOfRun,live.t+6-live.t%6)
 while(model.t<end){
  const skipped=[]
  const jobs=program[model.t]||[]
  jobs.forEach((cmd,i)=>{
   if(!order(model,...cmd))skipped.push(i)
  })
  const state=structuredClone(model)
  const frame=step(model,true)
  const failed=model.rep<=0||model.cash<0
  views.push({state,frame,skipped,failed})
  if(failed)break
 }
 return views
}
