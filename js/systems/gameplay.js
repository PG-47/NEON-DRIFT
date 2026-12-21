export function createGameplayState() {
  return {
    credits: 250,
    inventory: ['Basic Cyberdeck v1.0', 'Unit 404 Keycard'],
    missions: [
      {
        id: 'lost_memory',
        title: 'THE LOST MEMORY',
        desc: 'Hack the cyan terminal near Main Strip to pull the encrypted chip.',
        reward: 450,
        itemReward: 'Encrypted Memory Chip',
        done: false
      },
      {
        id: 'afterglow_drop',
        title: 'AFTERGLOW DROP',
        desc: 'Step inside Afterglow Bar to scout the lounge.',
        reward: 200,
        itemReward: 'Afterglow VIP Pass',
        done: false
      },
      {
        id: 'skyline_recon',
        title: 'SKYLINE RECON',
        desc: 'Fly the SKY-VIPER above 40M altitude to scan Sector 04.',
        reward: 350,
        itemReward: 'Sector 04 Drone Log',
        done: false
      }
    ]
  };
}

export function completeMission(state, id, onComplete) {
  const m = state.missions.find((x) => x.id === id);
  if (!m || m.done) return false;
  m.done = true;
  state.credits += m.reward;
  if (m.itemReward && !state.inventory.includes(m.itemReward)) {
    state.inventory.push(m.itemReward);
  }
  if (onComplete) onComplete(m);
  return true;
}

export function renderGameplayPanel(state, containerEl) {
  const activeHtml = state.missions
    .map(
      (m) => `
      <div class="mission-item ${m.done ? 'done' : ''}">
        <div class="m-title">${m.done ? '[DONE]' : '[ACTIVE]'} ${m.title} <span>+₵${m.reward}</span></div>
        <div class="m-desc">${m.desc}</div>
      </div>`
    )
    .join('');

  const invHtml = state.inventory.map((item) => `<span class="inv-chip">${item}</span>`).join('');

  containerEl.innerHTML = `
    <div class="panel-section">
      <div class="panel-heading">CONTRACTS</div>
      ${activeHtml}
    </div>
    <div class="panel-section">
      <div class="panel-heading">INVENTORY</div>
      <div class="inv-list">${invHtml}</div>
    </div>
  `;
}
