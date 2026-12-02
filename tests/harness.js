// Minimale testomgeving voor in de browser.
const tests = [];

export function test(name, fn) { tests.push({ name, fn }); }

export function assert(cond, msg = 'verwachting niet waar') {
  if (!cond) throw new Error(msg);
}

export function assertEqual(actual, expected, msg) {
  const a = JSON.stringify(actual), e = JSON.stringify(expected);
  if (a !== e) throw new Error(`${msg ? msg + ': ' : ''}verwacht ${e}, kreeg ${a}`);
}

export async function run() {
  const out = document.getElementById('out');
  const failures = [];
  for (const t of tests) {
    try { await t.fn(); }
    catch (err) { failures.push({ name: t.name, err }); console.error(t.name, err); }
  }
  if (failures.length === 0 && tests.length > 0) {
    out.innerHTML = `<h1 class="ok">ALLE TESTS GESLAAGD (${tests.length})</h1>`;
  } else {
    out.innerHTML = `<h1 class="bad">MISLUKT (${failures.length} van ${tests.length})</h1><ul>` +
      failures.map(f => `<li><b>${f.name}</b>: ${String(f.err && f.err.message || f.err)}</li>`).join('') + '</ul>';
  }
  document.title = failures.length ? 'MISLUKT' : 'GESLAAGD';
}
