// Paperwork and illustrated scenes are pure views. The same charter and
// ledger are available before opening the works and at the final inspection.
import {coord,span,lengthOfRun,shift,season,seasons,calendar,conditions,clients,essential,parts,projects,demand,invitation,serviceLoop,target,closure,quotation,covenants,grantAmount,progressOn,patents,lineCost,winterPeak,commitment} from './world.mjs'
import {claimPrice,watchPrice,bridgePrice,claims,ticket,offersOpen} from './engine.mjs'
import {review,chronicle,shiftLetter,serviceNote} from './report.mjs'
import {face,plate,logo,city,icon,station} from './art.mjs'

export const btn=(action,label,cls='',disabled=false,aria='')=>`<button type="button" data-act="${action}" class="${cls}"${disabled?' disabled':''}${aria?' aria-label="'+aria+'" title="'+aria+'"':''}>${label}</button>`
export const signed=n=>(n<0?'−':'+')+'£'+Math.abs(n)
export const plural=(n,word)=>n+' '+word+(n===1?'':'s')
export const amountText=d=>d.setup?'Prep':d.low?d.low+'–'+d.high:'Shut'
export const smallStat=(k,v)=>`<div class="stat"><small>${k}</small><strong>${v}</strong></div>`
export const quote=(who,line,name=clients[who]?.person)=>`<div class="note">${face(who)}<div><small>${name}</small><p>${line}</p></div></div>`
const scene=(s,top,heading,sub)=>`<div class="landscape">${plate(s)}<div class="legend"><small>${top}</small><h1>${heading}</h1><p>${sub}</p></div></div>`
const tab=(key,action,label)=>btn('desk:'+action,label,key===action?'chosen':'')
const seasonsRail=active=>`<div class="seasonrail">${seasons.map((s,i)=>`<div class="${active===i?'current':active>i?'past':''}">${s}</div>`).join('')}</div>`
export function opening(g,prefs,stored){
 return `<article class="opening book">
  <div class="cover">${plate(0)}<div class="mast">${logo}<h1>Crown <i>&amp;</i> Copper</h1><div class="ribbon">The Winter Commission</div></div></div>
  <div class="paper">
   <div class="row"><small>Municipal Steam Office · 1893</small>${btn('survey','Map № '+g.startSeed,'bare')}</div>
   <h2>To the chief engineer of ${g.name}</h2>
   <p>Keep the infirmary and Brick Row warm. Honour every contract you sign. When the snow melts, hand over a steam main the next crew can run.</p>
   ${seasonsRail(0)}
   <div class="row preface"><span>8 shifts · 48 turns · No timer</span><span>${stored?'Saves locally':'Session only'}</span></div>
   <div class="row startrow">${btn('start','Take the keys '+icon('next'),'gold big')}${btn('desk:charter','The charter')}${btn('survey','New map')}</div>
   <div class="row">${btn('tips',`<span class="checkmark">${prefs.coach?'✓':''}</span> First shift coaching`,'bare')}${btn('sound',icon(prefs.sound?'sound':'mute')+' Sound '+(prefs.sound?'on':'off'),'bare')}</div>
   ${restSelector(prefs)}${cabinet(prefs)}
  </div>
 </article>`
}
export function surveyPage(g){
 return `<h2>City survey</h2><p>Each map has its own river, stations, contract deck and prize targets. Enter a map number to play the same city again.</p>
  <label for="seed">Map number</label>
  <input id="seed" type="text" inputmode="numeric" maxlength="10" pattern="[0-9]*" value="${g.startSeed}">
  <p id="input-error" role="alert"></p><div class="flex">${btn('loadseed','Use this map','gold')}${btn('reroll','Random survey')}</div>`
}
export function shiftPrize(g){
 const t=target(g)
 return g.clean?`£16 for a clean shift ending with ${t}–${t+2} stored.`:'Prize missed. A fresh target arrives next shift.'
}
export function weatherText(t){
 const w=conditions(t)
 return `Boiler ${w.loss===0?'normal':w.loss>0?'−'+w.loss+'°':'+'+(-w.loss)+'°'} · Bridges ${w.chill?'−'+w.chill+'°':'clear'} · £1 per ${w.coal} output`
}
function drawCard(g,item,i){
 if(patents[item]){
   const design=patents[item]
   return btn('take:'+i,`<div class="row"><small>Patent · Permanent</small>${icon(design.icon)}</div>
    <h3>${design.name}</h3><p>${design.text}</p><span class="cta">Adopt invention · no action</span>`,'reward design')
 }
 if(typeof item!=='number'){
   const [name,line,price]=parts[item],count=item==='steel'?3:1
   return btn('take:'+i,`<div class="row"><small>Free supplies</small>${icon(item)}</div><h3>${name}${count>1?' ×3':''}</h3><p>${line}</p><span class="cta">Take parts · save £${price*count}</span>`,'reward')
 }
 const j=clients[item],{gate,rows}=quotation(g,item)
 const next=Array.from({length:4},(_,k)=>j.cycle[(g.t+2+k)%j.cycle.length])
 return btn('quote:'+i,`<div class="row"><small>Permanent contract</small>${face(item)}</div><h3>${j.name} · £${j.pay}</h3><p>${j.min}–${j.max}° · ${parts[serviceLoop(item)][0]} at ${coord(gate)}<br>Two setup turns, then ${next.join(' · ')} steam.</p><span class="cta">Review terms · +${rows} rows${g.jobs.length===4?' · +1 action each turn':''}</span>`,'reward contract')
}
export function closureText(g){
 const event=closure(g)
 if(!event)return ''
 return `${event.title} closes ${coord(event.joint)} on turns ${event.first+1}–${event.last+1}. Turn the two loose pipes on the marked detour or stand watch each turn.`
}
function previousShift(g){
 const s=g.history.length-1,last=g.history[s]
 if(!last)return ''
 const call=invitation(s,last.choice)
 const letter=shiftLetter(g,s)
 const recap=last.bonus?'Perfect shift · +£16':last.missFree?'All deliveries kept':'Service interrupted'
 return `<div class="lastshift"><small class="${last.missFree?'good':'bad'}">${recap} · ${last.stock} stored</small>
 ${letter?quote(letter.id,letter.line,letter.name):''}
 ${g.events.filter(e=>e!==call?.done&&!e.includes('Exhibition prize')&&!e.includes('extra line fell short')).map(e=>'<p>'+e+'</p>').join('')}</div>`
}
export function drawPage(g){
 const s=shift(g.t),w=conditions(g.t)
 const call=invitation(s),peak=winterPeak(g)
 return `<article class="book draw">
 ${scene(season(g.t),w.season+' · Shift '+(s+1)+' of 8',w.title,g.name+' · Turns '+(g.t+1)+'–'+(g.t+span)+' · £'+g.cash+' · '+g.rep+' trust')}
 <div class="inside">
 ${previousShift(g)}
 ${peak?quote(peak.job.id,peak.cause+' <b>'+peak.line+'</b>',peak.title+' · '+clients[peak.job.id].name):''}
 <div class="row"><h2>Choose one offer</h2>${btn('desk:charter','Charter')}${btn('ledger','Service ledger')}</div>
 <p>${g.draw.some(item=>typeof item==='number')?'Review a contract before signing or take a workshop offer.':'Choose a workshop offer for the last winter shift.'} All existing work continues.</p>
 <div class="rewards">${g.draw.map((item,i)=>drawCard(g,item,i)).join('')}</div>
 ${pledgeStatus(g)}<section class="upcoming"><div class="row"><small>${w.season} forecast</small><small>${weatherText(g.t)}</small></div>
 <p>${w.note} ${g.works.includes('spans')?'Your covered bridges prevent heat loss.':''} <b>${closureText(g)}</b></p>
 <small>New telegram · ${call.title} or the Great Wheel · Turns ${call.first+1}–${call.last+1}</small></section>
 ${btn('rest',icon('clock')+' Put away the keys','bare')}
 </div></article>`
}
function checkList(rows){
 return `<ul class="tests">${rows.map(([ok,text,detail])=>`<li><b class="${ok?'good':'warn'}">${ok?'✓':'◇'}</b><span>${text}</span><strong>${detail}</strong></li>`).join('')}</ul>`
}
export function charter(g,compact=false,r=review(g)){
 return `${pledgeStatus(g)}<h3>Commission fulfilled</h3>
 <p>${g.t<48?'Win by completing turn 48 and passing every check. The marks show where you stand now.':'Passing every check fulfils your commission.'} One replacement per contract can count towards the service minimum.</p>
 ${checkList(r.basics)}
 <h3>A flourishing city</h3><p>Fulfil the commission and leave these gifts to the city.</p>${checkList(r.excellent)}
 ${compact?'':`<details><summary>How the council judges the works</summary>
 <p>Each outage of either public line counts. A contract is judged on its own deliveries. For instance, cover at least 10 of the 12 trains. One of those ten can be a replacement. Cash compensation settles a claim. Both remedies preserve the original miss in the on-time record.</p>
 <p>Failing an inspection after turn 48 earns Winter survived. Zero trust, a deficit or three consecutive outages on one public line revokes the charter immediately.</p>
 <p>At the thaw, you have three maintenance actions and may settle claims. The spring crew sets valves to the opening minimums at the final fire setting in mild weather. Surplus can still strain a pipe. The settled boiler must meet the opening demand on its own. A trial never consumes your reserve.</p></details>`}`
}
export function bookLedger(g,interactive=true){
 return `<h2>Service record</h2>
 <p>The public lines draw first. Commercial orders follow in the order signed. A paid or replaced delivery remains in the record.</p>
 <div class="record">${g.jobs.map(j=>{
   const c=clients[j.id],ok=j.due===j.served
   return `<div class="reportline">${face(j.id)}<div><strong>${c.name}</strong> · ${coord(j.pos)}<small>${c.person} · ${c.kind}</small>
     <p class="${ok?'good':j.owed?'bad':''}">${j.served} / ${j.due} on time${j.owed?' · '+plural(j.owed,'claim'):''}${j.paid?' · '+j.paid+' paid':''}${j.madeUp?' · '+j.madeUp+' replaced':''}</p>
     ${remainingTerms(g,j)}
     ${g.phase==='lost'||g.phase==='filed'?'<p>'+serviceNote(g,j)+'</p>':''}</div>
     ${interactive?btn('select:'+j.pos,'Inspect','mini'):''}</div>`
 }).join('')}</div>${incidentBook(g)}`
}
export function remainingTerms(g,j){
 if(essential(j.id)||g.phase==='filed'||g.phase==='lost')return ''
 const c=commitment(g,j)
 if(!c.possible)return '<p class="warn">The service minimum is out of reach. You can still settle claims and survive winter.</p>'
 const note=!c.needed?'Service minimum met.':c.needed>c.remaining?'Keep all remaining orders and replace one claim.':'Keep '+c.needed+' of '+c.remaining+' remaining.'
 return '<p>'+note+(c.credit?' One replacement counted.':c.canReplace&&c.needed<=c.remaining?' One replacement can count.':'')+'</p>'
}
function requests(g,freeze){
 const call=ticket(g),s=shift(g.t)
 if(!s)return quote(10,'We have our hands full with the first train. From the second shift the telegraph office will send us requests for our spare steam.','Chief fitter · Nell Briggs')
 const open=offersOpen(g)
 return `<h3>${open?'Choose where spare steam goes':'The allocation is closed'}</h3>
 <p>Serve either extra line for both turns, or leave the steam in reserve. Extra steam flows after all regular orders. It adds pressure. Missing a voluntary call earns no reward and creates no claim.</p>
 ${['aid','show'].map(key=>{
  const a=invitation(s,key),chosen=g.choice===key
  const c=clients[a.id]
  return `<div class="request ${chosen?'marked':''}"><div class="row"><small>${a.fee?'Exhibition · £'+a.fee:'Relief · +1 trust'}</small><small>Turns ${a.first+1}–${a.last+1}</small></div>
  <h2>${a.title}</h2>${quote(a.id,a.line)}
  <p><b>${c.name} · +${a.extra} steam each turn</b></p>
  ${open?btn('call:'+(chosen?'none':key),chosen?'Cancel allocation':'Allocate · 1 action',chosen?'wide':'gold wide',freeze||!g.actions):chosen?'<strong>'+g.held+' / 2 delivered</strong>':''}</div>`
 }).join('')}
 ${call&&g.held===2?'<p class="good">'+call.done+'</p>':''}`
}
function designsHeld(g){
 if(!g.patents.length)return ''
 return `<div class="designs"><small>Patents in use</small>${g.patents.map(key=>`<p><b>${icon(patents[key].icon)} ${patents[key].name}</b> ${patents[key].text}</p>`).join('')}</div>`
}
function cityProjects(g,freeze){
 return `<h3>Public works · £${g.cash}</h3><p>One action each. Improvements last for the rest of the year.</p>
 ${Object.entries(projects).map(([key,p])=>{
  const built=g.works.includes(key)
  return `<section class="investment"><div class="row">${icon(p.mark)}<h3>${p.name}</h3>${built?'<small class="good">Built ✓</small>':btn('project:'+key,'Build £'+p.price,'gold',freeze||!g.actions||g.cash<p.price)}</div><p>${p.text}</p>${built?'<p class="good">'+p.after+'</p>':''}</section>`
 }).join('')}${designsHeld(g)}`
}
export function cityDesk(g,key,freeze){
 return `<h2>Town hall · ${g.name}</h2><div class="tabs">${tab(key,'calls','Telegrams')}${tab(key,'works','Works')}${tab(key,'charter','Charter')}${tab(key,'log','Record')}</div>
 ${key==='calls'?requests(g,freeze):key==='works'?cityProjects(g,freeze):key==='charter'?charter(g):bookLedger(g,!freeze&&g.phase==='play')+yearbook(g)}`
}
function yearbook(g){
 const lines=chronicle(g)
 return `<div class="yearbook"><h3>News from the districts</h3>${lines.length?lines.map(e=>`<div><small>${e.s!=null?seasons[Math.floor(e.s/2)]+' · ':''}${e.title}</small><p>${e.line}</p></div>`).join(''):'<p>The first edition awaits news of public works or extra steam deliveries.</p>'}</div>`
}
function inspectionActions(g,r){
 const notes=[]
 if(r.interruptions>4||g.jobs.some(j=>essential(j.id)&&j.late))
  notes.push('Public outages remain on the service record.')
 if(r.behind.length)notes.push('Fewer than five in six orders reached '+r.behind.map(j=>clients[j.id].name).join(', ')+'. This year’s record is final.')
 if(g.stock<4)notes.push('The last watch left too little steam. Four units were needed at the close of turn 48.')
 if(!r.selfSufficient)notes.push(btn('select:40','Raise spring fire · need at least '+r.minimum,'wide'))
 if(r.broken.length)notes.push(btn('select:'+r.broken[0],'Repair '+coord(r.broken[0]),'wide'))
 if(r.cut.length&&!r.broken.length)notes.push(btn('select:'+r.cut[0].pos,'Reconnect '+clients[r.cut[0].id].name,'wide'))
 const faults=r.faults.filter(j=>j.cause!=='Line cut')
 if(faults.length){
  const lines=faults.map(j=>clients[j.id].name+' · '+(j.cause==='Supply short'?'short by '+(j.low-j.amount):j.heat+'°, needs '+j.min+'–'+j.max+'°')).join('<br>')
  notes.push(lines+btn('select:40','Adjust spring fire · now '+g.fire,'wide'))
 }
 const hot=r.frame.burst[0]??(r.pass?r.frame.danger[0]:undefined)
 if(hot!=null)notes.push(btn('select:'+hot,'Inspect '+(r.frame.burst.length?'rupture':'strain')+' at '+coord(hot),'wide'))
 if(!notes.length&&!r.outstanding&&r.rank===3)return '<p class="good">All checks passed. The city is ready for the next crew.</p>'
 return notes.map(line=>line.startsWith('<button')?line:'<p class="warn">'+line+'</p>').join('')
}
export function inspection(g,r,skipped){
 return `<small>The spring trial · ${plural(g.actions,'action')} left · £${g.cash}</small>
 <h2>${r.title}</h2><p>${r.pass?'Your commission is fulfilled.':'To win, clear the outstanding checks.'} You can still inspect the main and settle claims. Signing ends the year.</p>
 ${inspectionActions(g,r)}
 ${r.outstanding?'<small>'+plural(r.outstanding,'claim')+' · Payments take no actions</small>':''}
 ${g.jobs.filter(j=>j.owed).map(j=>btn('settle:'+j.pos,'Pay '+clients[j.id].name+' £'+claimPrice*j.owed,'wide',g.cash<claimPrice*j.owed)).join('')}
 ${r.pledge&&!r.pledge.done&&!g.refunded?btn('refund','Return the £'+grantAmount+' grant','wide',g.cash<grantAmount):''}
 ${skipped?'<p class="bad">Remove conflicting orders before signing.</p>':''}
 <div class="flex"><button type="button" data-act="close">Inspect the main</button>${btn('file','Sign &amp; finish',r.pass?'gold':'caution',!!skipped)}</div>
 <hr>${charter(g,true,r)}`
}
export function conclusion(g){
 const r=review(g),won=r.rank>1
 return `<article class="book ending">
 <div class="finalScene">${plate(r.rank,true)}</div>
 <div class="verdict"><small>${g.name} · ${r.rank?'Spring 1894':'Turn '+g.t}</small><h1>${r.title}</h1><p>${r.summary}</p></div>
 <div class="inside"><div class="totals">${smallStat('Orders kept',g.fulfilled)}${smallStat('Calls met',r.relief)}${smallStat('Public works',g.works.length)}${smallStat('Made good',r.madeUp)}${smallStat('Compensated',r.paid)}</div>
 ${won&&r.pledge?.done?`<div class="award">${sealIcon(g.pledge)}<div><small>Civic seal awarded</small><h3>${r.pledge.name}</h3></div></div>`:''}
 <div class="row conclusionlinks">${btn('details','Inspection')}${btn('same','Replay map')}${btn('new','New city','gold')}</div>
 ${r.rank?quote(11,r.rank===1?'The works survived, but some of the charter is still outstanding. The inspection lists each repair and service obligation.':r.rank===2?'I watched the new crew take over this morning. The city owes you a quiet day off.':'By noon the queue for apprenticeships ran right around the block. A city can build on a year like this.','Alderman Cole · Borough council'):quote(10,'Try this same survey again. Plan ahead on the numbered turns and run each shift until you see a warning.','Nell Briggs · Chief fitter')}
 <div class="spread"><div>${bookLedger(g,false)}</div><div>${yearbook(g)}${designsHeld(g)}<p class="surveyid">Map № ${g.startSeed} · ${g.bursts} bursts · ${g.awards} prizes · £${g.cash} left</p></div></div>
 </div></article>`
}

