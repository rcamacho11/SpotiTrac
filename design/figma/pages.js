// The "Pages" page: every SpotiTrac screen at 1440 wide, built from the Assets components and
// wired as a prototype. Press Play on the page (flow "SpotiTrac · full ride") to use it.
//
//   node <bridge>/run.js assets.gen.js lib.js pages.js --out exports      (after assets.js)
//
// Flow: Splash (the train video loops) → MetroCard → Login ⇄ Sign up → Connect Spotify →
// Connecting (auto) → Home → All playlists / Playlist → Write an entry → Entry saved (toast) →
// Profile, Settings, Share playlist (toolbar menus) → Link copied. Log out goes back to the MetroCard.
// Hover states come from the components. The toolbar menus are Toolbar variants, so they work on
// every screen; this script wires their rows to the screens below.

await setup();
var pg = await h.page(PAGE_PAGES);
pg.children.slice().forEach(function (n) { n.remove(); });
pg.backgrounds = [{ type: 'SOLID', color: h.hex('#1C1C1C') }];

// Figma only navigates to frames on the component's own page, so the screens use a copy of the
// Toolbar set that lives here, wired below. The one on Assets stays the design reference.
var TB = (await component('Toolbar')).clone();
pg.appendChild(TB);
TB.name = 'Toolbar (prototype copy)';
TB.x = 0; TB.y = -1400;
function tbVariant(value) { return TB.children.filter(function (c) { return c.name === 'menu=' + value; })[0]; }

var S = {};
var order = [];
function screen(key, title, height, token) {
  var f = rect(pg, { name: title, w: W, h: height || H, fill: token || 'paper', clip: true });
  S[key] = f; order.push(f);
  return f;
}
// The station wall: the vector tile component, light or dark.
async function wall(f, tone) {
  var wl = await instance('Background/Station wall', { tone: tone || 'dark' }, f, 0, 0);
  wl.name = 'wall';
  return wl;
}
async function toolbar(f) {
  var t = tbVariant('none').createInstance(); f.appendChild(t); t.x = 0; t.y = 0;
  t.name = 'Toolbar';
  return t;
}
// The toolbar (and a toast) go on top and stay put while the page scrolls.
function pinToolbar(f) {
  var pinned = ['Toast', 'Toolbar'].map(function (name) { return f.findChild(function (n) { return n.name === name; }); }).filter(function (n) { return n; });
  pinned.forEach(function (n) { f.appendChild(n); });
  f.numberOfFixedChildren = pinned.length;
}
var TOP = TOOLBAR_H + 40;
async function sidebar(f) {
  var s = await instance('Sidebar', null, f, CONTAINER_X, TOP);
  s.name = 'Sidebar';
  return s;
}
function column(f, x, y, w, gap) {
  return stack(f, { name: 'main', dir: 'V', gap: gap === undefined ? 32 : gap, x: x, y: y, w: w });
}
function center(node, f, y) { node.x = Math.round((f.width - node.width) / 2); if (y !== undefined) node.y = y; return node; }
function middle(node, f) { node.y = Math.round((f.height - node.height) / 2); return node; }
// Grows a screen so its main column ends 80 above the bottom.
function fit(f, m) { var need = Math.max(H, Math.ceil(m.y + m.height + 80)); if (need > f.height) { f.resize(W, need); f.children.forEach(function (c) { if (c.name === 'wall' || c.name === 'wash') c.resize(W, need); }); } }

// Click wiring that keeps whatever hover the component already has.
var wired = 0;
async function link(node, action, trigger) {
  var keep = (node.reactions || []).filter(function (r) { return !r.trigger || r.trigger.type !== (trigger || CLICK).type; });
  keep.push({ trigger: trigger || CLICK, actions: [action] });
  try { await node.setReactionsAsync(keep); }
  catch (e) {
    var top = node; while (top.parent && top.parent.type !== 'PAGE') top = top.parent;
    throw new Error('Could not link ' + node.name + ' (' + node.type + ' on ' + top.name + '): ' + e.message);
  }
  wired++;
}

