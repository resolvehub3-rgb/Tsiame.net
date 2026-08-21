import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MapPin,
  Compass,
  Navigation,
  Sparkles,
  Layers,
  Search,
  BookOpen,
  Plus,
  RefreshCw,
  Trees,
  Home,
  Crown,
  Landmark,
  X,
  Radio,
  ExternalLink,
  ChevronRight,
  Filter,
  Check
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { TSIAME_CULTURAL_LANDMARKS, LANDMARK_CATEGORIES } from '../../data/culturalLandmarks';
import { CulturalLandmark, LandmarkCategory } from '../../types';
import {
  subscribeToCulturalLandmarks,
  seedInitialLandmarksIfEmpty
} from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { LandmarkDetailDrawer } from './LandmarkDetailDrawer';
import { AddLandmarkModal } from './AddLandmarkModal';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface CulturalMapViewProps {
  onNavigateToPostComposer?: (prefilledText: string) => void;
}

export const CulturalMapView: React.FC<CulturalMapViewProps> = ({
  onNavigateToPostComposer
}) => {
  const { t, i18n } = useTranslation();
  const isEwe = i18n.language === 'ee';
  const { user, profile } = useAuth();

  const [landmarks, setLandmarks] = useState<CulturalLandmark[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<LandmarkCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLandmark, setSelectedLandmark] = useState<CulturalLandmark | null>(null);
  const [mapMode, setMapMode] = useState<'vector' | 'osm'>('vector');
  const [viewMode, setViewMode] = useState<'map' | 'grid'>('map');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date>(new Date());
  const [isSeeding, setIsSeeding] = useState(false);

  const leafletContainerRef = useRef<HTMLDivElement | null>(null);
  const leafletMapInstance = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);

  // Real-time Firestore Listener
  useEffect(() => {
    let isMounted = true;

    const unsub = subscribeToCulturalLandmarks(async (liveLandmarks) => {
      if (!isMounted) return;

      if (liveLandmarks.length === 0) {
        // Automatically seed authentic Tsiame records to Firestore so database is populated with real entities
        setIsSeeding(true);
        try {
          await seedInitialLandmarksIfEmpty(TSIAME_CULTURAL_LANDMARKS);
        } catch (e) {
          console.warn('Seeding notice:', e);
        } finally {
          setIsSeeding(false);
        }
      } else {
        setLandmarks(liveLandmarks);
        setIsLoading(false);
        setLastSyncTime(new Date());
      }
    });

    return () => {
      isMounted = false;
      unsub();
    };
  }, []);

  // Filter landmarks based on search and category
  const activeLandmarks = landmarks.length > 0 ? landmarks : TSIAME_CULTURAL_LANDMARKS;

  const filteredLandmarks = activeLandmarks.filter((landmark) => {
    const matchesCategory =
      selectedCategory === 'all' || landmark.category === selectedCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      landmark.name.toLowerCase().includes(q) ||
      landmark.eweName.toLowerCase().includes(q) ||
      landmark.description.toLowerCase().includes(q) ||
      landmark.clanCustodians.toLowerCase().includes(q) ||
      landmark.tags.some((tag) => tag.toLowerCase().includes(q));
    return matchesCategory && matchesSearch;
  });

  // Setup and update Leaflet Map
  useEffect(() => {
    if (mapMode !== 'osm' || !leafletContainerRef.current) return;

    if (!leafletMapInstance.current) {
      // Tsiame town center coordinates
      const map = L.map(leafletContainerRef.current, {
        center: [5.9525, 0.932],
        zoom: 15,
        zoomControl: true,
        attributionControl: false
      });

      // CartoDB Voyager Tile layer for clean cartographic aesthetic
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        maxZoom: 19
      }).addTo(map);

      const markersGroup = L.layerGroup().addTo(map);
      markersGroupRef.current = markersGroup;
      leafletMapInstance.current = map;

      // Handle map resize on mobile orientation changes
      setTimeout(() => {
        map.invalidateSize();
      }, 200);
    }

    // Refresh markers
    if (markersGroupRef.current) {
      markersGroupRef.current.clearLayers();

      filteredLandmarks.forEach((landmark) => {
        const getMarkerColor = (cat: LandmarkCategory) => {
          switch (cat) {
            case 'clan_house':
              return '#d97706'; // amber
            case 'sacred_grove':
              return '#059669'; // emerald
            case 'durbar_ground':
              return '#4f46e5'; // indigo
            case 'historical_landmark':
              return '#e11d48'; // rose
            case 'cultural_craft':
              return '#7c3aed'; // violet
            default:
              return '#d97706';
          }
        };

        const color = getMarkerColor(landmark.category);
        const customIcon = L.divIcon({
          className: 'custom-cultural-pin',
          html: `
            <div style="background-color: ${color}; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; box-shadow: 0 4px 14px rgba(0,0,0,0.35); border: 2.5px solid white; cursor: pointer; transition: transform 0.2s;" onmouseover="this.style.transform='scale(1.2)'" onmouseout="this.style.transform='scale(1)'">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
            </div>
          `,
          iconSize: [36, 36],
          iconAnchor: [18, 36],
          popupAnchor: [0, -36]
        });

        const marker = L.marker([landmark.latitude, landmark.longitude], {
          icon: customIcon,
          title: landmark.name
        });

        marker.on('click', () => {
          setSelectedLandmark(landmark);
        });

        if (markersGroupRef.current) {
          marker.addTo(markersGroupRef.current);
        }
      });
    }
  }, [mapMode, filteredLandmarks]);

  const getCategoryIcon = (category: LandmarkCategory) => {
    switch (category) {
      case 'clan_house':
        return Home;
      case 'sacred_grove':
        return Trees;
      case 'durbar_ground':
        return Crown;
      case 'historical_landmark':
        return Landmark;
      case 'cultural_craft':
        return Sparkles;
      default:
        return MapPin;
    }
  };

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
    <div id="tsiame-cultural-map-view" className="space-y-3 sm:space-y-4">
      {/* Cultural Map Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-linear-to-r from-amber-700 via-amber-600 to-indigo-800 text-white p-4 sm:p-5 shadow-sm">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full backdrop-blur-xs">
                {isEwe ? '🏛️ Anyigbatata Kɔkɔe' : '🏛️ Interactive Heritage Geography'}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-500/30 text-emerald-100 font-semibold px-2 py-0.5 rounded-full border border-emerald-300/30">
                <Radio className="w-2.5 h-2.5 text-emerald-300 animate-pulse" />
                <span>{filteredLandmarks.length} Realtime Sites</span>
              </span>
            </div>
            <h1 className="text-lg sm:text-xl md:text-2xl font-extrabold font-display mt-1.5">
              {isEwe ? 'Tsiame Dekɔnu Anyigbatata' : 'Tsiame Cultural & Clan Map'}
            </h1>
            <p className="text-xs text-amber-100/90 mt-1 max-w-xl leading-relaxed">
              {isEwe
                ? 'Kpɔ tɔgbuiwo ƒe aƒe gãwo, ave kɔkɔewo, kple fiafe siwo le Tsiame nutome katã le ɣeyiɣi ŋutɔŋutɔ me.'
                : 'Explore historical clan ancestral seats, sacred biodiversity groves, royal stool chambers, and durbar amphitheaters in real time.'}
            </p>
          </div>

          {/* Action & View Mode Controls */}
          <div className="flex flex-wrap items-center gap-2 shrink-0 pt-1 md:pt-0">
            {/* Register Landmark Button */}
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="px-3.5 py-2 min-h-[44px] rounded-xl bg-white text-amber-900 font-bold text-xs shadow-md hover:bg-amber-50 transition cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4 text-amber-700" />
              <span>{isEwe ? 'Kpe Teƒe Ɖe Eŋu' : 'Register Landmark'}</span>
            </button>

            {/* Map Mode Selector */}
            <div className="p-1 rounded-xl bg-black/25 backdrop-blur-md border border-white/20 flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMapMode('vector')}
                className={`px-2.5 py-1.5 min-h-[38px] rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                  mapMode === 'vector'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>{isEwe ? 'Anyigbatata' : 'Stylized'}</span>
              </button>
              <button
                type="button"
                onClick={() => setMapMode('osm')}
                className={`px-2.5 py-1.5 min-h-[38px] rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                  mapMode === 'osm'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{isEwe ? 'Satellite' : 'Satellite / GIS'}</span>
              </button>
            </div>

            {/* View Mode Toggle (Map vs Grid) */}
            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'map' ? 'grid' : 'map')}
              className="p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/20 hover:bg-white/30 text-white transition cursor-pointer"
              title={viewMode === 'map' ? 'Switch to Grid View' : 'Switch to Map View'}
            >
              {viewMode === 'map' ? <BookOpen className="w-4 h-4" /> : <Navigation className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2.5">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="cultural-map-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isEwe
                ? 'Di fometɔwo ƒe aƒe, ave kɔkɔe, alo kɔnu teƒe aɖe...'
                : 'Search clan houses, sacred groves, durbar grounds, weavers...'
            }
            className="w-full pl-9.5 pr-9 py-2.5 text-xs bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-amber-500 min-h-[44px]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 min-h-[32px] min-w-[32px] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category Pills with smooth touch pan */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 touch-pan-x">
          {LANDMARK_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-2 min-h-[44px] rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  isActive
                    ? 'bg-amber-600 text-white shadow-xs font-bold'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <span>{isEwe ? cat.eweLabel : cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Map Stage */}
      {viewMode === 'map' ? (
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 shadow-sm min-h-[400px] sm:min-h-[480px]">
          {/* Tile-based Leaflet OpenStreetMap Mode */}
          {mapMode === 'osm' && (
            <div
              ref={leafletContainerRef}
              className="w-full h-[440px] sm:h-[520px] z-10"
              style={{ minHeight: '440px' }}
            />
          )}

          {/* Stylized Vector Cultural Map of Tsiame */}
          {mapMode === 'vector' && (
            <div className="relative w-full h-[440px] sm:h-[520px] bg-linear-to-b from-amber-50/80 via-emerald-50/50 to-sky-100/70 dark:from-slate-900 dark:via-slate-950 dark:to-indigo-950/90 overflow-hidden select-none p-3 sm:p-4">
              {/* Background Cartographic Vector Contours */}
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none opacity-40 dark:opacity-20"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Keta Lagoon Basin water contour */}
                <path
                  d="M0,380 C200,360 400,410 600,370 C800,340 900,390 1200,380 L1200,600 L0,600 Z"
                  fill="#38bdf8"
                  opacity="0.4"
                />
                <text x="35%" y="94%" fill="#0284c7" fontSize="12" fontWeight="bold" letterSpacing="3">
                  ~ KETA LAGOON BASIN & LAKESIDE (TƆGBO) ~
                </text>

                {/* Primary Traditional Footpaths */}
                <path d="M 50% 0 L 50% 100%" stroke="#d97706" strokeWidth="2.5" strokeDasharray="6,6" opacity="0.4" />
                <path d="M 0 45% L 100% 45%" stroke="#d97706" strokeWidth="2" strokeDasharray="4,4" opacity="0.3" />
                <path d="M 20% 20% Q 50% 45% 80% 80%" stroke="#10b981" strokeWidth="2" strokeDasharray="3,3" opacity="0.3" />

                {/* Shaded sacred forest canopy zone */}
                <ellipse cx="25%" cy="65%" rx="100" ry="60" fill="#10b981" opacity="0.16" />
                <text x="18%" y="68%" fill="#047857" fontSize="9" fontWeight="bold">
                  AVE KƆKƆE CANOPY
                </text>

                {/* Durbar ground oval */}
                <ellipse cx="48%" cy="46%" rx="80" ry="50" fill="#f59e0b" opacity="0.14" />
                <text x="42%" y="48%" fill="#b45309" fontSize="9" fontWeight="bold">
                  ROYAL FIAFE
                </text>
              </svg>

              {/* Map Legend Overlay */}
              <div className="absolute top-3 left-3 z-20 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-2 rounded-xl border border-slate-200 dark:border-slate-800 shadow-md text-[10px] space-y-1 max-w-[170px] sm:max-w-[200px]">
                <span className="font-bold text-slate-900 dark:text-white block border-b border-slate-100 dark:border-slate-800 pb-0.5">
                  Tsiame Heritage Key
                </span>
                <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                  <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                  <span className="truncate">Clan Houses & Stool</span>
                </div>
                <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <span className="truncate">Sacred Groves & Shrines</span>
                </div>
                <div className="flex items-center gap-1.5 text-indigo-700 dark:text-indigo-400">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
                  <span className="truncate">Durbar & Arts Arenas</span>
                </div>
              </div>

              {/* Interactive Landmark Pins on Stylized Vector Canvas */}
              {filteredLandmarks.map((landmark) => {
                const Icon = getCategoryIcon(landmark.category);
                const isSelected = selectedLandmark?.id === landmark.id;

                return (
                  <motion.div
                    key={landmark.id}
                    className="absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer group"
                    style={{ left: `${landmark.mapX}%`, top: `${landmark.mapY}%` }}
                    whileHover={{ scale: 1.18, zIndex: 30 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setSelectedLandmark(landmark);
                    }}
                  >
                    {/* Pulsing beacon aura */}
                    <div
                      className={`absolute -inset-2 rounded-full opacity-40 animate-ping pointer-events-none ${
                        landmark.category === 'sacred_grove'
                          ? 'bg-emerald-500'
                          : landmark.category === 'clan_house'
                          ? 'bg-amber-500'
                          : landmark.category === 'durbar_ground'
                          ? 'bg-indigo-500'
                          : 'bg-violet-500'
                      }`}
                    />

                    {/* Pin Head (Min 44px touch area) */}
                    <div className="p-1 min-h-[44px] min-w-[44px] flex items-center justify-center">
                      <div
                        className={`relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full shadow-lg border-2 border-white dark:border-slate-900 transition ${
                          landmark.category === 'sacred_grove'
                            ? 'bg-emerald-600 text-white'
                            : landmark.category === 'clan_house'
                            ? 'bg-amber-600 text-white'
                            : landmark.category === 'durbar_ground'
                            ? 'bg-indigo-600 text-white'
                            : landmark.category === 'historical_landmark'
                            ? 'bg-rose-600 text-white'
                            : 'bg-violet-600 text-white'
                        } ${isSelected ? 'ring-4 ring-amber-400 scale-110' : ''}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>

                    {/* Hover Pin Tooltip Label */}
                    <div className="opacity-0 group-hover:opacity-100 transition duration-200 pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-1 whitespace-nowrap z-40 bg-slate-900/95 text-white px-2.5 py-1 rounded-lg text-[11px] font-bold shadow-xl border border-slate-700">
                      <div className="flex items-center gap-1">
                        <span>{landmark.name}</span>
                      </div>
                      <span className="text-[9px] text-amber-300 block font-normal">
                        {landmark.eweName}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Quick Floating Cards Slider at the bottom of the map */}
          <div className="absolute bottom-2.5 left-2.5 right-2.5 z-30 overflow-x-auto no-scrollbar flex gap-2 pb-1 touch-pan-x">
            {filteredLandmarks.map((landmark) => {
              const isSelected = selectedLandmark?.id === landmark.id;
              return (
                <div
                  key={landmark.id}
                  onClick={() => {
                    setSelectedLandmark(landmark);
                  }}
                  className={`shrink-0 w-60 sm:w-64 p-2 rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border shadow-lg cursor-pointer transition flex items-center gap-2.5 min-h-[44px] ${
                    isSelected
                      ? 'border-amber-500 ring-2 ring-amber-500/20'
                      : 'border-slate-200 dark:border-slate-800 hover:border-amber-500/50'
                  }`}
                >
                  <img
                    src={landmark.images[0]}
                    alt={landmark.name}
                    className="w-11 h-11 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {landmark.name}
                    </h4>
                    <p className="text-[10px] text-amber-600 dark:text-amber-400 truncate">
                      {landmark.eweName}
                    </p>
                    <span className="text-[9px] text-slate-400 truncate block mt-0.5">
                      {landmark.clanCustodians}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Grid Directory View of All Sites */
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {filteredLandmarks.map((landmark) => {
            const Icon = getCategoryIcon(landmark.category);
            return (
              <div
                key={landmark.id}
                onClick={() => {
                  setSelectedLandmark(landmark);
                }}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs hover:border-amber-500/50 transition cursor-pointer flex flex-col"
              >
                <div className="relative h-40 sm:h-44 w-full">
                  <img
                    src={landmark.images[0]}
                    alt={landmark.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute top-2.5 left-2.5">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border backdrop-blur-xs ${getCategoryBadgeColor(
                        landmark.category
                      )} bg-white/90 dark:bg-slate-900/90`}
                    >
                      <Icon className="w-3 h-3" />
                      <span>{landmark.category.replace('_', ' ').toUpperCase()}</span>
                    </span>
                  </div>
                  <div className="absolute bottom-2.5 left-3 right-3 text-white">
                    <h3 className="text-sm font-bold leading-snug">{landmark.name}</h3>
                    <p className="text-xs text-amber-300 font-serif italic">{landmark.eweName}</p>
                  </div>
                </div>

                <div className="p-3.5 sm:p-4 space-y-2 flex-1 flex flex-col justify-between">
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                    {landmark.description}
                  </p>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="truncate">{landmark.clanCustodians}</span>
                    <span className="text-amber-600 dark:text-amber-400 font-bold shrink-0 flex items-center gap-1">
                      View Landmark <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detailed Landmark Drawer (Mobile Bottom Sheet & Desktop Modal) */}
      <LandmarkDetailDrawer
        landmark={selectedLandmark}
        onClose={() => setSelectedLandmark(null)}
        onNavigateToPostComposer={onNavigateToPostComposer}
      />

      {/* Add New Heritage Landmark Modal */}
      <AddLandmarkModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={(newId) => {
          setIsAddModalOpen(false);
        }}
      />
    </div>
  );
};
