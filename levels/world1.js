/**
 * =========================================================================
 * 《超級勸學》World 1：質變工坊（第一段・學習的意義）—— 精裝水墨動畫版
 * =========================================================================
 */

const WORLD1_COLS = 156;

const WORLD1_ZONES = [
  { id: 1, name: 'Zone 1：染坊高台', xStart: 0, spawnX: 3 * TILE, goal: '高牆阻路！打開【📖 原文】睇下點樣「青出於藍」？' },
  { id: 2, name: 'Zone 2：寒風熔岩', xStart: 27 * TILE, spawnX: 29 * TILE, goal: '熔岩擋道！從【📖 原文】搵出點樣「寒於水」化作冰橋' },
  { id: 3, name: 'Zone 3：火坑與烈日', xStart: 56 * TILE, spawnX: 58 * TILE, goal: '直木怕曬？查閱【📖 原文】「輮以為輪」之法衝爆石牆' },
  { id: 4, name: 'Zone 4：墨斗直橋', xStart: 94 * TILE, spawnX: 96 * TILE, goal: '彎橋行唔穩！去【📖 原文】搵出點樣校直彎木' },
  { id: 5, name: 'Zone 5：礪石與參省', xStart: 122 * TILE, spawnX: 124 * TILE, goal: '荊棘封路！點樣「就礪」磨劍並以「參省」通關？' }
];

const WORLD1_ITEM_LABELS = {
  indigo_herb: '🌿 藍草',
  water_bucket: '🪣 水桶',
  ice_block: '🧊 極寒冰塊',
  straight_wood: '🪵 直木',
  ink_line: '🧵 墨斗（繩）',
  dull_sword: '🗡️ 鈍鐵劍',
  sharp_sword: '⚔️ 鋒利寶劍'
};

function createWorld1State() {
  const grid = Array.from({ length: MAP_ROWS }, () => new Uint8Array(WORLD1_COLS));
  const fillRect = (c1, r1, c2, r2, val = 1) => {
    for (let r = r1; r <= r2; r++) {
      for (let c = c1; c <= c2; c++) {
        if (r >= 0 && r < MAP_ROWS && c >= 0 && c < WORLD1_COLS) grid[r][c] = val;
      }
    }
  };

  // 地面與邊界
  fillRect(0, 12, WORLD1_COLS - 1, 14, 1);
  fillRect(0, 0, 0, 14, 1);
  fillRect(WORLD1_COLS - 1, 0, WORLD1_COLS - 1, 14, 1);

  // Zone 1：染坊高台
  fillRect(22, 9, 24, 11, 1);
  fillRect(18, 8, 20, 8, 2);

  // Zone 2：寒風熔岩
  fillRect(44, 12, 51, 14, 0);
  fillRect(43, 6, 52, 7, 1);

  // Zone 3：輮木火坑與烈日暴曬區
  fillRect(72, 0, 72, 7, 1);
  fillRect(79, 9, 82, 9, 2);
  fillRect(89, 0, 89, 7, 1);

  // Zone 4：墨斗直橋
  fillRect(97, 9, 101, 9, 2);
  fillRect(105, 12, 114, 14, 0);

  // Zone 5：礪石荊棘與參省之鏡
  fillRect(139, 0, 139, 4, 1);
  fillRect(134, 8, 143, 8, 2);
  fillRect(129, 10, 130, 10, 2);

  // 背景漂浮金粉／花瓣環境粒子
  const ambientPetals = Array.from({ length: 28 }, (_, i) => ({
    x: Math.random() * WORLD1_COLS * TILE,
    y: 120 + Math.random() * 340,
    size: 2.5 + Math.random() * 3.5,
    speed: 14 + Math.random() * 20,
    phase: Math.random() * Math.PI * 2,
    tint: i % 3 === 0 ? 'rgba(245, 158, 11, 0.35)' : 'rgba(225, 29, 72, 0.24)'
  }));

  return {
    worldId: 1,
    mapCols: WORLD1_COLS,
    zones: WORLD1_ZONES,
    itemLabels: WORLD1_ITEM_LABELS,
    grid,
    time: 0,
    cameraX: 0,
    cameraY: 120,
    shakeTimer: 0,
    currentZone: 1,
    cleared: false,
    mistakeCount: 0,
    sunQuoteShown: false,
    mirrorBlessed: false,
    mirrorGlowTimer: 0,
    ambientPetals,

    player: {
      x: 3 * TILE,
      y: GROUND_Y - 36,
      w: 30,
      h: 36,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      coyoteTimer: 0,
      jumpBuffer: 0,
      jumpsLeft: 0,
      hasIndigoCape: false,
      hasWheelForm: false,
      heldItem: null,
      wheelDashTimer: 0,
      wheelCooldown: 0,
      slashTimer: 0,
      grindProgress: 0,
      blinkTimer: 2.2,
      squashX: 1,
      squashY: 1,
      walkPhase: 0,
      capePoints: Array.from({ length: 5 }, () => ({ x: 3 * TILE, y: GROUND_Y - 20 }))
    },

    pedestals: [
      { id: 'ped_herb', item: 'indigo_herb', x: 8 * TILE, y: GROUND_Y - 36, label: '藍草' },
      { id: 'ped_water', item: 'water_bucket', x: 31 * TILE, y: GROUND_Y - 36, label: '水桶' },
      { id: 'ped_wood', item: 'straight_wood', x: 60 * TILE, y: GROUND_Y - 36, label: '直木' },
      { id: 'ped_ink', item: 'ink_line', x: 99 * TILE, y: 9 * TILE - 36, label: '墨斗' },
      { id: 'ped_sword', item: 'dull_sword', x: 125 * TILE, y: GROUND_Y - 36, label: '鈍鐵劍' }
    ],

    props: {
      dyeVat: { x: 13.5 * TILE, y: GROUND_Y - 40, w: 76, h: 40, used: false, dyeAnim: 0 },
      frostCave: { x: 35.5 * TILE, y: GROUND_Y - 96, w: 124, h: 96, freezeAnim: 0 },
      lavaPit: { x: 44 * TILE, y: GROUND_Y, w: 8 * TILE, h: 3 * TILE, frozen: false, iceWaveAnim: 0 },
      firePit: { x: 65 * TILE, y: GROUND_Y - 28, w: 84, h: 28, bendAnim: 0 },
      sunZone: { x: 74 * TILE, y: 0, w: 13 * TILE, h: GROUND_Y },
      crackedWalls: [
        { id: 'cw1', col: 72, r1: 8, r2: 11, broken: false },
        { id: 'cw2', col: 89, r1: 8, r2: 11, broken: false }
      ],
      bridge: { x: 105 * TILE, y: GROUND_Y, w: 10 * TILE, straightened: false, snapAnim: 0, wobbleAnim: 0 },
      grindstone: { x: 132 * TILE, y: GROUND_Y - 48, w: 54, h: 48, angle: 0, forgeAnim: 0 },
      thornGates: [
        { id: 'tg_main', col: 139, r1: 9, r2: 11, cut: false },
        { id: 'tg_secret', col: 139, r1: 5, r2: 7, cut: false }
      ],
      mirror: { x: 146 * TILE, y: GROUND_Y - 82, w: 52, h: 82 },
      goalFlag: { x: 151.5 * TILE, y: GROUND_Y - 114, w: 46, h: 114 }
    },

    slips: [
      { id: 1, x: 14.3 * TILE, y: 6.4 * TILE, shard: '君子博學', collected: false },
      { id: 2, x: 81.2 * TILE, y: 5.9 * TILE, shard: '而日參省乎己，', collected: false },
      { id: 3, x: 141.6 * TILE, y: 6.3 * TILE, shard: '則知明', collected: false }
    ],

    particles: [],
    floatTexts: [],

    isSolidTileExtra(c, r) {
      if (this.props.lavaPit.frozen && r === 12 && c >= 44 && c <= 51) return true;
      if (this.props.bridge.straightened && r === 12 && c >= 105 && c <= 114) return true;
      for (const cw of this.props.crackedWalls) if (!cw.broken && c === cw.col && r >= cw.r1 && r <= cw.r2) return true;
      for (const tg of this.props.thornGates) if (!tg.cut && c === tg.col && r >= tg.r1 && r <= tg.r2) return true;
      return false;
    },

    onHorizontalTileHit(col, row, p) {
      return checkWorld1WheelSmash(col, row, p);
    },

    onHorizontalWallStop(col, _row, p) {
      if (col === 22 && !p.hasIndigoCape) {
        addFloatText(p.x, p.y - 20, '差少少！拎藍草跳入大染缸試下！', '#1E3A8A');
      }
    },

    onTeacherTeleport(zoneNum) {
      if (zoneNum >= 2) this.player.hasIndigoCape = true;
      if (zoneNum >= 4) this.player.hasWheelForm = true;
    },

    updateLevel(dt) {
      const p = this.player;
      if (p.wheelCooldown > 0) p.wheelCooldown = Math.max(0, p.wheelCooldown - dt);
      if (p.slashTimer > 0) p.slashTimer = Math.max(0, p.slashTimer - dt);
      if (this.mirrorGlowTimer > 0) this.mirrorGlowTimer = Math.max(0, this.mirrorGlowTimer - dt);
      if (this.props.bridge.snapAnim > 0) this.props.bridge.snapAnim = Math.max(0, this.props.bridge.snapAnim - dt);
      if (this.props.bridge.wobbleAnim > 0) this.props.bridge.wobbleAnim = Math.max(0, this.props.bridge.wobbleAnim - dt);

      // 推進五段質變水墨動畫計時器
      if (this.props.dyeVat.dyeAnim > 0) this.props.dyeVat.dyeAnim += dt;
      if (this.props.frostCave.freezeAnim > 0) this.props.frostCave.freezeAnim += dt;
      if (this.props.lavaPit.iceWaveAnim > 0) this.props.lavaPit.iceWaveAnim += dt;
      if (this.props.firePit.bendAnim > 0) this.props.firePit.bendAnim += dt;
      if (this.props.grindstone.forgeAnim > 0) this.props.grindstone.forgeAnim += dt;

      this.props.grindstone.angle += dt * (p.grindProgress > 0 ? 14.0 : 4.8);

      handleWorld1Interactions(dt);
      updateWorld1ZoneTracking();
    },

    renderLevelBackdrop() {
      drawWorld1SunZoneBackdrop();
      drawWorld1ZoneSignposts();
    },

    renderLevelProps() {
      drawWorld1Props();
      drawWorld1PedestalsAndSlips();
    }
  };
}

