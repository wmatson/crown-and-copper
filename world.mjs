// Crown & Copper · Public data, deterministic calendar and city survey.
// All dates and board addresses are zero-based internally. A5 is the boiler.
export const source = 40
export const span = 6
export const lengthOfRun = 48

export function coord(i) { return String.fromCharCode(65 + i % 10) + (1 + Math.floor(i / 10)) }
export function season(t) { return Math.min(3, Math.floor(t / 12)) }
export function shift(t) { return Math.min(7, Math.floor(t / span)) }

export const seasons = ['Spring', 'Summer', 'Autumn', 'Winter']
export const calendar = [
  {title:'First fire', loss:0, chill:0, coal:3, row:1, ward:2,
   note:'Open a line to the railway. The first train needs cool steam on turn 4.'},
  {title:'High water', loss:0, chill:2, coal:3, row:1, ward:2,
   note:'The river has risen. Exposed bridges lose 2° and the infirmary has opened a flood ward.'},
  {title:'Exhibition week', loss:-5, chill:0, coal:4, row:1, ward:2,
   note:'Coal is cheap. The Exhibition pays well for two turns of extra power at the mill.'},
  {title:'The long light', loss:-8, chill:0, coal:4, row:1, ward:2,
   note:'The air is 8° warmer. Mind the cool trains. Brick Row will want twice as much steam next shift.'},
  {title:'First frost', loss:5, chill:3, coal:3, row:2, ward:2,
   note:'Brick Row needs 2. Bridges shed 3°. The last cheap coal barges leave this week.'},
  {title:'Closing the canal', loss:8, chill:5, coal:3, row:2, ward:2,
   note:'Lay in steam. Winter raises the price of fuel and puts the main under ice. Both public lines need 3 next shift.'},
  {title:'The river freezes', loss:12, chill:6, coal:2, row:3, ward:3,
   note:'Both public lines need 3. Ice constricts B5 on turns 39–41. Prepare a sleeve or stand watch.'},
  {title:'Whiteout', loss:16, chill:8, coal:2, row:4, ward:3,
   note:'Brick Row needs 4. Ice grips B5 on turns 44–47. Keep enough in reserve for the spring crew.'}
]

export function conditions(t) {
  const i = shift(t), day = t % span
  const ice = (i === 6 && day >= 2 && day <= 4) || (i === 7 && day >= 1 && day <= 4)
  return {...calendar[i], ice, season: seasons[season(t)]}
}

export const parts = {
  steel: ['Steel sleeve','Raise a pipe from 8 to 16, or reinforce steel to 22.', 18],
  heater: ['Reheater','Add 40° to the steam passing through this fitting.', 22],
  cooler: ['Radiator','Remove 35° from the passing steam.', 20],
  tank: ['Accumulator','Store 6 more steam while connected.', 28],
  governor: ['Governor','Follow the minimum flow at one station, including shut periods.', 40],
  relief: ['Safety valve','Vent up to 5 excess steam automatically after each delivery.', 24]
}
export const projects = {
  hall: {name:'Night school', price:86, text:'Train a relief crew. Gain a spare action on the first two turns of each shift.', homes:120, mark:'book',
    after:'Apprentices take the early watch. The first class has drawn a new map of the mains.'},
  spans: {name:'Covered bridges', price:94, text:'Insulate every river crossing, including future branches. End bridge heat loss.', homes:95, mark:'bridge',
    after:'The towpath stays open in a hard frost. Children cross the river on foot again.'},
  cistern: {name:'Public washhouse', price:112, text:'Build a shared hot-water tank. Gain 5 reserve capacity and 3 steam immediately.', homes:160, mark:'water',
    after:'There is hot water on both banks. The morning queue no longer winds around the block.'},
  foundry: {name:'Repair yard', price:124, text:'Forge two sleeves. The yard also clears all existing scale and repairs ruptures.', homes:140, mark:'gear',
    after:'The night gang can cast a replacement flange without waiting for the morning train.'}
}

