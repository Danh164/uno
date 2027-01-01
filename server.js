require('./city-build')
const game=require('./api/game')
const shelfFiles=['/shelf.js','/shelf.css','/shelf/Nunito-LICENSE.txt',
 ...['hero','uno','cats','wolves','paint','spy','city','horse'].map(key=>'/shelf/'+key+'.webp'),
 ...['latin','vietnamese'].map(set=>'/shelf/nunito-'+set+'-wght-normal.woff2')]
require('http').createServer(async(req,res)=>{
 const path=req.url.split('?')[0]
 if(path==='/api/game'){
 let s=''
 for await(const chunk of req)s+=chunk
 try{req.body=JSON.parse(s)}catch{res.writeHead(400).end();return}
 return game(req,res)
 }
 if(![...shelfFiles,'/','/paint-library.js','/paint-canvas.js','/paint.js','/paint.css','/paint-desk.webp','/paint-pals.webp','/party.js','/play.js','/spy.js','/spy.css','/spy-library.js','/spy-agents.webp','/spy-night.webp','/city.js','/city-rules.js','/city-estate.js','/city-finance.js','/city-finance.css','/city-strategy.js','/city-strategy.css','/city-stop.js','/city-stop.css','/city-debt.js','/city-debt.css','/city.css','/city-world.mjs','/city-models.mjs','/three/three.core.min.js','/three/three.module.min.js','/play.css','/app.js','/lobby.js','/modes.js','/hub.js','/sound.js','/engine.js','/style.css','/icon.svg','/cats.jpg','/cats-deck.webp','/cats-night.webp','/city.jpg','/city-scenes.jpg',...Array.from({length:5},(_,i)=>'/city-view-'+i+'.jpg'),'/uno.js','/uno.css','/fo-crew.webp','/fo-space.webp','/uno-fo.webp','/knights.webp','/meo-no.webp','/ma-soi.webp','/cats.css','/cats.js','/sunlit.mp3','/cats.mp3','/wolves.mp3','/spy.mp3','/paint.mp3','/horse.mp3','/city.mp3'].includes(path))return res.writeHead(404).end()
 res.setHeader('Content-Type',path==='/'?'text/html':path.endsWith('.woff2')?'font/woff2':path.endsWith('.txt')?'text/plain':path.endsWith('.webp')?'image/webp':path.endsWith('.jpg')?'image/jpeg':path.endsWith('.mp3')?'audio/mpeg':path.endsWith('.svg')?'image/svg+xml':path.endsWith('.css')?'text/css':'text/javascript')
 res.end(require('fs').readFileSync('public/'+(path==='/'?'index.html':path.slice(1))))
}).listen(Number(process.env.PORT)||3000)
