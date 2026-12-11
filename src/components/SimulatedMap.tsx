import React, { useRef, useState, useEffect } from "react";
import { TripStop } from "../types";
import { 
  MapPin, Navigation, Clock, ZoomIn, ZoomOut, Compass, Info, Map as MapIcon
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SimulatedMapProps {
  itinerary: TripStop[];
  activeStep: number | null;
  onSelectStep: (stepNumber: number) => void;
  transitMode: string;
}

// Comprehensive set of anchor cities plotted geographically to provide a rich Turkey map experience
const ANCHOR_CITIES = [
  { name: "İstanbul", lat: 41.0082, lng: 28.9784, region: "Marmara" },
  { name: "Edirne", lat: 41.6764, lng: 26.5556, region: "Marmara" },
  { name: "Tekirdağ", lat: 40.9780, lng: 27.5110, region: "Marmara" },
  { name: "Kocaeli", lat: 40.7654, lng: 29.9408, region: "Marmara" },
  { name: "Bursa", lat: 40.1885, lng: 29.0610, region: "Marmara" },
  { name: "Çanakkale", lat: 40.1553, lng: 26.4142, region: "Marmara" },
  { name: "Balıkesir", lat: 39.6484, lng: 27.8826, region: "Marmara" },
  { name: "İzmir", lat: 38.4192, lng: 27.1287, region: "Ege" },
  { name: "Manisa", lat: 38.6191, lng: 27.4289, region: "Ege" },
  { name: "Aydın", lat: 37.8444, lng: 27.8458, region: "Ege" },
  { name: "Muğla", lat: 37.2153, lng: 28.3636, region: "Ege" },
  { name: "Denizli", lat: 37.7760, lng: 29.0864, region: "Ege" },
  { name: "Kütahya", lat: 39.4168, lng: 29.9856, region: "Ege" },
  { name: "Afyon", lat: 38.7569, lng: 30.5387, region: "Ege" },
  { name: "Antalya", lat: 36.8848, lng: 30.7040, region: "Akdeniz" },
  { name: "Isparta", lat: 37.7648, lng: 30.5566, region: "Akdeniz" },
  { name: "Adana", lat: 37.0000, lng: 35.3213, region: "Akdeniz" },
  { name: "Mersin", lat: 36.8000, lng: 34.6333, region: "Akdeniz" },
  { name: "Hatay", lat: 36.2000, lng: 36.1600, region: "Akdeniz" },
  { name: "Osmaniye", lat: 37.0742, lng: 36.2467, region: "Akdeniz" },
  { name: "Maraş", lat: 37.5746, lng: 36.9371, region: "Akdeniz" },
  { name: "Ankara", lat: 39.9334, lng: 32.8597, region: "İç Anadolu" },
  { name: "Eskişehir", lat: 39.7767, lng: 30.5206, region: "İç Anadolu" },
  { name: "Konya", lat: 37.8714, lng: 32.4847, region: "İç Anadolu" },
  { name: "Kayseri", lat: 38.7312, lng: 35.4787, region: "İç Anadolu" },
  { name: "Sivas", lat: 39.7505, lng: 37.0150, region: "İç Anadolu" },
  { name: "Nevşehir", lat: 38.6244, lng: 34.7144, region: "İç Anadolu" },
  { name: "Aksaray", lat: 38.3687, lng: 34.0370, region: "İç Anadolu" },
  { name: "Yozgat", lat: 39.8181, lng: 34.8147, region: "İç Anadolu" },
  { name: "Zonguldak", lat: 41.4564, lng: 31.7987, region: "Karadeniz" },
  { name: "Bolu", lat: 40.7350, lng: 31.6080, region: "Karadeniz" },
  { name: "Kastamonu", lat: 41.3887, lng: 33.7827, region: "Karadeniz" },
  { name: "Sinop", lat: 42.0268, lng: 35.1622, region: "Karadeniz" },
  { name: "Samsun", lat: 41.2928, lng: 36.3313, region: "Karadeniz" },
  { name: "Ordu", lat: 40.9839, lng: 37.8764, region: "Karadeniz" },
  { name: "Trabzon", lat: 41.0027, lng: 39.7168, region: "Karadeniz" },
  { name: "Rize", lat: 41.0201, lng: 40.5234, region: "Karadeniz" },
  { name: "Artvin", lat: 41.1828, lng: 41.8183, region: "Karadeniz" },
  { name: "Gümüşhane", lat: 40.4386, lng: 39.4861, region: "Karadeniz" },
  { name: "Tokat", lat: 40.3160, lng: 36.5500, region: "Karadeniz" },
  { name: "Erzurum", lat: 39.9000, lng: 41.2700, region: "Doğu Anadolu" },
  { name: "Erzincan", lat: 39.7392, lng: 39.4903, region: "Doğu Anadolu" },
  { name: "Kars", lat: 40.6167, lng: 43.1000, region: "Doğu Anadolu" },
  { name: "Ağrı", lat: 39.7225, lng: 43.0503, region: "Doğu Anadolu" },
  { name: "Van", lat: 38.5012, lng: 43.3730, region: "Doğu Anadolu" },
  { name: "Hakkari", lat: 37.5833, lng: 43.7333, region: "Doğu Anadolu" },
  { name: "Muş", lat: 38.7432, lng: 41.5064, region: "Doğu Anadolu" },
  { name: "Elazığ", lat: 38.6810, lng: 39.2230, region: "Doğu Anadolu" },
  { name: "Malatya", lat: 38.3552, lng: 38.3095, region: "Doğu Anadolu" },
  { name: "Gaziantep", lat: 37.0662, lng: 37.3833, region: "Güneydoğu Anadolu" },
  { name: "Diyarbakır", lat: 37.9144, lng: 40.2306, region: "Güneydoğu Anadolu" },
  { name: "Şanlıurfa", lat: 37.1591, lng: 38.7969, region: "Güneydoğu Anadolu" },
  { name: "Mardin", lat: 37.3212, lng: 40.7245, region: "Güneydoğu Anadolu" },
  { name: "Batman", lat: 37.8874, lng: 41.1301, region: "Güneydoğu Anadolu" },
  { name: "Siirt", lat: 37.9333, lng: 41.9500, region: "Güneydoğu Anadolu" },
  { name: "Şırnak", lat: 37.5164, lng: 42.4611, region: "Güneydoğu Anadolu" }
];

export function SimulatedMap({ itinerary = [], activeStep, onSelectStep, transitMode }: SimulatedMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1.0);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  const hasStops = itinerary && itinerary.length > 0;
  const activeStop = hasStops && activeStep !== null && itinerary[activeStep - 1] ? itinerary[activeStep - 1] : null;

  // Coordinate projections: Translate Turkey's degrees into SVG coordinate space
  // Longitude range: 25.5°E to 45.0°E
  // Latitude range: 35.5°N to 42.5°N
  // Width: 840, Height: 440 with margins
  const getTurkeyCoords = (lat: number, lng: number) => {
    const width = 840;
    const height = 440;
    
    const minLng = 25.5;
    const maxLng = 45.0;
    const minLat = 35.5;
    const maxLat = 42.5;

    // Direct ratios
    const xNorm = (lng - minLng) / (maxLng - minLng);
    const yNorm = (lat - minLat) / (maxLat - minLat);

    const x = 50 + xNorm * (width - 100);
    const y = height - (40 + yNorm * (height - 80));

    return { x: Math.round(x), y: Math.round(y) };
  };

  // Center on active stop or center of Turkey
  useEffect(() => {
    if (activeStop) {
      // Zoom in on focal stops slightly
      setZoomLevel(1.4);
      // Center coordinates offset
      const coords = getTurkeyCoords(activeStop.latitude, activeStop.longitude);
      const viewportCenterX = 420;
      const viewportCenterY = 220;
      // Offset so coords aligns with viewportCenter
      setDragOffset({
        x: (viewportCenterX - coords.x) * 0.4,
        y: (viewportCenterY - coords.y) * 0.4
      });
    } else {
      setZoomLevel(1.0);
      setDragOffset({ x: 0, y: 0 });
    }
  }, [activeStep, hasStops]);

  // Construct coordinates joins for journey routing path
  let pathD = "";
  if (hasStops) {
    itinerary.forEach((stop, idx) => {
      const { x, y } = getTurkeyCoords(stop.latitude, stop.longitude);
      if (idx === 0) {
        pathD = `M ${x} ${y}`;
      } else {
        pathD += ` L ${x} ${y}`;
      }
    });
  }

  // Handle Drag / Pan events on Map Area
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - dragOffset.x, y: e.clientY - dragOffset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setDragOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 0.25, 2.8));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 0.25, 0.85));
  const handleReset = () => {
    setZoomLevel(1.0);
    setDragOffset({ x: 0, y: 0 });
  };

  // Identify central coordinate for lakes and mountain tags
  const tuzGoluCoords = getTurkeyCoords(38.75, 33.30);
  const vanGoluCoords = getTurkeyCoords(38.65, 42.90);
  const torosDağlarıCoords = getTurkeyCoords(37.05, 32.50);
  const kuzeyDaglarCoords = getTurkeyCoords(40.50, 36.50);

  return (
    <div className="flex flex-col h-full min-h-[420px] bg-[#0E1528] border border-slate-750 rounded-3xl overflow-hidden shadow-2xl relative font-sans text-white">
      
      {/* Map Header with Physical Legend */}
      <div className="flex flex-col md:flex-row md:items-center justify-between px-5 py-4 border-b border-slate-800 bg-[#12192E] gap-3 z-10">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-emerald-950/50 text-emerald-400 rounded-xl border border-emerald-900/40">
            <MapIcon className="w-4.5 h-4.5 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-black text-white uppercase tracking-wider flex items-center gap-1.5 font-mono">
              Türkiye Fiziki Haritası
            </h3>
            <p className="text-[10px] text-slate-400 font-bold">
              Yükselti & Doğa Temelli İnteraktif Güzergah Gösterimi
            </p>
          </div>
        </div>

        {/* Elevation color legends */}
        <div className="flex flex-wrap items-center gap-2 px-3 py-1.5 bg-[#0A0D1D] border border-slate-800 rounded-xl select-none text-[9px] font-bold text-slate-300">
          <span className="text-slate-400 uppercase tracking-widest text-[8px]">YÜKSELTİ:</span>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-emerald-650 inline-block border border-emerald-550" />
            <span>0-500m (Kıyı)</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-yellow-600 inline-block border border-yellow-500" />
            <span>500-1500m (Plato)</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-[#6A3D1E] inline-block border border-[#8B4F2A]" />
            <span>1500m+ (Dağlık)</span>
          </div>
        </div>
      </div>

      {/* Main Map Interactive Canvas Canvas */}
      <div 
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        className={`relative flex-grow min-h-[380px] bg-[#0A0D1A] overflow-hidden select-none cursor-grab active:cursor-grabbing`}
      >
        <svg
          viewBox="0 0 840 440"
          className="w-full h-full object-cover select-none pointer-events-none transition-transform duration-75"
          style={{
            transform: `scale(${zoomLevel}) translate(${dragOffset.x}px, ${dragOffset.y}px)`,
            transformOrigin: "center center",
          }}
        >
          {/* Gradients definition for beautiful physical altitude backgrounds representing Anatolia */}
          <defs>
            {/* Horizontal elevation gradient: Green (West) -> Gold (Center) -> Brown (Mountainous East) */}
            <linearGradient id="turkeyPhysicalGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              {/* Aegean / West coast: lush greens */}
              <stop offset="0%" stopColor="#1E5230" />
              <stop offset="8%" stopColor="#2A6C3E" />
              <stop offset="16%" stopColor="#377A42" />
              
              {/* Western Transition to Central Anatolia Plateaus: light golds and orange-sands */}
              <stop offset="28%" stopColor="#6C6931" />
              <stop offset="38%" stopColor="#AA9E39" />
              <stop offset="50%" stopColor="#9C792B" />
              
              {/* Eastern mountains block: high elevation browns and rust-ochers */}
              <stop offset="65%" stopColor="#7B562F" />
              <stop offset="80%" stopColor="#6A3D1E" />
              <stop offset="90%" stopColor="#512E1B" />
              <stop offset="100%" stopColor="#3B2011" />
            </linearGradient>

            {/* Sea textures */}
            <radialGradient id="seaDeep" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0B1B36" />
              <stop offset="100%" stopColor="#040914" />
            </radialGradient>
          </defs>

          {/* Canvas Background Grid */}
          <rect width="100%" height="100%" fill="url(#seaDeep)" />

          {/* Surrounding Oceans visual names */}
          <g className="opacity-45 select-none pointer-events-none">
            {/* Karadeniz (Black Sea) */}
            <text x="420" y="55" fill="#38BDF8" className="text-[12px] font-black tracking-[0.4em] uppercase italic text-center font-sans">
              KARADENİZ
            </text>
            {/* Ege Denizi (Aegean Sea) */}
            <text x="75" y="240" fill="#38BDF8" className="text-[10px] font-black tracking-[0.3em] uppercase italic rotate-[-75deg] font-sans">
              EGE DENİZİ
            </text>
            {/* Akdeniz (Mediterranean Sea) */}
            <text x="320" y="415" fill="#38BDF8" className="text-[12px] font-black tracking-[0.4em] uppercase italic font-sans">
              AKDENİZ
            </text>
            {/* Marmara Denizi */}
            <text x="145" y="115" fill="#38BDF8" className="text-[8px] font-black tracking-widest uppercase italic font-sans">
              Marmara Denizi
            </text>
          </g>

          {/* Turkey Landmass visual representation */}
          {/* We produce an elegant stylized polygon representing the outline coastline of Turkey */}
          <g className="shadow-lg">
            <polygon
              points="
                45,180 50,140 100,123 115,100 135,108 152,94 158,110 
                180,105 210,118 245,115 260,125 305,105 345,112 375,115 
                410,135 440,115 470,122 510,128 545,130 580,112 605,110 
                632,108 670,120 705,125 745,132 795,145 810,175 805,220 
                815,260 790,300 782,340 735,325 690,320 635,325 585,340 
                555,355 520,380 475,372 455,345 440,360 415,365 385,335 
                378,348 355,350 348,332 305,335 258,358 205,362 188,340 
                165,348 112,352 92,340 70,320 65,275 82,240 68,225
              "
              fill="url(#turkeyPhysicalGradient)"
              stroke="#2e583c"
              strokeWidth="2"
              className="opacity-95"
            />
          </g>

          {/* Geological Elements Overlay: Tuz Gölü (Salt Lake) */}
          <ellipse
            cx={tuzGoluCoords.x}
            cy={tuzGoluCoords.y}
            rx="20"
            ry="11"
            fill="#EAECEE"
            stroke="#BDC3C7"
            strokeWidth="1.2"
            className="opacity-90"
            title="Tuz Gölü"
          />
          <text
            x={tuzGoluCoords.x}
            y={tuzGoluCoords.y + 3}
            fill="#3F51B5"
            className="text-[7.5px] font-bold text-center opacity-65 font-sans italic"
            textAnchor="middle"
          >
            Tuz Gölü
          </text>

          {/* Geological Elements Overlay: Van Gölü (Lake Van) */}
          <polygon
            points={`
              ${vanGoluCoords.x - 12},${vanGoluCoords.y + 4} 
              ${vanGoluCoords.x - 3},${vanGoluCoords.y - 12} 
              ${vanGoluCoords.x + 16},${vanGoluCoords.y - 10} 
              ${vanGoluCoords.x + 18},${vanGoluCoords.y + 12} 
              ${vanGoluCoords.x + 4},${vanGoluCoords.y + 16}
            `}
            fill="#0E7490"
            stroke="#0891B2"
            strokeWidth="1.5"
            className="opacity-90"
            title="Van Gölü"
          />
          <text
            x={vanGoluCoords.x + 3}
            y={vanGoluCoords.y + 2}
            fill="#E0F7FA"
            className="text-[7.5px] font-black text-center font-sans tracking-wide"
            textAnchor="middle"
            style={{ textShadow: "1px 1px 1px rgba(0,0,0,0.6)" }}
          >
            Van Gölü
          </text>

          {/* Mountain chain indicators */}
          {/* Toros Dağları */}
          <path
            d={`M ${torosDağlarıCoords.x - 80} ${torosDağlarıCoords.y + 40} Q ${torosDağlarıCoords.x} ${torosDağlarıCoords.y} ${torosDağlarıCoords.x + 120} ${torosDağlarıCoords.y + 25}`}
            fill="none"
            stroke="#5C3818"
            strokeWidth="3.5"
            strokeDasharray="4 6"
            className="opacity-55"
          />
          <text
            x={torosDağlarıCoords.x}
            y={torosDağlarıCoords.y - 8}
            fill="#FFE0B2"
            className="text-[8px] font-black uppercase tracking-widest font-sans italic opacity-60"
            textAnchor="middle"
            style={{ textShadow: "1px 1px 1px rgba(0,0,0,0.8)" }}
          >
            🏔️ Toros Dağları
          </text>

          {/* Kuzey Anadolu Dağları */}
          <path
            d={`M ${kuzeyDaglarCoords.x - 110} ${kuzeyDaglarCoords.y - 50} Q ${kuzeyDaglarCoords.x} ${kuzeyDaglarCoords.y - 40} ${kuzeyDaglarCoords.x + 140} ${kuzeyDaglarCoords.y - 55}`}
            fill="none"
            stroke="#5C4D38"
            strokeWidth="3"
            strokeDasharray="4 5"
            className="opacity-55"
          />
          <text
            x={kuzeyDaglarCoords.x + 10}
            y={kuzeyDaglarCoords.y - 55}
            fill="#FFE0B2"
            className="text-[7.5px] font-black uppercase tracking-widest font-sans italic opacity-60"
            textAnchor="middle"
            style={{ textShadow: "1px 1px 1px rgba(0,0,0,0.8)" }}
          >
            🏔️ Kuzey Anadolu Dağları
          </text>

          {/* Base Cities names labeled directly on the map */}
          <g className="opacity-80">
            {ANCHOR_CITIES.map((city) => {
              const { x, y } = getTurkeyCoords(city.lat, city.lng);
              const isStopCity = hasStops && itinerary.some(s => s.name.toLowerCase().includes(city.name.toLowerCase()));
              
              return (
                <g key={city.name} className="select-none">
                  {/* Small point indicator */}
                  <circle 
                    cx={x} 
                    cy={y} 
                    r={isStopCity ? "3" : "1.8"} 
                    fill={isStopCity ? "#F97316" : "#E2E8F0"} 
                    className={isStopCity ? "animate-pulse" : ""}
                  />
                  {/* City Name Text with protective black drop shadow */}
                  <text
                    x={x}
                    y={y - 5}
                    textAnchor="middle"
                    fill={isStopCity ? "#FF8F00" : "#E2E8F0"}
                    className={`${isStopCity ? "font-black text-[9px]" : "font-extrabold text-[7.5px]"} font-sans`}
                    style={{ 
                      textShadow: "1px 1px 2px rgba(0, 0, 0, 0.95), 0px 0px 3px rgba(0, 0, 0, 0.8)",
                      letterSpacing: "0.02em"
                    }}
                  >
                    {city.name}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Dynamic route path joining the itinerary stops (if itinerary exists) */}
          {hasStops && itinerary.length >= 2 && (
            <g>
              {/* Thick blurred purple journey trail */}
              <path
                d={pathD}
                fill="none"
                stroke="#FF6B00"
                strokeWidth="7.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="opacity-30"
              />
              {/* Solid high-visibility travel line */}
              <path
                d={pathD}
                fill="none"
                stroke="#FF8F00"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Dynamic running dashes animation */}
              <path
                d={pathD}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3.2"
                strokeDasharray="8 12"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="opacity-80"
              >
                <animate
                  attributeName="stroke-dashoffset"
                  values="200;0"
                  dur="12s"
                  repeatCount="indefinite"
                />
              </path>
            </g>
          )}

          {/* Large numbered pins representing the exact Itinerary stop coordinates */}
          {hasStops && itinerary.map((stop) => {
            const { x, y } = getTurkeyCoords(stop.latitude, stop.longitude);
            const isActive = activeStep === stop.step;

            return (
              <g 
                key={stop.step}
                onClick={() => onSelectStep(stop.step)}
                className="pointer-events-auto cursor-pointer"
              >
                {/* Ping ring for active stop location */}
                {isActive && (
                  <g>
                    <circle 
                      cx={x} 
                      cy={y} 
                      r="22" 
                      fill="none" 
                      stroke="#EF4444" 
                      strokeWidth="2" 
                      className="opacity-50 animate-ping"
                      style={{ transformOrigin: `${x}px ${y}px` }}
                    />
                    <circle 
                      cx={x} 
                      cy={y} 
                      r="12" 
                      fill="#EF4444" 
                      className="opacity-25" 
                    />
                  </g>
                )}

                {/* Base Marker circle pin */}
                <circle
                  cx={x}
                  cy={y}
                  r={isActive ? "10" : "7.5"}
                  fill={isActive ? "#EF4444" : "#1E293B"}
                  stroke={isActive ? "#FFFFFF" : "#F97316"}
                  strokeWidth="1.8"
                  className="transition-all duration-300"
                />

                {/* Text index */}
                <text
                  x={x}
                  y={y + 3}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  className="font-mono text-[8px] font-black select-none pointer-events-none"
                >
                  {stop.step}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating Turkey Physics Compass rose details */}
        <div className="absolute top-4 left-4 bg-[#111827]/90 backdrop-blur-md border border-slate-750 p-2.5 rounded-2xl flex items-center gap-2 select-none shadow-lg pointer-events-auto">
          <Compass className="w-4 h-4 text-orange-400 animate-spin-slow" />
          <div className="text-left">
            <span className="text-[8.5px] text-slate-450 uppercase block font-black leading-none tracking-widest font-mono">FİZİKİ MOD</span>
            <span className="text-[10px] text-slate-100 font-bold font-sans">Aktif Doğa / Bölge Matrisi</span>
          </div>
        </div>

        {/* Dynamic Zoom & Pan Controller elements */}
        <div className="absolute bottom-4 right-4 flex flex-col gap-1.5 z-10 pointer-events-auto">
          <button
            type="button"
            onClick={handleZoomIn}
            className="w-8 h-8 rounded-xl bg-slate-900/95 hover:bg-slate-800 border border-slate-700 text-white flex items-center justify-center pointer-events-auto cursor-pointer transition-colors active:scale-95 shadow-lg select-none"
            title="Yakınlaştır"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            className="w-8 h-8 rounded-xl bg-slate-900/95 hover:bg-slate-800 border border-slate-700 text-white flex items-center justify-center pointer-events-auto cursor-pointer transition-colors active:scale-95 shadow-lg select-none"
            title="Uzaklaştır"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="w-8, h-8 px-1.5 py-1 text-[8.5px] font-black rounded-lg bg-orange-650 hover:bg-orange-500 border border-orange-550 text-white flex items-center justify-center transition-colors shadow-lg cursor-pointer"
            title="Sıfırla"
          >
            SIFIRLA
          </button>
        </div>

        {/* Stop Info Window Overlay at bottom (renders overlay on top of active physical map view) */}
        <AnimatePresence mode="wait">
          {activeStop && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              className="absolute bottom-4 left-4 right-16 bg-slate-900/95 backdrop-blur-md border border-slate-750 rounded-3xl p-4 shadow-2xl z-20 flex flex-col gap-3 pointer-events-auto text-left"
            >
              <div className="flex flex-col gap-3 text-left">
                <div className="flex flex-col">
                  {/* Category labels and tags */}
                  <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-orange-500/20 border border-orange-500/40 text-orange-400 text-[10px] font-black shadow-xs">
                      {activeStop.step}
                    </span>
                    <span className="text-[9px] font-black text-orange-400 uppercase tracking-widest font-mono">
                      {activeStop.category}
                    </span>
                    <span className="px-2 py-0.5 text-[8.5px] font-bold rounded-full bg-slate-800 border border-slate-700 text-slate-300 uppercase">
                      {activeStop.vibe}
                    </span>
                    <span className="px-2 py-0.5 text-[8.5px] font-bold rounded-full bg-indigo-950/40 border border-indigo-900/30 text-indigo-300">
                      ⏱ {activeStop.duration}
                    </span>
                    <span className="px-2 py-0.5 text-[8.5px] font-bold rounded-full bg-orange-950/40 text-orange-350 border border-orange-900/30 flex items-center gap-0.5">
                      <Clock className="w-2.5 h-2.5" />
                      {activeStop.best_time}
                    </span>
                  </div>

                  <h4 className="text-sm sm:text-base font-black text-white leading-tight mb-1">
                    {activeStop.name}
                  </h4>
                  <p className="text-xs text-slate-300 leading-normal font-medium">
                    {activeStop.description}
                  </p>
                </div>

                {/* Actions Bar Details */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-800">
                  <div className="flex items-center gap-1 text-[10px] font-bold text-orange-400 bg-orange-950/20 border border-orange-900/30 px-2 py-0.5 rounded-lg">
                    <MapPin className="w-3 h-3 text-orange-400" />
                    <span>{activeStep}. Durak Noktası</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {activeStop.transit_stops && activeStop.transit_stops.length > 0 && (
                      <div className="hidden sm:flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1 text-[9px] font-bold text-slate-300">
                        <span className="bg-orange-600 text-white px-1.5 py-0.5 rounded text-[8px] tracking-wider shrink-0 uppercase font-black">ROTAYOL</span>
                        <span className="truncate max-w-[200px] text-slate-300 font-bold font-mono">
                          {activeStop.transit_stops.join(" ➔ ")}
                        </span>
                      </div>
                    )}
                    
                    <button
                      type="button"
                      onClick={() => {
                        const nextIndex = (activeStop.step % itinerary.length) + 1;
                        onSelectStep(nextIndex);
                      }}
                      className="text-[9px] sm:text-[10px] font-black text-white bg-orange-600 hover:bg-orange-500 rounded-xl px-3.5 py-1.5 transition-all cursor-pointer shadow-sm flex items-center gap-1.5 active:scale-[0.98]"
                    >
                      <span>Sıradaki Durak</span>
                      <Navigation className="w-2.5 h-2.5 rotate-45" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Transit Stops Info Bar for Mobile */}
              {activeStop.transit_stops && activeStop.transit_stops.length > 0 && (
                <div className="flex sm:hidden items-center gap-1.5 bg-slate-850 border border-slate-800 rounded-xl p-2.5 text-[8.5px] font-bold text-slate-300 select-none">
                  <span className="bg-orange-650 text-white px-1.5 py-0.5 rounded text-[7px] tracking-wider shrink-0 uppercase font-black">ROTAYOL</span>
                  <span className="truncate text-slate-400 font-bold leading-tight font-mono">
                    {activeStop.transit_stops.join(" ➔ ")}
                  </span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Physical map footer reference with coordinates tracking */}
      <div className="px-5 py-3 border-t border-slate-800 bg-[#111727] flex justify-between items-center text-[10px] text-slate-400 font-mono">
        <span className="flex items-center gap-1 font-bold">
          <MapPin className="w-3 h-3 text-orange-500 animate-pulse" />
          Offline Türkiye Vektör Fiziki Harita Sistemi Aktif
        </span>
        <span className="truncate max-w-[220px]">
          {activeStop?.latitude ? `Lat: ${activeStop.latitude.toFixed(4)} | Lng: ${activeStop.longitude.toFixed(4)}` : `Başlangıç Konumu: 38.9637°N, 35.2433°E`}
        </span>
      </div>
    </div>
  );
}
