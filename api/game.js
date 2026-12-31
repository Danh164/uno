const {randomBytes}=require('node:crypto')
const local=new Map()
const url=process.env.UPSTASH_REDIS_REST_URL||process.env.KV_REST_API_URL
const token=process.env.UPSTASH_REDIS_REST_TOKEN||process.env.KV_REST_API_TOKEN
async function redis(...args){
 const r=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token},body:JSON.stringify(args)})
 const data=await r.json()
 if(!r.ok||data.error)throw Error('Lỗi kết nối Redis')
 return data.result
}
const {check,action}=require('../public/engine')
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 try{
 const b=req.body
 check(req.method==='POST'&&/^[a-f0-9]{32}$/.test(b.id))
 const create=b.action==='join'&&!b.code
 const code=create?randomBytes(3).toString('hex').toUpperCase():b.code
 check(/^[0-9A-F]{6}$/.test(code),'Mã phòng gồm 6 ký tự')
 const key='sac:'+code
 check(url&&token||!process.env.VERCEL,'Cần kết nối Upstash Redis trên Vercel')
 const old=url?await redis('GET',key):local.get(key)
 check(create?!old:old,'Phòng không tồn tại hoặc đã hết hạn')
 let g=old?JSON.parse(old):{players:[],version:0}
 if(action(g,b)){
 g.version++
 const next=JSON.stringify(g)
 const saved=url?await redis('EVAL',"if (redis.call('get',KEYS[1]) or '') == ARGV[1] then return redis.call('set',KEYS[1],ARGV[2],'EX',7200) end",1,key,old||'',next):local.get(key)===old&&local.set(key,next)
 if(!saved&&b.action==='poll'){
   const latest=url?await redis('GET',key):local.get(key)
   check(latest,'Phòng đã hết hạn')
   g=JSON.parse(latest)
 }else check(saved,'Phòng vừa thay đổi, hãy thử lại')
 }
 const me=g.players.findIndex(x=>x.id===b.id)
 res.end(JSON.stringify({...g,serverTime:Date.now(),code,me,hand:g.players[me].cards,players:g.players.map(x=>({name:x.name,count:x.cards.length,wins:x.wins||0}))}))
 }catch(e){res.statusCode=400;res.end(JSON.stringify({error:e.message}))}
}
