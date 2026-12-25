const STORAGE_KEY = 'stay_house_save_v1';

const ROOM_ORDER = ['kitchen', 'bath', 'living', 'bedroom', 'games'];

const ROOMS = {
  kitchen: { label: 'CUISINE', img: 'kitchen.png', fallback: '#7a5c46' },
  bath:    { label: 'BAIN',    img: 'bath.png',    fallback: '#6b94ad' },
  living:  { label: 'SALON',   img: 'room.png',    fallback: '#6b5344' },
  bedroom: { label: 'CHAMBRE', img: 'bedroom.jpg', nightImg: 'bedroom_night.png', fallback: '#463b63' },
  games:   { label: 'JEUX',    img: 'games.png',   fallback: '#4c326e' }
};

const MEMBERS = [
  { id: 'bangchan', name: 'Bang Chan', img: 'Bangchan.png', food: 'food_curry.jpg',           foodName: 'Curry' },
  { id: 'leeknow',  name: 'Lee Know',  img: 'leeknow.png',  food: 'food_pudding.png',         foodName: 'Pudding' },
  { id: 'changbin', name: 'Changbin',  img: 'Changbin.png', food: 'food_jajangmyeon.jpg',     foodName: 'Jajangmyeon' },
  { id: 'hyunjin',  name: 'Hyunjin',   img: 'Hyunjin.png',  food: 'food_sashimi.png',         foodName: 'Sashimis' },
  { id: 'jisung',   name: 'Han',       img: 'Jisung.png',   food: 'food_cheesecake.png',      foodName: 'Cheesecake' },
  { id: 'felix',    name: 'Felix',     img: 'felix.png',    food: 'food_budae.jpg',           foodName: 'Budae Jjigae' },
  { id: 'seungmin', name: 'Seungmin',  img: 'Seungmin.png', food: 'food_gukbap.jpg',          foodName: 'Gukbap' },
  { id: 'in',       name: 'I.N',       img: 'I.N.png',      food: 'food_strawberry_cake.jpg', foodName: 'Gâteau Fraise' }
];

const FOODS_BASE = [
  { id: 'bubble_tea', name: 'Bubble Tea', img: 'bubble_tea.jpg', gain: 5,  price: 3,  cat: 'Boisson' },
  { id: 'pop_corn',   name: 'Pop-corn',   img: 'pop_corn.jpg',   gain: 10, price: 5,  cat: 'Tapas' },
  { id: 'onigiri',    name: 'Onigiri',    img: 'onigiri.jpg',    gain: 10, price: 5,  cat: 'Tapas' },
  { id: 'ice_cream',  name: 'Glace',      img: 'ice_cream.jpg',  gain: 10, price: 5,  cat: 'Tapas' },
  { id: 'croissant',  name: 'Croissant',  img: 'croissant.jpg',  gain: 10, price: 5,  cat: 'Tapas' },
  { id: 'corn_dog',   name: 'Corn Dog',   img: 'corn_dog.jpg',   gain: 15, price: 8,  cat: 'Gros plat' },
  { id: 'pizza',      name: 'Pizza',      img: 'pizza.jpg',      gain: 15, price: 8,  cat: 'Gros plat' },
  { id: 'sandwich',   name: 'Sandwich',   img: 'sandwich.jpg',   gain: 15, price: 8,  cat: 'Gros plat' }
];

const SOAPS_BASE = [
  { id: 'basic',    name: 'Savon Basic', img: 'soap_basic.png',    gain: 10, price: 0 },
  { id: 'honey',    name: 'Miel',        img: 'soap_honey.png',    gain: 15, price: 5 },
  { id: 'heart',    name: 'Cœur Bleu',   img: 'soap_heart.png',    gain: 20, price: 10 },
  { id: 'lavender', name: 'Lavande',     img: 'soap_lavender.png', gain: 30, price: 15 }
];

function createDefaultState() {
  const foodInv = {};
  FOODS_BASE.forEach(f => { foodInv[f.id] = 1; });
  foodInv.signature = 1;

  const soapInv = {};
  SOAPS_BASE.forEach(s => { soapInv[s.id] = 1; });

  return {
    started: false,
    currentRoom: 'living',
    hatched: false,
    memberId: null,
    isNight: false,
    coins: 20,
    stats: { hunger: 70, clean: 75, happy: 75, energy: 80 },
    foodInv,
    soapInv,
    lastMsg: 'Bienvenue au salon ! Fais éclore ton œuf.'
  };
}

let state = loadState();
let hatchTimer = null;
let pendingMember = null;
const RoomModules = {};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const def = createDefaultState();
    return {
      ...def,
      ...parsed,
      stats: { ...def.stats, ...(parsed.stats || {}) },
      foodInv: { ...def.foodInv, ...(parsed.foodInv || {}) },
      soapInv: { ...def.soapInv, ...(parsed.soapInv || {}) }
    };
  } catch (err) {
    return createDefaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {}
}

function clampStat(val) {
  return Math.max(0, Math.min(100, Math.round(val)));
}

function getSelectedMember() {
  return MEMBERS.find(m => m.id === state.memberId) || null;
}

function setMessage(msg) {
  state.lastMsg = msg;
  const el = document.getElementById('statusBanner');
  if (el) el.textContent = msg;
  saveState();
}

function addCoins(delta) {
  state.coins = Math.max(0, state.coins + delta);
  saveState();
  renderStatsBar();
}

