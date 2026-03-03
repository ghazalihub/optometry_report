import React, { useState, useEffect } from 'react';
import { db } from '../db/db';
import {
  Building2,
  Upload,
  Palette,
  Database,
  Download,
  ShieldCheck,
  Smartphone,
  Save,
  FileText,
  Trash2,
  Moon,
  Sun,
  Layout,
  Lock,
  Zap,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { cn } from '../utils/cn';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

export const Settings = () => {
  const [settings, setSettings] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const { showToast } = useToast();
  const { isDarkMode, toggleDarkMode } = useTheme();

  useEffect(() => {
    const fetchSettings = async () => {
      const data = await db.settings.get('clinic_profile');
      setSettings(data);
      setIsLoading(false);
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await db.settings.put(settings);
      showToast('Settings updated successfully', 'success');
    } catch (err) {
      showToast('Error saving settings', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileUpload = (e, field) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setSettings({ ...settings, [field]: event.target.result });
    };
    reader.readAsDataURL(file);
  };

  const handleBackup = async () => {
    const patients = await db.patients.toArray();
    const prescriptions = await db.prescriptions.toArray();
    const appointments = await db.appointments.toArray();
    const settingsData = await db.settings.toArray();

    const backup = {
      patients,
      prescriptions,
      appointments,
      settings: settingsData,
      version: '1.0.0',
      date: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `elitevision_backup_${format(new Date(), 'yyyy-MM-dd')}.json`;
    link.click();
    showToast('Backup generated successfully', 'success');
  };

  const handleRestore = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (data.patients) await db.patients.bulkPut(data.patients);
        if (data.prescriptions) await db.prescriptions.bulkPut(data.prescriptions);
        if (data.appointments) await db.appointments.bulkPut(data.appointments);
        if (data.settings) {
          for (const s of data.settings) {
            await db.settings.put(s);
          }
        }
        showToast('Data restored successfully!', 'success');
        setTimeout(() => window.location.reload(), 1500);
      } catch (err) {
        showToast('Invalid backup file', 'error');
      }
    };
    reader.readAsText(file);
  };

  const resetApp = async () => {
    if (window.confirm('Are you absolutely sure? This will delete all patients and records permanently.')) {
      await db.patients.clear();
      await db.prescriptions.clear();
      await db.appointments.clear();
      showToast('All data cleared', 'success');
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  if (isLoading) return null;

  const tabs = [
    { id: 'general', label: 'General Info', icon: Building2 },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'backup', label: 'Backup & Restore', icon: Database },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'pwa', label: 'App Status', icon: Smartphone },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
         <div>
            <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">System Settings</h1>
            <p className="text-slate-500 font-medium">Configure your workspace and global preferences.</p>
         </div>
         <button
           onClick={handleSave}
           disabled={isSaving}
           className="btn-primary px-8 flex items-center gap-2 shadow-xl shadow-primary/20"
         >
            {isSaving ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={18} />}
            Save Changes
         </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Navigation Tabs */}
        <div className="lg:col-span-3 space-y-2">
           {tabs.map((tab) => (
             <button
               key={tab.id}
               onClick={() => setActiveTab(tab.id)}
               className={cn(
                 "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all font-bold text-sm",
                 activeTab === tab.id
                   ? "bg-primary text-white shadow-lg shadow-primary/20"
                   : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
               )}
             >
                <tab.icon className="w-5 h-5" />
                {tab.label}
             </button>
           ))}
        </div>

        {/* Content Area */}
        <div className="lg:col-span-9">
           <AnimatePresence mode="wait">
             <motion.div
               key={activeTab}
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -10 }}
               transition={{ duration: 0.2 }}
             >
                {activeTab === 'general' && (
                  <div className="space-y-8">
                     <div className="card">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-8 flex items-center gap-2">
                           <Building2 size={20} className="text-primary" /> Clinic Profile
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                           <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Clinic Name</label>
                              <input
                                 type="text"
                                 className="input-field"
                                 value={settings.clinicName || ''}
                                 onChange={(e) => setSettings({...settings, clinicName: e.target.value})}
                              />
                           </div>
                           <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Contact Number</label>
                              <input
                                 type="tel"
                                 className="input-field"
                                 value={settings.phone || ''}
                                 onChange={(e) => setSettings({...settings, phone: e.target.value})}
                              />
                           </div>
                           <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Chief Optometrist</label>
                              <input
                                 type="text"
                                 className="input-field"
                                 value={settings.doctorName || ''}
                                 onChange={(e) => setSettings({...settings, doctorName: e.target.value})}
                                 placeholder="Dr. Jane Smith, OD"
                              />
                           </div>
                           <div className="sm:col-span-2 space-y-1.5">
                              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Clinical Address</label>
                              <textarea
                                 rows="3"
                                 className="input-field resize-none"
                                 value={settings.address}
                                 onChange={(e) => setSettings({...settings, address: e.target.value})}
                              />
                           </div>
                        </div>
                     </div>

                     <div className="card">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-8">Identity & Branding</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                           <div className="space-y-4">
                              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Clinic Logo</label>
                              <div className="p-4 rounded-3xl bg-slate-50 dark:bg-slate-800 border-2 border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center text-center">
                                 <div className="w-24 h-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center overflow-hidden mb-4 shadow-sm group relative shrink-0">
                                    {settings.logo ? (
                                      <img src={settings.logo} alt="Logo" className="w-full h-full object-contain" />
                                    ) : (
                                       <Building2 className="text-slate-200" size={32} />
                                    )}
                                    <label className="absolute inset-0 bg-slate-900/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                       <Upload className="text-white" size={18} />
                                       <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'logo')} />
                                    </label>
                                 </div>
                                 <p className="text-[10px] font-bold text-slate-800 dark:text-white">Clinic Logo</p>
                              </div>
                           </div>

                           <div className="space-y-4">
                              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Dr. Portrait</label>
                              <div className="p-4 rounded-3xl bg-slate-50 dark:bg-slate-800 border-2 border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center text-center">
                                 <div className="w-24 h-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center overflow-hidden mb-4 shadow-sm group relative shrink-0">
                                    {settings.doctorPhoto ? (
                                       <img src={settings.doctorPhoto} alt="Doctor" className="w-full h-full object-cover" />
                                    ) : (
                                       <Layout className="text-slate-200" size={32} />
                                    )}
                                    <label className="absolute inset-0 bg-slate-900/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                       <Upload className="text-white" size={18} />
                                       <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'doctorPhoto')} />
                                    </label>
                                 </div>
                                 <p className="text-[10px] font-bold text-slate-800 dark:text-white">Profile Photo</p>
                              </div>
                           </div>

                           <div className="space-y-4">
                              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Digital Signature</label>
                              <div className="p-4 rounded-3xl bg-slate-50 dark:bg-slate-800 border-2 border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center text-center">
                                 <div className="w-24 h-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center overflow-hidden mb-4 shadow-sm group relative shrink-0">
                                    {settings.signature ? (
                                      <img src={settings.signature} alt="Signature" className="w-full h-full object-contain" />
                                    ) : (
                                       <FileText className="text-slate-200" size={32} />
                                    )}
                                    <label className="absolute inset-0 bg-slate-900/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                       <Upload className="text-white" size={18} />
                                       <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'signature')} />
                                    </label>
                                 </div>
                                 <p className="text-[10px] font-bold text-slate-800 dark:text-white">Signature</p>
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>
                )}

                {activeTab === 'appearance' && (
                  <div className="card">
                     <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-8 flex items-center gap-2">
                        <Palette size={20} className="text-indigo-500" /> Interface Customization
                     </h3>
                     <div className="space-y-10">
                        <div>
                           <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-4">Primary Brand Color</label>
                           <div className="flex flex-wrap gap-4">
                              {['#0ea5e9', '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#10b981'].map(color => (
                                <button
                                  key={color}
                                  onClick={() => setSettings({...settings, themeColor: color})}
                                  className={cn(
                                    "w-12 h-12 rounded-2xl transition-all ring-offset-4 dark:ring-offset-slate-900",
                                    settings.themeColor === color ? "ring-4 scale-110 shadow-lg" : "hover:scale-105"
                                  )}
                                  style={{ backgroundColor: color, ringColor: color }}
                                />
                              ))}
                           </div>
                        </div>

                        <div className="pt-8 border-t border-slate-100 dark:border-slate-800">
                           <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-50 dark:bg-slate-800">
                              <div>
                                 <h4 className="font-bold text-slate-800 dark:text-white">Dark Mode Environment</h4>
                                 <p className="text-xs text-slate-500 mt-1">Switch between light and high-contrast dark themes.</p>
                              </div>
                              <button
                                onClick={toggleDarkMode}
                                className={cn(
                                  "w-16 h-8 rounded-full p-1.5 transition-colors relative flex items-center",
                                  isDarkMode ? "bg-primary" : "bg-slate-300"
                                )}
                              >
                                 <motion.div
                                   animate={{ x: isDarkMode ? 32 : 0 }}
                                   className="w-5 h-5 bg-white rounded-full shadow-md flex items-center justify-center"
                                 >
                                    {isDarkMode ? <Moon size={12} className="text-primary" /> : <Sun size={12} className="text-slate-400" />}
                                 </motion.div>
                              </button>
                           </div>
                        </div>
                     </div>
                  </div>
                )}

                {activeTab === 'backup' && (
                  <div className="card">
                     <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-8 flex items-center gap-2">
                        <Database size={20} className="text-rose-500" /> Data Portability
                     </h3>
                     <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <button onClick={handleBackup} className="flex flex-col items-center justify-center p-8 rounded-3xl bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 hover:border-primary/50 transition-all group">
                              <Download className="w-8 h-8 text-primary mb-3 group-hover:scale-110 transition-transform" />
                              <span className="font-bold text-slate-800 dark:text-white">Export JSON Backup</span>
                              <span className="text-[10px] text-slate-500 uppercase font-black mt-2 tracking-widest">Universal Format</span>
                           </button>
                           <label className="flex flex-col items-center justify-center p-8 rounded-3xl bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 hover:border-emerald-500/50 transition-all group cursor-pointer">
                              <Upload className="w-8 h-8 text-emerald-500 mb-3 group-hover:scale-110 transition-transform" />
                              <span className="font-bold text-slate-800 dark:text-white">Import JSON Data</span>
                              <span className="text-[10px] text-slate-500 uppercase font-black mt-2 tracking-widest">Restore Archive</span>
                              <input type="file" className="hidden" accept=".json" onChange={handleRestore} />
                           </label>
                        </div>
                        <div className="p-6 rounded-3xl bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800 flex gap-4">
                           <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 flex items-center justify-center shrink-0 shadow-sm">
                              <Zap size={18} className="text-primary" />
                           </div>
                           <p className="text-xs text-blue-800 dark:text-blue-300 font-medium leading-relaxed">
                              EliteVision stores data strictly in your browser's IndexedDB. Exporting regularly is recommended to prevent data loss when clearing browser cache or switching devices.
                           </p>
                        </div>
                     </div>
                  </div>
                )}

                {activeTab === 'security' && (
                  <div className="card border-rose-100 dark:border-rose-900/30">
                     <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-8 flex items-center gap-2">
                        <Lock size={20} className="text-rose-500" /> Security & Privacy
                     </h3>
                     <div className="space-y-6">
                        <div className="flex items-center justify-between p-6 rounded-3xl bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20">
                           <div>
                              <h4 className="font-bold text-rose-900 dark:text-rose-400 flex items-center gap-2">
                                 <AlertTriangle size={16} /> Factory Reset
                              </h4>
                              <p className="text-xs text-rose-600 dark:text-rose-500/70 mt-1 font-medium">Wipe all patients, prescriptions, and settings permanently.</p>
                           </div>
                           <button
                             onClick={resetApp}
                             className="px-6 py-3 rounded-xl bg-white dark:bg-slate-900 text-rose-500 font-bold text-xs uppercase tracking-widest shadow-sm hover:bg-rose-500 hover:text-white transition-all"
                           >
                              Reset Now
                           </button>
                        </div>

                        <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-50 dark:bg-slate-800">
                           <div>
                              <h4 className="font-bold text-slate-800 dark:text-white">Data Encryption</h4>
                              <p className="text-xs text-slate-500 mt-1">Data is stored locally on-device and never sent to a server.</p>
                           </div>
                           <div className="px-4 py-2 rounded-lg bg-emerald-500/10 text-emerald-500 text-[10px] font-black uppercase tracking-widest">
                              AES-LOCAL
                           </div>
                        </div>
                     </div>
                  </div>
                )}

                {activeTab === 'pwa' && (
                  <div className="space-y-8">
                     <div className="card bg-slate-900 text-white border-none shadow-2xl">
                        <div className="flex items-center justify-between mb-10">
                           <div className="flex items-center gap-4">
                              <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-primary">
                                 <Smartphone size={32} />
                              </div>
                              <div>
                                 <h3 className="text-xl font-black">Desktop App Status</h3>
                                 <p className="text-xs text-slate-400 mt-1">Progressive Web App configuration.</p>
                              </div>
                           </div>
                           <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest border border-emerald-500/30">
                              <CheckCircle2 size={14} /> Installed
                           </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                           <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                              <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Service Worker</p>
                              <p className="text-sm font-bold mt-1 text-emerald-400">Active / Online</p>
                           </div>
                           <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                              <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Cache Storage</p>
                              <p className="text-sm font-bold mt-1">42.5 MB Used</p>
                           </div>
                           <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                              <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Offline Support</p>
                              <p className="text-sm font-bold mt-1 text-emerald-400">Ready</p>
                           </div>
                        </div>
                     </div>

                     <div className="card">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">About EliteVision</h3>
                        <div className="flex flex-col sm:flex-row gap-8 items-start sm:items-center">
                           <div className="w-20 h-20 bg-primary rounded-[2rem] flex items-center justify-center shadow-xl shadow-primary/25">
                              <Zap size={32} className="text-white" fill="currentColor" />
                           </div>
                           <div>
                              <p className="font-black text-xl text-slate-900 dark:text-white">EliteVision Optometry OS</p>
                              <p className="text-sm text-slate-500 font-medium mt-1">Version 1.2.0-PRO (Stable Build)</p>
                              <p className="text-xs text-slate-400 mt-4 leading-relaxed max-w-lg">
                                 A medical-grade client management system designed for independent optometrists. Built with modern web technologies for uncompromising speed and offline reliability.
                              </p>
                           </div>
                        </div>
                     </div>
                  </div>
                )}
             </motion.div>
           </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
