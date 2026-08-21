import React, { useState, useEffect } from 'react';
import { Calendar, Users, Megaphone, ArrowRight, MapPin, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CommunityEvent, Group, Announcement } from '../../types';
import {
  subscribeToEvents,
  subscribeToGroups,
  subscribeToAnnouncements
} from '../../services/db';
import { CommunityPulseWidget } from './CommunityPulseWidget';
import { CommunityClimateWidget } from './CommunityClimateWidget';

interface SidebarRightProps {
  onNavigate: (tab: string) => void;
}

export const SidebarRight: React.FC<SidebarRightProps> = ({ onNavigate }) => {
  const { t } = useTranslation();
  const [upcomingEvents, setUpcomingEvents] = useState<CommunityEvent[]>([]);
  const [activeGroups, setActiveGroups] = useState<Group[]>([]);
  const [recentAnnouncements, setRecentAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    const unsubEvents = subscribeToEvents((data) => {
      setUpcomingEvents(data.slice(0, 2));
    });
    const unsubGroups = subscribeToGroups((data) => {
      setActiveGroups(data.slice(0, 3));
    });
    const unsubAnnounce = subscribeToAnnouncements((data) => {
      setRecentAnnouncements(data.slice(0, 2));
    });

    return () => {
      unsubEvents();
      unsubGroups();
      unsubAnnounce();
    };
  }, []);

  return (
    <aside className="w-80 shrink-0 hidden lg:flex flex-col gap-4 sticky top-20 h-[calc(100vh-5.5rem)] overflow-y-auto pr-1 pb-10 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700">
      {/* Community Climate & Agro-Travel Conditions Widget */}
      <CommunityClimateWidget />

      {/* Community Pulse Engagement Visualization (D3) */}
      <CommunityPulseWidget />

      {/* Official Council Bulletin Highlights */}
      {recentAnnouncements.length > 0 && (
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
              <Megaphone className="w-3.5 h-3.5 text-amber-500" />
              <span>{t('announcements.title', 'Council Bulletins')}</span>
            </div>
            <button
              onClick={() => onNavigate('announcements')}
              className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
            >
              {t('common.view', 'View all')}
            </button>
          </div>

          <div className="space-y-2">
            {recentAnnouncements.map((ann) => (
              <div
                key={ann.id}
                onClick={() => onNavigate('announcements')}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <span
                  className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${
                    ann.priority === 'urgent'
                      ? 'bg-rose-500/10 text-rose-600'
                      : 'bg-amber-500/10 text-amber-600'
                  }`}
                >
                  {ann.priority}
                </span>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-1 line-clamp-1">
                  {ann.title}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                  {ann.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Community Events */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
            <Calendar className="w-3.5 h-3.5 text-indigo-500" />
            <span>{t('events.title', 'Upcoming Durbars & Events')}</span>
          </div>
          <button
            onClick={() => onNavigate('events')}
            className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
          >
            {t('common.explore', 'Explore')}
          </button>
        </div>

        <div className="space-y-2">
          {upcomingEvents.length === 0 ? (
            <p className="text-xs text-slate-400">{t('events.noEvents', 'No scheduled events right now.')}</p>
          ) : (
            upcomingEvents.map((ev) => (
              <div
                key={ev.id}
                onClick={() => onNavigate('events')}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-[10px] text-indigo-500 font-bold mb-0.5">
                  <span>{ev.startDate}</span>
                  <span className="text-slate-400">{ev.startTime || '10:00 AM'}</span>
                </div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                  {ev.title}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  📍 {ev.location}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Cultural Map Spotlight Banner */}
      <div
        onClick={() => onNavigate('map')}
        className="p-3.5 rounded-2xl bg-linear-to-br from-amber-500/15 via-emerald-500/10 to-indigo-500/15 border border-amber-500/30 hover:border-amber-500/60 shadow-xs cursor-pointer group transition space-y-2"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
            <MapPin className="w-3.5 h-3.5 text-amber-600 group-hover:scale-110 transition" />
            <span>Tsiame Cultural Map</span>
          </div>
          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300">
            Interactive
          </span>
        </div>
        <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
          Explore historical clan houses, sacred groves, royal stool chambers, and durbar arenas on our interactive map.
        </p>
        <div className="flex items-center justify-between text-[11px] font-bold text-amber-600 dark:text-amber-400 group-hover:translate-x-0.5 transition">
          <span>Launch Cultural Map</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </div>

      {/* Popular Community Groups */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
            <Users className="w-3.5 h-3.5 text-amber-500" />
            <span>{t('groups.title', 'Community Groups & Unions')}</span>
          </div>
          <button
            onClick={() => onNavigate('groups')}
            className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
          >
            {t('common.browse', 'Browse all')}
          </button>
        </div>

        <div className="space-y-2">
          {activeGroups.map((g) => (
            <div
              key={g.id}
              onClick={() => onNavigate('groups')}
              className="p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {g.name}
                </h4>
                <span className="text-[10px] text-slate-400">
                  {g.membersCount || 1} {t('groups.members', 'members')} • {g.category}
                </span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </div>
          ))}
        </div>
      </div>

      {/* Diaspora Connect Spotlight */}
      <div className="p-4 rounded-2xl bg-linear-to-br from-indigo-900 via-slate-900 to-amber-950 text-white shadow-xs border border-indigo-500/20">
        <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold mb-1">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Tsiame Global Diaspora</span>
        </div>
        <p className="text-[11px] text-slate-300 leading-relaxed">
          Connecting sons and daughters of Tsiame across North America, Europe, Asia, and West Africa to support town development.
        </p>
      </div>
    </aside>
  );
};
