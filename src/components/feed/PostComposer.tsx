import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Image,
  Smile,
  MapPin,
  Globe,
  Users,
  Lock,
  Send,
  X,
  Sparkles,
  Camera,
  Layers,
  HeartHandshake,
  Mic,
  MicOff,
  Radio,
  Languages,
  Check,
  AlertCircle
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { createPost } from '../../services/db';
import { PostMedia, PostPrivacy } from '../../types';
import { Avatar } from '../common/Avatar';
import { TSIAME_CLANS_DIVISIONS } from '../auth/AuthModal';

const FEELINGS_ACTIVITIES = [
  { label: 'Celebrating Hogbetsotso 🎊 / Azãɖuɖu', value: 'celebrating' },
  { label: 'Feeling Blessed 🙏 / Yayra', value: 'blessed' },
  { label: 'Hometown Pride 🇬🇭 / Tsiame Vi', value: 'proud' },
  { label: 'Building Tsiame 🏗️ / Du Tutu', value: 'building' },
  { label: 'At the Farm 🌾 / Agble Me', value: 'farming' },
  { label: 'With Family 👨‍👩‍👧‍👦 / Ƒometɔwo Gbɔ', value: 'family' },
  { label: 'Attending Town Hall 🏛️ / Kpekpe', value: 'townhall' },
  { label: 'Excited 🚀 / Dzidzɔ', value: 'excited' }
];

interface PostComposerProps {
  groupId?: string;
  groupName?: string;
  onPostCreated?: () => void;
}

