import { useState, useEffect } from 'react';
import api from '../api';
import { AlertTriangle, ThumbsUp, MessageSquare, Send, Users } from 'lucide-react';

export default function Community() {
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState('');
  const [postType, setPostType] = useState('general');
  const [loading, setLoading] = useState(true);

  const fetchPosts = async () => {
    try {
      const { data } = await api.get('/api/community');
      setPosts(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => { fetchPosts(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newPost.trim()) return;
    try {
      const { data } = await api.post('/api/community', { content: newPost, type: postType });
      setPosts([data, ...posts]);
      setNewPost('');
      setPostType('general');
    } catch (err) {
      console.error(err);
    }
  };

  const typeConfig = {
    warning: { bg: 'bg-red-50', border: 'border-red-200', icon: <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />, label: 'Warning', labelBg: 'bg-red-100 text-red-700' },
    positive: { bg: 'bg-emerald-50', border: 'border-emerald-200', icon: <ThumbsUp className="w-5 h-5 text-emerald-500 flex-shrink-0" />, label: 'Positive', labelBg: 'bg-emerald-100 text-emerald-700' },
    general: { bg: 'bg-blue-50', border: 'border-blue-200', icon: <MessageSquare className="w-5 h-5 text-blue-500 flex-shrink-0" />, label: 'General', labelBg: 'bg-blue-100 text-blue-700' },
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900 flex items-center">
          <Users className="w-8 h-8 mr-3 text-primary" /> Community Board
        </h2>
        <p className="mt-2 text-md text-slate-500">Real experiences from women in the gig economy. Share, warn, and support each other.</p>
      </div>

      {/* New Post Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8">
        <h3 className="text-md font-bold text-slate-800 mb-3">Share your experience</h3>
        <textarea
          value={newPost}
          onChange={(e) => setNewPost(e.target.value)}
          placeholder="Had a good or bad experience with a gig? Share it with the community..."
          rows={3}
          className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary resize-none transition"
        />
        <div className="flex items-center justify-between mt-3">
          <div className="flex gap-2">
            {['general', 'positive', 'warning'].map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setPostType(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition capitalize ${postType === t ? typeConfig[t].labelBg + ' ring-2 ring-offset-1 ring-current' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            type="submit"
            disabled={!newPost.trim()}
            className="flex items-center px-5 py-2 bg-primary text-white rounded-xl text-sm font-bold hover:bg-violet-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition"
          >
            <Send className="w-4 h-4 mr-1.5" /> Post
          </button>
        </div>
      </form>

      {/* Posts Feed */}
      <div className="space-y-4">
        {loading ? (
          <p className="text-center text-slate-500 font-medium py-10">Loading posts...</p>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <MessageSquare className="mx-auto h-12 w-12 text-slate-300 mb-4" />
            <h3 className="text-lg font-medium text-slate-900">No community posts yet</h3>
            <p className="mt-1 text-slate-500">Be the first to share your experience!</p>
          </div>
        ) : (
          posts.map(post => {
            const cfg = typeConfig[post.type] || typeConfig.general;
            return (
              <div key={post.id} className={`${cfg.bg} ${cfg.border} border rounded-2xl p-5 transition hover:shadow-sm`}>
                <div className="flex items-start gap-3">
                  {cfg.icon}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-bold text-sm text-slate-900">{post.authorName}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${cfg.labelBg}`}>{cfg.label}</span>
                      <span className="text-xs text-slate-400 font-medium">
                        {new Date(post.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 font-medium leading-relaxed">{post.content}</p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
