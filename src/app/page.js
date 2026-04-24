"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { fetchServices, saveAppointment } from "@/lib/firebase";

export default function Home() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    service: '',
    date: '',
    time: '',
    message: ''
  });

  // Services state
  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState(null);

  // Form submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [submitError, setSubmitError] = useState('');

  // Fetch services from Firebase on component mount
  useEffect(() => {
    const loadServices = async () => {
      try {
        setServicesLoading(true);
        setServicesError(null);
        const servicesData = await fetchServices();
        
        // Convert object to array if needed
        if (servicesData && typeof servicesData === 'object') {
          const servicesArray = Object.entries(servicesData).map(([id, service]) => ({
            id,
            ...service
          }));
          setServices(servicesArray);
        } else {
          setServices([]);
        }
      } catch (error) {
        console.error("Error loading services:", error);
        setServicesError("Failed to load services. Please try again later.");
      } finally {
        setServicesLoading(false);
      }
    };

    loadServices();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setIsSubmitting(true);
      setSubmitError('');
      setSubmitMessage('');
      
      // Validate form data
      if (!formData.name || !formData.phone || !formData.email || !formData.service || !formData.date || !formData.time) {
        setSubmitError('Please fill in all required fields.');
        return;
      }
      
      // Save appointment to Firebase
      const result = await saveAppointment(formData);
      
      if (result.success) {
        setSubmitMessage('Appointment booked successfully! We will contact you soon.');
        // Reset form
        setFormData({
          name: '',
          phone: '',
          email: '',
          service: '',
          date: '',
          time: '',
          message: ''
        });
        
        // Clear success message after 5 seconds
        setTimeout(() => {
          setSubmitMessage('');
        }, 5000);
      } else {
        setSubmitError('Failed to book appointment. Please try again.');
      }
    } catch (error) {
      console.error('Error booking appointment:', error);
      setSubmitError('An error occurred while booking. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="bg-gradient-to-br from-white via-gray-50 to-white text-gray-900 font-sans min-h-screen">
      {/* Hero Section */}
      <section className="min-h-screen flex flex-col justify-center items-center text-center px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-100 to-indigo-100"></div>
        <div className="relative z-10">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 bg-clip-text text-transparent">
            Luxury Unisex Salon
          </h1>
          <p className="text-gray-600 text-lg md:text-xl max-w-2xl mb-8 leading-relaxed">
            Experience premium grooming, styling, and relaxation for both men & women.
          </p>
          <button 
            onClick={() => {
              const form = document.getElementById('appointment-form');
              form?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-4 rounded-full hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-500/20"
          >
            Book Appointment
          </button>
        </div>
      </section>

      {/* About Section */}
      <section className="py-12 px-6 md:px-20 bg-gradient-to-b from-transparent to-blue-50">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              About Us
            </h2>
            <p className="text-gray-600 text-lg leading-relaxed">
              We provide high-quality salon services with professional stylists.
              Our mission is to make you look and feel your best with personalized care and attention to detail.
            </p>
            <div className="flex gap-4">
              <div className="bg-blue-100 border border-blue-200 rounded-lg p-4">
                <p className="text-2xl font-bold text-blue-600">10+</p>
                <p className="text-gray-500">Years Experience</p>
              </div>
              <div className="bg-indigo-100 border border-indigo-200 rounded-lg p-4">
                <p className="text-2xl font-bold text-indigo-600">5000+</p>
                <p className="text-gray-500">Happy Clients</p>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl blur-xl opacity-20"></div>
            <Image
              src="/image-5.webp"
              alt="Salon"
              width={500}
              height={400}
              className="relative rounded-2xl shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-12 px-6 md:px-20 bg-gradient-to-b from-blue-50 to-transparent">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Our Services
          </h2>
          
          {/* Loading State */}
          {servicesLoading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-600">Loading services...</p>
            </div>
          )}
          
          {/* Error State */}
          {servicesError && (
            <div className="text-center py-12">
              <div className="bg-red-50 border border-red-200 rounded-xl p-6 max-w-md mx-auto">
                <p className="text-red-600">{servicesError}</p>
                <button 
                  onClick={() => window.location.reload()}
                  className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Try Again
                </button>
              </div>
            </div>
          )}
          
          {/* Services Grid */}
          {!servicesLoading && !servicesError && (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-8">
              {services.length > 0 ? (
                services.map((service) => (
                  <div
                    key={service.id}
                    className="group bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-2xl p-8 hover:border-blue-400 transition-all duration-300 hover:transform hover:scale-105 hover:shadow-xl"
                  >
                    {/* Service Icon */}
                    <div className="text-4xl mb-4">
                      {service.icon || "✨"}
                    </div>
                    
                    {/* Service Name */}
                    <h3 className="text-xl font-semibold text-gray-700 group-hover:text-blue-600 transition-colors mb-2">
                      {service.name}
                    </h3>
                    
                    {/* Service Description */}
                    {service.description && (
                      <p className="text-gray-500 text-sm mb-3 line-clamp-2">
                        {service.description}
                      </p>
                    )}
                    
                    {/* Service Price */}
                    {service.price && (
                      <p className="text-blue-600 font-semibold">
                        ₹{service.price}
                      </p>
                    )}
                    
                    {/* Service Duration */}
                    {service.duration && (
                      <p className="text-gray-400 text-sm mt-1">
                        ⏱️ {service.duration} min
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center py-12">
                  <p className="text-gray-500">No services available at the moment.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-12 px-6 md:px-20 bg-gradient-to-b from-transparent to-blue-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Pricing Plans
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: "Basic", price: "₹499", features: ["Hair Cut", "Basic Styling", "10 min"] },
              { name: "Standard", price: "₹999", features: ["Hair Cut & Color", "Facial", "30 min"], featured: true },
              { name: "Premium", price: "₹1999", features: ["Full Service", "Spa Treatment", "60 min"] }
            ].map((plan) => (
              <div
                key={plan.name}
                className={`relative bg-gradient-to-br ${plan.featured ? 'from-blue-100 to-indigo-100 border-blue-400' : 'from-white to-gray-50 border-gray-200'} border rounded-2xl p-8 text-center hover:transform hover:scale-105 transition-all duration-300`}
              >
                {plan.featured && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-1 rounded-full text-sm">
                    Popular
                  </div>
                )}
                <h3 className={`text-2xl font-bold mb-4 ${plan.featured ? 'text-blue-600' : 'text-gray-800'}`}>
                  {plan.name}
                </h3>
                <p className="text-4xl font-bold mb-6 text-gray-900">{plan.price}</p>
                <ul className="space-y-3 mb-8 text-gray-600">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center justify-center gap-2">
                      <span className="text-blue-600">✓</span> {feature}
                    </li>
                  ))}
                </ul>
                <button
                  className={`w-full py-3 rounded-full transition-all duration-300 ${plan.featured ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  Choose Plan
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="py-12 px-6 md:px-20 bg-gradient-to-b from-blue-50 to-transparent">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Gallery
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {/* Image 1 */}
            <div className="relative group overflow-hidden rounded-xl">
              <Image
                src="/image.jpg"
                alt="Gallery Image 1"
                width={300}
                height={300}
                className="w-full h-full p-4 object-cover transform transition-transform duration-300 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300"></div>
            </div>
            
            {/* Image 2 */}
            <div className="relative group overflow-hidden rounded-xl">
              <Image
                src="/image1.webp"
                alt="Gallery Image 2"
                width={300}
                height={300}
                className="w-full object-cover p-4 transform transition-transform duration-300 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300"></div>
            </div>
            
            {/* Image 3 */}
            <div className="relative group overflow-hidden rounded-xl">
              <Image
                src="/image2.png"
                alt="Gallery Image 3"
                width={300}
                height={300}
                className="w-full  object-cover p-4 transform transition-transform duration-300 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300"></div>
            </div>
            
            {/* Image 4 */}
            <div className="relative group overflow-hidden rounded-xl">
              <Image
                src="/image3.jpg"
                alt="Gallery Image 4"
                width={300}
                height={300}
                className="w-full p-4 object-cover transform transition-transform duration-300 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-12 px-6 md:px-20 bg-gradient-to-b from-transparent to-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-8 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Get in Touch
          </h2>
          
          <div className="grid md:grid-cols-2 gap-12">
            {/* Contact Info */}
            <div className="space-y-6">
              <div className="space-y-4">
                <p className="text-gray-600 text-lg flex items-center gap-3">
                  <span className="text-blue-600">📞</span> Call: +91 9876543210
                </p>
                <p className="text-gray-600 text-lg flex items-center gap-3">
                  <span className="text-blue-600">✉️</span> Email: salon@email.com
                </p>
                <p className="text-gray-600 text-lg flex items-center gap-3">
                  <span className="text-blue-600">📍</span> Location: 123 Main Street, City
                </p>
              </div>
            </div>
            
            {/* Appointment Booking Form */}
            <div className="bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-2xl p-6 shadow-lg">
              <h3 className="text-2xl font-semibold mb-6 text-gray-800">Book Appointment</h3>
              <form id="appointment-form" onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-blue-600 text-sm font-medium mb-2">
                      Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all text-sm"
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label className="block text-blue-600 text-sm font-medium mb-2">
                      Phone *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all text-sm"
                      placeholder="+91 9876543210"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-blue-600 text-sm font-medium mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all text-sm"
                    placeholder="your@email.com"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-blue-600 text-sm font-medium mb-2">
                      Service *
                    </label>
                    <select
                      name="service"
                      value={formData.service}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all text-sm"
                    >
                      <option value="">Choose service</option>
                      {servicesLoading ? (
                        <option value="" disabled>Loading services...</option>
                      ) : services.length > 0 ? (
                        services.map((service) => (
                          <option key={service.id} value={service.name}>
                            {service.name} {service.price ? `(₹${service.price})` : ""}
                          </option>
                        ))
                      ) : (
                        <option value="" disabled>No services available</option>
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="block text-blue-600 text-sm font-medium mb-2">
                      Date *
                    </label>
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all text-sm"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-blue-600 text-sm font-medium mb-2">
                    Time *
                  </label>
                  <input
                    type="time"
                    name="time"
                    value={formData.time}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all text-sm"
                  />
                </div>
                
                {/* Success Message */}
                {submitMessage && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                    <p className="text-green-600 font-medium">{submitMessage}</p>
                  </div>
                )}
                
                {/* Error Message */}
                {submitError && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                    <p className="text-red-600 font-medium">{submitError}</p>
                  </div>
                )}
                
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full py-3 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg font-semibold ${
                    isSubmitting 
                      ? 'bg-gray-400 text-gray-200 cursor-not-allowed' 
                      : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-blue-500/20'
                  }`}
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Booking...
                    </span>
                  ) : (
                    'Book Appointment'
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-gray-50 border-t border-gray-200 text-center">
        <p className="text-gray-600 mb-4">© 2026 Unisex Salon. All rights reserved.</p>
        <div className="flex justify-center gap-6 text-gray-500">
          <span className="hover:text-blue-600 transition-colors cursor-pointer">Facebook</span>
          <span className="hover:text-blue-600 transition-colors cursor-pointer">Instagram</span>
          <span className="hover:text-blue-600 transition-colors cursor-pointer">Twitter</span>
        </div>
      </footer>
    </div>
  );
}
