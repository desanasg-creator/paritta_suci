/** Mengambil data JSON hasil publikasi. Langkah 4-5 menambahkan IndexedDB dan sinkronisasi. */
const DASAR = './data/';
let cache = null;
async function ambilJson(nama) {
  const r = await fetch(DASAR + nama, { cache: 'no-cache' });
  if (!r.ok) throw new Error('Gagal memuat ' + nama);
  return r.json();
}
export async function muatSemua() {
  if (cache) return cache;
  const m = await ambilJson('manifest.json');
  const berkas = await Promise.all(m.kategori.map(k => ambilJson(k.berkas)));
  const ref = await ambilJson(m.referensi.berkas);
  const refPeta = Object.fromEntries(ref.map(r => [r.id, r]));
  const paritta = berkas.flatMap(b => b.paritta.map(p => ({ ...p, kategori_id: b.kategori.id, kategori_nama: b.kategori.nama, referensi: refPeta[p.id_referensi] || null })));
  cache = { versi: m.versi, diterbitkan: m.diterbitkan, kategori: m.kategori, paritta };
  return cache;
}
