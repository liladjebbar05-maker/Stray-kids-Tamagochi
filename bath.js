registerRoomModule('bath', {
  render(container) {
    const member = getSelectedMember();
    const inTub = Boolean(state.inTub);

    container.innerHTML = `
      <style>
        @keyframes bubbleRise {
          0% { transform: translateY(12px) scale(0.7); opacity: 0; }
          35% { opacity: 0.9; }
          100% { transform: translateY(-38px) scale(1.15); opacity: 0; }
        }
        .bubble-dot {
          position: absolute;
          border-radius: 9999px;
          background: rgba(255,255,255,0.65);
          border: 1px solid rgba(186,230,253,0.9);
          animation: bubbleRise 2.4s ease-in infinite;
        }
      </style>
      <div class="h-full flex flex-col justify-between pb-14 px-2 gap-2">
        <div id="tubZone" class="relative flex-1 min-h-[170px] rounded-2xl border border-cyan-200/25 bg-black/20 flex flex-col items-center justify-end overflow-hidden cursor-pointer">
          <div class="absolute top-2 left-2 px-2 py-1 rounded-lg bg-black/70 text-[6px] text-cyan-200 z-30">
            ${inTub ? 'DANS LA BAIGNOIRE' : 'CLIQUE SUR LA BAIGNOIRE'}
          </div>

          <div class="relative z-10 transition-all duration-500 ${inTub ? 'translate-y-8 scale-95' : 'translate-y-1'}">
            ${member
              ? `<img src="${member.img}" alt="${member.name}" class="pixel-img w-28 h-28 object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.5)]" style="${inTub ? 'clip-path: inset(0 0 38% 0);' : ''}" />`
              : ''
            }
          </div>

          <div class="relative z-20 w-full h-16 rounded-t-2xl border-t-4 border-white/80 bg-gradient-to-b from-cyan-300/65 to-sky-500/85 backdrop-blur-[1px] overflow-hidden flex items-center justify-center">
            ${inTub ? `
              <span class="bubble-dot w-3 h-3 left-[18%]" style="animation-delay:0s"></span>
              <span class="bubble-dot w-2.5 h-2.5 left-[34%]" style="animation-delay:0.6s"></span>
              <span class="bubble-dot w-3.5 h-3.5 left-[52%]" style="animation-delay:1.1s"></span>
              <span class="bubble-dot w-2.5 h-2.5 left-[70%]" style="animation-delay:0.3s"></span>
              <span class="bubble-dot w-3 h-3 left-[84%]" style="animation-delay:1.5s"></span>
            ` : ''}
            <span class="relative z-30 text-[6px] text-white drop-shadow">
              ${inTub ? 'BAIN CHAUD — UTILISE UN SAVON' : 'BAIGNOIRE VIDE'}
            </span>
          </div>
        </div>

        <div class="rounded-2xl bg-[#181326]/92 border border-white/15 p-2.5">
          <div class="text-[7px] text-sky-200 mb-2">SAVONS</div>
          <div class="grid grid-cols-2 gap-1.5" id="bathGrid"></div>
        </div>
      </div>
    `;

    document.getElementById('tubZone').addEventListener('click', () => {
      state.inTub = !state.inTub;
      saveState();
      setMessage(
        state.inTub
          ? `${member ? member.name : 'Le membre'} entre dans la baignoire avec des bulles !`
          : `${member ? member.name : 'Le membre'} sort de la baignoire.`
      );
      this.render(container);
    });

    const grid = document.getElementById('bathGrid');
    grid.innerHTML = SOAPS_BASE.map(soap => {
      const count = state.soapInv[soap.id] || 0;
      return `
        <div class="rounded-xl bg-black/55 border border-white/10 p-1.5 flex flex-col gap-1">
          <div class="flex items-center gap-1.5">
            <img src="${soap.img}" alt="${soap.name}" class="pixel-img w-8 h-8 rounded-lg object-contain bg-white/10 shrink-0" />
            <div class="min-w-0">
              <div class="text-[6px] text-sky-100 truncate">${soap.name}</div>
              <div class="text-[5px] text-cyan-300">+${soap.gain} PROPRE · ${soap.price}P</div>
              <div class="text-[5px] text-white/70">Stock: ${count}</div>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-1">
            <button data-wash="${soap.id}" class="btn-pixel py-1 rounded-lg bg-cyan-400 text-[#1b1726] text-[5px] ${count <= 0 ? 'opacity-40' : ''}">
              LAVER
            </button>
            <button data-buy-soap="${soap.id}" class="btn-pixel py-1 rounded-lg bg-amber-300 text-[#1b1726] text-[5px]">
              ACHETER
            </button>
          </div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('[data-wash]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!state.inTub) {
          state.inTub = true;
          saveState();
        }
        const id = btn.dataset.wash;
        const soap = SOAPS_BASE.find(x => x.id === id);
        if (!soap || (state.soapInv[id] || 0) <= 0) {
          setMessage('Plus de savon en stock !');
          return;
        }
        state.soapInv[id] -= 1;
        modifyStats({ clean: soap.gain });
        setMessage(`${member ? member.name : 'Il'} est lavé dans le bain (+${soap.gain}) !`);
        this.render(container);
      });
    });

    grid.querySelectorAll('[data-buy-soap]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.buySoap;
        const soap = SOAPS_BASE.find(x => x.id === id);
        if (!soap) return;
        if (state.coins < soap.price) {
          setMessage('Pas assez de pièces !');
          return;
        }
        addCoins(-soap.price);
        state.soapInv[id] = (state.soapInv[id] || 0) + 1;
        setMessage(`Savon acheté : ${soap.name}`);
        this.render(container);
      });
    });
  }
});
