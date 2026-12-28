import {coord,source,closure,conditions,calendar,seasons,clients,shift,invitation,winterPeak,demand} from './world.mjs'
import {btn,shiftPrize,weatherText,closureText} from './pages.mjs'

const cell=(index,pos,html,title,css='')=>btn('plan:'+index+','+pos,html,'bare cell '+css,false,title)
export function forecastTable(g,views,offset,hand,full=false){
 const row=(title,fn,kind='')=>`<tr class="${kind}"><th>${title}</th>${views.map(({frame,state},k)=>`<td class="${k===offset?'focused':''}">${fn(frame,k,state)}</td>`).join('')}</tr>`
 const button=(i,txt,who,title,css='')=>cell(i,who,txt,(hand?'Trial':'Turn '+(views[i].state.t+1))+' · '+title,css)
 const need=frame=>frame.deliveries.reduce((sum,d)=>sum+d.low,frame.active?frame.call.extra:0)
 const stock=hand?'The trial leaves your reserve intact.':shiftPrize(g)
 const strain=views.some(v=>v.frame.danger.length)
 return `<div class="table"><table>${row('Turn',(_,i,state)=>hand?'Trial':btn('time:'+i,state.t+1,'bare date'))}
 ${g.jobs.map((j,i)=>row(btn('select:'+j.pos,clients[j.id].name,'bare'),(frame,k)=>{
  const d=frame.deliveries[i]
  const wrong=d.cause==='Too cold'||d.cause==='Too hot'
  const reading=wrong?'<small>'+d.heat+'°</small>':j.id===2&&d.low?`<small>${d.min===140?'Hot':'Cool'}</small>`:''
  const content='<span>'+(d.setup?'Prep':d.amount+'/'+(d.low||'–'))+'</span>'+reading
  const title=clients[j.id].name+' · '+(d.ok?'Service clear':d.cause)+' · '+(d.heat!=null?d.heat+'°':'No line')
  return button(k,content,j.pos,title,d.ok?'good':'bad')
 })).join('')}
 ${views.some(v=>v.frame.call)?row('Extra',(frame,k)=>frame.active?button(k,frame.extra+'/'+frame.call.extra,source,frame.call.title,frame.aided?'good':'bad'):'–'):''}
 ${row('Total due',need,'total')}
 ${row('Output',(f,k)=>button(k,f.output,source,'Boiler output'))}
 ${views.some(v=>v.frame.advance)?row('Cylinder',(f,k)=>f.advance?button(k,f.advance>0?'+3':'−3',source,'Emergency cylinder',f.advance>0?'good':'warn'):'–'):''}
 ${row('Reserve',(f,k)=>button(k,f.bonus?f.stock+'★':f.stock,source,'Reserve after delivery',f.bonus?'good':''))}
 ${(full||views.some(v=>v.frame.overflow))?row('Excess',(f,k)=>button(k,f.surge,source,'Excess pressure',f.overflow?'warn':'')):''}
 ${(full||strain)?row('Strain',(f,k)=>f.danger.length?button(k,coord(f.danger[0])+(f.danger.length>1?'+':''),f.danger[0],'Inspect strain','warn'):'–'):''}
 ${(full||views.some(v=>v.frame.burst.length))?row('Burst',(f,k)=>f.burst.length?button(k,coord(f.burst[0]),f.burst[0],'Inspect burst','bad'):'–'):''}
 </table></div><p class="prize">${stock}</p>`
}
export function yearAhead(g){
 const cards=calendar.map((c,i)=>{
  const bridge=g.closures.find(d=>d.shiftIndex===i)
  const past=shift(g.t)>i,mandatory=c.ward+c.row
  const event=invitation(i),peak=winterPeak(g,i)
  const goal=g.goals[i]
  const note=(bridge?' · '+coord(bridge.joint)+' closed '+(bridge.first+1)+'–'+(bridge.last+1):i===6?' · Ice 39–41':i===7?' · Ice 44–47':'')
  return `<li class="${i===shift(g.t)?'today':''}">
   <small>${seasons[Math.floor(i/2)]} · ${i*6+1}–${i*6+6} · ${past?'Closed':'Reserve '+goal+'–'+(goal+2)}</small>
   <strong>${c.title}</strong><p>Infirmary ${c.ward} + Brick Row ${c.row} = ${mandatory} · £1 per ${c.coal} output${note}</p>
   ${peak?'<p class="warn">'+peak.title+' · '+peak.line+'</p>':''}
   ${event?`<p>${event.title} · +${event.extra} on ${event.first+1}–${event.last+1}</p>`:''}
  </li>`
 }).join('')
 return `<details class="calendar"><summary>Year ahead · demands, calls and closures</summary><ol>${cards}</ol></details>`
}
export function forecastPage(g,views,offset,hand){
 return `<h2>Steam forecast</h2><p>Delivery / minimum. Tap a cell to inspect that station on that turn. Output and reserve cells open the firebox.</p>
 ${forecastTable(g,views,offset,hand,true)}
 <p>£${views[offset].frame.fuel} coal · £${views[offset].frame.upkeep} line crew wages${g.patents.includes('equaliser')?' · Excess pressure halved':''}</p>
 <hr><small>Weather</small>
 <p>${weatherText(hand?0:g.t)}${g.works.includes('spans')?' · Crossings insulated':''}</p>
 <p>${hand?'Spring service uses normal temperatures.':conditions(g.t).note+' '+closureText(g)}</p>
 ${!hand&&winterPeak(g)?'<p class="warn">'+winterPeak(g).line+'</p>':''}
 ${hand?'':yearAhead(g)}
 ${btn('select:40','Boiler · set fire','wide')}`
}
export function serviceAdvice(g,j,d,offset,hand){
 if(d.ok){
  return !hand&&!d.makeup&&d.amount>d.low?'<p class="warn">One above the minimum. Reducing to '+d.low+' would free one steam for later lines or the tank.</p>':''
 }
 const event=closure(g)
 const alt=event?.route.find(([i,mask])=>g.pipes[i].p!==mask)
 const broken=Object.keys(g.pipes).find(i=>g.pipes[i].broken)
 if(d.cause==='Line cut'&&event&&g.jobs[event.station]===j&&alt)
   return btn('select:'+alt[0],'Inspect detour · '+coord(alt[0]),'wide')
 if(d.cause==='Line cut'&&broken)return btn('select:'+broken,'Inspect rupture · '+coord(+broken),'wide')
 if(d.cause==='Supply short'){
  const shortage=d.low-d.amount
  const more=offset&&!hand?btn('plan:'+(offset-1)+',40','Check fire on turn '+g.t,'wide'):
    !hand&&!g.cylinder&&!g.refill&&g.t<47&&shortage<=3?btn('select:40','Inspect cylinder · borrow 3 steam','wide'):''
  const earlier=g.jobs.slice(0,g.jobs.indexOf(j)).find(other=>!other.auto&&other.valve>demand(other,g.t).low&&!other.owed)
  const relief=earlier&&!hand?btn('plan:'+offset+','+earlier.pos,'Check spare flow · '+clients[earlier.id].name,'wide'):''
  return `<p>Short by ${shortage}. ${hand?'Try a higher settled fire.':'Fire changes take effect after delivery. Check earlier valves and stored steam.'}</p>${relief}${more}`
 }
 if(d.cause==='Too cold'||d.cause==='Too hot'){
  const name=d.cause==='Too cold'?'a reheater (+40°)':'a radiator (−35°)'
  return `<p>Check the last pipes on this line for room to fit ${name}. You can switch fittings off.</p>`
 }
 return ''
}

