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
  function create(room, host, onChange, challenge=null, boardId='chess') {
    const xiangqi=!challenge && boardId==='xiangqi';
    const tactics=!challenge && window.ParkTactics?.isBoard(boardId);
    const outcome=tactics ? moves=>Array.isArray(moves)?window.ParkTactics.outcome(boardId,moves):-1 :
      xiangqi ? window.ParkXiangqi.outcome : gomokuOutcome;
    const key = 'yibu.duel.' + (xiangqi||tactics?boardId+'.':'') + (host ? 'host.' : 'guest.') + room;
    let saved;
    try { saved = JSON.parse(sessionStorage.getItem(key)); } catch {}
    const seat = validToken(saved?.seat) ? saved.seat : token();
    let opponent = host && validToken(saved?.opponent) ? saved.opponent : null;
    let round = host && Number.isSafeInteger(saved?.round) && saved.round > 0 ? saved.round : 1;
    let moves = host && outcome(saved?.moves) >= 0 ? saved.moves : [];
    let result = outcome(moves), ready = [false, false];
    let peer, channel, retry, deadline, heartbeat, lastSeen, closed = false, stopped = false;
    let connected = false, listening = false, pending = false, message = '', failures = 0;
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
      get available() { return host && listening && !opponent; },
      get waiting() { return ready[local]; },
      get requested() { return ready[1-local]; },
      get stopped() { return stopped; },
      get message() { return message; },
      get status() {
        if (!connected) return '等待好友连接';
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
    function accept(pos, color) {
      if (!connected || result || color !== moves.length % 2 + 1) return;
      const next = [...moves, pos], verdict = outcome(next);
      if (verdict < 0) return;
      moves = next;
      result = verdict;
      snapshot();
    }
    function play(pos) {
      if (challenge || !connected || result || pending || game.color !== moves.length % 2 + 1 ||
        !Number.isInteger(pos) || pos < 0) return;
      if (xiangqi||tactics ? outcome([...moves,pos]) < 0 : pos >= 121 || moves.includes(pos)) return;
      if (host) accept(pos, game.color);
      else pending = send({ kind:'move', pos, round, step:moves.length });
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
      if (data.kind === 'ping') { send({kind:'pong'}); return; }
      if (data.kind === 'bye') { stop(host ? '好友已退出，请重新发起邀请。' : '房主已离开，房间已关闭。'); return; }
      if (challenge && data.kind==='progress' && data.round===round && running && !result &&
          typeof data.label==='string' && data.label.length<=32) {
        rival=data.label;
        onChange(game);
        return;
      }
      if (host) {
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
      const chessResult = outcome(data.moves);
      if (chessResult < 0 || (data.round === round && moves.some((v,i) => data.moves[i] !== v))) return;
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
      connected = true;
      failures = 0;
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
        failures = 0;
        clearTimeout(deadline);
        snapshot();
      }
      clearInterval(heartbeat);
      heartbeat = setInterval(() => {
        if (Date.now() - lastSeen > 30000 || !send({kind:'ping'})) lost();
      }, 6000);
    }
    function bind(link) {
      const source = peer;
      link.on('open', () => { if (source === peer && !closed && !stopped) attach(link); });
      link.on('data', data => { if (channel === link) receive(data); });
      link.on('close', () => { if (channel === link) lost(); });
      link.on('error', () => { if (channel === link) lost(); });
    }
    function detach() {
      const old = channel;
      channel = null;
      connected = false;
      pending = false;
      clearInterval(heartbeat);
      old?.close();
    }
    function cleanup() {
      clearTimeout(retry);
      clearTimeout(deadline);
      detach();
      listening = false;
      const old = peer;
      peer = null;
      old?.destroy();
    }
    function stop(text) {
      stopped = true;
      cleanup();
      show(text);
    }
    function lost() {
      detach();
      if (closed || stopped) return;
      if (host && listening) {
        show('好友暂时离线，正在等待重连…');
        return;
      }
      failed();
    }
    function failed() {
      if (closed || stopped || !peer) return;
      cleanup();
      if (++failures > 3) {
        stop(host ? '暂时无法连接，请检查网络后重试。' : '没有连上房主，请确认房间仍开着，或换个网络重试。');
        return;
      }
      show('正在重新连接…');
      retry = setTimeout(connect, 1500 * failures);
    }
    function connect() {
      if (closed || stopped) return;
      let current;
      try { current = peer = new window.Peer(host ? address : 'yibu-guest-' + token()); }
      catch { stop('当前浏览器无法连接，请用新版浏览器打开。'); return; }
      deadline = setTimeout(failed, 16500);
      current.on('open', () => {
        if (current !== peer) return;
        listening = true;
        if (host) {
          clearTimeout(deadline);
          if (!connected) show(opponent ? '等待好友重新连接…' : '把链接发给好友，对方打开就能开局。');
        } else if (!connected) {
          show('正在连接房主…');
          bind(current.connect(address, { reliable:true, serialization:'json', metadata:{seat} }));
        }
      });
      current.on('connection', link => {
        if (host && current === peer) bind(link);
        else link.close();
      });
      current.on('error', error => {
        if (current !== peer || connected) return;
        if (host && listening && error.type === 'webrtc') return;
        failed();
      });
      current.on('disconnected', () => {
        if (current !== peer) return;
        listening = false;
        if (!connected) { failed(); return; }
        // An established data channel can outlive the signaling connection.
        try { current.reconnect(); } catch {}
      });
    }
    async function start() {
      if (closed) return;
      cleanup();
      stopped = false;
      failures = 0;
      show(host ? '正在创建双人房间…' : '正在加入好友房间…');
      try { await loadPeer(); } catch {
        if (!closed) stop('联机组件加载失败，请检查网络后重试。');
        return;
      }
      connect();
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