function modifyStats(delta) {
  if (delta.hunger) state.stats.hunger = clampStat(state.stats.hunger + delta.hunger);
  if (delta.clean)  state.stats.clean  = clampStat(state.stats.clean + delta.clean);
  if (delta.happy)  state.stats.happy  = clampStat(state.stats.happy + delta.happy);
  if (delta.energy) state.stats.energy = clampStat(state.stats.energy + delta.energy);
  saveState();
  renderStatsBar();
}

function registerRoomModule(key, mod) {
  RoomModules[key] = mod;
}

function $(id) {
  return document.getElementById(id);
}

function renderStatsBar() {
  $('coinsVal').textContent = state.coins;
  $('hungerVal').textContent = state.stats.hunger;
  $('cleanVal').textContent = state.stats.clean;
  $('happyVal').textContent = state.stats.happy;
  $('energyVal').textContent = state.stats.energy;
}

function setBackground(roomKey, direction = 0) {
  const bg = $('bgLayer');
  const room = ROOMS[roomKey];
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

function showTitleScreen() {
  state.started = false;
  saveState();
  $('titleScreen').classList.remove('hidden', 'opacity-0', 'pointer-events-none');
  $('topBar').classList.add('hidden');
  $('statsBar').classList.add('hidden');
  $('roomContainer').classList.add('hidden');
  $('navBar').classList.add('hidden');
}

function enterHouse(roomKey = null) {
  state.started = true;
  if (roomKey) state.currentRoom = roomKey;
  if (!state.hatched) state.currentRoom = 'living';
  saveState();

  $('titleScreen').classList.add('opacity-0', 'pointer-events-none');
  setTimeout(() => $('titleScreen').classList.add('hidden'), 250);

  $('topBar').classList.remove('hidden');
  $('statsBar').classList.remove('hidden');
  $('roomContainer').classList.remove('hidden');
  $('navBar').classList.remove('hidden');
  renderAll(0);
}

function goToRoom(nextRoom) {
  if (!state.hatched && nextRoom !== 'living') {
    setMessage("Fais d'abord éclore l'œuf au salon !");
    return;
  }
  const prevIdx = ROOM_ORDER.indexOf(state.currentRoom);
  const nextIdx = ROOM_ORDER.indexOf(nextRoom);
  const dir = nextIdx > prevIdx ? 1 : -1;
  state.currentRoom = nextRoom;
  saveState();
  renderAll(dir);
}

function renderAll(direction = 0) {
  const room = ROOMS[state.currentRoom];
  $('roomLabel').textContent = room.label;
  $('statusBanner').textContent = state.lastMsg;
  setBackground(state.currentRoom, direction);
  renderStatsBar();

  document.querySelectorAll('.nav-btn').forEach(btn => {
    const key = btn.dataset.room;
    const active = key === state.currentRoom;
    const locked = !state.hatched && key !== 'living';
    btn.disabled = locked;
    btn.className = `nav-btn btn-pixel py-2 rounded-xl text-[7px] ${
      active
        ? 'bg-amber-400 text-[#1b1726]'
        : locked
          ? 'bg-white/5 text-white/30 cursor-not-allowed'
          : 'bg-white/10 text-white'
    }`;
  });

  const mod = RoomModules[state.currentRoom];
  if (mod && typeof mod.render === 'function') {
    mod.render($('roomContainer'));
  }
}

function openHatchModal() {
  if (state.hatched || hatchTimer) return;
  $('hatchModal').classList.remove('hidden');
  $('keepMemberBtn').classList.add('hidden');
  $('hatchStatus').textContent = "L'étagère tourne...";

  const targetIdx = Math.floor(Math.random() * MEMBERS.length);
  let currentIdx = 0;
  let steps = 0;
  const totalSteps = 20 + targetIdx;

  const renderShelf = (activeIdx) => {
    $('shelfGrid').innerHTML = MEMBERS.map((m, i) => `
      <div class="px-1 py-1.5 rounded-lg text-[6px] text-center border ${
        i === activeIdx
          ? 'bg-amber-400 text-[#1b1726] border-white scale-105'
          : 'bg-black/50 text-white/75 border-white/15'
      }">${m.name}</div>
    `).join('');
  };

  renderShelf(currentIdx);

  hatchTimer = setInterval(() => {
    steps++;
    if (steps >= totalSteps) {
      clearInterval(hatchTimer);
      hatchTimer = null;
      pendingMember = MEMBERS[targetIdx];
      renderShelf(targetIdx);
      $('hatchStatus').textContent = `C'est ${pendingMember.name} !`;
      $('keepMemberBtn').textContent = `GARDER ${pendingMember.name.toUpperCase()}`;
      $('keepMemberBtn').classList.remove('hidden');
      return;
    }
    currentIdx = (currentIdx + 1) % MEMBERS.length;
    renderShelf(currentIdx);
  }, 110);
}

function confirmHatchMember() {
  if (!pendingMember) return;
  state.hatched = true;
  state.memberId = pendingMember.id;
  state.lastMsg = `${pendingMember.name} a rejoint la Stay House !`;
  saveState();
  $('hatchModal').classList.add('hidden');
  renderAll(0);
}

function initCore() {
  $('startBtn').addEventListener('click', () => enterHouse('living'));
  $('homeBtn').addEventListener('click', () => showTitleScreen());
  $('keepMemberBtn').addEventListener('click', confirmHatchMember);

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => goToRoom(btn.dataset.room));
  });

  if (state.started) {
    enterHouse(state.currentRoom);
  } else {
    showTitleScreen();
  }
}

window.addEventListener('DOMContentLoaded', initCore);
