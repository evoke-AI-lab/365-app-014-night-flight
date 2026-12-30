// Optional loopback preview of the same app. Platform hosts use app/api/classroom/route.ts.
import {createServer} from 'node:http'
import {resolve} from 'node:path'
import {readFileSync} from 'node:fs'
import {service} from '../classroom/http.mjs'

const args=process.argv.slice(2)
const flag=(k,fallback)=>args.includes(k)?args[args.indexOf(k)+1]:fallback
const root=resolve(flag('--root','offline')),port=Number(flag('--port','3616'))
const types={'index.html':'text/html; charset=utf-8','en.html':'text/html; charset=utf-8','work/main.css':'text/css; charset=utf-8','work/main.js':'text/javascript; charset=utf-8','work/resources/app-icon.svg':'image/svg+xml'}
const assets=new Map(args.includes('--stop')?[]:Object.keys(types).map(k=>['/'+k,readFileSync(resolve(root,k))]))
const origin=host=>'http://'+host+':'+port
const local='127.0.0.1'
const safe={'X-DD365-Class':'paper-exchange-014-preview','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff',
 'Cross-Origin-Resource-Policy':'same-origin','X-Frame-Options':'DENY',
 'Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; script-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'"}
let loop,closing=false
function stop(){
 if(closing)return
 closing=true
 api.stop();stopListening(loop)
}
const stopListening=server=>{if(server){server.close();server.closeAllConnections()}}
const api=service({limit:1})
function listen(host){
 return new Promise((resolve,reject)=>{
  const server=createServer({maxHeaderSize:16384,requestTimeout:12000,headersTimeout:6500,keepAliveTimeout:3500},async(req,res)=>{
   const finish=(code,body='',more={})=>{if(res.destroyed)return;res.writeHead(code,{...safe,...more});res.end(body)}
   try{
    if(req.headers.host!==host+':'+port)return finish(403)
    const url=new URL(req.url,origin(host))
    if(url.origin!==origin(host))return finish(403)
    if(closing)return finish(503)
    if(req.method==='POST'&&url.pathname==='/_classroom/idle-stop'){
     if(host!==local||req.headers.origin!==origin(local)||req.headers['x-dd365-stop']!=='paper-exchange-014-preview'||req.headers['content-type']!=='application/json')return finish(403)
     if(api.size())return finish(409)
     res.once('finish',stop)
     return finish(200,'stopped')
    }
    if(req.method==='POST'&&url.pathname==='/api/classroom'){
     if(req.headers.origin!==origin(host))return finish(403)
     const buffers=[]
     let length=0
     for await(const part of req){
      length+=part.byteLength
      if(length>65536)return finish(413,'{"error":"large"}',{'Content-Type':'application/json'})
      buffers.push(part)
     }
     const request=new Request(url,{method:'POST',headers:req.headers,body:Buffer.concat(buffers)})
     const response=await api.post(request,{origin:origin(host),mayOpen:host===local,account:'',schools:[],base:''})
     return finish(response.status,Buffer.from(await response.arrayBuffer()),Object.fromEntries(response.headers))
    }
    if(req.method!=='GET'&&req.method!=='HEAD')return finish(405)
    const route=url.pathname==='/'?'/index.html':url.pathname
    if(!assets.has(route))return finish(404)
    const body=assets.get(route)
    finish(200,req.method==='HEAD'?'':body,{'Content-Type':types[route.slice(1)]})
   }catch{finish(400)}
  })
  server.maxConnections=180
  server.on('error',reject)
  server.listen({host,port,exclusive:true},()=>resolve(server))
 })
}
if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Invalid classroom port')
if(args.includes('--stop')){
 api.stop()
 try{
  const host=origin(local)
  const probe=await fetch(host+'/',{method:'HEAD',redirect:'error',signal:AbortSignal.timeout(2500)})
  if(probe.headers.get('x-dd365-class')!=='paper-exchange-014-preview')throw Error()
  const result=await fetch(host+'/_classroom/idle-stop',{method:'POST',redirect:'error',signal:AbortSignal.timeout(2500),
   headers:{'Content-Type':'application/json','Origin':host,'X-DD365-Stop':'paper-exchange-014-preview'},body:'{}'})
  if(result.status===409){
   console.log('仍有課堂。請在教師頁下載所需檔案並關房，再停止服務。\nA class is open. Download your files and close the class first.')
   process.exitCode=2
  }else if(!result.ok||await result.text()!=='stopped')throw Error()
  else console.log('已停止 014 課堂服務。 / Class service stopped.')
 }catch{console.log('未找到可停止的 014 課堂服務。 / No active 014 class service found.')}
}else try{
 loop=await listen(local)
 console.log('出卷研究所 / Paper Exchange\n'+origin(local)+'/')
 console.log('僅限本機預覽。按 Control+C 結束並清除預覽記錄。\nLoopback preview only. Control+C stops the preview and clears records.')
 process.once('SIGINT',stop);process.once('SIGTERM',stop);process.once('SIGHUP',stop)
}catch{
 api.stop()
 console.error('未能啟動。請檢查是否已經開啟課堂服務或連接埠被佔用。\nCould not start. The service may already be running or its port may be occupied.')
 process.exitCode=1
}
