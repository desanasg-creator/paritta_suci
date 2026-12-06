import { esc, waktu } from '../util.js';
import { muatSemua } from '../services/data.js';
import { daftarRiwayat, hapusRiwayat } from '../services/koleksi.js';
import { kosong } from '../components/kartu.js';
export async function render() {
  const [d, riw] = await Promise.all([muatSemua(), daftarRiwayat()]);
  const baris = riw.map(r => ({ r, p: d.paritta.find(p => p.id === r.id) })).filter(x => x.p)
    .map(({ r, p }) => `<a class="kartu" href="#/baca/${encodeURIComponent(p.id)}"><div><b>${esc(p.judul)}</b><div class="redup">${r.bait > 1 ? 'Bait ' + r.bait + ' · ' : ''}${waktu(r.waktu)}</div></div></a>`).join('');
  return `<h1>Riwayat Bacaan</h1>${baris || kosong('Belum ada riwayat.')}${baris ? '<button class="tombol" id="hapus">Hapus riwayat</button>' : ''}`;
}
export function pasang(root) {
  root.querySelector('#hapus')?.addEventListener('click', async () => { if (confirm('Hapus seluruh riwayat bacaan?')) { await hapusRiwayat(); location.reload(); } });
}
