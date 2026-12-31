const {randomBytes}=require('node:crypto')
const store=require('../rooms')
const {check,action}=require('../public/engine')
const url=process.env.DATABASE_URL||process.env.POSTGRES_URL
let rooms
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Type','application/json')
 try{
   const b=req.body
   check(req.method==='POST'&&typeof b?.id==='string'&&/^[a-f0-9]{32}$/.test(b.id))
   const create=b.action==='join'&&!b.code
   const code=create?randomBytes(3).toString('hex').toUpperCase():b.code
   check(typeof code==='string'&&/^[0-9A-F]{6}$/.test(code),'Mã phòng gồm 6 ký tự')
   check(url||!process.env.VERCEL,'Chưa kết nối Neon')
   rooms??=store(url)
   for(let attempt=0;attempt<4;attempt++){
     const g=create?{players:[],version:0}:await rooms.read(code)
     check(g,'Phòng không tồn tại hoặc đã hết hạn')
     if(action(g,b)){
       g.version++
       if(!await rooms.save(code,g)){
         check(!create,'Vui lòng tạo lại phòng')
         continue
       }
     }
     const me=g.players.findIndex(x=>x.id===b.id)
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
