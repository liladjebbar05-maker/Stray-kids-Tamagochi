registerRoomModule('living', {
  _interval: null,

  render(container) {
    const member = getSelectedMember();

    if (this._interval) {
      clearInterval(this._interval);
      this._interval = null;
    }

    if (!state.hatched) {
      container.innerHTML = `
        <div class="h-full flex flex-col items-center justify-center gap-3 pb-12">
          <img id="livingEgg" src="egg.png" alt="Œuf" class="egg-float pixel-img w-36 h-36 object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.45)]" />
          <div class="px-3 py-1.5 rounded-lg bg-black/70 text-[8px] text-amber-100">
            ŒUF AU SALON
          </div>
          <div id="eggCountdown" class="px-3 py-1.5 rounded-lg bg-black/75 border border-amber-300/30 text-[7px] text-amber-200">
            Calcul...
          </div>
          <button id="livingHatchBtn" class="btn-pixel px-4 py-2.5 rounded-xl bg-amber-400 text-[#1b1726] text-[8px] opacity-50">
            ÉCLORE (24H)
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
      const countdownEl = document.getElementById('eggCountdown');

      const syncCountdown = () => {
        if (state.hatched || !countdownEl || !hatchBtn) return;
        const rem = getEggRemainingMs();
        if (rem <= 0) {
          countdownEl.textContent = "L'œuf est prêt à éclore !";
          hatchBtn.textContent = 'ÉCLORE MAINTENANT';
          hatchBtn.classList.remove('opacity-50');
        } else {
          countdownEl.textContent = `Éclosion dans : ${formatDuration(rem)}`;
          hatchBtn.textContent = 'ÉCLORE (24H)';
          hatchBtn.classList.add('opacity-50');
        }
      };

      syncCountdown();
      this._interval = setInterval(syncCountdown, 1000);

      hatchBtn.addEventListener('click', () => openHatchModal());
      return;
    }

    container.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center gap-2.5 pb-12">
        <img src="${member.img}" alt="${member.name}" class="egg-float pixel-img w-36 h-36 object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.5)]" />
        <div class="px-3.5 py-2 rounded-xl bg-black/70 border border-amber-300/40 text-[9px] text-amber-200">
          ${member.name.toUpperCase()}
        </div>
        <button id="petBtn" class="btn-pixel px-4 py-2 rounded-xl bg-pink-400 text-[#1b1726] text-[7px]">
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
