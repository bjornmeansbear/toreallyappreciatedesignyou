// The color vote card: "Do you like this color combination?", a vote on the color kit on screen, not the
// ending. Votes go to Wjavelength (wjavelength.wjerk.shop), the Wjerk color
// system's site, where they count alongside its own voter and show up under
// "Trady's kits" on its results page.
(function () {
  var box = document.getElementById('kit-vote');
  if (!box || !window.fetch || !window.crypto || !crypto.randomUUID) return;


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
  // Answers by set ("ground text accent"); earlier ones were by kit name.
  var votes = load('trady-set-votes', {});

  // The set on screen, as kits.js left it on <html>: [ground, text, accent].
  function current() {
    return (root.dataset.set || '').split(' ').filter(Boolean);
  }

  // Show the kit's token names, and this browser's answer, for whichever
  // kit is up now.
  function sync() {
    var set = current();
    names.forEach(function (n) { n.textContent = set[n.dataset.role] || ''; });
    var mine = votes[set.join(' ')];
    buttons.forEach(function (b) {
      b.setAttribute('aria-pressed', String(mine !== undefined && String(mine) === b.dataset.liked));
    });
    status.textContent = '';
  }

  function vote(liked) {
    var set = current();
    if (set.length !== 3) return;
    votes[set.join(' ')] = liked;
    save('trady-set-votes', votes);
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

  // kits.js swaps data-set on every new ending and when a setting changes.
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-set'] });

  sync();
  box.hidden = false;
})();
