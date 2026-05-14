import React from 'react';

/**
 * FOOTER COMPONENT
 * Displays copyright information and legal links at the bottom of the dashboard.
 */
const Footer: React.FC = () => {
  return (
    <footer className="mt-auto py-6 px-8 border-t border-slate-100 bg-white flex flex-col md:flex-row justify-between items-center text-slate-400 text-xs font-bold uppercase tracking-widest">
      {/* Copyright Attribution */}
      <p>© 2024 Adventist University of Central Africa (AUCA)</p>
      
      {/* Resource & Support Links */}
      <div className="flex space-x-6 mt-4 md:mt-0">
        <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
        <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
        <a href="#" className="hover:text-primary transition-colors">Contact Support</a>
      </div>
    </footer>
  );
};

export default Footer;
