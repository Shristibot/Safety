import { useState, useEffect } from 'react';
import api from '../api';
import { User, Star, Shield, Briefcase, Plus, X, Save } from 'lucide-react';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newSkill, setNewSkill] = useState('');
  const [newExp, setNewExp] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/api/users/me');
      setProfile(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfile(); }, []);

  const addSkill = () => {
    if (!newSkill.trim() || !profile) return;
    setProfile({ ...profile, skills: [...profile.skills, newSkill.trim()] });
    setNewSkill('');
  };

  const removeSkill = (idx) => {
    setProfile({ ...profile, skills: profile.skills.filter((_, i) => i !== idx) });
  };

  const addExperience = () => {
    if (!newExp.trim() || !profile) return;
    setProfile({ ...profile, experience: [...profile.experience, newExp.trim()] });
    setNewExp('');
  };

  const removeExperience = (idx) => {
    setProfile({ ...profile, experience: profile.experience.filter((_, i) => i !== idx) });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.put('/api/users/me', { skills: profile.skills, experience: profile.experience });
      setProfile(data);
    } catch (err) {
      console.error(err);
    }
    setSaving(false);
  };

  if (loading) return <div className="text-center py-20 font-medium text-slate-500">Loading profile...</div>;
  if (!profile) return <div className="text-center py-20 font-medium text-slate-500">Could not load profile.</div>;

  const trustColor = profile.trustScore >= 80 ? 'text-emerald-600' : profile.trustScore >= 50 ? 'text-yellow-600' : 'text-red-600';
  const trustBg = profile.trustScore >= 80 ? 'bg-emerald-50 border-emerald-200' : profile.trustScore >= 50 ? 'bg-yellow-50 border-yellow-200' : 'bg-red-50 border-red-200';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Profile Header Card */}
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 mb-8">
        <div className="bg-gradient-to-r from-primary to-indigo-700 px-8 py-10 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-white opacity-10"></div>
          <div className="flex items-center gap-5">
            <div className="h-20 w-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-3xl font-black border-4 border-white/30">
              {profile.name.charAt(0)}
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">{profile.name}</h1>
              <p className="text-white/80 text-sm font-medium mt-1">{profile.email}</p>
              <span className="inline-flex items-center mt-2 px-3 py-1 rounded-full text-sm font-bold bg-white/20 backdrop-blur-sm capitalize">
                <Briefcase className="w-4 h-4 mr-1.5" /> {profile.role}
              </span>
            </div>
          </div>
        </div>

        {/* Trust Score */}
        <div className="px-8 py-6">
          <div className={`${trustBg} border rounded-2xl p-5 flex items-center justify-between`}>
            <div className="flex items-center gap-3">
              <Shield className={`w-10 h-10 ${trustColor}`} />
              <div>
                <span className="text-sm font-medium text-slate-500 block">Your Trust Score</span>
                <span className={`text-3xl font-black ${trustColor}`}>{profile.trustScore}</span>
                <span className="text-sm text-slate-400 font-medium"> / 100</span>
              </div>
            </div>
            <div className="text-right">
              <div className="w-32 h-3 bg-slate-200 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-500 ${profile.trustScore >= 80 ? 'bg-emerald-500' : profile.trustScore >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${profile.trustScore}%` }}></div>
              </div>
              <span className="text-xs text-slate-400 font-medium mt-1 block">
                {profile.trustScore >= 80 ? 'Excellent' : profile.trustScore >= 50 ? 'Good' : 'Needs Improvement'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Skills */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
          <Star className="w-5 h-5 mr-2 text-primary" /> Skills
        </h2>
        <div className="flex flex-wrap gap-2 mb-4">
          {profile.skills.length === 0 && (
            <p className="text-sm text-slate-400 italic">No skills added yet. Add your first skill below!</p>
          )}
          {profile.skills.map((skill, idx) => (
            <span key={idx} className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-bold bg-primary/10 text-primary border border-primary/20">
              {skill}
              <button onClick={() => removeSkill(idx)} className="ml-1.5 text-primary/50 hover:text-primary transition">
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
            placeholder="e.g. React, Photography, Tutoring..."
            className="flex-1 px-4 py-2 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary transition"
          />
          <button onClick={addSkill} className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-bold hover:bg-violet-800 transition">
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Experience */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
          <Briefcase className="w-5 h-5 mr-2 text-primary" /> Experience
        </h2>
        <div className="space-y-2 mb-4">
          {profile.experience.length === 0 && (
            <p className="text-sm text-slate-400 italic">No experience added yet.</p>
          )}
          {profile.experience.map((exp, idx) => (
            <div key={idx} className="flex items-center justify-between bg-slate-50 px-4 py-3 rounded-xl border border-slate-100">
              <span className="text-sm font-medium text-slate-700">{exp}</span>
              <button onClick={() => removeExperience(idx)} className="text-slate-400 hover:text-red-500 transition">
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newExp}
            onChange={(e) => setNewExp(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addExperience())}
            placeholder="e.g. 2 years freelance web development..."
            className="flex-1 px-4 py-2 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary transition"
          />
          <button onClick={addExperience} className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-bold hover:bg-violet-800 transition">
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Save */}
      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-primary hover:bg-violet-800 disabled:bg-slate-300 transition"
      >
        <Save className="w-5 h-5 mr-2" />
        {saving ? 'Saving...' : 'Save Profile'}
      </button>
    </div>
  );
}
