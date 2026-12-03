// The "Assets" page: SpotiTrac's design system. Every board is a reference sheet, and the
// pieces on it are real Figma components that pages.js (and any new page) places as instances.
//
//   node <bridge>/run.js assets.gen.js lib.js assets.js --out exports
//
// Re-running replaces the boards. Instances on other pages lose their main component when it
// is replaced, so run pages.js again after this.

await setup();
var page = await h.page(PAGE_ASSETS);
page.children.slice().forEach(function (n) { n.remove(); });
page.backgrounds = [{ type: 'SOLID', color: h.hex('#1C1C1C') }];

var BOARD_W = 1600;
var INNER_W = BOARD_W - 128;
var boards = [];

// A board with the signage look: black band, thin white rule, a yellow number bullet and the title.
// Returns the auto-layout body that sections go into.
async function board(num, title, sub) {
  var b = stack(page, { name: num + ' ' + title, dir: 'V', w: BOARD_W, fill: 'paper', clip: true });
  var band = rect(b, { name: 'band', w: BOARD_W, h: 200, fill: 'black' });
  rect(band, { name: 'rule', y: 14, w: BOARD_W, h: 1, fill: 'white', opacity: 0.6 });
  await bullet(band, num, 'metro-yellow', 56, { x: 64, y: 78, name: 'number' });
  await tx(title, 'Display/XL', { parent: band, x: 140, y: 76, color: 'white' });
  if (sub) await tx(sub, 'Body/M', { parent: band, x: 900, y: 80, w: 636, color: 'steel' });
  var body = stack(b, { name: 'body', dir: 'V', gap: 56, pad: [56, 64, 72, 64] });
  stretch(body);
  boards.push(b);
  return body;
}
// A titled block inside a board. Returns the row its content goes in.
async function section(parent, label, o) {
  o = o || {};
  var s = stack(parent, { name: label, dir: 'V', gap: 16 });
  if (o.fill !== false) stretch(s);
  s.appendChild(await tx(label, 'Overline', { color: 'concrete', name: 'label' }));
  var row = stack(s, { name: 'content', dir: o.dir || 'H', gap: o.gap === undefined ? 24 : o.gap, align: o.align || 'MIN', wrap: o.wrap });
  if (o.wrap || o.stretch) stretch(row);
  if (o.wrap) row.counterAxisSpacing = o.gap === undefined ? 24 : o.gap;
  return row;
}
// Two or more sections side by side.
function columns(parent, gap) { var c = stack(parent, { name: 'columns', gap: gap === undefined ? 64 : gap }); return c; }
async function note(parent, str, w) {
  return await tx(str, 'Body/S', { parent: parent, w: w || 320, color: 'concrete', name: 'note' });
}
async function hoverPair(def, hov) { await react(def, HOVER, [changeTo(hov)]); }
function artComponent(svgName, name, w) {
  var c = figma.createComponent();
  c.name = name;
  var a = art(svgName, w, c);
  a.x = 0; a.y = 0;
  c.resize(a.width, a.height);
  c.fills = [];
  return c;
}
var SPOTIFY_INK_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#141414"/><path d="M6 9.2C9.8 8 14.4 8.4 18 10.4" fill="none" stroke="#1ED760" stroke-width="2" stroke-linecap="round"/><path d="M6.8 12.6C9.8 11.7 13.4 12 16.4 13.6" fill="none" stroke="#1ED760" stroke-width="1.7" stroke-linecap="round"/><path d="M7.4 15.8C9.8 15.2 12.5 15.4 14.8 16.6" fill="none" stroke="#1ED760" stroke-width="1.4" stroke-linecap="round"/></svg>';

// Station wall: vector subway tiles, tone = light / dark. Built first; laid out beside the boards.
var wallList = [stationWall(null, 'dark', W, H, { component: true, name: 'tone=dark' }), stationWall(null, 'light', W, H, { component: true, name: 'tone=light' })];
var wallSet = figma.combineAsVariants(wallList, page);
wallSet.name = 'Background/Station wall';
wallSet.layoutMode = 'HORIZONTAL'; wallSet.primaryAxisSizingMode = 'AUTO'; wallSet.counterAxisSizingMode = 'AUTO';
wallSet.itemSpacing = 40; wallSet.paddingTop = 40; wallSet.paddingLeft = 40; wallSet.paddingRight = 40; wallSet.paddingBottom = 40;
wallSet.fills = fill('ink');

// =============================================================================================
// 00 Cover (fixed size, tile wall behind)
var cover0 = rect(page, { name: '00 SpotiTrac', w: BOARD_W, h: 900, fill: 'black', clip: true });
boards.push(cover0);
stationWall(cover0, 'dark', BOARD_W, 900, { name: 'tile wall' });
var coverSign = rect(cover0, { name: 'sign', x: 160, y: 200, w: 1280, h: 240, fill: 'ink', radius: 8 });
shadow(coverSign, 3);
rect(coverSign, { name: 'rule', y: 16, w: 1280, h: 2, fill: 'white', opacity: 0.8 });
var wm = art('ToolbarLogo', 720, coverSign); wm.x = 72; wm.y = Math.round(128 - wm.height / 2);
await bullet(coverSign, 'S', 'spotify', 96, { x: 900, y: 80 });
await bullet(coverSign, 'T', 'line-purple', 96, { x: 1012, y: 80 });
var ar0 = icon('arrow-down-right', 96, 'white'); coverSign.appendChild(ar0); ar0.x = 1128; ar0.y = 80;
var coverCard = stack(cover0, { name: 'legend', dir: 'V', gap: 24, pad: [32, 40, 36, 40], fill: 'white', radius: 16, w: 1280, x: 160, y: 500 });
shadow(coverCard, 2);
coverCard.appendChild(await tx('DESIGN SYSTEM', 'Overline', { color: 'concrete' }));
coverCard.appendChild(await tx('Your music journal. Every song is a stop; every entry is a ticket.', 'Heading/H1', {}));
var legendRow = stack(coverCard, { name: 'boards', gap: 16, wrap: true }); stretch(legendRow); legendRow.counterAxisSpacing = 16;
var legend = [['01', 'Logos', 'line-blue'], ['02', 'Colours', 'line-orange'], ['03', 'Type', 'express-blue'], ['04', 'Sizes', 'line-purple'], ['05', 'Icons', 'line-green'], ['06', 'Buttons', 'metro-yellow'], ['07', 'Forms', 'line-blue'], ['08', 'Cards', 'line-orange'], ['09', 'Navigation', 'express-blue'], ['10', 'Imagery and motion', 'line-purple']];
for (var li = 0; li < legend.length; li++) {
  var chip = stack(legendRow, { name: legend[li][1], gap: 12, pad: [8, 18, 8, 8], align: 'CENTER', fill: 'paper', radius: 999, w: 228 });
  chip.appendChild(await bullet(null, legend[li][0], legend[li][2], 36));
  chip.appendChild(await tx(legend[li][1], 'Body/Strong', {}));
}

