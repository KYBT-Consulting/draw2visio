/**
 * Tests of the VSDX exporter (src/, built into dist/ by scripts/build-plugin.js).
 *
 * The exporter tests run the real draw.io editor in headless Chrome (see
 * browser/drawio-browser.js), load test/fixtures/exporter-cases.drawio, export
 * it and check the parts of the VSDX file. They need the draw.io webapp
 * (DRAWIO_WEBAPP, or scripts/fetch-drawio-webapp.sh) and Chrome (CHROME, or
 * on the PATH). The plugin bundle test runs in Node.
 *
 * Usage: node scripts/build-plugin.js && node test/test-exporter.js
 */
const test = require('node:test');
const assert = require('assert');
const fs = require('fs');
const http = require('http');
const path = require('path');
const vm = require('vm');
const { parseXml, findChildren, findChild, getCells, textOf, allShapes } = require('./xml');
const { launch } = require('./browser/drawio-browser');

// Visio inches per draw.io pixel (VsdxExport.prototype.CONVERSION_FACTOR)
const CF = 40 * 2.54;

function near(actual, expected, message)
{
	assert(Math.abs(parseFloat(actual) - expected) < 1e-4, `${message}: ${actual} is not ${expected}`);
}

// ============================================================================
// Exporter in draw.io
// ============================================================================
test('VSDX export in draw.io', async (t) =>
{
	const drawio = await launch();
	t.after(() => drawio.close());
	t.diagnostic(`draw.io ${drawio.version}`);

	const fixture = fs.readFileSync(path.join(__dirname, 'fixtures', 'exporter-cases.drawio'), 'utf8');
	const pageCount = await drawio.load(fixture, 0);
	assert.strictEqual(pageCount, 2, 'The fixture has 2 pages');

	const multi = await drawio.exportVsdx(false);
	const single = await drawio.exportVsdx(true);
	const page = parseXml(multi.files['visio/pages/page1.xml']).documentElement;
	const shapes = allShapes(page);
	const byText = (txt) =>
	{
		const found = shapes.filter((s) => textOf(s.shape) == txt);
		assert.strictEqual(found.length, 1, `One shape with the text ${JSON.stringify(txt)}`);
		return found[0].shape;
	};
	const byFill = (color) =>
	{
		const found = shapes.filter((s) => (getCells(s.shape).FillForegnd || {}).V == color);
		assert.strictEqual(found.length, 1, `One shape filled with ${color}`);
		return found[0];
	};
	const connectsFrom = (shape) => findChildren(findChild(page, 'Connects'), 'Connect').
		filter((c) => c.getAttribute('FromSheet') == shape.getAttribute('ID'));

	await t.test('exports a file for Visio', () =>
	{
		assert.strictEqual(multi.format, 'vsdx');
		assert.strictEqual(multi.mime, 'application/vnd.visio2013');
		assert.strictEqual(multi.base64, true);
		assert.deepStrictEqual(drawio.logs, [], 'No errors in draw.io');
	});

	await t.test('exports all pages with unique names, or only the current one', () =>
	{
		assert(multi.files['visio/pages/page1.xml'] && multi.files['visio/pages/page2.xml']);
		assert(!Object.keys(multi.files).some((n) => n.includes('NaN')), 'No pageNaN parts');
		const names = findChildren(parseXml(multi.files['visio/pages/pages.xml']).documentElement, 'Page').
			map((p) => p.getAttribute('NameU'));
		assert.deepStrictEqual(names, ['Overview', 'Overview (2)'], 'Duplicate page names are made unique');

		assert(single.files['visio/pages/page1.xml'], 'page1.xml in a single-page export');
		assert(single.files['visio/pages/_rels/page1.xml.rels'], 'page1.xml.rels, not pageNaN.xml.rels');
		assert(!single.files['visio/pages/page2.xml'], 'No page2.xml in a single-page export');
		assert(!single.files['[Content_Types].xml'].includes('/visio/pages/page2.xml'),
			'[Content_Types].xml does not declare page2 in a single-page export');
	});

	await t.test('keeps spaces between text runs', () =>
	{
		assert.strictEqual(page.getAttribute('xml:space'), 'preserve', 'PageContents has xml:space="preserve"');
	});

	await t.test('leaves out hidden layers and keeps the order of the shapes', () =>
	{
		assert(!shapes.some((s) => textOf(s.shape).includes('Should not be exported')), 'No shapes of hidden layers');
		const top = findChildren(findChild(page, 'Shapes'), 'Shape');
		const back = byFill('#eeeeee').shape;
		const front = byText('Front');
		assert(top.indexOf(back) >= 0 && top.indexOf(back) < top.indexOf(front),
			'Cell 20 (behind) comes before cell 3 (in front), as draw.io paints them');
	});

	await t.test('direction=north, default colors and label backgrounds', () =>
	{
		const cells = getCells(byText('Rotated Dir'));
		near(cells.Width.V, 60 / CF, 'Width of a north shape is its painted width');
		near(cells.Height.V, 120 / CF, 'Height of a north shape is its painted height');
		assert.strictEqual(cells.FillForegnd.V, '#ffffff', 'fillColor=default is white');
		assert.strictEqual(cells.TextBkgnd.V, '#ffff00');
		assert(cells.TextBkgnd.F && cells.TextBkgnd.F.startsWith('RGB(255,255,0)'),
			'TextBkgnd needs an RGB formula, or Visio takes it as a color index');
	});

	await t.test('rich HTML text: styles, paragraphs, bullets and line spacing', () =>
	{
		const shape = byText('Hello Bold and Strike\nRight line\nBullet item');
		assert.strictEqual(getCells(shape).VerticalAlign.V, '0', 'verticalAlign=top is VerticalAlign 0');

		const chars = findChildren(shape.children.find((c) => c.nodeName == 'Section' && c.getAttribute('N') == 'Character'), 'Row').map(getCells);
		assert(chars.some((c) => c.Style.V == '1' && c.Color.V == '#ff0000'), 'Red bold run with Style 1 (0x01), not 17');
		assert(chars.some((c) => c.Style.V == '2' && c.Strikethru && c.Strikethru.V == '1'), 'Italic struck-through run with Style 2 (0x02) and Strikethru');
		assert(!chars.some((c) => c.Style.V == '17' || c.Style.V == '34'), 'No bold 0x11 or italic 0x22');

		const paras = findChildren(shape.children.find((c) => c.nodeName == 'Section' && c.getAttribute('N') == 'Paragraph'), 'Row');
		assert.deepStrictEqual(paras.map((r) => r.getAttribute('IX')), ['0', '1', '2']);
		assert.deepStrictEqual(paras.map((r) => getCells(r).HorzAlign.V), ['0', '2', '0'], 'Left, right, left');
		assert(paras.every((r) => getCells(r).SpLine.V == '-1.2'), 'Every paragraph sets SpLine, or lines overlap in Visio');
		assert.deepStrictEqual(paras.map((r) => (getCells(r).Bullet || {}).V), [undefined, undefined, '1'], 'Only the list item has a bullet');

		const pps = findChildren(findChild(shape, 'Text'), 'pp').map((p) => p.getAttribute('IX'));
		assert.deepStrictEqual(pps, ['0', '1', '2'], 'One <pp/> per paragraph');
	});

	await t.test('subscript, superscript and underline', () =>
	{
		const shape = byText('H2O x2 under');
		const chars = findChildren(shape.children.find((c) => c.nodeName == 'Section' && c.getAttribute('N') == 'Character'), 'Row').map(getCells);
		assert(chars.some((c) => c.Pos.V == '2'), 'A subscript run (Pos 2)');
		assert(chars.some((c) => c.Pos.V == '1'), 'A superscript run (Pos 1)');
		assert(chars.some((c) => (parseInt(c.Style.V) & 4) != 0), 'An underlined run (Style 0x04)');
	});

	await t.test('labels outside small shapes are as wide as their text', () =>
	{
		const cells = getCells(byText('Application Gateway v2\nWAF_v2 | Autoscaling'));
		assert.strictEqual(cells.TxtWidth.F, 'TEXTWIDTH(TheText)', 'A label that does not wrap gets the width of its text in Visio');
		assert(parseFloat(cells.TxtWidth.V) > parseFloat(cells.Width.V) * 2,
			`The text block (${cells.TxtWidth.V}) is wider than the 30px icon (${cells.Width.V}), or Visio wraps it until it recalculates`);
		assert(cells.TxtHeight.F && cells.TxtHeight.F.includes('TEXTHEIGHT(TheText,TxtWidth)'));
	});

	await t.test('every subpath of a stroked path gets NoFill and NoLine', () =>
	{
		const shape = byText('Process');
		const geos = shape.children.filter((c) => c.nodeName == 'Section' && c.getAttribute('N') == 'Geometry');
		assert(geos.length >= 3, 'The box and the two lines of shape=process');
		const rows = findChildren(geos[0], 'Row').map((r) => r.getAttribute('T'));
		assert.deepStrictEqual(rows.slice(0, 2), ['RelMoveTo', 'RelLineTo'], 'Rectangles scale with the shape');

		for (const geo of geos.slice(1))
		{
			const cells = getCells(geo);
			assert(cells.NoFill && cells.NoFill.V == '1', `Geometry ${geo.getAttribute('IX')} is not filled`);
			assert(cells.NoLine && cells.NoLine.V == '0', `Geometry ${geo.getAttribute('IX')} is stroked`);
		}
	});

	await t.test('groups and the connectors in them', () =>
	{
		const group = byFill('#f5f5f5');
		const groupShape = group.parent;
		assert.strictEqual(groupShape.getAttribute('Type'), 'Group', 'A container is a Visio group');
		const children = findChildren(findChild(groupShape, 'Shapes'), 'Shape');
		assert.strictEqual(children.length, 4, 'Background, 2 child shapes and the inner connector');

		const edge = children.find((s) => getCells(s).BeginX != null);
		const cells = getCells(edge);
		assert.strictEqual(cells.PinX.F, 'GUARD((BeginX+EndX)/2)', 'Connectors are 1-D shapes');
		assert.strictEqual(cells.Width.F, 'GUARD(EndX-BeginX)');
		// Starts at (80, 50) in the group, 150px high, whose y axis points up in Visio
		near(cells.BeginX.V, 80 / CF, 'BeginX is in the coordinates of the group');
		near(cells.BeginY.V, 100 / CF, 'BeginY is in the coordinates of the group');
	});

	await t.test('connectors: arrows, rounding and glue to connection points and groups', () =>
	{
		const edge = byText('Edge Label');
		const source = byText('Rotated Dir');
		const group = byFill('#f5f5f5').parent;
		const cells = getCells(edge);
		assert.strictEqual(cells.BeginArrow.V, '22', 'Unfilled diamondThin is arrow 22');
		assert.strictEqual(cells.EndArrow.V, '2', 'Filled blockThin is arrow 2');
		near(cells.Rounding.V, 10 / CF, 'rounded=1 rounds by 10px');
		assert(cells.BeginX.F.includes(`Sheet.${source.getAttribute('ID')}!Connections.`), 'The begin is glued to a connection point of the source');
		assert(cells.EndX.F.includes(`Sheet.${group.getAttribute('ID')}!Connections.`), 'The end is glued to a connection point of the group');

		const connects = connectsFrom(edge);
		assert.deepStrictEqual(connects.map((c) => c.getAttribute('ToSheet')),
			[source.getAttribute('ID'), group.getAttribute('ID')], 'Connects to the source and to the outer shape of the group');
		assert(connects.every((c) => c.getAttribute('ToCell').startsWith('Connections.')));
	});

	await t.test('connectors glued to groups and to shapes in groups follow them in Visio', () =>
	{
		// Visio moves a glued end only with a shape it counts as placeable
		// (ObjType 1); groups above glued shapes or connectors are 8, 9 for a
		// glued group that is also one of those (vscode-drawio #575)
		const objType = (shape) => (getCells(shape).ObjType || {}).V;
		const group = byFill('#f5f5f5').parent;
		const inner = findChildren(findChild(group, 'Shapes'), 'Shape');
		const innerEdge = inner.find((s) => getCells(s).BeginX != null);
		const members = connectsFrom(innerEdge).map((c) =>
			inner.find((s) => s.getAttribute('ID') == c.getAttribute('ToSheet')));
		assert.strictEqual(members.filter(Boolean).length, 2, 'The inner connector is glued to two members of the group');

		for (const member of members)
		{
			assert.strictEqual(objType(member), '1', `Glued member ${member.getAttribute('ID')} is placeable`);
		}

		assert.strictEqual(objType(group), '9', 'The glued group above glued members is placeable (1) and has placeable shapes (8)');
		assert.strictEqual(objType(innerEdge), undefined, 'The connector in the group keeps ObjType 2 of its master');
		assert.strictEqual(objType(byText('Edge Label')), undefined, 'A connector on the page keeps ObjType 2 of its master');
		assert.strictEqual(objType(byText('Rotated Dir')), undefined, 'A glued shape at the top of the page keeps ObjType 0');

		for (const shape of [group, ...members])
		{
			const kids = shape.children;
			const firstOther = kids.findIndex((c) => c.nodeName != 'Cell');
			assert(firstOther < 0 || kids.slice(firstOther).every((c) => c.nodeName != 'Cell'),
				`The cells of shape ${shape.getAttribute('ID')} come before its sections, text and members`);
		}
	});

	await t.test('texts end without an empty run', () =>
	{
		// An empty run (a cp marker and a Character row without text) was a
		// warning of Visio on open (vscode-drawio #575)
		byText('Trailing block\n');
		const sectionRows = (shape, name) =>
		{
			const sect = shape.children.find((c) => c.nodeName == 'Section' && c.getAttribute('N') == name);
			return sect ? findChildren(sect, 'Row').map((r) => r.getAttribute('IX')) : [];
		};

		for (const { shape } of shapes)
		{
			const text = findChild(shape, 'Text');

			if (text == null)
			{
				continue;
			}

			const id = shape.getAttribute('ID');
			const nodes = text.childNodes.filter((n) => n.nodeType != 3 || n.nodeValue.length > 0);
			assert(nodes.length > 0 && nodes[nodes.length - 1].nodeType == 3, `The text of shape ${id} ends with characters`);
			nodes.forEach((n, i) =>
			{
				if (n.nodeName == 'cp')
				{
					const next = nodes.slice(i + 1).find((m) => m.nodeName != 'pp');
					assert(next && next.nodeType == 3, `Run ${n.getAttribute('IX')} of shape ${id} has text`);
				}
			});

			for (const [marker, section] of [['cp', 'Character'], ['pp', 'Paragraph']])
			{
				assert.deepStrictEqual(findChildren(text, marker).map((m) => m.getAttribute('IX')), sectionRows(shape, section),
					`Every ${section} row of shape ${id} has its <${marker}/> and no more`);
			}
		}
	});

	await t.test('table rows and cells have the colors they inherit', () =>
	{
		// The rows and cells of draw.io tables have strokeColor=inherit, some
		// also fillColor=inherit, which were exported as black
		const table = byFill('#e1d5e7').parent;
		const members = new Set([table]);
		const parts = shapes.filter((s) => members.has(s.parent) && members.add(s.shape)).
			map((s) => s.shape).filter((s) => s.getAttribute('Type') != 'Group');
		assert.strictEqual(parts.length, 7, 'The table, 2 rows and 4 cells');

		for (const part of parts)
		{
			assert.strictEqual(getCells(part).LineColor.V, '#9673a6', `Shape ${part.getAttribute('ID')} has the line color of the table`);
		}

		const filled = byText('Filled cell');
		assert.strictEqual(getCells(filled).FillForegnd.V, '#fff2cc', 'fillColor=inherit is the fill of the row');
	});

	await t.test('curved connectors with bends end at their target', () =>
	{
		const a = byText('A');
		const b = byText('B');
		const edge = shapes.map((s) => s.shape).find((s) =>
			connectsFrom(s).map((c) => c.getAttribute('ToSheet')).join() == [a, b].map((x) => x.getAttribute('ID')).join());
		assert(edge, 'The curved connector is glued to A and B');

		const rows = edge.children.filter((c) => c.nodeName == 'Section' && c.getAttribute('N') == 'Geometry').
			flatMap((g) => findChildren(g, 'Row'));
		assert(rows.some((r) => /Bez|Spline|ArcTo/.test(r.getAttribute('T'))), 'Written as a curve');
		const last = getCells(rows[rows.length - 1]);
		near(last.X.V, 1, 'The path ends at the end point (X)');
		near(last.Y.V, 1, 'The path ends at the end point (Y)');
	});

	await t.test('large SVG images from URLs are converted', async () =>
	{
		// More bytes than a function call can have arguments, and larger than a canvas can be
		const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="60000" height="30000"><!--' + 'x'.repeat(1000000) + '--><rect width="20" height="20"/></svg>';
		const server = http.createServer((req, res) => res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Access-Control-Allow-Origin': '*' }).end(svg));
		await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

		try
		{
			await drawio.load('<mxfile><diagram name="Large"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/><mxCell id="2" vertex="1" parent="1" ' +
				`style="shape=image;image=http://127.0.0.1:${server.address().port}/large.svg;"><mxGeometry width="40" height="40" as="geometry"/></mxCell></root></mxGraphModel></diagram></mxfile>`, 0);
			const { files } = await drawio.exportVsdx(false);
			assert((files['visio/media/1_image1.png'] || '').startsWith('iVBORw0KGgo'), 'The image is in the file');
			const png = Buffer.from(files['visio/media/1_image1.png'], 'base64');
			assert.deepStrictEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [2048, 1024], 'Its size is limited');
		}
		finally
		{
			server.closeAllConnections();
			server.close();
		}
	});

	await t.test('web images under the policy of draw.io Desktop, which blocks requests for them', async () =>
	{
		const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><rect width="20" height="20" fill="red"/></svg>';
		const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
		const server = http.createServer((req, res) =>
		{
			const found = req.url != '/missing.png';
			res.writeHead(found ? 200 : 404, Object.assign({ 'Content-Type': req.url == '/icon.svg' ? 'image/svg+xml' : 'image/png' },
				req.url == '/private.png' ? {} : { 'Access-Control-Allow-Origin': '*' }));
			res.end(!found ? '' : req.url == '/icon.svg' ? svg : png);
		});
		await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

		try
		{
			const names = ['icon.svg', 'photo.png', 'private.png', 'missing.png'];
			const cells = names.map((name, i) => `<mxCell id="i${i}" value="${name}" vertex="1" parent="1" ` +
				`style="shape=image;image=http://127.0.0.1:${server.address().port}/${name};"><mxGeometry x="${i * 100}" width="40" height="40" as="geometry"/></mxCell>`);
			await drawio.applyDesktopPolicy();
			await drawio.load('<mxfile><diagram name="Images"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>' +
				cells.join('') + '</root></mxGraphModel></diagram></mxfile>', 0);
			const { files } = await drawio.exportVsdx(false);
			const media = Object.keys(files).filter((n) => n.startsWith('visio/media/'));
			assert.strictEqual(media.length, 2, 'The images that can be read are in the file');
			assert(media.every((n) => n.endsWith('.png') && files[n].startsWith('iVBORw0KGgo')), 'They are PNG images');

			const rels = findChildren(parseXml(files['visio/pages/_rels/page1.xml.rels']).documentElement, 'Relationship').
				filter((r) => r.getAttribute('Type').endsWith('/image'));
			assert.deepStrictEqual(rels.map((r) => 'visio/' + r.getAttribute('Target').substring(3)).sort(), media.sort(),
				'Every relationship has its file');

			const exported = allShapes(parseXml(files['visio/pages/page1.xml']).documentElement).map((s) => s.shape);

			for (const [i, name] of names.entries())
			{
				const shape = exported.find((s) => textOf(s) == name);
				assert(shape, `The shape of ${name} is kept`);
				const data = findChild(shape, 'ForeignData');
				assert.strictEqual(shape.getAttribute('Type') == 'Foreign', i < 2, `Type of the shape of ${name}`);
				assert.strictEqual(data != null, i < 2, `Image of the shape of ${name}`);
				assert.strictEqual(getCells(shape).ImgWidth != null, i < 2, `Image cells of the shape of ${name}`);

				if (data != null)
				{
					assert(rels.some((r) => r.getAttribute('Id') == findChild(data, 'Rel').getAttribute('r:id')), `Relationship of ${name}`);
				}
			}
		}
		finally
		{
			server.closeAllConnections();
			server.close();
		}
	});
});

