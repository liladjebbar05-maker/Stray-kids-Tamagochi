registerRoomModule('bedroom', {
  render(container) {
    const member = getSelectedMember();
    const hour = new Date().getHours();
    const isNightHour = hour >= 21 || hour < 6;
    const sleeping = Boolean(state.isNight);

    container.innerHTML = `
      <style>
        @keyframes zzzFloat {
          0% { transform: translate(0, 6px) scale(0.85); opacity: 0; }
          40% { opacity: 1; }
          100% { transform: translate(12px, -18px) scale(1.1); opacity: 0; }
        }
        .zzz-anim { animation: zzzFloat 2.2s ease-in-out infinite; }
      </style>
      <div class="h-full flex flex-col justify-between pb-16 px-3 relative">
        <div class="flex items-center justify-between pt-1 z-20">
          <div class="px-2.5 py-1.5 rounded-xl bg-black/70 border border-white/15 text-[6px] text-indigo-200">
            ${isNightHour ? '21H+ : FATIGUE AUTO' : 'HEURE : ' + String(hour).padStart(2, '0') + 'H'}
          </div>
          <button id="lampBtn" title="Allumer / Éteindre la lampe" class="btn-pixel px-3 py-1.5 rounded-xl ${sleeping ? 'bg-amber-300 text-[#1b1726]' : 'bg-indigo-500 text-white'} text-[7px]">
            ${sleeping ? '💡 LAMPE ON' : '🕯️ LAMPE OFF'}
          </button>
        </div>

        <div class="flex-1 relative flex items-end justify-center pb-4">
          <div id="bedZone" class="relative w-56 h-44 rounded-t-[28px] rounded-b-2xl border-2 border-amber-200/25 bg-gradient-to-b from-black/25 via-black/35 to-[#2a1d3b]/90 shadow-[inset_0_8px_24px_rgba(0,0,0,0.45)] flex items-end justify-center overflow-hidden">
            <div id="bedCharacter" class="transition-all duration-700 ease-in-out flex flex-col items-center ${
              sleeping
                ? 'translate-y-7 scale-90 brightness-75'
                : 'translate-y-0 scale-100'
            }">
              ${sleeping ? '<div class="zzz-anim text-[9px] text-indigo-100 drop-shadow">Zzz</div>' : ''}
              ${member ? `<img src="${member.img}" alt="${member.name}" class="pixel-img w-28 h-28 object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.6)]" />` : ''}
            </div>

            <div id="duvetLayer" class="absolute inset-x-0 bottom-0 transition-all duration-700 ease-in-out pointer-events-none ${
              sleeping ? 'h-20 opacity-100' : 'h-0 opacity-0'
            }" style="background: linear-gradient(180deg, rgba(167,139,250,0.78) 0%, rgba(109,40,217,0.94) 100%); border-top: 3px solid rgba(255,255,255,0.35); box-shadow: inset 0 6px 14px rgba(255,255,255,0.18);">
              <div class="w-full h-full flex items-center justify-center text-[6px] text-white/80 tracking-widest">
                COUETTE
              </div>
            </div>
          </div>
        </div>

        <div class="rounded-2xl bg-[#181326]/90 border border-white/15 p-2.5 w-full flex items-center justify-between gap-2 z-20">
          <div class="text-[6px] text-indigo-200 leading-relaxed">
            ${sleeping ? `${member ? member.name : 'Membre'} dort sous la couette` : 'Clique sur la lampe pour aller au lit'}
          </div>
          <button id="napBtn" class="btn-pixel px-3 py-2 rounded-xl bg-amber-300 text-[#1b1726] text-[6px] shrink-0">
            DORMIR +20E
          </button>
        </div>
      </div>
    `;

    const toggleLamp = () => {
      state.isNight = !state.isNight;
      saveState();
      setBackground('bedroom', 0);
      setMessage(
        state.isNight
          ? `Lumière éteinte : ${member ? member.name : 'le membre'} glisse sous la couette.`
          : `Lumière allumée : ${member ? member.name : 'le membre'} se réveille !`
      );
      this.render(container);
    };

    document.getElementById('lampBtn').addEventListener('click', toggleLamp);
    document.getElementById('bedZone').addEventListener('click', () => {
      if (!state.isNight) toggleLamp();
    });

    document.getElementById('napBtn').addEventListener('click', () => {
      modifyStats({ energy: 20 });
      setMessage(`${member ? member.name : 'Il'} a bien dormi (+20 énergie) !`);
    });
  }
});
