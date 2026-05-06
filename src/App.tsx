import { useEffect, useState } from 'react';
import { Moon, Sun, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Variants } from 'framer-motion';
import './App.css'; // I will remove this import if I overwrite App.css, but I'll probably just delete App.css later or leave it empty.

// Let's actually not import App.css to keep styles centralized in index.css

interface QuoteData {
  id: number;
  author: string;
  content: string;
  tags: string[];
  authorSlug: string;
  length: number;
  dateAdded: string;
  dateModified: string;
}

interface ApiResponse {
  statusCode: number;
  data: {
    page: number;
    limit: number;
    totalPages: number;
    previousPage: boolean;
    nextPage: boolean;
    totalItems: number;
    currentPageItems: number;
    data: QuoteData[];
  };
  message: string;
  success: boolean;
}

function App() {
  const [quotes, setQuotes] = useState<QuoteData[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' ||
        (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  useEffect(() => {
    const fetchQuotes = async () => {
      setLoading(true);
      try {
        const res = await fetch(`https://api.freeapi.app/api/v1/public/quotes?page=${page}&limit=9`);
        const json: ApiResponse = await res.json();
        if (json.success) {
          setQuotes(json.data.data);
          setTotalPages(json.data.totalPages);
        }
      } catch (error) {
        console.error('Failed to fetch quotes:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuotes();
  }, [page]);

  const toggleTheme = () => setIsDark(!isDark);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="min-h-screen px-4 py-12 md:px-8 lg:px-16">
      <div className="max-w-7xl mx-auto">
        <header className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400">
              <Quote size={28} />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
              Inspire<span className="text-violet-500">Me</span>
            </h1>
          </div>
          
          <button
            onClick={toggleTheme}
            className="p-3 rounded-full bg-[var(--surface)] border border-[var(--border)] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-sm"
            aria-label="Toggle dark mode"
          >
            {isDark ? (
              <Sun className="text-yellow-400" size={20} />
            ) : (
              <Moon className="text-slate-700" size={20} />
            )}
          </button>
        </header>

        <main>
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-500"></div>
            </div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-max"
            >
              <AnimatePresence>
                {quotes.map((quote) => (
                  <motion.div
                    key={quote.id}
                    variants={itemVariants}
                    layoutId={`quote-${quote.id}`}
                    whileHover={{ y: -5, scale: 1.01 }}
                    className="flex flex-col p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group"
                  >
                    <div className="absolute top-0 right-0 -mt-4 -mr-4 text-violet-500/5 dark:text-violet-500/10 transition-transform group-hover:scale-110 group-hover:-rotate-12">
                      <Quote size={120} />
                    </div>
                    
                    <div className="flex-grow z-10">
                      <p className="text-lg md:text-xl font-medium leading-relaxed mb-6">
                        "{quote.content}"
                      </p>
                    </div>
                    
                    <div className="mt-auto z-10 pt-4 border-t border-[var(--border)] flex justify-between items-end">
                      <div>
                        <p className="font-semibold text-violet-600 dark:text-violet-400">
                          {quote.author}
                        </p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {quote.tags.map(tag => (
                            <span key={tag} className="text-xs px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-[var(--text-muted)]">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {!loading && (
            <div className="mt-12 flex justify-center items-center gap-6">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-3 rounded-full bg-[var(--surface)] border border-[var(--border)] hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={24} />
              </button>
              
              <span className="font-medium text-[var(--text-muted)]">
                Page {page} of {totalPages}
              </span>
              
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-3 rounded-full bg-[var(--surface)] border border-[var(--border)] hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={24} />
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