export const PostComposer: React.FC<PostComposerProps> = ({ groupId, groupName, onPostCreated }) => {
  const { t, i18n } = useTranslation();
  const { user, profile, setShowAuthModal } = useAuth();
  const [content, setContent] = useState('');
  const [mediaList, setMediaList] = useState<PostMedia[]>([]);
  const [privacy, setPrivacy] = useState<PostPrivacy>('public');
  const [feeling, setFeeling] = useState<string>('');
  const [location, setLocation] = useState<string>('Tsiame, Volta Region');
  const [showFeelingPicker, setShowFeelingPicker] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [showPrivacyPicker, setShowPrivacyPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Web Speech API dictation states
  const [isListening, setIsListening] = useState(false);
  const [speechLang, setSpeechLang] = useState<'ee-GH' | 'en-US'>(
    i18n.language === 'ee' ? 'ee-GH' : 'en-US'
  );
  const [interimTranscript, setInterimTranscript] = useState('');
  const [speechError, setSpeechError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const baseContentRef = useRef<string>('');
  const finalTranscriptRef = useRef<string>('');

  // Check browser support for SpeechRecognition
  const isSpeechSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  // Synchronize default speech language when app language changes if not currently recording
  useEffect(() => {
    if (!isListening) {
      setSpeechLang(i18n.language === 'ee' ? 'ee-GH' : 'en-US');
    }
  }, [i18n.language, isListening]);

  // Clean up speech recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignored
        }
      }
    };
  }, []);

  const startListening = (langToUse = speechLang) => {
    if (!isSpeechSupported) {
      setSpeechError(
        t(
          'feed.speechNotSupported',
          'Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.'
        )
      );
      return;
    }

    setSpeechError(null);
    baseContentRef.current = content;
    finalTranscriptRef.current = '';
    setInterimTranscript('');

    try {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();

      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = langToUse;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setSpeechError(null);
      };

      recognition.onresult = (event: any) => {
        let interim = '';
        let newlyFinal = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            newlyFinal += transcript + ' ';
          } else {
            interim += transcript;
          }
        }

        if (newlyFinal) {
          finalTranscriptRef.current += newlyFinal;
        }

        setInterimTranscript(interim);

        // Update composer content seamlessly
        const base = baseContentRef.current.trim();
        const prefix = base ? `${base} ` : '';
        const currentSpoken = `${finalTranscriptRef.current}${interim}`.trim();
        setContent(`${prefix}${currentSpoken}`);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setSpeechError(
            t(
              'feed.micPermissionError',
              'Microphone access was denied. Please allow microphone permissions in your browser.'
            )
          );
          setIsListening(false);
        } else if (event.error === 'no-speech') {
          // Keep listening or allow user to speak
        } else if (event.error === 'network') {
          setSpeechError('Network error during voice recognition. Check your internet connection.');
          setIsListening(false);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript('');
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      console.error('Failed to start speech recognition:', err);
      setSpeechError(err.message || 'Could not start voice recognition.');
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignored
      }
    }
    setIsListening(false);
    setInterimTranscript('');
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening(speechLang);
    }
  };

  const switchSpeechLanguage = (newLang: 'ee-GH' | 'en-US') => {
    setSpeechLang(newLang);
    if (isListening) {
      stopListening();
      setTimeout(() => {
        startListening(newLang);
      }, 150);
    }
  };

  if (!user || !profile) {
    return (
      <div
        id="guest-post-composer-prompt"
        className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
            TCN
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t('common.welcome', 'Connect with Tsiame Community')}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('feed.shareUpdate', 'Sign in or create an account to share updates, photos, and clan news.')}
            </p>
          </div>
        </div>
        <button
          id="guest-composer-signin-btn"
          onClick={() => setShowAuthModal(true)}
          className="px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl transition shadow-xs cursor-pointer"
        >
          {t('common.login', 'Sign In')}
        </button>
      </div>
    );
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file: File) => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            setMediaList((prev) => [
              ...prev,
              {
                url: event.target!.result as string,
                type: 'image',
                caption: ''
              }
            ]);
          }
        };
        reader.readAsDataURL(file);
      }
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeMedia = (index: number) => {
    setMediaList((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && mediaList.length === 0) return;

    setLoading(true);
    try {
      await createPost({
        authorId: user.uid,
        authorName: profile.fullName,
        authorUsername: profile.username,
        authorAvatar: profile.avatarUrl || '',
        authorClan: profile.clanOrTown || 'Tsiame Central',
        authorRole: profile.role,
        authorVerified: profile.isVerified || profile.role === 'admin',
        content: content.trim(),
        media: mediaList,
        privacy,
        feeling: feeling || undefined,
        location: location || undefined,
        groupId: groupId || undefined,
        groupName: groupName || undefined
      });

      setContent('');
      setMediaList([]);
      setFeeling('');
      setShowFeelingPicker(false);
      setShowLocationPicker(false);
      if (onPostCreated) onPostCreated();
    } catch (err) {
      console.error('Failed to create post:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      id="post-composer-container"
      className="p-4 md:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm"
    >
      <form onSubmit={handleSubmit}>
        {/* Author Header & Clan badge */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <Avatar src={profile.avatarUrl} name={profile.fullName} size="md" />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {profile.fullName}
                </span>
                {profile.isVerified && (
                  <span className="text-amber-500 text-xs" title="Verified Member">
                    ★
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <span className="text-amber-600 dark:text-amber-400 font-medium">
                  {profile.clanOrTown || 'Tsiame'}
                </span>
                <span>•</span>
                {/* Privacy selector button */}
                <button
                  type="button"
                  onClick={() => setShowPrivacyPicker(!showPrivacyPicker)}
                  className="flex items-center gap-1 hover:text-slate-200 transition cursor-pointer"
                >
                  {privacy === 'public' && <Globe className="w-3 h-3 text-slate-400" />}
                  {privacy === 'community' && <Users className="w-3 h-3 text-amber-500" />}
                  {privacy === 'only_me' && <Lock className="w-3 h-3 text-rose-400" />}
                  <span className="capitalize">
                    {privacy === 'public'
                      ? t('feed.public', 'Public')
                      : privacy === 'community'
                      ? t('feed.community', 'Tsiame Community')
                      : t('feed.onlyMe', 'Only Me')}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {groupName && (
            <span className="text-xs px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-medium border border-amber-500/20">
              In: {groupName}
            </span>
          )}
        </div>

        {/* Privacy Picker Dropdown */}
        <AnimatePresence>
          {showPrivacyPicker && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-3 p-2 bg-slate-50 dark:bg-slate-800 rounded-xl flex gap-2 text-xs"
            >
              {[
                { id: 'public', label: t('feed.public', 'Public (All)'), icon: Globe },
                { id: 'community', label: t('feed.community', 'Community Only'), icon: Users },
                { id: 'only_me', label: t('feed.onlyMe', 'Only Me'), icon: Lock }
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setPrivacy(item.id as PostPrivacy);
                    setShowPrivacyPicker(false);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition cursor-pointer ${
                    privacy === item.id
                      ? 'bg-amber-600 text-white font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <item.icon className="w-3 h-3" />
                  {item.label}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Text Input */}
        <textarea
          id="post-content-textarea"
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={t('feed.composerPlaceholder', "What's happening in Tsiame, or with you today?")}
          className="w-full text-sm bg-transparent placeholder-slate-400 text-slate-900 dark:text-white border-0 focus:outline-hidden resize-none"
        />

        {/* Feeling and Location Tags preview */}
        {(feeling || location) && (
          <div className="flex flex-wrap gap-2 my-2 text-xs">
            {feeling && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
                <Smile className="w-3 h-3" />
                {FEELINGS_ACTIVITIES.find((f) => f.value === feeling)?.label || feeling}
                <button
                  type="button"
                  onClick={() => setFeeling('')}
                  className="hover:text-rose-500 ml-1"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {location && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
                <MapPin className="w-3 h-3" />
                {location}
                <button
                  type="button"
                  onClick={() => setLocation('')}
                  className="hover:text-rose-500 ml-1"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
        )}

        {/* Live Voice Dictation Active Bar */}
        <AnimatePresence>
          {isListening && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="my-2.5 p-3 rounded-xl bg-amber-500/10 dark:bg-amber-950/30 border border-amber-500/30 text-xs overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                  </span>
                  <div className="font-semibold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
                    <span>{t('feed.listening', 'Listening...')}</span>
                  </div>
                </div>

                {/* Language Switcher for Speech Recognition */}
                <div className="flex items-center gap-1 bg-white/80 dark:bg-slate-900/80 p-0.5 rounded-lg border border-amber-500/20 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => switchSpeechLanguage('ee-GH')}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition cursor-pointer ${
                      speechLang === 'ee-GH'
                        ? 'bg-amber-600 text-white font-bold shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-amber-600'
                    }`}
                  >
                    🇬🇭 Èʋegbe
                  </button>
                  <button
                    type="button"
                    onClick={() => switchSpeechLanguage('en-US')}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition cursor-pointer ${
                      speechLang === 'en-US'
                        ? 'bg-amber-600 text-white font-bold shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-amber-600'
                    }`}
                  >
                    🇬🇧 English
                  </button>
                </div>

                {/* Stop / Done Dictation button */}
                <button
                  type="button"
                  onClick={stopListening}
                  className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold flex items-center gap-1 text-[11px] transition shadow-xs cursor-pointer ml-auto"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{t('feed.stopListening', 'Done')}</span>
                </button>
              </div>

              {/* Sound waves visualization */}
              <div className="flex items-center gap-1 mt-2.5 pt-2 border-t border-amber-500/20">
                <div className="flex items-end gap-0.5 h-3 px-1">
                  <span className="w-1 bg-amber-500 rounded-full animate-[pulse_0.6s_ease-in-out_infinite] h-2"></span>
                  <span className="w-1 bg-amber-600 rounded-full animate-[pulse_0.4s_ease-in-out_infinite] h-3.5"></span>
                  <span className="w-1 bg-rose-500 rounded-full animate-[pulse_0.8s_ease-in-out_infinite] h-2.5"></span>
                  <span className="w-1 bg-amber-500 rounded-full animate-[pulse_0.5s_ease-in-out_infinite] h-3"></span>
                  <span className="w-1 bg-amber-600 rounded-full animate-[pulse_0.7s_ease-in-out_infinite] h-2"></span>
                </div>
                <p className="text-[11px] text-amber-800 dark:text-amber-300 italic truncate">
                  {interimTranscript ? (
                    <span>"{interimTranscript}"</span>
                  ) : (
                    <span>{t('feed.speakNow', 'Speak now in Èʋegbe or English...')}</span>
                  )}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Speech Dictation Error Alert */}
        <AnimatePresence>
          {speechError && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="my-2 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{speechError}</span>
              </div>
              <button
                type="button"
                onClick={() => setSpeechError(null)}
                className="p-1 hover:bg-rose-100 dark:hover:bg-rose-900/40 rounded-md transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Media Preview Grid */}
        {mediaList.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 my-3">
            {mediaList.map((m, idx) => (
              <div key={idx} className="relative aspect-video rounded-xl overflow-hidden group">
                <img
                  src={m.url}
                  alt="Upload preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeMedia(idx)}
                  className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/70 text-white hover:bg-rose-600 transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Action Pickers Drawers */}
        <AnimatePresence>
          {showFeelingPicker && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="p-3 mb-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700"
            >
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                {t('feed.feelingActivity', 'Feeling / Activity')}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {FEELINGS_ACTIVITIES.map((f) => (
                  <button
                    key={f.value}
                    type="button"
                    onClick={() => {
                      setFeeling(f.value);
                      setShowFeelingPicker(false);
                    }}
                    className="px-2.5 py-1 rounded-lg text-xs bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-amber-500/20 hover:text-amber-500 transition cursor-pointer"
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {showLocationPicker && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="p-3 mb-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700"
            >
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                {t('feed.tagClan', 'Select Location in Tsiame / Volta / Diaspora')}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TSIAME_CLANS_DIVISIONS.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => {
                      setLocation(loc);
                      setShowLocationPicker(false);
                    }}
                    className="px-2.5 py-1 rounded-lg text-xs bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-indigo-500/20 hover:text-indigo-400 transition cursor-pointer"
                  >
                    {loc}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toolbar & Submit Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              multiple
              onChange={handleFileUpload}
              className="hidden"
            />

            <button
              id="composer-photo-btn"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-500 transition flex items-center gap-1.5 text-xs font-medium cursor-pointer"
              title="Add Photo"
            >
              <Image className="w-4 h-4 text-emerald-500" />
              <span className="hidden sm:inline">{t('feed.addPhoto', 'Photo')}</span>
            </button>

            {/* Voice Dictation Microphone Button */}
            <button
              id="composer-mic-btn"
              type="button"
              onClick={toggleListening}
              className={`relative p-2 rounded-lg transition flex items-center gap-1.5 text-xs font-medium cursor-pointer ${
                isListening
                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 font-bold border border-rose-500/30 ring-2 ring-rose-500/20'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-rose-500 text-slate-500 dark:text-slate-400'
              }`}
              title={
                isListening
                  ? t('feed.stopListening', 'Stop Dictation')
                  : t('feed.voiceDictation', 'Voice Dictation (Èʋegbe / English)')
              }
            >
              {isListening ? (
                <>
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                  </span>
                  <Mic className="w-4 h-4 text-rose-500 animate-pulse" />
                  <span className="text-rose-600 dark:text-rose-400 font-semibold text-[11px]">
                    {speechLang === 'ee-GH' ? 'Èʋegbe' : 'English'}
                  </span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 text-rose-500" />
                  <span className="hidden sm:inline">
                    {t('feed.voiceDictation', 'Dictate')}
                  </span>
                </>
              )}
            </button>

            <button
              id="composer-feeling-btn"
              type="button"
              onClick={() => {
                setShowFeelingPicker(!showFeelingPicker);
                setShowLocationPicker(false);
              }}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-amber-500 transition flex items-center gap-1.5 text-xs font-medium cursor-pointer"
              title="Add Feeling / Activity"
            >
              <Smile className="w-4 h-4 text-amber-500" />
              <span className="hidden sm:inline">{t('feed.feelingActivity', 'Feeling')}</span>
            </button>

            <button
              id="composer-location-btn"
              type="button"
              onClick={() => {
                setShowLocationPicker(!showLocationPicker);
                setShowFeelingPicker(false);
              }}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-400 transition flex items-center gap-1.5 text-xs font-medium cursor-pointer"
              title="Tag Location"
            >
              <MapPin className="w-4 h-4 text-indigo-400" />
              <span className="hidden sm:inline">{t('common.location', 'Location')}</span>
            </button>
          </div>

          <button
            id="composer-publish-btn"
            type="submit"
            disabled={loading || (!content.trim() && mediaList.length === 0)}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs transition shadow-sm shadow-amber-600/30 flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>{t('feed.publishPost', 'Publish')}</span>
                <Send className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
