import {createHash} from 'node:crypto'
import {build} from 'esbuild'
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs'
const embed=(name,type)=>'data:'+type+';base64,'+readFileSync('public/'+name).toString('base64')
const face="@font-face{font-family:Fraunces;src:url('/fraunces.woff2') format('woff2');font-weight:600;font-style:italic;font-display:swap}"
const css = (readFileSync('app/globals.css','utf8')+face+readFileSync('app/galat/galat.css','utf8'))
  .replaceAll('/fraunces.woff2',embed('fraunces.woff2','font/woff2'))
  .replaceAll('/station.webp',embed('station.webp','image/webp'))
  .replaceAll('/jakarta.woff2',embed('jakarta.woff2','font/woff2'))
const result=await build({
  stdin:{contents:'import {createRoot} from "react-dom/client";import Page from "./app/Universe";createRoot(document.getElementById("root")).render(<Page/>)',resolveDir:process.cwd(),loader:'tsx'},
  bundle:true,jsx:'automatic',minify:true,write:false,legalComments:'inline',
  define:{'process.env.NODE_ENV':'"production"'}
})
const code=result.outputFiles[0].text.replaceAll('</script','<\\/script')
const notices=['react','react-dom','scheduler','three','lucide-react','@fontsource-variable/plus-jakarta-sans'].map(n=>readFileSync('node_modules/'+n+'/LICENSE','utf8')).join('\n')
mkdirSync('out',{recursive:true})
writeFileSync('out/Galat-Universe.html','<!doctype html><html lang="en" data-solo="yes"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Galat Universe · The moving cart</title><style>'+css+'</style><body><div id="root"></div><script>'+code+'</script><!--'+notices+'--></body></html>')

const html=readFileSync('out/Galat-Universe.html')
const version=createHash('sha256').update(html).digest('hex')
mkdirSync('public',{recursive:true})
writeFileSync('public/galat-offline.html',html)
writeFileSync('public/galat-sw.js',readFileSync('scripts/solo-worker.js','utf8').replace('__VERSION__',version))

// Direct town handout. An explicit challenge link always takes priority.
const townEdition=html.toString().replace('Galat Universe · The moving cart','Galat Universe · 3D Navgaon')
  .replace('<div id="root"></div>','<div id="root"></div><script>if(!location.hash)location.replace("#navgaon")</script>')
writeFileSync('out/Navgaon-3D.html',townEdition)
