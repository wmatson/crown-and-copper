import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const read=file=>readFileSync(file,'utf8')
const js=['engine','art','game'].map(n=>read(n+'.mjs').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
writeFileSync('play.html',read('index.html').replace(/<link .*>/,'<style>'+read('style.css')+'</style>').replace(/<script .*<\/script>/,'<script type="module">'+js+'</script>'))
mkdirSync('docs',{recursive:true})
writeFileSync('docs/index.html',read('play.html'))
