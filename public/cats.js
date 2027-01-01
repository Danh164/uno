const catFaces={
 shield:{hint:'Tự gỡ bom',symbol:`
   <path fill="#87f5ff" d="M50 5 Q68 18 89 19 Q91 75 50 94 Q9 75 11 19 Q32 18 50 5Z"/>
   <path fill="#5362e9" stroke="none" d="M50 17 Q63 25 78 28 Q76 65 50 81 Q24 65 22 28 Q37 25 50 17"/>
   <path fill="none" stroke="#fff395" stroke-width="10" d="M32 47l13 13 23-27"/>`},
 scan:{hint:'Xem 3 lá đầu',symbol:`
   <rect x="16" y="17" width="37" height="55" rx="5" transform="rotate(-25 35 45)" fill="#ffe162"/>
   <rect x="47" y="17" width="37" height="55" rx="5" transform="rotate(25 65 45)" fill="#ffe162"/>
   <rect x="30" y="6" width="40" height="57" rx="5"/>
   <path d="M8 60Q50 10 92 60Q50 110 8 60Z"/>
   <circle cx="50" cy="60" r="18" fill="#47ddff"/><ellipse cx="50" cy="60" rx="4" ry="10" fill="#201331"/>`},
 skip:{hint:'Không rút',symbol:`
   <circle cx="50" cy="50" r="41"/><circle cx="50" cy="50" r="26" fill="#ef346d"/>
   <path d="M18 29L29 18 82 71 71 82Z"/>`},
 reverse:{hint:'Đảo + bỏ lượt',symbol:`
   <path d="M50 8L17 30 50 52V39Q71 35 84 54Q84 25 50 21Z"/>
   <path transform="rotate(180 50 50)" fill="#ffed77" d="M50 8L17 30 50 52V39Q71 35 84 54Q84 25 50 21Z"/>`},
 shuffle:{hint:'Trộn bộ bài',symbol:`
   <path fill="#ffe463" d="M6 16H20C45 16 57 66 70 66V52L96 75 70 96V83C40 83 33 33 20 33H6Z"/>
   <path d="M6 16H20C45 16 57 66 70 66V52L96 75 70 96V83C40 83 33 33 20 33H6Z" transform="translate(0 100) scale(1 -1)"/>`},
 bottom:{hint:'Rút lá cuối',symbol:`
   <path fill="#ffdf52" d="M10 51L50 35 90 51 50 69Z"/>
   <path d="M10 38L50 22 90 38 50 56Z"/>
   <path d="M10 25L50 9 90 25 50 43Z"/>
   <path fill="#ffdf52" d="M39 48H61V68H78L50 95 22 68H39Z"/>`}
}
function catSymbol(key){
 return `<svg class="pawSymbol" aria-hidden="true" viewBox="0 0 100 100" fill="#fff9e6" stroke="#22143e" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${catFaces[key].symbol}</svg>`
}
function catArt(item){
 return `<i class="catArt art-${item}" aria-hidden="true"></i>`
}
function seatHand(count){
 const visible=Math.min(count,10)
 const backs=Array.from({length:visible},(_,i)=>{
   const offset=(i-(visible-1)/2)*Math.min(13,62/Math.max(1,visible-1))
   return `<i style="transform:rotate(${offset}deg)"></i>`
 }).join('')
 return `<div class="seatHand" aria-label="${count} lá bài" role="img">
   <div class="seatFan" aria-hidden="true">${backs}</div><strong>${count} lá</strong>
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
function catPlayer(p,i,next){
 const n=g.players.length
 const place=catPlaces[n][(i-g.me+n)%n]
 const active=i===g.turn&&!g.winner
 return `<div data-place="${place}" title="${escapeName(p.name).replaceAll('"','&quot;')}" class="catPlayer ${i===next?'upNext':''} ${active?'playing':''} ${p.out?'eliminated':''}" ${active?'aria-current="true"':''}>
 ${face(i)}<div class="seatName"><b>${i===g.me?'Bạn':escapeName(p.name)}</b>
 <span>★ ${p.wins}</span>${g.teams?teamBadge(p.team):''}</div>
 ${p.out?'<strong class="seatOut">Đã loại</strong>':seatHand(p.count)}</div>`
}
function catCenter(mine){
 if(g.placing){
   if(!mine)return '<div class="bombSlot">💣 Đang chờ đặt lại bom…</div>'
   const last=g.deckCount
   const slot=(i,label)=>`<button type="button" onclick="send('place',{position:${i}})"><b>${i+1}</b>${label}</button>`
   return `<section class="bombSlot" aria-label="Vị trí đặt bom">
     <div>💣 Chạm một vị trí để đặt ngay</div>
     <div class="slotEnds">${slot(0,'Trên cùng')}${last?slot(last,'Dưới đáy'):''}</div>
     ${last>1?`<div class="slotGrid">${Array.from({length:last-1},(_,i)=>slot(i+1,'Sau '+(i+1)+' lá')).join('')}</div>`:''}
   </section>`
 }
 if(mine&&g.memo.length){
   const faces=g.memo.map((key,i)=>`
     <li style="--step:${i}">
       <strong>${i===0?'1 · Rút trước':'Lá '+(i+1)}</strong>
       <div class="pawCard paw-${key}">
         ${key==='bomb'?catArt('bomb'):catSymbol(key)}
         <b>${modes.items[key]}</b>
       </div>
     </li>`).join('')
   return `<section class="scanResult" aria-label="Kết quả soi bài">
     <ol>${faces}</ol>
     <button class="catDeck" onclick="send('draw')">Rút lá đầu · ${modes.items[g.memo[0]]}</button>
   </section>`
 }
 return `<div class="lanes ${g.catEvent?.type||''}">
 <button class="catDeck" onclick="send('draw')" ${mine?'':'disabled'}>
 <span class="catPrint">${catArt('ginger')}<b>${g.deckCount}</b><em>Rút bài</em></span></button>
 <div class="catPeek"><span class="versus" style="--risk:${Math.round(100*g.bombs/g.deckCount)}%"><b>${Math.round(100*g.bombs/g.deckCount)}%</b></span><small>Tỉ lệ bom</small></div></div>`
}
function catHand(mine,shields){
 const allowed={scan:!g.memo.length,skip:true,reverse:true,shuffle:true,bottom:true}
 const groups=new Map()
 for(const key of g.hand)groups.set(key,(groups.get(key)||0)+1)
 const cards=Array.from(groups,([key,count],i)=>{
   const {hint}=catFaces[key]
   const label=modes.items[key]
   const tilt=Math.max(-3,Math.min(3,i-(groups.size-1)/2))
   return `<button class="pawCard paw-${key}" data-tool="${key}" style="--tilt:${tilt};--drop:${tilt*tilt}px"
     aria-label="${label} · ${count} lá · ${hint}" title="${hint}" ${mine&&allowed[key]?`onclick="send('tool',{tool:'${key}'})"`:'disabled'}>
     ${catSymbol(key)}${count>1?`<strong class="pawCount">×${count}</strong>`:''}<b>${label}</b><span>${hint}</span></button>`
 }).join('')
 return `<div class="pawTitle"><b>Bài của bạn · ${g.hand.length} lá</b><span>${shields?'🛡️ '+shields+' lá Gỡ bom':'Không có Gỡ bom'}</span></div>
 <div class="pawScroll"><div class="pawHand" role="group" aria-label="Bài trên tay">${cards||'Hết bài trên tay'}</div></div>`
}
function catResult(restart){
 const survivor=g.players.find(p=>!p.out)
 const rows=g.players.map((p,i)=>({...p,i,won:g.teams?p.team===survivor.team:!p.out}))
 rows.sort((a,b)=>Number(b.won)-Number(a.won)||Number(a.out)-Number(b.out))
 const winners=rows.filter(p=>p.won)
 const awards=[['saves','Gỡ bom','shield'],['toolsUsed','Dùng dụng cụ','shuffle']].map(([key,label,icon])=>{
   const best=Math.max(...g.players.map(p=>p[key]||0))
   if(!best)return ''
   const names=g.players.filter(p=>p[key]===best).map(p=>escapeName(p.name))
   return `<div class="catMedal"><div>${catSymbol(icon)}</div><section><b>${label} ×${best}</b>${names.join(', ')}</section></div>`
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
 <table><thead><tr><th>Người chơi</th><th>Gỡ bom</th><th>Còn bài</th><th>Sao</th></tr></thead>
 <tbody>${rows.map(p=>`<tr class="${p.won?'champion':''}">
 <th scope="row"><div>${face(p.i)}<div>${escapeName(p.name)}${p.i===g.me?' (bạn)':''}
 <small>${g.teams?teamBadge(p.team):''}${p.out?'Đã loại':'Sống sót'}</small></div></div></th>
 <td>${p.saves||0}</td><td>${p.count}</td><td>★ ${p.wins}</td></tr>`).join('')}</tbody></table>
 </div>
 <div class="resultActions">${restart}<button onclick="returnToLobby()">Về sảnh</button></div>
 </section>`
}
function renderCats(restart){
 const me=g.players[g.me]
 const mine=g.turn===g.me&&!g.winner
 const current=escapeName(g.players[g.turn].name)
 const shields=g.hand.filter(c=>c==='shield').length
 const total=g.deckCount
 const alive=g.players.filter(p=>!p.out).length
 const order=g.players.map((_,i)=>i).filter(i=>!g.players[i].out)
 if(g.catDir===-1)order.reverse()
 const next=order[(order.indexOf(g.turn)+1)%order.length]
 const open=$('table').querySelector('details')?.open
 const title=mine?(g.placing?'Đặt lại bom':g.memo.length?'Đã soi bài':'Đến lượt bạn!'):'Lượt của '+current
 const players=g.players.map((p,i)=>catPlayer(p,i,next))
 const backwards=g.catDir===-1
 const seatName=i=>i===g.me?'Bạn':escapeName(g.players[i].name)
 const active=g.catEvent
 const guide=g.placing?'Chỉ người đặt biết vị trí':me.out?'Bạn đã bị loại · Đang theo dõi':g.memo.length?'Chỉ bạn thấy kết quả':mine?'Đánh bài hoặc rút để hết lượt':'Chờ người chơi hành động'
 $('table').innerHTML=`<article class="extra cats ${mine?'myPaw':''}">
 <section class="catBar"><button onclick="returnToLobby()">‹ Về sảnh</button>
 <h2>MÈO NỔ</h2><details ${open?'open':''}><summary>Nhật ký</summary><div>${g.events.map(e=>'<p>'+escapeName(e)+'</p>').join('')}</div></details></section>
 ${g.winner?catResult(restart):`
 <div class="catLine">${g.teams?[0,1].map(team=>`<span>${teamBadge(team)} ${g.players.filter(p=>!p.out&&p.team===team).length}</span>`).join(''):`<span>${alive}/${g.players.length} còn chơi</span>`}<span>💣 ${g.bombs??'?'}/${total} lá</span></div>
 <div class="catFlow ${backwards?'backwards':''} ${active?.type==='reverse'?'turned':''}" role="status">
 <strong>${backwards?'↺ Ngược chiều kim đồng hồ':'↻ Theo chiều kim đồng hồ'}</strong>
 <div class="seatFlow">
 <b><small>Đang chơi</small>${seatName(g.turn)}</b>
 <svg aria-hidden="true" width="52" height="22" viewBox="0 0 52 22" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
 <path d="M5 4l7 7-7 7"/><path d="M21 4l7 7-7 7"/><path d="M37 4l7 7-7 7"/></svg>
 <b><small>Tiếp theo</small>${seatName(next)}</b>
 </div></div>
 <div class="catOrbit">
 <div class="catSeats">${players.join('')}</div>
 <div class="catStage">
 <div class="catTurn"><div><h3>${title}</h3><p>${guide}</p></div>
 <div id="catClock"><strong id="timer"></strong></div></div>
 ${catCenter(mine)}
 <div class="story" role="status">${escapeName(g.note)}</div>
 </div></div>
 <section class="catDock">
 ${catHand(mine&&!g.placing,shields)}</section>
 `}</article>`
 const hand=$('table').querySelector('.pawScroll')
 if(hand&&hand.scrollWidth>hand.clientWidth){
   hand.insertAdjacentHTML('afterend','<small class="pawHint">↔ Vuốt ngang để xem hết bài</small>')
 }
 if(active?.type==='shuffle')shuffleCats()
 if(active?.type==='draw'){
   if(active.card==='bomb'||!flyCat(active)){
     if(active.card)revealCat(active)
   }
 }
 globalThis.gameSound?.extra(g)
 updateClock()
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
 const target=own?board.querySelector('.paw-'+event.card):board.querySelector('.catSeats').children[event.actor]?.querySelector('.seatHand')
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
 if(own)card.innerHTML+=`<div class="pawCard paw-${event.card}">${catSymbol(event.card)}<b>${modes.items[event.card]}</b></div>`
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
 effect.innerHTML=`<div class="flashRing"></div><div class="catPrint paw-${event.card}">${hit?catArt('bomb'):catSymbol(event.card)}</div><b>${escapeName(label)}</b>`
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

