// browserManager.js
import { chromium } from 'playwright';

let browserInstance = null;

// Browser is singleton, context is always new
export async function getBrowserInstance() {
  if (!browserInstance) {
    browserInstance = await chromium.launch({ headless: false });
  }
  return browserInstance;
}

export async function createAuthContext(storageStateFile = 'user.json') {
  const browser = await getBrowserInstance();
  return await browser.newContext({ storageState: storageStateFile });
}

export async function closeBrowser() {
  if (browserInstance) {
    await browserInstance.close();
    browserInstance = null;
  }
}
