import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';

/**
 * @site Navigation Context
 * -----------------------------------------------
 * Application: Multi-tenant SaaS Demo (HumanEvolution)
 * Entry:       /login
 * Happy path:  /login → /dashboard → /reports → /reports/export
 *
 * Key HTML elements & preferred selectors (prefer data-testid):
 *   - [data-testid="email-input"]              Login email field
 *   - [data-testid="password-input"]           Login password
 *   - [data-testid="submit-login"]             Login button
 *   - [data-testid="tenant-switcher"]          Tenant selector (post-login)
 *   - nav[aria-label="Main"] a[href="/dashboard"]
 *   - [data-testid="reports-nav"]              Reports menu item
 *   - [data-testid="export-button"]            Export report button
 *   - [data-testid="report-table"]             Reports table
 *
 * Known dynamic / flaky regions:
 *   - Toast notifications (role="status" or [data-testid="toast"])
 *   - Loading skeletons on report table ([data-testid="skeleton"])
 *   - Async export job status badge (polling region)
 *   - Tenant context switcher (network race on first load)
 *
 * Agent / MCP notes:
 *   Prefer getByTestId over CSS/XPath.
 *   After login wait for [data-testid="dashboard-ready"] or network idle.
 *   Quarantine tests tagged @flaky or @quarantine in CI via grepInvert.
 *   Use test.info().retry for adaptive waits on known flaky regions.
 * -----------------------------------------------
 */

test.describe('Flaky Quarantine & Smart Retry', () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login('demo@humanevolution.online', 'demo');
  });

  test('dashboard loads and navigates to reports', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.expectReady();
    await dashboard.goToReports();
    await expect(page.getByTestId('report-table')).toBeVisible();
  });

  // Example of a known flaky test that should be quarantined
  test('export report with adaptive retry @flaky', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.goToReports();

    // Adaptive wait: on retry, wait longer for async export status
    const timeout = test.info().retry > 0 ? 15000 : 5000;
    await page.getByTestId('export-button').click();
    await expect(page.getByTestId('export-status')).toHaveText(/complete|ready/i, { timeout });
  });
});
