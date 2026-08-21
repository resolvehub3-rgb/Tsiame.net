import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ReactionType } from '../../types';
import { useTranslation } from 'react-i18next';

export interface ReactionMeta {
  label: string;
  eweLabel: string;
  meaning: string;
  emoji: string;
  color: string;
  bgColor: string;
  borderColor: string;
  badge: string;
}

export const REACTION_CONFIG: Record<ReactionType, ReactionMeta> = {
  clap: {
    label: 'Durbar Cheer',
    eweLabel: 'Akpe / Kpekpe',
    meaning: 'Durbar applause & communal celebration of excellence',
    emoji: '👏',
    color: 'text-amber-600 dark:text-amber-400',
    bgColor: 'bg-amber-500/15',
    borderColor: 'border-amber-500/30',
    badge: '👏 Akpe / Durbar Cheer'
  },
  heart: {
    label: 'Unity',
    eweLabel: 'Ɖekawɔwɔ',
    meaning: 'One heart, clan solidarity & everlasting unity',
    emoji: '❤️',
    color: 'text-rose-600 dark:text-rose-400',
    bgColor: 'bg-rose-500/15',
    borderColor: 'border-rose-500/30',
    badge: '❤️ Ɖekawɔwɔ / Unity'
  },
  ayekoo: {
    label: 'Ayekoo',
    eweLabel: 'Kafukafu',
    meaning: 'Royal honor & well-done for outstanding contributions',
    emoji: '👑',
    color: 'text-yellow-600 dark:text-yellow-400',
    bgColor: 'bg-yellow-500/15',
    borderColor: 'border-yellow-500/30',
    badge: '👑 Ayekoo / Royal Honor'
  },
  blessing: {
    label: 'Yayra',
    eweLabel: 'Yayra / Ŋutifafa',
    meaning: 'Ancestral blessing, divine peace & spiritual grace',
    emoji: '🙏',
    color: 'text-emerald-600 dark:text-emerald-400',
    bgColor: 'bg-emerald-500/15',
    borderColor: 'border-emerald-500/30',
    badge: '🙏 Yayra / Blessing'
  },
  celebrate: {
    label: 'Agbadza',
    eweLabel: 'Agbadza / Dzidzɔ',
    meaning: 'Cultural drum rhythm, jubilation & festival dance',
    emoji: '🪘',
    color: 'text-orange-600 dark:text-orange-400',
    bgColor: 'bg-orange-500/15',
    borderColor: 'border-orange-500/30',
    badge: '🪘 Agbadza / Festival Drum'
  },
  wisdom: {
    label: 'Tsiami Wisdom',
    eweLabel: 'Nunya / Aɖanu',
    meaning: 'Proverbial insight from council linguists & sages',
    emoji: '📜',
    color: 'text-purple-600 dark:text-purple-400',
    bgColor: 'bg-purple-500/15',
    borderColor: 'border-purple-500/30',
    badge: '📜 Tsiami / Wisdom'
  },
  support: {
    label: 'Communal Aid',
    eweLabel: 'Kpekpeɖeŋu',
    meaning: 'Mutual clan solidarity & assisting community kin',
    emoji: '🤝',
    color: 'text-teal-600 dark:text-teal-400',
    bgColor: 'bg-teal-500/15',
    borderColor: 'border-teal-500/30',
    badge: '🤝 Kpekpeɖeŋu / Support'
  },
  like: {
    label: 'Approval',
    eweLabel: 'Enyo',
    meaning: 'Community approval and agreement',
    emoji: '👍',
    color: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-500/15',
    borderColor: 'border-blue-500/30',
    badge: '👍 Enyo / Approval'
  },
  love: {
    label: 'Affection',
    eweLabel: 'Lɔlɔ̃',
    meaning: 'Warm community affection',
    emoji: '💖',
    color: 'text-pink-600 dark:text-pink-400',
    bgColor: 'bg-pink-500/15',
    borderColor: 'border-pink-500/30',
    badge: '💖 Lɔlɔ̃'
  },
  haha: {
    label: 'Joy',
    eweLabel: 'Dzidzɔ',
    meaning: 'Communal laughter & joy',
    emoji: '😆',
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/15',
    borderColor: 'border-yellow-500/30',
    badge: '😆 Dzidzɔ'
  },
  sad: {
    label: 'Sympathy',
    eweLabel: 'Nublanui',
    meaning: 'Shared grief & heartfelt condolence',
    emoji: '😢',
    color: 'text-indigo-400',
    bgColor: 'bg-indigo-500/15',
    borderColor: 'border-indigo-500/30',
    badge: '😢 Nublanui'
  },
  angry: {
    label: 'Dissent',
    eweLabel: 'Dɔmedzoedzoe',
    meaning: 'Community concern or disagreement',
    emoji: '😡',
    color: 'text-red-500',
    bgColor: 'bg-red-500/15',
    borderColor: 'border-red-500/30',
    badge: '😡 Dɔmedzoedzoe'
  }
};

