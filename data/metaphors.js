/**
 * =========================================================================
 * 《超級勸學》世界定義與 20 款 DSE 比喻靈物 Pokémon TCG 級別全息閃咭圖鑑庫
 * 支援：整張右側大卡完整 Pokémon 閃咭化（屬性球、HP值、招式技能欄、雷射光膜、3D傾斜）
 * =========================================================================
 */

const WORLDS = [
  { id: 1, name: '質變工坊', subtitle: '第一段：學習的意義', iconId: 3, playable: true, color: 'from-indigo-800 to-indigo-950', badge: '現正開放', desc: '染缸披風、寒風冰橋、火烤車輪抗烈日、墨斗直橋、磨刀石斬荊棘！' },
  { id: 2, name: '借物奇境', subtitle: '第二段：學習的作用', iconId: 10, playable: true, color: 'from-teal-700 to-teal-900', badge: '現正開放', desc: '登高望遠、順風而呼、騎輿馬飛越千里、撐舟楫橫渡江河！' },
  { id: 3, name: '積累山海', subtitle: '第三段上：積累', iconId: 15, playable: true, color: 'from-amber-700 to-amber-900', badge: '現正開放', desc: '踏實踩蹞步，積土成山興風雨、積水成淵喚蛟龍！' },
  { id: 4, name: '恆心試煉', subtitle: '第三段中：堅持', iconId: 19, playable: true, color: 'from-rose-700 to-rose-900', badge: '現正開放', desc: '贏過半途瞓覺嘅閃電騏驥，鍥而不舍雕開金石大門！' },
  { id: 5, name: '專一迷宮', subtitle: '第三段下：專一', iconId: 20, playable: true, color: 'from-stone-700 to-stone-900', badge: '壓軸終章', desc: '保持蚯蚓專一鑽抵黃泉，提防分心變身失控大螃蟹！' }
];