// Only the two civic lines have a seasonal call. Commercial requests stay
// anchored to the city clock even if the player signs halfway through a cycle.
export const publicIds = [0,9]
export const clients = [
  {name:'Infirmary', cycle:[2], min:92, max:165, pay:1, kind:'Essential', person:'Matron Hale',
    note:'The steriliser and the recovery ward share a single pipe.', after:'The theatre stayed open for the whole of the winter.', lapse:'The staff carried buckets of hot water up the back stairs.'},
  {name:'Cotton mill', cycle:[3,3,5,5,3,3], min:85, max:200, pay:5, kind:'Contract', person:'Ada Lowe',
    note:'Two crews overlap on the middle turns of each shift.', after:'A second loom floor is taking apprentices.', lapse:'The looms stood idle while the forewoman found make-up work.'},
  {name:'Railway', cycle:[0,0,0,6], min:90, max:215, pay:12, kind:'Contract', person:'J. Patel',
    note:'Passenger and freight trains alternate every fourth turn.', after:'The morning mail came over the viaduct through the snow.', lapse:'The station clock kept ticking over an empty platform.'},
  {name:'Glassworks', cycle:[0,4,4,0], min:145, max:230, pay:14, kind:'Contract', person:'Iris Finch',
    note:'A hot line keeps our glass kiln from cooling between casts.', after:'The new conservatory catches the morning light.', lapse:'The glaziers salvaged what they could from a cold kiln.'},
  {name:'Bathhouse', cycle:[2,2,3,2], min:55, max:115, pay:8, kind:'Contract', person:'Lou Briggs',
    note:'Boiling water would shut our baths just as surely as cold.', after:'The evening swim is a neighbourhood institution.', lapse:'The doors closed and the towels went back into store.'},
  {name:'Shipyard', cycle:[0,0,5], min:80, max:200, pay:15, kind:'Contract', person:'Tobias Bell',
    note:'Once every three turns the riveters need a full head of steam.', after:'A new canal tug slipped into the river this spring.', lapse:'A half-riveted hull waited on the slipway.'},
  {name:'Printworks', cycle:[2,3,2,3], min:75, max:165, pay:8, kind:'Contract', person:'Mina Field',
    note:'Our presses serve the morning and evening papers.', after:'Every doorstep has its own morning paper.', lapse:'An edition went to press too late for the post.'},
  {name:'Foundry', cycle:[4,0,0,4], min:155, max:230, pay:16, kind:'Contract', person:'Len Foster',
    note:'We cast bells and pump housings in pairs of hot pours.', after:'A new bell rang above the engine house at the thaw.', lapse:'The moulds cooled before the cast was complete.'},
  {name:'Laundry', cycle:[2,2,0], min:70, max:125, pay:11, kind:'Contract', person:'Bess Wells',
    note:'The press rests every third turn. Keep our line cool.', after:'Clean linen hangs along the sunny bank.', lapse:'The wash went home damp.'},
  {name:'Brick Row', cycle:[1], min:88, max:172, pay:1, kind:'Essential', person:'Sam Reed',
    note:'The tenements rely on a common boiler for heating and hot water.', after:'The whole terrace wintered at home.', lapse:'Families shared fires in the rooms that still had heat.'}
]
export const essential = id => publicIds.includes(id)
export const serviceLoop = id => [3,7].includes(id) ? 'heater' : 'cooler'
export function demand(job,t) {
  const {cycle,pay,kind}=clients[job.id]
  let {min,max}=clients[job.id]
  const weather=calendar[shift(t)]
  if(job.id===2){
    if(t%8>=4)min=140
    else max=130
  }
  const setup=t<job.starts
  const baseline=job.id===0?weather.ward:job.id===9?weather.row:cycle[t%cycle.length]
  const peak=job.peak
  const low=setup?0:baseline+(peak&&t>=peak.first&&t<=peak.last?peak.extra:0)
  return {low,high:low?low+1:0,min,max,pay,setup,kind}
}

