export const names=['Mill Street','King’s Cross','Royal Docks']
export const fuels=['Flame','Water','Cog','Spark','Leaf']
export const offers=[[24,34,30],[40,50,60],[52,62,100]]
export function random(w,n){
 w.seed=(Math.imul(1664525,w.seed)+1013904223)>>>0
 return Math.floor(w.seed/4294967296*n)
}
function matches(a){
 const set=new Set()
 for(let i=0;i<49;i++) for(const d of [1,7]){
  if(d===1?i%7>4:i>=35)continue
  if(a[i]===a[i+d]&&a[i]===a[i+2*d]) [i,i+d,i+2*d].forEach(x=>set.add(x))
 }
 return set
}
export function swap(w,i,j){
 if(!(Math.abs(i-j)===7||Math.abs(i-j)===1&&Math.floor(i/7)===Math.floor(j/7)))return
 const b={...w,a:w.a.slice(),q:w.q.slice()}
 const a=b.a
 ;[a[i],a[j]]=[a[j],a[i]]
 let steam=0,heat=0,chain=0,frames=[]
 for(let hit=matches(a);hit.size;hit=matches(a)){
  frames.push({a:a.slice(),hit:[...hit]})
  chain++
  for(const x of hit){
   steam+=[4,1,3,4,2][a[x]]+chain-1
   heat+=[8,-9,4,6,1][a[x]]+2*(chain-1)
   if(x===b.rust)b.rust=-1
  }
  for(let c=0;c<7;c++){
   let to=c+42
   for(let x=to;x>=0;x-=7)if(!hit.has(x)){a[to]=a[x];to-=7}
   for(;to>=0;to-=7){a[to]=b.q[c];b.q[c]=random(b,5)}
  }
 }
 if(chain)return {b,i,j,steam,heat,chain,frames}
}
export function moves(w){
 const list=[]
 for(let i=0;i<49;i++)for(const j of [i+1,i+7])if(j<49){
  const m=swap(w,i,j)
  if(m) list.push(m)
 }
 return list
}
function fill(w){
 do{
  w.a=[]
  for(let i=0;i<49;i++){
   let v
   do{v=random(w,5)}while(i%7>=2&&w.a[i-1]===v&&w.a[i-2]===v||i>=14&&w.a[i-7]===v&&w.a[i-14]===v)
   w.a.push(v)
  }
 }while(!moves(w).length)
}
// N E S W as four bits. Inlet at west of row 2, outlet east of row 3.
export const rotate=p=>(p<<1&15)|(p>>3)
export function flow(p){
 const wet=new Set(p[4]&8?[4]:[])
 for(const i of wet)for(let d=0;d<4;d++){
  const j=i+[-4,1,4,-1][d]
  if(Math.abs(i%4-j%4)+Math.abs((i>>2)-(j>>2))===1&&p[i]&(1<<d)&&p[j]&(1<<((d+2)%4)))wet.add(j)
 }
 return {wet,on:!!(wet.has(11)&&p[11]&2)}
}
export function works(id,seed){
 const w={id,seed,stock:0,heat:0,rate:6,auto:true,rust:-1,delivered:0,offer:null}
 w.q=Array.from({length:7},()=>random(w,5))
 fill(w)
 w.p=[
  [6,12,5,12,10,12,6,9,3,3,10,10,6,10,9,3],
  [5,6,12,9,10,9,3,12,3,10,12,3,6,5,9,3],
  [6,12,5,9,12,3,6,9,5,6,10,10,3,9,12,3]
 ][id]
 for(const i of [[5,10],[4,2,11],[4,13,9,10]][id])w.p[i]=rotate(w.p[i])
 return w
}
export function start(g,offer){
 const w=g.ws.at(-1)
 w.offer=offer
 for(const b of g.ws){
  b.delivered=0
  if(g.shift>3&&b.id===g.id){
   const path=[[5,9,10,11],[5,1,2,6,7,11],[8,12,13,9,10,11]][b.id]
   const i=path[random(b,path.length)]
   b.p[i]=rotate(b.p[i])
   b.p[4]=rotate(b.p[4])
  }
  const options=moves(b).flatMap(m=>m.frames[0].hit)
  b.rust=options[random(b,options.length)]
  b.timer=4
  b.note=''
 }
 g.left=8
 g.phase='play'
}
export function tick(g,move){
 const events=[]
 for(const w of g.ws){
  const active=w.id===g.id
  let m=active?move:null
  const [lo,hi,reward]=offers[w.offer]
  if(!active&&w.auto&&w.rate&&w.stock+w.delivered<lo&&flow(w.p).on){
   const safe=moves(w).filter(x=>w.heat+x.heat<100)
   const value=x=>Math.min(12,x.steam)-x.heat*.24+(x.b.rust!==w.rust?15:0)
   m=safe.sort((a,b)=>value(b)-value(a))[0]
  }
  if(m){
   Object.assign(w,m.b)
   if(!moves(w).length)fill(w)
  }
  let heat=m?m.heat:-20
  if(w.rust>=0&&--w.timer===0){w.rust=-1;heat+=35;events.push(names[w.id]+' • Scale burst +35°')}
  w.heat=Math.max(0,w.heat+heat)
  w.stock+=m?.steam||0
  if(w.heat>=100){
   w.stock=0;w.heat=50
   events.push(names[w.id]+' • Boiler tripped! Reserve lost')
  }
  const amount=flow(w.p).on?Math.min(w.rate,w.stock):0
  w.stock-=amount;w.delivered+=amount
  w.note=(m?'+'+m.steam+' steam':'Cooling')+' · '+amount+' sent'
  if(!active&&w.auto&&w.delivered>=lo&&w.rate){w.resume=w.rate;w.rate=0}
 }
 if(!--g.left){
  g.results=g.ws.map(w=>{
   const [lo,hi,r]=offers[w.offer]
   return w.delivered>=lo&&w.delivered<=hi?r:-20
  })
  g.cash+=g.results.reduce((a,b)=>a+b,0)
  g.phase='report'
 }
 return events
}
