// SpotiTrac design library: tokens, fonts and builders shared by assets.js and pages.js.
// Run after assets.gen.js (node gen-assets.js makes it):
//
//   node ~/Desktop/projects/figma-agent-bridge-master/run.js assets.gen.js lib.js assets.js --out exports
//   node ~/Desktop/projects/figma-agent-bridge-master/run.js assets.gen.js lib.js pages.js  --out exports
//
// The look is the New York subway, cleaned up: Helvetica signage on ink panels, line bullets in the
// real line colours, MetroCard yellow for the one main action, and calm paper surfaces for reading.
// Colours, radii and spacing are published as Figma variables in a "SpotiTrac" collection.

var PAGE_ASSETS = 'Assets';
var PAGE_PAGES = 'Pages';

// token: [hex, group, what it is for]
var COLORS = {
  'ink':          ['#141414', 'Neutrals', 'Text, signage panels, dark cards.'],
  'black':        ['#0A0A0A', 'Neutrals', 'Toolbar and full-bleed dark screens.'],
  'graphite':     ['#262626', 'Neutrals', 'Raised surfaces on ink: rows, icon buttons.'],
  'concrete':     ['#66635D', 'Neutrals', 'Secondary text on light surfaces.'],
  'steel':        ['#A19D95', 'Neutrals', 'Placeholders, disabled text, secondary text on ink.'],
  'rule':         ['#DFDBD2', 'Neutrals', 'Borders and dividers on paper and white.'],
  'tile':         ['#EEEBE4', 'Neutrals', 'Quiet fills: hover rows, icon tiles, inactive chips.'],
  'paper':        ['#F7F5F0', 'Neutrals', 'App background, the station wall at rest.'],
  'white':        ['#FFFFFF', 'Neutrals', 'Cards, inputs, tickets, text on ink.'],
  'metro-yellow': ['#FCCC0A', 'Brand', 'MetroCard, the main action on a screen, highlights.'],
  'gold':         ['#E3B400', 'Brand', 'Hover of metro-yellow.'],
  'cream':        ['#FFF6D1', 'Brand', 'Yellow tint: hover and selected surfaces.'],
  'express-blue': ['#0039A6', 'Lines', 'A C E. Links, focus ring, selected states, toggles.'],
  'line-blue':    ['#1E90D6', 'Lines', 'MetroCard stripe, info accents.'],
  'line-orange':  ['#FF6319', 'Lines', 'B D F M. MetroCard stripe, accents.'],
  'line-purple':  ['#B933AD', 'Lines', '7. Journal counts, the rider avatar.'],
  'line-red':     ['#EE352E', 'Lines', '1 2 3. Errors and destructive actions only.'],
  'line-green':   ['#00933C', 'Lines', '4 5 6. Success.'],
  'spotify':      ['#1ED760', 'Lines', 'Spotify actions only: connect, continue with Spotify.']
};
var C = {};
Object.keys(COLORS).forEach(function (k) { C[k] = COLORS[k][0]; });
// Fills light enough that text on them must be ink.
var LIGHT = { 'metro-yellow': 1, 'gold': 1, 'cream': 1, 'spotify': 1, 'tile': 1, 'paper': 1, 'white': 1, 'rule': 1 };

// name: [family, style, size, lineHeight, letterSpacing px, use]
var TYPE = {
  'Display/Hero':  ['Inter', 'Black', 88, 88, -2.5, 'Splash headline'],
  'Display/XL':    ['Inter', 'Black', 56, 60, -1.5, 'Page titles, auth headlines'],
  'Display/L':     ['Inter', 'Extra Bold', 40, 44, -1, 'Big numbers: stats, ride pass title'],
  'Heading/H1':    ['Inter', 'Bold', 32, 40, -0.6, 'Section titles, greetings'],
  'Heading/H2':    ['Inter', 'Bold', 24, 32, -0.3, 'Card and panel titles'],
  'Heading/H3':    ['Inter', 'Semi Bold', 18, 26, -0.1, 'Playlist and song names in cards'],
  'Sign/Large':    ['Helvetica Neue', 'Bold', 40, 44, -0.5, 'Station signs'],
  'Sign/Label':    ['Helvetica Neue', 'Bold', 16, 20, 0.2, 'Button labels, line bullets'],
  'Body/L':        ['Inter', 'Regular', 18, 28, -0.1, 'Intro text under titles'],
  'Body/M':        ['Inter', 'Regular', 16, 24, 0, 'Default text, inputs'],
  'Body/Strong':   ['Inter', 'Semi Bold', 16, 24, 0, 'Row titles, emphasis'],
  'Body/S':        ['Inter', 'Regular', 14, 20, 0, 'Journal entries, settings help, menus'],
  'Caption':       ['Inter', 'Medium', 13, 18, 0, 'Meta lines: song counts, artists'],
  'Micro':         ['Inter', 'Medium', 12, 16, 0, 'Timestamps. Smallest size in the system.'],
  'Overline':      ['Inter', 'Bold', 12, 16, 1.2, 'Uppercase labels: EMAIL, TOP PLAYLIST']
};