// =============================================================================================
// 01 Logos
var logos = await board('01', 'Logos', 'The wordmark is white with the yellow arrow bullet: use it on black or ink. On light grounds use the ink version. Keep one bullet of clear space on every side.');
var lCols = columns(logos);
var lRow = await section(lCols, 'Primary · on black · dashed line = clear space', { fill: false });
var onBlack = rect(lRow, { name: 'on black', w: 880, h: 280, fill: 'black', radius: 16 });
var wmComp = artComponent('ToolbarLogo', 'Logo/Wordmark', 600);
onBlack.appendChild(wmComp); wmComp.x = 140; wmComp.y = Math.round(140 - wmComp.height / 2);
rect(onBlack, { name: 'clear space', x: 100, y: wmComp.y - 40, w: 680, h: wmComp.height + 80, stroke: 'line-blue', dashed: [6, 4], strokeWeight: 1.5 });
var iRow = await section(lCols, 'App icon · the mark on an ink sign · 512 / 192 / favicon', { fill: false, align: 'MAX' });
var icon512 = figma.createComponent(); icon512.name = 'Logo/App icon'; icon512.resize(200, 200); icon512.cornerRadius = 44; icon512.clipsContent = true;
icon512.fills = fill('ink');
rect(icon512, { name: 'rule', y: 22, w: 200, h: 3, fill: 'white', opacity: 0.75 });
var iMark = glyph('mark', MARK_SVG, 118); icon512.appendChild(iMark);
iMark.x = Math.round((200 - iMark.width) / 2) + 4; iMark.y = Math.round((200 - iMark.height) / 2) + 6;
iRow.appendChild(icon512);
var sizes = [96, 64, 32];
for (var si = 0; si < sizes.length; si++) { var ic = icon512.createInstance(); iRow.appendChild(ic); ic.rescale(sizes[si] / 200); }
var mkRow = await section(logos, 'Logo/Mark · the arrow bullet alone, for icons, avatars and tight spaces', { align: 'CENTER' });
var markC = figma.createComponent(); markC.name = 'Logo/Mark'; markC.fills = [];
var mk = glyph('mark', MARK_SVG, 160); markC.appendChild(mk); mk.x = 0; mk.y = 0; markC.resize(mk.width, mk.height);
var mkBg = rect(mkRow, { name: 'on black', w: 280, h: 200, fill: 'black', radius: 16 });
mkBg.appendChild(markC); markC.x = 60; markC.y = Math.round(100 - markC.height / 2);
var mkInk = rect(mkRow, { name: 'on ink small', w: 120, h: 120, fill: 'ink', radius: 16 });
var mkI = markC.createInstance(); mkInk.appendChild(mkI); mkI.rescale(72 / mkI.width); mkI.x = 26; mkI.y = Math.round(60 - mkI.height / 2);
await note(mkRow, 'The arrow is white, so the mark sits on black or ink. Keep the arrow: on its own the yellow circle reads as a line bullet.', 360);
var lRow2 = await section(logos, 'Ink version · on yellow, paper or white');
var grounds = ['metro-yellow', 'paper', 'white'];
for (var gi = 0; gi < grounds.length; gi++) {
  var gnd = rect(lRow2, { name: 'on ' + grounds[gi], w: 440, h: 180, fill: grounds[gi], radius: 16, stroke: grounds[gi] === 'metro-yellow' ? undefined : 'rule' });
  var wi = inkWordmark(320, gnd); wi.x = 60; wi.y = Math.round(90 - wi.height / 2);
}
await note(logos, "Don't stretch the wordmark, recolour the yellow bullet, or set it on photos without an ink panel behind it.", 700);

// =============================================================================================
// 02 Colours
var colours = await board('02', 'Colours', 'Variables in the "SpotiTrac" collection. Line colours are the real subway lines: use them for bullets, stripes and states, never for long text. Yellow marks the one main action on a screen. Spotify green is only for Spotify.');
var groups = ['Neutrals', 'Brand', 'Lines'];
for (var g = 0; g < groups.length; g++) {
  var gRow = await section(colours, groups[g], { wrap: true });
  var keys = Object.keys(COLORS).filter(function (k) { return COLORS[k][1] === groups[g]; });
  for (var ki = 0; ki < keys.length; ki++) {
    var k = keys[ki];
    var sw = stack(gRow, { name: k, dir: 'V', gap: 4, w: 150 });
    var chipR = rect(sw, { name: 'swatch', w: 150, h: 96, fill: k, radius: 12, stroke: LIGHT[k] ? 'rule' : undefined });
    var spacer = rect(sw, { name: 'gap', w: 1, h: 6 });
    sw.appendChild(await tx(k, 'Body/Strong', {}));
    sw.appendChild(await tx(COLORS[k][0], 'Caption', { color: 'concrete' }));
    var desc = await tx(COLORS[k][2], 'Micro', { color: 'concrete', w: 150 }); sw.appendChild(desc);
  }
}
var pRow = await section(colours, 'Text pairings that pass WCAG AA', { wrap: true, gap: 12 });
var pairs = [['white', 'black'], ['ink', 'paper'], ['concrete', 'white'], ['ink', 'metro-yellow'], ['white', 'express-blue'], ['white', 'line-purple'], ['ink', 'spotify'], ['steel', 'ink']];
for (var pi = 0; pi < pairs.length; pi++) {
  var pc = stack(pRow, { name: pairs[pi][0] + ' on ' + pairs[pi][1], pad: [10, 18, 10, 18], fill: pairs[pi][1], radius: 999, stroke: LIGHT[pairs[pi][1]] && pairs[pi][1] !== 'metro-yellow' ? 'rule' : undefined });
  pc.appendChild(await tx(pairs[pi][0] + ' on ' + pairs[pi][1], 'Caption', { color: pairs[pi][0] }));
}

// =============================================================================================
// 03 Typography
var typeB = await board('03', 'Typography', 'Inter for reading, Helvetica Neue Bold for signage: buttons, line bullets and station signs, as in the subway. Nothing goes below 12 px. All of these are local text styles.');
var tList = stack(typeB, { name: 'styles', dir: 'V', gap: 0 }); stretch(tList);
var tnames = Object.keys(TYPE);
var SAMPLES = { 'Display/Hero': 'Next stop: you.', 'Display/XL': 'All playlists', 'Display/L': '48 entries', 'Sign/Large': 'Connect Spotify', 'Sign/Label': 'CONTINUE   LOG IN   WRITE', 'Overline': 'TOP PLAYLIST' };
for (var ti = 0; ti < tnames.length; ti++) {
  var tn = tnames[ti], tv = TYPE[tn];
  var tr = stack(tList, { name: tn, gap: 32, pad: [20, 0, 20, 0], align: 'CENTER' }); stretch(tr);
  tr.strokes = fill('rule'); tr.strokeTopWeight = 0; tr.strokeLeftWeight = 0; tr.strokeRightWeight = 0; tr.strokeBottomWeight = 1;
  var meta = stack(tr, { name: 'spec', dir: 'V', gap: 2, w: 280 });
  meta.appendChild(await tx(tn, 'Body/Strong', { color: 'express-blue' }));
  meta.appendChild(await tx(tv[0] + ' ' + tv[1] + ' · ' + tv[2] + ' / ' + tv[3] + (tv[4] ? ' · ' + tv[4] + ' px' : ''), 'Caption', { color: 'concrete' }));
  var smp = await tx(SAMPLES[tn] || tv[5], tn, { w: 1100 }); tr.appendChild(smp);
}