export function guide(g){
 const train=g.jobs[3],mill=g.jobs[2]
 return `<h2>Engineer’s handbook</h2>
 <p>Keep the city warm for 48 turns, then hand over a working steam main. Choose an offer between six-turn shifts. At the first summer council you can accept a grant in exchange for an additional pledge.</p>
 <div class="flex">${btn('desk:charter','How to win')}${btn('desk:works','Public works')}</div>
 <details open><summary>The first shift on this map</summary>
 <p>Turn 1 · Rotate ${coord(g.gate)} once. Fit the governor at the railway, ${coord(train.pos)}. This opens the valve every fourth turn and closes it between trains.</p>
 <p>Select turn 3 and set the mill at ${coord(mill.pos)} to 5. On turn 5 set it back to 3 and fit a reheater at ${coord(train.pos-1)}. The first train runs cool and the second runs hot. Leave the fire at 7 for the first shift.</p>
 <p>Return to Now and run the shift. Before train 8, set fire to 10 on turn 6 or 7 so your tank can meet the peak. Check the forecast when signing extra contracts. Select the firebox and Compare fire settings to try every setting against your plan.</p></details>
 <details><summary>Time, actions and the forecast</summary>
 <p>Everything waits for you. Pick a turn to see the main after your scheduled orders. Each dot is one action. Inspecting and cancelling are free. Select the order beneath the map to cancel it. Undo reverses the last order on the selected turn. Red orders have lost a prerequisite.</p>
 <p>Open Plans below the board to pin a copy of the whole shift. Edit orders, then open Compare to see how the two plans serve the city. Swap plans as often as you like. Only the current one runs. Advancing one turn clears the pinned copy.</p>
 <p>Run shift pauses before a burst, service failure, missed extra call, invalid order or loss. Advance commits just one turn, even if it will go wrong. A clean shift with no missed orders or bursts can win the reserve prize.</p>
 <p>Two actions per turn. A fifth station adds a third action. The night school provides another action on the first two turns of future shifts.</p></details>
 <details><summary>Steam, valves and temperature</summary>
 <p>Each turn starts with the boiler output plus stored steam. Stations draw from top to bottom in the ledger, even if the temperature is wrong. A valve stays where you set it. Shut and Prep mean zero flow. A governor follows the minimum, including zero. The Recall governor patent also sends one extra to replace a missed order.</p>
 <p>The boiler sends out 100° plus 5° per unit of output, adjusted for weather. Tap any forecast cell to work on that station and turn. Fire changes move the output up to ${g.patents.includes('stoker')?6:3} after delivery. Each pipe loses 2° and exposed bridges lose more in bad weather. Coal is charged in whole pounds, rounding up.</p>
 <p>The emergency cylinder at A5 adds 3 steam at the current temperature. Opening it costs an action and strains B5. It refills from the next turn’s output before the public lines draw. You cannot open it while it refills or on turn 48.</p>
 <p>Trains alternate between 90–130° and 140–215°. Switch the reheater on the railway branch as needed. If the cool train is too hot with the heater off, turn the fire down earlier or add a radiator one tile further back.</p></details>
 <details><summary>Routing, detours and growth</summary>
 <p>Matching ends connect. Select a station to trace its route in gold. Steam uses the shortest route, searching north, east, south, west. Stations take steam from inside the map. The boiler sends steam to B5.</p>
 <p>New jobs come with two setup turns. After setup each new line costs £2 per turn in wages, even on shut days. Select their fork to compare the direct and heated or cooled loops. Use the junction at ${coord(g.bypass)} to divert the southern branches down the steel bypass. Empty land is free. A new river crossing costs £${bridgePrice}. Buildings and trees block construction.</p>
 <p>Crews leave a short marked detour before each closure. Turn the two loose pipes to join it. An engineer on watch can hold a temporary connection for one turn instead.</p></details>
 <details><summary>Workshop designs and free parts</summary><p>Free parts go into stock. Fit them on the main or on a station for one action each. You can buy more as needed. Patents appear from the summer onwards. Each changes a rule immediately and lasts the rest of the year. See your designs under Town Hall, Works.</p>${designsHeld(g)}</details>
 <details><summary>Pressure and burst pipes</summary>
 <p>Spare steam goes to the tank. Excess beyond capacity adds pressure to every connected pipe. Vent from the boiler to dump up to 8 after service.</p>
 <p>Copper can bear ${g.patents.includes('corset')?10:8} flow and 185°. Steel holds 16 and 220°. A second sleeve raises flow to 22. Scale reduces the flow limit by ${g.patents.includes('mesh')?2:6}. Ice takes 6 more. The clock marks the next scale deposit.</p>
 <p>A strained pipe gains one dot per turn. A calm turn removes ${g.patents.includes('spring')?'all strain':'one dot'}. Watch costs £${watchPrice} and one action to prevent added strain this turn. On the third dot one pipe bursts, emptying the tank and costing £10 and one trust. Select it to repair.</p>
 ${Object.entries(parts).map(([key,[name,line,cost]])=>`<p><b>${icon(key)} ${name} · £${cost}</b> ${line}</p>`).join('')}</details>
 <details><summary>Trust, claims and recovery</summary>
 <p>A public outage costs two trust. Three successive outages on the same public line close the works. A commercial miss loses a fee and one trust. The third successive miss and beyond cost two trust each. A delivery ends the streak. A shut turn leaves it in place.</p>
 <p>Each missed commercial order opens a claim. Pay £${claimPrice} per claim or send the top of the range on a later delivery using a manual valve. Each replacement clears one claim and restores one trust. One replacement per contract can count towards the five-in-six minimum. Cash never counts as service. The record still shows when the original order was missed.</p></details>
 <details><summary>Town hall and the final trial</summary>
 <p>From shift 2 the town hall offers a voluntary relief call and a paid exhibition. Choose at most one by the third turn of each shift. Both need two extra deliveries. Each one draws through its host line after normal service. Completing a relief call restores one trust.</p>
 <p>After winter, test the main with three free maintenance actions. The new crew takes care of the valves. Set the fire, repair damage, inspect the lines and pay debts. File when you are ready. Passing the commission earns a win.</p></details>`
}

