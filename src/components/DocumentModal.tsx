'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef } from 'react';
import { 
  X, 
  Upload, 
  FileText, 
  Calendar, 
  User, 
  ExternalLink, 
  CheckCircle, 
  Download, 
  FileCheck,
  AlertCircle,
  FileSignature
} from 'lucide-react';
import { Document, DocumentCategory, DocumentStatus } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface DocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'detail' | 'create';
  selectedDocument?: Document | null;
  onSubmitCreate?: (doc: Omit<Document, 'id'>) => void;
}

export default function DocumentModal({ 
  isOpen, 
  onClose, 
  mode, 
  selectedDocument, 
  onSubmitCreate 
}: DocumentModalProps) {
  
  // Create state controllers for form
  const [judul, setJudul] = useState('');
  const [nomorSurat, setNomorSurat] = useState('');
  const [kategori, setKategori] = useState<DocumentCategory>('Internal');
  const [tipeArsip, setTipeArsip] = useState<'Surat Masuk' | 'Surat Keluar'>('Surat Masuk');
  const [pengirim, setPengirim] = useState('');
  const [penerima, setPenerima] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  
  // Drag and drop state
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: string } | null>(null);
  const [formError, setFormError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setJudul('');
    setNomorSurat('');
    setKategori('Internal');
    setTipeArsip('Surat Masuk');
    setPengirim('');
    setPenerima('');
    setDeskripsi('');
    setUploadedFile(null);
    setFormError('');
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);
      setUploadedFile({
        name: file.name,
        size: `${sizeInMB} MB`
      });
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);
      setUploadedFile({
        name: file.name,
        size: `${sizeInMB} MB`
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!judul.trim() || !nomorSurat.trim() || !pengirim.trim() || !penerima.trim()) {
      setFormError('Mohon isi seluruh kolom wajib yang bertanda (*).');
      return;
    }

    if (onSubmitCreate) {
      onSubmitCreate({
        judul,
        nomorSurat,
        kategori,
        tipeArsip,
        tanggal: new Date().toISOString().slice(0, 10),
        status: 'Review',
        pengirim,
        penerima,
        deskripsi: deskripsi || 'Tidak ada deskripsi berkas tambahan.',
        fileName: uploadedFile?.name || `SIPEDAS_GEN_${Math.floor(1000 + Math.random() * 9000)}.pdf`,
        fileSize: uploadedFile?.size || '1.5 MB'
      });
      resetForm();
      onClose();
    }
  };

  // Helper trigger action
  const handleDownloadSimulated = (doc: Document) => {
    const element = document.createElement("a");
    const fileContent = `SIPEDAS PTPN IV - SIMULASI UNDUH DOKUMEN\n======================================\nNomor: ${doc.nomorSurat}\nJudul: ${doc.judul}\nTanggal: ${doc.tanggal}\nKategori: ${doc.kategori}\nStatus: ${doc.status}\n\nPengirim: ${doc.pengirim}\nPenerima: ${doc.penerima}\n\nDeskripsi:\n${doc.deskripsi}\n\n======================================\nDokumen terverifikasi secara digital oleh PTPN IV Regional 1.`;
    
    const file = new Blob([fileContent], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = doc.fileName || `SIPEDAS_${doc.nomorSurat.replace(/\//g, '_')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          
          {/* Background modal blanket overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900"
          />

          {/* Core Card layout wrapper */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-2xl z-10 overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Header elements bar */}
            <div className="p-5 border-b border-slate-150 bg-slate-50 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-lg text-white ${mode === 'create' ? 'bg-bumn-blue' : 'bg-slate-700'}`}>
                  {mode === 'create' ? <FileSignature className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-base text-slate-800">
                    {mode === 'create' ? 'Registrasi / Unggah Surat Baru' : 'Detail Metadata Arsip'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {mode === 'create' ? 'Input administrasi kearsipan PTPN IV' : 'Informasi resmi surat yang diarsipkan'}
                  </p>
                </div>
              </div>

              <button
                id="btn-close-modal"
                onClick={onClose}
                className="p-1.5 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scroll Content */}
            <div className="p-6 overflow-y-auto space-y-5 text-left">
              
              {mode === 'create' && (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {formError && (
                    <div className="bg-rose-50 border border-rose-100 p-3.5 rounded-lg flex items-center gap-2.5 text-xs text-rose-700">
                      <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                      <p className="font-semibold">{formError}</p>
                    </div>
                  )}

                  {/* Document general layout identifiers */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Nomor Surat *
                      </label>
                      <input
                        id="form-nomor-surat"
                        type="text"
                        placeholder="Contoh: SK-DIR/042/2023"
                        className="w-full border border-slate-200 focus:border-bumn-blue focus:ring-1 focus:ring-bumn-blue rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none"
                        value={nomorSurat}
                        onChange={(e) => setNomorSurat(e.target.value)}
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Kategori Dokumen *
                      </label>
                      <select
                        id="form-kategori"
                        value={kategori}
                        onChange={(e) => setKategori(e.target.value as DocumentCategory)}
                        className="w-full border border-slate-200 focus:border-bumn-blue focus:ring-1 focus:ring-bumn-blue rounded-lg px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none"
                      >
                        <option value="Internal">Internal (Memo/SK Direksi)</option>
                        <option value="Eksternal">Eksternal (Mitra/Kementerian)</option>
                        <option value="Hukum">Hukum (Kontrak/Sewa Lahan)</option>
                      </select>
                    </div>
                  </div>

                  {/* Title and Scope Type */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Judul / Pokok Surat *
                      </label>
                      <input
                        id="form-judul"
                        type="text"
                        placeholder="Contoh: Penetapan Anggaran Semester II"
                        className="w-full border border-slate-200 focus:border-bumn-blue focus:ring-1 focus:ring-bumn-blue rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none"
                        value={judul}
                        onChange={(e) => setJudul(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Tipe Arsipasi
                      </label>
                      <div className="flex gap-3 mt-1">
                        <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                          <input
                            type="radio"
                            name="tipeArsip"
                            checked={tipeArsip === 'Surat Masuk'}
                            onChange={() => setTipeArsip('Surat Masuk')}
                            className="text-bumn-blue focus:ring-bumn-blue"
                          />
                          <span>Surat Masuk</span>
                        </label>
                        <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                          <input
                            type="radio"
                            name="tipeArsip"
                            checked={tipeArsip === 'Surat Keluar'}
                            onChange={() => setTipeArsip('Surat Keluar')}
                            className="text-bumn-blue focus:ring-bumn-blue"
                          />
                          <span>Surat Keluar</span>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Senders / Recipients */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Pengirim / Instansi Asal *
                      </label>
                      <input
                        id="form-pengirim"
                        type="text"
                        placeholder="Contoh: Direksi PTPN IV"
                        className="w-full border border-slate-200 focus:border-bumn-blue focus:ring-1 focus:ring-bumn-blue rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none"
                        value={pengirim}
                        onChange={(e) => setPengirim(e.target.value)}
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Penerima / Rujukan *
                      </label>
                      <input
                        id="form-penerima"
                        type="text"
                        placeholder="Contoh: Kepala Bagian Keuangan"
                        className="w-full border border-slate-200 focus:border-bumn-blue focus:ring-1 focus:ring-bumn-blue rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none"
                        value={penerima}
                        onChange={(e) => setPenerima(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  {/* Brief Descriptions */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Deskripsi / Ringkasan Isi Surat (Opsional)
                    </label>
                    <textarea
                      id="form-deskripsi"
                      rows={3}
                      placeholder="Ringkasan atau catatan poin penting lampiran..."
                      className="w-full border border-slate-200 focus:border-bumn-blue focus:ring-1 focus:ring-bumn-blue rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none resize-none"
                      value={deskripsi}
                      onChange={(e) => setDeskripsi(e.target.value)}
                    />
                  </div>

                  {/* Drag-and-Drop Area Upload Zone */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Unggah Berkas Lampiran (Maks 10MB)
                    </label>
                    <div
                      id="form-drag-drop-zone"
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                        isDragging 
                          ? 'border-bumn-blue bg-blue-50/50' 
                          : uploadedFile 
                            ? 'border-emerald-500 bg-emerald-50/20' 
                            : 'border-slate-300 hover:border-slate-400 bg-slate-50/50'
                      }`}
                    >
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                        className="hidden"
                        accept=".pdf,.doc,.docx,.xls,.xlsx"
                      />

                      {uploadedFile ? (
                        <div className="flex flex-col items-center justify-center">
                          <FileCheck className="w-9 h-9 text-emerald-600 mb-2" />
                          <p className="text-xs font-bold text-slate-800 break-all">
                            {uploadedFile.name}
                          </p>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            Ukuran Berkas: {uploadedFile.size} - Siap Diarsip
                          </p>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setUploadedFile(null);
                            }}
                            className="mt-2.5 text-[10px] font-extrabold text-rose-600 hover:underline"
                          >
                            Hapus Berkas &amp; Ganti
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center">
                          <Upload className="w-9 h-9 text-slate-400 mb-2 group-hover:scale-105 transition-transform" />
                          <p className="text-xs font-bold text-slate-600">
                            Seret &amp; Letakkan Berkas Anda di sini, atau <span className="text-bumn-blue tracking-wide hover:underline">Pilih Manual</span>
                          </p>
                          <p className="text-[10px] text-slate-400 mt-1 font-mono">
                            Mendukung PDF, DOCX, XLSX (PDF lebih disarankan)
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions buttons footer */}
                  <div className="pt-4 border-t border-slate-100 flex justify-end gap-3 shrink-0">
                    <button
                      id="btn-cancel-form"
                      type="button"
                      onClick={onClose}
                      className="px-5 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                      Batal
                    </button>
                    <button
                      id="btn-submit-form"
                      type="submit"
                      className="px-6 py-2 text-xs font-bold text-white bg-bumn-blue hover:bg-[#004787] rounded-lg transition-colors shadow-md flex items-center gap-1.5"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Arsip Dokumen
                    </button>
                  </div>
                </form>
              )}

              {mode === 'detail' && selectedDocument && (
                <div className="space-y-6">
                  {/* Title & Document Code */}
                  <div className="border-b border-slate-100 pb-4">
                    <span className="text-[11px] font-mono font-extrabold text-bumn-blue bg-blue-50 px-2.5 py-1 rounded">
                      {selectedDocument.nomorSurat}
                    </span>
                    <h2 className="font-display font-black text-xl text-slate-800 mt-2.5">
                      {selectedDocument.judul}
                    </h2>
                    <div className="flex flex-wrap gap-2.5 mt-3.5">
                      <span className="text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {selectedDocument.kategori}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded bg-slate-800 text-slate-100">
                        {selectedDocument.tipeArsip}
                      </span>
                      <span className="text-[10px] font-bold">
                        Peringkat validasi: <strong className="text-emerald-700">{selectedDocument.status}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Metadatas grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Tanggal Registrasi</p>
                        <p className="text-xs font-bold text-slate-700">
                          {new Date(selectedDocument.tanggal).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <User className="w-4 h-4 text-slate-400 shrink-0" />
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Pengirim / Instansi Asal</p>
                        <p className="text-xs font-bold text-slate-700">{selectedDocument.pengirim}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 md:col-span-2 border-t border-slate-200/60 pt-3 mt-1">
                      <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center shrink-0 text-bumn-blue">
                        <FileSignature className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Rujukan / Penerima Utama</p>
                        <p className="text-xs font-bold text-slate-700">{selectedDocument.penerima}</p>
                      </div>
                    </div>
                  </div>

                  {/* Document Descriptive content summaries */}
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 font-display">
                      Pokok Bahasan &amp; Deskripsi
                    </h4>
                    <p className="text-sm text-slate-600 bg-white border border-slate-150 p-4 rounded-xl leading-relaxed whitespace-pre-line">
                      {selectedDocument.deskripsi}
                    </p>
                  </div>

                  {/* Registered File Lampiran Details */}
                  {selectedDocument.fileName && (
                    <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-rose-100 text-rose-750 rounded-lg">
                          <FileText className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800 truncate max-w-xs sm:max-w-md">
                            {selectedDocument.fileName}
                          </p>
                          <p className="text-[10px] text-slate-450 font-mono mt-0.5">
                            FORMAT: PDF • UKURAN: {selectedDocument.fileSize || '1.2 MB'}
                          </p>
                        </div>
                      </div>

                      {/* Download button */}
                      <button
                        id="btn-download-attached-file"
                        onClick={() => handleDownloadSimulated(selectedDocument)}
                        className="p-2 bg-white text-slate-600 hover:text-bumn-blue border border-slate-200 hover:border-bumn-blue rounded-lg transition-colors"
                        title="Unduh Salinan Dokumen"
                      >
                        <Download className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  )}

                  {/* Download actions footer */}
                  <div className="pt-4 border-t border-slate-100 flex justify-between gap-3 shrink-0 items-center">
                    <span className="text-[10px] text-slate-400 font-mono font-medium">Verified ID: {selectedDocument.id}</span>
                    <button
                      id="btn-close-detail"
                      onClick={onClose}
                      className="px-5 py-2 text-xs font-bold text-white bg-slate-800 hover:bg-slate-900 rounded-lg transition-colors shadow-sm"
                    >
                      Selesai Membaca
                    </button>
                  </div>
                </div>
              )}

            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
