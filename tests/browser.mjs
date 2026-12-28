// Optional Playwright integration check. Drive real controls, including
// advance, planning and the offer screen. Never write a save or inject a game.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createServer} from 'node:http'
import {resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {comparePlans} from './compare.mjs'
import {layouts} from './layout.mjs'
import {practice} from './practice.mjs'
import {play} from './operators.mjs'
import {review} from '../report.mjs'

const cfg=process.env
const moduleName=cfg.PLAYWRIGHT||'playwright'
const {chromium,webkit,firefox}=await import(moduleName)
const kind=cfg.BROWSER||'chromium'
const {width,height}={width:Number(cfg.WIDTH||390),height:Number(cfg.HEIGHT||844)}
const phone=width<=960
const seed=Number(cfg.SEED||1893)
const role=cfg.ROLE||'neighbour'
const output=resolve(cfg.OUT||tmpdir()+'/cc-'+kind+'-'+width)
const failures=[]
const record=!!cfg.RECORD,pauses=Number(cfg.DWELL||0)
const frames=[],markers=[]
const mark=event=>{if(record)markers.push([frames.length-1,event])}
mkdirSync(output,{recursive:true})
const server=cfg.LOCAL||cfg.GAME_URL?null:createServer((req,res)=>{
 if(role==='layout'){
  const path=req.url.slice('/crown-and-copper/'.length)||'index.html'
  if(!req.url.startsWith('/crown-and-copper/')||! /^(index\.html|style\.css|[a-z]+\.mjs|assets\/[a-z]+\.webp)$/.test(path)){
   res.writeHead(404)
   return res.end()
  }
  const mime={mjs:'text/javascript',html:'text/html',css:'text/css',webp:'image/webp'}
  res.setHeader('Content-Type',mime[path.split('.').at(-1)])
  return res.end(readFileSync(new URL('../'+path,import.meta.url)))
 }
 if(req.url!=='/crown-and-copper/'){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type','text/html; charset=utf-8')
 res.end(readFileSync(new URL('../docs/index.html',import.meta.url)))
})
if(server)await new Promise(r=>server.listen(0,'127.0.0.1',r))
const type={chromium,webkit,firefox}[kind]
const options={executablePath:cfg.BROWSER_BIN}
const browser=await type.launch(options)
try{
 const p=await browser.newPage({viewport:{width,height},isMobile:phone&&kind!=='firefox',hasTouch:phone,deviceScaleFactor:Number(cfg.SCALE||1)})
 p.on('pageerror',e=>{console.error(e);failures.push(e.message)})
 p.on('console',msg=>{if(msg.type()==='error')failures.push(msg.text())})
 p.setDefaultTimeout(5000)
 const wait=ms=>p.waitForTimeout(ms)
 if(role==='private'){
  await p.emulateMedia({reducedMotion:'reduce'})
  // Simulate an embedding or privacy setting that denies all storage.
  await p.addInitScript(()=>{
   Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Storage disabled','SecurityError')}})
  })
 }
 const here=cfg.GAME_URL||(cfg.LOCAL?new URL('../play.html',import.meta.url).href:'http://127.0.0.1:'+server.address().port+'/crown-and-copper/')
 const response=await p.goto(here,{timeout:30000})
 if(cfg.GAME_URL){
  assert.equal(response.status(),200)
  const expected=readFileSync(new URL('../docs/index.html',import.meta.url))
  assert.ok(expected.equals(await response.body()),'The published game differs from the local Pages build')
  console.log('Published page matches docs/index.html, '+expected.length+' bytes')
 }
 await p.waitForSelector('[data-act="start"]')
 const modal=p.locator('dialog')
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.cc03))
 const checkSize=async tag=>{
  const [w,dw,bad]=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,Array.from(document.querySelectorAll('dialog[open],.inspector,.valves,.controls,nav,.table,.map,.book,.row')).filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+2).map(x=>x.className+' +'+(x.scrollWidth-x.clientWidth))])
  if(w!==width||dw>width+1||bad.length)failures.push(tag+' overflow '+[w,dw,bad].join(' '))
 }
 const snap=async(tag,linger=0)=>{
  mark(tag)
  await checkSize(tag)
  if(cfg.SNAPS){await wait(90);await p.screenshot({path:output+'/'+tag+'.jpg',quality:87})}
  if(linger&&pauses)await wait(linger)
 }
 const target=async key=>p.locator((await modal.isVisible()?'dialog ':'main ')+'[data-act="'+key+'"]:visible').first()
 let count=0
 async function click(key,pause=pauses){
  const el=await target(key)
  try{
   if(phone)await el.tap()
   else await el.click()
  }catch(e){
   console.error('Failed input',key,await read().then(s=>[s.live.t,s.sel],()=>[]))
   throw e
  }
  mark('click '+key)
  count++
  if(pause)await wait(pause)
  if(cfg.CHECK_ALL)await checkSize(key)
 }
 const d=record?await p.context().newCDPSession(p):null
 if(record){
  const dir=output+'/frames'
  mkdirSync(dir,{recursive:true})
  d.on('Page.screencastFrame',data=>{
   d.send('Page.screencastFrameAck',{sessionId:data.sessionId}).catch(()=>{})
   const path=dir+'/'+frames.length+'.jpg'
   writeFileSync(path,Buffer.from(data.data,'base64'))
   frames.push({path,t:data.metadata.timestamp})
  })
  await d.send('Page.startScreencast',{format:'jpeg',quality:91,everyNthFrame:1})
 }
 try{
  if(record&&role==='compare')await snap('survey-cover',1000)
  await click('survey',0)
  await p.fill('#seed',String(seed))
  if(record&&role==='compare')await snap('survey-number',1000)
  await click('loadseed',0)
  if(role!=='private')assert.equal((await read()).live.startSeed,seed)
  if(role==='private'){
   assert.match(await p.locator('main').innerText(),/Session only/)
   await click('start')
   assert.match(await p.locator('main').innerText(),/Storage unavailable/)
   if(phone)await click('select:87')
   await click('rotate')
   assert.equal(await p.locator('.commands button').count(),1)
   assert.equal(await p.locator('main').evaluate(m=>m.getAnimations({subtree:true}).length),0)
   await p.keyboard.press('Control+z')
   assert.equal(await p.locator('.commands button').count(),0)
   await p.keyboard.press('ArrowRight')
   assert.match(await p.locator('.plate').textContent(),/Plan 2/)
   await p.keyboard.press('Escape')
   assert.match(await p.locator('.plate').textContent(),/Turn 1/)
   await p.keyboard.press('?')
   await p.waitForSelector('dialog[open]')
   await p.keyboard.press('Escape')
   await p.waitForSelector('dialog[open]',{state:'hidden'})
   await click('menu')
   await click('rest')
   assert.match(await p.locator('main').innerText(),/Keep this tab open/)
   await p.fill('#memo','Check the train')
   await click('resume')
   await click('next')
   await snap('session')
   assert.match(await p.locator('.plate').textContent(),/Turn 2/)
   console.log(kind,'storage denied, reduced motion and keyboard controls passed')
  }else if(role==='compare'){
   await comparePlans({p,read,click,snap,phone,record})
   console.log(kind,width+'×'+height,'comparison',count+' interactions')
  }else if(role==='layout'){
   await layouts({p,click,output})
  }else if(role==='practice'){
   await practice({p,read,click,snap,wait,phone,dwell:pauses,record,modal})
   console.log(kind,width+'×'+height,'practice',count+' interactions')
  }else{
  await snap('welcome',1300)
  await click('start')
  await snap('board',850)
  const {log,g:expected}=play(seed,role)
  async function doOrder([type,i,value],state){
   if(type==='project'||type==='call'){
    if(phone)await click('desk:works')
    if(type==='call'||!phone)await click('desk:'+(type==='call'?'calls':'works'))
    await snap(type+'-'+state.t,850)
   }else if((type==='pay'||type==='refund')&&state.t===48){
    if(!await modal.isVisible())await click('review')
    await click(type==='refund'?'refund':'settle:'+i)
    return
   }else{
    if(await modal.isVisible()&&(state.t===48||(await read()).sel!==i))await click('close')
    if(!(await modal.isVisible())&&(phone||(await read()).sel!==i))await click('select:'+i)
   }
   const key=type+(value!=null?':'+value:'')
   if(type==='lay'&&!await (await target(key)).isVisible())await p.locator((phone?'dialog':'.inspector')+' summary').first().click()
   if(type==='rotate'&&state.t>=18)await snap('detour-'+state.t,600)
   await click(key)
  }
  let current=0
  for(const row of log){
   if(row.pledge){
    await snap('council',1100)
    if(row.pledge!=='none'){
     await click('pledge:'+row.pledge)
     await snap('pledge',1100)
    }
    await click('promise:'+row.pledge)
    continue
   }
   if(row.index!=null){
    const s=await read()
    assert.equal(s.live.phase,'draft')
    assert.equal(s.live.draw[row.index],row.draw)
    await snap('draw-'+current,1000)
    if(typeof row.draw==='number'){
      await click('quote:'+row.index)
      await snap('quotation-'+current,1300)
      assert.equal((await read()).live.jobs.length,s.live.jobs.length)
    }
    await click('take:'+row.index)
    if(await modal.isVisible())await click('close')
    await snap('shift-'+current,450)
    continue
   }
   if(row.t===48){
    if(await modal.isVisible())await click('close')
    for(const cmd of row.commands)await doOrder(cmd,row)
    if(await modal.isVisible())await click('close')
    await snap('handover',700)
    await click('review')
    await snap('inspect',1300)
    await click('file')
    break
   }
   const offset=row.t-current
   if(row.commands.length&&offset>0)await click('time:'+offset)
   for(const cmd of row.commands)await doOrder(cmd,row)
   if(row.commands.length)assert.equal((await read()).program[row.t]?.length,row.commands.length,'turn '+(row.t+1))
   if([4,15,20,33,39,46].includes(row.t))await snap('plan-'+row.t,650)
   if(row.t%6===5||row.t===expected.t-1){
    if((await read()).offset)await click('time:0')
    if(current===0){
     await click('forecast')
     await snap('forecast',900)
     await click('close')
     if(!record){
      const data=await read()
      await p.reload()
      await p.waitForSelector('[data-act="run"]')
      assert.deepEqual((await read()).program,data.program)
     }
    }
    if(cfg.AUTO){
     await click('run',0)
     await p.waitForFunction(()=>!document.querySelector('[data-act="stop"]'),null,{timeout:16000})
    }
    while((await read()).live.phase==='play'&&(await read()).live.t<row.t+1){
     await click('next',Math.max(0,pauses*.5))
     if(await p.locator('dialog[open] [data-act="force"]').count())await click('force')
    }
    current=row.t+1
    const after=await read()
    console.log('Turn',current,after.live.phase,after.live.rep+' trust','£'+after.live.cash)
   }
  }
  const actual=(await read()).live
  await snap('ending',1800)
  if(record){
   await p.locator('.ending .yearbook').scrollIntoViewIfNeeded()
   await snap('yearbook',1800)
   await p.evaluate(()=>window.scrollTo(0,0))
   await wait(650)
  }
  assert.equal(actual.phase,expected.phase)
  assert.equal(review(actual).rank,review(expected).rank)
  assert.deepEqual(actual,JSON.parse(JSON.stringify(expected)))
  if(actual.phase==='filed'&&review(actual).rank>1&&review(actual).pledge?.done){
   assert.ok((await read()).prefs.seals.includes(actual.pledge))
   if(record){
    await click('same')
    await p.locator('.cabinet').scrollIntoViewIfNeeded()
    await snap('cabinet',1600)
   }
  }
  console.log(kind,width+'×'+height,role,review(actual).title,count+' interactions')
  }
  if(failures.length)console.error([...new Set(failures)])
  assert.deepEqual(failures,[])
 }catch(e){
  await p.screenshot({path:output+'/error.jpg',quality:92})
  console.error(failures.slice(-10))
  throw e
 }finally{
  if(record){
   await d.send('Page.stopScreencast')
   writeFileSync(output+'/markers.json',JSON.stringify({markers,frames}))
   writeFileSync(output+'/frames.txt',frames.map(({path,t},i)=>'file '+path+'\nduration '+Math.min(2,(frames[i+1]?.t||t+1)-t)).join('\n')+'\nfile '+frames.at(-1)?.path+'\n')
  }
 }
}finally{await browser.close();server?.close()}