const METAPHORS = [
  { id: 1, world: 1, element: '靛染系', elementIcon: '💧', elementColor: '#1E3A8A', cardTheme: 'from-blue-100 via-indigo-50 to-blue-200', rarity: 'SSR', shortTitle: '青出於藍', dexName: '靛青羽衣', quote: '青，取之於藍，而青於藍。', tags: ['比喻論證'], vehicle: '靛青由藍草提煉，顏色卻更深更美', tenor: '學習能讓人自我提升、超越原本水平', examTip: '以顏色質變起興，帶出經過後天學習加工可更勝本源。', stats: { exam: 92, power: 85, vivid: 90 } },
  { id: 2, world: 1, element: '冰霜系', elementIcon: '❄️', elementColor: '#0284C7', cardTheme: 'from-sky-100 via-cyan-50 to-sky-200', rarity: 'SSR', shortTitle: '冰寒於水', dexName: '玄冰靈晶', quote: '冰，水為之，而寒於水。', tags: ['比喻論證'], vehicle: '寒冰由清水凝結，溫度卻遠比水更冷', tenor: '經學習轉化後的修為境界遠勝原來狀態', examTip: '與「青於藍」並列排比，雙重強化「質變超越」的說服力。', stats: { exam: 90, power: 86, vivid: 92 } },
  { id: 3, world: 1, element: '烈火系', elementIcon: '🔥', elementColor: '#C2410C', cardTheme: 'from-orange-100 via-amber-50 to-red-200', rarity: 'UR', shortTitle: '輮以為輪・槁暴不復挺', dexName: '炙輪金木', quote: '木直中繩，輮以為輪，其曲中規；雖有槁暴，不復挺者，輮使之然也。', tags: ['比喻論證'], vehicle: '直木經火烤成輪，即使風乾暴曬永不復直', tenor: '學習能徹底改造本性，且成效持久不可逆轉', examTip: 'DSE 高頻必考細節：「雖有槁暴，不復挺者」突顯學習改造之徹底與持久。', stats: { exam: 99, power: 96, vivid: 98 } },
  { id: 4, world: 1, element: '工匠系', elementIcon: '🌿', elementColor: '#15803D', cardTheme: 'from-emerald-100 via-green-50 to-emerald-200', rarity: 'SR', shortTitle: '木受繩則直', dexName: '準繩墨斗', quote: '故木受繩則直。', tags: ['比喻論證', '類比論證'], vehicle: '彎木經墨斗彈線校準修整便會筆直', tenor: '人接受正道規範與學習，品行便會端正無偏', examTip: '學生最易漏背的關鍵短句！與「金就礪則利」並列類比君子修身。', stats: { exam: 88, power: 84, vivid: 87 } },
  { id: 5, world: 1, element: '金石系', elementIcon: '⚔️', elementColor: '#B45309', cardTheme: 'from-amber-100 via-yellow-50 to-amber-200', rarity: 'UR', shortTitle: '金就礪則利', dexName: '礪石青鋒', quote: '金就礪則利，君子博學而日參省乎己，則知明而行無過矣。', tags: ['比喻論證', '類比論證'], vehicle: '鈍金屬放在磨刀石上反覆打磨就會鋒利', tenor: '君子廣泛學習並每日自我省察，便智慧明達、行為無過', examTip: '由自然物件加工正式類比到「君子修身」，點明全文第一段主旨！', stats: { exam: 97, power: 94, vivid: 95 } },

  { id: 6, world: 2, element: '時光系', elementIcon: '🔮', elementColor: '#6D28D9', cardTheme: 'from-purple-100 via-violet-50 to-purple-200', rarity: 'SR', shortTitle: '終日思 vs 須臾學', dexName: '須臾竹卷', quote: '吾嘗終日而思矣，不如須臾之所學也。', tags: ['正反對比'], vehicle: '整天冥思苦想（時間長卻無所得）vs 片刻學習', tenor: '腳踏實地學習遠勝閉門空想', examTip: '以時間長短（終日 vs 須臾）形成鮮明對比，自然引出第二段。', stats: { exam: 89, power: 88, vivid: 82 } },
  { id: 7, world: 2, element: '雲峰系', elementIcon: '⛰️', elementColor: '#0F766E', cardTheme: 'from-teal-100 via-emerald-50 to-teal-200', rarity: 'SR', shortTitle: '跂望 vs 登高博見', dexName: '博見雲台', quote: '吾嘗跂而望矣，不如登高之博見也。', tags: ['類比論證', '正反對比'], vehicle: '平地踮腳張望 vs 登上高峰遠眺', tenor: '借助學習與前人智慧能大大拓寬格局視野', examTip: '「跂」解作踮起腳跟，與「登高」形成鮮明視野反差。', stats: { exam: 86, power: 85, vivid: 88 } },
  { id: 8, world: 2, element: '雲峰系', elementIcon: '🚩', elementColor: '#0D9488', cardTheme: 'from-teal-100 via-cyan-50 to-teal-200', rarity: 'SR', shortTitle: '登高而招', dexName: '高崗旌旗', quote: '登高而招，臂非加長也，而見者遠。', tags: ['類比論證'], vehicle: '站上高處揮手，手臂無變長但遠方亦看得見', tenor: '善借學習之勢能成倍擴大個人影響力', examTip: '留意「臂非加長也」——先天條件未變，全靠借外物之勢！', stats: { exam: 88, power: 86, vivid: 86 } },
  { id: 9, world: 2, element: '疾風系', elementIcon: '🌪️', elementColor: '#0369A1', cardTheme: 'from-sky-100 via-blue-50 to-sky-200', rarity: 'SSR', shortTitle: '順風而呼', dexName: '御風傳音', quote: '順風而呼，聲非加疾也，而聞者彰。', tags: ['類比論證'], vehicle: '順風呼喊音量未加大，聲音卻傳得格外清晰', tenor: '善用知識與外在條件能事半功倍', examTip: '「疾」解作強/宏亮，「彰」解作清楚，屬 DSE 常見詞解題。', stats: { exam: 91, power: 87, vivid: 90 } },
  { id: 10, world: 2, element: '疾馳系', elementIcon: '🐎', elementColor: '#B45309', cardTheme: 'from-amber-100 via-orange-50 to-amber-200', rarity: 'SSR', shortTitle: '假輿馬致千里', dexName: '千里輿馬', quote: '假輿馬者，非利足也，而致千里。', tags: ['類比論證'], vehicle: '乘車騎馬者非跑得快，卻能日行千里', tenor: '借助學習工具與經驗可達致遙遠人生目標', examTip: '「假」解作「借助」，四組排比氣勢磅礴。', stats: { exam: 93, power: 91, vivid: 93 } },
  { id: 11, world: 2, element: '滄海系', elementIcon: '⛵', elementColor: '#1D4ED8', cardTheme: 'from-blue-100 via-sky-50 to-indigo-200', rarity: 'UR', shortTitle: '假舟楫絕江河', dexName: '橫江輕舟', quote: '假舟楫者，非能水也，而絕江河。君子生非異也，善假於物也。', tags: ['類比論證'], vehicle: '不諳水性者憑船槳就能橫渡大江大河', tenor: '君子本性與常人無異，全勝在「善假於物」學習', examTip: '「絕」= 橫渡，「生」通「性」；最後一句係第二段核心中心句！', stats: { exam: 98, power: 97, vivid: 94 } },

  { id: 12, world: 3, element: '大地系', elementIcon: '🪨', elementColor: '#A16207', cardTheme: 'from-yellow-100 via-amber-50 to-stone-200', rarity: 'SSR', shortTitle: '不積蹞步', dexName: '蹞步青石', quote: '故不積蹞步，無以至千里。', tags: ['比喻論證', '正反對比'], vehicle: '不一步半步積累，就絕無可能走到千里之外', tenor: '學習切忌一步登天，必須靠日常點滴累積', examTip: '「蹞步」指半步，從反面論證累積不可省略。', stats: { exam: 94, power: 92, vivid: 89 } },
  { id: 13, world: 3, element: '山嵐系', elementIcon: '🏔️', elementColor: '#4D7C0F', cardTheme: 'from-lime-100 via-emerald-50 to-lime-200', rarity: 'SSR', shortTitle: '積土成山，風雨興焉', dexName: '興雨靈山', quote: '積土成山，風雨興焉。', tags: ['類比論證'], vehicle: '泥土堆積成高山，自然興起風雲雨露', tenor: '點滴累積學問善行，終將引發質變成就大器', examTip: '量變引發質變的經典類比，與「積水成淵」相呼應。', stats: { exam: 93, power: 93, vivid: 95 } },
  { id: 14, world: 3, element: '滄海系', elementIcon: '🌊', elementColor: '#0284C7', cardTheme: 'from-cyan-100 via-sky-50 to-blue-200', rarity: 'SSR', shortTitle: '不積小流', dexName: '匯海細溪', quote: '不積小流，無以成江海。', tags: ['比喻論證', '正反對比'], vehicle: '不匯聚細微水流，就無法成為浩瀚江海', tenor: '忽略細碎知識累積，難成深厚學問', examTip: '與「不積蹞步」組成反面整齊排比。', stats: { exam: 91, power: 90, vivid: 88 } },
  { id: 15, world: 3, element: '神龍系', elementIcon: '🐉', elementColor: '#047857', cardTheme: 'from-emerald-100 via-teal-50 to-emerald-200', rarity: 'UR', shortTitle: '積水成淵，蛟龍生焉', dexName: '深淵青蛟', quote: '積水成淵，蛟龍生焉；積善成德，而神明自得，聖心備焉。', tags: ['類比論證'], vehicle: '溪水匯聚成深潭，便會孕育出神異蛟龍', tenor: '積累善行養成高尚品德，自然通達智慧、具備聖人之心', examTip: '極具畫面感！山→風雨、淵→蛟龍，完美類比「積善成德→神明自得」。', stats: { exam: 97, power: 98, vivid: 99 } },

  { id: 16, world: 4, element: '雷電系', elementIcon: '⚡', elementColor: '#BE123C', cardTheme: 'from-rose-100 via-pink-50 to-rose-200', rarity: 'SSR', shortTitle: '騏驥一躍', dexName: '驕睡駿馬', quote: '騏驥一躍，不能十步。', tags: ['比喻論證', '正反對比'], vehicle: '日行千里的駿馬縱然一躍極遠，只跳一下亦不足十步', tenor: '天資聰穎若恃才半途而廢，同樣一事無成', examTip: '反面設喻，破除「靠聰明不靠努力」的迷思。', stats: { exam: 95, power: 93, vivid: 94 } },
  { id: 17, world: 4, element: '恆心系', elementIcon: '🏆', elementColor: '#B45309', cardTheme: 'from-amber-100 via-yellow-50 to-orange-200', rarity: 'UR', shortTitle: '駑馬十駕', dexName: '十駕駑馬', quote: '駑馬十駕，功在不舍。', tags: ['比喻論證', '正反對比'], vehicle: '劣馬拉車堅持走十天也能走得很遠，全靠不停步', tenor: '資質平庸只要持之以恆不放棄，終能迎頭趕上', examTip: '「功在不舍」四字點破核心，「舍」通「捨」。', stats: { exam: 96, power: 96, vivid: 93 } },
  { id: 18, world: 4, element: '朽木系', elementIcon: '🪵', elementColor: '#78716C', cardTheme: 'from-stone-200 via-stone-100 to-stone-300', rarity: 'SSR', shortTitle: '鍥而舍之，朽木不折', dexName: '棄鑿朽木', quote: '鍥而舍之，朽木不折。', tags: ['比喻論證', '正反對比'], vehicle: '雕刻一下就放棄，連腐朽鬆脆的木頭也刻不斷', tenor: '缺乏恆心毅力，再容易的小事都無法完成', examTip: '「鍥」= 雕刻；以最軟的「朽木」反襯半途而廢之害。', stats: { exam: 94, power: 92, vivid: 91 } },
  { id: 19, world: 4, element: '金石系', elementIcon: '✨', elementColor: '#D97706', cardTheme: 'from-yellow-100 via-amber-50 to-amber-200', rarity: 'UR', shortTitle: '鍥而不舍，金石可鏤', dexName: '雕金玄碑', quote: '鍥而不舍，金石可鏤。', tags: ['比喻論證', '正反對比'], vehicle: '堅持不停雕刻，連最堅硬的金屬岩石都能雕出精美花紋', tenor: '只要堅持不懈，再艱鉅的目標也能攻克', examTip: '「鏤」= 雕刻；與朽木構成強烈反差對比！', stats: { exam: 98, power: 98, vivid: 96 } },

  { id: 20, world: 5, element: '心志系', elementIcon: '👑', elementColor: '#991B1B', cardTheme: 'from-amber-100 via-rose-50 to-yellow-200', rarity: 'SP', shortTitle: '蚓專一 vs 蟹心躁', dexName: '玄蚓與躁蟹', quote: '蚓無爪牙之利，筋骨之強，上食埃土，下飲黃泉，用心一也。蟹六跪而二螯，非蛇蟺之穴無可寄託者，用心躁也。', tags: ['比喻論證', '正反對比'], vehicle: '無爪牙的蚯蚓專心致志自給自足 vs 六跪二螯的螃蟹浮躁無處安身', tenor: '學習成敗不在先天條件優劣，關鍵在於能否「用心一」（專心致志）', examTip: '壓軸神級對比！DSE 經常要求分析「條件劣＋專一」對比「條件優＋浮躁」的論證效果。', stats: { exam: 100, power: 100, vivid: 100 } }
];

