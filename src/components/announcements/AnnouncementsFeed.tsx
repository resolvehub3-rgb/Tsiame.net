import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Megaphone, AlertTriangle, Info, Bell, Plus, X, Pin } from 'lucide-react';
import { Announcement, AnnouncementPriority } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { subscribeToAnnouncements, createAnnouncement } from '../../services/db';
import { formatDistanceToNow } from 'date-fns';

export const AnnouncementsFeed: React.FC = () => {
  const { user, profile, setShowAuthModal } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState<AnnouncementPriority>('important');
  const [authorRole, setAuthorRole] = useState('Tsiame Central Council');
  const [coverUrl, setCoverUrl] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToAnnouncements((data) => {
      setAnnouncements(data);
    });
    return () => unsubscribe();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) {
      setShowAuthModal(true);
      return;
    }
    if (!title.trim() || !content.trim()) return;

    setCreating(true);
    try {
      await createAnnouncement({
        title: title.trim(),
        content: content.trim(),
        priority,
        authorId: user.uid,
        authorName: profile.fullName,
        authorRole: authorRole.trim() || 'Community Leader',
        coverUrl: coverUrl || undefined,
        isPinned
      });

      setTitle('');
      setContent('');
      setShowCreateModal(false);
    } catch (err) {
      console.error('Failed to create announcement:', err);
    } finally {
      setCreating(false);
    }
  };

  const getPriorityBadge = (p: AnnouncementPriority) => {
    switch (p) {
      case 'urgent':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[10px] font-bold border border-rose-500/20 uppercase tracking-wider">
            <AlertTriangle className="w-3 h-3" />
            Urgent Notice
          </span>
        );
      case 'important':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-bold border border-amber-500/20 uppercase tracking-wider">
            <Bell className="w-3 h-3" />
            Important Update
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold border border-indigo-500/20 uppercase tracking-wider">
            <Info className="w-3 h-3" />
            Community Bulletin
          </span>
        );
    }
  };

  return (
    <div id="announcements-feed-view" className="space-y-5">
      {/* Header Banner */}
      <div className="p-5 md:p-6 rounded-2xl bg-linear-to-r from-amber-700 via-amber-600 to-indigo-800 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-xs mb-3">
            <Megaphone className="w-3.5 h-3.5" />
            <span>Official Council & Community Bulletins</span>
          </div>
          <h2 className="text-2xl font-bold font-display">
            Tsiame Official Announcements
          </h2>
          <p className="text-xs md:text-sm text-amber-100 mt-1">
            Verified updates from traditional authorities, town development executives, and diaspora committees.
          </p>
        </div>

        <button
          id="open-broadcast-btn"
          type="button"
          onClick={() => {
            if (!user) setShowAuthModal(true);
            else setShowCreateModal(true);
          }}
          className="absolute right-5 bottom-5 px-4 py-2.5 rounded-xl bg-white text-slate-900 font-bold text-xs shadow-lg hover:bg-amber-50 transition flex items-center gap-1.5 cursor-pointer z-10"
        >
          <Plus className="w-4 h-4 text-amber-600" />
          <span>New Bulletin</span>
        </button>
      </div>

      {/* Announcements List */}
      <div className="space-y-4">
        {announcements.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400">
            <Megaphone className="w-10 h-10 mx-auto mb-2 opacity-40 text-amber-500" />
            <p className="text-sm font-semibold">No announcements posted yet.</p>
            <p className="text-xs mt-1">Official council broadcasts will appear here.</p>
          </div>
        ) : (
          announcements.map((item) => {
            const timeAgo = (() => {
              try {
                return formatDistanceToNow(new Date(item.createdAt), { addSuffix: true });
              } catch {
                return 'recent';
              }
            })();

            return (
              <div
                key={item.id}
                className={`p-5 rounded-2xl bg-white dark:bg-slate-900 border shadow-sm transition ${
                  item.priority === 'urgent'
                    ? 'border-rose-300 dark:border-rose-900/50 bg-rose-50/30 dark:bg-rose-950/10'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    {getPriorityBadge(item.priority)}
                    {item.isPinned && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">
                        <Pin className="w-3 h-3" /> Pinned
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-400">{timeAgo}</span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5 font-display">
                  {item.title}
                </h3>

                <div className="text-xs font-semibold text-amber-600 dark:text-amber-400 mb-3">
                  Issued by: {item.authorRole} ({item.authorName})
                </div>

                <p className="text-xs md:text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                  {item.content}
                </p>

                {item.coverUrl && (
                  <div className="mt-4 rounded-xl overflow-hidden max-h-72">
                    <img
                      src={item.coverUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Broadcast Creation Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white font-display">
                  Publish Official Announcement
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Bulletin Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Traditional Council Resolution on Land Preservation"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Priority Level
                    </label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as AnnouncementPriority)}
                      className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    >
                      <option value="important">Important Update</option>
                      <option value="urgent">Urgent Notice</option>
                      <option value="general">General Bulletin</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Authority / Role
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Traditional Council, Town Exec"
                      value={authorRole}
                      onChange={(e) => setAuthorRole(e.target.value)}
                      className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Announcement Body
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Full announcement message for community members..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Photo URL (optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="pin-announcement"
                    checked={isPinned}
                    onChange={(e) => setIsPinned(e.target.checked)}
                    className="rounded text-amber-600 focus:ring-amber-500"
                  />
                  <label htmlFor="pin-announcement" className="text-xs text-slate-700 dark:text-slate-300">
                    Pin this bulletin to the top of the feed
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 text-xs text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="px-5 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {creating ? 'Broadcasting...' : 'Broadcast Bulletin'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
