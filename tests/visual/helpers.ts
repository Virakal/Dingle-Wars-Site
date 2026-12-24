import { expect, type BrowserContext, type Page } from '@playwright/test';

// The site is only served locally, so nothing else is allowed. Maps, analytics and web fonts would change
// baselines without any change to the site.
const allowedHosts = new Set(['localhost']);

export async function blockThirdParties(context: BrowserContext) {
	await context.route('**/*', (route) => {
		const { hostname } = new URL(route.request().url());
		return allowedHosts.has(hostname) ? route.continue() : route.abort();
	});
}

export async function expectPageScreenshot(page: Page, name: string) {
	await page.waitForLoadState('networkidle');

	await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true });
}
