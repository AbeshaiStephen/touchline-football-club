import { defineConfig, devices } from '@playwright/test';
const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3000';
const executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH;
export default defineConfig({
  testDir:'./tests/browser',
  fullyParallel:false,
  timeout:30000,
  use:{baseURL,trace:'retain-on-failure',launchOptions:executablePath?{executablePath}:undefined},
  projects:[{name:'desktop',use:{...devices['Desktop Chrome']}},{name:'mobile',use:{...devices['iPhone 13'],browserName:'chromium'}}],
  webServer:process.env.PLAYWRIGHT_EXTERNAL_SERVER ? undefined : {command:'npm run dev',url:baseURL,reuseExistingServer:!process.env.CI,timeout:120000}
});
