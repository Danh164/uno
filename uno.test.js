const test=require('node:test')
const assert=require('node:assert/strict')
const {action,view,suggest,suggestColor,playable}=require('./public/engine')

const zero={plays:0,draws:0,penalties:0}
function table(...hands){
 const g={mode:'uno',players:[],version:0}
 function act(i,actionName,data={},now=0){
   const changed=action(g,{action:actionName,id:String(i),version:g.version,...data},now)
   if(changed)g.version++
   return changed
 }
 hands.forEach((_,i)=>act(i,'join',{name:'P'+i}))
 act(0,'start')
 if(hands[0])g.top=g.face=2
 hands.forEach((hand,i)=>{if(hand)g.players[i].cards=hand})
 return {g,act}
}

test('Uno FO · ảnh chụp trạng thái chỉ có bài của mình, không sửa được phòng gốc',()=>{
 const {g,act}=table([11,1],[25,37],[13,2])
 act(0,'play',{index:0})
 const original=structuredClone(g)
 const state=view(g,1)
 assert.equal(state.deckCount,g.deck.length)
 assert.equal(state.usedCount,1)
 assert.deepEqual(state.hand,g.players[1].cards)
 assert(!('deck' in state)&&!('used' in state))
 for(const p of state.players)assert.deepEqual(Object.keys(p).sort(),['count','name','stats','wins'])
 assert.deepEqual(state.players[0].stats,{plays:1,draws:0,penalties:2})
 assert.deepEqual(state.players[1].stats,{...zero,draws:2})
 state.hand.sort()
 state.hand.pop()
 state.players[0].stats.plays++
 state.effects[0].count=10
 state.uno.seat=2
 state.events.pop()
 assert.deepEqual(g,original)
 assert.throws(()=>view(g,-1))
})

test('Uno FO · rút hợp lệ chỉ tính một lá, giữ bài và hết giờ không tính thêm',()=>{
 for(const timeout of [false,true]){
   const {g,act}=table([1,4],[5])
   g.deck=[3]
   act(0,'play',{index:-1})
   assert.equal(suggest(view(g,0),g.players[0].cards),2)
   if(timeout)act(1,'poll',{},g.deadline)
   else act(0,'play',{index:-1})
   assert.deepEqual(g.players[0].stats,{...zero,draws:1})
   assert.equal(g.turn,1)
   act(1,'poll',{},g.deadline)
   assert.deepEqual(g.players[1].stats,zero)
 }
})

test('Uno FO · +4 chờ chọn màu, tính số lá thực nhận khi chồng rút thiếu và chỉ tính một lần',()=>{
 const {g,act}=table([52],[28],[1,3])
 g.direction=-1
 g.deck=[4]
 g.used=[8]
 act(0,'play',{index:0})
 assert.equal(g.choosing,true)
 assert.deepEqual(g.players[0].stats,{...zero,plays:1})
 assert.deepEqual(g.players[2].stats,zero)
 act(2,'poll',{},g.deadline)
 assert.equal(g.winner,'P0')
 assert.deepEqual(g.players[2].stats,{...zero,draws:3})
 assert.deepEqual(g.players[0].stats,{...zero,plays:1,penalties:3})
 assert.equal(view(g,2).deckCount,0)
 assert.equal(view(g,2).usedCount,0)
 assert.throws(()=>act(0,'color',{color:3}))
 assert.equal(g.players[0].stats.penalties,3)
})

test('Uno FO · bắt quên báo cộng đúng một lá phạt, tự báo không cộng',()=>{
 for(const caught of [true,false]){
   const {g,act}=table([3,4],[16],[25])
   act(0,'play',{index:0})
   const deadline=g.deadline
   if(caught)act(2,'catch',{target:0})
   else act(0,'uno',{target:0})
   assert.throws(()=>act(1,'catch',{target:0}))
   assert.deepEqual(g.players[0].stats,{...zero,plays:1,draws:Number(caught)})
   assert.deepEqual(g.players[2].stats,{...zero,penalties:Number(caught)})
   assert.equal(g.deadline,deadline)
   assert.equal(g.turn,1)
 }
})

test('Uno FO · chặn lệnh cũ, chơi lại giữ sao và đặt lại thống kê',()=>{
 const {g,act}=table([11],[18])
 const version=g.version
 act(0,'play',{index:0})
 assert.throws(()=>act(0,'start',{version}))
 assert.equal(g.round,1)
 act(0,'start')
 assert.equal(g.round,2)
 assert.equal(g.players[0].wins,1)
 assert.equal(g.didDraw,false)
 assert.equal(g.deck.length,93)
 assert.throws(()=>act(0,'play',{index:-1,version}))
 for(const p of g.players){
   assert.deepEqual(p.stats,zero)
   assert.equal(p.cards.length,7)
 }
})

test('Uno FO · gợi ý và máy xét lượt đánh tiếp, chiều đi và số lá công khai',()=>{
 const {g,act}=table([11,0],[21],[19])
 assert.equal(suggest(g,g.players[0].cards),1)
 g.players[0].cards=[2,52,11,48]
 assert.equal(suggest(g,g.players[0].cards),2)
 g.players[0].cards=[14,52]
 g.direction=-1
 g.players[1].cards=[1,2,3]
 const state=view(g,0)
 assert.equal(suggest(state,state.hand),1)
 assert.equal(suggest(view(g,1),g.players[1].cards),-1)
 assert.equal(suggestColor([9,1,14,15],0),1)
 g.players[0].bot=true
 act(1,'poll',{},g.deadline)
 assert.equal(g.lastCard,52)
 assert.equal(g.top,54)
 assert.equal(g.players[2].stats.draws,4)
 assert.equal(g.turn,1)
 const hand=[15,25,52]
 assert(!playable(g,hand,2))
 assert.equal(suggest(g,hand),0)
 assert.equal(suggest(g,[1,2,3]),-1)
})

test('Uno FO · bảo toàn bộ bài và thống kê từ 2 đến 10 ghế',()=>{
 const expected=Array.from({length:53},(_,i)=>i===52?4:2)
 for(let n=2;n<=10;n++){
   const {g,act}=table(...Array(n))
   for(let k=0;k<150&&!g.winner;k++){
     const state=view(g,g.turn)
     const index=suggest(state,state.hand)
     assert.equal(index>=0,state.hand.some((_,i)=>playable(state,state.hand,i)))
     act(g.turn,'play',{index,color:suggestColor(state.hand,index)})
     const {players,used,deck,face}=g
     const cards=[face,...used,...deck,...players.flatMap(p=>p.cards)]
     const counts=Array(53).fill(0)
     for(const card of cards)counts[card]++
     assert.deepEqual(counts,expected)
     for(const p of players)assert.equal(p.cards.length,7+p.stats.draws-p.stats.plays)
   }
 }
})
