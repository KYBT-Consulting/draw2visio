/**
 * Copyright (c) 2006-2017, JGraph Holdings Ltd
 */
/**
 * Class: mxVsdxCanvas2D
 *
 * Constructor: mxVsdxCanvas2D
 *
 * Constructs a new abstract canvas.
 */
function mxVsdxCanvas2D()
{
	mxAbstractCanvas2D.call(this);
	this.pageIndex = 0;
};

/**
 * Extends mxAbstractCanvas2D
 */
mxUtils.extend(mxVsdxCanvas2D, mxAbstractCanvas2D);


/**
 * Variable: textEnabled
 * 
 * Specifies if text output should be enabled. Default is true.
 */
mxVsdxCanvas2D.prototype.textEnabled = true;

/**
 * Variable: paintingLabel
 * 
 * True while VsdxExport paints the label of the cell, which is painted in page
 * coordinates, so <text> flips it with the shape. Text that shapes paint
 * themselves (stencil text, c.text in shapes) is in the unflipped coordinates
 * of the shape, which the flips of the Visio shape turn like draw.io does.
 */
mxVsdxCanvas2D.prototype.paintingLabel = false;

/**
 * Function: init
 *  
 * Initialize the canvas for a new vsdx file. createShapeId returns a new ID
 * for a Shape that the canvas adds to the current shape (see VsdxExport).
 */
mxVsdxCanvas2D.prototype.init = function (zip, createShapeId)
{
	this.filesLoading = 0;
	this.zip = zip;
	this.createShapeId = createShapeId;
};

/**
 * Function: onFilesLoaded
 *  
 * Called after all pending files have finished loading.
 */
mxVsdxCanvas2D.prototype.onFilesLoaded = function ()
{
	// hook for subclassers
};

/**
 * Function: createElt
 *  
 * Create a new geo section.
 */
mxVsdxCanvas2D.prototype.createElt = function (name)
{
	return (this.xmlDoc.createElementNS != null) ? this.xmlDoc.createElementNS(VsdxExport.prototype.XMLNS, name) :
		this.xmlDoc.createElement(name);
};


/**
 * Function: createGeoSec
 *  
 * Create a new geo section.
 */
mxVsdxCanvas2D.prototype.createGeoSec = function ()
{
	if (this.geoSec != null)
	{
		this.shape.appendChild(this.geoSec);
	}
	
	var geoSec = this.createElt("Section");
	
	geoSec.setAttribute("N", "Geometry");
	geoSec.setAttribute("IX", this.geoIndex++);
	
	this.geoSec = geoSec;
	this.geoStepIndex = 1;
	this.lastX = 0;
	this.lastY = 0;
	this.lastMoveToX = 0;
	this.lastMoveToY = 0;

	if (this.unpaintedGeoSecs != null)
	{
		this.unpaintedGeoSecs.push(geoSec);
	}

	if (this.pathGeoSecs != null)
	{
		this.pathGeoSecs.push(geoSec);
	}
};

/**
 * Function: hideUnpaintedGeoSecs
 *  
 * Hides the geometry sections of the current path if it was not filled or
 * stroked, as the other canvases drop such paths (eg. the bodies of table
 * rows with swimlaneBody=0). Visio would paint them with the line of the
 * shape. The sections of a filled or stroked path are kept as they are.
 */
mxVsdxCanvas2D.prototype.hideUnpaintedGeoSecs = function ()
{
	if (this.unpaintedGeoSecs != null)
	{
		for (var i = 0; i < this.unpaintedGeoSecs.length; i++)
		{
			var geoSec = this.unpaintedGeoSecs[i];

			if (geoSec.firstChild != null)
			{
				geoSec.appendChild(this.createCellElem("NoFill", "1"));
				geoSec.appendChild(this.createCellElem("NoLine", "1"));
			}
		}

		this.unpaintedGeoSecs = [];
	}
};


/**
 * Function: newShape
 *  
 * Create a new shape. frame is the box in which the shape paints, the
 * geometry of the cell if it is null (see getPaintFrame in VsdxExport).
 */
mxVsdxCanvas2D.prototype.newShape = function (shape, cellState, xmlDoc, frame)
{
	this.geoIndex = 0;
	this.shape = shape;
	this.cellState = cellState;
	this.xmGeo = (frame != null) ? frame : cellState.cell.geometry;
	this.edgeFrame = false;
	this.edgePoints = null;

	// The rotation that the shape writes as its Angle (see rotate)
	this.shapeRotation = (cellState.shape != null && cellState.shape.checkBounds()) ?
		cellState.shape.getShapeRotation() : 0;
	this.xmlDoc = xmlDoc;
	this.geoSec = null;
	this.shapeImg = null;
	this.shapeType = "Shape";
	this.unpaintedGeoSecs = [];
	this.pathGeoSecs = [];
	this.geoSecPaints = [];
	this.textSubShapes = [];
	this.shapeText = false;
	
	this.createGeoSec();
};


/**
 * Function: newEdge
 *  
 * Create a new edge. frame is the box from the begin point (x, y + height)
 * to the end point (x + width, y) of the edge in the coordinates of its
 * parent, where the width and the height may be negative or zero (see
 * createEdge in VsdxExport). points are the points of the path in the same
 * coordinates, from the begin to the end point (the ends of the frame if
 * they are null).
 */
mxVsdxCanvas2D.prototype.newEdge = function (shape, cellState, xmlDoc, frame, points)
{
	this.shape = shape;
	this.cellState = cellState;
	this.xmGeo = frame;
	this.edgeFrame = true;
	this.edgePoints = (points != null) ? points : [new mxPoint(frame.x, frame.y + frame.height),
		new mxPoint(frame.x + frame.width, frame.y)];
	this.shapeRotation = 0;
	this.xmlDoc = xmlDoc;
	this.unpaintedGeoSecs = null;
	this.pathGeoSecs = null;
	this.geoSecPaints = null;
	this.textSubShapes = null;
};

/**
 * Function: endShape
 *  
 * End current shape.
 */
mxVsdxCanvas2D.prototype.endShape = function ()
{
	this.hideUnpaintedGeoSecs();
	this.applyGeoSecPaints(this.textSubShapes != null && this.textSubShapes.length > 0);
	this.addTextSubShapes();

	if (this.shapeImg != null)
	{
		// Keeps the elements for images whose type is known after loading
		// (shapes with the same image share shapeImg, see image)
		this.shapeImg.nodes.push(this.addForeignData(this.shapeImg.type, this.shapeImg.id));

		if (this.shapeImg.failed)
		{
			this.shapeType = "Shape";
			this.dropImage(this.shapeImg);
		}
	}
};


/**
 * Function: newPage
 *  
 * Start a new page.
 */
mxVsdxCanvas2D.prototype.newPage = function ()
{
	this.images = [];
	this.imageCache = Object.create(null);
	this.pageIndex++;
};

/**
 * Function: newPage
 *  
 * Start a new page.
 */
mxVsdxCanvas2D.prototype.getShapeType = function ()
{
	return this.shapeType;
};

/**
 * Function: getShapeGeo
 *  
 * return the current geo section.
 */
mxVsdxCanvas2D.prototype.getShapeGeo = function ()
{
	return this.geoSec;
};

/**
 * Function: createCellElemScaled
 * 
 * Creates a cell element and scale the value.
 */
mxVsdxCanvas2D.prototype.createCellElemScaled = function (name, val, formula)
{
	return this.createCellElem(name, val / VsdxExport.prototype.CONVERSION_FACTOR, formula);
};

/**
 * Function: createCellElem
 * 
 * Creates a cell element.
 */
mxVsdxCanvas2D.prototype.createCellElem = function (name, val, formula)
{
	var cell = this.createElt("Cell");
	cell.setAttribute("N", name);
	cell.setAttribute("V", val);
	
	if (formula) cell.setAttribute("F", formula);

	return cell;
};

mxVsdxCanvas2D.prototype.createRowScaled = function(type, index, x, y, a, b, c , d, xF, yF, aF, bF, cF, dF) 
{
	return this.createRowRel(type, index, x / VsdxExport.prototype.CONVERSION_FACTOR, y / VsdxExport.prototype.CONVERSION_FACTOR,
			a / VsdxExport.prototype.CONVERSION_FACTOR, b / VsdxExport.prototype.CONVERSION_FACTOR,
			c / VsdxExport.prototype.CONVERSION_FACTOR, d / VsdxExport.prototype.CONVERSION_FACTOR,
			xF, yF, aF, bF, cF, dF);
};

mxVsdxCanvas2D.prototype.createRowRel = function(type, index, x, y, a, b, c , d, xF, yF, aF, bF, cF, dF) 
{
	var row = this.createElt("Row");
	row.setAttribute("T", type);
	row.setAttribute("IX", index);
	row.appendChild(this.createCellElem("X", x, xF));
	row.appendChild(this.createCellElem("Y", y, yF));
	
	if (a != null && isFinite(a)) row.appendChild(this.createCellElem("A", a, aF));
	if (b != null && isFinite(b)) row.appendChild(this.createCellElem("B", b, bF));
	if (c != null && isFinite(c)) row.appendChild(this.createCellElem("C", c, cF));
	if (d != null && isFinite(d)) row.appendChild(this.createCellElem("D", d, dF));
	
	return row;
};


/**
 * Function: begin
 * 
 * Extends superclass to create path.
 */
mxVsdxCanvas2D.prototype.begin = function()
{
	this.hideUnpaintedGeoSecs();

	if (this.pathGeoSecs != null)
	{
		this.pathGeoSecs = [];
	}

	if (this.geoStepIndex > 1)
	{
		this.createGeoSec();
	}
	else
	{
		if (this.unpaintedGeoSecs != null)
		{
			this.unpaintedGeoSecs.push(this.geoSec);
		}

		if (this.pathGeoSecs != null)
		{
			this.pathGeoSecs.push(this.geoSec);
		}
	}
};