// Optional telegrams are invitations, not signed contracts. They draw only
// after the ordinary clients and use the same physical pipe and temperature.
export const telegrams = [
  null,
  {id:0,title:'The flood ward',extra:3,line:'The river has taken the low streets. We can dry blankets in the disused ward if the heaters run for two turns.',done:'Forty families slept under dry blankets.'},
  {id:9,title:'The night kitchen',extra:3,line:'The exhibition crews finish after the tram stops. Could we keep the soup kettles on for the walk home?',done:'A hundred bowls went out through the hatch after midnight.'},
  {id:0,title:'Summer fever',extra:4,line:'There is a queue at the steriliser. Let us borrow steam for a second one until the fever breaks.',done:'Both sterilisers ran through the rush.'},
  {id:9,title:'West bank school',extra:3,line:'The classroom stove has split. The little ones could use the heated assembly hall while we replace it.',done:'The school stayed open through the first frost.'},
  {id:1,title:'The blanket run',extra:4,line:'The hill villages are cut off. We could weave another hundred blankets before the last wagon leaves.',done:'The last wagon left the yard loaded to the boards.'},
  {id:9,title:'Refuge at Brick Row',extra:4,line:'The snow has stopped the trains. We can take the stranded passengers in if the attic rooms are warm.',done:'The station emptied. Every traveller found a warm bed.'},
  {id:0,title:'Night surgery',extra:5,line:'The cottage hospital is iced in. We can open a second theatre for its patients if you keep the steam up.',done:'The theatre lamps burned until the last patient was safe.'}
]
export function invitation(s,choice='aid'){
  if(!telegrams[s]||!choice)return null
  const first=s*span+2
  if(choice==='aid')return {...telegrams[s],first,last:first+1,fee:0,choice}
  const fee=s===2||s===3?55:34
  return {id:1,title:'The Great Wheel',line:'The Exhibition will pay for two turns of power. Run the flywheel at the mill and light the fairground.',extra:5,first,last:first+1,fee,choice:'show',done:'The fairground lit up all the way to the river.'}
}

export function roll(g,n){
  g.seed=(Math.imul(g.seed,1664525)+1013904223)>>>0
  return Math.floor(g.seed/4294967296*n)
}
export function goals(seed){
  const bag=[6,0,8,2,6,4],schedule=[2],calendarSeed={seed:seed^0x5555}
  while(bag.length)schedule.push(bag.splice(roll(calendarSeed,bag.length),1)[0])
  return [...schedule,6]
}
export function target(g){return g.goals[shift(g.t)]}
export function site(p,steel=false){return {p,steel,stress:0}}
export function customer(id,pos,valve,inlet=8,starts=0){
  return {id,pos,valve,inlet,auto:false,starts,late:0,winterMisses:0,due:0,served:0,owed:0,paid:0,madeUp:0}
}

