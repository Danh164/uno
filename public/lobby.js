// The public roster contains short-lived aliases, never player session IDs.
const available=$('available'),incoming=$('incoming')
available.checked=localStorage.boardVisible!=='off'
let dismissed,offer,publishing=false,nickDelay,onlinePending=false
const sentInvites=new Map()
function leaveLobby(){
 incoming.hidden=true
 offer=null
 roomRequest('offline').catch(()=>{})
}
async function publishLobby(){
 if(document.body.inert||g||!available.checked||document.hidden||publishing)return
 publishing=true
 const dismiss=dismissed
 try{
   const {invite}=await roomRequest('presence',null,{name:playerName(),dismiss})
   if(document.body.inert||g||!available.checked){leaveLobby();return}
   if(dismiss===dismissed)dismissed=null
   if(!invite||invite.token===dismissed){
     incoming.hidden=true
     offer=null
     return
   }
   offer=invite
   incoming.hidden=false
   incoming.innerHTML=`<b>${escapeName(invite.host)}</b> mời bạn chơi ${roomTitle(invite)} · ${invite.code}
     <div class="onlineActions"><button class="create" onclick="acceptOffer()">Vào phòng</button><button onclick="declineOffer()">Từ chối</button></div>`
 }catch{
   if(offer&&offer.until<Date.now())incoming.hidden=true
 }finally{publishing=false}
}
function declineOffer(){
 dismissed=offer.token
 incoming.hidden=true
 offer=null
 publishLobby()
}
function acceptOffer(){
 if(!offer||busy)return
 const {code}=offer
 $('room').value=code
 join(code,false)
}
async function quickInvite(button,alias){
 button.disabled=true
 try{
   await roomRequest('invite',g.code,{target:alias})
   sentInvites.set(alias,Date.now()+45000)
   if($('inviteStatus'))$('inviteStatus').textContent='Đã gửi lời mời. Có hiệu lực trong 45 giây.'
   button.textContent='Đã mời'
 }catch(e){
   if($('inviteStatus'))$('inviteStatus').textContent=e.message
   button.disabled=false
 }
}
async function refreshOnline(){
 if(onlinePending||!$('onlinePlayers')||document.hidden)return
 onlinePending=true
 try{
   const {online}=await roomRequest('online',g.code)
   const list=$('onlinePlayers')
   if(!list)return
   list.innerHTML=online.map(({name,alias},i)=>{
     const sent=sentInvites.get(alias)>Date.now()
     return `<div class="lobbyPlayer">${face(i%10)}<b>${escapeName(name)}</b><small>#${alias.slice(-4)}</small>
     <button class="create" ${sent?'disabled':''} onclick="quickInvite(this,'${alias}')">${sent?'Đã mời':'+ Mời'}</button></div>`
   }).join('')||'Chưa có người ở sảnh. Bạn vẫn có thể gửi liên kết mời.'
 }catch(e){
   if($('onlinePlayers'))$('onlinePlayers').textContent=e.message
 }finally{onlinePending=false}
}
available.onchange=()=>{
 localStorage.boardVisible=available.checked?'on':'off'
 if(available.checked)publishLobby()
 else leaveLobby()
}
$('nick').addEventListener('input',()=>{
 clearTimeout(nickDelay)
 nickDelay=setTimeout(publishLobby,650)
})
function updateLobby(){
 if(!g)publishLobby()
 else if(g.turn==null)refreshOnline()
}
document.addEventListener('visibilitychange',updateLobby)
setInterval(updateLobby,8000)
updateLobby()
