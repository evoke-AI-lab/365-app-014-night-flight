import {getUser} from '@/lib/user'
import {getPortalUrl} from '@/lib/config'
import {handleClassroom,localName} from '@/classroom/http.mjs'

export const runtime='nodejs'
export const dynamic='force-dynamic'
const reject=(status:number, error:string)=>Response.json({error},{status,headers:{'Cache-Control':'private, no-store'}})

export async function POST(request:Request){
 const user=await getUser()
 if(!user)return reject(401,'signin')
 if(!/^application\/json(?:[; ]|$)/i.test(request.headers.get('content-type')||''))return reject(415,'json')
 const configured=getPortalUrl()
 const origin=request.headers.get('origin')
 if(!origin)return reject(403,'forbidden')
 const source=URL.parse(origin)
 if(!source||source.origin!==origin)return reject(403,'forbidden')
 if(configured?new URL(configured).origin!==origin:source.host!==request.headers.get('host'))return reject(403,'forbidden')
 const member=user.userType==='school'
 const schools=member?user.schools.filter(s=>s.id.trim()):[]
 const owns=schools.filter(s=>s.role==='TEACHER'||s.role==='ADMIN')
 const managed=!!configured
 const canOpen=managed?owns.length>0:user.userType==='local'&&localName(source.hostname)
 return handleClassroom(request,{
  origin,base:process.env.NEXT_PUBLIC_BASE_PATH||'',managed,
  mayOpen:canOpen,account:managed?user.id:'',
  schools:schools.map(s=>s.id),teacherSchools:owns.map(({id,name})=>({id,name})),
 })
}
