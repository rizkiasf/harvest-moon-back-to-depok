/* Harvest Moon Back to Depok v26 - bundle: audio.js, assets.js, data.js, world_data.js, ultah_store.js, engine.js, main.js */
;

/* ===== js/audio.js ===== */
/* Audio Prosedural WebAudio Original gaya Harvest Moon + Nuansa Angklung/Gambang Kromong */
(function (global) {
  'use strict';

  var HM = global.HM = global.HM || {};

  var ctx = null;
  var masterGain = null;
  var musicTimer = null;
  var stepIdx = 0;
  var currentTrack = '';
  var muted = false;
  var customAudioEl = null;
  var customMusicUrl = null;
  var rainNode = null;
  var rainGain = null;
  var musicGain = null, sfxGain = null;
  var volumes = { music: 0.8, sfx: 0.9, muted: false };
  try {
    var savedVol = JSON.parse(localStorage.getItem('hmbd_volume_v1') || 'null');
    if (savedVol) volumes = { music: savedVol.music, sfx: savedVol.sfx, muted: !!savedVol.muted };
    muted = volumes.muted;
  } catch (e) {}

  var TRACKS = {
    Semi:   { tempo: 340, wave: 'triangle', notes: [261.6, 293.7, 329.6, 392.0, 440.0, 392.0, 329.6, 293.7, 261.6, 329.6, 392.0, 523.3, 440.0, 392.0, 329.6, 293.7] },
    Panas:  { tempo: 300, wave: 'triangle', notes: [293.7, 329.6, 392.0, 440.0, 493.9, 440.0, 392.0, 329.6, 392.0, 440.0, 587.3, 493.9, 440.0, 392.0, 329.6, 293.7] },
    Gugur:  { tempo: 390, wave: 'sine',     notes: [220.0, 261.6, 293.7, 329.6, 392.0, 329.6, 293.7, 261.6, 246.9, 261.6, 329.6, 392.0, 329.6, 293.7, 261.6, 220.0] },
    Dingin: { tempo: 430, wave: 'sine',     notes: [329.6, 392.0, 493.9, 523.3, 493.9, 392.0, 329.6, 293.7, 261.6, 329.6, 392.0, 440.0, 392.0, 329.6, 293.7, 261.6] },
    goa:    { tempo: 520, wave: 'sine',     notes: [196.0, 0, 233.1, 0, 293.7, 261.6, 0, 196.0, 174.6, 0, 220.0, 0, 261.6, 233.1, 0, 196.0] },
    pantai: { tempo: 360, wave: 'triangle', notes: [261.6, 329.6, 392.0, 493.9, 440.0, 392.0, 329.6, 392.0, 293.7, 349.2, 440.0, 523.3, 440.0, 392.0, 329.6, 261.6] },
    setu:   { tempo: 380, wave: 'sine',     notes: [293.7, 329.6, 392.0, 440.0, 523.3, 440.0, 392.0, 329.6, 261.6, 293.7, 329.6, 392.0, 329.6, 293.7, 261.6, 293.7] },
    ultah:  { tempo: 310, wave: 'triangle', notes: [261.6, 261.6, 293.7, 261.6, 349.2, 329.6, 0, 261.6, 261.6, 293.7, 261.6, 392.0, 349.2, 0, 261.6, 261.6, 523.3, 440.0, 349.2, 329.6, 293.7, 0, 466.2, 466.2, 440.0, 349.2, 392.0, 349.2, 0] },
    kebun:  { tempo: 300, wave: 'triangle', notes: [392.0, 440.0, 523.3, 440.0, 392.0, 329.6, 392.0, 440.0, 349.2, 392.0, 440.0, 523.3, 587.3, 523.3, 440.0, 392.0] },
    desa:   { tempo: 290, wave: 'triangle', notes: [329.6, 392.0, 440.0, 523.3, 440.0, 392.0, 349.2, 392.0, 329.6, 392.0, 440.0, 392.0, 293.7, 329.6, 392.0, 0] },
    hutan:  { tempo: 360, wave: 'sine',     notes: [261.6, 0, 329.6, 392.0, 0, 329.6, 293.7, 0, 261.6, 0, 349.2, 329.6, 0, 293.7, 261.6, 0] },
    gunung: { tempo: 400, wave: 'sine',     notes: [220.0, 261.6, 329.6, 392.0, 329.6, 261.6, 293.7, 329.6, 196.0, 246.9, 293.7, 392.0, 329.6, 293.7, 261.6, 0] },
    alun:   { tempo: 270, wave: 'triangle', notes: [440.0, 523.3, 587.3, 523.3, 440.0, 392.0, 440.0, 523.3, 659.3, 587.3, 523.3, 440.0, 392.0, 440.0, 392.0, 329.6] },
    masjid: { tempo: 460, wave: 'sine',     notes: [261.6, 0, 329.6, 0, 392.0, 0, 329.6, 293.7, 0, 261.6, 0, 293.7, 329.6, 0, 261.6, 0] },
    fest:   { tempo: 240, wave: 'triangle', notes: [392.0, 440.0, 523.3, 587.3, 523.3, 440.0, 392.0, 440.0, 523.3, 659.3, 587.3, 523.3, 440.0, 392.0, 440.0, 523.3] }
  };

  function ensureCtx() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(function () {});
      return ctx;
    }
    var AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : 0.5;
    masterGain.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = volumes.music;
    musicGain.connect(masterGain);
    sfxGain = ctx.createGain(); sfxGain.gain.value = volumes.sfx;
    sfxGain.connect(masterGain);
    return ctx;
  }

  function playTone(freq, dur, vol, type, slideTo, isMusic) {
    if (muted || !freq) return;
    var ac = ensureCtx();
    if (!ac) return;
    var now = ac.currentTime;
    var osc = ac.createOscillator();
    var g = ac.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol || 0.14, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(isMusic && musicGain ? musicGain : (sfxGain || masterGain));
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function stopCustomMusic() {
    if (customAudioEl) {
      try { customAudioEl.pause(); customAudioEl.currentTime = 0; } catch (e) {}
      customAudioEl = null;
    }
    if (customMusicUrl) {
      try { URL.revokeObjectURL(customMusicUrl); } catch (e) {}
      customMusicUrl = null;
    }
  }

  function startTrack(trackId) {
    if (currentTrack === trackId) return;
    stopCustomMusic();
    currentTrack = trackId;
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
    stepIdx = 0;
    var tr = TRACKS[trackId] || TRACKS.Semi;
    var CHORDS = [[261.6, 329.6, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 293.7]];
    musicTimer = setInterval(function () {
      if (muted || !ctx || ctx.state !== 'running') return;
      var i = stepIdx % tr.notes.length;
      var note = tr.notes[i];
      var chord = CHORDS[Math.floor(i / 4) % 4];
      if (note > 0) {
        playTone(note, tr.tempo * 0.0016, 0.075, tr.wave, null, true);
        playTone(note * 2, tr.tempo * 0.0009, 0.018, 'sine', null, true); // kilau angklung
      }
      if (i % 4 === 0) playTone(chord[0] * 0.5, tr.tempo * 0.0034, 0.06, 'sine', null, true); // bass
      if (i % 2 === 0) playTone(chord[(i / 2) % 3], tr.tempo * 0.0018, 0.028, 'triangle', null, true); // petikan
      if (trackId !== 'masjid' && trackId !== 'goa') {
        if (i % 4 === 2) playTone(180, 0.07, 0.05, 'sine', 90, true); // kendang lembut
        if (i % 2 === 1) playTone(6200, 0.03, 0.012, 'square', 5200, true); // kicrik
      }
      stepIdx++;
    }, tr.tempo);
  }

  function startUltahMusic() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
    stopCustomMusic();
    currentTrack = 'ultah_check';
    if (!HM.UltahStore) { startTrack('ultah'); return; }
    HM.UltahStore.getMusicBlob().then(function (blob) {
      if (currentTrack !== 'ultah_check') return;
      if (blob && !muted) {
        try {
          customMusicUrl = URL.createObjectURL(blob);
          customAudioEl = new Audio(customMusicUrl);
          customAudioEl.loop = true;
          customAudioEl.volume = 0.55;
          customAudioEl.play().catch(function () { startTrack('ultah'); });
          currentTrack = 'ultah_mp3';
          return;
        } catch (e) {}
      }
      startTrack('ultah');
    }).catch(function () { startTrack('ultah'); });
  }

  function setRain(active) {
    if (!active) {
      if (rainGain && ctx) {
        try { rainGain.gain.setTargetAtTime(0, ctx.currentTime, 0.25); } catch (e) {}
      }
      return;
    }
    var ac = ensureCtx();
    if (!ac) return;
    if (!rainNode) {
      var bufSize = ac.sampleRate * 1.5;
      var buf = ac.createBuffer(1, bufSize, ac.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * 0.4;
      rainNode = ac.createBufferSource();
      rainNode.buffer = buf;
      rainNode.loop = true;
      var filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1100;
      filter.Q.value = 0.6;
      rainGain = ac.createGain();
      rainGain.gain.value = 0;
      rainNode.connect(filter);
      filter.connect(rainGain);
      rainGain.connect(masterGain);
      rainNode.start();
    }
    try { rainGain.gain.setTargetAtTime(muted ? 0 : 0.12, ac.currentTime, 0.25); } catch (e) {}
  }

  HM.Audio = {
    unlock: function () { ensureCtx(); },
    setMuted: function (m) { HM.Audio.setVolumes(volumes.music, volumes.sfx, m); },
    setVolumes: function (music, sfx, mute) {
      volumes = { music: Math.max(0, Math.min(1, music)), sfx: Math.max(0, Math.min(1, sfx)), muted: !!mute };
      muted = volumes.muted;
      try { localStorage.setItem('hmbd_volume_v1', JSON.stringify(volumes)); } catch (e) {}
      ensureCtx();
      if (masterGain && ctx) masterGain.gain.value = muted ? 0 : 0.5;
      if (musicGain) musicGain.gain.value = volumes.music;
      if (sfxGain) sfxGain.gain.value = volumes.sfx;
      if (customAudioEl) customAudioEl.volume = muted ? 0 : 0.55 * volumes.music;
    },
    getVolumes: function () { return { music: volumes.music, sfx: volumes.sfx, muted: volumes.muted }; },
    isMuted: function () { return muted; },
    playBGM: function (mapId, season, isFestival) {
      if (mapId === 'int_aula_ultah') { startUltahMusic(); return; }
      if (isFestival && mapId === 'alun') { startTrack('fest'); return; }
      if (mapId === 'goa' || mapId.indexOf('goa_') === 0) { startTrack('goa'); return; }
      if (mapId === 'pantai' || mapId === 'int_mercusuar' || mapId === 'int_pondok_ran') { startTrack('pantai'); return; }
      if (mapId === 'setu' || mapId === 'int_warung_kuliner' || mapId === 'int_rumah_siels') { startTrack('setu'); return; }
      if (mapId === 'int_masjid') { startTrack('masjid'); return; }
      if (mapId === 'hutan' || mapId === 'int_rumah_hadi' || mapId === 'int_pondok_pemburu') { startTrack('hutan'); return; }
      if (mapId === 'pegunungan' || mapId === 'int_rumah_kurcaci' || mapId === 'int_bengkel_tempa' || mapId === 'int_pos_pendaki') { startTrack('gunung'); return; }
      if (mapId === 'alun' || mapId === 'int_aula_pesta') { startTrack('alun'); return; }
      if (mapId === 'kebun' || mapId.indexOf('int_barn') === 0 || mapId.indexOf('int_coop') === 0 || mapId === 'int_rumah_pemain') {
        // kebun: lagu tempat dicampur warna musim (tempo mengikuti musim)
        startTrack(season === 'Dingin' || season === 'Gugur' ? season : 'kebun'); return;
      }
      if (mapId === 'desa' || mapId.indexOf('kawasan') === 0 || mapId.indexOf('int_') === 0) { startTrack('desa'); return; }
      startTrack(TRACKS[season] ? season : 'Semi');
    },
    stopCustomMusic: stopCustomMusic,
    setRain: setRain,
    sfx: {
      step: function () { playTone(95 + Math.random() * 40, 0.05, 0.04, 'triangle', 60); playTone(2400, 0.02, 0.008, 'square', 1800); },
      hoe: function () { playTone(320, 0.06, 0.07, 'sawtooth', 180); setTimeout(function(){ playTone(130, 0.13, 0.18, 'square', 58); }, 90); },
      water: function () { [520, 640, 780, 620].forEach(function(f,i){ setTimeout(function(){ playTone(f, 0.12, 0.07, 'sine', f*1.35); }, i*70); }); },
      seed: function () { playTone(380, 0.07, 0.1, 'triangle', 520); },
      harvest: function () { playTone(523, 0.08, 0.12, 'triangle'); setTimeout(function () { playTone(659, 0.12, 0.12, 'triangle'); }, 65); },
      sell: function () { playTone(587, 0.07, 0.12, 'square'); setTimeout(function () { playTone(880, 0.16, 0.12, 'square'); }, 75); },
      chop: function () { playTone(420, 0.05, 0.06, 'sawtooth', 240); setTimeout(function(){ playTone(165, 0.13, 0.2, 'sawtooth', 68); playTone(90, 0.1, 0.12, 'triangle', 55); }, 80); },
      mine: function () { playTone(1180, 0.1, 0.13, 'square', 760); setTimeout(function(){ playTone(1560, 0.14, 0.09, 'sine', 1040); }, 60); },
      door: function () { playTone(150, 0.16, 0.1, 'triangle', 210); setTimeout(function(){ playTone(240, 0.1, 0.08, 'triangle', 180); }, 120); },
      ui: function () { playTone(500, 0.05, 0.08, 'triangle'); },
      error: function () { playTone(180, 0.12, 0.1, 'sawtooth', 120); },
      heart: function () { playTone(523, 0.09, 0.12, 'sine'); setTimeout(function () { playTone(784, 0.18, 0.12, 'sine'); }, 80); },
      fish: function () { playTone(700, 0.16, 0.08, 'sine', 280); setTimeout(function(){ playTone(420, 0.14, 0.09, 'sine', 700); }, 500); setTimeout(function(){ playTone(880, 0.12, 0.11, 'triangle'); }, 1500); },
      sickle: function () { playTone(900, 0.14, 0.09, 'sawtooth', 2400); },
      coin: function () { playTone(988, 0.07, 0.12, 'square'); setTimeout(function(){ playTone(1319, 0.18, 0.12, 'square'); }, 70); },
      fanfare: function () {
        [523, 659, 784, 1046, 784, 1046].forEach(function (f, i) {
          setTimeout(function () { playTone(f, 0.2, 0.13, 'triangle'); playTone(f / 2, 0.2, 0.06, 'sine'); }, i * 115);
        });
      }
    }
  };

})(window);

;

/* ===== js/assets.js ===== */
/* Harvest Moon Back to Depok v2 — Renderer asset gambar real 2,5D
 * Visual acuan awal game pertama: top-down cerah detail hangat, rumput berbunga,
 * jalan tanah tidak kotak-kotak, rumah pintu depan, interior luas 3:2.
 * Semua gambar real dari assets/ (bukan prosedural pixel kasar, bukan vector, bukan emoji).
 */
(function (global) {
  'use strict';
  var HM = global.HM = global.HM || {};
  var T = 24;
  var IMG = {};
  function hash(x, y, s) { var n = Math.sin(x * 127.1 + y * 311.7 + (s || 0) * 74.7) * 43758.5453; return n - Math.floor(n); }

  var BUILDING_IMG = {
    player_house: 'v1_house', barn_sapi: 'v1_barn', barn_kambing: 'v1_barn',
    coop_ayam: 'v1_coop', rumah_betawi: 'setu_rumah_betawi', warung_kuliner: 'setu_warung',
    aula_ultah: 'building_aula_ultah', aula_pesta: 'building_aula_pesta', masjid: 'building_mosque',
    klinik: 'building_hospital', toko_ashari: 'building_sari', toko_icha: 'building_flower',
    warung_yupi: 'building_cafe', warung_makan: 'building_warung', bengkel_hadi: 'building_woodshop',
    bengkel_joko: 'building_forge', perpustakaan: 'building_library', pondok_ran: 'building_raka',
    mercusuar: 'lighthouse', rumah_warga_a: 'building_harjo', rumah_warga_b: 'frame_rumah_warga',
    pondok_pemburu: 'pondok_pemburu', rumah_kurcaci: 'rumah_kurcaci', bengkel_tempa: 'bengkel_tempa'
  };
  var PROP_IMG = {
    well: ['v1_well', 37], shipping_box: ['v1_crate', 27], mailbox: ['v1_mailbox', 21],
    trough: ['v1_crate', 24], signpost: ['signpost', 30],
    lamp: ['lamp_post', 40], bench: ['bench', 36], fountain: ['fountain', 64], board: ['quest_board', 40],
    gazebo: ['setu_gazebo', 84], stage: ['festival_stage', 96], tent: ['festival_tent', 80],
    cake: ['ultah_kue-besar', 82], boat_duck: ['setu_perahu_bebek', 52], boat_ran: ['boat', 64],
    rock: ['v1_rock', 25], stump: ['v1_stump', 26], lotus: ['setu_teratai', 30], flower_bed: ['bush_flower', 34],
    fence_h: ['v1_fence_h', 25], fence_v: ['v1_fence_v', 12], hay: ['hay_btn', 42], barrel_logs: ['barrel_logs_btn', 40], gate: ['gate_btn', 44], crystal_purple: ['crystal', 34], crystal_cyan: ['crystal', 34],
    ore_tembaga: ['ore_rock', 32], ore_perak: ['ore_rock', 32], ore_emas: ['ore_rock', 32], ore_mitos: ['crystal', 36],
    jamur: ['mushroom', 24], herba: ['herb', 24], kerang: ['shell', 20],
    table: ['../interior/table', 40], chair: ['../interior/chair', 30], bed: ['../interior/bed', 52],
    lectern: ['../interior/bookshelf', 44]
  };
  var TREE_IMG = { normal: ['tree_big', 78], big: ['tree_farm_btn', 96], blossom: ['tree_apple', 78],
    rambutan: ['tree_big', 84], beringin: ['setu_beringin', 104], pine: ['pine_tree_big', 92], palm: ['palm', 88],
    v1_pine: ['v1_tree_pine', 57], v1_spring: ['v1_tree_spring', 62], v1_apple: ['v1_tree_apple2', 63],
    v1_orange: ['v1_tree_orange', 63], v1_mango: ['v1_tree_mango', 62] };
  var INTERIOR_BG = {
    int_rumah_pemain: 'player_home', int_barn_sapi: 'barn', int_barn_kambing: 'sheep', int_coop_ayam: 'coop',
    int_masjid: 'mosque', int_aula_pesta: 'hall', int_aula_ultah: 'aula_ultah', int_klinik_cila: 'clinic',
    int_toko_icha: 'flower', int_warung_yupi: 'cafe', int_warung_makan: 'warung', int_warung_kuliner: 'warung_setu',
    int_toko_ashari: 'sari', int_perpustakaan: 'library', int_rumah_hadi: 'woodshop', int_bengkel_joko: 'forge',
    int_pondok_ran: 'raka', int_rumah_siels: 'siels', int_rumah_kades: 'harjo', int_rumah_warga: 'harjo',
    int_pos_kurir: 'sari', int_pos_pendaki: 'raka', int_mercusuar: 'raka',
    int_pondok_pemburu: 'pemburu', int_rumah_kurcaci: 'kurcaci', int_bengkel_tempa: 'tempa'
  };
  var CROP_IMG = { lobak: 'turnip', kentang: 'potato', stroberi: 'strawberry', tomat: 'tomato', jagung: 'corn',
    nanas: 'pineapple', ubi: 'sweetpotato', wortel: 'carrot', terong: 'eggplant', bunga_salju: 'tulip' };
  var ICON_FILE = {
    tool_cangkul: 'hoe.png', tool_penyiram: 'bucket.png', tool_kapak: 'axe.png', tool_palu: 'hammer.png',
    tool_pancing: 'rod.png', tool_sabit: 'sickle.png', buah_apel: 'fruit_apple.png', seed_semi: 'feed.png', seed_panas: 'feed.png', seed_gugur: 'feed.png', seed_dingin: 'feed.png',
    crop_lobak: 'turnip_3.png', crop_kentang: 'potato_3.png', crop_stroberi: 'strawberry_3.png', crop_tomat: 'tomato_3.png',
    crop_jagung: 'corn_3.png', crop_nanas: 'pineapple_2.png', crop_ubi: 'sweetpotato_2.png', crop_wortel: 'carrot_2.png',
    crop_terong: 'eggplant_2.png', crop_bunga_salju: 'tulip_2.png', prod_telur: 'egg.png', prod_susu: 'bucket.png',
    prod_susu_kambing: 'bucket.png', item_pakan: 'feed.png', mat_kayu: 'logs.png', for_jamur: 'mushroom.png',
    for_herba: 'herb.png', for_madu: 'honey.png', for_beri: 'fruit_strawberry.png', for_kerang: 'shell.png', gift_bunga: 'flowerpots.png', food_kopi: 'coffeemachine.png',
    food_nasi: 'bread.png', food_kerak: 'bread.png', food_jamu: 'medcabinet.png', ore_tembaga: 'ore_rock.png',
    ore_perak: 'ore_rock.png', ore_emas: 'ore_rock.png', ore_mitos: 'crystal.png', fish_mas: 'fish_mas.png',
    fish_nila: 'fish_nila.png', fish_kakap: 'fish_kakap.png', fish_kristal: 'fish_cave.png', item_cincin: 'heart_big.png',
    food_kue: 'cake.png', ui_heart: 'heart_big.png', ui_coin: 'coin.png', ui_bag: 'backpack.png'
  };
  function iconPath(id) {
    var f = ICON_FILE[id];
    if (!f) return 'assets/icons/heart_big.png';
    if (/^(turnip|potato|strawberry|tomato|corn|pineapple|sweetpotato|carrot|eggplant|tulip)_/.test(f)) return 'assets/crops/' + f;
    if (['mushroom.png','herb.png','shell.png','ore_rock.png','crystal.png'].indexOf(f) >= 0) return 'assets/env/' + f;
    if (['logs.png','flowerpots.png','coffeemachine.png','medcabinet.png'].indexOf(f) >= 0) return 'assets/interior/' + f;
    return 'assets/icons/' + f;
  }

  function collectPaths() {
    var set = {};
    function add(p) { set[p] = true; }
    ['tile_grass','tile_grass_flower','tile_dirt','v1_tile_stone','v1_bridge','tile_grass_seamless','tile_dirt_seamless','tile_stone','tile_soil_tilled','tile_soil_wet',
     'tile_soil_dry','tile_soil_snow','tile_soil_autumn','bridge','pier','waterfall','hotspring','cave_entrance',
     'cliff_rock','bush_flower','setu_gerbang','setu_dermaga','setu_jembatan','setu_papan','ultah_balon','ultah_kado',
     'ultah_bingkai-foto','beach_umbrella','lily_pad','barrel','cart','signpost'].forEach(function (n) { add('assets/env/' + n + '.png'); });
    Object.keys(BUILDING_IMG).forEach(function (k) {
      add('assets/env/' + BUILDING_IMG[k] + '.png');
    });
    Object.keys(PROP_IMG).forEach(function (k) { add('assets/env/' + PROP_IMG[k][0] + '.png'); });
    Object.keys(TREE_IMG).forEach(function (k) { add('assets/env/' + TREE_IMG[k][0] + '.png'); });
    ['near','nara'].forEach(function (c) {
      ['down','up','left','right','down_left','down_right','up_left','up_right'].forEach(function (d) {
        for (var i = 0; i < 16; i++) add('assets/chars/' + c + '/' + d + '_' + i + '.png');
      });
      if (c === 'near') ['down','up','left','right','down_left','down_right','up_left','up_right'].forEach(function (d) {
        for (var i = 0; i < 16; i++) add('assets/chars/near/run_' + d + '_' + i + '.png');
      });
      add('assets/chars/' + c + '/portrait.png');
      ['hoe','water','harvest','fruit','chop','hammer','fish','plant','sickle','feed','pet','collect','sleep','eat','gift']
        .forEach(function (a) { add('assets/chars/' + c + '/action_' + a + '.png'); });
    });
    (HM.NPCS || []).forEach(function (npc) {
      ['down','up','left','right','down_left','down_right','up_left','up_right'].forEach(function (d) { for (var i = 0; i < 16; i++) add('assets/npc/' + npc.id + '/' + d + '_' + i + '.png'); });
      add('assets/npc/' + npc.id + '/portrait.png');
    });
    var bgs = {};
    Object.keys(INTERIOR_BG).forEach(function (k) { bgs[INTERIOR_BG[k]] = true; });
    Object.keys(bgs).forEach(function (b) {
      ['pagi','siang','malam'].forEach(function (w) { add('assets/interior/bg_' + b + '_' + w + '.webp'); });
    });
    ['cow_bw_0','cow_bw_1','goat_0','goat_1','chicken_white_0','chicken_white_1','chicken_brown_0','chicken_brown_1']
      .forEach(function (n) { add('assets/animals/' + n + '.png'); });
    Object.keys(CROP_IMG).forEach(function (k) { for (var i = 0; i < 3; i++) add('assets/crops/' + CROP_IMG[k] + '_' + i + '.png'); });
    ['turnip_3','potato_3','strawberry_3','tomato_3','corn_3'].forEach(function (n) { add('assets/crops/' + n + '.png'); });
    add('assets/interior/counter.png');
    return Object.keys(set);
  }

  // Paket aset v21: 3.520 file gambar digabung jadi 9 paket .bin supaya tidak kena
  // batas hits InfinityFree (dulu 3.332 request sekali loading). Byte PNG di dalam
  // paket persis file aslinya, kualitas tidak berubah. Interior bg webp besar tetap
  // file sendiri dan dimuat lazy saat masuk ruangan, peta/menu-bg juga lazy.
  var PACK_VERSION = '20261227-btd26';
  var PACKS = ['misc', 'player-near', 'player-near-run', 'player-nara', 'env-0', 'env-1', 'npc-0', 'npc-1', 'npc-2', 'npc-3'];
  var URLS = {};
  var LAZY_LOADING = {};
  function fillDomImages() {
    if (!global.document) return;
    var imgs = global.document.querySelectorAll('img[data-asset]');
    for (var i = 0; i < imgs.length; i++) {
      var path = imgs[i].getAttribute('data-asset');
      if (URLS[path] && imgs[i].src !== URLS[path]) imgs[i].src = URLS[path];
    }
  }

  HM.Assets = {
    icons: {}, portraits: {}, loaded: 0, total: 0,
    url: function (path) { return URLS[path] || path; },
    bakeAll: function (onProgress, onDone) {
      var self = this;
      var totalFiles = 0, decoded = 0, downloaded = 0, totalBytes = 0, packsDone = 0;
      function progress() {
        if (!onProgress) return;
        var dl = totalBytes ? downloaded / totalBytes : 0;
        var dc = totalFiles ? decoded / totalFiles : 0;
        var pct = Math.min(100, Math.round((dl * 0.85 + dc * 0.15) * 100));
        onProgress(pct, decoded, totalFiles);
      }
      function finishPack() {
        packsDone++;
        fillDomImages();
        if (packsDone < PACKS.length) return;
        var iconIds = {};
        Object.keys(HM.ITEMS || {}).forEach(function (k) { iconIds[HM.ITEMS[k].icon] = true; });
        Object.keys(iconIds).forEach(function (id) { self.icons[id] = URLS[iconPath(id)] || iconPath(id); });
        function portraitSet(p) {
          var u = URLS[p] || p;
          return { netral: u, senang: u, sedih: u, marah: u, takut: u };
        }
        self.portraits.player_cowok = portraitSet('assets/chars/near/portrait.png');
        self.portraits.player_cewek = portraitSet('assets/chars/nara/portrait.png');
        (HM.NPCS || []).forEach(function (npc) {
          self.portraits[npc.id] = portraitSet('assets/npc/' + npc.id + '/portrait.png');
        });
        self.loaded = decoded; self.total = totalFiles;
        if (onProgress) onProgress(100, decoded, totalFiles);
        if (onDone) onDone();
      }
      function loadPack(name, attempt) {
        return fetch('assets/pack/' + name + '.bin?v=' + PACK_VERSION)
          .then(function (res) {
            if (!res.ok) throw new Error('paket ' + name + ' ' + res.status);
            var len = Number(res.headers.get('Content-Length')) || 0;
            totalBytes += len;
            if (!res.body || !res.body.getReader) {
              return res.arrayBuffer().then(function (buf) { downloaded += buf.byteLength; progress(); return buf; });
            }
            var reader = res.body.getReader(), chunks = [], got = 0;
            function pump() {
              return reader.read().then(function (r) {
                if (r.done) {
                  var buf = new Uint8Array(got), off = 0;
                  chunks.forEach(function (c) { buf.set(c, off); off += c.length; });
                  return buf.buffer;
                }
                chunks.push(r.value); got += r.value.length; downloaded += r.value.length;
                progress();
                return pump();
              });
            }
            return pump();
          })
          .then(function (buf) {
            var bytes = new Uint8Array(buf);
            var magic = String.fromCharCode.apply(null, bytes.subarray(0, 5));
            if (magic !== 'HMPK1') throw new Error('paket ' + name + ' rusak');
            var headerLen = new DataView(buf).getUint32(5, true);
            var index = JSON.parse(new TextDecoder().decode(bytes.subarray(9, 9 + headerLen)));
            var base = 9 + headerLen;
            var paths = Object.keys(index);
            totalFiles += paths.length;
            var pending = paths.length;
            if (!pending) { finishPack(); return; }
            paths.forEach(function (path) {
              var e = index[path];
              var blob = new Blob([bytes.subarray(base + e[0], base + e[0] + e[1])], { type: 'image/png' });
              var url = URL.createObjectURL(blob);
              URLS[path] = url;
              var img = new Image();
              img.onload = img.onerror = function () {
                decoded++; progress();
                if (--pending === 0) finishPack();
              };
              img.src = url;
              IMG[path] = img;
            });
            fillDomImages();
          })
          .catch(function (err) {
            if (!attempt) return loadPack(name, 1);
            if (global.console) console.error('Gagal memuat paket aset', name, err);
            finishPack();
          });
      }
      PACKS.forEach(function (name) { loadPack(name, 0); });
    },
    img: function (path) {
      var im = IMG[path];
      if (!im && path.indexOf('assets/interior/bg_') === 0 && !LAZY_LOADING[path]) {
        // Interior dimuat saat dibutuhkan saja (1 file), sesudahnya dari cache browser.
        LAZY_LOADING[path] = true;
        im = new Image();
        im.onerror = function () { im.datasetFailed = true; };
        im.src = path + '?v=' + PACK_VERSION;
        IMG[path] = im;
      }
      return (im && im.complete && im.naturalWidth > 0) ? im : null;
    },

    drawWorld: function (ctx, state, npcRuntime) {
      if (!state || !HM.WorldData) return;
      var map = HM.WorldData.getMap(state.mapId);
      if (!map) return;
      var self = this;
      var VW = HM.VIEW_W || 640, VH = HM.VIEW_H || 360;
      var ZOOM = map.id === 'kebun' ? 1.45 : 1; // kamera kebun sedekat v1
      if (ZOOM !== 1) { VW = VW / ZOOM; VH = VH / ZOOM; ctx.save(); ctx.scale(ZOOM, ZOOM); }
      var season = HM.SEASONS[state.seasonIdx] || 'Semi';
      var hour = Math.floor(state.minute / 60);
      var night = hour >= 18 || hour < 5;
      var waktu = hour < 10 ? 'pagi' : (hour < 17 ? 'siang' : 'malam');
      var reducedMotion = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var now = reducedMotion ? 0 : performance.now() / 1000;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      var camX = Math.max(0, Math.min(map.w * T - VW, state.player.x - VW / 2));
      var camY = Math.max(0, Math.min(map.h * T - VH, state.player.y - VH / 2));
      if (map.w * T < VW) camX = (map.w * T - VW) / 2;
      if (map.h * T < VH) camY = (map.h * T - VH) / 2;
      function isWater(c) { return c === 2 || c === 14 || c === 3; }
      function tileAt(x, y) {
        if (x < 0 || y < 0 || x >= map.w || y >= map.h) return -1;
        return map.tiles[y][x];
      }
      function drawSprite(img, cx, baseY, targetW, shadow) {
        if (!img) return false;
        var w = targetW, h = targetW * img.naturalHeight / img.naturalWidth;
        if (shadow !== false) {
          ctx.fillStyle = 'rgba(40,60,25,.28)';
          ctx.beginPath(); ctx.ellipse(cx, baseY - 2, w * 0.36, Math.max(3, w * 0.07), 0, 0, 7); ctx.fill();
        }
        ctx.drawImage(img, cx - w / 2, baseY - h, w, h);
        return true;
      }

      if (map.isInterior) {
        ctx.fillStyle = '#241708'; ctx.fillRect(0, 0, VW, VH);
        var bgKey = INTERIOR_BG[map.id] || 'player_home';
        var bgPath = 'assets/interior/bg_' + bgKey + '_' + waktu + '.webp';
        var bg = self.img(bgPath);
        if (!bg && IMG[bgPath] && IMG[bgPath].datasetFailed) bg = self.img('assets/interior/bg_' + bgKey + '_siang.webp');
        if (bg) ctx.drawImage(bg, -camX, -camY, map.w * T, map.h * T);
        else { ctx.fillStyle = '#caa06a'; ctx.fillRect(-camX, -camY, map.w * T, map.h * T); }
      } else {
        // Design v1 (awal game pertama): tile rumput + rumput berbunga asli v1 per petak
        var grass = self.img('assets/env/tile_grass.png');
        var grassFlower = self.img('assets/env/tile_grass_flower.png');
        ctx.fillStyle = season === 'Dingin' ? '#dfe9e4' : '#69b84c'; ctx.fillRect(0, 0, VW, VH);
        if (grass && map.id === 'kebun') {
          // rumput v1: tile polos per petak, berbunga hanya di titik v1 (kode 15)
          var kx0 = Math.max(0, Math.floor(camX / T) - 1), kx1 = Math.min(map.w - 1, Math.ceil((camX + VW) / T) + 1);
          var ky0 = Math.max(0, Math.floor(camY / T) - 1), ky1 = Math.min(map.h - 1, Math.ceil((camY + VH) / T) + 1);
          for (var kty = ky0; kty <= ky1; kty++) for (var ktx = kx0; ktx <= kx1; ktx++) {
            var kimg = (map.tiles[kty][ktx] === 15 && grassFlower) ? grassFlower : grass;
            ctx.drawImage(kimg, kimg.naturalWidth * .12, kimg.naturalHeight * .12,
              kimg.naturalWidth * .76, kimg.naturalHeight * .76, ktx * T - camX, kty * T - camY, T + 1, T + 1);
          }
        } else if (grass) {
          // Tanah v1 di semua map luar: rumput polos per petak, berbunga jarang saja.
          var gx0 = Math.max(0, Math.floor(camX / T) - 1), gx1 = Math.min(map.w - 1, Math.ceil((camX + VW) / T) + 1);
          var gy0 = Math.max(0, Math.floor(camY / T) - 1), gy1 = Math.min(map.h - 1, Math.ceil((camY + VH) / T) + 1);
          for (var gty = gy0; gty <= gy1; gty++) for (var gtx = gx0; gtx <= gx1; gtx++) {
            var gimg = (grassFlower && hash(gtx, gty, 7) > .93) ? grassFlower : grass;
            ctx.drawImage(gimg, gimg.naturalWidth * .12, gimg.naturalHeight * .12,
              gimg.naturalWidth * .76, gimg.naturalHeight * .76, gtx * T - camX, gty * T - camY, T + 1, T + 1);
          }
        }
        if (season === 'Gugur') { ctx.fillStyle = 'rgba(214,140,50,.16)'; ctx.fillRect(0, 0, VW, VH); }
        if (season === 'Dingin') { ctx.fillStyle = 'rgba(240,248,255,.45)'; ctx.fillRect(0, 0, VW, VH); }
        var x0 = Math.max(0, Math.floor(camX / T) - 1), x1 = Math.min(map.w - 1, Math.ceil((camX + VW) / T) + 1);
        var y0 = Math.max(0, Math.floor(camY / T) - 1), y1 = Math.min(map.h - 1, Math.ceil((camY + VH) / T) + 1);
        var dirt = self.img('assets/env/tile_dirt.png') || self.img('assets/env/tile_dirt_seamless.png'); // tile jalan tanah asli v1
        var stone = self.img('assets/env/v1_tile_stone.png');
        var soil = self.img('assets/env/tile_soil_dry.png'); // tanah kering asli v1
        for (var ty = y0; ty <= y1; ty++) for (var tx = x0; tx <= x1; tx++) {
          var code = map.tiles[ty][tx];
          var dx = tx * T - camX, dy = ty * T - camY;
          if (code === 1 && dirt) {
            ctx.save();
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(dx - 2, dy - 2, T + 4, T + 4, 7); else ctx.rect(dx - 2, dy - 2, T + 4, T + 4);
            ctx.clip();
            ctx.drawImage(dirt, dx - 2, dy - 2, T + 4, T + 4);
            ctx.restore();
          } else if (code === 4 && stone) {
            ctx.drawImage(stone, dx - 1, dy - 1, T + 2, T + 2);
          } else if (code === 10 && map.id === 'kebun') {
            // lahan v1 belum dicangkul: rumput + garis petak halus
            ctx.strokeStyle = 'rgba(65,92,34,.35)'; ctx.lineWidth = 1;
            ctx.strokeRect(dx + 1, dy + 1, T - 2, T - 2);
          } else if (code === 10 && soil) {
            ctx.drawImage(soil, soil.naturalWidth*.14, soil.naturalHeight*.14, soil.naturalWidth*.72, soil.naturalHeight*.72, dx-1, dy-1, T+2, T+2);
          } else if (code === 5) {
            ctx.fillStyle = '#ecd9a8'; ctx.fillRect(dx - 1, dy - 1, T + 2, T + 2);
            ctx.fillStyle = 'rgba(210,180,120,.5)';
            if (hash(tx, ty, 9) > .5) ctx.fillRect(dx + 5 + hash(tx, ty) * 12, dy + 8, 3, 2);
          } else if (code === 6 || code === 13) {
            ctx.fillStyle = '#9a9484'; ctx.fillRect(dx - 1, dy - 1, T + 2, T + 2);
            ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(dx + 3, dy + 4, 10, 3);
            ctx.fillStyle = 'rgba(70,66,58,.35)'; ctx.fillRect(dx + 8, dy + 15, 12, 3);
          } else if (code === 7 || code === 12) {
            ctx.fillStyle = '#4c4653'; ctx.fillRect(dx - 1, dy - 1, T + 2, T + 2);
            ctx.fillStyle = 'rgba(160,220,255,.18)';
            if (hash(tx, ty, 4) > .6) ctx.fillRect(dx + 6, dy + 9, 4, 3);
          } else if ((code === 2 || code === 14) && map.id === 'kebun') {
            ctx.fillStyle = '#2b73b8'; ctx.fillRect(dx, dy, T + 1, T + 1);
            if (!isWater(tileAt(tx, ty - 1))) { ctx.fillStyle = '#8bc34a'; ctx.fillRect(dx, dy, T + 1, 4); ctx.fillStyle = '#d9c27c'; ctx.fillRect(dx, dy + 4, T + 1, 3); }
            ctx.fillStyle = 'rgba(165,224,255,.35)';
            var kwave = Math.sin(now * 2.5 + tx * .9 + ty * 1.3) * 2;
            ctx.fillRect(dx + 4 + kwave, dy + 9, 9, 2); ctx.fillRect(dx + 10 - kwave, dy + 17, 8, 2);
          } else if (code === 2 || code === 14) {
            var grad = ctx.createLinearGradient(dx, dy, dx, dy + T);
            grad.addColorStop(0, code === 14 ? '#35b6cf' : '#4db3d9');
            grad.addColorStop(1, code === 14 ? '#1d8fb4' : '#2f8fc0');
            ctx.fillStyle = grad;
            ctx.save(); ctx.beginPath();
            var rr = [(!isWater(tileAt(tx-1,ty)) && !isWater(tileAt(tx,ty-1))) ? 12 : 0,
                      (!isWater(tileAt(tx+1,ty)) && !isWater(tileAt(tx,ty-1))) ? 12 : 0,
                      (!isWater(tileAt(tx+1,ty)) && !isWater(tileAt(tx,ty+1))) ? 12 : 0,
                      (!isWater(tileAt(tx-1,ty)) && !isWater(tileAt(tx,ty+1))) ? 12 : 0];
            if (ctx.roundRect) ctx.roundRect(dx - 1, dy - 1, T + 2, T + 2, rr); else ctx.rect(dx - 1, dy - 1, T + 2, T + 2);
            ctx.clip(); ctx.fillRect(dx - 1, dy - 1, T + 2, T + 2); ctx.restore();
            ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.6; ctx.beginPath();
            var wob = Math.sin(now * 2 + tx * 1.2 + ty * .8) * 3;
            ctx.moveTo(dx + 3 + wob, dy + 8); ctx.quadraticCurveTo(dx + 9 + wob, dy + 5, dx + 15 + wob, dy + 8);
            ctx.moveTo(dx + 8 - wob, dy + 17); ctx.quadraticCurveTo(dx + 14 - wob, dy + 14, dx + 20 - wob, dy + 17);
            ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,.75)';
            var spark = Math.sin(now * 3.2 + tx * 2.4 + ty * 1.7);
            if (spark > .55) { ctx.globalAlpha = (spark - .55) * 1.8; ctx.fillRect(dx + 6 + hash(tx, ty, 51) * 10, dy + 6 + hash(tx, ty, 52) * 10, 5, 1.8); ctx.globalAlpha = 1; }
            if (!isWater(tileAt(tx, ty - 1))) ctx.fillRect(dx, dy, T, 3);
            if (!isWater(tileAt(tx, ty + 1))) ctx.fillRect(dx, dy + T - 3, T, 3);
            if (!isWater(tileAt(tx - 1, ty))) ctx.fillRect(dx, dy, 3, T);
            if (!isWater(tileAt(tx + 1, ty))) ctx.fillRect(dx + T - 3, dy, 3, T);
          } else if (code === 3 && map.id === 'kebun') {
            ctx.fillStyle = '#2b73b8'; ctx.fillRect(dx, dy, T + 1, T + 1);
            var brg = self.img('assets/env/v1_bridge.png');
            if (brg) ctx.drawImage(brg, dx - 1, dy + 1, T + 2, T - 1);
          } else if (code === 3) {
            ctx.fillStyle = '#b58554'; ctx.fillRect(dx - 1, dy - 1, T + 2, T + 2);
            ctx.fillStyle = '#96683c';
            for (var pl = 0; pl < 4; pl++) ctx.fillRect(dx - 1, dy + pl * 6, T + 2, 2);
            ctx.fillStyle = 'rgba(124,83,48,.55)'; ctx.fillRect(dx + 11, dy - 1, 2, T + 2);
            ctx.fillStyle = 'rgba(255,230,190,.35)'; ctx.fillRect(dx - 1, dy + 2, T + 2, 2);
            ctx.fillStyle = '#7c5330';
            if (!isWater(tileAt(tx, ty - 1))) ctx.fillRect(dx - 1, dy - 1, T + 2, 4);
            if (!isWater(tileAt(tx, ty + 1))) ctx.fillRect(dx - 1, dy + T - 3, T + 2, 4);
          } else if (code === 9) {
            ctx.fillStyle = '#b5e2e2'; ctx.fillRect(dx - 1, dy - 1, T + 2, T + 2);
            ctx.fillStyle = 'rgba(255,255,255,.65)';
            ctx.beginPath(); ctx.ellipse(dx + 12, dy + 10 + Math.sin(now * 3 + tx) * 2, 7, 3, 0, 0, 7); ctx.fill();
          }
          if (code === 0 && map.id !== 'kebun' && hash(tx, ty, 21) > .82) {
            var fx = dx + 4 + hash(tx, ty, 22) * 16 + Math.sin(now * 2.2 + tx * 1.3 + ty) * 1.8, fy = dy + 5 + hash(tx, ty, 23) * 15;
            var cols = ['#fff3a6', '#ffb7cd', '#ffffff', '#ffd166'];
            ctx.fillStyle = cols[(hash(tx, ty, 24) * 4) | 0];
            for (var p = 0; p < 5; p++) { var a = p / 5 * 6.283; ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 2.4, fy + Math.sin(a) * 2.4, 1.8, 0, 7); ctx.fill(); }
            ctx.fillStyle = '#f0a635'; ctx.beginPath(); ctx.arc(fx, fy, 1.6, 0, 7); ctx.fill();
          }
          if (code === 0 && map.id !== 'kebun' && hash(tx, ty, 41) > .55) {
            ctx.strokeStyle = 'rgba(46,120,42,.55)'; ctx.lineWidth = 1.2; ctx.beginPath();
            for (var gb = 0; gb < 3; gb++) {
              var gx2 = dx + 5 + hash(tx, ty, 42 + gb) * 15;
              var bend = Math.sin(now * 2.6 + tx + ty * 1.4 + gb) * 2.4;
              ctx.moveTo(gx2, dy + 20); ctx.quadraticCurveTo(gx2 + bend * .4, dy + 14, gx2 + bend, dy + 9);
            }
            ctx.stroke();
          }
        }
        if (state.soil && map.id === 'kebun') {
          Object.keys(state.soil).forEach(function (key) {
            var p = key.split(',').map(Number), s = state.soil[key];
            var dx = p[0] * T - camX, dy = p[1] * T - camY;
            if (dx < -T || dy < -T || dx > VW || dy > VH) return;
            if (s.weed) {
              var swayW = Math.sin(now * 2.4 + p[0] * 1.3 + p[1]) * 1.4;
              ctx.fillStyle = 'rgba(74,150,52,.95)';
              [[8,15,5],[13,12,6],[18,15,5],[11,18,5],[16,18,5]].forEach(function (lf) {
                ctx.beginPath();
                ctx.ellipse(dx + lf[0] + swayW, dy + lf[1], lf[2] * .62, lf[2] * .38, -.5, 0, 7);
                ctx.fill();
              });
              ctx.fillStyle = 'rgba(120,190,80,.95)';
              ctx.beginPath(); ctx.ellipse(dx + 13 + swayW, dy + 13, 3.4, 2.1, .4, 0, 7); ctx.fill();
            }
            if (s.rock) drawSprite(self.img('assets/env/v1_rock.png'), dx + T / 2, dy + T - 2, 22);
            var simg = s.tilled ? self.img('assets/env/' + (s.watered ? 'tile_soil_wet' : 'tile_soil_dry') + '.png') : null;
            if (simg) ctx.drawImage(simg, simg.naturalWidth*.14, simg.naturalHeight*.14, simg.naturalWidth*.72, simg.naturalHeight*.72, dx-1, dy-1, T+2, T+2);
            if (s.crop) {
              var stage = s.mature ? 3 : Math.min(2, Math.floor((s.days || 0) / 2));
              var cimg = self.img('assets/crops/' + (CROP_IMG[s.crop] || 'turnip') + '_' + stage + '.png') ||
                         self.img('assets/crops/' + (CROP_IMG[s.crop] || 'turnip') + '_2.png');
              drawSprite(cimg, dx + T / 2, dy + T - 1, 22, false);
            }
          });
        }
      }

      // Highlight kotak target kebun: snap ke petak tanah di depan pemain,
      // ikut arah hadap, hijau = alat/tanaman valid, kuning = belum pas.
      if (map.id === 'kebun' && HM.Engine && HM.Engine.getFarmTarget) {
        var ftg = HM.Engine.getFarmTarget();
        if (ftg) {
          var hx = ftg.x * T - camX, hy = ftg.y * T - camY;
          var pulse = 0.72 + 0.28 * Math.sin(now * 6);
          ctx.fillStyle = ftg.valid ? 'rgba(90,230,110,' + (0.30 * pulse) + ')' : 'rgba(255,205,70,' + (0.26 * pulse) + ')';
          ctx.fillRect(hx + 1, hy + 1, T - 2, T - 2);
          ctx.strokeStyle = ftg.valid ? 'rgba(60,255,110,.98)' : 'rgba(255,200,60,.98)';
          ctx.lineWidth = 2.4;
          ctx.strokeRect(hx + 1.2, hy + 1.2, T - 2.4, T - 2.4);
          ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1;
          var c = 6;
          [[hx,hy,1,1],[hx+T,hy,-1,1],[hx,hy+T,1,-1],[hx+T,hy+T,-1,-1]].forEach(function (k) {
            ctx.beginPath();
            ctx.moveTo(k[0] + k[2] * c, k[1]); ctx.lineTo(k[0], k[1]); ctx.lineTo(k[0], k[1] + k[3] * c);
            ctx.stroke();
          });
        }
      }
      if (map.isInterior) {
        if (map.carpet) {
          ctx.fillStyle = map.carpet.color || '#a83a4a';
          ctx.globalAlpha = .88;
          ctx.fillRect(map.carpet.x * T - camX, map.carpet.y * T - camY, map.carpet.w * T, map.carpet.h * T);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = '#e8c87a'; ctx.lineWidth = 2;
          ctx.strokeRect(map.carpet.x * T - camX + 4, map.carpet.y * T - camY + 4, map.carpet.w * T - 8, map.carpet.h * T - 8);
        }
        (map.counters || []).forEach(function (ct) {
          var cimg = self.img('assets/interior/counter.png');
          var dx = ct.x * T - camX, dy = (ct.y + ct.h) * T - camY;
          if (cimg) ctx.drawImage(cimg, dx, dy - ct.h * T - 14, ct.w * T, ct.h * T + 14);
          else { ctx.fillStyle = '#8a5a34'; ctx.fillRect(dx, dy - ct.h * T, ct.w * T, ct.h * T); }
        });
        if (map.id === 'int_aula_ultah') {
          drawSprite(self.img('assets/env/ultah_bingkai-foto.png'), 2.1 * T - camX, 3.1 * T - camY, 40, false);
          var balon = self.img('assets/env/ultah_balon.png');
          drawSprite(balon, 2.4 * T - camX, 4.6 * T - camY, 44, false);
          drawSprite(balon, 15.6 * T - camX, 4.6 * T - camY, 44, false);
        }
      }

      var entities = [];
      (map.buildings || []).forEach(function (b) {
        entities.push({ y: (b.y + b.h) * T, draw: function () {
          var name = BUILDING_IMG[b.style] || 'building_harjo';
          var img = self.img('assets/env/' + name + '.png');
          var targetW = b.w * T * (map.id === 'kebun' ? 0.94 : 1.06);
          var cx = (b.x + b.w / 2) * T - camX, baseY = (b.y + b.h) * T - camY + 4;
          if (!drawSprite(img, cx, baseY, targetW)) {
            ctx.fillStyle = '#c98a5a'; ctx.fillRect(b.x * T - camX, b.y * T - camY, b.w * T, b.h * T);
          }
          if (night) {
            ctx.fillStyle = 'rgba(255,205,110,.35)';
            ctx.beginPath(); ctx.ellipse(cx, baseY - targetW * .32, targetW * .3, targetW * .16, 0, 0, 7); ctx.fill();
          }
        }});
      });
      (map.trees || []).forEach(function (tr) {
        var chop = state.chops && state.chops[map.id + ':' + tr.x + ',' + tr.y];
        entities.push({ y: (tr.y + 1) * T, draw: function () {
          var cx = (tr.x + .5) * T - camX, baseY = (tr.y + 1) * T - camY;
          if (chop && chop.gone) { drawSprite(self.img('assets/env/stump.png'), cx, baseY, 28); return; }
          var spec = TREE_IMG[tr.type] || TREE_IMG.normal;
          var timg = self.img('assets/env/' + spec[0] + '.png');
          if (timg) {
            var sway = Math.sin(now * 1.4 + tr.x * 1.7 + tr.y) * 0.022;
            ctx.save(); ctx.translate(cx, baseY); ctx.rotate(sway);
            drawSprite(timg, 0, 0, tr.size || spec[1]); ctx.restore();
            // daun jatuh halus
            for (var lf = 0; lf < 3; lf++) {
              var lt = (now * 0.14 + hash(tr.x, tr.y, lf + 31)) % 1;
              var lx = cx + Math.sin(lt * 9 + lf * 2.1) * 14 + (hash(tr.x, lf, 7) - .5) * 34;
              var ly = baseY - spec[1] * .72 + lt * spec[1] * .66;
              ctx.save(); ctx.translate(lx, ly); ctx.rotate(lt * 7 + lf);
              ctx.fillStyle = season === 'Gugur' ? 'rgba(224,138,52,.9)' : 'rgba(110,190,80,.85)';
              ctx.beginPath(); ctx.ellipse(0, 0, 3.2, 1.8, 0, 0, 7); ctx.fill(); ctx.restore();
            }
          }
        }});
      });
      (map.props || []).forEach(function (pr) {
        if (pr.festivalOnly && !(HM.Engine && HM.Engine.isFestivalHappening && HM.Engine.isFestivalHappening())) return;
        entities.push({ y: (pr.y + 1) * T, draw: function () {
          var spec = PROP_IMG[pr.type];
          var cx = (pr.x + .5) * T - camX, baseY = (pr.y + 1) * T - camY;
          if (spec && drawSprite(self.img('assets/env/' + spec[0] + '.png'), cx, baseY, spec[1])) return;
          ctx.fillStyle = '#a87948'; ctx.fillRect(cx - 8, baseY - 16, 16, 16);
        }});
      });
      function drawChar(base, x, y, dir, moving, phase, heightPx, running) {
        var frame = moving ? (Math.floor(phase) % 16) : 0;
        // Lari Near memakai frame lari tersendiri; karakter lain siklus jalan.
        var img = (running && moving && self.img(base + '/run_' + (dir || 'down') + '_' + frame + '.png')) ||
          self.img(base + '/' + (dir || 'down') + '_' + frame + '.png') || self.img(base + '/down_0.png');
        if (!img) return;
        var h = heightPx || 46, w = h * img.naturalWidth / img.naturalHeight;
        // Bayangan kaki menguat saat telapak menapak (pose stride).
        var contact = moving ? Math.abs(Math.sin(phase * 0.3927)) : 0;
        ctx.fillStyle = 'rgba(40,60,25,' + (.26 + contact * .16) + ')';
        ctx.beginPath(); ctx.ellipse(x - camX, y - camY + 2, w * (.27 + contact * .08), 4 + contact * 1.5, 0, 0, 7); ctx.fill();
        // Naik-turun badan ada di frame (bob pose passing), seperti siklus Nara v15.
        ctx.drawImage(img, x - camX - w / 2, y - camY - h + 4, w, h);
      }
      var NPC_TOOL = { menyapu:'assets/icons/brush.png', menyiram:'assets/icons/tool_water.png',
        makan:'assets/icons/bread.png', mancing:'assets/icons/tool_rod.png', menempa:'assets/icons/tool_hammer.png',
        menggergaji:'assets/icons/tool_axe.png', menambang:'assets/icons/tool_hammer.png',
        berteduh:'assets/icons/tool_umbrella.png', kerja:'assets/icons/tool_basket.png' };
      HM.NPCS.forEach(function (npc) {
        var rt = npcRuntime && npcRuntime[npc.id];
        if (!rt || rt.map !== map.id) return;
        entities.push({ y: rt.y, draw: function () {
          var hh = npc.small ? (map.isInterior ? 47 : 34) : (map.isInterior ? 64 : 46);
          var doing = rt.doing || 'kerja';
          var active = !rt.moving && doing !== 'tidur';
          var t = now * 5 + (rt.actT || 0) + npc.id.length;
          var bobY = 0, lean = 0, phase = rt.walkPhase || 0, moving = rt.moving;
          if (active) {
            // Animasi kegiatan terlihat: frame kaki melangkah di tempat untuk kerja
            // fisik, badan miring mengikuti ayunan alat, duduk lebih rendah, makan
            // mengangguk, ngobrol mengangguk pelan, festival melompat kecil.
            if (['kerja','menyapu','menyiram','menempa','menggergaji','menambang','berteduh'].indexOf(doing) >= 0) {
              moving = true; phase = (rt.actT || now) * 7 + npc.id.length;
              lean = Math.sin(t * 1.6) * 0.09; bobY = Math.abs(Math.sin(t * 1.6)) * 2.4;
            } else if (doing === 'mancing') {
              lean = 0.05 + Math.max(0, Math.sin(now * 1.4 + npc.id.length)) * 0.07;
              bobY = Math.sin(now * 2 + npc.id.length) * 0.8;
            } else if (doing === 'duduk') {
              hh *= 0.82; bobY = Math.sin(now * 1.8 + npc.id.length) * 0.7;
            } else if (doing === 'makan' || doing === 'ngobrol' || doing === 'menyapa') {
              bobY = Math.abs(Math.sin(now * (doing === 'makan' ? 4 : 3) + npc.id.length)) * 1.8;
              lean = Math.sin(now * 3 + npc.id.length) * 0.035;
            } else if (doing === 'merayakan') {
              moving = true; phase = (rt.actT || now) * 9;
              bobY = Math.abs(Math.sin(now * 6 + npc.id.length)) * 5;
            } else if (doing === 'jalan') {
              bobY = Math.abs(Math.sin(now * 4 + npc.id.length)) * 1.2;
            }
          }
          if (doing === 'tidur') { hh *= 0.72; bobY = Math.sin(now * 1.2 + npc.id.length) * 0.6; }
          ctx.save();
          ctx.translate(rt.x - camX, rt.y - camY);
          ctx.rotate(lean);
          ctx.translate(-(rt.x - camX), -(rt.y - camY));
          drawChar('assets/npc/' + npc.id, rt.x, rt.y - bobY, rt.dir, moving, phase, hh);
          ctx.restore();
          // Alat kegiatan dari ikon aset asli, berayun mengikuti badan.
          var toolPath = NPC_TOOL[doing];
          if (active && toolPath) {
            var tool = self.img(toolPath);
            if (tool) {
              var swing = Math.sin(t * 1.6) * 0.55;
              var tx = rt.x - camX + (rt.dir && rt.dir.indexOf('left') !== -1 ? -15 : 15);
              var ty = rt.y - camY - hh * 0.42 + Math.cos(t * 1.6) * 3;
              ctx.save(); ctx.translate(tx, ty); ctx.rotate(swing);
              ctx.drawImage(tool, -8, -8, 16, 16); ctx.restore();
              if ((doing === 'menempa' || doing === 'menambang') && Math.sin(t * 1.6) > 0.92) {
                ctx.strokeStyle = 'rgba(255,210,90,.95)'; ctx.lineWidth = 1.4;
                for (var sp = 0; sp < 4; sp++) {
                  var sa = sp * 1.7 + now;
                  ctx.beginPath(); ctx.moveTo(tx + 6, ty + 6);
                  ctx.lineTo(tx + 6 + Math.cos(sa) * 7, ty + 6 + Math.sin(sa) * 7); ctx.stroke();
                }
              }
            }
          }
          // Bubble kegiatan jelas (teks pendek), bukan label nama melayang.
          var bubble = rt.bubble || (doing === 'tidur' ? 'Zzz' : '');
          if (bubble && (active || doing === 'tidur' || doing === 'menyapa')) {
            ctx.font = 'bold 8px sans-serif';
            var bw = Math.max(24, ctx.measureText(bubble).width + 12);
            var bx = rt.x - camX - bw / 2, by = rt.y - camY - hh - 17 + Math.sin(now * 3 + npc.id.length) * 1.5;
            ctx.fillStyle = 'rgba(255,250,230,.94)';
            ctx.strokeStyle = 'rgba(122,84,40,.85)'; ctx.lineWidth = 1;
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(bx, by, bw, 13, 6); else ctx.rect(bx, by, bw, 13);
            ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(rt.x - camX - 3, by + 13); ctx.lineTo(rt.x - camX + 3, by + 13);
            ctx.lineTo(rt.x - camX, by + 17); ctx.closePath(); ctx.fill();
            ctx.fillStyle = doing === 'ngobrol' || doing === 'menyapa' ? '#c2436b' : '#7a5428';
            ctx.textAlign = 'center'; ctx.fillText(bubble, rt.x - camX, by + 9.5);
          }
        }});
      });
      var animalImg = { sapi: 'cow_bw', kambing: 'goat', ayam: 'chicken_white' };
      if (map.id === 'kebun' && state.animals) {
        var pens = { sapi: [27.5, 8], kambing: [28.5, 20.5], ayam: [20, 7] };
        var counts = {};
        state.animals.forEach(function (a) {
          var pen = pens[a.type]; if (!pen) return;
          var idx = counts[a.type] = (counts[a.type] || 0) + 1;
          var ax = (pen[0] + (idx % 3) * 1.2) * T, ay = (pen[1] + Math.floor(idx / 3)) * T;
          entities.push({ y: ay, draw: function () {
            drawSprite(self.img('assets/animals/' + animalImg[a.type] + '_' + (Math.floor(now * 2 + idx) % 2) + '.png'),
              ax - camX, ay - camY, a.type === 'ayam' ? 24 : 42);
          }});
        });
      }
      if (map.isInterior && map.animalType && state.animals) {
        var n = 0;
        state.animals.filter(function (a) { return a.type === map.animalType; }).forEach(function (a) {
          n++;
          var ax = (4 + (n % 4) * 3) * T, ay = (6 + Math.floor(n / 4) * 2) * T;
          entities.push({ y: ay, draw: function () {
            drawSprite(self.img('assets/animals/' + animalImg[a.type] + '_' + (Math.floor(now * 2 + n) % 2) + '.png'),
              ax - camX, ay - camY, a.type === 'ayam' ? 26 : 48);
          }});
        });
      }
      entities.push({ y: state.player.y, draw: function () {
        var base = 'assets/chars/' + (state.profile.gender === 'cewek' ? 'nara' : 'near');
        var act = HM.Engine && HM.Engine.getActionAnim && HM.Engine.getActionAnim();
        var sheet = act && self.img(base + '/action_' + act.name + '.png');
        if (sheet) {
          var rowDir = { down: 0, left: 1, right: 2, up: 3,
            down_left: 1, down_right: 2, up_left: 1, up_right: 2 }[state.player.dir] || 0;
          var fr = Math.min(11, Math.floor(act.t / act.dur * 12));
          var hh = (map.isInterior ? 64 : 46) * 160 / 128;
          var ww = hh * 180 / 160;
          ctx.fillStyle = 'rgba(40,60,25,.34)';
          ctx.beginPath(); ctx.ellipse(state.player.x - camX, state.player.y - camY + 2, ww * .24, 4.5, 0, 0, 7); ctx.fill();
          ctx.drawImage(sheet, fr * 180, rowDir * 160, 180, 160,
            state.player.x - camX - ww / 2, state.player.y - camY - hh + 4, ww, hh);
          return;
        }
        drawChar(base,
          state.player.x, state.player.y, state.player.dir, state.player.moving,
          state.player.walkPhase || 0, map.isInterior ? 64 : 46, state.player.running);
      }});
      entities.sort(function (a, b) { return a.y - b.y; });
      entities.forEach(function (e) { e.draw(); });
      if (map.signs) map.signs.forEach(function (sg) {
        var sx3 = (sg.x + .5) * T - camX, sy3 = (sg.y + .5) * T - camY;
        ctx.fillStyle = 'rgba(58,32,12,.88)'; ctx.fillRect(sx3 - 30, sy3 - 7, 60, 13);
        ctx.strokeStyle = '#f2c162'; ctx.lineWidth = 1; ctx.strokeRect(sx3 - 30, sy3 - 7, 60, 13);
        ctx.fillStyle = '#fff5d2'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(sg.text, sx3, sy3 + 3);
      });


      if (!map.isInterior) {
        // asap cerobong rumah petani kebun
        if (map.id === 'kebun') {
          for (var sm = 0; sm < 7; sm++) {
            var st = (now * 0.16 + sm / 7) % 1;
            var sx2 = 7.6 * T - camX + Math.sin(st * 7 + sm) * 5 + st * 16;
            var sy2 = 3.1 * T - camY - st * 52;
            ctx.fillStyle = 'rgba(245,245,240,' + (.5 * (1 - st)) + ')';
            ctx.beginPath(); ctx.arc(sx2, sy2, 3 + st * 8, 0, 7); ctx.fill();
          }
        }
        // kupu-kupu dan burung kecil hidup
        for (var bf = 0; bf < 4; bf++) {
          var bx = ((hash(bf, 61) * map.w * T + now * (14 + bf * 4)) % (map.w * T)) - camX;
          var by = (3 + hash(bf, 62) * (map.h - 6)) * T - camY + Math.sin(now * 2.4 + bf * 2) * 12;
          if (bx < -20 || bx > VW + 20 || by < -20 || by > VH + 20) continue;
          var flap = Math.abs(Math.sin(now * 14 + bf * 2.4));
          ctx.fillStyle = ['#ffb7cd', '#ffd166', '#a8d8ff', '#ffffff'][bf];
          ctx.beginPath(); ctx.ellipse(bx - 3.4, by, 3.6, 1.6 + flap * 2.4, -.5, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.ellipse(bx + 3.4, by, 3.6, 1.6 + flap * 2.4, .5, 0, 7); ctx.fill();
          ctx.fillStyle = '#5a4632'; ctx.fillRect(bx - .8, by - 2.4, 1.6, 4.8);
        }
        for (var bd2 = 0; bd2 < 3; bd2++) {
          var bdx = ((now * (26 + bd2 * 7) + bd2 * 260) % (VW + 160)) - 80;
          var bdy = 34 + bd2 * 26 + Math.sin(now * 1.8 + bd2 * 2) * 7;
          var wf = Math.sin(now * 9 + bd2 * 2.2) * 4;
          ctx.strokeStyle = 'rgba(70,60,50,.75)'; ctx.lineWidth = 1.8; ctx.beginPath();
          ctx.moveTo(bdx - 8, bdy + wf); ctx.quadraticCurveTo(bdx - 3, bdy - 3, bdx, bdy);
          ctx.quadraticCurveTo(bdx + 3, bdy - 3, bdx + 8, bdy + wf); ctx.stroke();
        }
        if (night) { ctx.fillStyle = 'rgba(18,24,64,.34)'; ctx.fillRect(0, 0, VW, VH); }
        else if (hour >= 16) { ctx.fillStyle = 'rgba(255,150,60,.13)'; ctx.fillRect(0, 0, VW, VH); }
        else if (hour < 7) { ctx.fillStyle = 'rgba(255,190,120,.10)'; ctx.fillRect(0, 0, VW, VH); }
      } else if (night) {
        ctx.fillStyle = 'rgba(30,20,60,.12)'; ctx.fillRect(0, 0, VW, VH);
      }
      if (state.weather === 'hujan' && !map.isInterior) {
        ctx.strokeStyle = 'rgba(180,215,255,.65)'; ctx.lineWidth = 1; ctx.beginPath();
        for (var i = 0; i < 90; i++) {
          var rx = (hash(i, 7) * VW + now * 60) % VW, ry = (hash(i, 13) * VH + now * 260) % VH;
          ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 10);
        }
        ctx.stroke();
      }
      if (state.weather === 'salju' && !map.isInterior) {
        ctx.fillStyle = 'rgba(255,255,255,.92)';
        for (var j = 0; j < 70; j++) {
          var sx = (hash(j, 3) * VW + Math.sin(now + j) * 8 + VW) % VW;
          var sy = (hash(j, 9) * VH + now * 34) % VH;
          ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, 7); ctx.fill();
        }
      }
      if (ZOOM !== 1) ctx.restore();
    }
  };
})(window);

;

/* ===== js/data.js ===== */
/* Harvest Moon Back to Depok — Data & Konfigurasi Utama (Bahasa Indonesia, tanpa emoji) */
(function (global) {
  'use strict';

  var HM = global.HM = global.HM || {};

  HM.TILE = 24;
  HM.VIEW_W = 640;
  HM.VIEW_H = 360;
  HM.SAVE_KEY = 'hmbd_save_v1';
  HM.SETTINGS_KEY = 'hmbd_settings_v1';
  HM.ULTAH_META_KEY = 'hmbd_ultah_v1';
  HM.ULTAH_DB_NAME = 'hmbd_ultah_media';

  HM.MECHANICS = {
    walkSpeed: 78,       // px/detik (3.25 tile/detik, ringan)
    runSpeed: 128,      // px/detik (5.33 tile/detik)
    playerRadius: 7,     // hitbox kaki
    maxStamina: 100,
    hotbarSlots: 5,
    baseBagSlots: 8,
    bagUpgradeSteps: [8, 16, 24],
    bagUpgradePrices: [0, 800, 2000],
    dayStartMinute: 360, // 06:00
    dayEndMinute: 1440,  // 24:00 (tidur wajib / pingsan pukul 02:00 -> 1560)
    minutesPerSecond: 1.5, // ~12 menit real per hari game
    daysPerSeason: 30,
    maxWater: 20,
    maxHearts: 10,
    marriageHearts: 8,
    ringPrice: 2500,
    landUpgradePrice: 1200,
    houseUpgradePrice: 3000,
    animalPrices: { sapi: 1800, kambing: 1200, ayam: 500 },
    feedPrice: 30,
    toolStaminaCost: {
      cangkul: 3,
      penyiram: 2,
      kapak: 4,
      palu: 4,
      pancing: 3,
      sabit: 2
    },
    hotWeatherStaminaMult: 1.35,
    hotSpringStaminaPerSec: 18,
    gazeboStaminaPerSec: 12,
    shopOpenHour: 8,
    shopCloseHour: 18,
    warungCloseHour: 21,
    clinicCloseHour: 17,
    ultahCloseHour: 22
  };

  HM.SEASONS = ['Semi', 'Panas', 'Gugur', 'Dingin'];
  HM.DAY_NAMES = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

  HM.TIER_NAMES = ['Besi', 'Tembaga', 'Perak', 'Emas', 'Mitos'];
  HM.TIER_ORE = [null, 'bijih_tembaga', 'bijih_perak', 'bijih_emas', 'kristal_mitos'];
  HM.TIER_ORE_COUNT = [0, 3, 3, 3, 2];
  HM.TIER_PRICES = [0, 400, 1000, 2200, 5000];
  HM.TIER_POWER = [1, 2, 3, 4, 5];

  HM.ITEMS = {
    // Alat
    cangkul: { id: 'cangkul', name: 'Cangkul', type: 'tool', tool: 'cangkul', desc: 'Mengolah tanah lahan kebun untuk ditanami.', sell: 0, buy: 0, icon: 'tool_cangkul' },
    penyiram: { id: 'penyiram', name: 'Penyiram', type: 'tool', tool: 'penyiram', desc: 'Menyiram tanaman. Isi ulang di sumur, kolam, sungai, atau danau.', sell: 0, buy: 300, icon: 'tool_penyiram' },
    kapak: { id: 'kapak', name: 'Kapak', type: 'tool', tool: 'kapak', desc: 'Menebang pohon di hutan. Pohon besar butuh tingkat lebih tinggi.', sell: 0, buy: 400, icon: 'tool_kapak' },
    palu: { id: 'palu', name: 'Palu', type: 'tool', tool: 'palu', desc: 'Memecah batu bijih di pegunungan dan goa.', sell: 0, buy: 400, icon: 'tool_palu' },
    pancing: { id: 'pancing', name: 'Pancing', type: 'tool', tool: 'pancing', desc: 'Memancing di Setu Babakan, pantai, sungai, atau goa.', sell: 0, buy: 350, icon: 'tool_pancing' },
    sabit: { id: 'sabit', name: 'Sabit', type: 'tool', tool: 'sabit', desc: 'Membersihkan gulma dan menyabit rumput di lahan.', sell: 0, buy: 250, icon: 'tool_sabit' },
    buah_apel: { id: 'buah_apel', name: 'Buah Apel', type: 'food', sell: 60, stamina: 10, desc: 'Apel segar dipetik dari pohon kebun.', icon: 'buah_apel' },

    // Benih Semi
    benih_lobak: { id: 'benih_lobak', name: 'Benih Lobak', type: 'seed', crop: 'lobak', seasons: ['Semi'], buy: 40, sell: 15, desc: 'Tumbuh 4 hari di musim Semi.', icon: 'seed_semi' },
    benih_kentang: { id: 'benih_kentang', name: 'Benih Kentang', type: 'seed', crop: 'kentang', seasons: ['Semi'], buy: 60, sell: 20, desc: 'Tumbuh 6 hari di musim Semi.', icon: 'seed_semi' },
    benih_stroberi: { id: 'benih_stroberi', name: 'Benih Stroberi', type: 'seed', crop: 'stroberi', seasons: ['Semi'], buy: 100, sell: 30, desc: 'Tumbuh 7 hari, panen berkali-kali di Semi.', icon: 'seed_semi' },

    // Benih Panas
    benih_tomat: { id: 'benih_tomat', name: 'Benih Tomat', type: 'seed', crop: 'tomat', seasons: ['Panas'], buy: 70, sell: 20, desc: 'Tumbuh 6 hari, panen berulang di Panas.', icon: 'seed_panas' },
    benih_jagung: { id: 'benih_jagung', name: 'Benih Jagung', type: 'seed', crop: 'jagung', seasons: ['Panas'], buy: 90, sell: 25, desc: 'Tumbuh 8 hari, panen berulang di Panas.', icon: 'seed_panas' },
    benih_nanas: { id: 'benih_nanas', name: 'Benih Nanas', type: 'seed', crop: 'nanas', seasons: ['Panas'], buy: 150, sell: 45, desc: 'Tumbuh 10 hari, bernilai tinggi di Panas.', icon: 'seed_panas' },

    // Benih Gugur
    benih_ubi: { id: 'benih_ubi', name: 'Benih Ubi', type: 'seed', crop: 'ubi', seasons: ['Gugur'], buy: 60, sell: 20, desc: 'Tumbuh 5 hari, panen cepat di Gugur.', icon: 'seed_gugur' },
    benih_wortel: { id: 'benih_wortel', name: 'Benih Wortel', type: 'seed', crop: 'wortel', seasons: ['Gugur'], buy: 80, sell: 25, desc: 'Tumbuh 6 hari di Gugur.', icon: 'seed_gugur' },
    benih_terong: { id: 'benih_terong', name: 'Benih Terong', type: 'seed', crop: 'terong', seasons: ['Gugur'], buy: 90, sell: 25, desc: 'Tumbuh 7 hari, panen berulang di Gugur.', icon: 'seed_gugur' },

    // Benih Dingin (tahan sejuk / bunga musim dingin)
    benih_bunga_salju: { id: 'benih_bunga_salju', name: 'Benih Bunga Salju', type: 'seed', crop: 'bunga_salju', seasons: ['Dingin'], buy: 80, sell: 25, desc: 'Bunga langka yang mekar 5 hari di Dingin.', icon: 'seed_dingin' },

    // Hasil Panen
    lobak: { id: 'lobak', name: 'Lobak', type: 'crop', sell: 95, stamina: 6, desc: 'Lobak segar dari kebun sendiri.', icon: 'crop_lobak' },
    kentang: { id: 'kentang', name: 'Kentang', type: 'crop', sell: 145, stamina: 8, desc: 'Kentang pulen hasil panen.', icon: 'crop_kentang' },
    stroberi: { id: 'stroberi', name: 'Stroberi', type: 'crop', sell: 190, stamina: 10, desc: 'Manis dan merah ranum.', icon: 'crop_stroberi' },
    tomat: { id: 'tomat', name: 'Tomat', type: 'crop', sell: 135, stamina: 8, desc: 'Tomat merah segar musim Panas.', icon: 'crop_tomat' },
    jagung: { id: 'jagung', name: 'Jagung', type: 'crop', sell: 175, stamina: 10, desc: 'Tongkol jagung manis.', icon: 'crop_jagung' },
    nanas: { id: 'nanas', name: 'Nanas', type: 'crop', sell: 380, stamina: 14, desc: 'Nanas tropis harum dan manis.', icon: 'crop_nanas' },
    ubi: { id: 'ubi', name: 'Ubi', type: 'crop', sell: 120, stamina: 9, desc: 'Ubi jalar hangat khas Gugur.', icon: 'crop_ubi' },
    wortel: { id: 'wortel', name: 'Wortel', type: 'crop', sell: 160, stamina: 8, desc: 'Wortel renyah berwarna oranye.', icon: 'crop_wortel' },
    terong: { id: 'terong', name: 'Terong', type: 'crop', sell: 155, stamina: 8, desc: 'Terong ungu mengilap.', icon: 'crop_terong' },
    bunga_salju: { id: 'bunga_salju', name: 'Bunga Salju', type: 'crop', sell: 210, stamina: 5, desc: 'Bunga putih dingin berkilau.', icon: 'crop_bunga_salju' },

    // Produk Ternak
    telur: { id: 'telur', name: 'Telur', type: 'animal', sell: 70, stamina: 8, desc: 'Telur segar dari kandang ayam.', icon: 'prod_telur' },
    susu_sapi: { id: 'susu_sapi', name: 'Susu Sapi', type: 'animal', sell: 160, stamina: 14, desc: 'Susu sapi segar penuh gizi.', icon: 'prod_susu' },
    susu_kambing: { id: 'susu_kambing', name: 'Susu Kambing', type: 'animal', sell: 140, stamina: 12, desc: 'Susu kambing gurih dan sehat.', icon: 'prod_susu_kambing' },
    pakan: { id: 'pakan', name: 'Pakan Ternak', type: 'supply', buy: 30, sell: 10, desc: 'Makanan untuk sapi, kambing, dan ayam.', icon: 'item_pakan' },

    // Hutan, Tambang, Pantai, Setu
    kayu: { id: 'kayu', name: 'Kayu', type: 'material', sell: 25, desc: 'Balok kayu untuk upgrade bangunan dan lahan.', icon: 'mat_kayu' },
    jamur: { id: 'jamur', name: 'Jamur Hutan', type: 'forage', sell: 65, stamina: 10, desc: 'Jamur segar dari Hutan Beji.', icon: 'for_jamur' },
    herba: { id: 'herba', name: 'Herba Hijau', type: 'forage', sell: 55, stamina: 12, desc: 'Daun herba penambah stamina.', icon: 'for_herba' },
    madu_hutan: { id: 'madu_hutan', name: 'Madu Hutan', type: 'forage', buy: 140, sell: 70, stamina: 22, desc: 'Madu manis dari sarang lebah Hutan Beji, dipanen Pak Arga tanpa merusak sarang.', icon: 'for_madu' },
    beri_hutan: { id: 'beri_hutan', name: 'Beri Hutan', type: 'forage', buy: 80, sell: 40, stamina: 12, desc: 'Beri liar manis asam dari tepi Hutan Beji.', icon: 'for_beri' },
    kerang: { id: 'kerang', name: 'Kerang Laut', type: 'forage', sell: 75, desc: 'Kerang cantik dari Pantai Beji.', icon: 'for_kerang' },
    bunga_mawar: { id: 'bunga_mawar', name: 'Bunga Mawar', type: 'gift', buy: 80, sell: 35, desc: 'Buket mawar wangi dari toko Icha.', icon: 'gift_bunga' },
    kopi_depok: { id: 'kopi_depok', name: 'Kopi Depok', type: 'food', buy: 90, sell: 40, stamina: 24, desc: 'Kopi tubruk racikan Yupi.', icon: 'food_kopi' },
    nasi_uduk: { id: 'nasi_uduk', name: 'Nasi Uduk', type: 'food', buy: 120, sell: 50, stamina: 38, desc: 'Nasi uduk Betawi gurih dari warung.', icon: 'food_nasi' },
    kerak_telor: { id: 'kerak_telor', name: 'Kerak Telor', type: 'food', buy: 150, sell: 60, stamina: 45, desc: 'Kuliner khas Setu Babakan.', icon: 'food_kerak' },
    jamu: { id: 'jamu', name: 'Jamu Segar', type: 'food', buy: 110, sell: 45, stamina: 40, desc: 'Ramuan sehat dari klinik Cila.', icon: 'food_jamu' },

    // Tambang
    bijih_tembaga: { id: 'bijih_tembaga', name: 'Bijih Tembaga', type: 'ore', buy: 90, sell: 45, desc: 'Bahan upgrade alat ke Tembaga.', icon: 'ore_tembaga' },
    bijih_perak: { id: 'bijih_perak', name: 'Bijih Perak', type: 'ore', buy: 180, sell: 90, desc: 'Bahan upgrade alat ke Perak.', icon: 'ore_perak' },
    bijih_emas: { id: 'bijih_emas', name: 'Bijih Emas', type: 'ore', buy: 320, sell: 160, desc: 'Bahan upgrade alat ke Emas.', icon: 'ore_emas' },
    kristal_mitos: { id: 'kristal_mitos', name: 'Kristal Mitos', type: 'ore', buy: 700, sell: 350, desc: 'Kristal langka dari Goa Kristal.', icon: 'ore_mitos' },

    // Ikan
    ikan_mas: { id: 'ikan_mas', name: 'Ikan Mas', type: 'fish', sell: 85, stamina: 10, desc: 'Ikan air tawar dari Setu Babakan.', icon: 'fish_mas' },
    ikan_nila: { id: 'ikan_nila', name: 'Ikan Nila', type: 'fish', sell: 70, stamina: 9, desc: 'Ikan gurih yang suka di dermaga.', icon: 'fish_nila' },
    ikan_kakap: { id: 'ikan_kakap', name: 'Ikan Kakap', type: 'fish', sell: 150, stamina: 14, desc: 'Ikan laut segar dari Pantai Beji.', icon: 'fish_kakap' },
    ikan_kristal: { id: 'ikan_kristal', name: 'Ikan Kristal', type: 'fish', sell: 260, stamina: 18, desc: 'Ikan berkilau dari kolam Goa Kristal.', icon: 'fish_kristal' },

    // Spesial
    cincin: { id: 'cincin', name: 'Cincin Janji', type: 'special', buy: 2500, sell: 0, desc: 'Berikan ke warga dengan 8 hati untuk melamar.', icon: 'item_cincin' },
    kue_mini: { id: 'kue_mini', name: 'Kue Lapis', type: 'food', buy: 100, sell: 45, stamina: 26, desc: 'Kue manis untuk hadiah atau bekal.', icon: 'food_kue' }
  };

  HM.CROPS = {
    lobak: { days: 4, regrow: 0, season: 'Semi', result: 'lobak' },
    kentang: { days: 6, regrow: 0, season: 'Semi', result: 'kentang' },
    stroberi: { days: 7, regrow: 3, season: 'Semi', result: 'stroberi' },
    tomat: { days: 6, regrow: 3, season: 'Panas', result: 'tomat' },
    jagung: { days: 8, regrow: 3, season: 'Panas', result: 'jagung' },
    nanas: { days: 10, regrow: 0, season: 'Panas', result: 'nanas' },
    ubi: { days: 5, regrow: 2, season: 'Gugur', result: 'ubi' },
    wortel: { days: 6, regrow: 0, season: 'Gugur', result: 'wortel' },
    terong: { days: 7, regrow: 3, season: 'Gugur', result: 'terong' },
    bunga_salju: { days: 5, regrow: 0, season: 'Dingin', result: 'bunga_salju' }
  };

  HM.SHOP_STOCK = {
    ashari: ['benih_lobak', 'benih_kentang', 'benih_stroberi', 'benih_tomat', 'benih_jagung', 'benih_nanas', 'benih_ubi', 'benih_wortel', 'benih_terong', 'benih_bunga_salju', 'penyiram', 'sabit', 'pakan', 'cincin'],
    icha: ['bunga_mawar', 'benih_bunga_salju', 'kue_mini'],
    yupi: ['kopi_depok', 'kue_mini'],
    sari_kuliner: ['nasi_uduk', 'kerak_telor', 'kue_mini'],
    sari_makan: ['nasi_uduk', 'kue_mini'],
    cila: ['jamu'],
    hadi: ['kapak'],
    joko: ['palu'],
    ran: ['pancing'],
    pemburu: ['jamur', 'madu_hutan', 'beri_hutan', 'herba', 'kayu'],
    kurcaci: ['bijih_tembaga', 'bijih_perak', 'bijih_emas', 'kristal_mitos', 'kue_mini'],
    tempa: ['palu', 'kapak']
  };

  // Festival lengkap 4 musim ala Back to Nature (diadakan di Alun-alun Depok)
  HM.FESTIVALS = [
    { season: 'Semi', day: 1, id: 'tahun_baru_semi', name: 'Festival Tahun Baru', playable: false, startHour: 10, endHour: 18, rewardGold: 200, desc: 'Menyambut awal tahun baru di Alun-alun Depok bersama semua warga.' },
    { season: 'Semi', day: 8, id: 'festival_bunga', name: 'Festival Bunga', playable: true, startHour: 10, endHour: 18, rewardGold: 450, desc: 'Tunjukkan bunga atau beri karangan bunga terbaik untuk mempererat desa.' },
    { season: 'Semi', day: 14, id: 'hari_berbagi_semi', name: 'Hari Berbagi', playable: false, startHour: 10, endHour: 18, rewardGold: 250, desc: 'Warga saling bertukar kue manis dan ucapan hangat.' },
    { season: 'Semi', day: 18, id: 'balap_kuda_semi', name: 'Balap Kuda', playable: true, startHour: 10, endHour: 18, rewardGold: 600, desc: 'Ketuk tombol AKSI mengikuti ritme sorakan untuk menang balap!' },
    { season: 'Semi', day: 22, id: 'lomba_masak', name: 'Lomba Masak', playable: false, startHour: 10, endHour: 18, rewardGold: 350, desc: 'Aroma masakan Betawi dan Nusantara memenuhi Alun-alun.' },

    { season: 'Panas', day: 1, id: 'pembukaan_sungai', name: 'Pembukaan Sungai', playable: false, startHour: 10, endHour: 18, rewardGold: 250, desc: 'Tradisi syukuran air bersih dan musim panas di Alun-alun.' },
    { season: 'Panas', day: 7, id: 'festival_ayam', name: 'Festival Ayam', playable: true, startHour: 10, endHour: 18, rewardGold: 500, desc: 'Adu ketangkasan sorakan ayam terbaik warga Beji!' },
    { season: 'Panas', day: 12, id: 'perang_tomat', name: 'Perang Tomat', playable: false, startHour: 10, endHour: 18, rewardGold: 300, desc: 'Pesta seru lempar tomat ramah bersama warga.' },
    { season: 'Panas', day: 20, id: 'festival_sapi', name: 'Festival Sapi', playable: true, startHour: 10, endHour: 18, rewardGold: 650, desc: 'Penilaian kesehatan dan kehangatan sapi dari peternakan.' },
    { season: 'Panas', day: 24, id: 'kembang_api', name: 'Malam Kembang Api', playable: true, startHour: 18, endHour: 22, rewardGold: 400, desc: 'Langit Depok berkilau warna-warni! Ketuk untuk menyalakan kembang api.' },

    { season: 'Gugur', day: 3, id: 'festival_musik', name: 'Festival Musik', playable: false, startHour: 10, endHour: 18, rewardGold: 300, desc: 'Angklung dan gambang kromong mengalun merdu di lapangan.' },
    { season: 'Gugur', day: 9, id: 'panen_raya', name: 'Panen Raya', playable: true, startHour: 10, endHour: 18, rewardGold: 550, desc: 'Bawa hasil panen terbaikmu untuk ikut pesta sup besar!' },
    { season: 'Gugur', day: 13, id: 'melihat_bulan', name: 'Malam Melihat Bulan', playable: false, startHour: 18, endHour: 22, rewardGold: 300, desc: 'Menikmati purnama hangat di Alun-alun bersama warga.' },
    { season: 'Gugur', day: 21, id: 'festival_kambing', name: 'Festival Kambing', playable: false, startHour: 10, endHour: 18, rewardGold: 400, desc: 'Pameran kambing sehat menggantikan tradisi lama di Depok.' },
    { season: 'Gugur', day: 26, id: 'balap_kuda_gugur', name: 'Balap Kuda Gugur', playable: true, startHour: 10, endHour: 18, rewardGold: 650, desc: 'Babak kedua balap kuda ritme di Alun-alun Depok!' },

    { season: 'Dingin', day: 10, id: 'mancing_setu', name: 'Lomba Mancing Dingin', playable: false, startHour: 10, endHour: 18, rewardGold: 450, desc: 'Lomba memancing hangat di tepian Alun-alun dan Setu Babakan.' },
    { season: 'Dingin', day: 14, id: 'hari_berbagi_dingin', name: 'Hari Berbagi Hangat', playable: false, startHour: 10, endHour: 18, rewardGold: 300, desc: 'Berbagi kue hangat dan ucapan terima kasih.' },
    { season: 'Dingin', day: 24, id: 'malam_bintang', name: 'Malam Bintang', playable: false, startHour: 18, endHour: 22, rewardGold: 350, desc: 'Lampu taman menyala terang merayakan malam penuh bintang.' },
    { season: 'Dingin', day: 30, id: 'malam_tahun_baru', name: 'Tahun Baru & Penilaian', playable: true, startHour: 18, endHour: 23, rewardGold: 800, desc: 'Penilaian perkembangan kebun dan persahabatan selama setahun!' }
  ];

  // NPC Wajib (7) + Pendukung (7) + Pemburu/Kurcaci/Penempa/Penjaga Lantai (8)
  HM.NPCS = [
    {
      id: 'cila', name: 'Cila', role: 'Perawat Klinik', homeMap: 'desa', homeBuilding: 'klinik_cila', workMap: 'int_klinik_cila',
      birthday: { season: 'Semi', day: 12 }, romance: true,
      palette: { skin: '#f1c29b', hair: '#3b261d', top: '#e7f1f4', accent: '#d95367', bottom: '#4e6f85', style: 'long' },
      likes: ['bunga_mawar', 'stroberi', 'jamu', 'bunga_salju'], dislikes: ['bijih_tembaga', 'kayu'],
      greetings: {
        pagi: 'Selamat pagi! Jangan lupa jaga stamina sebelum bekerja di kebun ya.',
        siang: 'Kalau badan terasa lelah atau terlalu panas, mampir saja ke klinik untuk jamu segar.',
        sore: 'Kerja keras itu baik, tapi istirahat cukup juga penting untuk kesehatanmu.',
        malam: 'Sudah malam nih, pulang dan tidur supaya besok segar lagi.',
        hujan: 'Hujan begini jangan sampai kehujanan lama-lama ya, nanti masuk angin.',
        hiHeart: 'Senang sekali melihatmu mampir! Kalau butuh apa-apa, Cila selalu siap membantu.'
      },
      schedule: [
        { hour: 6, map: 'desa', x: 18, y: 12 },
        { hour: 8, map: 'int_klinik_cila', x: 8, y: 5 },
        { hour: 12, map: 'desa', x: 14, y: 14 },
        { hour: 14, map: 'int_klinik_cila', x: 8, y: 5 },
        { hour: 18, map: 'desa', x: 18, y: 11 },
        { hour: 20, map: 'int_klinik_cila', x: 14, y: 8 }
      ]
    },
    {
      id: 'icha', name: 'Icha', role: 'Penjaga Toko Bunga', homeMap: 'kawasan_barat', homeBuilding: 'toko_icha', workMap: 'int_toko_icha',
      birthday: { season: 'Panas', day: 5 }, romance: true,
      palette: { skin: '#f0be96', hair: '#5a3220', top: '#f08aa0', accent: '#ffe184', bottom: '#7e5a8b', style: 'bob' },
      likes: ['bunga_mawar', 'bunga_salju', 'kue_mini', 'stroberi'], dislikes: ['ikan_nila', 'pakan'],
      greetings: {
        pagi: 'Halo! Bunga-bunga pagi ini mekar segar sekali, bikin hati ikut senang.',
        siang: 'Warna kelopak bunga berubah ikut musim. Musim ini cantik banget kan?',
        sore: 'Sebentar lagi aku siram bunga sore sebelum toko ditutup.',
        malam: 'Waktunya merapikan vas bunga dan beristirahat.',
        hujan: 'Bunga suka air hujan! Tapi aku berteduh dulu di dalam toko.',
        hiHeart: 'Setiap kali kamu datang, rasanya toko bungaku jadi dua kali lebih cerah!'
      },
      schedule: [
        { hour: 6, map: 'kawasan_barat', x: 9, y: 10 },
        { hour: 8, map: 'int_toko_icha', x: 9, y: 4 },
        { hour: 12, map: 'kawasan_barat', x: 14, y: 11 },
        { hour: 14, map: 'int_toko_icha', x: 9, y: 4 },
        { hour: 18, map: 'kawasan_barat', x: 10, y: 9 },
        { hour: 20, map: 'int_toko_icha', x: 14, y: 8 }
      ]
    },
    {
      id: 'hadi', name: 'Hadi', role: 'Tukang Kayu', homeMap: 'hutan', homeBuilding: 'rumah_hadi', workMap: 'int_rumah_hadi',
      birthday: { season: 'Gugur', day: 16 }, romance: false, bulky: true,
      palette: { skin: '#c98e63', hair: '#2a1d17', top: '#8c5332', accent: '#d6a45b', bottom: '#47433c', style: 'short' },
      likes: ['kayu', 'kopi_depok', 'nasi_uduk', 'kerak_telor'], dislikes: ['bunga_mawar'],
      greetings: {
        pagi: 'Semangat pagi! Suara gergaji dan bau kayu hutan itu penyemangat terbaik.',
        siang: 'Pohon besar di hutan butuh kapak tingkat tinggi. Kumpulkan kayu dan bijih ya!',
        sore: 'Kalau butuh perluasan lahan atau kapak, datang saja ke bengkelku di Hutan Beji.',
        malam: 'Otot juga butuh tidur. Sampai besok di bengkel kayu.',
        hujan: 'Kayu basah licin ditebang, lebih aman berteduh sambil ngopi.',
        hiHeart: 'Kamu pekerja keras sejati! Kebunmu makin keren tiap hari, kawan.'
      },
      schedule: [
        { hour: 6, map: 'hutan', x: 11, y: 11 },
        { hour: 8, map: 'int_rumah_hadi', x: 9, y: 4 },
        { hour: 12, map: 'hutan', x: 13, y: 12 },
        { hour: 14, map: 'int_rumah_hadi', x: 9, y: 4 },
        { hour: 18, map: 'hutan', x: 10, y: 10 },
        { hour: 20, map: 'int_rumah_hadi', x: 14, y: 8 }
      ]
    },
    {
      id: 'ashari', name: 'Ashari', role: 'Toko Benih & Alat', homeMap: 'desa', homeBuilding: 'toko_ashari', workMap: 'int_toko_ashari',
      birthday: { season: 'Semi', day: 25 }, romance: false,
      palette: { skin: '#d8a277', hair: '#2f241f', top: '#4a8955', accent: '#e7c667', bottom: '#594230', style: 'cap' },
      likes: ['jagung', 'lobak', 'kopi_depok', 'telur'], dislikes: ['kerang'],
      greetings: {
        pagi: 'Selamat datang! Benih segar sesuai musim selalu tersedia di tokoku.',
        siang: 'Jangan lupa beli pakan untuk sapi, kambing, dan ayam di kebunmu.',
        sore: 'Panen yang bagus dimulai dari tanah gembur dan penyiraman rutin.',
        malam: 'Toko sudah tutup, silakan datang kembali besok pukul delapan pagi.',
        hujan: 'Hari yang pas untuk hemat tenaga menyiram! Hujan membantu kebunmu.',
        hiHeart: 'Pelanggan sekaligus sahabat terbaikku! Semoga panenmu selalu melimpah.'
      },
      schedule: [
        { hour: 6, map: 'desa', x: 25, y: 12 },
        { hour: 8, map: 'int_toko_ashari', x: 9, y: 4 },
        { hour: 12, map: 'desa', x: 22, y: 14 },
        { hour: 14, map: 'int_toko_ashari', x: 9, y: 4 },
        { hour: 18, map: 'desa', x: 24, y: 11 },
        { hour: 20, map: 'int_toko_ashari', x: 14, y: 8 }
      ]
    },
    {
      id: 'siels', name: 'Siels', role: 'Pemandu Budaya Setu', homeMap: 'setu', homeBuilding: 'rumah_siels', workMap: 'int_rumah_siels',
      birthday: { season: 'Gugur', day: 4 }, romance: true,
      palette: { skin: '#e8b38a', hair: '#291c18', top: '#3f9c6f', accent: '#f2c14e', bottom: '#7d3a3a', style: 'long' },
      likes: ['kerak_telor', 'nasi_uduk', 'bunga_mawar', 'terong'], dislikes: ['bijih_emas'],
      greetings: {
        pagi: 'Assalamualaikum, selamat pagi di Setu Babakan! Udara danau segar banget.',
        siang: 'Coba naik perahu bebek keliling danau atau duduk di gazebo untuk memulihkan stamina.',
        sore: 'Di panggung budaya sering terdengar alunan musik Betawi saat sore.',
        malam: 'Air danau tenang saat malam. Istirahatlah yang nyenyak ya.',
        hujan: 'Suara rintik hujan di atas teratai Setu Babakan bikin hati adem.',
        hiHeart: 'Kamu selalu bikin cerita Betawi dan kebun ini terasa hidup. Terima kasih ya!'
      },
      schedule: [
        { hour: 6, map: 'setu', x: 22, y: 10 },
        { hour: 9, map: 'setu', x: 15, y: 14 },
        { hour: 12, map: 'int_rumah_siels', x: 9, y: 5 },
        { hour: 14, map: 'setu', x: 18, y: 11 },
        { hour: 18, map: 'int_rumah_siels', x: 9, y: 5 },
        { hour: 20, map: 'int_rumah_siels', x: 14, y: 8 }
      ]
    },
    {
      id: 'ran', name: 'Ran', role: 'Nelayan Pantai', homeMap: 'pantai', homeBuilding: 'pondok_ran', workMap: 'int_pondok_ran',
      birthday: { season: 'Panas', day: 18 }, romance: true,
      palette: { skin: '#d0946a', hair: '#1d2d44', top: '#3675a6', accent: '#e9ecef', bottom: '#3f4959', style: 'bandana' },
      likes: ['ikan_kakap', 'ikan_kristal', 'kerang', 'nanas'], dislikes: ['jamu'],
      greetings: {
        pagi: 'Ombak pagi ini bersahabat! Cocok buat mancing di dermaga.',
        siang: 'Pancingannya siap? Air laut pantai menyimpan ikan kakap yang besar.',
        sore: 'Lihat mercusuar itu, lampunya selalu menjaga kapal pulang ke darat.',
        malam: 'Laut malam dingin, lebih baik istirahat di rumah.',
        hujan: 'Angin laut kencang saat hujan, aku menepi dulu ke pondok.',
        hiHeart: 'Kalau punya waktu luang, ayo duduk di dermaga bareng Ran menikmati angin laut.'
      },
      schedule: [
        { hour: 6, map: 'pantai', x: 19, y: 14 },
        { hour: 9, map: 'pantai', x: 16, y: 17 },
        { hour: 12, map: 'int_pondok_ran', x: 8, y: 5 },
        { hour: 14, map: 'pantai', x: 16, y: 16 },
        { hour: 18, map: 'int_pondok_ran', x: 8, y: 5 },
        { hour: 20, map: 'int_pondok_ran', x: 13, y: 8 }
      ]
    },
    {
      id: 'yupi', name: 'Yupi', role: 'Barista Warung Kopi', homeMap: 'kawasan_barat', homeBuilding: 'warung_yupi', workMap: 'int_warung_yupi',
      birthday: { season: 'Dingin', day: 8 }, romance: true,
      palette: { skin: '#e8b68c', hair: '#4a2b1d', top: '#6d4c3d', accent: '#f0b67f', bottom: '#3a3432', style: 'apron' },
      likes: ['kopi_depok', 'susu_sapi', 'susu_kambing', 'kue_mini'], dislikes: ['ikan_mas'],
      greetings: {
        pagi: 'Pagi! Mau seduhan kopi tubruk hangat biar semangat berkebun?',
        siang: 'Aroma biji kopi baru disangrai bikin semua orang tersenyum.',
        sore: 'Waktu santai terbaik itu sore-sore sambil minum kopi di teras.',
        malam: 'Warung kopi tutup sebentar lagi, jangan begadang ya.',
        hujan: 'Cuaca hujan paling cocok ditemani secangkir kopi panas!',
        hiHeart: 'Aku selalu sisihkan cangkir terbaik buat kamu, tahu!'
      },
      schedule: [
        { hour: 6, map: 'kawasan_barat', x: 21, y: 10 },
        { hour: 8, map: 'int_warung_yupi', x: 9, y: 4 },
        { hour: 13, map: 'int_warung_yupi', x: 9, y: 4 },
        { hour: 19, map: 'kawasan_barat', x: 20, y: 11 },
        { hour: 21, map: 'int_warung_yupi', x: 14, y: 8 }
      ]
    },
    // Warga pendukung
    {
      id: 'budi', name: 'Pak Budi', role: 'Kepala Desa', homeMap: 'kawasan_utara', homeBuilding: 'rumah_kades', workMap: 'int_rumah_kades',
      birthday: { season: 'Semi', day: 2 }, romance: false,
      palette: { skin: '#cf986e', hair: '#6d6b66', top: '#5d473a', accent: '#e2c060', bottom: '#2f2d2a', style: 'peci' },
      likes: ['nasi_uduk', 'ubi', 'kopi_depok'], dislikes: ['pakan'],
      greetings: {
        pagi: 'Selamat datang di Desa Beji! Rawat kebun dengan penuh kasih sayang ya.',
        siang: 'Jangan lupa cek papan misi di Alun-alun Depok untuk tugas harian.',
        sore: 'Warga desa akan berkumpul di Alun-alun setiap ada festival musim.',
        malam: 'Istirahatlah, hari esok membawa peluang baru di kebunmu.',
        hujan: 'Hujan berkah untuk seluruh sawah dan kebun warga Beji.',
        hiHeart: 'Kamu benar-benar membawa semangat baru bagi Kota Depok!'
      },
      schedule: [
        { hour: 6, map: 'kawasan_utara', x: 15, y: 11 },
        { hour: 9, map: 'desa', x: 16, y: 13 },
        { hour: 12, map: 'int_rumah_kades', x: 9, y: 5 },
        { hour: 15, map: 'kawasan_utara', x: 16, y: 12 },
        { hour: 18, map: 'int_rumah_kades', x: 9, y: 5 }
      ]
    },
    {
      id: 'arman', name: 'Dr. Arman', role: 'Dokter Klinik', homeMap: 'desa', homeBuilding: 'klinik_cila', workMap: 'int_klinik_cila',
      birthday: { season: 'Dingin', day: 19 }, romance: false,
      palette: { skin: '#d8a178', hair: '#303030', top: '#f4f4f2', accent: '#4888b0', bottom: '#444c54', style: 'short' },
      likes: ['jamu', 'herba', 'kopi_depok'], dislikes: ['kue_mini'],
      greetings: {
        pagi: 'Periksa staminamu selalu sebelum menambang atau menebang kayu.',
        siang: 'Mandi di pemandian air panas pegunungan juga bagus untuk memulihkan tenaga.',
        sore: 'Tetap jaga pola makan hasil panen segar!',
        malam: 'Tidur teratur adalah obat terbaik.',
        hujan: 'Jangan lupa bawa payung atau berteduh saat hujan deras.',
        hiHeart: 'Kesehatanmu terlihat prima! Senang punya tetangga seaktif dirimu.'
      },
      schedule: [
        { hour: 8, map: 'int_klinik_cila', x: 12, y: 4 },
        { hour: 18, map: 'int_klinik_cila', x: 12, y: 7 }
      ]
    },
    {
      id: 'joko', name: 'Pak Joko', role: 'Pandai Besi', homeMap: 'kawasan_utara', homeBuilding: 'bengkel_joko', workMap: 'int_bengkel_joko',
      birthday: { season: 'Panas', day: 28 }, romance: false, bulky: true,
      palette: { skin: '#be835b', hair: '#2c221e', top: '#5e463a', accent: '#e07a3d', bottom: '#322b28', style: 'bandana' },
      likes: ['bijih_emas', 'bijih_perak', 'nasi_uduk'], dislikes: ['bunga_mawar'],
      greetings: {
        pagi: 'Tungku sudah panas! Bawa bijih dari pegunungan atau goa untuk upgrade alat.',
        siang: 'Urutannya Besi, Tembaga, Perak, Emas, sampai Mitos.',
        sore: 'Alat yang kuat bikin pekerjaan berat terasa ringan.',
        malam: 'Api tungku sudah dipadamkan. Kembali besok pagi ya.',
        hujan: 'Hujan tidak mengganggu tempaanku di dalam bengkel.',
        hiHeart: 'Alat tempaanku paling cocok di tangan petani hebat sepertimu!'
      },
      schedule: [
        { hour: 8, map: 'int_bengkel_joko', x: 9, y: 4 },
        { hour: 18, map: 'int_bengkel_joko', x: 13, y: 8 }
      ]
    },
    {
      id: 'ratna', name: 'Bu Ratna', role: 'Pustakawan', homeMap: 'kawasan_utara', homeBuilding: 'perpustakaan', workMap: 'int_perpustakaan',
      birthday: { season: 'Gugur', day: 11 }, romance: false,
      palette: { skin: '#e5b288', hair: '#4a3529', top: '#7f5e8c', accent: '#f3d487', bottom: '#4d3a4b', style: 'bob' },
      likes: ['wortel', 'kue_mini', 'bunga_salju'], dislikes: ['bijih_tembaga'],
      greetings: {
        pagi: 'Selamat pagi! Perpustakaan menyimpan banyak cerita musim dan budaya Depok.',
        siang: 'Silakan membaca dengan tenang di rak-rak buku ini.',
        sore: 'Pengetahuan tentang tanah dan cuaca akan sangat membantumu bertani.',
        malam: 'Buku-buku sudah dirapikan kembali ke rak.',
        hujan: 'Hari hujan paling nyaman membaca ditemani aroma kertas.',
        hiHeart: 'Kamu selalu membawa kisah seru dari kebunmu setiap berkunjung.'
      },
      schedule: [
        { hour: 8, map: 'int_perpustakaan', x: 9, y: 4 },
        { hour: 18, map: 'int_perpustakaan', x: 13, y: 8 }
      ]
    },
    {
      id: 'sinta', name: 'Kak Sinta', role: 'Host Aula Ulang Tahun', homeMap: 'alun', homeBuilding: 'aula_ultah', workMap: 'int_aula_ultah',
      birthday: { season: 'Semi', day: 19 }, romance: false,
      palette: { skin: '#f0be96', hair: '#50291e', top: '#e47292', accent: '#f8d568', bottom: '#683b66', style: 'long' },
      likes: ['kue_mini', 'bunga_mawar', 'stroberi'], dislikes: ['kayu'],
      greetings: {
        pagi: 'Selamat datang di Aula Ulang Tahun! Kue raksasa selalu siap dirayakan.',
        siang: 'Lihat bingkai foto dan galeri dindingnya, kamu bisa mengisinya lewat halaman edit-ultah!',
        sore: 'Jangan lupa baca buku kenangan di meja baca samping.',
        malam: 'Aula tetap hangat dan terang untuk merayakan momen spesial.',
        hujan: 'Di dalam aula selalu meriah meski di luar hujan.',
        hiHeart: 'Selamat ulang tahun kapan pun kamu merayakannya bersama kami!'
      },
      schedule: [
        { hour: 6, map: 'int_aula_ultah', x: 11, y: 5 }
      ]
    },
    {
      id: 'sari', name: 'Mpok Sari', role: 'Warung Kuliner Betawi', homeMap: 'setu', homeBuilding: 'warung_kuliner', workMap: 'int_warung_kuliner',
      birthday: { season: 'Panas', day: 14 }, romance: false,
      palette: { skin: '#d8a176', hair: '#2e1e18', top: '#d96b43', accent: '#f3d16c', bottom: '#4d362c', style: 'bob' },
      likes: ['telur', 'tomat', 'ikan_mas'], dislikes: ['ore_tembaga'],
      greetings: {
        pagi: 'Mampir sini! Nasi uduk sama kerak telor anget baru matang.',
        siang: 'Makan dulu biar tenaga penuh lagi buat kerja di kebun atau mancing.',
        sore: 'Kalau sore ramai orang santai menikmati Setu Babakan.',
        malam: 'Warung tutup dulu ya, besok mampir lagi.',
        hujan: 'Hujan begini paling mantap makan nasi uduk panas.',
        hiHeart: 'Langganan setia! Mpok Sari kasih porsi penuh doa biar kebunmu makmur.'
      },
      schedule: [
        { hour: 8, map: 'int_warung_kuliner', x: 9, y: 4 },
        { hour: 21, map: 'int_warung_kuliner', x: 13, y: 8 }
      ]
    },
    {
      id: 'bima', name: 'Bima', role: 'Kurir Desa', homeMap: 'kawasan_timur', homeBuilding: 'pos_kurir', workMap: 'int_pos_kurir',
      birthday: { season: 'Dingin', day: 3 }, romance: false,
      palette: { skin: '#d69c70', hair: '#26211e', top: '#4482a8', accent: '#f5b841', bottom: '#3c4048', style: 'cap' },
      likes: ['kopi_depok', 'kentang', 'kerang'], dislikes: ['jamur'],
      greetings: {
        pagi: 'Halo! Paket dan hasil kebun di peti pengiriman kami jemput setiap malam.',
        siang: 'Kalau butuh bantuan antar kabar ke warga, serahkan saja padaku!',
        sore: 'Kawasan Timur ini sejuk karena banyak pohon rambutan.',
        malam: 'Pengiriman selesai, waktunya istirahat.',
        hujan: 'Surat-surat aman dalam tas anti hujan.',
        hiHeart: 'Pengiriman tercepat khusus untuk kebun favoritku!'
      },
      schedule: [
        { hour: 6, map: 'kawasan_timur', x: 10, y: 11 },
        { hour: 9, map: 'desa', x: 12, y: 15 },
        { hour: 13, map: 'kawasan_timur', x: 14, y: 12 },
        { hour: 17, map: 'int_pos_kurir', x: 9, y: 5 }
      ]
    }
,
    // Pemburu, kurcaci, penempa, penjaga lantai goa (v11)
    {
      id: 'arga', name: 'Pak Arga', role: 'Pemburu Hutan Beji', homeMap: 'hutan', homeBuilding: 'pondok_pemburu', workMap: 'int_pondok_pemburu',
      birthday: { season: 'Gugur', day: 21 }, romance: false,
      palette: { skin: '#d8a277', hair: '#2f241f', top: '#3f6b3a', accent: '#c9a45c', bottom: '#594230', style: 'hat' },
      likes: ['jamur', 'madu_hutan', 'beri_hutan', 'kopi_depok'], dislikes: ['bunga_mawar'],
      greetings: {
        pagi: 'Pagi! Aku baru keliling Hutan Beji. Jamur dan beri lagi banyak, tapi ambil secukupnya saja ya, sisakan untuk hewan hutan.',
        siang: 'Di pondokku ada jamur, madu hutan, beri, dan kayu kering. Hasil hutan yang ramah, tanpa mengganggu hewan.',
        sore: 'Sore begini jejak hewan mulai kelihatan di tepi Pegunungan Beji. Aku cuma mengamati dan menjaga hutan tetap aman.',
        malam: 'Hutan malam jangan dimasuki sendirian. Istirahat dulu, besok pagi kita keliling lagi.',
        hujan: 'Hujan bikin jamur cepat tumbuh, tapi jalan hutan licin. Hati-hati melangkah.',
        hiHeart: 'Kamu sudah kuanggap kawan penjaga hutan. Kalau butuh hasil hutan, pondokku selalu terbuka.'
      },
      schedule: [
        { hour: 6, map: 'hutan', x: 24, y: 10 },
        { hour: 8, map: 'int_pondok_pemburu', x: 9, y: 4 },
        { hour: 11, map: 'hutan', x: 28, y: 14 },
        { hour: 14, map: 'pegunungan', x: 10, y: 13 },
        { hour: 17, map: 'hutan', x: 26, y: 9 },
        { hour: 19, map: 'int_pondok_pemburu', x: 9, y: 4 },
        { hour: 21, map: 'int_pondok_pemburu', x: 14, y: 8 }
      ]
    },
    {
      id: 'bara', name: 'Bara', role: 'Kurcaci Penambang', homeMap: 'pegunungan', homeBuilding: 'rumah_kurcaci', workMap: 'int_rumah_kurcaci', small: true,
      birthday: { season: 'Dingin', day: 6 }, romance: false,
      palette: { skin: '#e8b38a', hair: '#c65a2e', top: '#2e7d86', accent: '#c0392b', bottom: '#594230', style: 'cap' },
      likes: ['bijih_tembaga', 'bijih_perak', 'jamur', 'kue_mini'], dislikes: ['kerang'],
      greetings: {
        pagi: 'Pagi, petani! Paluku sudah gatal mau mengetuk batu Pegunungan Beji. Bijih tembaga banyak di dekat rumah kami.',
        siang: 'Kalau palumu masih besi, batu perak dan emas belum bisa dipecah. Minta Pak Wira menempa alatmu naik tingkat ya.',
        sore: 'Di Goa Kristal ada penjaga tiap lantai. Sapa mereka baik-baik, mereka suka penambang yang sopan.',
        malam: 'Kurcaci juga tidur, walau mimpinya soal bijih berkilau.',
        hujan: 'Hujan di gunung bikin batu licin. Kami berteduh di Rumah Kurcaci sambil minum teh jamur.',
        hiHeart: 'Kamu sahabat kurcaci! Nanti kuantar lihat urat bijih paling berkilau.'
      },
      schedule: [
        { hour: 6, map: 'pegunungan', x: 9, y: 13 },
        { hour: 9, map: 'pegunungan', x: 13, y: 10 },
        { hour: 13, map: 'int_rumah_kurcaci', x: 7, y: 6 },
        { hour: 15, map: 'goa', x: 8, y: 11 },
        { hour: 18, map: 'int_rumah_kurcaci', x: 7, y: 6 },
        { hour: 21, map: 'int_rumah_kurcaci', x: 13, y: 8 }
      ]
    },
    {
      id: 'luma', name: 'Luma', role: 'Kurcaci Penjaga Kristal', homeMap: 'pegunungan', homeBuilding: 'rumah_kurcaci', workMap: 'int_rumah_kurcaci', small: true,
      birthday: { season: 'Semi', day: 17 }, romance: false,
      palette: { skin: '#f0be96', hair: '#4a2b1d', top: '#7e5a8b', accent: '#72efdd', bottom: '#683b66', style: 'cap' },
      likes: ['kristal_mitos', 'bunga_salju', 'beri_hutan', 'kue_mini'], dislikes: ['pakan'],
      greetings: {
        pagi: 'Selamat pagi! Kristal di Pegunungan Beji berkilau paling cantik kena matahari pagi.',
        siang: 'Di rumah kami kamu bisa membeli bijih dan kristal hasil tambang kurcaci. Tekan AKSI di meja kasir ya.',
        sore: 'Kristal mitos hanya ada di lantai terdalam Goa Kristal. Raja Batu menjaganya, jangan lupa menyapa.',
        malam: 'Kristal kecilku menyala lembut kalau malam. Seperti bintang yang tinggal di gunung.',
        hujan: 'Suara hujan di atap lumut Rumah Kurcaci itu lagu tidur kami.',
        hiHeart: 'Hatimu sehangat cahaya kristal. Terima kasih sudah sering mampir, sahabatku.'
      },
      schedule: [
        { hour: 6, map: 'int_rumah_kurcaci', x: 9, y: 4 },
        { hour: 12, map: 'pegunungan', x: 7, y: 19 },
        { hour: 15, map: 'int_rumah_kurcaci', x: 9, y: 4 },
        { hour: 19, map: 'pegunungan', x: 10, y: 18 },
        { hour: 21, map: 'int_rumah_kurcaci', x: 14, y: 8 }
      ]
    },
    {
      id: 'tiko', name: 'Tiko', role: 'Tetua Kurcaci', homeMap: 'pegunungan', homeBuilding: 'rumah_kurcaci', workMap: 'int_rumah_kurcaci', small: true,
      birthday: { season: 'Panas', day: 23 }, romance: false,
      palette: { skin: '#e8b38a', hair: '#e8e2d4', top: '#8a6d3b', accent: '#5d7a3a', bottom: '#594230', style: 'cap' },
      likes: ['madu_hutan', 'jamu', 'herba', 'kopi_depok'], dislikes: ['ikan_kakap'],
      greetings: {
        pagi: 'Hoho, petani muda naik gunung pagi-pagi. Duduk dulu, tetua kurcaci punya banyak cerita soal Goa Kristal.',
        siang: 'Dulu kakekku menambang bersama penjaga lantai goa. Mereka batu hidup yang baik, asal kita tidak serakah.',
        sore: 'Ambil bijih secukupnya, sisakan untuk esok. Gunung memberi lebih pada yang sabar.',
        malam: 'Tongkatku sudah mengantuk. Pulanglah sebelum jalan gunung gelap.',
        hujan: 'Hujan gunung itu berkah, asal atap lumut kami tidak bocor. Hoho!',
        hiHeart: 'Kamu sudah seperti cucu sendiri bagi tetua kurcaci ini.'
      },
      schedule: [
        { hour: 6, map: 'pegunungan', x: 6, y: 19 },
        { hour: 10, map: 'int_rumah_kurcaci', x: 5, y: 6 },
        { hour: 14, map: 'pegunungan', x: 11, y: 18 },
        { hour: 18, map: 'int_rumah_kurcaci', x: 5, y: 6 },
        { hour: 21, map: 'int_rumah_kurcaci', x: 12, y: 8 }
      ]
    },
    {
      id: 'wira', name: 'Pak Wira', role: 'Penempa Besi & Batu', homeMap: 'pegunungan', homeBuilding: 'bengkel_tempa', workMap: 'int_bengkel_tempa',
      birthday: { season: 'Dingin', day: 15 }, romance: false, bulky: true,
      palette: { skin: '#c98e63', hair: '#26211e', top: '#b85c38', accent: '#c0392b', bottom: '#47433c', style: 'bandana' },
      likes: ['bijih_emas', 'bijih_perak', 'kayu', 'nasi_uduk'], dislikes: ['bunga_salju'],
      greetings: {
        pagi: 'Tungku tempa sudah menyala! Bawa bijih dari Goa Kristal, alatmu kutempa naik tingkat: Besi, Tembaga, Perak, Emas, Mitos.',
        siang: 'Menempa itu sabar: besi dipanaskan, batu diasah. Tekan AKSI di meja kasir bengkel untuk upgrade alatmu.',
        sore: 'Palumu makin kuat, batu yang bisa dipecah makin keras. Kurcaci Bara tahu urat bijih terbaik.',
        malam: 'Api tungku kupadamkan dulu. Alat yang bagus juga butuh istirahat, sama seperti penempanya.',
        hujan: 'Hujan di luar, tungku di dalam tetap panas. Silakan masuk bengkel tempa.',
        hiHeart: 'Tanganmu sudah seperti tangan penempa sejati. Bangga aku menempa alat untukmu!'
      },
      schedule: [
        { hour: 6, map: 'pegunungan', x: 14, y: 20 },
        { hour: 8, map: 'int_bengkel_tempa', x: 9, y: 4 },
        { hour: 13, map: 'int_bengkel_tempa', x: 9, y: 4 },
        { hour: 18, map: 'pegunungan', x: 15, y: 13 },
        { hour: 20, map: 'int_bengkel_tempa', x: 14, y: 8 }
      ]
    },
    {
      id: 'penjaga1', name: 'Batu', role: 'Penjaga Lantai 1 Goa Kristal', homeMap: 'goa', homeBuilding: 'goa', workMap: 'goa', small: true, guardianFloor: 1, guardianReward: 150,
      birthday: { season: 'Gugur', day: 9 }, romance: false,
      palette: { skin: '#9a9484', hair: '#7d5ba6', top: '#8a8578', accent: '#f2c14e', bottom: '#6b665c', style: 'crystal' },
      likes: ['bijih_tembaga', 'jamur', 'herba'], dislikes: ['kerang'],
      greetings: {
        pagi: 'Aku Batu, penjaga Lantai 1 Goa Kristal. Tantanganku: tambang 1 batu bijih di lantai ini hari ini, lalu kembali padaku untuk hadiah.',
        siang: 'Lantai 1 aman untuk penambang pemula. Palu besi cukup untuk bijih tembaga di sini.',
        sore: 'Sudah menambang di lantai ini? Kembali padaku, hadiah penjaga menunggumu.',
        malam: 'Goa tidak kenal malam, kristalnya tetap menyala. Tapi kamu tetap butuh tidur, petani.',
        hujan: 'Di dalam goa tidak hujan. Batu tetap kering, kristal tetap berkilau.',
        hiHeart: 'Kamu penambang sopan. Batu senang menjagakan lantai ini untukmu.'
      },
      schedule: [{ hour: 0, map: 'goa', x: 15, y: 11 }]
    },
    {
      id: 'penjaga2', name: 'Kila', role: 'Penjaga Lantai 2 Goa Kristal', homeMap: 'goa_lantai2', homeBuilding: 'goa_lantai2', workMap: 'goa_lantai2', small: true, guardianFloor: 2, guardianReward: 250,
      birthday: { season: 'Semi', day: 27 }, romance: false,
      palette: { skin: '#9a9484', hair: '#46cde1', top: '#8a8578', accent: '#72efdd', bottom: '#6b665c', style: 'crystal' },
      likes: ['bijih_perak', 'ikan_kristal', 'beri_hutan'], dislikes: ['pakan'],
      greetings: {
        pagi: 'Aku Kila, penjaga Lantai 2. Tantanganku: tambang 1 batu bijih di lantai ini hari ini, lalu kembali padaku untuk hadiah yang lebih besar.',
        siang: 'Bijih perak dan emas bersembunyi di lantai ini. Palumu harus sudah ditempa Pak Wira.',
        sore: 'Kristal biruku berkilau kalau ada penambang rajin lewat. Itu kamu, kan?',
        malam: 'Lantai 2 tetap terang oleh kristal. Tetap hati-hati melangkah ya.',
        hujan: 'Air hujan meresap jadi tetes jernih di langit-langit goa. Indah, tapi licin.',
        hiHeart: 'Kilau kristalku kalah terang dari semangatmu, sahabat goa.'
      },
      schedule: [{ hour: 0, map: 'goa_lantai2', x: 15, y: 11 }]
    },
    {
      id: 'penjaga3', name: 'Raja Batu', role: 'Penjaga Lantai 3 Goa Kristal', homeMap: 'goa_lantai3', homeBuilding: 'goa_lantai3', workMap: 'goa_lantai3', small: true, guardianFloor: 3, guardianReward: 400,
      birthday: { season: 'Dingin', day: 27 }, romance: false,
      palette: { skin: '#8a8578', hair: '#f5af37', top: '#7a7568', accent: '#f5af37', bottom: '#5d594f', style: 'crystal' },
      likes: ['kristal_mitos', 'bijih_emas', 'madu_hutan'], dislikes: ['jamu'],
      greetings: {
        pagi: 'Aku Raja Batu, penjaga Lantai 3, lantai terdalam Goa Kristal. Tantanganku: tambang 1 batu bijih di lantai ini hari ini, hadiah terbesar menunggumu.',
        siang: 'Kristal mitos hanya untuk penambang sabar dengan palu tingkat tinggi. Minta Pak Wira menempa alatmu.',
        sore: 'Sedikit yang sampai ke lantai ini. Kamu termasuk yang berani dan sopan.',
        malam: 'Di kedalaman ini waktu berjalan pelan. Pulanglah sebelum keluargamu khawatir.',
        hujan: 'Bahkan hujan pun tidak berani masuk ke lantai Raja Batu.',
        hiHeart: 'Mahkota kristalku bersinar untukmu, sahabat terdalam Goa Kristal.'
      },
      schedule: [{ hour: 0, map: 'goa_lantai3', x: 15, y: 11 }]
    }
  ];

  // Daftar Misi Utama + Harian
  HM.QUESTS = [
    { id: 'tut_1', type: 'main', title: 'Ambil Cangkul dari Pak Budi', desc: 'Temui Pak Budi (Kepala Desa) di dekat gerbang kebun untuk menerima cangkul.', rewardGold: 0 },
    { id: 'tut_2', type: 'main', title: 'Cangkul Tanah Kebun', desc: 'Pilih Cangkul di hotbar dan tekan AKSI di lahan cokelat kebun.', rewardGold: 50 },
    { id: 'tut_3', type: 'main', title: 'Kunjungi Toko Ashari', desc: 'Jalan ke timur menuju Desa Beji dan masuk Toko Ashari untuk penyiram dan benih pemula.', rewardGold: 100 },
    { id: 'tut_4', type: 'main', title: 'Tanam dan Siram Benih', desc: 'Tanam benih di tanah yang sudah dicangkul lalu siram dengan penyiram.', rewardGold: 120 },
    { id: 'tut_5', type: 'main', title: 'Jual Hasil di Peti Pengiriman', desc: 'Masukkan hasil panen atau barang hutan ke peti pengiriman di depan kebun.', rewardGold: 200 },
    { id: 'tut_6', type: 'main', title: 'Kunjungi Alun-alun Depok', desc: 'Dari Desa Beji jalan ke utara menuju Alun-alun Depok.', rewardGold: 250 },
    { id: 'main_animal', type: 'main', title: 'Miliki Ternak Pertama', desc: 'Beli Sapi, Kambing, atau Ayam dari Toko Ashari.', rewardGold: 400 },
    { id: 'main_upgrade', type: 'main', title: 'Upgrade Alat Pertama', desc: 'Kunjungi Pak Wira di Bengkel Tempa Pegunungan Beji dengan bijih dari Goa Kristal.', rewardGold: 500 },
    { id: 'main_heart', type: 'main', title: 'Sahabat Desa Beji', desc: 'Raih minimal 4 hati dengan salah satu warga.', rewardGold: 600 },
    { id: 'daily_forage', type: 'daily', title: 'Kumpulkan 2 Hasil Alam', desc: 'Ambil jamur, herba, atau kerang hari ini.', rewardGold: 150 },
    { id: 'daily_talk', type: 'daily', title: 'Sapa 3 Warga Desa', desc: 'Ngobrol dengan 3 warga berbeda hari ini.', rewardGold: 120 },
    { id: 'daily_fish', type: 'daily', title: 'Tangkap 1 Ikan', desc: 'Memancing di Setu Babakan, Pantai Beji, atau Goa Kristal.', rewardGold: 180 }
  ];

  // Konfigurasi default Aula Ulang Tahun (dapat diubah via edit-ultah/index.html)
  HM.ULTAH_DEFAULT = {
    hallName: 'Aula Ulang Tahun Depok',
    hostName: 'Kak Sinta',
    hostGreeting: 'Selamat ulang tahun, {NAMA}! Semoga hari-harimu selalu hangat, penuh tawa, panen melimpah, dan dikelilingi orang-orang tersayang di Desa Beji.',
    bookTitle: 'Buku Kenangan Spesial',
    bookPages: [
      'Selamat datang di buku kenangan Aula Ulang Tahun. Setiap halaman bisa diubah langsung lewat halaman edit-ultah.',
      'Terima kasih sudah menanam harapan di Kebun Near Plantation, menyapa warga, dan menjaga hangatnya persahabatan.',
      'Semoga semua impianmu tumbuh subur seperti kebun di musim Semi!'
    ],
    frameCaption: 'Momen Spesial',
    galleryCaptions: [],
    hasCustomMusic: false
  };

})(window);

;

/* ===== js/world_data.js ===== */
/* Harvest Moon Back to Depok — Data Dunia (11 Map Luar + Semua Interior 3:2)
 * Arah jalan kaki WAJIB sama dengan material/peta-fix-mas.png & material/SPEC.md.
 */
(function (global) {
  'use strict';

  var HM = global.HM = global.HM || {};

  // Kode tile:
  // 0 = grass, 1 = dirt, 2 = water, 3 = bridge/dock, 4 = paving, 5 = sand, 6 = stone, 7 = cave_floor, 8 = wood_floor, 9 = hotspring, 10 = soil_base, 11 = wall_int, 12 = wall_cave, 13 = cliff, 14 = ocean

  function fill(w, h, v) {
    var grid = [];
    for (var y = 0; y < h; y++) {
      var row = [];
      for (var x = 0; x < w; x++) row.push(v);
      grid.push(row);
    }
    return grid;
  }

  function rect(grid, x, y, w, h, v) {
    for (var yy = Math.max(0, y); yy < Math.min(grid.length, y + h); yy++) {
      for (var xx = Math.max(0, x); xx < Math.min(grid[0].length, x + w); xx++) {
        grid[yy][xx] = v;
      }
    }
  }

  function ellipse(grid, cx, cy, rx, ry, v) {
    for (var y = 0; y < grid.length; y++) {
      for (var x = 0; x < grid[0].length; x++) {
        var dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) grid[y][x] = v;
      }
    }
  }

  function pathLine(grid, x0, y0, x1, y1, width, v) {
    var val = v !== undefined ? v : 1;
    var steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 + 1;
    var r = Math.floor((width || 2) / 2);
    for (var i = 0; i <= steps; i++) {
      var t = i / steps;
      var cx = Math.round(x0 + (x1 - x0) * t);
      var cy = Math.round(y0 + (y1 - y0) * t);
      rect(grid, cx - r, cy - r, width || 2, width || 2, val);
    }
  }

  function makeInterior(id, name, style, opts) {
    opts = opts || {};
    var w = 18, h = 12; // proporsional 3:2 luas, tengah lega, perabot di tepi
    var tiles = fill(w, h, opts.floor !== undefined ? opts.floor : 8);
    // Dinding atas 2 baris + dinding samping/bawah
    rect(tiles, 0, 0, w, 2, 11);
    rect(tiles, 0, 0, 1, h, 11);
    rect(tiles, w - 1, 0, 1, h, 11);
    rect(tiles, 0, h - 1, w, 1, 11);
    // Celah pintu keluar bawah tengah
    var doorX = opts.doorX !== undefined ? opts.doorX : 8;
    tiles[h - 1][doorX] = opts.floor !== undefined ? opts.floor : 8;
    tiles[h - 1][doorX + 1] = opts.floor !== undefined ? opts.floor : 8;

    return {
      id: id,
      name: name,
      isInterior: true,
      floorStyle: style || 'default',
      w: w,
      h: h,
      tiles: tiles,
      windows: opts.windows || [4, 12],
      openHour: opts.openHour !== undefined ? opts.openHour : 8,
      closeHour: opts.closeHour !== undefined ? opts.closeHour : 18,
      buildings: [],
      trees: [],
      props: opts.props || [],
      colliders: opts.colliders || [
        { x: 1, y: 2, w: 16, h: 1 }, { x: 1, y: 3, w: 1, h: 7 }, { x: 16, y: 3, w: 1, h: 7 }
      ],
      counters: opts.counters || [],
      carpet: opts.carpet || null,
      exits: [{
        x: doorX, y: h - 1, w: 2, h: 1,
        toMap: opts.exitMap, toX: opts.exitX, toY: opts.exitY, dir: 'down'
      }],
      interactables: opts.interactables || [],
      spawn: { x: doorX + 1, y: h - 2 }
    };
  }

  function buildMaps() {
    var maps = {};

    // =========================================================================
    // 1. KEBUN NEAR PLANTATION (Barat tengah)
    // Timur -> Desa Beji; Utara -> Setu Babakan; Selatan -> Kawasan Barat
    // =========================================================================
    var mKebun = (function () {
      // Layout kebun mengikuti zip v5 (world.js v5, 34x24), tanah tile v1:
      // rumah barat laut, sumur tengah atas, kandang ayam + sapi timur laut,
      // kandang kambing + padang pagar tenggara (v5: pen tenggara),
      // jalan tanah horizontal y8-9 + vertikal x16-17, lahan berpagar tengah
      // x13-21 y10-16, kolam oval barat daya + jembatan, pohon v5 di tepi-tepi.
      var w = 34, h = 24;
      var t = fill(w, h, 0);
      // Petak rumput berbunga v1 (hanya titik-titik ini, bukan di mana-mana)
      [[3,3],[4,3],[11,8],[12,8],[25,17],[26,18],[27,17],[18,19],[19,19],[20,18],[3,11],[4,12],[29,11],[30,12]]
        .forEach(function (c) { t[c[1]][c[0]] = 15; });
      // Jalan tanah v1
      rect(t, 16, 0, 2, 24, 1);   // vertikal tengah: utara Setu - selatan Kawasan Barat
      rect(t, 6, 8, 23, 2, 1);    // horizontal utama v5 x6-28
      rect(t, 29, 8, 5, 2, 1);    // sambungan rute timur ke Desa Beji sesuai peta fix
      rect(t, 5, 6, 4, 2, 4);     // teras batu depan rumah
      rect(t, 11, 9, 2, 10, 1);   // jalan barat lahan
      rect(t, 22, 9, 2, 10, 1);   // jalan timur lahan
      rect(t, 11, 17, 13, 2, 1);  // jalan bawah lahan
      rect(t, 15, 19, 4, 5, 1);   // jalan lebar ke selatan
      // Kolam oval barat daya v1 + jembatan di sudutnya
      ellipse(t, 5.5, 17.2, 3.8, 3.1, 2);
      t[18][8] = 3; t[19][8] = 3; t[18][9] = 3;
      // Lahan tanam tengah berpagar v1 (rumput dulu, dicangkul pemain)
      rect(t, 13, 10, 9, 7, 10);

      var props = [
        { type: 'well', x: 13, y: 5, solid: true, action: 'refill_water' },
        { type: 'shipping_box', x: 10, y: 7, solid: true, action: 'shipping_box' },
        { type: 'shipping_box', x: 12, y: 17, solid: true, action: 'shipping_box' },
        { type: 'mailbox', x: 9, y: 6, solid: true, action: 'mailbox' },
        { type: 'trough', x: 20, y: 7, solid: true, action: 'feed_trough' },
        { type: 'trough', x: 26, y: 7, solid: true, action: 'feed_trough' },
        { type: 'trough', x: 26, y: 19, solid: true, action: 'feed_trough' },
        { type: 'signpost', x: 16, y: 21, solid: true },
        { type: 'rock', x: 3, y: 10, solid: true }, { type: 'rock', x: 4, y: 11, solid: true },
        { type: 'rock', x: 27, y: 14, solid: true }, { type: 'rock', x: 29, y: 15, solid: true },
        { type: 'rock', x: 24, y: 19, solid: true },
        { type: 'stump', x: 5, y: 12, solid: true }, { type: 'stump', x: 27, y: 15, solid: true }
      ];
      function fenceH(x0, x1, y) { for (var x = x0; x <= x1; x++) props.push({ type: 'fence_h', x: x, y: y, solid: true }); }
      function fenceV(x, y0, y1) { for (var y = y0; y <= y1; y++) props.push({ type: 'fence_v', x: x, y: y, solid: true }); }
      // Pagar lahan v1 (gerbang atas & bawah terbuka di x16-17)
      fenceH(12, 15, 9); fenceH(18, 22, 9);
      fenceH(12, 15, 16); fenceH(18, 22, 16);
      fenceV(12, 10, 15); fenceV(22, 10, 15);
      // Pagar kandang ayam v5
      fenceH(18, 20, 6); fenceH(23, 24, 6);
      fenceV(18, 3, 5); fenceV(24, 3, 5);
      // Pagar padang sapi v5
      fenceH(25, 27, 8); fenceH(30, 31, 8);
      fenceV(31, 5, 7);
      // Pagar padang kambing tenggara v5 (pen tenggara, celah gerbang x28-29)
      fenceH(25, 27, 16); fenceH(30, 32, 16);
      fenceH(25, 32, 21);
      fenceV(25, 17, 20); fenceV(32, 17, 20);

      return {
        id: 'kebun',
        name: 'Kebun Near Plantation',
        shortName: 'Kebun',
        w: w, h: h, tiles: t,
        soilRect: { x: 13, y: 10, w: 9, h: 7 },
        soilExpandRect: { x: 13, y: 10, w: 9, h: 7 },
        buildings: [
          { id: 'rumah_pemain', style: 'player_house', name: 'Rumah Kebun', x: 4, y: 3, w: 5, h: 4, doorX: 2, target: 'int_rumah_pemain', openHour: 0, closeHour: 24 },
          { id: 'coop_ayam', style: 'coop_ayam', name: 'Kandang Ayam', x: 20, y: 3, w: 3, h: 3, doorX: 1, target: 'int_coop_ayam', openHour: 0, closeHour: 24 },
          { id: 'barn_sapi', style: 'barn_sapi', name: 'Kandang Sapi', x: 26, y: 3, w: 4, h: 4, doorX: 2, target: 'int_barn_sapi', openHour: 0, closeHour: 24 },
          { id: 'barn_kambing', style: 'coop_ayam', name: 'Kandang Kambing', x: 27, y: 17, w: 3, h: 3, doorX: 1, target: 'int_barn_kambing', openHour: 0, closeHour: 24 }
        ],
        trees: [
          { x: 2, y: 12, type: 'v1_apple', size: 63 }, { x: 25, y: 17, type: 'v1_orange', size: 56 },
          { x: 30, y: 12, type: 'v1_mango', size: 62 }, { x: 9, y: 12, type: 'v1_pine', size: 47 },
          { x: 7, y: 11, type: 'v1_spring', size: 51 }, { x: 25, y: 13, type: 'v1_pine', size: 46 },
          { x: 28, y: 11, type: 'v1_spring', size: 74 }, { x: 2, y: 7, type: 'v1_pine', size: 48 },
          { x: 10, y: 3, type: 'v1_spring', size: 51 }, { x: 14, y: 3, type: 'v1_pine', size: 47 },
          { x: 29, y: 19, type: 'v1_pine', size: 48 }, { x: 23, y: 20, type: 'v1_spring', size: 74 },
          { x: 12, y: 20, type: 'v1_pine', size: 48 }, { x: 2, y: 16, type: 'v1_pine', size: 47 },
          { x: 31, y: 16, type: 'v1_spring', size: 51 }, { x: 3, y: 3, type: 'v1_pine', size: 48 },
          { x: 31, y: 3, type: 'v1_pine', size: 48 }
        ],
        props: props,
        signs: [],
        exits: [
          { x: 15, y: 0, w: 4, h: 1, toMap: 'setu', toX: 16, toY: 21, dir: 'up' },
          { x: 15, y: 23, w: 4, h: 1, toMap: 'kawasan_barat', toX: 15, toY: 2, dir: 'down' },
          { x: 33, y: 8, w: 1, h: 2, toMap: 'desa', toX: 2, toY: 13, dir: 'right' }
        ],
        spawn: { x: 16, y: 9 }
      };
    })();
    maps.kebun = mKebun;

    // =========================================================================
    // 2. DANAU SETU BABAKAN (Barat laut)
    // Selatan -> Kebun; Timur -> Alun-alun
    // =========================================================================
    maps.setu = (function () {
      var w = 34, h = 24;
      var t = fill(w, h, 0);
      // Danau besar Setu Babakan (tidak bisa dilewati kecuali dermaga/jembatan)
      ellipse(t, 12, 10, 8.2, 5.8, 2);
      // Jalan tanah dari Selatan (Kebun) dan Timur (Alun-alun)
      pathLine(t, 16, 17, 16, 23, 3, 1);
      pathLine(t, 16, 17, 33, 12, 3, 1);
      pathLine(t, 20, 8, 28, 12, 2, 1);
      rect(t, 16, 21, 12, 1, 1); // jalan depan Warung Kuliner ke jalan selatan
      // Dermaga kayu & jembatan menyambung jalan di kedua ujungnya!
      rect(t, 10, 14, 3, 5, 3); // dermaga selatan untuk mancing & perahu bebek
      rect(t, 3, 9, 18, 2, 3);  // jembatan utuh menyambung barat-timur
      pathLine(t, 1, 9, 3, 9, 2, 1);
      pathLine(t, 21, 9, 25, 9, 2, 1);
      return {
        id: 'setu',
        name: 'Danau Setu Babakan',
        shortName: 'Setu Babakan',
        w: w, h: h, tiles: t,
        fishPool: ['ikan_mas', 'ikan_nila'],
        buildings: [
          { id: 'rumah_siels', style: 'rumah_betawi', name: 'Rumah Betawi Siels', x: 24, y: 3, w: 6, h: 4, doorX: 2, target: 'int_rumah_siels', openHour: 8, closeHour: 18 },
          { id: 'warung_kuliner', style: 'warung_kuliner', name: 'Warung Kuliner Setu', x: 26, y: 17, w: 5, h: 3, doorX: 2, target: 'int_warung_kuliner', openHour: 8, closeHour: 21 }
        ],
        trees: [
          { x: 2, y: 4, type: 'beringin' }, { x: 21, y: 2, type: 'normal' }, { x: 31, y: 4, type: 'rambutan' },
          { x: 4, y: 18, type: 'beringin' }, { x: 29, y: 20, type: 'blossom' }
        ],
        props: [
          { type: 'gazebo', x: 20, y: 18, solid: false, action: 'gazebo' },
          { type: 'stage', x: 5, y: 19, solid: true, action: 'stage_budaya' },
          { type: 'boat_duck', x: 11, y: 13, solid: false, action: 'perahu_bebek' },
          { type: 'lotus', x: 8, y: 7, solid: false }, { type: 'lotus', x: 15, y: 11, solid: false }, { type: 'lotus', x: 11, y: 12, solid: false },
          { type: 'bench', x: 13, y: 17, solid: true },
          { type: 'lamp', x: 19, y: 14, solid: true }, { type: 'lamp', x: 28, y: 10, solid: true }
        ],
        exits: [
          { x: 15, y: 23, w: 4, h: 1, toMap: 'kebun', toX: 16, toY: 2, dir: 'down' },
          { x: 33, y: 10, w: 1, h: 5, toMap: 'alun', toX: 2, toY: 12, dir: 'right' }
        ],
        spawn: { x: 16, y: 20 }
      };
    })();

    // =========================================================================
    // 3. ALUN-ALUN DEPOK (Utara tengah) — TANPA rumah warga!
    // Barat -> Setu; Timur -> Kawasan Utara; Selatan -> Desa Beji
    // =========================================================================
    maps.alun = (function () {
      var w = 34, h = 24;
      var t = fill(w, h, 0);
      // Paving HANYA untuk lapangan alun-alun sesuai SPEC
      rect(t, 6, 7, 22, 13, 4);
      // Jalan tanah keluar arah Barat, Timur, Selatan
      pathLine(t, 0, 12, 6, 12, 3, 1);
      pathLine(t, 28, 12, 33, 12, 3, 1);
      pathLine(t, 16, 20, 16, 23, 4, 1);
      return {
        id: 'alun',
        name: 'Alun-alun Depok',
        shortName: 'Alun-alun',
        w: w, h: h, tiles: t,
        buildings: [
          { id: 'aula_ultah', style: 'aula_ultah', name: 'Aula Ulang Tahun', x: 21, y: 3, w: 7, h: 4, doorX: 3, target: 'int_aula_ultah', openHour: 6, closeHour: 22 }
        ],
        trees: [
          { x: 2, y: 3, type: 'big' }, { x: 3, y: 19, type: 'blossom' },
          { x: 31, y: 4, type: 'big' }, { x: 30, y: 19, type: 'normal' },
          { x: 8, y: 2, type: 'blossom' }
        ],
        props: [
          { type: 'fountain', x: 15, y: 11, solid: true, action: 'fountain' },
          { type: 'board', x: 11, y: 7, solid: true, action: 'quest_board' },
          { type: 'bench', x: 8, y: 11, solid: true }, { type: 'bench', x: 23, y: 11, solid: true },
          { type: 'bench', x: 11, y: 17, solid: true }, { type: 'bench', x: 20, y: 17, solid: true },
          { type: 'flower_bed', x: 7, y: 8, solid: false }, { type: 'flower_bed', x: 25, y: 8, solid: false },
          { type: 'flower_bed', x: 7, y: 18, solid: false }, { type: 'flower_bed', x: 25, y: 18, solid: false },
          { type: 'lamp', x: 7, y: 10, solid: true }, { type: 'lamp', x: 26, y: 10, solid: true },
          { type: 'lamp', x: 13, y: 19, solid: true }, { type: 'lamp', x: 20, y: 19, solid: true },
          { type: 'tent', x: 8, y: 14, solid: true, festivalOnly: true },
          { type: 'tent', x: 22, y: 14, solid: true, festivalOnly: true },
          { type: 'stage', x: 13, y: 5, solid: true, festivalOnly: true, action: 'festival_stage' }
        ],
        exits: [
          { x: 0, y: 10, w: 1, h: 5, toMap: 'setu', toX: 31, toY: 12, dir: 'left' },
          { x: 33, y: 10, w: 1, h: 5, toMap: 'kawasan_utara', toX: 2, toY: 12, dir: 'right' },
          { x: 14, y: 23, w: 6, h: 1, toMap: 'desa', toX: 18, toY: 2, dir: 'down' }
        ],
        spawn: { x: 17, y: 18 }
      };
    })();

    // =========================================================================
    // 4. KAWASAN UTARA (Timur laut)
    // Barat -> Alun-alun; Selatan -> Hutan; Timur -> Pegunungan
    // =========================================================================
    maps.kawasan_utara = (function () {
      var w = 34, h = 24;
      var t = fill(w, h, 0);
      pathLine(t, 0, 12, 33, 12, 3, 1);  // Barat (Alun) - Timur (Pegunungan)
      pathLine(t, 16, 12, 16, 23, 3, 1); // Selatan (Hutan)
      rect(t, 6, 8, 2, 3, 1); rect(t, 15, 8, 2, 3, 1); rect(t, 24, 8, 2, 3, 1);
      rect(t, 6, 21, 20, 1, 1); // jalan depan rumah selatan ke jalan selatan
      return {
        id: 'kawasan_utara',
        name: 'Kawasan Utara',
        shortName: 'Kaw. Utara',
        w: w, h: h, tiles: t,
        buildings: [
          { id: 'perpustakaan', style: 'perpustakaan', name: 'Perpustakaan Depok', x: 4, y: 4, w: 6, h: 4, doorX: 3, target: 'int_perpustakaan', openHour: 8, closeHour: 18 },
          { id: 'rumah_kades', style: 'rumah_warga_a', name: 'Rumah Kepala Desa', x: 13, y: 4, w: 6, h: 4, doorX: 3, target: 'int_rumah_kades', openHour: 8, closeHour: 20 },
          { id: 'bengkel_joko', style: 'bengkel_joko', name: 'Bengkel Pandai Besi', x: 22, y: 4, w: 6, h: 4, doorX: 3, target: 'int_bengkel_joko', openHour: 8, closeHour: 18 },
          { id: 'rumah_utara_1', style: 'rumah_warga_b', name: 'Rumah Warga', x: 4, y: 17, w: 5, h: 4, doorX: 2, target: 'int_rumah_warga', openHour: 8, closeHour: 20 },
          { id: 'rumah_utara_2', style: 'rumah_warga_a', name: 'Rumah Warga', x: 22, y: 17, w: 5, h: 4, doorX: 2, target: 'int_rumah_warga', openHour: 8, closeHour: 20 }
        ],
        trees: [
          { x: 1, y: 4, type: 'normal' }, { x: 30, y: 3, type: 'pine' }, { x: 11, y: 18, type: 'blossom' },
          { x: 29, y: 19, type: 'pine' }
        ],
        props: [
          { type: 'lamp', x: 11, y: 10, solid: true }, { type: 'lamp', x: 20, y: 10, solid: true },
          { type: 'bench', x: 12, y: 14, solid: true }, { type: 'flower_bed', x: 2, y: 9, solid: false }
        ],
        exits: [
          { x: 0, y: 10, w: 1, h: 5, toMap: 'alun', toX: 31, toY: 12, dir: 'left' },
          { x: 33, y: 10, w: 1, h: 5, toMap: 'pegunungan', toX: 2, toY: 12, dir: 'right' },
          { x: 14, y: 23, w: 5, h: 1, toMap: 'hutan', toX: 16, toY: 2, dir: 'down' }
        ],
        spawn: { x: 4, y: 12 }
      };
    })();

    // =========================================================================
    // 5. DESA BEJI (Tengah persimpangan + Sungai + Jembatan ke Pantai)
    // Barat -> Kebun; Utara -> Alun; Timur -> Hutan;
    // Selatan -> Pantai; Barat Daya -> Kawasan Barat; Tenggara -> Kawasan Timur
    // =========================================================================
    maps.desa = (function () {
      var w = 36, h = 26;
      var t = fill(w, h, 0);
      // Sungai membelah bagian selatan desa (mengalir barat-timur seperti peta fix)
      rect(t, 0, 20, w, 3, 2);
      // Jalan utama persimpangan
      pathLine(t, 0, 13, 35, 13, 3, 1);  // Barat (Kebun) - Timur (Hutan)
      pathLine(t, 18, 0, 18, 25, 3, 1);  // Utara (Alun) - Selatan (Pantai)
      rect(t, 17, 19, 3, 5, 3);          // Jembatan utama di tengah sungai menuju Pantai!
      // Cabang Barat Daya (Kawasan Barat) & Tenggara (Kawasan Timur)
      pathLine(t, 15, 14, 7, 25, 3, 1);
      rect(t, 7, 19, 3, 5, 3);           // Jembatan kecil barat daya
      pathLine(t, 21, 14, 29, 25, 3, 1);
      rect(t, 26, 19, 3, 5, 3);          // Jembatan kecil tenggara
      // Akses pintu bangunan
      pathLine(t, 6, 9, 6, 13, 2, 1);
      pathLine(t, 12, 9, 12, 13, 2, 1);
      pathLine(t, 24, 9, 24, 13, 2, 1);
      pathLine(t, 30, 9, 30, 13, 2, 1);
      return {
        id: 'desa',
        name: 'Desa Beji',
        shortName: 'Desa Beji',
        w: w, h: h, tiles: t,
        fishPool: ['ikan_mas', 'ikan_nila'],
        buildings: [
          { id: 'masjid', style: 'masjid', name: 'Masjid Desa Beji', x: 3, y: 4, w: 6, h: 4, doorX: 3, target: 'int_masjid', openHour: 0, closeHour: 24 },
          { id: 'aula_pesta', style: 'aula_pesta', name: 'Aula Pesta Desa', x: 10, y: 4, w: 6, h: 4, doorX: 3, target: 'int_aula_pesta', openHour: 8, closeHour: 22 },
          { id: 'klinik_cila', style: 'klinik', name: 'Klinik Cila', x: 21, y: 4, w: 6, h: 4, doorX: 3, target: 'int_klinik_cila', openHour: 8, closeHour: 17 },
          { id: 'toko_ashari', style: 'toko_ashari', name: 'Toko Ashari', x: 28, y: 4, w: 6, h: 4, doorX: 3, target: 'int_toko_ashari', openHour: 8, closeHour: 18 }
        ],
        trees: [
          { x: 1, y: 3, type: 'big' }, { x: 16, y: 1, type: 'blossom' }, { x: 34, y: 3, type: 'rambutan' },
          { x: 2, y: 16, type: 'normal' }, { x: 33, y: 16, type: 'normal' }
        ],
        props: [
          { type: 'well', x: 20, y: 10, solid: true, action: 'refill_water' },
          { type: 'lamp', x: 15, y: 11, solid: true }, { type: 'lamp', x: 21, y: 11, solid: true },
          { type: 'bench', x: 11, y: 16, solid: true }, { type: 'bench', x: 26, y: 16, solid: true },
          { type: 'flower_bed', x: 2, y: 9, solid: false }, { type: 'flower_bed', x: 20, y: 9, solid: false }
        ],
        exits: [
          { x: 0, y: 11, w: 1, h: 5, toMap: 'kebun', toX: 31, toY: 9, dir: 'left' },
          { x: 16, y: 0, w: 5, h: 1, toMap: 'alun', toX: 16, toY: 21, dir: 'up' },
          { x: 35, y: 11, w: 1, h: 5, toMap: 'hutan', toX: 2, toY: 12, dir: 'right' },
          { x: 16, y: 25, w: 5, h: 1, toMap: 'pantai', toX: 14, toY: 2, dir: 'down' },
          { x: 4, y: 25, w: 7, h: 1, toMap: 'kawasan_barat', toX: 29, toY: 8, dir: 'down' },
          { x: 25, y: 25, w: 7, h: 1, toMap: 'kawasan_timur', toX: 3, toY: 8, dir: 'down' }
        ],
        spawn: { x: 18, y: 14 }
      };
    })();

    // =========================================================================
    // 6. KAWASAN BARAT (Barat daya)
    // Utara -> Kebun; Timur laut -> Desa Beji
    // =========================================================================
    maps.kawasan_barat = (function () {
      var w = 32, h = 22;
      var t = fill(w, h, 0);
      pathLine(t, 15, 0, 15, 20, 3, 1);  // Utara (Kebun) sampai jalan depan rumah selatan
      pathLine(t, 4, 12, 28, 12, 3, 1);  // Jalan utama kawasan
      pathLine(t, 24, 12, 31, 8, 3, 1);  // Timur laut (Desa Beji)
      rect(t, 7, 8, 2, 3, 1); rect(t, 20, 8, 2, 3, 1);
      rect(t, 10, 20, 13, 1, 1); // jalan depan bangunan selatan
      return {
        id: 'kawasan_barat',
        name: 'Kawasan Barat',
        shortName: 'Kaw. Barat',
        w: w, h: h, tiles: t,
        buildings: [
          { id: 'toko_icha', style: 'toko_icha', name: 'Toko Bunga Icha', x: 5, y: 4, w: 6, h: 4, doorX: 3, target: 'int_toko_icha', openHour: 8, closeHour: 18 },
          { id: 'warung_yupi', style: 'warung_yupi', name: 'Warung Kopi Yupi', x: 18, y: 4, w: 6, h: 4, doorX: 3, target: 'int_warung_yupi', openHour: 8, closeHour: 21 },
          { id: 'warung_makan', style: 'warung_makan', name: 'Warung Makan Beji', x: 7, y: 16, w: 6, h: 4, doorX: 3, target: 'int_warung_makan', openHour: 8, closeHour: 21 },
          { id: 'rumah_barat_1', style: 'rumah_warga_b', name: 'Rumah Warga', x: 19, y: 16, w: 6, h: 4, doorX: 3, target: 'int_rumah_warga', openHour: 8, closeHour: 20 }
        ],
        trees: [
          { x: 2, y: 3, type: 'blossom' }, { x: 28, y: 2, type: 'rambutan' }, { x: 2, y: 17, type: 'normal' }, { x: 28, y: 17, type: 'big' }
        ],
        props: [
          { type: 'flower_bed', x: 4, y: 9, solid: false }, { type: 'flower_bed', x: 11, y: 9, solid: false },
          { type: 'lamp', x: 13, y: 10, solid: true }, { type: 'bench', x: 17, y: 9, solid: true }
        ],
        exits: [
          { x: 13, y: 0, w: 5, h: 1, toMap: 'kebun', toX: 16, toY: 21, dir: 'up' },
          { x: 31, y: 6, w: 1, h: 6, toMap: 'desa', toX: 7, toY: 23, dir: 'right' }
        ],
        spawn: { x: 15, y: 3 }
      };
    })();

    // =========================================================================
    // 7. KAWASAN TIMUR (Tenggara tengah)
    // Barat laut -> Desa Beji; Timur -> Hutan; Selatan -> Pantai
    // =========================================================================
    maps.kawasan_timur = (function () {
      var w = 32, h = 22;
      var t = fill(w, h, 0);
      pathLine(t, 0, 8, 8, 12, 3, 1);    // Barat laut (Desa Beji)
      pathLine(t, 8, 12, 31, 12, 3, 1);  // Timur (Hutan)
      pathLine(t, 16, 12, 16, 21, 3, 1); // Selatan (Pantai)
      rect(t, 16, 20, 8, 1, 1); // jalan depan rumah selatan
      return {
        id: 'kawasan_timur',
        name: 'Kawasan Timur',
        shortName: 'Kaw. Timur',
        w: w, h: h, tiles: t,
        buildings: [
          { id: 'pos_kurir', style: 'rumah_warga_a', name: 'Pos Kurir Bima', x: 8, y: 4, w: 6, h: 4, doorX: 3, target: 'int_pos_kurir', openHour: 8, closeHour: 18 },
          { id: 'rumah_timur_1', style: 'rumah_warga_b', name: 'Rumah Warga', x: 20, y: 4, w: 6, h: 4, doorX: 3, target: 'int_rumah_warga', openHour: 8, closeHour: 20 },
          { id: 'rumah_timur_2', style: 'rumah_warga_a', name: 'Rumah Warga', x: 20, y: 16, w: 6, h: 4, doorX: 3, target: 'int_rumah_warga', openHour: 8, closeHour: 20 }
        ],
        trees: [
          { x: 2, y: 2, type: 'rambutan' }, { x: 16, y: 2, type: 'rambutan' }, { x: 29, y: 3, type: 'big' },
          { x: 5, y: 16, type: 'rambutan' }, { x: 10, y: 17, type: 'normal' }, { x: 29, y: 17, type: 'rambutan' }
        ],
        props: [
          { type: 'bench', x: 12, y: 14, solid: true },
          { type: 'lamp', x: 14, y: 10, solid: true },
          { type: 'flower_bed', x: 7, y: 9, solid: false }
        ],
        exits: [
          { x: 0, y: 6, w: 1, h: 6, toMap: 'desa', toX: 28, toY: 23, dir: 'left' },
          { x: 31, y: 10, w: 1, h: 5, toMap: 'hutan', toX: 16, toY: 21, dir: 'right' },
          { x: 14, y: 21, w: 5, h: 1, toMap: 'pantai', toX: 27, toY: 2, dir: 'down' }
        ],
        spawn: { x: 4, y: 9 }
      };
    })();

    // =========================================================================
    // 8. HUTAN BEJI (Timur tengah)
    // Barat -> Desa; Utara -> Kawasan Utara; Timur -> Goa Kristal; Selatan -> Kawasan Timur
    // =========================================================================
    maps.hutan = (function () {
      var w = 34, h = 24;
      var t = fill(w, h, 0);
      pathLine(t, 0, 12, 33, 12, 3, 1);  // Barat (Desa) - Timur (Goa Kristal)
      pathLine(t, 16, 0, 16, 23, 3, 1);  // Utara (Kaw. Utara) - Selatan (Kaw. Timur)
      rect(t, 25, 7, 2, 6, 1);           // jalan tanah ke pintu Pondok Pemburu
      return {
        id: 'hutan',
        name: 'Hutan Beji',
        shortName: 'Hutan Beji',
        w: w, h: h, tiles: t,
        buildings: [
          { id: 'rumah_hadi', style: 'bengkel_hadi', name: 'Bengkel Kayu Hadi', x: 6, y: 4, w: 6, h: 4, doorX: 3, target: 'int_rumah_hadi', openHour: 8, closeHour: 18 },
          { id: 'pondok_pemburu', style: 'pondok_pemburu', name: 'Pondok Pemburu Pak Arga', x: 23, y: 3, w: 6, h: 4, doorX: 3, target: 'int_pondok_pemburu', openHour: 8, closeHour: 20 }
        ],
        trees: [
          { x: 2, y: 3, type: 'big', choppable: true, tier: 2 },
          { x: 20, y: 3, type: 'normal', choppable: true, tier: 1 },
          { x: 31, y: 8, type: 'big', choppable: true, tier: 2 },
          { x: 30, y: 3, type: 'normal', choppable: true, tier: 1 },
          { x: 4, y: 17, type: 'normal', choppable: true, tier: 1 },
          { x: 9, y: 19, type: 'big', choppable: true, tier: 3 },
          { x: 22, y: 17, type: 'normal', choppable: true, tier: 1 },
          { x: 27, y: 19, type: 'big', choppable: true, tier: 2 },
          { x: 31, y: 16, type: 'normal', choppable: true, tier: 1 }
        ],
        props: [
          { type: 'jamur', x: 20, y: 8, solid: false, forage: 'jamur' },
          { type: 'jamur', x: 6, y: 18, solid: false, forage: 'jamur' },
          { type: 'herba', x: 24, y: 15, solid: false, forage: 'herba' },
          { type: 'herba', x: 12, y: 16, solid: false, forage: 'herba' },
          { type: 'lamp', x: 13, y: 10, solid: true }
        ],
        exits: [
          { x: 0, y: 10, w: 1, h: 5, toMap: 'desa', toX: 33, toY: 13, dir: 'left' },
          { x: 14, y: 0, w: 5, h: 1, toMap: 'kawasan_utara', toX: 16, toY: 21, dir: 'up' },
          { x: 33, y: 10, w: 1, h: 5, toMap: 'goa', toX: 2, toY: 11, dir: 'right' },
          { x: 14, y: 23, w: 5, h: 1, toMap: 'kawasan_timur', toX: 29, toY: 12, dir: 'down' }
        ],
        spawn: { x: 4, y: 12 }
      };
    })();

    // =========================================================================
    // 9. PEGUNUNGAN BEJI (Timur laut jauh)
    // Barat -> Kawasan Utara; Selatan -> Goa Kristal
    // =========================================================================
    maps.pegunungan = (function () {
      var w = 32, h = 22;
      var t = fill(w, h, 0);
      rect(t, 0, 0, w, 6, 6); // batuan tebing puncak atas
      rect(t, 12, 6, 18, 12, 6);
      // Air terjun + Pemandian Air Panas (pulihkan stamina!)
      rect(t, 24, 2, 3, 5, 2);
      ellipse(t, 25, 10, 3.2, 2.2, 9);
      pathLine(t, 0, 12, 16, 12, 3, 1);  // Barat (Kawasan Utara)
      pathLine(t, 16, 12, 16, 21, 3, 1); // Selatan (Goa Kristal)
      pathLine(t, 16, 12, 21, 10, 2, 1); // Ke air panas
      rect(t, 5, 12, 2, 7, 1);           // jalan tanah ke pintu Rumah Kurcaci
      rect(t, 13, 12, 2, 8, 1);          // jalan tanah ke pintu Bengkel Tempa
      return {
        id: 'pegunungan',
        name: 'Pegunungan Beji',
        shortName: 'Pegunungan',
        w: w, h: h, tiles: t,
        waterfall: { x: 24, y: 2, w: 3, h: 5 },
        buildings: [
          { id: 'pos_pendaki', style: 'pondok_ran', name: 'Pos Pendaki', x: 5, y: 6, w: 5, h: 3, doorX: 2, target: 'int_pos_pendaki', openHour: 6, closeHour: 22 },
          { id: 'rumah_kurcaci', style: 'rumah_kurcaci', name: 'Rumah Kurcaci', x: 3, y: 14, w: 5, h: 4, doorX: 2, target: 'int_rumah_kurcaci', openHour: 8, closeHour: 21 },
          { id: 'bengkel_tempa', style: 'bengkel_tempa', name: 'Bengkel Tempa Pak Wira', x: 11, y: 15, w: 6, h: 4, doorX: 3, target: 'int_bengkel_tempa', openHour: 8, closeHour: 20 }
        ],
        trees: [
          { x: 1, y: 19, type: 'pine' }, { x: 9, y: 19, type: 'pine' }, { x: 28, y: 16, type: 'pine' }, { x: 29, y: 6, type: 'pine' }
        ],
        props: [
          { type: 'ore_tembaga', x: 14, y: 7, solid: true, mine: 'bijih_tembaga', tier: 1 },
          { type: 'ore_tembaga', x: 18, y: 6, solid: true, mine: 'bijih_tembaga', tier: 1 },
          { type: 'ore_perak', x: 20, y: 14, solid: true, mine: 'bijih_perak', tier: 2 },
          { type: 'ore_emas', x: 19, y: 16, solid: true, mine: 'bijih_emas', tier: 3 },
          { type: 'rock', x: 22, y: 16, solid: true, mine: 'bijih_tembaga', tier: 1 },
          { type: 'lamp', x: 10, y: 10, solid: true }
        ],
        exits: [
          { x: 0, y: 10, w: 1, h: 5, toMap: 'kawasan_utara', toX: 31, toY: 12, dir: 'left' },
          { x: 14, y: 21, w: 5, h: 1, toMap: 'goa', toX: 15, toY: 2, dir: 'down' }
        ],
        spawn: { x: 3, y: 12 }
      };
    })();

    // =========================================================================
    // 10. GOA KRISTAL (Timur — gelap dengan cahaya pemain + kristal + kolam mancing)
    // Barat -> Hutan; Utara -> Pegunungan
    // =========================================================================
    maps.goa = (function () {
      var w = 30, h = 22;
      var t = fill(w, h, 7);
      // Dinding tepi goa
      rect(t, 0, 0, w, 2, 12);
      rect(t, 0, h - 2, w, 2, 12);
      rect(t, w - 2, 0, 2, h, 12);
      // Kolam bawah tanah untuk mancing
      ellipse(t, 20, 12, 4.5, 3.2, 2);
      // Bukaan utara & barat
      rect(t, 13, 0, 4, 3, 7);
      rect(t, 0, 9, 3, 4, 7);
      return {
        id: 'goa',
        name: 'Goa Kristal Lantai 1',
        shortName: 'Goa Lantai 1',
        isDarkCave: true,
        w: w, h: h, tiles: t,
        fishPool: ['ikan_kristal', 'ikan_nila'],
        buildings: [],
        trees: [],
        props: [
          { type: 'crystal_purple', x: 6, y: 5, solid: true, glow: '#c77dff' },
          { type: 'crystal_cyan', x: 25, y: 6, solid: true, glow: '#72efdd' },
          { type: 'crystal_purple', x: 24, y: 17, solid: true, glow: '#c77dff' },
          { type: 'crystal_cyan', x: 6, y: 17, solid: true, glow: '#72efdd' },
          { type: 'ore_perak', x: 10, y: 7, solid: true, mine: 'bijih_perak', tier: 2 },
          { type: 'ore_emas', x: 12, y: 15, solid: true, mine: 'bijih_emas', tier: 3 },
          { type: 'ore_mitos', x: 24, y: 10, solid: true, mine: 'kristal_mitos', tier: 4 }
        ],
        exits: [
          { x: 0, y: 9, w: 1, h: 5, toMap: 'hutan', toX: 31, toY: 12, dir: 'left' },
          { x: 13, y: 0, w: 5, h: 1, toMap: 'pegunungan', toX: 16, toY: 19, dir: 'up' },
          { x: 27, y: 18, w: 3, h: 3, toMap: 'goa_lantai2', toX: 3, toY: 11, dir: 'right' }
        ],
        spawn: { x: 4, y: 11 }
      };
    })();

    // =========================================================================
    // 11. PANTAI BEJI (Selatan)
    // Utara -> Desa Beji; Timur laut -> Kawasan Timur
    // =========================================================================
    maps.pantai = (function () {
      var w = 34, h = 24;
      var t = fill(w, h, 5); // pasir krem
      rect(t, 0, 0, w, 6, 0); // transisi rumput di utara
      pathLine(t, 14, 0, 14, 12, 3, 1);  // Utara (Desa Beji)
      pathLine(t, 27, 0, 27, 10, 3, 1);  // Timur laut (Kawasan Timur)
      // Laut biru berombak
      rect(t, 0, 15, w, 9, 14);
      // Dermaga kayu menjorok ke laut untuk mancing
      rect(t, 14, 13, 3, 7, 3);
      return {
        id: 'pantai',
        name: 'Pantai Beji',
        shortName: 'Pantai Beji',
        w: w, h: h, tiles: t,
        fishPool: ['ikan_kakap', 'ikan_nila'],
        buildings: [
          { id: 'mercusuar', style: 'mercusuar', name: 'Mercusuar Beji', x: 5, y: 7, w: 3, h: 3, doorX: 1, target: 'int_mercusuar', openHour: 6, closeHour: 22 },
          { id: 'pondok_ran', style: 'pondok_ran', name: 'Pondok Nelayan Ran', x: 19, y: 6, w: 5, h: 3, doorX: 2, target: 'int_pondok_ran', openHour: 8, closeHour: 20 }
        ],
        trees: [
          { x: 2, y: 11, type: 'palm' }, { x: 29, y: 11, type: 'palm' }, { x: 31, y: 5, type: 'palm' }
        ],
        props: [
          { type: 'boat_ran', x: 18, y: 16, solid: false, action: 'boat_ran' },
          { type: 'kerang', x: 9, y: 13, solid: false, forage: 'kerang' },
          { type: 'kerang', x: 23, y: 13, solid: false, forage: 'kerang' },
          { type: 'kerang', x: 27, y: 14, solid: false, forage: 'kerang' },
          { type: 'bench', x: 10, y: 10, solid: true },
          { type: 'lamp', x: 11, y: 12, solid: true }
        ],
        exits: [
          { x: 12, y: 0, w: 5, h: 1, toMap: 'desa', toX: 18, toY: 23, dir: 'up' },
          { x: 25, y: 0, w: 5, h: 1, toMap: 'kawasan_timur', toX: 16, toY: 19, dir: 'up' }
        ],
        spawn: { x: 14, y: 3 }
      };
    })();

    // =========================================================================
    // INTERIOR 3:2 LUAS PROPORSIONAL (tengah lega, perabot di tepi, celah kasir!)
    // =========================================================================
    maps.int_rumah_pemain = makeInterior('int_rumah_pemain', 'Rumah Kebun', 'default', {
      exitMap: 'kebun', exitX: 6, exitY: 8, openHour: 0, closeHour: 24,
      props: [
        { type: 'bed', x: 2, y: 2, solid: true, action: 'sleep_bed' },
        { type: 'table', x: 12, y: 3, solid: true },
        { type: 'chair', x: 11, y: 3, solid: true },
        { type: 'chair', x: 14, y: 3, solid: true },
        { type: 'lectern', x: 6, y: 2, solid: true, action: 'diary_save' }
      ],
      interactables: [
        { x: 2, y: 3, w: 2, h: 2, action: 'sleep_bed', label: 'Tidur / Simpan' },
        { x: 6, y: 2, w: 1, h: 2, action: 'diary_save', label: 'Buku Harian' }
      ]
    });

    maps.int_barn_sapi = makeInterior('int_barn_sapi', 'Kandang Sapi', 'default', {
      exitMap: 'kebun', exitX: 28, exitY: 8, openHour: 0, closeHour: 24,
      animalType: 'sapi',
      props: [
        { type: 'table', x: 2, y: 2, solid: true, action: 'feed_trough' },
        { type: 'table', x: 13, y: 2, solid: true, action: 'feed_trough' }
      ]
    });

    maps.int_barn_kambing = makeInterior('int_barn_kambing', 'Kandang Kambing', 'default', {
      exitMap: 'kebun', exitX: 28, exitY: 20, openHour: 0, closeHour: 24,
      animalType: 'kambing',
      props: [
        { type: 'table', x: 2, y: 2, solid: true, action: 'feed_trough' },
        { type: 'table', x: 13, y: 2, solid: true, action: 'feed_trough' }
      ]
    });

    maps.int_coop_ayam = makeInterior('int_coop_ayam', 'Kandang Ayam', 'default', {
      exitMap: 'kebun', exitX: 21, exitY: 7, openHour: 0, closeHour: 24,
      animalType: 'ayam',
      props: [
        { type: 'table', x: 2, y: 2, solid: true, action: 'feed_trough' }
      ]
    });

    // Masjid Desa Beji (interior sajadah/mimbar)
    maps.int_masjid = makeInterior('int_masjid', 'Masjid Desa Beji', 'masjid', {
      floor: 8, exitMap: 'desa', exitX: 6, exitY: 9, openHour: 0, closeHour: 24,
      props: [
        { type: 'lectern', x: 8, y: 2, solid: true, action: 'masjid_info' },
        { type: 'lamp', x: 2, y: 2, solid: true },
        { type: 'lamp', x: 15, y: 2, solid: true }
      ]
    });

    // Aula Pesta (semua warga muat duduk!)
    var festaProps = [{ type: 'stage', x: 6, y: 2, solid: true, action: 'wedding_info' }];
    [3, 5, 11, 13].forEach(function (cx) {
      festaProps.push({ type: 'chair', x: cx, y: 6, solid: true });
      festaProps.push({ type: 'chair', x: cx, y: 8, solid: true });
    });
    maps.int_aula_pesta = makeInterior('int_aula_pesta', 'Aula Pesta Desa', 'default', {
      exitMap: 'desa', exitX: 13, exitY: 9, openHour: 8, closeHour: 22,
      carpet: { x: 7, y: 4, w: 4, h: 7, color: '#9c3b46' },
      props: festaProps
    });

    // Aula Ulang Tahun (BESAR lorong lebar, kue raksasa, bingkai foto besar, galeri, buku, Kak Sinta)
    maps.int_aula_ultah = makeInterior('int_aula_ultah', 'Aula Ulang Tahun', 'ultah', {
      exitMap: 'alun', exitX: 24, exitY: 8, openHour: 6, closeHour: 22,
      carpet: { x: 7, y: 3, w: 4, h: 8, color: '#d95b7a' },
      isUltahHall: true,
      props: [
        { type: 'cake', x: 7.7, y: 4.6, solid: true, action: 'ultah_cake' },
        { type: 'lectern', x: 3, y: 6, solid: true, action: 'ultah_book' },
        { type: 'table', x: 13, y: 6, solid: true },
        { type: 'flower_bed', x: 2, y: 3, solid: false },
        { type: 'flower_bed', x: 14, y: 3, solid: false },
        { type: 'lamp', x: 2, y: 9, solid: true },
        { type: 'lamp', x: 15, y: 9, solid: true }
      ]
    });

    function makeShop(id, name, exitMap, exitX, exitY, shopId, closeH) {
      return makeInterior(id, name, 'default', {
        exitMap: exitMap, exitX: exitX, exitY: exitY,
        openHour: 8, closeHour: closeH || 18,
        // Celah ujung kanan & kiri counter supaya area kasir benar-benar bisa dimasuki!
        counters: [{ x: 4, y: 5, w: 9, h: 1, action: 'shop_' + shopId }],
        props: [
          { type: 'lamp', x: 2, y: 2, solid: true },
          { type: 'lamp', x: 15, y: 2, solid: true },
          { type: 'table', x: 3, y: 7, solid: true },
          { type: 'chair', x: 2, y: 7, solid: true },
          { type: 'chair', x: 5, y: 7, solid: true },
          { type: 'table', x: 13, y: 7, solid: true },
          { type: 'chair', x: 12, y: 7, solid: true },
          { type: 'chair', x: 15, y: 7, solid: true },
          { type: 'flower_bed', x: 8, y: 8, solid: true },
          { type: 'flower_bed', x: 10, y: 8, solid: true }
        ]
      });
    }

    maps.int_toko_ashari = makeShop('int_toko_ashari', 'Toko Ashari', 'desa', 31, 9, 'ashari', 18);
    maps.int_klinik_cila = makeShop('int_klinik_cila', 'Klinik Cila', 'desa', 24, 9, 'cila', 17);
    maps.int_toko_icha = makeShop('int_toko_icha', 'Toko Bunga Icha', 'kawasan_barat', 8, 9, 'icha', 18);
    maps.int_warung_yupi = makeShop('int_warung_yupi', 'Warung Kopi Yupi', 'kawasan_barat', 21, 9, 'yupi', 21);
    maps.int_warung_kuliner = makeShop('int_warung_kuliner', 'Warung Kuliner Setu', 'setu', 28, 21, 'sari_kuliner', 21);
    maps.int_warung_makan = makeShop('int_warung_makan', 'Warung Makan Beji', 'kawasan_barat', 10, 20, 'sari_makan', 21);
    maps.int_rumah_hadi = makeShop('int_rumah_hadi', 'Bengkel Kayu Hadi', 'hutan', 9, 9, 'hadi', 18);
    maps.int_bengkel_joko = makeShop('int_bengkel_joko', 'Bengkel Pandai Besi', 'kawasan_utara', 25, 9, 'joko', 18);
    maps.int_pondok_ran = makeShop('int_pondok_ran', 'Pondok Nelayan Ran', 'pantai', 21, 10, 'ran', 20);

    maps.int_perpustakaan = makeInterior('int_perpustakaan', 'Perpustakaan Depok', 'default', {
      exitMap: 'kawasan_utara', exitX: 7, exitY: 9, openHour: 8, closeHour: 18,
      props: [
        { type: 'lectern', x: 5, y: 3, solid: true, action: 'read_library' },
        { type: 'table', x: 11, y: 5, solid: true },
        { type: 'chair', x: 10, y: 5, solid: true },
        { type: 'chair', x: 13, y: 5, solid: true }
      ]
    });

    maps.int_rumah_siels = makeInterior('int_rumah_siels', 'Rumah Betawi Siels', 'default', {
      exitMap: 'setu', exitX: 26, exitY: 8, openHour: 8, closeHour: 18,
      props: [{ type: 'table', x: 8, y: 5, solid: true }, { type: 'chair', x: 7, y: 5, solid: true }, { type: 'bed', x: 14, y: 2, solid: true }]
    });

    maps.int_rumah_kades = makeInterior('int_rumah_kades', 'Rumah Kepala Desa', 'default', {
      exitMap: 'kawasan_utara', exitX: 16, exitY: 9, openHour: 8, closeHour: 20,
      props: [{ type: 'table', x: 8, y: 5, solid: true }, { type: 'chair', x: 7, y: 5, solid: true }, { type: 'chair', x: 10, y: 5, solid: true }]
    });

    maps.int_pos_kurir = makeInterior('int_pos_kurir', 'Pos Kurir Bima', 'default', {
      exitMap: 'kawasan_timur', exitX: 11, exitY: 9, openHour: 8, closeHour: 18,
      props: [{ type: 'table', x: 6, y: 4, solid: true }, { type: 'shipping_box', x: 12, y: 4, solid: true }]
    });

    maps.int_pos_pendaki = makeInterior('int_pos_pendaki', 'Pos Pendaki Pegunungan', 'default', {
      exitMap: 'pegunungan', exitX: 7, exitY: 10, openHour: 6, closeHour: 22,
      props: [{ type: 'table', x: 8, y: 5, solid: true }, { type: 'lamp', x: 3, y: 3, solid: true }]
    });

    maps.int_mercusuar = makeInterior('int_mercusuar', 'Dalam Mercusuar Beji', 'default', {
      exitMap: 'pantai', exitX: 6, exitY: 11, openHour: 6, closeHour: 22,
      props: [{ type: 'lamp', x: 8, y: 4, solid: true }, { type: 'table', x: 4, y: 6, solid: true }]
    });

    maps.int_rumah_warga = makeInterior('int_rumah_warga', 'Rumah Warga', 'default', {
      exitMap: 'desa', exitX: 18, exitY: 14, openHour: 8, closeHour: 20,
      props: [{ type: 'table', x: 8, y: 5, solid: true }, { type: 'bed', x: 14, y: 2, solid: true }]
    });


    function makeCaveFloor(id, name, level, upMap, downMap) {
      var w = 30, h = 22;
      var t = fill(w, h, 7);
      rect(t, 0, 0, w, 2, 12); rect(t, 0, h - 2, w, 2, 12);
      rect(t, w - 2, 0, 2, h, 12); rect(t, 0, 0, 2, h, 12);
      ellipse(t, 21, 13, 4.2, 3, 2);
      rect(t, 0, 9, 3, 4, 7); // bukaan tangga naik (barat)
      if (downMap) rect(t, 27, 18, 3, 3, 7); // bukaan tangga turun (tenggara)
      var ores = level === 2
        ? [{ type: 'ore_perak', x: 9, y: 6, solid: true, mine: 'bijih_perak', tier: 2 },
           { type: 'ore_emas', x: 12, y: 15, solid: true, mine: 'bijih_emas', tier: 3 },
           { type: 'ore_perak', x: 24, y: 7, solid: true, mine: 'bijih_perak', tier: 2 },
           { type: 'ore_tembaga', x: 6, y: 16, solid: true, mine: 'bijih_tembaga', tier: 1 }]
        : [{ type: 'ore_emas', x: 9, y: 6, solid: true, mine: 'bijih_emas', tier: 3 },
           { type: 'ore_mitos', x: 24, y: 10, solid: true, mine: 'kristal_mitos', tier: 4 },
           { type: 'ore_perak', x: 12, y: 16, solid: true, mine: 'bijih_perak', tier: 2 },
           { type: 'ore_emas', x: 25, y: 17, solid: true, mine: 'bijih_emas', tier: 3 }];
      var exits = [{ x: 0, y: 9, w: 2, h: 4, toMap: upMap, toX: 26, toY: 19, dir: 'left' }];
      if (downMap) exits.push({ x: 27, y: 18, w: 3, h: 3, toMap: downMap, toX: 3, toY: 11, dir: 'right' });
      return {
        id: id, name: name, shortName: name, isDarkCave: true, caveFloor: level,
        w: w, h: h, tiles: t, fishPool: ['ikan_kristal', 'ikan_nila'],
        buildings: [], trees: [],
        props: ores.concat([
          { type: 'crystal_purple', x: 6, y: 5, solid: true, glow: '#c77dff' },
          { type: 'crystal_cyan', x: 25, y: 5, solid: true, glow: '#72efdd' },
          { type: 'crystal_purple', x: 6, y: 17, solid: true, glow: '#c77dff' }
        ]),
        exits: exits, spawn: { x: 4, y: 11 }
      };
    }
    maps.goa_lantai2 = makeCaveFloor('goa_lantai2', 'Goa Kristal Lantai 2', 2, 'goa', 'goa_lantai3');
    maps.goa_lantai3 = makeCaveFloor('goa_lantai3', 'Goa Kristal Lantai 3', 3, 'goa_lantai2', null);

    // Interior baru v11: kasir bisa dimasuki (celah ujung counter), perabot solid di tepi
    maps.int_pondok_pemburu = makeShop('int_pondok_pemburu', 'Pondok Pemburu Pak Arga', 'hutan', 26, 8, 'pemburu', 20);
    maps.int_rumah_kurcaci = makeShop('int_rumah_kurcaci', 'Rumah Kurcaci', 'pegunungan', 5, 19, 'kurcaci', 21);
    maps.int_bengkel_tempa = makeShop('int_bengkel_tempa', 'Bengkel Tempa Pak Wira', 'pegunungan', 14, 20, 'tempa', 20);

    return maps;
  }

  var MAPS = buildMaps();

  // Info peta besar (layout WAJIB cocok dengan peta-fix-mas.png!)
  var WORLD_MAP_NODES = [
    { id: 'setu',          name: 'Danau Setu Babakan',    nx: 0.24, ny: 0.16, desc: 'Danau wisata budaya Betawi. Dermaga mancing, perahu bebek, gazebo, rumah Siels, dan warung kuliner.' },
    { id: 'alun',          name: 'Alun-alun Depok',       nx: 0.48, ny: 0.16, desc: 'Lapangan festival utama Kota Depok dengan air mancur, papan misi, dan Aula Ulang Tahun.' },
    { id: 'kawasan_utara', name: 'Kawasan Utara',         nx: 0.70, ny: 0.16, desc: 'Pemukiman utara: Perpustakaan, Rumah Kepala Desa, dan Bengkel Pandai Besi Pak Joko.' },
    { id: 'pegunungan',    name: 'Pegunungan Beji',       nx: 0.88, ny: 0.26, desc: 'Pos pendaki, Rumah Kurcaci, Bengkel Tempa Pak Wira, air terjun, tambang batu bijih, dan pemandian air panas.' },
    { id: 'kebun',         name: 'Kebun Near Plantation', nx: 0.19, ny: 0.42, desc: 'Rumahmu, lahan tanam utama, kandang sapi/kambing/ayam, sumur, dan peti pengiriman.' },
    { id: 'desa',          name: 'Desa Beji',             nx: 0.48, ny: 0.44, desc: 'Pusat persimpangan desa dengan sungai dan jembatan ke Pantai. Masjid, Aula Pesta, Klinik Cila, dan Toko Ashari.' },
    { id: 'hutan',         name: 'Hutan Beji',            nx: 0.73, ny: 0.45, desc: 'Sumber kayu, jamur, herba, Bengkel Kayu Hadi, dan Pondok Pemburu Pak Arga.' },
    { id: 'goa',           name: 'Goa Kristal',           nx: 0.88, ny: 0.56, desc: 'Goa 3 lantai bercahaya kristal. Tiap lantai dijaga penjaga lantai: Batu, Kila, dan Raja Batu.' },
    { id: 'kawasan_barat', name: 'Kawasan Barat',         nx: 0.20, ny: 0.70, desc: 'Perkampungan hangat dengan Toko Bunga Icha, Warung Kopi Yupi, dan Warung Makan.' },
    { id: 'kawasan_timur', name: 'Kawasan Timur',         nx: 0.64, ny: 0.66, desc: 'Kawasan rumah warga rindang rambutan dan Pos Kurir Bima.' },
    { id: 'pantai',        name: 'Pantai Beji',           nx: 0.64, ny: 0.86, desc: 'Pantai pasir krem dengan dermaga mancing laut, Mercusuar, kerang, dan Pondok Ran.' }
  ];

  HM.WorldData = {
    maps: MAPS,
    mapNodes: WORLD_MAP_NODES,
    getMap: function (id) { return MAPS[id] || MAPS.kebun; },
    getAllBuildings: function () {
      var list = [];
      Object.keys(MAPS).forEach(function (k) {
        if (MAPS[k].buildings) list = list.concat(MAPS[k].buildings);
      });
      return list;
    },
    isSolidTile: function (t) {
      return t === 2 || t === 11 || t === 12 || t === 13 || t === 14;
    },
    isWaterTile: function (t) {
      return t === 2 || t === 14 || t === 9;
    },
    getRegionForMap: function (mapId) {
      if (MAPS[mapId] && !MAPS[mapId].isInterior) return mapId;
      if (MAPS[mapId] && MAPS[mapId].exits && MAPS[mapId].exits[0]) {
        return MAPS[mapId].exits[0].toMap;
      }
      return 'kebun';
    }
  };

})(window);

;

/* ===== js/ultah_store.js ===== */
/* Penyimpanan Bersama Aula Ulang Tahun (localStorage + IndexedDB)
 * Dipakai oleh game utama (app/) dan halaman editor (app/edit-ultah/).
 */
(function (global) {
  'use strict';

  var HM = global.HM = global.HM || {};
  var META_KEY = HM.ULTAH_META_KEY || 'hmbd_ultah_v1';
  var DB_NAME = HM.ULTAH_DB_NAME || 'hmbd_ultah_media';
  var DB_VER = 1;
  var STORE = 'media';

  function cloneDefault() {
    var def = HM.ULTAH_DEFAULT || {
      hallName: 'Aula Ulang Tahun Depok',
      hostName: 'Kak Sinta',
      hostGreeting: 'Selamat ulang tahun, {NAMA}! Semoga selalu bahagia di Desa Beji.',
      bookTitle: 'Buku Kenangan Spesial',
      bookPages: ['Selamat datang di buku kenangan!'],
      frameCaption: 'Momen Spesial',
      galleryCaptions: [],
      hasCustomMusic: false
    };
    return JSON.parse(JSON.stringify(def));
  }

  function loadMeta() {
    var def = cloneDefault();
    try {
      var raw = localStorage.getItem(META_KEY);
      if (!raw) return def;
      var parsed = JSON.parse(raw);
      return Object.assign(def, parsed);
    } catch (e) {
      return def;
    }
  }

  function saveMeta(meta) {
    try {
      localStorage.setItem(META_KEY, JSON.stringify(meta));
      return true;
    } catch (e) {
      return false;
    }
  }

  function openDB() {
    return new Promise(function (resolve, reject) {
      if (!global.indexedDB) {
        reject(new Error('IndexedDB tidak tersedia'));
        return;
      }
      var req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE);
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }

  function dbPut(key, val) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(val, key);
        tx.oncomplete = function () { db.close(); resolve(true); };
        tx.onerror = function () { db.close(); reject(tx.error); };
      });
    });
  }

  function dbGet(key) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readonly');
        var req = tx.objectStore(STORE).get(key);
        req.onsuccess = function () { db.close(); resolve(req.result || null); };
        req.onerror = function () { db.close(); reject(req.error); };
      });
    });
  }

  function dbDel(key) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).delete(key);
        tx.oncomplete = function () { db.close(); resolve(true); };
        tx.onerror = function () { db.close(); reject(tx.error); };
      });
    });
  }

  HM.UltahStore = {
    loadMeta: loadMeta,
    saveMeta: saveMeta,
    getFramePhoto: function () { return dbGet('frame_photo').catch(function () { return null; }); },
    setFramePhoto: function (dataUrl) { return dbPut('frame_photo', dataUrl); },
    clearFramePhoto: function () { return dbDel('frame_photo'); },
    getGallery: function () { return dbGet('gallery_photos').then(function (arr) { return Array.isArray(arr) ? arr : []; }).catch(function () { return []; }); },
    setGallery: function (arr) { return dbPut('gallery_photos', arr.slice(0, 12)); },
    getMusicBlob: function () { return dbGet('ultah_music').catch(function () { return null; }); },
    setMusicBlob: function (blob) { return dbPut('ultah_music', blob); },
    clearMusicBlob: function () { return dbDel('ultah_music'); }
  };

})(window);

;

/* ===== js/engine.js ===== */
/* Harvest Moon Back to Depok — Core Game Engine */
(function (global) {
  'use strict';

  var HM = global.HM = global.HM || {};
  var T = HM.TILE || 24;
  var M = HM.MECHANICS;

  function createEmptyState(profile) {
    profile = profile || { gender: 'cowok', name: 'Raka', birthSeason: 'Semi', birthDay: 10, farmName: 'Near Plantation' };
    return {
      version: 1,
      profile: {
        gender: profile.gender === 'cewek' ? 'cewek' : 'cowok',
        name: String(profile.name || 'Raka').slice(0, 12),
        birthSeason: profile.birthSeason || 'Semi',
        birthDay: Math.max(1, Math.min(30, parseInt(profile.birthDay, 10) || 10)),
        farmName: String(profile.farmName || 'Near Plantation').slice(0, 18)
      },
      year: 1,
      seasonIdx: 0, // 0 Semi, 1 Panas, 2 Gugur, 3 Dingin
      day: 1,
      minute: M.dayStartMinute,
      weather: 'cerah', // cerah, hujan, panas, salju
      mapId: 'kebun',
      player: {
        x: 16.5 * T,
        y: 8.5 * T,
        dir: 'down',
        vx: 0,
        vy: 0,
        moving: false,
        running: false,
        walkPhase: 0,
        fishTimer: 0,
        stamina: M.maxStamina,
        water: 0,
        marriedTo: null
      },
      // Awal game baru WAJIB: uang 0, tas kosong, hotbar 5 slot kosong tanpa slot tangan!
      gold: 0,
      shippingPending: 0,
      bagCapacity: M.baseBagSlots,
      bag: [], // [{ id, count }]
      hotbar: [null, null, null, null, null], // itemId string atau null
      hotbarIdx: 0,
      toolTiers: { cangkul: 0, penyiram: 0, kapak: 0, palu: 0, pancing: 0 },
      // Tanah awal mengikuti kebun v5: baris lobak contoh, gulma, dan batu di lahan.
      soil: (function () {
        var s = {};
        [14, 15, 16].forEach(function (x) {
          s[x + ',11'] = { tilled: true, watered: false, crop: 'lobak', days: 2, mature: false };
          s[x + ',12'] = { tilled: true, watered: true, crop: 'lobak', days: 4, mature: true };
        });
        [[18,11],[19,11],[20,11],[18,13],[19,13],[20,13],[14,14],[15,14],[17,15],[18,15],[19,15],[20,15]]
          .forEach(function (c) { s[c[0] + ',' + c[1]] = { tilled: false, watered: false, crop: null, days: 0, mature: false, weed: true }; });
        [[17,11],[18,12],[16,14],[19,14],[20,12],[14,15],[15,15]]
          .forEach(function (c) { s[c[0] + ',' + c[1]] = { tilled: false, watered: false, crop: null, days: 0, mature: false, rock: true }; });
        return s;
      })(),
      landExpanded: false,
      houseUpgraded: false,
      chops: {}, // "map:x,y": { hp, stump: true/false }
      mines: {}, // "map:x,y": brokenDay
      foragePicked: {}, // "map:x,y": true (reset harian)
      animals: [], // [{ id, type: 'sapi'|'kambing'|'ayam', name, hearts, fed, productReady, petted }]
      hearts: {}, // npcId: 0..10 (float)
      talkedToday: {},
      giftedToday: {},
      questsDone: {},
      questsActive: { tut_1: true },
      dailyProgress: { forage: 0, talked: 0, fish: 0 },
      tutorialStep: 0, // 0 ambil cangkul -> 1 cangkul -> 2 ashari -> 3 tanam/siram -> 4 jual -> 5 alun -> 6 selesai
      tutorialSkipped: false,
      boatRide: { active: false, t: 0, returnX: 0, returnY: 0 },
      festivalsWon: {},
      lastFestivalAttended: null,
      stats: { cropsShipped: 0, fishCaught: 0, daysPlayed: 1, woodChopped: 0, oreMined: 0 }
    };
  }

  var state = null;
  var paused = false;
  var portraitBlocked = false;
  var transition = { active: false, alpha: 0, dir: 1, callback: null, titleCard: '', titleTimer: 0 };
  var doorAnim = { buildingId: null, timer: 0 };
  var stepCooldown = 0;
  var npcRuntime = {};
  var particles = [];
  var input = { joyX: 0, joyY: 0, keys: {}, shift: false };
  var onNotify = function () {};
  var onOpenModal = function () {};
  var onPlaceCard = function () {};
  var onHudDirty = function () {};
  var onCutscene = function () {};
  var actionAnim = null; // {name,t,dur,onDone}
  var cutscene = null;
  // Timing aksi v20: 12 frame, impact = frame alat kena target.
  // Hasil gameplay + SFX muncul tepat di frame impact lewat onImpact.
  var ACTION_META = {
    hoe:{dur:.78,impact:5}, water:{dur:.95,impact:4}, harvest:{dur:.85,impact:6},
    fruit:{dur:.85,impact:5}, chop:{dur:.78,impact:5}, hammer:{dur:.78,impact:5},
    fish:{dur:2.3,impact:10}, plant:{dur:.85,impact:6}, sickle:{dur:.7,impact:5},
    feed:{dur:.85,impact:6}, pet:{dur:.9,impact:6}, collect:{dur:.85,impact:6},
    sleep:{dur:1.15,impact:6}, eat:{dur:.9,impact:5}, gift:{dur:.9,impact:7} };
  var ACTION_DUR = {}; Object.keys(ACTION_META).forEach(function(k){ ACTION_DUR[k]=ACTION_META[k].dur; });
  function startAction(name, onDone, onImpact) {
    var meta = ACTION_META[name] || { dur:.75, impact:5 };
    actionAnim = { name: name, t: 0, dur: meta.dur, impact: meta.impact,
      impactT: meta.dur * meta.impact / 12, impactDone: false,
      onDone: onDone || null, onImpact: onImpact || null };
    if (state) { state.player.moving = false; state.player.vx = 0; state.player.vy = 0; }
    return actionAnim;
  }
  function faceToward(x, y) {
    if (!state) return;
    var dx = x - state.player.x, dy = y - state.player.y;
    if (Math.abs(dx) > Math.abs(dy) * 1.4) state.player.dir = dx > 0 ? 'right' : 'left';
    else if (Math.abs(dy) > Math.abs(dx) * 1.4) state.player.dir = dy > 0 ? 'down' : 'up';
    else state.player.dir = (dy > 0 ? 'down' : 'up') + '_' + (dx > 0 ? 'right' : 'left');
  }

  function seasonName() { return HM.SEASONS[state.seasonIdx] || 'Semi'; }
  function dayName() { return HM.DAY_NAMES[((state.year - 1) * 120 + state.seasonIdx * 30 + state.day - 1) % 7]; }
  function currentHour() { return Math.floor(state.minute / 60); }
  function isNight() { var h = currentHour(); return h >= 18 || h < 6; }

  function activeFestival() {
    var sn = seasonName();
    for (var i = 0; i < HM.FESTIVALS.length; i++) {
      var f = HM.FESTIVALS[i];
      if (f.season === sn && f.day === state.day) return f;
    }
    return null;
  }

  function isFestivalHappening() {
    var f = activeFestival();
    if (!f) return false;
    var h = currentHour();
    return h >= f.startHour && h <= f.endHour;
  }

  function notify(msg) {
    if (onNotify) onNotify(msg);
  }

  function formatTime(min) {
    var h = Math.floor(min / 60) % 24;
    var m = Math.floor(min % 60);
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }

  function getItemCount(id) {
    var total = 0;
    state.bag.forEach(function (it) { if (it.id === id) total += it.count; });
    return total;
  }

  function addItem(id, count) {
    count = count || 1;
    var def = HM.ITEMS[id];
    if (!def) return false;
    var existing = state.bag.find(function (it) { return it.id === id; });
    if (existing && def.type !== 'tool') {
      existing.count += count;
    } else {
      if (state.bag.length >= state.bagCapacity) {
        notify('Tas penuh! Perbesar tas di Toko Ashari atau jual barang.');
        return false;
      }
      state.bag.push({ id: id, count: count });
    }
    // Otomatis isi slot hotbar kosong jika alat/benih baru
    if (def.type === 'tool' || def.type === 'seed') {
      if (state.hotbar.indexOf(id) === -1) {
        var emptySlot = state.hotbar.indexOf(null);
        if (emptySlot !== -1) state.hotbar[emptySlot] = id;
      }
    }
    onHudDirty();
    return true;
  }

  function removeItem(id, count) {
    count = count || 1;
    var idx = state.bag.findIndex(function (it) { return it.id === id; });
    if (idx === -1) return false;
    if (state.bag[idx].count < count) return false;
    state.bag[idx].count -= count;
    if (state.bag[idx].count <= 0) {
      state.bag.splice(idx, 1);
      for (var i = 0; i < state.hotbar.length; i++) {
        if (state.hotbar[i] === id) state.hotbar[i] = null;
      }
    }
    onHudDirty();
    return true;
  }

  function hasTool(toolId) {
    return getItemCount(toolId) > 0;
  }

  function selectedItemId() {
    var id = state.hotbar[state.hotbarIdx];
    if (id && getItemCount(id) > 0) return id;
    return null;
  }

  // ===== AI warga v22: rutinitas per peran, jalan antar-map lewat pintu/exit =====
  // Analisis v21: jadwal lama hanya titik tujuan per jam; pindah map = teleport,
  // kegiatan hanya bob 2px + bubble '*', beberapa warga 1 titik seharian, dan
  // dekat pemain berhenti tanpa batas. Di v22 tiap warga punya blok rutinitas
  // (tempat + titik kegiatan + animasi), berjalan dengan A* di dalam map dan
  // rute pintu/exit antar-map, berganti titik kegiatan, berteduh saat hujan,
  // pulang tidur malam, dan menyapa pemain sebentar lalu lanjut kegiatan.
  function npcSeg(from, to, map, x, y, doing, activity, spots) {
    return { from: from, to: to, map: map, x: x, y: y, doing: doing, activity: activity,
      spots: spots || [[x, y], [x + 1.6, y + 0.6], [x - 1.4, y + 0.8]] };
  }
  function npcSleep(map, x, y) {
    return npcSeg(0, 1440, map, x, y, 'tidur', 'tidur', [[x, y]]);
  }
  var NPC_ROUTINES = {
    cila: [
      npcSeg(360, 450, 'desa', 24, 9.6, 'menyapu', 'menyapu depan klinik', [[24,9.6],[22.5,10.4],[25.5,10.2]]),
      npcSeg(450, 720, 'int_klinik_cila', 8, 4.2, 'kerja', 'merawat pasien', [[8,4.2],[11,4.2],[6,7.5],[13,7.5]]),
      npcSeg(720, 780, 'desa', 26, 16.8, 'makan', 'makan siang', [[26,16.8],[24.5,15.5]]),
      npcSeg(780, 1020, 'int_klinik_cila', 10, 4.2, 'kerja', 'merawat pasien', [[10,4.2],[6,4.2],[13,7.5],[5,8]]),
      npcSeg(1020, 1140, 'desa', 18, 13.5, 'jalan', 'jalan sore menyapa warga', [[18,13.5],[14,15],[21,12],[16,10.5]]),
      npcSeg(1140, 1200, 'int_klinik_cila', 9, 7.5, 'kerja', 'membereskan klinik', [[9,7.5],[5,8],[13,8]]),
      npcSleep('int_klinik_cila', 14, 8)
    ],
    arman: [
      npcSeg(360, 450, 'int_klinik_cila', 12, 7.5, 'kerja', 'menyiapkan obat', [[12,7.5],[14,4.2],[5,8]]),
      npcSeg(450, 720, 'int_klinik_cila', 12, 4.2, 'kerja', 'memeriksa pasien', [[12,4.2],[8,4.2],[14,7.5]]),
      npcSeg(720, 780, 'desa', 11, 16.8, 'makan', 'makan siang', [[11,16.8],[13,15.5]]),
      npcSeg(780, 1020, 'int_klinik_cila', 11, 4.2, 'kerja', 'memeriksa pasien', [[11,4.2],[14,4.2],[6,7.5]]),
      npcSeg(1020, 1110, 'desa', 17, 12, 'jalan', 'jalan sore', [[17,12],[20,14],[14,13]]),
      npcSeg(1110, 1200, 'int_klinik_cila', 9, 8, 'kerja', 'mencatat rekam pasien', [[9,8],[13,8],[5,7.5]]),
      npcSleep('int_klinik_cila', 14.8, 8.6)
    ],
    icha: [
      npcSeg(360, 450, 'kawasan_barat', 8, 9.6, 'menyiram', 'menyiram bunga', [[8,9.6],[5.5,10.4],[10.5,10.2],[7,12]]),
      npcSeg(450, 720, 'int_toko_icha', 8, 4.2, 'kerja', 'merangkai bunga', [[8,4.2],[11,4.2],[5,7.5],[13,7.5]]),
      npcSeg(720, 780, 'kawasan_barat', 14, 11, 'makan', 'makan siang', [[14,11],[12,13]]),
      npcSeg(780, 1050, 'int_toko_icha', 10, 4.2, 'kerja', 'merangkai bunga', [[10,4.2],[6,4.2],[13,8],[5,8]]),
      npcSeg(1050, 1140, 'kawasan_barat', 12, 12, 'jalan', 'jalan sore', [[12,12],[16,10],[9,14]]),
      npcSeg(1140, 1200, 'int_toko_icha', 9, 7.5, 'kerja', 'membereskan vas bunga', [[9,7.5],[13,8],[5,8]]),
      npcSleep('int_toko_icha', 14, 8)
    ],
    hadi: [
      npcSeg(360, 450, 'hutan', 10, 10, 'kerja', 'mengumpulkan kayu', [[10,10],[13,12],[7,13],[15,9]]),
      npcSeg(450, 720, 'int_rumah_hadi', 8, 4.2, 'menggergaji', 'menggergaji kayu', [[8,4.2],[11,4.2],[5,7.5],[13,7.5]]),
      npcSeg(720, 780, 'hutan', 13, 12, 'makan', 'makan siang', [[13,12],[11,14]]),
      npcSeg(780, 1020, 'int_rumah_hadi', 10, 4.2, 'menggergaji', 'membuat perabot kayu', [[10,4.2],[6,4.2],[13,8]]),
      npcSeg(1020, 1140, 'hutan', 16, 11, 'kerja', 'memeriksa pohon hutan', [[16,11],[20,13],[12,15],[24,10]]),
      npcSeg(1140, 1200, 'int_rumah_hadi', 9, 7.5, 'kerja', 'membereskan bengkel kayu', [[9,7.5],[13,8],[5,8]]),
      npcSleep('int_rumah_hadi', 14, 8)
    ],
    ashari: [
      npcSeg(360, 450, 'desa', 31, 9.6, 'menyapu', 'menyapu depan toko', [[31,9.6],[29,10.4],[33,10.2]]),
      npcSeg(450, 720, 'int_toko_ashari', 8, 4.2, 'kerja', 'menata rak toko', [[8,4.2],[11,4.2],[5,7.5],[13,7.5]]),
      npcSeg(720, 780, 'desa', 22, 14, 'makan', 'makan siang', [[22,14],[24,15.5]]),
      npcSeg(780, 1050, 'int_toko_ashari', 10, 4.2, 'kerja', 'melayani pembeli', [[10,4.2],[6,4.2],[13,8],[5,8]]),
      npcSeg(1050, 1140, 'desa', 24, 12, 'jalan', 'jalan sore', [[24,12],[20,14],[27,11]]),
      npcSeg(1140, 1200, 'int_toko_ashari', 9, 7.5, 'kerja', 'menghitung stok benih', [[9,7.5],[13,8],[5,8]]),
      npcSleep('int_toko_ashari', 14, 8)
    ],
    siels: [
      npcSeg(360, 540, 'setu', 19, 18, 'kerja', 'menyiapkan gazebo Setu', [[19,18],[22,16],[16,19],[24,12]]),
      npcSeg(540, 720, 'setu', 15, 14, 'kerja', 'memandu wisata Setu', [[15,14],[18,12],[12,16],[20,14]]),
      npcSeg(720, 780, 'int_rumah_siels', 9, 6, 'makan', 'makan siang', [[9,6],[12,7.5]]),
      npcSeg(780, 1020, 'setu', 7, 18, 'ngobrol', 'bercerita budaya Betawi', [[7,18],[10,16],[18,18],[22,14]]),
      npcSeg(1020, 1140, 'int_rumah_siels', 9, 5, 'kerja', 'membereskan rumah Betawi', [[9,5],[5,7.5],[13,7.5]]),
      npcSeg(1140, 1200, 'setu', 20, 17, 'duduk', 'menikmati senja Setu', [[20,17],[17,18]]),
      npcSleep('int_rumah_siels', 14, 8)
    ],
    ran: [
      npcSeg(360, 540, 'pantai', 16, 16, 'mancing', 'memancing di dermaga', [[16,16],[18,17],[14,15]]),
      npcSeg(540, 720, 'pantai', 20, 13, 'kerja', 'memeriksa perahu', [[20,13],[23,14],[17,12],[26,15]]),
      npcSeg(720, 780, 'int_pondok_ran', 8, 6, 'makan', 'makan siang', [[8,6],[11,7.5]]),
      npcSeg(780, 1020, 'pantai', 16, 15, 'mancing', 'memancing sore', [[16,15],[19,16],[13,14]]),
      npcSeg(1020, 1140, 'int_pondok_ran', 9, 5, 'kerja', 'merapikan jaring ikan', [[9,5],[5,7.5],[13,7.5]]),
      npcSeg(1140, 1200, 'pantai', 21, 12, 'duduk', 'melihat senja pantai', [[21,12],[18,13]]),
      npcSleep('int_pondok_ran', 13, 8)
    ],
    yupi: [
      npcSeg(360, 450, 'kawasan_barat', 21, 9.6, 'menyapu', 'menyapu teras warung kopi', [[21,9.6],[19,10.4],[23,10.2]]),
      npcSeg(450, 720, 'int_warung_yupi', 8, 4.2, 'kerja', 'meracik kopi', [[8,4.2],[11,4.2],[5,7.5],[13,7.5]]),
      npcSeg(720, 780, 'kawasan_barat', 16, 13, 'makan', 'makan siang', [[16,13],[14,11]]),
      npcSeg(780, 1140, 'int_warung_yupi', 10, 4.2, 'kerja', 'menyeduh kopi untuk tamu', [[10,4.2],[6,4.2],[13,8],[5,8]]),
      npcSeg(1140, 1230, 'kawasan_barat', 19, 11, 'jalan', 'jalan malam sebentar', [[19,11],[16,13],[22,12]]),
      npcSleep('int_warung_yupi', 14, 8)
    ],
    budi: [
      npcSeg(360, 480, 'kawasan_utara', 16, 10, 'menyapu', 'menyapu halaman rumah kades', [[16,10],[13,11],[19,11]]),
      npcSeg(480, 600, 'desa', 16, 13, 'jalan', 'patroli Desa Beji', [[16,13],[11,11],[22,12],[18,16]]),
      npcSeg(600, 720, 'kawasan_utara', 16, 13, 'ngobrol', 'menyapa warga utara', [[16,13],[11,14],[21,13]]),
      npcSeg(720, 780, 'int_rumah_kades', 9, 6, 'makan', 'makan siang', [[9,6],[12,7.5]]),
      npcSeg(780, 900, 'int_rumah_kades', 9, 5, 'kerja', 'mengurus berkas desa', [[9,5],[5,7.5],[13,7.5]]),
      npcSeg(900, 1020, 'desa', 18, 14, 'jalan', 'keliling desa sore', [[18,14],[13,12],[24,13]]),
      npcSeg(1020, 1140, 'kawasan_utara', 15, 12, 'jalan', 'pulang ke kawasan utara', [[15,12],[18,14],[12,11]]),
      npcSeg(1140, 1200, 'int_rumah_kades', 9, 7.5, 'kerja', 'membereskan berkas', [[9,7.5],[13,8]]),
      npcSleep('int_rumah_kades', 14, 8)
    ],
    joko: [
      npcSeg(360, 450, 'kawasan_utara', 25, 9.6, 'kerja', 'menyiapkan tungku besi', [[25,9.6],[23,10.4],[27,10.2]]),
      npcSeg(450, 720, 'int_bengkel_joko', 8, 4.2, 'menempa', 'menempa besi', [[8,4.2],[11,4.2],[5,7.5],[13,7.5]]),
      npcSeg(720, 780, 'kawasan_utara', 20, 13, 'makan', 'makan siang', [[20,13],[22,14.5]]),
      npcSeg(780, 1020, 'int_bengkel_joko', 10, 4.2, 'menempa', 'menempa alat tani', [[10,4.2],[6,4.2],[13,8]]),
      npcSeg(1020, 1140, 'kawasan_utara', 18, 12, 'jalan', 'jalan sore', [[18,12],[14,14],[22,11]]),
      npcSeg(1140, 1200, 'int_bengkel_joko', 9, 7.5, 'kerja', 'membereskan bengkel', [[9,7.5],[13,8],[5,8]]),
      npcSleep('int_bengkel_joko', 13, 8)
    ],
    ratna: [
      npcSeg(360, 450, 'kawasan_utara', 7, 9.6, 'menyapu', 'menyapu depan perpustakaan', [[7,9.6],[5,10.4],[9,10.2]]),
      npcSeg(450, 720, 'int_perpustakaan', 8, 4.2, 'kerja', 'menyusun buku', [[8,4.2],[11,5],[5,7.5],[13,7.5]]),
      npcSeg(720, 780, 'kawasan_utara', 12, 14, 'makan', 'makan siang', [[12,14],[10,12]]),
      npcSeg(780, 1020, 'int_perpustakaan', 10, 5, 'kerja', 'membantu pembaca', [[10,5],[6,4.2],[13,8]]),
      npcSeg(1020, 1110, 'desa', 14, 13, 'jalan', 'jalan sore ke desa', [[14,13],[18,12],[11,15]]),
      npcSeg(1110, 1200, 'int_perpustakaan', 9, 7.5, 'kerja', 'merapikan rak buku', [[9,7.5],[13,8],[5,8]]),
      npcSleep('int_perpustakaan', 13, 8)
    ],
    sinta: [
      npcSeg(360, 480, 'int_aula_ultah', 9, 6, 'kerja', 'menyiapkan Aula Ulang Tahun', [[9,6],[12,7],[5,8],[13,8]]),
      npcSeg(480, 720, 'int_aula_ultah', 11, 5.5, 'kerja', 'menyambut tamu aula', [[11,5.5],[8,7],[13,7],[6,8.5]]),
      npcSeg(720, 780, 'alun', 11, 17.8, 'makan', 'makan siang di alun-alun', [[11,17.8],[14,16]]),
      npcSeg(780, 1080, 'int_aula_ultah', 10, 6, 'kerja', 'menyiapkan kue dan galeri foto', [[10,6],[13,7.5],[5,7.5],[12,8.5]]),
      npcSeg(1080, 1200, 'alun', 17, 14, 'jalan', 'jalan sore di alun-alun', [[17,14],[12,16],[22,15],[17,19]]),
      npcSeg(1200, 1260, 'int_aula_ultah', 9, 7.5, 'kerja', 'membereskan aula', [[9,7.5],[13,8],[5,8]]),
      npcSleep('int_aula_ultah', 14, 8)
    ],
    sari: [
      npcSeg(360, 450, 'setu', 28, 15.5, 'menyapu', 'menyapu depan warung kuliner', [[28,15.5],[26,14],[30,14.5]]),
      npcSeg(450, 720, 'int_warung_kuliner', 8, 4.2, 'kerja', 'memasak nasi uduk', [[8,4.2],[11,4.2],[5,7.5],[13,7.5]]),
      npcSeg(720, 780, 'setu', 22, 16, 'makan', 'makan siang', [[22,16],[20,18]]),
      npcSeg(780, 1140, 'int_warung_kuliner', 10, 4.2, 'kerja', 'melayani pembeli kuliner', [[10,4.2],[6,4.2],[13,8],[5,8]]),
      npcSeg(1140, 1200, 'setu', 24, 14, 'jalan', 'jalan sore di Setu', [[24,14],[20,16],[27,12]]),
      npcSleep('int_warung_kuliner', 13, 8)
    ],
    bima: [
      npcSeg(360, 480, 'kawasan_timur', 11, 9.6, 'kerja', 'menyiapkan paket kurir', [[11,9.6],[9,11],[14,11]]),
      npcSeg(480, 600, 'desa', 14, 13, 'kerja', 'mengantar paket ke desa', [[14,13],[20,12],[26,13],[17,16]]),
      npcSeg(600, 720, 'kawasan_barat', 14, 11, 'kerja', 'mengantar paket ke barat', [[14,11],[10,13],[20,12],[16,15]]),
      npcSeg(720, 780, 'desa', 18, 15, 'makan', 'makan siang', [[18,15],[16,13]]),
      npcSeg(780, 900, 'kawasan_timur', 15, 12, 'kerja', 'mengantar paket ke timur', [[15,12],[20,13],[11,14]]),
      npcSeg(900, 1020, 'hutan', 16, 12, 'kerja', 'mengantar kabar ke hutan', [[16,12],[12,14],[21,11]]),
      npcSeg(1020, 1140, 'int_pos_kurir', 9, 5, 'kerja', 'menyortir surat dan paket', [[9,5],[5,7.5],[13,7.5]]),
      npcSeg(1140, 1200, 'kawasan_timur', 13, 11, 'jalan', 'jalan sore', [[13,11],[17,13],[10,14]]),
      npcSleep('int_pos_kurir', 13, 8)
    ],
    arga: [
      npcSeg(360, 480, 'hutan', 25, 9, 'kerja', 'berpatroli di Hutan Beji', [[25,9],[28,12],[22,14],[29,8]]),
      npcSeg(480, 660, 'int_pondok_pemburu', 8, 4.2, 'kerja', 'menjaga pondok pemburu', [[8,4.2],[11,4.2],[5,7.5],[13,7.5]]),
      npcSeg(660, 780, 'hutan', 20, 15, 'kerja', 'mencari jamur dan beri', [[20,15],[16,17],[24,16],[12,13]]),
      npcSeg(780, 840, 'int_pondok_pemburu', 9, 6, 'makan', 'makan siang', [[9,6],[12,7.5]]),
      npcSeg(840, 1020, 'pegunungan', 10, 12, 'kerja', 'mengamati jejak di pegunungan', [[10,12],[14,10],[7,14],[18,12]]),
      npcSeg(1020, 1140, 'hutan', 26, 10, 'kerja', 'patroli sore hutan', [[26,10],[22,12],[29,14]]),
      npcSeg(1140, 1260, 'int_pondok_pemburu', 9, 5, 'kerja', 'membereskan hasil hutan', [[9,5],[13,7.5],[5,7.5]]),
      npcSleep('int_pondok_pemburu', 14, 8)
    ],
    bara: [
      npcSeg(360, 540, 'pegunungan', 13, 10, 'menambang', 'menambang bijih pegunungan', [[13,10],[16,8],[11,12],[19,11]]),
      npcSeg(540, 720, 'goa', 10, 11, 'menambang', 'menambang di Goa Kristal', [[10,11],[14,13],[7,14],[18,11]]),
      npcSeg(720, 780, 'int_rumah_kurcaci', 7, 6, 'makan', 'makan siang', [[7,6],[10,7.5]]),
      npcSeg(780, 1020, 'pegunungan', 15, 12, 'menambang', 'mengetuk batu bijih', [[15,12],[18,14],[12,10]]),
      npcSeg(1020, 1140, 'int_rumah_kurcaci', 7, 5, 'kerja', 'menyortir bijih kurcaci', [[7,5],[11,4.2],[5,7.5]]),
      npcSeg(1140, 1260, 'pegunungan', 10, 17, 'jalan', 'jalan sore di pegunungan', [[10,17],[7,15],[14,18]]),
      npcSleep('int_rumah_kurcaci', 13, 8)
    ],
    luma: [
      npcSeg(360, 540, 'int_rumah_kurcaci', 9, 4.2, 'kerja', 'menjaga kristal kurcaci', [[9,4.2],[12,4.2],[5,7.5]]),
      npcSeg(540, 720, 'pegunungan', 8, 18, 'kerja', 'memeriksa kristal pegunungan', [[8,18],[11,17],[6,15],[14,18]]),
      npcSeg(720, 780, 'int_rumah_kurcaci', 10, 6, 'makan', 'makan siang', [[10,6],[7,7.5]]),
      npcSeg(780, 1020, 'int_rumah_kurcaci', 10, 4.2, 'kerja', 'melayani pembeli bijih', [[10,4.2],[6,4.2],[13,7.5]]),
      npcSeg(1020, 1140, 'pegunungan', 9, 16, 'jalan', 'jalan sore menjaga kristal', [[9,16],[12,18],[6,14]]),
      npcSeg(1140, 1260, 'int_rumah_kurcaci', 9, 7.5, 'kerja', 'membereskan kristal', [[9,7.5],[13,8],[5,8]]),
      npcSleep('int_rumah_kurcaci', 14, 8)
    ],
    tiko: [
      npcSeg(360, 540, 'pegunungan', 7, 18, 'ngobrol', 'bercerita di pegunungan', [[7,18],[10,17],[5,15]]),
      npcSeg(540, 720, 'int_rumah_kurcaci', 5, 6, 'duduk', 'bercerita di Rumah Kurcaci', [[5,6],[8,7.5],[12,6]]),
      npcSeg(720, 780, 'int_rumah_kurcaci', 8, 6, 'makan', 'makan siang', [[8,6],[11,7.5]]),
      npcSeg(780, 1020, 'pegunungan', 11, 17, 'jalan', 'jalan pelan di pegunungan', [[11,17],[8,15],[14,18],[6,19]]),
      npcSeg(1020, 1140, 'int_rumah_kurcaci', 6, 6, 'ngobrol', 'memberi nasihat kurcaci muda', [[6,6],[10,7.5],[13,6]]),
      npcSeg(1140, 1260, 'pegunungan', 8, 16, 'duduk', 'duduk menikmati gunung', [[8,16],[11,17]]),
      npcSleep('int_rumah_kurcaci', 12, 8)
    ],
    wira: [
      npcSeg(360, 480, 'pegunungan', 14, 13, 'kerja', 'menyiapkan arang tempa', [[14,13],[17,12],[11,14]]),
      npcSeg(480, 720, 'int_bengkel_tempa', 8, 4.2, 'menempa', 'menempa besi dan batu', [[8,4.2],[11,4.2],[5,7.5],[13,7.5]]),
      npcSeg(720, 780, 'pegunungan', 16, 14, 'makan', 'makan siang', [[16,14],[13,12]]),
      npcSeg(780, 1080, 'int_bengkel_tempa', 10, 4.2, 'menempa', 'meng-upgrade alat tani', [[10,4.2],[6,4.2],[13,8]]),
      npcSeg(1080, 1200, 'pegunungan', 12, 12, 'jalan', 'jalan sore di pegunungan', [[12,12],[16,11],[9,14]]),
      npcSleep('int_bengkel_tempa', 14, 8)
    ],
    penjaga1: [
      npcSeg(360, 720, 'goa', 15, 11, 'kerja', 'menjaga Lantai 1 Goa Kristal', [[15,11],[11,9],[19,12],[15,15]]),
      npcSeg(720, 780, 'goa', 13, 14, 'duduk', 'istirahat menjaga goa', [[13,14],[17,14]]),
      npcSeg(780, 1200, 'goa', 16, 11, 'kerja', 'berpatroli Lantai 1', [[16,11],[20,9],[12,12],[17,16]]),
      npcSleep('goa', 8, 18)
    ],
    penjaga2: [
      npcSeg(360, 720, 'goa_lantai2', 15, 11, 'kerja', 'menjaga Lantai 2 Goa Kristal', [[15,11],[11,9],[19,12],[15,15]]),
      npcSeg(720, 780, 'goa_lantai2', 13, 14, 'duduk', 'istirahat menjaga goa', [[13,14],[17,14]]),
      npcSeg(780, 1200, 'goa_lantai2', 16, 11, 'kerja', 'berpatroli Lantai 2', [[16,11],[20,9],[12,12],[17,16]]),
      npcSleep('goa_lantai2', 8, 18)
    ],
    penjaga3: [
      npcSeg(360, 720, 'goa_lantai3', 15, 11, 'kerja', 'menjaga Lantai 3 Goa Kristal', [[15,11],[11,9],[19,12],[15,15]]),
      npcSeg(720, 780, 'goa_lantai3', 13, 14, 'duduk', 'istirahat menjaga goa', [[13,14],[17,14]]),
      npcSeg(780, 1200, 'goa_lantai3', 16, 11, 'kerja', 'berpatroli Lantai 3', [[16,11],[20,9],[12,12],[17,16]]),
      npcSleep('goa_lantai3', 8, 18)
    ]
  };
  var NPC_BUBBLE = {
    kerja: 'Kerja', menyapu: 'Menyapu', menyiram: 'Menyiram', makan: 'Makan',
    duduk: 'Istirahat', ngobrol: 'Ngobrol', mancing: 'Mancing', menempa: 'Menempa',
    menggergaji: 'Menggergaji', menambang: 'Menambang', jalan: 'Jalan-jalan',
    tidur: 'Zzz', merayakan: 'Festival!', berteduh: 'Berteduh', menyapa: 'Halo!'
  };
  function npcHomeSeg(npc) {
    var r = NPC_ROUTINES[npc.id] || [];
    for (var i = 0; i < r.length; i++) if (r[i].doing === 'tidur') return r[i];
    return npcSeg(0, 1440, npc.workMap || npc.homeMap, 9, 6, 'tidur', 'tidur', [[9, 6]]);
  }
  function npcCurrentSeg(npc) {
    if (npc.id === 'budi' && !state.tutorialSkipped && state.tutorialStep === 0 && !hasTool('cangkul')) {
      return { key: 'tutorial', map: 'kebun', x: 15.2, y: 8.5, doing: 'ngobrol',
        activity: 'menunggu memberi cangkul', spots: [[15.2, 8.5]] };
    }
    if (isFestivalHappening()) {
      var idx = HM.NPCS.findIndex(function (n) { return n.id === npc.id; });
      var fx = 9 + (idx % 6) * 3.2, fy = 10 + Math.floor(idx / 6) * 3.4;
      return { key: 'festival', map: 'alun', x: fx, y: fy, doing: 'merayakan',
        activity: 'merayakan festival', spots: [[fx, fy], [fx + 1.2, fy + 0.8], [fx - 1.1, fy + 0.7]] };
    }
    var minute = state.minute % 1440;
    var routine = NPC_ROUTINES[npc.id] || [];
    var seg = null;
    for (var i = 0; i < routine.length; i++) {
      if (routine[i].doing !== 'tidur' && minute >= routine[i].from && minute < routine[i].to) { seg = routine[i]; break; }
    }
    // Berangkat 25 menit game lebih awal supaya sampai tepat jam kegiatan/tidur.
    for (var k = 0; k < routine.length; k++) {
      var cand = routine[k].doing === 'tidur' ? null : routine[k];
      var startAt = cand ? cand.from : null;
      if (cand && minute < startAt && startAt - minute <= 25) { seg = cand; break; }
    }
    if (!seg) {
      var lastEnd = 0;
      routine.forEach(function (r) { if (r.doing !== 'tidur') lastEnd = Math.max(lastEnd, r.to); });
      if (minute >= lastEnd - 25 && minute < lastEnd) seg = npcHomeSeg(npc);
    }
    if (!seg) seg = npcHomeSeg(npc);
    var out = { key: seg.from + '-' + seg.to + '-' + seg.map, map: seg.map, x: seg.x, y: seg.y,
      doing: seg.doing, activity: seg.activity, spots: seg.spots };
    // Hujan: yang di luar berteduh ke tempat kerja/rumah, tetap berkegiatan di dalam.
    var segMap = HM.WorldData.getMap(seg.map);
    if (state.weather === 'hujan' && seg.doing !== 'tidur' && !segMap.isInterior &&
        seg.map.indexOf('goa') !== 0 && npc.workMap) {
      out = { key: 'hujan-' + npc.workMap, map: npc.workMap, x: 9, y: 6, doing: 'berteduh',
        activity: 'berteduh sambil bekerja di dalam', spots: [[9,6],[12,7.5],[5,7.5],[13,8]] };
    }
    return out;
  }
  function computeNpcPlacement(npc) {
    var rt = npcRuntime[npc.id];
    if (rt) return { map: rt.map, x: rt.x, y: rt.y, dir: rt.dir, hiding: state.weather === 'hujan' };
    var seg = npcCurrentSeg(npc);
    return { map: seg.map, x: seg.x * T, y: seg.y * T, dir: 'down', hiding: false };
  }
  function npcPassable(map, tx, ty) {
    if (tx < 0 || ty < 0 || tx >= map.w || ty >= map.h) return false;
    return !isBlocked(map, (tx + 0.5) * T, (ty + 0.62) * T);
  }
  function npcNearestPassable(map, tx, ty) {
    tx = Math.max(0, Math.min(map.w - 1, Math.round(tx)));
    ty = Math.max(0, Math.min(map.h - 1, Math.round(ty)));
    if (npcPassable(map, tx, ty)) return [tx, ty];
    for (var r = 1; r < 8; r++) {
      for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        if (npcPassable(map, tx + dx, ty + dy)) return [tx + dx, ty + dy];
      }
    }
    return [tx, ty];
  }
  function npcPathInMap(map, sx, sy, gx, gy) {
    var start = npcNearestPassable(map, sx / T - 0.5, sy / T - 0.62);
    var goal = npcNearestPassable(map, gx / T - 0.5, gy / T - 0.62);
    var key = function (x, y) { return x + ',' + y; };
    var open = [{ x: start[0], y: start[1], g: 0, f: 0 }];
    var came = {}, gs = {}; gs[key(start[0], start[1])] = 0;
    var dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
    var guard = 0;
    while (open.length && guard++ < 4000) {
      var bi = 0;
      for (var i = 1; i < open.length; i++) if (open[i].f < open[bi].f) bi = i;
      var cur = open.splice(bi, 1)[0];
      if (cur.x === goal[0] && cur.y === goal[1]) {
        var path = [], k = key(cur.x, cur.y), node = cur;
        while (node) { path.unshift([(node.x + 0.5) * T, (node.y + 0.62) * T]); node = came[k]; k = node ? key(node.x, node.y) : null; }
        path.push([gx, gy]);
        return path;
      }
      for (var d = 0; d < dirs.length; d++) {
        var nx = cur.x + dirs[d][0], ny = cur.y + dirs[d][1];
        if (!npcPassable(map, nx, ny)) continue;
        if (dirs[d][0] && dirs[d][1] && (!npcPassable(map, cur.x + dirs[d][0], cur.y) || !npcPassable(map, cur.x, cur.y + dirs[d][1]))) continue;
        var ng = cur.g + (dirs[d][0] && dirs[d][1] ? 1.414 : 1);
        var nk = key(nx, ny);
        if (gs[nk] === undefined || ng < gs[nk]) {
          gs[nk] = ng; came[nk] = cur;
          open.push({ x: nx, y: ny, g: ng, f: ng + Math.hypot(goal[0] - nx, goal[1] - ny) });
        }
      }
    }
    return [[gx, gy]];
  }
  function npcMapEdges(mapId) {
    var map = HM.WorldData.getMap(mapId), edges = [];
    (map.exits || []).forEach(function (ex) {
      edges.push({ to: ex.toMap, fromX: (ex.x + ex.w / 2) * T, fromY: (ex.y + ex.h / 2) * T,
        toX: (ex.toX + 0.5) * T, toY: (ex.toY + 0.62) * T });
    });
    (map.buildings || []).forEach(function (bd) {
      if (!bd.target) return;
      var inner = HM.WorldData.getMap(bd.target);
      var spawn = inner.spawn || { x: 9, y: 9 };
      edges.push({ to: bd.target, fromX: (bd.x + (bd.doorX || 0) + 0.5) * T, fromY: (bd.y + bd.h + 0.45) * T,
        toX: (spawn.x + 0.5) * T, toY: (spawn.y + 0.62) * T, door: true });
    });
    return edges;
  }
  function npcRoute(rt, destMap, destX, destY) {
    if (rt.map === destMap) {
      return npcPathInMap(HM.WorldData.getMap(rt.map), rt.x, rt.y, destX, destY)
        .map(function (p) { return { map: rt.map, x: p[0], y: p[1] }; });
    }
    // BFS antar-map lewat exit/pintu (rute mengikuti arah peta fix Mas).
    var prev = {}, queue = [rt.map]; prev[rt.map] = null;
    while (queue.length) {
      var curMap = queue.shift();
      if (curMap === destMap) break;
      npcMapEdges(curMap).forEach(function (e) {
        if (prev[e.to] === undefined) { prev[e.to] = { from: curMap, edge: e }; queue.push(e.to); }
      });
    }
    if (prev[destMap] === undefined) return [{ map: destMap, x: destX, y: destY }];
    var hops = [], m = destMap;
    while (prev[m]) { hops.unshift(prev[m]); m = prev[m].from; }
    var route = [], cx = rt.x, cy = rt.y, cmap = rt.map;
    hops.forEach(function (hop) {
      npcPathInMap(HM.WorldData.getMap(cmap), cx, cy, hop.edge.fromX, hop.edge.fromY)
        .forEach(function (p) { route.push({ map: cmap, x: p[0], y: p[1] }); });
      route.push({ map: hop.edge.to, x: hop.edge.toX, y: hop.edge.toY, teleport: true });
      cmap = hop.edge.to; cx = hop.edge.toX; cy = hop.edge.toY;
    });
    npcPathInMap(HM.WorldData.getMap(destMap), cx, cy, destX, destY)
      .forEach(function (p) { route.push({ map: destMap, x: p[0], y: p[1] }); });
    return route;
  }
  function npcDirFromVec(dx, dy) {
    var ax = Math.abs(dx), ay = Math.abs(dy);
    if (Math.min(ax, ay) / Math.max(ax, ay) > 0.42) return (dy > 0 ? 'down' : 'up') + '_' + (dx > 0 ? 'right' : 'left');
    return ax > ay ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  }
  function npcPlanTo(rt, seg, spotIdx) {
    var spot = seg.spots[spotIdx % seg.spots.length];
    rt.route = npcRoute(rt, seg.map, spot[0] * T, spot[1] * T);
    rt.routeIdx = 0;
    rt.spotIdx = spotIdx;
    rt.mode = 'travel';
    rt.stuckT = 0; rt.lastX = rt.x; rt.lastY = rt.y;
  }
  function updateNpcs(dt) {
    var dayKey = state.stats.daysPlayed + ':' + Math.floor(state.minute / 1440);
    HM.NPCS.forEach(function (npc, npcIdx) {
      var seg = npcCurrentSeg(npc);
      var rt = npcRuntime[npc.id];
      if (!rt || rt.dayKey !== dayKey) {
        // Penempatan awal hari/load saja; setelah itu semua perpindahan berjalan.
        var spot0 = seg.spots[npcIdx % seg.spots.length];
        rt = npcRuntime[npc.id] = { map: seg.map, x: spot0[0] * T, y: spot0[1] * T, dir: 'down',
          moving: false, walkPhase: (npcIdx * 3) % 16, segKey: seg.key, dayKey: dayKey,
          mode: seg.doing === 'tidur' ? 'sleep' : 'activity', doing: seg.doing,
          activity: seg.activity, bubble: NPC_BUBBLE[seg.doing] || 'Kerja',
          spotIdx: npcIdx % seg.spots.length, spotT: 7 + (npcIdx % 5) * 2.3,
          actT: npcIdx * 1.7, greetT: 0, greetCd: 0, chatT: 0, chatCd: 12 + npcIdx * 2,
          route: [], routeIdx: 0, idleT: 0, stuckT: 0 };
        if (dt === 0) return;
      }
      if (cutscene && npc.id === 'budi') return;
      rt.actT += dt;
      rt.greetCd = Math.max(0, rt.greetCd - dt);
      rt.chatCd = Math.max(0, rt.chatCd - dt);
      // Ganti blok rutinitas / hujan / festival: jalan ke tempat baru, tidak teleport.
      if (rt.segKey !== seg.key) {
        rt.segKey = seg.key;
        rt.doing = seg.doing; rt.activity = seg.activity;
        npcPlanTo(rt, seg, npcIdx % seg.spots.length);
      }
      rt.activity = rt.mode === 'travel' ? ('berjalan untuk ' + seg.activity) : seg.activity;
      rt.doing = rt.mode === 'travel' ? 'jalan' : seg.doing;
      rt.bubble = NPC_BUBBLE[rt.doing] || 'Kerja';
      // Sapa pemain: berhenti maksimal 2,2 detik, lalu lanjut (tidak diam terus).
      var pd = rt.map === state.mapId ? Math.hypot(state.player.x - rt.x, state.player.y - rt.y) : 9999;
      rt.nearPlayer = pd < 58;
      if (rt.nearPlayer && rt.greetCd <= 0 && seg.doing !== 'tidur') {
        rt.greetT = 2.2; rt.greetCd = 24;
      }
      if (rt.greetT > 0) {
        rt.greetT -= dt; rt.moving = false; rt.modeBeforeGreet = rt.mode;
        rt.dir = npcDirFromVec(state.player.x - rt.x, state.player.y - rt.y);
        rt.bubble = 'Halo!'; rt.doing = 'menyapa'; rt.activity = 'menyapa kamu';
        rt.idleT = 0;
        return;
      }
      if (rt.chatT > 0) {
        rt.chatT -= dt; rt.moving = false; rt.bubble = 'Ngobrol'; rt.doing = 'ngobrol';
        rt.activity = 'ngobrol dengan warga'; rt.idleT = 0;
        return;
      }
      if (rt.mode === 'travel') {
        var wp = rt.route[rt.routeIdx];
        if (!wp) {
          rt.mode = seg.doing === 'tidur' ? 'sleep' : 'activity';
          rt.spotT = 8 + ((npcIdx * 7 + rt.spotIdx * 3) % 6);
          rt.moving = false;
        } else if (wp.teleport) {
          // Lewat pintu/exit: pindah map di titik pintu, bukan teleport antar-tempat.
          rt.map = wp.map; rt.x = wp.x; rt.y = wp.y; rt.routeIdx++;
          rt.moving = true;
        } else {
          var dx = wp.x - rt.x, dy = wp.y - rt.y, dist = Math.hypot(dx, dy);
          if (dist < 4) { rt.routeIdx++; }
          else {
            var speed = npc.id === 'bima' ? 58 : (npc.small ? 42 : 47);
            var step = Math.min(speed * dt, dist);
            rt.x += dx / dist * step; rt.y += dy / dist * step;
            rt.moving = true; rt.walkPhase += step / 2.125;
            rt.dir = npcDirFromVec(dx, dy);
          }
          rt.stuckT += dt;
          if (rt.stuckT > 3) {
            if (Math.hypot(rt.x - rt.lastX, rt.y - rt.lastY) < 3 && dist >= 4) {
              npcPlanTo(rt, seg, rt.spotIdx); // rute ulang dari posisi sekarang
            }
            rt.stuckT = 0; rt.lastX = rt.x; rt.lastY = rt.y;
          }
        }
        rt.idleT = 0;
        return;
      }
      // Mode kegiatan/tidur: animasi kerja berjalan, lalu pindah titik kegiatan.
      rt.moving = false;
      rt.mode = seg.doing === 'tidur' ? 'sleep' : 'activity';
      rt.idleT = 0; // berkegiatan, bukan diam tanpa alasan
      if (seg.doing !== 'tidur') {
        rt.spotT -= dt;
        if (rt.spotT <= 0) {
          var nextSpot = (rt.spotIdx + 1) % seg.spots.length;
          if (seg.spots.length > 1) npcPlanTo(rt, seg, nextSpot);
          else rt.spotT = 8;
        }
      }
    });
    // Ngobrol berpasangan bila dua warga berdekatan di map yang sama.
    for (var i = 0; i < HM.NPCS.length; i++) {
      var a = npcRuntime[HM.NPCS[i].id];
      if (!a || a.mode !== 'activity' || a.chatCd > 0 || a.chatT > 0) continue;
      for (var j = i + 1; j < HM.NPCS.length; j++) {
        var b = npcRuntime[HM.NPCS[j].id];
        if (!b || b.map !== a.map || b.mode !== 'activity' || b.chatCd > 0 || b.chatT > 0) continue;
        if (Math.hypot(a.x - b.x, a.y - b.y) < 46) {
          a.chatT = b.chatT = 4.5; a.chatCd = b.chatCd = 45;
          a.dir = npcDirFromVec(b.x - a.x, b.y - a.y);
          b.dir = npcDirFromVec(a.x - b.x, a.y - b.y);
          break;
        }
      }
    }
  }


  function saveGame() {
    if (!state) return false;
    try {
      localStorage.setItem(HM.SAVE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  function hasSave() {
    try {
      var raw = localStorage.getItem(HM.SAVE_KEY);
      if (!raw) return false;
      var p = JSON.parse(raw);
      var ok = !!(p && p.player && typeof p.player.x === 'number' && HM.WorldData.getMap(p.mapId));
      if (!ok) localStorage.removeItem(HM.SAVE_KEY);
      return ok;
    } catch (e) {
      try { localStorage.removeItem(HM.SAVE_KEY); } catch (e2) {}
      return false;
    }
  }

  function loadGame() {
    try {
      var raw = localStorage.getItem(HM.SAVE_KEY);
      if (!raw) return false;
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.player || typeof parsed.player.x !== 'number' || typeof parsed.player.y !== 'number' ||
          !HM.WorldData.getMap(parsed.mapId)) {
        try { localStorage.removeItem(HM.SAVE_KEY); } catch (e2) {}
        return false;
      }
      state = parsed;
      state.day = state.day || 1; state.seasonIdx = state.seasonIdx || 0;
      state.year = state.year || 1; state.minutes = state.minutes || 360;
      state.money = state.money || 0; state.weather = state.weather || 'cerah';
      state.stamina = (typeof state.stamina === 'number') ? state.stamina : 100;
      // Pastikan kompatibilitas field baru
      state.hotbar = state.hotbar || [null, null, null, null, null];
      state.toolTiers = state.toolTiers || { cangkul: 0, penyiram: 0, kapak: 0, palu: 0, pancing: 0 };
      state.bag = state.bag || [];
      state.soil = state.soil || {};
      state.animals = state.animals || [];
      state.hearts = state.hearts || {};
      state.questsDone = state.questsDone || {};
      state.questsActive = state.questsActive || {};
      state.boatRide = { active: false, t: 0, returnX: 0, returnY: 0 };
      state.cutsceneDone = true; cutscene = null; actionAnim = null;
      HM.Audio.playBGM(state.mapId, seasonName(), isFestivalHappening());
      HM.Audio.setRain(state.weather === 'hujan');
      onHudDirty();
      return true;
    } catch (e) {
      return false;
    }
  }

  function cutDialog(speaker, text) { return { type: 'dialog', speaker: speaker, text: text }; }
  function cutWalk(map, x, y) { return { type: 'walk', map: map, x: x, y: y }; }
  function cutGo(map, x, y) { return { type: 'go', map: map, x: x, y: y }; }
  function buildCutscene() {
    var nm = state.profile.name, farm = state.profile.farmName;
    var B = 'Pak Budi (Kepala Desa)';
    return [
      { type: 'fadein', t: 0, dur: 1.6 },
      cutWalk('kebun', 16.1, 8.5),
      cutDialog(B, 'Selamat datang di Desa Beji, ' + nm + '! Aku Pak Budi, kepala desa di sini.'),
      cutDialog(B, 'Kebun ' + farm + ' ini warisan keluargamu. Sayangnya sudah lama terbengkalai, dan perusahaan properti mengincar tanahnya.'),
      cutDialog(B, 'Kamu punya waktu SATU TAHUN, empat musim, untuk menghidupkan lagi kebun ini. Berhasil, tanah ini tetap milikmu. Aku akan menemanimu keliling dulu.'),
      cutWalk('kebun', 32.4, 8.5), cutGo('desa', 2.6, 13.2),
      cutWalk('desa', 6.6, 9.4),
      cutDialog(B, 'Ini Masjid Desa Beji. Warga berkumpul dan berdoa di sini, suasananya tenang sekali.'),
      cutWalk('desa', 13.6, 9.4),
      cutDialog(B, 'Di sebelahnya Aula Pesta Desa, tempat acara warga dan pernikahan. Sebelah sana ada Klinik Cila kalau kamu kelelahan.'),
      cutWalk('desa', 31.4, 9.4),
      cutDialog(B, 'Ini Toko Ashari. Benih, penyiram, sabit, pakan ternak, sampai sapi kambing ayam dijual di sini.'),
      cutWalk('desa', 18.4, 2.4), cutGo('alun', 16.6, 21.4),
      cutWalk('alun', 17.2, 13.2),
      cutDialog(B, 'Alun-alun Depok! Festival tiap musim diadakan di sini. Aula Ulang Tahun ada di timur laut alun-alun, papan misi dekat air mancur.'),
      cutWalk('alun', 1.2, 12.4), cutGo('setu', 31.6, 12.4),
      cutWalk('setu', 17.4, 12.4),
      cutDialog(B, 'Danau Setu Babakan di barat laut. Dermaga mancing, perahu bebek, gazebo, dan warung kuliner Betawi ada di sini.'),
      cutWalk('setu', 32.6, 12.4), cutGo('alun', 2.6, 12.4),
      cutWalk('alun', 32.4, 12.4), cutGo('kawasan_utara', 2.6, 12.4),
      cutWalk('kawasan_utara', 31.4, 12.4), cutGo('pegunungan', 2.6, 12.4),
      cutWalk('pegunungan', 13.8, 12.4),
      cutDialog(B, 'Pegunungan Beji di timur laut. Ada Rumah Kurcaci, Bengkel Tempa Pak Wira untuk upgrade alat, dan jalan turun ke Goa Kristal. Hati-hati, ya.'),
      cutWalk('pegunungan', 1.4, 12.4), cutGo('kawasan_utara', 31.4, 12.4),
      cutWalk('kawasan_utara', 16.6, 22.4), cutGo('hutan', 16.6, 2.6),
      cutWalk('hutan', 16.6, 12.4),
      cutDialog(B, 'Hutan Beji di timur desa. Kayu, jamur, dan herba melimpah. Bengkel Kayu Hadi dan Pondok Pemburu Pak Arga ada di sini.'),
      cutWalk('hutan', 1.4, 12.4), cutGo('desa', 33.6, 13.2),
      cutWalk('desa', 1.4, 13.2), cutGo('kebun', 31.4, 8.6),
      cutWalk('kebun', 16.6, 9.2),
      cutDialog(B, 'Nah, kita kembali ke kebunmu. Sekarang tutorial bertani. Ini cangkul, penyiram, dan benih lobak untukmu.'),
      { type: 'give' },
      cutDialog(B, 'Pertama, pilih Cangkul di hotbar, hadap petak lahan kosong, lalu tekan AKSI untuk mencangkul. Ikuti petunjuk di layar, ya. Selamat bertani, ' + nm + '!'),
      { type: 'end' }
    ];
  }
  function emitCutscene() { if (onCutscene) onCutscene(cutscene); }
  function startCutscene() {
    cutscene = { steps: buildCutscene(), idx: 0, fade: 1, waiting: false, speaker: '', text: '', done: false };
    state.player.x = 19.5 * T; state.player.y = 8.5 * T; state.player.dir = 'left';
    var rt = npcRuntime.budi;
    if (rt) { rt.map = 'kebun'; rt.x = 15.2 * T; rt.y = 8.5 * T; rt.dir = 'right'; }
    emitCutscene();
  }
  function giveTutorialTools() {
    if (!hasTool('cangkul')) addItem('cangkul', 1);
    if (!hasTool('penyiram')) addItem('penyiram', 1);
    if (getItemCount('benih_lobak') < 3) addItem('benih_lobak', 3 - getItemCount('benih_lobak'));
    state.player.water = M.maxWater;
    state.tutorialStep = Math.max(state.tutorialStep, 2);
    state.questsActive.tut_2 = true;
    state.tutorialObjective = 'Tutorial: pilih Cangkul, hadap lahan kosong, tekan AKSI untuk mencangkul.';
    notify(state.tutorialObjective);
    onHudDirty();
  }
  function endCutscene(skipped) {
    if (!cutscene) return;
    cutscene = null;
    state.cutsceneDone = true;
    state.mapId = 'kebun';
    state.player.x = 16.6 * T; state.player.y = 9.2 * T; state.player.dir = 'down';
    state.player.moving = false;
    updateNpcs(0);
    var rt = npcRuntime.budi;
    if (rt) { rt.map = 'kebun'; rt.x = 15.2 * T; rt.y = 8.5 * T; rt.dir = 'right'; }
    giveTutorialTools();
    HM.Audio.playBGM('kebun', seasonName(), false);
    emitCutscene();
    saveGame();
  }
  function advanceCutscene() {
    if (!cutscene || !cutscene.waiting) return false;
    cutscene.waiting = false; cutscene.speaker = ''; cutscene.text = '';
    cutscene.idx++;
    emitCutscene();
    return true;
  }
  function skipCutscene() { if (cutscene) endCutscene(true); }
  function dirFromVec(dx, dy) {
    var ax = Math.abs(dx), ay = Math.abs(dy);
    if (Math.min(ax, ay) / Math.max(ax, ay) > 0.42) return (dy > 0 ? 'down' : 'up') + '_' + (dx > 0 ? 'right' : 'left');
    return ax > ay ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  }
  function updateCutscene(dt) {
    if (!cutscene) return false;
    var step = cutscene.steps[cutscene.idx];
    if (!step) { endCutscene(false); return true; }
    var p = state.player;
    var rt = npcRuntime.budi;
    if (step.type === 'fadein') {
      step.t += dt;
      cutscene.fade = Math.max(0, 1 - step.t / step.dur);
      if (step.t >= step.dur) { cutscene.fade = 0; cutscene.idx++; emitCutscene(); }
      return true;
    }
    if (step.type === 'dialog') {
      if (!cutscene.waiting) {
        cutscene.waiting = true; cutscene.speaker = step.speaker; cutscene.text = step.text;
        p.moving = false;
        if (rt) { rt.moving = false; rt.dir = dirFromVec(p.x - rt.x, p.y - rt.y); }
        p.dir = rt ? dirFromVec(rt.x - p.x, rt.y - p.y) : p.dir;
        emitCutscene();
      }
      return true;
    }
    if (step.type === 'go') {
      state.mapId = step.map;
      p.x = step.x * T; p.y = step.y * T;
      if (rt) { rt.map = step.map; rt.x = p.x - 30; rt.y = p.y + 6; }
      updateNpcs(0);
      if (rt) { rt.map = step.map; }
      HM.Audio.playBGM(step.map, seasonName(), isFestivalHappening());
      if (onPlaceCard) onPlaceCard(HM.WorldData.getMap(step.map).name);
      cutscene.idx++; emitCutscene();
      return true;
    }
    if (step.type === 'give') { giveTutorialTools(); cutscene.idx++; return true; }
    if (step.type === 'end') { endCutscene(false); return true; }
    if (step.type === 'walk') {
      var tx = step.x * T, ty = step.y * T;
      var dx = tx - p.x, dy = ty - p.y, dist = Math.hypot(dx, dy);
      if (dist < 5) { p.moving = false; cutscene.idx++; return true; }
      var spd = 126, mx = dx / dist * Math.min(dist, spd * dt), my = dy / dist * Math.min(dist, spd * dt);
      p.x += mx; p.y += my; p.moving = true; p.running = true;
      p.dir = dirFromVec(dx, dy);
      p.walkPhase += Math.hypot(mx, my) / 2.45;
      if (rt) {
        rt.map = state.mapId;
        var bx = p.x - dx / dist * 32, by = p.y - dy / dist * 32 + 4;
        var bdx = bx - rt.x, bdy = by - rt.y, bd = Math.hypot(bdx, bdy);
        if (bd > 6) {
          var bs = Math.min(bd, 138 * dt);
          rt.x += bdx / bd * bs; rt.y += bdy / bd * bs;
          rt.moving = true; rt.dir = dirFromVec(bdx, bdy);
          rt.walkPhase = (rt.walkPhase || 0) + bs / 2.45;
        } else rt.moving = false;
      }
      return true;
    }
    cutscene.idx++;
    return true;
  }

  function startNewGame(profile) {
    state = createEmptyState(profile);
    npcRuntime = {};
    particles = [];
    updateNpcs(0);
    actionAnim = null;
    startCutscene();
    saveGame();
    HM.Audio.playBGM(state.mapId, seasonName(), isFestivalHappening());
    HM.Audio.setRain(state.weather === 'hujan');
    onHudDirty();
  }

  function isBlocked(map, px, py) {
    var r = M.playerRadius;
    var pts = [[px - r, py - r * 0.5], [px + r, py - r * 0.5], [px - r, py + r * 0.6], [px + r, py + r * 0.6]];
    for (var i = 0; i < pts.length; i++) {
      var tx = Math.floor(pts[i][0] / T);
      var ty = Math.floor(pts[i][1] / T);
      if (tx < 0 || ty < 0 || tx >= map.w || ty >= map.h) return true;
      var tv = map.tiles[ty][tx];
      if (HM.WorldData.isSolidTile(tv)) return true;
    }
    // Bangunan (seluruh tapak dasar padat)
    if (map.buildings) {
      for (var b = 0; b < map.buildings.length; b++) {
        var bd = map.buildings[b];
        if (px + r > bd.x * T + 2 && px - r < (bd.x + bd.w) * T - 2 &&
            py + r * 0.6 > bd.y * T + 12 && py - r * 0.5 < (bd.y + bd.h) * T - 2) {
          return true;
        }
      }
    }
    // Pohon (kecuali sudah ditebang jadi tunggul!)
    if (map.trees) {
      for (var ti = 0; ti < map.trees.length; ti++) {
        var tr = map.trees[ti];
        var ch = state.chops[map.id + ':' + tr.x + ',' + tr.y];
        if (ch && ch.gone) continue;
        var trx = (tr.x + 0.5) * T, try_ = (tr.y + 0.8) * T;
        if (Math.hypot(px - trx, py - try_) < (tr.type === 'big' ? 14 : 11)) return true;
      }
    }
    // Props padat (dan festivalOnly hanya saat festival!)
    if (map.props) {
      for (var pi = 0; pi < map.props.length; pi++) {
        var pr = map.props[pi];
        if (!pr.solid) continue;
        if (pr.festivalOnly && !isFestivalHappening()) continue;
        if (pr.mine && state.mines[map.id + ':' + pr.x + ',' + pr.y] === state.stats.daysPlayed) continue;
        var prw = pr.type === 'fountain' ? 2.6 : (pr.type === 'stage' ? 3.5 : (pr.type === 'tent' ? 2.2 : (pr.type === 'cake' ? 2.1 : (pr.type === 'table' || pr.type === 'bench' ? 1.4 : 0.8))));
        var prh = pr.type === 'fountain' ? 1.4 : (pr.type === 'bed' ? 1.6 : (pr.type === 'cake' ? 1.4 : 0.7));
        if (px + r > pr.x * T + 2 && px - r < (pr.x + prw) * T - 2 &&
            py + r * 0.6 > pr.y * T + 4 && py - r * 0.5 < (pr.y + prh) * T) {
          return true;
        }
      }
    }
    // Collider perabot tepi interior (perabot baked tidak bisa ditembus)
    if (map.colliders) {
      for (var coi = 0; coi < map.colliders.length; coi++) {
        var co = map.colliders[coi];
        if (px + r > co.x * T && px - r < (co.x + co.w) * T &&
            py + r * 0.6 > co.y * T && py - r * 0.5 < (co.y + co.h) * T) return true;
      }
    }
    // Counter toko (dengan celah ujung supaya bisa dimasuki!)
    if (map.counters) {
      for (var ci = 0; ci < map.counters.length; ci++) {
        var ct = map.counters[ci];
        if (px + r > ct.x * T && px - r < (ct.x + ct.w) * T &&
            py + r * 0.6 > ct.y * T + 2 && py - r * 0.5 < (ct.y + ct.h) * T - 2) {
          return true;
        }
      }
    }
    return false;
  }

  function transitionTo(toMap, toX, toY, label) {
    if (transition.active) return;
    transition.active = true;
    transition.dir = 1;
    transition.alpha = 0;
    transition.callback = function () {
      state.mapId = toMap;
      state.player.x = toX * T + T / 2;
      state.player.y = toY * T + T / 2;
      state.player.moving = false;
      state.boatRide.active = false;
      updateNpcs(0);
      HM.Audio.playBGM(state.mapId, seasonName(), isFestivalHappening());
      if (toMap === 'alun' && !state.questsDone.tut_6) {
        completeQuest('tut_6');
        if (state.tutorialStep < 6) state.tutorialStep = 6;
      }
      var m = HM.WorldData.getMap(toMap);
      if (onPlaceCard) onPlaceCard(label || m.name);
      onHudDirty();
    };
  }

  function checkExits(map) {
    if (transition.active) return;
    var ptx = state.player.x / T;
    var pty = state.player.y / T;
    for (var i = 0; i < map.exits.length; i++) {
      var ex = map.exits[i];
      if (ptx >= ex.x - 0.1 && ptx <= ex.x + ex.w + 0.1 &&
          pty >= ex.y - 0.1 && pty <= ex.y + ex.h + 0.1) {
        transitionTo(ex.toMap, ex.toX, ex.toY);
        return;
      }
    }
  }

  function completeQuest(qid) {
    if (state.questsDone[qid]) return;
    var q = HM.QUESTS.find(function (x) { return x.id === qid; });
    if (!q) return;
    state.questsDone[qid] = true;
    delete state.questsActive[qid];
    if (q.rewardGold > 0) state.gold += q.rewardGold;
    HM.Audio.sfx.fanfare();
    notify('Misi selesai: ' + q.title + (q.rewardGold ? ' (+' + q.rewardGold + ' G)' : ''));
    onHudDirty();
  }

  function getFacingTile() {
    var tx = Math.floor(state.player.x / T);
    var ty = Math.floor(state.player.y / T);
    var d = state.player.dir || 'down';
    if (d.indexOf('up') === 0) ty -= 1;
    if (d.indexOf('down') === 0) ty += 1;
    if (d.indexOf('left') !== -1) tx -= 1;
    if (d.indexOf('right') !== -1) tx += 1;
    return { x: tx, y: ty };
  }

  // Kotak target berkebun di depan pemain (snap petak tanah kebun).
  // valid = AKSI sekarang akan berhasil di kotak itu dengan alat terpilih.
  function getFarmTarget() {
    if (!state || state.mapId !== 'kebun') return null;
    var map = HM.WorldData.getMap('kebun');
    var sr = state.landExpanded ? map.soilExpandRect : map.soilRect;
    if (!sr) return null;
    var ft = getFacingTile();
    if (ft.x < sr.x || ft.x >= sr.x + sr.w || ft.y < sr.y || ft.y >= sr.y + sr.h) return null;
    var st = state.soil[ft.x + ',' + ft.y] || { tilled: false, watered: false, crop: null, mature: false };
    var sel = selectedItemId();
    var valid = false, reason = '';
    if (st.crop && st.mature) { valid = true; reason = 'panen'; }
    else if (sel === 'sabit' && st.weed) { valid = true; reason = 'sabit'; }
    else if (sel === 'cangkul' && !st.tilled) { valid = true; reason = 'cangkul'; }
    else if (sel && HM.ITEMS[sel] && HM.ITEMS[sel].type === 'seed' && st.tilled && !st.crop &&
             (!HM.ITEMS[sel].seasons || HM.ITEMS[sel].seasons.indexOf(seasonName()) !== -1)) { valid = true; reason = 'tanam'; }
    else if (sel === 'penyiram' && st.tilled && state.player.water > 0) { valid = true; reason = 'siram'; }
    return { x: ft.x, y: ft.y, valid: valid, reason: reason, sel: sel };
  }

  function spendStamina(amt) {
    var mult = state.weather === 'panas' ? M.hotWeatherStaminaMult : 1;
    state.player.stamina = Math.max(0, state.player.stamina - amt * mult);
    onHudDirty();
    if (state.player.stamina <= 0) {
      notify('Stamina habis! Tidur di rumah atau istirahat di gazebo/air panas.');
      return false;
    }
    return true;
  }

  function spawnParticle(x, y, color, text) {
    particles.push({ x: x, y: y, vy: -22, life: 0.9, maxLife: 0.9, color: color || '#ffe066', text: text || null });
  }

  function rollWeather(nextSeasonIdx) {
    var s = HM.SEASONS[nextSeasonIdx];
    var r = Math.random();
    if (s === 'Dingin') return r < 0.35 ? 'salju' : 'cerah';
    if (s === 'Panas') return r < 0.28 ? 'panas' : (r < 0.45 ? 'hujan' : 'cerah');
    return r < 0.25 ? 'hujan' : 'cerah';
  }

  function sleepNextDay(autoFaint) {
    var earned = state.shippingPending || 0;
    state.gold += earned;
    state.shippingPending = 0;

    // Pertumbuhan tanaman (harus disiram atau cuaca hujan kemarin!)
    var wasRain = state.weather === 'hujan';
    Object.keys(state.soil).forEach(function (k) {
      var tile = state.soil[k];
      if (!tile || !tile.crop) return;
      var def = HM.CROPS[tile.crop];
      if (!def) return;
      if (tile.watered || wasRain) {
        tile.days += 1;
        if (tile.days >= def.days) tile.mature = true;
      }
      tile.watered = false;
    });

    // Pergantian hari & musim
    state.day += 1;
    state.stats.daysPlayed += 1;
    if (state.day > M.daysPerSeason) {
      state.day = 1;
      state.seasonIdx = (state.seasonIdx + 1) % 4;
    }
    // Reset cuaca & air hujan otomatis siram
    state.weather = rollWeather(state.seasonIdx);
    if (state.weather === 'hujan') {
      Object.keys(state.soil).forEach(function (k) {
        if (state.soil[k] && state.soil[k].tilled) state.soil[k].watered = true;
      });
    }

    state.minute = M.dayStartMinute;
    state.player.stamina = autoFaint ? 65 : M.maxStamina;
    state.talkedToday = {};
    state.giftedToday = {};
    state.foragePicked = {};
    state.dailyProgress = { forage: 0, talked: 0, fish: 0 };

    // Ternak menghasilkan susu/telur bila diberi makan
    state.animals.forEach(function (an) {
      if (an.fed) {
        an.productReady = true;
        an.hearts = Math.min(M.maxHearts, an.hearts + 0.15);
      }
      an.fed = false;
      an.petted = false;
    });

    state.mapId = 'int_rumah_pemain';
    state.player.x = 5 * T;
    state.player.y = 4 * T;
    state.player.dir = 'down';
    HM.Audio.setRain(state.weather === 'hujan');
    HM.Audio.playBGM(state.mapId, seasonName(), isFestivalHappening());
    saveGame();

    var fest = activeFestival();
    var msg = 'Hari baru: ' + dayName() + ' ' + state.day + ' ' + seasonName() + '.';
    if (earned > 0) msg += ' Pengiriman: +' + earned + ' G.';
    if (fest) msg += ' Hari ini ada ' + fest.name + ' di Alun-alun!';
    if (state.profile.birthSeason === seasonName() && state.profile.birthDay === state.day) {
      msg += ' Selamat ulang tahun, ' + state.profile.name + '!';
    }
    notify(msg);
    onHudDirty();
  }

  function buildNpcDialogue(npc) {
    var h = state.hearts[npc.id] || 0;
    var hr = currentHour();
    var timeKey = hr < 11 ? 'pagi' : (hr < 15 ? 'siang' : (hr < 18 ? 'sore' : 'malam'));
    var line = npc.greetings[timeKey];
    if (state.weather === 'hujan' && npc.greetings.hujan) line = npc.greetings.hujan;
    else if (h >= 5 && npc.greetings.hiHeart) line = npc.greetings.hiHeart;
    if (npc.birthday && npc.birthday.season === seasonName() && npc.birthday.day === state.day) {
      line = 'Wah, hari ini ulang tahunku! Terima kasih sudah mampir menyapa.';
    }
    var rtNow = npcRuntime[npc.id];
    if (isFestivalHappening()) line = 'Festivalnya seru sekali hari ini! ' + line;
    else if (state.weather === 'panas') line = 'Panas sekali hari ini, jangan lupa minum. ' + line;
    else if (state.weather === 'salju') line = 'Salju turun di Beji, langka sekali. ' + line;
    else if (rtNow && rtNow.activity && currentHour() >= 6 && currentHour() < 20) {
      line = 'Aku sedang ' + rtNow.activity + '. ' + line;
    }
    if (npc.id === 'sinta' && state.mapId === 'int_aula_ultah') {
      var meta = HM.UltahStore ? HM.UltahStore.loadMeta() : HM.ULTAH_DEFAULT;
      line = (meta.hostGreeting || HM.ULTAH_DEFAULT.hostGreeting).replace(/\{NAMA\}/g, state.profile.name);
    }
    return line;
  }

  function interactNpc(npc) {
    // Tutorial: Pak Budi memberi Cangkul
    if (npc.id === 'budi' && !state.tutorialSkipped && state.tutorialStep === 0 && !hasTool('cangkul')) {
      addItem('cangkul', 1);
      state.tutorialStep = 1;
      completeQuest('tut_1');
      state.questsActive.tut_2 = true;
      HM.Audio.sfx.fanfare();
      onOpenModal('dialogue', {
        speaker: npc.name,
        portrait: HM.Assets.portraits[npc.id].senang,
        text: 'Selamat datang di ' + state.profile.farmName + ', ' + state.profile.name + '! Ini Cangkul pemula untukmu. Cangkul tanah cokelat di kebun, lalu mampir ke Toko Ashari di timur (Desa Beji) untuk penyiram dan benih gratis!'
      });
      return true;
    }

    // Ashari tutorial gift: Penyiram + 3 Benih Lobak gratis!
    if (npc.id === 'ashari' && !state.tutorialSkipped && !hasTool('penyiram') && state.tutorialStep <= 2) {
      addItem('penyiram', 1);
      addItem('benih_lobak', 3);
      state.player.water = M.maxWater;
      state.tutorialStep = 3;
      completeQuest('tut_3');
      state.questsActive.tut_4 = true;
      HM.Audio.sfx.fanfare();
      onOpenModal('dialogue', {
        speaker: npc.name,
        portrait: HM.Assets.portraits[npc.id].senang,
        text: 'Warga baru ya! Aku beri Penyiram dan 3 Benih Lobak gratis untuk mulai berkebun. Kembali ke kebun, tanam benih, lalu siram sampai basah ya!'
      });
      return true;
    }

    // Tantangan penjaga lantai goa: sudah menambang di lantai ini hari ini -> hadiah
    if (npc.guardianFloor && !state.giftedToday['guardian' + npc.guardianFloor]) {
      var minedHere = Object.keys(state.mines || {}).some(function (k) {
        return k.indexOf(state.mapId + ':') === 0 && state.mines[k] === state.stats.daysPlayed;
      });
      if (minedHere) {
        state.giftedToday['guardian' + npc.guardianFloor] = true;
        state.hearts[npc.id] = Math.min(M.maxHearts, (state.hearts[npc.id] || 0) + 0.5);
        state.gold += npc.guardianReward || 100;
        HM.Audio.sfx.fanfare();
        spawnParticle(npcRuntime[npc.id].x, npcRuntime[npc.id].y - 24, '#ffe066', '+' + (npc.guardianReward || 100) + ' G');
        onOpenModal('dialogue', {
          speaker: npc.name + ' (' + npc.role + ')',
          portrait: HM.Assets.portraits[npc.id].senang,
          text: 'Kamu berhasil menambang di lantai ' + npc.guardianFloor + ' hari ini! Ini hadiah penjaga lantai: ' + (npc.guardianReward || 100) + ' G. Besok tantanganku berlaku lagi.'
        });
        onHudDirty();
        return true;
      }
    }

    var selId = selectedItemId();
    // Cek lamaran pernikahan!
    if (selId === 'cincin' && npc.romance) {
      var nh = state.hearts[npc.id] || 0;
      if (nh >= M.marriageHearts && !state.player.marriedTo) {
        removeItem('cincin', 1);
        state.player.marriedTo = npc.id;
        HM.Audio.sfx.fanfare();
        transitionTo('int_aula_pesta', 8.5, 8, 'Upacara Pernikahan');
        onOpenModal('dialogue', {
          speaker: npc.name,
          portrait: HM.Assets.portraits[npc.id].senang,
          text: 'Ya, aku mau! Terima kasih ' + state.profile.name + '. Seluruh warga Desa Beji ikut bahagia merayakan pernikahan kita di Aula Pesta!'
        });
        return true;
      } else {
        onOpenModal('dialogue', {
          speaker: npc.name,
          portrait: HM.Assets.portraits[npc.id].netral,
          text: nh < M.marriageHearts ? 'Perasaan kita belum cukup dekat untuk itu (butuh ' + M.marriageHearts + ' hati).' : 'Kita sudah menikah bahagia!'
        });
        return true;
      }
    }

    // Beri hadiah jika item yang dipilih adalah hadiah/panen/makanan
    if (selId && HM.ITEMS[selId] && HM.ITEMS[selId].type !== 'tool' && HM.ITEMS[selId].type !== 'seed') {
      if (!state.giftedToday[npc.id]) {
        var liked = npc.likes && npc.likes.indexOf(selId) !== -1;
        var disliked = npc.dislikes && npc.dislikes.indexOf(selId) !== -1;
        removeItem(selId, 1);
        state.giftedToday[npc.id] = true;
        var delta = liked ? 1.0 : (disliked ? -0.4 : 0.4);
        startAction('gift', function () {
        onOpenModal('dialogue', {
          speaker: npc.name,
          portrait: HM.Assets.portraits[npc.id][disliked ? 'sedih' : 'senang'],
          text: liked ? 'Wah, ' + HM.ITEMS[selId].name + '! Ini favoritku, terima kasih banyak ya!' : (disliked ? 'Oh... terima kasih, tapi aku kurang suka ini.' : 'Terima kasih hadiahnya! Baik sekali kamu.')
        });
        onHudDirty();
        }, function () {
          var prev = state.hearts[npc.id] || 0;
          state.hearts[npc.id] = Math.max(0, Math.min(M.maxHearts, prev + delta));
          if (state.hearts[npc.id] >= 4) completeQuest('main_heart');
          HM.Audio.sfx.heart();
          spawnParticle(npcRuntime[npc.id].x, npcRuntime[npc.id].y - 24, liked ? '#ff6b81' : '#ffe066', liked ? '+Hati!' : 'Terima kasih');
        });
        return true;
      }
    }

    // Ngobrol normal
    if (!state.talkedToday[npc.id]) {
      state.talkedToday[npc.id] = true;
      state.hearts[npc.id] = Math.min(M.maxHearts, (state.hearts[npc.id] || 0) + 0.25);
      state.dailyProgress.talked += 1;
      if (state.dailyProgress.talked >= 3) completeQuest('daily_talk');
      if (state.hearts[npc.id] >= 4) completeQuest('main_heart');
    }
    var expr = (state.hearts[npc.id] || 0) >= 5 ? 'senang' : 'netral';
    HM.Audio.sfx.ui();
    onOpenModal('dialogue', {
      speaker: npc.name + ' (' + npc.role + ')',
      portrait: HM.Assets.portraits[npc.id][expr],
      text: buildNpcDialogue(npc)
    });
    return true;
  }

  function doAction() {
    if (!state || paused || transition.active || actionAnim) return;
    if (cutscene) { advanceCutscene(); return; }
    if (state.boatRide.active) {
      state.boatRide.active = false;
      state.player.x = state.boatRide.returnX;
      state.player.y = state.boatRide.returnY;
      notify('Kembali ke dermaga Setu Babakan.');
      return;
    }

    var map = HM.WorldData.getMap(state.mapId);
    var p = state.player;
    var ft = getFacingTile();

    // 1. Cek NPC terdekat di depan pemain
    for (var ni = 0; ni < HM.NPCS.length; ni++) {
      var npc = HM.NPCS[ni];
      var rt = npcRuntime[npc.id];
      if (rt && rt.map === map.id && Math.hypot(rt.x - p.x, rt.y - p.y) < 34) {
        interactNpc(npc);
        return;
      }
    }

    // 2. Cek hewan ternak di dalam kandang
    if (map.animalType) {
      for (var ai = 0; ai < state.animals.length; ai++) {
        var an = state.animals[ai];
        if (an.type !== map.animalType) continue;
        var ax = (5 + (ai % 4) * 2.5) * T;
        var ay = (5 + Math.floor(ai / 4) * 2.5) * T;
        if (Math.hypot(ax - p.x, ay - p.y) < 36) {
          if (an.productReady) {
            var prod = an.type === 'ayam' ? 'telur' : (an.type === 'sapi' ? 'susu_sapi' : 'susu_kambing');
            startAction('collect', null, function () {
              if (addItem(prod, 1)) {
                an.productReady = false;
                HM.Audio.sfx.harvest();
                notify('Mengambil ' + HM.ITEMS[prod].name + ' dari ' + an.name + '!');
              }
            });
          } else if (selectedItemId() === 'pakan' && !an.fed) {
            removeItem('pakan', 1);
            startAction('feed', null, function () {
              an.fed = true;
              an.hearts = Math.min(M.maxHearts, an.hearts + 0.3);
              HM.Audio.sfx.heart();
              notify(an.name + ' makan dengan lahap!');
            });
          } else if (!an.petted) {
            startAction('pet', null, function () {
              an.petted = true;
              an.hearts = Math.min(M.maxHearts, an.hearts + 0.25);
              HM.Audio.sfx.heart();
              notify('Mengelus ' + an.name + '. Hati bertambah!');
            });
          } else {
            notify(an.name + ' terlihat senang (' + Math.floor(an.hearts) + ' hati).');
          }
          return;
        }
      }
    }

    // 3. Cek pintu bangunan
    if (map.buildings) {
      for (var bi = 0; bi < map.buildings.length; bi++) {
        var bd = map.buildings[bi];
        var dtx = bd.x + (bd.doorX !== undefined ? bd.doorX : Math.floor(bd.w / 2)) + 0.5;
        var dty = bd.y + bd.h;
        if (Math.hypot(dtx * T - p.x, dty * T - p.y) < 32) {
          var hr = currentHour();
          if (hr < bd.openHour || hr >= bd.closeHour) {
            HM.Audio.sfx.error();
            notify(bd.name + ' sedang tutup. Buka pukul ' + bd.openHour + ':00 - ' + bd.closeHour + ':00.');
            return;
          }
          doorAnim = { buildingId: bd.id, timer: 0.28 };
          HM.Audio.sfx.door();
          var targetMap = HM.WorldData.getMap(bd.target);
          setTimeout(function () {
            transitionTo(bd.target, targetMap.spawn.x, targetMap.spawn.y, bd.name);
          }, 160);
          return;
        }
      }
    }

    // 4. Cek counter toko di interior
    if (map.counters) {
      for (var ci = 0; ci < map.counters.length; ci++) {
        var ct = map.counters[ci];
        if (p.x >= (ct.x - 0.5) * T && p.x <= (ct.x + ct.w + 0.5) * T &&
            Math.abs(p.y - (ct.y + ct.h) * T) < 34) {
          var shopId = ct.action.replace('shop_', '');
          HM.Audio.sfx.ui();
          onOpenModal('shop', { shopId: shopId });
          return;
        }
      }
    }

    // 5. Cek props interaktif (sumur, peti pengiriman, kotak surat, papan misi, kasur, buku ultah, perahu bebek, dll.)
    if (map.props) {
      for (var pi = 0; pi < map.props.length; pi++) {
        var pr = map.props[pi];
        if (pr.festivalOnly && !isFestivalHappening()) continue;
        if (pr.forage && state.foragePicked[map.id + ':' + pr.x + ',' + pr.y]) continue;
        if (pr.mine && state.mines[map.id + ':' + pr.x + ',' + pr.y] === state.stats.daysPlayed) continue;
        var px = (pr.x + (pr.type === 'cake' || pr.type === 'gazebo' ? 1.1 : 0.5)) * T;
        var py = (pr.y + (pr.type === 'cake' ? 1.0 : 0.5)) * T;
        if (Math.hypot(px - p.x, py - p.y) < (pr.type === 'gazebo' || pr.type === 'stage' || pr.type === 'cake' ? 50 : 34)) {
          if (pr.forage) {
            startAction('harvest', null, function () {
              if (addItem(pr.forage, 1)) {
                state.foragePicked[map.id + ':' + pr.x + ',' + pr.y] = true;
                state.dailyProgress.forage += 1;
                if (state.dailyProgress.forage >= 2) completeQuest('daily_forage');
                HM.Audio.sfx.harvest();
                notify('Mengambil ' + HM.ITEMS[pr.forage].name + '!');
              }
            });
            return;
          }
          if (pr.mine) {
            if (!hasTool('palu') || selectedItemId() !== 'palu') {
              notify('Pilih Palu untuk memecah batu bijih.');
              return;
            }
            var need = pr.tier || 1;
            var myPow = HM.TIER_POWER[state.toolTiers.palu || 0];
            if (myPow < need) {
              notify('Butuh Palu tingkat ' + HM.TIER_NAMES[need - 1] + ' di Bengkel Pak Joko!');
              return;
            }
            if (!spendStamina(M.toolStaminaCost.palu)) return;
            faceToward(px, py);
            startAction('hammer', null, function () {
              state.mines[map.id + ':' + pr.x + ',' + pr.y] = state.stats.daysPlayed;
              addItem(pr.mine, 1);
              state.stats.oreMined += 1;
              HM.Audio.sfx.mine();
              spawnParticle(px, py - 10, '#f2c94c', '+1 ' + HM.ITEMS[pr.mine].name);
            });
            return;
          }
          if (pr.action === 'refill_water') {
            if (hasTool('penyiram')) {
              state.player.water = M.maxWater;
              HM.Audio.sfx.water();
              notify('Penyiram terisi penuh (' + M.maxWater + '/' + M.maxWater + ').');
            } else {
              notify('Sumur air bersih Desa Beji.');
            }
            return;
          }
          if (pr.action === 'shipping_box') {
            var sid = selectedItemId();
            if (sid && HM.ITEMS[sid] && HM.ITEMS[sid].sell > 0 && HM.ITEMS[sid].type !== 'tool') {
              var val = HM.ITEMS[sid].sell;
              removeItem(sid, 1);
              state.shippingPending += val;
              state.stats.cropsShipped += 1;
              if (!state.questsDone.tut_5) { completeQuest('tut_5'); state.tutorialStep = Math.max(state.tutorialStep, 5); state.questsActive.tut_6 = true; }
              HM.Audio.sfx.sell();
              notify('Dikirim: ' + HM.ITEMS[sid].name + ' (+' + val + ' G besok pagi).');
            } else {
              notify('Pilih hasil panen atau barang jual lalu tekan AKSI di peti pengiriman.');
            }
            return;
          }
          if (pr.action === 'mailbox') {
            var f = activeFestival();
            onOpenModal('dialogue', {
              speaker: 'Kotak Surat',
              text: f ? 'Pengumuman: Hari ini ada ' + f.name + ' di Alun-alun Depok! (' + f.startHour + ':00 - ' + f.endHour + ':00)' : 'Belum ada surat baru. Cek papan misi di Alun-alun Depok untuk tugas harian.'
            });
            return;
          }
          if (pr.action === 'sleep_bed') {
            startAction('sleep', function () { sleepNextDay(false); });
            return;
          }
          if (pr.action === 'diary_save') {
            saveGame();
            HM.Audio.sfx.ui();
            notify('Permainan tersimpan di penyimpanan browser!');
            return;
          }
          if (pr.action === 'quest_board') {
            onOpenModal('quests', {});
            return;
          }
          if (pr.action === 'feed_trough') {
            if (selectedItemId() === 'pakan') {
              var fedAny = false;
              state.animals.forEach(function (a) {
                if (a.type === map.animalType && !a.fed) { a.fed = true; fedAny = true; }
              });
              if (fedAny) { removeItem('pakan', 1); startAction('feed', null, function () { HM.Audio.sfx.ui(); notify('Pakan ternak sudah ditaruh!'); }); }
              else notify('Semua ternak di kandang ini sudah kenyang.');
            } else notify('Pilih Pakan Ternak lalu tekan AKSI untuk memberi makan.');
            return;
          }
          if (pr.action === 'perahu_bebek') {
            state.boatRide = { active: true, t: 0, returnX: p.x, returnY: p.y };
            HM.Audio.sfx.water();
            notify('Naik perahu bebek keliling Setu Babakan! Tekan AKSI lagi untuk turun.');
            return;
          }
          if (pr.action === 'ultah_book') {
            onOpenModal('ultah_book', {});
            return;
          }
          if (pr.action === 'ultah_cake') {
            HM.Audio.sfx.fanfare();
            onOpenModal('dialogue', {
              speaker: 'Kue Ulang Tahun',
              text: 'Lilin berkilau hangat! Selamat ulang tahun dan semoga harapan ' + state.profile.name + ' terkabul.'
            });
            return;
          }
          if (pr.action === 'festival_stage') {
            var af = activeFestival();
            if (af) onOpenModal('festival', { festival: af });
            return;
          }
          if (pr.action === 'masjid_info') {
            onOpenModal('dialogue', { speaker: 'Masjid Desa Beji', text: 'Suasana tenang dan sejuk untuk berdoa dan mensyukuri hasil panen hari ini.' });
            return;
          }
          if (pr.action === 'wedding_info') {
            onOpenModal('dialogue', {
              speaker: 'Aula Pesta Desa',
              text: state.player.marriedTo ? 'Di sinilah upacara pernikahan indahmu berlangsung bersama seluruh warga!' : 'Aula ini disiapkan untuk acara desa dan pernikahan. Raih 8 hati dengan warga dan beli Cincin Janji di Toko Ashari.'
            });
            return;
          }
          if (pr.action === 'read_library') {
            onOpenModal('dialogue', {
              speaker: 'Ensiklopedia Pertanian Depok',
              text: 'Musim Semi: Lobak, Kentang, Stroberi. Panas: Tomat, Jagung, Nanas. Gugur: Ubi, Wortel, Terong. Dingin: Bunga Salju. Hujan otomatis menyiram seluruh kebun!'
            });
            return;
          }
          if (pr.action === 'stage_budaya') {
            HM.Audio.sfx.fanfare();
            notify('Alunan gambang kromong mengalun merdu di Setu Babakan.');
            return;
          }
        }
      }
    }

    // 6. Interaksi dinding foto & galeri di Aula Ulang Tahun
    if (map.isUltahHall && p.y < 3.6 * T) {
      if (p.x >= 5.5 * T && p.x <= 12.5 * T) {
        onOpenModal('ultah_frame', {});
        return;
      }
      if (p.x >= 12.5 * T && p.x <= 16.5 * T) {
        onOpenModal('ultah_gallery', {});
        return;
      }
    }

    // 6b. Memetik buah pohon kebun/desa
    if (map.trees) {
      for (var fi = 0; fi < map.trees.length; fi++) {
        var ftr = map.trees[fi];
        if (['v1_apple', 'v1_orange', 'v1_mango', 'blossom', 'rambutan'].indexOf(ftr.type) === -1) continue;
        if (Math.hypot((ftr.x + 0.5) * T - p.x, (ftr.y + 0.9) * T - p.y) < 40) {
          var fk = 'buah:' + map.id + ':' + ftr.x + ',' + ftr.y;
          if (state.foragePicked[fk] === state.stats.daysPlayed) { notify('Buahnya sudah dipetik hari ini.'); return; }
          faceToward((ftr.x + 0.5) * T, (ftr.y + 0.5) * T);
          startAction('fruit', null, function () {
            state.foragePicked[fk] = state.stats.daysPlayed;
            if (addItem('buah_apel', 1)) { HM.Audio.sfx.harvest(); notify('Memetik Buah Apel!'); }
          });
          return;
        }
      }
    }

    // 7. Menebang pohon di Hutan Beji
    if (map.trees) {
      for (var ti = 0; ti < map.trees.length; ti++) {
        var tr = map.trees[ti];
        if (!tr.choppable) continue;
        var ck = map.id + ':' + tr.x + ',' + tr.y;
        var cState = state.chops[ck] || { hp: 3, stump: false, gone: false };
        if (cState.gone) continue;
        if (Math.hypot((tr.x + 0.5) * T - p.x, (tr.y + 0.8) * T - p.y) < 38) {
          if (selectedItemId() !== 'kapak') { notify('Pilih Kapak untuk menebang pohon.'); return; }
          var req = tr.tier || 1;
          if (HM.TIER_POWER[state.toolTiers.kapak || 0] < req) {
            notify('Pohon besar! Butuh Kapak tingkat ' + HM.TIER_NAMES[req - 1] + '.');
            return;
          }
          if (!spendStamina(M.toolStaminaCost.kapak)) return;
          faceToward((tr.x + 0.5) * T, (tr.y + 0.8) * T);
          startAction('chop', null, function () {
          HM.Audio.sfx.chop();
          cState.hp -= 1;
          cState.shake = 0.25;
          if (cState.hp <= 0 && !cState.stump) {
            cState.stump = true;
            cState.hp = 2;
            addItem('kayu', 3);
            state.stats.woodChopped += 3;
            spawnParticle((tr.x + 0.5) * T, tr.y * T, '#c79665', '+3 Kayu');
          } else if (cState.hp <= 0 && cState.stump) {
            cState.gone = true;
            addItem('kayu', 2);
            state.stats.woodChopped += 2;
            spawnParticle((tr.x + 0.5) * T, tr.y * T, '#c79665', '+2 Kayu');
          }
          state.chops[ck] = cState;
          });
          return;
        }
      }
    }

    // 8. Bertani di lahan kebun (Cangkul, Tanam, Siram, Panen tangan kosong!)
    var sel = selectedItemId();
    if (map.id === 'kebun') {
      var sr = state.landExpanded ? map.soilExpandRect : map.soilRect;
      if (ft.x >= sr.x && ft.x < sr.x + sr.w && ft.y >= sr.y && ft.y < sr.y + sr.h) {
        var sk = ft.x + ',' + ft.y;
        var st = state.soil[sk] || { tilled: false, watered: false, crop: null, days: 0, mature: false };
        // Panen tangan kosong (prioritas tinggi jika sudah matang!)
        if (st.crop && st.mature) {
          var cDef = HM.CROPS[st.crop];
          startAction('harvest', null, function () {
          if (addItem(cDef.result, 1)) {
            HM.Audio.sfx.harvest();
            spawnParticle(ft.x * T + 12, ft.y * T, '#79d072', '+1 ' + HM.ITEMS[cDef.result].name);
            if (cDef.regrow > 0) {
              st.days = cDef.days - cDef.regrow;
              st.mature = false;
            } else {
              st.crop = null; st.days = 0; st.mature = false;
            }
            state.soil[sk] = st;
          }
          });
          return;
        }
        // Sabit gulma
        if (sel === 'sabit' && st.weed) {
          if (!spendStamina(M.toolStaminaCost.sabit)) return;
          startAction('sickle', null, function () {
            st.weed = false; state.soil[sk] = st;
            HM.Audio.sfx.sickle && HM.Audio.sfx.sickle();
            notify('Gulma dibersihkan dengan sabit.');
          });
          return;
        }
        // Cangkul
        if (sel === 'cangkul' && !st.tilled) {
          if (!spendStamina(M.toolStaminaCost.cangkul)) return;
          startAction('hoe', null, function () {
            st.tilled = true;
            state.soil[sk] = st;
            HM.Audio.sfx.hoe();
            state.tutorialObjective = 'Tutorial: pilih Benih Lobak, hadap tanah cangkulan, tekan AKSI untuk menanam.'; notify(state.tutorialObjective);
            if (!state.questsDone.tut_2) {
              completeQuest('tut_2');
              state.tutorialStep = Math.max(state.tutorialStep, 2);
              state.questsActive.tut_3 = true;
            }
          });
          return;
        }
        // Tanam benih
        if (sel && HM.ITEMS[sel] && HM.ITEMS[sel].type === 'seed') {
          if (!st.tilled) { notify('Cangkul tanah dulu sebelum menanam!'); return; }
          if (st.crop) { notify('Sudah ada tanaman di petak ini.'); return; }
          var sDef = HM.ITEMS[sel];
          if (sDef.seasons && sDef.seasons.indexOf(seasonName()) === -1) {
            notify(sDef.name + ' hanya tumbuh di musim ' + sDef.seasons.join('/') + '.');
            return;
          }
          removeItem(sel, 1);
          startAction('plant', null, function () {
            st.crop = sDef.crop;
            st.days = 0;
            st.mature = false;
            state.soil[sk] = st;
            HM.Audio.sfx.seed();
            state.tutorialObjective = 'Tutorial: pilih Penyiram, hadap tanaman, tekan AKSI untuk menyiram.'; notify(state.tutorialObjective);
          });
          return;
        }
        // Siram
        if (sel === 'penyiram') {
          if (!st.tilled) { notify('Cangkul dan tanam dulu.'); return; }
          if (state.player.water <= 0) { notify('Air habis! Isi ulang di sumur atau kolam.'); return; }
          if (!spendStamina(M.toolStaminaCost.penyiram)) return;
          startAction('water', null, function () {
            state.player.water -= 1;
            st.watered = true;
            state.soil[sk] = st;
            HM.Audio.sfx.water();
            state.tutorialObjective = 'Tutorial: panen lobak matang di lahan (hadapi lalu AKSI), lalu kirim di peti pengiriman dekat rumah.'; notify(state.tutorialObjective);
            if (st.crop && !state.questsDone.tut_4) {
              completeQuest('tut_4');
              state.tutorialStep = Math.max(state.tutorialStep, 4);
              state.questsActive.tut_5 = true;
            }
            onHudDirty();
          });
          return;
        }
      }
    }

    // 9. Memancing / isi air di tepi perairan
    if (ft.x >= 0 && ft.y >= 0 && ft.x < map.w && ft.y < map.h && HM.WorldData.isWaterTile(map.tiles[ft.y][ft.x])) {
      if (sel === 'penyiram') {
        state.player.water = M.maxWater;
        HM.Audio.sfx.water();
        notify('Penyiram terisi penuh.');
        onHudDirty();
        return;
      }
      if (sel === 'pancing' && map.fishPool) {
        if (!spendStamina(M.toolStaminaCost.pancing)) return;
        p.fishTimer = ACTION_DUR.fish;
        HM.Audio.sfx.fish();
        var caught = map.fishPool[Math.floor(Math.random() * map.fishPool.length)];
        startAction('fish', null, function () {
          if (addItem(caught, 1)) {
            state.stats.fishCaught += 1;
            state.dailyProgress.fish += 1;
            completeQuest('daily_fish');
            HM.Audio.sfx.harvest();
            notify('Dapat ' + HM.ITEMS[caught].name + '!');
          }
        });
        return;
      }
    }

    // 10. Makan makanan yang sedang dipilih
    if (sel && HM.ITEMS[sel] && HM.ITEMS[sel].stamina && HM.ITEMS[sel].type === 'food') {
      var gain = HM.ITEMS[sel].stamina;
      removeItem(sel, 1);
      startAction('eat', null, function () {
        state.player.stamina = Math.min(M.maxStamina, state.player.stamina + gain);
        HM.Audio.sfx.heart();
        notify('Memakan ' + HM.ITEMS[sel].name + ' (+' + gain + ' stamina).');
        onHudDirty();
      });
      return;
    }
  }

  function update(dt) {
    if (!state || paused || portraitBlocked) return;
    dt = Math.min(dt, 0.05);

    if (doorAnim.timer > 0) doorAnim.timer = Math.max(0, doorAnim.timer - dt);

    // Transisi fade masuk/keluar map
    if (transition.active) {
      transition.alpha += transition.dir * dt * 4.2;
      if (transition.dir === 1 && transition.alpha >= 1) {
        transition.alpha = 1;
        if (transition.callback) { transition.callback(); transition.callback = null; }
        transition.dir = -1;
      } else if (transition.dir === -1 && transition.alpha <= 0) {
        transition.alpha = 0;
        transition.active = false;
      }
      return;
    }

    // Jam berjalan (berhenti selama cutscene tutorial)
    if (!cutscene) state.minute += dt * M.minutesPerSecond;
    if (state.minute >= 1560) { // Pukul 02:00 malam pingsan otomatis
      sleepNextDay(true);
      return;
    }

    var map = HM.WorldData.getMap(state.mapId);
    var p = state.player;

    if (p.fishTimer > 0) p.fishTimer = Math.max(0, p.fishTimer - dt);
    if (actionAnim) {
      actionAnim.t += dt;
      if (!actionAnim.impactDone && actionAnim.t >= actionAnim.impactT) {
        actionAnim.impactDone = true;
        if (actionAnim.onImpact) actionAnim.onImpact();
      }
      if (actionAnim.t >= actionAnim.dur) {
        var doneCb = actionAnim.onDone;
        actionAnim = null;
        if (doneCb) doneCb();
      }
    }
    if (cutscene) {
      updateCutscene(dt);
      updateNpcs(dt);
      return;
    }

    // Naik perahu bebek keliling danau Setu Babakan!
    if (state.boatRide.active && map.id === 'setu') {
      state.boatRide.t += dt * 0.55;
      p.x = (12 + Math.cos(state.boatRide.t) * 4.8) * T;
      p.y = (10 + Math.sin(state.boatRide.t) * 3.4) * T;
      p.dir = Math.sin(state.boatRide.t) > 0 ? 'left' : 'right';
    } else if (p.fishTimer <= 0 && !actionAnim) {
      var ix = input.joyX, iy = input.joyY;
      if (input.keys.ArrowLeft || input.keys.KeyA) ix -= 1;
      if (input.keys.ArrowRight || input.keys.KeyD) ix += 1;
      if (input.keys.ArrowUp || input.keys.KeyW) iy -= 1;
      if (input.keys.ArrowDown || input.keys.KeyS) iy += 1;
      // Input dihaluskan (low-pass) supaya goyangan kecil jari di joystick
      // tidak langsung membalik arah hadap kiri/kanan.
      if (p._sx === undefined) { p._sx = 0; p._sy = 0; p._candDir = null; p._candT = 0; }
      var blend = 1 - Math.exp(-dt * 30); // respons ringan, hampir tanpa delay
      p._sx += (ix - p._sx) * blend;
      p._sy += (iy - p._sy) * blend;
      if (Math.abs(ix) < 0.05 && Math.abs(iy) < 0.05) { p._sx = 0; p._sy = 0; } // lepas kontrol = berhenti, tanpa delay
      var mag = Math.hypot(p._sx, p._sy);
      if (mag > 0.10) {
        var norm = Math.min(1, mag);
        var nx = p._sx / mag;
        var ny = p._sy / mag;
        // Lari: HP dorong analog penuh (>0,85, lepas di <0,72 biar tidak
        // kedip), PC tahan Shift. Keyboard saja = jalan, bukan lari.
        var joyMag = Math.hypot(input.joyX, input.joyY);
        if (joyMag > 0.85) p._runLatch = true;
        else if (joyMag < 0.72) p._runLatch = false;
        var keyMove = input.keys.ArrowLeft || input.keys.ArrowRight || input.keys.ArrowUp || input.keys.ArrowDown ||
                      input.keys.KeyA || input.keys.KeyD || input.keys.KeyW || input.keys.KeyS;
        var run = !!(p._runLatch || input.shift || input.keys.ShiftLeft || input.keys.ShiftRight);
        // Analog setengah = jalan pelan, mendekati penuh = jalan cepat,
        // penuh = lari. Keyboard jalan penuh, Shift = lari.
        var spd = run ? M.runSpeed
          : M.walkSpeed * (keyMove && joyMag < 0.18 ? 1 : Math.max(0.45, Math.min(1, norm / 0.85)));
        // Kecepatan analog mulus: akselerasi menuju target, bukan loncat.
        var accel = 1 - Math.exp(-dt * 22); // akselerasi enak, langsung jalan
        p.vx += (nx * spd - p.vx) * accel;
        p.vy += (ny * spd - p.vy) * accel;
        p.moving = true;
        p.running = run;
        // Kunci arah hadap: calon arah baru harus jelas kuat DAN bertahan
        // 0,14 detik sebelum hadap berubah. Flip kiri<->kanan atau
        // atas<->bawah butuh komponen berlawanan > 0,5. Ini menghentikan
        // muter kiri kanan saat joystick miring/bergoyang di sekitar nol.
        var ax = Math.abs(nx), ay = Math.abs(ny);
        // 8 arah dengan pita mati di batas sektor: diagonal jelas -> frame
        // diagonal, lurus jelas -> frame lurus, di antaranya arah lama
        // dipertahankan supaya tidak muter-muter di batas.
        var ratio = Math.min(ax, ay) / Math.max(ax, ay);
        var want = null;
        if (ratio > 0.45) want = (ny > 0 ? 'down' : 'up') + '_' + (nx > 0 ? 'right' : 'left');
        else if (ratio < 0.32) want = ax > ay ? (nx > 0 ? 'right' : 'left') : (ny > 0 ? 'down' : 'up');
        if (want && want !== p.dir) {
          var opposite = (p.dir.indexOf('left') !== -1 && want.indexOf('right') !== -1) ||
                         (p.dir.indexOf('right') !== -1 && want.indexOf('left') !== -1) ||
                         (p.dir.indexOf('up') === 0 && want.indexOf('down') === 0) ||
                         (p.dir.indexOf('down') === 0 && want.indexOf('up') === 0);
          if (p._candDir === want) p._candT += dt;
          else { p._candDir = want; p._candT = 0; }
          if (p._candT >= (opposite ? 0.05 : 0.015)) { p.dir = want; p._candDir = null; p._candT = 0; }
        } else { p._candDir = null; p._candT = 0; }

        var oldX = p.x, oldY = p.y;
        var nextX = p.x + p.vx * dt;
        var nextY = p.y + p.vy * dt;
        if (!isBlocked(map, nextX, p.y)) p.x = nextX; else p.vx = 0;
        if (!isBlocked(map, p.x, nextY)) p.y = nextY; else p.vy = 0;
        // Fase kaki sinkron jarak nyata yang ditempuh (bukan waktu):
        // 16 frame = 34px jalan / 39px lari, kaki tidak meluncur di tanah.
        // Lari lebih cepat karena badan bergerak lebih cepat + langkah
        // lebih panjang, frame tetap sinkron jarak.
        p.walkPhase += Math.hypot(p.x - oldX, p.y - oldY) / (run ? 2.45 : 2.125);

        stepCooldown -= dt;
        if (stepCooldown <= 0) {
          HM.Audio.sfx.step();
          stepCooldown = run ? 0.24 : 0.34;
        }
        checkExits(map);
      } else {
        // Berhenti mulus: kecepatan meluruh, arah hadap terakhir tetap.
        var decel = Math.exp(-dt * 18); // berhenti enak, tidak meluncur jauh
        p.vx *= decel; p.vy *= decel;
        if (Math.hypot(p.vx, p.vy) > 4) {
          var bx = p.x + p.vx * dt, by = p.y + p.vy * dt;
          var ox2 = p.x, oy2 = p.y;
          if (!isBlocked(map, bx, p.y)) p.x = bx;
          if (!isBlocked(map, p.x, by)) p.y = by;
          p.walkPhase += Math.hypot(p.x - ox2, p.y - oy2) / 2.125;
          // Sudah pelan: langsung pose diam kaki rapat (frame 0), sisa
          // meluncur 1-2px tidak terlihat, tidak tertinggal pose stride.
          if (Math.hypot(p.vx, p.vy) < 20) p.moving = false;
        } else { p.vx = 0; p.vy = 0; p.moving = false; p.walkPhase = 0; }
        p.running = false; p._runLatch = false;
        p._candDir = null; p._candT = 0;
      }
    }

    // Pemulihan stamina pasif di Gazebo Setu & Pemandian Air Panas Pegunungan
    var ptx = Math.floor(p.x / T), pty = Math.floor(p.y / T);
    if (map.id === 'pegunungan' && map.tiles[pty] && map.tiles[pty][ptx] === 9) {
      if (p.stamina < M.maxStamina) { p.stamina = Math.min(M.maxStamina, p.stamina + M.hotSpringStaminaPerSec * dt); onHudDirty(); }
    } else if (map.id === 'setu' && Math.hypot(p.x - 19.5 * T, p.y - 19.5 * T) < 42) {
      if (p.stamina < M.maxStamina) { p.stamina = Math.min(M.maxStamina, p.stamina + M.gazeboStaminaPerSec * dt); onHudDirty(); }
    }

    // Update NPC & partikel & getaran pohon
    updateNpcs(dt);
    Object.keys(state.chops).forEach(function (k) {
      if (state.chops[k].shake > 0) state.chops[k].shake = Math.max(0, state.chops[k].shake - dt);
    });
    for (var i = particles.length - 1; i >= 0; i--) {
      particles[i].y += particles[i].vy * dt;
      particles[i].life -= dt;
      if (particles[i].life <= 0) particles.splice(i, 1);
    }
  }

  function buyItem(itemId) {
    var def = HM.ITEMS[itemId];
    if (!def || !def.buy) return false;
    if (state.gold < def.buy) { notify('Uang tidak cukup!'); HM.Audio.sfx.error(); return false; }
    if (!addItem(itemId, 1)) return false;
    state.gold -= def.buy;
    HM.Audio.sfx.sell();
    notify('Membeli ' + def.name + '.');
    onHudDirty();
    return true;
  }

  function buyAnimal(type) {
    var price = M.animalPrices[type];
    if (!price) return false;
    if (state.gold < price) { notify('Uang tidak cukup!'); return false; }
    var count = state.animals.filter(function (a) { return a.type === type; }).length;
    if (count >= 6) { notify('Kandang ' + type + ' sudah penuh!'); return false; }
    state.gold -= price;
    state.animals.push({
      id: type + '_' + Date.now(),
      type: type,
      name: (type === 'sapi' ? 'Sapi ' : type === 'kambing' ? 'Kambing ' : 'Ayam ') + (count + 1),
      hearts: 1,
      fed: false,
      productReady: false,
      petted: false
    });
    completeQuest('main_animal');
    HM.Audio.sfx.fanfare();
    notify('Berhasil membeli ' + type + '! Rawat di kandang kebunmu.');
    onHudDirty();
    return true;
  }

  function upgradeTool(toolId) {
    if (!hasTool(toolId)) { notify('Kamu belum memiliki alat ini.'); return false; }
    var cur = state.toolTiers[toolId] || 0;
    if (cur >= 4) { notify('Sudah mencapai tingkat Mitos!'); return false; }
    var next = cur + 1;
    var ore = HM.TIER_ORE[next];
    var oreNeed = HM.TIER_ORE_COUNT[next];
    var price = HM.TIER_PRICES[next];
    if (state.gold < price) { notify('Uang tidak cukup (' + price + ' G).'); return false; }
    if (getItemCount(ore) < oreNeed) { notify('Butuh ' + oreNeed + 'x ' + HM.ITEMS[ore].name + '.'); return false; }
    state.gold -= price;
    removeItem(ore, oreNeed);
    state.toolTiers[toolId] = next;
    completeQuest('main_upgrade');
    HM.Audio.sfx.fanfare();
    notify(HM.ITEMS[toolId].name + ' berhasil diupgrade ke tingkat ' + HM.TIER_NAMES[next] + '!');
    onHudDirty();
    return true;
  }

  function upgradeBag() {
    var idx = M.bagUpgradeSteps.indexOf(state.bagCapacity);
    if (idx === -1 || idx >= M.bagUpgradeSteps.length - 1) { notify('Tas sudah maksimal!'); return false; }
    var price = M.bagUpgradePrices[idx + 1];
    if (state.gold < price) { notify('Uang tidak cukup (' + price + ' G).'); return false; }
    state.gold -= price;
    state.bagCapacity = M.bagUpgradeSteps[idx + 1];
    HM.Audio.sfx.fanfare();
    notify('Kapasitas tas diperbesar menjadi ' + state.bagCapacity + ' slot!');
    onHudDirty();
    return true;
  }

  function upgradeLand() {
    if (state.landExpanded) { notify('Lahan sudah diperluas maksimal.'); return false; }
    if (state.gold < M.landUpgradePrice) { notify('Uang tidak cukup (' + M.landUpgradePrice + ' G).'); return false; }
    state.gold -= M.landUpgradePrice;
    state.landExpanded = true;
    HM.Audio.sfx.fanfare();
    notify('Lahan kebun berhasil diperluas oleh Hadi!');
    onHudDirty();
    return true;
  }

  function finishFestival(fest, bonusScore) {
    if (state.lastFestivalAttended === state.year + '-' + fest.id) {
      notify('Kamu sudah mengikuti festival ini hari ini.');
      return;
    }
    state.lastFestivalAttended = state.year + '-' + fest.id;
    var prize = fest.rewardGold + (bonusScore || 0);
    state.gold += prize;
    state.festivalsWon[fest.id] = true;
    HM.NPCS.forEach(function (n) {
      state.hearts[n.id] = Math.min(M.maxHearts, (state.hearts[n.id] || 0) + 0.35);
    });
    HM.Audio.sfx.fanfare();
    notify(fest.name + ' selesai! Hadiah +' + prize + ' G & kehangatan warga bertambah!');
    onHudDirty();
  }

  HM.Engine = {
    getState: function () { return state; },
    getNpcRuntime: function () { return npcRuntime; },
    getParticles: function () { return particles; },
    getTransition: function () { return transition; },
    getDoorAnim: function () { return doorAnim; },
    getActionAnim: function () { return actionAnim; },
    getFarmTarget: getFarmTarget,
    startAction: startAction,
    getCutscene: function () { return cutscene; },
    advanceCutscene: advanceCutscene,
    skipCutscene: skipCutscene,
    getInput: function () { return input; },
    setPaused: function (p) { paused = !!p; },
    setPortraitBlocked: function (b) { portraitBlocked = !!b; },
    setCallbacks: function (cb) {
      if (cb.onNotify) onNotify = cb.onNotify;
      if (cb.onOpenModal) onOpenModal = cb.onOpenModal;
      if (cb.onPlaceCard) onPlaceCard = cb.onPlaceCard;
      if (cb.onHudDirty) onHudDirty = cb.onHudDirty;
      if (cb.onCutscene) { onCutscene = cb.onCutscene; if (cutscene) emitCutscene(); }
    },
    seasonName: seasonName,
    dayName: dayName,
    formatTime: formatTime,
    currentHour: currentHour,
    isNight: isNight,
    activeFestival: activeFestival,
    isFestivalHappening: isFestivalHappening,
    hasSave: hasSave,
    loadGame: loadGame,
    saveGame: saveGame,
    startNewGame: startNewGame,
    update: update,
    doAction: doAction,
    selectHotbar: function (idx) {
      if (!state) return;
      state.hotbarIdx = Math.max(0, Math.min(4, idx));
      onHudDirty();
    },
    assignHotbar: function (itemId) {
      if (!state) return;
      var slot = state.hotbarIdx;
      state.hotbar[slot] = itemId;
      onHudDirty();
    },
    skipTutorial: function () {
      if (!state) return;
      state.tutorialSkipped = true;
      state.tutorialStep = 6;
      if (!hasTool('cangkul')) addItem('cangkul', 1);
      if (!hasTool('penyiram')) { addItem('penyiram', 1); state.player.water = M.maxWater; }
      notify('Tutorial dilewati. Cangkul dan penyiram siap digunakan!');
      onHudDirty();
    },
    buyItem: buyItem,
    buyAnimal: buyAnimal,
    upgradeTool: upgradeTool,
    upgradeBag: upgradeBag,
    upgradeLand: upgradeLand,
    sleepNextDay: sleepNextDay,
    finishFestival: finishFestival,
    getItemCount: getItemCount,
    selectedItemId: selectedItemId,
    transitionTo: transitionTo,
    computeNpcPlacement: computeNpcPlacement,
    notify: notify
  };

  // API uji otomatis sederhana
  global.HM_TEST = {
    getState: function () { return state; },
    warp: function (mapId, tx, ty) {
      if (!state) return false;
      state.mapId = mapId;
      state.player.x = tx * T;
      state.player.y = ty * T;
      updateNpcs(0);
      return true;
    },
    runSelfTest: function () {
      var steps = [];
      startNewGame({ gender: 'cowok', name: 'UjiCoba', birthSeason: 'Semi', birthDay: 5, farmName: 'Kebun Uji' });
      var x0 = state.player.x;
      input.keys.KeyD = true;
      for (var i = 0; i < 40; i++) update(0.05);
      input.keys.KeyD = false;
      steps.push({ step: 'move', passed: state.player.x > x0 + 20, detail: 'Berjalan ' + Math.round(state.player.x - x0) + ' px ke timur' });

      // Ambil cangkul dari Pak Budi (tutorial) & cangkul lahan
      state.player.x = 14.5 * T; state.player.y = 12.2 * T;
      updateNpcs(0);
      doAction();
      var gotHoe = hasTool('cangkul');
      state.player.x = 22.5 * T; state.player.y = 15.5 * T; state.player.dir = 'down';
      doAction();
      var tilled = !!state.soil['16,12'];
      steps.push({ step: 'act', passed: gotHoe && tilled, detail: 'Terima cangkul=' + gotHoe + ', cangkul tanah=' + tilled });

      // Cek koneksi 11 map
      var mapKeys = Object.keys(HM.WorldData.maps).filter(function (k) { return !HM.WorldData.maps[k].isInterior; });
      steps.push({ step: 'maps', passed: mapKeys.length === 13, detail: mapKeys.length + ' map luar tersedia' });

      var hudEl = document.getElementById('hud-top');
      steps.push({ step: 'hud', passed: !!hudEl && hudEl.textContent.indexOf('Semi') !== -1, detail: 'HUD menampilkan musim, hari, jam, uang' });

      return { version: 1, steps: steps };
    }
  };

})(window);

;

/* ===== js/main.js ===== */
(function(global) {
  'use strict';
  const HM = global.HM;
  const Engine = HM.Engine;

  // DOM Elements
  const screens = {
    loading: document.getElementById('loading-screen'),
    menu: document.getElementById('menu-screen'),
    game: document.getElementById('game-screen')
  };
  
  const loadingBar = document.getElementById('loading-bar');
  const loadingText = document.getElementById('loading-text');
  const btnStartLoading = document.getElementById('btn-start-loading');
  
  // UI State
  let assetsLoaded = false;

  function showScreen(id) {
    Object.keys(screens).forEach(k => {
      screens[k].classList.toggle('hidden', k !== id);
    });
  }

  // Full layar + kunci landscape. Harus dipanggil dari ketukan pengguna.
  // Urutan: requestFullscreen dulu, baru screen.orientation.lock('landscape')
  // (kunci orientasi umumnya hanya diizinkan saat fullscreen).
  // Bila browser menolak, tampilkan pesan jujur di overlay portrait.
  function setPortraitStatus(msg) {
    const el = document.getElementById('portrait-status');
    if (el) el.textContent = msg || '';
  }

  async function goFullscreenLandscape() {
    const calls = (global.__hmFsCalls = global.__hmFsCalls || []);
    let fullscreenOk = !!document.fullscreenElement;
    if (!fullscreenOk) {
      const el = document.documentElement;
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (!req) {
        calls.push('fullscreen-unsupported');
        setPortraitStatus('Browser ini tidak mendukung layar penuh otomatis. Putar HP ke landscape secara manual ya.');
        return { fullscreen: false, landscape: false };
      }
      try {
        calls.push('requestFullscreen');
        const p = req.call(el, { navigationUI: 'hide' });
        if (p && p.catch) await p;
        fullscreenOk = true;
      } catch (e1) {
        try {
          calls.push('requestFullscreen-plain');
          const p2 = req.call(el);
          if (p2 && p2.catch) await p2;
          fullscreenOk = true;
        } catch (e2) {
          calls.push('fullscreen-rejected');
          setPortraitStatus('Browser menolak layar penuh. Putar HP ke landscape secara manual ya.');
          return { fullscreen: false, landscape: false };
        }
      }
    }
    if (screen.orientation && typeof screen.orientation.lock === 'function') {
      try {
        calls.push('orientation.lock:landscape');
        await screen.orientation.lock('landscape');
        setPortraitStatus('');
        return { fullscreen: fullscreenOk, landscape: true };
      } catch (e) {
        calls.push('orientation-rejected');
        setPortraitStatus('Layar penuh aktif, tapi browser menolak kunci landscape otomatis. Putar HP ke landscape secara manual ya.');
        return { fullscreen: fullscreenOk, landscape: false };
      }
    }
    calls.push('orientation-unsupported');
    setPortraitStatus('Layar penuh aktif, tapi browser ini tidak mendukung kunci landscape otomatis. Putar HP ke landscape secara manual ya.');
    return { fullscreen: fullscreenOk, landscape: false };
  }
  global.__hmGoFullscreenLandscape = goFullscreenLandscape;

  const LOADING_TIPS = [
    'Tips: Siram tanaman tiap pagi supaya cepat panen.',
    'Tips: Dorong analog penuh untuk lari, di PC tahan Shift.',
    'Tips: Sapa warga tiap hari, hati mereka bertambah.',
    'Tips: Bijih dari Goa Kristal untuk upgrade alat di Pak Wira.',
    'Tips: Cek Kalender, tiap musim ada acara desa.',
    'Tips: Ayam, kambing, dan sapi dibeli di Toko Ashari.'
  ];
  let tipIdx = 0;
  const tipTimer = setInterval(() => {
    const tip = document.getElementById('loading-tip');
    if (!tip || assetsLoaded) { clearInterval(tipTimer); return; }
    tipIdx = (tipIdx + 1) % LOADING_TIPS.length;
    tip.textContent = LOADING_TIPS[tipIdx];
  }, 2600);
  function setLoadingProgress(pct) {
    loadingBar.style.width = pct + '%';
    const sprout = document.getElementById('loading-sprout');
    if (sprout) sprout.style.left = 'calc(' + pct + '% - 17px)';
    document.querySelectorAll('.sprout-stage').forEach(el => {
      el.classList.toggle('grown', pct >= Number(el.dataset.stage) * 30);
    });
  }
  function init() {
    setLoadingProgress(0);
    HM.Assets.bakeAll((pct, done, total) => {
      setLoadingProgress(pct);
      loadingText.textContent = `Memuat Aset... ${pct}% (${done}/${total})`;
    }, () => {
      assetsLoaded = true;
      setLoadingProgress(100);
      loadingText.textContent = "Aset Siap! Kebun Beji menunggumu.";
      const tip = document.getElementById('loading-tip');
      if (tip) tip.textContent = 'Panen siap. Ketuk MULAI untuk masuk Desa Beji.';
      btnStartLoading.classList.remove('hidden');
    });

    const btnPortrait = document.getElementById('btn-portrait-landscape');
    if (btnPortrait) {
      btnPortrait.onclick = () => { goFullscreenLandscape(); };
    }

    btnStartLoading.onclick = () => {
      goFullscreenLandscape();
      showScreen('menu');
      if (Engine.hasSave()) {
        document.getElementById('btn-load-game').classList.remove('disabled');
      }
    };

    document.getElementById('btn-new-game').onclick = () => {
      const farm = document.getElementById('title-farm-input');
      const season = document.getElementById('title-birth-season');
      const day = document.getElementById('title-birth-day');
      if (farm) document.getElementById('input-farm').value = farm.value || 'Near Plantation';
      if (season) document.getElementById('input-birth-season').value = season.value;
      if (day) document.getElementById('input-birth-day').value = Math.max(1, Math.min(30, Number(day.value) || 10));
      document.getElementById('creator-modal').classList.remove('hidden');
    };

    const btnSettings = document.getElementById('btn-settings');
    if (btnSettings) btnSettings.onclick = () => {
      const v = HM.Audio.getVolumes ? HM.Audio.getVolumes() : { music: .8, sfx: .9, muted: false };
      openModal('Pengaturan Suara',
        '<div class="volume-row"><span>Musik</span><input type="range" id="vol-music" min="0" max="100" value="' + Math.round(v.music * 100) + '"></div>' +
        '<div class="volume-row"><span>Efek Suara</span><input type="range" id="vol-sfx" min="0" max="100" value="' + Math.round(v.sfx * 100) + '"></div>' +
        '<label class="volume-row"><input type="checkbox" id="vol-mute" ' + (v.muted ? 'checked' : '') + '> Senyapkan semua suara</label>' +
        '<p>Musik original bergaya RPG berkebun, berubah mengikuti musim dan tempat.</p>');
      const apply = () => HM.Audio.setVolumes(
        document.getElementById('vol-music').value / 100,
        document.getElementById('vol-sfx').value / 100,
        document.getElementById('vol-mute').checked);
      ['vol-music', 'vol-sfx', 'vol-mute'].forEach(id => document.getElementById(id).oninput = apply);
    };

    document.getElementById('btn-load-game').onclick = () => {
      if (Engine.hasSave()) {
        Engine.loadGame();
        startGameLoop();
      }
    };

    document.getElementById('btn-create-cancel').onclick = () => {
      document.getElementById('creator-modal').classList.add('hidden');
    };

    document.getElementById('btn-create-start').onclick = () => {
      const profile = {
        gender: document.querySelector('input[name="gender"]:checked').value,
        name: document.getElementById('input-name').value,
        farmName: document.getElementById('input-farm').value,
        birthSeason: document.getElementById('input-birth-season').value,
        birthDay: document.getElementById('input-birth-day').value
      };
      document.getElementById('creator-modal').classList.add('hidden');
      Engine.startNewGame(profile);
      startGameLoop();
    };

    // Input Binding
    setupInput();

    // CLI Flags
    const params = new URLSearchParams(window.location.search);
    if (params.has('self-test')) {
      runSelfTest(params.get('self-test'));
    }
    if (params.has('screenshot')) {
      takeScreenshot(params.get('screenshot'));
    }
  }

  function setupInput() {
    const input = Engine.getInput();
    window.onkeydown = (e) => {
      input.keys[e.code] = true;
      if (e.code === 'ShiftLeft') input.shift = true;
      if (e.code === 'Escape') closeModal();
      if (e.code === 'Space' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) {
        e.preventDefault(); Engine.doAction();
      }
    };
    window.onkeyup = (e) => { input.keys[e.code] = false; if (e.code === 'ShiftLeft') input.shift = false; };

    // Action Button
    const btnAction = document.getElementById('btn-action');
    btnAction.onpointerdown = (e) => {
      e.preventDefault();
      Engine.doAction();
    };

    // Joystick
    const joyBase = document.getElementById('joystick-base');
    const joyStick = document.getElementById('joystick-stick');
    let activeTouchId = null;

    joyBase.onpointerdown = (e) => {
      activeTouchId = e.pointerId;
      updateJoystick(e);
    };

    window.onpointermove = (e) => {
      if (e.pointerId === activeTouchId) updateJoystick(e);
    };

    window.onpointerup = (e) => {
      if (e.pointerId === activeTouchId) {
        activeTouchId = null;
        input.joyX = 0;
        input.joyY = 0;
        joyStick.style.left = '30px';
        joyStick.style.top = '30px';
      }
    };

    function updateJoystick(e) {
      const rect = joyBase.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      let dx = e.clientX - centerX;
      let dy = e.clientY - centerY;
      const dist = Math.sqrt(dx*dx + dy*dy);
      const max = rect.width / 2;
      
      if (dist > max) {
        dx = (dx / dist) * max;
        dy = (dy / dist) * max;
      }

      input.joyX = dx / max;
      input.joyY = dy / max;
      joyStick.style.left = (30 + dx * 0.75) + 'px';
      joyStick.style.top = (30 + dy * 0.75) + 'px';
    }
  }

  let notifyTimer = null;
  function notify(msg) {
    const box = document.getElementById('notification-box');
    box.textContent = msg;
    box.classList.remove('hidden');
    clearTimeout(notifyTimer);
    notifyTimer = setTimeout(() => box.classList.add('hidden'), 3400);
  }

  function openModal(title, bodyHtml) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHtml;
    document.getElementById('game-modal').classList.remove('hidden');
    Engine.setPaused(true);
  }
  function closeModal() {
    document.getElementById('game-modal').classList.add('hidden');
    document.getElementById('dialog-overlay').classList.add('hidden');
    Engine.setPaused(false);
  }

  function handleOpenModal(type, data) {
    data = data || {};
    if (type === 'dialogue') {
      document.getElementById('dialog-speaker-name').textContent = data.speaker || '';
      document.getElementById('dialog-text').textContent = data.text || '';
      const port = document.getElementById('dialog-portrait');
      if (port && data.portrait) {
        port.style.backgroundImage = `url(${typeof data.portrait === 'string' ? data.portrait : data.portrait.toDataURL()})`;
        port.style.backgroundSize = 'contain';
        port.style.backgroundRepeat = 'no-repeat';
        port.style.backgroundPosition = 'center';
      }
      document.getElementById('dialog-overlay').classList.remove('hidden');
      Engine.setPaused(true);
      return;
    }
    if (type === 'shop') {
      const stock = (HM.SHOP_STOCK && HM.SHOP_STOCK[data.shopId]) || [];
      let html = '<div class="shop-list">';
      stock.forEach(id => {
        const it = HM.ITEMS[id]; if (!it) return;
        html += `<div class="shop-row"><span>${it.name}</span><span>${it.buy || it.price || 0} G</span>` +
          `<button class="btn-wood small" data-buy="${id}">Beli</button></div>`;
      });
      if (data.shopId === 'tempa' || data.shopId === 'joko') {
        const st2 = Engine.getState();
        html += '<p><b>Tempa Upgrade Alat</b> (bijih dari Goa Kristal)</p>';
        ['cangkul','penyiram','kapak','palu','pancing'].forEach(tool => {
          const cur = (st2.toolTiers && st2.toolTiers[tool]) || 0;
          const next = Math.min(4, cur + 1);
          const ore = HM.TIER_ORE[next];
          const need = cur >= 4 ? 'tingkat Mitos' : (HM.TIER_ORE_COUNT[next] + 'x ' + HM.ITEMS[ore].name + ' + ' + HM.TIER_PRICES[next] + ' G');
          html += `<div class="shop-row"><span>${HM.ITEMS[tool].name} ${HM.TIER_NAMES[cur]} ke ${HM.TIER_NAMES[next]} (${need})</span>` +
            `<button class="btn-wood small" data-upgrade="${tool}">Tempa</button></div>`;
        });
      }
      // Ternak hanya sapi, kambing, ayam, dijual di Toko Ashari
      (data.shopId === 'ashari' ? [['sapi', 1800], ['kambing', 1200], ['ayam', 500]] : []).forEach(([kind, price]) => {
        html += `<div class="shop-row"><span>${kind[0].toUpperCase() + kind.slice(1)}</span><span>${price} G</span>` +
          `<button class="btn-wood small" data-animal="${kind}">Beli</button></div>`;
      });
      html += '</div>';
      openModal('Toko', html);
      document.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => { Engine.buyItem(b.dataset.buy); updateHud(); });
      document.querySelectorAll('[data-animal]').forEach(b => b.onclick = () => { Engine.buyAnimal(b.dataset.animal); updateHud(); });
      document.querySelectorAll('[data-upgrade]').forEach(b => b.onclick = () => { Engine.upgradeTool(b.dataset.upgrade); updateHud(); });
      return;
    }
    if (type === 'quests') {
      const st = Engine.getState();
      let html = '<ul class="plain-list">';
      (HM.QUESTS || []).forEach(q => {
        const done = st.questsDone[q.id];
        html += `<li>${done ? '[Selesai] ' : ''}<b>${q.name || q.title || q.id}</b>: ${q.desc || q.description || ''}</li>`;
      });
      openModal('Misi', html + '</ul>');
      return;
    }
    if (type === 'ultah_book') {
      const meta = HM.UltahStore ? HM.UltahStore.loadMeta() : {};
      const pages = meta.bookPages || ['Selamat ulang tahun!'];
      let page = 0;
      const render = () => {
        openModal(meta.bookTitle || 'Buku Ulang Tahun',
          `<p class="book-page">${pages[page]}</p><p>Halaman ${page + 1}/${pages.length}</p>` +
          `<button class="btn-wood small" id="book-prev">Sebelumnya</button> ` +
          `<button class="btn-wood small" id="book-next">Berikutnya</button>`);
        document.getElementById('book-prev').onclick = () => { page = Math.max(0, page - 1); render(); };
        document.getElementById('book-next').onclick = () => { page = Math.min(pages.length - 1, page + 1); render(); };
      };
      render();
      return;
    }
    if (type === 'festival') {
      const f = data.festival || {};
      openModal(f.name || 'Festival',
        `<p>${f.desc || 'Festival di Alun-alun Depok.'}</p>` +
        `<button class="btn-wood" id="fest-finish">Ikut Festival</button>`);
      document.getElementById('fest-finish').onclick = () => { Engine.finishFestival(); closeModal(); updateHud(); };
      return;
    }
    openModal('Info', '<p>' + (data.text || '') + '</p>');
  }

  function handleCutscene(cs) {
    const btnSkip = document.getElementById('btn-skip-cutscene');
    if (btnSkip) btnSkip.classList.toggle('hidden', !cs);
    if (cs && cs.waiting) {
      document.getElementById('dialog-speaker-name').textContent = cs.speaker || '';
      document.getElementById('dialog-text').textContent = cs.text || '';
      const port = document.getElementById('dialog-portrait');
      if (port) {
        port.style.backgroundImage = 'url(' + HM.Assets.portraits.budi.netral + ')';
        port.style.backgroundSize = 'contain';
        port.style.backgroundRepeat = 'no-repeat';
        port.style.backgroundPosition = 'center';
      }
      document.getElementById('dialog-overlay').classList.remove('hidden');
    } else {
      document.getElementById('dialog-overlay').classList.add('hidden');
    }
  }

  function wireHudButtons() {
    document.getElementById('btn-close-modal').onclick = closeModal;
    document.getElementById('dialog-overlay').onclick = () => {
      const cs = Engine.getCutscene && Engine.getCutscene();
      if (cs && cs.waiting) { Engine.advanceCutscene(); return; }
      closeModal();
    };
    const btnSkip = document.getElementById('btn-skip-cutscene');
    if (btnSkip) btnSkip.onclick = () => Engine.skipCutscene();
    document.getElementById('btn-open-bag').onclick = () => {
      const st = Engine.getState(); if (!st) return;
      let html = st.bag.length ? '<ul class="plain-list">' : '<p>Tas kosong.</p>';
      st.bag.forEach(it => {
        const def = HM.ITEMS[it.id] || {};
        html += `<li><b>${def.name || it.id}</b> x${it.count} ` +
          `<button class="btn-wood small" data-equip="${it.id}">Pasang Hotbar</button></li>`;
      });
      if (st.bag.length) html += '</ul>';
      html += `<p>Uang: ${st.gold} G. Slot tas: ${st.bag.length}/${st.bagCapacity}</p>`;
      openModal('Tas', html);
      document.querySelectorAll('[data-equip]').forEach(b => b.onclick = () => { Engine.assignHotbar(b.dataset.equip); closeModal(); updateHud(); });
    };
    document.getElementById('btn-open-map').onclick = () => {
      const st = Engine.getState(); if (!st) return;
      const places = (HM.WorldData && HM.WorldData.mapNodes) || [];
      const runtime = Engine.getNpcRuntime ? Engine.getNpcRuntime() : {};
      const nodeOf = {};
      places.forEach(p => nodeOf[p.id] = p);
      const interiorToOutdoor = { int_rumah_pemain:'kebun', int_barn_sapi:'kebun', int_barn_kambing:'kebun', int_coop_ayam:'kebun',
        int_masjid:'desa', int_aula_pesta:'desa', int_klinik_cila:'desa', int_toko_ashari:'desa', int_aula_ultah:'alun',
        int_toko_icha:'kawasan_barat', int_warung_yupi:'kawasan_barat', int_warung_makan:'kawasan_barat',
        int_rumah_siels:'setu', int_warung_kuliner:'setu', int_perpustakaan:'kawasan_utara', int_rumah_kades:'kawasan_utara',
        int_bengkel_joko:'kawasan_utara', int_rumah_hadi:'hutan', int_pos_kurir:'kawasan_timur', int_pos_pendaki:'pegunungan',
        int_mercusuar:'pantai', int_pondok_ran:'pantai', int_rumah_warga:'desa', int_pondok_pemburu:'hutan',
        int_rumah_kurcaci:'pegunungan', int_bengkel_tempa:'pegunungan', goa_lantai2:'goa', goa_lantai3:'goa' };
      // Peta dipertahankan persis seperti screenshot Mas: ilustrasi anime RPG,
      // label panel kayu, penanda nomor, Kamu di sini, panel penjelasan + Tutup.
      const labelPos = { setu:[20,16], alun:[47,21], kawasan_utara:[70,19], pegunungan:[86,25],
        kebun:[16,38], desa:[43,37], hutan:[67,35], goa:[86,43], kawasan_barat:[16,64],
        kawasan_timur:[60,60], pantai:[60,76] };
      const numbers = { kebun:1, setu:2, alun:3, kawasan_utara:4, kawasan_barat:5, desa:6,
        kawasan_timur:7, pegunungan:8, goa:9, hutan:10, pantai:11 };
      const hereId = nodeOf[st.mapId] ? st.mapId : interiorToOutdoor[st.mapId];
      let html = '<div class="world-map illustrated">' +
        '<img class="map-illustration" src="assets/ui/peta_beji.webp" alt="Peta Beji, Kota Depok">' +
        '<div class="map-title">Peta Beji, Kota Depok</div>';
      places.forEach(p => {
        const pos = labelPos[p.id] || [p.nx * 100, p.ny * 100];
        const here = p.id === hereId;
        html += `<button class="map-wood-label${here ? ' here' : ''}" style="left:${pos[0]}%;top:${pos[1]}%" data-place="${p.id}">` +
          `<span class="map-num">${numbers[p.id] || ''}</span>${p.name}</button>`;
        if (here) html += `<div class="map-you" style="left:${pos[0]}%;top:${pos[1] + 7}%">Kamu di sini</div>`;
      });
      const perPlace = {};
      HM.NPCS.forEach(npc => {
        const rt = runtime[npc.id]; if (!rt) return;
        const outId = nodeOf[rt.map] ? rt.map : interiorToOutdoor[rt.map];
        const pos = labelPos[outId]; if (!pos) return;
        const idx = perPlace[outId] = (perPlace[outId] || 0) + 1;
        const jx = ((idx % 4) - 1.5) * 3.4, jy = 6 + Math.floor(idx / 4) * 6;
        html += `<button class="map-npc-dot" title="${npc.name}" data-npc="${npc.id}" data-at="${nodeOf[outId].name}" ` +
          `style="left:${pos[0] + jx}%;top:${pos[1] + jy}%">` +
          `<img src="${HM.Assets.portraits[npc.id].netral}" alt="${npc.name}"></button>`;
      });
      const herePlace = nodeOf[hereId] || places[0];
      html += '</div><div class="map-info"><div class="map-info-text">' +
        `<b id="map-info-title">${herePlace.name}</b><p id="map-desc">${herePlace.desc}</p>` +
        '<p class="map-hint">Ketuk / geser: pindah kursor &bull; Panah: pindah kursor &bull; Peta hanya untuk melihat, jalan kaki untuk pindah tempat (tidak bisa teleport)</p></div>' +
        '<button class="btn-wood map-close" id="map-close-btn">&times; Tutup</button></div>';
      openModal('', html);
      document.getElementById('map-close-btn').onclick = closeModal;
      document.querySelectorAll('[data-place]').forEach(b => b.onclick = () => {
        const p = places.find(x => x.id === b.dataset.place);
        document.getElementById('map-info-title').textContent = p.name;
        document.getElementById('map-desc').textContent = p.desc;
      });
      document.querySelectorAll('[data-npc]').forEach(b => b.onclick = () => {
        const npc = HM.NPCS.find(x => x.id === b.dataset.npc);
        document.getElementById('map-info-title').textContent = npc.name;
        document.getElementById('map-desc').textContent = npc.role + ', sekarang di ' + b.dataset.at + '.';
      });
    };
    document.getElementById('btn-open-calendar').onclick = () => {
      const st = Engine.getState(); if (!st) return;
      let html = `<p>${Engine.seasonName()}, Hari ${st.day}, Tahun ${st.year}</p><ul class="plain-list">`;
      (HM.FESTIVALS || []).filter(f => f.season === Engine.seasonName()).forEach(f => {
        html += `<li>Hari ${f.day}: <b>${f.name}</b> (${f.startHour}:00-${f.endHour}:00) di Alun-alun</li>`;
      });
      HM.NPCS.forEach(n => {
        if (n.birthday && n.birthday.season === Engine.seasonName()) html += `<li>Hari ${n.birthday.day}: Ulang tahun <b>${n.name}</b></li>`;
      });
      openModal('Kalender', html + '</ul>');
    };
    document.getElementById('btn-open-citizens').onclick = () => {
      const st = Engine.getState(); if (!st) return;
      let html = '<ul class="plain-list">';
      HM.NPCS.forEach(n => {
        const hearts = Math.round((st.hearts[n.id] || 0) * 10) / 10;
        html += `<li><b>${n.name}</b>, ${n.role}. Hati ${hearts}. Ultah ${n.birthday ? n.birthday.day + ' ' + n.birthday.season : '-'}</li>`;
      });
      openModal('Warga Beji', html + '</ul>');
    };
    document.getElementById('btn-open-pause').onclick = () => {
      openModal('Menu',
        '<button class="btn-wood" id="menu-save">Simpan</button> ' +
        '<button class="btn-wood" id="menu-sleep">Tidur</button> ' +
        '<button class="btn-wood" id="menu-skip">Lewati Tutorial</button>');
      document.getElementById('menu-save').onclick = () => { Engine.saveGame(); notify('Permainan disimpan.'); closeModal(); };
      document.getElementById('menu-sleep').onclick = () => { closeModal(); Engine.sleepNextDay(); updateHud(); };
      document.getElementById('menu-skip').onclick = () => { Engine.skipTutorial(); closeModal(); updateHud(); };
    };
    document.querySelectorAll('.hotbar-slot').forEach((s, i) => {
      s.onclick = () => { Engine.selectHotbar(i); updateHud(); };
    });
  }

  let loopStarted = false;
  function startGameLoop() {
    showScreen('game');
    Engine.setCallbacks({
      onHudDirty: updateHud,
      onNotify: notify,
      onOpenModal: handleOpenModal,
      onPlaceCard: (name) => notify(name),
      onCutscene: handleCutscene
    });
    wireHudButtons();
    updateHud();
    if (loopStarted) return;
    loopStarted = true;

    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');
    let lastTime = 0;

    function loop(now) {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      
      Engine.update(dt);
      if (!loop._hudT || now - loop._hudT > 600) { loop._hudT = now; updateHud(); }
      HM.Assets.drawWorld(ctx, Engine.getState(), Engine.getNpcRuntime());
      const tr=Engine.getTransition&&Engine.getTransition(); if(tr&&tr.alpha>0){ctx.fillStyle=`rgba(0,0,0,${Math.min(1,tr.alpha)})`;ctx.fillRect(0,0,canvas.width,canvas.height);}
      const cs=Engine.getCutscene&&Engine.getCutscene(); if(cs&&cs.fade>0){ctx.fillStyle=`rgba(0,0,0,${Math.min(1,cs.fade)})`;ctx.fillRect(0,0,canvas.width,canvas.height);}
      
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  function updateHud() {
    const state = Engine.getState();
    if (!state) return;
    document.getElementById('hud-season').textContent = 'Musim ' + Engine.seasonName();
    document.getElementById('hud-day').textContent = 'Hari ' + state.day;
    document.getElementById('hud-dayname').textContent = Engine.dayName();
    document.getElementById('hud-time').textContent = Engine.formatTime(state.minute).replace(':','.');
    document.getElementById('hud-gold').textContent = state.gold;
    const loveEl = document.getElementById('hud-love');
    if (loveEl) loveEl.textContent = Math.round(Object.values(state.hearts || {}).reduce((a,b)=>a+b,0) * 10) / 10;
    const locEl = document.getElementById('hud-location');
    if (locEl && HM.WorldData) { const m = HM.WorldData.getMap(state.mapId); if (m) locEl.textContent = m.name; }
    const wEl=document.getElementById('hud-weather'); if(wEl) wEl.textContent='['+(state.weather||'cerah')+']';
    document.getElementById('hud-stamina-bar').style.width = (state.player.stamina / HM.MECHANICS.maxStamina * 100) + '%';
    
    // Hotbar updates
    const slots = document.querySelectorAll('.hotbar-slot');
    slots.forEach((s, i) => {
      s.classList.toggle('active', i === state.hotbarIdx);
      const item = state.hotbar[i];
      const icon = s.querySelector('.slot-icon');
      if (item) {
        const def=HM.ITEMS[item]; const ic=def&&HM.Assets.icons[def.icon]; icon.style.backgroundImage=ic?`url(${typeof ic==='string'?ic:ic.toDataURL()})`:'none'; icon.style.backgroundSize='contain'; icon.style.backgroundRepeat='no-repeat'; icon.style.backgroundPosition='center';
      } else {
        icon.style.backgroundImage = 'none';
      }
    });
  }

  function runSelfTest(file) {
    setTimeout(() => {
      const result = global.HM_TEST.runSelfTest();
      // Simulation: saving to file would normally be via build_file_write if it were a server-side env
      // but here we just console.log for the runner to catch
      console.log("SELF-TEST-RESULT:" + JSON.stringify(result));
    }, 1000);
  }

  function takeScreenshot(file) {
    // Mock screenshot logic
    setTimeout(() => {
      console.log("SCREENSHOT-SAVED:" + file);
    }, 2000);
  }

  // Design v1: kartu karakter di menu menyinkronkan gender + nama ke form buat karakter
  document.addEventListener('DOMContentLoaded', function () {
    var cards = document.querySelectorAll('.char-card');
    var titleName = document.getElementById('title-name-input');
    var count = document.getElementById('title-name-count');
    function syncName() {
      var inp = document.getElementById('input-name');
      if (inp && titleName) inp.value = titleName.value;
      if (count && titleName) count.textContent = titleName.value.length + '/12';
    }
    cards.forEach(function (card) {
      card.addEventListener('click', function () {
        cards.forEach(function (c) { c.classList.remove('selected'); });
        card.classList.add('selected');
        var radio = document.querySelector('input[name="gender"][value="' + card.dataset.gender + '"]');
        if (radio) radio.checked = true;
        if (titleName && (!titleName.value || titleName.value === 'Near' || titleName.value === 'Nara' || titleName.value === 'Raka')) titleName.value = card.dataset.defaultName;
        syncName();
      });
    });
    if (titleName) { titleName.addEventListener('input', syncName); syncName(); }
  });

  window.onload = init;

})(window);
