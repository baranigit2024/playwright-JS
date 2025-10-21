// myInfor.spec.js
import { test } from '@playwright/test';
import { InfoPage } from '../pages/InfoPage.js';

test.describe('launch info page', () => {
  test('navigate to info page without login', async ({ page }) => {
    const infoPage = new InfoPage(page);

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/pim/viewPersonalDetails/empNumber/7');
    await infoPage.verifyInfoHeader();
    await infoPage.clickEditButton();
  });
});
































/*
import { chromium } from "playwright";
import { test, expect } from "@playwright/test";


test.describe("launch info page", () => {
  test("navigate to info page with out login", async ({ page }) => {
    //const context = await browser.newContext({ storageState: "user.json" });
    //const page = await context.newPage();
    await page.goto("https://opensource-demo.orangehrmlive.com/web/index.php/pim/viewPersonalDetails/empNumber/7");
    const info = page.locator("h6");
    await expect(info.first()).toHaveText("PIM");

    await page.locator("button.oxd-button.oxd-button--medium.oxd-button--secondary.orangehrm-left-space").click();
  });
});
//manda akhil user

*/