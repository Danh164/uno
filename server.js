const game=require('./api/game')
require('http').createServer(async(req,res)=>{
 const path=req.url.split('?')[0]
 if(path==='/api/game'){
 let s=''
 for await(const chunk of req)s+=chunk
 try{req.body=JSON.parse(s)}catch{res.writeHead(400).end();return}
 return game(req,res)
 }
 if(!['/','/app.js','/engine.js'].includes(path))return res.writeHead(404).end()
 res.setHeader('Content-Type',path==='/'?'text/html':'text/javascript')
 res.end(require('fs').readFileSync('public/'+(path==='/'?'index.html':'app.js')))
}).listen(3000)
