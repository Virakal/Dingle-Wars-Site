import { expect, type BrowserContext, type Locator, type Page } from '@playwright/test';

// The site is only served locally, so nothing else is allowed. Maps, analytics and web fonts would change
// baselines without any change to the site.
const allowedHosts = new Set(['localhost']);

export async function blockThirdParties(context: BrowserContext) {
	await context.route('**/*', (route) => {
		const { hostname } = new URL(route.request().url());
		return allowedHosts.has(hostname) ? route.continue() : route.abort();
	});
}

// Only the site's own content, so these are masked only if a page is added that shows personal data
const maskSelectors = ["a[href^='mailto:']", 'img.avatar', '[data-visual-mask]', 'iframe'];

type ScreenshotOptions = {
	/** Extra locators to mask on this page. */
	mask?: Locator[];
};

export async function expectPageScreenshot(
	page: Page,
	name: string,
	{ mask = [] }: ScreenshotOptions = {},
) {
	await page.waitForLoadState('networkidle');

	await expect(page).toHaveScreenshot(`${name}.png`, {
		fullPage: true,
		mask: [...maskSelectors.map((selector) => page.locator(selector)), ...mask],
		maskColor: '#888888',
	});
}
