import React, { useState, useEffect } from 'react';
import { db } from '../db/db';
import {
  FileCheck,
  Search,
  Eye,
  Trash2,
  Calendar,
  User,
  ArrowRight
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

export const PrescriptionList = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPrescriptions = async () => {
      const all = await db.prescriptions.toArray();
      const enriched = await Promise.all(all.map(async px => {
        const patient = await db.patients.get(px.patientId);
        return { ...px, patientName: patient?.name || 'Unknown' };
      }));
      setPrescriptions(enriched.reverse());
      setLoading(false);
    };
    fetchPrescriptions();
  }, []);

  const filtered = prescriptions.filter(px =>
    px.patientName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-10">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Prescription Archive</h1>
        <p className="text-slate-500 font-medium mt-0.5">Historical records of all patient prescriptions.</p>
      </div>

      <div className="relative w-full md:w-96">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
        <input
          type="text"
          placeholder="Search by patient name..."
          className="input-field pl-11 !bg-white dark:!bg-slate-900 border border-slate-100 dark:border-slate-800"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="card overflow-hidden !p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50">
                <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Patient</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Date</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Power (R/L)</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Lens Type</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
              {filtered.map((px) => (
                <tr key={px.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                  <td className="px-6 py-4">
                    <Link to={`/patients/${px.patientId}`} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                        {px.patientName[0]}
                      </div>
                      <span className="font-bold text-slate-700 dark:text-slate-200 group-hover:text-primary transition-colors">{px.patientName}</span>
                    </Link>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-slate-500">{format(new Date(px.date), 'dd MMM yyyy')}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">R: {px.rightEye.dist.sph}</span>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">L: {px.leftEye.dist.sph}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-black text-slate-500 uppercase tracking-tighter">
                      {px.lensType}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => navigate(`/patients/${px.patientId}`)}
                      className="p-2 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-xl transition-all"
                    >
                      <ArrowRight size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && !loading && (
             <div className="py-20 text-center space-y-3">
                <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-3xl flex items-center justify-center mx-auto">
                   <FileCheck size={32} className="text-slate-200" />
                </div>
                <p className="text-slate-400 font-bold">No prescriptions found</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};
