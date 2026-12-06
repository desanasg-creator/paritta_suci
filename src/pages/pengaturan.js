import { muatTampilan, ubahTampilan } from '../services/tampilan.js';
import { VERSI_APP, SUMBER } from '../config/konfig.js';
import { muatSemua } from '../services/data.js';
import { esc } from '../util.js';
export async function render() {
  const [t, d] = await Promise.all([muatTampilan(), muatSemua()]);
  const tema = (n, l) => `<button class="chip" data-tema="${n}" aria-pressed="${t.tema === n}">${l}</button>`;
  return `<h1>Pengaturan</h1>
    <h2>Tema</h2><div class="baris" id="tema">${tema('terang', 'Terang')}${tema('gelap', 'Gelap')}${tema('sistem', 'Ikuti sistem')}</div>
    <h2>Ukuran huruf bacaan</h2><input type="range" id="ukuran" min="14" max="34" step="2" value="${t.ukuran}" aria-label="Ukuran huruf">
    <h2>Jarak antarbaris</h2><input type="range" id="jarak" min="1.4" max="2.4" step="0.2" value="${t.jarak}" aria-label="Jarak antarbaris">
    <h2>Informasi aplikasi</h2>
    <div class="kartu"><div>Versi aplikasi ${VERSI_APP} · versi data ${esc(d.versi)}<div class="redup">Sumber bacaan: ${esc(SUMBER)}. Bukan aplikasi resmi; untuk pemakaian pribadi.</div></div></div>`;
}
export function pasang(root) {
  root.querySelector('#tema').addEventListener('click', async e => {
    const b = e.target.closest('[data-tema]'); if (!b) return;
    await ubahTampilan({ tema: b.dataset.tema });
    root.querySelectorAll('[data-tema]').forEach(x => x.setAttribute('aria-pressed', x === b));
  });
  root.querySelector('#ukuran').addEventListener('input', e => ubahTampilan({ ukuran: +e.target.value }));
  root.querySelector('#jarak').addEventListener('input', e => ubahTampilan({ jarak: +e.target.value }));
}
