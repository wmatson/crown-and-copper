const colors=[['#ffda78','#ff682c','#9c2418'],['#cffdff','#50c9ef','#155d96'],['#fff5aa','#eab753','#945921'],['#fee2ff','#c993eb','#713792'],['#deffac','#7bcc75','#237560']]
const teeth=Array.from({length:10},(_,i)=>`<path transform="rotate(${i*36} 32 32)" d="M27 13L28 5H36L37 13Z"/>`).join('')
const paths=[
'<path d="M29 4Q32 19 17 29Q3 50 31 59Q60 55 52 29L45 36Q49 17 29 4Z"/><path fill="#ffe38a" d="M34 28Q15 48 31 56Q47 52 34 28Z"/>',
'<path d="M32 4C26 17 11 28 11 40A21 20 0 0 0 53 40C53 28 38 17 32 4Z"/><path d="M18 39Q18 47 25 50" fill="none" stroke="white" stroke-width="4"/>',
teeth+'<circle cx="32" cy="32" r="21"/><circle cx="32" cy="32" r="10" fill="#1a2524" stroke-width="3"/>',
'<path d="M34 6H53L37 26H51L16 60L25 37H12Z"/>',
'<path d="M53 7Q56 63 17 51Q-4 22 53 7Z"/><path d="M10 59L46 17M26 41L24 29M32 34L43 32" stroke-width="3" stroke="#225642"/>']
document.querySelector('#defs').innerHTML=colors.map(([a,b,c],i)=>`<linearGradient id="f${i}" x2=".4" y2="1"><stop stop-color="${a}"/><stop offset=".48" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient><g id="s${i}" fill="url(#f${i})" stroke="${a}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${paths[i]}</g>`).join('')
export const gem=i=>`<svg viewBox="0 0 64 64"><use href="#s${i}"/></svg>`
export const logo=`<svg width="68" height="58" viewBox="0 0 76 64"><g transform="translate(6 0)" fill="#d59655" stroke="#ffdc98">${teeth}<circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="18" fill="#14282b"/><path d="M19 25L26 31L32 21L38 31L45 25L41 39H23ZM23 42H41" stroke-width="2"/></g></svg>`
export function pipe(p,wet){
 const d=p===5||p===10?'M32 0V64':'M32 0V14Q32 32 50 32H64'
 const angle={5:0,10:90,3:0,6:90,12:180,9:270}[p]
 return `<svg viewBox="0 0 64 64"><g transform="rotate(${angle} 32 32)" fill="none"><path d="${d}" stroke="#090d0c" stroke-width="29"/><path d="${d}" stroke="#835232" stroke-width="25"/><path d="${d}" stroke="#d49151" stroke-width="20"/><path d="${d}" stroke="${wet?'#82ffe2':'#704126'}" stroke-width="11"/><path d="${d}" stroke="${wet?'white':'#ffa'}" opacity=".45" stroke-width="3" ${wet?'stroke-dasharray="5 10"':''}/><path stroke="#f6ca85" stroke-width="6" d="M16 5H48 ${p===5||p===10?'M16 59H48':'M59 16V48'}"/></g></svg>`
}
