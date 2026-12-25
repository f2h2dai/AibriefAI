import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const out='../web/assets/ihata-glass'
await build({entryPoints:['app.tsx'],outfile:out+'.js',bundle:true,minify:true,target:'es2022',
  define:{'process.env.NODE_ENV':'"production"'},legalComments:'inline',charset:'utf8'})
const notices=['react/LICENSE','react-dom/LICENSE','scheduler/LICENSE','@zakisheriff/liquid-glass/LICENSE','@zakisheriff/liquid-glass/THIRD_PARTY_NOTICES.md']
writeFileSync(out+'.LICENSE.txt',notices.map(file=>file+'\n'+readFileSync('node_modules/'+file,'utf8')).join('\n'))
