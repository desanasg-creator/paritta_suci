import { esc } from '../util.js';
import { muatSemua } from '../services/data.js';
import { daftarFavorit } from '../services/koleksi.js';
import { kartuParitta, kosong } from '../components/kartu.js';

export async function render([id]) {
  const d = await muatSemua();
  if (!id) {
    return `<h1>Kategori</h1>` + d.kategori.map(k => `<a class="kartu" href="#/kategori/${encodeURIComponent(k.id)}"><div><b>${esc(k.nama)}</b><div class="redup">${esc(k.deskripsi || '')}</div></div><span aria-hidden="true">›</span></a>`).join('');
  }
  const k = d.kategori.find(x => x.id === id);
  if (!k) return kosong('Kategori tidak ditemukan.');
  const fav = await daftarFavorit();
  const daftar = d.paritta.filter(p => p.kategori_id === id);
  return `<p><a href="#/kategori">‹ Kategori</a></p><h1>${esc(k.nama)}</h1>` + (daftar.map(p => kartuParitta(p, fav.includes(p.id))).join('') || kosong('Belum ada bacaan terbit.'));
}
