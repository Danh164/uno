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
 assert.equal(g.hand.length,7)
 assert(!('deck' in g)&&!('used' in g))
 assert(!('cards' in g.players[1]))
 assert((await call(1,'play',{index:-1,version:g.version})).error)
 for(let n=0;n<500&&!g.winner;n++){
 const p=await call(g.turn,'poll')
 const index=p.hand.findIndex((c,i)=>require('./public/engine').playable(p,p.hand,i))
 g=await call(g.turn,'play',{version:p.version,index,color:0})
 assert(!g.error)
 }
 assert(g.winner)
})
require('node:test')('Chơi với máy và chơi lại không cần API',async()=>{
 const vm=require('node:vm'),fs=require('node:fs')
 const elements={}
 const ctx=vm.createContext({crypto,sessionStorage:{},localStorage:{},location:{hash:''},setInterval(){},document:{getElementById:key=>elements[key]??={value:''}}})
 for(const file of ['engine','app','uno'])vm.runInContext(fs.readFileSync('public/'+file+'.js','utf8'),ctx)
 const nickname=elements.nick.value
 assert.match(nickname,/^.+ \d{3}$/)
 elements.nick.value='   '
 ctx.join('',true)
 assert.equal(vm.runInContext('g.players[0].name',ctx),nickname)
 for(let i=0;i<500&&!vm.runInContext('g.winner',ctx);i++){
   if(vm.runInContext('g.turn!==0',ctx)){
     await vm.runInContext("soloGame.deadline=1;send('poll')",ctx)
     continue
   }
   await vm.runInContext("send('play',{color:0,index:g.hand.findIndex((c,i)=>gameEngine.playable(g,g.hand,i))})",ctx)
 }
 assert(vm.runInContext('g.winner',ctx))
 await ctx.send('start')
 assert(vm.runInContext('!g.winner&&g.hand.length===7',ctx))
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
 assert.equal(room.players[0].cards.length,8)
 assert.equal(room.turn,1)
 assert.match(room.note,/hết giờ/)
 assert.equal(action(room,{action:'poll',id:'2'},20100),false)
 room.turn=9
 room.players[9].cards=[10,0]
 room.top=2
 action(room,{action:'play',id:'9',index:0,version:1},20200)
 assert.equal(room.turn,1)
 assert.match(room.events.at(-1),/P9 bỏ lượt P0 • Còn 1 lá! → P1/)
 assert.equal(room.deadline,40200)
})
test('9 máy đi lần lượt, mỗi máy chờ 1,5 giây',()=>{
 const {action}=require('./public/engine')
 const room={players:[],version:1}
 action(room,{action:'join',solo:true,bots:9,id:'a'})
 action(room,{action:'start',id:'a'},0)
 room.top=1
 room.deck.push(14)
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
test('Rút được lá hợp lệ, chỉ đánh lá mới hoặc giữ, hết giờ không rút hai lần',()=>{
 const {action}=require('./public/engine')
 const g={players:[{id:'a',name:'A',cards:[1,4]},{id:'b',name:'B',cards:[26]}],deck:[5],used:[],top:2,turn:0,version:1,deadline:20000}
 const play={id:'a',action:'play',version:1,index:-1}
 action(g,play,100)
 assert.equal(g.drawn,true)
 assert.equal(g.deadline,20000)
 assert.throws(()=>action(g,{...play,index:0},200))
 action(g,{action:'poll',id:'b'},20001)
 assert.equal(g.turn,1)
 assert.equal(g.players[0].cards.length,3)
})
test('Đảo chiều, +2 kết thúc ván và xáo lại bài',()=>{
 const {action}=require('./public/engine')
 const g={players:['A','B','C'].map(name=>({id:name,name,cards:[48,4]})),deck:[],used:[3,5],top:2,turn:0,version:1}
 action(g,{id:'A',action:'play',index:0,version:1})
 assert.equal(g.turn,2)
 g.players[2].cards=[11]
 action(g,{id:'C',action:'play',index:0,version:1})
 assert.equal(g.players[1].cards.length,4)
 assert.equal(g.winner,'C')
})
test('108 lá, có bốn lá +4, đảo chiều hai người và +2 chặn lượt',()=>{
 const {action}=require('./public/engine')
 const g={players:['A','B'].map(name=>({id:name,name,cards:[]})),version:1}
 action(g,{action:'start',id:'A'})
 const cards=[...g.deck,g.face,...g.players.flatMap(p=>p.cards)]
 assert.equal(cards.length,108)
 assert.equal(cards.filter(c=>c===52).length,4)
 for(let i=0;i<52;i++)assert.equal(cards.filter(c=>c===i).length,2)
 g.top=g.face=1
 g.players[0].cards=[48,11,2]
 const b={id:'A',action:'play',index:0,version:1}
 action(g,b)
 assert.equal(g.turn,0)
 action(g,b)
 assert.equal(g.turn,0)
 assert.equal(g.players[1].cards.length,9)
})
test('Sảnh chỉ hiện phòng công khai còn chỗ và ẩn phòng đã chơi',async()=>{
 const call=async(i,action,code,publicRoom=false)=>{
   let data
   await api({method:'POST',body:{action,id:i.toString(16).padStart(32,'0'),code,publicRoom}},
     {setHeader(){},end(s){data=JSON.parse(s)}})
   assert(!data.error,data.error)
   return data
 }
 const privateRoom=await call(30,'join')
 const {code,players}=await call(31,'join',null,true)
 assert.match(players[0].name,/^.+ \d{3}$/)
 const list=async()=>(await call(32,'list')).rooms
 assert(!(await list()).some(r=>r.code===privateRoom.code))
 assert.deepEqual((await list()).find(r=>r.code===code),{code,host:players[0].name,count:1})
 for(let i=32;i<=40;i++)await call(i,'join',code)
 assert(!(await list()).some(r=>r.code===code))
 await call(31,'leave',code)
 assert.equal((await list()).find(r=>r.code===code).count,9)
 await call(32,'start',code)
 assert(!(await list()).some(r=>r.code===code))
})
test('+4 kiểm tra cả tay, chọn màu, rút đúng 4 theo chiều ngược và mất lượt',()=>{
 const {action,playable,suit}=require('./public/engine')
 const players=['A','B','C','D'].map(name=>({id:name,name,cards:[1,2]}))
 const g={players,top:3,turn:0,version:5,direction:-1,deck:[1,2,3,4],used:[]}
 const play={id:'A',action:'play',version:5,index:0,color:2}
 players[0].cards=[52,48]
 assert.throws(()=>action(g,play))
 players[0].cards=[52,15]
 assert.throws(()=>action(g,{...play,color:4}))
 assert( playable(g,players[0].cards,0))
 action(g,play)
 assert.equal(suit(g.top),2)
 assert.equal(g.turn,2)
 assert.deepEqual(players[3].cards,[1,2,4,3,2,1])
 assert.equal(g.effects.at(-1).count,4)
 assert.equal(g.effects.at(-1).target,3)
 assert.equal(g.face,52)
})
test('+4 vừa rút, kết thúc ván, vẫn phạt đủ khi phải xáo lại',()=>{
 const {action}=require('./public/engine')
 const g={players:[{id:'a',name:'A',cards:[52]},{id:'b',name:'B',cards:[11]}],top:2,turn:0,version:1,deck:[3],used:[6,7],drawn:true}
 action(g,{action:'play',id:'a',index:0,version:1,color:3})
 assert.equal(g.winner,'A')
 assert.equal(g.players[1].cards.length,5)
 assert.equal(g.effects[0].after-g.effects[0].before,4)
 assert.equal(g.deadline,null)
})
test('+2 không cộng dồn, chỉ người kế tiếp nhận phạt',()=>{
 const {action}=require('./public/engine')
 const g={players:['A','B','C'].map(name=>({id:name,name,cards:[11,3]})),top:2,turn:0,version:1,deck:[3,4],used:[]}
 action(g,{action:'play',id:'A',index:0,version:1})
 assert.equal(g.players[1].cards.length,4)
 assert.equal(g.turn,2)
 assert.equal(g.effects[0].count,2)
 assert.throws(()=>action(g,{action:'play',id:'B',index:0,version:1}))
})
test('Phòng online đồng bộ số lá thực nhận +2 và +4 cho người bị phạt',async()=>{
 const engine=require('./public/engine')
 const saved=engine.action
 const path=require.resolve('./api/game')
 const original=require.cache[path]
 let game,code
 async function request(n,action,params={}){
   let out
   await game({method:'POST',body:{action,id:String(n).repeat(32),code,name:'T'+n,...params}},
     {setHeader(){},end(s){out=JSON.parse(s)}})
   assert(!out.error,out.error)
   return out
 }
 // Seed a deterministic opening hand only in this local test process.
 engine.action=(g,b)=>{
   const changed=saved(g,b)
   if(b.action==='start'){
     g.players[0].cards=[11,52,14]
     g.top=g.face=1
     g.deck=[1,2,3,4,5,6]
   }
   return changed
 }
 try{
   delete require.cache[path]
   game=require(path)
   code=(await request(4,'join')).code
   await request(5,'join')
   let state=await request(4,'start')
   for(const amount of [2,4]){
     state=await request(4,'play',{index:0,color:3,version:state.version})
     const victim=await request(5,'poll')
     assert.equal(victim.hand.length,amount===2?9:13)
     assert.equal(victim.hand.length,state.players[1].count)
     assert.equal(victim.turn,0)
     assert.equal(victim.effects.at(-1).count,amount)
     assert.equal(victim.effects.at(-1).target,victim.me)
   }
 }finally{engine.action=saved;require.cache[path]=original}
})
test('Đặt +4 trước, chỉ người đánh được chọn màu, kết thúc và cộng sao đúng một lần',()=>{
 const {action,suit}=require('./public/engine')
 const g={players:[{id:'a',name:'A',cards:[52]},{id:'b',name:'B',cards:[6]}],turn:0,top:1,version:3,deck:[2,4,6,7],used:[]}
 action(g,{id:'a',action:'play',index:0,version:3},0)
 assert.equal(g.choosing,true)
 assert.equal(g.top,52)
 assert.equal(g.players[0].cards.length,0)
 assert.equal(g.players[1].cards.length,1)
 assert(!g.winner)
 const pick={action:'color',id:'a',version:3,color:2}
 assert.throws(()=>action(g,{...pick,id:'b'},100))
 assert.throws(()=>action(g,{...pick,action:'play',index:-1},100))
 action(g,pick,200)
 assert.equal(suit(g.top),2)
 assert.equal(g.players[1].cards.length,5)
 assert.equal(g.players[0].wins,1)
 assert.throws(()=>action(g,pick,300))
 action(g,{action:'start',id:'a'},500)
 assert.equal(g.players[0].wins,1)
})
test('Hết giờ chọn màu +4 tự chuyển lượt',()=>{
 const {action,suit}=require('./public/engine')
 const g={players:['A','B','C'].map(name=>({id:name,name,cards:[52,14]})),turn:0,top:1,version:1,deck:[2,3,4,5],used:[]}
 action(g,{id:'A',action:'play',index:0,version:1},0)
 action(g,{id:'B',action:'poll'},10000)
 assert.equal(g.turn,2)
 assert.equal(g.players[1].cards.length,6)
 assert([0,1,2,3].includes(suit(g.top)))
})
test('Báo UNO và bắt UNO loại trừ nhau, không lấy lượt hoặc đặt lại thời gian',()=>{
 const {action}=require('./public/engine')
 const g={players:['A','B','C'].map(name=>({id:name,name,cards:[3,4]})),version:1,turn:0,top:1,deck:[5,6],used:[]}
 action(g,{action:'play',id:'A',version:1,index:0},100)
 const report={action:'uno',id:'A',version:1,target:0}
 const catchA={...report,action:'catch',id:'C'}
 const protectedGame=structuredClone(g)
 assert.throws(()=>action(g,{...catchA,id:'A'},200))
 assert.throws(()=>action(g,{...report,id:'B'},200))
 action(protectedGame,report,201)
 assert.throws(()=>action(protectedGame,catchA,202))
 assert.equal(protectedGame.players[0].cards.length,1)
 action(g,catchA,203)
 assert.equal(g.turn,1)
 assert.equal(g.deadline,20100)
 assert.deepEqual(g.players[0].cards,[4,6])
 assert.throws(()=>action(g,{...catchA,id:'B'},204))
 assert.throws(()=>action(g,report,205))
 assert.equal(g.effects.at(-1).count,1)
})
test('Rút tiếp đóng cơ hội bắt, máy chỉ bắt sau 3 giây',()=>{
 const {action}=require('./public/engine')
 const g={players:['A','B'].map(name=>({id:name,name,cards:[3,4]})),version:1,turn:0,top:1,deck:[5,6],used:[]}
 const solo=structuredClone(g)
 solo.players[1].bot=true
 for(const room of [g,solo])action(room,{action:'play',id:'A',version:1,index:0},0)
 action(g,{action:'play',id:'B',version:1,index:-1},100)
 assert.throws(()=>action(g,{action:'catch',id:'B',target:0,version:1},200))
 action(solo,{action:'poll',id:'A'},2999)
 assert.equal(solo.players[0].cards.length,1)
 action(solo,{action:'poll',id:'A'},3000)
 assert.equal(solo.players[0].cards.length,2)
 assert.equal(solo.effects.at(-1).kind,'caught')
})
const modes=require('./public/modes')
function setupMode(mode,n){
 const g={players:[],version:0,mode}
 for(let i=0;i<n;i++)modes.action(g,{action:'join',id:String(i),name:'P'+i})
 modes.action(g,{action:'start',id:'0'},0)
 return g
}
test('Ma Sói · vai ẩn, bảo vệ, tiên tri, thảo luận và phiếu ban ngày',()=>{
 assert.throws(()=>setupMode('wolves',4))
 const g=setupMode('wolves',5)
 g.players.forEach((p,i)=>p.role=['wolf','guard','seer','villager','villager'][i])
 const act=(id,target)=>modes.action(g,{action:'vote',id:String(id),target,round:1,day:1,phase:g.phase},100)
 assert.equal(modes.view(g,4).players[0].role,undefined)
 assert.throws(()=>act(4,0))
 act(0,3)
 assert.throws(()=>act(0,4))
 act(1,3)
 act(2,0)
 assert.equal(g.phase,'day')
 assert(!g.players[3].out)
 assert.deepEqual(modes.view(g,2).memo,[{seat:0,wolf:true}])
 assert.deepEqual(modes.view(g,3).memo,[])
 modes.action(g,{action:'chat',id:'3',text:'Chào',round:1,day:1,phase:'day'},200)
 assert.equal(modes.view(g,2).messages[0].text,'Chào')
 for(let i=0;i<5;i++)act(i,i===0?1:0)
 assert.equal(g.winner,'Phe dân')
 assert.equal(modes.view(g,4).players[0].role,'wolf')
})
test('Phòng online hai trò mới · 10 ghế, đúng chế độ và không lộ dữ liệu riêng',async()=>{
 for(const mode of ['cats','wolves']){
   let code
   async function call(i,action){
     let result
     await api({method:'POST',body:{action,id:String(i).repeat(32),name:'P'+i,mode:code?'uno':mode,code}},
       {setHeader(){},end(s){result=JSON.parse(s)}})
     assert(!result.error,result.error)
     return result
   }
   code=(await call(0,'join')).code
   for(let i=1;i<10;i++)await call(i,'join')
   await call(0,'start')
   for(let i=0;i<10;i++){
     const view=await call(i,'poll')
     assert.equal(view.mode,mode)
     assert.equal(view.players.length,10)
     assert(!view.players.some(p=>p.cards||p.id||p.memo))
     assert(!view.votes)
     if(mode==='cats')assert(Number.isInteger(view.deckCount)&&!view.catDeck&&view.hand.length===8)
     else assert.equal(view.players.filter(p=>p.role).length,view.players[i].role==='wolf'?2:1)
   }
 }
})
test('Hai trò có thể kết thúc với 9 máy',()=>{
 for(const mode of ['cats','wolves']){
   const g={mode,version:0,players:[]}
   modes.action(g,{action:'join',id:'me',solo:true,bots:9})
   modes.action(g,{action:'start',id:'me'},0)
   for(let i=0;!g.winner&&i<200;i++)modes.action(g,{action:'poll',id:'me'},g.deadline)
   assert(g.winner)
 }
})
function catAction(g,id,action,data={}){
 return modes.action(g,{action,id:String(id),version:g.version,...data},100)
}
test('Mèo Nổ · chia 7 lá thường và một Gỡ bom, số bom đúng cho 2–10 người',()=>{
 for(let n=2;n<=10;n++){
   const g=setupMode('cats',n)
   for(const p of g.players){
     assert.equal(p.cards.length,8)
     assert.equal(p.cards.filter(k=>k==='shield').length,1)
     assert(!p.cards.includes('bomb'))
   }
   assert.equal(modes.view(g,0).bombs,n-1)
 }
})
test('Mèo Nổ · soi riêng ba lá, xáo xóa soi, bài rút không lộ',()=>{
 const g=setupMode('cats',2)
 g.players[0].cards=['scan','shuffle']
 g.catDeck=['skip','bomb','shield','reverse']
 catAction(g,0,'tool',{tool:'scan'})
 assert.deepEqual(modes.view(g,0).memo,['skip','bomb','shield'])
 assert.deepEqual(modes.view(g,1).memo,[])
 catAction(g,0,'tool',{tool:'shuffle'})
 assert.deepEqual(g.players[0].memo,[])
 g.catDeck=['shield','bomb']
 catAction(g,0,'draw')
 assert.equal(modes.view(g,0).catEvent.card,'shield')
 assert.equal(modes.view(g,1).catEvent.card,undefined)
 assert(!g.note.includes('Gỡ bom'))
})
test('Mèo Nổ · đặt bom kín ở đầu, giữa, cuối và chặn sai lượt',()=>{
 for(const position of [0,1,2]){
   const g=setupMode('cats',2)
   g.catDeck=['bomb','scan','shuffle']
   catAction(g,0,'draw')
   assert(g.placing)
   assert(!g.players[0].cards.includes('shield'))
   assert.throws(()=>catAction(g,0,'draw'))
   assert.throws(()=>catAction(g,1,'place',{position}))
   for(const invalid of [-1,0.5,3])assert.throws(()=>catAction(g,0,'place',{position:invalid}))
   catAction(g,0,'place',{position})
   assert.equal(g.catDeck[position],'bomb')
   assert.equal(g.turn,1)
   assert.deepEqual(modes.view(g,1).catEvent,{actor:0,type:'place'})
 }
})
test('Mèo Nổ · lá cuối là bom, hết giờ đặt lại và kết thúc ván',()=>{
 const g=setupMode('cats',2)
 g.catDeck=['bomb']
 g.players[1].cards=[]
 catAction(g,0,'draw')
 modes.action(g,{id:'0',action:'poll'},g.deadline)
 assert.deepEqual(g.catDeck,['bomb'])
 catAction(g,1,'draw')
 assert(g.players[1].out)
 assert.equal(g.winner,'P0')
 catAction(g,0,'start')
 assert(!g.placing&&g.players[1].cards.length===8)
})
test('Mèo Nổ · đảo chiều, bỏ lượt, soi khi còn hai lá và rút đáy',()=>{
 const g=setupMode('cats',3)
 g.catDeck=['bomb','bomb']
 g.players[0].cards=['reverse']
 g.players[2].cards=['skip']
 g.players[1].cards=['scan','bottom']
 catAction(g,0,'tool',{tool:'reverse'})
 catAction(g,2,'tool',{tool:'skip'})
 catAction(g,1,'tool',{tool:'scan'})
 assert.deepEqual(g.players[1].memo,['bomb','bomb'])
 catAction(g,1,'tool',{tool:'bottom'})
 assert(g.players[1].out)
 assert.equal(g.turn,0)
})

function loadHub(search=''){
 const vm=require('node:vm'),fs=require('node:fs')
 const hub=fs.readFileSync('public/hub.js','utf8')
 const els={rules:{innerHTML:'Uno rules'},bots:{value:3}},choice={h:{},p:{}}
 const buttons=Object.keys(modes.names).map(gameKey=>({dataset:{gameKey},setAttribute(k,v){this[k]=v}}))
 const document={body:{dataset:{}},title:'',querySelector(s){return s.endsWith('h2')?choice.h:choice.p},querySelectorAll(){return buttons}}
 const ctx=vm.createContext({URLSearchParams,location:{search},document,modes,$:id=>els[id],selectBots(n){this.lastBots=n},mode:null})
 vm.runInContext(hub,ctx)
 return {ctx,document,buttons,choice,els}
}
test('Liên kết chọn đúng trò, fallback an toàn và giữ luật theo trò',()=>{
 const links=Object.keys(modes.names).map(key=>['?game='+key,key,modes.names[key]+' · Board Game'])
 for(const [search,expected,title] of [...links,['?game=toString','uno','Board Game'],['','uno','Board Game']]){
   const {ctx,document,buttons,choice,els}=loadHub(search)
   assert.equal(ctx.mode,expected)
   assert.equal(document.body.dataset.game,expected)
   assert.equal(choice.h.textContent,modes.names[expected])
   assert.equal(document.title,title)
   assert.deepEqual(buttons.filter(b=>b['aria-pressed']).map(b=>b.dataset.gameKey),[expected])
   assert(els.rules.innerHTML.includes(expected==='uno'?'Uno rules':modes.names[expected]))
 }
})
test('Sảnh · tìm không dấu, lọc theo sức chứa, thể loại và trò yêu thích',()=>{
 const {ctx}=loadHub()
 const find=(...args)=>Array.from(ctx.findGames(...args))
 assert.deepEqual(find(' Ve Hinh ĐOÁN tu '),['paint'])
 assert.deepEqual(find('cờ tỷ phú'),['city'])
 assert.deepEqual(find('meo no'),['cats'])
 assert.deepEqual(find('gian diep'),['spy'])
 assert.deepEqual(find('sói',4),[])
 assert.deepEqual(find('',5,'Suy luận',new Set(['wolves','uno'])),['wolves'])
 assert.deepEqual(find('',3,'Suy luận'),['spy'])
 assert.deepEqual(find('',8,'Cờ bàn'),['city'])
 assert.deepEqual(find('',9,'Cờ bàn'),[])
 for(let n=2;n<=10;n++){
   assert.deepEqual(find('',n).sort(),Object.keys(modes.names).filter(k=>modes.min(k)<=n&&n<=modes.max(k)).sort())
 }
})
test('Về sảnh giữ đúng trò và bỏ mã phòng',()=>{
 const vm=require('node:vm'),fs=require('node:fs')
 const fn=fs.readFileSync('public/app.js','utf8').match(/function returnToLobby\(\)\{[\s\S]*?\n\}/)[0]
 const location={href:'https://game.example/?game=uno#ABC123'}
 vm.runInNewContext(fn+';returnToLobby()',{URL,location,mode:'wolves'})
 assert.equal(location.href,'https://game.example/?game=wolves')
})


test('Mèo Nổ đồng đội · kiểm tra đội, đổi đội, cộng sao và chơi lại',()=>{
 const g={mode:'cats',players:[],version:0}
 for(let i=0;i<4;i++){
   catAction(g,i,'join',{teams:i===0})
   if(i<3)assert.throws(()=>catAction(g,0,'start'))
 }
 assert.deepEqual(modes.view(g,0).players.map(p=>p.team),[0,1,0,1])
 catAction(g,0,'switchTeam')
 assert.throws(()=>catAction(g,0,'start'))
 catAction(g,1,'switchTeam')
 catAction(g,0,'start')
 assert.throws(()=>catAction(g,1,'switchTeam'))
 g.catDeck=['bomb','bomb','bomb']
 for(const p of g.players)p.cards=[]
 for(const i of [0,1,2])catAction(g,i,'draw')
 assert.equal(g.winner,'Đội Cam')
 assert.deepEqual(g.players.map(p=>p.wins||0),[1,0,0,1])
 catAction(g,0,'start')
 assert.equal(g.winner,null)
 assert.deepEqual(g.players.map(p=>p.team),[1,0,0,1])
})
test('Mèo Nổ đồng đội · đấu máy từ 2v2 đến 5v5',()=>{
 for(const bots of [3,5,7,9]){
   const g={mode:'cats',players:[],version:0}
   catAction(g,0,'join',{solo:true,teams:true,bots})
   catAction(g,0,'start')
   assert(modes.teamsReady(g))
   for(let i=0;!g.winner&&i<300;i++)modes.action(g,{action:'poll',id:'0'},g.deadline)
   assert.equal(g.players.filter(p=>p.wins).length,(bots+1)/2)
   assert.equal(new Set(g.players.filter(p=>!p.out).map(p=>p.team)).size,1)
 }
})
test('Ma Sói · chat đêm chỉ giữa sói sống, phiếu ngày chỉ công khai tổng',()=>{
 const g=setupMode('wolves',7)
 g.players.forEach((p,i)=>p.role=['wolf','wolf','guard','seer','villager','villager','villager'][i])
 const act=(i,action,target)=>modes.action(g,{id:String(i),action,target,text:'Tin riêng',round:1,day:g.day,phase:g.phase},100)
 act(0,'chat')
 assert.equal(modes.view(g,1).messages.length,1)
 assert.deepEqual(modes.view(g,3).messages,[])
 assert.throws(()=>act(4,'chat'))
 g.players[1].out=true
 assert.deepEqual(modes.view(g,1).messages,[])
 g.players[1].out=false
 for(const i of [0,1,2,3])act(i,'vote',6)
 assert.equal(g.phase,'day')
 assert.deepEqual(modes.view(g,0).messages,[])
 act(2,'vote',1)
 assert.equal(modes.view(g,3).voteCount,1)
 assert.equal(modes.view(g,3).voted,undefined)
})
test('Ma Sói · máy chỉ trả lời trong kênh hợp lệ và không làm thay đổi phiếu',()=>{
 const g={mode:'wolves',players:[],version:0}
 modes.action(g,{action:'join',id:'me',solo:true,bots:6})
 modes.action(g,{action:'start',id:'me'},0)
 g.players.forEach((p,i)=>p.role=['wolf','wolf','guard','seer','villager','villager','villager'][i])
 const talk=()=>modes.action(g,{id:'me',action:'chat',text:'Xin chào',round:1,day:1,phase:g.phase},1)
 talk()
 assert.deepEqual(modes.view(g,0).messages.map(m=>m.i),[0,1])
 assert.deepEqual(modes.view(g,2).messages,[])
 assert.deepEqual(g.votes,{})
 g.phase='day'
 talk()
 assert.equal(g.messages.length,2)
 assert.deepEqual(g.messages.map(m=>m.seq),[3,4])
})
test('Ma Sói · thống kê vai ban đầu và cộng dồn chiến thắng theo phe qua các ván',()=>{
 const g=setupMode('wolves',5)
 const act=(id,action,target)=>modes.action(g,{id:String(id),action,target,phase:g.phase,round:g.round,day:g.day},100)
 const assign=()=>g.players.forEach((p,i)=>p.role=['wolf','guard','seer','villager','villager'][i])
 assign()
 const first=modes.view(g,4)
 assert.deepEqual(first.sideWins,{wolf:0,village:0})
 assert.deepEqual(first.roleCounts,{wolf:1,guard:1,seer:1,villager:2})
 assert.equal(first.players[0].role,undefined)
 for(const i of [0,1,2])act(i,'vote',3)
 for(let i=0;i<5;i++)act(i,'vote',i===0?1:0)
 assert.deepEqual(modes.view(g,1).sideWins,{wolf:0,village:1})
 act(0,'start')
 assign()
 for(const i of [0,1,2])act(i,'vote',i===1?4:3)
 assert.deepEqual(modes.view(g,2).roleCounts,first.roleCounts)
 for(const i of [0,1,2,4])act(i,'vote',i===4?1:4)
 for(const i of [0,1,2])act(i,'vote',i===0?2:1)
 assert.equal(g.winner,'Phe sói')
 act(0,'poll')
 assert.deepEqual(modes.view(g,3).sideWins,{wolf:1,village:1})
 assert.deepEqual(modes.view(setupMode('wolves',10),0).roleCounts,{wolf:2,guard:1,seer:1,villager:6})
})

test('Mời nhanh · ẩn danh tính phiên, chỉ chủ phòng mời và người được mời nhận',async()=>{
 const call=async(n,action,data={})=>{
   let result
   await api({method:'POST',body:{id:String(n).repeat(32),action,...data}},
     {setHeader(){},end(s){result=JSON.parse(s)}})
   return result
 }
 const {code}=await call(1,'join',{mode:'cats',teams:true,name:'Chủ'})
 await call(2,'presence',{name:'Linh'})
 await call(3,'presence',{name:'Hoa'})
 await call(3,'join',{code})
 assert((await call(3,'online',{code})).error)
 const {online}=await call(1,'online',{code})
 assert.equal(online.length,1)
 assert.deepEqual(Object.keys(online[0]).sort(),['alias','name'])
 const target=online[0].alias
 assert((await call(3,'invite',{code,target})).error)
 assert.deepEqual(await call(1,'invite',{code,target}),{})
 assert((await call(1,'invite',{code,target})).error)
 const {invite}=await call(2,'presence')
 assert.equal(invite.code,code)
 assert.equal(invite.teams,true)
 assert.equal(invite.host,'Chủ')
 assert.equal(invite.mode,'cats')
 assert.deepEqual(await call(4,'presence'),{})
 assert.deepEqual(await call(2,'presence',{dismiss:invite.token}),{})
 await call(2,'offline')
 await call(4,'offline')
 assert.deepEqual((await call(1,'online',{code})).online,[])
 await call(3,'offline')
})
test('Mời nhanh · không chuyển lời mời sau khi phòng bắt đầu',async()=>{
 const run=require('./presence')()
 const room={players:[{id:'a',name:'Chủ'}],mode:'uno'}
 const store={read:async()=>room}
 const request=(action,id,extra={})=>run({action,id,code:'ABCDEF',...extra},store)
 await request('presence','b')
 const {online}=await request('online','a')
 await request('invite','a',{target:online[0].alias})
 room.turn=0
 assert.deepEqual(await request('presence','b'),{})
 await assert.rejects(request('online','a'))
})
test('Chat phòng chờ · chỉ thành viên, giới hạn nội dung, xóa khi bắt đầu cả ba game',async()=>{
 for(const mode of ['uno','cats','wolves']){
   let code
   async function request(i,action,text){
     let result
     await api({method:'POST',body:{id:String(i).repeat(32),name:'P'+i,code,mode,action,text}},
       {setHeader(){},end(s){result=JSON.parse(s)}})
     return result
   }
   code=(await request(1,'join')).code
   for(let i=2;i<=5;i++)await request(i,'join')
   assert((await request(6,'waitingChat','test')).error)
   assert((await request(2,'waitingChat','  ')).error)
   assert((await request(2,'waitingChat','a'.repeat(201))).error)
   await request(2,'waitingChat',' Xin chào ')
   const {waitingMessages}=await request(1,'poll')
   assert.deepEqual(waitingMessages,[{name:'P2',text:'Xin chào',seq:6}])
   const start=await request(1,'start')
   assert(!start.error)
   assert.equal(start.waitingMessages,undefined)
   assert((await request(1,'waitingChat','test')).error)
 }
})

function partyStep(g,i,action,data={}){
 const changed=modes.action(g,{action,id:String(i),round:g.round,version:g.version,cycle:g.board.cycle,page:g.board.page,...data},10)
 if(changed)g.version++
}
test('Nội gián · từ và phiếu riêng tư, bỏ phiếu đúng phe',()=>{
 assert.throws(()=>setupMode('spy',2))
 const g=setupMode('spy',4)
 const views=g.players.map((_,i)=>modes.view(g,i))
 assert.equal(new Set(views.map(v=>v.keyword)).size,2)
 assert.ok(views.every(v=>!('spy' in v)&&!('words' in v)))
 for(let i=0;i<4;i++)partyStep(g,i,'hint',{text:'Gợi ý số '+i})
 assert.throws(()=>partyStep(g,0,'accuse',{target:0}))
 for(let i=0;i<4;i++){
   partyStep(g,i,'accuse',{target:i===g.spy?(i+1)%4:g.spy})
   if(!i)assert.equal(modes.view(g,1).voted,undefined)
 }
 assert.equal(g.winner,'Dân thường')
 assert.equal(g.players[g.spy].wins,undefined)
})
test('Vẽ hình · kiểm soát bút, đáp án và lượt cũ',()=>{
 const g=setupMode('paint',2),strokes=[[1,4,200,120,320,120]]
 assert.equal(modes.view(g,1).keyword,undefined)
 assert.equal(modes.view(g,1).options,undefined)
 assert.equal(modes.view(g,0).options.length,3)
 assert.throws(()=>partyStep(g,1,'chooseWord',{target:1}))
 partyStep(g,0,'chooseWord',{target:1})
 assert.throws(()=>partyStep(g,1,'ink',{strokes}))
 assert.throws(()=>partyStep(g,0,'ink',{strokes:[[0,3,601,1]]}))
 partyStep(g,0,'ink',{strokes})
 assert.deepEqual(modes.view(g,1).board.strokes,strokes)
 partyStep(g,1,'guess',{text:g.word})
 assert.equal(g.turn,1)
 partyStep(g,1,'chooseWord',{target:0})
 assert.throws(()=>partyStep(g,0,'guess',{text:g.word,page:0}))
 partyStep(g,0,'guess',{text:g.word})
 assert.deepEqual(g.players.map(p=>p.score),[140,140])
 assert.ok(g.winner)
})
test('Cá ngựa · đá quân và về đích',()=>{
 const g=setupMode('horse',2)
 g.players[0].pawns=[27,61,61,61]
 g.players[1].pawns[0]=0
 g.board={die:1,moves:[0]}
 assert.throws(()=>partyStep(g,1,'move',{target:0}))
 partyStep(g,0,'move',{target:0})
 assert.equal(g.players[1].pawns[0],-1)
 g.turn=0;g.board={die:6,moves:[0]};g.players[0].pawns[0]=55
 partyStep(g,0,'move',{target:0})
 assert.equal(g.winner,'P0')
})
test('Tỉ phú · mua, nâng cấp và tính tài sản',()=>{
 const g=setupMode('city',2)
 g.players[0].pos=1
 for(const cost of [120,60]){
   g.board.offer=cost;g.turn=0
   partyStep(g,0,'buy')
 }
 assert.equal(g.players[0].cash,820)
 assert.equal(g.players[0].wealth,1000)
 assert.deepEqual(g.board.lots[1],{owner:0,level:1})
})
test('Bốn game · hết giờ, kết thúc và chơi lại với máy',()=>{
 for(const mode of ['horse','city','spy','paint']){
   const g={mode,players:[],version:0}
   modes.action(g,{action:'join',id:'0',solo:true,bots:mode==='paint'?1:3})
   modes.action(g,{action:'start',id:'0'},0)
   for(let n=0;n<10000&&!g.winner;n++)modes.action(g,{action:'poll',id:'0'},g.deadline)
   assert.ok(g.winner,mode)
   modes.action(g,{action:'start',id:'0'},0)
   assert.equal(g.round,2)
   assert.equal(g.winner,null)
 }
})
test('API · giới hạn ghế, vào bằng mã và bắt đầu cả bốn trò',async()=>{
 for(const mode of ['horse','city','spy','paint']){
   let code
   async function call(i,action){
     let result
     await api({method:'POST',body:{id:i.toString(16).repeat(32),name:'P'+i,action,code,mode,publicRoom:true}},
       {setHeader(){},end(s){result=JSON.parse(s)}})
     return result
   }
   code=(await call(0,'join')).code
   const max=modes.max(mode)
   for(let i=1;i<max;i++)assert.equal((await call(i,'join')).mode,mode)
   assert.ok((await call(max,'join')).error)
   assert.ok(!(await call(0,'list')).rooms.some(r=>r.code===code))
   assert.equal((await call(0,'start')).turn,0)
   const other=await call(1,'poll')
   assert.equal(other.me,1)
   assert.ok(!other.players.some(p=>p.id))
 }
})
test('Nội gián · hòa phiếu, thảo luận và chốt vòng phụ',()=>{
 const g=setupMode('spy',4)
 for(let i=0;i<4;i++)partyStep(g,i,'hint',{text:'Gợi ý '+i})
 partyStep(g,1,'discuss',{text:'Mình nghi ghế 3'})
 assert.equal(modes.view(g,2).board.chat.length,1)
 for(let i=0;i<4;i++)partyStep(g,i,'accuse',{target:(i+1)%2})
 assert.deepEqual(g.board.runoff,[0,1])
 assert.equal(modes.view(g,2).voteCount,0)
 assert.throws(()=>partyStep(g,2,'accuse',{target:1}))
 assert.throws(()=>partyStep(g,2,'accuse',{target:3,runoff:true}))
 for(let i=0;i<4;i++)partyStep(g,i,'accuse',{target:i===0?1:0,runoff:true})
 assert.ok(g.players[0].out)
 assert.equal(g.board.results[0].count,3)
})
test('Nội gián · giữ từ bí mật, chặn lặp gợi ý',()=>{
 const g=setupMode('spy',3)
 assert.equal(modes.view(g,0).solution,undefined)
 assert.throws(()=>partyStep(g,0,'hint',{text:modes.view(g,0).keyword}))
 partyStep(g,0,'hint',{text:'Rất quen thuộc'})
 assert.throws(()=>partyStep(g,1,'hint',{text:'rat quen thuoc'}))
})
test('Nội gián · kết quả theo phe tính cả người đã loại, cộng dồn qua ván',()=>{
 const g=setupMode('spy',4)
 g.spy=3
 function ballot(target){
   const alive=g.players.flatMap((p,i)=>p.out?[]:[i])
   for(const i of alive)partyStep(g,i,'hint',{text:'Ý '+i})
   for(const i of alive)partyStep(g,i,'accuse',{target:i===target?alive.find(j=>i!==j):target})
 }
 ballot(0)
 assert.equal(modes.view(g,0).won,undefined)
 ballot(3)
 const v=modes.view(g,0)
 assert.equal(v.won,true)
 assert.equal(modes.view(g,3).won,false)
 assert.deepEqual(v.spyWins,{civilian:1,spy:0})
 assert.deepEqual(v.board.ballots.map(b=>b.eliminated),[0,3])
 assert.equal(v.board.ballots[0].counts[0].count,3)
 assert.ok(!('votes' in v.board.ballots[0]))
 modes.action(g,{action:'start',id:'0'},0)
 assert.equal(g.board.ballots,undefined)
 g.spy=3
 ballot(0);ballot(1)
 assert.equal(modes.view(g,3).won,true)
 assert.equal(modes.view(g,2).won,false)
 assert.deepEqual(modes.view(g,0).spyWins,{civilian:1,spy:1})
 assert.deepEqual(g.players.map(p=>p.wins),[1,1,1,1])
})
test('Vẽ hình · nhiều người đoán đúng, gợi ý và điểm theo thời gian',()=>{
 const g=setupMode('paint',3)
 const word=g.options[0]
 const act=(id,action,t)=>modes.action(g,{action,id:String(id),page:0,round:1,text:word},t)
 act(2,'poll',12000)
 assert.equal(g.word,word)
 act(1,'guess',17000)
 assert.equal(g.players[1].score,110)
 assert.equal(g.board.page,0)
 assert.throws(()=>act(1,'guess',18000))
 assert.ok(!JSON.stringify(modes.view(g,2)).includes(word))
 act(2,'poll',32000)
 assert.equal(g.board.revealed,1)
 act(2,'poll',52000)
 assert.equal(g.board.revealed,2)
 act(2,'guess',62000)
 assert.equal(g.players[2].score,50)
 assert.equal(g.players[0].score,50)
 assert.equal(g.board.history[0].word,word)
 assert.equal(g.board.page,1)
})

function paintRoom(bots){
 const g={mode:'paint',version:0,players:[]}
 modes.action(g,{action:'join',id:'0',solo:true,bots})
 modes.action(g,{action:'start',id:'0'},0)
 return g
}
test('Vẽ với máy · 1–9 máy đổi lượt, hai vòng, không trùng tranh',()=>{
 for(let count=1;count<=9;count++){
   const g=paintRoom(count)
   assert.equal(g.players.length,count+1)
   for(let round=0;round<3;round++){
     if(round)modes.action(g,{action:'start',id:'0'},0)
     while(!g.winner){
       if(g.board.choosing)assert.equal(new Set(g.options).size,3)
       modes.action(g,{action:'poll',id:'0'},g.deadline)
     }
     const h=g.board.history
     assert.equal(h.length,2*(count+1))
     assert.equal(new Set(h.map(r=>r.word)).size,h.length)
     for(const half of [h.slice(0,count+1),h.slice(count+1)])
       assert.equal(new Set(half.map(r=>r.artist)).size,count+1)
   }
 }
})
test('Vẽ với máy · máy đoán tranh mẫu, không thưởng bảng trắng, cộng đúng 25 mỗi đáp án',()=>{
 const g=paintRoom(3)
 const poll=t=>modes.action(g,{action:'poll',id:'0'},t)
 const word=g.word,strokes=g.board.strokes
 for(let t=10000;t<30000;t+=500)poll(t)
 assert.equal(g.board.solved.length,2)
 assert.equal(g.players[1].score,50)
 poll(g.deadline)
 assert.equal(g.turn,0)
 g.options[0]=word
 modes.action(g,{action:'chooseWord',id:'0',page:1,round:1,target:0},60000)
 for(let t=70000;t<90000;t+=500)poll(t)
 assert.equal(g.players[0].score,0)
 modes.action(g,{action:'ink',id:'0',page:1,round:1,strokes},90000)
 for(let t=90500;t<110000&&g.turn===0;t+=500)poll(t)
 assert.equal(g.players[0].score,75)
 assert.equal(g.turn,2)
})

test('Kho vẽ · 500 đáp án không trùng kể cả khi gõ không dấu, ba mức và mười chủ đề',()=>{
 const {info,levels}=require('./public/paint-library')
 const words=Object.keys(info)
 assert.equal(words.length,500)
 const clean=w=>w.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/^(con|cai|chiec|ngoi|cay) +/,'').replace(/[^a-z0-9]/g,'')
 assert.equal(new Set(words.map(clean)).size,500)
 assert.equal(new Set(words.map(w=>info[w].topic)).size,10)
 const g=setupMode('paint',10)
 const seen=new Set()
 for(let i=0;i<10;i++){
   assert.deepEqual(g.options.map(w=>info[w].level),levels)
   for(const w of g.options){assert.ok(!seen.has(w));seen.add(w)}
   for(let k=0;k<2;k++)modes.action(g,{action:'poll',id:'0'},g.deadline)
 }
 assert.ok(g.winner)
})
test('Kho vẽ · 200 tranh khác nhau, nét nằm trong bảng, máy nhận ra mẫu gốc',()=>{
 const {templateWords}=require('./public/party')
 const signatures=new Set()
 assert.equal(templateWords.length,200)
 for(const word of templateWords){
   const g={mode:'paint',version:0,players:[],pictureHistory:templateWords.filter(w=>w!==word)}
   modes.action(g,{action:'join',id:'0',solo:true,bots:2})
   modes.action(g,{action:'start',id:'0'},0)
   assert.equal(g.word,word)
   const strokes=g.board.strokes
   signatures.add(JSON.stringify(strokes))
   assert.ok(strokes.length>0&&strokes.every(s=>s.length>=6&&s.length%2===0&&s.slice(2).every((v,j)=>Number.isInteger(v)&&v>=0&&v<=(j%2?360:600))),word)
   g.guessers[0].at=15000
   modes.action(g,{action:'poll',id:'0'},15000)
   assert.equal(g.board.solved.length,1,word)
 }
 assert.equal(signatures.size,200)
})

function artRoom(config={}){
 const g={mode:'paint',players:[],version:0}
 const act=(id,action,data={},t=0)=>modes.action(g,{id:String(id),action,round:g.round,page:g.board?.page,...data},t)
 act(0,'join',{name:'A'})
 const settings={bots:0,seconds:30,rounds:2,level:'',topic:'',...config}
 act(0,'paintSettings',settings)
 return {g,act,settings}
}
test('Phòng vẽ · cấu hình chủ phòng, ưu tiên ghế người thật và chơi lại',()=>{
 const {g,act,settings}=artRoom({bots:9,level:'Dễ'})
 act(1,'join',{name:'B'})
 assert.equal(g.config.bots,8)
 assert.throws(()=>act(1,'paintSettings',{...settings,bots:0}))
 assert.throws(()=>act(0,'paintSettings',{...settings,bots:1,words:'hoa, táo, chuối'}))
 act(0,'start')
 assert.equal(g.players.length,10)
 assert.equal(g.board.total,20)
 assert.ok(g.options.every(w=>require('./public/paint-library').info[w].level==='Dễ'))
 assert.throws(()=>act(0,'paintSettings',settings))
 while(!g.winner)act(0,'poll',{},g.deadline)
 assert.equal(g.gallery.length,20)
 act(0,'start')
 assert.equal(g.players.length,10)
 assert.equal(g.gallery.length,0)
})
test('Vẽ hình · từ riêng, cảm xúc, thưởng tốc độ và chuỗi, thư viện cuối ván',()=>{
 const {g,act}=artRoom({words:'vầng trăng, hồ sen, cây bút'})
 act(1,'join',{name:'B'})
 assert.equal(modes.view(g,1).custom,undefined)
 act(0,'start')
 const strokes=[[1,6,2,3,30,90]]
 for(let i=0;i<4;i++){
   const artist=i%2,other=1-artist,t=2000*i
   act(artist,'chooseWord',{target:0},t)
   assert.equal(g.deadline,t+30000)
   assert.equal(modes.view(g,other).keyword,undefined)
   act(artist,'ink',{strokes},t)
   act(other,'react',{emoji:'🔥'},t)
   assert.throws(()=>act(other,'react',{emoji:'🔥'},t+1))
   assert.equal(modes.view(g,other).gallery,undefined)
   act(other,'guess',{text:g.word},t+1000)
   assert.equal(g.board.history[i].solved[0].points,i<2?84:94)
 }
 assert.equal(g.board.reactions.length,4)
 assert.deepEqual(modes.view(g,1).gallery,[strokes,strokes,strokes,strokes])
 assert.equal(g.players[1].score,228)
})

test('Cá ngựa · vị trí xuất phát đối diện, đường riêng, không vượt đích',()=>{
 const party=require('./public/party')
 const g=setupMode('horse',2)
 assert.equal(party.square(1,0,2),28)
 g.players[0].pawns=[54,58,-1,61]
 g.players[1].pawns=[56,57,-1,-1]
 g.board.die=3
 assert.deepEqual(party.raceOption(g,0,0),{i:0,j:0,from:54,to:57,die:3})
 assert.equal(party.raceOption(g,0,1).to,party.finish)
 assert.equal(party.raceOption(g,0,2),undefined)
 g.board.die=4
 assert.equal(party.raceOption(g,0,1),undefined)
 assert.equal(party.raceOption(g,0,0),undefined)
 g.board.die=6
 assert.equal(party.raceOption(g,0,2).to,0)
})
test('Cá ngựa · máy ưu tiên đá quân, tung 6 giữ lượt',()=>{
 const g=setupMode('horse',4)
 g.players[0].pawns=[8,4,-1,-1]
 g.players[1].pawns[0]=0
 Object.assign(g.board,{die:6,moves:[0,1,2,3]})
 modes.action(g,{action:'poll',id:'0'},g.deadline)
 assert.equal(g.turn,0)
 assert.equal(g.players[0].kicks,1)
 assert.equal(g.players[1].pawns[0],-1)
 assert.equal(g.board.event.j,0)
 assert.equal(g.board.log.length,1)
})
test('Cá ngựa · đi đủ sáu ô chuồng, ô 5 chưa thắng',()=>{
 const g=setupMode('horse',4)
 g.players[0].pawns=[55,61,61,61]
 for(let k=1;k<=6;k++){
   g.turn=0
   Object.assign(g.board,{die:1,moves:[0]})
   partyStep(g,0,'move',{target:0})
   assert.equal(g.players[0].pawns[0],55+k)
   assert.equal(!!g.winner,k===6)
 }
})

test('Cá ngựa · không vượt đối thủ, vẫn đá khi vừa đủ bước ở mọi màu',()=>{
 const {raceOption,trackLength,square}=require('./public/party')
 for(const n of [2,3,4]){
   const g=setupMode('horse',n)
   for(let i=0;i<n;i++){
     const other=(i+1)%n
     g.players[i].pawns[0]=12
     const offset=(square(i,14,n)-square(other,0,n)+trackLength)%trackLength
     g.players[other].pawns[0]=offset
     g.board.die=4
     assert.equal(raceOption(g,i,0),undefined)
     g.board.die=2
     assert.equal(raceOption(g,i,0).hit.i,other)
     g.players[i].pawns[0]=g.players[other].pawns[0]=-1
   }
 }
})
test('Cá ngựa · chặn ở cửa chuồng, máy bỏ qua đường bị chặn',()=>{
 const g=setupMode('horse',4)
 g.players[0].pawns=[54,12,-1,-1]
 g.players[1].pawns[0]=41
 Object.assign(g.board,{die:3,moves:[0,1]})
 assert.throws(()=>partyStep(g,0,'move',{target:0}),/chặn/)
 modes.action(g,{action:'poll',id:'0'},g.deadline)
 assert.deepEqual(g.players[0].pawns,[54,15,-1,-1])
})

test('Tỉ phú · qua Bến cập nhật tài sản ngay khi đang chờ mua',t=>{
 t.mock.method(require('node:crypto'),'randomInt',()=>1)
 const g=setupMode('city',2)
 g.players[0].pos=31
 partyStep(g,0,'roll')
 assert.equal(g.board.offer,120)
 assert.equal(g.players[0].wealth,1350)
 assert.deepEqual(g.board.changes,[350,0])
 partyStep(g,0,'buy')
 assert.equal(g.players[0].cash,1230)
 assert.equal(g.players[0].wealth,1350)
})
test('Tỉ phú · hai ô thuế, thu tiền thuê cao ốc và phá sản',t=>{
 t.mock.method(require('node:crypto'),'randomInt',()=>0)
 for(const [pos,fee] of [[7,80],[17,120]]){
   const g=setupMode('city',2)
   g.players[0].pos=pos
   partyStep(g,0,'roll')
   assert.equal(g.players[0].cash,1000)
   partyStep(g,0,'resolveStop')
   assert.equal(g.players[0].cash,1000-fee)
   assert.equal(g.players[1].cash,1000)
   assert.equal(g.turn,1)
 }
 for(const cash of [10,100,1000]){
   const g=setupMode('city',2)
   g.players[0].cash=cash
   g.board.lots[1]={owner:1,level:2}
   g.board.lots[2]={owner:0,level:0}
   partyStep(g,0,'roll')
   partyStep(g,0,'resolveStop')
   if(cash<144)partyStep(g,0,'debtSell',{target:2})
   const funds=cash+(cash<144?70:0)
   assert.equal(g.players[1].cash,1000+Math.min(funds,144))
   assert.equal(g.players[0].cash,Math.max(funds-144,0))
   assert.equal(g.players[0].out,funds<144)
   if(cash<144)assert.equal(g.board.lots[2],undefined)
 }
})

test('Cá ngựa · ngựa nhà chặn cả đường đi và ô đến, kể cả trong chuồng',()=>{
 const {raceOption,finish}=require('./public/party')
 const g=setupMode('horse',4)
 for(let i=0;i<4;i++){
   for(const player of g.players)player.pawns=[-1,-1,-1,-1]
   for(let from=0;from<finish;from++){
     for(let die=1;die<=6&&from+die<=finish;die++){
       g.board.die=die
       g.players[i].pawns=[from,-1,finish,finish]
       assert.equal(raceOption(g,i,0).to,from+die)
       for(let block=from+1;block<=from+die&&block<finish;block++){
         g.players[i].pawns[1]=block
         assert.equal(raceOption(g,i,0),undefined)
       }
     }
   }
   g.players[i].pawns=[-1,0,-1,-1]
   for(const die of [1,6]){
     g.board.die=die
     assert.equal(raceOption(g,i,0),undefined)
   }
 }
})
test('Cá ngựa · không vượt ngựa nhà để đá đối thủ, kể cả khi máy tự đi',()=>{
 const g=setupMode('horse',4)
 g.players[0].pawns=[10,12,-1,-1]
 g.players[1].pawns[0]=0
 Object.assign(g.board,{die:4,moves:[0,1]})
 assert.throws(()=>partyStep(g,0,'move',{target:0}),/chặn/)
 modes.action(g,{action:'poll',id:'0'},g.deadline)
 assert.deepEqual(g.players[0].pawns,[10,12,-1,-1])
 assert.equal(g.players[1].pawns[0],0)
 assert.equal(g.turn,1)
})

test('Tỉ phú · thẻ thưởng phạt áp dụng một lần, không chào mua ô thẻ',t=>{
 let card=0
 t.mock.method(require('node:crypto'),'randomInt',n=>n===5?card:0)
 for(const [pos,index,delta] of [[2,0,250],[2,4,-120],[12,1,120],[12,3,-150],[29,1,180]]){
   const g=setupMode('city',2)
   card=index
   g.players[0].pos=pos
   partyStep(g,0,'roll')
   assert.deepEqual(g.board.draw,{k:pos+1})
   assert.equal(g.board.card,null)
   assert.throws(()=>partyStep(g,0,'acceptEvent'))
   assert.throws(()=>partyStep(g,1,'drawEvent'))
   partyStep(g,0,'drawEvent')
   assert.equal(g.board.draw.card.delta,delta)
   assert.equal(g.players[0].cash,1000)
   assert.equal(g.players[0].stats.luck,0)
   assert.throws(()=>partyStep(g,0,'drawEvent'))
   partyStep(g,0,'acceptEvent',{delta:99999})
   assert.throws(()=>partyStep(g,0,'acceptEvent'))
   assert.equal(g.board.draw,undefined)
   assert.equal(g.board.card.delta,delta)
   assert.equal(g.players[0].wealth,1000+delta)
   assert(!g.board.offer)
   assert.equal(g.turn,1)
   partyStep(g,1,'roll')
   assert.equal(g.board.card,null)
   assert.equal(g.players[0].cash,1000+delta)
 }
})
test('Tỉ phú · dừng tại Nhà tù nghỉ đúng một lượt, đi qua không bị giữ',t=>{
 t.mock.method(require('node:crypto'),'randomInt',()=>1)
 const g=setupMode('city',2)
 g.players[0].pos=8
 g.players[1].pos=9
 partyStep(g,0,'roll')
 partyStep(g,0,'resolveStop')
 assert.equal(modes.view(g,1).players[0].jailed,true)
 partyStep(g,1,'roll')
 assert.equal(g.players[1].jailed,false)
 partyStep(g,1,'buy')
 assert.throws(()=>partyStep(g,0,'roll'))
 partyStep(g,0,'release')
 assert.equal(g.players[0].pos,10)
 assert.equal(g.players[0].jailed,false)
 assert.equal(g.turn,1)
})

test('Tỉ phú · trả phí ra tù, tung ngay và mua bằng số tiền còn lại',t=>{
 t.mock.method(require('node:crypto'),'randomInt',()=>0)
 const g=setupMode('city',2)
 const p=g.players[0]
 assert.throws(()=>partyStep(g,0,'bail'))
 Object.assign(p,{jailed:true,pos:10,cash:99})
 assert.throws(()=>partyStep(g,0,'bail'))
 assert.equal(p.jailed,true)
 p.cash=420
 partyStep(g,0,'bail')
 assert.equal(p.jailed,false)
 assert.equal(p.pos,11)
 assert.equal(g.board.bailed,true)
 assert.equal(g.board.rolled,true)
 assert.deepEqual(g.board.changes,[-100,0])
 assert.equal(g.board.offer,320)
 assert.throws(()=>partyStep(g,0,'bail'))
 partyStep(g,0,'buy')
 assert.equal(p.cash,0)
 assert.equal(p.wealth,320)
 assert.equal(g.board.bailed,false)
 assert.equal(g.turn,1)
})

test('Tỉ phú · đấu giá đúng thứ tự, loại người rút, tính tiền một lần và trả lượt sau khi chốt',t=>{
 t.mock.method(require('node:crypto'),'randomInt',()=>0)
 const g=setupMode('city',4)
 g.players[1].out=true
 g.players[2].jailed=true
 partyStep(g,0,'roll')
 partyStep(g,0,'pass')
 assert.equal(g.turn,2)
 assert.equal(g.deadline,12010)
 assert.deepEqual(modes.view(g,0).board.auction,{k:1,leader:null,price:0,next:60,eligible:[0,2,3]})
 assert.throws(()=>partyStep(g,0,'bid'))
 assert.throws(()=>partyStep(g,2,'release'))
 assert.throws(()=>partyStep(g,2,'roll'))
 partyStep(g,2,'bid',{price:1})
 assert.equal(g.board.auction.price,60)
 assert.equal(g.players[2].cash,1000)
 assert.equal(g.board.auction.next,72)
 assert.equal(g.turn,3)
 partyStep(g,3,'withdraw')
 assert.equal(g.turn,0)
 partyStep(g,0,'bid')
 assert.equal(g.turn,2)
 partyStep(g,2,'bid')
 assert.equal(g.turn,0)
 partyStep(g,0,'withdraw')
 assert.equal(g.board.auction,undefined)
 assert.deepEqual(g.board.auctionResult,{k:1,winner:2,price:84})
 assert.deepEqual(g.board.lots[1],{owner:2,level:0,paid:84})
 assert.deepEqual(g.board.changes,[0,0,-84,0])
 assert.equal(g.players[2].wealth,1036)
 assert.equal(g.board.last,0)
 assert.equal(g.turn,2)
 assert.equal(g.players[2].jailed,true)
 partyStep(g,2,'release')
 assert.equal(g.board.auctionResult,null)
 assert.equal(g.turn,3)
 assert.equal(g.players[2].cash,916)
})

test('Tỉ phú · không ai trả giá, hết giờ và từ chối nâng cấp',t=>{
 t.mock.method(require('node:crypto'),'randomInt',()=>0)
 const g=setupMode('city',3)
 g.players[1].cash=59
 partyStep(g,0,'roll')
 const timeout=()=>modes.action(g,{action:'poll',id:'0'},g.deadline)
 timeout()
 assert.equal(g.turn,2)
 assert.equal(modes.action(g,{action:'poll',id:'0'},g.deadline-1),false)
 timeout()
 assert.equal(g.turn,0)
 timeout()
 assert.deepEqual(g.board.auctionResult,{k:1,winner:null,price:0})
 assert.equal(g.turn,1)
 assert.deepEqual(g.board.lots,{})
 g.board.lots[1]={owner:1,level:0}
 g.players[1].cash=60
 partyStep(g,1,'roll')
 partyStep(g,1,'pass')
 assert.equal(g.board.auction,undefined)
 assert.equal(g.board.lots[1].level,0)
 assert.equal(g.turn,2)
})

test('Tỉ phú · máy đấu giá, tự chốt khi đối thủ hết vốn, tính giải sau phiên cuối',t=>{
 t.mock.method(require('node:crypto'),'randomInt',()=>0)
 const g=setupMode('city',3)
 g.turn=2
 g.board.cycle=20
 g.players[0].bot=true
 g.players[1].cash=72
 partyStep(g,2,'roll')
 partyStep(g,2,'pass')
 assert.equal(g.winner,null)
 assert.equal(g.turn,0)
 assert.equal(g.deadline,1660)
 modes.action(g,{action:'poll',id:'2'},g.deadline)
 assert.equal(g.board.auction.leader,0)
 assert.equal(g.turn,1)
 partyStep(g,1,'bid')
 partyStep(g,2,'withdraw')
 modes.action(g,{action:'poll',id:'2'},g.deadline)
 assert.equal(g.board.auctionResult.winner,0)
 assert.equal(g.players[0].cash,916)
 assert.equal(g.players[1].cash,72)
 assert.equal(g.winner,'P0')
 assert.equal(g.deadline,null)
})

test('Tỉ phú · 8 linh vật và các cấp nhà nằm gọn trong ô 3D',async()=>{
 const T=await import('three')
 const {cityModels}=await import('./public/city-models.mjs')
 const models=cityModels(T)
 function fits(model){
   const bounds=new T.Box3().setFromObject(model)
   assert(!bounds.isEmpty())
   for(const axis of ['x','z']){
     assert(bounds.min[axis]>=-.5&&bounds.max[axis]<=.5)
   }
   assert(bounds.min.y>=-.03&&bounds.max.y<=1)
   return bounds.max.y
 }
 for(let i=0;i<8;i++)fits(models.pawn(i,'#54aadd'))
 for(let k=0;k<32;k++){
   if(require('./public/city-rules').special[k]){fits(models.special(k));continue}
   fits(models.empty(k))
   const h=[0,1,2,3,4].map(level=>fits(models.building(level,'#54aadd',k)))
   assert(h.every((y,i)=>!i||y>h[i-1]))
 }
})

test('Tỉ phú · chế độ phòng công khai, mời nhanh và chia bài riêng trong phòng đội',async()=>{
 let code
 const call=async(i,action,data={})=>{
   let result
   await api({method:'POST',body:{id:String(i).repeat(32),action,name:'P'+i,code,...data}},
     {setHeader(){},end(s){result=JSON.parse(s)}})
   return result
 }
 code=(await call(1,'join',{mode:'city',style:'teams',publicRoom:true})).code
 const listing=(await call(2,'list')).rooms.find(r=>r.code===code)
 assert.equal(listing.style,'teams')
 assert.equal(listing.mode,'city')
 await call(2,'presence')
 const target=(await call(1,'online')).online.find(p=>p.name==='P2').alias
 await call(1,'invite',{target})
 assert.equal((await call(2,'presence')).invite.style,'teams')
 await call(2,'offline')
 await call(2,'join',{style:'quick'})
 await call(3,'join')
 assert.match((await call(1,'start')).error,/4, 6 hoặc 8/)
 await call(4,'join')
 const host=await call(1,'start')
 assert.equal(host.board.style,'teams')
 assert.equal(host.skills.length,2)
 assert.equal(host.players[1].skills,undefined)
 assert.deepEqual(host.board.history,[[1000,1000,1000,1000]])
 const roll={round:host.round,version:host.version,skill:'gold',target:1}
 assert.equal((await call(1,'skill',roll)).board.offer,120)
 assert.ok((await call(1,'skill',roll)).error)
 const next=await call(2,'poll')
 assert.equal(next.skills.length,2)
 assert.equal(next.players[0].skillCount,1)
 assert.equal(next.players[0].skills,undefined)
 assert.equal((await call(2,'list')).rooms.some(r=>r.code===code),false)
})
