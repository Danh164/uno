const initialRules=$('rules').innerHTML
const games={
 uno:{tag:'Ghép màu, nối số, hết bài là thắng!',rules:initialRules},
 cats:{tag:'Soi ba lá, tránh bom, sống sót đến cuối!',rules:`
 <h2>🐱 Mèo Nổ</h2><p>2–10 người · 20 giây mỗi lượt</p>
 <h3>Một chồng bài chung</h3>
 <p>Mỗi người nhận 1 lá Gỡ bom và 7 lá hành động ngẫu nhiên. Số bom bằng số người trừ một. Chơi cá nhân, người sống sót cuối cùng thắng.</p>
 <p>Đồng đội gồm hai đội Xanh và Cam, mỗi đội 2–5 người. Đổi đội trong phòng chờ trước khi bắt đầu. Khi đối phương bị loại hết, mọi thành viên đội thắng đều nhận sao. Bài và kết quả soi vẫn là bí mật riêng.</p>

 <p>Đánh tùy ý rồi rút một lá để hết lượt. Hết giờ sẽ tự rút. Bài rút thường chỉ mình bạn thấy.</p>
 <p>Soi bài cho bạn xem tối đa 3 lá đầu theo thứ tự. Xáo bài trộn lại chồng rút và xóa kết quả soi.</p>
 <p>Bỏ lượt kết thúc lượt mà không rút. Đảo chiều cũng bỏ lượt và đổi hướng chơi. Rút đáy lấy lá cuối thay cho lá đầu rồi kết thúc lượt.</p>
 <h3>Khi trúng bom</h3>
 <p>Bạn tự dùng 1 lá Gỡ bom nếu có và được 20 giây để bí mật đặt lại bom. Vị trí 1 là lá rút tiếp theo. Hết giờ, máy chọn ngẫu nhiên. Nếu không có Gỡ bom, bạn bị loại cùng quả bom đó.</p>`},
 wolves:{tag:'Giữ kín vai trò, tìm sói trước bình minh.',rules:`
 <h2>🌙 Ma Sói</h2><p>5–10 người · Từ 7 người có 2 sói.</p>
 <h3>Ban đêm · 25 giây</h3><p>🐺 Sói chọn nạn nhân. 🔮 Tiên tri soi một người. 🛡️ Bảo vệ cứu một người, không bảo vệ cùng người hai đêm liền. 🌾 Dân làng ngủ. Sói còn sống có kênh chat riêng trong đêm khi chơi online.</p>
 <h3>Ban ngày · 60 giây</h3><p>Thảo luận và bỏ phiếu loại một người. Chọn một ghế, kiểm tra tên rồi xác nhận. Bạn có thể đổi mục tiêu trước khi chốt phiếu một lần. Hòa phiếu thì không ai bị loại. Hết giờ người chưa chọn sẽ bỏ phiếu trắng. Khi tất cả đã chọn, trò chơi chuyển giai đoạn.</p>
 <p>Phe dân thắng khi hết sói. Phe sói thắng khi số sói bằng hoặc nhiều hơn số người còn lại.</p>`}
}
function selectMode(key){
 if(!Object.hasOwn(games,key))key='uno'
 mode=key
 const data=games[key]
 document.body.dataset.game=key
 document.title=modes.names[key]+' · Board Game'
 document.querySelector('.choice h2').textContent=modes.names[key]
 document.querySelector('.choice p').textContent=data.tag
 $('rules').innerHTML=data.rules
 document.querySelectorAll('.gameTabs button').forEach((btn,i)=>btn.setAttribute('aria-pressed',Object.keys(games)[i]===key))
 selectBots(Number($('bots').value))
}
const requestedGame=new URLSearchParams(location.search).get('game')
selectMode(requestedGame||'uno')
if(!requestedGame||!Object.hasOwn(games,requestedGame))document.title='Board Game'

