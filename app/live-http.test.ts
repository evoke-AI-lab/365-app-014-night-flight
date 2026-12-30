import {it,expect,vi,afterEach} from 'vitest'

const {getUser}=vi.hoisted(()=>({getUser:vi.fn()}))
vi.mock('server-only',()=>({}))
vi.mock('@/lib/user',()=>({getUser}))
import {POST} from '@/app/api/classroom/route'

const portal='https://classroom.example.invalid',slug='/night-flight'
const teacher={id:'staff-014',token:'private-staff-test-value',userType:'school',schools:[{id:'A',name:'School A',role:'TEACHER'},{id:'B',name:'School B',role:'STUDENT'}]}
const pupil={id:'pupil-01',token:'private-student-test-value',userType:'school',schools:[{id:'A',name:'School A',role:'STUDENT'}]}
const local={id:'local',token:null,userType:'local',schools:[]}
async function post(user:unknown,data:object,cookie='',origin=portal,format='application/json',host=new URL(origin).host){
 getUser.mockResolvedValue(user)
 const req=new Request(origin+(origin===portal?slug:'')+'/api/classroom',{
  method:'POST',headers:{origin,host,cookie,'content-type':format},body:JSON.stringify(data)
 })
 const prior=getUser.mock.calls.length
 const res=await POST(req)
 expect(getUser).toHaveBeenCalledTimes(prior+1)
 expect(res.headers.get('cache-control')).toContain('no-store')
 const body=await res.json()
 expect(JSON.stringify(body)).not.toMatch(/private-staff-test-value|private-student-test-value|staff-014|pupil-01/)
 const header=res.headers.get('set-cookie')||''
 return {body,status:res.status,header,cookie:header.split(';')[0]}
}
afterEach(()=>{vi.unstubAllEnvs();vi.clearAllMocks()})
it('checks getUser, origin and JSON, then uses verified accounts across browsers and refuses cookie or role impersonation',async()=>{
 vi.stubEnv('PORTAL_URL',portal)
 vi.stubEnv('NEXT_PUBLIC_BASE_PATH',slug)
 const options={role:'teacher',op:'options'}
 const create={role:'teacher',op:'create',title:'Cold water'}
 expect((await post(null,options)).status).toBe(401)
 expect((await post(pupil,create)).status).toBe(403)
 expect((await post(teacher,create,'','https://other.example.invalid')).status).toBe(403)
 expect((await post(teacher,create,'',portal,'text/plain')).status).toBe(415)
 expect((await post(teacher,options)).body).toEqual({managed:true,schools:[{key:expect.any(String),name:'School A'}]})
 expect((await post({...teacher,userType:'personal'},create)).status).toBe(403)
 expect((await post(teacher,{...create,address:'https://other.example.invalid'})).status).toBe(400)
 expect((await post(teacher,{...create,host:'127.0.0.1'})).status).toBe(400)
 const open=await post(teacher,create)
 expect(open.body.address).toBe(portal+slug)
 expect(open.header).toBe('')
 expect((await post({...teacher,token:'fresh-signed'}, {role:'teacher',op:'state'})).body.code).toBe(open.body.code)
 const code=open.body.code
 const join={op:'join',role:'student',code,alias:'007'}
 expect((await post({...pupil,schools:[{id:'B',name:'School B',role:'STUDENT'}]},join)).status).toBe(403)
 const player=await post(pupil,join)
 expect(player.header).toBe('')
 expect((await post({...pupil,token:'rotated'}, {role:'student',op:'state',code},'p14-student=unrelated')).body.mine.alias).toBe('007')
 expect((await post({...pupil,id:'another'},join)).body.error).toBe('taken')
 expect((await post({...pupil,userType:'personal'},join)).status).toBe(403)
 expect((await post(pupil,{role:'teacher',op:'close',code},player.cookie)).status).toBe(403)
 expect((await post({...teacher,id:'other-staff'},{role:'teacher',op:'state',code},open.cookie)).status).toBe(403)
 expect((await post({...pupil,id:'new-pupil'},{role:'student',op:'state',code},player.cookie)).status).toBe(403)
 expect((await post(pupil,{role:'student',op:'state',code},player.cookie)).body.mine.alias).toBe('007')
 const projection=await post(teacher,{role:'display',op:'state',code},open.cookie)
 expect(projection.body.players).toBeUndefined()
 expect(projection.body.bank).toBeUndefined()
 const closed=await post(teacher,{role:'teacher',op:'close',code},open.cookie)
 expect(closed.header).toBe('')
 expect((await post(pupil,{role:'student',op:'state',code},player.cookie)).status).toBe(404)
})
it('limits Next standalone hosting to its own loopback origin, with a private cookie per role',async()=>{
 vi.stubEnv('PORTAL_URL','')
 vi.stubEnv('NEXT_PUBLIC_BASE_PATH','')
 const origin='http://127.0.0.1:3651',options={op:'options',role:'teacher'}
 expect((await post(local,options,'','http://192.168.52.23:3651')).status).toBe(403)
 expect((await post(local,options,'',origin,'application/json','wrong.invalid')).status).toBe(403)
 const list=await post(local,options,'',origin)
 expect(list.body).toEqual({schools:[],managed:false})
 const open=await post(local,{...options,op:'create',title:'Rehearsal'},'',origin)
 expect(open.header).toContain('Path=/api/classroom; HttpOnly; SameSite=Strict')
 const who={role:'student',op:'state',code:open.body.code}
 expect((await post(local,{...who,probe:true},'',origin)).body).toEqual({absent:true})
 expect((await post(local,who,'',origin)).status).toBe(403)
 expect((await post(local,{role:'student',op:'join',code:open.body.code,alias:'a'.repeat(65536)},'',origin)).status).toBe(413)
 expect((await post(local,{...options,op:'close',code:open.body.code},open.cookie,origin)).body.closed).toBe(true)
})

