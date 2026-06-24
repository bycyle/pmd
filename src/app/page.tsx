'use client';

import { useState, useEffect } from 'react';
import {
  Plus,
  Download,
  Inbox,
  Send,
  Scale,
  Search,
  BarChart2,
  X,
  CheckCircle,
  AlertCircle,
  Info,
  RefreshCw
} from 'lucide-react';
import {
  Document,
  Activity,
  ActiveTab,
  DocumentStatus,
  DocumentCategory
} from '@/types';
import { downloadCSV } from '@/data';
import {
  fetchDocuments,
  fetchActivities,
  insertDocument,
  updateDocumentStatus,
  deleteDocument as deleteDocumentDB,
  insertActivity,
  clearActivities,
} from '@/lib/supabase-queries';
import { useSupabaseRealtime } from '@/lib/use-supabase-realtime';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import KPICard from '@/components/KPICard';
import DocumentTable from '@/components/DocumentTable';
import DocumentModal from '@/components/DocumentModal';
import RecentActivities from '@/components/RecentActivities';
import DocumentStats from '@/components/DocumentStats';
import { motion, AnimatePresence } from 'motion/react';

export default function Home() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);

  async function loadData() {
    setLoading(true);
    setDbError(null);
    try {
      const [docs, acts] = await Promise.all([fetchDocuments(), fetchActivities()]);
      if (docs.length === 0 && acts.length === 0) {
        setDbError('Database kosong atau tidak terjangkau. Pastikan RLS policies sudah diperbaiki (jalankan fix-rls.sql di Supabase SQL Editor).');
        setConnected(false);
      } else {
        setDocuments(docs);
        setActivities(acts);
        setConnected(true);
      }
    } catch (err) {
      setDbError('Gagal terhubung ke Supabase. Periksa .env.local dan pastikan Supabase project aktif.');
      setConnected(false);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  useSupabaseRealtime({ setDocuments, setActivities });

  const [searchText, setSearchText] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('Semua');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('Semua');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'detail'>('create');
  const [focusedDoc, setFocusedDoc] = useState<Document | null>(null);

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const triggerToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
  };

  const handleCreateDocument = async (newDocData: Omit<Document, 'id'>) => {
    const tempId = `temp-${Date.now()}`;
    const optimisticDoc: Document = { ...newDocData, id: tempId };

    setDocuments((prev) => [optimisticDoc, ...prev]);

    const optimisticActivity: Activity = {
      id: `temp-act-${Date.now()}`,
      type: 'upload',
      title: 'Surat Baru Diarsipkan',
      description: `Surat Nomor ${newDocData.nomorSurat} (${newDocData.judul}) berhasil diregistrasi oleh Admin Utama.`,
      timeAgo: 'BARU SAJA',
      timestamp: new Date().toISOString(),
    };
    setActivities((prev) => [optimisticActivity, ...prev]);

    triggerToast(`Surat ${newDocData.nomorSurat} berhasil diarsipkan ke sistem!`, 'success');

    const created = await insertDocument(newDocData);
    if (!created) {
      setDocuments((prev) => prev.filter((d) => d.id !== tempId));
      setActivities((prev) => prev.filter((a) => a.id !== optimisticActivity.id));
      triggerToast('Gagal mengarsipkan surat. Periksa koneksi database.', 'error');
      return;
    }

    setDocuments((prev) =>
      prev.map((d) => (d.id === tempId ? created : d))
    );

    await insertActivity({
      type: 'upload',
      title: 'Surat Baru Diarsipkan',
      description: `Surat Nomor ${created.nomorSurat} (${created.judul}) berhasil diregistrasi oleh Admin Utama.`,
      timestamp: new Date().toISOString(),
    });
  };

  const handleUpdateStatus = async (id: string, newStatus: DocumentStatus) => {
    const targetDoc = documents.find(d => d.id === id);
    if (!targetDoc) return;

    const previousStatus = targetDoc.status;
    setDocuments((prev) =>
      prev.map((doc) => doc.id === id ? { ...doc, status: newStatus } : doc)
    );

    triggerToast(`Kepatuhan Dokumen ${targetDoc.nomorSurat} kini diatur ke: ${newStatus}`, 'info');

    const success = await updateDocumentStatus(id, newStatus);
    if (!success) {
      setDocuments((prev) =>
        prev.map((doc) => doc.id === id ? { ...doc, status: previousStatus } : doc)
      );
      triggerToast('Gagal memperbarui status dokumen.', 'error');
      return;
    }

    await insertActivity({
      type: 'validate',
      title: 'Verifikasi Diperbarui',
      description: `Kualifikasi validasi surat ${targetDoc.nomorSurat} telah disesuaikan menjadi: ${newStatus}.`,
      timestamp: new Date().toISOString(),
    });
  };

  const handleDeleteDocument = async (id: string) => {
    const targetDoc = documents.find(d => d.id === id);
    if (!targetDoc) return;

    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
    triggerToast(`Dokumen ${targetDoc.nomorSurat} ditarik dari arsip aktif.`, 'error');

    const success = await deleteDocumentDB(id);
    if (!success) {
      setDocuments((prev) => [targetDoc, ...prev]);
      triggerToast('Gagal menghapus dokumen dari database.', 'error');
      return;
    }

    await insertActivity({
      type: 'print',
      title: 'Arsip Ditarik',
      description: `Surat ${targetDoc.nomorSurat} telah dihapus/ditarik dari repositori aktif.`,
      timestamp: new Date().toISOString(),
    });
  };

  const handleClearHistory = async () => {
    const previousActivities = activities;
    setActivities([]);
    triggerToast('Riwayat rekam aktivitas disterilkan.', 'info');

    const success = await clearActivities();
    if (!success) {
      setActivities(previousActivities);
      triggerToast('Gagal membersihkan riwayat aktivitas.', 'error');
    }
  };

  const handleLogoutSimulated = () => {
    triggerToast('Simulasi Logout Berhasil! Sesi SIPEDAS dinonaktifkan.', 'info');
    setTimeout(() => {
      triggerToast('Sesi otomatis dipulihkan kembali untuk keperluan demonstrasi.', 'success');
    }, 2500);
  };

  const handleExportLaporanTrigger = async () => {
    downloadCSV(documents);

    const optimisticActivity: Activity = {
      id: `temp-act-${Date.now()}`,
      type: 'print',
      title: 'Unduh Excel Selesai',
      description: 'Laporan lembar kerja SIPEDAS dikeluarkan dalam berkas CSV.',
      timeAgo: 'BARU SAJA',
      timestamp: new Date().toISOString(),
    };
    setActivities((prev) => [optimisticActivity, ...prev]);
    triggerToast('Laporan excel/CSV berhasil dikeluarkan!', 'success');

    await insertActivity({
      type: 'print',
      title: 'Unduh Excel Selesai',
      description: 'Laporan lembar kerja SIPEDAS dikeluarkan dalam berkas CSV.',
      timestamp: new Date().toISOString(),
    });
  };

  const totalIncomingKPI = documents.filter(d => d.tipeArsip === 'Surat Masuk').length;
  const totalOutgoingKPI = documents.filter(d => d.tipeArsip === 'Surat Keluar').length;
  const totalLegalKPI = documents.filter(d => d.kategori === 'Hukum').length;

  const baseEfficiency = 94.2;
  const invalidCount = documents.filter(d => d.status === 'Kadaluarsa').length;
  const calculatedEfficiency = Math.min(100, Math.max(70, baseEfficiency - (invalidCount * 1.5))).toFixed(1);

  const getFilteredDocuments = () => {
    return documents.filter((doc) => {
      if (activeTab === 'surat_masuk' && doc.tipeArsip !== 'Surat Masuk') return false;
      if (activeTab === 'surat_keluar' && doc.tipeArsip !== 'Surat Keluar') return false;
      if (activeTab === 'dokumen_hukum' && doc.kategori !== 'Hukum') return false;

      if (selectedCategoryFilter !== 'Semua' && doc.kategori !== selectedCategoryFilter) return false;

      if (selectedStatusFilter !== 'Semua' && doc.status !== selectedStatusFilter) return false;

      if (searchText.trim() !== '') {
        const query = searchText.toLowerCase();
        return (
          doc.judul.toLowerCase().includes(query) ||
          doc.nomorSurat.toLowerCase().includes(query) ||
          doc.pengirim.toLowerCase().includes(query) ||
          doc.penerima.toLowerCase().includes(query) ||
          doc.kategori.toLowerCase().includes(query)
        );
      }

      return true;
    });
  };

  const filteredDocs = getFilteredDocuments();

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-14 h-14 bg-bumn-blue rounded-lg flex items-center justify-center text-white font-black text-2xl mx-auto animate-pulse">
            S
          </div>
          <div>
            <h2 className="font-display font-extrabold text-lg text-bumn-blue">SIPEDAS</h2>
            <p className="text-xs text-slate-500 mt-1">Menghubungkan ke database Supabase...</p>
          </div>
        </div>
      </div>
    );
  }

  if (dbError) {
    return (
      <div className="min-h-screen bg-surface-background flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl border border-slate-200 shadow-lg p-8 text-center space-y-5">
          <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8 text-rose-500" />
          </div>
          <div>
            <h2 className="font-display font-extrabold text-xl text-slate-800">Koneksi Database Gagal</h2>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">{dbError}</p>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-left">
            <p className="text-xs font-bold text-amber-800 mb-2">Langkah Perbaikan:</p>
            <ol className="text-xs text-amber-700 space-y-1.5 list-decimal list-inside leading-relaxed">
              <li>Buka <strong>Supabase Dashboard &gt; SQL Editor</strong></li>
              <li>Jalankan isi file <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono font-bold">fix-rls.sql</code></li>
              <li>Pastikan tabel <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono font-bold">documents</code> dan <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono font-bold">activities</code> sudah ada</li>
              <li>Klik tombol <strong>Coba Lagi</strong> di bawah</li>
            </ol>
          </div>

          <button
            onClick={loadData}
            className="w-full px-6 py-3 bg-bumn-blue hover:bg-[#004787] text-white text-sm font-bold rounded-lg transition-colors shadow flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Coba Lagi
          </button>

          <div className="flex items-center justify-center gap-2 text-[10px] text-slate-400 font-mono pt-2 border-t border-slate-100">
            <div className="w-2 h-2 rounded-full bg-rose-500" />
            DISCONNECTED
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-background text-slate-800 font-sans antialiased flex flex-col">

      {/* Toast Alert overlay */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-55 max-w-sm w-full px-4"
          >
            <div className={`p-4 rounded-xl shadow-xl flex items-start gap-3 border ${
              toast.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-100' :
              toast.type === 'error' ? 'bg-rose-50 text-rose-800 border-rose-100' :
              'bg-blue-50 text-blue-800 border-blue-100'
            }`}>
              {toast.type === 'success' ? (
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 text-left">
                <p className="text-xs font-black uppercase tracking-tight font-mono">
                  Notifikasi Sistem
                </p>
                <p className="text-xs font-semibold mt-1 leading-normal">{toast.message}</p>
              </div>
              <button onClick={() => setToast(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Core double layout column block */}
      <div className="flex flex-1">

        {/* Navigation panel */}
        <Sidebar
          activeTab={activeTab}
          connected={connected}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setSelectedCategoryFilter('Semua');
            setSelectedStatusFilter('Semua');
          }}
          onLogout={handleLogoutSimulated}
          onOpenNewLetter={() => {
            setModalMode('create');
            setIsModalOpen(true);
          }}
        />

        {/* Dynamic content canvas */}
        <div className="flex-1 lg:pl-64 flex flex-col pt-16 lg:pt-0">

          {/* Top Bar Navigation */}
          <Header
            searchText={searchText}
            setSearchText={setSearchText}
            filteredCount={filteredDocs.length}
          />

          {/* Core Content Area Wrapper */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">

            {/* Conditional Tab views routing container */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* 1. DASHBOARD VIEW TAB */}
                {activeTab === 'dashboard' && (
                  <>
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5 text-left">
                      <div>
                        <h2 className="font-display font-black text-2xl text-bumn-blue tracking-tight">
                          Dashboard Sekretariat
                        </h2>
                        <p className="text-sm text-slate-500 mt-1.5 leading-normal">
                          Pantau arus surat menyurat dan validasi keabsahan dokumen hari ini secara responsif.
                        </p>
                      </div>
                      <div className="flex gap-2.5 shrink-0">
                        <button
                          id="dashboard-btn-export"
                          onClick={handleExportLaporanTrigger}
                          className="px-4 py-2.5 bg-white hover:bg-slate-50 text-bumn-blue border border-bumn-blue/30 rounded-lg text-xs font-bold transition-all active:scale-95 flex items-center gap-2 shadow-sm"
                        >
                          <Download className="w-4 h-4" />
                          Ekspor Laporan Excel
                        </button>
                        <button
                          id="dashboard-btn-create"
                          onClick={() => {
                            setModalMode('create');
                            setIsModalOpen(true);
                          }}
                          className="px-5 py-2.5 bg-bumn-blue hover:bg-[#004787] text-white rounded-lg text-xs font-bold transition-all active:scale-105 flex items-center gap-2 shadow-md hover:shadow-lg"
                        >
                          <Plus className="w-4.5 h-4.5" />
                          Surat Baru
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      <KPICard type="incoming" value={totalIncomingKPI} />
                      <KPICard type="outgoing" value={totalOutgoingKPI} />
                      <KPICard type="legal" value={totalLegalKPI} />
                      <KPICard type="efficiency" value={parseFloat(calculatedEfficiency)} />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      <div className="lg:col-span-2 space-y-6">
                        <DocumentTable
                          documents={filteredDocs.slice(0, 5)}
                          onSelectDocument={(doc) => {
                            setFocusedDoc(doc);
                            setModalMode('detail');
                            setIsModalOpen(true);
                          }}
                          onUpdateStatus={handleUpdateStatus}
                          onDeleteDocument={handleDeleteDocument}
                          selectedCategoryFilter={selectedCategoryFilter}
                          setSelectedCategoryFilter={setSelectedCategoryFilter}
                          selectedStatusFilter={selectedStatusFilter}
                          setSelectedStatusFilter={setSelectedStatusFilter}
                          title="Dokumen Terbaru"
                        />

                        <DocumentStats documents={documents} />
                      </div>

                      <div className="space-y-6 flex flex-col justify-between">
                        <RecentActivities
                          activities={activities}
                          onClearHistory={handleClearHistory}
                        />

                        <div className="rounded-xl overflow-hidden relative h-44 group cursor-pointer border border-slate-200">
                          <img
                            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDfc4ol2VjtwgKmAkZNs7xFHFxR4uw33Tn5vZ9ej2UoQ8Ng10Y7hbWDg2t9w0DlsyaFmrzplcS7snKye-o8ORODheIV0OHGHpnExdBMMoQhW-i2mlnkfHHSn7ZFuwdXwPYPqCIUohoMoGQ4FmU1i-z0G185DVw7IqX9OggZp0RYD2ZF6DVAzvMnoZHwcCOTIT8Hm7fwUGZrcwLd66TBU00paqMP65hpvD3rrIrBGys-Rp8g6uHO40SajfKNSdiMSzbK7NmQX6B0MLFi"
                            alt="Perkebunan Sawit PTPN IV"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-bumn-blue via-bumn-blue/40 to-transparent" />
                          <div className="absolute bottom-4 left-4 right-4 text-white text-left">
                            <span className="text-[9px] uppercase font-bold text-surface-sidebar-active tracking-wider bg-emerald-950/40 px-2 py-0.5 rounded-full inline-block mb-1.5 font-mono">
                              Informasi Terbaru
                            </span>
                            <h5 className="font-display font-black text-sm leading-snug">
                              Panduan Pengarsipan Digital PTPN 2024
                            </h5>
                            <p className="text-[10px] text-blue-150 mt-1 leading-normal">
                              Klik untuk mempelajari SOP tata kelola berkas BUMN.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* 2. SURAT MASUK TAB VIEW */}
                {activeTab === 'surat_masuk' && (
                  <div className="space-y-6">
                    <div className="text-left border-b border-slate-200 pb-5">
                      <h2 className="font-display font-black text-2xl text-bumn-blue tracking-tight flex items-center gap-2">
                        <Inbox className="w-6 h-6 text-bumn-blue" />
                        Arsip Surat Masuk
                      </h2>
                      <p className="text-sm text-slate-500 mt-1">
                        Daftar seluruh berkas dan korespondensi eksternal serta internal yang telah diregistrasi sebagai Surat Masuk.
                      </p>
                    </div>

                    <DocumentTable
                      documents={filteredDocs}
                      onSelectDocument={(doc) => {
                        setFocusedDoc(doc);
                        setModalMode('detail');
                        setIsModalOpen(true);
                      }}
                      onUpdateStatus={handleUpdateStatus}
                      onDeleteDocument={handleDeleteDocument}
                      selectedCategoryFilter={selectedCategoryFilter}
                      setSelectedCategoryFilter={setSelectedCategoryFilter}
                      selectedStatusFilter={selectedStatusFilter}
                      setSelectedStatusFilter={setSelectedStatusFilter}
                      title="Surat Masuk Terdaftar"
                    />
                  </div>
                )}

                {/* 3. SURAT KELUAR TAB VIEW */}
                {activeTab === 'surat_keluar' && (
                  <div className="space-y-6">
                    <div className="text-left border-b border-slate-200 pb-5">
                      <h2 className="font-display font-black text-2xl text-bumn-blue tracking-tight flex items-center gap-2">
                        <Send className="w-6 h-6 text-ptpn-green" />
                        Arsip Surat Keluar
                      </h2>
                      <p className="text-sm text-slate-500 mt-1">
                        Daftar korespondensi resmi, memorandum direksi, dan surat undangan yang dikeluarkan oleh kantor sekretariat.
                      </p>
                    </div>

                    <DocumentTable
                      documents={filteredDocs}
                      onSelectDocument={(doc) => {
                        setFocusedDoc(doc);
                        setModalMode('detail');
                        setIsModalOpen(true);
                      }}
                      onUpdateStatus={handleUpdateStatus}
                      onDeleteDocument={handleDeleteDocument}
                      selectedCategoryFilter={selectedCategoryFilter}
                      setSelectedCategoryFilter={setSelectedCategoryFilter}
                      selectedStatusFilter={selectedStatusFilter}
                      setSelectedStatusFilter={setSelectedStatusFilter}
                      title="Surat Keluar Terdaftar"
                    />
                  </div>
                )}

                {/* 4. DOKUMEN HUKUM TAB VIEW */}
                {activeTab === 'dokumen_hukum' && (
                  <div className="space-y-6">
                    <div className="text-left border-b border-slate-200 pb-5">
                      <h2 className="font-display font-black text-2xl text-amber-800 tracking-tight flex items-center gap-2">
                        <Scale className="w-6 h-6 text-amber-700" />
                        Arsip Dokumen Hukum
                      </h2>
                      <p className="text-sm text-slate-500 mt-1">
                        Perjanjian sewa lahan, kontrak konstruksi pabrik, kesepakatan kerjasama, dan naskah hukum legalitas lainnya.
                      </p>
                    </div>

                    <DocumentTable
                      documents={filteredDocs}
                      onSelectDocument={(doc) => {
                        setFocusedDoc(doc);
                        setModalMode('detail');
                        setIsModalOpen(true);
                      }}
                      onUpdateStatus={handleUpdateStatus}
                      onDeleteDocument={handleDeleteDocument}
                      selectedCategoryFilter={selectedCategoryFilter}
                      setSelectedCategoryFilter={setSelectedCategoryFilter}
                      selectedStatusFilter={selectedStatusFilter}
                      setSelectedStatusFilter={setSelectedStatusFilter}
                      title="Dokumen Hukum Terdaftar"
                    />
                  </div>
                )}

                {/* 5. INTERACTIVE PENCARIAN PLAYGROUND TAB */}
                {activeTab === 'pencarian' && (
                  <div className="space-y-6 text-left">
                    <div className="border-b border-slate-200 pb-5">
                      <h2 className="font-display font-black text-2xl text-slate-800 tracking-tight flex items-center gap-2">
                        <Search className="w-6 h-6 text-bumn-blue" />
                        Pencarian Arsip Dokumen Kompleks
                      </h2>
                      <p className="text-sm text-slate-500 mt-1">
                        Temukan dokumen menggunakan filter komprehensif, pencarian nomor surat, instansi asal, ataupun pokok surat secara instan.
                      </p>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6">

                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
                          Kata Kunci Umum
                        </label>
                        <input
                          type="text"
                          className="w-full bg-white border border-slate-200 focus:border-bumn-blue focus:ring-1 focus:ring-bumn-blue rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none"
                          placeholder="Cari nomor, judul, rujukan..."
                          value={searchText}
                          onChange={(e) => setSearchText(e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
                          Grup Kategori
                        </label>
                        <select
                          className="w-full bg-white border border-slate-200 focus:border-bumn-blue focus:ring-1 focus:ring-bumn-blue rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none"
                          value={selectedCategoryFilter}
                          onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                        >
                          <option value="Semua">Semua Kategori</option>
                          <option value="Internal">Internal</option>
                          <option value="Eksternal">Eksternal</option>
                          <option value="Hukum">Hukum</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
                          Status Compliance
                        </label>
                        <select
                          className="w-full bg-white border border-slate-200 focus:border-bumn-blue focus:ring-1 focus:ring-bumn-blue rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none"
                          value={selectedStatusFilter}
                          onChange={(e) => setSelectedStatusFilter(e.target.value)}
                        >
                          <option value="Semua">Semua Status</option>
                          <option value="Valid">Valid</option>
                          <option value="Review">Review</option>
                          <option value="Kadaluarsa">Kadaluarsa</option>
                        </select>
                      </div>

                    </div>

                    <div className="flex justify-between items-center bg-white p-3.5 border border-slate-200 rounded-lg">
                      <span className="text-xs text-slate-500 font-medium">
                        Ditemukan <strong className="text-slate-800 font-extrabold">{filteredDocs.length}</strong> dari total {documents.length} arsip kearsipan.
                      </span>
                      {(searchText || selectedCategoryFilter !== 'Semua' || selectedStatusFilter !== 'Semua') && (
                        <button
                          onClick={() => {
                            setSearchText('');
                            setSelectedCategoryFilter('Semua');
                            setSelectedStatusFilter('Semua');
                          }}
                          className="text-xs font-bold text-rose-600 hover:underline"
                        >
                          Reset Cari
                        </button>
                      )}
                    </div>

                    <DocumentTable
                      documents={filteredDocs}
                      onSelectDocument={(doc) => {
                        setFocusedDoc(doc);
                        setModalMode('detail');
                        setIsModalOpen(true);
                      }}
                      onUpdateStatus={handleUpdateStatus}
                      onDeleteDocument={handleDeleteDocument}
                      selectedCategoryFilter={selectedCategoryFilter}
                      setSelectedCategoryFilter={setSelectedCategoryFilter}
                      selectedStatusFilter={selectedStatusFilter}
                      setSelectedStatusFilter={setSelectedStatusFilter}
                      title="Hasil Filtrasi Pencarian"
                    />
                  </div>
                )}

                {/* 6. LAPORAN MANDIRI GENERATOR TAB VIEW */}
                {activeTab === 'laporan' && (
                  <div className="space-y-6 text-left max-w-3xl mx-auto">
                    <div className="border-b border-slate-200 pb-5">
                      <h2 className="font-display font-black text-2xl text-slate-800 tracking-tight flex items-center gap-2">
                        <BarChart2 className="w-6 h-6 text-bumn-blue" />
                        Laporan Mandiri &amp; Rekapitulasi
                      </h2>
                      <p className="text-sm text-slate-500 mt-1">
                        Keluarkan ringkasan berkas, rekap surat masuk, surat keluar, dan status kepatuhan hukum kebun secara berkala dalam format lembar kerja.
                      </p>
                    </div>

                    <div className="bg-white border border-slate-200 p-6 rounded-xl space-y-6">
                      <div className="flex gap-4 items-start pb-4 border-b border-slate-100">
                        <div className="w-10 h-10 bg-blue-50 text-bumn-blue rounded-lg flex items-center justify-center shrink-0">
                          <BarChart2 className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-display font-bold text-sm text-slate-800">Unduh Rekap Arsip Microsoft Excel / CSV</h4>
                          <p className="text-xs text-slate-500 mt-0.5 leading-normal">
                            SIPEDAS secara dinamis menyusun daftar file meta ke berkas spreadsheet terstruktur yang mematuhi regulasi dokumen korporat PTPN.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Pilihan Ekspor</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="border border-slate-150 p-3 rounded-lg bg-slate-50 hover:bg-slate-100/50 transition-colors cursor-pointer">
                            <span className="block text-xs font-bold text-slate-800">Laporan Komplit</span>
                            <span className="text-[10px] text-slate-400 mt-0.5 block">{documents.length} berkas registrasi</span>
                          </div>
                          <div className="border border-slate-150 p-3 rounded-lg bg-slate-50/50 opacity-60 cursor-not-allowed">
                            <span className="block text-xs font-bold text-slate-800">Hanya Surat Masuk</span>
                            <span className="text-[10px] text-slate-400 mt-0.5 block">Arsip eksternal</span>
                          </div>
                          <div className="border border-slate-150 p-3 rounded-lg bg-slate-50/50 opacity-60 cursor-not-allowed">
                            <span className="block text-xs font-bold text-slate-800">Khusus Dokumen Hukum</span>
                            <span className="text-[10px] text-slate-400 mt-0.5 block">Legal &amp; Sewa Lahan</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 flex justify-end">
                        <button
                          id="btn-trigger-spreadsheet-export"
                          onClick={handleExportLaporanTrigger}
                          className="px-6 py-3 bg-bumn-blue hover:bg-[#004787] text-white text-xs font-bold rounded-lg tracking-wide transition-colors shadow flex items-center gap-2"
                        >
                          <Download className="w-4 h-4" />
                          Download Laporan (*.CSV)
                        </button>
                      </div>
                    </div>

                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3 text-amber-800 items-start">
                      <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold">Catatan Keamanan Arsip Sekretariat</p>
                        <p className="text-xs text-amber-700 mt-1 leading-normal font-medium">
                          Setiap file laporan yang dikeluarkan dari SIPEDAS diaudit otomatis dan diberikan tanda tangan digital. Distribusi tidak sah kepada pihak luar dapat dilacak oleh Direktorat Hukum.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

          </main>
        </div>
      </div>

      {/* Primary Floating Action Button (FAB) triggered from bottom corner */}
      {activeTab === 'dashboard' && (
        <button
          id="global-floating-action-button"
          onClick={() => {
            setModalMode('create');
            setIsModalOpen(true);
          }}
          className="fixed bottom-6 right-6 w-14 h-14 bg-ptpn-green text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all z-45 group"
          title="Unggah Surat Baru"
        >
          <Plus className="w-7 h-7" />
          <span className="absolute right-full mr-3 whitespace-nowrap bg-slate-800 text-white font-semibold text-xs py-1.5 px-3 rounded-lg opacity-0 group-hover:opacity-100 hidden md:inline-block transition-opacity pointer-events-none shadow-lg">
            Buat Surat Baru
          </span>
        </button>
      )}

      {/* Primary Modal layout */}
      <DocumentModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setFocusedDoc(null);
        }}
        mode={modalMode}
        selectedDocument={focusedDoc}
        onSubmitCreate={handleCreateDocument}
      />

    </div>
  );
}
