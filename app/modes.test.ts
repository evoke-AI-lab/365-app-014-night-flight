import {it,expect} from 'vitest'
import {activity,dd365Lessons} from '@/lib/i18n'
import {manifest} from '@/lib/config'
import slot from '../lesson/release.json'
const routes='../lesson/modes.mjs'
it('opens at two mode choices except for an explicit task, a file path or a direct room link',async()=>{
 const {startMode}=await import(routes)
 for(const search of ['','?view=main','?mode=x','?tour=1'])expect(startMode(search,false,0)).toBe('home')
 for(const search of ['?mode=student','?mode=write','?source=2','?prepare=5'])expect(startMode(search,false,0)).toBe('')
 expect(startMode('?mode=teacher',false,0)).toBe('teacher')
 expect(startMode('?mode=join',false,0)).toBe('student')
 expect(startMode('?mode=student&room=421607',false,0)).toBe('student')
 expect(startMode('?room=421607',false,0)).toBe('student')
 expect(startMode('?mode=display&room=421607',false,0)).toBe('display')
 for(const i of [0,1,2])expect(startMode('?mode=teacher&ddstep=1',true,i)).toBe('')
 for(const i of [1,2])expect(startMode('?mode=teacher',false,i)).toBe('')
})
it('builds join and projector URLs without carrying a writer, session or task in the URL',async()=>{
 const {invitation}=await import(routes)
 const p='https://class.example.invalid/night-flight'
 expect(invitation(p+'?source=2#Review','student','423456')).toBe(p+'?mode=student&room=423456#Author')
 expect(invitation(p,'display','543210')).toBe(p+'?mode=display&room=543210#Author')
 expect(invitation('http://localhost:3651','student','123456')).toBe('http://localhost:3651/?mode=student&room=123456#Author')
})

it('keeps the registered night-flight route independent of W14 work, exercise and response identities',async()=>{
 const lesson=dd365Lessons.main
 expect([manifest.slug,slot.key,slot.slug,lesson.slug]).toEqual(Array(4).fill('night-flight'))
 expect([slot.workKey,lesson.id]).toEqual(['paper-exchange','paper-exchange'])
 const load=(name:string)=>import('../lesson/'+name+'.mjs')
 const {notebook}=await load('work')
 const {initial,valid}=await load('profile')
 const {card,classTask,readCard,pressUrl}=await load('room/model')
 const codes=activity.tasks.map(task=>task.code)
 const make=(key:string)=>notebook({key,codes,initial:(i:number)=>initial(i,'zh-HK'),valid})
 const legacy=make('paper-exchange'),current=make(lesson.id)
 // Synthetic W14 item from the earlier Paper Exchange trial.
 const author={paper:{
  id:'0B1BF32AB3A46D',author:'W14',title:'哪個袋較保冷？',subject:'常識科',minutes:10,
  context:'學校旅行前，兩組在同一課室把等量的水裝進相同的水瓶，同時放入甲、乙兩個保冷袋。模擬紀錄顯示，20 分鐘內，甲瓶水溫由 4°C 升至 10°C，乙瓶由 8°C 升至 12°C。',
  items:[{type:'short',points:5,stem:'兩瓶水各升溫多少？能否判斷哪個袋較保冷？請解釋理由，並建議怎樣重測。',
   options:[],topic:'公平測試與證據',key:[],reason:'甲升 6°C、乙升 4°C、未能判斷、起始水溫不同、改用相同起始水溫重測，各得 1 分。接受意思相同的表述。'}],
 }}
 expect(legacy.set('Author',author)).toBe(true)
 const original=legacy.request().text
 expect(current.open(original,current.revision())).toBe(true)
 expect(current.get('Author')).toEqual(author)
 expect(legacy.read(current.request().text).Author).toEqual(author)
 const packet=current.packet('Author','revise',author)
 expect(legacy.exercise(packet).value).toEqual(author)
 const answers=['甲升 6°C，乙升 4°C。','','']
 const response=card(lesson,answers,classTask(lesson,0))
 expect(JSON.parse(response)).toMatchObject({id:'paper-exchange',version:3})
 expect(readCard({...lesson,id:'paper-exchange'},response,{withActivity:true}).answers).toEqual(answers)
 expect(pressUrl('https://school.example/','/night-flight',lesson,0)).toBe('https://school.example/night-flight?ddstep=1#Author')
 const other=(raw:string)=>raw.replace('paper-exchange','night-flight')
 expect(()=>current.read(other(original))).toThrow()
 expect(()=>current.exercise(other(packet))).toThrow()
 expect(()=>readCard(lesson,other(response))).toThrow()
})
