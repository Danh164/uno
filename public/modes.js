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
 const names={uno:'Uno FO',cats:'Mèo Nổ',wolves:'Ma Sói'}
 const roles={wolf:'🐺 Ma sói',guard:'🛡️ Bảo vệ',seer:'🔮 Tiên tri',villager:'🌾 Dân làng'}
 const items={shield:'🛡️ Khiên',scan:'🔦 Soi bài',swap:'🔀 Đổi đỉnh',fish:'🐟 Cá'}
 const min=mode=>mode==='wolves'?5:2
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
   g.ballot=[]
   for(const p of g.players)Object.assign(p,{out:false,cards:[],memo:[],fish:0,protected:null})
   if(g.mode==='cats'){
     g.catEvent=null
     g.catDir=1
     const n=g.players.length
     const pile=shuffle(Array.from({length:n*5},(_,i)=>['fish','fish','fish','scan','swap'][i%5]))
     pile.push(...Array(n*2-1).fill('bomb'))
     shuffle(pile)
     g.piles=[pile.slice(0,n*3),pile.slice(n*3)]
     for(const p of g.players)Object.assign(p,{cards:['shield','scan','shuffle',n===2?'scan':'reverse','swap'],saves:0,toolsUsed:0})
     g.deadline=now+20000
     log(g,'Chọn một chồng bài để tìm cá.')
   }else{
     const roles=['wolf','guard','seer',...(g.players.length>=7?['wolf']:[])]
     while(roles.length<g.players.length)roles.push('villager')
     shuffle(roles).forEach((role,i)=>g.players[i].role=role)
     log(g,'Đêm đầu tiên buông xuống.')
     phase(g,'night',now)
   }
 }
 function catMove(g,b,now){
   const p=g.players[g.turn]
   const lanes=g.piles.map((a,i)=>i).filter(i=>g.piles[i].length)
   const lane=b.lane
   if(b.action==='tool'){
     const k=p.cards.indexOf(b.tool)
     check(k>=0&&['scan','swap','shuffle','reverse'].includes(b.tool))
     if(b.tool==='scan'){
       check(!p.memo.length)
       p.memo=g.piles.map(a=>a.at(-1)||'empty')
       log(g,p.name+' soi hai chồng bài.')
     }else if(b.tool==='shuffle'){
       const split=g.piles[0].length
       const mixed=shuffle(g.piles.flat())
       g.piles=[mixed.slice(0,split),mixed.slice(split)]
       p.memo=[]
       log(g,p.name+' xáo lại cả hai chồng.')
     }else if(b.tool==='reverse'){
       check(alive(g).length>2)
       g.catDir=-(g.catDir||1)
       log(g,p.name+' đảo chiều lượt chơi.')
     }else{
       check(lanes.length===2,'Cần hai chồng còn bài')
       const [a,c]=g.piles
       const first=a.pop()
       a.push(c.pop())
       c.push(first)
       p.memo.reverse()
       log(g,p.name+' đổi hai lá trên cùng.')
     }
     g.catEvent={actor:g.turn,type:b.tool}
     p.toolsUsed=(p.toolsUsed||0)+1
     p.cards.splice(k,1)
     return
   }
   check(lanes.includes(lane),'Chồng bài đã hết')
   const card=g.piles[lane].pop()
   p.memo=[]
   let message=p.name+' rút '+(lane?'phải':'trái')+' · '
   if(card==='bomb'){
     const shield=p.cards.indexOf('shield')
     if(shield>=0){p.saves=(p.saves||0)+1;p.cards.splice(shield,1);message+='🛡️ Khiên chặn bom!'}
     else{p.out=true;message+='💥 Trúng bom, bị loại!'}
   }else if(card==='fish'){
     p.fish++
     message+='🐟 Thêm một cá'
     if(p.fish%3===0){p.cards.push('shield');message+=' và nhận khiên'}
   }else{p.cards.push(card);message+=items[card]}
   g.catEvent={actor:g.turn,type:'draw',lane,card,blocked:card==='bomb'&&!p.out}
   log(g,message)
   const left=alive(g)
   if(left.length===1||!g.piles.some(a=>a.length)){
     const score=Math.max(...left.map(i=>g.players[i].fish))
     const winners=left.filter(i=>g.players[i].fish===score)
     return end(g,winners.map(i=>g.players[i].name).join(' & '),winners)
   }
   if(g.catDir===-1)left.reverse()
   g.turn=left.find(i=>(i-g.turn)*(g.catDir||1)>0)??left[0]
   g.deadline=now+(g.players[g.turn].bot?1400:20000)
 }
 function phase(g,name,now){
   g.phase=name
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
     return end(g,wolfWin?'Phe sói':'Phe dân',g.players.map((_,i)=>i).filter(i=>(g.players[i].role==='wolf')===wolfWin))
   }
   if(!night)g.day++
   phase(g,night?'day':'night',now)
 }
 function action(g,b,now=Date.now()){
   if(b.action==='join'){
     if(g.players.some(p=>p.id===b.id))return false
     return core.action(g,b,now)
   }
   const i=g.players.findIndex(p=>p.id===b.id)
   check(i>=0,'Bạn chưa vào phòng')
   if(b.action==='start'){
     check(i===0&&g.players.length>=min(g.mode)&&(g.turn==null||g.winner))
     start(g,now)
     return true
   }
   const cats=g.mode==='cats'
   if(g.deadline&&now>=g.deadline){
     if(cats){
       const p=g.players[g.turn]
       const lanes=[0,1].filter(k=>g.piles[k].length)
       const safe=lanes.filter(k=>p.memo[k]!=='bomb')
       const lane=pick(safe.length?safe:lanes)
       if(p.bot&&!p.memo.length&&p.cards.includes('scan')){
         catMove(g,{action:'tool',tool:'scan'},now)
         g.deadline=now+850
       }else if(p.bot&&!safe.length&&p.cards.includes('shuffle')){
         catMove(g,{action:'tool',tool:'shuffle'},now)
         g.deadline=now+850
       }else catMove(g,{lane},now)
     }else resolve(g,now)
     return true
   }
   if(b.action==='poll')return false
   check(g.turn!=null&&!g.winner&&!g.players[i].out)
   if(cats){
     check(i===g.turn&&b.version===g.version&&['draw','tool'].includes(b.action),'Lượt đã đổi')
     catMove(g,b,now)
   }else{
     check(b.phase===g.phase&&b.day===g.day&&b.round===g.round,'Giai đoạn đã đổi')
     if(b.action==='chat'){
       const text=String(b.text||'').trim().slice(0,160)
       check(g.phase==='day'&&text)
       g.messages=[...g.messages,{i,text}].slice(-30)
     }else{
       check(b.action==='vote'&&g.votes[i]==null&&choices(g,i).includes(b.target))
       g.votes[i]=b.target
       if(actors(g).every(j=>g.players[j].bot||g.votes[j]!=null))resolve(g,now)
     }
   }
   return true
 }
 function view(g,me){
   const p=g.players[me]
   const wolves=g.mode==='wolves'
   const active=g.turn!=null&&!g.winner
   return {mode:g.mode,me,version:g.version,turn:g.turn,deadline:g.deadline,winner:g.winner,note:g.note,
     events:g.events,round:g.round,phase:g.phase,day:g.day,messages:g.messages,
     catDir:g.catDir,catEvent:g.catEvent,bombs:g.piles?.reduce((sum,pile)=>sum+pile.filter(c=>c==='bomb').length,0),
     hand:p.cards,memo:p.memo,piles:g.piles?.map(a=>a.length),
     voted:g.votes?.[me],choices:wolves&&active?choices(g,me):[],
     players:g.players.map((q,i)=>({name:q.name,wins:q.wins||0,out:q.out,fish:q.fish,
       ...(g.mode==='cats'?{count:q.cards?.length,saves:q.saves,toolsUsed:q.toolsUsed}:{}),
       role:i===me||g.winner||(p.role==='wolf'&&q.role==='wolf')?q.role:undefined}))}
 }
 return {action,view,names,roles,items,min}
})()
if(typeof module==='object')module.exports=modes