var RADII = [['none', 0], ['xs', 4], ['sm', 8], ['md', 12], ['lg', 16], ['xl', 24], ['pill', 999]];
var SPACE = [4, 8, 12, 16, 24, 32, 48, 64];
var MOTION = [
  ['Hover', 'While hovering · instant', 'Buttons, cards, icon buttons'],
  ['Press / select', 'Smart animate · ease out · 0.2 s', 'Playlist card select, Write'],
  ['Screen change', 'Smart animate · ease in and out · 0.45 s', 'Ticket to station to home'],
  ['Ticket swap', 'Slide in · ease out · 0.4 s', 'Login <> Sign up'],
  ['Menu open', 'Dissolve · ease out · 0.15 s', 'Toolbar menus'],
  ['Arrival', 'After 1.6 s · smart animate · 0.6 s', 'Connecting to Spotify -> Home'],
  ['Train', 'After 0.35 s · smart animate linear · loops', 'Video flipbook on the splash']
];

// Layout: desktop screens are 1440 x 1024. Signed-in screens use a 1200 container.
var W = 1440, H = 1024, TOOLBAR_H = 72, CONTAINER_X = 120, CONTAINER_W = 1200, SIDEBAR_W = 320, GUTTER = 40;
var MAIN_X = CONTAINER_X + SIDEBAR_W + GUTTER, MAIN_W = CONTAINER_W - SIDEBAR_W - GUTTER;

// Made-up sample content for the screens. Nothing here is a real account.
var USER = { name: 'trackrider', playlists: 12, entries: 48, songs: 23, streak: 9, top: 'Late Night Commute', topEntries: 17 };
var PLAYLISTS = [
  ['Late Night Commute', 24, 'line-blue', 'L'],
  ['Spring Playlist', 31, 'line-orange', 'S'],
  ['Express to Focus', 18, 'express-blue', 'E'],
  ['Saturday Platform', 40, 'line-purple', 'P'],
  ['Last Stop Slowdowns', 15, 'line-green', 'Z'],
  ['Gold Line Hits', 27, 'metro-yellow', 'G']
];
var SONGS = [
  ['Downtown Local', 'The Transfers', 'line-blue', 'D', 3, '3:41'],
  ['Mind the Gap', 'Signal Problems', 'line-orange', 'M', 7, '2:58'],
  ['Third Rail', 'Platform 9', 'line-purple', '3', 2, '4:12'],
  ['Express Skip', 'Rush Hour Club', 'express-blue', 'X', 5, '3:05']
];
var ENTRIES = [
  ['Played this the whole ride home. The bridge part hits right as the train comes out of the tunnel.', 'Nov 28, 2026 · 11:42 PM'],
  ['Still my favourite on the playlist.', 'Nov 30, 2026 · 8:15 AM']
];

var V = {};
var FONTS_OK = {};

async function loadFonts() {
  var want = [['Inter', ['Regular', 'Medium', 'Semi Bold', 'Bold', 'Extra Bold', 'Black']],
    ['Helvetica Neue', ['Regular', 'Medium', 'Bold']]];
  for (var i = 0; i < want.length; i++) {
    for (var j = 0; j < want[i][1].length; j++) {
      var f = { family: want[i][0], style: want[i][1][j] };
      try { await figma.loadFontAsync(f); FONTS_OK[f.family + '/' + f.style] = true; }
      catch (e) { log('Missing font ' + f.family + ' ' + f.style + ', using Inter Bold.'); }
    }
  }
}
function fontName(family, style) {
  if (FONTS_OK[family + '/' + style]) return { family: family, style: style };
  return { family: 'Inter', style: 'Bold' };
}

