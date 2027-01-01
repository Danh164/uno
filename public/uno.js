// Uno FO — cards always carry their original hand index, even when sorted.
const unoBoard=(()=>{
 const {rank,suit,playable,next}=gameEngine
 const colors=['Đỏ','Lam','Vàng','Lục']
 const signs=['●','◆','▲','■']
 const values=['0','1','2','3','4','5','6','7','8','9','⊘','+2','⇄','+4']
 const actions={0:'Đi tiếp',9:'Chọn màu',10:'Bỏ lượt',11:'Rút hai',12:'Đảo chiều',13:'Đổi màu và rút bốn'}
 const icons={
   back:'M20 12H4m7-7-7 7 7 7',
   star:'m12 2 3.2 6.4 7.1 1-5.2 5 1.3 7L12 18l-6.4 3.4 1.3-7-5.2-5 7.1-1Z',
   sort:'M8 5h13M8 11h9m-9 6h5M3 4v16m-2-3 2 3 2-3',
   lamp:'M9 17v-1a7 7 0 1 1 6 0v1ZM10 21h4m-2-5v-5-1m-2 0 2 2 2-2',
   history:'M3 4v6h6M3.2 10a9 9 0 1 1 1.6 7M12 7v5l3 2',
   trophy:'M6 3h12v5a6 6 0 0 1-12 0Zm0 2H2q0 8 6 7m10-7h4q0 8-6 7m-4 2v6m-5 1h10',
   cards:'M9 5h11v16H9zM6 18l-4-14 10-3',
   turn:'M21 8A10 10 0 0 0 4 6L2 9m0-6v6h6m-5 7a10 10 0 0 0 17 2l2-3m0 6v-6h-6',
   cross:'M5 5l14 14M19 5 5 19',
   next:'m9 5 7 7-7 7'
 }
 function icon(key){
   return `<svg class="foIcon" viewBox="0 0 24 24" aria-hidden="true" fill="${key==='star'?'currentColor':'none'}" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`
 }
 const bolt='<svg class="foBolt" viewBox="0 0 60 80" aria-hidden="true"><path d="M30 4h25L36 30h17L10 76l12-34H6Z" fill="#ffbb19" stroke="#19124a" stroke-width="7" stroke-linejoin="round"/><path d="M30 4h25L36 30h17L10 76l12-34H6Z" fill="#ffbd19" stroke="#fff5a3" stroke-width="3" stroke-linejoin="round"/><path fill="#fff683" d="M30 6h21L30 34l-21 6Z"/></svg>'
 const avatar=i=>`<i class="foFace" style="--col:${i%5};--row:${Math.floor(i/5)}" aria-hidden="true"></i>`
 const player=i=>i===g.me?'Bạn':escapeName(g.players[i].name)
 const colorName=c=>suit(c)<0?'Đổi màu':colors[suit(c)]
 const cardName=c=>(rank(c)===13?'':colorName(c)+' ')+values[rank(c)]+(actions[rank(c)]?' · '+actions[rank(c)]:'')
 let sortMode=0,selected,lastVersion=0,playedFrom,reversalStart,frame
 const sortLabels=['Xếp màu','Xếp số','Thứ tự rút']
 function card(c,index,offset=0){
   const r=rank(c),wild=r===13,onTable=index==null
   const available=!onTable&&!g.winner&&g.turn===g.me&&playable(g,g.hand,index)
   const fresh=g.drawn&&available
   const tag=values[r]
   const badge=r===12?'<svg viewBox="0 0 56 56"><path d="M2 17 20 2v9h28v12H20v9ZM54 39 36 54v-9H8V33h28v-9Z"/></svg>':
     r===10?'<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="21" stroke="white" stroke-width="9" fill="none"/><path d="m13 43 30-30" stroke="white" stroke-width="9"/></svg>':
     wild?'<span class="foQuad"><i></i><i></i><i></i><i></i></span>':tag
   const corner=`<span class="foIndex">${tag}</span>`
   return `<button class="card foCard ${wild?'wild':''} ${fresh?'justDrew':''}" data-r="${r}" data-suit="${suit(c)}"
    aria-label="${cardName(c)}${fresh?' vừa rút':''}" title="${cardName(c)}" style="--angle:${offset*17}deg;--lift:${offset*offset*.62}"
    ${onTable?'':`data-index="${index}"`} ${available?`onclick="unoBoard.play(${index},this)"`:'disabled'}>
    ${corner}<span class="foCore">${badge}</span>${corner}
    ${wild?'':`<span class="foSuit">${signs[suit(c)]}</span>`}
    ${r===9||r===0?`<span class="foPower">${r===9?'✦':'↻'}</span>`:''}
   </button>`
 }
 function ordered(){
   const key=c=>sortMode===1?(c===52?99:suit(c)*14+rank(c)):sortMode===2?rank(c)*5+suit(c):0
   return g.hand.map((c,i)=>({c,i})).sort((a,b)=>key(a.c)-key(b.c))
 }
 function hand(){
   const cards=ordered(),n=cards.length
   return cards.map(({c,i},j)=>card(c,i,(j-(n-1)/2)/Math.max(n-1,1))).join('')
 }
 function sort(){
   const list=$('hand')
   const suggested=list.querySelector('.foRecommended')?.dataset.index
   const old=new Map([...list.children].map(c=>[c.dataset.index,c.getBoundingClientRect().left]))
   sortMode=(sortMode+1)%3
   list.innerHTML=hand()
   $('foSort').innerHTML=icon('sort')+sortLabels[sortMode]
   if(!reduced())for(const c of list.children){
     const x=old.get(c.dataset.index)-c.getBoundingClientRect().left
     c.animate([{translate:x+'px'},{translate:'0px'}],{duration:290,easing:'ease-out'})
   }
   revealCard(suggested,suggested!=null)
 }
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
 function updateHandNav(){
   const wrap=$('hand')?.parentElement
   if(!wrap)return
   $('foPrev').hidden=wrap.scrollLeft<=2
   $('foNext').hidden=wrap.scrollWidth-wrap.clientWidth-wrap.scrollLeft<=2
 }
 globalThis.addEventListener?.('resize',updateHandNav)
 function scrollHand(direction){
   const wrap=$('hand').parentElement
   wrap.scrollBy({left:direction*wrap.clientWidth*.72,behavior:reduced()?'instant':'smooth'})
 }
 function revealCard(index,highlight=false){
   const hand=$('hand')
   if(!hand)return
   const el=index==null?hand.querySelector('.justDrew,.card:enabled'):hand.querySelector('[data-index="'+index+'"]')
   if(!el)return
   if(highlight)el.classList.add('foRecommended')
   const wrap=hand.parentElement
   if(wrap.scrollWidth>wrap.clientWidth+2){
     wrap.scrollLeft=el.offsetLeft-(wrap.clientWidth-el.offsetWidth)/2
   }
 }
 function advice(){
   const i=gameEngine.suggest(g,g.hand)
   if(i===-1)return tip(g.drawn?'Giữ lá vừa rút':'Rút một lá từ chồng bài')
   revealCard(i,true)
   const c=g.hand[i],r=rank(c),opponent=player(next(g))
   const why={0:'Bạn được đi thêm lượt',9:'Bạn chọn màu tiếp theo',10:'Bỏ lượt '+opponent,
     11:opponent+' rút 2 lá và mất lượt',12:g.players.length===2?'Bạn được đi tiếp':'Đảo chiều về phía '+player(next(g,g.players.length-1)),
     13:'Chọn màu, '+opponent+' rút 4 lá'}
   const reason=g.hand.length===1?'Đánh lá cuối để thắng':why[r]||(suit(c)===suit(g.top)?'Trùng màu trên bàn':'Trùng số trên bàn')
   tip((c===52?'':colors[suit(c)]+' ')+values[r]+' · '+reason)
 }
 function tip(html){
   const el=$('foTrace')
   el.innerHTML=html
   el.classList.add('foTip')
   clearTimeout(el.timer)
   el.timer=setTimeout(()=>{
     if(!el.isConnected)return
     el.innerHTML=trace()
     el.classList.remove('foTip')
     $('hand').querySelector('.foRecommended')?.classList.remove('foRecommended')
   },3500)
 }
 function play(index,el){
   if(g.choosing||g.turn!==g.me||g.winner||!playable(g,g.hand,index))return
   playedFrom={box:el.getBoundingClientRect(),version:g.version}
   if(rank(g.hand[index])===9&&g.hand.length>1){
     selected=index
     showPalette(false)
   }else send('play',{index})
 }
 function choose(color){
   if(g.choosing)return send('color',{color})
   $('palette').close()
   send('play',{index:selected,color})
 }
 function showPalette(four){
   const box=$('palette')
   const counts=colors.map((_,i)=>g.hand.filter((c,k)=>suit(c)===i&&(four||k!==selected)).length)
   box.innerHTML=`<section class="foChoose ${four?'pickFour':''}">
    <div class="foMiniTitle">${four?'+4 · '+player(next(g))+' rút 4 lá':'Lá 9 · Đổi màu'} <time id="foColorTime"></time></div>
    <h2 id="foPickTitle">Chọn màu tiếp theo</h2>
    <div class="foOptions">${colors.map((color,i)=>`<button data-suit="${i}" onclick="unoBoard.choose(${i})">
     <b>${signs[i]} ${color}</b><span>${counts[i]} lá trên tay</span></button>`).join('')}</div>
    ${four?'':'<button class="foCancel" onclick="document.getElementById(\'palette\').close()">Hủy</button>'}
   </section>`
   // +4 is already on the board. Only the preview for a 9 can be cancelled.
   box.oncancel=four?e=>e.preventDefault():null
   box.onclose=()=>{if(!box.open)box.replaceChildren()}
   box.showModal()
   clock(Math.max(0,g.deadline-Date.now()-clockOffset))
 }
 // Start at the local seat at 6 o'clock. Increasing seat numbers run clockwise.
 function positions(n){
   const sides=n<4?0:n<7?1:n<9?2:3
   const top=n-1-2*sides
   return Array.from({length:n-1},(_,j)=>{
     const row=j<sides?'west':j>=sides+top?'east':'north'
     const side=row!=='north',count=side?sides:top
     const index=row==='west'?sides-1-j:row==='east'?j-sides-top:j-sides
     const shift=index-(count-1)/2
     const x=side?(row==='west'?12:88):50+shift*(count===2?35:23)
     const y=side?51+shift*(sides===2?36:26):9+Math.abs(shift)*3
     return {row,x,y,index,count}
   })
 }
 function seat(i,pos){
   const p=g.players[i],self=i===g.me,active=!g.winner&&g.turn===i
   const imminent=!g.winner&&!g.choosing&&next(g)===i
   const n=Math.min(7,p.count)
   const backs=Array.from({length:n},(_,j)=>{
     const d=j-(n-1)/2
     return `<i class="foBack" style="--angle:${d*6}deg;--lift:${d*d*.02}">${bolt}</i>`
   }).join('')
   const coord=pos?`style="--x:${pos.x}%;--y:${pos.y}%" data-row="${pos.index}" data-total="${pos.count}"`:''
   return `<div class="seat ${self?'self':pos.row} ${active?'lit':imminent?'upNext':g.last===i?'previous':''}" ${coord}>
    <div class="badge" data-seat="${i}" ${active?'aria-current="true"':''}>
     ${avatar(i)}<div class="foName"><b>${self?'Bạn':player(i)}</b>
      <span>${icon('cards')} ${p.count} lá <i>${icon('star')}${p.wins||0}</i></span></div>
     ${p.count===1&&g.uno?.seat!==i?'<strong class="foOne">UNO</strong>':''}
    </div>
    ${!self?`<div class="backs" aria-hidden="true">${backs}</div>`:''}</div>`
 }
 function trace(){
   if(g.last==null)return 'Ván mới · '+player(g.turn)+' đi trước'
   const e=g.effects?.at(-1)
   if(e?.seq===g.version&&(e.rank===11||e.rank===13)){
     return player(e.source)+' +'+(e.rank===11?2:4)+' · '+player(e.target)+' rút '+e.count+' lá ('+e.before+' → '+e.after+')'
   }
   return escapeName(g.note)
 }
 function turnStatus(mustDraw){
   let status='Lượt của '+player(g.turn)
   const mine=g.turn===g.me
   if(mine)status=g.choosing?'Chọn màu':g.drawn?'Đánh lá mới hoặc giữ':mustDraw?'Lượt bạn · '+(g.deckCount||g.usedCount?'Rút bài':'Qua lượt'):'Đến lượt bạn!'
   else if(g.choosing)status=player(g.turn)+' chọn màu'
   else if(g.drawn)status=player(g.turn)+' vừa rút bài'
   return `<div class="status" role="status"><strong class="foDial"><time id="timer"></time></strong><b>${status}</b></div>`
 }
 function unoCall(){
   if(!g.uno)return ''
   const target=g.uno.seat,mine=target===g.me
   const label=mine?'Báo UNO!':'Bắt UNO!'
   const info=mine?'Còn 1 lá'+(g.uno.botAt?' · <time id="unoTime">3s</time>':''):player(target)
   return `<button class="unoCall ${mine?'announceUno':''}" onclick="send('${mine?'uno':'catch'}',{target:${target}})"><b>${label}</b><span>${info}</span></button>`
 }
 function order(){
   const reverse=g.direction===-1
   return `<div class="foRoute ${reverse?'reverse':''}">
   ${icon('turn')}<span>${reverse?'Ngược chiều':'Thuận chiều'}</span>${icon('next')}<span>Tiếp <b>${player(next(g))}</b></span></div>`
 }
 function topbar(){
   const mode=soloGame?'Đấu máy':'Phòng '+g.code
   return `<div class="foTop">
    <button class="foTool" title="Về sảnh" aria-label="Về sảnh" onclick="returnToLobby()">${icon('back')}</button>
    <h1>UNO <span>FO</span></h1>
    <span class="foMode">${mode}</span>
    <button class="foTool" title="Xếp hạng" aria-label="Xếp hạng" onclick="unoBoard.panel('ranks')">${icon('trophy')}</button>
    <button class="foTool" title="Nhật ký" aria-label="Nhật ký" onclick="unoBoard.panel('history')">${icon('history')}</button>
    ${order()}</div>`
 }
 function orbit(){
   return `<svg class="orbit" viewBox="-250 -135 500 270" aria-hidden="true">
     <defs><linearGradient id="foTrail"><stop stop-color="currentColor" stop-opacity="0"/>
      <stop offset=".62" stop-color="currentColor" stop-opacity=".65"/><stop offset="1" stop-color="currentColor"/></linearGradient>
      <path id="foArrow" d="M-213 -30 C-150 -255 126 -235 204 -70 L221 -79 Q228 -82 227 -73 L217 -20 Q215 -11 208 -17 L168 -52 Q162 -57 171 -60 L183 -64 C120 -209 -140 -252 -213 -30Z" fill="url(#foTrail)"/>
     </defs>
     <g transform="scale(1 .61)"><g class="sweep"><use href="#foArrow"/><use href="#foArrow" transform="rotate(180)"/></g></g>
   </svg>`
 }
 function middle(mustDraw){
   const count=g.deckCount||g.usedCount||0
   const label=g.drawn?'Giữ bài':!count?'Qua lượt':'Rút bài'
   const color=suit(g.top)
   return `<div class="centerpile ${g.choosing?'waitingColor':''}">
    ${orbit()}
    <div class="foStack"><button class="stock foBack ${mustDraw?'required':''}" onclick="send('play',{index:-1})" aria-label="${label}" ${g.winner||g.choosing||g.turn!==g.me?'disabled':''}>
      ${bolt}<span class="foCount">${count}</span></button><b class="foUnder">${label}</b></div>
    <div class="foStack"><div class="pile">${card(g.top)}</div>
      <b class="foUnder" data-suit="${color}">${color<0?'+4':`<i>${signs[color]}</i> ${colors[color]}`}</b></div>
   </div>`
 }
 function bottom(mustDraw){
   const action=g.turn===g.me&&!g.choosing&&!g.winner
   return `<div class="foBottom">
     ${seat(g.me)}
     <button hidden id="foPrev" class="foHandNav prev" aria-label="Cuộn bài sang trái" onclick="unoBoard.scrollHand(-1)">${icon('next')}</button>
     <div class="foHandScroll"><div id="hand" style="--gaps:${Math.max(1,g.hand.length-1)}">${hand()}</div></div>
     <button hidden id="foNext" class="foHandNav next" aria-label="Cuộn bài sang phải" onclick="unoBoard.scrollHand(1)">${icon('next')}</button>
     <div class="foTools">
      <button class="foTool" id="foSort" onclick="unoBoard.sort()">${icon('sort')}${sortLabels[sortMode]}</button>
      <button class="foTool" id="foHint" onclick="unoBoard.advice()" ${action&&!mustDraw?'':'disabled'}>${icon('lamp')}Gợi ý</button>
     </div>
    </div>`
 }
 function ranking(){
   const rows=g.players.map((p,i)=>({...p,i})).sort((a,b)=>b.wins-a.wins)
   return `<table class="foRanks"><thead><tr><th>#</th><th>Người chơi</th><th>Còn lại</th><th>Thắng</th></tr></thead><tbody>
     ${rows.map(p=>`<tr class="${p.i===g.me?'personal':''}"><td>${1+rows.findIndex(r=>r.wins===p.wins)}</td>
       <td><div>${avatar(p.i)}${escapeName(p.name)}${p.i===g.me?' (bạn)':''}</div></td>
       <td>${p.count} lá</td><td>${p.wins} ${icon('star')}</td></tr>`).join('')}
   </tbody></table>`
 }
 function panel(key){
   const box=$('foPanel')
   const history=key==='history',end=key==='end'
   const won=g.players[g.me].name===g.winner
   const {plays,draws,penalties}=g.players[g.me].stats
   const title=end?(won?'Bạn thắng rồi!':escapeName(g.winner)+' thắng!'):history?'Nhật ký ván chơi':'Xếp hạng trong phòng'
   const cheer=Array.from({length:36},(_,j)=>`<i style="left:${j*37%100}%;--delay:${j%7*.13}s;background:hsl(${j*53} 95% 65%)"></i>`).join('')
   box.dataset.key=key
   box.className=end?'results':''
   const list=`<ol>${(g.events?.length?g.events.slice().reverse():[g.note]).map(e=>'<li>'+escapeName(e)+'</li>').join('')}</ol>`
   const header=`<button class="foTool foClose" aria-label="Đóng" onclick="this.closest('dialog').close()">${icon('cross')}</button>`
   const stats=`<div class="foStats"><span>Đã đánh<b>${plays} lá</b></span><span>Đã rút<b>${draws} lá</b></span><span>Phạt đối thủ<b>${penalties} lá</b></span></div>`
   if(!box.open||box.dataset.current!==key){
     box.innerHTML=`${end?`<div class="foCheer">${cheer}</div><div class="foChampion">${avatar(g.players.findIndex(p=>p.name===g.winner))}${icon('trophy')}</div>`:header}
      <h2 id="foPanelTitle">${title}</h2>
      ${end?`<p>${escapeName(g.note)}</p><h3>Thống kê của bạn</h3>${stats}`:''}
      <div class="foPanelList"></div>
      ${end?`<div class="foAgain">${g.me===0?'<button class="gold" onclick="send(\'start\')">Chơi lại</button>':'Chờ chủ phòng chơi lại'}<button onclick="returnToLobby()">Về sảnh</button></div>`:''}`
     box.dataset.current=key
   }
   box.querySelector('.foPanelList').innerHTML=history?list:ranking()
   box.oncancel=e=>{if(end)e.preventDefault()}
   box.onclick=e=>{if(!end&&e.target===box)box.close()}
   if(!box.open)box.showModal()
 }
 function clock(left){
   const t=$('foColorTime')
   if(t)t.textContent=Math.ceil(left/1000)+'s'
   const dial=document.querySelector?.('.foDial')
   if(!dial)return
   const duration=g.choosing?10000:soloGame?.players[g.turn].bot?(g.uno?.botAt?4100:1500):20000
   dial.style.setProperty('--left',Math.min(1,left/duration))
   dial.classList.toggle('low',duration>=10000&&left<=5000)
 }
 function render(){
   const mine=g.turn===g.me,n=g.players.length
   const mustDraw=mine&&!g.choosing&&!g.winner&&!g.hand.some((_,i)=>playable(g,g.hand,i))
   const keepPalette=$('palette').open&&mine&&!g.winner&&!g.choosing&&rank(g.hand[selected])===9&&playable(g,g.hand,selected)
   if($('palette').open&&!keepPalette)$('palette').close()
   const resolved=$('table').querySelector?.('.waitingColor')&&!g.choosing&&g.effects?.at(-1)?.rank===13
   const old=$('table').querySelector?.('.foHandScroll')
   const previousScroll=old?.scrollLeft||0
   const newTurn=mine&&(!old?.closest('.myturn')||g.drawn)
   $('table').innerHTML=`<div class="arena ${mine&&!g.winner?'myturn':''} ${n>6?'crowded':''}" data-n="${n}">
     ${topbar()}
     <div class="foField">
      <div class="foFelt" aria-hidden="true"><i></i></div>
      ${positions(n).map((pos,j)=>seat((g.me+j+1)%n,pos)).join('')}
      <div class="trace" id="foTrace" aria-live="polite">${trace()}</div>
      ${middle(mustDraw)}
      <div class="foStatusRow">${turnStatus(mustDraw)}${unoCall()}</div>
     </div>
     ${bottom(mustDraw)}
    </div>`
   if(!document.querySelector)return
   const box=$('foPanel')
   if(g.winner)panel('end')
   else if(box.open){
     if(box.dataset.key==='end'||(g.choosing&&mine)||g.uno?.seat===g.me)box.close()
     else panel(box.dataset.key)
   }
   const wrap=$('hand').parentElement
   wrap.onscroll=updateHandNav
   wrap.scrollLeft=previousScroll
   if(newTurn)revealCard()
   updateHandNav()
   if(g.choosing&&mine)showPalette(true)
   globalThis.gameSound?.turn(g)
   const pending=(g.effects||[]).filter(e=>e.seq>lastVersion)
   paintDirection(pending.some(e=>e.rank===12))
   if(g.last==null){
     document.querySelectorAll('.foFlight,.fxBack').forEach(el=>el.remove())
   }else if(!resolved&&lastVersion!==g.version&&!(pending.at(-1)?.kind&&pending.at(-1).seq===g.version))flight()
   playedFrom=null
   lastVersion=g.version
   for(const e of pending)effect(e)
   updateClock()
 }
 function flight(){
   if(reduced()||g.lastCard==null&&!g.didDraw)return
   const draw=g.lastCard==null
   const target=document.querySelector(draw?'.stock':'.pile .card')
   const seat=document.querySelector('[data-seat="'+g.last+'"]')
   const from=g.me===g.last&&!draw&&playedFrom?.version===g.version-1?playedFrom.box:seat.getBoundingClientRect()
   const to=target.getBoundingClientRect()
   const dx=from.left+from.width/2-to.left-to.width/2
   const dy=from.top+from.height/2-to.top-to.height/2
   const ghost=target.cloneNode(true)
   ghost.setAttribute('aria-hidden','true')
   ghost.classList.add('foFlight')
   ghost.removeAttribute('onclick')
   Object.assign(ghost.style,{left:to.left+to.width/2+'px',top:to.top+to.height/2+'px'})
   ghost.style.setProperty('--cw',target.offsetWidth+'px')
   document.body.append(ghost)
   const frames=[{transform:`translate(${dx}px,${dy}px) scale(.53) rotate(-35deg)`,opacity:.65},
     {transform:`translate(${dx*.43}px,${dy*.43-42}px) scale(1.06) rotate(-8deg)`},
     {transform:'rotate('+(draw?-6:7)+'deg)',opacity:1}]
   const anim=ghost.animate(draw?frames.reverse():frames,{duration:380,easing:'cubic-bezier(.22,.55,.35,1)'})
   if(!draw)target.animate([{opacity:0},{opacity:0,offset:.8},{opacity:1}],{duration:380})
   anim.onfinish=()=>ghost.remove()
 }
 function effect(e){
   const caught=e.kind==='caught',penalty=caught||e.rank===11||e.rank===13
   const i=penalty||e.rank===10?e.target:e.source
   const badge=document.querySelector('[data-seat="'+i+'"]')
   if(!badge)return
   const el=document.createElement('span')
   el.className='foBurst'
   el.textContent=penalty?'+'+e.count+' lá':e.kind==='called'?'UNO!':({0:'Đi tiếp',9:'Chọn '+colors[e.color],10:'Mất lượt',12:'Đảo chiều'})[e.rank]
   badge.append(el)
   if(penalty&&!caught||e.rank===10)badge.classList.add('blockedSeat')
   setTimeout(()=>{el.remove();badge.classList.remove('blockedSeat')},1600)
   if(reduced()||!penalty)return
   const start=document.querySelector('.stock').getBoundingClientRect(),end=badge.getBoundingClientRect()
   const x=start.left+start.width/2,y=start.top+start.height/2
   const tx=end.left+end.width/2,ty=end.top+end.height/2
   for(let j=0;j<e.count;j++){
     const tile=document.createElement('i')
     tile.className='fxBack foBack'
     tile.innerHTML=bolt
     tile.setAttribute('aria-hidden','true')
     document.body.append(tile)
     const anim=tile.animate([
       {transform:`translate(${x}px,${y}px) rotate(-10deg)`,opacity:1},
       {transform:`translate(${(x+tx)/2}px,${(y+ty)/2-54}px) rotate(24deg) scale(1.4)`,opacity:1},
       {transform:`translate(${tx}px,${ty}px) scale(.54)`,opacity:0}
     ],{delay:260+j*125,duration:480,easing:'ease-in-out'})
     anim.onfinish=()=>tile.remove()
   }
 }
 // Keep the same animation clock if a new room snapshot rebuilds the board.
 function paintDirection(changed){
  const orbit=document.querySelector('.orbit')
  const arrows=orbit.querySelector('.sweep')
  const direction=g.direction===-1?-1:1
  cancelAnimationFrame(frame)
  if(changed)reversalStart=performance.now()
  if(g.last==null||matchMedia('(prefers-reduced-motion: reduce)').matches)reversalStart=null
  const smooth=x=>x*x*(3-2*x)
  function drawFrame(now){
    const t=reversalStart==null?1:Math.min(1,Math.max(0,(now-reversalStart)/1180))
    if(t===1){
      arrows.setAttribute('transform','scale('+direction+' 1)')
      arrows.setAttribute('opacity','.82')
      orbit.classList.remove('spinTurn')
      reversalStart=null
      return
    }
    orbit.classList.add('spinTurn')
    // Coast in the old direction, then turn back while the arrows are dim.
    const braking=t<.22
    const u=braking?t/.22:(t-.22)/.78
    const phase=braking?16*(1-(1-u)**2):-16+196*(1-(1-u)**3*(1+3*u))
    const sign=braking?-direction:direction
    const light=braking?1-smooth(u):smooth(Math.min(1,u*4))
    arrows.setAttribute('transform','scale('+sign+' 1) rotate('+phase+')')
    arrows.setAttribute('opacity',light*(.82+.18*Math.sin(t*Math.PI)))
    frame=requestAnimationFrame(drawFrame)
  }
  drawFrame(performance.now())
 }

 return {render,clock,play,choose,sort,scrollHand,advice,panel}
})()
