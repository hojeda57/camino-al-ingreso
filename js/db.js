/* Base de datos local del dispositivo (IndexedDB).
   Tiendas:
   - profiles  : perfiles de estudiantes {id, name, created}
   - attempts  : intentos de evaluaciones {id, profileId, kind, evalId, title, date, score, max, pct, passed, durationMs, items}
   - progress  : avance por tema {key: profileId|temaId, profileId, temaId, lessonDone, practiced, correct, lastDate}
   - seen      : preguntas fijas vistas {key: profileId|qid, profileId, qid, count, lastDate}
   - settings  : configuración {key, value}
*/
window.APP = window.APP || {};
(function (DB) {
  const NAME = 'preingreso_cdia';
  const VERSION = 1;
  let db = null;

  DB.open = function () {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) { reject(new Error('Este dispositivo no soporta IndexedDB')); return; }
      const req = indexedDB.open(NAME, VERSION);
      req.onupgradeneeded = (e) => {
        const d = e.target.result;
        if (!d.objectStoreNames.contains('profiles')) d.createObjectStore('profiles', { keyPath: 'id', autoIncrement: true });
        if (!d.objectStoreNames.contains('attempts')) {
          const s = d.createObjectStore('attempts', { keyPath: 'id', autoIncrement: true });
          s.createIndex('profileId', 'profileId');
        }
        if (!d.objectStoreNames.contains('progress')) {
          const s = d.createObjectStore('progress', { keyPath: 'key' });
          s.createIndex('profileId', 'profileId');
        }
        if (!d.objectStoreNames.contains('seen')) {
          const s = d.createObjectStore('seen', { keyPath: 'key' });
          s.createIndex('profileId', 'profileId');
        }
        if (!d.objectStoreNames.contains('settings')) d.createObjectStore('settings', { keyPath: 'key' });
      };
      req.onsuccess = () => {
        db = req.result;
        // Pedir almacenamiento persistente (evita que el navegador lo borre)
        try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* nada */ }
        resolve(db);
      };
      req.onerror = () => reject(req.error);
    });
  };

  function tx(store, mode = 'readonly') { return db.transaction(store, mode).objectStore(store); }
  function p(req) { return new Promise((res, rej) => { req.onsuccess = () => res(req.result); req.onerror = () => rej(req.error); }); }

  DB.put = (store, obj) => p(tx(store, 'readwrite').put(obj));
  DB.add = (store, obj) => p(tx(store, 'readwrite').add(obj));
  DB.get = (store, key) => p(tx(store).get(key));
  DB.del = (store, key) => p(tx(store, 'readwrite').delete(key));
  DB.all = (store) => p(tx(store).getAll());
  DB.byProfile = (store, profileId) => p(tx(store).index('profileId').getAll(profileId));

  DB.getSetting = async (key, def) => { const r = await DB.get('settings', key); return r ? r.value : def; };
  DB.setSetting = (key, value) => DB.put('settings', { key, value });

  // Progreso por tema
  DB.getProgress = async (profileId, temaId) => (await DB.get('progress', profileId + '|' + temaId)) || { key: profileId + '|' + temaId, profileId, temaId, lessonDone: false, practiced: 0, correct: 0 };
  DB.updateProgress = async (profileId, temaId, fn) => { const pr = await DB.getProgress(profileId, temaId); fn(pr); pr.lastDate = new Date().toISOString(); await DB.put('progress', pr); return pr; };

  // Preguntas vistas (para priorizar las no vistas)
  DB.markSeen = async (profileId, qids) => {
    for (const qid of qids) {
      const key = profileId + '|' + qid;
      const r = await DB.get('seen', key);
      await DB.put('seen', { key, profileId, qid, count: (r ? r.count : 0) + 1, lastDate: new Date().toISOString() });
    }
  };
  DB.seenMap = async (profileId) => { const rows = await DB.byProfile('seen', profileId); const m = {}; rows.forEach((r) => (m[r.qid] = r.count)); return m; };

  // Borrar todo lo de un perfil
  DB.deleteProfile = async (profileId) => {
    for (const store of ['attempts', 'progress', 'seen']) {
      const rows = await DB.byProfile(store, profileId);
      for (const r of rows) await DB.del(store, store === 'attempts' ? r.id : r.key);
    }
    await DB.del('profiles', profileId);
  };

  // Copia de seguridad (exportar / importar JSON)
  DB.exportAll = async () => {
    const out = { app: NAME, version: VERSION, exported: new Date().toISOString() };
    for (const s of ['profiles', 'attempts', 'progress', 'seen', 'settings']) out[s] = await DB.all(s);
    return out;
  };
  DB.importAll = async (data) => {
    if (!data || data.app !== NAME) throw new Error('El archivo no es una copia de esta aplicación');
    for (const s of ['profiles', 'attempts', 'progress', 'seen', 'settings']) {
      await new Promise((res, rej) => {
        const t = db.transaction(s, 'readwrite');
        const store = t.objectStore(s);
        store.clear();
        for (const row of data[s] || []) store.put(row);
        t.oncomplete = () => res();
        t.onerror = () => rej(t.error);
      });
    }
  };
})(window.APP.DB = {});
