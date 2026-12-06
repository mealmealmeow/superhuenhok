/**
 * =========================================================================
 * 《超級勸學》World 3：積累山海（第三段前半・積累）—— 精修無瑕版
 * 涵蓋靈物：#12 積土成山、#13 積水成淵、#14 跬步千里、#15 小流江海
 * =========================================================================
 */

const WORLD3_COLS = 152;

const WORLD3_ZONES = [
  { id: 1, name: 'Zone 1：積土成山', xStart: 0, spawnX: 3 * TILE, goal: '聖山高聳！參考【📖 原文】點樣「積土成山」登頂？' },
  { id: 2, name: 'Zone 2：積水成淵', xStart: 34 * TILE, spawnX: 36 * TILE, goal: '深淵阻路！查【📖 原文】「積水成淵」會引出咩神物？' },
  { id: 3, name: 'Zone 3：跬步千里', xStart: 70 * TILE, spawnX: 72 * TILE, goal: '千里關緊閉！點解必須踏實行滿每一步「蹞步」？' },
  { id: 4, name: 'Zone 4：小流江海', xStart: 108 * TILE, spawnX: 110 * TILE, goal: '海床乾涸！引小流匯江海，參拜「積善成德」碑' }
];

const WORLD3_ITEM_LABELS = {
  soil_basket: '🧺 一簣黃土',
  water_bucket: '🪣 清泉水桶'
};

// 獨立監聽上下鍵控制蛟龍升降（唔會被跳躍鍵衝突食走）
const w3FlyKeys = { up: false, down: false };
if (typeof window !== 'undefined' && !window._w3FlyBound) {
  window._w3FlyBound = true;
  window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowUp' || e.code === 'KeyW') w3FlyKeys.up = true;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') w3FlyKeys.down = true;
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowUp' || e.code === 'KeyW') w3FlyKeys.up = false;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') w3FlyKeys.down = false;
  });
  window.addEventListener('blur', () => {
    w3FlyKeys.up = false;
    w3FlyKeys.down = false;
  });
}

