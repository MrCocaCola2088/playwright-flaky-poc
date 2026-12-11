import { type Page, type Locator, expect } from '@playwright/test';

export class DashboardPage {
  readonly page: Page;
  readonly reportsNav: Locator;

  constructor(page: Page) {
    this.page = page;
    this.reportsNav = page.getByTestId('reports-nav');
  }

  async expectReady() {
    await expect(this.page.getByTestId('dashboard-ready')).toBeVisible();
    await expect(this.page.getByTestId('tenant-switcher')).toBeVisible();
  }

  async goToReports() {
    await this.reportsNav.click();
    await expect(this.page.getByTestId('report-table')).toBeVisible();
  }
}
