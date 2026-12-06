/** Memindahkan data localStorage (versi 0.1.0) ke IndexedDB, satu kali. */
import * as db from './idb.js';
export async function migrasiLama() {
  try {
    const baca = k => { const v = localStorage.getItem('parittasuci:' + k); return v ? JSON.parse(v) : null; };
    const fav = baca('favorit'), riw = baca('riwayat'), tam = baca('tampilan');
    if (!fav && !riw && !tam) return;
    const sekarang = new Date().toISOString();
    for (const id of fav || []) await db.taruh('favorit', { id, waktu: sekarang });
    for (const r of riw || []) await db.taruh('riwayat', r);
    if (tam) await db.taruh('pengaturan', tam, 'tampilan');
    ['favorit', 'riwayat', 'tampilan'].forEach(k => localStorage.removeItem('parittasuci:' + k));  // hapus setelah berhasil
  } catch { /* dibiarkan; data lama tetap di localStorage */ }
}
