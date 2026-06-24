'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FileUp, CheckCircle, Printer, Search, ArrowUpRight, History } from 'lucide-react';
import { Activity } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface RecentActivitiesProps {
  activities: Activity[];
  onClearHistory?: () => void;
}

export default function RecentActivities({ activities, onClearHistory }: RecentActivitiesProps) {
  
  const getActivityIcon = (type: Activity['type']) => {
    switch (type) {
      case 'upload':
        return (
          <div className="w-8 h-8 rounded-full bg-bumn-blue flex items-center justify-center text-white ring-4 ring-white shrink-0 shadow-sm">
            <FileUp className="w-4 h-4" />
          </div>
        );
      case 'validate':
        return (
          <div className="w-8 h-8 rounded-full bg-ptpn-green flex items-center justify-center text-white ring-4 ring-white shrink-0 shadow-sm">
            <CheckCircle className="w-4 h-4" />
          </div>
        );
      case 'print':
        return (
          <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white ring-4 ring-white shrink-0 shadow-sm">
            <Printer className="w-4 h-4" />
          </div>
        );
      case 'search':
        return (
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-white ring-4 ring-white shrink-0 shadow-sm">
            <Search className="w-4 h-4" />
          </div>
        );
      default:
        return (
          <div className="w-8 h-8 rounded-full bg-slate-400 flex items-center justify-center text-white ring-4 ring-white shrink-0 shadow-sm">
            <History className="w-4 h-4" />
          </div>
        );
    }
  };

  return (
    <div className="bg-white border border-surface-border rounded-xl overflow-hidden shadow-sm flex flex-col h-full text-left">
      {/* Title bar */}
      <div className="px-6 py-5 border-b border-surface-border bg-slate-50/50 flex justify-between items-center shrink-0">
        <h3 className="font-display font-extrabold text-sm text-slate-800 tracking-tight flex items-center gap-2">
          <History className="w-4 h-4 text-bumn-blue" />
          Aktivitas Terbaru
        </h3>
        {onClearHistory && activities.length > 0 && (
          <button
            onClick={onClearHistory}
            className="text-[10px] font-bold text-slate-400 hover:text-rose-600 uppercase font-mono tracking-wider transition-colors"
          >
            Bersihkan
          </button>
        )}
      </div>

      {/* Vertical Timeline container */}
      <div className="p-6 relative flex-1 overflow-y-auto space-y-6">
        
        {/* Absolute Timeline vertical tracking line */}
        {activities.length > 1 && (
          <div className="absolute left-[39px] top-8 bottom-8 w-[1.5px] bg-slate-100 pointer-events-none" />
        )}

        {activities.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <History className="w-8 h-8 mx-auto text-slate-300 stroke-1 mb-2" />
            <p className="text-xs font-medium">Belum ada riwayat aktivitas kearsipan hari ini.</p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {activities.map((act) => (
              <motion.div
                key={act.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="flex gap-4 relative z-10 group"
              >
                {getActivityIcon(act.type)}
                <div className="flex-1 min-w-0 pt-0.5">
                  <div className="flex justify-between items-start gap-2">
                    <p className="text-xs font-extrabold text-slate-800 tracking-tight font-display">
                      {act.title}
                    </p>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider font-mono shrink-0">
                      {act.timeAgo}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-normal select-all">
                    {act.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Full activity log button */}
      <div className="p-4 bg-slate-50 border-t border-slate-100 shrink-0 text-center">
        <span className="text-[11px] font-bold text-slate-500 hover:text-bumn-blue transition-colors flex items-center justify-center gap-1 cursor-default">
          Riwayat Terverifikasi Keamanan BUMN
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </div>
  );
}