// =============================================================================================
// 04 Sizes
var sizesB = await board('04', 'Sizes, spacing and radii', 'Desktop screens are 1440 x 1024. Signed-in screens use a 1200 container: a 320 rider card, a 40 gutter and an 840 main column. Everything sits on a 4 / 8 grid.');
var szCols = columns(sizesB, 96);
var spRow = await section(szCols, 'Spacing · space/*', { dir: 'V', gap: 12, fill: false });
for (var sp = 0; sp < SPACE.length; sp++) {
  var spr = stack(spRow, { name: 'space ' + SPACE[sp], gap: 16, align: 'CENTER' });
  rect(spr, { name: 'bar', w: SPACE[sp] * 4, h: 20, fill: 'express-blue', radius: 3 });
  spr.appendChild(await tx(SPACE[sp] + ' px', 'Caption', {}));
}
var raCol = stack(szCols, { name: 'right', dir: 'V', gap: 48 });
var raRow = await section(raCol, 'Radii · radius/*', { fill: false });
for (var ri = 0; ri < RADII.length; ri++) {
  var rc = stack(raRow, { name: 'radius ' + RADII[ri][0], dir: 'V', gap: 6 });
  rect(rc, { name: 'shape', w: 96, h: 96, fill: 'white', radius: Math.min(RADII[ri][1], 48), stroke: 'ink', strokeWeight: 1.5 });
  rc.appendChild(await tx(RADII[ri][0], 'Body/Strong', {}));
  rc.appendChild(await tx(RADII[ri][1] === 999 ? 'full' : RADII[ri][1] + ' px', 'Caption', { color: 'concrete' }));
}
raCol.appendChild(await tx('xs 4 stripes · sm 8 menu rows, signs · md 12 inputs, embeds · lg 16 cards · xl 24 panels · pill buttons, chips', 'Body/S', { color: 'concrete', w: 840 }));
var tbRow = await section(raCol, 'Component sizes (w × h)', { dir: 'V', gap: 0, fill: false });
var table = [['Screen', '1440 × 1024'], ['Toolbar', '1440 × 72'], ['Rider card (sidebar)', '320 × auto'], ['Main column', '840'], ['Playlist card', 'fill × 88'], ['Top songs', '840 × auto'], ['Spotify embed', 'fill × 80'], ['Ticket', '440 × auto'], ['MetroCard', '560 × 400'], ['Button', 'auto × 48 (sm 40)'], ['Input', 'fill × 48'], ['Icon button', '40'], ['Line bullet', '24 / 32 / 48 / 96']];
for (var tb = 0; tb < table.length; tb++) {
  var trw = stack(tbRow, { name: table[tb][0], pad: [10, 0, 10, 0], w: 840, justify: 'SPACE_BETWEEN' });
  trw.strokes = fill('rule'); trw.strokeTopWeight = 0; trw.strokeLeftWeight = 0; trw.strokeRightWeight = 0; trw.strokeBottomWeight = 1;
  trw.appendChild(await tx(table[tb][0], 'Body/S', {}));
  trw.appendChild(await tx(table[tb][1], 'Body/Strong', {}));
}
var gridRow = await section(sizesB, 'Layout · signed-in screens (1440 shown at 1/3)');
var mini = rect(gridRow, { name: 'layout', w: 480, h: 341, fill: 'paper', radius: 8, stroke: 'rule', clip: true });
rect(mini, { name: 'toolbar', w: 480, h: 24, fill: 'black' });
rect(mini, { name: 'container', x: 40, y: 24, w: 400, h: 317, fill: 'express-blue', opacity: 0.06 });
rect(mini, { name: 'sidebar', x: 40, y: 37, w: 107, h: 200, fill: 'white', radius: 5, stroke: 'rule' });
rect(mini, { name: 'main', x: 160, y: 37, w: 280, h: 290, stroke: 'express-blue', dashed: [4, 3] });
await note(gridRow, 'Toolbar 72, pinned. Content starts 40 below it. Container x 120 → 1320. Rider card x 120, main column x 480, w 840. Auth screens: headline at x 160, ticket centred in the right half.', 520);

// =============================================================================================
// 05 Icons
var iconsB = await board('05', 'Icons', 'One 24 grid, 2 px strokes, square ends and mitred corners, like the arrows on station signs. Components are Icon/<name>: recolour the vectors with any token. Line bullets are the avatar, cover and badge shape.');
var gRowI = await section(iconsB, 'Glyphs · 24 grid · Icon/<name>', { wrap: true, gap: 16 });
var gnames = Object.keys(ICON_SVG).concat(['spotify']);
for (var gn = 0; gn < gnames.length; gn++) {
  var cell = stack(gRowI, { name: gnames[gn], dir: 'V', gap: 8, align: 'CENTER', w: 104 });
  var tileF = stack(cell, { name: 'tile', w: 72, h: 72, fill: 'white', radius: 12, stroke: 'rule', align: 'CENTER', justify: 'CENTER' });
  var gc = figma.createComponent(); gc.name = 'Icon/' + gnames[gn]; gc.resize(24, 24); gc.fills = [];
  var gl = gnames[gn] === 'spotify' ? glyph('spotify', SPOTIFY_SVG, 24) : icon(gnames[gn], 24, 'ink');
  gc.appendChild(gl); gl.x = 0; gl.y = 0;
  tileF.appendChild(gc);
  cell.appendChild(await tx(gnames[gn], 'Micro', { color: 'concrete' }));
}
var ibRow = await section(iconsB, 'Icon button · toolbar · icon = settings / profile / share, state = default / hover', { fill: false });
var ibList = [];
var ibIcons = ['settings', 'profile', 'share'];
for (var ib = 0; ib < ibIcons.length; ib++) {
  for (var st = 0; st < 2; st++) {
    var c1;
    if (ibIcons[ib] === 'profile') {
      c1 = rect(null, { component: true, w: 40, h: 40, radius: 20 });
      var avb = await bullet(c1, 'T', 'line-purple', 40, { name: 'avatar' });
      if (st) { c1.strokes = fill('metro-yellow'); c1.strokeWeight = 2; c1.strokeAlign = 'OUTSIDE'; }
    } else {
      c1 = stack(null, { component: true, w: 40, h: 40, radius: 20, align: 'CENTER', justify: 'CENTER', fill: st ? 'metro-yellow' : 'graphite' });
      c1.appendChild(icon(ibIcons[ib] === 'share' ? 'share' : 'settings', 20, st ? 'ink' : 'white'));
    }
    c1.name = 'icon=' + ibIcons[ib] + ', state=' + (st ? 'hover' : 'default');
    ibList.push(c1);
  }
}
var ibSet = variants(ibList, 'Icon button', ibRow, 16);
ibSet.fills = fill('black');
for (var hp = 0; hp < ibList.length; hp += 2) await hoverPair(ibList[hp], ibList[hp + 1]);
var blRow = await section(iconsB, 'Line bullets · Bullet (letter and line are editable) · 24 / 32 / 48 / 96', { align: 'CENTER' });
var bul = figma.createComponent(); bul.name = 'Bullet'; bul.resize(48, 48); bul.fills = [];
await bullet(bul, 'L', 'line-blue', 48, { x: 0, y: 0, name: 'bullet' });
blRow.appendChild(bul);
var bl = [['1', 'line-red'], ['4', 'line-green'], ['7', 'line-purple'], ['A', 'express-blue'], ['B', 'line-orange'], ['N', 'metro-yellow'], ['S', 'spotify']];
for (var bi = 0; bi < bl.length; bi++) blRow.appendChild(await bullet(null, bl[bi][0], bl[bi][1], 48));
blRow.appendChild(await bullet(null, 'T', 'line-purple', 96));
blRow.appendChild(await bullet(null, 'T', 'line-purple', 32));
blRow.appendChild(await bullet(null, 'T', 'line-purple', 24));
var cvRow = await section(iconsB, 'Covers · cover() in lib.js · stand-in for album and playlist art', { align: 'MAX' });
var cvSizes = [[120, 'L', 'line-blue'], [88, 'S', 'line-orange'], [56, 'E', 'express-blue'], [48, 'P', 'line-purple'], [40, 'G', 'metro-yellow']];
for (var cvi = 0; cvi < cvSizes.length; cvi++) cvRow.appendChild(await cover(null, cvSizes[cvi][1], cvSizes[cvi][2], cvSizes[cvi][0]));