export function quotationPage(g,index){
 const item=g.draw[index],c=clients[item],q=quotation(g,item)
 const row=(label,fn)=>`<tr><th>${label}</th>${q.next.map(t=>`<td>${fn(t)}</td>`).join('')}</tr>`
 return `<small>Contract through turn 48 · ${coord(q.job.pos)}</small>
 <h2>${c.name} · £${c.pay} per order</h2>
 ${quote(item,c.note)}
 <p><b>${q.count} deliveries · £${q.value} possible fees</b><br>Line crew £${lineCost} each turn after setup, including off days. Total wages £${q.upkeep}.<br>
 Supply ${c.min}–${c.max}° from turn ${q.job.starts+1}. Each order allows one extra steam. Off days require a shut valve.</p>
 <div class="terms table"><table>
 ${row('Turn',d=>'<b>'+d.turn+'</b>')}
 ${row('Already due',d=>d.base)}
 ${row(c.name,d=>'<span class="good">'+(d.offer?'+'+d.offer:'–')+'</span>')}
 ${row('Combined',d=>'<b>'+d.total+'</b>')}
 </table></div>
 <p>Current output ${g.output} · Reserve ${g.stock}<br>
 The combined minimum peaks at <b>${q.peak.total} on turn ${q.peak.turn}</b>. ${q.overlap.length?q.overlap.length+(q.overlap.length===1?' delivery overlaps with a train.':' deliveries overlap with trains.'):'No orders overlap with trains.'} These totals exclude voluntary calls.</p>
 <p>${parts[serviceLoop(item)][0]} loop at ${coord(q.gate)}. Two setup turns to connect the route and prepare the valve. ${g.jobs.length===4?'Hiring a second fitter gives a third action every turn.':''}</p>
 <p>Cover at least ${Math.ceil(q.count*5/6)} of ${q.count} orders and settle every claim. One replacement can count. This contract cannot be cancelled.</p>
 <div class="flex">${btn('close','Other offers')}${btn('take:'+index,'Sign contract','gold')}</div>`
}

