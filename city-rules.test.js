const test=require('node:test')
const assert=require('node:assert/strict')
const crypto=require('node:crypto')
const modes=require('./public/modes')
const city=require('./public/city-rules')

function game(style='classic',n=2,difficulty='normal'){
 const g={mode:'city',players:[],version:0}
 for(let i=0;i<n;i++){
   modes.action(g,{action:'join',id:String(i),name:'P'+i,style:i?'classic':style,difficulty:i?'normal':difficulty},0)
   g.version++
 }
 step(g,'start')
 return g
}
function step(g,action,data={},time=10){
 const b={id:String(g.turn??0),action,round:g.round,version:g.version,...data}
 if(modes.action(g,b,time))g.version++
}
function reject(g,action,data){
 const old=structuredClone(g)
 assert.throws(()=>step(g,action,data),e=>e.client===true)
 assert.deepEqual(g,old)
}
const play=(g,skill,target,lot)=>step(g,'skill',{skill,target,lot})

test('Cờ tỉ phú · chỉ chủ phòng chọn chế độ và mỗi người chỉ thấy thẻ của mình',()=>{
 const g=game('rich',8,'hard')
 const v=modes.view(g,1)
 assert.deepEqual(v.citySettings,{style:'rich',difficulty:'hard'})
 assert.equal(v.board.limit,20)
 assert.equal(v.skills[0],'gold')
 assert.equal(new Set(v.skills).size,2)
 assert.equal(Object.keys(city.skills).length,8)
 assert.ok(v.players.every(p=>p.skillCount===2&&p.cash===3000&&!p.skills&&!p.id))
 assert.deepEqual(city.settings({style:['teams'],difficulty:'constructor'}),{style:'classic',difficulty:'normal'})
})

test('Kỹ năng · chặn sai lượt, sai mục tiêu, thẻ không có và dùng lần hai',()=>{
 const g=game()
 g.players[0].skills=['gold','shield']
 for(const b of [{id:'1'},{version:g.version-1},{round:0},{target:0},{target:7},{target:'2'},{skill:'fly'}])
   reject(g,'skill',{skill:'gold',target:1,...b})
 play(g,'shield')
 assert.equal(g.turn,0)
 assert.equal(g.players[0].stats.used,1)
 reject(g,'skill',{skill:'gold',target:1})
})

test('Di chuyển · qua Bến nhận tiền một lần, lên tàu không nhận thêm',()=>{
 for(const [start,die,pos,cash] of [[31,6,28,1350],[26,2,5,1000],[31,1,0,1350]]){
   const g=game()
   g.players[0].pos=start
   play(g,'gold',die)
   const stop=(start+die)%32
   assert.equal(g.board.path.length,die)
   assert.equal(g.players[0].pos,stop)
   assert.equal(g.board.arrival.k,stop)
   assert.equal(g.turn,0)
   step(g,'resolveStop')
   assert.equal(g.players[0].pos,pos)
   assert.equal(g.players[0].cash,cash)
   assert.deepEqual(g.board.path,pos===0?[]:[pos])
   assert.equal(g.turn,1)
 }
})

test('Sân bay và vé bay · chỉ đến ô đất, không tính qua Bến và không tung thêm',()=>{
 const g=game()
 g.players[0].pos=14
 play(g,'gold',2)
 assert.equal(g.board.airport,true)
 for(const target of [0,5,10,16,23,32,'1'])reject(g,'fly',{target})
 reject(g,'roll')
 step(g,'fly',{target:1})
 assert.equal(g.board.die,0)
 assert.equal(g.board.offer,120)
 step(g,'buy')
 assert.equal(g.players[0].cash,880)
 g.players[1].skills=['fly']
 reject(g,'skill',{skill:'fly',target:5})
 play(g,'fly',1)
 assert.equal(g.players[1].cash,1000)
 step(g,'resolveStop')
 assert.equal(g.players[1].cash,958)
 assert.equal(g.players[0].stats.rent,42)
 assert.equal(g.turn,0)
})

test('Nhà tù · chỉ dùng chìa khóa khi đang bị giữ, ra tù rồi vẫn được tung',t=>{
 const g=game()
 const p=g.players[0]
 p.skills=['key','gold']
 reject(g,'skill',{skill:'key'})
 p.jailed=true;p.pos=10
 reject(g,'skill',{skill:'gold',target:1})
 play(g,'key')
 assert.equal(p.jailed,false)
 assert.equal(p.cash,1000)
 assert.equal(g.turn,0)
 t.mock.method(crypto,'randomInt',()=>0)
 step(g,'roll')
 assert.equal(p.pos,11)
 assert.equal(g.board.offer,320)
})

