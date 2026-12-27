const teeth=Array.from({length:10},(_,i)=>`<path transform="rotate(${i*36} 32 32)" d="M27 13L28 5H36L37 13Z"/>`).join('')
export const logo=`<svg width="55" height="55" viewBox="0 0 64 64"><g fill="#d59655" stroke="#ffdc98">${teeth}<circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="18" fill="#14282b"/><path d="M19 25L26 31L32 21L38 31L45 25L41 39H23ZM23 42H41" stroke-width="2"/></g></svg>`
document.querySelector('#defs').innerHTML=`<linearGradient id="face" x2="0" y2="1"><stop stop-color="#534638"/><stop offset="1" stop-color="#19191b"/></linearGradient>
<radialGradient id="fire"><stop stop-color="#ffefa3"/><stop offset=".6" stop-color="#eb7937"/><stop offset="1" stop-color="#64241b"/></radialGradient>`
const marks={
 0:'M26 14H38V26H50V38H38V50H26V38H14V26H26Z',
 1:'M12 48V30L25 21V30L38 21V30H42V12H50L52 48Z',
 2:'M18 14Q32 9 46 14V40H18ZM23 19V30H41V19ZM21 43H43L51 52H43L40 48H24L21 52H13Z',
 3:'M15 14H49L35 32V45L44 50H20L29 45V32Z',
 4:'M10 30H54L46 46H18ZM21 14H25V26H21ZM31 10H35V26H31ZM41 14H45V26H41Z',
 5:'M12 34H52L41 48H23ZM30 10L14 30H30ZM34 14V30H48Z',
 6:'M17 12H47V52H17ZM22 18V32H42V18ZM22 37V40H42V37ZM22 44V47H38V44Z',
 7:'M29 9Q48 22 45 32L52 26Q55 52 32 54Q9 52 14 29L20 35Q31 22 29 9Z',
 8:'M32 10Q67 49 32 53Q-3 49 32 10Z'
}
// The same metal stops are used on the cast housings and the pipe unions.
function alloy(id,colors){
 return `<linearGradient id="${id}" x2="1" y2=".16">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="#${c}"/>`).join('')}</linearGradient>`
}
document.querySelector('#defs').innerHTML+=
 alloy('brass',['4f2c12','a86726','ffe49a','ffdd88','d89a40','976127','5d381e','e2a451','523215'])+
 alloy('iron',['21272a','737673','d2d3c7','a3a7a2','797e7e','454d50','202728','86908e','272c2d'])+
 `<radialGradient id="bezel" cx=".32" cy=".17" r=".87"><stop stop-color="#ffebad"/><stop offset=".4" stop-color="#d49546"/><stop offset=".81" stop-color="#734018"/><stop offset="1" stop-color="#e0a44f"/></radialGradient>
 <radialGradient id="enamel" cx=".4" cy=".2" r=".85"><stop stop-color="#346463"/><stop offset=".75" stop-color="#112b2a"/><stop offset="1" stop-color="#090f0d"/></radialGradient>
 <g id="bolt"><circle r="3.1" fill="#150d08"/><circle cy="-.6" r="2.5" fill="url(#bezel)"/><path d="M-1.6 1L1.6 -2" stroke="#422410"/></g>`
export function station(id){
 const boiler=id==null
 return `<svg viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="10" fill="url(#brass)" stroke="#170f08" stroke-width="2"/>
 <rect x="5" y="5" width="54" height="54" rx="8" fill="url(#face)"/>
 ${[9,55].flatMap(x=>[9,55].map(y=>`<use href="#bolt" x="${x}" y="${y}"/>`)).join('')}
 <circle cx="32" cy="32" r="25" fill="url(#bezel)" stroke="#150d08" stroke-width="2"/>
 <circle cx="32" cy="32" r="21" fill="${boiler?'#501e0e':'url(#enamel)'}" stroke="#311e10" stroke-width="2"/>
 <path transform="translate(5.76 5.76) scale(.82)" fill-rule="evenodd" d="${marks[id??7]}" fill="${boiler?'url(#fire)':'#ffdda1'}"/>
 <path d="M15 25Q29 5 47 23" stroke="white" opacity=".2" fill="none" stroke-width="2"/></svg>`
}
export function piping(p,wet,flow){
 if(p.broken)return '<span class="crack">✕</span>'
 const metal=p.steel?'iron':'brass'
 const arms=[1,2,4,8].flatMap((bit,i)=>p.p&bit?[i*90]:[])
 const junction=arms.length>2
 const path=arms.map(angle=>`<g transform="rotate(${angle} 32 32)">
 <rect x="18" y="0" width="28" height="33" fill="#100a06"/>
 <rect x="20" y="0" width="24" height="33" fill="url(#${metal})"/>
 <path d="M32 0V33" stroke="${wet?'#184945':'#483021'}" stroke-width="8"/>
 <rect x="14" y="2" width="36" height="8" rx="2" fill="url(#${metal})" stroke="#2c1b0d" stroke-width="1.6"/>
 <path d="M15 4H49" stroke="#fff4cb" opacity=".65"/>
 <path d="M20 13H44" stroke="#120b08" stroke-width="2"/>
 </g>`).join('')
 const d=arms.map(angle=>'M32 32L'+['32 0','64 32','32 64','0 32'][angle/90]).join('')
 const ends={'-10':'32 0','1':'64 32','10':'32 64','-1':'0 32'}
 const active=flow?flow.map((delta,i)=>i?'M32 32L'+ends[delta]:'M'+ends[delta]+'L32 32').join(''):''
 const hub=junction||p.part
 return `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="14" fill="url(#${metal})"/>${path}
 <path d="${d}" stroke="${wet?'#25655e':'#3d2b18'}" stroke-width="6" stroke-linecap="round"/>
 ${active?`<path d="${active}" class="steam" stroke="#a4ffe0" stroke-width="5" stroke-dasharray="7 11"/>`:''}
 ${hub?`<circle cx="32" cy="32" r="15" fill="url(#bezel)" stroke="#29170e" stroke-width="2"/>
 <circle cx="32" cy="32" r="10" stroke="#352119" stroke-width="2" fill="${p.part&&!p.off?'#9f3423':'url(#enamel)'}"/>
 <path d="M32 22V42M22 32H42" stroke="#daaa5c" stroke-width="3"/><use href="#bolt" x="32" y="32"/>`:''}</svg>`
}
export function dial(level){
 const ticks=Array.from({length:21},(_,i)=>`<path transform="rotate(${i*12-120} 32 32)" d="M32 11V${i%5?15:19}" stroke="${i>=17?'#ad3417':'#422b14'}" stroke-width="${i%5?1.2:2}"/>`).join('')
 return `<svg class="dial" aria-hidden="true" viewBox="0 0 64 64"><circle cx="32" cy="32" r="31" fill="url(#bezel)" stroke="#0a0806" stroke-width="2"/><circle cx="32" cy="32" r="25" fill="#f1d79f" stroke="#3f2512" stroke-width="3"/>${ticks}<path transform="rotate(${level*240-120} 32 32)" d="M32 10L35 39H29Z" fill="#9b2715"/><use href="#bolt" x="32" y="32"/><path d="M21 46H43" stroke="#715537" stroke-width="2"/></svg>`
}

// A cut-paper panorama. Boiler time advances from dawn to night each shift.
export function city(t,deliveries){
 const hour=t%6
 const [sky,horizon]=[
  ['#49556a','#ffbb70'],['#587579','#ffe3a2'],['#648d99','#f5e6c1'],
  ['#596579','#ffb054'],['#493756','#e4784a'],['#111c30','#476778']
 ][hour]
 const windows=(x,y,w,h,lit,dx=9)=>Array.from({length:w*h},(_,n)=>
  `<rect x="${x+n%w*dx}" y="${y+Math.floor(n/w)*11}" width="5" height="8" rx=".8" fill="${lit?(n%4?'#ffcb65':'#fff2b2'):'#364046'}"/>`).join('')
 const stack=(x,y)=>`<path d="M${x} 135l3 ${y-135}h10l4 ${135-y}Z"/><path d="M${x} ${y}h16v5h-16z"/><path d="M${x+3} ${y+9}h10" stroke="#a47043" stroke-width="2"/>
 <g class="plume" opacity=".36" fill="#352e32">${Array.from({length:9},(_,k)=>`<ellipse cx="${x+8+k*k*1.3}" cy="${y-4-4*k}" rx="${4+k*2.5}" ry="${5+k*1.1}"/>`).join('')}</g>`
 const [ward,mill,rail]=deliveries
 const train=rail.low&&rail.ok
 const sunX=340+hour*90
 return `<svg class="city" viewBox="0 0 1000 135" preserveAspectRatio="none" role="img" aria-label="City at ${['dawn','morning','noon','afternoon','dusk','night'][hour]}. Infirmary ${ward.ok?'lit':'dark'}, mill ${mill.ok?'lit':'dark'}${train?', train crossing':''}">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".72" stop-color="${horizon}"/></linearGradient>
 <radialGradient id="halo"><stop stop-color="#fff5bf" stop-opacity=".8"/><stop offset="1" stop-color="#ffb550" stop-opacity="0"/></radialGradient>
 </defs>
 <path d="M0 0H1000V135H0Z" fill="url(#sky)"/>
 <circle cx="${sunX}" cy="52" r="122" fill="url(#halo)"/>
 <circle cx="${sunX}" cy="${[66,41,24,40,68,29][hour]}" r="${hour===5?15:27}" fill="#fff2c7"/>
 <path d="M0 53l237 -13 -39 9 197 4 -285 7ZM555 23l220 -10 -43 6 268 -2 -62 9Z" fill="#ffe2bc" opacity=".3"/>
 <g fill="#413c41" opacity=".36">${Array.from({length:60},(_,i)=>`<path d="M${i*17} 135V${62+i*31%38}l9 -6 9 6v75Z"/>`).join('')}
 ${[22,162,335,402,454,757,936].map(x=>`<path d="M${x} 100V50h5l4 -25 4 25h5v50Z"/>`).join('')}</g>
 <g fill="#25252a">
 ${stack(39,27)}${stack(69,54)}${stack(551,31)}${stack(595,44)}${stack(936,21)}
 <path d="M80 135V86l26 -16h68V54h10V38l18 -27 18 27v16h10v16h68l26 16v49Z"/>
 <path d="M194 37h16v6h-16zM199 32h6v16h-6z" fill="${ward.ok?'#ffe79e':'#534743'}"/>
 ${windows(100,87,8,3,ward.ok)}${windows(232,87,8,3,ward.ok)}${windows(184,61,5,4,ward.ok,8)}
 <path d="M500 135V84l40 -20v20l40 -20v20l40 -20v20l40 -20v71Z"/>
 ${windows(509,90,16,3,mill.ok)}
 <path d="M850 130V62h6Q881 5 906 62h6v68ZM880 54V13h3v41Z"/>
 ${windows(862,67,5,4,true)}
 </g>
 <g fill="#121a1d"><path d="M0 118l27 -17 40 2 18 15 50 -9 35 11 75 -4 26 -12 70 11 24 -15 30 9 40 -7 35 16 40 -1 11 7 159 -5 13 -10 45 12 45 -8 56 8 18 -12 25 7 118 -18v42H0Z"/>
 <path d="M310 85H1000V93H310Z"/>
 ${Array.from({length:12},(_,k)=>`<path d="M${312+k*61} 125V92h61v33h-6q-24 -53 -49 0Z"/>`).join('')}
 ${train?`<g class="train"><path d="M0 83V63h65v20Zm70 0V63h65v20Zm70 0V56h26v12h16V54h9v14h9l8 15Z"/>${windows(5,67,6,1,true,10)}${windows(75,67,6,1,true,10)}<circle cx="202" cy="75" r="4" fill="#ffde91"/></g>`:''}
 <path d="M0 132H1000" stroke="#bf904e" stroke-width="2"/></g></svg>`
}
