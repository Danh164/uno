const {randomBytes,randomInt}=require('node:crypto')
const local=new Map()
const url=process.env.UPSTASH_REDIS_REST_URL||process.env.KV_REST_API_URL
const token=process.env.UPSTASH_REDIS_REST_TOKEN||process.env.KV_REST_API_TOKEN
async function redis(...args){
 const r=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token},body:JSON.stringify(args)})
 const data=await r.json()
 if(!r.ok||data.error)throw Error('Lỗi kết nối Redis')
 return data.result
}
function check(ok,msg='Thao tác không hợp lệ'){if(!ok)throw Error(msg)}
function draw(p,n=1){
 while(n--)p.cards.push(randomInt(4)*12+randomInt(12))
}
function valid(g,c){return Math.floor(c/12)===Math.floor(g.top/12)||c%12===g.top%12}
function move(g,i){
 const p=g.players[g.turn], n=g.players.length
 let step=1
 if(i===-1){draw(p);g.note=p.name+' rút bài'}
 else{
 const c=p.cards[i]
 check(Number.isInteger(i)&&valid(g,c),'Hãy chọn cùng màu hoặc cùng ký hiệu')
 p.cards.splice(i,1)
 g.top=c
 g.note=p.name+' vừa đánh bài'
 if(!p.cards.length){g.winner=p.name;return}
 if(c%12===10){step=2;g.note=p.name+' bỏ lượt người kế tiếp'}
 if(c%12===11){draw(g.players[(g.turn+1)%n],2);g.note=p.name+' khiến người kế tiếp rút 2 lá'}
 if(c%12===0){step=0;g.note=p.name+' được đánh tiếp'}
 }
 g.turn=(g.turn+step)%n
}
function action(g,b){
 const p=g.players.find(x=>x.id===b.id)
 if(b.action==='join'&&!p){
 check(g.turn===undefined&&g.players.length<6,'Phòng đã chơi hoặc đã đầy')
 const name=String(b.name||'').trim().slice(0,18)||'Khách'
 check(!g.players.some(x=>x.name===name),'Tên đã được dùng')
 g.players.push({name,id:b.id,cards:[]})
 if(b.solo&&g.players.length===1)g.players.push({name:'Mèo Máy',bot:true,cards:[]})
 }else{
 check(p,'Bạn chưa vào phòng')
 if(b.action==='start'){
 check(p===g.players[0]&&g.players.length>=2&&(g.turn===undefined||g.winner))
 g.players.forEach(x=>{x.cards=[];draw(x,6)})
 g.turn=0;g.top=randomInt(48);g.winner=null;g.note='Ván mới'
 }else if(b.action==='play'){
 check(!g.winner&&g.players[g.turn]===p&&b.version===g.version,'Lượt đã thay đổi')
 move(g,b.index)
 while(!g.winner&&g.players[g.turn].bot)move(g,g.players[g.turn].cards.findIndex(c=>valid(g,c)))
 }else check(['join','poll'].includes(b.action))
 }
}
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
 const g=old?JSON.parse(old):{players:[],version:0}
 action(g,b)
 if(b.action!=='poll'){
 g.version++
 const next=JSON.stringify(g)
 const saved=url?await redis('EVAL',"if (redis.call('get',KEYS[1]) or '') == ARGV[1] then return redis.call('set',KEYS[1],ARGV[2],'EX',7200) end",1,key,old||'',next):local.get(key)===old&&local.set(key,next)
 check(saved,'Phòng vừa thay đổi, hãy thử lại')
 }
 const me=g.players.findIndex(x=>x.id===b.id)
 res.end(JSON.stringify({...g,code,me,hand:g.players[me].cards,players:g.players.map(x=>({name:x.name,count:x.cards.length}))}))
 }catch(e){res.statusCode=400;res.end(JSON.stringify({error:e.message}))}
}