// =========================================================================
// 注入 Pokémon TCG 全息閃卡樣式＋3D 傾斜反光引擎
// =========================================================================
(function injectPokemonHoloCardEngine() {
  if (typeof document === 'undefined' || document.getElementById('pkmn-holo-style')) return;

  const style = document.createElement('style');
  style.id = 'pkmn-holo-style';
  style.textContent = `
    @keyframes pkmnSheenSweep {
      0%   { transform: translateX(-160%) skewX(-24deg); opacity: 0; }
      18%  { opacity: 0.9; }
      52%  { transform: translateX(220%) skewX(-24deg); opacity: 0.9; }
      100% { transform: translateX(220%) skewX(-24deg); opacity: 0; }
    }
    @keyframes pkmnRainbowBorder {
      0%   { background-position: 0% 50%; }
      50%  { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }
    @keyframes pkmnSparkle {
      0%, 100% { opacity: 0.25; transform: scale(0.75) rotate(0deg); }
      50%      { opacity: 1; transform: scale(1.3) rotate(25deg); }
    }
    /* 整張 Pokémon TCG 閃卡外框（黃金＋全息七彩邊框） */
    .pkmn-tcg-card {
      position: relative;
      border-radius: 18px;
      padding: 8px;
      background: linear-gradient(125deg, #FDE047, #F59E0B, #FEF08A, #D97706, #FDE047);
      background-size: 250% 250%;
      animation: pkmnRainbowBorder 6s ease infinite;
      box-shadow:
        0 18px 36px -8px rgba(120, 53, 15, 0.45),
        0 0 22px rgba(251, 191, 36, 0.45),
        inset 0 0 10px rgba(255, 255, 255, 0.9);
      transition: transform 0.16s ease-out, box-shadow 0.2s ease-out;
      transform-style: preserve-3d;
      overflow: hidden;
    }
    .pkmn-tcg-card.rarity-SP {
      background: linear-gradient(125deg, #FF0080, #FF8C00, #FFE600, #00E5FF, #7C4DFF, #FF0080);
      background-size: 300% 300%;
    }
    .pkmn-tcg-body {
      position: relative;
      border-radius: 12px;
      padding: 12px 14px;
      overflow: hidden;
      border: 1.5px solid rgba(180, 83, 9, 0.35);
    }
    /* 覆蓋整張卡片的彩虹雷射反光層 */
    .pkmn-holo-overlay {
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 20;
      background:
        radial-gradient(circle at var(--mx, 50%) var(--my, 35%), rgba(255,255,255,0.68) 0%, rgba(255,255,255,0.16) 28%, transparent 62%),
        repeating-linear-gradient(118deg,
          rgba(255, 0, 128, 0.14) 0%,
          rgba(255, 230, 0, 0.15) 14%,
          rgba(0, 229, 255, 0.16) 28%,
          rgba(168, 85, 247, 0.14) 42%,
          rgba(255, 0, 128, 0.14) 56%);
      mix-blend-mode: color-dodge;
      opacity: 0.92;
    }
    /* 全卡掃光金屬高光條 */
    .pkmn-holo-sweep {
      position: absolute;
      top: -20%;
      left: 0;
      width: 42%;
      height: 145%;
      pointer-events: none;
      z-index: 21;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.72), transparent);
      animation: pkmnSheenSweep 4.2s infinite ease-in-out;
    }
    /* 中間插畫框內嵌雷射閃膜 */
    .pkmn-art-window {
      position: relative;
      border-radius: 10px;
      padding: 4px;
      background: linear-gradient(135deg, #F59E0B, #FEF08A, #B45309, #FDE047);
      box-shadow: inset 0 2px 6px rgba(0,0,0,0.25), 0 4px 10px rgba(120,53,15,0.2);
    }
    .holo-sparkle-dot {
      transform-box: fill-box;
      transform-origin: center;
      animation: pkmnSparkle 2.2s infinite ease-in-out;
    }
  `;
  document.head.appendChild(style);

  // 滑鼠／手指滑過整張 Pokémon 大閃卡時產生立體 3D 傾斜與雷射光斑跟隨
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest && e.target.closest('.pkmn-tcg-card');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    const rx = ((py - 50) / 50) * -6;
    const ry = ((px - 50) / 50) * 8;
    card.style.setProperty('--mx', `${px}%`);
    card.style.setProperty('--my', `${py}%`);
    card.style.transform = `perspective(760px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.015)`;
  }, { passive: true });

  document.addEventListener('pointerout', (e) => {
    const card = e.target.closest && e.target.closest('.pkmn-tcg-card');
    if (!card) return;
    card.style.transform = '';
  }, { passive: true });
})();

