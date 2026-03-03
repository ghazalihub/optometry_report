import React, { useState, useEffect } from 'react';
import { db } from '../db/db';
import {
  Calendar as CalendarIcon,
  Plus,
  Search,
  MoreHorizontal,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  User,
  Phone,
  Filter,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, isAfter, isBefore, startOfDay, endOfDay } from 'date-fns';
import { cn } from '../utils/cn';
import { useToast } from '../context/ToastContext';

const STATUS_COLORS = {
  'Scheduled': 'bg-primary/10 text-primary border-primary/20',
  'Confirmed': 'bg-indigo-50 text-indigo-600 border-indigo-100 dark:bg-indigo-500/10',
  'Completed': 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-500/10',
  'Cancelled': 'bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-500/10',
  'Pending': 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-500/10',
};

export const AppointmentList = () => {
  const { showToast } = useToast();
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    patientId: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    time: '10:00',
    status: 'Scheduled',
    notes: ''
  });

  const fetchData = async () => {
    try {
      const [allAppts, allPatients] = await Promise.all([
        db.appointments.toArray(),
        db.patients.toArray()
      ]);

      const enriched = allAppts.map(appt => {
        const patient = allPatients.find(p => p.id === parseInt(appt.patientId));
        return { ...appt, patientName: patient?.name || 'Unknown', patientPhone: patient?.phone || '--' };
      });

      setAppointments(enriched.sort((a, b) => new Date(`${a.date} ${a.time}`) - new Date(`${b.date} ${b.time}`)));
      setPatients(allPatients);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.patientId) {
       showToast('Please select a patient', 'error');
       return;
    }

    try {
      await db.appointments.add(formData);
      showToast('Appointment scheduled successfully!', 'success');
      setIsModalOpen(false);
      setFormData({ patientId: '', date: format(new Date(), 'yyyy-MM-dd'), time: '10:00', status: 'Scheduled', notes: '' });
      fetchData();
    } catch (err) {
      showToast('Error scheduling appointment', 'error');
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      await db.appointments.update(id, { status: newStatus });
      showToast(`Appointment ${newStatus.toLowerCase()}`, 'success');
      fetchData();
    } catch (err) {
      showToast('Error updating status', 'error');
    }
  };

  const filtered = appointments.filter(a =>
    a.patientName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const upcoming = filtered.filter(a => a.status !== 'Completed' && a.status !== 'Cancelled');
  const past = filtered.filter(a => a.status === 'Completed' || a.status === 'Cancelled');

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Appointments</h1>
          <p className="text-slate-500 font-medium mt-1">Schedule and manage your clinical visits.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center gap-2 shadow-xl shadow-primary/20"
        >
          <Plus className="w-5 h-5" />
          Schedule Visit
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-3 space-y-6">
           <div className="card !p-0 overflow-hidden dark:bg-slate-900 border-none shadow-xl">
              <div className="bg-primary p-8 text-white text-center">
                 <p className="text-xs font-black opacity-60 uppercase tracking-[0.2em]">{format(new Date(), 'MMMM yyyy')}</p>
                 <h2 className="text-6xl font-black mt-2 leading-none">{format(new Date(), 'dd')}</h2>
                 <p className="text-sm font-bold mt-4 uppercase tracking-widest">{format(new Date(), 'EEEE')}</p>
              </div>
              <div className="p-8 space-y-4">
                 <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Today's Load</span>
                    <span className="font-black text-slate-800 dark:text-white">{appointments.filter(a => a.date === format(new Date(), 'yyyy-MM-dd')).length}</span>
                 </div>
                 <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Awaiting Conf.</span>
                    <span className="font-black text-amber-500">{appointments.filter(a => a.status === 'Scheduled').length}</span>
                 </div>
              </div>
           </div>

           <div className="card dark:bg-slate-900">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Patient Search</h3>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter appointments..."
                  className="input-field pl-11 !bg-slate-50 dark:!bg-slate-800"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
           </div>
        </div>

        <div className="lg:col-span-9 space-y-8">
           <div className="space-y-4">
              <div className="flex items-center justify-between px-2">
                 <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary" />
                    Upcoming Appointments
                 </h2>
                 <span className="text-[10px] font-black text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg uppercase tracking-wider">{upcoming.length} Records</span>
              </div>

              <div className="space-y-4">
                 {isLoading ? (
                    Array(3).fill(0).map((_, i) => <div key={i} className="card h-24 animate-pulse bg-slate-50 dark:bg-slate-800" />)
                 ) : upcoming.length === 0 ? (
                    <div className="card py-16 text-center border-dashed border-2 border-slate-100 dark:border-slate-800 bg-transparent">
                       <CalendarIcon className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                       <p className="text-slate-400 font-bold">Your schedule is currently clear.</p>
                       <button onClick={() => setIsModalOpen(true)} className="mt-4 text-primary font-black text-xs uppercase tracking-widest hover:underline">Book an Appointment</button>
                    </div>
                 ) : (
                    upcoming.map((appt) => (
                       <motion.div
                         key={appt.id}
                         layout
                         initial={{ opacity: 0, scale: 0.98 }}
                         animate={{ opacity: 1, scale: 1 }}
                         className="card group hover:border-primary/30 transition-all flex flex-col md:flex-row md:items-center gap-6 dark:bg-slate-900"
                       >
                          <div className="md:w-32 shrink-0">
                             <p className="text-lg font-black text-slate-900 dark:text-white leading-none">{format(new Date(`${appt.date} ${appt.time}`), 'hh:mm a')}</p>
                             <p className="text-[10px] text-slate-400 font-black mt-2 uppercase tracking-tighter">{format(new Date(appt.date), 'MMM dd, yyyy')}</p>
                          </div>
                          <div className="flex-1 flex items-center gap-4 md:border-l border-slate-100 dark:border-slate-800 md:pl-6">
                             <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-black text-lg">
                                {appt.patientName.charAt(0)}
                             </div>
                             <div>
                                <h3 className="text-base font-bold text-slate-800 dark:text-white">{appt.patientName}</h3>
                                <div className="flex items-center gap-4 mt-1">
                                   <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
                                      <Phone className="w-3 h-3" /> {appt.patientPhone}
                                   </p>
                                   <span className={cn(
                                     "px-2 py-0.5 rounded text-[10px] font-black border uppercase tracking-tighter",
                                     STATUS_COLORS[appt.status]
                                   )}>
                                      {appt.status}
                                   </span>
                                </div>
                             </div>
                          </div>
                          <div className="flex items-center gap-2 justify-end">
                             {appt.status !== 'Confirmed' && appt.status !== 'Completed' && (
                                <button
                                  onClick={() => updateStatus(appt.id, 'Confirmed')}
                                  className="p-3 text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-2xl transition-all"
                                  title="Confirm Appointment"
                                >
                                   <CheckCircle2 className="w-5 h-5" />
                                </button>
                             )}
                             {appt.status === 'Confirmed' && (
                                <button
                                  onClick={() => updateStatus(appt.id, 'Completed')}
                                  className="p-3 text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-2xl transition-all"
                                  title="Mark as Completed"
                                >
                                   <CheckCircle2 className="w-5 h-5" />
                                </button>
                             )}
                             <button
                               onClick={() => updateStatus(appt.id, 'Cancelled')}
                               className="p-3 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-2xl transition-all"
                               title="Cancel Appointment"
                             >
                                <XCircle className="w-5 h-5" />
                             </button>
                          </div>
                       </motion.div>
                    ))
                 )}
              </div>
           </div>

           {past.length > 0 && (
             <div className="space-y-4 pt-4">
                <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2 px-2">
                   Clinical Visit History
                </h2>
                <div className="card overflow-hidden !p-0 dark:bg-slate-900 border-none shadow-lg">
                   <table className="w-full text-left">
                      <thead className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                         <tr>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Patient</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Schedule</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                         {past.map((appt) => (
                            <tr key={appt.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/30 transition-colors">
                               <td className="px-6 py-4">
                                  <p className="text-sm font-bold text-slate-800 dark:text-white">{appt.patientName}</p>
                               </td>
                               <td className="px-6 py-4">
                                  <p className="text-xs text-slate-500 font-bold uppercase tracking-tighter">
                                     {format(new Date(appt.date), 'MMM dd')} • {appt.time}
                                  </p>
                               </td>
                               <td className="px-6 py-4">
                                  <span className={cn(
                                     "px-2 py-0.5 rounded text-[10px] font-black border uppercase tracking-tighter",
                                     STATUS_COLORS[appt.status]
                                  )}>
                                     {appt.status}
                                  </span>
                               </td>
                            </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
             </div>
           )}
        </div>
      </div>

      <AnimatePresence>
         {isModalOpen && (
           <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                onClick={() => setIsModalOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative bg-white dark:bg-slate-900 rounded-[2.5rem] w-full max-w-xl shadow-2xl overflow-hidden"
              >
                 <div className="p-10">
                    <div className="flex items-center justify-between mb-10">
                       <div>
                          <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Schedule Consultation</h3>
                          <p className="text-sm text-slate-500 font-medium">Add a new visit to the clinical calendar.</p>
                       </div>
                       <button onClick={() => setIsModalOpen(false)} className="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-all text-slate-400">
                          <X size={24} />
                       </button>
                    </div>

                    <form onSubmit={handleSave} className="space-y-6">
                       <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Target Patient</label>
                          <select
                            className="input-field"
                            value={formData.patientId}
                            onChange={(e) => setFormData({...formData, patientId: e.target.value})}
                            required
                          >
                             <option value="">Search Patient Registry...</option>
                             {patients.map(p => (
                               <option key={p.id} value={p.id}>{p.name} ({p.phone})</option>
                             ))}
                          </select>
                       </div>

                       <div className="grid grid-cols-2 gap-6">
                          <div className="space-y-1.5">
                             <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Visit Date</label>
                             <input
                               type="date"
                               className="input-field"
                               value={formData.date}
                               onChange={(e) => setFormData({...formData, date: e.target.value})}
                             />
                          </div>
                          <div className="space-y-1.5">
                             <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Preferred Time</label>
                             <input
                               type="time"
                               className="input-field"
                               value={formData.time}
                               onChange={(e) => setFormData({...formData, time: e.target.value})}
                             />
                          </div>
                       </div>

                       <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Priority Status</label>
                          <div className="grid grid-cols-3 gap-3">
                             {['Scheduled', 'Pending', 'Confirmed'].map(s => (
                               <button
                                 key={s}
                                 type="button"
                                 onClick={() => setFormData({...formData, status: s})}
                                 className={cn(
                                   "py-3 text-[11px] font-black rounded-2xl border-2 transition-all uppercase tracking-widest",
                                   formData.status === s
                                     ? "border-primary bg-primary/5 text-primary"
                                     : "border-transparent bg-slate-50 dark:bg-slate-800 text-slate-400"
                                 )}
                               >
                                  {s}
                               </button>
                             ))}
                          </div>
                       </div>

                       <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Clinical Remarks</label>
                          <textarea
                            rows="3"
                            className="input-field resize-none"
                            placeholder="Examination reason or symptoms..."
                            value={formData.notes}
                            onChange={(e) => setFormData({...formData, notes: e.target.value})}
                          />
                       </div>

                       <button
                         type="submit"
                         className="w-full btn-primary py-5 rounded-[2rem] shadow-2xl shadow-primary/25 transition-all mt-6 text-lg"
                       >
                          Schedule Appointment
                       </button>
                    </form>
                 </div>
              </motion.div>
           </div>
         )}
      </AnimatePresence>
    </div>
  );
};
