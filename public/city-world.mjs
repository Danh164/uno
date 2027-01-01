import * as T from './three/three.module.min.js'
import {cityModels} from './city-models.mjs'

const pi=Math.PI, tau=2*pi
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>x*x*(3-2*x)
const points=Array.from({length:32},(_,j)=>new T.Vector3(
 (j<8?j:j<16?8:j<24?24-j:0)-4,0,(j<8?0:j<16?j-8:j<24?8:32-j)-4
))
const civic=new Set([0,3,5,8,10,13,16,18,20,23,24,26,28,30])
const gold=0xffbf39, white=0xfff9df, blue=0x1b498c

// Keep one GPU context and one set of reusable assets across turn updates.
export function createWorld(){
 const canvas=document.createElement('canvas')
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:false})
 if(!gl)throw new Error('WebGL 2 unavailable')
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 canvas.setAttribute('aria-hidden','true')
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,4,-4,.1,65)
 const models=cityModels(T)
 const materials=new Map()
 const mat=color=>{
   if(!materials.has(color))materials.set(color,new T.MeshPhongMaterial({color,shininess:22,specular:0x20242d}))
   return materials.get(color)
 }
 function place(parent,obj,x,y,z){
   obj.position.set(x,y,z)
   parent.add(obj)
   return obj
 }
 const group=(parent,x=0,y=0,z=0)=>place(parent,new T.Group(),x,y,z)
 const cube=new T.BoxGeometry(), sphere=new T.SphereGeometry(1,12,9)
 function mesh(parent,geometry,color,x,y,z,w=1,h=1,d=1){
   const m=new T.Mesh(geometry,color.isMaterial?color:mat(color))
   m.scale.set(w,h,d)
   return place(parent,m,x,y,z)
 }
 const box=(p,...a)=>mesh(p,cube,...a)
 const ball=(p,...a)=>mesh(p,sphere,...a)
 const tubes=new Map()
 function tube(p,c,x,y,z,r,h,top=1,n=24){
   const key=n+'/'+top
   if(!tubes.has(key))tubes.set(key,new T.CylinderGeometry(top,1,1,n))
   return mesh(p,tubes.get(key),c,x,y,z,r,h,r)
 }
 function ring(p,c,x,y,z,r,t){
   const m=mesh(p,new T.TorusGeometry(r,t,6,60),c,x,y,z)
   m.rotation.x=pi/2
   return m
 }
 // Combine repeated architecture into instanced batches, retaining shared materials.
 function batch(parent){
   parent.updateWorldMatrix(true,true)
   const local=parent.matrixWorld.clone().invert(),sets=new Map()
   parent.traverse(m=>{
     if(!m.isMesh)return
     const key=m.geometry.id
     if(!sets.has(key))sets.set(key,[])
     sets.get(key).push(m)
   })
   parent.clear()
   const material=new T.MeshPhongMaterial({shininess:30,specular:0x27232d})
   for(const list of sets.values()){
     const inst=new T.InstancedMesh(list[0].geometry,material,list.length)
     list.forEach((m,i)=>{
       inst.setMatrixAt(i,new T.Matrix4().multiplyMatrices(local,m.matrixWorld))
       inst.setColorAt(i,m.material.color)
     })
     inst.castShadow=inst.receiveShadow=true
     parent.add(inst)
   }
 }
 scene.background=new T.Color(0x156293)
 const sky=new T.HemisphereLight(0xfff9ed,0x9bcbff,1.85)
 scene.add(sky)
 const sun=place(scene,new T.DirectionalLight(0xffefd3,2.14),-4,10,5)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-6.7,right:6.7,top:6.7,bottom:-6.7,near:1,far:24})
 sun.shadow.mapSize.set(1024,1024)
 sun.shadow.normalBias=.012
 sun.shadow.bias=-.0003
 const rim=place(scene,new T.DirectionalLight(0x9acfff,1.14),2,3,-6)
 const water=new T.ShaderMaterial({
   uniforms:{time:{value:0},night:{value:0},storm:{value:0}},
   vertexShader:`varying vec2 p;
   void main(){p=(modelMatrix*vec4(position,1.)).xz*.665;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 p; uniform float time,night,storm;
   void main(){
     float t=time*(.58+storm*.82);
     float coast=max(abs(p.x),abs(p.y));
     float d=length(p);
     float f=sin(p.x*21.+t*2.+sin(p.y*11.))+sin(p.y*27.-t+sin(p.x*13.))+sin((p.y+p.x)*36.+t);
     float lagoon=1.-smoothstep(1.6,2.6,coast);
     float edge=1.-smoothstep(2.8,5.8,coast+.16*sin(p.x*3.)+.06*f);
     vec3 c=mix(vec3(.026,.10,.245),vec3(.04,.47,.69),edge);
     c=mix(c,vec3(.035,.77,.82),lagoon);
     c+=vec3(.03,.12,.13)*sin(d*12.-t+.13*f)*exp(-abs(d-1.26)*3.);
     c+=.016*f+smoothstep(2.46,2.98,f)*vec3(.34,.5,.5);
     c+=vec3(.05,.09,.07)*smoothstep(.90,1.,sin((coast-.12)*12.-t+.35*f))*edge;
     c=mix(c,c*vec3(.62,.36,.69)+vec3(.03,.0,.10)+vec3(.04,.16,.22)*smoothstep(2.48,2.99,f),night);
     gl_FragColor=vec4(mix(c,c.bgr*vec3(.12,.67,.38)+vec3(.04,.10,.30),.63*storm),1.);
   }`
 })
 mesh(scene,new T.PlaneGeometry(60,60),water,0,-.29,0).rotation.x=-pi/2
 const island=group(scene)
 island.scale.set(1.48,1.26,1.48)
 const city=group(island)
 // A seaside district with glass spires, a lighthouse, palms and a working observation wheel.
 function tower(x,z,w,h,c){
   const t=group(city,x,.01,z)
   box(t,c,0,h/2,0,w,h,w*.82)
   const stories=Math.ceil(h/.093)
   for(let i=1;i<=stories;i++){
     box(t,i%4===0?white:0xb5ecff,0,i*h/stories,0,w*1.04,.015,w*.86)
   }
   for(const a of [-1,1])for(const b of [-1,1])box(t,white,a*w*.48,h/2,b*w*.4,.021,h,.021)
   box(t,white,0,h+.02,0,w*1.1,.04,w*.93)
   box(t,blue,0,h+.055,0,w*.7,.04,w*.6)
 }
 tube(city,0x936945,0,-.18,0,1.19,.19,1,48)
 tube(city,0xffd679,0,-.105,0,1.24,.14,.93,48)
 tube(city,0x49c677,0,-.037,0,1.11,.09,.94,48)
 ring(city,white,0,-.22,0,1.27,.019)
 ring(city,0xf7d884,0,.004,0,.86,.032)
 tower(-.42,-.27,.39,.74,0x448df5)
 tower(-.13,-.13,.34,1.19,0x198cc1)
 tower(.14,-.38,.32,.91,0x3f64c3)
 tower(.16,.1,.31,.57,0x24c0c5)
 tower(-.65,.11,.22,.38,0x397beb)
 tube(city,white,-.13,1.36,-.13,.031,.24,.2)
 ball(city,0xff5540,-.13,1.5,-.13,.035,.035,.035)
 for(let i=0;i<4;i++){
   const cottage=group(city,-.25+.17*i,.06,.47+.04*Math.sin(i*2))
   box(cottage,white,0,0,0,.14,.14,.18)
   tube(cottage,i%2?0xec5050:0xff9731,0,.115,0,.148,.11,.08,4).rotation.y=pi/4
   box(cottage,blue,0,0,.093,.054,.09,.01)
 }
 const light=group(city,.75,0,.13)
 tube(light,white,0,.21,0,.12,.46,.62)
 for(const h of [.12,.31,.45])tube(light,0xff4438,0,h,0,.13-h*.08,.08)
 tube(light,blue,0,.49,0,.13,.035)
 tube(light,0xffdd5d,0,.56,0,.083,.12)
 tube(light,0xe53937,0,.67,0,.13,.116,0)
 const wheelAnchor=group(island,-.64,.35,.51)
 wheelAnchor.rotation.y=pi/4
 const wheel=group(wheelAnchor)
 const hoop=ring(wheel,0xff5038,0,0,0,.316,.023)
 hoop.rotation.x=0
 for(const a of [-1,1])box(city,white,-.64+a*.075,.18,.51-a*.075,.04,.42,.04).rotation.set(0,pi/4,a*.55)
 for(let i=0;i<12;i++){
   const spoke=group(wheel)
   spoke.rotation.z=i*tau/12
   box(spoke,white,0,.15,0,.012,.3,.01)
   ball(spoke,[0xf9375c,gold,0x399eff][i%3],0,.318,.02,.044,.045,.054)
 }
 ball(wheel,gold,0,0,.025,.073,.073,.05)
 for(let j=0;j<24;j++){
   const a=tau*j/24,x=Math.cos(a),z=Math.sin(a)
   if(z>.8||x<-.54&&z>.25)continue
   const k=.085+.027*Math.sin(j*7)
   tube(city,0x94513c,x*.93,.105,z*.93,.024,.19)
   ball(city,j%2?0x18a664:0x83db44,x*.93,.21,z*.93,k,k*1.36,k)
 }
 for(let i=0;i<8;i++)box(city,0xbe7142,.44,-.046,.74+i*.073,.28,.048,.066)
 for(const z of [.87,1.21])for(const x of [.31,.57])tube(city,white,x,-.05,z,.025,.4)
 batch(city)
 batch(wheel)
 const lanterns=group(island)
 const lit=new T.MeshBasicMaterial({color:0xffdd80})

 for(let j=0;j<72;j++){
   const a=j*tau/72
   ball(lanterns,lit,1.15*Math.cos(a),-.018,1.15*Math.sin(a),.019,.019,.019)
 }
 for(const [x,z,h] of [[-.42,-.27,.74],[-.13,-.13,1.19],[.14,-.38,.91],[.16,.1,.57]]){
   for(let j=1;j<9;j++)box(lanterns,lit,x,(j*.6%1)*h+.1,z+.145,.21,.018,.024)
 }
 batch(lanterns)
 lanterns.traverse(o=>{if(o.isMesh){o.material=lit;o.castShadow=o.receiveShadow=false}})
 // The road around the island is supported by pilings. Vehicles share one baked body per color.
 const roadRadius=2.18
 function band(inner,outer,y,color){
   const geo=new T.RingGeometry(inner,outer,100).rotateX(-pi/2)
   const surface=mesh(scene,geo,color,0,y,0)
   surface.receiveShadow=true
 }
 band(1.97,2.39,-.064,0x1e385a)
 band(1.99,2.008,-.058,white)
 band(2.352,2.37,-.058,white)
 const railings=group(scene)
 for(let j=0;j<72;j++){
   const a=tau*j/72,x=Math.sin(a),z=Math.cos(a)
   box(railings,white,roadRadius*x,-.058,roadRadius*z,.088,.009,.018).rotation.y=a
   if(j%3===0){
     tube(railings,blue,roadRadius*x,-.192,roadRadius*z,.083,.236)
     tube(railings,blue,2.365*x,.024,2.365*z,.012,.182)
     ball(railings,0xffdb72,2.365*x,.122,2.365*z,.025,.027,.025)
   }
 }
 batch(railings)
 ring(scene,blue,0,-.092,0,2.363,.038)
 const cars=[0xf93542,gold,0x1fcfff,0xfa7742,white,0xb05eff].map(c=>{
   const car=group(scene)
   box(car,c,0,.052,0,.121,.066,.236)
   box(car,blue,0,.089,-.019,.107,.069,.133)
   box(car,c,0,.125,-.017,.108,.018,.115)
   for(const side of [-1,1]){
     ball(car,0xffec91,.041*side,.056,.118,.014,.012,.006)
     for(const axle of [-1,1])ball(car,0x17202e,.057*side,.031,.071*axle,.015,.031,.031)
   }
   batch(car)
   car.traverse(o=>{o.castShadow=false})
   return car
 })
 // Six connected floors appear on the shore as the property market expands.
 const annex=Array.from({length:6},(_,i)=>{
   const block=group(island,.31,-.1,-.72)
   const w=.26-i*.019
   box(block,i%2?0x159fcf:0x326098,0,.055,0,w,.102,w)
   box(block,white,0,.106,0,w+.021,.016,w+.021)
   block.position.y=.11*i
   batch(block)
   return block
 })
 const plane=models.airliner()
 scene.add(plane)
 // Rain uses a single GPU draw; depth testing keeps the drops behind the scenery occluded.
 const drops=new T.BufferGeometry(),positions=[]
 for(let j=0;j<850;j++){
   const x=(j*7.037%16)-8,y=j*3.437%8,z=(j*4.871%16)-8
   positions.push(x,y,z,x+.054,y-.21,z+.012)
 }
 drops.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 const rain=new T.LineSegments(drops,new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{clock:{value:0}},
   vertexShader:`uniform float clock;
   void main(){
     vec3 v=position;
     float base=v.y+(gl_VertexID%2==1?.21:0.);
     v.y=mod(base-clock*6.9,8.)-.33+v.y-base;
     v.x+=.24*(base-v.y);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
   }`,
   fragmentShader:'void main(){gl_FragColor=vec4(.67,.84,1.,.36);}'
 }))
 scene.add(rain)
 function lighting(night){
   water.uniforms.night.value=Number(!!night)
   water.uniforms.storm.value=Number(rain.visible)
   sky.intensity=night?1.14:1.85
   sky.color.set(rain.visible?0x9ebee1:night?0x9bafff:0xfff9ed)
   sun.intensity=rain.visible?1.34:night?1.3:2.14
   sun.color.set(night?0xffdfbf:0xffefd3)
   rim.color.set(night?0x9671ff:0x9acfff)
   rim.intensity=night?2.25:1.14
   lanterns.visible=night
   paint=true
 }
 const boats=[0,1,2].map(i=>{
   const boat=group(scene)
   ball(boat,white,0,0,0,.086,.067,.19)
   box(boat,blue,0,.038,0,.124,.04,.17)
   tube(boat,white,0,.148,0,.009,.27)
   const sail=tube(boat,[gold,0xff5e62,white][i],0,.169,.053,.094,.22,0,3)
   sail.scale.x=.021
   for(const a of [-1,1])ball(boat,0xabffff,a*.072,-.018,.19,.017,.01,.128).rotation.y=a*.3
   return boat
 })
 const shelf=group(scene)
 // Beveled porcelain squares with a metal seam and an illuminated base.
 function slab(width,depth,r){
   const s=new T.Shape(),u=width/2
   s.moveTo(-u+r,-u)
   for(let i=0;i<4;i++){
     const a=i*pi/2,c=Math.round(Math.cos(a)),d=Math.round(Math.sin(a))
     s.lineTo((u-r)*c+u*d,(u-r)*d-u*c)
     s.quadraticCurveTo(u*c+u*d,u*d-u*c,u*c+(u-r)*d,u*d-(u-r)*c)
   }
   const shape=new T.ExtrudeGeometry(s,{depth,bevelSegments:2,bevelSize:.015,bevelThickness:.016,curveSegments:4})
   return shape.rotateX(-pi/2)
 }
 const baseGeo=slab(.971,.13,.082),topGeo=slab(.925,.068,.066)
 const squares=points.map((point,j)=>{
   const {x,z}=point
   mesh(shelf,baseGeo,0x153469,x,-.29,z)
   const district=typeof cityEstate!=='undefined'?cityEstate.color(j):null
   mesh(shelf,topGeo,district||0xfeb636,x,-.16,z)
   const tile=mesh(scene,topGeo,white,x,-.085,z)
   tile.receiveShadow=true
   return {tile,point,j,district}
 })
 batch(shelf)
 const sunburst=new T.MeshBasicMaterial({color:0xffed74})
 const indicator=group(scene)
 ring(indicator,sunburst,0,0,0,.332,.024)
 ring(indicator,white,0,0,0,.394,.012)
 // The trail lights each footprint in the order visited, including the turn at Bến.
 const trail=Array.from({length:7},()=>ring(scene,sunburst,0,.07,0,.35,.033))
 // Flight preview geometry is reused as the pointer moves down the list.
 const runway=new T.MeshBasicMaterial({color:0x66fff5})
 const approach=group(scene)
 const beacon=ring(approach,runway,0,0,0,.55,.042)
 ring(approach,sunburst,0,0,0,.45,.025)
 let destination
 function flight(k){
   destination=k
   paint=true
 }
 // Reuse the same rings and shields through reconnects and turn changes.
 const buffSets=[]
 function buffs(i){
   if(buffSets[i])return buffSets[i]
   const shield=group(scene),double=group(scene)
   const shell=new T.MeshBasicMaterial({color:0x26f6ff,transparent:true,opacity:.18,depthWrite:false})
   ball(shield,shell,0,.366,0,.401,.46,.401)
   const cyan=new T.MeshBasicMaterial({color:0x72fdff})
   ring(shield,cyan,0,.277,0,.39,.012).rotation.x+=.31
   ring(shield,cyan,0,.43,0,.39,.009).rotation.x-=.42
   for(let j=0;j<5;j++){
     const a=tau*j/5
     tube(double,gold,Math.sin(a)*.34,.195,Math.cos(a)*.34,.06,.023).rotation.x=pi/2
   }
   ring(double,sunburst,0,.158,0,.34,.012)
   return buffSets[i]={shield,double}
 }
 const whirlwind=group(scene)
 for(let j=0;j<10;j++){
   const r=.16+j*.048
   const spiral=ring(whirlwind,j%2?0x81cbf9:white,.074*Math.cos(j),.102+j*.113,.054*Math.sin(j),r,.021)
   spiral.rotation.z=.18*Math.cos(j*2)
 }
 const actors=[],flying=[]
 const coinGeo=new T.CylinderGeometry(.062,.062,.021,14)
 for(let j=0;j<24;j++)flying.push(mesh(scene,coinGeo,j%3?gold:0xffed8a,0,0,0))
 const cache=new Map()
 function model(key,factory){
   if(!cache.has(key)){
     const object=factory()
     object.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
     cache.set(key,object)
   }
   return cache.get(key)
 }
 let board,state,colors,buttons,selected,hover=-1,origin,start,arrival,motion,build,coins,paint=true
 let cinemaOn,route,launch,jump,track,stormAt
 let width,height,scale,tilt,angle=pi/4,from=angle,to=angle,spun=-1000
 let frame,failed=false,lastFrame=0,layout=true,wasMoving=false
 const observer=new ResizeObserver(()=>{layout=paint=true})
 const projected=new T.Vector3()
 function setPoint(element,vec){
   projected.copy(vec).project(camera)
   element.style.left=(projected.x+1)*50+'%'
   element.style.top=(1-projected.y)*50+'%'
 }
 function fit(){
   width=board.clientWidth
   height=board.clientHeight
   if(!width||!height)return
   renderer.setPixelRatio(Math.min(devicePixelRatio||1,2,2000/width))
   renderer.setSize(width,height,false)
   const ratio=height/width
   scale=Math.max(13.4,7.36/ratio)
   tilt=Math.asin(Math.min(.843,(scale*ratio-1.54)/12.728))
   Object.assign(camera,{left:-scale/2,right:scale/2,top:scale*ratio/2,bottom:-scale*ratio/2})
   camera.updateProjectionMatrix()
   layout=false
 }
 // The pawn pauses at each square. The camera follows a continuous path across
 // the same route, so the pauses never create a jerky pan.
 const look=new T.Vector3(),travel=new T.Vector3()
 function progressAt(elapsed){
   const walkTime=track*origin.step
   const sinceRoll=Math.max(0,elapsed-launch)
   if(sinceRoll<walkTime)return sinceRoll/origin.step
   return track+(jump?clamp((sinceRoll-walkTime)/Math.max(1,arrival-launch-walkTime)):0)
 }
 function follow(elapsed,progress){
   look.set(0,.4,0)
   camera.zoom=1
   if(!cinemaOn||!motion)return
   if(elapsed<arrival&&route.length>1){
     const n=Math.min(route.length-2,Math.floor(progress))
     travel.lerpVectors(points[route[n]],points[route[n+1]],progress-n)
     if(jump&&n===track)look.y+=1.27*Math.sin((progress-n)*pi)
   }else if(build!=null){
     travel.copy(points[build])
     if(arrival&&route.length>1){
       travel.lerp(points[route.at(-1)],1-ease(clamp((elapsed-arrival)/410)))
     }
   }
   else if(arrival&&route.length>1)travel.copy(points[route.at(-1)])
   else return
   // Focus ends before the next bot turn. Retain a wide shot on narrow screens.
   const effect=build!=null?960:680
   const progressIn=ease(clamp(elapsed/(launch||Math.min(340,arrival*.45||340))))
   const progressOut=ease(clamp((arrival+effect-elapsed)/(effect*.8)))
   const weight=progressIn*progressOut
   const zoom=.33+(build!=null ? .36*ease(clamp((elapsed-arrival)/340)):0)
   camera.zoom=1+weight*zoom
   look.x=travel.x*weight*.55
   look.z=travel.z*weight*.55
 }
 function aim(){
   camera.position.set(17*Math.sin(angle)*Math.cos(tilt),17*Math.sin(tilt),17*Math.cos(angle)*Math.cos(tilt)).add(look)
   camera.lookAt(look)
   camera.updateProjectionMatrix()
   camera.updateMatrixWorld()
   const w=141.4*camera.zoom/scale
   board.style.setProperty('--cellW',w+'%')
   board.style.setProperty('--cellH',w*Math.sin(tilt)*width/height+'%')
   squares.forEach(s=>{
     const button=buttons[s.j]
     setPoint(button,s.point)
     // Labels line the outside of the track, leaving the miniatures and pawns clear.
     const relative=(s.j+8*Math.round((angle-pi/4)/(pi/2)))%32
     const side=relative<16?1:-1
     const upper=relative<8||relative>24
     const corner=relative%8===0
     button.style.setProperty('--nudge',corner?0:side*.72)
     button.style.setProperty('--lift',corner?5:upper?-132:15)
   })
 }
 function cinema(on){
   cinemaOn=!!on
   paint=true
 }
 function refresh(){
   const a=state.board
   stormAt=null
   const built=Object.values(a.lots).reduce((n,lot)=>n+lot.level+1,0)
   annex.forEach((item,j)=>item.visible=built>=1+j*3)
   for(const s of squares){
     const {j,point}=s,lot=a.lots[j],special=civic.has(j)
     if(lot&&s.level>lot.level&&(a.skill==='storm'||a.event?.id==='storm'))stormAt=s
     s.level=lot?.level
     const tint=lot?.mortgage?'#6f8399':lot?colors[lot.owner]:special?
       [13,20,24].includes(j)?'#e3bcff':[5,16,28].includes(j)?'#8ce6ff':j===10?'#ffa592':'#ffda70':
       s.district?new T.Color(s.district).lerp(new T.Color(0xffffff),.47).getHex():'#e1f6fc'
     s.surface=mat(tint)
     const key=j+'-'+(lot?tint+'-'+lot.level:'open')
     if(s.key!==key){
       s.prop?.removeFromParent()
       s.prop=model(key,()=>lot?models.building(lot.level,tint,j):special?models.special(j):models.empty(j))
       scene.add(s.prop)
       s.key=key
     }
     s.prop.position.copy(point)
     const crowd=state.players.filter(p=>!p.out&&p.pos===j).length
     s.size=crowd ? .59 : lot?.mortgage ? .73 : 1
     s.prop.visible=crowd<2
     s.prop.scale.setScalar(s.size)
   }
   const previous=[]
   for(const actor of actors){
     previous[actor.i]=actor.point
     actor.obj.removeFromParent()
     actor.shield.visible=actor.double.visible=false
   }
   actors.length=0
   state.players.forEach((p,i)=>{
     if(p.out)return
     const obj=model('p'+i,()=>models.pawn(i,colors[i]))
     const mood=build!=null&&a.lots[build]?.owner===i?1:Math.sign(a.changes?.[i]||0)
     const reaction=motion&&mood?model('p'+i+'-'+mood,()=>models.pawn(i,colors[i],mood)):obj
     scene.add(obj)
     const peers=state.players.map((q,n)=>q.pos===p.pos&&!q.out?n:-1).filter(n=>n>=0)
     const slot=peers.indexOf(i),count=peers.length,cols=count===4?2:Math.min(3,count)
     const size=count===1?1.11:count===2 ? .99 : count<=4 ? .76 : .55
     const offset=(slot%cols-(Math.min(cols,count-Math.floor(slot/cols)*cols)-1)/2)*size*.57
     const depth=(Math.floor(slot/cols)-(Math.ceil(count/cols)-1))*(count<=4 ? .46 : .32)
     const marker=board.querySelector('[data-actor="'+i+'"]')
     const shifted=motion&&['swap','magnet'].includes(a.skill)&&previous[i]!==points[p.pos]?previous[i]:null
     actors.push({obj,rest:obj,reaction,mood,i,offset,depth,size,marker,point:points[p.pos],shifted,...buffs(i)})
   })
   renderer.shadowMap.needsUpdate=true
 }
 const pin=new T.Vector3()
 function draw(time){
   if(!board.isConnected||failed)return
   frame=requestAnimationFrame(draw)
   const elapsed=time-start
   const spin=clamp((time-spun)/620)
   const animating=motion&&(elapsed<arrival+1100||spin<1)
   if(!paint&&!animating&&(!motion||time-lastFrame<40))return
   lastFrame=time
   const resize=layout
   paint=false
   if(resize)fit()
   if(!width||!height)return
   const oldAngle=angle
   angle=from+(to-from)*ease(spin)
   const a=state.board,t=motion?time/1000:0
   const dx=Math.cos(angle),dz=-Math.sin(angle)
   const running=a.rolled&&elapsed<arrival
   const progress=running?progressAt(elapsed):0
   const oldZoom=camera.zoom
   follow(elapsed,progress)
   if(resize||angle!==oldAngle||camera.zoom!==1||oldZoom!==1)aim()
   water.uniforms.time.value=t
   wheel.rotation.z=t*.17
   rain.material.uniforms.clock.value=t
   cars.forEach((car,i)=>{
     const sign=i%2?1:-1,r=roadRadius+sign*.089
     const bearing=(t*.36+tau*i/cars.length)*sign
     car.position.set(Math.cos(bearing)*r,-.054,Math.sin(bearing)*r)
     car.rotation.y=-bearing+(sign<0?pi:0)
   })
   const bearing=t*.16
   plane.position.set(Math.cos(bearing)*2.65,1.31+.24*Math.sin(t*.49),Math.sin(bearing)*2.65)
   plane.rotation.set(.06*Math.cos(t*.49),-bearing,-.20,'YXZ')
   plane.visible=motion&&Math.cos(bearing)*Math.sin(angle)+Math.sin(bearing)*Math.cos(angle)>-.08
   boats.forEach((boat,i)=>{
     const theta=t*(.139+i*.02)+i*tau/3
     const r=2.91+.16*Math.sin(theta*3)
     boat.position.set(r*Math.cos(theta),-.216+.024*Math.sin(t*3+i),r*Math.sin(theta))
     boat.rotation.set(.043*Math.sin(3*t),pi-theta,.06*Math.cos(2*t+i))
   })
   const twist=motion&&stormAt?clamp((elapsed-arrival)/1000):0
   whirlwind.visible=twist>0&&twist<1
   if(whirlwind.visible){
     whirlwind.position.copy(stormAt.point)
     whirlwind.rotation.y=twist*4*tau
     whirlwind.scale.setScalar(Math.sin(pi*twist))
   }
   const landing=points[destination]
   approach.visible=!!landing
   if(landing){
     approach.position.copy(landing)
     approach.position.y=.14
     beacon.scale.setScalar(1+.09*Math.sin(t*5))
   }
   for(const s of squares){
     const focus=landing?(destination===s.j ? .096 : 0):(hover===s.j||selected===s.j ? .034 : 0)
     s.tile.material=destination===s.j?runway:s.surface
     s.tile.position.y=-.085+focus
     const h=s.j===build&&motion?clamp((elapsed-arrival)/550):1
     s.prop.scale.y=s.size*(h+.27*Math.sin(pi*h))
     s.prop.position.y=focus
     s.prop.rotation.z=s===stormAt ? .21*Math.sin(twist*25)*Math.sin(twist*pi):0
     s.prop.position.x=s.point.x+(s.size<1?-.32*dx:0)
     s.prop.position.z=s.point.z+(s.size<1?-.32*dz:0)
   }
   for(const [index,mark] of trail.entries()){
     if(landing&&!running){
       const u=(index+.5+(t*2)%1)/(trail.length+1)
       mark.visible=true
       mark.position.lerpVectors(points[state.players[state.me].pos],landing,u)
       mark.position.y=.24+Math.sin(pi*u)*1.35
       mark.scale.setScalar(.12)
       continue
     }
     const life=progress-index
     mark.visible=running&&index<route.length-1&&life>0
     if(!mark.visible)continue
     mark.position.copy(points[route[index+1]])
     mark.position.y=.07
     mark.scale.setScalar(.35+.72*Math.sin(clamp(life)*pi*.66))
   }
   indicator.visible=running?!state.players[a.last].out:!state.winner
   for(const actor of actors){
     const {i,point,offset,depth,size,marker,mood}=actor
     const reaction=motion&&mood&&elapsed>=arrival&&elapsed<arrival+1000
     const obj=reaction?actor.reaction:actor.rest
     if(obj!==actor.obj){
       actor.obj.removeFromParent()
       scene.add(obj)
       actor.obj=obj
     }
     const active=running?a.last===i:state.turn===i&&!state.winner
     const moving=running&&a.last===i&&route.length>1
     obj.position.copy(point)
     let hop=0
     if(actor.shifted&&elapsed<760){
       const u=clamp(elapsed/760),arc=Math.sin(u*pi)
       obj.position.lerpVectors(actor.shifted,point,ease(u))
       hop=(a.skill==='magnet'?2.6:i===a.last?2.48:1.32)*arc
       const bend=(i===a.last?-1:1)*.65*arc
       obj.position.x+=dx*bend
       obj.position.z+=dz*bend
     }
     if(moving){
       const step=Math.min(route.length-2,Math.floor(progress)),fraction=progress-step
       obj.position.lerpVectors(points[route[step]],points[route[step+1]],ease(fraction))
       hop=(jump&&step===track?2.75:.29)*Math.sin(fraction*pi)
     }
     const x=moving?0:offset+(size>1 ? .105 : 0)
     const reactionTime=(elapsed-arrival)/1000
     const bounce=reaction?Math.sin(reactionTime*pi):0
     const sway=reaction?Math.sin(reactionTime*tau*(mood>0?2:4))*bounce:0
     if(reaction&&mood>0)hop+=.31*Math.abs(sway)
     obj.position.x+=dx*x-(moving?0:dz*depth)
     obj.position.z+=dz*x+(moving?0:dx*depth)
     obj.position.y=.052+hop
     obj.rotation.set(-.105*sway,angle-pi/4+.21*sway,.105*sway,'YXZ')
     obj.scale.setScalar(moving?1.12:size)
     obj.scale.y*=1+.018*Math.sin(t*4+i)-(mood<0 ? .19*bounce:0)
     for(const key of ['shield','double']){
       const effect=actor[key]
       effect.visible=!!state.players[i][key]
       if(!effect.visible)continue
       effect.position.copy(obj.position)
       const pulse=motion&&a.skill===key&&a.last===i ? .45*Math.sin(pi*clamp(elapsed/700)):0
       effect.scale.setScalar(size*(1+pulse))
       effect.rotation.y=t*(key==='shield'?2:-2)
     }
     if(active){
       indicator.position.copy(obj.position)
       indicator.position.y=.047
       indicator.scale.setScalar(size*(1+.07*Math.cos(t*4)))
     }
     if(marker){
       pin.copy(obj.position)
       pin.y+=(moving?1.12:size)*.74
       setPoint(marker,pin)
     }
   }
   if(wasMoving||running||animating&&(build!=null||stormAt||a.skill)||angle!==oldAngle)renderer.shadowMap.needsUpdate=true
   wasMoving=running
   if(coins){
     const f=clamp((elapsed-arrival)/1050)
     flying.forEach((m,i)=>{
       const u=clamp(f*1.32-(i%6)*.052)
       m.visible=u>0&&u<1
       const d=(.22+.7*u)*((i%4)*.13+.72)
       m.position.set(coins.x+Math.sin(i*2.4)*d,.29+Math.sin(u*pi)*(1+.18*(i%3)),coins.z+Math.cos(i*2.4)*d)
       m.rotation.set(i+u*6,i+u*9,.3)
       m.scale.setScalar(1-u*u)
     })
   }
   renderer.render(scene,camera)
 }
 function fallback(){
   failed=true
   cancelAnimationFrame(frame)
   observer.disconnect()
   board?.classList.remove('webgl')
   canvas.remove()
   board?.querySelectorAll('.cityLot,[data-actor]').forEach(el=>{
     el.style.left=el.style.top=''
   })
   board?.querySelectorAll('.citySpin,.cityNight,.cityCinema').forEach(btn=>btn.hidden=true)
 }
 canvas.addEventListener('webglcontextlost',fallback)
 function attach(host,game,palette,timing){
   if(failed)return
   cancelAnimationFrame(frame)
   observer.disconnect()
   board=host
   board.prepend(canvas)
   board.classList.add('webgl')
   state=game
   colors=palette
   motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
   origin=timing
   selected=timing.k
   const a=state.board
   build=a.build??(timing.purchase?selected:null)
   cinemaOn=timing.cinema!==false
   const path=a.path||[]
   route=path.length?[a.origin??(path[0]+31)%32,...path]:[]
   launch=timing.roll||0
   track=Math.min(a.die||0,path.length)
   jump=path.length>track
   rain.visible=a.event?.id==='storm'
   coins=motion&&(build!=null||game.board.changes?.some(n=>n>0)||game.winner)?points[build??selected]:null
   flying.forEach(m=>m.visible=false)
   hover=-1
   flight(Number(board.dataset.destination||-1))
   buttons=[...board.querySelectorAll('.cityLot')]
   buttons.forEach((btn,j)=>{
     btn.onpointerenter=()=>{hover=j;paint=true}
     btn.onpointerleave=()=>{hover=-1;paint=true}
     btn.onclick=()=>{selected=j;paint=true;timing.inspect(j)}
   })
   const spin=board.querySelector('.citySpin')
   spin.hidden=false
   board.querySelector('.cityNight').hidden=false
   board.querySelector('.cityCinema')?.toggleAttribute('hidden',!motion)
   lighting(timing.night)
   spin.onclick=()=>{
     from=angle
     to+=pi/2
     spun=performance.now()-(motion?0:620)
     paint=true
   }
   refresh()
   layout=true
   observer.observe(board)
   start=performance.now()
   arrival=timing.delay
   paint=true
   draw(start)
 }
 return {attach,fallback,lighting,cinema,flight}
}
