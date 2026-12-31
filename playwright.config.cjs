const {defineConfig}=require('@playwright/test');
const port = Number(process.env.SUPACHESS_TEST_PORT) || 4173;
module.exports = defineConfig({
  testDir: "./tests/e2e", timeout: 60000, retries: 0, workers: 2,
  use: {
    baseURL: process.env.SUPACHESS_BASE_URL || `http://127.0.0.1:${port}`,
    browserName: "chromium", headless: true, trace: "retain-on-failure", screenshot: "only-on-failure",
    launchOptions: process.env.SUPACHESS_BASE_URL ? {} : {
      args: ["--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1", "--disable-background-networking"]
    }
  },
  webServer: process.env.SUPACHESS_BASE_URL ? undefined : {
    command: "node scripts/serve-test.cjs", url: `http://127.0.0.1:${port}`, reuseExistingServer: !process.env.CI
  }
});