test('Bảo hiểm miễn đúng một lần và không xóa thưởng nhân đôi chưa thu',t=>{
 const g=game()
 const [p,q]=g.players
 g.board.lots[1]={owner:1,level:0}
 p.skills=['shield']
 q.skills=['double']
 t.mock.method(crypto,'randomInt',()=>0)
 play(g,'shield')
 q.double=true
 step(g,'roll')
 step(g,'resolveStop')
 assert.deepEqual([p.shield,q.double,p.cash,q.cash],[false,true,1000,1000])
 reject(g,'skill',{skill:'double'})
 q.double=false
 play(g,'double')
 step(g,'roll')
 step(g,'pass')
 p.pos=0
 step(g,'roll')
 step(g,'resolveStop')
 assert.deepEqual([q.double,p.cash,q.cash,q.stats.rent],[false,916,1084,84])
})

test('Kỹ năng nhắm đích · không kéo người ở tù, không phá nhà hoặc đổi chỗ với đồng đội',()=>{
 const g=game('teams',4)
 g.players[0].skills=['swap','magnet','storm']
 g.players[1].pos=10;g.players[1].jailed=true
 g.players[2].pos=4;g.players[3].pos=6
 g.board.lots={1:{owner:0,level:1},4:{owner:2,level:1},6:{owner:3,level:2}}
 for(const target of [0,1,2]){
   reject(g,'skill',{skill:'swap',target})
   reject(g,'skill',{skill:'magnet',target,lot:1})
 }
 reject(g,'skill',{skill:'magnet',target:3,lot:4})
 reject(g,'skill',{skill:'storm',target:4})
 const storm=structuredClone(g),swap=structuredClone(g)
 play(storm,'storm',6)
 assert.equal(storm.board.lots[6].level,1)
 play(swap,'swap',3)
 assert.deepEqual(swap.players.map(p=>p.pos),[6,10,4,0])
 assert.equal(swap.players[0].cash,1000)
 play(g,'magnet',3,1)
 assert.equal(g.players[3].pos,1)
 assert.deepEqual(g.board.changes,[84,0,0,-84])
 assert.equal(g.turn,0)
})

test('Đấu đội · chẵn ghế, miễn tiền thuê nội bộ và xếp hạng theo tổng đội',()=>{
 for(const n of [2,3,5,7])assert.throws(()=>game('teams',n),/4, 6 hoặc 8/)
 const g=game('teams',4)
 g.board.lots[1]={owner:2,level:1}
 play(g,'gold',1)
 step(g,'resolveStop')
 assert.equal(g.players[0].cash,1000)
 g.players[1].cash=1300
 g.players[3].cash=400
 g.board.cycle=20;g.turn=3;g.players[3].pos=7
 play(g,'gold',1)
 step(g,'resolveStop')
 assert.equal(g.winner,'Đội Lam')
 assert.deepEqual(g.board.winningSeats,[0,2])
 assert.deepEqual(g.players.map(p=>p.wins||0),[1,0,1,0])
})

test('Vòng 4 có sự kiện và phát thẻ, giới hạn 4 thẻ và sự kiện hết sau một vòng',t=>{
 const g=game()
 t.mock.method(crypto,'randomInt',()=>0)
 const a=g.board
 a.cycle=3;g.turn=1
 a.lots[1]={owner:0,level:0}
 g.players[0].skills=['gold','key','fly','shield']
 g.players[1].pos=7
 step(g,'roll')
 step(g,'resolveStop')
 assert.equal(a.event.id,'boom')
 assert.equal(g.players[0].wealth,1156)
 assert.deepEqual(g.players.map(p=>p.skills.length),[4,3])
 assert.equal(a.history.length,2)
 g.turn=1;g.players[1].pos=7
 step(g,'roll')
 step(g,'resolveStop')
 assert.equal(a.event,null)
 assert.equal(g.players[0].wealth,1120)
})

test('Siêu bão hạ đúng một cấp và không chọn tài sản đang thế chấp',t=>{
 const g=game()
 t.mock.method(crypto,'randomInt',n=>n===5?2:0)
 g.board.cycle=3;g.turn=1;g.players[1].pos=7
 g.board.lots={1:{owner:0,level:2,mortgage:120},2:{owner:1,level:3}}
 step(g,'roll')
 step(g,'resolveStop')
 assert.equal(g.board.event.id,'storm')
 assert.equal(g.board.lots[1].level,2)
 assert.equal(g.board.lots[2].level,2)
})

test('Ô mới · lễ hội, công trình miễn phí, casino và lãi ngân hàng có giới hạn',t=>{
 t.mock.method(crypto,'randomInt',()=>0)
 for(const [target,cash,expected] of [[20,500,500],[23,500,600],[24,500,350],[26,120,170],[26,5000,5300]]){
   const g=game()
   Object.assign(g.players[0],{pos:target-1,cash})
   step(g,'roll')
   step(g,'resolveStop')
   assert.equal(g.players[0].cash,expected)
   if(target===20)assert.equal(g.players[0].double,true)
 }
 const g=game()
 g.board.lots={1:{owner:0,level:0},2:{owner:0,level:2},4:{owner:0,level:4}}
 g.players[0].pos=22
 step(g,'roll')
 step(g,'resolveStop')
 assert.equal(g.board.build,2)
 assert.equal(g.board.lots[2].level,3)
 assert.equal(g.board.lots[2].spending[3],0)
})

