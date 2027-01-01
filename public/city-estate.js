// Shared by the online game, solo opponents and price previews.
const cityEstate=(()=>{
 const {check}=typeof module==='object'?require('./engine'):gameEngine
 const levels=['Nhà phố','Biệt thự','Cao ốc','Khách sạn','Kỳ quan']
 const groups=[[1,2,4],[6,7,9],[11,12,14],[15,17,19],[21,22,25],[27,29,31]]
 const colors=['#ff906d','#48decc','#ffd35f','#a990ff','#f488cc','#64c9ff']
 const coastal=[6,9,12,14,15,21,25,29,31]
 const actions=['mortgage','redeem','sell','trade','accept','decline']
 const group=k=>groups.find(set=>set.includes(Number(k)))||[]
 const color=k=>colors[groups.indexOf(group(k))]
 const price=k=>100+20*k
 const cost=(g,k,lot)=>lot?price(k)*(g.board.event?.id==='inflation' ? .75 : .5):price(k)
 const mortgage=(k,lot)=>price(k)*(2+lot.level)/4
 const redeem=(k,lot)=>Math.ceil((lot.mortgage||0)*11/10)
 const sale=(k,lot)=>price(k)/(lot.level?4:2)
 const value=(g,k,lot)=>Math.round(price(k)*(1+lot.level/2)*(g.board.event?.id==='boom'?1.3:1))-redeem(k,lot)
 // A transferred plot's price covers existing buildings. Only later work adds
 // to the cost basis. Store explicit costs just for discounted/inflated levels.
 function investment(k,lot){
   let total=lot.paid??price(k)
   for(let l=(lot.boughtLevel||0)+1;l<=lot.level;l++)total+=lot.spending?.[l]??price(k)/2
   return total
 }
 function upgrade(lot,k,amount=price(k)/2){
   check(lot.level<levels.length-1&&!lot.mortgage,'Không thể nâng cấp')
   check(Number.isSafeInteger(amount)&&amount>=0)
   lot.level++
   if(amount!==price(k)/2){
     lot.spending??={}
     lot.spending[lot.level]=amount
   }
 }
 function downgrade(lot,k){
   check(lot.level>0&&!lot.mortgage,'Không thể hạ cấp')
   if(lot.boughtLevel===lot.level){
     lot.paid=Math.round((lot.paid??price(k))*(1+lot.level)/(2+lot.level))
     lot.boughtLevel--
   }
   if(lot.spending){
     delete lot.spending[lot.level]
     if(!Object.keys(lot.spending).length)delete lot.spending
   }
   lot.level--
 }
 function complete(g,k,owner=g.board.lots[k]?.owner){
   const lots=g.board.lots,district=group(k)
   return owner!=null&&district.length>0&&district.every(j=>(j===+k||lots[j]?.owner===owner)&&!lots[j]?.mortgage)
 }
 function rent(g,k,level,prospectiveOwner){
   if(g.board.lots[k]?.mortgage)return 0
   const event=g.board.event?.id
   // Apply integer percentages before rounding to keep half-unit rents exact.
   let fee=price(k)*[35,70,120,175,280][level]
   if(complete(g,k,prospectiveOwner))fee*=1.5
   if(event==='slump')fee/=2
   if(event==='tour'&&coastal.includes(Number(k)))fee*=2
   return Math.round(fee/100)
 }
 // Purchase previews must include the bonus for completing a district.
 function nextRent(g,k,level,owner=g.board.lots[k]?.owner){
   return rent(g,k,level,owner)*(g.players[owner]?.double?2:1)
 }
 const label=(tiles,k)=>tiles?.[k]||'ô '+k
 function sell(g,k){
   const lots=g.board.lots,lot=lots[k],p=g.players[lot.owner]
   const amount=sale(k,lot)
   p.cash+=amount
   if(lot.level===0)delete lots[k]
   else downgrade(lot,k)
   return amount
 }
 // Sell improvements first. Break a complete district only as a last resort.
 function liquidate(g,i,tiles){
   const p=g.players[i],lots=g.board.lots
   const sold=new Set()
   let raised=0
   while(p.cash<0){
     const available=Object.keys(lots).filter(k=>lots[k].owner===i&&!lots[k].mortgage)
     if(!available.length)break
     const priority=k=>lots[k].level>0?0:complete(g,k)?2:1
     const k=available.sort((a,b)=>priority(a)-priority(b)||sale(a,lots[a])-sale(b,lots[b]))[0]
     raised+=sell(g,k)
     sold.add(label(tiles,k))
   }
   if(raised)g.note=(g.note||'')+' · Bán tài sản tại '+[...sold].join(', ')+' +'+raised
   return raised
 }
 function canManage(g,i=g.turn){
   const a=g.board,p=g.players[i]
   return !!(p&&!p.out&&!p.jailed&&!g.winner&&i===g.turn&&a&&!a.managed&&!a.offer&&!a.trade&&!a.auction&&!a.airport&&!a.debt&&!a.draw&&!a.arrival)
 }
 function checkedLot(g,k){
   check(Number.isInteger(k)&&group(k).length>0,'Ô đất không hợp lệ')
   const lot=g.board.lots[k]
   check(lot&&!g.players[lot.owner].out,'Khu đất chưa có chủ')
   return lot
 }
 function validateTrade(g,{from,to,k,give,amount}){
   const wanted=checkedLot(g,k)
   check(wanted.owner===to&&from!==to&&!wanted.mortgage,'Không thể giao dịch khu đất này')
   check(Number.isSafeInteger(amount)&&amount>=0&&amount<=g.players[from].cash,'Số tiền đề nghị không hợp lệ')
   if(give==null)check(amount>=value(g,k,wanted),'Giá mua tối thiểu bằng giá trị khu đất')
   else{
     const offered=checkedLot(g,give)
     check(offered.owner===from&&!offered.mortgage,'Không thể dùng khu đất này để đổi')
   }
 }
 function botAccepts(g,{k,give,amount}){
   const a=g.board
   const offered=amount+(give==null?0:value(g,give,a.lots[give]))
   const premium=complete(g,k) ? .35 : a.difficulty==='hard' ? .2 : a.difficulty==='easy'?0:.1
   return offered>=Math.round(value(g,k,a.lots[k])*(1+premium))
 }
 function propose(g,b,t,tiles){
   const from=g.turn,k=b.target,to=checkedLot(g,k).owner
   const trade={from,to,k,give:b.give??null,amount:b.amount,remaining:g.deadline-t}
   validateTrade(g,trade)
   const buyer=g.players[from],seller=g.players[to]
   g.board.trade=trade
   g.turn=to
   g.deadline=t+(seller.bot?1200:15000)
   const payment=[trade.give==null?null:label(tiles,trade.give),trade.amount||null].filter(Boolean)
   g.note=buyer.name+' đề nghị mua '+label(tiles,k)+' của '+seller.name+' bằng '+payment.join(' + ')
 }
 function respond(g,b,t,tiles){
   const a=g.board,trade=a.trade
   const {from,to,k,give,amount,remaining}=trade
   check(g.turn===to&&['accept','decline','poll'].includes(b.action),'Chờ chủ đất trả lời')
   const buyer=g.players[from],seller=g.players[to]
   const accept=b.action==='accept'||b.action==='poll'&&seller.bot&&botAccepts(g,trade)
   if(accept){
     validateTrade(g,trade)
     const wanted=a.lots[k],offered=a.lots[give]
     const paid=amount+(offered?value(g,give,offered):0)
     buyer.cash-=amount
     seller.cash+=amount
     a.lots[k]={owner:from,level:wanted.level,paid,boughtLevel:wanted.level}
     if(offered)a.lots[give]={owner:to,level:offered.level,paid:paid-amount,boughtLevel:offered.level}
     g.note=buyer.name+' nhận '+label(tiles,k)+' · '+seller.name+' nhận '+[give==null?null:label(tiles,give),amount||null].filter(Boolean).join(' + ')
   }else g.note=seller.name+(b.action==='poll'&&!seller.bot?' hết giờ':' từ chối')+' · '+label(tiles,k)
   delete a.trade
   g.turn=from
   g.deadline=t+remaining
 }
 function manage(g,b,tiles){
   const i=g.turn,p=g.players[i],k=b.target,lot=checkedLot(g,k)
   check(lot.owner===i,'Bạn không sở hữu khu đất này')
   const location=label(tiles,k)
   if(b.action==='redeem'){
     check(lot.mortgage,'Khu đất chưa thế chấp')
     const amount=redeem(k,lot)
     check(p.cash>=amount,'Bạn chưa đủ tiền chuộc đất')
     p.cash-=amount
     delete lot.mortgage
     g.note=p.name+' chuộc '+location+' −'+amount
   }else{
     check(!lot.mortgage,'Cần chuộc đất trước')
     if(b.action==='sell'){
       const what=lot.level?'hạ một cấp':'bán đất'
       g.note=p.name+' '+what+' tại '+location+' +'+sell(g,k)
     }else{
       check(b.action==='mortgage')
       lot.mortgage=mortgage(k,lot)
       p.cash+=lot.mortgage
       g.note=p.name+' thế chấp '+location+' +'+lot.mortgage
     }
   }
 }
 function action(g,b,t,tiles){
   const a=g.board,before=g.players.map(p=>p.cash)
   if(a.trade)respond(g,b,t,tiles)
   else{
     check(canManage(g),'Chỉ giao dịch một lần trước khi tung')
     if(b.action==='trade')propose(g,b,t,tiles)
     else manage(g,b,tiles)
   }
   a.managed=true
   a.last=a.trade?.from??g.turn
   a.changes=g.players.map((p,j)=>p.cash-before[j])
   a.log=[g.note,...(a.log||[])].slice(0,40)
   return true
 }
 return {levels,groups,colors,actions,price,cost,value,investment,upgrade,downgrade,rent,nextRent,mortgage,redeem,sale,group,color,complete,canManage,sell,liquidate,action}
})()
if(typeof module==='object')module.exports=cityEstate
