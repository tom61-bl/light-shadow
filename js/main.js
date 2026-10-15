/* ============================================================
   光影志 · main.js — 封面鼠标光源 + 通用滚动逻辑
   ============================================================ */

// ===== 封面：指针即光源，没有操作时也照在标题上 =====
(function () {
  const cover = document.getElementById('cover');
  const light = document.getElementById('coverLight');
  const cursor = document.getElementById('coverCursor');
  const h1 = cover.querySelector('h1');

  function place(x, y) {
    light.style.left = x + 'px';
    light.style.top = y + 'px';
    cursor.style.left = x + 'px';
    cursor.style.top = y + 'px';
    light.style.opacity = '1';
    cursor.style.opacity = '1';
    const rect = h1.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    h1.style.setProperty('--mx', ((x - rect.left) / rect.width * 100) + '%');
    h1.style.setProperty('--my', ((y - rect.top) / rect.height * 100) + '%');
  }

  function lightTitle() {
    const rect = h1.getBoundingClientRect();
    place(rect.left + rect.width / 2, rect.top + rect.height * 0.45);
  }

  lightTitle();
  window.addEventListener('resize', lightTitle);

  function follow(e) {
    const coverRect = cover.getBoundingClientRect();
    if (e.clientY >= coverRect.top && e.clientY <= coverRect.bottom) {
      place(e.clientX, e.clientY);
    } else {
      light.style.opacity = '0';
      cursor.style.opacity = '0';
    }
  }

  cover.addEventListener('pointerdown', follow);
  cover.addEventListener('pointermove', follow);
})();

// ===== 手机章节菜单 =====
(function () {
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  if (!toggle || !links) return;

  function setOpen(open) {
    links.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.textContent = open ? '关闭' : '章节';
  }

  toggle.addEventListener('click', function () {
    setOpen(!links.classList.contains('is-open'));
  });
  links.addEventListener('click', function (e) {
    if (e.target.closest('a')) setOpen(false);
  });
})();

// ===== 滚动显现 =====
(function () {
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(function (el) {
    observer.observe(el);
  });
})();

// ===== 通用工具：创建滑块 =====
window.makeSlider = function (config) {
  // config: { min, max, step, value, label, onInput }
  const wrap = document.createElement('div');
  wrap.className = 'control';

  const label = document.createElement('label');
  label.innerHTML = config.label + ' <span class="val"></span>';
  const valSpan = label.querySelector('.val');

  const input = document.createElement('input');
  input.type = 'range';
  input.min = config.min;
  input.max = config.max;
  input.step = config.step || 1;
  input.value = config.value;

  function update() {
    valSpan.textContent = config.display ? config.display(input.value) : input.value;
    if (config.onInput) config.onInput(parseFloat(input.value));
  }

  input.addEventListener('input', update);
  update();

  wrap.appendChild(label);
  wrap.appendChild(input);

  // 暴露 setValue 方法
  wrap.setValue = function (v) {
    input.value = v;
    update();
  };
  wrap.input = input;

  return wrap;
};

// ===== 通用工具：把指针换算成画布像素，鼠标和触摸共用 =====
window.canvasPoint = function (canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (canvas.width / rect.width);
  const y = (event.clientY - rect.top) * (canvas.height / rect.height);
  return { x: x, y: y };
};

window.bindCanvasDrag = function (canvas, onDrag) {
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', function (event) {
    canvas.setPointerCapture(event.pointerId);
    onDrag(window.canvasPoint(canvas, event), event);
  });
  canvas.addEventListener('pointermove', function (event) {
    if (!canvas.hasPointerCapture(event.pointerId)) return;
    onDrag(window.canvasPoint(canvas, event), event);
  });
};

// ===== 通用工具：创建画布 =====
window.makeCanvas = function (w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  return { canvas: canvas, ctx: ctx };
};
