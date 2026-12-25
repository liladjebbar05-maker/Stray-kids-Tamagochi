registerRoomModule('bath', {
  render(container) {
    const member = getSelectedMember();

    container.innerHTML = `
      <div class="h-full flex flex-col justify-end pb-14 px-2">
        <div class="rounded-2xl bg-[#181326]/90 border border-white/15 p-2.5">
          <div class="text-[8px] text-sky-200 mb-2">SALLE DE BAIN</div>
          <div class="grid grid-cols-2 gap-1.5" id="bathGrid"></div>
        </div>
      </div>
    `;

    const grid = document.getElementById('bathGrid');
    grid.innerHTML = SOAPS_BASE.map(soap => {
      const count = state.soapInv[soap.id] || 0;
      return `
        <div class="rounded-xl bg-black/55 border border-white/10 p-1.5 flex flex-col gap-1">
          <div class="flex items-center gap-1.5">
            <img src="${soap.img}" alt="${soap.name}" class="pixel-img w-9 h-9 rounded-lg object-contain bg-white/10 shrink-0" />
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
        const id = btn.dataset.wash;
        const soap = SOAPS_BASE.find(x => x.id === id);
        if (!soap || (state.soapInv[id] || 0) <= 0) {
          setMessage('Plus de savon en stock !');
          return;
        }
        state.soapInv[id] -= 1;
        modifyStats({ clean: soap.gain });
        setMessage(`${member ? member.name : 'Il'} est tout propre (+${soap.gain})`);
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
