// Explicit opt-in for a trusted local network. Bind a single private address.
import {networkInterfaces} from 'node:os'
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const addresses=Object.values(networkInterfaces()).flat()
  .filter(x=>x?.family==='IPv4'&&!x.internal&&/^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(x.address))
  .map(x=>x.address)
const address=process.argv[2]||(addresses.length===1?addresses[0]:null)
if(!address||!addresses.includes(address)){
  console.error(addresses.length?'Choose one trusted Wi-Fi address and run npm run classroom:lan -- <address>':'Connect to a trusted private Wi-Fi network.')
  for(const a of addresses)console.error(a)
  process.exit(1)
}
if(process.env.AMPLIFY_BACKEND_URL){console.error('Unset AMPLIFY_BACKEND_URL before running local mode.');process.exit(1)}
console.log('Local HTTP demo for trusted devices only. Anyone on this network can open the app. Ctrl+C stops the class.')
const child=spawn(process.execPath,[fileURLToPath(new URL('../node_modules/next/dist/bin/next',import.meta.url)),'start','--hostname',address,'--port','34763'],{stdio:'inherit',env:{...process.env,GU_LOCAL_CLASS:'1'}})
child.on('spawn',()=>console.log('Open the teacher page here to generate matching phone invitations: http://'+address+':34763/classroom'))
child.on('exit',code=>{process.exitCode=code??0})