// One "SpotiTrac" collection, grouped like color/brand/metro-yellow. Reused by name on re-runs;
// variables that are no longer tokens are removed.
async function ensureVariables() {
  var cols = await figma.variables.getLocalVariableCollectionsAsync();
  var col = cols.filter(function (c) { return c.name === 'SpotiTrac'; })[0];
  if (!col) col = figma.variables.createVariableCollection('SpotiTrac');
  var mode = col.modes[0].modeId;
  var existing = (await figma.variables.getLocalVariablesAsync('COLOR')).filter(function (v) { return v.variableCollectionId === col.id; });
  var keep = {};
  Object.keys(COLORS).forEach(function (k) {
    var full = 'color/' + COLORS[k][1].toLowerCase() + '/' + k;
    keep[full] = true;
    var v = existing.filter(function (x) { return x.name === full; })[0];
    if (!v) v = figma.variables.createVariable(full, col, 'COLOR');
    v.setValueForMode(mode, h.hex(COLORS[k][0]));
    v.description = COLORS[k][2];
    V[k] = v;
  });
  var nums = (await figma.variables.getLocalVariablesAsync('FLOAT')).filter(function (v) { return v.variableCollectionId === col.id; });
  function num(name, value) {
    keep[name] = true;
    var v = nums.filter(function (x) { return x.name === name; })[0];
    if (!v) v = figma.variables.createVariable(name, col, 'FLOAT');
    v.setValueForMode(mode, value);
  }
  RADII.forEach(function (r) { num('radius/' + r[0], r[1]); });
  SPACE.forEach(function (s) { num('space/' + s, s); });
  existing.concat(nums).forEach(function (v) { if (!keep[v.name]) v.remove(); });
  return Object.keys(V).length;
}

var STYLES = {};
async function ensureTextStyles() {
  var have = await figma.getLocalTextStylesAsync();
  Object.keys(TYPE).forEach(function (name) {
    var t = TYPE[name];
    var s = have.filter(function (x) { return x.name === name; })[0];
    if (!s) s = figma.createTextStyle();
    s.name = name;
    s.fontName = fontName(t[0], t[1]);
    s.fontSize = t[2];
    s.lineHeight = { value: t[3], unit: 'PIXELS' };
    s.letterSpacing = { value: t[4], unit: 'PIXELS' };
    s.description = t[5];
    STYLES[name] = s;
  });
  have.forEach(function (s) { if (!TYPE[s.name]) s.remove(); });
}

async function setup() {
  await loadFonts();
  await ensureVariables();
  await ensureTextStyles();
}

// A paint bound to a colour token.
function fill(token, opacity) {
  if (!C[token]) throw new Error('Unknown colour token ' + token);
  var p = { type: 'SOLID', color: h.hex(C[token]), opacity: opacity === undefined ? 1 : opacity };
  // Figma forces a variable-bound paint to opacity 1, so translucent fills keep the plain hex.
  if (!V[token] || p.opacity < 1) return [p];
  return [figma.variables.setBoundVariableForPaint(p, 'color', V[token])];
}

// Elevation. 1: resting cards. 2: menus, toasts, tickets. 3: hero objects (MetroCard hover).
function shadow(node, level) {
  var e = {
    1: [[0, 1, 2, 0.06], [0, 2, 8, 0.04]],
    2: [[0, 2, 4, 0.06], [0, 12, 32, 0.12]],
    3: [[0, 4, 8, 0.08], [0, 24, 48, 0.2]]
  }[level || 1];
  node.effects = e.map(function (s) {
    return { type: 'DROP_SHADOW', color: { r: 0.08, g: 0.07, b: 0.05, a: s[3] }, offset: { x: s[0], y: s[1] }, radius: s[2], spread: 0, visible: true, blendMode: 'NORMAL' };
  });
  return node;
}

// Text in a named style (TYPE). o: color, w (wraps), align, name, opacity, size/weight/lh to override.
async function tx(str, styleName, o) {
  o = o || {};
  var t = figma.createText();
  var st = TYPE[styleName];
  if (!st) throw new Error('Unknown text style ' + styleName);
  t.fontName = fontName(st[0], st[1]);
  t.characters = String(str);
  if (STYLES[styleName] && !o.size && !o.weight && !o.lh) await t.setTextStyleIdAsync(STYLES[styleName].id);
  else {
    t.fontSize = o.size || st[2];
    if (o.weight) t.fontName = fontName(o.family || st[0], o.weight);
    t.lineHeight = { value: o.lh || Math.round((o.size || st[2]) * st[3] / st[2]), unit: 'PIXELS' };
    t.letterSpacing = { value: st[4], unit: 'PIXELS' };
  }
  t.fills = fill(o.color || 'ink', o.opacity);
  if (o.align) t.textAlignHorizontal = o.align;
  if (o.w) { t.textAutoResize = 'HEIGHT'; t.resize(o.w, t.height); }
  t.name = o.name || String(str).slice(0, 40);
  if (o.parent) o.parent.appendChild(t);
  if (o.x !== undefined) t.x = o.x;
  if (o.y !== undefined) t.y = o.y;
  return t;
}