// =============================================================================================
// 06 Buttons
var btnB = await board('06', 'Buttons', 'Pills are 48 high with Helvetica labels; the arrow says "this moves you on". One yellow Primary per screen. Hover is a colour change, never a size change, and every set has its hover wired.');
var SPEC = {
  'Primary': { default: ['metro-yellow', 'ink'], hover: ['gold', 'ink'], disabled: ['tile', 'steel'] },
  'Dark': { default: ['ink', 'white'], hover: ['graphite', 'metro-yellow'] },
  'Outline': { default: [null, 'ink'], hover: ['ink', 'white'] }
};
async function pill(kind, state, label) {
  var s = SPEC[kind][state];
  var b = stack(null, { component: true, name: 'state=' + state, pad: [0, 22, 0, 24], gap: 10, align: 'CENTER', justify: 'CENTER', fill: s[0] || undefined, radius: 999, h: 48 });
  if (kind === 'Outline' && state === 'default') { b.strokes = fill('ink'); b.strokeWeight = 1.5; b.strokeAlign = 'INSIDE'; }
  b.appendChild(await tx(label, 'Sign/Label', { color: s[1], name: 'label' }));
  var a = icon('arrow-right', 20, s[1]); a.name = 'icon'; b.appendChild(a);
  return b;
}
var bCols = columns(btnB, 48);
var kinds = [['Primary', 'LOG IN', ['default', 'hover', 'disabled']], ['Dark', 'WRITE', ['default', 'hover']], ['Outline', 'SEE ALL', ['default', 'hover']]];
for (var kb = 0; kb < kinds.length; kb++) {
  var kr = await section(bCols, 'Button/' + kinds[kb][0], { fill: false });
  var kl = [];
  for (var ks = 0; ks < kinds[kb][2].length; ks++) kl.push(await pill(kinds[kb][0], kinds[kb][2][ks], kinds[kb][1]));
  variants(kl, 'Button/' + kinds[kb][0], kr, 16);
  await hoverPair(kl[0], kl[1]);
}
var bCols2 = columns(btnB, 48);
var spR = await section(bCols2, 'Button/Spotify · only for Spotify', { fill: false });
var spList = [];
for (var sv = 0; sv < 2; sv++) {
  var spb = stack(null, { component: true, name: 'state=' + (sv ? 'hover' : 'default'), pad: [0, 24, 0, 14], gap: 12, align: 'CENTER', justify: 'CENTER', fill: sv ? 'ink' : 'spotify', radius: 999, h: 48 });
  spb.appendChild(glyph('logo', sv ? SPOTIFY_SVG : SPOTIFY_INK_SVG, 24));
  spb.appendChild(await tx('Continue with Spotify', 'Sign/Label', { color: sv ? 'spotify' : 'ink', name: 'label' }));
  spList.push(spb);
}
variants(spList, 'Button/Spotify', spR, 16);
await hoverPair(spList[0], spList[1]);
var txR = await section(bCols2, 'Button/Text · direction = next / back', { fill: false });
var txList = [];
var txDefs = [['next', 'default'], ['next', 'hover'], ['back', 'default'], ['back', 'hover']];
for (var tt = 0; tt < txDefs.length; tt++) {
  var col = txDefs[tt][1] === 'hover' ? 'express-blue' : 'ink';
  var tbn = stack(null, { component: true, name: 'direction=' + txDefs[tt][0] + ', state=' + txDefs[tt][1], pad: [8, 4, 8, 4], gap: 8, align: 'CENTER', h: 40 });
  if (txDefs[tt][0] === 'back') { var ia = icon('arrow-left', 18, col); ia.name = 'icon'; tbn.appendChild(ia); }
  tbn.appendChild(await tx(txDefs[tt][0] === 'back' ? 'Back' : 'See all', 'Body/Strong', { color: col, name: 'label' }));
  if (txDefs[tt][0] === 'next') { var ib2 = icon('arrow-right', 18, col); ib2.name = 'icon'; tbn.appendChild(ib2); }
  txList.push(tbn);
}
variants(txList, 'Button/Text', txR, 16);
await hoverPair(txList[0], txList[1]); await hoverPair(txList[2], txList[3]);

var sgR = await section(btnB, 'Button/Sign · station sign · for the one big "move on" moment (splash, Connect Spotify)', { fill: false });
var sgList = [];
for (var sg = 0; sg < 2; sg++) {
  var sb = stack(null, { component: true, name: 'state=' + (sg ? 'hover' : 'default'), pad: [22, 18, 18, 28], gap: 28, align: 'CENTER', fill: 'ink', radius: 8 });
  var sRule = rect(sb, { name: 'rule', w: 10, h: 2, fill: 'white', opacity: 0.8 });
  sRule.layoutPositioning = 'ABSOLUTE'; sRule.x = 0; sRule.y = 8; sRule.constraints = { horizontal: 'STRETCH', vertical: 'MIN' };
  sb.appendChild(await tx('Continue', 'Sign/Large', { color: 'white', size: 28, lh: 32, name: 'label' }));
  var dots = stack(sb, { name: 'bullets', gap: 8 });
  var tokens = sg ? ['metro-yellow', 'metro-yellow'] : ['line-orange', 'express-blue'];
  for (var dt = 0; dt < 2; dt++) {
    var d0 = stack(dots, { name: 'bullet', w: 48, h: 48, radius: 24, fill: tokens[dt], align: 'CENTER', justify: 'CENTER' });
    d0.appendChild(icon('arrow-right', 26, sg ? 'ink' : 'white'));
  }
  sRule.resize(sb.width, 2);
  sgList.push(sb);
}
variants(sgList, 'Button/Sign', sgR, 24);
await hoverPair(sgList[0], sgList[1]);
var mcR = await section(btnB, 'Small · 40 high · for rows and dense panels: resize the instance height to 40', { fill: false });
var small = (await component('Button/Dark')).defaultVariant.createInstance(); mcR.appendChild(small); small.resize(small.width, 40);

