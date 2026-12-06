import { muatSemua } from '../services/data.js';
import { daftarFavorit } from '../services/koleksi.js';
import { kartuParitta, kosong } from '../components/kartu.js';
export async function render() {
  const [d, fav] = await Promise.all([muatSemua(), daftarFavorit()]);
  const daftar = fav.map(id => d.paritta.find(p => p.id === id)).filter(Boolean);
  return '<h1>Favorit</h1>' + (daftar.map(p => kartuParitta(p, false)).join('') || kosong('Belum ada favorit. Tekan ♥ Favorit di halaman bacaan.'));
}
