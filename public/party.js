const party=(()=>{
 const node=typeof module==='object'
 const {check}=node?require('./engine'):gameEngine
 const rand=node?n=>require('node:crypto').randomInt(n):n=>Math.floor(Math.random()*n)
 const pick=a=>a[rand(a.length)]
 const names={spy:'Ai là nội gián',paint:'Vẽ hình đoán chữ',horse:'Cờ cá ngựa',city:'Cờ tỉ phú'}
 const pairs=node?require('./spy-library'):spyLibrary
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
 const oval=(x,y,r,h=r)=>Array.from({length:33},(_,k)=>{
   const a=Math.PI*k/16
   return [Math.round(x+r*Math.cos(a)),Math.round(y+h*Math.sin(a))]
 }).flat()
 const box=(x,y,w,h)=>[x,y,x+w,y,x+w,y+h,x,y+h,x,y]
 const spokes=(x,y,r,R,n)=>Array.from({length:n},(_,i)=>{
   const a=i*2*Math.PI/n
   return [r,R].flatMap(d=>[Math.round(x+d*Math.cos(a)),Math.round(y+d*Math.sin(a))])
 })
 Object.assign(sketches,{
   'mặt trời':[oval(300,180,88),...spokes(300,180,106,158,12)],
   'đồng hồ':[oval(300,180,150),...spokes(300,180,120,137,12),[300,76,300,180,375,180]],
   'kính lúp':[oval(246,130,104),[320,204,445,329,466,308,340,185]],
   'xe đạp':[oval(150,235,77),oval(450,235,77),[150,235,228,111,294,235,150,235],[294,235,399,111,228,111,209,74,247,74,185,74],[450,235,375,55,440,55],[294,235,305,266,330,266]],
   'kính mắt':[oval(191,192,93,74),oval(410,192,93,74),[284,182,300,174,317,182],[101,168,165,68,186,68],[500,168,440,68,419,68]],
   'máy ảnh':[box(92,105,416,188),[208,105,235,60,342,60,365,105],oval(300,196,83),oval(300,196,61),box(414,128,58,27)],
   'bông hoa':[[300,169,300,334],[300,300,210,280,173,226,258,245,300,300],...Array.from({length:6},(_,i)=>oval(300+Math.round(68*Math.cos(i*Math.PI/3)),121+Math.round(68*Math.sin(i*Math.PI/3)),34)),oval(300,121,33)],
   'người tuyết':[oval(300,237,98),oval(300,91,57),oval(280,80,4),oval(320,80,4),[300,95,350,109,300,105],[206,213,115,144],[394,213,485,144],oval(300,210,6),oval(300,260,6)],
   'bánh sinh nhật':[box(124,154,352,141),[124,185,170,205,210,185,255,205,300,185,345,205,390,185,435,205,476,185],...[210,300,390].flatMap(x=>[box(x-8,90,16,64),[x,82,x-11,68,x,40,x+11,68,x,82]])],
   'đèn giao thông':[box(238,16,124,274),oval(300,67,35),oval(300,153,35),oval(300,239,35),[300,290,300,344]],
   'trái tim':[[300,321,99,135,99,83,146,36,224,36,300,101,376,36,454,36,501,83,501,135,300,321]],
   'tên lửa':[[245,238,245,112,266,56,300,17,334,56,355,112,355,238,245,238],[245,154,190,265,245,231],[355,154,410,265,355,231],oval(300,130,30),[269,238,300,338,331,238]],
   'quả táo':[[300,107,215,79,168,113,155,188,186,259,242,311,300,290,358,311,414,259,445,188,432,113,385,79,300,107],[300,107,282,32],[295,79,348,26,398,22,366,67,295,79]],
   'cây nấm':[[112,183,130,119,187,60,300,29,413,60,470,119,488,183,112,183],[261,183,233,285,255,329,345,329,367,285,339,183],oval(213,119,23),oval(310,80,20),oval(390,130,27)],
   'ô tô':[[70,256,70,165,151,155,208,71,380,71,449,155,530,180,530,256,467,256],[379,256,221,256],[133,256,70,256],[151,155,449,155],[300,71,300,155],oval(177,256,44),oval(423,256,44)],
   'con mèo':[[155,170,151,35,242,104,358,104,449,35,445,170,458,225,397,302,300,325,203,302,142,225,155,170],oval(231,183,14),oval(369,183,14),[284,222,316,222,300,238,284,222],[87,207,239,231,83,264],[513,207,361,231,517,264]],
   'con thỏ':[oval(300,227,117,97),oval(245,86,29,74),oval(355,86,29,74),oval(256,211,9),oval(344,211,9),[278,252,300,273,322,252]],
   'cánh diều':[[300,21,180,117,300,258,420,117,300,21,300,258,343,302,282,342],[180,117,420,117]],
   'cái kéo':[oval(167,104,61),oval(167,256,61),[219,138,495,308],[219,222,495,52],oval(287,180,10)],
   'cây thông':[[300,18,195,114,242,114,155,194,213,194,111,284,489,284,387,194,445,194,358,114,405,114,300,18],box(267,284,66,54)],
   'núi lửa':[[66,322,242,137,358,137,534,322,66,322],[242,137,211,204,273,175,305,231,331,173,402,220,358,137],[300,114,300,24],[261,110,204,42],[339,110,396,42]],
   'điện thoại':[box(210,20,180,320),box(224,56,152,230),oval(300,311,12),[278,38,322,38]],
   'bút chì':[[102,303,161,213,431,35,479,104,209,282,102,303],[161,213,209,282],[398,57,446,126],[116,282,132,296]],
   'cái ô':[[88,179,119,110,192,62,300,33,408,62,481,110,512,179,406,148,300,179,194,148,88,179],[300,179,300,300,282,328,251,328,232,300]],
   'chiếc cốc':[[159,109,390,109,369,288,180,288,159,109],[390,130,458,130,481,174,444,226,378,226],[105,302,462,302],[230,87,212,58,230,23],[310,87,292,58,310,23]],
   'hộp quà':[box(161,141,278,170),box(135,102,330,39),box(281,141,38,170),[300,102,217,92,189,54,211,30,257,45,300,102,343,45,389,30,411,54,383,92,300,102]],
   'màn hình':[box(94,40,412,222),box(110,56,380,174),[276,262,276,304,221,322,379,322,324,304,324,262]],
   'quả bóng bay':[oval(300,124,95,103),[300,227,283,248,317,248,300,227],[300,248,281,289,315,331]],
   'mặt cười':[oval(300,180,147),oval(245,129,12),oval(355,129,12),[210,206,245,248,300,265,355,248,390,206]],
   'chiếc nhẫn':[oval(300,227,108),oval(300,227,85),[300,119,230,57,252,27,348,27,370,57,300,119],[230,57,370,57]],
   'lá cờ':[[168,335,168,32,445,32,445,181,168,181],[120,335,216,335]],
   'cà rốt':[[195,128,265,83,362,156,219,333,195,128],[265,83,258,17,320,75,390,29,344,93,432,83,362,156],[203,188,261,192],[270,269,239,253]],
   'con rùa':[oval(279,176,125,86),oval(441,178,37),oval(454,168,4),[191,117,142,63,205,57,241,94],[318,94,354,57,417,63,368,117],[191,235,142,289,205,295,241,258],[318,258,354,295,417,289,368,235],[154,168,110,176,154,184]],
   'đám mây':[[125,262,74,221,83,166,147,144,166,92,223,97,267,42,350,49,394,135,462,117,512,173,495,242,453,262,125,262]],
   'chiếc ghế':[box(183,38,36,277),box(219,186,201,36),box(385,222,35,93)],
   'quyển sách':[[300,89,201,51,72,51,72,266,201,266,300,304,399,266,528,266,528,51,399,51,300,89,300,304],[113,105,192,105,259,129],[341,129,408,105,487,105]]
 })
 const library=node?require('./paint-library'):paintLibrary
 Object.assign(sketches,library.drawings)
 // Palette indices follow paint-canvas.js. The final colour continues across
 // repeated features like petals and spokes. Index 6 is reserved for erasing.
 const sketchInks={
   'ngôi nhà':[1,13,9],'con cá':[2,0,7],'cái cây':[9,3],'chiếc thuyền':[13,1,7],
   'phong bì':[13,2],'ngôi sao':[4],'cây kem':[8,9],'vương miện':[4,7],
   'mặt trời':[7,4],'đồng hồ':[13,...Array(12).fill(0),1],'kính lúp':[2,0],
   'xe đạp':[0,0,1,1,13,0],'kính mắt':[2,2,13],'máy ảnh':[0,0,2,13,1],
   'bông hoa':[3,3,1,8,1,8,1,8,4],'người tuyết':[2,2,0,0,7,9,9,0],
   'bánh sinh nhật':[9,8,2,4,5,4,1,4],'đèn giao thông':[0,1,4,3,0],
   'trái tim':[1],'tên lửa':[13,1,1,2,7],'quả táo':[1,9,3],'cây nấm':[1,9,7],
   'ô tô':[1,1,1,2,2,0],'con mèo':[7,0,0,8,0],'con thỏ':[9,8,8,0,0,1],
   'cánh diều':[5,1],'cái kéo':[1,1,10,10,0],'cây thông':[3,9],'núi lửa':[9,1,7],
   'điện thoại':[0,2,5,0],'bút chì':[7,9,1,0],'cái ô':[5,0],'chiếc cốc':[9,9,7,10],
   'hộp quà':[2,13,1],'màn hình':[0,2,0],'quả bóng bay':[1,1,0],'mặt cười':[4,0,0,1],
   'chiếc nhẫn':[4,7,11],'lá cờ':[1,0],'cà rốt':[7,3,9],'con rùa':[3,12,0,12],
   'đám mây':[2],'chiếc ghế':[9],'quyển sách':[13,2],
   'chó':[0,0,9,0,9],'chim':[0,2,7,9,9,13],'sâu':[3,12],'sóc':[9,7,9],
   'mặt trăng':[4],'cầu vồng':[1,4,2],'mưa':[13,2],'bông tuyết':[2],'tia chớp':[4],
   'ngọn lửa':[7],'ngọn núi':[9],'chiếc lá':[3,12],'giọt nước':[2],'sóng biển':[13,2,11],
   'cây dừa':[3,3,3,9],'bình minh':[4,4,2,2,4,2,7,7],'giông bão':[13,4],'mầm cây':[3,12,9],
   'quả chuối':[4,9],'quả anh đào':[1,1,3],'chùm nho':[3,5],'bánh pizza':[7,1],
   'chanh':[3,12],'cà phê':[10,10,9,10],'rau trộn':[9,7,3,1,12],
   'xe cứu thương':[1,13,13,1,13,0],'cọc tiêu':[7,0,7],'thuyền buồm':[9,2,1],
   'bệnh viện':[1,13,1,13],'vòi sen':[0,0,0,2],'bảng màu':[9,1,4,3,2],
   'bình thí nghiệm':[13,11],'nam châm':[13,1,13],'cúp':[4,7,4],
   'đàn guitar':[0,9,9,7],'mũ tốt nghiệp':[0,4,0],'viên thuốc':[2,1]
 }
 function botDrawing(word){
   const colors=sketchInks[word]||[0,pick([1,2,3,5,7,13])]
   return sketches[word].map((points,i)=>[colors[i]??colors.at(-1),6,...points])
 }
 const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim().replace(/^(con|cai|chiec|ngoi|cay) /,'').replaceAll(' ','')
 const city=node?require('./city-rules'):cityRules
 const {price,rent,cityCost,tax,tiles,cityArrival,cityRollTime,cityStepTime}=city
 const seats=g=>g.players.map((_,i)=>i).filter(i=>!g.players[i].out)
 function end(g,winners,label){
   g.winner=label||winners.map(i=>g.players[i].name).join(', ')
   winners.forEach(i=>g.players[i].wins=(g.players[i].wins||0)+1)
   g.deadline=null
 }
 function raceWait(e){
   if(e?.j==null)return 1500
   return Math.max(750,raceTiming(e).duration+(e.hit?980:120))
 }
 function raceTiming(e){
   const hops=e.to-e.from+(e.to===finish?1:0)
   const step=e.from<0?300:175
   const strides=e.hit?hops-1:hops
   const strike=e.hit?540:0
   return {strides,step,strike,duration:strides*step+strike}
 }
 function clock(g,t,seconds=20){
   if(g.mode==='spy')g.deadline=t+spyDuration(g)
   else g.deadline=t+(g.players[g.turn].bot&&g.mode!=='paint'&&g.board.step!=='vote'?(g.mode==='horse'?raceWait(g.board.event):750):seconds*1000)
 }
 function spyDuration(g){
   if(g.board.step==='vote'){
     if(g.players.every(p=>p.out||p.bot))return 3000
     return g.board.runoff?20000:45000
   }
   if(!g.players[g.turn].bot)return 30000
   return g.spyFast?800:2400
 }
 // The next speaker is also shown in the client. Wrap back to seat zero
 // when the opening speaker has rotated, skipping those who already spoke.
 function spyNext(g,after){
   const seen=new Set(g.board.lines.filter(l=>l.cycle===g.board.cycle).map(l=>l.i))
   for(let offset=1;offset<g.players.length;offset++){
     const i=(after+offset)%g.players.length
     if(!g.players[i].out&&!seen.has(i))return i
   }
   return -1
 }
 // Keep the unused pairs off the public board. A new bag must not start
 // with the last pair of the previous one, even in reverse order.
 function spyDeal(g){
   if(!g.spyBag?.length||g.spyBag.some(k=>!pairs[k]))g.spyBag=pairs.map((_,i)=>i)
   const other=g.spyBag.filter(k=>!g.words?.some(w=>pairs[k].some(next=>next[0]===w[0])))
   const k=pick(other.length?other:g.spyBag)
   g.spyBag.splice(g.spyBag.indexOf(k),1)
   g.words=pairs[k].slice()
   if(rand(2))g.words.reverse()
   g.spy=rand(g.players.length)
   g.votes={}
   Object.assign(g.board,{step:'clue',lines:[],chat:[],asked:{}})
 }
 const spyWord=(g,i)=>g.words[Number(i===g.spy)]
 const cleanSpy=s=>s.toLowerCase().normalize('NFKD').replace(/[\p{M}\p{Cf}]/gu,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim()
 const spyKey=s=>cleanSpy(s).replaceAll(' ','')
 function mentions(text,word){
   // Match the complete word even when punctuation or syllable spacing changes.
   const key=spyKey(word),parts=cleanSpy(text).split(' ')
   return parts.some((_,i)=>{
     let candidate=''
     while(i<parts.length&&candidate.length<key.length)candidate+=parts[i++]
     return candidate===key
   })
 }
 function botClue(board,[word,...hints]){
   const prior=new Set(board.lines.filter(l=>l.cycle!==board.cycle).map(l=>spyKey(l.text)))
   const current=new Set(board.lines.filter(l=>l.cycle===board.cycle).map(l=>spyKey(l.text)))
   for(const line of board.chat||[])current.add(spyKey(line.text))
   const valid=hints.filter(h=>!mentions(h,word))
   const unused=valid.filter(h=>!current.has(spyKey(h)))
   const fresh=unused.filter(h=>!prior.has(spyKey(h)))
   if(fresh.length&&(board.cycle===1||rand(2)))return pick(fresh)
   // A later round can combine two details. Prefer a new sentence over
   // repeating a clue, even in older rooms with only three base hints.
   const combos=valid.flatMap(first=>valid.filter(h=>h!==first).map(h=>first+', '+h.toLowerCase()))
   const more=combos.filter(h=>h.length<=100&&!current.has(spyKey(h))&&!prior.has(spyKey(h))&&!mentions(h,word))
   if(more.length)return pick(more)
   if(fresh.length)return pick(fresh)
   return unused.length?pick(unused):null
 }
 // The bot only knows its own vocabulary and visible evidence. Weight
 // unfamiliar clues rather than treating an unscripted human clue as proof.
 function spySuspect(board,word,choices){
   const terms=s=>cleanSpy(s).split(' ').filter(w=>w.length>2)
   const known=new Set(terms(word.slice(1).join(' ')))
   const clues=board.lines.filter(l=>l.cycle===board.cycle)
   const weighted=choices.flatMap(i=>{
     const clue=clues.find(l=>l.i===i)
     if(!clue||clue.skipped)return [i,i,i,i]
     const answer=(board.chat||[]).findLast(l=>l.i===i&&!l.question)
     const familiar=terms(clue.text+' '+(answer?.text||'')).some(w=>known.has(w))
     return familiar?[i,i]:[i,i,i,i,i]
   })
   return pick(weighted)
 }
 function spyDiscussion(g,alive){
   const bots=alive.filter(j=>g.players[j].bot)
   if(!bots.length||bots.length===alive.length)return
   const i=pick(bots)
   const target=spySuspect(g.board,spyWord(g,i),alive.filter(j=>j!==i))
   const clue=g.board.lines.find(l=>l.cycle===g.board.cycle&&l.i===target)
   const subject=clue.skipped||clue.text.length>36?g.players[target].name:'“'+clue.text+'”'
   const text=clue.skipped?subject+' chưa kịp mô tả. Bạn có thể gợi ý ở đây không?'
     :pick([subject+' làm mình phân vân. Mọi người nghĩ sao?',
       'Mọi người thấy '+subject+' có khớp với các gợi ý khác không?',
       'Mình muốn nghe thêm về '+subject+' trước khi bỏ phiếu.'])
   g.board.chat=[{i,text}]
 }
 function describe(g,i,b,t){
   const a=g.board,p=g.players[i]
   if(a.step==='clue'){
     check(i===g.turn)
     const hints=spyWord(g,i)
     const text=p.bot?botClue(a,hints):b.action==='hint'?b.text:null
     if(!p.bot&&text){
       check(!mentions(text,hints[0]),'Đừng nói thẳng từ khóa!')
       const key=spyKey(text)
       check(key&&!a.lines.some(l=>l.cycle===a.cycle&&spyKey(l.text)===key),'Hãy đưa ra một gợi ý khác.')
     }
     a.lines.push({i,cycle:a.cycle,...(text?{text}:{text:'Bỏ qua',skipped:true})})
     const next=spyNext(g,i)
     if(next>=0)g.turn=next
     else{a.step='vote';g.votes={};spyDiscussion(g,seats(g))}
     return clock(g,t)
   }
   const alive=seats(g)
   const candidates=a.runoff||alive
   if(b.action==='question'){
     const target=b.target
     check(candidates.includes(target)&&i!==target&&!g.players[target].out,'Chọn người có thể bị bỏ phiếu.')
     check(a.asked?.[i]==null,'Bạn đã hỏi trong vòng này.')
     a.asked??={}
     a.asked[i]=target
     const text=g.players[target].name+' ơi, bạn có thể mô tả thêm không?'
     const lines=[...(a.chat||[]),{i,text,target,question:true}]
     if(g.players[target].bot){
       const answer=botClue(a,spyWord(g,target))||'Mình chưa nghĩ ra cách mô tả khác.'
       lines.push({i:target,text:answer})
     }
     a.chat=lines.slice(-35)
     return
   }
   if(b.action==='discuss'){
     check(b.text&&!mentions(b.text,spyWord(g,i)[0]),'Giữ kín từ khóa của bạn.')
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
     g.votes[j]=spySuspect(a,spyWord(g,j),choices)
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
     return clock(g,t)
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
   const first=a.lines.find(l=>l.cycle===a.cycle).i
   a.cycle++;a.step='clue';a.chat=[];a.asked={};g.turn=spyNext(g,first);g.votes={}
   clock(g,t)
 }
 function champ(g,key){
   const max=Math.max(...seats(g).map(i=>g.players[i][key]))
   end(g,seats(g).filter(i=>g.players[i][key]===max))
 }
 // Rasterize the visible ink, then compare silhouettes independent of scale and position.
 function silhouette(strokes){
   const pixels=new Set()
   for(const [color,width,...xy] of strokes){
     const radius=Math.floor(width/12)
     for(let j=2;j<xy.length;j+=2){
       const x=xy[j-2],y=xy[j-1],dx=xy[j]-x,dy=xy[j+1]-y
       const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/4))
       for(let k=0;k<=steps;k++){
         const cx=Math.round((x+dx*k/steps)/6),cy=Math.round((y+dy*k/steps)/6)
         for(let u=-radius;u<=radius;u++)for(let v=-radius;v<=radius;v++){
           const key=(cy+v+4)*128+cx+u+4
           if(color===6)pixels.delete(key)
           else pixels.add(key)
         }
       }
     }
   }
   if(pixels.size<10)return null
   const xs=Array.from(pixels,k=>k%128),ys=Array.from(pixels,k=>Math.floor(k/128))
   const left=Math.min(...xs),top=Math.min(...ys)
   const w=Math.max(...xs)-left,h=Math.max(...ys)-top
   if(w<3||h<3)return null
   const cells=new Set(xs.map((x,i)=>Math.round(11*(x-left)/w)+16*Math.round(11*(ys[i]-top)/h)))
   return {cells,ratio:w/h}
 }
 const templates=new Map()
 function similarity(drawing,word){
   if(!templates.has(word))templates.set(word,silhouette(sketches[word].map(points=>[0,6,...points])))
   const sample=templates.get(word)
   let common=0
   for(const cell of sample.cells)if(drawing.cells.has(cell))common++
   const overlap=2*common/(drawing.cells.size+sample.cells.size)
   return overlap*Math.min(1,Math.sqrt(2*Math.min(sample.ratio/drawing.ratio,drawing.ratio/sample.ratio)))
 }
 // A replacement ink packet always installs a new strokes array. Share the
 // raster across all guessers looking at the same drawing, outside room data.
 const rasters=new WeakMap()
 function botTick(g,t,nextStart=t){
   const a=g.board
   if(!a.practice||a.choosing)return false
   const job=g.guessers.find(b=>b.at<=t)
   if(!job)return false
   job.at=t+3500+rand(2500)
   if(!rasters.has(a.strokes))rasters.set(a.strokes,silhouette(a.strokes))
   const drawing=rasters.get(a.strokes)
   if(!drawing)return false
   const options=Object.keys(sketches).filter(word=>word.length===a.hint.length&&
     [...word].every((c,i)=>a.hint[i]==='_'?c!==' ':a.hint[i]===c)&&!job.tried.includes(word))
   const guesses=options.map(word=>({word,score:similarity(drawing,word)})).sort((a,b)=>b.score-a.score)
   const best=guesses[0]
   if(!best||best.score<Math.max(.18,job.threshold-a.revealed*.1))return false
   job.tried.push(best.word)
   g.guessers=g.guessers.filter(b=>b!==job)
   if(job.tried.length<3)g.guessers.push(job)
   paint(g,job.i,{action:'guess',text:best.word},t,nextStart)
   return true
 }
 const reactions=['😂','❤️','🔥','👍','😭']
 const defaults={bots:0,rounds:1,seconds:60,topic:'',level:''}
 function settings(g,b){
   const {bots,rounds,seconds,topic,level}=b
   check(Number.isInteger(bots)&&bots>=0&&bots+g.players.length<=10,'Phòng tối đa 10 người')
   check(Number.isInteger(rounds)&&rounds>=1&&rounds<=10&&[30,45,60,90,120].includes(seconds))
   check((topic===''||Object.values(library.info).some(x=>x.topic===topic))&&(level===''||library.levels.includes(level)))
   check(typeof (b.words??'')==='string'&&(b.words||'').length<=7000)
   const raw=String(b.words||'').normalize('NFC').toLowerCase().split(/[,\n]/).map(w=>w.trim().replace(/ +/g,' ')).filter(Boolean)
   const words=[...new Map(raw.map(w=>[fold(w),w])).values()]
   check(!words.length||(!bots&&!topic&&!level),'Từ riêng chỉ dùng khi không có máy và chọn tất cả chủ đề, độ khó')
   check(!words.length||(words.length>=3&&words.length<=200&&words.every(w=>/^[\p{Script=Latin} ]{2,32}$/u.test(w)&&fold(w).length>=2)),'Nhập 3–200 từ khác nhau, mỗi từ 2–32 chữ cái')
   const config={bots,rounds,seconds,topic,level}
   check(words.length||wordPool(config,!!bots).length>=3,'Bộ lọc có ít hơn 3 tranh. Hãy mở rộng lựa chọn.')
   g.config=config
   g.wordsCustom=words
 }
 function wordPool(config,bots){
   return Object.keys(bots?sketches:library.info).filter(w=>{
     const entry=library.info[w]
     return (!config.topic||entry.topic===config.topic)&&(!config.level||entry.level===config.level)
   })
 }
 function pictureOptions(g){
   const a=g.board
   const words=g.wordsCustom?.length?g.wordsCustom:wordPool(g.config,a.practice)
   const recent=new Map(g.pictureHistory.map((word,i)=>[word,i]))
   const options=[]
   function choose(pool){
     const eligible=pool.filter(w=>!options.includes(w))
     const unused=eligible.filter(w=>!g.offered.includes(w))
     const fresh=unused.filter(w=>!recent.has(w))
     const candidates=unused.length?unused:eligible
     const unplayed=candidates.filter(w=>!g.board.history.some(r=>r.word===w))
     const word=fresh.length?pick(fresh):(unplayed.length?unplayed:candidates).reduce((x,y)=>(recent.get(x)??-1)<(recent.get(y)??-1)?x:y)
     options.push(word)
     if(!g.offered.includes(word))g.offered.push(word)
   }
   if(a.autoDraw)choose(words)
   else if(!g.config.level&&!g.config.topic&&!g.wordsCustom?.length)
     library.levels.forEach(level=>choose(words.filter(w=>library.info[w].level===level)))
   else for(let k=0;k<3;k++)choose(words)
   return options
 }
 // Bound the gallery size even in a 100-picture match. Preserve each stroke's endpoints.
 function archive(strokes){
   const size=strokes.reduce((n,s)=>n+s.length/2-1,0)
   if(size<=1800)return strokes
   return strokes.map(([color,width,...coords])=>{
     const last=coords.length/2-1
     const steps=Math.max(1,Math.floor(last*1500/size))
     const line=[color,width]
     for(let k=0;k<=steps;k++){
       const j=2*Math.round(last*k/steps)
       line.push(coords[j],coords[j+1])
     }
     return line
   })
 }
 function sketch(g,t){
   const a=g.board
   const seat=a.page%g.players.length
   g.turn=a.practice&&seat<2?1-seat:seat
   a.autoDraw=!!g.players[g.turn].bot
   g.word=null
   g.paintFeedback={}
   delete g.hintSlot
   g.options=pictureOptions(g)
   Object.assign(a,{lines:[],strokes:[],solved:[],choosing:true,hint:'',revealed:0})
   if(a.autoDraw)choosePicture(g,0,t)
   else clock(g,t,12)
 }
 function choosePicture(g,index,t){
   const a=g.board
   check(Number.isInteger(index)&&g.options[index],'Chọn một từ trong danh sách')
   g.word=g.options[index]
   g.pictureHistory=g.pictureHistory.filter(w=>w!==g.word)
   g.pictureHistory.push(g.word)
   delete g.options
   a.choosing=false
   a.hint=g.word.replace(/\S/g,'_')
   if(a.autoDraw)a.strokes=botDrawing(g.word)
   if(a.practice)g.guessers=g.players.flatMap((p,i)=>p.bot&&i!==g.turn?[{
     i,at:t+10000+rand(14000),threshold:.34+rand(20)/100,tried:[]
   }]:[]).sort((a,b)=>a.at-b.at)
   clock(g,t,a.seconds)
 }
 function hintTick(g,t){
   const a=g.board
   if(a.choosing||a.revealed>=Math.min(2,g.word.replace(/ /g,'').length-1)||g.deadline-t>a.seconds*1000*(2-a.revealed)/3)return false
   const k=pick([...a.hint].flatMap((c,i)=>c==='_'&&i!==g.hintSlot?[i]:[]))
   a.hint=a.hint.slice(0,k)+g.word[k]+a.hint.slice(k+1)
   a.revealed++
   return true
 }
 // Edit distance with adjacent transpositions. A single edit in a short
 // word would flag too many unrelated guesses (e.g. "chó" and "cho").
 function nearGuess(guess,answer){
   const limit=answer.length>=8?2:1
   if(answer.length<4||Math.abs(guess.length-answer.length)>limit)return false
   let older,last=Array.from({length:answer.length+1},(_,i)=>i)
   for(let i=1;i<=guess.length;i++){
     const row=[i]
     for(let j=1;j<=answer.length;j++){
       row[j]=Math.min(last[j]+1,row[j-1]+1,last[j-1]+Number(guess[i-1]!==answer[j-1]))
       if(i>1&&j>1&&guess[i-2]===answer[j-1]&&guess[i-1]===answer[j-2])
         row[j]=Math.min(row[j],older[j-2]+1)
     }
     older=last;last=row
   }
   return last[answer.length]<=limit
 }
 function canHint(g,i){
   const a=g.board
   return !!(a&&!g.winner&&!a.choosing&&i!==g.turn&&!g.players[i].bot&&
     !g.paintFeedback?.[i]?.used&&!a.solved.some(r=>r.i===i)&&a.hint.replaceAll(' ','').length>=4)
 }
 function fastForward(g,i,t){
   const a=g.board,page=a.page
   check(a.autoDraw&&!g.config.bots&&!g.players[i].bot&&g.players.every((p,j)=>i===j||p.bot)&&
     a.solved.some(r=>r.i===i),'Chỉ tua khi đã đoán đúng trong ván đấu máy')
   // Run the existing bot guesses at their scheduled times for scoring.
   // The next picture still starts at the actual click time.
   const budget=3*g.guessers.length
   for(let k=0;k<budget&&a.page===page;k++){
     const at=Math.min(...g.guessers.map(job=>job.at))
     if(!(at<g.deadline))break
     hintTick(g,at)
     botTick(g,at,t)
   }
   if(a.page===page)endPicture(g,t)
 }
 function paint(g,i,b,t,nextStart=t){
   const a=g.board
   if(a.choosing){
     check(b.action==='poll'||(b.action==='chooseWord'&&i===g.turn),'Chờ họa sĩ chọn từ')
     return choosePicture(g,b.action==='poll'?0:b.target,t)
   }
   if(b.action==='paintNext')return fastForward(g,i,t)
   if(b.action==='paintHint'){
     check(canHint(g,i),'Không thể mở thêm chữ trong tranh này')
     // Every private hint opens the same slot. Public hints still reveal
     // two different letters and at least one character stays hidden.
     g.hintSlot??=pick([...a.hint].flatMap((c,j)=>c==='_'?[j]:[]))
     g.paintFeedback??={}
     g.paintFeedback[i]={...g.paintFeedback[i],used:true}
     return
   }
   if(b.action==='react'){
     check(reactions.includes(b.emoji))
     check(t-(g.lastReaction[i]??-1000)>=900,'Chờ một chút trước khi thả tiếp')
     g.lastReaction[i]=t
     a.reactions=[...a.reactions,{i,emoji:b.emoji,seq:++g.reactionSeq,time:t}].slice(-16)
     return
   }
   if(b.action==='ink'){
     const s=b.strokes
     check(i===g.turn&&Array.isArray(s)&&s.length<=120&&s.every(r=>Array.isArray(r)&&r.length>=4&&r.length<=602&&r.length%2===0&&r.every((n,j)=>Number.isInteger(n)&&n>=0&&n<=(j===0?13:j===1?32:j%2?360:600))),'Nét vẽ không hợp lệ')
     a.strokes=s
     return
   }
   if(b.action!=='poll'){
     check(i!==g.turn&&b.action==='guess'&&b.text&&!a.solved.some(r=>r.i===i))
     const guess=fold(b.text),answer=fold(g.word)
     check(guess,'Hãy nhập một từ để đoán')
     g.paintFeedback??={}
     const feedback=g.paintFeedback[i]??={}
     if(guess!==answer){
       check(!feedback.last||fold(feedback.last)!==guess,'Bạn vừa thử từ này.')
       feedback.last=b.text
       feedback.close=nearGuess(guess,answer)
       if(!feedback.close)a.lines=[...a.lines,{i,text:b.text}].slice(-20)
       return
     }
     delete feedback.last
     delete feedback.close
     const streak=++g.players[i].combo
     const first=a.solved.length===0
     const points=40+Math.ceil((g.deadline-t)/1000)+(first?15:0)+Math.min(4,streak-1)*10-(feedback.used?10:0)
     a.solved.push({i,points,first,streak})
     g.players[i].score+=points
     g.players[g.turn].score+=25
     if(a.practice)g.guessers=g.guessers.filter(b=>b.i!==i)
     a.lines=[...a.lines,{i,text:(first?'⚡ Nhanh nhất! ':'Đoán đúng! ')+(streak>1?'🔥 ×'+streak+' ':'')+'+'+points}].slice(-20)
     if(a.solved.length<g.players.length-1)return
   }
   endPicture(g,nextStart)
 }
 function endPicture(g,t){
   const a=g.board
   g.players.forEach((p,j)=>{if(j!==g.turn&&!a.solved.some(s=>s.i===j))p.combo=0})
   g.gallery.push(archive(a.strokes))
   a.history.push({artist:g.turn,word:g.word,solved:a.solved})
   g.note='Tranh '+(a.page+1)+' · '+g.word+' · '+a.solved.length+' người đoán đúng'
   if(++a.page===a.total){
     return champ(g,'score')
   }
   sketch(g,t)
 }
 const homeLength=6
 const trackLength=56
 const finish=trackLength-1+homeLength
 const corner=(i,n)=>n===2?i*2:i
 const square=(i,x,n)=>(corner(i,n)*(trackLength/4)+x)%trackLength
 function raceOption(g,i,j){
   const p=g.players[i],from=p.pawns[j],die=g.board.die
   if(from<0&&die!==1&&die!==6)return
   const to=from<0?0:from+die
   if(to>finish)return
   // Own horses block both the shared track and home lane. Finished horses are parked.
   if(p.pawns.some(x=>x>from&&x<=to&&x<finish))return
   const n=g.players.length
   const move={i,j,from,to,die}
   // Compare shared squares only, including the approach to the private lane.
   for(let step=from+1;step<=to&&step<trackLength;step++){
     const cell=square(i,step,n)
     for(let k=0;k<n;k++){
       if(k===i)continue
       const pawns=g.players[k].pawns
       const index=pawns.findIndex(x=>x>=0&&x<trackLength&&square(k,x,n)===cell)
       if(index<0)continue
       if(step<to)return
       move.hit={i:k,j:index,from:pawns[index]}
     }
   }
   return move
 }
 function race(g,b,t){
   const a=g.board,i=g.turn,p=g.players[i]
   a.log??=[]
   if(!a.die){
     check(['roll','poll'].includes(b.action))
     a.die=1+rand(6)
     a.moves=p.pawns.map((_,j)=>j).filter(j=>raceOption(g,i,j))
     a.event={i,die:a.die}
     p.rolls++
     g.note=p.name+' tung được '+a.die
     if(a.moves.length)return clock(g,t)
     g.note+=' · Không thể đi'
   }else{
     const priority=m=>m.to===finish?1000:m.hit?500+m.hit.from:m.to>=trackLength?200:m.from<0?100:m.to
     const legal=a.moves.map(k=>raceOption(g,i,k)).filter(Boolean)
     const j=b.action==='poll'?legal.sort((x,y)=>priority(y)-priority(x))[0]?.j:b.target
     if(b.action==='poll'&&!legal.length){
       g.note=p.name+' · Đường đi bị chặn'
       if(a.die!==6)g.turn=(i+1)%g.players.length
       a.die=0;a.moves=[]
       return clock(g,t)
     }
     check(['move','poll'].includes(b.action)&&a.moves.includes(j))
     const move=legal.find(m=>m.j===j)
     check(move,'Đường đi bị chặn')
     a.event=move
     p.pawns[j]=move.to
     g.note=p.name+' · Ngựa '+(j+1)+(move.to===finish?' về đích!':move.from<0?' xuất chuồng':' đi '+a.die+' bước')
     if(move.hit){
       const victim=g.players[move.hit.i]
       victim.pawns[move.hit.j]=-1
       p.kicks++
       g.note+=' · Đá ngựa của '+victim.name
     }
     if(p.pawns.every(x=>x===finish)){
       a.log.unshift(g.note)
       return end(g,[i])
     }
   }
   if(a.die!==6)g.turn=(i+1)%g.players.length
   else g.note+=' · Tung tiếp'
   a.log=[g.note,...a.log].slice(0,8)
   a.die=0;a.moves=[]
   clock(g,t)
 }
 function action(g,i,b,t){
   if(g.mode==='paint'&&b.action==='paintSettings'){
     check(i===0&&g.turn==null,'Chỉ chủ phòng được chỉnh khi đang chờ')
     settings(g,b)
     return true
   }
   if(b.action==='start'){
     check(i===0&&(g.turn==null||g.winner))
     if(g.mode==='city'){
       if(g.winner&&b.version!=null)check(b.version===g.version,'Ván đã đổi')
       city.validateStart(g)
     }
     g.round=(g.round||0)+1;g.turn=0;g.note='';g.winner=null
     g.board={cycle:1}
     for(const p of g.players){
       p.out=false
       if(g.mode==='horse')Object.assign(p,{pawns:[-1,-1,-1,-1],rolls:0,kicks:0})
       if(g.mode==='paint'){p.score=0;p.combo=0}
     }
     clock(g,t)
     if(g.mode==='spy'){
       spyDeal(g)
     }
     if(g.mode==='paint'){
       g.config??={...defaults,rounds:g.players[1]?.bot?2:1}
       if(g.round===1){
         for(let k=1;k<=Math.min(g.config.bots,10-g.players.filter(p=>!p.bot).length);k++){
           let name='Máy vẽ '+k
           while(g.players.some(p=>p.name===name))name+='★'
           g.players.push({bot:true,name,score:0,combo:0})
         }
       }
       const practice=g.players.some(p=>p.bot)
       g.gallery=[];g.reactionSeq=0;g.lastReaction={}
       const {seconds,rounds}=g.config
       g.pictureHistory??=[];g.offered=[]
       g.board={history:[],page:0,total:rounds*g.players.length,practice,seconds,rounds,reactions:[]};sketch(g,t)
     }
     if(g.mode==='city')city.start(g,t)
     return true
   }
   const poll=b.action==='poll'
   if(poll&&g.mode==='paint'&&g.turn!=null&&!g.winner&&t<g.deadline)return hintTick(g,t)||botTick(g,t)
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
     if(g.board.step==='clue')check(poll||(b.action==='hint'&&typeof b.text==='string'&&text))
     if(b.action==='discuss')check(typeof b.text==='string')
     describe(g,i,{...b,text},t)
   }
   if(g.mode==='paint')paint(g,i,{...b,text},t)
   if(g.mode==='horse')race(g,b,t)
   if(g.mode==='city')city.business(g,b,t,end)
   return true
 }
 function view(g,me){
   if(g.mode==='city')city.upgradeRoom(g)
   const {mode,turn,version,round,board,deadline,winner,note}=g
   const players=g.players.map(({name,wins=0,out,score,pawns,kicks,rolls,pos,cash,wealth,jailed})=>({name,wins,out,score,pawns,kicks,rolls,pos,cash,wealth,jailed}))
   const v={mode,turn,version,round,board,deadline,winner,note,me,players}
   if(mode==='city')city.view(g,v)
   if(mode==='spy'&&board){
     v.keyword=spyWord(g,me)[0]
     v.voted=g.votes[me]
     v.voteCount=Object.keys(g.votes).length
     if(winner){
       v.won=(me===g.spy)===(winner==='Nội gián')
       v.spyWins={...g.spyWins}
       v.solution={spy:g.spy,common:g.words[0][0],different:g.words[1][0]}
     }
     if(winner)v.reveal=players[g.spy].name+' là nội gián · '+g.words.map(w=>w[0]).join(' / ')
   }
   if(mode==='paint'){
     v.canHint=canHint(g,me)
     const feedback=g.paintFeedback?.[me]
     v.closeGuess=!winner&&!!feedback?.close
     if(!winner&&feedback?.last)v.lastGuess=feedback.last
     if(!winner&&feedback?.used){
       const k=g.hintSlot
       v.personalHint=board.hint.slice(0,k)+g.word[k]+board.hint.slice(k+1)
     }
     if(turn==null){
       v.config={...defaults,...g.config}
       v.wordCount=g.wordsCustom?.length||0
       if(me===0)v.custom=g.wordsCustom
     }
     if(winner)v.gallery=g.gallery
   }
   if(mode==='paint'&&turn===me){
     v.keyword=g.word;v.options=g.options
     if(g.options&&g.wordsCustom?.length)v.customWords=true
   }
   return v
 }
 return {names,action,view,spyNext,spyDuration,city,cityHelp:k=>city.special[k]?.[2],reactions,trackLength,homeLength,finish,corner,raceTiming,raceOption,square,price,rent,tax,cityCost,cityArrival,cityRollTime,cityStepTime,tiles,templateWords:Object.keys(sketches)}
})()
if(typeof module==='object')module.exports=party
