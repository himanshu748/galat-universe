import {createRequire} from 'node:module'
const require = createRequire(import.meta.url)
const adapter=process.env.GALAT_AMPLIFY === '1'
  ? {adapterPath: require.resolve('@aws-amplifygen3/adapter-nextjs')}
  : {}

export default {...adapter, serverExternalPackages:['@electric-sql/pglite']}
