// Shared entry points for the board inspector, player list and the deal bar.
function financeLots(){
 return Object.keys(g.board.lots).map(Number).filter(k=>{
   const lot=g.board.lots[k]
   return lot.owner===g.me||!lot.mortgage
 })
}
function cityFinanceReady(){
 return cityEstate.canManage(g,g.me)&&financeLots().length>0
}
function cityFinanceControls(){
 if(g.winner||g.players[g.me].out)return ''
 const enabled=cityFinanceReady()
 const a=g.board
 const hint=enabled?'Thế chấp, bán hoặc đề nghị trao đổi':
   a.managed&&g.turn===g.me?'Đã giao dịch lượt này':
   !financeLots().length?'Chờ có đất để giao dịch':'Giao dịch trước khi tung xúc xắc'
 return `<button class="financeEntry" onclick="openCityFinance()" ${enabled?'':'disabled'}>
 ${cityIcon('money')}<span>Giao dịch nhà đất<small>${hint}</small></span></button>`
}
function financeTitle(k){
 const lot=g.board.lots[k]
 return lot.owner!==g.me?'Đề nghị mua hoặc đổi':lot.mortgage?'Chuộc tài sản':'Thế chấp hoặc bán'
}
function cityDetails(k){
 const lot=g.board.lots[k],special=citySpecial(k)
 const title=party.tiles[k]
 if(special)return `<h3>${title} ${title===special?'':'<em>'+special+'</em>'}</h3><p>${party.cityHelp(k)}</p>`
 const owner=lot?(lot.owner===g.me?'Bạn':escapeName(g.players[lot.owner].name)):'Chưa có chủ'
 const group=cityEstate.group(k),color=cityEstate.color(k)
 const count=group.filter(j=>{
   const neighbor=g.board.lots[j]
   return neighbor?.owner===(lot?.owner??g.me)&&!neighbor.mortgage
 }).length
 const bonus=cityEstate.complete(g,k)
 const purchase=cityEstate.price(k)
 const upgrade=cityEstate.cost(g,k,lot||{level:0})
 const control=lot&&cityEstate.canManage(g,g.me)&&(!lot.mortgage||lot.owner===g.me)
 return `<h3>${title} <em>${owner}</em></h3>
 <div class="district" style="--district:${color}">
 <div>${group.map(j=>`<button type="button" aria-pressed="${j===k}" onclick="document.querySelectorAll('.cityLot')[${j}].click()">${party.tiles[j]}</button>`).join('')}</div>
 <small>${bonus?'Đủ nhóm · Tiền thuê +50%':count+'/'+group.length+' ô cùng nhóm · Đủ bộ tăng 50% tiền thuê'}</small></div>
 ${lot&&!lot.mortgage&&g.players[lot.owner].double?`<small>Nhân đôi · Lần thu tiếp theo ${cityMoney(cityEstate.nextRent(g,k,lot.level))}</small>`:''}
 <div class="cityRates"><b>Cấp nhà</b><b>Chi phí</b><b>Thuê / lượt</b>
 ${cityLevels.map((label,l)=>`<div class="${lot?.level===l?'built':''}"><span>${label}</span><span>${l?'+'+cityMoney(upgrade):'Mua '+cityMoney(purchase)}</span><strong>${cityMoney(cityEstate.rent(g,k,l))}</strong></div>`).join('')}</div>
 ${lot?`<small>${lot.mortgage?'Đang thế chấp · Chuộc '+cityMoney(cityEstate.redeem(k,lot)):'Vốn '+cityMoney(cityEstate.investment(k,lot))+' · Giá trị '+cityMoney(cityEstate.value(g,k,lot))}</small>`:''}
 ${control?`<button class="financeShortcut" type="button" onclick="openCityFinance(${k})">${cityIcon('money')}${financeTitle(k)}</button>`:''}`
}
function cityPortfolio(i){
 const properties=Object.keys(g.board.lots).map(Number).filter(k=>g.board.lots[k].owner===i)
 const value=properties.reduce((sum,k)=>sum+cityEstate.investment(k,g.board.lots[k]),0)
 const market=g.players[i].wealth-g.players[i].cash
 $('cityAssets').innerHTML=`<div class="assetTotal">${properties.length} nhà · Vốn đầu tư <strong>${cityMoney(value)}</strong>${value!==market?`<small>Giá trị tính hạng · ${cityMoney(market)}</small>`:''}</div>
 <div class="assetList">${properties.map(k=>{
   const lot=g.board.lots[k],level=lot.level
   const open=cityEstate.canManage(g,g.me)&&(i===g.me||!lot.mortgage)
   const upgrade=level===cityLevels.length-1?'Đạt cấp tối đa':'Nâng '+cityMoney(cityEstate.cost(g,k,lot))+' → Thuê '+cityMoney(cityEstate.rent(g,k,level+1))
   return `<article class="financeAsset" style="--roof:${seatColors[i]};--district:${cityEstate.color(k)}">
   ${cityBuilding(level,k)}
   <div><b>${party.tiles[k]}</b> · ${cityLevels[level]}
   <small>Vốn ${cityMoney(cityEstate.investment(k,lot))} · Giá trị ${cityMoney(cityEstate.value(g,k,lot))}</small>
   <small>${lot.mortgage?'Thế chấp · Chuộc '+cityMoney(cityEstate.redeem(k,lot)):upgrade}</small></div>
   <strong><small>Thuê</small>${cityMoney(cityEstate.rent(g,k,level))}</strong>
   ${open?`<button type="button" onclick="openCityFinance(${k})">${financeTitle(k)}</button>`:''}</article>`
 }).join('')||'<p>Chưa sở hữu nhà nào.</p>'}</div>`
}

