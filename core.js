const STORAGE_KEY = 'house_save_v1';
const USERNAME_STORAGE_KEY = 'skz_tama_username';

const ROOM_ORDER = ['kitchen', 'bath', 'living', 'bedroom', 'games'];

const ROOMS = {
  kitchen: { label: 'CUISINE', img: 'kitchen.png', fallback: '#7a5c46' },
  bath:    { label: 'BAIN',    img: 'bath.png',    fallback: '#6b94ad' },
  living:  { label: 'SALON',   img: 'room.png',    fallback: '#6b5344' },
  bedroom: { label: 'CHAMBRE', img: 'bedroom.jpg', nightImg: 'bedroom_night.png', fallback: '#463b63' },
  games:   { label: 'JEUX',    img: 'games.png',   fallback: '#4c326e' }
};

const MEMBERS = [
  { id: 'bangchan', name: 'Bang Chan', img: 'Bangchan.png', food: 'food_curry.png',           foodName: 'Curry' },
  { id: 'leeknow',  name: 'Lee Know',  img: 'leeknow.png',  food: 'food_pudding.png',         foodName: 'Pudding' },
  { id: 'changbin', name: 'Changbin',  img: 'Changbin.png', food: 'food_jajangmyeon.png',     foodName: 'Jajangmyeon' },
  { id: 'hyunjin',  name: 'Hyunjin',   img: 'Hyunjin.png',  food: 'food_sashimi.png',         foodName: 'Sashimi' },
  { id: 'jisung',   name: 'Han',       img: 'Jisung.png',   food: 'food_cheesecake.png',      foodName: 'Cheesecake' },
  { id: 'felix',    name: 'Felix',     img: 'Felix.png',    food: 'food_budae.png',           foodName: 'Budae Jjigae' },
  { id: 'seungmin', name: 'Seungmin',  img: 'Seungmin.png', food: 'food_gukbap.png',          foodName: 'Gukbap' },
  { id: 'in',       name: 'I.N',       img: 'I.N.png',      food: 'food_strawberry_cake.png', foodName: 'Gâteau fraises' }
];

const FOODS_BASE = [
  { id: 'bubble_tea', name: 'Bubble Tea', img: 'bubble_tea.png', gain: 5,  price: 3, cat: 'Boisson' },
  { id: 'pop_corn',   name: 'Popcorn',    img: 'pop_corn.jpg',   gain: 10, price: 5, cat: 'Tapas' },
  { id: 'onigiri',    name: 'Onigiri',    img: 'onigiri.png',    gain: 10, price: 5, cat: 'Tapas' },
  { id: 'ice_cream',  name: 'Glace',      img: 'ice_cream.png',  gain: 10, price: 5, cat: 'Tapas' },
  { id: 'croissant',  name: 'Croissant',  img: 'croissant.png',  gain: 10, price: 5, cat: 'Tapas' },
  { id: 'corn_dog',   name: 'Corn Dog',   img: 'corn_dog.png',   gain: 15, price: 8, cat: 'Plat' },
  { id: 'pizza',      name: 'Pizza',      img: 'pizza.png',      gain: 15, price: 8, cat: 'Plat' },
  { id: 'sandwich',   name: 'Sandwich',   img: 'sandwich.png',   gain: 15, price: 8, cat: 'Plat' }
];

const SOAPS_BASE = [
  { id: 'basic',    name: 'Basic',     img: 'soap_basic.png',    gain: 10, price: 0 },
  { id: 'honey',    name: 'Miel',      img: 'soap_honey.png',    gain: 15, price: 5 },
  { id: 'heart',    name: 'Cœur bleu', img: 'soap_heart.png',    gain: 20, price: 10 },
  { id: 'lavender', name: 'Lavande',   img: 'soap_lavender.png', gain: 30, price: 15 }
];

const ROOM_MODULES = {};
const CORE_EGG_HATCH_DURATION_MS = 24 * 60 * 60 * 1000;
let hatchTimer = null;
let pendingMember = null;

