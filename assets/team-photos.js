// Homepage team section: shows each artist's profile picture (DP) from /studio in their card's photo frame.
//
//   <div class="artist-photo" data-artist-photo="saleem-salmani"><span class="artist-initials">SS</span></div>
//
// Every profile is fetched in parallel from /api/profile?artist=<id>. If profile.avatar.src is set, the photo
// fades in over what the frame already holds (gold initials, or Neeraj's built-in photo). With no DP, a failed
// request or an image that will not load, the frame keeps what the HTML gave it.
(function () {
  'use strict';

  var frames = document.querySelectorAll('[data-artist-photo]');
  if (!frames.length || !window.fetch) return;

  function okSrc(src) {
    return typeof src === 'string' && (/^\/(?!\/)/.test(src) || /^https:\/\//i.test(src));
  }

  // "Saleem Salmani, Senior hair artist" from the saved profile, else from the card itself
  function altText(card, profile) {
    var h3 = card && card.querySelector('h3');
    var role = card && card.querySelector('.role');
    var name = (profile.name || (h3 && h3.textContent) || '').trim();
    var r = (profile.role ? profile.role.split('·')[0] : (role && role.textContent) || '').trim();
    return r ? name + ', ' + r : name;
  }

  function show(frame, src, alt) {
    var current = frame.querySelector('img');
    if (current && current.getAttribute('src') === src) { current.alt = alt; return; }
    var img = new Image();
    img.className = 'is-loading';
    img.alt = alt;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.width = 420;
    img.height = 560;
    img.onload = function () {
      img.classList.remove('is-loading');
      // Once the DP is showing, drop what it covers so screen readers hear one name
      Array.prototype.forEach.call(frame.children, function (el) { if (el !== img) el.remove(); });
    };
    img.onerror = function () { img.remove(); };
    img.src = src;
    frame.appendChild(img);
  }

  Array.prototype.forEach.call(frames, function (frame) {
    var id = frame.getAttribute('data-artist-photo');
    fetch('/api/profile?artist=' + encodeURIComponent(id))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var profile = d && d.profile;
        var src = profile && profile.avatar && profile.avatar.src;
        if (!okSrc(src)) return;
        show(frame, src, altText(frame.closest('.artist'), profile));
      })
      .catch(function () {});
  });
})();
