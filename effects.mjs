// Short, non-musical sounds made from noise and decaying mechanical impacts.
// No audio context or autoplay request until the player enables sound.
let context,noise
export function sound(cue){
 try{
  if(!context){
   context=new AudioContext()
   noise=context.createBuffer(1,Math.floor(context.sampleRate*.55),context.sampleRate)
   const samples=noise.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  }
  if(context.state==='suspended')context.resume().catch(()=>{})
  function air(when,duration,frequency,volume,resonance=1){
   const source=context.createBufferSource(),band=context.createBiquadFilter()
   const amp=context.createGain(),time=context.currentTime+when
   band.type='bandpass'
   band.frequency.setValueAtTime(frequency,time)
   band.frequency.exponentialRampToValueAtTime(frequency*.63,time+duration)
   band.Q.value=resonance
   source.buffer=noise
   amp.gain.setValueAtTime(.0001,time)
   amp.gain.exponentialRampToValueAtTime(volume,time+Math.min(.008,duration/8))
   amp.gain.exponentialRampToValueAtTime(.0001,time+duration)
   source.connect(band).connect(amp).connect(context.destination)
   source.start(time)
   source.stop(time+duration)
  }
  if(cue==='burst'){air(0,.44,300,.94);air(.04,.55,2500,.33)}
  else if(cue==='steam'){air(0,.34,3700,.14);air(.04,.25,590,.18,4)}
  else if(cue==='turn'){air(0,.16,750,.34,4);air(.06,.1,1470,.23,8)}
  else if(cue==='stamp'){air(0,.28,260,.82);air(.018,.19,1200,.25);air(.13,.13,420,.42,5)}
  else air(0,.09,2200,.2,3)
  return true
 }catch{return false}
}

// Motion is restricted to the fitted hardware and actual delivery events.
// Reduced-motion users still get the persistent markers and incident book.
const still=matchMedia('(prefers-reduced-motion: reduce)')
function mapTile(i){return document.querySelector('.tile[data-act="select:'+i+'"]')}
function plumeAt(el,bad=false){
 if(!el||still.matches)return
 const steam=document.createElement('span')
 steam.className='vapor'+(bad?' soot':'')
 steam.setAttribute('aria-hidden','true')
 steam.innerHTML='<i></i><i></i><i></i>'
 el.appendChild(steam)
 steam.addEventListener('animationend',()=>steam.remove(),{once:true})
}
function floatLabel(i,label,bad=false){
 const el=mapTile(i)
 if(!el||still.matches)return
 const bubble=document.createElement('span')
 bubble.setAttribute('aria-hidden','true')
 bubble.className='bubble'+(bad?' fault':'')+(i%10===9?' fromRight':i%10===0?' fromLeft':'')+(i<10?' descend':'')
 bubble.textContent=label
 el.classList.add('noted')
 el.appendChild(bubble)
 bubble.addEventListener('animationend',()=>{el.classList.remove('noted');bubble.remove()},{once:true})
}
export function toolMotion(type,i){
 if(still.matches)return
 const tile=mapTile(i)
 const metal=tile?.querySelector('svg')
 if(type==='rotate')metal?.classList.add('turned')
 else if(['lay','fit','switch','repair','auto','steel','valve','watch','remove','clean'].includes(type))metal?.classList.add('seated')
 if(['vent','repair','switch','clean','cylinder'].includes(type))plumeAt(tile)
 if(type==='fire'||type==='choosefire')document.querySelector('.meter .dial')?.classList.add('seated')
 if(type==='call'||type==='project')document.querySelector('.tip')?.classList.add('arrived')
 if(type==='file'||type==='take'||type==='promise')document.querySelector('.award,.office,.lastshift')?.classList.add('arrived')
}
export function deliveryMotion(g,frame){
 if(still.matches||!frame)return
 const railway=frame.deliveries[3]
 if(frame.burst.length){
  const i=frame.burst[0]
  plumeAt(mapTile(i),true)
  floatLabel(i,'Burst',true)
 }else if(railway.low&&railway.ok)floatLabel(g.jobs[3].pos,'+£'+railway.pay)
 if(frame.vented)plumeAt(mapTile(40))
 const outage=frame.deliveries.findIndex(d=>!d.ok)
 if(outage>=0)floatLabel(g.jobs[outage].pos,'−'+frame.deliveries[outage].penalty+' trust',true)
 const extra=frame.deliveries.findIndex(d=>d.makeup)
 if(extra>=0)floatLabel(g.jobs[extra].pos,'Replaced')
 if(frame.aided)floatLabel(g.jobs.find(j=>j.id===frame.call.id).pos,'+'+frame.extra+' steam')
 document.querySelector('.timeline .here')?.classList.add('posted')
}
