const seatColors=['#ff7478','#61cfff','#ffda50','#75edab','#ff96dc','#c197ff','#ffae66','#f4f6ff']
const inks=['#19213b','#eb375d','#0a91e3','#1d995b','#ffae16','#973eee','#ffffff','#ff782c','#ff80be','#925135','#84899a','#08c6bb','#86d441','#254ebd']
function playMove(action,target){
 const {page,cycle}=g.board
 send(action,{round:g.round,page,cycle,target})
}
function partyForm(e){
 e.preventDefault()
 const el=$('partyInput'),text=el.value.trim()
 if(text)send('guess',{text,round:g.round,page:g.board.page})
 el.value=''
 el.focus()
}
function replyBox(prompt){
 return `<form class="reply" onsubmit="partyForm(event)"><input id="partyInput" placeholder="${prompt}" maxlength="100" autocomplete="off" required><button class="gold">Gửi</button></form>`
}
function partyLog(){
 $('partyLog').innerHTML=g.board.lines.map(({i,text})=>`<div><b>${escapeName(g.players[i].name)}</b>　${escapeName(text)}</div>`).join('')||'Chưa có câu trả lời'
 $('partyLog').scrollTop=$('partyLog').scrollHeight
}
let suspect=null,spyStage='',spyShown=false
function spySend(action,data){
 send(action,{round:g.round,cycle:g.board.cycle,runoff:!!g.board.runoff,...data})
}
function spyPick(i){
 suspect=i
 document.querySelectorAll('.dossier button[data-id]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.id)===i))
 $('confirmSpy').disabled=false
 $('confirmSpy').textContent='Chốt phiếu · '+g.players[i].name
}
function toggleSecret(){
 spyShown=!spyShown
 $('keyWord').textContent=spyShown?g.keyword:'••••••'
 $('flipKey').textContent=spyShown?'Ẩn từ':'Xem từ'
}
function spyPost(e){
 e.preventDefault()
 const input=$('spyText'),text=input.value.trim()
 if(!text)return
 spySend(g.board.step==='vote'?'discuss':'hint',{text})
 input.value=''
}
function spyReport(){
 const {spyWins,players,board,solution}=g
 const total=spyWins.spy+spyWins.civilian
 const ballots=board.ballots||[]
 const name=i=>escapeName(players[i].name)
 const rows=players.map((p,i)=>({
   i,wins:p.wins,
   received:ballots.reduce((n,b)=>n+(b.counts.find(r=>r.i===i)?.count||0),0)
 })).sort((a,b)=>b.wins-a.wins)
 const history=ballots.map(b=>{
   const result=b.eliminated==null?'Hòa phiếu':(b.draw?'Bốc thăm loại ':'Loại ')+name(b.eliminated)
   return `<div><b>Vòng ${b.cycle}${b.runoff?' · Bỏ phiếu lại':''} · ${result}</b>
     <div>${b.counts.map(r=>name(r.i)+' ('+r.count+')').join('  ·  ')}</div></div>`
 }).join('')
 return `<section class="spyReport">
 <h3>Thành tích phòng · ${total} ván</h3>
 <div class="sideTotals"><b>Dân thường · ${spyWins.civilian}</b><b>Nội gián · ${spyWins.spy}</b></div>
 <div class="sideMeter"><div style="width:${100*spyWins.civilian/total}%"></div></div>
 <table><thead><tr><th>Người chơi</th><th>Phiếu nhận<br>ván này</th><th>Thắng</th><th>Thua</th></tr></thead>
 <tbody>${rows.map(({i,wins,received})=>`<tr class="${i===g.me?'selfRow':''}"><td>${name(i)}${i===g.me?' (Bạn)':''}<span>${i===solution.spy?'Nội gián':'Dân thường'}${players[i].out?' · Đã loại':''}</span></td><td>${received}</td><td>${wins}</td><td>${total-wins}</td></tr>`).join('')}</tbody></table>
 <details open><summary>Kiểm phiếu · ${ballots.length} lượt</summary>${history}</details>
 </section>`
}
function spyPage(restart){
 const a=g.board,vote=a.step==='vote',me=g.players[g.me],over=!!g.winner
 const stage=[g.round,a.cycle,a.step,!!a.runoff,over].join('/')
 const changed=stage!==spyStage
 if(changed){suspect=null;spyShown=false;spyStage=stage}
 const history=$('spyHistory')?.open
 const alive=g.players.filter(p=>!p.out).length
 const name=i=>escapeName(g.players[i].name)
 const canVote=vote&&!me.out&&!over&&g.voted==null
 const canWrite=!me.out&&!over&&(vote||g.turn===g.me)
 const log=lines=>lines.map(l=>`<div><b>${name(l.i)}</b>　${escapeName(l.text)}</div>`).join('')
 // Preserve focus, composition and the selected suspect during online updates.
 if(!changed&&vote&&!over&&$('spyChat')&&$('spyChat').dataset.voted===String(g.voted)){
   $('spyCount').textContent=g.voteCount+'/'+alive+' phiếu đã chốt'
   if(a.chat?.length){
     $('spyChat').innerHTML=log(a.chat)
     $('spyChat').scrollTop=$('spyChat').scrollHeight
   }
   return
 }
 const cards=g.players.map((p,i)=>{
   const clue=a.lines.find(l=>l.cycle===a.cycle&&l.i===i)
   const enabled=canVote&&i!==g.me&&!p.out&&(!a.runoff||a.runoff.includes(i))
   const current=!vote&&g.turn===i
   const mark=over?(i===g.solution.spy?'Nội gián':'Dân thường'):p.out?'Đã loại':current?'Đang mô tả':a.runoff?.includes(i)?'Bỏ phiếu lại':clue?'✓':'…'
   return `<button type="button" data-id="${i}" class="${p.out&&!over?'removed':''} ${current?'speaking':''} ${over&&g.solution.spy===i?'exposed':''}" aria-pressed="${!over&&(g.voted??suspect)===i}" ${enabled?'onclick="spyPick('+i+')"':'disabled'}>
   ${face(i)}<div><strong>${name(i)}${i===g.me?' (Bạn)':''}</strong><span>${mark} · ★ ${p.wins}</span></div>
   <q>${clue?escapeName(clue.text):p.out?'—':current?'Đang nghĩ…':'Chờ gợi ý'}</q></button>`
 }).join('')
 const title=over?(g.won?'Bạn đã thắng!':'Bạn đã thua!'):me.out?'Bạn đang theo dõi':vote?a.runoff?'Bỏ phiếu lại':'Thảo luận & bỏ phiếu':g.turn===g.me?'Đến lượt bạn mô tả':name(g.turn)+' đang mô tả'
 const status=vote?g.voteCount+'/'+alive+' phiếu đã chốt':a.lines.filter(l=>l.cycle===a.cycle).length+'/'+alive+' gợi ý'
 const old=a.lines.filter(l=>l.cycle<a.cycle)
 const buttons=canVote?`<button id="confirmSpy" class="gold" disabled onclick="spySend('accuse',{target:suspect})">Chọn một người bên dưới</button>`:!over&&g.voted!=null?'✓ Đã chọn '+name(g.voted):''
 $('table').innerHTML=`<article class="spyCase ${over?(g.won?'missionWon':'missionLost'):''}">
 ${over&&changed&&g.won?`<div class="spyBurst" aria-hidden="true">${Array.from({length:42},(_,i)=>`<i style="left:${i*37%100}%;animation-delay:${i%9*.08}s"></i>`).join('')}</div>`:''}
 <div class="caseTop"><button onclick="returnToLobby()">‹ Về sảnh</button><b>AI LÀ NỘI GIÁN</b><span>Vòng ${a.cycle}</span></div>
 <section class="caseBanner">
 <svg viewBox="0 0 210 175" aria-hidden="true"><circle cx="108" cy="88" r="76" fill="#ffd688"/><path fill="#cc7349" d="M30 90h155v5H30zm3 12h149v8H33zm6 15h136v11H39z"/>
 <path fill="#091520" d="M49 71l26-9 8-44 27 6 26-6 8 44 31 11-37 8-4 26 31-8-11 32 47 29 9 15H0l12-17 51-28-15-31 34 8-6-27Z"/>
 <path fill="#305064" d="M79 49h61l4 13H75zm-22 58 46 33-28-8 23 42zm101 0-41 33 25-8-23 42z"/>
 <path fill="#88f6d7" d="M78 83l28 6-6 9H86zm62 0-28 6 6 9h14z"/></svg>
 <div><small>HỒ SƠ #${String(g.round).padStart(2,'0')}　·　${alive}/${g.players.length} còn chơi</small>
 <h2 role="status">${title}</h2>
 ${over?`<b>${g.winner} thắng · Bạn là ${g.me===g.solution.spy?'nội gián':'dân thường'}</b><p>${name(g.solution.spy)} là nội gián</p><p>Dân thường · ${g.solution.common}<br>Nội gián · ${g.solution.different}</p>${g.me===0?restart:'Chờ chủ phòng mở ván mới'}`:`<div><span id="spyCount">${status}</span>　<time id="timer"></time></div>
 <div class="keyStrip"><span>Từ của bạn</span><b id="keyWord">${spyShown?g.keyword:'••••••'}</b><button id="flipKey" onclick="toggleSecret()">${spyShown?'Ẩn từ':'Xem từ'}</button></div>`}</div></section>
 ${over?spyReport():g.note?`<div class="caseNote">${escapeName(g.note)}<div>${a.results?.map(r=>name(r.i)+' · '+r.count).join('　')||''}</div></div>`:''}
 ${buttons?`<div class="caseConfirm">${buttons}</div>`:''}
 ${canWrite&&!vote?replyBoxSpy(false):''}
 <div class="caseBody"><section class="dossier">${cards}</section>
 ${vote&&!over?`<aside><b>Thảo luận</b><div id="spyChat" data-voted="${g.voted}" role="log">${log(a.chat||[])||'Ai có gợi ý khác biệt?'}</div>${canWrite?replyBoxSpy(true):''}</aside>`:''}</div>
 ${old.length?`<details id="spyHistory" ${history?'open':''}><summary>Gợi ý vòng trước</summary>${log(old)}</details>`:''}
 </article>`
 if($('spyChat'))$('spyChat').scrollTop=$('spyChat').scrollHeight
 if(canVote&&suspect!=null)spyPick(suspect)
 if(!over)updateClock()
 else if(changed){
   globalThis.gameSound?.extra(g)
   $('table').scrollIntoView({block:'start'})
 }
}
function replyBoxSpy(vote){
 return `<form class="reply" onsubmit="spyPost(event)"><input id="spyText" maxlength="100" autocomplete="off" required placeholder="${vote?'Ý kiến của bạn…':'Mô tả mà không nói từ khóa…'}"><button>Gửi</button></form>`
}
function artSettings(){
 const c=g.config
 const field=(key,label,values)=>`<label>${label}<select name="${key}">${values.map(v=>`<option value="${v}" ${c[key]===v?'selected':''}>${v===''?'Tất cả':v}</option>`).join('')}</select></label>`
 const summary=`${c.rounds} vòng · ${c.seconds}s · ${c.bots} máy · ${g.wordCount?g.wordCount+' từ riêng':[c.topic,c.level].filter(Boolean).join(' · ')||'Tất cả từ'}`
 if(g.me!==0)return `<p>${summary}</p>`
 return `<details class="artConfig"><summary>⚙ Tùy chỉnh phòng</summary>
 <form onsubmit="saveArtSettings(event)">
 ${field('rounds','Số vòng',Array.from({length:10},(_,i)=>i+1))}
 ${field('seconds','Giây mỗi tranh',[30,45,60,90,120])}
 ${field('bots','Thêm máy',Array.from({length:11-g.players.length},(_,i)=>i))}
 ${field('level','Độ khó',['',...paintLibrary.levels])}
 ${field('topic','Chủ đề',['',...new Set(Object.values(paintLibrary.info).map(r=>r.topic))])}
 <label>Từ riêng (tùy chọn)<textarea name="words" placeholder="Ví dụ: cá voi, núi lửa, xe đạp">${escapeName((g.custom||[]).join(', '))}</textarea></label>
 <small>3–200 từ, cách nhau bằng dấu phẩy. Dùng với 0 máy và không lọc. Bạn bè vào sau sẽ thay ghế máy. Kho nhỏ có thể lặp từ.</small>
 <button class="create">Lưu cài đặt</button></form></details><p>${summary}</p>`
}
function saveArtSettings(e){
 e.preventDefault()
 const data=Object.fromEntries(new FormData(e.target))
 for(const key of ['rounds','seconds','bots'])data[key]=Number(data[key])
 send('paintSettings',data)
}
let reactionKey='',lastEmoji=0
function reactArt(emoji){
 send('react',{emoji,round:g.round,page:g.board.page})
}
function paintReactions(){
 const key=[g.code,g.round].join('/')
 if(key!==reactionKey){lastEmoji=0;reactionKey=key}
 for(const event of g.board.reactions){
   if(event.seq<=lastEmoji)continue
   lastEmoji=event.seq
   if(Date.now()+clockOffset-event.time>4500)continue
   const bubble=document.createElement('span')
   bubble.textContent=event.emoji+' '+g.players[event.i].name
   bubble.style.left=15+event.seq*31%66+'%'
   $('artEmotes').append(bubble)
   setTimeout(()=>bubble.remove(),2200)
 }
}
function galleryPage(index){
 const record=g.board.history[index]
 const strokes=g.gallery[index]
 const canvas=$('artReplay')
 canvas.run=(canvas.run||0)+1
 const token=canvas.run
 $('galleryTitle').textContent=(index+1)+' · '+record.word+' · '+g.players[record.artist].name
 $('galleryScore').textContent='Họa sĩ +'+25*record.solved.length+' · '+(record.solved.map(r=>g.players[r.i].name+' +'+r.points).join(', ')||'Chưa ai đoán đúng')
 $('gallerySelect').value=index
 $('saveDrawing').onclick=()=>{
   const copy=document.createElement('canvas')
   copy.width=canvas.width;copy.height=canvas.height
   redraw(strokes,copy)
   const ctx=copy.getContext('2d')
   ctx.globalCompositeOperation='destination-over'
   ctx.fillStyle='white';ctx.fillRect(0,0,copy.width,copy.height)
   const link=document.createElement('a')
   link.href=copy.toDataURL();link.download='Tranh-'+(index+1)+'.png';link.click()
 }
 $('replayDrawing').onclick=()=>galleryPage(index)
 const start=performance.now()
 const size=strokes.reduce((n,s)=>n+s.length/2-1,0)
 function frame(now){
   if(!canvas.isConnected||token!==canvas.run)return
   if(!size||now-start>=4000)return redraw(strokes,canvas)
   let left=Math.ceil((now-start)*size/4000)
   const lines=[]
   for(const line of strokes){
     if(left<=0)break
     lines.push(line.slice(0,2+left*2))
     left-=line.length/2-1
   }
   redraw(lines,canvas)
   requestAnimationFrame(frame)
 }
 if(matchMedia('(prefers-reduced-motion: reduce)').matches&&token===1)redraw(strokes,canvas)
 else requestAnimationFrame(frame)
}
function artFinal(ranking){
 const a=g.board
 const podium=[2,1,3].map(rank=>{
   const seats=ranking.filter(r=>r.rank===rank)
   if(!seats.length)return ''
   return `<div class="step${rank}">${seats.map(({i})=>`<div>${face(i)}${escapeName(g.players[i].name)}</div>`).join('')}<strong>${['','🥇','🥈','🥉'][rank]} ${seats[0].score}</strong></div>`
 }).join('')
 return `<div class="artPodium">${podium}</div><section class="artGallery"><h3>Thư viện tranh</h3>
 <select id="gallerySelect" aria-label="Chọn tranh" onchange="galleryPage(Number(this.value))">${a.history.map((r,i)=>`<option value="${i}">${i+1}. ${escapeName(r.word)} · ${escapeName(g.players[r.artist].name)}</option>`).join('')}</select>
 <h4 id="galleryTitle"></h4><canvas id="artReplay" width="1200" height="720"></canvas>
 <p id="galleryScore"></p><button id="replayDrawing">▶ Phát lại</button> <button id="saveDrawing">↓ Tải PNG</button></section>`
}
let paintScores
function showPaintPoints(){
 const key=[g.code,g.round].join('/')
 const totals=g.players.map(p=>p.score)
 const before=paintScores
 paintScores={key,totals,artist:g.turn,page:g.board.page,round:g.round}
 if(before?.key!==key){
   $('paintReward')?.remove()
   return
 }
 const gains=totals.map((total,i)=>total-before.totals[i])
 document.querySelectorAll('[data-art-seat]').forEach(row=>{
   if(gains[row.dataset.artSeat]>0)row.classList.add('scoreUp')
 })
 const points=gains[g.me]
 if(points<=0)return
 const artist=before.artist===g.me
 $('paintReward')?.remove()
 const badge=document.createElement('div')
 badge.id='paintReward'
 badge.setAttribute('role','status')
 const solved=(g.round===before.round&&g.board.page===before.page?g.board.solved:g.board.history[before.page]?.solved)?.find(s=>s.i===g.me)
 const label=artist?'✦ Tranh được đoán đúng!':(solved?.first?'⚡ Nhanh nhất!':'✓ Chính xác!')+(solved?.streak>1?' 🔥 ×'+solved.streak:'')
 badge.innerHTML=`<span>${label}</span><strong>+${points} điểm</strong>`
 for(let i=0;i<16;i++){
   const spark=document.createElement('i')
   spark.style.setProperty('--angle',i*22.5+'deg')
   badge.append(spark)
 }
 document.body.append(badge)
 globalThis.gameSound?.paintPoints?.()
 setTimeout(()=>badge.remove(),1700)
}
function animateStandings(restart){
 const previous=new Map()
 function rows(){
   return document.querySelectorAll('.artRanks [data-art-seat]')
 }
 function offset(row){
   return row.getBoundingClientRect().top-row.parentElement.getBoundingClientRect().top
 }
 // Measure relative to the list so a new canvas or results panel doesn't shift the animation.
 if(paintScores?.key===[g.code,g.round].join('/')){
   for(const row of rows())previous.set(row.dataset.artSeat,{row,top:offset(row),rank:Number(row.dataset.rank)})
 }
 studio(restart)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 for(const row of rows()){
   const old=previous.get(row.dataset.artSeat)
   if(!old||old.row===row)continue
   const change=old.rank-Number(row.dataset.rank)
   const distance=old.top-offset(row)
   if(distance&&!reduced){
     row.animate([{transform:'translateY('+distance+'px)'},{transform:'translateY(0)'}],
       {duration:520,easing:'cubic-bezier(.22,.8,.28,1)'})
   }
   if(!change)continue
   if(change>0&&Number(row.dataset.artSeat)===g.me&&$('myStanding')){
     const up=document.createElement('span')
     up.className='artOvertake'
     up.textContent=row.dataset.rank==='1'?'🏆 Lên hạng 1!':'↑ Vượt '+change+' bậc!'
     $('myStanding').append(up)
     setTimeout(()=>up.remove(),2000)
   }
   const tag=document.createElement('em')
   tag.className=change>0?'rankRise':'rankDrop'
   tag.textContent=(change>0?'▲':'▼')+Math.abs(change)
   tag.setAttribute('aria-label',(change>0?'Tăng ':'Giảm ')+Math.abs(change)+' bậc')
   row.querySelector('b').before(tag)
   setTimeout(()=>tag.remove(),2200)
 }
}
function studio(restart){
 const a=g.board,artist=g.turn===g.me,solved=a.solved.find(r=>r.i===g.me)
 const name=i=>escapeName(g.players[i].name)
 const previous=a.history.at(-1)
 const bonus=previous?.artist===g.me?25*previous.solved.length:previous?.solved.find(r=>r.i===g.me)?.points
 const key=[g.round,a.page,a.choosing,!!solved].join('-')
 const ranking=g.players.map((p,i)=>({i,score:p.score})).sort((x,y)=>y.score-x.score)
 // Equal scores share a rank, with seat order keeping tied rows stable.
 for(const entry of ranking)entry.rank=1+ranking.findIndex(r=>r.score===entry.score)
 const mine=ranking.find(r=>r.i===g.me)
 const tied=ranking.some(r=>r.i!==g.me&&r.rank===mine.rank)
 const personal=`<span>Bạn</span><strong>${tied?'Đồng hạng':'Hạng'} ${mine.rank}/${ranking.length}</strong><span>${mine.score} điểm</span>`
 const ranks=ranking.map(({i,score,rank})=>`<div data-art-seat="${i}" data-self="${i===g.me}" data-rank="${rank}" ${!g.winner&&i===g.turn?'class="activeArtist" aria-current="true"':''}><strong class="artPlace">#${rank}</strong>${face(i)}<span>${name(i)}${i===g.me?' (Bạn)':''}${!g.winner&&i===g.turn?'<span class="artistLabel">✎ '+(a.choosing?'Chọn từ':'Đang vẽ')+'</span>':''}</span><b>${!g.winner&&a.solved.some(r=>r.i===i)?'✓ ':''}${score}</b></div>`).join('')
 if(g.winner){
   $('table').innerHTML=`<article class="studio studioEnd"><button onclick="returnToLobby()">‹ Về sảnh</button>
   <h2>🏆 ${escapeName(g.winner)} thắng!</h2>
   <div class="myStanding">${personal}</div>
   ${artFinal(ranking)}
   <div class="artRanks">${ranks}</div>
   ${g.me===0?restart:'Chờ chủ phòng chơi lại'}</article>`
   galleryPage(0)
   $('table').scrollIntoView({block:'start'})
   return
 }
 const fresh=$('artStudio')?.dataset.key!==key
 if(fresh){
   const subject=artist?(a.choosing?'Đến lượt bạn chọn từ':'Bạn đang vẽ'):name(g.turn)+(a.choosing?' đang chọn từ':' đang vẽ')
   const select=artist?`<h2>Chọn từ để vẽ</h2>${g.options?.map((word,i)=>`<button onclick="playMove('chooseWord',${i})"><span>${paintLibrary.info[word]?.level||'Từ riêng'} · ${paintLibrary.info[word]?.topic||'Phòng'}</span>${escapeName(word)}</button>`).join('')}<p>Hết giờ tự chọn từ đầu tiên</p>`:'<h2>Chuẩn bị đoán…</h2>'
   $('table').innerHTML=`<article id="artStudio" class="studio" data-key="${key}">
   <div class="artHead"><button onclick="returnToLobby()">‹ Về sảnh</button><b>Vòng ${1+Math.floor(a.page/g.players.length)}/${a.rounds} · Tranh ${a.page+1} / ${a.total}</b><div id="myStanding" class="myStanding" role="status" aria-atomic="true"></div><time id="timer"></time></div>
   <div class="artLayout"><section>
   <div class="artTask ${artist?'myCanvas':''}"><b role="status">${face(g.turn)}${subject}</b><strong id="puzzle"></strong></div>
   ${a.choosing?`<div class="artPick">${select}</div>`:`<canvas id="paper" width="1800" height="1080" aria-label="Bảng vẽ"></canvas>
   ${artist?`<div id="brushes">${inks.map((c,i)=>`<button style="background:${c}" aria-label="${['Đen','Đỏ','Lam','Lục','Vàng','Tím','Tẩy','Cam','Hồng','Nâu','Xám','Xanh ngọc','Xanh lá','Xanh đậm'][i]}" aria-pressed="${!i}">${i===6?'⌫':''}</button>`).join('')}</div>
   <div class="artTools"><select id="artTool" aria-label="Kiểu nét"><option>Bút</option><option>Đường thẳng</option><option>Hình chữ nhật</option><option>Hình elip</option></select>
   <label>Cỡ nét <input id="artSize" type="range" min="2" max="30" value="5"></label>
   <button id="artUndo">↶ Hoàn tác</button><button id="artRedo">↷ Làm lại</button><button id="artClear">Xóa hết</button></div>`:solved?`<div class="artCorrect">✓ Bạn đoán đúng! +${solved.points} điểm</div>`:replyBox('Đoán từ ở đây…')}`}
   <div id="artEmotes">${!a.choosing?party.reactions.map(emoji=>`<button type="button" onclick="reactArt('${emoji}')">${emoji}</button>`).join(''):''}</div>
   ${g.note?`<div class="artNote"  role="status">${escapeName(g.note)}${bonus?' · Bạn +'+bonus:''}</div>`:''}</section>
   <aside><div id="artistPay"></div><b>Bảng điểm</b><div class="artRanks" id="artRanks"></div><b>Phòng đoán</b><div id="partyLog" role="log"></div></aside></div></article>`
   if(!a.choosing)bindPaper()
   $('partyInput')?.focus()
 }
 paintReactions()
 const standing=$('myStanding')
 if(standing.lastValue!==personal){
   standing.innerHTML=personal
   standing.lastValue=personal
 }
 if($('artRanks').lastRanks!==ranks){
   $('artRanks').innerHTML=ranks
   $('artRanks').lastRanks=ranks
 }
 $('artistPay').textContent=a.choosing?'':a.solved.length+'/'+(g.players.length-1)+' đoán đúng · Họa sĩ +'+25*a.solved.length
 $('puzzle').textContent=a.choosing?'':artist?g.keyword:a.hint
 if(!fresh&&!artist&&!a.choosing&&!a.autoDraw)redraw(a.strokes)
 partyLog()
 updateClock()
}
function redraw(strokes,canvas=$('paper')){
 const c=canvas.getContext('2d')
 c.setTransform(c.canvas.width/600,0,0,c.canvas.height/360,0,0)
 c.clearRect(0,0,600,360)
 c.lineCap=c.lineJoin='round'
 for(const [color,width,...points] of strokes){
   c.strokeStyle=inks[color];c.lineWidth=width
   c.beginPath();c.moveTo(points[0],points[1])
   for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
   c.stroke()
 }
}
function practiceSketch(el,strokes){
 const count=strokes.reduce((n,s)=>n+s.length/2-1,0)
 const started=performance.now()-Math.max(0,g.board.seconds*1000-(g.deadline-Date.now()-clockOffset))
 function frame(){
   if(!el.isConnected)return
   const progress=Math.min(1,(performance.now()-started)/9500)
   if(progress===1)return redraw(strokes)
   let left=Math.ceil(count*progress)
   redraw(strokes.flatMap(s=>{
     const n=Math.min(left,s.length/2-1)
     left-=n
     if(!n)return []
     const part=s.slice(0,2+n*2)
     if(part.length<s.length){
       const f=count*progress-Math.floor(count*progress)
       for(let k=0;k<2;k++)part.push(Math.round(s[2*n+k]*(1-f)+s[2*n+2+k]*f))
     }
     return [part]
   }))
   if(progress<1)requestAnimationFrame(frame)
 }
 frame()
}
function bindPaper(){
 const el=$('paper'),strokes=g.board.strokes.slice()
 if(g.board.autoDraw)return practiceSketch(el,strokes)
 redraw(strokes)
 if(g.turn!==g.me)return
 const {round,board:{page}}=g
 let color=0,line,pointer,last=0,tool
 const undo=[],redo=[]
 function sync(){
   $('artUndo').disabled=!undo.length
   $('artRedo').disabled=!redo.length
   $('artClear').disabled=!strokes.length
   redraw(strokes)
   send('ink',{round,page,strokes:structuredClone(strokes)})
 }
 function remember(){undo.push(strokes.slice());redo.length=0}
 function restore(from,to){
   if(line||!from.length)return
   to.push(strokes.slice());strokes.splice(0,strokes.length,...from.pop());sync()
 }
 $('artUndo').disabled=$('artRedo').disabled=$('artClear').disabled=true
 $('artUndo').onclick=()=>restore(undo,redo)
 $('artRedo').onclick=()=>restore(redo,undo)
 $('artClear').onclick=()=>{if(!line){remember();strokes.length=0;sync()}}
 const buttons=[...$('brushes').children]
 buttons.forEach((btn,i)=>btn.onclick=()=>{
   buttons[color].setAttribute('aria-pressed',false)
   color=i;btn.setAttribute('aria-pressed',true)
 })
 el.style.touchAction='none'
 el.onpointerdown=e=>{
   if(line)return
   if(strokes.length>=120){$('error').textContent='Đã đủ 120 nét. Hãy hoàn tác hoặc xóa bảng.';return}
   pointer=e.pointerId;el.setPointerCapture(pointer)
   remember()
   tool=$('artTool').selectedIndex
   line=[color,color===6?26:Number($('artSize').value)]
   strokes.push(line);last=performance.now();el.onpointermove(e)
 }
 el.onpointermove=e=>{
   if(!line||e.pointerId!==pointer)return
   const r=el.getBoundingClientRect()
   const point=(v,size)=>Math.round(Math.min(1,Math.max(0,v))*size)
   const x=point((e.clientX-r.left)/r.width,600),y=point((e.clientY-r.top)/r.height,360)
   const [,,u,v]=line
   if(!tool||u==null){
     if(line.length>=602){
       const reduced=line.filter((_,i)=>i<2||i%4>=2)
       line.splice(0,line.length,...reduced)
     }
     line.push(x,y)
   }else if(tool===1)line.splice(4,2,x,y)
   else if(tool===2)line.splice(4,8,x,v,x,y,u,y,u,v)
   else{
     const pts=[]
     for(let i=0;i<=48;i++){
       const angle=i*Math.PI/24
       pts.push(Math.round((x+u+(x-u)*Math.cos(angle))/2),Math.round((y+v+(y-v)*Math.sin(angle))/2))
     }
     strokes[strokes.length-1]=[line[0],line[1],...pts]
   }
   redraw(strokes)
   if(performance.now()-last>500){last=performance.now();sync()}
 }
 el.onpointercancel=el.onpointerup=e=>{
   if(line&&e.pointerId===pointer){line=null;sync()}
 }
}
const racingColors=['#e63928','#1474d9','#ffad08','#24a733']
// Start at the red gate on the left, then follow the lower arm towards blue.
const quarter=[[0,9],[1,9],[2,9],[3,9],[4,9],[5,9],[6,9],
 [6,10],[6,11],[6,12],[6,13],[6,14],[6,15],[7.5,15]]
function rotateCell([x,y],turns){
 for(let k=0;k<turns;k++)[x,y]=[y,15-x]
 return [x,y]
}
function homeCell(corner,number){
 return rotateCell([number,7.5],corner)
}
function stallPoint(c,j){
 return rotateCell([1.26+j%2*2.48,11.26+Math.floor(j/2)*2.48],c)
}
function racePoint(i,j,x,park=true){
 const corner=party.corner(i,g.players.length)
 if(x<0||(park&&x===party.finish))return stallPoint(corner,j)
 if(x>=party.trackLength)return homeCell(corner,x-party.trackLength+1)
 const k=party.square(i,x,g.players.length)
 return rotateCell(quarter[k%quarter.length],Math.floor(k/quarter.length))
}
// Keep the pedestal and number upright. Only the horse changes view.
function horseFacing(i,j,x){
 if(x<0||x===party.finish)return 'left'
 const [u,v]=racePoint(i,j,x)
 const [nextU,nextV]=racePoint(i,j,x+1,false)
 const dx=nextU-u,dy=nextV-v
 if(Math.abs(dx)>Math.abs(dy))return dx>0?'right':'left'
 return dy>0?'front':'back'
}
function horsePose(direction){
 return {
   transform:direction==='right'?'scaleX(-1)':'none',
   '--view':direction==='front'?'50%':direction==='back'?'100%':'0%',
   '--profile':direction==='left'||direction==='right'?'1':'0',
   '--front':direction==='front'?'1':'0',
   '--back':direction==='back'?'1':'0'
 }
}
const diePips=value=>Array.from({length:9},(_,i)=>`<i class="${['','4','08','048','0268','02468','023568'][value].includes(String(i))?'pip':''}"></i>`).join('')
function rollCube(layer,value,duration=820){
 if(!layer)return
 layer.classList.add('rolling')
 const faces=[[0,0],[0,90],[-90,0],[90,0],[0,-90],[0,180]]
 const [pitch,yaw]=faces[value-1]
 layer.innerHTML=`<span class="dieCube">
 ${faces.map(([x,y],i)=>`<span class="cubeSide" data-value="${i+1}" style="transform:rotateY(${y}deg) rotateX(${x}deg) translateZ(calc(var(--size)/2))">${diePips(i+1)}</span>`).join('')}
 </span>`
 const cube=layer.querySelector('.dieCube')
 const rotation=(x,y,z)=>`rotateZ(${z}deg) rotateX(${x}deg) rotateY(${y}deg)`
 cube.style.transform=rotation(-pitch,-yaw,0)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   cube.animate([{transform:rotation(680,540,190)},{transform:rotation(198-pitch,115-yaw,32),offset:.55},{transform:rotation(-pitch,-yaw,0)}],{duration,easing:'ease-out'})
 }
}
function carvedHorse(i,j){
 const id=`coat-${i}-${j}`
 return `<svg viewBox="0 0 64 72" aria-hidden="true">
 <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2=".5">
 <stop stop-color="#fff"/><stop offset=".23" stop-color="currentColor"/><stop offset=".56" stop-color="currentColor"/><stop offset="1" stop-color="var(--shade)"/></linearGradient></defs>
 <g opacity="var(--profile)">
 <g stroke="#152033" stroke-width="2.8" stroke-linejoin="round">
 <path id="profile-${id}" fill="url(#${id})" d="M13 57Q11 49 23 40Q29 35 27 30L18 37Q10 44 5 35Q2 31 8 25L17 15L16 4Q23 5 28 10Q49 6 58 38L53 35 57 48 51 46 53 57Z"/>
 <path fill="var(--shade)" d="M29 11Q49 6 58 38L53 35 57 48 51 46 53 57H44Q47 19 29 11Z"/>
 <path fill="url(#${id})" d="M13 54H50L56 61V67H7V61Z"/></g>
 <path d="M9 62H54M12 25L21 33M19 31L36 22" stroke="#ffe789" stroke-width="3"/>
 <path d="M20 15L11 26M30 14Q44 22 42 42M18 51L27 44" stroke="white" stroke-width="3" opacity=".62" fill="none" stroke-linecap="round"/>
 <circle cx="24" cy="19" r="3" fill="#111c32"/><circle cx="23" cy="18" r="1" fill="white"/><circle cx="35" cy="23" r="3" fill="#ffdd80"/>
 <ellipse cx="10" cy="32" rx="2" ry="1.5" fill="#152033"/></g>
 <g opacity="var(--front)">
 <g stroke="#152033" stroke-width="2.6" stroke-linejoin="round" fill="url(#${id})">
 <path d="M11 59Q12 44 21 34H43Q52 44 53 59Z"/>
 <path id="front-${id}" d="M14 20Q7 8 12 3Q19 4 23 13Q32 9 41 13Q45 4 52 3Q57 9 50 20Q55 26 47 37L44 48Q32 58 20 48L17 37Q9 26 14 20Z"/>
 <rect x="18" y="38" width="28" height="16" rx="8" fill="var(--shade)"/>
 </g>
 <path d="M26 18L38 18L34 35H30Z" fill="#fff8df"/>
 <path d="M20 15Q31 4 44 14L36 15L30 23L30 17Z" fill="#162239"/>
 <path d="M16 21L21 37H43L48 21" stroke="#ffda67" stroke-width="3.5" fill="none"/>
 <g fill="#142037"><circle cx="23" cy="27" r="4"/><circle cx="41" cy="27" r="4"/>
 <circle cx="25" cy="46" r="2.5"/><circle cx="39" cy="46" r="2.5"/></g>
 <g fill="white"><circle cx="22" cy="26" r="1.5"/><circle cx="40" cy="26" r="1.5"/></g></g>
 <g opacity="var(--back)">
 <path id="back-${id}" fill="url(#${id})" stroke="#152033" stroke-width="3" stroke-linejoin="round" d="M10 59Q11 43 18 34L16 20Q9 11 13 3Q21 5 24 13H40Q43 5 51 3Q55 11 48 20L46 34Q53 43 54 59Z"/>
 <path d="M16 24Q32 29 48 24M12 49Q32 56 52 49" stroke="#ffdb76" stroke-width="4" fill="none"/>
 <path d="M32 6Q21 9 23 29L26 26L22 44L27 41L29 53L38 40L35 41L41 25L38 26Q43 11 32 6" fill="#18223c"/>
 <path d="M32 12L29 25M34 28L30 41" stroke="#667697" stroke-width="3" stroke-linecap="round"/></g>
 <g opacity="calc(1 - var(--profile))">
 <path d="M13 56H51L56 62V67H8V62Z" fill="url(#${id})" stroke="#152033" stroke-width="3"/>
 <path d="M10 62H54" stroke="#ffe789" stroke-width="3"/></g></svg>`
}
function horsePage(restart){
 const angled=localStorage.raceView!=='2d'
 const a=g.board,n=g.players.length,mine=g.me===g.turn,over=!!g.winner
 const color=i=>racingColors[party.corner(i,n)]
 const name=i=>escapeName(g.players[i].name)
 const options=mine&&!over?(a.moves||[]).map(j=>party.raceOption(g,g.me,j)).filter(Boolean):[]
 const attacks=options.filter(m=>m.hit)
 const place=([x,y])=>`left:${(x+.5)*100/16}%;top:${(y+.5)*100/16}%`
 let map=''
 for(let c=0;c<4;c++){
   const tint=racingColors[c]
   const active=g.players.some((_,i)=>party.corner(i,n)===c)
   map+=`<div class="corral ${active?'':'empty'}" style="${place(rotateCell([2.5,12.5],c))};--silk:${tint}"><span>♞</span></div>`
   if(active)for(let j=0;j<4;j++)
     map+=`<div class="stall" style="${place(stallPoint(c,j))}"></div>`
   quarter.forEach((point,k)=>{
     map+=`<div class="raceTile ${k===0?'gate':''}" style="${place(rotateCell(point,c))};--silk:${k===13?racingColors[(c+1)%4]:tint};rotate:${-90*c}deg">${k===0?'♞':k===3?'➜':k===9?'⬇':''}</div>`
   })
   for(let k=1;k<=party.homeLength;k++)map+=`<div class="raceTile lane" style="${place(homeCell(c,k))};--silk:${tint};rotate:${90-90*c}deg">${k}</div>`
 }
 map+='<div class="raceTile raceGoal" style="left:50%;top:50%">↺</div>'
 const tokens=g.players.map((p,i)=>p.pawns.map((x,j)=>{
   const can=i===g.me&&options.some(m=>m.j===j),done=x===party.finish
   return `<button id="pony-${i}-${j}" aria-label="Ngựa ${j+1}, ghế ${i+1}" class="pony ${can&&attacks.some(m=>m.j===j)?'striker':''} ${x<0||done?'inStall':''} ${done?'parked':''}" style="${place(racePoint(i,j,x))};--silk:${color(i)}" ${can?`data-pony="${j}" onclick="playMove('move',${j})"`:'disabled'}>
    <span class="horseHeading" style="${Object.entries(horsePose(horseFacing(i,j,x))).map(([k,v])=>k+':'+v).join(';')}"><span class="horseSculpt" style="--row:${party.corner(i,n)*100/3}%">${carvedHorse(i,j)}</span></span>
    <b>${done?'✓':j+1}</b></button>`
 }).join('')).join('')
 // All horses in the stable share a gate. Clicking it releases the first eligible horse.
 const targets=options.filter((m,k)=>options.findIndex(o=>o.to===m.to)===k).map(m=>{
   const label=m.hit?'Đá ngựa '+(m.hit.j+1)+' của '+name(m.hit.i).replaceAll('"','&quot;'):m.from<0?'Xuất chuồng':m.to===party.finish?'Về đích':'Đi đến ô sáng'
   return `<button type="button" data-dest="${m.to}" class="raceTarget${m.hit?' capture':''}" aria-label="${label} bằng ngựa ${m.j+1}" style="${place(racePoint(m.i,m.j,m.to,false))}" onclick="playMove('move',${m.j})"></button>`
 }).join('')
 const routes=attacks.map(m=>{
   const points=Array.from({length:m.to-m.from+1},(_,k)=>{
     const [x,y]=racePoint(m.i,m.j,m.from+k)
     return [x+.5,y+.5].join(',')
   })
   return `<polyline data-route="${m.j}" points="${points.join(' ')}"/>`
 }).join('')
 if(routes)map+=`<svg class="attackRoutes" viewBox="0 0 16 16" aria-hidden="true">${routes}</svg>`
 const roster=g.players.map((p,i)=>{
   const count=p.pawns.filter(x=>x===party.finish).length
   return `<div class="raceSeat ${!over&&g.turn===i?'running':''}" style="--silk:${color(i)}">${face(i)}<div><b>${name(i)}${i===g.me?' (Bạn)':''}</b><small>★ ${p.wins} · Đá ${p.kicks} · ${p.rolls} lần tung</small></div><strong>${count}/4</strong></div>`
 }).join('')
 const podium=over?`<div class="raceFinish"><strong>${mine?'Bạn vô địch!':'Cuộc đua kết thúc'}</strong>
 <span>${name(g.turn)} đưa cả 4 ngựa về đích sau ${g.players[g.turn].rolls} lần tung.</span></div>`:''
 const die=a.die||a.event?.die
 const dots=diePips(die||1)
 const status=over?'🏆 '+escapeName(g.winner)+' thắng!':mine?(attacks.length?'Có thể đá ngựa!':a.die?'Chọn ngựa hoặc ô đích':'Đến lượt bạn!'):'Lượt '+name(g.turn)
 const controls=over?(g.me===0?restart:'Chờ chủ phòng chơi lại'):options.map(m=>m.hit?
   `<button class="attackChoice" data-choice="${m.j}" onclick="playMove('move',${m.j})"><span>⚡ Ngựa ${m.j+1}</span>Đá ngựa ${m.hit.j+1} của ${name(m.hit.i)}</button>`:
   `<button data-choice="${m.j}" onclick="playMove('move',${m.j})">${m.j+1} · ${m.from<0?'Ra sân':m.to===party.finish?'Ô 6 · Về đích':m.to>=party.trackLength?'Vào ô '+(m.to-party.trackLength+1):m.from+' → '+m.to}</button>`).join('')
 $('table').innerHTML=`<article class="raceRoom${angled?' angled':''}" style="--turn:${color(g.turn)}">
 <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
 <filter id="knightEdge" color-interpolation-filters="sRGB">
 <feComponentTransfer><feFuncA type="linear" slope="3" intercept="-1.45"/></feComponentTransfer>
 </filter></defs></svg>
 <div class="raceTop"><button onclick="returnToLobby()">‹ Về sảnh</button><strong>Cờ cá ngựa</strong><div class="raceView"><b>${soloGame?'Đấu máy':g.code}</b><button id="raceAngle" aria-label="Bàn cờ 3D" aria-pressed="${angled}" title="Bật hoặc tắt góc nhìn 3D">◇ 3D</button></div></div>
 ${podium}<div class="raceLayout"><div class="raceMap">${map+targets+tokens}</div>
 <section class="raceSide"><div class="raceControl">
 <div class="raceStatus"><h2 aria-live="polite">${status}</h2>${over?'':'<time id="timer"></time>'}</div>
 ${over?'':`<button class="throwDice" ${mine&&!a.die?'onclick="playMove(\'roll\')"':'disabled'}><span class="raceDie">${dots}</span>${a.die?'Đã tung '+die:mine?'Tung xúc xắc':'Chờ tung'}</button>`}
 <div class="raceChoices">${controls}</div>
 <div class="raceNote">${escapeName(g.note||'↺ Ngược chiều kim đồng hồ · Tung 1 hoặc 6 để ra sân.')}</div></div>
 <div class="raceSeats">${roster}</div>
 <details><summary>Nhật ký đường đua</summary>${(a.log||[]).map(escapeName).join('<br>')}</details></section></div></article>`
 const room=$('table').querySelector('.raceRoom')
 $('raceAngle').onclick=event=>{
   const on=room.classList.toggle('angled')
   event.currentTarget.setAttribute('aria-pressed',String(on))
   localStorage.raceView=on?'3d':'2d'
 }
 if(options.length){
   let hovered,focused
   function preview(){
     const move=hovered||focused
     room.classList.toggle('previewing',!!move)
     room.querySelectorAll('[data-route]').forEach(line=>line.classList.toggle('aimed',move?.j===Number(line.dataset.route)))
     room.querySelectorAll('.movePreview').forEach(el=>el.classList.remove('movePreview'))
     if(move)room.querySelectorAll(`[data-pony="${move.j}"],[data-choice="${move.j}"],[data-dest="${move.to}"]`).forEach(el=>el.classList.add('movePreview'))
   }
   for(const move of options){
     const buttons=room.querySelectorAll(`[data-pony="${move.j}"],[data-choice="${move.j}"],[data-dest="${move.to}"]`)
     for(const button of buttons){
       // A shared starting square releases the first eligible horse.
       if(button.onpointerenter)continue
       button.onpointerenter=()=>{hovered=move;preview()}
       button.onpointerleave=button.onpointercancel=()=>{hovered=null;preview()}
       button.onfocus=()=>{if(button.matches(':focus-visible')){focused=move;preview()}}
       button.onblur=()=>{focused=null;preview()}
     }
   }
 }
 if(!over)updateClock()
 if(!a.event)return
 const e=a.event
 globalThis.gameSound?.race?.(e)
 if(e.j==null)return rollCube(document.querySelector('.throwDice .raceDie'),e.die)
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 function jump(m,steps){
   const frames=steps.map(x=>{
     const [u,v]=racePoint(m.i,m.j,x,false)
     return {left:(u+.5)*100/16+'%',top:(v+.5)*100/16+'%'}
   })
   if(steps.at(-1)===party.finish){
     const [u,v]=racePoint(m.i,m.j,party.finish)
     frames.push({left:(u+.5)*100/16+'%',top:(v+.5)*100/16+'%'})
   }
   const el=$('pony-'+m.i+'-'+m.j)
   const {duration,step,strides,strike}=party.raceTiming(m)
   // Each arc starts and lands exactly on a square, even around corners.
   if(strike){
     // Reach the target above the victim, then drop vertically onto it.
     const delay=strides*step
     frames.forEach((frame,k)=>frame.offset=k*step/duration)
     frames.at(-1).offset=(delay+strike*.58)/duration
     frames.push({...frames.at(-1),offset:1})
     const high=angled?'translate3d(0,-3cqw,13cqw)':'translateY(-10cqw)'
     el.animate([
       {transform:'none'},
       {offset:.12,transform:'scale(1.13,.8)',easing:'ease-out'},
       {offset:.56,transform:high+' scale(1.35) rotate(-12deg)'},
       {offset:.68,transform:high+' scale(1.32)',easing:'ease-in'},
       {transform:'none'}
     ],{delay,duration:strike})
     el.animate([
       {transform:'scale(1.24,.74)'},{transform:'scale(.94,1.1)'},{transform:'none'}
     ],{delay:duration,duration:210})
     el.animate([{zIndex:8},{zIndex:8}],{delay,duration:strike+80})
   }
   el.animate(frames,{duration})
   const headings=steps.map((x,k)=>({
     ...horsePose(horseFacing(m.i,m.j,Math.max(0,x))),
     offset:k===steps.length-1?1:k*step/duration,
     easing:'steps(1,end)'
   }))
   el.querySelector('.horseHeading').animate(headings,{duration})
   const lift=angled?'translateZ(4cqw)':'translateY(-2.6cqw)'
   if(strides)el.animate([
     {transform:'none',easing:'ease-out'},
     {offset:.45,transform:lift+' scale(1.1)',easing:'ease-in'},
     {offset:.87,transform:'scale(1.1,.87)'},
     {transform:'none'}
   ],{duration:step,iterations:strides})
   return duration
 }
 const steps=Array.from({length:e.to-e.from+1},(_,k)=>e.from+k)
 const arrival=jump(e,steps)
 if(e.hit)kickHorse(e.hit,arrival,place)
}
function kickHorse({i,j,from},delay,place){
 const horse=$('pony-'+i+'-'+j)
 const map=horse.parentElement
 const start=racePoint(i,j,from),end=racePoint(i,j,-1)
 const spin=start[0]<end[0]?1:-1
 // Curve inward near the top edge so the horse stays on the board.
 const lift=Math.min(start[1],end[1])<3? -3:3
 const flight=720
 horse.style.zIndex=6
 horse.querySelector('.horseHeading').animate([
   horsePose(horseFacing(i,j,from)),horsePose(horseFacing(i,j,-1))
 ],{delay,duration:flight,fill:'backwards',easing:'steps(1,end)'})
 const frames=Array.from({length:25},(_,k)=>{
   const t=k/24,arc=4*t*(1-t)
   const x=start[0]+(end[0]-start[0])*t
   const y=start[1]+(end[1]-start[1])*t-lift*arc
   return {left:(x+.5)*100/16+'%',top:(y+.5)*100/16+'%',
     transform:'rotate('+spin*360*t+'deg) scale('+(.68+.32*t+.75*arc)+')'}
 })
 horse.animate(frames,{delay,duration:flight,fill:'backwards'}).onfinish=()=>{
   horse.style.zIndex=''
   horse.animate([{scale:'1.15 .8'},{scale:'.9 1.15'},{scale:'1'}],{duration:220})
 }
 function effect(point,content,frames,wait,duration){
   const fx=document.createElement('span')
   fx.className='kickFx'
   fx.setAttribute('aria-hidden','true')
   fx.textContent=content
   fx.style.cssText=place(point)
   map.append(fx)
   fx.animate(frames,{delay:wait,duration,fill:'both',easing:'ease-out'}).onfinish=()=>fx.remove()
 }
 const ring=[{opacity:0,scale:'.3'},{opacity:1,scale:'1',offset:.22},{opacity:0,scale:'2.5'}]
 effect(start,'',ring,delay,390)
 effect(end,'',ring,delay+flight-40,330)
 for(let k=0;k<10;k++){
   const angle=k*Math.PI/5,r=k%2?7:11
   const dx=Math.cos(angle)*r,dy=Math.sin(angle)*r
   effect(start,k%2?'✦':'★',[
     {opacity:0,transform:'scale(.2)'},{opacity:1,offset:.15},
     {opacity:0,transform:'translate('+dx+'cqw,'+dy+'cqw) rotate(130deg)'}
   ],delay,480)
 }
}
function cityPawn(i){
 return `<span id="cityPin${i}" class="cityPawn${i===g.me?" myPin":""}${i===g.turn?' currentPawn':''}" style="--pin:${seatColors[i]}" role="img" aria-label="Người chơi ${i+1}">
 <svg class="citySuit" viewBox="0 0 80 48" aria-hidden="true">
 <g stroke="#211832" stroke-width="4" stroke-linejoin="round">
 <ellipse cx="26" cy="39" rx="12" ry="6" fill="#fff5cb"/><ellipse cx="54" cy="39" rx="12" ry="6" fill="#fff5cb"/>
 <path d="M20 9Q6 11 5 23Q7 32 19 26L18 36Q40 44 62 36L61 26Q73 32 75 23Q74 11 60 9Z" fill="var(--pin)"/>
 <path d="M32 15L40 30L48 15" fill="white"/></g></svg>${face(i)}</span>`
}
function cityRun(a,to){
 const delay=party.cityRollTime
 rollCube(document.querySelector('.cityDie'),a.die||1,a.rolled?delay:0)
 if(!a.rolled||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const token=$('cityPin'+a.last)
 if(!token)return
 const board=document.querySelector('.cityBoard')
 const cells=board.querySelectorAll('.cityLot')
 // Animate in board coordinates so perspective is applied only once.
 const box=el=>{
   let left=0,top=0
   for(let node=el;node&&node!==board;node=node.offsetParent){
     left+=node.offsetLeft
     top+=node.offsetTop
   }
   return {left,top,width:el.offsetWidth,height:el.offsetHeight}
 }
 const end=box(token)
 const ghost=token.cloneNode(true)
 ghost.removeAttribute('id')
 ghost.classList.add('cityRunner')
 Object.assign(ghost.style,{left:end.left+'px',top:end.top+'px',width:end.width+'px'})
 board.append(ghost)
 token.style.visibility='hidden'
 const frames=Array.from({length:a.die+1},(_,i)=>{
   const index=(to-a.die+i+cells.length)%cells.length
   const r=box(cells[index])
   return {transform:i===a.die?'none':`translate(${r.left+r.width/2-end.left-end.width/2}px,${r.top+r.height/2-end.top-end.height/2}px) scale(1.18)`}
 })
 const step=party.cityStepTime
 ghost.animate([{translate:'0 0 3cqw',rotate:'-6deg'},{translate:'0 -35% 4cqw',rotate:'6deg',offset:.5},{translate:'0 0 3cqw',rotate:'0deg'}],{delay,duration:step,iterations:a.die})
 ghost.animate(frames,{duration:step*a.die,delay,fill:'backwards'}).onfinish=()=>{
   ghost.remove()
   token.style.visibility=''
 }
}
const cityLevels=['Nhà phố','Biệt thự','Cao ốc']
const cityMoney=n=>n.toLocaleString('vi-VN')
const citySpecial=k=>party.tax(k)?'−'+party.tax(k):k===0?'+350':k===10?'Nghỉ 1 lượt':[3,13].includes(k)?'Rút thẻ':''
function cityBuilding(level,j){
 const tree=(x,y,h)=>`<g transform="translate(${x} ${y}) scale(${h})">
 <ellipse rx="9" ry="4" fill="#10466955"/>
 <path d="M0 0v-11" stroke="#734831" stroke-width="3"/>
 <path fill="#158464" d="M0-32Q20-4 0-5Q-20-4 0-32"/>
 <path fill="#96e974" d="M0-32Q-20-4 0-5Z"/></g>`
 const height=level<0?0:[12,22,35][level]
 const y=40-height
 const windows=Array.from({length:level+1},(_,r)=>`<path d="M17 ${y+5+r*9}l4 2m5 2 4 2m8 -1 4 -2m5 -2 4 -2" stroke="#fff4a5" stroke-width="5"/>`).join('')
 return `<svg class="estate" viewBox="0 -10 68 72" aria-hidden="true">
 <path fill="#205d69" d="M1 38v6l33 17 33-17v-6Z"/>
 <path fill="#63cd9b" stroke="#d4ffe4" stroke-width="2" d="M2 38l32-16 32 16-32 16Z"/>
 ${level<0?`<path d="M13 38l21-10 21 10-21 10Z" fill="#399980" stroke="white" stroke-dasharray="4 2"/>
 <path d="M33 38V1" stroke="#674b39" stroke-width="3"/><path fill="#ff654a" d="M34 0l20 6-20 8Z"/>${tree(14,37,.86)}${tree(50,40,j%2?.58:.92)}`:`
 <path fill="#e8f4fa" d="M12 ${y}l22 11v${height}L12 40Z"/>
 <path fill="#34709d" d="M34 ${y+11}l22-11v${height}L34 51Z"/>
 <path fill="#224967" d="M15 ${y+1}l17 9v${height-2}l-17-9Z"/>
 ${windows}
 <path fill="currentColor" stroke="#fff9" d="M8 ${y}l26-13 26 13-26 13Z"/>
 ${level<2?`<path fill="#03245366" d="M34 ${y-13}l26 13-26 13Z"/><path fill="#fff7" d="M8 ${y}l26-13v8Z"/>`:`<path d="M22 5l12-6 12 6-12 6Z" fill="#fbf5e2"/>`}`}
 </svg>`
}
function cityDetails(k){
 const lot=g.board.lots[k],special=citySpecial(k)
 const title=party.tiles[k]
 if(special)return `<h3>${title} <em>${special}</em></h3><p>${party.tax(k)?'Nộp thuế khi dừng ở ô này.':k===0?'Nhận 350 mỗi lần đi qua hoặc dừng tại Bến.':k===10?'Dừng tại đây phải nghỉ lượt tiếp theo.':k===3?'Rút thẻ · 3 thẻ thưởng, 2 thẻ phạt.':'Rút thẻ · 2 thẻ thưởng, 3 thẻ phạt.'}</p>`
 const owner=lot?escapeName(g.players[lot.owner].name):'Chưa có chủ'
 return `<h3>${title} <em>${owner}</em></h3>
 <div class="cityRates"><b>Cấp nhà</b><b>Chi phí</b><b>Thuê / lượt</b>
 ${cityLevels.map((label,l)=>`<div class="${lot?.level===l?'built':''}"><span>${label}</span><span>${l?'+'+party.price(k)/2:'Mua '+party.price(k)}</span><strong>${party.rent(k,l)}</strong></div>`).join('')}</div>
 ${lot?`<small>Đã đầu tư ${party.price(k)*(1+lot.level/2)} · ${lot.level===2?'Tối đa':'Còn '+(2-lot.level)+' lần nâng cấp'}</small>`:''}`
}
function inspectCity(k){
 $('cityInfo').innerHTML=cityDetails(k)
 document.querySelectorAll('.cityLot').forEach((btn,index)=>btn.setAttribute('aria-pressed',String(index===k)))
}
function cityPortfolio(i){
 const properties=Object.entries(g.board.lots).filter(([,lot])=>lot.owner===i)
 const value=properties.reduce((sum,[j,l])=>sum+party.price(j)*(1+l.level/2),0)
 $('cityAssets').innerHTML=`<div class="assetTotal">${properties.length} nhà · Vốn đầu tư <strong>${cityMoney(value)}</strong></div>
 <div class="assetList">${properties.map(([j,l])=>{
   const price=party.price(j),level=l.level
   return `<article style="--roof:${seatColors[i]}">
   ${cityBuilding(level,j)}
   <div><b>${party.tiles[j]}</b> · ${cityLevels[level]}<small>Giá mua ${price} · Đã đầu tư ${price*(1+level/2)}</small>
   <small>${level===2?'Đã đạt cấp tối đa':'Nâng cấp '+price/2+' → Thuê '+party.rent(j,level+1)}</small></div>
   <strong><small>Thuê / lượt</small>${party.rent(j,level)}</strong></article>`
 }).join('')||'<p>Chưa sở hữu nhà nào.</p>'}</div>`
}
function cityScene(index,old=false){
 const position=index%2*100+'% '+(Math.floor(index/2)%2)*100+'%'
 return `<div class="cityScene ${old?'departing':'arriving'}" data-stop="${index}" style="background-image:url(/city-view-${Math.floor(index/4)}.jpg);background-position:${position}" aria-hidden="true"></div>`
}
function cityTower(level){
 return `<span class="towerLot" aria-hidden="true" style="--floors:${level+1}">
   <span class="towerBlock"><span class="towerRoof"></span>
   ${[0,90,180,270].map(angle=>`<span class="towerWall" style="--angle:${angle}deg"></span>`).join('')}
   </span></span>`
}
function cityPage(restart){
 const previous=document.querySelector('.cityScene.arriving')?.dataset.stop
 const owner=Number($('cityOwner')?.value??g.me)
 const assetScroll=$('cityAssets')?.querySelector('.assetList')?.scrollTop||0
 const expanded=!!document.querySelector('.cityRoom.expanded')
 const openPanels=Array.from(document.querySelectorAll('.citySide details'),d=>d.open)
 const a=g.board,p=g.players[g.turn],me=g.players[g.me],mine=g.turn===g.me
 const last=g.players[a.last??g.turn],k=last.pos,lot=a.lots[k]
 const lots=Object.entries(a.lots)
 const name=i=>escapeName(g.players[i].name)
 const transition=previous!=null&&a.rolled&&Number(previous)!==k
 const delay=matchMedia('(prefers-reduced-motion: reduce)').matches?0:party.cityArrival(a)
 const recipient=a.changes?.[g.me]?g.me:a.last
 const change=a.changes?.[recipient]||0
 const purchase=!!(lot&&!a.rolled&&a.changes?.[lot.owner]<0)
 const headline=g.winner?'Kết thúc ván':last.out?'Phá sản':a.released?'Đã ra tù':a.card?a.card.title:purchase?(lot.level?'Nâng cấp thành công':'Mua nhà thành công'):
   a.last==null?'Bắt đầu hành trình':!a.rolled?'Bỏ qua giao dịch':party.tax(k)?'Nộp thuế':
   a.offer?(lot?'Có thể nâng cấp':'Có thể mua nhà'):lot&&lot.owner!==a.last?'Thanh toán tiền thuê':party.tiles[k]
 const tone=purchase?'purchase':change>0?'income':change<0?'expense':'neutral'
 const cashFX=(a.changes||[]).map((amount,i)=>amount?`<span class="${amount>0?'income':'expense'}"><span class="cashName">${i===g.me?'Bạn':name(i)}</span> <b>${amount>0?'+':'−'}${cityMoney(Math.abs(amount))}</b></span>`:'').join('')
 const cells=party.tiles.map((label,j)=>{
   const x=j<5?j:j<10?5:j<15?15-j:0
   const y=j<5?0:j<10?j-5:j<15?5:20-j
   const land=a.lots[j],special=citySpecial(j)
   const built=land&&!a.rolled&&k===j&&a.changes?.[land.owner]<0
   const holder=land&&(land.owner===g.me?'Bạn':name(land.owner))
   const pins=g.players.map((q,i)=>q.out||q.pos!==j?'':cityPawn(i)).join('')
   return `<button class="cityLot ${special?'civic':''} ${land?'ownedLot':''} ${built?'builtNow':''}" style="--left:${41.9+(x-y)*8.1}%;--top:${1.4+(x+y)*8.1}%;grid-area:${y+1}/${x+1};--roof:${seatColors[land?.owner]||'#e2f8ff'}" onclick="inspectCity(${j})" aria-pressed="${j===k}">
    <span>${label}</span>
    ${special?`<b>${party.tax(j)?'🏛️':j===0?'⛵':j===10?'🔒':j===3?'🎁':'🔮'}</b>`:land?cityTower(land.level):cityBuilding(-1,j)}
    <small>${special||(land?'Thuê '+party.rent(j,land.level):'Mua '+party.price(j))}</small>
    ${land?`<u><b>${land.owner+1}</b><span>${holder}</span></u><em aria-label="Cấp ${land.level+1}">${'★'.repeat(land.level+1)}</em>`:''}<div class="cityPins">${pins}</div></button>`
 }).join('')
 const standings=g.players.map((q,i)=>({q,i})).sort((a,b)=>Number(a.q.out)-Number(b.q.out)||b.q.wealth-a.q.wealth)
 const roster=standings.map(({q,i},rank)=>{
   const owned=lots.filter(([,l])=>l.owner===i)
   const delta=a.changes?.[i]
   return `<div class="investor ${delta?delta>0?'income':'expense':''} ${i===g.turn&&!g.winner?'acting':''}" style="--pin:${seatColors[i]}">
    <span class="cityPlayer">${face(i)}<i>${i+1}</i></span><div><b>${name(i)}${i===g.me?' · Bạn':''}</b>
    <small>${q.out?'Phá sản':q.jailed?'🔒 Nghỉ 1 lượt':'Ví '+cityMoney(q.cash)+' · '+owned.length+' nhà'}</small></div>
    <strong>${delta?`<small class="${delta>0?'gain':'loss'}">${delta>0?'+':''}${delta}</small>`:''}${rank===0?'♛ ':''}${cityMoney(q.wealth)}</strong></div>`
 }).join('')
 const buying=a.offer&&!g.winner
 const controls=p.jailed?`<button class="gold" onclick="playMove('release')">Nghỉ lượt để ra tù</button>`:buying?`<button class="gold" onclick="playMove('buy')">${lot?'Nâng cấp':'Mua nhà'} · ${a.offer}</button><button onclick="playMove('pass')">Bỏ qua</button>`:`<button class="gold" onclick="playMove('roll')">Tung xúc xắc</button>`
 const next=lot?lot.level+1:0
 const action=g.winner?(g.me===0?restart:'Chờ chủ phòng mở ván mới'):mine?controls:'Chờ '+name(g.turn)
 const owned=lots.filter(([,l])=>l.owner===g.me)
 $('table').innerHTML=`<article class="cityRoom" style="--arrival:${delay}ms">
 <div class="cityTop"><button onclick="returnToLobby()">‹ Về sảnh</button><strong>Cờ tỉ phú</strong><div class="cityTools"><b style="--progress:${a.cycle*5}%">Vòng ${a.cycle}/20</b><button id="cityExpand" aria-label="Phóng to bàn cờ" aria-pressed="false"><svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2.5" fill="none"><path d="M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15"/></svg></button></div></div>
 <div class="cityStatus"><b>${me.out?'Đã phá sản':'📍 Bạn · '+party.tiles[me.pos]}</b>
 <div class="cityTurn ${mine?"myTurn":""}" role="status" style="--pin:${seatColors[g.turn]}">${g.winner?'🏆 '+escapeName(g.winner)+' thắng!':`${face(g.turn)}${mine?'Đến lượt bạn':'Lượt của '+name(g.turn)}${p.jailed?" · Trong tù":""} <time id="timer"></time>`}</div>
 <b>${me.jailed?'🔒 Đang bị giữ':'Ví · '+cityMoney(me.cash)}</b></div>
 <div class="cityLayout">
 <div class="cityMain"><div class="cityBoard">${cells}
 <section class="harbor">
 ${transition?cityScene(Number(previous),true):''}${cityScene(k)}
 <div class="cityStop">${party.tiles[k]}</div>
 ${a.card?`<div class="fortune ${a.card.delta<0?'bad':''}"><small>${party.tiles[k]} · ${last===me?'Bạn':name(a.last)}</small><strong>${a.card.title}</strong><b>${a.card.delta>0?'+':''}${a.card.delta}</b></div>`:''}
 ${cashFX&&!a.card?`<div class="cashFX" aria-hidden="true">${cashFX}</div>`:''}

 <div class="cityDeal">
 <div class="cityHeadline"><span class="cityDie" role="img" aria-label="${a.die?'Tung được '+a.die:'Xúc xắc'}"></span><strong>${buying?party.tiles[k]+' · '+cityLevels[next]:g.winner?'Kết quả cuối ván':'Ví của bạn · '+cityMoney(me.cash)}</strong></div>
 ${buying?`<div>Thuê ${lot?party.rent(k,lot.level):0} → <b>${party.rent(k,next)}</b> · Ví còn <b>${cityMoney(p.cash-a.offer)}</b></div>`:''}
 <div class="cityActions">${action}</div></div></section></div>
 <section class="cityPortfolio"><h3>Nhà sở hữu<select id="cityOwner" aria-label="Chọn chủ nhà" onchange="cityPortfolio(Number(this.value))">${g.players.map((q,i)=>`<option value="${i}" ${i===owner?'selected':''}>${i===g.me?'Bạn':name(i)}</option>`).join('')}</select></h3>
 <div id="cityAssets"></div></section></div>
 <aside class="citySide">
 <div class="cityWallet"><div>Tiền mặt<strong>${cityMoney(me.cash)}</strong></div><div>Nhà đất · ${owned.length}<strong>${cityMoney(me.wealth-me.cash)}</strong></div><div>Tổng tài sản<strong>${cityMoney(me.wealth)}</strong></div></div>
 <div class="cityNews ${tone}" aria-live="polite">
 <span aria-hidden="true">${purchase?'⌂':change>0?'↗':change<0?'↘':'✦'}</span>
 <div><strong>${headline}</strong><small>${escapeName(g.note||'Chọn một ô trên bàn cờ để xem bảng giá.')}</small></div>
 ${change?`<b><small>${recipient===g.me?'Bạn':name(recipient)}</small>${change>0?'+':'−'}${cityMoney(Math.abs(change))}</b>`:''}</div>
 <section id="cityInfo">${cityDetails(k)}</section>
 <section><h3>Bảng xếp hạng <em>Tổng tài sản</em></h3>${roster}</section>
 <details><summary>Sổ giao dịch</summary>${(a.log||[]).map(escapeName).join('<br>')||'Chưa có giao dịch.'}</details>
 </aside></div></article>`
 document.querySelectorAll('.citySide details').forEach((d,i)=>d.open=!!openPanels[i])
 const expand=$('cityExpand')
 function resizeBoard(on){
   expand.closest('.cityRoom').classList.toggle('expanded',on)
   expand.setAttribute('aria-pressed',String(on))
   expand.title=on?'Thu nhỏ bàn cờ':'Phóng to bàn cờ'
 }
 resizeBoard(expanded)
 expand.onclick=()=>{
   resizeBoard(expand.getAttribute('aria-pressed')!=='true')
   window.scrollTo(0,0)
 }
 cityPortfolio(owner)
 $('cityAssets').querySelector('.assetList').scrollTop=assetScroll
 cityRun(a,k)
 globalThis.gameSound?.city?.(g,change,purchase,delay)
 if(!g.winner)updateClock()
}
function renderParty(restart){
 if(mode==='spy')return spyPage(restart)
 if(mode==='paint'){
   animateStandings(restart)
   return showPaintPoints()
 }
 if(mode==='horse')return horsePage(restart)
 return cityPage(restart)
}