// ============================================================================
// Plugin bundle (dist/visio-export-plugin.js) in Node
// ============================================================================
test('plugin bundle for draw.io Desktop and Web', () =>
{
	const pluginPath = path.join(__dirname, '..', 'dist', 'visio-export-plugin.js');
	assert(fs.existsSync(pluginPath), 'dist/visio-export-plugin.js must exist (run scripts/build-plugin.js)');
	const pluginCode = fs.readFileSync(pluginPath, 'utf8');

	let registeredCallback = null;
	const loadedScripts = [];

	function MockEditorUi() {}
	MockEditorUi.prototype.vsdxExportEnabled = function() { return false; };
	function mxAbstractCanvas2D() {}
	function MockJSZip() {}

	const pluginSandbox = {
		Draw: { loadPlugin(fn) { registeredCallback = fn; } },
		EditorUi: MockEditorUi,
		mxAbstractCanvas2D,
		mxUtils: {
			extend(ctor, superCtor)
			{
				ctor.prototype = Object.create(superCtor.prototype);
				ctor.prototype.constructor = ctor;
			}
		},
		mxResources: { get: (key, params, def) => def || key },
		mxscript(url, onload)
		{
			loadedScripts.push(url);
			// JSZip is there once it is loaded
			pluginSandbox.JSZip = MockJSZip;
			if (onload) onload();
		}
	};
	pluginSandbox.window = pluginSandbox;
	vm.createContext(pluginSandbox);
	vm.runInContext(pluginCode, pluginSandbox);

	assert.strictEqual(typeof registeredCallback, 'function', 'Plugin must call Draw.loadPlugin(fn)');
	assert.strictEqual(typeof pluginSandbox.VsdxExport, 'function', 'Plugin must expose VsdxExport globally');
	assert.strictEqual(typeof pluginSandbox.mxVsdxCanvas2D, 'function', 'Plugin must expose mxVsdxCanvas2D globally');

	// draw.io v32.x Menus.js adds 'exportVsdx' to 'exportAs' if vsdxExportEnabled() is true
	const addedMenuItems = [];
	const mockUi = new MockEditorUi();
	mockUi.actions = {
		actions: {},
		addAction(name, fn) { this.actions[name] = { funct: fn }; return this.actions[name]; },
		get(name) { return this.actions[name] || null; }
	};
	mockUi.menus = {
		menus: {
			exportAs: {
				funct(menu, parent)
				{
					if (mockUi.vsdxExportEnabled() && typeof pluginSandbox.VsdxExport !== 'undefined')
					{
						mockUi.menus.addMenuItems(menu, ['exportVsdx'], parent);
					}
					mockUi.menus.addMenuItems(menu, ['-', 'exportXml'], parent);
				}
			}
		},
		get(name) { return this.menus[name] || null; },
		addMenuItems(menu, items) { addedMenuItems.push(...items); }
	};

	registeredCallback(mockUi);

	assert.strictEqual(mockUi.vsdxExportEnabled(), true, 'Plugin must set vsdxExportEnabled() to true');
	assert(mockUi.actions.get('exportVsdx'), 'Plugin must register the exportVsdx action');

	mockUi.menus.get('exportAs').funct({}, null);
	assert.strictEqual(addedMenuItems.filter((i) => i === 'exportVsdx').length, 1, 'exportVsdx must appear once in Export as');
	assert.strictEqual(mockUi.actions.get('exportVsdx').getTitle(), 'VSDX...', 'The menu item has no (beta)');

	// Lazy JSZip loading in draw.io Web, where JSZip may not be loaded yet
	delete pluginSandbox.JSZip;
	let exportCalled = false;
	pluginSandbox.VsdxExport = function()
	{
		this.exportCurrentDiagrams = function()
		{
			exportCalled = true;
			return true;
		};
	};
	mockUi.pages = [{ getName: () => 'Page 1' }];
	mockUi.exportVisio(true);
	assert.strictEqual(loadedScripts[0], 'js/jszip/jszip.min.js', 'Plugin must lazy-load js/jszip/jszip.min.js');
	assert.strictEqual(exportCalled, true, 'exportCurrentDiagrams must be called after JSZip loads');
});

