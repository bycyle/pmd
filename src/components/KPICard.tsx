'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Inbox, Send, Scale, TrendingUp, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface MetricData {
  title: string;
  value: string | number;
  trend?: string;
  trendText?: string;
  isStable?: boolean;
  isProgressBar?: boolean;
  changeValue?: number;
  textColor?: string;
}

interface KPICardProps {
  type: 'incoming' | 'outgoing' | 'legal' | 'efficiency';
  value: number | string;
}

export default function KPICard({ type, value }: KPICardProps) {
  
  if (type === 'incoming') {
    return (
      <motion.div
        whileHover={{ y: -4, transition: { duration: 0.15 } }}
        className="bg-white border border-surface-border p-6 rounded-xl hover:shadow-md transition-all duration-300 relative overflow-hidden group text-left"
      >
        <div className="absolute right-0 top-0 w-24 h-24 bg-blue-50/50 rounded-bl-full pointer-events-none transition-transform group-hover:scale-110" />
        <div className="flex justify-between items-start mb-4 relative z-10">
          <div className="w-11 h-11 bg-blue-50 rounded-lg flex items-center justify-center text-bumn-blue">
            <Inbox className="w-5 h-5" />
          </div>
          <span className="text-emerald-700 font-extrabold text-[11px] bg-emerald-50 px-2.5 py-1 rounded-full flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            +12%
          </span>
        </div>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-tight font-display">
          Total Surat Masuk
        </p>
        <h3 className="text-3xl font-display font-extrabold text-slate-800 mt-1">
          {Number(value).toLocaleString('id-ID')}
        </h3>
        <p className="text-[11px] text-slate-400 mt-2">Diterima bulan ini</p>
      </motion.div>
    );
  }

  if (type === 'outgoing') {
    return (
      <motion.div
        whileHover={{ y: -4, transition: { duration: 0.15 } }}
        className="bg-white border border-surface-border p-6 rounded-xl hover:shadow-md transition-all duration-300 relative overflow-hidden group text-left"
      >
        <div className="absolute right-0 top-0 w-24 h-24 bg-emerald-50/50 rounded-bl-full pointer-events-none transition-transform group-hover:scale-110" />
        <div className="flex justify-between items-start mb-4 relative z-10">
          <div className="w-11 h-11 bg-emerald-50 rounded-lg flex items-center justify-center text-ptpn-green">
            <Send className="w-5 h-5" />
          </div>
          <span className="text-emerald-700 font-extrabold text-[11px] bg-emerald-50 px-2.5 py-1 rounded-full flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            +5%
          </span>
        </div>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-tight font-display">
          Total Surat Keluar
        </p>
        <h3 className="text-3xl font-display font-extrabold text-slate-800 mt-1">
          {Number(value).toLocaleString('id-ID')}
        </h3>
        <p className="text-[11px] text-slate-400 mt-2">Terkirim bulan ini</p>
      </motion.div>
    );
  }

  if (type === 'legal') {
    return (
      <motion.div
        whileHover={{ y: -4, transition: { duration: 0.15 } }}
        className="bg-white border border-surface-border p-6 rounded-xl hover:shadow-md transition-all duration-300 relative overflow-hidden group text-left"
      >
        <div className="absolute right-0 top-0 w-24 h-24 bg-amber-50/50 rounded-bl-full pointer-events-none transition-transform group-hover:scale-110" />
        <div className="flex justify-between items-start mb-4 relative z-10">
          <div className="w-11 h-11 bg-amber-50 rounded-lg flex items-center justify-center text-amber-700">
            <Scale className="w-5 h-5" />
          </div>
          <span className="text-slate-500 font-extrabold text-[11px] bg-slate-100 px-2.5 py-1 rounded-full">
            Stabil
          </span>
        </div>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-tight font-display">
          Dokumen Hukum
        </p>
        <h3 className="text-3xl font-display font-extrabold text-slate-800 mt-1">
          {Number(value).toLocaleString('id-ID')}
        </h3>
        <p className="text-[11px] text-slate-400 mt-2">Aktif dalam arsip</p>
      </motion.div>
    );
  }

  // Efficiency Card (Interactive background block)
  const percentVal = typeof value === 'number' ? value : 94.2;
  return (
    <motion.div
      whileHover={{ y: -4, transition: { duration: 0.15 } }}
      className="bg-bumn-blue p-6 rounded-xl shadow-lg relative overflow-hidden group text-left"
    >
      <div className="absolute right-[-10px] top-[-10px] w-32 h-32 bg-blue-700/40 rounded-full blur-xl pointer-events-none" />
      <div className="relative z-10 text-white flex flex-col h-full justify-between">
        <div>
          <div className="flex justify-between items-center mb-3">
            <p className="text-blue-200 text-xs font-bold uppercase tracking-tight font-display">
              Efisiensi Proses
            </p>
            <Sparkles className="w-4.5 h-4.5 text-surface-sidebar-active animate-pulse" />
          </div>
          <h3 className="text-3xl font-display font-extrabold mt-1 text-white">
            {percentVal}%
          </h3>
        </div>
        
        <div>
          {/* Animated line progress indicator */}
          <div className="w-full bg-white/20 h-1.5 rounded-full mt-4 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percentVal}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="bg-surface-sidebar-active h-full rounded-full"
            />
          </div>
          <p className="text-[11px] text-blue-150 mt-3 font-medium">
            Peningkatan 2.4% dari kuartal Q3
          </p>
        </div>
      </div>
    </motion.div>
  );
}
