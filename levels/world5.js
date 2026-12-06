// =========================================================================
// World 5：專一迷宮（第三段下・學習態度：專一・全篇壓軸大結局）
// 終極精裝版：
// 1. 「誘惑金幣」正正擋在必經主線地面，且不作劇透提醒，讓學生自然踩中變身大螃蟹！
// 2. 全螢幕自適應座標（100% 完整置中顯示，絕不超出螢幕！）
// 3. 精細水墨工筆「普通書生 → 美少女戰士式星環蓮華變身 → 高冠博帶聖心君子 → 學不可以已」！
// =========================================================================

function createWorld5State() {
  const mapCols = 144;
  const grid = Array.from({ length: MAP_ROWS }, () => Array(mapCols).fill(0));

  for (let c = 0; c < mapCols; c++) {
    grid[12][c] = 1;
    grid[13][c] = 1;
    grid[14][c] = 1;
  }
  for (let r = 0; r < 12; r++) {
    grid[r][0] = 1;
    grid[r][mapCols - 1] = 1;
  }

  // 兩道「專一窄道」（大螃蟹高 86px 會直接卡死在門口！）
  const narrowGates = [
    { startCol: 46, endCol: 49, label: '專一窄道一' },
    { startCol: 96, endCol: 99, label: '專一窄道二' }
  ];

  narrowGates.forEach(ng => {
    for (let c = ng.startCol; c <= ng.endCol; c++) {
      for (let r = 0; r <= 9; r++) {
        grid[r][c] = 1;
      }
    }
  });

  // 空中雲岩跳台（亦可在地面直接跳過誘惑）
  [13, 14, 15, 27, 28, 29, 57, 58, 59, 73, 74, 75, 107, 108, 109].forEach(c => {
    grid[9][c] = 2;
  });

  const zones = [
    {
      id: 1,
      name: 'Zone 1 • 上食埃土',
      startCol: 1,
      endCol: 45,
      spawnX: 3 * TILE,
      goal: '保持「用心一」前行，提防路邊令心神浮躁嘅誘惑！'
    },
    {
      id: 2,
      name: 'Zone 2 • 專一窄道',
      startCol: 45,
      endCol: 95,
      spawnX: 52 * TILE,
      goal: '身形暴脹卡住窄道？快睇【📖 原文】搵返螃蟹唯有邊度可安身！'
    },
    {
      id: 3,
      name: 'Zone 3 • 下飲黃泉',
      startCol: 95,
      endCol: 143,
      spawnX: 102 * TILE,
      goal: '心無旁騖直抵「黃泉」，見證終極「聖心君子」蛻變！'
    }
  ];

  const state = {
    worldId: 5,
    mapCols,
    grid,
    zones,
    currentZone: 1,
    cameraX: 0,
    cameraY: 120,
    time: 0,
    shakeTimer: 0,
    completed: false,
    mistakeCount: 0,
    finale: {
      active: false,
      timer: 0,
      hitStopTimer: 0,
      duration: 5.0,
      stampPlayed: false,
      ascendedPlayed: false,
      modalOpened: false
    },
    itemLabels: {
      earthworm_focus: '🪱 用心一・專一之志'
    },
    player: {
      x: 3 * TILE,
      y: GROUND_Y - 38,
      w: 30,
      h: 38,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      coyoteTimer: 0,
      jumpsLeft: 2,
      hasIndigoCape: true,
      hasWheelForm: false,
      wheelDashTimer: 0,
      heldItem: 'earthworm_focus',
      isCrabForm: false,
      crabScuttlePhase: 0,
      crabSnapTimer: 0,
      walkPhase: 0,
      capePoints: Array.from({ length: 5 }, () => ({ x: 3 * TILE, y: GROUND_Y - 24 }))
    },
    props: {
      narrowGates,
      // 純粹誘惑字眼（不劇透提醒「跳起避開」，讓學生自然中招變大螃蟹！）
      temptations: [
        { id: 't1', x: 14 * TILE + 6, y: GROUND_Y - 34, label: '💰 閃亮金幣', triggered: false },
        { id: 't2', x: 28 * TILE + 6, y: GROUND_Y - 34, label: '✨ 捷徑秘寶', triggered: false },
        { id: 't3', x: 58 * TILE + 6, y: GROUND_Y - 34, label: '💎 璀璨寶珠', triggered: false },
        { id: 't4', x: 74 * TILE + 6, y: GROUND_Y - 34, label: '👑 虛榮桂冠', triggered: false },
        { id: 't5', x: 108 * TILE + 6, y: GROUND_Y - 34, label: '💰 神秘橫財', triggered: false }
      ],
      snakeHoles: [
        { id: 'sh1', x: 38 * TILE, y: GROUND_Y - 72, w: 76, h: 72, name: '蛇蟺之穴（一）' },
        { id: 'sh2', x: 88 * TILE, y: GROUND_Y - 72, w: 76, h: 72, name: '蛇蟺之穴（二）' },
        { id: 'sh3', x: 118 * TILE, y: GROUND_Y - 72, w: 76, h: 72, name: '蛇蟺之穴（三）' }
      ],
      yellowSpring: {
        x: 130 * TILE,
        y: GROUND_Y - 108,
        w: 136,
        h: 108
      }
    },
    slips: [
      { id: 'w5_s1', x: 21 * TILE + 8, y: GROUND_Y - 38, shard: '蚓無爪牙之利，', title: '金竹簡一：上食埃土', quote: '「蚓無爪牙之利，筋骨之強，上食埃土，下飲黃泉，用心一也。」', collected: false },
      { id: 'w5_s2', x: 66 * TILE + 8, y: GROUND_Y - 38, shard: '上食埃土，', title: '金竹簡二：用心躁也', quote: '「蟹六跪而二螯，非蛇蟺之穴無可寄託者，用心躁也。」', collected: false },
      { id: 'w5_s3', x: 114 * TILE + 8, y: GROUND_Y - 38, shard: '用心一也。', title: '金竹簡三：聖心備焉', quote: '「無冥冥之志者，無昭昭之明；無惛惛之事者，無赫赫之功。」', collected: false }
    ],
    particles: [],
    floatTexts: [],
    ambientPetals: Array.from({ length: 20 }, () => ({
      x: Math.random() * mapCols * TILE,
      y: 60 + Math.random() * 280,
      speed: 12 + Math.random() * 14,
      phase: Math.random() * Math.PI * 2,
      size: 2.5 + Math.random() * 2,
      tint: 'rgba(16, 185, 129, 0.28)'
    }))
  };

  function transformToCrab(p, reasonLabel) {
    if (!p.isCrabForm) {
      p.isCrabForm = true;
      p.crabSnapTimer = 0.25;
      state.mistakeCount = (state.mistakeCount || 0) + 1;
      p.w = 64;
      p.h = 86;
      p.y = GROUND_Y - p.h;
      p.heldItem = null;
      unlockMetaphor(19);
      if (typeof sfx !== 'undefined') {
        sfx.fireTransform();
        if (typeof sfx.crabSnap === 'function') sfx.crabSnap();
      }
      state.shakeTimer = 0.32;
      spawnParticles(p.x + 32, p.y + 40, '#EF4444', 28, 230, 120, 5.5);
      spawnParticles(p.x + 32, p.y - 6, '#FCA5A5', 14, 110, -80, 5);
      showToast(
        `🦀 心散貪圖「${reasonLabel}」：強制變身六跪二螯大螃蟹！`,
        '身形暴脹橫行失控，窄道過唔到啦——快搵「蛇蟺之穴」按 [E/Z] 冷靜復原！'
      );
      updateHudDisplay();
    }
  }

  function restoreWormFocus(p) {
    p.isCrabForm = false;
    p.w = 30;
    p.h = 38;
    p.y = GROUND_Y - p.h;
    p.heldItem = 'earthworm_focus';
    if (typeof sfx !== 'undefined') sfx.freeze();
    spawnParticles(p.x + 15, p.y + 18, '#10B981', 24, 190, 80, 5);
    addFloatText(p.x + 15, p.y - 28, '🪱 收心專一！變返「玄泉靈蚓」形態！', '#059669', 2.5, true);
    updateHudDisplay();
  }

  state.onTeacherTeleport = function (zoneNum) {
    const p = state.player;
    p.hasIndigoCape = true;
    p.jumpsLeft = 2;
    state.finale.active = false;
    state.finale.timer = 0;
    state.finale.modalOpened = false;
    state.completed = false;
    restoreWormFocus(p);
    updateHudDisplay();
  };

  state.updateLevel = function (dt) {
    const p = state.player;
    p.hasIndigoCape = true;

    if (state.finale.active) {
      p.vx = 0;
      p.vy = 0;
      if (state.finale.hitStopTimer > 0) {
        state.finale.hitStopTimer = Math.max(0, state.finale.hitStopTimer - dt);
        return;
      }
      state.finale.timer += dt;

      if (state.finale.timer >= 1.9 && !state.finale.ascendedPlayed) {
        state.finale.ascendedPlayed = true;
        state.shakeTimer = 0.28;
        if (typeof sfx !== 'undefined' && typeof sfx.junziFinale === 'function') sfx.junziFinale();
      }

      if (state.finale.timer >= 3.1 && !state.finale.stampPlayed) {
        state.finale.stampPlayed = true;
        state.shakeTimer = 0.35;
        if (typeof sfx !== 'undefined') sfx.smash();
      }

      if (state.finale.timer >= state.finale.duration && !state.finale.modalOpened) {
        state.finale.modalOpened = true;
        openWorldClearModal(5);
      }
      return;
    }

    const { temptations, snakeHoles, yellowSpring, narrowGates } = state.props;

    const col = Math.floor((p.x + p.w / 2) / TILE);
    for (const z of state.zones) {
      if (col >= z.startCol && col < z.endCol && state.currentZone !== z.id) {
        state.currentZone = z.id;
        updateHudDisplay();
      }
    }

    if (p.isCrabForm) {
      p.crabScuttlePhase += dt * 11;
      const autoScuttle = Math.sin(p.crabScuttlePhase) * 155;
      p.x += autoScuttle * dt;
      p.x = Math.max(TILE + 4, Math.min((mapCols - 3) * TILE, p.x));

      p.crabSnapTimer = (p.crabSnapTimer || 0) - dt;
      if (p.crabSnapTimer <= 0) {
        p.crabSnapTimer = 0.78;
        if (typeof sfx !== 'undefined' && typeof sfx.crabSnap === 'function') sfx.crabSnap();
        spawnParticles(p.x + 32, p.y - 4, 'rgba(239, 68, 68, 0.72)', 3, 55, -75, 5.5);
      }

      for (const ng of narrowGates) {
        if (Math.abs((p.x + p.w) - ng.startCol * TILE) < 18) {
          addFloatText(p.x + 32, p.y - 18, '🦀 螃蟹身形太闊卡死喺窄道！快返去「蛇蟺之穴」！', '#DC2626', 2.0, true);
        }
      }
    }

    for (const t of temptations) {
      if (!t.triggered && distCenter(p, { x: t.x, y: t.y, w: 32, h: 32 }) < 38) {
        t.triggered = true;
        transformToCrab(p, t.label);
      }
    }

    let nearHole = false;
    for (const sh of snakeHoles) {
      if (distCenter(p, sh) < 62) {
        nearHole = true;
        if (p.isCrabForm) {
          setActionBtnLabel('匿入蛇蟺之穴');
          if (input.actionJustPressed) {
            restoreWormFocus(p);
            if (typeof scheduleZoneMicroTrial === 'function') scheduleZoneMicroTrial('w5_crab_vs_worm', 2.0);
          }
        }
      }
    }
    if (!nearHole) setActionBtnLabel('互動');

    for (const s of state.slips) {
      if (!s.collected && distCenter(p, { x: s.x, y: s.y, w: 26, h: 32 }) < 42) {
        if (p.isCrabForm) {
          addFloatText(p.x + 32, p.y - 22, '🦀 浮躁螃蟹狀態無法領悟竹簡！先去蛇蟺之穴！', '#DC2626', 1.8);
        } else {
          s.collected = true;
          if (typeof sfx !== 'undefined') sfx.slip();
          spawnParticles(s.x + 13, s.y + 16, '#F59E0B', 20, 180, 90, 5);
          showToast(s.shard ? `${s.title}・碎片：【${s.shard}】` : s.title, s.quote);
          updateHudDisplay();
        }
      }
    }

    if (!state.completed && Math.abs((p.x + p.w / 2) - (yellowSpring.x + yellowSpring.w / 2)) < 58) {
      if (p.isCrabForm) {
        addFloatText(p.x + 32, p.y - 24, '🦀 浮躁之蟹無法下飲黃泉！先回蛇蟺之穴！', '#DC2626', 2.0, true);
      } else if (typeof checkAllSlipsCollectedForGoal === 'function' && !checkAllSlipsCollectedForGoal(p.x + p.w / 2, p.y)) {
        return;
      } else if (!game.microTrialsDone?.w5_crab_vs_worm) {
        if (typeof scheduleZoneMicroTrial === 'function') {
          addFloatText(p.x + 15, p.y - 30, '🪱 抵達黃泉！先完成最終專一微試煉…', '#059669', 1.5, true);
          scheduleZoneMicroTrial('w5_crab_vs_worm', 0.9);
        }
        return;
      } else {
        state.completed = true;
        state.finale.active = true;
        state.finale.timer = 0;
        state.finale.hitStopTimer = 0.14;
        state.finale.stampPlayed = false;
        state.finale.ascendedPlayed = false;
        state.finale.modalOpened = false;
        state.shakeTimer = 0.25;
        unlockMetaphor(20);
        const gotSlips = state.slips.filter(s => s.collected).length;
        if (progress.bestSlipsByWorld) {
          progress.bestSlipsByWorld[5] = Math.max(progress.bestSlipsByWorld[5] || 0, gotSlips);
        }
        saveProgress();
        if (typeof sfx !== 'undefined') {
          if (typeof sfx.junziFinale === 'function') sfx.junziFinale();
          else sfx.victory();
        }
      }
    }
  };

  state.renderLevelBackdrop = function (ctx) {
    ctx.fillStyle = 'rgba(120, 53, 15, 0.12)';
    ctx.fillRect(0, 0, state.mapCols * TILE, 95);

    ctx.fillStyle = 'rgba(87, 83, 78, 0.25)';
    for (let x = 160; x < state.mapCols * TILE; x += 260) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 28, 0);
      ctx.lineTo(x + 14, 54 + (x % 35));
      ctx.closePath();
      ctx.fill();
    }

    for (const ng of state.props.narrowGates) {
      const gx = ng.startCol * TILE;
      ctx.fillStyle = '#065F46';
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 2;
      roundRect(ctx, gx + 18, 8 * TILE + 4, 124, 28, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ECFDF5';
      ctx.font = '900 12px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`🪱 ${ng.label}`, gx + 80, 8 * TILE + 22);
    }

    for (const sh of state.props.snakeHoles) {
      ctx.fillStyle = '#44403C';
      ctx.beginPath();
      ctx.arc(sh.x + sh.w / 2, sh.y + sh.h, 40, Math.PI, 0);
      ctx.fill();

      ctx.fillStyle = '#1C1917';
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sh.x + sh.w / 2, sh.y + sh.h, 31, Math.PI, 0);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#065F46';
      ctx.strokeStyle = '#A7F3D0';
      ctx.lineWidth = 1.5;
      roundRect(ctx, sh.x - 14, sh.y - 22, 104, 24, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ECFDF5';
      ctx.font = '900 11.5px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`🐍 ${sh.name}`, sh.x + 38, sh.y - 6);
    }

    const ys = state.props.yellowSpring;
    const grad = ctx.createLinearGradient(0, ys.y + 30, 0, ys.y + ys.h);
    grad.addColorStop(0, '#FDE047');
    grad.addColorStop(0.5, '#38BDF8');
    grad.addColorStop(1, '#0369A1');
    ctx.fillStyle = grad;
    roundRect(ctx, ys.x, ys.y + 34, ys.w, ys.h - 34, 16);
    ctx.fill();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 2;
    const wave = Math.sin(state.time * 4) * 6;
    ctx.beginPath();
    ctx.moveTo(ys.x + 18, ys.y + 54 + wave);
    ctx.quadraticCurveTo(ys.x + ys.w / 2, ys.y + 44 - wave, ys.x + ys.w - 18, ys.y + 54 + wave);
    ctx.stroke();

    const ysLabel = '💧 黃泉聖泉';
    ctx.font = '900 14px "Noto Serif TC", serif';
    const ysW = Math.max(ys.w - 16, ctx.measureText(ysLabel).width + 24);
    ctx.fillStyle = '#1C1917';
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2;
    roundRect(ctx, ys.x + ys.w / 2 - ysW / 2, ys.y, ysW, 30, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FDE68A';
    ctx.textAlign = 'center';
    ctx.fillText(ysLabel, ys.x + ys.w / 2, ys.y + 20);
  };

  state.renderLevelProps = function (ctx) {
    const p = state.player;

    // 1. 地面必經之路上的「誘惑金幣」（無劇透提醒，純粹閃耀誘惑）
    for (const t of state.props.temptations) {
      if (t.triggered) continue;
      const pulse = 1 + Math.sin(state.time * 8) * 0.16;
      const bob = Math.sin(state.time * 5 + t.x) * 3;
      ctx.save();
      ctx.translate(t.x + 16, t.y + 16 + bob);

      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 30);
      glow.addColorStop(0, 'rgba(250, 204, 21, 0.85)');
      glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.fill();

      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(-7, -7, 14, 14);
      ctx.fillStyle = '#78350F';
      ctx.font = '900 12px "Noto Serif TC", serif';
      ctx.textAlign = 'center';
      ctx.fillText('寶', 0, 4.5);
      ctx.restore();

      ctx.fillStyle = 'rgba(180, 83, 9, 0.9)';
      roundRect(ctx, t.x - 24, t.y - 25 + bob, 80, 18, 5);
      ctx.fill();
      ctx.fillStyle = '#FEF3C7';
      ctx.font = '900 11px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(t.label, t.x + 16, t.y - 12 + bob);
    }

    if (!p.isCrabForm) {
      drawCompanionWorm(ctx, p.x + p.w / 2, p.y + p.h - 4, p.facing, state.time);
    } else {
      drawGiantCrabOverlay(ctx, p.x + p.w / 2, p.y + p.h / 2 + 6, state.time);
    }

    for (const s of state.slips) {
      if (s.collected) continue;
      const bob = Math.sin(state.time * 3.5 + s.x) * 5;
      drawWorld5BambooSlip(ctx, s.x + 13, s.y + 16 + bob, state.time);
    }

    // 4. 全螢幕自適應「美少女戰士式華麗變身『聖心君子』＋學不可以已」大結局舞台！
    if (state.finale.active) {
      renderSailorJunziTransformation(ctx, state.finale.timer);
    }
  };

  state.drawCustomItemIcon = function (ctx, type, x, y) {
    ctx.save();
    if (typeof x === 'number' && typeof y === 'number') ctx.translate(x, y);
    if (type === 'bamboo_scroll') {
      drawWorld5BambooSlip(ctx, 0, 0, state.time);
    }
    ctx.restore();
  };

  return state;
}

