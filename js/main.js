/* ============================================================
   光影志 · main.js — GPU 惯性暗房光束 + 导航与高性能控件工具
   ============================================================ */

// ===== 封面：GPU translate3d + rAF 惯性阻尼 + 触控与闲置漂移 + 离屏休眠 =====
(function () {
  var cover = document.getElementById('cover');
  var light = document.getElementById('coverLight');
  var cursor = document.getElementById('coverCursor');
  if (!cover || !light || !cursor) return;

  var h1 = cover.querySelector('h1');
  var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reducedMotion = motionQuery.matches;

  var targetX = window.innerWidth * 0.5;
  var targetY = window.innerHeight * 0.45;
  var currX = targetX;
  var currY = targetY;
  var isCoverVisible = true;
  var isInsideCover = true;
  var lastInputAt = 0;
  var rafId = 0;

  var titleBox = { left: 0, top: 0, width: 1, height: 1 };

  function measureTitle() {
    if (!h1) return;
    var r = h1.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      titleBox.left = r.left;
      titleBox.top = r.top;
      titleBox.width = r.width;
      titleBox.height = r.height;
    }
  }

  function centerOnTitle(snapImmediate) {
    measureTitle();
    targetX = titleBox.left + titleBox.width * 0.5;
    targetY = titleBox.top + titleBox.height * 0.48;
    if (snapImmediate) {
      currX = targetX;
      currY = targetY;
      applyTransform(currX, currY);
    }
  }

  function applyTransform(x, y) {
    var tx = Math.round(x * 10) / 10;
    var ty = Math.round(y * 10) / 10;
    var transformValue = 'translate3d(' + tx + 'px, ' + ty + 'px, 0)';
    light.style.transform = transformValue;
    cursor.style.transform = transformValue;

    if (titleBox.width > 0 && titleBox.height > 0 && h1) {
      var mx = ((tx - titleBox.left) / titleBox.width) * 100;
      var my = ((ty - titleBox.top) / titleBox.height) * 100;
      h1.style.setProperty('--mx', mx.toFixed(1) + '%');
      h1.style.setProperty('--my', my.toFixed(1) + '%');
    }
  }

  function setBeamVisible(show) {
    var op = show ? '1' : '0';
    if (light.style.opacity !== op) {
      light.style.opacity = op;
      cursor.style.opacity = op;
    }
  }

  function tick(now) {
    if (!isCoverVisible) {
      rafId = 0;
      return;
    }

    // 移动端或桌面端静置超过 2 秒后，启用暗房呼吸微漂移
    if (!reducedMotion && now - lastInputAt > 2000) {
      var cx = titleBox.left + titleBox.width * 0.5;
      var cy = titleBox.top + titleBox.height * 0.48;
      var rx = Math.min(180, Math.max(68, titleBox.width * 0.36));
      var ry = Math.min(72, Math.max(28, titleBox.height * 0.32));
      targetX = cx + Math.sin(now * 0.00105) * rx;
      targetY = cy + Math.sin(now * 0.0021) * ry;
      isInsideCover = true;
    }

    setBeamVisible(isInsideCover);

    if (reducedMotion) {
      currX = targetX;
      currY = targetY;
      applyTransform(currX, currY);
      rafId = 0;
      return;
    }

    // 惯性阻尼插值 (lerp)
    var damping = 0.14;
    currX += (targetX - currX) * damping;
    currY += (targetY - currY) * damping;
    applyTransform(currX, currY);

    rafId = window.requestAnimationFrame(tick);
  }

  function ensureLoop() {
    if (!isCoverVisible) return;
    if (!rafId) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function onInputPoint(clientX, clientY) {
    var coverRect = cover.getBoundingClientRect();
    if (clientY >= coverRect.top && clientY <= coverRect.bottom) {
      targetX = clientX;
      targetY = clientY;
      lastInputAt = performance.now();
      isInsideCover = true;
      ensureLoop();
    } else {
      isInsideCover = false;
      setBeamVisible(false);
    }
  }

  cover.addEventListener('pointerdown', function (e) {
    measureTitle();
    onInputPoint(e.clientX, e.clientY);
  }, { passive: true });

  cover.addEventListener('pointermove', function (e) {
    onInputPoint(e.clientX, e.clientY);
  }, { passive: true });

  cover.addEventListener('touchstart', function (e) {
    if (e.touches && e.touches[0]) {
      measureTitle();
      onInputPoint(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  cover.addEventListener('touchmove', function (e) {
    if (e.touches && e.touches[0]) {
      onInputPoint(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  window.addEventListener('resize', function () {
    centerOnTitle(reducedMotion);
    ensureLoop();
  }, { passive: true });

  window.addEventListener('scroll', function () {
    if (isCoverVisible) measureTitle();
  }, { passive: true });

  if (motionQuery.addEventListener) {
    motionQuery.addEventListener('change', function (e) {
      reducedMotion = e.matches;
      if (reducedMotion) {
        centerOnTitle(true);
      } else {
        ensureLoop();
      }
    });
  }

  // IntersectionObserver：离开首屏立即暂停 rAF 并隐藏固定光斑
  var coverObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      isCoverVisible = entry.isIntersecting;
      if (isCoverVisible) {
        measureTitle();
        setBeamVisible(true);
        ensureLoop();
      } else {
        setBeamVisible(false);
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      }
    });
  }, { threshold: 0.04 });

  coverObserver.observe(cover);
  centerOnTitle(true);
  setBeamVisible(true);
  ensureLoop();
})();

// ===== 手机目录折叠与当前章节高亮 =====
(function () {
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  if (!toggle || !links) return;

  function setOpen(open) {
    links.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.textContent = open ? '收起' : '目录';
  }

  toggle.addEventListener('click', function () {
    setOpen(!links.classList.contains('is-open'));
  });

  links.addEventListener('click', function (e) {
    if (e.target.closest('a')) setOpen(false);
  });

  var anchors = Array.prototype.slice.call(links.querySelectorAll('a[href^="#"]'));
  var sectionObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var id = '#' + entry.target.id;
        anchors.forEach(function (a) {
          a.classList.toggle('is-current', a.getAttribute('href') === id);
        });
      }
    });
  }, { rootMargin: '-35% 0px -50% 0px', threshold: 0 });

  anchors.forEach(function (a) {
    var target = document.querySelector(a.getAttribute('href'));
    if (target) sectionObserver.observe(target);
  });
})();

