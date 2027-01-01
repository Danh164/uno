const {randomBytes}=require('node:crypto')
const {neon}=require('@neondatabase/serverless')
const {check,randomName}=require('./public/engine')

const key=()=>randomBytes(12).toString('hex')
const lifetime=30000
const cooldown=45000
function memory(){
 const users=new Map()
 return async (b,now,name,invite)=>{
   for(const [id,u] of users)if(u.seen<=now-lifetime)users.delete(id)
   const u=users.get(b.id)
   switch(b.action){
     case 'offline':users.delete(b.id);return {}
     case 'presence':{
       const user=u||{alias:key()}
       Object.assign(user,{seen:now,name})
       users.set(b.id,user)
       if(user.invite?.token===b.dismiss)delete user.invite
       return user.invite
     }
     case 'online':
       return [...users].filter(([id])=>!b.exclude.has(id)).slice(0,50).map(([,p])=>({alias:p.alias,name:p.name}))
     case 'invite':{
       const target=[...users.values()].find(p=>p.alias===b.target)
       if(!target||target.sent>now-cooldown)return false
       Object.assign(target,{sent:now,invite})
       return true
     }
   }
 }
}
function database(url){
 const sql=neon(url)
 let ready
 return async (b,now,name,invite)=>{
   ready??=sql`CREATE TABLE IF NOT EXISTS board_lobby (
     player text PRIMARY KEY, alias text UNIQUE NOT NULL, name text NOT NULL,
     seen bigint NOT NULL, sent bigint, invite jsonb
   )`.catch(e=>{ready=null;throw e})
   await ready
   switch(b.action){
     case 'offline':
       await sql`DELETE FROM board_lobby WHERE player=${b.id}`
       return {}
     case 'presence':{
       const [row]=await sql`INSERT INTO board_lobby(player,alias,name,seen)
         VALUES(${b.id},${key()},${name},${now})
         ON CONFLICT(player) DO UPDATE SET name=excluded.name,seen=excluded.seen,
         invite=CASE WHEN board_lobby.invite->>'token'=${b.dismiss||''} OR board_lobby.seen<=${now-lifetime}
         THEN NULL ELSE board_lobby.invite END RETURNING invite`
       return row.invite
     }
     case 'online':{
       const [,rows]=await sql.transaction([
         sql`DELETE FROM board_lobby WHERE seen<=${now-lifetime}`,
         sql`SELECT alias,name FROM board_lobby WHERE seen>${now-lifetime}
           AND player<>ALL(${[...b.exclude]}::text[]) ORDER BY name,alias LIMIT 50`
       ])
       return rows
     }
     case 'invite':{
       const rows=await sql`UPDATE board_lobby SET invite=${JSON.stringify(invite)}::jsonb,sent=${now}
         WHERE alias=${b.target} AND seen>${now-lifetime} AND (sent IS NULL OR sent<=${now-cooldown}) RETURNING alias`
       return rows.length>0
     }
   }
 }
}
module.exports=url=>{
 const run=url?database(url):memory()
 return async (b,rooms)=>{
   const now=Date.now()
   if(b.action==='offline')return run(b,now)
   if(b.action==='presence'){
     const name=String(b.name||'').trim().slice(0,18)||randomName()
     const invite=await run(b,now,name)
     if(!invite||invite.until<=now)return {}
     const room=await rooms.read(invite.code)
     if(!room||room.closed||room.turn!=null||room.players.length>=require('./public/modes').max(room.mode)||room.players.some(p=>p.id===b.id))return {}
     return {invite:{...invite,host:room.players[0].name,mode:room.mode,style:room.citySettings?.style,teams:!!room.teams}}
   }
   check(typeof b.code==='string'&&/^[0-9A-F]{6}$/.test(b.code))
   const room=await rooms.read(b.code)
   check(room&&!room.closed&&room.turn==null&&room.players[0]?.id===b.id,'Chỉ chủ phòng đang chờ mới được mời')
   const exclude=new Set(room.players.map(p=>p.id))
   if(b.action==='online')return {online:await run({...b,exclude},now)}
   check(room.players.length<require('./public/modes').max(room.mode),'Phòng đã đầy')
   check(typeof b.target==='string'&&/^[a-f0-9]{24}$/.test(b.target))
   const online=await run({action:'online',exclude},now)
   check(online.some(p=>p.alias===b.target),'Người chơi đã rời sảnh')
   check(await run(b,now,null,{token:key(),code:b.code,until:now+cooldown}),'Người chơi vừa nhận lời mời hoặc đã rời sảnh')
   return {}
 }
}
