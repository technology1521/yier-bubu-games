(() => {
  'use strict';

  const validToken = value => typeof value === 'string' && /^[a-f0-9]{32}$/.test(value);
  const token = () => Array.from(crypto.getRandomValues(new Uint8Array(16)),
    n => n.toString(16).padStart(2, '0')).join('');
  const loadPeer = () => new Promise((resolve, reject) => {
    if (window.Peer) return resolve();
    const script = document.createElement('script');
    script.src = 'vendor/peerjs.min.js';
    script.onload = () => window.Peer ? resolve() : reject();
    script.onerror = reject;
    document.head.append(script);
  });

  // 0 = in progress, 1/2 = winning color, 3 = draw, -1 = illegal history.
  function gomokuOutcome(moves) {
    if (!Array.isArray(moves) || moves.length > 121) return -1;
    const board = new Uint8Array(121);
    for (let i = 0; i < moves.length; i++) {
      const pos = moves[i], color = i % 2 + 1;
      if (!Number.isInteger(pos) || pos < 0 || pos >= 121 || board[pos]) return -1;
      board[pos] = color;
      if (i < 8) continue;
      for (const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]) {
        let run = 1;
        for (const sign of [-1,1]) {
          let x = pos % 11, y = Math.floor(pos / 11);
          while (true) {
            x += sign * dx;
            y += sign * dy;
            if (x < 0 || x > 10 || y < 0 || y > 10 || board[y * 11 + x] !== color) break;
            run++;
          }
        }
        if (run >= 5) return i === moves.length - 1 ? color : -1;
      }
    }
    return moves.length === 121 ? 3 : 0;
  }

  // Only the host accepts moves and advances the round. A reconnecting guest
  // receives a full, validated snapshot rather than retrying a stale move.
  function create(room, host, onChange, challenge=null, boardId='chess', v2=false) {
    const xiangqi=!challenge && boardId==='xiangqi';
    const tactics=!challenge && window.ParkTactics?.isBoard(boardId);
    const star=!challenge && boardId==='starcards';
    const cards=star?window.StarEngine:!challenge&&boardId==='lords'?window.LordBattle:null;
    const sameMove=(a,b)=>a===b||(star&&Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((n,i)=>n===b[i]));
    const outcome=(moves,number=round)=>cards ? (cards.replay(moves,room,number)?.result??-1) :
      tactics ? Array.isArray(moves)?window.ParkTactics.outcome(boardId,moves):-1 :
      xiangqi ? window.ParkXiangqi.outcome(moves) : gomokuOutcome(moves);
    const key = 'yibu.duel.' + (xiangqi||tactics||cards?boardId+'.':'') + (host ? 'host.' : 'guest.') + room;
    let saved;
    try { saved = JSON.parse(sessionStorage.getItem(key)); } catch {}
    const seat = validToken(saved?.seat) ? saved.seat : token();
    let opponent = host && validToken(saved?.opponent) ? saved.opponent : null;
    let round = host && Number.isSafeInteger(saved?.round) && saved.round > 0 ? saved.round : 1;
    let moves = host && outcome(saved?.moves) >= 0 ? saved.moves : [];
    let result = outcome(moves), ready = [false, false];
    let peer, channel, deadline, heartbeat, lastSeen, closed = false, stopped = false;
    let connected = false, listening = false, pending = false, message = '';
    let unconfirmed=null, retryAt=0;
    let tick, slow = false, generation = 0, started, directAgain;
    let peerTries, absent, activeAddress, joinSent, lastStatus = '';
    const relayCapable = v2 && typeof window.openParkRelay === 'function';
    const routes = (relayCapable ? window.parkRoutes : []).map(route=>({route}));
    const openRoutes = () => routes.filter(s=>s.link?.open);
    const readiness = () => {
      const n=openRoutes().filter(s=>s.route!=='local').length;
      if (channel && !connected) return '等待房主同步对局';
      if (n) return '已连上 '+n+' 条备用线路';
      if (listening) return '已连上对战服务，正在尝试直连';
      return '尚未连上公网服务';
    };
    const address = challenge ? 'yibu-'+challenge.id+'-'+challenge.level+'-'+room : 'yibu-'+boardId+'-' + room;
    const local = host ? 0 : 1;
    let running=false, reports=[null,null], rival='', lastUpdate=0;
    const validReport = row => row && typeof row.clear==='boolean' && typeof row.giveUp==='boolean' &&
      Number.isSafeInteger(row.score) && row.score>=0 && Number.isSafeInteger(row.ms) && row.ms>=0;
    function verdict(rows) {
      const [a,b]=rows;
      if(a?.giveUp || b?.giveUp)return a?.giveUp ? 2 : 1;
      if(challenge.speed && (a?.clear || b?.clear))return a?.clear ? 1 : 2;
      if(!a || !b)return 0;
      const diff=Number(a.clear)-Number(b.clear) || a.score-b.score || (a.clear ? b.ms-a.ms : 0);
      return diff>0 ? 1 : diff<0 ? 2 : 3;
    }
    function resetRace(start) {
      running=start;
      reports=[null,null];ready=[false,false];result=0;rival='';lastUpdate=0;
    }
    function record(index, row) {
      if(!running||result||reports[index]||!validReport(row))return;
      reports[index]={clear:row.clear,score:row.score,ms:row.ms,giveUp:row.giveUp};
      result=verdict(reports);
      snapshot();
    }
    const game = {
      host, room, play, rematch, close, retry: start,
      challenge,
      get running(){return running},
      get rival(){return rival},
      get mine(){return reports[local]},
      get theirs(){return reports[1-local]},
      get won(){return result===local+1},
      submit(row){
        if(!challenge||!connected||!running||result||reports[local]||!validReport(row))return;
        if(host)record(0,row);
        else send({kind:'finish',round,row});
      },
      progress(label){
        if(!challenge||!connected||!running||result||reports[local]||Date.now()-lastUpdate<800)return;
        lastUpdate=Date.now();
        send({kind:'progress',round,label:String(label).slice(0,32)});
      },
      get moves() { return moves; },
      get round() { return round; },
      get color() { return (round + local - 1) % 2 + 1; },
      get result() { return result; },
      get connected() { return connected; },
      get available() { return host && (listening || openRoutes().length>0) && !opponent; },
      get slow() { return slow; },
      get network() { return stopped ? lastStatus : readiness(); },
      get route() { return channel?.relay?.route || 'direct'; },
      get viaRelay() { return !!channel?.relay; },
      get waiting() { return ready[local]; },
      get requested() { return ready[1-local]; },
      get stopped() { return stopped; },
      get message() { return message; },
      get status() {
        if (!connected) return '等待好友连接';
        if (cards) return pending?'出牌同步中…':nextColor()===game.color?'轮到你':'等待好友';
        if (pending) return '落子同步中…';
        return moves.length % 2 + 1 === game.color ? '轮到你落子' : '等待好友落子';
      }
    };
    function save() {
      try { sessionStorage.setItem(key, JSON.stringify(host ? {seat, opponent, round, moves} : {seat})); } catch {}
    }
    function show(text) { message = text; onChange(game); }
    function send(data) {
      if (!channel?.open) return false;
      try { channel.send(data); return true; } catch { return false; }
    }
    function snapshot() {
      save();
      send({ kind:'state', moves, round, ready, running, reports });
      onChange(game);
    }
    function nextColor() {
      return cards ? cards.replay(moves,room,round)?.turn : moves.length % 2 + 1;
    }
    function accept(pos, color) {
      if (!connected || result || color !== nextColor()) return;
      const next = [...moves, pos], verdict = outcome(next);
      if (verdict < 0) return;
      moves = next;
      result = verdict;
      snapshot();
    }
    function play(pos) {
      if (challenge || !connected || result || pending || game.color !== nextColor() ||
        (!(star&&moves.length<2) && (!Number.isInteger(pos)||pos<0))) return;
      if (xiangqi||tactics||cards ? outcome([...moves,pos]) < 0 : pos >= 121 || moves.includes(pos)) return;
      if (host) accept(pos, game.color);
      else {
        const request={kind:'move',pos,round,step:moves.length};
        pending=send(request);
        if(star&&pending){unconfirmed=request;retryAt=Date.now()+2400}
      }
    }
    function vote(index) {
      if ((!result && (!challenge || running)) || !connected) return;
      ready[index] = true;
      if (ready.every(Boolean)) {
        if(result)round++;
        moves = [];
        ready = [false, false];
        result = 0;
        if(challenge)resetRace(true);
      }
      snapshot();
    }
    function rematch() {
      if ((!result && (!challenge || running)) || !connected || game.waiting) return;
      if (host) vote(0);
      else send({ kind:'again', round });
    }
    function receive(data) {
      if (!data || typeof data !== 'object') return;
      lastSeen = Date.now();
      if (data.kind === 'ping') {
        send({kind:'pong'});
        // A lost host update can leave a guest waiting even when the connection is healthy.
        if (star && host && (data.round!==round || data.step!==moves.length)) snapshot();
        return;
      }
      if (data.kind === 'bye') { stop(host ? '好友已退出，请重新发起邀请。' : '房主已离开，房间已关闭。'); return; }
      if (challenge && data.kind==='progress' && data.round===round && running && !result &&
          typeof data.label==='string' && data.label.length<=32) {
        rival=data.label;
        onChange(game);
        return;
      }
      if (host) {
        if (star && data.kind==='move' && (data.round!==round || data.step!==moves.length)) {
          snapshot();
          return;
        }
        if (data.round !== round) return;
        if (data.kind === 'again') vote(1);
        if (challenge && data.kind==='finish') record(1,data.row);
        if (!challenge && data.kind === 'move' && data.step === moves.length) accept(data.pos, 3-game.color);
        return;
      }
      if (data.kind === 'full') { stop('房间已满，请让好友重新邀请。'); return; }
      if (data.kind !== 'state' || !Number.isSafeInteger(data.round) || data.round < round ||
        !Array.isArray(data.ready) || data.ready.length !== 2 ||
        !data.ready.every(v => typeof v === 'boolean')) return;
      const chessResult = outcome(data.moves,data.round);
      if (chessResult < 0 || (data.round === round && moves.some((v,i) => !sameMove(v,data.moves[i])))) return;
      if(challenge){
        if(typeof data.running!=='boolean'||!Array.isArray(data.reports)||data.reports.length!==2||
          !data.reports.every(row=>row===null||validReport(row)))return;
        if(data.round!==round || !data.running)resetRace(data.running);
        reports=data.reports;running=data.running;
      }
      round = data.round;
      ready = data.ready;
      moves = data.moves;
      result = challenge ? verdict(reports) : chessResult;
      pending = false;
      unconfirmed=null;
      connected = true;
      clearTimeout(deadline);
      show('');
    }
    function attach(link) {
      const guestSeat = link.metadata?.seat;
      if (host && (!validToken(guestSeat) || (opponent && opponent !== guestSeat))) {
        link.send({kind:'full'});
        setTimeout(() => link.close(), 1200);
        return;
      }
      const old = channel;
      channel = link;
      if (old && old !== link) old.close();
      lastSeen = Date.now();
      if (host) {
        if(challenge && !result)resetRace(false);
        opponent = guestSeat;
        connected = true;
        clearTimeout(deadline);
        snapshot();
      }
      clearInterval(heartbeat);
      heartbeat = setInterval(() => {
        if (Date.now() - lastSeen > 16000 || !send(star ? {kind:'ping',round,step:moves.length} : {kind:'ping'})) lost();
      }, 4500);
    }
    // The guest selects one working route. A late WebRTC open must never
    // reset a match already running through the relay (especially a race).
    function bind(link) {
      const source = peer;
      let accepted = false;
      const valid = () => source === peer && !closed && !stopped;
      link.on('open', () => {
        if (!valid()) { link.close(); return; }
        if (host && v2) return;
        if (!host && channel) { link.close(); return; }
        if (!host && v2) link.send({kind:'join'});
        accepted = true;
        attach(link);
      });
      link.on('data', data => {
        if (!valid()) return;
        if (host && !accepted && v2 && data?.kind === 'join') {
          accepted = true;
          attach(link);
        } else if (channel === link) receive(data);
      });
      const ended = () => {
        if (!valid()) return;
        if (channel === link) lost();
        else if (!host && !channel) directFailed(source);
      };
      link.on('close', ended);
      link.on('error', ended);
    }
    function detach() {
      const old = channel;
      channel = null;
      connected = false;
      pending = false;
      unconfirmed=null;
      clearInterval(heartbeat);
      old?.close();
    }
    function destroyPeer() {
      listening = false;
      const old = peer;
      peer = null;
      old?.destroy();
    }
    function cleanup() {
      generation++;
      clearInterval(tick);
      clearTimeout(deadline);
      const previous=peer;
      peer=null;
      listening=false;
      detach();
      previous?.destroy();
      for (const s of routes) {
        s.link?.close();
        s.link=null;
      }
    }
    function stop(text) {
      lastStatus=readiness();
      stopped = true;
      cleanup();
      show(text);
    }
    function waiting() {
      if (connected || closed || stopped) return;
      if (game.available) {clearTimeout(deadline); deadline = null;}
      else if (!deadline) armDeadline();
      const elapsed = Date.now() - started;
      slow = elapsed >= 4500 && !game.available;
      let text;
      if (host && game.available) text = '把邀请码或链接发给好友，保持页面打开。';
      else if (host && opponent) text = '好友暂时离线，正在等待重连…';
      else if (host) text = slow ? '建房较慢，正在重试。请保持页面打开。' : '正在创建双人房间…';
      else if (navigator.onLine === false) text = '网络已断开，恢复联网后请点重新连接。';
      else if (channel) text = '已联系房主，正在同步对局…';
      else if (slow && relayCapable && !openRoutes().some(s=>s.route!=='local') && !listening) text = '联机服务暂时连不上，正在重试。';
      else if (absent || slow) text = '尚未收到房主回应，请确认房间还开着。';
      else text = listening ? '正在连接房主…' : '正在加入好友房间…';
      if (text !== message) show(text);
      else onChange(game);
    }
    function armDeadline() {
      clearTimeout(deadline);
      deadline = setTimeout(() => {
        if (closed || stopped || connected || game.available) return;
        stop(host ? (opponent ? '好友未能重新连接。请重试或发起新邀请。' : '建房失败，请检查网络后重试。')
          : absent ? '房间没有回应。请让房主重新打开游戏并发来新邀请。'
          : '暂时没连上，请确认房主还在房间内，或用系统浏览器重试。');
      }, 22000);
    }
    function lost() {
      if (closed || stopped) return;
      detach();
      if (!host || !listening) { start(); return; }
      started = Date.now();
      armDeadline();
      waiting();
    }
    function relayLink(r, remote, guestSeat, seq) {
      return {
        relay:r, remote, seq, metadata:{seat:guestSeat},
        get open() { return r.open; },
        send(data) { r.send(remote, data); },
        close() {} // The room socket also receives new joins and reconnects.
      };
    }
    function onRelay(r, {from, to, seq, data}) {
      if (!routes.some(s=>s.link===r) || stopped || closed) return;
      // A host refresh creates a new socket while the guest may still be
      // waiting on the previous one. Confirm the new host before resuming.
      if (!host && data.kind === 'online' && to === '*' && channel?.relay === r && channel.remote !== from) {
        r.send(from, {kind:'knock'});
        return;
      }
      if (host && data.kind === 'knock' && (to === '*' || to === r.id)) {
        r.send(from, {kind:'here'});
        return;
      }
      if (!host && data.kind === 'here' && to === r.id && (!channel || (channel.relay === r && channel.remote !== from))) {
        attach(relayLink(r, from, null, seq));
        joinSent = Date.now();
        r.send(from, {kind:'join', seat});
        return;
      }
      if (to !== r.id) return;
      if (host && data.kind === 'join') {
        if (channel?.remote === from) {snapshot();return;}
        attach(relayLink(r, from, data.seat, seq));
        return;
      }
      if (channel?.relay !== r || channel.remote !== from || seq <= channel.seq) return;
      channel.seq = seq;
      receive(data);
    }
    function knock(s) {
      if (!host && !channel && s.link?.open) {
        s.link.send('*', {kind:'knock'});
        s.knockAt = Date.now() + 1250;
      }
    }
    function openRelay(s) {
      if (s.link || closed || stopped) return;
      s.link=window.openParkRelay(room,address,onRelay,r=>{
        if (s.link!==r) return;
        s.failures=0;
        if (host && opponent) r.send('*',{kind:'online'});
        knock(s);
        waiting();
      },r=>{
        if (s.link!==r) return;
        s.link=null;
        s.due=Date.now()+Math.min(12000,1200*++s.failures);
        if (channel?.relay===r) {lost();return;}
        waiting();
      },s.route);
    }
    function fallback() {
      for (const s of routes) if (!s.failures && !s.link) openRelay(s);
    }
    function directFailed(source, reason) {
      if (source !== peer || closed || stopped) return;
      if (reason === 'peer-unavailable') absent = true;
      if (channel && !channel.relay) return;
      destroyPeer();
      directAgain = Date.now() + Math.min(4500, 1200 * peerTries);
      if (host || !channel) fallback();
      waiting();
    }
    function connect() {
      if (closed || stopped || peer || !activeAddress) return;
      let current;
      peerTries++;
      try { current = peer = new window.Peer(host ? activeAddress : 'yibu-guest-' + token()); }
      catch { directAgain = Infinity; fallback(); return; }
      current.on('open', () => {
        if (current !== peer) return;
        listening = true;
        waiting();
        if (!host && !channel) {
          try {
            bind(current.connect(activeAddress, {reliable:true, serialization:'json', metadata:{seat}}));
          } catch { directFailed(current); }
        }
      });
      current.on('connection', link => {
        if (host && current === peer) bind(link);
        else link.close();
      });
      current.on('error', error => {
        if (current !== peer || (host && listening && error.type === 'webrtc')) return;
        directFailed(current, error.type);
      });
      current.on('disconnected', () => {
        if (current !== peer) return;
        listening = false;
        if (!channel || channel.relay) { directFailed(current); return; }
        try { current.reconnect(); } catch {}
      });
    }
    function check() {
      if (closed || stopped) return;
      const now = Date.now();
      // Repeat only the original round/step. The host acknowledges duplicates without replaying the move.
      if (pending && unconfirmed && now>=retryAt) {
        retryAt=now+2400;
        if (!send(unconfirmed)){lost();return}
      }
      if (!connected && !game.available && !slow && now-started >= 4500) waiting();
      for (const s of routes) {
        if (!s.link && now >= s.due && (host || !channel)) openRelay(s);
        if (now >= s.knockAt) knock(s);
      }
      if (!host && !connected && channel?.relay && now - joinSent >= 2000) {
        channel.send({kind:'join',seat});
        joinSent=now;
      }
      if (!peer && now >= directAgain && (host || !channel)) connect();
    }
    async function start() {
      if (closed) return;
      cleanup();
      const gen = generation;
      stopped = slow = absent = false;
      started = Date.now();
      directAgain = 0;
      for (const s of routes) {
        s.due = started + (host || s.route==='local' ? 0 : 1400);
        s.failures = s.knockAt = 0;
      }
      activeAddress = null;
      peerTries = 0;
      armDeadline();
      waiting();
      tick = setInterval(check, 500);
      check();
      try {
        const addr = v2 ? crypto.subtle.digest('SHA-256', new TextEncoder().encode('direct/' + address))
          .then(buf => 'yibu-' + Array.from(new Uint8Array(buf), n => n.toString(16).padStart(2,'0')).join('')) : address;
        const [id] = await Promise.all([addr, loadPeer()]);
        if (gen !== generation) return;
        activeAddress = id;
        connect();
      } catch {
        if (gen !== generation) return;
        if (relayCapable) fallback();
        else stop('联机组件加载失败，请用系统浏览器重试。');
      }
    }
    function close(leaving = true) {
      if (closed) return;
      closed = true;
      if (leaving) {
        send({kind:'bye'});
        try { sessionStorage.removeItem(key); } catch {}
      }
      cleanup();
    }
    save();
    return game;
  }
  window.ParkDuel = { create, token };
})();
