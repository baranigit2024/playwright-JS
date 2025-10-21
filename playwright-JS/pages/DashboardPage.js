import { expect } from '@playwright/test';

export class DashboardPage {
  constructor(page) {
    this.page = page;
    this.header = page.locator('h6');
    this.detailButton = page.locator('button.oxd-icon-button.oxd-icon-button--danger.orangehrm-report-icon');
  }

  async verifyDashboardHeader() {
    await expect(this.header).toHaveText('Dashboard');
  }

  async clickDetailButton() {
    await this.detailButton.click();
  }
}