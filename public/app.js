const $=id=>document.getElementById(id)
let teamPlayEnabled=false
let mode='uno',g,soloGame,busy=false,queuedInput
const id=sessionStorage.player ||= Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')
let clockOffset=0
const suggestedName=sessionStorage.suggestedName ||= gameEngine.randomName()
$('nick').value=localStorage.nick?.trim()||suggestedName
function playerName(){
 return window.gameShelfProfile?.name?.slice(0,16)||$('nick').value.trim()||sessionStorage.suggestedName
}
function rollName(){
 $('nick').value=sessionStorage.suggestedName=gameEngine.randomName([{name:playerName()}])
 $('nick').dispatchEvent(new Event('input'))
}
function returnToLobby(){
 const url=new URL(location.href)
 url.searchParams.set('game',mode)
 url.hash=''
 location.href=url.href
}
function enterRoom(){
 const code=$('room').value.trim().toUpperCase()
 if(/^[A-F0-9]{6}$/.test(code))join(code,false)
 else{
   $('error').textContent=code?'Mã phòng gồm 6 ký tự từ 0–9 và A–F.':'Nhập mã phòng để tham gia.'
   $('room').focus()
 }
}
function join(code,solo){
 const name=playerName()
 $('nick').value=name
 if(!window.gameShelfProfile)localStorage.nick=name===sessionStorage.suggestedName?'':name
 send('join',{code,solo,mode,...(mode==='city'?{style:$('cityStyle').value,difficulty:$('cityDifficulty').value}:{}),teams:mode==='cats'&&teamPlayEnabled,publicRoom:!!$('listed').checked,bots:Number($('bots').value),name})
}
async function send(action,data={}){
 if(busy){
   if(mode==='paint'&&['guess','paintHint','paintNext','chooseWord','ink','react'].includes(action))return queuePaint(action,data)
   if((mode==='uno'&&g&&['start','play'].includes(action))||(mode==='city'&&g&&action!=='poll'&&action!=='join')||['color','uno','catch','vote','draw','tool','place','switchTeam','chat','roll','move','buy','pass','release','bail','bid','withdraw','hint','paintSettings','accuse','discuss','question'].includes(action))queuedInput={version:g.version,action,data}
   return
 }
 busy=true
 try{
 if(data.solo||soloGame){
   if(data.solo){
     soloGame={mode,players:[],version:0}
     const engine=mode==='uno'?gameEngine:modes
     engine.action(soloGame,{action,id,...data})
     action='start'
   }
   if(!(mode==='uno'?gameEngine:modes).action(soloGame,{action,id,version:soloGame.version,...data}))return
   soloGame.version++
   g=mode!=='uno'?modes.view(soloGame,0):gameEngine.view(soloGame,0)
   $('error').textContent=''
   render()
   if(mode==='spy')spySent(action,data)
   return
 }
 const sent=Date.now()
 const r=await fetch('/api/game',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,id,code:g?.code,version:g?.version,...data})})
 const result=await r.json()
 if(result.error)throw Error(result.error)
 clockOffset=result.serverTime-(sent+Date.now())/2
 if(action!=='poll'||result.version!==g.version){
 if(result.mode&&mode!==result.mode)selectMode(result.mode)
 g=result
 location.hash=g.code
 render()
 if(mode==='spy')spySent(action,data)
 }
 $('error').textContent=''
 }catch(e){
   if(mode==='paint'&&action!=='poll'&&$('paintError')){
     if(action==='paintHint'&&$('artHint'))$('artHint').disabled=!g.canHint
     return paintNotice(e.message)
   }
   const notice=action!=='poll'&&mode==='spy'&&$('spyError')
   const destination=notice||$('error')
   destination.textContent=e.message
 }
 finally{
   busy=false
   const pick=queuedInput
   queuedInput=null
   if(pick&&(g.version===pick.version||['vote','chat','paintSettings','accuse','discuss','question'].includes(pick.action)))send(pick.action,pick.data)
   else if(mode==='paint')flushPaint()
 }
}
function setTheme(value){
 $('theme').textContent={violet:'✦ Tinh vân',ice:'❄ Hồ băng',fire:'☀ Hỏa tinh'}[value]
 $('scenes').querySelectorAll?.('.swatches button').forEach((button,i)=>button.setAttribute('aria-pressed',['violet','ice','fire'][i]===value))
 const menu=$('scenes').closest?.('details')
 if(menu?.open){menu.open=false;$('theme').focus()}
 localStorage.scene=value
 if(document.documentElement)document.documentElement.dataset.scene=value
}
setTheme(['ice','fire'].includes(localStorage.scene)?localStorage.scene:'violet')

