// Rules shared by the server and solo games. All choices are checked here.
const cityRules=(()=>{
 const node=typeof module==='object'
 const {check}=node?require('./engine'):gameEngine
 const land=node?require('./city-estate'):cityEstate
 const rand=node?n=>require('node:crypto').randomInt(n):n=>Math.floor(Math.random()*n)
 const pick=a=>a[rand(a.length)]
 const tiles=['Bến','Hà Nội','Sa Pa','Cơ hội','Huế','Ga Bắc','Đà Nẵng','Đà Lạt','Thuế','Nha Trang','Nhà tù','Cần Thơ','Hạ Long','Khí vận','Phú Quốc','Vũng Tàu',
   'Sân bay','Sa Đéc','Thuế','Sài Gòn','Lễ hội','Hội An','Ninh Bình','Xây dựng','Casino','Mũi Né','Ngân hàng','Gia Lai','Ga Nam','Quy Nhơn','Cơ hội','Côn Đảo']
 const tax=k=>k===8?80:k===18?120:0
 const special={
   0:['⛵','+350','Nhận 350 khi đi qua hoặc dừng tại Bến bằng xúc xắc.'],
   3:['🎁','Rút thẻ','Rút một trong 3 thẻ thưởng và 2 thẻ phạt.'],
   5:['🚆','→ Ga Nam','Tàu tốc hành đưa bạn đến Ga Nam miễn phí.'],
   8:['🏛️','−80','Nộp 80 tiền thuế.'],
   10:['🔒','Nhà tù','Lượt sau nghỉ một lượt, dùng chìa khóa hoặc trả 100 để tung ngay.'],
   13:['🔮','Rút thẻ','Rút một trong 2 thẻ thưởng và 3 thẻ phạt.'],
   16:['✈️','Bay tự do','Chọn khu đất để bay đến và xử lý mua, nâng cấp hoặc trả tiền thuê. Không nhận tiền qua Bến.'],
   18:['🏛️','−120','Nộp 120 tiền thuế.'],
   20:['🎪','×2 thuê','Nhân đôi khoản tiền thuê tiếp theo bạn thu được. Không cộng dồn.'],
   23:['🏗️','+1 cấp','Tự nâng miễn phí khu đất có giá cao nhất đủ điều kiện. Nếu không có, nhận 100.'],
   24:['🎲','±150','Cơ hội ngang nhau để nhận hoặc mất 150.'],
   26:['🏦','+10%','Nhận lãi 10% tiền mặt, tối thiểu 50 và tối đa 300.'],
   28:['🚆','→ Ga Bắc','Tàu tốc hành đưa bạn về Ga Bắc. Chuyến tàu không tính tiền qua Bến.'],
   30:['🎁','Rút thẻ','Rút một trong 3 thẻ thưởng và 2 thẻ phạt.']
 }
 const properties=tiles.map((_,k)=>k).filter(k=>!special[k])
 const chance=[['Trúng vé số',250],['Thắng thầu',180],['Bán hàng đắt khách',100],['Hỏng xe',-90],['Lỡ chuyến bay',-120]]
 const fortune=[['Nhận cổ tức',200],['Được hoàn phí',120],['Sửa mái nhà',-80],['Vi phạm hợp đồng',-150],['Đóng bảo hiểm',-100]]
 const styles={classic:'Tiêu chuẩn',quick:'Đấu nhanh',rich:'Đại gia',survival:'Sinh tồn',teams:'Đấu đội'}
 const difficulties={easy:'Dễ',normal:'Vừa',hard:'Khó'}
 const skills={
   gold:['🎲','Xúc xắc vàng','Chọn chính xác từ 1 đến 6 bước. Thay cho lượt tung.'],
   shield:['🛡️','Bảo hiểm','Miễn lần trả tiền thuê tiếp theo. Sau đó vẫn được tung.'],
   fly:['✈️','Vé máy bay','Bay đến một khu đất thay cho lượt tung. Không nhận tiền qua Bến.'],
   double:['💰','Nhân đôi','Nhân đôi khoản tiền thuê tiếp theo bạn thu được.'],
   storm:['🌪️','Bão lớn','Hạ một cấp công trình của đối thủ.'],
   swap:['🔄','Hoán đổi','Đổi vị trí với đối thủ trước khi tung. Không kích hoạt ô.'],
   magnet:['🧲','Nam châm','Kéo đối thủ về một ô đang thu tiền thuê của bạn.'],
   key:['🔑','Chìa khóa','Ra tù miễn phí rồi tung xúc xắc.']
 }
 const events=[
   ['boom','Sốt đất','Giá trị đất tăng 30% khi tính hạng.'],
   ['slump','Suy thoái','Tất cả tiền thuê giảm 50%.'],
   ['storm','Siêu bão','Một công trình ngẫu nhiên mất một cấp.'],
   ['tour','Mùa du lịch','Tiền thuê ở các điểm ven biển tăng gấp đôi.'],
   ['inflation','Lạm phát','Chi phí nâng cấp tăng 50%.']
 ]
 const seats=g=>g.players.map((_,i)=>i).filter(i=>!g.players[i].out)
 const ally=(g,i,j)=>g.board.style==='teams'&&i%2===j%2
 const cityRollTime=580,cityStepTime=185
 function cityArrival(a){
   if(!a.rolled)return 0
   if(!a.die)return 680
   return cityRollTime+cityStepTime*a.die+(a.path?.length>a.die?520:0)
 }
 function settings(b){
   return {style:typeof b.style==='string'&&Object.hasOwn(styles,b.style)?b.style:'classic',
     difficulty:typeof b.difficulty==='string'&&Object.hasOwn(difficulties,b.difficulty)?b.difficulty:'normal'}
 }
 function validateStart(g){
   if(g.citySettings?.style==='teams')check(g.players.length>=4&&g.players.length%2===0,'Đấu đội cần 4, 6 hoặc 8 người.')
 }
 function deal(p){
   if(p.skills.length>=4)return
   p.skills.push(pick(Object.keys(skills).filter(key=>!p.skills.includes(key))))
 }
 const freshStats=()=>({earned:0,rent:0,tax:0,luck:0,used:0})
 function start(g){
   const {style,difficulty}=settings(g.citySettings||{})
   const cash=style==='rich'?3000:1000
   Object.assign(g.board,{lots:{},style,difficulty,limit:style==='quick'?10:style==='survival'?0:20,history:[g.players.map(()=>cash)]})
   for(const p of g.players){
     Object.assign(p,{pos:0,jailed:false,cash,wealth:cash,skills:['gold'],shield:false,double:false,exitRank:null,stats:freshStats()})
     deal(p)
   }
 }
 // Active 20-space rooms predate skills. Move the two displaced cities with
 // their owners. Use a fixed hand so repeated reads agree until the next save.
 function upgradeRoom(g){
   const a=g.board
   if(!a||a.history)return
   const move=k=>k===5?21:k===16?22:k
   Object.assign(a,{style:'classic',difficulty:'normal',limit:20,rolled:false})
   for(const k of [5,16]){
     if(a.lots[k]){a.lots[move(k)]=a.lots[k];delete a.lots[k]}
   }
   for(const p of g.players){
     Object.assign(p,{pos:move(p.pos),skills:['gold','shield'],stats:freshStats(),shield:false,double:false})
   }
   for(const sale of [a.auction,a.auctionResult])if(sale)sale.k=move(sale.k)
   // Honor the price already offered before Hội An and Ninh Bình moved.
   // Dropping an unaffordable replacement offer would give a second roll.
   if(a.offer&&[21,22].includes(g.players[g.turn].pos))a.legacyPrice=a.offer
   if(!g.winner)wealth(g)
   a.history=[g.players.map(p=>p.wealth)]
 }
 function view(g,v){
   v.citySettings=settings(g.citySettings||{})
   if(!g.board)return
   v.skills=g.players[v.me].skills||[]
   v.players.forEach((p,i)=>{
     const q=g.players[i]
     Object.assign(p,{shield:q.shield,double:q.double,skillCount:q.skills?.length||0,stats:q.stats,exitRank:q.exitRank})
   })
 }
 function targets(g,i,key){
   const a=g.board,p=g.players[i]
   const opponents=seats(g).filter(j=>j!==i&&!ally(g,i,j)&&!g.players[j].jailed)
   const own=properties.filter(k=>a.lots[k]?.owner===i&&!a.lots[k].mortgage)
   if(key==='gold')return [1,2,3,4,5,6]
   if(key==='fly')return properties.filter(k=>k!==p.pos)
   if(key==='swap')return opponents.filter(j=>g.players[j].pos!==p.pos)
   if(key==='magnet')return {opponents,own}
   if(key==='storm')return properties.filter(k=>{
     const l=a.lots[k]
     return l&&l.owner!==i&&l.level>0&&!l.mortgage&&!ally(g,i,l.owner)
   })
   return []
 }
 function canSkill(g,i,key){
   const a=g.board,p=g.players[i]
   if(g.winner||g.turn!==i||a.offer||a.auction||a.trade||a.airport||a.usedSkill||!Object.hasOwn(skills,key))return false
   if(p.jailed||key==='key')return p.jailed&&key==='key'
   if(key==='double'||key==='shield')return !p[key]
   const options=targets(g,i,key)
   return key==='magnet'?options.opponents.length>0&&options.own.length>0:options.length>0
 }
 function clock(g,t){
   const a=g.board,bot=g.players[g.turn].bot
   const duration=a.auction?(bot?1000:10000):bot?Math.max(1650,cityArrival(a)+(a.card?2400:a.changes?.some(Boolean)?1450:800)):20000
   g.deadline=t+duration
 }
 const price=land.price
 const rent=(k,l)=>land.rent({board:{lots:{}}},k,l)
 const cityCost=(k,l)=>land.cost({board:{lots:{}}},k,l)
 function wealth(g){
   g.players.forEach((p,i)=>{
     p.wealth=p.cash+Object.entries(g.board.lots).reduce((sum,[k,l])=>sum+(l.owner===i?land.value(g,+k,l):0),0)
   })
 }
 function charge(g,i,fee){
   const p=g.players[i]
   p.cash-=fee
   if(p.cash<0)land.liquidate(g,i,tiles)
   const paid=fee+Math.min(0,p.cash)
   if(p.cash<0){
     p.exitRank=seats(g).length
     p.out=true;p.cash=0;g.note+=' · '+p.name+' phá sản'
     for(const key in g.board.lots)if(g.board.lots[key].owner===i)delete g.board.lots[key]
   }
   return paid
 }
 function collect(g,i,k){
   const p=g.players[i],lot=g.board.lots[k],owner=g.players[lot.owner]
   if(ally(g,i,lot.owner)||lot.mortgage){
     g.note+=lot.mortgage?' · Đang thế chấp':' · Đất đồng đội'
     return
   }
   if(p.shield){
     p.shield=false
     g.note+=' · Bảo hiểm miễn tiền thuê cho '+p.name
     return
   }
   const fee=land.nextRent(g,k,lot.level)
   owner.double=false
   const paid=charge(g,i,fee)
   owner.cash+=paid
   owner.stats.rent+=paid
   g.note+=' · '+p.name+' trả '+paid+' tiền thuê cho '+owner.name
 }
 function useSkill(g,i,b){
   const a=g.board,p=g.players[i],key=b.skill,target=b.target
   p.skills.splice(p.skills.indexOf(key),1)
   p.stats.used++
   a.usedSkill=true
   a.skill=key
   g.note=p.name+' dùng '+skills[key][1]
   if(key==='shield'||key==='double')p[key]=true
   if(key==='key')p.jailed=false
   if(key==='storm'){
     land.downgrade(a.lots[target],target)
     g.note+=' tại '+tiles[target]
   }
   if(key==='swap'){
     const other=g.players[target]
     const old=p.pos
     p.pos=other.pos
     other.pos=old
     g.note+=' với '+other.name
   }
   if(key==='magnet'){
     g.players[target].pos=b.lot
     g.note+=' kéo '+g.players[target].name+' về '+tiles[b.lot]
     collect(g,target,b.lot)
   }
 }
 function bonus(g,p,title,delta){
   g.board.card={title,delta}
   g.note+=' · '+title+' '+(delta>0?'+':'')+delta
   if(delta>0){p.cash+=delta;p.stats.luck+=delta}
   else charge(g,g.turn,-delta)
 }
 function landOn(g,i,k){
   const a=g.board,p=g.players[i],lot=a.lots[k]
   p.pos=k
   g.note+=' → '+tiles[k]
   if(tax(k)){
     g.note+=' −'+tax(k)
     p.stats.tax+=charge(g,i,tax(k))
   }else if(k===10){
     p.jailed=true
     g.note+=' · Lượt sau nghỉ hoặc bảo lãnh'
   }else if(k===3||k===13||k===30){
     bonus(g,p,...pick(k===13?fortune:chance))
   }else if(k===5||k===28){
     p.pos=k===5?28:5
     a.path.push(p.pos)
     g.note+=' → '+tiles[p.pos]
   }else if(k===16){
     a.airport=true
     g.note+=' · Chọn điểm đến'
   }else if(k===20){
     p.double=true
     g.note+=' · Nhân đôi lần thu tiền thuê kế tiếp'
   }else if(k===23){
     const target=properties.filter(key=>a.lots[key]?.owner===i&&!a.lots[key].mortgage&&a.lots[key].level<4).pop()
     if(target==null)bonus(g,p,'Hỗ trợ xây dựng',100)
     else{
       land.upgrade(a.lots[target],target,0)
       a.build=target
       g.note+=' · Nâng miễn phí '+tiles[target]
     }
   }else if(k===24)bonus(g,p,'Vòng quay may mắn',pick([-150,150]))
   else if(k===26)bonus(g,p,'Lãi tiền gửi',Math.max(50,Math.min(300,Math.floor(p.cash/10))))
   else if(lot&&lot.owner!==i)collect(g,i,k)
   else if(k&&(!lot||!lot.mortgage&&lot.level<4)){
     const cost=land.cost(g,k,lot)
     if(p.cash>=cost)a.offer=cost
     else g.note+=' · Thiếu '+(cost-p.cash)+' để '+(lot?'nâng cấp':'mua')
   }
 }
 function travel(g,b){
   const i=g.turn,p=g.players[i],a=g.board
   a.origin=p.pos
   a.rolled=true
   if(a.airport||a.skill==='fly'){
     if(a.airport)g.note=p.name+' chọn chuyến bay'
     a.airport=false
     a.path=[b.target]
     a.die=0
   }else{
     if(a.bailed){p.cash-=100;p.jailed=false}
     a.die=a.skill==='gold'?b.target:1+rand(6)
     a.path=Array.from({length:a.die},(_,n)=>(a.origin+n+1)%tiles.length)
     if(!a.skill)g.note=p.name+(a.bailed?' bảo lãnh −100 · tung ':' tung ')+a.die
     else g.note+=' · '+a.die+' bước'
     if(a.path.includes(0)){p.cash+=350;g.note+=' · Qua Bến +350'}
   }
   landOn(g,i,a.path.at(-1))
 }
 function nextEvent(g){
   const a=g.board
   if(a.cycle%4!==0){a.event=null;return}
   const [id,name,text]=pick(events.filter(([id])=>id!==a.lastEvent))
   a.lastEvent=id
   a.event={id,name,text}
   if(id==='storm'){
     const areas=properties.filter(k=>a.lots[k]?.level>0&&!a.lots[k].mortgage)
     if(areas.length){
       const k=pick(areas)
       land.downgrade(a.lots[k],k)
       a.event.text=tiles[k]+' mất một cấp nhà.'
     }else a.event.text='Các công trình vẫn an toàn.'
   }
   a.log.unshift(name+' · '+a.event.text)
 }
 function saveRound(g){
   const h=g.board.history
   h.push(g.players.map(p=>p.wealth))
   if(h.length>51)h.shift()
 }
 function endIfReady(g,end,roundOver){
   const a=g.board,live=seats(g)
   const teams=a.style==='teams'
   if(!(roundOver&&a.limit&&a.cycle>=a.limit)&&live.length>1&&(!teams||live.some(i=>i%2!==live[0]%2)))return false
   saveRound(g)
   if(teams){
     const totals=[0,0]
     for(const i of live)totals[i%2]+=g.players[i].wealth
     const best=Math.max(...totals)
     const winning=[0,1].filter(side=>totals[side]===best&&live.some(i=>i%2===side))
     a.winningSeats=g.players.flatMap((_,i)=>winning.includes(i%2)?[i]:[])
     end(g,a.winningSeats,winning.length===2?'Hai đội đồng hạng':winning[0]?'Đội Cam':'Đội Lam')
   }else{
     const best=Math.max(...live.map(i=>g.players[i].wealth))
     a.winningSeats=live.filter(i=>g.players[i].wealth===best)
     end(g,a.winningSeats)
   }
   return true
 }
 function nextTurn(g,t,end){
   const a=g.board,next=seats(g).find(j=>j>a.last)
   if(endIfReady(g,end,next==null))return
   if(next==null){
     saveRound(g)
     a.cycle++
     nextEvent(g)
     if(a.cycle%3===1)for(const p of g.players)if(!p.out)deal(p)
     wealth(g)
   }
   g.turn=next??seats(g)[0]
   a.managed=false
   a.usedSkill=false
   clock(g,t)
 }
 function nextBidder(g,i){
   const a=g.board,sale=a.auction
   // A standing bid is binding. A bidder unable to raise can still win.
   sale.eligible=sale.eligible.filter(j=>j===sale.leader||g.players[j].cash>=sale.next)
   const waiting=sale.eligible.filter(j=>j!==sale.leader)
   if(waiting.length){
     g.turn=waiting.find(j=>j>i)??waiting[0]
     return
   }
   const {k,leader,price:paid}=sale
   if(leader!=null){
     const winner=g.players[leader]
     winner.cash-=paid
     a.lots[k]={owner:leader,level:0,paid}
     g.note+=' · '+winner.name+' thắng đấu giá '+tiles[k]+' với '+paid
   }else g.note+=' · '+tiles[k]+' chưa có chủ'
   a.auctionResult={k,winner:leader,price:paid}
   delete a.auction
 }
 function cityBid(g,action){
   const i=g.turn,p=g.players[i],sale=g.board.auction
   const value=price(sale.k)
   // Bots protect a cash reserve, then bid more aggressively when rent is likely.
   const reserve=g.board.limit&&g.board.cycle>=g.board.limit-1?0:100
   const limit=g.board.difficulty==='easy'?value*.7:value+(g.board.cycle<16?value*(1+i%3)/10:0)
   const auto=action==='poll'&&p.bot&&sale.next<=Math.min(limit,p.cash-reserve)
   if(action==='bid'||auto){
     sale.leader=i
     sale.price=sale.next
     sale.next+=value/10
     g.note=p.name+' trả '+sale.price+' cho '+tiles[sale.k]
   }else{
     sale.eligible=sale.eligible.filter(j=>j!==i)
     g.note=p.name+' rút khỏi đấu giá '+tiles[sale.k]
   }
   nextBidder(g,i)
 }
 function bestDestination(g,indices){
   const a=g.board,p=g.players[g.turn]
   function score(k){
     const lot=a.lots[k]
     if(!lot){
       if(k===10)return -130
       if(tax(k))return -tax(k)
       if(k===26)return 120
       if(k===23)return 150
       if(special[k])return 15
       if(p.cash<price(k))return 0
       const friends=land.group(k).filter(n=>a.lots[n]?.owner===g.turn)
       return price(k)*.3+friends.length*125
     }
     if(lot.owner===g.turn)return lot.level<4&&!lot.mortgage&&p.cash>=land.cost(g,k,lot)?price(k)*.65:0
     return p.shield||ally(g,g.turn,lot.owner)?0:-land.nextRent(g,k,lot.level)
   }
   return indices.reduce((best,k)=>score(k)>score(best)?k:best)
 }
 function botSkill(g){
   const i=g.turn,p=g.players[i],a=g.board
   if(a.difficulty==='easy'||a.usedSkill)return
   const available=key=>p.skills.includes(key)&&canSkill(g,i,key)
   if(available('key'))return {action:'skill',skill:'key'}
   if(a.difficulty==='normal'&&rand(3)!==0)return
   if(available('magnet')){
     const {opponents,own}=targets(g,i,'magnet')
     const lot=own.sort((l,r)=>land.rent(g,r,a.lots[r].level)-land.rent(g,l,a.lots[l].level))[0]
     return {action:'skill',skill:'magnet',target:opponents.find(j=>!g.players[j].shield)??opponents[0],lot}
   }
   if(available('fly'))return {action:'skill',skill:'fly',target:bestDestination(g,properties.filter(k=>p.pos!==k))}
   if(available('gold')){
     const k=bestDestination(g,[1,2,3,4,5,6].map(d=>(p.pos+d)%tiles.length))
     return {action:'skill',skill:'gold',target:(k-p.pos+tiles.length)%tiles.length}
   }
   for(const key of ['shield','double','storm','swap']){
     if(available(key))return {action:'skill',skill:key,target:targets(g,i,key)[0]}
   }
 }
 function result(g,before){
   const a=g.board
   a.changes=g.players.map((p,j)=>p.cash-before[j])
   for(const [i,p] of g.players.entries())p.stats.earned+=Math.max(0,a.changes[i])
   a.log=[g.note,...(a.log||[])].slice(0,40)
   wealth(g)
 }
 function clearFX(a){
   Object.assign(a,{auctionResult:null,bailed:false,released:false,rolled:false,card:null,skill:null,build:null,path:[],finance:false})
 }
 function business(g,b,t,end){
   upgradeRoom(g)
   const a=g.board,i=g.turn,p=g.players[i]
   const before=g.players.map(q=>q.cash)
   const auto=b.action==='poll'&&!!p.bot
   const lot=a.lots[p.pos]
   if(a.trade||land.actions.includes(b.action)){
     land.action(g,b,t,tiles)
     clearFX(a)
     a.finance=true
     g.players.forEach((q,j)=>q.stats.earned+=Math.max(0,q.cash-before[j]))
     wealth(g)
     return
   }
   if(a.auction){
     check(['bid','withdraw','poll'].includes(b.action)&&a.auction.eligible.includes(i)&&a.auction.leader!==i)
     check(b.action!=='bid'||p.cash>=a.auction.next,'Không đủ tiền trả giá')
   }else if(a.airport){
     if(b.action==='poll')b={action:'fly',target:bestDestination(g,properties)}
     check(b.action==='fly'&&properties.includes(b.target))
   }else if(a.offer){
     check(['buy','pass','poll'].includes(b.action))
     check(a.offer===(a.legacyPrice??land.cost(g,p.pos,lot))&&p.cash>=a.offer&&(!lot||lot.owner===i&&lot.level<4&&!lot.mortgage))
   }else{
     if(auto)b=botSkill(g)||b
     if(b.action==='skill'){
       check(p.skills.includes(b.skill)&&canSkill(g,i,b.skill))
       const options=targets(g,i,b.skill)
       if(b.skill==='magnet')check(options.own.includes(b.lot)&&options.opponents.includes(b.target))
       else if(options.length)check(options.includes(b.target))
     }else if(p.jailed){
       check(['bail','release','poll'].includes(b.action))
       check(b.action!=='bail'||p.cash>=100,'Cần 100 để ra tù ngay')
     }else check(['roll','poll'].includes(b.action))
   }
   clearFX(a)
   if(!a.auction)a.last=i
   if(a.auction)cityBid(g,b.action)
   else if(a.offer){
     const reserve=a.difficulty==='easy'?250:a.difficulty==='hard'?50:100
     if(b.action==='buy'||(auto&&(lot||p.cash-a.offer>=reserve||a.limit&&a.cycle>=a.limit-1))){
       p.cash-=a.offer
       if(lot)land.upgrade(lot,p.pos,a.offer)
       else a.lots[p.pos]={owner:i,level:0,...(a.legacyPrice?{paid:a.offer}:{})}
       a.build=p.pos
       g.note=p.name+(lot?' nâng cấp ':' mua ')+tiles[p.pos]+' · −'+a.offer
     }else if(!lot){
       a.auction={k:p.pos,price:0,leader:null,next:a.offer/2,eligible:seats(g)}
       g.note=p.name+' mở đấu giá '+tiles[p.pos]+' từ '+a.auction.next
       nextBidder(g,i)
     }else g.note=p.name+' bỏ qua nâng cấp '+tiles[p.pos]
     delete a.legacyPrice
     a.offer=0
   }else{
     if(b.action==='skill'){
       useSkill(g,i,b)
       if(!['gold','fly'].includes(a.skill)){
         result(g,before)
         if(!endIfReady(g,end,false)&&auto)clock(g,t)
         return
       }
     }
     if(p.jailed){
       a.bailed=b.action==='bail'||auto&&p.cash>=450
       a.released=!a.bailed
       if(a.released){
         p.jailed=false
         g.note=p.name+' nghỉ một lượt và ra tù'
       }
     }
     if(!a.released)travel(g,b)
     if(a.style==='survival'&&a.cycle>10&&!a.airport&&!p.out){
       const fee=(a.cycle-10)*60
       g.note+=' · Phí sinh tồn −'+fee
       p.stats.tax+=charge(g,i,fee)
       // The fee can force a sale of the very property just landed on.
       if(p.out||p.cash<a.offer||(a.offer&&a.offer!==land.cost(g,p.pos,a.lots[p.pos])))a.offer=0
     }
   }
   result(g,before)
   if(a.offer||a.airport||a.auction)return clock(g,t)
   nextTurn(g,t,end)
 }
 return {business,view,settings,start,upgradeRoom,validateStart,styles,difficulties,special,properties,skills,canSkill,targets,price,rent,tax,cityCost,tiles,cityArrival,cityRollTime,cityStepTime}
})()
if(typeof module==='object')module.exports=cityRules