// =============================================================================================
// 07 Forms and menus
var formB = await board('07', 'Forms and menus', 'Inputs are white, 48 high, radius 12, with a rule border; focus is express blue with a soft ring, errors are line red with a hint. Menus drop from the toolbar: white, radius 12, elevation 2.');
var fRow = await section(formB, 'Field · state = empty / focus / filled / error', { fill: false });
async function fieldVariant(state, labelText, valueText) {
  var f = stack(null, { component: true, name: 'state=' + state, dir: 'V', gap: 8, w: 340 });
  f.appendChild(await tx(labelText, 'Overline', { color: 'concrete', name: 'label' }));
  var boxF = stack(f, { name: 'box', pad: [0, 16, 0, 16], gap: 2, align: 'CENTER', fill: 'white', radius: 12, h: 48 });
  stretch(boxF);
  boxF.strokes = fill(state === 'focus' ? 'express-blue' : (state === 'error' ? 'line-red' : 'rule'));
  boxF.strokeWeight = state === 'focus' || state === 'error' ? 2 : 1.5; boxF.strokeAlign = 'INSIDE';
  if (state === 'focus') boxF.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0.22, b: 0.65, a: 0.15 }, offset: { x: 0, y: 0 }, radius: 0, spread: 4, visible: true, blendMode: 'NORMAL' }];
  boxF.appendChild(await tx(valueText, 'Body/M', { color: state === 'empty' ? 'steel' : 'ink', name: 'value' }));
  if (state === 'focus') rect(boxF, { name: 'caret', w: 1.5, h: 22, fill: 'express-blue' });
  if (state === 'error') f.appendChild(await tx('Passwords need at least 8 characters.', 'Caption', { color: 'line-red', name: 'hint' }));
  return f;
}
var fList = [await fieldVariant('empty', 'EMAIL', 'you@example.com'), await fieldVariant('focus', 'EMAIL', 'rider@'), await fieldVariant('filled', 'EMAIL', 'rider@example.com'), await fieldVariant('error', 'PASSWORD', '••••••')];
variants(fList, 'Field', fRow, 24).counterAxisAlignItems = 'MIN';
await react(fList[0], CLICK, [changeTo(fList[1])]);

var jRow = await section(formB, 'Journal input · state = empty / typing', { fill: false });
var jList = [];
for (var js = 0; js < 2; js++) {
  var ji = stack(null, { component: true, name: 'state=' + (js ? 'typing' : 'empty'), pad: [0, 16, 0, 16], gap: 12, align: 'CENTER', fill: 'white', radius: 12, w: 560, h: 48 });
  ji.strokes = fill(js ? 'express-blue' : 'rule'); ji.strokeWeight = js ? 2 : 1.5; ji.strokeAlign = 'INSIDE';
  if (js) ji.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0.22, b: 0.65, a: 0.15 }, offset: { x: 0, y: 0 }, radius: 0, spread: 4, visible: true, blendMode: 'NORMAL' }];
  var jic = icon('journal', 20, js ? 'express-blue' : 'steel'); jic.name = 'icon'; ji.appendChild(jic);
  ji.appendChild(await tx(js ? 'Felt like the whole car was listening' : 'Write what this song means on this ride…', 'Body/M', { color: js ? 'ink' : 'steel', name: 'value' }));
  if (js) rect(ji, { name: 'caret', w: 1.5, h: 22, fill: 'express-blue' });
  jList.push(ji);
}
variants(jList, 'Journal input', jRow, 16);
await react(jList[0], CLICK, [changeTo(jList[1], smart(0.2, EASE_OUT))]);

var mCols = columns(formB, 64);
var mRow = await section(mCols, 'Menu · kind = settings / profile / share', { fill: false });
var mDefs = [['settings', [['Settings', 'settings'], ['Preferences', 'music']]], ['profile', [['Profile', 'user'], ['Logout', 'logout']]], ['share', [['Share playlist', 'share']]]];
var mList = [];
for (var md = 0; md < mDefs.length; md++) {
  var menu = stack(null, { component: true, name: 'kind=' + mDefs[md][0], dir: 'V', pad: 6, gap: 2, fill: 'white', radius: 12, stroke: 'rule', w: 220 });
  shadow(menu, 2);
  for (var mi = 0; mi < mDefs[md][1].length; mi++) {
    if (mDefs[md][1][mi][0] === 'Logout') divider(menu);
    var red = mDefs[md][1][mi][0] === 'Logout';
    var item = stack(menu, { name: mDefs[md][1][mi][0], pad: [10, 12, 10, 12], gap: 12, align: 'CENTER', radius: 8 });
    stretch(item);
    item.appendChild(icon(mDefs[md][1][mi][1], 18, red ? 'line-red' : 'ink'));
    item.appendChild(await tx(mDefs[md][1][mi][0] === 'Logout' ? 'Log out' : mDefs[md][1][mi][0], 'Body/S', { name: 'label', weight: 'Medium', color: red ? 'line-red' : 'ink' }));
  }
  mList.push(menu);
}
variants(mList, 'Menu', mRow, 24).counterAxisAlignItems = 'MIN';
var mhRow = await section(mCols, 'Menu row hover', { fill: false });
var hovItem = stack(mhRow, { name: 'menu row / hover', pad: [10, 12, 10, 12], gap: 12, align: 'CENTER', radius: 8, fill: 'tile', w: 208 });
hovItem.appendChild(icon('settings', 18, 'ink'));
hovItem.appendChild(await tx('Settings', 'Body/S', { weight: 'Medium' }));
var tgRow = await section(mCols, 'Toggle · on = true / false', { fill: false });
var tgList = [];
for (var tg = 0; tg < 2; tg++) {
  var tgc = rect(null, { component: true, name: 'on=' + (tg ? 'true' : 'false'), w: 44, h: 24, fill: tg ? 'express-blue' : 'steel', radius: 12 });
  shadow(circle(tgc, { name: 'knob', d: 20, x: tg ? 22 : 2, y: 2, fill: 'white' }), 1);
  tgList.push(tgc);
}
variants(tgList, 'Toggle', tgRow, 16);
await react(tgList[0], CLICK, [changeTo(tgList[1], smart(0.2, EASE_OUT))]);
await react(tgList[1], CLICK, [changeTo(tgList[0], smart(0.2, EASE_OUT))]);

// =============================================================================================
// 08 Cards and tickets
var cardB = await board('08', 'Cards and tickets', 'The MetroCard is the app art. Tickets, the station sign, playlist cards, Top songs, the Spotify embed and journal entries are built in Figma so their text, covers and sizes can change.');
var cCols = columns(cardB, 64);
var mcRow = await section(cCols, 'MetroCard · state = default / hover (lifts 8 px)', { fill: false });
var mcList = [];
for (var mc = 0; mc < 2; mc++) {
  var mcc = figma.createComponent(); mcc.name = 'state=' + (mc ? 'hover' : 'default'); mcc.resize(480, 340); mcc.fills = []; mcc.clipsContent = false;
  var mca = art('CardPage', 480, mcc); mca.x = 0; mca.y = mc ? 0 : 8; mca.name = 'card';
  shadow(mca, mc ? 3 : 2);
  mcc.resize(480, Math.ceil(mca.height + 8));
  mcList.push(mcc);
}
variants(mcList, 'MetroCard', mcRow, 32);
await hoverPair(mcList[0], mcList[1]);
var tkRow = await section(cCols, 'Ticket · ticket() in lib.js builds it around any form', { fill: false });
var tk = ticket(tkRow, { w: 360, name: 'Ticket' });
var tkHead = stack(tk.body, { name: 'head', gap: 12, align: 'CENTER', justify: 'SPACE_BETWEEN' }); stretch(tkHead);
tkHead.appendChild(inkWordmark(170));
tkHead.appendChild(await bullet(null, 'T', 'line-purple', 32));
tk.body.appendChild(await tx('Form fields, then the main button, go here.', 'Body/S', { color: 'concrete', w: 280 }));
tk.stub.appendChild(await magStripe(null, 280));
tk.finish();

