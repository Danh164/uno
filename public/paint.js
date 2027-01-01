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
 $('partyInput')?.focus({preventScroll:true})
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
 $('replayDrawing').onclick=()=>animateDrawing(strokes,canvas,4000)
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){
   canvas.run=(canvas.run||0)+1
   redraw(strokes,canvas)
 }else animateDrawing(strokes,canvas,4000)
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
 // Ink packets can be frequent. Avoid measuring a whole scoreboard for every stroke.
 const key=[g.round,g.board.page,g.board.choosing,!!g.winner,...g.players.map(p=>p.score)].join('/')
 if($('artStudio')?.dataset.standings===key)return studio(restart)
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
 if($('artStudio'))$('artStudio').dataset.standings=key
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

// Compact SVG symbols keep tools and status indicators legible on small screens.
function artIcon(key){
 const glyphs={
   back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
   pen:'<path d="m3 21 5-1 13-13q0-4-4-4L4 16Zm1-5 4 4M14 6l4 4"/>',
   rect:'<rect x="3" y="5" width="18" height="14" rx="1"/>',
   ellipse:'<ellipse cx="12" cy="12" rx="10" ry="8"/>',
   line:'<path d="m6 18 12-12"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/>',
   eraser:'<path d="M7 20 2 15l12-12 8 8-9 9H7Zm0-10 8 8m-3 2h10"/>',
   undo:'<path d="M4 10h11a6 6 0 0 1 0 12h-4M9 4l-6 6 6 6"/>',
   redo:'<path d="M20 10H9a6 6 0 0 0 0 12h4m2-18 6 6-6 6"/>',
   trash:'<path d="M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7"/>',
   star:'<path fill="#ffcc37" d="m12 2 3 6.5 7 .9-5.2 5 1.3 7-6.1-3.5-6.1 3.5 1.3-7-5.2-5 7-.9z"/>',
   trophy:'<path fill="#ffbe37" d="M6 3H2v3c0 3 1 5 5 5m11-8h4v3q0 5-5 5M7 21h10l-1-3H8Z"/><path d="M12 14v4"/><path fill="#ffe56a" d="M6 2v6a6 6 0 0 0 12 0V2Z"/>',
   hint:'<path fill="#ffda44" d="M9 17v-2a7 7 0 1 1 6 0v2z"/><path d="M10 21h4m-2-5v-5l2-2m-2 2-2-2"/>',
   chat:'<path fill="#a9eafb" d="M5 4h14q3 0 3 3v8q0 2-3 2h-8l-6 4v-4q-3 0-3-2V7q0-3 3-3Z"/><path d="M7 10h.1m4.8 0h.1m4.8 0h.1"/>',
   check:'<path d="m4 12 5 5L20 6"/>',
   send:'<path d="m21 3-18 7 8 3 3 8 7-18ZM11 13 21 3"/>',
   replay:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/><path d="m10 9 5 3-5 3z"/>',
   download:'<path d="M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5"/>',
   next:'<path d="m4 6 7 6-7 6m9-12 7 6-7 6"/>',
   gallery:'<rect x="2" y="3" width="20" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m3 18 5-4 4 3 5-6 5 5"/>',
   logo:'<path fill="#fff3cf" d="M12 2C-1 2-2 22 11 22q4 0 3-4t4-3c6 2 5-13-6-13Z"/><g stroke-width=".7"><circle cx="7" cy="9" r="2.3" fill="#ff6486"/><circle cx="12" cy="6.5" r="2.3" fill="#ffc83a"/><circle cx="17.3" cy="9" r="2.3" fill="#9f86ff"/><circle cx="6.4" cy="14.8" r="2.3" fill="#47d8af"/></g>'
 }
 return `<svg class="artIcon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${glyphs[key]}</svg>`
}
function artFace(i){
 return `<i class="artFace" aria-hidden="true" style="--col:${i%5};--row:${Math.floor(i/5)}"></i>`
}
function artName(i){return escapeName(g.players[i].name)}
function artHeader(){
 const a=g.board
 return `<div class="artHead">
   <button onclick="returnToLobby()" title="Về sảnh" aria-label="Về sảnh">${artIcon('back')}</button>
   <h2>${artIcon('logo')} Vẽ hình đoán chữ</h2>
   ${g.winner?'':`<div class="artRound">Vòng ${1+Math.floor(a.page/g.players.length)}/${a.rounds}<i></i> Tranh ${a.page+1}/${a.total}</div>`}
 </div>`
}
function paintClock(left){
 const a=g.board,seconds=Math.ceil(left/1000)
 $('artClock').style.setProperty('--elapsed',Math.min(1,left/(a.choosing?12000:a.seconds*1000)))
 $('artClock').classList.toggle('low',left<=5000)
 const active=g.turn===g.me||(!a.choosing&&!a.solved.some(s=>s.i===g.me))
 if(active&&seconds<=5)globalThis.gameSound?.tick({...g,turn:g.me},seconds)
}
function artStandings(){
 const ranks=g.players.map(({score},i)=>({i,score})).sort((a,b)=>b.score-a.score)
 // Equal scores share a rank, with seat order keeping tied rows stable.
 for(const r of ranks)r.rank=1+ranks.findIndex(o=>o.score===r.score)
 const mine=ranks.find(r=>r.i===g.me)
 const tied=ranks.some(r=>r.i!==g.me&&r.rank===mine.rank)
 const personal=`<strong>${tied?'Đồng hạng':'Hạng'} ${mine.rank}/${ranks.length}</strong><span>${mine.score} điểm</span>`
 const rows=ranks.map(({i,score,rank})=>{
   const artist=!g.winner&&g.turn===i
   const done=!g.winner&&g.board.solved.find(s=>s.i===i)
   const label=artist?`<span class="artistLabel">${artIcon('pen')} ${g.board.choosing?'Chọn từ':'Đang vẽ'}</span>`:done?`<span class="solvedLabel">${artIcon('check')} +${done.points}</span>`:''
   return `<div data-art-seat="${i}" data-self="${i===g.me}" data-rank="${rank}" ${artist?'class="activeArtist" aria-current="true"':''}>
    <strong class="artPlace">#${rank}</strong>${artFace(i)}
    <span class="artWho">${artName(i)}${i===g.me?' <i>Bạn</i>':''}${label}</span>
    <b>${score}</b></div>`
 }).join('')
 return {ranks,personal,rows}
}
function artPick(artist){
 if(!artist)return `<div class="artPick waitingPick">${artFace(g.turn)}<h2>${artName(g.turn)} đang chọn từ…</h2><p>Chuẩn bị đoán nhé!</p></div>`
 const choices=g.options.map((word,i)=>{
   const info=!g.customWords&&paintLibrary.info[word]
   const stars=1+paintLibrary.levels.indexOf(info?.level)
   return `<button onclick="playMove('chooseWord',${i})">
    <span>${info?.topic||'Từ riêng'}</span>
    <b>${escapeName(word)}</b>
    ${stars?`<em>${artIcon('star').repeat(stars)} ${info.level}</em>`:''}
   </button>`
 }).join('')
 return `<div class="artPick"><h2>Chọn từ để vẽ</h2><div class="wordCards">${choices}</div><p>Hết giờ sẽ tự chọn từ đầu tiên.</p></div>`
}
function artToolbar(){
 const colors=['Đen','Đỏ','Lam','Lục','Vàng','Tím','','Cam','Hồng','Nâu','Xám','Xanh ngọc','Xanh lá','Xanh đậm']
 const tool=(key,title,attr)=>`<button ${attr} title="${title}" aria-label="${title}">${artIcon(key)}</button>`
 const tools=[['pen','Bút'],['line','Đường thẳng'],['rect','Hình chữ nhật'],['ellipse','Hình elip'],['eraser','Tẩy']]
 return `<div class="artTools">
  <div id="brushes" role="group" aria-label="Bảng màu">${inks.map((c,i)=>i===6?'':`<button style="--swatch:${c}" data-color="${i}" aria-label="${colors[i]}" title="${colors[i]}" aria-pressed="${!i}"></button>`).join('')}</div>
  <div class="toolRow">
   <div class="toolGroup" role="group" aria-label="Dụng cụ vẽ">${tools.map(([key,title])=>tool(key,title,`data-tool="${key}" aria-pressed="${key==='pen'}"`)).join('')}</div>
   <label class="brushSize"><span>Cỡ nét</span><input id="artSize" aria-label="Cỡ nét" type="range" min="2" max="30" value="5"><output id="artSizeValue" for="artSize">5</output></label>
   <div class="toolGroup">${tool('undo','Hoàn tác (Ctrl + Z)','id="artUndo"')}${tool('redo','Làm lại (Ctrl + Y)','id="artRedo"')}${tool('trash','Xóa bảng','id="artClear"')}</div>
  </div>
 </div>`
}
function partyForm(e){
 e.preventDefault()
 const input=$('partyInput'),text=input.value.trim()
 if(!text)return
 if(paintQueue.length>=8)return paintNotice('Đang gửi các câu trước. Bạn chờ một chút nhé!')
 $('paintError').textContent=''
 $('artClose').textContent=''
 input.value=''
 input.focus({preventScroll:true})
 send('guess',{text,round:g.round,page:g.board.page})
}
// A poll can still be in flight when a player asks for a hint and types a
// guess. Keep their order, but coalesce full canvas snapshots while waiting.
const paintQueue=[]
function queuePaint(action,data){
 const previous=paintQueue.find(p=>p.action===action)
 if(previous&&action==='ink')previous.data=data
 if(!previous||action==='guess')paintQueue.push({action,data})
}
function flushPaint(){
 while(paintQueue.length){
   const {action,data}=paintQueue.shift()
   if(g.winner||g.round!==data.round||g.board.page!==data.page)continue
   if(action==='chooseWord'&&!g.board.choosing)continue
   if(action==='paintHint'&&!g.canHint)continue
   if(action==='guess'&&g.board.solved.some(s=>s.i===g.me))continue
   send(action,data)
   break
 }
}
function paintNotice(message){
 const el=$('paintError')
 if($('artClose'))$('artClose').textContent=''
 clearTimeout(el.expiry)
 el.textContent=message
 el.expiry=setTimeout(()=>el.textContent='',3200)
}
function artAsk(){
 if(!g.canHint)return
 $('artHint').disabled=true
 $('partyInput').focus({preventScroll:true})
 playMove('paintHint')
}
function artGuess(solved){
 if(solved)return `<div class="artCorrect">${artIcon('check')} Chính xác! +${solved.points} điểm
 ${soloGame?`<button onclick="playMove('paintNext')">Tranh tiếp ${artIcon('next')}</button>`:''}</div>`
 return `<form class="artReply" onsubmit="partyForm(event)">
    <button type="button" id="artHint" onclick="artAsk()" title="Mở riêng một chữ, giảm 10 điểm nếu đoán đúng" aria-label="Gợi ý riêng, trừ 10 điểm nếu đoán đúng"></button>
    <input id="partyInput" placeholder="Nhập từ bạn đoán…" aria-label="Đáp án của bạn" maxlength="100" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" required>
    <button type="submit" aria-label="Gửi đáp án">${artIcon('send')} <span>Gửi</span></button>
    <span id="artClose" role="status"></span>
  </form>`
}
function paintPrompt(){
 const a=g.board,word=g.turn===g.me?g.keyword:g.personalHint||a.hint
 if(!word||$('puzzle').lastWord===word)return
 const puzzle=$('puzzle')
 puzzle.lastWord=word
 if(g.turn===g.me)puzzle.textContent=word
 else{
   puzzle.classList.toggle('longWord',word.length>12)
   puzzle.innerHTML=word.split(' ').map(w=>`<span>${Array.from(w,c=>`<i class="${c==='_'?'':'opened'}">${escapeName(c)}</i>`).join('')}</span>`).join(' ')
   puzzle.setAttribute('aria-label','Gợi ý '+word)
 }
}
function partyLog(){
 const log=$('partyLog'),lines=g.board.lines
 const key=JSON.stringify(lines)
 if(key===log.lastLog)return
 const bottom=log.scrollHeight-log.scrollTop-log.clientHeight<15
 log.lastLog=key
 log.innerHTML=lines.map(({i,text})=>`<div class="artMessage ${g.board.solved.some(s=>s.i===i)&&/^(Đoán đúng!|⚡ Nhanh nhất!)/.test(text)?'scored':''}">
 ${artFace(i)}<div><b>${i===g.me?'Bạn':artName(i)}</b><span>${escapeName(text)}</span></div></div>`).join('')||
 `<p>${g.board.choosing?'Đang chờ chọn từ…':g.me===g.turn?'Câu trả lời của mọi người sẽ hiện ở đây.':'Ai sẽ đoán đúng đầu tiên?'}</p>`
 if(bottom||lines.at(-1)?.i===g.me)log.scrollTop=log.scrollHeight
}
function artFeedback(){
 const hint=$('artHint')
 if(!hint)return
 hint.disabled=!g.canHint||paintQueue.some(p=>p.action==='paintHint')
 const label=g.personalHint?'Đã mở':g.canHint?'Gợi ý':'Từ ngắn'
 if(hint.dataset.label!==label){
   hint.dataset.label=label
   hint.title=g.canHint?'Mở riêng một chữ, giảm 10 điểm nếu đoán đúng':g.personalHint?'Đã mở một chữ riêng, giảm 10 điểm nếu đoán đúng':'Gợi ý riêng dành cho từ có ít nhất 4 chữ cái'
   hint.setAttribute('aria-label',hint.title)
   hint.innerHTML=`${artIcon('hint')}<span>${label}</span>${g.canHint||g.personalHint?'<b>−10</b>':''}`
 }
 const close=$('artClose')
 if(close.lastGuess===g.lastGuess)return
 close.lastGuess=g.lastGuess
 close.textContent=g.closeGuess?'Gần đúng rồi! Thử lại nhé.':''
 clearTimeout(close.expiry)
 if(g.closeGuess)close.expiry=setTimeout(()=>close.textContent='',3200)
}
function artRail(){
 const a=g.board
 return `<aside class="paintRail">
   <section class="paintScores">
    <div class="railTitle"><h3>${artIcon('trophy')} Bảng điểm</h3><div id="myStanding" class="myStanding" role="status" aria-label="Hạng của bạn" aria-atomic="true"></div></div>
    <div class="artRanks" id="artRanks"></div>
   </section>
   <section class="paintChat">
    <div class="railTitle"><h3>${artIcon('chat')} Phòng đoán</h3><span id="solvedCount"></span></div>
    <div id="partyLog" role="log" aria-label="Các câu đoán"></div>
    <div id="artEmotes">${a.choosing?'':party.reactions.map(emoji=>`<button type="button" onclick="reactArt('${emoji}')">${emoji}</button>`).join('')}</div>
   </section>
 </aside>`
}

