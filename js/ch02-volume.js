/* ============================================================
   Ch02 · 平面造体 — 明暗五调球体 + 卡拉瓦乔暗箱聚光灯
   ============================================================ */
(function () {
  var descEl = document.getElementById('volume-desc');
  var host = document.getElementById('volume-stage');
  if (!descEl || !host) return;

  descEl.innerHTML =
    '画布只有两维，人脑却硬能读出厚度。文艺复兴画家把一颗石膏球拆成<strong>五层调子</strong>，卡拉瓦乔又把周围全掐黑，只剩一束剧场聚光。' +
    '切换下方两种暗箱模式，拖动光源或聚光斑，看体积怎样从平面上浮出来。';

  // 头部与模式切换
  var head = document.createElement('div');
  head.className = 'stage-head';

  var title = document.createElement('div');
  title.className = 'stage-title';
  title.textContent = '暗箱双模式 · 拖动画面直接布光';
  head.appendChild(title);

  var modeRow = document.createElement('div');
  modeRow.className = 'btn-row';
  modeRow.style.margin = '0';

  var btnSphere = document.createElement('button');
  btnSphere.type = 'button';
  btnSphere.className = 'btn active';
  btnSphere.textContent = '五调石膏球';

  var btnCaravaggio = document.createElement('button');
  btnCaravaggio.type = 'button';
  btnCaravaggio.className = 'btn';
  btnCaravaggio.textContent = '卡拉瓦乔暗箱';

  modeRow.appendChild(btnSphere);
  modeRow.appendChild(btnCaravaggio);
  head.appendChild(modeRow);
  host.appendChild(head);

  var W = 760, H = 430;
  var cv = window.makeCanvas(W, H);
  cv.canvas.style.cursor = 'grab';
  host.appendChild(cv.canvas);

  // 离屏球体缓存，避免每帧覆盖主画布背景
  var sphereSize = 260;
  var sphereOff = document.createElement('canvas');
  sphereOff.width = sphereSize;
  sphereOff.height = sphereSize;
  var sphereCtx = sphereOff.getContext('2d');

  // 离屏静物缓存，绘制一次复用
  var stillOff = document.createElement('canvas');
  stillOff.width = W;
  stillOff.height = H;
  var stillCtx = stillOff.getContext('2d');

  // 暗箱遮罩缓冲
  var maskOff = document.createElement('canvas');
  maskOff.width = W;
  maskOff.height = H;
  var maskCtx = maskOff.getContext('2d');

  var mode = 'sphere'; // 'sphere' | 'tenebrism'
  var angle = 212;
  var warm = true;
  var spotX = 390;
  var spotY = 235;
  var spotR = 165;

  function buildStillLife(ctx) {
    ctx.fillStyle = '#120f0c';
    ctx.fillRect(0, 0, W, H);

    // 墙面微纹理
    var wall = ctx.createRadialGradient(W * 0.5, H * 0.4, 30, W * 0.5, H * 0.45, 440);
    wall.addColorStop(0, '#272018');
    wall.addColorStop(1, '#0e0b09');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, H);

    // 桌面
    var tableY = 335;
    var tg = ctx.createLinearGradient(0, tableY, 0, H);
    tg.addColorStop(0, '#463728');
    tg.addColorStop(1, '#18120d');
    ctx.fillStyle = tg;
    ctx.fillRect(0, tableY, W, H - tableY);
    ctx.fillStyle = '#2d2219';
    ctx.fillRect(0, tableY, W, 4);

    // 精装古书
    ctx.fillStyle = '#633d2a';
    ctx.fillRect(145, 305, 175, 30);
    ctx.fillStyle = '#d9cbb3';
    ctx.fillRect(154, 311, 158, 18);
    ctx.fillStyle = '#472a1c';
    ctx.fillRect(145, 305, 12, 30);

    // 蓝灰釉陶瓶
    var vx = 232, vy = 305;
    var vg = ctx.createLinearGradient(vx - 38, vy, vx + 38, vy);
    vg.addColorStop(0, '#2a3946');
    vg.addColorStop(0.38, '#5f7b90');
    vg.addColorStop(0.7, '#3c5060');
    vg.addColorStop(1, '#1e2832');
    ctx.fillStyle = vg;
    ctx.beginPath();
    ctx.moveTo(vx - 19, vy);
    ctx.bezierCurveTo(vx - 44, vy - 42, vx - 36, vy - 82, vx - 15, vy - 104);
    ctx.lineTo(vx - 12, vy - 120);
    ctx.lineTo(vx + 12, vy - 120);
    ctx.lineTo(vx + 15, vy - 104);
    ctx.bezierCurveTo(vx + 36, vy - 82, vx + 44, vy - 42, vx + 19, vy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(225, 238, 248, 0.28)';
    ctx.beginPath();
    ctx.ellipse(vx - 12, vy - 62, 6, 32, -0.18, 0, Math.PI * 2);
    ctx.fill();

    // 枯枝与两朵花
    ctx.strokeStyle = '#3f5d32';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(vx, vy - 120);
    ctx.quadraticCurveTo(vx - 18, vy - 148, vx - 28, vy - 165);
    ctx.moveTo(vx, vy - 120);
    ctx.quadraticCurveTo(vx + 14, vy - 152, vx + 26, vy - 170);
    ctx.stroke();

    ctx.fillStyle = '#c86c7a';
    ctx.beginPath();
    ctx.arc(vx - 28, vy - 165, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dfb05e';
    ctx.beginPath();
    ctx.arc(vx + 26, vy - 170, 9, 0, Math.PI * 2);
    ctx.fill();

    // 红苹果
    var ax = 415, ay = 307;
    var ag = ctx.createRadialGradient(ax - 9, ay - 10, 4, ax, ay, 30);
    ag.addColorStop(0, '#c64b43');
    ag.addColorStop(0.6, '#892724');
    ag.addColorStop(1, '#441111');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(ax, ay, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 205, 190, 0.36)';
    ctx.beginPath();
    ctx.ellipse(ax - 9, ay - 11, 7, 11, -0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#4e3322';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ax, ay - 26);
    ctx.quadraticCurveTo(ax + 3, ay - 38, ax + 9, ay - 41);
    ctx.stroke();

    // 水晶红酒杯
    var gx = 540, gy = 335;
    ctx.fillStyle = 'rgba(198, 214, 232, 0.24)';
    ctx.beginPath();
    ctx.moveTo(gx - 24, gy - 98);
    ctx.quadraticCurveTo(gx - 30, gy - 58, gx - 16, gy - 36);
    ctx.lineTo(gx + 16, gy - 36);
    ctx.quadraticCurveTo(gx + 30, gy - 58, gx + 24, gy - 98);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(135, 28, 34, 0.72)';
    ctx.beginPath();
    ctx.moveTo(gx - 21, gy - 72);
    ctx.quadraticCurveTo(gx - 25, gy - 52, gx - 14, gy - 39);
    ctx.lineTo(gx + 14, gy - 39);
    ctx.quadraticCurveTo(gx + 25, gy - 52, gx + 21, gy - 72);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(218, 228, 240, 0.35)';
    ctx.fillRect(gx - 2, gy - 36, 4, 34);
    ctx.beginPath();
    ctx.ellipse(gx, gy - 2, 20, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  buildStillLife(stillCtx);

  function drawSphereMode() {
    var ctx = cv.ctx;
    var bg = ctx.createRadialGradient(W * 0.4, H * 0.48, 30, W * 0.4, H * 0.48, 480);
    bg.addColorStop(0, '#191612');
    bg.addColorStop(1, '#080706');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    var cx = 290, cy = 205, r = 116;
    var rad = (angle * Math.PI) / 180;
    var lx = cx + Math.cos(rad) * 260;
    var ly = cy + Math.sin(rad) * 260;

    // 圆形石膏底座
    var baseY = cy + r + 14;
    var baseGrad = ctx.createLinearGradient(0, baseY, 0, baseY + 34);
    baseGrad.addColorStop(0, '#3a342c');
    baseGrad.addColorStop(1, '#14120f');
    ctx.fillStyle = baseGrad;
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 24, 158, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#474036';
    ctx.beginPath();
    ctx.ellipse(cx, baseY, 158, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#25211c';
    ctx.beginPath();
    ctx.ellipse(cx, baseY, 134, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // 底座投影
    var shRad = Math.PI + rad;
    var shX = cx + Math.cos(shRad) * 42;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.54)';
    ctx.beginPath();
    ctx.ellipse(shX, baseY + 2, 102, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // 离屏逐像素渲染五调石膏球
    var lightCol = warm ? [252, 224, 166] : [184, 210, 255];
    var ambientCol = warm ? [42, 33, 24] : [22, 31, 50];
    var half = sphereSize * 0.5;
    var img = sphereCtx.createImageData(sphereSize, sphereSize);
    var data = img.data;

    var ldx = Math.cos(rad) * 0.74;
    var ldy = Math.sin(rad) * 0.74;
    var ldz = 0.67;
    var ll = Math.hypot(ldx, ldy, ldz);
    ldx /= ll; ldy /= ll; ldz /= ll;

    var hx = ldx, hy = ldy, hz = ldz + 1;
    var hl = Math.hypot(hx, hy, hz);
    hx /= hl; hy /= hl; hz /= hl;

    var r2 = r * r;
    for (var y = 0; y < sphereSize; y++) {
      var dy = y - half;
      for (var x = 0; x < sphereSize; x++) {
        var dx = x - half;
        var d2 = dx * dx + dy * dy;
        var idx = (y * sphereSize + x) * 4;
        if (d2 <= r2) {
          var nz = Math.sqrt(r2 - d2);
          var nx = dx / r;
          var ny = dy / r;
          var nnz = nz / r;

          var ndotl = nx * ldx + ny * ldy + nnz * ldz;
          var diff = Math.max(0, ndotl);
          var spec = Math.pow(Math.max(0, nx * hx + ny * hy + nnz * hz), 32);
          // 来自底座的底部反光，让暗部透气
          var bounce = Math.max(0, ny) * Math.max(0, 0.45 - diff) * 0.42;
          // 明暗交界线处最暗
          var terminatorDip = Math.exp(-Math.pow((ndotl + 0.08) * 4.5, 2)) * 0.14;

          var lit = Math.max(0, diff * 0.86 + bounce - terminatorDip);
          var rr = ambientCol[0] + lightCol[0] * lit + spec * 245;
          var gg = ambientCol[1] + lightCol[1] * lit + spec * 240;
          var bb = ambientCol[2] + lightCol[2] * lit + spec * 225;

          data[idx] = Math.min(255, rr);
          data[idx + 1] = Math.min(255, gg);
          data[idx + 2] = Math.min(255, bb);
          data[idx + 3] = 255;
        } else {
          data[idx + 3] = 0;
        }
      }
    }
    sphereCtx.putImageData(img, 0, 0);
    ctx.drawImage(sphereOff, cx - half, cy - half);

    // 光源位置指示
    var clampedLx = Math.max(24, Math.min(W - 24, lx));
    var clampedLy = Math.max(24, Math.min(H - 24, ly));
    var glow = ctx.createRadialGradient(clampedLx, clampedLy, 2, clampedLx, clampedLy, 28);
    glow.addColorStop(0, warm ? 'rgba(255, 232, 178, 0.95)' : 'rgba(184, 210, 255, 0.95)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(clampedLx, clampedLy, 28, 0, Math.PI * 2);
    ctx.fill();

    // 五调引线标注
    function callout(text, px, py, tx, ty) {
      ctx.strokeStyle = 'rgba(242, 207, 136, 0.48)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(tx - 6, ty);
      ctx.stroke();

      ctx.fillStyle = '#f2cf88';
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '13px "Noto Sans SC", sans-serif';
      ctx.fillStyle = 'rgba(242, 207, 136, 0.92)';
      ctx.fillText(text, tx, ty + 4);
    }

    var dirX = Math.cos(rad), dirY = Math.sin(rad);
    callout('01 高光 · 光源直射镜面反射', cx + dirX * 56, cy + dirY * 56, 510, 82);
    callout('02 灰面 · 斜向受光过渡层', cx + dirX * 14, cy + dirY * 14 + 44, 510, 142);
    callout('03 明暗交界线 · 球体最暗脊线', cx - dirX * 26, cy - dirY * 26 - 10, 510, 202);
    callout('04 反光 · 底座弹回的透气弱光', cx - dirX * 48, cy + 78, 510, 262);
    callout('05 投影 · 物体钉死地面的锚点', shX, baseY + 2, 510, 322);
  }

  function drawTenebrismMode() {
    var ctx = cv.ctx;
    ctx.fillStyle = '#050404';
    ctx.fillRect(0, 0, W, H);

    maskCtx.clearRect(0, 0, W, H);
    maskCtx.globalCompositeOperation = 'source-over';
    maskCtx.drawImage(stillOff, 0, 0);

    maskCtx.globalCompositeOperation = 'destination-in';
    var grad = maskCtx.createRadialGradient(spotX, spotY, spotR * 0.08, spotX, spotY, spotR);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.68, 'rgba(255, 255, 255, 0.88)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    maskCtx.fillStyle = grad;
    maskCtx.fillRect(0, 0, W, H);

    ctx.drawImage(maskOff, 0, 0);

    // 暖色暗箱边缘光晕
    var halo = ctx.createRadialGradient(spotX, spotY, spotR * 0.72, spotX, spotY, spotR * 1.15);
    halo.addColorStop(0, 'rgba(242, 207, 136, 0)');
    halo.addColorStop(0.6, warm ? 'rgba(242, 207, 136, 0.09)' : 'rgba(154, 184, 232, 0.09)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(242, 207, 136, 0.82)';
    ctx.font = '13px "Noto Sans SC", sans-serif';
    ctx.fillText('拖动光斑掠过静物 · 光落到哪里，视线就被锁死在哪里', 20, 28);
  }

  function draw() {
    if (mode === 'sphere') drawSphereMode();
    else drawTenebrismMode();
  }

  // 控件区
  var controlsWrap = document.createElement('div');

  var angleSlider = window.makeSlider({
    min: 0,
    max: 360,
    step: 1,
    value: angle,
    label: '光源方位角 · 拖动观察明暗交界线与投影联动',
    display: function (v) { return Math.round(v) + '°'; },
    onInput: function (v) { angle = v; draw(); }
  });

  var spotSlider = window.makeSlider({
    min: 70,
    max: 290,
    step: 1,
    value: spotR,
    label: '暗箱聚光束半径 · 压缩光圈提高戏剧张力',
    display: function (v) { return Math.round(v) + ' px'; },
    onInput: function (v) { spotR = v; draw(); }
  });
  spotSlider.style.display = 'none';

  var toneRow = document.createElement('div');
  toneRow.className = 'btn-row';
  var bWarm = document.createElement('button');
  bWarm.type = 'button';
  bWarm.className = 'btn active';
  bWarm.textContent = '伦勃朗暖光 · 2800K';
  var bCool = document.createElement('button');
  bCool.type = 'button';
  bCool.className = 'btn';
  bCool.textContent = '卡拉瓦乔冷光 · 6200K';

  bWarm.addEventListener('click', function () {
    warm = true;
    bWarm.classList.add('active');
    bCool.classList.remove('active');
    draw();
  });
  bCool.addEventListener('click', function () {
    warm = false;
    bCool.classList.add('active');
    bWarm.classList.remove('active');
    draw();
  });

  toneRow.appendChild(bWarm);
  toneRow.appendChild(bCool);
  controlsWrap.appendChild(angleSlider);
  controlsWrap.appendChild(spotSlider);
  controlsWrap.appendChild(toneRow);
  host.appendChild(controlsWrap);

  // 底部双栏对照卡
  var compare = document.createElement('div');
  compare.className = 'grid grid-2';
  compare.style.marginTop = '18px';
  [
    ['五调造体法则', '缺少反光，暗部死成一块煤；缺少投影，物体飘在半空。五层调子齐全，二维平面立刻鼓出实体重量。'],
    ['卡拉瓦乔暗箱', '把八成画面沉进纯黑，只留一束聚光劈开主角。黑暗主动接管构图权，观众眼球无处可逃。']
  ].forEach(function (pair) {
    var card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = '<h3>' + pair[0] + '</h3><p>' + pair[1] + '</p>';
    compare.appendChild(card);
  });
  host.appendChild(compare);

  function setMode(next) {
    mode = next;
    btnSphere.classList.toggle('active', mode === 'sphere');
    btnCaravaggio.classList.toggle('active', mode === 'tenebrism');
    angleSlider.style.display = mode === 'sphere' ? '' : 'none';
    spotSlider.style.display = mode === 'tenebrism' ? '' : 'none';
    draw();
  }

  btnSphere.addEventListener('click', function () { setMode('sphere'); });
  btnCaravaggio.addEventListener('click', function () { setMode('tenebrism'); });

  window.bindCanvasDrag(cv.canvas, function (p) {
    if (mode === 'sphere') {
      var deg = (Math.atan2(p.y - 205, p.x - 290) * 180) / Math.PI;
      if (deg < 0) deg += 360;
      angle = Math.round(deg);
      angleSlider.setValue(angle, true);
      draw();
    } else {
      spotX = Math.max(30, Math.min(W - 30, p.x));
      spotY = Math.max(30, Math.min(H - 30, p.y));
      draw();
    }
  });

  draw();
})();
