/* FixIT Student — nền cả trang: chỉ có các hạt sáng ("ngôi sao") trôi chậm lên, giống hạt sáng trong các khung tối.
   Một lớp .page-bg phủ suốt chiều cao trang, nằm sau mọi nội dung (z-index: -1) và cuộn cùng trang.
   - Cứ khoảng 260px chiều cao trang có một hạt (điện thoại 360px), đặt ngẫu nhiên theo bề ngang.
   - Mỗi hạt là một thẻ <span>, CSS lo phần bay lên và nhấp nháy (chỉ dùng transform và opacity nên rất nhẹ).
   - Hạt nào ra khỏi màn hình thì bị ẩn hẳn (IntersectionObserver), nên lúc nào máy cũng chỉ lo vài hạt.
   - Màu nằm trong CSS nên tự đổi theo chế độ Sáng/Tối. Bật "giảm chuyển động" thì hạt đứng yên. */
(function () {
  'use strict';

  var wrap;
  var W = 0;
  var watcher = null;

  function rand(a, b) { return a + Math.random() * (b - a); }

  /* Lớp nền cao bằng cả trang */
  function fitHeight() {
    wrap.style.height = document.body.scrollHeight + 'px';
  }

  /* Rải hạt sáng dọc theo trang */
  function layout() {
    Array.prototype.forEach.call(wrap.querySelectorAll('.bg-star'), function (n) {
      if (watcher) watcher.unobserve(n);
      n.remove();
    });
    var step = W < 600 ? 360 : 260;
    var h = wrap.offsetHeight;
    for (var y = 120; y < h; y += step) {
      var star = document.createElement('span');
      star.className = Math.random() < 0.2 ? 'bg-star bg-star--big' : 'bg-star';
      var size = rand(3, 6);
      star.style.left = rand(2, 98).toFixed(1) + '%';
      star.style.top = Math.round(y + rand(0, step)) + 'px';
      star.style.width = size.toFixed(1) + 'px';
      star.style.height = size.toFixed(1) + 'px';
      star.style.animationDuration = rand(12, 20).toFixed(1) + 's';   /* mỗi hạt bay một nhịp riêng */
      star.style.animationDelay = (-rand(0, 20)).toFixed(1) + 's';    /* và bắt đầu ở một thời điểm khác nhau */
      wrap.appendChild(star);
      if (watcher) watcher.observe(star);
    }
  }

  function init() {
    if (!document.body || document.querySelector('.page-bg')) return;
    W = window.innerWidth;
    wrap = document.createElement('div');
    wrap.className = 'page-bg';
    wrap.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(wrap, document.body.firstChild);
    document.documentElement.classList.add('has-page-bg');

    /* hạt nào ra khỏi màn hình (cách mép hơn 300px) thì gắn is-off: CSS ẩn hẳn và dừng nó */
    if ('IntersectionObserver' in window) {
      watcher = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { e.target.classList.toggle('is-off', !e.isIntersecting); });
      }, { rootMargin: '300px 0px' });
    }

    fitHeight();
    layout();

    /* trang dài ra hoặc ngắn lại nhiều (mở câu hỏi FAQ, thêm giỏ hàng...): rải lại hạt cho phủ đủ */
    if ('ResizeObserver' in window) {
      var lastH = document.body.scrollHeight;
      new ResizeObserver(function () {
        var nowH = document.body.scrollHeight;
        fitHeight();
        if (Math.abs(nowH - lastH) > 300) { lastH = nowH; layout(); }
      }).observe(document.body);
    }

    /* đổi bề ngang màn hình (xoay điện thoại, kéo cửa sổ) */
    var resizeWait = 0;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeWait);
      resizeWait = window.setTimeout(function () {
        var oldW = W;
        W = window.innerWidth;
        fitHeight();
        if (Math.abs(W - oldW) > 40) layout();
      }, 150);
    });
  }

  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