function createWorld3State() {
  const grid = Array.from({ length: MAP_ROWS }, () => new Uint8Array(WORLD3_COLS));
  const fillRect = (c1, r1, c2, r2, val = 1) => {
    for (let r = r1; r <= r2; r++) {
      for (let c = c1; c <= c2; c++) {
        if (r >= 0 && r < MAP_ROWS && c >= 0 && c < WORLD3_COLS) grid[r][c] = val;
      }
    }
  };

  // 基礎地面與左右邊界
  fillRect(0, 12, WORLD3_COLS - 1, 14, 1);
  fillRect(0, 0, 0, 14, 1);
  fillRect(WORLD3_COLS - 1, 0, WORLD3_COLS - 1, 14, 1);

  // Zone 1：聖山絕壁（第 20–24 格，第 3–11 行，高 9 格；堆 3 層停於 row 8 距山頂 5 格必跳不過，堆第 4 層升至 row 6 只高 2 格輕鬆上階再二段跳登頂！）
  fillRect(20, 3, 24, 11, 1);
  fillRect(25, 6, 27, 6, 2);   // 下山木台階 1
  fillRect(27, 9, 29, 9, 2);   // 下山木台階 2
  fillRect(14, 3, 16, 3, 2);   // 興雲層（金竹簡 #1，堆第 4 層至 row 6 後二段跳輕鬆登上）

  // Zone 2：蛟龍深淵（第 47–61 格挖空成深谷）
  fillRect(47, 12, 61, 14, 0);
  fillRect(52, 4, 56, 4, 2);   // 蛟龍騰空雲台（金竹簡 #2，按 ↑/W 駕龍直達！）

  // Zone 3 千里關門上方封頂（防止二段跳直接跨過「不積蹞步」關門）
  fillRect(103, 0, 103, 6, 1);

  // Zone 4：干涸海床（第 125–141 格）
  fillRect(125, 12, 141, 14, 0);
  fillRect(131, 9, 134, 9, 2); // 江海雲台（再調低至第 9 行，乘寶筏輕輕一跳即拎到金竹簡 #3！）

  const ambientPetals = Array.from({ length: 30 }, (_, i) => ({
    x: Math.random() * WORLD3_COLS * TILE,
    y: 80 + Math.random() * 340,
    size: 2.5 + Math.random() * 3.5,
    speed: 18 + Math.random() * 24,
    phase: Math.random() * Math.PI * 2,
    tint: i % 2 === 0 ? 'rgba(217, 119, 6, 0.28)' : 'rgba(14, 165, 233, 0.28)'
  }));

  return {
    worldId: 3,
    mapCols: WORLD3_COLS,
    zones: WORLD3_ZONES,
    itemLabels: WORLD3_ITEM_LABELS,
    grid,
    time: 0,
    cameraX: 0,
    cameraY: 120,
    shakeTimer: 0,
    currentZone: 1,
    cleared: false,
    mistakeCount: 0,
    statChecked: false,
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
      jumpsLeft: 2,
      hasIndigoCape: true,
      hasWheelForm: false,
      heldItem: null,
      wheelDashTimer: 0,
      slashTimer: 0,
      blinkTimer: 2.2,
      squashX: 1,
      squashY: 1,
      walkPhase: 0,
      capePoints: Array.from({ length: 5 }, () => ({ x: 3 * TILE, y: GROUND_Y - 20 })),
      ridingDragon: false,
      inRaft: false,
      stepDistAccum: 0,
      milesReached: 0
    },

    pedestals: [
      { id: 'ped_soil', item: 'soil_basket', x: 8.5 * TILE, y: GROUND_Y - 36, label: '一簣黃土' },
      { id: 'ped_water', item: 'water_bucket', x: 39.5 * TILE, y: GROUND_Y - 36, label: '清泉水桶' }
    ],

    props: {
      soilMound: { x: 13.5 * TILE, y: GROUND_Y - 36, w: 6.5 * TILE, h: 36, layers: 0, maxLayers: 4, summitReached: false, weatherAnim: 0 },

      abyssPool: { x: 47 * TILE, y: GROUND_Y + 6, w: 15 * TILE, h: 3 * TILE, waterLevel: 0, maxLevel: 3, dragonAwake: false, emergeAnim: 0 },
      dragonRide: { x: 47.5 * TILE, y: GROUND_Y - 26, w: 104, h: 30, startX: 47.5 * TILE, minX: 47.2 * TILE, maxX: 59.5 * TILE, minY: 2.8 * TILE, maxY: GROUND_Y - 26, phase: 0, crossed: false },

      // Zone 3：起點第 76 格 -> 「千里之巔」第 100 格，真正行到千里先開第 103 格關門！
      roadStart: 76 * TILE,
      roadEnd: 100 * TILE,
      mileGate: { col: 103, r1: 7, r2: 11, open: false, openAnim: 0 },
      footprints: [],

      sluices: [
        { id: 1, name: '第一澗・山泉', x: 112 * TILE, y: GROUND_Y - 46, opened: false },
        { id: 2, name: '第二澗・溪流', x: 115.5 * TILE, y: GROUND_Y - 46, opened: false },
        { id: 3, name: '第三澗・清川', x: 119 * TILE, y: GROUND_Y - 46, opened: false },
        { id: 4, name: '第四澗・百川', x: 122.5 * TILE, y: GROUND_Y - 46, opened: false }
      ],
      ocean: { x: 125 * TILE, y: GROUND_Y + 6, w: 17 * TILE, h: 3 * TILE, streamCount: 0, formed: false, tideAnim: 0 },
      raft: { x: 125.3 * TILE, y: GROUND_Y - 6, w: 88, h: 22, startX: 125.3 * TILE, minX: 125.2 * TILE, maxX: 139.6 * TILE, crossed: false },
      stele: { x: 144.6 * TILE, y: GROUND_Y - 82, w: 52, h: 82, auraAnim: 0 },
      goalFlag: { x: 148.2 * TILE, y: GROUND_Y - 114, w: 46, h: 114 }
    },

    slips: [
      { id: 1, x: 15 * TILE, y: 1.9 * TILE, shard: '積善成德，', collected: false },     // Zone 1 積土成山興雲層上方
      { id: 2, x: 54 * TILE, y: 2.8 * TILE, shard: '而神明自得，', collected: false }, // Zone 2 蛟龍騰空雲台上方
      { id: 3, x: 132.5 * TILE, y: 7.7 * TILE, shard: '聖心', collected: false }      // Zone 4 江海雲台上方（寶筏一跳輕鬆拎到！）
    ],

    particles: [],
    floatTexts: [],

    isSolidTileExtra(c, r) {
      const layers = this.props.soilMound.layers;
      if (layers >= 1 && r >= 10 && r <= 11 && c >= 13 && c <= 19) return true;
      if (layers >= 2 && r === 9 && c >= 14 && c <= 19) return true;
      if (layers >= 3 && r === 8 && c >= 15 && c <= 19) return true;
      if (layers >= 4 && r >= 6 && r <= 7 && c >= 17 && c <= 19) return true;

      if (!this.props.mileGate.open && c === this.props.mileGate.col && r >= this.props.mileGate.r1 && r <= this.props.mileGate.r2) return true;
      return false;
    },

    onHorizontalWallStop(col, _row, p) {
      if (col === 20 && this.props.soilMound.layers < 4) {
        addFloatText(p.x, p.y - 22, `山勢高峻！仲差 ${4 - this.props.soilMound.layers} 簣黃土先堆到山頂！`, '#B45309', 2.4);
      } else if (col === this.props.mileGate.col && !this.props.mileGate.open) {
        addFloatText(p.x, p.y - 22, `已行 ${p.milesReached} / 1000 里！必須踏實行到「千里之巔」先開門！`, '#0F766E', 2.4);
      }
    },

    onTeacherTeleport(zoneNum) {
      const p = this.player;
      p.hasIndigoCape = true;
      p.ridingDragon = false;
      p.inRaft = false;
      if (zoneNum === 2) {
        this.props.dragonRide.x = this.props.dragonRide.startX;
        this.props.dragonRide.y = GROUND_Y - 26;
      } else if (zoneNum === 4) {
        this.props.raft.x = this.props.raft.startX;
      }
    },

    updateLevel(dt) {
      handleWorld3Interactions(dt);
      updateWorld3ZoneTracking();
      updateWorld3VerticalCamera(dt);
    },

    renderLevelBackdrop(ctx) {
      drawWorld3ZoneSignposts(ctx);
      drawWorld3BackdropScenery(ctx);
    },

    renderLevelProps(ctx) {
      drawWorld3Props(ctx);
      drawWorld3PedestalsAndSlips(ctx);
    },

    drawCustomItemIcon(ctx, type) {
      if (type === 'soil_basket') {
        ctx.fillStyle = '#B45309'; ctx.strokeStyle = '#451A03'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-12, -2); ctx.lineTo(12, -2); ctx.lineTo(8, 12); ctx.lineTo(-8, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#D97706';
        ctx.beginPath(); ctx.arc(0, -3, 10, Math.PI, 0); ctx.fill();
      } else if (type === 'water_bucket') {
        ctx.fillStyle = '#78350F'; ctx.strokeStyle = '#292524'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-10, -6); ctx.lineTo(10, -6); ctx.lineTo(8, 12); ctx.lineTo(-8, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#38BDF8'; ctx.fillRect(-8, -5, 16, 4);
      }
    }
  };
}

function updateWorld3VerticalCamera(dt) {
  if (typeof viewHeight === 'undefined' || !game) return;
  const p = game.player;
  const worldPixelH = MAP_ROWS * TILE;
  const maxCamY = Math.max(0, worldPixelH - viewHeight);
  const desiredCamY = Math.max(0, Math.min(maxCamY, p.y - viewHeight * 0.42));
  game.cameraY += (desiredCamY - game.cameraY) * Math.min(1, dt * 7);
}

