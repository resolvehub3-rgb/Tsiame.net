import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { PostMedia } from '../../types';

interface MediaViewerModalProps {
  media: PostMedia[] | null;
  initialIndex?: number;
  onClose: () => void;
}

export const MediaViewerModal: React.FC<MediaViewerModalProps> = ({
  media,
  initialIndex = 0,
  onClose
}) => {
  const [currentIndex, setCurrentIndex] = React.useState(initialIndex);

  React.useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex]);

  if (!media || media.length === 0) return null;

  const currentItem = media[currentIndex] || media[0];

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : media.length - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev < media.length - 1 ? prev + 1 : 0));
  };

  return (
    <AnimatePresence>
      <motion.div
        id="media-viewer-modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 backdrop-blur-md"
      >
        {/* Top bar controls */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-white z-10">
          <div className="text-sm font-medium bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-xs">
            {currentIndex + 1} / {media.length}
          </div>
          <div className="flex items-center gap-2">
            <a
              href={currentItem.url}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition text-white"
              title="Open full resolution"
            >
              <Download className="w-5 h-5" />
            </a>
            <button
              id="media-viewer-close-btn"
              onClick={onClose}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Media content */}
        <div
          className="relative max-w-5xl max-h-[85vh] flex flex-col items-center justify-center select-none"
          onClick={(e) => e.stopPropagation()}
        >
          {currentItem.type === 'image' ? (
            <img
              src={currentItem.url}
              alt={currentItem.caption || 'Community Media'}
              referrerPolicy="no-referrer"
              className="max-h-[80vh] max-w-full object-contain rounded-lg shadow-2xl"
            />
          ) : (
            <video
              src={currentItem.url}
              controls
              autoPlay
              className="max-h-[80vh] max-w-full rounded-lg shadow-2xl"
            />
          )}

          {currentItem.caption && (
            <p className="mt-3 text-sm text-slate-300 text-center max-w-xl bg-black/60 px-4 py-2 rounded-lg backdrop-blur-xs">
              {currentItem.caption}
            </p>
          )}
        </div>

        {/* Navigation arrows */}
        {media.length > 1 && (
          <>
            <button
              id="media-viewer-prev-btn"
              onClick={handlePrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              id="media-viewer-next-btn"
              onClick={handleNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
};
