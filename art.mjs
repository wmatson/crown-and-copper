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
export function station(id){
 return `<svg viewBox="0 0 64 64"><rect x="4" y="4" width="56" height="56" rx="11" fill="url(#face)" stroke="#c49356" stroke-width="3"/><path fill-rule="evenodd" d="${marks[id??7]}" fill="${id==null?'url(#fire)':'#f9d397'}"/></svg>`
}
export function piping(p,wet,running){
 if(p.broken)return '<span class="crack">✕</span>'
 const path=[1,2,4,8].map((bit,i)=>p.p&bit?'M32 32L'+['32 0','64 32','32 64','0 32'][i]:'').join('')
 const c=p.steel?['#485960','#aabfc3','#dce9e1']:['#663724','#bf7340','#ffd390']
 return `<svg viewBox="0 0 64 64"><g fill="none" stroke-linecap="round">
 ${[30,26,21,15,10].map((v,i)=>`<path d="${path}" stroke-width="${v}" stroke="${['#070e11',...c,wet?'#26726d':'#402e25'][i]}"/>`).join('')}
 ${running?`<path d="${path}" class="steam" stroke="#a6fff0" stroke-width="6" stroke-dasharray="5 13"/>`:''}</g>
 ${[1,2,4,8].map((bit,i)=>p.p&bit?`<g transform="rotate(${i*90} 32 32)"><rect x="15" y="2" width="34" height="7" rx="2" fill="${c[1]}" stroke="${c[2]}"/></g>`:'').join('')}</svg>`
}
