const party=(()=>{
 const node=typeof module==='object'
 const {check}=node?require('./engine'):gameEngine
 const rand=node?require('node:crypto').randomInt:n=>Math.floor(Math.random()*n)
 const pick=a=>a[rand(a.length)]
 const names={spy:'Ai là nội gián',paint:'Vẽ hình đoán chữ',horse:'Cờ cá ngựa',city:'Cờ tỉ phú'}
 const pairs=[
 ['Guitar|Thường ôm trước ngực|Có sáu dây|Hay gặp ở lửa trại','Piano|Có phím trắng đen|Cần ghế ngồi|Có bàn đạp'],
 ['Máy bay|Có cánh|Cần đường băng|Ở trên mây','Tàu hỏa|Nhiều toa|Chạy trên ray|Hay qua hầm'],
 ['Phở|Sợi dẹt|Thường ăn với bò|Có mùi quế','Bún|Sợi tròn|Hay đi cùng chả|Có thể ăn với đậu'],
 ['Dưa hấu|Ruột đỏ|Hạt đen|Vỏ sọc','Dừa|Có xơ|Chặt lấy nước|Mọc thành buồng'],
 ['Kính râm|Đeo ngoài nắng|Thường màu đen|Hay mang đi biển','Kính cận|Giúp nhìn xa|Có số độ|Hay dùng trong lớp'],
 ['Bút chì|Có thể tẩy|Có lõi than|Cần gọt','Bút bi|Dùng mực|Thường có nút bấm|Dùng để ký'],
 ['Thư viện|Phải giữ yên lặng|Có thẻ mượn|Trả đúng hạn','Nhà sách|Có quầy tính tiền|Nhiều đồ văn phòng|Có giá niêm yết'],
 ['Hổ|Có vằn|Hay sống một mình|Thích bơi','Sư tử|Có bờm|Sống theo đàn|Đồng cỏ'],
 ['Cà phê|Có thể pha phin|Tỉnh táo|Hơi đắng','Trà|Có lá|Hay uống nóng|Có vị chát'],
 ['Biển|Nước mặn|Có sóng|Bãi cát','Hồ|Thường nước ngọt|Mặt nước lặng|Có bờ bao quanh'],
 ['Xe đạp|Cần sức chân|Có bàn đạp|Không tốn xăng','Xe máy|Có động cơ|Cần bằng lái|Có tay ga'],
 ['Mưa|Có giọt nước|Cần ô|Mây đen','Tuyết|Rất lạnh|Trắng xóa|Nặn thành hình'],
 ['Mèo|Thích cá|Hay leo trèo|Có ria','Chó|Trông nhà|Vẫy đuôi|Thích xương'],
 ['Bánh mì|Có vỏ giòn|Kẹp thịt|Dài một gang','Bánh bao|Hấp nóng|Tròn|Vỏ trắng'],
 ['Mặt trời|Tỏa nhiệt|Ban ngày|Bình minh','Mặt trăng|Có khi khuyết|Ban đêm|Trung thu'],
 ['Bóng đá|Sân cỏ|Khung thành|Thủ môn','Bóng rổ|Ném cao|Có vành|Dùng tay']
 ].map(a=>a.map(s=>s.split('|')))
 const sketches={
 'ngôi nhà':[[100,160,300,30,500,160,100,160],[140,160,140,320,460,320,460,160],[260,320,260,205,340,205,340,320]],
 'con cá':[[140,180,220,100,350,100,500,180,350,260,220,260,140,180,60,250,60,110,140,180],[400,155,404,155],[290,100,230,55,230,100]],
 'cái cây':[[270,320,270,190,330,190,330,320],[270,190,160,190,210,110,185,110,300,20,415,110,390,110,440,190,330,190]],
 'chiếc thuyền':[[90,230,510,230,425,320,165,320,90,230],[300,230,300,30,460,205,300,205],[270,75,155,205,270,205,270,75]],
 'phong bì':[[90,65,510,65,510,295,90,295,90,65,300,213,510,65],[90,295,245,175],[510,295,355,175]],
 'ngôi sao':[[300,20,350,130,490,130,380,210,425,335,300,260,175,335,220,210,110,130,250,130,300,20]],
 'cây kem':[[210,145,300,340,390,145,210,145,208,90,246,42,300,25,354,42,392,90,390,145],[245,220,335,145],[285,300,375,176]],
 'vương miện':[[120,85,205,170,300,45,395,170,480,85,435,290,165,290,120,85],[160,255,440,255]]
 }
 const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/^(con|cai|chiec|ngoi|cay) +/,'').replace(/[^a-z0-9]/g,'')
 const tiles=['Bến','Hà Nội','Sa Pa','Quỹ','Huế','Hội An','Đà Nẵng','Đà Lạt','Quỹ','Nha Trang','Chợ','Cần Thơ','Hạ Long','Quỹ','Phú Quốc','Vũng Tàu','Ninh Bình','Sa Đéc','Quỹ','Sài Gòn']
 const price=k=>100+20*k
 const rent=(k,l)=>Math.round(price(k)*[.35,.7,1.2][l])
 const seats=g=>g.players.map((_,i)=>i).filter(i=>!g.players[i].out)
 function end(g,winners,label){
   g.winner=label||winners.map(i=>g.players[i].name).join(', ')
   winners.forEach(i=>g.players[i].wins=(g.players[i].wins||0)+1)
   g.deadline=null
 }
 function clock(g,t,seconds=20){
   g.deadline=t+(g.players[g.turn].bot&&g.mode!=='paint'&&g.board.step!=='vote'?(g.mode==='spy'?2400:750):seconds*1000)
 }
 function mentions(text,word){
   const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim()
   return (' '+clean(text)+' ').includes(' '+clean(word)+' ')||fold(text)===fold(word)
 }
 function describe(g,i,b,t){
   const a=g.board,p=g.players[i]
   if(a.step==='clue'){
     check(i===g.turn)
     const hints=g.words[+(i===g.spy)]
     const used=a.lines.filter(l=>l.cycle===a.cycle).map(l=>fold(l.text))
     const options=hints.slice(1).filter(h=>!used.includes(fold(h)))
     const text=p.bot?(options.length?pick(options):pick(['Mình nghĩ đến ','Liên quan tới ','Gợi nhớ đến '])+pick(hints.slice(1)).toLowerCase()):b.text||'Bỏ qua'
     if(!p.bot&&b.action==='hint'){
       check(!mentions(text,hints[0]),'Đừng nói thẳng từ khóa!')
       check(fold(text)&&!used.includes(fold(text)),'Hãy đưa ra một gợi ý khác.')
     }
     a.lines.push({i,text,cycle:a.cycle})
     const next=seats(g).find(j=>j>i)
     if(next!=null)g.turn=next
     else{a.step='vote';g.votes={}}
     return clock(g,t,a.step==='vote'?(seats(g).every(j=>g.players[j].bot)?3:45):30)
   }
   const alive=seats(g)
   const candidates=a.runoff||alive
   if(b.action==='discuss'){
     check(b.text&&!mentions(b.text,g.words[+(i===g.spy)][0]),'Giữ kín từ khóa của bạn.')
     a.chat=[...(a.chat||[]),{i,text:b.text}].slice(-35)
     return
   }
   if(b.action!=='poll'){
     check(b.action==='accuse'&&candidates.includes(b.target)&&i!==b.target&&g.votes[i]==null)
     g.votes[i]=b.target
     if(alive.some(j=>!g.players[j].bot&&g.votes[j]==null))return
   }
   for(const j of alive)if(g.players[j].bot){
     const choices=candidates.filter(k=>k!==j)
     const own=g.words[+(j===g.spy)].slice(1)
     const familiar=new Set(a.lines.filter(l=>l.cycle===a.cycle&&own.some(h=>l.text.toLowerCase().includes(h.toLowerCase()))).map(l=>l.i))
     const suspects=choices.filter(k=>!familiar.has(k))
     g.votes[j]=pick(suspects.length&&rand(3)===0?suspects:choices)
   }
   const tally=alive.map(j=>Object.values(g.votes).filter(k=>k===j).length)
   const tied=alive.filter((j,k)=>candidates.includes(j)&&tally[k]===Math.max(...tally))
   a.results=alive.map((j,k)=>({i:j,count:tally[k]})).filter(r=>candidates.includes(r.i))
   const ballot={cycle:a.cycle,runoff:!!a.runoff,counts:a.results,draw:tied.length>1}
   a.ballots??=[]
   a.ballots.push(ballot)
   if(tied.length>1&&!a.runoff){
     a.runoff=tied;g.votes={}
     g.note='Hòa phiếu · Bỏ phiếu lại giữa các ứng viên bằng điểm.'
     return clock(g,t,alive.every(j=>g.players[j].bot)?3:20)
   }
   delete a.runoff
   const lost=pick(tied)
   ballot.eliminated=lost
   g.players[lost].out=true
   g.note=(tied.length>1?'Hòa phiếu, bốc thăm. ':'')+g.players[lost].name+' bị loại.'
   if(lost===g.spy||alive.length===3){
     const caught=lost===g.spy
     g.spyWins??={civilian:0,spy:0}
     g.spyWins[caught?'civilian':'spy']++
     return end(g,g.players.map((_,j)=>j).filter(j=>(j!==g.spy)===caught),caught?'Dân thường':'Nội gián')
   }
   a.cycle++;a.step='clue';a.chat=[];g.turn=seats(g)[0];g.votes={}
   clock(g,t,30)
 }
 function champ(g,key){
   const max=Math.max(...seats(g).map(i=>g.players[i][key]))
   end(g,seats(g).filter(i=>g.players[i][key]===max))
 }
 function sketch(g,t){
   const a=g.board
   g.turn=a.practice?1:a.page
   if(!g.pool.length)g.pool=a.practice?Object.keys(sketches):[
     ...Object.keys(sketches),'máy bay','bút chì','con voi','xe đạp','đồng hồ','mặt trời','cầu vồng',
     'quả táo','bông hoa','bánh sinh nhật','đàn guitar','kính mắt','con mèo','con bướm','ô tô',
     'đèn pin','điện thoại','cái kéo','đôi giày','núi lửa','con rùa','cái ô','quả dứa','cánh diều',
     'bàn chải','ti vi','xe buýt','con ong','tàu hỏa','con thỏ','cá mập','cá heo','quả chuối','trái tim',
     'người tuyết','cà rốt','cây nấm','máy ảnh','đèn giao thông','bánh mì','hươu cao cổ','tên lửa',
     'cây thông','bóng đá','cây dừa','kính lúp','con cua','con gà','trực thăng','quyển sách','xe cứu thương'
   ]
   g.word=null
   g.options=Array.from({length:a.practice?1:3},()=>g.pool.splice(rand(g.pool.length),1)[0])
   Object.assign(a,{lines:[],strokes:[],solved:[],choosing:true,hint:'',revealed:0})
   if(a.practice)choosePicture(g,0,t)
   else clock(g,t,12)
 }
 function choosePicture(g,index,t){
   const a=g.board
   check(Number.isInteger(index)&&g.options[index],'Chọn một từ trong danh sách')
   g.word=g.options[index]
   delete g.options
   a.choosing=false
   a.hint=g.word.replace(/\S/g,'_')
   if(a.practice)a.strokes=sketches[g.word].map(points=>[0,6,...points])
   clock(g,t,60)
 }
 function hintTick(g,t){
   const a=g.board
   if(a.choosing||a.revealed>=Math.min(2,g.word.replace(/ /g,'').length-1)||g.deadline-t>40000-20000*a.revealed)return false
   const k=pick([...a.hint].flatMap((c,i)=>c==='_'?[i]:[]))
   a.hint=a.hint.slice(0,k)+g.word[k]+a.hint.slice(k+1)
   a.revealed++
   return true
 }
 function paint(g,i,b,t){
   const a=g.board
   if(a.choosing){
     check(b.action==='poll'||(b.action==='chooseWord'&&i===g.turn),'Chờ họa sĩ chọn từ')
     return choosePicture(g,b.action==='poll'?0:b.target,t)
   }
   if(b.action==='ink'){
     const s=b.strokes
     check(i===g.turn&&Array.isArray(s)&&s.length<=120&&s.every(r=>Array.isArray(r)&&r.length>=4&&r.length<=602&&r.length%2===0&&r.every((n,j)=>Number.isInteger(n)&&n>=0&&n<=(j===0?13:j===1?32:j%2?360:600))),'Nét vẽ không hợp lệ')
     a.strokes=s
     return
   }
   if(b.action!=='poll'){
     check(i!==g.turn&&b.action==='guess'&&b.text&&!a.solved.some(r=>r.i===i))
     if(fold(b.text)!==fold(g.word)){
       a.lines=[...a.lines,{i,text:b.text}].slice(-20)
       return
     }
     const points=40+Math.ceil((g.deadline-t)/1000)
     a.solved.push({i,points})
     g.players[i].score+=points
     if(!a.practice)g.players[g.turn].score+=25
     a.lines=[...a.lines,{i,text:'Đoán đúng! +'+points}].slice(-20)
     if(a.solved.length<g.players.length-1)return
   }
   a.history.push({artist:g.turn,word:g.word,solved:a.solved})
   g.note='Tranh '+(a.page+1)+' · '+g.word+' · '+a.solved.length+' người đoán đúng'
   if(++a.page===a.total){
     if(a.practice)return end(g,g.players[0].score?[0]:[1])
     return champ(g,'score')
   }
   sketch(g,t)
 }
 const square=(i,x)=>(i*10+x)%40
 function race(g,b,t){
   const a=g.board,i=g.turn,p=g.players[i]
   if(!a.die){
     check(['roll','poll'].includes(b.action))
     a.die=1+rand(6)
     a.moves=[]
     p.pawns.forEach((x,j)=>{
       if(x<0&&![1,6].includes(a.die))return
       const dest=x<0?0:x+a.die
       if(dest<=40&&(dest===40||!p.pawns.includes(dest)))a.moves.push(j)
     })
     g.note=p.name+' tung được '+a.die
     if(a.moves.length)return clock(g,t)
     g.note+=' · Không thể đi'
   }else{
     const j=b.action==='poll'?pick(a.moves):b.target
     check(['move','poll'].includes(b.action)&&a.moves.includes(j))
     const dest=p.pawns[j]=p.pawns[j]<0?0:p.pawns[j]+a.die
     g.note=p.name+' đi ngựa '+(j+1)+' · '+dest+'/40'
     if(dest<40)g.players.forEach((q,k)=>q.pawns.forEach((x,l)=>{
       if(k!==i&&x>=0&&x<40&&square(i,dest)===square(k,x)){
         q.pawns[l]=-1;g.note+=' · Đá ngựa của '+q.name
       }
     }))
     if(p.pawns.every(x=>x===40))return end(g,[i])
   }
   if(a.die!==6)g.turn=(i+1)%g.players.length
   a.die=0;a.moves=[]
   clock(g,t)
 }
 function business(g,b,t){
   const a=g.board,i=g.turn,p=g.players[i]
   if(a.offer){
     check(['buy','pass','poll'].includes(b.action))
     if(b.action==='buy'||(b.action==='poll'&&p.bot)){
       p.cash-=a.offer
       const lot=a.lots[p.pos]
       if(lot)lot.level++
       else a.lots[p.pos]={owner:i,level:0}
       g.note=p.name+(lot?' nâng cấp ':' mua ')+tiles[p.pos]
     }
     a.offer=0
   }else{
     check(['roll','poll'].includes(b.action))
     a.die=1+rand(6)
     p.pos+=a.die
     if(p.pos>=20)p.cash+=350
     const k=p.pos%=20,lot=a.lots[k]
     g.note=p.name+' · ⚄ '+a.die+' → '+tiles[k]
     if(tiles[k]==='Quỹ'||k===10){
       const delta=k===10?200:pick([-120,150,250,-80])
       p.cash+=delta;g.note+=' '+(delta>0?'+':'')+delta
     }else if(lot&&lot.owner!==i){
       const fee=rent(k,lot.level)
       g.players[lot.owner].cash+=Math.min(fee,p.cash)
       p.cash-=fee;g.note+=' · Tiền thuê '+fee
     }else if(k&&(!lot||lot.level<2)){
       const cost=price(k)/(lot?2:1)
       if(p.cash>=cost){a.offer=cost;return clock(g,t)}
     }
     if(p.cash<0){
       p.out=true;p.cash=0;g.note+=' · Phá sản'
       for(const key in a.lots)if(a.lots[key].owner===i)delete a.lots[key]
     }
   }
   g.players.forEach((q,j)=>q.wealth=q.cash+Object.entries(a.lots).reduce((v,[k,l])=>v+(l.owner===j?price(k)*(1+l.level/2):0),0))
   const next=seats(g).find(j=>j>i)
   if(seats(g).length===1||(next==null&&a.cycle===20))return champ(g,'wealth')
   if(next==null)a.cycle++
   g.turn=next??seats(g)[0]
   clock(g,t)
 }
 function action(g,i,b,t){
   const n=g.players.length
   if(b.action==='start'){
     check(i===0&&(g.turn==null||g.winner))
     g.round=(g.round||0)+1;g.turn=0;g.note='';g.winner=null
     g.board={cycle:1}
     for(const p of g.players){
       p.out=false
       if(g.mode==='horse')p.pawns=[-1,-1,-1,-1]
       if(g.mode==='city')Object.assign(p,{pos:0,cash:1000,wealth:1000})
       if(g.mode==='paint')p.score=0
     }
     clock(g,t)
     if(g.mode==='spy'){
       g.spy=rand(n);g.words=pick(pairs.filter(pair=>!g.words?.some(w=>w[0]===pair[0][0]))).slice();if(rand(2))g.words.reverse()
       g.votes={};Object.assign(g.board,{step:'clue',lines:[]});clock(g,t,30)
     }
     if(g.mode==='paint'){
       const practice=!!g.players[1].bot
       g.board={history:[],page:0,total:practice?5:n,practice};g.pool=[];sketch(g,t)
     }
     if(g.mode==='city')g.board.lots={}
     return true
   }
   const poll=b.action==='poll'
   if(poll&&g.mode==='paint'&&g.turn!=null&&!g.winner&&t<g.deadline)return hintTick(g,t)
   if(poll&&(g.turn==null||g.winner||t<g.deadline))return false
   check(g.turn!=null&&!g.winner)
   if(poll)i=g.turn
   else{
     check(!g.players[i].out&&b.round===g.round,'Ván đã đổi')
     if(g.mode==='paint')check(b.page===g.board.page,'Tranh đã đổi')
     else if(g.mode==='spy'&&g.board.step==='vote')check(b.cycle===g.board.cycle&&!!b.runoff===!!g.board.runoff,'Đã chuyển lượt bỏ phiếu')
     else check(i===g.turn&&b.version===g.version,'Lượt đã đổi')
     if(t>=g.deadline)return action(g,i,{action:'poll'},t)
   }
   const text=String(b.text||'').trim().slice(0,100)
   if(g.mode==='spy'){
     if(g.board.step==='clue')check(poll||(b.action==='hint'&&text))
     describe(g,i,{...b,text},t)
   }
   if(g.mode==='paint')paint(g,i,{...b,text},t)
   if(g.mode==='horse')race(g,b,t)
   if(g.mode==='city')business(g,b,t)
   return true
 }
 function view(g,me){
   const {mode,turn,version,round,board,deadline,winner,note}=g
   const players=g.players.map(({name,wins=0,out,score,pawns,pos,cash,wealth})=>({name,wins,out,score,pawns,pos,cash,wealth}))
   const v={mode,turn,version,round,board,deadline,winner,note,me,players}
   if(mode==='spy'&&board){
     v.keyword=g.words[+(me===g.spy)][0]
     v.voted=g.votes[me]
     v.voteCount=Object.keys(g.votes).length
     if(winner){
       v.won=(me===g.spy)===(winner==='Nội gián')
       v.spyWins={...g.spyWins}
       v.solution={spy:g.spy,common:g.words[0][0],different:g.words[1][0]}
     }
     if(winner)v.reveal=players[g.spy].name+' là nội gián · '+g.words.map(w=>w[0]).join(' / ')
   }
   if(mode==='paint'&&turn===me){v.keyword=g.word;v.options=g.options}
   return v
 }
 return {names,action,view,square,price,rent,tiles}
})()
if(typeof module==='object')module.exports=party
