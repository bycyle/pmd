'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { 
  LayoutDashboard, 
  Inbox, 
  Send, 
  Scale, 
  Search, 
  BarChart2, 
  LogOut, 
  Menu, 
  X, 
  PlusCircle, 
  HelpCircle,
  FileText
} from 'lucide-react';
import { ActiveTab } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onLogout: () => void;
  onOpenNewLetter: () => void;
  connected?: boolean;
}

export default function Sidebar({ activeTab, setActiveTab, onLogout, onOpenNewLetter, connected = false }: SidebarProps) {
  const [isOpenMobile, setIsOpenMobile] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'surat_masuk', label: 'Surat Masuk', icon: Inbox },
    { id: 'surat_keluar', label: 'Surat Keluar', icon: Send },
    { id: 'dokumen_hukum', label: 'Dokumen Hukum', icon: Scale },
    { id: 'pencarian', label: 'Pencarian', icon: Search },
    { id: 'laporan', label: 'Laporan Mandiri', icon: BarChart2 },
  ] as const;

  const handleTabClick = (tabId: ActiveTab) => {
    setActiveTab(tabId);
    setIsOpenMobile(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-surface-border text-slate-800">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-bumn-blue rounded flex items-center justify-center text-white font-black text-xl tracking-wider">
            S
          </div>
          <div>
            <h1 className="font-display font-extrabold text-lg text-bumn-blue tracking-tight leading-tight">
              SIPEDAS
            </h1>
            <p className="text-xs uppercase font-semibold text-slate-400 tracking-wider">
              Admin Sekretariat
            </p>
          </div>
        </div>
        <div className="mt-2 text-[10px] text-ptpn-green font-bold bg-emerald-50 px-2 py-0.5 rounded-full inline-block">
          PTPN IV REGIONAL 1
        </div>
      </div>

      {/* Primary Navigation */}
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        <div className="px-3 mb-2 text-[11px] uppercase text-slate-400 font-bold tracking-wider">
          Navigasi Utama
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              id={`nav-${item.id}`}
              key={item.id}
              onClick={() => handleTabClick(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all group ${
                isActive 
                  ? 'bg-surface-sidebar-active text-on-sidebar-active font-semibold shadow-sm' 
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-105 ${isActive ? 'text-on-sidebar-active' : 'text-slate-400 group-hover:text-slate-600'}`} />
              <span>{item.label}</span>
              {isActive && (
                <motion.div 
                  layoutId="activeIndicator"
                  className="ml-auto w-1.5 h-1.5 rounded-full bg-on-sidebar-active"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          );
        })}

        {/* Floating Quick Action Inside Sidebar */}
        <div className="pt-4 mt-4 border-t border-slate-100">
          <button
            id="sidebar-btn-new-letter"
            onClick={onOpenNewLetter}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-bumn-blue hover:bg-[#004787] text-white text-xs font-bold rounded-lg transition-colors shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Surat Baru</span>
          </button>
        </div>
      </nav>

      {/* Sidebar Footer with Logout & Workspace Context */}
      <div className="p-4 border-t border-slate-100 bg-slate-50">
        <div className="flex items-center gap-2 mb-3 bg-white p-2 rounded border border-slate-200">
          <div className={`w-2 h-2 rounded-full animate-pulse ${connected ? 'bg-emerald-500' : 'bg-rose-500'}`} />
          <span className="text-[10px] text-slate-600 font-medium font-mono">
            {connected ? 'SUPABASE: CONNECTED' : 'SUPABASE: DISCONNECTED'}
          </span>
        </div>

        <button
          id="btn-logout-sidebar"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-rose-50 hover:text-rose-600 rounded-lg text-sm font-medium transition-all"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Keluar Sesi</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar Structure */}
      <aside className="hidden lg:block fixed left-0 top-0 bottom-0 w-64 h-screen z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Top Navigation Bar Toggle */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-100 flex items-center justify-between px-4 z-40">
        <div className="flex items-center gap-3">
          <button
            id="mobile-menu-toggle"
            onClick={() => setIsOpenMobile(true)}
            className="p-2 -ml-2 text-slate-700 hover:bg-slate-10 w-10 h-10 rounded-full flex items-center justify-center focus:outline-none"
          >
            <Menu className="w-6 h-6" />
          </button>
          <span className="font-display font-extrabold text-sm text-bumn-blue tracking-tight">
            SIPEDAS PTPN IV
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="mobile-quick-add"
            onClick={onOpenNewLetter}
            className="p-2 text-bumn-blue hover:bg-slate-100 rounded-full"
          >
            <PlusCircle className="w-5 h-5" />
          </button>
          <div className="w-8 h-8 rounded-full overflow-hidden border border-slate-200">
            <img 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDrGdni7pj132xvkCyFDo1bqUml93kyNoihGs4tjNmy9q6swF0iCXczZDfxuEask-mxzA3iMpY6MPxWe3Qs6LtKHl94D1PXbVN_HSJYL_fm8httKMgA8xvIfbIj0seq_lnfJm9jOZOkdWQcSfJJwjIQuVqeg9w1ZoAjumS5HkEWYTXiOfXdmAzqUptsUbbnrABC_wSiH-FtXmplcoAld5jbM17u7VoEua59vA5LajBonzI7HvH22iV2hm2ogQpTKxagKIi4LhmHlWmc" 
              alt="Avatar"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </div>

      {/* Hamburger Sliding Drawer Panel */}
      <AnimatePresence>
        {isOpenMobile && (
          <>
            {/* Dark Overlay back-drops */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpenMobile(false)}
              className="lg:hidden fixed inset-0 bg-black z-40"
            />

            {/* Slide-out Menu Panel container */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
              className="lg:hidden fixed top-0 bottom-0 left-0 w-72 h-screen bg-white shadow-2xl z-50 flex flex-col"
            >
              {/* Close Button Inside Menu */}
              <div className="absolute top-4 right-4 z-50">
                <button
                  id="mobile-menu-close"
                  onClick={() => setIsOpenMobile(false)}
                  className="p-2 text-slate-500 hover:text-slate-800 bg-slate-100 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Sidebar Content Wrapper */}
              <div className="h-full pt-2">
                {sidebarContent}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