// A plain frame at a fixed spot. o: name, x, y, w, h, fill, opacity, radius, stroke, strokeWeight, dashed, clip.
function rect(parent, o) {
  var f = o.component ? figma.createComponent() : figma.createFrame();
  f.name = o.name || 'Rect';
  f.resize(o.w, o.h);
  f.x = o.x || 0; f.y = o.y || 0;
  f.fills = o.fill ? fill(o.fill, o.opacity) : [];
  if (o.stroke) { f.strokes = fill(o.stroke); f.strokeWeight = o.strokeWeight || 1; f.strokeAlign = o.strokeAlign || 'INSIDE'; if (o.dashed) f.dashPattern = o.dashed; }
  f.cornerRadius = o.radius || 0;
  f.clipsContent = o.clip === true;
  if (parent) parent.appendChild(f);
  return f;
}

// An auto-layout frame (or component). o: dir 'H'|'V', gap, pad [t,r,b,l]|n, align, justify, fill, radius, w, h, wrap.
function stack(parent, o) {
  var n = o.component ? figma.createComponent() : figma.createFrame();
  n.name = o.name || 'Stack';
  n.layoutMode = o.dir === 'V' ? 'VERTICAL' : 'HORIZONTAL';
  n.primaryAxisSizingMode = 'AUTO';
  n.counterAxisSizingMode = 'AUTO';
  n.itemSpacing = o.gap || 0;
  var p = o.pad === undefined ? [0, 0, 0, 0] : (typeof o.pad === 'number' ? [o.pad, o.pad, o.pad, o.pad] : o.pad);
  n.paddingTop = p[0]; n.paddingRight = p[1]; n.paddingBottom = p[2]; n.paddingLeft = p[3];
  n.primaryAxisAlignItems = o.justify || 'MIN';
  n.counterAxisAlignItems = o.align || 'MIN';
  n.fills = o.fill ? fill(o.fill, o.opacity) : [];
  if (o.stroke) { n.strokes = fill(o.stroke); n.strokeWeight = o.strokeWeight || 1; n.strokeAlign = 'INSIDE'; }
  n.cornerRadius = o.radius || 0;
  n.clipsContent = o.clip === true;
  if (o.wrap) n.layoutWrap = 'WRAP';
  if (o.w || o.h) {
    var horiz = n.layoutMode === 'HORIZONTAL';
    if (o.w) { if (horiz) n.primaryAxisSizingMode = 'FIXED'; else n.counterAxisSizingMode = 'FIXED'; }
    if (o.h) { if (horiz) n.counterAxisSizingMode = 'FIXED'; else n.primaryAxisSizingMode = 'FIXED'; }
    n.resize(o.w || n.width, o.h || n.height);
  }
  if (parent) parent.appendChild(n);
  if (o.x !== undefined) n.x = o.x;
  if (o.y !== undefined) n.y = o.y;
  return n;
}
// Makes a child stretch across its auto-layout parent.
function stretch(node) { node.layoutSizingHorizontal = 'FILL'; return node; }
function grow(node) { node.layoutGrow = 1; return node; }
// A 1 px divider that fills its auto-layout parent. dashed: the ticket perforation.
function divider(parent, token, dashed) {
  var d = rect(parent, { name: dashed ? 'perforation' : 'divider', w: 10, h: dashed ? 2 : 1 });
  if (dashed) { d.fills = []; d.strokes = fill(token || 'rule'); d.strokeWeight = 2; d.strokeTopWeight = 2; d.strokeBottomWeight = 0; d.strokeLeftWeight = 0; d.strokeRightWeight = 0; d.dashPattern = [6, 6]; }
  else d.fills = fill(token || 'rule');
  stretch(d);
  return d;
}

// One of the app's SVGs, scaled to width w (keeps its ratio).
function art(name, w, parent) {
  if (!SVG[name]) throw new Error('No SVG named ' + name);
  var n = figma.createNodeFromSvg(SVG[name]);
  n.name = name;
  if (w) n.rescale(w / n.width);
  if (parent) parent.appendChild(n);
  return n;
}
// The wordmark in ink, for light grounds (the SVG is white).
function inkWordmark(w, parent) {
  var n = art('ToolbarLogo', w, parent);
  function white(p) { return p.length && p[0].type === 'SOLID' && p[0].color.r > 0.95 && p[0].color.g > 0.95 && p[0].color.b > 0.95; }
  n.findAll(function (x) { return x.type === 'VECTOR'; }).forEach(function (x) {
    if (white(x.fills)) x.fills = fill('ink');
    if (white(x.strokes)) x.strokes = fill('ink');
  });
  n.name = 'wordmark (ink)';
  return n;
}

