const seatColors=['#ff7478','#61cfff','#ffda50','#75edab','#ff96dc','#c197ff','#ffae66','#f4f6ff']
const inks=['#19213b','#eb375d','#0a91e3','#1d995b','#ffae16','#973eee','#ffffff']
function playMove(action,target){
 const {page,cycle}=g.board
 send(action,{round:g.round,page,cycle,target})
}
function partyForm(e){
 e.preventDefault()
 const el=$('partyInput'),text=el.value.trim()
 if(text)send('guess',{text,round:g.round,page:g.board.page})
 el.value=''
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
function paintPanel(){
 const draw=g.me===g.turn,a=g.board
 return `<div class="secret">Tranh ${a.page+1}/${a.total}　<strong>${draw?g.keyword:a.hint}</strong></div>
 <canvas id="paper" width="600" height="360" aria-label="Bảng vẽ"></canvas>
 ${draw?`<div class="actions" id="brushes">${inks.map((c,i)=>`<button style="background:${c}" aria-label="${['Đen','Đỏ','Lam','Lục','Vàng','Tím','Tẩy'][i]}" aria-pressed="${!i}"></button>`).join('')}<button>↶ Hoàn tác</button><button>Xóa hết</button></div>`:replyBox('Nhập đáp án…')}
 <div id="partyLog"></div>`
}
function redraw(strokes){
 const c=$('paper').getContext('2d')
 c.clearRect(0,0,600,360)
 c.lineCap=c.lineJoin='round'
 for(const [color,width,...points] of strokes){
   c.strokeStyle=inks[color];c.lineWidth=width
   c.beginPath();c.moveTo(points[0],points[1])
   for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
   c.stroke()
 }
}
function bindPaper(){
 const el=$('paper'),strokes=g.board.strokes.slice()
 redraw(strokes)
 if(g.turn!==g.me)return
 let color=0,line,pointer
 const sync=()=>send('ink',{round:g.round,page:g.board.page,strokes:structuredClone(strokes)})
 const buttons=[...$('brushes').children]
 buttons.forEach((btn,i)=>btn.onclick=()=>{
   if(i<inks.length){
     buttons[color].setAttribute('aria-pressed',false)
     color=i;btn.setAttribute('aria-pressed',true)
   }else{
     if(i===inks.length)strokes.pop()
     else strokes.length=0
     redraw(strokes);sync()
   }
 })
 el.style.touchAction='none'
 el.onpointerdown=e=>{
   if(line)return
   if(strokes.length>=120){$('error').textContent='Đã đủ 120 nét. Hãy hoàn tác hoặc xóa bảng.';return}
   pointer=e.pointerId;el.setPointerCapture(pointer)
   line=[color,color===6?26:5];strokes.push(line);el.onpointermove(e)
 }
 el.onpointermove=e=>{
   if(!line||e.pointerId!==pointer)return
   const r=el.getBoundingClientRect()
   const point=(v,size)=>Math.round(Math.min(1,Math.max(0,v))*size)
   if(line.length>=602)line.splice(4,2)
   line.push(point((e.clientX-r.left)/r.width,600),point((e.clientY-r.top)/r.height,360))
   redraw(strokes)
 }
 el.onpointercancel=el.onpointerup=e=>{
   if(line&&e.pointerId===pointer){line=null;sync()}
 }
}
function trackPanel(){
 const horse=mode==='horse',a=g.board,n=horse?10:5,mine=g.turn===g.me
 let cells=''
 for(let k=0;k<4*n;k++){
   const x=k<n?k:k<2*n?n:k<3*n?3*n-k:0
   const y=k<n?0:k<2*n?k-n:k<3*n?n:4*n-k
   const lot=a.lots?.[k]
   const tint=horse?(k%10===0?seatColors[k/10]:null):seatColors[lot?.owner]
   const tokens=g.players.map((p,i)=>{
     if(p.out)return ''
     const j=horse?p.pawns.findIndex(d=>d>=0&&d<40&&party.square(i,d)===k):0
     if(horse?j<0:p.pos!==k)return ''
     return `<b style="color:${seatColors[i]}">${horse?'♞'+(j+1):'●'}</b>`
   }).join('')
   const label=horse?(k%10?'·':'↻'):party.tiles[k]
   const cost=horse?'':lot?'♜'+(lot.level+1)+' · '+party.rent(k,lot.level):['Quỹ','Chợ','Bến'].includes(label)?'':party.price(k)
   cells+=`<div style="grid-area:${y+1}/${x+1};--land:${tint||'#302950'}">${horse&&tokens?'':label}<small>${cost}</small><div>${tokens}</div></div>`
 }
 const p=g.players[g.turn]
 let controls=`<button class="gold" onclick="playMove('roll')">Tung xúc xắc</button>`
 if(a.offer)controls=`<button class="gold" onclick="playMove('buy')">${a.lots[p.pos]?'Nâng cấp':'Mua'} · ${a.offer}</button><button onclick="playMove('pass')">Bỏ qua</button>`
 if(horse&&a.die)controls=a.moves.map(j=>`<button class="gold" onclick="playMove('move',${j})">♞ ${j+1} · ${p.pawns[j]<0?'Ra sân':p.pawns[j]+' → '+(p.pawns[j]+a.die)}</button>`).join('')
 return `<div class="trackGrid ${mode}" style="--n:${n+1}">${cells}<section>
 <strong>${horse?'Đường đua · 40 bước':'Vòng '+a.cycle+'/20'}</strong>
 <div class="dice">${a.die?'⚀⚁⚂⚃⚄⚅'[a.die-1]:'🎲'}</div>
 <b>${horse?'↻ Theo chiều kim đồng hồ':party.tiles[p.pos]+' · Ví '+p.cash}</b>
 <div class="actions">${mine?controls:'Chờ '+escapeName(p.name)}</div></section></div>`
}
function renderParty(restart){
 if(mode==='spy')return spyPage(restart)
 const a=g.board,paint=mode==='paint',horse=mode==='horse'
 const key=[g.code,g.round,a.page].join('-')
 if(paint&&!g.winner&&$('paper')?.dataset.page===key){
   if(g.turn!==g.me)redraw(a.strokes)
   partyLog()
   return
 }
 const roster=g.players.map((p,i)=>{
   const stat=horse?p.pawns.map(x=>x<0?'⌂':x===40?'⚑':x).join(' · '):mode==='city'?'Ví '+p.cash+' · Tổng '+p.wealth:paint?p.score+' điểm':'★ '+p.wins
   return `<div class="${g.turn===i&&!g.winner?'on':''}" style="--seat:${seatColors[i]||'#fff'}">${escapeName(p.name)}${i===g.me?' (Bạn)':''}<small>${p.out?'Đã loại':stat}</small></div>`
 }).join('')
 const who=g.turn===g.me?'Bạn':escapeName(g.players[g.turn].name)
 const prompt=paint?(a.practice?'Đoán tranh mẫu':who+' đang vẽ'):g.turn===g.me?'Đến lượt bạn!':'Lượt '+who
 $('table').innerHTML=`<article class="partyBoard">
 <div class="toolbar"><button onclick="returnToLobby()">‹ Về sảnh</button><b>${party.names[mode]}</b><time id="timer"></time></div>
 <div class="squad">${roster}</div>
 <h2 aria-live="polite">${g.winner?'🏆 '+escapeName(g.winner)+' thắng!':prompt}</h2>
 <p>${escapeName(g.note)}</p>
 ${g.winner?`<p>${escapeName(g.reveal||'')}</p>${g.me===0?restart:'Chờ chủ phòng mở ván mới'}`:paint?paintPanel():trackPanel()}</article>`
 if(!g.winner){
   if(paint)partyLog()
   if(paint){$('paper').dataset.page=key;bindPaper()}
   updateClock()
 }
}
