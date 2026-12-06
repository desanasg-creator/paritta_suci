import { esc, normal } from '../util.js';
import { muatSemua } from '../services/data.js';
import { kartuParitta, kosong } from '../components/kartu.js';

const hasil = (d, q) => {
  const k = normal(q); if (!k) return [];
  return d.paritta.filter(p => normal(p.judul).includes(k) || normal(p.kategori_nama).includes(k) ||
    p.isi.some(b => normal(b.teks_asli).includes(k) || normal(b.terjemahan_id).includes(k)));
};
export async function render([q = '']) {
  q = decodeURIComponent(q);
  const d = await muatSemua();
  return `<h1>Cari</h1><label class="redup" for="q">Kata kunci</label><input type="search" id="q" value="${esc(q)}" autocomplete="off">
    <p class="redup">Diakritik diabaikan: "mangala" menemukan "Maṅgala".</p><div id="hasil">${tampil(d, q)}</div>`;
}
const tampil = (d, q) => { const h = hasil(d, q); return q ? (h.map(p => kartuParitta(p, false)).join('') || kosong('Tidak ada hasil.')) : kosong('Ketik untuk mencari judul, teks Pali, terjemahan, atau kategori.'); };
export async function pasang(root) {
  const d = await muatSemua();
  root.querySelector('#q').addEventListener('input', e => { root.querySelector('#hasil').innerHTML = tampil(d, e.target.value.trim()); });
}
