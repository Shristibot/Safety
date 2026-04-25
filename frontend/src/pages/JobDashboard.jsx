import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { Search, MapPin, Briefcase, ShieldAlert, Star, BadgeCheck, Clock, DollarSign } from 'lucide-react';

export default function JobDashboard() {
  const [jobs, setJobs] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const query = filter !== 'all' ? `?category=${filter}` : '';
        const { data } = await api.get(`/api/jobs${query}`);
        setJobs(data);
      } catch (err) {
        console.error("Failed to fetch jobs");
      }
    };
    fetchJobs();
  }, [filter]);

  const filteredJobs = jobs.filter(job =>
    job.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="md:flex md:items-center md:justify-between mb-8">
        <div className="flex-1 min-w-0">
          <h2 className="text-3xl font-bold leading-7 text-slate-900 sm:text-4xl sm:truncate">
            Discover Safe Work
          </h2>
          <p className="mt-2 text-md text-slate-500">
            Every job is vetted. Every employer is scored.
          </p>
        </div>
        <div className="mt-4 flex md:mt-0 space-x-2">
          {['all', 'tech', 'non-tech'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-full font-medium transition capitalize ${filter === f ? 'bg-primary text-white shadow-md' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'}`}
            >
              {f === 'all' ? 'All Jobs' : f === 'tech' ? 'Tech' : 'Non-Tech'}
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="mb-8 relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
        <input
          type="text"
          placeholder="Search jobs by title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-2xl bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-sm font-medium text-slate-800 placeholder-slate-400 transition"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredJobs.map((job) => (
          <Link key={job.id} to={`/jobs/${job.id}`} className="block group">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 hover:shadow-xl transition-all duration-300 transform group-hover:-translate-y-1 relative overflow-hidden">
              {/* Risk stripe */}
              <div className={`absolute top-0 left-0 w-1.5 h-full ${job.riskLevel === 'Low' ? 'bg-emerald-500' : job.riskLevel === 'Moderate' ? 'bg-yellow-400' : 'bg-red-500'}`}></div>
              
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center text-xs text-slate-500 font-semibold bg-slate-100 px-2.5 py-1 rounded-lg capitalize">
                    <Briefcase className="mr-1 h-3.5 w-3.5 text-slate-400" />
                    {job.category}
                  </span>
                  {job.verified ? (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <BadgeCheck className="mr-1 h-3 w-3" /> Verified
                    </span>
                  ) : null}
                </div>
                {job.isRemote ? (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    Remote
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-orange-50 text-orange-700 border border-orange-200">
                    <MapPin className="mr-1 h-3 w-3" /> On-site
                  </span>
                )}
              </div>

              <h3 className="text-lg font-bold text-slate-900 mb-1 line-clamp-2 group-hover:text-primary transition-colors">
                {job.title}
              </h3>

              {/* Pay + Location row */}
              <div className="flex flex-wrap gap-x-4 gap-y-1 mb-4 text-xs text-slate-500 font-medium">
                {job.payRange && (
                  <span className="flex items-center"><DollarSign className="h-3 w-3 mr-0.5 text-emerald-500" />{job.payRange}</span>
                )}
                {job.location && (
                  <span className="flex items-center"><MapPin className="h-3 w-3 mr-0.5 text-slate-400" />{job.location}</span>
                )}
                {job.workingHours && (
                  <span className="flex items-center"><Clock className="h-3 w-3 mr-0.5 text-slate-400" />{job.workingHours}</span>
                )}
              </div>

              <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
                <div className="flex items-center">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-indigo-500 flex items-center justify-center font-bold text-white text-xs mr-2 flex-shrink-0">
                    {job.employer.name.charAt(0)}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-slate-900 line-clamp-1">{job.employer.name}</span>
                    <div className="flex items-center text-xs text-slate-500 font-medium">
                      <Star className="h-3 w-3 text-yellow-400 mr-1 fill-current" />
                      Trust: <span className="font-bold text-slate-700 ml-0.5">{job.employer.trustScore}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col items-end">
                  <span className={`text-sm font-bold flex items-center ${job.riskLevel === 'Low' ? 'text-emerald-600' : job.riskLevel === 'Moderate' ? 'text-yellow-600' : 'text-red-600'}`}>
                    <ShieldAlert className="w-3.5 h-3.5 mr-1" />
                    {job.riskLevel}
                  </span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
      
      {filteredJobs.length === 0 && (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <Search className="mx-auto h-12 w-12 text-slate-300 mb-4" />
          <h3 className="text-lg font-medium text-slate-900">No jobs found</h3>
          <p className="mt-1 text-slate-500">Try adjusting your filters or search term.</p>
        </div>
      )}
    </div>
  );
}
