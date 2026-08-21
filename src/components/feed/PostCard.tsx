import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MessageSquare,
  Share2,
  Bookmark,
  MoreHorizontal,
  MapPin,
  Smile,
  Globe,
  Users,
  Lock,
  Trash2,
  Flag,
  Copy,
  Check,
  Award,
  Pin,
  Sparkles,
  X
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Post, ReactionType, PostMedia, PostReaction } from '../../types';
import { useAuth } from '../../context/AuthContext';
import {
  togglePostReaction,
  subscribeToPostReaction,
  subscribeToPostReactionsList,
  deletePost,
  toggleSavePost,
  subscribeToSavedPostIds,
  submitReport
} from '../../services/db';
import { Avatar } from '../common/Avatar';
import { ReactionPicker, REACTION_CONFIG, CULTURAL_REACTIONS } from '../common/ReactionPicker';
import { CommentSection } from './CommentSection';
import { formatDistanceToNow } from 'date-fns';

interface PostCardProps {
  post: Post;
  onOpenMedia?: (media: PostMedia[], index: number) => void;
}

export const PostCard: React.FC<PostCardProps> = ({ post, onOpenMedia }) => {
  const { t, i18n } = useTranslation();
  const isEwe = i18n.language === 'ee';
  const { user, profile, setShowAuthModal } = useAuth();
  const [userReaction, setUserReaction] = useState<ReactionType | null>(null);
  const [showReactionsPicker, setShowReactionsPicker] = useState(false);
  const [showReactionsModal, setShowReactionsModal] = useState(false);
  const [activeReactionFilter, setActiveReactionFilter] = useState<'all' | ReactionType>('all');
  const [realtimeReactions, setRealtimeReactions] = useState<PostReaction[]>([]);
  const [showComments, setShowComments] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('Spam or misleading');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const pickerTimeoutRef = useRef<any>(null);

  // Subscribe to user's reaction for this post
  useEffect(() => {
    if (!user) {
      setUserReaction(null);
      return;
    }
    const unsubscribe = subscribeToPostReaction(post.id, user.uid, (type) => {
      setUserReaction(type);
    });
    return () => unsubscribe();
  }, [post.id, user]);

  // Subscribe to real-time full reactions list when modal is opened or stats are active
  useEffect(() => {
    if (!showReactionsModal) return;
    const unsubscribe = subscribeToPostReactionsList(post.id, (list) => {
      setRealtimeReactions(list);
    });
    return () => unsubscribe();
  }, [post.id, showReactionsModal]);

  // Subscribe to user's saved status
  useEffect(() => {
    if (!user) {
      setIsSaved(false);
      return;
    }
    const unsubscribe = subscribeToSavedPostIds(user.uid, (savedIds) => {
      setIsSaved(savedIds.includes(post.id));
    });
    return () => unsubscribe();
  }, [post.id, user]);

  const handleReactionSelect = async (type: ReactionType) => {
    if (!user || !profile) {
      setShowAuthModal(true);
      return;
    }
    setShowReactionsPicker(false);
    await togglePostReaction(
      post.id,
      { uid: user.uid, fullName: profile.fullName, avatarUrl: profile.avatarUrl },
      type,
      post.authorId
    );
  };

  const handleMainLikeClick = () => {
    if (!user || !profile) {
      setShowAuthModal(true);
      return;
    }
    // Default to 'clap' (Durbar cheer / Akpe) or toggle off if already set
    handleReactionSelect(userReaction || 'clap');
  };

  const handleToggleSave = async () => {
    if (!user || !profile) {
      setShowAuthModal(true);
      return;
    }
    await toggleSavePost(user.uid, post.id);
  };

  const handleDeletePost = async () => {
    if (confirm('Are you sure you want to delete this community post?')) {
      await deletePost(post.id);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/#post-${post.id}`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
    setShowMoreMenu(false);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Tsiame Post by ${post.authorName}`,
          text: post.content,
          url: `${window.location.origin}/#post-${post.id}`
        });
      } catch {
        handleCopyLink();
      }
    } else {
      handleCopyLink();
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
    await submitReport({
      reporterId: user.uid,
      reporterName: profile.fullName,
      targetType: 'post',
      targetId: post.id,
      reason: reportReason,
      details: reportDetails
    });
    setReportSubmitted(true);
    setTimeout(() => {
      setShowReportModal(false);
      setReportSubmitted(false);
    }, 1500);
  };

  const isAuthor = user?.uid === post.authorId;
  const totalReactionsCount = post.likesCount || 0;

  const timeAgo = (() => {
    try {
      return formatDistanceToNow(new Date(post.createdAt), { addSuffix: true });
    } catch {
      return 'recent';
    }
  })();

  // Filtered active reaction entries
  const reactionEntries = Object.entries(post.reactions || {})
    .filter(([_, count]) => (count as number) > 0)
    .sort((a, b) => (b[1] as number) - (a[1] as number));

  const filteredReactions = activeReactionFilter === 'all'
    ? realtimeReactions
    : realtimeReactions.filter((r) => r.type === activeReactionFilter);

  return (
    <div
      id={`post-card-${post.id}`}
      className="p-4 md:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm relative transition-all"
    >
      {/* Pinned announcement header if applicable */}
      {post.isPinned && (
        <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400 mb-3 bg-amber-500/10 px-3 py-1 rounded-lg w-fit border border-amber-500/20">
          <Pin className="w-3.5 h-3.5" />
          <span>{t('announcements.pinned', 'Pinned Community Announcement')}</span>
        </div>
      )}

      {/* Post Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-3">
          <Avatar src={post.authorAvatar} name={post.authorName} size="md" />
          <div>
            <div className="flex items-center flex-wrap gap-1.5">
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                {post.authorName}
              </span>

              {post.authorVerified && (
                <span className="text-amber-500 text-xs" title="Verified Member">
                  ★
                </span>
              )}

              {post.authorRole === 'admin' && (
                <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold border border-rose-500/20">
                  {t('common.admin', 'Admin')}
                </span>
              )}

              {post.authorClan && (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                  {post.authorClan}
                </span>
              )}
            </div>

            {/* Sub-meta: timestamp, location, feeling, privacy */}
            <div className="flex items-center flex-wrap gap-2 text-xs text-slate-400 mt-0.5">
              <span>{timeAgo}</span>

              {post.location && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-0.5 text-indigo-500 dark:text-indigo-400">
                    <MapPin className="w-3 h-3" />
                    {post.location}
                  </span>
                </>
              )}

              {post.feeling && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-0.5 text-amber-600 dark:text-amber-400">
                    <Smile className="w-3 h-3" />
                    {post.feeling}
                  </span>
                </>
              )}

              <span>•</span>
              <span title={`Privacy: ${post.privacy}`}>
                {post.privacy === 'public' && <Globe className="w-3 h-3 text-slate-400" />}
                {post.privacy === 'community' && <Users className="w-3 h-3 text-amber-500" />}
                {post.privacy === 'only_me' && <Lock className="w-3 h-3 text-rose-400" />}
              </span>
            </div>
          </div>
        </div>

        {/* More Actions dropdown menu */}
        <div className="relative">
          <button
            id={`post-more-btn-${post.id}`}
            type="button"
            onClick={() => setShowMoreMenu(!showMoreMenu)}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>

          <AnimatePresence>
            {showMoreMenu && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -5 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -5 }}
                className="absolute right-0 top-8 z-30 w-44 p-1 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200"
              >
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="w-full px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700/80 flex items-center gap-2 transition text-left cursor-pointer"
                >
                  {copiedLink ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedLink ? 'Link Copied!' : 'Copy Link'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleToggleSave();
                    setShowMoreMenu(false);
                  }}
                  className="w-full px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700/80 flex items-center gap-2 transition text-left cursor-pointer"
                >
                  <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-amber-500 text-amber-500' : ''}`} />
                  <span>{isSaved ? t('feed.saved', 'Saved') : t('feed.savePost', 'Save Post')}</span>
                </button>

                {isAuthor ? (
                  <button
                    type="button"
                    onClick={handleDeletePost}
                    className="w-full px-3 py-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center gap-2 transition text-left cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>{t('feed.deletePost', 'Delete Post')}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setShowMoreMenu(false);
                      setShowReportModal(true);
                    }}
                    className="w-full px-3 py-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center gap-2 transition text-left cursor-pointer"
                  >
                    <Flag className="w-4 h-4" />
                    <span>{t('feed.reportPost', 'Report Inappropriate')}</span>
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Post Text Content */}
      <p className="text-sm text-slate-800 dark:text-slate-100 whitespace-pre-line leading-relaxed mb-3">
        {post.content}
      </p>

      {/* Media Grid */}
      {post.media && post.media.length > 0 && (
        <div
          className={`rounded-xl overflow-hidden mb-3 gap-1.5 grid ${
            post.media.length === 1
              ? 'grid-cols-1 max-h-96'
              : post.media.length === 2
              ? 'grid-cols-2 max-h-80'
              : post.media.length === 3
              ? 'grid-cols-3 max-h-64'
              : 'grid-cols-2 max-h-96'
          }`}
        >
          {post.media.slice(0, 4).map((m, idx) => (
            <div
              key={idx}
              onClick={() => onOpenMedia && onOpenMedia(post.media!, idx)}
              className="relative w-full h-full min-h-[140px] bg-slate-100 dark:bg-slate-800 cursor-pointer overflow-hidden group"
            >
              <img
                src={m.url}
                alt={m.caption || 'Media'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
              />
              {idx === 3 && post.media!.length > 4 && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white text-xl font-bold">
                  +{post.media!.length - 4}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Cultural Reactions Breakdown & Stats Counter Bar */}
      <div className="flex items-center justify-between py-2 text-xs text-slate-400 border-b border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center flex-wrap gap-1.5">
          {reactionEntries.length > 0 ? (
            <div className="flex items-center flex-wrap gap-1">
              {/* Stacked top emojis pill */}
              <button
                type="button"
                id={`reactions-summary-btn-${post.id}`}
                onClick={() => setShowReactionsModal(true)}
                className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800/80 hover:bg-amber-50 dark:hover:bg-slate-700 transition cursor-pointer border border-transparent hover:border-amber-500/30"
                title={t('reactions.viewReactions', 'View community reactions')}
              >
                <div className="flex items-center -space-x-1">
                  {reactionEntries.slice(0, 3).map(([type]) => (
                    <span key={type} className="text-sm select-none">
                      {REACTION_CONFIG[type as ReactionType]?.emoji || '👏'}
                    </span>
                  ))}
                </div>
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {totalReactionsCount}
                </span>
              </button>

              {/* Individual cultural reaction breakdown badges */}
              {reactionEntries.map(([type, count]) => {
                const config = REACTION_CONFIG[type as ReactionType];
                if (!config) return null;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      setActiveReactionFilter(type as ReactionType);
                      setShowReactionsModal(true);
                    }}
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[11px] font-medium transition cursor-pointer border ${config.borderColor} ${config.bgColor} ${config.color} hover:scale-105`}
                    title={`${config.label} (${config.eweLabel}): ${config.meaning}`}
                  >
                    <span>{config.emoji}</span>
                    <span>{count}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <span className="text-slate-400 italic flex items-center gap-1">
              <span>👏</span>
              <span>{t('feed.noReactions', 'Be the first to cheer or unite!')}</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0 ml-2">
          <button
            type="button"
            onClick={() => setShowComments(!showComments)}
            className="hover:underline cursor-pointer"
          >
            {post.commentsCount || 0} {t('feed.comments', 'comments')}
          </button>
          <span>•</span>
          <span>{post.sharesCount || 0} {t('feed.shares', 'shares')}</span>
        </div>
      </div>

      {/* Action Buttons Bar */}
      <div className="relative flex items-center justify-between pt-2">
        {/* Reaction button with long-press / hover reaction bar */}
        <div
          className="relative flex-1"
          onMouseEnter={() => {
            pickerTimeoutRef.current = setTimeout(() => setShowReactionsPicker(true), 350);
          }}
          onMouseLeave={() => {
            if (pickerTimeoutRef.current) clearTimeout(pickerTimeoutRef.current);
            setShowReactionsPicker(false);
          }}
        >
          <ReactionPicker
            isOpen={showReactionsPicker}
            onSelect={handleReactionSelect}
            onClose={() => setShowReactionsPicker(false)}
          />

          <button
            id={`post-react-btn-${post.id}`}
            type="button"
            onClick={handleMainLikeClick}
            className={`w-full py-1.5 px-2 rounded-lg flex items-center justify-center gap-1.5 text-xs font-semibold transition hover:bg-amber-50/50 dark:hover:bg-slate-800 cursor-pointer ${
              userReaction
                ? `${REACTION_CONFIG[userReaction]?.color} ${REACTION_CONFIG[userReaction]?.bgColor} border ${REACTION_CONFIG[userReaction]?.borderColor}`
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <span className="text-base">
              {userReaction ? REACTION_CONFIG[userReaction]?.emoji : '👏'}
            </span>
            <span className="truncate">
              {userReaction
                ? (isEwe ? REACTION_CONFIG[userReaction]?.eweLabel : REACTION_CONFIG[userReaction]?.label)
                : (isEwe ? 'Akpe / Kpekpe' : 'Cheer / React')}
            </span>
          </button>
        </div>

        {/* Comment Button */}
        <button
          id={`post-comment-btn-${post.id}`}
          type="button"
          onClick={() => setShowComments(!showComments)}
          className="flex-1 py-1.5 px-2 rounded-lg flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
        >
          <MessageSquare className="w-4 h-4 text-slate-400" />
          <span>{t('feed.comment', 'Comment')}</span>
        </button>

        {/* Share Button */}
        <button
          id={`post-share-btn-${post.id}`}
          type="button"
          onClick={handleNativeShare}
          className="flex-1 py-1.5 px-2 rounded-lg flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
        >
          <Share2 className="w-4 h-4 text-slate-400" />
          <span>{t('feed.share', 'Share')}</span>
        </button>

        {/* Bookmark Button */}
        <button
          id={`post-save-btn-${post.id}`}
          type="button"
          onClick={handleToggleSave}
          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          title={isSaved ? 'Saved' : t('feed.savePost', 'Save post')}
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-amber-500 text-amber-500' : 'text-slate-400'}`} />
        </button>
      </div>

      {/* Expandable Comment Section */}
      {showComments && (
        <CommentSection postId={post.id} postAuthorId={post.authorId} />
      )}

      {/* Real-time Cultural Reactions List Modal */}
      <AnimatePresence>
        {showReactionsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[85vh]"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="text-xl">👏</span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {isEwe ? 'Dukɔ La Ƒe Akpe kple Kafukafu' : 'Community Cultural Reactions'}
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      {totalReactionsCount} {isEwe ? 'ametutuwo le nɔnɔme me' : 'total cultural honors recorded'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowReactionsModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Reaction Tabs */}
              <div className="flex items-center gap-1.5 px-4 py-2 border-b border-slate-100 dark:border-slate-800 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => setActiveReactionFilter('all')}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 transition cursor-pointer ${
                    activeReactionFilter === 'all'
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  {isEwe ? 'Katã' : 'All'} ({realtimeReactions.length})
                </button>
                {CULTURAL_REACTIONS.map((type) => {
                  const count = realtimeReactions.filter((r) => r.type === type).length;
                  if (count === 0 && activeReactionFilter !== type) return null;
                  const config = REACTION_CONFIG[type];
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setActiveReactionFilter(type)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium shrink-0 transition cursor-pointer ${
                        activeReactionFilter === type
                          ? `${config.bgColor} ${config.color} border ${config.borderColor} font-bold`
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                      }`}
                    >
                      <span>{config.emoji}</span>
                      <span>{isEwe ? config.eweLabel : config.label}</span>
                      <span className="opacity-75">({count})</span>
                    </button>
                  );
                })}
              </div>

              {/* Reactor List */}
              <div className="p-4 overflow-y-auto space-y-3 flex-1 min-h-[160px]">
                {filteredReactions.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    {isEwe
                      ? 'Ame aɖeke meɖe nɔnɔme sia fia haɖe o.'
                      : 'No members have responded with this cultural reaction yet.'}
                  </div>
                ) : (
                  filteredReactions.map((reaction, idx) => {
                    const config = REACTION_CONFIG[reaction.type] || REACTION_CONFIG.clap;
                    return (
                      <div
                        key={reaction.id || `${reaction.userId}-${idx}`}
                        className="flex items-center justify-between py-1.5"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="relative">
                            <Avatar src={reaction.userAvatar} name={reaction.userName} size="sm" />
                            <span className="absolute -bottom-1 -right-1 text-xs select-none">
                              {config.emoji}
                            </span>
                          </div>
                          <div>
                            <span className="text-xs font-bold text-slate-900 dark:text-white block">
                              {reaction.userName}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {config.meaning}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col items-end">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${config.borderColor} ${config.bgColor} ${config.color}`}
                          >
                            <span>{config.emoji}</span>
                            <span>{isEwe ? config.eweLabel : config.label}</span>
                          </span>
                          <span className="text-[9px] text-slate-400 mt-0.5">
                            {formatDistanceToNow(new Date(reaction.createdAt), { addSuffix: true })}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Report Modal */}
      <AnimatePresence>
        {showReportModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-left"
            >
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                Report Post to Community Admins
              </h3>
              {reportSubmitted ? (
                <div className="py-6 text-center text-emerald-500 font-semibold text-sm">
                  ✓ Report submitted. Thank you for keeping Tsiame safe!
                </div>
              ) : (
                <form onSubmit={handleReportSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Reason
                    </label>
                    <select
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
                    >
                      <option>Spam or misleading</option>
                      <option>Harassment or hate speech</option>
                      <option>Inappropriate or offensive content</option>
                      <option>Impersonation or fraud</option>
                      <option>Other violation</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Additional Details
                    </label>
                    <textarea
                      rows={2}
                      value={reportDetails}
                      onChange={(e) => setReportDetails(e.target.value)}
                      placeholder="Optional explanation for moderation team..."
                      className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowReportModal(false)}
                      className="px-3 py-1.5 text-xs text-slate-500 hover:bg-slate-100 rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-xs"
                    >
                      Submit Report
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
