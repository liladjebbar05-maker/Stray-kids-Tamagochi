registerRoomModule('games', {
  render(container) {
    container.innerHTML = `
      <div class="h-full flex flex-col justify-end pb-14 px-2">
        <div class="rounded-2xl bg-[#181326]/90 border border-white/15 p-2.5 flex flex-col gap-2">
          <div class="text-[8px] text-fuchsia-200">MINI-JEUX</div>
          <div class="grid grid-cols-2 gap-1.5">
            <button data-game="rhythm" class="btn-pixel py-2.5 px-1.5 rounded-xl bg-fuchsia-500 text-white text-[6px]">
              1. RYTHME
            </button>
            <button data-game="hearts" class="btn-pixel py-2.5 px-1.5 rounded-xl bg-pink-500 text-white text-[6px]">
              2. ATTRAPE-CŒURS
            </button>
            <button data-game="memory" class="btn-pixel py-2.5 px-1.5 rounded-xl bg-violet-500 text-white text-[6px]">
              3. MEMORY STAY
            </button>
            <button data-game="rps" class="btn-pixel py-2.5 px-1.5 rounded-xl bg-amber-400 text-[#1b1726] text-[6px]">
              4. PFC DUEL
            </button>
          </div>
          <div id="gameArena" class="rounded-xl bg-black/60 border border-white/10 p-2.5 min-h-[120px] flex flex-col items-center justify-center gap-2 text-center">
            <div class="text-[7px] text-white/75">Choisis un mini-jeu pour gagner des pièces !</div>
          </div>
        </div>
      </div>
    `;

    const arena = document.getElementById('gameArena');

    const reward = (coins, happy, label) => {
      addCoins(coins);
      modifyStats({ happy });
      setMessage(`${label} : +${coins}P, +${happy} bonheur !`);
    };

    const startRhythm = () => {
      let hits = 0;
      let rounds = 0;
      arena.innerHTML = `
        <div class="text-[7px] text-fuchsia-200">TAP NOTES (5 essais)</div>
        <button id="tapBtn" class="btn-pixel px-5 py-3 rounded-xl bg-amber-300 text-[#1b1726] text-[8px]">TAP !</button>
        <div id="tapInfo" class="text-[6px] text-white/80">Touches : 0/5</div>
      `;
      document.getElementById('tapBtn').addEventListener('click', () => {
        rounds++;
        hits++;
        document.getElementById('tapInfo').textContent = `Touches : ${hits}/5`;
        if (rounds >= 5) {
          reward(6, 8, 'Rythme terminé');
          arena.innerHTML = `<div class="text-[7px] text-emerald-300">Bravo ! +6P & +8 bonheur</div>`;
        }
      });
    };

    const startHearts = () => {
      let caught = 0;
      arena.innerHTML = `
        <div class="text-[7px] text-pink-200">ATTRAPE 4 CŒURS</div>
        <div class="flex gap-2">
          ${[0, 1, 2, 3].map(i => `<button data-h="${i}" class="btn-pixel px-2.5 py-2 rounded-lg bg-rose-400 text-[#1b1726] text-[8px]">♥</button>`).join('')}
        </div>
      `;
      arena.querySelectorAll('[data-h]').forEach(b => {
        b.addEventListener('click', () => {
          b.disabled = true;
          b.classList.add('opacity-30');
          caught++;
          if (caught === 4) {
            reward(5, 7, 'Cœurs attrapés');
            arena.innerHTML = `<div class="text-[7px] text-emerald-300">Tous attrapés ! +5P & +7 bonheur</div>`;
          }
        }, { once: true });
      });
    };

    const startMemory = () => {
      const icons = ['★', '♥', '★', '♥'];
      let first = null;
      let matched = 0;
      arena.innerHTML = `
        <div class="grid grid-cols-4 gap-1.5 w-full">
          ${icons.map((ic, idx) => `<button data-m="${idx}" data-v="${ic}" class="btn-pixel py-3 rounded-lg bg-indigo-500 text-white text-[8px]">?</button>`).join('')}
        </div>
      `;
      arena.querySelectorAll('[data-m]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (btn.textContent !== '?') return;
          btn.textContent = btn.dataset.v;
          if (!first) {
            first = btn;
          } else if (first.dataset.v === btn.dataset.v) {
            matched += 2;
            first = null;
            if (matched === icons.length) {
              reward(7, 10, 'Memory réussi');
              arena.innerHTML = `<div class="text-[7px] text-emerald-300">Memory validé ! +7P & +10 bonheur</div>`;
            }
          } else {
            const prev = first;
            first = null;
            setTimeout(() => {
              prev.textContent = '?';
              btn.textContent = '?';
            }, 350);
          }
        });
      });
    };

    const startRps = () => {
      const choices = ['PIERRE', 'FEUILLE', 'CISEAUX'];
      arena.innerHTML = `
        <div class="text-[7px] text-amber-200">PIERRE - FEUILLE - CISEAUX</div>
        <div class="flex gap-1.5">
          ${choices.map(c => `<button data-rps="${c}" class="btn-pixel px-2 py-2 rounded-lg bg-amber-300 text-[#1b1726] text-[6px]">${c}</button>`).join('')}
        </div>
        <div id="rpsRes" class="text-[6px] text-white/85"></div>
      `;
      arena.querySelectorAll('[data-rps]').forEach(btn => {
        btn.addEventListener('click', () => {
          const p = btn.dataset.rps;
          const bot = choices[Math.floor(Math.random() * choices.length)];
          const win = (p === 'PIERRE' && bot === 'CISEAUX') ||
                      (p === 'FEUILLE' && bot === 'PIERRE') ||
                      (p === 'CISEAUX' && bot === 'FEUILLE');
          if (win) {
            reward(6, 8, 'Victoire PFC');
            document.getElementById('rpsRes').textContent = `${p} bat ${bot} ! +6P`;
          } else if (p === bot) {
            document.getElementById('rpsRes').textContent = `Égalité (${bot}).`;
          } else {
            document.getElementById('rpsRes').textContent = `${bot} bat ${p}...`;
          }
        });
      });
    };

    container.querySelectorAll('[data-game]').forEach(btn => {
      btn.addEventListener('click', () => {
        const g = btn.dataset.game;
        if (g === 'rhythm') startRhythm();
        if (g === 'hearts') startHearts();
        if (g === 'memory') startMemory();
        if (g === 'rps') startRps();
      });
    });
  }
});
