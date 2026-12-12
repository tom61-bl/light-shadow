/* ============================================================
   Ch01 · 影子的几何学 — 真实本影/半影 + 光源尺寸滑块 + 距离平方反比(1/d²)
   ============================================================ */
(function () {
  var descEl = document.getElementById('what-desc');
  var host = document.getElementById('what-stage');
  if (!descEl || !host || !window.LightPhysics) return;

  descEl.innerHTML =
    '手机闪光灯贴脸直打，墙上立刻切出焦黑死硬的边缘；换一扇拉上白纱帘的落地窗，阴影瞬间化作细腻绒雾。' +
    '直接拖动画布里的光源改变距离，再推拉<strong>光源尺寸滑块</strong>，实时观察<strong>本影收缩</strong>、' +
    '<strong>半影扇形张开</strong>，以及墙面照度按<strong>距离平方反比</strong>陡降的物理现场。';

  // 舞台头部 + 预设按钮
  var head = document.createElement('div');
  head.className = 'stage-head';
  var title = document.createElement('div');
  title.className = 'stage-title';
  title.textContent = '暗房光学实验台 · 自由拖动光源 + 调节发光面积';
  head.appendChild(title);

  var presetRow = document.createElement('div');
  presetRow.className = 'btn-row';
  presetRow.style.margin = '0';
  head.appendChild(presetRow);
  host.appendChild(head);

  // 光学遥测读数条
  var telemetry = document.createElement('div');
  telemetry.className = 'telemetry-bar';
  telemetry.innerHTML =
    '<div class="telemetry-cell">' +
      '<span class="telemetry-label">本影宽度 UMBRA</span>' +
      '<span class="telemetry-value" id="umbraReadout">0 px</span>' +
      '<span class="telemetry-sub" id="umbraNote"></span>' +
    '</div>' +
    '<div class="telemetry-cell">' +
      '<span class="telemetry-label">半影羽化 PENUMBRA</span>' +
      '<span class="telemetry-value" id="penumbraReadout">0 px</span>' +
      '<span class="telemetry-sub" id="penumbraNote"></span>' +
    '</div>' +
    '<div class="telemetry-cell">' +
      '<span class="telemetry-label">墙面照度 1/d² FALLOFF</span>' +
      '<span class="telemetry-value" id="falloffReadout">100%</span>' +
      '<span class="telemetry-sub" id="falloffNote"></span>' +
    '</div>';
  host.appendChild(telemetry);

  var W = 760, H = 390;
  var cv = window.makeCanvas(W, H);
  cv.canvas.style.cursor = 'grab';
  host.appendChild(cv.canvas);

  // 状态参数
  var lx = 140;
  var ly = 195;
  var sourceRadius = 8; // 2 = 点光源硬影, 92 = 巨型柔光箱奶油影
  var obj = { x: 390, y: 140, w: 18, h: 110 };
  var wallX = 655;
  var refDist = wallX - 240; // 基准距离 415px 对应 100% 参考照度

  var umbraReadout = document.getElementById('umbraReadout');
  var umbraNote = document.getElementById('umbraNote');
  var penumbraReadout = document.getElementById('penumbraReadout');
  var penumbraNote = document.getElementById('penumbraNote');
  var falloffReadout = document.getElementById('falloffReadout');
  var falloffNote = document.getElementById('falloffNote');

  function draw() {
    var ctx = cv.ctx;
    ctx.fillStyle = '#090807';
    ctx.fillRect(0, 0, W, H);

    // 暗房距离刻度底格（帮助感知 1/d² 距离衰减）
    ctx.strokeStyle = 'rgba(242, 207, 136, 0.06)';
    ctx.lineWidth = 1;
    for (var gx = lx; gx < wallX; gx += 100) {
      ctx.beginPath();
      ctx.moveTo(gx, 24);
      ctx.lineTo(gx, H - 24);
      ctx.stroke();
    }

    var sh = window.LightPhysics.computeExtendedShadow({
      lx: lx,
      ly: ly,
      sourceRadius: sourceRadius,
      blockerX: obj.x,
      blockerTop: obj.y,
      blockerBot: obj.y + obj.h,
      wallX: wallX,
      refDist: refDist
    });

    // 1. 多重采样体积光锥：把扩展光源拆为 11 个子发光点投射真实遮蔽光束
    var samples = 11;
    var baseAlpha = Math.min(0.055, 0.022 * Math.sqrt(sh.wallIrradianceRatio) + 0.014);
    for (var s = 0; s < samples; s++) {
      var frac = samples === 1 ? 0.5 : s / (samples - 1);
      var sy = (ly - sourceRadius) + frac * (sourceRadius * 2);
      var mag = (wallX - lx) / Math.max(12, obj.x - lx);
      var hitTop = sy + (obj.y - sy) * mag;
      var hitBot = sy + (obj.y + obj.h - sy) * mag;
      var spreadTop = sy - 270;
      var spreadBot = sy + 270;

      var beamGrad = ctx.createLinearGradient(lx, sy, wallX, sy);
      beamGrad.addColorStop(0, 'rgba(255, 224, 152, ' + (baseAlpha * 2.1).toFixed(4) + ')');
      beamGrad.addColorStop(0.55, 'rgba(242, 198, 118, ' + (baseAlpha * 0.95).toFixed(4) + ')');
      beamGrad.addColorStop(1, 'rgba(242, 185, 100, ' + (baseAlpha * 0.42).toFixed(4) + ')');
      ctx.fillStyle = beamGrad;

      // 上半未遮挡扇区 + 遮挡物前方全扇区
      ctx.beginPath();
      ctx.moveTo(lx, sy);
      ctx.lineTo(wallX, spreadTop);
      ctx.lineTo(wallX, hitTop);
      ctx.lineTo(obj.x, obj.y);
      ctx.lineTo(obj.x, obj.y + obj.h);
      ctx.lineTo(wallX, hitBot);
      ctx.lineTo(wallX, spreadBot);
      ctx.closePath();
      ctx.fill();
    }

    // 2. 接收墙基底与逐行物理照度渲染（含本影、半影平滑渐变与 1/d² 衰减）
    var wallWidth = 36;
    ctx.fillStyle = '#151310';
    ctx.fillRect(wallX, 0, W - wallX, H);

    var profilePoints = [];
    for (var y = 0; y < H; y += 2) {
      var vis = sh.visibilityAtWallY(y + 1);
      var invSq = sh.inverseSquareAt(wallX, y + 1);
      // 距离光轴太远的自然角度余弦衰减
      var cosAng = (wallX - lx) / Math.hypot(wallX - lx, (y + 1) - ly);
      var irradiance = vis * invSq * Math.pow(cosAng, 3);
      var mapped = Math.min(1, irradiance * 0.78);

      var rCol = Math.round(16 + mapped * 232);
      var gCol = Math.round(14 + mapped * 196);
      var bCol = Math.round(12 + mapped * 126);
      ctx.fillStyle = 'rgb(' + rCol + ',' + gCol + ',' + bCol + ')';
      ctx.fillRect(wallX, y, wallWidth, 2);

      profilePoints.push({ y: y + 1, val: mapped });
    }

    // 墙右侧实时绘制照度剖面曲线（点光源方波 → 柔光箱平滑钟形曲线）
    var curveBaseX = wallX + wallWidth + 54;
    ctx.strokeStyle = 'rgba(242, 207, 136, 0.16)';
    ctx.beginPath();
    ctx.moveTo(curveBaseX, 18);
    ctx.lineTo(curveBaseX, H - 18);
    ctx.stroke();

    ctx.strokeStyle = '#f2cf88';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (var pi = 0; pi < profilePoints.length; pi++) {
      var pt = profilePoints[pi];
      var px = curveBaseX - pt.val * 44;
      if (pi === 0) ctx.moveTo(px, pt.y);
      else ctx.lineTo(px, pt.y);
    }
    ctx.stroke();

    // 3. 四条临界几何切线标注（揭示本影锥与半影扇）
    ctx.save();
    // 半影外边界线
    ctx.strokeStyle = 'rgba(154, 184, 232, 0.36)';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(lx, sh.sourceBot);
    ctx.lineTo(wallX, sh.penumbraTopOuter);
    ctx.moveTo(lx, sh.sourceTop);
    ctx.lineTo(wallX, sh.penumbraBotOuter);
    ctx.stroke();

    // 本影内边界线
    ctx.strokeStyle = 'rgba(242, 207, 136, 0.46)';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(lx, sh.sourceTop);
    ctx.lineTo(wallX, sh.umbraTopRaw);
    ctx.moveTo(lx, sh.sourceBot);
    ctx.lineTo(wallX, sh.umbraBotRaw);
    ctx.stroke();
    ctx.restore();

    // 4. 墙面本影/半影括号标尺
    function drawZoneBracket(y1, y2, color, labelText) {
      var cy1 = Math.max(8, Math.min(H - 8, y1));
      var cy2 = Math.max(8, Math.min(H - 8, y2));
      if (cy2 - cy1 < 14) return;
      var bx = wallX - 8;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(bx - 5, cy1);
      ctx.lineTo(bx, cy1);
      ctx.lineTo(bx, cy2);
      ctx.lineTo(bx - 5, cy2);
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.font = '12px "Noto Sans SC", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(labelText, bx - 9, (cy1 + cy2) * 0.5 + 4);
      ctx.textAlign = 'left';
    }

    if (sh.hasTrueUmbra && sh.umbraHeight >= 14) {
      drawZoneBracket(sh.umbraTop, sh.umbraBot, '#f2cf88', '本影 ' + Math.round(sh.umbraHeight) + 'px');
      drawZoneBracket(sh.penumbraTopOuter, sh.umbraTop, '#9ab8e8', '上半影');
      drawZoneBracket(sh.umbraBot, sh.penumbraBotOuter, '#9ab8e8', '下半影');
    } else {
      drawZoneBracket(
        sh.penumbraTopOuter,
        sh.penumbraBotOuter,
        '#9ab8e8',
        '纯半影包裹 ' + Math.round(sh.totalPenumbraWidth) + 'px'
      );
    }

    // 5. 遮挡物
    var blkGrad = ctx.createLinearGradient(obj.x, 0, obj.x + obj.w, 0);
    blkGrad.addColorStop(0, '#3d362d');
    blkGrad.addColorStop(0.35, '#25211c');
    blkGrad.addColorStop(1, '#12100d');
    ctx.fillStyle = blkGrad;
    ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
    ctx.strokeStyle = 'rgba(242, 207, 136, 0.25)';
    ctx.lineWidth = 1;
    ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);

    // 6. 光源实体绘制（随尺寸滑块从金属点光源平滑变形为大型柔光箱）
    var glowR = 32 + sourceRadius * 0.95;
    var srcGlow = ctx.createRadialGradient(lx, ly, 4, lx, ly, glowR);
    srcGlow.addColorStop(0, 'rgba(255, 243, 210, 0.72)');
    srcGlow.addColorStop(0.45, 'rgba(242, 196, 112, 0.22)');
    srcGlow.addColorStop(1, 'rgba(242, 196, 112, 0)');
    ctx.fillStyle = srcGlow;
    ctx.beginPath();
    ctx.arc(lx, ly, glowR, 0, Math.PI * 2);
    ctx.fill();

    if (sourceRadius <= 12) {
      // 紧凑金属聚光手电
      var ang = Math.atan2(obj.y + obj.h * 0.5 - ly, obj.x - lx);
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang);
      ctx.fillStyle = '#38322a';
      ctx.fillRect(-20, -9, 22, 18);
      ctx.strokeStyle = 'rgba(242, 207, 136, 0.4)';
      ctx.strokeRect(-20, -9, 22, 18);
      ctx.fillStyle = '#fff5d6';
      ctx.beginPath();
      ctx.arc(3, 0, Math.max(4, sourceRadius * 0.7), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      // 影棚梯形柔光箱 + 白色柔光布面
      ctx.fillStyle = '#26221d';
      ctx.beginPath();
      ctx.moveTo(lx - 26, ly - sourceRadius * 0.42);
      ctx.lineTo(lx, ly - sourceRadius);
      ctx.lineTo(lx, ly + sourceRadius);
      ctx.lineTo(lx - 26, ly + sourceRadius * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(242, 207, 136, 0.35)';
      ctx.stroke();

      var diffGrad = ctx.createLinearGradient(lx, ly - sourceRadius, lx, ly + sourceRadius);
      diffGrad.addColorStop(0, '#f2cf88');
      diffGrad.addColorStop(0.5, '#fff9eb');
      diffGrad.addColorStop(1, '#f2cf88');
      ctx.strokeStyle = diffGrad;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(lx, ly - sourceRadius);
      ctx.lineTo(lx, ly + sourceRadius);
      ctx.stroke();
      ctx.lineCap = 'butt';
    }

    // 7. 简洁图注（零括号）
    ctx.fillStyle = 'rgba(236, 229, 216, 0.58)';
    ctx.font = '12px "Noto Sans SC", sans-serif';
    ctx.fillText(sourceRadius <= 12 ? '点光源 · 可上下左右拖动' : '柔光箱 · 可上下左右拖动', Math.max(14, lx - 36), Math.max(22, ly - sourceRadius - 14));
    ctx.fillText('遮挡物', obj.x - 8, obj.y - 10);
    ctx.fillText('墙面照度分布', wallX - 2, 18);

    // 距离标尺线
    var rulerY = H - 16;
    ctx.strokeStyle = 'rgba(242, 207, 136, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(lx, rulerY);
    ctx.lineTo(wallX, rulerY);
    ctx.stroke();
    ctx.fillStyle = 'rgba(242, 207, 136, 0.72)';
    ctx.fillText('光源至墙距离 d = ' + Math.round(sh.wallDistance) + ' px', (lx + wallX) * 0.5 - 68, rulerY - 6);

    // 8. 刷新光学遥测读数
    umbraReadout.textContent = Math.round(sh.umbraHeight) + ' px';
    umbraNote.textContent = sh.hasTrueUmbra
      ? (sourceRadius <= 10 ? '刀割硬核' : '正在收缩')
      : '真本影消失';

    penumbraReadout.textContent = Math.round(sh.totalPenumbraWidth) + ' px';
    penumbraNote.textContent = sourceRadius <= 10
      ? '边缘极锐'
      : sourceRadius < 52
        ? '柔化羽化带'
        : '奶油漫射包裹';

    var pct = Math.round(sh.wallIrradianceRatio * 100);
    var evDelta = Math.log2(Math.max(0.01, sh.wallIrradianceRatio));
    falloffReadout.textContent = pct + '%';
    falloffNote.textContent = (evDelta >= 0 ? '+' : '') + evDelta.toFixed(1) + ' EV';
  }

  // 滑块：光源尺寸 + 光源距离
  var sizeSlider = window.makeSlider({
    min: 2,
    max: 96,
    step: 1,
    value: sourceRadius,
    label: '光源发光尺寸 · 点光源硬影到巨型柔光箱奶油影',
    display: function (v) {
      var tag = v <= 10 ? '点光源' : v <= 42 ? '中型柔光罩' : v <= 72 ? '大窗纱帘' : '巨型柔光箱';
      return tag + ' · ' + Math.round(v * 2) + ' mm';
    },
    onInput: function (v) {
      sourceRadius = v;
      syncPresetButtons();
      draw();
    }
  });

  var distSlider = window.makeSlider({
    min: 55,
    max: 315,
    step: 1,
    value: lx,
    label: '光源水平位置 · 验证距离平方反比照度衰减',
    display: function (v) {
      return '距墙 ' + Math.round(wallX - v) + ' px';
    },
    onInput: function (v) {
      lx = v;
      draw();
    }
  });

  host.appendChild(sizeSlider);
  host.appendChild(distSlider);

  // 三个快捷预设
  var presets = [
    { label: '裸灯点光源 · 刀割硬影', r: 3, x: 135, y: 195 },
    { label: '台灯柔光罩 · 半柔过渡', r: 34, x: 185, y: 195 },
    { label: '巨型柔光箱 · 本影消失', r: 88, x: 235, y: 195 }
  ];
  var presetBtns = [];

  function syncPresetButtons() {
    presetBtns.forEach(function (item) {
      var match = Math.abs(sourceRadius - item.cfg.r) <= 4;
      item.btn.classList.toggle('active', match);
    });
  }

  presets.forEach(function (cfg) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.textContent = cfg.label;
    b.addEventListener('click', function () {
      lx = cfg.x;
      ly = cfg.y;
      sourceRadius = cfg.r;
      sizeSlider.setValue(cfg.r, true);
      distSlider.setValue(cfg.x, true);
      syncPresetButtons();
      draw();
    });
    presetRow.appendChild(b);
    presetBtns.push({ btn: b, cfg: cfg });
  });

  // 画布自由拖拽光源
  window.bindCanvasDrag(cv.canvas, function (p) {
    lx = window.LightPhysics.clamp(Math.round(p.x), 55, obj.x - 65);
    ly = window.LightPhysics.clamp(Math.round(p.y), 45, H - 45);
    distSlider.setValue(lx, true);
    draw();
  });

  syncPresetButtons();
  draw();
})();