var sigRow = await section(cardB, 'Sign/Connect Spotify · station sign', { fill: false });
var sig = stack(null, { component: true, name: 'Sign/Connect Spotify', pad: [40, 40, 32, 32], gap: 28, align: 'CENTER', fill: 'ink', radius: 8 });
var sigRule = rect(sig, { name: 'rule', w: 10, h: 2, fill: 'white', opacity: 0.8 });
sigRule.layoutPositioning = 'ABSOLUTE'; sigRule.x = 0; sigRule.y = 12; sigRule.constraints = { horizontal: 'STRETCH', vertical: 'MIN' };
sig.appendChild(icon('arrow-down-left', 72, 'white'));
sig.appendChild(await tx('Connect Spotify\nto SpotiTrac', 'Sign/Large', { color: 'white', name: 'title' }));
var sigEnd = stack(sig, { name: 'bullets', gap: 12, align: 'CENTER' });
sigEnd.appendChild(glyph('spotify', SPOTIFY_SVG, 72));
var sigArrow = stack(sigEnd, { name: 'go', w: 72, h: 72, radius: 36, fill: 'white', align: 'CENTER', justify: 'CENTER' });
sigArrow.appendChild(icon('arrow-right', 40, 'ink'));
sigRow.appendChild(sig);
sigRule.resize(sig.width, 2);

var plRow = await section(cardB, 'Playlist card · state = default / hover / selected', { fill: false });
var pcList = [];
var pcDefs = [['default', 'white', 'ink', 'concrete', 'rule', 'tile'], ['hover', 'cream', 'ink', 'concrete', 'metro-yellow', 'metro-yellow'], ['selected', 'ink', 'white', 'steel', null, 'graphite']];
for (var pcI = 0; pcI < pcDefs.length; pcI++) {
  var d = pcDefs[pcI];
  var card = stack(null, { component: true, name: 'state=' + d[0], pad: [16, 20, 16, 16], gap: 16, align: 'CENTER', fill: d[1], radius: 16, w: 840, h: 88 });
  if (d[4]) { card.strokes = fill(d[4]); card.strokeWeight = d[0] === 'hover' ? 2 : 1; card.strokeAlign = 'INSIDE'; }
  if (d[0] === 'default') shadow(card, 1);
  card.appendChild(await cover(null, 'L', 'line-blue', 56, { name: 'cover', radius: 10 }));
  var ccol = stack(card, { name: 'text', dir: 'V', gap: 2 }); grow(ccol);
  ccol.appendChild(await tx('Late Night Commute', 'Heading/H3', { color: d[2], name: 'title' }));
  ccol.appendChild(await tx('24 songs · 9 journal entries', 'Caption', { color: d[3], name: 'meta' }));
  var go = stack(card, { name: 'go', w: 40, h: 40, radius: 20, fill: d[5], align: 'CENTER', justify: 'CENTER' });
  go.appendChild(icon('arrow-right', 20, d[0] === 'selected' ? 'white' : 'ink'));
  pcList.push(card);
}
variants(pcList, 'Playlist card', plRow, 16, 'V');
await hoverPair(pcList[0], pcList[1]);

// Song row and Top songs
async function songRow(song, rank) {
  var r = stack(null, { component: true, name: 'Song row', pad: [12, 12, 12, 8], gap: 16, align: 'CENTER', radius: 12, w: 792 });
  var rk = await tx(String(rank), 'Sign/Label', { color: 'metro-yellow', name: 'rank', size: 22, lh: 28, align: 'CENTER' });
  rk.textAutoResize = 'NONE'; rk.resize(24, 28); r.appendChild(rk);
  r.appendChild(await cover(null, song[3], song[2], 48, { name: 'cover', radius: 8 }));
  var c2 = stack(r, { name: 'text', dir: 'V', gap: 2 }); grow(c2);
  c2.appendChild(await tx(song[0], 'Body/Strong', { color: 'white', name: 'title' }));
  c2.appendChild(await tx(song[1], 'Caption', { color: 'steel', name: 'artist' }));
  var pillC = stack(r, { name: 'entries', pad: [6, 12, 6, 10], gap: 6, align: 'CENTER', fill: 'graphite', radius: 999 });
  pillC.appendChild(icon('journal', 14, 'metro-yellow'));
  pillC.appendChild(await tx(song[4] + ' entries', 'Caption', { color: 'white', name: 'count' }));
  return r;
}
var srRow = await section(cardB, 'Top songs · 840 wide · rows are Song row', { fill: false });
var songRowC = await songRow(SONGS[1], 1);
var topC = stack(null, { component: true, name: 'Top songs', dir: 'V', pad: [24, 24, 16, 24], gap: 4, fill: 'ink', radius: 20, w: 840 });
var topHead = stack(topC, { name: 'head', gap: 12, align: 'CENTER', pad: [0, 0, 12, 0] }); stretch(topHead);
var kick = stack(topHead, { name: 'kicker', pad: [4, 10, 4, 10], radius: 6, fill: 'metro-yellow' });
kick.appendChild(await tx('TOP 3', 'Sign/Label', { size: 14, lh: 18, name: 'kicker' }));
var tTitle = await tx('Most journaled songs', 'Heading/H2', { color: 'white', name: 'title' }); topHead.appendChild(tTitle); grow(tTitle);
topHead.appendChild(await tx('This month', 'Caption', { color: 'steel', name: 'period' }));
var order3 = [1, 3, 0];
for (var tsI = 0; tsI < 3; tsI++) {
  if (tsI) divider(topC, 'graphite');
  var sgS = SONGS[order3[tsI]];
  var rowI = songRowC.createInstance(); topC.appendChild(rowI); stretch(rowI);
  setText(rowI, 'title', sgS[0]); setText(rowI, 'artist', sgS[1]); setText(rowI, 'count', sgS[4] + ' entries'); setText(rowI, 'rank', String(tsI + 1)); setCover(rowI, 'cover', sgS[3], sgS[2]);
}
srRow.appendChild(topC);
var srSolo = await section(cardB, 'Song row', { fill: false });
var srBg = stack(srSolo, { name: 'on ink', pad: 16, fill: 'ink', radius: 16 }); srBg.appendChild(songRowC);

var smCols = columns(cardB, 64);
var emRow = await section(smCols, 'Spotify embed · fill × 80', { fill: false });
var emb = stack(null, { component: true, name: 'Spotify embed', pad: [12, 16, 12, 12], gap: 16, align: 'CENTER', radius: 12, w: 600, h: 80, clip: true });
emb.fills = [{ type: 'GRADIENT_LINEAR', gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 0.13, g: 0.16, b: 0.22, a: 1 } }, { position: 1, color: { r: 0.08, g: 0.08, b: 0.08, a: 1 } }] }];
emb.appendChild(await cover(null, 'D', 'line-blue', 56, { name: 'cover', radius: 8 }));
var emCol = stack(emb, { name: 'text', dir: 'V', gap: 8 }); grow(emCol);
var emTop = stack(emCol, { name: 'names', dir: 'V', gap: 0 });
emTop.appendChild(await tx('Downtown Local', 'Body/Strong', { color: 'white', name: 'title' }));
emTop.appendChild(await tx('The Transfers', 'Caption', { color: 'steel', name: 'artist' }));
var prog = stack(emCol, { name: 'progress', gap: 10, align: 'CENTER' }); stretch(prog);
var bar = rect(prog, { name: 'bar', w: 100, h: 4, fill: 'steel', opacity: 0.35, radius: 2 }); grow(bar);
var barOn = rect(bar, { name: 'played', w: 1, h: 4, fill: 'white', radius: 2 });
prog.appendChild(await tx('0:00 / 3:41', 'Micro', { color: 'steel', name: 'time' }));
var playC = stack(emb, { name: 'play', w: 40, h: 40, radius: 20, fill: 'white', align: 'CENTER', justify: 'CENTER' });
playC.appendChild(icon('play', 18, 'ink'));
emb.appendChild(glyph('spotify', SPOTIFY_SVG, 22));
emRow.appendChild(emb);