function createDefaultState() {
  const foodInv = { signature: 1 };
  FOODS_BASE.forEach(f => { foodInv[f.id] = 1; });

  const soapInv = {};
  SOAPS_BASE.forEach(s => { soapInv[s.id] = 1; });

  const now = Date.now();
  return {
    started: false,
    currentRoom: 'living',
    hatched: false,
    memberId: null,
    eggStartTime: now,
    isNight: false,
    atTable: false,
    inTub: false,
    coins: 20,
    hunger: 70,
    clean: 75,
    happy: 75,
    energy: 80,
    foodInv,
    soapInv,
    lastSleepTick: now,
    lastMsg: "Bienvenue au salon ! L'œuf éclora dans 24h."
  };
}

function loadState() {
  const fallback = createDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    const merged = {
      ...fallback,
      ...parsed,
      foodInv: { ...fallback.foodInv, ...(parsed.foodInv || {}) },
      soapInv: { ...fallback.soapInv, ...(parsed.soapInv || {}) }
    };
    if (typeof merged.eggStartTime !== 'number' || Number.isNaN(merged.eggStartTime)) {
      merged.eggStartTime = Date.now();
    }
    return merged;
  } catch (err) {
    console.warn('Erreur chargement sauvegarde :', err);
    return fallback;
  }
}

let state = loadState();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Erreur sauvegarde auto :', err);
  }
}

function getPlayerUsername() {
  try {
    return (localStorage.getItem(USERNAME_STORAGE_KEY) || '').trim();
  } catch (_) {
    return '';
  }
}

function coreGetEggRemainingMs() {
  if (state.hatched) return 0;
  const elapsed = Date.now() - (state.eggStartTime || Date.now());
  return Math.max(0, CORE_EGG_HATCH_DURATION_MS - elapsed);
}

function formatDuration(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

function $(id) {
  return document.getElementById(id);
}

function registerRoomModule(roomKey, mod) {
  ROOM_MODULES[roomKey] = mod;
}

function getSelectedMember() {
  return MEMBERS.find(m => m.id === state.memberId) || null;
}

function clampStat(val) {
  return Math.max(0, Math.min(100, Math.round(val)));
}

function updateHudAvatar() {
  const img = $('hudAvatarImg');
  const label = $('hudAvatarLabel');
  const member = getSelectedMember();
  if (!img || !label) return;

  if (state.hatched && member) {
    img.src = member.img;
    img.alt = member.name;
    img.classList.add('hud-avatar-img');
    img.classList.remove('p-1.5', 'object-contain');
    label.textContent = member.name.toUpperCase();
  } else {
    img.src = 'egg.png';
    img.alt = 'Œuf';
    img.classList.remove('hud-avatar-img');
    img.classList.add('p-1.5', 'object-contain');
    label.textContent = 'ŒUF';
  }
}

function updateStatsUI() {
  const setBar = (valId, barId, val) => {
    const pct = clampStat(val);
    if ($(valId)) $(valId).textContent = pct;
    if ($(barId)) $(barId).style.width = `${pct}%`;
  };

  if ($('coinsVal')) $('coinsVal').textContent = state.coins;
  setBar('hungerVal', 'hungerBar', state.hunger);
  setBar('cleanVal',  'cleanBar',  state.clean);
  setBar('happyVal',  'happyBar',  state.happy);
  setBar('energyVal', 'energyBar', state.energy);
  updateHudAvatar();
}

function modifyStats(deltas = {}) {
  if (typeof deltas.hunger === 'number') state.hunger = clampStat(state.hunger + deltas.hunger);
  if (typeof deltas.clean  === 'number') state.clean  = clampStat(state.clean  + deltas.clean);
  if (typeof deltas.happy  === 'number') state.happy  = clampStat(state.happy  + deltas.happy);
  if (typeof deltas.energy === 'number') state.energy = clampStat(state.energy + deltas.energy);
  updateStatsUI();
  saveState();
}

function addCoins(amount) {
  state.coins = Math.max(0, Math.round(state.coins + amount));
  updateStatsUI();
  saveState();
}

function setMessage(msg) {
  state.lastMsg = msg;
  saveState();
  const banner = $('statusBanner');
  if (!banner) return;
  banner.textContent = msg;
  banner.className = 'fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-3 py-1.5 rounded-xl bg-black/85 border border-amber-300/40 text-[10px] font-bold text-amber-100 max-w-[320px] text-center pointer-events-none';
  clearTimeout(setMessage._t);
  setMessage._t = setTimeout(() => {
    banner.className = 'hidden';
  }, 2400);
}

function setBackground(roomKey, direction = 0) {
  const bg = $('bgLayer');
  if (!bg) return;
  const room = ROOMS[roomKey] || ROOMS.living;
  const src = (roomKey === 'bedroom' && state.isNight) ? room.nightImg : room.img;

  if (direction !== 0) {
    bg.style.transform = `translateX(${direction * 26}px)`;
    bg.style.opacity = '0.45';
  }

  const testImg = new Image();
  testImg.onload = () => {
    bg.style.backgroundImage = `url('${src}')`;
    requestAnimationFrame(() => {
      bg.style.transform = 'translateX(0)';
      bg.style.opacity = '1';
    });
  };
  testImg.onerror = () => {
    bg.style.backgroundImage = 'none';
    bg.style.backgroundColor = room.fallback;
    bg.style.transform = 'translateX(0)';
    bg.style.opacity = '1';
  };
  testImg.src = src;
}

function updateNavUI() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    const key = btn.dataset.room;
    const active = key === state.currentRoom;
    const locked = !state.hatched && key !== 'living';
    btn.disabled = locked;
    btn.className = `nav-btn btn-pixel py-2.5 rounded-xl text-[9px] font-bold ${
      active
        ? 'bg-amber-400 text-[#1b1726]'
        : locked
          ? 'bg-white/5 text-white/30 cursor-not-allowed'
          : 'bg-white/10 text-white'
    }`;
  });
}