async function button(kind, label, parent, props) {
  var b = await instance('Button/' + kind, props || null, parent);
  if (label) setText(b, 'label', label);
  b.name = label ? label.toLowerCase() : kind.toLowerCase();
  return b;
}
async function textButton(label, dir, parent) {
  var b = await instance('Button/Text', { direction: dir || 'next' }, parent);
  setText(b, 'label', label);
  b.name = label.toLowerCase();
  return b;
}
async function field(parent, labelText, value, state) {
  var f = await instance('Field', { state: state || 'empty' }, parent);
  setText(f, 'label', labelText); setText(f, 'value', value);
  f.name = labelText.toLowerCase();
  stretch(f);
  return f;
}
async function playlistCard(parent, pl, state, entries) {
  var c = await instance('Playlist card', { state: state || 'default' }, parent);
  c.name = 'Playlist · ' + pl[0];
  setText(c, 'title', pl[0]);
  setText(c, 'meta', pl[1] + ' songs · ' + (entries === undefined ? Math.round(pl[1] / 3) : entries) + ' journal entries');
  setCover(c, 'cover', pl[3], pl[2]);
  return c;
}
// onDark: white title, steel kicker and sub, for text that sits straight on the station wall.
async function heading(parent, title, kicker, sub, style, onDark) {
  var hd = stack(parent, { name: 'heading', dir: 'V', gap: 8 });
  if (kicker) hd.appendChild(await tx(kicker, 'Overline', { color: onDark ? 'metro-yellow' : 'concrete', name: 'kicker' }));
  hd.appendChild(await tx(title, style || 'Heading/H1', { name: 'title', color: onDark ? 'white' : 'ink' }));
  if (sub) hd.appendChild(await tx(sub, 'Body/L', { color: onDark ? 'steel' : 'concrete', name: 'sub', w: 560 }));
  return hd;
}
// A short route on the dark wall: done stops in white, the current one in yellow, the rest open.
async function route(parent, stops, current) {
  var r = stack(parent, { name: 'route', dir: 'V', gap: 0 });
  for (var i = 0; i < stops.length; i++) {
    if (i) {
      var seg = rect(r, { name: 'segment', w: 16, h: 18 });
      rect(seg, { name: 'line', x: 7, y: 0, w: 2, h: 18, fill: i <= current ? 'white' : 'concrete' });
    }
    var row = stack(r, { name: stops[i], gap: 12, align: 'CENTER' });
    var dot = rect(row, { name: 'dot', w: 16, h: 16, radius: 8, fill: i < current ? 'white' : (i === current ? 'metro-yellow' : 'black') });
    dot.strokes = fill(i < current ? 'white' : (i === current ? 'metro-yellow' : 'steel')); dot.strokeWeight = 2; dot.strokeAlign = 'INSIDE';
    row.appendChild(await tx(stops[i], i === current ? 'Body/Strong' : 'Body/S', { color: i > current ? 'steel' : 'white' }));
  }
  return r;
}
var STOPS = ['Get your ticket', 'Connect Spotify', 'Start your journal'];

// =============================================================================================
// 01 Splash: the train flipbook plays behind the logo.
var splash = screen('splash', '01 Splash', H, 'black');
var hero = await instance('Hero/Train', null, splash, 0, 0); hero.name = 'Hero/Train';
var sCol = stack(splash, { name: 'content', dir: 'V', gap: 32, align: 'CENTER', w: 1100 });
var sWm = await instance('Logo/Wordmark', null, sCol); sWm.rescale(420 / sWm.width); sWm.name = 'logo';
var sText = stack(sCol, { name: 'text', dir: 'V', gap: 20, align: 'CENTER' });
sText.appendChild(await tx('Next stop: your music journal.', 'Display/Hero', { color: 'white', align: 'CENTER', w: 1000, name: 'headline' }));
sText.appendChild(await tx('Write a line for every song on your Spotify playlists, and see which ones you keep coming back to.', 'Body/L', { color: 'white', opacity: 0.8, align: 'CENTER', w: 600, name: 'sub' }));
var sGo = await instance('Button/Sign', null, sCol); sGo.name = 'board'; setText(sGo, 'label', 'Board now');
center(sCol, splash); middle(sCol, splash);
var sBul = stack(splash, { name: 'lines', gap: 8 });
var bLetters = [['S', 'spotify'], ['T', 'line-purple'], ['R', 'line-blue'], ['A', 'line-orange'], ['C', 'metro-yellow']];
for (var bl = 0; bl < bLetters.length; bl++) sBul.appendChild(await bullet(null, bLetters[bl][0], bLetters[bl][1], 28));
center(sBul, splash, H - 72);

// =============================================================================================
// 02 MetroCard: tap the card to log in.
var card = screen('card', '02 MetroCard');
await wall(card);
var cCol = stack(card, { name: 'content', dir: 'V', gap: 40, align: 'CENTER' });
var cHead = stack(cCol, { name: 'heading', dir: 'V', gap: 12, align: 'CENTER' });
cHead.appendChild(await tx('Tap your MetroCard to board.', 'Display/XL', { align: 'CENTER', name: 'headline', color: 'white' }));
cHead.appendChild(await tx('Already riding? Tap the card to log in. New here? Get a ticket below.', 'Body/L', { align: 'CENTER', color: 'steel', w: 640 }));
var metro = await instance('MetroCard', null, cCol); metro.name = 'MetroCard';
var cNew = await textButton('New rider? Get a ticket', 'next', cCol);
layer(cNew, 'label').fills = fill('white');
cNew.findAll(function (n) { return n.type === 'VECTOR'; }).forEach(function (v) { v.strokes = fill('white'); });
center(cCol, card); middle(cCol, card);

