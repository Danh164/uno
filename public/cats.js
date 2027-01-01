// Square portraits share one atlas. Hints describe one action, even when stacked.
const catFaces={
 shield:['Tự gỡ bom','Tự dùng khi trúng bom. Bạn được bí mật chọn vị trí đặt lại.'],
 scan:['Xem 3 lá đầu','Chỉ bạn nhìn thấy 3 lá tiếp theo. Bạn vẫn có thể đánh thêm bài.'],
 skip:['Không cần rút','Kết thúc một lượt mà không cần rút bài.'],
 reverse:['Đảo + bỏ lượt','Đảo chiều chơi và kết thúc một lượt mà không rút.'],
 shuffle:['Trộn bộ bài','Trộn chồng bài và xóa kết quả soi. Bạn vẫn tiếp tục lượt.'],
 bottom:['Lấy lá cuối','Lấy lá dưới đáy để kết thúc một lượt. Lá đó vẫn có thể là bom.'],
 attack:['Ép 2 lượt','Kết thúc lượt và ép người kế tiếp chơi 2 lượt.'],
 steal:['Lấy 1 lá','Chọn đối thủ để lấy ngẫu nhiên một lá. Bạn vẫn tiếp tục lượt.'],
 bomb:['Phát nổ','Cần Gỡ bom để sống sót.']
}
function catIcon(name){
 const paths={
  paw:'<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.5" ry="3.4" transform="rotate(-25 4 10)"/><ellipse cx="9" cy="5.5" rx="2.6" ry="3.6"/><ellipse cx="15.5" cy="5.5" rx="2.6" ry="3.6"/><ellipse cx="20" cy="10" rx="2.5" ry="3.4" transform="rotate(25 20 10)"/><path d="M5 16C8 11 10 10 12 10Q16 10 20 17C22 24 14 21 12 21C9 21 1 24 5 16Z"/></g>',
  back:'<path d="m14 5-7 7 7 7"/>',
  bomb:'<circle cx="10" cy="14" r="8" fill="currentColor" stroke="none"/><path d="m12 6 2-3 5 4-2 3M18 1l-1 2m4 0-1 1m1 4h2"/><path d="M6 14q0-3 3-4" stroke="#3b1d45"/>',
  diary:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 3v18m4-13h4m-4 4h3"/>',
  card:'<rect x="8" y="5" width="12" height="16" rx="2" transform="rotate(9 14 13)"/><path d="M5 18 2 5q0-1 2-2l7-1"/>',
  shield:'<path d="M12 2 3 5Q3 18 12 22 21 18 21 5Z"/><path d="m8.5 11 2.5 3 5-6"/>',
  next:'<path d="m5 6 6 6-6 6m8-12 6 6-6 6"/>',
  forward:'<path d="M20 11a8.5 8.5 0 1 0-2 7m-3-7h6V5"/>'
 }
 return `<svg class="catIcon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`
}
function catArt(item){
 return `<i class="catArt art-${item}" aria-hidden="true"></i>`
}
function catPortrait(key){
 return `<i class="pawPic paw-${key}" aria-hidden="true"></i>`
}
function catFace(key,count=1,hint=catFaces[key][0]){
 return `${catPortrait(key)}${count>1?`<strong class="pawCount">×${count}</strong>`:''}<b>${modes.items[key]}</b><span>${hint}</span>`
}
function seatHand(count){
 const visible=Math.min(count,7)
 const backs=Array.from({length:visible},(_,i)=>{
   const offset=(i-(visible-1)/2)*Math.min(15,72/Math.max(1,visible-1))
   return `<i style="transform:rotate(${offset}deg)"></i>`
 }).join('')
 return `<div class="seatHand" aria-label="${count} lá bài" role="img">
   <div class="seatFan" aria-hidden="true">${backs}</div><strong>${catIcon('card')}${count}</strong>
 </div>`
}
function teamBadge(team){
 return `<em class="teamBadge team${team}">${modes.teamNames[team]}</em>`
}
// Clock positions start at six. Keep DOM order for draw and elimination effects.
const catPlaces={
 2:[0,6],3:[0,5,7],4:[0,3,6,9],5:[0,3,5,7,9],
 6:[0,2,4,6,8,10],7:[0,2,4,5,7,8,10],
 8:[0,1,3,5,6,7,9,11],9:[0,1,2,4,5,7,8,10,11],
 10:[0,1,2,4,5,6,7,8,10,11]
}
function catCanSteal(p,i){
 return i!==g.me&&!p.out&&p.count>0&&(!g.teams||p.team!==g.players[g.me].team)
}
function catPlayer(p,i,next){
 const n=g.players.length
 const place=catPlaces[n][(i-g.me+n)%n]
 const active=i===g.turn
 const marker=active&&g.catAttacked?`Còn ${g.catTurns} lượt`:i===next?'Tiếp theo':''
 const name=i===g.me?'Bạn':escapeName(p.name)
 return `<div data-place="${place}" title="${escapeName(p.name).replaceAll('"','&quot;')}" class="catPlayer ${i===next?'upNext':''} ${active?'playing':''} ${p.out?'eliminated':''}" ${active?'aria-current="true"':''}>
 ${face(i)}<div class="seatName"><b>${name}</b>
 <span>${g.teams?teamBadge(p.team):''} <i>★ ${p.wins}</i></span></div>
 ${p.out?'<strong class="seatOut">Đã loại</strong>':seatHand(p.count)}
 ${marker?`<em class="catMarker">${marker}</em>`:''}
 ${catCanSteal(p,i)?`<button type="button" class="stealTarget" aria-label="Chôm bài của ${name.replaceAll('"','&quot;')}" onclick="send('tool',{tool:'steal',target:${i}})"></button>`:''}</div>`
}
function catCenter(mine){
 if(g.placing){
   if(!mine)return `<div class="catWaiting">${catPortrait('bomb')}Đang chờ đặt lại bom…</div>`
   const last=g.deckCount
   const slot=(i,label)=>`<button type="button" onclick="send('place',{position:${i}})"><b>${i+1}</b>${label}</button>`
   return `<section class="bombSlot" aria-label="Vị trí đặt bom">
     <div class="slotEnds">${slot(0,'Trên cùng')}${last?slot(last,'Dưới đáy'):''}</div>
     ${last>1?`<div class="slotGrid">${Array.from({length:last-1},(_,i)=>slot(i+1,'Sau '+(i+1)+' lá')).join('')}</div>`:''}
   </section>`
 }
 if(mine&&g.memo.length){
   const faces=g.memo.map((key,i)=>`
     <li style="--step:${i}">
       <strong>${i===0?'Rút trước':'Lá '+(i+1)}</strong>
       <div class="pawCard paw-${key}">${catFace(key)}</div>
     </li>`).join('')
   return `<section class="scanResult" aria-label="Kết quả soi bài">
     <ol>${faces}</ol>
     <button class="catDeck ${g.memo[0]==='bomb'?'dangerDraw':''}" onclick="send('draw')">Rút lá đầu · ${modes.items[g.memo[0]]}</button>
   </section>`
 }
 const risk=Math.round(100*g.bombs/g.deckCount)
 const played=g.catLast
 return `<div class="lanes ${g.catEvent?.type||''}">
 <div class="catPeek ${risk>=50?'hot':''}">
   <div class="versus" style="--risk:${risk}%"><div>${catIcon('bomb')}<b>${risk}%</b></div></div>
   <span>Tỉ lệ bom</span>
 </div>
 <button type="button" class="catDeck" aria-label="Rút bài, còn ${g.deckCount} lá" onclick="send('draw')" ${mine?'':'disabled'}>
 <span class="catPrint">${catArt('ginger')}<b>${g.deckCount}</b><em>Rút bài</em></span></button>
 <div class="catDiscard">
   ${played?`<div class="pawCard paw-${played}">${catFace(played)}</div>`:`<div class="catBlank">${catIcon('paw')}</div>`}
   <span>${played?'Vừa đánh':'Bài đã đánh'}</span>
 </div></div>`
}
function catTargeting(on){
 const board=document.querySelector('.catOrbit')
 if(!board)return
 if(on==null)on=!board.classList.contains('picking')
 board.classList.toggle('picking',on)
 const tool=document.querySelector('[data-tool="steal"]')
 tool.setAttribute('aria-pressed',String(on))
 if(on)board.querySelector('.stealTarget')?.focus({preventScroll:true})
 else tool.focus({preventScroll:true})
}
function catHand(mine,shields,next){
 const canSteal=g.players.some(catCanSteal)
 const allyNext=g.teams&&g.players[next].team===g.players[g.me].team
 const knownBottom=g.deckCount===g.memo.length&&g.memo.at(-1)!=='bomb'
 const groups=new Map()
 for(const key of g.hand)groups.set(key,(groups.get(key)||0)+1)
 const attackTurns=(g.catAttacked?g.catTurns:0)+2
 const cards=Array.from(groups,([key,count],i)=>{
   let [hint,help]=catFaces[key]
   const label=modes.items[key]
   const tilt=i-(groups.size-1)/2
   const allowed=mine&&key!=='shield'&&!(key==='scan'&&g.memo.length)&&!(key==='steal'&&!canSteal)
   if(key==='attack'&&mine){
     hint=allyNext?'Ép đồng đội!':'Ép '+attackTurns+' lượt'
     help=escapeName(g.players[next].name)+' sẽ phải chơi '+attackTurns+' lượt liên tiếp.'
   }
   if(key==='steal'&&!canSteal)help='Không có đối thủ nào còn bài.'
   if(key==='scan'&&g.memo.length)help='Bạn đã soi chồng bài này.'
   const action=key==='steal'?'catTargeting()':`send("tool",{tool:"${key}"})`
   const evade=allowed&&g.memo[0]==='bomb'&&(
     key==='skip'||key==='reverse'||key==='attack'&&!allyNext||key==='bottom'&&knownBottom)
   return `<button type="button" class="pawCard paw-${key}${evade?' evade':''}" data-tool="${key}" style="--tilt:${tilt};--drop:${tilt*tilt}px"
     aria-label="${label} · ${count} lá · ${hint}" title="${help.replaceAll('"','&quot;')}" ${key==='steal'?'aria-pressed="false"':''}
     ${allowed?`onclick='${action}'`:'disabled'}>
     ${catFace(key,count,hint)}</button>`
 }).join('')
 return `<div class="pawTitle">
   <b>${catIcon('card')}Bài của bạn <strong>${g.hand.length}</strong></b>
   <span class="${shields?'protected':'unprotected'}">${catIcon('shield')}${shields?shields+' Gỡ bom':'Không có Gỡ bom'}</span>
 </div>
 <div class="pawHand" role="group" aria-label="Bài trên tay">${cards||'Hết bài trên tay'}</div>`
}
function catResult(restart){
 const survivor=g.players.find(p=>!p.out)
 const rows=g.players.map((p,i)=>({...p,i,won:g.teams?p.team===survivor.team:!p.out}))
 rows.sort((a,b)=>Number(b.won)-Number(a.won)||Number(a.out)-Number(b.out))
 const winners=rows.filter(p=>p.won)
 const awards=[['saves','Gỡ bom','shield'],['attacks','Tấn công','attack'],['steals','Chôm bài','steal']].map(([key,label,icon])=>{
   const best=Math.max(...g.players.map(p=>p[key]||0))
   if(!best)return ''
   const names=g.players.filter(p=>p[key]===best).map(p=>escapeName(p.name))
   return `<div class="catMedal"><div>${catPortrait(icon)}</div><section><b>${label} ×${best}</b>${names.join(', ')}</section></div>`
 }).join('')
 const sparks=Array.from({length:28},(_,i)=>`<i style="left:${i*37%100}%;--delay:${i%9*.095}s;--hue:${i*47%360}"></i>`).join('')
 return `<section class="catResult">
 <div class="catPodium">
 <div class="catRain" aria-hidden="true">${sparks}</div>
 <div class="victoryRibbon">★　Vô địch　★</div>
 <div class="victors ${g.teams?'squad':''}">${winners.map(p=>face(p.i)).join('')}</div>
 <h2>${escapeName(g.winner)} thắng!</h2>
 <p>${escapeName(g.note)}</p>
 ${awards?`<div class="catHonors">${awards}</div>`:''}
 </div>
 <div class="catBoard">
 <h3>Bảng điểm <span>Ván ${g.round}</span></h3>
 <table><thead><tr><th>Người chơi</th><th>Đã rút</th><th>Đã dùng</th><th>Gỡ bom</th><th>Còn bài</th><th>Sao</th></tr></thead>
 <tbody>${rows.map(p=>`<tr class="${p.won?'champion':''}">
 <th scope="row"><div>${face(p.i)}<div>${escapeName(p.name)}${p.i===g.me?' (bạn)':''}
 <small>${g.teams?teamBadge(p.team):''}${p.out?'Đã loại':'Sống sót'}</small></div></div></th>
 <td>${p.draws||0}</td><td>${p.toolsUsed||0}</td><td>${p.saves||0}</td><td>${p.count}</td><td>★ ${p.wins}</td></tr>`).join('')}</tbody></table>
 </div>
 <div class="resultActions">${restart}<button onclick="returnToLobby()">Về sảnh</button></div>
 </section>`
}
function catStatus(){
 const alive=g.players.filter(p=>!p.out)
 return `<div class="catLine">
 ${g.teams?[0,1].map(team=>`<span>${teamBadge(team)} ${alive.filter(p=>p.team===team).length}</span>`).join('')
 :`<span>${catIcon('paw')}${alive.length}/${g.players.length}<i> còn chơi</i></span>`}
 <span>${catIcon('bomb')}${g.bombs} bom</span>
 </div>`
}
function catStory(event){
 if(g.placing&&g.turn===g.me)return g.catTurns>1?'Bạn vẫn phải đi tiếp sau khi đặt bom.':'Hết giờ, bom sẽ được đặt ngẫu nhiên.'
 if(event?.type==='steal'&&event.card){
   const card=modes.items[event.card]
   return event.actor===g.me?'Bạn đã chôm được '+card+'!':g.players[event.actor].name+' đã chôm lá '+card+' của bạn!'
 }
 if(event?.type==='draw'&&event.actor===g.me&&event.card!=='bomb')return 'Bạn vừa rút được '+modes.items[event.card]+'.'
 if(g.memo[0]==='bomb'){
   if(g.hand.includes('bottom')&&g.deckCount===g.memo.length&&g.memo.at(-1)!=='bomb')return 'Lá đầu là bom, rút đáy sẽ an toàn.'
   if(g.hand.includes('shuffle'))return 'Có bom! Xáo bài để đổi thứ tự.'
   if(g.hand.some(c=>['attack','skip','reverse'].includes(c)))return 'Có bom! Bạn có thể né lượt rút này.'
   return g.hand.includes('shield')?'Rút lá đầu sẽ tốn 1 Gỡ bom.':'Cẩn thận! Lá đầu là bom.'
 }
 if(!event)return 'Đánh bài hoặc rút để kết thúc lượt.'
 return g.note
}
function catTable(mine,active){
 const me=g.players[g.me],shields=g.hand.filter(c=>c==='shield').length
 const order=g.players.map((_,i)=>i).filter(i=>!g.players[i].out)
 const backwards=g.catDir===-1
 if(backwards)order.reverse()
 const next=order[(order.indexOf(g.turn)+1)%order.length]
 const seatName=i=>i===g.me?'Bạn':escapeName(g.players[i].name)
 const title=mine?(g.placing?'Đặt lại bom':g.memo.length?'Đã soi bài':'Đến lượt bạn!'):'Lượt của '+seatName(g.turn)
 const guide=g.placing?(mine?'Chọn vị trí bí mật':''):me.out?'Bạn đã bị loại · Đang theo dõi':g.memo.length?'Chỉ bạn thấy kết quả':''
 const players=g.players.map((p,i)=>catPlayer(p,i,g.catTurns>1?null:next))
 const dirLabel=backwards?'Ngược chiều kim đồng hồ':'Theo chiều kim đồng hồ'
 const follow=g.catTurns>1?'Còn '+g.catTurns+' lượt':seatName(next)
 return `<div class="catOrbit ${backwards?'backwards':''} ${g.catAttacked?'attacked':''}">
 <div class="catFelt" aria-hidden="true"><div></div></div>
 <div class="catPath ${active?.type==='reverse'?'turned':''}" aria-hidden="true">${catIcon('next')}${catIcon('next')}</div>
 <div class="catSeats">${players.join('')}</div>
 <div class="catStage">
   <div class="catTurn" role="status"><div id="catClock"><strong id="timer"></strong></div>
   <div><h3>${title}</h3>${guide?`<p>${guide}</p>`:''}</div></div>
   <div class="catPlay">${catCenter(mine)}</div>
   <div class="story" role="status">${escapeName(catStory(active))}</div>
   <div class="catPick" role="status">${catPortrait('steal')}<b>Chôm bài của ai?</b>
   <span>Chọn một đối thủ đang sáng</span><button onclick="catTargeting(false)">Hủy</button></div>
 </div>
 </div>
 <section class="catDock">
   <div class="catFlow" title="${dirLabel}" aria-label="${dirLabel}">
    <span class="${backwards?'backwards':''}">${catIcon('forward')}${backwards?'Ngược chiều':'Thuận chiều'}</span>
    <b>${seatName(g.turn)} ${catIcon('next')} ${follow}</b>
   </div>
   ${me.out?'<div class="catSpectate">Bạn đang theo dõi ván đấu</div>':catHand(mine&&!g.placing,shields,next)}
 </section>`
}
function renderCats(restart){
 const mine=g.turn===g.me&&!g.winner
 const active=g.catEvent
 const open=$('table').querySelector('.catBar details')?.open
 $('table').innerHTML=`<article class="extra cats ${mine?'myPaw':''}">
 <section class="catBar"><button aria-label="Về sảnh" title="Về sảnh" onclick="returnToLobby()">${catIcon('back')}</button>
 <h2>MÈO NỔ</h2>
 ${g.winner?'':catStatus()}
 <details name="quick" ${open?'open':''}><summary aria-label="Nhật ký">${catIcon('diary')}<span>Nhật ký</span></summary><div>${g.events.map(e=>'<p>'+escapeName(e)+'</p>').join('')}</div></details>
 </section>
 ${g.winner?catResult(restart):catTable(mine,active)}</article>`
 const board=$('table').querySelector('.catOrbit')
 if(board)board.closest('.cats').onkeydown=e=>{
   if(e.key==='Escape'&&board.classList.contains('picking'))catTargeting(false)
 }
 if(active?.type==='shuffle')shuffleCats()
 if(active?.type==='draw'){
   if(active.card==='bomb'||!flyCat(active)){
     if(active.card)revealCat(active)
   }
 }
 if(active&&board&&catMotion())catActionFx(board,active)
 globalThis.gameSound?.extra(g)
 updateClock()
}
// Throw the played card towards the seat it affects. Uninvolved players only see a back.
function catActionFx(board,event){
 const attack=event.type==='attack',steal=event.type==='steal'
 const seats=board.querySelector('.catSeats').children
 const discard=board.querySelector('.catDiscard .pawCard')
 const from=seats[steal?event.target:event.actor]
 const to=attack?seats[event.target]:steal?seats[event.actor]:discard
 if(!from||!to||(!attack&&!steal&&!catFaces[event.type]))return
 const center=node=>{
   const box=node.getBoundingClientRect(),base=board.getBoundingClientRect()
   return [box.left+box.width/2-base.left,box.top+box.height/2-base.top]
 }
 const [x,y]=center(from),[tx,ty]=center(to)
 const piece=document.createElement('div')
 piece.className='catFlight'
 piece.setAttribute('aria-hidden','true')
 piece.innerHTML=steal?(event.card?catPortrait(event.card):catArt('ginger')):catPortrait(event.type)
 board.append(piece)
 const frame=(a,b,scale,rotate)=>`translate(${a}px,${b}px) translate(-50%,-50%) rotate(${rotate}deg) scale(${scale})`
 const duration=steal||attack?690:490
 const motion=piece.animate([
   {transform:frame(x,y,.38,-18),opacity:0},
   {transform:frame(x*.64+tx*.36,y*.64+ty*.36-34,1,10),opacity:1,offset:.4},
   {transform:frame(tx,ty,.7,0),opacity:1,offset:.9},
   {transform:frame(tx,ty,.38,0),opacity:0}
 ],{duration,easing:'ease-in-out'})
 motion.onfinish=()=>piece.remove()
 to.animate([{scale:1},{scale:1.09,filter:'brightness(1.6)'},{scale:1}],{duration:350,delay:duration-90})
}
function catMotion(){
 return !!Element.prototype.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches
}
function shuffleCats(){
 const deck=document.querySelector('.lanes .catDeck')
 if(!deck||!catMotion())return
 const count=Math.min(10,g.deckCount)
 const spread=Math.min(deck.offsetWidth*.72,deck.parentElement.clientWidth*.23)
 for(let i=0;i<count;i++){
   const side=i%2?1:-1
   const layer=document.createElement('div')
   layer.className='catPrint mixLayer'
   layer.setAttribute('aria-hidden','true')
   layer.innerHTML=catArt('ginger')
   deck.append(layer)
   const x=spread*side
   const motion=layer.animate([
     {transform:'translate(0,0)'},
     {transform:`translate(${x}px,${-7-i}px) rotate(${side*(9+i)}deg)`,offset:.34},
     {transform:`translate(${x*.82}px,-12px) rotate(${-side*7}deg)`,offset:.53},
     {transform:`translate(${-x*.08}px,${-i}px) rotate(2deg)`,offset:.84},
     {transform:'translate(0,0)'}
   ],{duration:610,delay:i*22,easing:'ease-in-out',fill:'backwards'})
   motion.onfinish=()=>layer.remove()
 }
}
function flyCat(event){
 const board=document.querySelector('.cats')
 const deck=board.querySelector('.lanes .catDeck')
 if(!deck||!catMotion())return false
 const own=event.actor===g.me
 const target=own?board.querySelector('.pawHand .paw-'+event.card):board.querySelector('.catSeats').children[event.actor]?.querySelector('.seatHand')
 if(!target)return false
 const box=board.getBoundingClientRect(),start=deck.getBoundingClientRect(),end=target.getBoundingClientRect()
 const x=start.left+start.width/2,y=start.top+start.height/2
 const dx=Math.max(box.left+30,Math.min(box.right-30,end.left+end.width/2))-x
 const dy=end.top+end.height/2-y
 const card=document.createElement('div')
 card.className='flyingPaw'
 card.setAttribute('aria-hidden','true')
 card.style.left=x-box.left+'px'
 card.style.top=y-box.top+'px'
 card.innerHTML=`<div class="catPrint">${catArt('ginger')}</div>`
 if(own)card.innerHTML+=`<div class="pawCard paw-${event.card}">${catFace(event.card)}</div>`
 board.append(card)
 const middle=box.left+box.width/2-x
 const frame=(tx,ty,angle,size,turn)=>`translate(-50%,-50%) translate(${tx}px,${ty}px) rotate(${angle}deg) scale(${size}) scaleX(${turn===90?0:1})`
 const duration=own?1050:650
 const motion=card.animate([
   {transform:frame(0,0,-5,1,0),opacity:1},
   {transform:frame(event.bottom?-38:18,event.bottom?25:-22,event.bottom?-15:8,1.04,0),offset:.18},
   ...(own?[{transform:frame(middle*.6,-18,5,1.08,90),offset:.32}]:[]),
   {transform:frame(middle,own?-12:dy*.42,2,own?1.12:.73,own?180:0),offset:.46},
   {transform:frame(middle,own?-10:dy*.68,-2,own?1.08:.56,own?180:0),offset:.7,opacity:1},
   {transform:frame(dx,dy,0,own ? .55 : .22,own?180:0),opacity:0}
 ],{duration,easing:'ease-in-out'})
 if(own){
   const flip={duration,easing:'ease-in-out',fill:'forwards'}
   card.firstElementChild.animate([{opacity:1,offset:.319},{opacity:0,offset:.32},{opacity:0,offset:1}],flip)
   card.lastElementChild.animate([{opacity:0,offset:0},{opacity:0,offset:.319},{opacity:1,offset:.32}],flip)
 }
 motion.onfinish=()=>card.remove()
 target.animate([{filter:'brightness(1)'},{filter:'brightness(1.75)'},{filter:'brightness(1)'}],{delay:duration-180,duration:340})
 return true
}
function revealCat(event){
 const effect=document.createElement('div')
 const hit=event.card==='bomb'
 const actor=event.actor===g.me?'Bạn':g.players[event.actor].name
 const label=hit?actor+(event.blocked?' đã gỡ bom!':' bị loại!'):'+1 '+modes.items[event.card]
 effect.className='catReveal '+(event.blocked?'saved':hit?'exploded':'found')
 effect.setAttribute('aria-hidden','true')
 effect.style.setProperty('--side',event.lane?'1':'-1')
 effect.innerHTML=`<div class="flashRing"></div><div class="catPrint paw-${event.card}">${hit?catArt('bomb'):catPortrait(event.card)}</div><b>${escapeName(label)}</b>`
 if(hit){
   const sparks=Array.from({length:16},(_,i)=>
     '<i style="--angle:'+i*22.5+'deg;--reach:'+(70+(i*37)%56)+'px"></i>').join('')
   effect.insertAdjacentHTML('beforeend','<div class="catImpact">'+sparks+
     '<strong>'+(event.blocked?'🛡️':'☠')+'</strong></div>')
   document.querySelector('.catStage')?.classList.add(event.blocked?'guardHit':'bombHit')
 }
 document.querySelector('.cats').append(effect)
 document.querySelector('.catSeats')?.children[event.actor]?.classList.add(hit&&!event.blocked?'knockedOut':'justDrew')
 setTimeout(()=>effect.remove(),hit?1400:1300)
}

