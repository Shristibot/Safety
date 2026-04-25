import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { ShieldCheck, MapPin, Briefcase, Star, AlertTriangle, BadgeCheck, Clock, DollarSign, MessageCircle, X, Map } from 'lucide-react';

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [insights, setInsights] = useState([]);
  const [newInsight, setNewInsight] = useState('');
  const [insightType, setInsightType] = useState('tip');
  const [acceptMessage, setAcceptMessage] = useState('');

  // Phase 1 & 2 New States
  const [activeTab, setActiveTab] = useState('details');
  const [jobReviews, setJobReviews] = useState([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [jobRes, insightsRes, reviewsRes] = await Promise.all([
          api.get(`/api/jobs/${id}`),
          api.get(`/api/job-insights/${id}`).catch(() => ({ data: [] })),
          api.get(`/api/job-reviews/${id}`).catch(() => ({ data: [] }))
        ]);
        setJob(jobRes.data);
        setInsights(insightsRes.data);
        setJobReviews(reviewsRes.data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleAcceptJob = async () => {
    try {
      await api.post('/api/orders', { jobId: job.id });
      setAcceptMessage("Job accepted successfully. Next: Activate Safety Mode before starting work");
      setTimeout(() => {
        navigate('/my-work');
      }, 1500);
    } catch (err) {
      console.error(err);
      alert("Failed to accept job.");
    }
  };

  const handlePostInsight = async (e) => {
    e.preventDefault();
    if (!newInsight.trim()) return;
    try {
      const { data } = await api.post('/api/job-insights', { jobId: job.id, content: newInsight, type: insightType });
      setInsights([data, ...insights]);
      setNewInsight('');
      setInsightType('tip');
      showToast("Insight shared!");
    } catch (err) {
      console.error(err);
    }
  };

  const handlePostReview = async (e) => {
    e.preventDefault();
    if (!newReview.comment.trim()) return;
    try {
      const { data } = await api.post('/api/job-reviews', { jobId: job.id, ...newReview });
      setJobReviews([data, ...jobReviews]);
      setNewReview({ rating: 5, comment: '' });
      showToast("Review submitted successfully!");
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenMessages = async () => {
    setShowMessageModal(true);
    try {
      const { data } = await api.get(`/api/messages/${job.id}`);
      setMessages(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    try {
      const { data } = await api.post('/api/messages', {
        jobId: job.id,
        receiverId: job.employerId,
        text: newMessage
      });
      setMessages([...messages, data]);
      setNewMessage('');
      showToast("Message sent!");
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="text-center py-20 font-medium text-slate-500">Loading details...</div>;
  if (!job) return <div className="text-center py-20 font-medium text-slate-500">Job not found.</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-emerald-600 text-white px-6 py-3 rounded-full shadow-lg font-bold flex items-center animate-fade-in-down">
          <BadgeCheck className="w-5 h-5 mr-2" />
          {toastMessage}
        </div>
      )}

      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-indigo-700 px-8 py-10 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-white opacity-10"></div>
          <div className="absolute bottom-0 left-0 -ml-10 -mb-10 w-40 h-40 rounded-full bg-white opacity-5"></div>
          <div className="flex items-center flex-wrap gap-2 mb-4">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-white/20 backdrop-blur-sm">
              {job.isRemote ? 'Remote' : 'On-site'}
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-white/20 backdrop-blur-sm capitalize">
              <Briefcase className="w-4 h-4 mr-1.5" /> {job.category}
            </span>
            {job.verified ? (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-emerald-400/30 backdrop-blur-sm">
                <BadgeCheck className="w-4 h-4 mr-1.5" /> Verified Gig
              </span>
            ) : (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-red-400/30 backdrop-blur-sm">
                <AlertTriangle className="w-4 h-4 mr-1.5" /> Unverified
              </span>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">{job.title}</h1>
          {/* Pay + Location + Hours chips */}
          <div className="flex flex-wrap gap-3 text-sm font-medium text-white/80">
            {job.payRange && (
              <span className="flex items-center bg-white/10 px-3 py-1 rounded-lg"><DollarSign className="w-4 h-4 mr-1" />{job.payRange}</span>
            )}
            {job.location && (
              <span className="flex items-center bg-white/10 px-3 py-1 rounded-lg"><MapPin className="w-4 h-4 mr-1" />{job.location}</span>
            )}
            {job.workingHours && (
              <span className="flex items-center bg-white/10 px-3 py-1 rounded-lg"><Clock className="w-4 h-4 mr-1" />{job.workingHours}</span>
            )}
          </div>
        </div>

        {/* Tabs UI */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-8">
          <button 
            onClick={() => setActiveTab('details')}
            className={`py-4 px-6 font-bold text-sm border-b-2 transition-colors ${activeTab === 'details' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'}`}
          >
            Job Details
          </button>
          <button 
            onClick={() => setActiveTab('reviews')}
            className={`py-4 px-6 font-bold text-sm border-b-2 transition-colors ${activeTab === 'reviews' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'}`}
          >
            Employer Reviews ({jobReviews.length})
          </button>
        </div>

        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-8">
              
              {activeTab === 'details' ? (
                <>
                  {/* Description */}
              {job.description && (
                <div>
                  <h2 className="text-xl font-bold text-slate-900 mb-3 border-b border-slate-100 pb-2">About This Gig</h2>
                  <p className="text-sm text-slate-600 leading-relaxed font-medium">{job.description}</p>
                </div>
              )}

              {/* Employer Info */}
              <div>
                <h2 className="text-xl font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2">Employer Information</h2>
                <div className="flex items-start space-x-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary to-indigo-500 flex items-center justify-center font-bold text-white text-xl flex-shrink-0">
                    {job.employer.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-slate-900">{job.employer.name}</h3>
                    <div className="flex items-center mt-1 gap-3">
                      {job.verified ? (
                        <span className="flex items-center text-sm font-semibold text-emerald-700">
                          <BadgeCheck className="w-4 h-4 mr-1 text-emerald-500" /> Verified Employer
                        </span>
                      ) : (
                        <span className="flex items-center text-sm font-semibold text-orange-600">
                          <AlertTriangle className="w-4 h-4 mr-1" /> Unverified
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Safety & Trust */}
              <div>
                <h2 className="text-xl font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2">Safety & Trust Indicators</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col items-center justify-center text-center">
                    <Star className="w-8 h-8 text-yellow-400 mb-2 fill-current" />
                    <span className="text-sm font-medium text-slate-500">Trust Score</span>
                    <span className="text-2xl font-black text-slate-900">{job.employer.trustScore}</span>
                  </div>
                  <div className={`p-4 rounded-xl border flex flex-col items-center justify-center text-center ${job.riskLevel === 'Low' ? 'bg-green-50 border-green-100' : job.riskLevel === 'Moderate' ? 'bg-yellow-50 border-yellow-100' : 'bg-red-50 border-red-100'}`}>
                    <AlertTriangle className={`w-8 h-8 mb-2 ${job.riskLevel === 'Low' ? 'text-emerald-500' : job.riskLevel === 'Moderate' ? 'text-yellow-600' : 'text-red-500'}`} />
                    <span className="text-sm font-medium text-slate-500">Gig Risk Level</span>
                    <span className={`text-xl font-black ${job.riskLevel === 'Low' ? 'text-emerald-600' : job.riskLevel === 'Moderate' ? 'text-yellow-700' : 'text-red-600'}`}>{job.riskLevel}</span>
                  </div>
                </div>
              </div>

              {/* Safety Map (Phase 4) */}
              <div>
                <h2 className="text-xl font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2 flex items-center">
                  <Map className="w-5 h-5 mr-2 text-primary" /> Safety Heatmap
                </h2>
                <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5">
                  {/* Static safety map placeholder */}
                  <div className="relative w-full h-48 bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl overflow-hidden mb-3">
                    {/* Zones */}
                    <div className="absolute inset-0 flex">
                      <div className="flex-1 bg-emerald-200/60 flex items-end justify-center pb-2">
                        <span className="text-xs font-bold text-emerald-800 bg-white/80 px-2 py-0.5 rounded-full">Safe Zone</span>
                      </div>
                      <div className="flex-1 bg-yellow-200/60 flex items-end justify-center pb-2">
                        <span className="text-xs font-bold text-yellow-800 bg-white/80 px-2 py-0.5 rounded-full">Moderate</span>
                      </div>
                      <div className="w-1/4 bg-red-200/60 flex items-end justify-center pb-2">
                        <span className="text-xs font-bold text-red-800 bg-white/80 px-2 py-0.5 rounded-full">Risky</span>
                      </div>
                    </div>
                    {/* Dots */}
                    <div className="absolute top-6 left-[15%] w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-emerald-200 animate-pulse"></div>
                    <div className="absolute top-10 left-[30%] w-2 h-2 rounded-full bg-emerald-400"></div>
                    <div className="absolute top-16 left-[55%] w-3 h-3 rounded-full bg-yellow-500 ring-4 ring-yellow-200"></div>
                    <div className="absolute top-8 right-[10%] w-3 h-3 rounded-full bg-red-500 ring-4 ring-red-200 animate-pulse"></div>
                  </div>
                  <p className="text-xs text-slate-500 font-medium italic">Based on community reports and past activity in this area.</p>
                </div>
              </div>

              {/* Job Insights Section */}
              <div className="mt-10">
                <h2 className="text-xl font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2">What other women experienced</h2>
                
                <form onSubmit={handlePostInsight} className="bg-white rounded-xl border border-slate-200 p-4 mb-6">
                  <textarea
                    value={newInsight}
                    onChange={(e) => setNewInsight(e.target.value)}
                    placeholder="Share your experience or tip for this specific gig..."
                    rows={2}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary resize-none transition"
                  />
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex gap-2">
                      {['tip', 'positive', 'warning'].map(t => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setInsightType(t)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition capitalize ${insightType === t ? (t === 'warning' ? 'bg-red-100 text-red-700' : t === 'positive' ? 'bg-emerald-100 text-emerald-700' : 'bg-yellow-100 text-yellow-700') + ' ring-2 ring-offset-1 ring-current' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                    <button
                      type="submit"
                      disabled={!newInsight.trim()}
                      className="px-4 py-1.5 bg-primary text-white rounded-lg text-xs font-bold hover:bg-violet-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition"
                    >
                      Post Insight
                    </button>
                  </div>
                </form>

                {insights.length > 0 ? (
                  <div className="space-y-4">
                    {insights.map(insight => {
                      const isWarning = insight.type === 'warning';
                      const isPos = insight.type === 'positive';
                      const bgClass = isWarning ? 'bg-red-50 border-red-200' : isPos ? 'bg-emerald-50 border-emerald-200' : 'bg-yellow-50 border-yellow-200';
                      const textClass = isWarning ? 'text-red-800' : isPos ? 'text-emerald-800' : 'text-yellow-800';
                      
                      return (
                        <div key={insight.id} className={`${bgClass} border p-4 rounded-xl`}>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-sm text-slate-900">{insight.authorName}</span>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-bold bg-white ${textClass} capitalize`}>{insight.type}</span>
                            <span className="text-xs text-slate-400 ml-auto">
                              {new Date(insight.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className={`text-sm font-medium ${textClass}`}>{insight.content}</p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 font-medium italic bg-slate-50 p-4 rounded-xl border border-slate-100">No community insights yet. Be the first to share!</p>
                )}
              </div>
            </>
          ) : (
                /* REVIEWS TAB */
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <h2 className="text-xl font-bold text-slate-900">Worker Reviews</h2>
                    {jobReviews.length > 0 && (
                      <div className="flex items-center text-yellow-500 font-bold bg-yellow-50 px-3 py-1 rounded-full text-sm">
                        <Star className="w-4 h-4 fill-current mr-1" />
                        {(jobReviews.reduce((acc, curr) => acc + curr.rating, 0) / jobReviews.length).toFixed(1)} / 5.0
                      </div>
                    )}
                  </div>

                  <form onSubmit={handlePostReview} className="bg-slate-50 rounded-xl border border-slate-200 p-5">
                    <h3 className="text-sm font-bold text-slate-700 mb-3">Write a review</h3>
                    <div className="flex items-center mb-3">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewReview({ ...newReview, rating: star })}
                          className="focus:outline-none"
                        >
                          <Star className={`w-6 h-6 ${star <= newReview.rating ? 'text-yellow-400 fill-current' : 'text-slate-300'}`} />
                        </button>
                      ))}
                    </div>
                    <textarea
                      value={newReview.comment}
                      onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                      placeholder="Share your experience working with this employer..."
                      rows={3}
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary resize-none mb-3"
                    />
                    <button
                      type="submit"
                      disabled={!newReview.comment.trim()}
                      className="px-5 py-2 bg-primary text-white rounded-lg text-sm font-bold hover:bg-violet-800 disabled:bg-slate-300 transition"
                    >
                      Submit Review
                    </button>
                  </form>

                  {jobReviews.length > 0 ? (
                    <div className="space-y-4">
                      {jobReviews.map(review => (
                        <div key={review.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <span className="font-bold text-slate-900 text-sm block">{review.authorName}</span>
                              <div className="flex items-center mt-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-slate-200'}`} />
                                ))}
                              </div>
                            </div>
                            <span className="text-xs text-slate-400 font-medium">
                              {new Date(review.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm text-slate-700 leading-relaxed mt-3">{review.comment}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-10 bg-slate-50 rounded-xl border border-slate-200">
                      <Star className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                      <p className="text-slate-500 font-medium">No reviews yet.</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Sidebar */}
            <div className="space-y-6">
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 shadow-sm sticky top-24">
                <h3 className="text-lg font-bold text-slate-900 mb-4">Ready to work?</h3>
                <p className="text-sm text-slate-600 mb-6 font-medium">By accepting this job, you agree to our safety protocols.</p>
                {acceptMessage ? (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-sm font-bold mb-3 animate-pulse">
                    {acceptMessage}
                  </div>
                ) : (
                  <button 
                    onClick={handleAcceptJob}
                    className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-emerald-500 hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition transform hover:-translate-y-0.5 mb-3"
                  >
                    <ShieldCheck className="w-5 h-5 mr-2" />
                    Accept Job Safely
                  </button>
                )}

                {/* Message Client (Phase 5) */}
                <button 
                  onClick={handleOpenMessages}
                  className="w-full flex justify-center items-center py-3 px-4 border border-slate-300 rounded-xl shadow-sm text-sm font-bold text-slate-700 bg-white hover:bg-slate-50 transition"
                >
                  <MessageCircle className="w-5 h-5 mr-2 text-primary" />
                  Message Client
                </button>
              </div>

              {/* Quick Info */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Quick Info</h4>
                {job.payRange && <div className="flex justify-between text-sm"><span className="text-slate-500 font-medium">Pay</span><span className="font-bold text-slate-800">{job.payRange}</span></div>}
                {job.location && <div className="flex justify-between text-sm"><span className="text-slate-500 font-medium">Location</span><span className="font-bold text-slate-800">{job.location}</span></div>}
                {job.workingHours && <div className="flex justify-between text-sm"><span className="text-slate-500 font-medium">Hours</span><span className="font-bold text-slate-800">{job.workingHours}</span></div>}
                <div className="flex justify-between text-sm"><span className="text-slate-500 font-medium">Type</span><span className="font-bold text-slate-800 capitalize">{job.isRemote ? 'Remote' : 'On-site'}</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Message Modal (Functional) */}
      {showMessageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-100 flex flex-col h-[600px] max-h-[80vh]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="text-lg font-bold text-slate-900 flex items-center">
                <MessageCircle className="w-5 h-5 mr-2 text-primary" /> Message {job.employer.name}
              </h3>
              <button onClick={() => setShowMessageModal(false)} className="text-slate-400 hover:text-slate-700 transition bg-slate-200 hover:bg-slate-300 p-1 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 p-6 space-y-4 overflow-y-auto bg-white">
              {messages.length > 0 ? (
                messages.map(msg => {
                  // Assuming current user is not the employer (in reality we'd check against our own user ID)
                  // For demo, if senderName is our employer, it's a received message
                  const isSent = msg.senderName !== job.employer.name;
                  return (
                    <div key={msg.id} className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}>
                      <div className={`${isSent ? 'bg-primary text-white rounded-tr-none' : 'bg-slate-100 text-slate-800 rounded-tl-none'} px-4 py-3 rounded-2xl max-w-[80%] shadow-sm`}>
                        <p className="text-sm font-medium">{msg.text}</p>
                        <span className={`text-[10px] mt-1 block opacity-70 ${isSent ? 'text-right' : 'text-left'}`}>
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <MessageCircle className="w-12 h-12 text-slate-200 mb-3" />
                  <p className="text-slate-500 font-medium">No messages yet. Start the conversation!</p>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50">
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <input 
                  type="text" 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..." 
                  className="flex-1 px-4 py-3 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary shadow-sm" 
                />
                <button 
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="px-6 py-3 bg-primary text-white rounded-xl text-sm font-bold hover:bg-violet-800 disabled:bg-slate-300 transition shadow-sm"
                >
                  Send
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
