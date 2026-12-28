import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {Script} from 'node:vm'

const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const names=['world','engine','report','art','effects','pages','planning','game']
const js=names.map(n=>read(n+'.mjs').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
new Script(js) // Also catch accidental name collisions after flattening.
const css=read('style.css').replace(/url\(assets\/(\w+\.webp)\)/g,(_,file)=>{
 const encoded=readFileSync(new URL('assets/'+file,import.meta.url)).toString('base64')
 return 'url(data:image/webp;base64,'+encoded+')'
})
const bundle=read('index.html')
 .replace(/<link rel="stylesheet".*>/,()=>'<style>'+css+'</style>')
 .replace(/<script .*<\/script>/,()=>'<script type="module">'+js+'</script>')
mkdirSync(new URL('docs/',import.meta.url),{recursive:true})
for(const file of ['play.html','docs/index.html'])writeFileSync(new URL(file,import.meta.url),bundle)