/**
 * Function: rect
 * 
 * Private helper function to create SVG elements
 */
mxVsdxCanvas2D.prototype.rect = function(x, y, w, h)
{
	// Starts a new path as in mxSvgCanvas2D. The corners are relative to the
	// size of the shape (RelMoveTo, RelLineTo), so that they follow a resize
	// in Visio.
	this.begin();
	this.moveTo(x, y);
	this.lineTo(x + w, y);
	this.lineTo(x + w, y + h);
	this.lineTo(x, y + h);
	this.close();
};

/**
 * Function: roundrect
 * 
 * Private helper function to create SVG elements
 */
mxVsdxCanvas2D.prototype.roundrect = function(x, y, w, h, dx, dy)
{
	this.rect(x, y, w, h);

	// Rounding applies to the whole shape in Visio, so the first rounded
	// rectangle of the shape gives it (this assumes that dx and dy are equal),
	// in the cells of the shape before its sections and text (the label is
	// painted first)
	var next = null;

	for (var child = this.shape.firstChild; child != null; child = child.nextSibling)
	{
		if (child.nodeName != "Cell")
		{
			next = (next != null) ? next : child;
		}
		else if (child.getAttribute("N") == "Rounding")
		{
			return;
		}
	}

	this.shape.insertBefore(this.createCellElemScaled("Rounding", dx * this.state.scale), next);
};

/**
 * Function: ellipse
 * 
 * Private helper function to create SVG elements
 */
mxVsdxCanvas2D.prototype.ellipse = function(x, y, w, h)
{
	// Starts a new path as in mxSvgCanvas2D
	this.begin();
	
	if (this.geoStepIndex > 1)	this.createGeoSec();
	
	var s = this.state;
	var geo = this.xmGeo;
	var gh = geo.height * s.scale;
	var gw = geo.width * s.scale;

	if (s.localTransform != null)
	{
		// Center and the points on the left and top of the ellipse
		var pts = [this.transformPoint(x + w / 2, y + h / 2),
			this.transformPoint(x, y + h / 2), this.transformPoint(x + w / 2, y)];

		for (var i = 0; i < pts.length; i++)
		{
			pts[i].x = (pts[i].x - geo.x + s.dx) * s.scale;
			pts[i].y = (geo.height - pts[i].y + geo.y - s.dy) * s.scale;
		}

		this.geoSec.appendChild(this.createRowScaled("Ellipse", this.geoStepIndex++,
			pts[0].x, pts[0].y, pts[1].x, pts[1].y, pts[2].x, pts[2].y,
			"Width*" + (pts[0].x / gw), "Height*" + (pts[0].y / gh),
			"Width*" + (pts[1].x / gw), "Height*" + (pts[1].y / gh),
			"Width*" + (pts[2].x / gw), "Height*" + (pts[2].y / gh)));

		return;
	}

	w = w * s.scale;
	h = h * s.scale;
	x = (x - geo.x + s.dx) * s.scale;
	y = gh + (-y + geo.y - s.dy) * s.scale;

	var xWr = (x + w/2) / gw;
	var yHr = (y - h/2) / gh;
	var aWr = x / gw;
	var bHr = (y - h/2) / gh;
	var cWr = (x + w/2) / gw;
	var dHr = y / gh;
	
	this.geoSec.appendChild(this.createRowScaled("Ellipse", this.geoStepIndex++, x + w/2, y - h/2, x, y - h/2, x + w/2, y
			, "Width*" + xWr, "Height*" + yHr, "Width*" + aWr, "Height*" + bHr, "Width*" + cWr, "Height*" + dHr));
};

/**
 * Function: moveTo
 * 
 * Moves the current path the given point.
 * 
 * Parameters:
 * 
 * x - Number that represents the x-coordinate of the point.
 * y - Number that represents the y-coordinate of the point.
 */
mxVsdxCanvas2D.prototype.moveTo = function(x, y)
{
	//MoveTo inside a geo usually produce incorrect fill
	if (this.geoStepIndex > 1)	this.createGeoSec();
	
	this.lastMoveToX = x;
	this.lastMoveToY = y;
	this.lastX = x;
	this.lastY = y;	

	var pt = this.transformPoint(x, y);
	x = pt.x;
	y = pt.y;

	var geo = this.xmGeo;
	var s = this.state;
	x = (x - geo.x + s.dx) * s.scale;
	y = (geo.height - y + geo.y - s.dy) * s.scale;
	var h = geo.height * s.scale;
	var w = geo.width * s.scale;

	// A shape without width or height has its points at 0 of that size
	this.geoSec.appendChild(this.createRowRel("RelMoveTo", this.geoStepIndex++,
		(w != 0) ? x / w : 0, (h != 0) ? y / h : 0));
};

/**
 * Function: lineTo
 * 
 * Draws a line to the given coordinates.
 * 
 * Parameters:
 * 
 * x - Number that represents the x-coordinate of the endpoint.
 * y - Number that represents the y-coordinate of the endpoint.
 */
mxVsdxCanvas2D.prototype.lineTo = function(x, y)
{
	this.lastX = x;
	this.lastY = y;	

	var pt = this.transformPoint(x, y);
	x = pt.x;
	y = pt.y;

	var geo = this.xmGeo;
	var s = this.state;
	x = (x - geo.x + s.dx) * s.scale;
	y = (geo.height - y + geo.y - s.dy) * s.scale;
	var h = geo.height * s.scale;
	var w = geo.width * s.scale;

	this.geoSec.appendChild(this.createRowRel("RelLineTo", this.geoStepIndex++,
		(w != 0) ? x / w : 0, (h != 0) ? y / h : 0));
};

/**
 * Function: quadTo
 * 
 * Adds a quadratic curve to the current path.
 * 
 * Parameters:
 * 
 * x1 - Number that represents the x-coordinate of the control point.
 * y1 - Number that represents the y-coordinate of the control point.
 * x2 - Number that represents the x-coordinate of the endpoint.
 * y2 - Number that represents the y-coordinate of the endpoint.
 */
mxVsdxCanvas2D.prototype.quadTo = function(x1, y1, x2, y2)
{
	this.lastX = x2;
	this.lastY = y2;	

	var p1 = this.transformPoint(x1, y1);
	var p2 = this.transformPoint(x2, y2);
	x1 = p1.x;
	y1 = p1.y;
	x2 = p2.x;
	y2 = p2.y;

	var s = this.state;
	var geo = this.xmGeo;

	var h = geo.height * s.scale;
	var w = geo.width * s.scale;

	x1 = (x1 - geo.x + s.dx) * s.scale;
	y1 = (geo.height - y1 + geo.y - s.dy) * s.scale;

	x2 = (x2 - geo.x + s.dx) * s.scale;
	y2 = (geo.height - y2 + geo.y - s.dy) * s.scale;

	x1 = x1 / w;
	y1 = y1 / h;
	x2 = x2 / w;
	y2 = y2 / h;

	this.geoSec.appendChild(this.createRowRel("RelQuadBezTo", this.geoStepIndex++, x2, y2, x1, y1));
};

/**
 * Function: curveTo
 * 
 * Adds a bezier curve to the current path.
 * 
 * Parameters:
 * 
 * x1 - Number that represents the x-coordinate of the first control point.
 * y1 - Number that represents the y-coordinate of the first control point.
 * x2 - Number that represents the x-coordinate of the second control point.
 * y2 - Number that represents the y-coordinate of the second control point.
 * x3 - Number that represents the x-coordinate of the endpoint.
 * y3 - Number that represents the y-coordinate of the endpoint.
 */
mxVsdxCanvas2D.prototype.curveTo = function(x1, y1, x2, y2, x3, y3)
{
	this.lastX = x3;
	this.lastY = y3;	

	var p1 = this.transformPoint(x1, y1);
	var p2 = this.transformPoint(x2, y2);
	var p3 = this.transformPoint(x3, y3);
	x1 = p1.x;
	y1 = p1.y;
	x2 = p2.x;
	y2 = p2.y;
	x3 = p3.x;
	y3 = p3.y;

	var s = this.state;
	var geo = this.xmGeo;

	var h = geo.height * s.scale;
	var w = geo.width * s.scale;

	x1 = (x1 - geo.x + s.dx) * s.scale;
	y1 = (geo.height - y1 + geo.y - s.dy) * s.scale;

	x2 = (x2 - geo.x + s.dx) * s.scale;
	y2 = (geo.height - y2 + geo.y - s.dy) * s.scale;

	x3 = (x3 - geo.x + s.dx) * s.scale;
	y3 = (geo.height - y3 + geo.y - s.dy) * s.scale;

	x1 = x1 / w;
	y1 = y1 / h;
	x2 = x2 / w;
	y2 = y2 / h;
	x3 = x3 / w;
	y3 = y3 / h;

	this.geoSec.appendChild(this.createRowRel("RelCubBezTo", this.geoStepIndex++, x3, y3, x1, y1, x2, y2));
};

/**
 * Function: close
 * 
 * Closes the current path.
 */
mxVsdxCanvas2D.prototype.close = function()
{
	//Closing with a line if last point != last MoveTo point
	if (this.lastMoveToX != this.lastX || this.lastMoveToY != this.lastY)
		this.lineTo(this.lastMoveToX, this.lastMoveToY);
};

/**
 * Function: addForeignData
 * 
 * Add ForeignData to current shape using last image in the images array
 */
mxVsdxCanvas2D.prototype.addForeignData = function(type, index) 
{
	var foreignData = this.createElt("ForeignData");
	foreignData.setAttribute("ForeignType", "Bitmap");
	this.setCompressionType(foreignData, type);
	
	var rel = this.createElt("Rel");
	rel.setAttribute("r:id", "rId" + index);
	
	
	foreignData.appendChild(rel);
	this.shape.appendChild(foreignData);
	this.shapeType = "Foreign";
	
	return foreignData;
};

