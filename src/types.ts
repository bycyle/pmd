/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type DocumentCategory = 'Internal' | 'Eksternal' | 'Hukum';
export type DocumentStatus = 'Valid' | 'Review' | 'Kadaluarsa';
export type DocumentType = 'Surat Masuk' | 'Surat Keluar';
export type ActivityType = 'upload' | 'validate' | 'print' | 'search';

export interface Document {
  id: string;
  nomorSurat: string;
  judul: string;
  tanggal: string;
  kategori: DocumentCategory;
  status: DocumentStatus;
  pengirim: string;
  penerima: string;
  deskripsi: string;
  tipeArsip: DocumentType;
  fileSize?: string;
  fileName?: string;
}

export interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  timeAgo: string;
  timestamp: string;
}

export type ActiveTab = 'dashboard' | 'surat_masuk' | 'surat_keluar' | 'dokumen_hukum' | 'pencarian' | 'laporan';

export interface DashboardMetrics {
  totalSuratMasuk: number;
  totalSuratKeluar: number;
  totalDokumenHukum: number;
  efisiensiProses: number;
  suratMasukTrend: number;
  suratKeluarTrend: number;
  efisiensiTrend: number;
}

// DB row types matching schema.sql snake_case columns
export interface DocumentRow {
  id: string;
  nomor_surat: string;
  judul: string;
  tanggal: string;
  kategori: DocumentCategory;
  status: DocumentStatus;
  pengirim: string;
  penerima: string;
  deskripsi: string | null;
  tipe_arsip: DocumentType;
  file_name: string | null;
  file_size: string | null;
  created_at: string;
  updated_at: string;
  user_id: string | null;
}

export interface ActivityRow {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  timestamp: string;
  created_at: string;
  user_id: string | null;
}

export function mapDocumentRow(row: DocumentRow): Document {
  return {
    id: row.id,
    nomorSurat: row.nomor_surat,
    judul: row.judul,
    tanggal: row.tanggal,
    kategori: row.kategori,
    status: row.status,
    pengirim: row.pengirim,
    penerima: row.penerima,
    deskripsi: row.deskripsi || '',
    tipeArsip: row.tipe_arsip,
    fileName: row.file_name || undefined,
    fileSize: row.file_size || undefined,
  };
}

export function computeTimeAgo(timestamp: string): string {
  const diff = Date.now() - new Date(timestamp).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'BARU SAJA';
  if (minutes < 60) return `${minutes} MENIT YANG LALU`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} JAM YANG LALU`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'KEMARIN';
  return `${days} HARI YANG LALU`;
}

export function mapActivityRow(row: ActivityRow): Activity {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    description: row.description,
    timeAgo: computeTimeAgo(row.timestamp),
    timestamp: row.timestamp,
  };
}
