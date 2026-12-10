(() => {
  'use strict';

  const WORLD = { width: 3200, height: 2200, cx: 1600, cy: 1100, rx: 1450, ry: 980 };
  const GAME_MINUTES_PER_SECOND = 1.4;
  const SAVE_KEY = 'wyspa-rozbitka-save-v1';
  const BACKUP_SAVE_KEY = `${SAVE_KEY}-backup`;
  const CONTROLS_KEY = 'wyspa-rozbitka-controls-v1';
  const LEGACY_MAP_COLUMNS = 48;
  const LEGACY_MAP_ROWS = 34;
  const MAP_COLUMNS = 64;
  const MAP_ROWS = 44;
  const MAP_CELL_SIZE = 50;
  const MAP_CELLS = MAP_COLUMNS * MAP_ROWS;
  const MAX_MAP_MARKERS = 8;
  const START = { x: 1200, y: 1300 };
  const SPRING = { x: 1190, y: 865 };
  const SIGNAL = { x: 410, y: 900 };
  const WRECK = { x: 1760, y: 550 };
  const CAVE_ENTRY = { x: 835, y: 720 };
  const CAVE = { columns: 29, rows: 19, tile: 40, width: 1160, height: 760 };
  const CAVE_START = { x: 2.5 * CAVE.tile, y: 9.5 * CAVE.tile };
  const CAVE_RELIC = { x: 26.5 * CAVE.tile, y: 6.5 * CAVE.tile };
  const BIOMES = [
    { id: 'shore', name: 'Plaża rozbitków', description: 'Słoneczny pas piasku przy brzegu.', color: '#d9bd7a' },
    { id: 'forest', name: 'Tropikalny las', description: 'Ciepły las pełen drewna, owoców i śladów zwierząt.', color: '#4d8053' },
    { id: 'highlands', name: 'Skaliste wzgórza', description: 'Kamieniste wzniesienia z widokiem na wyspę.', color: '#89917b' },
    { id: 'marsh', name: 'Mgliste mokradła', description: 'Wilgotne zarośla i płytkie rozlewiska.', color: '#577c70' }
  ];
  const CREATURE_INFO = {
    crab: { name: 'krab', journal: 'Kraby z plaży', text: 'Małe kraby przemykają po piasku i chowają się, gdy ktoś podejdzie zbyt blisko.' },
    lizard: { name: 'jaszczurka', journal: 'Jaszczurki lasu', text: 'Szybkie jaszczurki wygrzewają się na kamieniach, po czym błyskawicznie uciekają w zarośla.' },
    bird: { name: 'ptak', journal: 'Ptaki wzgórz', text: 'Ptaki krążą nad skalistymi wzgórzami i ostrzegają las swoim krótkim trelem.' }
  };
  const LANDMARKS = [
    { id: 'base', name: 'Brzeg rozbitka', x: START.x, y: START.y, description: 'Piaszczysty brzeg, na który wyrzuciły cię fale.' },
    { id: 'spring', name: 'Źródło w głębi wyspy', x: SPRING.x, y: SPRING.y, description: 'Czysta woda — bezpieczne miejsce na uzupełnienie sił.' },
    { id: 'wreck', name: 'Wrak łodzi', x: WRECK.x, y: WRECK.y, description: 'Rozbita łódź skrywa zapasy i ślad poprzedniej wyprawy.' },
    { id: 'signal', name: 'Punkt sygnałowy', x: SIGNAL.x, y: SIGNAL.y, description: 'Wysoki, odsłonięty brzeg. Idealne miejsce, by wezwać pomoc.' },
    { id: 'cave', name: 'Wejście do groty', x: CAVE_ENTRY.x, y: CAVE_ENTRY.y, description: 'Wąskie pęknięcie w skale prowadzi pod wyspę. Z wnętrza dobiega głuchy, regularny szmer.' }
  ];
  const HOTBAR_ITEMS = ['berries', 'coconut', 'water', 'spear', 'wood'];
  const INVENTORY_ITEMS = ['wood', 'stone', 'fiber', 'berries', 'coconut', 'water', 'rawMeat', 'cookedMeat', 'axe', 'spear', 'bandage', 'campfireKit', 'barricadeKit', 'spikeTrapKit', 'shelterKit', 'signalKit', 'crystal'];
  const ITEM_INFO = {
    wood: { label: 'Drewno', icon: 'wood', category: 'Surowiec', description: 'Suche gałęzie i kawałki drewna do wytwarzania.' },
    stone: { label: 'Kamień', icon: 'stone', category: 'Surowiec', description: 'Twardy materiał na narzędzia i ognisko.' },
    fiber: { label: 'Włókno', icon: 'fiber', category: 'Surowiec', description: 'Giętkie włókno roślinne, przydatne do wiązania.' },
    berries: { label: 'Jagody', icon: 'berries', category: 'Jedzenie', description: 'Słodkie owoce, które szybko zaspokajają głód.' },
    coconut: { label: 'Kokos', icon: 'coconut', category: 'Jedzenie', description: 'Pożywienie i trochę płynu w jednej twardej łupinie.' },
    water: { label: 'Woda', icon: 'water', category: 'Zaopatrzenie', description: 'Czysta woda do ugaszenia pragnienia.' },
    rawMeat: { label: 'Surowe mięso', icon: 'rawMeat', category: 'Jedzenie', description: 'Upolowane mięso. Można je zjeść od razu albo upiec przy ognisku.' },
    cookedMeat: { label: 'Pieczone mięso', icon: 'cookedMeat', category: 'Jedzenie', description: 'Pożywny posiłek odzyskany z ogniska.' },
    crystal: { label: 'Kryształ', icon: 'crystal', category: 'Znalezisko', description: 'Chłodno świecący minerał z podziemnej groty.' },
    axe: { label: 'Kamienny topór', icon: 'axe', category: 'Narzędzie', description: 'Wyposażony topór zwiększa ilość zbieranego drewna.' },
    spear: { label: 'Włócznia z krzemieniem', icon: 'spear', category: 'Broń', description: 'Prosta broń do polowania i odpierania zombie. Atakuj klawiszem F, gdy cel jest blisko.' },
    bandage: { label: 'Opatrunek', icon: 'bandage', category: 'Leczenie', description: 'Opatrz rany, aby odzyskać 28 punktów zdrowia.' },
    campfireKit: { label: 'Zestaw ogniska', icon: 'fire', category: 'Budowanie', description: 'Kliknij ten zestaw, by rozpalić ognisko w swoim miejscu.' },
    barricadeKit: { label: 'Barykada', icon: 'barricade', category: 'Budowanie', description: 'Postaw drewnianą zaporę, która blokuje ruch i spowalnia nocne zombie.' },
    spikeTrapKit: { label: 'Pułapka kolcowa', icon: 'trap', category: 'Budowanie', description: 'Pułapka rani zombie, które przez nią przechodzą. Ma trzy ładunki.' },
    shelterKit: { label: 'Schronienie', icon: 'shelter', category: 'Budowanie', description: 'Wejdź w jego pobliże, by ukryć się przed nocnymi zombie.' },
    signalKit: { label: 'Zestaw sygnałowy', icon: 'signal', category: 'Cel wyprawy', description: 'Zanieś go do punktu sygnałowego na zachodzie wyspy.' }
  };
  const RECIPES = {
    axe: { cost: { wood: 3, stone: 2 }, label: 'Kamienny topór', output: 'axe', icon: 'axe' },
    spear: { cost: { wood: 2, stone: 2, fiber: 1 }, label: 'Włócznia z krzemieniem', output: 'spear', icon: 'spear' },
    bandage: { cost: { fiber: 2, berries: 1 }, label: 'Opatrunek', output: 'bandage', icon: 'bandage' },
    campfire: { cost: { wood: 4, stone: 3 }, label: 'Ognisko', output: 'campfireKit', icon: 'fire' },
    signal: { cost: { wood: 6, fiber: 4, stone: 3 }, label: 'Zestaw sygnałowy', output: 'signalKit', icon: 'signal' },
    barricade: { cost: { wood: 4, fiber: 2 }, label: 'Barykada', output: 'barricadeKit', icon: 'barricade' },
    spikeTrap: { cost: { wood: 3, stone: 2, fiber: 1 }, label: 'Pułapka kolcowa', output: 'spikeTrapKit', icon: 'trap' },
    shelter: { cost: { wood: 8, fiber: 5 }, label: 'Schronienie', output: 'shelterKit', icon: 'shelter' }
  };
  const CONTROL_ACTIONS = [
    { id: 'up', label: 'Ruch w górę', key: 'KeyW' },
    { id: 'down', label: 'Ruch w dół', key: 'KeyS' },
    { id: 'left', label: 'Ruch w lewo', key: 'KeyA' },
    { id: 'right', label: 'Ruch w prawo', key: 'KeyD' },
    { id: 'sprint', label: 'Sprint', key: 'ShiftLeft' },
    { id: 'attack', label: 'Atak włócznią', key: 'KeyF' },
    { id: 'dodge', label: 'Unik / przewrót', key: 'Space' },
    { id: 'block', label: 'Blok', key: 'KeyR' },
    { id: 'interact', label: 'Interakcja', key: 'KeyE' },
    { id: 'use', label: 'Użyj przedmiotu', key: 'KeyQ' },
    { id: 'inventory', label: 'Plecak', key: 'KeyI' },
    { id: 'crafting', label: 'Rzemiosło', key: 'KeyC' },
    { id: 'map', label: 'Mapa', key: 'KeyM' },
    { id: 'journal', label: 'Dziennik', key: 'KeyJ' },
    { id: 'pause', label: 'Pauza / zamknij panel', key: 'Escape' },
    { id: 'save', label: 'Zapisz grę', key: 'F5' },
    { id: 'slot1', label: 'Szybki pasek · 1', key: 'Digit1' },
    { id: 'slot2', label: 'Szybki pasek · 2', key: 'Digit2' },
    { id: 'slot3', label: 'Szybki pasek · 3', key: 'Digit3' },
    { id: 'slot4', label: 'Szybki pasek · 4', key: 'Digit4' },
    { id: 'slot5', label: 'Szybki pasek · 5', key: 'Digit5' }
  ];
  const DEFAULT_BINDINGS = Object.fromEntries(CONTROL_ACTIONS.map((action) => [action.id, action.key]));
  const ITEM_ICON_PATHS = {
    wood: '<path d="M7 8h15a4 4 0 0 1 0 8H7z"/><path d="M7 8v8M22 8v8M10 10v4M18 10v4"/><path d="M7 12H4"/>',
    stone: '<path d="m16 4 9 5-2 12-10 5-9-6 2-11z"/><path d="m11 10 4 2-2 5M19 11l-4 1"/>',
    fiber: '<path d="M6 24c-4-7 7-8 3-15-2-4 3-7 6-4 3 3-2 7 1 10s8 0 10 5"/><path d="M8 26c2-5 11-2 12-9"/>',
    berries: '<path d="M16 8c-5-3-10 1-9 6 0 5 4 9 9 9s9-4 9-9c1-5-4-9-9-6z"/><path d="M16 8c-1-4 2-6 6-6-1 4-3 6-6 6z"/><path d="M11 13h.1M17 16h.1M13 20h.1"/>',
    coconut: '<path d="M8 7c-5 4-5 12 0 17 4 4 12 4 16 0 4-5 3-13-2-17-4-3-10-3-14 0z"/><path d="M12 9c2-2 5-2 7-1"/><circle cx="12" cy="14" r="1"/><circle cx="18" cy="13" r="1"/><circle cx="15" cy="19" r="1"/>',
    water: '<path d="M16 3C13 8 7 14 7 19a9 9 0 0 0 18 0c0-5-6-11-9-16z"/><path d="M12 20c1 2 3 3 5 3"/>',
    rawMeat: '<path d="M5 18c0-6 6-12 13-12 5 0 9 3 9 8 0 7-6 12-13 12-5 0-9-3-9-8z"/><path d="M20 8c2-3 5-3 7-1M8 18c2-2 4-2 6 0"/>',
    cookedMeat: '<path d="M5 18c0-6 6-12 13-12 5 0 9 3 9 8 0 7-6 12-13 12-5 0-9-3-9-8z"/><path d="M10 15h.1M17 20h.1M20 12h.1"/>',
    crystal: '<path d="m16 3 10 8-7 17H9L2 11z"/><path d="m2 11 8 2 6-10 3 18M10 13l-1 15M10 13l9-2 7-1"/>',
    axe: '<path d="M5 25 17 9"/><path d="M15 5c5-3 10-1 12 3l-7 7-6-4z"/><path d="m18 8 4 4"/>',
    fire: '<path d="M6 22 25 22M8 26 23 26"/><path d="M16 21c-6-4-2-8 0-12 1 3 5 5 5 9 0 3-2 5-5 5z"/><path d="M16 21c-2-2-1-4 1-6 2 3 2 5-1 6z"/>',
    barricade: '<path d="M4 23h24M7 23V8h18v15M7 13h18M7 18h18"/><path d="m9 8 4 5m5 0 4-5m-13 10 4 5m5 0 4-5"/>',
    trap: '<path d="M4 24h24M7 21l4-13 4 13 4-13 5 13"/><path d="M6 25v3m20-3v3"/>',
    shelter: '<path d="m3 15 13-11 13 11M7 13v13h18V13M12 26v-8h8v8"/><path d="M4 28h24"/>',
    signal: '<path d="M16 27V15"/><path d="M11 27h10"/><path d="M12 16h8l-1-6h-6z"/><path d="M10 7a9 9 0 0 1 12 0M6 3a15 15 0 0 1 20 0"/>',
    spear: '<path d="M4 27 23 8"/><path d="m19 4 7 1-1 7-5-2-3-3z"/><path d="m7 24 2 2"/>',
    bandage: '<path d="M8 5a4 4 0 0 0-5 5l14 14a4 4 0 0 0 5-5L8 5z"/><path d="m9 13 4-4M14 18l4-4"/><circle cx="8" cy="8" r="1"/><circle cx="19" cy="19" r="1"/>'
  };

  function itemIconSvg(name) {
    const paths = ITEM_ICON_PATHS[name] || ITEM_ICON_PATHS.stone;
    return `<svg class="item-svg" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</g></svg>`;
  }

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const $ = (id) => document.getElementById(id);
  const ui = {
    menu: $('menu-overlay'), pause: $('pause-overlay'), victory: $('victory-overlay'), death: $('death-overlay'),
    start: $('start-button'), continue: $('continue-button'), resume: $('resume-button'),
    menuButton: $('menu-button'), mainMenu: $('main-menu-button'), save: $('save-button'),
    saveStatus: $('save-status'),
    inventoryButton: $('inventory-button'), craftButton: $('craft-button'), settingsButton: $('settings-button'),
    menuSettings: $('menu-settings-button'), pauseSettings: $('pause-settings-button'),
    panelOverlay: $('panel-overlay'), inventoryPanel: $('inventory-panel'), craftingPanel: $('crafting-panel'),
    settingsPanel: $('settings-panel'), keybindList: $('keybind-list'), resetControls: $('reset-controls'),
    seedInput: $('seed-input'), worldSeed: $('world-seed'), hotbar: $('hotbar'),
    victoryMenu: $('victory-menu-button'), restart: $('restart-button'), deathMenu: $('death-menu-button'),
    use: $('use-button'), touchAction: $('touch-action'),
    mapButton: $('map-button'), journalButton: $('journal-button'), atlas: $('atlas-overlay'),
    atlasClose: $('atlas-close'), mapTab: $('map-tab'), journalTab: $('journal-tab'),
    mapView: $('map-view'), journalView: $('journal-view'), mapCanvas: $('world-map'),
    mapInfo: $('map-info'), mapProgress: $('map-progress'), mapWeather: $('map-weather'),
    markerList: $('marker-list'), clearMarkers: $('clear-markers'), journalList: $('journal-list'),
    journalCount: $('journal-count'), soundButton: $('sound-button'),
    volumeSlider: $('volume-slider'), volumeValue: $('volume-value'),
    toast: $('toast'), context: $('context-hint'), objective: $('objective-text'),
    staminaMeter: $('stamina-meter'), staminaValue: $('stamina-value'),
    inventoryDetails: $('inventory-details'), inventoryEquip: $('inventory-equip'),
    inventoryHotbar: $('inventory-hotbar'), recipeList: $('recipe-list'), recipeDetails: $('recipe-details'),
    craftCount: $('craft-count'), toolSlotName: $('tool-slot-name'), weaponSlotName: $('weapon-slot-name'),
    touchAttack: $('touch-attack'), touchDodge: $('touch-dodge'),
    touchBlock: $('touch-block'),
    clock: $('day-clock'), inventory: $('inventory-list'), hotbar: $('hotbar'),
    healthMeter: $('health-meter'), hungerMeter: $('hunger-meter'), thirstMeter: $('thirst-meter'),
    healthValue: $('health-value'), hungerValue: $('hunger-value'), thirstValue: $('thirst-value'),
    statusNote: $('status-note'), toolStatus: $('tool-status'), weather: $('weather-label')
  };
  const mapCtx = ui.mapCanvas.getContext('2d');

  let state = null;
  let nodes = [];
  let caveFloors = new Uint8Array(CAVE.columns * CAVE.rows);
  let terrain = [];
  let groundDetails = [];
  let keys = new Set();
  let selectedSlot = 0;
  let selectedInventoryItem = null;
  let selectedRecipe = 'axe';
  let paused = true;
  let lastFrame = 0;
  let accumulator = 0;
  const FIXED_STEP = 1 / 60;
  const AUTOSAVE_INTERVAL = 8;
  let lastHudUpdate = 0;
  let autosaveTimer = 0;
  let toastTimer = 0;
  let viewWidth = 0;
  let viewHeight = 0;
  let camera = { x: 0, y: 0 };
  let cameraReady = false;
  let cameraLocation = null;
  let playerMotion = { x: 0, y: 0 };
  let resourceImpact = null;
  let inventoryUiBuilt = false;
  let atlasOpen = false;
  let activePanel = null;
  let panelReturnPaused = true;
  let listeningForBinding = null;
  let bindings = { ...DEFAULT_BINDINGS };
  let atlasReturnFocus = null;
  let audioEnabled = false;
  let audioVolume = 0.28;
  let audioContext = null;
  let audioMaster = null;
  let ambientSource = null;
  let ambientGain = null;
  let audioInitialized = false;
  let particles = [];
  let playerAnim = { moving: false, phase: 0, actionUntil: 0, stepClock: 0 };
  let damageFlash = 0;
  let mapScale = 1;
  let mapOffset = { x: 0, y: 0 };
  let mapDpr = 1;
  let explorationClock = 0;
  let lastTrailPosition = { ...START };
  let lastMapSize = { width: 0, height: 0 };
  let mapLandCellCount = 0;
  const inventoryRows = {};
  const hotbarButtons = [];
  const inventorySlots = [];
  const inventoryHotbarButtons = [];
  const recipeButtons = {};

  function makeRandom(seed) {
    let value = seed >>> 0;
    return () => {
      value += 0x6D2B79F5;
      let n = value;
      n = Math.imul(n ^ (n >>> 15), n | 1);
      n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
      return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
    };
  }

  function coastRadius(angle) {
    return 1 + Math.sin(angle * 3 + 0.7) * 0.035 + Math.cos(angle * 5 - 1.1) * 0.025 + Math.sin(angle * 9 + 2) * 0.014;
  }

  function insideIsland(x, y, margin) {
    const dx = (x - WORLD.cx) / WORLD.rx;
    const dy = (y - WORLD.cy) / WORLD.ry;
    const angle = Math.atan2(dy, dx);
    return Math.hypot(dx, dy) < coastRadius(angle) - (margin || 0);
  }

  function isShallowWater(x, y) {
    const dx = (x - WORLD.cx) / WORLD.rx;
    const dy = (y - WORLD.cy) / WORLD.ry;
    const radius = Math.hypot(dx, dy);
    const edge = coastRadius(Math.atan2(dy, dx));
    return radius >= edge - 0.012 && radius < edge + 0.105;
  }

  function canStandOnSurface(x, y, previousX, previousY) {
    if (!insideIsland(x, y, 0.012) && !isShallowWater(x, y)) return false;
    for (const node of nodes) {
      if (node.harvested || (node.type !== 'palm' && node.type !== 'tree' && node.type !== 'rock')) continue;
      const radius = node.type === 'rock' ? 18 : 12;
      const distance = Math.hypot(x - node.x, y - node.y);
      if (distance >= radius) continue;
      const previousDistance = Math.hypot(previousX - node.x, previousY - node.y);
      if (distance <= previousDistance + 0.01) return false;
    }
    for (const structure of state.structures || []) {
      if (structure.type === 'barricade' && barricadeDistance(x, y, structure) < 11) return false;
    }
    return true;
  }

  function barricadeDistance(x, y, structure) {
    const horizontal = structure.facing === 'up' || structure.facing === 'down';
    const ax = structure.x - (horizontal ? 34 : 0);
    const ay = structure.y - (horizontal ? 0 : 34);
    const bx = structure.x + (horizontal ? 34 : 0);
    const by = structure.y + (horizontal ? 0 : 34);
    const lengthSquared = (bx - ax) ** 2 + (by - ay) ** 2;
    const projection = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / lengthSquared, 0, 1);
    return Math.hypot(x - (ax + projection * (bx - ax)), y - (ay + projection * (by - ay)));
  }

  function isPlacementClear(x, y) {
    if (!insideIsland(x, y, 0.06) || isShallowWater(x, y)) return false;
    if (nodes.some((node) => !node.harvested && ['palm', 'tree', 'rock'].includes(node.type) &&
      Math.hypot(node.x - x, node.y - y) < 42)) return false;
    if ((state.structures || []).some((structure) => Math.hypot(structure.x - x, structure.y - y) < 62)) return false;
    return !state.fires.some((fire) => Math.hypot(fire.x - x, fire.y - y) < 50);
  }

  function smoothstep(edge0, edge1, value) {
    const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function biomeAt(x, y) {
    if (Math.hypot(x - START.x, y - START.y) < 190) return BIOMES[0];
    const dx = (x - WORLD.cx) / WORLD.rx;
    const dy = (y - WORLD.cy) / WORLD.ry;
    const coastDistance = Math.hypot(dx, dy) / coastRadius(Math.atan2(dy, dx));
    if (coastDistance > 0.84) return BIOMES[0];
    const highlandDistance = Math.hypot((x - 700) / 610, (y - 760) / 470);
    const marshDistance = Math.hypot((x - 2390) / 570, (y - 1080) / 500);
    const highlands = 1 - smoothstep(0.58, 1.12, highlandDistance);
    const marsh = 1 - smoothstep(0.58, 1.12, marshDistance);
    if (marsh > 0.48 && marsh > highlands) return BIOMES[3];
    if (highlands > 0.48) return BIOMES[2];
    return BIOMES[1];
  }

  function createWildlife(seed) {
    const random = makeRandom(seed ^ 0xC2B2AE35);
    const generated = [];
    let attempts = 0;
    while (generated.length < 24 && attempts < 600) {
      attempts++;
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * 0.96;
      const x = WORLD.cx + Math.cos(angle) * WORLD.rx * radius;
      const y = WORLD.cy + Math.sin(angle) * WORLD.ry * radius;
      if (!insideIsland(x, y, 0.06) || Math.hypot(x - START.x, y - START.y) < 140) continue;
      const biome = biomeAt(x, y);
      if (biome.id === 'shore' && random() < 0.65) {
        generated.push({ id: generated.length, type: 'crab', x, y, homeX: x, homeY: y, phase: random() * 6.28, flee: 0, health: 36, dead: false, respawn: 0 });
      } else if (biome.id === 'highlands' && random() < 0.72) {
        generated.push({ id: generated.length, type: 'bird', x, y, homeX: x, homeY: y, phase: random() * 6.28, flee: 0, health: 36, dead: false, respawn: 0 });
      } else if (biome.id === 'forest' || biome.id === 'marsh') {
        generated.push({ id: generated.length, type: 'lizard', x, y, homeX: x, homeY: y, phase: random() * 6.28, flee: 0, health: 36, dead: false, respawn: 0 });
      }
    }
    return generated;
  }

  function isNight() {
    const minutes = (8 * 60 + state.elapsed * GAME_MINUTES_PER_SECOND) % (24 * 60);
    return minutes >= 20 * 60 || minutes < 5 * 60;
  }

  function createTerrain(seed) {
    const random = makeRandom(seed ^ 0xA13F2C9B);
    terrain = [];
    for (let i = 0; i < 760; i++) {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * 0.91;
      const x = WORLD.cx + Math.cos(angle) * WORLD.rx * radius;
      const y = WORLD.cy + Math.sin(angle) * WORLD.ry * radius;
      if (insideIsland(x, y, 0.025)) terrain.push({ x, y, size: 1 + random() * 2, shade: Math.floor(random() * 4) });
    }
    groundDetails = [];
    for (let i = 0; i < 340; i++) {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * 0.94;
      const x = WORLD.cx + Math.cos(angle) * WORLD.rx * radius;
      const y = WORLD.cy + Math.sin(angle) * WORLD.ry * radius;
      if (insideIsland(x, y, 0.015)) groundDetails.push({ x, y, size: 3 + random() * 5, angle: random() * Math.PI, kind: random() });
    }
  }

  function createNodes(seed) {
    const random = makeRandom(seed ^ 0x85EBCA6B);
    const generated = [];
    const types = ['palm', 'palm', 'tree', 'tree', 'bush', 'bush', 'bush', 'rock', 'rock', 'fiber'];
    let attempts = 0;
    while (generated.length < 165 && attempts < 1800) {
      attempts++;
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * 0.9;
      const x = WORLD.cx + Math.cos(angle) * WORLD.rx * radius;
      const y = WORLD.cy + Math.sin(angle) * WORLD.ry * radius;
      if (!insideIsland(x, y, 0.13) || Math.hypot(x - START.x, y - START.y) < 105 ||
          Math.hypot(x - SPRING.x, y - SPRING.y) < 90 || Math.hypot(x - SIGNAL.x, y - SIGNAL.y) < 90) continue;
      if (Math.hypot(x - CAVE_ENTRY.x, y - CAVE_ENTRY.y) < 90) continue;
      if (generated.some((node) => Math.hypot(node.x - x, node.y - y) < 62)) continue;
      const biome = biomeAt(x, y);
      const pool = biome.id === 'highlands' ? ['rock', 'rock', 'fiber', 'tree', 'bush'] :
        biome.id === 'marsh' ? ['bush', 'bush', 'fiber', 'tree', 'rock'] :
          biome.id === 'shore' ? ['palm', 'palm', 'bush', 'rock', 'fiber'] : types;
      generated.push({ id: generated.length, x, y, type: pool[Math.floor(random() * pool.length)], harvested: false });
    }
    return generated;
  }

  function createCave(seed) {
      const random = makeRandom(seed ^ 0x7F4A7C15);
      const floors = new Uint8Array(CAVE.columns * CAVE.rows);
      const carve = (x, y) => {
        if (x >= 0 && x < CAVE.columns && y >= 0 && y < CAVE.rows) floors[y * CAVE.columns + x] = 1;
      };
      const room = (x, y, rx, ry) => {
        for (let row = y - ry; row <= y + ry; row++) {
          for (let column = x - rx; column <= x + rx; column++) carve(column, row);
        }
      };
      const waypoints = [{ x: 2, y: 9 }, { x: 7, y: 9 }, { x: 7, y: 5 }, { x: 13, y: 5 },
        { x: 13, y: 12 }, { x: 20, y: 12 }, { x: 20, y: 6 }, { x: 26, y: 6 }];
      for (let index = 0; index < waypoints.length - 1; index++) {
        let x = waypoints[index].x;
        let y = waypoints[index].y;
        const target = waypoints[index + 1];
        carve(x, y);
        while (x !== target.x || y !== target.y) {
          const moveX = x !== target.x && (y === target.y || random() < 0.58);
          if (moveX) x += Math.sign(target.x - x);
          else y += Math.sign(target.y - y);
          carve(x, y);
        }
        room(target.x, target.y, index % 2 ? 2 : 1, index % 2 ? 1 : 2);
      }
      const branches = [{ x: 7, y: 5 }, { x: 13, y: 12 }, { x: 20, y: 6 }];
      for (const point of branches) {
        const horizontal = random() < 0.5;
        const direction = random() < 0.5 ? -1 : 1;
        const length = 2 + Math.floor(random() * 3);
        const end = { x: point.x, y: point.y };
        for (let step = 1; step <= length; step++) {
          if (horizontal) end.x += direction;
          else end.y += direction;
          carve(end.x, end.y);
        }
        room(end.x, end.y, 1, 1);
      }
      return floors;
  }

  function caveFloorAt(x, y, floors) {
      const column = Math.floor(x / CAVE.tile);
      const row = Math.floor(y / CAVE.tile);
      return column >= 0 && column < CAVE.columns && row >= 0 && row < CAVE.rows &&
        Boolean(floors[row * CAVE.columns + column]);
  }

  function createCaveNodes() {
      return [
        { id: 0, x: 6.5 * CAVE.tile, y: 9.5 * CAVE.tile, harvested: false },
        { id: 1, x: 12.5 * CAVE.tile, y: 5.5 * CAVE.tile, harvested: false },
        { id: 2, x: 18.5 * CAVE.tile, y: 12.5 * CAVE.tile, harvested: false },
        { id: 3, x: 21.5 * CAVE.tile, y: 6.5 * CAVE.tile, harvested: false }
      ];
  }

  function newGame() {
    const seedInput = ui.seedInput.value.trim();
    const parsedSeed = Number(seedInput);
    const seed = seedInput && Number.isFinite(parsedSeed)
      ? Math.trunc(clamp(parsedSeed, 0, 0x7fffffff))
      : Math.floor(Math.random() * 0x7fffffff);
    state = {
      seed,
      player: { ...START, health: 100, hunger: 84, thirst: 76, stamina: 100, facing: 'down' },
      inventory: { wood: 0, stone: 0, fiber: 0, berries: 2, coconut: 1, water: 1, rawMeat: 0, cookedMeat: 0, bandage: 0, campfireKit: 0, barricadeKit: 0, spikeTrapKit: 0, shelterKit: 0, signalKit: 0, crystal: 0, spear: 0 },
      hasAxe: false,
      equippedTool: null,
      equippedWeapon: null,
      hotbar: [...HOTBAR_ITEMS],
      dodgeCooldown: 0,
      dodgeTimer: 0,
      invulnerable: 0,
      attackCooldown: 0,
      location: 'surface',
      caveReturn: null,
      caveVisited: false,
      caveRelicFound: false,
      caveNodes: createCaveNodes(),
      fires: [],
      structures: [],
      mapSeen: new Array(MAP_CELLS).fill(0),
      mapMarkers: [],
      animals: createWildlife(seed),
      zombies: [],
      observedCreatures: [],
      discoveredBiomes: [],
      lastZombieNight: 0,
      zombiesSpawned: 0,
      zombieSpawnTimer: 0,
      discoveredLocations: ['base'],
      journal: [{ id: 'base', title: 'Brzeg rozbitka', text: 'Obudziłem się na brzegu pośród szczątków łodzi. Muszę znaleźć wodę i zebrać materiały na sygnał.', minute: 0 }],
      trail: [],
      searchedWreck: false,
      weather: { type: 'clear', remaining: 90, flash: 0 },
      elapsed: 0,
      playTime: 0,
      won: false
    };
    nodes = createNodes(seed);
    caveFloors = createCave(seed);
    createTerrain(seed);
    revealAroundPlayer(235);
    lastTrailPosition = { ...state.player };
    selectedSlot = 0;
    particles = [];
    damageFlash = 0;
    playerAnim = { moving: false, phase: 0, actionUntil: 0, stepClock: 0 };
    playerMotion = { x: 0, y: 0 };
    cameraReady = false;
    cameraLocation = null;
    resourceImpact = null;
    accumulator = 0;
    paused = false;
    atlasOpen = false;
    activePanel = null;
    ui.panelOverlay.hidden = true;
    ui.atlas.hidden = true;
    ui.mapButton.setAttribute('aria-pressed', 'false');
    ui.menu.hidden = true;
    ui.pause.hidden = true;
    ui.victory.hidden = true;
    ui.death.hidden = true;
    autosaveTimer = AUTOSAVE_INTERVAL;
    saveGame(false);
    updateHud();
    showToast('Rozbitku, wyspa jest twoja. Zacznij od zbierania zapasów.');
  }

  function loadGame() {
    try {
      const primaryRaw = localStorage.getItem(SAVE_KEY);
      const primarySave = readSaveSnapshot(primaryRaw);
      const backupRaw = primarySave ? null : localStorage.getItem(BACKUP_SAVE_KEY);
      const saved = primarySave || readSaveSnapshot(backupRaw);
      if (!saved) {
        if (primaryRaw || backupRaw) showToast('Zapis jest uszkodzony i nie udało się go odzyskać.');
        return null;
      }
      if (!primarySave) showToast('Odzyskano wyprawę z kopii zapasowej.');
      const requiredItems = Object.keys(ITEM_INFO);
      for (const item of requiredItems) {
        if (!Number.isFinite(saved.inventory[item]) || saved.inventory[item] < 0) saved.inventory[item] = 0;
      }
      saved.hasAxe = Boolean(saved.hasAxe);
      saved.equippedTool = saved.hasAxe && (!Object.prototype.hasOwnProperty.call(saved, 'equippedTool') || saved.equippedTool === 'axe')
        ? 'axe' : null;
      saved.equippedWeapon = saved.inventory.spear > 0 && saved.equippedWeapon === 'spear' ? 'spear' : null;
      saved.hotbar = Array.isArray(saved.hotbar) && saved.hotbar.length === HOTBAR_ITEMS.length
        ? saved.hotbar.map((item, index) => Object.prototype.hasOwnProperty.call(ITEM_INFO, item) ? item : HOTBAR_ITEMS[index])
        : [...HOTBAR_ITEMS];
      saved.player.stamina = Number.isFinite(saved.player.stamina) ? clamp(saved.player.stamina, 0, 100) : 100;
      saved.dodgeCooldown = 0;
      saved.dodgeTimer = 0;
      saved.dodgeDirection = null;
      saved.invulnerable = 0;
      saved.attackCooldown = 0;
      saved.player.x = Math.max(20, Math.min(WORLD.width - 20, Number(saved.player.x) || START.x));
      saved.player.y = Math.max(20, Math.min(WORLD.height - 20, Number(saved.player.y) || START.y));
      saved.player.health = clamp(Number(saved.player.health) || 0, 0, 100);
      saved.player.hunger = clamp(Number(saved.player.hunger) || 0, 0, 100);
      saved.player.thirst = clamp(Number(saved.player.thirst) || 0, 0, 100);
      saved.player.facing = ['up', 'down', 'left', 'right'].includes(saved.player.facing) ? saved.player.facing : 'down';
      saved.location = saved.location === 'cave' ? 'cave' : 'surface';
      saved.caveReturn = saved.caveReturn && Number.isFinite(saved.caveReturn.x) &&
        Number.isFinite(saved.caveReturn.y) && insideIsland(saved.caveReturn.x, saved.caveReturn.y)
        ? { x: saved.caveReturn.x, y: saved.caveReturn.y } : { ...START };
      saved.caveVisited = Boolean(saved.caveVisited);
      saved.caveRelicFound = Boolean(saved.caveRelicFound);
      saved.caveNodes = Array.isArray(saved.caveNodes)
        ? saved.caveNodes.filter((node) => node && Number.isFinite(node.x) && Number.isFinite(node.y) &&
          caveFloorAt(node.x, node.y, createCave(saved.seed)))
          .slice(0, 4)
          .map((node, index) => ({ id: index, x: node.x, y: node.y, harvested: Boolean(node.harvested) }))
        : createCaveNodes();
      if (saved.caveNodes.length !== 4) saved.caveNodes = createCaveNodes();
      if (saved.location === 'cave' && !caveFloorAt(saved.player.x, saved.player.y, createCave(saved.seed))) {
        saved.player.x = CAVE_START.x;
        saved.player.y = CAVE_START.y;
      }
      saved.nodes = saved.nodes
        .filter((node) => node && Number.isFinite(node.id) && Number.isFinite(node.x) && Number.isFinite(node.y) &&
          ['palm', 'tree', 'bush', 'rock', 'fiber'].includes(node.type) && insideIsland(node.x, node.y))
        .slice(0, 165)
        .map((node) => ({
          id: node.id,
          x: node.x,
          y: node.y,
          type: node.type,
          harvested: Boolean(node.harvested)
        }));
      saved.elapsed = Number(saved.elapsed) || 0;
      saved.playTime = Number(saved.playTime) || 0;
      saved.fires = Array.isArray(saved.fires) ? saved.fires.filter((fire) => Number.isFinite(fire.x) && Number.isFinite(fire.y)) : [];
      if (Array.isArray(saved.mapSeen) && saved.mapSeen.length === MAP_CELLS) {
        saved.mapSeen = saved.mapSeen.map((cell) => cell ? 1 : 0);
      } else {
        const migrated = new Array(MAP_CELLS).fill(0);
        if (Array.isArray(saved.mapSeen) && saved.mapSeen.length === LEGACY_MAP_COLUMNS * LEGACY_MAP_ROWS) {
          for (let row = 0; row < LEGACY_MAP_ROWS; row++) {
            for (let column = 0; column < LEGACY_MAP_COLUMNS; column++) {
              migrated[row * MAP_COLUMNS + column] = saved.mapSeen[row * LEGACY_MAP_COLUMNS + column] ? 1 : 0;
            }
          }
        }
        saved.mapSeen = migrated;
      }
      if (saved.nodes.length < 165) {
        const supplemental = createNodes(saved.seed);
        let nextId = saved.nodes.reduce((maximum, node) => Math.max(maximum, Number(node.id) || 0), -1) + 1;
        for (const candidate of supplemental) {
          if (saved.nodes.length >= 165) break;
          if (saved.nodes.some((node) => Math.hypot(node.x - candidate.x, node.y - candidate.y) < 62)) continue;
          saved.nodes.push({ ...candidate, id: nextId++, harvested: false });
        }
      }
      saved.mapMarkers = Array.isArray(saved.mapMarkers) ? saved.mapMarkers
        .filter((marker) => Number.isFinite(marker.x) && Number.isFinite(marker.y) && insideIsland(marker.x, marker.y))
        .slice(0, MAX_MAP_MARKERS)
        .map((marker, index) => ({ x: marker.x, y: marker.y, name: `Znacznik ${index + 1}` })) : [];
      saved.discoveredLocations = Array.isArray(saved.discoveredLocations)
        ? [...new Set(saved.discoveredLocations.filter((id) => LANDMARKS.some((landmark) => landmark.id === id)))]
        : [];
      if (!saved.discoveredLocations.includes('base')) saved.discoveredLocations.unshift('base');
      saved.journal = Array.isArray(saved.journal)
        ? saved.journal.filter((entry) => entry && typeof entry.title === 'string' && typeof entry.text === 'string')
          .slice(-80).map((entry) => ({
            id: String(entry.id || 'note').slice(0, 32),
            title: entry.title.slice(0, 80),
            text: entry.text.slice(0, 300),
            minute: Math.max(0, Number(entry.minute) || 0)
          }))
        : [];
      if (!saved.journal.some((entry) => entry.id === 'base')) {
        saved.journal.unshift({
          id: 'base',
          title: 'Brzeg rozbitka',
          text: 'Obudziłem się na brzegu pośród szczątków łodzi. Muszę znaleźć wodę i zebrać materiały na sygnał.',
          minute: 0
        });
      }
      saved.discoveredBiomes = Array.isArray(saved.discoveredBiomes)
        ? [...new Set(saved.discoveredBiomes.filter((id) => BIOMES.some((biome) => biome.id === id)))]
        : [];
      saved.observedCreatures = Array.isArray(saved.observedCreatures)
        ? [...new Set(saved.observedCreatures.filter((id) => Object.prototype.hasOwnProperty.call(CREATURE_INFO, id)))]
        : [];
      saved.animals = Array.isArray(saved.animals)
        ? saved.animals.filter((animal) => animal && Object.prototype.hasOwnProperty.call(CREATURE_INFO, animal.type) &&
          Number.isFinite(animal.x) && Number.isFinite(animal.y) && insideIsland(animal.x, animal.y))
          .slice(0, 40)
          .map((animal, index) => ({
            id: index,
            type: animal.type,
            x: animal.x,
            y: animal.y,
            homeX: clamp(Number(animal.homeX) || animal.x, 0, WORLD.width),
            homeY: clamp(Number(animal.homeY) || animal.y, 0, WORLD.height),
            phase: Number(animal.phase) || 0,
            flee: Math.max(0, Number(animal.flee) || 0),
            facing: animal.facing === -1 ? -1 : 1,
            health: clamp(Number(animal.health) || 36, 0, 36),
            dead: Boolean(animal.dead),
            respawn: clamp(Number(animal.respawn) || 0, 0, 240)
          }))
        : createWildlife(saved.seed);
      saved.structures = Array.isArray(saved.structures)
        ? saved.structures.filter((structure) => structure && ['barricade', 'spikeTrap', 'shelter'].includes(structure.type) &&
          Number.isFinite(structure.x) && Number.isFinite(structure.y) && insideIsland(structure.x, structure.y))
          .slice(0, 80)
          .map((structure, index) => ({
            id: index,
            type: structure.type,
            x: structure.x,
            y: structure.y,
            facing: ['up', 'down', 'left', 'right'].includes(structure.facing) ? structure.facing : 'down',
            health: clamp(Number(structure.health) || 100, 1, 100),
            charges: clamp(Number.isFinite(structure.charges) ? structure.charges : 3, 0, 3)
          }))
        : [];
      const legacyZombie = saved.nightHunter && Number.isFinite(saved.nightHunter.x) &&
        Number.isFinite(saved.nightHunter.y) && insideIsland(saved.nightHunter.x, saved.nightHunter.y)
        ? { ...saved.nightHunter, phase: ['stalk', 'warning', 'charge', 'retreat'].includes(saved.nightHunter.phase) ? saved.nightHunter.phase : 'stalk' }
        : null;
      const savedZombies = Array.isArray(saved.zombies) ? saved.zombies : legacyZombie ? [legacyZombie] : [];
      saved.zombies = savedZombies
        .filter((zombie) => zombie && Number.isFinite(zombie.x) && Number.isFinite(zombie.y) &&
          insideIsland(zombie.x, zombie.y) && ['stalk', 'warning', 'charge', 'retreat'].includes(zombie.phase))
        .slice(0, 8)
        .map((zombie, index) => ({
          id: index,
          x: zombie.x,
          y: zombie.y,
          phase: zombie.phase,
          timer: clamp(Number(zombie.timer) || 0, 0, 5),
          attacks: Math.max(0, Number(zombie.attacks) || 0),
          health: clamp(Number(zombie.health) || 72, 0, 72),
          phaseAngle: Number(zombie.phaseAngle) || 0,
          trapCooldown: clamp(Number(zombie.trapCooldown) || 0, 0, 3)
        }));
      saved.lastZombieNight = Math.max(0, Number(saved.lastZombieNight ?? saved.lastHunterNight) || 0);
      saved.zombiesSpawned = clamp(Number(saved.zombiesSpawned) || (legacyZombie ? 1 : 0), 0, 8);
      saved.zombieSpawnTimer = clamp(Number(saved.zombieSpawnTimer) || 0, 0, 120);
      delete saved.nightHunter;
      delete saved.lastHunterNight;
      saved.trail = Array.isArray(saved.trail)
        ? saved.trail.filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y) && insideIsland(point.x, point.y)).slice(-400)
        : [];
      saved.searchedWreck = Boolean(saved.searchedWreck);
      const weatherTypes = ['clear', 'cloudy', 'rain', 'storm'];
      saved.weather = saved.weather && weatherTypes.includes(saved.weather.type)
        ? { type: saved.weather.type, remaining: clamp(Number(saved.weather.remaining) || 45, 5, 180), flash: 0 }
        : { type: 'clear', remaining: 75, flash: 0 };
      return saved;
    } catch (error) {
      console.warn('Nie udało się odczytać zapisu gry.', error);
      showToast('Zapis gry jest uszkodzony. Możesz rozpocząć nową wyprawę.');
      return null;
    }
  }

  function continueGame() {
    const saved = loadGame();
    if (!saved) {
      showToast('Nie znaleziono poprawnego zapisu gry.');
      return;
    }
    state = saved;
    nodes = saved.nodes;
    autosaveTimer = state.playTime + AUTOSAVE_INTERVAL;
    caveFloors = createCave(saved.seed);
    createTerrain(saved.seed);
    revealAroundPlayer(235);
    lastTrailPosition = { ...state.player };
    playerAnim = { moving: false, phase: 0, actionUntil: 0, stepClock: 0 };
    playerMotion = { x: 0, y: 0 };
    cameraReady = false;
    cameraLocation = null;
    resourceImpact = null;
    accumulator = 0;
    paused = false;
    activePanel = null;
    ui.panelOverlay.hidden = true;
    ui.menu.hidden = true;
    ui.pause.hidden = true;
    saveGame(false);
    if (state.won) {
      paused = true;
      ui.victory.hidden = false;
      return;
    }
    if (state.player.health <= 0) {
      paused = true;
      ui.death.hidden = false;
      return;
    }
    discoverNearbyLandmarks();
    updateHud();
    renderJournal();
    showToast('Wyprawa wznowiona.');
  }

  function saveGame(announce) {
    if (!state) return false;
    setSaveStatus('saving', 'Zapisywanie…');
    try {
      const snapshot = { ...state, player: { ...state.player }, inventory: { ...state.inventory }, fires: state.fires.map((fire) => ({ ...fire })), nodes };
      const previousRaw = localStorage.getItem(SAVE_KEY);
      if (previousRaw && readSaveSnapshot(previousRaw)) {
        try {
          localStorage.setItem(BACKUP_SAVE_KEY, previousRaw);
        } catch (error) {
          console.warn('Nie udało się odświeżyć kopii zapasowej zapisu.', error);
        }
      }
      localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
      autosaveTimer = state.playTime + AUTOSAVE_INTERVAL;
      const savedAt = new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
      setSaveStatus('saved', `Zapisano ${savedAt}`);
      if (announce) showToast('Postęp zapisany na tym urządzeniu.');
      return true;
    } catch (error) {
      console.error('Nie udało się zapisać gry.', error);
      setSaveStatus('error', 'Błąd zapisu');
      if (announce) showToast('Nie udało się zapisać postępu. Sprawdź miejsce w pamięci przeglądarki.');
      return false;
    }
  }

  function readSaveSnapshot(raw) {
    if (!raw) return null;
    try {
      const saved = JSON.parse(raw);
      if (!saved || !Number.isFinite(saved.seed) || !saved.player || !saved.inventory || !Array.isArray(saved.nodes)) {
        console.warn('Zapis gry ma nieprawidłową strukturę.');
        return null;
      }
      return saved;
    } catch (error) {
      console.warn('Nie udało się odczytać zapisu gry.', error);
      return null;
    }
  }

  function setSaveStatus(status, message) {
    ui.saveStatus.dataset.state = status;
    ui.saveStatus.textContent = message;
    ui.saveStatus.title = message;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function stopPlayerMotion() {
    playerMotion.x = 0;
    playerMotion.y = 0;
    playerAnim.moving = false;
    playerAnim.stepClock = 0;
  }

  function followCamera(delta) {
    const location = state.location;
    const world = location === 'cave' ? CAVE : WORLD;
    const targetX = clamp(state.player.x - viewWidth / 2, 0, Math.max(0, world.width - viewWidth));
    const targetY = clamp(state.player.y - viewHeight / 2, 0, Math.max(0, world.height - viewHeight));
    if (!cameraReady || cameraLocation !== location) {
      camera.x = targetX;
      camera.y = targetY;
      cameraReady = true;
      cameraLocation = location;
      return;
    }
    const blend = 1 - Math.exp(-12 * clamp(delta, 0, 0.1));
    camera.x += (targetX - camera.x) * blend;
    camera.y += (targetY - camera.y) * blend;
  }

  function isWorldPointVisible(x, y, padding) {
    const margin = padding || 0;
    return x >= camera.x - margin && y >= camera.y - margin &&
      x <= camera.x + viewWidth + margin && y <= camera.y + viewHeight + margin;
  }

  function mapCellIndex(x, y) {
    const column = Math.floor(x / MAP_CELL_SIZE);
    const row = Math.floor(y / MAP_CELL_SIZE);
    if (column < 0 || column >= MAP_COLUMNS || row < 0 || row >= MAP_ROWS) return -1;
    return row * MAP_COLUMNS + column;
  }

  function isMapRevealed(x, y) {
    const index = mapCellIndex(x, y);
    return index >= 0 && Boolean(state && state.mapSeen[index]);
  }

  function revealAroundPlayer(radius) {
    if (!state) return false;
    const player = state.location === 'cave' && state.caveReturn
      ? { ...state.player, x: state.caveReturn.x, y: state.caveReturn.y }
      : state.player;
    const centerColumn = Math.floor(player.x / MAP_CELL_SIZE);
    const centerRow = Math.floor(player.y / MAP_CELL_SIZE);
    const cellRadius = Math.ceil(radius / MAP_CELL_SIZE);
    let changed = false;
    for (let row = Math.max(0, centerRow - cellRadius); row <= Math.min(MAP_ROWS - 1, centerRow + cellRadius); row++) {
      for (let column = Math.max(0, centerColumn - cellRadius); column <= Math.min(MAP_COLUMNS - 1, centerColumn + cellRadius); column++) {
        const x = (column + 0.5) * MAP_CELL_SIZE;
        const y = (row + 0.5) * MAP_CELL_SIZE;
        const index = row * MAP_COLUMNS + column;
        if (!state.mapSeen[index] && Math.hypot(x - player.x, y - player.y) <= radius && insideIsland(x, y, 0)) {
          state.mapSeen[index] = 1;
          changed = true;
        }
      }
    }
    return changed;
  }

  function addJournalEntry(id, title, text) {
    if (!state || state.journal.some((entry) => entry.id === id)) return false;
    state.journal.push({
      id,
      title,
      text,
      minute: Math.floor(8 * 60 + state.elapsed * GAME_MINUTES_PER_SECOND)
    });
    if (state.journal.length > 80) state.journal.shift();
    return true;
  }

  function discoverLocation(landmark) {
    if (!state || state.discoveredLocations.includes(landmark.id)) return;
    state.discoveredLocations.push(landmark.id);
    addJournalEntry(landmark.id, landmark.name, landmark.description);
    showToast(`Odkryto miejsce: ${landmark.name}.`);
    playSound('discover');
    renderJournal();
    if (atlasOpen) renderMap();
    saveGame(false);
  }

  function discoverNearbyLandmarks() {
    if (!state || state.location === 'cave') return;
    for (const landmark of LANDMARKS) {
      if (Math.hypot(state.player.x - landmark.x, state.player.y - landmark.y) < 105) {
        discoverLocation(landmark);
      }
    }
  }

  function discoverCurrentBiome() {
    if (!state) return;
    const biome = biomeAt(state.player.x, state.player.y);
    if (state.discoveredBiomes.includes(biome.id)) return;
    state.discoveredBiomes.push(biome.id);
    addJournalEntry(`biome-${biome.id}`, `Nowy obszar: ${biome.name}`, biome.description);
    showToast(`Odkryto obszar: ${biome.name}.`);
    playSound('discover');
    renderJournal();
    saveGame(false);
  }

  function loadAudioPreferences() {
    try {
      const saved = JSON.parse(localStorage.getItem('wyspa-audio-v1') || 'null');
      if (saved && typeof saved.enabled === 'boolean') audioEnabled = saved.enabled;
      if (saved && Number.isFinite(saved.volume)) audioVolume = clamp(saved.volume, 0, 1);
    } catch (error) {
      console.warn('Nie udało się odczytać ustawień dźwięku.', error);
    }
    ui.volumeSlider.value = String(Math.round(audioVolume * 100));
    ui.volumeValue.textContent = `${Math.round(audioVolume * 100)}%`;
    updateSoundButton();
  }

  function saveAudioPreferences() {
    try {
      localStorage.setItem('wyspa-audio-v1', JSON.stringify({ enabled: audioEnabled, volume: audioVolume }));
    } catch (error) {
      console.warn('Nie udało się zapisać ustawień dźwięku.', error);
    }
  }

  function loadControls() {
    try {
      const saved = JSON.parse(localStorage.getItem(CONTROLS_KEY) || 'null');
      if (saved && saved.bindings && typeof saved.bindings === 'object') {
        const claimed = new Set();
        for (const action of CONTROL_ACTIONS) {
          const code = saved.bindings[action.id];
          if (typeof code === 'string' && code.length <= 24 && !claimed.has(code)) {
            bindings[action.id] = code;
            claimed.add(code);
          }
        }
      }
    } catch (error) {
      console.warn('Nie udało się odczytać przypisań klawiszy.', error);
    }
    renderControlBindings();
  }

  function saveControls() {
    try {
      localStorage.setItem(CONTROLS_KEY, JSON.stringify({ bindings }));
    } catch (error) {
      console.warn('Nie udało się zapisać przypisań klawiszy.', error);
      showToast('Nie udało się zapisać sterowania w pamięci przeglądarki.');
    }
  }

  function keyLabel(code) {
    if (/^Key[A-Z]$/.test(code)) return code.slice(3);
    if (/^Digit[0-9]$/.test(code)) return code.slice(5);
    if (/^Numpad[0-9]$/.test(code)) return `Num ${code.slice(6)}`;
    return ({
      ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
      ShiftLeft: 'Lewy Shift', ShiftRight: 'Prawy Shift',
      ControlLeft: 'Lewy Ctrl', ControlRight: 'Prawy Ctrl',
      AltLeft: 'Lewy Alt', AltRight: 'Prawy Alt',
      Space: 'Spacja', Escape: 'Esc', Enter: 'Enter',
      Backspace: 'Backspace', Tab: 'Tab'
    })[code] || code;
  }

  function renderControlBindings() {
    ui.keybindList.replaceChildren(...CONTROL_ACTIONS.map((action) => {
      const row = document.createElement('div');
      row.className = 'keybind-row';
      const label = document.createElement('span');
      label.textContent = action.label;
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.bind = action.id;
      button.textContent = listeningForBinding === action.id ? 'Naciśnij…' : keyLabel(bindings[action.id]);
      button.classList.toggle('listening', listeningForBinding === action.id);
      button.setAttribute('aria-label', `${action.label}: ${keyLabel(bindings[action.id])}. Zmień przypisanie`);
      button.addEventListener('click', () => {
        listeningForBinding = action.id;
        renderControlBindings();
        ui.keybindList.querySelector(`[data-bind="${action.id}"]`).focus();
      });
      row.append(label, button);
      return row;
    }));
  }

  function assignBinding(code) {
    if (!listeningForBinding) return false;
    const actionId = listeningForBinding;
    const action = CONTROL_ACTIONS.find((item) => item.id === actionId);
    if (!action || !code || code === 'Unidentified') {
      showToast('Nie udało się rozpoznać tego klawisza.');
      return true;
    }
    if (['Tab', 'CapsLock', 'MetaLeft', 'MetaRight'].includes(code)) {
      showToast('Wybierz zwykły klawisz zamiast klawisza systemowego.');
      return true;
    }
    const conflict = CONTROL_ACTIONS.find((item) => item.id !== actionId && bindings[item.id] === code);
    const previousCode = bindings[actionId];
    if (conflict && !window.confirm(`${keyLabel(code)} jest już przypisany do „${conflict.label}”. Zamienić przypisania?`)) {
      listeningForBinding = null;
      renderControlBindings();
      return true;
    }
    if (conflict) bindings[conflict.id] = previousCode;
    bindings[actionId] = code;
    listeningForBinding = null;
    saveControls();
    renderControlBindings();
    showToast(`Zmieniono klawisz akcji „${action.label}”.`);
    return true;
  }

  function actionDown(actionId) {
    if (keys.has(bindings[actionId])) return true;
    const arrowAlias = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }[actionId];
    return Boolean(arrowAlias && bindings[actionId] === DEFAULT_BINDINGS[actionId] && keys.has(arrowAlias));
  }

  function startDodge() {
    if (!state || paused || state.won || state.dodgeCooldown > 0) return;
    if (state.player.stamina < 22) {
      showToast('Brakuje energii na unik. Zatrzymaj się na chwilę, by odpocząć.');
      return;
    }
    let x = (actionDown('right') ? 1 : 0) - (actionDown('left') ? 1 : 0);
    let y = (actionDown('down') ? 1 : 0) - (actionDown('up') ? 1 : 0);
    if (!x && !y) {
      ({ x, y } = ({ up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } })[state.player.facing] || { x: 0, y: 1 });
    }
    const length = Math.hypot(x, y) || 1;
    state.dodgeDirection = { x: x / length, y: y / length };
    state.dodgeTimer = 0.42;
    state.dodgeCooldown = 1.05;
    state.invulnerable = 0.5;
    state.player.stamina -= 22;
    playerAnim.actionUntil = performance.now() + 420;
    playerAnim.actionType = 'dodge';
    spawnParticles(state.player.x, state.player.y + 4, 7, ['#d6d4bb', '#a8bdad', '#e3d4a9'], 'dust');
    playSound('step');
  }

  function attackTarget() {
    if (!state || paused || state.won) return;
    if (state.equippedWeapon !== 'spear') {
      showToast('Do polowania i walki z zombie potrzebujesz założonej włóczni.');
      return;
    }
    if (state.attackCooldown > 0) {
      showToast('Odczekaj chwilę przed kolejnym pchnięciem.');
      return;
    }
    const facing = ({ up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } })[state.player.facing];
    playerAnim.actionUntil = performance.now() + 420;
    playerAnim.actionType = 'attack';
    state.attackCooldown = 0.68;
    const targets = [
      ...(state.location === 'surface' ? state.zombies.map((zombie) => ({ kind: 'zombie', target: zombie })) : []),
      ...(state.location === 'surface' ? state.animals.filter((animal) => !animal.dead).map((animal) => ({ kind: 'animal', target: animal })) : [])
    ].map((entry) => {
      const dx = entry.target.x - state.player.x;
      const dy = entry.target.y - state.player.y;
      const distance = Math.hypot(dx, dy);
      return { ...entry, dx, dy, distance, inFront: distance < 1 || (dx * facing.x + dy * facing.y) / distance > 0.12 };
    }).filter((entry) => entry.inFront).sort((a, b) => a.distance - b.distance);
    const target = targets[0];
    if (!target || target.distance > 112) {
      showToast(target ? 'Cel jest za daleko na pchnięcie włócznią.' : 'Odwróć się w stronę zombie lub zwierzęcia, zanim zaatakujesz.');
      return;
    }
    if (target.kind === 'animal') {
      const animal = target.target;
      animal.health = Math.max(0, animal.health - 36);
      spawnParticles(animal.x, animal.y, 10, ['#d3d9bb', '#e8b779', '#b6d2b6'], 'spark');
      if (animal.health <= 0) {
        animal.dead = true;
        animal.respawn = 180;
        animal.flee = 0;
        const meat = animal.type === 'bird' ? 2 : 1;
        state.inventory.rawMeat += meat;
        showToast(`Upolowano ${CREATURE_INFO[animal.type].name}. Zdobyto ${meat} ${meat === 1 ? 'porcję' : 'porcje'} surowego mięsa.`);
        playSound('collect');
        updateHud();
        saveGame(false);
      } else {
        animal.flee = 3;
        showToast(`${CREATURE_INFO[animal.type].name} ucieka z raną!`);
      }
    } else {
      const zombie = target.target;
      zombie.health = Math.max(0, zombie.health - 36);
      zombie.phase = 'stalk';
      spawnParticles(zombie.x, zombie.y, 12, ['#d3d9bb', '#e8b779', '#b6d2b6'], 'spark');
      playSound('collect');
      if (zombie.health <= 0) {
        state.zombies = state.zombies.filter((entry) => entry !== zombie);
        addJournalEntry(`zombie-${Math.floor(state.elapsed)}`, 'Nocny napastnik pokonany', 'Włócznia zatrzymała kolejnego zombie. Na wyspie wciąż mogą czaić się następni.');
        showToast('Zombie pada. Nasłuchuj — po zmroku mogą nadejść kolejni.');
        renderJournal();
      } else {
        showToast(`Trafiasz zombie. Pozostałe siły: ${zombie.health}%.`);
      }
      updateHud();
      saveGame(false);
    }
  }

  function openPanel(name) {
    if (activePanel === name) {
      closePanel();
      return;
    }
    if (atlasOpen) closeAtlas();
    if (name !== 'settings' && (!state || state.won || state.player.health <= 0)) {
      showToast('Rozpocznij wyprawę, aby otworzyć ten panel.');
      return;
    }
    if (!activePanel) panelReturnPaused = paused;
    activePanel = name;
    if (state) {
      paused = true;
      accumulator = 0;
      keys.clear();
      stopPlayerMotion();
    }
    ui.panelOverlay.hidden = false;
    ui.inventoryPanel.hidden = name !== 'inventory';
    ui.craftingPanel.hidden = name !== 'crafting';
    ui.settingsPanel.hidden = name !== 'settings';
    if (name === 'settings') renderControlBindings();
    const panel = name === 'inventory' ? ui.inventoryPanel : name === 'crafting' ? ui.craftingPanel : ui.settingsPanel;
    requestAnimationFrame(() => panel.querySelector('.panel-close').focus());
  }

  function closePanel() {
    if (!activePanel) return;
    activePanel = null;
    listeningForBinding = null;
    ui.panelOverlay.hidden = true;
    if (state) paused = panelReturnPaused;
    keys.clear();
    accumulator = 0;
    if (state) saveGame(false);
  }

  function initializeAudio() {
    const AudioContextType = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextType) return false;
    if (audioInitialized) return true;

    audioContext = new AudioContextType();
    audioMaster = audioContext.createGain();
    audioMaster.gain.value = 0;
    audioMaster.connect(audioContext.destination);

    const buffer = audioContext.createBuffer(1, audioContext.sampleRate * 2, audioContext.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let index = 0; index < samples.length; index++) {
      samples[index] = (Math.random() * 2 - 1) * (0.55 + Math.sin(index / samples.length * Math.PI) * 0.45);
    }
    ambientSource = audioContext.createBufferSource();
    ambientSource.buffer = buffer;
    ambientSource.loop = true;
    const filter = audioContext.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 330;
    ambientGain = audioContext.createGain();
    ambientGain.gain.value = 0.1;
    ambientSource.connect(filter);
    filter.connect(ambientGain);
    ambientGain.connect(audioMaster);
    ambientSource.start();
    audioInitialized = true;
    return true;
  }

  async function activateSavedAudio() {
    if (!audioEnabled || audioInitialized) return;
    if (!initializeAudio()) {
      audioEnabled = false;
      updateSoundButton();
      return;
    }
    try {
      await audioContext.resume();
      updateSoundButton();
    } catch (error) {
      audioEnabled = false;
      updateSoundButton();
      saveAudioPreferences();
      console.warn('Nie udało się uruchomić zapamiętanego dźwięku.', error);
    }
  }

  function updateSoundButton() {
    ui.soundButton.setAttribute('aria-pressed', String(audioEnabled));
    ui.soundButton.setAttribute('aria-label', audioEnabled ? 'Wyłącz dźwięk' : 'Włącz dźwięk');
    ui.soundButton.title = audioEnabled ? 'Dźwięk włączony' : 'Dźwięk wyłączony';
    ui.soundButton.textContent = audioEnabled ? '♫ Dźwięk' : '♫ Wyciszony';
    if (audioMaster && audioContext) {
      audioMaster.gain.setTargetAtTime(audioEnabled ? audioVolume : 0, audioContext.currentTime, 0.08);
    }
  }

  async function toggleAudio() {
    if (!audioEnabled) {
      if (!initializeAudio()) {
        showToast('Ta przeglądarka nie obsługuje dźwięku Web Audio.');
        return;
      }
      audioEnabled = true;
      try {
        await audioContext.resume();
      } catch (error) {
        audioEnabled = false;
        showToast('Nie udało się uruchomić dźwięku w przeglądarce.');
        console.warn('Nie udało się wznowić Web Audio.', error);
      }
    } else {
      audioEnabled = false;
    }
    updateSoundButton();
    saveAudioPreferences();
    if (audioEnabled) playSound('discover');
  }

  function playSound(kind) {
    if (!audioEnabled || !audioContext || audioContext.state !== 'running') return;
    const notes = kind === 'collect' ? [520, 760] :
      kind === 'craft' ? [390, 590, 790] :
        kind === 'fire' ? [260, 390] :
          kind === 'water' ? [640, 820] :
            kind === 'discover' ? [490, 660, 880] :
              kind === 'step' ? [165] : [450];
    const start = audioContext.currentTime;
    notes.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const envelope = audioContext.createGain();
      const noteStart = start + index * 0.065;
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, noteStart);
      envelope.gain.setValueAtTime(0.0001, noteStart);
      const peak = kind === 'step' ? 0.018 : 0.065;
      const duration = kind === 'step' ? 0.08 : 0.19;
      envelope.gain.exponentialRampToValueAtTime(peak, noteStart + 0.025);
      envelope.gain.exponentialRampToValueAtTime(0.0001, noteStart + duration);
      oscillator.connect(envelope);
      envelope.connect(audioMaster);
      oscillator.start(noteStart);
      oscillator.stop(noteStart + duration + 0.01);
    });
  }

  function resizeMapCanvas() {
    const rect = ui.mapCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    mapDpr = Math.min(window.devicePixelRatio || 1, 2);
    ui.mapCanvas.width = Math.max(1, Math.round(rect.width * mapDpr));
    ui.mapCanvas.height = Math.max(1, Math.round(rect.height * mapDpr));
    mapCtx.setTransform(mapDpr, 0, 0, mapDpr, 0, 0);
    lastMapSize = { width: rect.width, height: rect.height };
    mapScale = Math.min(rect.width / WORLD.width, rect.height / WORLD.height);
    mapOffset = {
      x: (rect.width - WORLD.width * mapScale) / 2,
      y: (rect.height - WORLD.height * mapScale) / 2
    };
  }

  function mapPoint(x, y) {
    return { x: mapOffset.x + x * mapScale, y: mapOffset.y + y * mapScale };
  }

  function renderMap() {
    if (!state || !atlasOpen) return;
    if (ui.mapCanvas.clientWidth !== lastMapSize.width || ui.mapCanvas.clientHeight !== lastMapSize.height) resizeMapCanvas();
    const width = lastMapSize.width;
    const height = lastMapSize.height;
    if (!width || !height) return;
    mapCtx.clearRect(0, 0, width, height);
    const ocean = mapCtx.createLinearGradient(0, 0, width, height);
    ocean.addColorStop(0, '#195b67');
    ocean.addColorStop(1, '#113c49');
    mapCtx.fillStyle = ocean;
    mapCtx.fillRect(0, 0, width, height);
    mapCtx.save();
    mapCtx.translate(mapOffset.x, mapOffset.y);
    mapCtx.scale(mapScale, mapScale);

    mapCtx.beginPath();
    for (let index = 0; index <= 180; index++) {
      const angle = index / 180 * Math.PI * 2;
      const radius = coastRadius(angle);
      const x = WORLD.cx + Math.cos(angle) * WORLD.rx * radius;
      const y = WORLD.cy + Math.sin(angle) * WORLD.ry * radius;
      if (index === 0) mapCtx.moveTo(x, y);
      else mapCtx.lineTo(x, y);
    }
    mapCtx.closePath();
    mapCtx.fillStyle = '#d1b476';
    mapCtx.fill();
    mapCtx.beginPath();
    for (let index = 0; index <= 180; index++) {
      const angle = index / 180 * Math.PI * 2;
      const radius = coastRadius(angle) * 0.94;
      const x = WORLD.cx + Math.cos(angle) * WORLD.rx * radius;
      const y = WORLD.cy + Math.sin(angle) * WORLD.ry * radius;
      if (index === 0) mapCtx.moveTo(x, y);
      else mapCtx.lineTo(x, y);
    }
    mapCtx.closePath();
    mapCtx.fillStyle = '#5c8d5a';
    mapCtx.fill();
    mapCtx.fillStyle = '#8d967d';
    mapCtx.beginPath(); mapCtx.ellipse(1640, 760, 110, 67, -0.22, 0, Math.PI * 2); mapCtx.fill();

    for (let row = 0; row < MAP_ROWS; row++) {
      for (let column = 0; column < MAP_COLUMNS; column++) {
        const index = row * MAP_COLUMNS + column;
        if (!state.mapSeen[index]) continue;
        const x = (column + 0.5) * MAP_CELL_SIZE;
        const y = (row + 0.5) * MAP_CELL_SIZE;
        if (!insideIsland(x, y, 0)) continue;
        mapCtx.fillStyle = `${biomeAt(x, y).color}66`;
        mapCtx.fillRect(column * MAP_CELL_SIZE, row * MAP_CELL_SIZE, MAP_CELL_SIZE, MAP_CELL_SIZE);
      }
    }

    for (const detail of terrain) {
      if (!isMapRevealed(detail.x, detail.y)) continue;
      mapCtx.fillStyle = ['#a8b97c55', '#d2bd7655', '#173f3850', '#e3d59b60'][detail.shade];
      mapCtx.fillRect(detail.x - 7, detail.y - 7, 14, 14);
    }
    for (const node of nodes) {
      if (!isMapRevealed(node.x, node.y) || node.harvested) continue;
      mapCtx.fillStyle = node.type === 'rock' ? '#d2d3bb' :
        node.type === 'bush' ? '#de8d7c' :
          node.type === 'fiber' ? '#e5d28f' : '#244d3b';
      mapCtx.beginPath();
      mapCtx.arc(node.x, node.y, node.type === 'tree' || node.type === 'palm' ? 13 : 7, 0, Math.PI * 2);
      mapCtx.fill();
      if (node.type === 'tree' || node.type === 'palm') {
        mapCtx.strokeStyle = '#b7c98a';
        mapCtx.lineWidth = 2;
        mapCtx.stroke();
      }
    }
    if (state.trail.length > 1) {
      mapCtx.beginPath();
      let trailStarted = false;
      for (const point of state.trail) {
        if (!isMapRevealed(point.x, point.y)) {
          trailStarted = false;
          continue;
        }
        if (!trailStarted) mapCtx.moveTo(point.x, point.y);
        else mapCtx.lineTo(point.x, point.y);
        trailStarted = true;
      }
      mapCtx.strokeStyle = '#f1dda47a';
      mapCtx.lineWidth = 2 / mapScale;
      mapCtx.lineCap = 'round';
      mapCtx.setLineDash([28 / mapScale, 16 / mapScale]);
      mapCtx.stroke();
      mapCtx.setLineDash([]);
    }

    for (const landmark of LANDMARKS) {
      if (!isMapRevealed(landmark.x, landmark.y) || !state.discoveredLocations.includes(landmark.id)) continue;
      mapCtx.fillStyle = landmark.id === 'signal' ? '#f0ce7d' : '#f0bb62';
      mapCtx.beginPath();
      mapCtx.arc(landmark.x, landmark.y, (landmark.id === 'base' ? 11 : 9) / mapScale, 0, Math.PI * 2);
      mapCtx.fill();
      mapCtx.strokeStyle = '#233b34';
      mapCtx.lineWidth = 2 / mapScale;
      mapCtx.stroke();
      mapCtx.fillStyle = '#193732';
      mapCtx.font = `bold ${12 / mapScale}px sans-serif`;
      mapCtx.textAlign = 'center';
      mapCtx.textBaseline = 'middle';
      mapCtx.fillText(landmark.id === 'spring' ? '⌁' : landmark.id === 'wreck' ? '⚓' :
        landmark.id === 'signal' ? '✦' : landmark.id === 'cave' ? '⌂' : '⌂', landmark.x, landmark.y + 1 / mapScale);
    }
    for (const marker of state.mapMarkers) {
      if (!isMapRevealed(marker.x, marker.y)) continue;
      mapCtx.fillStyle = '#e98472';
      mapCtx.beginPath();
      mapCtx.arc(marker.x, marker.y, 8 / mapScale, 0, Math.PI * 2);
      mapCtx.fill();
      mapCtx.fillStyle = '#fff4dc';
      mapCtx.font = `bold ${13 / mapScale}px sans-serif`;
      mapCtx.textAlign = 'center';
      mapCtx.textBaseline = 'middle';
      mapCtx.fillText('!', marker.x, marker.y);
    }

    const player = state.location === 'cave' && state.caveReturn
      ? { ...state.player, x: state.caveReturn.x, y: state.caveReturn.y }
      : state.player;
    mapCtx.fillStyle = '#fff3a6';
    mapCtx.shadowColor = '#ffe995';
    mapCtx.shadowBlur = 12 / mapScale;
    mapCtx.beginPath();
    mapCtx.arc(player.x, player.y, 7 / mapScale, 0, Math.PI * 2);
    mapCtx.fill();
    mapCtx.shadowBlur = 0;
    mapCtx.fillStyle = '#203b32';
    mapCtx.beginPath();
    mapCtx.arc(player.x, player.y, 3 / mapScale, 0, Math.PI * 2);
    mapCtx.fill();
    mapCtx.save();
    mapCtx.translate(player.x, player.y);
    mapCtx.rotate(({ up: -Math.PI / 2, right: 0, down: Math.PI / 2, left: Math.PI })[player.facing] || Math.PI / 2);
    mapCtx.fillStyle = '#fff3a6';
    mapCtx.beginPath();
    mapCtx.moveTo(11 / mapScale, 0);
    mapCtx.lineTo(1 / mapScale, -4 / mapScale);
    mapCtx.lineTo(1 / mapScale, 4 / mapScale);
    mapCtx.closePath();
    mapCtx.fill();
    mapCtx.restore();

    mapCtx.restore();
    for (let row = 0; row < MAP_ROWS; row++) {
      for (let column = 0; column < MAP_COLUMNS; column++) {
        const index = row * MAP_COLUMNS + column;
        if (state.mapSeen[index]) continue;
        const x = (column + 0.5) * MAP_CELL_SIZE;
        const y = (row + 0.5) * MAP_CELL_SIZE;
        if (!insideIsland(x, y, 0)) continue;
        const point = mapPoint(x, y);
        mapCtx.fillStyle = '#142625e8';
        mapCtx.fillRect(point.x - mapScale * MAP_CELL_SIZE / 2, point.y - mapScale * MAP_CELL_SIZE / 2, mapScale * MAP_CELL_SIZE + 0.5, mapScale * MAP_CELL_SIZE + 0.5);
      }
    }
    mapCtx.strokeStyle = '#d9c487';
    mapCtx.lineWidth = 1.5;
    mapCtx.strokeRect(mapOffset.x, mapOffset.y, WORLD.width * mapScale, WORLD.height * mapScale);
    if (mapScale >= 0.1) {
      for (const landmark of LANDMARKS) {
        if (!isMapRevealed(landmark.x, landmark.y) || !state.discoveredLocations.includes(landmark.id)) continue;
        const point = mapPoint(landmark.x, landmark.y);
        const label = landmark.id === 'spring' ? 'Źródło' : landmark.id === 'wreck' ? 'Wrak' : landmark.id === 'signal' ? 'Sygnał' : 'Brzeg';
        mapCtx.font = '9px DM Sans, sans-serif';
        mapCtx.textAlign = 'left';
        mapCtx.textBaseline = 'middle';
        mapCtx.lineWidth = 3;
        mapCtx.strokeStyle = '#152c28';
        mapCtx.strokeText(label, point.x + 10, point.y - 9);
        mapCtx.fillStyle = '#fff3d1';
        mapCtx.fillText(label, point.x + 10, point.y - 9);
      }
      for (const biome of BIOMES.slice(1)) {
        if (!state.discoveredBiomes.includes(biome.id)) continue;
        const location = biome.id === 'highlands' ? { x: 700, y: 760 } :
          biome.id === 'marsh' ? { x: 2390, y: 1080 } : { x: 1570, y: 1050 };
        if (!isMapRevealed(location.x, location.y)) continue;
        const point = mapPoint(location.x, location.y);
        mapCtx.font = 'bold 9px DM Sans, sans-serif';
        mapCtx.textAlign = 'center';
        mapCtx.textBaseline = 'middle';
        mapCtx.lineWidth = 3;
        mapCtx.strokeStyle = '#152c28';
        mapCtx.strokeText(biome.name, point.x, point.y);
        mapCtx.fillStyle = '#fff3d1';
        mapCtx.fillText(biome.name, point.x, point.y);
      }
    }
    const landCells = state.mapSeen.reduce((sum, cell, index) => {
      if (!cell) return sum;
      const x = (index % MAP_COLUMNS + 0.5) * MAP_CELL_SIZE;
      const y = (Math.floor(index / MAP_COLUMNS) + 0.5) * MAP_CELL_SIZE;
      return insideIsland(x, y, 0) ? sum + 1 : sum;
    }, 0);
    if (!mapLandCellCount) {
      for (let index = 0; index < MAP_CELLS; index++) {
        const x = (index % MAP_COLUMNS + 0.5) * MAP_CELL_SIZE;
        const y = (Math.floor(index / MAP_COLUMNS) + 0.5) * MAP_CELL_SIZE;
        if (insideIsland(x, y, 0)) mapLandCellCount++;
      }
    }
    ui.mapProgress.textContent = `${Math.min(100, Math.round(landCells / Math.max(1, mapLandCellCount) * 100))}% ODKRYTE`;
    ui.mapWeather.textContent = weatherLabel();
    renderMapMarkers();
  }

  function renderMapMarkers() {
    if (!state) return;
    const buttons = state.mapMarkers.map((marker, index) => {
      const row = document.createElement('div');
      row.className = 'map-marker-row';
      const label = document.createElement('span');
      label.textContent = `${marker.name} · ${biomeAt(marker.x, marker.y).name}`;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.setAttribute('aria-label', `Usuń ${marker.name}`);
      remove.addEventListener('click', () => {
        state.mapMarkers.splice(index, 1);
        saveGame(false);
        renderMapMarkers();
        renderMap();
      });
      row.append(label, remove);
      return row;
    });
    ui.markerList.replaceChildren(...buttons);
    ui.clearMarkers.disabled = state.mapMarkers.length === 0;
  }

  function selectAtlasTab(tab) {
    const journal = tab === 'journal';
    ui.mapTab.classList.toggle('active', !journal);
    ui.journalTab.classList.toggle('active', journal);
    ui.mapTab.setAttribute('aria-selected', String(!journal));
    ui.journalTab.setAttribute('aria-selected', String(journal));
    ui.mapView.hidden = journal;
    ui.journalView.hidden = !journal;
    if (journal) renderJournal();
    else {
      resizeMapCanvas();
      renderMap();
    }
  }

  function openAtlas(tab) {
    if (atlasOpen) {
      selectAtlasTab(tab || 'map');
      return;
    }
    if (!state || state.won || state.player.health <= 0 || paused) {
      if (!state) showToast('Najpierw rozpocznij wyprawę.');
      return;
    }
    atlasReturnFocus = document.activeElement;
    atlasOpen = true;
    paused = true;
    accumulator = 0;
    keys.clear();
    stopPlayerMotion();
    if (state.location === 'surface') revealAroundPlayer(235);
    if (state.location === 'surface') discoverNearbyLandmarks();
    ui.atlas.hidden = false;
    ui.mapButton.setAttribute('aria-pressed', 'true');
    selectAtlasTab(tab || 'map');
    saveGame(false);
    requestAnimationFrame(() => (tab === 'journal' ? ui.journalTab : ui.mapTab).focus());
  }

  function closeAtlas() {
    if (!atlasOpen) return;
    atlasOpen = false;
    ui.atlas.hidden = true;
    ui.mapButton.setAttribute('aria-pressed', 'false');
    paused = false;
    accumulator = 0;
    keys.clear();
    if (atlasReturnFocus && typeof atlasReturnFocus.focus === 'function') atlasReturnFocus.focus();
  }

  function handleMapClick(event) {
    if (!state || !atlasOpen) return;
    const rect = ui.mapCanvas.getBoundingClientRect();
    const localX = (event.clientX - rect.left) * lastMapSize.width / rect.width;
    const localY = (event.clientY - rect.top) * lastMapSize.height / rect.height;
    const worldX = (localX - mapOffset.x) / mapScale;
    const worldY = (localY - mapOffset.y) / mapScale;
    if (!insideIsland(worldX, worldY) || !isMapRevealed(worldX, worldY)) {
      ui.mapInfo.innerHTML = '<b>Nieznany teren</b><span>Najpierw zbadaj ten obszar. Mapa nie odsłania nieodkrytych miejsc.</span>';
      return;
    }
    const landmark = LANDMARKS.find((point) => isMapRevealed(point.x, point.y) && Math.hypot(point.x - worldX, point.y - worldY) < 88);
    if (landmark) {
      const name = state.discoveredLocations.includes(landmark.id) ? landmark.name : 'Odkryty teren';
      ui.mapInfo.replaceChildren();
      const title = document.createElement('b');
      title.textContent = name;
      const description = document.createElement('span');
      description.textContent = state.discoveredLocations.includes(landmark.id) ? landmark.description : 'Wędruj bliżej, aby poznać szczegóły tego miejsca.';
      ui.mapInfo.append(title, description);
      return;
    }
    const existing = state.mapMarkers.find((marker) => Math.hypot(marker.x - worldX, marker.y - worldY) < 90);
    if (existing) {
      ui.mapInfo.replaceChildren();
      const title = document.createElement('b');
      title.textContent = existing.name;
      const description = document.createElement('span');
      description.textContent = `Własny znacznik · ${biomeAt(existing.x, existing.y).name}.`;
      ui.mapInfo.append(title, description);
      return;
    }
    if (state.mapMarkers.length >= MAX_MAP_MARKERS) {
      showToast(`Możesz postawić maksymalnie ${MAX_MAP_MARKERS} znaczników.`);
      return;
    }
    const marker = {
      x: Math.round(worldX / MAP_CELL_SIZE) * MAP_CELL_SIZE + MAP_CELL_SIZE / 2,
      y: Math.round(worldY / MAP_CELL_SIZE) * MAP_CELL_SIZE + MAP_CELL_SIZE / 2,
      name: `Znacznik ${state.mapMarkers.length + 1}`
    };
    if (!insideIsland(marker.x, marker.y) || !isMapRevealed(marker.x, marker.y)) {
      showToast('Znacznik można postawić tylko na odkrytym lądzie.');
      return;
    }
    state.mapMarkers.push(marker);
    ui.mapInfo.innerHTML = `<b>${marker.name}</b><span>${biomeAt(marker.x, marker.y).name} · ${Math.round(marker.x)}, ${Math.round(marker.y)}</span>`;
    saveGame(false);
    renderMap();
  }

  function renderJournal() {
    if (!state) return;
    const entries = [...state.journal].reverse();
    ui.journalCount.textContent = String(entries.length);
    if (!entries.length) {
      const empty = document.createElement('p');
      empty.className = 'journal-empty';
      empty.textContent = 'Dziennik jest pusty. Wyrusz na eksplorację, by zapisać pierwsze odkrycia.';
      ui.journalList.replaceChildren(empty);
      return;
    }
    ui.journalList.replaceChildren(...entries.map((entry) => {
      const card = document.createElement('article');
      card.className = 'journal-entry';
      const date = document.createElement('small');
      date.textContent = `DZIEŃ ${1 + Math.floor(entry.minute / (24 * 60))} · ${String(Math.floor(entry.minute % (24 * 60) / 60)).padStart(2, '0')}:${String(entry.minute % 60).padStart(2, '0')}`;
      const title = document.createElement('b');
      title.textContent = entry.title;
      const text = document.createElement('p');
      text.textContent = entry.text;
      card.append(date, title, text);
      return card;
    }));
  }

  function showToast(message) {
    ui.toast.textContent = message;
    ui.toast.classList.add('visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => ui.toast.classList.remove('visible'), 2600);
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    viewWidth = rect.width;
    viewHeight = rect.height;
    canvas.width = Math.max(1, Math.round(viewWidth * pixelRatio));
    canvas.height = Math.max(1, Math.round(viewHeight * pixelRatio));
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  function updateWildlife(dt) {
    for (const animal of state.animals) {
      if (animal.dead) {
        animal.respawn -= dt;
        if (animal.respawn <= 0) {
          animal.dead = false;
          animal.health = 36;
          animal.x = animal.homeX;
          animal.y = animal.homeY;
          animal.respawn = 0;
        }
        continue;
      }
      animal.phase += dt * (animal.flee > 0 ? 5.2 : 0.45);
      const speed = animal.type === 'lizard' ? 112 : animal.type === 'crab' ? 66 : 78;
      const fearDistance = animal.type === 'bird' ? 205 : animal.type === 'lizard' ? 145 : 102;
      const playerDistance = Math.hypot(animal.x - state.player.x, animal.y - state.player.y);
      if (playerDistance < fearDistance) animal.flee = 2.2;
      else animal.flee = Math.max(0, animal.flee - dt);

      let targetX = animal.homeX + Math.cos(animal.phase) * 30;
      let targetY = animal.homeY + Math.sin(animal.phase * 0.8) * 24;
      let movementSpeed = speed * 0.36;
      if (animal.flee > 0) {
        const distance = Math.max(1, playerDistance);
        targetX = animal.x + (animal.x - state.player.x) / distance * 100;
        targetY = animal.y + (animal.y - state.player.y) / distance * 100;
        movementSpeed = speed * (animal.type === 'bird' ? 1.65 : 1.2);
      }

      const dx = targetX - animal.x;
      const dy = targetY - animal.y;
      const distance = Math.hypot(dx, dy);
      if (distance > 1) {
        const step = Math.min(distance, movementSpeed * dt);
        const nextX = animal.x + dx / distance * step;
        const nextY = animal.y + dy / distance * step;
        if (insideIsland(nextX, nextY, 0.02)) {
          animal.x = nextX;
          animal.y = nextY;
          animal.facing = dx < 0 ? -1 : 1;
        } else {
          animal.phase += 1.7;
        }
      }
    }
  }

  function spawnZombie() {
    for (let attempt = 0; attempt < 36; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = 255 + Math.random() * 145;
      const x = state.player.x + Math.cos(angle) * distance;
      const y = state.player.y + Math.sin(angle) * distance;
      if (!insideIsland(x, y, 0.08) || biomeAt(x, y).id === 'shore' ||
          state.fires.some((fire) => Math.hypot(fire.x - x, fire.y - y) < 180) ||
          state.structures.some((structure) => structure.type === 'shelter' && Math.hypot(structure.x - x, structure.y - y) < 120)) continue;
      return { id: state.zombies.length ? Math.max(...state.zombies.map((zombie) => zombie.id)) + 1 : 0,
        x, y, phase: 'stalk', timer: 0, attacks: 0, health: 72, phaseAngle: angle, trapCooldown: 0 };
    }
    return null;
  }

  function moveZombieToward(zombie, targetX, targetY, speed, dt) {
    const dx = targetX - zombie.x;
    const dy = targetY - zombie.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 1) return;
    const step = Math.min(distance, speed * dt);
    const nextX = zombie.x + dx / distance * step;
    const nextY = zombie.y + dy / distance * step;
    const barricade = state.structures.find((structure) =>
      structure.type === 'barricade' && barricadeDistance(nextX, nextY, structure) < 14);
    if (barricade) {
      barricade.health -= dt * 30;
      if (barricade.health <= 0) {
        state.structures = state.structures.filter((structure) => structure !== barricade);
        showToast('Zombie rozbił barykadę!');
        playSound('warning');
      }
      return;
    }
    zombie.x = nextX;
    zombie.y = nextY;
  }

  function updateNightZombies(dt) {
    const night = isNight();
    const totalMinutes = 8 * 60 + state.elapsed * GAME_MINUTES_PER_SECOND;
    const nightId = Math.floor((totalMinutes + 19 * 60) / (24 * 60));
    if (!night) {
      state.zombies = [];
      return;
    }

    if (state.lastZombieNight !== nightId) {
      state.lastZombieNight = nightId;
      state.zombiesSpawned = 0;
      state.zombieSpawnTimer = 2;
    }
    const day = 1 + Math.floor(totalMinutes / (24 * 60));
    const nightlyLimit = Math.min(5, 2 + Math.floor((day - 1) / 2));
    if (state.zombiesSpawned < nightlyLimit) {
      state.zombieSpawnTimer -= dt;
      if (state.zombieSpawnTimer <= 0) {
        const groupSize = state.zombiesSpawned === 0 ? 2 : 1;
        let spawned = 0;
        for (let index = 0; index < groupSize && state.zombiesSpawned + spawned < nightlyLimit; index++) {
          const zombie = spawnZombie();
          if (!zombie) break;
          state.zombies.push(zombie);
          spawned++;
        }
        state.zombiesSpawned += spawned;
        state.zombieSpawnTimer = spawned ? 72 : 12;
        if (spawned) {
          showToast(state.zombiesSpawned === spawned
            ? 'Zapadła noc. Zombie wychodzą z dżungli — ogień, barykady i schronienie pomogą ci przetrwać.'
            : 'Z oddali nadciąga kolejna grupa zombie.');
          playSound('warning');
          if (state.zombiesSpawned === spawned) {
            addJournalEntry('zombie-outbreak', 'Nocny rozkaz', 'W ciemności zobaczyłem twarze ludzi z wraku — albo to, co z nich zostało. Wyspa nie jest bezludna. Muszę przetrwać noce, rozpalić sygnał ratunkowy i uciec, zanim oni mnie dopadną.');
            renderJournal();
          }
        }
      }
    }

    const player = state.player;
    const protectedByShelter = state.structures.some((structure) =>
      structure.type === 'shelter' && Math.hypot(player.x - structure.x, player.y - structure.y) < 72);
    for (let index = state.zombies.length - 1; index >= 0; index--) {
      const zombie = state.zombies[index];
      zombie.trapCooldown = Math.max(0, zombie.trapCooldown - dt);
      const distance = Math.hypot(player.x - zombie.x, player.y - zombie.y);
      const trap = state.structures.find((structure) => structure.type === 'spikeTrap' && structure.charges > 0 &&
        Math.hypot(zombie.x - structure.x, zombie.y - structure.y) < 27);
      if (trap && zombie.trapCooldown <= 0) {
        trap.charges--;
        zombie.health = Math.max(0, zombie.health - 40);
        zombie.trapCooldown = 0.9;
        spawnParticles(zombie.x, zombie.y, 8, ['#d8c88b', '#a3bf89'], 'spark');
        if (trap.charges <= 0) state.structures = state.structures.filter((structure) => structure !== trap);
        if (zombie.health <= 0) {
          state.zombies.splice(index, 1);
          showToast('Pułapka zatrzymała zombie.');
          continue;
        }
      }
      const lit = state.fires.some((fire) => Math.hypot(fire.x - zombie.x, fire.y - zombie.y) < 165);
      const sheltered = protectedByShelter || state.structures.some((structure) =>
        structure.type === 'barricade' && barricadeDistance(player.x, player.y, structure) < 36);
      if ((lit || sheltered) && zombie.phase !== 'retreat') {
        zombie.phase = 'retreat';
        zombie.timer = 1.4;
      }

      if (zombie.phase === 'stalk') {
        if (distance < 180) {
          zombie.phase = 'warning';
          zombie.timer = 1.15;
          showToast('Słyszysz jęk i ciężkie kroki — zombie szykuje się do ataku!');
          playSound('warning');
        } else {
          moveZombieToward(zombie, player.x, player.y, 66, dt);
        }
      } else if (zombie.phase === 'warning') {
        zombie.timer -= dt;
        if (zombie.timer <= 0) {
          zombie.phase = 'charge';
          zombie.timer = 0.6;
        }
      } else if (zombie.phase === 'charge') {
        moveZombieToward(zombie, player.x, player.y, 310, dt);
        zombie.timer -= dt;
        if (distance < 40) {
          zombie.phase = 'retreat';
          zombie.timer = 1.5;
          zombie.attacks++;
          if (state.invulnerable > 0) {
            spawnParticles(player.x, player.y, 8, ['#d8e6d4', '#b0d7d0', '#e7d8a8'], 'spark');
            showToast('Unik udany — zombie nie zdołał cię dosięgnąć!');
          } else if (actionDown('block') && state.equippedWeapon === 'spear' && player.stamina >= 12) {
            player.stamina -= 12;
            player.health = clamp(player.health - 3, 0, 100);
            playerAnim.actionUntil = performance.now() + 400;
            playerAnim.actionType = 'block';
            spawnParticles(player.x, player.y, 8, ['#d8d0a6', '#a8bdad'], 'spark');
            showToast('Zasłaniasz się włócznią przed ciosem zombie.');
          } else {
            player.health = clamp(player.health - 14, 0, 100);
            playerAnim.actionUntil = performance.now() + 480;
            playerAnim.actionType = 'hurt';
            damageFlash = 0.8;
            spawnParticles(player.x, player.y, 14, ['#b9d1c2', '#8eaf9d', '#d2d3bb'], 'spark');
            showToast('Zombie cię rani! Uciekaj do ognia albo schronienia.');
          }
          updateHud();
        } else if (zombie.timer <= 0) {
          zombie.phase = 'retreat';
          zombie.timer = 1.1;
        }
      } else if (zombie.phase === 'retreat') {
        zombie.timer -= dt;
        moveZombieToward(zombie, zombie.x + (zombie.x - player.x), zombie.y + (zombie.y - player.y), 150, dt);
        if (zombie.timer <= 0 || distance > 520) state.zombies.splice(index, 1);
      }
    }
  }

  function nearestInteraction() {
    if (!state) return null;
    const player = state.player;
    if (state.location === 'cave') {
      const exitDistance = Math.hypot(player.x - CAVE_START.x, player.y - CAVE_START.y);
      if (exitDistance < 52) return { type: 'caveExit', distance: exitDistance, x: CAVE_START.x, y: CAVE_START.y };
      if (!state.caveRelicFound) {
        const relicDistance = Math.hypot(player.x - CAVE_RELIC.x, player.y - CAVE_RELIC.y);
        if (relicDistance < 55) return { type: 'caveRelic', distance: relicDistance, x: CAVE_RELIC.x, y: CAVE_RELIC.y };
      }
      let caveTarget = null;
      for (const node of state.caveNodes) {
        if (node.harvested) continue;
        const distance = Math.hypot(player.x - node.x, player.y - node.y);
        if (distance < 48 && (!caveTarget || distance < caveTarget.distance)) {
          caveTarget = { type: 'caveCrystal', node, distance, x: node.x, y: node.y };
        }
      }
      return caveTarget;
    }
    const caveDistance = Math.hypot(player.x - CAVE_ENTRY.x, player.y - CAVE_ENTRY.y);
    if (caveDistance < 72) return { type: 'caveEntry', distance: caveDistance, x: CAVE_ENTRY.x, y: CAVE_ENTRY.y };
    if (state.inventory.signalKit > 0) {
      const distance = Math.hypot(player.x - SIGNAL.x, player.y - SIGNAL.y);
      if (distance < 84) return { type: 'signal', distance, x: SIGNAL.x, y: SIGNAL.y };
    }
    if (!state.searchedWreck) {
      const wreckDistance = Math.hypot(player.x - WRECK.x, player.y - WRECK.y);
      if (wreckDistance < 76) return { type: 'wreck', distance: wreckDistance, x: WRECK.x, y: WRECK.y };
    }
    const springDistance = Math.hypot(player.x - SPRING.x, player.y - SPRING.y);
    if (springDistance < 70) return { type: 'spring', distance: springDistance, x: SPRING.x, y: SPRING.y };
    let nearest = null;
    for (const animal of state.animals) {
      if (animal.dead) continue;
      const distance = Math.hypot(player.x - animal.x, player.y - animal.y);
      if (distance < 128 && (!nearest || distance < nearest.distance)) {
        nearest = { type: 'creature', animal, distance, x: animal.x, y: animal.y };
      }
    }
    for (const node of nodes) {
      if (node.harvested) continue;
      const distance = Math.hypot(player.x - node.x, player.y - node.y);
      if (distance < 68 && (!nearest || distance < nearest.distance)) nearest = { type: 'resource', node, distance, x: node.x, y: node.y };
    }
    for (const fire of state.fires) {
      const distance = Math.hypot(player.x - fire.x, player.y - fire.y);
      if (distance < 64 && (!nearest || distance < nearest.distance)) nearest = { type: 'fire', fire, distance, x: fire.x, y: fire.y };
    }
    return nearest;
  }

  function interact() {
    if (!state || paused || state.won) return;
    const target = nearestInteraction();
    if (!target) {
      showToast('Nie ma tu niczego, z czym można wejść w interakcję.');
      return;
    }
    const targetX = target.x - state.player.x;
    const targetY = target.y - state.player.y;
    if (Math.abs(targetX) > Math.abs(targetY)) state.player.facing = targetX > 0 ? 'right' : 'left';
    else state.player.facing = targetY > 0 ? 'down' : 'up';
    playerAnim.actionUntil = performance.now() + 480;
    playerAnim.actionType = target.type === 'fire' ? 'rest' : target.type === 'resource'
      ? target.node.type === 'rock' ? 'mine' : ['palm', 'tree'].includes(target.node.type) ? 'chop' : 'gather'
      : target.type === 'spring' ? 'drink' : target.type === 'signal' ? 'build' :
        target.type === 'caveCrystal' ? 'mine' : 'gather';
    if (target.type === 'resource') {
      resourceImpact = { id: target.node.id, at: performance.now(), type: 'resource' };
    }
    if (target.type === 'caveEntry') {
      state.caveReturn = { x: state.player.x, y: state.player.y };
      state.location = 'cave';
      state.player.x = CAVE_START.x;
      state.player.y = CAVE_START.y;
      stopPlayerMotion();
      state.caveVisited = true;
      const caveLandmark = LANDMARKS.find((landmark) => landmark.id === 'cave');
      discoverLocation(caveLandmark);
      addJournalEntry('cave-first-note', 'Szum pod kamieniem', 'Korytarz schodzi głębiej, niż sugeruje szczelina. Na ścianach powtarza się znak przypominający falę przeciętą pionową kreską. Gdzieś z przodu odpowiada mu miarowy stuk.');
      showToast('Wchodzisz do groty. Jasny korytarz za plecami prowadzi z powrotem na powierzchnię.');
      playSound('discover');
      updateHud();
      saveGame(false);
      return;
    }
    if (target.type === 'caveExit') {
      state.location = 'surface';
      state.player.x = state.caveReturn ? state.caveReturn.x : CAVE_ENTRY.x;
      state.player.y = state.caveReturn ? state.caveReturn.y : CAVE_ENTRY.y;
      stopPlayerMotion();
      state.caveReturn = null;
      lastTrailPosition = { ...state.player };
      revealAroundPlayer(235);
      discoverNearbyLandmarks();
      showToast('Wychodzisz na powierzchnię. Możesz wrócić do groty w dowolnym momencie.');
      updateHud();
      saveGame(false);
      return;
    }
    if (target.type === 'caveCrystal') {
      target.node.harvested = true;
      state.inventory.crystal++;
      addJournalEntry(`cave-crystal-${target.node.id}`, 'Kryształ z głębi', 'Półprzezroczysty minerał pulsuje słabym, chłodnym światłem. W jego strukturze biegną te same linie co na ścianach groty.');
      spawnParticles(target.x, target.y, 10, ['#9de2d1', '#b6d6ee', '#eff8d7'], 'spark');
      showToast('Zbierasz świecący kryształ.');
      playSound('collect');
      updateHud();
      renderJournal();
      saveGame(false);
      return;
    }
    if (target.type === 'caveRelic') {
      state.caveRelicFound = true;
      state.inventory.crystal++;
      addJournalEntry('cave-relic', 'Znak pod wyspą', 'Na końcu korytarza leży gładki, metaliczny krążek. Znak na nim odpowiada śladom z notatki znalezionej przy wraku — ktoś badał to miejsce niedawno.');
      spawnParticles(target.x, target.y, 20, ['#b9e8d2', '#d2c68b', '#f3edc6'], 'spark');
      showToast('Odnaleziono ślad dawnej ekspedycji. Wpis dodano do dziennika.');
      playSound('discover');
      updateHud();
      renderJournal();
      saveGame(false);
      return;
    }
    if (target.type === 'creature') {
      const animal = target.animal;
      const info = CREATURE_INFO[animal.type];
      if (!state.observedCreatures.includes(animal.type)) {
        state.observedCreatures.push(animal.type);
        addJournalEntry(`creature-${animal.type}`, info.journal, info.text);
        renderJournal();
      }
      animal.flee = Math.max(animal.flee, 2.2);
      showToast(`Obserwujesz: ${info.name}. Wpis dodano do dziennika.`);
      playSound('discover');
      saveGame(false);
      return;
    }
    if (target.type === 'signal') {
      state.inventory.signalKit--;
      state.won = true;
      paused = true;
      ui.victory.hidden = false;
      spawnParticles(target.x, target.y, 26, ['#ffe59c', '#f7a94b', '#fff4d2'], 'spark');
      playSound('discover');
      saveGame(false);
      updateHud();
      return;
    }
    if (target.type === 'wreck') {
      state.searchedWreck = true;
      state.inventory.water += 2;
      state.inventory.berries += 2;
      state.inventory.fiber += 1;
      addJournalEntry('wreck-search', 'Zapas z wraku', 'Wśród desek znalazłem dwie manierki, garść jagód i ocalałą notatkę o silnym prądzie przy zachodnim brzegu.');
      spawnParticles(target.x, target.y - 12, 14, ['#d7c58c', '#e7d28d', '#88c9c4'], 'pickup');
      showToast('We wraku: 2 wody, 2 porcje jagód i włókno.');
      playSound('collect');
      updateHud();
      renderJournal();
      saveGame(false);
      return;
    }
    if (target.type === 'spring') {
      state.player.thirst = clamp(state.player.thirst + 42, 0, 100);
      spawnParticles(target.x, target.y, 10, ['#b2edf0', '#70c8d0', '#e6f4cf'], 'water');
      showToast('Napij się ze źródła. Pragnienie spada.');
      playSound('water');
      updateHud();
      saveGame(false);
      return;
    }
    if (target.type === 'fire') {
      if (state.inventory.rawMeat > 0) {
        state.inventory.rawMeat--;
        state.inventory.cookedMeat++;
        showToast('Upiekłeś mięso przy ognisku. Teraz jest bardziej pożywne.');
      } else if (state.inventory.berries > 0) {
        state.inventory.berries--;
        state.player.health = clamp(state.player.health + 18, 0, 100);
        showToast('Odpoczynek przy ogniu i porcja jagód przywracają siły.');
      } else {
        state.player.health = clamp(state.player.health + 6, 0, 100);
        showToast('Ogrzewasz się przy ogniu. Jagody dałyby ci więcej sił.');
      }
      spawnParticles(target.x, target.y - 9, 8, ['#efaa5f', '#ffdc9b'], 'spark');
      playSound('fire');
      updateHud();
      saveGame(false);
      return;
    }
    const node = target.node;
    node.harvested = true;
    spawnParticles(node.x, node.y - 8, 12, ['#e5d19b', '#b6d08b', '#eab58b'], 'pickup');
    playSound('collect');
    let message = '';
    if (node.type === 'palm') {
      const wood = state.hasAxe ? 4 : 2;
      state.inventory.wood += wood;
      state.inventory.fiber += 1;
      if (Math.random() < 0.45) state.inventory.coconut += 1;
      message = `Zebrano: ${wood} drewna i 1 włókno.`;
    } else if (node.type === 'tree') {
      const wood = state.hasAxe ? 4 : 2;
      state.inventory.wood += wood;
      message = `Zebrano: ${wood} drewna.`;
    } else if (node.type === 'bush') {
      state.inventory.berries += 2;
      if (Math.random() < 0.5) state.inventory.fiber++;
      message = 'Zebrano 2 porcje jagód.';
    } else if (node.type === 'rock') {
      state.inventory.stone += 2;
      message = 'Zebrano 2 kamienie.';
    } else {
      state.inventory.fiber += 2;
      message = 'Zebrano 2 włókna.';
    }
    showToast(message);
    updateHud();
    saveGame(false);
  }

  function craft(recipeName) {
    if (!state || (paused && activePanel !== 'crafting') || state.won) return;
    const recipe = RECIPES[recipeName];
    if (!recipe) return;
    if (recipeAlreadyMade(recipeName)) {
      showToast(`${recipe.label} jest już w plecaku.`);
      return;
    }
    for (const [item, amount] of Object.entries(recipe.cost)) {
      if (state.inventory[item] < amount) {
        showToast(`Brakuje materiałów na: ${recipe.label.toLowerCase()}.`);
        return;
      }
    }
    for (const [item, amount] of Object.entries(recipe.cost)) state.inventory[item] -= amount;
    if (recipe.output === 'axe') {
      state.hasAxe = true;
      state.inventory.axe = 1;
      state.equippedTool = 'axe';
    } else if (recipe.output === 'spear') {
      state.inventory.spear++;
      state.equippedWeapon = 'spear';
    } else {
      state.inventory[recipe.output]++;
    }
    playerAnim.actionUntil = performance.now() + 480;
    playerAnim.actionType = 'craft';
    showToast(`Wytworzono: ${recipe.label}. Przedmiot trafił do plecaka.`);
    spawnParticles(state.player.x, state.player.y - 8, 16, ['#e9c874', '#c4d5a1', '#fff1c8'], 'spark');
    playSound('craft');
    renderCraftingUi();
    updateHud();
    saveGame(false);
  }

  function recipeAlreadyMade(name) {
    const recipe = RECIPES[name];
    if (!recipe || !state) return false;
    if (recipe.output === 'axe') return state.hasAxe;
    if (recipe.output === 'spear') return state.inventory.spear > 0;
    if (recipe.output === 'signalKit') return state.inventory.signalKit > 0;
    return false;
  }

  function canCraft(name) {
    const recipe = RECIPES[name];
    return Boolean(recipe && !recipeAlreadyMade(name) &&
      Object.entries(recipe.cost).every(([item, amount]) => state.inventory[item] >= amount));
  }

  function useSelected() {
    if (!state || (paused && activePanel !== 'inventory') || state.won) return;
    useItem(state.hotbar[selectedSlot] || HOTBAR_ITEMS[selectedSlot]);
  }

  function useItem(item) {
    if (!state) return false;
    if (['campfireKit', 'barricadeKit', 'spikeTrapKit', 'shelterKit'].includes(item)) return placeBuildable(item);
    if (state.inventory[item] <= 0) {
      showToast(`Nie masz przedmiotu: ${ITEM_INFO[item] ? ITEM_INFO[item].label.toLowerCase() : 'brak'}.`);
      return false;
    }
    if (item === 'berries') {
      state.inventory.berries--;
      state.player.hunger = clamp(state.player.hunger + 26, 0, 100);
      state.player.thirst = clamp(state.player.thirst + 3, 0, 100);
      showToast('Jagody zaspokajają głód.');
    } else if (item === 'coconut') {
      state.inventory.coconut--;
      state.player.hunger = clamp(state.player.hunger + 12, 0, 100);
      state.player.thirst = clamp(state.player.thirst + 24, 0, 100);
      showToast('Kokos gasi pragnienie i trochę syci.');
    } else if (item === 'water') {
      state.inventory.water--;
      state.player.thirst = clamp(state.player.thirst + 43, 0, 100);
      showToast('Woda przywraca siły.');
    } else if (item === 'rawMeat') {
      state.inventory.rawMeat--;
      state.player.hunger = clamp(state.player.hunger + 18, 0, 100);
      state.player.health = clamp(state.player.health - 4, 0, 100);
      showToast('Surowe mięso zaspokaja głód, ale osłabia organizm.');
    } else if (item === 'cookedMeat') {
      state.inventory.cookedMeat--;
      state.player.hunger = clamp(state.player.hunger + 36, 0, 100);
      state.player.health = clamp(state.player.health + 4, 0, 100);
      showToast('Pieczone mięso przywraca sytość i trochę zdrowia.');
    } else if (item === 'bandage') {
      if (state.player.health >= 100) {
        showToast('Nie masz żadnych ran do opatrzenia.');
        return false;
      }
      state.inventory.bandage--;
      state.player.health = clamp(state.player.health + 28, 0, 100);
      showToast('Opatrunek przywraca 28 punktów zdrowia.');
    } else {
      showToast(`${ITEM_INFO[item] ? ITEM_INFO[item].label : 'Tego przedmiotu'} nie można użyć bezpośrednio.`);
      return false;
    }
    playerAnim.actionUntil = performance.now() + 480;
    playerAnim.actionType = item === 'water' ? 'drink' : 'eat';
    spawnParticles(state.player.x, state.player.y - 12, 5, ['#d7e7b6', '#e8a77e'], 'pickup');
    playSound(item === 'water' || item === 'coconut' ? 'water' : 'collect');
    updateHud();
    saveGame(false);
    return true;
  }

  function placeCampfire() {
    if (!state || (paused && activePanel !== 'inventory') || state.inventory.campfireKit < 1) {
      showToast('Nie masz zestawu ogniska.');
      return;
    }
    if (state.location === 'cave') {
      showToast('Ognisko można rozpalić tylko na zewnątrz groty.');
      return;
    }
    if (state.fires.some((fire) => Math.hypot(fire.x - state.player.x, fire.y - state.player.y) < 100)) {
      showToast('W pobliżu już płonie ognisko.');
      return;
    }
    state.inventory.campfireKit--;
    state.fires.push({ x: state.player.x, y: state.player.y });
    playerAnim.actionUntil = performance.now() + 480;
    playerAnim.actionType = 'build';
    spawnParticles(state.player.x, state.player.y - 6, 20, ['#ffda88', '#f29b55', '#fff0b7'], 'spark');
    showToast('Ognisko rozpalone. Odpocznij przy nim, by odzyskać zdrowie.');
    playSound('fire');
    updateHud();
    saveGame(false);
  }

  function placeBuildable(item) {
    if (item === 'campfireKit') {
      if (state.inventory.campfireKit < 1) {
        showToast('Nie masz zestawu ogniska.');
        return false;
      }
      placeCampfire();
      return true;
    }
    const type = ({ barricadeKit: 'barricade', spikeTrapKit: 'spikeTrap', shelterKit: 'shelter' })[item];
    if (!type || state.inventory[item] < 1) {
      showToast(`Nie masz przedmiotu: ${ITEM_INFO[item].label.toLowerCase()}.`);
      return false;
    }
    const direction = ({ up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } })[state.player.facing];
    const x = state.player.x + direction.x * 54;
    const y = state.player.y + direction.y * 54;
    if (!isPlacementClear(x, y)) {
      showToast('Nie ma tu miejsca na budowę. Odsuń się od drzew, skał i innych konstrukcji.');
      return false;
    }
    state.structures.push({
      id: state.structures.length ? Math.max(...state.structures.map((structure) => structure.id)) + 1 : 0,
      type,
      x,
      y,
      facing: state.player.facing,
      health: 100,
      charges: 3
    });
    state.inventory[item]--;
    playerAnim.actionUntil = performance.now() + 480;
    playerAnim.actionType = 'build';
    spawnParticles(x, y - 6, 14, ['#ffda88', '#c4d5a1', '#fff0b7'], 'spark');
    showToast(type === 'shelter' ? 'Schronienie gotowe. Ukryj się w nim, gdy zapadnie noc.' :
      type === 'spikeTrap' ? 'Pułapka kolcowa uzbrojona.' : 'Barykada postawiona.');
    playSound('craft');
    updateHud();
    saveGame(false);
    return true;
  }

  function updateHud() {
    if (!state) return;
    const inv = state.inventory;
    const player = state.player;
    if (!inventoryUiBuilt) buildInventoryUi();
    for (const [key, element] of [['health', ui.healthMeter], ['hunger', ui.hungerMeter], ['thirst', ui.thirstMeter]]) {
      const value = clamp(Math.round(player[key]), 0, 100);
      element.style.width = `${value}%`;
      element.style.filter = value < 25 ? 'saturate(.7) brightness(.8)' : '';
      element.classList.toggle('low', value < 25);
      ui[`${key}Value`].textContent = String(value);
    }
    ui.staminaMeter.style.width = `${Math.round(player.stamina)}%`;
    ui.staminaMeter.classList.toggle('low', player.stamina < 24);
    ui.staminaValue.textContent = String(Math.round(player.stamina));
    ui.statusNote.textContent = state.zombies.length
      ? `${state.zombies.length} zombie w pobliżu! Użyj włóczni, ognia lub schronienia.`
      : isNight() ? 'Nocą przychodzą zombie. Przygotuj ognisko i zbuduj obronę.' :
        player.health < 30 ? 'Twoje zdrowie jest krytyczne. Znajdź ognisko.' :
          player.hunger < 25 || player.thirst < 25 ? 'Zapasów jest mało. Znajdź źródło lub jedzenie.' : 'Odpoczywaj i pilnuj zapasów.';
    ui.toolStatus.textContent = state.equippedWeapon === 'spear' ? 'Włócznia gotowa' :
      state.equippedTool === 'axe' ? 'Topór gotowy' : 'Bez wyposażenia';
    ui.toolSlotName.textContent = state.equippedTool === 'axe' ? 'Kamienny topór' : 'Puste';
    ui.weaponSlotName.textContent = state.equippedWeapon === 'spear' ? 'Włócznia' : 'Puste';
    $('tool-slot').disabled = !state.hasAxe;
    $('tool-slot').title = state.hasAxe ? 'Kliknij, aby założyć lub schować topór.' : 'Wytwórz kamienny topór w księdze receptur.';
    $('weapon-slot').disabled = state.inventory.spear < 1;
    $('weapon-slot').title = state.inventory.spear > 0 ? 'Kliknij, aby założyć lub schować włócznię.' : 'Wytwórz włócznię w księdze receptur.';
    renderInventoryUi();
    for (let index = 0; index < HOTBAR_ITEMS.length; index++) {
      const item = state.hotbar[index] || HOTBAR_ITEMS[index];
      const button = hotbarButtons[index];
      const amount = inv[item] || 0;
      const previousAmount = Number(button.dataset.itemCount);
      if (button.dataset.itemId === item && Number.isFinite(previousAmount) && amount > previousAmount) {
        button.classList.remove('item-gained');
        void button.offsetWidth;
        button.classList.add('item-gained');
      }
      button.dataset.itemId = item;
      button.dataset.itemCount = String(amount);
      button.classList.toggle('selected', selectedSlot === index);
      button.disabled = !ITEM_INFO[item];
      button.setAttribute('aria-label', `${index + 1}: ${ITEM_INFO[item].label}, ${amount}`);
      button.title = `${ITEM_INFO[item].label}: ${ITEM_INFO[item].description}`;
      button.querySelector('.hotbar-emoji').innerHTML = itemIconSvg(ITEM_INFO[item].icon);
      button.querySelector('.hotbar-count').textContent = String(amount);
    }
    const selected = state.hotbar[selectedSlot] || HOTBAR_ITEMS[selectedSlot];
    const canUse = ['berries', 'coconut', 'water', 'rawMeat', 'cookedMeat', 'bandage',
      'campfireKit', 'barricadeKit', 'spikeTrapKit', 'shelterKit'].includes(selected);
    ui.use.disabled = !canUse || inv[selected] < 1 || (selected === 'bandage' && player.health >= 100);
    const selectedIsBuildable = ['campfireKit', 'barricadeKit', 'spikeTrapKit', 'shelterKit'].includes(selected);
    ui.use.textContent = `${selectedIsBuildable ? 'Postaw' : 'Użyj'}: ${ITEM_INFO[selected].label} (Q)`;
    renderCraftingUi();

    if (state.location === 'cave') {
      ui.objective.textContent = state.caveRelicFound
        ? 'Ślad ekspedycji odnaleziony — wróć jasnym korytarzem do wejścia.'
        : 'Zbadaj grotę i podążaj za chłodnym blaskiem głębiej pod wyspę.';
    } else if (inv.signalKit > 0) {
      const distance = Math.hypot(player.x - SIGNAL.x, player.y - SIGNAL.y);
      ui.objective.textContent = distance < 84 ? 'Naciśnij E przy znaczniku, aby rozpalić sygnał!' : 'Zestaw gotowy — dotrzyj do złotego znacznika na zachodzie.';
    } else {
      ui.objective.textContent = `Zbierz materiały na sygnał: drewno ${inv.wood}/6 · włókno ${inv.fiber}/4 · kamień ${inv.stone}/3.`;
    }
    const gameMinutes = 8 * 60 + state.elapsed * GAME_MINUTES_PER_SECOND;
    const minutes = Math.floor(gameMinutes % (24 * 60));
    const day = 1 + Math.floor(gameMinutes / (24 * 60));
    ui.clock.textContent = `Dzień ${day} · ${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
    ui.weather.textContent = weatherLabel();
    ui.weather.title = weatherDescription();
    ui.worldSeed.textContent = `ZIARNO · ${state.seed}`;
    const target = nearestInteraction();
    if (target) {
      ui.context.textContent = target.type === 'signal' ? 'E · rozpal sygnał ratunkowy' :
        target.type === 'wreck' ? 'E · przeszukaj wrak' :
        target.type === 'spring' ? 'E · napij się ze źródła' :
          target.type === 'caveEntry' ? 'E · wejdź do groty' :
            target.type === 'caveExit' ? 'E · wróć na powierzchnię' :
              target.type === 'caveCrystal' ? 'E · zbierz świecący kryształ' :
                target.type === 'caveRelic' ? 'E · zbadaj metaliczny ślad' :
          target.type === 'creature' ? `E · obserwuj ${CREATURE_INFO[target.animal.type].name}${state.equippedWeapon === 'spear' ? ' | F · poluj' : ''}` :
          target.type === 'fire' ? 'E · odpocznij przy ognisku' :
            `E · zbierz ${nodeLabel(target.node.type)}`;
    } else {
      const swimming = state.location === 'surface' && isShallowWater(player.x, player.y) && !insideIsland(player.x, player.y, 0.012);
      ui.context.textContent = swimming
        ? `Brodzisz w wodzie · energia ${Math.round(player.stamina)}% · wróć na ląd`
        : 'WASD · ruch | E · akcja | Q · użyj | F · atak | Spacja · unik | R · blok';
    }
  }

  function buildInventoryUi() {
    for (let index = 0; index < 20; index++) {
      const item = INVENTORY_ITEMS[index];
      if (!item) {
        const empty = document.createElement('div');
        empty.className = 'inventory-empty';
        empty.setAttribute('aria-hidden', 'true');
        ui.inventory.append(empty);
        continue;
      }
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'inventory-item';
      slot.dataset.item = item;
      slot.innerHTML = `<span class="item-icon">${itemIconSvg(ITEM_INFO[item].icon)}</span><b class="inventory-count"></b>`;
      slot.title = `${ITEM_INFO[item].label} — ${ITEM_INFO[item].description}`;
      slot.setAttribute('aria-label', ITEM_INFO[item].label);
      slot.addEventListener('click', () => selectInventoryItem(item));
      ui.inventory.append(slot);
      inventorySlots.push(slot);
    }
    HOTBAR_ITEMS.forEach((item, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `hotbar-slot${selectedSlot === index ? ' selected' : ''}`;
      button.innerHTML = `<span class="hotbar-key">${index + 1}</span><span class="hotbar-emoji">${itemIconSvg(ITEM_INFO[item].icon)}</span><span class="hotbar-count">0</span>`;
      button.addEventListener('click', () => {
        if (activePanel === 'inventory' && selectedInventoryItem) {
          state.hotbar[index] = selectedInventoryItem;
          selectedSlot = index;
          showToast(`${ITEM_INFO[selectedInventoryItem].label} przypisano do miejsca ${index + 1}.`);
        } else selectedSlot = index;
        updateHud();
      });
      ui.hotbar.append(button);
      hotbarButtons.push(button);
      const inventoryButton = button.cloneNode(true);
      inventoryButton.classList.add('inventory-hotbar-slot');
      inventoryButton.addEventListener('click', () => {
        if (!selectedInventoryItem) {
          showToast('Najpierw wybierz przedmiot z plecaka.');
          return;
        }
        state.hotbar[index] = selectedInventoryItem;
        selectedSlot = index;
        showToast(`${ITEM_INFO[selectedInventoryItem].label} przypisano do miejsca ${index + 1}.`);
        updateHud();
      });
      ui.inventoryHotbar.append(inventoryButton);
      inventoryHotbarButtons.push(inventoryButton);
    });
    for (const [id, tool] of [['tool-slot', 'axe'], ['weapon-slot', 'spear']]) {
      $(id).addEventListener('click', () => {
        selectInventoryItem(tool);
        performInventoryAction();
      });
    }
    ui.inventoryEquip.addEventListener('click', performInventoryAction);
    renderRecipeCards();
    inventoryUiBuilt = true;
  }

  function inventoryCount(item) {
    if (item === 'axe') return state.hasAxe ? 1 : 0;
    return state.inventory[item] || 0;
  }

  function selectInventoryItem(item) {
    selectedInventoryItem = item;
    renderInventoryUi();
  }

  function renderInventoryUi() {
    if (!inventoryUiBuilt || !state) return;
    for (const slot of inventorySlots) {
      const item = slot.dataset.item;
      const amount = inventoryCount(item);
      slot.classList.toggle('selected', selectedInventoryItem === item);
      slot.classList.toggle('empty-stack', amount <= 0);
      slot.querySelector('.inventory-count').textContent = amount > 0 ? String(amount) : '';
      slot.setAttribute('aria-label', `${ITEM_INFO[item].label}, ${amount}`);
      slot.title = `${ITEM_INFO[item].label} ×${amount} — ${ITEM_INFO[item].description}`;
    }
    for (let index = 0; index < inventoryHotbarButtons.length; index++) {
      const item = state.hotbar[index] || HOTBAR_ITEMS[index];
      inventoryHotbarButtons[index].classList.toggle('selected', selectedSlot === index);
      inventoryHotbarButtons[index].querySelector('.hotbar-emoji').innerHTML = itemIconSvg(ITEM_INFO[item].icon);
      const amount = inventoryCount(item);
      inventoryHotbarButtons[index].querySelector('.hotbar-count').textContent = String(amount);
      inventoryHotbarButtons[index].title = `${index + 1}: ${ITEM_INFO[item].label}`;
      inventoryHotbarButtons[index].setAttribute('aria-label', `${index + 1}: ${ITEM_INFO[item].label}, ${amount}`);
    }
    if (!selectedInventoryItem) {
      ui.inventoryDetails.innerHTML = '<span class="eyebrow">SZCZEGÓŁY</span><p>Wybierz przedmiot, aby zobaczyć jego opis i dostępne akcje.</p>';
      ui.inventoryEquip.textContent = 'Wybierz przedmiot';
      ui.inventoryEquip.disabled = true;
      return;
    }
    const item = selectedInventoryItem;
    const amount = inventoryCount(item);
    const info = ITEM_INFO[item];
    ui.inventoryDetails.replaceChildren();
    const heading = document.createElement('span');
    heading.className = 'eyebrow';
    heading.textContent = info.category.toUpperCase();
    const title = document.createElement('h3');
    title.textContent = info.label;
    const count = document.createElement('small');
    count.textContent = `W plecaku: ${amount}`;
    const description = document.createElement('p');
    description.textContent = info.description;
    ui.inventoryDetails.append(heading, title, count, description);
    ui.inventoryEquip.disabled = amount <= 0;
    if (item === 'axe') {
      ui.inventoryEquip.textContent = state.equippedTool === 'axe' ? 'Odłóż topór' : 'Załóż topór';
    } else if (item === 'spear') {
      ui.inventoryEquip.textContent = state.equippedWeapon === 'spear' ? 'Schowaj włócznię' : 'Załóż włócznię';
    } else if (['campfireKit', 'barricadeKit', 'spikeTrapKit', 'shelterKit'].includes(item)) {
      ui.inventoryEquip.textContent = item === 'campfireKit' ? 'Rozpal ognisko' : 'Postaw konstrukcję';
    } else if (['berries', 'coconut', 'water', 'rawMeat', 'cookedMeat', 'bandage'].includes(item)) {
      ui.inventoryEquip.textContent = 'Użyj przedmiotu';
      ui.inventoryEquip.disabled = amount <= 0 || (item === 'bandage' && state.player.health >= 100);
    } else {
      ui.inventoryEquip.textContent = 'Wybierz miejsce na pasku';
    }
  }

  function performInventoryAction() {
    if (!state || !selectedInventoryItem) return;
    const item = selectedInventoryItem;
    if (item === 'axe' && state.hasAxe) {
      state.equippedTool = state.equippedTool === 'axe' ? null : 'axe';
      showToast(state.equippedTool ? 'Topór założony — zyskasz więcej drewna.' : 'Topór schowany.');
    } else if (item === 'spear' && state.inventory.spear > 0) {
      state.equippedWeapon = state.equippedWeapon === 'spear' ? null : 'spear';
      showToast(state.equippedWeapon ? 'Włócznia gotowa. F · atak | R · blok.' : 'Włócznia schowana.');
    } else if (['campfireKit', 'barricadeKit', 'spikeTrapKit', 'shelterKit'].includes(item)) {
      placeBuildable(item);
    } else if (['berries', 'coconut', 'water', 'rawMeat', 'cookedMeat', 'bandage'].includes(item)) {
      useItem(item);
    } else {
      showToast('Wybierz jedno z pięciu miejsc paska, aby przypisać do niego przedmiot.');
    }
    updateHud();
    saveGame(false);
  }

  function renderRecipeCards() {
    const entries = Object.entries(RECIPES);
    ui.craftCount.textContent = `${entries.length} PLANÓW`;
    ui.recipeList.replaceChildren(...entries.map(([name, recipe]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'recipe-card';
      button.dataset.recipe = name;
      button.innerHTML = `<span class="recipe-icon">${itemIconSvg(recipe.icon)}</span><span class="recipe-copy"><b>${recipe.label}</b><small></small></span><span class="recipe-state"></span>`;
      button.addEventListener('click', () => {
        selectedRecipe = name;
        renderCraftingUi();
      });
      recipeButtons[name] = button;
      return button;
    }));
  }

  function renderCraftingUi() {
    if (!state || !inventoryUiBuilt) return;
    for (const [name, button] of Object.entries(recipeButtons)) {
      const recipe = RECIPES[name];
      const ready = canCraft(name);
      const alreadyMade = recipeAlreadyMade(name);
      const materials = Object.entries(recipe.cost).map(([item, amount]) =>
        `${ITEM_INFO[item].label.toLowerCase()} ${state.inventory[item] || 0}/${amount}`).join(' · ');
      button.querySelector('.recipe-copy small').textContent = materials;
      button.querySelector('.recipe-state').textContent = alreadyMade ? '✓' : ready ? 'GOTOWE' : 'BRAK';
      button.classList.toggle('selected', selectedRecipe === name);
      button.classList.toggle('craftable', ready);
      button.disabled = alreadyMade;
      button.title = alreadyMade ? 'Ten przedmiot jest już w plecaku' : ready ? 'Kliknij, aby wytworzyć' : `Brakuje składników: ${materials}`;
    }
    const recipe = RECIPES[selectedRecipe];
    if (!recipe) return;
    ui.recipeDetails.replaceChildren();
    const heading = document.createElement('span');
    heading.className = 'eyebrow';
    heading.textContent = 'STÓŁ RZEMIEŚLNICZY';
    const title = document.createElement('h3');
    title.textContent = recipe.label;
    const subtitle = document.createElement('p');
    subtitle.textContent = 'Wymagane składniki';
    const grid = document.createElement('div');
    grid.className = 'crafting-grid';
    const ingredients = Object.entries(recipe.cost);
    for (let index = 0; index < 9; index++) {
      const cell = document.createElement('div');
      cell.className = 'craft-cell';
      const ingredient = ingredients[index];
      if (ingredient) {
        const [item, amount] = ingredient;
        const owned = state.inventory[item] || 0;
        cell.innerHTML = `${itemIconSvg(ITEM_INFO[item].icon)}<b>${amount}</b>`;
        cell.classList.toggle('missing', owned < amount);
        cell.title = `${ITEM_INFO[item].label}: masz ${owned}, potrzeba ${amount}`;
      }
      grid.append(cell);
    }
    const arrow = document.createElement('span');
    arrow.className = 'craft-arrow';
    arrow.textContent = '→';
    const output = document.createElement('div');
    output.className = 'craft-output';
    output.innerHTML = `${itemIconSvg(recipe.icon)}<span>${recipe.label}</span>`;
    const button = document.createElement('button');
    button.className = 'primary-button craft-submit';
    button.type = 'button';
    button.disabled = !canCraft(selectedRecipe);
    button.textContent = recipeAlreadyMade(selectedRecipe) ? 'Już wytworzono' : canCraft(selectedRecipe) ? 'Wytwórz przedmiot' : 'Brakuje składników';
    button.addEventListener('click', () => craft(selectedRecipe));
    const note = document.createElement('small');
    note.className = 'craft-hint';
    note.textContent = recipeAlreadyMade(selectedRecipe)
      ? 'Możesz wytworzyć ten przedmiot tylko raz.'
      : 'Przedmiot trafi do plecaka. Brakujące składniki nie zostaną zużyte.';
    ui.recipeDetails.append(heading, title, subtitle, grid, arrow, output, button, note);
  }

  function renderRecipeIcons() {
    for (const icon of document.querySelectorAll('[data-icon]')) icon.innerHTML = itemIconSvg(icon.dataset.icon);
  }

  function nodeLabel(type) {
    return ({ palm: 'palmę', tree: 'drewno', bush: 'jagody', rock: 'kamienie', fiber: 'włókna' })[type] || 'zasób';
  }

  function weatherLabel() {
    if (!state || !state.weather) return 'POGODNIE';
    return ({ clear: '☀ POGODNIE', cloudy: '☁ POCHMURNO', rain: '☂ DESZCZ', storm: 'ϟ BURZA' })[state.weather.type];
  }

  function weatherDescription() {
    return state && state.weather && ['rain', 'storm'].includes(state.weather.type)
      ? 'Deszcz ogranicza widoczność, ale nie zmienia tempa przetrwania.'
      : 'Pogoda jest wyłącznie wizualna i nie zmienia tempa przetrwania.';
  }

  function spawnParticles(x, y, count, colors, kind) {
    const remaining = Math.max(0, 150 - particles.length);
    for (let index = 0; index < Math.min(count, remaining); index++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = kind === 'water' ? 22 + Math.random() * 48 : 16 + Math.random() * 55;
      const life = 0.35 + Math.random() * 0.5;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (kind === 'spark' ? 26 : 8),
        life, maxLife: life,
        size: kind === 'water' ? 1.5 + Math.random() * 2 : 1.5 + Math.random() * 2.4,
        color: colors[Math.floor(Math.random() * colors.length)],
        kind
      });
    }
  }

  function updateParticles(dt) {
    for (let index = particles.length - 1; index >= 0; index--) {
      const particle = particles[index];
      particle.life -= dt;
      if (particle.life <= 0) {
        particles.splice(index, 1);
        continue;
      }
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= 1 - Math.min(1, dt * 1.6);
      particle.vy += (particle.kind === 'water' ? -18 : 35) * dt;
    }
  }

  function movePlayer(dt) {
    let horizontal = (actionDown('right') ? 1 : 0) - (actionDown('left') ? 1 : 0);
    let vertical = (actionDown('down') ? 1 : 0) - (actionDown('up') ? 1 : 0);
    const dodging = state.dodgeTimer > 0 && state.dodgeDirection;
    if (dodging) {
      horizontal = state.dodgeDirection.x;
      vertical = state.dodgeDirection.y;
    }
    const hasInput = Boolean(horizontal || vertical);
    if (hasInput && !dodging) {
      if (Math.abs(horizontal) >= Math.abs(vertical) && horizontal) state.player.facing = horizontal > 0 ? 'right' : 'left';
      else if (vertical) state.player.facing = vertical > 0 ? 'down' : 'up';
    }
    const oldX = state.player.x;
    const oldY = state.player.y;
    const magnitude = Math.hypot(horizontal, vertical);
    const swimming = state.location === 'surface' && isShallowWater(state.player.x, state.player.y) &&
      !insideIsland(state.player.x, state.player.y, 0.012);
    const sprinting = actionDown('sprint') && !swimming && state.player.stamina > 0;
    const terrainSpeed = state.location === 'surface'
      ? ({ shore: 1.04, forest: 1, highlands: 0.92, marsh: 0.78 })[biomeAt(state.player.x, state.player.y).id]
      : 1;
    const targetSpeed = dodging ? 440 : swimming ? 118 : 195 * (sprinting ? 1.45 : 1) * terrainSpeed;
    const targetX = hasInput ? horizontal / magnitude * targetSpeed : 0;
    const targetY = hasInput ? vertical / magnitude * targetSpeed : 0;
    const acceleration = dodging ? 6200 : hasInput ? 1900 : 2200;
    playerMotion.x += clamp(targetX - playerMotion.x, -acceleration * dt, acceleration * dt);
    playerMotion.y += clamp(targetY - playerMotion.y, -acceleration * dt, acceleration * dt);
    if (!hasInput && Math.abs(playerMotion.x) < 3) playerMotion.x = 0;
    if (!hasInput && Math.abs(playerMotion.y) < 3) playerMotion.y = 0;

    const deltaX = playerMotion.x * dt;
    const deltaY = playerMotion.y * dt;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(deltaX), Math.abs(deltaY)) / 7));
    for (let step = 0; step < steps; step++) {
      const stepX = deltaX / steps;
      const stepY = deltaY / steps;
      const nextX = state.player.x + stepX;
      const canMoveX = state.location === 'cave'
        ? caveFloorAt(nextX, state.player.y, caveFloors)
        : canStandOnSurface(nextX, state.player.y, state.player.x, state.player.y);
      if (canMoveX) state.player.x = nextX;
      else playerMotion.x = 0;
      const nextY = state.player.y + stepY;
      const canMoveY = state.location === 'cave'
        ? caveFloorAt(state.player.x, nextY, caveFloors)
        : canStandOnSurface(state.player.x, nextY, state.player.x, state.player.y);
      if (canMoveY) state.player.y = nextY;
      else playerMotion.y = 0;
    }

    const movedX = state.player.x - oldX;
    const movedY = state.player.y - oldY;
    const distanceMoved = Math.hypot(movedX, movedY);
    playerAnim.moving = distanceMoved > 0.02;
    const currentSpeed = Math.hypot(movedX, movedY) / Math.max(dt, 0.001);
    playerAnim.phase += dt * (dodging ? 20 : swimming ? 5 : 10 * clamp(currentSpeed / 195, 0.35, 1.5));
    playerAnim.stepClock += dt;
    const swimmingAfterMove = state.location === 'surface' && isShallowWater(state.player.x, state.player.y) &&
      !insideIsland(state.player.x, state.player.y, 0.012);
    if (state.location === 'surface' && swimmingAfterMove !== swimming) {
      spawnParticles(state.player.x, state.player.y + 5, 9, ['#c5eee0', '#75c6c3', '#e6f0d7'], 'water');
    }
    if (state.location === 'surface' && distanceMoved > 0 &&
        Math.hypot(state.player.x - lastTrailPosition.x, state.player.y - lastTrailPosition.y) >= 30) {
      state.trail.push({ x: state.player.x, y: state.player.y });
      if (state.trail.length > 400) state.trail.shift();
      lastTrailPosition = { x: state.player.x, y: state.player.y };
    }
    if (playerAnim.moving && playerAnim.stepClock >= (sprinting ? 0.27 : swimming ? 0.46 : 0.34)) {
      playerAnim.stepClock = 0;
      if (state.location === 'surface' && insideIsland(state.player.x, state.player.y) && Math.hypot((state.player.x - WORLD.cx) / WORLD.rx, (state.player.y - WORLD.cy) / WORLD.ry) > 0.88) {
        spawnParticles(state.player.x, state.player.y + 5, 2, ['#d7c18b', '#c4b17e'], 'dust');
      }
      if (swimmingAfterMove) spawnParticles(state.player.x, state.player.y + 5, 2, ['#c5eee0', '#75c6c3'], 'water');
      playSound('step');
    }
    if (!playerAnim.moving) playerAnim.stepClock = 0;
  }

  function update(dt) {
    if (!state || paused || state.won) return;
    const safeDt = Math.min(dt, 0.05);
    const previousHealth = state.player.health;
    state.dodgeCooldown = Math.max(0, state.dodgeCooldown - safeDt);
    state.dodgeTimer = Math.max(0, state.dodgeTimer - safeDt);
    state.invulnerable = Math.max(0, state.invulnerable - safeDt);
    state.attackCooldown = Math.max(0, state.attackCooldown - safeDt);
    if (actionDown('block') && state.equippedWeapon === 'spear') {
      playerAnim.actionUntil = performance.now() + 100;
      playerAnim.actionType = 'block';
    }
    movePlayer(safeDt);
    const swimming = state.location === 'surface' && isShallowWater(state.player.x, state.player.y) && !insideIsland(state.player.x, state.player.y, 0.012);
    const sprinting = actionDown('sprint') && !swimming && state.player.stamina > 0;
    if (swimming) state.player.stamina = Math.max(0, state.player.stamina - safeDt * 16);
    else if (sprinting && playerAnim.moving) state.player.stamina = Math.max(0, state.player.stamina - safeDt * 5);
    else if (state.dodgeTimer <= 0) state.player.stamina = Math.min(100, state.player.stamina + safeDt * 17);
    if (swimming && state.player.stamina <= 0) state.player.health = Math.max(0, state.player.health - safeDt * 0.45);
    state.elapsed += safeDt;
    state.playTime += safeDt;
    if (!state.weather) state.weather = { type: 'clear', remaining: 75, flash: 0 };
    state.weather.remaining -= safeDt;
    state.weather.flash = Math.max(0, (state.weather.flash || 0) - safeDt);
    if (state.weather.remaining <= 0) {
      const roll = Math.random();
      state.weather.type = roll < 0.48 ? 'clear' : roll < 0.72 ? 'cloudy' : roll < 0.94 ? 'rain' : 'storm';
      state.weather.remaining = 55 + Math.random() * 105;
      if (state.weather.type === 'storm') state.weather.flash = 0.25;
    } else if (state.weather.type === 'storm' && Math.random() < safeDt * 0.014) {
      state.weather.flash = 0.16 + Math.random() * 0.2;
    }
    state.player.hunger = clamp(state.player.hunger - safeDt * 0.022, 0, 100);
    state.player.thirst = clamp(state.player.thirst - safeDt * 0.035, 0, 100);
    if (state.player.hunger <= 0 || state.player.thirst <= 0) state.player.health = clamp(state.player.health - safeDt * 1.1, 0, 100);
    if (state.player.health < previousHealth) damageFlash = 0.7;
    damageFlash = Math.max(0, damageFlash - safeDt * 1.6);
    const nearFire = state.location === 'surface' && state.fires.some((fire) => Math.hypot(fire.x - state.player.x, fire.y - state.player.y) < 125);
    if (nearFire && state.player.hunger > 5 && state.player.thirst > 5) state.player.health = clamp(state.player.health + safeDt * 0.75, 0, 100);
    explorationClock -= safeDt;
    if (explorationClock <= 0) {
      explorationClock = 0.28;
      if (state.location === 'surface') {
        if (revealAroundPlayer(235) && atlasOpen) renderMap();
        discoverNearbyLandmarks();
        discoverCurrentBiome();
      }
    }
    if (state.location === 'surface') {
      updateWildlife(safeDt);
      updateNightZombies(safeDt);
    }
    updateParticles(safeDt);
    if (state.player.health <= 0) {
      state.player.health = 0;
      paused = true;
      keys.clear();
      ui.death.hidden = false;
      saveGame(false);
      showToast('Siły cię opuściły. Zapis pozostał dostępny — spróbuj ponownie.');
    }
    if (state.playTime >= autosaveTimer) {
      autosaveTimer = state.playTime + AUTOSAVE_INTERVAL;
      saveGame(false);
    }
  }

  function drawCave() {
    ctx.fillStyle = '#080e0d';
    ctx.fillRect(0, 0, viewWidth, viewHeight);
    const tile = CAVE.tile;
    const left = Math.max(0, Math.floor(camera.x / tile) - 1);
    const right = Math.min(CAVE.columns - 1, Math.ceil((camera.x + viewWidth) / tile) + 1);
    const top = Math.max(0, Math.floor(camera.y / tile) - 1);
    const bottom = Math.min(CAVE.rows - 1, Math.ceil((camera.y + viewHeight) / tile) + 1);
    for (let row = top; row <= bottom; row++) {
      for (let column = left; column <= right; column++) {
        if (!caveFloors[row * CAVE.columns + column]) continue;
        const x = column * tile - camera.x;
        const y = row * tile - camera.y;
        const shade = ((column * 13 + row * 7 + state.seed) % 4);
        ctx.fillStyle = ['#353b34', '#393e36', '#30382f', '#3c4038'][shade];
        ctx.fillRect(x, y, tile + 1, tile + 1);
        ctx.strokeStyle = '#252d27';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, tile - 2, tile - 2);
        if (!caveFloorAt((column + 1.5) * tile, (row + 0.5) * tile, caveFloors) ||
            !caveFloorAt((column - 0.5) * tile, (row + 0.5) * tile, caveFloors) ||
            !caveFloorAt((column + 0.5) * tile, (row + 1.5) * tile, caveFloors) ||
            !caveFloorAt((column + 0.5) * tile, (row - 0.5) * tile, caveFloors)) {
          ctx.fillStyle = '#161e1a';
          ctx.beginPath(); ctx.arc(x + tile * 0.5, y + tile * 0.5, 3 + (shade % 3), 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    const exitX = CAVE_START.x - camera.x;
    const exitY = CAVE_START.y - camera.y;
    const exitGlow = ctx.createRadialGradient(exitX, exitY, 2, exitX, exitY, 68);
    exitGlow.addColorStop(0, '#d6d7a544');
    exitGlow.addColorStop(1, '#c6d6a000');
    ctx.fillStyle = exitGlow;
    ctx.beginPath(); ctx.arc(exitX, exitY, 68, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b7c5a6';
    ctx.font = '9px DM Sans, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('WYJŚCIE', exitX, exitY - 28);

    for (const node of state.caveNodes) {
      if (node.harvested) continue;
      const x = node.x - camera.x;
      const y = node.y - camera.y;
      const pulse = 0.7 + Math.sin(state.elapsed * 3 + node.id) * 0.12;
      const glow = ctx.createRadialGradient(x, y, 1, x, y, 38);
      glow.addColorStop(0, `rgba(130,211,186,${pulse * 0.45})`);
      glow.addColorStop(1, 'rgba(130,211,186,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x, y, 38, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9bdbc5';
      ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x + 7, y - 2); ctx.lineTo(x + 3, y + 8); ctx.lineTo(x - 5, y + 5); ctx.lineTo(x - 7, y - 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e0f3db';
      ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x + 2, y - 2); ctx.lineTo(x - 3, y + 3); ctx.closePath(); ctx.fill();
    }
    if (!state.caveRelicFound) {
      const x = CAVE_RELIC.x - camera.x;
      const y = CAVE_RELIC.y - camera.y;
      const glow = ctx.createRadialGradient(x, y, 1, x, y, 72);
      glow.addColorStop(0, '#e3ca7a50');
      glow.addColorStop(1, '#d9bc7100');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x, y, 72, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.2);
      ctx.fillStyle = '#b5aa7d';
      ctx.beginPath(); ctx.roundRect(-13, -9, 26, 18, 5); ctx.fill();
      ctx.strokeStyle = '#e9d99d'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#d7d0ac'; ctx.font = '9px DM Sans, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('ŚLAD', x, y + 25);
    }
  }

  function drawCaveLighting() {
    const x = state.player.x - camera.x;
    const y = state.player.y - camera.y;
    const darkness = ctx.createRadialGradient(x, y, 24, x, y, 245);
    darkness.addColorStop(0, 'rgba(2,7,6,0)');
    darkness.addColorStop(0.55, 'rgba(2,7,6,0.28)');
    darkness.addColorStop(1, 'rgba(2,7,6,0.94)');
    ctx.fillStyle = darkness;
    ctx.fillRect(0, 0, viewWidth, viewHeight);
  }

  function drawIslandPath(scale, offsetX, offsetY) {
    ctx.beginPath();
    for (let i = 0; i <= 160; i++) {
      const angle = (i / 160) * Math.PI * 2;
      const radius = coastRadius(angle) * scale;
      const x = WORLD.cx + Math.cos(angle) * WORLD.rx * radius - camera.x + offsetX;
      const y = WORLD.cy + Math.sin(angle) * WORLD.ry * radius - camera.y + offsetY;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function drawOcean() {
    const gradient = ctx.createLinearGradient(0, 0, viewWidth, viewHeight);
    gradient.addColorStop(0, '#17606a');
    gradient.addColorStop(0.55, '#1d7374');
    gradient.addColorStop(1, '#134a58');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, viewWidth, viewHeight);
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.strokeStyle = '#a6d8c2';
    ctx.lineWidth = 1;
    const time = state ? state.elapsed : performance.now() / 1000;
    for (let row = -1; row < Math.ceil(viewHeight / 72) + 1; row++) {
      const y = row * 72 + 18;
      ctx.beginPath();
      for (let x = -30; x <= viewWidth + 30; x += 8) {
        const wave = Math.sin((x + camera.x * 0.18 - time * 12) * 0.014 + row * 1.8) * 3;
        if (x === -30) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawTerrain() {
    ctx.save();
    ctx.shadowColor = '#082a2c';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 13;
    drawIslandPath(1, 0, 0);
    ctx.fillStyle = '#d1b476';
    ctx.fill();
    ctx.restore();
    drawIslandPath(0.965, 0, 0);
    ctx.fillStyle = '#6e9a61';
    ctx.fill();
    drawIslandPath(0.932, 0, 0);
    ctx.fillStyle = '#548356';
    ctx.fill();
    const coveX = START.x - camera.x;
    const coveY = START.y - camera.y;
    const cove = ctx.createRadialGradient(coveX, coveY, 20, coveX, coveY, 205);
    cove.addColorStop(0, '#d7bd80');
    cove.addColorStop(0.7, '#cbb375df');
    cove.addColorStop(1, '#cbb37500');
    ctx.fillStyle = cove;
    ctx.beginPath();
    ctx.ellipse(coveX, coveY, 205, 155, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    drawIslandPath(0.932, 0, 0);
    ctx.clip();
    const highlandX = 700 - camera.x;
    const highlandY = 760 - camera.y;
    const highlandTint = ctx.createRadialGradient(highlandX, highlandY, 20, highlandX, highlandY, 640);
    highlandTint.addColorStop(0, '#9a9d8b72');
    highlandTint.addColorStop(0.62, '#898e7860');
    highlandTint.addColorStop(1, '#898e7800');
    ctx.fillStyle = highlandTint;
    ctx.fillRect(highlandX - 640, highlandY - 500, 1280, 1000);
    const marshX = 2390 - camera.x;
    const marshY = 1080 - camera.y;
    const marshTint = ctx.createRadialGradient(marshX, marshY, 20, marshX, marshY, 610);
    marshTint.addColorStop(0, '#4d8c7970');
    marshTint.addColorStop(0.62, '#54847160');
    marshTint.addColorStop(1, '#54847100');
    ctx.fillStyle = marshTint;
    ctx.fillRect(marshX - 610, marshY - 500, 1220, 1000);
    ctx.restore();
    drawIslandPath(0.968, 0, 0);
    ctx.strokeStyle = '#f1d99b88';
    ctx.lineWidth = 2;
    ctx.stroke();
    const shelfX = 1640 - camera.x;
    const shelfY = 760 - camera.y;
    const shelf = ctx.createRadialGradient(shelfX - 20, shelfY - 15, 5, shelfX, shelfY, 116);
    shelf.addColorStop(0, '#a99d7c');
    shelf.addColorStop(0.7, '#89947b');
    shelf.addColorStop(1, '#89947b00');
    ctx.fillStyle = shelf;
    ctx.beginPath();
    ctx.ellipse(shelfX, shelfY, 110, 67, -0.22, 0, Math.PI * 2);
    ctx.fill();
    for (let index = 0; index < 12; index++) {
      const rockX = shelfX + Math.sin(index * 9.1) * (38 + index % 4 * 13);
      const rockY = shelfY + Math.cos(index * 4.3) * (20 + index % 3 * 11);
      ctx.fillStyle = index % 2 ? '#c0b79b' : '#747c6d';
      ctx.beginPath();
      ctx.ellipse(rockX, rockY, 4 + index % 3, 3 + index % 2, index * 0.31, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const detail of terrain) {
      const x = detail.x - camera.x;
      const y = detail.y - camera.y;
      if (x < -5 || y < -5 || x > viewWidth + 5 || y > viewHeight + 5) continue;
      ctx.fillStyle = ['#a8b97c22', '#d2bd7621', '#173f3820', '#e3d59b24'][detail.shade];
      ctx.beginPath();
      ctx.arc(x, y, detail.size, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const detail of groundDetails) {
      const x = detail.x - camera.x;
      const y = detail.y - camera.y;
      if (x < -10 || y < -10 || x > viewWidth + 10 || y > viewHeight + 10) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(detail.angle + Math.sin(state.elapsed * 1.1 + detail.x * 0.02) * 0.08);
      ctx.strokeStyle = detail.kind > 0.5 ? '#1f4a3c66' : '#d1bd7b55';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-detail.size, 0);
      ctx.quadraticCurveTo(0, -detail.size * 0.7, detail.size, 0);
      ctx.stroke();
      ctx.restore();
    }
    for (const biome of BIOMES.slice(1)) {
      if (!state.discoveredBiomes.includes(biome.id)) continue;
      const location = biome.id === 'highlands' ? { x: 700, y: 760 } :
        biome.id === 'marsh' ? { x: 2390, y: 1080 } : { x: 1570, y: 1050 };
      const x = location.x - camera.x;
      const y = location.y - camera.y;
      if (x < -180 || y < -60 || x > viewWidth + 180 || y > viewHeight + 60) continue;
      ctx.save();
      ctx.font = '600 11px DM Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#112d28a8';
      ctx.fillText(biome.name.toUpperCase(), x + 1, y + 1);
      ctx.fillStyle = '#f2e7c1c9';
      ctx.fillText(biome.name.toUpperCase(), x, y);
      ctx.restore();
    }
  }

  function drawWildlife(foreground) {
    for (const animal of state.animals) {
      if (animal.dead) continue;
      if ((animal.y > state.player.y) !== foreground) continue;
      const x = animal.x - camera.x;
      const y = animal.y - camera.y;
      if (x < -35 || y < -35 || x > viewWidth + 35 || y > viewHeight + 35) continue;
      const bob = animal.type === 'bird' ? Math.abs(Math.sin(animal.phase * 4)) * 3 : Math.sin(animal.phase * 3) * 0.8;
      const facing = animal.facing || (animal.flee > 0 && state.player.x < animal.x ? -1 : 1);
      const gait = Math.sin(animal.phase * 7) * (animal.flee > 0 ? 1.8 : 0.65);
      ctx.save();
      ctx.translate(x, y - bob);
      ctx.scale(facing, 1);
      ctx.fillStyle = '#143a3270';
      ctx.beginPath();
      ctx.ellipse(0, 6, animal.type === 'crab' ? 10 : 9, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      if (animal.type === 'crab') {
        ctx.strokeStyle = '#8c5239';
        ctx.lineWidth = 1.5;
        for (let leg = -1; leg <= 1; leg++) {
          ctx.beginPath();
          ctx.moveTo(leg * 4, 2);
          ctx.lineTo(leg * 7, 5 + Math.sin(animal.phase * 5 + leg) * 1.2 + gait * (leg % 2 ? 1 : -1));
          ctx.stroke();
        }
        ctx.beginPath(); ctx.moveTo(-5, -1); ctx.lineTo(-9, -5 - gait * 0.35);
        ctx.moveTo(5, -1); ctx.lineTo(9, -5 + gait * 0.35); ctx.stroke();
        ctx.fillStyle = '#d98558';
        ctx.beginPath();
        ctx.ellipse(0, 0, 7, 4.5, 0, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f3d9a1';
        ctx.beginPath(); ctx.arc(-2.2, -3, 0.9, 0, Math.PI * 2); ctx.arc(2.2, -3, 0.9, 0, Math.PI * 2); ctx.fill();
      } else if (animal.type === 'lizard') {
        ctx.strokeStyle = '#567b51';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.quadraticCurveTo(-11, -1, -14 + Math.sin(animal.phase * 3) * 2, 4); ctx.stroke();
        ctx.fillStyle = '#78965b';
        ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(5, -1, 3, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#526e47';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-4, 1); ctx.lineTo(-5 + gait * 0.5, 4);
        ctx.moveTo(2, 1); ctx.lineTo(1 - gait * 0.5, 4);
        ctx.moveTo(-1, 2); ctx.lineTo(-1 - gait * 0.5, 4);
        ctx.moveTo(5, 1); ctx.lineTo(5 + gait * 0.5, 4);
        ctx.stroke();
        ctx.fillStyle = '#f4d88b'; ctx.beginPath(); ctx.arc(6, -2, 0.8, 0, Math.PI * 2); ctx.fill();
      } else {
        const wing = Math.sin(animal.phase * 5) * 3;
        ctx.fillStyle = '#a98155';
        ctx.beginPath(); ctx.ellipse(0, 1, 5.5, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d0b37b';
        ctx.beginPath(); ctx.ellipse(-1, -1, 4.8, 2 + Math.abs(wing), -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#bc7249';
        ctx.beginPath(); ctx.arc(4, -2, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e2bb65';
        ctx.beginPath(); ctx.moveTo(6, -2); ctx.lineTo(10, -1); ctx.lineTo(6, 0); ctx.fill();
      }
      ctx.restore();
      if (Math.hypot(state.player.x - animal.x, state.player.y - animal.y) < 120) {
        ctx.fillStyle = '#e8dfbdcc';
        ctx.font = '9px DM Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(CREATURE_INFO[animal.type].name, x, y - 15);
      }
    }
  }

  function drawNightZombie(zombie) {
    const x = zombie.x - camera.x;
    const y = zombie.y - camera.y;
    if (x < -65 || y < -65 || x > viewWidth + 65 || y > viewHeight + 65) return;
    const pulse = 0.75 + (Math.sin(performance.now() / 105 + zombie.id) + 1) * 0.18;
    const stagger = zombie.phase === 'warning' ? Math.sin(performance.now() / 70) * 2 : 0;
    const gait = Math.sin(state.elapsed * 7 + zombie.id) * (zombie.phase === 'charge' ? 3 : 1);
    ctx.save();
    if (zombie.phase === 'warning') {
      ctx.strokeStyle = `rgba(218,105,82,${0.35 + pulse * 0.3})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, 25 + pulse * 8, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#18251d70';
    ctx.beginPath();
    ctx.ellipse(x, y + 8, 17, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#485f43';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 6); ctx.lineTo(x - 8 + gait, y + 15);
    ctx.moveTo(x + 6, y + 6); ctx.lineTo(x + 8 - gait, y + 15);
    ctx.stroke();
    ctx.strokeStyle = '#65764b';
    ctx.lineWidth = zombie.phase === 'charge' ? 5 : 4;
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 4); ctx.lineTo(x - 16, y + 4 + stagger);
    ctx.moveTo(x + 8, y - 4); ctx.lineTo(x + 16, y + 3 - stagger);
    ctx.stroke();
    ctx.fillStyle = '#536944';
    ctx.beginPath();
    ctx.ellipse(x, y - 1 + stagger, 10, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#715b45';
    ctx.beginPath(); ctx.ellipse(x - 2, y + 5, 6, 5, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8b9861';
    ctx.beginPath();
    ctx.ellipse(x, y - 17 + stagger, 8, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9b3735';
    ctx.beginPath(); ctx.ellipse(x - 3, y - 18 + stagger, 1.6, 1.2, 0, 0, Math.PI * 2); ctx.ellipse(x + 3, y - 18 + stagger, 1.6, 1.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c4b987';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x - 2, y - 12 + stagger); ctx.lineTo(x + 3, y - 12 + stagger); ctx.stroke();
    ctx.shadowColor = '#e96e54';
    ctx.shadowBlur = 9 + pulse * 7;
    ctx.fillStyle = zombie.phase === 'warning' ? '#ffd18a' : '#e36d52';
    ctx.beginPath(); ctx.arc(x - 3, y - 18 + stagger, 1, 0, Math.PI * 2); ctx.arc(x + 3, y - 18 + stagger, 1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#09110f';
    ctx.fillRect(x - 19, y - 33, 38, 4);
    ctx.fillStyle = '#d27d64';
    ctx.fillRect(x - 18, y - 32, 36 * clamp(zombie.health / 72, 0, 1), 2);
  }

  function drawStructures(foreground) {
    for (const structure of state.structures) {
      if ((structure.y > state.player.y) !== foreground) continue;
      const x = structure.x - camera.x;
      const y = structure.y - camera.y;
      if (x < -70 || y < -70 || x > viewWidth + 70 || y > viewHeight + 70) continue;
      ctx.save();
      ctx.fillStyle = '#152c2470';
      ctx.beginPath(); ctx.ellipse(x, y + 9, structure.type === 'shelter' ? 38 : 32, 9, 0, 0, Math.PI * 2); ctx.fill();
      if (structure.type === 'barricade') {
        ctx.translate(x, y);
        if (structure.facing === 'left' || structure.facing === 'right') ctx.rotate(Math.PI / 2);
        ctx.strokeStyle = '#785439';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-29, -7); ctx.lineTo(29, -7); ctx.moveTo(-29, 1); ctx.lineTo(29, 1); ctx.moveTo(-29, 9); ctx.lineTo(29, 9); ctx.stroke();
        ctx.strokeStyle = '#bd8b58';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-27, -7); ctx.lineTo(27, -7); ctx.moveTo(-27, 1); ctx.lineTo(27, 1); ctx.moveTo(-27, 9); ctx.lineTo(27, 9); ctx.stroke();
        ctx.strokeStyle = '#60452f';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-21, -11); ctx.lineTo(-14, 12); ctx.moveTo(4, -11); ctx.lineTo(12, 12); ctx.stroke();
      } else if (structure.type === 'spikeTrap') {
        ctx.fillStyle = '#80633d';
        ctx.fillRect(x - 25, y - 3, 50, 9);
        ctx.strokeStyle = '#c3aa73';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let spike = -2; spike <= 2; spike++) {
          ctx.moveTo(x + spike * 10, y + 1);
          ctx.lineTo(x + spike * 10 - 4, y - 12);
          ctx.lineTo(x + spike * 10 + 3, y + 1);
        }
        ctx.stroke();
      } else {
        ctx.fillStyle = '#75543e';
        ctx.beginPath(); ctx.moveTo(x - 34, y + 4); ctx.lineTo(x, y - 27); ctx.lineTo(x + 34, y + 4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#bb8c55';
        ctx.beginPath(); ctx.moveTo(x - 30, y + 1); ctx.lineTo(x, y - 23); ctx.lineTo(x + 30, y + 1); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#352e26';
        ctx.fillRect(x - 7, y - 4, 14, 18);
        ctx.strokeStyle = '#6f543a';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x - 27, y + 5); ctx.lineTo(x - 27, y + 15); ctx.moveTo(x + 27, y + 5); ctx.lineTo(x + 27, y + 15); ctx.stroke();
      }
      if (structure.type === 'barricade') {
        ctx.fillStyle = '#101915';
        ctx.fillRect(-18, -24, 36, 3);
        ctx.fillStyle = '#d69a60';
        ctx.fillRect(-17, -23, 34 * clamp(structure.health / 100, 0, 1), 1.5);
      }
      ctx.restore();
    }
  }

  function drawShallowWater() {
    if (state.location !== 'surface' || !isShallowWater(state.player.x, state.player.y) ||
        insideIsland(state.player.x, state.player.y, 0.012)) return;
    const x = state.player.x - camera.x;
    const y = state.player.y - camera.y;
    const ripple = 1 + Math.sin(state.elapsed * 7) * 0.07;
    ctx.strokeStyle = '#c0e0d76b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(x, y + 7, 18 * ripple, 7 * ripple, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#a4d5d24a';
    ctx.beginPath(); ctx.arc(x - 10, y + 4, 2, 0, Math.PI * 2); ctx.arc(x + 11, y + 9, 1.7, 0, Math.PI * 2); ctx.fill();
  }

  function drawNode(node, foreground) {
    const x = node.x - camera.x;
    const y = node.y - camera.y;
    if (x < -45 || y < -55 || x > viewWidth + 45 || y > viewHeight + 55) return;
    const impactAge = resourceImpact && resourceImpact.type === 'resource' &&
      resourceImpact.id === node.id ? performance.now() - resourceImpact.at : Infinity;
    const recoil = impactAge < 320 ? Math.sin(impactAge * 0.085) * (1 - impactAge / 320) * 5 : 0;
    const opacity = foreground ? 0.76 : 1;
    if (node.harvested) {
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.translate(recoil, 0);
      if (node.type === 'tree' || node.type === 'palm') {
        ctx.fillStyle = '#9b754c';
        ctx.beginPath();
        ctx.ellipse(x, y, 10, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (node.type === 'bush') {
        ctx.fillStyle = '#426b43';
        ctx.beginPath();
        ctx.ellipse(x, y + 3, 9, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (node.type === 'rock') {
        ctx.strokeStyle = '#a7ad91';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x - 5, y + 4);
        ctx.lineTo(x + 5, y - 4);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(x + recoil, y);
    const wind = state.weather.type === 'storm' ? 0.12 : state.weather.type === 'rain' ? 0.08 : 0.045;
    const sway = Math.sin(state.elapsed * 1.4 + node.id * 0.73) * wind;
    if (node.type === 'palm' || node.type === 'tree' || node.type === 'bush' || node.type === 'fiber') ctx.rotate(sway);
    ctx.fillStyle = '#163d3260';
    ctx.beginPath();
    ctx.ellipse(0, 8, 21, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    if (node.type === 'palm') {
      ctx.fillStyle = '#906744';
      ctx.beginPath();
      ctx.moveTo(-4, 8); ctx.lineTo(-2, -13); ctx.lineTo(3, -13); ctx.lineTo(5, 8);
      ctx.fill();
      ctx.strokeStyle = '#39734a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 + Math.sin(state.elapsed * 1.3 + i + node.id) * 0.09;
        ctx.beginPath(); ctx.moveTo(0, -13); ctx.quadraticCurveTo(Math.cos(angle) * 11, -24, Math.cos(angle) * 19, -18 + Math.sin(angle) * 9); ctx.stroke();
      }
      ctx.fillStyle = '#8b5a39';
      ctx.beginPath(); ctx.arc(0, -12, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#bc8851';
      ctx.beginPath(); ctx.arc(-4, -10, 2.4, 0, Math.PI * 2); ctx.arc(5, -12, 2.4, 0, Math.PI * 2); ctx.fill();
    } else if (node.type === 'tree') {
      ctx.fillStyle = '#856343';
      ctx.fillRect(-4, -4, 8, 13);
      ctx.fillStyle = '#315f42';
      ctx.beginPath(); ctx.arc(0, -10, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#477a4f';
      ctx.beginPath(); ctx.arc(-7, -13, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(7, -8, 9, 0, Math.PI * 2); ctx.fill();
    } else if (node.type === 'bush') {
      ctx.fillStyle = '#33764c';
      ctx.beginPath(); ctx.arc(-6, 0, 9, 0, Math.PI * 2); ctx.arc(5, -2, 10, 0, Math.PI * 2); ctx.arc(0, -7, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d87971';
      ctx.beginPath(); ctx.arc(-5, -6, 2, 0, Math.PI * 2); ctx.arc(5, -1, 2, 0, Math.PI * 2); ctx.arc(2, -10, 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#80a65e';
      ctx.beginPath(); ctx.ellipse(-5, -7, 2.3, 1, -0.5 + sway, 0, Math.PI * 2); ctx.ellipse(6, -8, 2.3, 1, 0.6 + sway, 0, Math.PI * 2); ctx.fill();
    } else if (node.type === 'rock') {
      ctx.fillStyle = '#929a85';
      ctx.beginPath(); ctx.moveTo(-13, 6); ctx.lineTo(-10, -5); ctx.lineTo(-2, -12); ctx.lineTo(9, -9); ctx.lineTo(14, 1); ctx.lineTo(8, 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#bdc1a6';
      ctx.beginPath(); ctx.moveTo(-8, -4); ctx.lineTo(-2, -10); ctx.lineTo(4, -8); ctx.closePath(); ctx.fill();
    } else {
      ctx.strokeStyle = '#d8ca89'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(-7 + i * 4, 5); ctx.quadraticCurveTo(-11 + i * 5, -5, -5 + i * 5, -11); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawSpecialObjects() {
    if (isWorldPointVisible(SPRING.x, SPRING.y, 65)) {
      const springX = SPRING.x - camera.x;
      const springY = SPRING.y - camera.y;
      const waterGlow = ctx.createRadialGradient(springX, springY, 2, springX, springY, 48);
      waterGlow.addColorStop(0, '#64c4c1');
      waterGlow.addColorStop(0.7, '#3f9690');
      waterGlow.addColorStop(1, '#3f969000');
      ctx.fillStyle = waterGlow;
      ctx.beginPath(); ctx.ellipse(springX, springY, 40, 29, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#398a84';
      ctx.beginPath(); ctx.ellipse(springX, springY, 30, 19, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b7e5cd'; ctx.lineWidth = 2; ctx.stroke();
      const ripple = 6 + (state.elapsed * 16 % 19);
      ctx.globalAlpha = 0.62 - ripple / 50;
      ctx.strokeStyle = '#d8f3d9'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(springX, springY, ripple, ripple * 0.55, -0.3, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#d7e9c9'; ctx.font = '10px DM Sans, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('ŹRÓDŁO', springX, springY + 37);
    }

    const caveX = CAVE_ENTRY.x - camera.x;
    const caveY = CAVE_ENTRY.y - camera.y;
    if (caveX > -90 && caveY > -80 && caveX < viewWidth + 90 && caveY < viewHeight + 80) {
      ctx.save();
      ctx.translate(caveX, caveY);
      const runeGlow = 0.55 + Math.sin(state.elapsed * 2.4) * 0.15;
      ctx.fillStyle = '#29372f';
      ctx.beginPath(); ctx.ellipse(0, 5, 37, 22, -0.08, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#101816';
      ctx.beginPath(); ctx.ellipse(0, 1, 24, 15, -0.08, Math.PI, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(147,204,177,${runeGlow})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-14, -12); ctx.lineTo(-8, -23); ctx.lineTo(-1, -14); ctx.lineTo(7, -25); ctx.lineTo(15, -12); ctx.stroke();
      ctx.fillStyle = '#c9dcc2'; ctx.font = '9px DM Sans, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('GROTA', 0, 34);
      ctx.restore();
    }

    if (isWorldPointVisible(SIGNAL.x, SIGNAL.y, 55)) {
      const markerX = SIGNAL.x - camera.x;
      const markerY = SIGNAL.y - camera.y;
      const pulse = 1 + Math.sin(state.elapsed * 3) * 0.12;
      ctx.save();
      ctx.translate(markerX, markerY);
      ctx.strokeStyle = '#f0ce7d'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 18 * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#f0ce7d'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
      ctx.textAlign = 'center'; ctx.font = '10px DM Sans, sans-serif';
      ctx.fillText(state.inventory.signalKit > 0 ? 'ROZPAL SYGNAŁ' : 'PUNKT SYGNAŁOWY', 0, -26);
      ctx.restore();
    }

    const wreckX = WRECK.x - camera.x;
    const wreckY = WRECK.y - camera.y;
    if (wreckX > -110 && wreckY > -80 && wreckX < viewWidth + 110 && wreckY < viewHeight + 80) {
      ctx.save();
      ctx.translate(wreckX, wreckY);
      ctx.rotate(-0.2);
      ctx.fillStyle = '#183c3266';
      ctx.beginPath(); ctx.ellipse(0, 9, 47, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#694d39';
      ctx.beginPath(); ctx.moveTo(-44, 4); ctx.lineTo(-34, -9); ctx.lineTo(32, -9); ctx.lineTo(44, 2); ctx.lineTo(28, 12); ctx.lineTo(-33, 11); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#9b704d';
      ctx.beginPath(); ctx.moveTo(-35, -7); ctx.lineTo(-18, -11); ctx.lineTo(12, -9); ctx.lineTo(30, -6); ctx.lineTo(19, -1); ctx.lineTo(-28, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#d0a876'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-20, -8); ctx.lineTo(-7, 9); ctx.moveTo(2, -9); ctx.lineTo(11, 9); ctx.stroke();
      ctx.strokeStyle = '#61452f'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(2, -10); ctx.lineTo(9, -38); ctx.lineTo(21, -14); ctx.stroke();
      ctx.fillStyle = '#d77f61';
      ctx.beginPath(); ctx.moveTo(9, -37); ctx.lineTo(26, -30); ctx.lineTo(12, -26); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#ead3a1'; ctx.font = '10px DM Sans, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(state.searchedWreck ? 'PRZESZUKANY WRAK' : 'WRAK ŁODZI', wreckX, wreckY + 30);
    }

    for (const fire of state.fires) {
      if (!isWorldPointVisible(fire.x, fire.y, 80)) continue;
      const x = fire.x - camera.x; const y = fire.y - camera.y;
      const fireGlow = ctx.createRadialGradient(x, y - 5, 2, x, y - 5, 66);
      fireGlow.addColorStop(0, '#ffb24c62');
      fireGlow.addColorStop(1, '#ff9c3400');
      ctx.fillStyle = fireGlow;
      ctx.beginPath(); ctx.arc(x, y - 5, 66, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#493a2b';
      ctx.beginPath(); ctx.ellipse(x, y, 13, 7, 0, 0, Math.PI * 2); ctx.fill();
      const flame = 8 + Math.sin(state.elapsed * 9 + fire.x) * 2;
      ctx.fillStyle = '#ea9c54'; ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.quadraticCurveTo(x - 5, y - flame, x, y - flame - 3); ctx.quadraticCurveTo(x + 7, y - 6, x + 5, y); ctx.fill();
      ctx.fillStyle = '#ffe29a'; ctx.beginPath(); ctx.ellipse(x, y - 4, 2, 5, 0, 0, Math.PI * 2); ctx.fill();
      for (let puff = 0; puff < 3; puff++) {
        const t = (performance.now() / 950 + puff / 3 + fire.x) % 1;
        ctx.globalAlpha = (1 - t) * 0.18;
        ctx.fillStyle = '#d1d1b5';
        ctx.beginPath();
        ctx.ellipse(x + Math.sin(t * 7 + puff) * 4, y - flame - t * 38, 3 + t * 4, 2 + t * 3, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawPlayer() {
    const x = state.player.x - camera.x;
    const y = state.player.y - camera.y;
    const now = performance.now();
    const facing = state.player.facing || 'down';
    const side = facing === 'left' || facing === 'right';
    const weak = state.player.health < 25;
    const action = now < playerAnim.actionUntil ? playerAnim.actionType : '';
    const progress = action ? clamp(1 - (playerAnim.actionUntil - now) / 480, 0, 1) : 0;
    const motionSpeed = Math.hypot(playerMotion.x, playerMotion.y);
    const breath = Math.sin(now / 390) * (playerAnim.moving ? 0.25 : 0.65);
    const runBlend = clamp((motionSpeed - 195) / 90, 0, 1);
    const stride = playerAnim.moving ? Math.sin(playerAnim.phase) * (action ? 1.5 : 4.8 + runBlend * 1.5) : Math.sin(now / 500) * 0.45;
    const bob = playerAnim.moving ? Math.abs(Math.sin(playerAnim.phase)) * (action ? 0.7 : 1.7 + runBlend) : breath;
    const recoil = action === 'hurt' ? Math.sin(progress * Math.PI) * 3 : 0;
    ctx.fillStyle = '#0c211d88';
    ctx.beginPath(); ctx.ellipse(x, y + 12, 14, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.translate(x + recoil, y - bob);
    if (action === 'hurt') ctx.rotate(Math.sin(progress * Math.PI) * 0.08);
    else if (action === 'rest') ctx.rotate(-0.06);
    else if (playerAnim.moving && !action) ctx.rotate(clamp(playerMotion.x / 900, -0.07, 0.07));
    if (state.invulnerable > 0 && Math.floor(now / 70) % 2 === 0) ctx.globalAlpha = 0.62;
    if (action === 'dodge') ctx.rotate(progress * Math.PI * 2);
    if (side && facing === 'left') ctx.scale(-1, 1);
    const crouch = action === 'gather' || action === 'mine' ? Math.sin(progress * Math.PI) * 2.2 : action === 'rest' ? 2 : 0;
    ctx.translate(0, crouch);

    const backpack = side
      ? { x: -13, y: -8, width: 8, height: 14 }
      : { x: -7, y: facing === 'up' ? -1 : -8, width: 14, height: 13 };
    ctx.fillStyle = '#233b34';
    ctx.beginPath(); ctx.roundRect(backpack.x, backpack.y, backpack.width, backpack.height, 2); ctx.fill();
    ctx.strokeStyle = '#b89a6a'; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.fillStyle = '#936943';
    ctx.beginPath(); ctx.roundRect(backpack.x + 1, backpack.y + 1, backpack.width - 2, 4, 1); ctx.fill();
    ctx.fillStyle = '#523c2f';
    ctx.beginPath(); ctx.roundRect(backpack.x + 1, backpack.y + 4, backpack.width - 2, backpack.height - 5, 2); ctx.fill();
    ctx.fillStyle = '#806047';
    ctx.beginPath(); ctx.roundRect(backpack.x + 2, backpack.y + 5, backpack.width - 4, backpack.height - 7, 1.5); ctx.fill();
    ctx.strokeStyle = '#d0aa72'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(backpack.x + 2, backpack.y + 7);
    ctx.lineTo(backpack.x + backpack.width - 2, backpack.y + backpack.height - 3);
    ctx.moveTo(backpack.x + backpack.width - 2, backpack.y + 7);
    ctx.lineTo(backpack.x + 2, backpack.y + backpack.height - 3);
    ctx.stroke();
    if (!['attack', 'chop', 'mine', 'gather', 'build', 'craft'].includes(action)) {
      if (state.equippedWeapon === 'spear') {
        ctx.strokeStyle = '#8d714c'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(9, -6); ctx.lineTo(15, -23); ctx.stroke();
        ctx.strokeStyle = '#cbd3bd'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(15, -23); ctx.lineTo(17, -28); ctx.lineTo(18, -22); ctx.stroke();
      } else if (state.equippedTool === 'axe') {
        ctx.strokeStyle = '#9b7a56'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(10, -5); ctx.lineTo(15, -17); ctx.stroke();
        ctx.strokeStyle = '#bdc8b1'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(13, -17); ctx.lineTo(19, -20); ctx.lineTo(19, -15); ctx.stroke();
      }
    }

    const legStride = facing === 'up' ? -stride : stride;
    const leftLeg = legStride;
    const rightLeg = -legStride;
    const leftLegX = side ? leftLeg * 0.35 : 0;
    const rightLegX = side ? rightLeg * 0.35 : 0;
    const leftLegY = side ? 0 : leftLeg * 0.3;
    const rightLegY = side ? 0 : rightLeg * 0.3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#253b36'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-3, 5); ctx.lineTo(-4 + leftLegX, 12 + leftLegY);
    ctx.moveTo(3, 5); ctx.lineTo(4 + rightLegX, 12 + rightLegY);
    ctx.stroke();
    ctx.strokeStyle = '#bc9b70'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-4 + leftLegX, 12 + leftLegY); ctx.lineTo(-6 + leftLegX, 14 + leftLegY);
    ctx.moveTo(4 + rightLegX, 12 + rightLegY); ctx.lineTo(6 + rightLegX, 14 + rightLegY);
    ctx.stroke();
    ctx.strokeStyle = '#e1c396'; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-8 + leftLegX, 15 + leftLegY); ctx.lineTo(-4 + leftLegX, 15 + leftLegY);
    ctx.moveTo(4 + rightLegX, 15 + rightLegY); ctx.lineTo(8 + rightLegX, 15 + rightLegY);
    ctx.stroke();

    const workAction = ['chop', 'mine', 'gather', 'build', 'craft', 'attack', 'block'].includes(action);
    const handReach = workAction ? Math.sin(progress * Math.PI) * 7 : action === 'eat' || action === 'drink' ? 5 : 0;
    const armSwing = playerAnim.moving ? stride * 0.5 : 0;
    ctx.strokeStyle = '#bd8965'; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-6, -7);
    ctx.quadraticCurveTo(-10 - armSwing, -2, -8 - armSwing, 2);
    ctx.moveTo(6, -7);
    ctx.quadraticCurveTo(10 + armSwing, -2, 8 + armSwing - handReach, 2 - handReach);
    ctx.stroke();

    ctx.fillStyle = '#354e45';
    ctx.beginPath(); ctx.roundRect(-7, -10 + breath * 0.3, 14, 17, 4); ctx.fill();
    ctx.strokeStyle = '#a9b393'; ctx.lineWidth = 0.9; ctx.stroke();
    if (facing === 'up') {
      ctx.strokeStyle = '#c9b181'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-5, -6); ctx.lineTo(-2, 1); ctx.lineTo(0, 3); ctx.lineTo(2, 1); ctx.lineTo(5, -6); ctx.stroke();
    } else {
      ctx.fillStyle = '#b96f4f';
      ctx.beginPath(); ctx.moveTo(-7, -7); ctx.lineTo(7, -7); ctx.lineTo(5, 4); ctx.lineTo(0, 7); ctx.lineTo(-5, 4); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#e2c58d'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-3, -5); ctx.lineTo(-1, 1); ctx.lineTo(3, 3); ctx.stroke();
    }
    ctx.fillStyle = '#d9c18e';
    ctx.beginPath(); ctx.roundRect(-6, 2, 12, 3, 1); ctx.fill();
    ctx.fillStyle = '#354e45';
    ctx.beginPath(); ctx.arc(-4, 1, 1.1, 0, Math.PI * 2); ctx.arc(4, 1, 1.1, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#d39b75';
    ctx.beginPath(); ctx.ellipse(0, -15, 6.3, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3b302b';
    ctx.beginPath();
    if (facing === 'up') {
      ctx.ellipse(0, -16, 6.5, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#bf6b50';
      ctx.beginPath(); ctx.roundRect(-3, -10, 6, 2, 1); ctx.fill();
    } else {
      ctx.ellipse(0, -20, 7, 4.4, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#bd6b4c';
      ctx.beginPath(); ctx.roundRect(-5, -18, 10, 2, 1); ctx.fill();
      ctx.fillStyle = '#3d302a';
      ctx.beginPath(); ctx.arc(side ? 2 : -2.7, -15, 0.9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#81513f'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(side ? 1 : -2, -12); ctx.lineTo(side ? 3 : 0, -12); ctx.stroke();
    }

    if (action === 'eat' || action === 'drink') {
      ctx.fillStyle = action === 'drink' ? '#85c5c2' : '#c86561';
      ctx.beginPath(); ctx.arc(8 - handReach, -13, 2.8, 0, Math.PI * 2); ctx.fill();
    }
    if (workAction) drawHeldTool(action, progress, handReach);
    if (weak && Math.sin(now / 95) > 0.55) {
      ctx.strokeStyle = '#e5c78588'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(0, -7, 11, 17, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  function drawHeldTool(action, progress, reach) {
    const aimAngle = ({ up: 0, right: Math.PI / 2, down: Math.PI, left: Math.PI / 2 })[state.player.facing] || 0;
    const swing = action === 'attack' || action === 'chop' || action === 'mine'
      ? (progress - 0.5) * 1.45
      : action === 'block' ? 0.28 : -0.16 + progress * 0.32;
    const angle = aimAngle + swing;
    ctx.save();
    ctx.translate(8 - reach, -2 - reach);
    ctx.rotate(angle);
    ctx.strokeStyle = '#64462f'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, -15); ctx.stroke();
    if ((action === 'attack' || action === 'block') && state.equippedWeapon === 'spear') {
      ctx.strokeStyle = '#b7c8b3'; ctx.lineWidth = 1.6;
      if (action === 'block') {
        ctx.beginPath(); ctx.moveTo(-4, -14); ctx.lineTo(4, -22); ctx.moveTo(-4, -14); ctx.lineTo(3, -12); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(-2, -13); ctx.lineTo(1, -21); ctx.lineTo(4, -13); ctx.stroke();
      }
    } else if (action === 'chop' && state.equippedTool === 'axe') {
      ctx.fillStyle = '#bdc8b1';
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(6, -18); ctx.lineTo(8, -13); ctx.lineTo(1, -10); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#e7e4c9'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(6, -17); ctx.lineTo(8, -13); ctx.stroke();
    } else if (action === 'mine') {
      ctx.strokeStyle = '#c0c5ad'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-4, -14); ctx.lineTo(4, -14); ctx.stroke();
    } else {
      ctx.fillStyle = '#d9c899';
      ctx.beginPath(); ctx.arc(0, -15, 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawNight() {
    const phase = ((state.elapsed * GAME_MINUTES_PER_SECOND + 8 * 60) % (24 * 60)) / (24 * 60);
    const smooth = (edge0, edge1, value) => {
      const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
      return t * t * (3 - 2 * t);
    };
    const daylight = smooth(0.18, 0.29, phase) * (1 - smooth(0.71, 0.83, phase));
    const darkness = (1 - daylight) * 0.34;
    const dawn = Math.max(0, 1 - Math.abs(phase - 0.235) / 0.09);
    const dusk = Math.max(0, 1 - Math.abs(phase - 0.765) / 0.09);
    ctx.save();
    if (darkness > 0.01) {
      ctx.fillStyle = `rgba(12, 23, 45, ${darkness})`;
      ctx.fillRect(0, 0, viewWidth, viewHeight);
    }
    if (dawn > 0 || dusk > 0) {
      ctx.fillStyle = `rgba(235, 137, 83, ${Math.max(dawn, dusk) * 0.1})`;
      ctx.fillRect(0, 0, viewWidth, viewHeight);
    }
    if (state.weather.flash > 0) {
      ctx.fillStyle = `rgba(235, 244, 249, ${Math.min(state.weather.flash * 0.6, 0.16)})`;
      ctx.fillRect(0, 0, viewWidth, viewHeight);
    }
    ctx.globalCompositeOperation = 'screen';
    for (const fire of state.fires) {
      const x = fire.x - camera.x;
      const y = fire.y - camera.y;
      const radius = 150 + Math.sin(performance.now() / 180 + fire.x) * 8;
      const glow = ctx.createRadialGradient(x, y - 5, 8, x, y - 5, radius);
      glow.addColorStop(0, `rgba(255, 191, 101, ${0.33 + darkness * 0.2})`);
      glow.addColorStop(0.45, 'rgba(244, 153, 71, 0.11)');
      glow.addColorStop(1, 'rgba(255, 148, 50, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    if (darkness > 0.1) {
      const px = state.player.x - camera.x;
      const py = state.player.y - camera.y;
      const glow = ctx.createRadialGradient(px, py, 12, px, py, 110);
      glow.addColorStop(0, 'rgba(235,224,175,0.09)');
      glow.addColorStop(1, 'rgba(235,224,175,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(px - 110, py - 110, 220, 220);
    }
    ctx.restore();
  }

  function drawWeatherTint() {
    if (state.weather.type === 'cloudy') {
      ctx.fillStyle = '#53665a20';
      ctx.fillRect(0, 0, viewWidth, viewHeight);
    } else if (state.weather.type === 'rain') {
      ctx.fillStyle = '#24445430';
      ctx.fillRect(0, 0, viewWidth, viewHeight);
    } else if (state.weather.type === 'storm') {
      ctx.fillStyle = '#26344652';
      ctx.fillRect(0, 0, viewWidth, viewHeight);
    }
  }

  function drawRain() {
    if (!['rain', 'storm'].includes(state.weather.type)) return;
    const time = state.elapsed * 380;
    ctx.save();
    ctx.strokeStyle = state.weather.type === 'storm' ? '#c1d9e57a' : '#b6dadd66';
    ctx.lineWidth = 1;
    for (let index = 0; index < 72; index++) {
      const seedX = (index * 127.13 + 19.7) % (viewWidth + 90);
      const seedY = (index * 71.77 + 41.3) % (viewHeight + 80);
      const x = (seedX - time * 0.28 % (viewWidth + 90) + viewWidth + 90) % (viewWidth + 90) - 30;
      const y = (seedY + time % (viewHeight + 80)) % (viewHeight + 80) - 30;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 11); ctx.stroke();
    }
    ctx.restore();
  }

  function drawParticles() {
    for (const particle of particles) {
      const x = particle.x - camera.x;
      const y = particle.y - camera.y;
      if (x < -15 || y < -15 || x > viewWidth + 15 || y > viewHeight + 15) continue;
      const alpha = clamp(particle.life / particle.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      if (particle.kind === 'water') ctx.ellipse(x, y, particle.size * 1.3, particle.size, 0, 0, Math.PI * 2);
      else ctx.arc(x, y, particle.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawInteractionHint() {
    if (paused || !state) return;
    const target = nearestInteraction();
    if (!target) return;
    const x = target.x - camera.x;
    const y = target.y - camera.y - 28 - Math.sin(performance.now() / 220) * 2;
    ctx.save();
    ctx.fillStyle = '#132e2bd9';
    ctx.strokeStyle = '#ecd18b';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(x - 10, y - 11, 20, 20, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff0c4';
    ctx.font = 'bold 12px DM Mono, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('E', x, y - 1);
    ctx.restore();
  }

  function drawDamageOverlay() {
    if (damageFlash <= 0) return;
    const gradient = ctx.createRadialGradient(viewWidth / 2, viewHeight / 2, Math.min(viewWidth, viewHeight) * 0.22,
      viewWidth / 2, viewHeight / 2, Math.max(viewWidth, viewHeight) * 0.68);
    gradient.addColorStop(0, 'rgba(151,38,38,0)');
    gradient.addColorStop(1, `rgba(176,47,45,${damageFlash * 0.32})`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, viewWidth, viewHeight);
  }

  function render(frameDelta) {
    if (!state) {
      drawOcean();
      return;
    }
    followCamera(frameDelta);
    if (state.location === 'cave') {
      drawCave();
      drawPlayer();
      drawCaveLighting();
      drawInteractionHint();
      drawParticles();
      drawDamageOverlay();
      return;
    }
    drawOcean();
    drawTerrain();
    drawWeatherTint();
    for (const node of nodes) if (node.y <= state.player.y) drawNode(node, false);
    drawSpecialObjects();
    drawWildlife(false);
    drawStructures(false);
    for (const zombie of state.zombies) if (zombie.y <= state.player.y) drawNightZombie(zombie);
    drawShallowWater();
    drawPlayer();
    drawStructures(true);
    drawWildlife(true);
    for (const node of nodes) if (node.y > state.player.y) drawNode(node, true);
    for (const zombie of state.zombies) if (zombie.y > state.player.y) drawNightZombie(zombie);
    drawInteractionHint();
    drawParticles();
    drawNight();
    drawRain();
    drawDamageOverlay();
  }

  function frame(timestamp) {
    const elapsed = lastFrame ? Math.min((timestamp - lastFrame) / 1000, 0.25) : 0;
    lastFrame = timestamp;
    accumulator += elapsed;
    while (accumulator >= FIXED_STEP) {
      update(FIXED_STEP);
      accumulator -= FIXED_STEP;
    }
    render(elapsed);
    if (state && timestamp - lastHudUpdate > 200) {
      updateHud();
      lastHudUpdate = timestamp;
    }
    requestAnimationFrame(frame);
  }

  function setPaused(value) {
    if (!state || state.won) return;
    paused = value;
    ui.pause.hidden = !value;
    keys.clear();
    if (value) {
      stopPlayerMotion();
      accumulator = 0;
      saveGame(false);
    }
  }

  ui.start.addEventListener('click', newGame);
  ui.continue.addEventListener('click', continueGame);
  ui.resume.addEventListener('click', () => setPaused(false));
  ui.inventoryButton.addEventListener('click', () => openPanel('inventory'));
  ui.craftButton.addEventListener('click', () => openPanel('crafting'));
  ui.settingsButton.addEventListener('click', () => openPanel('settings'));
  ui.menuSettings.addEventListener('click', () => openPanel('settings'));
  ui.pauseSettings.addEventListener('click', () => openPanel('settings'));
  for (const button of document.querySelectorAll('.panel-close')) button.addEventListener('click', closePanel);
  ui.resetControls.addEventListener('click', () => {
    bindings = { ...DEFAULT_BINDINGS };
    listeningForBinding = null;
    saveControls();
    renderControlBindings();
    showToast('Przywrócono domyślne sterowanie.');
  });
  ui.panelOverlay.addEventListener('click', (event) => {
    if (event.target === ui.panelOverlay) closePanel();
  });
  ui.menuButton.addEventListener('click', () => {
    if (activePanel) {
      closePanel();
      return;
    }
    if (atlasOpen) {
      closeAtlas();
      setPaused(true);
      return;
    }
    setPaused(!paused);
  });
  ui.mapButton.addEventListener('click', () => {
    if (activePanel) closePanel();
    atlasOpen ? closeAtlas() : openAtlas('map');
  });
  ui.journalButton.addEventListener('click', () => {
    if (activePanel) closePanel();
    atlasOpen ? selectAtlasTab('journal') : openAtlas('journal');
  });
  ui.atlasClose.addEventListener('click', closeAtlas);
  ui.mapTab.addEventListener('click', () => selectAtlasTab('map'));
  ui.journalTab.addEventListener('click', () => selectAtlasTab('journal'));
  ui.mapCanvas.addEventListener('click', handleMapClick);
  ui.clearMarkers.addEventListener('click', () => {
    if (!state || !state.mapMarkers.length) return;
    state.mapMarkers = [];
    saveGame(false);
    renderMapMarkers();
    renderMap();
    ui.mapInfo.innerHTML = '<b>Znaczniki usunięte</b><span>Możesz oznaczyć nowe punkty na odkrytym terenie.</span>';
  });
  ui.soundButton.addEventListener('click', toggleAudio);
  ui.volumeSlider.addEventListener('input', () => {
    audioVolume = Number(ui.volumeSlider.value) / 100;
    ui.volumeValue.textContent = `${ui.volumeSlider.value}%`;
    updateSoundButton();
    saveAudioPreferences();
  });
  ui.mainMenu.addEventListener('click', () => {
    saveGame(false);
    paused = true;
    ui.pause.hidden = true;
    ui.menu.hidden = false;
    ui.continue.hidden = !loadGame();
  });
  ui.victoryMenu.addEventListener('click', () => {
    ui.victory.hidden = true;
    ui.menu.hidden = false;
    ui.continue.hidden = true;
    state = null;
    paused = true;
  });
  ui.restart.addEventListener('click', newGame);
  ui.deathMenu.addEventListener('click', () => {
    saveGame(false);
    ui.death.hidden = true;
    ui.menu.hidden = false;
    ui.continue.hidden = false;
  });
  ui.save.addEventListener('click', () => saveGame(true));
  ui.use.addEventListener('click', useSelected);
  ui.touchAction.addEventListener('click', interact);
  ui.touchAttack.addEventListener('click', attackTarget);
  ui.touchDodge.addEventListener('click', startDodge);
  ui.touchBlock.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    if (!paused && state) keys.add(bindings.block);
  });
  for (const eventName of ['pointerup', 'pointerleave', 'pointercancel']) {
    ui.touchBlock.addEventListener(eventName, () => keys.delete(bindings.block));
  }

  window.addEventListener('keydown', (event) => {
    if (listeningForBinding) {
      event.preventDefault();
      if (event.code === 'Escape') {
        listeningForBinding = null;
        renderControlBindings();
      } else if (!event.repeat) {
        assignBinding(event.code);
      }
      return;
    }
    if (event.code === 'Escape' && atlasOpen) {
      closeAtlas();
      return;
    }
    if (event.code === 'Escape' && activePanel) {
      closePanel();
      return;
    }
    if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (activePanel) return;
    if (atlasOpen && event.code === bindings.map) {
      closeAtlas();
      return;
    }
    if (atlasOpen && event.code === bindings.journal) {
      selectAtlasTab('journal');
      return;
    }
    if (atlasOpen && event.code !== bindings.save) return;
    if (event.code === bindings.pause && !event.repeat) {
      if (!ui.menu.hidden) return;
      setPaused(!paused);
      return;
    }
    if (event.code === bindings.save && state) {
      event.preventDefault();
      saveGame(true);
      return;
    }
    if (event.code === bindings.attack && !event.repeat) {
      attackTarget();
      return;
    }
    if (event.code === bindings.dodge && !event.repeat) {
      event.preventDefault();
      startDodge();
      return;
    }
    if (!state || paused) return;
    if (event.code === bindings.inventory && !event.repeat) {
      openPanel('inventory');
      return;
    }
    if (event.code === bindings.crafting && !event.repeat) {
      openPanel('crafting');
      return;
    }
    if (event.code === bindings.map && !event.repeat) {
      openAtlas('map');
      return;
    }
    if (event.code === bindings.journal && !event.repeat) {
      openAtlas('journal');
      return;
    }
    const movementActions = ['up', 'down', 'left', 'right', 'sprint'];
    if (movementActions.some((action) => event.code === bindings[action]) ||
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code) ||
        event.code === bindings.block) {
      event.preventDefault();
      keys.add(event.code);
    }
    if (event.code === bindings.interact && !event.repeat) interact();
    if (event.code === bindings.use && !event.repeat) useSelected();
    const slot = CONTROL_ACTIONS.findIndex((action) => /^slot[1-5]$/.test(action.id) && bindings[action.id] === event.code);
    if (slot >= 0 && !event.repeat) { selectedSlot = slot; updateHud(); }
  });
  document.addEventListener('pointerdown', () => { void activateSavedAudio(); }, { passive: true });
  window.addEventListener('keydown', () => { void activateSavedAudio(); }, { once: true });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => keys.clear());
  window.addEventListener('resize', () => {
    resizeCanvas();
    if (atlasOpen && !ui.mapView.hidden) {
      resizeMapCanvas();
      renderMap();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state && !paused) setPaused(true);
  });
  window.addEventListener('pagehide', () => saveGame(false));

  for (const button of document.querySelectorAll('[data-move]')) {
    const begin = (event) => { event.preventDefault(); if (!paused) keys.add(bindings[button.dataset.move]); };
    const end = (event) => { event.preventDefault(); keys.delete(bindings[button.dataset.move]); };
    button.addEventListener('pointerdown', begin);
    button.addEventListener('pointerup', end);
    button.addEventListener('pointerleave', end);
    button.addEventListener('pointercancel', end);
  }

  resizeCanvas();
  renderRecipeIcons();
  loadAudioPreferences();
  loadControls();
  const initialSave = loadGame();
  if (initialSave) setSaveStatus('saved', 'Zapis gotowy');
  ui.continue.hidden = !initialSave;
  createTerrain(1);
  requestAnimationFrame(frame);
})();
