/* ========== 悦的photo · 亮色自动放映（跨相册连续切换） ========== */
(function () {
  "use strict";

  var DATA = window.PHOTO_DATA || { albums: {} };
  var ALBUM_TITLES = {
    screenshots: "桌面截图",
    endfield: "终末地",
    zzz: "绝区零"
  };
  // 相册顺序（自动放映与跨相册循环依此顺序）
  var ALBUM_ORDER = ["screenshots", "endfield", "zzz"];

  var currentIndex = 0;          // 在合并序列中的位置
  var INTERVAL = 4000;          // 自动翻页间隔(ms)

  var $ = function (id) { return document.getElementById(id); };
  var tabs = $("tabs");
  var thumbs = $("thumbs");
  var totalCount = $("total-count");
  var stage = $("stage");
  var stageImg = $("st-img");
  var stPrev = $("st-prev");
  var stNext = $("st-next");
  var stIndex = $("st-index");
  var stTotal = $("st-total");
  var stCaption = $("st-caption");
  var progressBar = $("progress-bar");
  var btnToggle = $("btn-toggle");

  var timer = null;
  var progressAnim = null;
  var playing = true;
  var hovered = false;

  // ---- 构建跨相册合并序列 ----
  // SEQ = [{album, idx, photo}, ...] 依 ALBUM_ORDER 顺序拼接
  var SEQ = [];
  ALBUM_ORDER.forEach(function (aid) {
    var list = DATA.albums[aid] || [];
    list.forEach(function (p, i) {
      SEQ.push({ album: aid, idx: i, photo: p });
    });
  });

  // ---- 统计：tab 计数 + 总数 ----
  function renderStats() {
    Object.keys(ALBUM_TITLES).forEach(function (aid) {
      var list = DATA.albums[aid] || [];
      var el = document.querySelector('[data-count="' + aid + '"]');
      if (el) el.textContent = list.length;
    });
    if (totalCount) totalCount.textContent = SEQ.length;
  }

  // ---- 缩略图条：渲染当前相册（点击可跳到该图） ----
  function renderThumbs(albumId) {
    var list = DATA.albums[albumId] || [];
    var html = "";
    list.forEach(function (p, i) {
      html += '<figure class="thumb" data-album="' + albumId + '" data-idx="' + i + '">' +
        '<img src="' + p.thumb + '" loading="lazy" decoding="async" alt="' + ALBUM_TITLES[albumId] + ' #' + (i + 1) + '">' +
        '</figure>';
    });
    thumbs.innerHTML = html || '<span style="color:var(--muted)">暂无图片</span>';
  }

  function updateThumbActive() {
    var cur = SEQ[currentIndex];
    if (!cur) return;
    var items = thumbs.querySelectorAll(".thumb");
    items.forEach(function (t) {
      var match = (t.getAttribute("data-album") === cur.album &&
                   parseInt(t.getAttribute("data-idx"), 10) === cur.idx);
      t.classList.toggle("active", match);
    });
    var act = thumbs.querySelector(".thumb.active");
    if (act) {
      var r = act.getBoundingClientRect();
      var pr = thumbs.getBoundingClientRect();
      if (r.left < pr.left + 8 || r.right > pr.right - 8) {
        act.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
      }
    }
  }

  // ---- 当前相册高亮 tab ----
  function updateActiveTab(albumId) {
    tabs.querySelectorAll(".tab").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-album") === albumId);
    });
  }

  // ---- 显示某张图（带淡入淡出） ----
  function showPhoto(seqIdx, immediate) {
    if (!SEQ.length) return;
    if (seqIdx >= SEQ.length) seqIdx = 0;
    if (seqIdx < 0) seqIdx = SEQ.length - 1;
    currentIndex = seqIdx;
    var item = SEQ[seqIdx];
    var p = item.photo;

    // 若跨入新相册，刷新缩略图条与 tab 高亮
    var prevThumbAlbum = thumbs.getAttribute("data-cur-album");
    if (prevThumbAlbum !== item.album) {
      renderThumbs(item.album);
      thumbs.setAttribute("data-cur-album", item.album);
    }
    updateActiveTab(item.album);

    var apply = function () {
      stageImg.src = p.full;
      stageImg.alt = ALBUM_TITLES[item.album] + " #" + (item.idx + 1);
      stIndex.textContent = seqIdx + 1;
      stTotal.textContent = SEQ.length;
      stCaption.textContent = ALBUM_TITLES[item.album] + " · " + (p.caption || ("#" + (item.idx + 1)));
      updateThumbActive();
      var onload = function () {
        stageImg.classList.remove("swap");
        stageImg.removeEventListener("load", onload);
      };
      stageImg.addEventListener("load", onload);
      if (stageImg.complete && stageImg.naturalWidth) onload();
      preload(seqIdx + 1);
    };

    if (immediate) {
      stageImg.classList.remove("swap");
      apply();
    } else {
      stageImg.classList.add("swap");
      setTimeout(apply, 250);
    }
    restartTimer();
  }

  function preload(seqIdx) {
    if (!SEQ.length) return;
    var p = SEQ[seqIdx % SEQ.length].photo;
    var im = new Image();
    im.src = p.full;
  }

  function next() { showPhoto(currentIndex + 1); }
  function prev() { showPhoto(currentIndex - 1); }

  // ---- 自动翻页计时器 + 进度条 ----
  function restartTimer() {
    stopTimer();
    if (!playing) return;
    var start = null;
    progressBar.style.width = "0%";
    progressAnim = requestAnimationFrame(function step(ts) {
      if (start === null) start = ts;
      var ratio = Math.min(1, (ts - start) / INTERVAL);
      progressBar.style.width = (ratio * 100) + "%";
      if (ratio < 1) progressAnim = requestAnimationFrame(step);
    });
    timer = setTimeout(function () {
      if (!hovered) next();
      else restartTimer();
    }, INTERVAL);
  }
  function stopTimer() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (progressAnim) { cancelAnimationFrame(progressAnim); progressAnim = null; }
    progressBar.style.width = "0%";
  }

  // ---- 点击相册 tab：直接跳到该相册第一张（并入连续序列） ----
  function jumpToAlbum(albumId) {
    var pos = -1;
    for (var i = 0; i < SEQ.length; i++) {
      if (SEQ[i].album === albumId) { pos = i; break; }
    }
    if (pos >= 0) showPhoto(pos);
  }

  function setPlaying(v) {
    playing = v;
    btnToggle.setAttribute("aria-pressed", String(v));
    btnToggle.textContent = v ? "⏸ 暂停" : "▶ 播放";
    if (v) restartTimer(); else stopTimer();
  }

  // ---- 事件 ----
  tabs.addEventListener("click", function (e) {
    var b = e.target.closest(".tab");
    if (b) jumpToAlbum(b.getAttribute("data-album"));
  });
  thumbs.addEventListener("click", function (e) {
    var t = e.target.closest(".thumb");
    if (!t) return;
    var aid = t.getAttribute("data-album");
    var idx = parseInt(t.getAttribute("data-idx"), 10);
    // 找到合并序列中对应位置
    for (var i = 0; i < SEQ.length; i++) {
      if (SEQ[i].album === aid && SEQ[i].idx === idx) { showPhoto(i); break; }
    }
  });
  stPrev.addEventListener("click", prev);
  stNext.addEventListener("click", next);
  btnToggle.addEventListener("click", function () { setPlaying(!playing); });

  stage.addEventListener("mouseenter", function () { hovered = true; });
  stage.addEventListener("mouseleave", function () { hovered = false; restartTimer(); });

  document.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") next();
    else if (e.key === "ArrowLeft") prev();
    else if (e.key === " ") { e.preventDefault(); setPlaying(!playing); }
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stopTimer();
    else if (playing) restartTimer();
  });

  // ---- 初始化 ----
  renderStats();
  showPhoto(0, true);
})();
