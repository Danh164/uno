// Miniatures for a one-unit tile. Local +Y is up, +Z is the front of a facade.
export function cityModels(T){
 const pi=Math.PI, both=[-1,1]
 const ivory=0xfff4d8,white=0xffffff,blue=0x173974,glass=0x13a3d9,deep=0x15264a
 const gold=0xffae13,lemon=0xffe66e,red=0xff3848,wood=0x9c5234,leaf=0x1aa44b,lime=0x88e136
 const boxGeo=new T.BoxGeometry(),ballGeo=new T.SphereGeometry(1,12,9)
 const curves=new Map()
 const finish=new T.MeshPhongMaterial({vertexColors:true,shininess:33,specular:0x222331})
 function place(p,m,x,y,z){
   p.add(m)
   m.position.set(x,y,z)
   return m
 }
 const group=(p,x=0,y=0,z=0)=>place(p,new T.Group(),x,y,z)
 function part(p,shape,c,x,y,z,w,h,d){
   const m=place(p,new T.Object3D(),x,y,z)
   m.shape=shape
   m.tint=c
   m.scale.set(w,h,d)
   return m
 }
 const box=(p,...args)=>part(p,boxGeo,...args)
 const ball=(p,c,x,y,z,w,h=w,d=w)=>part(p,ballGeo,c,x,y,z,w,h,d)
 function drum(p,c,x,y,z,r,h,top=1,sides=16){
   const key=sides+'/'+top
   if(!curves.has(key))curves.set(key,new T.CylinderGeometry(top,1,1,sides))
   return part(p,curves.get(key),c,x,y,z,r,h,r)
 }
 const loopGeo=new T.TorusGeometry(1,.23,6,20)
 const loop=(p,c,x,y,z,w,h=w,d=w)=>part(p,loopGeo,c,x,y,z,w,h,d)
 // Bake static details into one indexed, vertex-coloured mesh per model.
 // The wrapper remains movable and can be scaled or animated independently.
 function bake(root){
   root.updateMatrixWorld()
   const pos=[],norm=[],rgb=[],indices=[]
   const n=new T.Matrix3(),v=new T.Vector3(),color=new T.Color()
   root.traverse(o=>{
     if(!o.shape)return
     const {position,normal}=o.shape.attributes,start=pos.length/3
     n.getNormalMatrix(o.matrixWorld)
     color.set(o.tint)
     for(let i=0;i<position.count;i++){
       v.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld)
       pos.push(v.x,v.y,v.z)
       v.fromBufferAttribute(normal,i).applyNormalMatrix(n)
       norm.push(v.x,v.y,v.z)
       rgb.push(color.r,color.g,color.b)
     }
     for(const i of o.shape.index.array)indices.push(start+i)
   })
   const geo=new T.BufferGeometry()
   for(const [key,data] of [['position',pos],['normal',norm],['color',rgb]]){
     geo.setAttribute(key,new T.Float32BufferAttribute(data,3))
   }
   geo.setIndex(indices)
   const mesh=new T.Mesh(geo,finish)
   mesh.castShadow=mesh.receiveShadow=true
   return new T.Group().add(mesh)
 }
 function roof(p,c,x,y,z,w,h,d,flat=.12){
   // A four-sided frustum with the ridge along the facade.
   const pivot=group(p,x,y+h*.5,z)
   pivot.scale.set(w,h,d)
   drum(pivot,c,0,0,0,Math.SQRT1_2,1,flat,4).rotation.y=pi/4
 }
 function tree(p,x,y,z,size,pine=false){
   const a=group(p,x,y,z)
   a.scale.setScalar(size)
   drum(a,wood,0,.25,0,.082,.5,.66,6)
   if(pine){
     drum(a,0x087851,0,.51,0,.33,.55,0,8)
     drum(a,leaf,0,.73,0,.26,.54,0,8)
   }else{
     ball(a,leaf,0,.57,0,.38,.38,.36)
     ball(a,lime,-.025,.77,.024,.29,.23,.28)
   }
 }
 function cottage(p,x,y,z,c,wall=ivory){
   box(p,wall,x,y+.065,z,.223,.13,.145)
   box(p,blue,x,y+.048,z+.073,.06,.096,.009)
   for(const a of both)box(p,glass,x+a*.077,y+.078,z+.074,.04,.047,.008)
   box(p,wood,x,y+.13,z,.27,.021,.19)
   roof(p,c,x,y+.14,z,.277,.09,.20,.22)
 }
 function skiff(p){
   const hull=drum(p,red,0,.037,0,.093,.068,1.48,10)
   hull.scale.x=.23
   const deck=drum(p,ivory,0,.083,0,.14,.033,1,10)
   deck.scale.x=.333
   box(p,blue,0,.14,0,.33,.087,.165)
   box(p,ivory,0,.19,0,.38,.032,.2)
   for(let j=-1;j<=1;j++)box(p,glass,j*.097,.144,.086,.066,.047,.013)
   drum(p,blue,-.09,.25,0,.041,.11)
   drum(p,red,-.09,.302,0,.044,.047)
   drum(p,wood,.073,.298,0,.011,.19)
   box(p,red,.146,.36,0,.141,.085,.015)
   ball(p,lemon,.145,.36,.007,.023,.023,.006)
   loop(p,red,.008,.094,.128,.055)
 }
 // A short-haul jet. Its nose points down the local +Z axis.
 function jet(p){
   ball(p,ivory,0,0,0,.074,.08,.38)
   ball(p,blue,0,.033,.262,.065,.042,.061)
   for(const a of both){
     for(let i=-2;i<3;i++)ball(p,glass,.066*a,.016,i*.053,.012,.018,.012)
     box(p,white,.185*a,0,0,.373,.024,.124).rotation.y=a*.36
     box(p,red,.349*a,.029,-.06,.017,.071,.09)
     ball(p,red,.154*a,-.049,.054,.035,.042,.103)
     ball(p,deep,.154*a,-.049,.13,.028,.032,.02)
     box(p,red,.07*a,.018,-.28,.143,.024,.072).rotation.y=a*.31
   }
   box(p,red,0,.068,-.295,.018,.18,.078).rotation.x=-.41
 }
 function station(p,c){
   // A toy express on a double rail.
   p.rotation.y=.32
   for(const side of both)box(p,deep,.108*side,.031,0,.04,.062,.722)
   for(let j=-2;j<=2;j++)box(p,wood,0,.013,.148*j,.363,.023,.045)
   box(p,c,0,.161,0,.34,.162,.57)
   box(p,ivory,0,.27,0,.326,.112,.537)
   box(p,blue,0,.298,.272,.277,.084,.016)
   box(p,c,0,.378,0,.36,.082,.58)
   for(const a of both){
     ball(p,lemon,.089*a,.19,.283,.039)
     for(let j=-1;j<=1;j++){
       box(p,glass,.163*a,.275,j*.164,.015,.082,.124)
       ball(p,deep,.15*a,.087,j*.173,.04,.059,.059)
     }
   }
   drum(p,deep,0,.454,0,.057,.097,1.3)
   box(p,blue,0,.092,.274,.271,.07,.083)
 }
 function special(index){
   const p=new T.Group()
   if(index===0){
     drum(p,glass,0,.019,0,.318,.038)
     const ship=group(p,0,.033,0)
     ship.rotation.y=.37
     skiff(ship)
     for(const a of both)ball(p,white,a*.061,.04,a*.2,.107,.014,.025)
   }else if(index===5||index===28){
     station(p,index===5?red:0x1e8ae4)
   }else if(index===16){
     drum(p,blue,0,.023,0,.337,.046)
     for(let i=-2;i<=2;i++)box(p,ivory,0,.05,i*.131,.026,.01,.072)
     const plane=group(p,0,.194,0)
     plane.rotation.set(-.34,-.22,.32)
     jet(plane)
   }else if(index===20){
     drum(p,red,0,.167,0,.288,.29,1,12)
     drum(p,red,0,.417,0,.351,.245,0,12)
     for(let j=0;j<6;j++){
       const stripe=group(p)
       stripe.rotation.y=j*pi/3
       box(stripe,ivory,0,.171,.282,.118,.29,.023)
       box(stripe,ivory,0,.416,.171,.062,.018,.42).rotation.x=.61
     }
     box(p,deep,0,.113,.302,.145,.226,.019)
     drum(p,gold,0,.578,0,.016,.143)
     box(p,gold,.083,.631,0,.164,.097,.026)
   }else if(index===23){
     box(p,deep,-.134,.042,0,.26,.084,.31)
     for(const a of both){
       box(p,gold,-.134+a*.067,.348,0,.036,.601,.095)
       for(let n=0;n<3;n++)box(p,0xff8535,-.134,.15+n*.152,0,.022,.202,.055).rotation.z=a*.73
     }
     box(p,lemon,0,.609,0,.724,.071,.109)
     box(p,blue,-.286,.561,0,.106,.1,.158)
     box(p,deep,.242,.438,0,.018,.292,.018)
     box(p,red,.242,.254,0,.182,.172,.22)
     for(const a of both)box(p,white,.242+.043*a,.254,0,.024,.177,.225)
   }else if(index===24){
     for(const a of both){
       const die=group(p,.138*a,a>0?.154:.269,-.074*a)
       die.rotation.set(.11,a*.43,a*.17)
       box(die,a>0?red:blue,0,0,0,.262,.262,.262)
       for(const x of both)for(const z of both){
         ball(die,ivory,.073*x,.13,.073*z,.023,.008,.023)
         if(x===z)ball(die,white,.073*x,.073*z,.131,.024,.024,.008)
       }
       ball(die,white,0,0,.131,.024,.024,.008)
       ball(die,ivory,.129,0,0,.008,.03,.03)
     }
     for(let n=0;n<4;n++)drum(p,n%2?gold:lemon,.156,.03+n*.044,.194,.118,.044)
   }else if(index===26){
     // Transparent blue vault with a gold dial and coin stacks.
     box(p,blue,-.045,.247,-.048,.458,.47,.368)
     box(p,glass,-.045,.248,.144,.387,.395,.026)
     loop(p,ivory,-.045,.246,.167,.112)
     for(const a of [0,pi/3,2*pi/3])box(p,gold,-.045,.246,.191,.223,.022,.024).rotation.z=a
     ball(p,lemon,-.045,.246,.185,.043)
     for(const a of both)for(let n=0;n<(a<0?3:7);n++)drum(p,n%2?lemon:gold,a*.182,.023+n*.035,.23,.098,.035)
   }else if(index===3||index===30){
     box(p,0xef1749,0,.176,0,.429,.352,.429)
     box(p,0xb71844,0,.31,0,.44,.046,.44)
     box(p,0xff426b,0,.365,0,.48,.09,.48)
     for(const a of [0,pi/2]){
       const ribbon=group(p)
       ribbon.rotation.y=a
       box(ribbon,gold,0,.197,0,.1,.394,.436)
       box(ribbon,lemon,0,.367,0,.115,.093,.488)
     }
     const bow=group(p,0,.43,0)
     bow.rotation.set(-.23,pi/4,0,'YXZ')
     for(const a of both)loop(bow,gold,.118*a,.043,0,.111,.071,.17).rotation.z=.43*a
     ball(bow,lemon,0,.034,0,.067)
   }else if(index===13){
     drum(p,blue,0,.034,0,.25,.068,.92)
     drum(p,gold,0,.079,0,.24,.032)
     drum(p,0x662688,0,.121,0,.15,.061,1.55)
     drum(p,lemon,0,.154,0,.237,.03)
     ball(p,0x943cfc,0,.327,0,.226)
     const shine=group(p,0,.327,0)
     shine.rotation.set(-.64,pi/4,0,'YXZ')
     ball(shine,0xf6eaff,-.081,.103,.182,.051,.029,.017).rotation.z=.55
     ball(shine,0xffeaea,-.142,.04,.172,.018)
     for(const a of both){
       const star=group(shine,.201*a,.083*a,.103)
       for(const s of [0,pi/2])ball(star,lemon,0,0,0,.019,.083,.019).rotation.z=s
     }
   }else if(index===10){
     box(p,0x4e6786,0,.166,0,.49,.332,.387)
     box(p,deep,0,.156,.195,.353,.312,.012)
     for(let j=-2;j<=2;j++)box(p,0xb9c9d9,j*.069,.16,.212,.026,.309,.024)
     for(const a of both)box(p,deep,.247,.22,a*.083,.009,.149,.058)
     box(p,deep,0,.36,0,.55,.065,.432)
     for(let j=-3;j<=3;j++)box(p,j%2?gold:deep,.076*j,.361,.223,.076,.063,.015)
     loop(p,lemon,0,.175,.25,.073,.095,.104)
     box(p,gold,0,.119,.264,.213,.145,.079)
     ball(p,deep,0,.119,.304,.022,.044,.008)
     drum(p,red,0,.434,0,.056,.082,.8)
   }else{
     box(p,blue,0,.029,0,.56,.058,.414)
     box(p,ivory,0,.079,0,.516,.045,.391)
     box(p,0x6288bd,0,.194,-.034,.409,.23,.24)
     for(const x of [-.187,-.062,.062,.187]){
       drum(p,white,x,.201,.144,.039,.222,.93,8)
       box(p,ivory,x,.294,.144,.096,.033,.096)
     }
     box(p,blue,0,.327,0,.554,.052,.413)
     roof(p,0x3074c7,0,.354,0,.572,.137,.433)
     const coin=group(p,0,.33,.22)
     coin.rotation.x=-pi/2
     drum(coin,gold,0,0,0,.105,.034)
     drum(coin,lemon,0,-.02,0,.077,.017)
     box(coin,wood,0,-.031,0,.053,.012,.053).rotation.y=pi/4
   }
   return bake(p)
 }
 // Unowned destinations are tiny parks, not player-coloured buildings.
 function empty(k){
   // Regional architecture shared by the two coasts and the mountain towns.
   k=({21:5,22:16,25:9,27:7,29:15,31:12})[k]??k
   const p=new T.Group()
   const lake=[6,9,11,12,14,15].includes(k)
   drum(p,lake?glass:leaf,0,.018,0,.314,.036,.97,12)
   drum(p,lake?0x41dce7:0x9dd84b,0,.039,0,.303,.019,.93,12)
   if(k===1||k===4){
     // Tháp Rùa and the imperial gate
     box(p,k===1?ivory:red,0,.11,0,.32,.13,.204)
     for(let i=-1;i<=1;i++)box(p,deep,.096*i,.096,.104,.052,.098,.012)
     roof(p,k===1?0x527474:gold,0,.171,0,.415,.076,.29,.54)
     box(p,ivory,0,.255,0,.17,.062,.112)
     roof(p,k===1?0x527474:gold,0,.281,0,.227,.062,.167)
     for(const a of both)tree(p,.228*a,.048,-.035,.159)
   }else if(k===2||k===7){
     ball(p,0x49b755,-.07,.085,-.058,.194,.081,.187)
     tree(p,.076,.048,-.13,.288,true)
     tree(p,-.138,.048,-.1,.263,true)
     cottage(p,.012,.051,.1,k===2?wood:red)
   }else if(k===5||k===11){
     box(p,wood,0,.063,0,.41,.034,.246)
     cottage(p,0,.08,0,k===5?red:0x137ba7,k===5?gold:ivory)
     for(const a of both)ball(p,k===5?red:gold,a*.15,.166,.11,.036,.054,.036)
   }else if(k===6){
     box(p,ivory,0,.126,0,.548,.054,.178)
     for(const a of both){
       box(p,blue,.157*a,.082,0,.071,.077,.173)
       for(let j=-4;j<=4;j++){
         const t=j*pi/8
         ball(p,gold,.227*Math.sin(t),.161+.13*Math.cos(t),a*.08,.056,.03,.022).rotation.z=-t*.87
       }
     }
   }else if(k===9||k===14){
     ball(p,0xffd880,-.036,.06,-.045,.24,.035,.206)
     drum(p,wood,0,.184,0,.012,.224)
     drum(p,k===9?red:gold,0,.257,0,.163,.079,0,10)
     for(let i=0;i<5;i++){
       const a=2*i*pi/5
       ball(p,ivory,.08*Math.sin(a),.265,.08*Math.cos(a),.026,.013,.093).rotation.set(.466,a,0,'YXZ')
     }
     box(p,ivory,.109,.097,.09,.091,.021,.169)
   }else if(k===12||k===16){
     for(const [x,z,h] of [[-.128,-.047,.186],[.066,-.074,.253],[.148,.091,.137]]){
       drum(p,0x388673,x,.043+h/2,z,.111,h,.56,7)
       ball(p,leaf,x,h+.046,z,.069,.043,.069)
     }
     if(k===12)ball(p,ivory,-.061,.067,.167,.09,.025,.034)
     else tree(p,-.072,.046,.163,.17)
   }else if(k===15){
     drum(p,ivory,0,.166,0,.099,.233,.68)
     drum(p,red,0,.174,0,.092,.061,.92)
     drum(p,deep,0,.266,0,.095,.027)
     drum(p,lemon,0,.293,0,.063,.046)
     drum(p,red,0,.325,0,.101,.045,0)
   }else if(k===17){
     for(let j=0;j<9;j++){
       const a=j*2.4,r=Math.sqrt(j)*.074,x=Math.cos(a)*r,z=Math.sin(a)*r
       ball(p,leaf,x,.096,z,.086,.072,.083)
       ball(p,[red,lemon,0xf749b4][j%3],x,.176,z,.058)
     }
   }else{
     for(const [x,z,h] of [[-.105,-.085,.212],[.061,0,.286],[-.113,.115,.14]]){
       box(p,glass,x,.048+h/2,z,.14,h,.132)
       for(let i=h;i>.01;i-=.063)box(p,ivory,x,i+.048,z,.145,.015,.14)
     }
     tree(p,.187,.047,.063,.162)
   }
   return bake(p)
 }
 function building(level,color,k){
   const p=new T.Group()
   box(p,blue,0,.021,0,.622,.042,.547)
   box(p,color,0,.057,0,.64,.038,.568)
   if(level<2){
     const floors=level+1
     box(p,ivory,0,.08+floors*.09,0,.438,floors*.18,.326)
     for(let i=0;i<floors;i++){
       const y=.081+i*.18
       for(const side of both){
         for(const x of [-.147,0,.147]){
           const door=!i&&x===0
           box(p,blue,x,y+.091,side*.165,.082,door?.166:.11,.014)
           box(p,door?wood:glass,x,y+.087,side*.175,.06,door?.154:.075,.009)
         }
         for(const z of both)box(p,glass,side*.221,y+.088,z*.078,.014,.108,.082)
       }
       box(p,color,0,y+.168,0,.49,.036,.36)
     }
     const y=.076+floors*.18
     roof(p,color,0,y,0,.54,level?.178:.154,.423,.235)
     box(p,blue,-.146,y+.076,-.051,.063,.164,.067)
     box(p,ivory,-.146,y+.166,-.051,.079,.029,.082)
     if(level===1){
       box(p,ivory,.109,.428,.063,.189,.25,.235)
       box(p,glass,.109,.485,.184,.092,.104,.012)
       roof(p,color,.109,.55,.06,.244,.15,.286)
       box(p,ivory,0,.273,.195,.484,.03,.093)
       for(let i=-3;i<=3;i++)box(p,white,.072*i,.315,.24,.014,.089,.014)
       box(p,gold,0,.361,.24,.51,.018,.019)
     }
     for(const a of both)tree(p,.254*a,.078,.158,.157,k%2===0)
     box(p,white,0,.083,.218,.118,.027,.114)
   }else if(level===3){
     // A double-wing hotel with an entrance canopy and lit balconies.
     for(const side of both){
       const x=.157*side
       box(p,color,x,.407,0,.24,.675,.355)
       for(let floor=0;floor<6;floor++){
         box(p,blue,x,.137+floor*.107,0,.21,.085,.373)
         box(p,ivory,x,.19+floor*.107,0,.265,.028,.411)
       }
       roof(p,color,x,.75,0,.284,.114,.434,.43)
     }
     box(p,glass,0,.491,0,.159,.809,.398)
     for(const a of both)box(p,gold,a*.074,.57,.204,.024,.653,.024)
     box(p,lemon,0,.89,0,.187,.062,.409)
     box(p,deep,0,.163,.218,.129,.17,.053)
     box(p,red,0,.264,.26,.24,.044,.138)
     ball(p,gold,0,.937,0,.027)
   }else if(level===4){
     // Observatory and gilded needle.
     drum(p,deep,0,.126,0,.301,.12,.86,8)
     drum(p,gold,0,.208,0,.272,.048,.95,8)
     drum(p,color,0,.443,0,.214,.491,.42,8)
     for(let j=0;j<8;j++){
       const rib=group(p)
       rib.rotation.y=j*pi/4
       box(rib,lemon,0,.446,.162,.037,.469,.026).rotation.x=-.256
     }
     drum(p,gold,0,.645,0,.164,.084,1.49,12)
     drum(p,blue,0,.713,0,.236,.074,1,12)
     drum(p,gold,0,.76,0,.249,.044,.9,12)
     drum(p,color,0,.83,0,.206,.12,.239,12)
     drum(p,gold,0,.91,0,.033,.117,.34)
     ball(p,lemon,0,.963,0,.033)
   }else{
     // Tiered glass facade with owner-coloured cornices and a beacon.
     for(let i=0;i<7;i++){
       const y=.073+i*.096,w=i<2?.486:i<5?.398:.284
       box(p,i%2?glass:0x1c67ac,0,y+.045,0,w,.095,w*.87)
       box(p,[1,4,6].includes(i)?color:ivory,0,y+.092,0,w+.035,.031,w*.87+.035)
       for(const a of both){
         box(p,ivory,a*(w/2-.039),y+.045,0,.021,.094,w*.89)
         box(p,ivory,0,y+.045,a*(w*.435-.038),w*1.015,.095,.021)
       }
     }
     box(p,color,0,.779,0,.244,.058,.199)
     drum(p,blue,0,.85,0,.021,.095,.46)
     ball(p,lemon,0,.895,0,.025)
     box(p,deep,0,.157,.219,.126,.159,.034)
     box(p,gold,0,.211,.24,.193,.034,.067)
   }
   return bake(p)
 }
 function pawn(i,color,mood=0){
   // Match the fur, crowns and suits of the two-dimensional player badges.
   const p=new T.Group()
   p.rotation.y=pi/4
   const fur=[0x68c9ff,0xffb751,0xff734f,0xeeeaff,0xdc9cff,0x62e9b8,0xffa2cf,0xffdc66][i]
   const ink=0x211934
   drum(p,deep,0,.017,0,.208,.034)
   drum(p,color,0,.044,0,.225,.033)
   ball(p,color,0,.204,0,.15,.157,.129)
   ball(p,ivory,0,.19,.081,.107,.094,.062)
   for(const a of both){
     ball(p,ivory,.083*a,.096,.084,.079,.051,.093)
     ball(p,fur,.156*a,mood>0?.28:.197,.031,.048,.094,.055).rotation.z=-a*(mood>0?.86:-.44)
   }
   ball(p,color,0,.289,.013,.177,.055,.141)
   ball(p,gold,0,.263,.134,.046)
   const h=group(p,0,.432,-.017)
   h.rotation.x=-.56-mood*.144
   ball(h,fur,0,0,0,.231,.193,.192)
   for(const a of both){
     if(i===3)ball(h,ink,.157*a,.124,0,.079)
     else if(i===4||i===6){
       ball(h,fur,.124*a,.164,0,.069,.131,.058).rotation.z=-a*.24
       ball(h,0xff7b9c,.124*a,.196,.038,.034,.079,.023).rotation.z=-a*.24
     }else{
       const ear=group(h,.143*a,.147,0)
       ear.rotation.z=-a*(i===2?.59:.36)
       drum(ear,i===2?ink:fur,0,0,0,.097,.202,.07,8)
       drum(ear,0xff8c96,0,-.008,.044,.059,.128,.05,8)
     }
     ball(h,ivory,a*.069,-.061,.136,.118,.078,.052)
     if(mood>0){
       for(const side of both)ball(h,ink,a*.085+side*.016,.018,.185,.028,.009,.014).rotation.z=-side*.6
     }else{
       ball(h,ink,a*.085,.019,.174,i===3?.052:.034,i===3?.066:.047,.025)
       ball(h,white,a*.085-.009,.035,.197,.012)
       if(mood<0){
         ball(h,ink,.081*a,.078,.178,.048,.011,.013).rotation.z=-a*.35
         ball(h,0x48d6ff,.103*a,-.033,.19,.017,.042,.014)
       }
     }
     ball(h,0xff6e81,a*.139,-.039,.164,.034,.017,.012)
     ball(h,ink,a*.018,-.068,.19,.019,.006,.005).rotation.z=a*(mood<0?-.55:.32)
   }
   ball(h,ink,0,-.039,.196,.024,.017,.013)
   const crown=group(h,0,.194,.013)
   drum(crown,gold,0,0,0,.083,.069,1.25,10)
   drum(crown,lemon,0,-.024,0,.087,.018)
   for(let j=0;j<5;j++){
     const t=j*2*pi/5,x=Math.sin(t)*.077,z=Math.cos(t)*.077
     drum(crown,gold,x,.058,z,.045,.068,0,5)
     ball(crown,lemon,x,.093,z,.014)
   }
   ball(crown,red,0,.012,.099,.018,.025,.013)
   return bake(p)
 }
 function airliner(){
   const p=new T.Group()
   jet(p)
   return bake(p)
 }
 return {building,pawn,special,empty,airliner}
}
