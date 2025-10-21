import { expect } from '@playwright/test';

export class InfoPage {
  constructor(page) {
    this.page = page;
    this.header = page.locator('h6');
    this.editButton = page.locator('button.oxd-button.oxd-button--medium.oxd-button--secondary.orangehrm-left-space');
  }

  async verifyInfoHeader() {
    await expect(this.header.first()).toHaveText('PIM');
  }

  async clickEditButton() {
    await this.editButton.click();
  }
}