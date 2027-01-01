const gameEngine=(()=>{
const randomInt=typeof module==='object'?require('node:crypto').randomInt:n=>Math.floor(Math.random()*n)
function randomName(players=[]){
 const animals=['Mèo','Cáo','Sóc','Gấu','Thỏ','Hổ','Cú','Sói','Rái Cá','Hươu','Cún','Nhím']
 const traits=['Tinh Nghịch','Mơ Màng','Chớp','Lém Lỉnh','Đánh Úp','Tí Hon','Tàng Hình','Mặt Trăng','May Mắn','Nắng','Mây','Băng']
 const animal=animals[randomInt(animals.length)]
 const options=traits.filter(t=>animal.length+t.length<=13)
 const base=animal+' '+options[randomInt(options.length)]
 let suffix=randomInt(900)+100
 while(players.some(p=>p.name===base+' '+suffix))suffix=suffix===999?100:suffix+1
 return base+' '+suffix
}
function check(ok,msg='Thao tác không hợp lệ'){if(!ok)throw Object.assign(Error(msg),{client:true})}
// 52 is the physical +4. Only the visible top uses 53–56 for its chosen color.
const suit=c=>c>=52?c-53:c>=48?c-48:Math.floor(c/12)
const rank=c=>c>=52?13:c>=48?12:c%12
const next=(g,k=1)=>(g.turn+(g.direction||1)*k+g.players.length)%g.players.length
function shuffle(cards){
 for(let i=cards.length-1;i>0;i--){
   const j=randomInt(i+1)
   ;[cards[i],cards[j]]=[cards[j],cards[i]]
 }
 return cards
}
function freshDeck(){
 return shuffle([...Array.from({length:104},(_,i)=>i%52),52,52,52,52])
}
const emptyStats=()=>({plays:0,draws:0,penalties:0})
const stats=p=>p.stats??=emptyStats()
function deal(g){
 g.round=(g.round||0)+1
 g.deck=freshDeck()
 g.choosing=false
 g.uno=null
 g.effects=[]
 g.used=[]
 g.direction=1
 g.drawn=false
 g.didDraw=false
 for(const p of g.players){
   p.cards=g.deck.splice(-7)
   p.stats=emptyStats()
 }
 const i=g.deck.findIndex(c=>rank(c)>0&&rank(c)<9)
 g.top=g.deck.splice(i,1)[0]
 g.face=g.top
}
function draw(g,p,n=1){
 let count=0
 while(count<n){
   if(!g.deck.length)g.deck=shuffle(g.used.splice(0))
   if(!g.deck.length)break
   p.cards.push(g.deck.pop())
   count++
 }
 if(count)stats(p).draws+=count
 return count
}
function valid(g,c){
 return Number.isInteger(c)&&(suit(c)===suit(g.top)||rank(c)===rank(g.top))
}
function playable(g,hand,i){
 if(g.choosing)return false
 if(g.drawn&&i!==hand.length-1)return false
 if(hand[i]===52)return !hand.some(c=>suit(c)===suit(g.top))
 return valid(g,hand[i])
}
function move(g,i,color,timeout=false){
 const p=g.players[g.turn]
 if(i!==-1){
   check(Number.isInteger(i)&&playable(g,p.cards,i),'Hãy chọn lá hợp lệ')
   if((p.cards[i]===52||rank(p.cards[i])===9)&&color!==undefined)
     check(Number.isInteger(color)&&color>=0&&color<4,'Hãy chọn màu tiếp theo')
 }
 g.uno=null
 g.last=g.turn
 g.lastCard=i===-1?null:p.cards[i]
 g.didDraw=false
 if(i===-1){
   if(g.drawn)g.note=p.name+' giữ lá vừa rút'
   else{
     const count=draw(g,p)
     g.didDraw=count>0
     g.note=p.name+(count?' rút 1 lá':' hết bài để rút, qua lượt')
     if(!timeout&&count&&playable(g,p.cards,p.cards.length-1)){
       g.drawn=true
       return
     }
   }
   if(timeout)g.note+=' (hết giờ)'
 }else{
   const c=p.cards[i],r=rank(c)
   p.cards.splice(i,1)
   stats(p).plays++
   g.used.push(g.face??g.top)
   g.top=g.face=c
   if(r===13&&color===undefined){
     g.choosing=true
     g.drawn=false
     g.note=p.name+' đã đánh +4, đang chọn màu'
     return
   }
   resolveCard(g,c,color)
   return
 }
 g.drawn=false
 g.turn=next(g)
}
function resolveCard(g,c,color){
   const p=g.players[g.turn],target=g.players[next(g)],r=rank(c)
   let step=1
   g.note=p.name+' đánh '+r+' '+['đỏ','lam','vàng','lục'][suit(c)]
   if(r===9&&color!==undefined){g.top=color*12+9;g.note=p.name+' chọn màu '+['đỏ','lam','vàng','lục'][color]}
   if(r===10){step=2;g.note=p.name+' bỏ lượt '+target.name}
   const effect={seq:g.version+1,rank:r,source:g.turn,target:next(g),count:0}
   if(r===11||r===13){
     step=2
     const amount=r===13?4:2
     if(r===13)g.top=53+color
     effect.before=target.cards.length
     effect.count=draw(g,target,amount)
     stats(p).penalties+=effect.count
     effect.after=target.cards.length
     const chosen=r===13?' chọn '+['đỏ','lam','vàng','lục'][color]:''
     const missing=effect.count<amount?' (hết bài rút)':''
     g.note=p.name+' đánh +'+amount+chosen+', '+target.name+' rút '+effect.count+' lá'+missing+' ('+effect.before+' → '+effect.after+') và mất lượt'
   }
   if(r===12){
     g.direction=-(g.direction||1)
     if(g.players.length===2)step=2
     g.note=p.name+' đảo chiều'
   }
   if(r===0){step=0;g.note=p.name+' đánh 0, đi tiếp'}
   if(r===0||r>=9){
     effect.color=suit(g.top)
     effect.direction=g.direction||1
     g.effects=[...(g.effects||[]),effect].slice(-12)
   }
   if(p.cards.length===1)g.note+=' • Còn 1 lá!'
   if(!p.cards.length){g.drawn=false;g.winner=p.name;p.wins=(p.wins||0)+1;return}
   g.drawn=false
   g.turn=next(g,step)
}
function suitCounts(hand,except=-1){
 const counts=[0,0,0,0]
 for(let i=0;i<hand.length;i++)if(i!==except&&hand[i]!==52)counts[suit(hand[i])]++
 return counts
}
function suggestColor(hand,except=-1){
 const counts=suitCounts(hand,except)
 return counts.indexOf(Math.max(...counts))
}
// Bots and on-demand hints use the same information: our cards, the visible
// discard, turn order and public hand sizes. Always return an unsorted index.
function suggest(g,hand){
 if(g.winner||g.choosing||g.turn==null||(g.me!=null&&g.me!==g.turn))return -1
 const counts=suitCounts(hand)
 const n=g.players.length
 const target=g.players[next(g)]
 const threat=(target.count??target.cards?.length)<=2
 let best=-1,score=-Infinity
 for(let i=0;i<hand.length;i++){
   if(!playable(g,hand,i))continue
   const c=hand[i],r=rank(c)
   const again=r===0||(n===2&&r>=10)
   const strength=r===13||r===9?Math.max(...counts):counts[suit(c)]
   let value=Math.min(6,strength)
   if(again){
     const remaining=hand.filter((_,j)=>i!==j)
     const top=r===13?53+suggestColor(remaining):c
     const follows=remaining.some((_,j)=>playable({top},remaining,j))
     // Prefer a winning two-card sequence over blocking another player.
     if(follows&&remaining.length===1)return i
     value+=follows?10:-6
   }
   if(r===13)value+=threat?25:-8
   else if(r===11)value+=threat?20:3
   else if(r===10||r===12)value+=threat?14:2
   if(value>score){best=i;score=value}
 }
 return best
}
function botMove(g){
 const hand=g.players[g.turn].cards
 const best=suggest(g,hand)
 move(g,best,suggestColor(hand,best))
}
function clock(g,now){
 g.deadline=g.winner?null:now+(g.players[g.turn].bot?1500:20000)
}
function settleUno(g,actor,catching){
 const target=g.uno.seat
 const player=g.players[target]
 const before=player.cards.length
 if(catching){
   check(draw(g,player,1)===1,'Không còn bài để rút')
   stats(g.players[actor]).penalties++
 }
 g.uno=null
 g.note=catching?g.players[actor].name+' bắt '+player.name+' quên UNO • Rút 1 lá':player.name+' báo UNO!'
 g.events=[...g.events,g.note].slice(-30)
 const event={seq:g.version+1,kind:catching?'caught':'called',source:actor,target,before,after:player.cards.length,count:catching?1:0}
 g.effects=[...(g.effects||[]),event].slice(-12)
}
function finish(g,now){
 if(g.lastCard!=null&&!g.winner&&g.players[g.last].cards.length===1){
   const bot=g.players[g.last].bot
   if(bot&&randomInt(4)!==0)g.note+=' • UNO!'
   else g.uno={seat:g.last,botAt:!bot&&(g.deck.length||g.used.length)&&g.players.some(p=>p.bot)?now+3000:null}
 }
 const line=g.note+(g.winner?' • Thắng!':' → '+g.players[g.turn].name)
 g.events=[...(g.events||[]),line].slice(-30)
 if(!g.drawn||g.players[g.turn].bot)clock(g,now)
 if(g.uno?.botAt&&g.players[g.turn].bot)g.deadline=now+4100
}
function action(g,b,now=Date.now()){

 const p=g.players.find(x=>x.id===b.id)
 if(b.action==='join'&&!p){
 check(g.turn===undefined&&g.players.length<10,'Phòng đã chơi hoặc đã đầy')
 let name=String(b.name||'').trim().slice(0,18)
 if(!name)name=randomName(g.players)
 check(!g.players.some(x=>x.name===name),'Tên đã được dùng')
 g.players.push({name,id:b.id,cards:[]})
 if(b.solo&&g.players.length===1){
   const count=Number.isInteger(b.bots)&&b.bots>=1&&b.bots<=9?b.bots:1
   for(const bot of ['Mèo Máy','Cáo Đỏ','Gấu Trúc','Thỏ Ngọc','Sóc Nâu','Cú Đêm','Hổ Con','Cún Bông','Rái Cá'].slice(0,count))
     g.players.push({name:name===bot?bot+' ★':bot,bot:true,cards:[]})
 }
 }else{
 check(p,'Bạn chưa vào phòng')
 if(g.turn!=null&&!g.deck&&!g.winner){g.deck=freshDeck();g.used=[];g.direction=1}
 if(g.uno?.botAt&&now>=g.uno.botAt&&(g.deck.length||g.used.length)){
   settleUno(g,g.players.findIndex(x=>x.bot),true)
   return true
 }
 if(g.deadline&&now>=g.deadline&&!g.winner){
   if(g.choosing){
     g.choosing=false
     resolveCard(g,52,randomInt(4))
     g.note+=' • Tự chọn màu khi hết giờ'
     finish(g,now)
     return true
   }
   const bot=g.players[g.turn].bot
   if(bot)botMove(g)
   else move(g,-1,undefined,true)
   finish(g,now)
   return true
 }
 if(b.action==='uno'||b.action==='catch'){
   const actor=g.players.indexOf(p)
   const catching=b.action==='catch'
   check(!g.winner&&g.uno&&b.version===g.version&&g.uno.seat===b.target,'Đã hết cơ hội báo hoặc bắt UNO')
   check(g.players[b.target].cards.length===1&&catching===(actor!==b.target))
   settleUno(g,actor,catching)
   return true
 }
 if(b.action==='start'){
 check(p===g.players[0]&&g.players.length>=2&&(g.turn===undefined||g.winner))
 if(g.winner&&b.version!=null)check(b.version===g.version,'Ván đã thay đổi')
 deal(g)
 g.turn=0;g.winner=null;g.note='Ván mới';g.events=[];g.last=null;g.lastCard=null;clock(g,now)
 }else if(b.action==='color'){
   check(g.choosing&&g.players[g.turn]===p&&b.version===g.version,'Lượt đã thay đổi')
   check(Number.isInteger(b.color)&&b.color>=0&&b.color<4,'Hãy chọn màu tiếp theo')
   g.choosing=false
   resolveCard(g,52,b.color)
   finish(g,now)
 }else if(b.action==='play'){
   check(!g.choosing,'Hãy chọn màu tiếp theo')
 check(!g.winner&&g.players[g.turn]===p&&b.version===g.version,'Lượt đã thay đổi')
 move(g,b.index,b.color)
 if(g.choosing)g.deadline=now+10000
 else finish(g,now)
 }else check(['join','poll'].includes(b.action))
 }
 return b.action!=='poll'
}
function view(g,me){
 check(g.players[me],'Bạn chưa vào phòng')
 const {mode,version,round,turn,top,face,direction,choosing,drawn,didDraw,deadline,last,lastCard,winner,note,publicRoom}=g
 return {mode,version,round,turn,top,face,direction,choosing,drawn,didDraw,deadline,last,lastCard,winner,note,publicRoom,me,
   hand:g.players[me].cards.slice(),deckCount:g.deck?.length||0,usedCount:g.used?.length||0,
   players:g.players.map(({name,cards,wins=0,stats={}})=>{
     const {plays=0,draws=0,penalties=0}=stats
     return {name,count:cards.length,wins,stats:{plays,draws,penalties}}
   }),
   uno:g.uno&&{...g.uno},effects:g.effects?.map(e=>({...e})),events:g.events?.slice(),
   waitingMessages:g.waitingMessages?.map(m=>({...m}))}
}
return {action,check,randomName,valid,suit,rank,next,playable,view,suggest,suggestColor}
})()
if(typeof module==='object')module.exports=gameEngine
