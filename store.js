/* Everything is kept in this device's own database. Nothing is sent anywhere. */
const Store = (() => {
  const KINDS = ['books', 'gifts', 'words'], urls = {}, data = { books: {}, gifts: {}, words: {} }, heard = [];
  let base = null;
  const boot = new Promise((ok, no) => {
    const o = indexedDB.open('geonhu-books', 1);
    o.onupgradeneeded = () => { for (const k of [...KINDS, 'files']) o.result.createObjectStore(k); };
    o.onerror = () => no(o.error); o.onblocked = () => no(new Error('blocked')); o.onsuccess = () => { base = o.result; base.onversionchange = () => base.close(); ok(); };
  }).then(async () => {
    for (const k of KINDS) await each(k, (id, v) => data[k][id] = v);
    await each('files', (id, v) => urls[id] = URL.createObjectURL(toBlob(v)));
    navigator.storage?.persist?.().catch(() => {});
  });
  /* photos are stored as bytes, which every Safari version keeps reliably */
  const toBlob = v => new Blob([v.bytes], { type: v.type });
  function each(k, fn) { return new Promise((ok, no) => { const r = base.transaction(k).objectStore(k).openCursor(); r.onsuccess = () => { const c = r.result; if (!c) return ok(); fn(c.key, c.value); c.continue(); }; r.onerror = () => no(r.error); }); }
  const write = (kinds, fn) => new Promise((ok, no) => { const t = base.transaction(kinds, 'readwrite'); fn(k => t.objectStore(k)); t.oncomplete = () => ok(); t.onerror = t.onabort = () => no({ code: /Quota/.test(t.error?.name) ? 'quota' : 'failed' }); });
  const tell = k => heard.filter(h => h[0] === k).forEach(h => h[1](data[k]));
  const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
  return {
    boot, url: id => Object.hasOwn(urls, id || '') ? urls[id] : '',
    watch(k, fn) { heard.push([k, fn]); fn(data[k]); },
    async set(k, id, v) { await write([k], s => s(k).put(v, id)); data[k][id] = v; tell(k); },
    async del(k, id) { await write([k], s => s(k).delete(id)); delete data[k][id]; tell(k); },
    async addFile(blob) { const id = newId(), v = { type: blob.type, bytes: await blob.arrayBuffer() }; await write(['files'], s => s('files').put(v, id)); urls[id] = URL.createObjectURL(blob); return id; },
    async delFile(id) { if (!urls[id]) return; await write(['files'], s => s('files').delete(id)); URL.revokeObjectURL(urls[id]); delete urls[id]; },
    async backup() {
      const files = {}, all = []; await each('files', (id, v) => all.push([id, v]));
      for (const [id, v] of all) files[id] = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(toBlob(v)); });
      return JSON.stringify({ app: 'geonhu-books', v: 1, at: new Date().toISOString(), ...data, files });
    },
    /* adds what the file holds; a book already here with the same id is replaced by the file's copy */
    async restore(text) {
      const o = JSON.parse(text), id = /^[\w-]{1,64}$/; if (o?.app !== 'geonhu-books' || typeof o.books !== 'object') throw new Error('other file');
      const files = [], rows = [];
      for (const [k, v] of Object.entries(o.files || {})) { const m = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(v); if (id.test(k) && m) files.push([k, { type: m[1], bytes: Uint8Array.from(atob(m[2]), c => c.charCodeAt(0)).buffer }]); }
      for (const k of KINDS) for (const [i, v] of Object.entries(o[k] || {})) if (id.test(i) && v && typeof v === 'object') rows.push([k, i, v]);
      await write([...KINDS, 'files'], s => { for (const [i, v] of files) s('files').put(v, i); for (const [k, i, v] of rows) s(k).put(v, i); });
      for (const [i, v] of files) { if (urls[i]) URL.revokeObjectURL(urls[i]); urls[i] = URL.createObjectURL(toBlob(v)); }
      for (const [k, i, v] of rows) data[k][i] = v; KINDS.forEach(tell); return rows.filter(r => r[0] === 'books').length;
    }
  };
})();
