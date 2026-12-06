/** Pengaturan tampilan: tema, ukuran huruf, jarak baris, tampilan terjemahan. */
import { simpan } from './penyimpanan.js';
export const BAWAAN = { tema: 'sistem', ukuran: 20, jarak: 1.8, terjemahan: true };
export const muatTampilan = async () => ({ ...BAWAAN, ...(await simpan.ambil('tampilan', {})) });
export function terapkan(t) {
  const gelap = t.tema === 'gelap' || (t.tema === 'sistem' && matchMedia('(prefers-color-scheme: dark)').matches);
  const d = document.documentElement;
  d.dataset.tema = gelap ? 'gelap' : 'terang';
  d.style.setProperty('--ukuran-baca', t.ukuran + 'px');
  d.style.setProperty('--jarak-baris', t.jarak);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', gelap ? '#1E1B1A' : '#6B1E2E');
}
export async function ubahTampilan(perubahan) {
  const t = { ...(await muatTampilan()), ...perubahan };
  await simpan.taruh('tampilan', t);
  terapkan(t);
  return t;
}
