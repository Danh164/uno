const test=require('node:test'),assert=require('node:assert/strict'),api=require('./api/game')
test('Phòng hai người',async()=>{
 let code
 async function call(i,action,data={}){
 let result
 await api({method:'POST',body:{id:String(i).repeat(32),name:'P'+i,action,code,...data}},{setHeader(){},end(s){result=JSON.parse(s)}})
 return result
 }
 code=(await call(0,'join')).code
 await call(1,'join')
 let g=await call(0,'start')
 assert.equal(g.hand.length,6)
 assert(!('cards' in g.players[1]))
 assert((await call(1,'play',{index:-1,version:g.version})).error)
 for(let n=0;n<500&&!g.winner;n++){
 const p=await call(g.turn,'poll')
 const index=p.hand.findIndex(c=>c%12===p.top%12||Math.floor(c/12)===Math.floor(p.top/12))
 g=await call(g.turn,'play',{version:p.version,index})
 assert(!g.error)
 }
 assert(g.winner)
})
require('node:test')('Chơi với máy và chơi lại không cần API',async()=>{
 const vm=require('node:vm'),fs=require('node:fs')
 const elements={}
 const ctx=vm.createContext({crypto,sessionStorage:{},localStorage:{},location:{hash:''},setInterval(){},document:{getElementById:key=>elements[key]??={value:''}}})
 for(const file of ['engine','app'])vm.runInContext(fs.readFileSync('public/'+file+'.js','utf8'),ctx)
 ctx.join('',true)
 for(let i=0;i<500&&!vm.runInContext('g.winner',ctx);i++){
   await vm.runInContext("send('play',{index:g.hand.findIndex(c=>c%12===g.top%12||Math.floor(c/12)===Math.floor(g.top/12))})",ctx)
 }
 assert(vm.runInContext('g.winner',ctx))
 await ctx.send('start')
 assert(vm.runInContext('!g.winner&&g.hand.length===6',ctx))
 assert.equal(elements.error.textContent,'')
})
test('Lá 9 chọn màu và tích điểm qua ván mới',()=>{
 const {action,valid}=require('./public/engine')
 const g={players:[{id:'a',name:'A',cards:[9,4]},{id:'b',name:'B',cards:[26]}],top:2,turn:0,version:1}
 const play={id:'a',action:'play',version:1,index:0}
 assert.throws(()=>action(g,{...play,color:7}))
 action(g,{...play,color:2})
 assert(valid(g,26))
 assert(!valid(g,4))
 action(g,{...play,id:'b'})
 assert.equal(g.winner,'B')
 action(g,{action:'start',id:'a'})
 assert.equal(g.players[1].wins,1)
 assert.equal(g.winner,null)
})
