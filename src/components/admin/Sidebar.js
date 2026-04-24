export default function Sidebar({ sidebarOpen, setSidebarOpen, activePage }) {
  const menuItems = [
    { name: "Dashboard", icon: "🏠", href: "/admin/dashboard" },
    { name: "Services", icon: "✂️", href: "/admin/services" },
    { name: "Billing", icon: "🧾", href: "/admin/billing" },
    { name: "Appointments", icon: "📅", href: "/admin/appointments" },
  ];

  return (
    <>
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="absolute inset-0 bg-gray-600 opacity-75"></div>
        </div>
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 lg:h-screen lg:overflow-y-hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-center h-16 px-4 bg-purple-600">
          <h1 className="text-white text-xl font-bold">Saloon Admin</h1>
        </div>
        <nav className="mt-8 h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="px-4 space-y-2 pb-8">
            {menuItems.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className={`flex items-center px-4 py-3 rounded-lg transition-colors ${
                  activePage === item.name
                    ? "bg-purple-100 text-purple-700"
                    : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <span className="text-xl mr-3">{item.icon}</span>
                <span className="font-medium">{item.name}</span>
              </a>
            ))}
          </div>
        </nav>
      </div>
    </>
  );
}
