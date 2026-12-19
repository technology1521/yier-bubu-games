(() => {
  'use strict';

  // The public router only receives an opaque channel name and ciphertext.
  // Each socket has a fresh ID. Replies to an old page cannot enter a new game.
  const endpoint = 'wss://router.metapage.io/';
  const utf8 = new TextEncoder(), decoder = new TextDecoder();
  const encode = bytes => btoa(String.fromCharCode(...bytes));
  const decode = str => Uint8Array.from(atob(str), c => c.charCodeAt(0));

  window.openParkRelay = function (room, address, receive, opened, lost) {
    const id = window.ParkDuel.token();
    let socket, key, scope, done = false, seq = 0;
    let sending = Promise.resolve(), reading = Promise.resolve();
    const relay = {
      id,
      get open() { return !done && socket?.readyState === WebSocket.OPEN; },
      send(to, data) {
        if (!relay.open) return false;
        const plain = utf8.encode(JSON.stringify({from:id, to, seq:++seq, data}));
        sending = sending.then(async () => {
          const iv = crypto.getRandomValues(new Uint8Array(12));
          const cipher = await crypto.subtle.encrypt({name:'AES-GCM', iv, additionalData:scope}, key, plain);
          if (socket.readyState === WebSocket.OPEN) socket.send(encode(iv) + encode(new Uint8Array(cipher)));
        }).catch(fail);
        return true;
      },
      close() {
        if (done) return;
        done = true;
        // Let the final leave notification finish encrypting.
        sending.finally(() => socket?.close());
      }
    };
    function fail() {
      if (done) return;
      relay.close();
      lost(relay);
    }
    async function read(raw) {
      if (done || typeof raw !== 'string' || raw.length > 16384 || raw.length < 40) return;
      let packet;
      try {
        const iv = decode(raw.slice(0,16));
        const bytes = await crypto.subtle.decrypt({name:'AES-GCM', iv, additionalData:scope}, key, decode(raw.slice(16)));
        packet = JSON.parse(decoder.decode(bytes));
      } catch { return; }
      if (!done && packet && (packet.to === id || packet.to === '*') &&
          typeof packet.from === 'string' && /^[a-f0-9]{32}$/.test(packet.from) &&
          packet.from !== id && Number.isSafeInteger(packet.seq) && packet.data) receive(relay, packet);
    }
    async function connect() {
      scope = new Uint8Array(await crypto.subtle.digest('SHA-256', utf8.encode('yibu-relay-1/' + address)));
      key = await crypto.subtle.importKey('raw', Uint8Array.from(room.match(/../g), s => parseInt(s,16)),
        'AES-GCM', false, ['encrypt', 'decrypt']);
      if (done) return;
      const name = Array.from(scope, n => n.toString(16).padStart(2,'0')).join('');
      socket = new WebSocket(endpoint + 'yibu-' + name);
      socket.onopen = () => { if (!done) opened(relay); };
      socket.onerror = socket.onclose = fail;
      // Do not let asynchronous decryption reorder moves or round changes.
      socket.onmessage = e => { reading = reading.then(() => read(e.data)).catch(fail); };
    }
    connect().catch(fail);
    return relay;
  };
})();
