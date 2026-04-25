import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid } from 'recharts';
import { TrendingUp, Briefcase, AlertTriangle, DollarSign } from 'lucide-react';

export default function Dashboard() {
  // Mock data for analytics
  const earningsData = [
    { month: 'Jan', earnings: 4500 },
    { month: 'Feb', earnings: 6200 },
    { month: 'Mar', earnings: 5100 },
    { month: 'Apr', earnings: 8400 },
    { month: 'May', earnings: 10200 },
    { month: 'Jun', earnings: 12500 }
  ];

  const jobsData = [
    { name: 'Tech', value: 12 },
    { name: 'Non-Tech', value: 8 },
    { name: 'Remote', value: 15 }
  ];

  const riskData = [
    { name: 'Low Risk', value: 25 },
    { name: 'Moderate Risk', value: 5 },
    { name: 'High Risk', value: 0 }
  ];

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900">Your Analytics Dashboard</h2>
        <p className="text-slate-500 mt-2">Track your earnings, job history, and safety stats.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center">
          <div className="bg-emerald-100 p-3 rounded-xl mr-4"><DollarSign className="w-6 h-6 text-emerald-600" /></div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Total Earnings</p>
            <h3 className="text-2xl font-black text-slate-900">₹46,900</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center">
          <div className="bg-primary/10 p-3 rounded-xl mr-4"><Briefcase className="w-6 h-6 text-primary" /></div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Jobs Completed</p>
            <h3 className="text-2xl font-black text-slate-900">35</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center">
          <div className="bg-blue-100 p-3 rounded-xl mr-4"><TrendingUp className="w-6 h-6 text-blue-600" /></div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Avg Rating</p>
            <h3 className="text-2xl font-black text-slate-900">4.9/5</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center">
          <div className="bg-orange-100 p-3 rounded-xl mr-4"><AlertTriangle className="w-6 h-6 text-orange-600" /></div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Safety Incidents</p>
            <h3 className="text-2xl font-black text-slate-900">0</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Earnings Chart */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Earnings Over Time</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={earningsData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} tickFormatter={(val) => `₹${val}`} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Line type="monotone" dataKey="earnings" stroke="#6366f1" strokeWidth={4} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories & Risk Distribution */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-col">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Job Categories</h3>
            <div className="flex-1 min-h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={jobsData} innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value">
                    {jobsData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-2 justify-center mt-2">
              {jobsData.map((entry, idx) => (
                <div key={entry.name} className="flex items-center text-xs text-slate-600 font-medium">
                  <div className="w-3 h-3 rounded-full mr-1" style={{backgroundColor: COLORS[idx % COLORS.length]}}></div>
                  {entry.name}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-col">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Risk Exposure</h3>
            <div className="flex-1 min-h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={riskData} innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value">
                    <Cell fill="#10b981" /> {/* Low */}
                    <Cell fill="#f59e0b" /> {/* Moderate */}
                    <Cell fill="#ef4444" /> {/* High */}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-2 justify-center mt-2">
              {riskData.map((entry, idx) => {
                const colors = ['#10b981', '#f59e0b', '#ef4444'];
                return (
                  <div key={entry.name} className="flex items-center text-xs text-slate-600 font-medium">
                    <div className="w-3 h-3 rounded-full mr-1" style={{backgroundColor: colors[idx]}}></div>
                    {entry.name}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
