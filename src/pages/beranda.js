import { esc, waktu } from '../util.js';
import { muatSemua } from '../services/data.js';
import { daftarFavorit, daftarRiwayat } from '../services/koleksi.js';
import { kartuParitta, kosong } from '../components/kartu.js';
import { simpan } from '../services/penyimpanan.js';

export async function render() {
  const [d, fav, riw] = await Promise.all([muatSemua(), daftarFavorit(), daftarRiwayat()]);
  const online = navigator.onLine;
  const terakhir = riw[0] && d.paritta.find(p => p.id === riw[0].id);
  const kategori = d.kategori.map(k => `<a class="kartu" href="#/kategori/${encodeURIComponent(k.id)}"><div><b>${esc(k.nama)}</b><div class="redup">${k.jumlah_paritta} bacaan</div></div></a>`).join('');
  const favorit = d.paritta.filter(p => fav.includes(p.id)).slice(0, 3).map(p => kartuParitta(p, false)).join('');
  return `
    <div class="atas"><div><div class="redup">Namo Buddhaya</div><h1 style="margin:0">Paritta Suci</h1></div>
      <span class="status ${online ? '' : 'off'}" id="status">${online ? '● Online' : '○ Offline'}</span></div>
    ${online ? '' : '<p class="pemberitahuan">Anda sedang offline. Bacaan yang sudah dimuat tetap bisa dibuka.</p>'}
    <form id="formCari" role="search" style="margin:14px 0"><label class="redup" for="q">Cari paritta, kata Pali, terjemahan</label><input type="search" id="q" placeholder="Ketik di sini"></form>
    <h2>Kategori</h2><div class="grid">${kategori}</div>
    <h2>Terakhir dibaca</h2>
    ${terakhir ? `<a class="kartu emas" href="#/baca/${encodeURIComponent(terakhir.id)}"><div><b>${esc(terakhir.judul)}</b><div class="redup">${esc(terakhir.kategori_nama)}${riw[0].bait > 1 ? ' · bait ' + riw[0].bait : ''} · ${waktu(riw[0].waktu)}</div></div></a>` : kosong('Belum ada bacaan. Pilih kategori untuk mulai.')}
    <h2>Favorit</h2>${favorit || kosong('Belum ada favorit.')}
    <p><a href="#/riwayat">Lihat riwayat bacaan</a></p>`;
}
export function pasang(root) {
  root.querySelector('#formCari').addEventListener('submit', e => {
    e.preventDefault();
    location.hash = '#/cari/' + encodeURIComponent(root.querySelector('#q').value.trim());
  });
}