const edges=[-10,1,10,-1]
// Lay reciprocal ports along a surveyed path. Source and station endpoints
// are permanent fixtures, so callers pass their adjacent inlet direction.
function line(g,from,to,steel=false){
  const delta=to>from?1:-1
  const step=from%10===to%10?delta*10:delta
  const d=edges.indexOf(step),forward=1<<d,back=1<<((d+2)%4)
  for(let i=from;i!==to;i+=step){
    const a=g.pipes[i]??=site(0,steel)
    const b=g.pipes[i+step]??=site(0,steel)
    a.p|=forward
    b.p|=back
  }
}
// The watercourse changes columns. A towpath is blocked unless bridged.
// Buildings and the river occupy only empty sites or pipe crossings.
function landscape(g,firstRow,random){
  let x=firstRow?g.river.at(-1):5+roll(random,4)
  for(let row=firstRow;row<g.rows;row++){
    if(row!==firstRow)x=Math.max(5,Math.min(8,x+roll(random,3)-1))
    g.river.push(x)
    const crossing=row*10+x
    g.terrain[crossing]='river'
    if(g.pipes[crossing])g.pipes[crossing].bridge=true
    const spare=[]
    for(let col=0;col<10;col++){
      const i=row*10+col
      if(!(col===4&&row===g.rows-1)&&col!==x&&!g.pipes[i]&&i!==source&&!g.jobs.some(j=>j.pos===i))spare.push(i)
    }
    for(let k=0;k<2&&spare.length;k++){
      const i=spare.splice(roll(random,spare.length),1)[0]
      if(roll(random,4)!==0)g.terrain[i]=roll(random,3)?'house':'grove'
    }
  }
}
export function survey(g){
  const rng={seed:g.startSeed^0xa3bf1993}
  const ward=roll(rng,3),homes=roll(rng,3)+1
  const mill=3+roll(rng,3),train=8+roll(rng,2)
  const bypass=6+roll(rng,2)
  const west=homes*10, north=ward*10, south=train*10
  const trunk=4
  g.name=['Ashwick','Cinderwick','Bellweather','Larkhaven','Greyford','Hallowbank','Brassmere','Wrenport'][roll(rng,8)]
  g.jobs=[customer(0,north+9,2),customer(9,west,1,2),customer(1,mill*10+9,3),customer(2,south+9,0)]
  line(g,41,44,true)
  g.pipes[41].p|=8
  line(g,41,west+1)
  g.pipes[west+1].p|=8
  line(g,north+trunk,south+trunk)
  line(g,north+trunk,north+8)
  g.pipes[north+8].p|=2
  line(g,44,47)
  if(mill!==4)line(g,47,mill*10+7)
  line(g,mill*10+7,mill*10+8)
  g.pipes[mill*10+8].p|=2
  line(g,south+trunk,south+8)
  g.pipes[south+8].p|=2
  g.gate=south+5+roll(rng,4)
  g.pipes[g.gate].p=5
  line(g,41,bypass*10+1,true)
  line(g,bypass*10+1,bypass*10+trunk,true)
  g.bypass=bypass*10+trunk
  g.pipes[g.bypass].steel=true
  g.rows=train+2
  g.extend=south+trunk
  landscape(g,0,rng)
  g.closures=[
    closurePlan(g,rng,0,3,20,21,'Canal dredging'),
    closurePlan(g,rng,3,5,33,35,'Viaduct repairs')
  ]
  winterSchedule(g,rng)
  for(const event of g.closures)for(const [i] of event.route){
    if(g.terrain[i]!=='river')delete g.terrain[i]
  }
}
export function annex(g,id){
  const rng={seed:(g.startSeed^0x733ab0f)+id*31+g.rows*127}
  const direction=roll(rng,2)?1:-1
  const rise=3+roll(rng,2)
  const prior=g.rows
  const tail=g.extend+10*rise
  line(g,g.extend,tail)
  g.extend=tail
  g.rows+=rise
  const pos=tail+(direction===1?5:-4)
  const job=customer(id,pos,0,direction===1?8:2,g.t+2)
  g.jobs.push(job)
  line(g,tail,pos-direction)
  g.pipes[pos-direction].p|=direction===1?2:8
  const tee=tail+direction,gate=tail+direction*2
  g.pipes[tee].p|=1
  g.pipes[tee-10]=site(direction===1?6:12)
  g.pipes[tee-10].part=serviceLoop(id)
  g.pipes[gate-10]=site(direction===1?12:6)
  g.pipes[gate].p=5
  g.pipes[gate].diverter=pos
  g.pipes[gate].loopMask=direction===1?3:9
  job.gate=gate
  landscape(g,prior,rng)
  return gate
}

// Each temporary closure has its own small physical diversion. Reserve the
// three sites when surveying. Engineers remain free to build their own route.
function closurePlan(g,rng,station,shiftIndex,first,last,title){
  const row=g.jobs[station].pos-9
  const offset=station===0&&row===0?10:-10
  const joint=row+6+roll(rng,2)
  const a=joint-1,b=joint+1
  const feed=offset>0?4:1,back=offset>0?1:4
  const middle=joint+offset
  const route=[[a,10|feed],[middle-1,2|back],[middle,10],[middle+1,8|back],[b,10|feed]]
  const twists=roll(rng,2)?[1,2]:[2,3]
  return {joint,station,shiftIndex,first,last,title,route,twists}
}
export function closure(g){
  return g.closures.find(e=>e.shiftIndex===shift(g.t)&&g.t<=e.last)
}
export function isolated(g,i){
  const event=closure(g)
  return event?.joint===i&&g.t>=event.first&&!g.pipes[i]?.watch
}
export function prepareDiversion(g){
  const event=closure(g)
  if(!event||g.t%span)return
  event.route.forEach(([i,mask],k)=>{
    if(k===0||k===4){
      g.pipes[i].p|=mask&5
    }else if(!g.pipes[i]){
      // The crew laid the staging. Two unions face the wrong way.
      const p=event.twists.includes(k)?(mask>>1)|((mask&1)<<3):mask
      g.pipes[i]=site(p)
      if(g.terrain[i]==='river')g.pipes[i].bridge=true
    }
  })
}

