/* ============================================================
   Ch04 · 空间雕塑师 — Three.js 实时三点布光暗房 + 离屏自动休眠
   ============================================================ */
(function () {
  var descEl = document.getElementById('three-point-desc');
  var host = document.getElementById('three-point-stage');
  if (!descEl || !host) return;

  descEl.innerHTML =
    '单灯够用，三灯封神。<strong>主光</strong>砸出骨骼和方向，<strong>辅光</strong>轻轻托住暗部纹理，<strong>轮廓光</strong>从脑后切出一道亮边，把人和背景剥离。' +
    '按顺序点开三盏灯，再横向拖动画面旋转机位。';

  var head = document.createElement('div');
  head.className = 'stage-head';
  var title = document.createElement('div');
  title.className = 'stage-title';
  title.textContent = '实时三维暗房 · 横向拖动旋转机位';
  head.appendChild(title);

  var presetRow = document.createElement('div');
  presetRow.className = 'btn-row';
  presetRow.style.margin = '0';
  head.appendChild(presetRow);
  host.appendChild(head);

  // 遥测读数
  var telemetry = document.createElement('div');
  telemetry.className = 'telemetry-bar';
  telemetry.innerHTML =
    '<div class="telemetry-cell">' +
      '<span class="telemetry-label">主辅光比 KEY : FILL</span>' +
      '<span class="telemetry-value" id="tpRatio">∞ : 1</span>' +
    '</div>' +
    '<div class="telemetry-cell">' +
      '<span class="telemetry-label">边缘抠像 RIM STATUS</span>' +
      '<span class="telemetry-value" id="tpRim" style="font-size:15px;font-family:var(--sans);">未开启</span>' +
    '</div>' +
    '<div class="telemetry-cell">' +
      '<span class="telemetry-label">当前气氛 MOOD</span>' +
      '<span class="telemetry-value" id="tpMood" style="font-size:15px;font-family:var(--sans);">单灯硬雕塑</span>' +
    '</div>';
  host.appendChild(telemetry);

  var mount = document.createElement('div');
  mount.style.cssText = 'width:100%;height:420px;border-radius:10px;overflow:hidden;background:#0a0908;touch-action:none;cursor:grab;';
  host.appendChild(mount);

  if (typeof THREE === 'undefined') {
    mount.innerHTML = '<p style="padding:48px 20px;text-align:center;color:var(--text-dim);">三维渲染引擎未加载，请刷新页面重试。</p>';
    return;
  }

  var ratioOut = document.getElementById('tpRatio');
  var rimOut = document.getElementById('tpRim');
  var moodOut = document.getElementById('tpMood');

  // ===== 场景与摄像机 =====
  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0908);

  var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  var camYaw = 0;
  var camRadius = 8.6;
  function updateCamera() {
    camera.position.set(Math.sin(camYaw) * camRadius, 2.2, Math.cos(camYaw) * camRadius);
    camera.lookAt(0, 1.45, 0);
  }
  updateCamera();

  var renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  mount.appendChild(renderer.domElement);

  function resize() {
    var w = Math.max(1, mount.clientWidth);
    var h = Math.max(1, mount.clientHeight);
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderFrame();
  }

  // ===== 石膏胸像 =====
  var plaster = new THREE.MeshStandardMaterial({ color: 0xe3dacb, roughness: 0.74, metalness: 0.02 });
  var headMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 48), plaster);
  headMesh.scale.set(0.82, 1.03, 0.84);
  headMesh.position.y = 2.52;
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  scene.add(headMesh);

  var nose = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), plaster);
  nose.scale.set(0.7, 1.22, 1.4);
  nose.position.set(0, 2.46, 0.79);
  nose.castShadow = true;
  scene.add(nose);

  var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.39, 0.56, 24), plaster);
  neck.position.y = 1.56;
  neck.castShadow = true;
  neck.receiveShadow = true;
  scene.add(neck);

  var shoulders = new THREE.Mesh(new THREE.SphereGeometry(1.26, 48, 24), plaster);
  shoulders.scale.set(1.16, 0.48, 0.72);
  shoulders.position.y = 1.06;
  shoulders.castShadow = true;
  shoulders.receiveShadow = true;
  scene.add(shoulders);

  var baseMat = new THREE.MeshStandardMaterial({ color: 0x2a251f, roughness: 0.9, metalness: 0.05 });
  var base = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.46, 0.5, 32), baseMat);
  base.position.y = 0.25;
  base.castShadow = true;
  base.receiveShadow = true;
  scene.add(base);

  var baseTop = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.3, 0.12, 32), plaster);
  baseTop.position.y = 0.56;
  baseTop.castShadow = true;
  baseTop.receiveShadow = true;
  scene.add(baseTop);

  var floor = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshStandardMaterial({ color: 0x13110e, roughness: 0.95 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // ===== 三盏聚光灯 =====
  function makeSpot(color, pos, intensity) {
    var s = new THREE.SpotLight(color, intensity, 42, Math.PI / 7, 0.52, 1.15);
    s.position.set(pos[0], pos[1], pos[2]);
    s.target.position.set(0, 1.82, 0);
    s.castShadow = true;
    s.shadow.mapSize.set(1024, 1024);
    s.shadow.bias = -0.0005;
    scene.add(s);
    scene.add(s.target);
    return s;
  }

  var keyLight = makeSpot(0xfff0d0, [5.2, 6.0, 5.0], 8.5);
  var fillLight = makeSpot(0xdce8ff, [-6.0, 3.2, 4.2], 0);
  var rimLight = makeSpot(0xffffff, [0.4, 5.2, -6.2], 0);

  function makeBulb(light, onColor) {
    var mat = new THREE.MeshBasicMaterial({ color: onColor });
    var b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), mat);
    b.position.copy(light.position);
    scene.add(b);
    return { mesh: b, onColor: onColor };
  }

  var keyBulb = makeBulb(keyLight, 0xfff0d0);
  var fillBulb = makeBulb(fillLight, 0xdce8ff);
  var rimBulb = makeBulb(rimLight, 0xffffff);

  function updateTelemetry() {
    var k = keyLight.intensity;
    var f = fillLight.intensity;
    var r = rimLight.intensity;

    if (k < 0.1 && f < 0.1) {
      ratioOut.textContent = '0 : 0';
    } else if (f < 0.1) {
      ratioOut.textContent = '∞ : 1';
    } else {
      ratioOut.textContent = ((k + f) / f).toFixed(1) + ' : 1';
    }

    rimOut.textContent = r > 0.2 ? '高光勾边已激活' : '人物贴死背景';

    if (k < 0.1 && f < 0.1 && r < 0.1) moodOut.textContent = '全黑暗房';
    else if (f < 0.5 && r < 0.5) moodOut.textContent = '单灯强雕塑';
    else if (f > 0.5 && r < 0.5) moodOut.textContent = '暗部透气柔化';
    else if (k > 7 && f < 2 && r >= 2) moodOut.textContent = '黑色电影高反差';
    else if (Math.abs(k - f) <= 1.5 && r < 1) moodOut.textContent = '平光柔和棚拍';
    else moodOut.textContent = '标准电影三点光';
  }

  function renderFrame() {
    keyBulb.mesh.material.color.setHex(keyLight.intensity > 0.1 ? keyBulb.onColor : 0x2d2924);
    fillBulb.mesh.material.color.setHex(fillLight.intensity > 0.1 ? fillBulb.onColor : 0x2d2924);
    rimBulb.mesh.material.color.setHex(rimLight.intensity > 0.1 ? rimBulb.onColor : 0x2d2924);
    updateTelemetry();
    renderer.render(scene, camera);
  }

  // 离屏休眠：仅在可视区且拖动或初始化时渲染，彻底杜绝后台空转掉帧
  var isVisible = false;
  var rafId = 0;
  function tick() {
    if (!isVisible) {
      rafId = 0;
      return;
    }
    renderFrame();
    rafId = window.requestAnimationFrame(tick);
  }

  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      isVisible = entry.isIntersecting;
      if (isVisible && !rafId) {
        rafId = window.requestAnimationFrame(tick);
      } else if (!isVisible && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    });
  }, { threshold: 0.05 });
  obs.observe(mount);

  resize();
  window.addEventListener('resize', resize, { passive: true });

  // 指针拖拽旋转机位
  var lastX = null;
  mount.addEventListener('pointerdown', function (e) {
    lastX = e.clientX;
    try { mount.setPointerCapture(e.pointerId); } catch (err) {}
  });
  mount.addEventListener('pointermove', function (e) {
    if (lastX === null) return;
    var dx = e.clientX - lastX;
    lastX = e.clientX;
    camYaw = Math.max(-0.92, Math.min(0.92, camYaw - dx * 0.008));
    updateCamera();
    if (!rafId) renderFrame();
  });
  function stopRot() { lastX = null; }
  mount.addEventListener('pointerup', stopRot);
  mount.addEventListener('pointercancel', stopRot);

  // ===== 三盏灯控制卡 =====
  var panel = document.createElement('div');
  panel.className = 'grid grid-3';
  panel.style.marginTop = '18px';

  var sliders = [];
  var toggles = [];

  function makeLightCard(name, role, light, defaultInt) {
    var card = document.createElement('div');
    card.className = 'card';

    var h = document.createElement('h3');
    h.textContent = name;
    card.appendChild(h);

    var p = document.createElement('p');
    p.style.marginBottom = '10px';
    p.textContent = role;
    card.appendChild(p);

    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'btn' + (light.intensity > 0.1 ? ' active' : '');
    toggle.textContent = light.intensity > 0.1 ? '已开启' : '已关闭';

    var slider = window.makeSlider({
      min: 0,
      max: 15,
      step: 0.5,
      value: light.intensity,
      label: '灯光输出',
      display: function (v) { return v.toFixed(1); },
      onInput: function (v) {
        light.intensity = v;
        var on = v > 0.1;
        toggle.classList.toggle('active', on);
        toggle.textContent = on ? '已开启' : '已关闭';
        if (!rafId) renderFrame();
      }
    });

    toggle.addEventListener('click', function () {
      var next = light.intensity > 0.1 ? 0 : defaultInt;
      light.intensity = next;
      var on = next > 0.1;
      toggle.classList.toggle('active', on);
      toggle.textContent = on ? '已开启' : '已关闭';
      slider.setValue(next, true);
      if (!rafId) renderFrame();
    });

    card.appendChild(toggle);
    card.appendChild(slider);
    sliders.push(slider);
    toggles.push({ btn: toggle, light: light });
    return card;
  }

  panel.appendChild(makeLightCard('主光 Key', '定下主方向与明暗骨架，决定画面的第一眼情绪。', keyLight, 8.5));
  panel.appendChild(makeLightCard('辅光 Fill', '放在主光对面，补亮死黑阴影，控制整体光比。', fillLight, 4.0));
  panel.appendChild(makeLightCard('轮廓光 Rim', '从斜后方勾出肩颈发丝亮边，把主体从黑墙抠出来。', rimLight, 6.5));
  host.appendChild(panel);

  function applyPreset(k, f, r) {
    keyLight.intensity = k;
    fillLight.intensity = f;
    rimLight.intensity = r;
    [k, f, r].forEach(function (val, idx) {
      sliders[idx].setValue(val, true);
      var on = val > 0.1;
      toggles[idx].btn.classList.toggle('active', on);
      toggles[idx].btn.textContent = on ? '已开启' : '已关闭';
    });
    renderFrame();
  }

  [
    ['01 只开主光', 8.5, 0, 0],
    ['02 加辅光透气', 8.5, 4.0, 0],
    ['03 完整三点光', 8.5, 4.0, 6.5],
    ['黑色电影反差', 11.0, 1.0, 4.5],
    ['平光奶油棚', 6.5, 6.0, 0]
  ].forEach(function (cfg, idx) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn' + (idx === 0 ? ' active' : '');
    b.textContent = cfg[0];
    b.addEventListener('click', function () {
      presetRow.querySelectorAll('.btn').forEach(function (el) { el.classList.remove('active'); });
      b.classList.add('active');
      applyPreset(cfg[1], cfg[2], cfg[3]);
    });
    presetRow.appendChild(b);
  });

  renderFrame();
})();