function handleWorld3Interactions(dt) {
  const p = game.player;
  const props = game.props;
  const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let actionLabel = '互動';

  if (props.soilMound.weatherAnim > 0) props.soilMound.weatherAnim += dt;
  if (props.abyssPool.emergeAnim > 0) props.abyssPool.emergeAnim += dt;
  if (props.mileGate.openAnim > 0) props.mileGate.openAnim += dt;
  if (props.ocean.tideAnim > 0) props.ocean.tideAnim += dt;
  if (props.stele.auraAnim > 0) props.stele.auraAnim += dt;

  // 1. 收集隱藏金竹簡
  for (const slip of game.slips) {
    if (!slip.collected && Math.hypot((p.x + p.w / 2) - slip.x, (p.y + p.h / 2) - slip.y) < 38) {
      slip.collected = true;
      sfx.slip();
      spawnParticles(slip.x, slip.y, '#F59E0B', 28, 200, 130, 5.5);
      addFloatText(slip.x, slip.y - 22, slip.shard ? `🎋 拾得竹簡碎片：【${slip.shard}】` : '🎋 獲得隱藏金竹簡！', '#D97706', 2.5, true);
      const total = game.slips.filter(s => s.collected).length;
      if (progress.bestSlipsByWorld) {
        progress.bestSlipsByWorld[3] = Math.max(progress.bestSlipsByWorld[3] || 0, total);
      }
      progress.bestSlips = Math.max(progress.bestSlips || 0, total);
      saveProgress();
      updateHudDisplay();
    }
  }

  // 2. Zone 1：登上積土成山山頂 (#12 積土成山，山峰位於 row 3)
  if (!props.soilMound.summitReached && p.x + p.w > 20 * TILE && p.x < 24.5 * TILE && p.y + p.h <= 3.3 * TILE) {
    props.soilMound.summitReached = true;
    props.soilMound.weatherAnim = 0.01;
    sfx.unlock();
    game.shakeTimer = 0.25;
    spawnParticles(22 * TILE, 3.2 * TILE, '#10B981', 38, 230, 160, 5.5);
    spawnParticles(22 * TILE, 2.2 * TILE, '#38BDF8', 34, 210, 160, 5.5);
    addFloatText(22 * TILE, 2.4 * TILE, '⛈️🌦️ 積土成山，風雨興焉！一簣一簣終成五嶽！', '#047857', 3.4, true);
    unlockMetaphor(12);
  }

  // 3. Zone 2：乘【金鱗蛟龍】自由上下左右騰雲飛翔 (#13 積水成淵)
  const dr = props.dragonRide;
  if (p.ridingDragon) {
    if (moveDir !== 0) {
      dr.x += moveDir * 245 * dt;
      dr.phase += dt * 10;
    }
    dr.x = Math.max(dr.minX, Math.min(dr.maxX, dr.x));

    if (w3FlyKeys.up) {
      dr.y -= 220 * dt;
      if (Math.random() < 0.4) {
        spawnParticles(dr.x + dr.w / 2, dr.y + 18, '#FDE047', 3, 90, 120, 4);
      }
    } else if (w3FlyKeys.down) {
      dr.y += 220 * dt;
    }
    dr.y = Math.max(dr.minY, Math.min(dr.maxY, dr.y));

    const hoverY = dr.y + Math.sin(game.time * 4.5) * 3.5;
    p.x = dr.x + dr.w / 2 - p.w / 2;
    p.y = hoverY - p.h;
    p.vy = 0;
    p.onGround = true;
    p.coyoteTimer = 0.12;
    p.jumpsLeft = 2;

    if (dr.x >= dr.maxX - 4 && moveDir > 0) {
      p.ridingDragon = false;
      p.x = 62.2 * TILE;
      p.y = GROUND_Y - p.h - 4;
      p.vx = 115;
      p.vy = -210;
      if (!dr.crossed) {
        dr.crossed = true;
        addFloatText(p.x, p.y - 30, '🐉 積水成淵，蛟龍生焉！', '#0369A1', 3.0, true);
        unlockMetaphor(13);
      }
      updateHudDisplay();
      if (typeof scheduleZoneMicroTrial === 'function') {
        p.y = GROUND_Y - p.h;
        scheduleZoneMicroTrial('w3_mountain_abyss', 2.0);
      }
    }
  } else {
    const overDragon = props.abyssPool.dragonAwake &&
      p.x + p.w > dr.x - 6 && p.x < dr.x + dr.w + 6 &&
      p.y + p.h >= dr.y - 26 && p.y + p.h <= dr.y + 24 && p.vy >= 0;
    if (overDragon) {
      p.ridingDragon = true;
      p.vy = 0;
      sfx.pickup();
      addFloatText(dr.x + dr.w / 2, dr.y - 44, '🐉 駕馭金鱗蛟龍！按 [↑/W] 騰雲上升、[↓/S] 下降、[→] 飛渡！', '#0369A1', 3.0, true);
      updateHudDisplay();
    }
  }

  // 4. Zone 3：跬步千里大道 —— 必須真正行到「千里之巔」（第 100 格）先達到 1000 里並開閘！
  if (p.x >= props.roadStart && p.x <= 102 * TILE && p.onGround) {
    const progressRatio = Math.max(0, Math.min(1, (p.x + p.w / 2 - props.roadStart) / (props.roadEnd - props.roadStart)));
    const exactMiles = Math.floor(progressRatio * 1000);
    if (exactMiles > p.milesReached) {
      p.milesReached = exactMiles;
    }

    if (Math.abs(p.vx) > 20) {
      p.stepDistAccum += Math.abs(p.vx) * dt;
      if (p.stepDistAccum >= 26) {
        p.stepDistAccum = 0;
        props.footprints.push({ x: p.x + p.w / 2, y: GROUND_Y - 2, life: 2.2 });
        spawnParticles(p.x + p.w / 2, GROUND_Y - 2, '#F59E0B', 4, 80, 100, 4);
      }
    }

    if (p.milesReached >= 1000 && !props.mileGate.open) {
      props.mileGate.open = true;
      props.mileGate.openAnim = 0.01;
      sfx.unlock();
      game.shakeTimer = 0.25;
      spawnParticles(props.mileGate.col * TILE + 20, 9 * TILE, '#F59E0B', 46, 260, 290, 6);
      addFloatText(props.mileGate.col * TILE - 30, 6.8 * TILE, '👣 故不積跬步，無以至千里！千里關門大開！', '#B45309', 3.2, true);
      unlockMetaphor(14);
    }
  }
  for (let i = props.footprints.length - 1; i >= 0; i--) {
    props.footprints[i].life -= dt;
    if (props.footprints[i].life <= 0) props.footprints.splice(i, 1);
  }

  // 5. Zone 4：四道小流匯成江海 -> 乘【匯流寶筏】渡海 (#15 小流江海)
  const raft = props.raft;
  if (p.inRaft) {
    if (moveDir !== 0) {
      raft.x += moveDir * 225 * dt;
      if (Math.random() < 0.25) {
        sfx.splash();
        spawnParticles(raft.x + (moveDir > 0 ? 8 : raft.w - 8), raft.y + 16, '#BAE6FD', 4, 80, 140, 4);
      }
    }
    raft.x = Math.max(raft.minX, Math.min(raft.maxX, raft.x));
    if (p.vy < 0 || p.y + p.h < raft.y - 4) {
      raft.x = Math.max(raft.minX, Math.min(raft.maxX, p.x + p.w / 2 - raft.w / 2));
    } else {
      p.x = raft.x + raft.w / 2 - p.w / 2;
      p.y = raft.y - p.h + 4 + Math.sin(game.time * 4) * 2;
      p.vy = 0;
      p.onGround = true;
      p.coyoteTimer = 0.12;
      p.jumpsLeft = 2;
    }

    if (raft.x >= raft.maxX - 4 && moveDir > 0) {
      p.inRaft = false;
      p.x = 142.2 * TILE;
      p.y = GROUND_Y - p.h - 4;
      p.vx = 110;
      p.vy = -210;
      if (!raft.crossed) {
        raft.crossed = true;
        addFloatText(p.x, p.y - 30, '🌊 不積小流，無以成江海！', '#0369A1', 3.0, true);
        unlockMetaphor(15);
      }
      updateHudDisplay();
      if (typeof scheduleZoneMicroTrial === 'function') {
        p.y = GROUND_Y - p.h;
        scheduleZoneMicroTrial('w3_step_stream', 1.6);
      }
    }
  } else if (props.ocean.formed) {
    const overRaft = p.x + p.w > raft.x + 4 && p.x < raft.x + raft.w - 4 && p.y + p.h >= raft.y - 8 && p.y + p.h <= raft.y + 22 && p.vy >= 0;
    if (overRaft) {
      p.inRaft = true;
      p.vy = 0;
      sfx.splash();
      addFloatText(raft.x + raft.w / 2, raft.y - 34, '🛶 已登匯流寶筏！按 → 渡海（按 Space 跳上雲台拎竹簡）！', '#0369A1', 2.8);
      updateHudDisplay();
    }
  }

  // 6. 祥雲托舉
  if (p.y + p.h > GROUND_Y + 42) {
    sfx.splash();
    spawnParticles(p.x + p.w / 2, GROUND_Y + 10, '#38BDF8', 24, 190, 240, 5.5);
    p.vx = 0;
    p.vy = -210;
    p.jumpsLeft = 2;
    if (p.x >= 45 * TILE && p.x <= 63 * TILE) {
      game.mistakeCount = (game.mistakeCount || 0) + 1;
      p.x = 45.2 * TILE;
      p.y = GROUND_Y - p.h - 8;
      props.dragonRide.x = props.dragonRide.startX;
      props.dragonRide.y = GROUND_Y - 26;
      addFloatText(p.x, p.y - 28, props.abyssPool.dragonAwake ? '☁️ 祥雲托舉！跳上金鱗蛟龍飛渡深淵！' : '☁️ 祥雲托舉！深淵無水無蛟龍，快提【清泉水桶】注水！', '#0369A1', 2.8, true);
    } else if (p.x >= 123 * TILE && p.x <= 143 * TILE) {
      game.mistakeCount = (game.mistakeCount || 0) + 1;
      p.x = 123.4 * TILE;
      p.y = GROUND_Y - p.h - 8;
      props.raft.x = props.raft.startX;
      addFloatText(p.x, p.y - 28, props.ocean.formed ? '☁️ 祥雲托舉！跳上匯流寶筏橫渡江海！' : '☁️ 祥雲托舉！先開啟 4 處山澗水閘引小流匯成江海！', '#0369A1', 2.8, true);
    } else {
      resetCurrentZone();
    }
  }

  // 7. 終點紅旗（必須先集齊全部金竹簡方能衝線進入試煉）
  if (!game.cleared && distCenter(p, props.goalFlag) < 54) {
    if (typeof checkAllSlipsCollectedForGoal === 'function' && !checkAllSlipsCollectedForGoal(p.x + p.w / 2, p.y)) return;
    game.cleared = true;
    sfx.victory();
    spawnParticles(props.goalFlag.x + 22, props.goalFlag.y + 32, '#F59E0B', 42, 260, 180, 6);
    spawnParticles(props.goalFlag.x + 22, props.goalFlag.y + 32, '#10B981', 32, 240, 180, 5.5);
    setTimeout(() => openWorldClearModal(3), 650);
    return;
  }

  // -----------------------------------------------------------------------
  // 動態判斷附近互動提示與按鍵執行
  // -----------------------------------------------------------------------
  const nearPed = game.pedestals.find(ped => Math.hypot((p.x + p.w / 2) - (ped.x + 18), (p.y + p.h / 2) - (ped.y + 18)) < 58 && p.heldItem !== ped.item);
  const nearSoilMound = p.x + p.w > 12.2 * TILE && p.x < 20.5 * TILE && props.soilMound.layers < 4;
  const nearAbyssEdge = p.x > 44 * TILE && p.x < 48.5 * TILE && !props.abyssPool.dragonAwake;
  const nearSluice = props.sluices.find(sl => !sl.opened && Math.abs((p.x + p.w / 2) - sl.x) < 42);
  const nearStele = distCenter(p, props.stele) < 68;

  if (nearPed) actionLabel = `執${nearPed.label}`;
  else if (nearSoilMound && p.heldItem === 'soil_basket') actionLabel = `堆土 (${props.soilMound.layers + 1}/4)`;
  else if (nearAbyssEdge && p.heldItem === 'water_bucket') actionLabel = `注水 (${props.abyssPool.waterLevel + 1}/3)`;
  else if (nearSluice) actionLabel = `開${nearSluice.name}`;
  else if (nearStele) actionLabel = '閱讀功德碑';
  setActionBtnLabel(actionLabel);

  if (!input.actionJustPressed) return;

  if (nearPed) {
    p.heldItem = nearPed.item;
    sfx.pickup();
    spawnParticles(nearPed.x + 18, nearPed.y + 18, '#F59E0B', 14, 130, 100, 4.5);
    addFloatText(p.x + 15, p.y - 24, `拾取 ${WORLD3_ITEM_LABELS[nearPed.item]}`, '#1C1917', 1.8);
    updateHudDisplay();
    return;
  }

  if (nearSoilMound) {
    if (p.heldItem !== 'soil_basket') {
      sfx.bump();
      addFloatText(p.x + 15, p.y - 24, '先去左邊執起「一簣黃土」再堆上基台！', '#B45309', 2.4);
      return;
    }
    p.heldItem = null;
    props.soilMound.layers++;
    const lv = props.soilMound.layers;

    if (lv === 1) {
      p.x = Math.max(p.x, 14.2 * TILE);
      p.y = 10 * TILE - p.h - 2;
      p.vy = -110;
      p.onGround = false;
    }

    sfx.inkSnap();
    game.shakeTimer = 0.16;
    const targetCols = [14, 15, 16, 18];
    const targetRows = [10, 9, 8, 6];
    spawnParticles(targetCols[lv - 1] * TILE, targetRows[lv - 1] * TILE, '#D97706', 28, 190, 220, 5.5);
    spawnParticles(targetCols[lv - 1] * TILE, targetRows[lv - 1] * TILE, '#16A34A', 16, 150, 180, 4.5);

    if (lv < 4) {
      addFloatText(p.x + 15, p.y - 28, `⛰️ 積第 ${lv} / 4 簣黃土！再去取下一簣堆疊！`, '#047857', 2.5, true);
    } else {
      props.soilMound.weatherAnim = 0.01;
      addFloatText(p.x + 15, p.y - 32, '⛰️ 四簣黃土堆成聖山！沿山階跳上山頂，風雨興焉！', '#047857', 3.0, true);
    }
    updateHudDisplay();
    return;
  }

  if (nearAbyssEdge) {
    if (p.heldItem !== 'water_bucket') {
      sfx.bump();
      addFloatText(p.x + 15, p.y - 24, '先返山泉台執「清泉水桶」再注入深淵！', '#0369A1', 2.4);
      return;
    }
    p.heldItem = null;
    props.abyssPool.waterLevel++;
    sfx.splash();
    const wl = props.abyssPool.waterLevel;
    spawnParticles(50 * TILE, GROUND_Y + 8, '#38BDF8', 32, 220, 260, 5.5);
    if (wl < 3) {
      addFloatText(p.x + 15, p.y - 28, `💧 已注入第 ${wl} / 3 桶清泉，深淵水位暴漲！`, '#0369A1', 2.4, true);
    } else {
      props.abyssPool.dragonAwake = true;
      props.abyssPool.emergeAnim = 0.01;
      sfx.unlock();
      game.shakeTimer = 0.32;
      spawnParticles(49 * TILE, GROUND_Y, '#0284C7', 50, 280, 340, 6.5);
      spawnParticles(49 * TILE, GROUND_Y - 12, '#FACC15', 46, 260, 300, 6.5);
      addFloatText(p.x + 15, p.y - 34, '🐉 積水成淵，蛟龍生焉！跳上蛟龍按 [↑/W] 騰雲升空！', '#0369A1', 3.2, true);
    }
    updateHudDisplay();
    return;
  }

  if (nearSluice) {
    nearSluice.opened = true;
    props.ocean.streamCount++;
    props.ocean.tideAnim = 0.01;
    sfx.splash();
    const cnt = props.ocean.streamCount;
    spawnParticles(nearSluice.x, nearSluice.y + 18, '#38BDF8', 26, 190, 230, 5);
    if (cnt < 4) {
      addFloatText(nearSluice.x, nearSluice.y - 24, `💧 已引第 ${cnt} / 4 道小流匯入海床！`, '#0369A1', 2.3, true);
    } else {
      props.ocean.formed = true;
      props.ocean.tideAnim = 0.01;
      sfx.unlock();
      game.shakeTimer = 0.28;
      spawnParticles(132 * TILE, GROUND_Y, '#0284C7', 52, 280, 300, 6.5);
      spawnParticles(132 * TILE, GROUND_Y - 10, '#E0F2FE', 38, 240, 260, 5.5);
      addFloatText(nearSluice.x, nearSluice.y - 28, '🌊 不積小流，無以成江海！乘匯流寶筏橫渡江海！', '#0369A1', 3.1, true);
    }
    return;
  }

  if (nearStele) {
    game.statChecked = true;
    props.stele.auraAnim = 0.01;
    sfx.unlock();
    spawnParticles(props.stele.x + 26, props.stele.y + 30, '#F59E0B', 38, 220, 120, 6);
    addFloatText(props.stele.x + 26, props.stele.y - 32, '✨ 積善成德，而神明自得，聖心備焉！', '#B45309', 3.2, true);
    showToast('✨ 積善成德・第三段前半主旨', '「積善成德，而神明自得，聖心備焉！」——由積土、積水、積跬步、積小流，推論君子日積月累終成聖德！');
  }
}

