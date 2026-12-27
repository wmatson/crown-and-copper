import assert from 'node:assert/strict'
import {works,flow,rotate,moves,start,tick} from './engine.mjs'
const ws=[0,1,2].map(i=>works(i,1893+i))
for(const w of ws){
 assert(!flow(w.p).on)
 for(const i of [[5,10],[4,2,11],[4,13,9,10]][w.id]){
  for(let j=0;j<3;j++)w.p[i]=rotate(w.p[i])
 }
 assert(flow(w.p).on)
}
const g={ws,id:2,cash:0,shift:3}
for(const w of ws)w.offer=1
start(g,1)
for(const w of ws)assert(moves(w).some(m=>m.b.rust===-1))
const w=ws[2]
w.stock=100
for(let i=0;i<8;i++)tick(g,null)
assert.equal(g.phase,'report')
assert.deepEqual(g.results,[60,60,60])
assert.equal(g.cash,180)
assert.equal(w.delivered,48)
start(g,0)
w.heat=95
tick(g,moves(w).find(x=>x.heat>5))
assert.equal(w.stock,0)
assert.equal(w.heat,50)
w.stock=100
for(let i=0;i<7;i++)tick(g,null)
assert.equal(g.results[2],-20)
g.shift=4
start(g,0)
assert(!flow(w.p).on)
console.log('Routing, scale, automation, contracts, overheating and surges passed.')
