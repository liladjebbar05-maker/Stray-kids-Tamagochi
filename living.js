registerRoomModule('living', {
  render(container) {
    const member = getSelectedMember();

    if (!state.hatched) {
      container.innerHTML = `
        <div class="h-full flex flex-col items-center justify-center gap-3 pb-12">
          <img id="livingEgg" src="egg.png" alt="Œuf" class="egg-float pixel-img w-36 h-36 object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.45)]" />
          <div class="px-3 py-1.5 rounded-lg bg-black/70 text-[8px] text-amber-100">
            ŒUF AU SALON
          </div>
          <button id="livingHatchBtn" class="btn-pixel px-4 py-2.5 rounded-xl bg-amber-400 text-[#1b1726] text-[8px]">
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
      document.getElementById('livingHatchBtn').addEventListener('click', openHatchModal);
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
