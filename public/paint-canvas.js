// Strokes use a 600 × 360 space independent of zoom, pixel density or screen size.
// Palette index 6 stays reserved for erasing in saved and online drawings.
const inks=['#19213b','#eb375d','#0a91e3','#1d995b','#ffae16','#973eee','#ffffff','#ff782c','#ff80be','#925135','#84899a','#08c6bb','#86d441','#254ebd']
function drawStroke(ctx,line){
 const [color,width,x,y]=line
 ctx.fillStyle=ctx.strokeStyle=inks[color]
 ctx.lineWidth=width
 ctx.beginPath()
 if(line.length===4){
   ctx.arc(x,y,width/2,0,Math.PI*2)
   ctx.fill()
 }else{
   ctx.moveTo(x,y)
   for(let i=4;i<line.length;i+=2)ctx.lineTo(line[i],line[i+1])
   ctx.stroke()
 }
}
function redraw(strokes,canvas=$('paper')){
 const ctx=canvas.getContext('2d')
 ctx.setTransform(canvas.width/600,0,0,canvas.height/360,0,0)
 ctx.clearRect(0,0,600,360)
 ctx.lineCap=ctx.lineJoin='round'
 for(const line of strokes)drawStroke(ctx,line)
}

// This cursor belongs only to the animated preview. Saved PNGs use redraw().
function drawPencil(ctx,x,y,color){
 ctx.save()
 ctx.translate(x,y)
 ctx.scale(x>560?-1:1,y<40?-1:1)
 ctx.rotate(-Math.PI/4)
 ctx.lineWidth=1.5
 ctx.strokeStyle='#252446'
 ctx.fillStyle='#ffe3ae'
 ctx.beginPath()
 ctx.moveTo(0,0)
 ctx.lineTo(11,-5)
 ctx.lineTo(37,-5)
 ctx.lineTo(37,5)
 ctx.lineTo(11,5)
 ctx.closePath()
 ctx.fill()
 ctx.stroke()
 ctx.fillStyle=inks[color]
 ctx.fillRect(11,-4.25,20,8.5)
 ctx.fillStyle='#ffffff88'
 ctx.fillRect(11,-3,20,2)
 ctx.fillStyle='#252446'
 ctx.fillRect(31,-5,1.5,10)
 ctx.fillRect(2,-1,3,2)
 ctx.restore()
}

// Draw at a consistent pen speed, even for templates with very long straight lines.
function animateDrawing(strokes,canvas,duration,elapsed=0){
 const token=canvas.run=(canvas.run||0)+1
 const segments=strokes.map(line=>{
   const lengths=[]
   for(let i=4;i<line.length;i+=2)lengths.push(Math.hypot(line[i]-line[i-2],line[i+1]-line[i-1]))
   return lengths
 })
 const distance=segments.reduce((sum,arr)=>sum+arr.reduce((n,len)=>n+len,12),0)
 const started=performance.now()-elapsed
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let lastFrame=-Infinity
 const ctx=canvas.getContext('2d')
 redraw([],canvas)
 function frame(now){
   if(!canvas.isConnected||canvas.run!==token)return
   const progress=Math.max(0,(now-started)/duration)
   if(progress>=1||distance===0)return redraw(strokes,canvas)
   if(now-lastFrame<(reduced?250:24))return requestAnimationFrame(frame)
   lastFrame=now
   let left=distance*progress
   redraw([],canvas)
   for(let k=0;k<strokes.length&&left>=0;k++){
     const line=strokes[k],lengths=segments[k]
     let j=0
     while(j<lengths.length&&left>=lengths[j])left-=lengths[j++]
     if(j<lengths.length){
       const i=4+2*j,f=left/lengths[j],partial=line.slice(0,i)
       for(let axis=0;axis<2;axis++)partial.push(line[i-2+axis]*(1-f)+line[i+axis]*f)
       drawStroke(ctx,partial)
       if(!reduced)drawPencil(ctx,partial.at(-2),partial.at(-1),line[0])
       break
     }
     drawStroke(ctx,line)
     left-=12
   }
   requestAnimationFrame(frame)
 }
 frame(performance.now())
}
function updatePaper(){
 const paper=$('paper')
 if(!paper||g.board.autoDraw||g.me===g.turn)return
 const signature=JSON.stringify(g.board.strokes)
 if(paper.lastInk===signature)return
 paper.lastInk=signature
 redraw(g.board.strokes,paper)
}

