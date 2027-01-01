const initialRules=$('rules').innerHTML
const games={
 uno:{category:'Thẻ bài',tag:'Ghép màu, nối số và đánh hết bài trước mọi người!',rules:initialRules},
 cats:{category:'Thẻ bài',tag:'Rút bài, né bom, sống sót đến cuối cùng!',rules:`
 <h2>🐱 Mèo Nổ</h2><p>2–10 người · 20 giây mỗi lượt</p>
 <h3>Một chồng bài chung</h3>
 <p>Mỗi người nhận 1 lá Gỡ bom và 7 lá hành động ngẫu nhiên. Số bom bằng số người trừ một. Chơi cá nhân, người sống sót cuối cùng thắng.</p>
 <p>Đồng đội gồm hai đội Xanh và Cam, mỗi đội 2–5 người. Đổi đội trong phòng chờ trước khi bắt đầu. Khi đối phương bị loại hết, mọi thành viên đội thắng đều nhận sao. Bài và kết quả soi vẫn là bí mật riêng.</p>

 <p>Đánh tùy ý rồi rút một lá để hết lượt. Hết giờ sẽ tự rút. Bài rút thường chỉ mình bạn thấy.</p>
 <h3>Đấu trí với đối thủ</h3>
 <p><b>Tấn công</b> kết thúc lượt của bạn và buộc người tiếp theo chơi 2 lượt liên tiếp. Nếu đang bị tấn công, bạn chuyển toàn bộ số lượt còn lại cộng thêm 2 cho người kế tiếp. Hãy để ý cả đồng đội khi chọn thời điểm đánh!</p>
 <p><b>Chôm bài</b> lấy ngẫu nhiên 1 lá từ đối thủ bạn chọn, kể cả Gỡ bom. Chỉ hai người biết lá nào bị lấy. Bạn vẫn tiếp tục lượt.</p>
 <h3>Kiểm soát chồng bài</h3>
 <p><b>Soi bài</b> cho bạn xem tối đa 3 lá đầu theo thứ tự. <b>Xáo bài</b> trộn lại chồng rút và xóa kết quả soi. Tỉ lệ bom trên bàn tính theo toàn bộ chồng rút.</p>
 <p><b>Bỏ lượt</b> kết thúc một lượt mà không rút. <b>Đảo chiều</b> cũng bỏ một lượt và đổi hướng chơi. <b>Rút đáy</b> lấy lá cuối thay cho lá đầu. Nếu còn lượt phải chơi, bạn tiếp tục ngay sau đó.</p>
 <h3>Khi trúng bom</h3>
 <p>Bạn tự dùng 1 lá Gỡ bom nếu có và được 20 giây để bí mật đặt lại bom. Vị trí 1 là lá rút tiếp theo. Hết giờ, máy chọn ngẫu nhiên. Nếu không có Gỡ bom, bạn bị loại cùng quả bom đó.</p>`},
 wolves:{category:'Suy luận',tag:'Tìm ra sói ẩn trong làng trước khi màn đêm buông xuống.',rules:`
 <h2>🌙 Ma Sói</h2><p>5–10 người · Từ 7 người có 2 sói.</p>
 <h3>Ban đêm · 25 giây</h3><p>🐺 Sói chọn nạn nhân. 🔮 Tiên tri soi một người. 🛡️ Bảo vệ cứu một người, không bảo vệ cùng người hai đêm liền. 🌾 Dân làng ngủ. Sói còn sống có kênh chat riêng trong đêm khi chơi online.</p>
 <h3>Ban ngày · 60 giây</h3><p>Thảo luận và bỏ phiếu loại một người. Chọn một ghế, kiểm tra tên rồi xác nhận. Bạn có thể đổi mục tiêu trước khi chốt phiếu một lần. Hòa phiếu thì không ai bị loại. Hết giờ người chưa chọn sẽ bỏ phiếu trắng. Khi tất cả đã chọn, trò chơi chuyển giai đoạn.</p>
 <p>Phe dân thắng khi hết sói. Phe sói thắng khi số sói bằng hoặc nhiều hơn số người còn lại. Số ván thắng được cộng dồn khi chơi lại trong cùng phòng. Số vai đã chia tính cả người bị loại.</p>`},
 spy:{category:'Suy luận',alias:'Ai là gián điệp',tag:'Đưa gợi ý thật khéo và tìm ra người có từ khóa khác.',rules:`
 <h2>Ai là nội gián</h2><p>3–10 người · Chỉ nội gián có từ khác. Bấm <b>Xem từ</b> để đọc từ của mình. Bạn phải tự suy luận xem mình thuộc phe nào.</p>
 <h3>Gợi ý · 30 giây mỗi người</h3><p>Bạn có thể soạn trước khi tới lượt. Sau mỗi lần loại, người kế tiếp còn chơi sẽ mở vòng thay người mở vòng trước. Khi đấu máy, bấm <b>Máy ×3</b> để máy mô tả nhanh hơn. Tránh nói thẳng từ của mình hoặc lặp lại gợi ý đã có trong vòng. Hết giờ sẽ bỏ qua. Bấm lá cờ để đánh dấu người đáng nghi, chỉ bạn thấy các dấu này.</p>
 <h3>Thảo luận và bỏ phiếu kín · 45 giây</h3><p>Chọn một người rồi bấm <b>Hỏi thêm</b> để xin thêm manh mối công khai. Máy trả lời ngay, người chơi trả lời trong khung thảo luận. Mỗi vòng chỉ hỏi một lần, kể cả khi bỏ phiếu lại.</p>
 <p>Bạn có thể đổi lựa chọn trước khi <b>Chốt phiếu</b>. Khi hết giờ hoặc mọi người đã chốt, người nhiều phiếu nhất bị loại. Nếu hòa, bỏ phiếu lại trong 20 giây giữa những người bằng phiếu. Vẫn hòa thì bốc thăm. Nếu không ai bỏ phiếu, mọi ứng viên đều nhận 0 phiếu.</p>
 <p>Dân thường thắng khi loại được nội gián. Nội gián thắng khi chỉ còn hai người. Người bị loại vẫn có thể theo dõi.</p>`},
 paint:{category:'Sáng tạo',alias:'Vẽ hình đoán từ',tag:'Vẽ thật nhanh, đoán thật chuẩn để giành ngôi đầu!',rules:`<h2>Vẽ hình đoán chữ</h2><p>Chủ phòng chọn 1–10 vòng, 30–120 giây mỗi tranh, chủ đề, độ khó và số máy. Mỗi người vẽ một lần mỗi vòng. Họa sĩ có 12 giây để chọn một trong ba từ. Có 500 từ online và 200 tranh mẫu chơi với máy, chia theo 10 chủ đề. Mọi độ khó đều tính điểm như nhau. Hết giờ tự chọn từ đầu tiên.</p><h3>Lượt vẽ</h3><p>Vẽ hình để bạn bè đoán, tránh viết đáp án. Kéo bút hoặc chọn đường thẳng, hình chữ nhật, elip. Giữ Shift để căn đường thẳng, vẽ hình vuông hoặc hình tròn. Dùng Ctrl hoặc Cmd + Z để hoàn tác, kể cả sau khi xóa bảng. Thêm Shift để làm lại.</p><h3>Lượt đoán</h3><p>Bạn có thể nhập không dấu. Nếu gần đúng, chỉ bạn thấy lời nhắc. Sau ⅓ và ⅔ thời gian, cả phòng được mở thêm một chữ nếu còn ít nhất hai chữ ẩn.</p><p>Với từ có ít nhất 4 chữ cái, bạn có thể bấm Gợi ý một lần mỗi tranh để mở riêng một chữ. Nếu đoán đúng, phần thưởng của tranh đó giảm 10 điểm.</p><h3>Cách tính điểm</h3><p>Mỗi người đoán đúng được 40 điểm cộng số giây còn lại làm tròn lên. Người đầu tiên được thêm 15 điểm. Mỗi lượt đoán đúng liên tiếp sau lần đầu cộng thêm 10 điểm vào tiền thưởng, tối đa 40 điểm. Lượt vẽ giữ nguyên chuỗi. Họa sĩ nhận 25 điểm mỗi người đoán đúng. Tranh kết thúc khi tất cả đoán đúng hoặc hết giờ. Tổng điểm cao nhất thắng.</p><p>Chơi với 1–9 máy trong 2 vòng. Mỗi người vẽ một lần mỗi vòng. Máy dựa vào nét vẽ và chữ gợi ý để đoán. Khi đấu máy, đoán đúng rồi bạn có thể bấm Tranh tiếp để tua qua thời gian chờ. Kho từ nhỏ có thể lặp khi hết từ.</p><p>Cuối ván, vào Thư viện tranh để xem lại từng nét hoặc tải tranh về máy.</p>`},
 horse:{category:'Cờ bàn',tag:'Tung xúc xắc và đưa cả bốn chú ngựa về đích.',rules:`<h2>Cờ cá ngựa</h2><p>2–4 người. Tung 1 hoặc 6 để ra sân. Đi ngược chiều kim đồng hồ, không được vượt qua bất kỳ ngựa nào, kể cả ngựa của mình. Ngựa cùng màu chặn cả đường về chuồng và không thể đứng chung ô. Ngựa đã về đích không chặn đường. Đáp xuống quân đối thủ sẽ đưa quân đó về chuồng.</p><p>Tung 6 được thêm lượt. Sau 56 ô chung, ngựa vào 6 ô chuồng cùng màu, đánh số từ 1 đến 6. Phải đến đúng ô 6 để về đích. Không thể đá ngựa trong đường riêng. Bấm vào ngựa sáng, ô đích hoặc nút tương ứng để đi. Bấm cửa xuất phát sẽ đưa ngựa đầu tiên còn trong chuồng ra sân. Ai đưa đủ 4 ngựa về trước sẽ thắng. Sau 20 giây máy tự tung hoặc chọn quân.</p>`},
 city:{category:'Cờ bàn',alias:'Cờ tỷ phú',tag:'Đầu tư nhà đất và xây dựng thành phố của riêng bạn.',rules:`<h2>Cờ tỉ phú · 2–8 người</h2>
 <p>Khởi đầu với 1.000 tiền. Bạn có 30 giây để tung xúc xắc. Khi tới nơi, xem thông tin giữa màn hình rồi chọn hành động. Có thể đóng bảng để xem bàn cờ và bấm vào thẻ giữa bàn để mở lại. Đi qua hoặc dừng ở Bến nhận 350. Bấm vào ô để xem giá, tiền thuê và tác dụng.</p>
 <h3>Chọn cách chơi</h3>
 <p>Tiêu chuẩn kéo dài 20 vòng. Đấu nhanh có 10 vòng. Đại gia cấp 3.000 vốn. Đấu đội chia 4, 6 hoặc 8 người vào hai đội xen kẽ, miễn tiền thuê giữa đồng đội và tính tổng tài sản mỗi đội.</p>
 <p>Sinh tồn kéo dài đến khi còn một người. Từ vòng 11, mỗi lượt phải trả 60 phí sinh tồn. Mỗi vòng sau tăng thêm 60.</p>
 <h3>Trước khi tung</h3>
 <p><b>Thẻ kỹ năng.</b> Bắt đầu với Xúc xắc vàng và một thẻ ngẫu nhiên. Cứ ba vòng nhận thêm một thẻ, giữ tối đa bốn thẻ. Mỗi lượt dùng tối đa một thẻ. Xúc xắc vàng và Vé máy bay thay lượt tung. Bấm từng thẻ để xem tác dụng và chọn mục tiêu.</p>
 <p><b>Giao dịch.</b> Mỗi lượt được bán, thế chấp, chuộc hoặc đề nghị mua hay đổi đất một lần. Chủ đất có 15 giây trả lời, đồng hồ của bạn tạm dừng. Đất thế chấp không thu tiền thuê. Chuộc đất tốn số tiền đã vay cộng 10%.</p>
 <h3>Mua, xây và đấu giá</h3>
 <p>Đến đất trống để mua Nhà phố. Ghé lại để nâng từng cấp lên Biệt thự, Cao ốc, Khách sạn và Kỳ quan. Mỗi lần nâng thường tốn nửa giá gốc. Tiền thuê lần lượt bằng 35%, 70%, 120%, 175% và 280% giá gốc. Sở hữu đủ ba ô cùng màu và không thế chấp giúp tăng 50% tiền thuê cả nhóm.</p>
 <p>Từ chối mua đất trống sẽ mở đấu giá từ 50% giá gốc. Mỗi lượt có 12 giây để trả giá hoặc rút lui. Mỗi lần tăng 10% giá gốc. Hết giờ tự rút lui. Chỉ người thắng phải trả tiền.</p>
 <h3>Điểm dừng và thị trường</h3>
 <p>Tàu đưa bạn sang ga kia. Khi ở sân bay hoặc dùng Vé máy bay, rê chuột hoặc chạm vào tên điểm đến để xem vị trí trên bàn cờ rồi xác nhận chuyến bay. Cả hai không thưởng tiền qua Bến. Vào tù thì lượt sau nghỉ, dùng Chìa khóa hoặc trả 100 để tung ngay.</p>
 <p>Ở ô Cơ hội hoặc Khí vận, bấm Rút thẻ rồi đọc nội dung. Bấm OK để nhận thưởng hoặc trả phạt. Bạn có 25 giây cho từng bước. Hết giờ, trò chơi tự thực hiện bước đang chờ.</p>
 <p>Casino có thể thưởng hoặc phạt 150. Ngân hàng trả lãi. Lễ hội nhân đôi lần thu tiền thuê kế tiếp. Xây dựng nâng miễn phí một cấp nhà nếu có thể. Cứ bốn vòng sẽ có một sự kiện thị trường trong vòng đó.</p>
 <h3>Phân thắng bại</h3>
 <p>Bạn có 35 giây để chọn nhà bán khi thiếu tiền. Mỗi lần bán sẽ hạ một cấp hoặc bán đất nếu là Nhà phố. Giá bán bằng nửa giá cơ bản của cấp đó. Không bán được nhà đang thế chấp. Hết giờ, máy tự bán phần còn thiếu. Nếu vẫn không đủ, bạn phá sản và có thể xem tiếp ván.</p>
 <p> Người hoặc đội trụ lại cuối cùng hoặc có tổng tài sản cao nhất khi hết vòng sẽ thắng. Tổng tài sản gồm tiền mặt và giá trị nhà đất sau khi trừ tiền chuộc.</p>`}
}
// Match unaccented Vietnamese input and enforce the same limits as the room server.
function findGames(query,players,category,favorites){
 const normalize=value=>value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').replace(/[^a-z0-9]/g,'')
 const term=normalize(query)
 return Object.keys(games).filter(key=>{
   const game=games[key]
   return (!favorites||favorites.has(key))
     && (!players||players>=modes.min(key)&&players<=modes.max(key))
     && (!category||category===game.category)
     && (normalize(modes.names[key]).includes(term)||game.alias&&normalize(game.alias).includes(term))
 })
}
function selectMode(key){
 if(!Object.hasOwn(games,key))key='uno'
 mode=key
 const data=games[key]
 document.body.dataset.game=key
 globalThis.selectGameMusic?.(key)
 document.title=modes.names[key]+' · Board Game'
 document.querySelector('.choice h2').textContent=modes.names[key]
 document.querySelector('.choice p').textContent=data.tag
 $('rules').innerHTML=data.rules
 document.querySelectorAll('#gameGrid [data-game-key]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.gameKey===key))
 selectBots(Number($('bots').value))
}
const requestedGame=new URLSearchParams(location.search).get('game')
selectMode(requestedGame||'uno')
if(!requestedGame||!Object.hasOwn(games,requestedGame))document.title='Board Game'

function wolfAction(action,data){
 return send(action,{day:g.day,phase:g.phase,round:g.round,...data})
}
function chat(event){
 event.preventDefault()
 const text=$('chatText').value.trim()
 if(text){
   $('chatText').value=''
   wolfAction('chat',{text})
 }
}
function villageChat(night,me){
 return `<section id="wolfChat" aria-labelledby="chatHeading">
   <div class="talkHead"><b id="chatHeading">${night?'Bầy sói · Kênh riêng':'Thảo luận làng'}</b><strong id="talkTime"></strong></div>
   <p>${night?'Chỉ sói còn sống đọc được tin trong đêm này.':'Tin nhắn công khai cho cả làng.'}${soloGame?' Máy trả lời theo mẫu.':''}</p>
   <div id="chatLog" role="log"></div>
   ${me.out?'<p>Bạn đang theo dõi, chỉ có thể đọc tin.</p>':`<form onsubmit="chat(event)"><input id="chatText" aria-label="Tin nhắn" placeholder="${night?'Nhắn cho bầy sói…':'Nhắn cho cả làng…'}" maxlength="160" autocomplete="off"><button>Gửi</button></form>`}
 </section>`
}
function syncWolfChat(){
 const log=$('chatLog')
 if(!log)return
 const messages=g.messages||[]
 const last=messages.at(-1)
 if(log.lastMessage===last?.seq&&log.childElementCount)return
 const nearEnd=log.scrollHeight-log.scrollTop-log.clientHeight<25
 log.innerHTML=messages.map(m=>`<div class="${m.i===g.me?'myMsg':''}"><b>#${m.i+1} ${escapeName(g.players[m.i].name)}</b><span>${escapeName(m.text)}</span></div>`).join('')||'<p>Chưa có tin nhắn. Hãy mở lời trước!</p>'
 log.lastMessage=last?.seq
 if(nearEnd||last?.i===g.me)log.scrollTop=log.scrollHeight
}
function updateWolfTask(){
 const chosen=wolfTarget!=null
 $('taskStep').textContent=chosen?'2/2 · Xác nhận lựa chọn':'1/2 · '+wolfVerb()
 $('taskHint').textContent=chosen?'Đã chọn ghế '+(wolfTarget+1)+' · '+g.players[wolfTarget].name+'. Chạm ghế khác để đổi.':$('taskHint').dataset.prompt
 $('lockVote').disabled=!chosen
 $('lockVote').textContent=chosen?'Xác nhận · '+wolfVerb()+' '+g.players[wolfTarget].name:'Chọn một ghế sáng bên dưới'
}
let wolfTarget, wolfScene
function wolfLandscape(){
 const houses=Array.from({length:13},(_,i)=>{
   const x=i*79-14,y=127-(i*29%35)
   return `<g transform="translate(${x} ${y})"><path fill="#242039" d="M0 70V0L31-31 62 0V70Z"/>
   <path fill="#14172e" d="M-9 4L31-37 72 4H63L31-24 0 4ZM45-17V-34H53V-9Z"/>
   <path fill="var(--windows)" d="M23 6h6v9h-6zm9 0h6v9h-6zM8 25h9v12H8zm36 0h9v12h-9z"/></g>`
 }).join('')
 const trees=Array.from({length:42},(_,i)=>`<path transform="translate(${i*24} 177) scale(${.38+i*31%60/100})" d="M0-110L-20-60H-12L-29-27H-18L-36 0H36L18-27H29L12-60H20Z"/>`).join('')
 return `<svg class="vale" viewBox="0 0 960 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <circle cx="696" cy="62" r="59" fill="#fff6b521"/><circle cx="696" cy="62" r="39" fill="var(--moon)"/>
 <path fill="#443867" opacity=".7" d="M0 76L88 23 196 93 255 49 362 116 523 47 606 102 747 62 796 86 891 24 960 76V180H0Z"/>
 <g fill="#202043">${trees}</g>${houses}
 <g fill="#10152b" transform="translate(-25 48)">${trees}</g></svg>`
}
function wolfPortrait(i){
 const color=['#f58670','#69cfbb','#b191f4','#ffbf64','#81bcff','#ff89ba','#86d584','#dc9269','#b9a7ff','#eddd91'][i]
 return `<svg class="hood" viewBox="0 0 80 80" aria-hidden="true">
 <path fill="${color}" stroke="#110e23" stroke-width="3" d="M4 79Q6 65 19 60Q3 48 19 22L40 3 61 22Q77 48 61 60Q74 65 76 79Z"/>
 <path fill="#100f25" d="M40 19Q-1 55 40 62Q81 55 40 19"/>
 <path fill="#fff4bc" d="M25 39Q29 38 35 44Q28 52 25 39M55 39Q51 38 45 44Q52 52 55 39"/>
 <path fill="#231535" opacity=".45" d="M40 4L61 22Q77 48 61 60L40 68Z"/>
 <path fill="#ffe497" d="M40 60L45 67 40 74 35 67Z"/></svg>`
}
function markWolf(i){
 wolfTarget=i===wolfTarget?null:i
 document.querySelectorAll('.village .villager').forEach((el,j)=>el.setAttribute('aria-pressed',String(j===wolfTarget)))
 updateWolfTask()
}
function wolfVerb(){
 return g.phase==='day'?'Bỏ phiếu loại':({wolf:'Tấn công',seer:'Soi',guard:'Bảo vệ'})[g.players[g.me].role]
}
function wolfStats(){
 const {wolf,village}=g.sideWins
 const counts=Object.entries(g.roleCounts).map(([role,n])=>
   `<span>${modes.roles[role]} <b>×${n}</b></span>`).join('')
 return `<section class="wolfStats" aria-label="Thống kê trong phòng">
   <div class="sideScore"><span>🐺 Phe sói <b>${wolf}</b></span>
   <div>Ván ${g.round}<small>Số ván thắng</small></div>
   <span><b>${village}</b> Phe dân 🏡</span></div>
   <div class="roleCounts"><strong>Vai đã chia</strong>${counts}</div>
 </section>`
}
function wolfFinale(restart,won){
 const mask=$('wolfMask').innerHTML
 const pack=g.players.map((p,i)=>p.role==='wolf'?`
   <div class="wolfIdentity">
     <div class="maskFlip">${wolfPortrait(i)}${mask}</div>
     <b>#${i+1} · ${escapeName(p.name)}${g.me===i?' (bạn)':''}</b>
   </div>`:'').join('')
 const particles=Array.from({length:30},(_,i)=>`<i style="left:${i*37%100}%;--delay:${(i%11)*.13}s"></i>`).join('')
 return `<section class="wolfFinale" role="status">
   <div class="wolfDust" aria-hidden="true">${particles}</div>
   <div class="verdict"><strong>${won?'Chiến thắng!':'Thất bại'}</strong>
   <p>${escapeName(g.winner)} thắng · Bạn là ${modes.roles[g.players[g.me].role]}</p>
   <div class="wolfReplay">${restart}</div></div>
   <div class="wolfUnmask"><h3>Sói lộ diện</h3><div>${pack}</div></div>
 </section>`
}
let shownRoleRound
function showWolfRole(auto=false){
 const role=g.players[g.me].role
 const task={
   wolf:'Ban đêm, chọn một người để tấn công. Ban ngày, giấu thân phận và đánh lạc hướng dân làng.',
   guard:'Mỗi đêm, chọn một người để bảo vệ. Bạn có thể tự bảo vệ nhưng không được chọn cùng người hai đêm liền.',
   seer:'Mỗi đêm, soi một người để biết họ có phải sói. Dùng kết quả để giúp làng bỏ phiếu.',
   villager:'Ban đêm bạn ngủ. Ban ngày, thảo luận và bỏ phiếu loại người bạn nghi là sói.'
 }[role]
 const box=$('roleReveal')
 const [icon,...name]=modes.roles[role].split(' ')
 box.dataset.role=role
 box.innerHTML=`<div>Ván ${g.round} · Vai bí mật của bạn</div>
   <div class="roleSeal" aria-hidden="true">${role==='wolf'?$('wolfMask').innerHTML:icon}</div>
   <h2 id="roleName">${name.join(' ')}</h2>
   <strong>${role==='wolf'?'Phe sói':'Phe dân'}</strong>
   <p>${task}</p>
   <button class="gold" onclick="$('roleReveal').close()">Đã hiểu</button>`
 box.showModal()
 if(auto){
   const timeout=setTimeout(()=>box.close(),5000)
   box.addEventListener('close',()=>clearTimeout(timeout),{once:true})
 }
}
function renderExtra(restart){
 if(g.mode==='cats')return renderCats(restart)
 const night=g.phase==='night',me=g.players[g.me],alive=g.players.filter(p=>!p.out).length
 const won=g.winner&&modes.wolfVictory(g,me)
 if(g.winner||shownRoleRound!==g.round)$('roleReveal')?.close()
 const scene=[g.round,g.day,g.phase,g.winner].join('/')
 const changed=scene!==wolfScene
 // Keep the chat input mounted while messages and other players' votes arrive.
 if(!changed&&$('wolfChat')&&Boolean($('lockVote'))===(g.choices.length>0&&g.voted==null)){
   if(!night)$('voteStatus').textContent=g.voteCount+' phiếu đã chốt'
   syncWolfChat()
   updateClock()
   return
 }
 const draft=!changed&&$('chatText')?.value
 if(changed||g.voted!=null)wolfTarget=null
 wolfScene=scene
 const historyOpen=changed?undefined:$('table').querySelector('details')?.open
 const canAct=!g.winner&&g.choices.length>0&&g.voted==null
 const prompts={wolf:'Cùng bầy chọn một nạn nhân.',seer:'Soi một người để biết họ thuộc phe nào.',guard:'Bảo vệ một người. Không chọn cùng người hai đêm liên tiếp.',villager:'Bạn đang ngủ. Hãy chờ bình minh.'}
 const hint=me.out?'Bạn đã bị loại · Đang theo dõi':g.voted!=null?'Đã chốt · '+escapeName(g.players[g.voted].name):night?prompts[me.role]:'Chọn người bạn nghi là sói rồi xác nhận.'
 const people=g.players.map((p,i)=>{
   const intel=g.memo.find(m=>m.seat===i)
   const label=modes.roles[p.role]||(intel?(intel.wolf?'Phe sói':'Phe dân'):'Chưa rõ vai')
   return `<button style="--seat:${i}" class="villager ${g.winner&&p.role==='wolf'?'revealedWolf':''} ${p.out?'out':''}" aria-pressed="${(wolfTarget??g.voted)===i}"
   ${canAct&&g.choices.includes(i)?`onclick="markWolf(${i})"`:'disabled'}>
   <em>${i+1}</em>${wolfPortrait(i)}<div><b>${escapeName(p.name)}${i===g.me?' (bạn)':''}</b>
   <small>${p.out?'Đã loại · ':''}${label}${g.winner?' · ★ '+p.wins:''}</small></div></button>`
 }).join('')
 const room=!g.winner&&(!night||me.role==='wolf'&&!me.out&&g.players.some((p,i)=>i!==g.me&&!p.out&&p.role==='wolf'))
 const state=me.out?'Đang theo dõi':g.voted!=null?'✓ Đã xác nhận':'Chờ trời sáng'
 $('table').innerHTML=`<article class="extra village ${g.phase} ${g.winner?(won?'wolfWon':'wolfLost'):''} ${changed?'dawn':''}">
 <div class="valeHeader">${wolfLandscape()}
 <div class="row"><button onclick="returnToLobby()">‹ Về sảnh</button><b>${night?'Đêm':'Ngày'} ${g.day}</b>
 ${g.winner?(won?'🏆':'🌑'):'<strong id="timer"></strong>'}</div>
 <div class="valeNews" role="status">${escapeName(g.note)}</div></div>
 ${g.winner?wolfFinale(restart,won):`
 <div class="wolfMission ${canAct?'mustAct':''}"><button class="myRole" aria-haspopup="dialog" onclick="showWolfRole()">${modes.roles[me.role]} ⓘ</button>
 <div role="status"><strong id="taskStep">${state}</strong><div id="taskHint">${hint}</div></div>
 </div>`}
 ${wolfStats()}
 <div class="villageBody">
 ${room?villageChat(night,me):''}
 <section class="voteArea">
 <div class="census"><b>Dân số · ${alive}/${g.players.length}</b><span id="voteStatus">${g.winner?'Lộ diện':night?'Hành động bí mật':g.voteCount+' phiếu đã chốt'}</span></div>
 ${canAct?`<button id="lockVote" class="gold" disabled onclick="wolfAction('vote',{target:wolfTarget})"></button>`:''}
 <div class="people">${people}</div>
 </section><aside>
 <details ${(historyOpen??!room)?'open':''}><summary>Nhật ký ván chơi</summary>${g.events.map(e=>'<p>'+escapeName(e)+'</p>').join('')}</details>
 </aside></div></article>`
 if(canAct){
   $('taskHint').dataset.prompt=$('taskHint').textContent
   updateWolfTask()
 }
 if(draft&&$('chatText'))$('chatText').value=draft
 syncWolfChat()
 if(!g.winner&&shownRoleRound!==g.round){
   shownRoleRound=g.round
   showWolfRole(true)
 }
 globalThis.gameSound?.extra(g)
 updateClock()
}
