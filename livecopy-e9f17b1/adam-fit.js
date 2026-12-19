// حدود الشاشة: يخفي زر اللغة والجرس العائمين أثناء النزول في الصفحة
// ويُظهرهما عند الصعود أو قرب أعلى الصفحة، حتى لا يغطيا النص والأزرار.
(function () {
  var last = window.scrollY || 0;
  var ticking = false;
  function update() {
    ticking = false;
    var y = window.scrollY || 0;
    var body = document.body;
    if (!body) return;
    if (y < 40) body.classList.remove('fit-scrolling-down');
    else if (y > last + 6) body.classList.add('fit-scrolling-down');
    else if (y < last - 6) body.classList.remove('fit-scrolling-down');
    last = y;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
})();
