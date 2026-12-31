const seatColors=['#ff7478','#61cfff','#ffda50','#75edab','#ff96dc','#c197ff','#ffae66','#f4f6ff']
const inks=['#19213b','#eb375d','#0a91e3','#1d995b','#ffae16','#973eee','#ffffff']
function playMove(action,target){
 const {page,cycle}=g.board
 send(action,{round:g.round,page,cycle,target})
}
function partyForm(e){
 e.preventDefault()
 const el=$('partyInput'),text=el.value.trim()
 if(text)send(mode==='spy'?'hint':'guess',{text,round:g.round,page:g.board.page})
 el.value=''
}
function replyBox(prompt){
 return `<form class="reply" onsubmit="partyForm(event)"><input id="partyInput" placeholder="${prompt}" maxlength="100" autocomplete="off" required><button class="gold">Gửi</button></form>`
}
function partyLog(){
 $('partyLog').innerHTML=g.board.lines.map(({i,text})=>`<div><b>${escapeName(g.players[i].name)}</b>　${escapeName(text)}</div>`).join('')||'Chưa có câu trả lời'
 $('partyLog').scrollTop=$('partyLog').scrollHeight
}
function spyPanel(){
 const a=g.board
 let controls=''
 if(!g.players[g.me].out){
   if(a.step==='vote')controls=g.voted!=null?'Đã bỏ phiếu cho '+escapeName(g.players[g.voted].name):g.players.map((p,i)=>p.out||i===g.me?'':`<button onclick="playMove('accuse',${i})">${escapeName(p.name)}</button>`).join('')
   else if(g.me===g.turn)controls=replyBox('Gợi ý, đừng nói từ khóa')
 }
 return `<div class="secret">Từ của bạn · <strong>${escapeName(g.keyword)}</strong></div><div id="partyLog"></div><div class="actions">${controls}</div>`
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
 const a=g.board,spy=mode==='spy',paint=mode==='paint',horse=mode==='horse'
 const voting=spy&&a.step==='vote'
 const key=[g.code,g.round,a.page].join('-')
 if(paint&&!g.winner&&$('paper')?.dataset.page===key){
   if(g.turn!==g.me)redraw(a.strokes)
   partyLog()
   return
 }
 const roster=g.players.map((p,i)=>{
   const stat=horse?p.pawns.map(x=>x<0?'⌂':x===40?'⚑':x).join(' · '):mode==='city'?'Ví '+p.cash+' · Tổng '+p.wealth:paint?p.score+' điểm':'★ '+p.wins
   return `<div class="${!voting&&g.turn===i&&!g.winner?'on':''}" style="--seat:${seatColors[i]||'#fff'}">${escapeName(p.name)}${i===g.me?' (Bạn)':''}<small>${p.out?'Đã loại':stat}</small></div>`
 }).join('')
 const who=g.turn===g.me?'Bạn':escapeName(g.players[g.turn].name)
 const prompt=voting?'Chọn người bị nghi ngờ':paint?(a.practice?'Đoán tranh mẫu':who+' đang vẽ'):spy?who+' mô tả · Vòng '+a.cycle:g.turn===g.me?'Đến lượt bạn!':'Lượt '+who
 $('table').innerHTML=`<article class="partyBoard">
 <div class="toolbar"><button onclick="returnToLobby()">‹ Về sảnh</button><b>${party.names[mode]}</b><time id="timer"></time></div>
 <div class="squad">${roster}</div>
 <h2 aria-live="polite">${g.winner?'🏆 '+escapeName(g.winner)+' thắng!':prompt}</h2>
 <p>${escapeName(g.note)}</p>
 ${g.winner?`<p>${escapeName(g.reveal||'')}</p>${restart}`:spy?spyPanel():paint?paintPanel():trackPanel()}</article>`
 if(!g.winner){
   if(spy||paint)partyLog()
   if(paint){$('paper').dataset.page=key;bindPaper()}
   updateClock()
 }
}
