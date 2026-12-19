// ============================================================================
// Omniposts — Song trimmer
// The designer picks an audio file (up to 25 MB), sees its real waveform, drags
// a window of at most 90 seconds, listens to exactly that window, and the app
// renders it to a 96 kbps stereo MP3 and stores it in Supabase Storage.
// Nothing is kept as base64 in the invitation payload.
// ============================================================================
(function(){
  const MAX_SECONDS = 90;
  const MIN_SECONDS = 3;
  const MAX_SOURCE_BYTES = 25 * 1024 * 1024;
  const BITRATE = 96;
  const OUT_RATE = 44100;   // keep the clip at full music sample rate
  const ACCEPTED = /\.(mp3|wav|m4a|ogg|oga|opus|aac|flac|webm)$/i;

  const STR = {
    ar: {
      title: 'قص الأغنية',
      sub: 'اختار ٩٠ ثانية كحد أقصى من الأغنية',
      start: 'البداية', end: 'النهاية', len: 'المدة',
      play: 'تشغيل', pause: 'إيقاف',
      preview: 'سمعني',
      apply: 'استخدم الجزء ده',
      cancel: 'إلغاء',
      close: 'إغلاق',
      loading: 'بنجهّز الأغنية…',
      encode: 'بنضغط الجزء المختار…',
      uploading: 'بنرفع الأغنية…',
      ready: 'جاهزة',
      errType: 'الملف مش صوتي. اختار MP3 أو WAV أو M4A أو OGG.',
      errSize: 'حجم الملف أكبر من ٢٥ ميجا. اختار ملف أصغر.',
      errDecode: 'المتصفح مش قادر يقرا الملف ده. جرب MP3 أو WAV.',
      errSupport: 'متصفحك مش بيدعم قص الأغاني. استخدم خانة الرابط المباشر تحت.',
      errEncode: 'تعذر ضغط الأغنية على المتصفح ده. استخدم خانة الرابط المباشر.',
      errUpload: 'تعذر رفع الأغنية. جرب تاني أو استخدم خانة الرابط المباشر.',
      errShort: 'اختار ٣ ثواني على الأقل.',
      hint: 'اسحب المقبضين أو المنطقة نفسها',
      tooLong: 'الحد الأقصى ٩٠ ثانية'
    },
    en: {
      title: 'Trim the song',
      sub: 'Pick up to 90 seconds of the track',
      start: 'Start', end: 'End', len: 'Length',
      play: 'Play', pause: 'Pause',
      preview: 'Preview',
      apply: 'Use this part',
      cancel: 'Cancel',
      close: 'Close',
      loading: 'Reading the audio…',
      encode: 'Compressing the selection…',
      uploading: 'Uploading…',
      ready: 'Ready',
      errType: 'That file is not audio. Pick MP3, WAV, M4A or OGG.',
      errSize: 'The file is bigger than 25 MB. Pick a smaller one.',
      errDecode: 'This browser could not read that file. Try MP3 or WAV.',
      errSupport: 'This browser cannot trim audio. Use the direct link field instead.',
      errEncode: 'Could not compress the audio in this browser. Use the direct link field.',
      errUpload: 'The upload failed. Try again or use the direct link field.',
      errShort: 'Pick at least 3 seconds.',
      hint: 'Drag the handles or the selection',
      tooLong: '90 seconds is the maximum'
    }
  };

  let state = null; // active trimmer state

  function fmt(t){
    if (!isFinite(t) || t < 0) t = 0;
    const m = Math.floor(t / 60);
    const s = t - m * 60;
    const ss = s.toFixed(1);
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + ss;
  }

  function canDecode(){
    const AC = window.AudioContext || window.webkitAudioContext;
    return !!(AC && AC.prototype && AC.prototype.decodeAudioData);
  }

  // ---- MP3 encoding in a worker (keeps the page responsive) -----------------
  // lame-wasm encodes at the real music sample rate (44.1 kHz). The older pure-JS
  // encoder is kept as a fallback; it always writes 32 kHz.
  const WASM_URL = 'https://cdn.jsdelivr.net/npm/lame-wasm@0.3.0/dist/index.js';
  const LAMEJS_URL = 'https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js';

  const WORKER_SRC = [
    'self.onmessage = function(e){',
    '  var d = e.data || {};',
    '  (async function(){',
    '    var lib = null;',
    '    try { lib = await import("' + WASM_URL + '"); } catch (err) { self.postMessage({type:"error", error:"wasm_load"}); return; }',
    '    if (!lib || !lib.init){ self.postMessage({type:"error", error:"wasm_missing"}); return; }',
    '    try {',
    '      var lame = await lib.init({ channels: 2, sampleRate: d.sampleRate, kilobitRate: d.kbps });',
    '      var L = d.left, R = d.right, n = L.length, block = 4096, chunks = [], bytes = 0;',
    '      for (var i = 0; i < n; i += block) {',
    '        var b = lame.encodeFloat(L.slice(i, i + block), R.slice(i, i + block));',
    '        if (b && b.length) { chunks.push(b); bytes += b.length; }',
    '        if ((i / block) % 4 === 0) self.postMessage({type:"progress", p: i / n});',
    '      }',
    '      var tail = lame.flush();',
    '      if (tail && tail.length) { chunks.push(tail); bytes += tail.length; }',
    '      try { lame.close(); } catch (e2) {}',
    '      var out = new Uint8Array(bytes), off = 0;',
    '      for (var j = 0; j < chunks.length; j++) { out.set(chunks[j], off); off += chunks[j].length; }',
    '      self.postMessage({type:"done", bytes: out.buffer}, [out.buffer]);',
    '    } catch (err) { self.postMessage({type:"error", error:String(err && err.message || err)}); }',
    '  })();',
    '};'
  ].join('\n');

  // lame-wasm's encodeFloat copies the WHOLE underlying ArrayBuffer of whatever
  // it is handed and encodes `length` samples from the start of that copy. A
  // subarray therefore sends the first block of the track over and over — with
  // a fade-in at the top that came out as a near-silent file. Each block is
  // passed as its own copy (slice) so the encoder really gets that block.
  function encodeMp3(left, right, sampleRate, onProgress){
    return new Promise((resolve, reject) => {
      let worker = null;
      try {
        const url = URL.createObjectURL(new Blob([WORKER_SRC], { type: 'application/javascript' }));
        worker = new Worker(url, { type: 'module' });
        setTimeout(() => URL.revokeObjectURL(url), 4000);
      } catch (e) { worker = null; }

      if (!worker){ reject(new Error('no_worker')); return; }
      let settled = false;
      worker.onmessage = (ev) => {
        const d = ev.data || {};
        if (d.type === 'progress'){ if (onProgress) onProgress(d.p); return; }
        if (d.type === 'done'){
          settled = true;
          worker.terminate();
          resolve(new Blob([d.bytes], { type: 'audio/mpeg' }));
          return;
        }
        if (d.type === 'error'){
          settled = true;
          worker.terminate();
          reject(new Error(d.error || 'encode_failed'));
        }
      };
      worker.onerror = () => { if (!settled){ worker.terminate(); reject(new Error('worker_error')); } };
      worker.postMessage({
        left: left, right: right, sampleRate: Math.round(sampleRate), kbps: BITRATE
      });
    });
  }

  // Same encoder on the main thread, used when a worker cannot load the library.
  async function loadWasm(){
    if (window.__omniLameWasm) return window.__omniLameWasm;
    const mod = await import(WASM_URL);
    if (!mod || !mod.init) throw new Error('wasm_missing');
    window.__omniLameWasm = mod;
    return mod;
  }

  async function encodeMp3MainThread(left, right, sampleRate, onProgress){
    const lib = await loadWasm();
    if (!lib || !lib.init) throw new Error('wasm_missing');
    const lame = await lib.init({ channels: 2, sampleRate: Math.round(sampleRate), kilobitRate: BITRATE });
    const n = left.length, block = 4096, chunks = [];
    let bytes = 0;
    for (let i = 0; i < n; i += block){
      const b = lame.encodeFloat(left.slice(i, i + block), right.slice(i, i + block));
      if (b && b.length){ chunks.push(b); bytes += b.length; }
      if ((i / block) % 3 === 0){
        if (onProgress) onProgress(i / n);
        await new Promise(r => setTimeout(r, 0));
      }
    }
    const tail = lame.flush();
    if (tail && tail.length){ chunks.push(tail); bytes += tail.length; }
    try { lame.close(); } catch (e) {}
    const out = new Uint8Array(bytes);
    let off = 0;
    chunks.forEach(c => { out.set(c, off); off += c.length; });
    return new Blob([out], { type: 'audio/mpeg' });
  }

  // Last-resort pure-JS encoder (writes 32 kHz).
  function loadLamejs(){
    if (window.lamejs && window.lamejs.Mp3Encoder) return Promise.resolve(window.lamejs);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = LAMEJS_URL;
      s.onload = () => resolve(window.lamejs || null);
      s.onerror = () => reject(new Error('lame_load'));
      document.head.appendChild(s);
    });
  }

  async function encodeMp3Js(left, right, onProgress){
    const lamejs = await loadLamejs();
    if (!lamejs || !lamejs.Mp3Encoder) throw new Error('lame_missing');
    const n = left.length;
    const l16 = new Int16Array(n), r16 = new Int16Array(n);
    for (let i = 0; i < n; i++){
      const l = Math.max(-1, Math.min(1, left[i]));
      const r = Math.max(-1, Math.min(1, right[i]));
      l16[i] = l < 0 ? l * 0x8000 : l * 0x7fff;
      r16[i] = r < 0 ? r * 0x8000 : r * 0x7fff;
    }
    const enc = new lamejs.Mp3Encoder(2, 32000, BITRATE);
    const block = 1152, chunks = [];
    let bytes = 0;
    for (let i = 0; i < n; i += block){
      const b = enc.encodeBuffer(l16.subarray(i, i + block), r16.subarray(i, i + block));
      if (b.length){ chunks.push(b); bytes += b.length; }
      if ((i / block) % 30 === 0){
        if (onProgress) onProgress(i / n);
        await new Promise(r => setTimeout(r, 0));
      }
    }
    const tail = enc.flush();
    if (tail.length){ chunks.push(tail); bytes += tail.length; }
    const out = new Uint8Array(bytes);
    let off = 0;
    chunks.forEach(c => { out.set(new Uint8Array(c.buffer, c.byteOffset, c.byteLength), off); off += c.byteLength; });
    return new Blob([out], { type: 'audio/mpeg' });
  }

  // WebM/Opus fallback: records the selection in real time.
  function encodeWebm(blob, startAt, duration, onProgress){
    return new Promise((resolve, reject) => {
      if (!window.MediaRecorder) { reject(new Error('no_recorder')); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('read_failed'));
      reader.onload = async () => {
        try {
          const buf = await ctx.decodeAudioData(reader.result.slice(0));
          const dest = ctx.createMediaStreamDestination();
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.connect(dest);
          const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus']
            .find(m => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m));
          if (!mime){ ctx.close(); reject(new Error('no_opus')); return; }
          const rec = new MediaRecorder(dest.stream, { mimeType: mime, audioBitsPerSecond: BITRATE * 1000 });
          const chunks = [];
          rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
          rec.onstop = () => {
            ctx.close();
            resolve(new Blob(chunks, { type: mime.split(';')[0] }));
          };
          rec.onerror = () => { try { ctx.close(); } catch (e) {} reject(new Error('record_failed')); };
          rec.start(250);
          src.start(0, startAt, duration);
          const t0 = ctx.currentTime;
          const tick = setInterval(() => {
            const p = Math.min(1, (ctx.currentTime - t0) / duration);
            if (onProgress) onProgress(p);
            if (p >= 1) clearInterval(tick);
          }, 250);
          src.onended = () => { clearInterval(tick); setTimeout(() => { try { rec.stop(); } catch (e) {} }, 220); };
        } catch (e) { reject(e); }
      };
      reader.readAsArrayBuffer(blob);
    });
  }

  // ---- Offline render of the selected window --------------------------------
  async function renderSelection(buffer, startAt, duration){
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const frames = Math.max(1, Math.ceil(duration * OUT_RATE));
    const ctx = new OAC(2, frames, OUT_RATE);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const gain = ctx.createGain();
    const fadeIn = Math.min(0.2, duration / 8);
    const fadeOut = Math.min(0.35, duration / 6);
    gain.gain.setValueAtTime(0.0001, 0);
    gain.gain.exponentialRampToValueAtTime(1, fadeIn);
    gain.gain.setValueAtTime(1, Math.max(fadeIn, duration - fadeOut));
    gain.gain.exponentialRampToValueAtTime(0.0001, duration);
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start(0, startAt, duration);
    const out = await ctx.startRendering();
    const L = out.getChannelData(0);
    const R = out.numberOfChannels > 1 ? out.getChannelData(1) : L;
    return { left: L, right: R, sampleRate: out.sampleRate };
  }

  // ---- Waveform ------------------------------------------------------------
  function buildPeaks(buffer, buckets){
    const chans = Math.min(2, buffer.numberOfChannels);
    const data = [];
    for (let c = 0; c < chans; c++) data.push(buffer.getChannelData(c));
    const len = buffer.length;
    const peaks = new Float32Array(buckets);
    const step = len / buckets;
    for (let b = 0; b < buckets; b++){
      const from = Math.floor(b * step);
      const to = Math.min(len, Math.floor((b + 1) * step));
      let peak = 0;
      for (let i = from; i < to; i++){
        for (let c = 0; c < data.length; c++){
          const v = data[c][i] < 0 ? -data[c][i] : data[c][i];
          if (v > peak) peak = v;
        }
      }
      peaks[b] = peak;
    }
    let max = 0;
    for (let i = 0; i < peaks.length; i++) if (peaks[i] > max) max = peaks[i];
    if (max > 0) for (let i = 0; i < peaks.length; i++) peaks[i] = peaks[i] / max;
    return peaks;
  }

  function drawWave(st){
    const cv = st.canvas;
    const wrap = st.waveWrap;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    if (!w || !h) return;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)){
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cv.style.width = w + 'px';
      cv.style.height = h + 'px';
    }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const peaks = st.peaks;
    const n = peaks.length;
    const mid = h / 2;
    const a = st.selStart / st.duration;
    const b = st.selEnd / st.duration;
    const barW = w / n;

    for (let i = 0; i < n; i++){
      const x = i * barW;
      const p = Math.max(0.012, peaks[i]);
      const half = Math.max(1, p * (h / 2 - 3));
      const inSel = (i / n) >= a && (i / n) <= b;
      ctx.fillStyle = inSel ? st.colors.sel : st.colors.dim;
      ctx.fillRect(x, mid - half, Math.max(1, barW - 0.6), half * 2);
    }

    // selection frame
    const x1 = a * w, x2 = b * w;
    ctx.fillStyle = st.colors.shade;
    ctx.fillRect(0, 0, x1, h);
    ctx.fillRect(x2, 0, w - x2, h);
  }

  // ---- Modal ---------------------------------------------------------------
  function buildModal(st){
    const t = st.t;
    const el = document.createElement('div');
    el.className = 'atr-overlay';
    el.innerHTML = `
      <div class="atr-modal" role="dialog" aria-modal="true" aria-label="${t.title}">
        <div class="atr-head">
          <div class="atr-head-txt">
            <h3>${t.title}</h3>
            <p>${t.sub}</p>
          </div>
          <button type="button" class="atr-x" data-act="cancel" aria-label="${t.close}">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
        </div>
        <div class="atr-file">
          <span class="atr-file-name" id="atrFileName"></span>
          <span class="atr-file-meta" id="atrFileMeta" dir="ltr"></span>
        </div>
        <div class="atr-wave-wrap" id="atrWaveWrap">
          <canvas class="atr-canvas" id="atrCanvas"></canvas>
          <div class="atr-handle atr-handle-a" id="atrHandleA" role="slider" tabindex="0" aria-label="${t.start}"><i></i></div>
          <div class="atr-handle atr-handle-b" id="atrHandleB" role="slider" tabindex="0" aria-label="${t.end}"><i></i></div>
          <div class="atr-playhead" id="atrPlayhead"></div>
        </div>
        <div class="atr-hint">${t.hint}</div>
        <div class="atr-times">
          <div class="atr-time"><span>${t.start}</span><b id="atrTStart">00:00.0</b></div>
          <div class="atr-time"><span>${t.end}</span><b id="atrTEnd">00:00.0</b></div>
          <div class="atr-time atr-len"><span>${t.len}</span><b id="atrTLen">00:00.0</b></div>
        </div>
        <div class="atr-progress hidden" id="atrProgress"><i id="atrProgressBar"></i></div>
        <div class="atr-status" id="atrStatus"></div>
        <div class="atr-actions">
          <div class="atr-actions-start">
            <button type="button" class="atr-btn" data-act="play" id="atrPlay">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              <span>${t.play}</span>
            </button>
            <button type="button" class="atr-btn ghost" data-act="preview" id="atrPreview">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>
              <span>${t.preview}</span>
            </button>
          </div>
          <div class="atr-actions-end">
            <button type="button" class="atr-btn ghost" data-act="cancel">${t.cancel}</button>
            <button type="button" class="atr-btn primary" data-act="apply" id="atrApply">${t.apply}</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(el);
    return el;
  }

  function updateTimes(st){
    const t = st.t;
    st.tStart.textContent = fmt(st.selStart);
    st.tEnd.textContent = fmt(st.selEnd);
    st.tLen.textContent = fmt(st.selEnd - st.selStart);
    const w = st.waveWrap.clientWidth;
    const a = (st.selStart / st.duration) * w;
    const b = (st.selEnd / st.duration) * w;
    st.handleA.style.transform = 'translateX(' + a + 'px)';
    st.handleB.style.transform = 'translateX(' + b + 'px)';
    st.handleA.setAttribute('aria-valuetext', fmt(st.selStart));
    st.handleB.setAttribute('aria-valuetext', fmt(st.selEnd));
    st.lenBox.classList.toggle('is-max', (st.selEnd - st.selStart) >= MAX_SECONDS - 0.05);
    drawWave(st);
  }

  function setPlayhead(st, time){
    if (time === null){ st.playhead.style.opacity = '0'; return; }
    const w = st.waveWrap.clientWidth;
    const x = (time / st.duration) * w;
    st.playhead.style.opacity = '1';
    st.playhead.style.transform = 'translateX(' + x + 'px)';
  }

  function stopPlayback(st){
    if (st.source){
      try { st.source.onended = null; st.source.stop(); } catch (e) {}
      try { st.source.disconnect(); } catch (e) {}
      st.source = null;
    }
    if (st.raf){ cancelAnimationFrame(st.raf); st.raf = null; }
    if (st.previewEl){ try { st.previewEl.pause(); } catch (e) {} }
    setPlayhead(st, null);
    st.playBtn.classList.remove('is-playing');
    st.playBtn.querySelector('span').textContent = st.t.play;
  }

  function playSelection(st){
    if (st.busy) return;
    if (st.playing){ stopPlayback(st); st.playing = false; return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!st.actx) st.actx = new AC();
    const ctx = st.actx;
    if (ctx.state === 'suspended') ctx.resume();
    const src = ctx.createBufferSource();
    src.buffer = st.buffer;
    src.connect(ctx.destination);
    const dur = st.selEnd - st.selStart;
    const t0 = ctx.currentTime + 0.03;
    src.start(t0, st.selStart, dur);
    st.source = src;
    st.playing = true;
    st.playBtn.classList.add('is-playing');
    st.playBtn.querySelector('span').textContent = st.t.pause;
    const tick = () => {
      const passed = ctx.currentTime - t0;
      if (passed >= dur || !st.playing){ stopPlayback(st); st.playing = false; return; }
      setPlayhead(st, st.selStart + Math.max(0, passed));
      st.raf = requestAnimationFrame(tick);
    };
    st.raf = requestAnimationFrame(tick);
    src.onended = () => { if (st.playing){ stopPlayback(st); st.playing = false; } };
  }

  // ---- Export + upload -----------------------------------------------------
  async function exportSelection(st, onProgress){
    const key = st.selStart.toFixed(2) + '-' + st.selEnd.toFixed(2);
    if (st.cache && st.cache.key === key) return st.cache.file;
    const rendered = await renderSelection(st.buffer, st.selStart, st.selEnd - st.selStart);
    let blob = null;
    let ext = 'mp3';
    let type = 'audio/mpeg';
    try {
      blob = await encodeMp3(rendered.left, rendered.right, rendered.sampleRate, onProgress);
    } catch (e) {
      try {
        blob = await encodeMp3MainThread(rendered.left, rendered.right, rendered.sampleRate, onProgress);
      } catch (e2) {
        try {
          blob = await encodeMp3Js(rendered.left, rendered.right, onProgress);
        } catch (e3) {
      // Recorder fallback (real time) on browsers without a worker/encoder
      const srcBlob = new Blob([await (await fetch(st.objectUrl)).arrayBuffer()], { type: st.file.type || 'audio/mpeg' });
      blob = await encodeWebm(srcBlob, st.selStart, st.selEnd - st.selStart, onProgress);
      ext = blob.type.indexOf('ogg') !== -1 ? 'ogg' : 'webm';
      type = blob.type || 'audio/webm';
        }
      }
    }
    const name = 'song-' + Math.round((st.selEnd - st.selStart)) + 's-' + Date.now() + '.' + ext;
    const file = new File([blob], name, { type: type });
    st.cache = { key: key, file: file };
    return file;
  }

  async function doExportAndUpload(st){
    if (st.busy) return;
    if (st.selEnd - st.selStart < MIN_SECONDS){ st.setStatus(st.t.errShort, 'err'); return; }
    const api = window.OmniSupabase;
    if (!api || typeof api.uploadMediaToStorage !== 'function'){
      st.setStatus(st.t.errUpload, 'err');
      return;
    }
    st.busy = true;
    stopPlayback(st); st.playing = false;
    st.applyBtn.disabled = true;
    st.progressWrap.classList.remove('hidden');
    st.progressBar.style.width = '4%';
    st.setStatus(st.t.encode, 'work');
    try {
      const file = await exportSelection(st, (p) => {
        st.progressBar.style.width = Math.max(4, Math.round(p * 92)) + '%';
      });
      st.progressBar.style.width = '94%';
      st.setStatus(st.t.uploading, 'work');
      const res = await api.uploadMediaToStorage(file, 'invitations/audio');
      if (!res || !res.ok || !res.url){
        throw new Error((res && (res.error || res.reason)) || 'upload_failed');
      }
      st.progressBar.style.width = '100%';
      st.setStatus(st.t.ready, 'ok');
      const payload = {
        url: res.url,
        duration: Math.round((st.selEnd - st.selStart) * 10) / 10,
        size: file.size,
        fileName: file.name,
        sourceName: st.file.name
      };
      close(st);
      if (st.onApply) st.onApply(payload);
    } catch (e) {
      console.warn('Song export failed:', e);
      const msg = String(e && e.message || e);
      st.setStatus(msg === 'no_worker' || msg === 'lame_load' || msg === 'lame_missing' ? st.t.errEncode : st.t.errUpload, 'err');
      st.applyBtn.disabled = false;
      st.progressWrap.classList.add('hidden');
    } finally {
      st.busy = false;
    }
  }

  async function previewSelection(st){
    if (st.busy) return;
    stopPlayback(st); st.playing = false;
    if (st.selEnd - st.selStart < 1) return;
    st.previewBtn.disabled = true;
    st.setStatus(st.t.encode, 'work');
    st.progressWrap.classList.remove('hidden');
    st.progressBar.style.width = '4%';
    try {
      const file = await exportSelection(st, (p) => { st.progressBar.style.width = Math.max(4, Math.round(p * 96)) + '%'; });
      st.progressBar.style.width = '100%';
      st.setStatus('');
      st.progressWrap.classList.add('hidden');
      if (st.previewEl){ try { st.previewEl.pause(); } catch (e) {} }
      const url = URL.createObjectURL(file);
      const el = new Audio(url);
      st.previewEl = el;
      el.onended = () => { setPlayhead(st, null); URL.revokeObjectURL(url); };
      el.ontimeupdate = () => setPlayhead(st, st.selStart + el.currentTime);
      el.play().catch(() => {});
    } catch (e) {
      st.setStatus(st.t.errEncode, 'err');
      st.progressWrap.classList.add('hidden');
    } finally {
      st.previewBtn.disabled = false;
    }
  }

  function close(st){
    stopPlayback(st);
    if (st.actx){ try { st.actx.close(); } catch (e) {} }
    if (st.objectUrl){ URL.revokeObjectURL(st.objectUrl); st.objectUrl = null; }
    if (st.el && st.el.parentNode) st.el.parentNode.removeChild(st.el);
    document.removeEventListener('keydown', st.onKey);
    window.removeEventListener('resize', st.onResize);
    state = null;
  }

  // ---- Drag interaction ----------------------------------------------------
  function bindDrag(st){
    const wrap = st.waveWrap;
    let mode = null;
    let grabOffset = 0;

    const timeAt = (clientX) => {
      const rect = wrap.getBoundingClientRect();
      const x = Math.min(rect.width, Math.max(0, clientX - rect.left));
      return (x / rect.width) * st.duration;
    };

    const onDown = (ev) => {
      if (st.busy) return;
      const target = ev.target.closest ? ev.target.closest('.atr-handle') : null;
      const t = timeAt(ev.clientX);
      stopPlayback(st); st.playing = false;
      if (target === st.handleA){ mode = 'a'; }
      else if (target === st.handleB){ mode = 'b'; }
      else if (t > st.selStart && t < st.selEnd){ mode = 'move'; grabOffset = t - st.selStart; }
      else if (Math.abs(t - st.selStart) <= Math.abs(t - st.selEnd)){ mode = 'a'; }
      else { mode = 'b'; }
      ev.preventDefault();
      wrap.setPointerCapture && wrap.setPointerCapture(ev.pointerId);
    };

    const onMove = (ev) => {
      if (!mode || st.busy) return;
      const t = timeAt(ev.clientX);
      if (mode === 'a'){
        let v = Math.min(t, st.selEnd - MIN_SECONDS);
        if (st.selEnd - v > MAX_SECONDS) v = st.selEnd - MAX_SECONDS;
        st.selStart = Math.max(0, v);
      } else if (mode === 'b'){
        let v = Math.max(t, st.selStart + MIN_SECONDS);
        if (v - st.selStart > MAX_SECONDS) v = st.selStart + MAX_SECONDS;
        st.selEnd = Math.min(st.duration, v);
      } else if (mode === 'move'){
        const len = st.selEnd - st.selStart;
        let s = Math.max(0, Math.min(st.duration - len, t - grabOffset));
        st.selStart = s;
        st.selEnd = s + len;
      }
      updateTimes(st);
      ev.preventDefault();
    };

    const onUp = () => { mode = null; };

    wrap.addEventListener('pointerdown', onDown);
    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerup', onUp);
    wrap.addEventListener('pointercancel', onUp);
    st.handleA.addEventListener('keydown', (ev) => {
      const step = ev.shiftKey ? 5 : 1;
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft'){
        const d = (ev.key === 'ArrowRight' ? 1 : -1) * step;
        let v = st.selStart + d;
        v = Math.max(0, Math.min(st.selEnd - MIN_SECONDS, v));
        if (st.selEnd - v > MAX_SECONDS) v = st.selEnd - MAX_SECONDS;
        st.selStart = v; updateTimes(st); ev.preventDefault();
      }
    });
    st.handleB.addEventListener('keydown', (ev) => {
      const step = ev.shiftKey ? 5 : 1;
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft'){
        const d = (ev.key === 'ArrowRight' ? 1 : -1) * step;
        let v = st.selEnd + d;
        v = Math.min(st.duration, Math.max(st.selStart + MIN_SECONDS, v));
        if (v - st.selStart > MAX_SECONDS) v = st.selStart + MAX_SECONDS;
        st.selEnd = v; updateTimes(st); ev.preventDefault();
      }
    });
  }

  // ---- Public API ----------------------------------------------------------
  async function open(file, opts){
    opts = opts || {};
    const lang = opts.lang === 'en' ? 'en' : 'ar';
    const t = STR[lang];
    if (!file) return;
    const typeOk = /^audio\//.test(file.type || '') || ACCEPTED.test(file.name || '');
    if (!typeOk){ if (opts.onError) opts.onError(t.errType); return; }
    if (file.size > MAX_SOURCE_BYTES){ if (opts.onError) opts.onError(t.errSize); return; }
    if (!canDecode()){ if (opts.onError) opts.onError(t.errSupport); return; }
    if (state){ close(state); }

    const st = {
      file: file, t: t, onApply: opts.onApply, busy: false, playing: false,
      cache: null, objectUrl: URL.createObjectURL(file)
    };
    state = st;

    // Temporary shell so the loading state is visible
    st.el = buildModal(st);
    st.modal = st.el.querySelector('.atr-modal');
    st.canvas = st.el.querySelector('#atrCanvas');
    st.waveWrap = st.el.querySelector('#atrWaveWrap');
    st.handleA = st.el.querySelector('#atrHandleA');
    st.handleB = st.el.querySelector('#atrHandleB');
    st.playhead = st.el.querySelector('#atrPlayhead');
    st.tStart = st.el.querySelector('#atrTStart');
    st.tEnd = st.el.querySelector('#atrTEnd');
    st.tLen = st.el.querySelector('#atrTLen');
    st.lenBox = st.el.querySelector('.atr-len');
    st.playBtn = st.el.querySelector('#atrPlay');
    st.previewBtn = st.el.querySelector('#atrPreview');
    st.applyBtn = st.el.querySelector('#atrApply');
    st.progressWrap = st.el.querySelector('#atrProgress');
    st.progressBar = st.el.querySelector('#atrProgressBar');
    st.statusEl = st.el.querySelector('#atrStatus');
    st.setStatus = (msg, kind) => {
      st.statusEl.textContent = msg || '';
      st.statusEl.className = 'atr-status' + (kind ? ' is-' + kind : '');
    };
    st.el.querySelector('#atrFileName').textContent = file.name || 'audio';
    st.el.querySelector('#atrFileMeta').textContent = (file.size / (1024 * 1024)).toFixed(1) + ' MB';

    const css = getComputedStyle(document.documentElement);
    st.colors = {
      sel: (css.getPropertyValue('--rose') || '#E11D48').trim(),
      dim: 'rgba(120,114,140,.30)',
      shade: 'rgba(30,27,46,.06)'
    };

    st.setStatus(t.loading, 'work');
    st.modal.classList.add('is-loading');

    const onCancel = () => { if (!st.busy) close(st); };
    st.el.querySelectorAll('[data-act="cancel"]').forEach(b => b.addEventListener('click', onCancel));
    st.playBtn.addEventListener('click', () => playSelection(st));
    st.previewBtn.addEventListener('click', () => previewSelection(st));
    st.applyBtn.addEventListener('click', () => doExportAndUpload(st));
    st.el.addEventListener('click', (ev) => { if (ev.target === st.el) onCancel(); });
    st.onKey = (ev) => {
      if (ev.key === 'Escape') onCancel();
      if (ev.key === ' ' && ev.target === document.body){ ev.preventDefault(); playSelection(st); }
    };
    st.onResize = () => { if (st.peaks) updateTimes(st); };
    document.addEventListener('keydown', st.onKey);
    window.addEventListener('resize', st.onResize);

    // Decode
    const AC = window.AudioContext || window.webkitAudioContext;
    const actx = new AC();
    st.actx = actx;
    try {
      const arr = await file.arrayBuffer();
      const buffer = await new Promise((resolve, reject) => {
        const p = actx.decodeAudioData(arr.slice(0), resolve, reject);
        if (p && p.then) p.then(resolve).catch(reject);
      });
      if (!buffer || !buffer.length) throw new Error('empty');
      st.buffer = buffer;
      st.duration = buffer.duration;
      st.peaks = buildPeaks(buffer, 1400);
      st.selStart = 0;
      st.selEnd = Math.min(MAX_SECONDS, st.duration);
      if (st.selEnd - st.selStart < MIN_SECONDS) st.selEnd = Math.min(st.duration, st.selStart + MIN_SECONDS);
      st.modal.classList.remove('is-loading');
      st.setStatus('');
      st.el.querySelector('#atrFileMeta').textContent =
        (file.size / (1024 * 1024)).toFixed(1) + ' MB · ' + fmt(st.duration);
      bindDrag(st);
      updateTimes(st);
      requestAnimationFrame(() => updateTimes(st));
    } catch (e) {
      console.warn('Audio decode failed:', e);
      st.setStatus(t.errDecode, 'err');
      st.modal.classList.add('is-loading');
    }
  }

  window.OmniAudioTrim = {
    open: open,
    close: () => { if (state) close(state); },
    MAX_SECONDS: MAX_SECONDS,
    MAX_SOURCE_BYTES: MAX_SOURCE_BYTES
  };
})();
