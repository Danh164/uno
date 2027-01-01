const $=id=>document.getElementById(id)
let teamPlayEnabled=false
let mode='uno',g,soloGame,busy=false,queuedInput
const id=sessionStorage.player ||= Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')
const colors=['Đỏ','Lam','Vàng','Lục']
let selected,clockOffset=0
function play(index){
 if(gameEngine.rank(g.hand[index])===9&&g.hand.length>1){
   selected=index
   $('palette').showModal()
 }else send('play',{index})
}
function choose(color){
 $('palette').close()
 send('play',{index:selected,color})
}
function card(c,i,angle){
 const label=[0,1,2,3,4,5,6,7,8,9,'⊘','+2','⇄','+4'][gameEngine.rank(c)]
 const color=['#ec4b50','#377aed','#e9a213','#13ae7f'][gameEngine.suit(c)]
 const wild=gameEngine.rank(c)===13
 const reverseIcon='<svg class="reverseIcon" viewBox="0 0 48 48" aria-hidden="true"><path d="M6 16H41L30 6M42 32H7L18 42" stroke="#201237" stroke-width="9"/><path d="M6 16H41L30 6M42 32H7L18 42" stroke="white" stroke-width="5"/></svg>'
 const center=gameEngine.rank(c)===12?reverseIcon:wild?'<span class="quad" aria-hidden="true"><i></i><i></i><i></i><i></i></span>':label
 const can=i!=null&&!g.winner&&g.turn===g.me&&gameEngine.playable(g,g.hand,i)
 return '<button class="card '+(wild?'wild':'')+'" aria-label="'+(wild?'Đổi màu':colors[gameEngine.suit(c)])+' '+label+'" style="--color:'+(color||'#271949')+';--angle:'+angle+'deg;'+(i==null?'opacity:1':'')+'" '+(can?'onclick="play('+i+')"':'disabled')+'><small>'+label+'</small>'+center+'<em>'+(['↻','','','','','','','','','✦','⊘','+2','⇄','+4'][gameEngine.rank(c)]||label)+'</em></button>'
}
const suggestedName=sessionStorage.suggestedName ||= gameEngine.randomName()
$('nick').value=localStorage.nick?.trim()||suggestedName
function playerName(){
 return $('nick').value.trim()||sessionStorage.suggestedName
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
 localStorage.nick=name===sessionStorage.suggestedName?'':name
 send('join',{code,solo,mode,...(mode==='city'?{style:$('cityStyle').value,difficulty:$('cityDifficulty').value}:{}),teams:mode==='cats'&&teamPlayEnabled,publicRoom:!!$('listed').checked,bots:Number($('bots').value),name})
}
async function send(action,data={}){
 if(busy){
   if(mode==='paint'&&['guess','paintHint','paintNext','chooseWord','ink','react'].includes(action))return queuePaint(action,data)
   if((mode==='city'&&g&&action!=='poll'&&action!=='join')||['color','uno','catch','vote','draw','tool','place','switchTeam','chat','roll','move','buy','pass','release','bail','bid','withdraw','hint','paintSettings','accuse','discuss','question'].includes(action))queuedInput={version:g.version,action,data}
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
   g=mode!=='uno'?modes.view(soloGame,0):{...soloGame,me:0,hand:soloGame.players[0].cards,
      players:soloGame.players.map(p=>({name:p.name,count:p.cards.length,wins:p.wins||0}))}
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
function seat(i,position){
 const p=g.players[i]
 const active=!g.winner&&g.turn===i
 const backs=Array.from({length:Math.min(10,p.count)},(_,j)=>`<i style="--r:${(j-(Math.min(10,p.count)-1)/2)*3}deg">✦</i>`).join('')
 return `<div class="seat ${position} ${active?'lit':g.last===i?'previous':''}"><div class="badge" data-seat="${i}" ${active?'aria-current="true"':''}>${active?'<strong class="turnFlag">'+(i===g.me?'Lượt bạn':'Đang đi')+'</strong>':''}${face(i)}<div><b>${escapeName(p.name)}</b><span>${p.count} lá　★ ${p.wins||0}</span></div></div>${position==='self'?'':'<div class="backs" aria-hidden="true">'+backs+'</div>'}</div>`
}
function scenery(){
 return '<div class="sky" aria-hidden="true">'+Array.from({length:42},(_,i)=>`<i style="left:${i*47%101}%;top:${i*73%99}%;--d:-${i%11}s;--size:${3+i%6*3}px"></i>`).join('')+
 Array.from({length:16},(_,i)=>`<b style="left:${i%2?95-i%7:i%7}%;top:${(i*37)%100}%;--size:${42+i%5*16}px"></b>`).join('')+'</div>'
}
function unoButton(){
 if(!g.uno)return ''
 const target=g.uno.seat
 const mine=target===g.me
 const label=mine?'<b>BÁO UNO!</b><span>Còn 1 lá'+(g.uno.botAt?' · <time id="unoTime">3s</time>':'')+'</span>':'Bắt UNO · '+escapeName(g.players[target].name)
 return `<button class="unoCall ${mine?'announceUno':''}" onclick="send('${mine?'uno':'catch'}',{target:${target}})">${label}</button>`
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
 const bar=`<div class="toolbar"><button onclick="returnToLobby()">‹ Về sảnh</button><b>${soloGame?'Đấu máy':'Phòng '+g.code}</b></div>`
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
 const n=g.players.length
 const positions=[[],['north'],['west','east'],['west','north','east'],['west','nw','ne','east'],['west','nw','north','ne','east'],
 ['left2','left1','nw','ne','right1','right2'],
 ['left2','left1','nw','north','ne','right1','right2'],
 ['left3','left2','left1','nw','ne','right1','right2','right3'],
 ['left3','left2','left1','nw','north','ne','right1','right2','right3']][n-1]
 const historyOpen=$('table').querySelector?.('details')?.open
 const rankOpen=$('table').querySelector?.('.ranking')?.open
 const alreadyPlayed=g.effects?.at(-1)?.rank===13&&g.effects.at(-1).seq===g.version&&shownVersion===g.version-1&&$('table').querySelector?.('.pickFour, .waitingColor')
 if($('palette').open)$('palette').close()
 const next=escapeName(g.players[gameEngine.next(g)].name)
 const myUno=g.uno?.seat===g.me
 const mine=g.turn===g.me
 const mustDraw=!g.choosing&&mine&&!g.winner&&!g.hand.some((c,i)=>gameEngine.playable(g,g.hand,i))
 const current=escapeName(g.players[g.turn].name)
 const hint=g.choosing?'Chọn màu':mustDraw?'Rút 1 lá':g.drawn?'Đánh hoặc giữ':''
 const turn=mine?'LƯỢT BẠN'+(hint?' · '+hint:'!'):g.choosing?current+' đang chọn màu':'Lượt của '+current
 const color=gameEngine.suit(g.top)
 const cards=g.hand.map((c,i)=>{
   const offset=(i-(g.hand.length-1)/2)/Math.max(1,g.hand.length-1)
   return card(c,i,offset*18).replace('style="','style="--lift:'+Math.round(offset*offset*50)+'px;')
 }).join('')
 $('table').innerHTML=`<div class="arena ${mine&&!g.winner?'myturn':''} ${n>6?'crowded':''}" data-n="${g.players.length}">
 ${scenery()}<div class="rink"></div>
 <svg class="orbit" viewBox="-250 -130 500 260" aria-hidden="true">
   <defs>
     <linearGradient id="trail" x1="0" x2="1">
       <stop stop-color="#fff5bd" stop-opacity=".05"/>
       <stop offset=".65" stop-color="#ffdf77"/>
       <stop offset="1" stop-color="#ffffe7"/>
     </linearGradient>
     <g id="turnArrow">
       <path fill="url(#trail)" d="M-210 -37 C-170 -260 102 -277 189 -126 L202 -143 Q207 -149 208 -140 L213 -64 Q213 -56 207 -60 L150 -90 Q144 -94 151 -97 L168 -103 C89 -254 -166 -238 -210 -37Z"/>
       <path fill="none" stroke="#fffde6" stroke-width="2.5" stroke-linecap="round" d="M-77 -202 Q78 -257 181 -124" opacity=".65"/>
     </g>
   </defs>
   <g transform="scale(1 .48)">
     <g class="sweep"><use href="#turnArrow"/><use href="#turnArrow" transform="rotate(180)"/></g>
   </g>
 </svg>
 ${bar}${positions.map((pos,j)=>seat((g.me+j+1)%g.players.length,pos)).join('')}
 <div class="centerpile ${g.choosing?'waitingColor':''}"><div class="pile">${card(g.top)}</div>
 <button class="stock ${mustDraw?'required':''}" onclick="send('play',{index:-1})" ${g.winner||g.choosing||!mine?'disabled':''}><i>✦</i>${g.drawn?'Giữ bài':'Rút bài'}</button></div>
 ${g.uno&&!myUno?unoButton():'<div class="trace">'+escapeName(g.note)+(g.winner||g.choosing?'':' → '+escapeName(g.players[g.turn].name))+'</div>'}
 <div class="status" aria-live="polite"><b>${g.winner?'🏆 '+escapeName(g.winner)+' thắng!':turn}</b>
 ${g.winner?restart:`<span data-c="${color}">${g.choosing?'+4':'● '+colors[color]}</span><strong id="timer"></strong>`}</div>
 ${g.choosing&&mine?`<div class="pickFour" role="group" aria-label="Chọn màu tiếp theo">${colors.map((label,i)=>`<button onclick="send('color',{color:${i}})">${label}</button>`).join('')}</div>`:g.winner||g.choosing?'':'<div class="order">'+(g.direction===-1?'↺ Ngược chiều':'↻ Thuận chiều')+' · Tiếp theo '+next+'</div>'}
 ${seat(g.me,'self')}
 <div id="hand" style="--count:${Math.max(1,g.hand.length-1)}">${cards}${myUno?unoButton():''}</div>
 ${g.winner?endScreen(restart):''}
 <details ${historyOpen?'open':''}><summary onclick="this.parentElement.nextElementSibling.open=false">Nhật ký</summary>${(g.events?.length?g.events.slice().reverse():[g.note]).map(escapeName).join('<br>')}</details>
 <details class="ranking" ${rankOpen?'open':''} ontoggle="if(this.open)this.previousElementSibling.open=false"><summary>🏆 Xếp hạng</summary>${ranking()}</details></div>`
 globalThis.gameSound?.turn(g)
 showEffects()
 const latest=g.effects?.at(-1)
 if(!alreadyPlayed&&!(latest?.kind&&latest.seq===g.version))animateMove()
 updateClock()
}
function ranking(){
 const rows=g.players.map((p,i)=>({...p,i})).sort((a,b)=>b.wins-a.wins)
 let rank=1
 return `<section class="standings"><h3>Xếp hạng trong phòng</h3>
 <div class="rankRow"><span>#</span><span>Người chơi</span><span>Lá</span><span>Thắng</span></div>
 ${rows.map((p,i)=>{
   if(i&&rows[i-1].wins!==p.wins)rank=i+1
   return `<div class="rankRow ${p.i===g.me?'personal':''}"><b>${rank}</b><span>${escapeName(p.name)}${p.i===g.me?' (bạn)':''}</span><span>${p.count}</span><b>${p.wins} ★</b></div>`
 }).join('')}</section>`
}
function endScreen(restart){
 const won=g.winner===g.players[g.me].name
 const confetti=Array.from({length:48},(_,i)=>`<i style="left:${i*37%100}%;--delay:${(i%9)/9}s;background:hsl(${i*53} 95% 65%)"></i>`).join('')
 return `<section class="results" role="dialog" aria-label="Kết quả ván chơi">${confetti}
 <article><div class="cup">🏆</div><h2>${won?'Bạn thắng rồi!':escapeName(g.winner)+' thắng!'}</h2>
 <p>${escapeName(g.note)}</p>
 ${ranking()}
 ${restart} <button onclick="returnToLobby()">Về sảnh</button></article></section>`
}
function animateMove(){
 if((g.lastCard==null&&!g.didDraw)||g.last==null||!document.querySelector||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const source=document.querySelector('[data-seat="'+g.last+'"]')
 const draw=g.lastCard==null
 const target=document.querySelector(draw?'.stock':'.pile .card')
 const from=source.getBoundingClientRect(),to=target.getBoundingClientRect()
 const x=from.left+from.width/2-to.left-to.width/2
 const y=from.top+from.height/2-to.top-to.height/2
 const ghost=target.cloneNode(true)
 ghost.setAttribute('aria-hidden','true')
 ghost.removeAttribute('onclick')
 Object.assign(ghost.style,{position:'fixed',left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px',fontSize:getComputedStyle(target).fontSize,pointerEvents:'none',zIndex:8,margin:0})
 document.body.append(ghost)
 const frames=[{transform:'translate('+x+'px,'+y+'px) scale(.3) rotate(-38deg)',opacity:0.5},{transform:'scale(1) rotate(8deg)',opacity:1}]
 const flight=ghost.animate(draw?frames.reverse():frames,{duration:430,easing:'ease-in-out'})
 flight.onfinish=()=>ghost.remove()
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

// A poll may cover several actions. Replay the unseen events once, in order.
let shownVersion=0
function showEffects(){
 if(!document.querySelector)return
 const pending=(g.effects||[]).filter(e=>e.seq>shownVersion)
 shownVersion=g.version
 paintDirection(pending.some(e=>e.rank===12))
 if(!g.lastCard&&g.last==null)document.querySelectorAll('.fxNotice,.fxBack').forEach(el=>el.remove())
 for(const e of pending){
   const caught=e.kind==='caught'
   const penalty=caught||e.rank===11||e.rank===13
   const seat=penalty||e.rank===10?e.target:e.source
   const name=seat===g.me?'Bạn':g.players[seat].name
   const badge=document.querySelector('[data-seat="'+seat+'"]')
   const notice=document.createElement('div')
   notice.className='fxNotice'+(penalty?' penalty':'')
   notice.setAttribute('role','status')
   const label={0:'⟳ Đánh tiếp',9:'✦ Chọn '+colors[e.color],10:'⊘ Mất lượt',12:e.direction===1?'↻ Đảo chiều':'↺ Đảo chiều'}[e.rank]
   notice.textContent=caught?name+' bị bắt UNO · +1 lá':e.kind==='called'?name+' báo UNO!':penalty?name+'  +'+e.count+' lá · '+e.before+' → '+e.after+' · Mất lượt':name+' · '+label
   let tray=$('fxTray')
   if(!tray){
     tray=document.createElement('div')
     tray.id='fxTray'
     document.body.append(tray)
   }
   tray.append(notice)
   setTimeout(()=>notice.remove(),penalty?2400:1400)
   if(e.rank===10||e.rank===11||e.rank===13){
     badge.classList.add('blockedSeat')
     setTimeout(()=>badge.classList.remove('blockedSeat'),1350)
   }
   if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)continue
   badge.animate([{filter:'brightness(1)'},{filter:'brightness(1.8)',transform:'scale(1.1)'},{filter:'brightness(1)'}],{delay:300,duration:600})
   if(!penalty)continue
   const start=document.querySelector('.centerpile .stock').getBoundingClientRect()
   const end=badge.getBoundingClientRect()
   for(let j=0;j<e.count;j++){
     const tile=document.createElement('i')
     tile.className='fxBack'
     tile.textContent='✦'
     tile.setAttribute('aria-hidden','true')
     document.body.append(tile)
     const x=start.x+start.width/2-17,y=start.y+start.height/2-25
     const tx=end.x+end.width/2-17,ty=end.y+end.height/2-25
     const flight=tile.animate([
       {transform:'translate('+x+'px,'+y+'px) rotate(-15deg)',opacity:1},
       {transform:'translate('+((x+tx)/2)+'px,'+((y+ty)/2-40)+'px) rotate(25deg) scale(1.3)',opacity:1},
       {transform:'translate('+tx+'px,'+ty+'px) scale(.55)',opacity:.45}
     ],{delay:320+j*165,duration:500,easing:'ease-in-out'})
     flight.onfinish=()=>tile.remove()
   }
 }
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

// Keep the same animation clock if a new room snapshot rebuilds the board.
let sweepFrame, reversalStart
function paintDirection(changed){
 const orbit=document.querySelector('.orbit')
 const arrows=orbit.querySelector('.sweep')
 const direction=g.direction===-1?-1:1
 cancelAnimationFrame(sweepFrame)
 if(changed)reversalStart=performance.now()
 if(g.last==null||matchMedia('(prefers-reduced-motion: reduce)').matches)reversalStart=null
 const smooth=x=>x*x*(3-2*x)
 function drawFrame(now){
   const t=reversalStart==null?1:Math.min(1,Math.max(0,(now-reversalStart)/1180))
   if(t===1){
     arrows.setAttribute('transform','scale('+direction+' 1)')
     arrows.setAttribute('opacity','.82')
     orbit.classList.remove('spinTurn')
     reversalStart=null
     return
   }
   orbit.classList.add('spinTurn')
   // Coast in the old direction, then turn back while the arrows are dim.
   const braking=t<.22
   const u=braking?t/.22:(t-.22)/.78
   const phase=braking?16*(1-(1-u)**2):-16+196*(1-(1-u)**3*(1+3*u))
   const sign=braking?-direction:direction
   const light=braking?1-smooth(u):smooth(Math.min(1,u*4))
   arrows.setAttribute('transform','scale('+sign+' 1) rotate('+phase+')')
   arrows.setAttribute('opacity',light*(.82+.18*Math.sin(t*Math.PI)))
   sweepFrame=requestAnimationFrame(drawFrame)
 }
 drawFrame(performance.now())
}

