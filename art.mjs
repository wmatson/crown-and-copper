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
export function piping(p,wet,running){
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
 const hub=junction||p.part
 return `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="14" fill="url(#${metal})"/>${path}
 <path d="${d}" stroke="${wet?'#25655e':'#3d2b18'}" stroke-width="6" stroke-linecap="round"/>
 ${running?`<path d="${d}" class="steam" stroke="#a4ffe0" stroke-width="5" stroke-dasharray="7 11"/>`:''}
 ${hub?`<circle cx="32" cy="32" r="15" fill="url(#bezel)" stroke="#29170e" stroke-width="2"/>
 <circle cx="32" cy="32" r="10" stroke="#352119" stroke-width="2" fill="${p.part&&!p.off?'#9f3423':'url(#enamel)'}"/>
 <path d="M32 22V42M22 32H42" stroke="#daaa5c" stroke-width="3"/><use href="#bolt" x="32" y="32"/>`:''}</svg>`
}
export function dial(level){
 const ticks=Array.from({length:21},(_,i)=>`<path transform="rotate(${i*12-120} 32 32)" d="M32 11V${i%5?15:19}" stroke="${i>=17?'#ad3417':'#422b14'}" stroke-width="${i%5?1.2:2}"/>`).join('')
 return `<svg class="dial" aria-hidden="true" viewBox="0 0 64 64"><circle cx="32" cy="32" r="31" fill="url(#bezel)" stroke="#0a0806" stroke-width="2"/><circle cx="32" cy="32" r="25" fill="#f1d79f" stroke="#3f2512" stroke-width="3"/>${ticks}<path transform="rotate(${level*240-120} 32 32)" d="M32 10L35 39H29Z" fill="#9b2715"/><use href="#bolt" x="32" y="32"/><path d="M21 46H43" stroke="#715537" stroke-width="2"/></svg>`
}