function renderCurrentRoom(direction = 0) {
  const room = ROOMS[state.currentRoom] || ROOMS.living;
  if ($('roomLabel')) $('roomLabel').textContent = room.label;
  setBackground(state.currentRoom, direction);
  updateStatsUI();
  updateNavUI();

  const container = $('roomContainer');
  const mod = ROOM_MODULES[state.currentRoom];
  if (container) {
    if (mod && typeof mod.render === 'function') {
      mod.render(container);
    } else {
      container.innerHTML = '';
    }
  }
}

function goToRoom(nextRoom) {
  if (!ROOM_ORDER.includes(nextRoom)) return;
  if (!state.hatched && nextRoom !== 'living') {
    setMessage("Fais d'abord éclore ton œuf au salon !");
    return;
  }
  const prevIdx = ROOM_ORDER.indexOf(state.currentRoom);
  const nextIdx = ROOM_ORDER.indexOf(nextRoom);
  const dir = nextIdx > prevIdx ? 1 : -1;
  state.currentRoom = nextRoom;
  saveState();
  renderCurrentRoom(dir);
}

function enterHouse(roomKey = 'living') {
  state.started = true;
  if (!state.hatched) roomKey = 'living';
  state.currentRoom = ROOM_ORDER.includes(roomKey) ? roomKey : 'living';
  saveState();

  const startBtn = $('startBtn');
  startBtn?.blur();

  const title = $('titleScreen');
  if (title) {
    title.classList.add('hidden');
  }

  ['topBar', 'statsBar', 'roomContainer', 'navBar'].forEach(id => {
    $(id)?.classList.remove('hidden');
  });

  renderCurrentRoom(0);
}

function showTitleScreen() {
  ['topBar', 'statsBar', 'roomContainer', 'navBar'].forEach(id => {
    $(id)?.classList.add('hidden');
  });

  const title = $('titleScreen');
  if (title) {
    title.classList.remove('hidden');
  }
}

