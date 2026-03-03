import React, { useState, useEffect } from 'react';
import { db } from '../db/db';
import {
  Users,
  Search,
  MoreVertical,
  Filter,
  ArrowUpDown,
  UserPlus,
  X,
  Phone
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { cn } from '../utils/cn';

export const PatientList = () => {
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const initialPatientState = {
    name: '',
    phone: '+91 ',
    age: '',
    gender: 'Male',
    address: ''
  };

  const [newPatient, setNewPatient] = useState(initialPatientState);

  useEffect(() => {
    fetchPatients();
    if (searchParams.get('new') === 'true') {
      setShowModal(true);
    }
  }, [searchParams]);

  const fetchPatients = async () => {
    const allPatients = await db.patients.toArray();
    setPatients(allPatients.reverse());
  };

  const handleAddPatient = async (e) => {
    e.preventDefault();
    if (!newPatient.name || newPatient.phone.length < 5) {
       showToast('Please enter valid patient details', 'error');
       return;
    }
    try {
      const id = await db.patients.add({
        ...newPatient,
        lastVisit: new Date().toISOString()
      });
      showToast('Patient record created!', 'success');
      setShowModal(false);
      setNewPatient(initialPatientState);
      setSearchParams({}); // Clear query params
      navigate(`/patients/${id}`);
    } catch (err) {
      showToast('Error adding patient', 'error');
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setNewPatient(initialPatientState);
    setSearchParams({});
  };

  const filteredPatients = patients.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.phone.includes(searchTerm)
  );

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Patients</h1>
          <p className="text-slate-500 font-medium mt-0.5">Clinical database: {patients.length} records</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center justify-center gap-2 shadow-xl shadow-primary/20"
        >
          <UserPlus size={18} /> Register New Patient
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by name or phone..."
            className="input-field pl-11 !bg-white dark:!bg-slate-900 border border-slate-100 dark:border-slate-800"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredPatients.map((patient) => (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              key={patient.id}
              onClick={() => navigate(`/patients/${patient.id}`)}
              className="card group hover:border-primary/50 cursor-pointer active:scale-[0.98] dark:bg-slate-900"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 group-hover:bg-primary/5 text-slate-400 group-hover:text-primary flex items-center justify-center transition-colors border border-slate-100 dark:border-slate-800 group-hover:border-primary/20">
                    <Users size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-white text-lg group-hover:text-primary transition-colors">{patient.name}</h3>
                    <p className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-0.5">
                       {patient.phone}
                    </p>
                  </div>
                </div>
                <button className="p-1 text-slate-300 hover:text-slate-600 transition-colors">
                  <MoreVertical size={18} />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-slate-50 dark:border-slate-800">
                <div className="space-y-0.5">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Age</p>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{patient.age} Yrs</p>
                </div>
                <div className="space-y-0.5">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Gender</p>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{patient.gender}</p>
                </div>
                <div className="space-y-0.5 text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Visit</p>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{format(new Date(patient.lastVisit), 'MMM d')}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredPatients.length === 0 && (
          <div className="col-span-full py-20 flex flex-col items-center justify-center text-slate-400 bg-white dark:bg-slate-900 rounded-[2rem] border-2 border-dashed border-slate-100 dark:border-slate-800">
             <div className="w-16 h-16 rounded-3xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center mb-4">
                <Search size={32} />
             </div>
             <p className="font-bold text-lg text-slate-600 dark:text-slate-400">No patients found</p>
             <p className="text-sm font-medium mt-1">Try adjusting your search or register a new patient.</p>
             <button onClick={() => setShowModal(true)} className="mt-6 text-primary font-bold text-sm hover:underline">Add First Patient</button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseModal}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white dark:bg-slate-900 rounded-[2.5rem] w-full max-w-xl p-10 relative z-10 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <div className="flex items-center justify-between mb-10">
                 <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                       <UserPlus size={28} />
                    </div>
                    <div>
                       <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Patient Registration</h2>
                       <p className="text-slate-500 font-medium">Create a new entry in your database.</p>
                    </div>
                 </div>
                 <button onClick={handleCloseModal} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-colors">
                    <X size={24} />
                 </button>
              </div>

              <form onSubmit={handleAddPatient} className="space-y-6">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Full Name</label>
                  <input
                    required
                    autoFocus
                    type="text"
                    placeholder="Enter patient's full name"
                    className="input-field"
                    value={newPatient.name}
                    onChange={(e) => setNewPatient({...newPatient, name: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">WhatsApp / Phone</label>
                    <input
                      required
                      type="tel"
                      placeholder="+91 00000 00000"
                      className="input-field"
                      value={newPatient.phone}
                      onChange={(e) => {
                        let val = e.target.value;
                        if (!val.startsWith('+91 ')) val = '+91 ' + val.replace(/^\+91\s?/, '');
                        setNewPatient({...newPatient, phone: val});
                      }}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Age</label>
                    <input
                      required
                      type="number"
                      placeholder="e.g. 25"
                      className="input-field"
                      value={newPatient.age}
                      onChange={(e) => setNewPatient({...newPatient, age: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Gender</label>
                  <div className="flex gap-4">
                    {['Male', 'Female', 'Other'].map(g => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setNewPatient({...newPatient, gender: g})}
                        className={cn(
                          "flex-1 py-3.5 rounded-2xl font-bold transition-all border-2 text-sm",
                          newPatient.gender === g
                            ? "bg-primary border-primary text-white shadow-lg shadow-primary/20"
                            : "bg-slate-50 dark:bg-slate-800 border-transparent text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
                        )}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Residential Address</label>
                  <textarea
                    rows="3"
                    placeholder="Enter locality, city, and state"
                    className="input-field resize-none"
                    value={newPatient.address}
                    onChange={(e) => setNewPatient({...newPatient, address: e.target.value})}
                  />
                </div>

                <div className="flex gap-4 pt-6">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="flex-1 py-4 rounded-2xl font-bold text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    Discard
                  </button>
                  <button
                    type="submit"
                    className="flex-[2] btn-primary shadow-xl shadow-primary/20"
                  >
                    Confirm & Register
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
