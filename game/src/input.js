// KITEFALL — mouse + keyboard input. Click a card then a lane, or drive
// everything from the keyboard: 1-6 cards, Q/W/E lanes, Space continue,
// R restart, M mute, H help, Esc menu.
export function attachInput(stage, actions) {
  stage.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const action = el.dataset.action;
    const index = el.dataset.index === '' || el.dataset.index === undefined ? null : Number(el.dataset.index);
    if (actions[action]) actions[action](index);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '6') actions.card(Number(key) - 1);
    else if (key === 'q') actions.lane(0);
    else if (key === 'w') actions.lane(1);
    else if (key === 'e') actions.lane(2);
    else if (key === 'arrowleft') { event.preventDefault(); actions.lane(0); }
    else if (key === 'arrowup') { event.preventDefault(); actions.lane(1); }
    else if (key === 'arrowright') { event.preventDefault(); actions.lane(2); }
    else if (key === ' ' || key === 'enter') { event.preventDefault(); actions.continue(); }
    else if (key === 'r') actions.restart();
    else if (key === 'm') actions.mute();
    else if (key === 'h') actions.howto();
    else if (key === 'escape') actions.menu();
  });
}

// Scale the fixed 1280x800 stage to fit any desktop window, letterboxed.
export function fitStage(stage) {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  stage.style.transform = `scale(${scale})`;
}
