import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, MapPin, Camera, CheckCircle2, ArrowRight, ShieldCheck, Heart } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { TSIAME_CLANS_DIVISIONS } from './AuthModal';
import { Avatar } from '../common/Avatar';

const AVATAR_OPTIONS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=300&q=80'
];

const COMMUNITY_INTERESTS = [
  'Hogbetsotso & Cultural Festivals',
  'Tsiame Youth Council',
  'Agribusiness & Cassava Trade',
  'Education & Scholarship Funds',
  'Clean Water & Solar Projects',
  'Diaspora Link & Investments',
  'Football & Local Sports',
  'Women in Entrepreneurship',
  'Traditional Council & History'
];

export const OnboardingFlow: React.FC = () => {
  const { profile, showOnboarding, completeOnboarding } = useAuth();
  const [step, setStep] = useState(1);
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatarUrl || AVATAR_OPTIONS[0]);
  const [bio, setBio] = useState(profile?.bio || 'Proud member of Tsiame Community.');
  const [clan, setClan] = useState(profile?.clanOrTown || 'Tsiame Central');
  const [location, setLocation] = useState(profile?.location || 'Tsiame, Volta Region');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    'Hogbetsotso & Cultural Festivals',
    'Tsiame Youth Council'
  ]);
  const [saving, setSaving] = useState(false);

  if (!showOnboarding || !profile) return null;

  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter((i) => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const handleFinish = async () => {
    setSaving(true);
    try {
      await completeOnboarding({
        avatarUrl,
        bio,
        clanOrTown: clan,
        location,
        interests: selectedInterests
      });
    } catch (err) {
      console.error('Onboarding save error:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      id="onboarding-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto"
    >
      <motion.div
        id="onboarding-card"
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 md:p-8"
      >
        {/* Progress Bar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Step {step} of 4
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {step === 1 && 'Welcome & Photo'}
              {step === 2 && 'Clan & Location'}
              {step === 3 && 'Community Interests'}
              {step === 4 && 'Complete Profile'}
            </span>
          </div>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === step
                    ? 'w-6 bg-amber-500'
                    : i < step
                    ? 'w-3 bg-emerald-500'
                    : 'w-3 bg-slate-200 dark:bg-slate-800'
                }`}
              />
            ))}
          </div>
        </div>

        {/* STEP 1: Avatar */}
        {step === 1 && (
          <div className="space-y-6 text-center">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-display">
                Welcome, {profile.fullName}! 👋
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Choose a profile picture so friends, family, and clan members recognize you.
              </p>
            </div>

            <div className="flex flex-col items-center gap-4">
              <Avatar src={avatarUrl} name={profile.fullName} size="2xl" className="ring-4 ring-amber-500/30" />
              
              <div className="text-xs text-slate-400">Select an avatar or paste a custom photo URL:</div>
              <div className="flex flex-wrap justify-center gap-2">
                {AVATAR_OPTIONS.map((url, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setAvatarUrl(url)}
                    className={`p-0.5 rounded-full transition ${
                      avatarUrl === url
                        ? 'ring-2 ring-amber-500 ring-offset-2 dark:ring-offset-slate-900'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={url} alt="Option" className="w-10 h-10 rounded-full object-cover" />
                  </button>
                ))}
              </div>

              <div className="w-full max-w-sm">
                <input
                  type="url"
                  placeholder="Or paste image URL (https://...)"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Clan & Location */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display">
                Your Clan & Community Roots
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Help us connect you to local clan events, town hall announcements, and hometown projects.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Clan / Division / Branch
              </label>
              <select
                value={clan}
                onChange={(e) => setClan(e.target.value)}
                className="w-full p-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
              >
                {TSIAME_CLANS_DIVISIONS.map((c) => (
                  <option key={c} value={c} className="bg-slate-900 text-white">
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Current Residence / Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Tsiame, Ho, Accra, London, Atlanta"
                className="w-full p-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Short Community Bio
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell fellow Tsiame members about yourself, your lineage or your profession..."
                className="w-full p-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500 resize-none"
              />
            </div>
          </div>
        )}

        {/* STEP 3: Community Interests */}
        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display">
                What matters to you in Tsiame?
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Select topic areas you want to follow in your feed and receive event updates about.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
              {COMMUNITY_INTERESTS.map((interest) => {
                const isSelected = selectedInterests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    className={`p-3 rounded-xl text-left text-xs font-medium transition flex items-center justify-between border cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500/10 border-amber-500/40 text-amber-900 dark:text-amber-300'
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>{interest}</span>
                    {isSelected ? (
                      <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 4: Completion */}
        {step === 4 && (
          <div className="space-y-6 text-center py-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-2 ring-emerald-500/30">
              <ShieldCheck className="w-8 h-8" />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-display">
                You're All Set, {profile.fullName}!
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md mx-auto">
                Welcome to Tsiame Community Network. You can now post updates, share festival photos, join groups, and message fellow members.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-left max-w-sm mx-auto text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Clan Division:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{clan}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Location:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{location}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Interests Selected:</span>
                <span className="font-semibold text-amber-500">{selectedInterests.length} areas</span>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-8 flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
          {step > 1 ? (
            <button
              id="onboarding-back-btn"
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition cursor-pointer"
            >
              Back
            </button>
          ) : (
            <button
              id="onboarding-skip-btn"
              type="button"
              onClick={handleFinish}
              className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 underline cursor-pointer"
            >
              Skip for now
            </button>
          )}

          {step < 4 ? (
            <button
              id="onboarding-next-btn"
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition shadow-md shadow-amber-600/20 flex items-center gap-1.5 cursor-pointer ml-auto"
            >
              Continue
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              id="onboarding-finish-btn"
              type="button"
              disabled={saving}
              onClick={handleFinish}
              className="px-6 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition shadow-md shadow-emerald-600/20 flex items-center gap-2 cursor-pointer ml-auto disabled:opacity-50"
            >
              {saving ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Enter Community Feed
                  <Sparkles className="w-4 h-4" />
                </>
              )}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