function artShape(line,tool,x,y,lock,[u,v]){
 if(lock){
   const w=Math.abs(x-u),h=Math.abs(y-v)
   if(tool==='line'&&w>2.414*h)y=v
   else if(tool==='line'&&h>2.414*w)x=u
   else{
     const size=Math.min(Math.max(w,h),x>=u?600-u:u,y>=v?360-v:v)
     x=u+(x>=u?size:-size)
     y=v+(y>=v?size:-size)
   }
 }
 // An ellipse begins on its perimeter, not at the drag anchor.
 line.length=2
 if(tool!=='ellipse'||(x===u&&y===v))line.push(u,v)
 if(x===u&&y===v)return
 if(tool==='line')line.push(x,y)
 else if(tool==='rect')line.push(x,v,x,y,u,y,u,v)
 else{
   for(let i=0;i<56;i++){
     const angle=i*Math.PI/28
     line.push(Math.round((x+u+(x-u)*Math.cos(angle))/2),Math.round((y+v+(y-v)*Math.sin(angle))/2))
   }
   line.push(line[2],line[3])
 }
}
function bindPaper(){
 const paper=$('paper'),{round,board:{page,autoDraw,seconds}}=g
 const strokes=g.board.strokes.slice()
 if(autoDraw){
   const elapsed=Math.max(0,seconds*1000-(g.deadline-Date.now()-clockOffset))
   return animateDrawing(strokes,paper,9500,elapsed)
 }
 if(g.me!==g.turn)return updatePaper()
 const size=$('artSize'),tools=[...document.querySelectorAll('.artTools [data-tool]')]
 const palette=[...$('brushes').children],undo=[],redo=[]
 const base=document.createElement('canvas')
 base.width=paper.width;base.height=paper.height
 const ctx=paper.getContext('2d')
 let tool='pen',color=0,line=null,origin,pointer,frame,lastSent=0
 const thickness=()=>tool==='eraser'?Math.min(32,+size.value*2+6):+size.value
 function cursor(){
   const d=Math.max(4,Math.round(thickness()*paper.clientWidth/600)),r=d/2+2
   const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${d+4}" height="${d+4}"><circle cx="${r}" cy="${r}" r="${d/2}" stroke="white" stroke-width="3" fill="${inks[tool==='eraser'?6:color]}" fill-opacity=".45"/><circle cx="${r}" cy="${r}" r="${d/2}" fill="none" stroke="#172245"/></svg>`
   paper.style.cursor=`url("data:image/svg+xml,${encodeURIComponent(svg)}") ${Math.round(r)} ${Math.round(r)},crosshair`
   $('artSizeValue').textContent=thickness()
   for(const btn of palette)btn.setAttribute('aria-pressed',tool!=='eraser'&&+btn.dataset.color===color)
   for(const btn of tools)btn.setAttribute('aria-pressed',btn.dataset.tool===tool)
 }
 function transmit(){
   lastSent=performance.now()
   send('ink',{round,page,strokes:structuredClone(strokes)})
 }
 function refresh(){
   $('artUndo').disabled=!undo.length
   $('artRedo').disabled=!redo.length
   $('artClear').disabled=!strokes.length
   redraw(strokes,base)
   redraw(strokes,paper)
   if(strokes.length<120)$('paintError').textContent=''
 }
 // Completed lines never mutate, so history only needs arrays of references.
 function remember(){
   undo.push(strokes.slice())
   if(undo.length>120)undo.shift()
   redo.length=0
 }
 function restore(from,to){
   if(line||!from.length)return
   to.push(strokes.slice())
   strokes.splice(0,strokes.length,...from.pop())
   refresh()
   transmit()
 }
 $('artUndo').onclick=()=>restore(undo,redo)
 $('artRedo').onclick=()=>restore(redo,undo)
 $('artClear').onclick=()=>{
   if(line||!strokes.length)return
   remember()
   strokes.length=0
   refresh()
   transmit()
 }
 for(const btn of palette)btn.onclick=()=>{
   if(line)return
   color=+btn.dataset.color
   if(tool==='eraser')tool='pen'
   cursor()
 }
 for(const btn of tools)btn.onclick=()=>{
   if(line)return
   tool=btn.dataset.tool
   cursor()
 }
 size.oninput=paper.onpointerenter=cursor
 function position(e){
   const r=paper.getBoundingClientRect()
   return [Math.round(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*600),
           Math.round(Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))*360)]
 }
 function preview(){
   frame=null
   if(!paper.isConnected||!line)return
   ctx.clearRect(0,0,600,360)
   ctx.drawImage(base,0,0,600,360)
   drawStroke(ctx,line)
   if(!soloGame&&performance.now()-lastSent>300)transmit()
 }
 paper.onpointerdown=e=>{
   if(line||e.button!==0||!e.isPrimary)return
   if(strokes.length>=120){$('paintError').textContent='Đã đủ 120 nét. Hãy hoàn tác hoặc xóa bảng.';return}
   pointer=e.pointerId
   paper.setPointerCapture(pointer)
   remember()
   origin=position(e)
   line=[tool==='eraser'?6:color,thickness(),...origin]
   strokes.push(line)
   lastSent=performance.now()
   preview()
 }
 function extend(e){
   const [x,y]=position(e)
   if(tool==='pen'||tool==='eraser'){
     if(x===line.at(-2)&&y===line.at(-1))return
     if(line.length>=602){
       const reduced=line.filter((_,i)=>i<2||i%4>=2)
       line.splice(0,line.length,...reduced)
     }
     line.push(x,y)
   }else artShape(line,tool,x,y,e.shiftKey,origin)
 }
 paper.onpointermove=e=>{
   if(!line||e.pointerId!==pointer)return
   extend(e)
   if(!frame)frame=requestAnimationFrame(preview)
 }
 paper.onpointerup=paper.onpointercancel=paper.onlostpointercapture=e=>{
   if(!line||e.pointerId!==pointer)return
   if(e.type==='pointerup')extend(e)
   if(frame)cancelAnimationFrame(frame)
   line=null;frame=null
   if(!paper.isConnected)return
   refresh()
   transmit()
 }
 refresh()
 cursor()
}
document.addEventListener('keydown',e=>{
 if(mode!=='paint'||!$('artUndo')||e.isComposing||e.altKey||!(e.ctrlKey||e.metaKey)||e.target.closest('input,textarea,[contenteditable]'))return
 const key=e.key.toLowerCase()
 if(key!=='z'&&key!=='y')return
 e.preventDefault()
 $(key==='y'||e.shiftKey?'artRedo':'artUndo').click()
})