// =============================================================================================
// 03 Login and 04 Sign up: a headline and route on the left, the ticket holding the form on the right.
async function authScreen(key, title, headline, sub, current, build) {
  var f = screen(key, title);
  await wall(f);
  var left = stack(f, { name: 'intro', dir: 'V', gap: 40, w: 520 });
  var hd = await heading(left, headline, 'SPOTITRAC', sub, 'Display/XL', true);
  var ht = hd.findChild(function (n) { return n.name === 'title'; }); ht.textAutoResize = 'HEIGHT'; ht.resize(520, ht.height);
  left.appendChild(await route(null, STOPS, current));
  left.x = 160; middle(left, f);
  var t = ticket(f, { w: 440, name: 'ticket' });
  var head = stack(t.body, { name: 'head', align: 'CENTER', justify: 'SPACE_BETWEEN' }); stretch(head);
  head.appendChild(inkWordmark(150));
  var refs = await build(t);
  t.finish();
  t.frame.x = W - 160 - 440; middle(t.frame, f);
  return refs;
}
function orRow(parent) {
  var r = stack(parent, { name: 'or', gap: 12, align: 'CENTER' }); stretch(r);
  divider(r);
  return r;
}
var login = await authScreen('login', '03 Login', 'Welcome back, rider.', 'Log in to pick up your journal where you left it.', 0, async function (t) {
  t.body.appendChild(await tx('Log in', 'Heading/H2', {}));
  await field(t.body, 'EMAIL', 'you@example.com');
  await field(t.body, 'PASSWORD', 'Your password');
  var b = await button('Primary', 'LOG IN', t.body); stretch(b);
  var or = orRow(t.body); or.appendChild(await tx('or', 'Caption', { color: 'concrete' })); divider(or);
  var sp = await button('Spotify', null, t.body); stretch(sp); sp.name = 'spotify';
  var row = stack(t.stub, { name: 'switch', align: 'CENTER', justify: 'SPACE_BETWEEN' }); stretch(row);
  row.appendChild(await tx('New to SpotiTrac?', 'Body/S', { color: 'concrete' }));
  var sw = await textButton('Get a ticket', 'next', row);
  t.stub.appendChild(await magStripe(null, 360));
  return { go: b, spotify: sp, other: sw };
});
var signup = await authScreen('signup', '04 Sign up', 'Get your ticket.', 'One account for your journal. Spotify connects at the next stop.', 0, async function (t) {
  t.body.appendChild(await tx('Create your account', 'Heading/H2', {}));
  await field(t.body, 'USERNAME', 'trackrider', 'filled');
  await field(t.body, 'EMAIL', 'you@example.com');
  var two = stack(t.body, { name: 'passwords', gap: 16 }); stretch(two);
  var p1 = await field(two, 'PASSWORD', '8+ characters'); var p2 = await field(two, 'CONFIRM', 'Once more');
  var b = await button('Primary', 'SIGN UP', t.body); stretch(b);
  var row = stack(t.stub, { name: 'switch', align: 'CENTER', justify: 'SPACE_BETWEEN' }); stretch(row);
  row.appendChild(await tx('Already riding?', 'Body/S', { color: 'concrete' }));
  var sw = await textButton('Log in', 'next', row);
  t.stub.appendChild(await magStripe(null, 360));
  return { go: b, other: sw };
});

// =============================================================================================
// 05 Connect Spotify: the station sign.
var connect = screen('connect', '05 Connect Spotify');
await wall(connect);
var kCol = stack(connect, { name: 'content', dir: 'V', gap: 40, align: 'CENTER' });
var sign = await instance('Sign/Connect Spotify', null, kCol); sign.name = 'sign';
var perks = stack(kCol, { name: 'what we read', dir: 'V', gap: 20, pad: [32, 40, 32, 40], fill: 'white', radius: 20, stroke: 'rule', w: 640 });
shadow(perks, 1);
perks.appendChild(await tx('SpotiTrac will be able to', 'Heading/H2', {}));
var perkList = ['See your playlists and the songs in them', 'Play song previews while you write', 'Keep your journal here. Nothing is posted to Spotify.'];
var perkTok = ['spotify', 'line-blue', 'line-purple'];
for (var pk = 0; pk < perkList.length; pk++) {
  var prow = stack(perks, { name: 'perk', gap: 16, align: 'CENTER' });
  prow.appendChild(await bullet(null, String(pk + 1), perkTok[pk], 32));
  prow.appendChild(await tx(perkList[pk], 'Body/M', {}));
}
perks.appendChild(await tx('You can disconnect any time in Settings.', 'Caption', { color: 'concrete' }));
var cGo = await instance('Button/Sign', null, kCol); cGo.name = 'continue';
center(kCol, connect); middle(kCol, connect);

