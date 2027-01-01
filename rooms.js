const {neon}=require('@neondatabase/serverless')
function store(url){
 if(!url){
   const rooms=new Map()
   return {
     async list(){
       return [...rooms].filter(([,item])=>{
         const g=item.state
         return g.publicRoom&&g.turn==null&&g.players.length<10&&g.seen>Date.now()-100000
       }).reverse().slice(0,30).map(([code,{state}])=>({code,...(state.teams?{teams:true}:{}),...(state.mode&&state.mode!=='uno'?{mode:state.mode}:{}),
         ...(state.citySettings?{style:state.citySettings.style}:{}),host:state.players[0].name,count:state.players.length}))
     },
     async read(code){
       const item=rooms.get(code)
       if(item?.until>Date.now())return structuredClone(item.state)
     },
     async save(code,g){
       const item=rooms.get(code)
       const version=item?.until>Date.now()?item.state.version:0
       if(version!==g.version-1)return false
       rooms.set(code,{state:structuredClone(g),until:Date.now()+7200000})
       return true
     }
   }
 }
 const sql=neon(url)
 let ready
 async function init(){
   ready??=sql`CREATE TABLE IF NOT EXISTS sac_bai_rooms (
     code text PRIMARY KEY, version bigint NOT NULL, state jsonb NOT NULL,
     expires timestamptz NOT NULL)`.catch(err=>{ready=null;throw err})
   await ready
 }
 return {
   async list(){
     await init()
     return sql`SELECT code,state->>'mode' AS mode,state->'teams' AS teams,state->'citySettings'->>'style' AS style,state->'players'->0->>'name' AS host,
       jsonb_array_length(state->'players') AS count FROM sac_bai_rooms
       WHERE expires>now() AND state->>'publicRoom'='true' AND NOT (state ? 'turn')
       AND (state->>'seen')::bigint > ${Date.now()-100000}
       AND jsonb_array_length(state->'players')<10 ORDER BY expires DESC LIMIT 30`
   },
   async read(code){
     await init()
     const [row]=await sql`SELECT state FROM sac_bai_rooms WHERE code=${code} AND expires>now()`
     return row?.state
   },
   async save(code,g){
     await init()
     const state=JSON.stringify(g)
     if(g.version===1){
       const [,rows]=await sql.transaction([
         sql`DELETE FROM sac_bai_rooms WHERE expires<=now()`,
         sql`INSERT INTO sac_bai_rooms(code,version,state,expires)
             VALUES(${code},1,${state}::jsonb,now()+interval '2 hours')
             ON CONFLICT DO NOTHING RETURNING code`
       ])
       return rows.length===1
     }
     const rows=await sql`UPDATE sac_bai_rooms SET version=${g.version},state=${state}::jsonb,
       expires=now()+interval '2 hours' WHERE code=${code} AND version=${g.version-1}
       AND expires>now() RETURNING code`
     return rows.length===1
   }
 }
}
module.exports=store
