// Short, locally synthesized game cues. The context starts on a user gesture.
window.gameSound=(()=>{
 const button=document.getElementById('sound')
 let enabled=localStorage.unoFoSound!=='off'
 let ctx,master,paper,previous,lastTick
 function display(){
   button.textContent=enabled?'🔊':'🔇'
   button.title=enabled?'Tắt âm thanh':'Bật âm thanh'
   button.setAttribute('aria-pressed',String(enabled))
 }
 function unlock(){
   if(!enabled||document.hidden)return
   try{
     if(!ctx){
       const Context=window.AudioContext||window.webkitAudioContext
       ctx=new Context()
       master=ctx.createGain()
       master.gain.value=.48
       master.connect(ctx.destination)
       paper=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.2),ctx.sampleRate)
       const samples=paper.getChannelData(0)
       for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
     }
     if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   }catch{
     enabled=false
     display()
     button.disabled=true
     button.title='Trình duyệt không hỗ trợ âm thanh'
   }
 }
 function envelope(src,delay,duration,level){
   const t=ctx.currentTime+delay
   const amp=ctx.createGain()
   amp.gain.setValueAtTime(0,t)
   amp.gain.linearRampToValueAtTime(level,t+.006)
   amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
   src.connect(amp).connect(master)
   return t
 }
 function ping(from,to,duration=.14,delay=0,level=.17){
   const osc=ctx.createOscillator()
   const t=envelope(osc,delay,duration,level)
   osc.frequency.setValueAtTime(from,t)
   osc.frequency.exponentialRampToValueAtTime(to,t+duration*.72)
   osc.start(t)
   osc.stop(t+duration)
 }
 function slide(delay=0,down=false){
   const noise=ctx.createBufferSource()
   noise.buffer=paper
   const filter=ctx.createBiquadFilter()
   filter.type='bandpass'
   const t=envelope(filter,delay,.155,.32)
   filter.frequency.setValueAtTime(down?4200:950,t)
   filter.frequency.exponentialRampToValueAtTime(down?800:4500,t+.11)
   noise.connect(filter)
   noise.start(t,Math.random()*.03,.16)
   if(down)ping(175,60,.09,delay+.065,.24)
 }
 function ready(){return enabled&&ctx&&master&&!document.hidden}
 function turn(state){
   const old=previous
   previous={version:state.version,turn:state.turn,choosing:state.choosing}
   if(!ready()||old?.version===state.version)return
   const recent=state.effects?.at(-1)
   if(recent?.kind&&recent.seq===state.version){
     if(recent.kind==='caught'){ping(400,95,.28);slide(.32)}
     else ping(480,1250,.3)
     return
   }
   const start=state.last==null
   const chosen=old?.choosing&&!state.choosing
   if(start){
     for(let i=0;i<7;i++)slide(i*.065)
   }else if(state.didDraw)slide()
   else if(state.lastCard!=null&&!chosen)slide(0,true)
   const fx=state.effects?.at(-1)
   let delay=start?.52:.28
   if(fx?.seq===state.version){
     if(fx.rank===11||fx.rank===13){
       ping(320,85,.26,.08)
       for(let i=0;i<fx.count;i++)slide(.32+i*.165)
       delay=.5+.165*fx.count
     }else if(fx.rank===12)ping(180,960,.3,.1)
     else if(fx.rank===10)ping(490,125,.19,.1)
     else if(fx.rank===9)ping(560,1280,.2,.1)
     else if(fx.rank===0)ping(360,740,.16,.1)
   }
   if(state.winner){
     if(state.winner===state.players[state.me].name){
       for(const f of [660,990,1320])ping(f*.9,f,.85,delay,.11)
     }else ping(430,160,.55,delay)
   }else if(state.me===state.turn&&!state.choosing&&!state.drawn){
     ping(730,1050,.24,delay,.14)
   }
 }
 function tick(state,seconds){
   if(state.turn!==state.me||seconds<1||seconds>5)return
   const key=state.deadline+'-'+seconds
   if(key===lastTick)return
   lastTick=key
   if(ready())ping(seconds===1?1150:820,540,.075,0,.11)
 }
 button.addEventListener('click',()=>{
   enabled=!enabled
   localStorage.unoFoSound=enabled?'on':'off'
   display()
   if(!enabled){
     if(master)master.disconnect()
     if(ctx)ctx.close().catch(()=>{})
     ctx=master=paper=null
   }else{
     unlock()
     if(ready())ping(460,930)
   }
 })
 document.addEventListener('click',e=>{
   if(button.contains(e.target))return
   unlock()
   if(ready()&&e.target.closest('button:not(.card,.stock),summary'))ping(470,320,.055,0,.085)
 },true)
 document.addEventListener('visibilitychange',()=>{
   if(master)master.gain.value=document.hidden?0:.48
 })
 display()
 function bombCue(blocked){
   // Fuse, impact and a filtered noise tail, timed to the card flip.
   slide(0)
   const burst=ctx.createBufferSource()
   burst.buffer=paper
   burst.loop=true
   const filter=ctx.createBiquadFilter()
   filter.type='lowpass'
   const duration=blocked ? .32:.84
   const t=envelope(filter,.32,duration,blocked ? .46:.78)
   filter.frequency.setValueAtTime(3900,t)
   filter.frequency.exponentialRampToValueAtTime(120,t+duration*.72)
   burst.connect(filter)
   burst.start(t)
   burst.stop(t+duration)
   ping(185,42,.52,.32,.38)
   if(blocked){
     ping(720,1450,.42,.39,.19)
     ping(1800,1750,.54,.46,.09)
   }else{
     ping(100,32,.74,.43,.28)
     ping(630,135,.59,.62,.17)
   }
 }
 let lastExtra
 function extra(state){
   const key=[state.round,state.phase,state.day,state.turn,state.note,state.winner,state.mode==='cats'?state.version:0].join('|')
   if(lastExtra===key)return
   lastExtra=key
   if(!ready())return
   if(state.mode==='cats'&&state.catEvent?.card==='bomb'){
     const fx=state.catEvent
     bombCue(fx.blocked)
     if(state.winner){
       if(!state.players[state.me].out)ping(440,990,.52,1.23)
     }else if(state.turn===state.me)ping(520,880,.23,fx.blocked ? .8:1.08)
     return
   }
   if(state.winner&&state.mode==='spy'){
     slide(0,true)
     ping(state.won?330:380,state.won?1100:78,.65,.12,.16)
     ping(state.won?710:165,state.won?1320:60,.42,.55,.1)
     return
   }
   if(state.winner&&state.mode==='wolves'){
     const won=modes.wolfVictory(state,state.players[state.me])
     ping(won?360:280,won?960:64,.78,0,.18)
     slide(.55,true)
     ping(165,415,.55,.68,.12)
     ping(415,148,.82,1.07,.1)
   }
   else if(state.winner)ping(440,990,.52)
   else if(state.mode==='wolves')ping(state.phase==='night'?630:310,state.phase==='night'?255:780,.4)
   else{
     slide(0,true)
     const fx=state.catEvent
     if(fx?.type==='place')ping(640,1180,.19,.19,.13)
     else if(fx?.type==='scan')ping(350,1340,.32,.05,.12)
     else if(fx?.type==='reverse'){ping(910,380,.18);ping(380,910,.18,.17)}
     else if(fx?.type==='shuffle'){slide(.08);slide(.19);slide(.3)}
     else if(fx?.type==='skip')slide(.15)
     else if(fx?.type==='attack'){
       for(const delay of [.05,.24]){slide(delay,true);ping(260,52,.24,delay,.4)}
     }else if(fx?.type==='steal'){slide(.1);ping(440,1350,.26,.16);ping(1390,320,.16,.4)}
     if(state.turn===state.me&&(!fx||fx.actor!==state.me||fx.type==='draw'))ping(520,880,.23,.52)
   }
 }
 function paintPoints(){
   if(!ready())return
   ping(560,930,.12,0,.12)
   ping(930,1440,.19,.09,.1)
 }
 function race(e){
   if(!ready())return
   if(e.j==null){
     for(let i=0;i<5;i++)ping(350+i*53,110,.045,i*.07,.075)
   }else{
     const {strides,step,duration}=party.raceTiming(e)
     for(let i=0;i<strides;i++){
       const at=(i+.87)*step/1000
       const pitch=i%2?510:585
       ping(pitch,pitch*.77,.078,at,.23)
       ping(pitch*2.8,pitch*2.3,.027,at,.095)
       ping(205,115,.09,at,.16)
     }
     if(e.hit){
       const impact=duration/1000
       ping(360,1050,.16,impact-.22,.07)
       ping(480,62,.38,impact,.17)
       ping(185,55,.19,impact,.32)
     }
     if(e.to===party.finish)ping(390,1350,.6,duration/1000,.18)
   }
 }
 // Layer short impacts with their brighter overtones for dice, steps and the gavel.
 function knock(pitch,level,at=0){
   ping(pitch,pitch*.48,.09,at,level)
   ping(pitch*3.2,pitch*2.7,.035,at,level*.43)
 }
 function cityCash(amount){
   if(amount>0){
     for(const t of [0,.08,.17]){
       ping(1580,1450,.24,t,.075)
       ping(2970,2830,.16,t+.008,.035)
     }
   }else if(amount<0){
     slide(0,true)
     ping(515,125,.28,.055,.14)
     ping(135,55,.19,.21,.16)
   }
 }
 let cityEvent,auctionPrice
 function city(state,change,purchase,delay){
   const key=[state.code,state.round,state.version,state.note].join('|')
   if(key===cityEvent)return
   cityEvent=key
   const a=state.board,previousPrice=auctionPrice
   auctionPrice=a.auction?.price
   if(!ready())return
   const room=document.querySelector('.cityRoom')
   const source=ctx
   // Drop pending cues if the player leaves, mutes effects or advances the turn.
   const after=(ms,play)=>setTimeout(()=>{
     if(cityEvent===key&&ready()&&ctx===source&&room?.isConnected)play()
   },ms)
   if(a.bailed||a.released){
     knock(560,.14)
     ping(810,1760,.18,.045,.085)
   }
   if(a.skill||a.finance||a.rolled&&!a.die){
     slide(0,a.skill==='storm')
     ping(640,a.trade?1360:925,.16,.07,.08)
   }
   if(a.rolled&&a.die&&delay>0){
     for(const [i,fraction] of [0,.21,.46,.75,.92].entries()){
       after(fraction*party.cityRollTime,()=>knock(i%2?510:640,.11-i*.01))
     }
     for(let i=1;i<a.die;i++){
       after(party.cityRollTime+i*party.cityStepTime,()=>knock(i%2?335:385,.11))
     }
   }
   after(delay,()=>{
     if(a.rolled)knock(245,.18)
     if(a.auction){
       if(previousPrice===undefined){
         knock(280,.19)
         knock(260,.19,.12)
       }else if(a.auction.price>previousPrice){
         ping(960,1580,.13,0,.095)
         ping(2220,2100,.19,.07,.05)
       }else knock(210,.12)
     }else if(a.auctionResult){
       knock(230,.25)
       if(a.auctionResult.winner!=null){
         knock(230,.23,.14)
         after(240,()=>cityCash(a.auctionResult.price))
       }
     }else if(purchase){
       knock(260,.23)
       knock(315,.22,.13)
       ping(1870,1730,.28,.26,.09)
       ping(2700,2550,.21,.28,.035)
     }else if(a.draw?.card){
       slide()
       ping(540,910,.12,.15,.065)
     }else if(a.debt){
       knock(235,.15)
       ping(360,210,.22,.1,.07)
     }else if(a.card){
       slide()
       after(275,()=>cityCash(a.card.delta))
     }else if(a.resolved===10){
       // Metallic bars and the latch sliding shut.
       for(const t of [0,.055,.11])ping(1280,1060,.13,t,.075)
       knock(170,.23,.15)
     }else cityCash(change)
   })
 }
 function spyCue(event){
   if(!ready())return
   if(event==='key')slide(0)
   if(event==='pick')ping(460,710,.08,0,.09)
   if(event==='turn')ping(410,910,.24,0,.12)
   if(event==='vote'){
     slide(0,true)
     ping(620,385,.23,.11,.13)
   }
 }
 return {turn,tick,extra,paintPoints,race,city,spyCue}
})()