/**
 * =========================================================================
 * 渲染整張右側「寵物小精靈（Pokémon TCG）全息大閃卡」HTML
 * 用法：document.getElementById('dexDetailPanel').innerHTML = renderPokemonHoloCardHTML(m, isUnlocked);
 * =========================================================================
 */
function renderPokemonHoloCardHTML(m, isUnlocked = true) {
  if (!m) return '';
  if (!isUnlocked) {
    return `
      <div class="pkmn-tcg-card opacity-85 select-none">
        <div class="pkmn-tcg-body bg-gradient-to-br from-stone-200 via-stone-100 to-stone-300 text-center py-12 px-4">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-700 text-amber-200 text-xs font-black mb-4">
            <span>No.${String(m.id).padStart(2, '0')}</span>
            <span>•</span>
            <span>World ${m.world} 未解鎖靈物</span>
          </div>
          <div class="w-36 h-28 mx-auto rounded-xl bg-stone-800/90 border-2 border-amber-500/40 flex flex-col items-center justify-center text-amber-300 shadow-inner mb-4">
            <span class="text-4xl mb-1">❓</span>
            <span class="text-[11px] font-bold tracking-widest">封印中</span>
          </div>
          <h3 class="text-xl font-black text-stone-700 mb-2">？？？</h3>
          <p class="text-xs text-stone-600 leading-relaxed max-w-xs mx-auto">
            前往 <span class="font-black text-amber-800">World ${m.world}</span> 探索並收服此比喻靈物，即可解鎖完整 DSE 燙金全息閃卡！
          </p>
        </div>
      </div>
    `;
  }

  const rarity = m.rarity || 'SSR';
  const hpVal = (m.stats?.exam || 90) * 10;
  const tagBadges = (m.tags || []).map(t =>
    `<span class="px-2 py-0.5 rounded-full text-[11px] font-black bg-amber-900/90 text-amber-100 border border-amber-400/60 shadow-sm">${t}</span>`
  ).join('');

  return `
    <div class="pkmn-tcg-card rarity-${rarity} select-none">
      <div class="pkmn-tcg-body bg-gradient-to-br ${m.cardTheme || 'from-amber-100 via-yellow-50 to-amber-200'}">

        <!-- 1. Pokémon 卡片頂部列：進化階段標籤 ＋ 靈物名稱 ＋ HP ＋ 屬性圓珠 -->
        <div class="flex items-center justify-between gap-2 mb-2">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="px-2 py-0.5 rounded bg-gradient-to-r from-amber-600 to-yellow-500 text-white text-[10px] font-black italic tracking-wider shadow-sm shrink-0">
              勸學靈物
            </span>
            <h3 class="text-lg sm:text-xl font-black text-stone-900 truncate tracking-tight">${m.dexName}</h3>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <span class="text-[10px] font-black text-red-700 uppercase">HP</span>
            <span class="text-xl font-black text-red-600 leading-none">${hpVal}</span>
            <span class="w-7 h-7 rounded-full flex items-center justify-center text-sm shadow-md border-2 border-white"
                  style="background:${m.elementColor}; color:#fff;" title="${m.element}">
              ${m.elementIcon || '✨'}
            </span>
          </div>
        </div>

        <!-- 2. 中央燙金全息插畫視窗 -->
        <div class="pkmn-art-window mb-1.5">
          <div class="h-36 sm:h-40 w-full rounded-lg overflow-hidden bg-white">
            ${getMetaphorSVG(m.id)}
          </div>
        </div>

        <!-- 3. 卡片圖鑑編號資訊橫條（仿 Pokémon 身高體重資訊列） -->
        <div class="flex items-center justify-between px-2.5 py-0.5 mb-2.5 rounded bg-gradient-to-r from-amber-700/20 via-amber-500/25 to-amber-700/20 border border-amber-700/25 text-[10px] font-black text-stone-800">
          <span>NO.${String(m.id).padStart(3, '0')}　${m.element}</span>
          <span>第 ${m.world} 關・${m.shortTitle}</span>
          <span class="text-amber-900">★ ${rarity}</span>
        </div>

        <!-- 4. 招式一（核心原文）：能量珠 ＋ 原文金句 -->
        <div class="rounded-xl bg-white/80 backdrop-blur-sm border border-amber-500/40 p-2.5 mb-2 shadow-sm">
          <div class="flex items-center justify-between gap-2 mb-1">
            <div class="flex items-center gap-1.5">
              <span class="w-5 h-5 rounded-full flex items-center justify-center text-[11px] text-white shadow" style="background:${m.elementColor}">
                ${m.elementIcon || '📜'}
              </span>
              <span class="text-xs font-black text-stone-900">【經典原文奧義】</span>
            </div>
            <div class="flex items-center gap-1">${tagBadges}</div>
          </div>
          <p class="font-serif font-black text-sm sm:text-base text-stone-900 leading-snug pl-1 border-l-4 border-amber-500">
            「${m.quote}」
          </p>
        </div>

        <!-- 5. 招式二（DSE 論證解析：諭體 → 本體 ＋ 應試錦囊） -->
        <div class="rounded-xl bg-white/80 backdrop-blur-sm border border-amber-500/40 p-2.5 mb-2.5 shadow-sm space-y-1.5">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-1.5">
              <span class="w-5 h-5 rounded-full flex items-center justify-center text-[11px] text-white shadow" style="background:${m.elementColor}">${m.elementIcon || '⚡'}</span>
              <span class="w-5 h-5 rounded-full flex items-center justify-center text-[11px] bg-amber-500 text-white shadow">★</span>
              <span class="text-xs font-black text-stone-900">【DSE 論證解析破陣】</span>
            </div>
            <span class="text-sm font-black text-stone-900">${m.stats?.power || 90}+</span>
          </div>
          <div class="text-xs text-stone-800 leading-relaxed space-y-1">
            <div><span class="inline-block px-1.5 py-0.2 rounded bg-amber-200/80 text-amber-950 font-black mr-1">諭體</span>${m.vehicle}</div>
            <div><span class="inline-block px-1.5 py-0.2 rounded bg-emerald-200/80 text-emerald-950 font-black mr-1">本體</span>${m.tenor}</div>
          </div>
          <div class="pt-1 border-t border-amber-400/30 text-[11.5px] text-amber-950 font-bold leading-snug">
            💡 <span class="underline decoration-amber-500">DSE 考點錦囊</span>：${m.examTip}
          </div>
        </div>

        <!-- 6. Pokémon 卡片底部欄：三維能力值 ＋ 稀有度星標 -->
        <div class="flex items-center justify-between px-2 py-1.5 rounded-lg bg-stone-900/90 text-amber-100 text-[11px] font-black">
          <div class="flex items-center gap-2.5">
            <span>考頻 <b class="text-amber-300">${m.stats?.exam || 95}</b></span>
            <span>說服 <b class="text-sky-300">${m.stats?.power || 90}</b></span>
            <span>畫面 <b class="text-emerald-300">${m.stats?.vivid || 92}</b></span>
          </div>
          <div class="flex items-center gap-1 text-amber-300 tracking-wider">
            <span>《勸學》圖鑑</span>
            <span class="px-1.5 py-0.2 rounded bg-amber-400 text-stone-950 text-[10px] font-black">${rarity}</span>
          </div>
        </div>

      </div>
      <!-- 全卡全息雷射光膜＋金屬掃光 -->
      <div class="pkmn-holo-overlay"></div>
      <div class="pkmn-holo-sweep"></div>
    </div>
  `;
}