function updateWorld3ZoneTracking() {
  const px = game.player.x;
  let z = 1;
  for (const info of WORLD3_ZONES) if (px >= info.xStart) z = info.id;
  if (z !== game.currentZone) {
    game.currentZone = z;
    updateHudDisplay();
  }
}

// =========================================================================
// World 3 精裝水墨場景與自然萬象動畫繪製
// =========================================================================
function drawWorld3ZoneSignposts(ctx) {
  const signs = [
    { x: 5 * TILE, title: '一・積土成山', sub: '風雨興焉' },
    { x: 36 * TILE, title: '二・積水成淵', sub: '蛟龍生焉' },
    { x: 72 * TILE, title: '三・跬步千里', sub: '不積跬步無至千里' },
    { x: 110 * TILE, title: '四・小流江海', sub: '積善成德聖心備焉' }
  ];
  for (const s of signs) {
    const y = GROUND_Y;
    ctx.fillStyle = '#78350F';
    ctx.fillRect(s.x - 42, y - 78, 7, 78);
    ctx.fillRect(s.x + 35, y - 78, 7, 78);
    ctx.fillStyle = '#1C1917';
    ctx.beginPath();
    ctx.moveTo(s.x - 62, y - 92);
    ctx.quadraticCurveTo(s.x, y - 108, s.x + 62, y - 92);
    ctx.lineTo(s.x + 54, y - 84);
    ctx.lineTo(s.x - 54, y - 84);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFBEB';
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 2.5;
    roundRect(ctx, s.x - 54, y - 88, 108, 40, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 12px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.title, s.x, y - 70);
    ctx.fillStyle = '#B45309';
    ctx.font = 'bold 11px "Noto Sans TC", sans-serif';
    ctx.fillText(s.sub, s.x, y - 54);
  }
}

