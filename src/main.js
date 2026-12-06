/** Titik masuk: router berbasis hash, menu bawah, dan penerapan tema. */
import { muatTampilan, terapkan } from './services/tampilan.js';
import { migrasiLama } from './db/migrasi.js';
import { perbaruiData } from './services/data.js';
import { ikon } from './util.js';
import * as beranda from './pages/beranda.js';
import * as kategori from './pages/kategori.js';
import * as baca from './pages/baca.js';
import * as cari from './pages/cari.js';
import * as favorit from './pages/favorit.js';
import * as riwayat from './pages/riwayat.js';
import * as pengaturan from './pages/pengaturan.js';

const HALAMAN = { beranda, kategori, baca, cari, favorit, riwayat, pengaturan };
const MENU = [['beranda', 'Beranda', ['beranda', 'kategori', 'baca', 'riwayat']], ['cari', 'Cari', ['cari']], ['favorit', 'Favorit', ['favorit']], ['pengaturan', 'Pengaturan', ['pengaturan']]];
const app = document.getElementById('app');
const nav = document.getElementById('nav');

function gambarMenu(nama) {
  nav.innerHTML = MENU.map(([i, label, grup]) => `<a href="#/${i}" ${grup.includes(nama) ? 'aria-current="page"' : ''}><span>${ikon(i)}</span>${label}</a>`).join('');
}
async function arahkan() {
  const [jalur] = (location.hash.slice(2) || 'beranda').split('?');
  const [nama, ...param] = jalur.split('/');
  const hal = HALAMAN[nama] || beranda;
  gambarMenu(HALAMAN[nama] ? nama : 'beranda');
  try {
    app.innerHTML = await hal.render(param.map(decodeURIComponent));
    hal.pasang?.(app, param.map(decodeURIComponent));
  } catch (e) {
    app.innerHTML = e.kode === 'KOSONG_OFFLINE' ? '<h1>Belum ada data offline</h1><p class="pemberitahuan">Hubungkan internet sekali agar bacaan terunduh ke perangkat.</p>' : '<h1>Data belum bisa dimuat</h1><p class="pemberitahuan">Periksa koneksi internet lalu muat ulang halaman. Detail: ' + String(e.message).replace(/[<>&]/g, '') + '</p>';
  }
  app.focus({ preventScroll: true });
  scrollTo(0, 0);
}
(async () => {
  await migrasiLama();
  terapkan(await muatTampilan());
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', async () => terapkan(await muatTampilan()));
  addEventListener('hashchange', arahkan);
  const cekPembaruan = async () => { if (await perbaruiData()) arahkan(); };
  addEventListener('online', () => { arahkan(); cekPembaruan(); }); addEventListener('offline', arahkan);
  await arahkan();
  cekPembaruan();
})();
