// These notes live only in this tab. Never include them or the secret in a move.
const spyDesk={flags:new Set(),round:0,stage:'',suspect:null,state:''}

function spyIcon(key){
 const shapes={
   back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
   emblem:'<path fill="currentColor" stroke="none" d="m2 9 4-2 2-6 4 1 4-1 2 6 4 2v1H2zm3 2h14l-1 5-2 1-3-1-1-2-1 2-3 1-2-1zm-2 4 6 3 3 5H1l4-4zm18 0-2 4 4 4H12l3-5z"/>',
   people:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-2q0-4 7-4t7 4v2m0-15a3 3 0 0 1 0 6m3 4q3 1 3 5"/>',
   eye:'<path d="M2 12Q12-4 22 12 12 28 2 12Z"/><circle cx="12" cy="12" r="3.2"/>',
   hidden:'<path d="M3 3l18 18M9 5Q16 3 22 12l-3 4m-4 2Q8 21 2 12l3-4m5 2a3 3 0 0 0 4 4"/>',
   lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
   flag:'<path d="M5 21V4m0 1c5-5 9 3 15-1v10c-6 4-10-4-15 1"/>',
   vote:'<path d="m5 10 7-8 8 7-7 8-8-7Zm0 5H3v6h18v-6h-3M10 10l2 2 4-4"/>',
   send:'<path d="M21 3 3 10l8 3 3 8 7-18ZM11 13 21 3"/>',
   chat:'<path d="M5 4h14q2 0 2 3v8q0 2-2 2h-8l-6 4v-4q-2 0-2-2V7q0-3 2-3Z"/><path d="M8 9h8m-8 4h5"/>',
   check:'<path d="m4 12 5 5L20 6"/>',
   history:'<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l3 2"/>',
   search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
   pencil:'<path d="m4 16-1 5 5-1L21 7l-4-4-13 13Zm10-10 4 4"/>'
 }
 return `<svg class="spyIcon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shapes[key]}</svg>`
}
function agentFace(i){
 // Crop a couple of pixels inside each cell of the 5 x 2 portrait sheet.
 return `<i aria-hidden="true" class="agentArt" style="--col:${i%5};--row:${Math.floor(i/5)}"></i>`
}
function agentName(i){return escapeName(g.players[i].name)}
function spySend(action,data){
 send(action,{round:g.round,cycle:g.board.cycle,runoff:!!g.board.runoff,...data})
}
function spySent(action,data){
 // Don't clear edits typed while a request was in flight, or text from a new phase.
 if(!$('spyText')||data.round!==g.round||data.cycle!==g.board.cycle)return
 if(action==='question'&&$('spyChat'))spyOpenChat()
 if(action!=='discuss'&&action!=='hint')return
 if((action==='discuss')!==(g.board.step==='vote'))return
 if($('spyText').value.trim()===data.text)$('spyText').value=''
 if($('spyError'))$('spyError').textContent=''
}
function spyPost(e){
 e.preventDefault()
 const text=$('spyText').value.trim()
 if(!text||$('spySubmit').disabled)return
 spySend(g.board.step==='vote'?'discuss':'hint',{text})
}
function spySpeed(button){
 if(!soloGame||g.board.step!=='clue')return
 const now=Date.now(),before=party.spyDuration(soloGame)
 soloGame.spyFast=!soloGame.spyFast
 button.setAttribute('aria-pressed',String(soloGame.spyFast))
 if(soloGame.players[g.turn].bot){
   const remaining=Math.max(0,soloGame.deadline-now)/before
   g.deadline=soloGame.deadline=now+Math.round(remaining*party.spyDuration(soloGame))
   updateClock()
 }
}
function spyClock(left){
 const clock=$('spyClock')
 if(!clock)return
 const vote=g.board.step==='vote'
 const active=!g.players[g.me].out&&(vote?g.voted==null:g.turn===g.me)
 clock.style.setProperty('--time',Math.min(1,left/party.spyDuration(soloGame||g)))
 clock.classList.toggle('runningOut',active&&left<6000)
 if($('spyChatTime'))$('spyChatTime').textContent=Math.ceil(left/1000)+'s'
 if(active)globalThis.gameSound?.tick({...g,turn:g.me},Math.ceil(left/1000))
}
function spySecret(show){
 const button=$('flipKey')
 if(!button)return
 $('keyWord').textContent=show?g.keyword:'••••••'
 button.innerHTML=spyIcon(show?'hidden':'eye')+(show?'Ẩn từ':'Xem từ')
 button.setAttribute('aria-expanded',String(show))
 button.closest('.keyStrip').classList.toggle('unsealed',show)
 if(show)globalThis.gameSound?.spyCue('key')
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)spySecret(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')spySecret(false)})

function spyFlag(button,i){
 const flags=spyDesk.flags
 if(flags.has(i))flags.delete(i)
 else flags.add(i)
 button.setAttribute('aria-pressed',String(flags.has(i)))
 spyFlagCount()
}
function spyFlagCount(){
 const n=spyDesk.flags.size
 $('spyFlags').textContent=n?n+' nghi vấn riêng':'Đánh dấu riêng'
}
function spyPick(i,manual=false){
 spyDesk.suspect=i
 const chosen=g.voted??i
 document.querySelectorAll('.dossier [data-id]').forEach(el=>{
   el.setAttribute('aria-pressed',String(chosen===Number(el.dataset.id)))
   el.classList.toggle('toQuestion',i!==chosen&&i===Number(el.dataset.id))
 })
 const confirm=$('confirmSpy'),ask=$('askSpy')
 if(confirm){
   confirm.disabled=i==null
   confirm.innerHTML=spyIcon('vote')+(i==null?'Chọn người để bỏ phiếu':'Chốt phiếu · '+agentName(i))
 }
 if(ask){
   ask.disabled=i==null
   ask.innerHTML=spyIcon('chat')+(i==null?'Hỏi thêm':g.voted==null?'Hỏi thêm':'Hỏi '+agentName(i))
 }
 if(manual){
   globalThis.gameSound?.spyCue('pick')
   $('spySelection')?.scrollIntoView({block:'nearest'})
 }
}
function spyCard(i,vote,over){
 const a=g.board,p=g.players[i],self=i===g.me
 const clue=a.lines.find(l=>l.cycle===a.cycle&&l.i===i)
 const speaking=!vote&&!over&&g.turn===i
 const finalist=a.runoff?.includes(i)
 const mine=g.players[g.me]
 const pickable=vote&&!over&&!self&&!mine.out&&!p.out&&(!a.runoff||finalist)&&(g.voted==null||a.asked?.[g.me]==null)
 const marked=spyDesk.flags.has(i)
 const canFlag=!over&&!self&&!p.out
 const role=over?i===g.solution.spy?'Nội gián':'Dân thường':null
 const status=role||(p.out?'Đã loại':speaking?'Đang mô tả':finalist?'Vòng phụ':clue?.skipped?'Hết giờ':clue?'Đã gợi ý':'Chờ lượt')
 const bubble=clue?escapeName(clue.text):p.out?'Đã rời cuộc điều tra':speaking?(self?'Đến lượt bạn…':'Đang suy nghĩ…'):'Chưa có gợi ý'
 const flagLabel='Đánh dấu nghi vấn với '+agentName(i).replaceAll('"','&quot;')
 return `<div class="agentSeat ${p.out&&!over?'removed':''} ${speaking?'speaking':''} ${role==='Nội gián'?'exposed':''} ${clue&&!clue.skipped?'hasClue':''} ${finalist?'finalist':''}">
  <button class="agentInfo" data-id="${i}" aria-pressed="${vote&&!over&&g.voted===i}" ${pickable?'onclick="spyPick('+i+',true)"':'disabled'}>
   <span class="agentPhoto">${agentFace(i)}<i class="seatNumber">${String(i+1).padStart(2,'0')}</i>
   <i class="agentStatus">${speaking?'<i class="spyVoice"><i></i><i></i><i></i></i>':clue&&!p.out&&!role?spyIcon('check'):''}${status}</i>
   <i class="pickedBadge">${spyIcon('check')}</i></span>
   <span class="agentText"><strong>${agentName(i)}${self?'<em>Bạn</em>':''}${role||finalist||speaking?'<span class="miniStatus">'+status+'</span>':''}</strong>
   <span class="agentQuote">${bubble}</span></span>
  </button>
  ${canFlag?`<button type="button" class="spyFlag" aria-pressed="${marked}" title="${flagLabel}" aria-label="${flagLabel}" onclick="spyFlag(this,${i})">${spyIcon('flag')}</button>`:''}
 </div>`
}
function spyHistory(){
 const history=g.board.lines.filter(l=>l.cycle<g.board.cycle)
 if(!history.length)return ''
 return `<details id="spyHistory"><summary>${spyIcon('history')} Gợi ý trước</summary>
  <div>${g.players.map((_,i)=>{
    const clues=history.filter(c=>c.i===i)
    return clues.length?`<section><b>${agentName(i)}</b>${clues.map(l=>`<p>V${l.cycle} · ${escapeName(l.text)}</p>`).join('')}</section>`:''
  }).join('')}</div></details>`
}
function spyInput(vote){
 return `<form class="spyReply" onsubmit="spyPost(event)">
   <input type="text" id="spyText" aria-label="${vote?'Tin nhắn thảo luận':'Gợi ý của bạn'}" maxlength="100" autocomplete="off" required
    oninput="$('spyError').textContent=''" placeholder="${vote?'Nhập tin nhắn…':'Mô tả mà không nói từ khóa…'}">
   <button type="submit" id="spySubmit" aria-label="${vote?'Gửi tin nhắn':'Gửi gợi ý'}">${spyIcon('send')}${vote?'':'<span>Gửi gợi ý</span>'}</button>
 </form>`
}
function spyPanel(vote){
 const me=g.players[g.me],alive=!me.out
 if(!vote){
   const done=g.board.lines.some(l=>l.i===g.me&&l.cycle===g.board.cycle)
   if(!alive||done)return ''
   return `<div class="spyDraft">${spyInput(false)}</div>`
 }
 return `<aside class="spyRadio">
   <h3>${spyIcon('chat')} Thảo luận <time id="spyChatTime"></time>
    <button class="spyReturn" onclick="$('spyTitle').scrollIntoView({block:'center'})">Về hồ sơ ↑</button></h3>
   <div id="spyChat" role="log" aria-label="Thảo luận trong phòng"></div>
   ${alive?spyInput(true):'<p>Người đã loại chỉ được theo dõi.</p>'}
 </aside>`
}
function spyVoteActions(){
 if(g.players[g.me].out)return ''
 return `<section class="spyVote"><div id="spySelection">
 ${g.voted==null?`<button id="confirmSpy" onclick="spySend('accuse',{target:spyDesk.suspect})" disabled></button>`:`<span>${spyIcon('check')} Đã chốt · ${agentName(g.voted)}</span>`}
 ${g.board.asked?.[g.me]==null?`<button id="askSpy" onclick="spySend('question',{target:spyDesk.suspect})" disabled></button>`:''}
 </div></section>`
}
function spyOpenChat(){
 document.querySelector('.spyRadio').scrollIntoView({block:'nearest'})
 const chat=$('spyChat')
 chat.scrollTop=chat.scrollHeight
}
function spyChat(){
 const chat=$('spyChat')
 if(!chat)return
 const messages=g.board.chat||[]
 const last=messages.at(-1)
 const key=JSON.stringify(messages)
 if(chat.dataset.log===key)return
 const targeted=last?.question&&last.target===g.me
 if(targeted)globalThis.gameSound?.spyCue('turn')
 $('spyJump').textContent=targeted?'Có người hỏi bạn':'Thảo luận'+(messages.length?' · '+messages.length:'')
 const bottom=chat.scrollTop+chat.clientHeight>=chat.scrollHeight-12
 chat.dataset.log=key
 chat.innerHTML=messages.length?messages.map(l=>`<div class="spyMessage ${l.question?'asked':''} ${l.target===g.me?'forMe':''}">
   ${agentFace(l.i)}<div><b>${l.i===g.me?'Bạn':agentName(l.i)}</b><p>${escapeName(l.text)}</p></div>
 </div>`).join(''):'<p>Ai có gợi ý khác biệt? Chọn một người để hỏi thêm.</p>'
 if(bottom||last?.i===g.me||messages.at(-2)?.i===g.me&&messages.at(-2).question)chat.scrollTop=chat.scrollHeight
}

function spyReport(restart){
 const {spyWins,players,board,solution}=g
 const total=spyWins.spy+spyWins.civilian
 const ballots=board.ballots||[]
 const rows=players.map((p,i)=>({
   i,wins:p.wins,
   received:ballots.reduce((n,b)=>n+(b.counts.find(r=>r.i===i)?.count||0),0)
 })).sort((a,b)=>b.wins-a.wins)
 const history=ballots.map(b=>{
   const result=b.eliminated==null?'Hòa phiếu':(b.draw?'Bốc thăm loại ':'Loại ')+agentName(b.eliminated)
   return `<div><b>Vòng ${b.cycle}${b.runoff?' · Vòng phụ':''} · ${result}</b>
     <p>${b.counts.map(r=>agentName(r.i)+' ('+r.count+')').join('  ·  ')}</p></div>`
 }).join('')
 return `<div class="spyEnd">
  <section class="spyReveal">
   ${g.won?`<div class="spyBurst" aria-hidden="true">${Array.from({length:30},(_,i)=>`<i style="left:${i*37%99}%;animation-delay:${i%9*.08}s"></i>`).join('')}</div>`:''}
   <div class="spyPortrait">${agentFace(solution.spy)}<b>${spyIcon('emblem')} Nội gián</b></div>
   <h2>${g.won?'Bạn đã thắng!':'Bạn đã thua!'}</h2>
   <b>${agentName(solution.spy)} là nội gián</b>
   <p>${g.winner} thắng · Bạn là ${g.me===solution.spy?'nội gián':'dân thường'}</p>
   <div class="spyPair"><div>Dân thường<b>${escapeName(solution.common)}</b></div><div>Nội gián<b>${escapeName(solution.different)}</b></div></div>
   ${g.me===0?restart:'Chờ chủ phòng mở ván mới'}
  </section>
  <section class="spyReport">
   <h3>Thành tích phòng · ${total} ván</h3>
   <div class="spyTotals"><b>Dân thường · ${spyWins.civilian}</b><b>Nội gián · ${spyWins.spy}</b></div>
   <div class="spyMeter"><div style="width:${100*spyWins.civilian/total}%"></div></div>
   <table><thead><tr><th>Người chơi</th><th>Phiếu nhận<br>ván này</th><th>Thắng</th><th>Thua</th></tr></thead>
   <tbody>${rows.map(({i,wins,received})=>`<tr class="${i===g.me?'spySelf':''}"><td><div>${agentFace(i)}<div>${agentName(i)}${i===g.me?' (Bạn)':''}<span>${i===solution.spy?'Nội gián':'Dân thường'}${players[i].out?' · Đã loại':''}</span></div></div></td><td>${received}</td><td>${wins}</td><td>${total-wins}</td></tr>`).join('')}</tbody></table>
   <details open><summary>Kiểm phiếu · ${ballots.length} lượt</summary>${history}</details>
  </section>
 </div>`
}
function spyBanner(){
 const a=g.board
 return `<div class="spyBanner">
   <section class="spyTask">
    <div id="spyClock"><time id="timer"></time></div>
    <div class="spyBrief">
     <div class="spyMeta">Vòng ${String(a.cycle).padStart(2,'0')}<i></i><span id="spyCount"></span></div>
     <h2 id="spyTitle" role="status"></h2>
     <div id="spyPrompt"></div>
    </div>
   </section>
   <section class="keyStrip">
    <div><span>${spyIcon('lock')} Từ khóa của bạn</span><strong id="keyWord"></strong></div>
    <button id="flipKey" aria-controls="keyWord" onclick="spySecret(this.getAttribute('aria-expanded')!=='true')"></button>
   </section>
 </div>`
}
function spyBrief(vote,alive){
 const a=g.board,mine=g.turn===g.me,out=g.players[g.me].out
 const count=a.lines.filter(l=>l.cycle===a.cycle).length
 const next=party.spyNext(g,g.turn)
 const title=vote?(a.runoff?'Bỏ phiếu lại':'Thảo luận & bỏ phiếu'):mine?'Đến lượt bạn mô tả':g.players[g.turn].name+' đang mô tả'
 const prompt=out?'Bạn đã bị loại. Hãy theo dõi cuộc điều tra.':vote?
   g.voted!=null?'Đã chốt phiếu. Bạn vẫn có thể thảo luận.':a.runoff?'Chỉ chọn trong nhóm hòa phiếu.':
   a.asked?.[g.me]!=null?'Chọn người bạn nghi ngờ rồi chốt phiếu.':'Chọn một người để hỏi thêm hoặc chốt phiếu.':
   mine?'Gợi ý thật khéo để giữ kín từ của bạn.':next<0?'Tiếp theo là thảo luận và bỏ phiếu.':next===g.me?'Bạn mô tả tiếp theo. Hãy chuẩn bị gợi ý.':'Tiếp theo · '+g.players[next].name
 $('spyCount').textContent=vote?g.voteCount+'/'+alive+' phiếu đã chốt':count+'/'+alive+' gợi ý'
 if($('spyTitle').textContent!==title)$('spyTitle').textContent=title
 $('spyPrompt').textContent=prompt
}
function spyPage(restart){
 const a=g.board,vote=a.step==='vote',over=!!g.winner
 const stage=[g.round,a.cycle,a.step,!!a.runoff,over].join('/')
 const changed=stage!==spyDesk.stage||!document.querySelector('.spyCase')
 if(over&&!changed)return
 const alive=g.players.filter(p=>!p.out).length
 const n=g.players.length
 const seats=n<=5?n:Math.ceil(n/2)
 const cards=()=>g.players.map((_,i)=>spyCard(i,vote,over)).join('')
 const state=[g.turn,g.voted,a.asked?.[g.me]].join('/')
 if(changed){
   if(g.round!==spyDesk.round){
     spyDesk.round=g.round
     spyDesk.flags.clear()
   }
   for(const i of spyDesk.flags)if(g.players[i].out)spyDesk.flags.delete(i)
   spyDesk.suspect=null
   spyDesk.stage=stage
   const result=over?(g.won?'missionWon':'missionLost'):''
   $('table').innerHTML=`<article class="spyCase ${result} ${vote&&!over?'voting':''} ${n>5?'many':''}" style="--seats:${seats}">
   <div class="spyTop"><button onclick="returnToLobby()" aria-label="Về sảnh" title="Về sảnh">${spyIcon('back')}</button>
   <strong>${spyIcon('emblem')} Ai là nội gián</strong><span>${soloGame?'Đấu máy':'Phòng '+escapeName(g.code)}</span></div>
   ${over?spyReport(restart):spyBanner()}
   ${!over&&g.note?`<details class="spyNotice"><summary>${escapeName(g.note)}</summary>${(a.results||[]).map(r=>agentName(r.i)+' · '+r.count+' phiếu').join('　')}</details>`:''}
   <div class="spyBody">
    <div class="spyRoster">
     <div class="spyHead"><h3>${spyIcon('people')} ${over?'Gợi ý cuối':alive+'/'+n+' còn chơi'}</h3>
      ${soloGame&&!vote&&!over?`<button id="spySpeed" aria-pressed="${!!soloGame.spyFast}" onclick="spySpeed(this)" title="Tăng tốc lượt mô tả của máy">Máy ×3</button>`:''}
      ${over?'':`<span title="Chỉ bạn thấy các cờ đánh dấu">${spyIcon('flag')}<span id="spyFlags"></span></span>`}
      ${spyHistory()}
      ${vote&&!over?`<button id="spyJump" onclick="spyOpenChat()">Thảo luận</button>`:''}
     </div>
     <section class="dossier" aria-label="Hồ sơ người chơi">${cards()}</section>
     ${over?'':vote?spyVoteActions():spyPanel(false)}
     <div id="spyError" role="alert"></div>
    </div>
    ${vote&&!over?spyPanel(true):''}
   </div></article>`
   if(over){
     globalThis.gameSound?.extra(g)
     $('table').scrollIntoView({block:'start'})
     return
   }
   spyFlagCount()
   spySecret(false)
   if(vote)globalThis.gameSound?.spyCue('vote')
   if(window.scrollY>0)$('table').scrollIntoView({block:'start'})
 }else if(state!==spyDesk.state){
   // Leave the editor, the chat scroll position and private notes untouched while polling.
   document.querySelector('.dossier').innerHTML=cards()
   if(vote&&document.querySelector('.spyVote'))document.querySelector('.spyVote').outerHTML=spyVoteActions()
   if(!vote&&document.querySelector('.spyDraft')&&a.lines.some(l=>l.cycle===a.cycle&&l.i===g.me)){
     document.querySelector('.spyDraft')?.remove()
     $('spyError').textContent=''
     spySecret(false)
   }
 }
 if(!vote){
   const turn=g.turn===g.me
   if($('spySubmit')){
     $('spySubmit').disabled=!turn
     $('spyText').placeholder=turn?'Mô tả mà không nói từ khóa…':'Soạn trước gợi ý của bạn…'
   }
   if(turn&&(changed||state!==spyDesk.state))globalThis.gameSound?.spyCue('turn')
 }else{
   if(changed||state!==spyDesk.state)spyPick(spyDesk.suspect)
   spyChat()
 }
 spyDesk.state=state
 spyBrief(vote,alive)
 updateClock()
}