function checkWorld1WheelSmash(col, row, p) {
  if (p.wheelDashTimer <= 0) return false;
  for (const cw of game.props.crackedWalls) {
    if (!cw.broken && col === cw.col && row >= cw.r1 && row <= cw.r2) {
      cw.broken = true;
      sfx.smash();
      game.shakeTimer = 0.25;
      spawnParticles(col * TILE + 20, 10 * TILE, '#78716C', 30, 270, 480, 7);
      spawnParticles(col * TILE + 20, 10 * TILE, '#EA580C', 16, 220, 300, 5);
      if (cw.id === 'cw1') addFloatText(col * TILE, 8.6 * TILE, '轟！車輪撞爆石牆！前方進入烈日暴曬區！', '#C2410C', 2.6, true);
      else if (cw.id === 'cw2') {
        addFloatText(col * TILE, 8.6 * TILE, '雖有槁暴，不復挺者！衝破第二道石牆！', '#B45309', 2.8, true);
        unlockMetaphor(3);
        if (typeof scheduleZoneMicroTrial === 'function') scheduleZoneMicroTrial('w1_wheel_sun', 2.0);
      }
      return true;
    }
  }
  return false;
}

function triggerWorld1Mirror(isAuto) {
  const mr = game.props.mirror;
  const firstTime = !game.mirrorBlessed;
  game.mirrorBlessed = true;
  game.mirrorGlowTimer = 2.2;
  sfx.unlock();
  spawnParticles(mr.x + 26, mr.y + 32, '#F59E0B', 34, 210, 90, 5.5);
  spawnParticles(mr.x + 26, mr.y + 32, '#FEF08A', 20, 170, 60, 4.5);
  addFloatText(mr.x + 26, mr.y - 30, '✨ 日參省乎己，則知明而行無過矣！', '#B45309', 3.2, true);
  if (firstTime || !isAuto) {
    showToast('✨ 參省之鏡・照見本心', '「君子博學而日參省乎己，則知明而行無過矣！」——快向右行衝向通關紅旗！');
  }
}

