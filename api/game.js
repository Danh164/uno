const modes=require('../public/modes')
const {randomBytes}=require('node:crypto')
const store=require('../rooms')
const {check,action}=require('../public/engine')
const url=process.env.DATABASE_URL||process.env.POSTGRES_URL
const presence=require('../presence')(url)
let rooms
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Type','application/json')
 try{
   const b=req.body
   check(req.method==='POST'&&typeof b?.id==='string'&&/^[a-f0-9]{32}$/.test(b.id))
   check(url||!process.env.VERCEL,'Chưa kết nối Neon')
   rooms??=store(url)
   if(['presence','offline','online','invite'].includes(b.action))return res.end(JSON.stringify(await presence(b,rooms)))
   if(b.action==='list')return res.end(JSON.stringify({rooms:(await rooms.list()).filter(r=>r.count<modes.max(r.mode))}))
   const create=b.action==='join'&&!b.code
   const code=create?randomBytes(3).toString('hex').toUpperCase():b.code
   check(typeof code==='string'&&/^[0-9A-F]{6}$/.test(code),'Mã phòng gồm 6 ký tự')
   for(let attempt=0;attempt<4;attempt++){
     const g=create?{mode:typeof b.mode==='string'&&Object.hasOwn(modes.names,b.mode)?b.mode:'uno',players:[],version:0,publicRoom:b.publicRoom===true,seen:Date.now()}:await rooms.read(code)
     check(g,'Phòng không tồn tại hoặc đã hết hạn')
     const host=g.players[0]?.id===b.id
     const waiting=g.turn==null
     if(b.action==='leave'){
       check(waiting&&g.players.some(p=>p.id===b.id),'Phòng đã bắt đầu')
       g.players=g.players.filter(p=>p.id!==b.id)
       if(!g.players.length){g.closed=true;g.publicRoom=false}
       g.version++
       if(!await rooms.save(code,g))continue
       return res.end('{}')
     }
     check(!g.closed,'Chủ phòng đã đóng phòng')
     const heartbeat=host&&waiting&&g.publicRoom&&Date.now()-g.seen>45000
     const extra=g.mode&&g.mode!=='uno'
     if(create)b.solo=false
     if(b.action==='waitingChat'){
       const author=g.players.find(p=>p.id===b.id)
       check(waiting&&author,'Chỉ thành viên phòng chờ được nhắn tin')
       const text=typeof b.text==='string'?b.text.trim():''
       check(text&&text.length<=200,'Tin nhắn cần từ 1 đến 200 ký tự')
       const message={name:author.name,text,seq:g.version+1}
       g.waitingMessages=[...(g.waitingMessages||[]),message].slice(-40)
     }
     if(b.action==='waitingChat'||(extra?modes.action:action)(g,b)||heartbeat){
       if(g.turn!=null)delete g.waitingMessages
       if(host)g.seen=Date.now()
       g.version++
       if(!await rooms.save(code,g)){
         check(!create,'Vui lòng tạo lại phòng')
         continue
       }
     }
     const me=g.players.findIndex(x=>x.id===b.id)
     if(extra)return res.end(JSON.stringify({...modes.view(g,me),waitingMessages:g.waitingMessages,code,publicRoom:g.publicRoom,serverTime:Date.now()}))
     const {deck,used,...view}=g
     return res.end(JSON.stringify({...view,serverTime:Date.now(),code,me,hand:g.players[me].cards,
       players:g.players.map(x=>({name:x.name,count:x.cards.length,wins:x.wins||0}))}))
   }
   check(false,'Phòng vừa thay đổi, hãy thử lại')
 }catch(e){
   res.statusCode=e.client?400:503
   if(!e.client)console.error('Room storage error',e.name,e.code)
   res.end(JSON.stringify({error:e.client?e.message:'Không thể kết nối phòng. Hãy thử lại.'}))
 }
}
