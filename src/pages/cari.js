import { esc } from '../util.js';
import { muatSemua } from '../services/data.js';
import { cari } from '../services/pencarian.js';
import { kosong } from '../components/kartu.js';

const tampil = (d, q) => {
  if (!q) return kosong('Ketik untuk mencari judul, teks Pali, terjemahan, atau kategori.');
  const h = cari(d, q);
  return h.map(({ p, cocok }) => `<div class="kartu"><div><b>${esc(p.judul)}</b><div class="redup">${esc(p.kategori_nama)} · cocok di: ${cocok.join(', ')}</div></div><a class="tombol" href="#/baca/${encodeURIComponent(p.id)}">Buka</a></div>`).join('') || kosong('Tidak ada hasil.');
};
export async function render([q = '']) {
  const d = await muatSemua();
  return `<h1>Cari</h1><label class="redup" for="q">Kata kunci</label><input type="search" id="q" value="${esc(q)}" autocomplete="off">
    <p class="redup">Bekerja tanpa internet. Diakritik diabaikan: "mangala" menemukan "Maṅgala".</p><div id="hasil" aria-live="polite">${tampil(d, q)}</div>`;
}
export async function pasang(root) {
  const d = await muatSemua();
  root.querySelector('#q').addEventListener('input', e => { root.querySelector('#hasil').innerHTML = tampil(d, e.target.value.trim()); });
}
