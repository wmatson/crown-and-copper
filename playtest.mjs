import {play,styles} from './tests/operators.mjs'
const count=Number(process.env.RUNS||40)
const table={}
for(const role of process.env.TRACE?[process.env.TRACE]:Object.keys(styles)){
  const rows=Array.from({length:count},(_,i)=>play((+(process.env.SEED||1893)+i*2654435761)>>>0,role,process.env.TRACE===role&&i===0).stats)
  table[role]=Object.fromEntries(Object.keys(rows[0]).map(k=>[k,['finish','win','top'].includes(k)?rows.reduce((s,r)=>s+r[k],0):+(rows.reduce((s,r)=>s+r[k],0)/count).toFixed(1)]))
}
console.log(count,'surveys each. Finishes, wins and flourishing cities are counts. Remaining columns show means.')
console.table(table)
