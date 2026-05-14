import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, LogOut, Search, User as UserIcon, BookOpen, Users, Building2, Clock, Loader2, X } from 'lucide-react';

interface NavbarProps {
  user: any;
  notifications: any[];
}

import { useSearch } from '../context/SearchContext';

/**
 * NAVBAR COMPONENT
 * The horizontal top bar containing Global Search, Notifications, and User Profile.
 * Search results are displayed in a dropdown categorized by type.
 */
const Navbar: React.FC<NavbarProps> = ({ user, notifications }) => {
  // --- Search Integration ---
  const { globalSearch, setGlobalSearch, searchResults, isSearching, hasSearched, clearSearch } = useSearch();
  
  // --- UI State ---
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  /**
   * CLICK OUTSIDE HANDLER
   * Closes the search dropdown when clicking outside of it.
   */
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Show dropdown when there are results or we're searching
  useEffect(() => {
    if (globalSearch.trim()) {
      setShowSearchResults(true);
    } else {
      setShowSearchResults(false);
    }
  }, [globalSearch, hasSearched]);

  /**
   * ROLE-BASED PLACEHOLDER TEXT
   * Provides contextual hints about what the user can search for.
   */
  const getPlaceholder = () => {
    switch (user.role?.toUpperCase()) {
      case 'STUDENT': return 'Search books by title, author, or ISBN...';
      case 'LIBRARIAN': return 'Search books and students...';
      case 'ADMIN': return 'Search everything...';
      default: return 'Search...';
    }
  };

  /**
   * NAVIGATION HELPERS
   * Navigate to specific pages when a search result is clicked.
   */
  const navigateToBooks = () => {
    navigate(`/${user.role.toLowerCase()}/books`);
    setShowSearchResults(false);
  };

  const navigateToStudents = () => {
    navigate(`/${user.role.toLowerCase()}/students`);
    setShowSearchResults(false);
  };

  const navigateToLibrarians = () => {
    navigate('/admin/librarians');
    setShowSearchResults(false);
  };

  const navigateToDepartments = () => {
    navigate('/admin/departments');
    setShowSearchResults(false);
  };

  const navigateToRequests = () => {
    navigate(`/${user.role.toLowerCase()}/requests`);
    setShowSearchResults(false);
  };

  /**
   * COUNT TOTAL RESULTS
   */
  const totalResults = 
    searchResults.books.length + 
    searchResults.students.length + 
    searchResults.librarians.length + 
    searchResults.departments.length + 
    searchResults.borrowRequests.length;

  /**
   * LOGOUT HANDLER
   * Clears the session from Local Storage and redirects to login.
   */
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <header className="flex justify-between items-center mb-10 h-16 bg-white px-8 border-b border-slate-100 fixed top-0 right-0 left-72 z-10">
      
      {/* 1. GLOBAL SEARCH SECTION */}
      <div className="flex items-center space-x-4 flex-1" ref={searchRef}>
        <div className="relative max-w-lg w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            id="global-search-input"
            type="text" 
            placeholder={getPlaceholder()}
            className="w-full pl-10 pr-10 py-2 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-primary/20 transition-all text-sm outline-none"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            onFocus={() => { if (globalSearch.trim()) setShowSearchResults(true); }}
          />
          {/* Clear button */}
          {globalSearch && (
            <button 
              onClick={() => { clearSearch(); setShowSearchResults(false); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X size={16} />
            </button>
          )}

          {/* SEARCH RESULTS DROPDOWN */}
          {showSearchResults && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 max-h-[70vh] overflow-y-auto">
              
              {/* Loading State */}
              {isSearching && (
                <div className="p-6 text-center">
                  <Loader2 className="animate-spin mx-auto text-primary mb-2" size={24} />
                  <p className="text-sm text-slate-400">Searching...</p>
                </div>
              )}

              {/* No Results State */}
              {!isSearching && hasSearched && totalResults === 0 && (
                <div className="p-8 text-center">
                  <Search className="mx-auto text-slate-300 mb-3" size={32} />
                  <p className="text-sm font-bold text-slate-500">No results found</p>
                  <p className="text-xs text-slate-400 mt-1">Try a different search term</p>
                </div>
              )}

              {/* Results */}
              {!isSearching && hasSearched && totalResults > 0 && (
                <div className="divide-y divide-slate-50">
                  
                  {/* BOOK RESULTS (All Roles) */}
                  {searchResults.books.length > 0 && (
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-3 px-2">
                        <div className="flex items-center space-x-2">
                          <BookOpen size={14} className="text-primary" />
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Books ({searchResults.books.length})</h4>
                        </div>
                        <button onClick={navigateToBooks} className="text-[10px] font-bold text-primary hover:text-primary-dark uppercase tracking-wider">
                          View All
                        </button>
                      </div>
                      {searchResults.books.slice(0, 5).map((book) => (
                        <div key={`book-${book.id}`} onClick={navigateToBooks} className="flex items-center p-3 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors group">
                          <div className="w-9 h-9 rounded-lg bg-primary/5 flex items-center justify-center text-primary mr-3 group-hover:bg-primary group-hover:text-white transition-all">
                            <BookOpen size={16} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">{book.title}</p>
                            <p className="text-xs text-slate-400">by {book.author} · {book.isbn}</p>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${book.availableQuantity > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                            {book.availableQuantity} avail.
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* STUDENT RESULTS (Librarian + Admin) */}
                  {searchResults.students.length > 0 && (
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-3 px-2">
                        <div className="flex items-center space-x-2">
                          <Users size={14} className="text-emerald-500" />
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Students ({searchResults.students.length})</h4>
                        </div>
                        <button onClick={navigateToStudents} className="text-[10px] font-bold text-primary hover:text-primary-dark uppercase tracking-wider">
                          View All
                        </button>
                      </div>
                      {searchResults.students.slice(0, 5).map((student) => (
                        <div key={`student-${student.id}`} onClick={navigateToStudents} className="flex items-center p-3 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors">
                          <div className="w-9 h-9 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 font-bold text-sm mr-3">
                            {student.name.charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">{student.name}</p>
                            <p className="text-xs text-slate-400">{student.email} {student.studentId ? `· ID: ${student.studentId}` : ''}</p>
                          </div>
                          {student.department && (
                            <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-full">{student.department.name}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* LIBRARIAN RESULTS (Admin only) */}
                  {searchResults.librarians.length > 0 && (
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-3 px-2">
                        <div className="flex items-center space-x-2">
                          <UserIcon size={14} className="text-amber-500" />
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Librarians ({searchResults.librarians.length})</h4>
                        </div>
                        <button onClick={navigateToLibrarians} className="text-[10px] font-bold text-primary hover:text-primary-dark uppercase tracking-wider">
                          View All
                        </button>
                      </div>
                      {searchResults.librarians.slice(0, 5).map((lib) => (
                        <div key={`lib-${lib.id}`} onClick={navigateToLibrarians} className="flex items-center p-3 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors">
                          <div className="w-9 h-9 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 font-bold text-sm mr-3">
                            {lib.name.charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">{lib.name}</p>
                            <p className="text-xs text-slate-400">{lib.email}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* DEPARTMENT RESULTS (Admin only) */}
                  {searchResults.departments.length > 0 && (
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-3 px-2">
                        <div className="flex items-center space-x-2">
                          <Building2 size={14} className="text-violet-500" />
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Departments ({searchResults.departments.length})</h4>
                        </div>
                        <button onClick={navigateToDepartments} className="text-[10px] font-bold text-primary hover:text-primary-dark uppercase tracking-wider">
                          View All
                        </button>
                      </div>
                      {searchResults.departments.slice(0, 5).map((dept) => (
                        <div key={`dept-${dept.id}`} onClick={navigateToDepartments} className="flex items-center p-3 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors">
                          <div className="w-9 h-9 rounded-lg bg-violet-50 flex items-center justify-center text-violet-600 mr-3">
                            <Building2 size={16} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">{dept.name}</p>
                            <p className="text-xs text-slate-400">{dept.faculties?.length || 0} faculties</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* BORROW REQUEST RESULTS (Admin only) */}
                  {searchResults.borrowRequests.length > 0 && (
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-3 px-2">
                        <div className="flex items-center space-x-2">
                          <Clock size={14} className="text-rose-500" />
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Borrow Requests ({searchResults.borrowRequests.length})</h4>
                        </div>
                        <button onClick={navigateToRequests} className="text-[10px] font-bold text-primary hover:text-primary-dark uppercase tracking-wider">
                          View All
                        </button>
                      </div>
                      {searchResults.borrowRequests.slice(0, 5).map((req) => (
                        <div key={`req-${req.id}`} onClick={navigateToRequests} className="flex items-center p-3 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors">
                          <div className="w-9 h-9 rounded-lg bg-rose-50 flex items-center justify-center text-rose-600 mr-3">
                            <Clock size={16} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">{req.book?.title}</p>
                            <p className="text-xs text-slate-400">by {req.student?.name} · {req.status}</p>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase ${
                            req.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-600' :
                            req.status === 'PENDING' ? 'bg-amber-50 text-amber-600' :
                            req.status === 'REJECTED' ? 'bg-red-50 text-red-600' :
                            'bg-blue-50 text-blue-600'
                          }`}>
                            {req.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Footer with total count */}
                  <div className="p-3 bg-slate-50/50 text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {totalResults} result{totalResults !== 1 ? 's' : ''} found
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 2. ACTIONS SECTION: Notifications and User Profile */}
      <div className="flex items-center space-x-6">
        
        {/* NOTIFICATION CENTER */}
        <div className="relative">
          <button 
            id="notification-bell"
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 text-slate-500 hover:text-primary transition-all relative"
          >
            <Bell size={22} />
            {/* Red dot indicator if there are unread notifications */}
            {notifications.some(n => !n.isRead) && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full" />
            )}
          </button>
          
          {/* Notification Dropdown Panel */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 z-30 overflow-hidden">
              <div className="p-4 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
                <h3 className="font-bold text-slate-900">Notifications</h3>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.length > 0 ? (
                  notifications.map((n) => (
                    <div key={n.id} className="p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors">
                      <p className="text-sm text-slate-700">{n.message}</p>
                      <span className="text-[10px] text-slate-400 mt-1 block uppercase">{new Date(n.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-slate-400 text-sm">No notifications</div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* USER PROFILE & LOGOUT */}
        <div className="flex items-center pl-6 border-l border-slate-100">
          <div className="text-right mr-3 hidden sm:block">
            <p className="text-sm font-bold text-slate-900 leading-none">{user.name}</p>
            <p className="text-[10px] font-bold text-primary uppercase mt-1">{user.role}</p>
          </div>
          <button 
            id="logout-button"
            onClick={handleLogout}
            className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-red-50 hover:text-red-600 transition-all shadow-sm"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
