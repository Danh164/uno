// The lobby shares game names, seat limits, rules and actions with the actual games.
window.shelf=(()=>{
 const icons={
  compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16.6 7.4l-3 6.2-6.2 3 3-6.2Z',
  pad:'M8 5h8c3 0 4.2 2.3 4.9 5.5l1.4 6.1c.6 3-2.4 4-4.2 2.4l-2.5-2.6H8.4L5.9 19c-1.8 1.6-4.8.6-4.2-2.4l1.4-6.1C3.8 7.3 5 5 8 5ZM6.3 10.9h4m-2-2v4m7-1.1h.2m2-2.5h.2',
  heart:'M12 20.7C10 19 2 13.7 2 8.2 2 3 8.3 1 12 6c3.7-5 10-3 10 2.2 0 5.5-8 10.8-10 12.5Z',
  users:'M15 20v-1.7c0-3-2.5-4.4-6.5-4.4S2 15.3 2 18.3V20M12.1 7.4a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 1 1 7.2 0ZM16 4a3.6 3.6 0 0 1 0 7m2 3c2.8.8 4 2.3 4 4.4V20',
  music:'M9 17V6l12-3v12M9 17.5C9 21 2 22 2 18.6c0-3.4 7-4.5 7-1.1ZM21 15.1c0 3.5-7 4.5-7 1.1 0-3.4 7-4.5 7-1.1Z',
  volume:'M11.5 4 6 8.6H2.5v6.8H6l5.5 4.6ZM15.7 8.4a5 5 0 0 1 0 7.2m3-10.3a9.3 9.3 0 0 1 0 13.4',
  door:'M14 4h5q2 0 2 2v12q0 2-2 2h-5M3 12h12m-5-5 5 5-5 5',
  flame:'M12 22c4.9 0 8.6-3.6 8.6-8.3 0-3.4-2.5-6.8-4.5-8.3.4 2.2-.4 4.1-1.3 4.8C14.6 6.1 12.2 3 8.4 1.5c1.5 5.8-5 7.1-5 12.4C3.4 18.3 7 22 12 22Zm0-2.1c-3.4 0-4.2-3.7-1.9-6l1.8-2.3c.5 2.4 3.1 3.3 3.1 5.4a3 3 0 0 1-3 2.9Z',
  play:'M5 4.6c0-1.8 1.8-2.8 3.4-1.9L21 10.2a2.1 2.1 0 0 1 0 3.6L8.4 21.3C6.8 22.2 5 21.2 5 19.4Z',
  book:'M12 6C9 4 6 4 2 4.6v14c4-.6 7-.6 10 1.4 3-2 6-2 10-1.4v-14C18 4 15 4 12 6Zm0 0v14',
  search:'M18.2 10.5a7.7 7.7 0 1 1-15.4 0 7.7 7.7 0 1 1 15.4 0ZM16 16l5.4 5.4',
  layers:'M2 7.5 12 2l10 5.5L12 13ZM2 12l10 5.5L22 12M2 16.5 12 22l10-5.5',
  dice:'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2ZM8 8h.1m7.8 0h.1m-4 4h.1M8 16h.1m7.8 0h.1',
  edit:'m14 6 4 4m-15 11 4.8-1L21 6.8c1-1-2.8-4.8-3.8-3.8L4 16.2ZM13 21h8',
  reload:'M20.5 11A8.5 8.5 0 1 0 18 18M21 4v7h-7',
  shuffle:'M3 6h2c5 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3.5-1.7 5-3.8m4-5C16 6.8 17 6 19 6h2m-3-3 3 3-3 3',
  up:'m6 15 6-6 6 6',down:'m6 9 6 6 6-6',left:'m15 6-6 6 6 6',right:'m9 6 6 6-6 6',
  close:'m6 6 12 12M6 18 18 6',plus:'M12 4v16M4 12h16'
 }
 function icon(key){
   const solid=key==='flame'||key==='play'
   return `<svg class="sIcon" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="${solid?0:2}" stroke-linecap="round" stroke-linejoin="round" fill="${solid?'currentColor':'none'}" fill-rule="evenodd"><path d="${icons[key]}"/></svg>`
 }
 document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
 // Keep the existing audio buttons and preferences in both the lobby and games.
 function soundIcons(){
   $('music').innerHTML=icon('music')
   $('sound').innerHTML=icon('volume')
 }
 soundIcons()
 $('sound').addEventListener('click',soundIcons)

 const keys=Object.keys(games)
 const art=key=>'/shelf/'+key+'.webp'
 const seats=key=>modes.min(key)+'–'+modes.max(key)+' người'
 const size=$('findSize'),genre=$('findGenre'),search=$('findGame'),grid=$('gameGrid')
 for(let n=2;n<=10;n++)size.add(new Option(n+' người',String(n)))
 for(const label of new Set(keys.map(k=>games[k].category)))genre.add(new Option(label,label))
 for(const k of keys)$('hostGame').add(new Option(modes.names[k]+' · '+seats(k),k))
 let favoritesKey='board.favorites'
 let saved=new Set()
 try{
   const stored=JSON.parse(localStorage.getItem(favoritesKey)||'[]')
   if(Array.isArray(stored))saved=new Set(stored.filter(k=>keys.includes(k)))
 }catch{}
 window.shelfReady?.then(profile=>{
   if(!profile)return
   favoritesKey+=':'+profile.id
   saved=new Set()
   try{
     const ids=JSON.parse(localStorage.getItem(favoritesKey)||'[]')
     if(Array.isArray(ids))saved=new Set(ids.filter(k=>keys.includes(k)))
   }catch{}
   filter()
 })
 let favoritesOnly=false,filtered=[],lastRandom
 const featureKeys=['cats','wolves','city','uno']
 let slide=0
 const banner=document.querySelector('.spotlight')
 function showSlide(index){
   slide=(index+featureKeys.length)%featureKeys.length
   const key=featureKeys[slide]
   if(banner.dataset.slide!==key){
     const picture=$('spotArt').querySelector('img')
     const next=key==='cats'?art('hero'):art(key)
     if(picture.getAttribute('src')!==next){
       const replacement=new Image()
       replacement.alt=''
       replacement.src=next
       picture.replaceWith(replacement)
     }
     banner.dataset.slide=key
     $('spotTitle').textContent=modes.names[key]
     $('spotTag').textContent=games[key].tag
     $('spotPlayers').innerHTML=icon('users')+seats(key)
   }
   $('spotDots').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===slide))
 }
 featureKeys.forEach((k,i)=>{
   const dot=document.createElement('button')
   dot.setAttribute('aria-label','Xem '+modes.names[k])
   dot.onclick=()=>showSlide(i)
   $('spotDots').append(dot)
 })
 $('spotPrev').onclick=()=>showSlide(slide-1)
 $('spotNext').onclick=()=>showSlide(slide+1)
 $('spotPlay').onclick=()=>setup(featureKeys[slide])
 $('spotHelp').onclick=()=>rules(featureKeys[slide])
 let swipe
 banner.addEventListener('touchstart',e=>{swipe=e.touches.length===1?e.touches[0]:null},{passive:true})
 banner.addEventListener('touchend',e=>{
   if(!swipe)return
   const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY
   if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.4)showSlide(slide+(dx<0?1:-1))
   swipe=null
 },{passive:true})

 // The heart is a separate button, so it never also launches the game.
 grid.innerHTML=keys.map(key=>{
   const label=modes.names[key],category=games[key].category
   return `<article class="gameTile" data-key="${key}">
    <button class="pickGame" data-game-key="${key}" aria-label="Chọn ${label}, ${seats(key)}" aria-haspopup="dialog">
     <span class="tileCover"><img src="${art(key)}" alt="" decoding="async"></span>
     <span class="tileCopy"><b>${label}</b>
     <small>${icon('users')}${seats(key)}<i></i><span>${category}</span></small></span>
    </button>
    <button class="saveGame" aria-pressed="${saved.has(key)}" aria-label="Yêu thích ${label}" title="Yêu thích">${icon('heart')}</button>
   </article>`
 }).join('')+`<button id="surprise">
   <span class="mystery" aria-hidden="true"><b>?</b><i>✦</i><i>✦</i><i>✦</i></span>
   <strong>Chọn ngẫu nhiên</strong><small>${icon('shuffle')} <span id="randomPool"></span></small>
 </button>`
 const tiles=Array.from(grid.querySelectorAll('article'))
 const empty=$('emptyShelf')
 function filter(){
   const wanted=search.value.trim(),num=Number(size.value),cat=genre.value
   filtered=findGames(wanted,num,cat,favoritesOnly?saved:null)
   for(const tile of tiles)tile.hidden=!filtered.includes(tile.dataset.key)
   $('surprise').hidden=filtered.length<2
   $('randomPool').textContent='Trong '+filtered.length+' trò chơi'
   const filtering=!!(wanted||num||cat)
   $('clearSearch').parentElement.hidden=!filtering
   $('clearSearch').previousElementSibling.textContent=[filtered.length+' trò phù hợp',num?num+' người':'',cat].filter(Boolean).join(' · ')
   empty.hidden=!!filtered.length
   if(!filtered.length){
     const noSaves=favoritesOnly&&!saved.size
     empty.querySelector('i').innerHTML=icon(noSaves?'heart':'search')
     empty.querySelector('h3').textContent=noSaves?'Chưa có trò yêu thích':'Không tìm thấy trò phù hợp'
     empty.querySelector('p').textContent=noSaves?'Bấm trái tim trên ảnh bìa để lưu trò bạn thích.':'Thử đổi tên trò chơi, số người hoặc thể loại.'
     const action=empty.querySelector('button')
     action.textContent=noSaves?'Khám phá trò chơi':'Xóa bộ lọc'
     action.onclick=()=>noSaves?section(false):reset()
   }
 }
 function reset(){
   size.selectedIndex=genre.selectedIndex=0
   search.value=''
   filter()
 }
 function section(favorite){
   favoritesOnly=favorite
   banner.hidden=favorite
   $('shelfMark').innerHTML=icon(favorite?'heart':'pad')
   $('shelfTitle').textContent=favorite?'Trò chơi yêu thích':'Tất cả trò chơi'
   $('discover').removeAttribute('aria-current')
   $('savedGames').removeAttribute('aria-current')
   $(favorite?'savedGames':'discover').setAttribute('aria-current','page')
   reset()
   window.scrollTo(0,0)
 }
 size.onchange=genre.onchange=search.oninput=filter
 $('clearSearch').onclick=reset
 $('brand').onclick=$('discover').onclick=()=>section(false)
 $('savedGames').onclick=()=>section(true)
 for(const tile of tiles){
   const key=tile.dataset.key
   tile.querySelector('.pickGame').onclick=()=>setup(key)
   const heart=tile.querySelector('.saveGame')
   heart.onclick=()=>{
     if(saved.has(key))saved.delete(key)
     else saved.add(key)
     heart.setAttribute('aria-pressed',saved.has(key))
     try{localStorage.setItem(favoritesKey,JSON.stringify([...saved]))}catch{}
     filter()
     if(tile.hidden)(grid.querySelector('article:not([hidden]) .saveGame')||empty.querySelector('button')).focus()
   }
 }
 $('surprise').onclick=()=>{
   const pool=filtered.filter(k=>k!==lastRandom)
   lastRandom=pool[Math.floor(Math.random()*pool.length)]
   if(lastRandom)setup(lastRandom)
 }
 document.addEventListener('keydown',e=>{
   if(g||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||document.querySelector('dialog[open]'))return
   if(e.key==='/'&&!e.target.matches('input,select,textarea,[contenteditable]')){
     e.preventDefault()
     search.focus()
   }
   if(e.key==='Enter'&&e.target===search&&filtered.length===1){
     e.preventDefault()
     setup(filtered[0])
   }
 })

 const config=document.querySelector('#setupConfig .teamChoice')
 const cityConfig=document.querySelector('#setupConfig .citySetup')
 const prefs=new Map()
 const stack=[]
 const dialogs=[...document.querySelectorAll('#home dialog')]
 function moveNotices(target){
   const place=target||$('lobbyNotices')
   place.append($('error'),$('incoming'))
 }
 function open(dialog){
   $('error').textContent=''
   moveNotices(dialog)
   if(!dialog.open){
     dialog.showModal()
     stack.push(dialog)
   }
   dialog.scrollTop=0
 }
 for(const dialog of dialogs){
   dialog.querySelector('.close').onclick=()=>dialog.close()
   dialog.addEventListener('click',e=>{
     if(e.target!==dialog)return
     const r=dialog.getBoundingClientRect()
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
   })
   dialog.addEventListener('close',()=>{
     if(g||dialog.open)return
     $('error').textContent=''
     if(dialog===$('createBox')){
       $('setupConfig').append(config,cityConfig)
       if($('setupGame').open)configure(setupKey)
     }
     if(dialog===$('directory'))$('inviteHint').hidden=true
     if(dialog===$('yourProfile'))refreshProfile()
     stack.splice(stack.indexOf(dialog),1)
     const top=stack.at(-1)
     moveNotices(top)
     if(!top){
       document.title='Board Game'
       const url=new URL(location.href)
       if(url.searchParams.has('game')||url.hash){
         url.searchParams.delete('game')
         url.hash=''
         history.replaceState(null,'',url)
       }
     }
   })
 }
 function refreshProfile(){
   document.querySelectorAll('.yourName').forEach(el=>el.textContent=playerName())
 }
 document.querySelectorAll('.userPic').forEach(el=>el.innerHTML=face(1))
 $('account').onclick=()=>{
   open($('yourProfile'))
   $('nick').select()
 }
 document.querySelectorAll('.profileShortcut').forEach(b=>b.onclick=$('account').onclick)
 $('profileForm').onsubmit=e=>{
   e.preventDefault()
   $('nick').value=playerName()
   if(!window.gameShelfProfile)localStorage.nick=playerName()===sessionStorage.suggestedName?'':playerName()
   $('yourProfile').close()
 }
 $('nick').addEventListener('input',refreshProfile)
 function rules(key){
   $('shelfGuide').innerHTML=games[key].rules
   open($('shelfRules'))
 }
 let setupKey
 function configure(key){
   selectMode(key)
   const count=Number(size.value)
   if(mode==='cats'&&count&&(count<4||count%2))chooseTeams(false)
   if(mode==='city'&&count&&(count<4||count%2)&&$('cityStyle').value==='teams')$('cityStyle').value='classic'
   selectBots(count?count-1:prefs.get(key)??3)
   $('setupArt').src=art(key)
   document.querySelector('.choice p').textContent=seats(key)+'  ·  '+games[key].category
 }
 $('botChoices').addEventListener('click',()=>prefs.set(mode,Number($('bots').value)))
 function setup(key){
   setupKey=key
   configure(key)
   open($('setupGame'))
 }
 $('setupHelp').onclick=()=>rules(mode)
 function create(){
   $('hostGame').value=mode
   $('hostConfig').append(config,cityConfig)
   open($('createBox'))
 }
 $('hostGame').onchange=()=>configure($('hostGame').value)
 $('roomsCreate').onclick=$('setupCreate').onclick=create
 function directory(){
   open($('directory'))
   listRooms()
 }
 $('openRooms').onclick=$('setupJoin').onclick=directory
 function invite(code){
   if(g)return
   $('inviteHint').textContent='Bạn được mời vào phòng '+code+'. Bấm Vào phòng để tham gia.'
   $('inviteHint').hidden=false
   directory()
 }
 function leave(){
   dialogs.forEach(d=>{if(d.open)d.close()})
   moveNotices()
   $('music').textContent='♫'
   $('sound').textContent=$('sound').getAttribute('aria-pressed')==='true'?'🔊':'🔇'
   $('sound').removeEventListener('click',soundIcons)
 }
 refreshProfile()
 filter()
 showSlide(Math.max(0,featureKeys.indexOf(requestedGame)))
 if($('room').value)invite($('room').value)
 else if(keys.includes(requestedGame))setup(requestedGame)
 return {invite,leave}
})()
