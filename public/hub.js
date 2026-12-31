const initialRules=$('rules').innerHTML
const initialFan=$('fan').innerHTML
const games={
 uno:{fan:initialFan,tag:'Ghép màu, nối số, hết bài là thắng!',rules:initialRules},
 cats:{fan:'🐱',tag:'Hai chồng bài, một đàn mèo săn cá.',rules:`
 <h2>🐱 Mèo Nổ</h2><p>2–10 người · 20 giây mỗi lượt</p>
 <h3>Rút một lá bên trái hoặc phải</h3>
 <p>Ai sống sót cuối cùng sẽ thắng. Nếu hết bài, mèo còn sống có nhiều cá nhất thắng. Bằng điểm thì cùng thắng.</p>
 <p>🐟 Cứ 3 cá bạn nhận một khiên. Bom phá một khiên, nếu không còn khiên bạn bị loại.</p>
 <p>🔦 Soi hai lá trên cùng rồi quyết định. 🔀 Đổi vị trí hai lá trên cùng. Mỗi dụng cụ dùng một lần trước khi rút. Hết giờ, máy tự rút.</p>`},
 wolves:{fan:'🐺',tag:'Giữ kín vai trò, tìm sói trước bình minh.',rules:`
 <h2>🌙 Ma Sói</h2><p>5–10 người · Từ 7 người có 2 sói.</p>
 <h3>Ban đêm · 25 giây</h3><p>🐺 Sói chọn nạn nhân. 🔮 Tiên tri soi một người. 🛡️ Bảo vệ cứu một người, không bảo vệ cùng người hai đêm liền. 🌾 Dân làng ngủ.</p>
 <h3>Ban ngày · 60 giây</h3><p>Thảo luận và bỏ phiếu loại một người. Mỗi người chốt phiếu một lần. Hòa phiếu thì không ai bị loại. Hết giờ người chưa chọn sẽ bỏ phiếu trắng. Khi tất cả đã chọn, trò chơi chuyển giai đoạn.</p>
 <p>Phe dân thắng khi hết sói. Phe sói thắng khi số sói bằng hoặc nhiều hơn số người còn lại.</p>`}
}
function selectMode(key){
 mode=key
 const data=games[key]
 document.body.dataset.game=key
 document.title=key==='uno'?'Uno FO':modes.names[key]+' · Uno FO'
 document.querySelector('.hero h1').textContent=modes.names[key]
 document.querySelector('.hero p').textContent=data.tag
 $('rules').innerHTML=data.rules
 $('fan').innerHTML=key==='uno'?data.fan:'<div class="mascot">'+data.fan+'</div>'
 document.querySelectorAll('.gameTabs button').forEach((btn,i)=>btn.setAttribute('aria-pressed',Object.keys(games)[i]===key))
 selectBots(Number($('bots').value))
}
selectMode('uno')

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
function wolfPanel(){
 const me=g.players[g.me],night=g.phase==='night'
 const prompt={wolf:'Chọn người để tấn công',guard:'Chọn người để bảo vệ',seer:'Chọn người để soi',villager:'Dân làng đang ngủ'}
 const hint=me.out?'Bạn đã bị loại · Đang theo dõi':g.voted!=null?'Đã chọn '+escapeName(g.players[g.voted].name):night?prompt[me.role]:'Chọn một người để bỏ phiếu loại'
 const intel=g.memo||[]
 const messages=(g.messages||[]).map(m=>'<div><b>'+escapeName(g.players[m.i].name)+'</b> '+escapeName(m.text)+'</div>').join('')
 return `<div class="roleChip">Vai của bạn · ${modes.roles[me.role]}</div>
 ${intel.length?'<p class="intel">'+intel.map(m=>escapeName(g.players[m.seat].name)+(m.wolf?' là sói':' thuộc phe dân')).join(' · ')+'</p>':''}
 ${!night&&!g.winner&&!soloGame?`<section class="chat"><div id="chatLog">${messages||'Thảo luận với dân làng trước khi bỏ phiếu.'}</div>
 ${me.out?'':'<form onsubmit="chat(event)"><input id="chatText" placeholder="Nhắn cho cả làng…" maxlength="160" autocomplete="off"><button>Gửi</button></form>'}</section>`:''}
 ${g.winner?'':'<h3>'+hint+'</h3>'}`
}
function catPanel(){
 const mine=g.turn===g.me&&!g.winner
 const tools=['scan','swap'].map(k=>{
   const count=g.hand.filter(item=>item===k).length
   return `<button onclick="send('tool',{tool:'${k}'})" ${mine&&count&&(k!=='swap'||g.piles.every(Boolean))?'':'disabled'}>${modes.items[k]} ×${count}</button>`
 }).join('')
 return `<h3>${mine?'Lượt bạn · Chọn chồng để rút':'Lượt của '+escapeName(g.players[g.turn].name)}</h3>
 <div class="lanes">${g.piles.map((count,i)=>`<button onclick="send('draw',{lane:${i}})" ${mine&&count?'':'disabled'}>
 <strong>${count?(g.memo[i]==='bomb'?'💣':modes.items[g.memo[i]]?.split(' ')[0]||'🐾'):'–'}</strong>
 ${i?'Phải':'Trái'} · ${count} lá</button>`).join('')}</div>
 <div class="tools"><span>🛡️ ×${g.hand.filter(k=>k==='shield').length}</span>${tools}</div>`
}
function renderExtra(restart){
 const cats=g.mode==='cats'
 const title=cats?'🐱 Mèo Nổ':(g.phase==='day'?'☀️ Ngày ':'🌙 Đêm ')+g.day
 const input=$('chatText')
 const focused=input&&document.activeElement===input
 const historyOpen=$('table').querySelector('details')?.open
 const scroll=$('chatLog')?.scrollTop
 const players=g.players.map((p,i)=>{
   const selectable=!cats&&g.choices.includes(i)&&g.voted==null
   const label=cats?'🐟 '+p.fish:modes.roles[p.role]||'Chưa rõ vai'
   return `<button class="villager ${p.out?'out':''} ${cats&&g.turn===i?'playing':''}" ${selectable?'onclick="wolfAction(\'vote\',{target:'+i+'})"':'disabled'}>
     ${face(i)}<div><b>${escapeName(p.name)}${g.me===i?' (bạn)':''}</b><small>${p.out?'☠ ':''}${label} · ★ ${p.wins}</small></div>
   </button>`
 }).join('')
 $('table').innerHTML=`<article class="extra ${cats?'cats':g.phase}">
 <div class="row"><button onclick="location.href=location.pathname">‹ Về sảnh</button><b>${title}</b>${g.winner?'🏆':'<strong id="timer"></strong>'}</div>
 <p class="story" aria-live="polite">${escapeName(g.note)}</p>
 ${g.winner?'<div class="finish"><h2>🏆 '+escapeName(g.winner)+' thắng!</h2>'+restart+'</div>':''}
 ${cats?(g.winner?'':catPanel()):wolfPanel()}
 <section class="people">${players}</section>
 <details ${historyOpen?'open':''}><summary>Nhật ký ván chơi</summary>${g.events.map(escapeName).join('<br>')}</details></article>`
 if($('chatText')&&input){
   $('chatText').value=input.value
   if(focused)$('chatText').focus({preventScroll:true})
 }
 if($('chatLog'))$('chatLog').scrollTop=scroll||$('chatLog').scrollHeight
 globalThis.gameSound?.extra(g)
 updateClock()
}
