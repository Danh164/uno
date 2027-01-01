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
 const [symbol,label,hint]=airport?['✈️','Chọn điểm đến',cityRules.special[16][2]]:cityRules.skills[key]
 const ready=airport||cityRules.canSkill(g,g.me,key)
 const options=airport?cityRules.properties:cityRules.targets(g,g.me,key)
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
   const msg=g.turn!==g.me?'Chờ đến lượt bạn.':a.usedSkill?'Bạn đã dùng thẻ ở lượt này.':a.offer||a.trade||a.auction||a.airport?'Chờ hoàn tất thao tác trên bàn.':key==='key'?'Chỉ dùng khi đang ở tù.':g.players[g.me].jailed?'Bạn cần ra tù trước.':'Chưa có mục tiêu hợp lệ hoặc hiệu ứng đang bật.'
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
   send(airport?'fly':'skill',{round:g.round,skill:key,target:key==='magnet'?Number(e.target.elements.opponent.value):target,lot:key==='magnet'?target:undefined})
 }
 dialog.showModal()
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
