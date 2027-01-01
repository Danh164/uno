// Each server snapshot replaces .cityRoom. Never apply an old selection to
// a new bill, or show a delayed dialog after a move has already completed.
function cityDebtClock(seconds){
 const timer=$('debtTime')
 if(!timer)return
 timer.textContent=Math.max(0,seconds)+'s'
 timer.classList.toggle('urgent',seconds<=5)
}
function cityDebtForm(dialog){
 const {lots,debt}=g.board,me=g.players[g.me]
 const missing=debt.fee-me.cash
 const owner=debt.creditor==null?'':' · Trả cho '+escapeName(g.players[debt.creditor].name)
 const assets=cityRules.properties.filter(k=>lots[k]?.owner===g.me&&!lots[k].mortgage)
 const choices=assets.map(k=>{
   const lot=lots[k]
   const after=lot.level?' → '+cityLevels[lot.level-1]:' · Bán đứt'
   return `<label class="debtLot" style="--district:${cityEstate.color(k)}">
    <input type="radio" name="debtLot" value="${k}" required>
    ${cityBuilding(lot.level,k)}
    <span><b>${party.tiles[k]}</b><small>${cityLevels[lot.level]}${after}</small></span>
    <strong>+${cityMoney(cityEstate.sale(k,lot))}</strong></label>`
 }).join('')
 dialog.id='cityDebt'
 dialog.innerHTML=`<div class="debtHeader">${cityIcon('money')}<h2 id="debtTitle">Chọn nhà để bán</h2>
   <time id="debtTime" title="Thời gian còn lại"></time>
   <button class="debtClose" type="button" aria-label="Đóng để xem bàn cờ">×</button></div>
   <p id="debtReason">${escapeName(debt.reason)}${owner}</p>
   <div class="debtAmounts">
    <div><small>Phải trả</small>${cityMoney(debt.fee)}</div>
    <div><small>Tiền mặt</small>${cityMoney(me.cash)}</div>
    <div><small>Còn thiếu</small>${cityMoney(missing)}</div>
   </div>
   <form>
    <div class="debtLots" role="radiogroup" aria-labelledby="debtTitle">${choices}</div>
    <p id="debtPreview" role="status">Khi đủ tiền, bạn sẽ tự động thanh toán.</p>
    <button id="debtSell" type="submit" disabled>Xác nhận bán</button>
   </form>
   <small class="debtHint">Hết giờ, ngân hàng tự bán tài sản để trả nợ.</small>`
 dialog.setAttribute('aria-labelledby','debtTitle')
 dialog.setAttribute('aria-describedby','debtReason')
 dialog.querySelector('.debtClose').onclick=()=>dialog.close()
 dialog.onclose=()=>dialog.remove()
 const form=dialog.querySelector('form'),sell=dialog.querySelector('#debtSell')
 const preview=dialog.querySelector('#debtPreview')
 form.onchange=()=>{
   const k=Number(form.elements.debtLot.value),lot=lots[k]
   const amount=cityEstate.sale(k,lot),left=amount-missing
   const last=assets.length===1&&!lot.level
   preview.classList.toggle('short',left<0)
   preview.textContent=left>=0?'Sau khi trả nợ, bạn còn '+cityMoney(left)+'.':
     'Còn thiếu '+cityMoney(-left)+'. '+(last?'Bạn sẽ phá sản.':'Bạn cần bán thêm.')
   sell.textContent=(lot.level?'Bán một cấp':'Bán đất')+' · '+party.tiles[k]+'  +'+cityMoney(amount)
   sell.disabled=false
 }
 form.onsubmit=async e=>{
   e.preventDefault()
   if(sell.disabled||!dialog.isConnected||g.board.debt!==debt)return
   const target=Number(form.elements.debtLot.value)
   sell.disabled=true
   await send('debtSell',{round:g.round,target})
   if(dialog.isConnected){
     sell.disabled=false
     if($('error').textContent)preview.textContent=$('error').textContent
   }
 }
}

