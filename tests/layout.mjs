import assert from 'node:assert/strict'

// Exercise the source build (including its relative asset URLs) at a range
// of viewport sizes. CSS zoom, responsive board fit and action visibility
// are verified from DOM geometry, independently of the playthrough checks.
export async function layouts({p,click,output}){
 const sizes=[[320,568],[360,640],[375,667],[390,844],[412,915],[480,800],[500,630],[568,320],[667,375],[740,360],[844,390],[896,414],[768,1024],[960,640],[961,670],[1024,768],[1080,720],[1366,768],[1440,900],[1920,1080]]
 const problems=[]
 const scan=async stage=>{
  for(const [width,height] of sizes){
   await p.setViewportSize({width,height})
   await p.waitForTimeout(35)
   const errors=await p.evaluate(({width,stage})=>{
    const violations=[]
    if(innerWidth>width||document.documentElement.scrollWidth>width+1)violations.push('page width '+innerWidth+'/'+document.documentElement.scrollWidth)
    const elements=document.querySelectorAll('main .panel, main .controls, .headerbody, .stats, .tick, .plate, .tip, .book, nav, .dialog-body, dialog[open], .jobs, .terms, .valves, button:not(.tile,.bare)')
    for(const node of elements){
     if(node.clientWidth&&node.scrollWidth>node.clientWidth+2)violations.push((node.dataset.act||node.className)+' overflow '+(node.scrollWidth-node.clientWidth))
    }
    const footer=document.querySelector('footer')
    if(footer&&['board','plan'].includes(stage)){
     const overlap=document.querySelector('.viewport').getBoundingClientRect().bottom-footer.getBoundingClientRect().top
     if(getComputedStyle(footer).position==='fixed'&&overlap>1)violations.push('board under footer '+Math.ceil(overlap))
     if(width<=960&&innerHeight>=540&&innerHeight>=width){
      if(document.querySelector('.readout').getBoundingClientRect().bottom>footer.getBoundingClientRect().top)violations.push('plans under footer')
      const tickets=document.querySelector('.tickets').getBoundingClientRect()
      if(tickets.bottom>footer.getBoundingClientRect().top)violations.push('tickets under footer')
     }
     const size=document.querySelector('.tile').getBoundingClientRect().width
     if(size<24)violations.push('tile '+size)
    }
    return [...new Set(violations)]
   },{width,stage})
   if(errors.length)problems.push([width,height,stage,...errors])
   if(errors.length||stage==='board'&&[320,568,1024,1366,1920].includes(width))
    await p.screenshot({path:output+'/size-'+stage+'-'+width+'.jpg',quality:82})
  }
  await p.setViewportSize({width:390,height:844})
 }
 await scan('cover')
 await click('start')
 await scan('board')
 await click('select:87')
 await click('rotate')
 await click('select:89')
 await click('auto')
 await scan('plan')
 await click('orders')
 await click('pin')
 await click('time:2')
 await click('select:49')
 await click('valve:5')
 await click('orders')
 await scan('comparison')
 await click('close')
 await click('forecast')
 await scan('forecast')
 await click('close')
 await click('select:40')
 await click('compare')
 await scan('stoker')
 await click('close')
 await click('desk:works')
 await click('desk:charter')
 await scan('charter')
 console.log(sizes.length+' viewports × 7 surfaces',problems.slice(0,20))
 assert.equal(problems.length,0)
}
