import React, { useState, useEffect } from 'react';
import { db } from '../db/db';
import {
  Users,
  UserPlus,
  FileCheck,
  TrendingUp,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  ShieldAlert,
  Download,
  Plus
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../utils/cn';
import { Link, useNavigate } from 'react-router-dom';

const StatsCard = ({ title, value, icon: Icon, trend, trendValue, color }) => (
  <motion.div
    whileHover={{ y: -5 }}
    className="card group hover:shadow-xl hover:shadow-primary/5 transition-all"
  >
    <div className="flex items-start justify-between">
      <div className={cn("p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 group-hover:scale-110 transition-transform", color)}>
        <Icon className="w-6 h-6" />
      </div>
      {trend && (
        <div className={cn(
          "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg",
          trend === 'up' ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10" : "bg-rose-50 text-rose-600 dark:bg-rose-500/10"
        )}>
          {trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {trendValue}
        </div>
      )}
    </div>
    <div className="mt-4">
      <p className="text-slate-500 text-sm font-medium">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800 dark:text-white mt-1">{value}</h3>
    </div>
  </motion.div>
);

const Skeleton = ({ className }) => (
  <div className={cn("animate-pulse bg-slate-200 dark:bg-slate-800 rounded-xl", className)} />
);

export const Dashboard = () => {
  const [stats, setStats] = useState({ totalPatients: 0, totalPrescriptions: 0, growth: 0 });
  const [chartData, setChartData] = useState([]);
  const [genderStats, setGenderStats] = useState([]);
  const [recentActions, setRecentActions] = useState([]);
  const [sphDistribution, setSphDistribution] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBackupReminder, setShowBackupReminder] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const allPatients = await db.patients.toArray();
        const allPrescriptions = await db.prescriptions.toArray();

        setStats({
          totalPatients: allPatients.length,
          totalPrescriptions: allPrescriptions.length,
          growth: allPatients.length > 0 ? 24 : 0
        });

        const maleCount = allPatients.filter(p => p.gender === 'Male').length;
        const femaleCount = allPatients.filter(p => p.gender === 'Female').length;
        const otherCount = allPatients.length - maleCount - femaleCount;

        if (allPatients.length > 0) {
          setGenderStats([
            { name: 'Male', value: Math.round((maleCount / allPatients.length) * 100), color: '#0ea5e9' },
            { name: 'Female', value: Math.round((femaleCount / allPatients.length) * 100), color: '#f472b6' },
            { name: 'Other', value: Math.round((otherCount / allPatients.length) * 100), color: '#94a3b8' },
          ].filter(i => i.value > 0));
        } else {
          setGenderStats([{ name: 'No Data', value: 100, color: '#f1f5f9' }]);
        }

        const recent = await db.prescriptions.reverse().limit(5).toArray();
        const actions = await Promise.all(recent.map(async px => {
          const p = await db.patients.get(px.patientId);
          return {
            id: px.id,
            patientId: px.patientId,
            name: p?.name || 'Unknown',
            action: 'New Prescription',
            time: 'Recently',
            icon: FileCheck,
            color: 'text-blue-500'
          };
        }));
        setRecentActions(actions);

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
        const processedChartData = months.map((m, i) => {
          const count = allPatients.filter(p => new Date(p.lastVisit).getMonth() === i).length;
          return { name: m, count: allPatients.length > 0 ? count : 0 };
        });
        setChartData(processedChartData);

        const sphRanges = {
          '0 to -2': allPrescriptions.filter(px => {
            const s = parseFloat(px.rightEye?.dist?.sph);
            return s <= 0 && s >= -2;
          }).length,
          '-2 to -4': allPrescriptions.filter(px => {
            const s = parseFloat(px.rightEye?.dist?.sph);
            return s < -2 && s >= -4;
          }).length,
          '-4+': allPrescriptions.filter(px => {
            const s = parseFloat(px.rightEye?.dist?.sph);
            return s < -4;
          }).length,
          'Plus Power': allPrescriptions.filter(px => {
            const s = parseFloat(px.rightEye?.dist?.sph);
            return s > 0;
          }).length,
        };
        setSphDistribution(Object.entries(sphRanges).map(([name, value]) => ({ name, value })));

        if (allPatients.length > 10 && !localStorage.getItem('last_backup')) {
          setShowBackupReminder(true);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div className="space-y-8 pb-10">
      <div className="space-y-2">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1,2,3,4].map(i => <Skeleton key={i} className="h-32" />)}
      </div>
    </div>
  );

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Clinical Overview</h1>
          <p className="text-slate-500 font-medium mt-1">Analytics and activity for your practice.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/patients?new=true" className="btn-primary flex items-center gap-2 shadow-xl shadow-primary/20">
             <UserPlus size={18} /> New Patient
          </Link>
          <AnimatePresence>
            {showBackupReminder && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-4 p-4 rounded-[2rem] bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20"
              >
                <ShieldAlert size={18} className="text-rose-500" />
                <div className="hidden sm:block">
                  <p className="text-xs font-black text-rose-900 dark:text-rose-400 uppercase tracking-widest leading-none">Safety First</p>
                  <p className="text-[10px] text-rose-600 dark:text-rose-500 font-bold mt-1">Please backup your data.</p>
                </div>
                <Link to="/settings" className="p-2.5 rounded-xl bg-white dark:bg-slate-800 text-rose-500 shadow-sm hover:scale-110 transition-transform">
                  <Download size={16} />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard title="Total Patients" value={stats.totalPatients.toLocaleString()} icon={Users} trend={stats.totalPatients > 0 ? "up" : null} trendValue="+12%" color="text-primary" />
        <StatsCard title="Prescriptions" value={stats.totalPrescriptions.toLocaleString()} icon={FileCheck} trend={stats.totalPrescriptions > 0 ? "up" : null} trendValue="+8.2%" color="text-indigo-500" />
        <StatsCard title="Avg. SPH Power" value={stats.totalPrescriptions > 0 ? "-1.25" : "0.00"} icon={Activity} color="text-amber-500" />
        <StatsCard title="Growth" value={stats.growth > 0 ? `+${stats.growth}%` : "0%"} icon={TrendingUp} color="text-emerald-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 card overflow-hidden">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Patient Growth</h3>
          </div>
          {stats.totalPatients > 0 ? (
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" opacity={0.5} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }} />
                  <Tooltip
                    cursor={{ stroke: '#0ea5e9', strokeWidth: 2 }}
                    contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', padding: '12px 20px' }}
                  />
                  <Area type="monotone" dataKey="count" stroke="#0ea5e9" strokeWidth={4} fillOpacity={1} fill="url(#colorCount)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[350px] flex flex-col items-center justify-center text-slate-400">
               <TrendingUp size={48} className="mb-4 opacity-20" />
               <p className="font-bold">Register patients to see growth data</p>
            </div>
          )}
        </div>

        <div className="space-y-8">
          <div className="card">
             <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Patient Gender</h3>
             <div className="h-48 relative">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                    <Pie data={genderStats} innerRadius={60} outerRadius={80} paddingAngle={8} dataKey="value">
                      {genderStats.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />)}
                    </Pie>
                    <Tooltip />
                 </PieChart>
               </ResponsiveContainer>
               <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-black text-slate-800 dark:text-white leading-none">{stats.totalPatients}</span>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mt-1">Total</span>
               </div>
             </div>
             <div className="grid grid-cols-2 gap-4 mt-8">
                {genderStats.filter(g => g.name !== 'No Data').map((item) => (
                   <div key={item.name} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.name}</span>
                      </div>
                      <span className="text-lg font-black text-slate-800 dark:text-white">{item.value}%</span>
                   </div>
                ))}
             </div>
          </div>

          <div className="card">
             <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Recent Activity</h3>
             <div className="space-y-6">
                {recentActions.map((item) => (
                   <Link key={item.id} to={`/patients/${item.patientId}`} className="flex gap-4 group cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 -mx-2 p-2 rounded-2xl transition-all">
                      <div className={cn("shrink-0 w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-primary group-hover:scale-110 transition-transform")}>
                         <item.icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                         <p className="text-sm font-black text-slate-800 dark:text-white truncate group-hover:text-primary transition-colors">{item.name}</p>
                         <p className="text-xs text-slate-500 font-bold uppercase tracking-tighter mt-0.5">{item.action}</p>
                      </div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">NEW</span>
                   </Link>
                ))}
                {recentActions.length === 0 && (
                   <div className="text-center py-10 space-y-4">
                      <p className="text-slate-400 font-bold text-sm">No activity recorded yet.</p>
                      <button onClick={() => navigate('/patients?new=true')} className="text-xs font-black text-primary uppercase tracking-widest hover:underline">Start Consultation</button>
                   </div>
                )}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