// A quotation is available before signing. It includes the whole remaining
// term and the existing timetable. The draw and the district stay untouched.
export function quotation(g,item){
  if(g.phase!=='draft'||typeof item!=='number'||!g.draw.includes(item))return null
  const copy=structuredClone(g)
  const gate=annex(copy,item)
  const job=copy.jobs.at(-1)
  const due=[]
  for(let t=g.t;t<lengthOfRun;t++){
    const base=g.jobs.reduce((n,j)=>n+demand(j,t).low,0)
    const offer=demand(job,t).low
    due.push({turn:t+1,base,offer,total:base+offer})
  }
  const count=due.filter(q=>q.offer).length
  const peak=due.reduce((best,q)=>best.total>q.total?best:q)
  const overlap=due.filter(q=>q.offer&&q.turn%4===0)
  const next=due.slice(0,span)
  return {gate,job,next,count,peak,overlap,due,value:count*clients[item].pay,upkeep:(lengthOfRun-job.starts)*lineCost,rows:copy.rows-g.rows}
}

// The council can underwrite work that would otherwise have to wait.
// An engineer may keep the original commission without an extra pledge.
export const grantAmount=60
export const covenants={
  hearth:{name:'Common hearths',mark:'home',rule:'Complete four relief calls over the year, including one in winter.',
    letter:'The kitchens can stay open after midnight if you can promise us the steam.',
    after:'The night kitchen has a permanent place in the winter budget.'},
  guild:{name:'The guild charter',mark:'gear',rule:'Sign two additional contracts before winter. Keep both through the thaw.',
    letter:'The outer districts want a trade of their own. Two new lines would bring steady work.',
    after:'The first guild meeting drew delegates from both sides of the river.'},
  lights:{name:'A festival of lights',mark:'heater',rule:'Run the Great Wheel twice and earn four clean reserve prizes this year.',
    letter:'We want an exhibition the city can enjoy without borrowing against the winter.',
    after:'The Exhibition Committee opened the last evening to the whole city free of charge.'}
}
export function progressOn(g,key=g.pledge){
 if(!key)return null
 const calls=type=>g.history.filter(h=>h.choice===type&&h.held===2).length
 const winter=g.history.slice(6).some(h=>h.choice==='aid'&&h.held===2)
 const jobs=g.jobs.slice(4).filter(j=>j.starts<=36)
 const kept=jobs.filter(j=>contractKept(j)&&!j.owed)
 const a=calls('aid'),shows=calls('show')
 const [done,note]=key==='hearth'?[a>=4&&winter,a+'/4 calls · '+(winter?'winter served':'winter due')]:
   key==='guild'?[kept.length>=2,jobs.length+'/2 signed · '+kept.length+' current']:
   [shows>=2&&g.awards>=4,shows+'/2 fairs · '+g.awards+'/4 prizes']
 return {...covenants[key],done:done&&!(g.refunded&&g.pledge===key),note}
}

