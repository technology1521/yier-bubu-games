(() => {
  'use strict';

  // Keep copies of the site (including the offline ZIP) out of the public counters.
  const published = location.origin === 'https://technology1521.github.io' &&
    location.pathname.startsWith('/yier-bubu-games/');
  const namespace = 'yier-bubu-games-technology1521-v1';
  const prefix = 'yibu.park.clears.v1.';
  const ids = new Set(), wins = new Set(), totals = new Map();
  const visible = new Set(), waiting = new Set(), reading = new Set(), syncing = new Set();
  let notify, observer, timer;
  const reads = [];

  // One entry per game, independent from scores and other tabs' profile writes.
  function stored(id) {
    try { return localStorage.getItem(prefix + id); } catch { return null; }
  }
  function store(id, state) {
    try {
      localStorage.setItem(prefix + id, state);
      return true;
    } catch { return false; }
  }
  function publish(id, value) {
    // A slower read started before a win must not roll the result back.
    const old = totals.get(id)?.value;
    if (value < old) return;
    totals.set(id, { value, time: Date.now() });
    if (value !== old) notify();
  }

  async function request(action, id) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch('https://abacus.jasoncameron.dev/' + action + '/' + namespace + '/' + id, {
        cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer',
        signal: controller.signal, keepalive: action === 'hit'
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      if (action === 'info') {
        if (data.full_key !== 'K:' + namespace + ':' + id) throw new Error('Unexpected counter');
        if (data.exists === false) return 0;
        if (data.exists !== true) throw new Error('Invalid counter');
      }
      if (!Number.isSafeInteger(data.value) || data.value < (action === 'hit' ? 1 : 0)) {
        throw new Error('Invalid count');
      }
      return data.value;
    } finally { clearTimeout(timeout); }
  }

  // Confirm connectivity before writing. If the reply is lost, check the previous
  // value before retrying, since the public increment endpoint is not idempotent.
  async function send(id) {
    const state = stored(id);
    if (!state || state === 'sent') return;
    const [, previous, when] = state.split(':');
    if (when && Date.now() - Number(when) < 20000) return;
    const before = await request('info', id);
    if (state !== stored(id)) return;
    if (previous && before > Number(previous)) {
      store(id, 'sent');
      publish(id, before);
      return;
    }
    if (!store(id, 'sending:' + before + ':' + Date.now())) return;
    const value = await request('hit', id);
    store(id, 'sent');
    publish(id, value);
  }

  function sync(id) {
    if (!published || !navigator.onLine || syncing.has(id) || stored(id) === 'sent') return;
    syncing.add(id);
    const task = navigator.locks
      ? navigator.locks.request(prefix + id, () => send(id)) : send(id);
    task.catch(() => {
      // Preserve the local win for the next connection, tab focus or visit.
    }).finally(() => syncing.delete(id));
  }

  function win(id) {
    if (!ids.has(id)) return false;
    const first = !wins.has(id) && !stored(id);
    wins.add(id);
    if (first) store(id, 'pending');
    sync(id);
    if (!first) enqueue(id);
    notify();
    return first;
  }

  // Only read cards near the viewport. Pace requests to leave capacity for wins.
  function pump() {
    clearTimeout(timer);
    if (!waiting.size || reading.size >= 4 || !navigator.onLine) return;
    const now = Date.now();
    while (reads.length && now - reads[0] >= 10000) reads.shift();
    if (reads.length >= 24) {
      timer = setTimeout(pump, reads[0] + 10000 - now);
      return;
    }
    const id = waiting.values().next().value;
    waiting.delete(id);
    reading.add(id);
    reads.push(now);
    request('info', id).then(n => publish(id, n)).catch(() => {
      // Unknown counts stay blank. A failed request is never a zero.
    }).finally(() => { reading.delete(id); pump(); });
    pump();
  }
  function enqueue(id) {
    if (!published || !ids.has(id) || reading.has(id)) return;
    const cached = totals.get(id);
    if (cached && Date.now() - cached.time < 60000) return;
    waiting.add(id);
    pump();
  }
  function watch(cards) {
    if (!published) return;
    observer?.disconnect();
    visible.clear();
    waiting.clear();
    for (const card of cards) {
      if (observer) observer.observe(card);
      else { visible.add(card.dataset.id); enqueue(card.dataset.id); }
    }
  }
  function refresh() {
    for (const id of wins) sync(id);
    for (const id of visible) enqueue(id);
  }
  function init(games, onChange) {
    notify = onChange;
    for (const id of games) {
      ids.add(id);
      if (stored(id)) wins.add(id);
    }
    window.addEventListener('storage', e => {
      if (e.key === null) { wins.clear(); notify(); return; }
      if (!e.key.startsWith(prefix)) return;
      const id = e.key.slice(prefix.length);
      if (!ids.has(id)) return;
      if (e.newValue) wins.add(id);
      else wins.delete(id);
      if (e.newValue === 'sent') { totals.delete(id); enqueue(id); }
      notify();
    });
    if (!published) return;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const id = entry.target.dataset.id;
          if (entry.isIntersecting) { visible.add(id); enqueue(id); }
          else { visible.delete(id); waiting.delete(id); }
        }
      }, { rootMargin: '100px' });
    }
    window.addEventListener('online', refresh);
    window.addEventListener('focus', refresh);
    refresh();
  }

  window.ParkClears = {
    init, win, watch,
    has: id => wins.has(id),
    count: id => totals.get(id)?.value ?? null
  };
})();
