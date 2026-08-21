import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  MapPin,
  Volume2,
  VolumeX,
  Heart,
  Share2,
  Navigation,
  Check,
  ShieldCheck,
  BookOpen,
  Info,
  Star,
  MessageSquare,
  Send,
  Sparkles,
  Calendar,
  Layers,
  ChevronLeft,
  ChevronRight,
  User,
  Trees,
  Home,
  Crown,
  Landmark,
  Compass
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CulturalLandmark, LandmarkReview, LandmarkCategory } from '../../types';
import { useAuth } from '../../context/AuthContext';
import {
  toggleLandmarkCheckIn,
  subscribeToLandmarkReviews,
  addLandmarkReview
} from '../../services/db';

interface LandmarkDetailDrawerProps {
  landmark: CulturalLandmark | null;
  onClose: () => void;
  onNavigateToPostComposer?: (prefilledText: string) => void;
}

export const LandmarkDetailDrawer: React.FC<LandmarkDetailDrawerProps> = ({
  landmark,
  onClose,
  onNavigateToPostComposer
}) => {
  const { t, i18n } = useTranslation();
  const isEwe = i18n.language === 'ee';
  const { user, profile } = useAuth();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isNarrating, setIsNarrating] = useState(false);
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [checkInsCount, setCheckInsCount] = useState(0);
  const [copiedCoords, setCopiedCoords] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'reviews' | 'protocols'>('overview');

  // Real-time reviews & ratings
  const [reviews, setReviews] = useState<LandmarkReview[]>([]);
  const [newReviewText, setNewReviewText] = useState('');
  const [newRating, setNewRating] = useState<number>(5);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Sync landmark check-ins count when landmark changes
  useEffect(() => {
    if (!landmark) return;
    setActiveImageIndex(0);
    setCheckInsCount(landmark.checkInsCount || 0);
  }, [landmark]);

  // Subscribe to real-time reviews for this landmark
  useEffect(() => {
    if (!landmark) return;
    const unsub = subscribeToLandmarkReviews(landmark.id, (liveReviews) => {
      setReviews(liveReviews);
    });
    return () => unsub();
  }, [landmark]);

  // Speech synthesis
  const stopNarration = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsNarrating(false);
  };

  const handleToggleNarration = () => {
    if (!landmark || typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (isNarrating) {
      stopNarration();
      return;
    }

    const narrative =
      landmark.audioNarrative?.text ||
      `${landmark.name}. ${landmark.description}. ${landmark.historicalSignificance}`;
    const utterance = new SpeechSynthesisUtterance(narrative);
    utterance.rate = 0.9;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(
      (v) => v.lang.startsWith('en') || v.name.includes('Ghana') || v.name.includes('African')
    );
    if (voice) utterance.voice = voice;

    utterance.onstart = () => setIsNarrating(true);
    utterance.onend = () => setIsNarrating(false);
    utterance.onerror = () => setIsNarrating(false);

    window.speechSynthesis.speak(utterance);
  };

  const handleCheckInToggle = async () => {
    if (!landmark || !user) return;
    const newStatus = !isCheckedIn;
    setIsCheckedIn(newStatus);
    setCheckInsCount((prev) => (newStatus ? prev + 1 : Math.max(0, prev - 1)));

    try {
      await toggleLandmarkCheckIn(landmark.id, {
        uid: user.uid,
        fullName: profile?.fullName || user.displayName || 'Community Member',
        avatarUrl: profile?.avatarUrl
      });
    } catch (err) {
      console.error('Check-in error:', err);
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!landmark || !user || !newReviewText.trim()) return;

    try {
      setIsSubmittingReview(true);
      await addLandmarkReview({
        landmarkId: landmark.id,
        authorId: user.uid,
        authorName: profile?.fullName || user.displayName || 'Community Elder',
        authorAvatar: profile?.avatarUrl || '',
        clanOrRole: profile?.clanOrTown || 'Tsiame Citizen',
        rating: newRating,
        comment: newReviewText.trim()
      });
      setNewReviewText('');
      setIsSubmittingReview(false);
    } catch (err) {
      console.error('Failed to add review:', err);
      setIsSubmittingReview(false);
    }
  };

  if (!landmark) return null;

  const getCategoryBadgeColor = (category: LandmarkCategory) => {
    switch (category) {
      case 'clan_house':
        return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';
      case 'sacred_grove':
        return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
      case 'durbar_ground':
        return 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30';
      case 'historical_landmark':
        return 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30';
      case 'cultural_craft':
        return 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30';
      default:
        return 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30';
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 60 }}
          transition={{ type: 'spring', damping: 25, stiffness: 280 }}
          className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[88vh] sm:max-h-[90vh]"
        >
          {/* Mobile Drag / Pull Handle */}
          <div className="sm:hidden pt-2.5 pb-1 flex justify-center bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800">
            <div className="w-12 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
          </div>

          {/* Modal Header */}
          <div className="p-3.5 sm:p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center border shrink-0 ${getCategoryBadgeColor(
                  landmark.category
                )}`}
              >
                <Compass className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                  {landmark.name}
                </h3>
                <p className="text-xs text-amber-600 dark:text-amber-400 font-serif italic truncate">
                  {landmark.eweName}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                stopNarration();
                onClose();
              }}
              className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Navigation Controls */}
          <div className="flex items-center border-b border-slate-100 dark:border-slate-800 px-3 sm:px-4 bg-slate-50/50 dark:bg-slate-900/50 text-xs font-bold shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`py-2.5 px-3 border-b-2 min-h-[44px] flex items-center gap-1.5 transition cursor-pointer ${
                activeTab === 'overview'
                  ? 'border-amber-600 text-amber-600 dark:text-amber-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>{isEwe ? 'Ŋutinya' : 'Heritage Overview'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('protocols')}
              className={`py-2.5 px-3 border-b-2 min-h-[44px] flex items-center gap-1.5 transition cursor-pointer ${
                activeTab === 'protocols'
                  ? 'border-amber-600 text-amber-600 dark:text-amber-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Info className="w-4 h-4" />
              <span>{isEwe ? 'Dekɔnuwo' : 'Visiting Protocols'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className={`py-2.5 px-3 border-b-2 min-h-[44px] flex items-center gap-1.5 transition cursor-pointer ${
                activeTab === 'reviews'
                  ? 'border-amber-600 text-amber-600 dark:text-amber-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>{isEwe ? 'Nugbɔwo' : `Oral Memories (${reviews.length})`}</span>
            </button>
          </div>

          {/* Scrollable Content Body */}
          <div className="overflow-y-auto p-4 sm:p-5 space-y-4 flex-1 touch-pan-y">
            {activeTab === 'overview' && (
              <>
                {/* Photo Gallery & Thumbnail Carousel */}
                <div className="space-y-2">
                  <div className="relative h-52 sm:h-64 w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950">
                    <img
                      src={landmark.images[activeImageIndex] || landmark.images[0]}
                      alt={landmark.name}
                      className="w-full h-full object-cover transition duration-300"
                    />

                    {/* Image Counter Badge */}
                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/60 text-white backdrop-blur-xs border border-white/20">
                        {activeImageIndex + 1} / {landmark.images.length}
                      </span>
                    </div>

                    {/* Oral History Audio Button Overlay */}
                    <div className="absolute bottom-3 left-3">
                      <button
                        type="button"
                        onClick={handleToggleNarration}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold backdrop-blur-md transition shadow-md min-h-[44px] cursor-pointer ${
                          isNarrating
                            ? 'bg-amber-600 text-white animate-pulse'
                            : 'bg-black/70 text-white hover:bg-black/90'
                        }`}
                      >
                        {isNarrating ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                        <span>{isNarrating ? 'Pause Oral History' : 'Listen to Oral History'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Thumbnail Row */}
                  {landmark.images.length > 1 && (
                    <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                      {landmark.images.map((img, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActiveImageIndex(idx)}
                          className={`relative w-16 h-12 rounded-lg overflow-hidden border-2 transition cursor-pointer shrink-0 min-h-[44px] min-w-[44px] ${
                            activeImageIndex === idx
                              ? 'border-amber-500 scale-105 shadow-xs'
                              : 'border-transparent opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img src={img} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Clan Custodians & Verification Banner */}
                <div className="p-3 rounded-2xl bg-amber-50/80 dark:bg-slate-800/80 border border-amber-500/25 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 block">
                        Clan Custodians & Governance
                      </span>
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {landmark.clanCustodians}
                      </span>
                    </div>
                  </div>

                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 shrink-0">
                    Council Verified
                  </span>
                </div>

                {/* Description & Èʋegbe Narrative */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    {isEwe ? 'Teƒe La Ƒe Ŋutinya' : 'Heritage Story'}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {landmark.description}
                  </p>
                  {landmark.eweDescription && (
                    <div className="p-3 rounded-xl bg-amber-500/10 dark:bg-slate-800/60 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200 italic font-serif leading-relaxed">
                      "{landmark.eweDescription}"
                    </div>
                  )}
                </div>

                {/* Historical Significance */}
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                    <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>Historical Significance & Ancestral Role</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {landmark.historicalSignificance}
                  </p>
                  {landmark.historicalEra && (
                    <span className="inline-block text-[10px] text-slate-400 font-mono mt-1">
                      Era: {landmark.historicalEra}
                    </span>
                  )}
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {landmark.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </>
            )}

            {/* PROTOCOLS TAB */}
            {activeTab === 'protocols' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-slate-800/80 border border-indigo-500/20 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-900 dark:text-indigo-300">
                    <Info className="w-4 h-4 text-indigo-600" />
                    <span>Traditional Etiquette & Visiting Hours</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Respectful conduct preserves our sacred heritage. Please adhere to clan custodian rules when visiting this site.
                  </p>
                  {landmark.bestVisitingTime && (
                    <div className="text-xs font-semibold text-indigo-800 dark:text-indigo-300 mt-2">
                      ⏰ Best Visiting Hours: {landmark.bestVisitingTime}
                    </div>
                  )}
                </div>

                {landmark.protocols && landmark.protocols.length > 0 ? (
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                      {isEwe ? 'Dekɔnu Ɖoɖowo' : 'Code of Conduct'}
                    </h4>
                    <div className="space-y-2">
                      {landmark.protocols.map((protocol, i) => (
                        <div
                          key={i}
                          className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-200"
                        >
                          <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                            {i + 1}
                          </span>
                          <span>{protocol}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No special restrictions registered for this public heritage site.</p>
                )}
              </div>
            )}

            {/* REALTIME REVIEWS & ORAL TESTIMONIES TAB */}
            {activeTab === 'reviews' && (
              <div className="space-y-4">
                {/* Submit New Oral Testimony Form */}
                <form
                  onSubmit={handleAddReview}
                  className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-slate-800/80 border border-amber-500/20 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {isEwe ? 'Ɖo Kpe Ŋutinya Dzi' : 'Add Oral Testimony or Review'}
                    </span>

                    {/* Star Rating Picker */}
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewRating(star)}
                          className="p-1 min-h-[36px] min-w-[36px] flex items-center justify-center cursor-pointer text-amber-500"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              star <= newRating ? 'fill-current' : 'text-slate-300 dark:text-slate-600'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    rows={2}
                    value={newReviewText}
                    onChange={(e) => setNewReviewText(e.target.value)}
                    placeholder={
                      isEwe
                        ? 'Ŋlɔ ŋutinya, kafukafu, alo nusi nàteŋu agblɔ tso teƒe sia ŋu...'
                        : 'Share your visit experience, oral history memory, or clan story...'
                    }
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  />

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isSubmittingReview || !newReviewText.trim()}
                      className="px-4 py-2 min-h-[44px] rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isSubmittingReview ? 'Posting...' : 'Submit Testimony'}</span>
                    </button>
                  </div>
                </form>

                {/* Real-time Reviews List */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Community Testimonies ({reviews.length})
                  </h4>

                  {reviews.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
                      Be the first to share an oral memory or review of {landmark.name}!
                    </div>
                  ) : (
                    reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="p-3.5 rounded-2xl bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 flex items-center justify-center font-bold text-xs">
                              {rev.authorAvatar ? (
                                <img src={rev.authorAvatar} alt="" className="w-full h-full rounded-full object-cover" />
                              ) : (
                                rev.authorName.charAt(0)
                              )}
                            </div>
                            <div>
                              <span className="font-bold text-xs text-slate-900 dark:text-white block">
                                {rev.authorName}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {rev.clanOrRole || 'Tsiame Citizen'}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-0.5 text-amber-500">
                            {Array.from({ length: rev.rating }).map((_, idx) => (
                              <Star key={idx} className="w-3 h-3 fill-current" />
                            ))}
                          </div>
                        </div>

                        <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                          {rev.comment}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer Controls */}
          <div className="p-3.5 sm:p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              {/* Community Check-in / Visit button */}
              <button
                type="button"
                onClick={handleCheckInToggle}
                className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition min-h-[44px] cursor-pointer ${
                  isCheckedIn
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-amber-50'
                }`}
              >
                <Heart className={`w-4 h-4 ${isCheckedIn ? 'fill-current' : ''}`} />
                <span>
                  {isCheckedIn ? 'Checked In (★)' : `Check In (${checkInsCount})`}
                </span>
              </button>

              {/* Copy GPS Coordinates */}
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(`${landmark.latitude}, ${landmark.longitude}`);
                  setCopiedCoords(true);
                  setTimeout(() => setCopiedCoords(false), 2000);
                }}
                className="p-2.5 min-h-[44px] min-w-[44px] rounded-xl bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 transition cursor-pointer flex items-center justify-center text-xs"
                title="Copy GPS coordinates"
              >
                {copiedCoords ? <Check className="w-4 h-4 text-emerald-600" /> : <Navigation className="w-4 h-4" />}
              </button>
            </div>

            {/* Share to Community Feed */}
            {onNavigateToPostComposer && (
              <button
                type="button"
                onClick={() => {
                  stopNarration();
                  onClose();
                  onNavigateToPostComposer(
                    `Visiting the sacred ${landmark.name} (${landmark.eweName}) in Tsiame today! 🏛️ Preserved by ${landmark.clanCustodians}. #TsiameHeritage`
                  );
                }}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-md shadow-amber-600/20 transition min-h-[44px] cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Share to Town Feed</span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
