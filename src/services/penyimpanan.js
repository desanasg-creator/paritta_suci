/** Penyimpanan nilai sederhana (pengaturan) di IndexedDB. */
import * as db from '../db/idb.js';
export const simpan = {
  async ambil(kunci, bawaan) { try { const v = await db.ambil('pengaturan', kunci); return v === undefined ? bawaan : v; } catch { return bawaan; } },
  async taruh(kunci, nilai) { try { await db.taruh('pengaturan', nilai, kunci); } catch { /* penyimpanan tidak tersedia */ } }
};
