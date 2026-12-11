import React, { useState } from "react";
import { TravelPlan, TripStop } from "../types";
import { 
  Clock, DollarSign, Award, ChevronRight, Share2, Copy, Check, Info, 
  MapPin, Milestone, GraduationCap, Coffee, Camera, Compass, RefreshCw,
  Plus, Trash2
} from "lucide-react";
import { motion } from "motion/react";

const CITY_COORDINATES: Record<string, { lat: number; lng: number }> = {
  "adana": { lat: 37.00, lng: 35.32 },
  "adiyaman": { lat: 37.76, lng: 38.27 },
  "afyonkarahisar": { lat: 38.75, lng: 30.54 },
  "agri": { lat: 39.72, lng: 43.05 },
  "amasya": { lat: 40.65, lng: 35.83 },
  "ankara": { lat: 39.93, lng: 32.85 },
  "antalya": { lat: 36.89, lng: 30.70 },
  "artvin": { lat: 41.18, lng: 41.82 },
  "aydin": { lat: 37.84, lng: 27.84 },
  "balikesir": { lat: 39.64, lng: 27.88 },
  "bilecik": { lat: 40.14, lng: 29.97 },
  "bingol": { lat: 38.88, lng: 40.49 },
  "bitlis": { lat: 38.40, lng: 42.10 },
  "bolu": { lat: 40.73, lng: 31.60 },
  "burdur": { lat: 37.72, lng: 30.28 },
  "bursa": { lat: 40.18, lng: 29.06 },
  "canakkale": { lat: 40.15, lng: 26.41 },
  "cankiri": { lat: 40.60, lng: 33.61 },
  "corum": { lat: 40.54, lng: 34.95 },
  "denizli": { lat: 37.77, lng: 29.08 },
  "diyarbakir": { lat: 37.91, lng: 40.23 },
  "edirne": { lat: 41.67, lng: 26.55 },
  "elazig": { lat: 38.67, lng: 39.22 },
  "erzincan": { lat: 39.73, lng: 39.49 },
  "erzurum": { lat: 39.90, lng: 41.27 },
  "eskisehir": { lat: 39.77, lng: 30.52 },
  "gaziantep": { lat: 37.06, lng: 37.38 },
  "giresun": { lat: 40.91, lng: 38.38 },
  "gumushane": { lat: 40.45, lng: 39.48 },
  "hakkari": { lat: 37.57, lng: 43.73 },
  "hatay": { lat: 36.20, lng: 36.16 },
  "isparta": { lat: 37.76, lng: 30.55 },
  "mersin": { lat: 36.80, lng: 34.63 },
  "istanbul": { lat: 41.01, lng: 28.97 },
  "izmir": { lat: 38.42, lng: 27.14 },
  "kars": { lat: 40.60, lng: 43.09 },
  "kastamonu": { lat: 41.37, lng: 33.77 },
  "kayseri": { lat: 38.73, lng: 35.48 },
  "kirklareli": { lat: 41.73, lng: 27.22 },
  "kirsehir": { lat: 39.14, lng: 34.16 },
  "kocaeli": { lat: 40.76, lng: 29.91 },
  "konya": { lat: 37.87, lng: 32.48 },
  "kutahya": { lat: 39.42, lng: 29.98 },
  "malatya": { lat: 38.35, lng: 38.31 },
  "manisa": { lat: 38.61, lng: 27.42 },
  "kahramanmaras": { lat: 37.58, lng: 36.93 },
  "mardin": { lat: 37.31, lng: 40.73 },
  "mugla": { lat: 37.21, lng: 28.36 },
  "mus": { lat: 38.73, lng: 41.49 },
  "nevsehir": { lat: 38.62, lng: 34.71 },
  "nigde": { lat: 37.96, lng: 34.67 },
  "ordu": { lat: 40.98, lng: 37.87 },
  "rize": { lat: 41.02, lng: 40.51 },
  "sakarya": { lat: 40.75, lng: 30.38 },
  "samsun": { lat: 41.29, lng: 36.33 },
  "siirt": { lat: 37.92, lng: 41.94 },
  "sinop": { lat: 42.02, lng: 35.15 },
  "sivas": { lat: 39.74, lng: 37.01 },
  "tekirdag": { lat: 40.97, lng: 27.51 },
  "tokat": { lat: 40.31, lng: 36.55 },
  "trabzon": { lat: 41.00, lng: 39.71 },
  "tunceli": { lat: 39.10, lng: 39.54 },
  "sanliurfa": { lat: 37.15, lng: 38.79 },
  "usak": { lat: 38.68, lng: 29.40 },
  "van": { lat: 38.50, lng: 43.38 },
  "yozgat": { lat: 39.81, lng: 34.80 },
  "zonguldak": { lat: 41.45, lng: 31.79 },
  "aksaray": { lat: 38.36, lng: 34.02 },
  "bayburt": { lat: 40.25, lng: 40.22 },
  "karaman": { lat: 37.17, lng: 33.22 },
  "kirikkale": { lat: 39.84, lng: 33.51 },
  "batman": { lat: 37.88, lng: 41.12 },
  "sirnak": { lat: 37.51, lng: 42.45 },
  "bartin": { lat: 41.63, lng: 32.33 },
  "ardahan": { lat: 41.11, lng: 42.70 },
  "igdir": { lat: 39.91, lng: 44.04 },
  "yalova": { lat: 40.65, lng: 29.27 },
  "karabuk": { lat: 41.20, lng: 32.62 },
  "kilis": { lat: 36.71, lng: 37.11 },
  "osmaniye": { lat: 37.07, lng: 36.24 },
  "duzce": { lat: 40.84, lng: 31.16 }
};

