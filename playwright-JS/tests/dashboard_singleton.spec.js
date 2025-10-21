//dashboard_singleton.spec.js
import { test } from '@playwright/test';
import { setupTestEnvironment } from '../config/browserManager.js';
import { DashboardPage } from '../pages/DashboardPage.js'


test('navigate to dashboard page with SSO session', async () => {
  const { page, context } = await setupTestEnvironment();
  const dashboardPage = new DashboardPage(page);

  await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
  await page.waitForTimeout(5000);

  await dashboardPage.verifyDashboardHeader();
  await dashboardPage.clickDetailButton();

  await context.close();
});











































































/*
import { test, expect } from '@playwright/test';
//import { setupTestEnvironment } from '../config/testSetup.js';
import { setupTestEnvironment } from '../config/browserManager.js';

test('navigate to dashboard page with SSO session', async () => {
  const { page, context } = await setupTestEnvironment();

  await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
  await page.waitForTimeout(5000); // Waits for 5 seconds
  const dashboard = page.locator('h6');
  await expect(dashboard).toHaveText('Dashboard');
  await page.locator("button.oxd-icon-button.oxd-icon-button--danger.orangehrm-report-icon").click();
  await context.close();
});

*/