import { useState, useEffect } from "react";
import { TravelPlan, TravelPreferences, ChatMessage, TripStop } from "./types";
import { TravelQuiz } from "./components/TravelQuiz";
import { SimulatedMap } from "./components/SimulatedMap";
import { ItineraryTimeline } from "./components/ItineraryTimeline";
import { ConversationalChat } from "./components/ConversationalChat";
import { 
  Compass, Map, MessageSquare, Sparkles, GraduationCap, Clock, 
  MapPin, AlertCircle, Info, ChevronRight, Share2 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [preferences, setPreferences] = useState<TravelPreferences | null>(null);
  const [currentPlan, setCurrentPlan] = useState<TravelPlan | null>(null);
  const [activeStep, setActiveStep] = useState<number | null>(null);
  
  // Conversational history logs
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Mobile layout state views: 'chat' | 'itinerary' | 'map'
  const [mobileTab, setMobileTab] = useState<'chat' | 'itinerary' | 'map'>('chat');

  // Selected route option identifier (1, 2, or 3)
  const [selectedRouteId, setSelectedRouteId] = useState<number>(1);

  // Welcome user context on mount
  useEffect(() => {
    // Initial friendly greeting explanation from GezginAsistan
    const welcomeMsg: ChatMessage = {
      id: "welcome-system",
      role: "model",
      text: "Merhaba! Ben GezginAsistan 🚀\n\nSizin için lojistik olarak sıralı, bütçenize uygun ve keyifli bir gezi rotası planlamak için hazırım.\n\nLütfen sol paneldeki adımları takip ederek tercihlerinizi belirtin veya doğrudan sohbet çubuğundan ne istediğinizi yazarak başlayalım!",
      timestamp: new Date()
    };
    setChatMessages([welcomeMsg]);
  }, []);

  // Handler to post preference payloads to Node server
  const generatePlan = async (prefs: TravelPreferences, customMessage?: string) => {
    setIsLoading(true);
    setErrorText(null);
    setPreferences(prefs);

    // Build chat log history to forward context to Gemini
    const apiHistory = chatMessages
      .filter(m => m.id !== "welcome-system")
      .map(m => ({
        role: m.role,
        text: m.text
      }));

    try {
      const response = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city_name: prefs.city_name,
          profile: prefs.profile,
          days_count: prefs.days_count,
          budget: prefs.budget,
          transit_modes: prefs.transit_modes,
          food_category: prefs.food_category,
          interests: prefs.interests,
          tempo: prefs.tempo,
          companion: prefs.companion,
          accommodation: prefs.accommodation,
          chat_history: apiHistory,
          message: customMessage || `Bana harika bir ${prefs.city_name} planı oluştur.`
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Sunucu planı oluşturamadı.");
      }

      const generatedPlan: TravelPlan = await response.json();
      setCurrentPlan(generatedPlan);
      
      const activeId = generatedPlan.selected_route_id || 1;
      setSelectedRouteId(activeId);
      
      const activeOpt = generatedPlan.route_options?.find(opt => opt.option_id === activeId) || (generatedPlan.route_options && generatedPlan.route_options[0]);
      const targetItinerary = activeOpt?.itinerary || generatedPlan.itinerary || [];

      // Auto-focus on the first stop of the journey
      if (targetItinerary && targetItinerary.length > 0) {
        setActiveStep(1);
      }

      // Add Model planning response to chat
      let botMessageText = "";
      if (generatedPlan.assistant_chat_response) {
        botMessageText = generatedPlan.assistant_chat_response;
      } else {
        botMessageText = `Harika! ${prefs.city_name} için seyahat rotalarını başarıyla çıkardım. Sizin için tam 3 farklı seyahat rotası seçeneği hazırladım! 🗺️\n\n**Seçenek 1:** ${generatedPlan.route_options?.[0]?.option_name || 'En popüler noktalar'}\n**Seçenek 2:** ${generatedPlan.route_options?.[1]?.option_name || 'Kültür ve lezzet odaklı konsept'}\n**Seçenek 3:** ${generatedPlan.route_options?.[2]?.option_name || 'Alternatif kaçışlar'}\n\n**Özet:** ${generatedPlan.summary_text || (activeOpt && activeOpt.summary_text)}\n\nDetaylı duraklar, alternatif restoranlar ve hat numaralarını içeren interaktif güzergahları sağdaki panelden inceleyip seçebilirsiniz!`;
      }
      
      const newBotMessage: ChatMessage = {
        id: `bot-response-${Date.now()}`,
        role: "model",
        text: botMessageText,
        timestamp: new Date(),
        plan: generatedPlan
      };

      setChatMessages(prev => [...prev, newBotMessage]);
      setMobileTab('itinerary'); // Auto slide to itinerary panel on mobile!

    } catch (err: any) {
      console.error("Hata:", err);
      // Fallback graceful toast layout
      setErrorText(err.message || "Bağlantı hatası oluştu. Lütfen secrets anahtarlarınızı kontrol edin.");
    } finally {
      setIsLoading(false);
    }
  };

  // Chat message submission handler
  const handleSendChatMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    // Add user message to state logs
    const userMsg: ChatMessage = {
      id: `user-msg-${Date.now()}`,
      role: "user",
      text,
      timestamp: new Date()
    };
    setChatMessages(prev => [...prev, userMsg]);

    // If preferences are already configured, we can update the existing plan!
    if (preferences) {
      generatePlan(preferences, text);
    } else {
      // Intelligently parse text to find if any of the 81 Turkish cities is mentioned
      const cities = [
        "Adana", "Adıyaman", "Afyonkarahisar", "Ağrı", "Amasya", "Ankara", "Antalya", "Artvin", "Aydın", "Balıkesir",
        "Bilecik", "Bingöl", "Bitlis", "Bolu", "Burdur", "Bursa", "Çanakkale", "Çankırı", "Çorum", "Denizli",
        "Diyarbakır", "Edirne", "Elazığ", "Erzincan", "Erzurum", "Eskişehir", "Gaziantep", "Giresun", "Gümüşhane", "Hakkari",
        "Hatay", "Isparta", "Mersin", "İstanbul", "İzmir", "Kars", "Kastamonu", "Kayseri", "Kırklareli", "Kırşehir",
        "Kocaeli", "Konya", "Kütahya", "Malatya", "Manisa", "Kahramanmaraş", "Mardin", "Muğla", "Muş", "Nevşehir",
        "Niğde", "Ordu", "Rize", "Sakarya", "Samsun", "Siirt", "Sinop", "Sivas", "Tekirdağ", "Tokat",
        "Trabzon", "Tunceli", "Şanlıurfa", "Uşak", "Van", "Yozgat", "Zonguldak", "Aksaray", "Bayburt", "Karaman",
        "Kırıkkale", "Batman", "Şırnak", "Bartın", "Ardahan", "Iğdır", "Yalova", "Karabük", "Kilis", "Osmaniye", "Düzce"
      ];
      
      const normalizedText = text.toLowerCase()
        .replace(/ı/g, 'i')
        .replace(/ğ/g, 'g')
        .replace(/ü/g, 'u')
        .replace(/ş/g, 's')
        .replace(/ö/g, 'o')
        .replace(/ç/g, 'c');

      let detectedCity = "İstanbul"; // default fallback placeholder
      for (const city of cities) {
        const normalizedCity = city.toLowerCase()
          .replace(/ı/g, 'i')
          .replace(/ğ/g, 'g')
          .replace(/ü/g, 'u')
          .replace(/ş/g, 's')
          .replace(/ö/g, 'o')
          .replace(/ç/g, 'c');
          
        if (normalizedText.includes(normalizedCity)) {
          detectedCity = city;
          break;
        }
      }

      // If quiz is not completed yet, define standard preferences for whatever city is requested
      const temporaryPreferences: TravelPreferences = {
        city_name: detectedCity,
        profile: { name: "Gezgin", age: 24, occupation: "Öğrenci", gender: "Belirtmek İstemiyorum" },
        days_count: 3,
        budget: "Düşük/Sırt Çantalı",
        transit_modes: ["Toplu Taşıma"],
        food_category: "Geleneksel Türk Lezzetleri",
        interests: ["Tarih", "Gastronomi"],
        tempo: "Normal",
        companion: "Yalnız"
      };
      setPreferences(temporaryPreferences);
      generatePlan(temporaryPreferences, `Kullanıcı direkt olarak şunu talep etti: "${text}". Tercih ettiği şehri kendin belirle ve plan oluştur.`);
    }
  };

  const activeRouteOption = currentPlan?.route_options?.find(
    opt => opt.option_id === selectedRouteId
  ) || (currentPlan?.route_options && currentPlan.route_options[0]);

  const selectedRoutePlan: TravelPlan | null = currentPlan ? {
    ...currentPlan,
    summary_text: activeRouteOption?.summary_text || currentPlan.summary_text,
    itinerary: activeRouteOption?.itinerary || currentPlan.itinerary || [],
    whatsapp_message: activeRouteOption?.whatsapp_message || currentPlan.whatsapp_message
  } : null;

  const isStudent = preferences?.profile.occupation === "Öğrenci";

  const handleRestartQuiz = () => {
    setPreferences(null);
    setCurrentPlan(null);
    setActiveStep(null);
    setErrorText(null);
    setMobileTab('chat');
  };

  const handleUpdateItinerary = (newItinerary: TripStop[]) => {
    if (!currentPlan) return;
    const updatedOptions = (currentPlan.route_options || []).map(opt => {
      if (opt.option_id === selectedRouteId) {
        return {
          ...opt,
          itinerary: newItinerary
        };
      }
      return opt;
    });

    setCurrentPlan({
      ...currentPlan,
      route_options: updatedOptions,
      itinerary: newItinerary
    });

    if (newItinerary.length > 0) {
      if (activeStep === null || activeStep > newItinerary.length) {
        setActiveStep(1);
      }
    } else {
      setActiveStep(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-purple-500/10 selection:text-purple-900">
      
      {/* Top clean corporate decoration header bar */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-slate-200 z-30 px-6 py-4 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-600 shadow-sm relative overflow-hidden">
            <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-extrabold text-sm sm:text-base tracking-wider uppercase text-slate-900">GezginAsistan</h1>
              <span className="text-[9px] bg-purple-50 text-purple-600 border border-purple-200 font-black px-2 py-0.5 rounded uppercase tracking-widest">
                YAPAY ZEKA
              </span>
            </div>
            <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">AI Seyahat Planlama Modülü</p>
          </div>
        </div>

        {/* Current status markers */}
        <div className="hidden sm:flex items-center gap-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-pulse" />
            <span>Gemini Flash Engine</span>
          </div>
          <span className="text-slate-200">|</span>
          <div className="flex items-center gap-1">
            <span className="text-purple-600 font-bold">TR</span>
            <span className="text-slate-200">/</span>
            <span>EN</span>
          </div>
        </div>
      </header>

      {/* Main Container Workspace Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
        
        {/* Banner Alert for empty API keys */}
        {errorText && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-rose-50 border border-rose-200 text-rose-800 p-5 rounded-2xl flex items-start gap-4 shadow-sm"
          >
            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-bold text-sm text-rose-950">Asistan Servis Bağlantı Sorunu</h4>
              <p className="text-xs text-rose-700 mt-1 leading-relaxed">
                Yapay zeka asistanının çalışması için **GEMINI_API_KEY** gereklidir. Lütfen uygulamanın sağ üst köşesindeki **Settings &gt; Secrets** menüsünden API anahtarınızı eklediğinizden emin olun.
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => setErrorText(null)}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-4 py-2 rounded-lg cursor-pointer transition-colors"
                >
                  Anladım
                </button>
                <button
                  onClick={() => generatePlan(preferences || {
                    city_name: "İstanbul",
                    profile: { age: 24, occupation: "Öğrenci", gender: "Belirtmek İstemiyorum" },
                    budget: "Düşük/Sırt Çantalı",
                    transit: "Toplu Taşıma",
                    interests: ["Tarih"],
                    tempo: "Normal",
                    companion: "Yalnız"
                  })}
                  className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-705 font-bold text-xs px-4 py-2 rounded-lg cursor-pointer transition-colors"
                >
                  Yeniden Dene
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Desktop Split Columns Panels Pattern */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start flex-1 min-h-[600px]">
          
          {/* LEFT SECTION (Width: 5/12 columns): Quiz wizard OR Chat Dialog logs */}
          <section className="lg:col-span-5 h-full flex flex-col gap-6">
            {!preferences ? (
              <TravelQuiz
                onComplete={(prefs) => generatePlan(prefs)}
                isLoading={isLoading}
              />
            ) : (
              <div className="flex flex-col gap-5">
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex justify-between items-center animate-fade-in">
                  <div>
                    <h3 className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Mevcut Gezgin Tercihleri</h3>
                    <p className="text-base font-bold text-slate-900 mt-0.5">{preferences.city_name}</p>
                    <div className="flex gap-1.5 mt-1">
                      <span className="text-[9px] bg-purple-50 text-purple-600 border border-purple-200 font-bold px-2.5 py-0.5 rounded">
                        {preferences.profile.occupation}
                      </span>
                      <span className="text-[9px] bg-blue-50 text-blue-600 font-bold px-2.5 py-0.5 rounded border border-blue-200">
                        {preferences.budget}
                      </span>
                    </div>
                  </div>
                  
                  <button
                    onClick={handleRestartQuiz}
                    className="text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 px-4 py-2.5 rounded-xl cursor-pointer transition-colors uppercase tracking-wider shadow-sm"
                  >
                    Yenile
                  </button>
                </div>

                <ConversationalChat
                  messages={chatMessages}
                  onSendMessage={handleSendChatMessage}
                  isLoading={isLoading}
                  preferences={preferences}
                />
              </div>
            )}
          </section>

          {/* RIGHT SECTION (Width: 7/12 columns): Visual Map and Interactive Stops Timeline details */}
          <section className="lg:col-span-7 h-full flex flex-col gap-6">
            
            {/* Dynamic Route Options Selector Component */}
            {currentPlan && currentPlan.route_options && (
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4.5 h-4.5 text-purple-500" />
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Lütfen Bir Rota Seçin ({currentPlan.route_options.length} Alternatif)</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {currentPlan.route_options.map((opt) => {
                    const isActive = opt.option_id === selectedRouteId;
                    return (
                      <button
                        key={opt.option_id}
                        type="button"
                        onClick={() => {
                          setSelectedRouteId(opt.option_id);
                          if (opt.itinerary && opt.itinerary.length > 0) {
                            setActiveStep(1);
                          }
                        }}
                        className={`p-3 rounded-xl border-2 text-left cursor-pointer transition-all relative ${isActive ? 'border-purple-500 bg-purple-50/70' : 'border-slate-200 bg-slate-50 hover:bg-slate-100'}`}
                      >
                        <span className={`block font-extrabold text-[10px] uppercase tracking-wider ${isActive ? 'text-purple-600' : 'text-slate-500'}`}>
                          ROTA {opt.option_id}
                        </span>
                        <span className="block font-bold text-[11px] text-slate-900 mt-0.5 truncate">{opt.option_name}</span>
                        <span className="block text-[9px] text-slate-500 mt-1">{opt.itinerary?.length || 0} Durak Noktası</span>
                        
                        {isActive && (
                          <span className="absolute top-2 right-2 flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Desktop concurrent layout */}
            <div className="hidden lg:flex flex-col gap-6">
              
              <SimulatedMap
                itinerary={selectedRoutePlan?.itinerary || []}
                activeStep={activeStep}
                onSelectStep={setActiveStep}
                transitMode={preferences?.transit_modes?.[0] || "Toplu Taşıma"}
              />

              {selectedRoutePlan ? (
                <ItineraryTimeline
                  plan={selectedRoutePlan}
                  activeStep={activeStep}
                  onSelectStep={setActiveStep}
                  isStudent={isStudent}
                  onRestart={handleRestartQuiz}
                  onUpdateItinerary={handleUpdateItinerary}
                />
              ) : (
                <div className="flex flex-col items-center justify-center p-8 bg-white border border-slate-200 rounded-3xl text-center text-slate-500 shadow-sm">
                  <div className="p-3.5 bg-indigo-50 text-indigo-600 rounded-2xl mb-3 animate-bounce">
                    <Compass className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-sm text-slate-900">Seyahat Güzergahı Boş</h4>
                  <p className="text-xs text-slate-500 max-w-xs mt-1.5 leading-relaxed">
                    Sol kısımdaki anket sorularını tamamlayıp veya mesaj atarak rotanızı oluşturduğunuzda, adım adım günlük konum detayları ve alternatif restoranlar burada sıralanacaktır.
                  </p>
                </div>
              )}
            </div>

            {/* Mobile Adaptive Tabs view for easier touch layout */}
            <div className="flex lg:hidden flex-col gap-4">
              {selectedRoutePlan && (
                <div className="flex border border-slate-200 bg-slate-100 p-1 rounded-2xl">
                  <button
                    onClick={() => setMobileTab('chat')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${mobileTab === 'chat' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    Asistan Sohbeti
                  </button>
                  <button
                    onClick={() => setMobileTab('itinerary')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${mobileTab === 'itinerary' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    Güzergah Planı ({selectedRoutePlan.itinerary.length})
                  </button>
                  <button
                    onClick={() => setMobileTab('map')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${mobileTab === 'map' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    Mekan Haritası
                  </button>
                </div>
              )}

              <AnimatePresence mode="wait">
                {mobileTab === 'chat' && (
                  <motion.div
                    key="mob-chat"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {/* Fallback to view chat even if no preferences are processed */}
                    {preferences ? (
                       <ConversationalChat
                         messages={chatMessages}
                         onSendMessage={handleSendChatMessage}
                         isLoading={isLoading}
                         preferences={preferences}
                       />
                    ) : (
                      <div className="text-center py-6">
                        <p className="text-xs text-slate-400">Tercih anketi sol panelden devam ediyor.</p>
                      </div>
                    )}
                  </motion.div>
                )}

                {mobileTab === 'itinerary' && selectedRoutePlan && (
                  <motion.div
                    key="mob-plan"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <ItineraryTimeline
                      plan={selectedRoutePlan}
                      activeStep={activeStep}
                      onSelectStep={setActiveStep}
                      isStudent={isStudent}
                      onRestart={handleRestartQuiz}
                      onUpdateItinerary={handleUpdateItinerary}
                    />
                  </motion.div>
                )}

                {mobileTab === 'map' && selectedRoutePlan && (
                  <motion.div
                    key="mob-map"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <SimulatedMap
                      itinerary={selectedRoutePlan.itinerary}
                      activeStep={activeStep}
                      onSelectStep={setActiveStep}
                      transitMode={preferences?.transit || "Toplu Taşıma"}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {!selectedRoutePlan && (
                <div className="flex flex-col items-center justify-center p-12 bg-white border border-slate-200 rounded-2xl text-center text-slate-500 h-96 shadow-sm">
                  <div className="p-4 bg-purple-50 text-purple-600 rounded-2xl mb-4 animate-pulse">
                    <Compass className="w-8 h-8" />
                  </div>
                  <h3 className="font-bold text-sm text-slate-900">Gezi Haritası Boş</h3>
                  <p className="text-xs text-slate-500 max-w-sm mt-1.5 leading-relaxed">
                    Yukarıdaki anket sorularını tamamlayıp rotayı oluşturduğunuzda güzergah listelenecek.
                  </p>
                </div>
              )}
            </div>

          </section>

        </div>
      </main>

      {/* Warm humanized footer reference marker */}
      <footer className="bg-slate-100 border-t border-slate-200 py-6 px-8 text-center text-xs text-slate-500 font-medium">
        <p className="text-slate-500">© 2026 GezginAsistan - Yapay Zeka Seyahat Planlayıcısı. Google AI Studio kapsamında geliştirilmiştir.</p>
        <p className="text-[10px] text-slate-400 mt-1">Sultanahmet, Kadıköy, Alsancak, Tunalı Hilmi, Kaleiçi ve dahası.</p>
      </footer>
    </div>
  );
}
