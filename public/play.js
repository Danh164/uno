const seatColors=['#ff7478','#61cfff','#ffda50','#75edab','#ff96dc','#c197ff','#ffae66','#f4f6ff']
function playMove(action,target){
 const {page,cycle}=g.board
 send(action,{round:g.round,page,cycle,target})
}
const racingColors=['#e63928','#1474d9','#ffad08','#24a733']
// Start at the red gate on the left, then follow the lower arm towards blue.
const quarter=[[0,9],[1,9],[2,9],[3,9],[4,9],[5,9],[6,9],
 [6,10],[6,11],[6,12],[6,13],[6,14],[6,15],[7.5,15]]
function rotateCell([x,y],turns){
 for(let k=0;k<turns;k++)[x,y]=[y,15-x]
 return [x,y]
}
function homeCell(corner,number){
 return rotateCell([number,7.5],corner)
}
function stallPoint(c,j){
 return rotateCell([1.26+j%2*2.48,11.26+Math.floor(j/2)*2.48],c)
}
function racePoint(i,j,x,park=true){
 const corner=party.corner(i,g.players.length)
 if(x<0||(park&&x===party.finish))return stallPoint(corner,j)
 if(x>=party.trackLength)return homeCell(corner,x-party.trackLength+1)
 const k=party.square(i,x,g.players.length)
 return rotateCell(quarter[k%quarter.length],Math.floor(k/quarter.length))
}
// Keep the pedestal and number upright. Only the horse changes view.
function horseFacing(i,j,x){
 if(x<0||x===party.finish)return 'left'
 const [u,v]=racePoint(i,j,x)
 const [nextU,nextV]=racePoint(i,j,x+1,false)
 const dx=nextU-u,dy=nextV-v
 if(Math.abs(dx)>Math.abs(dy))return dx>0?'right':'left'
 return dy>0?'front':'back'
}
function horsePose(direction){
 return {
   transform:direction==='right'?'scaleX(-1)':'none',
   '--view':direction==='front'?'50%':direction==='back'?'100%':'0%',
   '--profile':direction==='left'||direction==='right'?'1':'0',
   '--front':direction==='front'?'1':'0',
   '--back':direction==='back'?'1':'0'
 }
}
const diePips=value=>Array.from({length:9},(_,i)=>`<i class="${['','4','08','048','0268','02468','023568'][value].includes(String(i))?'pip':''}"></i>`).join('')
function rollCube(layer,value,duration=820){
 if(!layer)return
 layer.classList.add('rolling')
 const faces=[[0,0],[0,90],[-90,0],[90,0],[0,-90],[0,180]]
 const [pitch,yaw]=faces[value-1]
 layer.innerHTML=`<span class="dieCube">
 ${faces.map(([x,y],i)=>`<span class="cubeSide" data-value="${i+1}" style="transform:rotateY(${y}deg) rotateX(${x}deg) translateZ(calc(var(--size)/2))">${diePips(i+1)}</span>`).join('')}
 </span>`
 const cube=layer.querySelector('.dieCube')
 const rotation=(x,y,z)=>`rotateZ(${z}deg) rotateX(${x}deg) rotateY(${y}deg)`
 cube.style.transform=rotation(-pitch,-yaw,0)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   cube.animate([{transform:rotation(680,540,190)},{transform:rotation(198-pitch,115-yaw,32),offset:.55},{transform:rotation(-pitch,-yaw,0)}],{duration,easing:'ease-out'})
 }
}
function carvedHorse(i,j){
 const id=`coat-${i}-${j}`
 return `<svg viewBox="0 0 64 72" aria-hidden="true">
 <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2=".5">
 <stop stop-color="#fff"/><stop offset=".23" stop-color="currentColor"/><stop offset=".56" stop-color="currentColor"/><stop offset="1" stop-color="var(--shade)"/></linearGradient></defs>
 <g opacity="var(--profile)">
 <g stroke="#152033" stroke-width="2.8" stroke-linejoin="round">
 <path id="profile-${id}" fill="url(#${id})" d="M13 57Q11 49 23 40Q29 35 27 30L18 37Q10 44 5 35Q2 31 8 25L17 15L16 4Q23 5 28 10Q49 6 58 38L53 35 57 48 51 46 53 57Z"/>
 <path fill="var(--shade)" d="M29 11Q49 6 58 38L53 35 57 48 51 46 53 57H44Q47 19 29 11Z"/>
 <path fill="url(#${id})" d="M13 54H50L56 61V67H7V61Z"/></g>
 <path d="M9 62H54M12 25L21 33M19 31L36 22" stroke="#ffe789" stroke-width="3"/>
 <path d="M20 15L11 26M30 14Q44 22 42 42M18 51L27 44" stroke="white" stroke-width="3" opacity=".62" fill="none" stroke-linecap="round"/>
 <circle cx="24" cy="19" r="3" fill="#111c32"/><circle cx="23" cy="18" r="1" fill="white"/><circle cx="35" cy="23" r="3" fill="#ffdd80"/>
 <ellipse cx="10" cy="32" rx="2" ry="1.5" fill="#152033"/></g>
 <g opacity="var(--front)">
 <g stroke="#152033" stroke-width="2.6" stroke-linejoin="round" fill="url(#${id})">
 <path d="M11 59Q12 44 21 34H43Q52 44 53 59Z"/>
 <path id="front-${id}" d="M14 20Q7 8 12 3Q19 4 23 13Q32 9 41 13Q45 4 52 3Q57 9 50 20Q55 26 47 37L44 48Q32 58 20 48L17 37Q9 26 14 20Z"/>
 <rect x="18" y="38" width="28" height="16" rx="8" fill="var(--shade)"/>
 </g>
 <path d="M26 18L38 18L34 35H30Z" fill="#fff8df"/>
 <path d="M20 15Q31 4 44 14L36 15L30 23L30 17Z" fill="#162239"/>
 <path d="M16 21L21 37H43L48 21" stroke="#ffda67" stroke-width="3.5" fill="none"/>
 <g fill="#142037"><circle cx="23" cy="27" r="4"/><circle cx="41" cy="27" r="4"/>
 <circle cx="25" cy="46" r="2.5"/><circle cx="39" cy="46" r="2.5"/></g>
 <g fill="white"><circle cx="22" cy="26" r="1.5"/><circle cx="40" cy="26" r="1.5"/></g></g>
 <g opacity="var(--back)">
 <path id="back-${id}" fill="url(#${id})" stroke="#152033" stroke-width="3" stroke-linejoin="round" d="M10 59Q11 43 18 34L16 20Q9 11 13 3Q21 5 24 13H40Q43 5 51 3Q55 11 48 20L46 34Q53 43 54 59Z"/>
 <path d="M16 24Q32 29 48 24M12 49Q32 56 52 49" stroke="#ffdb76" stroke-width="4" fill="none"/>
 <path d="M32 6Q21 9 23 29L26 26L22 44L27 41L29 53L38 40L35 41L41 25L38 26Q43 11 32 6" fill="#18223c"/>
 <path d="M32 12L29 25M34 28L30 41" stroke="#667697" stroke-width="3" stroke-linecap="round"/></g>
 <g opacity="calc(1 - var(--profile))">
 <path d="M13 56H51L56 62V67H8V62Z" fill="url(#${id})" stroke="#152033" stroke-width="3"/>
 <path d="M10 62H54" stroke="#ffe789" stroke-width="3"/></g></svg>`
}
function horsePage(restart){
 const angled=localStorage.raceView!=='2d'
 const a=g.board,n=g.players.length,mine=g.me===g.turn,over=!!g.winner
 const color=i=>racingColors[party.corner(i,n)]
 const name=i=>escapeName(g.players[i].name)
 const options=mine&&!over?(a.moves||[]).map(j=>party.raceOption(g,g.me,j)).filter(Boolean):[]
 const attacks=options.filter(m=>m.hit)
 const place=([x,y])=>`left:${(x+.5)*100/16}%;top:${(y+.5)*100/16}%`
 let map=''
 for(let c=0;c<4;c++){
   const tint=racingColors[c]
   const active=g.players.some((_,i)=>party.corner(i,n)===c)
   map+=`<div class="corral ${active?'':'empty'}" style="${place(rotateCell([2.5,12.5],c))};--silk:${tint}"><span>♞</span></div>`
   if(active)for(let j=0;j<4;j++)
     map+=`<div class="stall" style="${place(stallPoint(c,j))}"></div>`
   quarter.forEach((point,k)=>{
     map+=`<div class="raceTile ${k===0?'gate':''}" style="${place(rotateCell(point,c))};--silk:${k===13?racingColors[(c+1)%4]:tint};rotate:${-90*c}deg">${k===0?'♞':k===3?'➜':k===9?'⬇':''}</div>`
   })
   for(let k=1;k<=party.homeLength;k++)map+=`<div class="raceTile lane" style="${place(homeCell(c,k))};--silk:${tint};rotate:${90-90*c}deg">${k}</div>`
 }
 map+='<div class="raceTile raceGoal" style="left:50%;top:50%">↺</div>'
 const tokens=g.players.map((p,i)=>p.pawns.map((x,j)=>{
   const can=i===g.me&&options.some(m=>m.j===j),done=x===party.finish
   return `<button id="pony-${i}-${j}" aria-label="Ngựa ${j+1}, ghế ${i+1}" class="pony ${can&&attacks.some(m=>m.j===j)?'striker':''} ${x<0||done?'inStall':''} ${done?'parked':''}" style="${place(racePoint(i,j,x))};--silk:${color(i)}" ${can?`data-pony="${j}" onclick="playMove('move',${j})"`:'disabled'}>
    <span class="horseHeading" style="${Object.entries(horsePose(horseFacing(i,j,x))).map(([k,v])=>k+':'+v).join(';')}"><span class="horseSculpt" style="--row:${party.corner(i,n)*100/3}%">${carvedHorse(i,j)}</span></span>
    <b>${done?'✓':j+1}</b></button>`
 }).join('')).join('')
 // All horses in the stable share a gate. Clicking it releases the first eligible horse.
 const targets=options.filter((m,k)=>options.findIndex(o=>o.to===m.to)===k).map(m=>{
   const label=m.hit?'Đá ngựa '+(m.hit.j+1)+' của '+name(m.hit.i).replaceAll('"','&quot;'):m.from<0?'Xuất chuồng':m.to===party.finish?'Về đích':'Đi đến ô sáng'
   return `<button type="button" data-dest="${m.to}" class="raceTarget${m.hit?' capture':''}" aria-label="${label} bằng ngựa ${m.j+1}" style="${place(racePoint(m.i,m.j,m.to,false))}" onclick="playMove('move',${m.j})"></button>`
 }).join('')
 const routes=attacks.map(m=>{
   const points=Array.from({length:m.to-m.from+1},(_,k)=>{
     const [x,y]=racePoint(m.i,m.j,m.from+k)
     return [x+.5,y+.5].join(',')
   })
   return `<polyline data-route="${m.j}" points="${points.join(' ')}"/>`
 }).join('')
 if(routes)map+=`<svg class="attackRoutes" viewBox="0 0 16 16" aria-hidden="true">${routes}</svg>`
 const roster=g.players.map((p,i)=>{
   const count=p.pawns.filter(x=>x===party.finish).length
   return `<div class="raceSeat ${!over&&g.turn===i?'running':''}" style="--silk:${color(i)}">${face(i)}<div><b>${name(i)}${i===g.me?' (Bạn)':''}</b><small>★ ${p.wins} · Đá ${p.kicks} · ${p.rolls} lần tung</small></div><strong>${count}/4</strong></div>`
 }).join('')
 const podium=over?`<div class="raceFinish"><strong>${mine?'Bạn vô địch!':'Cuộc đua kết thúc'}</strong>
 <span>${name(g.turn)} đưa cả 4 ngựa về đích sau ${g.players[g.turn].rolls} lần tung.</span></div>`:''
 const die=a.die||a.event?.die
 const dots=diePips(die||1)
 const status=over?'🏆 '+escapeName(g.winner)+' thắng!':mine?(attacks.length?'Có thể đá ngựa!':a.die?'Chọn ngựa hoặc ô đích':'Đến lượt bạn!'):'Lượt '+name(g.turn)
 const controls=over?(g.me===0?restart:'Chờ chủ phòng chơi lại'):options.map(m=>m.hit?
   `<button class="attackChoice" data-choice="${m.j}" onclick="playMove('move',${m.j})"><span>⚡ Ngựa ${m.j+1}</span>Đá ngựa ${m.hit.j+1} của ${name(m.hit.i)}</button>`:
   `<button data-choice="${m.j}" onclick="playMove('move',${m.j})">${m.j+1} · ${m.from<0?'Ra sân':m.to===party.finish?'Ô 6 · Về đích':m.to>=party.trackLength?'Vào ô '+(m.to-party.trackLength+1):m.from+' → '+m.to}</button>`).join('')
 $('table').innerHTML=`<article class="raceRoom${angled?' angled':''}" style="--turn:${color(g.turn)}">
 <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
 <filter id="knightEdge" color-interpolation-filters="sRGB">
 <feComponentTransfer><feFuncA type="linear" slope="3" intercept="-1.45"/></feComponentTransfer>
 </filter></defs></svg>
 <div class="raceTop"><button onclick="returnToLobby()">‹ Về sảnh</button><strong>Cờ cá ngựa</strong><div class="raceView"><b>${soloGame?'Đấu máy':g.code}</b><button id="raceAngle" aria-label="Bàn cờ 3D" aria-pressed="${angled}" title="Bật hoặc tắt góc nhìn 3D">◇ 3D</button></div></div>
 ${podium}<div class="raceLayout"><div class="raceMap">${map+targets+tokens}</div>
 <section class="raceSide"><div class="raceControl">
 <div class="raceStatus"><h2 aria-live="polite">${status}</h2>${over?'':'<time id="timer"></time>'}</div>
 ${over?'':`<button class="throwDice" ${mine&&!a.die?'onclick="playMove(\'roll\')"':'disabled'}><span class="raceDie">${dots}</span>${a.die?'Đã tung '+die:mine?'Tung xúc xắc':'Chờ tung'}</button>`}
 <div class="raceChoices">${controls}</div>
 <div class="raceNote">${escapeName(g.note||'↺ Ngược chiều kim đồng hồ · Tung 1 hoặc 6 để ra sân.')}</div></div>
 <div class="raceSeats">${roster}</div>
 <details><summary>Nhật ký đường đua</summary>${(a.log||[]).map(escapeName).join('<br>')}</details></section></div></article>`
 const room=$('table').querySelector('.raceRoom')
 $('raceAngle').onclick=event=>{
   const on=room.classList.toggle('angled')
   event.currentTarget.setAttribute('aria-pressed',String(on))
   localStorage.raceView=on?'3d':'2d'
 }
 if(options.length){
   let hovered,focused
   function preview(){
     const move=hovered||focused
     room.classList.toggle('previewing',!!move)
     room.querySelectorAll('[data-route]').forEach(line=>line.classList.toggle('aimed',move?.j===Number(line.dataset.route)))
     room.querySelectorAll('.movePreview').forEach(el=>el.classList.remove('movePreview'))
     if(move)room.querySelectorAll(`[data-pony="${move.j}"],[data-choice="${move.j}"],[data-dest="${move.to}"]`).forEach(el=>el.classList.add('movePreview'))
   }
   for(const move of options){
     const buttons=room.querySelectorAll(`[data-pony="${move.j}"],[data-choice="${move.j}"],[data-dest="${move.to}"]`)
     for(const button of buttons){
       // A shared starting square releases the first eligible horse.
       if(button.onpointerenter)continue
       button.onpointerenter=()=>{hovered=move;preview()}
       button.onpointerleave=button.onpointercancel=()=>{hovered=null;preview()}
       button.onfocus=()=>{if(button.matches(':focus-visible')){focused=move;preview()}}
       button.onblur=()=>{focused=null;preview()}
     }
   }
 }
 if(!over)updateClock()
 if(!a.event)return
 const e=a.event
 globalThis.gameSound?.race?.(e)
 if(e.j==null)return rollCube(document.querySelector('.throwDice .raceDie'),e.die)
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 function jump(m,steps){
   const frames=steps.map(x=>{
     const [u,v]=racePoint(m.i,m.j,x,false)
     return {left:(u+.5)*100/16+'%',top:(v+.5)*100/16+'%'}
   })
   if(steps.at(-1)===party.finish){
     const [u,v]=racePoint(m.i,m.j,party.finish)
     frames.push({left:(u+.5)*100/16+'%',top:(v+.5)*100/16+'%'})
   }
   const el=$('pony-'+m.i+'-'+m.j)
   const {duration,step,strides,strike}=party.raceTiming(m)
   // Each arc starts and lands exactly on a square, even around corners.
   if(strike){
     // Reach the target above the victim, then drop vertically onto it.
     const delay=strides*step
     frames.forEach((frame,k)=>frame.offset=k*step/duration)
     frames.at(-1).offset=(delay+strike*.58)/duration
     frames.push({...frames.at(-1),offset:1})
     const high=angled?'translate3d(0,-3cqw,13cqw)':'translateY(-10cqw)'
     el.animate([
       {transform:'none'},
       {offset:.12,transform:'scale(1.13,.8)',easing:'ease-out'},
       {offset:.56,transform:high+' scale(1.35) rotate(-12deg)'},
       {offset:.68,transform:high+' scale(1.32)',easing:'ease-in'},
       {transform:'none'}
     ],{delay,duration:strike})
     el.animate([
       {transform:'scale(1.24,.74)'},{transform:'scale(.94,1.1)'},{transform:'none'}
     ],{delay:duration,duration:210})
     el.animate([{zIndex:8},{zIndex:8}],{delay,duration:strike+80})
   }
   el.animate(frames,{duration})
   const headings=steps.map((x,k)=>({
     ...horsePose(horseFacing(m.i,m.j,Math.max(0,x))),
     offset:k===steps.length-1?1:k*step/duration,
     easing:'steps(1,end)'
   }))
   el.querySelector('.horseHeading').animate(headings,{duration})
   const lift=angled?'translateZ(4cqw)':'translateY(-2.6cqw)'
   if(strides)el.animate([
     {transform:'none',easing:'ease-out'},
     {offset:.45,transform:lift+' scale(1.1)',easing:'ease-in'},
     {offset:.87,transform:'scale(1.1,.87)'},
     {transform:'none'}
   ],{duration:step,iterations:strides})
   return duration
 }
 const steps=Array.from({length:e.to-e.from+1},(_,k)=>e.from+k)
 const arrival=jump(e,steps)
 if(e.hit)kickHorse(e.hit,arrival,place)
}
function kickHorse({i,j,from},delay,place){
 const horse=$('pony-'+i+'-'+j)
 const map=horse.parentElement
 const start=racePoint(i,j,from),end=racePoint(i,j,-1)
 const spin=start[0]<end[0]?1:-1
 // Curve inward near the top edge so the horse stays on the board.
 const lift=Math.min(start[1],end[1])<3? -3:3
 const flight=720
 horse.style.zIndex=6
 horse.querySelector('.horseHeading').animate([
   horsePose(horseFacing(i,j,from)),horsePose(horseFacing(i,j,-1))
 ],{delay,duration:flight,fill:'backwards',easing:'steps(1,end)'})
 const frames=Array.from({length:25},(_,k)=>{
   const t=k/24,arc=4*t*(1-t)
   const x=start[0]+(end[0]-start[0])*t
   const y=start[1]+(end[1]-start[1])*t-lift*arc
   return {left:(x+.5)*100/16+'%',top:(y+.5)*100/16+'%',
     transform:'rotate('+spin*360*t+'deg) scale('+(.68+.32*t+.75*arc)+')'}
 })
 horse.animate(frames,{delay,duration:flight,fill:'backwards'}).onfinish=()=>{
   horse.style.zIndex=''
   horse.animate([{scale:'1.15 .8'},{scale:'.9 1.15'},{scale:'1'}],{duration:220})
 }
 function effect(point,content,frames,wait,duration){
   const fx=document.createElement('span')
   fx.className='kickFx'
   fx.setAttribute('aria-hidden','true')
   fx.textContent=content
   fx.style.cssText=place(point)
   map.append(fx)
   fx.animate(frames,{delay:wait,duration,fill:'both',easing:'ease-out'}).onfinish=()=>fx.remove()
 }
 const ring=[{opacity:0,scale:'.3'},{opacity:1,scale:'1',offset:.22},{opacity:0,scale:'2.5'}]
 effect(start,'',ring,delay,390)
 effect(end,'',ring,delay+flight-40,330)
 for(let k=0;k<10;k++){
   const angle=k*Math.PI/5,r=k%2?7:11
   const dx=Math.cos(angle)*r,dy=Math.sin(angle)*r
   effect(start,k%2?'✦':'★',[
     {opacity:0,transform:'scale(.2)'},{opacity:1,offset:.15},
     {opacity:0,transform:'translate('+dx+'cqw,'+dy+'cqw) rotate(130deg)'}
   ],delay,480)
 }
}
function renderParty(restart){
 if(mode==='spy')return spyPage(restart)
 if(mode==='paint'){
   animateStandings(restart)
   return showPaintPoints()
 }
 if(mode==='horse')return horsePage(restart)
 return cityPage(restart)
}
