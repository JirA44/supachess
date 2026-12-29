const {defineConfig}=require('@playwright/test');
module.exports = defineConfig({
  testDir: "./tests/e2e", timeout: 60000, retries: 0, workers: 2,
  use: {
    baseURL: process.env.SUPACHESS_BASE_URL || "http://127.0.0.1:4173",
    browserName: "chromium", headless: true, trace: "retain-on-failure", screenshot: "only-on-failure",
    launchOptions: process.env.SUPACHESS_BASE_URL ? {} : {
      args: ["--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1", "--disable-background-networking"]
    }
  },
  webServer: process.env.SUPACHESS_BASE_URL ? undefined : {
    command: "node scripts/serve-test.cjs", url: "http://127.0.0.1:4173", reuseExistingServer: !process.env.CI
  }
});
