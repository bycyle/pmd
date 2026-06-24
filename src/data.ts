import { Document } from './types';

export function downloadCSV(documents: Document[]) {
  const headers = ['ID', 'Nomor Surat', 'Judul', 'Tanggal', 'Kategori', 'Status', 'Tipe Arsip', 'Pengirim', 'Penerima'];
  const rows = documents.map(doc => [
    doc.id,
    `"${doc.nomorSurat}"`,
    `"${doc.judul}"`,
    doc.tanggal,
    doc.kategori,
    doc.status,
    doc.tipeArsip,
    `"${doc.pengirim}"`,
    `"${doc.penerima}"`
  ]);

  const csvContent = "data:text/csv;charset=utf-8,"
    + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `Laporan_Sekretariat_PTPN_IV_${new Date().toISOString().slice(0,10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
