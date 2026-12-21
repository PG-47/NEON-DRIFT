const HEX_POOL = ['1C', '55', '7A', 'BD', 'E9', 'FF'];

export function createHackingUI(elements, onSuccess, onFail) {
  let active = false;
  let targetSeq = [];
  let progress = 0;
  let timeLeft = 18;
  let timerId = null;

  function randomHex() {
    return HEX_POOL[Math.floor(Math.random() * HEX_POOL.length)];
  }

  function stop() {
    active = false;
    clearInterval(timerId);
    timerId = null;
    elements.overlay.style.display = 'none';
  }

  function renderHeader() {
    const seqHtml = targetSeq
      .map((code, i) => `<span class="hack-code ${i < progress ? 'matched' : ''}">${code}</span>`)
      .join(' ');
    elements.target.innerHTML = seqHtml;
    elements.timer.textContent = `${timeLeft.toFixed(1)}s`;
  }

  function start() {
    active = true;
    progress = 0;
    timeLeft = 18;
    targetSeq = [randomHex(), randomHex(), randomHex()];

    // Build 4x4 grid guaranteed to contain our target codes
    const gridCodes = [];
    for (let i = 0; i < 16; i++) gridCodes.push(randomHex());
    targetSeq.forEach((code, i) => {
      const slot = Math.min(15, i * 4 + Math.floor(Math.random() * 4));
      gridCodes[slot] = code;
    });

    elements.grid.innerHTML = '';
    gridCodes.forEach((code) => {
      const btn = document.createElement('button');
      btn.className = 'hack-cell';
      btn.textContent = code;
      btn.addEventListener('click', () => {
        if (!active || btn.disabled) return;
        if (code === targetSeq[progress]) {
          btn.classList.add('hit');
          btn.disabled = true;
          progress++;
          renderHeader();
          if (progress >= targetSeq.length) {
            stop();
            onSuccess();
          }
        } else {
          btn.classList.add('miss');
          timeLeft = Math.max(0, timeLeft - 2.5);
          renderHeader();
          if (timeLeft <= 0) {
            stop();
            onFail();
          }
        }
      });
      elements.grid.appendChild(btn);
    });

    renderHeader();
    elements.overlay.style.display = 'flex';

    clearInterval(timerId);
    timerId = setInterval(() => {
      timeLeft -= 0.1;
      if (timeLeft <= 0) {
        stop();
        onFail();
      } else {
        elements.timer.textContent = `${timeLeft.toFixed(1)}s`;
      }
    }, 100);
  }

  elements.abortBtn.addEventListener('click', () => {
    stop();
    onFail('Jack-out aborted.');
  });

  return {
    start,
    stop,
    isActive: () => active
  };
}
