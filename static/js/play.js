/* FixIT Student — phần làm đẹp và tìm nhanh:
   đồng hồ đếm ngược ở trang chủ, vệt sáng theo chuột trên thẻ, bảng lệnh Ctrl + K. */
(function () {
  'use strict';

  var Account = window.FixAccount || null;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function each(selector, fn, root) {
    var list = (root || document).querySelectorAll(selector);
    for (var i = 0; i < list.length; i++) fn(list[i], i);
  }

  /* Bỏ dấu tiếng Việt để tìm kiếm không phân biệt dấu: "dịch vụ" khớp với "dich vu" */
  function plain(text) {
    return String(text).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  }

  /* ---------- 1. Đồng hồ đếm ngược (hình "Một tối trước hạn nộp" ở trang chủ) ----------
     data-countdown là số giây ban đầu. Mỗi giây trừ đi 1; về 0 thì quay lại số ban đầu. */
  function initCountdown() {
    each('[data-countdown]', function (clock) {
      var start = Number(clock.getAttribute('data-countdown'));
      var left = start;
      function two(n) { return (n < 10 ? '0' : '') + n; }
      function paint() {
        var h = Math.floor(left / 3600);
        var m = Math.floor((left % 3600) / 60);
        var s = left % 60;
        clock.textContent = two(h) + ':' + two(m) + ':' + two(s);
      }
      window.setInterval(function () {
        left = left > 0 ? left - 1 : start;
        paint();
      }, 1000);
      paint();
    });
  }

  /* ---------- 2. Vệt sáng tím đi theo con trỏ trên các thẻ ---------- */
  function initSpotlight() {
    if (calm || !window.matchMedia('(hover: hover)').matches) return;
    each('.card, .pain, .order, .ab-value', function (card) {
      var spot = document.createElement('span');
      spot.className = 'spot';
      spot.setAttribute('aria-hidden', 'true');
      card.appendChild(spot);
      card.addEventListener('pointermove', function (e) {
        var box = card.getBoundingClientRect();
        spot.style.setProperty('--mx', (e.clientX - box.left) + 'px');
        spot.style.setProperty('--my', (e.clientY - box.top) + 'px');
      });
    });
  }

  /* ---------- 2b. Tạm dừng hình động ở những phần đang nằm ngoài màn hình ----------
     Phần nào cuộn ra khỏi màn hình thì gắn class is-idle; CSS sẽ dừng mọi animation bên trong.
     Cuộn tới gần (cách 200px) thì bỏ class, hình chạy tiếp từ chỗ đã dừng. Người xem không thấy khác gì,
     nhưng máy không phải vẽ lại những thứ không ai nhìn thấy. */
  function initIdle() {
    if (!('IntersectionObserver' in window)) return;
    var watcher = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        entries[i].target.classList.toggle('is-idle', !entries[i].isIntersecting);
      }
    }, { rootMargin: '200px 0px' });
    each('main section, .site-footer', function (part) { watcher.observe(part); });
  }

  /* Trong lúc đang cuộn: tạm dừng nền tím chuyển động và vòng sáng nút chatbot,
     vì hai thứ này phải vẽ lại cả mảng lớn mỗi khung hình. Ngừng cuộn 0,25 giây thì chạy lại. */
  function initScrollCalm() {
    var root = document.documentElement;
    var timer = 0;
    window.addEventListener('scroll', function () {
      if (!timer) root.classList.add('is-scrolling');
      window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        root.classList.remove('is-scrolling');
        timer = 0;
      }, 250);
    }, { passive: true });
  }

  /* ---------- 3. Bảng lệnh: Ctrl + K hoặc phím / ---------- */
  function initPalette() {
    var dialog = document.querySelector('[data-cmdk]');
    if (!dialog) return;
    var input = dialog.querySelector('[data-cmdk-input]');
    var rows = dialog.querySelectorAll('[data-cmdk-list] li');
    var empty = dialog.querySelector('[data-cmdk-empty]');
    var active = 0;        /* vị trí dòng đang được chọn trong các dòng còn hiện */

    function shown() {
      var out = [];
      for (var i = 0; i < rows.length; i++) { if (!rows[i].hidden) out.push(rows[i]); }
      return out;
    }

    function paint() {
      var list = shown();
      if (active >= list.length) active = list.length - 1;
      if (active < 0) active = 0;
      for (var i = 0; i < rows.length; i++) rows[i].classList.remove('is-on');
      if (list[active]) {
        list[active].classList.add('is-on');
        list[active].scrollIntoView({ block: 'nearest' });
      }
      empty.hidden = list.length > 0;
    }

    function filter() {
      var words = plain(input.value).split(/\s+/).filter(function (w) { return w; });
      for (var i = 0; i < rows.length; i++) {
        var target = rows[i].firstElementChild;
        var hay = plain(target.textContent) + ' ' + (target.getAttribute('data-k') || '');
        var ok = true;
        for (var w = 0; w < words.length; w++) { if (hay.indexOf(words[w]) === -1) ok = false; }
        rows[i].hidden = !ok;
      }
      active = 0;
      paint();
    }

    function open() {
      if (dialog.open) return;
      input.value = '';
      filter();
      if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', '');
      input.focus();
    }

    function close() {
      if (dialog.open && dialog.close) dialog.close();
    }

    function run(target) {
      var cmd = target.getAttribute('data-cmd');
      if (!cmd) return;      /* dòng là liên kết: để trình duyệt tự chuyển trang */
      close();
      if (cmd === 'theme') {
        var other = document.querySelector('[data-theme-set][aria-pressed="false"]');
        if (other) other.click();
      } else if (cmd === 'chat') {
        var chat = document.querySelector('[data-chat-toggle]');
        if (chat) chat.click();
      } else if (cmd === 'account') {
        if (Account && Account.current()) {
          var chip = document.querySelector('[data-account-chip]');
          if (chip) window.location.href = chip.href;
        } else if (Account) {
          Account.open('login');
        }
      }
    }

    input.addEventListener('input', filter);
    dialog.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); active++; paint(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); active--; paint(); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        var list = shown();
        if (list[active]) list[active].firstElementChild.click();
      }
    });
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) { close(); return; }
      var target = e.target.closest ? e.target.closest('[data-cmd]') : null;
      if (target) run(target);
    });

    document.addEventListener('keydown', function (e) {
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
      else if (e.key === '/' && !typing && !document.querySelector('dialog[open]')) { e.preventDefault(); open(); }
    });
    each('[data-cmdk-open]', function (btn) { btn.addEventListener('click', open); });
  }

  /* ---------- 6. Nút "Đặt lịch" trên thanh tiêu đề dẫn tới đúng bước đang cần ----------
     - Giỏ còn trống: tới trang Dịch vụ (bước 1), kèm dòng nhắc "Bước 1/3".
     - Giỏ đã có món: tới thẳng Giỏ hàng, nơi có form chọn khung giờ (bước 2).
     - Nơi cần tới chính là trang đang mở: không tải lại trang mà cuộn mượt tới đúng chỗ. */
  var BOOK_HASH = '#chon-dich-vu';

  /* Dòng nhắc ở đầu danh sách dịch vụ. Thêm món vào giỏ thì nó đổi sang bước 2. */
  function showBookHint(list) {
    var hint = document.querySelector('[data-book-hint]');
    if (!hint) {
      hint = document.createElement('p');
      hint.className = 'book-hint';
      hint.setAttribute('data-book-hint', '');
      hint.setAttribute('role', 'status');           /* trình đọc màn hình đọc lại khi chữ đổi */
      list.parentNode.insertBefore(hint, list);
      /* chỉ gắn một lần, lúc vừa tạo dòng nhắc */
      document.addEventListener('fixcart:added', function () {
        var cartHref = document.querySelector('.header-cta').getAttribute('data-cart-href');
        hint.innerHTML = '<b>Bước 2/3</b> Đã thêm vào giỏ. <a class="link-more" href="' + cartHref + '">Vào Giỏ hàng để chọn khung giờ<span class="link-arrow" aria-hidden="true">›</span></a>';
      });
    }
    hint.innerHTML = '<b>Bước 1/3</b> Chọn dịch vụ bạn cần rồi bấm <b>Thêm giỏ</b>.';
    return hint;
  }

  function scrollToSpot(spot) {
    spot.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  }

  function initBookButton() {
    var btn = document.querySelector('.header-cta');
    var Cart = window.FixCart;
    if (!btn || !Cart) return;

    /* Địa chỉ gốc của nút là trang Dịch vụ, ví dụ "../services/index.html" (bản tĩnh) hoặc "/services/" (bản Hugo).
       Địa chỉ giỏ hàng nằm cùng cấp nên chỉ cần đổi chữ "services/" ở cuối thành "cart/". */
    var servicesHref = btn.getAttribute('href');
    var cartHref = servicesHref.replace(/services\/(index\.html)?$/, 'cart/$1');
    btn.setAttribute('data-cart-href', cartHref);

    /* Chỗ để cuộn tới nếu đang đứng sẵn ở trang cần tới */
    var serviceList = document.querySelector('[data-svc-filters]');   /* chỉ có ở trang Dịch vụ */
    var cartApp = document.querySelector('[data-cart-app]');          /* chỉ có ở trang Giỏ hàng */

    function update() {
      var hasItems = Cart.read().length > 0;
      btn.setAttribute('href', hasItems ? cartHref : servicesHref + BOOK_HASH);
    }
    update();
    document.addEventListener('fixcart:change', update);   /* thêm hoặc bỏ món: đổi nơi tới ngay */

    btn.addEventListener('click', function (e) {
      var hasItems = Cart.read().length > 0;
      if (hasItems && cartApp) {
        e.preventDefault();
        scrollToSpot(cartApp);
      } else if (!hasItems && serviceList) {
        e.preventDefault();
        scrollToSpot(showBookHint(serviceList));   /* cuộn tới dòng nhắc, ngay trên danh sách */
      }
    });

    /* Tới trang Dịch vụ bằng nút Đặt lịch (đường dẫn có #chon-dich-vu): hiện dòng nhắc rồi cuộn xuống danh sách */
    if (serviceList && window.location.hash === BOOK_HASH) {
      var hint = showBookHint(serviceList);
      window.setTimeout(function () { scrollToSpot(hint); }, 300);   /* chờ trang dựng xong rồi mới cuộn */
    }
  }

  /* ---------- 7. Video toàn màn hình trên điện thoại ----------
     Video dịch vụ là khung ngang. Khi người dùng bấm toàn màn hình lúc cầm điện thoại dọc,
     thử khóa màn hình sang ngang (giống YouTube). Trình duyệt nào không cho thì bỏ qua, CSS đã để
     video hiện trọn khung (contain) nên vẫn xem được đầy đủ. Thoát toàn màn hình thì mở khóa xoay. */
  function initVideoFullscreen() {
    var orient = window.screen && window.screen.orientation;
    if (!orient || !orient.lock) return;
    function onChange() {
      var el = document.fullscreenElement || document.webkitFullscreenElement;
      if (el && el.tagName === 'VIDEO' && el.videoWidth > el.videoHeight) {
        orient.lock('landscape').catch(function () {});
      } else if (!el && orient.unlock) {
        try { orient.unlock(); } catch (e) {}
      }
    }
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
  }

  function init() {
    initCountdown();
    initSpotlight();
    initIdle();
    initScrollCalm();
    initPalette();
    initBookButton();
    initVideoFullscreen();
  }

  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