// =========================================================================
// 華麗大結局演出（重置螢幕矩陣 + 自適應縮放，100% 完整置中絕不裁切！）
// =========================================================================
function renderSailorJunziTransformation(ctx, t) {
  ctx.save();
  // 重置攝影機偏移，直接對齊整個螢幕視窗
  const dpr = window.devicePixelRatio || 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const vw = ctx.canvas.width / dpr;
  const vh = ctx.canvas.height / dpr;
  // 自適應縮放基準（以 820x500 為標準設計畫布，無論大小螢幕都 100% 完整顯示）
  const uiScale = Math.min(vw / 820, vh / 500, 1.25);

  // 1. 全螢幕星河玄夜幕布 ＋ 觸發瞬間水墨金色震波
  const bgAlpha = Math.min(0.94, 0.22 + t * 1.8);
  ctx.fillStyle = `rgba(15, 18, 30, ${bgAlpha})`;
  ctx.fillRect(0, 0, vw, vh);

  if (t < 0.55) {
    const waveR = Math.max(20, t * 1350);
    const waveAlpha = Math.max(0, 1 - t / 0.55);
    ctx.strokeStyle = `rgba(253, 224, 71, ${waveAlpha * 0.9})`;
    ctx.lineWidth = Math.max(2, 16 * waveAlpha);
    ctx.beginPath();
    ctx.arc(vw / 2, vh / 2, waveR, 0, Math.PI * 2);
    ctx.stroke();
    if (t < 0.14) {
      ctx.fillStyle = `rgba(255, 251, 235, ${(1 - t / 0.14) * 0.72})`;
      ctx.fillRect(0, 0, vw, vh);
    }
  }

  // 置中舞台座標系
  ctx.translate(vw / 2, vh / 2);
  ctx.scale(uiScale, uiScale);

  const stageY = 22; // 人物舞台中心略往下移，為上方「學不可以已」卷軸留足空間

  // 2. 美少女戰士式旋轉聖光光束（20 道金碧光芒）
  ctx.save();
  ctx.translate(0, stageY);
  ctx.rotate(t * 0.75);
  const rayCount = 20;
  for (let i = 0; i < rayCount; i++) {
    ctx.rotate((Math.PI * 2) / rayCount);
    const rayGrad = ctx.createLinearGradient(0, 0, 0, -420);
    rayGrad.addColorStop(0, i % 2 === 0 ? 'rgba(253, 224, 71, 0.35)' : 'rgba(56, 189, 248, 0.25)');
    rayGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-22, -420);
    ctx.lineTo(22, -420);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 3. 環繞飛舞的雙層靈物星輝光球與飄落金瓣
  const orbColors = ['#3B82F6', '#38BDF8', '#F97316', '#10B981', '#FBBF24', '#A855F7', '#EC4899', '#F43F5E'];
  for (let i = 0; i < 16; i++) {
    const angle = t * 3.0 + (i * Math.PI * 2) / 16;
    const radius = Math.max(76, 210 - Math.min(t, 2.0) * 65);
    const ox = Math.cos(angle) * radius * 1.45;
    const oy = stageY + Math.sin(angle) * radius * 0.65;
    ctx.fillStyle = orbColors[i % orbColors.length];
    ctx.beginPath();
    ctx.arc(ox, oy, 5.5 + Math.sin(t * 10 + i) * 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. 腳下綻放的雙層水墨金蓮法陣
  ctx.save();
  ctx.translate(0, stageY + 115);
  ctx.scale(1, 0.32);
  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 128, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 96, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 5. 變身過程（t < 1.9s 普通小書生騰空聚氣；t >= 1.9s 華麗蛻變「高冠博帶聖心君子」！）
  const floatY = stageY + Math.sin(t * 4.5) * 6;
  if (t < 1.9) {
    drawDetailedStudent(ctx, 0, floatY, t);
  } else {
    drawDetailedAscendedJunzi(ctx, 0, floatY, t);

    // 變身瞬間白金聖光閃耀 ＋ 聖心震波擴散環
    if (t < 2.55) {
      const elapsed = t - 1.9;
      const flashAlpha = Math.max(0, 1 - elapsed * 1.9);
      ctx.fillStyle = `rgba(255, 251, 235, ${flashAlpha})`;
      ctx.fillRect(-600, -400, 1200, 800);
      ctx.strokeStyle = `rgba(251, 191, 36, ${flashAlpha})`;
      ctx.lineWidth = 8 * flashAlpha;
      ctx.beginPath();
      ctx.arc(0, stageY, 45 + elapsed * 580, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // 6. t >= 3.1s：上方錦繡卷軸＋朱紅印章重重蓋下「學不可以已」！
  if (t >= 3.1) {
    const stampProgress = Math.min(1, (t - 3.1) * 4.5);
    const scale = 1.5 - 0.5 * stampProgress;

    ctx.save();
    ctx.translate(0, -172);
    ctx.scale(scale, scale);

    // 卷軸左右木軸
    ctx.fillStyle = '#78350F';
    roundRect(ctx, -238, -42, 16, 84, 5);
    ctx.fill();
    roundRect(ctx, 222, -42, 16, 84, 5);
    ctx.fill();

    // 錦繡宣紙橫幅
    ctx.fillStyle = '#FEF3C7';
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 4;
    roundRect(ctx, -224, -36, 448, 72, 10);
    ctx.fill();
    ctx.stroke();

    // 內框金線
    ctx.strokeStyle = 'rgba(180, 83, 9, 0.45)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, -216, -29, 432, 58, 6);
    ctx.stroke();

    // 五個書法大字：「學不可以已」
    ctx.fillStyle = '#1C1917';
    ctx.font = '900 42px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('學 不 可 以 已', -24, 15);

    // 右側朱紅篆刻方印：「聖心君子」
    ctx.fillStyle = '#B91C1C';
    roundRect(ctx, 148, -24, 52, 48, 6);
    ctx.fill();
    ctx.strokeStyle = '#FCA5A5';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(151, -21, 46, 42);
    ctx.fillStyle = '#FEF2F2';
    ctx.font = '900 15px "Noto Serif TC", serif';
    ctx.fillText('聖心', 174, -3);
    ctx.fillText('君子', 174, 16);

    ctx.restore();

    // 底部《勸學》終章金句字幕
    ctx.fillStyle = '#FDE68A';
    ctx.font = '700 18px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('「積善成德，而神明自得，聖心備焉！」', 0, 198);
  }

  ctx.restore();
}

// =========================================================================
// 變身前：精細工筆「素衣普通小書生」全身像
// =========================================================================
function drawDetailedStudent(ctx, cx, cy, t) {
  ctx.save();
  ctx.translate(cx, cy);

  // 聚氣螺旋光絲
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 10, 56 + Math.sin(t * 14) * 6, 0, Math.PI * 2);
  ctx.stroke();

  // 雙腳布鞋
  ctx.fillStyle = '#292524';
  roundRect(ctx, -18, 78, 14, 10, 4); ctx.fill();
  roundRect(ctx, 4, 78, 14, 10, 4); ctx.fill();

  // 素麻布書生直裰長衫
  ctx.fillStyle = '#E7E5E4';
  ctx.strokeStyle = '#44403C';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-22, -16);
  ctx.lineTo(22, -16);
  ctx.lineTo(30, 78);
  ctx.lineTo(-30, 78);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 交領與布腰帶
  ctx.beginPath();
  ctx.moveTo(-12, -16); ctx.lineTo(0, 6); ctx.lineTo(12, -16);
  ctx.stroke();
  ctx.fillStyle = '#78716C';
  roundRect(ctx, -24, 18, 48, 9, 3);
  ctx.fill();

  // 雙袖
  ctx.fillStyle = '#D6D3D1';
  roundRect(ctx, -36, -12, 14, 42, 6); ctx.fill(); ctx.stroke();
  roundRect(ctx, 22, -12, 14, 42, 6); ctx.fill(); ctx.stroke();

  // 頭龐與五官
  ctx.fillStyle = '#FDE68A';
  ctx.strokeStyle = '#1C1917';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, -40, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 烏黑髮髻
  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.arc(0, -62, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -44, 21, Math.PI, 0);
  ctx.fill();

  // 專注雙眼與微笑
  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.arc(-7, -38, 2.5, 0, Math.PI * 2);
  ctx.arc(7, -38, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -32, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  ctx.restore();
}

// =========================================================================
// 變身後：華麗精細工筆「高冠博帶聖心君子」全身立繪
// =========================================================================
function drawDetailedAscendedJunzi(ctx, cx, cy, t) {
  ctx.save();
  ctx.translate(cx, cy);

  const wave = Math.sin(t * 5) * 7;

  // 1. 背後神明金輝光輪（水墨祥雲環）
  ctx.save();
  ctx.translate(0, -38);
  ctx.rotate(-t * 0.5);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.8)';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 6]);
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 2. 飄逸朱紅織金大披風與仙氣綾帶
  ctx.fillStyle = '#991B1B';
  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-24, -18);
  ctx.quadraticCurveTo(-68, 24 + wave, -56, 86);
  ctx.lineTo(56, 86);
  ctx.quadraticCurveTo(68, 24 - wave, 24, -18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 雙側飄舞金絲綢帶
  ctx.strokeStyle = '#FDE047';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-34, 4);
  ctx.bezierCurveTo(-78, -12 + wave, -88, 36 - wave, -72, 74);
  ctx.moveTo(34, 4);
  ctx.bezierCurveTo(78, -12 - wave, 88, 36 + wave, 72, 74);
  ctx.stroke();

  // 3. 華貴玄端君子大袖禮服（深靛藍錦緞＋金雲紋滾邊）
  const robeGrad = ctx.createLinearGradient(0, -18, 0, 86);
  robeGrad.addColorStop(0, '#1E3A8A');
  robeGrad.addColorStop(1, '#172554');
  ctx.fillStyle = robeGrad;
  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-26, -18);
  ctx.lineTo(26, -18);
  ctx.lineTo(38, 86);
  ctx.lineTo(-38, 86);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 交領金錦衣襟與中縫金紋
  ctx.strokeStyle = '#FDE047';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-16, -18); ctx.lineTo(0, 10); ctx.lineTo(16, -18);
  ctx.moveTo(0, 10); ctx.lineTo(0, 86);
  ctx.stroke();

  // 博帶（朱紅鑲金大腰帶）＋ 蒼玉佩與流蘇
  ctx.fillStyle = '#B91C1C';
  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = 2;
  roundRect(ctx, -28, 16, 56, 12, 4);
  ctx.fill();
  ctx.stroke();

  // 溫潤蒼玉雙璜佩
  ctx.fillStyle = '#34D399';
  ctx.strokeStyle = '#ECFDF5';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 38, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // 玉佩金穗流蘇
  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-3, 46); ctx.lineTo(-4, 62);
  ctx.moveTo(0, 46);  ctx.lineTo(0, 65);
  ctx.moveTo(3, 46);  ctx.lineTo(4, 62);
  ctx.stroke();

  // 4. 寬大君子廣袖（左袖負手、右袖捧金簡）
  ctx.fillStyle = '#1E40AF';
  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = 2.4;
  // 左廣袖
  ctx.beginPath();
  ctx.moveTo(-26, -16);
  ctx.lineTo(-52, 8);
  ctx.lineTo(-44, 44);
  ctx.lineTo(-24, 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 右廣袖
  ctx.beginPath();
  ctx.moveTo(26, -16);
  ctx.lineTo(52, 6);
  ctx.lineTo(44, 42);
  ctx.lineTo(24, 32);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 右手捧發光《勸學》金簡
  ctx.save();
  ctx.translate(38, 10);
  ctx.rotate(0.2);
  ctx.fillStyle = '#FBBF24';
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 2;
  roundRect(ctx, -9, -16, 18, 28, 3);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-9, -7); ctx.lineTo(9, -7);
  ctx.moveTo(-9, 5);  ctx.lineTo(9, 5);
  ctx.stroke();
  ctx.restore();

  // 5. 君子面龐（劍眉星目、溫潤儒雅）
  ctx.fillStyle = '#FDE68A';
  ctx.strokeStyle = '#1C1917';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, -40, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 烏黑鬢髮
  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.arc(0, -45, 21, Math.PI, 0);
  ctx.fill();

  // 劍眉
  ctx.strokeStyle = '#1C1917';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-13, -44); ctx.lineTo(-4, -42);
  ctx.moveTo(13, -44);  ctx.lineTo(4, -42);
  ctx.stroke();

  // 炯炯有神雙眼（帶星光高光）
  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.arc(-7.5, -37, 2.8, 0, Math.PI * 2);
  ctx.arc(7.5, -37, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-8.3, -38, 1.1, 0, Math.PI * 2);
  ctx.arc(6.7, -38, 1.1, 0, Math.PI * 2);
  ctx.fill();

  // 儒雅微笑
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -31, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // 6. 賢者高冠（通天冠＋金玉冠梁＋垂纓）
  ctx.fillStyle = '#1C1917';
  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = 2.4;
  roundRect(ctx, -16, -74, 32, 18, 4);
  ctx.fill();
  ctx.stroke();

  // 冠頂金飾與白玉橫簪
  ctx.fillStyle = '#FBBF24';
  roundRect(ctx, -8, -80, 16, 7, 2);
  ctx.fill();
  ctx.strokeStyle = '#FEF08A';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-25, -65);
  ctx.lineTo(25, -65);
  ctx.stroke();

  // 冠下垂纓（儒者禮冠標誌）
  ctx.strokeStyle = '#B91C1C';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-15, -56); ctx.quadraticCurveTo(-20, -36, -13, -22);
  ctx.moveTo(15, -56);  ctx.quadraticCurveTo(20, -36, 13, -22);
  ctx.stroke();

  ctx.restore();
}

