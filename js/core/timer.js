export function formatTime(sec) {
  const s = Math.max(0, Math.ceil(sec - 1e-9));
  const m = Math.floor(s / 60);
  return String(m).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

/** Aftelklok op basis van een klok (now), dus ongevoelig voor trage intervals. */
export function createCountdown({ seconds, now = () => performance.now(), onTick = () => {}, onDone = () => {}, onWarn = () => {}, warnAt = 60 }) {
  let total = seconds;
  let leftAtPause = seconds;
  let startedAt = null;
  let interval = null;
  let finished = false;
  let warned = false;

  const left = () => startedAt === null ? leftAtPause : Math.max(0, leftAtPause - (now() - startedAt) / 1000);

  function check() {
    const l = left();
    onTick(l);
    if (!warned && total > warnAt && l <= warnAt && l > 0) { warned = true; onWarn(l); }
    if (l <= 0 && !finished) {
      finished = true;
      leftAtPause = 0; startedAt = null;
      stopInterval();
      onDone();
    }
  }
  function stopInterval() { if (interval !== null) { clearInterval(interval); interval = null; } }

  return {
    start() {
      if (startedAt !== null || finished) return;
      startedAt = now();
      if (typeof setInterval === 'function') interval = setInterval(check, 250);
    },
    pause() {
      if (startedAt === null) return;
      leftAtPause = left(); startedAt = null; stopInterval();
    },
    reset(sec = total) {
      stopInterval(); total = sec; leftAtPause = sec; startedAt = null; finished = false; warned = false; onTick(sec);
    },
    running: () => startedAt !== null,
    finished: () => finished,
    left,
    total: () => total,
    _check: check,
  };
}
