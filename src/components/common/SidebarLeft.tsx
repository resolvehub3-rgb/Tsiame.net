import React from 'react';
import {
  Home,
  Megaphone,
  Users,
  Calendar,
  Search,
  MessageSquare,
  Bookmark,
  User,
  Shield,
  Sparkles,
  MapPin
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { Avatar } from './Avatar';

interface SidebarLeftProps {
  currentTab: string;
  onNavigate: (tab: string) => void;
  onOpenAdminPanel?: () => void;
}

export const SidebarLeft: React.FC<SidebarLeftProps> = ({
  currentTab,
  onNavigate,
  onOpenAdminPanel
}) => {
  const { t } = useTranslation();
  const { user, profile, setShowAuthModal } = useAuth();
  const { unreadCount } = useNotifications();

  const navItems = [
    { id: 'feed', label: t('nav.feed', 'Community Feed'), icon: Home },
    { id: 'map', label: t('nav.culturalMap', 'Cultural Map'), icon: MapPin, badge: 'Heritage' },
    { id: 'announcements', label: t('nav.announcements', 'Council Bulletins'), icon: Megaphone, badge: 'Official' },
    { id: 'groups', label: t('nav.groups', 'Groups & Unions'), icon: Users },
    { id: 'events', label: t('nav.events', 'Events & Durbars'), icon: Calendar },
    { id: 'discover', label: t('nav.discover', 'Find Members & Clans'), icon: Search },
    { id: 'messages', label: t('nav.messages', 'Direct Messages'), icon: MessageSquare },
    { id: 'saved', label: t('nav.saved', 'Saved Posts'), icon: Bookmark, authRequired: true },
    { id: 'profile', label: t('nav.profile', 'My Clan Profile'), icon: User, authRequired: true }
  ];

  return (
    <aside className="w-64 shrink-0 hidden md:flex flex-col gap-4 sticky top-20 h-[calc(100vh-5.5rem)] overflow-y-auto pr-2 pb-6">
      {/* Mini Profile Card */}
      {user && profile ? (
        <div
          onClick={() => onNavigate('profile')}
          className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-3 cursor-pointer hover:border-amber-500/50 transition group"
        >
          <Avatar src={profile.avatarUrl} name={profile.fullName} size="md" />
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-amber-600 transition">
              {profile.fullName}
            </h3>
            <p className="text-[11px] text-amber-600 dark:text-amber-400 truncate">
              {profile.clanOrTown || 'Tsiame Member'}
            </p>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-linear-to-br from-amber-600 to-indigo-700 text-white shadow-sm">
          <h3 className="text-sm font-bold font-display">
            {t('common.welcome', 'Join the Tsiame Network')}
          </h3>
          <p className="text-[11px] text-amber-100 mt-1 leading-relaxed">
            {t('common.welcomeSubtitle', 'Connect with native elders, youth innovators, and diaspora families.')}
          </p>
          <button
            type="button"
            onClick={() => setShowAuthModal(true)}
            className="mt-3 w-full py-1.5 px-3 rounded-xl bg-white text-slate-900 font-bold text-xs shadow-xs hover:bg-amber-50 transition cursor-pointer"
          >
            {t('common.register', 'Create Free Account')}
          </button>
        </div>
      )}

      {/* Navigation List */}
      <nav className="p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.authRequired && !user) {
                  setShowAuthModal(true);
                } else {
                  onNavigate(item.id);
                }
              }}
              className={`w-full px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                isActive
                  ? 'bg-amber-500/10 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>

              {item.badge && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-600 dark:text-amber-400">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Admin council link if user is admin */}
        {profile?.role === 'admin' && (
          <button
            type="button"
            onClick={onOpenAdminPanel}
            className="w-full px-3 py-2.5 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-3 transition cursor-pointer"
          >
            <Shield className="w-4 h-4" />
            <span>{t('common.admin', 'Admin Moderation')}</span>
          </button>
        )}
      </nav>

      {/* Community Badge Footer */}
      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 space-y-1">
        <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-semibold">
          <MapPin className="w-3.5 h-3.5 text-amber-500" />
          <span>Tsiame, Volta Region</span>
        </div>
        <p className="text-[10px] text-slate-400">
          Keta Municipal • Anlo Heritage • GH Post: VK-0123
        </p>
      </div>
    </aside>
  );
};
