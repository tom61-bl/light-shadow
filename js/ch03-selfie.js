/* ============================================================
   Ch03 · 一盏台灯拯救烂自拍 — 互动人像布光实验室 + 截图分享卡
   ============================================================ */
(function () {
  var descEl = document.getElementById('selfie-desc');
  var host = document.getElementById('selfie-stage');
  if (!descEl || !host || !window.LightPhysics) return;

  descEl.innerHTML =
    '拍不好人像，九成问题出在灯位。手机贴脸闪光灯把五官碾平，低头刷屏的底光秒变恐怖片，正午头顶硬光直接挖出骷髅眼窝。' +
    '把家里那盏普通台灯挪到<strong>侧前方 45°、略高过眉骨</strong>，下面亲手拖灯对比翻车与急救。';

  // 状态：默认从翻车证件照平光切入，点击预设一键救场，强化对比爽感
  var state = {
    azimuthDeg: 45,
    elevationDeg: 34,
    softness: 38,
    fillLevel: 18
  };

  var presets = [
    {
      id: 'flat',
      label: '证件照平光 · 翻车',
      az: 0,
      el: 4,
      soft: 12,
      fill: 58
    },
    {
      id: 'underlight',
      label: '死亡底光 · 恐怖片',
      az: 6,
      el: -36,
      soft: 10,
      fill: 8
    },
    {
      id: 'toplight',
      label: '正午顶光 · 骷髅眼',
      az: 4,
      el: 68,
      soft: 14,
      fill: 14
    },
    {
      id: 'rembrandt',
      label: '45° 伦勃朗台灯 · 急救',
      az: 45,
      el: 34,
      soft: 38,
      fill: 18
    },
    {
      id: 'window',
      label: '纱帘侧窗柔光 · 万能',
      az: 54,
      el: 24,
      soft: 86,
      fill: 34
    }
  ];

  // 双栏工作台
  var workbench = document.createElement('div');
  workbench.className = 'selfie-workbench';
  host.appendChild(workbench);

  // 左栏：人像暗房画布
  var leftStage = document.createElement('div');
  leftStage.className = 'stage';

  var leftHead = document.createElement('div');
  leftHead.className = 'stage-head';
  leftHead.innerHTML =
    '<div class="stage-title">实时人像布光画布 · 直接拖动画面移动台灯</div>' +
    '<div style="font-size:12px;color:var(--text-faint);">左右拖改方位 · 上下拖改高度</div>';
  leftStage.appendChild(leftHead);

  var W = 540, H = 600;
  var cv = window.makeCanvas(W, H);
  cv.canvas.style.cursor = 'grab';
  leftStage.appendChild(cv.canvas);
  workbench.appendChild(leftStage);

  // 右栏：诊断、预设、遥测、滑块与分享卡
  var rightStage = document.createElement('div');
  rightStage.className = 'stage';

  var verdictBox = document.createElement('div');
  verdictBox.className = 'verdict-box';
  verdictBox.innerHTML =
    '<div class="verdict-badge" id="selfieBadge"></div>' +
    '<div class="verdict-text" id="selfieVerdict"></div>';
  rightStage.appendChild(verdictBox);

  var telemetry = document.createElement('div');
  telemetry.className = 'telemetry-bar';
  telemetry.innerHTML =
    '<div class="telemetry-cell">' +
      '<span class="telemetry-label">光比 RATIO</span>' +
      '<span class="telemetry-value" id="selfieRatio">3.2 : 1</span>' +
    '</div>' +
    '<div class="telemetry-cell">' +
      '<span class="telemetry-label">灯位 AZ / EL</span>' +
      '<span class="telemetry-value" id="selfieAngles">45° / 34°</span>' +
    '</div>' +
    '<div class="telemetry-cell">' +
      '<span class="telemetry-label">眼神光 CATCHLIGHT</span>' +
      '<span class="telemetry-value" id="selfieCatch" style="font-size:14px;font-family:var(--sans);"></span>' +
    '</div>';
  rightStage.appendChild(telemetry);

  var presetLabel = document.createElement('div');
  presetLabel.className = 'stage-title';
  presetLabel.style.marginBottom = '8px';
  presetLabel.textContent = '一键切换翻车现场与急救机位';
  rightStage.appendChild(presetLabel);

  var presetRow = document.createElement('div');
  presetRow.className = 'btn-row';
  rightStage.appendChild(presetRow);

  var azSlider = window.makeSlider({
    min: -90,
    max: 90,
    step: 1,
    value: state.azimuthDeg,
    label: '台灯水平方位 · 0° 正怼脸，45° 黄金侧光',
    display: function (v) {
      var side = v === 0 ? '正中' : v > 0 ? '右侧 ' + v + '°' : '左侧 ' + Math.abs(v) + '°';
      return side;
    },
    onInput: function (v) {
      state.azimuthDeg = v;
      syncPresets();
      render();
    }
  });

  var elSlider = window.makeSlider({
    min: -45,
    max: 75,
    step: 1,
    value: state.elevationDeg,
    label: '灯头垂直仰角 · 负值底光，30° 左右最立体',
    display: function (v) {
      return (v > 0 ? '+' : '') + v + '°';
    },
    onInput: function (v) {
      state.elevationDeg = v;
      syncPresets();
      render();
    }
  });

  var softSlider = window.makeSlider({
    min: 0,
    max: 100,
    step: 1,
    value: state.softness,
    label: '光源柔化程度 · 裸灯泡到白纱窗帘',
    display: function (v) {
      return v < 25 ? '裸灯硬光 ' + v + '%' : v < 65 ? '柔光罩 ' + v + '%' : '大窗柔光 ' + v + '%';
    },
    onInput: function (v) {
      state.softness = v;
      syncPresets();
      render();
    }
  });

  var fillSlider = window.makeSlider({
    min: 0,
    max: 100,
    step: 1,
    value: state.fillLevel,
    label: '暗侧反光补光 · 旁边放一张白纸或白墙',
    display: function (v) { return v + '%'; },
    onInput: function (v) {
      state.fillLevel = v;
      syncPresets();
      render();
    }
  });

  rightStage.appendChild(azSlider);
  rightStage.appendChild(elSlider);
  rightStage.appendChild(softSlider);
  rightStage.appendChild(fillSlider);

  var shareBtn = document.createElement('button');
  shareBtn.type = 'button';
  shareBtn.className = 'btn btn-share';
  shareBtn.textContent = '生成高清截图分享卡 · 保存当前布光配方';
  rightStage.appendChild(shareBtn);

  workbench.appendChild(rightStage);

  var badgeEl = document.getElementById('selfieBadge');
  var verdictEl = document.getElementById('selfieVerdict');
  var ratioEl = document.getElementById('selfieRatio');
  var anglesEl = document.getElementById('selfieAngles');
  var catchEl = document.getElementById('selfieCatch');

  var presetBtns = [];
  function syncPresets() {
    presetBtns.forEach(function (item) {
      var m =
        Math.abs(state.azimuthDeg - item.p.az) <= 4 &&
        Math.abs(state.elevationDeg - item.p.el) <= 4 &&
        Math.abs(state.softness - item.p.soft) <= 10;
      item.btn.classList.toggle('active', m);
    });
  }

  presets.forEach(function (p) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.textContent = p.label;
    b.addEventListener('click', function () {
      state.azimuthDeg = p.az;
      state.elevationDeg = p.el;
      state.softness = p.soft;
      state.fillLevel = p.fill;
      azSlider.setValue(p.az, true);
      elSlider.setValue(p.el, true);
      softSlider.setValue(p.soft, true);
      fillSlider.setValue(p.fill, true);
      syncPresets();
      render();
    });
    presetRow.appendChild(b);
    presetBtns.push({ btn: b, p: p });
  });

  // 离屏人像合成画布
  var faceOff = document.createElement('canvas');
  faceOff.width = W;
  faceOff.height = H;
  var fctx = faceOff.getContext('2d');

  function traceHeadPath(ctx, cx, cy) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 134);
    ctx.bezierCurveTo(cx + 82, cy - 134, cx + 102, cy - 68, cx + 96, cy - 12);
    ctx.bezierCurveTo(cx + 92, cy + 44, cx + 68, cy + 88, cx + 42, cy + 112);
    ctx.quadraticCurveTo(cx + 22, cy + 132, cx, cy + 134);
    ctx.quadraticCurveTo(cx - 22, cy + 132, cx - 42, cy + 112);
    ctx.bezierCurveTo(cx - 68, cy + 88, cx - 92, cy + 44, cx - 96, cy - 12);
    ctx.bezierCurveTo(cx - 102, cy - 68, cx - 82, cy - 134, cx, cy - 134);
    ctx.closePath();
  }

  function drawPortrait(info) {
    var ctx = cv.ctx;
    var cx = W * 0.5;
    var cy = 285;
    var lx = info.lightVec.x;
    var ly = info.lightVec.y;
    var softNorm = info.softness / 100;
    var fillNorm = info.fillLevel / 100;

    // 1. 暗房背景（随光源位置微微照亮背景渐变）
    var lampScreenX = cx + lx * 210;
    var lampScreenY = cy - ly * 210;
    var bgGrad = ctx.createRadialGradient(lampScreenX, lampScreenY, 20, cx, cy, 460);
    bgGrad.addColorStop(0, info.mode === 'underlight' ? '#241a18' : '#261f17');
    bgGrad.addColorStop(0.55, '#110e0c');
    bgGrad.addColorStop(1, '#070606');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. 离屏绘制带立体光照的人像
    fctx.clearRect(0, 0, W, H);

    // 脖颈与双肩
    var neckGrad = fctx.createLinearGradient(cx - 46, 0, cx + 46, 0);
    var darkBias = Math.max(0.18, 0.72 - fillNorm * 0.42);
    if (lx >= 0) {
      neckGrad.addColorStop(0, '#5a4332');
      neckGrad.addColorStop(0.55, '#b68e6b');
      neckGrad.addColorStop(1, '#cfa47e');
    } else {
      neckGrad.addColorStop(0, '#cfa47e');
      neckGrad.addColorStop(0.45, '#b68e6b');
      neckGrad.addColorStop(1, '#5a4332');
    }
    fctx.fillStyle = neckGrad;
    fctx.beginPath();
    fctx.moveTo(cx - 34, cy + 112);
    fctx.lineTo(cx - 46, cy + 205);
    fctx.lineTo(cx + 46, cy + 205);
    fctx.lineTo(cx + 34, cy + 112);
    fctx.closePath();
    fctx.fill();

    // 下巴投射到脖颈的阴影（底光时消失，顶光时拉长）
    var chinShadowH = Math.max(0, 26 + ly * 44);
    if (chinShadowH > 2) {
      fctx.fillStyle = 'rgba(10, 7, 5, ' + (0.48 * darkBias).toFixed(2) + ')';
      fctx.beginPath();
      fctx.ellipse(cx - lx * 14, cy + 126 + chinShadowH * 0.25, 42, chinShadowH * 0.55, 0, 0, Math.PI * 2);
      fctx.fill();
    }

    // 暗色极简圆领卫衣
    fctx.fillStyle = '#25201c';
    fctx.beginPath();
    fctx.moveTo(cx - 165, H);
    fctx.quadraticCurveTo(cx - 110, cy + 178, cx - 44, cy + 176);
    fctx.quadraticCurveTo(cx, cy + 196, cx + 44, cy + 176);
    fctx.quadraticCurveTo(cx + 110, cy + 178, cx + 165, H);
    fctx.closePath();
    fctx.fill();

    // 耳朵
    fctx.fillStyle = '#ba916d';
    fctx.beginPath();
    fctx.ellipse(cx - 96, cy + 6, 11, 24, -0.06, 0, Math.PI * 2);
    fctx.fill();
    fctx.beginPath();
    fctx.ellipse(cx + 96, cy + 6, 11, 24, 0.06, 0, Math.PI * 2);
    fctx.fill();

    // 脸部轮廓裁剪区，保证所有颊部明暗、颧骨雕塑与鼻影严格贴合脸型
    fctx.save();
    traceHeadPath(fctx, cx, cy);
    fctx.clip();

    // 肤色基底随光源方向偏移高光中心
    var litCenterX = cx + lx * 68;
    var litCenterY = cy - ly * 62;
    var skinGrad = fctx.createRadialGradient(litCenterX, litCenterY, 16, cx, cy + 10, 178);
    skinGrad.addColorStop(0, '#f3d8b8');
    skinGrad.addColorStop(0.5, '#d7ac84');
    skinGrad.addColorStop(1, '#9c714e');
    fctx.fillStyle = skinGrad;
    fctx.fillRect(cx - 120, cy - 150, 240, 300);

    // 侧向体积阴影（明暗分界随 azimuth 与 softness 变化）
    var sideStrength = Math.min(1, Math.abs(info.azimuthDeg) / 78);
    var shadowAlpha = sideStrength * (0.76 - fillNorm * 0.44 - softNorm * 0.14);
    shadowAlpha = Math.max(0.02, shadowAlpha);
    var dir = info.azimuthDeg >= 0 ? 1 : -1; // 灯在右(+1)，阴影在左(-1)
    var gradStart = cx - dir * 106;
    var gradEnd = cx + dir * (40 + softNorm * 72);
    var sideShade = fctx.createLinearGradient(gradStart, cy, gradEnd, cy);
    sideShade.addColorStop(0, 'rgba(14, 9, 7, ' + shadowAlpha.toFixed(3) + ')');
    sideShade.addColorStop(0.52 - softNorm * 0.14, 'rgba(20, 13, 9, ' + (shadowAlpha * 0.72).toFixed(3) + ')');
    sideShade.addColorStop(1, 'rgba(20, 13, 9, 0)');
    fctx.fillStyle = sideShade;
    fctx.fillRect(cx - 120, cy - 150, 240, 300);

    // 垂直仰角雕塑：正午顶光压暗眼窝与下巴；死亡底光压暗额头并从下颌反打冷硬亮边
    if (info.elevationDeg > 28) {
      var topFactor = (info.elevationDeg - 28) / 47;
      var browAlpha = topFactor * (0.68 - softNorm * 0.25 - fillNorm * 0.2);
      // 眉弓下双侧眼窝骷髅影
      fctx.fillStyle = 'rgba(12, 8, 6, ' + Math.max(0.05, browAlpha).toFixed(3) + ')';
      fctx.beginPath();
      fctx.ellipse(cx - 37, cy - 18, 28, 17 + topFactor * 9, 0.08, 0, Math.PI * 2);
      fctx.ellipse(cx + 37, cy - 18, 28, 17 + topFactor * 9, -0.08, 0, Math.PI * 2);
      fctx.fill();

      // 鼻底向下拉长的阴影与嘴唇下方阴影
      fctx.beginPath();
      fctx.ellipse(cx, cy + 38 + topFactor * 10, 15, 10 + topFactor * 8, 0, 0, Math.PI * 2);
      fctx.fill();
    } else if (info.elevationDeg < -6) {
      var underFactor = Math.min(1, (-info.elevationDeg - 6) / 39);
      // 额头沉入黑暗
      var topDark = fctx.createLinearGradient(cx, cy - 135, cx, cy + 25);
      topDark.addColorStop(0, 'rgba(8, 6, 8, ' + (0.86 * underFactor).toFixed(3) + ')');
      topDark.addColorStop(0.65, 'rgba(12, 8, 10, ' + (0.38 * underFactor).toFixed(3) + ')');
      topDark.addColorStop(1, 'rgba(12, 8, 10, 0)');
      fctx.fillStyle = topDark;
      fctx.fillRect(cx - 120, cy - 150, 240, 190);

      // 下颌与鼻孔下方诡异上挑亮光
      var underGlow = fctx.createRadialGradient(cx, cy + 125, 10, cx, cy + 90, 110);
      underGlow.addColorStop(0, 'rgba(255, 224, 175, ' + (0.34 * underFactor).toFixed(3) + ')');
      underGlow.addColorStop(1, 'rgba(255, 224, 175, 0)');
      fctx.fillStyle = underGlow;
      fctx.fillRect(cx - 120, cy - 10, 240, 160);
    }

    // 颧骨与下颌线高光雕塑（侧光时显著瘦脸）
    var cheekAlpha = (0.14 + sideStrength * 0.24) * (1 - Math.max(0, -ly) * 0.5);
    var cheekX = cx + dir * 48;
    var cheekGrad = fctx.createRadialGradient(cheekX, cy + 8, 4, cheekX, cy + 12, 46);
    cheekGrad.addColorStop(0, 'rgba(255, 236, 206, ' + cheekAlpha.toFixed(3) + ')');
    cheekGrad.addColorStop(1, 'rgba(255, 236, 206, 0)');
    fctx.fillStyle = cheekGrad;
    fctx.fillRect(cx - 120, cy - 150, 240, 300);

    // 暗侧颧骨伦勃朗黄金倒三角
    if (info.isRembrandt && info.rembrandtStrength > 0.25) {
      var tx = cx - dir * 44;
      var ty = cy + 4;
      var triAlpha = Math.min(0.86, info.rembrandtStrength * (1 - softNorm * 0.35));
      var triGrad = fctx.createRadialGradient(tx, ty + 10, 2, tx, ty + 14, 28);
      triGrad.addColorStop(0, 'rgba(246, 214, 176, ' + triAlpha.toFixed(3) + ')');
      triGrad.addColorStop(1, 'rgba(220, 178, 136, ' + (triAlpha * 0.32).toFixed(3) + ')');
      fctx.fillStyle = triGrad;
      fctx.beginPath();
      fctx.moveTo(tx - 18, ty);
      fctx.lineTo(tx + 18, ty);
      fctx.lineTo(tx - dir * 3, ty + 30);
      fctx.closePath();
      fctx.fill();

      fctx.strokeStyle = 'rgba(242, 207, 136, ' + (triAlpha * 0.72).toFixed(3) + ')';
      fctx.lineWidth = 1.4;
      fctx.stroke();
    }

    // 动态鼻影（随水平角与仰角实时旋转与拉长，底光时倒挂上额头）
    var noseLenX = -lx * 46;
    var noseLenY = ly * 44;
    var noseAlpha = Math.min(0.62, (0.16 + Math.hypot(lx, ly) * 0.48) * (1 - softNorm * 0.42) * (1 - fillNorm * 0.35));
    fctx.save();
    fctx.filter = 'blur(' + (2 + softNorm * 7).toFixed(1) + 'px)';
    fctx.fillStyle = 'rgba(16, 10, 7, ' + noseAlpha.toFixed(3) + ')';
    fctx.beginPath();
    fctx.moveTo(cx - dir * 3, cy - 18);
    fctx.lineTo(cx + noseLenX * 0.72, cy + 8 + noseLenY * 0.55);
    fctx.lineTo(cx + noseLenX, cy + 28 + noseLenY);
    fctx.lineTo(cx + dir * 4, cy + 28);
    fctx.closePath();
    fctx.fill();
    fctx.restore();

    fctx.restore(); // 结束脸部裁剪

    // 头发剪影与受光侧发丝高光
    fctx.fillStyle = '#1b140f';
    fctx.beginPath();
    fctx.moveTo(cx - 98, cy - 22);
    fctx.bezierCurveTo(cx - 106, cy - 106, cx - 64, cy - 154, cx, cy - 148);
    fctx.bezierCurveTo(cx + 64, cy - 154, cx + 106, cy - 106, cx + 98, cy - 22);
    fctx.bezierCurveTo(cx + 84, cy - 62, cx + 52, cy - 86, cx + 18, cy - 78);
    fctx.quadraticCurveTo(cx, cy - 66, cx - 18, cy - 78);
    fctx.bezierCurveTo(cx - 52, cy - 86, cx - 84, cy - 62, cx - 98, cy - 22);
    fctx.closePath();
    fctx.fill();

    // 发丝受光高光弧
    fctx.strokeStyle = 'rgba(242, 207, 136, ' + (0.12 + Math.max(0, ly) * 0.25).toFixed(2) + ')';
    fctx.lineWidth = 2;
    fctx.beginPath();
    fctx.arc(cx + lx * 26, cy - 104, 48, Math.PI * 1.15, Math.PI * 1.85);
    fctx.stroke();

    // 眉毛
    fctx.strokeStyle = '#2d1f16';
    fctx.lineWidth = 5;
    fctx.lineCap = 'round';
    fctx.beginPath();
    fctx.moveTo(cx - 60, cy - 42);
    fctx.quadraticCurveTo(cx - 40, cy - 52, cx - 19, cy - 44);
    fctx.moveTo(cx + 19, cy - 44);
    fctx.quadraticCurveTo(cx + 40, cy - 52, cx + 60, cy - 42);
    fctx.stroke();
    fctx.lineCap = 'butt';

    // 双眼与实时物理眼神光
    function drawEye(ex, ey) {
      fctx.fillStyle = '#ece3d8';
      fctx.beginPath();
      fctx.moveTo(ex - 18, ey);
      fctx.quadraticCurveTo(ex - 8, ey - 10, ex, ey - 9);
      fctx.quadraticCurveTo(ex + 8, ey - 10, ex + 18, ey);
      fctx.quadraticCurveTo(ex + 8, ey + 8, ex, ey + 8);
      fctx.quadraticCurveTo(ex - 8, ey + 8, ex - 18, ey);
      fctx.closePath();
      fctx.fill();

      // 虹膜
      fctx.fillStyle = '#473022';
      fctx.beginPath();
      fctx.arc(ex, ey - 0.5, 7.6, 0, Math.PI * 2);
      fctx.fill();

      // 瞳孔
      fctx.fillStyle = '#120b07';
      fctx.beginPath();
      fctx.arc(ex, ey - 0.5, 3.8, 0, Math.PI * 2);
      fctx.fill();

      // 动态眼神光
      if (info.hasCatchlight) {
        var clX = ex + info.catchOffset.x;
        var clY = ey - 0.5 + info.catchOffset.y;
        fctx.fillStyle = 'rgba(255, 250, 238, 0.96)';
        if (info.softness >= 62) {
          // 大窗柔光：呈现窗格感柔光斑
          fctx.fillRect(clX - 2.6, clY - 2.2, 5.2, 4.4);
        } else {
          fctx.beginPath();
          fctx.arc(clX, clY, Math.min(3.2, info.catchlightSize * 0.72), 0, Math.PI * 2);
          fctx.fill();
        }
      }

      // 上眼线
      fctx.strokeStyle = '#1f140d';
      fctx.lineWidth = 2.2;
      fctx.beginPath();
      fctx.moveTo(ex - 18, ey);
      fctx.quadraticCurveTo(ex - 8, ey - 10, ex, ey - 9);
      fctx.quadraticCurveTo(ex + 8, ey - 10, ex + 18, ey);
      fctx.stroke();
    }

    drawEye(cx - 38, cy - 18);
    drawEye(cx + 38, cy - 18);

    // 鼻梁高光与鼻翼
    fctx.strokeStyle = 'rgba(255, 236, 210, ' + (0.28 + (1 - softNorm) * 0.25).toFixed(2) + ')';
    fctx.lineWidth = 3;
    fctx.lineCap = 'round';
    fctx.beginPath();
    fctx.moveTo(cx + lx * 4, cy - 14);
    fctx.lineTo(cx + lx * 5, cy + 20);
    fctx.stroke();
    fctx.lineCap = 'butt';

    fctx.fillStyle = 'rgba(85, 52, 34, 0.34)';
    fctx.beginPath();
    fctx.ellipse(cx - 10, cy + 29, 5.5, 3.2, 0.2, 0, Math.PI * 2);
    fctx.ellipse(cx + 10, cy + 29, 5.5, 3.2, -0.2, 0, Math.PI * 2);
    fctx.fill();

    // 唇部
    fctx.fillStyle = '#9c5c4f';
    fctx.beginPath();
    fctx.moveTo(cx - 24, cy + 66);
    fctx.quadraticCurveTo(cx - 10, cy + 57, cx, cy + 62);
    fctx.quadraticCurveTo(cx + 10, cy + 57, cx + 24, cy + 66);
    fctx.quadraticCurveTo(cx + 10, cy + 72, cx, cy + 70);
    fctx.quadraticCurveTo(cx - 10, cy + 72, cx - 24, cy + 66);
    fctx.closePath();
    fctx.fill();

    fctx.fillStyle = '#b47062';
    fctx.beginPath();
    fctx.moveTo(cx - 22, cy + 69);
    fctx.quadraticCurveTo(cx, cy + 84, cx + 22, cy + 69);
    fctx.quadraticCurveTo(cx, cy + 76, cx - 22, cy + 69);
    fctx.closePath();
    fctx.fill();

    ctx.drawImage(faceOff, 0, 0);

    // 3. 暗房光轨弧与台灯图标
    ctx.strokeStyle = 'rgba(242, 207, 136, 0.14)';
    ctx.setLineDash([4, 6]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 210, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    var iconX = Math.max(38, Math.min(W - 38, lampScreenX));
    var iconY = Math.max(38, Math.min(H - 42, lampScreenY));
    var haloR = 26 + softNorm * 32;
    var lampGlow = ctx.createRadialGradient(iconX, iconY, 4, iconX, iconY, haloR);
    lampGlow.addColorStop(0, 'rgba(255, 242, 208, 0.95)');
    lampGlow.addColorStop(0.45, 'rgba(242, 207, 136, 0.32)');
    lampGlow.addColorStop(1, 'rgba(242, 207, 136, 0)');
    ctx.fillStyle = lampGlow;
    ctx.beginPath();
    ctx.arc(iconX, iconY, haloR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff6df';
    ctx.strokeStyle = '#d6a554';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (softNorm >= 0.6) {
      ctx.roundRect ? ctx.roundRect(iconX - 13, iconY - 18, 26, 36, 5) : ctx.rect(iconX - 13, iconY - 18, 26, 36);
    } else {
      ctx.arc(iconX, iconY, 10 + softNorm * 6, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();

    // 画布顶部实时状态条
    ctx.fillStyle = 'rgba(7, 6, 6, 0.72)';
    ctx.fillRect(14, 14, W - 28, 34);
    ctx.strokeStyle = 'rgba(242, 207, 136, 0.22)';
    ctx.strokeRect(14, 14, W - 28, 34);
    ctx.fillStyle = info.severity === 'danger' ? '#ff9c8f' : info.severity === 'good' ? '#9ce0b2' : '#f2cf88';
    ctx.font = '13px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(info.badge + ' · 光比 ' + info.ratioText, W * 0.5, 36);
    ctx.textAlign = 'left';
  }

  var latestInfo = null;
  function render() {
    latestInfo = window.LightPhysics.computePortraitLighting(state);
    drawPortrait(latestInfo);

    verdictBox.setAttribute('data-severity', latestInfo.severity);
    badgeEl.textContent = latestInfo.badge;
    verdictEl.textContent = latestInfo.verdict;
    ratioEl.textContent = latestInfo.ratioText;
    anglesEl.textContent =
      (latestInfo.azimuthDeg > 0 ? '+' : '') + latestInfo.azimuthDeg + '° / ' +
      (latestInfo.elevationDeg > 0 ? '+' : '') + latestInfo.elevationDeg + '°';
    catchEl.textContent = latestInfo.catchlightDesc;
  }

  // 直接拖动画布调整台灯方位与仰角
  window.bindCanvasDrag(cv.canvas, function (p) {
    var nx = window.LightPhysics.clamp((p.x - W * 0.5) / 210, -1, 1);
    var ny = window.LightPhysics.clamp((285 - p.y) / 210, -0.75, 1);
    state.azimuthDeg = Math.round(nx * 90);
    state.elevationDeg = Math.round(window.LightPhysics.clamp(ny * 75, -45, 75));
    azSlider.setValue(state.azimuthDeg, true);
    elSlider.setValue(state.elevationDeg, true);
    syncPresets();
    render();
  });

  // ===== 截图分享卡生成器 =====
  var shareModal = document.getElementById('shareModal');
  var shareCanvas = document.getElementById('shareCardCanvas');
  var closeShareBtn = document.getElementById('closeShareModal');
  var downloadShareBtn = document.getElementById('downloadShareCard');
  var copyShareBtn = document.getElementById('copyShareTip');

  function wrapLines(ctx, text, maxW) {
    var lines = [];
    var line = '';
    for (var i = 0; i < text.length; i++) {
      var test = line + text[i];
      if (ctx.measureText(test).width > maxW && line.length > 0) {
        lines.push(line);
        line = text[i];
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function renderShareCard() {
    if (!shareCanvas || !latestInfo) return;
    var sctx = shareCanvas.getContext('2d');
    var sw = shareCanvas.width;
    var sh = shareCanvas.height;

    // 暗房相纸基底
    var bg = sctx.createLinearGradient(0, 0, 0, sh);
    bg.addColorStop(0, '#0d0b09');
    bg.addColorStop(1, '#060505');
    sctx.fillStyle = bg;
    sctx.fillRect(0, 0, sw, sh);

    // 外框金线
    sctx.strokeStyle = 'rgba(229, 185, 110, 0.35)';
    sctx.lineWidth = 2;
    sctx.strokeRect(28, 28, sw - 56, sh - 56);

    // 顶部刊头
    sctx.fillStyle = '#d6a554';
    sctx.font = '600 20px Georgia, serif';
    sctx.fillText('VISUAL ATLAS · ISSUE 03 · 光影志', 58, 82);

    sctx.fillStyle = '#fff3d6';
    sctx.font = '700 40px "Noto Serif SC", Georgia, serif';
    sctx.fillText('一盏台灯自拍急救卡', 58, 138);

    // 嵌入实时人像画布
    var imgW = 520;
    var imgH = Math.round((H / W) * imgW);
    var imgX = (sw - imgW) * 0.5;
    var imgY = 166;
    sctx.drawImage(cv.canvas, imgX, imgY, imgW, imgH);
    sctx.strokeStyle = 'rgba(242, 207, 136, 0.3)';
    sctx.strokeRect(imgX, imgY, imgW, imgH);

    // 参数铭牌
    var metaY = imgY + imgH + 44;
    sctx.fillStyle = latestInfo.severity === 'danger' ? '#ff9c8f' : latestInfo.severity === 'good' ? '#9ce0b2' : '#f2cf88';
    sctx.font = '600 24px "Noto Sans SC", sans-serif';
    sctx.fillText(latestInfo.badge, 58, metaY);

    sctx.fillStyle = '#ece5d8';
    sctx.font = '20px "Noto Sans SC", sans-serif';
    var specLine =
      '方位 ' + latestInfo.azimuthDeg + '°   ·   仰角 ' + latestInfo.elevationDeg +
      '°   ·   柔度 ' + latestInfo.softness + '%   ·   光比 ' + latestInfo.ratioText;
    sctx.fillText(specLine, 58, metaY + 42);

    sctx.fillStyle = 'rgba(236, 229, 216, 0.78)';
    sctx.font = '21px "Noto Sans SC", sans-serif';
    var lines = wrapLines(sctx, latestInfo.verdict, sw - 116);
    lines.forEach(function (ln, idx) {
      sctx.fillText(ln, 58, metaY + 90 + idx * 34);
    });

    // 底部出处
    sctx.strokeStyle = 'rgba(229, 185, 110, 0.2)';
    sctx.beginPath();
    sctx.moveTo(58, sh - 88);
    sctx.lineTo(sw - 58, sh - 88);
    sctx.stroke();

    sctx.fillStyle = 'rgba(236, 229, 216, 0.5)';
    sctx.font = '18px Georgia, serif';
    sctx.fillText('tom61-bl.github.io/light-shadow  ·  动一盏台灯，胜过换三台手机', 58, sh - 52);
  }

  function setModalOpen(open) {
    if (!shareModal) return;
    shareModal.classList.toggle('is-open', open);
    if (open) renderShareCard();
  }

  shareBtn.addEventListener('click', function () { setModalOpen(true); });
  if (closeShareBtn) closeShareBtn.addEventListener('click', function () { setModalOpen(false); });
  if (shareModal) {
    shareModal.addEventListener('click', function (e) {
      if (e.target === shareModal) setModalOpen(false);
    });
  }

  if (downloadShareBtn && shareCanvas) {
    downloadShareBtn.addEventListener('click', function () {
      var a = document.createElement('a');
      a.download = 'light-shadow-selfie-card-' + latestInfo.mode + '.png';
      a.href = shareCanvas.toDataURL('image/png');
      a.click();
    });
  }

  if (copyShareBtn) {
    copyShareBtn.addEventListener('click', function () {
      if (!latestInfo) return;
      var mantra =
        '光影志 · 台灯自拍配方：' + latestInfo.badge +
        '，方位 ' + latestInfo.azimuthDeg + '°，仰角 ' + latestInfo.elevationDeg +
        '°，柔度 ' + latestInfo.softness + '%，光比 ' + latestInfo.ratioText +
        '。' + latestInfo.verdict;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(mantra).then(function () {
          copyShareBtn.textContent = '已复制口诀';
          setTimeout(function () { copyShareBtn.textContent = '复制布光口诀'; }, 1800);
        }).catch(function () {});
      }
    });
  }

  syncPresets();
  render();
})();
