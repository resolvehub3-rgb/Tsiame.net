import React from 'react';
import { Home, MapPin, PlusCircle, Megaphone, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNotifications } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';

interface BottomNavProps {
  currentTab: string;
  onNavigate: (tab: string) => void;
  onOpenCreatePost?: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentTab,
  onNavigate,
  onOpenCreatePost
}) => {
  const { t } = useTranslation();
  const { user, setShowAuthModal } = useAuth();
  const { unreadCount } = useNotifications();

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 px-2 py-1.5 flex items-center justify-around shadow-lg">
      <button
        type="button"
        onClick={() => onNavigate('feed')}
        className={`flex flex-col items-center gap-0.5 p-1.5 transition ${
          currentTab === 'feed'
            ? 'text-amber-600 dark:text-amber-400 font-bold'
            : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        <Home className="w-5 h-5" />
        <span className="text-[10px]">{t('nav.feed', 'Feed')}</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate('map')}
        className={`flex flex-col items-center gap-0.5 p-1.5 transition ${
          currentTab === 'map'
            ? 'text-amber-600 dark:text-amber-400 font-bold'
            : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        <MapPin className="w-5 h-5" />
        <span className="text-[10px]">{t('nav.culturalMap', 'Map')}</span>
      </button>

      {/* Floating Create Button */}
      <button
        id="mobile-create-post-btn"
        type="button"
        onClick={() => {
          if (!user) setShowAuthModal(true);
          else if (onOpenCreatePost) onOpenCreatePost();
        }}
        className="flex flex-col items-center -mt-5 p-2 rounded-full bg-amber-600 text-white shadow-lg shadow-amber-600/30 hover:bg-amber-700 transition"
      >
        <PlusCircle className="w-6 h-6" />
      </button>

      <button
        type="button"
        onClick={() => onNavigate('announcements')}
        className={`flex flex-col items-center gap-0.5 p-1.5 transition ${
          currentTab === 'announcements'
            ? 'text-amber-600 dark:text-amber-400 font-bold'
            : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        <Megaphone className="w-5 h-5" />
        <span className="text-[10px]">{t('nav.announcements', 'Bulletins')}</span>
      </button>

      <button
        type="button"
        onClick={() => {
          if (!user) setShowAuthModal(true);
          else onNavigate('profile');
        }}
        className={`flex flex-col items-center gap-0.5 p-1.5 transition relative ${
          currentTab === 'profile'
            ? 'text-amber-600 dark:text-amber-400 font-bold'
            : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        <User className="w-5 h-5" />
        <span className="text-[10px]">{t('nav.profile', 'Profile')}</span>
      </button>
    </div>
  );
};

