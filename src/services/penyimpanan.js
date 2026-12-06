/** Penyimpanan sementara (localStorage). Langkah 4 akan menggantinya dengan IndexedDB; antarmuka async ini tetap sama. */
const AWAL = 'parittasuci:';
export const simpan = {
  async ambil(kunci, bawaan) { try { const v = localStorage.getItem(AWAL + kunci); return v === null ? bawaan : JSON.parse(v); } catch { return bawaan; } },
  async taruh(kunci, nilai) { try { localStorage.setItem(AWAL + kunci, JSON.stringify(nilai)); } catch { /* penyimpanan penuh atau diblokir */ } }
};
