/** Pembungkus IndexedDB. Semua penyimpanan lokal aplikasi lewat sini. */
const NAMA = 'parittasuci', VERSI = 1;
let janji = null;
export function buka() {
  if (!janji) janji = new Promise((ok, gagal) => {
    if (!('indexedDB' in globalThis)) return gagal(new Error('IndexedDB tidak tersedia'));
    // Jika browser tidak menjawab (diblokir/macet), menyerah setelah 4 detik agar aplikasi tetap tampil.
    const batas = setTimeout(() => gagal(new Error('Penyimpanan perangkat tidak merespons')), 4000);
    const r = indexedDB.open(NAMA, VERSI);
    r.onblocked = () => gagal(new Error('Penyimpanan perangkat terkunci oleh tab lain'));
    r.onupgradeneeded = () => {
      const d = r.result;
      d.createObjectStore('kategori', { keyPath: 'id' });
      d.createObjectStore('paritta', { keyPath: 'id' }).createIndex('kategori_id', 'kategori_id');
      d.createObjectStore('meta');
      d.createObjectStore('favorit', { keyPath: 'id' });
      d.createObjectStore('riwayat', { keyPath: 'id' });
      d.createObjectStore('pengaturan');
    };
    r.onsuccess = () => { clearTimeout(batas); ok(r.result); };
    r.onerror = () => { clearTimeout(batas); gagal(r.error); };
  });
  return janji;
}
const minta = r => new Promise((ok, gagal) => { r.onsuccess = () => ok(r.result); r.onerror = () => gagal(r.error); });
const selesai = t => new Promise((ok, gagal) => { t.oncomplete = ok; t.onerror = () => gagal(t.error); t.onabort = () => gagal(t.error); });
const toko = async (nama, mode = 'readonly') => (await buka()).transaction(nama, mode);

export async function ambil(nama, kunci) { return minta((await toko(nama)).objectStore(nama).get(kunci)); }
export async function semua(nama) { return minta((await toko(nama)).objectStore(nama).getAll()); }
export async function taruh(nama, nilai, kunci) {
  const t = await toko(nama, 'readwrite'); t.objectStore(nama).put(nilai, kunci); return selesai(t);
}
export async function hapus(nama, kunci) { const t = await toko(nama, 'readwrite'); t.objectStore(nama).delete(kunci); return selesai(t); }
export async function kosongkan(nama) { const t = await toko(nama, 'readwrite'); t.objectStore(nama).clear(); return selesai(t); }

/** Mengganti seluruh data bacaan dalam SATU transaksi: jika gagal di tengah, data lama tetap utuh. */
export async function gantiData(kategori, paritta, meta) {
  const t = (await buka()).transaction(['kategori', 'paritta', 'meta'], 'readwrite');
  const k = t.objectStore('kategori'), p = t.objectStore('paritta');
  k.clear(); p.clear();
  kategori.forEach(x => k.put(x)); paritta.forEach(x => p.put(x));
  t.objectStore('meta').put(meta, 'data');
  return selesai(t);
}
