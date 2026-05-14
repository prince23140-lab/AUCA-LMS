import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Footer from './Footer';
import api from '../api/api';

interface LayoutProps {
  children: React.ReactNode;
}

/**
 * LAYOUT COMPONENT
 * The master wrapper for all authenticated pages.
 * Handles the structural organization (Sidebar, Navbar, Main Content, Footer).
 */
const Layout: React.FC<LayoutProps> = ({ children }) => {
  // --- Global State ---
  const [user, setUser] = useState<any>(null);           // Logged-in user profile
  const [notifications, setNotifications] = useState<any[]>([]); // User's system notifications
  const navigate = useNavigate();

  /**
   * SESSION INITIALIZATION
   * Verifies the user session on every layout mount.
   */
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      fetchNotifications(); // Fetch alerts for the user
    } else {
      // Fallback: If no session found, force redirect to login
      navigate('/login');
    }
  }, [navigate]);

  /**
   * API CALL: Fetch recent notifications for the logged-in user
   */
  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.notifications);
    } catch (err) {
      console.error('Failed to fetch notifications');
    }
  };

  // Prevent rendering if user session is not yet verified
  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* 1. PERSISTENT SIDEBAR: Navigation menu */}
      <Sidebar role={user.role} />
      
      <div className="flex-1 ml-72 flex flex-col">
        {/* 2. PERSISTENT NAVBAR: Search, Notifications, Profile */}
        <Navbar user={user} notifications={notifications} />
        
        {/* 3. DYNAMIC CONTENT AREA: Where sub-routes (BookList, etc.) are rendered */}
        <main className="p-8 mt-16 flex-1 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {children}
        </main>
        
        {/* 4. FOOTER: Copyright and system info */}
        <Footer />
      </div>
    </div>
  );
};

export default Layout;