// Remember a dismissal across the other players' turns. The final standings
// are a separate transition for a spectator who went bankrupt earlier.
let cityDefeatDismissed,cityDefeatShown
function cityDefeatForm(dialog,phase){
 const me=g.players[g.me]
 const rank=me.exitRank||1+g.players.filter(p=>!p.out&&p.wealth>me.wealth).length
 const title=me.out?'Phá sản':'Game over'
 const notice=g.winner?'Chiến thắng thuộc về <b>'+escapeName(g.winner)+'</b>.':
   'Bạn đã hết tài sản có thể bán để trả nợ.'
 dialog.id='cityDefeat'
 dialog.setAttribute('aria-labelledby','defeatTitle')
 dialog.setAttribute('aria-describedby','defeatReason')
 dialog.innerHTML=`<div class="defeatSky" aria-hidden="true">
  <svg viewBox="0 0 136 108">
   <g fill="#a44223" stroke="#ffe690" stroke-width="2" stroke-linejoin="round">
    <path d="M67 8A44 44 0 0 0 51 94L69 58 46 53Z"/>
    <path d="M80 14A44 44 0 0 1 76 101L88 53 66 49Z"/>
   </g>
   <g stroke="#ffb536" stroke-width="6" fill="#ffdb69">
    <path d="M60 12A40 40 0 0 0 46 88L64 58 41 53Z"/>
    <path d="M85 19A40 40 0 0 1 81 96L93 51 72 46Z"/>
   </g>
   <path fill="#fff7c4" d="M10 9l3 8 8 3-8 3-3 8-3-8-7-3 7-3ZM123 2l2 5 6 2-6 2-2 6-2-6-6-2 6-2Z"/>
   <path fill="#ffc366" d="M60 80l10-12-1 16ZM64 34l3-13 5 6Z"/>
  </svg></div>
  <h2 id="defeatTitle">${title}</h2>
  <p id="defeatReason">${notice}</p>
  <div class="debtAmounts">
   <div><small>Xếp hạng</small>${rank}/${g.players.length}</div>
   <div><small>Vòng</small>${g.board.cycle}</div>
   <div><small>Tài sản</small>${cityMoney(me.wealth)}</div>
  </div>
  <div class="defeatChoices">${g.winner?
    (g.me===0?'<button class="debtPrimary" data-act="restart">Chơi lại</button>':'')+
    '<button data-act="stats">Xem thống kê</button>':
    '<button class="debtPrimary" data-act="watch">Xem tiếp</button>'}
    <button data-act="leave">Về sảnh</button></div>`
 dialog.oncancel=()=>{cityDefeatDismissed=phase}
 dialog.onclick=e=>{
   const action=e.target.closest('[data-act]')?.dataset.act
   if(!action)return
   cityDefeatDismissed=phase
   dialog.close()
   if(action==='restart')send('start')
   if(action==='leave')returnToLobby()
   if(action==='stats')document.querySelector('.cityResults')?.scrollIntoView({block:'start'})
 }
}
function cityDebtUI(delay=0){
 const room=document.querySelector('.cityRoom')
 if(!room||room.querySelector('.citySettlement'))return
 const me=g.players[g.me],debt=!g.winner&&g.board.debt&&g.turn===g.me
 const lost=g.winner?!g.board.winningSeats?.includes(g.me):me.out
 const phase=[g.round,g.me,g.winner?'final':'out'].join('-')
 if(!debt&&(!lost||cityDefeatDismissed===phase))return
 const dialog=document.createElement('dialog')
 dialog.className='citySettlement'
 if(debt)cityDebtForm(dialog)
 else cityDefeatForm(dialog,phase)
 room.append(dialog)
 function open(){
   if(!dialog.isConnected)return
   if(!debt){
     if(cityDefeatShown===phase)dialog.classList.add('continuing')
     cityDefeatShown=phase
   }else cityDebtClock(Math.ceil((g.deadline-Date.now()-clockOffset)/1000))
   dialog.showModal()
 }
 if(delay)setTimeout(open,delay)
 else open()
}
