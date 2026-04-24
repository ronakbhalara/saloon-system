import { initializeApp } from "firebase/app";
import { getDatabase, ref, get, child, push, set } from "firebase/database";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Initialize Firebase only if all required config is available
let app;
let database;

if (typeof window !== 'undefined' && firebaseConfig.projectId) {
  try {
    app = initializeApp(firebaseConfig);
    database = getDatabase(app);
  } catch (error) {
    console.error('Firebase initialization error:', error);
  }
}

// Service functions for dashboard data
export const fetchDashboardData = async () => {
  if (!database) {
    console.warn('Firebase not initialized');
    return null;
  }
  
  try {
    const dbRef = ref(database);
    const snapshot = await get(dbRef);
    
    if (snapshot.exists()) {
      const data = snapshot.val();
      return data;
    } else {
      console.log("No data available");
      return null;
    }
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    return null;
  }
};

export const fetchAppointments = async () => {
  if (!database) {
    console.warn('Firebase not initialized');
    return {};
  }
  
  try {
    const appointmentsRef = ref(database, 'appointments');
    const snapshot = await get(appointmentsRef);
    
    if (snapshot.exists()) {
      return snapshot.val();
    } else {
      return {};
    }
  } catch (error) {
    console.error("Error fetching appointments:", error);
    return {};
  }
};

export const fetchServices = async () => {
  if (!database) {
    console.warn('Firebase not initialized');
    return {};
  }
  
  try {
    const servicesRef = ref(database, 'services');
    const snapshot = await get(servicesRef);
    
    if (snapshot.exists()) {
      return snapshot.val();
    } else {
      return {};
    }
  } catch (error) {
    console.error("Error fetching services:", error);
    return {};
  }
};

export const fetchCustomers = async () => {
  if (!database) {
    console.warn('Firebase not initialized');
    return {};
  }
  
  try {
    const customersRef = ref(database, 'customers');
    const snapshot = await get(customersRef);
    
    if (snapshot.exists()) {
      return snapshot.val();
    } else {
      return {};
    }
  } catch (error) {
    console.error("Error fetching customers:", error);
    return {};
  }
};

export const fetchBilling = async () => {
  if (!database) {
    console.warn('Firebase not initialized');
    return {};
  }
  
  try {
    const billingRef = ref(database, 'billing');
    const snapshot = await get(billingRef);
    
    if (snapshot.exists()) {
      return snapshot.val();
    } else {
      return {};
    }
  } catch (error) {
    console.error("Error fetching billing:", error);
    return {};
  }
};

export const fetchInvoices = async () => {
  if (!database) {
    console.warn('Firebase not initialized');
    return {};
  }
  
  try {
    const invoicesRef = ref(database, 'invoices');
    const snapshot = await get(invoicesRef);
    
    if (snapshot.exists()) {
      return snapshot.val();
    } else {
      return {};
    }
  } catch (error) {
    console.error("Error fetching invoices:", error);
    return {};
  }
};

export const saveAppointment = async (appointmentData) => {
  if (!database) {
    console.warn('Firebase not initialized');
    return { success: false, error: 'Firebase not initialized' };
  }
  
  try {
    const appointmentsRef = ref(database, 'appointments');
    const newAppointmentRef = push(appointmentsRef);
    
    const appointment = {
      ...appointmentData,
      id: newAppointmentRef.key,
      createdAt: new Date().toISOString(),
      status: 'pending',
      timestamp: Date.now()
    };
    
    await set(newAppointmentRef, appointment);
    return { success: true, id: newAppointmentRef.key, appointment };
  } catch (error) {
    console.error("Error saving appointment:", error);
    return { success: false, error: error.message };
  }
};

export { database };
