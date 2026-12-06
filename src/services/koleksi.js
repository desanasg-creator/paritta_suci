/** Favorit dan riwayat bacaan (IndexedDB). Kegagalan penyimpanan tidak boleh merusak halaman. */
import * as db from '../db/idb.js';
const aman = async (fn, bawaan) => { try { return await fn(); } catch { return bawaan; } };
const terbaru = (a, b) => b.waktu.localeCompare(a.waktu);

export const daftarFavorit = () => aman(async () => (await db.semua('favorit')).sort(terbaru).map(f => f.id), []);
export async function alihkanFavorit(id) {
  return aman(async () => {
    if (await db.ambil('favorit', id)) { await db.hapus('favorit', id); return false; }
    await db.taruh('favorit', { id, waktu: new Date().toISOString() }); return true;
  }, false);
}
export const daftarRiwayat = () => aman(async () => (await db.semua('riwayat')).sort(terbaru), []);
export const ambilPosisi = id => aman(() => db.ambil('riwayat', id), undefined);
/** Mencatat bacaan dibuka. Posisi bait lama dipertahankan. */
export const catatRiwayat = (id, bait) => aman(async () => {
  const lama = await db.ambil('riwayat', id);
  await db.taruh('riwayat', { id, waktu: new Date().toISOString(), bait: bait ?? lama?.bait ?? 1 });
}, undefined);
export const hapusRiwayat = () => aman(() => db.kosongkan('riwayat'), undefined);
