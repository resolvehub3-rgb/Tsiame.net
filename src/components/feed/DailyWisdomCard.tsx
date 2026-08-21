import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Volume2,
  VolumeX,
  Shuffle,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Bookmark,
  Share2,
  BookOpen,
  Crown
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getTodayWisdom, DAILY_WISDOM_ITEMS } from '../../data/dailyWisdom';
import { DailyWisdomItem } from '../../types';

interface DailyWisdomCardProps {
  onShareToFeed?: (wisdom: DailyWisdomItem) => void;
}

export const DailyWisdomCard: React.FC<DailyWisdomCardProps> = ({ onShareToFeed }) => {
  const { t, i18n } = useTranslation();
  const isEwe = i18n.language === 'ee';
  const [offset, setOffset] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const wisdom: DailyWisdomItem = getTodayWisdom(offset);

  const handleNext = () => {
    stopSpeech();
    setOffset((prev) => prev + 1);
  };

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const handleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    if (isSpeaking) {
      stopSpeech();
      return;
    }

    const textToSpeak = `${wisdom.eweText}. ${wisdom.englishText}. ${wisdom.meaning}`;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = 0.9;
    utterance.pitch = 1.0;

    // Try to find a good voice
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(
      (v) => v.lang.startsWith('en') || v.name.includes('Ghana') || v.name.includes('African')
    );
    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const handleCopy = () => {
    const text = `📜 "${wisdom.eweText}" (${wisdom.englishText}) — ${wisdom.meaning} [Tsiame Heritage & Wisdom]`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      id="daily-wisdom-card"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="relative overflow-hidden rounded-2xl bg-linear-to-br from-amber-500/10 via-amber-500/5 to-indigo-950/20 dark:from-amber-950/40 dark:via-slate-900/60 dark:to-indigo-950/40 border border-amber-500/30 dark:border-amber-500/25 shadow-xs p-4 sm:p-5"
    >
      {/* Decorative cultural background motifs */}
      <div className="absolute -top-12 -right-12 w-36 h-36 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-8 -left-8 w-28 h-28 bg-indigo-500/10 rounded-full blur-xl pointer-events-none" />

      {/* Header bar */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 dark:bg-amber-500/30 text-amber-700 dark:text-amber-300 flex items-center justify-center border border-amber-500/30">
            {wisdom.type === 'proverb' ? (
              <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 animate-pulse" />
            ) : (
              <Crown className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                {wisdom.type === 'proverb'
                  ? isEwe
                    ? '📜 Lododo Ƒe Ŋkeke'
                    : '📜 Ewe Proverb of the Day'
                  : isEwe
                    ? '🏛️ Tsiame Ƒe Ŋutinya'
                    : '🏛️ Tsiame Historical Fact'}
              </span>
              <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-amber-500/20 dark:bg-amber-500/30 text-amber-800 dark:text-amber-300 font-semibold border border-amber-500/30">
                {wisdom.category}
              </span>
            </div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">
              {wisdom.authorOrClan || 'Tsiame Heritage & Wisdom Council'}
            </span>
          </div>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1">
          {/* Audio Listen */}
          <button
            id="wisdom-speak-btn"
            type="button"
            onClick={handleSpeak}
            className={`p-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
              isSpeaking
                ? 'bg-amber-600 text-white animate-pulse shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-amber-500/15 hover:text-amber-700 dark:hover:text-amber-300'
            }`}
            title={isSpeaking ? 'Stop reading' : 'Read proverb aloud'}
          >
            {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          {/* Shuffle / Next */}
          <button
            id="wisdom-shuffle-btn"
            type="button"
            onClick={handleNext}
            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-amber-500/15 hover:text-amber-700 dark:hover:text-amber-300 transition cursor-pointer"
            title="Next proverb or historical fact"
          >
            <Shuffle className="w-3.5 h-3.5" />
          </button>

          {/* Copy Quote */}
          <button
            id="wisdom-copy-btn"
            type="button"
            onClick={handleCopy}
            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-amber-500/15 hover:text-amber-700 dark:hover:text-amber-300 transition cursor-pointer"
            title="Copy quote"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Main Quote Content */}
      <div className="space-y-2">
        {/* Original Ewe Proverb / Phrase */}
        <div className="relative pl-3 border-l-3 border-amber-600 dark:border-amber-500 py-0.5">
          <blockquote className="text-sm sm:text-base font-bold font-serif text-slate-900 dark:text-white tracking-wide leading-snug">
            "{wisdom.eweText}"
          </blockquote>
          <p className="text-xs text-amber-900/90 dark:text-amber-200/90 font-medium italic mt-1">
            "{wisdom.englishText}"
          </p>
        </div>

        {/* Short Summary Meaning */}
        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed pt-1">
          <span className="font-semibold text-amber-800 dark:text-amber-400">
            {isEwe ? 'Gɔmesese:' : 'Communal Wisdom:'}{' '}
          </span>
          {wisdom.meaning}
        </p>

        {/* Expandable Cultural Context */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="pt-2 border-t border-amber-500/20 text-xs space-y-1.5 text-slate-600 dark:text-slate-300"
            >
              <div className="flex items-start gap-1.5 bg-white/60 dark:bg-slate-900/60 p-2.5 rounded-xl border border-amber-500/20">
                <BookOpen className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block text-[11px]">
                    {isEwe ? 'Kɔnu kple Dekɔnu Nɔnɔme' : 'Cultural Setting & Heritage Context'}
                  </span>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                    {wisdom.culturalContext}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Card Footer Controls */}
        <div className="flex items-center justify-between pt-2 mt-1 border-t border-amber-500/15 text-xs">
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400 hover:text-amber-800 transition cursor-pointer"
          >
            <span>{expanded ? (isEwe ? 'Ɣla Nyawo' : 'Less Details') : (isEwe ? 'Kɔnu Gɔmesese' : 'Cultural Context')}</span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSaved(!isSaved)}
              className={`flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md transition cursor-pointer ${
                isSaved
                  ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300 font-bold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-amber-700'
              }`}
            >
              <Bookmark className={`w-3 h-3 ${isSaved ? 'fill-current' : ''}`} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            {onShareToFeed && (
              <button
                type="button"
                onClick={() => onShareToFeed(wisdom)}
                className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-amber-600 hover:bg-amber-700 text-white font-semibold transition cursor-pointer shadow-2xs"
              >
                <Share2 className="w-3 h-3" />
                <span>{isEwe ? 'Ma Na Dukɔ' : 'Share'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