// Icons: one 24 grid, 2 px strokes, square ends and mitred corners, like the signage arrows.
function svg24(body) { return '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter">' + body + '</svg>'; }
var ICON_SVG = {
  'arrow-right': svg24('<path d="M4 12H19M13 6L19 12L13 18"/>'),
  'arrow-left': svg24('<path d="M20 12H5M11 6L5 12L11 18"/>'),
  'arrow-up-right': svg24('<path d="M7 17L17 7M8 7H17V16"/>'),
  'arrow-down-right': svg24('<path d="M7 7L17 17M17 8V17H8"/>'),
  'arrow-down-left': svg24('<path d="M17 7L7 17M7 8V17H16"/>'),
  'chevron-right': svg24('<path d="M9 5L16 12L9 19"/>'),
  'chevron-left': svg24('<path d="M15 5L8 12L15 19"/>'),
  'chevrons-left': svg24('<path d="M12 6L6 12L12 18M18 6L12 12L18 18"/>'),
  'home': svg24('<path d="M4 10L12 4L20 10V20H4Z"/><path d="M10 20V14H14V20"/>'),
  'search': svg24('<circle cx="11" cy="11" r="6"/><path d="M16 16L20 20"/>'),
  'settings': svg24('<path d="M4 7H20M4 17H20"/><circle cx="9" cy="7" r="2.2" fill="#000"/><circle cx="15" cy="17" r="2.2" fill="#000"/>'),
  'user': svg24('<circle cx="12" cy="8" r="4"/><path d="M4 21C4 16.6 7.6 14 12 14C16.4 14 20 16.6 20 21"/>'),
  'share': svg24('<path d="M10 5H5V19H19V14"/><path d="M14 4H20V10M20 4L11 13"/>'),
  'logout': svg24('<path d="M10 4H4V20H10"/><path d="M9 12H20M15 7L20 12L15 17"/>'),
  'journal': svg24('<path d="M4 20H8L19 9L15 5L4 16Z"/><path d="M13 7L17 11"/>'),
  'music': svg24('<path d="M9 18V6L20 4V16"/><circle cx="6.5" cy="18" r="2.5" fill="#000"/><circle cx="17.5" cy="16" r="2.5" fill="#000"/>'),
  'ticket': svg24('<path d="M3 6H21V10C19.9 10 19 10.9 19 12C19 13.1 19.9 14 21 14V18H3V14C4.1 14 5 13.1 5 12C5 10.9 4.1 10 3 10Z"/><path d="M14 8V9M14 11.5V12.5M14 15V16"/>'),
  'play': '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M8 5L19 12L8 19Z" fill="#000"/></svg>',
  'pause': '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" fill="#000"/><rect x="14" y="5" width="4" height="14" fill="#000"/></svg>',
  'plus': svg24('<path d="M12 5V19M5 12H19"/>'),
  'close': svg24('<path d="M6 6L18 18M18 6L6 18"/>'),
  'check': svg24('<path d="M5 12.5L10 17.5L19 7"/>'),
  'heart': svg24('<path d="M12 20L4.5 12.8C2.5 10.8 2.7 7.6 5 6C7 4.6 9.8 5.2 12 7.6C14.2 5.2 17 4.6 19 6C21.3 7.6 21.5 10.8 19.5 12.8Z"/>'),
  'link': svg24('<path d="M10 14L14 10"/><path d="M8.5 11.5L6 14C4.6 15.4 4.6 17.6 6 19C7.4 20.4 9.6 20.4 11 19L13.5 16.5M15.5 12.5L18 10C19.4 8.6 19.4 6.4 18 5C16.6 3.6 14.4 3.6 13 5L10.5 7.5"/>'),
  'clock': svg24('<circle cx="12" cy="12" r="8"/><path d="M12 7V12L15 14"/>')
};
var SPOTIFY_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#1ED760"/><path d="M6 9.2C9.8 8 14.4 8.4 18 10.4" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round"/><path d="M6.8 12.6C9.8 11.7 13.4 12 16.4 13.6" fill="none" stroke="#000" stroke-width="1.7" stroke-linecap="round"/><path d="M7.4 15.8C9.8 15.2 12.5 15.4 14.8 16.6" fill="none" stroke="#000" stroke-width="1.4" stroke-linecap="round"/></svg>';

// The logo mark: the wordmark's yellow arrow bullet on its own (cropped out of ToolbarLogo.svg).
var MARK_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="110" height="80" viewBox="511 14.5 110 80" fill="none"><circle cx="550.5" cy="54.5" r="38.5" fill="#ECC13B"/><path d="M555 49.1401H550V59.1401H555V49.1401ZM555 54.1401V59.1401H609.692V54.1401V49.1401H555V54.1401Z" fill="white"/><path d="M588.609 79.0415L613.357 54.2927L588.609 29.544" stroke="white" stroke-width="10"/></svg>';

