// Shared choices come from the simulation. The hand is only sent to its owner.
const cityTeam=i=>i%2?'Cam':'Lam'
const cityTeamWealth=t=>g.players.reduce((sum,p,i)=>sum+(i%2===t&&!p.out?p.wealth:0),0)
function cityWaiting(){
 const {style}=g.citySettings
 const teams=style==='teams'
 return `<p>${cityRules.styles[style]}${teams?' · Cần 4, 6 hoặc 8 người':''}</p>
 ${teams?[0,1].map(t=>`<p>Đội ${cityTeam(t)} · ${g.players.filter((_,i)=>i%2===t).map(p=>escapeName(p.name)).join(', ')||'Đang chờ'}</p>`).join(''):''}`
}
function cityHand(){
 if(g.winner||g.players[g.me].out)return ''
 const a=g.board,me=g.players[g.me]
 const buff=[me.shield?'🛡️ Miễn thuê':'',me.double?'💰 Thu ×2':''].filter(Boolean).join(' · ')
 const cards=g.skills.map(key=>{
   const [symbol,label,hint]=cityRules.skills[key]
   const ready=cityRules.canSkill(g,g.me,key)
   return `<button class="tactic ${key}" aria-label="${label}" title="${hint}" aria-disabled="${!ready}" onclick="cityPicker('${key}')"><span>${symbol}</span>${label}</button>`
 }).join('')
 return `<div class="tacticRow">
 <div><b>Kỹ năng · ${g.skills.length}/4</b><small>${buff||((a.usedSkill&&g.turn===g.me)?'Đã dùng thẻ':'Bổ sung sau 3 vòng')}</small></div>
 <div class="tacticStack">${cards||'<small>Đã dùng hết thẻ</small>'}</div>
 ${cityFinanceReady()?`<button class="financeQuick" onclick="openCityFinance()">${cityIcon('money')} Giao dịch</button>`:''}
 </div>`
}
function cityPicker(key){
 const a=g.board,airport=key==='airport'
 if(airport&&(!a.airport||g.turn!==g.me||g.winner))return
 const ready=airport||cityRules.canSkill(g,g.me,key)
 const options=airport?cityRules.properties:cityRules.targets(g,g.me,key)
 if(airport||key==='fly'&&ready)return openCityFlight(airport,options)
 const [symbol,label,hint]=cityRules.skills[key]
 const dialog=$('cityPicker')
 const player=j=>j===g.me?'Bạn':escapeName(g.players[j].name)
 function area(k){
   const lot=a.lots[k]
   const free=lot&&lot.owner!==g.me&&(g.players[g.me].shield||a.style==='teams'&&lot.owner%2===g.me%2)
   const rate=lot&&(lot.mortgage?'Thế chấp':free?'Miễn thuê':'Thuê '+cityEstate.nextRent(g,k,lot.level))
   return `<button value="${k}">${party.tiles[k]}<small>${lot?player(lot.owner)+' · '+rate:'Mua '+party.price(k)}</small></button>`
 }
 let body=''
 if(!ready){
   const msg=g.turn!==g.me?'Chờ đến lượt bạn.':a.usedSkill?'Bạn đã dùng thẻ ở lượt này.':a.offer||a.trade||a.auction||a.airport||a.arrival||a.draw||a.debt?'Chờ hoàn tất thao tác trên bàn.':key==='key'?'Chỉ dùng khi đang ở tù.':g.players[g.me].jailed?'Bạn cần ra tù trước.':'Chưa có mục tiêu hợp lệ hoặc hiệu ứng đang bật.'
   body='<p>'+msg+'</p>'
 }else if(key==='gold'){
   body=options.map(n=>`<button value="${n}"><b>${n}</b> ${party.tiles[(g.players[g.me].pos+n)%32]}</button>`).join('')
 }else if(key==='swap'){
   body=options.map(j=>`<button value="${j}">${player(j)}<small>${party.tiles[g.players[j].pos]}</small></button>`).join('')
 }else if(key==='magnet'){
   body=`<label>Kéo ai<select name="opponent">${options.opponents.map(j=>`<option value="${j}">${player(j)}</option>`).join('')}</select></label>${options.own.map(area).join('')}`
 }else if(options.length)body=options.map(area).join('')
 else body='<button class="gold" value="0">Dùng thẻ</button>'
 dialog.innerHTML=`<div class="pickerBar"><strong>${symbol} ${label}</strong><button onclick="this.closest('dialog').close()" aria-label="Đóng">×</button></div>
 <p>${hint}</p><form>${body}</form>`
 dialog.querySelector('form').onsubmit=e=>{
   e.preventDefault()
   if(!ready||!e.submitter)return
   const target=Number(e.submitter.value)
   dialog.close()
   send('skill',{round:g.round,skill:key,target:key==='magnet'?Number(e.target.elements.opponent.value):target,lot:key==='magnet'?target:undefined})
 }
 dialog.showModal()
}
// Keep flight choices next to the map. A new snapshot replaces the room,
// dropping any preview and preventing delayed callbacks on stale turns.
function cityFlightSetup(delay){
 if(!g.board.airport||g.turn!==g.me||g.winner)return
 const room=document.querySelector('.cityRoom')
 setTimeout(()=>{if(room.isConnected)cityPicker('airport')},delay)
}
function openCityFlight(airport,options){
 if($('cityFlight'))return
 const room=document.querySelector('.cityRoom'),board=room.querySelector('.cityBoard'),side=room.querySelector('.citySide')
 const tiles=[...board.querySelectorAll('.cityLot')],scroll=side.scrollTop,opener=document.activeElement
 const a=g.board,p=g.players[g.me]
 const panel=document.createElement('section')
 const route=document.createElement('div')
 route.className='flightRoute'
 route.innerHTML=`<div>${cityIcon('pin')} ${party.tiles[p.pos]} <span>→</span> <strong>Chọn điểm đến</strong></div><small>Bay thẳng · Không nhận thưởng qua Bến</small>`
 board.after(route)
 panel.id='cityFlight'
 panel.setAttribute('aria-labelledby','flightTitle')
 const kind=k=>!a.lots[k]?'open':a.lots[k].owner===g.me?'mine':'other'
 function stop(k){
   const lot=a.lots[k],mine=kind(k)==='mine'
   const owner=!lot?'Đất trống':mine?'Của bạn':escapeName(g.players[lot.owner].name)
   const ally=lot&&a.style==='teams'&&lot.owner%2===g.me%2
   const free=ally||p.shield
   const action=!lot?'Mua '+cityMoney(cityEstate.price(k)):lot.mortgage?'Thế chấp':
     mine?(lot.level===4?'Tối đa':'Nâng '+cityMoney(cityEstate.cost(g,k,lot))):
     free?'Miễn thuê':'Thuê '+cityMoney(cityEstate.nextRent(g,k,lot.level))
   return `<button type="button" data-stop="${k}" aria-pressed="false" style="--district:${cityEstate.color(k)}">
    ${cityBuilding(lot?.level??-1,k)}
    <span><b>${party.tiles[k]}</b><small>${owner}</small></span>
    <strong class="${lot&&!mine&&!lot.mortgage&&!free?'fareDue':''}">${action}</strong>
   </button>`
 }
 const filters=[['','Tất cả'],['open','Đất trống'],['mine','Của bạn']]
 panel.innerHTML=`<div class="flightHead">
 <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.5 2.5c1.1 1 0 3-1.2 4.2l-3.7 3.7 2.5 9.1-1.9 1.9-4.6-7-4.4 4.3.4 3-1.2 1.1-2.2-3.9-3.9-2.2 1.1-1.2 3 .4 4.3-4.4-7-4.6 1.9-1.9 9.1 2.5 3.7-3.7c1.2-1.2 3.1-2.3 4.1-1.3Z"/></svg>
 <div><small>${airport?'Sân bay':'Vé máy bay'} · ${options.length} điểm</small><h3 id="flightTitle">Chọn điểm đến</h3></div>
 <button type="button" class="flightClose" aria-label="Đóng danh sách">×</button></div>
 <div class="flightFilters" role="group" aria-label="Lọc điểm đến">${filters.map(([key,label])=>
   `<button type="button" data-filter="${key}" aria-pressed="${!key}" ${key&&!options.some(k=>kind(k)===key)?'disabled':''}>${label}</button>`).join('')}</div>
 <div class="flightList">${options.map(stop).join('')}</div>
 <button type="button" class="flightGo" disabled>${cityIcon('pin')}<span>Chọn ô trên bàn hoặc trong danh sách</span></button>`
 side.prepend(panel)
 const list=panel.querySelector('.flightList'),go=panel.querySelector('.flightGo')
 const stops=new Map([...list.children].map(el=>[Number(el.dataset.stop),el]))
 const filtersBar=panel.querySelector('.flightFilters')
 let chosen,marked
 function preview(k){
   if(marked===k)return
   tiles[marked]?.classList.remove('flightMark')
   stops.get(marked)?.classList.remove('preview')
   marked=k
   route.querySelector('strong').textContent=party.tiles[k]||'Chọn điểm đến'
   tiles[k]?.classList.add('flightMark')
   stops.get(k)?.classList.add('preview')
   // attach() also reads this value when WebGL loads after the chooser.
   if(k==null)delete board.dataset.destination
   else board.dataset.destination=k
   cityWorld?.flight(k)
 }
 function choose(k){
   stops.get(chosen)?.setAttribute('aria-pressed','false')
   chosen=k
   stops.get(k)?.setAttribute('aria-pressed','true')
   go.disabled=k==null
   go.querySelector('span').textContent=k==null?'Chọn ô trên bàn hoặc trong danh sách':'Bay đến '+party.tiles[k]
   preview(k)
 }
 function filter(value){
   for(const btn of filtersBar.children)btn.setAttribute('aria-pressed',btn.dataset.filter===value)
   for(const [k,row] of stops)row.hidden=!!value&&kind(k)!==value
   list.scrollTop=0
   if(stops.get(chosen)?.hidden)choose()
 }
 for(const btn of filtersBar.children)btn.onclick=()=>filter(btn.dataset.filter)
 for(const [k,row] of stops){
   row.onpointerenter=e=>{if(e.pointerType!=='touch')preview(k)}
   row.onpointerleave=()=>preview(chosen)
   row.onfocus=()=>preview(k)
   row.onblur=()=>preview(chosen)
   row.onclick=()=>choose(k)
 }
 const controller=new AbortController()
 function close(){
   controller.abort()
   preview()
   route.remove()
   panel.remove()
   side.scrollTop=scroll
   opener?.focus({preventScroll:true})
 }
 panel.querySelector('.flightClose').onclick=close
 room.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!room.querySelector('dialog[open]'))close()
 },{signal:controller.signal})
 board.addEventListener('click',e=>{
   const tile=e.target.closest('.cityLot')
   if(!tile)return
   e.stopPropagation()
   const k=tiles.indexOf(tile),row=stops.get(k)
   if(!row)return
   if(row.hidden)filter('')
   choose(k)
   row.scrollIntoView({block:'nearest'})
 },{capture:true,signal:controller.signal})
 go.onclick=async()=>{
   if(!stops.has(chosen)||!panel.isConnected)return
   go.disabled=true
   await send(airport?'fly':'skill',{round:g.round,skill:'fly',target:chosen})
   if(panel.isConnected)go.disabled=false
 }
 side.scrollTop=0
 filtersBar.firstElementChild.focus({preventScroll:true})
 room.querySelector('.cityLayout').scrollIntoView({block:'nearest'})
}
function cityEventBanner(){
 const a=g.board
 const items=[]
 if(a.style==='teams'){
   items.push([0,1].map(t=>`Đội ${cityTeam(t)} ${cityMoney(cityTeamWealth(t))}`).join('　/　'))
 }
 if(a.event)items.push('⚡ '+a.event.name+' · '+a.event.text)
 if(a.style==='survival'&&a.cycle>10)items.push('Phí sinh tồn · '+(a.cycle-10)*60+' mỗi lượt')
 return items.length?`<div class="cityEventBar">${items.map(item=>'<span>'+item+'</span>').join('')}</div>`:''
}
function cityHighlight(button){
 const selected=button.getAttribute('aria-pressed')==='true'?null:button.dataset.seat
 const root=button.closest('.cityResults')
 for(const b of root.querySelectorAll('.trendPlayer'))b.setAttribute('aria-pressed',String(b.dataset.seat===selected))
 for(const line of root.querySelectorAll('.trend polyline')){
   const active=line.dataset.seat===selected
   line.style.opacity=selected===null||active?1:.13
   line.style.strokeWidth=active?5:3
 }
}
function cityResults(standings){
 const a=g.board,h=a.history
 const me=g.players[g.me],team=a.style==='teams'
 const place=p=>p.exitRank||1+standings.filter(({q})=>!q.out&&q.wealth>p.wealth).length
 const high=Math.max(1,...h.flat())
 const chart=standings.map(({i})=>{
   const coords=h.map((v,j)=>[j*600/Math.max(1,h.length-1),130-v[i]/high*125].join(',')).join(' ')
   return `<polyline data-seat="${i}" points="${coords}" fill="none" stroke="${seatColors[i]}" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`
 }).join('')
 const top=standings.slice(0,3)
 const medals=[['earned','Doanh thu'],['rent','Vua thu tiền'],['luck','May mắn']].map(([key,label])=>{
   const {q}=standings.reduce((x,y)=>x.q.stats[key]>=y.q.stats[key]?x:y)
   return q.stats[key]?`<div><small>${label}</small><b>${escapeName(q.name)}</b> · ${cityMoney(q.stats[key])}</div>`:''
 }).join('')
 return `<section class="cityResults">
 <h2>${cityIcon('trophy')} ${escapeName(g.winner)} · ${a.cycle} vòng</h2>
 <div class="myResult"><b>${team?'Đội '+cityTeam(g.me)+' · ':''}Bạn xếp hạng ${place(me)}/${standings.length}</b><span>Tài sản <strong>${cityMoney(me.wealth)}</strong></span></div>
 <div class="podium">${top.map(({q,i},n)=>`<div style="--place:${n};--pin:${seatColors[i]}">${face(i)}<b>${escapeName(q.name)}</b><strong>#${place(q)}　${cityMoney(q.wealth)}</strong></div>`).join('')}</div>
 <div class="honors">${medals}</div>
 ${h.length>1?`<h3>Tổng tài sản qua ${h.length-1} vòng gần nhất</h3>
 <div class="trendGraph"><div><span>${cityMoney(high)}</span><span>${cityMoney(Math.round(high/2))}</span><span>0</span></div><svg class="trend" viewBox="0 0 600 140" preserveAspectRatio="none" role="img" aria-label="Biến động tài sản theo màu của từng người chơi">${chart}</svg></div>
 <small>Chọn tên bên dưới để làm nổi bật đường tài sản của từng người.</small>`:''}
 <div class="cityNumbers"><table><thead><tr><th>Người chơi</th><th>Tài sản</th><th>Thu vào</th><th>Thuê đã thu</th><th>Thuế, phí</th><th>Thẻ dùng</th></tr></thead>
 <tbody>${standings.map(({i,q})=>`<tr ${i===g.me?'class="mine"':''}><th><button class="trendPlayer" data-seat="${i}" style="--pin:${seatColors[i]}" aria-pressed="false" onclick="cityHighlight(this)" ${h.length<2?'disabled':''}>● ${escapeName(q.name)}${i===g.me?' · Bạn':''}</button></th>${[q.wealth,q.stats.earned,q.stats.rent,q.stats.tax,q.stats.used].map(v=>'<td>'+cityMoney(v)+'</td>').join('')}</tr>`).join('')}</tbody></table></div>
 <small>Thu vào là tổng các lần số dư tăng. Phí gồm thuế và phí sinh tồn.</small></section>`
}
