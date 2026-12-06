/**
 * A small XML reader for the parts of the exported VSDX files (no
 * dependencies): elements, attributes and text, without namespaces.
 */
class XmlNode
{
	constructor(nodeType, nodeName, nodeValue = null)
	{
		this.nodeType = nodeType; // 1 element, 3 text, 9 document
		this.nodeName = nodeName;
		this.nodeValue = nodeValue;
		this.attributes = {};
		this.childNodes = [];
		this.parentNode = null;
	}

	get documentElement()
	{
		return this.childNodes.find((c) => c.nodeType === 1) || null;
	}

	get children()
	{
		return this.childNodes.filter((c) => c.nodeType === 1);
	}

	get textContent()
	{
		return (this.nodeType === 3) ? this.nodeValue : this.childNodes.map((c) => c.textContent).join('');
	}

	getAttribute(name)
	{
		return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null;
	}

	appendChild(child)
	{
		child.parentNode = this;
		this.childNodes.push(child);
		return child;
	}
}

function decode(str)
{
	return str.replace(/&(#x[0-9a-f]+|#[0-9]+|lt|gt|quot|apos|amp);/gi, (m, e) =>
	{
		switch (e.toLowerCase())
		{
			case 'lt': return '<';
			case 'gt': return '>';
			case 'quot': return '"';
			case 'apos': return "'";
			case 'amp': return '&';
			default: return String.fromCodePoint(e[1].toLowerCase() == 'x' ? parseInt(e.substring(2), 16) : parseInt(e.substring(1), 10));
		}
	});
}

function parseXml(xml)
{
	const doc = new XmlNode(9, '#document');
	const stack = [doc];
	const body = xml.replace(/<\?[^?]*\?>/g, '').replace(/<!--[\s\S]*?-->/g, '');
	const tokens = /<(\/?)([A-Za-z_][\w:.-]*)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g;
	let m;

	while ((m = tokens.exec(body)) !== null)
	{
		if (m[5] !== undefined)
		{
			stack[stack.length - 1].appendChild(new XmlNode(3, '#text', decode(m[5])));
		}
		else if (m[1] === '/')
		{
			if (stack.length > 1)
			{
				stack.pop();
			}
		}
		else
		{
			const el = new XmlNode(1, m[2]);
			const attrs = /([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
			let a;

			while ((a = attrs.exec(m[3])) !== null)
			{
				el.attributes[a[1]] = decode(a[2] !== undefined ? a[2] : a[3]);
			}

			stack[stack.length - 1].appendChild(el);

			if (m[4] !== '/')
			{
				stack.push(el);
			}
		}
	}

	return doc;
}

function findChildren(el, name)
{
	return (el == null) ? [] : el.children.filter((c) => c.nodeName === name);
}

function findChild(el, name)
{
	return findChildren(el, name)[0] || null;
}

/**
 * The cells of a Shape, Section or Row by name: { V, F }.
 */
function getCells(el)
{
	const cells = {};

	for (const c of findChildren(el, 'Cell'))
	{
		cells[c.getAttribute('N')] = { V: c.getAttribute('V'), F: c.getAttribute('F') };
	}

	return cells;
}

/**
 * The text of the Text element of a shape, '' without one.
 */
function textOf(shape)
{
	const text = findChild(shape, 'Text');
	return (text != null) ? text.textContent : '';
}

/**
 * All shapes of a page (PageContents), in document order, with the group
 * shape they are in (parent, null at the top).
 */
function allShapes(pageContents)
{
	const result = [];

	(function collect(shapesEl, parent)
	{
		for (const shape of findChildren(shapesEl, 'Shape'))
		{
			result.push({ shape, parent });
			collect(findChild(shape, 'Shapes'), shape);
		}
	})(findChild(pageContents, 'Shapes'), null);

	return result;
}

module.exports = { parseXml, findChildren, findChild, getCells, textOf, allShapes };