function handleWorld1Interactions(dt) {
  const p = game.player;
  const props = game.props;
  let actionLabel = '互動';

  // 金竹簡收集
  for (const slip of game.slips) {
    if (!slip.collected && Math.hypot((p.x + p.w / 2) - slip.x, (p.y + p.h / 2) - slip.y) < 36) {
      slip.collected = true;
      sfx.slip();
      spawnParticles(slip.x, slip.y, '#F59E0B', 26, 190, 120, 5.5);
      addFloatText(slip.x, slip.y - 22, slip.shard ? `🎋 拾得竹簡碎片：【${slip.shard}】` : '🎋 獲得隱藏金竹簡！', '#D97706', 2.5, true);
      const total = game.slips.filter(s => s.collected).length;
      if (total > progress.bestSlips) { progress.bestSlips = total; saveProgress(); }
      updateHudDisplay();
    }
  }

  // 1. 大染缸（「青取之於藍，而青於藍」絲綢升華動畫！）
  if (p.heldItem === 'indigo_herb' && distCenter(p, props.dyeVat) < 58) {
    p.heldItem = null; p.hasIndigoCape = true; props.dyeVat.used = true; props.dyeVat.dyeAnim = 0.01;
    p.vy = -430; p.jumpsLeft = 1;
    sfx.splash();
    spawnParticles(props.dyeVat.x + 38, props.dyeVat.y, '#1E3A8A', 36, 250, 340, 6);
    spawnParticles(props.dyeVat.x + 38, props.dyeVat.y, '#60A5FA', 22, 220, 240, 5);
    addFloatText(props.dyeVat.x + 38, props.dyeVat.y - 36, '青出於藍，而青於藍！解鎖【靛青披風】二段跳！', '#1E3A8A', 2.8, true);
    unlockMetaphor(1);
    updateHudDisplay();
  }

  // 2. 寒風洞（「冰，水為之，而寒於水」暴雪凝冰動畫！）
  if (p.heldItem === 'water_bucket' && p.x + p.w > props.frostCave.x + 15 && p.x < props.frostCave.x + props.frostCave.w - 15 && p.y + p.h > props.frostCave.y) {
    p.heldItem = 'ice_block';
    props.frostCave.freezeAnim = 0.01;
    sfx.freeze();
    spawnParticles(p.x + p.w / 2, p.y + 10, '#38BDF8', 32, 210, 120, 6);
    spawnParticles(p.x + p.w / 2, p.y + 10, '#E0F2FE', 20, 180, 90, 4.5);
    addFloatText(p.x + p.w / 2, p.y - 26, '❄️ 冰，水為之，而寒於水！凍成【極寒冰塊】！', '#0284C7', 2.7, true);
    unlockMetaphor(2);
    updateHudDisplay();
  }

  // 熔岩安全反彈
  if (!props.lavaPit.frozen && p.x + p.w > props.lavaPit.x + 6 && p.x < props.lavaPit.x + props.lavaPit.w - 6 && p.y + p.h > GROUND_Y + 8) {
    game.mistakeCount = (game.mistakeCount || 0) + 1;
    sfx.bump();
    spawnParticles(p.x + p.w / 2, GROUND_Y + 6, '#EF4444', 18, 200, 300, 5);
    p.x = 42.3 * TILE; p.y = GROUND_Y - p.h - 6; p.vx = -80; p.vy = -260;
    addFloatText(p.x, p.y - 18, '好燙！先用極寒冰塊封住熔岩！', '#DC2626', 2.1);
  }

  // 3. 火烤坑（「木直中繩，輮以為輪，其曲中規」圓規揉曲動畫！）
  if (p.heldItem === 'straight_wood' && distCenter(p, props.firePit) < 60) {
    p.heldItem = null; p.hasWheelForm = true; props.firePit.bendAnim = 0.01;
    sfx.fireTransform();
    spawnParticles(props.firePit.x + 42, props.firePit.y, '#F97316', 36, 250, 220, 6);
    spawnParticles(props.firePit.x + 42, props.firePit.y, '#FACC15', 22, 210, 170, 5);
    addFloatText(props.firePit.x + 42, props.firePit.y - 34, '🔥 輮以為輪，其曲中規！按 E / 互動掣衝撞！', '#C2410C', 2.9, true);
    updateHudDisplay();
  }

  // 烈日暴曬區特效
  if (p.hasWheelForm && p.x > props.sunZone.x + 30 && p.x < props.sunZone.x + props.sunZone.w - 30) {
    if (Math.random() < 0.25) spawnParticles(p.x + p.w / 2, p.y, '#F59E0B', 1, 75, -35, 4);
    if (!game.sunQuoteShown) {
      game.sunQuoteShown = true;
      addFloatText(p.x + 20, p.y - 38, '☀️ 雖有槁暴，不復挺者！車輪絕不變回直木！', '#B45309', 3.2, true);
    }
  }

  // 彎曲木橋彈回
  if (!props.bridge.straightened && p.x + p.w > props.bridge.x + 8 && p.x < props.bridge.x + props.bridge.w - 8 && p.y + p.h >= GROUND_Y - 4) {
    sfx.bump(); props.bridge.wobbleAnim = 0.45;
    p.x = 103.2 * TILE; p.y = GROUND_Y - p.h - 4; p.vx = -110; p.vy = -260;
    addFloatText(p.x, p.y - 22, '木橋太彎行唔穩！跳上高台拎墨斗彈直佢！', '#15803D', 2.4);
  }

  if (p.y > MAP_ROWS * TILE) resetCurrentZone();

  // 參省之鏡
  const nearMirror = distCenter(p, props.mirror) < 62;
  if (!game.mirrorBlessed && distCenter(p, props.mirror) < 56) {
    triggerWorld1Mirror(true);
  }

  // 終點通關旗（必須先集齊全部金竹簡方能衝線進入試煉）
  if (!game.cleared && distCenter(p, props.goalFlag) < 54) {
    if (typeof checkAllSlipsCollectedForGoal === 'function' && !checkAllSlipsCollectedForGoal(p.x + p.w / 2, p.y)) return;
    game.cleared = true;
    sfx.victory();
    spawnParticles(props.goalFlag.x + 22, props.goalFlag.y + 32, '#F59E0B', 42, 260, 180, 6);
    spawnParticles(props.goalFlag.x + 22, props.goalFlag.y + 32, '#DC2626', 28, 240, 180, 5.5);
    setTimeout(() => openWorldClearModal(1), 650);
    return;
  }

  // 磨刀石長按磨劍（「金就礪則利」劍氣衝天動畫！）
  const nearGrind = p.heldItem === 'dull_sword' && distCenter(p, props.grindstone) < 64;
  if (nearGrind) {
    actionLabel = '按實磨劍';
    if (input.actionHeld) {
      p.grindProgress += dt * 0.95;
      if (Math.random() < 0.75) {
        sfx.grindSpark();
        spawnParticles(props.grindstone.x + 27, props.grindstone.y + 12, '#FACC15', 4, 210, 340, 4.2);
      }
      if (p.grindProgress >= 1) {
        p.grindProgress = 0; p.heldItem = 'sharp_sword'; props.grindstone.forgeAnim = 0.01;
        sfx.slash();
        game.shakeTimer = 0.16;
        spawnParticles(p.x + p.w / 2, p.y + 12, '#F59E0B', 36, 250, 180, 6);
        spawnParticles(p.x + p.w / 2, p.y + 12, '#FEF08A', 20, 200, 140, 4.5);
        addFloatText(p.x + 14, p.y - 28, '⚔️ 金就礪則利！磨成【鋒利寶劍】！', '#B45309', 2.8, true);
        unlockMetaphor(5);
        updateHudDisplay();
        if (typeof scheduleZoneMicroTrial === 'function') scheduleZoneMicroTrial('w1_rope_grind', 1.6);
      }
      setActionBtnLabel(actionLabel);
      return;
    } else if (input.actionJustPressed) {
      p.grindProgress = Math.min(1, p.grindProgress + 0.34);
    }
  } else {
    p.grindProgress = Math.max(0, p.grindProgress - dt * 0.5);
  }

  const nearPed = game.pedestals.find(ped => Math.hypot((p.x + p.w / 2) - (ped.x + 18), (p.y + p.h / 2) - (ped.y + 18)) < 56 && p.heldItem !== ped.item);
  const nearLava = !props.lavaPit.frozen && p.x > 41.5 * TILE && p.x < 45 * TILE && (p.heldItem === 'water_bucket' || p.heldItem === 'ice_block');
  const nearBridge = !props.bridge.straightened && p.x > 101 * TILE && p.x < 106 * TILE && p.heldItem === 'ink_line';

  if (nearLava) actionLabel = p.heldItem === 'ice_block' ? '冰封熔岩' : '倒入熔岩';
  else if (nearBridge) actionLabel = '彈墨線！';
  else if (nearMirror) actionLabel = '照鏡參省';
  else if (nearPed && !(p.heldItem === 'sharp_sword' && nearPed.item === 'dull_sword')) actionLabel = `執${nearPed.label}`;
  else if (p.heldItem === 'sharp_sword' || p.heldItem === 'dull_sword') actionLabel = '揮劍斬擊';
  else if (p.hasWheelForm) actionLabel = '車輪衝刺';
  setActionBtnLabel(actionLabel);

  if (!input.actionJustPressed) return;

  if (nearLava) {
    if (p.heldItem === 'water_bucket') {
      p.heldItem = null; sfx.bump();
      spawnParticles(44.5 * TILE, GROUND_Y, '#E5E7EB', 22, 160, -90, 7.5);
      addFloatText(44 * TILE, GROUND_Y - 38, '水未夠寒，一倒就蒸發咗！帶去寒風洞凍冰！', '#0369A1', 2.6);
      updateHudDisplay(); return;
    }
    if (p.heldItem === 'ice_block') {
      p.heldItem = null; props.lavaPit.frozen = true; props.lavaPit.iceWaveAnim = 0.01; sfx.freeze();
      for (let cx = 44; cx <= 51; cx++) spawnParticles(cx * TILE + 20, GROUND_Y, '#7DD3FC', 11, 160, 100, 5.5);
      addFloatText(47.5 * TILE, GROUND_Y - 40, '❄️ 冰寒於水！熔岩瞬間凝成極寒冰橋！', '#0284C7', 2.7, true);
      updateHudDisplay();
      if (typeof scheduleZoneMicroTrial === 'function') scheduleZoneMicroTrial('w1_dye_ice', 2.0);
      return;
    }
  }

  if (nearBridge) {
    p.heldItem = null; props.bridge.straightened = true; props.bridge.snapAnim = 0.95;
    sfx.inkSnap(); game.shakeTimer = 0.16;
    for (let cx = 105; cx <= 114; cx++) spawnParticles(cx * TILE + 20, GROUND_Y, '#1C1917', 7, 140, 240, 4.5);
    addFloatText(109.5 * TILE, GROUND_Y - 42, '啪！墨線一彈，木受繩則直！', '#1C1917', 2.6, true);
    unlockMetaphor(4);
    updateHudDisplay(); return;
  }

  if (nearMirror) {
    triggerWorld1Mirror(false);
    return;
  }

  if (nearPed && !(p.heldItem === 'sharp_sword' && nearPed.item === 'dull_sword')) {
    p.heldItem = nearPed.item; sfx.pickup();
    spawnParticles(nearPed.x + 18, nearPed.y + 18, '#F59E0B', 12, 120, 100, 4.5);
    addFloatText(p.x + 15, p.y - 22, `執起 ${WORLD1_ITEM_LABELS[nearPed.item]}`, '#1C1917', 1.5);
    updateHudDisplay(); return;
  }

  if (p.heldItem === 'straight_wood') {
    const nearWall = props.crackedWalls.find(cw => !cw.broken && Math.abs((p.x + p.w / 2) - (cw.col * TILE + 20)) < 70);
    if (nearWall) {
      sfx.bump(); spawnParticles(nearWall.col * TILE, p.y + 12, '#A8A29E', 10, 120, 200, 4.5);
      addFloatText(p.x, p.y - 24, '直木未夠力！帶去火烤坑烤成車輪！', '#C2410C', 2.4);
      return;
    }
  }

  if (p.heldItem === 'dull_sword' || p.heldItem === 'sharp_sword') {
    p.slashTimer = 0.24; sfx.slash();
    const rx = p.x + p.w / 2 + p.facing * 34;
    const ry = p.y + p.h / 2;
    for (const tg of props.thornGates) {
      if (tg.cut) continue;
      const gx = tg.col * TILE + 20, gt = tg.r1 * TILE, gb = (tg.r2 + 1) * TILE;
      if (Math.abs(rx - gx) < 54 && ry >= gt - 24 && ry <= gb + 24) {
        if (p.heldItem === 'dull_sword') {
          sfx.bump(); spawnParticles(gx, ry, '#9CA3AF', 10, 150, 260, 4.5);
          addFloatText(p.x, p.y - 26, '劍太鈍劈唔斷！貼埋磨刀石按實磨利佢！', '#DC2626', 2.6);
        } else {
          tg.cut = true; sfx.smash(); game.shakeTimer = 0.18;
          spawnParticles(gx, (gt + gb) / 2, '#15803D', 26, 230, 320, 6);
          spawnParticles(gx, (gt + gb) / 2, '#DC2626', 12, 190, 260, 4.5);
          addFloatText(gx, gt - 14, tg.id === 'tg_secret' ? '一刀斬開密室荊棘！' : '一刀劈開荊棘大門！', '#15803D', 2.2, true);
        }
      }
    }
    return;
  }

  if (p.hasWheelForm && p.wheelCooldown <= 0) {
    p.wheelDashTimer = 0.36; p.wheelCooldown = 0.45;
    sfx.wheelDash();
    spawnParticles(p.x + p.w / 2, p.y + p.h / 2, '#EA580C', 16, 160, 160, 5);
  }
}

