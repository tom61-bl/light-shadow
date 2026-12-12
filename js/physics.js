/* ============================================================
   光影志 · physics.js — 光学几何与人像布光纯数学内核
   提供扩展光源本影/半影几何、距离平方反比衰减(1/d²)与人像光比计算。
   零 DOM 依赖，同时支持浏览器运行与 Node 自动化物理校验。
   ============================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LightPhysics = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  /**
   * 计算垂直扩展光源 [ly - sourceRadius, ly + sourceRadius]
   * 经过遮挡物 [blockerTop, blockerBot] (位于 x = blockerX)
   * 投射到接收墙 (x = wallX) 的精确本影(Umbra)、半影(Penumbra)与照度衰减。
   */
  function computeExtendedShadow(params) {
    var lx = params.lx;
    var ly = params.ly;
    var r = Math.max(0.5, params.sourceRadius);
    var bx = params.blockerX;
    var bTop = params.blockerTop;
    var bBot = params.blockerBot;
    var wx = params.wallX;
    var refDist = params.refDist || 220;

    var dxBlocker = Math.max(12, bx - lx);
    var dxWall = Math.max(dxBlocker + 1, wx - lx);
    var mag = dxWall / dxBlocker;

    var srcTop = ly - r;
    var srcBot = ly + r;

    // 四条临界切线在墙面上的落点：
    // 1. 上半影外沿：光源下沿(srcBot) 擦过 遮挡物上沿(bTop)
    var penumbraTopOuter = srcBot + (bTop - srcBot) * mag;
    // 2. 本影上沿：光源上沿(srcTop) 擦过 遮挡物上沿(bTop)
    var umbraTopRaw = srcTop + (bTop - srcTop) * mag;
    // 3. 本影下沿：光源下沿(srcBot) 擦过 遮挡物下沿(bBot)
    var umbraBotRaw = srcBot + (bBot - srcBot) * mag;
    // 4. 下半影外沿：光源上沿(srcTop) 擦过 遮挡物下沿(bBot)
    var penumbraBotOuter = srcTop + (bBot - srcTop) * mag;

    // 当光源尺寸超过遮挡物几何投影阈值时，umbraTopRaw > umbraBotRaw，真本影消失(伪本影区)
    var hasTrueUmbra = umbraBotRaw > umbraTopRaw;
    var umbraTop = hasTrueUmbra ? umbraTopRaw : (umbraTopRaw + umbraBotRaw) * 0.5;
    var umbraBot = hasTrueUmbra ? umbraBotRaw : umbraTop;
    var umbraHeight = Math.max(0, umbraBotRaw - umbraTopRaw);

    var penumbraTopWidth = Math.max(0, umbraTop - penumbraTopOuter);
    var penumbraBotWidth = Math.max(0, penumbraBotOuter - umbraBot);
    var totalShadowSpan = Math.max(0, penumbraBotOuter - penumbraTopOuter);
    var totalPenumbraWidth = hasTrueUmbra
      ? (penumbraTopWidth + penumbraBotWidth)
      : totalShadowSpan;

    // 中心轴线平方反比照度 I = I0 * (d_ref / d)^2
    var wallDist = dxWall;
    var blockerDist = dxBlocker;
    var wallFalloff = Math.pow(refDist / wallDist, 2);
    var blockerFalloff = Math.pow(refDist / blockerDist, 2);

    /**
     * 计算墙面高度 y 处可见光源比例 [0..1]
     * 从墙面点 (wx, y) 反向投射遮挡物 [bTop, bBot] 到光源平面 x = lx
     */
    function visibilityAtWallY(y) {
      // 推导校验：光源点 ys 射向墙点 y 在 bx 处的高度 yb = ys + (y - ys)*(dxBlocker/dxWall)
      // 被挡条件：bTop <= yb <= bBot
      // yb = ys*(1 - 1/mag) + y*(1/mag) = ys*((mag-1)/mag) + y/mag
      // 因此 (bTop - y/mag) * mag/(mag-1) <= ys <= (bBot - y/mag) * mag/(mag-1)
      var denom = Math.max(0.0001, mag - 1);
      var occTop = (bTop * mag - y) / denom;
      var occBot = (bBot * mag - y) / denom;
      if (occTop > occBot) {
        var tmp = occTop;
        occTop = occBot;
        occBot = tmp;
      }
      var overlapTop = Math.max(srcTop, occTop);
      var overlapBot = Math.min(srcBot, occBot);
      var blockedLen = Math.max(0, overlapBot - overlapTop);
      var totalLen = Math.max(0.0001, srcBot - srcTop);
      return clamp(1 - blockedLen / totalLen, 0, 1);
    }

    /**
     * 计算任意空间点 (x, y) 的平方反比相对照度
     */
    function inverseSquareAt(x, y) {
      var d = Math.max(28, Math.hypot(x - lx, y - ly));
      return Math.pow(refDist / d, 2);
    }

    // 阴影中心最暗处的残余透光率（本影存在时为 0，柔光箱包裹绕射时 > 0）
    var centerY = (penumbraTopOuter + penumbraBotOuter) * 0.5;
    var centerMinVisibility = visibilityAtWallY(centerY);

    return {
      sourceTop: srcTop,
      sourceBot: srcBot,
      magnification: mag,
      penumbraTopOuter: penumbraTopOuter,
      umbraTopRaw: umbraTopRaw,
      umbraBotRaw: umbraBotRaw,
      penumbraBotOuter: penumbraBotOuter,
      hasTrueUmbra: hasTrueUmbra,
      umbraTop: umbraTop,
      umbraBot: umbraBot,
      umbraHeight: umbraHeight,
      penumbraTopWidth: penumbraTopWidth,
      penumbraBotWidth: penumbraBotWidth,
      totalPenumbraWidth: totalPenumbraWidth,
      totalShadowSpan: totalShadowSpan,
      centerMinVisibility: centerMinVisibility,
      wallDistance: wallDist,
      blockerDistance: blockerDist,
      wallIrradianceRatio: wallFalloff,
      blockerIrradianceRatio: blockerFalloff,
      visibilityAtWallY: visibilityAtWallY,
      inverseSquareAt: inverseSquareAt
    };
  }

  /**
   * 人像单灯三维光向量、光比、伦勃朗三角与翻车诊断计算
   * azimuthDeg: 水平角 -90(左正侧) ~ 0(正怼脸) ~ +90(右正侧)
   * elevationDeg: 垂直仰角 -45(死亡底光) ~ 0(平视) ~ +75(正午顶光)
   * softness: 0(裸灯硬光) ~ 100(纱帘大窗柔光)
   * fillLevel: 0(纯暗房无补光) ~ 100(强环境反光)
   */
  function computePortraitLighting(params) {
    var az = clamp(params.azimuthDeg || 0, -90, 90);
    var el = clamp(params.elevationDeg || 0, -45, 75);
    var soft = clamp(params.softness !== undefined ? params.softness : 45, 0, 100);
    var fill = clamp(params.fillLevel !== undefined ? params.fillLevel : 22, 0, 100);

    var azRad = (az * Math.PI) / 180;
    var elRad = (el * Math.PI) / 180;

    // 观察者在 +Z，X 向右，Y 向上（Canvas 绘制时翻转 Y）
    var lx = Math.sin(azRad) * Math.cos(elRad);
    var ly = Math.sin(elRad);
    var lz = Math.cos(azRad) * Math.cos(elRad);

    var absAz = Math.abs(az);
    var softNorm = soft / 100;
    var fillNorm = fill / 100;

    // 有效暗部补光受环境反光与大柔光箱漫射共同影响
    var effectiveAmbient = 0.08 + fillNorm * 0.56 + softNorm * 0.14;
    // 正面平光时受光面与暗面几乎重合，光比趋近 1:1
    var sideFactor = clamp(Math.hypot(az / 62, Math.max(0, Math.abs(el) - 10) / 55), 0, 1);
    var rawRatio = (1 + effectiveAmbient) / Math.max(0.09, effectiveAmbient);
    var contrastRatio = 1 + (rawRatio - 1) * (0.12 + 0.88 * sideFactor);
    contrastRatio = Math.round(contrastRatio * 10) / 10;

    // 伦勃朗倒三角判定区间：侧向 32°~62°，仰角 20°~48°
    var remAzScore = 1 - clamp(Math.abs(absAz - 46) / 20, 0, 1);
    var remElScore = 1 - clamp(Math.abs(el - 34) / 18, 0, 1);
    var rembrandtStrength = remAzScore * remElScore;
    var isRembrandt = rembrandtStrength > 0.28;

    // 眼神光判定：顶光过高(>58°)时眉弓遮挡眼神光；角度极端偏侧(>82°)时眼神光微弱
    var hasCatchlight = el <= 58 && absAz <= 84;
    var catchlightSize = 1.6 + softNorm * 3.4;
    // 眼神光在瞳孔中的偏移（朝向光源方向）
    var catchOffsetX = clamp(lx * 4.2, -4.2, 4.2);
    var catchOffsetY = clamp(-ly * 3.8, -3.8, 3.8);

    // 诊断状态分类
    var mode = 'custom';
    var badge = '自由布光调试中';
    var verdict = '继续微调方位与仰角，观察鼻影走向与眼神光位置。';
    var severity = 'neutral';

    if (el < -10) {
      mode = 'underlight';
      badge = '翻车警报 · 死亡底光';
      verdict = '光从下巴往上窜，鼻影倒挂上额头，违背人类进化百万年的太阳直觉，一秒拍出鬼片感。';
      severity = 'danger';
    } else if (el > 56) {
      mode = 'toplight';
      badge = '翻车警报 · 正午骷髅眼';
      verdict = '头顶硬光被眉弓挡死，眼窝陷成两个黑洞，眼神光彻底熄灭，法令纹与眼袋重了三倍。';
      severity = 'danger';
    } else if (absAz < 16 && Math.abs(el) <= 18) {
      mode = 'flat';
      badge = '翻车警报 · 派出所证件照';
      verdict = '主光正面直怼鼻梁，阴影被拍进脑后，颧骨与下颌线全部消失，脸宽视觉膨胀一圈。';
      severity = 'warn';
    } else if (isRembrandt && soft < 62) {
      mode = 'rembrandt';
      badge = '大师机位 · 45° 伦勃朗台灯';
      verdict = '鼻影与颊影合拢，在暗侧眼下围出黄金倒三角，十点钟眼神光点亮瞳孔，单灯直接拍出银幕立体感。';
      severity = 'good';
    } else if (absAz >= 35 && absAz <= 75 && el >= 12 && el <= 45 && soft >= 62) {
      mode = 'window';
      badge = '万能机位 · 纱帘侧窗柔光';
      verdict = '大面积漫射光像奶油一样裹住颧骨，明暗交界线宽缓细腻，眼神里映出整扇亮窗。';
      severity = 'good';
    } else if (absAz > 72) {
      mode = 'split';
      badge = '戏剧机位 · 正侧分割光';
      verdict = '明暗从鼻梁正中劈开，硬朗冷峻，适合硬汉特写与悬疑情绪，日常自拍慎用。';
      severity = 'neutral';
    }

    var catchlightDesc = !hasCatchlight
      ? '眉弓遮蔽 · 无眼神光'
      : soft >= 62
        ? '扇形窗景柔光斑'
        : el < -10
          ? '下眼睑反常冷光点'
          : absAz < 16
            ? '瞳孔正中针尖死光'
            : '侧上方灵动眼神光';

    return {
      azimuthDeg: az,
      elevationDeg: el,
      softness: soft,
      fillLevel: fill,
      lightVec: { x: lx, y: ly, z: lz },
      contrastRatio: contrastRatio,
      ratioText: contrastRatio.toFixed(1) + ' : 1',
      isRembrandt: isRembrandt,
      rembrandtStrength: rembrandtStrength,
      hasCatchlight: hasCatchlight,
      catchlightSize: catchlightSize,
      catchOffset: { x: catchOffsetX, y: catchOffsetY },
      catchlightDesc: catchlightDesc,
      mode: mode,
      badge: badge,
      verdict: verdict,
      severity: severity
    };
  }

  return {
    clamp: clamp,
    computeExtendedShadow: computeExtendedShadow,
    computePortraitLighting: computePortraitLighting
  };
});
