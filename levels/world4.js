// =========================================================================
// World 4：恆心試煉（第三段中・學習態度：堅持）
// 強化版：
// 1. 「駑馬十駕」10 個里程碑全部配有精裝金竹簡，駕駕有得執！
// 2. 「朽木門」停手 0.22 秒極速滿血打回原形，必須勁快連撳不手軟！
// 3. 大幅調高騎馬與步行「二段跳（雙級跳）」高度！
// =========================================================================

function createWorld4State() {
  const mapCols = 148;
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

  // 為「十駕」沿途設置高低錯落的雲木跳台（第 2、4、6、8、10 駕設於高台，考驗二段跳！）
  [17, 18, 19, 29, 30, 31, 41, 42, 43, 53, 54, 55, 65, 66, 67].forEach(c => { grid[9][c] = 2; });
  [91, 92, 93, 117, 118, 119].forEach(c => { grid[9][c] = 2; });

  const zones = [
    {
      id: 1,
      name: 'Zone 1 • 騏驥一躍',
      startCol: 1,
      endCol: 32,
      spawnX: 3 * TILE,
      goal: '駿馬一躍就停！參考【📖 原文】點樣靠「駑馬」嘅堅持走得更遠？'
    },
    {
      id: 2,
      name: 'Zone 2 • 駑馬十駕',
      startCol: 32,
      endCol: 78,
      spawnX: 33 * TILE,
      goal: '穩步收集十駕竹簡，超越半途瞓覺嘅良駒！'
    },
    {
      id: 3,
      name: 'Zone 3 • 朽木不折',
      startCol: 78,
      endCol: 112,
      spawnX: 80 * TILE,
      goal: '取刻刀連續劈鑿！驗證「鍥而舍之，朽木不折」！'
    },
    {
      id: 4,
      name: 'Zone 4 • 金石可鏤',
      startCol: 112,
      endCol: 146,
      spawnX: 114 * TILE,
      goal: '面對堅硬金石大閘！持續施力絕不放棄破關！'
    }
  ];

  // 10 個里程碑（「十駕」：Col 12 起每隔 6 格一個，共 10 個）
  const milestones = Array.from({ length: 10 }, (_, idx) => {
    const col = 12 + idx * 6;
    const isHigh = idx % 2 === 1; // 第 2、4、6、8、10 駕在雲木高台上
    return {
      id: idx + 1,
      col,
      x: col * TILE,
      y: isHigh ? 9 * TILE - 72 : GROUND_Y - 78,
      isHigh,
      passed: false,
      label: `第${['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'][idx]}駕`
    };
  });

  // 每一駕都配備一枚精裝金竹簡（共 10 卷十駕竹簡 + 2 卷後段竹簡 = 12 卷）
  const slipQuotes = [
    '「騏驥一躍，不能十步。」',
    '「駑馬十駕，功在不舍。」',
    '「積跬步，方能至千里。」',
    '「持之以恆，慢亦能勝快。」',
    '「行百里者半九十，貴在堅持。」',
    '「不積小流，無以成江海。」',
    '「君子學不可以已。」',
    '「日日進學，功力自深。」',
    '「跨過懈怠之騏驥，勝利在望！」',
    '「十駕圓滿，功在不舍！」'
  ];

  const tenSteedSlips = milestones.map((m, idx) => ({
    id: `w4_steed_s${idx + 1}`,
    x: m.x + 8,
    y: m.isHigh ? 9 * TILE - 38 : GROUND_Y - 38,
    title: `十駕竹簡（${m.label}）`,
    quote: slipQuotes[idx],
    collected: false
  }));

  const state = {
    worldId: 4,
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
    itemLabels: {
      bronze_chisel: '⛏️ 青銅刻刀'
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
      heldItem: null,
      ridingNugHorse: false,
      walkPhase: 0,
      capePoints: Array.from({ length: 5 }, () => ({ x: 3 * TILE, y: GROUND_Y - 24 }))
    },
    props: {
      nugHorse: {
        x: 6 * TILE,
        y: GROUND_Y - 52,
        w: 74,
        h: 52,
        mounted: false,
        gallopPhase: 0
      },
      qijiHorse: {
        x: 12 * TILE,
        y: GROUND_Y - 56,
        w: 78,
        h: 56,
        state: 'ready',
        leapTimer: 0,
        startX: 12 * TILE,
        targetX: 25 * TILE,
        surpassed: false
      },
      milestones,
      rottenDoor: {
        col: 96,
        x: 96 * TILE,
        y: GROUND_Y - 4 * TILE,
        w: TILE,
        h: 4 * TILE,
        hp: 100,
        maxHp: 100,
        idleTimer: 0,
        everHit: false,
        regenedOnce: false,
        broken: false
      },
      metalGate: {
        col: 128,
        x: 128 * TILE,
        y: GROUND_Y - 5 * TILE,
        w: TILE * 1.4,
        h: 5 * TILE,
        progress: 0,
        maxProgress: 100,
        idleTimer: 0,
        carved: false
      },
      steedGate: {
        col: 76,
        x: 76 * TILE,
        open: false,
        openAnim: 0
      },
      goalArch: {
        x: 139 * TILE,
        y: GROUND_Y - 135,
        w: 76,
        h: 135
      }
    },
    pickups: [
      { id: 'chisel_1', type: 'bronze_chisel', x: 84 * TILE + 8, y: GROUND_Y - 34, w: 26, h: 26, collected: false }
    ],
    slips: [
      ...tenSteedSlips,
      { id: 'w4_s11', x: 92 * TILE + 8, y: 9 * TILE - 38, title: '金竹簡（十一）：朽木不折', quote: '「鍥而舍之，朽木不折；鍥而不舍，金石可鏤。」', collected: false },
      { id: 'w4_s12', x: 118 * TILE + 8, y: 9 * TILE - 38, title: '金竹簡（十二）：金石可鏤', quote: '「學習貴在持之以恆，半途而廢雖易亦難成。」', collected: false }
    ],
    particles: [],
    floatTexts: [],
    ambientPetals: Array.from({ length: 18 }, () => ({
      x: Math.random() * mapCols * TILE,
      y: 60 + Math.random() * 280,
      speed: 14 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      size: 2.5 + Math.random() * 2,
      tint: 'rgba(217, 119, 6, 0.25)'
    }))
  };

  state.isSolidTileExtra = function (c, r) {
    if (!state.props.steedGate.open && c === state.props.steedGate.col && r >= 0 && r <= 11) return true;
    if (!state.props.rottenDoor.broken && c === state.props.rottenDoor.col && r >= 0 && r <= 11) return true;
    if (!state.props.metalGate.carved && (c === state.props.metalGate.col || c === state.props.metalGate.col + 1) && r >= 0 && r <= 11) return true;
    return false;
  };

  state.onHorizontalWallStop = function (col, _row, p) {
    if (!state.props.steedGate.open && col === state.props.steedGate.col) {
      addFloatText(p.x, p.y - 26, '🐴 須騎乘「駑馬」走畢全部十駕里程碑，方能開啟驗馬閘！', '#B91C1C', 2.5);
    } else if (!state.props.rottenDoor.broken && col === state.props.rottenDoor.col) {
      addFloatText(p.x, p.y - 26, p.heldItem === 'bronze_chisel' ? '貼近木門勁快狂撳 [E/Z] 劈開朽木！' : '請先執取左方「青銅刻刀」劈開朽木門！', '#92400E', 2.3);
    } else if (!state.props.metalGate.carved && (col === state.props.metalGate.col || col === state.props.metalGate.col + 1)) {
      addFloatText(p.x, p.y - 26, '長按 [E/Z] 持續雕鑿金石大閘！', '#B45309', 2.3);
    }
  };

  state.onTeacherTeleport = function (zoneNum) {
    const p = state.player;
    p.hasIndigoCape = true;
    p.jumpsLeft = 2;
    p.ridingNugHorse = false;
    state.props.nugHorse.mounted = false;
    state.props.steedGate.open = zoneNum >= 3;
    if (zoneNum === 2) {
      p.ridingNugHorse = true;
      state.props.nugHorse.mounted = true;
      state.props.nugHorse.x = p.x - 20;
      state.props.nugHorse.y = GROUND_Y - 52;
      p.y = state.props.nugHorse.y - 16;
    } else if (zoneNum >= 3) {
      p.heldItem = 'bronze_chisel';
      state.props.rottenDoor.broken = zoneNum >= 4;
      if (zoneNum === 3) {
        state.props.rottenDoor.hp = 100;
        state.props.rottenDoor.idleTimer = 0;
      }
      if (zoneNum === 4) {
        state.props.metalGate.progress = 0;
        state.props.metalGate.carved = false;
      }
    }
    updateHudDisplay();
  };

  state.updateLevel = function (dt) {
    const p = state.player;
    p.hasIndigoCape = true;

    const { nugHorse, qijiHorse, milestones, rottenDoor, metalGate, steedGate, goalArch } = state.props;
    if (steedGate.open && steedGate.openAnim < 1) {
      steedGate.openAnim = Math.min(1, steedGate.openAnim + dt / 0.65);
    }

    // 區域判定
    const col = Math.floor((p.x + p.w / 2) / TILE);
    for (const z of state.zones) {
      if (col >= z.startCol && col < z.endCol && state.currentZone !== z.id) {
        state.currentZone = z.id;
        updateHudDisplay();
      }
    }

    // 拾取青銅刻刀
    for (const pk of state.pickups) {
      if (!pk.collected && distCenter(p, pk) < 42) {
        pk.collected = true;
        p.heldItem = pk.type;
        if (typeof sfx !== 'undefined') sfx.pickup();
        spawnParticles(pk.x + 12, pk.y + 12, '#D97706', 14, 150, 120, 4);
        addFloatText(p.x + 15, p.y - 24, '獲得「青銅刻刀」！記住要勁快狂撳唔好停！', '#B45309', 2.2, true);
        updateHudDisplay();
      }
    }

    // -------------------------------------------------------------------
    // 機制 1 & 2：真正跨坐馬背「駑馬十駕」 vs 「騏驥一躍」
    // -------------------------------------------------------------------
    if (!nugHorse.mounted && distCenter(p, nugHorse) < 62) {
      setActionBtnLabel('上馬出發');
      if (input.actionJustPressed) {
        nugHorse.mounted = true;
        p.ridingNugHorse = true;
        p.x = nugHorse.x + 22;
        p.y = nugHorse.y - 16;
        p.vy = 0;
        p.onGround = true;
        p.jumpsLeft = 2;
        if (typeof sfx !== 'undefined') sfx.pickup();
        addFloatText(p.x + 16, p.y - 34, '跨上「駑馬」馬背！沿途 10 駕竹簡等你逐一收服！', '#92400E', 2.4, true);

        if (qijiHorse.state === 'ready') {
          qijiHorse.state = 'leaping';
          qijiHorse.leapTimer = 0;
          if (typeof sfx !== 'undefined') sfx.wheelDash();
          spawnParticles(qijiHorse.x + 36, qijiHorse.y + 25, '#F59E0B', 22, 220, 100, 5);
          addFloatText(qijiHorse.x + 36, qijiHorse.y - 34, '⚡ 騏驥一躍，嗖一聲飛出十步！', '#D97706', 2.4, true);
        }
        updateHudDisplay();
      }
    }

    if (qijiHorse.state === 'leaping') {
      qijiHorse.leapTimer += dt * 1.45;
      const t = Math.min(1, qijiHorse.leapTimer);
      qijiHorse.x = qijiHorse.startX + (qijiHorse.targetX - qijiHorse.startX) * t;
      qijiHorse.y = (GROUND_Y - 56) - Math.sin(t * Math.PI) * 150;
      if (t >= 1) {
        qijiHorse.state = 'sleeping';
        qijiHorse.y = GROUND_Y - 34;
        unlockMetaphor(16);
        addFloatText(qijiHorse.x + 36, qijiHorse.y - 30, '💤 騏驥跳完一下就原地瞓低打呼嚕！', '#78716C', 2.6, true);
      }
    }

    if (p.ridingNugHorse) {
      setActionBtnLabel('穩步前進');
      let moving = false;
      const moveDeltaX = input.right ? (155 * dt) : (input.left && p.x > 3 * TILE ? -140 * dt : 0);
      if (moveDeltaX > 0) {
        p.facing = 1;
        p.x = Math.min(73.5 * TILE, p.x + moveDeltaX);
        moving = true;
      } else if (moveDeltaX < 0) {
        p.facing = -1;
        p.x += moveDeltaX;
        moving = true;
      }

      nugHorse.x = p.x - 22;

      // 橫向實體碰撞：駑馬身軀或書生頭部不可側面穿過 row 9 雲木高台
      const hRiderTop = nugHorse.y - 14;
      const hHorseBot = nugHorse.y + nugHorse.h - 4;
      if (hHorseBot > 9 * TILE && hRiderTop < 10 * TILE && moveDeltaX !== 0) {
        if (moveDeltaX > 0) {
          const rCol = Math.floor((nugHorse.x + nugHorse.w - 8) / TILE);
          if (state.grid[9] && state.grid[9][rCol] === 2) {
            nugHorse.x = rCol * TILE - (nugHorse.w - 8) - 0.01;
            p.x = nugHorse.x + 22;
          }
        } else {
          const lCol = Math.floor((nugHorse.x + 8) / TILE);
          if (state.grid[9] && state.grid[9][lCol] === 2) {
            nugHorse.x = (lCol + 1) * TILE - 8 + 0.01;
            p.x = nugHorse.x + 22;
          }
        }
      }

      const checkHasRow9Plat = () => {
        const lc = Math.floor((nugHorse.x + 10) / TILE);
        const rc = Math.floor((nugHorse.x + nugHorse.w - 10) / TILE);
        for (let c = lc; c <= rc; c++) {
          if (state.grid[9] && state.grid[9][c] === 2) return true;
        }
        return false;
      };

      const hasRow9Plat = checkHasRow9Plat();
      const platTopHorseY = 9 * TILE - nugHorse.h; // 360 - 52 = 308
      const groundHorseY = GROUND_Y - nugHorse.h;  // 480 - 52 = 428
      const platBottomRiderCeilY = 10 * TILE + 16; // 400 + 16 = 416 (書生頭頂撞 row 9 底面時對應之馬身 y)

      const onPlat = hasRow9Plat && Math.abs(nugHorse.y - platTopHorseY) <= 4 && p.vy >= 0;
      const onFloor = nugHorse.y >= groundHorseY - 1.5;
      p.onGround = onPlat || onFloor;
      if (p.onGround) {
        nugHorse.y = onPlat ? platTopHorseY : groundHorseY;
        p.vy = 0;
        p.jumpsLeft = 2;
      }

      if (moving) {
        nugHorse.gallopPhase += dt * 12;
        p.walkPhase += dt * 12;
        if (p.onGround && Math.random() < 0.28) {
          spawnParticles(nugHorse.x + 12, nugHorse.y + nugHorse.h - 2, '#A8A29E', 1, 45, 60, 3);
        }
      }

      // 騎馬跳躍與二段跳（第一跳 -570、二段跳 -510；須於木台側面起跳，不可從正下方穿板）
      if (input.jumpJustPressed && p.jumpsLeft > 0) {
        p.vy = p.jumpsLeft === 2 ? -570 : -510;
        p.jumpsLeft--;
        p.onGround = false;
        if (typeof sfx !== 'undefined') sfx.jump();
        if (p.jumpsLeft === 0) {
          spawnParticles(nugHorse.x + 36, nugHorse.y + 48, '#3B82F6', 14, 140, 85, 4.5);
        }
      }

      if (!p.onGround || p.vy !== 0) {
        const prevY = nugHorse.y;
        p.vy = Math.min(820, p.vy + 1150 * dt);
        nugHorse.y += p.vy * dt;

        // 向上跳撞到木台底面（row 9 bottom = 10 * TILE）時實心頂頭反彈
        if (p.vy < 0 && hasRow9Plat && prevY >= platBottomRiderCeilY - 8 && nugHorse.y < platBottomRiderCeilY) {
          nugHorse.y = platBottomRiderCeilY;
          p.vy = 20;
          if (typeof sfx !== 'undefined') sfx.bump();
          spawnParticles(nugHorse.x + nugHorse.w / 2, 10 * TILE, '#92400E', 8, 90, 120, 3.5);
        } else if (p.vy >= 0 && hasRow9Plat && prevY <= platTopHorseY + 8 && nugHorse.y >= platTopHorseY) {
          // 向下落時精準企上 row 9 雲木高台
          nugHorse.y = platTopHorseY;
          p.vy = 0;
          p.onGround = true;
          p.jumpsLeft = 2;
        } else if (nugHorse.y >= groundHorseY) {
          nugHorse.y = groundHorseY;
          p.vy = 0;
          p.onGround = true;
          p.jumpsLeft = 2;
        }
      }

      const gallopBob = moving && p.onGround ? Math.abs(Math.sin(nugHorse.gallopPhase)) * 3.5 : 0;
      p.y = nugHorse.y - 16 - gallopBob;

      // 經過 10 個里程碑（「十駕」；高台里程碑須實際躍上高台方算達成）
      let passedCount = 0;
      for (const m of milestones) {
        const heightOk = !m.isHigh || p.y <= 9 * TILE - 4;
        if (!m.passed && heightOk && p.x + p.w >= m.x && p.x <= m.x + 28) {
          m.passed = true;
          if (typeof sfx !== 'undefined') sfx.pickup();
          spawnParticles(m.x + 12, m.y + 20, '#F59E0B', 10, 120, 80, 4);
          addFloatText(m.x + 12, m.y - 20, `🚩 達成【${m.label}】！(${m.id}/10)`, '#B45309', 1.5, true);
        }
        if (m.passed) passedCount++;
      }

      if (qijiHorse.state === 'sleeping' && !qijiHorse.surpassed && p.x > qijiHorse.x + 60) {
        qijiHorse.surpassed = true;
        addFloatText(p.x + 20, p.y - 36, '😄 笑住跨過瞓緊覺嘅騏驥！', '#15803D', 2.4, true);
      }

      if (passedCount === 10 && p.x >= 72 * TILE) {
        p.ridingNugHorse = false;
        nugHorse.mounted = false;
        nugHorse.x = 73 * TILE;
        nugHorse.y = GROUND_Y - 52;
        p.y = GROUND_Y - p.h;
        p.vy = 0;
        steedGate.open = true;
        steedGate.openAnim = 0.01;
        state.shakeTimer = 0.42;
        unlockMetaphor(17);
        if (typeof sfx !== 'undefined') {
          sfx.smash();
          sfx.victory();
        }
        spawnParticles(p.x + 16, p.y, '#F59E0B', 24, 190, 90, 5);
        for (let gy = 40; gy < GROUND_Y; gy += 55) {
          spawnParticles(steedGate.x + 20, gy, '#F59E0B', 10, 210, 140, 5.5);
          spawnParticles(steedGate.x + 20, gy, '#10B981', 8, 190, 110, 4.5);
        }
        addFloatText(p.x + 16, p.y - 36, '🏆 駑馬十駕，功在不舍！十駕驗馬閘轟然升起！', '#B45309', 2.8, true);
        updateHudDisplay();
        if (typeof scheduleZoneMicroTrial === 'function') scheduleZoneMicroTrial('w4_steeds', 2.0);
      } else if (passedCount < 10 && p.x >= 73 * TILE) {
        addFloatText(p.x, p.y - 32, `🐴 尚餘 ${10 - passedCount} 駕高台里程碑未經過！返轉跳上木台儲齊十駕！`, '#B45309', 2.2);
      }
    }

    // -------------------------------------------------------------------
    // 機制 3：鍥而舍之，朽木不折（停手 0.22 秒即刻滿血打回原形！）
    // -------------------------------------------------------------------
    if (!rottenDoor.broken) {
      const nearRotten = Math.abs((p.x + p.w / 2) - (rottenDoor.x + rottenDoor.w / 2)) < 68;
      if (nearRotten) {
        setActionBtnLabel(p.heldItem === 'bronze_chisel' ? '勁快狂撳！' : '需先取刻刀');
        if (input.actionJustPressed) {
          if (p.heldItem === 'bronze_chisel') {
            rottenDoor.hp = Math.max(0, rottenDoor.hp - 18);
            rottenDoor.idleTimer = 0;
            rottenDoor.everHit = true;
            state.shakeTimer = 0.08;
            if (typeof sfx !== 'undefined') sfx.slash();
            spawnParticles(rottenDoor.x, p.y + 16, '#92400E', 10, 140, 140, 4);

            if (rottenDoor.hp <= 0) {
              rottenDoor.broken = true;
              if (typeof sfx !== 'undefined') sfx.smash();
              spawnParticles(rottenDoor.x + 20, rottenDoor.y + 80, '#78350F', 28, 220, 180, 6);
              addFloatText(rottenDoor.x + 20, rottenDoor.y - 16, '💥 勁快連擊絕不手軟，朽木應聲而折！', '#15803D', 2.4, true);
            }
          } else {
            addFloatText(p.x + 15, p.y - 24, '請先執起左邊嘅「青銅刻刀」！', '#B91C1C', 1.8);
          }
        }
      }

      // 只要停一停手（超過 0.42 秒無撳，兼顧 iPad 觸控手感），即刻滿血打回原形！
      if (rottenDoor.everHit && rottenDoor.hp > 0 && rottenDoor.hp < rottenDoor.maxHp) {
        rottenDoor.idleTimer += dt;
        if (rottenDoor.idleTimer >= 0.42) {
          rottenDoor.hp = rottenDoor.maxHp;
          rottenDoor.idleTimer = 0;
          state.mistakeCount = (state.mistakeCount || 0) + 1;
          if (typeof sfx !== 'undefined') sfx.bump();
          spawnParticles(rottenDoor.x + 20, rottenDoor.y + 80, '#22C55E', 16, 130, 40, 5);
          addFloatText(rottenDoor.x + 20, rottenDoor.y - 24, '⚡ 一停手即打回原形！「鍥而舍之，朽木不折」！', '#B91C1C', 2.4, true);
          if (!rottenDoor.regenedOnce) {
            rottenDoor.regenedOnce = true;
            showToast('💡 領悟反面比喻：鍥而舍之，朽木不折', '一旦停一停手（超過 0.4 秒），木門即時打回原形！請連續快速點擊互動！');
          }
        }
      }
    }

    // -------------------------------------------------------------------
    // 機制 4：鍥而不舍，金石可鏤（#18）
    // -------------------------------------------------------------------
    if (!metalGate.carved) {
      const nearMetal = Math.abs((p.x + p.w / 2) - (metalGate.x + metalGate.w / 2)) < 76;
      if (nearMetal) {
        setActionBtnLabel('死按雕刻金石');
        if (input.actionHeld || input.actionJustPressed) {
          metalGate.idleTimer = 0;
          const gain = input.actionJustPressed ? 9 : 34 * dt;
          metalGate.progress = Math.min(metalGate.maxProgress, metalGate.progress + gain);
          state.shakeTimer = 0.06;
          if (Math.random() < 0.45 && typeof sfx !== 'undefined') sfx.grindSpark();
          spawnParticles(metalGate.x + 6, p.y + 14, '#FBBF24', 3, 170, 120, 3.5);

          if (metalGate.progress >= metalGate.maxProgress) {
            metalGate.carved = true;
            unlockMetaphor(18);
            if (typeof sfx !== 'undefined') sfx.victory();
            state.shakeTimer = 0.35;
            spawnParticles(metalGate.x + 28, metalGate.y + 100, '#F59E0B', 36, 260, 110, 6);
            addFloatText(metalGate.x + 28, metalGate.y - 24, '✨ 鍥而不舍，金石可鏤！金紋大閘轟然開啟！', '#B45309', 3.0, true);
            if (typeof scheduleZoneMicroTrial === 'function') scheduleZoneMicroTrial('w4_carve', 1.4);
          }
        } else if (metalGate.progress > 0) {
          metalGate.idleTimer += dt;
          if (metalGate.idleTimer > 0.35) {
            metalGate.progress = Math.max(0, metalGate.progress - 36 * dt);
          }
        }
      }
    }

    if (!p.ridingNugHorse &&
        distCenter(p, nugHorse) >= 62 &&
        Math.abs((p.x + p.w / 2) - (rottenDoor.x + rottenDoor.w / 2)) >= 68 &&
        Math.abs((p.x + p.w / 2) - (metalGate.x + metalGate.w / 2)) >= 76) {
      setActionBtnLabel('互動');
    }

    // 收集金竹簡
    for (const s of state.slips) {
      if (!s.collected && distCenter(p, { x: s.x, y: s.y, w: 28, h: 34 }) < 54) {
        s.collected = true;
        if (typeof sfx !== 'undefined') sfx.slip();
        spawnParticles(s.x + 13, s.y + 16, '#F59E0B', 20, 180, 90, 5);
        showToast(s.title, s.quote);
        const gotSlips = state.slips.filter(item => item.collected).length;
        if (gotSlips === 3) addFloatText(p.x, p.y - 44, '🎋 解鎖竹簡碎片 1/3：【駑馬十駕，】', '#D97706', 2.4, true);
        else if (gotSlips === 6) addFloatText(p.x, p.y - 44, '🎋 解鎖竹簡碎片 2/3：【功在不舍；】', '#D97706', 2.4, true);
        else if (gotSlips === 10) addFloatText(p.x, p.y - 44, '🎋 解鎖竹簡碎片 3/3：【金石可鏤。】', '#059669', 2.5, true);
        updateHudDisplay();
      }
    }

    // 到達終點牌樓（必須集齊全部竹簡方可衝線進入試煉）
    if (!state.completed && Math.abs((p.x + p.w / 2) - (goalArch.x + goalArch.w / 2)) < 48) {
      if (typeof checkAllSlipsCollectedForGoal === 'function' && !checkAllSlipsCollectedForGoal(p.x + p.w / 2, p.y)) return;
      state.completed = true;
      const gotSlips = state.slips.filter(s => s.collected).length;
      if (progress.bestSlipsByWorld) {
        progress.bestSlipsByWorld[4] = Math.max(progress.bestSlipsByWorld[4] || 0, gotSlips);
      }
      saveProgress();
      if (typeof sfx !== 'undefined') sfx.victory();
      openWorldClearModal(4);
    }
  };

  state.renderLevelBackdrop = function (ctx) {
    for (const m of state.props.milestones) {
      ctx.fillStyle = m.passed ? '#D97706' : '#78716C';
      ctx.fillRect(m.x + 10, m.y, 4, 72);
      ctx.fillStyle = m.passed ? '#F59E0B' : '#E7E5E4';
      ctx.strokeStyle = m.passed ? '#92400E' : '#78716C';
      ctx.lineWidth = 1.5;
      roundRect(ctx, m.x + 14, m.y + 4, 38, 22, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1C1917';
      ctx.font = '900 11px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(m.label, m.x + 33, m.y + 19);
    }

    const g = state.props.goalArch;
    ctx.fillStyle = '#7F1D1D';
    ctx.fillRect(g.x + 8, g.y + 24, 10, g.h - 24);
    ctx.fillRect(g.x + g.w - 18, g.y + 24, 10, g.h - 24);
    ctx.fillStyle = '#B91C1C';
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 3;
    roundRect(ctx, g.x, g.y, g.w, 32, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FEF3C7';
    ctx.font = '900 14px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('功在不舍', g.x + g.w / 2, g.y + 21);
  };

  state.renderLevelProps = function (ctx) {
    const p = state.player;
    const { nugHorse, qijiHorse, rottenDoor, metalGate, steedGate } = state.props;

    if (!steedGate.open || steedGate.openAnim < 1) {
      const liftOffset = steedGate.open ? (steedGate.openAnim * steedGate.openAnim) * (GROUND_Y + 24) : 0;
      ctx.save();
      ctx.translate(0, -liftOffset);
      ctx.fillStyle = '#991B1B';
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 3;
      roundRect(ctx, steedGate.x, 0, TILE, GROUND_Y, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF3C7';
      ctx.font = '900 12px "Noto Serif TC", serif';
      ctx.textAlign = 'center';
      ctx.fillText('十', steedGate.x + 20, GROUND_Y - 120);
      ctx.fillText('駕', steedGate.x + 20, GROUND_Y - 96);
      ctx.fillText('閘', steedGate.x + 20, GROUND_Y - 72);
      ctx.restore();
    }

    const isMoving = p.ridingNugHorse && (input.right || input.left);
    drawInkSteed(ctx, nugHorse.x, nugHorse.y, {
      coat: '#854D0E',
      darkCoat: '#422006',
      mane: '#292524',
      saddle: '#B91C1C',
      trim: '#F59E0B',
      facing: p.ridingNugHorse ? p.facing : 1,
      phase: nugHorse.gallopPhase,
      moving: isMoving,
      sleeping: false,
      isQiji: false,
      label: nugHorse.mounted ? '🐴 駑馬' : '🐴 駑馬 [E/Z]'
    });

    drawInkSteed(ctx, qijiHorse.x, qijiHorse.y, {
      coat: '#F59E0B',
      darkCoat: '#B45309',
      mane: '#FEF08A',
      saddle: '#1E3A8A',
      trim: '#FDE047',
      facing: 1,
      phase: state.time * 16,
      moving: qijiHorse.state === 'leaping',
      sleeping: qijiHorse.state === 'sleeping',
      isQiji: true,
      time: state.time,
      labelOffsetY: qijiHorse.state === 'ready' ? -22 : 0,
      label: qijiHorse.state === 'sleeping' ? '💤 騏驥（打瞌睡）' : '⚡ 騏驥'
    });

    if (!rottenDoor.broken) {
      ctx.fillStyle = '#57534E';
      ctx.fillRect(rottenDoor.x, 0, rottenDoor.w, rottenDoor.y);
      ctx.fillStyle = '#78350F';
      ctx.strokeStyle = '#451A03';
      ctx.lineWidth = 3;
      roundRect(ctx, rottenDoor.x, rottenDoor.y, rottenDoor.w, rottenDoor.h, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF3C7';
      ctx.font = '900 13px "Noto Serif TC", serif';
      ctx.textAlign = 'center';
      ctx.fillText('朽', rottenDoor.x + 20, rottenDoor.y + 65);
      ctx.fillText('木', rottenDoor.x + 20, rottenDoor.y + 90);

      ctx.fillStyle = '#292524';
      ctx.fillRect(rottenDoor.x - 10, rottenDoor.y - 18, 60, 10);
      ctx.fillStyle = rottenDoor.hp === rottenDoor.maxHp ? '#22C55E' : '#EF4444';
      ctx.fillRect(rottenDoor.x - 8, rottenDoor.y - 16, 56 * (rottenDoor.hp / rottenDoor.maxHp), 6);
    }

    if (!metalGate.carved) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(metalGate.x, 0, TILE * 2, metalGate.y);
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 3.5;
      roundRect(ctx, metalGate.x, metalGate.y, metalGate.w, metalGate.h, 8);
      ctx.fill();
      ctx.stroke();

      const ratio = metalGate.progress / metalGate.maxProgress;
      ctx.strokeStyle = '#FBBF24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(metalGate.x + metalGate.w / 2, metalGate.y + metalGate.h / 2, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();

      ctx.fillStyle = '#FEF3C7';
      ctx.font = '900 14px "Noto Serif TC", serif';
      ctx.textAlign = 'center';
      ctx.fillText('金石', metalGate.x + metalGate.w / 2, metalGate.y + 34);
      ctx.fillText(`${Math.round(ratio * 100)}%`, metalGate.x + metalGate.w / 2, metalGate.y + metalGate.h - 18);
    } else {
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 4;
      roundRect(ctx, metalGate.x, metalGate.y, metalGate.w, metalGate.h, 8);
      ctx.stroke();
    }

    for (const pk of state.pickups) {
      if (pk.collected) continue;
      const bob = Math.sin(state.time * 4) * 4;
      state.drawCustomItemIcon(ctx, pk.type, pk.x + 13, pk.y + 13 + bob);
    }

    for (const s of state.slips) {
      if (s.collected) continue;
      const bob = Math.sin(state.time * 3.5 + s.x) * 5;
      drawAuthenticBambooSlip(ctx, s.x + 13, s.y + 16 + bob, state.time);
    }
  };

  state.drawCustomItemIcon = function (ctx, type, x, y) {
    ctx.save();
    if (typeof x === 'number' && typeof y === 'number') ctx.translate(x, y);
    if (type === 'bronze_chisel') {
      ctx.rotate(-0.65);
      ctx.fillStyle = '#D97706';
      ctx.strokeStyle = '#451A03';
      ctx.lineWidth = 2;
      roundRect(ctx, -4, -14, 8, 16, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FDE68A';
      ctx.beginPath();
      ctx.moveTo(-4, -14);
      ctx.lineTo(0, -21);
      ctx.lineTo(4, -14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#78350F';
      ctx.fillRect(-3, 2, 6, 12);
    } else if (type === 'bamboo_scroll') {
      drawAuthenticBambooSlip(ctx, 0, 0, state.time);
    }
    ctx.restore();
  };

  return state;
}

function drawInkSteed(ctx, x, y, opt) {
  ctx.save();
  const ly = y + (opt.labelOffsetY || 0);
  ctx.fillStyle = 'rgba(28, 25, 23, 0.85)';
  ctx.font = '900 11.5px "Noto Sans TC", sans-serif';
  const tw = ctx.measureText(opt.label).width + 14;
  roundRect(ctx, x + 37 - tw / 2, ly - 24, tw, 19, 6);
  ctx.fill();
  ctx.fillStyle = opt.isQiji ? '#FDE047' : '#FEF3C7';
  ctx.textAlign = 'center';
  ctx.fillText(opt.label, x + 37, ly - 10);

  if (opt.sleeping) {
    ctx.fillStyle = opt.coat;
    ctx.strokeStyle = '#1C1917';
    ctx.lineWidth = 2.5;
    roundRect(ctx, x + 6, y + 12, 62, 22, 11);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, x + 52, y + 14, 22, 16, 8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#1C1917';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 62, y + 20);
    ctx.lineTo(x + 68, y + 20);
    ctx.stroke();
    const zOff = Math.sin((opt.time || 0) * 3) * 4;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.75)';
    ctx.lineWidth = 3;
    ctx.font = '900 13px "Noto Sans TC", sans-serif';
    ctx.strokeText('Zzz...', x + 76, y + 6 + zOff);
    ctx.fillStyle = '#E0E7FF';
    ctx.fillText('Zzz...', x + 76, y + 6 + zOff);
    ctx.restore();
    return;
  }

  ctx.translate(x + 37, y + 26);
  ctx.scale(opt.facing || 1, 1);

  const swing = opt.moving ? Math.sin(opt.phase || 0) * 0.48 : 0;

  ctx.strokeStyle = opt.darkCoat;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.save(); ctx.translate(-16, 10); ctx.rotate(-swing);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-2, 15); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(16, 10); ctx.rotate(swing);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(2, 15); ctx.stroke(); ctx.restore();

  const tailWave = Math.sin((opt.phase || 0) * 0.8) * 4;
  ctx.strokeStyle = opt.mane;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-24, -4);
  ctx.quadraticCurveTo(-38, 0 + tailWave, -34, 14 + tailWave);
  ctx.stroke();

  ctx.fillStyle = opt.coat;
  ctx.strokeStyle = '#1C1917';
  ctx.lineWidth = 2.4;
  roundRect(ctx, -25, -10, 50, 23, 11);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(14, -6); ctx.lineTo(22, -24); ctx.lineTo(36, -18); ctx.lineTo(32, -8); ctx.lineTo(22, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = opt.mane;
  ctx.beginPath();
  ctx.moveTo(20, -24); ctx.lineTo(18, -31); ctx.lineTo(24, -25);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = opt.mane;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(19, -22); ctx.lineTo(11, -9); ctx.stroke();

  ctx.fillStyle = '#1C1917';
  ctx.beginPath(); ctx.arc(27, -18, 2, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = opt.saddle;
  ctx.strokeStyle = opt.trim;
  ctx.lineWidth = 2;
  roundRect(ctx, -11, -13, 22, 9, 4);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = opt.trim;
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(6, -10); ctx.quadraticCurveTo(18, -8, 29, -12); ctx.stroke();

  ctx.strokeStyle = opt.coat;
  ctx.lineWidth = 5.5;
  ctx.save(); ctx.translate(-12, 10); ctx.rotate(swing);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 15); ctx.stroke();
  ctx.strokeStyle = '#1C1917'; ctx.beginPath(); ctx.moveTo(0, 13); ctx.lineTo(0, 16); ctx.stroke(); ctx.restore();

  ctx.save(); ctx.translate(14, 10); ctx.rotate(-swing);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 15); ctx.stroke();
  ctx.strokeStyle = '#1C1917'; ctx.beginPath(); ctx.moveTo(0, 13); ctx.lineTo(0, 16); ctx.stroke(); ctx.restore();

  if (opt.isQiji) {
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-4, -2); ctx.lineTo(4, -8); ctx.lineTo(1, -2); ctx.lineTo(8, -6); ctx.stroke();
  }
  ctx.restore();
}

function drawAuthenticBambooSlip(ctx, cx, cy, time) {
  ctx.save();
  ctx.translate(cx, cy);
  const glow = 16 + Math.sin((time || 0) * 5) * 3;
  const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, glow);
  grad.addColorStop(0, 'rgba(251, 191, 36, 0.65)');
  grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(0, 0, glow, 0, Math.PI * 2); ctx.fill();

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
