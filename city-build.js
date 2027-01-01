// Bundle only the browser modules used by the city board and their license.
const fs=require('node:fs')
const out='public/three'
fs.mkdirSync(out,{recursive:true})
for(const file of ['three.core.min.js','three.module.min.js','LICENSE']){
 fs.copyFileSync('node_modules/three/'+(file==='LICENSE'?'':'build/')+file,out+'/'+file)
}