var jeRow = await section(smCols, 'Journal entry · a stop on the song’s line', { fill: false });
var je = stack(null, { component: true, name: 'Journal entry', gap: 16, w: 560, pad: [0, 0, 20, 0] });
je.counterAxisAlignItems = 'MIN';
var stop = rect(je, { name: 'stop', w: 16, h: 40 });
stop.layoutSizingVertical = 'FILL';
var lineR = rect(stop, { name: 'line', x: 7, y: 0, w: 2, h: 40, fill: 'rule' }); lineR.constraints = { horizontal: 'MIN', vertical: 'STRETCH' };
circle(stop, { name: 'dot', d: 14, x: 1, y: 4, fill: 'white', stroke: 'line-purple', strokeWeight: 3 });
var jcol = stack(je, { name: 'text', dir: 'V', gap: 4 }); grow(jcol);
var jt = await tx(ENTRIES[0][0], 'Body/M', { name: 'entry', w: 500 }); jcol.appendChild(jt); stretch(jt);
jcol.appendChild(await tx(ENTRIES[0][1], 'Micro', { color: 'concrete', name: 'timestamp' }));
jeRow.appendChild(je);

var smCols2 = columns(cardB, 64);
var toRow = await section(smCols2, 'Toast', { fill: false });
var toast = stack(null, { component: true, name: 'Toast', pad: [12, 22, 12, 12], gap: 12, align: 'CENTER', fill: 'ink', radius: 999 });
shadow(toast, 2);
var tck = stack(toast, { name: 'check', w: 28, h: 28, radius: 14, fill: 'line-green', align: 'CENTER', justify: 'CENTER' });
tck.appendChild(icon('check', 16, 'white'));
toast.appendChild(await tx('Entry saved to your journal', 'Body/S', { color: 'white', name: 'message', weight: 'Semi Bold' }));
toRow.appendChild(toast);
var stRow = await section(smCols2, 'Stat tile', { fill: false });
var stat = stack(null, { component: true, name: 'Stat tile', dir: 'V', pad: [20, 20, 20, 20], gap: 4, fill: 'white', radius: 16, stroke: 'rule', w: 200 });
stat.appendChild(await tx('48', 'Display/L', { name: 'value' }));
stat.appendChild(await tx('JOURNAL ENTRIES', 'Overline', { name: 'label', color: 'concrete' }));
stRow.appendChild(stat);

// =============================================================================================
// 09 Navigation
var navB = await board('09', 'Navigation', 'The toolbar sits on every signed-in screen: logo (home), settings, profile and share, each opening a Menu. The rider card is the sidebar: who you are, your numbers, your top playlist.');
var tbRowN = await section(navB, 'Toolbar · 1440 × 72 · menu = none / settings / profile / share (the open menu hangs below the bar)', { fill: false });
var tbList = [];
var tbMenus = ['none', 'settings', 'profile', 'share'];
var ICON_X = { settings: 1264, profile: 1316, share: 1368 };
for (var tm = 0; tm < tbMenus.length; tm++) {
  var tbar = rect(null, { component: true, name: 'menu=' + tbMenus[tm], w: 1440, h: TOOLBAR_H, fill: 'black' });
  rect(tbar, { name: 'rule', y: 8, w: 1440, h: 1, fill: 'white', opacity: 0.5 });
  var tlogo = (await component('Logo/Wordmark')).createInstance(); tbar.appendChild(tlogo); tlogo.rescale(176 / tlogo.width); tlogo.x = 40; tlogo.y = Math.round(40 - tlogo.height / 2); tlogo.name = 'logo';
  var keysI = ['settings', 'profile', 'share'];
  for (var kI = 0; kI < 3; kI++) {
    var ibn = await instance('Icon button', { icon: keysI[kI], state: tbMenus[tm] === keysI[kI] ? 'hover' : 'default' }, tbar, ICON_X[keysI[kI]], 20);
    ibn.name = keysI[kI];
  }
  if (tbMenus[tm] !== 'none') {
    var tmenu = await instance('Menu', { kind: tbMenus[tm] }, tbar); tmenu.name = 'menu';
    tmenu.x = ICON_X[tbMenus[tm]] + 40 - tmenu.width; tmenu.y = TOOLBAR_H + 8;
  }
  tbar.clipsContent = false;
  tbList.push(tbar);
}
var tbSet = variants(tbList, 'Toolbar', tbRowN, 140, 'V');
tbSet.paddingBottom = 140; tbSet.clipsContent = false;
await note(navB, 'Clicking an icon button swaps the instance to its menu variant; clicking it again closes it. pages.js wires the menu rows to the Profile, Settings and Share screens and the logo to Home.', 900);

// Rider card (sidebar)
var sbRow = await section(navB, 'Sidebar · rider card · 320 × auto', { fill: false });
var sb = stack(null, { component: true, name: 'Sidebar', dir: 'V', w: SIDEBAR_W, fill: 'white', radius: 20, stroke: 'rule', clip: true });
shadow(sb, 1);
var sbHead = rect(sb, { name: 'header', w: SIDEBAR_W, h: 132 });
rect(sbHead, { name: 'yellow', w: SIDEBAR_W, h: 84, fill: 'metro-yellow' });
rect(sbHead, { name: 'stripe blue', y: 84, w: SIDEBAR_W, h: 8, fill: 'line-blue' });
rect(sbHead, { name: 'stripe orange', y: 92, w: SIDEBAR_W, h: 8, fill: 'line-orange' });
var sbWm = inkWordmark(120, sbHead); sbWm.x = 24; sbWm.y = 22;
var sbAv = await bullet(sbHead, 'T', 'line-purple', 80, { name: 'avatar', x: 24, y: 48 });
sbAv.strokes = fill('white'); sbAv.strokeWeight = 4; sbAv.strokeAlign = 'OUTSIDE';
layer(sbAv, 'letter').name = 'initial';
var sbBody = stack(sb, { name: 'body', dir: 'V', gap: 20, pad: [8, 24, 24, 24] }); stretch(sbBody);
var who = stack(sbBody, { name: 'who', dir: 'V', gap: 2 });
who.appendChild(await tx(USER.name, 'Heading/H2', { name: 'username' }));
who.appendChild(await tx('Riding since Oct 2026', 'Caption', { color: 'concrete', name: 'since' }));
divider(sbBody, 'rule', true);
var statsL = stack(sbBody, { name: 'stats', dir: 'V', gap: 14 }); stretch(statsL);
var sbStats = [['L', 'line-blue', 'Playlists', USER.playlists, 'playlists'], ['T', 'line-purple', 'Journal entries', USER.entries, 'entries'], ['S', 'line-orange', 'Songs journaled', USER.songs, 'songs']];
for (var ss = 0; ss < sbStats.length; ss++) {
  var srow = stack(statsL, { name: sbStats[ss][2], gap: 12, align: 'CENTER' }); stretch(srow);
  srow.appendChild(await bullet(null, sbStats[ss][0], sbStats[ss][1], 28));
  var sl = await tx(sbStats[ss][2], 'Body/S', { color: 'concrete' }); srow.appendChild(sl); grow(sl);
  srow.appendChild(await tx(String(sbStats[ss][3]), 'Heading/H3', { name: sbStats[ss][4], weight: 'Bold' }));
}
divider(sbBody, 'rule', true);
var topP = stack(sbBody, { name: 'top playlist', dir: 'V', gap: 10 }); stretch(topP);
topP.appendChild(await tx('TOP PLAYLIST', 'Overline', { color: 'concrete' }));
var tpr = stack(topP, { name: 'row', gap: 12, align: 'CENTER' });
tpr.appendChild(await cover(null, 'L', 'line-blue', 44, { name: 'cover', radius: 8 }));
var tpc = stack(tpr, { name: 'text', dir: 'V', gap: 0 });
tpc.appendChild(await tx(USER.top, 'Body/Strong', { name: 'top playlist' }));
tpc.appendChild(await tx(USER.topEntries + ' journal entries', 'Caption', { color: 'concrete', name: 'top entries' }));
sbBody.appendChild(await magStripe(null, 272));
sbRow.appendChild(sb);
await note(sbRow, 'Editable layers: avatar/initial, username, since, playlists, entries, songs, cover, top playlist, top entries.', 320);