// =============================================================================================
// 06 Connecting: moves on by itself.
var wait = screen('wait', '06 Connecting', H, 'black');
await wall(wait, 'dark');
var wCol = stack(wait, { name: 'content', dir: 'V', gap: 28, align: 'CENTER' });
wCol.appendChild(glyph('spotify', SPOTIFY_SVG, 88));
var loader = await instance('Loader', null, wCol); loader.name = 'loader';
var wTxt = stack(wCol, { name: 'text', dir: 'V', gap: 8, align: 'CENTER' });
wTxt.appendChild(await tx('Connecting to Spotify…', 'Heading/H1', { color: 'white', align: 'CENTER' }));
wTxt.appendChild(await tx('Loading your playlists. Stand clear of the closing doors.', 'Body/M', { color: 'steel', align: 'CENTER' }));
center(wCol, wait); middle(wCol, wait);

// =============================================================================================
// 07 Home
var home = screen('home', '07 Home');
await toolbar(home);
await sidebar(home);
var hm = column(home, MAIN_X, TOP, MAIN_W, 32);
await heading(hm, 'Welcome back, ' + USER.name + '.', 'GOOD EVENING', null);
var top = await instance('Top songs', null, hm); top.name = 'Top songs'; stretch(top);
var plSec = stack(hm, { name: 'playlists', dir: 'V', gap: 16 }); stretch(plSec);
var plHead = stack(plSec, { name: 'header', align: 'CENTER', justify: 'SPACE_BETWEEN' }); stretch(plHead);
plHead.appendChild(await tx('Your playlists', 'Heading/H2', { name: 'title' }));
var seeAll = await textButton('See all ' + PLAYLISTS.length, 'next', plHead);
var homeCards = [];
for (var hc = 0; hc < 3; hc++) { var c0 = await playlistCard(plSec, PLAYLISTS[hc], 'default'); stretch(c0); homeCards.push(c0); }
fit(home, hm);
pinToolbar(home);

// =============================================================================================
// 08 All playlists
var all = screen('all', '08 All playlists');
await toolbar(all);
await sidebar(all);
var am = column(all, MAIN_X, TOP, MAIN_W, 24);
var back = await textButton('Home', 'back', am);
await heading(am, 'All playlists', null, PLAYLISTS.length + ' playlists · ' + USER.entries + ' journal entries', 'Display/XL');
var grid = stack(am, { name: 'grid', gap: 16, wrap: true, w: MAIN_W });
grid.counterAxisSpacing = 16;
var allCards = [];
for (var ac = 0; ac < PLAYLISTS.length; ac++) {
  var cc = await playlistCard(grid, PLAYLISTS[ac], 'default');
  cc.resize((MAIN_W - 16) / 2, cc.height);
  allCards.push(cc);
}
fit(all, am);
pinToolbar(all);

