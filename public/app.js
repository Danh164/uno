const $=id=>document.getElementById(id)
let g,soloGame,busy=false
const id=sessionStorage.player ||= Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')
const colors=['Đỏ','Lam','Vàng','Lục']
let selected
function play(index){
 if(g.hand[index]%12===9&&g.hand.length>1){
   selected=index
   $('palette').showModal()
 }else send('play',{index})
}
function choose(color){
 $('palette').close()
 send('play',{index:selected,color})
}
function card(c,i,angle){
 const label=[0,1,2,3,4,5,6,7,8,9,'⊘','+2'][c%12]
 const color=['#ec4b50','#377aed','#e9a213','#13ae7f'][Math.floor(c/12)]
 const can=i!=null&&!g.winner&&g.turn===g.me&&gameEngine.valid(g,c)
 return '<button class="card" aria-label="'+colors[Math.floor(c/12)]+' '+label+'" style="--color:'+color+';--angle:'+angle+'deg;'+(i==null?'opacity:1':'')+'" '+(can?'onclick="play('+i+')"':'disabled')+'><small>'+label+'</small>'+label+'<em>'+(['↻','','','','','','','','','✦','⊘','+2'][c%12]||label)+'</em></button>'
}
$('fan').innerHTML=card(19,null,-27)+card(27,null,27)+card(8,null,0)
$('nick').value=localStorage.nick||''
$('room').value=location.hash.slice(1)
function enterRoom(){
 const code=$('room').value.trim().toUpperCase()
 if(code)join(code,false)
 else $('error').textContent='Nhập mã phòng để tham gia'
}
function join(code,solo){
 localStorage.nick=$('nick').value
 send('join',{code,solo,bots:Number($('bots').value),name:localStorage.nick})
}
async function send(action,data={}){
 if(busy)return
 busy=true
 try{
 if(data.solo||soloGame){
   if(data.solo){
     soloGame={players:[],version:0}
     gameEngine.action(soloGame,{action,id,...data})
     action='start'
   }
   gameEngine.action(soloGame,{action,id,version:soloGame.version,...data})
   soloGame.version++
   g={...soloGame,me:0,hand:soloGame.players[0].cards,
      players:soloGame.players.map(p=>({name:p.name,count:p.cards.length,wins:p.wins||0}))}
   $('error').textContent=''
   render()
   return
 }
 const r=await fetch('/api/game',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,id,code:g?.code,version:g?.version,...data})})
 const result=await r.json()
 if(result.error)throw Error(result.error)
 if(action!=='poll'||result.version!==g.version){
 g=result
 location.hash=g.code
 render()
 }
 if(action!=='poll')$('error').textContent=''
 }catch(e){$('error').textContent=e.message}
 finally{busy=false}
}
function render(){
 $('home').hidden=true
 if($('home').contains?.($('error')))document.body.append($('error'))
 $('table').hidden=false
 const waiting=g.turn==null
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;')
 $('table').innerHTML=`<div class="row"><b>${soloGame?'Chơi với máy':'Phòng · '+g.code}</b><button onclick="location.href=location.pathname">Về sảnh</button></div>
 <div class="players">${g.players.map((p,i)=>'<span class="'+(i===g.turn?'active':'')+'">'+escape(p.name)+(i===g.me?' (bạn)':'')+' · '+p.count+' lá · ★ '+(p.wins||0)+'</span>').join('')}</div>
 ${waiting?'<h2>Mời bạn bè bằng mã '+g.code+'</h2>':`<h2>${g.winner?escape(g.winner)+' thắng!':g.turn===g.me?(g.hand.some(c=>gameEngine.valid(g,c))?'Đến lượt bạn':'Không có lá hợp lệ · Rút bài'):'Lượt của '+escape(g.players[g.turn].name)}</h2>
 <p>${escape(g.note)}</p><strong class="color" data-c="${Math.floor(g.top/12)}">● ${colors[Math.floor(g.top/12)]}</strong><div class="middle">${card(g.top)}<button onclick="send('play',{index:-1})" ${g.winner||g.turn!==g.me?'disabled':''}><i>✦</i>Rút bài</button></div>`}
 ${waiting||g.winner?g.me===0?'<button class="gold" onclick="send(\'start\')" '+(g.players.length<2?'disabled':'')+'>'+(waiting?'Bắt đầu':'Chơi lại')+'</button>':'Chờ chủ phòng bắt đầu':''}
  ${waiting?'':'<b>Bài của bạn · '+g.hand.length+' lá</b>'}
 <div id="hand">${g.hand.map((c,i)=>card(c,i)).join('')}</div>
 ${g.events?.length?'<details><summary>Diễn biến lượt vừa rồi</summary>'+g.events.map(escape).join('<br>')+'</details>':''}`
}
setInterval(()=>{if(g&&!soloGame&&!document.hidden)send('poll')},1800)
