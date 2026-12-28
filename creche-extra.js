(function () {
  // 猫爬架：头骨和骨头
  function bone(x1, y1, x2, y2) {
    var knobs = [[x1, y1], [x2, y2]].map(function (p) {
      var flat = y1 === y2;
      return '<circle cx="' + (p[0] + (flat ? 0 : -6)) + '" cy="' + (p[1] + (flat ? -5 : 0)) + '" r="7"/>' +
             '<circle cx="' + (p[0] + (flat ? 0 : 6)) + '" cy="' + (p[1] + (flat ? 5 : 0)) + '" r="7"/>';
    }).join('');
    return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="#D9C49A" stroke-width="9"/>' + knobs;
  }
  var tree = '<svg viewBox="0 0 190 470" fill="#D9C49A" aria-hidden="true">' +
    bone(95, 118, 95, 456) + bone(12, 458, 178, 458) + bone(78, 328, 176, 328) + bone(12, 218, 112, 218) +
    '<path d="M70 98C42 92 24 64 34 30C40 58 56 68 74 68C82 48 108 48 116 68C134 68 150 58 156 30C166 64 148 92 120 98L108 126H82Z"/>' +
    '<path d="M74 82l14 6-12 7zM116 82l-14 6 12 7zM90 110l5 8 5-8z" fill="#24180F"/></svg>';
  function cat(cls, box) {
    return '<svg class="cat ' + cls + '" viewBox="' + box + '"><image href="assets/cats-line-art.png" width="712" height="400"/></svg>';
  }
  var el = document.createElement('div');
  el.id = 'cat-tree';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = tree + cat('climber', '75 55 355 280') + cat('napper', '418 180 235 160');
  document.body.appendChild(el);

  // 打开资料时像新页面：浏览器的“后退”可以关掉它
  var dialog = document.getElementById('item-dialog');
  if (!dialog) return;
  var pushed = false;
  new MutationObserver(function () {
    if (dialog.open && !pushed) {
      pushed = true;
      history.pushState({ crecheItem: true }, '');
      dialog.scrollTop = 0;
    } else if (!dialog.open && pushed) {
      pushed = false;
      if (history.state && history.state.crecheItem) history.back();
    }
  }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  window.addEventListener('popstate', function () {
    if (dialog.open) { pushed = false; dialog.close(); }
  });
})();