// =============================================================================================
// 09 Playlist, 10 Entry saved (toast), 11 Entry saved (settled)
var NEW_ENTRY = ['Felt like the whole car was listening.', 'Just now'];
async function trackBlock(parent, song, entries) {
  var blk = stack(parent, { name: 'Track · ' + song[0], dir: 'V', gap: 20, pad: 16, fill: 'white', radius: 20, stroke: 'rule' });
  stretch(blk);
  var emb = await instance('Spotify embed', null, blk); stretch(emb);
  setText(emb, 'title', song[0]); setText(emb, 'artist', song[1]); setText(emb, 'time', '0:00 / ' + song[5]);
  setCover(emb, 'cover', song[3], song[2]);
  var list = stack(blk, { name: 'entries', dir: 'V', gap: 0, pad: [0, 8, 0, 8] }); stretch(list);
  if (!entries.length) list.appendChild(await tx('No entries yet. Be the first stop on this line.', 'Body/S', { color: 'concrete', name: 'empty' }));
  for (var i = 0; i < entries.length; i++) {
    var je = await instance('Journal entry', null, list); stretch(je);
    setText(je, 'entry', entries[i][0]); setText(je, 'timestamp', entries[i][1]);
    var dot = je.findOne(function (n) { return n.name === 'dot'; }); dot.strokes = fill(song[2]);
    if (i === entries.length - 1) je.paddingBottom = 4;
  }
  var row = stack(blk, { name: 'write row', gap: 12, align: 'CENTER' }); stretch(row);
  var inp = await instance('Journal input', null, row); inp.name = 'journal input'; inp.layoutGrow = 1;
  var wr = await button('Dark', 'WRITE', row);
  return { block: blk, write: wr };
}
async function playlistScreen(key, title, withNew, toast) {
  var f = screen(key, title);
  await toolbar(f);
  await sidebar(f);
  var m = column(f, MAIN_X, TOP, MAIN_W, 24);
  var bk = await textButton('Your playlists', 'back', m);
  var pl0 = PLAYLISTS[0];
  var heroC = stack(m, { name: 'playlist header', gap: 28, pad: [28, 32, 36, 28], align: 'CENTER', fill: 'ink', radius: 20, clip: true }); stretch(heroC);
  heroC.appendChild(await cover(null, pl0[3], pl0[2], 112, { name: 'cover', radius: 16 }));
  var hcol = stack(heroC, { name: 'text', dir: 'V', gap: 6 });
  hcol.appendChild(await tx('PLAYLIST', 'Overline', { color: 'metro-yellow' }));
  hcol.appendChild(await tx(pl0[0], 'Display/L', { color: 'white', name: 'title' }));
  hcol.appendChild(await tx(pl0[1] + ' songs · ' + (withNew ? 10 : 9) + ' journal entries', 'Body/M', { color: 'steel', name: 'meta' }));
  var hstripe = rect(heroC, { name: 'stripe', w: 10, h: 8, fill: pl0[2] });
  hstripe.layoutPositioning = 'ABSOLUTE'; hstripe.resize(heroC.width, 8); hstripe.x = 0; hstripe.y = heroC.height - 8; hstripe.constraints = { horizontal: 'STRETCH', vertical: 'MAX' };
  var sh = stack(m, { name: 'songs header', gap: 12, align: 'BASELINE' });
  sh.appendChild(await tx('Songs', 'Heading/H2', {}));
  sh.appendChild(await tx('4 of ' + pl0[1], 'Body/M', { color: 'concrete' }));
  var firstEntries = withNew ? ENTRIES.concat([NEW_ENTRY]) : ENTRIES;
  var t0 = await trackBlock(m, SONGS[0], firstEntries);
  var t1 = await trackBlock(m, SONGS[1], [['Skipped it for months. Now it is the one I wait for.', 'Nov 19, 2026 · 6:02 PM']]);
  await trackBlock(m, SONGS[2], []);
  await trackBlock(m, SONGS[3], []);
  fit(f, m);
  if (toast !== undefined) {
    var ts = await instance('Toast', null, f); ts.name = 'Toast';
    center(ts, f, H - 88);
    if (!toast) ts.opacity = 0;
  }
  pinToolbar(f);
  return { frame: f, back: bk, write: t0.write, write2: t1.write };
}
var pl = await playlistScreen('playlist', '09 Playlist', false);
var saved = await playlistScreen('saved', '10 Entry saved', true, true);
var settled = await playlistScreen('settled', '11 Entry saved · settled', true, false);

