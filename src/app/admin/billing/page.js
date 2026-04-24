"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/admin/Sidebar";
import Navbar from "@/components/admin/Navbar";
import { database } from "@/lib/firebase";
import { ref, get, push, update, remove, onValue } from "firebase/database";
import html2canvas from "html2canvas";
import { uploadToCloudinary } from "@/lib/cloudinary";

// Force dynamic rendering to prevent static generation during build
export const dynamic = 'force-dynamic';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function Billing() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const [services, setServices] = useState([]);
  const [searchNumber, setSearchNumber] = useState("");
  const [selectedService, setSelectedService] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [showInvoicePreview, setShowInvoicePreview] = useState(false);
  const [currentInvoice, setCurrentInvoice] = useState(null);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [quantity, setQuantity] = useState(1);
  const currentPage = "Billing";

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

    // Fetch invoices from Firebase
    const invoicesRef = ref(database, 'invoices');
    const invoicesUnsubscribe = onValue(invoicesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const invoicesList = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        })).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setInvoices(invoicesList);
      } else {
        setInvoices([]);
      }
    });

    return () => {
      servicesUnsubscribe();
      invoicesUnsubscribe();
    };
  }, [mounted, router]);

  const handleLogout = () => {
    document.cookie = "isAdminLoggedIn=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT";
    router.push("/admin");
  };

  const handleSearch = () => {
    const service = services.find(s => s.serviceNumber.toString() === searchNumber);
    if (service) {
      setSelectedService(service);
    } else {
      toast.error("Service not found with this number");
      setSelectedService(null);
    }
  };

  const generateInvoice = () => {
    if (!selectedService || !customerName || !customerPhone) {
      toast.error("Please fill all fields");
      return;
    }

    const invoice = {
      invoiceNumber: `INV-${Date.now()}`,
      serviceNumber: selectedService.serviceNumber,
      serviceName: selectedService.name,
      servicePrice: selectedService.price,
      quantity: quantity,
      totalPrice: selectedService.price * quantity,
      customerName: customerName,
      customerPhone: customerPhone,
      items: selectedService.items,
      createdAt: new Date().toISOString(),
      status: "pending"
    };

    setCurrentInvoice(invoice);
    setShowInvoicePreview(true);
  };

  const saveInvoice = async () => {
    if (!currentInvoice) return;

    try {
      const invoicesRef = ref(database, 'invoices');
      await push(invoicesRef, currentInvoice);

      // Reset form
      setSelectedService(null);
      setSearchNumber("");
      setCustomerName("");
      setCustomerPhone("");
      setQuantity(1);
      setCurrentInvoice(null);
      setShowInvoicePreview(false);
      setShowInvoiceForm(false);

      toast.success("Invoice saved successfully!");
    } catch (error) {
      console.error("Error saving invoice:", error);
      toast.error("Error saving invoice. Please try again.");
    }
  };

  const printInvoice = () => {
    if (!currentInvoice) return;

    const printContent = `
      <html>
        <head>
          <title>Invoice ${currentInvoice.invoiceNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .invoice-details { margin-bottom: 20px; }
            .service-details { margin-bottom: 20px; }
            .customer-details { margin-bottom: 20px; }
            .total { font-size: 18px; font-weight: bold; margin-top: 20px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Saloon Invoice</h1>
            <p>Invoice #: ${currentInvoice.invoiceNumber}</p>
            <p>Date: ${new Date(currentInvoice.createdAt).toLocaleDateString()}</p>
          </div>
          
          <div class="customer-details">
            <h3>Customer Details</h3>
            <p>Name: ${currentInvoice.customerName}</p>
            <p>Phone: ${currentInvoice.customerPhone}</p>
          </div>
          
          <div class="service-details">
            <h3>Service Details</h3>
            <table>
              <tr>
                <th>Service #</th>
                <th>Service Name</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
              <tr>
                <td>#${currentInvoice.serviceNumber}</td>
                <td>${currentInvoice.serviceName}</td>
                <td>${currentInvoice.quantity}</td>
                <td>₹${currentInvoice.servicePrice}</td>
                <td>₹${currentInvoice.totalPrice}</td>
              </tr>
            </table>
            ${currentInvoice.items && currentInvoice.items.length > 0 ? `
              <h4>Service Includes:</h4>
              <ul>
                ${currentInvoice.items.map(item => `<li>${item}</li>`).join('')}
              </ul>
            ` : ''}
          </div>
          
          <div class="total">
            <p>Total Amount: ₹${currentInvoice.totalPrice}</p>
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
  };

  const deleteInvoice = async (invoiceId) => {
    if (confirm("Are you sure you want to delete this invoice?")) {
      try {
        const invoiceRef = ref(database, `invoices/${invoiceId}`);
        await remove(invoiceRef);
        toast.success("Invoice deleted successfully!");
      } catch (error) {
        console.error("Error deleting invoice:", error);
        toast.error("Error deleting invoice. Please try again.");
      }
    }
  };

  const handleShareOnWhatsApp = async (invoice) => {
    if (!invoice || !invoice.customerPhone) {
      toast.error("Customer phone number required");
      return;
    }

    try {
      const imageUrl = await generateInvoiceImage(invoice);

      if (!imageUrl) {
        toast.error("Failed to generate invoice image");
        return;
      }

      const message = `Hello ${invoice.customerName},

Your invoice ${invoice.invoiceNumber} is ready.

Service: ${invoice.serviceName}
Total: ₹${invoice.totalPrice}

View Invoice:
${imageUrl}

Thank you!`;

      const phone = invoice.customerPhone.replace(/[^0-9]/g, '');

      const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

      window.open(whatsappUrl, '_blank');
      toast.success("Invoice shared on WhatsApp successfully!");

    } catch (error) {
      console.error(error);
      toast.error("Error sharing invoice");
    }
  };

  const generateInvoiceImage = async (invoice) => {
    return new Promise((resolve) => {
      // Create a temporary div for invoice
      const invoiceDiv = document.createElement('div');
      invoiceDiv.style.cssText = `
        position: absolute;
        left: -9999px;
        top: -9999px;
        width: 800px;
        padding: 40px;
        background: white;
        font-family: Arial, sans-serif;
        border: 1px solid #ddd;
      `;

      invoiceDiv.innerHTML = `
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="font-size: 28px; font-weight: bold; color: #000;">Saloon Invoice</h1>
          <p style="color: #000; margin: 5px 0;">Invoice #: ${invoice.invoiceNumber}</p>
          <p style="color: #000; margin: 5px 0;">Date: ${new Date(invoice.createdAt).toLocaleDateString()}</p>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px;">
          <div>
            <h3 style="font-weight: bold; color: #000; margin-bottom: 10px;">Customer Details</h3>
            <p style="color: #000; margin: 5px 0;">Name: ${invoice.customerName}</p>
            <p style="color: #000; margin: 5px 0;">Phone: ${invoice.customerPhone}</p>
          </div>
          <div>
            <h3 style="font-weight: bold; color: #000; margin-bottom: 10px;">Service Details</h3>
            <p style="color: #000; margin: 5px 0;">Service #: #${invoice.serviceNumber}</p>
            <p style="color: #000; margin: 5px 0;">Service: ${invoice.serviceName}</p>
            <p style="color: #000; margin: 5px 0;">Quantity: ${invoice.quantity}</p>
          </div>
        </div>
        
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
          <thead>
            <tr style="background: #f5f5f5;">
              <th style="border: 1px solid #ddd; padding: 12px; text-align: left; color: #000;">Service</th>
              <th style="border: 1px solid #ddd; padding: 12px; text-align: left; color: #000;">Price</th>
              <th style="border: 1px solid #ddd; padding: 12px; text-align: left; color: #000;">Qty</th>
              <th style="border: 1px solid #ddd; padding: 12px; text-align: left; color: #000;">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="border: 1px solid #ddd; padding: 12px; color: #000;">#${invoice.serviceNumber} - ${invoice.serviceName}</td>
              <td style="border: 1px solid #ddd; padding: 12px; color: #000;">₹${invoice.servicePrice}</td>
              <td style="border: 1px solid #ddd; padding: 12px; color: #000;">${invoice.quantity}</td>
              <td style="border: 1px solid #ddd; padding: 12px; color: #000;">₹${invoice.totalPrice}</td>
            </tr>
          </tbody>
        </table>
        
        ${invoice.items && invoice.items.length > 0 ? `
          <div style="margin-bottom: 30px;">
            <h3 style="font-weight: bold; color: #000; margin-bottom: 10px;">Service Includes:</h3>
            <ul style="color: #000; padding-left: 20px;">
              ${invoice.items.map(item => `<li style="margin: 5px 0; color: #000;">${item}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
        
        <div style="text-align: right; margin-top: 30px;">
          <h2 style="font-size: 24px; font-weight: bold; color: #000;">Total: ₹${invoice.totalPrice}</h2>
        </div>
      `;

      document.body.appendChild(invoiceDiv);

      // Use html2canvas to capture the invoice as image
      html2canvas(invoiceDiv, {
        scale: 2,
        useCORS: true,
        allowTaint: true
      }).then(canvas => {
        // Convert to blob and upload to Cloudinary
        canvas.toBlob(async (blob) => {
          try {
            const fileName = `invoice-${invoice.invoiceNumber}.png`;

            const imageUrl = await uploadToCloudinary(blob, fileName);

            document.body.removeChild(invoiceDiv);

            if (!imageUrl) {
              resolve(null);
              return;
            }

            resolve(imageUrl);

          } catch (error) {
            console.error('Upload error:', error);
            document.body.removeChild(invoiceDiv);
            resolve(null);
          }
        }, 'image/png');
      }).catch(error => {
        console.error('Error generating invoice image:', error);
        alert('Error generating invoice image. Please try again.');
        document.body.removeChild(invoiceDiv);
      });
    });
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
              <h1 className="text-3xl font-bold text-gray-900">Billing & Invoices</h1>
            </div>

            {/* Service Search Section */}
            <div className="bg-white rounded-lg shadow mb-6">
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Search Service by Number</h2>
                <div className="flex space-x-4">
                  <input
                    type="text"
                    value={searchNumber}
                    onChange={(e) => setSearchNumber(e.target.value)}
                    placeholder="Enter service number (e.g., 1234)"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
                  />
                  <button
                    onClick={handleSearch}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    Search
                  </button>
                </div>

                {selectedService && (
                  <div className="mt-4 p-4 bg-purple-50 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">{selectedService.name}</h3>
                        <p className="text-2xl font-bold text-purple-600">₹{selectedService.price}</p>
                        <p className="text-sm text-gray-600">Service #: #{selectedService.serviceNumber}</p>
                        {selectedService.items.length > 0 && (
                          <div className="mt-2">
                            <p className="text-sm text-gray-600 font-medium mb-1">Includes:</p>
                            <ul className="list-disc list-inside text-sm text-gray-600">
                              {selectedService.items.map((item, index) => (
                                <li key={index}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => setShowInvoiceForm(true)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Generate Invoice
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Invoices */}
            <div className="bg-white rounded-lg shadow">
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Invoices</h2>
                {invoices.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No invoices found. Generate your first invoice!</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Invoice #
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Customer
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Service
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Amount
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {invoices.map((invoice) => (
                          <tr key={invoice.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {invoice.invoiceNumber}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {invoice.customerName}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              #{invoice.serviceNumber} - {invoice.serviceName}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              ₹{invoice.totalPrice}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(invoice.createdAt).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <button
                                onClick={() => {
                                  setCurrentInvoice(invoice);
                                  setShowInvoicePreview(true);
                                }}
                                className="text-indigo-600 hover:text-indigo-900 mr-3"
                              >
                                View
                              </button>
                              <button
                                onClick={() => deleteInvoice(invoice.id)}
                                className="text-red-600 hover:text-red-900"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Invoice Form Modal */}
            {showInvoiceForm && (
              <div className="fixed inset-0 bg-[#000000a8] bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 w-full max-w-md">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Generate Invoice</h2>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Customer Name
                      </label>
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
                        placeholder="Enter customer name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Customer Phone
                      </label>
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
                        placeholder="Enter phone number"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Quantity
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={quantity}
                        onChange={(e) => setQuantity(parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
                      />
                    </div>

                    <div className="flex space-x-3">
                      <button
                        onClick={generateInvoice}
                        className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                      >
                        Generate Invoice
                      </button>
                      <button
                        onClick={() => {
                          setShowInvoiceForm(false);
                          setCustomerName("");
                          setCustomerPhone("");
                          setQuantity(1);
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

            {/* Invoice Preview Modal */}
            {showInvoicePreview && currentInvoice && (
              <div className="fixed inset-0 bg-[#000000a8] bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-gray-900">Invoice Preview</h2>
                    <button
                      onClick={() => setShowInvoicePreview(false)}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      ×
                    </button>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="text-center mb-6">
                      <h1 className="text-2xl font-bold text-gray-900">Saloon Invoice</h1>
                      <p className="text-gray-600">Invoice #: {currentInvoice.invoiceNumber}</p>
                      <p className="text-gray-600">Date: {new Date(currentInvoice.createdAt).toLocaleDateString()}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Customer Details</h3>
                        <p className="text-gray-600">Name: {currentInvoice.customerName}</p>
                        <p className="text-gray-600">Phone: {currentInvoice.customerPhone}</p>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Service Details</h3>
                        <p className="text-gray-600">Service #: #{currentInvoice.serviceNumber}</p>
                        <p className="text-gray-600">Service: {currentInvoice.serviceName}</p>
                        <p className="text-gray-600">Quantity: {currentInvoice.quantity}</p>
                      </div>
                    </div>

                    <table className="w-full border-collapse mb-6">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="border border-gray-700 text-gray-900 px-4 py-2 text-left">Service</th>
                          <th className="border border-gray-700 text-gray-900 px-4 py-2 text-left">Price</th>
                          <th className="border border-gray-700 text-gray-900 px-4 py-2 text-left">Qty</th>
                          <th className="border border-gray-700 text-gray-900 px-4 py-2 text-left">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="border border-gray-700 text-gray-900 px-4 py-2">
                            #{currentInvoice.serviceNumber} - {currentInvoice.serviceName}
                          </td>
                          <td className="border border-gray-700 text-gray-900 px-4 py-2">₹{currentInvoice.servicePrice}</td>
                          <td className="border border-gray-700 text-gray-900 px-4 py-2">{currentInvoice.quantity}</td>
                          <td className="border border-gray-700 text-gray-900 px-4 py-2">₹{currentInvoice.totalPrice}</td>
                        </tr>
                      </tbody>
                    </table>

                    {currentInvoice.items.length > 0 && (
                      <div className="mb-6">
                        <h3 className="font-semibold text-gray-900 mb-2">Service Includes:</h3>
                        <ul className="list-disc list-inside text-gray-600">
                          {currentInvoice.items.map((item, index) => (
                            <li key={index}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="text-right">
                      <p className="text-xl font-bold text-gray-900">Total: ₹{currentInvoice.totalPrice}</p>
                    </div>
                  </div>

                  <div className="flex space-x-3 mt-6">
                    <button
                      onClick={saveInvoice}
                      className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Save Invoice
                    </button>
                    <button
                      onClick={printInvoice}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Print Invoice
                    </button>
                    <button
                      onClick={() => handleShareOnWhatsApp(currentInvoice)}
                      className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Share on WhatsApp
                    </button>
                    <button
                      onClick={() => setShowInvoicePreview(false)}
                      className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      Close
                    </button>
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
