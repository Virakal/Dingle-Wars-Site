import { test } from '@playwright/test';
import { blockThirdParties, expectPageScreenshot } from './helpers';

test.beforeEach(async ({ context }) => {
	await blockThirdParties(context);
});

// One page per layout: the home index, a section index, a character sheet, a place, a session and a rules page
const pages = [
	{ name: 'home', path: '/' },
	{ name: 'characters', path: '/Characters/' },
	{ name: 'npc-dax', path: '/Characters/NPC/Dax/' },
	{ name: 'pc-luca', path: '/Characters/PCs/Luca/' },
	{ name: 'place-infinity-dome', path: '/Places/Infinity%20Station/Infinity%20Dome/' },
	{ name: 'session-4', path: '/Session/Session%204/' },
	{ name: 'rules', path: '/Rules/' },
];

for (const { name, path } of pages) {
	test(name, async ({ page }) => {
		await page.goto(path);
		await expectPageScreenshot(page, name);
	});
}
