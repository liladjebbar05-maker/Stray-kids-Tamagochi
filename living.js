const LIVING_EGG_HATCH_DURATION_MS = 24 * 60 * 60 * 1000;
let livingHatchInterval = null;

function formatCountdown(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map(n => String(n).padStart(2, '0')).join(':');
}

function getLivingEggRemainingMs() {
  if (!state.eggStartTime) {
    state.eggStartTime = Date.now();
    saveState();
  }
  return Math.max(0, LIVING_EGG_HATCH_DURATION_MS - (Date.now() - state.eggStartTime));
}

registerRoomModule('living', {
  render(container) {
    if (livingHatchInterval) {
      clearInterval(livingHatchInterval);
      livingHatchInterval = null;
    }

    const member = getSelectedMember();

    if (!state.hatched) {
      const remaining = getLivingEggRemainingMs();
      const ready = remaining <= 0;

      container.innerHTML = `
        <div class="h-full flex flex-col items-center justify-center gap-3 px-4 py-4">
          <img id="livingEgg" src="egg.png" alt="Œuf" class="egg-float pixel-img w-36 h-36 object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.45)]" />
          <div class="px-3.5 py-1.5 rounded-xl bg-black/75 border border-white/15 text-xs font-bold text-amber-100">
            ŒUF
          </div>
          <div id="eggCountdown" class="px-3.5 py-1.5 rounded-xl bg-black/70 border border-amber-300/35 text-xs font-bold text-amber-200">
            ${ready ? 'PRÊT !' : formatCountdown(remaining)}
          </div>
          <button
            id="livingHatchBtn"
            type="button"
            ${ready ? '' : 'disabled'}
            class="btn-pixel px-5 py-2.5 rounded-xl text-xs font-bold ${
              ready
                ? 'bg-amber-400 text-[#1b1726]'
                : 'bg-black/60 text-white/50 border border-white/15 cursor-not-allowed'
            }"
          >
            ÉCLORE
          </button>
        </div>
      `;

      const egg = document.getElementById('livingEgg');
      if (egg) {
        egg.addEventListener('error', () => {
          egg.outerHTML = '<div class="egg-float text-8xl">🥚</div>';
        }, { once: true });
      }

      const hatchBtn = document.getElementById('livingHatchBtn');
      hatchBtn.addEventListener('click', () => {
        if (getLivingEggRemainingMs() > 0) return;
        openHatchModal();
      });

      if (!ready) {
        livingHatchInterval = setInterval(() => {
          const left = getLivingEggRemainingMs();
          const countdownEl = document.getElementById('eggCountdown');
          const btnEl = document.getElementById('livingHatchBtn');
          if (!countdownEl || !btnEl) {
            clearInterval(livingHatchInterval);
            livingHatchInterval = null;
            return;
          }
          if (left <= 0) {
            countdownEl.textContent = 'PRÊT !';
            btnEl.disabled = false;
            btnEl.className = 'btn-pixel px-5 py-2.5 rounded-xl text-xs font-bold bg-amber-400 text-[#1b1726]';
            clearInterval(livingHatchInterval);
            livingHatchInterval = null;
          } else {
            countdownEl.textContent = formatCountdown(left);
          }
        }, 1000);
      }
      return;
    }

    container.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center gap-3 px-4 py-4">
        <img src="${member.img}" alt="${member.name}" class="egg-float pixel-img w-36 h-36 object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.5)]" />
        <div class="px-4 py-2 rounded-xl bg-black/75 border border-amber-300/40 text-xs font-bold text-amber-200">
          ${member.name.toUpperCase()}
        </div>
        <button id="petBtn" type="button" class="btn-pixel px-4 py-2.5 rounded-xl bg-pink-400 text-[#1b1726] text-xs font-bold">
          CÂLIN (+5 BONHEUR)
        </button>
      </div>
    `;

    document.getElementById('petBtn').addEventListener('click', () => {
      modifyStats({ happy: 5 });
      setMessage(`${member.name} apprécie ton câlin !`);
    });
  }
});
