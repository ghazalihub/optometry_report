import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Calendar,
  Settings,
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  Archive,
  Search,
  Bell,
  Menu,
  X,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../utils/cn';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { db } from '../db/db';

const NavItem = ({ to, icon: Icon, label, collapsed, active }) => (
  <Link
    to={to}
    className={cn(
      "flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all relative group",
      active
        ? "bg-primary text-white shadow-lg shadow-primary/25"
        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
    )}
  >
    <Icon className={cn("w-5 h-5 shrink-0 transition-transform group-hover:scale-110", active && "scale-110")} />
    {!collapsed && (
      <span className="font-bold text-sm tracking-tight">{label}</span>
    )}
    {collapsed && (
      <div className="absolute left-16 bg-slate-900 text-white text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity uppercase tracking-widest">
        {label}
      </div>
    )}
    {active && (
      <motion.div
        layoutId="activeNav"
        className="absolute -right-1 top-3 bottom-3 w-1 bg-white rounded-l-full"
      />
    )}
  </Link>
);

export const Layout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [clinicSettings, setClinicSettings] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard', shortcut: 'Alt + D' },
    { to: '/patients', icon: Users, label: 'Patients', shortcut: 'Alt + P' },
    { to: '/prescriptions', icon: Archive, label: 'Archive', shortcut: 'Alt + R' },
    { to: '/appointments', icon: Calendar, label: 'Appointments', shortcut: 'Alt + A' },
    { to: '/settings', icon: Settings, label: 'Settings', shortcut: 'Alt + S' },
  ];

  useEffect(() => {
    const fetchSettings = async () => {
      const settings = await db.settings.get('clinic_profile');
      setClinicSettings(settings);
    };
    fetchSettings();
  }, [location.pathname]); // Refresh on navigation just in case

  useKeyboardShortcuts([
    { key: 'd', alt: true, action: () => navigate('/') },
    { key: 'p', alt: true, action: () => navigate('/patients') },
    { key: 'r', alt: true, action: () => navigate('/prescriptions') },
    { key: 'a', alt: true, action: () => navigate('/appointments') },
    { key: 's', alt: true, action: () => navigate('/settings') },
    { key: 'n', alt: true, action: () => navigate('/patients?new=true') },
  ]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-inter">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden md:flex flex-col border-r border-slate-200 bg-white transition-all duration-500 ease-in-out sticky top-0 h-screen z-30",
          collapsed ? "w-24" : "w-72"
        )}
      >
        <div className="p-6 flex items-center justify-between">
          {!collapsed && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 ring-4 ring-primary/5">
                <ShieldCheck className="text-white w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="font-black text-xl tracking-tighter text-slate-900">ELITE<span className="text-primary">VISION</span></span>
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] -mt-1">Optometry OS</span>
              </div>
            </div>
          )}
          {collapsed && (
            <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-primary/20">
              <ShieldCheck className="text-white w-6 h-6" />
            </div>
          )}
        </div>

        <nav className="flex-1 px-4 py-8 space-y-2">
          {navItems.map((item) => (
            <NavItem
              key={item.to}
              {...item}
              collapsed={collapsed}
              active={location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to))}
            />
          ))}
        </nav>

        <div className="p-4">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 text-slate-500 transition-all border border-slate-100 group"
          >
            {collapsed ? <ChevronRight className="w-5 h-5 group-hover:scale-125 transition-transform" /> : <ChevronLeft className="w-5 h-5 group-hover:scale-125 transition-transform" />}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 md:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              className="fixed left-0 top-0 bottom-0 w-[280px] bg-white z-50 p-6 flex flex-col md:hidden shadow-2xl"
            >
              <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center">
                    <ShieldCheck className="text-white w-6 h-6" />
                  </div>
                  <span className="font-black text-xl tracking-tighter text-slate-900">ELITE<span className="text-primary">VISION</span></span>
                </div>
                <button onClick={() => setMobileMenuOpen(false)} className="p-2 text-slate-400">
                  <X size={24} />
                </button>
              </div>
              <nav className="flex-1 space-y-2">
                {navItems.map((item) => (
                  <NavItem
                    key={item.to}
                    {...item}
                    active={location.pathname === item.to}
                  />
                ))}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 md:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2.5 rounded-xl bg-slate-50 text-slate-600 md:hidden hover:bg-slate-100"
            >
              <Menu size={20} />
            </button>
            <div className="relative hidden sm:block">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Global search (Ctrl + K)"
                className="pl-11 pr-6 py-2.5 bg-slate-50 border-none rounded-xl text-sm font-medium w-64 md:w-80 focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <button className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/5 text-primary text-xs font-black uppercase tracking-widest hover:bg-primary/10 transition-colors">
              <Zap size={14} fill="currentColor" /> Pro Plan
            </button>
            <div className="w-px h-6 bg-slate-200 mx-2 hidden sm:block"></div>
            <button className="p-2.5 rounded-xl text-slate-400 hover:bg-slate-50 hover:text-primary transition-all relative">
              <Bell size={20} />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="flex items-center gap-3 ml-2 pl-2 border-l border-slate-100">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-black text-slate-900 leading-none">{clinicSettings?.doctorName || 'Dr. Smith, OD'}</p>
                <p className="text-[10px] font-bold text-primary mt-1 uppercase tracking-tighter">Chief Optometrist</p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-slate-100 border-2 border-white shadow-sm overflow-hidden group cursor-pointer">
                <img
                  src={clinicSettings?.doctorPhoto || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"}
                  alt="Avatar"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                />
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 md:p-8 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
};
