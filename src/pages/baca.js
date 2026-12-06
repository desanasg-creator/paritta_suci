import { esc } from '../util.js';
import { muatSemua } from '../services/data.js';
import { daftarFavorit, alihkanFavorit, catatRiwayat, ambilPosisi } from '../services/koleksi.js';
import { muatTampilan, ubahTampilan } from '../services/tampilan.js';
import { kosong } from '../components/kartu.js';

export async function render([id]) {
  const d = await muatSemua();
  const i = d.paritta.findIndex(p => p.id === id);
  if (i < 0) return kosong('Bacaan tidak ditemukan.');
  const p = d.paritta[i];
  const [t, fav] = await Promise.all([muatTampilan(), daftarFavorit()]);
  catatRiwayat(p.id);
  const sebelum = d.paritta[i - 1], sesudah = d.paritta[i + 1];
  const bait = p.isi.map(b => `<section class="bait" id="bait-${b.bait}"><small>Bait ${b.bait}</small>
      <p class="baca-asli" lang="${b.bahasa_asli === 'Pali' ? 'pi' : 'und'}">${esc(b.teks_asli)}</p>
      ${t.terjemahan && b.terjemahan_id ? `<p class="baca-terjemahan">${esc(b.terjemahan_id)}</p>` : ''}
      ${b.keterangan ? `<p class="redup">${esc(b.keterangan)}</p>` : ''}</section>`).join('');
  const ref = p.referensi;
  return `<p><a href="#/kategori/${encodeURIComponent(p.kategori_id)}">‹ ${esc(p.kategori_nama)}</a></p>
    <h1>${esc(p.judul)}</h1>
    <div class="alat baris" role="toolbar" aria-label="Pengaturan membaca">
      <button class="chip" data-aksi="kecil" aria-label="Perkecil huruf">A−</button>
      <button class="chip" data-aksi="besar" aria-label="Perbesar huruf">A+</button>
      <button class="chip" data-aksi="terjemahan" aria-pressed="${t.terjemahan}">Terjemahan</button>
      <button class="chip" data-aksi="favorit" aria-pressed="${fav.includes(p.id)}">♥ Favorit</button></div>
    ${bait}
    <p class="redup">Sumber: ${esc(ref ? `${ref.judul_sumber}, ${ref.penerbit}` : 'tidak dicantumkan')}</p>
    <div class="atas">${sebelum ? `<a class="tombol" href="#/baca/${encodeURIComponent(sebelum.id)}">‹ Sebelumnya</a>` : '<span></span>'}${sesudah ? `<a class="tombol" href="#/baca/${encodeURIComponent(sesudah.id)}">Berikutnya ›</a>` : ''}</div>`;
}
export async function pasang(root, [id]) {
  // Pulihkan posisi terakhir, lalu simpan posisi baru saat pembaca menggulir.
  const pos = await ambilPosisi(id);
  if (pos?.bait > 1) root.querySelector('#bait-' + pos.bait)?.scrollIntoView();
  let tunda;
  const pengamat = new IntersectionObserver(daftar => {
    const tampak = daftar.filter(x => x.isIntersecting).pop();
    if (!tampak) return;
    clearTimeout(tunda);
    tunda = setTimeout(() => catatRiwayat(id, +tampak.target.id.replace('bait-', '')), 600);
  }, { rootMargin: '0px 0px -60% 0px' });
  root.querySelectorAll('.bait').forEach(b => pengamat.observe(b));
  root.querySelector('[role=toolbar]').addEventListener('click', async e => {
    const tombol = e.target.closest('[data-aksi]'); if (!tombol) return;
    const t = await muatTampilan();
    const a = tombol.dataset.aksi;
    if (a === 'kecil') await ubahTampilan({ ukuran: Math.max(14, t.ukuran - 2) });
    if (a === 'besar') await ubahTampilan({ ukuran: Math.min(34, t.ukuran + 2) });
    if (a === 'terjemahan') { await ubahTampilan({ terjemahan: !t.terjemahan }); window.dispatchEvent(new HashChangeEvent('hashchange')); }
    if (a === 'favorit') tombol.setAttribute('aria-pressed', await alihkanFavorit(id));
  });
}