// =============================================================================================
// 12 Profile: the rider's ticket on the left, their journal on the right.
var prof = screen('profile', '12 Profile');
await toolbar(prof);
var pt = ticket(prof, { w: 400, name: 'rider ticket', gap: 24 });
var pHead = stack(pt.body, { name: 'who', gap: 20, align: 'CENTER' });
var pAv = await bullet(pHead, 'T', 'line-purple', 88, { name: 'avatar' });
var pWho = stack(pHead, { name: 'text', dir: 'V', gap: 4 });
pWho.appendChild(await tx(USER.name, 'Heading/H1', { name: 'username' }));
var conn = stack(pWho, { name: 'spotify', gap: 6, align: 'CENTER' });
conn.appendChild(glyph('spotify', SPOTIFY_SVG, 16));
conn.appendChild(await tx('Spotify connected', 'Caption', { color: 'concrete' }));
var sGrid = stack(pt.body, { name: 'stats', gap: 16, wrap: true }); stretch(sGrid); sGrid.counterAxisSpacing = 16;
var stats = [[USER.playlists, 'PLAYLISTS'], [USER.entries, 'ENTRIES'], [USER.songs, 'SONGS'], [USER.streak, 'DAY STREAK']];
for (var sti = 0; sti < stats.length; sti++) {
  var tile = await instance('Stat tile', null, sGrid);
  setText(tile, 'value', stats[sti][0]); setText(tile, 'label', stats[sti][1]);
  tile.resize(152, tile.height); tile.fills = fill('paper'); tile.strokes = [];
}
var since = stack(pt.stub, { name: 'since', align: 'CENTER', justify: 'SPACE_BETWEEN' }); stretch(since);
since.appendChild(await tx('RIDER SINCE', 'Overline', { color: 'concrete' }));
since.appendChild(await tx('OCT 2026', 'Overline', {}));
pt.stub.appendChild(await magStripe(null, 320));
pt.finish();
pt.frame.x = CONTAINER_X; pt.frame.y = TOP;
var pm = column(prof, CONTAINER_X + 400 + 64, TOP, CONTAINER_W - 400 - 64, 24);
await heading(pm, 'My profile', null, null, 'Display/XL');
pm.appendChild(await tx('Recent entries', 'Heading/H2', {}));
var recent = [[SONGS[1], 'Spring Playlist', 'Skipped it for months. Now it is the one I wait for.', 'Nov 19'], [SONGS[0], 'Late Night Commute', ENTRIES[0][0], 'Nov 28'], [SONGS[3], 'Express to Focus', 'Two stops of pure focus.', 'Nov 30']];
var rList = stack(pm, { name: 'recent', dir: 'V', gap: 12 }); stretch(rList);
for (var re = 0; re < recent.length; re++) {
  var rc = stack(rList, { name: 'entry card', gap: 16, pad: 16, fill: 'white', radius: 16, stroke: 'rule', align: 'MIN' });
  stretch(rc);
  rc.appendChild(await cover(null, recent[re][0][3], recent[re][0][2], 48, { name: 'cover' }));
  var rcol = stack(rc, { name: 'text', dir: 'V', gap: 4 }); grow(rcol);
  var rtop = stack(rcol, { name: 'top', align: 'CENTER', justify: 'SPACE_BETWEEN' }); stretch(rtop);
  var rtl = stack(rtop, { name: 'title', gap: 8, align: 'CENTER' });
  rtl.appendChild(await tx(recent[re][0][0], 'Body/Strong', {}));
  rtl.appendChild(await tx('in ' + recent[re][1], 'Caption', { color: 'concrete' }));
  rtop.appendChild(await tx(recent[re][3], 'Micro', { color: 'concrete' }));
  var rtx = await tx(recent[re][2], 'Body/S', { w: 560 }); rcol.appendChild(rtx); stretch(rtx);
}
pm.appendChild(await tx('Top playlist', 'Heading/H2', {}));
var pTop = await playlistCard(pm, PLAYLISTS[0], 'default', 17); stretch(pTop);
pinToolbar(prof);

// =============================================================================================
// 13 Settings
var sett = screen('settings', '13 Settings');
await toolbar(sett);
var sm = column(sett, CONTAINER_X, TOP, 760, 32);
await heading(sm, 'Settings', null, 'How your journal looks, what it shares, and your Spotify link.', 'Display/XL');
async function panel(parent, title, rows) {
  var wrap = stack(parent, { name: title, dir: 'V', gap: 12 }); stretch(wrap);
  wrap.appendChild(await tx(title, 'Heading/H3', {}));
  var p = stack(wrap, { name: 'panel', dir: 'V', pad: [4, 24, 4, 24], fill: 'white', radius: 20, stroke: 'rule' }); stretch(p);
  for (var i = 0; i < rows.length; i++) {
    var r = stack(p, { name: rows[i][0], gap: 24, pad: [18, 0, 18, 0], align: 'CENTER' }); stretch(r);
    if (i < rows.length - 1) { r.strokes = fill('rule'); r.strokeTopWeight = 0; r.strokeLeftWeight = 0; r.strokeRightWeight = 0; r.strokeBottomWeight = 1; }
    if (rows[i][3]) r.appendChild(rows[i][3]);
    var col = stack(r, { name: 'text', dir: 'V', gap: 2 }); grow(col);
    col.appendChild(await tx(rows[i][0], 'Body/Strong', {}));
    col.appendChild(await tx(rows[i][1], 'Body/S', { color: 'concrete' }));
    r.appendChild(rows[i][2]);
  }
  return p;
}
async function toggle(on) { return await instance('Toggle', { on: on ? 'true' : 'false' }); }
await panel(sm, 'Journal', [
  ['Show my journal on my profile', 'Friends can read entries on your public profile.', await toggle(true)],
  ['Weekly recap email', 'Your most journaled songs, every Sunday.', await toggle(false)],
  ['Autoplay song previews', 'Start the 30 second preview when you open a song.', await toggle(true)],
  ['Night line', 'A darker look for late rides.', await toggle(false)]
]);
var disc = await button('Outline', 'DISCONNECT');
await panel(sm, 'Spotify', [['Spotify', 'Connected as ' + USER.name, disc, glyph('spotify', SPOTIFY_SVG, 32)]]);
var logout = await button('Dark', 'LOG OUT', sm);
var sMc = await instance('MetroCard', null, sett); sMc.rescale(0.8); sMc.rotation = 6; sMc.x = 960; sMc.y = 260;
fit(sett, sm);
pinToolbar(sett);

