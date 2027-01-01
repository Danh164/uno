const test=require('node:test')
const assert=require('node:assert/strict')
const {action,view}=require('./public/modes')

function move(g,op,data={},now=100,id=g.turn){
 const changed=action(g,{action:op,id:String(id),version:g.version,...data},now)
 if(changed)g.version++
}
function setup(n=3,teams=false){
 const g={mode:'cats',players:[],version:0}
 for(let i=0;i<n;i++)move(g,'join',{name:'P'+i,teams},0,i)
 move(g,'start',{},0,0)
 return g
}
function tool(g,tool,target){move(g,'tool',{tool,target})}
function timeout(g){move(g,'poll',{},g.deadline,0)}

test('Mèo Nổ · hai lá mới nằm trong bộ bài chung, số lượng lá và tay khởi đầu không đổi',()=>{
 for(let n=2;n<=10;n++){
   const g=setup(n)
   const all=g.catDeck.concat(...g.players.map(p=>p.cards))
   assert(all.includes('attack')&&all.includes('steal'))
   assert.equal(all.filter(k=>!['bomb','shield'].includes(k)).length,46*Math.ceil(n/5))
   assert.equal(view(g,0).catLast,null)
   assert.equal(view(g,0).catTurns,1)
   assert.equal(view(g,0).catAttacked,false)
 }
})

test('Mèo Nổ · Tấn công cộng dồn cả lượt cuối, bỏ lượt và đảo chiều chỉ trừ một lượt',()=>{
 const g=setup(4)
 g.players[0].cards=['attack']
 g.players[1].cards=['skip','attack']
 g.players[2].cards=['reverse','bottom']
 g.players[3].out=true
 g.catDeck=['skip','bomb','bomb','scan']
 tool(g,'attack')
 assert.deepEqual(view(g,3).catEvent,{actor:0,type:'attack',target:1,turns:2})
 assert.equal(view(g,1).players[0].attacks,1)
 const deadline=g.deadline
 move(g,'tool',{tool:'skip'},1000)
 assert.equal(g.turn,1)
 assert.equal(g.catTurns,1)
 assert.equal(g.catAttacked,true)
 assert(g.deadline>deadline)
 move(g,'tool',{tool:'attack'},1200)
 assert.equal(g.turn,2)
 assert.equal(g.catTurns,3)
 move(g,'tool',{tool:'reverse'},1300)
 assert.equal(g.catDir,-1)
 assert.equal(g.turn,2)
 assert.equal(g.catTurns,2)
 move(g,'tool',{tool:'bottom'},1400)
 assert.equal(g.catTurns,1)
 assert.equal(g.turn,2)
 assert.equal(view(g,1).catLast,'bottom')
 assert.equal(view(g,1).catEvent.card,undefined)
 move(g,'draw',{},1500)
 assert.equal(g.turn,1)
 assert.equal(g.catAttacked,false)
 assert.equal(g.catTurns,1)
 assert.equal(view(g,0).players[2].draws,2)
 assert.equal(view(g,0).catLast,'bottom')
})

test('Mèo Nổ · đặt bom mới hoàn tất lượt bị tấn công, người bị loại không chuyển lượt nợ',()=>{
 const g=setup(4)
 g.catDir=-1
 g.players[0].cards=['attack']
 g.players[3].out=true
 g.players[2].cards=['attack']
 g.players[1].cards=['shield']
 g.catDeck=['bomb','bomb']
 tool(g,'attack')
 assert.equal(g.turn,2)
 tool(g,'attack')
 assert.equal(g.turn,1)
 assert.equal(g.catTurns,4)
 timeout(g)
 assert(g.placing)
 assert.equal(g.catTurns,4)
 assert.equal(view(g,0).catLast,'shield')
 assert.throws(()=>tool(g,'attack'))
 timeout(g)
 assert.equal(g.turn,1)
 assert.equal(g.catTurns,3)
 assert.deepEqual(view(g,0).catEvent,{actor:1,type:'place'})
 timeout(g)
 assert(g.players[1].out)
 assert.equal(g.turn,0)
 assert.equal(g.catTurns,1)
 assert.equal(g.catAttacked,false)
 assert.equal(view(g,0).players[1].draws,2)
})

