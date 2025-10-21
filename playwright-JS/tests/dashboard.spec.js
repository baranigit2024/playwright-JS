// dashboard.spec.js
import { chromium } from "playwright";
import { test, expect } from "@playwright/test";


test.describe.skip("launch dashboard page", () => {
  test("navigate to dashboard page with out login", async ({ page }) => {
    //const context = await browser.newContext({ storageState: "user.json" });
    //const page = await context.newPage();
  //  await page.goto( "https://opensource-demo.orangehrmlive.com/web/index.php/auth/login");
     await page.goto("https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index");
    const dashboard = page.locator("h6");
    await expect(dashboard).toHaveText("Dashboard");
    await page.locator("button.oxd-icon-button.oxd-icon-button--danger.orangehrm-report-icon").click();
  });
});


//button.oxd-icon-button.oxd-icon-button--danger.orangehrm-report-icon