test('Sinh tồn · thanh lý sau chuyến bay hủy đề nghị nâng cấp cũ và chuyển lượt',()=>{
 const g=game('survival')
 Object.assign(g.board,{cycle:13,airport:true,lots:{1:{owner:0,level:0},11:{owner:0,level:0}}})
 Object.assign(g.players[0],{cash:118,pos:16})
 step(g,'fly',{target:1})
 step(g,'resolveStop')
 assert.equal(g.board.debt.fee,180)
 step(g,'debtSell',{target:1})
 assert.equal(g.board.debt.fee,180)
 step(g,'debtSell',{target:11})
 assert.equal(g.players[0].cash,158)
 assert.equal(g.players[0].stats.tax,180)
 assert.deepEqual(g.board.lots,{})
 assert(!g.board.offer)
 assert.equal(g.turn,1)
 play(g,'gold',1)
 assert.equal(g.board.offer,120)
})

test('Chơi lại · không phát lại lệnh cũ, giữ điểm thắng và đặt lại lịch sử',()=>{
 const g=game('quick')
 g.board.cycle=10;g.turn=1;g.players[1].pos=7
 play(g,'gold',1)
 step(g,'resolveStop')
 assert.equal(g.winner,'P0')
 assert.equal(g.deadline,null)
 assert.deepEqual(g.board.history.at(-1),[1000,920])
 reject(g,'start',{id:'0',version:1})
 step(g,'start',{id:'0'})
 assert.equal(g.round,2)
 assert.equal(g.players[0].wins,1)
 assert.deepEqual(g.board.history,[[1000,1000]])
 assert.ok(g.players.every(p=>p.skills.length===2&&p.stats.used===0))
})

test('Phòng cũ · chuyển đúng vị trí, tài sản và phiên đấu giá khi mở bản 32 ô',()=>{
 const g=game()
 g.board={cycle:2,lots:{5:{owner:0,level:1}},auction:{k:16,price:0,next:210,leader:null,eligible:[0,1]},last:1}
 for(const p of g.players){delete p.skills;delete p.stats}
 g.players[0].pos=5;g.players[1].pos=16
 const v=modes.view(g,0)
 assert.deepEqual(v.players.map(p=>p.pos),[21,22])
 assert.equal(v.board.lots[21].owner,0)
 assert.equal(v.board.auction.k,22)
 assert.deepEqual(v.skills,['gold','shield'])
 step(g,'bid')
 step(g,'withdraw')
 assert.equal(g.board.lots[22].owner,0)
})

test('Tiền thuê dự kiến khi mua đủ nhóm và đang có nhân đôi khớp số thực nhận',()=>{
 const land=require('./public/city-estate')
 const g=game()
 g.board.lots={2:{owner:0,level:0},4:{owner:0,level:0}}
 g.players[0].double=true
 play(g,'gold',1)
 const preview=land.nextRent(g,1,0,0)
 assert.equal(preview,126)
 step(g,'buy')
 play(g,'gold',1)
 step(g,'resolveStop')
 assert.equal(g.players[0].stats.rent,preview)
 assert.equal(g.players[1].cash,1000-preview)
 assert.equal(land.nextRent(g,1,0),63)
})

test('Phòng cũ · giữ giá đang chào ở Hội An và không cho tung hai lần',()=>{
 const g=game()
 g.board={cycle:3,lots:{},last:0,offer:200}
 Object.assign(g.players[0],{pos:5,cash:220})
 const v=modes.view(g,0)
 assert.equal(v.players[0].pos,21)
 assert.equal(v.board.offer,200)
 reject(g,'roll')
 step(g,'buy')
 assert.equal(g.players[0].cash,20)
 assert.equal(g.board.lots[21].paid,200)
 assert.equal(g.board.legacyPrice,undefined)
 assert.equal(g.turn,1)
})

test('Dừng ô · giữ lượt, chặn thao tác khác và tính hạn sau khi quân đến',()=>{
 const g=game()
 assert.equal(g.deadline,30010)
 g.players[0].pos=7
 play(g,'gold',1)
 const deadline=g.deadline
 assert.equal(deadline,10+city.cityArrival(g.board)+25000)
 assert.equal(g.turn,0)
 assert.deepEqual(g.board.arrival,{k:8})
 assert(!city.canSkill(g,0,'shield'))
 for(const op of ['roll','buy','skill','trade','drawEvent','acceptEvent','debtSell'])reject(g,op,{skill:'shield'})
 reject(g,'resolveStop',{id:'1'})
 step(g,'poll',{},deadline-1)
 assert.equal(g.players[0].cash,1000)
 step(g,'poll',{},deadline)
 assert.equal(g.players[0].cash,920)
 assert.equal(g.turn,1)
 assert.equal(g.board.arrival,undefined)
 reject(g,'resolveStop')
})