function sealIcon(key){
 return `<span class="seal" aria-label="${covenants[key].name}">${icon(covenants[key].mark)}</span>`
}
export function councilPage(g){
 const job=g.draw.find(i=>typeof i==='number')
 return `<article class="book grant">
  ${scene(1,'The summer council · £'+g.cash+' in hand','An offer of £'+grantAmount,'One advance, in return for your word.')}
  <div class="inside">
   ${quote(11,'Take one grant if you can keep its terms. Your work since spring counts. The original commission stands if you decline.','Alderman Cole · Borough council')}
   <p>Keep your pledge and win to receive its civic seal. If you fall short, repay £${grantAmount} at handover to remain eligible for a standard win. A broken pledge rules out a flourishing city.</p>
   <div class="rewards">${Object.entries(covenants).map(([key,c])=>btn('pledge:'+key,`<div class="row">${sealIcon(key)}<small>£${grantAmount} now</small></div>
   <h3>${c.name}</h3><p>${c.rule}</p>
   <small class="good">${progressOn(g,key).note}</small>
   <span class="cta">Read this pledge ›</span>`,'reward')).join('')}</div>
   <p>${job!=null?'Next offer · '+clients[job].name+'. ':''}Five contract offers arrive before winter, including any you have already seen.</p>
   <div class="flex">${btn('desk:charter','Charter')}${btn('promise:none','Decline · keep all endings open','gold')}</div>
  </div>
 </article>`
}
export function pledgePage(g,key){
 const c=progressOn(g,key)
 return `<div class="row"><h2>${c.name}</h2>${sealIcon(key)}</div>
 ${quote(key==='hearth'?9:key==='guild'?10:1,c.letter,key==='guild'?'Nell Briggs · Chief fitter':undefined)}
 <p><b>${c.rule}</b></p><small>${c.note}</small>
 <p>${key==='guild'?'Only contracts signed at spring, summer and autumn drafts count. For each qualifying district, keep five in six orders and settle its claims. The last eligible offer arrives before turn 31.':key==='hearth'?'A relief call means both extra deliveries in a shift. There are six chances left, including two in winter.':'Reserve prizes require a shift without missed orders or bursts, ending in the target range. The Wheel needs two extra deliveries in the same shift.'}</p>
 <p>You receive £${grantAmount} immediately. You cannot change the pledge. If it goes unfulfilled, you must refund £${grantAmount} for a standard win. Only a kept pledge allows a flourishing city after accepting a grant.</p>
 <div class="flex">${btn('close','Other offers')}${btn('promise:'+key,'Give my word','gold')}</div>`
}
export function pledgeStatus(g){
 const c=progressOn(g)
 return c?`<div class="bond">${sealIcon(g.pledge)}<div><small>${c.name} · ${g.refunded?'Repaid':c.done?'On track':'Pledged'}</small><p>${c.rule}</p><strong>${c.note}</strong></div></div>`:''
}
function cabinet(prefs){
 if(!prefs.seals?.length)return ''
 return `<div class="cabinet"><small>Civic seals</small>${prefs.seals.map(key=>`<span>${sealIcon(key)}${covenants[key].name}</span>`).join('')}</div>`
}

