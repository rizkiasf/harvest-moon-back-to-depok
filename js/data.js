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
