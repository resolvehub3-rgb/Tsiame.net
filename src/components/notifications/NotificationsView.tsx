import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Bell,
  Heart,
  MessageSquare,
  UserPlus,
  Megaphone,
  CheckCheck,
  Check,
  Calendar,
  Layers
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import { AppNotification, NotificationType } from '../../types';
import { Avatar } from '../common/Avatar';
import { formatDistanceToNow } from 'date-fns';

interface NotificationsViewProps {
  onNavigateToEntity?: (type: string, entityId: string) => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({ onNavigateToEntity }) => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const { user, setShowAuthModal } = useAuth();
  const [filter, setFilter] = useState<'all' | 'unread' | 'alerts'>('all');

  if (!user) {
    return (
      <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400">
        <Bell className="w-12 h-12 mx-auto mb-3 text-amber-500 opacity-60" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Notifications & Activity
        </h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          Sign in to receive instant updates on post reactions, clan announcements, and messages.
        </p>
        <button
          type="button"
          onClick={() => setShowAuthModal(true)}
          className="mt-4 px-5 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl transition cursor-pointer"
        >
          Sign In
        </button>
      </div>
    );
  }

  const filteredNotifications = notifications.filter((n) => {
    if (filter === 'unread') return !n.isRead;
    if (filter === 'alerts') return n.type === 'announcement' || n.type === 'event_invite';
    return true;
  });

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case 'like':
        return <Heart className="w-3.5 h-3.5 text-rose-500" />;
      case 'comment':
      case 'reply':
        return <MessageSquare className="w-3.5 h-3.5 text-blue-500" />;
      case 'follow':
      case 'friend_request':
      case 'friend_accept':
        return <UserPlus className="w-3.5 h-3.5 text-emerald-500" />;
      case 'announcement':
        return <Megaphone className="w-3.5 h-3.5 text-amber-500" />;
      case 'event_invite':
        return <Calendar className="w-3.5 h-3.5 text-indigo-500" />;
      default:
        return <Bell className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  return (
    <div id="notifications-view-container" className="space-y-4">
      {/* Header */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white font-display">
            Notifications
          </h2>
          <p className="text-xs text-slate-400">
            {unreadCount > 0 ? `${unreadCount} unread community alerts` : 'All caught up!'}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => markAllAsRead()}
            className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Mark all read</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {[
          { id: 'all', label: 'All Notifications' },
          { id: 'unread', label: `Unread (${unreadCount})` },
          { id: 'alerts', label: 'Council Alerts' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id as any)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              filter === tab.id
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="space-y-2">
        {filteredNotifications.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
            <Bell className="w-8 h-8 mx-auto mb-2 opacity-30 text-amber-500" />
            No notifications in this view.
          </div>
        ) : (
          filteredNotifications.map((notification) => {
            const timeAgo = (() => {
              try {
                return formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true });
              } catch {
                return 'recently';
              }
            })();

            return (
              <div
                key={notification.id}
                onClick={() => {
                  if (!notification.isRead) markAsRead(notification.id);
                  if (onNavigateToEntity) {
                    onNavigateToEntity(notification.type, notification.entityId);
                  }
                }}
                className={`p-3.5 rounded-2xl border transition flex items-start gap-3 cursor-pointer ${
                  notification.isRead
                    ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-90'
                    : 'bg-amber-500/5 dark:bg-amber-500/10 border-amber-500/30'
                }`}
              >
                <div className="relative">
                  <Avatar
                    src={notification.senderAvatar}
                    name={notification.senderName || 'Member'}
                    size="md"
                  />
                  <div className="absolute -bottom-1 -right-1 p-1 rounded-full bg-white dark:bg-slate-900 shadow-xs">
                    {getIcon(notification.type)}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-800 dark:text-slate-200 leading-snug">
                    <strong className="font-bold text-slate-900 dark:text-white">
                      {notification.senderName}
                    </strong>{' '}
                    {notification.message}
                  </p>
                  <span className="text-[10px] text-slate-400 mt-1 block">{timeAgo}</span>
                </div>

                {!notification.isRead && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      markAsRead(notification.id);
                    }}
                    className="p-1 text-slate-400 hover:text-amber-500"
                    title="Mark as read"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
