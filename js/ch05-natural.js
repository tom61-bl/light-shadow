/* ============================================================
   Ch05 · 追太阳的人 — 朝夕色温轨迹 + 逆光测光 + 影调直方图三联实验室
   ============================================================ */
(function () {
  var descEl = document.getElementById('natural-desc');
  var host = document.getElementById('natural-stage');
  if (!descEl || !host) return;

  descEl.innerHTML =
    '太阳不听任何人指挥，摄影师只能挑时刻、抢角度、控测光。' +
    '下面把一整天的<strong>太阳色温轨迹</strong>、<strong>逆光点测光二选一</strong>与<strong>高低调直方图</strong>并排拆开，三步吃透户外自然光。';

  function lerp(a, b, f) { return a + (b - a) * f; }
  function mix(c1, c2, f) {
    return [lerp(c1[0], c2[0], f), lerp(c1[1], c2[1], f), lerp(c1[2], c2[2], f)];
  }
  function rgb(c) {
    return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')';
  }

  // =========================================================
  // 面板 A：朝夕太阳轨迹与色温（全宽）
  // =========================================================
  var dayStage = document.createElement('div');
  dayStage.className = 'stage';
  host.appendChild(dayStage);

  var dayHead = document.createElement('div');
  dayHead.className = 'stage-head';
  dayHead.innerHTML =
    '<div class="stage-title">01 太阳轨迹与色温 · 拖动时间轴追黄金时刻与蓝调时刻</div>' +
    '<div class="btn-row" id="dayPresets" style="margin:0;"></div>';
  dayStage.appendChild(dayHead);

  var dayTelemetry = document.createElement('div');
  dayTelemetry.className = 'telemetry-bar';
  dayTelemetry.innerHTML =
    '<div class="telemetry-cell">' +
      '<span class="telemetry-label">当前时段 PHASE</span>' +
      '<span class="telemetry-value" id="dayPhase" style="font-size:16px;font-family:var(--sans);">黄金时刻 · 日落</span>' +
    '</div>' +
    '<div class="telemetry-cell">' +
      '<span class="telemetry-label">色温估算 KELVIN</span>' +
      '<span class="telemetry-value" id="dayKelvin">3100 K</span>' +
    '</div>' +
    '<div class="telemetry-cell">' +
      '<span class="telemetry-label">树影倍率 SHADOW</span>' +
      '<span class="telemetry-value" id="dayShadow">2.8x</span>' +
    '</div>';
  dayStage.appendChild(dayTelemetry);

  var dW = 760, dH = 340;
  var dayCv = window.makeCanvas(dW, dH);
  dayStage.appendChild(dayCv.canvas);

  var t = 17.6;
  var phaseOut = document.getElementById('dayPhase');
  var kelvinOut = document.getElementById('dayKelvin');
  var shadowOut = document.getElementById('dayShadow');

  function skyColors(hour) {
    var keys = [
      [4.0, [10, 14, 34], [18, 24, 52]],
      [5.3, [34, 46, 88], [92, 78, 108]],
      [6.4, [118, 106, 134], [244, 148, 92]],
      [8.2, [96, 152, 218], [198, 220, 242]],
      [12.0, [74, 142, 224], [198, 226, 250]],
      [15.8, [96, 152, 218], [198, 220, 242]],
      [17.8, [132, 110, 140], [248, 152, 88]],
      [19.0, [48, 56, 106], [110, 82, 118]],
      [20.0, [12, 16, 38], [22, 26, 54]]
    ];
    for (var i = 0; i < keys.length - 1; i++) {
      if (hour >= keys[i][0] && hour <= keys[i + 1][0]) {
        var f = (hour - keys[i][0]) / (keys[i + 1][0] - keys[i][0]);
        return [mix(keys[i][1], keys[i + 1][1], f), mix(keys[i][2], keys[i + 1][2], f)];
      }
    }
    return [keys[0][1], keys[0][2]];
  }

  function sunPos(hour) {
    var dayF = (hour - 6) / 12;
    if (dayF < 0 || dayF > 1) return null;
    return {
      x: lerp(80, dW - 80, dayF),
      y: dH * 0.64 - Math.sin(dayF * Math.PI) * 195,
      elev: Math.sin(dayF * Math.PI)
    };
  }

  function drawDay() {
    var ctx = dayCv.ctx;
    var cols = skyColors(t);
    var sky = ctx.createLinearGradient(0, 0, 0, dH * 0.72);
    sky.addColorStop(0, rgb(cols[0]));
    sky.addColorStop(1, rgb(cols[1]));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, dW, dH);

    var sp = sunPos(t);
    if (sp) {
      var warmF = Math.min(1, Math.abs((t - 12) / 5.8));
      var sunCol = mix([255, 250, 236], [255, 134, 56], warmF);
      var glow = ctx.createRadialGradient(sp.x, sp.y, 4, sp.x, sp.y, 92);
      glow.addColorStop(0, 'rgba(255, 224, 152, 0.92)');
      glow.addColorStop(1, 'rgba(255, 196, 112, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 92, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = rgb(sunCol);
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    // 三层远山剪影
    var layers = [
      { y: dH * 0.6, amp: 32, freq: 0.014, ph: 1, col: 'rgba(66, 76, 98, 0.55)' },
      { y: dH * 0.64, amp: 24, freq: 0.02, ph: 2.2, col: 'rgba(46, 54, 70, 0.76)' },
      { y: dH * 0.68, amp: 15, freq: 0.026, ph: 3.5, col: 'rgba(30, 36, 46, 0.9)' }
    ];
    layers.forEach(function (ly) {
      ctx.fillStyle = ly.col;
      ctx.beginPath();
      ctx.moveTo(0, ly.y);
      for (var x = 0; x <= dW; x += 36) {
        ctx.lineTo(x, ly.y - 32 - Math.sin(x * ly.freq + ly.ph) * ly.amp);
      }
      ctx.lineTo(dW, dH);
      ctx.lineTo(0, dH);
      ctx.closePath();
      ctx.fill();
    });

    // 地面
    var gGrad = ctx.createLinearGradient(0, dH * 0.68, 0, dH);
    gGrad.addColorStop(0, '#2a2e25');
    gGrad.addColorStop(1, '#141712');
    ctx.fillStyle = gGrad;
    ctx.fillRect(0, dH * 0.68, dW, dH * 0.32);

    // 孤树与动态树影
    var tx = dW * 0.5, ty = dH * 0.69;
    if (sp) {
      var shadowLen = 36 + (1 - sp.elev) * 200;
      var dir = sp.x < tx ? 1 : -1;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.beginPath();
      ctx.ellipse(tx + dir * shadowLen * 0.52, ty + 8, shadowLen * 0.62, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      shadowOut.textContent = (0.4 + (1 - sp.elev) * 3.2).toFixed(1) + 'x';
    } else {
      shadowOut.textContent = '无直射影';
    }

    ctx.fillStyle = '#3b2b1d';
    ctx.fillRect(tx - 6, ty - 74, 12, 74);
    ctx.fillStyle = '#1f331e';
    ctx.beginPath();
    ctx.arc(tx - 18, ty - 84, 24, 0, Math.PI * 2);
    ctx.arc(tx + 18, ty - 82, 22, 0, Math.PI * 2);
    ctx.arc(tx, ty - 98, 30, 0, Math.PI * 2);
    ctx.fill();

    // 色温与时段读数
    var hh = Math.floor(t), mm = Math.floor((t - hh) * 60);
    var timeStr = (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
    var phase, kelvin;
    if (t >= 5.6 && t < 7.2) { phase = '黄金时刻 · 日出'; kelvin = 3000; }
    else if (t >= 16.8 && t < 18.4) { phase = '黄金时刻 · 日落'; kelvin = 2900; }
    else if ((t >= 4.7 && t < 5.6) || (t >= 18.4 && t < 19.5)) { phase = '蓝调时刻 · 冷暖对撞'; kelvin = 7400; }
    else if (t >= 11 && t <= 13.5) { phase = '正午顶光 · 硬白短影'; kelvin = 5600; }
    else if (t >= 7.2 && t < 16.8) { phase = '日间斜光'; kelvin = 5200; }
    else { phase = '深夜微光'; kelvin = 8200; }

    phaseOut.textContent = timeStr + ' · ' + phase;
    kelvinOut.textContent = kelvin + ' K';
  }

  var daySlider = window.makeSlider({
    min: 4,
    max: 20,
    step: 0.1,
    value: t,
    label: '拨动太阳时刻 · 04:00 至 20:00',
    display: function (v) {
      var hh = Math.floor(v), mm = Math.floor((v - hh) * 60);
      return (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
    },
    onInput: function (v) { t = v; drawDay(); }
  });
  dayStage.appendChild(daySlider);

  var dayPresetsEl = document.getElementById('dayPresets');
  [
    ['日出黄金', 6.3],
    ['正午顶光', 12.2],
    ['日落黄金', 17.6],
    ['城市蓝调', 19.0]
  ].forEach(function (p) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.textContent = p[0];
    b.addEventListener('click', function () {
      t = p[1];
      daySlider.setValue(t, true);
      drawDay();
    });
    dayPresetsEl.appendChild(b);
  });
  drawDay();

  // =========================================================
  // 下方双联实验室：左逆光测光 + 右高低调直方图
  // =========================================================
  var subgrid = document.createElement('div');
  subgrid.className = 'triptych-subgrid';
  host.appendChild(subgrid);

  // ----- 面板 B：逆光点测光 -----
  var backStage = document.createElement('div');
  backStage.className = 'stage';
  subgrid.appendChild(backStage);

  var backTitle = document.createElement('div');
  backTitle.className = 'stage-title';
  backTitle.style.marginBottom = '12px';
  backTitle.textContent = '02 逆光点测光 · 剪影与发丝轮廓光二选一';
  backStage.appendChild(backTitle);

  var bW = 520, bH = 320;
  var backCv = window.makeCanvas(bW, bH);
  backStage.appendChild(backCv.canvas);

  var expo = -1.6;
  function drawBacklight() {
    var ctx = backCv.ctx;
    var bgOver = Math.max(0, expo / 2);
    var personF = Math.max(0, (expo + 2) / 4);

    var sky = ctx.createLinearGradient(0, 0, 0, bH);
    sky.addColorStop(0, rgb(mix([36, 46, 86], [238, 240, 248], bgOver)));
    sky.addColorStop(1, rgb(mix([244, 138, 76], [255, 244, 228], bgOver)));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, bW, bH);

    var sunG = ctx.createRadialGradient(bW * 0.5, 168, 8, bW * 0.5, 168, 108);
    sunG.addColorStop(0, 'rgba(255, 250, 220, 0.96)');
    sunG.addColorStop(1, 'rgba(255, 200, 120, 0)');
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(bW * 0.5, 168, 108, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = rgb(mix([48, 40, 34], [195, 185, 168], bgOver));
    ctx.fillRect(0, 266, bW, 54);

    var px = bW * 0.5, py = 266;
    var rim = Math.sin(Math.min(1, personF + 0.25) * Math.PI);

    ctx.save();
    ctx.shadowColor = 'rgba(255, 230, 170, ' + (0.45 + rim * 0.55).toFixed(2) + ')';
    ctx.shadowBlur = 16 + rim * 24;
    ctx.fillStyle = personF < 0.16 ? '#120e0a' : rgb(mix([18, 14, 11], [202, 164, 134], personF));

    // 人物剪影
    ctx.beginPath();
    ctx.moveTo(px - 34, py - 84);
    ctx.quadraticCurveTo(px - 44, py - 42, px - 26, py);
    ctx.lineTo(px + 26, py);
    ctx.quadraticCurveTo(px + 44, py - 42, px + 34, py - 84);
    ctx.quadraticCurveTo(px, py - 94, px - 34, py - 84);
    ctx.closePath();
    ctx.fill();

    ctx.fillRect(px - 9, py - 100, 18, 18);
    ctx.beginPath();
    ctx.ellipse(px, py - 125, 22, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (personF > 0.12) {
      ctx.strokeStyle = 'rgba(255, 240, 198, ' + (0.55 + rim * 0.45).toFixed(2) + ')';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(px, py - 125, 22, 26, 0, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(7, 6, 6, 0.65)';
    ctx.fillRect(12, 12, bW - 24, 30);
    ctx.fillStyle = '#f2cf88';
    ctx.font = '13px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    var msg = personF < 0.22
      ? '对亮天空测光 · 剪影靠外轮廓说话'
      : personF < 0.72
        ? '折中曝光 · 头发与肩膀亮起金色轮廓边'
        : '对人脸测光 · 背景过曝，画面轻盈梦幻';
    ctx.fillText(msg, bW * 0.5, 32);
    ctx.textAlign = 'left';
  }

  var expoSlider = window.makeSlider({
    min: -2,
    max: 2,
    step: 0.1,
    value: expo,
    label: '手机点测光曝光补偿',
    display: function (v) { return (v > 0 ? '+' : '') + v.toFixed(1) + ' EV'; },
    onInput: function (v) { expo = v; drawBacklight(); }
  });
  backStage.appendChild(expoSlider);

  var bRow = document.createElement('div');
  bRow.className = 'btn-row';
  [['纯黑剪影', -2.0], ['金边轮廓光', 0.2], ['人物提亮', 1.8]].forEach(function (item) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.textContent = item[0];
    b.addEventListener('click', function () {
      expo = item[1];
      expoSlider.setValue(expo, true);
      drawBacklight();
    });
    bRow.appendChild(b);
  });
  backStage.appendChild(bRow);
  drawBacklight();

  // ----- 面板 C：高低调与实时像素直方图 -----
  var keyStage = document.createElement('div');
  keyStage.className = 'stage';
  subgrid.appendChild(keyStage);

  var keyTitle = document.createElement('div');
  keyTitle.className = 'stage-title';
  keyTitle.style.marginBottom = '12px';
  keyTitle.textContent = '03 高低调影调 · 像素直方图左沉低调，右聚高调';
  keyStage.appendChild(keyTitle);

  var kW = 520, kH = 320;
  var keyCv = window.makeCanvas(kW, kH);
  keyStage.appendChild(keyCv.canvas);

  var toneKey = 0.22;
  function drawKey() {
    var ctx = keyCv.ctx;
    var base = 18 + toneKey * 212;
    var bg = ctx.createLinearGradient(0, 0, 0, kH);
    bg.addColorStop(0, 'rgb(' + Math.round(base + 14) + ',' + Math.round(base + 12) + ',' + Math.round(base + 10) + ')');
    bg.addColorStop(1, 'rgb(' + Math.round(base) + ',' + Math.round(base - 2) + ',' + Math.round(base - 4) + ')');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, kW, kH);

    // 左侧静物花瓶
    var vx = 148, vy = 205;
    ctx.fillStyle = 'rgb(' + Math.max(8, Math.round(base - 42)) + ',' + Math.max(8, Math.round(base - 44)) + ',' + Math.max(8, Math.round(base - 48)) + ')';
    ctx.fillRect(0, 265, kW, 55);

    var dark = Math.max(10, Math.round(base - 115));
    var light = Math.min(255, Math.round(base + 38));
    var vg = ctx.createLinearGradient(vx - 38, 0, vx + 38, 0);
    vg.addColorStop(0, 'rgb(' + dark + ',' + dark + ',' + dark + ')');
    vg.addColorStop(0.38, 'rgb(' + light + ',' + Math.max(0, light - 6) + ',' + Math.max(0, light - 14) + ')');
    vg.addColorStop(1, 'rgb(' + dark + ',' + dark + ',' + dark + ')');
    ctx.fillStyle = vg;
    ctx.beginPath();
    ctx.moveTo(vx - 13, vy - 64);
    ctx.lineTo(vx - 13, vy - 46);
    ctx.bezierCurveTo(vx - 40, vy - 32, vx - 44, vy + 14, vx - 30, vy + 48);
    ctx.quadraticCurveTo(vx, vy + 64, vx + 30, vy + 48);
    ctx.bezierCurveTo(vx + 44, vy + 14, vx + 40, vy - 32, vx + 13, vy - 46);
    ctx.lineTo(vx + 13, vy - 64);
    ctx.closePath();
    ctx.fill();

    // 右侧实时亮度直方图
    var hx = 285, hy = 66, hw = 210, hh = 180;
    ctx.fillStyle = 'rgba(7, 6, 6, 0.52)';
    ctx.fillRect(hx, hy, hw, hh);

    var mean = 28 + toneKey * 204;
    var spread = 26 + Math.abs(toneKey - 0.5) * 18;
    var bins = [];
    var maxB = 0;
    for (var i = 0; i < 56; i++) {
      var val = (i / 55) * 255;
      var b = Math.exp(-Math.pow(val - mean, 2) / (2 * spread * spread));
      bins.push(b);
      if (b > maxB) maxB = b;
    }
    var bw = hw / 56;
    for (var j = 0; j < 56; j++) {
      var bh = (bins[j] / maxB) * (hh - 14);
      var sh = Math.round((j / 55) * 255);
      ctx.fillStyle = 'rgb(' + sh + ',' + sh + ',' + sh + ')';
      ctx.fillRect(hx + j * bw, hy + hh - bh, bw - 0.5, bh);
    }
    ctx.strokeStyle = 'rgba(242, 207, 136, 0.45)';
    ctx.strokeRect(hx, hy, hw, hh);

    ctx.fillStyle = 'rgba(7, 6, 6, 0.65)';
    ctx.fillRect(12, 12, kW - 24, 30);
    ctx.fillStyle = '#f2cf88';
    ctx.font = '13px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    var kMsg = toneKey < 0.35
      ? '低调 Low Key · 峰值压左，深沉克制，适合电影与质感静物'
      : toneKey > 0.7
        ? '高调 High Key · 峰值聚右，轻盈通透，适合日系与清新人像'
        : '中间调 Mid Key · 分布居中，写实自然';
    ctx.fillText(kMsg, kW * 0.5, 32);
    ctx.textAlign = 'left';
  }

  var keySlider = window.makeSlider({
    min: 0,
    max: 1,
    step: 0.02,
    value: toneKey,
    label: '整体影调偏向 · 低调到高调',
    display: function (v) {
      return v < 0.35 ? '低调 Low Key' : v > 0.7 ? '高调 High Key' : '中间调';
    },
    onInput: function (v) { toneKey = v; drawKey(); }
  });
  keyStage.appendChild(keySlider);

  var kRow = document.createElement('div');
  kRow.className = 'btn-row';
  [['低调质感', 0.16], ['写实中间调', 0.52], ['高调通透', 0.88]].forEach(function (item) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.textContent = item[0];
    b.addEventListener('click', function () {
      toneKey = item[1];
      keySlider.setValue(toneKey, true);
      drawKey();
    });
    kRow.appendChild(b);
  });
  keyStage.appendChild(kRow);
  drawKey();
})();
