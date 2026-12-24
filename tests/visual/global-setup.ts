import { execFileSync, spawn } from 'node:child_process';
import { browserPort, sitePort } from './ports';

const siteUrl = `http://localhost:${sitePort}/`;

function compose(args: string[]) {
	// One browser container per port, so checkouts using different ports can run the tests at the same time
	execFileSync(
		'docker',
		['compose', '-p', `dingle-wars-visual-tests-${browserPort}`, '--profile', 'visual-tests', ...args],
		{ stdio: 'inherit' },
	);
}

// Hugo serves the site on the host, so its output matches the checkout the tests run from
async function startSite() {
	const hugo = spawn(
		'hugo',
		['server', '--bind', '127.0.0.1', '--port', sitePort, '--baseURL', siteUrl, '--disableLiveReload'],
		{ stdio: ['ignore', 'ignore', 'inherit'] },
	);

	for (let attempt = 0; attempt < 60; attempt++) {
		try {
			if ((await fetch(siteUrl)).ok) {
				return hugo;
			}
		} catch {
			// Not listening yet
		}

		await new Promise((resolve) => setTimeout(resolve, 500));
	}

	hugo.kill();
	throw new Error(`Hugo did not start on ${siteUrl}`);
}

// Starts the site and the browser before the tests, and stops them afterwards, even if tests fail
export default async function globalSetup() {
	const hugo = await startSite();

	try {
		compose(['up', '-d', '--wait', 'playwright']);
	} catch (error) {
		// A failed start can leave the container created, and the teardown below never runs
		compose(['down']);
		hugo.kill();
		throw error;
	}

	return () => {
		compose(['down']);
		hugo.kill();
	};
}