function artFinal({ranks,personal,rows},restart){
 const a=g.board,correct=a.history.flatMap(h=>h.solved.filter(r=>r.i===g.me))
 const drawingPoints=a.history.reduce((n,h)=>n+(h.artist===g.me?h.solved.length*25:0),0)
 const podium=[2,1,3].map(rank=>{
   const seats=ranks.filter(r=>r.rank===rank)
   if(!seats.length)return ''
   return `<div class="step${rank}">${seats.map(({i})=>`<div>${artFace(i)}${artName(i)}</div>`).join('')}<strong>#${rank} · ${seats[0].score}</strong></div>`
 }).join('')
 const winners=ranks.filter(r=>r.rank===1)
 const title=winners.length>1?'Đồng hạng nhất!':winners[0].i===g.me?'Bạn thắng rồi!':artName(winners[0].i)+' thắng!'
 return `<article class="studio studioEnd">${artHeader()}
 <div class="artLayout">
  <div class="artGallery">
   <div class="railTitle"><h3>${artIcon('gallery')} Thư viện tranh</h3>
    <select id="gallerySelect" aria-label="Chọn tranh" onchange="galleryPage(Number(this.value))">${a.history.map((r,i)=>`<option value="${i}">${i+1}. ${escapeName(r.word)} · ${artName(r.artist)}</option>`).join('')}</select>
   </div>
   <canvas id="artReplay" width="1200" height="720" aria-label="Xem lại tranh"></canvas>
   <h4 id="galleryTitle"></h4><p id="galleryScore"></p>
   <div class="galleryTools"><button id="replayDrawing">${artIcon('replay')} Phát lại</button> <button id="saveDrawing">${artIcon('download')} Tải PNG</button></div>
  </div>
  <aside class="artSummary">
   <h2>${artIcon('trophy')} ${title}</h2>
   <div class="artPodium">${podium}</div>
   <div class="myStanding" id="myStanding">${personal}</div>
   <div class="artStats">
    <span>Đoán đúng<b>${correct.length} tranh</b></span>
    <span>Nhanh nhất<b>${correct.filter(r=>r.first).length} lần</b></span>
    <span>Điểm vẽ<b>+${drawingPoints}</b></span>
   </div>
   ${g.me===0?restart:'Chờ chủ phòng chơi lại'}
   <div class="artRanks">${rows}</div>
  </aside>
 </div></article>`
}

