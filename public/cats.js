const catLabels={shuffle:'Xáo bài',reverse:'Đảo chiều',fish:'Cá ngon',bomb:'Bom!',scan:'Soi bài',swap:'Đổi lá',ginger:'Rút trái',midnight:'Rút phải',empty:'Đã hết'}
function catArt(item){
 return `<i class="catArt art-${item}" aria-hidden="true"></i>`
}
function catHero(){
 return ['ginger','midnight','bomb'].map(item=>`<div class="catPrint">${catArt(item)}</div>`).join('')
}
function catPlayer(p,i){
 const active=i===g.turn&&!g.winner
 return `<div class="catPlayer ${active?'playing':''} ${p.out?'eliminated':''}" ${active?'aria-current="true"':''}>
 ${face(i)}<div><b>${i===g.me?'Bạn':escapeName(p.name)}</b>
 <span>${p.out?'Đã loại':`🐟 ${p.fish}　🃏 ${p.count}`}</span></div></div>`
}
function catLane(count,i,mine){
 const known=g.memo[i]
 const item=count?(known||(i?'midnight':'ginger')):'empty'
 const action=i?'Rút phải':'Rút trái'
 return `<button class="catDeck ${count?'':'spent'}" onclick="send('draw',{lane:${i}})" ${mine&&count?'':'disabled'}
 aria-label="${action}, ${count} lá${known?' · '+catLabels[item]:''}">
 <span class="catPrint">${catArt(item)}<b>${count}</b><em>${catLabels[item]}</em></span>
 </button>`
}
function catHand(mine,shields){
 const allowed={scan:!g.memo.length,swap:g.piles.every(Boolean),reverse:g.players.filter(p=>!p.out).length>2,shuffle:true}
 const faces={
   shield:['Khiên','Tự đỡ bom','midnight','🛡️'],
   scan:['Soi bài','Xem hai lá đầu','scan',''],
   swap:['Đổi lá','Đổi hai lá đầu','swap',''],
   reverse:['Đảo chiều','Đổi hướng lượt','ginger','↶'],
   shuffle:['Xáo bài','Trộn hai chồng','fish','⇄']
 }
 const cards=g.hand.map((key,i)=>{
   const [label,hint,art,icon]=faces[key]
   const tilt=Math.max(-3,Math.min(3,i-(g.hand.length-1)/2))
   return `<button class="pawCard paw-${key}" data-tool="${key}" style="--tilt:${tilt};--drop:${tilt*tilt}px"
     aria-label="${label} · ${hint}" title="${hint}" ${mine&&allowed[key]?`onclick="send('tool',{tool:'${key}'})"`:'disabled'}>
     ${catArt(art)}${icon?`<i aria-hidden="true">${icon}</i>`:''}<b>${label}</b><span>${hint}</span></button>`
 }).join('')
 return `<div class="pawTitle"><b>Bài của bạn · ${g.hand.length} lá</b><span>${shields?'🛡️ '+shields+' khiên':'Không còn khiên'}</span></div>
 <div class="pawScroll"><div class="pawHand" role="group" aria-label="Bài trên tay">${cards||'Hết bài trên tay'}</div></div>`
}
function catResult(restart){
 const awards=[['saves','🛡️ Gỡ bom'],['toolsUsed','⚡ Dùng dụng cụ'],['fish','🐟 Săn cá']].map(([key,label])=>{
   const best=Math.max(...g.players.map(p=>p[key]||0))
   if(!best)return ''
   return '<div><b>'+label+' ×'+best+'</b>'+g.players.filter(p=>p[key]===best).map(p=>escapeName(p.name)).join(', ')+'</div>'
 }).join('')
 const rows=[...g.players].sort((a,b)=>Number(a.out)-Number(b.out)||b.fish-a.fish)
 return `<section class="catResult"><div class="catAward">${catArt('ginger')}</div>
 <h2>${escapeName(g.winner)} thắng!</h2>
 <p>${escapeName(g.note)}</p><div class="catHonors">${awards}</div>
 <div class="scores">${rows.map(p=>`<div>${escapeName(p.name)}${p.out?' · Đã loại':''}<span>🐟 ${p.fish}　🃏 ${p.count}</span></div>`).join('')}</div>
 ${restart} <button onclick="location.href=location.pathname">Về sảnh</button></section>`
}
function renderCats(restart){
 const me=g.players[g.me]
 const mine=g.turn===g.me&&!g.winner
 const current=escapeName(g.players[g.turn].name)
 const shields=g.hand.filter(c=>c==='shield').length
 const total=g.piles[0]+g.piles[1]
 const alive=g.players.filter(p=>!p.out).length
 const risk=Math.round(100*g.bombs/total)
 const order=g.players.map((_,i)=>i).filter(i=>!g.players[i].out)
 if(g.catDir===-1)order.reverse()
 const next=order[(order.indexOf(g.turn)+1)%order.length]
 const open=$('table').querySelector('details')?.open
 const title=mine?(g.memo.length?'Chọn lá để rút':'Đến lượt bạn!'):'Lượt của '+current
 const players=g.players.map(catPlayer)
 const active=g.catEvent
 const deckAction=active?.type||''
 const guide=mine&&!g.hand.length?'Chọn một chồng để rút':me.out?'Bạn đã bị loại · Đang theo dõi':g.memo.length?'Chỉ bạn thấy hai lá này':mine?'Chạm lá bài để dùng hoặc rút một lá':'Chờ người chơi rút bài'
 $('table').innerHTML=`<article class="extra cats ${mine?'myPaw':''}">
 <section class="catBar"><button onclick="location.href=location.pathname">‹ Về sảnh</button>
 <h2>MÈO NỔ</h2><details ${open?'open':''}><summary>Nhật ký</summary><div>${g.events.map(e=>'<p>'+escapeName(e)+'</p>').join('')}</div></details></section>
 ${g.winner?catResult(restart):`
 <div class="catLine"><b title="Tiếp theo: ${escapeName(g.players[next].name).replaceAll('"','&quot;')}">${g.catDir===-1?'↺':'↻'} Tiếp: ${next===g.me?'Bạn':escapeName(g.players[next].name)}</b><span>${alive}/${g.players.length} còn chơi</span><span>💣 ${g.bombs??'?'}/${total} lá</span></div>
 <div class="catSeats ${players.length>4?'full':'compact'}">${players.join('')}</div>
 <div class="catStage">
 <div class="catTurn"><div><h3>${title}</h3><p>${guide}</p></div>
 <div id="catClock"><strong id="timer"></strong></div></div>
 <div class="lanes ${deckAction}">${g.piles.map((n,i)=>catLane(n,i,mine)).join('')}<span class="versus" style="--risk:${risk}%" title="Tỉ lệ bom trong hai chồng"><b>${risk}%</b></span></div>
 <div class="story" role="status">${escapeName(g.note)}</div>
 </div>
 <section class="catDock">
 <div class="catStats"><b>🐟 ${me.fish} cá</b><span class="fishMeter">${[0,1,2].map(i=>'<i class="'+(me.fish%3>i?'filled':'')+'"></i>').join('')}</span><span>Thêm ${3-me.fish%3} cá nhận khiên</span></div>
 ${catHand(mine,shields)}</section>
 `}</article>`
 const focused=$('table').querySelector('.catPlayer.playing')
 if(focused){
   const row=focused.parentElement
   row.scrollLeft=focused.offsetLeft-(row.clientWidth-focused.clientWidth)/2
 }
 if(active?.type==='draw')revealCat(active)
 globalThis.gameSound?.extra(g)
 updateClock()
}
function revealCat(event){
 const effect=document.createElement('div')
 const hit=event.card==='bomb'
 const actor=event.actor===g.me?'Bạn':g.players[event.actor].name
 const label=hit?actor+(event.blocked?' đã đỡ bom!':' bị loại!'):event.card==='fish'?'+1 cá':'+1 '+catLabels[event.card]
 effect.className='catReveal '+(event.blocked?'saved':hit?'exploded':'found')
 effect.setAttribute('aria-hidden','true')
 effect.style.setProperty('--side',event.lane?'1':'-1')
 effect.innerHTML=`<div class="flashRing"></div><div class="catPrint">${catArt(event.card)}</div><b>${escapeName(label)}</b>`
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