// =============================================================================================
// 14 Share playlist, 15 Link copied
async function shareScreen(key, title, copied) {
  var f = screen(key, title);
  await toolbar(f);
  var m = column(f, CONTAINER_X, TOP, 620, 24);
  await heading(m, 'Share a playlist', null, 'Pick a playlist. Friends get its songs and the entries you choose to share.', 'Display/XL');
  var list = stack(m, { name: 'playlists', dir: 'V', gap: 12 }); stretch(list);
  for (var i = 0; i < 5; i++) { var c = await playlistCard(list, PLAYLISTS[i], i === 0 ? 'selected' : 'default'); stretch(c); }
  var pass = ticket(f, { w: 520, name: 'ride pass', fill: 'ink', gap: 16 });
  var pTop = stack(pass.body, { name: 'top', align: 'CENTER', justify: 'SPACE_BETWEEN' }); stretch(pTop);
  pTop.appendChild(await tx('RIDE PASS', 'Overline', { color: 'metro-yellow' }));
  pTop.appendChild(await tx('by ' + USER.name, 'Caption', { color: 'steel' }));
  pass.body.appendChild(await cover(null, PLAYLISTS[0][3], PLAYLISTS[0][2], 160, { name: 'cover', radius: 20 }));
  pass.body.appendChild(await tx(PLAYLISTS[0][0], 'Display/L', { color: 'white', name: 'playlist' }));
  pass.body.appendChild(await tx(PLAYLISTS[0][1] + ' songs · 9 journal entries', 'Body/M', { color: 'steel' }));
  var q = stack(pass.body, { name: 'quote', pad: [4, 0, 4, 16] }); stretch(q);
  q.strokes = fill(PLAYLISTS[0][2]); q.strokeLeftWeight = 3; q.strokeTopWeight = 0; q.strokeRightWeight = 0; q.strokeBottomWeight = 0;
  var qt = await tx('“' + ENTRIES[0][0] + '”', 'Body/L', { color: 'white', w: 400 }); q.appendChild(qt); stretch(qt);
  var lf = await field(pass.stub, 'LINK', 'spotitrac.app/p/late-night-commute', 'filled');
  layer(lf, 'label').fills = fill('steel');
  var copy = await button('Primary', copied ? 'COPIED' : 'COPY LINK', pass.stub); stretch(copy);
  pass.finish();
  pass.frame.x = CONTAINER_X + CONTAINER_W - 520; pass.frame.y = TOP;
  if (copied) {
    var ts = await instance('Toast', null, f); setText(ts, 'message', 'Link copied. Share it anywhere.'); center(ts, f, H - 88); ts.name = 'Toast';
  }
  fit(f, m);
  pinToolbar(f);
  return { frame: f, copy: copy };
}
var share = await shareScreen('share', '14 Share playlist', false);
var copied = await shareScreen('copied', '15 Link copied', true);

// =============================================================================================
// Prototype wiring
var NAV = smart(0.45, EASE_IN_OUT);
await link(sGo, goTo(card, smart(0.6, EASE_IN_OUT)));
await link(metro, goTo(login.frame || S.login, smart(0.45, EASE_OUT)));
await link(cNew, goTo(S.signup, slide('LEFT')));
await link(login.go, goTo(connect, NAV));
await link(login.spotify, goTo(wait, dissolve(0.3)));
await link(login.other, goTo(S.signup, slide('LEFT')));
await link(signup.go, goTo(connect, NAV));
await link(signup.other, goTo(S.login, slide('RIGHT')));
await link(cGo, goTo(wait, dissolve(0.3)));
await react(wait, after(1.6), [goTo(home, smart(0.6, EASE_OUT))]);
await link(seeAll, goTo(all, slide('LEFT', 0.35)));
await link(back, goTo(home, slide('RIGHT', 0.35)));
for (var w1 = 0; w1 < homeCards.length; w1++) await link(homeCards[w1], goTo(pl.frame, smart(0.45, EASE_OUT)));
for (var w2 = 0; w2 < allCards.length; w2++) await link(allCards[w2], goTo(pl.frame, smart(0.45, EASE_OUT)));
var pls = [pl, saved, settled];
for (var w3 = 0; w3 < pls.length; w3++) {
  await link(pls[w3].back, goTo(all, slide('RIGHT', 0.35)));
  if (pls[w3] !== saved) await link(pls[w3].write, goTo(saved.frame, smart(0.3, EASE_OUT), false));
}
await react(saved.frame, after(2.2), [goTo(settled.frame, smart(0.4, EASE_OUT), false)]);
await link(pTop, goTo(pl.frame, NAV));
await link(logout, goTo(card, dissolve(0.3)));
await link(share.copy, goTo(copied.frame, smart(0.25, EASE_OUT), false));
await react(copied.frame, after(2.2), [goTo(share.frame, smart(0.4, EASE_OUT), false)]);