// =============================================================================================
// 10 Imagery and motion
var imgB = await board('10', 'Imagery and motion', 'The splash plays SpotiTrac.mp4. Figma only takes real video in a paid Pro team file, so Hero/Train is a 12-frame flipbook cut from the video that loops on its own. The station wall is drawn as vector tiles: flat 3 x 6 subway tiles in a running bond with a mosaic trim band.');
var hList = [];
for (var fr = 0; fr < 12; fr++) {
  var hc = figma.createComponent(); hc.name = 'frame=' + (fr < 10 ? '0' : '') + fr; hc.resize(W, H); hc.clipsContent = true; hc.fills = fill('black');
  picture(hc, 'Frame' + (fr < 10 ? '0' : '') + fr, { name: 'footage', x: -fr * 10, y: -10, w: 1840, h: 1044, mode: 'FILL' });
  var shade = rect(hc, { name: 'shade', w: W, h: H });
  shade.fills = [{ type: 'GRADIENT_LINEAR', gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { r: 0, g: 0, b: 0, a: 0.35 } }, { position: 1, color: { r: 0, g: 0, b: 0, a: 0.9 } }] }];
  hList.push(hc);
}
var heroSet = figma.combineAsVariants(hList, page);
heroSet.name = 'Hero/Train';
heroSet.layoutMode = 'HORIZONTAL'; heroSet.layoutWrap = 'WRAP'; heroSet.primaryAxisSizingMode = 'FIXED'; heroSet.counterAxisSizingMode = 'AUTO';
heroSet.itemSpacing = 40; heroSet.counterAxisSpacing = 40; heroSet.paddingTop = 40; heroSet.paddingLeft = 40; heroSet.paddingRight = 40; heroSet.paddingBottom = 40;
heroSet.resize(4 * W + 3 * 40 + 80, heroSet.height);
heroSet.fills = fill('ink');
for (var hf = 0; hf < 12; hf++) await react(hList[hf], after(0.35), [changeTo(hList[(hf + 1) % 12], hf === 11 ? null : smart(0.35, LINEAR))]);
var hRow = await section(imgB, 'Hero/Train · plays itself · frames 00 to 11, about 2 s apart', { fill: false });
var heroPrev = heroSet.defaultVariant.createInstance(); hRow.appendChild(heroPrev); heroPrev.rescale(0.5);
var thumbs = stack(hRow, { name: 'frames', gap: 12, wrap: true, w: 744 }); thumbs.counterAxisSpacing = 12;
for (var th = 0; th < 12; th++) picture(thumbs, 'Frame' + (th < 10 ? '0' : '') + th, { name: 'frame ' + th, w: 240, h: 120, radius: 8 });
var iCols = columns(imgB, 64);
var ldRow = await section(iCols, 'Loader · three bullets, loops', { fill: false });
var ldList = [];
var ldTokens = ['line-blue', 'line-orange', 'line-purple'];
for (var ls = 0; ls < 3; ls++) {
  var lc = rect(null, { component: true, name: 'step=' + (ls + 1), w: 120, h: 56 });
  for (var lb = 0; lb < 3; lb++) await bullet(lc, ['S', 'T', 'R'][lb], ldTokens[lb], 28, { name: 'b' + lb, x: lb * 44, y: lb === ls ? 4 : 24 });
  ldList.push(lc);
}
var ldSet = variants(ldList, 'Loader', ldRow, 24);
ldSet.fills = fill('ink');
for (var lt = 0; lt < 3; lt++) await react(ldList[lt], after(0.18), [changeTo(ldList[(lt + 1) % 3], smart(0.18, EASE_OUT))]);
var wRow = await section(iCols, 'Background/Station wall · tone = dark (default) / light · vector tiles, sharp at any size', { fill: false });
var wl = wallSet.children[0].createInstance(); wRow.appendChild(wl); wl.rescale(0.3);
var wd = wallSet.children[1].createInstance(); wRow.appendChild(wd); wd.rescale(0.3);
var moRow = await section(imgB, 'Motion tokens', { dir: 'V', gap: 0, fill: false });
for (var mo = 0; mo < MOTION.length; mo++) {
  var mr = stack(moRow, { name: MOTION[mo][0], pad: [12, 0, 12, 0], gap: 24, w: 1100, align: 'CENTER' });
  mr.strokes = fill('rule'); mr.strokeTopWeight = 0; mr.strokeLeftWeight = 0; mr.strokeRightWeight = 0; mr.strokeBottomWeight = 1;
  var mt = await tx(MOTION[mo][0], 'Body/Strong', { w: 200 }); mr.appendChild(mt);
  var mv = await tx(MOTION[mo][1], 'Body/S', { w: 460 }); mr.appendChild(mv);
  mr.appendChild(await tx(MOTION[mo][2], 'Body/S', { color: 'concrete' }));
}

// ---- Lay the boards out: two columns, the Hero set to the right.
var colY = [0, 0];
for (var bi2 = 0; bi2 < boards.length; bi2++) {
  var c3 = colY[0] <= colY[1] ? 0 : 1;
  boards[bi2].x = c3 * (BOARD_W + 120);
  boards[bi2].y = colY[c3];
  colY[c3] += boards[bi2].height + 120;
}
heroSet.x = 2 * (BOARD_W + 120); heroSet.y = 0;
wallSet.x = heroSet.x; wallSet.y = heroSet.height + 240;
await tx('Hero/Train · component set at full size', 'Display/L', { parent: page, x: heroSet.x, y: -90, color: 'white' });

var out = [];
for (var e = 0; e < boards.length; e++) {
  var fname = 'assets-' + boards[e].name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png';
  if (await png(boards[e], fname, 0.75)) out.push(fname);
}
var iconSizes = [512, 192, 32];
for (var isz = 0; isz < iconSizes.length; isz++) if (await png(icon512, 'app-icon-' + iconSizes[isz] + '.png', iconSizes[isz] / 200)) out.push('app-icon-' + iconSizes[isz]);
return { boards: boards.length, exported: out };
