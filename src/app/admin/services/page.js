"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/admin/Sidebar";
import Navbar from "@/components/admin/Navbar";
import { database } from "@/lib/firebase";
import { ref, get, push, update, remove, onValue } from "firebase/database";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Force dynamic rendering to prevent static generation during build
export const dynamic = 'force-dynamic';

export default function ServicesManagement() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const [services, setServices] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [serviceItems, setServiceItems] = useState([]);
  const [showItemForm, setShowItemForm] = useState(false);
  const [newItem, setNewItem] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    items: [] // Start with empty array for dropdown selection
  });
  const currentPage = "Services";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    // Check if admin is logged in
    const getCookie = (name) => {
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) return parts.pop().split(';').shift();
    };

    const isLoggedIn = getCookie("isAdminLoggedIn");
    if (!isLoggedIn) {
      router.push("/admin");
      return;
    }

    // Fetch services from Firebase
    const servicesRef = ref(database, 'services');
    const servicesUnsubscribe = onValue(servicesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const servicesList = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        }));
        setServices(servicesList);
      } else {
        setServices([]);
      }
    });

    // Fetch service items from Firebase
    const itemsRef = ref(database, 'serviceItems');
    const itemsUnsubscribe = onValue(itemsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const itemsList = Object.keys(data).map(key => ({
          id: key,
          name: data[key]
        }));
        setServiceItems(itemsList);
      } else {
        setServiceItems([]);
      }
    });

    return () => {
      servicesUnsubscribe();
      itemsUnsubscribe();
    };
  }, [mounted, router]);

  const handleLogout = () => {
    document.cookie = "isAdminLoggedIn=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT";
    router.push("/admin");
  };

  const handleAddItem = async () => {
    if (newItem.trim() === "") return;

    try {
      const itemsRef = ref(database, 'serviceItems');
      await push(itemsRef, newItem.trim());
      setNewItem("");
      setShowItemForm(false);
      toast.success("Item added successfully!");
    } catch (error) {
      console.error("Error adding item:", error);
      toast.error("Error adding item. Please try again.");
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (confirm("Are you sure you want to delete this item?")) {
      try {
        const itemRef = ref(database, `serviceItems/${itemId}`);
        await remove(itemRef);
      } catch (error) {
        console.error("Error deleting item:", error);
        toast.error("Error deleting item. Please try again.");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const serviceData = {
        name: formData.name,
        price: parseFloat(formData.price),
        items: formData.items, // Now using selected items from dropdown
        serviceNumber: editingService ? editingService.serviceNumber : generateUniqueServiceNumber(),
        createdAt: editingService ? editingService.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      if (editingService) {
        // Update existing service
        const serviceRef = ref(database, `services/${editingService.id}`);
        await update(serviceRef, serviceData);
      } else {
        // Add new service
        const servicesRef = ref(database, 'services');
        await push(servicesRef, serviceData);
      }

      // Reset form
      setFormData({ name: "", price: "", items: [] });
      setShowForm(false);
    } catch (error) {
      console.error("Error saving service:", error);
      toast.error("Error saving service. Please try again.");
    }
  };

  const handleEdit = (service) => {
    setEditingService(service);
    setFormData({
      name: service.name,
      price: service.price.toString(),
      items: service.items || []
    });
    setShowForm(true);
  };

  const handleDelete = async (serviceId) => {
    if (confirm("Are you sure you want to delete this service?")) {
      try {
        const serviceRef = ref(database, `services/${serviceId}`);
        await remove(serviceRef);
      } catch (error) {
        console.error("Error deleting service:", error);
        toast.error("Error deleting service. Please try again.");
      }
    }
  };

  const handleItemSelection = (selectedItems) => {
    setFormData({ ...formData, items: selectedItems });
  };

  const generateUniqueServiceNumber = () => {
    // Generate a random 4-digit number (1000-9999)
    return Math.floor(1000 + Math.random() * 9000);
  };

  // Don't render until component is mounted
  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gray-100 flex lg:h-screen">
        <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} activePage={currentPage} />

        <div className="flex-1 flex flex-col lg:h-screen lg:overflow-y-hidden">
          <Navbar
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            onLogout={handleLogout}
            currentPage={currentPage}
          />

          <main className="flex-1 p-6 overflow-y-auto">
            <div className="mb-6">
              <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900">Services Management</h1>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setShowItemForm(true)}
                    className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                  >
                    Add Item
                  </button>
                  <button
                    onClick={() => {
                      setShowForm(true);
                      setEditingService(null);
                      setFormData({ name: "", price: "", items: [] });
                    }}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    Add New Service
                  </button>
                </div>
              </div>
            </div>

            {/* Services List */}
            <div className="bg-white rounded-lg shadow">
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">All Services</h2>
                {services.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No services found. Add your first service!</p>
                ) : (
                  <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
                    {services.map((service) => (
                      <div key={service.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-3">
                              <h3 className="text-lg font-medium text-gray-900">{service.name}</h3>
                              <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded text-sm font-medium">
                                #{service.serviceNumber}
                              </span>
                            </div>
                            <p className="text-2xl font-bold text-purple-600 mt-1">₹{service.price}</p>
                            <div className="mt-2">
                              <p className="text-sm text-gray-600 font-medium mb-1">Includes:</p>
                              <ul className="list-disc list-inside text-sm text-gray-600">
                                {service.items.map((item, index) => (
                                  <li key={index}>{item}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                          <div className="flex space-x-2 ml-4">
                            <button
                              onClick={() => handleEdit(service)}
                              className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors flex items-center"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDelete(service.id)}
                              className="p-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors flex items-center"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Add/Edit Service Modal */}
            {showForm && (
              <div className="fixed inset-0 bg-[#000000a8] bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">
                    {editingService ? "Edit Service" : "Add New Service"}
                  </h2>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Service Name
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
                        placeholder="e.g., Haircut, Shaving, etc."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Price (₹)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
                        placeholder="25.00"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Select Service Item
                      </label>
                      <select
                        value={formData.items[0] || ""}
                        onChange={(e) => {
                          const selectedItem = e.target.value;
                          handleItemSelection(selectedItem ? [selectedItem] : []);
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
                      >
                        <option value="">Select an item...</option>
                        {serviceItems.length === 0 ? (
                          <option value="" disabled>No items available. Add service items first!</option>
                        ) : (
                          serviceItems.map((item) => (
                            <option key={item.id} value={item.name}>
                              {item.name}
                            </option>
                          ))
                        )}
                      </select>
                      {formData.items.length > 0 && (
                        <div className="mt-2">
                          <p className="text-sm text-gray-600">Selected item:</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {formData.items.map((item, index) => (
                              <span key={index} className="bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs">
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex space-x-3 pt-4">
                      <button
                        type="submit"
                        className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                      >
                        {editingService ? "Update Service" : "Add Service"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowForm(false);
                          setEditingService(null);
                          setFormData({ name: "", price: "", items: [] });
                        }}
                        className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Add Service Item Modal */}
            {showItemForm && (
              <div className="fixed inset-0 bg-[#000000a8] bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 w-full max-w-md">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Add Service Item</h2>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Item Name
                      </label>
                      <input
                        type="text"
                        value={newItem}
                        onChange={(e) => setNewItem(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
                        placeholder="e.g., Hair wash, styling, etc."
                      />
                    </div>

                    <div className="flex space-x-3">
                      <button
                        onClick={handleAddItem}
                        className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Add Item
                      </button>
                      <button
                        onClick={() => {
                          setShowItemForm(false);
                          setNewItem("");
                        }}
                        className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />
    </>
  );
}
