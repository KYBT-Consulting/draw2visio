/**
 * Export mxFile as Vsdx file
 */
function VsdxExport(editorUi)
{
	var that = this;
	
	var vsdxCanvas = new mxVsdxCanvas2D();
	
	var idsMap = {};
	var idsCounter = 1;
	/**
	 * Fill the required files in vsdx format which are constants in our exporter
	 * @param zip JSZip of vsdx file
	 * @param pageCount The number of pages in the mxFile
	 */
	function createVsdxSkeleton(zip, pageCount)
	{
		var files = {
			"[Content_Types].xml": "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><Types xmlns='http://schemas.openxmlformats.org/package/2006/content-types'><Default Extension='png' ContentType='image/png'/><Default Extension='jpg' ContentType='image/jpeg'/><Default Extension='jpeg' ContentType='image/jpeg'/><Default Extension='svg' ContentType='image/svg+xml'/><Default Extension='bmp' ContentType='image/bmp'/><Default Extension='gif' ContentType='image/gif'/><Default Extension='emf' ContentType='image/x-emf' /><Default Extension='rels' ContentType='application/vnd.openxmlformats-package.relationships+xml' /><Default Extension='xml' ContentType='application/xml' /><Override PartName='/docProps/app.xml' ContentType='application/vnd.openxmlformats-officedocument.extended-properties+xml' /><Override PartName='/docProps/core.xml' ContentType='application/vnd.openxmlformats-package.core-properties+xml' /><Override PartName='/docProps/custom.xml' ContentType='application/vnd.openxmlformats-officedocument.custom-properties+xml' /><Override PartName='/visio/document.xml' ContentType='application/vnd.ms-visio.drawing.main+xml' /><Override PartName='/visio/masters/masters.xml' ContentType='application/vnd.ms-visio.masters+xml' /><Override PartName='/visio/masters/master1.xml' ContentType='application/vnd.ms-visio.master+xml'/><Override PartName='/visio/pages/page1.xml' ContentType='application/vnd.ms-visio.page+xml' /><Override PartName='/visio/pages/pages.xml' ContentType='application/vnd.ms-visio.pages+xml' /><Override PartName='/visio/windows.xml' ContentType='application/vnd.ms-visio.windows+xml' /></Types>",
			"_rels/.rels" : "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><Relationships xmlns='http://schemas.openxmlformats.org/package/2006/relationships'><Relationship Id='rId1' Type='http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties' Target='docProps/core.xml' /><Relationship Id='rId2' Type='http://schemas.microsoft.com/visio/2010/relationships/document' Target='visio/document.xml' /><Relationship Id='rId3' Type='http://schemas.openxmlformats.org/officeDocument/2006/relationships/custom-properties' Target='docProps/custom.xml' /><Relationship Id='rId4' Type='http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties' Target='docProps/app.xml' /></Relationships>",
			"docProps/app.xml" :  "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><Properties xmlns='http://schemas.openxmlformats.org/officeDocument/2006/extended-properties' xmlns:vt='http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes'><Application>Microsoft Visio</Application><AppVersion>15.0000</AppVersion><Template /><Manager /><Company /><HyperlinkBase /></Properties>",
			"docProps/core.xml" : "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><cp:coreProperties xmlns:cp='http://schemas.openxmlformats.org/package/2006/metadata/core-properties' xmlns:dc='http://purl.org/dc/elements/1.1/' xmlns:dcterms='http://purl.org/dc/terms/' xmlns:dcmitype='http://purl.org/dc/dcmitype/' xmlns:xsi='http://www.w3.org/2001/XMLSchema-instance'><dc:title /><dc:subject /><dc:creator /><cp:keywords /><dc:description /><cp:category /><dc:language>en-US</dc:language></cp:coreProperties>",
			"docProps/custom.xml" : "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><Properties xmlns='http://schemas.openxmlformats.org/officeDocument/2006/custom-properties' xmlns:vt='http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes' />",
			"visio/document.xml": "<?xml version='1.0' encoding='utf-8' ?><VisioDocument xmlns='http://schemas.microsoft.com/office/visio/2012/main' xmlns:r='http://schemas.openxmlformats.org/officeDocument/2006/relationships' xml:space='preserve'><DocumentSettings TopPage='0' DefaultTextStyle='3' DefaultLineStyle='3' DefaultFillStyle='3' DefaultGuideStyle='4'><GlueSettings>9</GlueSettings><SnapSettings>65847</SnapSettings><SnapExtensions>34</SnapExtensions><SnapAngles/><DynamicGridEnabled>1</DynamicGridEnabled><ProtectStyles>0</ProtectStyles><ProtectShapes>0</ProtectShapes><ProtectMasters>0</ProtectMasters><ProtectBkgnds>0</ProtectBkgnds></DocumentSettings><Colors><ColorEntry IX='24' RGB='#000000'/><ColorEntry IX='25' RGB='#FFFFFF'/><ColorEntry IX='26' RGB='#FF0000'/><ColorEntry IX='27' RGB='#00FF00'/><ColorEntry IX='28' RGB='#0000FF'/><ColorEntry IX='29' RGB='#FFFF00'/><ColorEntry IX='30' RGB='#FF00FF'/><ColorEntry IX='31' RGB='#00FFFF'/><ColorEntry IX='32' RGB='#800000'/><ColorEntry IX='33' RGB='#008000'/><ColorEntry IX='34' RGB='#000080'/><ColorEntry IX='35' RGB='#808000'/><ColorEntry IX='36' RGB='#800080'/><ColorEntry IX='37' RGB='#008080'/><ColorEntry IX='38' RGB='#C0C0C0'/><ColorEntry IX='39' RGB='#E6E6E6'/><ColorEntry IX='40' RGB='#CDCDCD'/><ColorEntry IX='41' RGB='#B3B3B3'/><ColorEntry IX='42' RGB='#9A9A9A'/><ColorEntry IX='43' RGB='#808080'/><ColorEntry IX='44' RGB='#666666'/><ColorEntry IX='45' RGB='#4D4D4D'/><ColorEntry IX='46' RGB='#333333'/><ColorEntry IX='47' RGB='#1A1A1A'/><ColorEntry IX='48' RGB='#7F7F7F'/><ColorEntry IX='49' RGB='#99004D'/><ColorEntry IX='50' RGB='#FF0080'/><ColorEntry IX='51' RGB='#CC0066'/></Colors><FaceNames><FaceName NameU='Calibri' UnicodeRanges='-536859905 -1073732485 9 0' CharSets='536871423 0' Panose='2 15 5 2 2 2 4 3 2 4' Flags='325'/></FaceNames><StyleSheets><StyleSheet ID='0' NameU='No Style' IsCustomNameU='1' Name='No Style' IsCustomName='1'><Cell N='EnableLineProps' V='1'/><Cell N='EnableFillProps' V='1'/><Cell N='EnableTextProps' V='1'/><Cell N='HideForApply' V='0'/><Cell N='LineWeight' V='0.01041666666666667'/><Cell N='LineColor' V='0'/><Cell N='LinePattern' V='1'/><Cell N='Rounding' V='0'/><Cell N='EndArrowSize' V='2'/><Cell N='BeginArrow' V='0'/><Cell N='EndArrow' V='0'/><Cell N='LineCap' V='0'/><Cell N='BeginArrowSize' V='2'/><Cell N='LineColorTrans' V='0'/><Cell N='CompoundType' V='0'/><Cell N='FillForegnd' V='1'/><Cell N='FillBkgnd' V='0'/><Cell N='FillPattern' V='1'/><Cell N='ShdwForegnd' V='0'/><Cell N='ShdwPattern' V='0'/><Cell N='FillForegndTrans' V='0'/><Cell N='FillBkgndTrans' V='0'/><Cell N='ShdwForegndTrans' V='0'/><Cell N='ShapeShdwType' V='0'/><Cell N='ShapeShdwOffsetX' V='0'/><Cell N='ShapeShdwOffsetY' V='0'/><Cell N='ShapeShdwObliqueAngle' V='0'/><Cell N='ShapeShdwScaleFactor' V='1'/><Cell N='ShapeShdwBlur' V='0'/><Cell N='ShapeShdwShow' V='0'/><Cell N='LeftMargin' V='0'/><Cell N='RightMargin' V='0'/><Cell N='TopMargin' V='0'/><Cell N='BottomMargin' V='0'/><Cell N='VerticalAlign' V='1'/><Cell N='TextBkgnd' V='0'/><Cell N='DefaultTabStop' V='0.5'/><Cell N='TextDirection' V='0'/><Cell N='TextBkgndTrans' V='0'/><Cell N='LockWidth' V='0'/><Cell N='LockHeight' V='0'/><Cell N='LockMoveX' V='0'/><Cell N='LockMoveY' V='0'/><Cell N='LockAspect' V='0'/><Cell N='LockDelete' V='0'/><Cell N='LockBegin' V='0'/><Cell N='LockEnd' V='0'/><Cell N='LockRotate' V='0'/><Cell N='LockCrop' V='0'/><Cell N='LockVtxEdit' V='0'/><Cell N='LockTextEdit' V='0'/><Cell N='LockFormat' V='0'/><Cell N='LockGroup' V='0'/><Cell N='LockCalcWH' V='0'/><Cell N='LockSelect' V='0'/><Cell N='LockCustProp' V='0'/><Cell N='LockFromGroupFormat' V='0'/><Cell N='LockThemeColors' V='0'/><Cell N='LockThemeEffects' V='0'/><Cell N='LockThemeConnectors' V='0'/><Cell N='LockThemeFonts' V='0'/><Cell N='LockThemeIndex' V='0'/><Cell N='LockReplace' V='0'/><Cell N='LockVariation' V='0'/><Cell N='NoObjHandles' V='0'/><Cell N='NonPrinting' V='0'/><Cell N='NoCtlHandles' V='0'/><Cell N='NoAlignBox' V='0'/><Cell N='UpdateAlignBox' V='0'/><Cell N='HideText' V='0'/><Cell N='DynFeedback' V='0'/><Cell N='GlueType' V='0'/><Cell N='WalkPreference' V='0'/><Cell N='BegTrigger' V='0' F='No Formula'/><Cell N='EndTrigger' V='0' F='No Formula'/><Cell N='ObjType' V='0'/><Cell N='Comment' V=''/><Cell N='IsDropSource' V='0'/><Cell N='NoLiveDynamics' V='0'/><Cell N='LocalizeMerge' V='0'/><Cell N='NoProofing' V='0'/><Cell N='Calendar' V='0'/><Cell N='LangID' V='en-US'/><Cell N='ShapeKeywords' V=''/><Cell N='DropOnPageScale' V='1'/><Cell N='TheData' V='0' F='No Formula'/><Cell N='TheText' V='0' F='No Formula'/><Cell N='EventDblClick' V='0' F='No Formula'/><Cell N='EventXFMod' V='0' F='No Formula'/><Cell N='EventDrop' V='0' F='No Formula'/><Cell N='EventMultiDrop' V='0' F='No Formula'/><Cell N='HelpTopic' V=''/><Cell N='Copyright' V=''/><Cell N='LayerMember' V=''/><Cell N='XRulerDensity' V='32'/><Cell N='YRulerDensity' V='32'/><Cell N='XRulerOrigin' V='0'/><Cell N='YRulerOrigin' V='0'/><Cell N='XGridDensity' V='8'/><Cell N='YGridDensity' V='8'/><Cell N='XGridSpacing' V='0'/><Cell N='YGridSpacing' V='0'/><Cell N='XGridOrigin' V='0'/><Cell N='YGridOrigin' V='0'/><Cell N='Gamma' V='1'/><Cell N='Contrast' V='0.5'/><Cell N='Brightness' V='0.5'/><Cell N='Sharpen' V='0'/><Cell N='Blur' V='0'/><Cell N='Denoise' V='0'/><Cell N='Transparency' V='0'/><Cell N='SelectMode' V='1'/><Cell N='DisplayMode' V='2'/><Cell N='IsDropTarget' V='0'/><Cell N='IsSnapTarget' V='1'/><Cell N='IsTextEditTarget' V='1'/><Cell N='DontMoveChildren' V='0'/><Cell N='ShapePermeableX' V='0'/><Cell N='ShapePermeableY' V='0'/><Cell N='ShapePermeablePlace' V='0'/><Cell N='Relationships' V='0'/><Cell N='ShapeFixedCode' V='0'/><Cell N='ShapePlowCode' V='0'/><Cell N='ShapeRouteStyle' V='0'/><Cell N='ShapePlaceStyle' V='0'/><Cell N='ConFixedCode' V='0'/><Cell N='ConLineJumpCode' V='0'/><Cell N='ConLineJumpStyle' V='0'/><Cell N='ConLineJumpDirX' V='0'/><Cell N='ConLineJumpDirY' V='0'/><Cell N='ShapePlaceFlip' V='0'/><Cell N='ConLineRouteExt' V='0'/><Cell N='ShapeSplit' V='0'/><Cell N='ShapeSplittable' V='0'/><Cell N='DisplayLevel' V='0'/><Cell N='ResizePage' V='0'/><Cell N='EnableGrid' V='0'/><Cell N='DynamicsOff' V='0'/><Cell N='CtrlAsInput' V='0'/><Cell N='AvoidPageBreaks' V='0'/><Cell N='PlaceStyle' V='0'/><Cell N='RouteStyle' V='0'/><Cell N='PlaceDepth' V='0'/><Cell N='PlowCode' V='0'/><Cell N='LineJumpCode' V='1'/><Cell N='LineJumpStyle' V='0'/><Cell N='PageLineJumpDirX' V='0'/><Cell N='PageLineJumpDirY' V='0'/><Cell N='LineToNodeX' V='0.125'/><Cell N='LineToNodeY' V='0.125'/><Cell N='BlockSizeX' V='0.25'/><Cell N='BlockSizeY' V='0.25'/><Cell N='AvenueSizeX' V='0.375'/><Cell N='AvenueSizeY' V='0.375'/><Cell N='LineToLineX' V='0.125'/><Cell N='LineToLineY' V='0.125'/><Cell N='LineJumpFactorX' V='0.66666666666667'/><Cell N='LineJumpFactorY' V='0.66666666666667'/><Cell N='LineAdjustFrom' V='0'/><Cell N='LineAdjustTo' V='0'/><Cell N='PlaceFlip' V='0'/><Cell N='LineRouteExt' V='0'/><Cell N='PageShapeSplit' V='0'/><Cell N='PageLeftMargin' V='0.25'/><Cell N='PageRightMargin' V='0.25'/><Cell N='PageTopMargin' V='0.25'/><Cell N='PageBottomMargin' V='0.25'/><Cell N='ScaleX' V='1'/><Cell N='ScaleY' V='1'/><Cell N='PagesX' V='1'/><Cell N='PagesY' V='1'/><Cell N='CenterX' V='0'/><Cell N='CenterY' V='0'/><Cell N='OnPage' V='0'/><Cell N='PrintGrid' V='0'/><Cell N='PrintPageOrientation' V='1'/><Cell N='PaperKind' V='1'/><Cell N='PaperSource' V='7'/><Cell N='QuickStyleLineColor' V='100'/><Cell N='QuickStyleFillColor' V='100'/><Cell N='QuickStyleShadowColor' V='100'/><Cell N='QuickStyleFontColor' V='100'/><Cell N='QuickStyleLineMatrix' V='100'/><Cell N='QuickStyleFillMatrix' V='100'/><Cell N='QuickStyleEffectsMatrix' V='100'/><Cell N='QuickStyleFontMatrix' V='100'/><Cell N='QuickStyleType' V='0'/><Cell N='QuickStyleVariation' V='0'/><Cell N='LineGradientDir' V='0'/><Cell N='LineGradientAngle' V='1.5707963267949'/><Cell N='FillGradientDir' V='0'/><Cell N='FillGradientAngle' V='1.5707963267949'/><Cell N='LineGradientEnabled' V='0'/><Cell N='FillGradientEnabled' V='0'/><Cell N='RotateGradientWithShape' V='1'/><Cell N='UseGroupGradient' V='0'/><Cell N='BevelTopType' V='0'/><Cell N='BevelTopWidth' V='0'/><Cell N='BevelTopHeight' V='0'/><Cell N='BevelBottomType' V='0'/><Cell N='BevelBottomWidth' V='0'/><Cell N='BevelBottomHeight' V='0'/><Cell N='BevelDepthColor' V='1'/><Cell N='BevelDepthSize' V='0'/><Cell N='BevelContourColor' V='0'/><Cell N='BevelContourSize' V='0'/><Cell N='BevelMaterialType' V='0'/><Cell N='BevelLightingType' V='0'/><Cell N='BevelLightingAngle' V='0'/><Cell N='RotationXAngle' V='0'/><Cell N='RotationYAngle' V='0'/><Cell N='RotationZAngle' V='0'/><Cell N='RotationType' V='0'/><Cell N='Perspective' V='0'/><Cell N='DistanceFromGround' V='0'/><Cell N='KeepTextFlat' V='0'/><Cell N='ReflectionTrans' V='0'/><Cell N='ReflectionSize' V='0'/><Cell N='ReflectionDist' V='0'/><Cell N='ReflectionBlur' V='0'/><Cell N='GlowColor' V='1'/><Cell N='GlowColorTrans' V='0'/><Cell N='GlowSize' V='0'/><Cell N='SoftEdgesSize' V='0'/><Cell N='SketchSeed' V='0'/><Cell N='SketchEnabled' V='0'/><Cell N='SketchAmount' V='5'/><Cell N='SketchLineWeight' V='0.04166666666666666' U='PT'/><Cell N='SketchLineChange' V='0.14'/><Cell N='SketchFillChange' V='0.1'/><Cell N='ColorSchemeIndex' V='0'/><Cell N='EffectSchemeIndex' V='0'/><Cell N='ConnectorSchemeIndex' V='0'/><Cell N='FontSchemeIndex' V='0'/><Cell N='ThemeIndex' V='0'/><Cell N='VariationColorIndex' V='0'/><Cell N='VariationStyleIndex' V='0'/><Cell N='EmbellishmentIndex' V='0'/><Cell N='ReplaceLockShapeData' V='0'/><Cell N='ReplaceLockText' V='0'/><Cell N='ReplaceLockFormat' V='0'/><Cell N='ReplaceCopyCells' V='0' U='BOOL' F='No Formula'/><Cell N='PageWidth' V='0' F='No Formula'/><Cell N='PageHeight' V='0' F='No Formula'/><Cell N='ShdwOffsetX' V='0' F='No Formula'/><Cell N='ShdwOffsetY' V='0' F='No Formula'/><Cell N='PageScale' V='0' U='IN_F' F='No Formula'/><Cell N='DrawingScale' V='0' U='IN_F' F='No Formula'/><Cell N='DrawingSizeType' V='0' F='No Formula'/><Cell N='DrawingScaleType' V='0' F='No Formula'/><Cell N='InhibitSnap' V='0' F='No Formula'/><Cell N='PageLockReplace' V='0' U='BOOL' F='No Formula'/><Cell N='PageLockDuplicate' V='0' U='BOOL' F='No Formula'/><Cell N='UIVisibility' V='0' F='No Formula'/><Cell N='ShdwType' V='0' F='No Formula'/><Cell N='ShdwObliqueAngle' V='0' F='No Formula'/><Cell N='ShdwScaleFactor' V='0' F='No Formula'/><Cell N='DrawingResizeType' V='0' F='No Formula'/><Section N='Character'><Row IX='0'><Cell N='Font' V='Calibri'/><Cell N='Color' V='0'/><Cell N='Style' V='0'/><Cell N='Case' V='0'/><Cell N='Pos' V='0'/><Cell N='FontScale' V='1'/><Cell N='Size' V='0.1666666666666667'/><Cell N='DblUnderline' V='0'/><Cell N='Overline' V='0'/><Cell N='Strikethru' V='0'/><Cell N='DoubleStrikethrough' V='0'/><Cell N='Letterspace' V='0'/><Cell N='ColorTrans' V='0'/><Cell N='AsianFont' V='0'/><Cell N='ComplexScriptFont' V='0'/><Cell N='ComplexScriptSize' V='-1'/><Cell N='LangID' V='en-US'/></Row></Section><Section N='Paragraph'><Row IX='0'><Cell N='IndFirst' V='0'/><Cell N='IndLeft' V='0'/><Cell N='IndRight' V='0'/><Cell N='SpLine' V='-1.2'/><Cell N='SpBefore' V='0'/><Cell N='SpAfter' V='0'/><Cell N='HorzAlign' V='1'/><Cell N='Bullet' V='0'/><Cell N='BulletStr' V=''/><Cell N='BulletFont' V='0'/><Cell N='BulletFontSize' V='-1'/><Cell N='TextPosAfterBullet' V='0'/><Cell N='Flags' V='0'/></Row></Section><Section N='Tabs'><Row IX='0'/></Section><Section N='LineGradient'><Row IX='0'><Cell N='GradientStopColor' V='1'/><Cell N='GradientStopColorTrans' V='0'/><Cell N='GradientStopPosition' V='0'/></Row></Section><Section N='FillGradient'><Row IX='0'><Cell N='GradientStopColor' V='1'/><Cell N='GradientStopColorTrans' V='0'/><Cell N='GradientStopPosition' V='0'/></Row></Section></StyleSheet><StyleSheet ID='1' NameU='Text Only' IsCustomNameU='1' Name='Text Only' IsCustomName='1' LineStyle='3' FillStyle='3' TextStyle='3'><Cell N='EnableLineProps' V='1'/><Cell N='EnableFillProps' V='1'/><Cell N='EnableTextProps' V='1'/><Cell N='HideForApply' V='0'/><Cell N='LineWeight' V='Themed' F='Inh'/><Cell N='LineColor' V='Themed' F='Inh'/><Cell N='LinePattern' V='Themed' F='Inh'/><Cell N='Rounding' V='Themed' F='Inh'/><Cell N='EndArrowSize' V='2' F='Inh'/><Cell N='BeginArrow' V='0' F='Inh'/><Cell N='EndArrow' V='0' F='Inh'/><Cell N='LineCap' V='Themed' F='Inh'/><Cell N='BeginArrowSize' V='2' F='Inh'/><Cell N='LineColorTrans' V='Themed' F='Inh'/><Cell N='CompoundType' V='Themed' F='Inh'/><Cell N='FillForegnd' V='Themed' F='Inh'/><Cell N='FillBkgnd' V='Themed' F='Inh'/><Cell N='FillPattern' V='Themed' F='Inh'/><Cell N='ShdwForegnd' V='Themed' F='Inh'/><Cell N='ShdwPattern' V='Themed' F='Inh'/><Cell N='FillForegndTrans' V='Themed' F='Inh'/><Cell N='FillBkgndTrans' V='Themed' F='Inh'/><Cell N='ShdwForegndTrans' V='Themed' F='Inh'/><Cell N='ShapeShdwType' V='Themed' F='Inh'/><Cell N='ShapeShdwOffsetX' V='Themed' F='Inh'/><Cell N='ShapeShdwOffsetY' V='Themed' F='Inh'/><Cell N='ShapeShdwObliqueAngle' V='Themed' F='Inh'/><Cell N='ShapeShdwScaleFactor' V='Themed' F='Inh'/><Cell N='ShapeShdwBlur' V='Themed' F='Inh'/><Cell N='ShapeShdwShow' V='0' F='Inh'/><Cell N='LeftMargin' V='0'/><Cell N='RightMargin' V='0'/><Cell N='TopMargin' V='0'/><Cell N='BottomMargin' V='0'/><Cell N='VerticalAlign' V='0'/><Cell N='TextBkgnd' V='0'/><Cell N='DefaultTabStop' V='0.5' F='Inh'/><Cell N='TextDirection' V='0' F='Inh'/><Cell N='TextBkgndTrans' V='0' F='Inh'/><Cell N='LineGradientDir' V='Themed' F='Inh'/><Cell N='LineGradientAngle' V='Themed' F='Inh'/><Cell N='FillGradientDir' V='Themed' F='Inh'/><Cell N='FillGradientAngle' V='Themed' F='Inh'/><Cell N='LineGradientEnabled' V='Themed' F='Inh'/><Cell N='FillGradientEnabled' V='Themed' F='Inh'/><Cell N='RotateGradientWithShape' V='Themed' F='Inh'/><Cell N='UseGroupGradient' V='Themed' F='Inh'/><Section N='Paragraph'><Row IX='0'><Cell N='IndFirst' V='0' F='Inh'/><Cell N='IndLeft' V='0' F='Inh'/><Cell N='IndRight' V='0' F='Inh'/><Cell N='SpLine' V='-1.2' F='Inh'/><Cell N='SpBefore' V='0' F='Inh'/><Cell N='SpAfter' V='0' F='Inh'/><Cell N='HorzAlign' V='0'/><Cell N='Bullet' V='0' F='Inh'/><Cell N='BulletStr' V='' F='Inh'/><Cell N='BulletFont' V='0' F='Inh'/><Cell N='BulletFontSize' V='-1' F='Inh'/><Cell N='TextPosAfterBullet' V='0' F='Inh'/><Cell N='Flags' V='0' F='Inh'/></Row></Section></StyleSheet><StyleSheet ID='2' NameU='None' IsCustomNameU='1' Name='None' IsCustomName='1' LineStyle='3' FillStyle='3' TextStyle='3'><Cell N='EnableLineProps' V='1'/><Cell N='EnableFillProps' V='1'/><Cell N='EnableTextProps' V='1'/><Cell N='HideForApply' V='0'/><Cell N='LineWeight' V='Themed' F='Inh'/><Cell N='LineColor' V='Themed' F='Inh'/><Cell N='LinePattern' V='0'/><Cell N='Rounding' V='Themed' F='Inh'/><Cell N='EndArrowSize' V='2' F='Inh'/><Cell N='BeginArrow' V='0' F='Inh'/><Cell N='EndArrow' V='0' F='Inh'/><Cell N='LineCap' V='Themed' F='Inh'/><Cell N='BeginArrowSize' V='2' F='Inh'/><Cell N='LineColorTrans' V='Themed' F='Inh'/><Cell N='CompoundType' V='Themed' F='Inh'/><Cell N='FillForegnd' V='Themed' F='Inh'/><Cell N='FillBkgnd' V='Themed' F='Inh'/><Cell N='FillPattern' V='0'/><Cell N='ShdwForegnd' V='Themed' F='Inh'/><Cell N='ShdwPattern' V='Themed' F='Inh'/><Cell N='FillForegndTrans' V='Themed' F='Inh'/><Cell N='FillBkgndTrans' V='Themed' F='Inh'/><Cell N='ShdwForegndTrans' V='Themed' F='Inh'/><Cell N='ShapeShdwType' V='Themed' F='Inh'/><Cell N='ShapeShdwOffsetX' V='Themed' F='Inh'/><Cell N='ShapeShdwOffsetY' V='Themed' F='Inh'/><Cell N='ShapeShdwObliqueAngle' V='Themed' F='Inh'/><Cell N='ShapeShdwScaleFactor' V='Themed' F='Inh'/><Cell N='ShapeShdwBlur' V='Themed' F='Inh'/><Cell N='ShapeShdwShow' V='0' F='Inh'/><Cell N='LineGradientDir' V='Themed' F='Inh'/><Cell N='LineGradientAngle' V='Themed' F='Inh'/><Cell N='FillGradientDir' V='Themed' F='Inh'/><Cell N='FillGradientAngle' V='Themed' F='Inh'/><Cell N='LineGradientEnabled' V='0'/><Cell N='FillGradientEnabled' V='0'/><Cell N='RotateGradientWithShape' V='Themed' F='Inh'/><Cell N='UseGroupGradient' V='Themed' F='Inh'/><Cell N='QuickStyleLineColor' V='100' F='Inh'/><Cell N='QuickStyleFillColor' V='100' F='Inh'/><Cell N='QuickStyleShadowColor' V='100' F='Inh'/><Cell N='QuickStyleFontColor' V='100' F='Inh'/><Cell N='QuickStyleLineMatrix' V='100' F='Inh'/><Cell N='QuickStyleFillMatrix' V='100' F='Inh'/><Cell N='QuickStyleEffectsMatrix' V='0' F='GUARD(0)'/><Cell N='QuickStyleFontMatrix' V='100' F='Inh'/><Cell N='QuickStyleType' V='0' F='Inh'/><Cell N='QuickStyleVariation' V='2'/></StyleSheet><StyleSheet ID='3' NameU='Normal' IsCustomNameU='1' Name='Normal' IsCustomName='1' LineStyle='6' FillStyle='6' TextStyle='6'><Cell N='EnableLineProps' V='1'/><Cell N='EnableFillProps' V='1'/><Cell N='EnableTextProps' V='1'/><Cell N='HideForApply' V='0'/><Cell N='LeftMargin' V='0.05555555555555555' U='PT'/><Cell N='RightMargin' V='0.05555555555555555' U='PT'/><Cell N='TopMargin' V='0.05555555555555555' U='PT'/><Cell N='BottomMargin' V='0.05555555555555555' U='PT'/><Cell N='VerticalAlign' V='1' F='Inh'/><Cell N='TextBkgnd' V='0' F='Inh'/><Cell N='DefaultTabStop' V='0.5' F='Inh'/><Cell N='TextDirection' V='0' F='Inh'/><Cell N='TextBkgndTrans' V='0' F='Inh'/></StyleSheet><StyleSheet ID='4' NameU='Guide' IsCustomNameU='1' Name='Guide' IsCustomName='1' LineStyle='3' FillStyle='3' TextStyle='3'><Cell N='EnableLineProps' V='1'/><Cell N='EnableFillProps' V='1'/><Cell N='EnableTextProps' V='1'/><Cell N='HideForApply' V='0'/><Cell N='LineWeight' V='0' U='PT'/><Cell N='LineColor' V='#7f7f7f'/><Cell N='LinePattern' V='23'/><Cell N='Rounding' V='Themed' F='Inh'/><Cell N='EndArrowSize' V='2' F='Inh'/><Cell N='BeginArrow' V='0' F='Inh'/><Cell N='EndArrow' V='0' F='Inh'/><Cell N='LineCap' V='Themed' F='Inh'/><Cell N='BeginArrowSize' V='2' F='Inh'/><Cell N='LineColorTrans' V='Themed' F='Inh'/><Cell N='CompoundType' V='Themed' F='Inh'/><Cell N='FillForegnd' V='Themed' F='Inh'/><Cell N='FillBkgnd' V='Themed' F='Inh'/><Cell N='FillPattern' V='0'/><Cell N='ShdwForegnd' V='Themed' F='Inh'/><Cell N='ShdwPattern' V='Themed' F='Inh'/><Cell N='FillForegndTrans' V='Themed' F='Inh'/><Cell N='FillBkgndTrans' V='Themed' F='Inh'/><Cell N='ShdwForegndTrans' V='Themed' F='Inh'/><Cell N='ShapeShdwType' V='Themed' F='Inh'/><Cell N='ShapeShdwOffsetX' V='Themed' F='Inh'/><Cell N='ShapeShdwOffsetY' V='Themed' F='Inh'/><Cell N='ShapeShdwObliqueAngle' V='Themed' F='Inh'/><Cell N='ShapeShdwScaleFactor' V='Themed' F='Inh'/><Cell N='ShapeShdwBlur' V='Themed' F='Inh'/><Cell N='ShapeShdwShow' V='0' F='Inh'/><Cell N='LineGradientDir' V='Themed' F='Inh'/><Cell N='LineGradientAngle' V='Themed' F='Inh'/><Cell N='FillGradientDir' V='Themed' F='Inh'/><Cell N='FillGradientAngle' V='Themed' F='Inh'/><Cell N='LineGradientEnabled' V='0'/><Cell N='FillGradientEnabled' V='0'/><Cell N='RotateGradientWithShape' V='Themed' F='Inh'/><Cell N='UseGroupGradient' V='Themed' F='Inh'/><Cell N='LeftMargin' V='0.05555555555555555' U='PT' F='Inh'/><Cell N='RightMargin' V='0.05555555555555555' U='PT' F='Inh'/><Cell N='TopMargin' V='0'/><Cell N='BottomMargin' V='0'/><Cell N='VerticalAlign' V='2'/><Cell N='TextBkgnd' V='0' F='Inh'/><Cell N='DefaultTabStop' V='0.5' F='Inh'/><Cell N='TextDirection' V='0' F='Inh'/><Cell N='TextBkgndTrans' V='0' F='Inh'/><Cell N='NoObjHandles' V='0' F='Inh'/><Cell N='NonPrinting' V='1'/><Cell N='NoCtlHandles' V='0' F='Inh'/><Cell N='NoAlignBox' V='0' F='Inh'/><Cell N='UpdateAlignBox' V='0' F='Inh'/><Cell N='HideText' V='0' F='Inh'/><Cell N='DynFeedback' V='0' F='Inh'/><Cell N='GlueType' V='0' F='Inh'/><Cell N='WalkPreference' V='0' F='Inh'/><Cell N='BegTrigger' V='0' F='No Formula'/><Cell N='EndTrigger' V='0' F='No Formula'/><Cell N='ObjType' V='0' F='Inh'/><Cell N='Comment' V='' F='Inh'/><Cell N='IsDropSource' V='0' F='Inh'/><Cell N='NoLiveDynamics' V='0' F='Inh'/><Cell N='LocalizeMerge' V='0' F='Inh'/><Cell N='NoProofing' V='0' F='Inh'/><Cell N='Calendar' V='0' F='Inh'/><Cell N='LangID' V='en-US' F='Inh'/><Cell N='ShapeKeywords' V='' F='Inh'/><Cell N='DropOnPageScale' V='1' F='Inh'/><Cell N='ShapePermeableX' V='1'/><Cell N='ShapePermeableY' V='1'/><Cell N='ShapePermeablePlace' V='1'/><Cell N='Relationships' V='0' F='Inh'/><Cell N='ShapeFixedCode' V='0' F='Inh'/><Cell N='ShapePlowCode' V='0' F='Inh'/><Cell N='ShapeRouteStyle' V='0' F='Inh'/><Cell N='ShapePlaceStyle' V='0' F='Inh'/><Cell N='ConFixedCode' V='0' F='Inh'/><Cell N='ConLineJumpCode' V='0' F='Inh'/><Cell N='ConLineJumpStyle' V='0' F='Inh'/><Cell N='ConLineJumpDirX' V='0' F='Inh'/><Cell N='ConLineJumpDirY' V='0' F='Inh'/><Cell N='ShapePlaceFlip' V='0' F='Inh'/><Cell N='ConLineRouteExt' V='0' F='Inh'/><Cell N='ShapeSplit' V='0' F='Inh'/><Cell N='ShapeSplittable' V='0' F='Inh'/><Cell N='DisplayLevel' V='0' F='Inh'/><Section N='Character'><Row IX='0'><Cell N='Font' V='Themed' F='Inh'/><Cell N='Color' V='4'/><Cell N='Style' V='Themed' F='Inh'/><Cell N='Case' V='0' F='Inh'/><Cell N='Pos' V='0' F='Inh'/><Cell N='FontScale' V='1' F='Inh'/><Cell N='Size' V='0.125'/><Cell N='DblUnderline' V='0' F='Inh'/><Cell N='Overline' V='0' F='Inh'/><Cell N='Strikethru' V='0' F='Inh'/><Cell N='DoubleStrikethrough' V='0' F='Inh'/><Cell N='Letterspace' V='0' F='Inh'/><Cell N='ColorTrans' V='0' F='Inh'/><Cell N='AsianFont' V='Themed' F='Inh'/><Cell N='ComplexScriptFont' V='Themed' F='Inh'/><Cell N='ComplexScriptSize' V='-1' F='Inh'/><Cell N='LangID' V='en-US' F='Inh'/></Row></Section></StyleSheet><StyleSheet ID='6' NameU='Theme' IsCustomNameU='1' Name='Theme' IsCustomName='1' LineStyle='0' FillStyle='0' TextStyle='0'><Cell N='EnableLineProps' V='1'/><Cell N='EnableFillProps' V='1'/><Cell N='EnableTextProps' V='1'/><Cell N='HideForApply' V='0'/><Cell N='LineWeight' V='Themed' F='THEMEVAL()'/><Cell N='LineColor' V='Themed' F='THEMEVAL()'/><Cell N='LinePattern' V='Themed' F='THEMEVAL()'/><Cell N='Rounding' V='Themed' F='THEMEVAL()'/><Cell N='EndArrowSize' V='2' F='Inh'/><Cell N='BeginArrow' V='0' F='Inh'/><Cell N='EndArrow' V='0' F='Inh'/><Cell N='LineCap' V='Themed' F='THEMEVAL()'/><Cell N='BeginArrowSize' V='2' F='Inh'/><Cell N='LineColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='CompoundType' V='Themed' F='THEMEVAL()'/><Cell N='FillForegnd' V='Themed' F='THEMEVAL()'/><Cell N='FillBkgnd' V='Themed' F='THEMEVAL()'/><Cell N='FillPattern' V='Themed' F='THEMEVAL()'/><Cell N='ShdwForegnd' V='Themed' F='THEMEVAL()'/><Cell N='ShdwPattern' V='Themed' F='THEMEVAL()'/><Cell N='FillForegndTrans' V='Themed' F='THEMEVAL()'/><Cell N='FillBkgndTrans' V='Themed' F='THEMEVAL()'/><Cell N='ShdwForegndTrans' V='Themed' F='THEMEVAL()'/><Cell N='ShapeShdwType' V='Themed' F='THEMEVAL()'/><Cell N='ShapeShdwOffsetX' V='Themed' F='THEMEVAL()'/><Cell N='ShapeShdwOffsetY' V='Themed' F='THEMEVAL()'/><Cell N='ShapeShdwObliqueAngle' V='Themed' F='THEMEVAL()'/><Cell N='ShapeShdwScaleFactor' V='Themed' F='THEMEVAL()'/><Cell N='ShapeShdwBlur' V='Themed' F='THEMEVAL()'/><Cell N='ShapeShdwShow' V='0' F='Inh'/><Cell N='LineGradientDir' V='Themed' F='THEMEVAL()'/><Cell N='LineGradientAngle' V='Themed' F='THEMEVAL()'/><Cell N='FillGradientDir' V='Themed' F='THEMEVAL()'/><Cell N='FillGradientAngle' V='Themed' F='THEMEVAL()'/><Cell N='LineGradientEnabled' V='Themed' F='THEMEVAL()'/><Cell N='FillGradientEnabled' V='Themed' F='THEMEVAL()'/><Cell N='RotateGradientWithShape' V='Themed' F='THEMEVAL()'/><Cell N='UseGroupGradient' V='Themed' F='THEMEVAL()'/><Cell N='BevelTopType' V='Themed' F='THEMEVAL()'/><Cell N='BevelTopWidth' V='Themed' F='THEMEVAL()'/><Cell N='BevelTopHeight' V='Themed' F='THEMEVAL()'/><Cell N='BevelBottomType' V='0' F='Inh'/><Cell N='BevelBottomWidth' V='0' F='Inh'/><Cell N='BevelBottomHeight' V='0' F='Inh'/><Cell N='BevelDepthColor' V='1' F='Inh'/><Cell N='BevelDepthSize' V='0' F='Inh'/><Cell N='BevelContourColor' V='Themed' F='THEMEVAL()'/><Cell N='BevelContourSize' V='Themed' F='THEMEVAL()'/><Cell N='BevelMaterialType' V='Themed' F='THEMEVAL()'/><Cell N='BevelLightingType' V='Themed' F='THEMEVAL()'/><Cell N='BevelLightingAngle' V='Themed' F='THEMEVAL()'/><Cell N='ReflectionTrans' V='Themed' F='THEMEVAL()'/><Cell N='ReflectionSize' V='Themed' F='THEMEVAL()'/><Cell N='ReflectionDist' V='Themed' F='THEMEVAL()'/><Cell N='ReflectionBlur' V='Themed' F='THEMEVAL()'/><Cell N='GlowColor' V='Themed' F='THEMEVAL()'/><Cell N='GlowColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='GlowSize' V='Themed' F='THEMEVAL()'/><Cell N='SoftEdgesSize' V='Themed' F='THEMEVAL()'/><Cell N='SketchSeed' V='0' F='Inh'/><Cell N='SketchEnabled' V='Themed' F='THEMEVAL()'/><Cell N='SketchAmount' V='Themed' F='THEMEVAL()'/><Cell N='SketchLineWeight' V='Themed' F='THEMEVAL()'/><Cell N='SketchLineChange' V='Themed' F='THEMEVAL()'/><Cell N='SketchFillChange' V='Themed' F='THEMEVAL()'/><Cell N='QuickStyleLineColor' V='100'/><Cell N='QuickStyleFillColor' V='100'/><Cell N='QuickStyleShadowColor' V='100'/><Cell N='QuickStyleFontColor' V='100'/><Cell N='QuickStyleLineMatrix' V='100'/><Cell N='QuickStyleFillMatrix' V='100'/><Cell N='QuickStyleEffectsMatrix' V='100'/><Cell N='QuickStyleFontMatrix' V='100'/><Cell N='QuickStyleType' V='0' F='Inh'/><Cell N='QuickStyleVariation' V='0' F='Inh'/><Cell N='ColorSchemeIndex' V='65534'/><Cell N='EffectSchemeIndex' V='65534'/><Cell N='ConnectorSchemeIndex' V='65534'/><Cell N='FontSchemeIndex' V='65534'/><Cell N='ThemeIndex' V='65534'/><Cell N='VariationColorIndex' V='65534'/><Cell N='VariationStyleIndex' V='65534'/><Cell N='EmbellishmentIndex' V='65534'/><Section N='Character'><Row IX='0'><Cell N='Font' V='Themed' F='THEMEVAL()'/><Cell N='Color' V='Themed' F='THEMEVAL()'/><Cell N='Style' V='Themed' F='THEMEVAL()'/><Cell N='Case' V='0' F='Inh'/><Cell N='Pos' V='0' F='Inh'/><Cell N='FontScale' V='1' F='Inh'/><Cell N='Size' V='0.1666666666666667' F='Inh'/><Cell N='DblUnderline' V='0' F='Inh'/><Cell N='Overline' V='0' F='Inh'/><Cell N='Strikethru' V='0' F='Inh'/><Cell N='DoubleStrikethrough' V='0' F='Inh'/><Cell N='Letterspace' V='0' F='Inh'/><Cell N='ColorTrans' V='0' F='Inh'/><Cell N='AsianFont' V='Themed' F='THEMEVAL()'/><Cell N='ComplexScriptFont' V='Themed' F='THEMEVAL()'/><Cell N='ComplexScriptSize' V='-1' F='Inh'/><Cell N='LangID' V='en-US' F='Inh'/></Row></Section><Section N='FillGradient'><Row IX='0'><Cell N='GradientStopColor' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopPosition' V='Themed' F='THEMEVAL()'/></Row><Row IX='1'><Cell N='GradientStopColor' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopPosition' V='Themed' F='THEMEVAL()'/></Row><Row IX='2'><Cell N='GradientStopColor' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopPosition' V='Themed' F='THEMEVAL()'/></Row><Row IX='3'><Cell N='GradientStopColor' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopPosition' V='Themed' F='THEMEVAL()'/></Row><Row IX='4'><Cell N='GradientStopColor' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopPosition' V='Themed' F='THEMEVAL()'/></Row><Row IX='5'><Cell N='GradientStopColor' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopPosition' V='Themed' F='THEMEVAL()'/></Row><Row IX='6'><Cell N='GradientStopColor' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopPosition' V='Themed' F='THEMEVAL()'/></Row><Row IX='7'><Cell N='GradientStopColor' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopPosition' V='Themed' F='THEMEVAL()'/></Row><Row IX='8'><Cell N='GradientStopColor' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopPosition' V='Themed' F='THEMEVAL()'/></Row><Row IX='9'><Cell N='GradientStopColor' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopPosition' V='Themed' F='THEMEVAL()'/></Row></Section><Section N='LineGradient'><Row IX='0'><Cell N='GradientStopColor' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopPosition' V='Themed' F='THEMEVAL()'/></Row><Row IX='1'><Cell N='GradientStopColor' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopPosition' V='Themed' F='THEMEVAL()'/></Row><Row IX='2'><Cell N='GradientStopColor' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopPosition' V='Themed' F='THEMEVAL()'/></Row><Row IX='3'><Cell N='GradientStopColor' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopPosition' V='Themed' F='THEMEVAL()'/></Row><Row IX='4'><Cell N='GradientStopColor' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopPosition' V='Themed' F='THEMEVAL()'/></Row><Row IX='5'><Cell N='GradientStopColor' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopPosition' V='Themed' F='THEMEVAL()'/></Row><Row IX='6'><Cell N='GradientStopColor' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopPosition' V='Themed' F='THEMEVAL()'/></Row><Row IX='7'><Cell N='GradientStopColor' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopPosition' V='Themed' F='THEMEVAL()'/></Row><Row IX='8'><Cell N='GradientStopColor' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopPosition' V='Themed' F='THEMEVAL()'/></Row><Row IX='9'><Cell N='GradientStopColor' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopColorTrans' V='Themed' F='THEMEVAL()'/><Cell N='GradientStopPosition' V='Themed' F='THEMEVAL()'/></Row></Section></StyleSheet><StyleSheet ID='7' NameU='Connector' IsCustomNameU='1' Name='Connector' IsCustomName='1' LineStyle='3' FillStyle='3' TextStyle='3'><Cell N='EnableLineProps' V='1'/><Cell N='EnableFillProps' V='1'/><Cell N='EnableTextProps' V='1'/><Cell N='HideForApply' V='0'/><Cell N='LeftMargin' V='0.05555555555555555' U='PT' F='Inh'/><Cell N='RightMargin' V='0.05555555555555555' U='PT' F='Inh'/><Cell N='TopMargin' V='0.05555555555555555' U='PT' F='Inh'/><Cell N='BottomMargin' V='0.05555555555555555' U='PT' F='Inh'/><Cell N='VerticalAlign' V='1' F='Inh'/><Cell N='TextBkgnd' V='#ffffff' F='THEMEGUARD(THEMEVAL(\"BackgroundColor\")+1)'/><Cell N='DefaultTabStop' V='0.5' F='Inh'/><Cell N='TextDirection' V='0' F='Inh'/><Cell N='TextBkgndTrans' V='0' F='Inh'/><Cell N='NoObjHandles' V='0' F='Inh'/><Cell N='NonPrinting' V='0' F='Inh'/><Cell N='NoCtlHandles' V='0' F='Inh'/><Cell N='NoAlignBox' V='0' F='Inh'/><Cell N='UpdateAlignBox' V='0' F='Inh'/><Cell N='HideText' V='0' F='Inh'/><Cell N='DynFeedback' V='0' F='Inh'/><Cell N='GlueType' V='0' F='Inh'/><Cell N='WalkPreference' V='0' F='Inh'/><Cell N='BegTrigger' V='0' F='No Formula'/><Cell N='EndTrigger' V='0' F='No Formula'/><Cell N='ObjType' V='0' F='Inh'/><Cell N='Comment' V='' F='Inh'/><Cell N='IsDropSource' V='0' F='Inh'/><Cell N='NoLiveDynamics' V='0' F='Inh'/><Cell N='LocalizeMerge' V='0' F='Inh'/><Cell N='NoProofing' V='0' F='Inh'/><Cell N='Calendar' V='0' F='Inh'/><Cell N='LangID' V='en-US' F='Inh'/><Cell N='ShapeKeywords' V='' F='Inh'/><Cell N='DropOnPageScale' V='1' F='Inh'/><Cell N='QuickStyleLineColor' V='100'/><Cell N='QuickStyleFillColor' V='100'/><Cell N='QuickStyleShadowColor' V='100'/><Cell N='QuickStyleFontColor' V='100'/><Cell N='QuickStyleLineMatrix' V='1'/><Cell N='QuickStyleFillMatrix' V='1'/><Cell N='QuickStyleEffectsMatrix' V='1'/><Cell N='QuickStyleFontMatrix' V='1'/><Cell N='QuickStyleType' V='0'/><Cell N='QuickStyleVariation' V='0'/><Cell N='LineWeight' V='Themed' F='Inh'/><Cell N='LineColor' V='Themed' F='Inh'/><Cell N='LinePattern' V='Themed' F='Inh'/><Cell N='Rounding' V='Themed' F='Inh'/><Cell N='EndArrowSize' V='Themed' F='THEMEVAL()'/><Cell N='BeginArrow' V='Themed' F='THEMEVAL()'/><Cell N='EndArrow' V='Themed' F='THEMEVAL()'/><Cell N='LineCap' V='Themed' F='Inh'/><Cell N='BeginArrowSize' V='Themed' F='THEMEVAL()'/><Cell N='LineColorTrans' V='Themed' F='Inh'/><Cell N='CompoundType' V='Themed' F='Inh'/><Section N='Character'><Row IX='0'><Cell N='Font' V='Themed' F='Inh'/><Cell N='Color' V='Themed' F='Inh'/><Cell N='Style' V='Themed' F='Inh'/><Cell N='Case' V='0' F='Inh'/><Cell N='Pos' V='0' F='Inh'/><Cell N='FontScale' V='1' F='Inh'/><Cell N='Size' V='0.1111111111111111'/><Cell N='DblUnderline' V='0' F='Inh'/><Cell N='Overline' V='0' F='Inh'/><Cell N='Strikethru' V='0' F='Inh'/><Cell N='DoubleStrikethrough' V='0' F='Inh'/><Cell N='Letterspace' V='0' F='Inh'/><Cell N='ColorTrans' V='0' F='Inh'/><Cell N='AsianFont' V='Themed' F='Inh'/><Cell N='ComplexScriptFont' V='Themed' F='Inh'/><Cell N='ComplexScriptSize' V='-1' F='Inh'/><Cell N='LangID' V='en-US' F='Inh'/></Row></Section></StyleSheet></StyleSheets><DocumentSheet NameU='TheDoc' IsCustomNameU='1' Name='TheDoc' IsCustomName='1' LineStyle='0' FillStyle='0' TextStyle='0'><Cell N='OutputFormat' V='0'/><Cell N='LockPreview' V='0'/><Cell N='AddMarkup' V='0'/><Cell N='ViewMarkup' V='0'/><Cell N='DocLockReplace' V='0' U='BOOL'/><Cell N='NoCoauth' V='0' U='BOOL'/><Cell N='DocLockDuplicatePage' V='0' U='BOOL'/><Cell N='PreviewQuality' V='0'/><Cell N='PreviewScope' V='0'/><Cell N='DocLangID' V='en-US'/><Section N='User'><Row N='msvNoAutoConnect'><Cell N='Value' V='1'/><Cell N='Prompt' V='' F='No Formula'/></Row></Section></DocumentSheet></VisioDocument>",
			"visio/windows.xml" : "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><Windows ClientWidth='0' ClientHeight='0' xmlns='http://schemas.microsoft.com/office/visio/2012/main' xmlns:r='http://schemas.openxmlformats.org/officeDocument/2006/relationships' xml:space='preserve' />",
			"visio/_rels/document.xml.rels" : "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><Relationships xmlns='http://schemas.openxmlformats.org/package/2006/relationships'><Relationship Id='rId1' Type='http://schemas.microsoft.com/visio/2010/relationships/masters' Target='masters/masters.xml' /><Relationship Id='rId2' Type='http://schemas.microsoft.com/visio/2010/relationships/pages' Target='pages/pages.xml' /><Relationship Id='rId3' Type='http://schemas.microsoft.com/visio/2010/relationships/windows' Target='windows.xml' /></Relationships>",
			"visio/masters/_rels/masters.xml.rels" : '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.microsoft.com/visio/2010/relationships/master" Target="master1.xml"/></Relationships>',
			"visio/masters/masters.xml" : "<?xml version='1.0' encoding='utf-8' ?><Masters xmlns='http://schemas.microsoft.com/office/visio/2012/main' xmlns:r='http://schemas.openxmlformats.org/officeDocument/2006/relationships' xml:space='preserve'><Master ID='4' NameU='Dynamic connector' IsCustomNameU='1' Name='Dynamic connector' IsCustomName='1' Prompt='This connector automatically routes between the shapes it connects.' IconSize='1' AlignName='2' MatchByName='1' IconUpdate='0' UniqueID='{002A9108-0000-0000-8E40-00608CF305B2}' BaseID='{F7290A45-E3AD-11D2-AE4F-006008C9F5A9}' PatternFlags='0' Hidden='0' MasterType='0'><PageSheet LineStyle='0' FillStyle='0' TextStyle='0'><Cell N='PageWidth' V='3'/><Cell N='PageHeight' V='3'/><Cell N='ShdwOffsetX' V='0.125'/><Cell N='ShdwOffsetY' V='-0.125'/><Cell N='PageScale' V='1' U='IN_F'/><Cell N='DrawingScale' V='1' U='IN_F'/><Cell N='DrawingSizeType' V='4'/><Cell N='DrawingScaleType' V='0'/><Cell N='InhibitSnap' V='0'/><Cell N='PageLockReplace' V='0' U='BOOL'/><Cell N='PageLockDuplicate' V='0' U='BOOL'/><Cell N='UIVisibility' V='0'/><Cell N='ShdwType' V='0'/><Cell N='ShdwObliqueAngle' V='0'/><Cell N='ShdwScaleFactor' V='1'/><Cell N='DrawingResizeType' V='0'/><Section N='Layer'><Row IX='0'><Cell N='Name' V='Connector'/><Cell N='Color' V='255'/><Cell N='Status' V='0'/><Cell N='Visible' V='1'/><Cell N='Print' V='1'/><Cell N='Active' V='0'/><Cell N='Lock' V='0'/><Cell N='Snap' V='1'/><Cell N='Glue' V='1'/><Cell N='NameUniv' V='Connector'/><Cell N='ColorTrans' V='0'/></Row></Section></PageSheet><Rel r:id='rId1'/></Master></Masters>",
			"visio/masters/master1.xml" : "<?xml version='1.0' encoding='utf-8' ?><MasterContents xmlns='http://schemas.microsoft.com/office/visio/2012/main' xmlns:r='http://schemas.openxmlformats.org/officeDocument/2006/relationships' xml:space='preserve'><Shapes><Shape ID='5' OriginalID='0' Type='Shape' LineStyle='7' FillStyle='7' TextStyle='7'><Cell N='PinX' V='1.5' F='GUARD((BeginX+EndX)/2)'/><Cell N='PinY' V='1.5' F='GUARD((BeginY+EndY)/2)'/><Cell N='Width' V='1' F='GUARD(EndX-BeginX)'/><Cell N='Height' V='-1' F='GUARD(EndY-BeginY)'/><Cell N='LocPinX' V='0.5' F='GUARD(Width*0.5)'/><Cell N='LocPinY' V='-0.5' F='GUARD(Height*0.5)'/><Cell N='Angle' V='0' F='GUARD(0DA)'/><Cell N='FlipX' V='0' F='GUARD(FALSE)'/><Cell N='FlipY' V='0' F='GUARD(FALSE)'/><Cell N='ResizeMode' V='0'/><Cell N='BeginX' V='1'/><Cell N='BeginY' V='2'/><Cell N='EndX' V='2'/><Cell N='EndY' V='1'/><Cell N='TxtPinX' V='0' F='SETATREF(Controls.TextPosition)'/><Cell N='TxtPinY' V='-1' F='SETATREF(Controls.TextPosition.Y)'/><Cell N='TxtWidth' V='0.5555555555555556' F='MAX(TEXTWIDTH(TheText),5*Char.Size)'/><Cell N='TxtHeight' V='0.2444444444444444' F='TEXTHEIGHT(TheText,TxtWidth)'/><Cell N='TxtLocPinX' V='0.2777777777777778' F='TxtWidth*0.5'/><Cell N='TxtLocPinY' V='0.1222222222222222' F='TxtHeight*0.5'/><Cell N='TxtAngle' V='0'/><Cell N='LockHeight' V='1'/><Cell N='LockCalcWH' V='1'/><Cell N='HelpTopic' V='Vis_SE.chm!#20000'/><Cell N='Copyright' V='Copyright 2001 Microsoft Corporation.  All rights reserved.'/><Cell N='NoAlignBox' V='1'/><Cell N='DynFeedback' V='2'/><Cell N='GlueType' V='2'/><Cell N='ObjType' V='2'/><Cell N='NoLiveDynamics' V='1'/><Cell N='ShapeSplittable' V='1'/><Cell N='LayerMember' V='0'/><Section N='Control'><Row N='TextPosition'><Cell N='X' V='0'/><Cell N='Y' V='-1'/><Cell N='XDyn' V='0' F='Controls.TextPosition'/><Cell N='YDyn' V='-1' F='Controls.TextPosition.Y'/><Cell N='XCon' V='5' F='IF(OR(STRSAME(SHAPETEXT(TheText),\"\"),HideText),5,0)'/><Cell N='YCon' V='0'/><Cell N='CanGlue' V='0'/><Cell N='Prompt' V='Reposition Text'/></Row></Section><Section N='Geometry' IX='0'><Cell N='NoFill' V='1'/><Cell N='NoLine' V='0'/><Cell N='NoShow' V='0'/><Cell N='NoSnap' V='0'/><Cell N='NoQuickDrag' V='0'/><Row T='MoveTo' IX='1'><Cell N='X' V='0'/><Cell N='Y' V='0'/></Row><Row T='LineTo' IX='2'><Cell N='X' V='0'/><Cell N='Y' V='-1'/></Row></Section></Shape></Shapes></MasterContents>"
		};
		  
		for (var id in files) 
		{
			if (pageCount > 1 && id == that.CONTENT_TYPES_XML) 
			{
				//Add the remaining pages
				var doc = mxUtils.parseXml(files[id]);
				var root = doc.documentElement;
				
				var children = root.children;
				var page1 = null;
		
				for (var i = 0; i < children.length; i++)
				{
					var child = children[i];
					if ("/visio/pages/page1.xml" == child.getAttribute(that.PART_NAME))
					{
						page1 = child;
					}
				}
				
				for (var i = 2; i <= pageCount; i++)
				{
					var newPage = page1.cloneNode();
		    		newPage.setAttribute(that.PART_NAME, "/visio/pages/page" + i + ".xml");
		    		root.appendChild(newPage);
		    	}
			    	
		    	writeXmlDoc2Zip(zip, id, doc, true);
		    }
		    else 
		    {
			    zip.file(id, files[id]);
		    }
	    }
	};
	
	function createElt(doc, ns, name)
	{
		return (doc.createElementNS != null) ? doc.createElementNS(ns, name) : doc.createElement(name);
	};

	// Shape IDs are unsignedInt (at most 2^32 - 1) and unique in a page, so
	// every Shape gets the next number, also the outer shape of a group and
	// the parts that mxVsdxCanvas2D adds to a shape (digits appended to the ID
	// of the cell went past 2^32 from the 42950th cell on)
	function createVsdxId()
	{
		return idsCounter++;
	};

	function getCellVsdxId(cellId)
	{
		var vsdxId = idsMap[cellId];
		
		if (vsdxId == null)
		{
			vsdxId = createVsdxId();
			idsMap[cellId] = vsdxId;
		}
		return vsdxId;
	};
	
	function getGraphAttributes(graph) 
	{
		var attr = {};
		
		try
		{
			//This doesn't work when pageView is off
//			// Computes the horizontal and vertical page count
//			var bounds = graph.getGraphBounds();
//			var sc = graph.view.scale;
//			var bgBounds = graph.view.getBackgroundPageBounds();
//			
//			var x0 = Math.round((bounds.x - bgBounds.x) / sc);
//			var y0 = Math.round((bounds.y - bgBounds.y) / sc);
//			
//			var hpages = Math.max(1, Math.ceil((bounds.width / sc  + x0) / graph.pageFormat.width));
//			var vpages = Math.max(1, Math.ceil((bounds.height / sc + y0) / graph.pageFormat.height));
			
			// Computes the horizontal and vertical page count
			var bounds = graph.getGraphBounds().clone();
			var sc = graph.view.scale;
			var tr = graph.view.translate;

			var x0 = Math.round(bounds.x / sc) - tr.x;
			var y0 = Math.round(bounds.y / sc) - tr.y;
			
			// Store the available page area
			var availableWidth = graph.pageFormat.width;
			var availableHeight = graph.pageFormat.height;

			if (x0 < 0) 
			{
				x0 += Math.ceil((tr.x - bounds.x / sc) / availableWidth) * availableWidth;
			}

			if (y0 < 0) 
			{
				y0 += Math.ceil((tr.y - bounds.y / sc) / availableHeight) * availableHeight;
			}

			var hpages = Math.max(1, Math.ceil((bounds.width / sc  + x0) / availableWidth));
			var vpages = Math.max(1, Math.ceil((bounds.height / sc + y0) / availableHeight));
			
			attr['gridEnabled'] = graph.gridEnabled;
			attr['gridSize'] = graph.gridSize;
			attr['guidesEnabled'] = (graph.graphHandler != null) ? graph.graphHandler.guidesEnabled : true
			attr['pageVisible'] = graph.pageVisible;
			attr['pageScale'] = graph.pageScale;
			attr['pageWidth'] = graph.pageFormat.width * hpages;
			attr['pageHeight'] = graph.pageFormat.height * vpages;
			attr['backgroundClr'] = graph.background;
			attr['mathEnabled'] = graph.mathEnabled;
			attr['shadowVisible'] = graph.shadowVisible;
		}
		catch(e)
		{
			//nothing
		}
		return attr;
	};

	function createCellElemScaled(name, val, xmlDoc, formula)
	{
		return createCellElem(name, val / that.CONVERSION_FACTOR, xmlDoc, formula);
	};

	function createCellElem(name, val, xmlDoc, formula)
	{
		var cell = createElt(xmlDoc, that.XMLNS, "Cell");
		cell.setAttribute("N", name);
		cell.setAttribute("V", val);
		
		if (formula) cell.setAttribute("F", formula);
		
		return cell;
	};

	function createRow(type, index, x, y, xmlDoc) 
	{
		var row = createElt(xmlDoc, that.XMLNS, "Row");
		row.setAttribute("T", type);
		row.setAttribute("IX", index);
		row.appendChild(createCellElemScaled("X", x, xmlDoc));
		row.appendChild(createCellElemScaled("Y", y, xmlDoc));
		return row;
	};
	
	function getStyleColor(color)
	{
		if (mxUtils.isLightDarkColor(color))
		{
			color = mxUtils.parseLightDarkColor(color).light;
		}

		return mxUtils.rgba2hex(color);
	}

	/**
	 * Returns the value of the given cell of the shape (inches for lengths,
	 * radians for Angle), 0 if the shape does not have the cell.
	 */
	function getCellValue(shape, name)
	{
		for (var node = shape.firstChild; node != null; node = node.nextSibling)
		{
			if (node.nodeName == "Cell" && node.getAttribute("N") == name)
			{
				return parseFloat(node.getAttribute("V")) || 0;
			}
		}

		return 0;
	};

	function setCellFormula(shape, name, formula)
	{
		for (var node = shape.firstChild; node != null; node = node.nextSibling)
		{
			if (node.nodeName == "Cell" && node.getAttribute("N") == name)
			{
				node.setAttribute("F", formula);
			}
		}
	};

	/**
	 * Sets the value of the cell of the given name of the shape, a new cell
	 * after its other cells (cells come before the sections, the text and the
	 * members of a shape in the VSDX schema).
	 */
	function setCell(shape, name, val, xmlDoc)
	{
		var before = null;

		for (var node = shape.firstChild; node != null; node = node.nextSibling)
		{
			if (node.nodeName == "Cell" && node.getAttribute("N") == name)
			{
				node.setAttribute("V", val);

				return;
			}
			else if (before == null && node.nodeType == 1 && node.nodeName != "Cell")
			{
				before = node;
			}
		}

		shape.insertBefore(createCellElem(name, val, xmlDoc), before);
	};

	/**
	 * Returns the parent shape of the given shape, null at the top of the page.
	 */
	function getParentShape(shape)
	{
		var parent = (shape.parentNode != null) ? shape.parentNode.parentNode : null;

		return (parent != null && parent.nodeName == "Shape") ? parent : null;
	};

	/**
	 * Returns the given point in the coordinates of the parent of the shape
	 * (inches) in those of the page. Visio flips a shape about its pin in its
	 * own coordinates, then turns it by Angle (counterclockwise) about PinX
	 * and PinY.
	 */
	function getPagePoint(shape, x, y)
	{
		for (var parent = getParentShape(shape); parent != null; parent = getParentShape(parent))
		{
			var lx = (x - getCellValue(parent, "LocPinX")) * ((getCellValue(parent, "FlipX") == 1) ? -1 : 1);
			var ly = (y - getCellValue(parent, "LocPinY")) * ((getCellValue(parent, "FlipY") == 1) ? -1 : 1);
			var a = getCellValue(parent, "Angle");
			x = getCellValue(parent, "PinX") + lx * Math.cos(a) - ly * Math.sin(a);
			y = getCellValue(parent, "PinY") + lx * Math.sin(a) + ly * Math.cos(a);
		}

		return {x: x, y: y};
	};

	/**
	 * Returns the given point of the page (inches) in the coordinates of the
	 * given shape (see getPagePoint).
	 */
	function getLocalPoint(shape, x, y)
	{
		var chain = [];

		for (var s = shape; s != null; s = getParentShape(s))
		{
			chain.unshift(s);
		}

		for (var i = 0; i < chain.length; i++)
		{
			var dx = x - getCellValue(chain[i], "PinX");
			var dy = y - getCellValue(chain[i], "PinY");
			var a = getCellValue(chain[i], "Angle");
			x = (dx * Math.cos(a) + dy * Math.sin(a)) * ((getCellValue(chain[i], "FlipX") == 1) ? -1 : 1) +
				getCellValue(chain[i], "LocPinX");
			y = (dy * Math.cos(a) - dx * Math.sin(a)) * ((getCellValue(chain[i], "FlipY") == 1) ? -1 : 1) +
				getCellValue(chain[i], "LocPinY");
		}

		return {x: x, y: y};
	};

	/**
	 * Paints the label of the given state, which the canvas flips with the shape
	 * (see mxVsdxCanvas2D.paintingLabel).
	 */
	function paintLabel(state)
	{
		vsdxCanvas.save();
		vsdxCanvas.paintingLabel = true;

		try
		{
			state.text.paint(vsdxCanvas);
		}
		finally
		{
			vsdxCanvas.paintingLabel = false;
			vsdxCanvas.restore();
		}
	};

	function applyMxCellStyle(state, shape, xmlDoc)
	{
		// Rows and cells of collapsed tables keep the colors that their table
		// paints them with, where inherit is resolved, in collapsedTableStyle
		// (see postConfigureShape in Graph.js), and paint no shadow
		var saved = (state.shape != null) ? state.shape.collapsedTableStyle : null;

		// Colors that refer to another cell or color (such as strokeColor=inherit
		// of table rows and cells) are resolved in the shape, not in the style
		// (see mxCellRenderer.resolveColor). Image shapes have no fill and stroke
		// (see mxImageShape.apply) and take those of the style.
		var colors = (saved == null && state.shape != null &&
			!(state.shape instanceof mxImageShape)) ? state.shape : saved;
		var fillClr = getStyleColor((colors != null) ? colors.fill :
			state.style[mxConstants.STYLE_FILLCOLOR]);
		var filled = false, gradient = false;
		
		if (!fillClr || fillClr == "none")
		{
			shape.appendChild(createCellElem("FillPattern", 0, xmlDoc));
		}
		else
		{
			filled = true;
			shape.appendChild(createCellElem("FillForegnd", fillClr, xmlDoc));
			var gradClr = getStyleColor((colors != null) ? colors.gradient :
				state.style[mxConstants.STYLE_GRADIENTCOLOR]);

			if (gradClr && gradClr != "none")
			{
				gradient = true;
				shape.appendChild(createCellElem("FillBkgnd", gradClr, xmlDoc));
				
				var gradDir = state.style[mxConstants.STYLE_GRADIENT_DIRECTION];
				var dir = 28;
				
				if (gradDir)
				{
					switch(gradDir)
					{
						case mxConstants.DIRECTION_EAST:
							dir = 25;
						break
						case mxConstants.DIRECTION_WEST:
							dir = 27;
						break
						case mxConstants.DIRECTION_NORTH:
							dir = 30;
						break
					}
				}
				shape.appendChild(createCellElem("FillPattern", dir, xmlDoc));
			}
		}

		var strokeClr = getStyleColor((colors != null) ? colors.stroke :
			state.style[mxConstants.STYLE_STROKECOLOR]);
		
		if (!strokeClr || strokeClr == "none")
			shape.appendChild(createCellElem("LinePattern", 0, xmlDoc));
		else
			shape.appendChild(createCellElem("LineColor", strokeClr, xmlDoc));

		var strokeW = state.style[mxConstants.STYLE_STROKEWIDTH];
		if (strokeW) shape.appendChild(createCellElemScaled("LineWeight", strokeW, xmlDoc));
		
		
		// Transparency of the fill (both colors of a gradient) and the line as
		// draw.io paints them: opacity times fillOpacity or strokeOpacity
		var opacity = getOpacity(state.style, mxConstants.STYLE_OPACITY);
		var fillTrans = 1 - opacity * getOpacity(state.style, mxConstants.STYLE_FILL_OPACITY) / 10000;
		var strokeTrans = 1 - opacity * getOpacity(state.style, mxConstants.STYLE_STROKE_OPACITY) / 10000;
		
		if (filled && fillTrans > 0)
		{
			shape.appendChild(createCellElem("FillForegndTrans", fillTrans, xmlDoc));

			if (gradient)
			{
				shape.appendChild(createCellElem("FillBkgndTrans", fillTrans, xmlDoc));
			}
		}

		if (strokeTrans > 0) shape.appendChild(createCellElem("LineColorTrans", strokeTrans, xmlDoc));
		
		var isDashed = state.style[mxConstants.STYLE_DASHED];
		
		if (isDashed == 1) 
		{
			// The patterns of the Format panel, others as dashed (9)
			var dashPatrn = String(mxUtils.getValue(state.style, mxConstants.STYLE_DASH_PATTERN, '')).
				trim().split(/\s+/).join(' ');
			var pattern = (Object.prototype.hasOwnProperty.call(that.DASH_PATTERNS, dashPatrn)) ?
				that.DASH_PATTERNS[dashPatrn] : 9;
			
			shape.appendChild(createCellElem("LinePattern", pattern, xmlDoc));
		}
		
		var hasShadow = state.style[mxConstants.STYLE_SHADOW];
		
		if (saved == null && hasShadow == 1)
		{
			shape.appendChild(createCellElem("ShdwPattern", 1, xmlDoc));
			shape.appendChild(createCellElem("ShdwForegnd", '#000000', xmlDoc));
			shape.appendChild(createCellElem("ShdwForegndTrans", 0.6, xmlDoc));
			shape.appendChild(createCellElem("ShapeShdwType", 1, xmlDoc));
			shape.appendChild(createCellElem("ShapeShdwOffsetX", '0.02946278254943948', xmlDoc));
			shape.appendChild(createCellElem("ShapeShdwOffsetY", '-0.02946278254943948', xmlDoc));
			shape.appendChild(createCellElem("ShapeShdwScaleFactor", '1', xmlDoc));
			shape.appendChild(createCellElem("ShapeShdwBlur", '0.05555555555555555', xmlDoc));
			shape.appendChild(createCellElem("ShapeShdwShow", 2, xmlDoc));
		}
		
		//Probably we don't need margins as the canvas get the modified position?
	/*	
		var topMargin = state.style[mxConstants.STYLE_SPACING_TOP];
		if (topMargin) shape.appendChild(createCellElemScaled("TopMargin", parseFloat(topMargin) * 2 + 2.8 , xmlDoc));

/*		//Defines label bottom spacing
		double bottomMargin = getBottomSpacing() * 100/100;

		if (bottomMargin != 0)
		{
			styleMap.put(mxConstants.STYLE_SPACING_BOTTOM, Double.toString(bottomMargin));
		}

		//Defines label left spacing
		double leftMargin = getLeftSpacing() * 100/100;

		if (leftMargin != 0)
		{
			styleMap.put(mxConstants.STYLE_SPACING_LEFT, Double.toString(leftMargin));
		}

		//Defines label right spacing
		double rightMargin = getRightSpacing() * 100/100;

		if(rightMargin !=0)
		{
			styleMap.put(mxConstants.STYLE_SPACING_RIGHT, Double.toString(rightMargin));
		}*/

		//Direction is not clear that we need it
		/*
		var direction = state.style[mxConstants.STYLE_DIRECTION];

		if (direction != mxConstants.DIRECTION_EAST)
		{
			styleMap.put(mxConstants.STYLE_DIRECTION, direction);
		}
		*/

		var flibX = state.style[mxConstants.STYLE_FLIPH];
		if (flibX == 1) shape.appendChild(createCellElem("FlipX", 1, xmlDoc));

		var flibY = state.style[mxConstants.STYLE_FLIPV];
		if (flibY == 1) shape.appendChild(createCellElem("FlipY", 1, xmlDoc));

		// Rounded rectangles write Rounding when they are painted (see
		// mxVsdxCanvas2D.roundrect), other rounded shapes paint their corners
		// and edges write it in createEdge

		// Visio shows a text background of the formula RGB(r,g,b)+1, as 0 is
		// transparent (the value alone is not shown)
		var lbkgnd = state.style[mxConstants.STYLE_LABEL_BACKGROUNDCOLOR];

		// The label gap of new edges (labelBackgroundColor=default with
		// defaultLabelBackgroundColor=page, see Graph.replaceLabelGap) is
		// resolved as none and cuts the label out of the shape in draw.io.
		// Visio cannot cut it out, so the label shows the page behind it,
		// as default would (else the line runs through the text).
		if (lbkgnd == mxConstants.NONE && state.style['defaultLabelBackgroundColor'] == 'page')
		{
			lbkgnd = state.view.graph.shapeBackgroundColor;
		}

		lbkgnd = getStyleColor(lbkgnd);
		var rgb = (lbkgnd && lbkgnd != "none") ? mxUtils.parseColor(lbkgnd) : null;

		if (rgb != null && isFinite(rgb.r) && isFinite(rgb.g) && isFinite(rgb.b))
		{
			shape.appendChild(createCellElem("TextBkgnd", "#" + [rgb.r, rgb.g, rgb.b].map(function(c)
			{
				return ("0" + c.toString(16)).slice(-2);
			}).join(""), xmlDoc, "RGB(" + rgb.r + "," + rgb.g + "," + rgb.b + ")+1"));
		}
		// Without a TextBkgnd of its own, a shape of a master takes the one of
		// the text style of the master's shape, the white of the theme for the
		// Dynamic connector (text style 7), so no background is written as 0
		// (transparent)
		else if (shape.getAttribute("Master") != null)
		{
			shape.appendChild(createCellElem("TextBkgnd", "0", xmlDoc));
		}
	};

	/**
	 * Returns the opacity of the given key of the style in percent (0 to 100,
	 * default 100).
	 */
	function getOpacity(style, key)
	{
		var value = parseFloat(mxUtils.getValue(style, key, 100));

		return (isNaN(value)) ? 100 : Math.max(0, Math.min(100, value));
	};

	function createShape(id, geo, layerIndex, xmlDoc, parentHeight, isChild)
	{
		var shape = createElt(xmlDoc, that.XMLNS, "Shape");
		
		shape.setAttribute("ID", id);
		shape.setAttribute("NameU", "Shape" + id);
		shape.setAttribute("LineStyle", "0");
		shape.setAttribute("FillStyle", "0");
		shape.setAttribute("TextStyle", "0");
		
		var hw = geo.width/2, hh = geo.height/2;
		
		shape.appendChild(createCellElemScaled("PinX", geo.x + hw + (isChild? 0 : vsdxCanvas.shiftX), xmlDoc));
		shape.appendChild(createCellElemScaled("PinY", parentHeight - geo.y - hh - (isChild? 0 : vsdxCanvas.shiftY), xmlDoc));
		shape.appendChild(createCellElemScaled("Width", geo.width, xmlDoc));
		shape.appendChild(createCellElemScaled("Height", geo.height, xmlDoc));
		shape.appendChild(createCellElemScaled("LocPinX", hw, xmlDoc));
		shape.appendChild(createCellElemScaled("LocPinY", hh, xmlDoc));
		shape.appendChild(createCellElem("LayerMember", layerIndex + "", xmlDoc));
		
		return shape;
	};

	function getArrowType(arrow, isFilled)
	{
		isFilled = isFilled == null? "1" : isFilled;
		arrow = arrow == null? "none" : arrow;
		var key = arrow + "|" + isFilled;
		var type = that.ARROWS_MAP[key];
		if (type != null)
			return type;
		else
			return 1;
	};
	
	function getArrowSize(size)
	{
		if (size == null) return 2;
		
		if (size <=2)
			return 0;
		else if (size <= 3)
			return 1;
		else if (size <= 5)
			return 2;
		else if (size <= 7)
			return 3;
		else if (size <= 9)
			return 4;
		else if (size <= 22)
			return 5;
		else
			return 6;
	};

	/**
	 * Adds the rows of the polyline of an edge, local to its begin point. The
	 * rows are fractions of Width and Height (the first point is 0, the last
	 * 1), so that the path stretches with the connector when Visio moves an
	 * end. The points keep their values on an axis where the path does not
	 * stretch (see isStretchable).
	 */
	function addLineRows(geoSec, points, xmlDoc)
	{
		var b = points[0], e = points[points.length - 1];
		var w = e.x - b.x, h = e.y - b.y;
		var sx = isStretchable(points, "x"), sy = isStretchable(points, "y");

		for (var i = 0; i < points.length; i++)
		{
			var last = i == points.length - 1;
			var x = points[i].x - b.x, y = points[i].y - b.y;
			var row = createElt(xmlDoc, that.XMLNS, "Row");
			row.setAttribute("T", (i == 0) ? "MoveTo" : "LineTo");
			row.setAttribute("IX", i + 1);
			row.appendChild(createCellElemScaled("X", x, xmlDoc, (i == 0) ? "Width*0" : ((last) ? "Width*1" :
				((sx) ? "Width*" + that.formatFactor(x / w) : null))));
			row.appendChild(createCellElemScaled("Y", y, xmlDoc, (i == 0) ? "Height*0" : ((last) ? "Height*1" :
				((sy) ? "Height*" + that.formatFactor(y / h) : null))));
			geoSec.appendChild(row);
		}
	};

	function isStretchable(points, axis)
	{
		return that.isStretchable(points, axis);
	};

	/**
	 * Returns the points of a curved edge as mxPolyline.paintCurvedLine
	 * paints it or, with cubic, of a bezier edge with 3n+1 points as
	 * paintBezierLine paints it, as a polyline: the curves in steps that are
	 * at most CURVE_TOLERANCE (in px) off the curve, at most 32 steps per
	 * curve (so a quadratic curve with |p - 2c + q| above 2048 px, or a cubic
	 * curve with one of |p - 2c1 + c2| and |c1 - 2c2 + q| above 683 px, is
	 * more than that off).
	 */
	function getCurvePoints(points, cubic)
	{
		var result = [points[0]];

		// Adds the steps of the curve from p over c1 (and c2 if cubic) to q.
		// A chord of a step 1/n of a curve is at most M / (8 n^2) off the
		// curve, where M bounds its second derivative: 2 |p - 2c1 + q| for a
		// quadratic curve, 6 max(|p - 2c1 + c2|, |c1 - 2c2 + q|) for a cubic.
		var length = function(x, y)
		{
			return Math.sqrt(x * x + y * y);
		};

		var addCurve = function(p, c1, c2, q)
		{
			var m = (c2 == null) ? 2 * length(p.x - 2 * c1.x + q.x, p.y - 2 * c1.y + q.y) :
				6 * Math.max(length(p.x - 2 * c1.x + c2.x, p.y - 2 * c1.y + c2.y),
					length(c1.x - 2 * c2.x + q.x, c1.y - 2 * c2.y + q.y));
			var n = Math.min(32, Math.max(1, Math.ceil(Math.sqrt(m / (8 * VsdxExport.CURVE_TOLERANCE)))));

			for (var j = 1; j <= n; j++)
			{
				var t = j / n, u = 1 - t;
				result.push((c2 == null) ? new mxPoint(u * u * p.x + 2 * t * u * c1.x + t * t * q.x,
					u * u * p.y + 2 * t * u * c1.y + t * t * q.y) :
					new mxPoint(u * u * u * p.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * q.x,
					u * u * u * p.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * q.y));
			}
		};

		if (cubic)
		{
			for (var i = 1; i + 2 < points.length; i += 3)
			{
				addCurve(points[i - 1], points[i], points[i + 1], points[i + 2]);
			}
		}
		else
		{
			var p = points[0];

			for (var i = 1; i < points.length - 1; i++)
			{
				var c = points[i];
				var q = (i < points.length - 2) ? new mxPoint((c.x + points[i + 1].x) / 2,
					(c.y + points[i + 1].y) / 2) : points[points.length - 1];
				addCurve(p, c, null, q);
				p = q;
			}
		}

		return result;
	};

	/**
	 * Adds the rows of a curved edge as mxPolyline.paintCurvedLine paints
	 * it: the waypoints are the control points of quadratic curves that end
	 * halfway to the next waypoint, the last at the end point. With cubic,
	 * the rows of a bezier edge with 3n+1 points as paintBezierLine paints
	 * it: n cubic curves, each with the next two points as its control
	 * points. The rows are fractions of the width and the height, so the
	 * path must stretch on both axes (see isStretchable).
	 */
	function addCurveRows(geoSec, points, xmlDoc, cubic)
	{
		var b = points[0], e = points[points.length - 1];
		var w = e.x - b.x, h = e.y - b.y;
		var index = 1;

		// Adds a row that ends at (x, y), with the control points (a, bb) and
		// (c, d) of a curve
		var addRow = function(type, x, y, a, bb, c, d)
		{
			var row = createElt(xmlDoc, that.XMLNS, "Row");
			row.setAttribute("T", type);
			row.setAttribute("IX", index++);
			row.appendChild(createCellElem("X", (x - b.x) / w, xmlDoc));
			row.appendChild(createCellElem("Y", (y - b.y) / h, xmlDoc));

			if (a != null)
			{
				row.appendChild(createCellElem("A", (a - b.x) / w, xmlDoc));
				row.appendChild(createCellElem("B", (bb - b.y) / h, xmlDoc));
			}

			if (c != null)
			{
				row.appendChild(createCellElem("C", (c - b.x) / w, xmlDoc));
				row.appendChild(createCellElem("D", (d - b.y) / h, xmlDoc));
			}

			geoSec.appendChild(row);
		};

		addRow("RelMoveTo", b.x, b.y);

		if (cubic)
		{
			for (var i = 1; i + 2 < points.length; i += 3)
			{
				addRow("RelCubBezTo", points[i + 2].x, points[i + 2].y, points[i].x, points[i].y,
					points[i + 1].x, points[i + 1].y);
			}
		}
		else
		{
			for (var i = 1; i < points.length - 2; i++)
			{
				var p0 = points[i], p1 = points[i + 1];
				addRow("RelQuadBezTo", (p0.x + p1.x) / 2, (p0.y + p1.y) / 2, p0.x, p0.y);
			}

			var c = points[points.length - 2];
			addRow("RelQuadBezTo", e.x, e.y, c.x, c.y);
		}
	};

	function createEdge(cell, layerIndex, graph, xmlDoc, parentHeight, isChild)
	{
		var state = graph.view.getState(cell, true);
		
		if (state == null || state.absolutePoints == null || state.absolutePoints.length < 2 ||
			state.absolutePoints[0] == null || state.absolutePoints[state.absolutePoints.length - 1] == null)
		{
			return null;
		}
		
		var shape = createElt(xmlDoc, that.XMLNS, "Shape");
		var vsdxId = getCellVsdxId(cell.id);
		shape.setAttribute("ID", vsdxId);
		shape.setAttribute("NameU", "Dynamic connector." + vsdxId);
		shape.setAttribute("Name", "Dynamic connector." + vsdxId);
		shape.setAttribute("Type", "Shape");
		shape.setAttribute("Master", "4"); //Dynamic Connector Master
			
		var s = vsdxCanvas.state;
		var shiftX = (isChild) ? 0 : vsdxCanvas.shiftX;
		var shiftY = (isChild) ? 0 : vsdxCanvas.shiftY;

		// Points of the edge in the coordinates of its parent (the canvas is
		// translated by the groups, see convertMxCell2Shape) and in those of
		// the parent in Visio (y up)
		var local = [], points = [];

		for (var i = 0; i < state.absolutePoints.length; i++)
		{
			var p = state.absolutePoints[i];

			if (p != null)
			{
				var lp = new mxPoint(p.x * s.scale + s.dx, p.y * s.scale + s.dy);
				local.push(lp);
				points.push(new mxPoint(lp.x + shiftX, parentHeight - lp.y - shiftY));
			}
		}

		var b = points[0], e = points[points.length - 1];
		var w = e.x - b.x, h = e.y - b.y;

		// The connector spans from its begin point to its end point. Its own
		// formulas (see the master) are written again as the cells of the
		// shape replace them, so that the shape follows BeginX and EndX when
		// Visio moves a terminal (as draw2visio does).
		shape.appendChild(createCellElemScaled("PinX", (b.x + e.x) / 2, xmlDoc, "GUARD((BeginX+EndX)/2)"));
		shape.appendChild(createCellElemScaled("PinY", (b.y + e.y) / 2, xmlDoc, "GUARD((BeginY+EndY)/2)"));
		shape.appendChild(createCellElemScaled("Width", w, xmlDoc, "GUARD(EndX-BeginX)"));
		shape.appendChild(createCellElemScaled("Height", h, xmlDoc, "GUARD(EndY-BeginY)"));
		shape.appendChild(createCellElemScaled("LocPinX", w / 2, xmlDoc, "GUARD(Width*0.5)"));
		shape.appendChild(createCellElemScaled("LocPinY", h / 2, xmlDoc, "GUARD(Height*0.5)"));

		// Frame of the label in the coordinates of the parent in draw.io: its
		// origin is the begin point, as in Visio (see mxVsdxCanvas2D.text)
		var lb = local[0], le = local[local.length - 1];
		vsdxCanvas.newEdge(shape, state, xmlDoc, new mxRectangle(lb.x, le.y, le.x - lb.x, lb.y - le.y), local);
		
		//Formula is used to make the edge dynamic (the glue to a connection
		//point replaces it, see convertMxModel2Page)
		shape.appendChild(createCellElemScaled("BeginX", b.x, xmlDoc, "_WALKGLUE(BegTrigger,EndTrigger,WalkPreference)"));
		shape.appendChild(createCellElemScaled("BeginY", b.y, xmlDoc, "_WALKGLUE(BegTrigger,EndTrigger,WalkPreference)"));
		shape.appendChild(createCellElemScaled("EndX", e.x, xmlDoc, "_WALKGLUE(EndTrigger,BegTrigger,WalkPreference)"));
		shape.appendChild(createCellElemScaled("EndY", e.y, xmlDoc, "_WALKGLUE(EndTrigger,BegTrigger,WalkPreference)"));

		//Formula is used to make the edge dynamic (specify source id and target id),
		//glued to the terminals that are painted (a collapsed group for a cell
		//inside it), as the Connects (see convertMxModel2Page)
		var source = graph.view.getVisibleTerminal(cell, true);
		var target = graph.view.getVisibleTerminal(cell, false);
		shape.appendChild(createCellElem("BegTrigger", "2", xmlDoc, source? "_XFTRIGGER(Sheet."+ getCellVsdxId(source.id) +"!EventXFMod)" : null));
		shape.appendChild(createCellElem("EndTrigger", "2", xmlDoc, target? "_XFTRIGGER(Sheet."+ getCellVsdxId(target.id) +"!EventXFMod)" : null));
		shape.appendChild(createCellElem("ConFixedCode", "6", xmlDoc));
		shape.appendChild(createCellElem("LayerMember", layerIndex + "", xmlDoc));

		// Curves are relative rows where the path stretches on both axes, else
		// lines along the curve (a width or height of 0 has no relative rows).
		// ConLineRouteExt of the connector (LineRouteExt is the cell of the
		// page) keeps it a curve where Visio routes it again. A bezier edge is
		// curved also without curved=1, with cubic curves for 3n+1 points
		// (see mxPolyline.paintEdgeShape and paintBezierLine).
		var bezier = mxUtils.getValue(state.style, mxConstants.STYLE_BEZIER, false) == 1;
		var curved = (bezier || mxUtils.getValue(state.style, mxConstants.STYLE_CURVED, false) == 1) &&
			points.length > 2;
		var cubic = curved && bezier && (points.length - 1) % 3 == 0;
		var relative = curved && isStretchable(points, "x") && isStretchable(points, "y");

		if (curved)
		{
			shape.appendChild(createCellElem("ConLineRouteExt", "2", xmlDoc));
		}

		applyMxCellStyle(state, shape, xmlDoc);

		// Corners of the waypoints rounded by half of arcSize, as in mxPolyline
		if (state.style[mxConstants.STYLE_ROUNDED] == 1)
		{
			var arcSize = parseFloat(mxUtils.getValue(state.style, mxConstants.STYLE_ARCSIZE,
				mxConstants.LINE_ARCSIZE));
			shape.appendChild(createCellElemScaled("Rounding", ((isNaN(arcSize)) ?
				mxConstants.LINE_ARCSIZE : arcSize) / 2, xmlDoc));
		}
		
		//Edge special styles
		var startFill =  state.style[mxConstants.STYLE_STARTFILL];
		var startArrow = state.style[mxConstants.STYLE_STARTARROW];
		var startSize =  state.style[mxConstants.STYLE_STARTSIZE];
		
		var type = getArrowType(startArrow, startFill);
		shape.appendChild(createCellElem("BeginArrow", type, xmlDoc));
		shape.appendChild(createCellElem("BeginArrowSize", getArrowSize(startSize), xmlDoc));
		
		var endFill =  state.style[mxConstants.STYLE_ENDFILL];
		var endArrow = state.style[mxConstants.STYLE_ENDARROW];
		var endSize =  state.style[mxConstants.STYLE_ENDSIZE];
		
		var type = getArrowType(endArrow, endFill);
		shape.appendChild(createCellElem("EndArrow", type, xmlDoc));
		shape.appendChild(createCellElem("EndArrowSize", getArrowSize(endSize), xmlDoc));
		
		//Draw text first to have its shape cell elements before visio geo.
		if (state.text != null && state.text.checkBounds())
		{
			paintLabel(state);
		}
		
		var geoSec = createElt(xmlDoc, that.XMLNS, "Section");
		
		geoSec.setAttribute("N", "Geometry");
		geoSec.setAttribute("IX", "0");

		if (relative)
		{
			addCurveRows(geoSec, points, xmlDoc, cubic);
		}
		else
		{
			addLineRows(geoSec, (curved) ? getCurvePoints(points, cubic) : points, xmlDoc);
		}
		
		geoSec.appendChild(createCellElem("NoFill", "1", xmlDoc));
		geoSec.appendChild(createCellElem("NoLine", "0", xmlDoc));
		shape.appendChild(geoSec);
		
		return shape;
	};
	
	/**
	 * Returns the frame in which the shape of the given vertex paints: shapes
	 * with the direction north or south paint in their bounds turned by 90
	 * degrees (see mxShape.isPaintBoundsInverted and mxStencil.computeAspect)
	 * and are then turned by their direction (written as the Angle of the
	 * shape, see mxVsdxCanvas2D.rotate), so the Width and Height of the shape
	 * are swapped about its center.
	 */
	function getPaintFrame(state, geo)
	{
		var shape = (state != null) ? state.shape : null;

		if (shape != null && (shape.isPaintBoundsInverted() || (shape.stencil != null &&
			(shape.direction == mxConstants.DIRECTION_NORTH ||
			shape.direction == mxConstants.DIRECTION_SOUTH))))
		{
			var t = (geo.width - geo.height) / 2;

			return new mxRectangle(geo.x + t, geo.y - t, geo.height, geo.width);
		}

		return geo;
	};

	/**
	 * Swaps FlipX and FlipY of a shape with the direction north or south, as
	 * mxShape.apply swaps flipH and flipV of such shapes, which then paint
	 * flipped in their turned frame (see getPaintFrame).
	 */
	function swapDirectionFlips(state, shape)
	{
		if (state.shape != null && (state.shape.direction == mxConstants.DIRECTION_NORTH ||
			state.shape.direction == mxConstants.DIRECTION_SOUTH))
		{
			for (var node = shape.firstChild; node != null; node = node.nextSibling)
			{
				if (node.nodeName == "Cell" && (node.getAttribute("N") == "FlipX" ||
					node.getAttribute("N") == "FlipY"))
				{
					node.setAttribute("N", (node.getAttribute("N") == "FlipX") ? "FlipY" : "FlipX");
				}
			}
		}
	};

	/**
	 * Converts the given cell. shapeId is the ID of the shape (the ID of the
	 * cell if it is null), used for the shape that a group paints itself.
	 */
	function convertMxCell2Shape(cell, layerIndex, graph, xmlDoc, parentHeight, parentGeo, isChild, shapeId)
	{
		var geo = cell.geometry, origGeo = geo;
		
		if (geo != null)
		{
		  try
		  {
			//fix relative geo coordinates
			if (geo.relative && parentGeo)
			{
				origGeo = geo.clone();
				geo.x *= parentGeo.width;
				geo.y *= parentGeo.height;
				
				if (cell.vertex && geo.offset != null)
				{
					geo.x += geo.offset.x;
					geo.y += geo.offset.y;
				}
				
				geo.relative = 0;
			}
			
			var vsdxId = (shapeId != null) ? shapeId : getCellVsdxId(cell.id);
			
			if (!cell.treatAsSingle && cell.getChildCount() > 0) //Group 
			{
				// The group of a vertex has the ID of the cell, so that edges
				// glue to the group and its connection points (as draw2visio
				// does). The group of an edge (with labels as children) keeps
				// it for the connector.
				var groupId = (cell.vertex) ? vsdxId : createVsdxId();
				var innerId = (cell.vertex) ? createVsdxId() : null;

				//Create group shape as an empty shape with no geo
				var shape = createShape(groupId, geo, layerIndex, xmlDoc, parentHeight, isChild);
				shape.setAttribute("Type", "Group");
				
				//Create group shape
				var gShapes = createElt(xmlDoc, that.XMLNS, "Shapes");

				//translate the canvas using the group coordinates
				vsdxCanvas.save();
				vsdxCanvas.translate(-geo.x, -geo.y);

				//Draw the actual group shape as a child (so change its geo coord to 0,0). 
				//	In mxGraph group shape can have styles and stencil
				var newGeo = geo.clone();
				newGeo.x = 0;
				newGeo.y = 0;
				cell.setGeometry(newGeo);
				cell.treatAsSingle = true;
				var subShape = convertMxCell2Shape(cell, layerIndex, graph, xmlDoc, geo.height, geo, true, innerId);
				delete cell.treatAsSingle;
				cell.setGeometry(geo);
				
				if (subShape != null)
				{
					gShapes.appendChild(subShape);
				}
				
				//add group children
				for (var i = 0; i < cell.getChildCount(); i++)
				{
					var child = cell.children[i];
					
					var subShape = convertMxCell2Shape(child, layerIndex, graph, xmlDoc, geo.height, geo, true);
					
					if (subShape != null)
					{
						gShapes.appendChild(subShape);
					}
				}
				
				shape.appendChild(gShapes);
				
				//restore the canvas to before group translation 
				vsdxCanvas.restore();
				
				return shape;
			}
			else if (cell.vertex)
			{
				var state = graph.view.getState(cell, true);
				var frame = getPaintFrame(state, geo);
				var shape = createShape(vsdxId, frame, layerIndex, xmlDoc, parentHeight, isChild);

				if (state != null)
				{
					applyMxCellStyle(state, shape, xmlDoc);
					swapDirectionFlips(state, shape);
					vsdxCanvas.newShape(shape, state, xmlDoc, frame);

					//Draw text first to have its shape cell elements before visio geo.
					if (state.text != null && state.text.checkBounds())
					{
						paintLabel(state);
					}
					if (state.shape != null && state.shape.checkBounds())
					{
						vsdxCanvas.save();
						state.shape.paint(vsdxCanvas);
						vsdxCanvas.restore();
					}
					
					shape.appendChild(vsdxCanvas.getShapeGeo());
					vsdxCanvas.endShape();
					shape.setAttribute("Type", vsdxCanvas.getShapeType());
				}

				return shape;
			}
			else
			{
				return createEdge(cell, layerIndex, graph, xmlDoc, parentHeight, isChild);
			}
		  }
		  finally
		  {
			cell.geometry = origGeo;	
		  }
		}
		else
		{
			return null;
		}
	};

	
	function convertMxModel2Page(graph, modelAttrib)
	{
        var xmlDoc = mxUtils.createXmlDocument();

        var root = createElt(xmlDoc, that.XMLNS, "PageContents");
        
        root.setAttributeNS('http://www.w3.org/2000/xmlns/', 'xmlns', that.XMLNS);
        root.setAttributeNS('http://www.w3.org/2000/xmlns/', "xmlns:r", that.XMLNS_R);
        root.setAttributeNS('http://www.w3.org/XML/1998/namespace', "xml:space", that.XML_SPACE);
        
        var shapes = createElt(xmlDoc, that.XMLNS, "Shapes");
        root.appendChild(shapes);

        var model = graph.model;
        
		var t = graph.view.translate;
		var s = graph.view.scale;
		var bounds = graph.getGraphBounds();

		// Moves the shapes right and down by the pages that getGraphAttributes
		// adds for negative coordinates, each axis on its own
		vsdxCanvas.shiftX = (Math.round(bounds.x / s) - t.x < 0) ? Math.ceil((t.x - bounds.x / s) /
			graph.pageFormat.width) * graph.pageFormat.width : 0;
		vsdxCanvas.shiftY = (Math.round(bounds.y / s) - t.y < 0) ? Math.ceil((t.y - bounds.y / s) /
			graph.pageFormat.height) * graph.pageFormat.height : 0;
		
		vsdxCanvas.save();
		vsdxCanvas.translate(-t.x, -t.y);
		vsdxCanvas.scale(1 / s);
		vsdxCanvas.newPage();
		
		var layers = graph.model.getChildCells(graph.model.root);

		// Top-most cells in the order of the layers and their children, as
		// Visio paints shapes in the order of the page XML (a for-in of
		// model.cells yields integer ids such as 2 or 10 first, in numeric
		// order, and the rest in the order they were added, which To Back and
		// To Front do not change). Invisible layers are not exported (see
		// collectLayers), so the LayerMember of a shape is the index of its
		// layer among the visible ones, the row of the layer section.
		for (var k = 0, layerIndex = 0; k < layers.length; k++)
		{
			if (!layers[k].visible)
			{
				continue;
			}

			var childCount = model.getChildCount(layers[k]);

			for (var j = 0; j < childCount; j++)
			{
				var cell = model.getChildAt(layers[k], j);
				var shape = convertMxCell2Shape(cell, layerIndex, graph, xmlDoc, modelAttrib.pageHeight);

				if (shape != null)
					shapes.appendChild(shape);
			}

			layerIndex++;
		}
		
        var connects = createElt(xmlDoc, that.XMLNS, "Connects");
        root.appendChild(connects);

		// Connects and glue formulas only between shapes of the page: cells of
		// invisible layers, and edges that are not painted (such as edges to a
		// cell of an invisible layer or edges in a collapsed group), are not
		// exported. An edge to a cell inside a collapsed group is glued to the
		// group, the terminal that is painted (getVisibleTerminal).
		var exported = {};
		var nodes = shapes.getElementsByTagName("Shape");

		for (var i = 0; i < nodes.length; i++)
		{
			exported[nodes[i].getAttribute("ID")] = nodes[i];
		}

		var isExported = function(cell)
		{
			return idsMap[cell.id] != null && exported[idsMap[cell.id]] != null;
		};

		// Removes the formula of BegTrigger or EndTrigger (see createEdge) of an
		// edge whose terminal is not a shape of the page
		var unglue = function(cell, name)
		{
			for (var node = exported[idsMap[cell.id]].firstChild; node != null; node = node.nextSibling)
			{
				if (node.nodeName == "Cell" && node.getAttribute("N") == name)
				{
					node.removeAttribute("F");
				}
			}
		};

		// Connection points of the shapes (see addConnectionPoint)
		var connections = {};

		// Glues the end of an exported edge to the given terminal (the one that
		// is painted): to a connection point of the terminal where the edge has
		// a constraint with a point (exitX/exitY, entryX/entryY), anywhere on
		// the terminal otherwise
		var glue = function(cell, state, source, terminal)
		{
			var name = (source) ? "Begin" : "End";
			var edge = exported[idsMap[cell.id]];
			var termId = getCellVsdxId(terminal.id);
			var termShape = exported[termId];
			var connect = createElt(xmlDoc, that.XMLNS, "Connect");
			connect.setAttribute("FromSheet", idsMap[cell.id]);
			connect.setAttribute("FromCell", name + "X");
			// visBegin or visEnd
			connect.setAttribute("FromPart", (source) ? "9" : "12");
			connect.setAttribute("ToSheet", termId);

			var termState = graph.view.getState(terminal);
			var constraint = (state != null && termState != null && model.isVertex(terminal)) ?
				graph.getConnectionConstraint(state, termState, source) : null;
			var index = (constraint != null && constraint.point != null) ?
				addConnectionPoint(termShape, getPagePoint(edge, getCellValue(edge, name + "X"),
					getCellValue(edge, name + "Y"))) : null;

			if (index != null)
			{
				var f = "PAR(PNT(Sheet." + termId + "!Connections.X" + index +
					",Sheet." + termId + "!Connections.Y" + index + "))";
				setCellFormula(edge, name + "X", f);
				setCellFormula(edge, name + "Y", f);
				connect.setAttribute("ToCell", "Connections.X" + index);
				// visConnectionPoint + the row of the point
				connect.setAttribute("ToPart", 100 + index - 1);
			}
			else
			{
				connect.setAttribute("ToCell", "PinX");
				// visWholeShape (dynamic glue)
				connect.setAttribute("ToPart", "3");
			}

			connects.appendChild(connect);
			addObjTypes(edge, termShape, model.isVertex(terminal));
		};

		// Flags of the ObjType cell (Miscellaneous section) by shape ID: Visio
		// moves a glued end only with a shape that it counts as placeable.
		// With ObjType 0 (Visio decides) a shape at the top of the page is
		// placeable, but in Visio (6 December 2026) connectors glued to members
		// of a group or to a group did not follow them. As in Visio's own
		// files, a glued member and a glued group are placeable (1,
		// visLOFlagsPlacable), and every group above a glued member or a glued
		// connector contains placeable or routable shapes (8,
		// visLOFlagsPNRGroup), 9 for both. This includes the groups that the
		// canvas makes of one vertex (parts in other colors) and the group
		// around an edge with labels. Shapes at the top of the page that are
		// not groups keep 0, as before, and so do connectors that an edge is
		// glued to: they keep 2 (visLOFlagsRoutable) of their master, Dynamic
		// connector. (From hediet/vscode-drawio#575.)
		var objTypes = {};

		var addObjType = function(shape, flag)
		{
			var id = shape.getAttribute("ID");
			var entry = objTypes[id];

			if (entry == null)
			{
				entry = {shape: shape, flags: 0};
				objTypes[id] = entry;
			}

			entry.flags |= flag;
		};

		var addObjTypes = function(edge, termShape, vertex)
		{
			if (vertex && (getParentShape(termShape) != null || termShape.getAttribute("Type") == "Group"))
			{
				addObjType(termShape, 1);
			}

			var shapes = [edge, termShape];

			for (var i = 0; i < shapes.length; i++)
			{
				for (var p = getParentShape(shapes[i]); p != null; p = getParentShape(p))
				{
					addObjType(p, 8);
				}
			}
		};

		// Adds a connection point at the given point of the page to the given
		// shape, once for the points of all edges that end there, and returns
		// its row (from 1, Connections.X1 is the first row). The point is a
		// fraction of the width and the height of the shape, so that it moves
		// with the shape when Visio resizes it.
		var addConnectionPoint = function(shape, pt)
		{
			var lp = getLocalPoint(shape, pt.x, pt.y);
			var w = getCellValue(shape, "Width"), h = getCellValue(shape, "Height");
			var fx = (Math.abs(w) > 1e-9) ? that.formatFactor(lp.x / w) : null;
			var fy = (Math.abs(h) > 1e-9) ? that.formatFactor(lp.y / h) : null;
			var id = shape.getAttribute("ID");
			var key = ((fx != null) ? fx : lp.x.toFixed(6)) + "," + ((fy != null) ? fy : lp.y.toFixed(6));
			var entry = connections[id];

			if (entry == null)
			{
				entry = {keys: {}, count: 0, section: createElt(xmlDoc, that.XMLNS, "Section")};
				entry.section.setAttribute("N", "Connection");
				connections[id] = entry;

				// Before the text, the data and the children of the shape
				var before = null;

				for (var node = shape.firstChild; node != null && before == null; node = node.nextSibling)
				{
					if (/^(Text|Data[123]|ForeignData|Shapes)$/.test(node.nodeName))
					{
						before = node;
					}
				}

				shape.insertBefore(entry.section, before);
			}

			if (entry.keys[key] == null)
			{
				var row = createElt(xmlDoc, that.XMLNS, "Row");
				row.setAttribute("IX", entry.count);
				row.appendChild(createCellElem("X", lp.x, xmlDoc, (fx != null) ? "Width*" + fx : null));
				row.appendChild(createCellElem("Y", lp.y, xmlDoc, (fy != null) ? "Height*" + fy : null));
				entry.section.appendChild(row);
				entry.keys[key] = ++entry.count;
			}

			return entry.keys[key];
		};

        //Second pass to add edges (connections)
		for (var id in model.cells) 
		{
			var cell = model.cells[id];

			if (cell.edge && isExported(cell))
			{
				var state = graph.view.getState(cell);
				var source = graph.view.getVisibleTerminal(cell, true);
				var target = graph.view.getVisibleTerminal(cell, false);

				if (source && isExported(source))
				{
					glue(cell, state, true, source);
				}
				else if (source)
				{
					unglue(cell, "BegTrigger");
				}
				
				if (target && isExported(target))
				{
					glue(cell, state, false, target);
				}
				else if (target)
				{
					unglue(cell, "EndTrigger");
				}
			}
		}

		for (var id in objTypes)
		{
			setCell(objTypes[id].shape, "ObjType", objTypes[id].flags, xmlDoc);
		}

		xmlDoc.appendChild(root);

		vsdxCanvas.restore();

		return xmlDoc;
	};

	function writeXmlDoc2Zip(zip, name, xmlDoc, noHeader)
	{
		zip.file(name, (noHeader? "" : "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>") + mxUtils.getXml(xmlDoc, '\n'));
	};
	
	function addPagesXML(zip, pages) 
	{
		var pagesXmlDoc = mxUtils.createXmlDocument();
		var pagesRelsXmlDoc = mxUtils.createXmlDocument();
	
		var pagesRoot = createElt(pagesXmlDoc, that.XMLNS, "Pages");
		pagesRoot.setAttributeNS('http://www.w3.org/2000/xmlns/', 'xmlns', that.XMLNS);
		pagesRoot.setAttributeNS('http://www.w3.org/2000/xmlns/', "xmlns:r", that.XMLNS_R);
		pagesRoot.setAttributeNS('http://www.w3.org/XML/1998/namespace', "xml:space", that.XML_SPACE);

		var pagesRelsRoot = createElt(pagesRelsXmlDoc, that.RELS_XMLNS, "Relationships");
		
		for (var i = 1; i <= pages.length; i++) 
		{
			var page = pages[i - 1];
			var name = page.name;
			var pageName = "page" + i + ".xml";
			
			var pageE = createElt(pagesXmlDoc, that.XMLNS, "Page");
			pageE.setAttribute("ID", i-1);
			pageE.setAttribute("NameU", name);
			pageE.setAttribute("Name", name);
		
			var pageSheet = createElt(pagesXmlDoc, that.XMLNS, "PageSheet");
			var modelAttr = page.modelAttrib;
			
			pageSheet.appendChild(createCellElemScaled("PageWidth", modelAttr['pageWidth'], pagesXmlDoc));
			pageSheet.appendChild(createCellElemScaled("PageHeight", modelAttr['pageHeight'], pagesXmlDoc));
			pageSheet.appendChild(createCellElem("PageScale", modelAttr['pageScale'], pagesXmlDoc));
			pageSheet.appendChild(createCellElem("DrawingScale", 1, pagesXmlDoc));
		
			var relE = createElt(pagesXmlDoc, that.XMLNS,"Rel");
			relE.setAttributeNS(that.XMLNS_R, "r:id", "rId" + i);

			//Add Layers
			var layerSec = createElt(pagesXmlDoc, that.XMLNS, "Section");
			layerSec.setAttribute("N", "Layer");

			var layers = page.layers;
			
			for (var k = 0; k < layers.length; k++)
			{
				var layerRow = createElt(pagesXmlDoc, that.XMLNS, "Row");
				layerRow.setAttribute("IX", k + "");
	
				layerSec.appendChild(layerRow)
				
				layerRow.appendChild(createCellElem("Name", layers[k].name, pagesXmlDoc));
				layerRow.appendChild(createCellElem("Color", '255', pagesXmlDoc));
				layerRow.appendChild(createCellElem("Status", '0', pagesXmlDoc));
				layerRow.appendChild(createCellElem("Visible", layers[k].visible? '1' : '0', pagesXmlDoc));
				layerRow.appendChild(createCellElem("Print", '1', pagesXmlDoc));
				layerRow.appendChild(createCellElem("Active", '0', pagesXmlDoc));
				layerRow.appendChild(createCellElem("Lock", layers[k].locked? '1' : '0', pagesXmlDoc));
				layerRow.appendChild(createCellElem("Snap", '1', pagesXmlDoc));
				layerRow.appendChild(createCellElem("Glue", '1', pagesXmlDoc));
				layerRow.appendChild(createCellElem("NameUniv", layers[k].name, pagesXmlDoc));
				layerRow.appendChild(createCellElem("ColorTrans", '0', pagesXmlDoc));
			}
			
			pageSheet.appendChild(layerSec);
			
			pageE.appendChild(pageSheet);
			pageE.appendChild(relE);
			pagesRoot.appendChild(pageE);
			
			var relationship = createElt(pagesRelsXmlDoc, that.RELS_XMLNS, "Relationship");
			relationship.setAttribute("Id", "rId" + i);
			relationship.setAttribute("Type", that.PAGES_TYPE);
			relationship.setAttribute("Target", pageName);
			pagesRelsRoot.appendChild(relationship);
			
			//write the page docs and their relationships
			writeXmlDoc2Zip(zip, that.VISIO_PAGES + pageName, page.xmlDoc);
			addImagesRels(zip, i, page.images);
		}
		
		pagesXmlDoc.appendChild(pagesRoot);
		pagesRelsXmlDoc.appendChild(pagesRelsRoot);
		writeXmlDoc2Zip(zip, that.VISIO_PAGES + "pages.xml", pagesXmlDoc);
		writeXmlDoc2Zip(zip, that.VISIO_PAGES + "_rels/pages.xml.rels", pagesRelsXmlDoc);
	}

	function addImagesRels(zip, pIndex, imgs)
	{
		//create a new page rels file
		var fId = that.VISIO_PAGES_RELS + "page" + pIndex + ".xml.rels";
		var pageRelDoc = mxUtils.createXmlDocument();

		var relationships = createElt(pageRelDoc, that.RELS_XMLNS, "Relationships");

		//Add master relationship (rId1)
		var relationship = createElt(pageRelDoc, that.RELS_XMLNS, "Relationship");
        relationship.setAttribute("Type", "http://schemas.microsoft.com/visio/2010/relationships/master");
        relationship.setAttribute("Id", "rId1");
        relationship.setAttribute("Target", "../masters/master1.xml");
        relationships.appendChild(relationship);

		//create rels of image files
		if (imgs.length > 0)
		{
    		for (var i = 0; i < imgs.length; i++)
			{
    			// Images that could not be loaded are not in the file
    			if (imgs[i].failed)
    			{
    				continue;
    			}

    			var relationship = createElt(pageRelDoc, that.RELS_XMLNS, "Relationship");
    	        relationship.setAttribute("Type", that.XMLNS_R + "/image");
    	        relationship.setAttribute("Id", "rId" + (i+2));
    	        relationship.setAttribute("Target", "../media/" + imgs[i].name);
    	        
    	        relationships.appendChild(relationship);
			}
    	}
		pageRelDoc.appendChild(relationships);
    	writeXmlDoc2Zip(zip, fId, pageRelDoc);
	};
	/**
	 * 
	 * Convert current Editor UI pages into a vdsx file
	 * @return true if successful, false otherwise 
	 */
	this.exportCurrentDiagrams = function (currentPageOnly)
	{
		// Editors without a spinner, such as embedded editors, export as well
		var spinner = (editorUi.spinner != null) ? editorUi.spinner :
			{spin: function() { return true; }, stop: function() {}};

		try 
		{
			if (spinner.spin(document.body, mxResources.get('exporting')))
			{
				var zip = new JSZip();
			    
				//init class global variables
				vsdxCanvas.init(zip, createVsdxId);
				idsMap = {};
				idsCounter = 1;
				
				// Exported pages in the order of the file
				var pages = [];
				
				function collectLayers(graph)
				{
					var layers = graph.model.getChildCells(graph.model.root);
					var result = [];
					
					for (var k = 0; k < layers.length; k++)
					{
						//KNOWN We don't export invisible layers, we may support it later but we need to have a full cell state for invisible cells
						if (layers[k].visible)
						{
							result.push({
								name: layers[k].value || 'Background',
								visible: layers[k].visible,
								locked: layers[k].style && layers[k].style.indexOf('locked=1') >= 0 
							});
						}
					}
					
					return result;
				};
				
				// Lowercase names of the pages and the next number to try for a
				// name, so that many pages with the same name are added in linear
				// time (no prototype, as a page can be named __proto__)
				var usedNames = Object.create(null);
				var nextNumbers = Object.create(null);
				
				function addPage(name, graph)
				{
					// Visio needs unique page names. The numbers before the next
					// number of a name are used, as names are never removed.
					name = name || mxResources.get('pageWithNumber', [pages.length + 1]);
					var key = name.toLowerCase();
					var unique = name;
					
					if (usedNames[key])
					{
						var n = nextNumbers[key] || 2;
						
						while (usedNames[key + ' (' + n + ')'])
						{
							n++;
						}
						
						unique = name + ' (' + n + ')';
						nextNumbers[key] = n + 1;
					}
					
					usedNames[unique.toLowerCase()] = true;
					
					var modelAttrib = getGraphAttributes(graph);
					var xmlDoc = convertMxModel2Page(graph, modelAttrib);
					
					pages.push({name: unique, xmlDoc: xmlDoc, layers: collectLayers(graph),
						modelAttrib: modelAttrib, images: vsdxCanvas.images});
				};
				
				if (editorUi.pages != null) 
				{
					function exportPage(page)
					{
						addPage(page.getName(), editorUi.editor.graph);
					};
					
					var selectedCells = editorUi.editor.graph.getSelectionCells();
					var currentPage = editorUi.currentPage;
					
					if (currentPageOnly)
					{
						exportPage(currentPage);
					}
					else
					{
						for (var i=0; i < editorUi.pages.length; i++)
						{
							var page = editorUi.pages[i];
							
							if (editorUi.currentPage != page)
							{
								editorUi.selectPage(page, true);
							}
							
							exportPage(page);
						}
						
						if (currentPage != editorUi.currentPage)
						{
							editorUi.selectPage(currentPage, true);
						}
						
						editorUi.editor.graph.setSelectionCells(selectedCells);
					}
				}
				else
				{
					addPage("Page1", editorUi.editor.graph);
				}
				
				createVsdxSkeleton(zip, pages.length);

				var createZipFile = function() 
				{
					try
					{
						// Writes the pages and their relationships after loading,
						// as names and types of images from URLs come from the
						// responses
						addPagesXML(zip, pages);
					}
					catch (e)
					{
						console.log(e);
						spinner.stop();
						editorUi.handleError(e);
						
						return;
					}
					
					zip.generateAsync({type:"base64"}).then(
						function(content) 
						{
							spinner.stop();
							var basename = editorUi.getBaseFilename();
						    editorUi.saveData(basename + ".vsdx", 'vsdx', content,
						    	'application/vnd.visio2013', true);
						}
					);
				};
				
				if (vsdxCanvas.filesLoading > 0)
				{
					// wait until all media files are loaded
					vsdxCanvas.onFilesLoaded = createZipFile;
				}
				else
				{
					createZipFile();
				}
			}
			
			return true;
		}
		catch(e) 
		{
			console.log(e);
			spinner.stop();
			return false;
		}
	};	
}

