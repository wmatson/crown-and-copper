import {names,offers,fuels,works,rotate,flow,moves,start,tick} from './engine.mjs'
import {gem,logo,pipe} from './art.mjs'
const root=document.querySelector('main'),dialog=document.querySelector('dialog')
const fresh=()=>({shift:1,cash:0,id:0,phase:'bid',ws:[works(0,1893)]})
let view='boiler',canSave=true
function load(){
 try{return JSON.parse(localStorage.getItem('copper1'))||fresh()}
 catch{canSave=false;return fresh()}
}
let g=load(),pick=-1,busy=false,choices=[],status=''
const current=()=>g.ws[g.id]
const button=(a,t,c='')=>`<button class="${c}" data-act="${a}">${t}</button>`
function card(w){
 const [lo,hi]=offers[w.offer]||[]
 return button('tab'+w.id,`<div class="row"><strong>${names[w.id]}</strong>${w.id===g.id?'◆':w.auto?'Auto':'Idle'}</div>
 ${lo?`<div class="row"><span class="${w.delivered>hi?'hot':w.delivered>=lo?'mint':''}">${w.delivered} / ${lo}–${hi}</span><span>${w.heat}°</span></div>
 <div class="bar"><div style="width:${100*w.delivered/hi}%"></div></div>
 <div class="note">${w.note||'Ready'} · ${w.stock} stored</div>`:'<div class="note">Awaiting contract</div>'}`,'card '+(w.id===g.id?'current':''))
}
function left(w){
 return `<div class="stack left"><section class="panel"><small>District ledger</small>${g.ws.map(card).join('')}</section>
 <section class="panel">${g.phase==='bid'?`<small>New commission</small><h2>${names[g.ws.length-1]}</h2><p>Promise a steam range every shift. Miss either limit and pay £20.</p>
 ${offers.map(([l,h,r],i)=>button('bid'+i,`<strong>${l}–${h}</strong> <span>£${r}</span>`,'row offer')).join('')}<hr><p>Inspect the tiles and turn the pipes before you sign.</p>`:
 g.phase==='report'?`<small>Shift settled</small>${g.results.map((r,i)=>`<p class="row">${names[i]} <b class="${r<0?'hot':'mint'}">${r<0?'−':''}£${Math.abs(r)}</b></p>`).join('')}${button('next','Next shift →','full gold')}`:
 `<small>Mechanical governor</small><p>While you work elsewhere, the governor makes safe swaps and shuts the valve at quota.</p>
 ${button('auto',w.auto?'Governor • On':'Governor • Off','full '+(w.auto?'mint':''))}
 <hr><p>${w.rust>=0?`<b class="hot">Scale · ${w.timer} turns</b><br>Match the marked tile or take 35° heat.`:'<b class="mint">Scale cleared</b>'}</p>
 ${button('wait','Cool 20° • 1 turn','full gold')}`}</section></div>`
}
function cells(w,a=w.a,hit=[]){
 return a.map((x,i)=>`<button aria-label="${fuels[x]} row ${1+Math.floor(i/7)} column ${1+i%7}" class="cell ${pick===i?'pick':''} ${find(i)?'valid':''} ${hit.includes(i)?'hit':''} ${i===w.rust?'rust':''}" data-act="gem${i}">${gem(x)}${i===w.rust?`<em>${w.timer}</em>`:''}</button>`).join('')
}
function find(i){return choices.find(m=>m.i===pick&&m.j===i||m.j===pick&&m.i===i)}
function render(){
 const w=current(),{wet,on}=flow(w.p)
 choices=moves(w)
 if(canSave)try{localStorage.setItem('copper1',JSON.stringify(g))}catch{canSave=false}
 root.dataset.view=view
 root.dataset.phase=g.phase
 root.innerHTML=`<header><div class="row">${logo}<div><h1>Crown &amp; Copper</h1><small>Municipal Steamworks · 1893</small></div></div>
 <div class="stats"><div>Shift<strong>${g.shift}</strong></div><div>Turns<strong>${g.left??8} / 8</strong></div><div>Treasury<strong>£${g.cash}</strong></div>${button('help','Manual')}${button('reset','Reset')}</div></header>
 ${canSave?'':'<p class="hot">Storage unavailable. Progress lasts only until reload.</p>'}
 <div class="mobile">
 <div class="row meters"><strong>${names[w.id]}</strong><b>${w.offer===null?'Unsigned':w.delivered+' / '+offers[w.offer].slice(0,2).join('–')}</b><b>${w.stock} stored</b><b class="${w.heat>65?'hot':'mint'}">${w.heat}°</b></div>
 <nav class="tabs">${['boiler','pipes','ledger'].map(v=>button(v,v==='pipes'?'Pipes · '+(on?(w.rate||'Off'):'⚠'):v==='ledger'?'Ledger · '+g.ws.length:v,view===v?'chosen':v==='pipes'&&!on?'hot':'')).join('')}</nav></div>
 <div class="layout">${left(w)}
 <section class="panel boiler"><div class="row"><h2>${names[w.id]} Boiler</h2><small>Incoming ↓</small></div>
 <div class="queue">${w.q.map(gem).join('')}</div><div class="board">${cells(w)}</div>
 <p id="hint" class="mint">${status|| (g.phase==='report'?'Shift complete':pick<0?'Select a tile to preview a swap.':choices.some(m=>m.i===pick||m.j===pick)?'Choose a highlighted neighbour.':'No matches here. Try another tile.')}</p></section>
 <div class="stack plumbing"><section class="panel"><div class="row"><small>Steam manifold</small><b class="${on?'mint':'hot'}">${on?'Linked':'Offline'}</b></div>
 <div class="pipes">${w.p.map((p,i)=>`<button aria-label="Rotate pipe ${i+1}" class="pipe" data-act="pipe${i}">${pipe(p,wet.has(i))}</button>`).join('')}</div>
 <p>Turn pipes to link the arrows. Adjust flow per turn.</p><div class="tabs" style="margin-top:12px">${[0,4,6,8].map(r=>button('rate'+r,r||'Off',r===w.rate?'chosen':'')).join('')}</div>
 <hr><div class="row">Reserve <b>${w.stock} steam</b></div></section>
 <section class="panel"><div class="row"><small>Boiler heat</small><h2 class="${w.heat>65?'hot':''}">${w.heat}°</h2></div>
 <div class="bar"><div style="background:linear-gradient(90deg,#fdc366,#fc6642);width:${w.heat}%"></div></div><p>At 100° the boiler vents its entire reserve.</p>
 <hr><div class="row">${fuels.map((f,i)=>`<div title="${f}" style="width:18%;text-align:center">${gem(i)}<b>${[4,1,3,4,2][i]}</b><br><b class="${i===1?'mint':'hot'}">${['+8','−9','+4','+6','+1'][i]}°</b></div>`).join('')}</div><p class="note" style="text-align:center">Steam &amp; heat per tile</p></section></div></div>`
}
function summary(m){return `+${m.steam} steam · ${m.heat>=0?'+':''}${m.heat}°${m.chain>1?' · ×'+m.chain+' cascade':''}`}
root.onmouseover=e=>{
 const a=e.target.closest('button')?.dataset.act
 if(a?.startsWith('gem')&&pick>=0&&!busy){
  const m=find(+a.slice(3))
  if(m)document.querySelector('#hint').textContent=summary(m)
 }
}
function modal(body,reset=false){
 dialog.innerHTML=body+button('close',reset?'Cancel':'Back to works')+(reset?' '+button('confirm','Start over','gold'):'')
 dialog.showModal()
}
dialog.onclick=e=>{
 if(e.target.dataset.act==='confirm'){g=fresh();view='boiler';pick=-1;status='';render()}
 if(e.target.dataset.act)dialog.close()
}
root.onclick=async e=>{
 const a=e.target.closest('button')?.dataset.act
 if(!a||busy)return
 const k=parseInt(a.match(/\d+/)?.[0]),w=current()
 if(a==='help')return modal(`<small>Engineer’s handbook</small><h2>Eight turns to deliver</h2>
 <p>Select a range to sign. Each shift adds one district until all three run together. Agreements renew forever. Every district gets paid separately.</p>
 <p>Select two adjacent tiles to make a line of three or more. Each column refills from above. Each extra cascade adds 1 steam and 2° per tile per stage. A dead board reshuffles.</p>
 <p>Rotate pipes and set valves freely. Each swap or cooling turn advances every district. Connected pipes send up to the valve setting from storage after heat and scale resolve. Excess deliveries count against you!</p>
 <p>Cooling and idle boilers lose 20°. At 100° you lose stored steam and return to 50°. Match the numbered square before it bursts.</p>
 <p>Switch districts in the ledger. The governor needs linked pipes and an open valve. It stops producing once enough steam is stored. Reserves, heat and plumbing persist. From shift four, a surge twists two pipes at one district each shift. Governor valves resume their previous setting each shift. Manually closed valves reopen at 6.</p>`)
 if(a==='reset')return modal('<h2>Reset the works?</h2><p>All shifts and contracts will be erased.</p>',true)
 status=''
 if(['boiler','pipes','ledger'].includes(a)){view=a}
 if(a.startsWith('tab')){g.id=k;view='boiler'}
 if(a==='next'||a.startsWith('bid'))view='boiler'
 if(a==='next'){
  g.shift++
  for(const b of g.ws){b.rate=b.rate||b.resume||6;b.resume=0;b.delivered=0;b.note=''}
  if(g.ws.length<3){
   g.id=g.ws.length
   g.ws.push(works(g.id,1893+g.id))
   g.phase='bid';g.left=8
   }else {
   g.id=(g.shift-4)%3
   start(g,g.ws.at(-1).offer)
   status='Pressure surge! Reconnect the pipes.'
  }
 }
 if(a.startsWith('bid')){g.id=g.ws.length-1;start(g,k)}
 if(a.startsWith('pipe'))w.p[k]=rotate(w.p[k])
 if(a.startsWith('rate'))w.rate=k
 if(a==='auto')w.auto=!w.auto
 if(a.startsWith('gem')||a==='wait'){
  const m=find(k)
  if(a!=='wait'&&!m){
   pick=pick===k?-1:k
   const possible=choices.filter(x=>x.i===pick||x.j===pick)
   if(possible.length===1)status=summary(possible[0])+' · Select outlined tile'
   if(possible.length>1)status=possible.map(m=>{
    const delta=m.i+m.j-2*pick
    return ({'-7':'↑','7':'↓','-1':'←','1':'→'})[delta]+' '+summary(m)
   }).join('  /  ')
   return render()
  }
  if(g.phase!=='play'){status=g.phase==='bid'?'Sign a commission to play.':'Shift complete';pick=-1;return render()}
  busy=true;pick=-1
  if(m)for(const frame of m.frames){
   document.querySelector('.board').innerHTML=cells(w,frame.a,frame.hit)
   await new Promise(r=>setTimeout(r,220))
  }
  const events=tick(g,m)
  status=events.join(' · ')||(m?summary(m):'Cooling')+' · '+w.note.split(' · ')[1]
  if(g.phase==='report'){
   view='boiler'
   if(matchMedia('(max-width: 980px)').matches)window.scrollTo(0,0)
  }
  busy=false
 }
 pick=-1;render()
}
render()
