/* ========== 悦的photo · 画廊与翻页逻辑 ========== */
(function () {
  "use strict";

  var DATA = window.PHOTO_DATA || { albums: {} };
  var ALBUM_TITLES = {
    screenshots: "桌面截图",
    endfield: "终末地",
    zzz: "绝区零"
  };

  var currentAlbum = "screenshots";
  var currentIndex = 0; // 当前灯箱图片在相册中的序号

  var $ = function (id) { return document.getElementById(id); };

  // ---- DOM 引用 ----
  var grid = $("grid");
  var tabs = $("tabs");
  var totalCount = $("total-count");
  var heroStats = $("hero-stats");

  var lightbox = $("lightbox");
  var lbImg = $("lb-img");
  var lbPrev = $("lb-prev");
  var lbNext = $("lb-next");
  var lbClose = $("lb-close");
  var lbBackdrop = $("lb-backdrop");
  var lbIndex = $("lb-index");
  var lbTotal = $("lb-total");
  var lbCaption = $("lb-caption");

  // ---- 统计总数 & 渲染 hero stats / tab 计数 ----
  function renderStats() {
    var total = 0;
    var names = [];
    Object.keys(ALBUM_TITLES).forEach(function (aid) {
      var list = DATA.albums[aid] || [];
      var el = document.querySelector('[data-count="' + aid + '"]');
      if (el) el.textContent = list.length;
      total += list.length;
      names.push('<span class="hero-stat"><b>' + list.length + '</b> 张 ' + ALBUM_TITLES[aid] + '</span>');
    });
    if (totalCount) totalCount.textContent = total;
    if (heroStats) heroStats.innerHTML = names.join("");
  }

  // ---- 渲染网格 ----
  function renderGrid(albumId) {
    var list = DATA.albums[albumId] || [];
    var html = "";
    list.forEach(function (p, i) {
      html += '<figure class="card" data-idx="' + i + '" data-album="' + albumId + '" ' +
        'style="animation-delay:' + (i * 40) + 'ms">' +
        '<img src="' + p.thumb + '" loading="lazy" decoding="async" alt="' + ALBUM_TITLES[albumId] + ' #' + (i + 1) + '">' +
        '<span class="card-no">#' + (i + 1) + '</span>' +
        '</figure>';
    });
    grid.innerHTML = html || '<p style="color:var(--muted);grid-column:1/-1;text-align:center;padding:60px">暂无图片</p>';
  }

  // ---- 相册切换 ----
  function switchAlbum(albumId) {
    currentAlbum = albumId;
    // 更新 tab 激活态
    var tabsBtns = tabs.querySelectorAll(".tab");
    tabsBtns.forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-album") === albumId);
    });
    renderGrid(albumId);
    // 滚动到网格顶部
    var top = grid.getBoundingClientRect().top + window.pageYOffset - 90;
    window.scrollTo({ top: top, behavior: "smooth" });
  }

  // ===== 灯箱翻页 =====
  function openLightbox(albumId, idx) {
    currentAlbum = albumId;
    currentIndex = idx;
    var list = DATA.albums[albumId] || [];
    lbTotal.textContent = list.length;
    updateLightbox(true);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    lbImg.src = "";
  }

  // 切换图片：带淡出/淡入过渡
  function showPhoto(idx, direction) {
    var list = DATA.albums[currentAlbum] || [];
    if (!list.length) return;
    currentIndex = (idx + list.length) % list.length; // 循环
    var p = list[currentIndex];

    // 过渡：淡出
    lbImg.classList.add("swap");
    var wait = window.setTimeout(function () {
      window.clearTimeout(wait);
      lbImg.classList.remove("loading");
      lbImg.src = p.full;
      lbImg.alt = ALBUM_TITLES[currentAlbum] + " #" + (currentIndex + 1);
      lbIndex.textContent = currentIndex + 1;
      lbCaption.textContent = (p.caption || ALBUM_TITLES[currentAlbum]) + " · " + (currentIndex + 1) + "/" + list.length;
      // 图片加载完成后淡入
      var onload = function () {
        lbImg.classList.remove("swap");
        lbImg.removeEventListener("load", onload);
      };
      lbImg.addEventListener("load", onload);
      // 若已缓存，load 可能不触发，兜底
      if (lbImg.complete && lbImg.naturalWidth) onload();

      updateNavState();
      preloadNext();
    }, 200);
  }

  function updateLightbox(skipAnim) {
    var list = DATA.albums[currentAlbum] || [];
    if (!list.length) return;
    if (skipAnim) {
      var p = list[currentIndex];
      lbImg.classList.remove("swap");
      lbImg.src = p.full;
      lbImg.alt = ALBUM_TITLES[currentAlbum] + " #" + (currentIndex + 1);
      lbIndex.textContent = currentIndex + 1;
      lbCaption.textContent = (p.caption || ALBUM_TITLES[currentAlbum]) + " · " + (currentIndex + 1) + "/" + list.length;
      updateNavState();
      preloadNext();
    }
  }

  // 循环模式下按钮始终可用，但仍可禁用单张场景
  function updateNavState() {
    var list = DATA.albums[currentAlbum] || [];
    lbPrev.disabled = list.length <= 1;
    lbNext.disabled = list.length <= 1;
  }

  // 预加载下一张，让翻页更流畅
  function preloadNext() {
    var list = DATA.albums[currentAlbum] || [];
    if (list.length < 2) return;
    var next = list[(currentIndex + 1) % list.length];
    var pre = new Image();
    pre.src = next.full;
  }

  function next() { showPhoto(currentIndex + 1, 1); }
  function prev() { showPhoto(currentIndex - 1, -1); }

  // ---- 事件绑定 ----
  tabs.addEventListener("click", function (e) {
    var b = e.target.closest(".tab");
    if (b) switchAlbum(b.getAttribute("data-album"));
  });

  grid.addEventListener("click", function (e) {
    var card = e.target.closest(".card");
    if (card) openLightbox(card.getAttribute("data-album"), parseInt(card.getAttribute("data-idx"), 10));
  });

  lbPrev.addEventListener("click", prev);
  lbNext.addEventListener("click", next);
  lbClose.addEventListener("click", closeLightbox);
  lbBackdrop.addEventListener("click", closeLightbox);

  // 触摸滑动支持
  var touchX = null;
  lightbox.addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  lightbox.addEventListener("touchend", function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (dx > 50) prev();
    else if (dx < -50) next();
    touchX = null;
  }, { passive: true });

  // 键盘
  document.addEventListener("keydown", function (e) {
    if (lightbox.hidden) return;
    if (e.key === "ArrowRight") next();
    else if (e.key === "ArrowLeft") prev();
    else if (e.key === "Escape") closeLightbox();
  });

  // ---- 初始化 ----
  renderStats();
  renderGrid(currentAlbum);
})();