function incidentBook(g){
 if(!g.journal.length)return ''
 return `<details class="incidents"><summary>Interruptions and remedies</summary>
 ${g.journal.map(e=>{
  const text=e.kind==='miss'?e.cause:e.kind==='back'?'Heat restored':e.kind==='extra'?'Delivery replaced':'£'+e.count*claimPrice+' compensation'
  return `<p class="${e.kind==='miss'?'bad':'good'}">${e.t===48?'Spring':'Turn '+(e.t+1)} · ${clients[e.id].name} · ${text}</p>`
 }).join('')}</details>`
}

export function restSelector(prefs){
 return `<label class="restSetting" for="restSetting">${icon('clock')} Pause
 <select id="restSetting">${[['off','When I choose'],['shift','After each shift'],['season','After each season']].map(([value,label])=>`<option value="${value}"${(prefs.pause||'off')===value?' selected':''}>${label}</option>`).join('')}</select></label>`
}
function reflection(g){
 const completed=g.history.at(-1)
 const last=g.journal.at(-1)
 if(last&&last.t>=g.t-6){
  const c=clients[last.id].name
  if(last.kind==='miss')return 'Which earlier decision could have kept '+c+' supplied?'
  if(last.kind==='extra'||last.kind==='paid')return 'What would help you keep the next promise to '+c+' on time?'
  if(last.kind==='back')return 'The heat is back at '+c+'. How could you protect that line next time?'
 }
 if(completed?.held===2){
  if(completed.choice==='show')return 'The Great Wheel earned its fee. Where could the city put that money to good use?'
  return 'There was enough steam to answer the call. Which earlier choice made that possible?'
 }
 if(g.t>=36)return 'How much steam can you spare and still leave enough for the next crew?'
 if(g.jobs.length>4)return 'When do your new lines draw at the same time as a train?'
 return 'What will you need to do one turn before the next train?'
}
export function restPage(g,prefs,stored){
 const upcoming=g.phase==='council'?'The summer council':g.phase==='draft'?'A new offer':g.phase==='handover'?'The spring trial':'Turn '+(g.t+1)
 const last=Math.max(0,g.t-1)
 return `<article class="book rest">
 ${scene(season(last),g.name+' · '+g.t+' turns complete','Keys on the hook',stored?'Saved on this device. Nothing moves until you return.':'Storage unavailable. Keep this tab open to preserve your place.')}
 <div class="inside">
 <div class="row"><h2>Next watch</h2><small>${upcoming}</small></div>
 ${quote(10,reflection(g),'Nell Briggs · Chief fitter')}
 <label for="memo">Leave yourself a note <small>Optional · ${stored?'Stored in this browser':'This tab only'}</small></label>
 <textarea id="memo" rows="3" maxlength="240" placeholder="First job when I return…" autocomplete="off"></textarea>
 <div class="row">${restSelector(prefs)}${btn('resume','Return to the works','gold big')}</div>
 </div></article>`
}