/**
 * 中間插畫窗內部繪圖（無重複外框，讓整張大卡融為一體！）
 */
function wrapInnerArt(id, bgTop, bgBottom, accentColor, innerSvg) {
  return `<svg viewBox="0 0 200 144" class="w-full h-full block">
    <defs>
      <linearGradient id="bg_${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgTop}"/>
        <stop offset="50%" stop-color="#FFFFFF"/>
        <stop offset="100%" stop-color="${bgBottom}"/>
      </linearGradient>
      <radialGradient id="halo_${id}" cx="50%" cy="52%" r="52%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95"/>
        <stop offset="58%" stop-color="${accentColor}" stop-opacity="0.24"/>
        <stop offset="100%" stop-color="${accentColor}" stop-opacity="0"/>
      </radialGradient>
      <pattern id="prismGrid_${id}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
        <path d="M 14 0 L 0 0 0 14" fill="none" stroke="${accentColor}" stroke-width="0.5" stroke-opacity="0.16"/>
        <circle cx="7" cy="7" r="1.2" fill="#FBBF24" fill-opacity="0.3"/>
      </pattern>
    </defs>
    <rect x="0" y="0" width="200" height="144" fill="url(#bg_${id})"/>
    <rect x="0" y="0" width="200" height="144" fill="url(#prismGrid_${id})"/>
    <circle cx="100" cy="74" r="68" fill="url(#halo_${id})"/>
    <circle cx="100" cy="74" r="54" fill="none" stroke="${accentColor}" stroke-width="1.2" stroke-opacity="0.28" stroke-dasharray="5 4"/>
    <g transform="translate(10, 7)">
      ${innerSvg}
    </g>
    <g fill="#FBBF24">
      <path class="holo-sparkle-dot" style="animation-delay:0s" d="M22 30 L24 36 L30 38 L24 40 L22 46 L20 40 L14 38 L20 36 Z"/>
      <path class="holo-sparkle-dot" style="animation-delay:0.7s" d="M178 28 L180 35 L187 37 L180 39 L178 46 L176 39 L169 37 L176 35 Z"/>
      <path class="holo-sparkle-dot" style="animation-delay:1.3s" d="M172 114 L174 119 L179 121 L174 123 L172 128 L170 123 L165 121 L170 119 Z"/>
      <circle class="holo-sparkle-dot" style="animation-delay:0.4s" cx="28" cy="118" r="2.8" fill="#38BDF8"/>
      <circle class="holo-sparkle-dot" style="animation-delay:1.6s" cx="154" cy="20" r="2.5" fill="#F43F5E"/>
    </g>
  </svg>`;
}

