(() => {
  'use strict';

  const DATA = JSON.parse(document.getElementById('neuro-data').textContent);
  const Q_BY_ID = new Map(DATA.questions.map((q) => [q.id, q]));
  const SEC_BY_ID = new Map(DATA.sections.map((s) => [s.id, s]));

  const APP_VERSION = '1.0.1';
  const STORAGE_BASE = 'neurotoon_3d_state_v1';
  const AUTH_KEY = 'neurotoon_auth_v1';
  const RELEASE_DISMISS_KEY = 'neurotoon_rel_dismiss_v101';
  const STARTER_DISMISS_KEY = 'neurotoon_starter_dismiss_v101';
  const DOC_SHARE_URL = 'https://docs.google.com/document/d/1MSAZvyD7OTt1TfBflcGl0dBXeciBslT2BVNu2uvI7QQ/edit?tab=t.0';
  const APP_DEFAULT_URL = 'https://thepixelguys.github.io/neurotoon-3d/';
  const PUBLIC_URL_KEY = 'neurotoon_public_url_v1';
  const DAILY_GOAL = 50;

  const AVATARS = [
    { id: 'sparky', name: 'Bé Nơ-ron', bg: '#FFD147' },
    { id: 'cat', name: 'Mèo Bác Sĩ', bg: '#FF9F1C' },
    { id: 'owl', name: 'Cú Đêm', bg: '#7C5CFF' },
    { id: 'bear', name: 'Gấu Não To', bg: '#35B5FF' },
    { id: 'bunny', name: 'Thỏ Thần Tốc', bg: '#FF4D79' },
    { id: 'fox', name: 'Cáo Luria', bg: '#00B884' },
  ];

  function avatarSvg(id, size = 44) {
    const map = {
      sparky: `<circle cx="24" cy="24" r="20" fill="#FFD147" stroke="#1E1B2E" stroke-width="3"/><path d="M9 12 L15 17 M39 12 L33 17 M24 4 L24 9" stroke="#1E1B2E" stroke-width="2.6" stroke-linecap="round"/><circle cx="18" cy="23" r="2.6" fill="#1E1B2E"/><circle cx="30" cy="23" r="2.6" fill="#1E1B2E"/><path d="M18 30 Q24 35 30 30" fill="none" stroke="#1E1B2E" stroke-width="2.6" stroke-linecap="round"/>`,
      cat: `<path d="M9 19 L11 6 L20 13 H28 L37 6 L39 19 C41 29 35 41 24 41 C13 41 7 29 9 19 Z" fill="#FFB347" stroke="#1E1B2E" stroke-width="2.8" stroke-linejoin="round"/><circle cx="18" cy="24" r="2.5" fill="#1E1B2E"/><circle cx="30" cy="24" r="2.5" fill="#1E1B2E"/><path d="M21 29 L24 31 L27 29" fill="none" stroke="#1E1B2E" stroke-width="2.4" stroke-linecap="round"/><rect x="17" y="6" width="14" height="6" rx="2" fill="#FFF" stroke="#1E1B2E" stroke-width="2"/><path d="M24 7 V11 M22 9 H26" stroke="#FF5A36" stroke-width="2"/>`,
      owl: `<circle cx="24" cy="25" r="18" fill="#8C73FF" stroke="#1E1B2E" stroke-width="2.8"/><path d="M10 12 L17 17 M38 12 L31 17" stroke="#1E1B2E" stroke-width="3" stroke-linecap="round"/><circle cx="17.5" cy="23" r="6" fill="#FFF" stroke="#1E1B2E" stroke-width="2.4"/><circle cx="30.5" cy="23" r="6" fill="#FFF" stroke="#1E1B2E" stroke-width="2.4"/><circle cx="17.5" cy="23" r="2.3" fill="#1E1B2E"/><circle cx="30.5" cy="23" r="2.3" fill="#1E1B2E"/><path d="M21 28 L24 33 L27 28 Z" fill="#FFD147" stroke="#1E1B2E" stroke-width="2"/>`,
      bear: `<circle cx="11" cy="13" r="6" fill="#35B5FF" stroke="#1E1B2E" stroke-width="2.6"/><circle cx="37" cy="13" r="6" fill="#35B5FF" stroke="#1E1B2E" stroke-width="2.6"/><circle cx="24" cy="26" r="17" fill="#5CC4FF" stroke="#1E1B2E" stroke-width="2.8"/><ellipse cx="24" cy="30" rx="7" ry="5.5" fill="#FFF4DC" stroke="#1E1B2E" stroke-width="2"/><circle cx="17.5" cy="22" r="2.4" fill="#1E1B2E"/><circle cx="30.5" cy="22" r="2.4" fill="#1E1B2E"/><circle cx="24" cy="28" r="2.3" fill="#1E1B2E"/>`,
      bunny: `<ellipse cx="16" cy="13" rx="4.5" ry="10" fill="#FF6B93" stroke="#1E1B2E" stroke-width="2.6"/><ellipse cx="32" cy="13" rx="4.5" ry="10" fill="#FF6B93" stroke="#1E1B2E" stroke-width="2.6"/><circle cx="24" cy="28" r="15.5" fill="#FF8AA8" stroke="#1E1B2E" stroke-width="2.8"/><circle cx="18.5" cy="26" r="2.3" fill="#1E1B2E"/><circle cx="29.5" cy="26" r="2.3" fill="#1E1B2E"/><path d="M20 32 Q24 36 28 32" fill="none" stroke="#1E1B2E" stroke-width="2.4" stroke-linecap="round"/>`,
      fox: `<path d="M8 10 L18 16 H30 L40 10 L38 28 L24 41 L10 28 Z" fill="#00B884" stroke="#1E1B2E" stroke-width="2.8" stroke-linejoin="round"/><path d="M12 28 L24 40 L36 28 Q24 33 12 28 Z" fill="#FFF4DC"/><circle cx="18" cy="24" r="2.4" fill="#1E1B2E"/><circle cx="30" cy="24" r="2.4" fill="#1E1B2E"/><circle cx="24" cy="33" r="2.5" fill="#1E1B2E"/>`,
    };
    return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">${map[id] || map.sparky}</svg>`;
  }

  // ====== SAFE AUTH & MULTI-PROFILE STORAGE ======
  let authMem = null;
  let stateMem = {};

  function hashPass(user, pass) {
    const raw = `NT3D:${String(user).trim().toLowerCase()}:${String(pass)}`;
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < raw.length; i++) {
      const c = raw.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
    }
    return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
  }

  function loadAuth() {
    const blank = { currentUser: null, guestDismissed: false, remember: true, users: {} };
    try {
      const raw = localStorage.getItem(AUTH_KEY) || authMem;
      if (!raw) return blank;
      const parsed = JSON.parse(raw);
      return {
        currentUser: parsed.currentUser || null,
        guestDismissed: Boolean(parsed.guestDismissed),
        remember: parsed.remember !== false,
        users: parsed.users && typeof parsed.users === 'object' ? parsed.users : {},
      };
    } catch (_) {
      return blank;
    }
  }

  function saveAuth() {
    try {
      const str = JSON.stringify(auth);
      authMem = str;
      localStorage.setItem(AUTH_KEY, str);
    } catch (_) {}
  }

  const auth = loadAuth();

  function getActiveUserObj() {
    if (!auth.currentUser) return null;
    return auth.users[auth.currentUser] || null;
  }

  function getStateStorageKey(userKey = auth.currentUser) {
    return userKey ? `${STORAGE_BASE}__${userKey}` : STORAGE_BASE;
  }

  function makeBlankState() {
    const today = todayKey();
    return {
      theme: 'light',
      sound: true,
      xp: 0,
      streak: 1,
      lastDate: today,
      todayDate: today,
      todayCount: 0,
      bestExam: null,
      cleanExams: 0,
      bestCleanExam: null,
      dailyGoalHits: 0,
      medals: [],
      qMap: {},
    };
  }

  function loadState(userKey = auth.currentUser) {
    const today = todayKey();
    const key = getStateStorageKey(userKey);
    const blank = makeBlankState();
    try {
      const raw = localStorage.getItem(key) || stateMem[key];
      if (!raw) return blank;
      const parsed = JSON.parse(raw);
      const merged = Object.assign(blank, parsed);
      merged.qMap = parsed.qMap || {};
      merged.medals = Array.isArray(parsed.medals) ? parsed.medals : [];
      merged.cleanExams = Number(merged.cleanExams) || 0;
      merged.dailyGoalHits = Number(merged.dailyGoalHits) || 0;
      if (merged.todayDate !== today) {
        const yday = yesterdayKey();
        merged.streak = merged.lastDate === yday && merged.todayCount > 0 ? (merged.streak || 1) + 1 : (merged.lastDate === today ? merged.streak : 1);
        merged.todayDate = today;
        merged.todayCount = 0;
      }
      return merged;
    } catch (_) {
      return blank;
    }
  }

  function saveState() {
    const key = getStateStorageKey();
    try {
      state._savedAt = Date.now();
      const str = JSON.stringify(state);
      stateMem[key] = str;
      localStorage.setItem(key, str);
    } catch (_) {}
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function yesterdayKey() {
    const d = new Date(Date.now() - 86400000);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  let state = loadState();

  function switchAccountProgress(newUserKey) {
    saveState();
    auth.currentUser = newUserKey;
    saveAuth();
    state = loadState(newUserKey);
    ui.practice.session = null;
    ui.exam.phase = 'setup';
    applyTheme();
    updateTopHud();
    updateAuthHud();
    renderCurrentView();
  }

  function getQState(id) {
    if (!state.qMap[id]) {
      state.qMap[id] = { box: 0, seen: 0, ok: 0, bad: 0, due: 0, hospital: 0, star: false };
    }
    return state.qMap[id];
  }

  function recordOutcome(qId, isCorrect, quality) {
    const qs = getQState(qId);
    const now = Date.now();
    qs.seen += 1;
    state.todayCount = (state.todayCount || 0) + 1;
    state.lastDate = todayKey();

    if (isCorrect) {
      qs.ok += 1;
      qs.hospital = Math.max(0, (qs.hospital || 0) - 1);
      const qVal = quality || 3; // 2=lơ mơ, 3=nhớ tốt, 4=quá dễ
      if (qVal === 2) {
        qs.box = Math.max(1, Math.min(2, qs.box + 1));
        qs.due = now + 30 * 60 * 1000; // 30m
      } else if (qVal === 4) {
        qs.box = Math.min(4, Math.max(2, qs.box + 2));
        qs.due = now + (qs.box >= 4 ? 72 : 16) * 3600 * 1000;
      } else {
        qs.box = Math.min(4, Math.max(1, qs.box + 1));
        const hrs = qs.box === 1 ? 0.25 : qs.box === 2 ? 2 : qs.box === 3 ? 16 : 72;
        qs.due = now + hrs * 3600 * 1000;
      }
      state.xp += 10 + (qVal === 4 ? 4 : 0);
    } else {
      qs.bad += 1;
      qs.box = 1;
      qs.hospital = 2; // Cần trả lời đúng 2 lần để xuất viện
      qs.due = now + 2 * 60 * 1000; // Nhắc lại sau 2 phút
      state.xp += 2; // Khích lệ nỗ lực
    }
    if ((state.todayCount || 0) >= DAILY_GOAL) {
      state.dailyGoalHits = Math.max(state.dailyGoalHits || 0, 1);
    }
    saveState();
    updateTopHud();
    if (typeof evaluateMedals === 'function') evaluateMedals(true);
    if (typeof scheduleCloudSync === 'function') scheduleCloudSync();
  }

  // ====== CARTOON WEB AUDIO SFX ======
  let audioCtx = null;
  function playSfx(type) {
    if (!state.sound) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;

      const tone = (freq, dur, wave = 'triangle', start = 0, vol = 0.12) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, now + start);
        gain.gain.setValueAtTime(0.001, now + start);
        gain.gain.exponentialRampToValueAtTime(vol, now + start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.02);
      };

      if (type === 'pop') {
        tone(520, 0.07, 'sine', 0, 0.09);
      } else if (type === 'flip') {
        tone(360, 0.06, 'triangle', 0, 0.08);
        tone(540, 0.08, 'triangle', 0.04, 0.08);
      } else if (type === 'correct') {
        tone(523.25, 0.1, 'triangle', 0, 0.12);
        tone(659.25, 0.13, 'triangle', 0.07, 0.12);
      } else if (type === 'combo') {
        tone(523.25, 0.09, 'triangle', 0, 0.11);
        tone(659.25, 0.09, 'triangle', 0.06, 0.11);
        tone(783.99, 0.12, 'triangle', 0.12, 0.12);
        tone(1046.5, 0.18, 'sine', 0.18, 0.11);
      } else if (type === 'wrong') {
        tone(240, 0.14, 'sawtooth', 0, 0.08);
        tone(185, 0.18, 'sawtooth', 0.09, 0.08);
      } else if (type === 'victory') {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => tone(f, 0.16, 'triangle', idx * 0.08, 0.12));
      } else if (type === 'bell') {
        tone(880, 0.35, 'sine', 0, 0.13);
        tone(1320, 0.4, 'sine', 0.12, 0.1);
      }
    } catch (_) {}
  }

  // ====== CONFETTI BURST ======
  function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#FF5A36', '#00B884', '#FFD147', '#35B5FF', '#FF4D79', '#7C5CFF'];
    const parts = Array.from({ length: 65 }, () => ({
      x: canvas.width * (0.2 + Math.random() * 0.6),
      y: canvas.height * 0.35,
      vx: (Math.random() - 0.5) * 12,
      vy: -Math.random() * 11 - 3,
      w: 7 + Math.random() * 6,
      h: 6 + Math.random() * 6,
      c: colors[Math.floor(Math.random() * colors.length)],
      r: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.25,
    }));
    let frame = 0;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      parts.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35;
        p.r += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      frame += 1;
      if (frame < 95) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(tick);
  }

  // ====== CARTOON SVG ART ENGINE ======
  function sparkySvg(mood = 'happy', size = 68) {
    let eyes = `
      <circle cx="38" cy="44" r="4.2" fill="#1E1B2E"/>
      <circle cx="58" cy="44" r="4.2" fill="#1E1B2E"/>
      <circle cx="39.5" cy="42.5" r="1.4" fill="#FFF"/>
      <circle cx="59.5" cy="42.5" r="1.4" fill="#FFF"/>`;
    let mouth = `<path d="M40 54 Q48 62 56 54" fill="none" stroke="#1E1B2E" stroke-width="3.2" stroke-linecap="round"/>`;
    if (mood === 'thinking') {
      eyes = `
        <circle cx="38" cy="43" r="4" fill="#1E1B2E"/>
        <path d="M53 43 Q58 39 63 43" fill="none" stroke="#1E1B2E" stroke-width="3" stroke-linecap="round"/>`;
      mouth = `<path d="M43 56 Q49 54 54 57" fill="none" stroke="#1E1B2E" stroke-width="3" stroke-linecap="round"/>`;
    } else if (mood === 'shocked') {
      eyes = `
        <circle cx="38" cy="43" r="5" fill="#FFF" stroke="#1E1B2E" stroke-width="2.5"/>
        <circle cx="38" cy="43" r="2" fill="#1E1B2E"/>
        <circle cx="58" cy="43" r="5" fill="#FFF" stroke="#1E1B2E" stroke-width="2.5"/>
        <circle cx="58" cy="43" r="2" fill="#1E1B2E"/>`;
      mouth = `<ellipse cx="48" cy="56" rx="4.5" ry="5.5" fill="#FF4D79" stroke="#1E1B2E" stroke-width="2.4"/>`;
    } else if (mood === 'cool') {
      eyes = `
        <rect x="30" y="38" width="15" height="10" rx="3" fill="#1E1B2E"/>
        <rect x="51" y="38" width="15" height="10" rx="3" fill="#1E1B2E"/>
        <line x1="45" y1="42" x2="51" y2="42" stroke="#1E1B2E" stroke-width="3"/>`;
      mouth = `<path d="M41 55 Q49 61 57 53" fill="none" stroke="#1E1B2E" stroke-width="3.2" stroke-linecap="round"/>`;
    } else if (mood === 'sleepy') {
      eyes = `
        <path d="M33 45 Q38 49 43 45" fill="none" stroke="#1E1B2E" stroke-width="3" stroke-linecap="round"/>
        <path d="M53 45 Q58 49 63 45" fill="none" stroke="#1E1B2E" stroke-width="3" stroke-linecap="round"/>`;
      mouth = `<circle cx="48" cy="56" r="3" fill="#1E1B2E"/>`;
    }
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 96 96" aria-hidden="true">
        <!-- Dendrite arms -->
        <path d="M24 34 L10 22 M18 48 L6 52 M25 63 L12 74 M72 34 L86 22 M78 48 L90 52 M71 63 L84 74 M48 20 L48 6 M36 22 L28 10 M60 22 L68 10"
              stroke="#1E1B2E" stroke-width="4" stroke-linecap="round"/>
        <path d="M48 74 L48 92" stroke="#1E1B2E" stroke-width="6" stroke-linecap="round"/>
        <rect x="43" y="77" width="10" height="8" rx="3" fill="#35B5FF" stroke="#1E1B2E" stroke-width="2"/>
        <!-- Neuron Soma -->
        <circle cx="48" cy="48" r="27" fill="#FFD147" stroke="#1E1B2E" stroke-width="3.5"/>
        <!-- Cheeks -->
        <circle cx="31" cy="51" r="4" fill="#FF7A99" opacity="0.65"/>
        <circle cx="65" cy="51" r="4" fill="#FF7A99" opacity="0.65"/>
        ${eyes}
        ${mouth}
      </svg>`;
  }

  function chapterIconSvg(iconKey, color) {
    const icons = {
      neuron: `<svg width="24" height="24" viewBox="0 0 32 32"><path d="M6 8 L11 13 M6 22 L11 19 M26 10 L21 14 M16 22 L16 30" stroke="#1E1B2E" stroke-width="2.5" stroke-linecap="round"/><circle cx="16" cy="15" r="7" fill="${color}" stroke="#1E1B2E" stroke-width="2.5"/><circle cx="16" cy="15" r="2.2" fill="#FFF"/></svg>`,
      brain: `<svg width="24" height="24" viewBox="0 0 32 32"><path d="M10 22 C6 22 5 17 7 14 C6 10 10 7 14 8 C16 6 21 7 22 10 C26 10 27 15 24 18 C25 21 21 24 17 22 Z" fill="${color}" stroke="#1E1B2E" stroke-width="2.4"/><line x1="16" y1="8" x2="16" y2="23" stroke="#1E1B2E" stroke-width="2"/></svg>`,
      sensory: `<svg width="24" height="24" viewBox="0 0 32 32"><path d="M4 16 Q16 6 28 16 Q16 26 4 16 Z" fill="#FFF" stroke="#1E1B2E" stroke-width="2.4"/><circle cx="16" cy="16" r="5" fill="${color}" stroke="#1E1B2E" stroke-width="2"/><circle cx="16" cy="16" r="2" fill="#1E1B2E"/></svg>`,
      heart: `<svg width="24" height="24" viewBox="0 0 32 32"><path d="M16 27 C16 27 5 20 5 12 C5 8 8 6 11.5 6 C14 6 15.5 7.5 16 9 C16.5 7.5 18 6 20.5 6 C24 6 27 8 27 12 C27 20 16 27 16 27 Z" fill="${color}" stroke="#1E1B2E" stroke-width="2.4"/></svg>`,
      sleep: `<svg width="24" height="24" viewBox="0 0 32 32"><path d="M21 6 A10 10 0 1 0 26 21 A8 8 0 1 1 21 6 Z" fill="${color}" stroke="#1E1B2E" stroke-width="2.4"/><path d="M21 8 L26 8 L21 13 L26 13" fill="none" stroke="#1E1B2E" stroke-width="2" stroke-linecap="round"/></svg>`,
      memory: `<svg width="24" height="24" viewBox="0 0 32 32"><rect x="6" y="7" width="20" height="18" rx="4" fill="${color}" stroke="#1E1B2E" stroke-width="2.4"/><path d="M11 13 H21 M11 18 H17" stroke="#FFF" stroke-width="2.4" stroke-linecap="round"/></svg>`,
      focus: `<svg width="24" height="24" viewBox="0 0 32 32"><circle cx="16" cy="16" r="10" fill="#FFF" stroke="#1E1B2E" stroke-width="2.4"/><circle cx="16" cy="16" r="6" fill="${color}" stroke="#1E1B2E" stroke-width="2"/><circle cx="16" cy="16" r="2" fill="#1E1B2E"/></svg>`,
      lab: `<svg width="24" height="24" viewBox="0 0 32 32"><path d="M12 6 H20 M14 6 V13 L8 25 A2 2 0 0 0 10 27 H22 A2 2 0 0 0 24 25 L18 13 V6" fill="${color}" stroke="#1E1B2E" stroke-width="2.4" stroke-linejoin="round"/></svg>`,
    };
    return icons[iconKey] || icons.neuron;
  }

  function bossAvatarSvg(secId) {
    const sec = SEC_BY_ID.get(secId) || DATA.sections[0];
    return `
      <svg width="52" height="52" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M14 18 L22 8 L32 16 L42 8 L50 18" fill="#FFD147" stroke="#1E1B2E" stroke-width="3" stroke-linejoin="round"/>
        <rect x="10" y="18" width="44" height="38" rx="14" fill="${sec.color}" stroke="#1E1B2E" stroke-width="3"/>
        <line x1="19" y1="29" x2="29" y2="33" stroke="#1E1B2E" stroke-width="3" stroke-linecap="round"/>
        <line x1="45" y1="29" x2="35" y2="33" stroke="#1E1B2E" stroke-width="3" stroke-linecap="round"/>
        <circle cx="24" cy="36" r="3.5" fill="#FFF" stroke="#1E1B2E" stroke-width="2"/>
        <circle cx="40" cy="36" r="3.5" fill="#FFF" stroke="#1E1B2E" stroke-width="2"/>
        <path d="M22 46 Q32 41 42 46" fill="none" stroke="#1E1B2E" stroke-width="3" stroke-linecap="round"/>
      </svg>`;
  }

  // ====== UTILITIES ======
  function escHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function stripVi(str) {
    return String(str || '')
      .replace(/⁺/g, '+')
      .replace(/[⁻−]/g, '-')
      .replace(/⁰/g, '0')
      .replace(/[¹₁]/g, '1')
      .replace(/[²₂]/g, '2')
      .replace(/[³₃]/g, '3')
      .replace(/[⁴₄]/g, '4')
      .replace(/ₖ/g, 'k')
      .replace(/α/g, 'alpha')
      .replace(/β/g, 'beta')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase();
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function showToast(msg) {
    const wrap = document.getElementById('toast-wrap');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function formatMinSec(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function getMetrics() {
    const now = Date.now();
    let seen = 0;
    let mastered = 0;
    let due = 0;
    let hospital = 0;
    let starred = 0;

    DATA.questions.forEach((q) => {
      const qs = state.qMap[q.id];
      if (!qs || !qs.seen) return;
      seen += 1;
      if (qs.box >= 3) mastered += 1;
      if (qs.due && qs.due <= now) due += 1;
      if ((qs.hospital || 0) > 0) hospital += 1;
      if (qs.star) starred += 1;
    });
    return { seen, mastered, due, hospital, starred, total: DATA.total };
  }

  function getScopeQuestions(scope) {
    const now = Date.now();
    if (scope === 'day1') return DATA.questions.filter((q) => q.d === 1);
    if (scope === 'day2') return DATA.questions.filter((q) => q.d === 2);
    if (scope === 'day3') return DATA.questions.filter((q) => q.d === 3);
    if (scope === 'due') return DATA.questions.filter((q) => {
      const qs = state.qMap[q.id];
      return qs && qs.seen > 0 && qs.due <= now;
    });
    if (scope === 'hospital') return DATA.questions.filter((q) => (state.qMap[q.id]?.hospital || 0) > 0);
    if (scope === 'star') return DATA.questions.filter((q) => state.qMap[q.id]?.star);
    if (scope.startsWith('sec')) {
      const sId = Number(scope.slice(3));
      return DATA.questions.filter((q) => q.s === sId);
    }
    return DATA.questions;
  }

  function pickSprintQueue(scope, size, preferShort = false) {
    let pool = getScopeQuestions(scope);
    if (!pool.length) pool = DATA.questions.slice();
    if (preferShort) {
      const concise = pool.filter((q) => q.op[q.a].length <= 65 && q.qp.length <= 135);
      if (concise.length >= 6) pool = concise;
    }
    // Prioritize unseen or due questions first, then shuffle cleanly
    const now = Date.now();
    const urgent = [];
    const rest = [];
    pool.forEach((q) => {
      const qs = state.qMap[q.id];
      if (!qs || qs.seen === 0 || (qs.hospital || 0) > 0 || (qs.due && qs.due <= now)) {
        urgent.push(q);
      } else {
        rest.push(q);
      }
    });
    const ordered = [...shuffle(urgent), ...shuffle(rest)];
    return ordered.slice(0, Math.min(size, ordered.length));
  }

  // ====== ACHIEVEMENT MEDALS (12 HUY CHƯƠNG) ======
  const MEDALS = [
    { id: 'first_spark', title: 'Khởi Động Nơ-ron', desc: 'Trả lời câu hỏi đầu tiên trên hành trình 3 ngày.', cond: 'Xem tối thiểu 1 câu', tier: 'bronze', color: '#FF9F1C', ico: '⚡', test: (_st, m) => m.seen >= 1 },
    { id: 'xp_100', title: 'Tia Lửa Điện Thế', desc: 'Tích lũy 100 điểm XP qua luyện tập & thi thử.', cond: 'Đạt ≥ 100 XP', tier: 'bronze', color: '#FF6B4A', ico: '🔥', test: (st) => (st.xp || 0) >= 100 },
    { id: 'xp_500', title: 'Xung Thần Kinh Vàng', desc: 'Chạm mốc 500 XP luyện tập bền bỉ.', cond: 'Đạt ≥ 500 XP', tier: 'silver', color: '#35B5FF', ico: '💫', test: (st) => (st.xp || 0) >= 500 },
    { id: 'xp_1000', title: 'Thần Tốc 1000 XP', desc: 'Bứt phá mốc 1000 XP siêu tốc trong 3 ngày.', cond: 'Đạt ≥ 1000 XP', tier: 'gold', color: '#FFB800', ico: '👑', test: (st) => (st.xp || 0) >= 1000 },
    { id: 'daily_50', title: 'Chạm Đích Mỗi Ngày', desc: 'Hoàn thành đủ chỉ tiêu 50 lượt học trong một ngày.', cond: 'Đạt ≥ 50 lượt/ngày', tier: 'silver', color: '#00B884', ico: '🎯', test: (st) => (st.dailyGoalHits || 0) >= 1 || (st.todayCount || 0) >= DAILY_GOAL },
    { id: 'streak_3', title: 'Kỷ Luật 3 Ngày', desc: 'Duy trì chuỗi ôn tập liên tục đủ lộ trình 3 ngày.', cond: 'Chuỗi ≥ 3 ngày', tier: 'gold', color: '#FF4D79', ico: '🗓️', test: (st) => (st.streak || 1) >= 3 },
    { id: 'hosp_cure', title: 'Bác Sĩ Hồi Sức', desc: 'Đã rèn luyện và làm sạch Bệnh viện Câu Sai.', cond: 'Đã xem ≥ 15 câu & 0 câu sai chờ cấp cứu', tier: 'silver', color: '#FF4D79', ico: '🚑', test: (_st, m) => m.seen >= 15 && m.hospital === 0 },
    { id: 'day1_boss', title: 'Chinh Phục Ngày 1', desc: 'Thuộc toàn bộ Phần 1 + Phần 2 (160 câu nền tảng).', cond: 'Thuộc 160/160 câu Ngày 1', tier: 'gold', color: '#00B884', ico: '🧠', test: (st) => DATA.questions.filter((q) => q.d === 1).every((q) => (st.qMap[q.id]?.box || 0) >= 3) },
    { id: 'honest_exam', title: 'Sĩ Tử Trung Thực', desc: 'Hoàn thành bài Thi Thử với Chế độ Chống Gian Lận (0 vi phạm).', cond: 'Nộp 1 đề Thi thử hợp lệ (0 vi phạm)', tier: 'silver', color: '#00B884', ico: '🛡️', test: (st) => (st.cleanExams || 0) >= 1 },
    { id: 'exam_8', title: 'Vượt Vũ Môn 8+', desc: 'Đạt từ 8.0 điểm trở lên trong phòng Thi Thử hợp lệ.', cond: 'Thi thử hợp lệ ≥ 8.0/10', tier: 'gold', color: '#35B5FF', ico: '🏅', test: (st) => (st.bestCleanExam || 0) >= 8.0 },
    { id: 'exam_95', title: 'Thủ Khoa Synapse', desc: 'Chinh phục điểm số ≥ 9.5/10 ở phòng Thi Thử hợp lệ.', cond: 'Thi thử hợp lệ ≥ 9.5/10', tier: 'diamond', color: '#7C5CFF', ico: '💎', test: (st) => (st.bestCleanExam || 0) >= 9.5 },
    { id: 'master_489', title: 'Giáo Sư Luria', desc: 'Đưa toàn bộ 489/489 câu lên hộp SRS ≥ 3!', cond: 'Thuộc 489/489 câu', tier: 'diamond', color: '#7C5CFF', ico: '🏆', test: (_st, m) => m.mastered >= DATA.total },
  ];

  function medalSvg(medal, unlocked = true, size = 46) {
    const ringFill = !unlocked ? '#E5E0EE' : medal.tier === 'diamond' ? '#B99AFF' : medal.tier === 'gold' ? '#FFD147' : medal.tier === 'silver' ? '#7CE0FF' : '#FFB36B';
    const innerFill = !unlocked ? '#F4F1F8' : '#FFFDF7';
    const ribA = !unlocked ? '#BDB5CA' : medal.color;
    const ribB = !unlocked ? '#D3CCE0' : '#FF4D79';
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M15 4 L21 4 L23 16 L17 16 Z" fill="${ribA}" stroke="#1E1B2E" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M27 4 L33 4 L31 16 L25 16 Z" fill="${ribB}" stroke="#1E1B2E" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="24" cy="29" r="15" fill="${ringFill}" stroke="#1E1B2E" stroke-width="2.6"/>
        <circle cx="24" cy="29" r="11" fill="${innerFill}" stroke="#1E1B2E" stroke-width="1.8" stroke-dasharray="${unlocked ? 'none' : '3 2'}"/>
        <text x="24" y="34" text-anchor="middle" font-size="13">${unlocked ? medal.ico : '🔒'}</text>
      </svg>`;
  }

  function evaluateMedals(notify = true) {
    if (!Array.isArray(state.medals)) state.medals = [];
    const unlockedSet = new Set(state.medals);
    const m = getMetrics();
    const newly = [];
    MEDALS.forEach((md) => {
      if (!unlockedSet.has(md.id) && md.test(state, m)) {
        unlockedSet.add(md.id);
        newly.push(md);
      }
    });
    if (newly.length > 0) {
      state.medals = Array.from(unlockedSet);
      saveState();
      if (notify && !(currentView === 'exam' && ui.exam.phase === 'running')) {
        playSfx('victory');
        launchConfetti();
        showToast(`🏅 Mở khóa huy chương: ${newly[0].title}${newly.length > 1 ? ` (+${newly.length - 1})` : ''}!`);
      }
    }
    return newly;
  }

  // ====== NAVIGATION & THEME / SOUND / POMODORO ======
  let currentView = 'roadmap';
  let activeCleanup = null;

  const ui = {
    roadmap: { selectedMedal: null, releaseShown: true, starterHidden: false },
    guide: { step: 0 },
    practice: { scope: 'day1', mode: 'flash', size: 15, session: null },
    labs: { activeLab: 'ap', apPhase: 0, hotspot: 'hillock', autoMode: 'sym', sleepStage: 'N3', luriaBlock: 1, expRule: 0, mnemonicSec: 'all' },
    exam: { phase: 'setup', cfgSize: 20, cfgMins: 15, cfgScope: 'all', antiCheat: true, run: null, reviewFilter: 'all' },
    leaderboard: { sortBy: 'xp', query: '', syncing: false, lastSyncMsg: '', lastSyncTime: '', lastFetchMs: 0 },
    bank: { query: '', sec: 'all', filter: 'all', arch: 'all', hideAnswers: false, limit: 30 },
  };

  function isAntiCheatExamActive() {
    return currentView === 'exam' && ui.exam.phase === 'running' && Boolean(ui.exam.run?.antiCheat);
  }

  function cleanupActiveTimers() {
    if (typeof activeCleanup === 'function') {
      activeCleanup();
      activeCleanup = null;
    }
  }

  function switchView(view) {
    if (isAntiCheatExamActive() && view !== 'exam') {
      if (!window.confirm('🛡️ Chế độ chống gian lận đang bật! Nếu chuyển sang mục khác ngay lúc này, bài thi sẽ tự động nộp. Bạn có chắc muốn rời phòng thi?')) {
        return;
      }
      finishExamRun('Rời khỏi phòng thi khi đang bật chống gian lận');
      return;
    }
    cleanupActiveTimers();
    currentView = view;
    document.querySelectorAll('.nav-pill, .mobile-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === view);
    });
    playSfx('pop');
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function updateTopHud() {
    const xpEl = document.getElementById('hud-xp');
    const stEl = document.getElementById('hud-streak');
    if (xpEl) xpEl.textContent = String(state.xp || 0);
    if (stEl) stEl.textContent = String(state.streak || 1);
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme === 'dark' ? 'dark' : 'light');
    const tBtn = document.getElementById('theme-toggle-btn');
    if (tBtn) tBtn.textContent = state.theme === 'dark' ? '☀️' : '🌙';
    const sBtn = document.getElementById('sound-toggle-btn');
    if (sBtn) sBtn.textContent = state.sound ? '🔊' : '🔇';
  }

  // Pomodoro state
  const pomo = { workMins: 15, restMins: 3, isRest: false, secLeft: 15 * 60, running: false, timer: null };
  function syncPomoUI() {
    const txt = formatMinSec(pomo.secLeft);
    const pill = document.getElementById('pomo-pill-time');
    const big = document.getElementById('pomo-big-clock');
    const lbl = document.getElementById('pomo-phase-label');
    const btn = document.getElementById('pomo-open-btn');
    const startBtn = document.getElementById('pomo-start-btn');
    if (pill) pill.textContent = txt;
    if (big) big.textContent = txt;
    if (lbl) lbl.textContent = pomo.isRest ? '☕ Giờ Giải Lao Củng Cố Ký Ức' : '⚡ Chặng Tập Trung Sâu';
    if (btn) btn.classList.toggle('pomo-running', pomo.running);
    if (startBtn) startBtn.textContent = pomo.running ? '⏸ Tạm dừng' : '▶ Bắt đầu';
  }

  function togglePomo() {
    if (pomo.running) {
      clearInterval(pomo.timer);
      pomo.running = false;
    } else {
      pomo.running = true;
      pomo.timer = setInterval(() => {
        pomo.secLeft -= 1;
        if (pomo.secLeft <= 0) {
          playSfx('bell');
          pomo.isRest = !pomo.isRest;
          pomo.secLeft = (pomo.isRest ? pomo.restMins : pomo.workMins) * 60;
          showToast(pomo.isRest ? '☕ Xong chặng! Nghỉ ngắn để hải mã lưu bài nhé!' : '⚡ Hết giờ nghỉ! Bắt đầu chặng mới!');
        }
        syncPomoUI();
      }, 1000);
    }
    syncPomoUI();
  }

  // ====== BEGINNER GUIDE WALKTHROUGH MODAL (4 BƯỚC) ======
  const GUIDE_STEPS = [
    {
      title: '1/4 • Lộ Trình 3 Ngày & Học SRS Thông Minh',
      mood: 'happy',
      lead: 'Không cần học nhồi nhét! 489 câu đã được chia gọn theo nhịp 3 ngày (~163 câu/ngày).',
      bullets: [
        '🗺️ Mở tab <strong>Lộ trình</strong> và bấm nút đỏ <strong>⚡ Luyện ngay</strong> để học theo chặng 15 câu.',
        '🧠 Thẻ dễ được đẩy lịch ôn xa (16–72 giờ), thẻ hay nhầm được nhắc lại sau 2 phút.',
        '🍅 Bấm biểu tượng <strong>🍅 Pomodoro</strong> trên thanh công cụ để bật hẹn giờ học 15 phút / nghỉ 3 phút.',
      ],
    },
    {
      title: '2/4 • 5 Mini-Game Luyện Tập & Bệnh Viện Câu Sai',
      mood: 'cool',
      lead: 'Thay trắc nghiệm nhàm chán bằng 5 chế độ phản xạ và sơ đồ giải phẫu tương tác.',
      bullets: [
        '🎮 Chọn 1 trong 5 chế độ: <strong>Lật Thẻ, Đúng hay Bẫy, Ghép Cặp, Săn Từ Khóa, Đấu Boss</strong>.',
        '🚑 Mọi câu trả lời sai tự động vào <strong>Bệnh viện Câu Sai</strong> — trả lời đúng 2 lần liên tiếp để “xuất viện”.',
        '🎨 Ghé tab <strong>Sơ đồ</strong> để tương tác mô hình Điện thế hoạt động, Não 3D & 32 Mẹo nhớ siêu nhanh.',
      ],
    },
    {
      title: '3/4 • Phòng Thi Thử Chống Gian Lận 🛡️',
      mood: 'thinking',
      lead: 'Kiểm tra trình độ thực tế như phòng thi thật với chế độ bảo vệ nghiêm ngặt.',
      bullets: [
        '🛡️ Mặc định bật <strong>Chống Gian Lận</strong>: tự bật toàn màn hình, khóa sao chép / chuột phải / phím tắt tra cứu.',
        '⚠️ Nếu chuyển tab, mở app khác hoặc thoát màn hình, hệ thống cảnh báo ngay — đủ <strong>3 lần vi phạm tự nộp bài</strong>.',
        '✅ Nộp bài hợp lệ với <strong>0 vi phạm</strong> để được gắn dấu chuẩn & mở khóa huy chương danh dự!',
      ],
    },
    {
      title: '4/4 • Đồng Bộ Đám Mây, Đua Top & Săn 12 Huy Chương 🏅',
      mood: 'happy',
      lead: 'Học chung bạn bè ở xa, giữ nguyên 489 câu khi đổi máy và sưu tầm đủ 12 huy chương.',
      bullets: [
        '👤 Bấm <strong>Đăng nhập</strong> để đồng bộ <strong>XP + toàn bộ 489 câu</strong> lên đám mây hoặc lấy mã sao lưu <code>NT3D1...</code>.',
        '🏆 Vào tab <strong>Xếp hạng</strong> để xem bạn bè thật đang ở hạng mấy (tự cập nhật mỗi 10 giây).',
        '🏅 Hoàn thành các mốc XP, chuỗi ngày, Bệnh viện sai & Thi thử sạch để mở khóa đủ <strong>12 Huy Chương</strong>!',
      ],
    },
  ];

  function openGuideModal(step = 0) {
    if (isAntiCheatExamActive()) {
      showToast('🛡️ Đang bật chống gian lận — hãy nộp bài trước khi mở Hướng dẫn!');
      return;
    }
    ui.guide.step = Math.max(0, Math.min(GUIDE_STEPS.length - 1, Number(step) || 0));
    renderGuideModal();
    document.getElementById('guide-modal')?.classList.remove('hidden');
    playSfx('pop');
  }

  function closeGuideModal() {
    document.getElementById('guide-modal')?.classList.add('hidden');
  }

  function renderGuideModal() {
    const body = document.getElementById('guide-modal-body');
    if (!body) return;
    const idx = ui.guide.step || 0;
    const st = GUIDE_STEPS[idx];
    const isLast = idx === GUIDE_STEPS.length - 1;

    body.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px;">
        <h2 id="guide-modal-title" style="font-size:1.1rem;font-weight:900;">🎓 Chỉ Dẫn Nhanh Cho Người Mới</h2>
        <button id="guide-close-btn" class="icon-btn" type="button" aria-label="Đóng">✕</button>
      </div>
      <div class="guide-dots">
        ${GUIDE_STEPS.map((_, i) => `<span class="guide-dot ${i === idx ? 'active' : ''}"></span>`).join('')}
      </div>
      <div class="guide-illus">
        <div style="flex-shrink:0;">${sparkySvg(st.mood, 56)}</div>
        <div>
          <div style="font-size:0.95rem;font-weight:900;margin-bottom:3px;">${escHtml(st.title)}</div>
          <div style="font-size:0.81rem;font-weight:700;color:var(--muted);line-height:1.35;">${escHtml(st.lead)}</div>
        </div>
      </div>
      <div class="guide-bullets">
        ${st.bullets.map((b) => `<div class="guide-bullet-item">${b}</div>`).join('')}
      </div>
      <div style="display:flex;gap:8px;justify-content:space-between;align-items:center;">
        <button id="guide-prev-btn" class="btn btn-soft btn-sm" ${idx === 0 ? 'disabled' : ''} type="button">← Bước trước</button>
        ${!isLast
          ? `<button id="guide-next-btn" class="btn btn-primary btn-sm" style="flex:1;" type="button">Bước tiếp theo →</button>`
          : `<button id="guide-start-btn" class="btn btn-mint btn-sm" style="flex:1;" type="button">🚀 Bắt đầu học Ngày 1 ngay!</button>`}
      </div>`;

    document.getElementById('guide-close-btn')?.addEventListener('click', closeGuideModal);
    document.getElementById('guide-prev-btn')?.addEventListener('click', () => {
      if (ui.guide.step > 0) { ui.guide.step -= 1; renderGuideModal(); playSfx('pop'); }
    });
    document.getElementById('guide-next-btn')?.addEventListener('click', () => {
      if (ui.guide.step < GUIDE_STEPS.length - 1) { ui.guide.step += 1; renderGuideModal(); playSfx('pop'); }
    });
    document.getElementById('guide-start-btn')?.addEventListener('click', () => {
      closeGuideModal();
      ui.practice.scope = 'day1';
      ui.practice.session = null;
      switchView('practice');
    });
  }

  function isReleaseBannerDismissed() {
    if (!ui.roadmap.releaseShown) return true;
    try { return localStorage.getItem(RELEASE_DISMISS_KEY) === '1'; } catch (_) { return false; }
  }
  function isStarterDismissed() {
    if (ui.roadmap.starterHidden) return true;
    try { return localStorage.getItem(STARTER_DISMISS_KEY) === '1'; } catch (_) { return false; }
  }

  function renderMedalsCardInnerHtml() {
    const unlockedSet = new Set(Array.isArray(state.medals) ? state.medals : []);
    const selectedId = ui.roadmap.selectedMedal || MEDALS.find((md) => unlockedSet.has(md.id))?.id || MEDALS[0].id;
    const sel = MEDALS.find((md) => md.id === selectedId) || MEDALS[0];
    const selUnlocked = unlockedSet.has(sel.id);

    return `
      <div class="section-heading" style="margin:0;">
        <h2 style="margin:0;">🏅 Bộ Sưu Tập Huy Chương</h2>
        <span class="pill-tag" style="background:var(--sun);color:#1E1B2E;">${unlockedSet.size}/${MEDALS.length} huy chương</span>
      </div>
      <div class="medals-grid">
        ${MEDALS.map((md) => {
          const ok = unlockedSet.has(md.id);
          return `
            <button class="medal-tile ${ok ? `unlocked tier-${md.tier}` : 'locked'} ${md.id === sel.id ? 'selected' : ''}" data-medal-id="${md.id}" type="button">
              ${medalSvg(md, ok, 46)}
              <span class="medal-title">${escHtml(md.title)}</span>
            </button>`;
        }).join('')}
      </div>
      <div id="medal-detail-bar" class="medal-detail-bar">
        <div style="display:flex;align-items:center;gap:9px;min-width:0;flex:1;">
          <div style="flex-shrink:0;">${medalSvg(sel, selUnlocked, 36)}</div>
          <div style="min-width:0;">
            <div style="font-weight:900;">${escHtml(sel.title)} — <span style="font-weight:700;color:var(--muted);">${escHtml(sel.desc)}</span></div>
            <div style="font-size:0.76rem;font-weight:800;color:var(--muted);margin-top:2px;">Điều kiện: ${escHtml(sel.cond)}</div>
          </div>
        </div>
        <span class="pill-tag" style="background:${selUnlocked ? 'var(--mint)' : 'var(--paper-alt)'};color:${selUnlocked ? '#FFF' : 'var(--ink)'};">
          ${selUnlocked ? '✅ Đã mở khóa' : '🔒 Chưa mở'}
        </span>
      </div>`;
  }

  function refreshMedalsCardOnly() {
    const wrap = document.getElementById('medals-showcase-card');
    if (wrap) {
      wrap.innerHTML = renderMedalsCardInnerHtml();
      bindMedalsCardClicks();
    }
  }

  function bindMedalsCardClicks() {
    document.querySelectorAll('.medal-tile').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.roadmap.selectedMedal = btn.dataset.medalId;
        playSfx('pop');
        refreshMedalsCardOnly();
      });
    });
  }

  // ====== VIEW 1: 3-DAY ROADMAP ======
  function renderRoadmap() {
    const m = getMetrics();
    const pct = Math.round((m.mastered / m.total) * 100);
    const goalPct = Math.min(100, Math.round(((state.todayCount || 0) / DAILY_GOAL) * 100));

    const activeUser = getActiveUserObj();
    const who = activeUser ? `<strong>${escHtml(activeUser.name)}</strong>` : 'bạn';
    let mood = 'happy';
    let sparkyLine = `Chào ${who}! Chia nhỏ <strong>489 câu</strong> thành <strong>3 ngày</strong> (~163 câu/ngày), học theo chặng 15 câu sẽ nhớ cực sâu mà không ngán!`;
    if (m.hospital > 0) {
      mood = 'thinking';
      sparkyLine = `${who} ơi, Bệnh viện đang có <strong>${m.hospital} câu sai</strong> chờ cấp cứu! Chữa dứt điểm trước khi ngủ là hiệu quả nhất đó!`;
    } else if (m.due > 0) {
      mood = 'shocked';
      sparkyLine = `${who} ơi, có <strong>${m.due} thẻ SRS</strong> vừa chạm ngưỡng đường cong quên Ebbinghaus — ôn ngay 5 phút để khóa chặt vào trí nhớ dài hạn!`;
    } else if (m.mastered >= 150) {
      mood = 'cool';
      sparkyLine = `Quá đỉnh ${who}! Bạn đã làm chủ <strong>${m.mastered}/${m.total} câu (${pct}%)</strong>. Giữ nhịp độ này nhé!`;
    }

    // Recommend next unmastered chapter
    let recSec = DATA.sections[0];
    for (const sec of DATA.sections) {
      const sq = DATA.questions.filter((q) => q.s === sec.id);
      const done = sq.filter((q) => (state.qMap[q.id]?.box || 0) >= 3).length;
      if (done < sq.length) { recSec = sec; break; }
    }

    const daysHtml = DATA.days.map((d) => {
      const dayQs = DATA.questions.filter((q) => q.d === d.day);
      const dayMastered = dayQs.filter((q) => (state.qMap[q.id]?.box || 0) >= 3).length;
      const dayPct = Math.round((dayMastered / dayQs.length) * 100);

      const secRows = d.sections.map((sId) => {
        const sec = SEC_BY_ID.get(sId);
        const sq = DATA.questions.filter((q) => q.s === sId);
        const sMast = sq.filter((q) => (state.qMap[q.id]?.box || 0) >= 3).length;
        return `
          <div class="chapter-mini-row">
            <div class="chapter-ico-box" style="background:${sec.tint};">${chapterIconSvg(sec.icon, sec.color)}</div>
            <div class="chapter-mini-info">
              <div class="chapter-mini-name">P${sec.id}: ${escHtml(sec.short)}</div>
              <div class="chapter-mini-meta">${sMast}/${sq.length} câu thuộc</div>
            </div>
            <button class="btn btn-sm btn-sun start-sec-btn" data-sec="${sec.id}" type="button">Luyện ⚡</button>
          </div>`;
      }).join('');

      const blocksHtml = d.blocks.map((b) => `
        <div class="day-block-item"><span class="day-block-time">${escHtml(b.time)}:</span>${escHtml(b.task)}</div>
      `).join('');

      return `
        <article class="comic-card day-card">
          <div class="day-banner" style="background:${d.color};color:${d.day === 2 ? '#1E1B2E' : '#FFFFFF'};">
            <h3>${escHtml(d.title)}</h3>
            <p>${escHtml(d.subtitle)}</p>
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:0.78rem;font-weight:800;margin-bottom:4px;">
              <span>Tiến độ Ngày ${d.day}</span>
              <span>${dayMastered}/${dayQs.length} câu (${dayPct}%)</span>
            </div>
            <div class="meter-track"><div class="meter-fill" style="width:${dayPct}%;background:${d.color};"></div></div>
          </div>
          <div class="chapter-mini-list">${secRows}</div>
          <div class="day-blocks">${blocksHtml}</div>
          <button class="btn btn-soft start-day-btn" data-day="${d.day}" type="button" style="margin-top:auto;">
            🚀 Cày nhanh Ngày ${d.day} (15 câu)
          </button>
        </article>`;
    }).join('');

    const tricksHtml = DATA.scienceTricks.map((t) => `
      <div class="trick-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <span class="pill-tag" style="background:${t.color};color:#FFF;">${escHtml(t.badge)}</span>
        </div>
        <h3>${escHtml(t.title)}</h3>
        <p>${escHtml(t.summary)}</p>
        <div class="trick-how">👉 ${escHtml(t.how)}</div>
      </div>
    `).join('');

    const showRelease = !isReleaseBannerDismissed();
    const showStarter = m.seen < 5 && !isStarterDismissed();

    return `
      ${showRelease ? `
        <section id="release-banner" class="release-banner pop-in">
          <div class="release-head">
            <div style="min-width:0;">
              <div class="pill-tag" style="background:var(--coral);color:#FFF;margin-bottom:5px;">✨ MỚI NHẤT • PHIÊN BẢN v${APP_VERSION}</div>
              <div style="font-size:0.98rem;font-weight:900;">Cập nhật lớn NeuroToon 3D v${APP_VERSION} — Dễ dùng hơn, Chống gian lận &amp; Săn Huy Chương!</div>
            </div>
            <button id="rel-close-btn" class="release-close-btn" type="button" aria-label="Ẩn thông báo cập nhật">✕</button>
          </div>
          <div class="release-pills">
            <span class="pill-tag" style="background:var(--mint-soft);">🛡️ Thi thử Chống Gian Lận</span>
            <span class="pill-tag" style="background:var(--sun-soft);">🏅 12 Huy Chương Thành Tựu</span>
            <span class="pill-tag" style="background:var(--violet-soft);">🎓 Chỉ dẫn cho người mới</span>
            <span class="pill-tag" style="background:var(--paper-alt);">✨ Bố cục gọn &amp; ☁️ Đồng bộ 489 câu</span>
          </div>
          <div class="release-actions">
            <button id="rel-guide-btn" class="btn btn-sm btn-sun" type="button">🎓 Xem hướng dẫn nhanh</button>
            <button id="rel-exam-btn" class="btn btn-sm btn-mint" type="button">🛡️ Thử Thi Chống Gian Lận</button>
          </div>
        </section>` : ''}

      <section class="hero-grid">
        <div class="comic-card halftone hero-main">
          <div class="hero-top">
            <div style="width:100%;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                <button id="hero-rel-btn" class="pill-tag" style="background:var(--sun);color:#1E1B2E;cursor:pointer;" type="button">🚀 v${APP_VERSION} • Có gì mới?</button>
                <span class="pill-tag" style="background:var(--paper-alt);">489 câu chuẩn</span>
              </div>
              <h1 class="hero-h1">Bứt Phá 489 Câu Thần Kinh Trong 3 Ngày!</h1>
              <p class="hero-lead">Học nhanh nhớ lâu với 5 mini-game phản xạ, sơ đồ tương tác và lịch ôn lặp lại ngắt quãng khoa học.</p>
            </div>
          </div>
          <div class="mascot-box">
            <div class="mascot-svg">${sparkySvg(mood, 68)}</div>
            <div class="speech-bubble">
              <div style="font-size:0.74rem;font-weight:900;text-transform:uppercase;color:var(--muted);">Sparky — Bé Nơ-ron nhắc bài</div>
              <div>${sparkyLine}</div>
            </div>
          </div>
          <div style="display:grid;gap:9px;">
            <button id="hero-continue-btn" class="btn btn-primary hero-cta-primary" type="button">⚡ Luyện ngay P${recSec.id}: ${escHtml(recSec.short)}</button>
            <div class="hero-sub-actions">
              <button id="hero-due-btn" class="btn btn-sm btn-mint" type="button">🔄 SRS đến hạn (${m.due})</button>
              <button id="hero-hosp-btn" class="btn btn-sm btn-berry" type="button">🚑 Bệnh viện sai (${m.hospital})</button>
              <button id="hero-guide-btn" class="btn btn-sm btn-sky" type="button">🎓 Hướng dẫn</button>
            </div>
          </div>
        </div>

        <aside class="comic-card stats-panel">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <strong style="font-size:0.95rem;">🎯 Mức sẵn sàng đi thi</strong>
              <strong style="font-size:1.1rem;color:var(--mint);">${pct}%</strong>
            </div>
            <div class="meter-track"><div class="meter-fill" style="width:${pct}%;"></div></div>
            <div style="font-size:0.78rem;color:var(--muted);font-weight:700;margin-top:5px;">Đã thuộc ${m.mastered}/${m.total} câu (hộp SRS ≥ 3) • Đã xem ${m.seen} câu</div>
          </div>

          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <strong style="font-size:0.9rem;">📅 Chỉ tiêu hôm nay</strong>
              <span style="font-size:0.84rem;font-weight:900;">${state.todayCount || 0}/${DAILY_GOAL} lượt</span>
            </div>
            <div class="meter-track"><div class="meter-fill" style="width:${goalPct}%;background:var(--sun);"></div></div>
          </div>

          <div class="mini-kpi-row">
            <div class="mini-kpi"><div class="mini-kpi-val">${m.due}</div><div class="mini-kpi-lbl">Thẻ đến hạn</div></div>
            <div class="mini-kpi"><div class="mini-kpi-val" style="color:var(--berry);">${m.hospital}</div><div class="mini-kpi-lbl">Câu đang sai</div></div>
            <div class="mini-kpi"><div class="mini-kpi-val" style="color:var(--sky);">${state.bestExam ? state.bestExam + '/10' : '—'}</div><div class="mini-kpi-lbl">Thi thử cao nhất</div></div>
          </div>

          <div class="stats-actions-grid">
            <button id="hero-open-labs-btn" class="btn btn-sky btn-sm" type="button">🎨 Sơ Đồ</button>
            <button id="hero-open-lb-btn" class="btn btn-sun btn-sm" type="button">🏆 ${escHtml(getMyRankSummary())}</button>
            <button id="hero-share-qr-btn" class="btn btn-soft btn-sm" type="button">📲 Mã QR</button>
          </div>
        </aside>
      </section>

      ${showStarter ? `
        <section class="starter-card pop-in">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div>
              <strong style="font-size:1.02rem;">🌱 Bạn Mới Bắt Đầu? Chỉ 3 Bước Rất Đơn Giản!</strong>
              <div style="font-size:0.81rem;font-weight:700;color:var(--muted);">Làm theo đúng 3 bước này để nhớ chắc 489 câu chỉ trong 3 ngày:</div>
            </div>
            <div style="display:flex;gap:7px;align-items:center;">
              <button id="starter-guide-btn" class="btn btn-sm btn-sun" type="button">🎓 Hướng dẫn 4 bước</button>
              <button id="starter-dismiss-btn" class="btn btn-sm btn-soft" type="button">Đã hiểu ✕</button>
            </div>
          </div>
          <div class="starter-steps">
            <div class="starter-step">
              <div class="starter-num">1</div>
              <div>
                <div style="font-weight:900;font-size:0.88rem;">Bắt đầu từ Ngày 1</div>
                <div style="font-size:0.78rem;color:var(--muted);font-weight:700;">Bấm nút đỏ <strong>⚡ Luyện ngay</strong> hoặc chọn từng phần bên dưới theo chặng 15 câu.</div>
              </div>
            </div>
            <div class="starter-step">
              <div class="starter-num">2</div>
              <div>
                <div style="font-weight:900;font-size:0.88rem;">Học qua Mini-Game &amp; Sơ Đồ</div>
                <div style="font-size:0.78rem;color:var(--muted);font-weight:700;">Đổi 5 chế độ chống chán; câu sai tự vào <strong>🚑 Bệnh viện</strong> để ôn lại.</div>
              </div>
            </div>
            <div class="starter-step">
              <div class="starter-num">3</div>
              <div>
                <div style="font-weight:900;font-size:0.88rem;">Thi Thử &amp; Săn Huy Chương</div>
                <div style="font-size:0.78rem;color:var(--muted);font-weight:700;">Bật <strong>🛡️ Chống gian lận</strong> khi thi thử, mở khóa 12 huy chương &amp; đua Top!</div>
              </div>
            </div>
          </div>
        </section>` : ''}

      <section id="medals-showcase-card" class="comic-card medals-card">
        ${renderMedalsCardInnerHtml()}
      </section>

      <div class="section-heading">
        <h2>🗓️ Chiến Lược Chia Nhỏ 3 Ngày (Khoa học &amp; Không Quá Tải)</h2>
        <span class="pill-tag">160 + 167 + 162 = 489 câu</span>
      </div>
      <div class="days-grid">${daysHtml}</div>

      <details class="lb-advanced-details" style="margin-top:20px;">
        <summary>🧠 6 Thủ Thuật Học Nhanh Nhớ Dai Được Tích Hợp Sẵn ▾</summary>
        <div class="tricks-grid">${tricksHtml}</div>
      </details>
    `;
  }

  function bindRoadmapEvents() {
    document.getElementById('rel-close-btn')?.addEventListener('click', () => {
      ui.roadmap.releaseShown = false;
      try { localStorage.setItem(RELEASE_DISMISS_KEY, '1'); } catch (_) {}
      playSfx('pop');
      renderCurrentView();
    });
    document.getElementById('hero-rel-btn')?.addEventListener('click', () => {
      ui.roadmap.releaseShown = true;
      try { localStorage.removeItem(RELEASE_DISMISS_KEY); } catch (_) {}
      playSfx('pop');
      renderCurrentView();
    });
    document.getElementById('rel-guide-btn')?.addEventListener('click', () => openGuideModal(0));
    document.getElementById('rel-exam-btn')?.addEventListener('click', () => switchView('exam'));
    document.getElementById('hero-guide-btn')?.addEventListener('click', () => openGuideModal(0));
    document.getElementById('starter-guide-btn')?.addEventListener('click', () => openGuideModal(0));
    document.getElementById('starter-dismiss-btn')?.addEventListener('click', () => {
      ui.roadmap.starterHidden = true;
      try { localStorage.setItem(STARTER_DISMISS_KEY, '1'); } catch (_) {}
      playSfx('pop');
      renderCurrentView();
    });
    bindMedalsCardClicks();

    document.querySelectorAll('.start-sec-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.practice.scope = 'sec' + btn.dataset.sec;
        ui.practice.session = null;
        switchView('practice');
      });
    });
    document.querySelectorAll('.start-day-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.practice.scope = 'day' + btn.dataset.day;
        ui.practice.session = null;
        switchView('practice');
      });
    });
    document.getElementById('hero-continue-btn')?.addEventListener('click', () => {
      let recSec = 1;
      for (const sec of DATA.sections) {
        const sq = DATA.questions.filter((q) => q.s === sec.id);
        if (sq.some((q) => (state.qMap[q.id]?.box || 0) < 3)) { recSec = sec.id; break; }
      }
      ui.practice.scope = 'sec' + recSec;
      ui.practice.session = null;
      switchView('practice');
    });
    document.getElementById('hero-due-btn')?.addEventListener('click', () => {
      const m = getMetrics();
      if (m.due === 0) {
        showToast('Chưa có thẻ SRS nào đến hạn — luyện thêm thẻ mới nhé!');
        ui.practice.scope = 'day1';
      } else {
        ui.practice.scope = 'due';
      }
      ui.practice.mode = 'flash';
      ui.practice.session = null;
      switchView('practice');
    });
    document.getElementById('hero-hosp-btn')?.addEventListener('click', () => {
      const m = getMetrics();
      if (m.hospital === 0) {
        showToast('Tuyệt vời! Bệnh viện Câu Sai đang trống!');
        return;
      }
      ui.practice.scope = 'hospital';
      ui.practice.mode = 'boss';
      ui.practice.session = null;
      switchView('practice');
    });
    document.getElementById('hero-share-qr-btn')?.addEventListener('click', () => openQrModal());
    document.getElementById('hero-open-labs-btn')?.addEventListener('click', () => switchView('labs'));
    document.getElementById('hero-open-lb-btn')?.addEventListener('click', () => switchView('leaderboard'));
  }

  // ====== VIEW 2: PRACTICE ARENA (5 ANTI-BOREDOM MODES) ======
  const MODES_META = [
    { id: 'flash', ico: '⚡', name: 'Lật Thẻ Thần Tốc', desc: 'Active Recall + SRS' },
    { id: 'trap', ico: '🔥', name: 'Đúng hay Bẫy?', desc: 'Phản xạ 12 giây' },
    { id: 'match', ico: '🧩', name: 'Ghép Cặp Khái Niệm', desc: 'Nối nhanh siêu nhớ' },
    { id: 'cloze', ico: '✍️', name: 'Săn Từ Khóa', desc: 'Tự điền mỏ neo' },
    { id: 'boss', ico: '👾', name: 'Đấu Boss Trắc Nghiệm', desc: '50/50 + HP Boss' },
  ];

  function startPracticeSession() {
    const p = ui.practice;
    const queue = pickSprintQueue(p.scope, p.size, p.mode === 'match');
    p.session = {
      mode: p.mode,
      queue,
      idx: 0,
      xpEarned: 0,
      okCount: 0,
      badIds: [],
      combo: 0,
      done: false,
      // Mode-specific ephemeral state
      flipped: false,
      showHint: false,
      trapClaim: null,
      trapResolved: false,
      trapSec: 12,
      clozeTypeMode: false,
      clozePicked: null,
      clozeResolved: false,
      clozeChips: [],
      bossMaxHp: queue.length * 20,
      bossHp: queue.length * 20,
      hearts: 3,
      used5050: false,
      usedTip: false,
      eliminated: [],
      bossOpts: [],
      bossPicked: null,
      bossResolved: false,
      matchState: null,
    };
    prepareCurrentItem();
  }

  function prepareCurrentItem() {
    const sess = ui.practice.session;
    if (!sess || sess.idx >= sess.queue.length) {
      if (sess) {
        sess.done = true;
        playSfx('victory');
        launchConfetti();
      }
      return;
    }
    const q = sess.queue[sess.idx];
    sess.flipped = false;
    sess.showHint = false;
    sess.trapResolved = false;
    sess.trapSec = 12;
    sess.clozePicked = null;
    sess.clozeResolved = false;
    sess.clozeChips = shuffle(q.cz.chips);
    sess.used5050 = false;
    sess.usedTip = false;
    sess.eliminated = [];
    sess.bossPicked = null;
    sess.bossResolved = false;

    if (sess.mode === 'trap') {
      const isTrue = Math.random() < 0.5;
      const wrongIdxList = [0, 1, 2, 3].filter((i) => i !== q.a);
      const chosenIdx = isTrue ? q.a : wrongIdxList[Math.floor(Math.random() * wrongIdxList.length)];
      sess.trapClaim = { textHtml: q.o[chosenIdx], isTrue };
    }

    if (sess.mode === 'boss') {
      sess.bossOpts = shuffle([0, 1, 2, 3].map((origIdx) => ({
        origIdx,
        html: q.o[origIdx],
        isCorrect: origIdx === q.a,
      })));
    }

    if (sess.mode === 'match' && !sess.matchState) {
      setupMatchRound();
    }
  }

  function setupMatchRound() {
    const sess = ui.practice.session;
    const roundQs = sess.queue.slice(sess.idx, sess.idx + 4);
    if (!roundQs.length) {
      sess.done = true;
      playSfx('victory');
      launchConfetti();
      return;
    }
    const left = shuffle(roundQs.map((q) => ({ id: q.id, html: q.q })));
    const right = shuffle(roundQs.map((q) => ({ id: q.id, html: q.o[q.a] })));
    sess.matchState = {
      roundQs,
      left,
      right,
      selLeft: null,
      matchedIds: [],
      mistakes: 0,
      wrongPair: null,
    };
  }

  function renderPractice() {
    const p = ui.practice;
    if (!p.session) startPracticeSession();
    const sess = p.session;
    const m = getMetrics();

    const scopeOptions = [
      { v: 'day1', l: '📅 Ngày 1: Phần 1 + Phần 2 (160 câu)' },
      { v: 'day2', l: '📅 Ngày 2: Phần 3 + 4 + 5 (167 câu)' },
      { v: 'day3', l: '📅 Ngày 3: Phần 6 + 7 + 8 (162 câu)' },
      { v: 'all', l: '🌀 Trộn cả 8 Phần (489 câu)' },
      { v: 'due', l: `🔄 Thẻ SRS đến hạn (${m.due} câu)` },
      { v: 'hospital', l: `🚑 Bệnh viện Câu Sai (${m.hospital} câu)` },
      { v: 'star', l: `⭐ Câu đã gắn sao (${m.starred} câu)` },
      ...DATA.sections.map((s) => ({ v: 'sec' + s.id, l: `Phần ${s.id}: ${s.short}` })),
    ];

    const scopeHtml = `
      <div class="scope-bar">
        <select id="prac-scope-sel" class="select-comic" aria-label="Chọn phạm vi câu hỏi">
          ${scopeOptions.map((o) => `<option value="${o.v}" ${p.scope === o.v ? 'selected' : ''}>${escHtml(o.l)}</option>`).join('')}
        </select>
        <select id="prac-size-sel" class="select-comic" aria-label="Số câu mỗi chặng">
          ${[10, 15, 25].map((n) => `<option value="${n}" ${p.size === n ? 'selected' : ''}>Chặng ${n} câu</option>`).join('')}
        </select>
        <button id="prac-restart-btn" class="btn btn-sm btn-soft" type="button">🔀 Trộn chặng mới</button>
      </div>
      <div class="modes-grid">
        ${MODES_META.map((md) => `
          <button class="mode-card ${p.mode === md.id ? 'active' : ''}" data-mode="${md.id}" type="button">
            <span class="mode-ico">${md.ico}</span>
            <span class="mode-name">${md.name}</span>
            <span class="mode-desc">${md.desc}</span>
          </button>`).join('')}
      </div>`;

    if (sess.done) {
      const totalPlayed = sess.queue.length;
      const acc = totalPlayed ? Math.round((sess.okCount / totalPlayed) * 100) : 100;
      const uniqBad = Array.from(new Set(sess.badIds));
      return `${scopeHtml}
        <div class="arena-shell comic-card pop-in" style="text-align:center;">
          <div style="margin:0 auto 10px;">${sparkySvg(acc >= 75 ? 'cool' : 'thinking', 90)}</div>
          <h2 style="font-size:1.5rem;font-weight:900;">🎉 Hoàn Thành Chặng Luyện Tập!</h2>
          <p style="color:var(--muted);font-weight:700;margin-top:4px;">Bạn vừa nạp thêm kiến thức bằng phương pháp chủ động (Active Recall).</p>
          <div class="mini-kpi-row" style="margin:16px 0;">
            <div class="mini-kpi"><div class="mini-kpi-val" style="color:var(--mint);">${acc}%</div><div class="mini-kpi-lbl">Chính xác</div></div>
            <div class="mini-kpi"><div class="mini-kpi-val" style="color:var(--coral);">+${sess.xpEarned}</div><div class="mini-kpi-lbl">XP nhận được</div></div>
            <div class="mini-kpi"><div class="mini-kpi-val" style="color:var(--berry);">${uniqBad.length}</div><div class="mini-kpi-lbl">Câu cần ôn lại</div></div>
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            ${uniqBad.length > 0 ? `<button id="prac-retry-bad-btn" class="btn btn-berry" type="button">🚑 Chữa ngay ${uniqBad.length} câu sai</button>` : ''}
            <button id="prac-next-sprint-btn" class="btn btn-primary" type="button">🔥 Cày chặng tiếp theo →</button>
          </div>
        </div>`;
    }

    const q = sess.queue[sess.idx];
    const sec = SEC_BY_ID.get(q.s);
    const qs = getQState(q.id);
    const hudHtml = `
      <div class="arena-hud">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="pill-tag" style="background:${sec.tint};color:#1E1B2E;">Câu ${q.id} • P${sec.id}</span>
          <span class="pill-tag">Tiến độ: ${Math.min(sess.idx + 1, sess.queue.length)}/${sess.queue.length}</span>
          ${sess.combo >= 2 ? `<span class="pill-tag" style="background:var(--sun);color:#1E1B2E;">🔥 Combo x${sess.combo}</span>` : ''}
        </div>
        <button id="prac-star-btn" class="icon-btn" type="button" title="Gắn sao lưu ý">${qs.star ? '⭐' : '☆'}</button>
      </div>`;

    let bodyHtml = '';
    if (sess.mode === 'flash') {
      bodyHtml = `
        <div class="arena-shell">
          ${hudHtml}
          <div class="fc-stage">
            <div id="fc-card-el" class="fc-card ${sess.flipped ? 'flipped' : ''}">
              <div class="fc-face fc-front">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span class="pill-tag">⚡ Mặt trước • Hãy tự nhẩm đáp án</span>
                  <button id="fc-hint-btn" class="btn btn-sm btn-sun" type="button">💡 Gợi ý từ khóa</button>
                </div>
                <div class="q-stem">${q.q}</div>
                ${sess.showHint ? `<div class="tip-callout">🔍 Mỏ neo từ khóa: <strong>${escHtml(q.cz.ans)}</strong></div>` : ''}
                <div style="font-size:0.82rem;color:var(--muted);font-weight:800;text-align:center;">
                  👆 Chạm vào thẻ (hoặc nhấn phím Space) để lật xem đáp án &amp; mẹo nhớ
                </div>
              </div>
              <div class="fc-face fc-back">
                <div>
                  <span class="pill-tag" style="background:var(--mint);color:#FFF;">✅ Đáp án chuẩn</span>
                  <div style="font-size:1.18rem;font-weight:900;margin-top:10px;line-height:1.4;">${q.o[q.a]}</div>
                </div>
                <div class="tip-callout">🧠 <strong>Mẹo nhớ nhanh:</strong> ${escHtml(q.tip)}</div>
                <div>
                  <div style="font-size:0.78rem;font-weight:900;margin-bottom:6px;">Bạn nhớ câu này mức nào? (Phím 1–4)</div>
                  <div class="srs-ratings">
                    <button class="btn btn-sm btn-berry srs-rate-btn" data-rate="1" type="button">1. Quên sạch</button>
                    <button class="btn btn-sm btn-sun srs-rate-btn" data-rate="2" type="button">2. Lơ mơ</button>
                    <button class="btn btn-sm btn-sky srs-rate-btn" data-rate="3" type="button">3. Nhớ tốt</button>
                    <button class="btn btn-sm btn-mint srs-rate-btn" data-rate="4" type="button">4. Quá dễ</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div style="display:flex;justify-content:center;">
            <button id="fc-flip-btn" class="btn btn-soft" type="button">🔄 ${sess.flipped ? 'Xem lại câu hỏi' : 'Lật thẻ xem đáp án'}</button>
          </div>
        </div>`;
    } else if (sess.mode === 'trap') {
      const pctTime = Math.max(0, (sess.trapSec / 12) * 100);
      bodyHtml = `
        <div class="arena-shell comic-card pop-in">
          ${hudHtml}
          <div class="trap-timer-bar"><div id="trap-timer-fill" class="trap-timer-fill" style="width:${pctTime}%;"></div></div>
          <div class="q-stem">${q.q}</div>
          <div class="trap-claim-box">
            <div style="font-size:0.76rem;text-transform:uppercase;color:var(--muted);margin-bottom:4px;">Nhận định cần kiểm tra:</div>
            <div>${sess.trapClaim.textHtml}</div>
          </div>
          ${!sess.trapResolved ? `
            <div class="trap-actions">
              <button id="trap-btn-false" class="btn btn-berry" type="button">💣 BẪY ĐÓ! (Sai)</button>
              <button id="trap-btn-true" class="btn btn-mint" type="button">✅ CHUẨN XỊN! (Đúng)</button>
            </div>
          ` : `
            <div class="tip-callout" style="margin-top:14px;background:${sess.trapLastOk ? 'var(--mint-soft)' : 'var(--berry-soft)'};">
              <div style="font-weight:900;font-size:0.98rem;margin-bottom:4px;">
                ${sess.trapLastOk ? '🎯 Chính xác tuyệt đối!' : '💥 Rất tiếc, suýt dính bẫy!'}
                (${sess.trapClaim.isTrue ? 'Nhận định trên LÀ ĐÚNG' : 'Nhận định trên LÀ BẪY'})
              </div>
              <div>✅ Đáp án đúng: <strong>${q.o[q.a]}</strong></div>
              <div style="margin-top:5px;">🧠 ${escHtml(q.tip)}</div>
            </div>
            <button id="trap-next-btn" class="btn btn-primary" style="width:100%;margin-top:12px;" type="button">Câu tiếp theo →</button>
          `}
        </div>`;
    } else if (sess.mode === 'match') {
      const ms = sess.matchState;
      const donePairs = ms.matchedIds.length;
      const totalPairs = ms.roundQs.length;
      bodyHtml = `
        <div class="arena-shell comic-card pop-in">
          <div class="arena-hud">
            <span class="pill-tag">🧩 Ghép cặp nhanh • Vòng này: ${donePairs}/${totalPairs} cặp</span>
            <span class="pill-tag">Chặng: ${Math.min(sess.idx + donePairs, sess.queue.length)}/${sess.queue.length} câu</span>
          </div>
          <p style="font-size:0.86rem;color:var(--muted);font-weight:700;margin-bottom:12px;">
            Chạm 1 câu hỏi bên trái (vàng), rồi chạm đáp án tương ứng bên phải để nối cặp!
          </p>
          <div class="match-grid">
            <div class="match-col">
              ${ms.left.map((item) => {
                const isDone = ms.matchedIds.includes(item.id);
                const isSel = ms.selLeft === item.id;
                const isWrong = ms.wrongPair && ms.wrongPair[0] === item.id;
                return `<button class="match-tile match-left ${isDone ? 'matched' : ''} ${isSel ? 'selected' : ''} ${isWrong ? 'wrong-shake' : ''}" data-id="${item.id}" ${isDone ? 'disabled' : ''} type="button">
                  <span style="color:var(--coral);font-size:0.74rem;">Câu ${item.id}:</span> ${item.html}
                </button>`;
              }).join('')}
            </div>
            <div class="match-col">
              ${ms.right.map((item) => {
                const isDone = ms.matchedIds.includes(item.id);
                const isWrong = ms.wrongPair && ms.wrongPair[1] === item.id;
                return `<button class="match-tile match-right ${isDone ? 'matched' : ''} ${isWrong ? 'wrong-shake' : ''}" data-id="${item.id}" ${isDone ? 'disabled' : ''} type="button">
                  ${item.html}
                </button>`;
              }).join('')}
            </div>
          </div>
        </div>`;
    } else if (sess.mode === 'cloze') {
      let slotText = '_______';
      let slotCls = 'cloze-slot';
      if (sess.clozeResolved) {
        slotText = sess.clozeLastOk ? q.cz.ans : `${sess.clozePicked || '—'} → ${q.cz.ans}`;
        slotCls += sess.clozeLastOk ? ' filled-ok' : ' filled-bad';
      }
      bodyHtml = `
        <div class="arena-shell comic-card pop-in">
          ${hudHtml}
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
            <span class="pill-tag">✍️ Điền cụm từ khóa bị khuyết</span>
            <button id="cloze-type-toggle" class="btn btn-sm btn-soft" type="button">
              ${sess.clozeTypeMode ? '🎛️ Chuyển sang Chọn thẻ' : '⌨️ Tự gõ từ khóa'}
            </button>
          </div>
          <div class="q-stem">${q.q}</div>
          <div class="cloze-sentence">
            ${escHtml(q.cz.pre)}<span class="${slotCls}">${escHtml(slotText)}</span>${escHtml(q.cz.post)}
          </div>
          ${!sess.clozeResolved ? (
            sess.clozeTypeMode ? `
              <form id="cloze-type-form" style="display:flex;gap:8px;flex-wrap:wrap;">
                <input id="cloze-input" class="search-input" style="flex:1;min-width:180px;" placeholder="Gõ từ khóa còn thiếu..." autocomplete="off" />
                <button class="btn btn-primary" type="submit">Kiểm tra ✓</button>
              </form>
            ` : `
              <div class="chips-grid">
                ${sess.clozeChips.map((chip) => `
                  <button class="btn btn-soft cloze-chip-btn" data-chip="${escHtml(chip)}" type="button">${escHtml(chip)}</button>
                `).join('')}
              </div>
            `
          ) : `
            <div class="tip-callout" style="margin-top:10px;background:${sess.clozeLastOk ? 'var(--mint-soft)' : 'var(--berry-soft)'};">
              <div><strong>${sess.clozeLastOk ? '🌟 Chuẩn xác! Tự hoàn tất giúp nhớ gấp đôi!' : '💡 Không sao, xem ngay đáp án đúng:'}</strong> ${q.o[q.a]}</div>
              <div style="margin-top:5px;">🧠 ${escHtml(q.tip)}</div>
            </div>
            <button id="cloze-next-btn" class="btn btn-primary" style="width:100%;margin-top:12px;" type="button">Câu tiếp theo →</button>
          `}
        </div>`;
    } else if (sess.mode === 'boss') {
      const hpPct = Math.max(0, Math.round((sess.bossHp / sess.bossMaxHp) * 100));
      const heartsTxt = '❤️'.repeat(sess.hearts) + '🤍'.repeat(Math.max(0, 3 - sess.hearts));
      bodyHtml = `
        <div class="arena-shell comic-card pop-in">
          ${hudHtml}
          <div class="boss-banner">
            <div class="boss-avatar ${sess.bossJustHit ? 'hit' : ''}">${bossAvatarSvg(sec.id)}</div>
            <div style="flex:1;min-width:0;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong style="font-size:0.95rem;">👾 ${escHtml(sec.boss)}</strong>
                <span style="font-size:0.9rem;">${heartsTxt}</span>
              </div>
              <div style="font-size:0.75rem;color:var(--muted);font-weight:700;margin-bottom:5px;">${escHtml(sec.bossTag)}</div>
              <div class="meter-track"><div class="meter-fill" style="width:${hpPct}%;background:var(--berry);"></div></div>
            </div>
          </div>

          <div class="q-stem">${q.q}</div>

          ${!sess.bossResolved ? `
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
              <button id="boss-5050-btn" class="btn btn-sm btn-sun" ${sess.used5050 ? 'disabled' : ''} type="button">✂️ 50/50 Bỏ 2 nhiễu</button>
              <button id="boss-tip-btn" class="btn btn-sm btn-sky" ${sess.usedTip ? 'disabled' : ''} type="button">💡 Xem Mẹo Neo</button>
            </div>
          ` : ''}

          ${sess.usedTip ? `<div class="tip-callout" style="margin-top:10px;">🧠 <strong>Mẹo gợi ý:</strong> ${escHtml(q.tip)}</div>` : ''}

          <div class="options-list">
            ${sess.bossOpts.map((opt, i) => {
              const letter = ['A', 'B', 'C', 'D'][i];
              const isElim = sess.eliminated.includes(opt.origIdx);
              let cls = 'opt-btn boss-opt-btn';
              if (isElim) cls += ' eliminated';
              if (sess.bossResolved) {
                if (opt.isCorrect) cls += ' correct';
                else if (sess.bossPicked === opt.origIdx) cls += ' wrong';
              }
              return `<button class="${cls}" data-orig="${opt.origIdx}" ${(sess.bossResolved || isElim) ? 'disabled' : ''} type="button">
                <span class="opt-letter">${letter}</span>
                <span>${opt.html}</span>
              </button>`;
            }).join('')}
          </div>

          ${sess.bossResolved ? `
            <div class="tip-callout" style="margin-top:12px;">
              🧠 <strong>Giải thích &amp; Mẹo nhớ:</strong> ${escHtml(q.tip)}
            </div>
            <button id="boss-next-btn" class="btn btn-primary" style="width:100%;margin-top:12px;" type="button">
              ${sess.hearts <= 0 ? '💔 Hết tim — Xem tổng kết' : 'Đánh đòn tiếp theo →'}
            </button>
          ` : ''}
        </div>`;
    }

    return `${scopeHtml}${bodyHtml}`;
  }

  function bindPracticeEvents() {
    const p = ui.practice;
    const sess = p.session;

    document.getElementById('prac-scope-sel')?.addEventListener('change', (e) => {
      p.scope = e.target.value;
      startPracticeSession();
      renderCurrentView();
    });
    document.getElementById('prac-size-sel')?.addEventListener('change', (e) => {
      p.size = Number(e.target.value);
      startPracticeSession();
      renderCurrentView();
    });
    document.getElementById('prac-restart-btn')?.addEventListener('click', () => {
      startPracticeSession();
      renderCurrentView();
    });
    document.querySelectorAll('.mode-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        p.mode = btn.dataset.mode;
        startPracticeSession();
        playSfx('pop');
        renderCurrentView();
      });
    });

    if (!sess) return;
    if (sess.done) {
      document.getElementById('prac-next-sprint-btn')?.addEventListener('click', () => {
        startPracticeSession();
        renderCurrentView();
      });
      document.getElementById('prac-retry-bad-btn')?.addEventListener('click', () => {
        const badSet = Array.from(new Set(sess.badIds)).map((id) => Q_BY_ID.get(id)).filter(Boolean);
        p.session = {
          mode: 'boss',
          queue: badSet,
          idx: 0,
          xpEarned: 0,
          okCount: 0,
          badIds: [],
          combo: 0,
          done: false,
          bossMaxHp: badSet.length * 20,
          bossHp: badSet.length * 20,
          hearts: 3,
          eliminated: [],
          bossOpts: [],
          bossPicked: null,
          bossResolved: false,
        };
        p.mode = 'boss';
        prepareCurrentItem();
        renderCurrentView();
      });
      return;
    }

    const q = sess.queue[sess.idx];
    document.getElementById('prac-star-btn')?.addEventListener('click', () => {
      const qs = getQState(q.id);
      qs.star = !qs.star;
      saveState();
      playSfx('pop');
      renderCurrentView();
    });

    // Mode 1: Flashcard
    if (sess.mode === 'flash') {
      const flip = () => {
        sess.flipped = !sess.flipped;
        playSfx('flip');
        renderCurrentView();
      };
      document.getElementById('fc-card-el')?.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        flip();
      });
      document.getElementById('fc-flip-btn')?.addEventListener('click', flip);
      document.getElementById('fc-hint-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        sess.showHint = true;
        playSfx('pop');
        renderCurrentView();
      });
      document.querySelectorAll('.srs-rate-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const rate = Number(btn.dataset.rate);
          const ok = rate >= 2;
          recordOutcome(q.id, ok, rate);
          if (ok) { sess.okCount += 1; sess.combo += 1; sess.xpEarned += 10; playSfx(sess.combo >= 3 ? 'combo' : 'correct'); }
          else { sess.badIds.push(q.id); sess.combo = 0; sess.xpEarned += 2; playSfx('wrong'); }
          sess.idx += 1;
          prepareCurrentItem();
          renderCurrentView();
        });
      });

      // Touch swipe support on flashcard
      const fcEl = document.getElementById('fc-card-el');
      if (fcEl) {
        let sx = 0;
        let sy = 0;
        fcEl.addEventListener('touchstart', (e) => {
          if (e.touches.length !== 1) return;
          sx = e.touches[0].clientX;
          sy = e.touches[0].clientY;
        }, { passive: true });
        fcEl.addEventListener('touchend', (e) => {
          if (!e.changedTouches.length) return;
          const dx = e.changedTouches[0].clientX - sx;
          const dy = e.changedTouches[0].clientY - sy;
          if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            if (!sess.flipped) {
              flip();
            } else {
              const targetRate = dx > 0 ? 3 : 1;
              document.querySelector(`.srs-rate-btn[data-rate="${targetRate}"]`)?.click();
            }
          }
        }, { passive: true });
      }
    }

    // Mode 2: Swipe Trap
    if (sess.mode === 'trap') {
      let timerId = null;
      const resolveTrap = (userSaysTrue) => {
        if (sess.trapResolved) return;
        if (timerId) clearInterval(timerId);
        sess.trapResolved = true;
        const ok = userSaysTrue !== null && userSaysTrue === sess.trapClaim.isTrue;
        sess.trapLastOk = ok;
        recordOutcome(q.id, ok, ok ? 3 : 1);
        if (ok) {
          sess.okCount += 1;
          sess.combo += 1;
          sess.xpEarned += 12 + Math.min(8, sess.combo * 2);
          playSfx(sess.combo >= 3 ? 'combo' : 'correct');
        } else {
          sess.badIds.push(q.id);
          sess.combo = 0;
          sess.xpEarned += 2;
          playSfx('wrong');
        }
        renderCurrentView();
      };

      if (!sess.trapResolved) {
        timerId = setInterval(() => {
          sess.trapSec = Math.max(0, sess.trapSec - 0.1);
          const bar = document.getElementById('trap-timer-fill');
          if (bar) bar.style.width = `${(sess.trapSec / 12) * 100}%`;
          if (sess.trapSec <= 0) {
            resolveTrap(null);
          }
        }, 100);
        activeCleanup = () => clearInterval(timerId);

        const trapCard = document.querySelector('.arena-shell.comic-card');
        if (trapCard) {
          let tx = 0;
          let ty = 0;
          trapCard.addEventListener('touchstart', (e) => {
            if (e.touches.length !== 1) return;
            tx = e.touches[0].clientX;
            ty = e.touches[0].clientY;
          }, { passive: true });
          trapCard.addEventListener('touchend', (e) => {
            if (!e.changedTouches.length) return;
            const dx = e.changedTouches[0].clientX - tx;
            const dy = e.changedTouches[0].clientY - ty;
            if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
              resolveTrap(dx > 0);
            }
          }, { passive: true });
        }
      }

      document.getElementById('trap-btn-true')?.addEventListener('click', () => resolveTrap(true));
      document.getElementById('trap-btn-false')?.addEventListener('click', () => resolveTrap(false));
      document.getElementById('trap-next-btn')?.addEventListener('click', () => {
        sess.idx += 1;
        prepareCurrentItem();
        renderCurrentView();
      });
    }

    // Mode 3: Memory Match
    if (sess.mode === 'match') {
      const ms = sess.matchState;
      document.querySelectorAll('.match-left').forEach((btn) => {
        btn.addEventListener('click', () => {
          ms.selLeft = Number(btn.dataset.id);
          ms.wrongPair = null;
          playSfx('pop');
          renderCurrentView();
        });
      });
      document.querySelectorAll('.match-right').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (!ms.selLeft) {
            showToast('Chọn một câu ở cột trái trước nhé!');
            return;
          }
          const rightId = Number(btn.dataset.id);
          if (ms.selLeft === rightId) {
            ms.matchedIds.push(rightId);
            ms.selLeft = null;
            sess.okCount += 1;
            sess.combo += 1;
            sess.xpEarned += 12;
            recordOutcome(rightId, true, 3);
            playSfx(ms.matchedIds.length === ms.roundQs.length ? 'combo' : 'correct');
            if (ms.matchedIds.length === ms.roundQs.length) {
              setTimeout(() => {
                if (currentView !== 'practice' || ui.practice.mode !== 'match') return;
                sess.idx += ms.roundQs.length;
                sess.matchState = null;
                if (sess.idx >= sess.queue.length) {
                  sess.done = true;
                  playSfx('victory');
                  launchConfetti();
                } else {
                  setupMatchRound();
                }
                renderCurrentView();
              }, 420);
            } else {
              renderCurrentView();
            }
          } else {
            ms.mistakes += 1;
            ms.wrongPair = [ms.selLeft, rightId];
            sess.combo = 0;
            sess.badIds.push(ms.selLeft);
            recordOutcome(ms.selLeft, false, 1);
            ms.selLeft = null;
            playSfx('wrong');
            renderCurrentView();
          }
        });
      });
    }

    // Mode 4: Cloze
    if (sess.mode === 'cloze') {
      const submitCloze = (pickedStr) => {
        sess.clozeResolved = true;
        sess.clozePicked = pickedStr;
        const ok = stripVi(pickedStr).trim() === stripVi(q.cz.ans).trim();
        sess.clozeLastOk = ok;
        recordOutcome(q.id, ok, ok ? 3 : 1);
        if (ok) {
          sess.okCount += 1;
          sess.combo += 1;
          sess.xpEarned += 12;
          playSfx(sess.combo >= 3 ? 'combo' : 'correct');
        } else {
          sess.badIds.push(q.id);
          sess.combo = 0;
          sess.xpEarned += 2;
          playSfx('wrong');
        }
        renderCurrentView();
      };

      document.getElementById('cloze-type-toggle')?.addEventListener('click', () => {
        sess.clozeTypeMode = !sess.clozeTypeMode;
        playSfx('pop');
        renderCurrentView();
        document.getElementById('cloze-input')?.focus();
      });
      document.querySelectorAll('.cloze-chip-btn').forEach((btn) => {
        btn.addEventListener('click', () => submitCloze(btn.dataset.chip));
      });
      document.getElementById('cloze-type-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = document.getElementById('cloze-input')?.value || '';
        if (!val.trim()) return;
        submitCloze(val.trim());
      });
      document.getElementById('cloze-next-btn')?.addEventListener('click', () => {
        sess.idx += 1;
        prepareCurrentItem();
        renderCurrentView();
      });
    }

    // Mode 5: Boss Battle
    if (sess.mode === 'boss') {
      document.getElementById('boss-5050-btn')?.addEventListener('click', () => {
        if (sess.used5050) return;
        sess.used5050 = true;
        const wrongs = shuffle(sess.bossOpts.filter((o) => !o.isCorrect).map((o) => o.origIdx));
        sess.eliminated = wrongs.slice(0, 2);
        playSfx('pop');
        renderCurrentView();
      });
      document.getElementById('boss-tip-btn')?.addEventListener('click', () => {
        sess.usedTip = true;
        playSfx('pop');
        renderCurrentView();
      });
      document.querySelectorAll('.boss-opt-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = Number(btn.dataset.orig);
          sess.bossPicked = picked;
          sess.bossResolved = true;
          const ok = picked === q.a;
          recordOutcome(q.id, ok, ok ? 3 : 1);
          if (ok) {
            sess.okCount += 1;
            sess.combo += 1;
            sess.bossHp = Math.max(0, sess.bossHp - 20);
            sess.bossJustHit = true;
            sess.xpEarned += 14;
            playSfx(sess.combo >= 3 ? 'combo' : 'correct');
          } else {
            sess.badIds.push(q.id);
            sess.combo = 0;
            sess.hearts = Math.max(0, sess.hearts - 1);
            sess.bossJustHit = false;
            sess.xpEarned += 2;
            playSfx('wrong');
          }
          renderCurrentView();
        });
      });
      document.getElementById('boss-next-btn')?.addEventListener('click', () => {
        sess.bossJustHit = false;
        if (sess.hearts <= 0) {
          sess.done = true;
        } else {
          sess.idx += 1;
          prepareCurrentItem();
        }
        renderCurrentView();
      });
    }
  }

  // ====== VIEW 3: INTERACTIVE VISUAL LABS & 32 MNEMONICS ======
  const AP_PHASES = [
    { name: '1. Điện thế nghỉ', mv: '−70 mV', color: '#35B5FF', x: 55, y: 185, channels: 'Kênh rò K⁺ mở nhẹ • Bơm 3Na⁺ ra / 2K⁺ vào giữ chênh lệch nồng độ.', tip: 'Đừng nhầm: Bơm Na⁺/K⁺ KHÔNG trực tiếp tạo đỉnh xung mà giữ chênh lệch lâu dài!' },
    { name: '2. Đạt ngưỡng', mv: '−55 mV', color: '#FFD147', x: 135, y: 158, channels: 'Tổng hợp không gian/thời gian đủ mạnh → chạm mốc kích nổ kênh Na⁺.', tip: 'Hễ chạm −55 mV tại đoạn đầu sợi trục → tuân theo luật TẤT CẢ HOẶC KHÔNG!' },
    { name: '3. Khử cực nhanh', mv: '+30 mV', color: '#FF5A36', x: 205, y: 38, channels: 'Kênh Na⁺ mở ồ ạt → Na⁺ ĐI VÀO tế bào rất nhanh! (Trơ tuyệt đối).', tip: 'Sườn lên = Na⁺ VÀO. Kích mạnh hơn chỉ tăng TẦN SỐ xung, không tăng biên độ!' },
    { name: '4. Tái phân cực', mv: '−65 mV', color: '#00B884', x: 275, y: 176, channels: 'Kênh Na⁺ bất hoạt • Kênh K⁺ mở → K⁺ ĐI RA ngoài kéo điện thế xuống.', tip: 'Sườn xuống = K⁺ RA. Nhớ câu thần chú: “Lên Na⁺ vào – Xuống K⁺ ra”.' },
    { name: '5. Ưu phân cực', mv: '−80 mV', color: '#7C5CFF', x: 350, y: 206, channels: 'Kênh K⁺ đóng chậm → độ dẫn K⁺ còn cao tạm thời (Trơ tương đối).', tip: 'Trơ tương đối: vẫn phát được xung thứ 2 nếu dùng kích thích MẠNH HƠN bình thường!' },
  ];

  const HOTSPOTS = {
    dendrite: { title: 'Sợi nhánh & Gai sợi nhánh', sec: 1, desc: 'Tăng diện tích tiếp xúc synapse; gai sợi nhánh là các mấu nhỏ đón tin đầu vào từ nhiều neuron khác (tổng hợp không gian).' },
    hillock: { title: 'Đoạn đầu sợi trục (Axon Hillock)', sec: 1, desc: 'Nơi mật độ kênh Na⁺ cao nhất -> ĐIỆN THẾ HOẠT ĐỘNG thường khởi phát tại đây!' },
    myelin: { title: 'Vỏ Myelin & Eo Ranvier', sec: 1, desc: 'TƯ: Tế bào ít nhánh | Ngoại biên: Tế bào Schwann. Tăng điện trở màng giảm rò rỉ dòng -> xung tái sinh nhảy cóc tại Eo Ranvier!' },
    synapse: { title: 'Cúc tận cùng & Khe Synapse', sec: 1, desc: 'Túi synapse phóng chất dẫn truyền (Ca²⁺ vào kích thích); thụ thể sau synapse gắn kết tạo đáp ứng điện; Tế bào hình sao hỗ trợ thu dọn ngoại bào.' },
    brainstem: { title: 'Thân não: Trung – Cầu – Hành não', sec: 2, desc: 'TRUNG NÃO: Cống não & Củ não sinh tư (Trên=Thị giác, Dưới=Thính giác). CẦU NÃO: cầu nối. HÀNH NÃO: nhịp thở tự động, huyết áp, ho!' },
    cerebellum: { title: 'Tiểu não & Tế bào Purkinje', sec: 2, desc: 'Nằm phía sau cầu & hành não; dải giữa là Thùy nhộng; Tế bào Purkinje là đầu ra chủ yếu từ vỏ tiểu não (dùng GABA ức chế). Hỗ trợ phối hợp & sai số dự đoán.' },
    diencephalon: { title: 'Não trung gian & Rãnh trung tâm', sec: 2, desc: 'Đồi thị (trạm chuyển cảm giác) + Vùng dưới đồi (nội môi/tuyến yên). Rãnh trung tâm chia Hồi trước (Vận động) & Hồi sau (Cảm giác). Rễ tủy: Sau=Cảm giác, Trước=Vận động (31 đôi).' },
  };

  const LURIA_BLOCKS = {
    1: { name: 'Khối 1: Điều chỉnh thức tỉnh & Trương lực vỏ não', loc: 'Thân não, Hệ lưới (RAS), Đồi thị', color: '#FF5A36', desc: 'Giữ mức tỉnh táo ổn định để Khối 2 & Khối 3 hoạt động được. Thiếu thức tỉnh -> dễ bỏ sót tín hiệu hoặc ngủ gật.' },
    2: { name: 'Khối 2: Tiếp nhận, Phân tích & Lưu giữ thông tin', loc: 'Vỏ não sau: Thùy Chẩm, Thái dương, Đỉnh', color: '#35B5FF', desc: 'Giải mã thị giác, thính giác, xúc giác, ý nghĩa từ/hình ảnh và lưu giữ dữ liệu.' },
    3: { name: 'Khối 3: Lập chương trình, Điều chỉnh & Kiểm tra hành động', loc: 'Thùy trán (Đặc biệt Vỏ trán trước)', color: '#00B884', desc: 'Lên kế hoạch nhiều bước, ức chế thói quen sai, chuyển đổi quy tắc và tự giám sát kết quả với mục tiêu!' },
  };

  const EXP_RULES = [
    { name: '1. Chuẩn hóa Đường nền (Baseline)', ex: 'Đo ở cùng tư thế nghỉ trước mỗi lượt; chuẩn hóa đi cầu thang/vận động trước khi đo nhịp tim hồi hộp.' },
    { name: '2. Thiết kế Bắt chéo 2×2', ex: 'Phòng nóng lẫn với bài khó -> bắt chéo (Nóng/Mát × Khó/Dễ) để tách rạch ròi 2 nguồn ảnh hưởng!' },
    { name: '3. Khống chế Biến nhiễu ẩn', ex: 'Nhịp thở nhanh điều biến nhịp tim; thời gian nhìn ảnh lâu làm tăng trí nhớ -> phải cố định thời gian xem & hô hấp!' },
    { name: '4. Kết nối Chức năng ≠ Nhân quả', ex: 'Hai vùng đồng biến (BOLD) có thể do cùng nhận 1 nhịp kích thích chung! Cấu trúc = đường sợi; Chức năng = thống kê.' },
    { name: '5. Phân ly kép & BOLD hiệu quả', ex: 'Tổn thương A hỏng đọc giữ gọi tên, B ngược lại -> 2 thành phần xử lý khác nhau. Giảm BOLD + tăng tốc = xử lý gọn hơn!' },
  ];

  function renderLabs() {
    const lb = ui.labs;
    const tabs = [
      { id: 'ap', label: '⚡ Sóng Điện Thế & Bơm Na⁺/K⁺' },
      { id: 'anatomy', label: '🧠 Bản Đồ Neuron & Giải Phẫu' },
      { id: 'auto', label: '⚖️ Tự Chủ & Giấc Ngủ' },
      { id: 'luria', label: '🏛️ Luria & 5 Thần Chú Thí Nghiệm' },
    ];

    let labContent = '';
    if (lb.activeLab === 'ap') {
      const ph = AP_PHASES[lb.apPhase];
      labContent = `
        <div class="lab-grid">
          <div class="svg-lab-box">
            <svg viewBox="0 0 420 245" aria-label="Biểu đồ điện thế hoạt động">
              <line x1="35" y1="20" x2="35" y2="225" stroke="currentColor" stroke-width="2"/>
              <line x1="35" y1="185" x2="405" y2="185" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 5" opacity="0.5"/>
              <line x1="35" y1="158" x2="405" y2="158" stroke="#FF5A36" stroke-width="1.5" stroke-dasharray="4 4"/>
              <text x="6" y="189" font-size="11" font-weight="800" fill="currentColor">-70</text>
              <text x="6" y="161" font-size="11" font-weight="800" fill="#FF5A36">-55</text>
              <text x="6" y="42" font-size="11" font-weight="800" fill="currentColor">+30</text>
              <path d="M 35 185 L 105 185 Q 130 185 142 156 L 195 40 Q 205 26 215 44 L 285 185 Q 325 215 365 198 L 405 185"
                    fill="none" stroke="#1E1B2E" stroke-width="6" stroke-linecap="round"/>
              <path d="M 35 185 L 105 185 Q 130 185 142 156 L 195 40 Q 205 26 215 44 L 285 185 Q 325 215 365 198 L 405 185"
                    fill="none" stroke="${ph.color}" stroke-width="3.5" stroke-linecap="round"/>
              ${AP_PHASES.map((p, idx) => `
                <circle class="hotspot-btn ap-dot-btn" data-ph="${idx}" cx="${p.x}" cy="${p.y}" r="${idx === lb.apPhase ? 12 : 8}"
                        fill="${idx === lb.apPhase ? p.color : '#FFF'}" stroke="#1E1B2E" stroke-width="3"/>
              `).join('')}
            </svg>
            <div class="phase-pills">
              ${AP_PHASES.map((p, idx) => `
                <button class="btn btn-sm ${idx === lb.apPhase ? 'btn-sun' : 'btn-soft'} ap-dot-btn" data-ph="${idx}" type="button">${escHtml(p.name)}</button>
              `).join('')}
            </div>
          </div>
          <div class="comic-card" style="background:var(--card-alt);">
            <span class="pill-tag" style="background:${ph.color};color:#FFF;">${escHtml(ph.name)}</span>
            <div style="font-size:2rem;font-weight:900;margin:8px 0;">${escHtml(ph.mv)}</div>
            <p style="font-weight:800;margin-bottom:10px;">${escHtml(ph.channels)}</p>
            <div class="tip-callout">🧠 ${escHtml(ph.tip)}</div>
            <button class="btn btn-primary lab-prac-btn" data-sec="1" style="width:100%;margin-top:12px;" type="button">⚡ Luyện ngay Phần 1 (83 câu)</button>
          </div>
        </div>`;
    } else if (lb.activeLab === 'anatomy') {
      const hs = HOTSPOTS[lb.hotspot];
      labContent = `
        <div class="lab-grid">
          <div class="svg-lab-box">
            <svg viewBox="0 0 430 245" aria-label="Sơ đồ Neuron và Giải phẫu Não">
              <!-- Neuron left -->
              <text x="15" y="22" font-size="12" font-weight="900" fill="currentColor">1. NEURON (Bấm để xem)</text>
              <path d="M55 70 L28 50 M48 92 L22 96 M58 112 L34 134" stroke="#1E1B2E" stroke-width="3.5" stroke-linecap="round"/>
              <circle class="hotspot-btn hs-btn" data-hs="dendrite" cx="35" cy="90" r="17" fill="#FF9F1C" opacity="0.85" stroke="#1E1B2E" stroke-width="2.5"/>
              <circle cx="75" cy="92" r="24" fill="#FFD147" stroke="#1E1B2E" stroke-width="3"/>
              <circle class="hotspot-btn hs-btn" data-hs="hillock" cx="104" cy="92" r="10" fill="#FF5A36" stroke="#1E1B2E" stroke-width="2.5"/>
              <line x1="112" y1="92" x2="210" y2="92" stroke="#1E1B2E" stroke-width="5"/>
              <rect class="hotspot-btn hs-btn" data-hs="myelin" x="122" y="80" width="32" height="24" rx="8" fill="#35B5FF" stroke="#1E1B2E" stroke-width="2.5"/>
              <rect class="hotspot-btn hs-btn" data-hs="myelin" x="164" y="80" width="32" height="24" rx="8" fill="#35B5FF" stroke="#1E1B2E" stroke-width="2.5"/>
              <circle class="hotspot-btn hs-btn" data-hs="synapse" cx="218" cy="92" r="12" fill="#00B884" stroke="#1E1B2E" stroke-width="2.5"/>
              <text x="20" y="152" font-size="10.5" font-weight="800" fill="currentColor">Sợi nhánh • Đầu trục • Myelin/Ranvier • Synapse</text>

              <!-- Brain right -->
              <text x="248" y="22" font-size="12" font-weight="900" fill="currentColor">2. NÃO BỘ &amp; THÂN NÃO</text>
              <path class="hotspot-btn hs-btn" data-hs="diencephalon" d="M260 120 C248 80 280 42 335 44 C385 45 415 80 408 122 C395 140 365 135 345 130 C320 124 282 138 260 120 Z" fill="#FFE0E8" stroke="#1E1B2E" stroke-width="3"/>
              <line x1="332" y1="45" x2="328" y2="98" stroke="#FF4D79" stroke-width="3" stroke-dasharray="4 3"/>
              <ellipse class="hotspot-btn hs-btn" data-hs="cerebellum" cx="378" cy="156" rx="28" ry="20" fill="#DCF8EF" stroke="#1E1B2E" stroke-width="2.5"/>
              <path class="hotspot-btn hs-btn" data-hs="brainstem" d="M326 122 Q342 150 335 215 L354 215 Q358 155 346 125 Z" fill="#EAE4FF" stroke="#1E1B2E" stroke-width="2.5"/>
              <text x="260" y="232" font-size="10.5" font-weight="800" fill="currentColor">Vỏ não • Rãnh T.Tâm • Tiểu não • Thân não</text>
            </svg>
            <div class="phase-pills">
              ${Object.entries(HOTSPOTS).map(([k, v]) => `
                <button class="btn btn-sm ${k === lb.hotspot ? 'btn-sun' : 'btn-soft'} hs-btn" data-hs="${k}" type="button">${escHtml(v.title.split('&')[0].split('(')[0].trim())}</button>
              `).join('')}
            </div>
          </div>
          <div class="comic-card" style="background:var(--card-alt);">
            <span class="pill-tag" style="background:var(--mint);color:#FFF;">Phần ${hs.sec}</span>
            <h3 style="font-size:1.12rem;font-weight:900;margin:8px 0;">${escHtml(hs.title)}</h3>
            <p style="font-weight:700;line-height:1.5;">${escHtml(hs.desc)}</p>
            <button class="btn btn-primary lab-prac-btn" data-sec="${hs.sec}" style="width:100%;margin-top:14px;" type="button">⚡ Luyện ngay Phần ${hs.sec}</button>
          </div>
        </div>`;
    } else if (lb.activeLab === 'auto') {
      const isSym = lb.autoMode === 'sym';
      const sleepInfo = {
        N1: 'Chuyển tiếp vào giấc (thiu thiu), sóng chậm dần.',
        N2: 'Chiếm tỷ trọng lớn trong đêm (có thoi ngủ & phức hợp K).',
        N3: 'Sóng chậm (Delta) nổi bật — tập trung nhiều ở NỬA ĐẦU ĐÊM, phục hồi thể chất sâu!',
        REM: 'Mắt đảo nhanh thành cụm, điện não tần số hỗn hợp (giống thức), mất trương lực cơ! Dài hơn về GẦN SÁNG.',
      };
      labContent = `
        <div class="lab-grid">
          <div class="comic-card" style="background:var(--card-alt);">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
              <strong>⚖️ Công Tắc Hệ Tự Chủ</strong>
              <button id="auto-switch-btn" class="btn btn-sm ${isSym ? 'btn-primary' : 'btn-mint'}" type="button">
                ${isSym ? '🔥 Đang bật: GIAO CẢM' : '🌿 Đang bật: ĐỐI GIAO CẢM'} (Bấm đổi)
              </button>
            </div>
            <div class="mini-kpi-row">
              <div class="mini-kpi"><div class="mini-kpi-val">${isSym ? '💓 Nhanh' : '💚 Chậm'}</div><div class="mini-kpi-lbl">Tim (${isSym ? 'β₁' : 'Dây X'})</div></div>
              <div class="mini-kpi"><div class="mini-kpi-val">${isSym ? '👁️ Giãn' : '👁️ Co'}</div><div class="mini-kpi-lbl">Đồng tử</div></div>
              <div class="mini-kpi"><div class="mini-kpi-val">${isSym ? '💦 Tiết' : '🍽️ Tiêu hóa'}</div><div class="mini-kpi-lbl">${isSym ? 'Mồ hôi (EDA)' : 'Nghỉ ngơi'}</div></div>
            </div>
            <div class="tip-callout" style="margin-top:12px;">
              🧠 <strong>Nhớ ngay:</strong> Hạch tự chủ dùng thụ thể <strong>Nicotinic</strong> • Tủy thượng thận có <strong>tế bào ưa crôm</strong> tiết catecholamine • Tuyến yên <strong>Trước = Mạch cửa (ACTH, TSH) | Sau = Sợi trục (Vasopressin)</strong>.
            </div>
            <button class="btn btn-berry lab-prac-btn" data-sec="4" style="width:100%;margin-top:10px;" type="button">Luyện Phần 4 (Tự chủ &amp; Nội tiết)</button>
          </div>

          <div class="comic-card" style="background:var(--card-alt);">
            <strong>🌙 Hypnogram — Bản Đồ 1 Đêm Ngủ</strong>
            <div class="phase-pills" style="margin:10px 0;">
              ${['N1', 'N2', 'N3', 'REM'].map((st) => `
                <button class="btn btn-sm ${lb.sleepStage === st ? 'btn-sun' : 'btn-soft'} sleep-st-btn" data-st="${st}" type="button">${st}</button>
              `).join('')}
            </div>
            <div class="tip-callout">${escHtml(sleepInfo[lb.sleepStage])}</div>
            <div style="margin-top:10px;font-size:0.84rem;font-weight:800;color:var(--muted);">
              ⏱️ <strong>Công thức thi:</strong> Hiệu suất = (Phút ngủ / Phút nằm giường) × 100% • Độ trễ = Lúc ngủ − Lúc tắt đèn.
            </div>
            <button class="btn btn-sky lab-prac-btn" data-sec="5" style="width:100%;margin-top:10px;" type="button">Luyện Phần 5 (Giấc ngủ &amp; Sinh học)</button>
          </div>
        </div>`;
    } else {
      const blk = LURIA_BLOCKS[lb.luriaBlock];
      const er = EXP_RULES[lb.expRule];
      labContent = `
        <div class="lab-grid">
          <div class="comic-card" style="background:var(--card-alt);">
            <strong>🏛️ Tháp 3 Khối Chức Năng Luria</strong>
            <div style="display:flex;flex-direction:column;gap:8px;margin:12px 0;">
              ${[3, 2, 1].map((id) => {
                const b = LURIA_BLOCKS[id];
                return `<button class="btn ${lb.luriaBlock === id ? 'btn-sun' : 'btn-soft'} luria-btn" data-blk="${id}" type="button" style="justify-content:flex-start;text-align:left;">
                  <span class="pill-tag" style="background:${b.color};color:#FFF;">Khối ${id}</span>
                  <span>${escHtml(b.name.replace(/^Khối \d:\s*/, ''))}</span>
                </button>`;
              }).join('')}
            </div>
            <div class="tip-callout">
              <div><strong>Vị trí:</strong> ${escHtml(blk.loc)}</div>
              <div style="margin-top:4px;">${escHtml(blk.desc)}</div>
            </div>
            <button class="btn btn-sky lab-prac-btn" data-sec="7" style="width:100%;margin-top:10px;" type="button">Luyện Phần 7 (Chú ý &amp; Luria)</button>
          </div>

          <div class="comic-card" style="background:var(--card-alt);">
            <strong>🔍 5 Thần Chú Giải Đề Thí Nghiệm (Phần 8)</strong>
            <div class="phase-pills" style="margin:10px 0;">
              ${EXP_RULES.map((r, i) => `
                <button class="btn btn-sm ${lb.expRule === i ? 'btn-sun' : 'btn-soft'} exp-rule-btn" data-rule="${i}" type="button">Quy tắc ${i + 1}</button>
              `).join('')}
            </div>
            <div class="tip-callout">
              <div style="font-weight:900;margin-bottom:4px;">${escHtml(er.name)}</div>
              <div>${escHtml(er.ex)}</div>
            </div>
            <button class="btn btn-mint lab-prac-btn" data-sec="8" style="width:100%;margin-top:10px;" type="button">Luyện Phần 8 (Cảm xúc &amp; Phương pháp)</button>
          </div>
        </div>`;
    }

    const filteredMns = lb.mnemonicSec === 'all' ? DATA.mnemonics : DATA.mnemonics.filter((m) => m.sec === Number(lb.mnemonicSec));

    return `
      <div class="section-heading" style="margin-top:0;">
        <h2>🎨 Phòng Thí Nghiệm Hình Ảnh (Dual Coding)</h2>
        <span class="pill-tag">Chạm để tương tác</span>
      </div>
      <div class="lab-tabs">
        ${tabs.map((t) => `<button class="lab-tab ${lb.activeLab === t.id ? 'active' : ''}" data-lab="${t.id}" type="button">${t.label}</button>`).join('')}
      </div>
      ${labContent}

      <div class="section-heading">
        <h2>💎 Kho 32 Mẹo Nhớ Thần Tốc Theo Chương</h2>
        <select id="mn-sec-sel" class="select-comic" aria-label="Lọc mẹo theo phần">
          <option value="all" ${lb.mnemonicSec === 'all' ? 'selected' : ''}>Tất cả 8 Phần (32 thẻ)</option>
          ${DATA.sections.map((s) => `<option value="${s.id}" ${lb.mnemonicSec === String(s.id) ? 'selected' : ''}>Phần ${s.id}: ${escHtml(s.short)}</option>`).join('')}
        </select>
      </div>
      <div class="mnemonics-grid">
        ${filteredMns.map((m) => {
          const sec = SEC_BY_ID.get(m.sec);
          return `
            <article class="mnemonic-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <span class="pill-tag" style="background:${sec.tint};color:#1E1B2E;">P${m.sec}: ${escHtml(sec.short)}</span>
                <button class="btn btn-sm btn-soft lab-prac-btn" data-sec="${m.sec}" type="button">Luyện →</button>
              </div>
              <h3 style="font-size:1rem;font-weight:900;">${escHtml(m.title)}</h3>
              <div class="mnemonic-hook">${escHtml(m.hook)}</div>
              <p style="font-size:0.85rem;color:var(--muted);font-weight:700;">${escHtml(m.detail)}</p>
            </article>`;
        }).join('')}
      </div>`;
  }

  function bindLabsEvents() {
    const lb = ui.labs;
    document.querySelectorAll('.lab-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        lb.activeLab = btn.dataset.lab;
        playSfx('pop');
        renderCurrentView();
      });
    });
    document.querySelectorAll('.ap-dot-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        lb.apPhase = Number(btn.dataset.ph);
        playSfx('pop');
        renderCurrentView();
      });
    });
    document.querySelectorAll('.hs-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        lb.hotspot = btn.dataset.hs;
        playSfx('pop');
        renderCurrentView();
      });
    });
    document.getElementById('auto-switch-btn')?.addEventListener('click', () => {
      lb.autoMode = lb.autoMode === 'sym' ? 'para' : 'sym';
      playSfx('flip');
      renderCurrentView();
    });
    document.querySelectorAll('.sleep-st-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        lb.sleepStage = btn.dataset.st;
        playSfx('pop');
        renderCurrentView();
      });
    });
    document.querySelectorAll('.luria-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        lb.luriaBlock = Number(btn.dataset.blk);
        playSfx('pop');
        renderCurrentView();
      });
    });
    document.querySelectorAll('.exp-rule-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        lb.expRule = Number(btn.dataset.rule);
        playSfx('pop');
        renderCurrentView();
      });
    });
    document.querySelectorAll('.lab-prac-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.practice.scope = 'sec' + btn.dataset.sec;
        ui.practice.session = null;
        switchView('practice');
      });
    });
    document.getElementById('mn-sec-sel')?.addEventListener('change', (e) => {
      lb.mnemonicSec = e.target.value;
      renderCurrentView();
    });
  }

  // ====== VIEW 4: EXAM SIMULATOR (ANTI-CHEAT READY) ======
  function showAntiCheatWarning(run, reason) {
    const modal = document.getElementById('anticheat-modal');
    const body = document.getElementById('anticheat-modal-body');
    if (!modal || !body) {
      showToast(`⚠️ Cảnh báo chống gian lận (${run.violations}/${run.maxViolations}): ${reason}`);
      return;
    }
    body.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px;">
        <h2 id="ac-modal-title" style="font-size:1.06rem;font-weight:900;color:var(--berry);">⚠️ Cảnh Báo Chống Gian Lận (${run.violations}/${run.maxViolations})</h2>
        <button id="ac-close-btn" class="icon-btn" type="button" aria-label="Đóng">✕</button>
      </div>
      <div style="background:var(--coral-soft);border:2px solid var(--ink);border-radius:14px;padding:10px 12px;font-weight:800;font-size:0.86rem;margin-bottom:10px;">
        Phát hiện vi phạm phòng thi: <strong>${escHtml(reason)}</strong>
      </div>
      <p style="font-size:0.82rem;color:var(--muted);font-weight:700;margin-bottom:12px;">
        Hệ thống sẽ <strong>tự động nộp bài</strong> khi chạm mốc <strong>${run.maxViolations}/${run.maxViolations}</strong> lần cảnh báo. Hãy tập trung hoàn thành bài thi trung thực!
      </p>
      <button id="ac-ack-btn" class="btn btn-primary" style="width:100%;" type="button">🛡️ Tôi đã hiểu — Quay lại làm bài</button>
    `;
    modal.classList.remove('hidden');
    document.getElementById('ac-close-btn')?.addEventListener('click', () => modal.classList.add('hidden'));
    document.getElementById('ac-ack-btn')?.addEventListener('click', () => modal.classList.add('hidden'));
  }

  function startExamRun() {
    const ex = ui.exam;
    let chosen;
    if (ex.cfgScope === 'all') {
      // Stratified draw so every one of the 8 sections is represented!
      const perSecBase = Math.max(1, Math.floor(ex.cfgSize / 8));
      const pickedIds = new Set();
      const guaranteed = [];
      DATA.sections.forEach((s) => {
        const sPool = shuffle(DATA.questions.filter((q) => q.s === s.id));
        sPool.slice(0, perSecBase).forEach((q) => {
          pickedIds.add(q.id);
          guaranteed.push(q);
        });
      });
      const remainder = shuffle(DATA.questions.filter((q) => !pickedIds.has(q.id))).slice(0, Math.max(0, ex.cfgSize - guaranteed.length));
      chosen = shuffle([...guaranteed, ...remainder]).slice(0, ex.cfgSize);
    } else {
      const pool = getScopeQuestions(ex.cfgScope);
      chosen = shuffle(pool).slice(0, Math.min(ex.cfgSize, pool.length));
    }
    ex.run = {
      items: chosen.map((q) => ({
        q,
        opts: shuffle([0, 1, 2, 3].map((origIdx) => ({ origIdx, html: q.o[origIdx], isCorrect: origIdx === q.a }))),
        picked: null,
        flagged: false,
      })),
      idx: 0,
      secLeft: ex.cfgMins * 60,
      startMs: Date.now(),
      antiCheat: Boolean(ex.antiCheat),
      violations: 0,
      maxViolations: 3,
      violationLog: [],
      lastViolationMs: 0,
      enteredFullscreen: false,
      intentionalExitFs: false,
      inConfirm: false,
    };
    ex.phase = 'running';
    const thisRun = ex.run;
    if (thisRun.antiCheat && document.documentElement?.requestFullscreen) {
      try {
        const p = document.documentElement.requestFullscreen();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            setTimeout(() => {
              if (ui.exam.phase === 'running' && ui.exam.run === thisRun && document.fullscreenElement) {
                thisRun.enteredFullscreen = true;
              }
            }, 1500);
          }).catch(() => {});
        }
      } catch (_) {}
    }
    playSfx('pop');
  }

  function finishExamRun(autoReason = '') {
    const ex = ui.exam;
    const run = ex.run;
    if (!run || ex.phase !== 'running') return;
    run.intentionalExitFs = true;
    cleanupActiveTimers();
    document.body.classList.remove('exam-locked');
    document.getElementById('anticheat-modal')?.classList.add('hidden');
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }

    let right = 0;
    const wrongIds = [];
    const secStats = {};
    DATA.sections.forEach((s) => { secStats[s.id] = { ok: 0, total: 0 }; });

    run.items.forEach((it) => {
      const ok = it.picked === it.q.a;
      secStats[it.q.s].total += 1;
      if (ok) {
        right += 1;
        secStats[it.q.s].ok += 1;
        recordOutcome(it.q.id, true, 3);
      } else {
        wrongIds.push(it.q.id);
        recordOutcome(it.q.id, false, 1);
      }
    });

    const score10 = Number(((right / run.items.length) * 10).toFixed(1));
    if (!state.bestExam || score10 > state.bestExam) {
      state.bestExam = score10;
    }
    const isClean = Boolean(run.antiCheat && (run.violations || 0) === 0 && !autoReason);
    if (isClean) {
      state.cleanExams = (state.cleanExams || 0) + 1;
      if (state.bestCleanExam == null || score10 > state.bestCleanExam) {
        state.bestCleanExam = score10;
      }
    }
    saveState();

    ex.result = {
      right,
      total: run.items.length,
      score10,
      wrongIds,
      secStats,
      antiCheat: Boolean(run.antiCheat),
      violations: run.violations || 0,
      violationLog: run.violationLog || [],
      autoReason: autoReason || '',
      isClean,
    };
    ex.phase = 'result';

    const newly = evaluateMedals(true);
    if (!newly.length) {
      if (score10 >= 7) {
        playSfx('victory');
        launchConfetti();
      } else {
        playSfx('bell');
      }
    }
    if (autoReason) {
      showToast(`⚠️ Đã tự động nộp bài: ${autoReason}`);
    }
    if (typeof pushMyScoreToGlobal === 'function') pushMyScoreToGlobal(true);
    renderCurrentView();
  }

  function renderExam() {
    const ex = ui.exam;
    if (ex.phase === 'setup') {
      return `
        <div class="arena-shell comic-card pop-in">
          <h2 style="font-size:1.35rem;font-weight:900;">⏱️ Phòng Thi Thử Thực Chiến (Trộn Đảo Câu &amp; Đáp Án)</h2>
          <p style="color:var(--muted);font-weight:700;margin-top:6px;">
            Áp dụng hiệu ứng thi thử (Testing Effect) &amp; Interleaving: làm quen áp lực đồng hồ và bẫy trộn 8 phần trước ngày thi!
          </p>

          <div style="display:grid;gap:12px;margin:18px 0;">
            <div>
              <div style="font-weight:900;margin-bottom:6px;">1. Chọn độ dài đề thi:</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                ${[{ n: 20, m: 15, l: '⚡ Đề nhanh 20 câu (15 phút)' }, { n: 40, m: 30, l: '🎯 Đề chuẩn 40 câu (30 phút)' }, { n: 60, m: 45, l: '🏆 Đề tổng lực 60 câu (45 phút)' }].map((c) => `
                  <button class="btn btn-sm ${ex.cfgSize === c.n ? 'btn-sun' : 'btn-soft'} exam-len-btn" data-n="${c.n}" data-m="${c.m}" type="button">${c.l}</button>
                `).join('')}
              </div>
            </div>
            <div>
              <div style="font-weight:900;margin-bottom:6px;">2. Phạm vi ra đề:</div>
              <select id="exam-scope-sel" class="select-comic" style="width:100%;">
                <option value="all" ${ex.cfgScope === 'all' ? 'selected' : ''}>🌀 Tổng hợp 8 Phần (489 câu)</option>
                <option value="day1" ${ex.cfgScope === 'day1' ? 'selected' : ''}>📅 Kiến thức Ngày 1 (P1 + P2)</option>
                <option value="day2" ${ex.cfgScope === 'day2' ? 'selected' : ''}>📅 Kiến thức Ngày 2 (P3 + P4 + P5)</option>
                <option value="day3" ${ex.cfgScope === 'day3' ? 'selected' : ''}>📅 Kiến thức Ngày 3 (P6 + P7 + P8)</option>
                ${DATA.sections.map((s) => `<option value="sec${s.id}" ${ex.cfgScope === 'sec' + s.id ? 'selected' : ''}>Phần ${s.id}: ${escHtml(s.short)}</option>`).join('')}
              </select>
            </div>

            <label class="exam-ac-box" style="cursor:pointer;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
                <span style="font-weight:900;font-size:0.94rem;">🛡️ Chế Độ Chống Gian Lận Phòng Thi (Khuyên dùng)</span>
                <input id="exam-ac-toggle" type="checkbox" ${ex.antiCheat ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--mint);cursor:pointer;" />
              </div>
              <div style="font-size:0.8rem;color:var(--muted);font-weight:700;line-height:1.45;">
                • Tự bật toàn màn hình, khóa sao chép văn bản &amp; chuột phải<br>
                • Chặn phím tắt F12, Ctrl+C, Ctrl+V, Ctrl+F &amp; chuyển tab giữa giờ thi<br>
                • Cảnh báo rời phòng thi (đủ <strong>3/3 lần</strong> hệ thống tự động nộp bài)<br>
                • Hoàn thành với <strong>0 vi phạm</strong> để nhận dấu hợp lệ &amp; mở khóa 🏅 Huy chương!
              </div>
            </label>
          </div>

          <button id="exam-start-btn" class="btn btn-primary" style="width:100%;font-size:1.05rem;" type="button">🚀 Bắt đầu tính giờ làm bài!</button>
        </div>`;
    }

    if (ex.phase === 'running') {
      const run = ex.run;
      const cur = run.items[run.idx];
      const sec = SEC_BY_ID.get(cur.q.s);
      const answeredCount = run.items.filter((i) => i.picked !== null).length;

      return `
        <div class="arena-shell ${run.antiCheat ? 'exam-protected' : ''}">
          ${run.antiCheat ? `
            <div id="exam-ac-bar" class="exam-ac-bar ${run.violations >= 2 ? 'danger' : run.violations >= 1 ? 'warn' : ''}">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span>🛡️ Đang bật Chống Gian Lận</span>
                <span id="exam-ac-pill" class="pill-tag" style="background:${run.violations === 0 ? 'var(--mint)' : run.violations === 1 ? 'var(--sun)' : 'var(--berry)'};color:${run.violations === 1 ? '#1E1B2E' : '#FFF'};">
                  Cảnh báo: ${run.violations}/${run.maxViolations}
                </span>
              </div>
              <button id="exam-fs-btn" class="btn btn-sm btn-soft" type="button">⛶ Toàn màn hình</button>
            </div>` : ''}

          <div class="comic-card" style="margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                <span class="pill-tag" style="background:var(--coral);color:#FFF;">⏱️ <span id="exam-clock">${formatMinSec(run.secLeft)}</span></span>
                <span class="pill-tag">Đã làm: ${answeredCount}/${run.items.length}</span>
              </div>
              <div style="display:flex;gap:8px;">
                <button id="exam-flag-btn" class="btn btn-sm ${cur.flagged ? 'btn-sun' : 'btn-soft'}" type="button">${cur.flagged ? '🚩 Đã đánh dấu' : '🏳️ Đánh dấu'}</button>
                <button id="exam-submit-btn" class="btn btn-sm btn-mint" type="button">📩 Nộp bài</button>
              </div>
            </div>
            <div class="exam-nav-grid">
              ${run.items.map((it, i) => `
                <button class="q-num-btn ${it.picked !== null ? 'answered' : ''} ${it.flagged ? 'flagged' : ''} ${i === run.idx ? 'current' : ''}" data-qidx="${i}" type="button">${i + 1}</button>
              `).join('')}
            </div>
          </div>

          <div class="comic-card pop-in">
            <span class="pill-tag" style="background:${sec.tint};color:#1E1B2E;">Câu ${run.idx + 1}/${run.items.length} • P${sec.id}: ${escHtml(sec.short)}</span>
            <div class="q-stem" style="margin-top:10px;">${cur.q.q}</div>
            <div class="options-list">
              ${cur.opts.map((o, i) => `
                <button class="opt-btn exam-opt-btn ${cur.picked === o.origIdx ? 'selected-exam' : ''}" data-orig="${o.origIdx}" type="button">
                  <span class="opt-letter">${['A', 'B', 'C', 'D'][i]}</span>
                  <span>${o.html}</span>
                </button>
              `).join('')}
            </div>
            <div style="display:flex;justify-content:space-between;gap:10px;margin-top:16px;">
              <button id="exam-prev-btn" class="btn btn-soft" ${run.idx === 0 ? 'disabled' : ''} type="button">← Câu trước</button>
              <button id="exam-next-btn" class="btn btn-primary" ${run.idx === run.items.length - 1 ? 'disabled' : ''} type="button">Câu tiếp →</button>
            </div>
          </div>
        </div>`;
    }

    // Result Screen
    const res = ex.result;
    const diagHtml = DATA.sections.map((s) => {
      const st = res.secStats[s.id];
      if (!st || st.total === 0) return '';
      const pct = Math.round((st.ok / st.total) * 100);
      return `
        <div class="diag-row">
          <div class="diag-name">P${s.id}: ${escHtml(s.short)}</div>
          <div class="meter-track"><div class="meter-fill" style="width:${pct}%;background:${pct >= 70 ? 'var(--mint)' : pct >= 45 ? 'var(--sun)' : 'var(--berry)'};"></div></div>
          <div style="text-align:right;">${st.ok}/${st.total}</div>
        </div>`;
    }).join('');

    const revItems = ex.run.items.filter((it) => ex.reviewFilter === 'all' || it.picked !== it.q.a);

    return `
      <div class="arena-shell">
        <div class="comic-card pop-in" style="text-align:center;margin-bottom:16px;">
          <div style="margin:0 auto 6px;">${sparkySvg(res.score10 >= 8 ? 'cool' : res.score10 >= 5 ? 'happy' : 'thinking', 86)}</div>
          <div class="pill-tag" style="background:${res.score10 >= 5 ? 'var(--mint)' : 'var(--berry)'};color:#FFF;">
            ${res.score10 >= 8.5 ? '🏆 XUẤT SẮC! SẴN SÀNG LẤY ĐIỂM A' : res.score10 >= 5 ? '✅ ĐẠT MỤC TIÊU — CỦNG CỐ THÊM' : '💪 CẦN VÁ LỖ HỔNG NGAY'}
          </div>
          <div style="font-size:2.6rem;font-weight:900;margin:6px 0;">${res.score10} / 10 điểm</div>
          <p style="color:var(--muted);font-weight:800;">Đúng ${res.right}/${res.total} câu • Sai/Bỏ trống ${res.wrongIds.length} câu (đã tự động chuyển vào Bệnh viện Câu Sai)</p>

          <div style="margin:10px 0;">
            ${res.isClean
              ? '<span class="pill-tag" style="background:var(--mint);color:#FFF;">🛡️ BÀI THI HỢP LỆ — 0 VI PHẠM</span>'
              : res.antiCheat
                ? `<span class="pill-tag" style="background:var(--berry);color:#FFF;">⚠️ Đã ghi nhận ${res.violations}/${ui.exam.run?.maxViolations || 3} cảnh báo${res.autoReason ? ` • ${escHtml(res.autoReason)}` : ''}</span>`
                : '<span class="pill-tag" style="background:var(--paper-alt);">Chế độ tự do (không bật chống gian lận)</span>'}
          </div>
          ${res.antiCheat && res.violationLog && res.violationLog.length > 0 ? `
            <div style="text-align:left;background:var(--coral-soft);border:2px solid var(--ink);border-radius:14px;padding:9px 12px;margin:8px 0;font-size:0.8rem;font-weight:700;">
              <strong>Nhật ký cảnh báo phòng thi:</strong>
              <ul style="margin:4px 0 0 18px;">
                ${res.violationLog.map((v) => `<li>${escHtml(v.at)} — ${escHtml(v.reason)}</li>`).join('')}
              </ul>
            </div>` : ''}

          <div style="text-align:left;margin-top:16px;">
            <strong style="font-size:0.95rem;">📊 Phân tích phong độ theo từng Phần:</strong>
            <div class="diag-bars">${diagHtml}</div>
          </div>

          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px;">
            ${res.wrongIds.length > 0 ? `<button id="exam-fix-bad-btn" class="btn btn-berry" type="button">🚑 Chữa ngay ${res.wrongIds.length} câu sai</button>` : ''}
            <button id="exam-new-btn" class="btn btn-primary" type="button">🔄 Thi thử đề mới</button>
          </div>
        </div>

        <div class="section-heading">
          <h2>📝 Xem Lại Đáp Án &amp; Mẹo Nhớ</h2>
          <div style="display:flex;gap:6px;">
            <button class="chip-toggle ${ex.reviewFilter === 'all' ? 'active' : ''}" data-rev="all" type="button">Tất cả (${ex.run.items.length})</button>
            <button class="chip-toggle ${ex.reviewFilter === 'wrong' ? 'active' : ''}" data-rev="wrong" type="button">Chỉ câu sai (${res.wrongIds.length})</button>
          </div>
        </div>

        <div class="bank-list">
          ${revItems.map((it) => {
            const ok = it.picked === it.q.a;
            return `
              <article class="bank-item">
                <div class="bank-item-head">
                  <span class="pill-tag" style="background:${ok ? 'var(--mint)' : 'var(--berry)'};color:#FFF;">
                    ${ok ? '✅ Đúng' : '❌ Sai'} • Câu ${it.q.id} (P${it.q.s})
                  </span>
                </div>
                <div style="font-weight:800;margin-bottom:8px;">${it.q.q}</div>
                <div style="font-size:0.88rem;font-weight:800;color:var(--mint);">✅ Đáp án đúng: ${it.q.o[it.q.a]}</div>
                ${!ok && it.picked !== null ? `<div style="font-size:0.86rem;font-weight:700;color:var(--berry);margin-top:3px;">✖ Bạn chọn: ${it.q.o[it.picked]}</div>` : ''}
                <div class="tip-callout" style="margin-top:8px;">🧠 ${escHtml(it.q.tip)}</div>
              </article>`;
          }).join('')}
        </div>
      </div>`;
  }

  function bindExamEvents() {
    const ex = ui.exam;
    if (ex.phase === 'setup') {
      document.querySelectorAll('.exam-len-btn').forEach((b) => {
        b.addEventListener('click', () => {
          ex.cfgSize = Number(b.dataset.n);
          ex.cfgMins = Number(b.dataset.m);
          playSfx('pop');
          renderCurrentView();
        });
      });
      document.getElementById('exam-scope-sel')?.addEventListener('change', (e) => {
        ex.cfgScope = e.target.value;
      });
      document.getElementById('exam-ac-toggle')?.addEventListener('change', (e) => {
        ex.antiCheat = Boolean(e.target.checked);
        playSfx('pop');
      });
      document.getElementById('exam-start-btn')?.addEventListener('click', () => {
        startExamRun();
        renderCurrentView();
      });
      return;
    }

    if (ex.phase === 'running') {
      const run = ex.run;
      const timerId = setInterval(() => {
        run.secLeft -= 1;
        const clk = document.getElementById('exam-clock');
        if (clk) clk.textContent = formatMinSec(Math.max(0, run.secLeft));
        if (run.secLeft <= 0) {
          clearInterval(timerId);
          finishExamRun('Hết giờ làm bài');
        }
      }, 1000);

      let acTeardown = () => {};
      if (run.antiCheat) {
        document.body.classList.add('exam-locked');
        const recordViolation = (reason) => {
          if (ex.phase !== 'running' || !run.antiCheat || run.inConfirm) return;
          const nowMs = Date.now();
          if (nowMs - (run.startMs || 0) < 1500) return;
          if (nowMs - (run.lastViolationMs || 0) < 1500) return;
          run.lastViolationMs = nowMs;
          run.violations = (run.violations || 0) + 1;
          run.violationLog.push({ at: nowClockStr(), reason });
          playSfx('wrong');

          const pill = document.getElementById('exam-ac-pill');
          const bar = document.getElementById('exam-ac-bar');
          if (pill) {
            pill.textContent = `Cảnh báo: ${run.violations}/${run.maxViolations}`;
            pill.style.background = run.violations >= 2 ? 'var(--berry)' : 'var(--sun)';
            pill.style.color = run.violations >= 2 ? '#FFF' : '#1E1B2E';
          }
          if (bar) {
            bar.classList.toggle('warn', run.violations === 1);
            bar.classList.toggle('danger', run.violations >= 2);
          }

          if (run.violations >= run.maxViolations) {
            finishExamRun(`Vi phạm chống gian lận ${run.maxViolations}/${run.maxViolations} lần (${reason})`);
          } else {
            showAntiCheatWarning(run, reason);
          }
        };

        const onVis = () => { if (document.hidden) recordViolation('Rời tab hoặc ẩn cửa sổ trình duyệt'); };
        const onBlur = () => { recordViolation('Chuyển sang cửa sổ hoặc ứng dụng khác'); };
        const onFsChange = () => {
          if (run.enteredFullscreen && !document.fullscreenElement && !run.intentionalExitFs) {
            recordViolation('Thoát khỏi chế độ toàn màn hình');
          }
        };
        const onBlockClip = (e) => { e.preventDefault(); showToast('🛡️ Chống gian lận: đã khóa sao chép / dán!'); };
        const onCtx = (e) => { e.preventDefault(); showToast('🛡️ Chống gian lận: đã khóa menu chuột phải!'); };
        const onSelect = (e) => { if (e.target && e.target.closest && e.target.closest('#app-main')) e.preventDefault(); };
        const onKey = (e) => {
          const k = (e.key || '').toLowerCase();
          if (
            e.key === 'F12' ||
            ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c'].includes(k)) ||
            ((e.ctrlKey || e.metaKey) && ['c', 'v', 'x', 'u', 's', 'p', 'f', 'a'].includes(k))
          ) {
            e.preventDefault();
            showToast('🛡️ Chống gian lận: đã khóa phím tắt tra cứu/sao chép!');
          }
        };

        document.addEventListener('visibilitychange', onVis);
        window.addEventListener('blur', onBlur);
        document.addEventListener('fullscreenchange', onFsChange);
        document.addEventListener('copy', onBlockClip);
        document.addEventListener('cut', onBlockClip);
        document.addEventListener('paste', onBlockClip);
        document.addEventListener('contextmenu', onCtx);
        document.addEventListener('selectstart', onSelect);
        document.addEventListener('keydown', onKey);

        acTeardown = () => {
          document.removeEventListener('visibilitychange', onVis);
          window.removeEventListener('blur', onBlur);
          document.removeEventListener('fullscreenchange', onFsChange);
          document.removeEventListener('copy', onBlockClip);
          document.removeEventListener('cut', onBlockClip);
          document.removeEventListener('paste', onBlockClip);
          document.removeEventListener('contextmenu', onCtx);
          document.removeEventListener('selectstart', onSelect);
          document.removeEventListener('keydown', onKey);
          document.body.classList.remove('exam-locked');
          document.getElementById('anticheat-modal')?.classList.add('hidden');
        };
      }

      activeCleanup = () => {
        clearInterval(timerId);
        acTeardown();
      };

      document.getElementById('exam-fs-btn')?.addEventListener('click', () => {
        if (document.documentElement?.requestFullscreen) {
          document.documentElement.requestFullscreen()
            .then(() => {
              setTimeout(() => {
                if (ui.exam.phase === 'running' && ui.exam.run === run && document.fullscreenElement) {
                  run.enteredFullscreen = true;
                }
              }, 1500);
            })
            .catch(() => { showToast('Trình duyệt hiện tại không cho phép bật toàn màn hình.'); });
        }
      });
      document.querySelectorAll('.q-num-btn').forEach((b) => {
        b.addEventListener('click', () => {
          run.idx = Number(b.dataset.qidx);
          playSfx('pop');
          renderCurrentView();
        });
      });
      document.querySelectorAll('.exam-opt-btn').forEach((b) => {
        b.addEventListener('click', () => {
          run.items[run.idx].picked = Number(b.dataset.orig);
          playSfx('pop');
          renderCurrentView();
        });
      });
      document.getElementById('exam-flag-btn')?.addEventListener('click', () => {
        run.items[run.idx].flagged = !run.items[run.idx].flagged;
        playSfx('pop');
        renderCurrentView();
      });
      document.getElementById('exam-prev-btn')?.addEventListener('click', () => {
        if (run.idx > 0) { run.idx -= 1; renderCurrentView(); }
      });
      document.getElementById('exam-next-btn')?.addEventListener('click', () => {
        if (run.idx < run.items.length - 1) { run.idx += 1; renderCurrentView(); }
      });
      document.getElementById('exam-submit-btn')?.addEventListener('click', () => {
        const unans = run.items.filter((i) => i.picked === null).length;
        if (unans > 0) {
          run.inConfirm = true;
          let ok = false;
          try {
            ok = window.confirm(`Còn ${unans} câu chưa chọn đáp án. Bạn vẫn muốn nộp bài chứ?`);
          } finally {
            run.inConfirm = false;
          }
          if (!ok) return;
        }
        finishExamRun('');
      });
      return;
    }

    // Result events
    document.getElementById('exam-new-btn')?.addEventListener('click', () => {
      ex.phase = 'setup';
      renderCurrentView();
    });
    document.getElementById('exam-fix-bad-btn')?.addEventListener('click', () => {
      ui.practice.scope = 'hospital';
      ui.practice.mode = 'boss';
      ui.practice.session = null;
      switchView('practice');
    });
    document.querySelectorAll('[data-rev]').forEach((b) => {
      b.addEventListener('click', () => {
        ex.reviewFilter = b.dataset.rev;
        renderCurrentView();
      });
    });
  }

  function getBankFiltered() {
    const bk = ui.bank;
    const qNorm = stripVi(bk.query.trim());
    return DATA.questions.filter((q) => {
      if (bk.sec !== 'all' && q.s !== Number(bk.sec)) return false;
      if (bk.arch !== 'all' && q.t !== bk.arch) return false;
      const qs = state.qMap[q.id];
      if (bk.filter === 'hospital' && !(qs && qs.hospital > 0)) return false;
      if (bk.filter === 'star' && !(qs && qs.star)) return false;
      if (bk.filter === 'unseen' && qs && qs.seen > 0) return false;
      if (bk.filter === 'mastered' && !(qs && qs.box >= 3)) return false;
      if (qNorm) {
        const hay = stripVi(`${q.id} ${q.qp} ${q.op.join(' ')} ${q.tip}`);
        if (!hay.includes(qNorm)) return false;
      }
      return true;
    });
  }

  function renderBankResultsHtml(filtered) {
    const bk = ui.bank;
    const shown = filtered.slice(0, bk.limit);
    const listHtml = shown.map((q) => {
      const sec = SEC_BY_ID.get(q.s);
      const qs = getQState(q.id);
      return `
        <article class="bank-item">
          <div class="bank-item-head">
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              <span class="pill-tag" style="background:${sec.tint};color:#1E1B2E;">Câu ${q.id} • P${sec.id}</span>
              ${qs.hospital > 0 ? '<span class="pill-tag" style="background:var(--berry);color:#FFF;">🚑 Cần chữa</span>' : ''}
              ${qs.box >= 3 ? '<span class="pill-tag" style="background:var(--mint);color:#FFF;">✅ Đã thuộc</span>' : ''}
            </div>
            <button class="icon-btn bank-star-btn" data-id="${q.id}" type="button" title="Gắn sao">${qs.star ? '⭐' : '☆'}</button>
          </div>
          <div style="font-weight:800;font-size:0.98rem;">${q.q}</div>
          <div class="bank-opts">
            ${q.o.map((opt, idx) => {
              const isA = !bk.hideAnswers && idx === q.a;
              return `<div class="bank-opt ${isA ? 'is-ans' : ''}"><strong>${['A', 'B', 'C', 'D'][idx]}.</strong> ${opt}</div>`;
            }).join('')}
          </div>
          ${!bk.hideAnswers ? `<div class="tip-callout" style="margin-top:9px;">🧠 ${escHtml(q.tip)}</div>` : ''}
        </article>`;
    }).join('');

    return `
      <div class="bank-list">
        ${listHtml || '<div class="comic-card" style="text-align:center;">Không có câu hỏi nào khớp bộ lọc hiện tại!</div>'}
      </div>
      ${filtered.length > shown.length ? `
        <div style="text-align:center;margin-top:16px;">
          <button id="bank-more-btn" class="btn btn-primary" type="button">Xem thêm (${filtered.length - shown.length} câu nữa)</button>
        </div>` : ''}
    `;
  }

  function refreshBankResultsOnly() {
    const filtered = getBankFiltered();
    const pill = document.getElementById('bank-count-pill');
    const wrap = document.getElementById('bank-results-wrap');
    if (pill) pill.textContent = `Tìm thấy ${filtered.length} câu`;
    if (wrap) {
      wrap.innerHTML = renderBankResultsHtml(filtered);
      bindBankListButtons();
    }
  }

  function bindBankListButtons() {
    document.querySelectorAll('.bank-star-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const qs = getQState(Number(b.dataset.id));
        qs.star = !qs.star;
        saveState();
        playSfx('pop');
        renderCurrentView();
      });
    });
    document.getElementById('bank-more-btn')?.addEventListener('click', () => {
      ui.bank.limit += 40;
      refreshBankResultsOnly();
    });
  }

  function renderBank() {
    const bk = ui.bank;
    const m = getMetrics();
    const filtered = getBankFiltered();

    return `
      <div class="section-heading" style="margin-top:0;">
        <h2>📚 Kho Toàn Bộ 489 Câu &amp; Bệnh Viện Câu Sai</h2>
        <span id="bank-count-pill" class="pill-tag">Tìm thấy ${filtered.length} câu</span>
      </div>

      <div class="comic-card bank-controls">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <input id="bank-search-input" class="search-input" style="flex:1;min-width:210px;" type="search"
                 placeholder="🔍 Tìm nhanh không cần dấu (VD: luria, Na+, myelin, REM, 31)..." value="${escHtml(bk.query)}" />
          <button id="bank-hide-btn" class="btn btn-sm ${bk.hideAnswers ? 'btn-sun' : 'btn-soft'}" type="button">
            ${bk.hideAnswers ? '🙈 Đang ẩn đáp án (Bấm hiện)' : '👁️ Đang hiện đáp án'}
          </button>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <select id="bank-sec-sel" class="select-comic">
            <option value="all" ${bk.sec === 'all' ? 'selected' : ''}>Tất cả 8 Phần</option>
            ${DATA.sections.map((s) => `<option value="${s.id}" ${bk.sec === String(s.id) ? 'selected' : ''}>P${s.id}: ${escHtml(s.short)}</option>`).join('')}
          </select>
          <select id="bank-arch-sel" class="select-comic">
            <option value="all" ${bk.arch === 'all' ? 'selected' : ''}>Mọi dạng câu hỏi</option>
            <option value="calc" ${bk.arch === 'calc' ? 'selected' : ''}>🔢 Tính toán / Số liệu</option>
            <option value="case" ${bk.arch === 'case' ? 'selected' : ''}>🧪 Thí nghiệm / Tình huống</option>
            <option value="why" ${bk.arch === 'why' ? 'selected' : ''}>💡 Giải thích "Vì sao"</option>
            <option value="compare" ${bk.arch === 'compare' ? 'selected' : ''}>⚖️ So sánh / Phân biệt</option>
            <option value="fact" ${bk.arch === 'fact' ? 'selected' : ''}>📌 Khái niệm cốt lõi</option>
          </select>
        </div>

        <div class="filter-chips">
          ${[
            { id: 'all', l: `Tất cả (${DATA.total})` },
            { id: 'hospital', l: `🚑 Bệnh viện sai (${m.hospital})` },
            { id: 'star', l: `⭐ Gắn sao (${m.starred})` },
            { id: 'unseen', l: `🆕 Chưa học (${DATA.total - m.seen})` },
            { id: 'mastered', l: `✅ Đã thuộc (${m.mastered})` },
          ].map((c) => `<button class="chip-toggle bank-filter-btn ${bk.filter === c.id ? 'active' : ''}" data-flt="${c.id}" type="button">${c.l}</button>`).join('')}
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;border-top:1.5px dashed var(--line);padding-top:10px;">
          <button id="backup-export-btn" class="btn btn-sm btn-soft" type="button">💾 Xuất tiến độ (JSON)</button>
          <label class="btn btn-sm btn-soft" style="cursor:pointer;">
            📥 Nhập tiến độ <input id="backup-import-input" type="file" accept="application/json" style="display:none;" />
          </label>
          <button id="backup-reset-btn" class="btn btn-sm btn-berry" type="button">🗑️ Xóa dữ liệu học</button>
        </div>
      </div>

      <div id="bank-results-wrap">${renderBankResultsHtml(filtered)}</div>
    `;
  }

  function bindBankEvents() {
    const bk = ui.bank;
    const inp = document.getElementById('bank-search-input');
    inp?.addEventListener('input', (e) => {
      bk.query = e.target.value;
      bk.limit = 30;
      refreshBankResultsOnly();
    });
    document.getElementById('bank-hide-btn')?.addEventListener('click', () => {
      bk.hideAnswers = !bk.hideAnswers;
      renderCurrentView();
    });
    document.getElementById('bank-sec-sel')?.addEventListener('change', (e) => {
      bk.sec = e.target.value;
      bk.limit = 30;
      renderCurrentView();
    });
    document.getElementById('bank-arch-sel')?.addEventListener('change', (e) => {
      bk.arch = e.target.value;
      bk.limit = 30;
      renderCurrentView();
    });
    document.querySelectorAll('.bank-filter-btn').forEach((b) => {
      b.addEventListener('click', () => {
        bk.filter = b.dataset.flt;
        bk.limit = 30;
        renderCurrentView();
      });
    });
    bindBankListButtons();
    document.getElementById('backup-export-btn')?.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `neurotoon-progress-${todayKey()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Đã tải file sao lưu tiến độ!');
    });
    document.getElementById('backup-import-input')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (parsed && typeof parsed.qMap === 'object') {
            Object.assign(state, parsed);
            saveState();
            applyTheme();
            updateTopHud();
            renderCurrentView();
            showToast('Khôi phục tiến độ thành công!');
          }
        } catch (_) {
          showToast('File sao lưu không hợp lệ!');
        }
      };
      reader.readAsText(file);
    });
    document.getElementById('backup-reset-btn')?.addEventListener('click', () => {
      if (!window.confirm('Xóa toàn bộ tiến độ XP và thẻ SRS để học lại từ đầu?')) return;
      state.xp = 0;
      state.todayCount = 0;
      state.bestExam = null;
      state.qMap = {};
      saveState();
      updateTopHud();
      renderCurrentView();
      showToast('Đã đặt lại tiến độ sạch sẽ!');
    });
  }

  // ====== AUTH HUD & CARTOON AUTH MODAL ======
  const authUi = { tab: 'login', regAvatar: 'sparky', regGoal: 'Thủ khoa ≥ 9.5', showPass: false, err: '' };

  function getRankTitle(xp) {
    if (xp >= 800) return '🏆 Giáo sư Luria';
    if (xp >= 400) return '🧠 Bậc thầy Vỏ não';
    if (xp >= 150) return '⚡ Chiến thần Điện thế';
    return '🌱 Tân binh Sợi nhánh';
  }

  function updateAuthHud() {
    const btn = document.getElementById('auth-open-btn');
    const avaEl = document.getElementById('auth-pill-ava');
    const nameEl = document.getElementById('auth-pill-name');
    const user = getActiveUserObj();
    if (!btn || !avaEl || !nameEl) return;
    if (user) {
      btn.classList.add('logged-in');
      avaEl.innerHTML = avatarSvg(user.avatar, 20);
      nameEl.textContent = user.name;
    } else {
      btn.classList.remove('logged-in');
      avaEl.textContent = '👤';
      nameEl.textContent = 'Đăng nhập';
    }
  }

  function openAuthModal(tab = 'login') {
    authUi.tab = tab;
    authUi.err = '';
    authUi.showPass = false;
    renderAuthModal();
    document.getElementById('auth-modal')?.classList.remove('hidden');
    playSfx('pop');
  }

  function closeAuthModal(dismissGuest = false) {
    if (dismissGuest && !auth.currentUser) {
      auth.guestDismissed = true;
      saveAuth();
    }
    document.getElementById('auth-modal')?.classList.add('hidden');
  }

  function renderAuthModal() {
    const body = document.getElementById('auth-modal-body');
    if (!body) return;
    const user = getActiveUserObj();

    if (user) {
      const m = getMetrics();
      const pct = Math.round((m.mastered / m.total) * 100);
      const rank = getRankTitle(state.xp || 0);
      const unlockedMedals = MEDALS.filter((md) => Array.isArray(state.medals) && state.medals.includes(md.id));
      body.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">
          <h2 id="auth-modal-title" style="font-size:1.15rem;font-weight:900;">🪪 Hồ Sơ Học Tập</h2>
          <button id="auth-close-btn" class="icon-btn" type="button" aria-label="Đóng">✕</button>
        </div>
        <div class="profile-banner">
          <div class="profile-ava-lg">${avatarSvg(user.avatar, 50)}</div>
          <div style="min-width:0;flex:1;">
            <div style="font-size:1.08rem;font-weight:900;">${escHtml(user.name)}</div>
            <div style="font-size:0.78rem;color:var(--muted);font-weight:800;">@${escHtml(user.username)} • ${escHtml(user.goal || '≥ 9.0 điểm')}</div>
            <span class="pill-tag" style="margin-top:5px;background:var(--sun);color:#1E1B2E;">${rank}</span>
          </div>
        </div>
        <div class="mini-kpi-row" style="margin-bottom:10px;">
          <div class="mini-kpi"><div class="mini-kpi-val" style="color:var(--coral);">${state.xp || 0}</div><div class="mini-kpi-lbl">Tổng XP</div></div>
          <div class="mini-kpi"><div class="mini-kpi-val" style="color:var(--mint);">${pct}%</div><div class="mini-kpi-lbl">Thuộc 489 câu</div></div>
          <div class="mini-kpi"><div class="mini-kpi-val">${state.streak || 1}</div><div class="mini-kpi-lbl">Chuỗi ngày</div></div>
        </div>
        <div class="medal-badge-strip">
          <strong style="font-size:0.78rem;">🏅 Huy chương (${unlockedMedals.length}/${MEDALS.length}):</strong>
          ${unlockedMedals.length > 0
            ? unlockedMedals.slice(0, 6).map((md) => `<span title="${escHtml(md.title)}">${medalSvg(md, true, 26)}</span>`).join('') + (unlockedMedals.length > 6 ? `<span style="font-size:0.76rem;font-weight:900;">+${unlockedMedals.length - 6}</span>` : '')
            : '<span style="font-size:0.76rem;color:var(--muted);font-weight:700;">Chưa có — học câu đầu tiên để mở khóa!</span>'}
        </div>
        <div style="display:grid;gap:9px;">
          <button id="prof-cloud-sync-btn" class="btn btn-mint" type="button">☁️ Đồng bộ tài khoản &amp; tiến trình ngay</button>
          <button id="prof-copy-backup-btn" class="btn btn-sky" type="button">💾 Sao chép mã khôi phục toàn bộ tiến trình</button>
          <button id="prof-share-qr-btn" class="btn btn-sun" type="button">📲 Chia sẻ QR thành tích &amp; link học</button>
          <button id="prof-switch-btn" class="btn btn-soft" type="button">🔄 Đổi hoặc thêm tài khoản khác</button>
          <button id="prof-logout-btn" class="btn btn-berry" type="button">🚪 Đăng xuất về chế độ Khách</button>
        </div>`;

      document.getElementById('auth-close-btn')?.addEventListener('click', () => closeAuthModal(false));
      document.getElementById('prof-cloud-sync-btn')?.addEventListener('click', async (e) => {
        const btn = e.currentTarget;
        if (btn) { btn.disabled = true; btn.textContent = '⏳ Đang đồng bộ lên đám mây...'; }
        await pushMyScoreToGlobal(false);
        if (btn) { btn.disabled = false; btn.textContent = '☁️ Đồng bộ tài khoản & tiến trình ngay'; }
      });
      document.getElementById('prof-copy-backup-btn')?.addEventListener('click', () => {
        const code = encodeBackupCode(user, state);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).then(() => {
            playSfx('correct');
            showToast('💾 Đã sao chép mã khôi phục (NT3D1...)! Hãy lưu lại để dùng trên mọi máy.');
          }).catch(() => {
            window.prompt('Sao chép mã khôi phục tài khoản của bạn:', code);
          });
        } else {
          window.prompt('Sao chép mã khôi phục tài khoản của bạn:', code);
        }
      });
      document.getElementById('prof-share-qr-btn')?.addEventListener('click', () => {
        closeAuthModal(false);
        openQrModal('invite');
      });
      document.getElementById('prof-switch-btn')?.addEventListener('click', () => {
        switchAccountProgress(null);
        openAuthModal('login');
      });
      document.getElementById('prof-logout-btn')?.addEventListener('click', () => {
        switchAccountProgress(null);
        closeAuthModal(true);
        showToast('Đã đăng xuất! Đang dùng tiến độ Khách.');
      });
      return;
    }

    const savedList = Object.values(auth.users || {});
    const cloudPickList = (globalPlayers || []).filter((rp) => rp && rp.username && !auth.users[rp.username]);
    const isReg = authUi.tab === 'register';

    body.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
        <h2 id="auth-modal-title" style="font-size:1.15rem;font-weight:900;">🎓 Tài Khoản NeuroToon 3D</h2>
        <button id="auth-close-btn" class="icon-btn" type="button" aria-label="Đóng">✕</button>
      </div>

      <div class="auth-hero-strip">
        <div style="flex-shrink:0;">${sparkySvg('happy', 52)}</div>
        <div style="font-size:0.82rem;font-weight:800;line-height:1.38;">
          Đăng nhập để đồng bộ tài khoản, <strong>XP &amp; toàn bộ tiến trình 489 câu</strong> trên mọi máy (điện thoại &amp; máy tính)!
        </div>
      </div>

      <div class="auth-tabs">
        <button class="auth-tab ${!isReg ? 'active' : ''}" data-auth-tab="login" type="button">🔑 Đăng nhập</button>
        <button class="auth-tab ${isReg ? 'active' : ''}" data-auth-tab="register" type="button">✨ Tạo tài khoản</button>
      </div>

      ${authUi.err ? `<div class="auth-error">⚠️ ${escHtml(authUi.err)}</div>` : ''}

      ${!isReg ? `
        <form id="auth-login-form">
          <div class="field-group">
            <label class="field-label" for="login-user">Tên đăng nhập</label>
            <input id="login-user" class="field-input" placeholder="VD: minhanh2026" autocomplete="username" required />
          </div>
          <div class="field-group">
            <label class="field-label" for="login-pass">Mật khẩu</label>
            <div class="pass-wrap">
              <input id="login-pass" class="field-input" type="${authUi.showPass ? 'text' : 'password'}" placeholder="Nhập mật khẩu..." autocomplete="current-password" required />
              <button id="toggle-pass-btn" class="pass-eye-btn" type="button" aria-label="Hiện/ẩn mật khẩu">${authUi.showPass ? '🙈' : '👁️'}</button>
            </div>
          </div>
          <button class="btn btn-primary" style="width:100%;margin-top:4px;" type="submit">🚀 Đăng nhập vào học ngay</button>
        </form>
        ${savedList.length > 0 ? `
          <div style="margin-top:12px;">
            <div style="font-size:0.76rem;font-weight:900;color:var(--muted);">Tài khoản đã lưu trên máy (chạm để điền nhanh):</div>
            <div class="saved-accounts">
              ${savedList.map((u) => `
                <button class="saved-acc-chip" data-pick-user="${escHtml(u.username)}" type="button">
                  ${avatarSvg(u.avatar, 20)} <span>${escHtml(u.name)} (@${escHtml(u.username)})</span>
                </button>
              `).join('')}
            </div>
          </div>` : ''}
        ${cloudPickList.length > 0 ? `
          <div style="margin-top:12px;">
            <div style="font-size:0.76rem;font-weight:900;color:var(--muted);">☁️ Tài khoản đang có trên BXH (chạm để đăng nhập / khôi phục):</div>
            <div class="saved-accounts">
              ${cloudPickList.map((rp) => `
                <button class="saved-acc-chip" data-pick-user="${escHtml(rp.username)}" type="button">
                  ${avatarSvg(rp.avatar, 20)} <span>${escHtml(rp.name)} (@${escHtml(rp.username)} • ${rp.xp} XP)</span>
                </button>
              `).join('')}
            </div>
          </div>` : ''}
        <details style="margin-top:11px;border-top:1.5px dashed var(--line);padding-top:9px;">
          <summary style="cursor:pointer;font-size:0.8rem;font-weight:900;color:var(--muted);">💾 Hoặc khôi phục bằng Mã sao lưu (NT3D1...) ▾</summary>
          <form id="auth-restore-code-form" style="display:flex;gap:7px;margin-top:8px;flex-wrap:wrap;">
            <input id="restore-code-input" class="field-input" style="flex:1;min-width:170px;" placeholder="Dán mã NT3D1..." required />
            <button class="btn btn-mint btn-sm" type="submit">🔄 Khôi phục</button>
          </form>
        </details>
      ` : `
        <form id="auth-reg-form">
          <div class="field-group">
            <label class="field-label" for="reg-name">Tên hiển thị (Sparky sẽ gọi tên bạn!)</label>
            <input id="reg-name" class="field-input" placeholder="VD: Minh Anh" required />
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <div class="field-group">
              <label class="field-label" for="reg-user">Tên đăng nhập</label>
              <input id="reg-user" class="field-input" placeholder="khongdau" autocomplete="username" required />
            </div>
            <div class="field-group">
              <label class="field-label" for="reg-pass">Mật khẩu (≥4 ký tự)</label>
              <div class="pass-wrap">
                <input id="reg-pass" class="field-input" type="${authUi.showPass ? 'text' : 'password'}" placeholder="••••" autocomplete="new-password" required />
                <button id="toggle-pass-btn" class="pass-eye-btn" type="button" aria-label="Hiện/ẩn mật khẩu">${authUi.showPass ? '🙈' : '👁️'}</button>
              </div>
            </div>
          </div>
          <div class="field-group">
            <span class="field-label">Chọn linh vật đại diện:</span>
            <div class="avatar-grid">
              ${AVATARS.map((av) => `
                <button class="avatar-choice ${authUi.regAvatar === av.id ? 'active' : ''}" data-ava="${av.id}" type="button">
                  ${avatarSvg(av.id, 34)}
                  <span>${escHtml(av.name)}</span>
                </button>
              `).join('')}
            </div>
          </div>
          <div class="field-group">
            <span class="field-label">Mục tiêu 3 ngày:</span>
            <div class="goal-grid">
              ${['Qua môn ≥ 6.0', 'Khá giỏi ≥ 8.0', 'Thủ khoa ≥ 9.5'].map((g) => `
                <button class="goal-chip ${authUi.regGoal === g ? 'active' : ''}" data-goal="${escHtml(g)}" type="button">${escHtml(g)}</button>
              `).join('')}
            </div>
          </div>
          <button class="btn btn-mint" style="width:100%;" type="submit">✨ Tạo tài khoản &amp; Bắt đầu</button>
        </form>
      `}

      <div style="border-top:1.5px dashed var(--line);margin-top:14px;padding-top:11px;text-align:center;">
        <button id="auth-guest-btn" class="btn btn-sm btn-soft" style="width:100%;" type="button">🎮 Học thử ngay (Chế độ Khách không cần mật khẩu)</button>
      </div>
    `;

    document.getElementById('auth-close-btn')?.addEventListener('click', () => closeAuthModal(true));
    document.getElementById('auth-guest-btn')?.addEventListener('click', () => {
      closeAuthModal(true);
      playSfx('pop');
      showToast('Đang học ở chế độ Khách — mọi tiến độ vẫn được lưu trên máy!');
    });
    document.querySelectorAll('[data-auth-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        authUi.tab = b.dataset.authTab;
        authUi.err = '';
        renderAuthModal();
      });
    });
    document.getElementById('toggle-pass-btn')?.addEventListener('click', () => {
      authUi.showPass = !authUi.showPass;
      const inp = document.getElementById('login-pass') || document.getElementById('reg-pass');
      if (inp) inp.type = authUi.showPass ? 'text' : 'password';
      const btn = document.getElementById('toggle-pass-btn');
      if (btn) btn.textContent = authUi.showPass ? '🙈' : '👁️';
    });
    document.querySelectorAll('[data-pick-user]').forEach((b) => {
      b.addEventListener('click', () => {
        const uInp = document.getElementById('login-user');
        if (uInp) uInp.value = b.dataset.pickUser;
        document.getElementById('login-pass')?.focus();
      });
    });
    document.querySelectorAll('[data-ava]').forEach((b) => {
      b.addEventListener('click', () => {
        authUi.regAvatar = b.dataset.ava;
        document.querySelectorAll('[data-ava]').forEach((x) => x.classList.toggle('active', x === b));
      });
    });
    document.querySelectorAll('[data-goal]').forEach((b) => {
      b.addEventListener('click', () => {
        authUi.regGoal = b.dataset.goal;
        document.querySelectorAll('[data-goal]').forEach((x) => x.classList.toggle('active', x === b));
      });
    });

    document.getElementById('auth-restore-code-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = document.getElementById('restore-code-input')?.value || '';
      const vault = decodeBackupCode(raw);
      if (!vault) {
        authUi.err = 'Mã sao lưu chưa đúng định dạng (cần bắt đầu bằng NT3D1...).';
        playSfx('wrong');
        renderAuthModal();
        return;
      }
      applyRestoredAccount(vault);
      closeAuthModal(false);
      playSfx('victory');
      launchConfetti();
      showToast(`💾 Đã khôi phục toàn bộ tài khoản ${vault.n} (${state.xp} XP)!`);
    });

    document.getElementById('auth-login-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const uRaw = (document.getElementById('login-user')?.value || '').trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
      const pRaw = document.getElementById('login-pass')?.value || '';
      if (!uRaw) return;
      const pHash = hashPass(uRaw, pRaw);
      const submitBtn = e.target.querySelector('button[type="submit"]');
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '⏳ Đang kiểm tra đám mây...'; }

      const found = auth.users[uRaw];
      if (found) {
        if (found.passHash !== pHash) {
          authUi.err = `Sai mật khẩu cho tài khoản "@${uRaw}"! Hãy kiểm tra lại mật khẩu.`;
          playSfx('wrong');
          renderAuthModal();
          return;
        }
        auth.guestDismissed = true;
        switchAccountProgress(uRaw);
        closeAuthModal(false);
        playSfx('correct');
        showToast(`Chào mừng ${found.name} quay trở lại! ⚡`);
        fetchUserVault(uRaw).then((vault) => {
          if (vault && vault.ph === found.passHash) {
            const merged = mergeProgressState(state, vault);
            if ((merged.xp || 0) > (state.xp || 0) || countSeenInQMap(merged.qMap) > countSeenInQMap(state.qMap)) {
              state = merged;
              saveState();
              applyTheme();
              updateTopHud();
              renderCurrentView();
            }
          }
          pushMyScoreToGlobal(true);
        });
        return;
      }

      const vault = await fetchUserVault(uRaw);
      if (vault) {
        if (vault.ph !== pHash) {
          authUi.err = `Sai mật khẩu cho tài khoản "@${uRaw}" trên đám mây!`;
          playSfx('wrong');
          renderAuthModal();
          return;
        }
        applyRestoredAccount(vault);
        closeAuthModal(false);
        playSfx('victory');
        launchConfetti();
        showToast(`☁️ Đã đăng nhập & khôi phục tiến trình của ${vault.n} (${state.xp} XP) từ đám mây!`);
        return;
      }

      if (!globalPlayers || !globalPlayers.length) {
        await fetchGlobalLeaderboard(true);
      }
      const rp = (globalPlayers || []).find((p) => p.username === uRaw);
      if (rp) {
        if (pRaw.length < 4) {
          authUi.err = `Nhập mật khẩu tối thiểu 4 ký tự để khôi phục & bảo vệ tài khoản "@${uRaw}" từ BXH!`;
          playSfx('wrong');
          renderAuthModal();
          return;
        }
        const legacyVault = {
          v: 1,
          t: 'vault',
          u: uRaw,
          n: rp.name,
          a: rp.avatar,
          g: 'Thủ khoa ≥ 9.5',
          ph: pHash,
          xp: rp.xp || 0,
          st: rp.streak || 1,
          ld: todayKey(),
          td: todayKey(),
          tc: rp.todayCount || 0,
          be: rp.bestExam || null,
          th: 0,
          sd: 1,
          ts: Date.now(),
          q: '',
        };
        applyRestoredAccount(legacyVault, pHash);
        closeAuthModal(false);
        playSfx('victory');
        launchConfetti();
        showToast(`✨ Đã khôi phục tài khoản ${rp.name} (@${uRaw}) với ${state.xp} XP từ BXH chung!`);
        return;
      }

      authUi.err = `Không tìm thấy tài khoản "@${uRaw}" trên máy hay đám mây. Hãy bấm "✨ Tạo tài khoản" để đăng ký mới!`;
      playSfx('wrong');
      renderAuthModal();
    });

    document.getElementById('auth-reg-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = (document.getElementById('reg-name')?.value || '').trim();
      const uRaw = (document.getElementById('reg-user')?.value || '').trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
      const pRaw = document.getElementById('reg-pass')?.value || '';
      if (!name || uRaw.length < 3) {
        authUi.err = 'Tên đăng nhập cần tối thiểu 3 ký tự (chữ/số không dấu).';
        playSfx('wrong');
        renderAuthModal();
        return;
      }
      if (pRaw.length < 4) {
        authUi.err = 'Mật khẩu cần tối thiểu 4 ký tự.';
        playSfx('wrong');
        renderAuthModal();
        return;
      }
      if (auth.users[uRaw]) {
        authUi.err = `Tên đăng nhập "@${uRaw}" đã tồn tại. Hãy chọn tên khác hoặc đăng nhập!`;
        playSfx('wrong');
        renderAuthModal();
        return;
      }

      const submitBtn = e.target.querySelector('button[type="submit"]');
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '⏳ Đang kiểm tra tên tài khoản...'; }

      const existingVault = await fetchUserVault(uRaw);
      if (existingVault) {
        authUi.err = `Tên đăng nhập "@${uRaw}" đã có trên đám mây! Hãy chuyển sang tab "🔑 Đăng nhập" để khôi phục tài khoản & tiến trình.`;
        playSfx('wrong');
        renderAuthModal();
        return;
      }

      if (!globalPlayers || !globalPlayers.length) {
        await fetchGlobalLeaderboard(true);
      }
      const legacyRp = (globalPlayers || []).find((p) => p.username === uRaw);

      // Migrate Guest progress if Guest has studied already
      const guestXp = !auth.currentUser ? (state.xp || 0) : 0;
      const guestSeen = !auth.currentUser ? countSeenInQMap(state.qMap) : 0;
      auth.users[uRaw] = {
        username: uRaw,
        name,
        passHash: hashPass(uRaw, pRaw),
        avatar: authUi.regAvatar,
        goal: authUi.regGoal,
        createdAt: Date.now(),
      };
      auth.guestDismissed = true;
      if (guestXp > 0 || guestSeen > 0) {
        const cloned = JSON.parse(JSON.stringify(state));
        auth.currentUser = uRaw;
        saveAuth();
        state = cloned;
        saveState();
        updateTopHud();
        updateAuthHud();
        renderCurrentView();
      } else {
        switchAccountProgress(uRaw);
      }

      if (legacyRp) {
        state.xp = Math.max(state.xp || 0, Number(legacyRp.xp) || 0);
        state.todayCount = Math.max(state.todayCount || 0, Number(legacyRp.todayCount) || 0);
        state.streak = Math.max(state.streak || 1, Number(legacyRp.streak) || 1);
        if (legacyRp.bestExam) {
          state.bestExam = state.bestExam == null ? Number(legacyRp.bestExam) : Math.max(Number(state.bestExam), Number(legacyRp.bestExam));
        }
        saveState();
        updateTopHud();
        renderCurrentView();
      }

      closeAuthModal(false);
      playSfx('victory');
      launchConfetti();
      showToast(`Tạo tài khoản ${name} thành công! 🎉`);
      pushMyScoreToGlobal(true);
    });
  }

  // ====== OFFLINE ISO/IEC 18004 QR ENCODER (VERSIONS 1-10, LEVEL M, UTF-8) ======
  const QR_GF_EXP = new Uint8Array(512);
  const QR_GF_LOG = new Uint8Array(256);
  (() => {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      QR_GF_EXP[i] = x;
      QR_GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) QR_GF_EXP[i] = QR_GF_EXP[i - 255];
  })();

  function qrGfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return QR_GF_EXP[QR_GF_LOG[a] + QR_GF_LOG[b]];
  }

  function qrRsRemainder(data, ecLen) {
    let gen = [1];
    for (let i = 0; i < ecLen; i++) {
      const next = new Array(gen.length + 1).fill(0);
      const factor = QR_GF_EXP[i];
      for (let j = 0; j < gen.length; j++) {
        next[j] ^= gen[j];
        next[j + 1] ^= qrGfMul(gen[j], factor);
      }
      gen = next;
    }
    const res = new Uint8Array(ecLen);
    for (let i = 0; i < data.length; i++) {
      const coef = data[i] ^ res[0];
      res.copyWithin(0, 1);
      res[ecLen - 1] = 0;
      if (coef !== 0) {
        for (let j = 0; j < ecLen; j++) res[j] ^= qrGfMul(gen[j + 1], coef);
      }
    }
    return res;
  }

  const QR_SPECS_M = [
    null,
    { cap: 16, ec: 10, blocks: [16], align: [] },
    { cap: 28, ec: 16, blocks: [28], align: [6, 18] },
    { cap: 44, ec: 26, blocks: [44], align: [6, 22] },
    { cap: 64, ec: 18, blocks: [32, 32], align: [6, 26] },
    { cap: 86, ec: 24, blocks: [43, 43], align: [6, 30] },
    { cap: 108, ec: 16, blocks: [27, 27, 27, 27], align: [6, 34] },
    { cap: 124, ec: 18, blocks: [31, 31, 31, 31], align: [6, 22, 38] },
    { cap: 154, ec: 22, blocks: [38, 38, 39, 39], align: [6, 24, 42] },
    { cap: 182, ec: 22, blocks: [36, 36, 36, 37, 37], align: [6, 26, 46] },
    { cap: 216, ec: 26, blocks: [43, 43, 43, 43, 44], align: [6, 28, 50] },
  ];
  const QR_FORMAT_M = [0x5412, 0x5125, 0x5e7c, 0x5b4b, 0x45f9, 0x40ce, 0x4f97, 0x4aa0];
  const QR_VERSION_INFO = { 7: 0x7c94, 8: 0x85bc, 9: 0x9a99, 10: 0xa4d3 };

  function encodeQrMatrix(text) {
    const rawBytes = new TextEncoder().encode(String(text || ''));
    let ver = 0;
    for (let v = 1; v <= 10; v++) {
      const hdrBytes = v <= 9 ? 2 : 3;
      if (rawBytes.length + hdrBytes <= QR_SPECS_M[v].cap) { ver = v; break; }
    }
    if (!ver) ver = 10;
    const spec = QR_SPECS_M[ver];
    const maxBytes = spec.cap - (ver <= 9 ? 2 : 3);
    const bytes = rawBytes.length > maxBytes ? rawBytes.slice(0, maxBytes) : rawBytes;

    // Bit stream assembly
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, ver <= 9 ? 8 : 16);
    for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);
    const maxDataBits = spec.cap * 8;
    const termLen = Math.min(4, maxDataBits - bits.length);
    pushBits(0, termLen);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCw = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataCw.push(b);
    }
    let padToggle = 0;
    while (dataCw.length < spec.cap) {
      dataCw.push(padToggle ? 0x11 : 0xec);
      padToggle ^= 1;
    }

    // Split into blocks & compute Reed-Solomon EC
    const dBlocks = [];
    const eBlocks = [];
    let offset = 0;
    for (const bLen of spec.blocks) {
      const slice = dataCw.slice(offset, offset + bLen);
      offset += bLen;
      dBlocks.push(slice);
      eBlocks.push(qrRsRemainder(slice, spec.ec));
    }

    const finalBits = [];
    const maxBlockLen = Math.max(...spec.blocks);
    for (let i = 0; i < maxBlockLen; i++) {
      for (const blk of dBlocks) {
        if (i < blk.length) {
          for (let b = 7; b >= 0; b--) finalBits.push((blk[i] >> b) & 1);
        }
      }
    }
    for (let i = 0; i < spec.ec; i++) {
      for (const eb of eBlocks) {
        for (let b = 7; b >= 0; b--) finalBits.push((eb[i] >> b) & 1);
      }
    }

    const size = 21 + 4 * (ver - 1);
    const base = Array.from({ length: size }, () => new Int8Array(size));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

    const setFunc = (r, c, val) => {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        base[r][c] = val ? 1 : 0;
        isFunc[r][c] = 1;
      }
    };

    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr;
          const c = c0 + dc;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          const on = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6 &&
            (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setFunc(r, c, on ? 1 : 0);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Alignment patterns
    for (const ar of spec.align) {
      for (const ac of spec.align) {
        if (isFunc[ar][ac]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const on = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
            setFunc(ar + dr, ac + dc, on ? 1 : 0);
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      if (!isFunc[6][i]) setFunc(6, i, i % 2 === 0 ? 1 : 0);
      if (!isFunc[i][6]) setFunc(i, 6, i % 2 === 0 ? 1 : 0);
    }

    // Dark module + Reserve format strips
    setFunc(size - 8, 8, 1);
    for (let i = 0; i < 9; i++) {
      if (i !== 6) {
        if (!isFunc[8][i]) setFunc(8, i, 0);
        if (!isFunc[i][8]) setFunc(i, 8, 0);
      }
    }
    for (let i = 0; i < 8; i++) {
      if (!isFunc[8][size - 1 - i]) setFunc(8, size - 1 - i, 0);
      if (i < 7 && !isFunc[size - 1 - i][8]) setFunc(size - 1 - i, 8, 0);
    }

    // Version info (V7-10)
    if (ver >= 7) {
      const vBits = QR_VERSION_INFO[ver];
      for (let i = 0; i < 18; i++) {
        const bit = (vBits >> i) & 1;
        const r = Math.floor(i / 3);
        const c = size - 11 + (i % 3);
        setFunc(r, c, bit);
        setFunc(c, r, bit);
      }
    }

    // Place data bits in zig-zag
    let bitIdx = 0;
    let upward = true;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let step = 0; step < size; step++) {
        const r = upward ? size - 1 - step : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = right - dx;
          if (!isFunc[r][c]) {
            base[r][c] = bitIdx < finalBits.length ? finalBits[bitIdx++] : 0;
          }
        }
      }
      upward = !upward;
    }

    const applyMask = (maskId) => {
      const mat = base.map((row) => Array.from(row));
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (isFunc[r][c]) continue;
          let inv = false;
          if (maskId === 0) inv = (r + c) % 2 === 0;
          else if (maskId === 1) inv = r % 2 === 0;
          else if (maskId === 2) inv = c % 3 === 0;
          else if (maskId === 3) inv = (r + c) % 3 === 0;
          else if (maskId === 4) inv = (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
          else if (maskId === 5) inv = ((r * c) % 2) + ((r * c) % 3) === 0;
          else if (maskId === 6) inv = (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
          else if (maskId === 7) inv = (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
          if (inv) mat[r][c] ^= 1;
        }
      }
      const fBits = QR_FORMAT_M[maskId];
      for (let i = 0; i <= 5; i++) mat[8][i] = (fBits >> (14 - i)) & 1;
      mat[8][7] = (fBits >> 8) & 1;
      mat[8][8] = (fBits >> 7) & 1;
      mat[7][8] = (fBits >> 6) & 1;
      for (let i = 0; i <= 5; i++) mat[5 - i][8] = (fBits >> (5 - i)) & 1;
      for (let i = 0; i < 7; i++) mat[size - 1 - i][8] = (fBits >> (14 - i)) & 1;
      for (let i = 0; i < 8; i++) mat[8][size - 8 + i] = (fBits >> (7 - i)) & 1;
      return mat;
    };

    const scoreMatrix = (mat) => {
      let pen = 0;
      for (let r = 0; r < size; r++) {
        let run = 1;
        for (let c = 1; c < size; c++) {
          if (mat[r][c] === mat[r][c - 1]) {
            run += 1;
            if (run === 5) pen += 3;
            else if (run > 5) pen += 1;
          } else run = 1;
        }
      }
      for (let c = 0; c < size; c++) {
        let run = 1;
        for (let r = 1; r < size; r++) {
          if (mat[r][c] === mat[r - 1][c]) {
            run += 1;
            if (run === 5) pen += 3;
            else if (run > 5) pen += 1;
          } else run = 1;
        }
      }
      for (let r = 0; r < size - 1; r++) {
        for (let c = 0; c < size - 1; c++) {
          const v = mat[r][c];
          if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) pen += 3;
        }
      }
      let dark = 0;
      for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) dark += mat[r][c];
      const pct = (dark * 100) / (size * size);
      pen += Math.floor(Math.abs(pct - 50) / 5) * 10;
      return pen;
    };

    let bestMat = null;
    let bestScore = Infinity;
    for (let m = 0; m < 8; m++) {
      const cand = applyMask(m);
      const sc = scoreMatrix(cand);
      if (sc < bestScore) { bestScore = sc; bestMat = cand; }
    }
    return { size, ver, byteCount: bytes.length, truncated: rawBytes.length > maxBytes, matrix: bestMat };
  }
  // ====== END OFFLINE ISO QR ENCODER ======

  function renderQrSvg(qrObj) {
    const qz = 4;
    const dim = qrObj.size + qz * 2;
    let rects = '';
    for (let r = 0; r < qrObj.size; r++) {
      for (let c = 0; c < qrObj.size; c++) {
        if (qrObj.matrix[r][c]) {
          rects += `<rect x="${c + qz}" y="${r + qz}" width="1" height="1"/>`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges" role="img" aria-label="Mã QR chia sẻ">
      <rect width="${dim}" height="${dim}" fill="#FFFFFF"/>
      <g fill="#1E1B2E">${rects}</g>
    </svg>`;
  }

  function downloadQrPng(qrObj, urlText) {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 760;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFF9ED';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#1E1B2E';
    ctx.lineWidth = 6;
    ctx.fillRect(28, 28, 584, 704);
    ctx.strokeRect(28, 28, 584, 704);

    ctx.fillStyle = '#FFD147';
    ctx.fillRect(31, 31, 578, 74);
    ctx.fillStyle = '#1E1B2E';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NeuroToon 3D — Quét QR Để Ôn Thi', 320, 78);

    const qz = 4;
    const totalMod = qrObj.size + qz * 2;
    const boxSize = 480;
    const modPx = Math.floor(boxSize / totalMod);
    const drawDim = modPx * totalMod;
    const startX = Math.floor((640 - drawDim) / 2);
    const startY = 136;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(startX, startY, drawDim, drawDim);
    ctx.fillStyle = '#1E1B2E';
    for (let r = 0; r < qrObj.size; r++) {
      for (let c = 0; c < qrObj.size; c++) {
        if (qrObj.matrix[r][c]) {
          ctx.fillRect(startX + (c + qz) * modPx, startY + (r + qz) * modPx, modPx, modPx);
        }
      }
    }

    ctx.font = 'bold 20px sans-serif';
    const shortUrl = urlText.length > 48 ? urlText.slice(0, 45) + '...' : urlText;
    ctx.fillText(shortUrl, 320, 668);
    ctx.fillStyle = '#5B5672';
    ctx.font = '18px sans-serif';
    ctx.fillText('489 câu Thần kinh • Học nhanh 3 ngày', 320, 702);

    const link = document.createElement('a');
    link.download = 'neurotoon-qr.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('Đã tải ảnh thẻ QR (PNG)!');
  }

  // ====== GLOBAL SHARED LEADERBOARD (ZERO-CORS NTFY + GOSSIP SNAPSHOTS) & CLOUD ROOMS ======
  const RIVALS_KEY = 'neurotoon_rivals_v1';
  const CLOUD_KEY = 'neurotoon_cloud_v1';
  const GLOBAL_CACHE_KEY = 'neurotoon_global_cache_v1';
  const GLOBAL_NTFY_URL = 'https://ntfy.sh/neurotoon3d-global-v2-9f4c2a';

  let rivalsMem = null;
  let cloudMem = null;
  let globalMem = null;

  function loadRivals() {
    try {
      const raw = localStorage.getItem(RIVALS_KEY) || rivalsMem;
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }
  function saveRivals(list) {
    try {
      const s = JSON.stringify(list);
      rivalsMem = s;
      localStorage.setItem(RIVALS_KEY, s);
    } catch (_) {}
  }

  function loadCloudCfg() {
    const preset = (typeof window !== 'undefined' && window.NEURO_CLOUD_CONFIG) ? window.NEURO_CLOUD_CONFIG : {};
    const blank = {
      dbUrl: preset.dbUrl || '',
      room: preset.room || 'thankinh-3ngay',
      players: [],
      lastSync: 0,
    };
    try {
      const raw = localStorage.getItem(CLOUD_KEY) || cloudMem;
      if (!raw) return blank;
      const parsed = JSON.parse(raw);
      const merged = Object.assign(blank, parsed, {
        players: Array.isArray(parsed.players) ? parsed.players : [],
      });
      delete merged.showBots;
      return merged;
    } catch (_) {
      return blank;
    }
  }
  function saveCloudCfg(cfg) {
    try {
      const s = JSON.stringify(cfg);
      cloudMem = s;
      localStorage.setItem(CLOUD_KEY, s);
    } catch (_) {}
  }

  function loadGlobalCache() {
    try {
      const raw = localStorage.getItem(GLOBAL_CACHE_KEY) || globalMem;
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }
  function saveGlobalCache(list) {
    try {
      const s = JSON.stringify(list);
      globalMem = s;
      localStorage.setItem(GLOBAL_CACHE_KEY, s);
    } catch (_) {}
  }

  let rivalsList = loadRivals();
  const cloudCfg = loadCloudCfg();
  let globalPlayers = loadGlobalCache();
  let lastGlobalClearedAt = 0;
  let lastSnapPushMs = 0;

  function toBase64Url(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function fromBase64Url(b64u) {
    let b64 = String(b64u || '').replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function bytesToBase64Url(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function base64UrlToBytes(b64u) {
    let b64 = String(b64u || '').replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  function getUserVaultUrl(username) {
    const u = String(username || '').trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
    return `https://ntfy.sh/nt3d-vault-${hashPass('NT3D_VAULT_V1', u)}`;
  }

  function packQMap(qMap, refNow = Date.now()) {
    const total = DATA.total || 489;
    const bytes = new Uint8Array(total);
    let lastNonZero = -1;
    for (let i = 0; i < total; i++) {
      const qs = qMap && qMap[i + 1];
      if (!qs || (!qs.seen && !qs.box && !qs.hospital && !qs.star)) continue;
      const box = Math.max(0, Math.min(4, Number(qs.box) || 0));
      const hosp = Math.max(0, Math.min(2, Number(qs.hospital) || 0));
      const star = qs.star ? 1 : 0;
      const remHrs = (qs.due && qs.due > refNow) ? (qs.due - refNow) / 3600000 : 0;
      const dueB = remHrs > 36 ? 3 : remHrs > 6 ? 2 : remHrs > 0 ? 1 : 0;
      const val = (box & 7) | ((hosp & 3) << 3) | ((star & 1) << 5) | ((dueB & 3) << 6);
      if (val) {
        bytes[i] = val;
        lastNonZero = i;
      }
    }
    if (lastNonZero < 0) return '';
    return bytesToBase64Url(bytes.subarray(0, lastNonZero + 1));
  }

  function unpackQMap(b64u, savedTs = Date.now()) {
    const qMap = {};
    if (!b64u) return qMap;
    try {
      const bytes = base64UrlToBytes(b64u);
      const baseTs = Number(savedTs) || Date.now();
      const maxLen = Math.min(bytes.length, DATA.total || 489);
      for (let i = 0; i < maxLen; i++) {
        const b = bytes[i];
        if (!b) continue;
        const box = Math.min(4, b & 7);
        const hosp = Math.min(2, (b >> 3) & 3);
        const star = Boolean((b >> 5) & 1);
        const dueB = (b >> 6) & 3;
        const hrs = dueB === 3 ? 72 : dueB === 2 ? 16 : dueB === 1 ? 2 : 0;
        const due = dueB > 0 ? (baseTs + hrs * 3600 * 1000) : 0;
        qMap[i + 1] = {
          box,
          seen: (box > 0 || hosp > 0) ? Math.max(1, box) : 0,
          ok: box > 0 ? Math.max(1, box) : 0,
          bad: hosp > 0 ? 1 : 0,
          due,
          hospital: hosp,
          star,
        };
      }
    } catch (_) {}
    return qMap;
  }

  function countSeenInQMap(qMap) {
    let n = 0;
    if (!qMap || typeof qMap !== 'object') return 0;
    Object.values(qMap).forEach((qs) => { if (qs && qs.seen > 0) n += 1; });
    return n;
  }

  function packUserVault(userObj, stObj) {
    const now = Date.now();
    return {
      v: 1,
      t: 'vault',
      u: userObj.username,
      n: String(userObj.name || '').slice(0, 32),
      a: AVATARS.some((av) => av.id === userObj.avatar) ? userObj.avatar : 'sparky',
      g: String(userObj.goal || 'Thủ khoa ≥ 9.5').slice(0, 32),
      ph: userObj.passHash,
      xp: Math.max(0, Number(stObj.xp) || 0),
      st: Math.max(1, Number(stObj.streak) || 1),
      ld: stObj.lastDate || todayKey(),
      td: stObj.todayDate || todayKey(),
      tc: Math.max(0, Number(stObj.todayCount) || 0),
      be: stObj.bestExam == null ? null : Number(stObj.bestExam),
      ce: Math.max(0, Number(stObj.cleanExams) || 0),
      bce: stObj.bestCleanExam == null ? null : Number(stObj.bestCleanExam),
      dg: Math.max(0, Number(stObj.dailyGoalHits) || 0),
      mc: Array.isArray(stObj.medals) ? stObj.medals.length : 0,
      mids: Array.isArray(stObj.medals) ? stObj.medals : [],
      th: stObj.theme === 'dark' ? 1 : 0,
      sd: stObj.sound === false ? 0 : 1,
      ts: now,
      q: packQMap(stObj.qMap || {}, now),
    };
  }

  function encodeBackupCode(userObj, stObj) {
    return 'NT3D1.' + toBase64Url(JSON.stringify(packUserVault(userObj, stObj)));
  }

  function decodeBackupCode(raw) {
    const txt = String(raw || '').trim();
    if (!txt.startsWith('NT3D1.')) return null;
    try {
      const obj = JSON.parse(fromBase64Url(txt.slice(6)));
      if (!obj || obj.t !== 'vault' || !obj.u || !obj.n || !obj.ph) return null;
      return obj;
    } catch (_) {
      return null;
    }
  }

  function mergeProgressState(localSt, cloudVault) {
    const base = Object.assign(makeBlankState(), localSt || {});
    base.qMap = Object.assign({}, base.qMap || {});
    if (!cloudVault || typeof cloudVault !== 'object') return base;

    const today = todayKey();
    const cloudQ = unpackQMap(cloudVault.q || '', cloudVault.ts || Date.now());
    const cloudNewer = (Number(cloudVault.ts) || 0) >= (Number(base._savedAt) || 0);

    base.xp = Math.max(Number(base.xp) || 0, Number(cloudVault.xp) || 0);
    base.streak = Math.max(Number(base.streak) || 1, Number(cloudVault.st) || 1);
    if (cloudVault.be != null) {
      base.bestExam = base.bestExam == null ? Number(cloudVault.be) : Math.max(Number(base.bestExam), Number(cloudVault.be));
    }
    base.cleanExams = Math.max(Number(base.cleanExams) || 0, Number(cloudVault.ce) || 0);
    if (cloudVault.bce != null) {
      base.bestCleanExam = base.bestCleanExam == null ? Number(cloudVault.bce) : Math.max(Number(base.bestCleanExam), Number(cloudVault.bce));
    }
    base.dailyGoalHits = Math.max(Number(base.dailyGoalHits) || 0, Number(cloudVault.dg) || 0);
    base.medals = Array.from(new Set([...(Array.isArray(base.medals) ? base.medals : []), ...(Array.isArray(cloudVault.mids) ? cloudVault.mids : [])]));
    const localToday = base.todayDate === today ? (Number(base.todayCount) || 0) : 0;
    const cloudToday = cloudVault.td === today ? (Number(cloudVault.tc) || 0) : 0;
    base.todayDate = today;
    base.todayCount = Math.max(localToday, cloudToday);
    if (cloudVault.ld && (!base.lastDate || String(cloudVault.ld) > String(base.lastDate))) {
      base.lastDate = String(cloudVault.ld);
    }
    if (cloudNewer && (cloudVault.th === 0 || cloudVault.th === 1)) {
      base.theme = cloudVault.th === 1 ? 'dark' : 'light';
    }
    if (cloudNewer && (cloudVault.sd === 0 || cloudVault.sd === 1)) {
      base.sound = cloudVault.sd !== 0;
    }

    const allKeys = new Set([...Object.keys(base.qMap), ...Object.keys(cloudQ)]);
    allKeys.forEach((k) => {
      const lq = base.qMap[k];
      const cq = cloudQ[k];
      if (!cq) return;
      if (!lq) {
        base.qMap[k] = cq;
        return;
      }
      base.qMap[k] = {
        box: Math.max(Number(lq.box) || 0, Number(cq.box) || 0),
        seen: Math.max(Number(lq.seen) || 0, Number(cq.seen) || 0),
        ok: Math.max(Number(lq.ok) || 0, Number(cq.ok) || 0),
        bad: Math.max(Number(lq.bad) || 0, Number(cq.bad) || 0),
        due: Math.max(Number(lq.due) || 0, Number(cq.due) || 0),
        hospital: cloudNewer ? cq.hospital : (Number(lq.hospital) || 0),
        star: Boolean(lq.star || cq.star),
      };
    });
    base._savedAt = Date.now();
    return base;
  }

  async function fetchUserVault(username) {
    const u = String(username || '').trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
    if (u.length < 3) return null;
    try {
      const ctrl = new AbortController();
      const tid = setTimeout(() => ctrl.abort(), 5000);
      const res = await fetch(`${getUserVaultUrl(u)}/json?poll=1&since=all&_=${Date.now()}`, { signal: ctrl.signal });
      clearTimeout(tid);
      if (!res.ok) return null;
      const ndText = await res.text();
      let best = null;
      ndText.split('\n').forEach((line) => {
        if (!line.trim()) return;
        try {
          const ev = JSON.parse(line);
          if (ev.event !== 'message' || !ev.message) return;
          const msg = JSON.parse(ev.message);
          if (!msg || msg.t !== 'vault' || String(msg.u || '').toLowerCase() !== u) return;
          const msgTs = Number(msg.ts) || (Number(ev.time) ? Number(ev.time) * 1000 : 0);
          msg.ts = msgTs;
          if (!best) { best = msg; return; }
          if (msgTs > (best.ts || 0) || (Math.abs(msgTs - (best.ts || 0)) < 60000 && (Number(msg.xp) || 0) > (Number(best.xp) || 0))) {
            best = msg;
          }
        } catch (_) {}
      });
      return best;
    } catch (_) {
      return null;
    }
  }

  async function pushUserVault(userObj = getActiveUserObj(), stObj = state) {
    if (!userObj || !userObj.username) return false;
    try {
      const res = await fetch(getUserVaultUrl(userObj.username), {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(packUserVault(userObj, stObj)),
      });
      return res.ok;
    } catch (_) {
      return false;
    }
  }

  function applyRestoredAccount(vaultObj, customPassHash = null) {
    if (!vaultObj || !vaultObj.u) return null;
    const u = String(vaultObj.u).trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
    if (!u) return null;
    const existing = auth.users[u];
    auth.users[u] = {
      username: u,
      name: String(vaultObj.n || existing?.name || u).slice(0, 32),
      passHash: customPassHash || vaultObj.ph || existing?.passHash || hashPass(u, 'neuro123'),
      avatar: AVATARS.some((av) => av.id === vaultObj.a) ? vaultObj.a : (existing?.avatar || 'sparky'),
      goal: String(vaultObj.g || existing?.goal || 'Thủ khoa ≥ 9.5').slice(0, 32),
      createdAt: existing?.createdAt || Number(vaultObj.ts) || Date.now(),
    };
    const merged = mergeProgressState(loadState(u), vaultObj);
    const key = getStateStorageKey(u);
    try {
      const str = JSON.stringify(merged);
      stateMem[key] = str;
      localStorage.setItem(key, str);
    } catch (_) {}

    auth.currentUser = u;
    auth.guestDismissed = true;
    saveAuth();
    state = merged;
    saveState();
    evaluateMedals(false);
    ui.practice.session = null;
    ui.exam.phase = 'setup';
    applyTheme();
    updateTopHud();
    updateAuthHud();
    renderCurrentView();
    pushMyScoreToGlobal(true);
    return auth.users[u];
  }

  function getMyPlayerProfile() {
    const u = getActiveUserObj();
    const m = getMetrics();
    const idKey = u ? `u_${u.username}` : 'guest_self';
    return {
      id: idKey,
      name: u ? u.name : 'Bạn (Khách)',
      username: u ? u.username : 'khach',
      avatar: u ? u.avatar : 'sparky',
      xp: state.xp || 0,
      mastered: m.mastered,
      todayCount: state.todayCount || 0,
      streak: state.streak || 1,
      bestExam: state.bestExam || 0,
      medals: Array.isArray(state.medals) ? state.medals.length : 0,
      updatedAt: Date.now(),
      isMe: true,
      source: 'me',
    };
  }

  function encodeRivalToken() {
    const me = getMyPlayerProfile();
    const payload = [me.name.slice(0, 20), me.avatar, me.xp, me.mastered, me.bestExam || 0, me.streak, me.todayCount, me.username.slice(0, 16)];
    return toBase64Url(JSON.stringify(payload));
  }

  function decodeRivalToken(input) {
    let tok = String(input || '').trim();
    if (!tok) return null;
    if (tok.includes('rival=')) {
      try {
        const u = new URL(tok.startsWith('http') ? tok : `https://x.test/?${tok.split('?')[1] || tok}`);
        tok = u.searchParams.get('rival') || '';
      } catch (_) {
        const m = tok.match(/[?&]rival=([^&#\s]+)/);
        if (m) tok = decodeURIComponent(m[1]);
      }
    }
    if (!tok) return null;
    const parsed = JSON.parse(fromBase64Url(tok));
    if (Array.isArray(parsed) && parsed.length >= 4) {
      const name = String(parsed[0] || 'Bạn học').slice(0, 32);
      const uname = String(parsed[7] || stripVi(name).replace(/[^a-z0-9]/g, '') || 'ban').slice(0, 20);
      return {
        id: `rival_${uname}`,
        name,
        username: uname,
        avatar: AVATARS.some((a) => a.id === parsed[1]) ? parsed[1] : 'cat',
        xp: Number(parsed[2]) || 0,
        mastered: Number(parsed[3]) || 0,
        bestExam: Number(parsed[4]) || 0,
        streak: Number(parsed[5]) || 1,
        todayCount: Number(parsed[6]) || 0,
        source: 'rival',
        updatedAt: Date.now(),
      };
    }
    if (parsed && typeof parsed === 'object' && parsed.n) {
      const uname = String(parsed.u || 'ban').slice(0, 20);
      return {
        id: `rival_${uname}`,
        name: String(parsed.n).slice(0, 32),
        username: uname,
        avatar: AVATARS.some((a) => a.id === parsed.a) ? parsed.a : 'cat',
        xp: Number(parsed.x) || 0,
        mastered: Number(parsed.m) || 0,
        bestExam: Number(parsed.e) || 0,
        streak: Number(parsed.s) || 1,
        todayCount: Number(parsed.t) || 0,
        source: 'rival',
        updatedAt: Date.now(),
      };
    }
    return null;
  }

  function upsertRival(r) {
    if (!r || !r.name) return false;
    const idx = rivalsList.findIndex((x) => x.id === r.id);
    if (idx >= 0) rivalsList[idx] = r;
    else rivalsList.push(r);
    saveRivals(rivalsList);
    return true;
  }

  function normalizeFirebaseUrl(raw) {
    const u = String(raw || '').trim().replace(/\/+$/, '');
    if (!/^https:\/\/[a-z0-9.-]+(firebaseio\.com|firebasedatabase\.app)$/i.test(u)) return '';
    return u;
  }

  function sanitizeRoomCode(raw) {
    return String(raw || 'thankinh-3ngay').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32) || 'thankinh-3ngay';
  }

  function sanitizeRemotePlayer(val, fallbackId = '') {
    if (!val || typeof val !== 'object' || !val.name) return null;
    const uname = String(val.username || fallbackId || 'ban').trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 24) || 'ban';
    return {
      id: `u_${uname}`,
      name: String(val.name).slice(0, 32),
      username: uname,
      avatar: AVATARS.some((a) => a.id === val.avatar) ? val.avatar : 'sparky',
      xp: Math.max(0, Number(val.xp) || 0),
      mastered: Math.max(0, Number(val.mastered) || 0),
      todayCount: Math.max(0, Number(val.todayCount) || 0),
      streak: Math.max(1, Number(val.streak) || 1),
      bestExam: Math.max(0, Number(val.bestExam) || 0),
      medals: Math.max(0, Number(val.medals) || 0),
      updatedAt: Number(val.updatedAt) || 0,
      source: 'online',
    };
  }

  function mergePlayerRecord(mapObj, rawRec, fallbackId = '') {
    const rec = sanitizeRemotePlayer(rawRec, fallbackId);
    if (!rec) return;
    const key = rec.username;
    const prev = mapObj[key];
    if (!prev) {
      mapObj[key] = rec;
      return;
    }
    const newer = rec.updatedAt > prev.updatedAt;
    const closeAndHigher = Math.abs(rec.updatedAt - prev.updatedAt) < 60000 && rec.xp > prev.xp;
    if (newer || closeAndHigher) {
      mapObj[key] = rec;
    }
  }

  function nowClockStr() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
  }

  function formatTimeAgo(ts) {
    if (!ts) return '';
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 300) return '🟢 Vừa học';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}p trước`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}g trước`;
    return `${Math.floor(diffSec / 86400)} ngày trước`;
  }

  function updateRoadmapRankPill() {
    const btn = document.getElementById('hero-open-lb-btn');
    if (btn && currentView === 'roadmap') {
      btn.textContent = `🏆 ${getMyRankSummary()}`;
    }
  }

  function postGossipSnapshot(playersList) {
    lastSnapPushMs = Date.now();
    const sorted = [...playersList].sort((a, b) => (b.xp - a.xp) || (b.updatedAt - a.updatedAt)).slice(0, 40);
    const buildSnap = (slice) => {
      const pMap = {};
      slice.forEach((p) => {
        pMap[p.username] = [
          String(p.name || 'Bạn học').slice(0, 24),
          p.avatar || 'sparky',
          p.xp || 0,
          p.mastered || 0,
          p.todayCount || 0,
          p.streak || 1,
          p.bestExam || 0,
          p.updatedAt || Date.now(),
        ];
      });
      return JSON.stringify({ t: 'snap', ts: Date.now(), p: pMap });
    };
    let bodyStr = buildSnap(sorted);
    while (sorted.length > 1 && bodyStr.length > 3400) {
      sorted.pop();
      bodyStr = buildSnap(sorted);
    }
    fetch(GLOBAL_NTFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: bodyStr,
    }).catch(() => {});
  }

  async function fetchGlobalLeaderboard(silent = true) {
    if (normalizeFirebaseUrl(cloudCfg.dbUrl)) {
      return fetchCloudRoom(silent);
    }
    try {
      ui.leaderboard.syncing = true;
      const ctrl = new AbortController();
      const tid = setTimeout(() => ctrl.abort(), 6000);
      const url = `${GLOBAL_NTFY_URL}/json?poll=1&since=all&_=${Date.now()}`;
      const res = await fetch(url, { signal: ctrl.signal });
      clearTimeout(tid);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const ndText = await res.text();
      const parsedEvents = [];
      let clearedAt = lastGlobalClearedAt;

      ndText.split('\n').forEach((line) => {
        if (!line.trim()) return;
        try {
          const ev = JSON.parse(line);
          if (ev.event !== 'message' || !ev.message) return;
          const msg = JSON.parse(ev.message);
          const evMs = Number(ev.time) ? Number(ev.time) * 1000 : Date.now();
          if (msg && msg.t === 'reset' && msg.clearedAt) {
            clearedAt = Math.max(clearedAt, Number(msg.clearedAt) || 0);
          } else {
            parsedEvents.push({ msg, evMs });
          }
        } catch (_) {}
      });
      lastGlobalClearedAt = clearedAt;

      const mergedMap = {};
      const ntfyUsernames = new Set();
      let latestSnapTs = 0;

      parsedEvents.forEach(({ msg, evMs }) => {
        if (!msg || typeof msg !== 'object') return;
        if (msg.t === 'snap' && msg.p && typeof msg.p === 'object') {
          latestSnapTs = Math.max(latestSnapTs, Number(msg.ts) || evMs);
          Object.entries(msg.p).forEach(([uname, arr]) => {
            if (!Array.isArray(arr) || arr.length < 8) return;
            const rec = {
              username: uname,
              name: arr[0],
              avatar: arr[1],
              xp: arr[2],
              mastered: arr[3],
              todayCount: arr[4],
              streak: arr[5],
              bestExam: arr[6],
              updatedAt: Number(arr[7]) || 0,
            };
            if (!clearedAt || rec.updatedAt >= clearedAt) {
              mergePlayerRecord(mergedMap, rec, uname);
              const norm = sanitizeRemotePlayer(rec, uname);
              if (norm) ntfyUsernames.add(norm.username);
            }
          });
        } else if (msg.name) {
          const msgTs = Number(msg.updatedAt) || evMs;
          if (!clearedAt || msgTs >= clearedAt) {
            msg.updatedAt = msgTs;
            mergePlayerRecord(mergedMap, msg);
            const norm = sanitizeRemotePlayer(msg);
            if (norm) ntfyUsernames.add(norm.username);
          }
        }
      });

      let revivedFromCache = false;
      (globalPlayers || []).forEach((gp) => {
        if (!clearedAt || (gp.updatedAt || 0) >= clearedAt) {
          const norm = sanitizeRemotePlayer(gp);
          if (norm && !ntfyUsernames.has(norm.username)) {
            revivedFromCache = true;
          }
          mergePlayerRecord(mergedMap, gp);
        }
      });

      const allMerged = Object.values(mergedMap);
      const oldestRecTs = allMerged.reduce((min, p) => Math.min(min, p.updatedAt || Date.now()), Date.now());
      if (
        allMerged.length >= 2 &&
        (Date.now() - lastSnapPushMs > 60000) &&
        (revivedFromCache || (Date.now() - latestSnapTs > 4 * 3600 * 1000 && Date.now() - oldestRecTs > 4 * 3600 * 1000))
      ) {
        postGossipSnapshot(allMerged);
      }

      globalPlayers = allMerged;
      saveGlobalCache(globalPlayers);
      ui.leaderboard.lastSyncTime = nowClockStr();
      ui.leaderboard.lastFetchMs = Date.now();
      ui.leaderboard.lastSyncMsg = `BXH chung: ${globalPlayers.length} người học`;
      ui.leaderboard.syncing = false;
      updateRoadmapRankPill();
      if (currentView === 'leaderboard') {
        const activeEl = document.activeElement;
        if (activeEl && activeEl.id === 'lb-search-input') {
          refreshLeaderboardListOnly();
        } else {
          renderCurrentView();
        }
      }
      if (!silent) showToast(`🔄 Đã cập nhật BXH (${globalPlayers.length} người học)!`);
      return globalPlayers;
    } catch (_) {
      ui.leaderboard.syncing = false;
      if (!silent) showToast('Không thể kết nối BXH trực tuyến lúc này.');
      return globalPlayers;
    }
  }

  let lastPushMs = 0;
  async function pushMyScoreToGlobal(silent = true) {
    if (normalizeFirebaseUrl(cloudCfg.dbUrl)) {
      return syncToCloudRoom(silent);
    }
    const u = getActiveUserObj();
    if (!u) return false; // Never push anonymous Guest without name

    const me = getMyPlayerProfile();
    const compact = {
      t: 'p',
      id: me.id,
      name: me.name,
      username: me.username,
      avatar: me.avatar,
      xp: me.xp,
      mastered: me.mastered,
      todayCount: me.todayCount,
      streak: me.streak,
      bestExam: me.bestExam || 0,
      medals: me.medals || 0,
      updatedAt: Date.now(),
    };
    lastPushMs = Date.now();

    try {
      ui.leaderboard.syncing = true;
      const [res] = await Promise.all([
        fetch(GLOBAL_NTFY_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify(compact),
        }),
        pushUserVault(u, state).catch(() => false),
      ]);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const mergedMap = {};
      (globalPlayers || []).forEach((gp) => {
        if (!lastGlobalClearedAt || (gp.updatedAt || 0) >= lastGlobalClearedAt) {
          mergePlayerRecord(mergedMap, gp);
        }
      });
      mergePlayerRecord(mergedMap, compact);

      globalPlayers = Object.values(mergedMap);
      saveGlobalCache(globalPlayers);
      ui.leaderboard.lastSyncTime = nowClockStr();
      ui.leaderboard.lastFetchMs = Date.now();
      ui.leaderboard.syncing = false;
      updateRoadmapRankPill();
      if (currentView === 'leaderboard') {
        const activeEl = document.activeElement;
        if (activeEl && activeEl.id === 'lb-search-input') {
          refreshLeaderboardListOnly();
        } else {
          renderCurrentView();
        }
      }
      if (!silent) showToast('🚀 Đã đồng bộ điểm của bạn lên BXH chung!');
      return true;
    } catch (_) {
      ui.leaderboard.syncing = false;
      if (!silent) showToast('Lỗi đồng bộ điểm lên BXH chung.');
      return false;
    }
  }

  let cloudSyncTimer = null;
  function scheduleCloudSync() {
    clearTimeout(cloudSyncTimer);
    if (normalizeFirebaseUrl(cloudCfg.dbUrl)) {
      cloudSyncTimer = setTimeout(() => { syncToCloudRoom(true); }, 1800);
      return;
    }
    if (!getActiveUserObj()) return;
    const waitMs = Math.max(2500, 5000 - (Date.now() - lastPushMs));
    cloudSyncTimer = setTimeout(() => { pushMyScoreToGlobal(true); }, waitMs);
  }

  async function syncToCloudRoom(silent = false) {
    const baseUrl = normalizeFirebaseUrl(cloudCfg.dbUrl);
    if (!baseUrl) {
      if (!silent) showToast('Link Firebase phải có dạng https://...firebaseio.com');
      return false;
    }
    const room = sanitizeRoomCode(cloudCfg.room);
    const me = getMyPlayerProfile();
    const safeId = me.id.replace(/[^a-z0-9_-]/gi, '_');
    const endpoint = `${baseUrl}/neurotoon_rooms/${encodeURIComponent(room)}/${encodeURIComponent(safeId)}.json`;
    const payload = {
      name: me.name,
      username: me.username,
      avatar: me.avatar,
      xp: me.xp,
      mastered: me.mastered,
      todayCount: me.todayCount,
      streak: me.streak,
      bestExam: me.bestExam || 0,
      updatedAt: Date.now(),
    };
    try {
      ui.leaderboard.syncing = true;
      const ctrl = new AbortController();
      const tid = setTimeout(() => ctrl.abort(), 6000);
      const res = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      clearTimeout(tid);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await fetchCloudRoom(silent);
      return true;
    } catch (err) {
      ui.leaderboard.syncing = false;
      ui.leaderboard.lastSyncMsg = `Lỗi đồng bộ: ${err.message || 'Kiểm tra kết nối / rule database'}`;
      if (!silent) showToast(ui.leaderboard.lastSyncMsg);
      if (currentView === 'leaderboard') renderCurrentView();
      return false;
    }
  }

  async function fetchCloudRoom(silent = false) {
    const baseUrl = normalizeFirebaseUrl(cloudCfg.dbUrl);
    if (!baseUrl) return [];
    const room = sanitizeRoomCode(cloudCfg.room);
    const endpoint = `${baseUrl}/neurotoon_rooms/${encodeURIComponent(room)}.json`;
    try {
      ui.leaderboard.syncing = true;
      const ctrl = new AbortController();
      const tid = setTimeout(() => ctrl.abort(), 6000);
      const res = await fetch(endpoint, { signal: ctrl.signal });
      clearTimeout(tid);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const obj = await res.json();
      const list = [];
      if (obj && typeof obj === 'object') {
        Object.entries(obj).forEach(([k, val]) => {
          const rec = sanitizeRemotePlayer(val, k);
          if (rec) list.push(rec);
        });
      }
      cloudCfg.players = list;
      cloudCfg.lastSync = Date.now();
      saveCloudCfg(cloudCfg);
      ui.leaderboard.syncing = false;
      ui.leaderboard.lastSyncTime = nowClockStr();
      ui.leaderboard.lastSyncMsg = `Phòng "${room}": ${list.length} thành viên`;
      if (!silent) showToast(`Đã đồng bộ ${ui.leaderboard.lastSyncMsg}`);
      updateRoadmapRankPill();
      if (currentView === 'leaderboard') renderCurrentView();
      return list;
    } catch (err) {
      ui.leaderboard.syncing = false;
      ui.leaderboard.lastSyncMsg = `Không tải được phòng online (${err.message || 'lỗi mạng'})`;
      if (!silent) showToast(ui.leaderboard.lastSyncMsg);
      if (currentView === 'leaderboard') renderCurrentView();
      return [];
    }
  }

  function buildLeaderboardEntries() {
    const me = getMyPlayerProfile();
    const map = new Map();
    map.set(me.id, me);

    // Other local accounts on the same device
    Object.values(auth.users || {}).forEach((u) => {
      const k = `u_${u.username}`;
      if (k === me.id) return;
      const st = loadState(u.username);
      let mast = 0;
      Object.values(st.qMap || {}).forEach((q) => { if (q && q.box >= 3) mast += 1; });
      map.set(k, {
        id: k,
        name: u.name,
        username: u.username,
        avatar: u.avatar,
        xp: st.xp || 0,
        mastered: mast,
        todayCount: st.todayCount || 0,
        streak: st.streak || 1,
        bestExam: st.bestExam || 0,
        medals: Array.isArray(st.medals) ? st.medals.length : 0,
        updatedAt: 0,
        isMe: false,
        source: 'local',
      });
    });

    // Global Online Players (or Private Firebase Room if configured)
    const remoteSource = normalizeFirebaseUrl(cloudCfg.dbUrl) ? (cloudCfg.players || []) : (globalPlayers || []);
    remoteSource.forEach((rp) => {
      if (rp.username === me.username && me.id !== 'guest_self') {
        // Keep whichever score is fresher/higher for myself
        if (rp.xp > me.xp) me.xp = rp.xp;
        return;
      }
      const key = `u_${rp.username}`;
      if (map.has(key)) {
        const existing = map.get(key);
        if (rp.xp > existing.xp || (rp.updatedAt || 0) > (existing.updatedAt || 0)) {
          map.set(key, Object.assign({}, rp, { isMe: false, source: 'online' }));
        }
      } else {
        map.set(key, Object.assign({}, rp, { isMe: false, source: 'online' }));
      }
    });

    // Imported remote rivals via QR/link
    (rivalsList || []).forEach((rv) => {
      if (rv.username === me.username && me.id !== 'guest_self') return;
      const key = `u_${rv.username}`;
      if (!map.has(key)) {
        map.set(key, Object.assign({}, rv, { isMe: false, source: 'rival' }));
      }
    });

    const sortBy = ui.leaderboard.sortBy;
    const entries = Array.from(map.values());
    entries.sort((a, b) => {
      if (sortBy === 'today') return (b.todayCount - a.todayCount) || (b.xp - a.xp);
      if (sortBy === 'exam') return (b.bestExam - a.bestExam) || (b.xp - a.xp);
      return (b.xp - a.xp) || (b.mastered - a.mastered);
    });
    entries.forEach((e, idx) => { e.rank = idx + 1; });
    return entries;
  }

  function getMyRankSummary() {
    const entries = buildLeaderboardEntries();
    const me = entries.find((e) => e.isMe);
    if (!me || entries.length <= 1) return 'Bảng Xếp Hạng';
    return `Hạng #${me.rank}/${entries.length}`;
  }

  function formatLbMetric(e, sortBy) {
    if (sortBy === 'today') return `${e.todayCount} lượt`;
    if (sortBy === 'exam') return e.bestExam ? `${e.bestExam}/10` : '0/10';
    return `${e.xp} XP`;
  }

  function renderLeaderboardRowsHtml(entries) {
    const sortBy = ui.leaderboard.sortBy;
    const qNorm = stripVi(ui.leaderboard.query.trim());
    const filtered = qNorm
      ? entries.filter((e) => stripVi(`${e.name} ${e.username}`).includes(qNorm))
      : entries;

    if (!filtered.length) {
      return '<div class="comic-card" style="text-align:center;">Không tìm thấy người học nào khớp tên vừa gõ!</div>';
    }

    const badgeFor = (src, isMe) => {
      if (isMe) return '<span class="pill-tag" style="background:var(--coral);color:#FFF;font-size:0.68rem;">Bạn</span>';
      if (src === 'online') return '<span class="pill-tag" style="background:var(--mint);color:#FFF;font-size:0.68rem;">🌐 Trực tuyến</span>';
      if (src === 'rival') return '<span class="pill-tag" style="background:var(--sky);color:#1E1B2E;font-size:0.68rem;">⚔️ Thách đấu</span>';
      if (src === 'local') return '<span class="pill-tag" style="font-size:0.68rem;">💻 Trên máy</span>';
      return '<span class="pill-tag" style="background:var(--mint);color:#FFF;font-size:0.68rem;">🌐 Trực tuyến</span>';
    };

    return filtered.map((e) => {
      const ago = formatTimeAgo(e.updatedAt);
      const pct = Math.round((e.mastered / DATA.total) * 100);
      return `
        <article class="lb-row ${e.isMe ? 'is-me' : ''}">
          <div class="lb-rank-num">#${e.rank}</div>
          <div class="lb-ava">${avatarSvg(e.avatar, 32)}</div>
          <div class="lb-info">
            <div class="lb-name-row">
              <span class="lb-name">${escHtml(e.name)}</span>
              ${badgeFor(e.source, e.isMe)}
              ${ago ? `<span style="font-size:0.7rem;font-weight:800;color:var(--muted);">${escHtml(ago)}</span>` : ''}
            </div>
            <div class="lb-sub">@${escHtml(e.username)} • Thuộc ${e.mastered}/${DATA.total} (${pct}%) • 🔥 ${e.streak} ngày${(e.medals || 0) > 0 ? ` • 🏅 ${e.medals}` : ''}</div>
          </div>
          <div class="lb-score-col">
            <div class="lb-score-val">${formatLbMetric(e, sortBy)}</div>
            <div class="lb-score-sub">${e.bestExam ? `Thi: ${e.bestExam}/10` : `${e.todayCount} lượt nay`}</div>
          </div>
        </article>`;
    }).join('');
  }

  function refreshLeaderboardListOnly() {
    const wrap = document.getElementById('lb-list-wrap');
    if (wrap) {
      const entries = buildLeaderboardEntries();
      wrap.innerHTML = renderLeaderboardRowsHtml(entries);
    }
  }

  function renderLeaderboard() {
    const entries = buildLeaderboardEntries();
    const meIdx = entries.findIndex((e) => e.isMe);
    const me = entries[meIdx];
    const above = meIdx > 0 ? entries[meIdx - 1] : null;
    const sortBy = ui.leaderboard.sortBy;
    const isPrivateCloud = Boolean(normalizeFirebaseUrl(cloudCfg.dbUrl));
    const hasAccount = Boolean(getActiveUserObj());

    let chaseText = `🏆 Bạn đang giữ <strong>HẠNG #1 / ${entries.length}</strong>! Tiếp tục giữ vững phong độ nhé!`;
    if (!hasAccount && entries.length > 1) {
      chaseText = `Bạn đang tạm xếp <strong>Hạng #${meIdx + 1}/${entries.length}</strong> (Chế độ Khách) — đặt tên ngay bên dưới để mọi người cùng thấy hạng của bạn!`;
    } else if (above && me) {
      if (sortBy === 'today') {
        const diff = Math.max(1, (above.todayCount - me.todayCount) + 1);
        chaseText = `Hạng của bạn: <strong>#${meIdx + 1} / ${entries.length} người học</strong> — thêm <strong>${diff} lượt hôm nay</strong> để vượt mặt <strong>${escHtml(above.name)} (#${above.rank})</strong>!`;
      } else if (sortBy === 'exam') {
        chaseText = `Hạng của bạn: <strong>#${meIdx + 1} / ${entries.length} người học</strong> — thi thử vượt mốc <strong>${above.bestExam}/10</strong> của <strong>${escHtml(above.name)} (#${above.rank})</strong>!`;
      } else {
        const diff = Math.max(1, (above.xp - me.xp) + 1);
        chaseText = `Hạng của bạn: <strong>#${meIdx + 1} / ${entries.length} người học</strong> — chỉ cần thêm <strong>${diff} XP</strong> (~${Math.ceil(diff / 12)} câu) để vượt <strong>${escHtml(above.name)} (#${above.rank})</strong>!`;
      }
    }

    const p1 = entries[0];
    const p2 = entries[1];
    const p3 = entries[2];
    const renderPod = (entry, cls, medal) => {
      if (!entry) return `<div class="podium-card ${cls}" style="opacity:0.45;"><div class="podium-medal">${medal}</div><div class="podium-name">Chờ bạn</div></div>`;
      return `
        <div class="podium-card ${cls} ${entry.isMe ? 'podium-me' : ''}">
          <div class="podium-medal">${medal}</div>
          <div>${avatarSvg(entry.avatar, cls === 'podium-1' ? 52 : 42)}</div>
          <div class="podium-name">${escHtml(entry.name)}</div>
          ${entry.isMe ? '<span class="podium-me-tag">★ Bạn</span>' : ''}
          <div class="podium-score">${formatLbMetric(entry, sortBy)}</div>
          <span class="pill-tag" style="font-size:0.68rem;">${Math.round((entry.mastered / DATA.total) * 100)}% thuộc</span>
        </div>`;
    };

    return `
      <div class="section-heading" style="margin-top:0;">
        <h2>🏆 Bảng Xếp Hạng Chung (Đua Top Thực Tế)</h2>
        <button id="lb-refresh-btn" class="btn btn-sm btn-soft" type="button">
          ${ui.leaderboard.syncing ? '⏳ Đang tải...' : '🔄 Làm mới'}
        </button>
      </div>

      <div class="lb-live-bar">
        <span class="lb-live-pill">
          <span class="lb-online-dot"></span>
          ${isPrivateCloud ? `Phòng riêng: ${escHtml(cloudCfg.room)}` : 'BXH Người Học Thật (Trực Tuyến)'}
          • ${entries.length} người
        </span>
        <span>${ui.leaderboard.lastSyncTime ? `Cập nhật lúc ${escHtml(ui.leaderboard.lastSyncTime)} (tự làm mới 10s)` : 'Đang đồng bộ danh sách...'}</span>
      </div>

      ${!hasAccount ? `
        <div class="lb-quick-join">
          <div style="font-size:0.9rem;font-weight:900;">✨ Đặt tên hiển thị để ghi danh lên Bảng Xếp Hạng chung cùng mọi người!</div>
          <form id="lb-quick-form" class="lb-quick-form">
            <input id="lb-quick-name" class="field-input" style="flex:1;min-width:170px;" placeholder="Nhập tên hoặc biệt danh của bạn..." required />
            <button class="btn btn-primary btn-sm" type="submit">🚀 Lên BXH ngay</button>
            <button id="lb-quick-login-btn" class="btn btn-soft btn-sm" type="button">🔑 Đăng nhập</button>
          </form>
        </div>` : ''}

      <div class="rank-chase-banner">
        <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
          <div style="flex-shrink:0;">${sparkySvg(meIdx === 0 ? 'cool' : 'thinking', 48)}</div>
          <div style="font-size:0.88rem;font-weight:700;">${chaseText}</div>
        </div>
        <button id="lb-grind-btn" class="btn btn-primary btn-sm" type="button">⚡ Cày ngay 15 câu</button>
      </div>

      <div class="podium-grid">
        ${renderPod(p2, 'podium-2', '🥈')}
        ${renderPod(p1, 'podium-1', '👑')}
        ${renderPod(p3, 'podium-3', '🥉')}
      </div>

      <div class="lb-controls">
        <div class="lb-tabs">
          <button class="chip-toggle lb-sort-btn ${sortBy === 'xp' ? 'active' : ''}" data-sort="xp" type="button">⚡ Tổng XP</button>
          <button class="chip-toggle lb-sort-btn ${sortBy === 'today' ? 'active' : ''}" data-sort="today" type="button">🔥 Chăm chỉ hôm nay</button>
          <button class="chip-toggle lb-sort-btn ${sortBy === 'exam' ? 'active' : ''}" data-sort="exam" type="button">🎯 Điểm Thi thử</button>
        </div>
      </div>

      <div class="lb-search-row">
        <input id="lb-search-input" class="search-input" style="flex:1;min-width:200px;" type="search"
               placeholder="🔍 Tìm tên bạn bè xem hạng..." value="${escHtml(ui.leaderboard.query)}" />
      </div>

      <div id="lb-list-wrap" class="lb-list">${renderLeaderboardRowsHtml(entries)}</div>

      <details class="lb-advanced-details">
        <summary>⚙️ Tùy chọn nâng cao: Thách đấu QR &amp; Tạo phòng lớp riêng (Firebase) ▾</summary>
        <div class="cloud-grid">
          <section class="comic-card">
            <h3 style="font-size:1rem;font-weight:900;">⚔️ Chia sẻ QR Khoe Hạng &amp; Thách đấu</h3>
            <p style="font-size:0.81rem;color:var(--muted);font-weight:700;margin:6px 0 10px;">
              Gửi mã QR hoặc link cá nhân để bạn bè quét vào web và đua điểm trực tiếp cùng bạn.
            </p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
              <button id="lb-share-rival-qr" class="btn btn-sun btn-sm" type="button">📲 Tạo QR Thách đấu</button>
              ${rivalsList.length > 0 ? `<button id="lb-clear-rivals" class="btn btn-soft btn-sm" type="button">🗑️ Xóa đối thủ (${rivalsList.length})</button>` : ''}
            </div>
            <form id="lb-import-form" style="display:flex;gap:7px;flex-wrap:wrap;">
              <input id="lb-import-input" class="field-input" style="flex:1;min-width:170px;" placeholder="Dán link hoặc mã thách đấu..." />
              <button class="btn btn-mint btn-sm" type="submit">➕ Thêm</button>
            </form>
          </section>

          <section class="comic-card">
            <h3 style="font-size:1rem;font-weight:900;">🌐 Phòng Lớp Riêng (Firebase Realtime DB)</h3>
            <p style="font-size:0.81rem;color:var(--muted);font-weight:700;margin:6px 0 10px;">
              Mặc định app đã đồng bộ lên BXH chung toàn web. Nếu muốn tách phòng riêng chỉ cho 1 lớp, dán URL Firebase vào đây:
            </p>
            <form id="lb-cloud-form" style="display:grid;gap:8px;">
              <input id="lb-db-input" class="field-input" value="${escHtml(cloudCfg.dbUrl)}" placeholder="https://ten-project-default-rtdb.firebaseio.com" />
              <div style="display:flex;gap:7px;flex-wrap:wrap;">
                <input id="lb-room-input" class="field-input" style="flex:1;min-width:130px;" value="${escHtml(cloudCfg.room)}" placeholder="Mã phòng (VD: thankinh-k68)" />
                <button class="btn btn-primary btn-sm" type="submit">🔄 Nối phòng riêng</button>
              </div>
            </form>
            ${isPrivateCloud ? `
              <div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:9px;">
                <button id="lb-invite-room-qr" class="btn btn-sky btn-sm" type="button">📲 QR Mời cả lớp</button>
                <button id="lb-disconnect-cloud" class="btn btn-soft btn-sm" type="button">Quay về BXH chung</button>
              </div>` : ''}
          </section>
        </div>
      </details>
    `;
  }

  function bindLeaderboardEvents() {
    document.getElementById('lb-refresh-btn')?.addEventListener('click', async () => {
      if (getActiveUserObj()) await pushMyScoreToGlobal(true);
      await fetchGlobalLeaderboard(false);
    });
    document.getElementById('lb-grind-btn')?.addEventListener('click', () => switchView('practice'));
    document.getElementById('lb-quick-login-btn')?.addEventListener('click', () => openAuthModal('login'));
    document.getElementById('lb-quick-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('lb-quick-name')?.value || '').trim();
      if (!name) return;
      const slug = stripVi(name).replace(/[^a-z0-9]/g, '').slice(0, 12) || 'user';
      let uname = `${slug}${Math.floor(10 + Math.random() * 89)}`;
      while (auth.users[uname]) uname = `${slug}${Math.floor(100 + Math.random() * 899)}`;
      const cloned = JSON.parse(JSON.stringify(state));
      auth.users[uname] = {
        username: uname,
        name,
        passHash: hashPass(uname, 'neuro123'),
        avatar: AVATARS[Math.floor(Math.random() * AVATARS.length)].id,
        goal: 'Thủ khoa ≥ 9.5',
        createdAt: Date.now(),
      };
      auth.currentUser = uname;
      auth.guestDismissed = true;
      saveAuth();
      state = cloned;
      saveState();
      updateTopHud();
      updateAuthHud();
      playSfx('victory');
      launchConfetti();
      pushMyScoreToGlobal(false);
      renderCurrentView();
    });

    document.getElementById('lb-search-input')?.addEventListener('input', (e) => {
      ui.leaderboard.query = e.target.value;
      refreshLeaderboardListOnly();
    });
    document.querySelectorAll('.lb-sort-btn').forEach((b) => {
      b.addEventListener('click', () => {
        ui.leaderboard.sortBy = b.dataset.sort;
        playSfx('pop');
        renderCurrentView();
      });
    });
    document.getElementById('lb-share-rival-qr')?.addEventListener('click', () => openQrModal('invite'));
    document.getElementById('lb-clear-rivals')?.addEventListener('click', () => {
      rivalsList = [];
      saveRivals(rivalsList);
      showToast('Đã xóa danh sách đối thủ thách đấu!');
      renderCurrentView();
    });
    document.getElementById('lb-import-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = document.getElementById('lb-import-input')?.value || '';
      try {
        const rv = decodeRivalToken(raw);
        if (!rv) throw new Error('invalid');
        upsertRival(rv);
        playSfx('correct');
        showToast(`⚔️ Đã thêm ${rv.name} (${rv.xp} XP) vào BXH!`);
        renderCurrentView();
      } catch (_) {
        playSfx('wrong');
        showToast('Mã hoặc link thách đấu chưa đúng định dạng!');
      }
    });
    document.getElementById('lb-cloud-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const dbUrl = normalizeFirebaseUrl(document.getElementById('lb-db-input')?.value || '');
      const room = sanitizeRoomCode(document.getElementById('lb-room-input')?.value || 'thankinh-3ngay');
      if (!dbUrl) {
        playSfx('wrong');
        showToast('URL Firebase phải bắt đầu bằng https:// và kết thúc bằng firebaseio.com hoặc firebasedatabase.app');
        return;
      }
      cloudCfg.dbUrl = dbUrl;
      cloudCfg.room = room;
      saveCloudCfg(cloudCfg);
      await syncToCloudRoom(false);
    });
    document.getElementById('lb-invite-room-qr')?.addEventListener('click', () => openQrModal('room'));
    document.getElementById('lb-disconnect-cloud')?.addEventListener('click', () => {
      cloudCfg.dbUrl = '';
      cloudCfg.players = [];
      ui.leaderboard.lastSyncMsg = 'Đã quay về Bảng Xếp Hạng chung toàn web.';
      saveCloudCfg(cloudCfg);
      fetchGlobalLeaderboard(false);
    });

    // Push immediately on tab visit if active user hasn't pushed yet, refresh if stale (>3s), and poll every 10s
    if (getActiveUserObj() && !lastPushMs) {
      pushMyScoreToGlobal(true);
    }
    if (!ui.leaderboard.syncing && Date.now() - (ui.leaderboard.lastFetchMs || 0) > 3000) {
      fetchGlobalLeaderboard(true);
    }
    const pollId = setInterval(() => {
      if (currentView === 'leaderboard' && !ui.leaderboard.syncing) fetchGlobalLeaderboard(true);
    }, 10000);
    activeCleanup = () => clearInterval(pollId);
  }

  // ====== QR SHARE MODAL ======
  function getAppBaseUrl() {
    const href = (window.location.href || '').split('?')[0].split('#')[0];
    const isPublicHttp = /^https?:\/\//i.test(href) && !/^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)/i.test(href);
    if (isPublicHttp) return href;
    try {
      const saved = (localStorage.getItem(PUBLIC_URL_KEY) || '').trim();
      if (/^https?:\/\/[^/]+/i.test(saved)) return saved.split('#')[0];
    } catch (_) {}
    return APP_DEFAULT_URL;
  }

  function saveCustomAppUrl(raw) {
    const clean = String(raw || '').trim().split('?')[0].split('#')[0];
    if (!/^https?:\/\/[^/]+/i.test(clean)) return false;
    try { localStorage.setItem(PUBLIC_URL_KEY, clean); } catch (_) {}
    return true;
  }

  function getDefaultShareUrl(preset = 'auto') {
    const base = getAppBaseUrl();
    const sep = base.includes('?') ? '&' : '?';

    if (preset === 'doc') return DOC_SHARE_URL;
    if (preset === 'current') return base;
    if (preset === 'room' && normalizeFirebaseUrl(cloudCfg.dbUrl)) {
      return `${base}${sep}db=${encodeURIComponent(cloudCfg.dbUrl)}&room=${encodeURIComponent(cloudCfg.room)}`;
    }
    if (preset === 'invite') {
      const tok = encodeRivalToken();
      if (normalizeFirebaseUrl(cloudCfg.dbUrl)) {
        return `${base}${sep}db=${encodeURIComponent(cloudCfg.dbUrl)}&room=${encodeURIComponent(cloudCfg.room)}&rival=${tok}`;
      }
      return `${base}${sep}rival=${tok}`;
    }
    return base;
  }

  const qrUi = { url: '', lastQr: null };

  function openQrModal(preset = 'auto') {
    qrUi.url = getDefaultShareUrl(preset);
    renderQrModal();
    document.getElementById('qr-modal')?.classList.remove('hidden');
    playSfx('pop');
  }

  function formatQrCaption(url) {
    try {
      const u = new URL(url);
      return `⚡ NeuroToon 3D • ${u.host}`.slice(0, 44);
    } catch (_) {
      return '⚡ NeuroToon 3D — Web App Ôn Thi';
    }
  }

  function refreshQrPreviewOnly() {
    const activeUrl = qrUi.url || getAppBaseUrl();
    const qrObj = encodeQrMatrix(activeUrl);
    qrUi.lastQr = qrObj;
    const svgWrap = document.getElementById('qr-svg-wrap');
    const infoEl = document.getElementById('qr-byte-info');
    const capEl = document.getElementById('qr-polaroid-cap');
    if (svgWrap) svgWrap.innerHTML = renderQrSvg(qrObj);
    if (capEl) capEl.textContent = formatQrCaption(activeUrl);
    if (infoEl) {
      infoEl.textContent = qrObj.truncated
        ? `⚠️ Vượt quá 213 byte — đang mã hóa 213 byte đầu (V${qrObj.ver})`
        : `Phiên bản QR V${qrObj.ver} (${qrObj.size}×${qrObj.size}) • ${qrObj.byteCount}/213 bytes`;
    }
  }

  function renderQrModal() {
    const body = document.getElementById('qr-modal-body');
    if (!body) return;
    const activeUrl = qrUi.url || getAppBaseUrl();
    const qrObj = encodeQrMatrix(activeUrl);
    qrUi.lastQr = qrObj;

    body.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
        <h2 id="qr-modal-title" style="font-size:1.15rem;font-weight:900;">📲 Mã QR Mở Web App NeuroToon 3D</h2>
        <button id="qr-close-btn" class="icon-btn" type="button" aria-label="Đóng">✕</button>
      </div>
      <p style="font-size:0.83rem;color:var(--muted);font-weight:700;margin-top:5px;">
        Quét bằng camera điện thoại để mở thẳng trang web ôn thi 3 ngày hoặc gửi link thách đấu Bảng Xếp Hạng!
      </p>

      <div class="qr-polaroid">
        <div id="qr-svg-wrap" class="qr-svg-box">${renderQrSvg(qrObj)}</div>
        <div id="qr-polaroid-cap" class="qr-polaroid-cap">${escHtml(formatQrCaption(activeUrl))}</div>
      </div>

      <div class="qr-presets">
        <button class="btn btn-sm btn-sky qr-preset-btn" data-pre="current" type="button">🔗 Link Web App này</button>
        <button class="btn btn-sm btn-sun qr-preset-btn" data-pre="invite" type="button">🏆 Link thách đấu BXH</button>
        <button id="qr-save-default-btn" class="btn btn-sm btn-soft" type="button">💾 Lưu link làm mặc định</button>
      </div>

      <div class="field-group" style="margin-bottom:6px;">
        <label class="field-label" for="qr-url-input">Đường link trang web (tự động nhận khi host công khai):</label>
        <input id="qr-url-input" class="field-input" type="url" value="${escHtml(activeUrl)}" placeholder="https://..." />
      </div>
      <div id="qr-byte-info" style="font-size:0.75rem;font-weight:800;color:var(--muted);">
        Phiên bản QR V${qrObj.ver} (${qrObj.size}×${qrObj.size}) • ${qrObj.byteCount}/213 bytes
      </div>

      <div class="qr-actions">
        <button id="qr-copy-btn" class="btn btn-mint" type="button">📋 Sao chép link</button>
        <button id="qr-dl-btn" class="btn btn-sun" type="button">⬇️ Tải ảnh QR (PNG)</button>
      </div>
    `;

    document.getElementById('qr-close-btn')?.addEventListener('click', () => {
      document.getElementById('qr-modal')?.classList.add('hidden');
    });
    document.querySelectorAll('.qr-preset-btn').forEach((b) => {
      b.addEventListener('click', () => {
        qrUi.url = getDefaultShareUrl(b.dataset.pre);
        const inp = document.getElementById('qr-url-input');
        if (inp) inp.value = qrUi.url;
        refreshQrPreviewOnly();
        playSfx('pop');
      });
    });
    document.getElementById('qr-save-default-btn')?.addEventListener('click', () => {
      const val = document.getElementById('qr-url-input')?.value || '';
      if (saveCustomAppUrl(val)) {
        playSfx('correct');
        showToast('Đã lưu link web này làm mặc định cho mọi mã QR!');
      } else {
        playSfx('wrong');
        showToast('Link mặc định phải bắt đầu bằng https://...');
      }
    });
    document.getElementById('qr-url-input')?.addEventListener('input', (e) => {
      qrUi.url = e.target.value;
      refreshQrPreviewOnly();
    });
    document.getElementById('qr-copy-btn')?.addEventListener('click', async () => {
      const text = qrUi.url || getAppBaseUrl();
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const inp = document.getElementById('qr-url-input');
          inp?.select();
          document.execCommand('copy');
        }
        playSfx('correct');
        showToast('Đã sao chép đường link trang web!');
      } catch (_) {
        showToast('Hãy chọn và sao chép link trực tiếp từ ô nhập!');
      }
    });
    document.getElementById('qr-dl-btn')?.addEventListener('click', () => {
      if (qrUi.lastQr) {
        playSfx('correct');
        downloadQrPng(qrUi.lastQr, qrUi.url || getAppBaseUrl());
      }
    });
  }

  // ====== MAIN RENDER LOOP ======
  function renderCurrentView() {
    cleanupActiveTimers();
    const main = document.getElementById('app-main');
    if (!main) return;
    if (currentView === 'roadmap') {
      main.innerHTML = renderRoadmap();
      bindRoadmapEvents();
    } else if (currentView === 'practice') {
      main.innerHTML = renderPractice();
      bindPracticeEvents();
    } else if (currentView === 'labs') {
      main.innerHTML = renderLabs();
      bindLabsEvents();
    } else if (currentView === 'exam') {
      main.innerHTML = renderExam();
      bindExamEvents();
    } else if (currentView === 'leaderboard') {
      main.innerHTML = renderLeaderboard();
      bindLeaderboardEvents();
    } else if (currentView === 'bank') {
      main.innerHTML = renderBank();
      bindBankEvents();
    }
  }

  function handleIncomingUrlParams() {
    try {
      const params = new URLSearchParams(window.location.search || '');
      let changed = false;
      const dbRaw = params.get('db');
      const roomRaw = params.get('room');
      const rivalRaw = params.get('rival');

      if (dbRaw) {
        const cleanDb = normalizeFirebaseUrl(dbRaw);
        if (cleanDb) {
          cloudCfg.dbUrl = cleanDb;
          if (roomRaw) cloudCfg.room = sanitizeRoomCode(roomRaw);
          saveCloudCfg(cloudCfg);
          changed = true;
          showToast(`🌐 Đã tham gia Phòng Đấu "${cloudCfg.room}"!`);
          fetchCloudRoom(true);
        }
      }
      if (rivalRaw) {
        const rv = decodeRivalToken(rivalRaw);
        if (rv) {
          upsertRival(rv);
          changed = true;
          showToast(`⚔️ Đã thêm ${rv.name} (${rv.xp} XP) vào Bảng Xếp Hạng!`);
        }
      }
      if (changed && window.history && window.history.replaceState) {
        window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
      }
    } catch (_) {}
  }

  // ====== BOOTSTRAP ======
  function init() {
    const slot = document.getElementById('brand-sparky-slot');
    if (slot) slot.innerHTML = sparkySvg('happy', 32);

    applyTheme();
    evaluateMedals(false);
    updateTopHud();
    updateAuthHud();
    syncPomoUI();
    handleIncomingUrlParams();

    document.getElementById('brand-home-btn')?.addEventListener('click', () => switchView('roadmap'));
    document.querySelectorAll('.nav-pill, .mobile-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });
    document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      saveState();
      applyTheme();
      playSfx('pop');
    });
    document.getElementById('sound-toggle-btn')?.addEventListener('click', () => {
      state.sound = !state.sound;
      saveState();
      applyTheme();
      playSfx('pop');
    });

    const guardExamTool = () => {
      if (!isAntiCheatExamActive()) return false;
      showToast('🛡️ Đang bật chống gian lận — hãy nộp bài trước khi mở mục khác!');
      return true;
    };

    // Auth, Guide & QR modal triggers
    document.getElementById('auth-open-btn')?.addEventListener('click', () => { if (!guardExamTool()) openAuthModal('login'); });
    document.getElementById('auth-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'auth-modal') closeAuthModal(true);
    });
    document.getElementById('guide-open-btn')?.addEventListener('click', () => openGuideModal(0));
    document.getElementById('guide-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'guide-modal') closeGuideModal();
    });
    document.getElementById('anticheat-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'anticheat-modal') document.getElementById('anticheat-modal')?.classList.add('hidden');
    });
    document.getElementById('qr-open-btn')?.addEventListener('click', () => { if (!guardExamTool()) openQrModal('auto'); });
    document.getElementById('qr-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'qr-modal') document.getElementById('qr-modal')?.classList.add('hidden');
    });

    // Pomodoro modal wiring
    const modal = document.getElementById('pomo-modal');
    document.getElementById('pomo-open-btn')?.addEventListener('click', () => { if (!guardExamTool()) modal?.classList.remove('hidden'); });
    document.getElementById('pomo-close-btn')?.addEventListener('click', () => modal?.classList.add('hidden'));
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });
    document.getElementById('pomo-start-btn')?.addEventListener('click', togglePomo);
    document.getElementById('pomo-reset-btn')?.addEventListener('click', () => {
      if (pomo.running) { clearInterval(pomo.timer); pomo.running = false; }
      pomo.isRest = false;
      pomo.secLeft = pomo.workMins * 60;
      syncPomoUI();
    });
    document.querySelectorAll('.pomo-preset').forEach((b) => {
      b.addEventListener('click', () => {
        if (pomo.running) { clearInterval(pomo.timer); pomo.running = false; }
        pomo.workMins = Number(b.dataset.work);
        pomo.restMins = Number(b.dataset.rest);
        pomo.isRest = false;
        pomo.secLeft = pomo.workMins * 60;
        playSfx('pop');
        syncPomoUI();
      });
    });

    // Global keyboard support for Flashcards & Esc modal close
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') {
        closeAuthModal(true);
        closeGuideModal();
        document.getElementById('qr-modal')?.classList.add('hidden');
        document.getElementById('pomo-modal')?.classList.add('hidden');
        document.getElementById('anticheat-modal')?.classList.add('hidden');
        return;
      }
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
      if (currentView === 'practice' && ui.practice.mode === 'flash' && ui.practice.session && !ui.practice.session.done) {
        if (e.code === 'Space') {
          e.preventDefault();
          ui.practice.session.flipped = !ui.practice.session.flipped;
          playSfx('flip');
          renderCurrentView();
        } else if (ui.practice.session.flipped && ['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
          const idx = Number(e.code.replace('Digit', ''));
          document.querySelector(`.srs-rate-btn[data-rate="${idx}"]`)?.click();
        }
      }
    });

    renderCurrentView();
    fetchGlobalLeaderboard(true).then(async (list) => {
      const u = getActiveUserObj();
      if (!u) return;
      const beforeXp = state.xp || 0;
      const beforeSeen = countSeenInQMap(state.qMap);
      const vault = await fetchUserVault(u.username);
      if (vault && vault.ph === u.passHash) {
        const merged = mergeProgressState(state, vault);
        const afterXp = merged.xp || 0;
        const afterSeen = countSeenInQMap(merged.qMap);
        if (afterXp > beforeXp || afterSeen > beforeSeen) {
          state = merged;
          saveState();
          evaluateMedals(false);
          applyTheme();
          updateTopHud();
          renderCurrentView();
        }
        if (beforeXp > (Number(vault.xp) || 0) || beforeSeen > countSeenInQMap(unpackQMap(vault.q || '', vault.ts))) {
          pushUserVault(u, state).catch(() => {});
        }
      } else if (!vault) {
        pushUserVault(u, state).catch(() => {});
      }
      const remote = (list || []).find((p) => p.username === u.username);
      if (!remote || (state.xp || 0) > (remote.xp || 0)) {
        pushMyScoreToGlobal(true);
      }
    });

    // Auto-show welcoming Login modal on very first visit if not signed in
    if (!auth.currentUser && !auth.guestDismissed) {
      openAuthModal('login');
    }

/*__PWA_SW__*/
  }

  init();
})();