test('Rút thẻ · mỗi lần hết giờ chỉ thực hiện một bước, kể cả máy',t=>{
 for(const bot of [false,true]){
   const g=game()
   const p=g.players[0]
   p.bot=bot
   p.pos=12
   play(g,'gold',1)
   const before=g.deadline
   step(g,'poll',{},before)
   const {title,delta}=g.board.draw.card
   assert(title&&delta)
   assert.equal(p.cash,1000)
   assert(g.deadline-before>=3500)
   assert.deepEqual(modes.view(g,1).board.draw.card,{title,delta})
   reject(g,'drawEvent')
   reject(g,'roll')
   step(g,'poll',{},g.deadline)
   assert.equal(p.cash,1000+delta)
   assert.equal(g.turn,1)
   assert(!g.board.draw)
 }
})

test('Thanh toán · chọn nhà, không được bán nhà người khác, không tự trừ hoặc thu thuê hai lần',()=>{
 const g=game('classic',3)
 g.board.lots={1:{owner:1,level:2},2:{owner:0,level:1},4:{owner:0,level:0},11:{owner:0,level:0,mortgage:160},14:{owner:0,level:0}}
 const [p,q]=g.players
 p.cash=15
 play(g,'gold',1)
 step(g,'resolveStop')
 assert.equal(g.board.debt.fee,144)
 const due=g.deadline
 assert.equal(due,35010)
 assert.equal(q.cash,1000)
 assert.equal(p.cash,15)
 assert.equal(g.turn,0)
 assert(!city.canSkill(g,0,'key'))
 for(const target of [1,3,11,22,'14',undefined])reject(g,'debtSell',{target})
 for(const action of ['roll','sell','skill','buy','pass','resolveStop'])reject(g,action,{target:2})
 reject(g,'debtSell',{id:'1',target:4})
 step(g,'debtSell',{target:4},1000)
 assert.equal(g.board.lots[4],undefined)
 assert.equal(p.cash,105)
 assert.equal(g.deadline,due)
 assert.equal(q.cash,1000)
 step(g,'debtSell',{target:14},3000)
 assert(!g.board.debt)
 assert.equal(g.board.lots[2].level,1)
 assert.equal(p.cash,151)
 assert.equal(q.stats.rent,144)
 assert.equal(q.cash,1144)
 assert.equal(g.turn,1)
 reject(g,'debtSell',{target:2})
})

test('Nam châm · tạm dừng lượt người kéo, bán nhà xong trả lại đúng lượt và thời gian',()=>{
 const g=game('classic',3)
 g.players[0].skills=['magnet']
 g.board.lots={1:{owner:0,level:0},2:{owner:1,level:0}}
 g.players[1].cash=3
 step(g,'skill',{skill:'magnet',target:1,lot:1},8000)
 assert.equal(g.turn,1)
 assert.equal(g.board.debt.remaining,22010)
 assert.equal(g.board.debt.creditor,0)
 reject(g,'debtSell',{target:2,id:'0'})
 step(g,'debtSell',{target:2},20000)
 assert.equal(g.players[0].cash,1042)
 assert.equal(g.players[1].cash,31)
 assert.equal(g.turn,0)
 assert.equal(g.deadline,42010)
 assert(g.board.usedSkill)
 step(g,'roll',{},23000)
})

test('Sinh tồn · nợ thẻ và phí liên tiếp, chỉ trừ một lần sau khi đọc thẻ',t=>{
 const g=game('survival')
 t.mock.method(crypto,'randomInt',()=>4)
 const p=g.players[0]
 p.cash=15
 g.board.cycle=11
 g.board.lots={1:{owner:0,level:0},2:{owner:0,level:0},4:{owner:0,level:0}}
 play(g,'gold',3)
 step(g,'drawEvent')
 assert.equal(p.cash,15)
 assert.equal(g.board.draw.card.delta,-120)
 step(g,'acceptEvent')
 assert.equal(g.board.debt.fee,120)
 assert.equal(p.cash,15)
 step(g,'debtSell',{target:1})
 step(g,'debtSell',{target:2})
 assert.equal(p.cash,25)
 assert.equal(g.board.debt.fee,60)
 step(g,'debtSell',{target:4})
 assert.equal(p.cash,55)
 assert.equal(p.stats.tax,60)
 assert.equal(g.turn,1)
 assert(!g.board.debt)
})