VsdxExport.prototype.CONVERSION_FACTOR = 40 * 2.54; //screenCoordinatesPerCm (40) x CENTIMETERS_PER_INCHES (2.54)

/**
 * A connector's path stretches on an axis only where its span there is at
 * least 1 / MAX_STRETCH of the extent of the path (see isStretchable).
 */
VsdxExport.MAX_STRETCH = 10;

/**
 * A path stretches with its connector on the given axis ("x" or "y") only
 * where the span of the connector (Width or Height, from the first to the
 * last of the points) is not 0 and is at least 1 / MAX_STRETCH of the
 * extent of the path on that axis, with the given extra point (the anchor of
 * the label of the edge) if there is one: as factors of a tiny span, the
 * points of a path that goes far off it would move many times as far as an
 * end that Visio moves (a bend 100 px off a span of 1 px moves 100 inches
 * for each inch). Tolerances: 1e-6 px for a span of 0, 1e-6 px at the limit.
 */
VsdxExport.prototype.isStretchable = function(points, axis, extra)
{
	var span = Math.abs(points[points.length - 1][axis] - points[0][axis]);
	var min = (extra != null) ? extra[axis] : points[0][axis], max = min;

	for (var i = 0; i < points.length; i++)
	{
		min = Math.min(min, points[i][axis]);
		max = Math.max(max, points[i][axis]);
	}

	return span > 1e-6 && span * VsdxExport.MAX_STRETCH >= max - min - 1e-6;
};