// Music stays independent of the effects context, including when effects are muted.
;(()=>{
 const music=document.getElementById('backgroundMusic')
 const button=document.getElementById('music')
 let enabled=localStorage.unoFoMusic!=='off'
 let interacted=false
 const tracks={uno:'sunlit',cats:'cats',wolves:'wolves',spy:'spy',paint:'paint',horse:'horse',city:'city'}
 music.volume=.34
 window.selectGameMusic=key=>{
   const src='/'+tracks[key]+'.mp3'
   if(music.getAttribute('src')===src)return
   music.pause()
   music.src=src
   sync()
 }
 function display(){
   button.setAttribute('aria-pressed',String(enabled))
   button.title=enabled?'Tắt nhạc nền':'Bật nhạc nền'
 }
 function sync(){
   if(!enabled||document.hidden||!interacted){
     music.pause()
     return
   }
   if(music.paused)music.play().catch(error=>{
     if(error.name!=='AbortError'&&enabled)button.title='Chạm để phát lại nhạc nền'
   })
 }
 document.addEventListener('click',event=>{
   interacted=true
   if(button.contains(event.target)){
     enabled=!enabled
     localStorage.unoFoMusic=enabled?'on':'off'
     display()
   }
   sync()
 },true)
 document.addEventListener('visibilitychange',sync)
 window.addEventListener('pagehide',()=>music.pause())
 window.addEventListener('pageshow',sync)
 display()
})()