/**
 * Function: setCompressionType
 *
 * Sets the CompressionType of the given ForeignData for the given image type.
 */
mxVsdxCanvas2D.prototype.setCompressionType = function(foreignData, type)
{
	type = type.toUpperCase();
	
	if (type != "BMP")
	{
		foreignData.setAttribute("CompressionType", type);
	}
	else
	{
		foreignData.removeAttribute("CompressionType");
	}
};

/**
 * Function: getImageType
 *
 * Returns the type of the given image data (png, jpeg, gif, bmp or svg) from
 * its first bytes and the given Content-Type, or null if the type is unknown.
 */
mxVsdxCanvas2D.prototype.getImageType = function(data, contentType)
{
	var head = String.fromCharCode.apply(null, new Uint8Array(data, 0,
		Math.min(data.byteLength, 4096)));
	contentType = (contentType != null) ?
		contentType.split(";")[0].trim().toLowerCase() : "";
	
	// Removes the UTF-8 byte order mark of text files
	if (head.charCodeAt(0) == 0xEF && head.charCodeAt(1) == 0xBB &&
		head.charCodeAt(2) == 0xBF)
	{
		head = head.substring(3);
	}
	
	if (Editor.isPngData(head))
	{
		return "png";
	}
	else if (Editor.isJpgData(head))
	{
		return "jpeg";
	}
	else if (head.substring(0, 4) == "GIF8")
	{
		return "gif";
	}
	else if (head.substring(0, 2) == "BM")
	{
		return "bmp";
	}
	else if (contentType == "image/svg+xml" || (contentType != "text/html" &&
		/^\s*<(\?xml|!--|!doctype\s+svg\b|svg\b)/i.test(head) &&
		head.indexOf("<svg") >= 0))
	{
		return "svg";
	}
	
	return null;
};

/**
 * Function: dropImage
 *
 * Takes an image that could not be loaded or converted out of the shapes that
 * use it, as a reference to a missing file can keep Visio from opening the
 * file. The shapes are kept, with their text.
 */
mxVsdxCanvas2D.prototype.dropImage = function(shapeImg)
{
	shapeImg.failed = true;

	for (var i = 0; i < shapeImg.nodes.length; i++)
	{
		var shape = shapeImg.nodes[i].parentNode;

		if (shape != null)
		{
			shape.removeChild(shapeImg.nodes[i]);

			for (var node = shape.firstChild; node != null;)
			{
				var next = node.nextSibling;

				if (node.nodeName == "Cell" && /^Img(OffsetX|OffsetY|Width|Height)$/.test(node.getAttribute("N")))
				{
					shape.removeChild(node);
				}

				node = next;
			}

			if (shape.getAttribute("Type") == "Foreign")
			{
				shape.setAttribute("Type", "Shape");
			}
		}
	}

	shapeImg.nodes = [];
};

/**
 * Function: image2Png
 *
 * Returns a PNG data URI of the given image element, which is painted with the
 * size w x h. It has the size of the image, but not less than it is painted
 * with and at most 2048 pixels or 4 times that, as some images are larger than
 * a canvas can be (eg. SVG images of 19 inch racks from Visio).
 */
mxVsdxCanvas2D.prototype.image2Png = function(img, w, h)
{
	var width = Math.max(img.width, w);
	var height = Math.max(img.height, h);
	var limit = Math.min(8192, Math.max(2048, 4 * Math.max(w, h)));
	var scale = Math.min(1, limit / Math.max(width, height));

	var canvas = document.createElement("canvas");
	canvas.width = Math.max(1, width * scale);
	canvas.height = Math.max(1, height * scale);
	canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);

	return canvas.toDataURL("image/png");
};

/**
 * Function: loadImage2Png
 *
 * Loads the image with the given URL in an image element and calls back with a
 * PNG data URI of it, or null if that fails. The content security policy of
 * draw.io Desktop blocks requests for images but not image elements, and their
 * pixels can be read if the server allows it (CORS).
 */
mxVsdxCanvas2D.prototype.loadImage2Png = function(src, w, h, callback)
{
	var that = this;
	this.filesLoading++;

	var done = function(pngData)
	{
		callback(pngData);
		that.filesLoading--;

		if (that.filesLoading == 0)
		{
			that.onFilesLoaded();
		}
	};

	var img = new Image();
	img.crossOrigin = "anonymous";

	img.onload = function()
	{
		var pngData = null;

		try
		{
			pngData = that.image2Png(this, w, h);
		}
		catch (e)
		{
			console.log("Image conversion failed: " + e.message);
		}

		done(pngData);
	};

	img.onerror = function()
	{
		console.log("Image could not be loaded: " + src);
		done(null);
	};

	img.src = src;
};

/**
 * Function: convertSvg2Png
 *
 * Calls back with a PNG data URI of the given SVG image, or null if the
 * conversion fails.
 */
mxVsdxCanvas2D.prototype.convertSvg2Png = function(svgData, w, h, isBase64, callback)
{
	var that = this;
	this.filesLoading++;
	try
	{
		if (!isBase64)
		{
			// In parts, as large images have too many bytes for the arguments of a call
			var bytes = new Uint8Array(svgData);
			svgData = "";

			for (var i = 0; i < bytes.length; i += 8192)
			{
				svgData += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
			}
			
			svgData =  ((window.btoa)? btoa(svgData) : Base64.encode(svgData, true));
		}
		
		var svgUrl = "data:image/svg+xml;base64," + svgData;  
			
	    var img = new Image;
	
		img.onload = function () {
		    try
		    {
		    	callback(that.image2Png(this, w, h));
		    }
		    catch(e){}//ignore

		    that.filesLoading--;
	    	
		    if (that.filesLoading == 0)
	    	{
	    		that.onFilesLoaded();
	    	}
		};
		
		img.onerror = function () {
			console.log("SVG2PNG conversion failed");

			try
		    {
		    	callback(null);
		    }
		    catch(e){}//ignore

		    that.filesLoading--;
		    
	    	if (that.filesLoading == 0)
	    	{
	    		that.onFilesLoaded();
	    	}
		};
		
		img.src = svgUrl;
	}
	catch(e)
	{
		console.log("SVG2PNG conversion failed" + e.message);
		
		try
		{
			callback(null);
	    }
	    catch(e){}//ignore

		this.filesLoading--;

		if (that.filesLoading == 0)
    	{
    		that.onFilesLoaded();
    	}
	}
};


/**
 * Function: image
 * 
 * Add image to vsdx file as a media (Foreign Object)
 */
