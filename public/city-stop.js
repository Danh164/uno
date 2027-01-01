// These panels only preview the current decision. The shared engine settles it.
function cityStopClock(seconds){
 const time=$('cityStopTime')
 if(!time)return
 time.textContent=Math.max(0,seconds)+'s'
 time.parentElement.classList.toggle('urgent',seconds<=5)
}

function cityStopSale(k,lot){
 const level=lot?lot.level+1:0
 const cost=g.board.offer
 const rent=n=>cityMoney(cityEstate.nextRent(g,k,n,g.me))
 const completes=!lot&&cityEstate.complete(g,k,g.me)
 return `<div class="stopProperty" style="color:${seatColors[g.me]}">
 ${cityBuilding(level,k)}
 <div><small>${lot?cityLevels[lot.level]+' → ':''}Cấp ${level+1}</small><strong>${cityLevels[level]}</strong></div>
 <div><small>Tiền thuê / lượt</small><strong>${lot?'<s>'+rent(lot.level)+'</s> ':''}${rent(level)}</strong></div></div>
 ${completes?'<p class="stopPerk">Mua ô này sẽ đủ nhóm, tăng 50% tiền thuê.</p>':''}
 <div class="stopBalance">${cityIcon('money')} Tiền mặt <b>${cityMoney(g.players[g.me].cash)} → ${cityMoney(g.players[g.me].cash-cost)}</b></div>
 <div class="stopActions"><button data-stop-action="pass">${lot?'Bỏ qua':'Đấu giá'}</button>
 <button class="stopPrimary" data-stop-action="buy">${lot?'Nâng cấp':'Mua nhà'} · ${cityMoney(cost)}</button></div>`
}

function cityStopDeficit(amount){
 const short=amount-g.players[g.me].cash
 if(short<=0)return ''
 const canSell=Object.values(g.board.lots).some(lot=>lot.owner===g.me&&!lot.mortgage)
 return `<p class="stopShort">Thiếu ${cityMoney(short)} · ${canSell?'Tiếp theo, chọn nhà để bán.':'Bạn sẽ phá sản vì không còn nhà để bán.'}</p>`
}

function cityStopInfo(k,lot,fee){
 const p=g.players[g.me],a=g.board
 let detail=party.cityHelp(k),label='Tiếp tục',due=cityRules.tax(k)
 if(due)label='Nộp thuế'
 else if(k===0)label='Nhận 350'
 else if(k===5||k===28)label='Lên tàu'
 else if(k===24)label='Quay thưởng'
 else if(k===26)label='Nhận lãi'
 else if(!detail){
   const owned=lot?.owner===g.me
   if(lot?.mortgage)detail='Đất đang thế chấp nên không thu tiền thuê và không thể nâng cấp.'
   else if(lot&&!owned){
     const owner=escapeName(g.players[lot.owner].name)
     const rent=cityEstate.nextRent(g,k,lot.level)
     if(a.style==='teams'&&lot.owner%2===g.me%2)detail='Bạn được miễn tiền thuê nhà của đồng đội '+owner+'.'
     else if(p.shield){
       label='Dùng bảo hiểm'
       detail='Bảo hiểm sẽ miễn khoản thuê '+cityMoney(rent)+' cho bạn trong lượt này.'
     }else{
       due=rent
       label='Trả tiền thuê'
       detail='Bạn cần trả '+cityMoney(rent)+' tiền thuê cho '+owner+'.'
     }
   }else if(lot?.level===cityLevels.length-1){
     detail='Đây là công trình cấp cao nhất. Tiền thuê mỗi lượt là '+cityMoney(cityEstate.nextRent(g,k,lot.level))+'.'
   }else{
     const cost=cityEstate.cost(g,k,lot)
     detail='Giá '+(lot?'nâng cấp':'mua nhà')+' là '+cityMoney(cost)+'. Bạn chưa đủ tiền mặt trong lượt này.'
   }
 }
 return `<p class="stopMessage">${detail}</p>
 ${fee?'<small>Phí sinh tồn cuối lượt · −'+cityMoney(fee)+'</small>':''}
 ${due?cityStopDeficit(due+fee):''}
 <div class="stopActions"><button class="stopPrimary" data-stop-action="resolveStop">${label}${due?' · '+cityMoney(due):''}</button></div>`
}

