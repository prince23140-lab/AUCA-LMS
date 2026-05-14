import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { 
  Book as BookIcon, 
  Users, 
  CheckCircle, 
  XCircle, 
  Clock,
  Plus,
  BookOpen,
  Search,
  Check,
  Edit,
  Trash2,
  X,
  Building2,
  GraduationCap,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import api from '../api/api';

/**
 * MAIN DASHBOARD COMPONENT
 * Acts as the routing hub for all internal pages (Overview, Catalog, Requests, etc.)
 */
const Dashboard = () => {
  // Retrieve the logged-in user from local storage
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <Routes>
      {/* Route for the Book Catalog (Search, Grid/List toggle, Pagination) */}
      <Route path="books" element={<BookList user={user} />} />
      
      {/* Route for students to view their own borrow history */}
      <Route path="my-requests" element={<MyRequests />} />
      
      {/* Route for Librarians/Admins to approve/reject requests */}
      <Route path="requests" element={<ManageRequests />} />
      
      {/* Routes for Admin to manage the user directory */}
      <Route path="students" element={<ManageUsers role="STUDENT" />} />
      <Route path="librarians" element={<ManageUsers role="LIBRARIAN" />} />
      
      {/* Route for Admin to manage Departments and Faculties */}
      <Route path="departments" element={<ManageDepartments />} />
      
      {/* Default route: Dashboard Overview (Stats Cards & Activity) */}
      <Route path="/" element={<Overview user={user} />} />
    </Routes>
  );
};

// --- Sub-Components ---

/**
 * DASHBOARD OVERVIEW: Home screen showing summary statistics.
 */
const Overview = ({ user }: { user: any }) => {
  const [stats, setStats] = useState<any>(null); // Global system counts (Books, Users, etc.)

  // Load stats when the component mounts
  useEffect(() => {
    fetchStats();
  }, []);

  /**
   * API CALL: Fetch summary statistics for the top cards
   */
  const fetchStats = async () => {
    try {
      const res = await api.get('/stats/dashboard');
      setStats(res.data);
    } catch (err) {
      console.error('Failed to fetch dashboard stats');
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Books" value={stats?.totalBooks || '...'} icon={BookIcon} color="bg-primary" shadow="shadow-primary/20" />
        <StatCard title="Active Borrows" value={stats?.activeBorrows || '...'} icon={Clock} color="bg-amber-500" shadow="shadow-amber-500/20" />
        <StatCard title="Total Students" value={stats?.totalStudents || '...'} icon={Users} color="bg-emerald-500" shadow="shadow-emerald-500/20" />
      </div>
      
      <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50">
        <h2 className="text-xl font-bold mb-6 flex items-center text-slate-800">
          <Clock className="mr-2 text-primary" size={24} />
          Recent Activity
        </h2>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center p-5 bg-slate-50/50 rounded-2xl border border-transparent hover:border-primary/20 hover:bg-white transition-all cursor-default">
              <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center text-primary shadow-sm border border-slate-100">
                <Check size={18} />
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-bold text-slate-900">System Ready</p>
                <p className="text-xs text-slate-500">Welcome to AUCA Library Management System</p>
              </div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Just now</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, color, shadow }: any) => (
  <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50 flex items-center group hover:scale-[1.02] transition-all duration-300">
    <div className={`w-16 h-16 ${color} rounded-2xl flex items-center justify-center text-white shadow-2xl ${shadow} group-hover:rotate-6 transition-transform`}>
      <Icon size={32} />
    </div>
    <div className="ml-6">
      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{title}</p>
      <p className="text-3xl font-bold text-slate-900">{value.toLocaleString()}</p>
    </div>
  </div>
);

// --- Modal Component ---
const Modal = ({ isOpen, onClose, title, children }: any) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-200">
        <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
          <h3 className="text-2xl font-bold text-slate-900">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-white rounded-xl text-slate-400 transition-colors shadow-sm">
            <X size={20} />
          </button>
        </div>
        <div className="p-8">
          {children}
        </div>
      </div>
    </div>
  );
};

