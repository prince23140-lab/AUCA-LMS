import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import api from '../api/api';

/**
 * SEARCH RESULT TYPE DEFINITIONS
 * Categorized results returned by the global search API.
 */
interface SearchResults {
  books: any[];
  students: any[];
  librarians: any[];
  departments: any[];
  borrowRequests: any[];
}

interface SearchContextType {
  globalSearch: string;
  setGlobalSearch: (query: string) => void;
  searchResults: SearchResults;
  isSearching: boolean;
  hasSearched: boolean;
  clearSearch: () => void;
}

/**
 * SEARCH CONTEXT
 * Provides a global state for the search query and results.
 * The Navbar (input) communicates with the Dashboard (data display).
 *
 * ROLE-BASED FILTERING:
 * - Results are filtered on the backend based on the user's JWT role.
 * - Students: books only
 * - Librarians: books + students
 * - Admins: books + students + librarians + departments + borrow requests
 */
const SearchContext = createContext<SearchContextType | undefined>(undefined);

const emptyResults: SearchResults = {
  books: [],
  students: [],
  librarians: [],
  departments: [],
  borrowRequests: [],
};

/**
 * SEARCH PROVIDER
 * Wraps the application to enable shared search functionality.
 * Includes debounced API calls and result caching.
 */
export const SearchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [globalSearch, setGlobalSearchState] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResults>(emptyResults);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /**
   * DEBOUNCED SEARCH
   * Waits 300ms after the user stops typing before making the API call.
   * This prevents excessive API requests during rapid typing.
   */
  const setGlobalSearch = useCallback((query: string) => {
    setGlobalSearchState(query);

    // Clear previous debounce timer
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    // If query is empty, clear results immediately
    if (!query.trim()) {
      setSearchResults(emptyResults);
      setHasSearched(false);
      setIsSearching(false);
      return;
    }

    // Set a debounce timer for the API call
    setIsSearching(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await api.get(`/search?q=${encodeURIComponent(query.trim())}`);
        setSearchResults(res.data);
        setHasSearched(true);
      } catch (err) {
        console.error('Global search failed:', err);
        setSearchResults(emptyResults);
      } finally {
        setIsSearching(false);
      }
    }, 300);
  }, []);

  /**
   * CLEAR SEARCH
   * Resets the search state completely.
   */
  const clearSearch = useCallback(() => {
    setGlobalSearchState('');
    setSearchResults(emptyResults);
    setHasSearched(false);
    setIsSearching(false);
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
  }, []);

  return (
    <SearchContext.Provider value={{ globalSearch, setGlobalSearch, searchResults, isSearching, hasSearched, clearSearch }}>
      {children}
    </SearchContext.Provider>
  );
};

/**
 * CUSTOM HOOK: useSearch
 * Simplifies access to the global search state and results.
 */
export const useSearch = () => {
  const context = useContext(SearchContext);
  if (!context) throw new Error('useSearch must be used within a SearchProvider');
  return context;
};
