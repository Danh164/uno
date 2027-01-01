function cityPawn(i){
 return `<span id="cityPin${i}" class="cityPawn${i===g.me?" myPin":""}${i===g.turn?' currentPawn':''}" style="--pin:${seatColors[i]}" role="img" aria-label="Người chơi ${i+1}">
 <svg class="citySuit" viewBox="0 0 80 48" aria-hidden="true">
 <g stroke="#211832" stroke-width="4" stroke-linejoin="round">
 <ellipse cx="26" cy="39" rx="12" ry="6" fill="#fff5cb"/><ellipse cx="54" cy="39" rx="12" ry="6" fill="#fff5cb"/>
 <path d="M20 9Q6 11 5 23Q7 32 19 26L18 36Q40 44 62 36L61 26Q73 32 75 23Q74 11 60 9Z" fill="var(--pin)"/>
 <path d="M32 15L40 30L48 15" fill="white"/></g></svg>${face(i)}</span>`
}
const cityLevels=cityEstate.levels
const cityInvestment=cityEstate.investment
const cityMoney=n=>n.toLocaleString('vi-VN')
const citySpecial=k=>cityRules.special[k]?.[1]||''
function cityCoords(j){
 const x=j<8?j:j<16?8:j<24?24-j:0
 const z=j<8?0:j<16?j-8:j<24?8:32-j
 return [50+(x-z)*5.4,11+(x+z)*4.88]
}
function cityBuilding(level,j){
 const tree=(x,y,h)=>`<g transform="translate(${x} ${y}) scale(${h})">
 <ellipse rx="9" ry="4" fill="#10466955"/>
 <path d="M0 0v-11" stroke="#734831" stroke-width="3"/>
 <path fill="#158464" d="M0-32Q20-4 0-5Q-20-4 0-32"/>
 <path fill="#96e974" d="M0-32Q-20-4 0-5Z"/></g>`
 const height=level<0?0:[11,17,23,30,36][level]
 const y=40-height
 const windows=Array.from({length:level+1},(_,r)=>`<path d="M17 ${y+4+r*6}l4 2m5 2 4 2m8 -1 4 -2m5 -2 4 -2" stroke="#fff4a5" stroke-width="5"/>`).join('')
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
function inspectCity(k){
 $('cityInfo').innerHTML=cityDetails(k)
 $('cityPicture').innerHTML=cityScene(k)
 $('cityPanel').scrollIntoView({block:'nearest'})
 document.querySelectorAll('.cityLot').forEach((btn,index)=>btn.setAttribute('aria-pressed',String(index===k)))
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
 const gallery=[0,1,2,3,4,null,6,7,8,9,null,11,12,13,14,15,null,17,18,19,null,5,16,null,null,9,null,7,null,6,3,14]
 const photo=gallery[index]
 if(photo==null)return `<div class="cityScene specialScene ${old?'departing':'arriving'}" data-stop="${index}" aria-hidden="true"><span>${cityRules.special[index][0]}</span>${party.tiles[index]}</div>`
 const position=photo%2*100+'% '+(Math.floor(photo/2)%2)*100+'%'
 return `<div class="cityScene ${old?'departing':'arriving'}" data-stop="${index}" style="background-image:url(/city-view-${Math.floor(photo/4)}.jpg);background-position:${position}" aria-hidden="true"></div>`
}

// The flat board stays playable while the optional WebGL module loads.
let cityWorld,cityLoader,cityNight,cityCinema=true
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
   film:'M3 5h18v14H3zM3 10h18M8 5l-3 5m9-5-3 5m9-5-3 5',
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
 const [x,z]=cityCoords(j)
 const lot=g.board.lots[j],special=citySpecial(j)
 const labelSide=j%8===0?'corner':j<8?'ne':j<16?'se':j<24?'sw':'nw'
 const amount=lot?.mortgage?'Cầm cố':special||(lot?cityEstate.nextRent(g,j,lot.level):party.price(j))
 const description=lot?'Người chơi '+(lot.owner+1)+', '+cityLevels[lot.level]+', thuê '+amount:special||'Mua '+amount
 const pins=g.players.map((q,i)=>q.out||q.pos!==j?'':cityPawn(i)).join('')
 return `<button class="cityLot ${special?'civic':''} ${lot?'ownedLot':''}" style="--x:${x}%;--y:${z}%;--group:${cityEstate.color(j)||"#ffc360"};--roof:${seatColors[lot?.owner]||'#e2f8ff'}" aria-label="${label}, ${description}" onclick="inspectCity(${j})" aria-pressed="${j===k}">
 <span class="tileArt">${special?cityRules.special[j][0]:cityBuilding(lot?.level??-1,j)}</span>
 <span class="tileName ${labelSide}">${lot?`<b>${lot.owner+1}</b>`:''}${label}<small>${lot&&!lot.mortgage?amount+' ★'+(lot.level+1):amount}</small></span>
 <span class="cityPins">${pins}</span></button>`
}
// The board remains informative for observers and after closing a decision.
function cityDecision(k){
 const a=g.board,p=g.players[g.turn],lot=a.lots[k]
 const card=a.draw?.card
 if(a.debt)return ['Thiếu '+cityMoney(a.debt.fee-p.cash),a.debt.reason,'Chọn nhà bán']
 if(card)return [card.title,(card.delta>0?'+':'−')+cityMoney(Math.abs(card.delta))+' · Chờ xác nhận','Đọc thẻ']
 if(a.draw)return [party.tiles[k],'Đang chờ rút thẻ','Xem bộ thẻ']
 if(a.offer)return [party.tiles[k],(lot?'Nâng cấp':'Mua nhà')+' · '+cityMoney(a.offer),'Xem nhà']
 if(!a.arrival)return
 let label=citySpecial(k)
 if(!label){
   if(!lot)label='Chưa đủ tiền mua'
   else if(lot.mortgage)label='Đang thế chấp'
   else if(lot.owner===g.turn)label=cityLevels[lot.level]
   else if(p.shield||a.style==='teams'&&lot.owner%2===g.turn%2)label='Miễn tiền thuê'
   else label='Tiền thuê · '+cityMoney(cityEstate.nextRent(g,k,lot.level))
 }
 return [party.tiles[k],label,'Xem ô']
}
function cityDecisionCard(decision,k,mine,delay){
 const [heading,detail,action]=decision,a=g.board
 const symbol=a.debt?'money':a.draw?'log':cityRules.special[k]?'pin':'home'
 const tone=a.debt||a.draw?.card?.delta<0?'loss':a.draw?.card?'gain':''
 const content=`<small>${cityIcon(symbol)} ${mine?'Bạn':escapeName(g.players[g.turn].name)} · Ô ${k+1}</small>
 <strong>${heading}</strong><span>${detail}</span>`
 if(!mine)return `<div class="decisionCard ${tone}">${content}</div>`
 return `<button type="button" class="decisionCard ${tone}" aria-haspopup="dialog" ${delay?'inert':''}
  onclick="${a.debt?'cityDebtUI':'cityStopUI'}(0)">${content}<b>${action} ›</b></button>`
}
function cityOffer(k,mine,restart,decision){
 const a=g.board,q=a.auction,p=g.players[g.turn],lot=a.lots[k]
 if(a.trade)return '<div class="cityDeal">'+cityFinanceOffer()+'</div>'
 const btn=(action,text,primary=false)=>`<button class="${primary?'gold':''}" onclick="playMove('${action}')">${text}</button>`
 let heading=party.tiles[p.pos],detail='Tung xúc xắc để di chuyển',controls=btn('roll','Tung xúc xắc',true)
 if(g.winner){
   heading='Kết thúc ván'
   detail=escapeName(g.winner)
   controls=`<button onclick="document.querySelector('.cityResults').scrollIntoView({block:'start'})">Thống kê</button>`+(g.me===0?restart:'Chờ chủ phòng')
 }else if(a.debt){
   heading='Chọn tài sản để trả nợ'
   detail=decision[1]+' · Còn thiếu '+cityMoney(a.debt.fee-p.cash)
   controls='<button class="gold" onclick="cityDebtUI(0)">Chọn nhà bán</button>'
 }else if(a.draw||a.arrival){
   heading=decision[0]
   detail=decision[1]
   controls=`<button class="gold" onclick="cityStopUI(0)">${decision[2]}</button>`
 }else if(a.airport){
   heading='Sân bay'
   detail='Bay miễn phí đến một khu đất'
   controls=`<button class="gold" onclick="cityPicker('airport')">Chọn điểm đến</button>`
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
   detail='Thuê '+(lot?cityEstate.nextRent(g,k,lot.level)+' → ':'')+cityEstate.nextRent(g,k,lot?lot.level+1:0,g.turn)+' · Ví còn '+cityMoney(p.cash-a.offer)
   controls=btn('buy',(lot?'Nâng cấp':'Mua nhà')+' · '+a.offer,true)+btn('pass',lot?'Bỏ qua':'Đấu giá')
 }else if(!mine)detail='Đang chờ tung xúc xắc'
 return `<div class="cityDeal ${q?'bidding':''}">
 <div class="cityHeadline"><span class="cityDie" role="img" aria-label="${a.die?'Tung được '+a.die:'Xúc xắc'}"></span>
 <div><strong>${q?cityIcon('gavel')+' ':''}${heading}</strong><small>${detail}</small></div></div>
 <div class="cityActions">${mine||g.winner?controls:`<span class="waitingTurn">Chờ ${escapeName(p.name)}<span>•••</span></span>`}</div></div>`
}
function cityPage(restart){
 const previous=document.querySelector('#cityPicture .cityScene.arriving')?.dataset.stop
 const owner=Number($('cityOwner')?.value??g.me)
 const sideScroll=document.querySelector('.citySide')?.scrollTop||0
 const assetScroll=$('cityAssets')?.querySelector('.assetList')?.scrollTop||0
 const expanded=!!document.querySelector('.cityRoom.expanded')
 const openPanels=Array.from(document.querySelectorAll('.cityRoom details'),d=>d.open)
 const a=g.board,p=g.players[g.turn],me=g.players[g.me],mine=g.turn===g.me
 const last=g.players[a.last??g.turn]
 const k=a.debt?p.pos:a.trade?.k??a.auction?.k??a.auctionResult?.k??last.pos
 const lot=a.lots[k],decision=cityDecision(k)
 const lots=Object.entries(a.lots)
 const name=i=>escapeName(g.players[i].name)
 const transition=previous!=null&&a.rolled&&Number(previous)!==k
 const delay=matchMedia('(prefers-reduced-motion: reduce)').matches?0:party.cityArrival(a)
 const recipient=a.changes?.[g.me]?g.me:a.auctionResult?.winner??a.last
 const change=a.changes?.[recipient]||0
 const purchase=a.build===k||a.auctionResult?.winner!=null
 const headline=g.winner?'Kết thúc ván':last.out?'Phá sản':a.debt?'Cần thanh toán':a.draw?(a.draw.card?'Chờ xác nhận':'Chờ rút thẻ'):
   a.arrival?'Dừng tại '+party.tiles[k]:a.airport?'Chọn điểm đến':a.finance?'Giao dịch nhà đất':a.skill?cityRules.skills[a.skill][1]:a.auction?'Đang đấu giá':a.auctionResult?(purchase?'Đã chốt đấu giá':'Không có người mua'):a.released?'Đã ra tù':a.card?a.card.title:purchase?(lot.level?'Nâng cấp thành công':'Mua nhà thành công'):
   a.last==null?'Bắt đầu hành trình':a.offer?(lot?'Có thể nâng cấp':'Có thể mua nhà'):
   a.resolved!=null?(party.tax(k)?'Nộp thuế':party.tiles[k]):change?'Thanh toán':'Kết thúc lượt'
 const tone=purchase?'purchase':change>0?'income':change<0?'expense':'neutral'
 const cashFX=(a.changes||[]).map((amount,i)=>amount?`<span class="${amount>0?'income':'expense'}">${i===g.me?'Bạn':name(i)} <b>${amount>0?'+':'−'}${cityMoney(Math.abs(amount))}</b></span>`:'').join('')
 const cells=party.tiles.map((label,j)=>cityTile(label,j,k)).join('')
 const standings=g.players.map((q,i)=>({q,i})).sort((a,b)=>Number(a.q.out)-Number(b.q.out)||b.q.wealth-a.q.wealth||a.q.exitRank-b.q.exitRank)
 const roster=standings.map(({q,i},rank)=>{
   const owned=lots.filter(([,l])=>l.owner===i)
   const delta=a.changes?.[i]
   return `<button type="button" ${q.out?'disabled':''} title="Xem vị trí và nhà sở hữu" onclick="locateInvestor(${i})" class="investor ${delta?delta>0?'income':'expense':''} ${i===g.turn&&!g.winner?'acting':''}" style="--pin:${seatColors[i]}">
    <span class="rank">${rank+1}</span><span class="cityPlayer">${face(i)}<i>${i+1}</i></span><div><b>${name(i)}${i===g.me?' · Bạn':''}${a.style==='teams'?' · '+cityTeam(i):''}${q.shield?' 🛡️':''}${q.double?' ×2':''}</b>
    <small>${q.out?'Phá sản':q.jailed?'Đang ở Nhà tù':'Ví '+cityMoney(q.cash)+' · '+owned.length+' nhà'}</small></div>
    <strong>${cityMoney(q.wealth)}${delta?`<small class="${delta>0?'gain':'loss'}">${delta>0?'+':''}${delta}</small>`:''}</strong></button>`
 }).join('')
 const markers=g.players.map((q,i)=>{
   if(q.out||i!==g.me&&(i!==g.turn||g.winner||q.pos===me.pos&&!me.out))return ''
   const [x,z]=cityCoords(q.pos)
   return `<span data-actor="${i}" class="actorTag ${i===g.me?'self':''}" style="--x:${x}%;--y:${z-4}%">${i===g.me?'Bạn':'Lượt '+(i+1)}</span>`
 }).join('')
 const owned=lots.filter(([,l])=>l.owner===g.me)
 const nightMode=cityNight??(Math.floor((a.cycle-1)/4)%2===1)
 const rounds=a.cycle+'/'+(a.limit||'∞')
 const turnText=a.debt?(mine?'Bạn cần trả nợ':name(g.turn)+' trả nợ'):a.trade?(mine?'Bạn trả lời':'Chờ '+name(g.turn)):a.auction?(mine?'Bạn ra giá':name(g.turn)+' ra giá'):mine?'Đến lượt bạn':'Lượt của '+name(g.turn)
 $('table').innerHTML=`<article class="cityRoom ${expanded?'expanded':''}" style="--arrival:${delay}ms">
 <div class="cityTop"><button onclick="returnToLobby()" aria-label="Về sảnh">${cityIcon('back')}<span>Về sảnh</span></button><strong>Cờ Tỉ Phú</strong>
 <span class="cityRound" data-round="${rounds}" style="--progress:${a.cycle*100/(a.limit||a.cycle)}%">Vòng ${rounds}</span><span class="cityStyleBadge">${cityRules.styles[a.style]}</span></div>
 <div class="cityLayout">
 <div class="cityMain">
 ${cityEventBanner()}<div class="cityBoard">
 ${cells}${markers}
 ${delay?`<div class="cityTurn traveling" style="--pin:${seatColors[a.last]}">${face(a.last)}<strong>${a.last===g.me?'Bạn':name(a.last)} ${a.die?'đi '+a.die+' ô':a.rail?'đi tàu':'đang bay'}</strong></div>`:''}
 <div class="cityTurn ${mine?'myTurn':''}" role="status" style="--pin:${seatColors[g.turn]}">
 ${g.winner?cityIcon('trophy')+' Kết thúc ván':`${face(g.turn)}<strong>${turnText}</strong><time id="timer"></time>`}</div>
 <div class="cityTools">
 <button class="cityCinema" hidden aria-label="Camera theo quân" title="Camera theo quân" aria-pressed="${cityCinema}">${cityIcon('film')}</button>
 <button class="cityNight" hidden></button>
 <button class="citySpin" hidden aria-label="Xoay bàn cờ 90 độ" title="Xoay bàn cờ">${cityIcon('spin')}</button>
 <button id="cityExpand" aria-label="Phóng to bàn cờ" title="Phóng to bàn cờ" aria-pressed="${expanded}">${cityIcon('expand')}</button></div>
 <div class="cityLocation">${cityIcon('pin')}${me.out?'Đã phá sản':'Bạn · '+party.tiles[me.pos]}</div>
 <div class="cityPocket">${cityIcon('money')}${cityMoney(me.cash)}</div>
 ${delay&&a.die?'<div class="toss" aria-hidden="true"><span class="cityDie"></span></div>':''}
 ${g.winner&&a.winningSeats?.includes(g.me)&&!me.out&&!matchMedia('(prefers-reduced-motion: reduce)').matches?`<span class="cityFestival" aria-hidden="true">${Array.from({length:60},(_,i)=>`<i style="left:${(i*41)%100}%;--lag:${(i%17)*.088}s;--confetti:${['#ffdd52','#fe5f78','#fcfcff','#76ffe4','#bd97ff'][i%5]}"></i>`).join('')}</span>`:''}
 <div class="cityFocus">
 ${g.winner?`<div class="cityWin">${cityIcon('trophy')}<small>${a.style==='teams'?'Tổng tài sản đội':'Nhà đầu tư số 1'}</small><strong>${escapeName(g.winner)}</strong><b>${cityMoney(a.style==='teams'?Math.max(cityTeamWealth(0),cityTeamWealth(1)):standings[0].q.wealth)}</b></div>`:
 decision?cityDecisionCard(decision,k,mine,delay):
 a.card?`<div class="fortune ${a.card.delta<0?'bad':''}"><small>${party.tiles[k]} · ${last===me?'Bạn':name(a.last)}</small><strong>${a.card.title}</strong><b>${a.card.delta>0?'+':''}${a.card.delta}</b></div>`:
 a.auction?`<div class="bidCard">${cityIcon('gavel')}<strong>${party.tiles[k]}</strong><small>${a.auction.leader==null?'Khởi điểm':name(a.auction.leader)}</small><b>${a.auction.price||a.auction.next}</b></div>`:
 cashFX?`<div class="cashFX" aria-hidden="true">${purchase?'<strong>'+headline+'</strong>':''}${cashFX}</div>`:''}
 </div></div>
 ${cityOffer(k,mine,restart,decision)}
 ${cityHand()}<dialog id="cityPicker" aria-label="Chọn mục tiêu"></dialog>
 ${g.winner?cityResults(standings):''}
 <div class="cityNews ${tone}" aria-live="polite">
 ${cityIcon(a.auction?'gavel':purchase?'home':'log')}<div><strong>${headline}</strong><small>${escapeName(g.note||'Chọn một ô trên bàn cờ để xem bảng giá.')}</small></div>
 ${change?`<b>${recipient===g.me?'Bạn':name(recipient)} ${change>0?'+':'−'}${cityMoney(Math.abs(change))}</b>`:''}</div>
 </div>
 <aside class="citySide">
 <div class="cityWallet"><div>Tiền mặt<strong>${cityMoney(me.cash)}</strong></div><div>Nhà đất · ${owned.length}<strong>${cityMoney(me.wealth-me.cash)}</strong></div><div>Tổng tài sản<strong>${cityMoney(me.wealth)}</strong></div></div>
 <section id="cityPanel"><div id="cityPicture">${transition?cityScene(Number(previous),true):''}${cityScene(k)}</div><div id="cityInfo">${cityDetails(k)}</div></section>
 <section class="cityStandings"><h3>${cityIcon('trophy')} Bảng xếp hạng <em>Tài sản</em></h3>${roster}</section>
 ${cityFinanceControls()}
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
 rollCube(document.querySelector('.cityHeadline .cityDie'),a.die||1,delay&&a.die?party.cityRollTime:0)
 if(delay){
   rollCube(document.querySelector('.toss .cityDie'),a.die,party.cityRollTime)
   // Prevent an accidental double tap from purchasing a property during the roll.
   const summary=document.querySelector('.decisionCard')
   const actions=document.querySelector('.cityActions')
   const tactics=document.querySelector('.tacticRow')
   if(tactics)tactics.inert=true
   const traveling=document.querySelector('.traveling')
   actions.inert=true
   setTimeout(()=>{
     actions.inert=false
     if(summary)summary.inert=false
     if(tactics)tactics.inert=false
     traveling.remove()
   },delay)
 }
 const cinema=document.querySelector('.cityCinema')
 cinema.onclick=()=>{
   cityCinema=!cityCinema
   cinema.setAttribute('aria-pressed',String(cityCinema))
   cityWorld.cinema(cityCinema)
 }
 const night=document.querySelector('.cityNight')
 function lightIcon(on){
   night.innerHTML=cityIcon(on?'sun':'moon')
   night.title=on?'Chuyển sang ban ngày':'Chuyển sang ban đêm'
   night.setAttribute('aria-label',night.title)
 }
 lightIcon(nightMode)
 night.onclick=()=>{
   cityNight=!(cityNight??nightMode)
   lightIcon(cityNight)
   cityWorld.lighting(cityNight)
 }
 showWorld(document.querySelector('.cityBoard'),{delay,k,purchase,night:nightMode,cinema:cityCinema,roll:a.die?party.cityRollTime:0,step:party.cityStepTime,inspect:inspectCity})
 cityFlightSetup(delay)
 cityStopUI(delay)
 cityDebtUI(delay)
 if(a.trade?.to===g.me)document.querySelector('.cityDeal').scrollIntoView({block:'nearest'})
 globalThis.gameSound?.city?.(g,change,purchase,delay)
 if(!g.winner)updateClock()
}
