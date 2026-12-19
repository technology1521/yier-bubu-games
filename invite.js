(() => {
  'use strict';
  // The code locates an open invitation, independently of the game-list order.
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const check = body => alphabet[Array.from(body).reduce((n,c) => (n*3 + alphabet.indexOf(c)) % 32, 7)];
  function normalize(input) {
    const code = input.normalize('NFKC').toUpperCase().replace(/[\s\-\u2010-\u2015\u200b]/g,'');
    return code.length===12 && [...code].every(c=>alphabet.includes(c)) && check(code.slice(0,-1))===code[11] ? code : '';
  }
  function issue(room) {
    const name = 'yibu.code.' + room;
    try {
      const old = normalize(sessionStorage.getItem(name) || '');
      if (old) return old;
    } catch {}
    const body = Array.from(crypto.getRandomValues(new Uint8Array(11)), n=>alphabet[n & 31]).join('');
    const code = body + check(body);
    try { sessionStorage.setItem(name,code); } catch {}
    return code;
  }
  // Only the active host answers. The services see an opaque channel name
  // and ciphertext, never the typed code or the full invitation in cleartext.
  function lookup(code, offer, reply, status) {
    let closed = false, secret, alias, timer;
    const slots = window.parkRoutes.map(route=>({route, next:0, failures:0}));
    const nonce = window.ParkDuel.token();
    function update() {
      if (!closed) status?.(slots.filter(s=>s.link?.open).map(s=>s.route));
    }
    function receive(link,{from,to,data}) {
      if (closed) return;
      if (offer && data.kind==='find' && to==='*' && typeof data.nonce==='string' && /^[a-f0-9]{32}$/.test(data.nonce)) {
        link.send(from,{kind:'found',nonce:data.nonce,path:offer});
      }
      if (!offer && data.kind==='found' && to===link.id && data.nonce===nonce && typeof data.path==='string') {
        reply(data.path,link.route);
      }
    }
    function poll() {
      const now=Date.now();
      for (const s of slots) {
        if (closed || s.next>now) continue;
        if (!s.link) {
          s.link=window.openParkRelay(secret,alias,receive,link=>{
            if (closed) return;
            s.failures=0;
            if (!offer) link.send('*',{kind:'find',nonce});
            s.next=Date.now()+1500;
            update();
          },()=>{
            s.link=null;
            s.next=Date.now()+Math.min(15000,1500*++s.failures);
            update();
          },s.route);
        } else if (!offer && s.link.open) {
          s.link.send('*',{kind:'find',nonce});
          s.next=now+1800;
        }
      }
    }
    async function start() {
      const enc=new TextEncoder();
      const seed=await crypto.subtle.importKey('raw',enc.encode(code),'PBKDF2',false,['deriveBits']);
      const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('yibu-code-directory-v1'),iterations:250000},seed,256);
      if (closed) return;
      const hex=Array.from(new Uint8Array(bits),n=>n.toString(16).padStart(2,'0')).join('');
      secret=hex.slice(0,32);
      alias='yibu-code-'+hex.slice(32);
      poll();
      timer=setInterval(poll,800);
    }
    start().catch(()=>{if(!closed)status?.([])});
    return () => {
      closed=true;
      clearInterval(timer);
      for (const s of slots) s.link?.close();
    };
  }
  window.ParkInvite={normalize,issue,lookup,format:code=>code.match(/.{4}/g).join('-')};
})();
