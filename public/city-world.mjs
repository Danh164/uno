import * as T from './three/three.module.min.js'
import {cityModels} from './city-models.mjs'

const pi=Math.PI, tau=2*pi
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>x*x*(3-2*x)
const square=j=>new T.Vector3((j<5?j:j<10?5:j<15?15-j:0)-2.5,0,(j<5?0:j<10?j-5:j<15?5:20-j)-2.5)
const points=Array.from({length:20},(_,j)=>square(j))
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
 Object.assign(sun.shadow.camera,{left:-4.7,right:4.7,top:4.7,bottom:-4.7,near:1,far:24})
 sun.shadow.mapSize.set(1024,1024)
 sun.shadow.normalBias=.012
 sun.shadow.bias=-.0003
 const rim=place(scene,new T.DirectionalLight(0x9acfff,1.14),2,3,-6)
 const water=new T.ShaderMaterial({
   uniforms:{time:{value:0},night:{value:0}},
   vertexShader:`varying vec2 p;
   void main(){p=(modelMatrix*vec4(position,1.)).xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 p; uniform float time,night;
   void main(){
     float t=time*.58;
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
     gl_FragColor=vec4(c,1.);
   }`
 })
 mesh(scene,new T.PlaneGeometry(60,60),water,0,-.29,0).rotation.x=-pi/2
 const city=group(scene)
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
 const wheelAnchor=group(scene,-.64,.35,.51)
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
 const lanterns=group(scene)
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
 function lighting(night){
   water.uniforms.night.value=+night
   sky.intensity=night?1.14:1.85
   sky.color.set(night?0x9bafff:0xfff9ed)
   sun.intensity=night?1.3:2.14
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
 const district=[0x24c9bd,0xf67d51,0xa38af2,0x57b8ff]
 const squares=points.map((point,j)=>{
   const {x,z}=point
   mesh(shelf,baseGeo,0x153469,x,-.29,z)
   mesh(shelf,topGeo,district[Math.floor(j/5)],x,-.16,z)
   const tile=mesh(scene,topGeo,white,x,-.085,z)
   tile.receiveShadow=true
   return {tile,point,j}
 })
 batch(shelf)
 const sunburst=new T.MeshBasicMaterial({color:0xffed74})
 const indicator=group(scene)
 ring(indicator,sunburst,0,0,0,.332,.024)
 ring(indicator,white,0,0,0,.394,.012)
 // The trail lights each footprint in the order visited, including the turn at Bến.
 const trail=Array.from({length:6},()=>ring(scene,sunburst,0,.07,0,.35,.033))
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
   scale=Math.max(9,4.95/ratio)
   tilt=Math.asin(Math.min(.84,(scale*ratio-1.19)/8.49))
   Object.assign(camera,{left:-scale/2,right:scale/2,top:scale*ratio/2,bottom:-scale*ratio/2})
   camera.updateProjectionMatrix()
   board.style.setProperty('--cellW',141.4/scale+'%')
   board.style.setProperty('--cellH',141.4*Math.sin(tilt)/(scale*ratio)+'%')
   layout=false
 }
 function aim(){
   const target=.42
   camera.position.set(13*Math.sin(angle)*Math.cos(tilt),target+13*Math.sin(tilt),13*Math.cos(angle)*Math.cos(tilt))
   camera.lookAt(0,target,0)
   camera.updateMatrixWorld()
   squares.forEach(s=>{
     const button=buttons[s.j]
     setPoint(button,s.point)
     // The second tile behind each side corner is directly above another player.
     const relative=(s.j+5*Math.round((angle-pi/4)/(pi/2)))%20
     const shift=relative===4?-1:relative===16?1:0
     button.style.setProperty('--nudge',shift)
   })
 }
 function refresh(){
   const a=state.board
   for(const s of squares){
     const {j,point}=s,lot=a.lots[j],special=[0,3,8,10,13,18].includes(j)
     const tint=lot?colors[lot.owner]:special?j===13?'#d5c1ff':j===10?'#ffa592':'#ffda70':'#e1f6fc'
     s.tile.material=mat(tint)
     const key=j+'-'+(lot?lot.owner+'-'+lot.level:'open')
     if(s.key!==key){
       s.prop?.removeFromParent()
       s.prop=model(key,()=>lot?models.building(lot.level,tint,j):special?models.special(j):models.empty(j))
       scene.add(s.prop)
       s.key=key
     }
     s.prop.position.copy(point)
     const crowd=state.players.filter(p=>!p.out&&p.pos===j).length
     s.size=crowd ? .55 : 1
     s.prop.visible=crowd<2
     s.prop.scale.setScalar(s.size)
   }
   actors.forEach(actor=>actor.obj.removeFromParent())
   actors.length=0
   state.players.forEach((p,i)=>{
     if(p.out)return
     const obj=model('p'+i,()=>models.pawn(i,colors[i]))
     scene.add(obj)
     const peers=state.players.map((q,n)=>q.pos===p.pos&&!q.out?n:-1).filter(n=>n>=0)
     const slot=peers.indexOf(i),count=peers.length,cols=count===4?2:Math.min(3,count)
     const size=count===1?1.11:count===2 ? .99 : count<=4 ? .76 : .55
     const offset=(slot%cols-(Math.min(cols,count-Math.floor(slot/cols)*cols)-1)/2)*size*.57
     const depth=(Math.floor(slot/cols)-(Math.ceil(count/cols)-1))*(count<=4 ? .46 : .32)
     const marker=board.querySelector('[data-actor="'+i+'"]')
     actors.push({obj,i,offset,depth,size,marker,point:points[p.pos]})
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
   if(resize||angle!==oldAngle)aim()
   water.uniforms.time.value=t
   wheel.rotation.z=t*.17
   boats.forEach((boat,i)=>{
     const theta=t*(.139+i*.02)+i*tau/3
     const r=1.58+.1*Math.sin(theta*3)
     boat.position.set(r*Math.cos(theta),-.216+.024*Math.sin(t*3+i),r*Math.sin(theta))
     boat.rotation.set(.043*Math.sin(3*t),pi-theta,.06*Math.cos(2*t+i))
   })
   for(const s of squares){
     const focus=hover===s.j||selected===s.j
     s.tile.position.y=-.085+(focus ? .034 : 0)
     const h=s.j===build&&motion?clamp(elapsed/550):1
     s.prop.scale.y=s.size*(h+.27*Math.sin(pi*h))
     s.prop.position.y=focus ? .038 : 0
     s.prop.position.x=s.point.x+(s.size<1?-.32*dx:0)
     s.prop.position.z=s.point.z+(s.size<1?-.32*dz:0)
   }
   const running=a.rolled&&elapsed<arrival
   const progress=running?Math.max(0,(elapsed-origin.roll)/origin.step):0
   for(const [index,mark] of trail.entries()){
     const life=progress-index
     mark.visible=running&&index<a.die&&life>0
     if(!mark.visible)continue
     mark.position.copy(points[(state.players[a.last].pos-a.die+index+1+20)%20])
     mark.position.y=.07
     mark.scale.setScalar(.35+.72*Math.sin(clamp(life)*pi*.66))
   }
   indicator.visible=running?!state.players[a.last].out:!state.winner
   for(const actor of actors){
     const {obj,i,point,offset,depth,size,marker}=actor
     const active=running?a.last===i:state.turn===i&&!state.winner
     const moving=running&&a.last===i
     obj.position.copy(point)
     let hop=0
     if(moving){
       const step=Math.floor(progress),fraction=progress-step
       const j=(state.players[i].pos-a.die+step+20)%20
       obj.position.copy(points[j]).lerp(points[(j+1)%20],ease(fraction))
       hop=.27*Math.sin(fraction*pi)
     }
     const x=moving?0:offset+(size>1 ? .105 : 0)
     obj.position.x+=dx*x-dz*depth
     obj.position.z+=dz*x+dx*depth
     obj.position.y=.052+hop
     obj.rotation.y=angle-pi/4
     obj.scale.setScalar(moving?1.12:size)
     obj.scale.y*=1+.018*Math.sin(t*4+i)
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
   if(wasMoving||running||animating&&build!=null||angle!==oldAngle)renderer.shadowMap.needsUpdate=true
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
   board?.querySelectorAll('.citySpin,.cityNight').forEach(btn=>btn.hidden=true)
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
   build=timing.purchase?selected:null
   coins=motion&&(build!=null||game.board.changes?.some(n=>n>0)||game.winner)?points[selected]:null
   flying.forEach(m=>m.visible=false)
   hover=-1
   buttons=[...board.querySelectorAll('.cityLot')]
   buttons.forEach((btn,j)=>{
     btn.onpointerenter=()=>{hover=j;paint=true}
     btn.onpointerleave=()=>{hover=-1;paint=true}
     btn.onclick=()=>{selected=j;paint=true;timing.inspect(j)}
   })
   const spin=board.querySelector('.citySpin')
   spin.hidden=false
   board.querySelector('.cityNight').hidden=false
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
 return {attach,fallback,lighting}
}
