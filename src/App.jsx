import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { PatientList } from './pages/PatientList';
import { PatientDetail } from './pages/PatientDetail';
import { PrescriptionForm } from './pages/PrescriptionForm';
import { PrescriptionList } from './pages/PrescriptionList';
import { AppointmentList } from './pages/AppointmentList';
import { Settings } from './pages/Settings';
import { Onboarding } from './pages/Onboarding';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import { db } from './db/db';

function App() {
  const [isInitialized, setIsInitialized] = useState(null);

  const checkInitialization = useCallback(async () => {
    console.log("App: checkInitialization called");
    try {
      const profile = await db.settings.get('clinic_profile');
      console.log("App: Clinic profile found:", profile);
      setIsInitialized(!!profile?.initialized);
    } catch (err) {
      console.error("App: DB Init Error:", err);
      setIsInitialized(false);
    }
  }, []);

  useEffect(() => {
    checkInitialization();
  }, [checkInitialization]);

  if (isInitialized === null) {
    return (
      <div className="fixed inset-0 bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <ThemeProvider>
      <ToastProvider>
        <Router>
          {!isInitialized ? (
            <Onboarding onComplete={checkInitialization} />
          ) : (
            <Layout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/patients" element={<PatientList />} />
                <Route path="/patients/:id" element={<PatientDetail />} />
                <Route path="/patients/:patientId/prescriptions/new" element={<PrescriptionForm />} />
                <Route path="/prescriptions" element={<PrescriptionList />} />
                <Route path="/appointments" element={<AppointmentList />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </Layout>
          )}
        </Router>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