mxVsdxCanvas2D.prototype.image = function(x, y, w, h, src, aspect, flipH, flipV)
{
	var that = this;
	var s = this.state;
	w = w * s.scale;
	h = h * s.scale;

	// Stores an image once per page: SVG images and URLs, which may be SVG
	// images, are converted to PNG images of their size, so the size is part
	// of their key
	var isData = src.indexOf("data:") == 0;
	var imgKey = (isData && !/^data:image\/svg/i.test(src)) ? src :
		src + "\n" + w + "x" + h;
	var shapeImg = (this.imageCache != null) ? this.imageCache[imgKey] : null;

	if (shapeImg != null)
	{
		this.shapeImg = shapeImg;
		this.writeImageCells(x, y, w, h);

		return;
	}

	var imgName = this.pageIndex + "_image" + (this.images.length + 1) + "."; 
	shapeImg = {nodes: []};
	var type;

	// Writes a converted image, or leaves it out if the conversion failed
	var addPng = function(name, pngData)
	{
		if (pngData != null && pngData.substring(0, 22) == "data:image/png;base64,")
		{
			that.zip.file("visio/media/" + name, pngData.substring(22), {base64: true});
		}
		else
		{
			that.dropImage(shapeImg);
		}
	};

	if (isData)
	{
		var comma = src.indexOf(",");
		var header = src.substring(5, Math.max(5, comma)); //5 is the length of "data:"
		var base64 = src.substring(comma + 1);
		var mime = header.split(";")[0];

		// Removes path separators from the name of the media file
		type = mime.substring(mime.indexOf("/") + 1).replace(/[^\w+.-]/g, "");

		// Converts URL encoded data (eg. UTF-8 SVG images) to base64
		if (header.substring(header.length - 7) != ";base64")
		{
			try
			{
				base64 = Graph.base64EncodeUnicode(decodeURIComponent(base64));
			}
			catch (e)
			{
				// Ignores images with invalid data
				return;
			}
		}

		//SVG files cannot be embedded in vsdx files, TODO convert them to a visio shape
		if (type.indexOf('svg') == 0) {
			type = 'png';
			imgName += type;
			this.convertSvg2Png(base64, w, h, true, function(pngData){
				addPng(imgName, pngData);
			});
		}
		else
		{
			imgName += type;
			this.zip.file("visio/media/" + imgName, base64, {base64: true});
		}
	}
	else if (window.XMLHttpRequest) //URL src, fetch it
	{
		src = this.converter.convert(src);
		this.filesLoading++;
		
		// The type of the URL is only used if the response has an unknown type
		var path = src.split(/[?#]/)[0];
		var urlType = path.substring(path.lastIndexOf(".") + 1).replace(/[^\w+.-]/g, "");
		var setType = function(newType)
		{
			shapeImg.type = newType;
			shapeImg.name = baseName + newType;

			for (var i = 0; i < shapeImg.nodes.length; i++)
			{
				that.setCompressionType(shapeImg.nodes[i], newType);
			}
		};
		var baseName = imgName;
		type = (urlType.indexOf('svg') == 0) ? 'png' : urlType;
		imgName += type;

		//The old browsers binary workaround doesn't work with jszip and converting to base64 encoding doesn't work also
		var xhr = new XMLHttpRequest();
		xhr.open('GET', src, true);
		xhr.responseType = 'arraybuffer';
		xhr.onreadystatechange = function(e) 
		{
		    if (this.readyState == 4) 
		    {
		    	if (this.status == 200)
	    		{
		    		// Takes the type from the response, as URLs may not match it
		    		// (eg. PNG URLs that redirect to SVG images), and updates the
		    		// name and the ForeignData, which are written after loading
		    		var mediaType = that.getImageType(this.response,
		    			this.getResponseHeader("Content-Type"));
		    		
		    		if (mediaType == null || (mediaType == "jpeg" && urlType == "jpg"))
		    		{
		    			mediaType = urlType;
		    		}
		    		
		    		var convertSvg = mediaType.indexOf('svg') == 0;
		    		setType((convertSvg) ? 'png' : mediaType);
		    		var name = shapeImg.name;
		    		
		    		//SVG files cannot be embedded in vsdx files, TODO convert them to a visio shape
		    		if (convertSvg)
	    			{
		    			that.convertSvg2Png(this.response, w, h, false, function(pngData){
		    				addPng(name, pngData);
		    			});
		    		}
		    		else
		    		{
		    			that.zip.file("visio/media/" + name, this.response);
		    		}
	    		}
		    	else if (this.status == 0)
		    	{
		    		// Blocked by a content security policy, or no connection
		    		that.loadImage2Png(src, w, h, function(pngData)
		    		{
		    			setType('png');
		    			addPng(shapeImg.name, pngData);
		    		});
		    	}
		    	else
		    	{
		    		that.dropImage(shapeImg);
		    	}
		    	
		    	that.filesLoading--;
		    	
		    	if (that.filesLoading == 0)
		    	{
		    		that.onFilesLoaded();
		    	}
		    }
		};
		xhr.send();
	}

	// Its name is final and it is known if it failed once all files are loaded
	shapeImg.name = imgName;
	this.images.push(shapeImg);
	
	//TODO can a shape has more than one image?
	//We add one to the id as rId1 is reserved for the edges master
	shapeImg.type = type;
	shapeImg.id = this.images.length + 1;
	this.shapeImg = shapeImg;

	if (this.imageCache != null)
	{
		this.imageCache[imgKey] = shapeImg;
	}

	//TODO support aspect, flipH and flipV
	this.writeImageCells(x, y, w, h);
	
//	var s = this.state;
//	x += s.dx;
//	y += s.dy;
//	
//	if (s.alpha < 1 || s.fillAlpha < 1)
//	{
//		node.setAttribute('opacity', s.alpha * s.fillAlpha);
//	}
//	
//	var tr = this.state.transform || '';
//	
//	if (flipH || flipV)
//	{
//		var sx = 1;
//		var sy = 1;
//		var dx = 0;
//		var dy = 0;
//		
//		if (flipH)
//		{
//			sx = -1;
//			dx = -w - 2 * x;
//		}
//		
//		if (flipV)
//		{
//			sy = -1;
//			dy = -h - 2 * y;
//		}
//		
//		// Adds image tansformation to existing transform
//		tr += 'scale(' + sx + ',' + sy + ')translate(' + (dx * s.scale) + ',' + (dy * s.scale) + ')';
//	}
//
//	if (tr.length > 0)
//	{
//		node.setAttribute('transform', tr);
//	}
//	
//	if (!this.pointerEvents)
//	{
//		node.setAttribute('pointer-events', 'none');
//	}
};

/**
 * Function: writeImageCells
 * 
 * Writes the position and the size of the image of the shape, w and h scaled.
 */
mxVsdxCanvas2D.prototype.writeImageCells = function(x, y, w, h)
{
	var s = this.state;
	var geo = this.xmGeo;
	x = (x - geo.x + s.dx) * s.scale;
	y = (geo.height - y + geo.y - s.dy) * s.scale;

	this.shape.appendChild(this.createCellElemScaled("ImgOffsetX", x));
	this.shape.appendChild(this.createCellElemScaled("ImgOffsetY", y - h));
	this.shape.appendChild(this.createCellElemScaled("ImgWidth", w));
	this.shape.appendChild(this.createCellElemScaled("ImgHeight", h));
};

/**
 * Function: text
 * 
 * Paints the given text. Possible values for format are empty string for
 * plain text and html for HTML markup. HTML labels
 * are not available as part of shapes with no foreignObject support in SVG
 * (eg. IE9, IE10).
 * 
 * Parameters:
 * 
 * x - Number that represents the x-coordinate of the text.
 * y - Number that represents the y-coordinate of the text.
 * w - Number that represents the available width for the text or 0 for automatic width.
 * h - Number that represents the available height for the text or 0 for automatic height.
 * str - String that specifies the text to be painted.
 * align - String that represents the horizontal alignment.
 * valign - String that represents the vertical alignment.
 * wrap - Boolean that specifies if word-wrapping is enabled. Requires w > 0.
 * format - Empty string for plain text or 'html' for HTML markup.
 * overflow - Specifies the overflow behaviour of the label. Requires w > 0 and/or h > 0.
 * clip - Boolean that specifies if the label should be clipped. Requires w > 0 and/or h > 0.
 * rotation - Number that specifies the angle of the rotation around the anchor point of the text.
 * dir - Optional string that specifies the text direction. Possible values are rtl and lrt.
 */
mxVsdxCanvas2D.prototype.text = function(x, y, w, h, str, align, valign, wrap, format, overflow, clip, rotation, dir)
{
	var that = this;
	if (this.textEnabled && str != null)
	{
		if (mxUtils.isNode(str))
		{
			str = mxUtils.getOuterHtml(str);
		}

		// Text that the shape paints itself uses the font of the canvas, which
		// the shape sets, the label the font of the cell (see paintingLabel)
		var s = this.state;
		var fontStyle = mxUtils.getValue(that.cellState.style, "fontStyle", 0);
		var font = (this.paintingLabel) ? {fontColor: this.getPaintColor(that.cellState.style["fontColor"]),
				fontSize: that.cellState.style["fontSize"],
				fontFamily: that.cellState.style["fontFamily"],
				bold: (fontStyle & mxConstants.FONT_BOLD) != 0,
				italic: (fontStyle & mxConstants.FONT_ITALIC) != 0,
				underline: (fontStyle & mxConstants.FONT_UNDERLINE) != 0} :
			{fontColor: this.getPaintColor(s.fontColor), fontSize: s.fontSize,
				// First font of a CSS list, as Visio takes one font
				fontFamily: (s.fontFamily != null) ? String(s.fontFamily).split(',')[0].
					replace(/["']/g, '').trim() : null,
				bold: (s.fontStyle & mxConstants.FONT_BOLD) != 0,
				italic: (s.fontStyle & mxConstants.FONT_ITALIC) != 0,
				underline: (s.fontStyle & mxConstants.FONT_UNDERLINE) != 0};

		//This is the case with edges
		if (w == 0 && h == 0)
		{
			var strSize = mxUtils.getSizeForString(str, font.fontSize, font.fontFamily);
			w = strSize.width * 2;
			h = strSize.height * 2;
		}
		
		//TODO support HTML text formatting and remaining attributes
		if (format == 'html')
    	{
    		if (mxUtils.getValue(this.cellState.style, 'nl2Br', '1') != '0')
			{
				// Removes newlines from HTML and converts breaks to newlines
				// to match the HTML output in plain text
    			str = str.replace(/\n/g, '').replace(/<br\s*.?>/g, '\n');
			}
    		
    		// Removes HTML tags
			if (this.html2txtDiv == null)
				this.html2txtDiv = document.createElement('div');
			
			this.html2txtDiv.innerHTML = Graph.sanitizeHtml(str);
			str = mxUtils.extractTextWithWhitespace(this.html2txtDiv.childNodes);
    	}
		
		var geo = this.xmGeo;

		w = w * s.scale;
		h = h * s.scale;

		var charSect = this.createElt("Section");
		charSect.setAttribute('N', 'Character');

		var pSect = this.createElt("Section");
		pSect.setAttribute('N', 'Paragraph');

		var text = this.createElt("Text");

		var rowIndex = 0, pIndex = 0;
		var calcW = 0, calcH = 0, lastW = 0, lastH = 0, lineH = 0;

		// A paragraph ends with a newline, the next text starts one with a pp
		// marker and its row in the Paragraph section, with a bullet if it is
		// the first paragraph of an item (itemStart) of a list (bulletDepth > 0)
		var paraStart = true, bulletDepth = 0, itemStart = false;

		// Ends the paragraph of the text before a block. It writes no measured
		// run, which counted the line of that text again (the text block of a
		// label aligned at the top or the bottom was placed a line off)
		var endParagraph = function()
		{
			text.appendChild(that.xmlDoc.createTextNode("\n"));
			paraStart = true;
		};
		
		var createTextRow = function(styleMap, charSect, pSect, textEl, txt) 
		{
			var fontSize = styleMap['fontSize'];
			var fontFamily = styleMap['fontFamily'];
			
			var strRect = mxUtils.getSizeForString(txt, fontSize, fontFamily);
			var wrapped = false;
			
			if (wrap && strRect.width > w) 
			{
				strRect = mxUtils.getSizeForString(txt, fontSize, fontFamily, w);
				wrapped = true;
			}

			// A label that does not wrap is as wide as its text, also past the
			// shape (eg. below an icon): Visio would wrap it at a narrower
			// block until it recalculates TEXTWIDTH (draw2visio)
			var maxW = (wrap) ? w : Infinity;

			if (styleMap['blockElem'])
			{
				lastW += strRect.width;
				calcW = Math.min(Math.max(calcW, lastW), maxW);
				lastW = 0;
				lastH = Math.max(lastH, strRect.height);
				calcH += lastH + lineH;
				lineH = lastH;
				lastH = 0;
			}
			else 
			{
				lastW += strRect.width;
				calcW = Math.min(Math.max(calcW, lastW), maxW);
				lastH = Math.max(lastH, strRect.height);
				calcH = Math.max(calcH, lastH);
			}

			var content = txt + (styleMap['blockElem']? "\n" : "");

			// A run without text writes no cp marker and no Character row: an
			// empty cp at the end of the text and the row it named were two
			// warnings of Visio per text on open (hediet/vscode-drawio#575).
			// The run still counts in the size of the text above, as before.
			if (content.length == 0)
			{
				return;
			}

			var charRow = that.createElt("Row");
			charRow.setAttribute('IX', rowIndex);
			
			
			if (styleMap['fontColor'])	charRow.appendChild(that.createCellElem("Color", mxUtils.rgba2hex(styleMap['fontColor'])));
			
			if (fontSize)	charRow.appendChild(that.createCellElemScaled("Size", fontSize * 0.97)); //the magic number 0.97 is needed such that text do not overflow
			
			if (fontFamily)	charRow.appendChild(that.createCellElem("Font", fontFamily));
			
			//0x00 No format
			//0x01 Specifies that the text run has a bold character property. 
			//0x02 Specifies that the text run has an italic character property. 
			//0x04 Specifies that the text run has an underline character property. 
			//0x08 Specifies that the text run has a small caps character property.
			var style = 0;
			if (styleMap['bold']) style |= 0x1;
			if (styleMap['italic']) style |= 0x2;
			if (styleMap['underline']) style |= 0x4;
			
			charRow.appendChild(that.createCellElem("Style", style));
			charRow.appendChild(that.createCellElem("Case", "0"));
			// 1 superscript, 2 subscript (draw2visio)
			charRow.appendChild(that.createCellElem("Pos", (styleMap['pos'] != null) ? styleMap['pos'] : "0"));

			if (styleMap['strike'])
			{
				charRow.appendChild(that.createCellElem("Strikethru", "1"));
			}

			charRow.appendChild(that.createCellElem("FontScale", "1"));
			charRow.appendChild(that.createCellElem("Letterspace", "0"));
			
			charSect.appendChild(charRow);

			var cp = that.createElt("cp");
			cp.setAttribute('IX', rowIndex++);
			textEl.appendChild(cp);

			if (paraStart)
			{
				var pRow = that.createElt("Row");
				pRow.setAttribute('IX', pIndex);
				
				var align = 1; //center is default
				
				switch(styleMap['align'])
				{
					case 'left': align = 0; break;
					case 'center': align = 1; break;
					case 'right': align = 2; break;
					case 'start': align = 0; break; //TODO check right-to-left
					case 'end': align = 2; break; //TODO check right-to-left
					case 'justify': align = 0; break;
					default:
						align = 1;
				}
				
				pRow.appendChild(that.createCellElem("HorzAlign", align));

				// 120% of the font size, the line height of draw.io
				pRow.appendChild(that.createCellElem("SpLine", "-1.2"));

				// One bullet per item, as the browser paints it: the lines after
				// a break or a nested list in the item have none
				if (bulletDepth > 0 && itemStart)
				{
					pRow.appendChild(that.createCellElem("Bullet", "1"));
				}

				itemStart = false;

				pSect.appendChild(pRow);
				
				var pp = that.createElt("pp");
				pp.setAttribute('IX', pIndex++);
				textEl.appendChild(pp);
				paraStart = false;
			}

			textEl.appendChild(that.xmlDoc.createTextNode(content));
			paraStart = content.charAt(content.length - 1) == "\n";
		};

		var processNodeChildren = function(ch, pStyle) 
		{
			pStyle = pStyle || {};
			for (var i=0; i<ch.length; i++) 
			{
				var curCh = ch[i];
				
				if (curCh.nodeType == 3) 
				{ //#text
					var fontStyle = that.cellState.style["fontStyle"];
					var styleMap = {
						fontColor: pStyle['fontColor'] || that.getPaintColor(that.cellState.style["fontColor"]),
						fontSize: pStyle['fontSize'] || that.cellState.style["fontSize"],
						fontFamily: pStyle['fontFamily'] || that.cellState.style["fontFamily"],
						align: pStyle['align'] || that.cellState.style["align"],
						bold: pStyle['bold'] || (fontStyle & 1),
						italic: pStyle['italic'] || (fontStyle & 2),
						underline: pStyle['underline'] || (fontStyle & 4),
						strike: pStyle['strike'] || (fontStyle & 8),
						pos: pStyle['pos']
					};
					
					var brNext = false;
					
					if (i + 1 < ch.length && ch[i + 1].nodeName.toUpperCase() == 'BR')
					{
						brNext = true;
						i++;
					}
					// The labels do not paint spaces at the start of a line
					// (white-space normal or nowrap), such as those between
					// two blocks, so they start no paragraph (an empty line or
					// a lone bullet in Visio)
					else if (paraStart && /^[ \t\n\r\f]*$/.test(curCh.textContent) &&
						!/^(pre|break-spaces)/.test(window.getComputedStyle(curCh.parentNode).
							getPropertyValue('white-space')))
					{
						continue;
					}
					
					//VSDX doesn't have numbered list!
					createTextRow(styleMap, charSect, pSect, text, (pStyle['OL']? pStyle['LiIndex'] + '. ' : '') + curCh.textContent + (brNext? '\n' : ''));
				} 
				else if (curCh.nodeType == 1) 
				{ //element
					var nodeName = curCh.nodeName.toUpperCase();
					var chLen = curCh.childNodes.length;
					var style = window.getComputedStyle(curCh, null);
					// Chrome gives the computed font-weight as a number (700)
					var weight = style.getPropertyValue('font-weight');
					var styleMap = {
						bold: weight == 'bold' || weight == 'bolder' || parseInt(weight) >= 600 || pStyle['bold'],
						italic: style.getPropertyValue('font-style') == 'italic' || pStyle['italic'],
						underline: style.getPropertyValue('text-decoration').indexOf('underline') >= 0 || pStyle['underline'],
						// text-decoration is not inherited, so the runs in a <s> keep it
						strike: style.getPropertyValue('text-decoration').indexOf('line-through') >= 0 || pStyle['strike'],
						pos: (nodeName == 'SUP' || style.getPropertyValue('vertical-align') == 'super') ? '1' :
							((nodeName == 'SUB' || style.getPropertyValue('vertical-align') == 'sub') ? '2' : pStyle['pos']),
						align: style.getPropertyValue('text-align'),
						fontColor: style.getPropertyValue('color'),
						fontSize: parseFloat(style.getPropertyValue('font-size')),
						fontFamily: style.getPropertyValue('font-family').replace(/"/g, ''), //remove quotes
						blockElem: style.getPropertyValue('display') == 'block' || nodeName == "BR" || nodeName == "LI",
						OL: pStyle['OL'],
						LiIndex: pStyle['LiIndex']
					};
					
					//VSDX doesn't have numbered list!
					if (nodeName == "OL")
					{
						styleMap['OL'] = true;
					}
					else if (nodeName == "LI")
					{
						styleMap['LiIndex'] = i + 1;
						itemStart = true;
					}
					
					if (chLen > 0)
					{
						// A block starts a paragraph (the text before it ends
						// the one before)
						if (styleMap['blockElem'] && !paraStart)
						{
							endParagraph();
						}

						// The paragraphs of a list (not of an empty one, which
						// has no end) have bullets
						if (nodeName == "UL")
						{
							bulletDepth++;
						}

						processNodeChildren(curCh.childNodes, styleMap);
						
						if (nodeName == "UL")
						{
							bulletDepth--;
						}
						// An item without text gives its bullet to no paragraph
						// after it
						else if (nodeName == "LI")
						{
							itemStart = false;
						}

						// A block ends its paragraph, if it has text after the
						// end of the last paragraph
						if (!styleMap['blockElem'] || !paraStart)
						{
							createTextRow(styleMap, charSect, pSect, text, "");
						}
					}
					else
					{
						//VSDX doesn't have numbered list!
						createTextRow(styleMap, charSect, pSect, text, (pStyle['OL']? pStyle['LiIndex'] + '. ' : '') + curCh.textContent);
					}
				}
			}
		};
		
		if (format == 'html' && mxClient.IS_SVG && this.paintingLabel)
		{
			//Get the actual HTML label node
			var elt = this.cellState.text.node.getElementsByTagName('div')[mxClient.NO_FO? 0 : 1];
			
			if (elt != null)
			{
				// The label paints light-dark CSS colors, which resolve to the
				// dark colors in dark mode, so the computed styles are read in
				// the light color scheme to export the colors of the document
				var colorScheme = elt.style.colorScheme;
				elt.style.colorScheme = 'light';

				try
				{
					processNodeChildren(elt.childNodes, {});
				}
				finally
				{
					elt.style.colorScheme = colorScheme;
				}
			}
		}
		else
		{
			//If it is not HTML or SVG, we fall back to removing html format
			var styleMap = mxUtils.clone(font);
			styleMap.align = align;
			createTextRow(styleMap, charSect, pSect, text, str);
		}

		// The last paragraph ends with its text: a newline after it is an
		// empty line in Visio, which also counts in TEXTHEIGHT (draw2visio)
		for (var node = text.lastChild; node != null; node = node.previousSibling)
		{
			if (node.nodeType == 3)
			{
				node.nodeValue = node.nodeValue.replace(/\n+$/, '');

				if (node.nodeValue.length > 0)
				{
					break;
				}
			}
			else if (node.nodeName == 'pp')
			{
				break;
			}
		}

		// The runs that are left without text by this (a block at the end of
		// the label) write no cp or pp marker and no row either, as runs
		// without text in createTextRow: an empty run at the end of the text
		// was a warning of Visio on open (hediet/vscode-drawio#575). The first
		// run stays, so that a text without characters keeps its rows
		var removeRow = function(sect, ix)
		{
			for (var row = sect.lastChild; row != null; row = row.previousSibling)
			{
				if (row.getAttribute('IX') == ix)
				{
					sect.removeChild(row);

					break;
				}
			}
		};

		while (text.lastChild != null)
		{
			var last = text.lastChild;

			if (last.nodeType == 3 && last.nodeValue.length == 0)
			{
				text.removeChild(last);
			}
			else if ((last.nodeName == 'cp' || last.nodeName == 'pp') &&
				last.getAttribute('IX') != '0')
			{
				removeRow((last.nodeName == 'cp') ? charSect : pSect, last.getAttribute('IX'));
				text.removeChild(last);
			}
			else
			{
				break;
			}
		}

		// A Visio shape has one text block. The label is painted first (see
		// VsdxExport.paintLabel), so more text that the shape paints itself
		// goes into a shape whose box is the text block (see addTextSubShapes)
		var target = this.shape;

		if (this.paintingLabel)
		{
			this.shapeText = true;
			this.addLabelCells(target, x, y, (wrap) ? Math.max(w, calcW) : ((calcW > 0) ? calcW : w),
				(calcH > 0) ? calcH : h, align, valign, wrap, rotation);
		}
		else
		{
			var wShift = 0, hShift = 0;

			h = Math.max(h, calcH); 
			w = Math.max(w, calcW);
			var hw = w/2, hh = h/2;
			var pRotDegrees = parseInt(mxUtils.getValue(this.cellState.style, 'rotation', '0'));
			var pRot = pRotDegrees * Math.PI / 180;

			// The text block ends (right) or starts (left) at x and the paragraphs
			// are aligned with align (see createTextRow) as in mxSvgCanvas2D
			switch(align) 
			{
				case "right": 
					if (pRotDegrees != 0) 
					{
						x -= hw * Math.cos(pRot);
						y -= hw * Math.sin(pRot);
					}
					else 
					{
						wShift = hw;
					}
				break;
				case "center":
					//nothing
				break;
				case "left":
					if (pRotDegrees != 0) 
					{
						x += hw * Math.cos(pRot);
						y += hw * Math.sin(pRot);
					}
					else
					{
						wShift = -hw;
					}
				break;
			}

			switch(valign) 
			{
				case "top": 
					if (pRotDegrees != 0) 
					{
						x += hh * Math.sin(pRot);
						y += hh * Math.cos(pRot);
					}
					else
					{
						hShift = calcH/2;
					}
				break;
				case "middle":
					//nothing
				break;
				case "bottom": 
					if (pRotDegrees != 0) 
					{
						x -= hh * Math.sin(pRot);
						y -= hh * Math.cos(pRot);
					}
					else
					{
						hShift = -calcH/2;
					}
				break;
			}

			x = (x - geo.x + s.dx) * s.scale;
			y = (geo.height - y + geo.y - s.dy) * s.scale;
			var locPinX = hw + wShift;
			var locPinY = hh + hShift;
			rotation -= pRotDegrees;

			if (this.textSubShapes != null && this.shapeText)
			{
				target = this.createElt("Shape");
				this.textSubShapes.push(target);
				target.appendChild(this.createCellElemScaled("PinX", x));
				target.appendChild(this.createCellElemScaled("PinY", y));
				target.appendChild(this.createCellElemScaled("Width", w));
				target.appendChild(this.createCellElemScaled("Height", h));
				target.appendChild(this.createCellElemScaled("LocPinX", locPinX));
				target.appendChild(this.createCellElemScaled("LocPinY", locPinY));

				if (rotation != 0)
					target.appendChild(this.createCellElem("Angle", (360 - rotation) * Math.PI / 180));
			}
			else
			{
				this.shapeText = true;
				target.appendChild(this.createCellElemScaled("TxtPinX", x));
				target.appendChild(this.createCellElemScaled("TxtPinY", y));
				target.appendChild(this.createCellElemScaled("TxtWidth", w));
				target.appendChild(this.createCellElemScaled("TxtHeight", h));
				target.appendChild(this.createCellElemScaled("TxtLocPinX", locPinX));
				target.appendChild(this.createCellElemScaled("TxtLocPinY", locPinY));

				if (rotation != 0)
					target.appendChild(this.createCellElem("TxtAngle", (360 - rotation) * Math.PI / 180));
			}
		}
		
		target.appendChild(charSect);
		target.appendChild(pSect);
		target.appendChild(text);
//		if (overflow != null)
//		{
//			elem.setAttribute('overflow', overflow);
//		}
//		
//		if (clip != null)
//		{
//			elem.setAttribute('clip', (clip) ? '1' : '0');
//		}
//		
//		if (dir != null)
//		{
//			elem.setAttribute('dir', dir);
//		}
	}
};

/**
 * Function: addLabelCells
 *
 * Adds the text block of the label to the given shape. (x, y) is the anchor
 * of the label in the coordinates of the canvas (see mxText.paint and
 * mxCellRenderer.getLabelBounds), where mxSvgCanvas2D.text starts (left,
 * top), centers (center, middle) or ends (right, bottom) the text, which it
 * turns by rotation about the anchor. Visio sizes the block to its text with
 * TEXTWIDTH (unless the label wraps) and TEXTHEIGHT (as draw2visio does):
 * TxtLocPin keeps the side of the block that draw.io aligns with the anchor
 * at TxtPin and VerticalAlign the text at that side of the block, so the
 * label stays where draw.io paints it if Visio measures the text otherwise.
 * tw and th are the width and the height of the text as the browser
 * measures it (tw is the width of the block of a wrapped label).
 */
mxVsdxCanvas2D.prototype.addLabelCells = function(target, x, y, tw, th, align, valign, wrap, rotation)
{
	var s = this.state;
	var geo = this.xmGeo;
	var px = x + s.dx;
	var py = y + s.dy;

	// The shape turns about its center by its Angle, so the anchor is turned
	// back into the frame of the shape and the text by the rest
	if (this.shapeRotation != 0)
	{
		var rad = -this.shapeRotation * Math.PI / 180;
		var pt = mxUtils.getRotatedPoint(new mxPoint(px, py), Math.cos(rad), Math.sin(rad),
			new mxPoint(geo.x + geo.width / 2, geo.y + geo.height / 2));
		px = pt.x;
		py = pt.y;
	}

	var lx = (px - geo.x) * s.scale;
	var ly = (geo.height - py + geo.y) * s.scale;
	var angle = rotation - this.shapeRotation;
	var fx = (align == mxConstants.ALIGN_LEFT) ? 0 : ((align == mxConstants.ALIGN_RIGHT) ? 1 : 0.5);
	var fy = (valign == mxConstants.ALIGN_TOP) ? 1 : ((valign == mxConstants.ALIGN_BOTTOM) ? 0 : 0.5);

	// Visio flips the text block with the shape (FlipX and FlipY of
	// VsdxExport) without mirroring the text, so the label is flipped
	// here to end up where draw.io paints it: one flip mirrors the
	// angle, two flips cancel out (see createLabelSubShape in importer)
	var flipX = this.isShapeFlipped("FlipX");
	var flipY = this.isShapeFlipped("FlipY");

	if (flipX)
	{
		lx = geo.width * s.scale - lx;
		fx = 1 - fx;
	}

	if (flipY)
	{
		ly = geo.height * s.scale - ly;
		fy = 1 - fy;
	}

	if (flipX != flipY)
	{
		angle = -angle;
	}

	// The label of an edge stays at the same place between its ends when
	// Visio moves an end (the frame of an edge starts at its begin point), on
	// an axis where its path stretches with the label in it (see
	// VsdxExport.isStretchable): as a factor of a tiny span, a label far off
	// it would move many times as far as the end, away from the bends it is
	// on, which keep their values
	var width = geo.width * s.scale, height = geo.height * s.scale;
	var factor = VsdxExport.prototype.formatFactor;
	var anchor = new mxPoint(px, py);
	var stretchX = this.edgeFrame && VsdxExport.prototype.isStretchable(this.edgePoints, "x", anchor);
	var stretchY = this.edgeFrame && VsdxExport.prototype.isStretchable(this.edgePoints, "y", anchor);

	target.appendChild(this.createCellElemScaled("TxtPinX", lx,
		(stretchX) ? "Width*" + factor(lx / width) : null));
	target.appendChild(this.createCellElemScaled("TxtPinY", ly,
		(stretchY) ? "Height*" + factor(ly / height) : null));
	target.appendChild(this.createCellElemScaled("TxtWidth", tw, (wrap) ? null : "TEXTWIDTH(TheText)"));
	target.appendChild(this.createCellElemScaled("TxtHeight", th, "TEXTHEIGHT(TheText,TxtWidth)"));
	target.appendChild(this.createCellElemScaled("TxtLocPinX", tw * fx, "TxtWidth*" + fx));
	target.appendChild(this.createCellElemScaled("TxtLocPinY", th * fy, "TxtHeight*" + fy));
	target.appendChild(this.createCellElem("VerticalAlign", (valign == mxConstants.ALIGN_TOP) ? 0 :
		((valign == mxConstants.ALIGN_BOTTOM) ? 2 : 1)));

	angle = ((360 - angle) % 360 + 360) % 360;

	if (Math.abs(angle) > 1e-9 && Math.abs(angle - 360) > 1e-9)
	{
		target.appendChild(this.createCellElem("TxtAngle", angle * Math.PI / 180));
	}
};

/**
 * Function: isShapeFlipped
 * 
 * Returns true if the current shape has the given flip cell (FlipX or FlipY)
 * with the value 1.
 */
mxVsdxCanvas2D.prototype.isShapeFlipped = function(name)
{
	for (var node = this.shape.firstChild; node != null; node = node.nextSibling)
	{
		if (node.nodeName == "Cell" && node.getAttribute("N") == name)
		{
			return node.getAttribute("V") == "1";
		}
	}

	return false;
};

/**
 * Function: rotate
 * 
 * Sets the rotation of the canvas. The first call in the paint of a shape
 * (see <mxShape.updateTransform>) is the rotation of the shape, which is
 * written as its Angle cell (FlipX and FlipY are written by VsdxExport).
 * Visio can only turn and flip the whole shape, so the following calls (eg.
 * tables, which paint in unrotated and unflipped coordinates) transform the
 * points of the paths as in <mxSvgCanvas2D.rotate>. Text and images are not
 * transformed.
 */
mxVsdxCanvas2D.prototype.rotate = function(theta, flipH, flipV, cx, cy)
{
	var s = this.state;

	if (!s.shapeTransformed)
	{
		s.shapeTransformed = true;

		//Vsdx has flipX/Y support separate from rotation
		if (theta != 0)
		{
			cx += s.dx;
			cy += s.dy;
		
			cx *= s.scale;
			cy *= s.scale;

			this.shape.appendChild(this.createCellElem("Angle", (360 - theta) * Math.PI / 180));
			
			s.rotation = s.rotation + theta;
			s.rotationCx = cx;
			s.rotationCy = cy;
		}
	}
	else if (theta != 0 || flipH || flipV)
	{
		cx = (cx + s.dx) * s.scale;
		cy = (cy + s.dy) * s.scale;
		var m = (s.localTransform != null) ? s.localTransform : [1, 0, 0, 1, 0, 0];

		// Appends the matrix [a, b, c, d, e, f] to m, so that it applies first
		var concat = function(a, b, c, d, e, f)
		{
			m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b,
				m[0] * c + m[2] * d, m[1] * c + m[3] * d,
				m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
		};

		if (flipH && flipV)
		{
			theta += 180;
		}
		else if (flipH != flipV)
		{
			concat((flipH) ? -1 : 1, 0, 0, (flipV) ? -1 : 1,
				(flipH) ? 2 * cx : 0, (flipV) ? 2 * cy : 0);
		}

		if (flipH ? !flipV : flipV)
		{
			theta *= -1;
		}

		if (theta != 0)
		{
			var rad = theta * Math.PI / 180;
			var cos = Math.cos(rad);
			var sin = Math.sin(rad);
			concat(cos, sin, -sin, cos, cx - cx * cos + cy * sin,
				cy - cx * sin - cy * cos);
		}

		s.localTransform = m;
	}
};

/**
 * Function: transformPoint
 * 
 * Returns the given point with the transform of the rotate calls after the
 * rotation of the shape (see <rotate>).
 */
mxVsdxCanvas2D.prototype.transformPoint = function(x, y)
{
	var s = this.state;
	var m = s.localTransform;

	if (m != null)
	{
		var px = (x + s.dx) * s.scale;
		var py = (y + s.dy) * s.scale;
		x = (m[0] * px + m[2] * py + m[4]) / s.scale - s.dx;
		y = (m[1] * px + m[3] * py + m[5]) / s.scale - s.dy;
	}

	return new mxPoint(x, y);
};


/**
 * Function: stroke
 * 
 * Paints the outline of the current drawing buffer.
 */
mxVsdxCanvas2D.prototype.stroke = function()
{
	this.geoSec.appendChild(this.createCellElem("NoFill", "1"));
	this.geoSec.appendChild(this.createCellElem("NoLine", "0"));
	this.paintPathGeoSecs("1", "0");
	this.setGeoSecsPainted(false, true);
};

/**
 * Function: fill
 * 
 * Fills the current drawing buffer.
 */
mxVsdxCanvas2D.prototype.fill = function()
{
	this.geoSec.appendChild(this.createCellElem("NoFill", "0"));
	this.geoSec.appendChild(this.createCellElem("NoLine", "1"));
	this.paintPathGeoSecs("0", "1");
	this.setGeoSecsPainted(true, false);
};

/**
 * Function: fillAndStroke
 * 
 * Fills the current drawing buffer and its outline.
 */
mxVsdxCanvas2D.prototype.fillAndStroke = function()
{
	this.geoSec.appendChild(this.createCellElem("NoFill", "0"));
	this.geoSec.appendChild(this.createCellElem("NoLine", "0"));
	this.paintPathGeoSecs("0", "0");
	this.setGeoSecsPainted(true, true);
};

/**
 * Function: paintPathGeoSecs
 *
 * Gives the NoFill and NoLine of the current section to the other sections
 * of the current path (each moveTo after the first starts one), which would
 * otherwise be filled and stroked as Visio's default (draw2visio).
 */
mxVsdxCanvas2D.prototype.paintPathGeoSecs = function(noFill, noLine)
{
	if (this.pathGeoSecs != null)
	{
		for (var i = 0; i < this.pathGeoSecs.length; i++)
		{
			var geoSec = this.pathGeoSecs[i];
			var painted = false;

			for (var node = geoSec.firstChild; node != null && !painted; node = node.nextSibling)
			{
				painted = node.nodeName == "Cell" && node.getAttribute("N") == "NoFill";
			}

			if (geoSec != this.geoSec && !painted)
			{
				geoSec.appendChild(this.createCellElem("NoFill", noFill));
				geoSec.appendChild(this.createCellElem("NoLine", noLine));
			}
		}
	}
};

/**
 * Function: setGeoSecsPainted
 * 
 * Marks the geometry sections of the current path as painted (see
 * <hideUnpaintedGeoSecs>) and keeps the fill and stroke of the canvas
 * they were painted with (see <applyGeoSecPaints>).
 */
mxVsdxCanvas2D.prototype.setGeoSecsPainted = function(fill, stroke)
{
	if (this.unpaintedGeoSecs != null)
	{
		this.unpaintedGeoSecs = [];
	}

	if (this.pathGeoSecs != null && this.geoSecPaints != null)
	{
		var s = this.state;
		var fillPaint = null;
		var strokePaint = null;

		if (fill)
		{
			var gradient = this.getPaintColor(s.gradientColor);
			var alpha = Number(s.alpha) * Number(s.fillAlpha);
			fillPaint = {color: this.getPaintColor(s.fillColor), gradient: gradient,
				direction: s.gradientDirection, shadow: s.shadow == true,
				alpha: (gradient != null) ? alpha * Number(s.gradientFillAlpha) : alpha,
				alpha2: (gradient != null) ? alpha * Number(s.gradientAlpha) : null};
		}

		if (stroke)
		{
			strokePaint = {color: this.getPaintColor(s.strokeColor),
				width: Number(s.strokeWidth), dashed: s.dashed == true,
				shadow: s.shadow == true, alpha: Number(s.alpha) * Number(s.strokeAlpha)};
		}

		for (var i = 0; i < this.pathGeoSecs.length; i++)
		{
			var ix = parseInt(this.pathGeoSecs[i].getAttribute("IX"));
			var paint = this.geoSecPaints[ix];

			if (paint == null)
			{
				paint = {};
				this.geoSecPaints[ix] = paint;
			}

			if (fill)
			{
				paint.fill = fillPaint;
			}

			if (stroke)
			{
				paint.stroke = strokePaint;
			}
		}
	}
};

/**
 * Function: addTextSubShapes
 * 
 * Adds the text blocks after the first one of the current shape as shapes
 * without geometry, whose box is the text block (see text), to the group of
 * the shape (see applyGeoSecPaints), after the geometry. Shapes that are no
 * group (eg. with an image) get all text blocks as before.
 */
mxVsdxCanvas2D.prototype.addTextSubShapes = function()
{
	if (this.textSubShapes == null || this.textSubShapes.length == 0)
	{
		return;
	}

	var shapes = null;

	if (this.shapeImg == null && this.shapeType == "Group")
	{
		for (var node = this.shape.lastChild; node != null; node = node.previousSibling)
		{
			if (node.nodeName == "Shapes")
			{
				shapes = node;
				break;
			}
		}
	}

	for (var i = 0; i < this.textSubShapes.length; i++)
	{
		var sub = this.textSubShapes[i];

		if (shapes == null)
		{
			// Frame cells of the text block as text block cells (TxtPinX etc.)
			while (sub.firstChild != null)
			{
				var node = sub.firstChild;

				if (node.nodeName == "Cell")
				{
					node.setAttribute("N", "Txt" + node.getAttribute("N"));
				}

				this.shape.appendChild(node);
			}
		}
		else
		{
			var subId = this.createShapeId();
			sub.setAttribute("ID", subId);
			sub.setAttribute("NameU", "Shape" + subId);
			sub.setAttribute("Type", "Shape");
			sub.setAttribute("LineStyle", "0");
			sub.setAttribute("FillStyle", "0");
			sub.setAttribute("TextStyle", "0");

			// After the frame cells written in text
			var first = sub.firstChild;

			while (first != null && first.nodeName == "Cell")
			{
				first = first.nextSibling;
			}

			var layer = this.getShapeCell("LayerMember");

			if (layer != null)
			{
				sub.insertBefore(this.createCellElem("LayerMember", layer), first);
			}

			sub.insertBefore(this.createCellElem("FillPattern", 0), first);
			sub.insertBefore(this.createCellElem("LinePattern", 0), first);
			shapes.appendChild(sub);
		}
	}

	this.textSubShapes = [];
};

/**
 * Function: getPaintColor
 * 
 * Returns the given color as a lowercase hex color, as VsdxExport writes it,
 * or null for none.
 */
mxVsdxCanvas2D.prototype.getPaintColor = function(color)
{
	if (color == null || color == mxConstants.NONE)
	{
		return null;
	}

	if (mxUtils.isLightDarkColor(color))
	{
		color = mxUtils.parseLightDarkColor(color).light;
	}

	color = mxUtils.rgba2hex(color);

	return (color != null && color != mxConstants.NONE) ?
		String(color).toLowerCase() : null;
};

/**
 * Function: getShapePaint
 * 
 * Returns the fill and stroke that the shape of the current cell configures
 * the canvas with (see <mxShape.configureCanvas>).
 */
mxVsdxCanvas2D.prototype.getShapePaint = function(shape)
{
	var opacity = Number(shape.opacity) / 100;
	var fill = this.getPaintColor(shape.fill);
	var gradient = (fill != null) ? this.getPaintColor(shape.gradient) : null;
	var stroke = this.getPaintColor(shape.stroke);

	return {fill: (fill != null) ? {color: fill, gradient: gradient,
			alpha: opacity * Number(shape.fillOpacity) / 100,
			alpha2: (gradient != null) ? opacity * Number(shape.fillOpacity) / 100 : null} : null,
		stroke: (stroke != null) ? {color: stroke,
			alpha: opacity * Number(shape.strokeOpacity) / 100} : null};
};

/**
 * Function: getShapeCell
 * 
 * Returns the value of the last cell with the given name of the current
 * shape or null.
 */
mxVsdxCanvas2D.prototype.getShapeCell = function(name)
{
	var value = null;

	for (var node = this.shape.firstChild; node != null; node = node.nextSibling)
	{
		if (node.nodeName == "Cell" && node.getAttribute("N") == name)
		{
			value = node.getAttribute("V");
		}
	}

	return value;
};

/**
 * Function: setGeoSecPaint
 * 
 * Sets NoFill and NoLine of the given geometry section.
 */
mxVsdxCanvas2D.prototype.setGeoSecPaint = function(geoSec, fill, stroke)
{
	var node = geoSec.firstChild;

	while (node != null)
	{
		var next = node.nextSibling;

		if (node.nodeName == "Cell" && (node.getAttribute("N") == "NoFill" ||
			node.getAttribute("N") == "NoLine"))
		{
			geoSec.removeChild(node);
		}

		node = next;
	}

	geoSec.appendChild(this.createCellElem("NoFill", (fill) ? "0" : "1"));
	geoSec.appendChild(this.createCellElem("NoLine", (stroke) ? "0" : "1"));
};

/**
 * Function: isSamePaint
 * 
 * Returns true if the given fills or strokes look the same. If all is true
 * then the width and dashes of strokes are also compared.
 */
mxVsdxCanvas2D.prototype.isSamePaint = function(p1, p2, all)
{
	return p1 != null && p2 != null && p1.color == p2.color &&
		(p1.gradient || null) == (p2.gradient || null) &&
		Math.abs(p1.alpha - p2.alpha) < 0.005 && (p1.gradient == null ||
		Math.abs(p1.alpha2 - p2.alpha2) < 0.005) && (!all ||
		(p1.shadow == p2.shadow && (p1.gradient == null || p1.direction == p2.direction) &&
		(p1.width == null || (p1.width == p2.width && p1.dashed == p2.dashed))));
};

/**
 * Function: applyGeoSecPaints
 * 
 * Visio paints all geometry sections of a shape with the fill and line of the
 * shape, which VsdxExport writes from the style. Shapes and stencils can
 * paint parts with other colors (eg. fillcolor, strokecolor and alpha of
 * stencils, the glass effect, the shading of cubes, swimlaneFillColor or the
 * cells of collapsed tables), so these shapes are turned into a group with a
 * shape for each run of geometry sections that are painted the same, in the
 * order of painting. Paths that are filled or stroked without a color are not
 * painted. If force is true then the shape is turned into a group in any case
 * (eg. for text sub-shapes, which Visio would paint behind the geometry of the
 * group).
 */
mxVsdxCanvas2D.prototype.applyGeoSecPaints = function(force)
{
	var shape = (this.cellState != null) ? this.cellState.shape : null;

	// Shapes with an image are Foreign shapes (see addForeignData), which have no
	// members, and image shapes paint their background and border without fill
	// and stroke (see mxImageShape.apply)
	if (this.geoSecPaints == null || this.shapeType != "Shape" ||
		this.shapeImg != null || shape == null)
	{
		return;
	}

	var ref = this.getShapePaint(shape);

	var secs = [];
	var paints = [];
	var split = false;

	for (var node = this.shape.firstChild; node != null; node = node.nextSibling)
	{
		if (node.nodeName == "Section" && node.getAttribute("N") == "Geometry")
		{
			var paint = this.geoSecPaints[parseInt(node.getAttribute("IX"))] || {};
			var f = (paint.fill != null && paint.fill.color != null) ? paint.fill : null;
			var st = (paint.stroke != null && paint.stroke.color != null) ? paint.stroke : null;

			// Fills and strokes without a color
			if ((paint.fill != null && f == null && ref.fill != null) ||
				(paint.stroke != null && st == null && ref.stroke != null))
			{
				this.setGeoSecPaint(node, f != null, st != null);
			}

			split = split || (f != null && !this.isSamePaint(f, ref.fill)) ||
				(st != null && !this.isSamePaint(st, ref.stroke));
			secs.push(node);
			paints.push({fill: f, stroke: st});
		}
	}

	if (split || force)
	{
		var runs = [];
		var run = null;

		for (var i = 0; i < secs.length; i++)
		{
			var p = paints[i];

			if (secs[i].getElementsByTagName("Row").length == 0)
			{
				this.shape.removeChild(secs[i]);
				continue;
			}

			if (run == null || (p.fill != null && run.fill != null &&
				!this.isSamePaint(p.fill, run.fill, true)) ||
				(p.stroke != null && run.stroke != null &&
				!this.isSamePaint(p.stroke, run.stroke, true)))
			{
				run = {fill: null, stroke: null, secs: []};
				runs.push(run);
			}

			run.fill = run.fill || p.fill;
			run.stroke = run.stroke || p.stroke;
			run.shadow = run.shadow || (p.fill != null && p.fill.shadow) ||
				(p.stroke != null && p.stroke.shadow);
			run.secs.push(secs[i]);
			this.setGeoSecPaint(secs[i], p.fill != null, p.stroke != null);
		}

		var shapes = this.createElt("Shapes");
		var dash = this.getShapeCell("LinePattern");
		var weight = this.getShapeCell("LineWeight");
		var strokeWidth = Number(shape.strokewidth);

		for (var i = 0; i < runs.length; i++)
		{
			var sub = this.createElt("Shape");
			var subId = this.createShapeId();
			sub.setAttribute("ID", subId);
			sub.setAttribute("NameU", "Shape" + subId);
			sub.setAttribute("Type", "Shape");
			sub.setAttribute("LineStyle", "0");
			sub.setAttribute("FillStyle", "0");
			sub.setAttribute("TextStyle", "0");

			sub.appendChild(this.createCellElem("PinX", this.getShapeCell("LocPinX")));
			sub.appendChild(this.createCellElem("PinY", this.getShapeCell("LocPinY")));

			for (var node = this.shape.firstChild; node != null; node = node.nextSibling)
			{
				var name = (node.nodeName == "Cell") ? node.getAttribute("N") : null;

				// Only parts painted with a shadow have a shadow
				if (name == "Width" || name == "Height" || name == "LocPinX" ||
					name == "LocPinY" || name == "LayerMember" || name == "Rounding" ||
					(runs[i].shadow && name != null && (name.substring(0, 4) == "Shdw" ||
					name.substring(0, 9) == "ShapeShdw")))
				{
					sub.appendChild(node.cloneNode(true));
				}
			}

			var f = runs[i].fill;

			if (f != null)
			{
				sub.appendChild(this.createCellElem("FillForegnd", f.color));

				if (f.gradient != null)
				{
					sub.appendChild(this.createCellElem("FillBkgnd", f.gradient));
					sub.appendChild(this.createCellElem("FillPattern",
						(f.direction == mxConstants.DIRECTION_EAST) ? 25 :
						((f.direction == mxConstants.DIRECTION_WEST) ? 27 :
						((f.direction == mxConstants.DIRECTION_NORTH) ? 30 : 28))));
				}
				else
				{
					sub.appendChild(this.createCellElem("FillPattern", 1));
				}

				if (f.alpha < 1)
				{
					sub.appendChild(this.createCellElem("FillForegndTrans", 1 - f.alpha));
				}

				if (f.gradient != null && f.alpha2 < 1)
				{
					sub.appendChild(this.createCellElem("FillBkgndTrans", 1 - f.alpha2));
				}
			}
			else
			{
				sub.appendChild(this.createCellElem("FillPattern", 0));
			}

			var st = runs[i].stroke;

			if (st != null)
			{
				sub.appendChild(this.createCellElem("LineColor", st.color));

				// Same line weight as the shape for its stroke width (Visio's default if none)
				if (!isNaN(st.width) && Math.abs(st.width - strokeWidth) > 0.001)
				{
					sub.appendChild(this.createCellElemScaled("LineWeight", st.width));
				}
				else if (weight != null)
				{
					sub.appendChild(this.createCellElem("LineWeight", weight));
				}

				if (st.dashed)
				{
					sub.appendChild(this.createCellElem("LinePattern",
						(dash != null && dash != "0") ? dash : 9));
				}

				if (st.alpha < 1)
				{
					sub.appendChild(this.createCellElem("LineColorTrans", 1 - st.alpha));
				}
			}
			else
			{
				sub.appendChild(this.createCellElem("LinePattern", 0));
			}

			for (var j = 0; j < runs[i].secs.length; j++)
			{
				runs[i].secs[j].setAttribute("IX", j);
				sub.appendChild(runs[i].secs[j]);
			}

			shapes.appendChild(sub);
		}

		this.shape.appendChild(shapes);
		this.shapeType = "Group";
	}
};

