const test=require('node:test')
const assert=require('node:assert/strict')
const land=require('./public/city-estate')
const city=require('./public/city-rules')

function game(){
 const g={turn:0,board:{cycle:1},deadline:20000,players:[{name:'An'},{name:'Bình'},{name:'Chi'}]}
 city.start(g)
 g.board.lots={1:{owner:0,level:0},2:{owner:1,level:1}}
 return g
}
function step(g,action,data={},time=1000){
 city.business(g,{action,...data},time,()=>assert.fail('Ván chưa kết thúc'))
}
function reject(g,action,data){
 const state=structuredClone(g)
 assert.throws(()=>step(g,action,data),e=>e.client===true)
 assert.deepEqual(g,state)
}

test('Địa ốc · sáu nhóm phủ đúng các ô có thể mua, đủ nhóm tăng tiền thuê',()=>{
 const g=game()
 assert.deepEqual(land.groups.flat().sort((a,b)=>a-b),city.properties)
 assert.equal(new Set(land.colors).size,land.groups.length)
 assert.equal(land.group(3).length,0)
 assert.equal(land.color(1),land.color(4))
 assert.deepEqual(land.levels.map((_,n)=>land.rent(g,1,n)),[42,84,144,210,336])
 g.board.lots[4]={owner:0,level:1}
 assert(!land.complete(g,1))
 g.board.lots[2].owner=0
 assert(land.complete(g,1))
 assert.equal(land.rent(g,1,0),63)
 step(g,'mortgage',{target:2})
 assert.equal(land.rent(g,1,0),42)
 assert.equal(land.rent(g,2,1),0)
 assert.equal(land.rent(g,2,4),0)
})

test('Địa ốc · giá trị tính hạng, vốn mua thật, chi phí tăng cấp và biến động thị trường',()=>{
 const g=game(),lot=g.board.lots[1]
 lot.paid=60
 g.board.event={id:'boom'}
 assert.equal(land.value(g,1,lot),156)
 assert.equal(land.investment(1,lot),60)
 g.board.event={id:'slump'}
 assert.equal(land.rent(g,1,0),21)
 assert.equal(land.rent(g,4,0),32)
 g.board.event={id:'tour'}
 assert.equal(land.rent(g,6,0),154)
 assert.equal(land.rent(g,1,0),42)
 g.board.event={id:'inflation'}
 assert.equal(land.cost(g,1),120)
 assert.equal(land.cost(g,1,lot),90)
 land.upgrade(lot,1,90)
 land.upgrade(lot,1,0)
 assert.equal(land.investment(1,lot),150)
 assert.equal(land.value(g,1,lot),240)
 land.downgrade(lot,1)
 assert.equal(land.investment(1,lot),150)
 land.downgrade(lot,1)
 assert.equal(land.investment(1,lot),60)
 for(let i=0;i<4;i++)land.upgrade(lot,1)
 assert.equal(land.investment(1,lot),300)
 assert.throws(()=>land.upgrade(lot,1))
})

test('Địa ốc · một giao dịch mỗi lượt, không cộng tiền vay vào tài sản ròng',()=>{
 const g=game()
 reject(g,'mortgage',{target:2})
 reject(g,'mortgage',{target:3})
 reject(g,'redeem',{target:1})
 step(g,'mortgage',{target:1})
 assert.equal(g.board.lots[1].mortgage,60)
 assert.equal(g.players[0].cash,1060)
 assert.equal(g.players[0].wealth,1114)
 assert.deepEqual(g.board.changes,[60,0,0])
 assert.equal(g.turn,0)
 assert.equal(g.deadline,20000)
 reject(g,'redeem',{target:1})
 g.board.managed=false
 reject(g,'sell',{target:1})
 reject(g,'mortgage',{target:1})
 reject(g,'trade',{target:2,give:1,amount:110})
 g.players[0].cash=65
 reject(g,'redeem',{target:1})
 g.players[0].cash=1060
 step(g,'redeem',{target:1})
 assert.equal(g.players[0].cash,994)
 assert.equal(g.players[0].wealth,1114)
 assert.equal(land.rent(g,1,0),42)
 assert.equal(g.board.lots[1].mortgage,undefined)
})

