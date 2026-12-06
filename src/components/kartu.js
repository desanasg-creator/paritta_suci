import { esc } from '../util.js';
export const kartuParitta = (p, adaFav) => `<div class="kartu"><div><b>${esc(p.judul)}</b><div class="redup">${esc(p.kategori_nama)}${adaFav ? ' · ★ favorit' : ''}</div></div><a class="tombol" href="#/baca/${encodeURIComponent(p.id)}">Buka</a></div>`;
export const kosong = teks => `<p class="redup">${esc(teks)}</p>`;
