/** Pencarian lokal tanpa internet: judul, kategori, teks asli, terjemahan. Diakritik diabaikan. */
import { normal } from '../util.js';
let indeks = null, sumber = null;
function pastikan(d) {
  if (sumber === d) return;
  indeks = d.paritta.map(p => ({ p, judul: normal(p.judul), kat: normal(p.kategori_nama), teks: p.isi.map(b => normal(b.teks_asli)).join('\n'), terj: p.isi.map(b => normal(b.terjemahan_id)).join('\n') }));
  sumber = d;
}
export function cari(d, q) {
  const kata = normal(q).split(/\s+/).filter(Boolean);
  if (!kata.length) return [];
  pastikan(d);
  const hasil = [];
  for (const i of indeks) {
    const gabung = `${i.judul}\n${i.kat}\n${i.teks}\n${i.terj}`;
    if (!kata.every(k => gabung.includes(k))) continue;
    const ada = f => kata.some(k => f.includes(k));
    const cocok = [ada(i.judul) && 'Judul', ada(i.kat) && 'Kategori', ada(i.teks) && 'Teks asli', ada(i.terj) && 'Terjemahan'].filter(Boolean);
    hasil.push({ p: i.p, cocok, skor: cocok.includes('Judul') ? 0 : 1 });
  }
  return hasil.sort((a, b) => a.skor - b.skor).slice(0, 50);
}
