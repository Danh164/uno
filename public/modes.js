const modes=(()=>{
 const core=typeof module==='object'?require('./engine'):gameEngine
 const {check}=core
 const random=typeof module==='object'?require('node:crypto').randomInt:n=>Math.floor(Math.random()*n)
 const pick=a=>a[random(a.length)]
 function shuffle(a){
   for(let i=a.length-1;i>0;i--){
     const j=random(i+1)
     ;[a[i],a[j]]=[a[j],a[i]]
   }
   return a
 }
 const more=typeof module==='object'?require('./party'):party
 const names={...more.names,uno:'Uno FO',cats:'Mèo Nổ',wolves:'Ma Sói'}
 const roles={wolf:'🐺 Ma sói',guard:'🛡️ Bảo vệ',seer:'🔮 Tiên tri',villager:'🌾 Dân làng'}
 const items={shield:'Gỡ bom',scan:'Soi bài',skip:'Bỏ lượt',reverse:'Đảo chiều',bottom:'Rút đáy',shuffle:'Xáo bài',bomb:'Bom!'}
 const min=mode=>mode==='wolves'?5:mode==='spy'?3:2
 const max=mode=>mode==='horse'?4:mode==='city'?8:10
 const teamNames=['Xanh','Cam']
 const teamSize=(g,team)=>g.players.filter(p=>p.team===team).length
 const teamsReady=g=>g.players.length>=4&&teamSize(g,0)===teamSize(g,1)
 const alive=g=>g.players.map((p,i)=>i).filter(i=>!g.players[i].out)
 const log=(g,text)=>{g.note=text;g.events=[text,...g.events].slice(0,16)}
 function end(g,winner,winners){
   g.winner=winner
   g.deadline=null
   for(const i of winners)g.players[i].wins=(g.players[i].wins||0)+1
 }
 function start(g,now){
   g.turn=0
   g.round=(g.round||0)+1
   g.day=1
   g.winner=null
   g.events=[]
   g.messages=[]
   g.chatSeq=0
   g.ballot=[]
   for(const p of g.players)Object.assign(p,{out:false,cards:[],memo:[],protected:null})
   if(g.mode==='cats'){
     g.catEvent=null
     g.catDir=1
     const n=g.players.length
     g.placing=false
     const pool=shuffle(Array.from({length:46*Math.ceil(n/5)},(_,i)=>['scan','skip','bottom','shuffle','reverse'][i%5]))
     for(const p of g.players)Object.assign(p,{cards:['shield',...pool.splice(0,7)],saves:0,toolsUsed:0})
     g.catDeck=shuffle([...pool,...Array(n-1).fill('bomb'),...Array(n===5?1:2).fill('shield')])
     g.deadline=now+20000
     log(g,'Đánh bài tùy ý rồi rút một lá để kết thúc lượt.')
   }else{
     g.sideWins??={wolf:0,village:0}
     const roles=['wolf','guard','seer',...(g.players.length>=7?['wolf']:[])]
     while(roles.length<g.players.length)roles.push('villager')
     shuffle(roles).forEach((role,i)=>g.players[i].role=role)
     log(g,'Đêm đầu tiên buông xuống.')
     phase(g,'night',now)
   }
 }
 function nextCat(g,now){
   const left=alive(g)
   if(g.teams){
     const team=g.players[left[0]].team
     if(left.every(i=>g.players[i].team===team)){
       const winners=g.players.flatMap((p,i)=>p.team===team?[i]:[])
       return end(g,'Đội '+teamNames[team],winners)
     }
   }
   if(left.length===1)return end(g,g.players[left[0]].name,left)
   if(g.catDir===-1)left.reverse()
   g.turn=left.find(i=>(i-g.turn)*g.catDir>0)??left[0]
   g.deadline=now+(g.players[g.turn].bot?1400:20000)
 }
 function catMove(g,b,now){
   const actor=g.turn,p=g.players[actor],deck=g.catDeck
   if(g.placing){
     check(b.action==='place','Hãy đặt lại bom trước')
     check(Number.isInteger(b.position)&&b.position>=0&&b.position<=deck.length,'Vị trí không hợp lệ')
     deck.splice(b.position,0,'bomb')
     g.placing=false
     g.catEvent={actor,type:'place'}
     log(g,p.name+' đã bí mật đặt lại bom.')
     return nextCat(g,now)
   }
   check(b.action==='draw'||b.action==='tool')
   if(b.action==='tool'){
     const k=p.cards.indexOf(b.tool)
     check(k>=0&&['scan','shuffle','skip','reverse','bottom'].includes(b.tool))
     if(b.tool==='scan'){
       check(!p.memo.length)
       p.memo=deck.slice(0,3)
     }
     if(b.tool==='shuffle'){shuffle(deck);p.memo=[]}
     if(b.tool==='reverse')g.catDir*=-1
     p.cards.splice(k,1)
     p.toolsUsed++
     g.catEvent={actor,type:b.tool}
     log(g,p.name+' dùng '+items[b.tool]+'.')
     if(['reverse','skip'].includes(b.tool)){
       p.memo=[]
       return nextCat(g,now)
     }
     if(b.tool!=='bottom')return
   }
   const bottom=b.action==='tool'
   const card=bottom?deck.pop():deck.shift()
   p.memo=[]
   g.catEvent={actor,type:'draw',card,bottom}
   if(card!=='bomb'){
     p.cards.push(card)
     log(g,p.name+(bottom?' rút một lá dưới đáy.':' rút một lá.'))
   }else if(p.cards.includes('shield')){
     p.cards.splice(p.cards.indexOf('shield'),1)
     p.saves++
     g.placing=true
     g.catEvent.blocked=true
     g.deadline=now+(p.bot?1500:20000)
     log(g,p.name+' gỡ bom và đang chọn vị trí đặt lại.')
     return
   }else{
     p.out=true
     p.cards=[]
     log(g,p.name+' trúng bom và bị loại!')
   }
   nextCat(g,now)
 }
 function phase(g,name,now){
   g.phase=name
   g.packChat=[]
   g.votes={}
   const required=actors(g)
   g.deadline=now+(required.some(i=>!g.players[i].bot)?(name==='night'?25000:60000):2200)
 }
 function actors(g){
   return alive(g).filter(i=>g.phase==='day'||g.players[i].role!=='villager')
 }
 function choices(g,i){
   const p=g.players[i]
   if(!actors(g).includes(i))return []
   return alive(g).filter(j=>{
     if(g.phase==='day')return j!==i
     if(p.role==='guard')return p.protected!==j
     return j!==i&&(p.role!=='wolf'||g.players[j].role!=='wolf')
   })
 }
 function tally(votes){
   const counts=new Map()
   for(const v of votes)counts.set(v,(counts.get(v)||0)+1)
   const best=[...counts].sort((a,b)=>b[1]-a[1])
   return best[0]?.[1]===best[1]?.[1]?null:best[0][0]
 }
 function resolve(g,now){
   const night=g.phase==='night'
   const ballots=[]
   if(!night)g.ballot=[]
   let saved=null
   for(const i of actors(g)){
     const p=g.players[i]
     let target=g.votes[i]
     if(p.bot){
       const options=choices(g,i)
       const known=options.find(j=>p.memo.some(m=>m.seat===j&&m.wolf))
       const rivals=options.filter(j=>p.role!=='wolf'||g.players[j].role!=='wolf')
       target=known??pick(rivals.length?rivals:options)
     }
     if(target==null)continue
     if(night&&p.role==='guard'){saved=target;p.protected=target}
     else if(night&&p.role==='seer')p.memo=[...p.memo.filter(m=>m.seat!==target),{seat:target,wolf:g.players[target].role==='wolf'}]
     else{
       ballots.push(target)
       if(!night)g.ballot.push({voter:i,target})
     }
   }
   if(!night&&g.ballot.length)log(g,'Phiếu ngày '+g.day+' · '+g.ballot.map(v=>g.players[v.voter].name+' → '+g.players[v.target].name).join(' · '))
   const victim=tally(ballots)
   const lost=victim!=null&&victim!==saved
   if(lost)g.players[victim].out=true
   log(g,(night?'Đêm ':'Ngày ')+g.day+' · '+(lost?g.players[victim].name+(night?' bị sói tấn công.':' bị loại sau bỏ phiếu.'):'Không ai bị loại.'))
   const living=alive(g)
   const wolves=living.filter(i=>g.players[i].role==='wolf')
   if(!wolves.length||wolves.length*2>=living.length){
     const wolfWin=wolves.length>0
     g.sideWins??={wolf:0,village:0}
     g.sideWins[wolfWin?'wolf':'village']++
     return end(g,wolfWin?'Phe sói':'Phe dân',g.players.map((_,i)=>i).filter(i=>(g.players[i].role==='wolf')===wolfWin))
   }
   if(!night)g.day++
   phase(g,night?'day':'night',now)
 }
 function action(g,b,now=Date.now()){
   if(g.mode==='cats'&&g.piles&&!g.catDeck){
     check(false,'Phòng đang dùng luật cũ. Hãy tạo phòng mới.')
   }
   if(b.action==='join'){
     if(g.players.some(p=>p.id===b.id))return false
     check(g.players.length<max(g.mode),'Phòng đã đầy')
     if(b.solo&&Object.hasOwn(more.names,g.mode))b.bots=Math.min(max(g.mode)-1,Math.max(min(g.mode)-1,Number.isInteger(b.bots)?b.bots:1))
     const first=!g.players.length
     const joined=core.action(g,b,now)
     if(first&&g.mode==='city')g.citySettings=more.city.settings(b)
     if(g.config)g.config.bots=Math.min(g.config.bots,10-g.players.length)
     if(first&&g.mode==='cats')g.teams=b.teams===true
     if(g.teams)for(const p of g.players){
       if(p.team==null)p.team=teamSize(g,0)<=teamSize(g,1)?0:1
     }
     return joined
   }
   const i=g.players.findIndex(p=>p.id===b.id)
   check(i>=0,'Bạn chưa vào phòng')
   if(Object.hasOwn(more.names,g.mode)){
     if(b.action==='start')check(g.players.length+(g.config?.bots||0)>=min(g.mode),'Chưa đủ người chơi')
     return more.action(g,i,b,now)
   }
   if(b.action==='switchTeam'){
     check(g.teams&&g.turn==null&&b.version===g.version,'Phòng đã thay đổi')
     const team=1-g.players[i].team
     check(teamSize(g,team)<5,'Đội đã đủ 5 người')
     g.players[i].team=team
     return true
   }
   if(b.action==='start'){
     check(!g.teams||teamsReady(g),'Cần hai đội bằng nhau, mỗi đội từ 2 đến 5 người')
     check(i===0&&g.players.length>=min(g.mode)&&(g.turn==null||g.winner))
     start(g,now)
     return true
   }
   const cats=g.mode==='cats'
   if(g.deadline&&now>=g.deadline){
     if(cats){
       const p=g.players[g.turn]
       const tool=p.bot&&(p.memo[0]==='bomb'
         ?['skip','reverse','shuffle',...(g.catDeck.length>3||p.memo.at(-1)!=='bomb'?['bottom']:[])].find(k=>p.cards.includes(k))
         :!p.memo.length&&p.cards.includes('scan')&&'scan')
       if(g.placing)catMove(g,{action:'place',position:random(g.catDeck.length+1)},now)
       else if(tool){
         catMove(g,{action:'tool',tool},now)
         if(['scan','shuffle'].includes(tool))g.deadline=now+950
       }else catMove(g,{action:'draw'},now)
     }else resolve(g,now)
     return true
   }
   if(b.action==='poll')return false
   check(g.turn!=null&&!g.winner&&!g.players[i].out)
   if(cats){
     check(i===g.turn&&b.version===g.version&&['draw','tool','place'].includes(b.action),'Lượt đã đổi')
     catMove(g,b,now)
   }else{
     check(b.phase===g.phase&&b.day===g.day&&b.round===g.round,'Giai đoạn đã đổi')
     if(b.action==='chat'){
       const text=String(b.text||'').trim().slice(0,160)
       const pack=g.phase==='night'
       check(text&&(!pack||g.players[i].role==='wolf'))
       const channel=pack?'packChat':'messages'
       const post=(i,text)=>{
         g.chatSeq=(g.chatSeq||0)+1
         g[channel]=[...(g[channel]||[]),{i,text,seq:g.chatSeq}].slice(-30)
       }
       post(i,text)
       const bots=alive(g).filter(j=>g.players[j].bot&&(!pack||g.players[j].role==='wolf'))
       if(bots.length){
         const j=pick(bots)
         const target=pick(choices(g,j))
         const name=g.players[target].name
         post(j,pack?'Hay mình cùng nhắm vào '+name+'?':pick([
           'Mình muốn nghe '+name+' giải thích trước khi bỏ phiếu.',
           'Còn '+alive(g).length+' người. Có ai soi được sói chưa?',
           'Mình chưa chắc về ghế '+(target+1)+'. Mọi người nghĩ sao?'
         ]))
       }
     }else{
       check(b.action==='vote'&&g.votes[i]==null&&choices(g,i).includes(b.target))
       g.votes[i]=b.target
       if(actors(g).every(j=>g.players[j].bot||g.votes[j]!=null))resolve(g,now)
     }
   }
   return true
 }
 function view(g,me){
   if(Object.hasOwn(more.names,g.mode))return more.view(g,me)
   const p=g.players[me]
   const wolves=g.mode==='wolves'
   const active=g.turn!=null&&!g.winner
   return {mode:g.mode,teams:g.teams,me,version:g.version,turn:g.turn,deadline:g.deadline,winner:g.winner,note:g.note,
     ...(wolves&&g.turn!=null?{
       sideWins:{wolf:0,village:0,...g.sideWins},
       roleCounts:Object.fromEntries(Object.keys(roles).map(role=>[role,g.players.filter(q=>q.role===role).length]))
     }:{}),
     events:g.events,round:g.round,phase:g.phase,day:g.day,
     messages:wolves&&g.phase==='night'?(active&&!p.out&&p.role==='wolf'?g.packChat||[]:[]):g.messages,
     voteCount:wolves&&g.phase==='day'?Object.keys(g.votes||{}).length:undefined,
     catDir:g.catDir,placing:g.placing,deckCount:g.catDeck?.length,bombs:g.catDeck?.filter(k=>k==='bomb').length,
     catEvent:g.catEvent?.type==='draw'&&g.catEvent.actor!==me&&g.catEvent.card!=='bomb'
       ?{actor:g.catEvent.actor,type:'draw',bottom:g.catEvent.bottom}:g.catEvent,
     hand:p.cards,memo:p.memo,
     voted:g.votes?.[me],choices:wolves&&active?choices(g,me):[],
     players:g.players.map((q,i)=>({name:q.name,wins:q.wins||0,out:q.out,
       ...(g.mode==='cats'?{team:q.team,count:q.cards?.length,saves:q.saves,toolsUsed:q.toolsUsed}:{}),
       role:i===me||g.winner||(p.role==='wolf'&&q.role==='wolf')?q.role:undefined}))}
 }
 function wolfVictory(g,p){
   return !!g.winner&&(p.role==='wolf')===(g.winner==='Phe sói')
 }
 return {action,view,names,roles,items,min,max,teamNames,teamsReady,wolfVictory}
})()
if(typeof module==='object')module.exports=modes