function wolfAction(action,data){
 return send(action,{day:g.day,phase:g.phase,round:g.round,...data})
}
function chat(event){
 event.preventDefault()
 const text=$('chatText').value.trim()
 if(text){
   $('chatText').value=''
   wolfAction('chat',{text})
 }
}
let unreadWolf=0
function openWolfChat(){
 const box=$('wolfChat')
 unreadWolf=0
 $('chatBadge').textContent=''
 box.showModal()
 $('chatLog').scrollTop=$('chatLog').scrollHeight
}
function syncWolfChat(available,changed){
 let box=$('wolfChat')
 if(changed||!available){
   box?.close()
   box?.remove()
   box=null
   unreadWolf=0
 }
 if(!available)return
 const night=g.phase==='night',me=g.players[g.me]
 if(!box){
   box=document.createElement('dialog')
   box.id='wolfChat'
   box.setAttribute('aria-labelledby','chatHeading')
   box.innerHTML=`<div class="talkHead"><b id="chatHeading">${night?'Bầy sói · Kênh riêng':'Thảo luận làng'}</b>
     <strong id="talkTime"></strong><button aria-label="Đóng thảo luận" onclick="$('wolfChat').close()">×</button></div>
     <p>${night?'Chỉ sói còn sống đọc được tin trong đêm này.':'Tin nhắn công khai cho cả làng.'}${soloGame?' Máy trả lời theo mẫu.':''}</p>
     <div id="chatLog" role="log"></div>
     ${me.out?'<p>Bạn đang theo dõi, chỉ có thể đọc tin.</p>':`<form onsubmit="chat(event)"><input id="chatText" aria-label="Tin nhắn" placeholder="${night?'Nhắn cho bầy sói…':'Nhắn cho cả làng…'}" maxlength="160" autocomplete="off"><button>Gửi</button></form>`}
     <button id="backToVote" onclick="$('wolfChat').close()"></button>`
   document.body.append(box)
 }
 const messages=g.messages||[],log=$('chatLog')
 const nearEnd=log.scrollHeight-log.scrollTop-log.clientHeight<25
 const last=messages.findLastIndex(m=>m.seq!=null&&m.seq===box.lastSeq)
 const fresh=messages.slice(last+1)
 if(!box.open)unreadWolf+=fresh.filter(m=>m.i!==g.me).length
 box.lastSeq=messages.at(-1)?.seq
 if(changed||fresh.length){
   log.innerHTML=messages.map(m=>`<div class="${m.i===g.me?'myMsg':''}"><b>#${m.i+1} ${escapeName(g.players[m.i].name)}</b><span>${escapeName(m.text)}</span></div>`).join('')||'<p>Chưa có tin nhắn. Hãy mở lời trước!</p>'
   if(nearEnd||messages.at(-1)?.i===g.me)log.scrollTop=log.scrollHeight
 }
 $('chatBadge').textContent=unreadWolf||''
 $('backToVote').textContent=me.out||g.voted!=null?'Trở lại bàn chơi':night?'Trở lại chọn nạn nhân':'Trở lại bỏ phiếu'
 if(changed)openWolfChat()
}
function updateWolfTask(){
 const chosen=wolfTarget!=null
 $('taskStep').textContent=chosen?'2/2 · Xác nhận lựa chọn':'1/2 · '+wolfVerb()
 $('taskHint').textContent=chosen?'Đã chọn ghế '+(wolfTarget+1)+' · '+g.players[wolfTarget].name+'. Chạm ghế khác để đổi.':$('taskHint').dataset.prompt
 $('lockVote').disabled=!chosen
 $('lockVote').textContent=chosen?'Xác nhận · '+wolfVerb()+' '+g.players[wolfTarget].name:'Chọn một ghế sáng bên dưới'
}
let wolfTarget, wolfScene
function wolfLandscape(){
 const houses=Array.from({length:13},(_,i)=>{
   const x=i*79-14,y=127-(i*29%35)
   return `<g transform="translate(${x} ${y})"><path fill="#242039" d="M0 70V0L31-31 62 0V70Z"/>
   <path fill="#14172e" d="M-9 4L31-37 72 4H63L31-24 0 4ZM45-17V-34H53V-9Z"/>
   <path fill="var(--windows)" d="M23 6h6v9h-6zm9 0h6v9h-6zM8 25h9v12H8zm36 0h9v12h-9z"/></g>`
 }).join('')
 const trees=Array.from({length:42},(_,i)=>`<path transform="translate(${i*24} 177) scale(${.38+i*31%60/100})" d="M0-110L-20-60H-12L-29-27H-18L-36 0H36L18-27H29L12-60H20Z"/>`).join('')
 return `<svg class="vale" viewBox="0 0 960 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <circle cx="696" cy="62" r="59" fill="#fff6b521"/><circle cx="696" cy="62" r="39" fill="var(--moon)"/>
 <path fill="#443867" opacity=".7" d="M0 76L88 23 196 93 255 49 362 116 523 47 606 102 747 62 796 86 891 24 960 76V180H0Z"/>
 <g fill="#202043">${trees}</g>${houses}
 <g fill="#10152b" transform="translate(-25 48)">${trees}</g></svg>`
}
function wolfPortrait(i){
 const color=['#f58670','#69cfbb','#b191f4','#ffbf64','#81bcff','#ff89ba','#86d584','#dc9269','#b9a7ff','#eddd91'][i]
 return `<svg class="hood" viewBox="0 0 80 80" aria-hidden="true">
 <path fill="${color}" stroke="#110e23" stroke-width="3" d="M4 79Q6 65 19 60Q3 48 19 22L40 3 61 22Q77 48 61 60Q74 65 76 79Z"/>
 <path fill="#100f25" d="M40 19Q-1 55 40 62Q81 55 40 19"/>
 <path fill="#fff4bc" d="M25 39Q29 38 35 44Q28 52 25 39M55 39Q51 38 45 44Q52 52 55 39"/>
 <path fill="#231535" opacity=".45" d="M40 4L61 22Q77 48 61 60L40 68Z"/>
 <path fill="#ffe497" d="M40 60L45 67 40 74 35 67Z"/></svg>`
}
function markWolf(i){
 wolfTarget=i===wolfTarget?null:i
 document.querySelectorAll('.village .villager').forEach((el,j)=>el.setAttribute('aria-pressed',String(j===wolfTarget)))
 updateWolfTask()
}
function wolfVerb(){
 return g.phase==='day'?'Bỏ phiếu loại':({wolf:'Tấn công',seer:'Soi',guard:'Bảo vệ'})[g.players[g.me].role]
}
function renderExtra(restart){
 if(g.mode==='cats')return renderCats(restart)
 const night=g.phase==='night',me=g.players[g.me],alive=g.players.filter(p=>!p.out).length
 const scene=[g.round,g.day,g.phase,g.winner].join('/')
 const changed=scene!==wolfScene
 if(changed||g.voted!=null)wolfTarget=null
 wolfScene=scene
 const historyOpen=changed?undefined:$('table').querySelector('details')?.open
 const canAct=!g.winner&&g.choices.length>0&&g.voted==null
 const prompts={wolf:'Cùng bầy chọn một nạn nhân.',seer:'Soi một người để biết họ thuộc phe nào.',guard:'Bảo vệ một người. Không chọn cùng người hai đêm liên tiếp.',villager:'Bạn đang ngủ. Hãy chờ bình minh.'}
 const hint=me.out?'Bạn đã bị loại · Đang theo dõi':g.voted!=null?'Đã chốt · '+escapeName(g.players[g.voted].name):night?prompts[me.role]:'Chọn người bạn nghi là sói rồi xác nhận.'
 const people=g.players.map((p,i)=>{
   const intel=g.memo.find(m=>m.seat===i)
   const label=modes.roles[p.role]||(intel?(intel.wolf?'Phe sói':'Phe dân'):'Chưa rõ vai')
   return `<button class="villager ${p.out?'out':''}" aria-pressed="${(wolfTarget??g.voted)===i}"
   ${canAct&&g.choices.includes(i)?`onclick="markWolf(${i})"`:'disabled'}>
   <em>${i+1}</em>${wolfPortrait(i)}<div><b>${escapeName(p.name)}${i===g.me?' (bạn)':''}</b>
   <small>${p.out?'Đã loại · ':''}${label}${g.winner?' · ★ '+p.wins:''}</small></div></button>`
 }).join('')
 const room=!g.winner&&(!night||me.role==='wolf'&&!me.out&&g.players.some((p,i)=>i!==g.me&&!p.out&&p.role==='wolf'))
 const state=me.out?'Đang theo dõi':g.voted!=null?'✓ Đã xác nhận':'Chờ trời sáng'
 $('table').innerHTML=`<article class="extra village ${g.phase} ${changed?'dawn':''}">
 <div class="valeHeader">${wolfLandscape()}
 <div class="row"><button onclick="returnToLobby()">‹ Về sảnh</button><b>${night?'Đêm':'Ngày'} ${g.day}</b>
 ${g.winner?'🏆':'<strong id="timer"></strong>'}</div>
 <div class="valeNews" role="status">${escapeName(g.note)}</div></div>
 ${g.winner?`<div class="finish"><h2>${escapeName(g.winner)} thắng!</h2>${restart}</div>`:`
 <div class="wolfMission ${canAct?'mustAct':''}"><b>${modes.roles[me.role]}</b>
 <div role="status"><strong id="taskStep">${state}</strong><div id="taskHint">${hint}</div></div>
 ${room?`<button id="openTalk" onclick="openWolfChat()">💬 ${night?'Chat phe sói':'Thảo luận'} <span id="chatBadge"></span></button>`:''}</div>`}
 <div class="villageBody"><section>
 <div class="census"><b>Dân số · ${alive}/${g.players.length}</b><span>${g.winner?'Lộ diện':night?'Hành động bí mật':g.voteCount+' phiếu đã chốt'}</span></div>
 ${canAct?`<button id="lockVote" class="gold" disabled onclick="wolfAction('vote',{target:wolfTarget})"></button>`:''}
 <div class="people">${people}</div>
 </section><aside>
 ${room?`<button class="talkPreview" onclick="openWolfChat()"><b>${night?'Kênh riêng · Phe sói':'Thảo luận làng'} ↗</b>
 <span>${g.messages.length?escapeName(g.players[g.messages.at(-1).i].name+' · '+g.messages.at(-1).text):'Mở hộp thoại để trao đổi'}</span></button>`:''}
 <details ${(historyOpen??!room)?'open':''}><summary>Nhật ký ván chơi</summary>${g.events.map(e=>'<p>'+escapeName(e)+'</p>').join('')}</details>
 </aside></div></article>`
 if(canAct){
   $('taskHint').dataset.prompt=$('taskHint').textContent
   updateWolfTask()
 }
 syncWolfChat(room,changed)
 globalThis.gameSound?.extra(g)
 updateClock()
}
