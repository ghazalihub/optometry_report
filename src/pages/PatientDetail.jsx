import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db } from '../db/db';
import {
  ArrowLeft,
  Calendar,
  Phone,
  Mail,
  MapPin,
  Plus,
  History,
  FileText,
  TrendingUp,
  ExternalLink,
  Edit2,
  Trash2,
  Share2,
  MessageSquare,
  Download
} from 'lucide-react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { cn } from '../utils/cn';
import { generatePrescriptionPDF } from '../utils/pdfUtils';

export const PatientDetail = () => {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [prescriptions, setPrescriptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [powerHistory, setPowerHistory] = useState([]);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        const patientData = await db.patients.get(parseInt(id));
        setPatient(patientData);

        const settingsData = await db.settings.get('clinic_profile');
        setSettings(settingsData);

        const patientPrescriptions = await db.prescriptions
          .where('patientId')
          .equals(parseInt(id))
          .reverse()
          .toArray();
        setPrescriptions(patientPrescriptions);

        // Process power history for chart
        const history = [...patientPrescriptions].reverse().map(px => ({
          date: format(new Date(px.date), 'MMM dd, yy'),
          rightSph: parseFloat(px.rightEye?.dist?.sph) || 0,
          leftSph: parseFloat(px.leftEye?.dist?.sph) || 0,
          rightCyl: parseFloat(px.rightEye?.dist?.cyl) || 0,
          leftCyl: parseFloat(px.leftEye?.dist?.cyl) || 0,
        }));
        setPowerHistory(history);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPatientData();
  }, [id]);

  const handleShareWhatsApp = (px) => {
    const message = `Hello ${patient.name}, your prescription from EliteVision is ready.\n\n` +
      `Right Eye: SPH ${px.rightEye?.dist?.sph || '0.00'}, CYL ${px.rightEye?.dist?.cyl || '0.00'}, AXIS ${px.rightEye?.dist?.axis || '--'}\n` +
      `Left Eye: SPH ${px.leftEye?.dist?.sph || '0.00'}, CYL ${px.leftEye?.dist?.cyl || '0.00'}, AXIS ${px.leftEye?.dist?.axis || '--'}\n` +
      `Lens Type: ${px.lensType}\n\n` +
      `Thank you for choosing EliteVision.`;

    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/${patient.phone.replace(/\D/g, '')}?text=${encoded}`, '_blank');
  };

  const handleDownloadPDF = async (px) => {
    if (!settings) return;
    await generatePrescriptionPDF(patient, px, settings);
  };

  if (isLoading) return <div className="h-[60vh] flex items-center justify-center text-slate-500 font-bold">Loading Patient Details...</div>;
  if (!patient) return <div className="p-10 text-center text-slate-500 font-bold">Patient not found</div>;

  return (
    <div className="space-y-8 pb-10">
      {/* Back & Actions */}
      <div className="flex items-center justify-between">
         <Link to="/patients" className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-bold transition-all group">
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            Back to Patients
         </Link>
         <div className="flex items-center gap-3">
            <button className="bg-white border border-slate-200 text-slate-700 font-bold px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-slate-50 transition-all shadow-sm">
               <Edit2 className="w-4 h-4" />
               Edit Profile
            </button>
            <button className="bg-white border border-slate-200 text-rose-500 font-bold px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-rose-50 transition-all shadow-sm">
               <Trash2 className="w-4 h-4" />
               Delete
            </button>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Profile Card */}
        <div className="space-y-8 lg:sticky lg:top-28 h-fit">
          <div className="card text-center p-8">
             <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-tr from-primary to-medical-accent p-[3px] shadow-xl shadow-primary/20">
                <div className="w-full h-full bg-white rounded-[21px] flex items-center justify-center font-bold text-3xl text-primary">
                   {patient.name.charAt(0)}
                </div>
             </div>
             <h2 className="text-2xl font-bold text-slate-900 mt-6">{patient.name}</h2>
             <p className="text-sm text-slate-500 font-medium">Patient ID: #PAT-{patient.id.toString().padStart(4, '0')}</p>

             <div className="mt-8 space-y-4 text-left">
                <div className="flex items-center gap-4 text-sm text-slate-600 font-medium bg-slate-50 p-3 rounded-2xl border border-slate-100/50">
                   <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                      <Phone className="w-4 h-4 text-primary" />
                   </div>
                   <div className="flex flex-col">
                      <span className="text-[10px] uppercase font-bold text-slate-400">Phone</span>
                      {patient.phone}
                   </div>
                </div>
                <div className="flex items-center gap-4 text-sm text-slate-600 font-medium bg-slate-50 p-3 rounded-2xl border border-slate-100/50">
                   <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                      <Calendar className="w-4 h-4 text-indigo-500" />
                   </div>
                   <div className="flex flex-col">
                      <span className="text-[10px] uppercase font-bold text-slate-400">Age / Gender</span>
                      {patient.age} years • {patient.gender}
                   </div>
                </div>
                <div className="flex items-center gap-4 text-sm text-slate-600 font-medium bg-slate-50 p-3 rounded-2xl border border-slate-100/50">
                   <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                      <MapPin className="w-4 h-4 text-rose-500" />
                   </div>
                   <div className="flex flex-col">
                      <span className="text-[10px] uppercase font-bold text-slate-400">Address</span>
                      {patient.address || 'No address provided'}
                   </div>
                </div>
             </div>

             <Link to={`/patients/${id}/prescriptions/new`} className="w-full bg-primary hover:bg-primary-dark text-white font-bold px-6 py-3 rounded-2xl flex items-center justify-center gap-2 mt-8 transition-all shadow-lg shadow-primary/25">
                <Plus className="w-5 h-5" />
                New Prescription
             </Link>
          </div>

          <div className="card">
             <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-500" />
                Quick Stats
             </h3>
             <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                   <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total Visits</p>
                   <p className="text-xl font-black text-slate-800 mt-1">{prescriptions.length}</p>
                </div>
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                   <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Stability</p>
                   <p className="text-xl font-black text-emerald-600 mt-1">High</p>
                </div>
             </div>
          </div>
        </div>

        {/* Right Column: History & Power Changes */}
        <div className="lg:col-span-2 space-y-8">
           {/* Power Change Analytics */}
           <div className="card">
              <div className="flex items-center justify-between mb-8">
                 <div>
                    <h3 className="text-lg font-bold text-slate-800">Power Progression</h3>
                    <p className="text-sm text-slate-500">Visualizing SPH changes over time.</p>
                 </div>
                 <div className="flex gap-2">
                    <button className="px-3 py-1.5 bg-primary text-white text-[11px] font-bold rounded-lg shadow-lg shadow-primary/20">SPH</button>
                    <button className="px-3 py-1.5 bg-slate-50 text-slate-500 text-[11px] font-bold rounded-lg hover:bg-slate-100">CYL</button>
                 </div>
              </div>
              <div className="h-[300px] w-full">
                 <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={powerHistory}>
                       <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                       <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 500, fill: '#94a3b8' }} />
                       <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 500, fill: '#94a3b8' }} />
                       <Tooltip
                         contentStyle={{ backgroundColor: '#fff', borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                       />
                       <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', paddingBottom: '20px' }} />
                       <Line type="monotone" dataKey="rightSph" name="Right Eye" stroke="#0ea5e9" strokeWidth={3} dot={{ fill: '#0ea5e9', strokeWidth: 2, r: 4 }} activeDot={{ r: 6, strokeWidth: 0 }} />
                       <Line type="monotone" dataKey="leftSph" name="Left Eye" stroke="#f472b6" strokeWidth={3} dot={{ fill: '#f472b6', strokeWidth: 2, r: 4 }} activeDot={{ r: 6, strokeWidth: 0 }} />
                    </LineChart>
                 </ResponsiveContainer>
              </div>
           </div>

           {/* Visit History Timeline */}
           <div className="card">
              <h3 className="text-lg font-bold text-slate-800 mb-8 flex items-center gap-2">
                 <History className="w-5 h-5 text-indigo-500" />
                 Visit History
              </h3>
              <div className="space-y-8 relative before:absolute before:left-[17px] before:top-2 before:bottom-0 before:w-[2px] before:bg-slate-100">
                 {prescriptions.length === 0 ? (
                    <div className="text-center py-10">
                       <p className="text-slate-500 font-medium">No prescription history found.</p>
                       <Link to={`/patients/${id}/prescriptions/new`} className="text-primary text-sm font-bold mt-2 inline-block">Create first record</Link>
                    </div>
                 ) : (
                    prescriptions.map((px, index) => (
                      <div key={px.id} className="relative pl-12 group">
                         <div className={cn(
                           "absolute left-0 top-1.5 w-9 h-9 rounded-xl flex items-center justify-center transition-all z-10 shadow-sm",
                           index === 0 ? "bg-primary text-white shadow-primary/20" : "bg-white border-2 border-slate-100 text-slate-400 group-hover:border-primary/30 group-hover:text-primary"
                         )}>
                            <FileText className="w-4 h-4" />
                         </div>
                         <div className="card p-6 border-slate-100 group-hover:border-primary/20 group-hover:shadow-lg group-hover:shadow-primary/5 transition-all">
                            <div className="flex items-start justify-between">
                               <div>
                                  <p className="text-sm font-bold text-slate-800">{format(new Date(px.date), 'MMMM dd, yyyy')}</p>
                                  <p className="text-xs text-slate-500 font-medium mt-1">Prescription Ref: #PRE-{px.id.toString().padStart(5, '0')}</p>
                               </div>
                               <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => handleDownloadPDF(px)}
                                    className="p-2 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-all"
                                    title="Download PDF"
                                  >
                                     <Download className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleShareWhatsApp(px)}
                                    className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-lg transition-all"
                                    title="Share on WhatsApp"
                                  >
                                     <MessageSquare className="w-4 h-4" />
                                  </button>
                               </div>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                               <div className="bg-slate-50/50 p-3 rounded-xl">
                                  <p className="text-[10px] uppercase font-bold text-slate-400">Right Eye</p>
                                  <p className="text-sm font-bold text-slate-800 mt-1">{px.rightEye?.dist?.sph || '0.00'}</p>
                               </div>
                               <div className="bg-slate-50/50 p-3 rounded-xl">
                                  <p className="text-[10px] uppercase font-bold text-slate-400">Left Eye</p>
                                  <p className="text-sm font-bold text-slate-800 mt-1">{px.leftEye?.dist?.sph || '0.00'}</p>
                               </div>
                               <div className="bg-slate-50/50 p-3 rounded-xl">
                                  <p className="text-[10px] uppercase font-bold text-slate-400">Lens Type</p>
                                  <p className="text-sm font-bold text-slate-800 mt-1">{px.lensType}</p>
                               </div>
                               <div className="bg-slate-50/50 p-3 rounded-xl">
                                  <p className="text-[10px] uppercase font-bold text-slate-400">Status</p>
                                  <p className="text-sm font-bold text-emerald-600 mt-1">Dispensed</p>
                               </div>
                            </div>
                         </div>
                      </div>
                    ))
                 )}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
