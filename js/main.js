(function () {
  var container = document.querySelector('.hero__particles');
  if (!container) return;

  for (var i = 0; i < 24; i++) {
    var p = document.createElement('span');
    p.className = 'hero__particle';
    p.style.left = Math.random() * 100 + '%';
    p.style.animationDelay = Math.random() * 8 + 's';
    p.style.animationDuration = 6 + Math.random() * 8 + 's';
    container.appendChild(p);
  }
})();
