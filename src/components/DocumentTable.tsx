'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { 
  MoreVertical, 
  Download, 
  Trash2, 
  Eye, 
  FileText, 
  FileCode, 
  CheckCircle, 
  AlertCircle,
  FileSpreadsheet,
  Clock,
  Filter,
  Check,
  ChevronDown
} from 'lucide-react';
import { Document, DocumentCategory, DocumentStatus } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface DocumentTableProps {
  documents: Document[];
  onSelectDocument: (doc: Document) => void;
  onUpdateStatus: (id: string, newStatus: DocumentStatus) => void;
  onDeleteDocument: (id: string) => void;
  selectedCategoryFilter: string;
  setSelectedCategoryFilter: (cat: string) => void;
  selectedStatusFilter: string;
  setSelectedStatusFilter: (status: string) => void;
  title: string;
}

export default function DocumentTable({ 
  documents, 
  onSelectDocument, 
  onUpdateStatus, 
  onDeleteDocument,
  selectedCategoryFilter,
  setSelectedCategoryFilter,
  selectedStatusFilter,
  setSelectedStatusFilter,
  title
}: DocumentTableProps) {
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const categories: (string | DocumentCategory)[] = ['Semua', 'Internal', 'Eksternal', 'Hukum'];
  const statuses: (string | DocumentStatus)[] = ['Semua', 'Valid', 'Review', 'Kadaluarsa'];

  const getCategoryBadgeClass = (category: DocumentCategory) => {
    switch (category) {
      case 'Internal':
        return 'bg-blue-50 text-blue-700 border border-blue-100';
      case 'Eksternal':
        return 'bg-purple-50 text-purple-700 border border-purple-100';
      case 'Hukum':
        return 'bg-amber-50 text-amber-800 border border-amber-100';
      default:
        return 'bg-slate-50 text-slate-700';
    }
  };

  const getStatusBadge = (status: DocumentStatus) => {
    switch (status) {
      case 'Valid':
        return (
          <span className="inline-flex items-center gap-1 py-1 px-2.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
            Valid
          </span>
        );
      case 'Review':
        return (
          <span className="inline-flex items-center gap-1 py-1 px-2.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
            Review
          </span>
        );
      case 'Kadaluarsa':
        return (
          <span className="inline-flex items-center gap-1 py-1 px-2.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
            Kadaluarsa
          </span>
        );
      default:
        return null;
    }
  };

  const getFileIcon = (category: DocumentCategory) => {
    switch (category) {
      case 'Internal':
        return (
          <div className="bg-rose-50 text-rose-600 p-2.5 rounded-lg border border-rose-100 shrink-0">
            <FileText className="w-5 h-5" />
          </div>
        );
      case 'Eksternal':
        return (
          <div className="bg-bumn-blue/15 text-bumn-blue p-2.5 rounded-lg border border-bumn-blue/20 shrink-0">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
        );
      case 'Hukum':
        return (
          <div className="bg-emerald-50 text-emerald-700 p-2.5 rounded-lg border border-emerald-100 shrink-0">
            <FileCode className="w-5 h-5" />
          </div>
        );
      default:
        return (
          <div className="bg-slate-50 text-slate-600 p-2.5 rounded-lg shrink-0">
            <FileText className="w-5 h-5" />
          </div>
        );
    }
  };

  return (
    <div className="bg-white border border-surface-border rounded-xl shadow-sm overflow-hidden">
      
      {/* Table Header Section & Filter Pills */}
      <div className="p-6 border-b border-surface-border bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-extrabold text-lg text-slate-800">
            {title}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Menampilkan data administratif yang mutakhir. Klik baris untuk detail lengkap.
          </p>
        </div>

        {/* Quick Tabs Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 text-xs text-slate-500 bg-white border border-slate-200 py-1 px-2.5 rounded-lg">
            <Filter className="w-3.5 h-3.5" />
            <span>Kategori:</span>
          </div>
          {categories.map((cat) => (
            <button
              id={`filter-cat-${cat}`}
              key={cat}
              onClick={() => setSelectedCategoryFilter(cat)}
              className={`px-3 py-1 text-xs rounded-full font-medium transition-all ${
                selectedCategoryFilter === cat
                  ? 'bg-bumn-blue text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Secondary Status Filter Pills row */}
      <div className="px-6 py-3 border-b border-surface-border bg-slate-50/20 flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-400 font-medium font-mono">STATUS VALIDASI:</span>
        {statuses.map((status) => (
          <button
            id={`filter-status-${status}`}
            key={status}
            onClick={() => setSelectedStatusFilter(status)}
            className={`px-2.5 py-0.5 text-[11px] rounded transition-all ${
              selectedStatusFilter === status
                ? 'bg-slate-800 text-white font-bold'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-250'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Desktop Responsive Grid Table / Mobile Card Layout */}
      <div>
        {documents.length === 0 ? (
          <div className="py-16 text-center">
            <FileText className="w-12 h-12 text-slate-300 mx-auto stroke-1 mb-3" />
            <p className="text-gray-500 text-sm font-medium">Tidak ada dokumen yang cocok dengan filter atau kata kunci.</p>
            <button
              onClick={() => {
                setSelectedCategoryFilter('Semua');
                setSelectedStatusFilter('Semua');
              }}
              className="mt-3 text-xs font-bold text-bumn-blue hover:underline"
            >
              Reset Filter Pencarian
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 text-slate-450 uppercase font-mono text-[10px] tracking-wider border-b border-surface-border">
                    <th className="px-6 py-4 font-bold">Nomor &amp; Judul Surat</th>
                    <th className="px-6 py-4 font-bold">Kategori</th>
                    <th className="px-6 py-4 font-bold">Status</th>
                    <th className="px-6 py-4 font-bold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {documents.map((doc) => (
                    <tr 
                      key={doc.id}
                      className="hover:bg-slate-50/60 transition-colors group cursor-pointer"
                      onClick={() => onSelectDocument(doc)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-start gap-4">
                          {getFileIcon(doc.kategori)}
                          <div>
                            <p className="font-mono text-xs font-extrabold text-slate-800 group-hover:text-bumn-blue transition-colors">
                              {doc.nomorSurat}
                            </p>
                            <p className="text-sm font-semibold text-slate-700 mt-1">
                              {doc.judul}
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              Diajukan: {new Date(doc.tanggal).toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}
                            </p>
                          </div>
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 align-middle">
                        <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded ${getCategoryBadgeClass(doc.kategori)}`}>
                          {doc.kategori}
                        </span>
                      </td>

                      <td className="px-6 py-4 align-middle">
                        {getStatusBadge(doc.status)}
                      </td>

                      <td className="px-6 py-4 align-middle text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="relative inline-block text-left">
                          <button
                            id={`btn-menu-action-${doc.id}`}
                            onClick={() => setActiveMenuId(activeMenuId === doc.id ? null : doc.id)}
                            className="p-1.5 hover:bg-slate-100 text-slate-500 rounded-lg"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          <AnimatePresence>
                            {activeMenuId === doc.id && (
                              <>
                                <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)} />
                                <motion.div
                                  initial={{ opacity: 0, scale: 0.95 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.95 }}
                                  transition={{ duration: 0.1 }}
                                  className="absolute right-0 mt-1 w-44 bg-white rounded-lg shadow-xl border border-slate-200 z-20 overflow-hidden divide-y divide-slate-100"
                                >
                                  <div className="py-1">
                                    <button
                                      id={`action-detail-${doc.id}`}
                                      onClick={() => {
                                        onSelectDocument(doc);
                                        setActiveMenuId(null);
                                      }}
                                      className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 flex items-center gap-2"
                                    >
                                      <Eye className="w-3.5 h-3.5 text-slate-400" />
                                      <span>Lihat Detail</span>
                                    </button>
                                  </div>
                                  <div className="py-1 text-left">
                                    <div className="px-4 py-1 text-[10px] text-slate-450 uppercase font-bold">Ubah Status</div>
                                    <button
                                      id={`action-status-valid-${doc.id}`}
                                      onClick={() => {
                                        onUpdateStatus(doc.id, 'Valid');
                                        setActiveMenuId(null);
                                      }}
                                      className="w-full text-left px-6 py-1.5 text-xs text-emerald-700 hover:bg-emerald-50 flex items-center gap-1.5"
                                    >
                                      <CheckCircle className="w-3 h-3 text-emerald-500" />
                                      <span>Valid</span>
                                    </button>
                                    <button
                                      id={`action-status-review-${doc.id}`}
                                      onClick={() => {
                                        onUpdateStatus(doc.id, 'Review');
                                        setActiveMenuId(null);
                                      }}
                                      className="w-full text-left px-6 py-1.5 text-xs text-amber-700 hover:bg-amber-50 flex items-center gap-1.5"
                                    >
                                      <Clock className="w-3 h-3 text-amber-500" />
                                      <span>Review</span>
                                    </button>
                                    <button
                                      id={`action-status-kadaluarsa-${doc.id}`}
                                      onClick={() => {
                                        onUpdateStatus(doc.id, 'Kadaluarsa');
                                        setActiveMenuId(null);
                                      }}
                                      className="w-full text-left px-6 py-1.5 text-xs text-rose-700 hover:bg-rose-50 flex items-center gap-1.5"
                                    >
                                      <AlertCircle className="w-3 h-3 text-rose-500" />
                                      <span>Kadaluarsa</span>
                                    </button>
                                  </div>
                                  <div className="py-1">
                                    <button
                                      id={`action-delete-${doc.id}`}
                                      onClick={() => {
                                        onDeleteDocument(doc.id);
                                        setActiveMenuId(null);
                                      }}
                                      className="w-full text-left px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                      <span>Hapus Berkas</span>
                                    </button>
                                  </div>
                                </motion.div>
                              </>
                            )}
                          </AnimatePresence>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Touch-Friendly Card View */}
            <div className="block md:hidden divide-y divide-slate-100">
              {documents.map((doc) => (
                <div 
                  key={doc.id}
                  onClick={() => onSelectDocument(doc)}
                  className="p-4 active:bg-slate-50 transition-colors flex flex-col gap-3 relative cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    {getFileIcon(doc.kategori)}
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-[11px] font-extrabold text-slate-500">
                        {doc.nomorSurat}
                      </p>
                      <h4 className="text-sm font-bold text-slate-800 break-words mt-0.5">
                        {doc.judul}
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-1 font-sans">
                        Tanggal: {new Date(doc.tanggal).toLocaleDateString('id-ID')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-1">
                    <div className="flex gap-2">
                      <span className={`text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded ${getCategoryBadgeClass(doc.kategori)}`}>
                        {doc.kategori}
                      </span>
                      {getStatusBadge(doc.status)}
                    </div>
                    
                    {/* Tiny inline touch controls */}
                    <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => onSelectDocument(doc)}
                        className="text-xs font-bold text-bumn-blue bg-blue-50 py-1.5 px-3 rounded"
                      >
                        Detail
                      </button>
                      <button
                        onClick={() => onDeleteDocument(doc.id)}
                        className="text-rose-600 hover:bg-rose-50 p-2 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

    </div>
  );
}