// The station wall, drawn as vectors so it is sharp at any size: flat 3 x 6 subway tiles in a
// running bond, and a mosaic trim band near the bottom like the name tablets in the stations.
// tone 'light' (cream tiles, warm grout) or 'dark' (ink tiles, for full-bleed dark screens).
function stationWall(parent, tone, w, hgt, o) {
  o = o || {};
  var dark = tone === 'dark';
  var TW = 96, TH = 48, G = 3;
  var f = rect(parent, { name: o.name || 'Station wall', w: w, h: hgt, clip: true, component: o.component });
  f.fills = [{ type: 'SOLID', color: h.hex(dark ? '#0B0B0B' : '#DFDAD0') }];
  var tiles = rect(f, { name: 'tiles', w: w, h: hgt });
  // Flat tiles, no glaze.
  var paint = { type: 'SOLID', color: h.hex(dark ? '#1F1F1F' : '#F6F3EC') };
  var rows = Math.ceil(hgt / (TH + G)) + 1;
  for (var r = 0; r < rows; r++) {
    var off = r % 2 ? -(TW + G) / 2 : 0;
    for (var x = off; x < w; x += TW + G) {
      var t = figma.createRectangle();
      t.resize(TW, TH); t.x = Math.round(x) + 1; t.y = r * (TH + G) + 1; t.cornerRadius = 3;
      t.fills = [paint];
      tiles.appendChild(t);
    }
  }
  if (o.band !== false) {
    // Mosaic trim: rows of small square tesserae. Ink border, a yellow course, a checker course.
    var S = 16, SG = 2, band = rect(f, { name: 'mosaic band', y: o.bandY === undefined ? hgt - 140 : o.bandY, w: w, h: 5 * (S + SG) + SG });
    band.fills = [{ type: 'SOLID', color: h.hex(dark ? '#0B0B0B' : '#DFDAD0') }];
    var courses = [['ink'], ['metro-yellow'], ['metro-yellow'], ['metro-yellow'], ['ink']];
    if (dark) courses = [['concrete'], ['metro-yellow'], ['metro-yellow'], ['metro-yellow'], ['concrete']];
    var groupsBy = {};
    for (var c = 0; c < courses.length; c++) {
      for (var i = 0, xx = SG; xx < w; i++, xx += S + SG) {
        var tok = courses[c][i % courses[c].length];
        var q = figma.createRectangle(); q.resize(S, S); q.x = xx; q.y = SG + c * (S + SG); q.cornerRadius = 1.5;
        band.appendChild(q);
        (groupsBy[tok] = groupsBy[tok] || []).push(q);
      }
    }
    Object.keys(groupsBy).forEach(function (tok) {
      var v = figma.flatten(groupsBy[tok], band); v.name = tok + ' tesserae'; v.fills = fill(tok);
    });
  }
  return f;
}

// A small SVG drawn here, coloured with a token.
function glyph(name, svgText, size, token) {
  var n = figma.createNodeFromSvg(svgText);
  n.name = name;
  if (size) n.rescale(size / n.width);
  if (token) n.findAll(function (x) { return x.type === 'VECTOR' || x.type === 'ELLIPSE' || x.type === 'RECTANGLE' || x.type === 'BOOLEAN_OPERATION'; }).forEach(function (v) {
    if (v.fills && v.fills.length) v.fills = fill(token);
    if (v.strokes && v.strokes.length) v.strokes = fill(token);
  });
  return n;
}
function icon(name, size, token) {
  if (!ICON_SVG[name]) throw new Error('No icon ' + name);
  return glyph(name, ICON_SVG[name], size || 24, token || 'ink');
}

var HASH = {};
function imageHash(name) {
  if (!HASH[name]) {
    if (!IMG[name]) throw new Error('No image named ' + name);
    HASH[name] = figma.createImage(figma.base64Decode(IMG[name])).hash;
  }
  return HASH[name];
}
// A rectangle filled with one of the images. mode FILL, FIT, CROP or TILE.
function picture(parent, name, o) {
  var r = figma.createRectangle();
  r.name = o.name || name;
  r.resize(o.w, o.h);
  r.x = o.x || 0; r.y = o.y || 0;
  var p = { type: 'IMAGE', imageHash: imageHash(name), scaleMode: o.mode || 'FILL' };
  if (o.mode === 'TILE') p.scalingFactor = o.scale || 0.5;
  if (o.filters) p.filters = o.filters;
  r.fills = [p];
  r.cornerRadius = o.radius || 0;
  if (parent) parent.appendChild(r);
  return r;
}

