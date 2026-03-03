import Dexie from 'dexie';

export const db = new Dexie('OptometristDB');

db.version(3).stores({
  patients: '++id, name, phone, age, gender, lastVisit',
  prescriptions: '++id, patientId, date, [patientId+date]',
  settings: 'id, clinicName, address, phone, logo, signature, themeColor, format, initialized, doctorName, doctorPhoto',
  appointments: '++id, patientId, date, status'
});

export const initSettings = async () => {
  // We handle initialization via the Onboarding flow now
  return Promise.resolve();
};