/**
 * At most this many px between the lines of a curve that is written as lines
 * and the curve (see getCurvePoints).
 */
VsdxExport.CURVE_TOLERANCE = 0.5;

/**
 * Returns the given factor for a formula such as Width*0.25, with at most ten
 * decimals and without an exponent, which formulas do not take.
 */
VsdxExport.prototype.formatFactor = function(value)
{
	var result = (Math.round(value * 1e10) / 1e10).toFixed(10).replace(/\.?0+$/, '');

	return (result == '-0') ? '0' : result;
};
VsdxExport.prototype.PAGES_TYPE = "http://schemas.microsoft.com/visio/2010/relationships/page";
VsdxExport.prototype.RELS_XMLNS = "http://schemas.openxmlformats.org/package/2006/relationships";
VsdxExport.prototype.XML_SPACE = "preserve";
VsdxExport.prototype.XMLNS_R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
VsdxExport.prototype.XMLNS = "http://schemas.microsoft.com/office/visio/2012/main";
VsdxExport.prototype.VISIO_PAGES = "visio/pages/";
VsdxExport.prototype.PREFEX = "com/mxgraph/io/vsdx/resources/export/";
VsdxExport.prototype.VSDX_ENC = "ISO-8859-1";
VsdxExport.prototype.PART_NAME = "PartName";
VsdxExport.prototype.CONTENT_TYPES_XML = "[Content_Types].xml";
VsdxExport.prototype.VISIO_PAGES_RELS = "visio/pages/_rels/";
VsdxExport.prototype.ARROWS_MAP = {
	"none|1": 0, "none|0": 0, "open|1": 1, "open|0": 1, "block|1": 4, "block|0": 14, "classic|1": 5, "classic|0": 17,
	"oval|1": 10, "oval|0": 20, "diamond|1": 22, "diamond|0": 22, "blockThin|1": 2, "blockThin|0": 15, "dash|1": 23, "dash|0": 23,
	"ERone|1": 24, "ERone|0": 24, "ERmandOne|1": 25, "ERmandOne|0": 25, "ERmany|1": 27, "ERmany|0": 27, "ERoneToMany|1": 28, "ERoneToMany|0": 28,
	"ERzeroToMany|1": 29, "ERzeroToMany|0": 29, "ERzeroToOne|1": 30, "ERzeroToOne|0": 30, "openAsync|1": 9, "openAsync|0": 9,
	// The arrowheads of Visio that look the closest (it has no filled
	// diamond, 11 is a filled square, 23 a slash)
	"classicThin|1": 8, "classicThin|0": 19, "openThin|1": 12, "openThin|0": 12, "diamondThin|1": 22, "diamondThin|0": 22,
	"async|1": 9, "async|0": 9, "circle|1": 10, "circle|0": 20, "circlePlus|1": 10, "circlePlus|0": 20,
	"box|1": 11, "box|0": 21, "cross|1": 23, "cross|0": 23, "halfCircle|1": 20, "halfCircle|0": 20,
	"doubleBlock|1": 39, "doubleBlock|0": 40
};

/**
 * LinePattern of Visio for the dash patterns of the Format panel (dashPattern,
 * the default dashed is 9).
 */
VsdxExport.prototype.DASH_PATTERNS = {
	"8 8": 2, "12 12": 16, "8 4 1 4": 4, "1 1": 10, "1 2": 3, "1 4": 17
};