test('plugin bundle loaded via PostConfig.js retitles the VSDX menu item', () =>
{
	// In draw.io Desktop (patch-desktop-asar.js) the plugin runs from
	// PostConfig.js, without Draw.loadPlugin and before the editor exists, and
	// draw.io's own Menus.prototype.init titles the action "VSDX (beta)..."
	const pluginCode = fs.readFileSync(path.join(__dirname, '..', 'dist', 'visio-export-plugin.js'), 'utf8');

	function MockEditorUi() {}
	function mxAbstractCanvas2D() {}
	function Menus(editorUi)
	{
		this.editorUi = editorUi;
		this.init();
	}
	Menus.prototype.init = function()
	{
		const action = this.editorUi.actions.put('exportVsdx', {});
		action.getTitle = () => 'VSDX (beta)...';
	};

	const sandbox = {
		EditorUi: MockEditorUi,
		Menus,
		mxAbstractCanvas2D,
		mxUtils: { extend(ctor, superCtor) { ctor.prototype = Object.create(superCtor.prototype); } },
		mxResources: { get: (key, params, def) => def || key }
	};
	sandbox.window = sandbox;
	vm.createContext(sandbox);
	vm.runInContext(pluginCode, sandbox);

	const ui = new MockEditorUi();
	ui.actions = {
		actions: {},
		put(name, action) { this.actions[name] = action; return action; },
		get(name) { return this.actions[name] || null; }
	};
	new sandbox.Menus(ui);

	assert.strictEqual(ui.actions.get('exportVsdx').getTitle(), 'VSDX...', 'The menu item has no (beta)');
});