function studio(restart){
 const {board:a}=g,artist=g.turn===g.me,solved=a.solved.find(r=>r.i===g.me)
 const standings=artStandings()
 if(g.winner){
   if(document.querySelector('.studioEnd'))return
   $('table').innerHTML=artFinal(standings,restart)
   galleryPage(0)
   $('table').scrollIntoView({block:'start'})
   return
 }
 const key=[g.round,a.page,a.choosing,!!solved].join('-')
 const fresh=$('artStudio')?.dataset.key!==key
 if(fresh){
   const previous=a.history.at(-1)
   const bonus=previous?.artist===g.me?25*previous.solved.length:previous?.solved.find(s=>s.i===g.me)?.points
   const subject=(artist?'Bạn':artName(g.turn))+(a.choosing?' đang chọn từ':' đang vẽ')
   $('table').innerHTML=`<article id="artStudio" class="studio ${artist?'artistView':'guessView'}" data-key="${key}">
     ${artHeader()}
     <div class="artLayout">
      <section class="artBoard">
       <div class="artTask">
        <div class="artCurrent">${artFace(g.turn)}
         <div><b role="status">${subject}</b><span id="artistPay"></span></div>
        </div>
        <strong id="puzzle" aria-live="polite"></strong>
        <div id="artClock"><time id="timer"></time></div>
       </div>
       ${a.choosing?artPick(artist):`<div class="artPaper"><canvas id="paper" width="1800" height="1080" aria-label="Bảng vẽ"></canvas></div>
       ${artist?artToolbar():artGuess(solved)}`}
       <div id="paintError" role="alert"></div>
      </section>
      ${artRail()}
      ${g.note?`<div class="artNote" role="status">${escapeName(g.note)}${bonus?' · Bạn +'+bonus:''}</div>`:''}
     </div></article>`
   if(!a.choosing)bindPaper()
   if(window.scrollY>0&&!solved)$('table').scrollIntoView({block:'start'})
   if($('partyInput')){
     $('partyInput').oninput=()=>{$('artClose').textContent='';$('paintError').textContent=''}
     $('partyInput').focus({preventScroll:true})
   }
 }
 paintReactions()
 const standing=$('myStanding')
 if(standing.lastValue!==standings.personal){
   standing.innerHTML=standings.personal
   standing.lastValue=standings.personal
 }
 if($('artRanks').lastRanks!==standings.rows){
   $('artRanks').innerHTML=standings.rows
   $('artRanks').lastRanks=standings.rows
   if(fresh){
     const ranks=$('artRanks'),artistRow=ranks.querySelector('.activeArtist')
     ranks.scrollTop=artistRow.getBoundingClientRect().bottom-ranks.getBoundingClientRect().bottom+3
   }
 }
 $('artistPay').textContent=a.choosing?'12 giây chọn từ':'Họa sĩ +'+25*a.solved.length+' điểm'
 $('solvedCount').textContent=a.choosing?'':a.solved.length+'/'+(g.players.length-1)+' đoán đúng'
 if(!a.choosing){
   paintPrompt()
   artFeedback()
   if(!fresh&&!artist)updatePaper()
 }
 partyLog()
 updateClock()
}
