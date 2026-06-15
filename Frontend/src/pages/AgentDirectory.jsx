import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Search, MapPin, Phone, Mail, Star, ShieldCheck, Building2, ChevronRight, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { getJson } from '../lib/api';
import { formatPhone } from '../lib/utils';

const AgentDirectory = () => {
  useEffect(() => { document.title = 'Find Agents | REALUXIA GOLD'; }, []);
  const navigate = useNavigate();

  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('');

  useEffect(() => {
    let ignore = false;
    const load = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (cityFilter) params.set('city', cityFilter);
        if (search) params.set('q', search);
        const data = await getJson(`/auth/agents?${params.toString()}`);
        if (!ignore) setAgents(data.agents || []);
      } catch { /* keep empty */ } finally {
        if (!ignore) setLoading(false);
      }
    };
    const timeout = setTimeout(load, 300);
    return () => { ignore = true; clearTimeout(timeout); };
  }, [search, cityFilter]);

  const cities = ['', 'Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Gujranwala', 'Faisalabad', 'Multan'];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="pt-28 pb-20 max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="mb-10">
          <span className="text-accent-gold font-bold uppercase tracking-widest text-sm">Agent Network</span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-800 mt-2">Find a Verified Agent</h1>
          <p className="text-slate-500 mt-2 max-w-xl">Connect with trusted real estate agents across Pakistan.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-accent-gold" />
            <input
              type="text"
              placeholder="Search agents by name, location..."
              className="input-field pl-12"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="input-field max-w-[200px] appearance-none"
          >
            <option value="">All Cities</option>
            {cities.filter(Boolean).map(c => <option key={c}>{c}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-accent-gold animate-spin" />
          </div>
        ) : agents.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200">
            <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-700 mb-2">No agents found</h3>
            <p className="text-sm text-slate-500">Try adjusting your search criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agents.map((agent, i) => (
              <motion.div
                key={agent.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-14 h-14 rounded-2xl bg-accent-gold/20 flex items-center justify-center text-accent-gold-dark text-lg font-bold shrink-0">
                    {agent.name?.charAt(0).toUpperCase() || 'A'}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-800 truncate">{agent.name}</h3>
                      {agent.isVerified && <ShieldCheck className="w-4 h-4 text-accent-gold shrink-0" title="Verified Agent" />}
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-400 text-sm mt-0.5">
                      <MapPin className="w-3 h-3" />
                      <span className="truncate">{agent.city || 'Pakistan'}</span>
                    </div>
                    <span className="text-xs text-slate-400">{agent._count?.properties || 0} active listings</span>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  {agent.phone && (
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Phone className="w-3.5 h-3.5 text-accent-teal shrink-0" />
                      <span>{formatPhone(agent.phone)}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Mail className="w-3.5 h-3.5 text-accent-gold shrink-0" />
                    <span className="truncate">{agent.email}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button onClick={() => navigate('/chat', { state: { recipientId: agent.id, name: agent.name } })} className="btn-primary flex-1 text-sm py-2.5">
                    Message
                  </button>
                  <Link to={`/search?city=${agent.city || ''}`} className="btn-secondary flex-1 text-sm py-2.5">
                    View Listings
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default AgentDirectory;
