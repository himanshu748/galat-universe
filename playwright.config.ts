import {defineConfig} from '@playwright/test'
export default defineConfig({
  testMatch: '**/tests/*.spec.ts',
  workers:1, reporter:'list',
  use: {channel: process.env.PW_CHANNEL || 'chrome',reducedMotion:'reduce'},
  webServer:{command:'GU_LOCAL_CLASS=1 npm run start -- --hostname 127.0.0.1 --port 34761',url:'http://127.0.0.1:34761',timeout:30000,reuseExistingServer:false}
})
