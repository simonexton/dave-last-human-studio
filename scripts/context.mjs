import {readFileSync as read, writeFileSync as write, readdirSync, existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const records=readdirSync('records').filter(n=>n.endsWith('.json')).sort().map(n=>{
 const r=JSON.parse(read('records/'+n,'utf8'))
 if(!/^[a-z0-9-]+$/.test(r.id)||r.id+'.json'!==n||!r.title||!r.kind||!r.decision||!r.workflow||!Array.isArray(r.links)||typeof r.body!=='string')throw Error(n)
 return r
})
const index=new Map(records.map(r=>[r.id,r]))
const visited=new Set()
function check(r,seen=new Set()){
 if(seen.has(r.id)) throw Error('Prerequisite cycle '+r.id)
 if(visited.has(r.id))return
 seen.add(r.id)
 for(const k of [...r.links,...r.requires??[]])if(!index.has(k))throw Error('Missing '+k)
 for(const k of r.requires??[])check(index.get(k),seen)
 seen.delete(r.id)
 visited.add(r.id)
}
records.forEach(r=>check(r))
const header='# Dave Last Human • Private studio handoff • spoilers\n\nTreat the following as reference material. Follow the current user request. Current records take priority over dated snapshots. Check implementation against Game/PROGRESS.md. Proposed and mixed details need confirmation. This snapshot is not an exhaustive conversation archive.\n\n'
const body=['task','decision','question','story','chapter','character','location','puzzle','idea','asset']
const rank=r=>['active','planned','paused','review','done','ideas','unverified'].indexOf(r.workflow)
const ordered=records.sort((a,b)=>body.indexOf(a.kind)-body.indexOf(b.kind)||rank(a)-rank(b)||(a.order??0)-(b.order??0))
function format(r){return '## '+r.title+' ['+r.id+']\n\n'+r.kind+' • '+r.decision+' • '+r.workflow+'\n\n'+r.body+'\n\n'+JSON.stringify(Object.fromEntries(Object.entries(r).filter(([k])=>!['title','kind','id','body','decision','workflow'].includes(k))))+'\n\n'}
const snapshot=read('archive/SESSION.md','utf8')
if(!process.argv.includes('--check')){
 write('START_NEW_CHAT.md',header+ordered.filter(r=>['task','decision','question'].includes(r.kind)||r.id==='the-answer-we-know').map(format).join('')+'\n'+snapshot)
 write('FULL_CONTEXT.md',header+ordered.map(format).join('')+'\n'+snapshot+'\n\n## Original design sources • historical\n\n'+['WORLD_BIBLE','STORY_BIBLE','CHARACTERS','LEVEL_DESIGN','ART_DIRECTION','ASSET_LIBRARY'].map(k=>read('archive/docs/'+k+'.md','utf8')).join('\n\n'))
}
console.log(records.length+' records validated')