function drawWorld3BackdropScenery(ctx) {
  const props = game.props;

  // 動畫一：Zone 1 積土成山 ——「風雨興焉」雷雲匯聚、閃電、斜雨、彩虹與百鳥朝山
  if (props.soilMound.layers >= 4) {
    const t = props.soilMound.weatherAnim || game.time;
    const grow = Math.min(1, t / 1.2);
    ctx.save();

    const rainbowColors = ['rgba(239,68,68,0.28)', 'rgba(245,158,11,0.28)', 'rgba(16,185,129,0.28)', 'rgba(59,130,246,0.28)'];
    rainbowColors.forEach((col, idx) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(22 * TILE, 4.0 * TILE, 124 - idx * 6, Math.PI, Math.PI + Math.PI * grow);
      ctx.stroke();
    });

    const cloudW = (125 + Math.sin(game.time * 2.5) * 8) * grow;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.24)';
    ctx.beginPath();
    ctx.ellipse(22 * TILE, 2.2 * TILE, cloudW, 28 * grow, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(20, 184, 166, 0.26)';
    ctx.beginPath();
    ctx.ellipse(22 * TILE, 2.35 * TILE, cloudW * 0.85, 22 * grow, 0, 0, Math.PI * 2);
    ctx.fill();

    if (t > 0 && t < 1.8 && Math.sin(t * 28) > 0.35) {
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(21.6 * TILE, 2.3 * TILE);
      ctx.lineTo(21.1 * TILE, 3.0 * TILE);
      ctx.lineTo(21.8 * TILE, 3.0 * TILE);
      ctx.lineTo(21.2 * TILE, 3.85 * TILE);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(14, 165, 233, 0.6)';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 11; i++) {
      const rx = 18.8 * TILE + i * 26;
      const ry = 2.5 * TILE + ((game.time * 125 + i * 19) % 48);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 7, ry + 15);
      ctx.stroke();
    }

    for (let b = 0; b < 3; b++) {
      const bx = 22 * TILE + Math.cos(game.time * 2.3 + b * 2.1) * (82 * grow);
      const by = 1.55 * TILE + Math.sin(game.time * 3.8 + b) * 11;
      const flap = Math.sin(game.time * 11 + b) * 5;
      ctx.strokeStyle = '#1C1917';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(bx - 9, by + flap);
      ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 3, by - 4, bx + 9, by + flap);
      ctx.stroke();
    }

    ctx.globalAlpha = grow;
    ctx.fillStyle = '#0F766E';
    ctx.font = 'bold 14px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('⛈️ 積土成山，風雨興焉！', 22 * TILE, 1.25 * TILE);
    ctx.restore();
  }

  // 動畫三：Zone 3 跬步千里 —— 里程碑點亮 + 金色足跡光帶（無雞版本！）
  const stones = [
    { x: 76 * TILE, req: 0, label: '起點・跬步' },
    { x: 84 * TILE, req: 333, label: '三百里' },
    { x: 92 * TILE, req: 666, label: '六百里' },
    { x: 100 * TILE, req: 1000, label: '千里之巔' }
  ];
  for (const st of stones) {
    const lit = game.player.milesReached >= st.req;
    ctx.fillStyle = lit ? '#FEF3C7' : '#D6D3D1';
    ctx.strokeStyle = lit ? '#D97706' : '#57534E';
    ctx.lineWidth = lit ? 2.8 : 2;
    roundRect(ctx, st.x - 16, GROUND_Y - 34, 32, 34, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = lit ? '#B45309' : '#44403C';
    ctx.font = 'bold 11px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText(lit ? `✨${st.label}` : st.label, st.x, GROUND_Y - 40);
  }

  if (props.mileGate.open) {
    ctx.save();
    // 整條千里大道鋪滿流動金光祥瑞帶
    const grad = ctx.createLinearGradient(76 * TILE, 0, 104 * TILE, 0);
    grad.addColorStop(0, 'rgba(245, 158, 11, 0.12)');
    grad.addColorStop(0.5, 'rgba(251, 191, 36, 0.48)');
    grad.addColorStop(1, 'rgba(245, 158, 11, 0.15)');
    ctx.fillStyle = grad;
    ctx.fillRect(76 * TILE, GROUND_Y - 8, 28 * TILE, 8);

    ctx.fillStyle = '#B45309';
    ctx.font = 'bold 14px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('✨ 故不積跬步，無以至千里！（千里關已開）', 90 * TILE, GROUND_Y - 106);
    ctx.restore();
  }
}