export const CULTURAL_REACTIONS: ReactionType[] = [
  'clap',
  'heart',
  'ayekoo',
  'blessing',
  'celebrate',
  'wisdom',
  'support'
];

interface ReactionPickerProps {
  isOpen: boolean;
  onSelect: (type: ReactionType) => void;
  onClose?: () => void;
}

export const ReactionPicker: React.FC<ReactionPickerProps> = ({ isOpen, onSelect, onClose }) => {
  const { i18n } = useTranslation();
  const [hoveredType, setHoveredType] = useState<ReactionType | null>(null);
  const isEwe = i18n.language === 'ee';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="reaction-picker-bar"
          initial={{ opacity: 0, scale: 0.85, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: -52 }}
          exit={{ opacity: 0, scale: 0.85, y: 10 }}
          transition={{ type: 'spring', damping: 22, stiffness: 380 }}
          className="absolute left-0 bottom-full z-40 mb-2 p-1.5 bg-white/95 dark:bg-slate-900/95 rounded-2xl shadow-2xl border border-amber-500/30 dark:border-amber-500/20 backdrop-blur-md"
          onMouseLeave={() => {
            setHoveredType(null);
            if (onClose) onClose();
          }}
        >
          {/* Reaction Buttons */}
          <div className="flex items-center gap-1">
            {CULTURAL_REACTIONS.map((type) => {
              const config = REACTION_CONFIG[type];
              return (
                <motion.button
                  id={`reaction-btn-${type}`}
                  key={type}
                  whileHover={{ scale: 1.35, y: -6 }}
                  whileTap={{ scale: 0.9 }}
                  onMouseEnter={() => setHoveredType(type)}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(type);
                  }}
                  className="relative p-2 rounded-xl hover:bg-amber-50 dark:hover:bg-slate-800/80 transition-colors flex flex-col items-center justify-center cursor-pointer group"
                  title={`${config.label} (${config.eweLabel})`}
                >
                  <span className="text-2xl select-none filter drop-shadow-xs">{config.emoji}</span>
                </motion.button>
              );
            })}
          </div>

          {/* Active Cultural Meaning Badge & Description preview */}
          {hoveredType && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-1 pt-1 border-t border-slate-100 dark:border-slate-800 px-2 text-center"
            >
              <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-slate-800 dark:text-slate-200">
                <span>{REACTION_CONFIG[hoveredType].emoji}</span>
                <span className="text-amber-600 dark:text-amber-400">
                  {isEwe
                    ? REACTION_CONFIG[hoveredType].eweLabel
                    : REACTION_CONFIG[hoveredType].label}
                </span>
                <span className="text-[10px] text-slate-400 font-normal">
                  ({isEwe ? REACTION_CONFIG[hoveredType].label : REACTION_CONFIG[hoveredType].eweLabel})
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1 italic">
                {REACTION_CONFIG[hoveredType].meaning}
              </p>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

