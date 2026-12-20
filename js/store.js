// Sauvegarde sur l'appareil (IndexedDB). Tout est chargé en mémoire au démarrage.
// Une suppression laisse une trace {deleted:true} pour que l'import d'une copie ne la fasse pas réapparaître.
const Store = (() => {
  const TYPES = ['task', 'course', 'note', 'plant', 'recipe', 'project', 'movie', 'trip', 'activity', 'piece', 'record', 'treasure', 'fight', 'settings'];
  const items = new Map();
  let db = null;
  const channel = 'BroadcastChannel' in window ? new BroadcastChannel('petite-maison') : null;

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  function open() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open('petite-maison', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('items', { keyPath: 'id' });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function readAll() {
    return new Promise((resolve, reject) => {
      const req = db.transaction('items').objectStore('items').getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function write(list) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction('items', 'readwrite');
      list.forEach(it => tx.objectStore('items').put(it));
      tx.oncomplete = () => resolve();
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
  }

  async function reload() {
    const all = await readAll();
    items.clear();
    all.forEach(it => items.set(it.id, it));
  }

  async function init(onExternalChange) {
    db = await open();
    await reload();
    if (channel) channel.onmessage = async () => { await reload(); onExternalChange(); };
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  }

  async function commit(list) {
    await write(list); // en mémoire seulement si l'écriture a réussi
    list.forEach(it => items.set(it.id, it));
    if (channel) channel.postMessage('change');
  }

  const get = id => { const it = items.get(id); return it && !it.deleted ? it : null; };
  const all = type => [...items.values()].filter(it => it.type === type && !it.deleted);

  async function save(data) {
    const now = Date.now();
    const old = data.id ? items.get(data.id) : null;
    const it = { ...old, ...data, id: data.id || uid(), createdAt: (old && old.createdAt) || now, updatedAt: now, deleted: false };
    await commit([it]);
    return it;
  }

  async function remove(ids) {
    const before = ids.map(get).filter(Boolean);
    const now = Date.now();
    await commit(before.map(it => ({ id: it.id, type: it.type, deleted: true, updatedAt: now })));
    return () => commit(before.map(it => ({ ...it, updatedAt: Date.now() })));
  }

  const exportData = () => ({ app: 'notre-petite-maison', version: 1, date: new Date().toISOString(), items: [...items.values()] });

  // Fusion : pour chaque élément, la version la plus récente gagne.
  async function importData(data) {
    if (!data || data.app !== 'notre-petite-maison' || !Array.isArray(data.items)) throw new Error('format');
    const incoming = data.items.filter(it =>
      it && typeof it.id === 'string' && /^[\w-]+$/.test(it.id) && TYPES.includes(it.type) && typeof it.updatedAt === 'number');
    const newer = incoming.filter(it => !items.has(it.id) || it.updatedAt > items.get(it.id).updatedAt);
    await commit(newer);
    return newer.filter(it => !it.deleted && it.type !== 'settings').length;
  }

  return { init, get, all, save, remove, exportData, importData };
})();