test('Địa ốc · bán từng cấp trước khi bán đất, thu đúng một nửa giá',()=>{
 const g=game()
 land.upgrade(g.board.lots[1],1)
 step(g,'sell',{target:1})
 assert.equal(g.players[0].cash,1030)
 assert.equal(g.board.lots[1].level,0)
 g.board.managed=false
 step(g,'sell',{target:1})
 assert.equal(g.players[0].cash,1090)
 assert.equal(g.board.lots[1],undefined)
})

test('Địa ốc · tự bán công trình trước để trả thuê, giữ nhóm đất và bỏ qua tài sản thế chấp',()=>{
 const g=game()
 g.players[0].cash=50
 g.board.lots[2].level=0
 g.board.lots[4]={owner:0,level:1}
 step(g,'skill',{skill:'gold',target:2})
 step(g,'resolveStop')
 assert.equal(g.players[0].cash,1)
 assert.equal(g.board.lots[4].level,1)
 assert.equal(g.players[1].cash,1049)
 g.board.lots[2]={owner:0,level:0}
 g.board.lots[6]={owner:0,level:0}
 g.board.lots[7]={owner:0,level:2,mortgage:240}
 g.players[0].cash=-46
 assert.equal(land.liquidate(g,0),155)
 assert.equal(g.board.lots[4].level,0)
 assert.equal(g.board.lots[6],undefined)
 assert(land.complete(g,1))
 g.players[0].cash=-1000
 assert.equal(land.liquidate(g,0),220)
 assert.equal(g.players[0].cash,-780)
 assert.equal(g.board.lots[7].level,2)
 assert.match(g.note,/Bán tài sản/)
})

test('Địa ốc · hết giờ trả thuê tự bán một cấp và chỉ chuyển đúng khoản thuê',()=>{
 const g=game()
 g.players[0].cash=25
 land.upgrade(g.board.lots[1],1)
 g.board.lots[2].level=0
 step(g,'skill',{skill:'gold',target:2})
 step(g,'resolveStop')
 assert.equal(g.board.debt.fee,49)
 assert.equal(g.players[0].cash,25)
 assert.equal(g.players[1].cash,1000)
 step(g,'poll',{},g.deadline)
 assert.equal(g.players[0].cash,6)
 assert(!g.players[0].out)
 assert.equal(g.players[1].cash,1049)
 assert.equal(g.board.lots[1].level,0)
 assert.equal(g.players[0].wealth,126)
})

test('Địa ốc · chặn thao tác sai thời điểm và đề nghị giả mạo trước khi sửa trạng thái',()=>{
 const g=game()
 for(const key of ['offer','airport','auction','managed','debt','draw','arrival']){
   g.board[key]=true
   reject(g,'sell',{target:1})
   delete g.board[key]
 }
 g.players[0].jailed=true
 reject(g,'sell',{target:1})
 g.players[0].jailed=false
 for(const amount of [0,-1,210.01,1001,'300',NaN,Infinity,undefined])reject(g,'trade',{target:2,amount})
 reject(g,'trade',{target:'2',amount:300})
 reject(g,'trade',{target:1,amount:300})
 reject(g,'trade',{target:2,give:2,amount:300})
 reject(g,'trade',{target:2,give:1,amount:-1})
 reject(g,'trade',{target:2,give:999,amount:0})
 g.board.lots[2].mortgage=105
 reject(g,'trade',{target:2,amount:300})
})

