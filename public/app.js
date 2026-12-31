const $=id=>document.getElementById(id)
let g,soloGame,busy=false
const id=sessionStorage.player ||= Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')
function card(c,i,angle){
 const label=[0,1,2,3,4,5,6,7,8,9,'⊘','+2'][c%12]
 const color=['#ec4b50','#377aed','#e9a213','#13ae7f'][Math.floor(c/12)]
 const can=i!=null&&!g.winner&&g.turn===g.me&&(g.top%12===c%12||Math.floor(g.top/12)===Math.floor(c/12))
 return '<button class="card" style="--color:'+color+';--angle:'+angle+'deg;'+(i==null?'opacity:1':'')+'" '+(can?'onclick="send(\'play\',{index:'+i+'})"':'disabled')+'><small>'+label+'</small>'+label+'</button>'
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
 send('join',{code,solo,name:localStorage.nick})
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
      players:soloGame.players.map(p=>({name:p.name,count:p.cards.length}))}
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
 $('table').hidden=false
 const waiting=g.turn==null
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;')
 $('table').innerHTML=`<div class="row"><b>${soloGame?'Chơi với máy':'Phòng · '+g.code}</b><button onclick="location.href=location.pathname">Về sảnh</button></div>
 <div class="players">${g.players.map((p,i)=>'<span class="'+(i===g.turn?'active':'')+'">'+escape(p.name)+(i===g.me?' (bạn)':'')+' · '+p.count+' lá</span>').join('')}</div>
 ${waiting?'<h2>Mời bạn bè bằng mã '+g.code+'</h2>':`<h2>${g.winner?escape(g.winner)+' thắng!':g.turn===g.me?'Đến lượt bạn':'Lượt của '+escape(g.players[g.turn].name)}</h2>
 <p>${escape(g.note)}</p><div class="middle">${card(g.top)}<button onclick="send('play',{index:-1})" ${g.winner||g.turn!==g.me?'disabled':''}>Rút bài</button></div>`}
 ${waiting||g.winner?g.me===0?'<button class="gold" onclick="send(\'start\')" '+(g.players.length<2?'disabled':'')+'>'+(waiting?'Bắt đầu':'Chơi lại')+'</button>':'Chờ chủ phòng bắt đầu':''}
 <div id="hand">${g.hand.map((c,i)=>card(c,i)).join('')}</div>`
}
setInterval(()=>{if(g&&!soloGame&&!document.hidden)send('poll')},1800)
