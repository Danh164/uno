const test=require('node:test')
const assert=require('node:assert/strict')
const {action,view}=require('./public/modes')
const pairs=require('./public/spy-library')

function act(g,i,op,data={},now=1){
 const changed=action(g,{
   id:String(i),action:op,version:g.version,round:g.round,
   cycle:g.board?.cycle,runoff:!!g.board?.runoff,...data
 },now)
 if(changed)g.version++
 return changed
}
function setup(n=4,solo=false){
 const g={mode:'spy',version:0,players:[]}
 for(let i=0;i<(solo?1:n);i++)act(g,i,'join',{name:'P'+i,solo,bots:n-1})
 act(g,0,'start',{},0)
 return g
}
const tick=g=>act(g,0,'poll',{},g.deadline)
function clues(g){
 while(g.board.step==='clue')act(g,g.turn,'hint',{text:'Manh mối '+g.turn})
}
function voteOut(g,target){
 const live=g.players.flatMap((p,i)=>p.out?[]:[i])
 for(const i of live)act(g,i,'accuse',{target:i===target?live.find(j=>j!==i):target})
}

test('Nội gián · mỗi từ đủ gợi ý riêng cho chín máy và một lượt chất vấn',()=>{
 for(const pair of pairs)for(const word of pair){
   const g=setup(10,true)
   g.spy=0
   g.words=[word,pair.find(w=>w!==word)]
   while(g.board.step==='clue')tick(g)
   act(g,0,'question',{target:1})
   const clues=[...g.board.lines.slice(1),g.board.chat.at(-1)].map(l=>l.text)
   assert.equal(new Set(clues).size,10,word[0])
   assert(clues.every(h=>word.slice(1).includes(h)),word[0])
 }
})

test('Nội gián · dùng trọn bộ cặp từ trước khi quay lại, kể cả lúc chuyển bộ',()=>{
 const g=setup(3)
 const seen=new Set()
 let last
 for(let i=0;i<pairs.length*2;i++){
   const key=g.words.map(([word])=>word).sort().join('/')
   if(i===pairs.length)seen.clear()
   assert.notEqual(key,last)
   assert(!seen.has(key))
   seen.add(key)
   last=key
   const v=view(g,0)
   assert(!('spyBag' in v||'spyBag' in v.board||'solution' in v))
   clues(g)
   voteOut(g,g.spy)
   act(g,0,'start')
 }
 assert.equal(seen.size,pairs.length)
})

test('Nội gián · chất vấn riêng với lá phiếu, không đổi hạn giờ và không tiết lộ phiếu',()=>{
 const g=setup()
 assert.throws(()=>act(g,0,'question',{target:1}))
 clues(g)
 const deadline=g.deadline
 for(const target of [0,-1,4,1.5,'2',null])assert.throws(()=>act(g,0,'question',{target}))
 assert.deepEqual(g.board.asked,{})
 act(g,0,'accuse',{target:3})
 act(g,0,'question',{target:1,text:'Không được chèn nội dung'})
 const v=view(g,2)
 assert.deepEqual(v.board.asked,{0:1})
 assert.equal(v.voteCount,1)
 assert.equal(v.voted,undefined)
 assert.equal(view(g,0).voted,3)
 assert.equal(v.board.chat.length,1)
 assert.equal(v.board.chat[0].target,1)
 assert(v.board.chat[0].question&&!v.board.chat[0].text.includes('chèn nội dung'))
 act(g,1,'discuss',{text:'Mình có một liên tưởng khác.'})
 assert.equal(g.board.chat.length,2)
 assert.equal(g.deadline,deadline)
 assert.throws(()=>act(g,0,'question',{target:2}))
 for(let i=0;i<40;i++)act(g,0,'discuss',{text:'Ý kiến '+i})
 assert.equal(g.board.chat.length,35)
 assert.throws(()=>act(g,0,'question',{target:2}))
})

test('Nội gián · mỗi vòng chỉ hỏi một lần kể cả hòa, đúng người, chặn tin cũ và người đã loại',()=>{
 const g=setup()
 g.spy=3
 clues(g)
 act(g,0,'question',{target:1})
 for(let i=0;i<4;i++)act(g,i,'accuse',{target:(i+1)%2})
 assert.deepEqual(g.board.runoff,[0,1])
 assert.throws(()=>act(g,0,'question',{target:1}))
 assert.throws(()=>act(g,2,'question',{target:3}))
 assert.throws(()=>act(g,2,'question',{target:1,runoff:false}))
 act(g,2,'question',{target:0})
 assert.equal(g.board.asked[2],0)
 voteOut(g,0)
 assert.equal(g.board.cycle,2)
 assert.deepEqual(g.board.asked,{})
 assert.deepEqual(g.board.chat,[])
 clues(g)
 assert.throws(()=>act(g,0,'question',{target:1}))
 assert.throws(()=>act(g,1,'question',{target:0}))
 assert.throws(()=>act(g,1,'question',{target:2,cycle:1}))
 assert.throws(()=>act(g,1,'accuse',{target:2,cycle:1}))
 act(g,2,'question',{target:3})
 assert.equal(view(g,0).board.chat.length,1)
 voteOut(g,3)
 act(g,0,'start')
 assert.deepEqual(g.board.asked,{})
 assert.deepEqual(g.board.chat,[])
})

