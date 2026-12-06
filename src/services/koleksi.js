/** Favorit dan riwayat bacaan. */
import { simpan } from './penyimpanan.js';
export const daftarFavorit = () => simpan.ambil('favorit', []);
export async function alihkanFavorit(id) {
  const f = await daftarFavorit();
  const baru = f.includes(id) ? f.filter(x => x !== id) : [id, ...f];
  await simpan.taruh('favorit', baru);
  return baru.includes(id);
}
export const daftarRiwayat = () => simpan.ambil('riwayat', []);
export async function catatRiwayat(id) {
  const r = (await daftarRiwayat()).filter(x => x.id !== id);
  r.unshift({ id, waktu: new Date().toISOString() });
  await simpan.taruh('riwayat', r.slice(0, 30));
}
export const hapusRiwayat = () => simpan.taruh('riwayat', []);