function getMetaphorSVG(id) {
  const uid = `m${id}`;
  const arts = {
    1: wrapInnerArt(1, '#DBEAFE', '#93C5FD', '#1E3A8A', `
      <defs>
        <linearGradient id="${uid}c" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#60A5FA"/><stop offset="50%" stop-color="#1D4ED8"/><stop offset="100%" stop-color="#172554"/></linearGradient>
        <linearGradient id="${uid}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#92400E"/><stop offset="100%" stop-color="#451A03"/></linearGradient>
      </defs>
      <path d="M88 18 C126 18, 152 54, 158 98 C128 86, 104 98, 70 106 C82 70, 70 40, 88 18 Z" fill="url(#${uid}c)" stroke="#172554" stroke-width="2.8"/>
      <path d="M92 25 C118 33, 134 58, 140 88" stroke="#BFDBFE" stroke-width="2.5" stroke-linecap="round" fill="none" opacity="0.85"/>
      <circle cx="90" cy="24" r="8" fill="#F59E0B" stroke="#78350F" stroke-width="2.2"/>
      <circle cx="90" cy="24" r="3.5" fill="#FEF3C7"/>
      <ellipse cx="50" cy="76" rx="28" ry="9.5" fill="#1D4ED8" stroke="#1E3A8A" stroke-width="2.4"/>
      <path d="M22 76 L29 112 Q50 122 71 112 L78 76 Z" fill="url(#${uid}p)" stroke="#292524" stroke-width="2.4"/>
      <path d="M25 86 Q50 94 75 86" stroke="#FBBF24" stroke-width="2" fill="none"/>
      <path d="M38 72 C20 50, 25 30, 44 45 C47 28, 62 27, 60 49 C74 39, 77 61, 59 72 Z" fill="#16A34A" stroke="#052E16" stroke-width="2"/>
      <circle cx="50" cy="39" r="5.5" fill="#3B82F6"/>
    `),

    2: wrapInnerArt(2, '#E0F2FE', '#7DD3FC', '#0284C7', `
      <defs>
        <linearGradient id="${uid}ice" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="45%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#0369A1"/></linearGradient>
      </defs>
      <path d="M16 102 Q45 84 74 100 T130 98 T166 104 L166 118 Q90 124 16 116 Z" fill="#0284C7" opacity="0.88"/>
      <path d="M24 106 Q55 94 86 106 T156 104" stroke="#E0F2FE" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <polygon points="90,12 130,44 117,97 63,97 50,44" fill="url(#${uid}ice)" stroke="#0C4A6E" stroke-width="2.8"/>
      <polygon points="90,12 110,48 90,97 70,48" fill="#FFFFFF" opacity="0.55"/>
      <polygon points="130,44 150,66 133,97 117,97" fill="#7DD3FC" stroke="#0369A1" stroke-width="2.4"/>
      <polygon points="50,44 32,68 47,97 63,97" fill="#38BDF8" stroke="#0369A1" stroke-width="2.4"/>
      <g stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round">
        <line x1="90" y1="35" x2="90" y2="67"/><line x1="74" y1="51" x2="106" y2="51"/>
        <line x1="79" y1="40" x2="101" y2="62"/><line x1="101" y1="40" x2="79" y2="62"/>
      </g>
    `),

    3: wrapInnerArt(3, '#FFEDD5', '#FDBA74', '#C2410C', `
      <defs>
        <radialGradient id="${uid}sun" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FEF08A"/><stop offset="65%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#EA580C" stop-opacity="0"/></radialGradient>
      </defs>
      <circle cx="138" cy="32" r="32" fill="url(#${uid}sun)"/>
      <circle cx="138" cy="32" r="14" fill="#F59E0B" stroke="#B45309" stroke-width="2.4"/>
      <path d="M38 108 Q22 72 52 48 Q42 82 64 96 Q84 114 116 96 Q136 82 126 50 Q152 78 134 112 Q90 124 38 108 Z" fill="#EA580C" opacity="0.9"/>
      <path d="M52 108 Q44 84 64 72 Q62 92 86 102 Q112 102 118 76 Q132 94 120 112 Z" fill="#FACC15"/>
      <circle cx="86" cy="68" r="37" fill="none" stroke="#78350F" stroke-width="11"/>
      <circle cx="86" cy="68" r="37" fill="none" stroke="#FBBF24" stroke-width="3" stroke-dasharray="10 6"/>
      <g stroke="#78350F" stroke-width="5" stroke-linecap="round">
        <line x1="86" y1="34" x2="86" y2="102"/><line x1="52" y1="68" x2="120" y2="68"/>
        <line x1="62" y1="44" x2="110" y2="92"/><line x1="110" y1="44" x2="62" y2="92"/>
      </g>
      <circle cx="86" cy="68" r="10" fill="#FEF3C7" stroke="#451A03" stroke-width="2.8"/>
    `),

    4: wrapInnerArt(4, '#DCFCE7', '#86EFAC', '#15803D', `
      <rect x="20" y="78" width="140" height="25" rx="5" fill="#B45309" stroke="#451A03" stroke-width="2.8"/>
      <line x1="22" y1="90" x2="158" y2="90" stroke="#111827" stroke-width="3.8" stroke-dasharray="9 4"/>
      <path d="M52 34 Q82 16 118 34 L126 58 Q88 68 48 58 Z" fill="#1F2937" stroke="#111827" stroke-width="2.8"/>
      <circle cx="85" cy="44" r="14" fill="#F59E0B" stroke="#78350F" stroke-width="2.4"/>
      <circle cx="85" cy="44" r="5" fill="#111827"/>
      <line x1="120" y1="50" x2="154" y2="90" stroke="#111827" stroke-width="2.4"/>
      <circle cx="154" cy="90" r="5" fill="#111827"/>
    `),

    5: wrapInnerArt(5, '#FEF3C7', '#FDE68A', '#B45309', `
      <defs>
        <linearGradient id="${uid}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="45%" stop-color="#FBBF24"/><stop offset="100%" stop-color="#B45309"/></linearGradient>
      </defs>
      <rect x="38" y="84" width="12" height="30" rx="3" fill="#78350F"/>
      <rect x="88" y="84" width="12" height="30" rx="3" fill="#78350F"/>
      <circle cx="69" cy="76" r="30" fill="#A8A29E" stroke="#44403C" stroke-width="3.2"/>
      <circle cx="69" cy="76" r="18" fill="none" stroke="#57534E" stroke-width="2" stroke-dasharray="6 5"/>
      <g transform="translate(108,58) rotate(-35)">
        <polygon points="0,-54 9,14 -9,14" fill="url(#${uid}b)" stroke="#78350F" stroke-width="2.4"/>
        <line x1="0" y1="-48" x2="0" y2="12" stroke="#FFFFFF" stroke-width="2"/>
        <rect x="-18" y="13" width="36" height="8" rx="3" fill="#92400E" stroke="#451A03" stroke-width="2"/>
        <rect x="-5" y="21" width="10" height="20" rx="2" fill="#1E3A8A"/>
        <circle cx="0" cy="43" r="6" fill="#F59E0B" stroke="#78350F" stroke-width="2"/>
      </g>
    `),

    6: wrapInnerArt(6, '#EDE9FE', '#DDD6FE', '#6D28D9', `
      <path d="M28 32 H70 L49 65 L70 98 H28 L49 65 Z" fill="#F3F4F6" stroke="#6B7280" stroke-width="2.8"/>
      <path d="M36 96 L49 77 L62 96 Z" fill="#9CA3AF"/>
      <circle cx="38" cy="21" r="8" fill="#CBD5E1" opacity="0.85"/><circle cx="56" cy="18" r="10" fill="#CBD5E1" opacity="0.85"/>
      <path d="M77 65 H91 M86 59 L92 65 L86 71" stroke="#7C3AED" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <g transform="translate(128,64)">
        <rect x="-27" y="-36" width="54" height="72" rx="5" fill="#FBBF24" stroke="#78350F" stroke-width="2.8"/>
        <line x1="-13" y1="-35" x2="-13" y2="35" stroke="#B45309" stroke-width="1.8"/>
        <line x1="0" y1="-35" x2="0" y2="35" stroke="#B45309" stroke-width="1.8"/>
        <line x1="13" y1="-35" x2="13" y2="35" stroke="#B45309" stroke-width="1.8"/>
        <rect x="-29" y="-39" width="58" height="6" rx="2" fill="#451A03"/>
        <rect x="-29" y="33" width="58" height="6" rx="2" fill="#451A03"/>
        <rect x="-27" y="-14" width="54" height="5" fill="#DC2626"/>
        <rect x="-27" y="10" width="54" height="5" fill="#DC2626"/>
      </g>
    `),

    7: wrapInnerArt(7, '#CCFBF1', '#99F6E4', '#0F766E', `
      <path d="M14 114 L74 36 L118 114 Z" fill="#0F766E" stroke="#134E4A" stroke-width="2.8"/>
      <path d="M84 114 L132 54 L168 114 Z" fill="#14B8A6" stroke="#134E4A" stroke-width="2.4"/>
      <rect x="63" y="27" width="22" height="13" fill="#FEF3C7" stroke="#78350F" stroke-width="2"/>
      <path d="M52 29 Q74 11 96 29 Z" fill="#B91C1C" stroke="#7F1D1D" stroke-width="2.4"/>
      <path d="M96 29 L160 18 L160 44 Z" fill="#FDE047" opacity="0.38"/>
      <circle cx="152" cy="27" r="8" fill="#FDE68A" stroke="#D97706" stroke-width="2"/>
    `),

    8: wrapInnerArt(8, '#CCFBF1', '#5EEAD4', '#0D9488', `
      <path d="M22 114 L78 44 L134 114 Z" fill="#0D9488" stroke="#115E59" stroke-width="2.8"/>
      <line x1="78" y1="16" x2="78" y2="48" stroke="#451A03" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M78 18 Q106 12 126 24 Q106 32 78 34 Z" fill="#DC2626" stroke="#7F1D1D" stroke-width="2"/>
      <circle cx="78" cy="26" r="24" fill="none" stroke="#F59E0B" stroke-width="2.2" stroke-dasharray="5 5"/>
      <circle cx="78" cy="26" r="42" fill="none" stroke="#F59E0B" stroke-width="1.8" stroke-dasharray="5 7" opacity="0.7"/>
    `),

    9: wrapInnerArt(9, '#E0F2FE', '#7DD3FC', '#0369A1', `
      <path d="M16 42 Q56 26 92 44 T156 36" stroke="#38BDF8" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <path d="M20 68 Q68 54 106 70 T164 64" stroke="#0284C7" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <circle cx="56" cy="66" r="14" fill="#FEF3C7" stroke="#92400E" stroke-width="2.6"/>
      <path d="M78 44 A26 26 0 0 1 78 88" stroke="#F59E0B" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <path d="M98 32 A40 40 0 0 1 98 100" stroke="#EA580C" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <path d="M120 20 A54 54 0 0 1 120 112" stroke="#DC2626" stroke-width="4" fill="none" stroke-linecap="round"/>
    `),

    10: wrapInnerArt(10, '#FEF3C7', '#FCD34D', '#B45309', `
      <line x1="12" y1="42" x2="48" y2="42" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>
      <rect x="40" y="54" width="50" height="28" rx="6" fill="#B45309" stroke="#451A03" stroke-width="2.8"/>
      <path d="M36 54 Q65 28 94 54 Z" fill="#B91C1C" stroke="#7F1D1D" stroke-width="2.4"/>
      <circle cx="65" cy="90" r="19" fill="#FEF3C7" stroke="#78350F" stroke-width="4.5"/>
      <path d="M94 76 Q116 74 128 48 Q136 30 154 40 Q144 54 142 72 L152 104 L138 104 L133 84 L110 84 L104 104 L92 104 Z" fill="#78350F" stroke="#292524" stroke-width="2.4"/>
    `),

    11: wrapInnerArt(11, '#DBEAFE', '#93C5FD', '#1D4ED8', `
      <path d="M14 94 Q44 74 74 94 T134 94 T168 94 L168 116 L14 116 Z" fill="#1D4ED8"/>
      <path d="M34 72 Q90 104 146 70 L134 90 Q90 106 46 90 Z" fill="#92400E" stroke="#451A03" stroke-width="2.8"/>
      <line x1="88" y1="20" x2="88" y2="80" stroke="#451A03" stroke-width="3.8"/>
      <path d="M90 24 Q134 40 126 68 L90 68 Z" fill="#FFFBEB" stroke="#B45309" stroke-width="2.4"/>
      <line x1="68" y1="82" x2="46" y2="110" stroke="#F59E0B" stroke-width="4.5" stroke-linecap="round"/>
    `),

    12: wrapInnerArt(12, '#FEF9C3', '#FDE047', '#A16207', `
      <rect x="20" y="94" width="28" height="16" rx="5" fill="#78716C" stroke="#292524" stroke-width="2.4"/>
      <rect x="54" y="76" width="28" height="16" rx="5" fill="#A16207" stroke="#451A03" stroke-width="2.4"/>
      <rect x="88" y="58" width="28" height="16" rx="5" fill="#D97706" stroke="#78350F" stroke-width="2.4"/>
      <rect x="122" y="40" width="34" height="16" rx="5" fill="#F59E0B" stroke="#78350F" stroke-width="2.4"/>
      <line x1="146" y1="14" x2="146" y2="40" stroke="#78350F" stroke-width="3.2"/>
      <polygon points="148,14 170,21 148,28" fill="#DC2626"/>
    `),

    13: wrapInnerArt(13, '#ECFCCB', '#BEF264', '#4D7C0F', `
      <path d="M44 36 Q54 16 76 22 Q94 10 114 24 Q132 22 134 40 Q122 48 54 46 Z" fill="#475569"/>
      <g stroke="#38BDF8" stroke-width="2.8" stroke-linecap="round">
        <line x1="66" y1="52" x2="60" y2="66"/><line x1="90" y1="52" x2="84" y2="66"/><line x1="114" y1="52" x2="108" y2="66"/>
      </g>
      <path d="M22 112 L90 40 L158 112 Z" fill="#4D7C0F" stroke="#1A2E05" stroke-width="2.8"/>
      <path d="M52 112 L90 64 L128 112 Z" fill="#84CC16" opacity="0.55"/>
    `),

    14: wrapInnerArt(14, '#E0F2FE', '#7DD3FC', '#0284C7', `
      <path d="M30 20 Q50 54 90 74" stroke="#38BDF8" stroke-width="6.5" fill="none" stroke-linecap="round"/>
      <path d="M90 16 L90 74" stroke="#0EA5E9" stroke-width="7.5" fill="none" stroke-linecap="round"/>
      <path d="M150 20 Q130 54 90 74" stroke="#38BDF8" stroke-width="6.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="90" cy="94" rx="68" ry="21" fill="#0369A1" stroke="#0C4A6E" stroke-width="2.8"/>
      <ellipse cx="90" cy="92" rx="44" ry="11" fill="none" stroke="#BAE6FD" stroke-width="2.6"/>
    `),

    15: wrapInnerArt(15, '#D1FAE5', '#6EE7B7', '#047857', `
      <ellipse cx="90" cy="98" rx="62" ry="18" fill="#065F46" stroke="#022C22" stroke-width="2.8"/>
      <ellipse cx="90" cy="98" rx="38" ry="9" fill="#10B981" opacity="0.55"/>
      <path d="M58 96 C46 70, 80 66, 76 44 C72 22, 112 18, 122 34 C128 44, 114 56, 102 50 C110 72, 128 82, 114 100" fill="none" stroke="#059669" stroke-width="13" stroke-linecap="round"/>
      <path d="M58 96 C46 70, 80 66, 76 44 C72 22, 112 18, 122 34" fill="none" stroke="#FDE047" stroke-width="2.8" stroke-dasharray="6 5"/>
      <circle cx="122" cy="34" r="10" fill="#047857" stroke="#022C22" stroke-width="2.4"/>
      <circle cx="146" cy="22" r="8" fill="#F59E0B" stroke="#FEF08A" stroke-width="2.4"/>
    `),

    16: wrapInnerArt(16, '#FFE4E6', '#FDA4AF', '#BE123C', `
      <polygon points="56,14 38,50 54,50 44,76 74,40 58,40" fill="#FACC15" stroke="#B45309" stroke-width="2"/>
      <ellipse cx="104" cy="94" rx="46" ry="20" fill="#BE123C" stroke="#4C0519" stroke-width="2.8"/>
      <circle cx="136" cy="78" r="14" fill="#E11D48" stroke="#4C0519" stroke-width="2.4"/>
      <line x1="131" y1="78" x2="141" y2="78" stroke="#FFF" stroke-width="2.4"/>
      <text x="128" y="52" fill="#9F1239" font-weight="900" font-size="18">Z</text>
      <text x="142" y="36" fill="#BE123C" font-weight="900" font-size="22">Z</text>
    `),

    17: wrapInnerArt(17, '#FEF3C7', '#FCD34D', '#B45309', `
      <line x1="20" y1="104" x2="164" y2="104" stroke="#78350F" stroke-width="4.5" stroke-linecap="round"/>
      <g fill="#F59E0B">
        <circle cx="34" cy="104" r="4.5"/><circle cx="66" cy="104" r="4.5"/><circle cx="98" cy="104" r="4.5"/><circle cx="130" cy="104" r="4.5"/><circle cx="156" cy="104" r="6.5" fill="#DC2626"/>
      </g>
      <rect x="34" y="54" width="44" height="28" rx="6" fill="#D97706" stroke="#78350F" stroke-width="2.8"/>
      <circle cx="56" cy="88" r="14" fill="#FEF3C7" stroke="#78350F" stroke-width="3.8"/>
      <path d="M84 72 L120 72 L132 48 L144 54 L136 76 L136 98 L124 98 L124 82 L96 82 L96 98 L84 98 Z" fill="#92400E" stroke="#451A03" stroke-width="2.4"/>
    `),

    18: wrapInnerArt(18, '#F5F5F4', '#D6D3D1', '#78716C', `
      <rect x="28" y="64" width="124" height="36" rx="14" fill="#78716C" stroke="#44403C" stroke-width="2.8"/>
      <ellipse cx="144" cy="82" rx="10" ry="18" fill="#A8A29E" stroke="#44403C" stroke-width="2.4"/>
      <path d="M74 64 L82 76 L76 84" stroke="#292524" stroke-width="2.8" fill="none"/>
      <g transform="translate(86,34) rotate(22)">
        <rect x="-22" y="-5" width="32" height="10" rx="3" fill="#B45309" stroke="#451A03" stroke-width="2"/>
        <polygon points="10,-4 28,0 10,4" fill="#D6D3D1" stroke="#44403C" stroke-width="2"/>
      </g>
    `),

    19: wrapInnerArt(19, '#FEF3C7', '#FDE047', '#D97706', `
      <path d="M48 20 H132 V108 H48 Z" fill="#1C1917" stroke="#D97706" stroke-width="3.6"/>
      <path d="M64 44 Q90 28 116 44 M64 68 Q90 52 116 68 M64 92 Q90 76 116 92" stroke="#FACC15" stroke-width="3.8" fill="none" stroke-linecap="round"/>
      <g transform="translate(132,56) rotate(-35)">
        <rect x="-6" y="-26" width="12" height="34" rx="3" fill="#B45309" stroke="#451A03" stroke-width="2"/>
        <polygon points="-5,8 5,8 0,24" fill="#FEF08A" stroke="#D97706" stroke-width="2"/>
      </g>
    `),

    20: wrapInnerArt(20, '#FEE2E2', '#FECACA', '#991B1B', `
      <rect x="14" y="16" width="70" height="94" rx="10" fill="#FFFBEB" stroke="#D97706" stroke-width="2.4"/>
      <path d="M48 28 C36 44, 62 54, 48 72 C40 82, 52 92, 48 100" stroke="#059669" stroke-width="10" fill="none" stroke-linecap="round"/>
      <circle cx="48" cy="28" r="5.5" fill="#F59E0B"/>
      <ellipse cx="48" cy="100" rx="22" ry="6.5" fill="#38BDF8"/>
      <rect x="96" y="16" width="70" height="94" rx="10" fill="#FEE2E2" stroke="#DC2626" stroke-width="2.4"/>
      <ellipse cx="131" cy="68" rx="20" ry="14" fill="#DC2626" stroke="#7F1D1D" stroke-width="2.4"/>
      <circle cx="123" cy="62" r="3" fill="#FFF"/><circle cx="139" cy="62" r="3" fill="#FFF"/>
      <g stroke="#991B1B" stroke-width="3.2" stroke-linecap="round" fill="none">
        <path d="M114 58 Q102 42 114 36"/><path d="M148 58 Q160 42 148 36"/>
        <line x1="112" y1="68" x2="100" y2="74"/><line x1="114" y1="76" x2="104" y2="86"/><line x1="120" y1="80" x2="112" y2="94"/>
        <line x1="150" y1="68" x2="162" y2="74"/><line x1="148" y1="76" x2="158" y2="86"/><line x1="142" y1="80" x2="150" y2="94"/>
      </g>
    `)
  };
  return arts[id] || arts[1];
}