interface ItineraryTimelineProps {
  plan: TravelPlan;
  activeStep: number | null;
  onSelectStep: (stepNumber: number) => void;
  isStudent: boolean;
  onRestart: () => void;
  onUpdateItinerary?: (newItinerary: TripStop[]) => void;
}

export function ItineraryTimeline({ 
  plan, 
  activeStep, 
  onSelectStep, 
  isStudent, 
  onRestart,
  onUpdateItinerary 
}: ItineraryTimelineProps) {
  const [copied, setCopied] = useState(false);

  // Add stop states
  const [showAddForm, setShowAddForm] = useState(false);
  const [newPlaceName, setNewPlaceName] = useState("");
  const [newPlaceCategory, setNewPlaceCategory] = useState("Tarih");
  const [newPlaceDesc, setNewPlaceDesc] = useState("");
  const [newPlaceDuration, setNewPlaceDuration] = useState("1.5 Saat");
  const [newPlaceCost, setNewPlaceCost] = useState("Ücretsiz");
  const [newPlaceTime, setNewPlaceTime] = useState("13:00 - 14:30");
  const [newPlaceTransit, setNewPlaceTransit] = useState("Yürüyüş");

  const planAny = plan as any;
  const itinerary = planAny.itinerary || [];
  const summary_text = planAny.summary_text || "";
  const whatsapp_message = planAny.whatsapp_message || "";

  const copyToClipboard = () => {
    if (!whatsapp_message) return;
    navigator.clipboard.writeText(whatsapp_message);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getCategoryTheme = (category: string) => {
    const term = category.toLowerCase();
    if (term.includes("tarih") || term.includes("müze")) {
      return {
        bg: "bg-orange-50 text-orange-700 border-orange-200",
        icon: <Milestone className="w-3.5 h-3.5" />,
        dotBg: "bg-orange-500",
        borderActive: "border-orange-500",
      };
    }
    if (term.includes("doğa") || term.includes("park")) {
      return {
        bg: "bg-green-50 text-green-700 border-green-200",
        icon: <Compass className="w-3.5 h-3.5" />,
        dotBg: "bg-green-500",
        borderActive: "border-green-500",
      };
    }
    if (term.includes("gastro") || term.includes("lezzet") || term.includes("yem")) {
      return {
        bg: "bg-amber-50 text-amber-700 border-amber-200",
        icon: <Coffee className="w-3.5 h-3.5" />,
        dotBg: "bg-amber-500",
        borderActive: "border-amber-500",
      };
    }
    if (term.includes("gece") || term.includes("eğlence")) {
      return {
        bg: "bg-indigo-50 text-indigo-700 border-indigo-200",
        icon: <Compass className="w-3.5 h-3.5" />,
        dotBg: "bg-indigo-500",
        borderActive: "border-indigo-500",
      };
    }
    if (term.includes("sanat") || term.includes("kültür")) {
      return {
        bg: "bg-blue-50 text-blue-700 border-blue-200",
        icon: <Camera className="w-3.5 h-3.5" />,
        dotBg: "bg-blue-500",
        borderActive: "border-blue-500",
      };
    }
    return {
      bg: "bg-purple-50 text-purple-700 border-purple-200",
      icon: <Info className="w-3.5 h-3.5" />,
      dotBg: "bg-purple-500",
      borderActive: "border-purple-500",
    };
  };

  const handleAddStop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaceName) return;

    // Resolve coordinates relative to last stop or selected city
    const lastStop = itinerary[itinerary.length - 1];
    let baseLat = 41.0082;
    let baseLng = 28.9784;

    if (lastStop) {
      baseLat = lastStop.latitude;
      baseLng = lastStop.longitude;
    } else if (plan?.city_name) {
      const normalizedCity = plan.city_name.toLowerCase()
        .replace(/ı/g, 'i')
        .replace(/ğ/g, 'g')
        .replace(/ü/g, 'u')
        .replace(/ş/g, 's')
        .replace(/ö/g, 'o')
        .replace(/ç/g, 'c');
      if (CITY_COORDINATES[normalizedCity]) {
        baseLat = CITY_COORDINATES[normalizedCity].lat;
        baseLng = CITY_COORDINATES[normalizedCity].lng;
      }
    }

    const offsetLat = baseLat + (Math.random() - 0.5) * 0.015;
    const offsetLng = baseLng + (Math.random() - 0.5) * 0.015;

    const newStop: TripStop = {
      step: itinerary.length + 1,
      name: newPlaceName,
      category: newPlaceCategory,
      description: newPlaceDesc || `${newPlaceName} bölgesinde hoş bir gezi ve keşif aktivitesi.`,
      duration: newPlaceDuration,
      cost: newPlaceCost,
      best_time: newPlaceTime,
      transportation_to_next: "",
      vibe: "Otantik",
      latitude: offsetLat,
      longitude: offsetLng,
      transit_lines: newPlaceTransit
    };

    const newItinerary = [...itinerary, newStop];
    onUpdateItinerary && onUpdateItinerary(newItinerary);

    // Reset Form fields safely
    setNewPlaceName("");
    setNewPlaceDesc("");
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      {/* City header card in beautiful consistent deep purple OS vibe */}
      <div className="bg-white border border-slate-200 text-slate-800 rounded-3xl p-6 relative overflow-hidden shadow-sm">
        {/* Glowing backdrop elements */}
        <div className="absolute top-0 right-0 w-36 h-36 bg-purple-100/30 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-100/30 rounded-full blur-xl pointer-events-none" />
        
        <div className="relative z-10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex px-2.5 py-1 rounded-md bg-gradient-to-r from-blue-600 to-purple-600 text-[10px] font-bold tracking-widest uppercase text-white">
              {plan.city_name} ROTALARI
            </span>
            <button
              onClick={onRestart}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer text-slate-600 shadow-xs animate-fade-in"
            >
              <RefreshCw className="w-3.5 h-3.5 text-purple-600" />
              Yeni Plan
            </button>
          </div>
          
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 uppercase">{plan.city_name} Gezi Planı</h2>
          <p className="text-slate-600 text-xs leading-relaxed font-semibold">
            {summary_text}
          </p>

          {isStudent && (
            <div className="bg-purple-50/70 border border-purple-100 px-3 py-2 rounded-xl flex items-center gap-2 text-[11px] text-purple-700 mt-2">
              <GraduationCap className="w-4 h-4 text-purple-600 shrink-0" />
              <span>Öğrenci kışlağı dostu indirimli, bedava ve tasarruflu güzergahlar aktiftir!</span>
            </div>
          )}
        </div>
      </div>

      {/* Main vertical stops timeline (Dark tone) */}
      <div className="relative pl-6 space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-4 before:w-0.5 before:bg-slate-200">
        {itinerary.map((stop: TripStop, index: number) => {
          const isActive = activeStep === stop.step;
          const theme = getCategoryTheme(stop.category);

          return (
            <motion.div
              layoutId={`stop-card-${stop.step}`}
              key={stop.step}
              onClick={() => onSelectStep(stop.step)}
              className={`group relative bg-white border rounded-2xl p-4 sm:p-5 transition-all text-left cursor-pointer ${isActive ? `ring-2 ring-purple-500 border-transparent shadow-md bg-white` : 'border-slate-200 hover:border-purple-300 hover:shadow-xs'}`}
            >
              {/* Vertical timeline connector dot */}
              <div 
                className={`absolute -left-[20px] top-[18px] w-[11px] h-[11px] rounded-full ring-4 ring-slate-50 border transition-all ${isActive ? 'bg-purple-600 border-white scale-125' : 'bg-slate-200 border-slate-300'}`} 
              />

              {/* Card content schema */}
              <div className="space-y-3">
                {/* Upper tags row */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-slate-100 border border-slate-200 text-slate-705 font-extrabold font-mono text-[11px]">
                      {stop.step}
                    </span>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold rounded-md border ${theme.bg}`}>
                      {theme.icon}
                      {stop.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-purple-600" />
                    <span>{stop.best_time}</span>
                  </div>
                </div>

                {/* Stop title + deletion action */}
                <div className="flex justify-between items-start gap-4">
                  <h3 className="font-extrabold text-slate-800 text-base leading-tight group-hover:text-purple-600 transition-colors">
                    {stop.name}
                  </h3>

                  {onUpdateItinerary && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        const nextItinerary = itinerary
                          .filter((s: TripStop) => s.step !== stop.step)
                          .map((s: TripStop, sIdx: number) => ({ ...s, step: sIdx + 1 }));
                        onUpdateItinerary(nextItinerary);
                      }}
                      className="p-1 rounded-md text-rose-400 border border-rose-950/60 bg-rose-950/20 hover:bg-rose-900/40 hover:text-white transition-all shrink-0 cursor-pointer"
                      title="Sil"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Stop description text */}
                <p className="text-xs text-slate-600 leading-relaxed font-normal">
                  {stop.description}
                </p>

                {/* Info parameters row */}
                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="inline-flex items-center text-[10px] font-bold text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2 py-0.5">
                    Hava: {stop.vibe}
                  </span>
                  <span className="inline-flex items-center text-[10px] font-bold text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2 py-0.5">
                    Süre: {stop.duration}
                  </span>
                  <span className="inline-flex items-center text-[10px] font-bold text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2 py-0.5">
                    Maliyet: {stop.cost}
                  </span>

                  {/* Student Specific Badge */}
                  {(isStudent || stop.cost.toLowerCase().includes("ücretsiz") || stop.cost.toLowerCase().includes("bütçe") || stop.description.toLowerCase().includes("öğrenci")) && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-purple-700 bg-purple-50 border border-purple-200 rounded-lg px-2 py-0.5">
                      <GraduationCap className="w-3.5 h-3.5 text-purple-600" />
                      Yolcu Dostu
                    </span>
                  )}
                </div>

                {/* Transportation Line Route specifics */}
                {stop.transit_lines && (
                  <div className="flex items-center gap-2 text-[10px] font-bold text-purple-700 bg-purple-50/50 px-2.5 py-1.5 rounded-xl border border-purple-100 leading-tight">
                    <span className="font-extrabold uppercase tracking-wider text-[8px] bg-indigo-600 text-white px-1.5 py-0.5 rounded shrink-0">
                      HAT HATLARI
                    </span>
                    <span className="text-slate-600">{stop.transit_lines}</span>
                  </div>
                )}

                {/* Transportation transit stops */}
                {stop.transit_stops && stop.transit_stops.length > 0 && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2 text-left">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                      <Milestone className="w-3.5 h-3.5 text-purple-600" />
                      <span>Ulaşım Durakları:</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {stop.transit_stops.map((st, sIdx) => (
                        <div key={sIdx} className="flex items-center gap-1.5">
                          <span className="inline-flex px-2 py-0.5 text-[9px] font-extrabold bg-white border border-slate-200 text-slate-700 rounded-lg shadow-xs">
                            📍 {st}
                          </span>
                          {sIdx < (stop.transit_stops?.length || 0) - 1 && (
                            <span className="text-purple-600 text-xs font-bold">➔</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Transition footer instruction */}
                {stop.transportation_to_next && (
                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-start gap-2 text-[11px] text-purple-700 bg-purple-50/50 p-2.5 rounded-xl border border-purple-100/60">
                    <span className="font-extrabold uppercase tracking-wider text-[9px] bg-gradient-to-r from-blue-600 to-purple-600 text-white px-1.5 py-0.5 rounded shrink-0 border border-purple-200/50">
                      ULAŞIM TARİFİ
                    </span>
                    <span className="font-medium text-slate-600">
                      {stop.transportation_to_next}
                    </span>
                  </div>
                )}

                {/* Alternative dining restaurants recommendations */}
                {stop.alternative_restaurants && stop.alternative_restaurants.length > 0 && (
                  <div className="bg-amber-50/40 border border-amber-200/60 rounded-xl p-3 space-y-2 text-left">
                    <div className="flex items-center gap-1.5">
                      <Coffee className="w-3.5 h-3.5 text-amber-600" />
                      <span className="text-xs font-extrabold text-slate-700">Sizin İçin Alternatif Öneriler:</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] text-slate-650 font-bold">
                      {stop.alternative_restaurants.map((rest, rIdx) => (
                        <div key={rIdx} className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-2 hover:border-amber-400 transition-colors">
                          <span className="text-amber-500 font-bold">★</span>
                          <span>{rest}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Interactive additions form at bottom */}
      {onUpdateItinerary && (
        <div className="pt-2">
          {!showAddForm ? (
            <button
              onClick={() => setShowAddForm(true)}
              className="w-full py-3.5 border border-dashed border-slate-200 bg-white hover:bg-slate-50 hover:border-purple-500 rounded-2xl text-xs font-bold text-slate-600 uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs animate-fade-in"
            >
              <Plus className="w-4.5 h-4.5 text-purple-600" />
              Yeni Keşif Noktası / Durak Ekle
            </button>
          ) : (
            <form onSubmit={handleAddStop} className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-150 pb-3">
                <span className="text-xs font-extrabold text-purple-700 uppercase tracking-widest flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-purple-600" />
                  YENİ DURAK EKLE
                </span>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="text-xs font-extrabold text-rose-500 hover:text-rose-600 cursor-pointer"
                >
                  Vazgeç
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1">Durak / Yer Adı *</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Galata Kulesi, Yerebatan Sarnıcı..."
                    value={newPlaceName}
                    onChange={(e) => setNewPlaceName(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 outline-none font-semibold focus:border-purple-500 transition-all font-bold"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1">Kategori</label>
                  <select
                    value={newPlaceCategory}
                    onChange={(e) => setNewPlaceCategory(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 outline-none font-semibold focus:border-purple-500 transition-all"
                  >
                    {["Tarih", "Doğa", "Gastronomi", "Gece Hayatı", "Sanat/Kültür", "Alışveriş"].map(cat => (
                      <option key={cat} value={cat} className="bg-white">{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1">En İyi Ziyaret Saati</label>
                  <input
                    type="text"
                    placeholder="Örn: 14:00 - 15:30"
                    value={newPlaceTime}
                    onChange={(e) => setNewPlaceTime(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 outline-none font-semibold focus:border-purple-500 transition-all"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1">Yaklaşık Maliyet</label>
                  <input
                    type="text"
                    placeholder="Örn: Ücretsiz, 120 ₺"
                    value={newPlaceCost}
                    onChange={(e) => setNewPlaceCost(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 outline-none font-semibold focus:border-purple-500 transition-all"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1">Kalınacak Süre</label>
                  <input
                    type="text"
                    placeholder="Örn: 1.5 Saat"
                    value={newPlaceDuration}
                    onChange={(e) => setNewPlaceDuration(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 outline-none font-semibold focus:border-purple-500 transition-all"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1">Ulaşım Sorumlusu / Hat Bilgisi</label>
                  <input
                    type="text"
                    placeholder="Örn: T1 Tramvayı ile..."
                    value={newPlaceTransit}
                    onChange={(e) => setNewPlaceTransit(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 outline-none font-semibold focus:border-purple-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 block mb-1">Durağın İlginç Açıklaması</label>
                <textarea
                  placeholder="Burada ne yapılır? Tarih kokusu nedir?"
                  value={newPlaceDesc}
                  onChange={(e) => setNewPlaceDesc(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 outline-none min-h-[70px] font-medium"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl text-white text-xs font-extrabold uppercase tracking-widest shadow-md transition-all cursor-pointer active:scale-[0.98]"
              >
                Mekanı Rotaya Ekle
              </button>
            </form>
          )}
        </div>
      )}

      {/* WhatsApp Message Share Block */}
      {whatsapp_message && (
        <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-pulse" />
              <h4 className="text-xs font-extrabold text-slate-705">WhatsApp Hazır Rota</h4>
            </div>
            
            <button
              onClick={copyToClipboard}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer transition-all ${copied ? 'bg-purple-600 text-white' : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'}`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-white" />
                  Kopyalandı!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-purple-600" />
                  Metni Kopyala
                </>
              )}
            </button>
          </div>

          <p className="text-[10px] text-slate-500 leading-normal font-medium">
            Aşağıdaki bol emojili, yıldız işaretli (* kalın) metin, WhatsApp sohbetlerinize doğrudan yapıştırılıp arkadaşlarınızla paylaşılmaya hazırdır.
          </p>

          <div className="bg-slate-50 font-mono text-[10.5px] text-slate-600 p-4 rounded-xl max-h-36 overflow-y-auto whitespace-pre-wrap select-all leading-relaxed border border-slate-200">
            {whatsapp_message}
          </div>
        </div>
      )}
    </div>
  );
}
