import Link from "next/link";

export default function Home() {
  const modules = [
    {
      id: 'dairy',
      name: 'Dairy Farming',
      swahili: 'Mziwa',
      description: 'Track milk production, cow records, and farm expenses with AI-powered insights',
      features: ['Production tracking', 'Cow management', 'Sales channels', 'Cost per liter analysis']
    },
    {
      id: 'retail',
      name: 'Retail Shop',
      swahili: 'Duka',
      description: 'Manage inventory, sales, and customer credit seamlessly',
      features: ['Inventory management', 'Credit tracking', 'Sales reports', 'Stock alerts']
    },
    {
      id: 'mama_mboga',
      name: 'Mama Mboga',
      swahili: 'Grocery/Vegetables',
      description: 'Track daily purchases, sales, and minimize wastage with smart recommendations',
      features: ['Daily operations', 'Wastage tracking', 'Profit analysis', 'Price predictions']
    },
    {
      id: 'salon',
      name: 'Salon/Barbershop',
      swahili: 'Salon',
      description: 'Manage services, appointments, and staff performance efficiently',
      features: ['Service tracking', 'Appointments', 'Staff management', 'Performance analytics']
    }
  ];

  const getModuleIcon = (moduleId: string) => {
    const icons: Record<string, JSX.Element> = {
      dairy: (
        <svg className="w-12 h-12 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
      retail: (
        <svg className="w-12 h-12 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      mama_mboga: (
        <svg className="w-12 h-12 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      salon: (
        <svg className="w-12 h-12 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      )
    };
    return icons[moduleId] || icons.dairy;
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Navigation */}
      <nav className="border-b border-orange-500/20 bg-black/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="text-2xl font-bold bg-gradient-to-r from-orange-500 to-orange-300 bg-clip-text text-transparent">
                BizWrapped AI
              </div>
              <span className="text-xs bg-orange-500/20 text-orange-400 px-2 py-1 rounded-full font-medium border border-orange-500/30">BETA</span>
            </div>
            <div className="flex gap-4">
              <Link href="/login" className="px-4 py-2 text-white hover:text-orange-400 font-medium transition-colors">
                Login
              </Link>
              <Link href="/register" className="px-6 py-2 bg-orange-500 text-black rounded-lg hover:bg-orange-400 transition-colors font-bold shadow-lg shadow-orange-500/50">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 tracking-tight">
            Smart Business Management
            <span className="block bg-gradient-to-r from-orange-500 via-orange-400 to-orange-300 bg-clip-text text-transparent mt-2 animate-pulse">
              Powered by AI
            </span>
          </h1>
          <p className="text-xl text-gray-400 mb-8 leading-relaxed">
            The only business platform built specifically for Kenyan SMEs. Track your operations, get AI insights, and grow your business with confidence.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register" className="px-8 py-4 bg-orange-500 text-black rounded-lg hover:bg-orange-400 transition-all font-bold text-lg shadow-2xl shadow-orange-500/50 hover:shadow-orange-400/60 hover:scale-105">
              Start Free Today
            </Link>
            <a href="#modules" className="px-8 py-4 border-2 border-orange-500 text-orange-400 rounded-lg hover:bg-orange-500/10 transition-colors font-bold text-lg">
              Explore Modules
            </a>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-20 max-w-4xl mx-auto">
          <div className="text-center bg-white/5 rounded-xl p-6 border border-orange-500/20 hover:border-orange-500/50 transition-all">
            <div className="text-4xl font-bold text-orange-500">4</div>
            <div className="text-gray-400 mt-2">Business Modules</div>
          </div>
          <div className="text-center bg-white/5 rounded-xl p-6 border border-orange-500/20 hover:border-orange-500/50 transition-all">
            <div className="text-4xl font-bold text-orange-400">AI</div>
            <div className="text-gray-400 mt-2">Powered Insights</div>
          </div>
          <div className="text-center bg-white/5 rounded-xl p-6 border border-orange-500/20 hover:border-orange-500/50 transition-all">
            <div className="text-4xl font-bold text-orange-300">100%</div>
            <div className="text-gray-400 mt-2">Made for Kenya</div>
          </div>
          <div className="text-center bg-white/5 rounded-xl p-6 border border-orange-500/20 hover:border-orange-500/50 transition-all">
            <div className="text-4xl font-bold text-orange-500">Free</div>
            <div className="text-gray-400 mt-2">To Get Started</div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-black text-center text-black mb-12">
            Why BizWrapped AI?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 bg-black rounded-xl border-2 border-orange-500/30 hover:border-orange-500 hover:shadow-2xl hover:shadow-orange-500/20 transition-all group">
              <svg className="w-12 h-12 text-orange-500 mb-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              <h3 className="text-xl font-bold mb-2 text-white">AI-Powered Insights</h3>
              <p className="text-gray-400">Get personalized recommendations using Google Gemini AI to optimize your business operations and maximize profits.</p>
            </div>
            <div className="p-6 bg-black rounded-xl border-2 border-orange-500/30 hover:border-orange-500 hover:shadow-2xl hover:shadow-orange-500/20 transition-all group">
              <svg className="w-12 h-12 text-orange-500 mb-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <h3 className="text-xl font-bold mb-2 text-white">Real-Time Analytics</h3>
              <p className="text-gray-400">Track sales, expenses, and profitability in real-time with beautiful dashboards and actionable reports.</p>
            </div>
            <div className="p-6 bg-black rounded-xl border-2 border-orange-500/30 hover:border-orange-500 hover:shadow-2xl hover:shadow-orange-500/20 transition-all group">
              <svg className="w-12 h-12 text-orange-500 mb-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
              </svg>
              <h3 className="text-xl font-bold mb-2 text-white">Built for Kenya</h3>
              <p className="text-gray-400">Designed specifically for Kenyan businesses with local currency (KES), Swahili support, and smart analytics.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Modules Section */}
      <section id="modules" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-black text-center text-black mb-4">
            Choose Your Business Module
          </h2>
          <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
            Select the module that matches your business type and get started with features tailored to your needs
          </p>

          <div className="grid md:grid-cols-2 gap-8">
            {modules.map(module => (
              <div key={module.id} className="bg-black p-8 rounded-2xl border-2 border-orange-500/50 hover:border-orange-500 transition-all hover:shadow-2xl hover:shadow-orange-500/50 group">
                <div className="flex items-start gap-4">
                  <div className="group-hover:scale-110 transition-transform">
                    {getModuleIcon(module.id)}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-black text-white mb-1">{module.name}</h3>
                    <p className="text-orange-500 font-bold mb-3">{module.swahili}</p>
                    <p className="text-gray-400 mb-4">{module.description}</p>
                    <ul className="space-y-2">
                      {module.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-sm text-gray-300">
                          <svg className="w-5 h-5 text-orange-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-orange-600 via-orange-500 to-orange-400 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-black text-black mb-6">
            Ready to Transform Your Business?
          </h2>
          <p className="text-xl text-black/80 mb-8">
            Join hundreds of Kenyan entrepreneurs already using BizWrapped AI to grow their businesses
          </p>
          <Link href="/register" className="inline-block px-8 py-4 bg-black text-orange-400 rounded-lg hover:bg-gray-900 transition-all font-black text-lg shadow-2xl hover:shadow-3xl hover:scale-105 border-2 border-black">
            Get Started for Free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black text-gray-400 py-12 border-t border-orange-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="text-xl font-bold text-white mb-4 bg-gradient-to-r from-orange-500 to-orange-300 bg-clip-text text-transparent">BizWrapped AI</div>
              <p className="text-sm text-gray-500">Smart business management for Kenya&apos;s entrepreneurs</p>
            </div>
            <div>
              <h4 className="font-bold text-orange-400 mb-3">Modules</h4>
              <ul className="space-y-2 text-sm">
                <li className="hover:text-orange-400 transition-colors cursor-pointer">Dairy Farming</li>
                <li className="hover:text-orange-400 transition-colors cursor-pointer">Retail Shop</li>
                <li className="hover:text-orange-400 transition-colors cursor-pointer">Mama Mboga</li>
                <li className="hover:text-orange-400 transition-colors cursor-pointer">Salon/Barbershop</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-orange-400 mb-3">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-orange-400 transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-orange-400 transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-orange-400 transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-orange-400 mb-3">Support</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-orange-400 transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-orange-400 transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-orange-400 transition-colors">API</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-orange-500/20 mt-8 pt-8 text-center text-sm">
            <p className="text-gray-500">&copy; 2025 BizWrapped AI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
