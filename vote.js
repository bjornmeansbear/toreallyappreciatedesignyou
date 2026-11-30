// The color vote card: "Do you like this color combination?", a vote on the color kit on screen, not the
// ending. Votes go to Wjavelength (wjavelength.wjerk.shop), the Wjerk color
// system's site, where they count alongside its own voter and show up under
// "Trady's kits" on its results page.
(function () {
  var box = document.getElementById('kit-vote');
  if (!box || !window.fetch || !window.crypto || !crypto.randomUUID) return;

  // Each kit as Wjavelength names its colors. Mirrors the [data-kit] blocks
  // in trady.css (--wjerk-black is black-9, --wjerk-white is white-0) and
  // site/src/lib/trady-kits.ts in color-system-and-guidelines. Change a kit
  // in one place, change it in all three, or its votes are refused.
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

  // Testing locally posts to a local `wrangler dev` of the site instead.
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = local ? 'http://localhost:8787/api/vote' : 'https://wjavelength.wjerk.shop/api/vote';

  var root = document.documentElement;
  var buttons = box.querySelectorAll('button[data-liked]');
  var status = document.getElementById('kit-vote-status');
  var names = box.querySelectorAll('code[data-role]');

  // Storage can be blocked; then votes still go through, just unremembered.
  function load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* fine */ }
  }

  // A random id this browser keeps, so a person counts once per kit. It
  // identifies nobody.
  var voter = load('trady-voter', null);
  if (!voter) { voter = crypto.randomUUID(); save('trady-voter', voter); }
  var votes = load('trady-kit-votes', {});

  // Show the kit's token names, and this browser's answer, for whichever
  // kit is up now.
  function sync() {
    var set = KITS[root.dataset.kit] || [];
    names.forEach(function (n) { n.textContent = set[n.dataset.role] || ''; });
    var mine = votes[root.dataset.kit];
    buttons.forEach(function (b) {
      b.setAttribute('aria-pressed', String(mine !== undefined && String(mine) === b.dataset.liked));
    });
    status.textContent = '';
  }

  function vote(liked) {
    var kit = root.dataset.kit;
    var set = KITS[kit];
    if (!set) return;
    votes[kit] = liked;
    save('trady-kit-votes', votes);
    sync();
    fetch(API, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        ground: set[0], text: set[1], accent: set[2],
        liked: liked, voter: voter, source: 'trady'
      })
    }).then(function (res) {
      status.textContent = res.ok
        ? 'Saved. Press the sentence for a new combination.'
        : 'That vote didn’t save. Try again in a moment.';
    }).catch(function () {
      status.textContent = 'That vote didn’t save. Offline?';
    });
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () { vote(b.dataset.liked === 'true'); });
  });

  // kits.js swaps data-kit on every new ending and when a setting changes.
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-kit'] });

  sync();
  box.hidden = false;
})();
