function cityPawn(i){
 return `<span id="cityPin${i}" class="cityPawn${i===g.me?" myPin":""}${i===g.turn?' currentPawn':''}" style="--pin:${seatColors[i]}" role="img" aria-label="Người chơi ${i+1}">
 <svg class="citySuit" viewBox="0 0 80 48" aria-hidden="true">
 <g stroke="#211832" stroke-width="4" stroke-linejoin="round">
 <ellipse cx="26" cy="39" rx="12" ry="6" fill="#fff5cb"/><ellipse cx="54" cy="39" rx="12" ry="6" fill="#fff5cb"/>
 <path d="M20 9Q6 11 5 23Q7 32 19 26L18 36Q40 44 62 36L61 26Q73 32 75 23Q74 11 60 9Z" fill="var(--pin)"/>
 <path d="M32 15L40 30L48 15" fill="white"/></g></svg>${face(i)}</span>`
}
const cityLevels=['Nhà phố','Biệt thự','Cao ốc']
const cityInvestment=(k,lot)=>(lot.paid??party.price(k))+party.price(k)*lot.level/2
const cityMoney=n=>n.toLocaleString('vi-VN')
const citySpecial=k=>party.tax(k)?'−'+party.tax(k):k===0?'+350':k===10?'Bảo lãnh':[3,13].includes(k)?'Rút thẻ':''
function cityBuilding(level,j){
 const tree=(x,y,h)=>`<g transform="translate(${x} ${y}) scale(${h})">
 <ellipse rx="9" ry="4" fill="#10466955"/>
 <path d="M0 0v-11" stroke="#734831" stroke-width="3"/>
 <path fill="#158464" d="M0-32Q20-4 0-5Q-20-4 0-32"/>
 <path fill="#96e974" d="M0-32Q-20-4 0-5Z"/></g>`
 const height=level<0?0:[12,22,35][level]
 const y=40-height
 const windows=Array.from({length:level+1},(_,r)=>`<path d="M17 ${y+5+r*9}l4 2m5 2 4 2m8 -1 4 -2m5 -2 4 -2" stroke="#fff4a5" stroke-width="5"/>`).join('')
 return `<svg class="estate" viewBox="0 -10 68 72" aria-hidden="true">
 <path fill="#205d69" d="M1 38v6l33 17 33-17v-6Z"/>
 <path fill="#63cd9b" stroke="#d4ffe4" stroke-width="2" d="M2 38l32-16 32 16-32 16Z"/>
 ${level<0?`<path d="M13 38l21-10 21 10-21 10Z" fill="#399980" stroke="white" stroke-dasharray="4 2"/>
 <path d="M33 38V1" stroke="#674b39" stroke-width="3"/><path fill="#ff654a" d="M34 0l20 6-20 8Z"/>${tree(14,37,.86)}${tree(50,40,j%2?.58:.92)}`:`
 <path fill="#e8f4fa" d="M12 ${y}l22 11v${height}L12 40Z"/>
 <path fill="#34709d" d="M34 ${y+11}l22-11v${height}L34 51Z"/>
 <path fill="#224967" d="M15 ${y+1}l17 9v${height-2}l-17-9Z"/>
 ${windows}
 <path fill="currentColor" stroke="#fff9" d="M8 ${y}l26-13 26 13-26 13Z"/>
 ${level<2?`<path fill="#03245366" d="M34 ${y-13}l26 13-26 13Z"/><path fill="#fff7" d="M8 ${y}l26-13v8Z"/>`:`<path d="M22 5l12-6 12 6-12 6Z" fill="#fbf5e2"/>`}`}
 </svg>`
}
function cityDetails(k){
 const lot=g.board.lots[k],special=citySpecial(k)
 const title=party.tiles[k]
 if(special)return `<h3>${title} <em>${special}</em></h3><p>${party.tax(k)?'Nộp thuế khi dừng ở ô này.':k===0?'Nhận 350 mỗi lần đi qua hoặc dừng tại Bến.':k===10?'Lượt sau nghỉ một lượt hoặc trả 100 để tung ngay.':k===3?'Rút thẻ · 3 thẻ thưởng, 2 thẻ phạt.':'Rút thẻ · 2 thẻ thưởng, 3 thẻ phạt.'}</p>`
 const owner=lot?escapeName(g.players[lot.owner].name):'Chưa có chủ'
 return `<h3>${title} <em>${owner}</em></h3>
 <div class="cityRates"><b>Cấp nhà</b><b>Chi phí</b><b>Thuê / lượt</b>
 ${cityLevels.map((label,l)=>`<div class="${lot?.level===l?'built':''}"><span>${label}</span><span>${l?'+'+party.price(k)/2:'Mua '+party.price(k)}</span><strong>${party.rent(k,l)}</strong></div>`).join('')}</div>
 ${lot?`<small>Đã đầu tư ${cityInvestment(k,lot)} · ${lot.level===2?'Tối đa':'Còn '+(2-lot.level)+' lần nâng cấp'}</small>`:''}`
}
function inspectCity(k){
 $('cityInfo').innerHTML=cityDetails(k)
 $('cityPicture').innerHTML=cityScene(k)
 $('cityPanel').scrollIntoView({block:'nearest'})
 document.querySelectorAll('.cityLot').forEach((btn,index)=>btn.setAttribute('aria-pressed',String(index===k)))
}
function cityPortfolio(i){
 const properties=Object.entries(g.board.lots).filter(([,lot])=>lot.owner===i)
 const value=properties.reduce((sum,[j,l])=>sum+cityInvestment(j,l),0)
 const market=g.players[i].wealth-g.players[i].cash
 $('cityAssets').innerHTML=`<div class="assetTotal">${properties.length} nhà · Vốn đầu tư <strong>${cityMoney(value)}</strong>${value!==market?`<small>Giá trị tính hạng · ${cityMoney(market)}</small>`: ''}</div>
 <div class="assetList">${properties.map(([j,l])=>{
   const price=party.price(j),level=l.level
   return `<article style="--roof:${seatColors[i]}">
   ${cityBuilding(level,j)}
   <div><b>${party.tiles[j]}</b> · ${cityLevels[level]}<small>Giá mua ${l.paid??price} · Đã đầu tư ${cityInvestment(j,l)}</small>
   <small>${level===2?'Đã đạt cấp tối đa':'Nâng cấp '+price/2+' → Thuê '+party.rent(j,level+1)}</small></div>
   <strong><small>Thuê / lượt</small>${party.rent(j,level)}</strong></article>`
 }).join('')||'<p>Chưa sở hữu nhà nào.</p>'}</div>`
}
function locateInvestor(i){
 const k=g.players[i].pos
 const tile=document.querySelectorAll('.cityLot')[k]
 tile.click()
 document.querySelector('.cityBoard').scrollIntoView({block:'nearest'})
 const portfolio=document.querySelector('.cityPortfolio')
 portfolio.open=true
 $('cityOwner').value=i
 cityPortfolio(i)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   tile.querySelector('.tileName').animate([{scale:1},{scale:1.3,boxShadow:'0 0 15px gold'},{scale:1}],{duration:610,iterations:2})
 }
}
function cityScene(index,old=false){
 const position=index%2*100+'% '+(Math.floor(index/2)%2)*100+'%'
 return `<div class="cityScene ${old?'departing':'arriving'}" data-stop="${index}" style="background-image:url(/city-view-${Math.floor(index/4)}.jpg);background-position:${position}" aria-hidden="true"></div>`
}