function updateWorld1ZoneTracking() {
  const px = game.player.x;
  let z = 1;
  for (const info of WORLD1_ZONES) if (px >= info.xStart) z = info.id;
  if (z !== game.currentZone) { game.currentZone = z; updateHudDisplay(); }
}

function drawWorld1SunZoneBackdrop() {
  const sz = game.props.sunZone;
  const sx = sz.x + sz.w * 0.5;
  const sy = 210;

  const beam = ctx.createLinearGradient(sx, sy, sx, GROUND_Y);
  beam.addColorStop(0, 'rgba(245, 158, 11, 0.3)');
  beam.addColorStop(1, 'rgba(251, 146, 60, 0.04)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(sz.x + 20, 120);
  ctx.lineTo(sz.x + sz.w - 20, 120);
  ctx.lineTo(sz.x + sz.w + 20, GROUND_Y);
  ctx.lineTo(sz.x - 20, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(game.time * 0.4);
  ctx.strokeStyle = 'rgba(217, 119, 6, 0.55)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 12; i++) {
    ctx.rotate((Math.PI * 2) / 12);
    ctx.beginPath();
    ctx.moveTo(36, 0);
    ctx.lineTo(54 + Math.sin(game.time * 5 + i) * 5, 0);
    ctx.stroke();
  }
  ctx.restore();

  const sg = ctx.createRadialGradient(sx - 6, sy - 6, 4, sx, sy, 32);
  sg.addColorStop(0, '#FEF08A');
  sg.addColorStop(0.6, '#F59E0B');
  sg.addColorStop(1, '#EA580C');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(sx, sy, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9A3412';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 251, 235, 0.9)';
  roundRect(ctx, sx - 44, sy + 42, 88, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#9A3412';
  ctx.font = 'bold 13px "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.fillText('☀️ 烈日區', sx, sy + 59);

  // 如果車輪正在烈日下疾馳，繪製「雖有槁暴，不復挺者」金色護盾光圈！
  const p = game.player;
  if (p.hasWheelForm && p.x > sz.x + 20 && p.x < sz.x + sz.w - 20) {
    ctx.save();
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.75)';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    ctx.lineDashOffset = -game.time * 40;
    ctx.beginPath();
    ctx.arc(p.x + p.w / 2, p.y + p.h / 2, 26 + Math.sin(game.time * 10) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawWorld1ZoneSignposts() {
  const signs = [
    { x: 5 * TILE, title: '一・染坊高台', sub: '青出於藍' },
    { x: 29 * TILE, title: '二・寒風熔岩', sub: '冰寒於水' },
    { x: 58 * TILE, title: '三・輮木火坑', sub: '輮以為輪' },
    { x: 96 * TILE, title: '四・墨斗斷橋', sub: '木受繩則直' },
    { x: 123.5 * TILE, title: '五・礪石參省', sub: '金就礪則利' }
  ];
  for (const s of signs) {
    const y = GROUND_Y;
    ctx.fillStyle = '#5C270D';
    ctx.fillRect(s.x - 42, y - 78, 7, 78);
    ctx.fillRect(s.x + 35, y - 78, 7, 78);
    ctx.fillStyle = '#292524';
    ctx.beginPath();
    ctx.moveTo(s.x - 62, y - 92);
    ctx.quadraticCurveTo(s.x, y - 108, s.x + 62, y - 92);
    ctx.lineTo(s.x + 54, y - 84);
    ctx.lineTo(s.x - 54, y - 84);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFBEB';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2.5;
    roundRect(ctx, s.x - 52, y - 88, 104, 40, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 12px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.title, s.x, y - 70);
    ctx.fillStyle = '#B91C1C';
    ctx.font = 'bold 11px "Noto Sans TC", sans-serif';
    ctx.fillText(s.sub, s.x, y - 54);
  }
}

function drawWorld1Props() {
  const props = game.props;

  // =======================================================================
  // 1. 大染缸 + 「青取之於藍，而青於藍」靛青絲帶升華與水墨印章動畫
  // =======================================================================
  const dv = props.dyeVat;
  const dcx = dv.x + 38;
  const dvGlow = ctx.createRadialGradient(dcx, dv.y, 4, dcx, dv.y, 52);
  dvGlow.addColorStop(0, 'rgba(37, 99, 235, 0.42)');
  dvGlow.addColorStop(1, 'rgba(37, 99, 235, 0)');
  ctx.fillStyle = dvGlow;
  ctx.beginPath(); ctx.arc(dcx, dv.y, 52, 0, Math.PI * 2); ctx.fill();

  if (dv.used) {
    const dtAnim = dv.dyeAnim || 2.0;
    const grow = Math.min(1, dtAnim / 1.0);
    ctx.save();
    // 雙道靛青絲綢波紋盤旋升空
    for (let s = 0; s < 2; s++) {
      ctx.strokeStyle = s === 0 ? 'rgba(30, 58, 138, 0.55)' : 'rgba(59, 130, 246, 0.55)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let h = 0; h <= 130 * grow; h += 8) {
        const sx = dcx + Math.sin(game.time * 5 + h * 0.06 + s * Math.PI) * (24 * (1 - h / 160));
        const sy = dv.y - h;
        if (h === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = grow;
    ctx.fillStyle = '#1E3A8A';
    ctx.font = 'bold 13.5px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('🎨 青取之於藍，而青於藍！', dcx, dv.y - 142);
    ctx.restore();
  }

  ctx.fillStyle = '#1E3A8A';
  roundRect(ctx, dv.x + 5, dv.y - 7, dv.w - 10, 16, 8); ctx.fill();
  ctx.fillStyle = '#60A5FA';
  const b1 = Math.sin(game.time * 5.2) * 4;
  ctx.beginPath();
  ctx.arc(dv.x + 22, dv.y - 5 + b1, 4.5, 0, Math.PI * 2);
  ctx.arc(dv.x + 52, dv.y - 7 - b1, 5.5, 0, Math.PI * 2);
  ctx.fill();
  const potG = ctx.createLinearGradient(dv.x, dv.y, dv.x + dv.w, dv.y);
  potG.addColorStop(0, '#5C270D'); potG.addColorStop(0.5, '#9A3412'); potG.addColorStop(1, '#451A03');
  ctx.fillStyle = potG; ctx.strokeStyle = '#292524'; ctx.lineWidth = 2.5;
  roundRect(ctx, dv.x, dv.y, dv.w, dv.h, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FEF3C7'; ctx.font = 'bold 13px "Noto Serif TC", serif'; ctx.textAlign = 'center';
  ctx.fillText('大染缸', dv.x + dv.w / 2, dv.y + 26);

  // =======================================================================
  // 2. 寒風洞 + 暴雪凝冰動畫
  // =======================================================================
  const fc = props.frostCave;
  const fGrad = ctx.createRadialGradient(fc.x + fc.w / 2, fc.y + fc.h, 10, fc.x + fc.w / 2, fc.y + fc.h, 76);
  fGrad.addColorStop(0, 'rgba(125, 211, 252, 0.7)');
  fGrad.addColorStop(1, 'rgba(186, 230, 253, 0.18)');
  ctx.fillStyle = fGrad; ctx.strokeStyle = '#0284C7'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(fc.x + fc.w / 2, fc.y + fc.h, fc.w / 2, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#E0F2FE';
  [28, 52, 78, 96].forEach((ox, idx) => {
    ctx.beginPath();
    ctx.moveTo(fc.x + ox - 5, fc.y + 34 + (idx % 2) * 6);
    ctx.lineTo(fc.x + ox + 5, fc.y + 34 + (idx % 2) * 6);
    ctx.lineTo(fc.x + ox, fc.y + 52 + (idx % 2) * 8);
    ctx.fill();
  });
  ctx.strokeStyle = 'rgba(2, 132, 199, 0.75)'; ctx.lineWidth = 2.2;
  for (let i = 0; i < 3; i++) {
    const wy = fc.y + 52 + i * 16;
    const wx = fc.x + 18 + ((game.time * 75 + i * 32) % 80);
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 24, wy); ctx.stroke();
  }
  ctx.fillStyle = '#0369A1'; ctx.font = 'bold 14px "Noto Serif TC", serif';
  ctx.fillText('❄️ 寒風洞', fc.x + fc.w / 2, fc.y + 24);

  // =======================================================================
  // 3. 熔岩坑 / 極寒冰橋（「冰，水為之，而寒於水」霜花波紋凍結動畫！）
  // =======================================================================
  const lp = props.lavaPit;
  if (!lp.frozen) {
    const lg = ctx.createLinearGradient(lp.x, lp.y, lp.x, lp.y + lp.h);
    lg.addColorStop(0, '#EF4444'); lg.addColorStop(0.5, '#DC2626'); lg.addColorStop(1, '#7F1D1D');
    ctx.fillStyle = lg;
    ctx.fillRect(lp.x, lp.y + 6, lp.w, lp.h);
    for (let i = 0; i < 8; i++) {
      const bx = lp.x + i * TILE + 20;
      const by = lp.y + 9 + Math.sin(game.time * 6 + i) * 3;
      ctx.fillStyle = i % 2 === 0 ? '#FB923C' : '#FDE047';
      ctx.beginPath(); ctx.ellipse(bx, by, 18, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#FEF2F2'; ctx.font = 'bold 13px "Noto Serif TC", serif';
    ctx.fillText('🔥 熔岩坑', lp.x + lp.w / 2, lp.y + 36);
  } else {
    const it = lp.iceWaveAnim || 2.0;
    const freezeProg = Math.min(1, it / 0.85); // 0.85秒內冰霜波紋由左至右橫掃凍結整條橋！
    const frozenW = lp.w * freezeProg;

    // 尚未凍完嘅右半邊仍閃紅光
    if (freezeProg < 1) {
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(lp.x + frozenW, lp.y + 6, lp.w - frozenW, lp.h);
    }

    const ig = ctx.createLinearGradient(lp.x, lp.y, lp.x, lp.y + TILE);
    ig.addColorStop(0, '#BAE6FD'); ig.addColorStop(1, '#38BDF8');
    ctx.fillStyle = ig; ctx.strokeStyle = '#0284C7'; ctx.lineWidth = 2.5;
    roundRect(ctx, lp.x, lp.y, frozenW, TILE, 7); ctx.fill(); ctx.stroke();
    if (frozenW > 24) {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fillRect(lp.x + 10, lp.y + 5, frozenW - 20, 6);
    }

    // 冰橋上方漂浮白色寒氣霧靄與雪星
    ctx.save();
    for (let k = 0; k < 5; k++) {
      const mx = lp.x + 28 + k * 64;
      const my = lp.y - 12 - ((game.time * 26 + k * 14) % 26);
      ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
      ctx.beginPath();
      ctx.arc(mx, my, 8 + Math.sin(game.time * 3 + k) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#0369A1';
    ctx.font = 'bold 13.5px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('❄️ 冰，水為之，而寒於水！', lp.x + lp.w / 2, lp.y - 44);
    ctx.restore();

    ctx.fillStyle = '#0C4A6E'; ctx.font = 'bold 13px "Noto Serif TC", serif';
    ctx.fillText('❄️ 極寒冰橋', lp.x + lp.w / 2, lp.y + 27);
  }

  // =======================================================================
  // 4. 火烤坑（輮）+ 「木直中繩，輮以為輪，其曲中規」圓規幾何光環動畫！
  // =======================================================================
  const fp = props.firePit;
  const fcx = fp.x + 42;
  const fireGlow = ctx.createRadialGradient(fcx, fp.y, 4, fcx, fp.y, 62);
  fireGlow.addColorStop(0, 'rgba(249, 115, 22, 0.48)');
  fireGlow.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = fireGlow;
  ctx.beginPath(); ctx.arc(fcx, fp.y, 62, 0, Math.PI * 2); ctx.fill();

  if (fp.bendAnim > 0) {
    const bt = fp.bendAnim;
    const prog = Math.min(1, bt / 1.0);
    ctx.save();
    ctx.translate(fcx, fp.y - 68);
    // 外圈「規（金色圓規光環）」隨時間旋轉畫圓
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.78)';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 5]);
    ctx.lineDashOffset = -game.time * 30;
    ctx.beginPath();
    ctx.arc(0, 0, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog);
    ctx.stroke();
    ctx.setLineDash([]);

    // 內圈木條由直彎曲成圓輪動畫
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog);
    ctx.stroke();

    ctx.globalAlpha = prog;
    ctx.fillStyle = '#B45309';
    ctx.font = 'bold 13.5px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('☸️ 輮以為輪，其曲中規！', 0, -42);
    ctx.restore();
  }

  ctx.fillStyle = '#3F3A36'; ctx.strokeStyle = '#1C1917'; ctx.lineWidth = 2.5;
  roundRect(ctx, fp.x, fp.y + 12, fp.w, 16, 6); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const fx = fp.x + 12 + i * 15;
    const fh = 24 + Math.sin(game.time * 13 + i * 1.6) * 8;
    ctx.fillStyle = i % 2 === 0 ? '#EA580C' : '#FACC15';
    ctx.beginPath();
    ctx.moveTo(fx - 9, fp.y + 14);
    ctx.quadraticCurveTo(fx, fp.y + 14 - fh, fx + 9, fp.y + 14);
    ctx.fill();
  }
  ctx.fillStyle = '#9A3412'; ctx.font = 'bold 13px "Noto Serif TC", serif';
  ctx.fillText('🔥 火烤坑', fp.x + fp.w / 2, fp.y - 20);

  // 5. 裂紋石牆
  for (const cw of props.crackedWalls) {
    if (cw.broken) continue;
    const x = cw.col * TILE, y = cw.r1 * TILE, h = (cw.r2 - cw.r1 + 1) * TILE;
    const cg = ctx.createLinearGradient(x, y, x + TILE, y);
    cg.addColorStop(0, '#8C857B'); cg.addColorStop(1, '#57534E');
    ctx.fillStyle = cg; ctx.strokeStyle = '#292524'; ctx.lineWidth = 2.5;
    ctx.fillRect(x, y, TILE, h); ctx.strokeRect(x, y, TILE, h);
    ctx.strokeStyle = '#1C1917'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 8, y + 10); ctx.lineTo(x + 26, y + 48); ctx.lineTo(x + 11, y + 92); ctx.lineTo(x + 31, y + 138); ctx.stroke();
    ctx.fillStyle = '#FEF3C7'; ctx.font = 'bold 12px "Noto Serif TC", serif';
    ctx.fillText('裂石', x + 20, y + h / 2);
  }

  // =======================================================================
  // 6. 彎曲木橋 / 墨線直橋（「木受繩則直」墨弦彈射震顫動畫！）
  // =======================================================================
  const br = props.bridge;
  ctx.fillStyle = '#5C270D';
  ctx.fillRect(br.x - 10, br.y - 26, 10, 30);
  ctx.fillRect(br.x + br.w, br.y - 26, 10, 30);
  if (!br.straightened) {
    const wob = br.wobbleAnim > 0 ? Math.sin(game.time * 48) * 7 : 0;
    ctx.strokeStyle = '#78350F'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(br.x, br.y + 4);
    for (let sx = 0; sx <= br.w; sx += 16) ctx.lineTo(br.x + sx, br.y + 6 + Math.sin(sx * 0.045) * 14 + wob);
    ctx.stroke();
    ctx.fillStyle = '#92400E'; ctx.font = 'bold 13px "Noto Serif TC", serif';
    ctx.fillText('彎曲木橋', br.x + br.w / 2, br.y + 40);
  } else {
    const snapWave = br.snapAnim > 0 ? Math.sin(game.time * 55) * 14 * (br.snapAnim / 0.95) : 0;
    const bg = ctx.createLinearGradient(br.x, br.y, br.x, br.y + 18);
    bg.addColorStop(0, '#D97706'); bg.addColorStop(1, '#92400E');
    ctx.fillStyle = bg; ctx.strokeStyle = '#451A03'; ctx.lineWidth = 2.5;
    roundRect(ctx, br.x, br.y, br.w, 18, 5); ctx.fill(); ctx.stroke();

    // 烏金墨弦橫空震顫動畫
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = br.snapAnim > 0 ? 4.5 : 2;
    ctx.setLineDash([8, 4]);
    ctx.beginPath();
    ctx.moveTo(br.x, br.y + 9);
    ctx.quadraticCurveTo(br.x + br.w / 2, br.y + 9 - snapWave, br.x + br.w, br.y + 9);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#1C1917'; ctx.font = 'bold 13px "Noto Serif TC", serif';
    ctx.fillText('墨線直橋', br.x + br.w / 2, br.y + 38);
  }

  // =======================================================================
  // 7. 旋轉磨刀石（「金就礪則利」劍氣沖天光環動畫！）
  // =======================================================================
  const gs = props.grindstone;
  const gcx = gs.x + gs.w / 2, gcy = gs.y + 20;

  if (gs.forgeAnim > 0) {
    const ft = gs.forgeAnim;
    const rise = Math.min(1, ft / 0.9);
    ctx.save();
    // 金色劍氣光柱沖天
    const swordBeam = ctx.createLinearGradient(gcx, gcy, gcx, gcy - 170 * rise);
    swordBeam.addColorStop(0, 'rgba(250, 204, 21, 0.58)');
    swordBeam.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = swordBeam;
    ctx.fillRect(gcx - 16, gcy - 170 * rise, 32, 170 * rise);

    ctx.globalAlpha = rise;
    ctx.fillStyle = '#B45309';
    ctx.font = 'bold 13.5px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚔️ 金就礪則利！', gcx, gs.y - 54);
    ctx.restore();
  }

  ctx.fillStyle = '#78350F';
  ctx.fillRect(gs.x + 8, gs.y + 20, 8, 28);
  ctx.fillRect(gs.x + gs.w - 16, gs.y + 20, 8, 28);
  ctx.save();
  ctx.translate(gcx, gcy);
  ctx.rotate(gs.angle);
  ctx.fillStyle = '#D6D3D1'; ctx.strokeStyle = '#44403C'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#57534E'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-15, 0); ctx.lineTo(15, 0); ctx.moveTo(0, -15); ctx.lineTo(0, 15); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#44403C'; ctx.font = 'bold 13px "Noto Serif TC", serif';
  ctx.fillText('磨刀石', gcx, gs.y - 12);

  if (game.player.grindProgress > 0) {
    ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(gcx, gcy, 29, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * game.player.grindProgress);
    ctx.stroke();
  }

  // 8. 荊棘大門
  for (const tg of props.thornGates) {
    if (tg.cut) continue;
    const x = tg.col * TILE, y = tg.r1 * TILE, h = (tg.r2 - tg.r1 + 1) * TILE;
    ctx.fillStyle = '#14532D';
    roundRect(ctx, x + 3, y, TILE - 6, h, 4); ctx.fill();
    ctx.strokeStyle = '#052E16'; ctx.lineWidth = 3;
    for (let ty = y + 8; ty < y + h; ty += 16) {
      ctx.beginPath(); ctx.moveTo(x + 2, ty); ctx.lineTo(x + TILE - 2, ty + 10); ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath(); ctx.arc(x + 12 + (ty % 16), ty + 4, 3.2, 0, Math.PI * 2); ctx.fill();
    }
  }

  // =======================================================================
  // 9. 參省之鏡（照鏡後綻放「知明而行無過」金色聖明光柱！）
  // =======================================================================
  const mr = props.mirror;
  const mcx = mr.x + 26, mcy = mr.y + 32;
  if (game.mirrorBlessed) {
    ctx.save();
    const beamGrad = ctx.createLinearGradient(mcx, GROUND_Y, mcx, GROUND_Y - 250);
    beamGrad.addColorStop(0, 'rgba(250, 204, 21, 0.42)');
    beamGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(mcx - 26, GROUND_Y - 250, 52, 250);
    ctx.restore();
  }

  const glowRadius = game.mirrorGlowTimer > 0 ? 58 + Math.sin(game.time * 14) * 6 : 46;
  const mGlow = ctx.createRadialGradient(mcx, mcy, 6, mcx, mcy, glowRadius);
  mGlow.addColorStop(0, game.mirrorBlessed ? 'rgba(250, 204, 21, 0.68)' : 'rgba(186, 230, 253, 0.5)');
  mGlow.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = mGlow;
  ctx.beginPath(); ctx.arc(mcx, mcy, glowRadius, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#78350F';
  ctx.fillRect(mr.x + 11, mr.y + 56, 30, 26);

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(mcx, mcy, 20, 28, 0, 0, Math.PI * 2);
  ctx.fillStyle = game.mirrorBlessed ? '#FEF08A' : '#E0F2FE';
  ctx.fill();
  ctx.clip();

  const sheenOffset = ((game.time * 28) % 80) - 40;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.moveTo(mcx - 24 + sheenOffset, mcy - 30);
  ctx.lineTo(mcx - 10 + sheenOffset, mcy - 30);
  ctx.lineTo(mcx - 30 + sheenOffset, mcy + 30);
  ctx.lineTo(mcx - 44 + sheenOffset, mcy + 30);
  ctx.closePath();
  ctx.fill();

  const mirrorDist = distCenter(game.player, mr);
  if (mirrorDist < 90) {
    ctx.globalAlpha = Math.max(0.25, Math.min(0.85, 1 - mirrorDist / 110));
    ctx.fillStyle = '#FFFBEB';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(mcx, mcy + 2, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = game.player.hasIndigoCape ? '#1E3A8A' : '#334155';
    roundRect(ctx, mcx - 8, mcy - 12, 16, 6, 2); ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath(); ctx.arc(mcx - 3, mcy + 1, 1.5, 0, Math.PI * 2); ctx.arc(mcx + 3, mcy + 1, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  ctx.strokeStyle = game.mirrorBlessed ? '#D97706' : '#B45309';
  ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.ellipse(mcx, mcy, 20, 28, 0, 0, Math.PI * 2); ctx.stroke();

  ctx.fillStyle = '#92400E';
  ctx.font = 'bold 13px "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.fillText(game.mirrorBlessed ? '✨ 參省之鏡' : '參省之鏡', mcx, mr.y - 8);

  if (mirrorDist < 74) {
    const promptTxt = game.mirrorBlessed ? '[E/Z] 再照參省之鏡' : '[E/Z] 照鏡參省';
    ctx.font = 'bold 11.5px "Noto Sans TC", sans-serif';
    const pw = ctx.measureText(promptTxt).width + 16;
    ctx.fillStyle = 'rgba(28, 25, 23, 0.85)';
    roundRect(ctx, mcx - pw / 2, mr.y - 38, pw, 20, 10);
    ctx.fill();
    ctx.fillStyle = '#FDE68A';
    ctx.fillText(promptTxt, mcx, mr.y - 24);
  }

  // 10. 通關紅旗
  const gf = props.goalFlag;
  ctx.fillStyle = '#78350F'; ctx.fillRect(gf.x + 6, gf.y, 7, gf.h);
  ctx.fillStyle = '#F59E0B'; ctx.beginPath(); ctx.arc(gf.x + 9.5, gf.y, 7, 0, Math.PI * 2); ctx.fill();
  const wave = Math.sin(game.time * 5.5) * 4.5;
  ctx.fillStyle = '#B91C1C';
  ctx.beginPath();
  ctx.moveTo(gf.x + 13, gf.y + 8);
  ctx.lineTo(gf.x + 76, gf.y + 20 + wave);
  ctx.lineTo(gf.x + 13, gf.y + 48);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FEF3C7'; ctx.font = 'bold 14px "Noto Serif TC", serif';
  ctx.fillText('學無止境', gf.x + 38, gf.y + 32 + wave * 0.4);
}

function drawWorld1PedestalsAndSlips() {
  for (const ped of game.pedestals) {
    const pg = ctx.createRadialGradient(ped.x + 18, ped.y + 8, 2, ped.x + 18, ped.y + 8, 26);
    pg.addColorStop(0, 'rgba(245, 158, 11, 0.28)');
    pg.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(ped.x + 18, ped.y + 8, 26, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#E7E5E4'; ctx.strokeStyle = '#57534E'; ctx.lineWidth = 2;
    roundRect(ctx, ped.x, ped.y + 22, 36, 14, 4); ctx.fill(); ctx.stroke();

    const bob = Math.sin(game.time * 4 + ped.x) * 4;
    drawItemIcon(ped.item, ped.x + 18, ped.y + 5 + bob);

    ctx.fillStyle = '#1C1917'; ctx.font = 'bold 12px "Noto Sans TC", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(ped.label, ped.x + 18, ped.y - 16);
  }

  for (const slip of game.slips) {
    if (slip.collected) continue;
    const bob = Math.sin(game.time * 3.5 + slip.id) * 5;
    ctx.save();
    ctx.translate(slip.x, slip.y + bob);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.3)';
    ctx.beginPath(); ctx.arc(0, 0, 23 + Math.sin(game.time * 6) * 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F59E0B'; ctx.strokeStyle = '#92400E'; ctx.lineWidth = 2.2;
    roundRect(ctx, -12, -14, 24, 28, 5); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#B45309'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-4, -13); ctx.lineTo(-4, 13); ctx.moveTo(4, -13); ctx.lineTo(4, 13); ctx.stroke();
    ctx.fillStyle = '#DC2626'; ctx.fillRect(-12, -2.5, 24, 5);
    ctx.restore();
  }
}
