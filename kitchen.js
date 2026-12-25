registerRoomModule('kitchen', {
  render(container) {
    const member = getSelectedMember();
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
      <div class="h-full flex flex-col justify-end pb-14 px-2">
        <div class="rounded-2xl bg-[#181326]/90 border border-white/15 p-2.5 max-h-[340px] overflow-y-auto">
          <div class="text-[8px] text-amber-200 mb-2 flex justify-between">
            <span>CUISINE</span>
            <span>${member ? 'FAV: ' + member.foodName.toUpperCase() : ''}</span>
          </div>
          <div class="grid grid-cols-2 gap-1.5" id="kitchenGrid"></div>
        </div>
      </div>
    `;

    const grid = document.getElementById('kitchenGrid');
    grid.innerHTML = items.map(item => {
      const count = state.foodInv[item.id] || 0;
      return `
        <div class="rounded-xl bg-black/55 border border-white/10 p-1.5 flex flex-col gap-1">
          <div class="flex items-center gap-1.5">
            <img src="${item.img}" alt="${item.name}" class="pixel-img w-9 h-9 rounded-lg object-cover bg-white/10 shrink-0" />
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
        const id = btn.dataset.feed;
        const item = items.find(x => x.id === id);
        if (!item || (state.foodInv[id] || 0) <= 0) {
          setMessage('Plus de stock, achète-en un !');
          return;
        }
        state.foodInv[id] -= 1;
        modifyStats({ hunger: item.gain });
        setMessage(`${member ? member.name : 'Il'} a mangé : ${item.name} (+${item.gain})`);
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
