"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/admin/Sidebar";
import Navbar from "@/components/admin/Navbar";
import { fetchAppointments, fetchServices, fetchCustomers, fetchBilling, fetchInvoices } from "@/lib/firebase";

// Force dynamic rendering to prevent static generation during build
export const dynamic = 'force-dynamic';

export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [dashboardData, setDashboardData] = useState({
    todayAppointments: 0,
    todayRevenue: 0,
    totalCustomers: 0,
    totalServices: 0,
    totalInvoiceAmount: 0,
    recentAppointments: []
  });
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const currentPage = "Dashboard";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    
    const fetchDashboardStats = async () => {
      try {
        setLoading(true);
        
        // Fetch all data in parallel
        const [appointmentsData, servicesData, customersData, billingData, invoicesData] = await Promise.all([
          fetchAppointments(),
          fetchServices(),
          fetchCustomers(),
          fetchBilling(),
          fetchInvoices()
        ]);

        // Calculate today's appointments
        const today = new Date().toDateString();
        const todayAppointments = appointmentsData ? Object.values(appointmentsData).filter(apt => {
          return apt.date && new Date(apt.date).toDateString() === today;
        }).length : 0;

        // Calculate today's revenue from billing data
        const todayBillingRevenue = billingData ? Object.values(billingData)
          .filter(bill => bill.date && new Date(bill.date).toDateString() === today)
          .reduce((total, bill) => total + (bill.amount || 0), 0) : 0;

        // Calculate today's revenue from invoices
        const todayInvoiceRevenue = invoicesData ? Object.values(invoicesData)
          .filter(invoice => invoice.createdAt && new Date(invoice.createdAt).toDateString() === today)
          .reduce((total, invoice) => total + (invoice.totalPrice || 0), 0) : 0;

        // Total today's revenue
        const todayRevenue = todayBillingRevenue + todayInvoiceRevenue;

        // Count total customers
        const totalCustomers = customersData ? Object.keys(customersData).length : 0;

        // Count total services
        const totalServices = servicesData ? Object.keys(servicesData).length : 0;

        // Get recent appointments (last 5)
        const recentAppointments = appointmentsData ? 
          Object.values(appointmentsData)
            .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
            .slice(0, 5) : [];

        // Calculate total invoice amount
        const totalInvoiceAmount = invoicesData ? Object.values(invoicesData)
          .reduce((total, invoice) => total + (invoice.totalPrice || 0), 0) : 0;

        setDashboardData({
          todayAppointments,
          todayRevenue,
          totalCustomers,
          totalServices,
          totalInvoiceAmount,
          recentAppointments
        });
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, [mounted]);

  useEffect(() => {
    if (!mounted) return;
    
    // Check if admin is logged in using cookies
    const getCookie = (name) => {
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) return parts.pop().split(';').shift();
    };
    
    const isLoggedIn = getCookie("isAdminLoggedIn");
    if (!isLoggedIn) {
      router.push("/admin");
    }
  }, [router, mounted]);

  const handleLogout = () => {
    // Clear the cookie
    document.cookie = "isAdminLoggedIn=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT";
    router.push("/admin");
  };

  // Don't render until component is mounted and data is loaded
  if (!mounted || loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-gray-600">Loading dashboard data...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex lg:h-screen">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} activePage={currentPage} />
      
      {/* Main content */}
      <div className="flex-1 flex flex-col lg:h-screen lg:overflow-y-hidden">
        <Navbar 
          sidebarOpen={sidebarOpen} 
          setSidebarOpen={setSidebarOpen} 
          onLogout={handleLogout} 
          currentPage={currentPage}
        />

        {/* Dashboard content */}
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-3 bg-indigo-100 rounded-full">
                  <span className="text-2xl">📅</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Today's Appointments</p>
                  <p className="text-2xl font-semibold text-gray-900">{dashboardData.todayAppointments}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-full">
                  <span className="text-2xl">💰</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Today's Revenue</p>
                  <p className="text-xs text-gray-500">{new Date().toLocaleDateString()}</p>
                  <p className="text-2xl font-semibold text-gray-900">₹{dashboardData.todayRevenue.toFixed(2)}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-3 bg-purple-100 rounded-full">
                  <span className="text-2xl">✂️</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Services</p>
                  <p className="text-2xl font-semibold text-gray-900">{dashboardData.totalServices}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-3 bg-orange-100 rounded-full">
                  <span className="text-2xl">🧾</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Total Invoice Amount</p>
                  <p className="text-2xl font-semibold text-gray-900">₹{dashboardData.totalInvoiceAmount.toFixed(2)}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Appointments</h3>
                <div className="space-y-4">
                  {dashboardData.recentAppointments.length > 0 ? (
                    dashboardData.recentAppointments.map((appointment, index) => (
                      <div key={index} className="flex items-center justify-between py-3 border-b border-gray-200 last:border-0">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium">
                              {appointment.customerName ? appointment.customerName.split(' ').map(n => n[0]).join('').toUpperCase() : 'NA'}
                            </span>
                          </div>
                          <div className="ml-4">
                            <p className="text-sm font-medium text-gray-900">
                              {appointment.customerName || 'Unknown Customer'}
                            </p>
                            <p className="text-sm text-gray-500">
                              {appointment.serviceName || 'Service'} - {appointment.time || 'N/A'}
                            </p>
                          </div>
                        </div>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          appointment.status === 'confirmed' 
                            ? 'bg-green-100 text-green-800' 
                            : appointment.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {appointment.status || 'Pending'}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <p>No appointments found</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => router.push('/admin/services')}
                    className="p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors text-left"
                  >
                    <span className="text-2xl mb-2 block">✂️</span>
                    <span className="text-sm font-medium text-gray-700">Services</span>
                  </button>
                  <button 
                    onClick={() => router.push('/admin/billing')}
                    className="p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors text-left"
                  >
                    <span className="text-2xl mb-2 block">🧾</span>
                    <span className="text-sm font-medium text-gray-700">Generate Invoice</span>
                  </button>
                  <button 
                    onClick={() => router.push('/admin/appointments')}
                    className="p-4 bg-pink-50 rounded-lg hover:bg-pink-100 transition-colors text-left"
                  >
                    <span className="text-2xl mb-2 block">📅</span>
                    <span className="text-sm font-medium text-gray-700">All Appointments</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