function drawWorld3Props(ctx) {
  const props = game.props;
  const p = game.player;

  // 1. Zone 1：積土基台與長出的黃土青草山階
  const sm = props.soilMound;
  ctx.fillStyle = 'rgba(217, 119, 6, 0.14)';
  ctx.strokeStyle = '#D97706';
  ctx.setLineDash([6, 4]);
  ctx.lineWidth = 2;
  ctx.strokeRect(14 * TILE, 10 * TILE, 6 * TILE, 2 * TILE);
  ctx.setLineDash([]);

  const layerBlocks = [
    { c1: 13, r1: 10, c2: 19, r2: 11 },
    { c1: 14, r1: 9, c2: 19, r2: 9 },
    { c1: 15, r1: 8, c2: 19, r2: 8 },
    { c1: 17, r1: 6, c2: 19, r2: 7 }
  ];
  for (let i = 0; i < sm.layers; i++) {
    const b = layerBlocks[i];
    const bx = b.c1 * TILE;
    const by = b.r1 * TILE;
    const bw = (b.c2 - b.c1 + 1) * TILE;
    const bh = (b.r2 - b.r1 + 1) * TILE;
    ctx.fillStyle = '#92400E';
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 2.5;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle = '#15803D';
    ctx.fillRect(bx, by, bw, 8);
  }

  // 高對比米白標籤框放喺基台左上方空白天空處，絕唔會同泥土撞色！
  const labelText = `⛰️ 積土基台（已堆 ${sm.layers} / 4 簣）`;
  const labelX = 15.2 * TILE;
  const labelY = Math.max(3.3 * TILE, GROUND_Y - 18 - sm.layers * 55);
  ctx.save();
  ctx.font = 'bold 12.5px "Noto Serif TC", serif';
  const tw = ctx.measureText(labelText).width + 20;
  ctx.fillStyle = 'rgba(255, 251, 235, 0.94)';
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 2;
  roundRect(ctx, labelX - tw / 2, labelY - 16, tw, 24, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#78350F';
  ctx.textAlign = 'center';
  ctx.fillText(labelText, labelX, labelY + 1);
  ctx.restore();

  // 2. Zone 2：深淵水池 + 「蛟龍生焉」破水騰空動畫
  const ap = props.abyssPool;
  if (ap.waterLevel > 0) {
    const fillRatio = ap.waterLevel / ap.maxLevel;
    const wh = ap.h * fillRatio;
    const wy = ap.y + ap.h - wh;
    const wg = ctx.createLinearGradient(ap.x, wy, ap.x, ap.y + ap.h);
    wg.addColorStop(0, '#0284C7');
    wg.addColorStop(1, '#1E3A8A');
    ctx.fillStyle = wg;
    ctx.fillRect(ap.x, wy, ap.w, wh);

    ctx.strokeStyle = 'rgba(186, 230, 253, 0.8)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let wx = ap.x; wx <= ap.x + ap.w; wx += 18) {
      const waveY = wy + Math.sin(game.time * 5 + wx * 0.05) * 3.5;
      if (wx === ap.x) ctx.moveTo(wx, waveY);
      else ctx.lineTo(wx, waveY);
    }
    ctx.stroke();
  }
  ctx.fillStyle = '#0369A1';
  ctx.font = 'bold 12.5px "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.fillText(ap.dragonAwake ? '🐉 金鱗蛟龍' : `💧 深淵注水 (${ap.waterLevel}/3)`, ap.x + ap.w / 2, ap.y + 38);

  if (ap.dragonAwake) {
    const dr = props.dragonRide;
    const et = ap.emergeAnim || 2.0;
    const emergeProgress = Math.min(1, et / 1.1);
    const emergeOffsetY = (1 - Math.pow(emergeProgress, 0.45)) * 115;

    const bob = Math.sin(game.time * 4.5) * 3.5;
    const dx = dr.x + dr.w / 2;
    const dy = dr.y + bob + emergeOffsetY;

    if (et < 1.6) {
      ctx.save();
      const alpha = 1 - et / 1.6;
      ctx.globalAlpha = alpha * 0.85;
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(dx - 32, GROUND_Y - 140 * emergeProgress, 64, 150 * emergeProgress);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(dx, GROUND_Y + 4, 40 + et * 75, 12 + et * 14, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(dx, dy);

    ctx.fillStyle = 'rgba(253, 224, 71, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 54, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    const tailWag = Math.sin(game.time * 8) * 7;
    ctx.strokeStyle = '#0D9488';
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-48, 4 + tailWag);
    ctx.quadraticCurveTo(-18, -14, 10, 4);
    ctx.quadraticCurveTo(32, 15, 48, -3);
    ctx.stroke();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 4.5;
    ctx.stroke();

    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(48, -5, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#B91C1C';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(43, -15); ctx.lineTo(35, -28);
    ctx.moveTo(49, -15); ctx.lineTo(45, -28);
    ctx.stroke();
    ctx.restore();
  }

  // 3. Zone 3：跬步金光腳印 & 千里關門
  for (const fp of props.footprints) {
    ctx.fillStyle = `rgba(245, 158, 11, ${Math.min(1, fp.life)})`;
    ctx.beginPath();
    ctx.ellipse(fp.x, fp.y, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#B45309';
  ctx.font = 'bold 13px "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.fillText(`👣 跬步累積進度：${p.milesReached} / 1000 里`, 89 * TILE, GROUND_Y - 78);

  const mg = props.mileGate;
  if (!mg.open) {
    const gx = mg.col * TILE;
    const gy = mg.r1 * TILE;
    const gh = (mg.r2 - mg.r1 + 1) * TILE;
    ctx.fillStyle = '#78350F';
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 3;
    ctx.fillRect(gx, gy, TILE, gh);
    ctx.strokeRect(gx, gy, TILE, gh);
    ctx.fillStyle = '#FEF3C7';
    ctx.font = 'bold 13px "Noto Serif TC", serif';
    ctx.fillText('千', gx + 20, gy + 64);
    ctx.fillText('里', gx + 20, gy + 104);
    ctx.fillText('關', gx + 20, gy + 144);
  }

  // 4. Zone 4：四道山澗水閘 + 奔流瀑布 + 匯流江海白鷗 + 匯流寶筏
  for (const sl of props.sluices) {
    ctx.fillStyle = sl.opened ? '#0284C7' : '#78716C';
    ctx.strokeStyle = '#1C1917';
    ctx.lineWidth = 2;
    roundRect(ctx, sl.x - 12, sl.y, 24, 46, 5);
    ctx.fill();
    ctx.stroke();
    if (sl.opened) {
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 4.5;
      ctx.setLineDash([10, 6]);
      ctx.lineDashOffset = -game.time * 70;
      ctx.beginPath();
      ctx.moveTo(sl.x, sl.y + 36);
      ctx.quadraticCurveTo(sl.x + 24, GROUND_Y - 4, 125.5 * TILE, GROUND_Y + 8);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = sl.opened ? '#0369A1' : '#44403C';
    ctx.font = 'bold 11px "Noto Sans TC", sans-serif';
    ctx.fillText(sl.opened ? '已開閘' : sl.name, sl.x, sl.y - 8);
  }

  const oc = props.ocean;
  if (oc.streamCount > 0) {
    const ratio = oc.streamCount / 4;
    const oh = oc.h * ratio;
    const oy = oc.y + oc.h - oh;
    const og = ctx.createLinearGradient(oc.x, oy, oc.x, oc.y + oc.h);
    og.addColorStop(0, '#0EA5E9');
    og.addColorStop(1, '#1D4ED8');
    ctx.fillStyle = og;
    ctx.fillRect(oc.x, oy, oc.w, oh);

    ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let wx = oc.x; wx <= oc.x + oc.w; wx += 18) {
      const waveY = oy + Math.sin(game.time * 5.5 + wx * 0.04) * 3.8;
      if (wx === oc.x) ctx.moveTo(wx, waveY);
      else ctx.lineTo(wx, waveY);
    }
    ctx.stroke();
  }
  ctx.fillStyle = '#0369A1';
  ctx.font = 'bold 13px "Noto Serif TC", serif';
  ctx.fillText(oc.formed ? '🌊 萬流歸海' : `💧 乾涸海床 (${oc.streamCount}/4)`, oc.x + oc.w / 2, oc.y + 42);

  if (oc.formed) {
    for (let g = 0; g < 3; g++) {
      const gx = oc.x + oc.w * 0.5 + Math.sin(game.time * 1.6 + g * 2.2) * 180;
      const gy = GROUND_Y - 125 - g * 18 + Math.cos(game.time * 3 + g) * 8;
      const flap = Math.sin(game.time * 9 + g) * 5;
      ctx.strokeStyle = '#0369A1';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(gx - 10, gy + flap);
      ctx.quadraticCurveTo(gx - 3, gy - 5, gx, gy);
      ctx.quadraticCurveTo(gx + 3, gy - 5, gx + 10, gy + flap);
      ctx.stroke();
    }

    const rf = props.raft;
    const bob = Math.sin(game.time * 4) * 2;
    ctx.save();
    ctx.translate(rf.x + rf.w / 2, rf.y + 10 + bob);
    ctx.fillStyle = '#B45309';
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 2.5;
    roundRect(ctx, -44, -6, 88, 16, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 5. 「積善成德」青石功德碑 & 終點紅旗
  const st = props.stele;
  const scx = st.x + 26;
  if (game.statChecked) {
    ctx.save();
    const beamGrad = ctx.createLinearGradient(scx, GROUND_Y, scx, GROUND_Y - 260);
    beamGrad.addColorStop(0, 'rgba(251, 191, 36, 0.45)');
    beamGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(scx - 28, GROUND_Y - 260, 56, 260);
    ctx.restore();
  }
  ctx.fillStyle = '#1C1917';
  ctx.strokeStyle = game.statChecked ? '#F59E0B' : '#D97706';
  ctx.lineWidth = 3.5;
  roundRect(ctx, st.x + 6, st.y + 6, 40, 74, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FEF3C7';
  ctx.font = 'bold 12.5px "Noto Serif TC", serif';
  ctx.fillText('積', scx, st.y + 26);
  ctx.fillText('善', scx, st.y + 42);
  ctx.fillText('成', scx, st.y + 58);
  ctx.fillText('德', scx, st.y + 74);

  const gf = props.goalFlag;
  ctx.fillStyle = '#78350F';
  ctx.fillRect(gf.x + 6, gf.y, 7, gf.h);
  const wave = Math.sin(game.time * 5.5) * 4.5;
  ctx.fillStyle = '#B91C1C';
  ctx.beginPath();
  ctx.moveTo(gf.x + 13, gf.y + 8);
  ctx.lineTo(gf.x + 78, gf.y + 20 + wave);
  ctx.lineTo(gf.x + 13, gf.y + 48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FEF3C7';
  ctx.font = 'bold 14px "Noto Serif TC", serif';
  ctx.fillText('聖心備焉', gf.x + 40, gf.y + 32 + wave * 0.4);
}

function drawWorld3PedestalsAndSlips(ctx) {
  for (const ped of game.pedestals) {
    ctx.fillStyle = '#E7E5E4';
    ctx.strokeStyle = '#57534E';
    ctx.lineWidth = 2;
    roundRect(ctx, ped.x, ped.y + 22, 36, 14, 4);
    ctx.fill();
    ctx.stroke();
    const bob = Math.sin(game.time * 4 + ped.x) * 4;
    drawItemIcon(ped.item, ped.x + 18, ped.y + 5 + bob);
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 12px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ped.label, ped.x + 18, ped.y - 16);
  }

  for (const slip of game.slips) {
    if (slip.collected) continue;
    const bob = Math.sin(game.time * 3.5 + slip.id) * 5;
    ctx.save();
    ctx.translate(slip.x, slip.y + bob);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.32)';
    ctx.beginPath();
    ctx.arc(0, 0, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 2.2;
    roundRect(ctx, -12, -14, 24, 28, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(-12, -2.5, 24, 5);
    ctx.restore();
  }
}