function drawCompanionWorm(ctx, cx, groundY, facing, time) {
  ctx.save();
  ctx.translate(cx - facing * 22, groundY - 4);
  ctx.scale(facing, 1);

  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = -14; i <= 14; i += 2) {
    const wy = Math.sin(time * 8 + i * 0.35) * 2.5;
    if (i === -14) ctx.moveTo(i, wy);
    else ctx.lineTo(i, wy);
  }
  ctx.stroke();

  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(3, -2);
  ctx.lineTo(6, -2);
  ctx.stroke();
  ctx.restore();
}

function drawGiantCrabOverlay(ctx, cx, cy, time) {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.strokeStyle = '#991B1B';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i++) {
    const wag = Math.sin(time * 18 + i * 1.4) * 6;
    ctx.beginPath();
    ctx.moveTo(-26, i * 6);
    ctx.lineTo(-42, i * 8 + 12);
    ctx.lineTo(-48, i * 8 + 26 + wag);
    ctx.moveTo(26, i * 6);
    ctx.lineTo(42, i * 8 + 12);
    ctx.lineTo(48, i * 8 + 26 - wag);
    ctx.stroke();
  }

  const pinch = Math.abs(Math.sin(time * 10)) * 0.35;
  [-1, 1].forEach(side => {
    ctx.save();
    ctx.translate(side * 34, -18);
    ctx.scale(side, 1);
    ctx.fillStyle = '#EF4444';
    ctx.strokeStyle = '#7F1D1D';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0.25 + pinch, Math.PI * 1.85 - pinch);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  ctx.fillStyle = '#DC2626';
  ctx.strokeStyle = '#7F1D1D';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 2, 34, 23, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FEF2F2';
  ctx.font = '900 13px "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.fillText('躁', 0, 7);

  ctx.fillStyle = '#FEF2F2';
  ctx.beginPath();
  ctx.arc(-11, -18, 4.5, 0, Math.PI * 2);
  ctx.arc(11, -18, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.arc(-11, -18, 2, 0, Math.PI * 2);
  ctx.arc(11, -18, 2, 0, Math.PI * 2);
  ctx.fill();

  const crabLabel = '🦀 六跪二螯';
  ctx.font = '900 11px "Noto Sans TC", sans-serif';
  const crabW = ctx.measureText(crabLabel).width + 18;
  ctx.fillStyle = 'rgba(127, 29, 29, 0.92)';
  roundRect(ctx, -crabW / 2, -48, crabW, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#FEF2F2';
  ctx.fillText(crabLabel, 0, -34);

  ctx.restore();
}

function drawWorld5BambooSlip(ctx, cx, cy, time) {
  ctx.save();
  ctx.translate(cx, cy);
  const glow = 16 + Math.sin((time || 0) * 5) * 3;
  const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, glow);
  grad.addColorStop(0, 'rgba(251, 191, 36, 0.65)');
  grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, glow, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(-0.18);
  ctx.fillStyle = '#FBBF24';
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 1.8;
  roundRect(ctx, -11, -13, 22, 26, 3);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#B45309';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-5, -12); ctx.lineTo(-5, 12);
  ctx.moveTo(0, -12);  ctx.lineTo(0, 12);
  ctx.moveTo(5, -12);  ctx.lineTo(5, 12);
  ctx.stroke();

  ctx.fillStyle = '#451A03';
  roundRect(ctx, -13, -15, 26, 3.5, 1.5); ctx.fill();
  roundRect(ctx, -13, 11.5, 26, 3.5, 1.5); ctx.fill();

  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-11, -5); ctx.lineTo(11, -5);
  ctx.moveTo(-11, 5);  ctx.lineTo(11, 5);
  ctx.stroke();
  ctx.restore();
}