const escapeName=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;')
function face(i){
 const fur=['#68c9ff','#ffb751','#ff734f','#eeeaff','#dc9cff','#62e9b8','#ffa2cf','#ffdc66','#bc99fc','#78eddc'][i]
 const ears=['M15 33L13 5L38 23M65 33L67 5L42 23','M12 34L6 8L35 21M68 34L74 8L45 21','M16 42L3 4L39 26M64 42L77 4L41 26'][i%3]
 return `<svg viewBox="0 0 80 80" aria-hidden="true" style="background:linear-gradient(150deg,#fff9,${fur} 48%,#362472)">
 <g stroke="#281c49" stroke-width="2.8" stroke-linejoin="round" fill="${fur}">
 ${i===3?'<circle cx="17" cy="22" r="12" fill="#342849"/><circle cx="63" cy="22" r="12" fill="#342849"/>':'<path d="'+ears+'"/>'}
 <ellipse cx="40" cy="82" rx="26" ry="21"/><path d="M9 46Q9 18 40 18T71 46Q73 68 40 68T9 46Z"/></g>
 <path fill="#fff2db" d="M12 44Q23 35 40 49Q57 35 68 44Q70 65 40 66Q10 65 12 44"/>
 ${[26,54].map(x=>`<ellipse cx="${x}" cy="41" rx="${i===3?9:5}" ry="${i===3?10:7}" fill="#271c43"/><circle cx="${x-1}" cy="38" r="2" fill="white"/><ellipse cx="${x}" cy="51" rx="5" ry="2.5" fill="#fc8192"/>`).join('')}
 <path d="M36 48Q40 46 44 48L40 52Z" fill="#241537"/><path d="M33 53Q36 58 40 53Q44 58 47 53" stroke="#241537" stroke-width="2" fill="none"/>
 <path d="M28 17L25 5L36 10L41 1L46 10L56 5L53 17Z" fill="#ffdb54" stroke="#a25022" stroke-width="1.5"/></svg>`
}
function render(){
 document.title=(mode==='uno'?'Uno FO':modes.names[mode])+' · Board Game'
 if(!$('home').hidden){
   globalThis.shelf?.leave()
   globalThis.leaveLobby?.()
 }
 $('home').hidden=true
 if($('home').contains?.($('error')))document.body.append($('error'))
 $('table').hidden=false
 const waiting=g.turn==null
 const ready=mode==='city'&&g.citySettings?.style==='teams'?g.players.length>=4&&g.players.length%2===0:g.teams?modes.teamsReady(g):g.players.length+(g.config?.bots||0)>=(mode==='uno'?2:modes.min(mode))
 const restart=g.me===0?'<button class="gold" onclick="send(\'start\')" '+(ready?'':'disabled')+'>'+(waiting?'Bắt đầu':'Chơi lại')+'</button>':'Chờ chủ phòng bắt đầu'
 if(waiting){
   const markup=waitingRoom(restart)
   if(!$('waitingInfo')){
     $('table').innerHTML=`<div class="waitingLayout"><div id="waitingInfo"></div>
       <section class="waitingChat" aria-label="Trò chuyện trong phòng chờ">
       <h3>💬 Trò chuyện <small>Trong phòng</small></h3>
       <div id="waitingLog" role="log"></div>
       <form onsubmit="postWaitingChat(event)">
         <input id="waitingText" maxlength="200" autocomplete="off" aria-label="Tin nhắn phòng chờ" placeholder="Nhắn cho cả phòng…" required>
         <button class="create">Gửi</button>
       </form><div id="chatError" role="alert"></div></section></div>`
   }
   const info=$('waitingInfo')
   if(info.lastMarkup!==markup){
     info.innerHTML=markup
     info.lastMarkup=markup
     globalThis.refreshOnline?.()
   }
   showWaitingMessages(g.waitingMessages||[])
   return
 }
 if(mode!=='uno'&&Object.hasOwn(party.names,mode))return renderParty(restart)
 if(mode!=='uno')return renderExtra(restart)
 unoBoard.render(restart)
}
function updateClock(){
 if(!g?.deadline||g.winner)return
 const left=Math.max(0,g.deadline-Date.now()-clockOffset)
 if(mode==='city'){
   const seconds=Math.ceil(left/1000)
   cityStopClock(seconds)
   cityDebtClock(seconds)
 }
 if(g.uno?.botAt&&g.uno.seat===g.me){
   $('unoTime').textContent=Math.max(0,Math.ceil((g.uno.botAt-Date.now()-clockOffset)/1000))+'s'
 }
 if(mode==='cats')$('catClock')?.style.setProperty('--remaining',Math.min(1,left/(soloGame?.players[g.turn].bot?1400:20000)))
 const timer=$('timer')
 if(timer){
   if(mode==='uno')unoBoard.clock(left)
   if(mode==='spy')spyClock(left)
   else if(mode==='paint')paintClock(left)
   else if(mode!=='wolves'||(g.choices.length&&g.voted==null))globalThis.gameSound?.tick(mode==='wolves'?{...g,turn:g.me}:g,Math.ceil(left/1000))
   timer.textContent=Math.ceil(left/1000)+'s'
   if(mode==='wolves'&&$('talkTime')){
     $('talkTime').textContent=timer.textContent
     $('talkTime').classList.toggle('urgent',left<=10000)
   }
   timer.className=left<=5000&&(mode==='paint'||!soloGame?.players[g.turn].bot)?'urgent':''
 }
 const paintDue=soloGame&&mode==='paint'&&!g.board.choosing&&((g.board.revealed<Math.min(2,g.board.hint.replaceAll(' ','').length-1)&&left<=g.board.seconds*1000*(2-g.board.revealed)/3)||soloGame.guessers.some(b=>b.at<=Date.now()))
 if((paintDue||!left||(g.uno?.botAt&&Date.now()+clockOffset>=g.uno.botAt))&&!busy&&!document.hidden)send('poll')
}
setInterval(updateClock,200)
setInterval(()=>{if(g&&!soloGame&&!document.hidden)send('poll')},1200)

