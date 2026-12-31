const gameEngine=(()=>{
const randomInt=typeof module==='object'?require('node:crypto').randomInt:n=>Math.floor(Math.random()*n)
function check(ok,msg='Thao tác không hợp lệ'){if(!ok)throw Object.assign(Error(msg),{client:true})}
function draw(p,n=1){
 while(n--)p.cards.push(randomInt(4)*12+randomInt(12))
}
function valid(g,c){return Math.floor(c/12)===Math.floor(g.top/12)||c%12===g.top%12}
function move(g,i,color){
 const p=g.players[g.turn], n=g.players.length
 g.last=g.turn
 g.lastCard=i===-1?null:p.cards[i]
 const next=g.players[(g.turn+1)%n].name
 let step=1
 if(i===-1){draw(p);g.note=p.name+' rút bài'}
 else{
 const c=p.cards[i]
 check(Number.isInteger(i)&&valid(g,c),'Hãy chọn cùng màu hoặc cùng ký hiệu')
 if(c%12===9&&color!==undefined)check(Number.isInteger(color)&&color>=0&&color<4)
 p.cards.splice(i,1)
 g.top=c
 g.note=p.name+' đánh '+[0,1,2,3,4,5,6,7,8,9,'⊘','+2'][c%12]+' '+['đỏ','lam','vàng','lục'][Math.floor(c/12)]
 if(!p.cards.length){g.winner=p.name;p.wins=(p.wins||0)+1;return}
 if(c%12===9&&color!==undefined){g.top=color*12+9;g.note=p.name+' chọn màu '+['đỏ','lam','vàng','lục'][color]}
 if(c%12===10){step=2;g.note=p.name+' bỏ lượt '+next}
 if(c%12===11){draw(g.players[(g.turn+1)%n],2);g.note=p.name+' đánh +2, '+next+' rút 2 lá'}
 if(c%12===0){step=0;g.note=p.name+' đánh 0, đi tiếp'}
 }
 g.turn=(g.turn+step)%n
}
function botMove(g){
   const hand=g.players[g.turn].cards
   const counts=[0,0,0,0]
   for(const card of hand)counts[Math.floor(card/12)]++
   const threat=g.players[(g.turn+1)%g.players.length].cards.length<=2
   const score=c=>counts[Math.floor(c/12)]+({0:7,10:5,11:threat?10:3}[c%12]||0)
   const best=hand.filter(c=>valid(g,c)).sort((a,b)=>score(b)-score(a))[0]
   if(best!==undefined)counts[Math.floor(best/12)]--
   move(g,hand.indexOf(best),counts.indexOf(Math.max(...counts)))
}
function clock(g,now){
 g.deadline=g.winner?null:now+(g.players[g.turn].bot?1500:20000)
}
function finish(g,now,expired=false){
 if(expired)g.note=g.players[g.last].name+' hết giờ, rút 1 lá'
 const line=g.note+(g.winner?' • Thắng!':' → '+g.players[g.turn].name)
 g.events=[...(g.events||[]),line].slice(-30)
 clock(g,now)
}
function action(g,b,now=Date.now()){

 const p=g.players.find(x=>x.id===b.id)
 if(b.action==='join'&&!p){
 check(g.turn===undefined&&g.players.length<10,'Phòng đã chơi hoặc đã đầy')
 const name=String(b.name||'').trim().slice(0,18)||'Khách'
 check(!g.players.some(x=>x.name===name),'Tên đã được dùng')
 g.players.push({name,id:b.id,cards:[]})
 if(b.solo&&g.players.length===1){
   const count=Number.isInteger(b.bots)&&b.bots>=1&&b.bots<=9?b.bots:1
   for(const bot of ['Mèo Máy','Cáo Đỏ','Gấu Trúc','Thỏ Ngọc','Sóc Nâu','Cú Đêm','Hổ Con','Cún Bông','Rái Cá'].slice(0,count))
     g.players.push({name:name===bot?bot+' ★':bot,bot:true,cards:[]})
 }
 }else{
 check(p,'Bạn chưa vào phòng')
 if(g.deadline&&now>=g.deadline&&!g.winner){
   const bot=g.players[g.turn].bot
   if(bot)botMove(g)
   else move(g,-1)
   finish(g,now,!bot)
   return true
 }
 if(b.action==='start'){
 check(p===g.players[0]&&g.players.length>=2&&(g.turn===undefined||g.winner))
 g.players.forEach(x=>{x.cards=[];draw(x,6)})
 g.turn=0;g.top=randomInt(48);g.winner=null;g.note='Ván mới';g.events=[];g.last=null;g.lastCard=null;clock(g,now)
 }else if(b.action==='play'){
 check(!g.winner&&g.players[g.turn]===p&&b.version===g.version,'Lượt đã thay đổi')
 move(g,b.index,b.color)
 finish(g,now)
 }else check(['join','poll'].includes(b.action))
 }
 return b.action!=='poll'
}
return {action,check,valid}
})()
if(typeof module==='object')module.exports=gameEngine
