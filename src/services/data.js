/** Data bacaan: offline-first. Dibaca dari IndexedDB; diunduh dari server hanya saat belum ada atau ada versi baru. */
import * as db from '../db/idb.js';
const DASAR = './data/';
let cache = null;

async function ambilJson(nama) {
  const r = await fetch(DASAR + nama, { cache: 'no-cache' });
  if (!r.ok) throw new Error('Gagal memuat ' + nama);
  return r.json();
}
function rakit({ kategori, paritta, meta }) {
  const refPeta = Object.fromEntries((meta.referensi || []).map(r => [r.id, r]));
  const urut = Object.fromEntries(kategori.map(k => [k.id, k.urutan ?? 0]));
  return {
    versi: meta.versi, diterbitkan: meta.diterbitkan,
    kategori: [...kategori].sort((a, b) => (a.urutan ?? 0) - (b.urutan ?? 0)),
    paritta: paritta.map(p => ({ ...p, referensi: refPeta[p.id_referensi] || null }))
      .sort((a, b) => (urut[a.kategori_id] - urut[b.kategori_id]) || ((a.urutan ?? 0) - (b.urutan ?? 0)))
  };
}
async function bacaLokal() {
  try {
    const [kategori, paritta, meta] = await Promise.all([db.semua('kategori'), db.semua('paritta'), db.ambil('meta', 'data')]);
    return meta && kategori.length ? { kategori, paritta, meta } : null;
  } catch { return null; }
}
/** Unduh semua yang perlu. Kategori dengan checksum sama dipakai ulang. Data lama baru diganti setelah semuanya berhasil diunduh. */
async function unduh(m, lama) {
  const cs = lama?.meta.checksum || {};
  const paritta = [], checksum = {};
  for (const k of m.kategori) {
    checksum[k.id] = k.checksum || null;
    if (lama && k.checksum && cs[k.id] === k.checksum) { paritta.push(...lama.paritta.filter(p => p.kategori_id === k.id)); continue; }
    const b = await ambilJson(k.berkas);
    paritta.push(...b.paritta.map(p => ({ ...p, kategori_id: k.id, kategori_nama: b.kategori.nama })));
  }
  const refCs = m.referensi.checksum || null;
  const referensi = lama && refCs && lama.meta.refChecksum === refCs ? lama.meta.referensi : await ambilJson(m.referensi.berkas);
  const kategori = m.kategori.map(k => ({ id: k.id, nama: k.nama, deskripsi: k.deskripsi, urutan: k.urutan, ikon: k.ikon, jumlah_paritta: k.jumlah_paritta }));
  const meta = { versi: m.versi, diterbitkan: m.diterbitkan, checksum, refChecksum: refCs, referensi };
  try { await db.gantiData(kategori, paritta, meta); } catch { /* tetap pakai data di memori */ }
  return { kategori, paritta, meta };
}
export async function muatSemua() {
  if (cache) return cache;
  const lokal = await bacaLokal();
  if (lokal) return (cache = rakit(lokal));
  if (!navigator.onLine) { const e = new Error('Belum ada data offline.'); e.kode = 'KOSONG_OFFLINE'; throw e; }
  return (cache = rakit(await unduh(await ambilJson('manifest.json'), null)));
}
/** Cek versi di server dan perbarui bila ada yang baru. Mengembalikan true jika data berubah. */
export async function perbaruiData() {
  if (!navigator.onLine) return false;
  try {
    const m = await ambilJson('manifest.json');
    const lokal = await bacaLokal();
    if (lokal && lokal.meta.versi === m.versi) return false;
    cache = rakit(await unduh(m, lokal));
    return true;
  } catch { return false; }  // data lama tidak disentuh
}