test('Nội gián · giấu từ khóa, không nhận câu nói thay người khác qua poll',()=>{
 const g=setup()
 g.words=[['Máy bay'],['Tàu hỏa']]
 g.spy=3
 for(const text of ['Máy bay','Mình nghĩ đến MAY-BAY','Một chiếc maybay!','M.ạ.y B.a.y.','...'])
   assert.throws(()=>act(g,0,'hint',{text}))
 act(g,0,'hint',{text:'Thường gặp ở trên cao'})
 assert.throws(()=>act(g,1,'hint',{text:'THUONG gap o tren-cao!'}))
 act(g,2,'poll',{text:'Máy bay'},g.deadline)
 assert.deepEqual(g.board.lines[1],{i:1,cycle:1,skipped:true,text:'Bỏ qua'})
 clues(g)
 assert.throws(()=>act(g,3,'discuss',{text:'mình có TÀU HỎA'}))
 assert.equal(view(g,0).keyword,'Máy bay')
 assert(!JSON.stringify(view(g,0)).includes('Tàu hỏa'))
})

test('Nội gián · máy thảo luận và trả lời câu hỏi mà không bỏ phiếu sớm',()=>{
 const g=setup(10,true)
 while(g.board.step==='clue')tick(g)
 assert.equal(g.board.chat.length,1)
 const before=g.deadline
 act(g,0,'question',{target:1},before-1)
 const answer=g.board.chat.at(-1)
 assert.equal(answer.i,1)
 assert(g.words[Number(g.spy===1)].slice(1).includes(answer.text))
 assert.equal(g.board.chat.length,3)
 assert.equal(g.deadline,before)
 assert.equal(view(g,0).voteCount,0)
 assert.throws(()=>act(g,0,'question',{target:2},before-1))
 assert.equal(g.board.chat.length,3)
 for(let i=0;!g.winner&&i<100;i++)tick(g)
 assert(g.winner)
 assert(view(g,0).board.ballots.every(b=>!('votes' in b)))
})

test('Nội gián · phòng cũ vẫn hỏi được khi chỉ có ba gợi ý, đóng thảo luận đúng hạn',()=>{
 const g=setup(5,true)
 g.spy=0
 g.words=[['Cát','Hạt nhỏ','Nhiều ở biển','Có thể xây lâu đài'],['Đất','Trồng cây','Màu nâu','Có giun']]
 delete g.board.chat
 delete g.board.asked
 delete g.spyBag
 tick(g)
 while(g.board.step==='clue')tick(g)
 act(g,0,'question',{target:2})
 const lines=g.board.lines.map(l=>l.text)
 assert.equal(new Set(lines).size,5)
 assert(!lines.includes(g.board.chat.at(-1).text))
 const n=g.board.chat.length
 act(g,0,'discuss',{text:'Đã quá giờ'},g.deadline)
 assert(g.board.ballots.length===1)
 assert(g.board.chat.length<=n)
 assert(!g.board.chat.some(l=>l.text==='Đã quá giờ'))
})

test('Nội gián · máy chỉ dựa vào từ riêng và thông tin công khai khi mô tả, trả lời và bỏ phiếu',()=>{
 const g=setup(6,true)
 g.spy=0
 act(g,0,'hint',{text:'Manh mối 0'})
 // No bot received this word. Reading it during a decision would reveal
 // information that a human in the same seat could never see.
 Object.defineProperty(g.words,1,{get:()=>assert.fail('Máy đọc từ của người khác')})
 while(g.board.step==='clue')tick(g)
 act(g,0,'question',{target:1})
 act(g,0,'accuse',{target:1})
 assert.equal(g.board.ballots.length,1)
 assert.equal(g.board.ballots[0].counts.reduce((n,result)=>n+result.count,0),6)
})

test('Nội gián · luân phiên người mở vòng, bỏ qua ghế đã loại và không gợi ý hai lần',()=>{
 const g=setup(6)
 g.spy=5
 const checkRound=(order,target)=>{
   for(const i of order){
     assert.equal(g.turn,i)
     assert.equal(g.board.step,'clue')
     act(g,i,'hint',{text:'Manh mối '+i})
   }
   assert.equal(g.board.step,'vote')
   voteOut(g,target)
 }
 checkRound([0,1,2,3,4,5],1)
 checkRound([2,3,4,5,0],4)
 checkRound([3,5,0,2],3)
 checkRound([5,0,2],5)
 assert.equal(g.winner,'Dân thường')
})

test('Nội gián · máy x3 vẫn giữ nguyên thời gian gợi ý và bỏ phiếu của người chơi',()=>{
 const g=setup(4,true)
 assert.equal(g.deadline,30000)
 act(g,0,'hint',{text:'Liên tưởng đầu tiên'},100)
 assert.equal(g.deadline,2500)
 g.spyFast=true
 tick(g)
 assert.equal(g.deadline,3300)
 tick(g)
 assert.equal(g.deadline,4100)
 tick(g)
 assert.equal(g.deadline,49100)
})