it('requires one current teaching school and keeps the choice stable when memberships reorder',async()=>{
 vi.stubEnv('PORTAL_URL',portal)
 vi.stubEnv('NEXT_PUBLIC_BASE_PATH',slug)
 const schoolA={id:'school-A',name:'Academy',role:'ADMIN'}
 const schoolB={id:'school-B',name:'College',role:'TEACHER'}
 const schoolC={id:'school-C',name:'Other',role:'STUDENT'}
 const host={...teacher,id:'staff-multiple',schools:[schoolA,schoolB,schoolC]}
 const options=await post(host,{op:'options',role:'teacher'})
 expect(options.body.schools.map((s:{name:string})=>s.name)).toEqual(['Academy','College'])
 expect(JSON.stringify(options.body)).not.toMatch(/school-A|school-B|school-C|staff-multiple/)
 const create={op:'create',role:'teacher',title:'Keep it cool'}
 expect((await post(host,create)).body.error).toBe('school')
 expect((await post(host,{...create,school:'unavailable'})).body.error).toBe('school')
 const room=await post({...host,schools:[schoolB,schoolA,schoolC]},{...create,school:options.body.schools[0].key})
 const {code}=room.body
 expect(code).toMatch(/^\d{6}$/)
 const join={role:'student',op:'join',code,alias:'007'}
 expect((await post({...pupil,schools:[{...schoolB,role:'STUDENT'}]},join)).status).toBe(403)
 expect((await post({...pupil,schools:[{...schoolA,role:'STUDENT'}]},join)).body.mine.alias).toBe('007')
 const state={role:'teacher',op:'state',code}
 expect((await post({...host,schools:[schoolB,{...schoolA,role:'STUDENT'}]},state)).status).toBe(403)
 expect((await post({...host,schools:[schoolB]},{...state,role:'display'})).status).toBe(403)
 expect((await post(host,{...state,op:'close'})).body.closed).toBe(true)
})
