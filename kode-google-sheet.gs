/**
 * Penyimpan ulasan tamu untuk undangan Iqbal & Syfa.
 * Tempel di: Google Sheet > Ekstensi > Apps Script. Lalu Terapkan > Deployment baru > Aplikasi web
 *   Jalankan sebagai: Saya          Yang memiliki akses: Siapa saja
 * Untuk menyembunyikan ulasan, ganti kolom "Tampil" menjadi: tidak
 */
const KOLOM = ['Waktu', 'Nama', 'Rating', 'Ulasan', 'Tampil', 'Id'];
const RATING = ['suka', 'banget', 'cinta'];

function lembar_() {
  const buku = SpreadsheetApp.getActiveSpreadsheet();
  let s = buku.getSheetByName('Ulasan');
  if (!s) { s = buku.insertSheet('Ulasan'); s.appendRow(KOLOM); s.setFrozenRows(1); }
  return s;
}
function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
/* teks yang diawali = + - @ tidak boleh dibaca Sheet sebagai rumus */
function aman_(t) { return /^[=+\-@\t]/.test(t) ? "'" + t : t; }

function doGet() {
  const baris = lembar_().getDataRange().getValues().slice(1);
  const data = baris.filter(function (r) { return r[1] && String(r[4]).toLowerCase().trim() !== 'tidak'; })
    .map(function (r) { return { waktu: new Date(r[0]).getTime(), nama: String(r[1]), rating: String(r[2]), teks: String(r[3]), id: String(r[5]) }; });
  return json_({ ok: true, data: data.slice(-300).reverse() });
}

function doPost(e) {
  const kunci = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    const nama = String(d.nama || '').trim().slice(0, 40), teks = String(d.teks || '').trim().slice(0, 500), id = String(d.id || '').slice(0, 60);
    if (!nama || !teks || RATING.indexOf(d.rating) < 0 || !id) return json_({ ok: false });
    kunci.waitLock(15000);
    const s = lembar_(), ada = s.getDataRange().getValues().some(function (r) { return String(r[5]) === id; });
    if (!ada) s.appendRow([new Date(), aman_(nama), d.rating, aman_(teks), 'ya', id]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false });
  } finally {
    kunci.releaseLock();
  }
}
