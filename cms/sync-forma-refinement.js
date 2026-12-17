import {readFileSync} from 'node:fs'
import {getCliClient} from 'sanity/cli'
const client=getCliClient({apiVersion:'2025-02-19'})
const fields=JSON.parse(readFileSync(new URL('./forma-refinement-fields.json',import.meta.url),'utf8'))
const current=await client.getDocument('project-forma')
if(!current) throw new Error('FORMA document missing')
await client.patch(current._id).ifRevisionId(current._rev).set(fields).commit()
console.log('FORMA editorial fields updated.')
