(() => {
  'use strict';

  const WORLD = { width: 2400, height: 1700, cx: 1200, cy: 850, rx: 1050, ry: 735 };
  const GAME_MINUTES_PER_SECOND = 1.4;
  const SAVE_KEY = 'wyspa-rozbitka-save-v1';
  const START = { x: 1200, y: 1300 };
  const SPRING = { x: 1190, y: 865 };
  const SIGNAL = { x: 410, y: 900 };
  const HOTBAR_ITEMS = ['berries', 'coconut', 'water', 'fiber', 'wood'];
  const ITEM_INFO = {
    wood: { label: 'Drewno', icon: '⌁' },
    stone: { label: 'Kamień', icon: '◆' },
    fiber: { label: 'Włókno', icon: '〰' },
    berries: { label: 'Jagody', icon: '●' },
    coconut: { label: 'Kokos', icon: '◉' },
    water: { label: 'Woda', icon: '◒' },
    campfireKit: { label: 'Zestaw ogniska', icon: '♨' },
    signalKit: { label: 'Zestaw sygnałowy', icon: '✦' }
  };
  const RECIPES = {
    axe: { cost: { wood: 3, stone: 2 }, label: 'Kamienny topór' },
    campfire: { cost: { wood: 4, stone: 3 }, label: 'Ognisko' },
    signal: { cost: { wood: 6, fiber: 4, stone: 3 }, label: 'Zestaw sygnałowy' }
  };

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const $ = (id) => document.getElementById(id);
  const ui = {
    menu: $('menu-overlay'), pause: $('pause-overlay'), victory: $('victory-overlay'), death: $('death-overlay'),
    start: $('start-button'), continue: $('continue-button'), resume: $('resume-button'),
    menuButton: $('menu-button'), mainMenu: $('main-menu-button'), save: $('save-button'),
    victoryMenu: $('victory-menu-button'), restart: $('restart-button'), deathMenu: $('death-menu-button'),
    use: $('use-button'), touchAction: $('touch-action'),
    toast: $('toast'), context: $('context-hint'), objective: $('objective-text'),
    clock: $('day-clock'), inventory: $('inventory-list'), hotbar: $('hotbar'),
    healthMeter: $('health-meter'), hungerMeter: $('hunger-meter'), thirstMeter: $('thirst-meter'),
    healthValue: $('health-value'), hungerValue: $('hunger-value'), thirstValue: $('thirst-value'),
    statusNote: $('status-note'), toolStatus: $('tool-status'), weather: $('weather-label')
  };

  let state = null;
  let nodes = [];
  let terrain = [];
  let groundDetails = [];
  let keys = new Set();
  let selectedSlot = 0;
  let paused = true;
  let lastFrame = 0;
  let lastHudUpdate = 0;
  let autosaveTimer = 0;
  let toastTimer = 0;
  let viewWidth = 0;
  let viewHeight = 0;
  let camera = { x: 0, y: 0 };
  let inventoryUiBuilt = false;
  const inventoryRows = {};
  const hotbarButtons = [];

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

  function createTerrain(seed) {
    const random = makeRandom(seed ^ 0xA13F2C9B);
    terrain = [];
    for (let i = 0; i < 520; i++) {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * 0.91;
      const x = WORLD.cx + Math.cos(angle) * WORLD.rx * radius;
      const y = WORLD.cy + Math.sin(angle) * WORLD.ry * radius;
      if (insideIsland(x, y, 0.025)) terrain.push({ x, y, size: 1 + random() * 2, shade: Math.floor(random() * 4) });
    }
    groundDetails = [];
    for (let i = 0; i < 220; i++) {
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
    while (generated.length < 105 && attempts < 1200) {
      attempts++;
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * 0.82;
      const x = WORLD.cx + Math.cos(angle) * WORLD.rx * radius;
      const y = WORLD.cy + Math.sin(angle) * WORLD.ry * radius;
      if (!insideIsland(x, y, 0.13) || Math.hypot(x - START.x, y - START.y) < 105 ||
          Math.hypot(x - SPRING.x, y - SPRING.y) < 90 || Math.hypot(x - SIGNAL.x, y - SIGNAL.y) < 90) continue;
      if (generated.some((node) => Math.hypot(node.x - x, node.y - y) < 62)) continue;
      generated.push({ id: generated.length, x, y, type: types[Math.floor(random() * types.length)], harvested: false });
    }
    return generated;
  }

  function newGame() {
    const seed = Math.floor(Math.random() * 0x7fffffff);
    state = {
      seed,
      player: { ...START, health: 100, hunger: 84, thirst: 76 },
      inventory: { wood: 0, stone: 0, fiber: 0, berries: 2, coconut: 1, water: 1, campfireKit: 0, signalKit: 0 },
      hasAxe: false,
      fires: [],
      elapsed: 0,
      playTime: 0,
      won: false
    };
    nodes = createNodes(seed);
    createTerrain(seed);
    selectedSlot = 0;
    paused = false;
    ui.menu.hidden = true;
    ui.pause.hidden = true;
    ui.victory.hidden = true;
    ui.death.hidden = true;
    saveGame(false);
    updateHud();
    showToast('Rozbitku, wyspa jest twoja. Zacznij od zbierania zapasów.');
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved.seed !== 'number' || !saved.player || !saved.inventory || !Array.isArray(saved.nodes)) return null;
      const requiredItems = Object.keys(ITEM_INFO);
      for (const item of requiredItems) {
        if (!Number.isFinite(saved.inventory[item]) || saved.inventory[item] < 0) saved.inventory[item] = 0;
      }
      saved.player.x = Math.max(20, Math.min(WORLD.width - 20, Number(saved.player.x) || START.x));
      saved.player.y = Math.max(20, Math.min(WORLD.height - 20, Number(saved.player.y) || START.y));
      saved.player.health = clamp(Number(saved.player.health) || 0, 0, 100);
      saved.player.hunger = clamp(Number(saved.player.hunger) || 0, 0, 100);
      saved.player.thirst = clamp(Number(saved.player.thirst) || 0, 0, 100);
      saved.elapsed = Number(saved.elapsed) || 0;
      saved.playTime = Number(saved.playTime) || 0;
      saved.fires = Array.isArray(saved.fires) ? saved.fires.filter((fire) => Number.isFinite(fire.x) && Number.isFinite(fire.y)) : [];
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
    createTerrain(saved.seed);
    paused = false;
    ui.menu.hidden = true;
    ui.pause.hidden = true;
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
    updateHud();
    showToast('Wyprawa wznowiona.');
  }

  function saveGame(announce) {
    if (!state) return;
    try {
      const snapshot = { ...state, player: { ...state.player }, inventory: { ...state.inventory }, fires: state.fires.map((fire) => ({ ...fire })), nodes };
      localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
      if (announce) showToast('Postęp zapisany na tym urządzeniu.');
    } catch (error) {
      console.error('Nie udało się zapisać gry.', error);
      if (announce) showToast('Nie udało się zapisać postępu. Sprawdź miejsce w pamięci przeglądarki.');
    }
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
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

  function nearestInteraction() {
    if (!state) return null;
    const player = state.player;
    if (state.inventory.signalKit > 0) {
      const distance = Math.hypot(player.x - SIGNAL.x, player.y - SIGNAL.y);
      if (distance < 84) return { type: 'signal', distance, x: SIGNAL.x, y: SIGNAL.y };
    }
    const springDistance = Math.hypot(player.x - SPRING.x, player.y - SPRING.y);
    if (springDistance < 70) return { type: 'spring', distance: springDistance, x: SPRING.x, y: SPRING.y };
    let nearest = null;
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
    if (target.type === 'signal') {
      state.inventory.signalKit--;
      state.won = true;
      paused = true;
      ui.victory.hidden = false;
      saveGame(false);
      updateHud();
      return;
    }
    if (target.type === 'spring') {
      state.player.thirst = clamp(state.player.thirst + 42, 0, 100);
      showToast('Napij się ze źródła. Pragnienie spada.');
      updateHud();
      return;
    }
    if (target.type === 'fire') {
      if (state.inventory.berries > 0) {
        state.inventory.berries--;
        state.player.health = clamp(state.player.health + 18, 0, 100);
        showToast('Odpoczynek przy ogniu i porcja jagód przywracają siły.');
      } else {
        state.player.health = clamp(state.player.health + 6, 0, 100);
        showToast('Ogrzewasz się przy ogniu. Jagody dałyby ci więcej sił.');
      }
      updateHud();
      return;
    }
    const node = target.node;
    node.harvested = true;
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
  }

  function craft(recipeName) {
    if (!state || paused || state.won) return;
    const recipe = RECIPES[recipeName];
    if (!recipe) return;
    if (recipeName === 'axe' && state.hasAxe) {
      showToast('Kamienny topór jest już w twoim ekwipunku.');
      return;
    }
    if (recipeName === 'signal' && state.inventory.signalKit > 0) {
      showToast('Zestaw sygnałowy jest już gotowy. Udaj się do znacznika na zachodzie wyspy.');
      return;
    }
    for (const [item, amount] of Object.entries(recipe.cost)) {
      if (state.inventory[item] < amount) {
        showToast(`Brakuje materiałów na: ${recipe.label.toLowerCase()}.`);
        return;
      }
    }
    for (const [item, amount] of Object.entries(recipe.cost)) state.inventory[item] -= amount;
    if (recipeName === 'axe') {
      state.hasAxe = true;
      showToast('Wykuto kamienny topór. Zbierzesz nim więcej drewna.');
    } else if (recipeName === 'campfire') {
      state.inventory.campfireKit++;
      showToast('Zestaw ogniska gotowy. Kliknij go w ekwipunku, aby rozpalić.');
    } else {
      state.inventory.signalKit++;
      showToast('Masz zestaw sygnałowy. Podążaj za złotym znacznikiem na zachód.');
    }
    updateHud();
    saveGame(false);
  }

  function useSelected() {
    if (!state || paused || state.won) return;
    const item = HOTBAR_ITEMS[selectedSlot];
    if (state.inventory[item] <= 0) {
      showToast('Nie masz tego przedmiotu.');
      return;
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
    } else {
      showToast('Tego surowca nie da się użyć bezpośrednio.');
      return;
    }
    updateHud();
  }

  function placeCampfire() {
    if (!state || paused || state.inventory.campfireKit < 1) {
      showToast('Nie masz zestawu ogniska.');
      return;
    }
    if (state.fires.some((fire) => Math.hypot(fire.x - state.player.x, fire.y - state.player.y) < 100)) {
      showToast('W pobliżu już płonie ognisko.');
      return;
    }
    state.inventory.campfireKit--;
    state.fires.push({ x: state.player.x, y: state.player.y });
    showToast('Ognisko rozpalone. Odpocznij przy nim, by odzyskać zdrowie.');
    updateHud();
    saveGame(false);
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
      ui[`${key}Value`].textContent = String(value);
    }
    ui.statusNote.textContent = player.health < 30 ? 'Twoje zdrowie jest krytyczne. Znajdź ognisko.' :
      player.hunger < 25 || player.thirst < 25 ? 'Zapasów jest mało. Znajdź źródło lub jedzenie.' : 'Odpoczywaj i pilnuj zapasów.';
    ui.toolStatus.textContent = state.hasAxe ? 'Topór kamienny' : inv.campfireKit > 0 ? `Ognisko ×${inv.campfireKit}` : 'Bez narzędzi';

    const visibleItems = ['wood', 'stone', 'fiber', 'berries', 'coconut', 'water', 'campfireKit', 'signalKit'];
    for (const item of visibleItems) {
      inventoryRows[item].count.textContent = String(inv[item]);
      if (item === 'campfireKit') {
        inventoryRows[item].row.title = inv[item] > 0 ? 'Kliknij, aby rozpalić ognisko' : '';
        inventoryRows[item].row.classList.toggle('usable', inv[item] > 0);
      }
    }
    for (let index = 0; index < HOTBAR_ITEMS.length; index++) {
      const item = HOTBAR_ITEMS[index];
      const button = hotbarButtons[index];
      button.classList.toggle('selected', selectedSlot === index);
      button.disabled = inv[item] < 1;
      button.setAttribute('aria-label', `${index + 1}: ${ITEM_INFO[item].label}, ${inv[item]}`);
      button.querySelector('.hotbar-count').textContent = String(inv[item]);
    }
    const selected = HOTBAR_ITEMS[selectedSlot];
    const canEat = ['berries', 'coconut', 'water'].includes(selected);
    ui.use.disabled = !canEat || inv[selected] < 1;
    ui.use.textContent = `Użyj: ${ITEM_INFO[selected].label} (Q)`;

    for (const button of document.querySelectorAll('.recipe-card')) {
      const recipe = RECIPES[button.dataset.recipe];
      const hasMaterials = Object.entries(recipe.cost).every(([item, amount]) => inv[item] >= amount);
      const alreadyMade = (button.dataset.recipe === 'axe' && state.hasAxe) ||
        (button.dataset.recipe === 'signal' && inv.signalKit > 0);
      button.disabled = !hasMaterials || alreadyMade;
      button.title = alreadyMade ? 'Ten przedmiot jest już gotowy' : hasMaterials ? 'Kliknij, aby wytworzyć' : 'Brakuje materiałów';
    }

    if (inv.signalKit > 0) {
      const distance = Math.hypot(player.x - SIGNAL.x, player.y - SIGNAL.y);
      ui.objective.textContent = distance < 84 ? 'Naciśnij E przy znaczniku, aby rozpalić sygnał!' : 'Zestaw gotowy — dotrzyj do złotego znacznika na zachodzie.';
    } else {
      ui.objective.textContent = `Zbierz materiały na sygnał: drewno ${inv.wood}/6 · włókno ${inv.fiber}/4 · kamień ${inv.stone}/3.`;
    }
    const gameMinutes = 8 * 60 + state.elapsed * GAME_MINUTES_PER_SECOND;
    const minutes = Math.floor(gameMinutes % (24 * 60));
    const day = 1 + Math.floor(gameMinutes / (24 * 60));
    ui.clock.textContent = `Dzień ${day} · ${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
    ui.weather.textContent = 'WYSPA · SPOKOJNIE';
    const target = nearestInteraction();
    if (target) {
      ui.context.textContent = target.type === 'signal' ? 'E · rozpal sygnał ratunkowy' :
        target.type === 'spring' ? 'E · napij się ze źródła' :
          target.type === 'fire' ? 'E · odpocznij przy ognisku' :
            `E · zbierz ${nodeLabel(target.node.type)}`;
    } else {
      ui.context.textContent = 'WASD / strzałki · ruch  |  E · interakcja  |  Q · użyj';
    }
  }

  function buildInventoryUi() {
    const visibleItems = ['wood', 'stone', 'fiber', 'berries', 'coconut', 'water', 'campfireKit', 'signalKit'];
    for (const item of visibleItems) {
      const row = document.createElement('div');
      row.className = 'inventory-item';
      row.innerHTML = `<span><span class="item-icon" aria-hidden="true">${ITEM_INFO[item].icon}</span>${ITEM_INFO[item].label}</span><b>0</b>`;
      if (item === 'campfireKit') {
        row.addEventListener('click', placeCampfire);
      }
      ui.inventory.append(row);
      inventoryRows[item] = { row, count: row.querySelector('b') };
    }
    HOTBAR_ITEMS.forEach((item, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `hotbar-slot${selectedSlot === index ? ' selected' : ''}`;
      button.disabled = true;
      button.innerHTML = `<span class="hotbar-key">${index + 1}</span><span class="hotbar-emoji" aria-hidden="true">${ITEM_INFO[item].icon}</span><span class="hotbar-count">0</span>`;
      button.addEventListener('click', () => { selectedSlot = index; updateHud(); });
      ui.hotbar.append(button);
      hotbarButtons.push(button);
    });
    inventoryUiBuilt = true;
  }

  function nodeLabel(type) {
    return ({ palm: 'palmę', tree: 'drewno', bush: 'jagody', rock: 'kamienie', fiber: 'włókna' })[type] || 'zasób';
  }

  function movePlayer(dt) {
    const horizontal = (keys.has('ArrowRight') || keys.has('d') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 1 : 0);
    const vertical = (keys.has('ArrowDown') || keys.has('s') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('w') ? 1 : 0);
    if (!horizontal && !vertical) return;
    const magnitude = Math.hypot(horizontal, vertical);
    const speed = 195 * Math.min(dt, 0.05) / magnitude;
    const nextX = state.player.x + horizontal * speed;
    const nextY = state.player.y + vertical * speed;
    if (insideIsland(nextX, state.player.y, 0.012)) state.player.x = nextX;
    if (insideIsland(state.player.x, nextY, 0.012)) state.player.y = nextY;
  }

  function update(dt) {
    if (!state || paused || state.won) return;
    const safeDt = Math.min(dt, 0.05);
    movePlayer(safeDt);
    state.elapsed += safeDt;
    state.playTime += safeDt;
    state.player.hunger = clamp(state.player.hunger - safeDt * 0.022, 0, 100);
    state.player.thirst = clamp(state.player.thirst - safeDt * 0.035, 0, 100);
    if (state.player.hunger <= 0 || state.player.thirst <= 0) state.player.health = clamp(state.player.health - safeDt * 1.1, 0, 100);
    const nearFire = state.fires.some((fire) => Math.hypot(fire.x - state.player.x, fire.y - state.player.y) < 125);
    if (nearFire && state.player.hunger > 5 && state.player.thirst > 5) state.player.health = clamp(state.player.health + safeDt * 0.75, 0, 100);
    if (state.player.health <= 0) {
      state.player.health = 0;
      paused = true;
      ui.death.hidden = false;
      saveGame(false);
      showToast('Siły cię opuściły. Zapis pozostał dostępny — spróbuj ponownie.');
    }
    if (state.playTime >= autosaveTimer) {
      autosaveTimer = state.playTime + 12;
      saveGame(false);
    }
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
    for (let row = -1; row < Math.ceil(viewHeight / 72) + 1; row++) {
      const y = row * 72 + 18;
      ctx.beginPath();
      for (let x = -30; x <= viewWidth + 30; x += 8) {
        const wave = Math.sin((x + camera.x * 0.18) * 0.014 + row * 1.8) * 3;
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
      ctx.rotate(detail.angle);
      ctx.strokeStyle = detail.kind > 0.5 ? '#1f4a3c66' : '#d1bd7b55';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-detail.size, 0);
      ctx.quadraticCurveTo(0, -detail.size * 0.7, detail.size, 0);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawNode(node) {
    const x = node.x - camera.x;
    const y = node.y - camera.y;
    if (x < -45 || y < -55 || x > viewWidth + 45 || y > viewHeight + 55) return;
    if (node.harvested) {
      if (node.type === 'tree' || node.type === 'palm') {
        ctx.fillStyle = '#9b754c';
        ctx.beginPath();
        ctx.ellipse(x, y, 10, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }
    ctx.save();
    ctx.translate(x, y);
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
        const angle = (i / 6) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(0, -13); ctx.quadraticCurveTo(Math.cos(angle) * 11, -24, Math.cos(angle) * 19, -18 + Math.sin(angle) * 9); ctx.stroke();
      }
      ctx.fillStyle = '#8b5a39';
      ctx.beginPath(); ctx.arc(0, -12, 4, 0, Math.PI * 2); ctx.fill();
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
    const springX = SPRING.x - camera.x;
    const springY = SPRING.y - camera.y;
    ctx.fillStyle = '#348b91';
    ctx.beginPath(); ctx.ellipse(springX, springY, 32, 21, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#a5d6bd'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#c9e6c2'; ctx.font = '10px DM Sans, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ŹRÓDŁO', springX, springY + 37);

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

    for (const fire of state.fires) {
      const x = fire.x - camera.x; const y = fire.y - camera.y;
      ctx.fillStyle = '#493a2b';
      ctx.beginPath(); ctx.ellipse(x, y, 13, 7, 0, 0, Math.PI * 2); ctx.fill();
      const flame = 8 + Math.sin(state.elapsed * 9 + fire.x) * 2;
      ctx.fillStyle = '#ea9c54'; ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.quadraticCurveTo(x - 5, y - flame, x, y - flame - 3); ctx.quadraticCurveTo(x + 7, y - 6, x + 5, y); ctx.fill();
      ctx.fillStyle = '#ffe29a'; ctx.beginPath(); ctx.ellipse(x, y - 4, 2, 5, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawPlayer() {
    const x = state.player.x - camera.x;
    const y = state.player.y - camera.y;
    ctx.fillStyle = '#153c355d'; ctx.beginPath(); ctx.ellipse(x, y + 8, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d8b681'; ctx.beginPath(); ctx.arc(x, y - 8, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d87955'; ctx.beginPath(); ctx.ellipse(x, y + 1, 7, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ecd3a2'; ctx.fillRect(x - 5, y - 2, 10, 3);
    ctx.fillStyle = '#573f37'; ctx.fillRect(x - 5, y + 8, 4, 5); ctx.fillRect(x + 2, y + 8, 4, 5);
  }

  function drawNight() {
    const phase = ((state.elapsed * GAME_MINUTES_PER_SECOND + 8 * 60) % (24 * 60)) / (24 * 60);
    const darkness = phase < 0.22 || phase > 0.78 ? 0.2 : phase > 0.65 ? (phase - 0.65) * 1.2 : 0;
    if (darkness <= 0) return;
    ctx.save();
    ctx.fillStyle = `rgba(9, 21, 39, ${Math.min(darkness, 0.36)})`;
    ctx.fillRect(0, 0, viewWidth, viewHeight);
    const px = state.player.x - camera.x;
    const py = state.player.y - camera.y;
    const glow = ctx.createRadialGradient(px, py, 18, px, py, 190);
    glow.addColorStop(0, 'rgba(255,230,174,0.28)');
    glow.addColorStop(1, 'rgba(255,230,174,0)');
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = glow;
    ctx.fillRect(px - 190, py - 190, 380, 380);
    ctx.restore();
  }

  function render() {
    if (!state) {
      drawOcean();
      return;
    }
    camera.x = clamp(state.player.x - viewWidth / 2, 0, WORLD.width - viewWidth);
    camera.y = clamp(state.player.y - viewHeight / 2, 0, WORLD.height - viewHeight);
    drawOcean();
    drawTerrain();
    for (const node of nodes) drawNode(node);
    drawSpecialObjects();
    drawPlayer();
    drawNight();
  }

  function frame(timestamp) {
    const dt = lastFrame ? (timestamp - lastFrame) / 1000 : 0;
    lastFrame = timestamp;
    update(dt);
    render();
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
    if (value) saveGame(false);
  }

  ui.start.addEventListener('click', newGame);
  ui.continue.addEventListener('click', continueGame);
  ui.resume.addEventListener('click', () => setPaused(false));
  ui.menuButton.addEventListener('click', () => setPaused(!paused));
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
  for (const button of document.querySelectorAll('.recipe-card')) {
    button.addEventListener('click', () => craft(button.dataset.recipe));
  }

  window.addEventListener('keydown', (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(key)) event.preventDefault();
    if (key === 'F5' && state) {
      event.preventDefault();
      saveGame(true);
      return;
    }
    if (key === 'Escape') {
      if (!ui.menu.hidden) return;
      setPaused(!paused);
      return;
    }
    if (paused || !state) return;
    if (['w', 'a', 's', 'd', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) keys.add(key);
    if (key === 'e' && !event.repeat) interact();
    if (key === 'q' && !event.repeat) useSelected();
    if (/^[1-5]$/.test(key)) { selectedSlot = Number(key) - 1; updateHud(); }
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key);
  });
  window.addEventListener('blur', () => keys.clear());
  window.addEventListener('resize', resizeCanvas);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state && !paused) setPaused(true);
  });

  for (const button of document.querySelectorAll('[data-move]')) {
    const mapping = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
    const begin = (event) => { event.preventDefault(); if (!paused) keys.add(mapping[button.dataset.move]); };
    const end = (event) => { event.preventDefault(); keys.delete(mapping[button.dataset.move]); };
    button.addEventListener('pointerdown', begin);
    button.addEventListener('pointerup', end);
    button.addEventListener('pointerleave', end);
    button.addEventListener('pointercancel', end);
  }

  resizeCanvas();
  const initialSave = loadGame();
  ui.continue.hidden = !initialSave;
  createTerrain(1);
  requestAnimationFrame(frame);
})();
