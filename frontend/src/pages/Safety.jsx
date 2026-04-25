import { Shield, Map, Clock, CheckCircle, ShieldCheck, MapPin, AlertTriangle } from 'lucide-react';

export default function Safety() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-center mb-10">
        <Shield className="w-16 h-16 text-primary mx-auto mb-4" />
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Your Safety, Our Priority</h1>
        <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
          SheBuilds is designed from the ground up to protect women in the gig economy. Here is how we ensure you stay safe before, during, and after every job.
        </p>
      </div>

      <div className="space-y-12">
        {/* Section A: Before Work */}
        <div className="bg-white rounded-3xl shadow-md border border-slate-100 overflow-hidden">
          <div className="bg-slate-50 px-8 py-6 border-b border-slate-100 flex items-center">
            <div className="bg-blue-100 text-blue-600 p-2 rounded-xl mr-4"><Map className="w-6 h-6" /></div>
            <h2 className="text-2xl font-bold text-slate-900">1. Before Work</h2>
          </div>
          <div className="p-8">
            <p className="text-slate-600 mb-6 font-medium">We arm you with critical data before you even accept a job. No blind spots.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-blue-50 border border-blue-100 p-5 rounded-2xl">
                <h3 className="font-bold text-slate-900 flex items-center mb-2"><ShieldCheck className="w-5 h-5 text-blue-500 mr-2" /> Trust Scores & Risk Levels</h3>
                <p className="text-sm text-slate-700">Every employer has a visible trust score based on verified past interactions. Every gig is pre-assessed for risk (Low, Moderate, High) based on location and timing.</p>
              </div>
              <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-2xl">
                <h3 className="font-bold text-slate-900 flex items-center mb-2"><MapPin className="w-5 h-5 text-emerald-500 mr-2" /> Safety Heatmaps</h3>
                <p className="text-sm text-slate-700">We aggregate community reports to highlight safe and risky zones. You can visually assess a job's location on our heatmap before committing.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Section B: During Work */}
        <div className="bg-white rounded-3xl shadow-md border border-slate-100 overflow-hidden">
          <div className="bg-slate-50 px-8 py-6 border-b border-slate-100 flex items-center">
            <div className="bg-emerald-100 text-emerald-600 p-2 rounded-xl mr-4"><Clock className="w-6 h-6" /></div>
            <h2 className="text-2xl font-bold text-slate-900">2. During Work</h2>
          </div>
          <div className="p-8">
            <p className="text-slate-600 mb-6 font-medium">When you are on the job, our system watches your back actively.</p>
            <div className="bg-slate-900 text-white p-6 rounded-2xl mb-6 relative overflow-hidden">
              <div className="absolute right-0 top-0 w-32 h-32 bg-emerald-500/20 rounded-full -mr-10 -mt-10 blur-2xl"></div>
              <div className="flex items-center justify-between relative z-10">
                <div>
                  <h3 className="font-bold text-lg mb-1 flex items-center"><Shield className="w-5 h-5 text-emerald-400 mr-2" /> Active Safety Mode</h3>
                  <p className="text-slate-400 text-sm">Inactivity detection is running. You must check in periodically.</p>
                </div>
                <div className="bg-emerald-500/20 text-emerald-400 px-4 py-2 rounded-full text-sm font-bold animate-pulse border border-emerald-500/30">
                  Monitoring...
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-bold text-slate-900 flex items-center mb-2 text-sm"><AlertTriangle className="w-4 h-4 text-orange-500 mr-2" /> Inactivity Alerts</h3>
                <p className="text-sm text-slate-600">If you don't interact with the app for a set period, we trigger a loud visual and auditory alarm asking "Are you safe?".</p>
              </div>
              <div>
                <h3 className="font-bold text-slate-900 flex items-center mb-2 text-sm"><CheckCircle className="w-4 h-4 text-primary mr-2" /> Manual Check-ins</h3>
                <p className="text-sm text-slate-600">Log timestamps proving your ongoing safety. If you miss a check-in, your emergency contacts are automatically notified.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Section C: After Work */}
        <div className="bg-white rounded-3xl shadow-md border border-slate-100 overflow-hidden">
          <div className="bg-slate-50 px-8 py-6 border-b border-slate-100 flex items-center">
            <div className="bg-purple-100 text-purple-600 p-2 rounded-xl mr-4"><CheckCircle className="w-6 h-6" /></div>
            <h2 className="text-2xl font-bold text-slate-900">3. After Work</h2>
          </div>
          <div className="p-8">
            <p className="text-slate-600 mb-6 font-medium">Your work is done, but our protection cycle continues to help the community.</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Step 1</span>
                <h4 className="font-bold text-slate-800 text-sm mb-1">Guaranteed Payment</h4>
                <p className="text-xs text-slate-500">Funds are held in escrow. Once you mark work as completed, payment is released automatically.</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Step 2</span>
                <h4 className="font-bold text-slate-800 text-sm mb-1">Leave a Review</h4>
                <p className="text-xs text-slate-500">Rate the employer to adjust their Trust Score for future workers.</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Step 3</span>
                <h4 className="font-bold text-slate-800 text-sm mb-1">Community Insights</h4>
                <p className="text-xs text-slate-500">Post warnings, tips, or positive experiences on the specific job listing to help other women.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
