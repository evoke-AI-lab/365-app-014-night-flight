type Actor = {origin:string,base:string,account:string,mayOpen:boolean,schools:string[],teacherSchools:Array<{id:string,name:string}>,managed:boolean}
export function localName(value:string): boolean
export function handleClassroom(request:Request, actor:Actor): Promise<Response>