export function stokerPage(g,choices){
 const through=g.t+6-g.t%6
 const body=choices.map(c=>{
  const disabled=c.setting===g.fire||c.blocked
  const status=c.blocked?'Order conflict':c.first?c.alarm+' · '+c.first:'Clear'
  return btn('choosefire:'+c.setting,`<strong>${c.setting}</strong><span>${c.next}</span>
  <span class="${c.first||c.blocked?'bad':'good'}">${status}</span><span class="${c.strained?'warn':''}">${c.strained}</span><b>${c.stock}${c.bonus?'★':''}</b>`,'stoker'+(c.setting===g.fire?' chosen':''),disabled)
 }).join('')
 return `<h2>Stoker’s table</h2><p>Compare fire settings for turn ${g.t+1} with your other orders unchanged. Select a row to set the fire or replace this turn’s fire order.</p>
 ${!g.actions&&!choices.some(c=>c.commands.length!==choices[0].commands.length&&!c.blocked)?'<p class="warn">No actions left on this turn. Cancel an order to try a different setting.</p>':''}
 <div class="stoker labels"><small>Fire</small><small>Next</small><small>First problem</small><small>Strain</small><small>Tank</small></div>
 ${body}
 <p>Next shows the output after delivery. Strain counts turns under pressure. Tank is the stored steam after turn ${through}. A star marks a prize.</p>
 ${g.t+1===through?'<p class="warn">Last turn of the shift. Changing fire now affects the next shift’s output only.</p>':''}`
}