test('Địa ốc · chủ đất phải đồng ý và chỉ giao dịch một lần, bảo toàn thời gian người mua',()=>{
 const g=game()
 step(g,'trade',{target:2,amount:230})
 assert.equal(g.turn,1)
 assert.equal(g.deadline,16000)
 assert.equal(g.players[0].cash,1000)
 assert.equal(g.board.lots[2].owner,1)
 reject(g,'roll')
 reject(g,'sell',{target:2})
 step(g,'accept',{},8000)
 assert.equal(g.turn,0)
 assert.equal(g.deadline,27000)
 assert.equal(g.board.trade,undefined)
 assert.equal(g.board.lots[2].owner,0)
 assert.equal(land.investment(2,g.board.lots[2]),230)
 assert.deepEqual(g.board.changes,[-230,230,0])
 assert.equal(g.players[0].wealth,1100)
 assert.equal(g.players[1].wealth,1230)
 reject(g,'accept')
 reject(g,'sell',{target:1})
})

test('Địa ốc · đổi ngang hoặc kèm tiền mặt, từ chối và hết hạn giữ nguyên tài sản',()=>{
 for(const action of ['accept','decline','poll']){
   const g=game()
   const initial=structuredClone(g.board.lots)
   step(g,'trade',{target:2,give:1,amount:90})
   step(g,action,{},action==='poll'?g.deadline:4000)
   assert.equal(g.turn,0)
   if(action==='accept'){
     assert.equal(g.board.lots[1].owner,1)
     assert.equal(g.board.lots[2].owner,0)
     assert.equal(g.board.lots[2].level,1)
     assert.equal(land.investment(2,g.board.lots[2]),210)
     assert.deepEqual(g.board.changes,[-90,90,0])
   }else{
     assert.deepEqual(g.board.lots,initial)
     assert.deepEqual(g.board.changes,[0,0,0])
   }
 }
 const g=game()
 step(g,'trade',{target:2,give:1,amount:0})
 step(g,'accept')
 assert.equal(g.board.lots[2].owner,0)
 assert.deepEqual(g.board.changes,[0,0,0])
})

test('Địa ốc · máy trả lời theo giá và độ khó, giữ lại nhóm đất hoàn chỉnh',()=>{
 for(const [difficulty,amount,full,accept] of [['easy',210,false,true],['normal',210,false,false],['hard',252,false,true],['hard',252,true,false]]){
   const g=game()
   g.board.difficulty=difficulty
   if(full)g.board.lots={1:{owner:1,level:0},2:{owner:1,level:1},4:{owner:1,level:0}}
   g.players[1].bot=true
   step(g,'trade',{target:2,amount})
   assert.equal(g.deadline,2200)
   step(g,'poll',{},g.deadline)
   assert.equal(g.board.lots[2].owner,accept?0:1)
   assert.equal(g.players[0].cash,accept?1000-amount:1000)
 }
})

test('Địa ốc · chỉ bên nhận được phản hồi, đồng bộ phiên bản và từ chối sau hạn',()=>{
 const party=require('./public/party')
 const g=Object.assign(game(),{mode:'city',round:1,version:4})
 function send(i,action,t,data={}){
   const changed=party.action(g,i,{action,version:g.version,round:g.round,...data},t)
   if(changed)g.version++
   return changed
 }
 send(0,'trade',2000,{target:2,amount:240})
 assert.throws(()=>send(0,'accept',3000))
 assert.throws(()=>send(2,'accept',3500))
 assert.throws(()=>send(1,'accept',3500,{version:4}))
 assert(!send(0,'poll',16999))
 assert.equal(g.turn,1)
 assert(send(1,'accept',17000))
 assert.equal(g.turn,0)
 assert.equal(g.deadline,35000)
 assert.equal(g.players[0].cash,1000)
 assert.equal(g.board.lots[2].owner,1)
 send(0,'skill',18000,{skill:'gold',target:3})
 assert.equal(g.turn,0)
 send(0,'drawEvent',20000)
 send(0,'acceptEvent',21000)
 assert.equal(g.turn,1)
 assert.equal(g.board.managed,false)
 assert(land.canManage(g,1))
})
