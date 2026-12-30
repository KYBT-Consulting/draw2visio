/**
 * Runs the real draw.io editor in headless Chrome for the tests: serves the
 * draw.io webapp folder with harness.html and this repository, starts Chrome
 * and drives the page over the DevTools protocol (no dependencies).
 *
 * DRAWIO_WEBAPP: the folder src/main/webapp of a jgraph/drawio checkout
 * (scripts/fetch-drawio-webapp.sh fetches one to .drawio-webapp).
 * CHROME: the Chrome or Chromium binary (else found on the PATH).
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { spawn, execFileSync } = require('child_process');

const repoDir = path.join(__dirname, '..', '..');

const mimeTypes = {
	'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
	'.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
	'.gif': 'image/gif', '.jpg': 'image/jpeg', '.txt': 'text/plain',
	'.xml': 'text/xml', '.woff2': 'font/woff2', '.woff': 'font/woff'
};

function findWebapp()
{
	const candidates = [process.env.DRAWIO_WEBAPP, path.join(repoDir, '.drawio-webapp', 'src', 'main', 'webapp')];

	for (const dir of candidates)
	{
		if (dir && fs.existsSync(path.join(dir, 'js', 'app.min.js')))
		{
			return dir;
		}
	}

	throw new Error('No draw.io webapp found: set DRAWIO_WEBAPP to the src/main/webapp folder of jgraph/drawio, ' +
		'or run scripts/fetch-drawio-webapp.sh');
}

function findChrome()
{
	if (process.env.CHROME)
	{
		return process.env.CHROME;
	}

	for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'chrome'])
	{
		try
		{
			return execFileSync('which', [name], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
		}
		catch (e)
		{
			// next
		}
	}

	const mac = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

	if (fs.existsSync(mac))
	{
		return mac;
	}

	throw new Error('Chrome not found: set CHROME to its binary');
}

function serve(webappDir)
{
	const server = http.createServer((req, res) =>
	{
		let urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
		let file;

		if (urlPath == '/__harness__.html')
		{
			file = path.join(__dirname, 'harness.html');
		}
		else if (urlPath.startsWith('/__d2v__/'))
		{
			file = path.join(repoDir, urlPath.substring('/__d2v__/'.length));
		}
		else
		{
			file = path.join(webappDir, urlPath);
		}

		const root = urlPath.startsWith('/__d2v__/') ? repoDir : (urlPath == '/__harness__.html' ? __dirname : webappDir);

		if (!path.resolve(file).startsWith(path.resolve(root)))
		{
			res.writeHead(403).end();
			return;
		}

		fs.readFile(file, (err, data) =>
		{
			if (err)
			{
				res.writeHead(404).end();
			}
			else
			{
				res.writeHead(200, { 'Content-Type': mimeTypes[path.extname(file).toLowerCase()] || 'application/octet-stream' });
				res.end(data);
			}
		});
	});

	return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function waitForFile(file, timeout)
{
	const start = Date.now();

	while (!fs.existsSync(file) || fs.readFileSync(file, 'utf8').split('\n').length < 2)
	{
		if (Date.now() - start > timeout)
		{
			throw new Error('Chrome did not start');
		}

		await new Promise((r) => setTimeout(r, 50));
	}

	return fs.readFileSync(file, 'utf8');
}

class Cdp
{
	constructor(ws)
	{
		this.ws = ws;
		this.nextId = 1;
		this.pending = new Map();
		this.logs = [];

		ws.addEventListener('message', (evt) =>
		{
			const msg = JSON.parse(evt.data);

			if (msg.id != null && this.pending.has(msg.id))
			{
				const { resolve, reject } = this.pending.get(msg.id);
				this.pending.delete(msg.id);
				msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
			}
			else if (msg.method == 'Runtime.exceptionThrown')
			{
				this.logs.push('exception: ' + msg.params.exceptionDetails.text + ' ' +
					((msg.params.exceptionDetails.exception || {}).description || ''));
			}
			else if (msg.method == 'Runtime.consoleAPICalled' && msg.params.type == 'error')
			{
				this.logs.push('console.error: ' + msg.params.args.map((a) => a.value || a.description).join(' '));
			}
		});
	}

	send(method, params)
	{
		const id = this.nextId++;
		this.ws.send(JSON.stringify({ id, method, params: params || {} }));

		return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
	}

	/**
	 * Calls window.d2vTest[name](...args) in the page and resolves to its result.
	 */
	async call(name, ...args)
	{
		const expr = `window.d2vTest.${name}(...${JSON.stringify(args)})`;
		const result = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });

		if (result.exceptionDetails)
		{
			const ex = result.exceptionDetails.exception;
			throw new Error(`${name} failed: ${(ex && (ex.description || ex.value)) || result.exceptionDetails.text}`);
		}

		return result.result.value;
	}
}

/**
 * Starts draw.io in headless Chrome. Resolves to { version, load(xml, page),
 * exportVsdx(currentPageOnly), applyDesktopPolicy(), logs, close() }.
 */
async function launch()
{
	const webappDir = findWebapp();
	const server = await serve(webappDir);
	const port = server.address().port;
	const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'd2v-chrome-'));
	const chrome = spawn(findChrome(), [
		'--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + userDataDir,
		'--no-first-run', '--no-default-browser-check', '--disable-gpu', '--disable-extensions',
		'--window-size=1600,1200', 'about:blank'
	], { stdio: 'ignore' });

	let cdp = null;

	const close = async () =>
	{
		try
		{
			if (cdp != null)
			{
				cdp.ws.close();
			}
		}
		finally
		{
			chrome.kill();
			server.close();
			await new Promise((r) => setTimeout(r, 200));
			fs.rmSync(userDataDir, { recursive: true, force: true });
		}
	};

	try
	{
		const devToolsPort = (await waitForFile(path.join(userDataDir, 'DevToolsActivePort'), 30000)).split('\n')[0];
		const target = await (await fetch(`http://127.0.0.1:${devToolsPort}/json/new?about:blank`, { method: 'PUT' })).json();
		const ws = new WebSocket(target.webSocketDebuggerUrl);
		await new Promise((resolve, reject) =>
		{
			ws.addEventListener('open', resolve);
			ws.addEventListener('error', () => reject(new Error('DevTools connection failed')));
		});

		cdp = new Cdp(ws);
		await cdp.send('Runtime.enable');
		await cdp.send('Page.enable');
		await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/__harness__.html` });

		// The page defines d2vTest once its scripts ran
		const start = Date.now();

		for (;;)
		{
			const r = await cdp.send('Runtime.evaluate', { expression: 'typeof window.d2vTest', returnByValue: true });

			if (r.result.value == 'object')
			{
				break;
			}
			else if (Date.now() - start > 60000)
			{
				throw new Error('draw.io did not load:\n' + cdp.logs.join('\n'));
			}

			await new Promise((r2) => setTimeout(r2, 100));
		}

		const version = await cdp.call('ready', '/__d2v__/dist/vsdx-export-core.js');

		return {
			version,
			logs: cdp.logs,
			load: (xml, pageIndex) => cdp.call('load', xml, pageIndex),
			applyDesktopPolicy: () => cdp.call('applyDesktopPolicy'),
			exportVsdx: (currentPageOnly) => cdp.call('exportVsdx', !!currentPageOnly),
			close
		};
	}
	catch (e)
	{
		await close();
		throw e;
	}
}

module.exports = { launch };