// Exclusive workshop designs enter the draw after the first two shifts.
// These permanently change the rules of the plant and cannot be bought.
export const patents={
  stoker:{name:'Duplex stoker',icon:'heater',text:'Boiler output moves by up to 6 each turn instead of 3.'},
  mesh:{name:'Trap strainers',icon:'water',text:'Scale takes only 2 off a pipe’s limit instead of 6.'},
  corset:{name:'Woven jackets',icon:'steel',text:'All copper carries 10 instead of 8. Steel limits stay the same.'},
  porter:{name:'Platform crew',icon:'clock',text:'Gain one more action on every train turn, starting this shift.'},
  equaliser:{name:'Surge chamber',icon:'tank',text:'Excess steam adds half the usual pressure, rounded up.'},
  spring:{name:'Spring collars',icon:'gear',text:'A calm turn clears both dots of strain on a pipe.'},
  condenser:{name:'Economiser',icon:'relief',text:'Save £1 on fuel each turn with output at 10 or below.'},
  redress:{name:'Recall governor',icon:'governor',text:'Governors send one extra steam on deliveries with a claim to replace it. Watch your remaining supply.'}
}
export const lineCost=2
export function patentOrder(seed){
  const rng={seed:seed^0xd318f839}
  const rest=Object.keys(patents),order=[]
  while(rest.length)order.push(rest.splice(roll(rng,rest.length),1)[0])
  return order
}

// Local dispatches belong to ordinary residents and follow actual service.
export const streetNews=[
 'The new operating lamp held steady. Our surgeon finished well before dark.',
 'The second loom floor is running. The hands are home in time for supper.',
 'The mailbags made the river packet with twelve minutes to spare.',
 'A first sheet of clear glass went into the schoolroom windows this morning.',
 'Three generations came to the baths together after the factories closed.',
 'Our first steam rivet is in. The next tug will be built here in town.',
 'We sent a first edition across the river, still warm from the rollers.',
 'We cast our first bell. They say you can hear it across the canal.',
 'Clean sheets went up to the infirmary before the day shift arrived.',
 'Hot taps in every stairwell. Even the top floor gets a good head of steam.'
]
export const redressNotes={
 1:'The extra steam bought us a second run on the looms. The cloth went out on the late wagon.',
 2:'We put the extra steam to work on a relief train. The stranded mail is on its way.',
 3:'The extra heat let us finish the interrupted cast.',
 4:'We opened late for the families who missed their hour.',
 5:'The riveters caught up before the tide turned.',
 6:'That extra head of steam got the delayed edition out.',
 7:'We got the moulds hot again and saved the order.',
 8:'We pressed the delayed linen with the next batch.'
}

// Recurring winter needs vary with the survey. Both are known from the
// beginning, so a winter peak can be considered before signing in spring.
function winterSchedule(g,random){
 const first=roll(random,2)
 for(let k=0;k<2;k++){
  const job=g.jobs[(first+k)%2],early=roll(random,2)===0
  const start=36+6*k+(early?1:3)
  const long=roll(random,2)===1
  const title=job.id===0?(long?'The winter ward':'A fever outbreak'):(long?'A frozen water main':'The east wind')
  const cause=job.id===0?(long?'The convalescent ward reopens.':'Two extra sterilisers are needed.'):(long?'Standpipes need steam to keep the taps running.':'Ice gets in through the window casements.')
  job.peak={title,cause,first:start,last:start+(long?2:1),extra:long?1:2}
 }
}
export function winterPeak(g,s=shift(g.t)){
 const j=g.jobs.find(j=>j.peak&&shift(j.peak.first)===s)
 if(!j)return null
 const p=j.peak
 const low=j.id===0?calendar[s].ward:calendar[s].row
 const line=clients[j.id].name+' needs '+(low+p.extra)+' on turns '+(p.first+1)+'–'+(p.last+1)+'.'
 return {...p,line,job:j,low:low+p.extra}
}

// The council accepts one service replacement toward each contract's floor.
// The original delay remains in the customer's record and the city-wide
// on-time fraction. A cash payment never counts as a delivery.
export function contractKept(j){
  return (j.served+Math.min(j.madeUp,1))*6>=j.due*5
}
export function commitment(g,j){
  let remaining=0
  for(let t=g.t;t<lengthOfRun;t++)if(demand(j,t).low)remaining++
  const floor=Math.ceil((j.due+remaining)*5/6)
  const credit=Math.min(1,j.madeUp)
  const needed=Math.max(0,floor-j.served-credit)
  const canReplace=!credit&&j.owed>0&&remaining>0
  return {floor,remaining,needed,credit,canReplace,possible:needed<=remaining+Number(canReplace)}
}
