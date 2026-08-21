import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  MapPin,
  Compass,
  Home,
  Trees,
  Crown,
  Landmark,
  Sparkles,
  ShieldCheck,
  Plus,
  Trash2,
  Image as ImageIcon,
  BookOpen,
  Volume2
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CulturalLandmark, LandmarkCategory } from '../../types';
import { createCulturalLandmark } from '../../services/db';
import { useAuth } from '../../context/AuthContext';

interface AddLandmarkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newId: string) => void;
}

export const AddLandmarkModal: React.FC<AddLandmarkModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const { t, i18n } = useTranslation();
  const isEwe = i18n.language === 'ee';
  const { user, profile } = useAuth();

  const [name, setName] = useState('');
  const [eweName, setEweName] = useState('');
  const [category, setCategory] = useState<LandmarkCategory>('clan_house');
  const [description, setDescription] = useState('');
  const [eweDescription, setEweDescription] = useState('');
  const [historicalSignificance, setHistoricalSignificance] = useState('');
  const [clanCustodians, setClanCustodians] = useState('');
  const [historicalEra, setHistoricalEra] = useState('17th Century');
  const [latitude, setLatitude] = useState<number>(5.9525);
  const [longitude, setLongitude] = useState<number>(0.9320);
  const [mapX, setMapX] = useState<number>(50);
  const [mapY, setMapY] = useState<number>(50);
  const [imageUrl, setImageUrl] = useState('');
  const [imagesList, setImagesList] = useState<string[]>([
    'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=900&auto=format&fit=crop&q=80'
  ]);
  const [protocolInput, setProtocolInput] = useState('');
  const [protocolsList, setProtocolsList] = useState<string[]>([
    'Greet the gate elder before entering sacred courtyard'
  ]);
  const [audioNarrator, setAudioNarrator] = useState('Traditional Council Elder');
  const [audioText, setAudioText] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tagsList, setTagsList] = useState<string[]>(['Tsiame', 'Heritage']);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleAddImage = () => {
    if (!imageUrl.trim()) return;
    setImagesList((prev) => [...prev, imageUrl.trim()]);
    setImageUrl('');
  };

  const handleRemoveImage = (index: number) => {
    setImagesList((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddProtocol = () => {
    if (!protocolInput.trim()) return;
    setProtocolsList((prev) => [...prev, protocolInput.trim()]);
    setProtocolInput('');
  };

  const handleRemoveProtocol = (index: number) => {
    setProtocolsList((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddTag = () => {
    if (!tagInput.trim()) return;
    if (!tagsList.includes(tagInput.trim())) {
      setTagsList((prev) => [...prev, tagInput.trim()]);
    }
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTagsList((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || !description.trim()) {
      setErrorMsg(isEwe ? 'Taflatse ŋlɔ ŋkɔ kple nuŋɔŋlɔ kpuie.' : 'Please provide site name and description.');
      return;
    }

    if (imagesList.length === 0) {
      setErrorMsg(isEwe ? 'Taflatse da foto ɖeka ya teti ɖe eme.' : 'Please add at least one photo URL.');
      return;
    }

    try {
      setIsSubmitting(true);
      const newLandmark: Omit<CulturalLandmark, 'id' | 'createdAt' | 'updatedAt' | 'checkInsCount'> = {
        name: name.trim(),
        eweName: eweName.trim() || name.trim(),
        category,
        description: description.trim(),
        eweDescription: eweDescription.trim() || undefined,
        historicalSignificance: historicalSignificance.trim() || 'Preserved historical landmark in Tsiame traditional territory.',
        clanCustodians: clanCustodians.trim() || 'Tsiame Traditional Council of Elders',
        latitude: Number(latitude) || 5.9525,
        longitude: Number(longitude) || 0.9320,
        mapX: Math.max(5, Math.min(95, Number(mapX) || 50)),
        mapY: Math.max(5, Math.min(95, Number(mapY) || 50)),
        images: imagesList,
        protocols: protocolsList,
        historicalEra: historicalEra.trim() || undefined,
        tags: tagsList.length > 0 ? tagsList : ['Tsiame', 'Heritage'],
        verifiedByCouncil: true,
        creatorId: user?.uid,
        creatorName: profile?.fullName || user?.displayName || 'Community Elder',
        audioNarrative: audioText.trim()
          ? {
              narrator: audioNarrator.trim() || 'Council Elder',
              text: audioText.trim()
            }
          : undefined
      };

      const docId = await createCulturalLandmark(newLandmark);
      setIsSubmitting(false);
      onSuccess(docId);
      onClose();
    } catch (err: any) {
      console.error('Failed to create cultural landmark:', err);
      setIsSubmitting(false);
      setErrorMsg(err.message || 'Failed to save landmark in real-time.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-amber-50/50 dark:bg-slate-900/80">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-600 text-white flex items-center justify-center shadow-md">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {isEwe ? 'Ŋlɔ Dekɔnu Teƒe Yeye' : 'Register Cultural Landmark'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isEwe
                  ? 'Kpe ɖe Tsiame ƒe ŋutinya kple aƒe gãwo ŋu le anyigbatata dzi.'
                  : 'Add a verified clan house, sacred grove, durbar ground, or heritage site.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-4 sm:p-6 space-y-4 text-xs">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900 text-xs">
              {errorMsg}
            </div>
          )}

          {/* Name & Ewe Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                {isEwe ? 'Teƒe Ŋkɔ (English)' : 'Landmark Name (English) *'}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Dufia Royal Palace & Stool Chamber"
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                {isEwe ? 'Èʋe Ŋkɔ (Ewe Name)' : 'Ewe Cultural Name (Èʋegbe)'}
              </label>
              <input
                type="text"
                value={eweName}
                onChange={(e) => setEweName(e.target.value)}
                placeholder="e.g. Tsiame Fiafe kple Zikpuikɔkɔe"
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Category Picker */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {isEwe ? 'Teƒe ƒomevi (Category) *' : 'Landmark Category *'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { id: 'clan_house', label: 'Clan House & Palace', icon: Home },
                { id: 'sacred_grove', label: 'Sacred Grove / Shrine', icon: Trees },
                { id: 'durbar_ground', label: 'Durbar & Arts Arena', icon: Crown },
                { id: 'historical_landmark', label: 'Historical Landmark', icon: Landmark },
                { id: 'cultural_craft', label: 'Kente & Artisan Loom', icon: Sparkles }
              ].map((cat) => {
                const Icon = cat.icon;
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id as LandmarkCategory)}
                    className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition cursor-pointer min-h-[44px] ${
                      isSelected
                        ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 font-bold'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0 text-amber-600" />
                    <span className="truncate text-xs">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custodians & Historical Era */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                {isEwe ? 'Fometɔ Dzikpɔlawo' : 'Clan Custodians / Council *'}
              </label>
              <input
                type="text"
                required
                value={clanCustodians}
                onChange={(e) => setClanCustodians(e.target.value)}
                placeholder="e.g. Adzovia Royal Clan Council"
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                {isEwe ? 'Ɣeyiɣi (Historical Era)' : 'Historical Era / Epoch'}
              </label>
              <input
                type="text"
                value={historicalEra}
                onChange={(e) => setHistoricalEra(e.target.value)}
                placeholder="e.g. 17th Century Post-Notsie"
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Descriptions */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              {isEwe ? 'Nuŋɔŋlɔ Kpuie (English Description) *' : 'Description (English) *'}
            </label>
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed description of the site and its ancestral significance..."
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              {isEwe ? 'Èʋegbe me Nuŋɔŋlɔ (Optional Ewe Description)' : 'Ewe Narrative (Èʋegbe Translation - Optional)'}
            </label>
            <textarea
              rows={2}
              value={eweDescription}
              onChange={(e) => setEweDescription(e.target.value)}
              placeholder="Teƒe la ƒe ŋutinya kple gɔmesese le Èʋegbe me..."
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
            />
          </div>

          {/* Historical Significance */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              {isEwe ? 'Ŋutinya me Gɔmesese' : 'Historical Significance & Ancestral Role'}
            </label>
            <textarea
              rows={2}
              value={historicalSignificance}
              onChange={(e) => setHistoricalSignificance(e.target.value)}
              placeholder="Why this site is historically sacred to the people of Tsiame..."
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
            />
          </div>

          {/* Coordinates (GIS & Vector Map %) */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
            <span className="font-bold text-slate-900 dark:text-white block">
              {isEwe ? 'Anyigbatata Dzesiwo (Coordinates)' : 'Geographic & Map Coordinates'}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div>
                <label className="text-[10px] text-slate-500 block mb-0.5">Latitude (GPS)</label>
                <input
                  type="number"
                  step="0.0001"
                  value={latitude}
                  onChange={(e) => setLatitude(parseFloat(e.target.value))}
                  className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 block mb-0.5">Longitude (GPS)</label>
                <input
                  type="number"
                  step="0.0001"
                  value={longitude}
                  onChange={(e) => setLongitude(parseFloat(e.target.value))}
                  className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 block mb-0.5">Vector X% (0-100)</label>
                <input
                  type="number"
                  min="5"
                  max="95"
                  value={mapX}
                  onChange={(e) => setMapX(parseInt(e.target.value, 10))}
                  className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 block mb-0.5">Vector Y% (0-100)</label>
                <input
                  type="number"
                  min="5"
                  max="95"
                  value={mapY}
                  onChange={(e) => setMapY(parseInt(e.target.value, 10))}
                  className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Photo Gallery Images */}
          <div className="space-y-2">
            <label className="block font-bold text-slate-700 dark:text-slate-300">
              {isEwe ? 'Fotowo (Photo Gallery URLs)' : 'Photo Gallery Images *'}
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="flex-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={handleAddImage}
                className="px-3.5 py-2 min-h-[44px] rounded-xl bg-slate-800 text-white dark:bg-slate-700 font-bold hover:bg-slate-700 cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>

            {/* Image Preview List */}
            <div className="flex flex-wrap gap-2 pt-1">
              {imagesList.map((url, i) => (
                <div key={i} className="relative group w-20 h-16 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(i)}
                    className="absolute inset-0 bg-black/60 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4 text-rose-400" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Visiting Protocols */}
          <div className="space-y-2">
            <label className="block font-bold text-slate-700 dark:text-slate-300">
              {isEwe ? 'Dekɔnu Ɖoɖowo (Protocols & Etiquette)' : 'Traditional Visiting Protocols'}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={protocolInput}
                onChange={(e) => setProtocolInput(e.target.value)}
                placeholder="e.g. Remove footwear before stepping onto stool sanctuary"
                className="flex-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={handleAddProtocol}
                className="px-3.5 py-2 min-h-[44px] rounded-xl bg-slate-800 text-white dark:bg-slate-700 font-bold hover:bg-slate-700 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1">
              {protocolsList.map((proto, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/80 text-xs">
                  <span>• {proto}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveProtocol(idx)}
                    className="text-slate-400 hover:text-rose-500 p-1 min-h-[32px] min-w-[32px] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Oral History Audio Script */}
          <div className="p-3 rounded-2xl bg-amber-50/60 dark:bg-slate-800/60 border border-amber-500/20 space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-amber-800 dark:text-amber-300">
              <Volume2 className="w-4 h-4" />
              <span>{isEwe ? 'Tɔgbuiwo Ƒe Gbe (Oral History Narration)' : 'Oral History Voice Script'}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="sm:col-span-1">
                <input
                  type="text"
                  value={audioNarrator}
                  onChange={(e) => setAudioNarrator(e.target.value)}
                  placeholder="Narrator name/title"
                  className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <input
                  type="text"
                  value={audioText}
                  onChange={(e) => setAudioText(e.target.value)}
                  placeholder="Words spoken when user listens to oral history..."
                  className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Submit Footer */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 min-h-[44px] rounded-xl text-slate-600 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {isEwe ? 'Tutu' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 min-h-[44px] rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shadow-md shadow-amber-600/20 disabled:opacity-50 cursor-pointer flex items-center gap-2"
            >
              {isSubmitting ? (
                <span>{isEwe ? 'Wole edzi...' : 'Saving to Database...'}</span>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isEwe ? 'Da Teƒe La Ɖe Dzi' : 'Publish Landmark'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
