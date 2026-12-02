'use strict';

(() => {
  const lab = document.querySelector('[data-reaction-lab]');
  if (!lab) return;

  const pad = lab.querySelector('[data-pad]');
  const stats = lab.querySelector('[data-stats]');
  const label = lab.querySelector('[data-label]');
  const mode = lab.querySelector('[data-mode]');
  const signal = lab.querySelector('[data-signal]');
  const step = lab.querySelector('[data-step]');
  const last = lab.querySelector('[data-last]');
  const best = lab.querySelector('[data-best]');
  const status = lab.querySelector('[data-status]');

  const recordKey = 'noahchyi.reaction.best.v1';
  const format = ms => ms + ' ms';
  let record = 0;
  try {
    const stored = Number(localStorage.getItem(recordKey));
    if (Number.isSafeInteger(stored) && stored > 0) record = stored;
  } catch {
    // A browser can block storage. The game still works for this visit.
  }

  let phase = 'idle';
  let timer;
  let startedAt;

  function render(next, state, icon, title, hint, announcement = title) {
    phase = next;
    pad.dataset.phase = next;
    mode.textContent = state;
    signal.textContent = icon;
    label.textContent = title;
    step.textContent = hint;
    status.textContent = announcement;
  }

  function start() {
    render('waiting', 'HOLD', '···', 'Wait for the signal', 'Too early cancels the round');
    timer = setTimeout(() => {
      timer = undefined;
      if (document.hidden) {
        cancel();
        return;
      }
      render('ready', 'GO', '↯', 'Tap now!', 'Click, tap, or press your activation key');
      startedAt = performance.now();
    }, 1300 + Math.floor(Math.random() * 2400));
  }

  function cancel() {
    clearTimeout(timer);
    timer = undefined;
    render('idle', 'RESET', '◎', 'Start a new round', 'The last round was cancelled');
  }

  pad.addEventListener('click', () => {
    if (phase === 'waiting') {
      clearTimeout(timer);
      timer = undefined;
      render('early', 'FALSE START', '×', 'Too soon!', 'Tap to try again');
      return;
    }
    if (phase !== 'ready') {
      start();
      return;
    }

    const time = Math.max(1, Math.round(performance.now() - startedAt));
    last.textContent = format(time);
    const isBest = !record || time < record;
    if (isBest) {
      record = time;
      best.textContent = format(record);
      try {
        localStorage.setItem(recordKey, String(record));
      } catch {
        // Keep the best score in memory when persistent storage is unavailable.
      }
    }
    render(
      'done',
      isBest ? 'NEW BEST' : 'ROUND COMPLETE',
      '✓',
      format(time),
      'Tap to play again',
      format(time) + (isBest ? '. New personal best.' : '. Round complete.') + ' Tap to play again.'
    );
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && (phase === 'waiting' || phase === 'ready')) cancel();
  });
  function ignoreHeldKey(event) {
    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
  }
  pad.addEventListener('keydown', ignoreHeldKey);

  if (record) best.textContent = format(record);
  pad.hidden = false;
  stats.hidden = false;
})();