function chooseTeams(enabled){
 teamPlayEnabled=enabled
 $('individual').setAttribute('aria-pressed',String(!enabled))
 $('teamPlay').setAttribute('aria-pressed',String(enabled))
 $('teamHint').hidden=!enabled
 selectBots(Number($('bots').value))
}
function selectBots(n){
 const teams=mode==='cats'&&teamPlayEnabled||mode==='city'&&$('cityStyle').value==='teams'
 if(teams)n=Math.max(3,n%2?n:n+1)
 if($('botLabel'))$('botLabel').textContent=teams?'Số máy':'Số đối thủ'
 if(mode!=='uno')n=Math.max(modes.min(mode)-1,Math.min(n,modes.max(mode)-1))
 $('bots').value=n
 $('botText').textContent=teams?((n+1)/2)+'v'+((n+1)/2)+' · '+n+' máy':n+' máy'
 $('botChoices').innerHTML=Array.from({length:mode==='uno'?9:modes.max(mode)-1},(_,i)=>`<button ${(teams&&(i<2||i%2)||mode!=='uno'&&i<modes.min(mode)-2)?'disabled':''} aria-pressed="${n===i+1}" onclick="selectBots(${i+1})">${i+1}</button>`).join('')
}
selectBots(3)
function readInvite(){
 if(g)return
 const code=location.hash.slice(1).toUpperCase()
 if(!/^[A-F0-9]{6}$/.test(code))return
 $('room').value=code
 globalThis.shelf?.invite(code)
}
readInvite()
globalThis.addEventListener?.('hashchange',readInvite)
async function roomRequest(action,code,extra={}){
 const r=await fetch('/api/game',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,action,code,...extra})})
 const data=await r.json()
 if(data.error)throw Error(data.error)
 return data
}
let listing=false
function roomTitle(room){
 const title=modes.names[room.mode]||'Uno FO'
 if(room.mode==='city')return title+' · '+cityRules.styles[cityRules.settings(room).style]
 return title+(room.teams?' · Đồng đội':'')
}
async function listRooms(){
 if(listing)return
 listing=true
 const list=$('roomList')
 if(!list.children.length)list.textContent='Đang tìm phòng…'
 try{
   const {rooms}=await roomRequest('list')
   list.innerHTML=rooms.length?rooms.map(r=>`<div class="roomRow"><div><b>${escapeName(r.host)}</b><small>${roomTitle(r)} · ${r.code} · ${r.count}/${modes.max(r.mode)} người</small></div><button class="create" onclick="join('${r.code}',false)">Vào →</button></div>`).join(''):'<p>Chưa có phòng công khai đang chờ. Bạn có thể tạo phòng mới hoặc nhập mã để vào phòng riêng.</p>'
 }catch(e){list.textContent=e.message}
 finally{listing=false}
}
setInterval(()=>{if($('directory').open&&!document.hidden)listRooms()},10000)
async function leaveRoom(){
 try{
   await roomRequest('leave',g.code)
   returnToLobby()
 }catch(e){$('error').textContent=e.message}
}
async function invite(share){
 const url=$('inviteLink').value
 const status=$('inviteStatus')
 try{
   if(share&&navigator.share){
     const title=roomTitle({mode,teams:g.teams,style:g.citySettings?.style})
     await navigator.share({title,text:'Vào phòng '+g.code+' chơi '+title+' cùng mình nhé!',url})
   }else{
     await navigator.clipboard.writeText(url)
     status.textContent='Đã sao chép liên kết mời.'
   }
 }catch(e){
   if(e.name==='AbortError')return
   $('inviteLink').select()
   status.textContent='Liên kết đã được chọn. Hãy sao chép để gửi cho bạn bè.'
 }
}
function showWaitingMessages(messages){
 const log=$('waitingLog')
 if(!log)return
 const last=messages.at(-1)?.seq||0
 if(last<=(log.lastSeq??-1))return
 const bottom=log.scrollHeight-log.scrollTop-log.clientHeight<32
 const mine=g.players[g.me].name
 if(!log.lastSeq)log.replaceChildren()
 if(!messages.length)log.textContent='Chào mọi người trước khi vào ván nhé!'
 for(const m of messages){
   if(m.seq<=log.lastSeq)continue
   const row=document.createElement('div')
   if(m.name===mine)row.className='ownLine'
   const name=document.createElement('b')
   name.textContent=m.name===mine?'Bạn':m.name
   row.append(name,document.createTextNode(m.text))
   log.append(row)
 }
 while(log.children.length>40)log.firstElementChild.remove()
 log.lastSeq=last
 if(bottom||messages.at(-1)?.name===mine)log.scrollTop=log.scrollHeight
}
async function postWaitingChat(event){
 event.preventDefault()
 const field=$('waitingText'),button=event.currentTarget.querySelector('button')
 const text=field.value.trim()
 if(!text||button.disabled)return
 button.disabled=true
 $('chatError').textContent=''
 try{
   const data=await roomRequest('waitingChat',g.code,{text})
   if(!field.isConnected)return
   if(field.value.trim()===text)field.value=''
   showWaitingMessages(data.waitingMessages)
   field.focus({preventScroll:true})
 }catch(e){
   if(field.isConnected)$('chatError').textContent=e.message
 }finally{button.disabled=false}
}
function waitingRoom(restart){
 return `<section class="waiting box">
 <div class="row"><button onclick="leaveRoom()">‹ Rời phòng</button><b>${g.publicRoom?'Công khai':'Riêng tư'}</b></div>
 <p>${modes.names[mode]} · Mã phòng</p><strong>${g.code}</strong>
 <input id="inviteLink" aria-label="Liên kết mời" readonly value="${location.origin}/?game=${mode}#${g.code}" onclick="this.select()">
 <div class="onlineActions"><button class="create" onclick="invite(true)">↗ Mời bạn bè</button><button onclick="invite(false)">Sao chép link</button></div>
 <div id="inviteStatus" role="status">${navigator.share?'Chọn ứng dụng để gửi lời mời.':'Sao chép liên kết để gửi qua ứng dụng nhắn tin.'}</div>
 ${g.me===0&&g.players.length<modes.max(mode)?`<section class="onlineLobby"><div class="row"><b>🟢 Đang ở sảnh</b><button onclick="refreshOnline()">Làm mới</button></div><div id="onlinePlayers">Đang tìm người chơi…</div></section>`:''}
 <h3>Người chơi · ${g.players.length}/${modes.max(mode)}</h3>
 ${g.teams?`<p>Đồng đội · ${modes.teamsReady(g)?'Hai đội đã cân bằng':'Cần hai đội bằng nhau, mỗi đội 2–5 người'}</p>
 <button class="switchTeam" onclick="send('switchTeam')">⇄ Sang đội ${modes.teamNames[1-g.players[g.me].team]}</button>`:''}
 <div class="roster">${g.players.map((p,i)=>`<div>${face(i)}${escapeName(p.name)}${i===g.me?' (bạn)':''}${i===0?' ★':''}${g.teams?teamBadge(p.team):''}</div>`).join('')}</div>
 ${mode==='city'?cityWaiting():''}
 ${mode==='paint'?artSettings():''}
 ${!g.teams&&g.citySettings?.style!=='teams'&&g.players.length+(g.config?.bots||0)<modes.min(mode)?'<p>Cần ít nhất '+modes.min(mode)+' người để bắt đầu.</p>':''}
 ${restart}</section>`
}

function closeQuickMenu(event){
 const menu=document.querySelector('nav details[open]')
 if(!menu)return
 if(event.key==='Escape'){
   menu.open=false
   menu.querySelector('summary').focus()
 }else if(!menu.contains(event.target))menu.open=false
}
document.addEventListener?.('pointerdown',closeQuickMenu)
document.addEventListener?.('focusin',closeQuickMenu)
document.addEventListener?.('keydown',event=>{
 if(event.key==='Escape')closeQuickMenu(event)
})

(function(){if(parent===window)return;const origin='https://game-shelf-brown.vercel.app';window.addEventListener('message',e=>{if(e.origin!==origin||e.source!==parent||e.data?.type!=='GAME_SHELF_PROFILE'||e.data.version!==1)return;const p=e.data.profile;if(p!==null&&typeof p?.name!=='string')return;window.gameShelfProfile=p;const field=document.getElementById('nick');if(field){field.value=p?p.name.slice(0,16):(localStorage.nick||suggestedName);field.readOnly=!!p;field.dispatchEvent(new Event('input'))} });parent.postMessage({type:'GAME_SHELF_PROFILE_REQUEST',version:1},origin)})();