function openHatchModal() {
  if (state.hatched || hatchTimer) return;
  const remaining = coreGetEggRemainingMs();
  if (remaining > 0) {
    setMessage(`Patience ! Encore ${formatDuration(remaining)} avant l'éclosion.`);
    return;
  }

  $('hatchModal')?.classList.remove('hidden');
  $('keepMemberBtn')?.classList.add('hidden');
  if ($('hatchStatus')) $('hatchStatus').textContent = "L'étagère tourne...";
  pendingMember = null;

  const grid = $('shelfGrid');
  if (grid) {
    grid.style.backgroundImage = "url('shelves_member.png')";
    grid.style.backgroundSize = '100% 100%';
    grid.style.backgroundRepeat = 'no-repeat';
    grid.style.backgroundPosition = 'center';
  }

  const targetIdx = Math.floor(Math.random() * MEMBERS.length);
  let currentIdx = 0;
  let steps = 0;
  const totalSteps = 20 + targetIdx;

  const renderShelf = (activeIdx, selectable = false) => {
    if (!grid) return;

    grid.innerHTML = MEMBERS.map((m, i) => {
      const isSelected = i === activeIdx;
      return `
        <button
          type="button"
          data-member-idx="${i}"
          aria-label="${m.name}"
          class="hatch-member-btn btn-pixel min-h-[78px] rounded-lg flex items-end justify-center p-1 transition ${
            isSelected
              ? 'ring-2 ring-amber-300 bg-amber-300/20'
              : 'bg-transparent hover:bg-white/10'
          } ${selectable ? 'cursor-pointer' : 'pointer-events-none'}"
        >
          <span class="px-1.5 py-0.5 rounded bg-black/70 text-[8px] font-bold text-amber-100 leading-none">
            ${m.name}
          </span>
        </button>
      `;
    }).join('');

    if (selectable) {
      grid.querySelectorAll('.hatch-member-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.memberIdx);
          pendingMember = MEMBERS[idx];
          renderShelf(idx, true);
          if ($('hatchStatus')) $('hatchStatus').textContent = `Choisi : ${pendingMember.name}`;
          if ($('keepMemberBtn')) {
            $('keepMemberBtn').textContent = `GARDER ${pendingMember.name.toUpperCase()}`;
            $('keepMemberBtn').classList.remove('hidden');
          }
        });
      });
    }
  };

  renderShelf(currentIdx, false);

  hatchTimer = setInterval(() => {
    steps++;
    if (steps >= totalSteps) {
      clearInterval(hatchTimer);
      hatchTimer = null;
      pendingMember = MEMBERS[targetIdx];
      renderShelf(targetIdx, true);
      if ($('hatchStatus')) $('hatchStatus').textContent = `C'est ${pendingMember.name} ! (Clique sur l'étagère pour changer)`;
      if ($('keepMemberBtn')) {
        $('keepMemberBtn').textContent = `GARDER ${pendingMember.name.toUpperCase()}`;
        $('keepMemberBtn').classList.remove('hidden');
      }
      return;
    }
    currentIdx = (currentIdx + 1) % MEMBERS.length;
    renderShelf(currentIdx, false);
  }, 110);
}

function confirmHatchMember() {
  if (!pendingMember) return;
  state.hatched = true;
  state.memberId = pendingMember.id;
  state.currentRoom = 'living';
  saveState();

  $('hatchModal')?.classList.add('hidden');
  setMessage(`${pendingMember.name} a rejoint la maison !`);
  renderCurrentRoom(0);
}

function checkNightFatigue() {
  const hour = new Date().getHours();
  const isNightHour = hour >= 21 || hour < 6;
  const now = Date.now();
  const elapsedMinutes = (now - (state.lastSleepTick || now)) / 60000;

  if (isNightHour && elapsedMinutes >= 1 && state.hatched) {
    const ticks = Math.min(10, Math.floor(elapsedMinutes));
    state.lastSleepTick = now;
    modifyStats({ energy: -2 * ticks });
    if (state.currentRoom === 'bedroom' && !state.isNight) {
      state.isNight = true;
      setBackground('bedroom', 0);
      renderCurrentRoom(0);
    }
    setMessage("Il est après 21h : l'énergie baisse, pense à coucher ton membre !");
  } else if (elapsedMinutes >= 1) {
    state.lastSleepTick = now;
    saveState();
  }
}

function initCore() {
  $('startBtn')?.addEventListener('click', () => enterHouse(state.currentRoom));
  $('homeBtn')?.addEventListener('click', () => showTitleScreen());
  $('keepMemberBtn')?.addEventListener('click', confirmHatchMember);

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => goToRoom(btn.dataset.room));
  });

  checkNightFatigue();
  setInterval(checkNightFatigue, 30000);

  showTitleScreen();
}

window.addEventListener('DOMContentLoaded', initCore);
