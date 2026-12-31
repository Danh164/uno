delete process.env.DATABASE_URL
delete process.env.POSTGRES_URL
delete process.env.VERCEL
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
   if(vm.runInContext('g.turn!==0',ctx)){
     await vm.runInContext("soloGame.deadline=1;send('poll')",ctx)
     continue
   }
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
test('10 ghế, hết giờ đúng một lần và bỏ lượt khi đi qua ghế cuối',()=>{
 const {action}=require('./public/engine')
 const room={players:[],version:1}
 for(let i=0;i<10;i++)action(room,{action:'join',id:String(i),name:'P'+i})
 assert.throws(()=>action(room,{action:'join',id:'10',name:'P10'}))
 action(room,{action:'start',id:'0'},100)
 assert.equal(room.deadline,20100)
 assert.equal(action(room,{action:'poll',id:'9'},20099),false)
 action(room,{action:'play',index:0,id:'0',version:1},20100)
 assert.equal(room.players[0].cards.length,7)
 assert.equal(room.turn,1)
 assert.match(room.note,/hết giờ/)
 assert.equal(action(room,{action:'poll',id:'2'},20100),false)
 room.turn=9
 room.players[9].cards=[10,0]
 room.top=2
 action(room,{action:'play',id:'9',index:0,version:1},20200)
 assert.equal(room.turn,1)
 assert.match(room.events.at(-1),/P9 bỏ lượt P0 → P1/)
 assert.equal(room.deadline,40200)
})
test('9 máy đi lần lượt, mỗi máy chờ 1,5 giây',()=>{
 const {action}=require('./public/engine')
 const room={players:[],version:1}
 action(room,{action:'join',solo:true,bots:9,id:'a'})
 action(room,{action:'start',id:'a'},0)
 room.top=1
 for(const p of room.players)p.cards=[1,2]
 action(room,{action:'play',id:'a',version:1,index:-1},100)
 for(let i=1;i<=9;i++){
   assert.equal(room.turn,i)
   assert.equal(action(room,{action:'poll',id:'a'},99+i*1500),false)
   action(room,{action:'poll',id:'a'},100+i*1500)
   assert.equal(room.last,i)
 }
 assert.equal(room.turn,0)
 assert.equal(room.deadline,33600)
})
