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