import { useSearch } from '../context/SearchContext';
import { LayoutGrid, List as ListIcon, MoreVertical } from 'lucide-react';

/**
 * BOOK CATALOG: The main interface for searching and managing books.
 * Supports Grid/List views and Pagination (5 items per page).
 */
const BookList = ({ user }: { user: any }) => {
  // --- Data State ---
  const [books, setBooks] = useState<any[]>([]); // All books (filtered by search)
  const { globalSearch, searchResults, hasSearched } = useSearch(); // Global search state
  const [localSearch, setLocalSearch] = useState('');              // Local page-level search
  const [loading, setLoading] = useState(true);                   // Loading spinner state
  const [stats, setStats] = useState<any>(null);                  // Specific catalog stats
  
  // --- UI State ---
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid'); // Layout toggle
  const [isModalOpen, setIsModalOpen] = useState(false);             // New/Edit book modal
  const [editingBook, setEditingBook] = useState<any>(null);         // Target book for updates
  const [formData, setFormData] = useState({ title: '', author: '', isbn: '', totalQuantity: 1 });
  
  // --- Pagination State ---
  const [currentPage, setCurrentPage] = useState(1); // Current active page
  const itemsPerPage = 5;                           // Items shown per page

  // Effect: Use global search results if available, otherwise fetch books with local search
  useEffect(() => {
    if (globalSearch.trim() && hasSearched && searchResults.books.length > 0) {
      // Use results from the global search context (Navbar)
      setBooks(searchResults.books);
      setLoading(false);
    } else if (!globalSearch.trim()) {
      // Fetch all books or filter by local search
      fetchBooks();
    }
    fetchStats();
    setCurrentPage(1); // Auto-reset to page 1 on new search
  }, [globalSearch, hasSearched, searchResults.books, localSearch]);

  /**
   * API CALL: Fetch catalog-specific metrics
   */
  const fetchStats = async () => {
    try {
      const res = await api.get('/stats/catalog');
      setStats(res.data);
    } catch (err) {
      console.error('Failed to fetch catalog stats');
    }
  };

  /**
   * API CALL: Fetch the book collection with search filter.
   * Search query is URL-encoded to prevent injection via query parameters.
   */
  const fetchBooks = async () => {
    try {
      const searchTerm = localSearch.trim();
      const res = await api.get(`/books?search=${encodeURIComponent(searchTerm)}`);
      setBooks(res.data.books);
    } catch (err) {
      console.error('Failed to fetch books');
    } finally {
      setLoading(false);
    }
  };

  // --- Pagination Calculations ---
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = books.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(books.length / itemsPerPage);

  /**
   * FORM HANDLER: Save a new book or update an existing one.
   * Includes client-side validation for all fields.
   */
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    // CLIENT-SIDE VALIDATION
    const cleanTitle = formData.title.replace(/<[^>]*>/g, '').trim();
    const cleanAuthor = formData.author.replace(/<[^>]*>/g, '').trim();
    const cleanIsbn = formData.isbn.replace(/[-\s]/g, '').trim();

    if (!cleanTitle || cleanTitle.length < 1) {
      alert('Book title is required');
      return;
    }
    if (!cleanAuthor || cleanAuthor.length < 1) {
      alert('Author name is required');
      return;
    }
    if (!cleanIsbn || !/^(\d{10}|\d{9}X|\d{13})$/i.test(cleanIsbn)) {
      alert('Please enter a valid ISBN (10 or 13 digits)');
      return;
    }
    if (!formData.totalQuantity || formData.totalQuantity < 1 || formData.totalQuantity > 99999) {
      alert('Quantity must be between 1 and 99,999');
      return;
    }

    try {
      const payload = { title: cleanTitle, author: cleanAuthor, isbn: cleanIsbn, totalQuantity: formData.totalQuantity };
      if (editingBook) {
        // UPDATE existing record
        await api.put(`/books/${editingBook.id}`, payload);
      } else {
        // CREATE new record
        await api.post('/books', payload);
      }
      fetchBooks(); // Refresh list
      fetchStats(); // Refresh top cards
      setIsModalOpen(false); // Close modal
      setEditingBook(null);
      setFormData({ title: '', author: '', isbn: '', totalQuantity: 1 });
    } catch (err: any) {
      alert(err.response?.data?.message || 'Action failed. Ensure you have Admin/Librarian rights.');
    }
  };

  /**
   * DELETE HANDLER: Remove a book from the system.
   */
  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;
    try {
      await api.delete(`/books/${id}`);
      fetchBooks();
      fetchStats();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  const openEditModal = (book: any) => {
    setEditingBook(book);
    setFormData({ title: book.title, author: book.author, isbn: book.isbn, totalQuantity: book.totalQuantity });
    setIsModalOpen(true);
  };

  const handleRequestBorrow = async (bookId: number) => {
    try {
      await api.post('/borrow/request', { bookId });
      alert('Request sent successfully!');
      fetchBooks();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to request book');
    }
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Catalog Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Copies" value={stats?.totalBooks || 0} icon={BookOpen} color="bg-primary" shadow="shadow-primary/20" />
        <StatCard title="Borrowed" value={stats?.borrowedBooks || 0} icon={CheckCircle} color="bg-rose-500" shadow="shadow-rose-500/20" />
        <StatCard title="Returned" value={stats?.returnedBooks || 0} icon={Check} color="bg-sky-500" shadow="shadow-sky-500/20" />
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
        <div className="flex items-center space-x-4 flex-1">
          <div className="flex items-center space-x-2 bg-slate-100 p-1.5 rounded-2xl">
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-2.5 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-white text-primary shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <LayoutGrid size={20} />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={`p-2.5 rounded-xl transition-all ${viewMode === 'list' ? 'bg-white text-primary shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <ListIcon size={20} />
            </button>
          </div>
          {/* LOCAL SEARCH: Filter books on this page */}
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              id="book-local-search"
              type="text" 
              placeholder="Filter books..." 
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-primary/20 transition-all text-sm outline-none"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
            />
          </div>
        </div>

        {user.role !== 'STUDENT' && (
          <button 
            onClick={() => { setEditingBook(null); setFormData({ title: '', author: '', isbn: '', totalQuantity: 1 }); setIsModalOpen(true); }}
            className="flex items-center space-x-2 bg-primary text-white px-8 py-4 rounded-2xl font-bold shadow-xl shadow-primary/30 hover:bg-primary-dark transition-all active:scale-95"
          >
            <Plus size={22} />
            <span>Add New Book</span>
          </button>
        )}
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {currentItems.map((book) => (
            <div key={book.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-50 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-2 transition-all duration-500 group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-[5rem] -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
              
              <div className="flex justify-between items-start mb-8 relative z-10">
                <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-inner">
                  <BookOpen size={32} />
                </div>
                {user.role !== 'STUDENT' && (
                  <div className="flex space-x-1">
                    <button onClick={() => openEditModal(book)} className="p-2.5 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-xl transition-all"><Edit size={18} /></button>
                    <button onClick={() => handleDelete(book.id)} className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"><Trash2 size={18} /></button>
                  </div>
                )}
              </div>
              
              <div className="relative z-10">
                <span className="text-[10px] font-black text-primary/40 uppercase tracking-[0.3em] mb-2 block">{book.isbn}</span>
                <h3 className="text-2xl font-black text-slate-900 mb-2 truncate group-hover:text-primary transition-colors">{book.title}</h3>
                <p className="text-slate-500 mb-8 font-semibold italic text-sm">by {book.author}</p>
                
                <div className="flex items-center justify-between pt-8 border-t border-slate-50">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em] mb-2">Availability</span>
                    <div className={`px-4 py-1.5 rounded-full flex items-center ${book.availableQuantity > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                      <div className={`w-1.5 h-1.5 rounded-full mr-2 ${book.availableQuantity > 0 ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                      <span className="text-xs font-bold uppercase tracking-widest">
                        {book.availableQuantity} Copies
                      </span>
                    </div>
                  </div>
                  {user.role === 'STUDENT' && (
                    <button 
                      disabled={book.availableQuantity <= 0}
                      onClick={() => handleRequestBorrow(book.id)}
                      className="bg-primary text-white px-8 py-3.5 rounded-2xl text-sm font-bold hover:bg-primary-dark transition-all disabled:opacity-50 shadow-lg shadow-primary/20 active:scale-95"
                    >
                      Borrow Now
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-widest">Book Information</th>
                <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-widest">ISBN Code</th>
                <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-widest">Stock</th>
                <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {currentItems.map((book) => (
                <tr key={book.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-10 py-6">
                    <div className="flex items-center">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-primary mr-4 group-hover:bg-primary group-hover:text-white transition-all">
                        <BookOpen size={24} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{book.title}</p>
                        <p className="text-xs text-slate-500 font-medium">by {book.author}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-6 text-sm font-mono text-slate-400">{book.isbn}</td>
                  <td className="px-10 py-6">
                    <span className={`text-sm font-bold ${book.availableQuantity > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {book.availableQuantity} / {book.totalQuantity}
                    </span>
                  </td>
                  <td className="px-10 py-6 text-right">
                    <div className="flex justify-end space-x-2">
                      {user.role === 'STUDENT' ? (
                        <button 
                          disabled={book.availableQuantity <= 0}
                          onClick={() => handleRequestBorrow(book.id)}
                          className="bg-primary text-white px-5 py-2 rounded-xl text-xs font-bold hover:bg-primary-dark transition-all disabled:opacity-50"
                        >
                          Borrow
                        </button>
                      ) : (
                        <>
                          <button onClick={() => openEditModal(book)} className="p-2.5 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-xl transition-all"><Edit size={18} /></button>
                          <button onClick={() => handleDelete(book.id)} className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"><Trash2 size={18} /></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-12">
          <Pagination current={currentPage} total={totalPages} onChange={setCurrentPage} />
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingBook ? 'Edit Book Information' : 'Register New Book'}>
        <form onSubmit={handleSave} className="space-y-5">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block ml-1">Book Title</label>
            <input required className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-primary focus:bg-white outline-none transition-all shadow-sm" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block ml-1">Author Name</label>
            <input required className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-primary focus:bg-white outline-none transition-all shadow-sm" value={formData.author} onChange={e => setFormData({...formData, author: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block ml-1">ISBN</label>
              <input required className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-primary focus:bg-white outline-none transition-all shadow-sm" value={formData.isbn} onChange={e => setFormData({...formData, isbn: e.target.value})} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block ml-1">Quantity</label>
              <input type="number" min="1" required className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-primary focus:bg-white outline-none transition-all shadow-sm" value={formData.totalQuantity} onChange={e => setFormData({...formData, totalQuantity: parseInt(e.target.value)})} />
            </div>
          </div>
          <button type="submit" className="w-full py-4 bg-primary text-white rounded-2xl font-bold shadow-xl shadow-primary/30 hover:bg-primary-dark transition-all mt-6 active:scale-95">
            {editingBook ? 'Save Changes' : 'Add to Collection'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

/**
 * STUDENT COMPONENT: Displays the current student's borrow history and request status.
 */
const MyRequests = () => {
  const [requests, setRequests] = useState<any[]>([]); // User's personal requests
  const [currentPage, setCurrentPage] = useState(1);   // Pagination active page
  const itemsPerPage = 5;

  // Load user's requests on mount
  useEffect(() => {
    fetchMyRequests();
  }, []);

  /**
   * API CALL: Fetch the logged-in student's borrow history
   */
  const fetchMyRequests = async () => {
    try {
      const res = await api.get('/borrow/my-requests');
      setRequests(res.data.requests);
    } catch (err) {
      console.error('Failed to fetch requests');
    }
  };

  /**
   * UI HELPER: Maps request status to a color scheme
   */
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED': return 'text-emerald-600 bg-emerald-50 border-emerald-100';
      case 'PENDING': return 'text-amber-600 bg-amber-50 border-amber-100';
      case 'REJECTED': return 'text-red-600 bg-red-50 border-red-100';
      case 'RETURNED': return 'text-blue-600 bg-blue-50 border-blue-100';
      default: return 'text-slate-600 bg-slate-50 border-slate-100';
    }
  };

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = requests.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(requests.length / itemsPerPage);

  return (
    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
      <div className="p-10 border-b border-slate-50 bg-slate-50/20">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center">
          <Clock className="mr-3 text-primary" size={28} />
          My Borrow History
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/50">
              <th className="px-10 py-5 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Book Details</th>
              <th className="px-10 py-5 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Requested On</th>
              <th className="px-10 py-5 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Current Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {currentItems.map((req) => (
              <tr key={req.id} className="hover:bg-slate-50/30 transition-colors">
                <td className="px-10 py-6">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary mr-4">
                      <BookOpen size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{req.book.title}</p>
                      <p className="text-xs text-slate-500 font-medium">{req.book.author}</p>
                    </div>
                  </div>
                </td>
                <td className="px-10 py-6 text-sm text-slate-600 font-semibold">
                  {new Date(req.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}
                </td>
                <td className="px-10 py-6">
                  <span className={`px-5 py-2 rounded-full text-xs font-bold uppercase tracking-widest border ${getStatusColor(req.status)} shadow-sm`}>
                    {req.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {totalPages > 1 && (
        <div className="p-6 border-t border-slate-50 flex justify-center">
          <Pagination current={currentPage} total={totalPages} onChange={setCurrentPage} />
        </div>
      )}
    </div>
  );
};

/**
 * LIBRARIAN COMPONENT: Allows staff to manage incoming borrow requests.
 */
const ManageRequests = () => {
  const [requests, setRequests] = useState<any[]>([]); // Global requests across the system
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Load all requests on mount
  useEffect(() => {
    fetchRequests();
  }, []);

  /**
   * API CALL: Fetch all borrow requests (Staff only)
   */
  const fetchRequests = async () => {
    try {
      const res = await api.get('/borrow');
      setRequests(res.data.requests);
    } catch (err) {
      console.error('Failed to fetch requests');
    }
  };

  /**
   * API CALL: Approve, Reject, or Return a request
   */
  const handleAction = async (id: number, action: string) => {
    try {
      await api.put(`/borrow/${id}/${action}`);
      fetchRequests(); // Refresh to show new status
    } catch (err: any) {
      alert(err.response?.data?.message || 'Action failed');
    }
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = requests.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(requests.length / itemsPerPage);

  return (
    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
      <div className="p-10 border-b border-slate-50 bg-slate-50/20">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center">
          <CheckCircle className="mr-3 text-primary" size={28} />
          Incoming Requests
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/50">
              <th className="px-10 py-5 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Student</th>
              <th className="px-10 py-5 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Book</th>
              <th className="px-10 py-5 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Action Center</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {currentItems.map((req) => (
              <tr key={req.id} className="hover:bg-slate-50/30 transition-colors">
                <td className="px-10 py-6">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 mr-4 font-bold shadow-sm">
                      {req.student.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{req.student.name}</p>
                      <p className="text-xs text-slate-400 font-medium italic">{req.student.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-10 py-6 font-bold text-slate-700">{req.book.title}</td>
                <td className="px-10 py-6">
                  <div className="flex space-x-3">
                    {req.status === 'PENDING' && (
                      <>
                        <button onClick={() => handleAction(req.id, 'approve')} className="flex items-center space-x-2 px-5 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 font-bold text-xs"><CheckCircle size={16} /> <span>Approve</span></button>
                        <button onClick={() => handleAction(req.id, 'reject')} className="flex items-center space-x-2 px-5 py-2.5 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all shadow-lg shadow-red-500/20 font-bold text-xs"><XCircle size={16} /> <span>Reject</span></button>
                      </>
                    )}
                    {req.status === 'APPROVED' && (
                      <button onClick={() => handleAction(req.id, 'return')} className="flex items-center space-x-2 px-6 py-2.5 bg-primary text-white rounded-xl hover:bg-primary-dark transition-all shadow-lg shadow-primary/20 font-bold text-xs">
                        <BookOpen size={16} />
                        <span>Confirm Return</span>
                      </button>
                    )}
                    {req.status === 'RETURNED' && (
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-4 py-2 rounded-full uppercase tracking-widest border border-emerald-100">Completed</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {totalPages > 1 && (
        <div className="p-6 border-t border-slate-50 flex justify-center">
          <Pagination current={currentPage} total={totalPages} onChange={setCurrentPage} />
        </div>
      )}
    </div>
  );
};

/**
 * ADMIN COMPONENT: Manage the directory of Students or Librarians.
 * Handles account creation, updates, and deletion.
 */
const ManageUsers = ({ role }: { role: string }) => {
  // --- UI & Data State ---
  const [users, setUsers] = useState<any[]>([]); // Current list of filtered users
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null); // Target user for editing
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  
  // --- Pagination State ---
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Refresh user list when switching between Student/Librarian tabs
  useEffect(() => {
    fetchUsers();
    setCurrentPage(1); // Reset pagination on role switch
  }, [role]);

  /**
   * API CALL: Fetch users based on the active role (Student/Librarian)
   */
  const fetchUsers = async () => {
    try {
      const endpoint = role === 'STUDENT' ? '/users/students' : '/users/librarians';
      const res = await api.get(endpoint);
      setUsers(res.data[role.toLowerCase() + 's']);
    } catch (err) {
      console.error('Failed to fetch users');
    }
  };

  /**
   * FORM HANDLER: Register a new user or update an existing account
   */
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const endpoint = role === 'STUDENT' ? '/users/students' : '/users/librarians';
      if (editingUser) {
        await api.put(`${endpoint}/${editingUser.id}`, formData);
      } else {
        await api.post(endpoint, formData);
      }
      fetchUsers();
      setIsModalOpen(false);
      setEditingUser(null);
      setFormData({ name: '', email: '', password: '' });
    } catch (err: any) {
      alert(err.response?.data?.message || 'Action failed');
    }
  };

  /**
   * DELETE HANDLER: Permanently remove a user account
   */
  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this user? This action is permanent.')) return;
    try {
      const endpoint = role === 'STUDENT' ? '/users/students' : '/users/librarians';
      await api.delete(`${endpoint}/${id}`);
      fetchUsers();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = users.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(users.length / itemsPerPage);

  return (
    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
      <div className="p-10 border-b border-slate-50 bg-slate-50/20 flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center">
          <Users className="mr-3 text-primary" size={28} />
          {role} Directory
        </h2>
        <button 
          onClick={() => { setEditingUser(null); setFormData({ name: '', email: '', password: '' }); setIsModalOpen(true); }}
          className="flex items-center space-x-2 bg-primary text-white px-6 py-3 rounded-2xl text-sm font-bold shadow-xl shadow-primary/30 hover:bg-primary-dark transition-all"
        >
          <Plus size={20} />
          <span>Register {role}</span>
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/50">
              <th className="px-10 py-5 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Full Name</th>
              <th className="px-10 py-5 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Official Email</th>
              <th className="px-10 py-5 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Management</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {currentItems.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50/30 transition-colors">
                <td className="px-10 py-6">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 font-bold mr-4 shadow-sm">
                      {u.name.charAt(0)}
                    </div>
                    <span className="font-bold text-slate-900">{u.name}</span>
                  </div>
                </td>
                <td className="px-10 py-6 text-sm text-slate-500 font-medium">{u.email}</td>
                <td className="px-10 py-6">
                  <div className="flex space-x-1">
                    <button onClick={() => { setEditingUser(u); setFormData({ name: u.name, email: u.email, password: '' }); setIsModalOpen(true); }} className="p-2.5 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-xl transition-all shadow-sm"><Edit size={18} /></button>
                    <button onClick={() => handleDelete(u.id)} className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all shadow-sm"><Trash2 size={18} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {totalPages > 1 && (
        <div className="p-6 border-t border-slate-50 flex justify-center">
          <Pagination current={currentPage} total={totalPages} onChange={setCurrentPage} />
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={`${editingUser ? 'Update' : 'Register'} ${role}`}>
        <form onSubmit={handleSave} className="space-y-5">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block ml-1">Full Name</label>
            <input required className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-primary outline-none transition-all" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block ml-1">Email Address</label>
            <input required type="email" className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-primary outline-none transition-all" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block ml-1">{editingUser ? 'New Password (Optional)' : 'Password'}</label>
            <input required={!editingUser} type="password" placeholder={editingUser ? '••••••••' : ''} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-primary outline-none transition-all" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
          </div>
          <button type="submit" className="w-full py-4 bg-primary text-white rounded-2xl font-bold shadow-xl shadow-primary/30 hover:bg-primary-dark transition-all mt-6 active:scale-95">
            {editingUser ? 'Update Account' : 'Register User'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

/**
 * REUSABLE PAGINATION COMPONENT
 * Simple control for switching between data pages.
 */
const Pagination = ({ current, total, onChange }: { current: number, total: number, onChange: (p: number) => void }) => (
  <div className="flex items-center space-x-2">
    <button 
      disabled={current === 1}
      onClick={() => onChange(current - 1)}
      className="p-2 rounded-xl text-slate-400 hover:text-primary hover:bg-slate-50 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
    >
      <ChevronLeft size={20} />
    </button>
    
    <div className="flex space-x-1">
      {[...Array(total)].map((_, i) => (
        <button 
          key={i}
          onClick={() => onChange(i + 1)}
          className={`w-9 h-9 rounded-xl font-bold transition-all ${current === i + 1 ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
        >
          {i + 1}
        </button>
      ))}
    </div>

    <button 
      disabled={current === total}
      onClick={() => onChange(current + 1)}
      className="p-2 rounded-xl text-slate-400 hover:text-primary hover:bg-slate-50 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
    >
      <ChevronRight size={20} />
    </button>
  </div>
);

/**
 * ADMIN: DEPARTMENT & FACULTY MANAGEMENT
 * Provides a UI for managing the university's academic structure.
 */
const ManageDepartments = () => {
  // --- UI & Data State ---
  const [departments, setDepartments] = useState<any[]>([]); // All academic units
  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false); // Department creation/edit modal
  const [isFacModalOpen, setIsFacModalOpen] = useState(false);   // Faculty creation modal
  const [editingDept, setEditingDept] = useState<any>(null);      // Tracks which dept is being edited
  const [selectedDeptId, setSelectedDeptId] = useState<number | null>(null); // Target dept for adding faculty
  const [deptName, setDeptName] = useState(''); // Form field for department
  const [facName, setFacName] = useState('');   // Form field for faculty

  // Fetch data on load
  useEffect(() => {
    fetchDepartments();
  }, []);

  /**
   * DATA FETCHING: Load the current academic structure
   */
  const fetchDepartments = async () => {
    try {
      const res = await api.get('/departments');
      setDepartments(res.data);
    } catch (err) {
      console.error('Failed to fetch departments');
    }
  };

  /**
   * DEPARTMENT SAVE HANDLER: Create or Update a department
   */
  const handleSaveDept = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingDept) {
        // Update existing record
        await api.put(`/departments/${editingDept.id}`, { name: deptName });
      } else {
        // Create new record
        await api.post('/departments', { name: deptName });
      }
      fetchDepartments(); // Refresh list
      setIsDeptModalOpen(false); // Close modal
      setEditingDept(null);
      setDeptName('');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save department');
    }
  };

  /**
   * DEPARTMENT DELETE HANDLER
   */
  const handleDeleteDept = async (id: number) => {
    if (!window.confirm('CRITICAL: This will delete the department and ALL its linked faculties. Continue?')) return;
    try {
      await api.delete(`/departments/${id}`);
      fetchDepartments();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  /**
   * FACULTY ADD HANDLER: Link a new faculty to the selected department
   */
  const handleAddFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeptId) return;
    try {
      await api.post(`/departments/${selectedDeptId}/faculties`, { name: facName });
      fetchDepartments(); // Refresh to show new faculty
      setIsFacModalOpen(false);
      setFacName('');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to add faculty');
    }
  };

  /**
   * FACULTY DELETE HANDLER
   */
  const handleDeleteFaculty = async (deptId: number, facId: number) => {
    if (!window.confirm('Are you sure you want to remove this faculty?')) return;
    try {
      await api.delete(`/departments/${deptId}/faculties/${facId}`);
      fetchDepartments();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50">
        <div>
          <h2 className="text-3xl font-black text-slate-900 mb-2">Departments & Faculties</h2>
          <p className="text-slate-500 font-medium">Manage academic structure for student registration</p>
        </div>
        <button 
          onClick={() => { setEditingDept(null); setDeptName(''); setIsDeptModalOpen(true); }}
          className="flex items-center space-x-2 bg-primary text-white px-8 py-4 rounded-2xl font-bold shadow-xl shadow-primary/30 hover:bg-primary-dark transition-all active:scale-95"
        >
          <Plus size={22} />
          <span>Add Department</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {departments.map((dept) => (
          <div key={dept.id} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden group">
            <div className="p-8 border-b border-slate-50 bg-slate-50/30 flex justify-between items-center group-hover:bg-primary/5 transition-colors">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm border border-slate-100 mr-4">
                  <Building2 size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{dept.name}</h3>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{dept.faculties?.length || 0} Faculties</span>
                </div>
              </div>
              <div className="flex space-x-1">
                <button onClick={() => { setEditingDept(dept); setDeptName(dept.name); setIsDeptModalOpen(true); }} className="p-2.5 text-slate-400 hover:text-primary hover:bg-white rounded-xl transition-all shadow-sm bg-white"><Edit size={18} /></button>
                <button onClick={() => handleDeleteDept(dept.id)} className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-white rounded-xl transition-all shadow-sm bg-white"><Trash2 size={18} /></button>
              </div>
            </div>
            
            <div className="p-8 space-y-4">
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Faculties</h4>
                <button 
                  onClick={() => { setSelectedDeptId(dept.id); setFacName(''); setIsFacModalOpen(true); }}
                  className="text-[10px] font-black text-primary hover:text-primary-dark uppercase tracking-widest flex items-center"
                >
                  <Plus size={14} className="mr-1" /> Add Faculty
                </button>
              </div>
              
              <div className="grid grid-cols-1 gap-2">
                {dept.faculties?.length > 0 ? dept.faculties.map((fac: any) => (
                  <div key={fac.id} className="flex justify-between items-center p-4 bg-slate-50/50 rounded-2xl border border-transparent hover:border-slate-100 hover:bg-white transition-all group/item">
                    <div className="flex items-center">
                      <GraduationCap size={16} className="text-slate-400 mr-3" />
                      <span className="text-sm font-bold text-slate-700">{fac.name}</span>
                    </div>
                    <button onClick={() => handleDeleteFaculty(dept.id, fac.id)} className="p-1.5 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover/item:opacity-100">
                      <X size={16} />
                    </button>
                  </div>
                )) : (
                  <p className="text-xs text-slate-400 italic py-4 text-center">No faculties added yet</p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Dept Modal */}
      <Modal isOpen={isDeptModalOpen} onClose={() => setIsDeptModalOpen(false)} title={editingDept ? 'Update Department' : 'New Department'}>
        <form onSubmit={handleSaveDept} className="space-y-6">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block ml-1">Department Name</label>
            <input required placeholder="e.g. Department of IT" className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-all shadow-sm" value={deptName} onChange={e => setDeptName(e.target.value)} />
          </div>
          <button type="submit" className="w-full py-4 bg-primary text-white rounded-2xl font-bold shadow-xl shadow-primary/30 hover:bg-primary-dark transition-all active:scale-95">
            {editingDept ? 'Save Changes' : 'Create Department'}
          </button>
        </form>
      </Modal>

      {/* Faculty Modal */}
      <Modal isOpen={isFacModalOpen} onClose={() => setIsFacModalOpen(false)} title="Add New Faculty">
        <form onSubmit={handleAddFaculty} className="space-y-6">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block ml-1">Faculty Name</label>
            <input required placeholder="e.g. Software Engineering" className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-all shadow-sm" value={facName} onChange={e => setFacName(e.target.value)} />
          </div>
          <button type="submit" className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-bold shadow-xl shadow-emerald-500/30 hover:bg-emerald-600 transition-all active:scale-95">
            Add Faculty to Department
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Dashboard;