// One dialog per turn. A new server snapshot replaces the enclosing cityRoom,
// retiring any unsent draft together with its old action buttons.
function openCityFinance(k){
 if(!cityFinanceReady()||$('financeDialog'))return
 const keys=financeLots()
 if(!keys.includes(k))k=keys.find(j=>g.board.lots[j].owner===g.me)??keys[0]
 const dialog=document.createElement('dialog')
 dialog.id='financeDialog'
 dialog.setAttribute('aria-labelledby','financeTitle')
 dialog.innerHTML=`<div class="financeTop"><h2 id="financeTitle">Giao dịch nhà đất</h2><time></time><button type="button" aria-label="Đóng" onclick="this.closest('dialog').close()">×</button></div>
 <small>Ví của bạn · ${cityMoney(g.players[g.me].cash)}　/　Một giao dịch mỗi lượt</small>
 <label for="financeTarget">Chọn tài sản</label>
 <select id="financeTarget">${keys.map(j=>{
   const i=g.board.lots[j].owner
   return `<option value="${j}" ${j===k?'selected':''}>${party.tiles[j]} · ${i===g.me?'Bạn':escapeName(g.players[i].name)}</option>`
 }).join('')}</select><div id="financeEditor"></div>`
 document.querySelector('.cityRoom').append(dialog)
 dialog.onclose=()=>dialog.remove()
 $('financeTarget').onchange=()=>financeEditor(Number($('financeTarget').value))
 financeEditor(k)
 dialog.showModal()
 const timer=dialog.querySelector('time')
 function tick(){
   if(!dialog.isConnected)return
   timer.textContent=Math.max(0,Math.ceil((g.deadline-Date.now()-clockOffset)/1000))+'s'
   setTimeout(tick,250)
 }
 tick()
}
function financeEditor(k){
 const lot=g.board.lots[k],mine=lot.owner===g.me,cash=g.players[g.me].cash
 const cashPrice=cityEstate.value(g,k,lot)
 const editor=$('financeEditor')
 const summary=`<div class="financeSummary" style="--roof:${seatColors[lot.owner]}">
 ${cityBuilding(lot.level,k)}<div><b>${cityLevels[lot.level]}</b><small>Giá trị ${cityMoney(cashPrice)} · Thuê ${cityMoney(cityEstate.rent(g,k,lot.level))}</small></div></div>`
 if(mine){
   const fee=cityEstate.redeem(k,lot)
   const loan=cityEstate.mortgage(k,lot)
   const sale=cityEstate.sale(k,lot)
   editor.innerHTML=summary+(lot.mortgage?
     `<p>${cash<fee?'Cần thêm '+cityMoney(fee-cash)+' để chuộc.':'Bạn sẽ thu tiền thuê trở lại. Ví còn '+cityMoney(cash-fee)+'.'}</p>
     <button class="financeSubmit" ${cash<fee?'disabled':''} onclick="financeSend('redeem',${k})">Chuộc lại · −${cityMoney(fee)}</button>`:
     `<p>Thế chấp sẽ tạm ngưng thu tiền thuê. Chuộc lại mất ${cityMoney(cityEstate.redeem(k,{...lot,mortgage:loan}))}.${cityEstate.complete(g,k)?' Nhóm này sẽ mất thưởng 50%.':''}</p>
     <button class="financeSubmit" onclick="financeSend('mortgage',${k})">Thế chấp · +${cityMoney(loan)}</button>
     <p>${lot.level?'Hạ xuống '+cityLevels[lot.level-1]+'. Bạn vẫn giữ đất.':'Bán đứt ô này cho ngân hàng và mất quyền sở hữu.'}</p>
     <button class="financeSubmit sale" onclick="financeSend('sell',${k})">${lot.level?'Bán một cấp':'Bán đất'} · +${cityMoney(sale)}</button>`)
   return
 }
 const own=financeLots().filter(j=>g.board.lots[j].owner===g.me&&!g.board.lots[j].mortgage)
 editor.innerHTML=summary+`<form id="financeTrade">
 <label for="financeGive">Tài sản bạn đưa</label>
 <select id="financeGive"><option value="">Chỉ trả tiền mặt</option>
 ${own.map(j=>`<option value="${j}">${party.tiles[j]} · ${cityMoney(cityEstate.value(g,j,g.board.lots[j]))}</option>`).join('')}</select>
 <label for="financeAmount">Tiền bạn trả</label>
 <input type="number" inputmode="numeric" id="financeAmount" required step="1" max="${cash}" aria-describedby="financeBalance">
 <div class="pricePresets" role="group" aria-label="Chọn giá đề nghị nhanh"></div>
 <p id="financeBalance" role="status"></p>
 <button type="submit" class="financeSubmit">Gửi đề nghị</button></form>`
 const give=$('financeGive'),amount=$('financeAmount')
 const partnerLot=()=>give.value===''?null:Number(give.value)
 function update(){
   const min=Number(amount.min)
   const paid=amount.valueAsNumber
   $('financeBalance').textContent=cash<min?'Thiếu '+cityMoney(min-cash)+(own.length?'. Có thể đổi kèm đất.':'.'):
     !amount.validity.valid?'Nhập số nguyên từ '+cityMoney(min)+' đến '+cityMoney(cash)+'.':
     'Ví còn '+cityMoney(cash-paid)+' nếu đối phương đồng ý.'
   editor.querySelector('[type=submit]').disabled=!amount.validity.valid
 }
 give.onchange=()=>{
   const j=partnerLot()
   amount.min=j===null?cashPrice:0
   const credit=j===null?0:cityEstate.value(g,j,g.board.lots[j])
   const priceFor=pct=>Math.max(0,Math.round(cashPrice*(100+pct)/100)-credit)
   amount.value=j===null?cashPrice:Math.min(cash,priceFor(0))
   const presets=editor.querySelector('.pricePresets')
   presets.replaceChildren()
   const choices=new Set()
   for(const pct of [0,10,20]){
     const sum=priceFor(pct)
     if(choices.has(sum)||sum>cash)continue
     choices.add(sum)
     const button=document.createElement('button')
     button.type='button'
     button.textContent=cityMoney(sum)+(pct?' (+'+pct+'%)':'')
     button.onclick=()=>{amount.value=sum;update()}
     presets.append(button)
   }
   update()
 }
 amount.oninput=update
 give.onchange()
 $('financeTrade').onsubmit=e=>{
   e.preventDefault()
   financeSend('trade',k,{give:partnerLot(),amount:amount.valueAsNumber})
 }
}
function financeSend(action,target,extra={}){
 if(!cityFinanceReady())return
 $('financeDialog').close()
 send(action,{target,round:g.round,...extra})
}
function cityFinanceOffer(){
 const {from,to,k,give,amount}=g.board.trade
 const me=g.me===to
 const name=i=>i===g.me?'Bạn':escapeName(g.players[i].name)
 const detail=j=>party.tiles[j]+' ('+cityLevels[g.board.lots[j].level]+' · '+cityMoney(cityEstate.value(g,j,g.board.lots[j]))+')'
 const paid=[give!=null?detail(give):'',amount?cityMoney(amount)+' tiền mặt':''].filter(Boolean).join(' + ')
 return `<div class="financeOffer" role="status"><strong>${cityIcon('money')} ${name(from)} đề nghị ${give!=null?'đổi':'mua'} đất</strong>
 <small>${name(to)} giao <b>${detail(k)}</b></small>
 <small>${name(to)} nhận <b>${paid}</b></small>
 ${me&&cityEstate.complete(g,k)?'<small>Đồng ý sẽ mất thưởng 50% ở nhóm đất này.</small>':''}</div>
 <div class="cityActions">${me?`<button class="gold" onclick="playMove('accept')">Đồng ý</button><button onclick="playMove('decline')">Từ chối</button>`:`<span class="waitingTurn">Chờ ${name(to)}<span>•••</span></span>`}</div>`
}
