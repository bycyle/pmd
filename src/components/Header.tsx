'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Search as SearchIcon, Bell, HelpCircle, ChevronDown, Check, Info, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HeaderProps {
  searchText: string;
  setSearchText: (text: string) => void;
  filteredCount: number;
}

export default function Header({ searchText, setSearchText, filteredCount }: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  // Seed sample real-time notifications
  const notifications = [
    { id: 1, title: 'Disetujui', desc: 'SK-DIR/042 tentang Anggaran disetujui Direksi.', time: '10 mnt lalu', unread: true },
    { id: 2, title: 'Menunggu Review', desc: 'Sewa Lahan Afdeling V meminta peninjauan ulang.', time: '2 jam lalu', unread: true },
    { id: 3, title: 'Sistem Terupdate', desc: 'SIPEDAS diperbarui ke versi v2.4 (Standar BUMN).', time: '1 hari lalu', unread: false }
  ];

  return (
    <header className="sticky top-0 lg:top-0 h-16 bg-white border-b border-surface-border flex justify-between items-center px-6 z-20">
      
      {/* Live Search Engine Input */}
      <div className="flex-1 max-w-md mr-4">
        <div className="relative">
          <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
          <input
            id="top-bar-search-input"
            type="text"
            className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border-none rounded-full pl-11 pr-24 py-2 text-sm text-slate-800 placeholder:text-slate-450 focus:outline-none focus:ring-2 focus:ring-bumn-blue/20 transition-all font-sans"
            placeholder="Cari dokumen, nomor, pengirim..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          {searchText && (
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 bg-slate-100 text-[10px] font-bold text-slate-500 py-1 px-2.5 rounded-full">
              {filteredCount} hasil
            </span>
          )}
        </div>
      </div>

      {/* Navigation Tools Row */}
      <div className="flex items-center gap-4">
        
        {/* Help button popover */}
        <div className="relative">
          <button
            id="btn-help-header"
            onClick={() => {
              setShowHelp(!showHelp);
              setShowNotifications(false);
              setShowProfile(false);
            }}
            className="p-2 hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors rounded-full"
            title="Bantuan Pengarsipan"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
          
          <AnimatePresence>
            {showHelp && (
              <>
                <div className="fixed inset-0" onClick={() => setShowHelp(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 p-4 z-30"
                >
                  <h4 className="font-display font-bold text-sm text-slate-800 mb-2 flex items-center gap-2">
                    <Info className="w-4 h-4 text-bumn-blue" />
                    Panduan Pencarian
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-600">
                    <li>• Gunakan <code className="bg-slate-100 px-1 py-0.5 rounded font-mono font-bold">SK-DIR</code> untuk memfilter Surat Keputusan Direksi.</li>
                    <li>• Gunakan <code className="bg-slate-100 px-1 py-0.5 rounded font-mono font-bold">HUK</code> untuk memfilter berkas bertipe hukum.</li>
                    <li>• Klik tombol <strong className="text-bumn-blue">"Surat Baru"</strong> untuk mensimulasikan penambahan berkas baru ke tabel.</li>
                  </ul>
                  <div className="mt-3 pt-2.5 border-t border-slate-150 flex justify-end">
                    <button 
                      className="text-[11px] font-bold text-bumn-blue hover:underline"
                      onClick={() => setShowHelp(false)}
                    >
                      Paham
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Dynamic Notifications Bell */}
        <div className="relative">
          <button
            id="btn-notifications-header"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowHelp(false);
              setShowProfile(false);
            }}
            className="p-2 hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors rounded-full relative"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border border-white" />
          </button>

          <AnimatePresence>
            {showNotifications && (
              <>
                <div className="fixed inset-0" onClick={() => setShowNotifications(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 z-30 overflow-hidden"
                >
                  <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                    <span className="font-display font-extrabold text-sm text-slate-800">Notifikasi Masuk</span>
                    <span className="text-[10px] font-bold text-bumn-blue bg-blue-100 px-2 py-0.5 rounded-full">2 Baru</span>
                  </div>
                  <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                    {notifications.map((notif) => (
                      <div key={notif.id} className="p-4 hover:bg-slate-50 transition-colors text-left flex gap-3 items-start">
                        <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${notif.unread ? 'bg-bumn-blue' : 'bg-slate-300'}`} />
                        <div>
                          <p className="text-xs font-bold text-slate-800">{notif.title}</p>
                          <p className="text-xs text-slate-600 mt-0.5">{notif.desc}</p>
                          <span className="text-[9px] text-slate-400 block mt-1 uppercase font-semibold">{notif.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Divider */}
        <div className="h-8 w-px bg-slate-200 hidden sm:block" />

        {/* User Identity / Profile Dropdown Card */}
        <div className="relative">
          <button
            id="btn-user-profile-header"
            onClick={() => {
              setShowProfile(!showProfile);
              setShowHelp(false);
              setShowNotifications(false);
            }}
            className="flex items-center gap-3 p-1.5 hover:bg-slate-50 rounded-lg group transition-colors text-left focus:outline-none"
          >
            <div className="text-right hidden md:block">
              <p className="font-display font-extrabold text-sm text-slate-800 tracking-tight leading-none">
                Admin Utama
              </p>
              <p className="text-[9px] uppercase tracking-wider text-slate-400 font-bold mt-1">
                PTPN IV REGIONAL 1
              </p>
            </div>
            <div className="w-9 h-9 rounded-full border-2 border-surface-sidebar-active p-0.5 shrink-0 overflow-hidden relative">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDrGdni7pj132xvkCyFDo1bqUml93kyNoihGs4tjNmy9q6swF0iCXczZDfxuEask-mxzA3iMpY6MPxWe3Qs6LtKHl94D1PXbVN_HSJYL_fm8httKMgA8xvIfbIj0seq_lnfJm9jOZOkdWQcSfJJwjIQuVqeg9w1ZoAjumS5HkEWYTXiOfXdmAzqUptsUbbnrABC_wSiH-FtXmplcoAld5jbM17u7VoEua59vA5LajBonzI7HvH22iV2hm2ogQpTKxagKIi4LhmHlWmc"
                alt="Admin Photo profile"
                className="w-full h-full rounded-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 transition-colors" />
          </button>

          <AnimatePresence>
            {showProfile && (
              <>
                <div className="fixed inset-0" onClick={() => setShowProfile(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 p-4 z-30"
                >
                  <div className="flex gap-3 pb-3 border-b border-slate-100">
                    <div className="w-10 h-10 rounded-full border border-slate-200 overflow-hidden shrink-0">
                      <img
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuDrGdni7pj132xvkCyFDo1bqUml93kyNoihGs4tjNmy9q6swF0iCXczZDfxuEask-mxzA3iMpY6MPxWe3Qs6LtKHl94D1PXbVN_HSJYL_fm8httKMgA8xvIfbIj0seq_lnfJm9jOZOkdWQcSfJJwjIQuVqeg9w1ZoAjumS5HkEWYTXiOfXdmAzqUptsUbbnrABC_wSiH-FtXmplcoAld5jbM17u7VoEua59vA5LajBonzI7HvH22iV2hm2ogQpTKxagKIi4LhmHlWmc"
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="font-display font-extrabold text-sm text-slate-800">Admin Utama</h4>
                      <p className="text-[11px] text-slate-500 select-all font-medium break-all">
                        idhamtiofandyhsb@gmail.com
                      </p>
                    </div>
                  </div>
                  <div className="pt-2 text-center text-[10px] text-slate-400 font-mono">
                    ID Sesi: AID-925370310297
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

      </div>
    </header>
  );
}
