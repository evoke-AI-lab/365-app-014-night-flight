import {createHash} from 'node:crypto'
import {RoomError,classrooms,lifetime} from './session.mjs'

const max=65536,baseHeaders={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}
const fail=(code,status=400)=>Response.json({error:code},{status,headers:baseHeaders})
const cookie=(request,name)=>(request.headers.get('cookie')||'').split(';').map(k=>k.trim()).find(k=>k.startsWith(name+'='))?.slice(name.length+1)
export const localName=x=>['localhost','127.0.0.1','[::1]'].includes(x)
// The choices are references to the authenticated list, never a source of authorisation.
// A stable reference avoids selecting a different school if the portal changes the order.
function teachingSchools(actor){
 const list=new Map()
 for(const {id,name} of actor.teacherSchools||[]){
  if(!id||list.has(id))continue
  const key=createHash('sha256').update(id).digest('base64url').slice(0,22)
  list.set(id,{id,name:name||'—',key})
 }
 return [...list.values()]
}
async function input(req){
 if(Number(req.headers.get('content-length'))>max)throw new RoomError('large')
 const reader=req.body?.getReader()
 if(!reader)throw new RoomError('invalid')
 let bytes=0
 const chunks=[]
 for(;;){
  const {done,value}=await reader.read()
  if(done)break
  bytes+=value.byteLength
  if(bytes>max){await reader.cancel();throw new RoomError('large')}
  chunks.push(value)
 }
 return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}
export function service({limit,onEnd}={}){
 const engine=classrooms({limit,onEnd})
 const expires=setInterval(engine.sweep,15000)
 expires.unref?.()
 async function post(req,actor){
  try{
   const origin=req.headers.get('origin')
   if(!actor)return fail('signin',401)
   if(req.method!=='POST'||!/^application\/json(?:[; ]|$)/i.test(req.headers.get('content-type')||''))return fail('json',415)
   if(!origin||origin!==actor.origin||!/^https?:\/\//.test(origin)||!(new URL(origin).origin===origin))return fail('forbidden',403)
   const data=await input(req)
   if(!data||!['teacher','student','display'].includes(data.role))return fail('invalid')
   const role=data.role
   const managed=actor.managed===true
   const name='p14-'+role
   const schools=role==='teacher'?teachingSchools(actor):[]
   if(managed&&!actor.account)return fail('signin',401)
   if(role==='teacher'&&(!actor.mayOpen||managed&&!schools.length))return fail('forbidden',403)
   if(managed&&role!=='teacher'&&!actor.schools?.length)return fail('forbidden',403)
   const auth={managed,account:managed?actor.account:'',schools:managed?(role==='teacher'?schools.map(s=>s.id):actor.schools):[],
    role,mayOpen:actor.mayOpen,token:managed?undefined:cookie(req,name)}
   const prefix=actor.base||''
   if(data.op==='options'){
    if(role!=='teacher')return fail('forbidden',403)
    return Response.json({schools:schools.map(({name,key})=>({name,key})),managed},{headers:baseHeaders})
   }
   if(data.op==='create'){
    if(role!=='teacher')return fail('forbidden',403)
    // The QR uses the validated browser origin and the built-in slug. Never trust a supplied address.
    if('host' in data||'address' in data)return fail('invalid')
    if(managed){
     const choice=schools.length===1&&!data.school?schools[0]:schools.find(s=>s.key===data.school)
     if(!choice)return fail('school')
     auth.schools=[choice.id]
    }
    data.address=actor.origin+prefix
   }
   let result
   try{result=engine.call(auth,data)}
   catch(error){
    if(data.op==='state'&&data.probe===true&&error instanceof RoomError&&['missing','rejoin'].includes(error.message))
     return Response.json({absent:true},{headers:baseHeaders})
    throw error
   }
   const headers=new Headers(baseHeaders)
   if(!managed&&(result.token||result.drop)){
    const age=result.drop?0:lifetime/1000
    headers.set('Set-Cookie',name+'='+(result.token||'')+'; Max-Age='+age+'; Path='+prefix+'/api/classroom; HttpOnly; SameSite=Strict'+(origin.startsWith('https:')?'; Secure':''))
   }
   return Response.json(result.data,{headers})
  }catch(err){
   const key=err instanceof RoomError?err.message:'invalid'
   return fail(key,key==='forbidden'||key==='rejoin'?403:key==='missing'?404:key==='large'?413:400)
  }
 }
 return {post,stop(){clearInterval(expires);engine.clear()},size:engine.size}
}
const pool=Symbol.for('dd365.paper-exchange.volatile')
export function handleClassroom(req,actor){
 const registry=globalThis[pool]??=service()
 return registry.post(req,actor)
}
