const catFaces={shield:['Tự gỡ bom','midnight','🛡️'],scan:['Xem 3 lá đầu','scan',''],skip:['Không rút','swap','⊘'],reverse:['Đổi chiều, bỏ lượt','ginger','↶'],shuffle:['Trộn bộ bài','fish','⇄'],bottom:['Rút lá cuối','midnight','↓'],bomb:['','bomb','']}
function catArt(item){
 return `<i class="catArt art-${item}" aria-hidden="true"></i>`
}
function catPlayer(p,i,next){
 const active=i===g.turn&&!g.winner
 return `<div class="catPlayer ${i===next?'upNext':''} ${active?'playing':''} ${p.out?'eliminated':''}" ${active?'aria-current="true"':''}>
 ${face(i)}<div><b>${i===g.me?'Bạn':escapeName(p.name)}</b>
 <span>${p.out?'Đã loại':`★ ${p.wins}　🃏 ${p.count}`}</span></div></div>`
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
 const peek=g.memo.map((key,i)=>`<b class="${key==='bomb'?'hazard':''}">${i+1} · ${modes.items[key]}</b>`).join('')
 return `<div class="lanes ${g.catEvent?.type||''}">
 <button class="catDeck" onclick="send('draw')" ${mine?'':'disabled'}>
 <span class="catPrint">${catArt('ginger')}<b>${g.deckCount}</b><em>Rút bài</em></span></button>
 <div class="catPeek">${peek?'<small>Từ trên xuống</small>'+peek:
 `<span class="versus" style="--risk:${Math.round(100*g.bombs/g.deckCount)}%"><b>${Math.round(100*g.bombs/g.deckCount)}%</b></span><small>Tỉ lệ bom</small>`}</div></div>`
}
function catHand(mine,shields){
 const allowed={scan:!g.memo.length,skip:true,reverse:true,shuffle:true,bottom:true}
 const groups=new Map()
 for(const key of g.hand)groups.set(key,(groups.get(key)||0)+1)
 const cards=Array.from(groups,([key,count],i)=>{
   const [hint,art,icon]=catFaces[key]
   const label=modes.items[key]
   const tilt=Math.max(-3,Math.min(3,i-(groups.size-1)/2))
   return `<button class="pawCard paw-${key}" data-tool="${key}" style="--tilt:${tilt};--drop:${tilt*tilt}px"
     aria-label="${label} · ${count} lá · ${hint}" title="${hint}" ${mine&&allowed[key]?`onclick="send('tool',{tool:'${key}'})"`:'disabled'}>
     ${catArt(art)}${icon?`<i aria-hidden="true">${icon}</i>`:''}${count>1?`<strong class="pawCount">×${count}</strong>`:''}<b>${label}</b><span>${hint}</span></button>`
 }).join('')
 return `<div class="pawTitle"><b>Bài của bạn · ${g.hand.length} lá</b><span>${shields?'🛡️ '+shields+' lá Gỡ bom':'Không có Gỡ bom'}</span></div>
 <div class="pawScroll"><div class="pawHand" role="group" aria-label="Bài trên tay">${cards||'Hết bài trên tay'}</div></div>`
}
function catResult(restart){
 const awards=[['saves','🛡️ Gỡ bom'],['toolsUsed','⚡ Dùng dụng cụ']].map(([key,label])=>{
   const best=Math.max(...g.players.map(p=>p[key]||0))
   if(!best)return ''
   return '<div><b>'+label+' ×'+best+'</b>'+g.players.filter(p=>p[key]===best).map(p=>escapeName(p.name)).join(', ')+'</div>'
 }).join('')
 const rows=[...g.players].sort((a,b)=>Number(a.out)-Number(b.out))
 return `<section class="catResult"><div class="catAward">${catArt('ginger')}</div>
 <h2>${escapeName(g.winner)} thắng!</h2>
 <p>${escapeName(g.note)}</p><div class="catHonors">${awards}</div>
 <div class="scores">${rows.map(p=>`<div>${escapeName(p.name)}${p.out?' · Đã loại':''}<span>★ ${p.wins}　🃏 ${p.count}</span></div>`).join('')}</div>
 ${restart} <button onclick="location.href=location.pathname">Về sảnh</button></section>`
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
 <section class="catBar"><button onclick="location.href=location.pathname">‹ Về sảnh</button>
 <h2>MÈO NỔ</h2><details ${open?'open':''}><summary>Nhật ký</summary><div>${g.events.map(e=>'<p>'+escapeName(e)+'</p>').join('')}</div></details></section>
 ${g.winner?catResult(restart):`
 <div class="catLine"><span>${alive}/${g.players.length} còn chơi</span><span>💣 ${g.bombs??'?'}/${total} lá</span></div>
 <div class="catFlow ${backwards?'backwards':''} ${active?.type==='reverse'?'turned':''}" role="status">
 <strong>${backwards?'Từ phải sang trái':'Từ trái sang phải'}</strong>
 <div class="seatFlow">
 <b><small>Đang chơi</small>${seatName(g.turn)}</b>
 <svg aria-hidden="true" width="52" height="22" viewBox="0 0 52 22" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
 <path d="M5 4l7 7-7 7"/><path d="M21 4l7 7-7 7"/><path d="M37 4l7 7-7 7"/></svg>
 <b><small>Tiếp theo</small>${seatName(next)}</b>
 </div></div>
 <div class="catSeats ${players.length>4?'full':'compact'}">${players.join('')}</div>
 <div class="catStage">
 <div class="catTurn"><div><h3>${title}</h3><p>${guide}</p></div>
 <div id="catClock"><strong id="timer"></strong></div></div>
 ${catCenter(mine)}
 <div class="story" role="status">${escapeName(g.note)}</div>
 </div>
 <section class="catDock">
 ${catHand(mine&&!g.placing,shields)}</section>
 `}</article>`
 const hand=$('table').querySelector('.pawScroll')
 if(hand&&hand.scrollWidth>hand.clientWidth){
   hand.insertAdjacentHTML('afterend','<small class="pawHint">↔ Vuốt ngang để xem hết bài</small>')
 }
 const focused=$('table').querySelector('.catPlayer.playing')
 if(focused){
   const row=focused.parentElement
   row.scrollLeft=focused.offsetLeft-(row.clientWidth-focused.clientWidth)/2
 }
 if(active?.type==='draw'&&active.card)revealCat(active)
 globalThis.gameSound?.extra(g)
 updateClock()
}
function revealCat(event){
 const effect=document.createElement('div')
 const hit=event.card==='bomb'
 const actor=event.actor===g.me?'Bạn':g.players[event.actor].name
 const label=hit?actor+(event.blocked?' đã gỡ bom!':' bị loại!'):'+1 '+modes.items[event.card]
 effect.className='catReveal '+(event.blocked?'saved':hit?'exploded':'found')
 effect.setAttribute('aria-hidden','true')
 effect.style.setProperty('--side',event.lane?'1':'-1')
 effect.innerHTML=`<div class="flashRing"></div><div class="catPrint">${catArt(catFaces[event.card][1])}</div><b>${escapeName(label)}</b>`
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
