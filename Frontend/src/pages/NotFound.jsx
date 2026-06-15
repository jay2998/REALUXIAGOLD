import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Home, Search, ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const NotFound = () => {
  useEffect(() => { document.title = '404 - Page Not Found | REALUXIA GOLD'; }, []);
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-28 h-28 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-8">
            <Search className="w-12 h-12 text-slate-300" />
          </div>
          <h1 className="text-6xl font-extrabold text-slate-800 mb-2">404</h1>
          <p className="text-xl font-bold text-slate-600 mb-2">Page Not Found</p>
          <p className="text-slate-500 mb-8">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/" className="btn-primary inline-flex items-center gap-2 px-6 py-3">
              <Home className="w-4 h-4" />
              Back to Home
            </Link>
            <Link to="/search" className="btn-secondary inline-flex items-center gap-2 px-6 py-3">
              <Search className="w-4 h-4" />
              Browse Properties
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
