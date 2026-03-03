import React, { useState } from 'react';
import { db } from '../db/db';
import {
  Building2,
  Upload,
  ArrowRight,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Database,
  Globe,
  Plus,
  Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../utils/cn';
import { useToast } from '../context/ToastContext';

const StepCard = ({ active, children }) => (
  <motion.div
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -20 }}
    className="w-full max-w-2xl bg-white dark:bg-slate-900 p-12 rounded-[3rem] shadow-2xl border border-slate-100 dark:border-slate-800"
  >
    {children}
  </motion.div>
);

export const Onboarding = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [isFinishing, setIsFinishing] = useState(false);
  const [config, setConfig] = useState({
    clinicName: '',
    address: '',
    phone: '+91 ',
    logo: null,
    themeColor: '#0ea5e9',
    doctorName: '',
    doctorPhoto: null
  });
  const { showToast } = useToast();

  const handleFileUpload = (e, field) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => setConfig({ ...config, [field]: event.target.result });
    reader.readAsDataURL(file);
  };

  const handleImport = (e) => {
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
        showToast('Backup imported successfully!', 'success');
        onComplete();
      } catch (err) {
        showToast('Invalid backup file', 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleFinish = async () => {
    console.log("Onboarding: handleFinish started");
    if (!config.clinicName || !config.address) {
       showToast('Clinic name and address are required', 'error');
       return;
    }
    setIsFinishing(true);
    try {
      console.log("Onboarding: Saving to DB...");
      await db.settings.put({
        id: 'clinic_profile',
        ...config,
        initialized: true,
        format: 'A4'
      });
      console.log("Onboarding: Save successful");
      showToast('Clinic initialized!', 'success');

      setTimeout(() => {
        console.log("Onboarding: Calling onComplete");
        onComplete();
      }, 500);
    } catch (err) {
      console.error("Onboarding: Initialization failed", err);
      setIsFinishing(false);
      showToast('Initialization failed', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6 overflow-y-auto">
      <AnimatePresence mode="wait">
        {step === 1 && (
          <StepCard key="step1">
            <div className="w-20 h-20 bg-primary rounded-[2.5rem] flex items-center justify-center shadow-2xl shadow-primary/25 mb-10">
              <Zap size={40} className="text-white" fill="currentColor" />
            </div>
            <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight mb-4">
              Welcome to EliteVision <br />Optometry OS.
            </h1>
            <p className="text-lg text-slate-500 font-medium mb-12 max-w-md">
              The world's most premium clinical management system for independent optometrists. Built for speed, precision, and complete privacy.
            </p>
            <div className="space-y-6">
               <button
                 onClick={() => setStep(2)}
                 className="w-full btn-primary flex items-center justify-center gap-3 py-5 rounded-[2rem] text-lg shadow-2xl shadow-primary/20"
               >
                 Get Started <ArrowRight size={20} />
               </button>
               <label className="w-full flex items-center justify-center gap-3 py-5 rounded-[2rem] border-2 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-bold cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
                 <Database size={20} /> Import Existing Backup (JSON)
                 <input type="file" className="hidden" accept=".json" onChange={handleImport} />
               </label>
            </div>
          </StepCard>
        )}

        {step === 2 && (
          <StepCard key="step2">
            <div className="flex items-center gap-4 mb-10">
               <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                  <Building2 size={24} />
               </div>
               <div>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white">Clinic Identity</h2>
                  <p className="text-sm text-slate-500 font-medium">Configure your clinical branding.</p>
               </div>
            </div>

            <div className="space-y-6">
               <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-1">Clinic Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Elite Vision Centre"
                    className="input-field py-4 rounded-3xl"
                    value={config.clinicName}
                    onChange={(e) => setConfig({...config, clinicName: e.target.value})}
                  />
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-1">Clinical Address</label>
                  <textarea
                    rows="3"
                    placeholder="Enter full clinic address for reports"
                    className="input-field py-4 rounded-3xl resize-none"
                    value={config.address}
                    onChange={(e) => setConfig({...config, address: e.target.value})}
                  />
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-1">Contact Phone</label>
                  <input
                    type="tel"
                    placeholder="+1 (800) 000-0000"
                    className="input-field py-4 rounded-3xl"
                    value={config.phone}
                    onChange={(e) => setConfig({...config, phone: e.target.value})}
                  />
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800">
                     <div className="w-16 h-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden relative group shrink-0">
                        {config.logo ? <img src={config.logo} alt="Logo" className="w-full h-full object-contain" /> : <Building2 className="text-slate-300" size={24} />}
                        <label className="absolute inset-0 bg-slate-900/40 flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                           <Upload size={16} className="text-white" />
                           <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'logo')} />
                        </label>
                     </div>
                     <div>
                        <p className="text-sm font-bold text-slate-800 dark:text-white">Clinic Logo</p>
                        <p className="text-[10px] text-slate-500">PNG/JPG</p>
                     </div>
                  </div>

                  <div className="flex flex-col gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800">
                     <div className="w-16 h-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden relative group shrink-0">
                        {config.doctorPhoto ? <img src={config.doctorPhoto} alt="Doctor" className="w-full h-full object-cover" /> : <Users className="text-slate-300" size={24} />}
                        <label className="absolute inset-0 bg-slate-900/40 flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                           <Upload size={16} className="text-white" />
                           <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'doctorPhoto')} />
                        </label>
                     </div>
                     <div>
                        <p className="text-sm font-bold text-slate-800 dark:text-white">Dr. Portrait</p>
                        <p className="text-[10px] text-slate-500">Professional Photo</p>
                     </div>
                  </div>
               </div>

               <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-1">Chief Optometrist Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. Jane Smith, OD"
                    className="input-field py-4 rounded-3xl"
                    value={config.doctorName}
                    onChange={(e) => setConfig({...config, doctorName: e.target.value})}
                  />
               </div>

               <button
                 onClick={() => setStep(3)}
                 className="w-full btn-primary flex items-center justify-center gap-3 py-5 rounded-[2rem] mt-10 shadow-2xl shadow-primary/20"
               >
                 Next Section <ArrowRight size={20} />
               </button>
            </div>
          </StepCard>
        )}

        {step === 3 && (
          <StepCard key="step3">
             <div className="text-center">
                <div className="w-24 h-24 bg-emerald-500/10 rounded-[3rem] flex items-center justify-center text-emerald-500 mx-auto mb-8 shadow-2xl shadow-emerald-500/20">
                   <ShieldCheck size={48} />
                </div>
                <h2 className="text-3xl font-black text-slate-900 dark:text-white">Setup Ready!</h2>
                <p className="text-slate-500 font-medium mt-2">Everything is configured. All clinical data is encrypted and stored locally on your device.</p>
             </div>

             <div className="mt-12 space-y-4">
                {[
                  { icon: CheckCircle2, label: 'Clinical Database Initialized' },
                  { icon: CheckCircle2, label: 'Responsive Workspace Configured' },
                  { icon: CheckCircle2, label: 'Offline Engine Ready' },
                  { icon: CheckCircle2, label: 'Branded Report Template Created' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-emerald-500/5 text-emerald-600 font-bold text-sm">
                     <item.icon size={18} /> {item.label}
                  </div>
                ))}
             </div>

             <div className="flex gap-4 mt-12">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 py-5 rounded-[2rem] text-slate-400 font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                >
                  Edit Profile
                </button>
                <button
                  onClick={handleFinish}
                  disabled={isFinishing}
                  className="flex-[2] btn-primary py-5 rounded-[2rem] text-lg flex items-center justify-center gap-3 shadow-2xl shadow-primary/20 disabled:opacity-70"
                >
                  {isFinishing ? 'Initializing...' : (
                    <>Enter Workspace <Zap size={20} fill="currentColor" /></>
                  )}
                </button>
             </div>
          </StepCard>
        )}
      </AnimatePresence>
    </div>
  );
};
