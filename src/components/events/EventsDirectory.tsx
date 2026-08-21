import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Calendar,
  MapPin,
  Clock,
  Plus,
  Users,
  CheckCircle2,
  Star,
  X,
  Share2,
  Sparkles
} from 'lucide-react';
import { CommunityEvent, EventRsvpStatus } from '../../types';
import { useAuth } from '../../context/AuthContext';
import {
  subscribeToEvents,
  createEvent,
  rsvpEvent,
  subscribeToUserEventRsvp
} from '../../services/db';
import { Avatar } from '../common/Avatar';

const EVENT_CATEGORIES = [
  'All Events',
  'Cultural Festival',
  'Town Hall',
  'Youth & Education',
  'Agribusiness & Market Day',
  'Health & Wellness',
  'Sports & Football Derby',
  'Diaspora Gathering'
];

export const EventsDirectory: React.FC = () => {
  const { user, profile, setShowAuthModal } = useAuth();
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All Events');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // New Event Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Cultural Festival');
  const [location, setLocation] = useState('Tsiame Durbar Grounds, Volta Region');
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('10:00 AM');
  const [coverUrl, setCoverUrl] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToEvents((data) => {
      setEvents(data);
    });
    return () => unsubscribe();
  }, []);

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) {
      setShowAuthModal(true);
      return;
    }
    if (!title.trim() || !startDate) return;

    setCreating(true);
    try {
      await createEvent({
        title: title.trim(),
        description: description.trim(),
        category,
        location: location.trim(),
        startDate,
        startTime,
        coverUrl:
          coverUrl ||
          'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=80',
        organizerId: user.uid,
        organizerName: profile.fullName,
        organizerAvatar: profile.avatarUrl
      });

      setTitle('');
      setDescription('');
      setShowCreateModal(false);
    } catch (err) {
      console.error('Failed to create event:', err);
    } finally {
      setCreating(false);
    }
  };

  const filteredEvents = events.filter((ev) => {
    return selectedCategory === 'All Events' || ev.category === selectedCategory;
  });

  return (
    <div id="events-directory-view" className="space-y-5">
      {/* Hero Header */}
      <div className="p-5 md:p-6 rounded-2xl bg-linear-to-r from-indigo-700 to-amber-600 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-xs mb-3">
            <Calendar className="w-3.5 h-3.5" />
            <span>Community Gatherings & Durbars</span>
          </div>
          <h2 className="text-2xl font-bold font-display">
            Tsiame Community Events
          </h2>
          <p className="text-xs md:text-sm text-indigo-100 mt-1">
            Stay updated with traditional festivals, clan meetings, project commissioning, and youth sports events.
          </p>
        </div>

        <button
          id="open-create-event-btn"
          type="button"
          onClick={() => {
            if (!user) setShowAuthModal(true);
            else setShowCreateModal(true);
          }}
          className="absolute right-5 bottom-5 px-4 py-2.5 rounded-xl bg-white text-slate-900 font-bold text-xs shadow-lg hover:bg-amber-50 transition flex items-center gap-1.5 cursor-pointer z-10"
        >
          <Plus className="w-4 h-4 text-indigo-600" />
          <span>Host Event</span>
        </button>
      </div>

      {/* Categories Bar */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {EVENT_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              selectedCategory === cat
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredEvents.length === 0 ? (
          <div className="col-span-full p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400">
            <Calendar className="w-10 h-10 mx-auto mb-2 opacity-40 text-amber-500" />
            <p className="text-sm font-semibold">No upcoming events found.</p>
            <p className="text-xs mt-1">Schedule an event for your clan or community group!</p>
          </div>
        ) : (
          filteredEvents.map((event) => <EventCard key={event.id} event={event} />)
        )}
      </div>

      {/* Create Event Modal */}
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
                  Publish a Community Event
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateEvent} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Event Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 2026 Tsiame Hogbetsotso Mini-Festival & Fundraiser"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    >
                      {EVENT_CATEGORIES.filter((c) => c !== 'All Events').map((c) => (
                        <option key={c} value={c} className="bg-slate-900 text-white">
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      required
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Start Time
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 09:00 AM"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Venue / Location
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Tsiame Durbar Grounds"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Event Description
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Details about program, speakers, activities, dress code, and objectives..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Banner Photo URL (optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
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
                    {creating ? 'Publishing...' : 'Publish Event'}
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

const EventCard: React.FC<{ event: CommunityEvent }> = ({ event }) => {
  const { user, profile, setShowAuthModal } = useAuth();
  const [userRsvp, setUserRsvp] = useState<EventRsvpStatus | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setUserRsvp(null);
      return;
    }
    const unsubscribe = subscribeToUserEventRsvp(event.id, user.uid, (status) => {
      setUserRsvp(status);
    });
    return () => unsubscribe();
  }, [event.id, user]);

  const handleRsvp = async (status: EventRsvpStatus) => {
    if (!user || !profile) {
      setShowAuthModal(true);
      return;
    }
    setLoading(true);
    try {
      await rsvpEvent(
        event.id,
        { uid: user.uid, fullName: profile.fullName, avatarUrl: profile.avatarUrl },
        status
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:shadow-md transition">
      <div>
        <div className="relative h-32 -mx-4 -mt-4 mb-3 rounded-t-2xl overflow-hidden bg-slate-800">
          <img
            src={event.coverUrl || 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80'}
            alt={event.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-2 left-2 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-xs text-[11px] font-bold text-white flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-amber-400" />
            <span>{event.startDate}</span>
          </div>
        </div>

        <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wider">
          {event.category}
        </span>

        <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1.5 line-clamp-2">
          {event.title}
        </h3>

        <div className="space-y-1 mt-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{event.startTime || '10:00 AM'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            <span className="truncate">{event.location}</span>
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 mt-2.5 line-clamp-2 leading-relaxed">
          {event.description}
        </p>
      </div>

      {/* RSVP Action Footer */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          {event.attendeesCount || 0} attending • {event.interestedCount || 0} interested
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleRsvp('going')}
            disabled={loading}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
              userRsvp === 'going'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-emerald-50 hover:text-emerald-600'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{userRsvp === 'going' ? 'Going ✓' : 'Going'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleRsvp('interested')}
            disabled={loading}
            className={`p-1.5 rounded-xl text-xs transition cursor-pointer ${
              userRsvp === 'interested'
                ? 'bg-amber-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-amber-500'
            }`}
            title="Interested"
          >
            <Star className={`w-4 h-4 ${userRsvp === 'interested' ? 'fill-white' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
};