test('Mèo Nổ · Chôm bài chỉ cho hai bên biết lá nào, không mất lượt hay kết quả soi',()=>{
 const g=setup(4,true)
 g.players[0].cards=['scan','steal']
 g.players[1].cards=['shield']
 g.catDeck=['attack','bomb','steal','bomb','bomb']
 tool(g,'scan')
 const memo=[...g.players[0].memo],deadline=g.deadline
 tool(g,'steal',1)
 assert.equal(g.turn,0)
 assert.equal(g.deadline,deadline)
 assert.deepEqual(g.players[0].cards,['shield'])
 assert.deepEqual(g.players[1].cards,[])
 assert.deepEqual(view(g,0).memo,memo)
 for(const me of [0,1])assert.equal(view(g,me).catEvent.card,'shield')
 for(const me of [2,3]){
   const v=view(g,me)
   assert.deepEqual(v.catEvent,{actor:0,type:'steal',target:1})
   assert.equal(v.catLast,'steal')
   assert(!v.note.includes('Gỡ bom'))
   assert.equal(v.players[1].count,0)
   assert.equal(v.players[0].steals,1)
   assert.equal(v.players[0].toolsUsed,2)
   assert.deepEqual(v.memo,[])
 }
})

test('Mèo Nổ · chặn chôm sai mục tiêu, sai lượt hoặc gửi trùng, không mất lá',()=>{
 const g=setup(6,true)
 g.players[0].cards=['steal']
 g.players[1].cards=[]
 g.players[3].out=true
 const before=structuredClone(g)
 for(const target of [0,1,2,3,-1,6,1.5,undefined,null,'5']){
   assert.throws(()=>tool(g,'steal',target))
 }
 assert.throws(()=>move(g,'tool',{tool:'steal',target:5},100,1))
 assert.throws(()=>move(g,'tool',{tool:'steal',target:5,version:g.version-1}))
 assert.deepEqual(g,before)
 tool(g,'steal',5)
 assert.equal(g.players[5].cards.length,7)
})

test('Mèo Nổ · máy phản công, không tấn công đồng đội và chỉ chôm của đối thủ',()=>{
 const g=setup(4,true)
 g.players[0].cards=['attack']
 g.players[1].bot=true
 g.players[1].cards=['attack']
 tool(g,'attack')
 timeout(g)
 assert.deepEqual(g.catEvent,{type:'attack',actor:1,target:2,turns:4})
 g.players[2].bot=true
 g.players[2].cards=['attack','steal']
 g.players[3].out=true
 g.players[1].cards=['shield']
 g.catDeck=['skip','bomb','bomb']
 timeout(g)
 assert.deepEqual(g.catEvent,{type:'steal',actor:2,target:1,card:'shield'})
 assert.equal(g.turn,2)
 timeout(g)
 assert.equal(g.catEvent.type,'draw')
 assert.equal(g.catTurns,3)
})

test('Mèo Nổ · phòng đang chơi từ bản cũ vẫn hoạt động, chơi lại xóa thống kê ván trước',()=>{
 const g=setup(2)
 for(const key of ['catAttacked','catTurns','catLast'])delete g[key]
 for(const p of g.players)for(const key of ['draws','attacks','steals'])delete p[key]
 assert.equal(view(g,0).catTurns,1)
 g.players[0].cards=['attack']
 g.players[1].cards=[]
 g.catDeck=['bomb']
 tool(g,'attack')
 move(g,'draw')
 assert.equal(g.winner,'P0')
 assert.equal(view(g,0).players[1].draws,1)
 move(g,'start',{},200,0)
 assert.equal(g.catLast,null)
 assert.equal(g.catAttacked,false)
 assert.equal(g.catTurns,1)
 for(const p of g.players)assert.equal(p.draws+p.steals+p.attacks,0)
})
