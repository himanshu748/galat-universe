// Single-process, disposable local server for classroom workshops and tests.
// Never selected when the app has an Amplify backend URL.
import {readFile,readdir} from 'node:fs/promises'
import {PGlite} from '@electric-sql/pglite'

export async function makeLocalClass(){
  const folder=process.cwd()+'/migrations/'
  const db=new PGlite()
  await db.exec('create role anon; create role authenticated; create role service_role bypassrls;')
  for(const name of (await readdir(folder)).filter(n=>n.endsWith('.sql')).sort())await db.exec(await readFile(folder+name,'utf8'))
  await db.exec('set role service_role')
  return db
}
export type Tally={law:string,kept:number,changed:number}
type GlobalDB=typeof globalThis & {guLocalDB?:Promise<PGlite>}
async function localDb(){
  const store=globalThis as GlobalDB
  store.guLocalDB??=makeLocalClass().then(db=>{
    setInterval(()=>{void db.query('select gu_expire()').catch(()=>console.error('Local expiry check failed'))},60000).unref()
    return db
  }).catch(error=>{delete store.guLocalDB;throw error})
  return store.guLocalDB
}
export async function localClass(args:(number|string|null)[]){
  const db=await localDb()
  const res=await db.query<{reply:Record<string,unknown>}>('select public.gu_dispatch($1,$2,$3,$4,$5,$6) as reply',args)
  return {data:res.rows[0].reply,error:null}
}
export async function localAtlas(vote:[string,boolean]|null){
  const db=await localDb()
  const res=vote?await db.query<{reply:Tally[]}>('select public.gu_atlas_add($1,$2) as reply',vote)
    :await db.query<{reply:Tally[]}>('select public.gu_atlas_read() as reply')
  return {data:res.rows[0].reply,error:null}
}
export async function localSweep(){
  const db=await localDb()
  return (await db.query<{n:number}>('select gu_expire() as n')).rows[0].n
}
