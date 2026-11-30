// The color sets. One is painted before the page paints (this file loads in
// <head>, not deferred) from trady's own 13 kits, and a new one goes up with
// every new ending, the way the 2009 Drupal site loaded a new kit each time.
//
// After the first paint, trady asks Wjavelength (wjavelength.wjerk.shop),
// the Wjerk color system's site, for a batch of sets to draw from. The batch
// mixes trady's kits and the picked sets with sets that are waiting on a
// vote and fresh sets drawn toward pairings people have liked, so every
// visitor's vote on the card helps curate. If Wjavelength can't be reached,
// trady keeps drawing from its own 13.
//
// The current set is on <html> as data-set="ground text accent" (token
// names); vote.js reads it from there.
(function () {
  // trady's own kits, as token names: ground, text, accent. Their colors are
  // also the [data-kit] blocks in trady.css (--wjerk-black is black-9,
  // --wjerk-white is white-0), and Wjavelength lists them in
  // site/src/lib/trady-kits.ts. Change a kit in all three places.
  var KITS = {
    cream:     ['yellow-0', 'black-9', 'pink-5'],
    blush:     ['pink-1', 'black-9', 'pink-6'],
    sage:      ['wjerk-light-green-gray', 'black-9', 'pink-7'],
    mustard:   ['wjerk-yellow', 'black-9', 'pink-7'],
    sky:       ['wjerk-light-blue', 'black-9', 'pink-7'],
    goldenrod: ['wjerk-goldenrod', 'black-9', 'pink-7'],
    lilac:     ['wjerk-purple', 'black-9', 'pink-8'],
    pink:      ['pink-5', 'white-0', 'yellow-0'],
    brick:     ['wjerk-red', 'white-0', 'yellow-0'],
    navy:      ['wjerk-navy', 'white-0', 'pink-2'],
    night:     ['brown-9', 'brown-0', 'pink-3'],
    oxblood:   ['pink-7', 'pink-0', 'yellow-0'],
    umber:     ['wjerk-brown', 'white-0', 'pink-3']
  };
  var light = ['cream', 'blush', 'sage', 'mustard', 'sky', 'goldenrod', 'lilac', 'pink', 'brick'];
  var dark = ['navy', 'night', 'oxblood', 'umber'];
  // Kits whose ink and ending both reach AAA (7:1), for "increase contrast".
  var aaa = ['sage', 'night', 'oxblood'];

  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = local ? 'http://localhost:8787/api/deal' : 'https://wjavelength.wjerk.shop/api/deal';

  var wantsDark = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  var wantsMore = window.matchMedia ? matchMedia('(prefers-contrast: more)') : null;
  var root = document.documentElement;
  var queue = [];
  var loading = false;

  // The visitor's settings decide which kits are in the draw:
  // dark mode gets dark grounds only, more contrast gets AAA kits only.
  function ownKits() {
    var kits = wantsDark && wantsDark.matches ? dark : light.concat(dark);
    if (wantsMore && wantsMore.matches) {
      kits = kits.filter(function (k) { return aaa.indexOf(k) !== -1; });
    }
    return kits;
  }

  // One of trady's kits, by name: its [data-kit] block in trady.css colors it.
  function showKit(name) {
    root.removeAttribute('style');
    root.dataset.kit = name;
    root.dataset.set = KITS[name].join(' ');
  }

  // Any set from Wjavelength, straight from the kit tokens.
  function showSet(s) {
    root.dataset.kit = 'dealt';
    root.style.setProperty('--kit-ground', 'var(--' + s.ground + ')');
    root.style.setProperty('--kit-ink', 'var(--' + s.text + ')');
    root.style.setProperty('--kit-end', 'var(--' + s.accent + ')');
    root.style.colorScheme = s.dark ? 'dark' : 'light';
    root.dataset.set = [s.ground, s.text, s.accent].join(' ');
  }

  function fill() {
    if (loading || !window.fetch) return;
    loading = true;
    var q = '?n=16' + (wantsDark && wantsDark.matches ? '&dark=1' : '') +
      (wantsMore && wantsMore.matches ? '&aaa=1' : '');
    fetch(API + q)
      .then(function (res) { return res.ok ? res.json() : []; })
      .then(function (sets) { queue = queue.concat(sets); })
      .catch(function () { /* trady's own kits carry on */ })
      .then(function () { loading = false; });
  }

  function pickKit() {
    var now = root.dataset.set;
    var next = queue.shift();
    while (next && [next.ground, next.text, next.accent].join(' ') === now) next = queue.shift();
    if (next) {
      showSet(next);
    } else {
      var kits = ownKits();
      var name;
      do {
        name = kits[Math.floor(Math.random() * kits.length)];
      } while (KITS[name].join(' ') === now && kits.length > 1);
      showKit(name);
    }
    if (queue.length < 4) fill();
  }

  // If a setting changes while the page is open (say "Auto" turns dark at
  // sunset), drop the batch, which was chosen for the old setting, and
  // re-pick right away instead of waiting for the next press.
  function settingChanged() {
    queue = [];
    pickKit();
  }
  [wantsDark, wantsMore].forEach(function (query) {
    if (query && query.addEventListener) query.addEventListener('change', settingChanged);
  });

  pickKit();
  window.pickKit = pickKit;
})();