function cityStopEvent(k,card,fee){
 const delta=card?.delta
 const reverse=`<span class="stopBack" aria-hidden="true"><b>?</b></span>`
 const face=card?`<span class="stopFace ${delta<0?'bad':''}">
 <small>${delta<0?'Khoản phạt':'Phần thưởng'}</small><strong>${escapeName(card.title)}</strong>
 <b>${delta<0?'−':'+'}${cityMoney(Math.abs(delta))}</b></span>`:''
 const deck=`<span class="stopDeck"><span class="stopCard">${reverse}${face}</span></span>`
 const action=card?`${deck}<button class="stopPrimary" data-stop-action="acceptEvent">OK</button>`:
   `<button class="stopDraw" data-stop-action="drawEvent">${deck}<span class="stopPrimary">Rút thăm</span></button>`
 return `<div class="stopEvent ${k===13?'mystic':''} ${card?'revealed':''}">
 <h2 id="cityStopTitle">${party.tiles[k]}</h2>
 ${action}
 <small>${card?'Bấm OK để áp dụng. Hết giờ, thẻ sẽ tự áp dụng.':'Hết giờ, hệ thống sẽ rút thẻ cho bạn.'}</small>
 ${fee?'<small>Phí sinh tồn cuối lượt · −'+cityMoney(fee)+'</small>':''}
 ${card?cityStopDeficit(fee-delta):''}</div>`
}

function cityStopUI(delay=0){
 const room=document.querySelector('.cityRoom'),a=g.board
 if(!room||g.turn!==g.me||g.winner||(!a.offer&&!a.arrival&&!a.draw))return
 // A new snapshot replaces the room. Never open a pending panel over the next turn.
 if(delay>0){
   setTimeout(()=>{if(room.isConnected)cityStopUI()},delay)
   return
 }
 if($('cityStop'))return
 const me=g.players[g.me],k=a.draw?.k??a.arrival?.k??me.pos,lot=a.lots[k]
 const fee=a.style==='survival'&&a.cycle>10?(a.cycle-10)*60:0
 const dialog=document.createElement('dialog')
 dialog.id='cityStop'
 dialog.setAttribute('aria-labelledby','cityStopTitle')
 const tag=lot?(lot.owner===g.me?'Nhà của bạn':cityLevels[lot.level]):cityRules.special[k]?.[1]||'Đất trống'
 dialog.innerHTML=`<div class="stopTop">
 <span>${cityIcon('pin')}Vòng ${a.cycle}</span>
 <span>${cityIcon('clock')}<time id="cityStopTime"></time></span>
 <button class="stopDismiss" aria-label="Đóng để xem bàn cờ" title="Xem bàn cờ">×</button></div>
 ${a.draw?cityStopEvent(k,a.draw.card,fee):`
 <div class="stopPhoto">${cityScene(k)}
 <h2 id="cityStopTitle"><small>${tag}</small>${party.tiles[k]}</h2></div>
 <div class="stopBody">${a.offer?cityStopSale(k,lot):cityStopInfo(k,lot,fee)}</div>`}
 <p class="stopError" role="alert"></p>`
 room.append(dialog)
 dialog.querySelector('.stopDismiss').onclick=()=>dialog.close()
 dialog.onclose=()=>dialog.remove()
 dialog.onclick=async e=>{
   const action=e.target.closest('[data-stop-action]')?.dataset.stopAction
   if(!action||!dialog.open||!room.isConnected||dialog.inert)return
   dialog.inert=true
   await send(action,{round:g.round})
   if(dialog.isConnected){
     dialog.inert=false
     dialog.querySelector('.stopError').textContent=$('error')?.textContent||''
   }
 }
 cityStopClock(Math.ceil((g.deadline-Date.now()-clockOffset)/1000))
 // A second tap on the draw button should not immediately accept the card.
 const ok=dialog.querySelector('[data-stop-action="acceptEvent"]')
 if(ok){
   ok.disabled=true
   setTimeout(()=>{ok.disabled=false},550)
 }
 dialog.showModal()
}
