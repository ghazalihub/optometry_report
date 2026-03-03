import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../db/db';
import {
  Save,
  ArrowLeft,
  RotateCcw,
  RotateCw,
  Eye,
  Settings,
  Clock,
  ArrowRight,
  Download,
  Share2,
  CheckCircle2,
  X,
  MessageSquare,
  Layout
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { format } from 'date-fns';
import { useUndoRedo } from '../hooks/useUndoRedo';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { cn } from '../utils/cn';
import { motion, AnimatePresence } from 'framer-motion';
import { generatePrescriptionPDF } from '../utils/pdfUtils';

const GridInput = ({ value, onChange, placeholder, step = 0.25, type = "number", className }) => (
  <input
    type={type}
    step={type === "number" ? step : undefined}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    className={cn(
      "w-full bg-slate-50/50 dark:bg-slate-800/50 border-none text-sm font-bold text-slate-800 dark:text-white px-3 py-2.5 rounded-xl focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-slate-300 text-center",
      className
    )}
  />
);

const PrescriptionCard = ({ formData, patient, settings }) => {
  return (
    <div className="card overflow-hidden !p-0 sticky top-24 border-primary/20 shadow-xl shadow-primary/10 dark:bg-slate-900">
      <div className="bg-primary p-6 text-white">
        <div className="flex justify-between items-start">
          <div>
             <h4 className="text-xl font-black uppercase tracking-tight">{settings?.clinicName || 'Optometrist Clinic'}</h4>
             <p className="text-xs text-white/70 mt-1 flex items-center gap-1">{settings?.address || 'Clinic Address'}</p>
          </div>
          <div className="text-right">
             <div className="text-[10px] font-bold uppercase text-white/50 mb-1">Date</div>
             <div className="text-sm font-bold">{format(new Date(), 'dd MMM yyyy')}</div>
          </div>
        </div>
      </div>

      <div className="p-8 space-y-6 bg-white dark:bg-slate-900">
        <div className="flex gap-4 p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800">
           <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-black text-xl">
              {patient?.name?.[0]?.toUpperCase() || 'P'}
           </div>
           <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Patient Name</p>
              <h5 className="font-bold text-slate-800 dark:text-white">{patient?.name || 'New Patient'}</h5>
           </div>
        </div>

        <div className="space-y-4">
           <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase text-slate-300 tracking-widest">Distance Correction</span>
              <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800"></div>
           </div>
           <div className="grid grid-cols-5 gap-2 text-center text-[10px] font-bold">
              <div className="col-start-2 text-slate-400">SPH</div>
              <div className="text-slate-400">CYL</div>
              <div className="text-slate-400">AXIS</div>
              <div className="text-slate-400">V.A.</div>
              <div className="text-slate-400 text-left">RE</div>
              <div className="text-slate-800 dark:text-white">{formData.rightEye.dist.sph || '0.00'}</div>
              <div className="text-slate-800 dark:text-white">{formData.rightEye.dist.cyl || '0.00'}</div>
              <div className="text-slate-800 dark:text-white">{formData.rightEye.dist.axis || '0'}°</div>
              <div className="text-slate-800 dark:text-white">{formData.rightEye.dist.va || '--'}</div>
              <div className="text-slate-400 text-left">LE</div>
              <div className="text-slate-800 dark:text-white">{formData.leftEye.dist.sph || '0.00'}</div>
              <div className="text-slate-800 dark:text-white">{formData.leftEye.dist.cyl || '0.00'}</div>
              <div className="text-slate-800 dark:text-white">{formData.leftEye.dist.axis || '0'}°</div>
              <div className="text-slate-800 dark:text-white">{formData.leftEye.dist.va || '--'}</div>
           </div>

           <div className="flex items-center gap-2 pt-2">
              <span className="text-[10px] font-black uppercase text-slate-300 tracking-widest">Near Correction</span>
              <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800"></div>
           </div>
           <div className="grid grid-cols-5 gap-2 text-center text-[10px] font-bold">
              <div className="col-start-2 text-slate-400">SPH</div>
              <div className="text-slate-400">CYL</div>
              <div className="text-slate-400">AXIS</div>
              <div className="text-slate-400">V.A.</div>
              <div className="text-slate-400 text-left">RE</div>
              <div className="text-slate-800 dark:text-white">{formData.rightEye.near.sph || '0.00'}</div>
              <div className="text-slate-800 dark:text-white">{formData.rightEye.near.cyl || '0.00'}</div>
              <div className="text-slate-800 dark:text-white">{formData.rightEye.near.axis || '0'}°</div>
              <div className="text-slate-800 dark:text-white">{formData.rightEye.near.va || '--'}</div>
              <div className="text-slate-400 text-left">LE</div>
              <div className="text-slate-800 dark:text-white">{formData.leftEye.near.sph || '0.00'}</div>
              <div className="text-slate-800 dark:text-white">{formData.leftEye.near.cyl || '0.00'}</div>
              <div className="text-slate-800 dark:text-white">{formData.leftEye.near.axis || '0'}°</div>
              <div className="text-slate-800 dark:text-white">{formData.leftEye.near.va || '--'}</div>
           </div>
        </div>
      </div>
    </div>
  );
};

export const PrescriptionForm = () => {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [patient, setPatient] = useState(null);
  const [settings, setSettings] = useState(null);
  const [lastSaved, setLastSaved] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [savedPrescription, setSavedPrescription] = useState(null);

  const initialFormState = {
    patientId: parseInt(patientId),
    date: new Date().toISOString(),
    rightEye: {
      dist: { sph: '', cyl: '', axis: '', va: '' },
      near: { sph: '', cyl: '', axis: '', va: '' }
    },
    leftEye: {
      dist: { sph: '', cyl: '', axis: '', va: '' },
      near: { sph: '', cyl: '', axis: '', va: '' }
    },
    add: '',
    pd: '',
    lensType: 'Single Vision',
    notes: ''
  };

  const [formData, setFormData, undo, redo, canUndo, canRedo] = useUndoRedo(() => {
    const draft = localStorage.getItem(`draft_px_${patientId}`);
    if (draft) {
       try {
          const parsed = JSON.parse(draft);
          return {
             ...initialFormState,
             ...parsed,
             rightEye: { ...initialFormState.rightEye, ...parsed.rightEye },
             leftEye: { ...initialFormState.leftEye, ...parsed.leftEye }
          };
       } catch (e) {
          return initialFormState;
       }
    }
    return initialFormState;
  });

  useEffect(() => {
    const fetchPatient = async () => {
      const p = await db.patients.get(parseInt(patientId));
      if (p) setPatient(p);
      const s = await db.settings.get('clinic_profile');
      if (s) setSettings(s);
    };
    fetchPatient();
  }, [patientId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem(`draft_px_${patientId}`, JSON.stringify(formData));
      setLastSaved(new Date());
    }, 1000);
    return () => clearTimeout(timer);
  }, [formData, patientId]);

  const handleSubmit = useCallback(async (e) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    try {
      const validateAxis = (a) => {
        let val = parseInt(a) || 0;
        return Math.min(180, Math.max(0, val)).toString();
      };

      const formatPower = (p) => {
        if (p === '' || p === undefined || p === null) return '0.00';
        let val = parseFloat(p);
        if (isNaN(val)) return '0.00';
        return (val >= 0 ? '+' : '') + val.toFixed(2);
      };

      const formattedData = {
        ...formData,
        rightEye: {
          dist: {
            sph: formatPower(formData.rightEye.dist.sph),
            cyl: formatPower(formData.rightEye.dist.cyl),
            axis: validateAxis(formData.rightEye.dist.axis),
            va: formData.rightEye.dist.va || '6/6'
          },
          near: {
            sph: formatPower(formData.rightEye.near.sph),
            cyl: formatPower(formData.rightEye.near.cyl),
            axis: validateAxis(formData.rightEye.near.axis),
            va: formData.rightEye.near.va || 'N6'
          }
        },
        leftEye: {
          dist: {
            sph: formatPower(formData.leftEye.dist.sph),
            cyl: formatPower(formData.leftEye.dist.cyl),
            axis: validateAxis(formData.leftEye.dist.axis),
            va: formData.leftEye.dist.va || '6/6'
          },
          near: {
            sph: formatPower(formData.leftEye.near.sph),
            cyl: formatPower(formData.leftEye.near.cyl),
            axis: validateAxis(formData.leftEye.near.axis),
            va: formData.leftEye.near.va || 'N6'
          }
        }
      };

      const id = await db.prescriptions.add(formattedData);
      const px = { ...formattedData, id };
      setSavedPrescription(px);
      localStorage.removeItem(`draft_px_${patientId}`);
      showToast('Prescription finalized successfully!', 'success');
      setShowSuccessModal(true);
    } catch (err) {
      showToast('Error saving prescription', 'error');
    } finally {
      setIsSaving(false);
    }
  }, [formData, patientId, navigate, showToast]);

  useKeyboardShortcuts([
    { key: 'z', ctrl: true, action: undo },
    { key: 'y', ctrl: true, action: redo },
    { key: 's', ctrl: true, action: () => handleSubmit() }
  ]);

  const updateField = (eye, section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [eye]: {
        ...prev[eye],
        [section]: {
          ...prev[eye][section],
          [field]: value
        }
      }
    }));
  };

  if (!patient) return null;

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
           <button onClick={() => navigate(-1)} className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-400 hover:text-primary transition-colors">
              <ArrowLeft size={20} />
           </button>
           <div>
              <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Prescription Builder</h1>
              <div className="flex items-center gap-2 mt-1">
                 <p className="text-slate-500 font-medium text-sm">Patient: <span className="text-primary font-bold">{patient.name}</span></p>
                 {lastSaved && (
                   <span className="flex items-center gap-1 text-[10px] text-slate-400 font-bold uppercase tracking-tighter bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                      <Clock size={10} /> Auto-saved {format(lastSaved, 'HH:mm:ss')}
                   </span>
                 )}
              </div>
           </div>
        </div>

        <div className="flex items-center gap-3">
           <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl">
              <button onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)" className="p-2.5 rounded-xl hover:bg-white dark:hover:bg-slate-900 text-slate-500 disabled:opacity-30 transition-all"><RotateCcw size={18} /></button>
              <button onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Y)" className="p-2.5 rounded-xl hover:bg-white dark:hover:bg-slate-900 text-slate-500 disabled:opacity-30 transition-all"><RotateCw size={18} /></button>
           </div>
           <button
             onClick={handleSubmit}
             disabled={isSaving}
             className="btn-primary px-8 shadow-xl shadow-primary/20 flex items-center gap-2 disabled:opacity-50"
           >
              {isSaving ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={18} />}
              Save & Finalize
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
           <div className="card !p-0 overflow-hidden">
              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
                 <div className="p-2 rounded-xl bg-primary/10 text-primary">
                    <Eye size={18} />
                 </div>
                 <h3 className="font-bold text-slate-800 dark:text-white">Clinical Refraction Matrix</h3>
              </div>

              <div className="p-6">
                 <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px] border-separate border-spacing-x-2 border-spacing-y-4">
                       <thead>
                          <tr className="text-[10px] font-black uppercase text-slate-400 tracking-widest text-center">
                             <th className="text-left px-2">Refraction</th>
                             <th>SPH</th>
                             <th>CYL</th>
                             <th>AXIS</th>
                             <th>V.A.</th>
                          </tr>
                       </thead>
                       <tbody>
                          <tr>
                             <td className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Distance (RE)</td>
                             <td><GridInput value={formData.rightEye.dist.sph} onChange={(v) => updateField('rightEye', 'dist', 'sph', v)} placeholder="0.00" /></td>
                             <td><GridInput value={formData.rightEye.dist.cyl} onChange={(v) => updateField('rightEye', 'dist', 'cyl', v)} placeholder="0.00" /></td>
                             <td><GridInput value={formData.rightEye.dist.axis} onChange={(v) => updateField('rightEye', 'dist', 'axis', v)} placeholder="0" step={1} /></td>
                             <td><GridInput value={formData.rightEye.dist.va} onChange={(v) => updateField('rightEye', 'dist', 'va', v)} placeholder="6/6" type="text" /></td>
                          </tr>
                          <tr>
                             <td className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Distance (LE)</td>
                             <td><GridInput value={formData.leftEye.dist.sph} onChange={(v) => updateField('leftEye', 'dist', 'sph', v)} placeholder="0.00" /></td>
                             <td><GridInput value={formData.leftEye.dist.cyl} onChange={(v) => updateField('leftEye', 'dist', 'cyl', v)} placeholder="0.00" /></td>
                             <td><GridInput value={formData.leftEye.dist.axis} onChange={(v) => updateField('leftEye', 'dist', 'axis', v)} placeholder="0" step={1} /></td>
                             <td><GridInput value={formData.leftEye.dist.va} onChange={(v) => updateField('leftEye', 'dist', 'va', v)} placeholder="6/6" type="text" /></td>
                          </tr>
                          <tr>
                             <td colSpan="5" className="py-2"><div className="h-px bg-slate-100 dark:bg-slate-800"></div></td>
                          </tr>
                          <tr>
                             <td className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Near (RE)</td>
                             <td><GridInput value={formData.rightEye.near.sph} onChange={(v) => updateField('rightEye', 'near', 'sph', v)} placeholder="0.00" /></td>
                             <td><GridInput value={formData.rightEye.near.cyl} onChange={(v) => updateField('rightEye', 'near', 'cyl', v)} placeholder="0.00" /></td>
                             <td><GridInput value={formData.rightEye.near.axis} onChange={(v) => updateField('rightEye', 'near', 'axis', v)} placeholder="0" step={1} /></td>
                             <td><GridInput value={formData.rightEye.near.va} onChange={(v) => updateField('rightEye', 'near', 'va', v)} placeholder="N6" type="text" /></td>
                          </tr>
                          <tr>
                             <td className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Near (LE)</td>
                             <td><GridInput value={formData.leftEye.near.sph} onChange={(v) => updateField('leftEye', 'near', 'sph', v)} placeholder="0.00" /></td>
                             <td><GridInput value={formData.leftEye.near.cyl} onChange={(v) => updateField('leftEye', 'near', 'cyl', v)} placeholder="0.00" /></td>
                             <td><GridInput value={formData.leftEye.near.axis} onChange={(v) => updateField('leftEye', 'near', 'axis', v)} placeholder="0" step={1} /></td>
                             <td><GridInput value={formData.leftEye.near.va} onChange={(v) => updateField('leftEye', 'near', 'va', v)} placeholder="N6" type="text" /></td>
                          </tr>
                       </tbody>
                    </table>
                 </div>
              </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="card">
                 <h3 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                    <Settings size={18} className="text-primary" /> Parameters
                 </h3>
                 <div className="grid grid-cols-2 gap-6">
                    <div className="flex flex-col gap-1.5">
                       <label className="text-[10px] uppercase font-bold text-slate-400">Add Power</label>
                       <input type="number" step="0.25" className="input-field" value={formData.add} onChange={(e) => setFormData({...formData, add: e.target.value})} placeholder="+2.00" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                       <label className="text-[10px] uppercase font-bold text-slate-400">PD (mm)</label>
                       <input type="number" className="input-field" value={formData.pd} onChange={(e) => setFormData({...formData, pd: e.target.value})} placeholder="64" />
                    </div>
                 </div>
                 <div className="mt-6">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Lens Type</label>
                    <select className="input-field mt-1.5" value={formData.lensType} onChange={(e) => setFormData({...formData, lensType: e.target.value})}>
                       <option>Single Vision</option>
                       <option>Bifocal</option>
                       <option>Progressive</option>
                       <option>Blue Cut</option>
                       <option>Photochromic</option>
                    </select>
                 </div>
              </div>

              <div className="card">
                 <h3 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                    <ArrowRight size={18} className="text-primary" /> Observations
                 </h3>
                 <textarea
                    className="input-field min-h-[140px] resize-none"
                    placeholder="Enter clinical notes..."
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                 ></textarea>
              </div>
           </div>
        </div>

        <div className="hidden lg:block">
           <div className="sticky top-24">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 px-1">Live Preview</h3>
              <PrescriptionCard formData={formData} patient={patient} settings={settings} />
           </div>
        </div>
      </div>

      <AnimatePresence>
        {showSuccessModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
             <motion.div
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => navigate(`/patients/${patientId}`)}
               className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
             />
             <motion.div
               initial={{ scale: 0.9, opacity: 0, y: 20 }}
               animate={{ scale: 1, opacity: 1, y: 0 }}
               exit={{ scale: 0.9, opacity: 0, y: 20 }}
               className="bg-white dark:bg-slate-900 rounded-[2.5rem] w-full max-w-lg p-10 relative z-10 shadow-2xl"
             >
                <div className="text-center">
                   <div className="w-20 h-20 bg-emerald-500/10 rounded-[2rem] flex items-center justify-center text-emerald-500 mx-auto mb-6 shadow-2xl shadow-emerald-500/20">
                      <CheckCircle2 size={40} />
                   </div>
                   <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Prescription Saved!</h2>
                   <p className="text-slate-500 font-medium mt-2">The clinical record for <span className="text-primary font-bold">{patient.name}</span> has been finalized.</p>
                </div>

                <div className="mt-10 grid grid-cols-2 gap-4">
                   <button
                     onClick={() => generatePrescriptionPDF(patient, savedPrescription, settings)}
                     className="flex flex-col items-center justify-center p-6 rounded-3xl bg-primary text-white shadow-xl shadow-primary/25 hover:scale-[1.02] transition-all group"
                   >
                      <Download className="w-8 h-8 mb-3 group-hover:bounce" />
                      <span className="font-bold text-sm">Download PDF</span>
                   </button>
                   <button
                     onClick={() => {
                        const msg = `Hello ${patient.name}, your prescription is ready.`;
                        window.open(`https://wa.me/${patient.phone.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`, '_blank');
                     }}
                     className="flex flex-col items-center justify-center p-6 rounded-3xl bg-emerald-500 text-white shadow-xl shadow-emerald-500/25 hover:scale-[1.02] transition-all group"
                   >
                      <MessageSquare className="w-8 h-8 mb-3 group-hover:bounce" />
                      <span className="font-bold text-sm">WhatsApp Share</span>
                   </button>
                </div>

                <button
                  onClick={() => navigate(`/patients/${patientId}`)}
                  className="w-full mt-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 text-slate-500 font-bold text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-all flex items-center justify-center gap-2"
                >
                   <Layout size={18} /> Back to Patient Profile
                </button>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