function circle(parent, o) {
  var e = figma.createEllipse();
  e.name = o.name || 'Circle';
  e.resize(o.d, o.d);
  e.x = o.x || 0; e.y = o.y || 0;
  e.fills = o.fill ? fill(o.fill, o.opacity) : [];
  if (o.stroke) { e.strokes = fill(o.stroke); e.strokeWeight = o.strokeWeight || 1; }
  if (parent) parent.appendChild(e);
  return e;
}

// A subway line bullet: a coloured circle with a Helvetica letter. Avatars, covers, badges.
async function bullet(parent, letter, token, d, o) {
  o = o || {};
  var f = rect(parent, { name: o.name || 'Bullet ' + letter, x: o.x, y: o.y, w: d, h: d, fill: token, radius: d / 2 });
  var t = await tx(letter, 'Sign/Label', { color: LIGHT[token] ? 'ink' : 'white', size: Math.round(d * (String(letter).length > 1 ? 0.42 : 0.6)), lh: Math.round(d * 0.7), align: 'CENTER', parent: f, name: 'letter' });
  t.textAutoResize = 'NONE'; t.resize(d, Math.round(d * 0.7)); t.textAlignVertical = 'CENTER';
  t.x = 0; t.y = Math.round((d - t.height) / 2);
  return f;
}

// Album or playlist cover: an ink square, the line bullet, and a line-colour stripe like a station sign.
async function cover(parent, letter, token, size, o) {
  o = o || {};
  var f = rect(parent, { name: o.name || 'Cover ' + letter, x: o.x, y: o.y, w: size, h: size, fill: 'ink', radius: o.radius === undefined ? Math.round(size * 0.18) : o.radius, clip: true });
  rect(f, { name: 'rule', x: 0, y: Math.round(size * 0.1), w: size, h: Math.max(1, Math.round(size / 48)), fill: 'white', opacity: 0.5 });
  var bd = Math.round(size * 0.46);
  await bullet(f, letter, token, bd, { x: Math.round((size - bd) / 2), y: Math.round(size * 0.22), name: 'bullet' });
  rect(f, { name: 'stripe', x: 0, y: Math.round(size * 0.8), w: size, h: Math.max(3, Math.round(size * 0.08)), fill: token });
  return f;
}

// Changes the letter and line colour of a cover (or bare bullet) inside an instance.
function setCover(root, coverName, letter, token) {
  var c = root.name === coverName ? root : root.findOne(function (n) { return n.name === coverName; });
  if (!c) throw new Error('No cover "' + coverName + '" in ' + root.name);
  var b = c.findOne(function (n) { return n.name === 'bullet'; }) || c;
  var stripe = c.findOne(function (n) { return n.name === 'stripe'; });
  b.fills = fill(token);
  if (stripe) stripe.fills = fill(token);
  var t = b.findOne(function (n) { return n.type === 'TEXT' && n.name === 'letter'; });
  if (t) { t.characters = letter; t.fills = fill(LIGHT[token] ? 'ink' : 'white'); }
}

// A paper ticket: rounded card with two half-circle notches at the perforation. Content goes in
// `body` (auto-layout, top) and `stub` (auto-layout, bottom); call finish() after filling them.
function ticket(parent, o) {
  var w = o.w || 440;
  var f = rect(parent, { name: o.name || 'Ticket', w: w, h: 100 });
  f.clipsContent = false;
  var body = stack(f, { name: 'body', dir: 'V', gap: o.gap === undefined ? 20 : o.gap, pad: o.pad || [36, 40, 32, 40], w: w });
  var stub = stack(f, { name: 'stub', dir: 'V', gap: 12, pad: [24, 40, 28, 40], w: w });
  return {
    frame: f, body: body, stub: stub,
    finish: function () {
      var top = body.height, total = top + stub.height, notch = 28;
      stub.y = top;
      var r = figma.createRectangle(); r.resize(w, total); r.cornerRadius = 20; f.appendChild(r);
      var e1 = figma.createEllipse(); e1.resize(notch, notch); e1.x = -notch / 2; e1.y = top - notch / 2; f.appendChild(e1);
      var e2 = figma.createEllipse(); e2.resize(notch, notch); e2.x = w - notch / 2; e2.y = top - notch / 2; f.appendChild(e2);
      var paper = figma.subtract([r, e1, e2], f);
      paper.name = 'paper';
      paper.fills = fill(o.fill || 'white');
      shadow(paper, 2);
      f.insertChild(0, paper);
      var perf = rect(f, { name: 'perforation', x: notch / 2 + 8, y: top - 1, w: w - notch - 16, h: 2 });
      perf.strokes = fill('rule'); perf.strokeWeight = 2; perf.strokeTopWeight = 2; perf.strokeBottomWeight = 0; perf.strokeLeftWeight = 0; perf.strokeRightWeight = 0; perf.dashPattern = [6, 6];
      f.resize(w, total);
      return f;
    }
  };
}