// The flat board stays playable while the optional WebGL module loads.
let cityWorld,cityLoader,cityNight=false
function showWorld(board,timing){
 function attach(){
   if(board.isConnected)cityWorld.attach(board,g,seatColors,timing)
 }
 if(cityWorld){
   try{attach()}catch(error){cityWorld.fallback();console.warn(error)}
   return
 }
 cityLoader??=import('./city-world.mjs').then(module=>cityWorld=module.createWorld())
 cityLoader.then(attach).catch(error=>{
   cityWorld?.fallback()
   console.warn('Dùng bàn cờ nhẹ',error)
 })
}

const cityIcon=key=>{
 const d={
   back:'M19 12H5m7-7-7 7 7 7',
   moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',
   sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
   spin:'M3 9c1-3 5-5 9-5 5 0 10 3 10 8s-5 8-10 8c-4 0-8-2-9-5M2 4v6h6M12 10v4',
   expand:'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5',
   pin:'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0ZM14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
   home:'M2 11 12 3l10 8M5 10v11h14V10M10 21v-7h4v7',
   log:'M6 3h13v18H6zM4 8h4m-4 8h4m3-8h5m-5 4h5m-5 4h3',
   money:'M4 7V5l13-3v5M3 7h18v14H3zM21 12h-6v4h6',
   gavel:'m4 5 3-3 8 8-3 3ZM10 5l3-3 5 5-3 3m-5 1 10 10M3 21h9M5 18h5',
   trophy:'M7 3h10v8a5 5 0 0 1-10 0ZM7 5H3v2q0 5 4 5m10-7h4v2q0 5-4 5m-5 4v5m-5 0h10',
   clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 6v6l4 2'
 }[key]
 return `<svg class="cityGlyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
}
function cityTile(label,j,k){
 const x=j<5?j:j<10?5:j<15?15-j:0
 const z=j<5?0:j<10?j-5:j<15?5:20-j
 const lot=g.board.lots[j],special=citySpecial(j)
 const amount=special||(lot?party.rent(j,lot.level):party.price(j))
 const description=lot?'Người chơi '+(lot.owner+1)+', '+cityLevels[lot.level]+', thuê '+amount:special||'Mua '+amount
 const pins=g.players.map((q,i)=>q.out||q.pos!==j?'':cityPawn(i)).join('')
 return `<button class="cityLot ${special?'civic':''} ${lot?'ownedLot':''}" style="--x:${50+(x-z)*7.9}%;--y:${15+(x+z)*7.4}%;--roof:${seatColors[lot?.owner]||'#e2f8ff'}" aria-label="${label}, ${description}" onclick="inspectCity(${j})" aria-pressed="${j===k}">
 <span class="tileArt">${special?(party.tax(j)?'🏛️':j===0?'⛵':j===10?'🔒':j===3?'🎁':'🔮'):cityBuilding(lot?.level??-1,j)}</span>
 <span class="tileName">${lot?`<b>${lot.owner+1}</b>`:''}${label}<small>${lot?'<span>Thuê </span>'+amount+' ★'+(lot.level+1):amount}</small></span>
 <span class="cityPins">${pins}</span></button>`
}
function cityOffer(k,mine,restart){
 const a=g.board,q=a.auction,p=g.players[g.turn],lot=a.lots[k]
 const btn=(action,text,primary=false)=>`<button class="${primary?'gold':''}" onclick="playMove('${action}')">${text}</button>`
 let heading=party.tiles[p.pos],detail='Tung xúc xắc để di chuyển',controls=btn('roll','Tung xúc xắc',true)
 if(g.winner){
   heading='Kết thúc ván'
   detail=escapeName(g.winner)+' thắng!'
   controls=g.me===0?restart:'Chờ chủ phòng'
 }else if(q){
   heading='Đấu giá · '+party.tiles[q.k]
   detail=(q.leader==null?'Khởi điểm '+q.next:escapeName(g.players[q.leader].name)+' trả '+q.price)+' · Giá gốc '+party.price(q.k)
   controls=btn('bid','Trả '+q.next,true)+btn('withdraw','Rút lui')
 }else if(p.jailed){
   heading='Đang ở Nhà tù'
   detail=p.cash>=100?'Trả 100 để tung ngay hoặc nghỉ lượt':'Không đủ 100 để bảo lãnh'
   controls=(p.cash>=100?btn('bail','Trả 100 & tung',true):'')+btn('release','Nghỉ lượt',p.cash<100)
 }else if(a.offer){
   heading=party.tiles[k]+' · '+cityLevels[lot?lot.level+1:0]
   detail='Thuê '+(lot?party.rent(k,lot.level)+' → ':'')+party.rent(k,lot?lot.level+1:0)+' · Ví còn '+cityMoney(p.cash-a.offer)
   controls=btn('buy',(lot?'Nâng cấp':'Mua nhà')+' · '+a.offer,true)+btn('pass',lot?'Bỏ qua':'Đấu giá')
 }else if(!mine)detail='Đang chờ tung xúc xắc'
 return `<div class="cityDeal ${q?'bidding':''}">
 <div class="cityHeadline"><span class="cityDie" role="img" aria-label="${a.die?'Tung được '+a.die:'Xúc xắc'}"></span>
 <div><strong>${q?cityIcon('gavel')+' ':''}${heading}</strong><small>${detail}</small></div></div>
 <div class="cityActions">${mine||g.winner?controls:`<span class="waitingTurn">Chờ ${escapeName(p.name)}<span>•••</span></span>`}</div></div>`
}
function cityPage(restart){
 const previous=document.querySelector('.cityScene.arriving')?.dataset.stop
 const owner=Number($('cityOwner')?.value??g.me)
 const sideScroll=document.querySelector('.citySide')?.scrollTop||0
 const assetScroll=$('cityAssets')?.querySelector('.assetList')?.scrollTop||0
 const expanded=!!document.querySelector('.cityRoom.expanded')
 const openPanels=Array.from(document.querySelectorAll('.cityRoom details'),d=>d.open)
 const a=g.board,p=g.players[g.turn],me=g.players[g.me],mine=g.turn===g.me
 const last=g.players[a.last??g.turn],k=a.auction?.k??a.auctionResult?.k??last.pos,lot=a.lots[k]
 const lots=Object.entries(a.lots)
 const name=i=>escapeName(g.players[i].name)
 const transition=previous!=null&&a.rolled&&Number(previous)!==k
 const delay=matchMedia('(prefers-reduced-motion: reduce)').matches?0:party.cityArrival(a)
 const recipient=a.changes?.[g.me]?g.me:a.auctionResult?.winner??a.last
 const change=a.changes?.[recipient]||0
 const purchase=!!(lot&&!a.rolled&&a.changes?.[lot.owner]<0)
 const headline=g.winner?'Kết thúc ván':last.out?'Phá sản':a.auction?'Đang đấu giá':a.auctionResult?(purchase?'Đã chốt đấu giá':'Không có người mua'):a.released?'Đã ra tù':a.card?a.card.title:purchase?(lot.level?'Nâng cấp thành công':'Mua nhà thành công'):
   a.last==null?'Bắt đầu hành trình':!a.rolled?'Bỏ qua giao dịch':party.tax(k)?'Nộp thuế':
   a.offer?(lot?'Có thể nâng cấp':'Có thể mua nhà'):lot&&lot.owner!==a.last?'Thanh toán tiền thuê':party.tiles[k]
 const tone=purchase?'purchase':change>0?'income':change<0?'expense':'neutral'
 const cashFX=(a.changes||[]).map((amount,i)=>amount?`<span class="${amount>0?'income':'expense'}">${i===g.me?'Bạn':name(i)} <b>${amount>0?'+':'−'}${cityMoney(Math.abs(amount))}</b></span>`:'').join('')
 const cells=party.tiles.map((label,j)=>cityTile(label,j,k)).join('')
 const standings=g.players.map((q,i)=>({q,i})).sort((a,b)=>Number(a.q.out)-Number(b.q.out)||b.q.wealth-a.q.wealth)
 const roster=standings.map(({q,i},rank)=>{
   const owned=lots.filter(([,l])=>l.owner===i)
   const delta=a.changes?.[i]
   return `<button type="button" ${q.out?'disabled':''} title="Xem vị trí và nhà sở hữu" onclick="locateInvestor(${i})" class="investor ${delta?delta>0?'income':'expense':''} ${i===g.turn&&!g.winner?'acting':''}" style="--pin:${seatColors[i]}">
    <span class="rank">${rank+1}</span><span class="cityPlayer">${face(i)}<i>${i+1}</i></span><div><b>${name(i)}${i===g.me?' · Bạn':''}</b>
    <small>${q.out?'Phá sản':q.jailed?'Đang ở Nhà tù':'Ví '+cityMoney(q.cash)+' · '+owned.length+' nhà'}</small></div>
    <strong>${cityMoney(q.wealth)}${delta?`<small class="${delta>0?'gain':'loss'}">${delta>0?'+':''}${delta}</small>`:''}</strong></button>`
 }).join('')
 const markers=g.players.map((q,i)=>{
   if(q.out||i!==g.me&&(i!==g.turn||g.winner||q.pos===me.pos&&!me.out))return ''
   const x=q.pos<5?q.pos:q.pos<10?5:q.pos<15?15-q.pos:0,z=q.pos<5?0:q.pos<10?q.pos-5:q.pos<15?5:20-q.pos
   return `<span data-actor="${i}" class="actorTag ${i===g.me?'self':''}" style="--x:${50+(x-z)*7.9}%;--y:${9+(x+z)*7.4}%">${i===g.me?'Bạn':'Lượt '+(i+1)}</span>`
 }).join('')
 const owned=lots.filter(([,l])=>l.owner===g.me)
 const turnText=a.auction?(mine?'Bạn ra giá':name(g.turn)+' ra giá'):mine?'Đến lượt bạn':'Lượt của '+name(g.turn)
 $('table').innerHTML=`<article class="cityRoom ${expanded?'expanded':''}" style="--arrival:${delay}ms">
 <div class="cityTop"><button onclick="returnToLobby()" aria-label="Về sảnh">${cityIcon('back')}<span>Về sảnh</span></button><strong>Cờ Tỉ Phú</strong>
 <span class="cityRound" data-round="${a.cycle}/20" style="--progress:${a.cycle*5}%">Vòng ${a.cycle}/20</span></div>
 <div class="cityLayout">
 <div class="cityMain">
 <div class="cityBoard">
 ${cells}${markers}
 ${delay?`<div class="cityTurn traveling" style="--pin:${seatColors[a.last]}">${face(a.last)}<strong>${a.last===g.me?'Bạn':name(a.last)} đi ${a.die} ô</strong></div>`:''}
 <div class="cityTurn ${mine?'myTurn':''}" role="status" style="--pin:${seatColors[g.turn]}">
 ${g.winner?cityIcon('trophy')+' Kết thúc ván':`${face(g.turn)}<strong>${turnText}</strong><time id="timer"></time>`}</div>
 <div class="cityTools">
 <button class="cityNight" hidden></button>
 <button class="citySpin" hidden aria-label="Xoay bàn cờ 90 độ" title="Xoay bàn cờ">${cityIcon('spin')}</button>
 <button id="cityExpand" aria-label="Phóng to bàn cờ" title="Phóng to bàn cờ" aria-pressed="${expanded}">${cityIcon('expand')}</button></div>
 <div class="cityLocation">${cityIcon('pin')}${me.out?'Đã phá sản':'Bạn · '+party.tiles[me.pos]}</div>
 <div class="cityPocket">${cityIcon('money')}${cityMoney(me.cash)}</div>
 ${delay?'<div class="toss" aria-hidden="true"><span class="cityDie"></span></div>':''}
 ${g.winner&&!matchMedia('(prefers-reduced-motion: reduce)').matches?`<span class="cityFestival" aria-hidden="true">${Array.from({length:60},(_,i)=>`<i style="left:${(i*41)%100}%;--lag:${(i%17)*.088}s;--confetti:${['#ffdd52','#fe5f78','#fcfcff','#76ffe4','#bd97ff'][i%5]}"></i>`).join('')}</span>`:''}
 <div class="cityFocus">
 ${g.winner?`<div class="cityWin">${cityIcon('trophy')}<small>Nhà đầu tư số 1</small><strong>${escapeName(g.winner)}</strong><b>${cityMoney(standings[0].q.wealth)}</b></div>`:
 a.card?`<div class="fortune ${a.card.delta<0?'bad':''}"><small>${party.tiles[k]} · ${last===me?'Bạn':name(a.last)}</small><strong>${a.card.title}</strong><b>${a.card.delta>0?'+':''}${a.card.delta}</b></div>`:
 a.auction?`<div class="bidCard">${cityIcon('gavel')}<strong>${party.tiles[k]}</strong><small>${a.auction.leader==null?'Khởi điểm':name(a.auction.leader)}</small><b>${a.auction.price||a.auction.next}</b></div>`:
 cashFX?`<div class="cashFX" aria-hidden="true">${purchase?'<strong>'+headline+'</strong>':''}${cashFX}</div>`:''}
 </div></div>
 ${cityOffer(k,mine,restart)}
 <div class="cityNews ${tone}" aria-live="polite">
 ${cityIcon(a.auction?'gavel':purchase?'home':'log')}<div><strong>${headline}</strong><small>${escapeName(g.note||'Chọn một ô trên bàn cờ để xem bảng giá.')}</small></div>
 ${change?`<b>${recipient===g.me?'Bạn':name(recipient)} ${change>0?'+':'−'}${cityMoney(Math.abs(change))}</b>`:''}</div>
 </div>
 <aside class="citySide">
 <div class="cityWallet"><div>Tiền mặt<strong>${cityMoney(me.cash)}</strong></div><div>Nhà đất · ${owned.length}<strong>${cityMoney(me.wealth-me.cash)}</strong></div><div>Tổng tài sản<strong>${cityMoney(me.wealth)}</strong></div></div>
 <section id="cityPanel"><div id="cityPicture">${transition?cityScene(Number(previous),true):''}${cityScene(k)}</div><div id="cityInfo">${cityDetails(k)}</div></section>
 <section class="cityStandings"><h3>${cityIcon('trophy')} Bảng xếp hạng <em>Tài sản</em></h3>${roster}</section>
 <details class="cityPortfolio"><summary>${cityIcon('home')} Nhà sở hữu</summary>
 <select id="cityOwner" aria-label="Chọn chủ nhà" onchange="cityPortfolio(Number(this.value))">${g.players.map((q,i)=>`<option value="${i}" ${i===owner?'selected':''}>${i===g.me?'Bạn':name(i)}</option>`).join('')}</select>
 <div id="cityAssets"></div></details>
 <details class="cityJournal"><summary>${cityIcon('log')} Sổ giao dịch</summary>${(a.log||[]).map(entry=>'<div>'+escapeName(entry)+'</div>').join('')||'Chưa có giao dịch.'}</details>
 </aside></div></article>`
 document.querySelectorAll('.cityRoom details').forEach((d,i)=>d.open=!!openPanels[i])
 const expand=$('cityExpand')
 if(expanded){
   expand.title='Thu nhỏ bàn cờ'
   expand.setAttribute('aria-label',expand.title)
 }
 expand.onclick=()=>{
   const on=expand.closest('.cityRoom').classList.toggle('expanded')
   expand.setAttribute('aria-pressed',String(on))
   expand.title=on?'Thu nhỏ bàn cờ':'Phóng to bàn cờ'
   expand.setAttribute('aria-label',expand.title)
   window.scrollTo(0,0)
 }
 cityPortfolio(owner)
 document.querySelector('.citySide').scrollTop=sideScroll
 $('cityAssets').querySelector('.assetList').scrollTop=assetScroll
 rollCube(document.querySelector('.cityHeadline .cityDie'),a.die||1,delay?party.cityRollTime:0)
 if(delay){
   rollCube(document.querySelector('.toss .cityDie'),a.die,party.cityRollTime)
   // Prevent an accidental double tap from purchasing a property during the roll.
   const actions=document.querySelector('.cityActions')
   const traveling=document.querySelector('.traveling')
   actions.inert=true
   setTimeout(()=>{
     actions.inert=false
     traveling.remove()
   },delay)
 }
 const night=document.querySelector('.cityNight')
 function lightIcon(){
   night.innerHTML=cityIcon(cityNight?'sun':'moon')
   night.title=cityNight?'Chuyển sang ban ngày':'Chuyển sang ban đêm'
   night.setAttribute('aria-label',night.title)
 }
 lightIcon()
 night.onclick=()=>{
   cityNight=!cityNight
   lightIcon()
   cityWorld.lighting(cityNight)
 }
 showWorld(document.querySelector('.cityBoard'),{delay,k,purchase,night:cityNight,roll:party.cityRollTime,step:party.cityStepTime,inspect:inspectCity})
 globalThis.gameSound?.city?.(g,change,purchase,delay)
 if(!g.winner)updateClock()
}
