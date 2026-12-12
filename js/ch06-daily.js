/* ============================================================
   Ch06 · 把暗房带回日常 — 拍立得印样现场 + 行动档案馆 Zine Action Archive
   ============================================================ */
(function () {
  var descEl = document.getElementById('daily-desc');
  var root = document.getElementById('daily-content');
  if (!descEl || !root) return;

  descEl.innerHTML =
    '合上网页才是真正的开始。同一套光学规律，每天就在客厅顶灯、白纱窗帘、丝绸衣褶和街头路灯里反复重演。' +
    '关掉平铺直叙的大顶灯，翻开这五张印样，再在右侧的行动档案馆逐项打卡留档。';

  var layout = document.createElement('div');
  layout.className = 'daily-layout';
  root.appendChild(layout);

  // ===== 左栏：五幕日常光影拍立得印样 =====
  var leftCol = document.createElement('div');
  leftCol.className = 'stage';

  var tabRow = document.createElement('div');
  tabRow.className = 'btn-row';
  tabRow.style.marginTop = '0';
  leftCol.appendChild(tabRow);

  var panel = document.createElement('div');
  leftCol.appendChild(panel);
  layout.appendChild(leftCol);

  var scenes = [
    {
      name: '客厅分层光',
      code: 'PLATE 06-A · 2700K',
      hand: '关掉吸顶主灯，景深立刻回来',
      img: 'images/life-home.jpg',
      alt: '家居分层暖光',
      title: '关掉吸顶主灯，房间立刻长出景深',
      body:
        '<p>一盏高亮吸顶灯把整屋刷成白平纸，沙发、桌面、墙角全挤在同一个亮度平面上。' +
        '改用<strong>落地灯当主光</strong>、<strong>台灯照亮阅读角</strong>、<strong>墙角洗墙灯带拉轮廓</strong>，客厅立刻出现前中后三层暗房纵深。</p>' +
        '<p style="margin-top:12px;">卧室压到 2700K 暖黄光，大脑自动降频准备入睡；书桌留在 4000K 中性白光，纸面对比清晰不犯困。</p>',
      tags: ['呼应 Ch04 三点雕塑', '2700K 暖光法则']
    },
    {
      name: '面料与穿搭',
      code: 'PLATE 06-B · SPECULAR',
      hand: '丝绸收高光，棉麻吃漫射',
      img: 'images/life-fashion.jpg',
      alt: '面料反光与明暗层次',
      title: '面料质感全看高光扩散有多宽',
      body:
        '<p>真丝与缎面把高光收成细亮带，自带华丽反差；粗棉麻把光线揉碎成漫反射，松弛克制；光面皮革切出硬朗亮边，轮廓利落。</p>' +
        '<p style="margin-top:12px;">深色外套叠穿浅色内搭，等于在胸口给自己打了一道提亮主光。试衣间射灯常偏暖偏亮，买衣服拿到窗边看真实色温最稳妥。</p>',
      tags: ['呼应 Ch02 明暗五调', '呼应 Ch05 高低调']
    },
    {
      name: '手机人像急救',
      code: 'PLATE 06-C · 45° WINDOW',
      hand: '一层白纱帘胜过三盏补光灯',
      img: 'images/life-photo.jpg',
      alt: '窗边侧逆光人像',
      title: '找一扇侧窗，手机直接拍出单反质感',
      body:
        '<p>脸侧向窗户约 45°，拉一层薄白纱帘把硬太阳摊成大柔光箱，鼻梁侧影与眼神光同时到位，完全省去后期磨皮。</p>' +
        '<p style="margin-top:12px;">遇到逆光别瞎按快门：长按屏幕锁定对焦后下拉小太阳，天空留色人物成剪影；上拉小太阳，发丝立刻亮起金边。</p>',
      tags: ['呼应 Ch03 台灯自拍室', '呼应 Ch05 逆光测光']
    },
    {
      name: '银幕读光术',
      code: 'PLATE 06-D · LOW KEY',
      hand: '盯住主角发梢那条冷白亮边',
      img: 'images/life-cinema.jpg',
      alt: '电影低调强反差光影',
      title: '看电影先盯主角头发边缘那道亮线',
      body:
        '<p>悬疑片和黑色电影把八成空间压进暗部，只留一束硬光划开半张脸；爱情喜剧把暗部补满，整帧画面轻盈无压迫。</p>' +
        '<p style="margin-top:12px;">下次看暗夜戏，留意角色肩背和发梢那圈极细的冷白亮边，那正是摄影师藏在身后的轮廓灯，负责把主角从黑背景里一把揪出来。</p>',
      tags: ['呼应 Ch02 卡拉瓦乔暗箱', '呼应 Ch04 轮廓光']
    },
    {
      name: '城市蓝调捕光',
      code: 'PLATE 06-E · 7400K BLUE',
      hand: '日落后二十分钟冷暖对撞',
      img: 'images/life-city.jpg',
      alt: '蓝调时刻城市冷暖对撞',
      title: '日落后二十分钟，整座城市自动调色',
      body:
        '<p>太阳刚沉下地平线，天空还剩深宝蓝，路灯与橱窗已经亮起 2800K 暖黄。冷蓝天幕撞上暖黄街灯，随手一拍都是电影级互补色。</p>' +
        '<p style="margin-top:12px;">清晨顺着窄巷找斜插进来的硬光柱，傍晚蹲在玻璃幕墙下接第二道反射光，眼睛练熟了，通勤路上全是取景框。</p>',
      tags: ['呼应 Ch05 蓝调时刻', '日常审美训练']
    }
  ];

  function renderScene(index) {
    var s = scenes[index];
    panel.innerHTML =
      '<figure class="specimen-polaroid">' +
        '<img src="' + s.img + '" alt="' + s.alt + '">' +
        '<figcaption class="specimen-caption">' +
          '<span class="specimen-caption-hand">' + s.hand + '</span>' +
          '<span class="specimen-caption-mono">' + s.code + '</span>' +
        '</figcaption>' +
      '</figure>' +
      '<h3 style="font-family:var(--serif);font-size:22px;color:var(--tungsten);margin-bottom:10px;">' + s.title + '</h3>' +
      '<div style="font-size:14.5px;color:var(--text-dim);line-height:1.78;">' + s.body + '</div>' +
      '<div style="margin-top:14px;">' +
        s.tags.map(function (tg) { return '<span class="tag">' + tg + '</span>'; }).join('') +
      '</div>';
  }

  scenes.forEach(function (s, idx) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn' + (idx === 0 ? ' active' : '');
    b.textContent = s.name;
    b.addEventListener('click', function () {
      tabRow.querySelectorAll('.btn').forEach(function (el) { el.classList.remove('active'); });
      b.classList.add('active');
      renderScene(idx);
    });
    tabRow.appendChild(b);
  });
  renderScene(0);

  // ===== 右栏：行动档案馆 Zine Action Archive =====
  var rightCol = document.createElement('div');
  rightCol.className = 'archive-folio';

  var head = document.createElement('div');
  head.className = 'archive-folio-head';
  head.innerHTML =
    '<div>' +
      '<div class="archive-code">ARCHIVE NO. 03 · ACTION LOG</div>' +
      '<h3 style="font-family:var(--serif);font-size:22px;color:var(--ink);margin-top:2px;">行动档案馆 · 捕光手清单</h3>' +
    '</div>' +
    '<span class="archive-code">LOCALSTORAGE</span>';
  rightCol.appendChild(head);

  var checklist = [
    '把台灯移到侧前方 45°，拍出一张带眼神光的自拍',
    '晚上关掉客厅吸顶大灯，只开落地灯和台灯看房间层次',
    '在日落后二十分钟的蓝调时刻拍下冷暖街景',
    '看电影时认出主角发丝和肩膀上的轮廓光',
    '靠着拉起白纱帘的侧窗，观察脸颊平滑的明暗过渡',
    '逆光拍一次主体纯黑的剪影，再拉高曝光拍一次金边',
    '对比正午硬影与阴天漫射光在墙面上的边缘差异'
  ];

  var STORAGE_KEY = 'light-shadow-checklist-v2';
  var stored = [];
  try {
    stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch (err) {
    stored = [];
  }
  var done = new Set(Array.isArray(stored) ? stored : []);

  var progressText = document.createElement('div');
  progressText.style.cssText = 'margin-top:14px;font-family:var(--mono);font-size:12px;color:var(--ink-dim);display:flex;justify-content:space-between;';
  rightCol.appendChild(progressText);

  var track = document.createElement('div');
  track.className = 'progress-track';
  var fill = document.createElement('div');
  fill.className = 'progress-fill';
  track.appendChild(fill);
  rightCol.appendChild(track);

  function updateProgress() {
    var count = done.size;
    var pct = Math.round((count / checklist.length) * 100);
    progressText.innerHTML = '<span>ARCHIVED ' + count + ' / ' + checklist.length + '</span><span>' + pct + '%</span>';
    fill.style.width = pct + '%';
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(done)));
    } catch (err) {}
  }

  checklist.forEach(function (text, idx) {
    var row = document.createElement('label');
    row.className = 'archive-item';

    var cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.style.cssText = 'margin-top:4px;accent-color:#A94426;flex-shrink:0;';

    var num = document.createElement('span');
    num.className = 'archive-idx';
    num.textContent = '0' + (idx + 1);

    var sp = document.createElement('span');
    sp.style.cssText = 'font-size:13.5px;line-height:1.65;color:var(--ink);';
    sp.textContent = text;

    function syncRow() {
      cb.checked = done.has(idx);
      sp.style.color = cb.checked ? 'var(--ink-faint)' : 'var(--ink)';
      sp.style.textDecoration = cb.checked ? 'line-through' : 'none';
    }
    syncRow();

    cb.addEventListener('change', function () {
      if (cb.checked) done.add(idx);
      else done.delete(idx);
      syncRow();
      updateProgress();
    });

    row.appendChild(cb);
    row.appendChild(num);
    row.appendChild(sp);
    rightCol.appendChild(row);
  });

  updateProgress();

  var signoff = document.createElement('p');
  signoff.style.cssText = 'margin-top:16px;padding-top:14px;border-top:1px dashed var(--paper-border);font-family:var(--hand);font-size:21px;color:var(--paper-accent);text-align:center;';
  signoff.textContent = '看得见阴影的人，走到哪里都自带暗房。';
  rightCol.appendChild(signoff);

  layout.appendChild(rightCol);
})();