// Toolbar variants: icon buttons open and close their menu, rows go to their screens. Wired on the
// main components, so every Toolbar instance on every screen behaves the same.
var ibSet = await component('Icon button');
function ibHover(icon) { return ibSet.children.filter(function (c) { return c.name === 'icon=' + icon + ', state=hover'; })[0]; }
var ROWS = { 'Settings': sett, 'Preferences': sett, 'Profile': prof, 'Logout': card, 'Share playlist': share.frame };
var nested = 0, hotspots = 0;
for (var tv = 0; tv < TB.children.length; tv++) {
  var v = TB.children[tv];
  var open = v.name.split('=')[1];
  v.children.filter(function (n) { return n.name.indexOf('hit/') === 0; }).forEach(function (n) { n.remove(); });
  // Logo: home. Clicking it also closes an open menu, since home has the closed toolbar.
  await v.findChild(function (n) { return n.name === 'logo'; }).setReactionsAsync([{ trigger: CLICK, actions: [goTo(home, NAV)] }]);
  var targets = ['settings', 'profile', 'share'];
  for (var tt = 0; tt < targets.length; tt++) {
    var node = v.findChild(function (n) { return n.name === targets[tt]; });
    var dest = tbVariant(open === targets[tt] ? 'none' : targets[tt]);
    var r = [{ trigger: CLICK, actions: [changeTo(dest, dissolve(0.15))] }];
    if (open !== targets[tt]) r.push({ trigger: HOVER, actions: [changeTo(ibHover(targets[tt]))] });
    await node.setReactionsAsync(r);
  }
  var menuNode = v.findChild(function (n) { return n.name === 'menu'; });
  if (menuNode) {
    var rowNodes = menuNode.findAll(function (n) { return ROWS[n.name] !== undefined && n.type === 'FRAME'; });
    for (var rn = 0; rn < rowNodes.length; rn++) {
      var go = goTo(ROWS[rowNodes[rn].name], NAV);
      try {
        await rowNodes[rn].setReactionsAsync([{ trigger: CLICK, actions: [go] }]);
        nested++;
      } catch (e) {
        // Fallback: a clear hotspot over the row, directly in the variant.
        var bb = rowNodes[rn].absoluteBoundingBox, vb = v.absoluteBoundingBox;
        var hs = rect(v, { name: 'hit/' + rowNodes[rn].name, x: bb.x - vb.x, y: bb.y - vb.y, w: bb.width, h: bb.height });
        await hs.setReactionsAsync([{ trigger: CLICK, actions: [go] }]);
        hotspots++;
      }
    }
  }
}

// ---- Layout: five screens a row, flows and exports.
var rowY = 0;
for (var o = 0; o < order.length; o += 5) {
  var tallest = 0;
  for (var oi = o; oi < Math.min(o + 5, order.length); oi++) {
    order[oi].x = (oi % 5) * (W + 200);
    order[oi].y = rowY;
    tallest = Math.max(tallest, order[oi].height);
  }
  rowY += tallest + 300;
}
await tx('Toolbar used by the prototype. Edit the one on Assets, then run pages.js again.', 'Heading/H2', { parent: pg, x: 0, y: -1480, color: 'white' });
pg.flowStartingPoints = [{ nodeId: splash.id, name: 'SpotiTrac · full ride' }, { nodeId: home.id, name: 'Signed in · home' }];
pg.prototypeBackgrounds = [{ type: 'SOLID', color: { r: 0.1, g: 0.1, b: 0.1 }, opacity: 1 }];

var out = [];
for (var ex = 0; ex < order.length; ex++) {
  var nm = 'page-' + order[ex].name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png';
  if (await png(order[ex], nm, 0.75)) out.push(nm);
}
return { screens: order.length, wired: wired, menuRows: { nested: nested, hotspots: hotspots }, exported: out.length };
