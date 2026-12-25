/* Word audio (uploaded recording, or the device's Text-to-Speech) and sound effects. */
(function () {
  'use strict';
  const FLH = (window.FLH = window.FLH || {});
  const synth = window.speechSynthesis;
  const buffers = new Map(); // recording id -> decoded audio
  let ctx = null;
  let playing = null; // { cancel }

  function context() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      // Lets iPhones and iPads play sound with the mute switch on.
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    }
    return ctx;
  }

  /* Browsers only allow sound after a tap: call this from a click handler. */
  function unlock() {
    if (context().state !== 'running') context().resume().catch(() => {});
  }

  /* Decode a recording. Rejects when the browser cannot play the file. */
  async function prepare(id, blob) {
    if (buffers.has(id)) return;
    const data = await blob.arrayBuffer();
    const buffer = await new Promise((resolve, reject) => {
      // Older Safari only has the callbacks. Newer browsers also return a promise.
      const result = context().decodeAudioData(data, resolve, reject);
      if (result) result.catch(() => {});
    });
    buffers.set(id, buffer);
  }

  function voice() {
    if (!synth) return null;
    const score = (v) => (v.localService ? 4 : 0) + (/^en[-_]US/i.test(v.lang) ? 2 : 0) + (v.default ? 1 : 0);
    return synth.getVoices().filter((v) => /^en/i.test(v.lang)).sort((a, b) => score(b) - score(a))[0] || null;
  }

  function stop() {
    if (playing) playing.cancel();
  }

  /* Runs one sound. The promise always settles, even if the browser never reports the end. */
  function track(start, silence, limitMs) {
    stop();
    return new Promise((resolve) => {
      let timer = 0;
      const job = { over: false };
      const finish = () => {
        if (job.over) return;
        job.over = true;
        clearTimeout(timer);
        if (playing === job) playing = null;
        resolve();
      };
      job.cancel = () => { finish(); silence(); };
      timer = setTimeout(job.cancel, limitMs);
      playing = job;
      start(finish, job);
    });
  }

  function playBuffer(buffer) {
    const source = context().createBufferSource();
    source.buffer = buffer;
    source.connect(context().destination);
    return track((done) => { source.onended = done; source.start(); },
      () => { try { source.stop(); } catch (_) { /* already ended */ } },
      buffer.duration * 1000 + 1500);
  }

  function speak(text) {
    if (!synth) return Promise.resolve();
    const line = new SpeechSynthesisUtterance(text);
    line.lang = 'en-US';
    line.rate = 0.85;
    line.pitch = 1.1;
    const chosen = voice();
    if (chosen) { line.voice = chosen; line.lang = chosen.lang; }
    return track((done, job) => {
      line.onend = line.onerror = done;
      FLH._line = line; // keep a reference: Chrome can lose the end event otherwise
      if (synth.speaking || synth.pending) {
        // Some browsers drop speech that starts right after a cancel.
        synth.cancel();
        setTimeout(() => { if (!job.over) synth.speak(line); }, 80);
      } else {
        synth.speak(line);
      }
    }, () => synth.cancel(), 4000 + text.length * 150);
  }

  /* Say a word once. Uses its recording when there is one, else Text-to-Speech. */
  function say(word) {
    const buffer = word.audio && buffers.get(word.audio.id);
    return buffer ? playBuffer(buffer) : speak(word.text.trim());
  }

  function note(freq, at, length, type, volume) {
    const c = context();
    const t = c.currentTime + at;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + length + 0.05);
  }

  const cheer = () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.09, 0.4, 'triangle', 0.22));
  const oops = () => [262, 220].forEach((f, i) => note(f, i * 0.13, 0.24, 'sine', 0.16));
  const fanfare = () => [[523, 0], [523, 0.15], [523, 0.3], [698, 0.45], [880, 0.65], [1047, 0.85], [698, 0.85], [880, 0.85]]
    .forEach(([f, at]) => note(f, at, at === 0.85 ? 1.3 : 0.3, 'triangle', 0.17));

  if (synth) synth.getVoices(); // starts loading the voice list

  FLH.audio = { unlock, prepare, say, stop, cheer, oops, fanfare, hasEnglishVoice: () => !!voice() };
})();
