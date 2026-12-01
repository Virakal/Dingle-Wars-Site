import { defineConfig, devices } from '@playwright/test';
import { browserPort, sitePort } from './tests/visual/ports';

export default defineConfig({
	testDir: 'tests/visual',
	fullyParallel: false,
	workers: 1,
	reporter: [['list'], ['html', { open: 'never' }]],
	globalSetup: './tests/visual/global-setup.ts',
	// The browser always runs in Docker, so baselines are the same on every OS and don't need a platform in their names.
	snapshotPathTemplate: '{snapshotDir}/{testFileDir}/{testFileName}-snapshots/{arg}{-projectName}{ext}',
	use: {
		baseURL: `http://localhost:${sitePort}/`,
		locale: 'en-GB',
		timezoneId: 'Europe/London',
		connectOptions: {
			wsEndpoint: `ws://127.0.0.1:${browserPort}/`,
			// Lets the browser in Docker reach the site at this machine's localhost
			exposeNetwork: '<loopback>',
		},
	},
	expect: {
		toHaveScreenshot: {
			animations: 'disabled',
			caret: 'hide',
		},
	},
	// Every page at three widths, all in Chromium so one browser renders every baseline
	projects: [
		{
			name: 'desktop',
			device: devices['Desktop Chrome'],
			viewport: { width: 1280, height: 800 },
		},
		// The theme's mobile breakpoint: 16rem + 20rem × 1.2 + 16rem = 56rem = 896px. The menu collapses at or below it.
		{
			name: 'tablet',
			device: devices['Desktop Chrome'],
			viewport: { width: 896, height: 1024 },
		},
		{
			name: 'mobile',
			device: devices['Pixel 7'],
			viewport: devices['Pixel 7'].viewport,
		},
	].map(({ name, device, viewport }) => ({
		name,
		testMatch: /.*\.spec\.ts/,
		use: { ...device, viewport },
	})),
});
