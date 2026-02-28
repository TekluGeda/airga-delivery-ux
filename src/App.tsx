import { useState, useEffect } from 'react';
import { AppProvider, useApp, UserRole } from './store';
import { RequesterDashboard } from './views/RequesterDashboard';
import { ProviderDashboard } from './views/ProviderDashboard';
import { AdminDashboard } from './views/AdminDashboard';
import { Toaster, toast } from 'sonner';
import { Box, Truck, Shield, Menu, X, Bell, User, MapPin } from 'lucide-react';
import { LOGO_URL, SPLASH_BG, cn } from './lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const AppContent = () => {
  const { role, setRole } = useApp();
  const [showSplash, setShowSplash] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black">
        <img src={SPLASH_BG} className="absolute inset-0 object-cover opacity-20" alt="background" />
        <motion.img 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          src={LOGO_URL} 
          className="h-32 w-32 relative z-10" 
          alt="Logo" 
        />
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-6 text-center z-10"
        >
          <h1 className="text-2xl font-black text-yellow-400 tracking-tighter">AIRGA EXPRESS</h1>
          <p className="text-zinc-500 text-sm font-medium">Fast • Secure • Digital</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-yellow-400 selection:text-black">
      <Toaster position="top-center" richColors theme="dark" />
      
      {/* Mobile Header */}
      <header className="sticky top-0 z-40 bg-black/80 backdrop-blur-md border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src={LOGO_URL} className="h-8 w-8" alt="Logo" />
          <span className="font-black text-lg tracking-tight">AIRGA</span>
        </div>
        <div className="flex items-center gap-4">
          <button className="relative">
            <Bell className="h-6 w-6 text-zinc-400" />
            <span className="absolute top-0 right-0 h-2 w-2 bg-yellow-400 rounded-full" />
          </button>
          <button onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </header>

      {/* Side Menu (Role Switcher) */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed right-0 top-0 bottom-0 w-64 bg-zinc-950 z-50 p-6 border-l border-zinc-800"
            >
              <h2 className="text-xs font-bold text-zinc-500 uppercase mb-6">Switch Workspace</h2>
              <div className="space-y-2">
                {[
                  { id: 'requester', label: 'Service Requester', icon: Box },
                  { id: 'provider', label: 'Service Provider', icon: Truck },
                  { id: 'admin', label: 'Financial Monitor', icon: Shield },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setRole(item.id as UserRole);
                      setMenuOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center gap-3 p-4 rounded-xl transition-all",
                      role === item.id ? "bg-yellow-400 text-black font-black" : "text-zinc-400 hover:bg-zinc-900"
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    <span className="text-sm">{item.label}</span>
                  </button>
                ))}
              </div>
              <div className="absolute bottom-10 left-6 right-6">
                 <p className="text-[10px] text-zinc-600 text-center">AIRGA EXPRESS DELIVERY v1.0.0</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="max-w-md mx-auto p-6 min-h-[calc(100vh-80px)]">
        {role === 'requester' && <RequesterDashboard />}
        {role === 'provider' && <ProviderDashboard />}
        {role === 'admin' && <AdminDashboard />}
      </main>

      {/* Bottom Navigation Mockup */}
      <nav className="fixed bottom-0 left-0 right-0 bg-black/90 backdrop-blur-lg border-t border-zinc-800 px-8 py-4 flex justify-between items-center z-30 max-w-md mx-auto">
        <button className="flex flex-col items-center gap-1 text-yellow-400">
           {role === 'requester' ? <Box className="h-6 w-6" /> : role === 'provider' ? <Truck className="h-6 w-6" /> : <Shield className="h-6 w-6" />}
           <span className="text-[10px] font-bold">Dashboard</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-zinc-500" onClick={() => toast.info('Tracking feature available in mobile app!')}>
           <MapPin className="h-6 w-6" />
           <span className="text-[10px] font-bold">Tracking</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-zinc-500">
           <User className="h-6 w-6" />
           <span className="text-[10px] font-bold">Profile</span>
        </button>
      </nav>
    </div>
  );
};

const App = () => (
  <AppProvider>
    <AppContent />
  </AppProvider>
);

export default App;