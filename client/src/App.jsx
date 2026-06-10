import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';

import Onboarding from './pages/Onboarding';
import Home from './pages/Home';
import EventDetail from './pages/EventDetail';
import Dashboard from './pages/Dashboard';
import Marketplace from './pages/Marketplace';
import CreateEvent from './pages/CreateEvent';
import ValidateTicket from './pages/ValidateTicket';
import Login from './pages/Login';
import Signup from './pages/Signup';
import DatabaseExplorer from './pages/DatabaseExplorer';

import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import VoiceAssistant from './components/VoiceAssistant';

const AnimatedRoutes = () => {
  const location = useLocation();
  const isOnboarding = location.pathname === '/onboarding';
  const isAuth = location.pathname === '/login' || location.pathname === '/signup';
  
  return (
    <>
      {!isOnboarding && !isAuth && <Navbar />}
      
      <main className={`pb-24 ${isOnboarding || isAuth ? 'pb-0' : 'pt-20'} min-h-screen`}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/" element={<Home />} />
            <Route path="/events/:id" element={<EventDetail />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/create-event" element={<CreateEvent />} />
            <Route path="/validate" element={<ValidateTicket />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/db-explorer" element={<DatabaseExplorer />} />
          </Routes>
        </AnimatePresence>
      </main>

      {!isOnboarding && !isAuth && <VoiceAssistant />}
      {!isOnboarding && !isAuth && <BottomNav />}
    </>
  );
};

const App = () => {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <AnimatedRoutes />
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
};

export default App;