// The black magnetic stripe and <<<<<<<< of the MetroCard, used on tickets and the rider card.
async function magStripe(parent, w, token) {
  var m = stack(parent, { name: 'mag stripe', dir: 'V', gap: 10 });
  rect(m, { name: 'stripe', w: w, h: 14, fill: 'ink', radius: 3 });
  m.appendChild(await tx('<<<<<<<<', 'Sign/Label', { color: token || 'ink', size: 18, name: 'chevrons' }));
  return m;
}

// Finds a component or component set on the Assets page.
var COMPONENT_CACHE = {};
async function component(name) {
  if (COMPONENT_CACHE[name]) return COMPONENT_CACHE[name];
  var page = figma.root.children.filter(function (p) { return p.name === PAGE_ASSETS; })[0];
  if (!page) throw new Error('Run assets.js first.');
  await page.loadAsync();
  var found = page.findOne(function (n) { return (n.type === 'COMPONENT' || n.type === 'COMPONENT_SET') && n.name === name; });
  if (!found) throw new Error('No component named "' + name + '" on ' + PAGE_ASSETS + '.');
  COMPONENT_CACHE[name] = found;
  return found;
}
async function instance(name, props, parent, x, y) {
  var c = await component(name);
  var inst = (c.type === 'COMPONENT_SET' ? c.defaultVariant : c).createInstance();
  if (props) inst.setProperties(props);
  if (parent) parent.appendChild(inst);
  if (x !== undefined) inst.x = x;
  if (y !== undefined) inst.y = y;
  return inst;
}
function setText(node, layerName, value) {
  var t = node.findOne(function (n) { return n.type === 'TEXT' && n.name === layerName; });
  if (!t) throw new Error('No text layer "' + layerName + '" in ' + node.name);
  t.characters = String(value);
  return t;
}
function layer(root, name) {
  var n = root.findOne(function (x) { return x.name === name; });
  if (!n) throw new Error('No layer "' + name + '" in ' + root.name);
  return n;
}

// Turns a list of components into a variant set laid out in a row (dir 'V' for a column).
function variants(list, name, parent, gap, dir) {
  var set = figma.combineAsVariants(list, figma.currentPage);
  set.name = name;
  set.layoutMode = dir === 'V' ? 'VERTICAL' : 'HORIZONTAL';
  set.primaryAxisSizingMode = 'AUTO';
  set.counterAxisSizingMode = 'AUTO';
  set.itemSpacing = gap === undefined ? 24 : gap;
  set.paddingTop = 24; set.paddingRight = 24; set.paddingBottom = 24; set.paddingLeft = 24;
  set.counterAxisAlignItems = dir === 'V' ? 'MIN' : 'CENTER';
  set.strokes = fill('line-purple'); set.dashPattern = [5, 4]; set.strokeWeight = 1;
  set.cornerRadius = 16;
  if (parent) parent.appendChild(set);
  return set;
}

async function react(node, trigger, actions) {
  await node.setReactionsAsync([{ trigger: trigger, actions: actions }]);
}
function changeTo(dest, transition) {
  if (!dest || !dest.id) throw new Error('changeTo: no destination');
  return { type: 'NODE', destinationId: dest.id, navigation: 'CHANGE_TO', transition: transition || null, resetScrollPosition: false };
}
function goTo(dest, transition, toTop) {
  if (!dest || !dest.id) throw new Error('goTo: no destination');
  return { type: 'NODE', destinationId: dest.id, navigation: 'NAVIGATE', transition: transition || null, resetScrollPosition: toTop !== false };
}
var EASE_OUT = { type: 'EASE_OUT' };
var EASE_IN_OUT = { type: 'EASE_IN_AND_OUT' };
var LINEAR = { type: 'LINEAR' };
function smart(duration, easing) { return { type: 'SMART_ANIMATE', easing: easing || EASE_IN_OUT, duration: duration || 0.45 }; }
function dissolve(duration) { return { type: 'DISSOLVE', easing: EASE_OUT, duration: duration || 0.15 }; }
function slide(direction, duration) { return { type: 'SLIDE_IN', direction: direction || 'LEFT', matchLayers: false, easing: EASE_OUT, duration: duration || 0.4 }; }
var CLICK = { type: 'ON_CLICK' };
var HOVER = { type: 'ON_HOVER' };
function after(seconds) { return { type: 'AFTER_TIMEOUT', timeout: seconds }; }

async function png(node, name, scale) {
  return (await exportPng(node, name, scale || 1)) !== null;
}
