registerRoomModule('kitchen', {
  render(container) {
    const member = getSelectedMember();
    const seated = Boolean(state.atTable);
    const sigItem = member ? {
      id: 'signature',
      name: member.foodName,
      img: member.food,
      gain: 20,
      price: 10,
      cat: 'Signature'
    } : null;

    const items = sigItem ? [...FOODS_BASE, sigItem] : [...FOODS_BASE];

    container.innerHTML = `
      <div class="h-full flex flex-col justify-between pb-14 px-2 gap-2">
        <div id="tableZone" class="relative flex-1 min-h-[165px] rounded-2xl border border-amber-200/20 bg-black/20 flex flex-col items-center justify-end overflow-hidden cursor-pointer">
          <div class="absolute top-2 left-2 px-2 py-1 rounded-lg bg-black/70 text-[6px] text-amber-200">
            ${seated ? 'ASSIS À TABLE' : 'CLIQUE SUR LA TABLE POUR ASSEOIR'}
          </div>

          <div class="w-32 h-16 rounded-t-xl bg-[#5c3a28]/85 border-2 border-[#2b170e] translate-y-6 transition-transform duration-300 ${seated ? 'scale-100' : 'scale-95 opacity-60'}"></div>

          <div class="relative z-10 transition-all duration-300 ${seated ? 'translate-y-4 scale-95' : 'translate-y-1'}">
            ${member
              ? `<img src="${member.img}" alt="${member.name}" class="pixel-img w-28 h-28 object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.55)]" style="${seated ? 'clip-path: inset(0 0 18% 0);' : ''}" />`
              : ''
            }
          </div>

          <div class="relative z-20 w-full h-12 bg-gradient-to-b from-[#9c6644] to-[#6f452b] border-t-4 border-[#ddb892] shadow-[0_-4px_14px_rgba(0,0,0,0.45)] flex items-center justify-center gap-2 px-3">
            <span class="text-[6px] text-[#fff7e6]">
              ${seated ? 'TABLE PRÊTE — CHOISIS UN PLAT' : 'TABLE FERMÉE'}
            </span>
          </div>
        </div>

        <div class="rounded-2xl bg-[#181326]/92 border border-white/15 p-2.5 max-h-[225px] overflow-y-auto">
          <div class="text-[7px] text-amber-200 mb-2 flex justify-between">
            <span>CUISINE</span>
            <span>${member ? 'FAV: ' + member.foodName.toUpperCase() : ''}</span>
          </div>
          <div class="grid grid-cols-2 gap-1.5" id="kitchenGrid"></div>
        </div>
      </div>
    `;

    document.getElementById('tableZone').addEventListener('click', () => {
      state.atTable = !state.atTable;
      saveState();
      setMessage(
        state.atTable
          ? `${member ? member.name : 'Le membre'} s'assoit sur la chaise devant la table.`
          : `${member ? member.name : 'Le membre'} quitte la table.`
      );
      this.render(container);
    });

    const grid = document.getElementById('kitchenGrid');
    grid.innerHTML = items.map(item => {
      const count = state.foodInv[item.id] || 0;
      return `
        <div class="rounded-xl bg-black/55 border border-white/10 p-1.5 flex flex-col gap-1">
          <div class="flex items-center gap-1.5">
            <img src="${item.img}" alt="${item.name}" class="pixel-img w-8 h-8 rounded-lg object-cover bg-white/10 shrink-0" />
            <div class="min-w-0">
              <div class="text-[6px] text-amber-100 truncate">${item.name}</div>
              <div class="text-[5px] text-emerald-300">+${item.gain} FAIM · ${item.price}P</div>
              <div class="text-[5px] text-white/70">Stock: ${count}</div>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-1">
            <button data-feed="${item.id}" class="btn-pixel py-1 rounded-lg bg-emerald-400 text-[#1b1726] text-[5px] ${count <= 0 ? 'opacity-40' : ''}">
              DONNER
            </button>
            <button data-buy-food="${item.id}" class="btn-pixel py-1 rounded-lg bg-amber-300 text-[#1b1726] text-[5px]">
              ACHETER
            </button>
          </div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('[data-feed]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!state.atTable) {
          state.atTable = true;
          saveState();
        }
        const id = btn.dataset.feed;
        const item = items.find(x => x.id === id);
        if (!item || (state.foodInv[id] || 0) <= 0) {
          setMessage('Plus de stock, achète-en un !');
          return;
        }
        state.foodInv[id] -= 1;
        modifyStats({ hunger: item.gain });
        setMessage(`${member ? member.name : 'Il'} mange à table : ${item.name} (+${item.gain})`);
        this.render(container);
      });
    });

    grid.querySelectorAll('[data-buy-food]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.buyFood;
        const item = items.find(x => x.id === id);
        if (!item) return;
        if (state.coins < item.price) {
          setMessage('Pas assez de pièces !');
          return;
        }
        addCoins(-item.price);
        state.foodInv[id] = (state.foodInv[id] || 0) + 1;
        setMessage(`Acheté : ${item.name} (-${item.price}P)`);
        this.render(container);
      });
    });
  }
});