// A second copy of the orders is enough to explore a different promise.
// The two columns always begin with the same real city, funds and trust.
export function plansPage(g,current,saved,same,orders){
 const end=g.t+6-g.t%6
 const rows=[
  ['First trouble',x=>x.first?x.reason+' · '+x.first:'None'],
  ['On time',x=>x.served+' / '+x.due],
  ['Open claims',x=>x.claims],
  ['Extra line',x=>x.call?x.call+' · '+x.held+'/2':'None'],
  ['Strained turns',x=>x.strain],
  ['Bursts',x=>x.bursts],
  ['Reserve',x=>x.stock+' stored'],
  ['Prize',x=>x.bonus?'£'+x.bonus:'—'],
  ['Public works',x=>x.works],
  ['Trust',x=>x.trust+' / 12'],
  ['Funds',x=>'£'+x.cash]
 ]
 const pair=!!saved
 const record=x=>x.conflict?'Conflict on '+x.conflict:x.failed?'Lost on '+x.turn:'Through '+x.turn
 const fields=pair?[current,saved]:[current]
 const column=x=>x.conflict||x.failed?'bad':''
 const table=rows.map(([label,fn])=>{
  const cells=fields.map(x=>x.conflict?'—':fn(x))
  const different=pair&&cells[0]!==cells[1]
  return '<tr'+(different?' class="changed"':'')+'><th scope="row">'+label+'</th>'+cells.map(value=>'<td>'+value+'</td>').join('')+'</tr>'
 }).join('')
 return `<h2>Shift plans · through turn ${end}</h2>
 ${pair?'<p>Only the current plan runs. The pinned copy expires when you advance a turn.</p>':'<p>Pin a copy, then try another route, a different fire or a new telegram. Compare the results before you advance.</p>'}
 <div class="flex">${pair?btn('swapplan','Swap plans','gold',same)+btn('unpin','Unpin'):btn('pin','Pin this plan','gold',!!current.conflict)}${btn('close','Edit current')}</div>
 ${current.conflict?'<p class="bad">Clear the red order on turn '+current.conflict+' to forecast this plan.</p>':same?'<p class="good">Both plans match. Make a change on the board to compare.</p>':''}
 <h3>Orders · turn ${g.t+1}</h3>
 <div class="flex">${orders||'No orders for this turn.'}</div>
 <table class="plans"><thead><tr><th scope="col">Forecast</th><th scope="col">Current</th>${pair?'<th scope="col">Pinned</th>':''}</tr></thead>
 <tbody><tr><th scope="row">Service</th>${fields.map(x=>'<td class="'+column(x)+'">'+record(x)+'</td>').join('')}</tr>${table}</tbody></table>
 <p>On time counts the remaining orders this shift. Strain counts turns with at least one unguarded pipe under stress. Closing funds include purchases, wages and prizes.</p>
 ${btn('help','Handbook','wide')}`
}
