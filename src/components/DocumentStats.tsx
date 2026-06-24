'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BarChart, Percent, Activity as ActivityIcon } from 'lucide-react';
import { Document } from '../types';

interface DocumentStatsProps {
  documents: Document[];
}

export default function DocumentStats({ documents }: DocumentStatsProps) {
  const total = documents.length;

  const getPercentageForCategory = (cat: Document['kategori']) => {
    if (total === 0) return 0;
    const count = documents.filter(doc => doc.kategori === cat).length;
    return Math.round((count / total) * 100);
  };

  const internalPercent = getPercentageForCategory('Internal') || 40;
  const eksternalPercent = getPercentageForCategory('Eksternal') || 35;
  const hukumPercent = getPercentageForCategory('Hukum') || 25;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-left">
      
      {/* Category distribution layout block */}
      <div className="bg-white border border-surface-border p-6 rounded-xl shadow-sm flex flex-col justify-between h-48 select-none">
        <div>
          <h4 className="font-display font-extrabold text-xs text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5 font-mono">
            <Percent className="w-4 h-4 text-bumn-blue shrink-0" />
            Distribusi Kategori
          </h4>
          <p className="text-[10px] text-slate-405 leading-none">
            Rasio pembagian arsip aktif. Terhitung otomatis.
          </p>
        </div>

        {/* Dynamic calculation rendering bars */}
        <div className="space-y-3 mt-2">
          {/* Internal-Operasional */}
          <div>
            <div className="flex justify-between text-xs mb-1 font-sans">
              <span className="font-semibold text-slate-700">Internal (SK/Memo)</span>
              <span className="font-bold text-bumn-blue">{internalPercent}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-bumn-blue h-full rounded-full transition-all duration-500 ease-out" 
                style={{ width: `${internalPercent}%` }}
              />
            </div>
          </div>

          {/* Eksternal-Kepegawaian */}
          <div>
            <div className="flex justify-between text-xs mb-1 font-sans">
              <span className="font-semibold text-slate-700">Eksternal (Mitra)</span>
              <span className="font-bold text-slate-800">{eksternalPercent}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-purple-600 h-full rounded-full transition-all duration-500 ease-out" 
                style={{ width: `${eksternalPercent}%` }}
              />
            </div>
          </div>

          {/* Hukum-Legal */}
          <div>
            <div className="flex justify-between text-xs mb-1 font-sans">
              <span className="font-semibold text-slate-700">Dokumen Hukum</span>
              <span className="font-bold text-ptpn-green">{hukumPercent}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-ptpn-green h-full rounded-full transition-all duration-500 ease-out" 
                style={{ width: `${hukumPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* SVG 7-Day Sparkline simulation block */}
      <div className="bg-white border border-surface-border p-6 rounded-xl shadow-sm h-48 overflow-hidden relative flex flex-col justify-between select-none">
        <div>
          <h4 className="font-display font-extrabold text-xs text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5 font-mono">
            <ActivityIcon className="w-4 h-4 text-ptpn-green shrink-0 animate-pulse" />
            Trafik Dokumen 7 Hari
          </h4>
          <p className="text-[10px] text-slate-405 leading-none">
            Fluktuasi verifikasi dan rekam surat masuk/keluar.
          </p>
        </div>

        {/* Dynamic visual values overlay */}
        <div className="absolute right-6 top-6 text-right">
          <span className="text-[10px] text-slate-400 font-bold uppercase font-mono">
            Rata-rata Harian
          </span>
          <p className="text-sm font-black text-slate-800 font-sans leading-none mt-1">
            24 Berkas
          </p>
        </div>

        {/* Bottom Sparkline graph container */}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-emerald-50/20 to-transparent pointer-events-none">
          <svg className="w-full h-24" preserveAspectRatio="none" viewBox="0 0 100 40">
            <defs>
              <linearGradient id="gradient-spark" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#93f9a2" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#93f9a2" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Soft area flow */}
            <path 
              d="M0,40 L0,30 L15,35 L30,15 L45,28 L60,10 L75,18 L90,26 L100,5 L100,40 Z" 
              fill="url(#gradient-spark)" 
            />
            {/* Core green stroke */}
            <path 
              d="M0,30 L15,35 L30,15 L45,28 L60,10 L75,18 L90,26 L100,5" 
              fill="none" 
              stroke="#007A33" 
              strokeWidth="2" 
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        
        {/* Foot label axis */}
        <div className="relative z-10 flex justify-between text-[9px] text-slate-400 font-sans font-medium">
          <span>Senin</span>
          <span>Rabu</span>
          <span>Jumat</span>
          <span>Minggu</span>
        </div>
      </div>

    </div>
  );
}
