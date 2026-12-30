import {createRequire} from 'node:module'
const require = createRequire(import.meta.url)
const adapter=process.env.GALAT_AMPLIFY === '1'
  ? {adapterPath: require.resolve('@aws-amplifygen3/adapter-nextjs')}
  : {}

const headers=async()=>[{source:'/:path*',headers:[
  {key:'X-Content-Type-Options',value:'nosniff'},
  {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
  {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'},
  {key:'Strict-Transport-Security',value:'max-age=31536000'}
]},{source:'/classroom',headers:[{key:'X-Frame-Options',value:'DENY'}]}]

export default {...adapter,headers, serverExternalPackages:['@electric-sql/pglite']}
