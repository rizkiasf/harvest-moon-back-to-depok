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