// ===== 滚动渐显 =====
(function () {
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll('.reveal').forEach(function (el) {
    observer.observe(el);
  });
})();

// ===== 通用工具：rAF 合批滑块 =====
window.makeSlider = function (config) {
  var wrap = document.createElement('div');
  wrap.className = 'control';

  var label = document.createElement('label');
  var titleSpan = document.createElement('span');
  titleSpan.textContent = config.label;
  var valSpan = document.createElement('span');
  valSpan.className = 'val';
  label.appendChild(titleSpan);
  label.appendChild(valSpan);

  var input = document.createElement('input');
  input.type = 'range';
  input.min = config.min;
  input.max = config.max;
  input.step = config.step || 1;
  input.value = config.value;
  input.setAttribute('aria-label', config.label);

  var pendingRaf = 0;

  function renderValue(notify) {
    var num = parseFloat(input.value);
    valSpan.textContent = config.display ? config.display(num) : String(num);
    if (notify && config.onInput) config.onInput(num);
  }

  input.addEventListener('input', function () {
    valSpan.textContent = config.display ? config.display(parseFloat(input.value)) : input.value;
    if (pendingRaf) return;
    pendingRaf = window.requestAnimationFrame(function () {
      pendingRaf = 0;
      if (config.onInput) config.onInput(parseFloat(input.value));
    });
  });

  renderValue(false);
  wrap.appendChild(label);
  wrap.appendChild(input);

  wrap.setValue = function (v, silent) {
    input.value = v;
    renderValue(!silent);
  };
  wrap.input = input;

  return wrap;
};

// ===== 通用工具：指针坐标换算与触控拖拽 =====
window.canvasPoint = function (canvas, event) {
  var rect = canvas.getBoundingClientRect();
  var x = (event.clientX - rect.left) * (canvas.width / Math.max(1, rect.width));
  var y = (event.clientY - rect.top) * (canvas.height / Math.max(1, rect.height));
  return { x: x, y: y };
};

window.bindCanvasDrag = function (canvas, onDrag) {
  canvas.style.touchAction = 'none';
  var dragging = false;
  var rafPending = 0;
  var latestPoint = null;
  var latestEvent = null;

  function flush() {
    rafPending = 0;
    if (latestPoint) onDrag(latestPoint, latestEvent);
  }

  canvas.addEventListener('pointerdown', function (event) {
    dragging = true;
    try { canvas.setPointerCapture(event.pointerId); } catch (err) {}
    latestPoint = window.canvasPoint(canvas, event);
    latestEvent = event;
    onDrag(latestPoint, latestEvent);
  });

  canvas.addEventListener('pointermove', function (event) {
    if (!dragging) return;
    latestPoint = window.canvasPoint(canvas, event);
    latestEvent = event;
    if (!rafPending) {
      rafPending = window.requestAnimationFrame(flush);
    }
  });

  function stopDrag() {
    dragging = false;
  }

  canvas.addEventListener('pointerup', stopDrag);
  canvas.addEventListener('pointercancel', stopDrag);
};

// ===== 通用工具：创建高清画布 =====
window.makeCanvas = function (w, h) {
  var canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  var ctx = canvas.getContext('2d');
  return { canvas: canvas, ctx: ctx };
};
