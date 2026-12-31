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
 let lastExtra
 function extra(state){
   const key=[state.round,state.phase,state.day,state.turn,state.note,state.winner,state.mode==='cats'?state.version:0].join('|')
   if(lastExtra===key)return
   lastExtra=key
   if(!ready())return
   if(state.winner)ping(440,990,.52)
   else if(state.mode==='wolves')ping(state.phase==='night'?630:310,state.phase==='night'?255:780,.4)
   else{
     slide(0,true)
     const fx=state.catEvent
     if(fx?.blocked){ping(330,1080,.28,.12);ping(1190,1370,.3,.27,.08)}
     else if(fx?.card==='bomb'){ping(200,35,.45,.08,.26);slide(.18,true)}
     else if(fx?.card==='fish')ping(640,1180,.19,.19,.13)
     else if(fx?.type==='scan')ping(350,1340,.32,.05,.12)
     else if(fx?.type==='reverse'){ping(910,380,.18);ping(380,910,.18,.17)}
     else if(fx?.type==='shuffle'){slide(.08);slide(.19);slide(.3)}
     else if(fx?.type==='swap')slide(.15)
     if(state.turn===state.me&&(!fx||fx.type==='draw'))ping(520,880,.23,.52)
   }
 }
 return {turn,tick,extra}
})()

// Music stays independent of the effects context, including when effects are muted.
;(()=>{
 const music=document.getElementById('backgroundMusic')
 const button=document.getElementById('music')
 let enabled=localStorage.unoFoMusic!=='off'
 let interacted=false
 music.volume=.34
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
