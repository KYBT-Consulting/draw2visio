# draw2visio

Extracted, restored, and fixed Microsoft Visio (`.vsdx`) export engine from [draw.io](https://github.com/jgraph/drawio).

## Background

Native export to `.vsdx` format was removed from draw.io following release `v26.0.16` (see [jgraph/drawio#4942](https://github.com/jgraph/drawio/issues/4942)), with the maintainers citing the maintenance burden of the Visio OpenXML file format. 

While the exporter was minified into `extensions.min.js` and `app.min.js` in older releases, the full unminified source files were briefly checked into the draw.io source tree in commit `947271f1` (Release 28.2.0) before being removed in commits `f61234f5` and `2e967be4`.

This repository preserves the original source code and fixes the major quality and corruption bugs that affected the original `(beta)` exporter.

---

## Repository Structure

| File | Description |
| :--- | :--- |
| [`src/VsdxExport.js`](./src/VsdxExport.js) | Main export controller. Manages VSDX packaging (JSZip), OpenXML skeleton creation, pages, layers, relationship files (`_rels`), styles, masters, connection points, and download trigger. |
| [`src/mxVsdxCanvas2D.js`](./src/mxVsdxCanvas2D.js) | Canvas implementation extending `mxAbstractCanvas2D`. Intercepts drawing primitives (`rect`, `roundrect`, `ellipse`, `curveTo`, `text`, `image`, `fill`, `stroke`) and translates them into Visio OpenXML geometry and text sections. |
| [`src/ui-integration.js`](./src/ui-integration.js) | Reference integration hooks from `EditorUi.js` and `Menus.js` showing how draw.io originally triggered the export action. |
| [`dist/visio-export-plugin.js`](./dist/visio-export-plugin.js) | Drop-in draw.io bundle that restores **File > Export as > VSDX...** in draw.io Desktop and Web with all fixes applied. |
| [`scripts/build-plugin.js`](./scripts/build-plugin.js) | Builds `dist/visio-export-plugin.js` and `dist/vsdx-export-core.js` from `src/VsdxExport.js` and `src/mxVsdxCanvas2D.js`. |
| [`dist/vsdx-export-core.js`](./dist/vsdx-export-core.js) | The exporter alone (`window.VsdxExport`, `window.mxVsdxCanvas2D`), without the draw.io menu patches, for hosts that call it themselves, such as the VS Code Draw.io Integration. |
| [`scripts/patch-desktop-asar.js`](./scripts/patch-desktop-asar.js) | Installs the fixed VSDX exporter directly into draw.io Desktop's `app.asar` (since external `--enable-plugins` support was removed in recent draw.io Desktop releases). |
| [`test/test-exporter.js`](./test/test-exporter.js) | Automated test suite validating rich HTML text, geometry subpaths, 1D connectors, connection ports, groups, rotated shapes, and multi-page packaging. |

---

## Exporter Source

Since December 2026 `src/` is based on the newer version of draw.io's VSDX exporter that the [VS Code Draw.io Integration](https://github.com/hediet/vscode-drawio) bundles ([hediet/vscode-drawio#573](https://github.com/hediet/vscode-drawio/pull/573)), in which the fixes below are rewritten. That version also writes shapes in draw.io's paint order, leaves out hidden layers correctly, keeps shape IDs below 2^32, and writes curved connectors as Visio curves (the connector on a curved edge with bends no longer stops short of its target). On top of it, draw2visio restores four fixes the test suite found missing: strikethrough, superscript and subscript; no empty line after the last paragraph; `NoFill`/`NoLine` on every subpath of a path; and labels that do not wrap being as wide as their text, also past the shape (labels below icons). It also includes the two fixes of [hediet/vscode-drawio#575](https://github.com/hediet/vscode-drawio/pull/575): connectors glued to shapes in groups, or to a group, follow them when they are moved in Visio (`ObjType` 1 for glued members and groups, 8 for the groups above them, 9 for both), and labels end without an empty text run, which Visio warned about on open. Since [#5](https://github.com/KYBT-Consulting/draw2visio/pull/5), fill, gradient and line colors that refer to another cell or color (`strokeColor=inherit` and `fillColor=inherit` of table rows and cells and of UML class dividers, and `swimlane`, `parentFillColor`, `fillColor`/`strokeColor` references) are exported as draw.io resolves and paints them, not as black.

## Bugs Fixed Over the Original Exporter

These are the bugs of draw.io's original `(beta)` exporter that draw2visio fixed. The current source fixes them too, in places differently from the first draw2visio release (noted below); [`test/test-exporter.js`](./test/test-exporter.js) checks the results.

1. **Single-Page Export Corruption (`pageNaN.xml.rels`)**:
   - In `exportCurrentDiagrams(currentPageOnly)`, exporting a single page from a multi-page diagram referenced an uninitialized loop variable `i` (`i + 1 === NaN`), writing `visio/pages/_rels/pageNaN.xml.rels` and declaring non-existent pages in `[Content_Types].xml`.
   - Duplicate page tab names also overwrote each other in the `pages` map. Both are now fixed.

2. **1D Dynamic Connector Detachment & Group Edge Offset**:
   - `createEdge` previously wrote static values for `PinX`, `PinY`, `Width`, `Height`, `LocPinX`, and `LocPinY` without their Master 4 `GUARD(...)` formulas, causing connectors to freeze and detach whenever connected shapes were moved in Visio.
   - Edges inside groups/swimlanes mixed page-level `state.cellBounds` for `PinX`/`PinY` with group-local coordinates for `BeginX`/`BeginY`.
   - Connectors now preserve `GUARD((BeginX+EndX)/2)` / `GUARD(EndX-BeginX)` formulas, express geometry rows in the 1D connector coordinate frame with proportional `Width*...` / `Height*...` formulas where the span allows it, and write `curved=1` and `bezier=1` edges as Visio curves.

3. **Connection Points (`exitX`/`exitY`, `entryX`/`entryY`) & Group Connections**:
   - Explicit anchor points on edges now generate `<Section N="Connection">` rows on the shapes (only for the points that edges use) and glue `BeginX`/`EndX` (`PAR(PNT(...))`) and the `<Connect>` elements to them instead of snapping to the center of the shape. Ends without anchor points get dynamic glue.
   - Group outer `<Shape>` elements now retain the primary cell VSDX ID so edges connected to a group bind to the group rather than a colliding `id + "10000"` string.

4. **Rich HTML Text, Character Bitmasks, Line Spacing (`SpLine`) & Whitespace**:
   - Fixed Character `Style` bitmask bug where bold used `0x11` (17) instead of `0x01` (1) and italic used `0x02` (34) instead of `0x02` (2), and added `<Cell N="Strikethru" V="1"/>` and `<Cell N="Pos" V="1|2"/>` (superscript/subscript).
   - Fixed commented-out `<pp IX="..."/>` and `pIndex++` in `mxVsdxCanvas2D.prototype.text`, and explicitly emitted `<Cell N="SpLine" V="-1.2"/>` on every `<Row>` in `<Section N="Paragraph">` (preventing Visio from defaulting `Row IX >= 1` to `SpLine="0"` and rendering lines on top of each other).
   - Bold is detected from numeric font weights (`font-weight: 700`), as Chrome reports them. (The first release parsed the label HTML itself; the current source reads the styles of the label as draw.io renders it.)
   - No newline after the last paragraph, which Visio showed as an empty line.
   - Added missing `xml:space="preserve"` on `<PageContents>` so Visio does not strip spaces between adjacent `<cp/>` text runs.

5. **Text Alignment, Vertical Alignment & Auto-Growing Displaced/Edge Labels**:
   - Added `<Cell N="VerticalAlign" V="0|1|2"/>` on shapes (previously omitted, forcing all labels to vertically center).
   - Fixed `TxtPinX`, `TxtPinY`, `TxtLocPinX`, and `TxtLocPinY` calculation across `left`/`center`/`right` and `top`/`middle`/`bottom` alignments, rotated shapes, `direction=north|south|west` shapes, external labels (`labelPosition` / `verticalLabelPosition`), and 1D edge labels.
   - Added `Width*` / `Height*` formulas on `TxtPinX` and `TxtPinY` of edge labels, so they follow their connectors, plus auto-expanding `TEXTWIDTH(TheText)` (labels that do not wrap) and `TEXTHEIGHT(TheText,TxtWidth)` formulas on `TxtWidth` and `TxtHeight`, whose values are the size of the text, also past the shape, so labels below small icons are not squeezed to the width of the icon.

6. **Label Background Color (`TextBkgnd`)**:
   - Fixed `//TODO for some reason, visio doesn't show the label (text) background color!` by writing an `RGB(r,g,b)` formula on `TextBkgnd` (without `RGB(...)`, Visio treats `TextBkgnd` as a 1-based palette index).

7. **Multi-Subpath Geometry & Proportional Rectangles**:
   - Shapes calling `moveTo` multiple times before `stroke()` / `fill()` / `fillAndStroke()` previously left earlier `<Section N="Geometry">` elements without `NoFill` and `NoLine` cells, causing open line subpaths to be filled in Visio. All pending geometry sections in a draw operation now receive `NoFill` and `NoLine`.
   - Converted `rect()` from static `MoveTo`/`LineTo` to proportional `RelMoveTo`/`RelLineTo` so rectangles scale properly when resized in Visio.
   - Fixed `direction=north|south` (`isPaintBoundsInverted`) aspect-ratio distortion by using directed bounds for shape `Width`/`Height` and canvas coordinate normalization.

8. **Rounding, Dash Patterns, Arrows, Colors & Images**:
   - Fixed `Rounding` calculation to use draw.io's `getArcSize` formula (and `arcSize / 2` on `rounded=1` edges instead of `edge.geometry.width * 0.1` which was `0`).
   - Added support for `fillColor=default`, `strokeColor=default`, `fontColor=default`, `light-dark(...)`, and 3-digit `#rgb` hex colors.
   - Added missing arrow types (`diamondThin`, `classicThin`, `openThin`, `async`, `circle`, `box`, `cross`, `circlePlus`, `halfCircle`, `doubleBlock`).
   - Added per-page image deduplication (`this.imageMap`) and support for non-base64 SVG data URIs.
   - Images linked from the web are exported in draw.io Desktop too, whose content security policy blocks requests for them, if their server allows other sites to read them (CORS). Large SVG images are converted as well, and images that cannot be loaded are left out instead of leaving a reference to a missing file.

---

## Download draw.io Desktop with the Exporter

The easiest way to install is a ready-made build from the [Releases](https://github.com/KYBT-Consulting/draw2visio/releases) page: draw.io Desktop with the fixed exporter already installed, so **File → Export as → VSDX...** works with nothing to patch.

| Platform | Assets |
| :--- | :--- |
| Linux | `.deb`, `.rpm` and `.AppImage` (x64 and arm64) |
| Windows | `windows-installer.exe`, `.msi`, portable `windows-no-installer.exe` and `windows.zip` (x64) |
| macOS | `.dmg` (x64, arm64 and universal) and `.zip` (x64) |
| Any | `app.asar` to drop into an existing installation, `visio-export-plugin.js`, and `SHA256SUMS.txt` |

The [release workflow](./.github/workflows/release-desktop.yml) builds them from draw.io's own source:

- **New draw.io versions, without waiting for draw.io Desktop.** Every day it checks for a new [jgraph/drawio](https://github.com/jgraph/drawio) tag and builds it as soon as it appears. draw.io Desktop releases come later than draw.io and skip some versions, so the workflow does not wait for one: it builds the new draw.io web app in the newest [jgraph/drawio-desktop](https://github.com/jgraph/drawio-desktop) release that is not newer than it (the Electron shell and packaging). The release notes name both. The Linux build is started once to check that it loads the web app without script errors.
- **Exporter changes.** Every change to the exporter on `master` rebuilds the current release.
- **Tested.** The test suite runs against the draw.io version that is built, before anything is packaged.

The builds are not signed: Windows SmartScreen and macOS Gatekeeper warn when they are first opened. Auto-update is turned off, so the app does not replace itself with an official draw.io release without the exporter; install a newer release from this repository instead.

## Patching an Existing draw.io Desktop (`v32.x+`)

Recent versions of draw.io Desktop removed external plugin loading (`--enable-plugins` is ignored and `isPluginsEnabled` is hardcoded to `false` in `electron.js`). To add the exporter to a draw.io Desktop that is already installed, use [`scripts/patch-desktop-asar.js`](./scripts/patch-desktop-asar.js) to inject the fixed exporter directly into draw.io Desktop's `app.asar` (`PostConfig.js` and `plugins/vsdx.js`):

```bash
# Option A: Build patched app.asar as your regular user, then copy with sudo (recommended if using nvm)
node scripts/patch-desktop-asar.js --output dist/app.asar
sudo cp /opt/drawio/resources/app.asar /opt/drawio/resources/app.asar.bak
sudo cp dist/app.asar /opt/drawio/resources/app.asar

# Option B: Patch directly in-place (automatically backs up /opt/drawio/resources/app.asar.bak)
sudo "$(which node)" scripts/patch-desktop-asar.js

# To restore the original unpatched app.asar:
sudo cp /opt/drawio/resources/app.asar.bak /opt/drawio/resources/app.asar
```

After patching, launch draw.io Desktop normally (no flags required) and use **File → Export as → VSDX...** (draw.io's own label, `VSDX (beta)...`, is replaced).

## VS Code (Draw.io Integration)

Support for exporting to `.vsdx` from the [Draw.io Integration](https://github.com/hediet/vscode-drawio) extension for VS Code is proposed upstream in [hediet/vscode-drawio#572](https://github.com/hediet/vscode-drawio/pull/572). It bundles `dist/vsdx-export-core.js` and adds `.vsdx` to **Export To...**. It needs the extension's offline mode (`hediet.vscode-drawio.offline`, the default).

## Testing & Building

The tests export [`test/fixtures/exporter-cases.drawio`](./test/fixtures/exporter-cases.drawio) in the real draw.io editor, running in headless Chrome, and check the parts of the VSDX file. They need Google Chrome or Chromium (on the `PATH`, or set `CHROME`) and the draw.io webapp:

```bash
# Rebuild dist/visio-export-plugin.js and dist/vsdx-export-core.js
node scripts/build-plugin.js

# Fetch the draw.io webapp into .drawio-webapp (the latest, or a tag such as v32.8.2),
# or set DRAWIO_WEBAPP to the src/main/webapp folder of a jgraph/drawio checkout
scripts/fetch-drawio-webapp.sh

# Run the test suite
node test/test-exporter.js
```

The release workflow runs them against the draw.io version it builds.

## License

Apache License 2.0, see [`LICENSE`](./LICENSE) and [`NOTICE`](./NOTICE). The exporter is based on the VSDX exporter of [draw.io](https://github.com/jgraph/drawio), Copyright (c) 2006-2017, JGraph Holdings Ltd, under the same license.
