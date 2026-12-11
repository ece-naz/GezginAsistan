import React, { useState, useEffect } from "react";
import { TravelPreferences, UserProfile } from "../types";
import { 
  MapPin, User, DollarSign, Settings2, Compass, GraduationCap, 
  Users, Footprints, Bus, Car, ChevronRight, ChevronLeft, Sparkles, AlertCircle, Search,
  Maximize2, Minimize2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { APIProvider, Map, Marker, useMap } from "@vis.gl/react-google-maps";

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  "";

// Subcomponent to dynamically pan and zoom Google Map inside TravelQuiz when city selection changes
function QuizMapController({ center }: { center: { lat: number; lng: number } }) {
  const map = useMap();

  useEffect(() => {
    if (map && center) {
      map.panTo(center);
      map.setZoom(8);
    }
  }, [map, center]);

  return null;
}

interface TravelQuizProps {
  onComplete: (preferences: TravelPreferences) => void;
  isLoading: boolean;
  step?: number;
  onStepChange?: (step: number) => void;
  selectedCity?: string;
  onSelectedCityChange?: (city: string) => void;
}

const POPULAR_MAP_CITIES = [
  { id: "istanbul", name: "İstanbul", x: 95, y: 55, region: "Marmara" },
  { id: "canakkale", name: "Çanakkale", x: 42, y: 70, region: "Marmara" },
  { id: "bursa", name: "Bursa", x: 112, y: 78, region: "Marmara" },
  { id: "izmir", name: "İzmir", x: 38, y: 125, region: "Ege" },
  { id: "mugla", name: "Muğla", x: 65, y: 170, region: "Ege" },
  { id: "antalya", name: "Antalya", x: 155, y: 180, region: "Akdeniz" },
  { id: "ankara", name: "Ankara", x: 235, y: 92, region: "İç Anadolu" },
  { id: "konya", name: "Konya", x: 220, y: 155, region: "İç Anadolu" },
  { id: "nevsehir", name: "Nevşehir", x: 300, y: 130, region: "İç Anadolu" },
  { id: "gaziantep", name: "Gaziantep", x: 410, y: 175, region: "Güneydoğu" },
  { id: "mardin", name: "Mardin", x: 480, y: 170, region: "Güneydoğu" },
  { id: "trabzon", name: "Trabzon", x: 420, y: 60, region: "Karadeniz" },
  { id: "rize", name: "Rize", x: 455, y: 58, region: "Karadeniz" },
  { id: "erzurum", name: "Erzurum", x: 480, y: 95, region: "Doğu Anadolu" },
  { id: "van", name: "Van", x: 525, y: 135, region: "Doğu Anadolu" },
];

const TURKEY_PROVINCES = [
  { name: "Adana", code: "01", region: "Akdeniz", lat: 37.00, lng: 35.32 },
  { name: "Adıyaman", code: "02", region: "Güneydoğu Anadolu", lat: 37.76, lng: 38.27 },
  { name: "Afyonkarahisar", code: "03", region: "Ege", lat: 38.75, lng: 30.54 },
  { name: "Ağrı", code: "04", region: "Doğu Anadolu", lat: 39.72, lng: 43.05 },
  { name: "Amasya", code: "05", region: "Karadeniz", lat: 40.65, lng: 35.83 },
  { name: "Ankara", code: "06", region: "İç Anadolu", lat: 39.93, lng: 32.85 },
  { name: "Antalya", code: "07", region: "Akdeniz", lat: 36.89, lng: 30.70 },
  { name: "Artvin", code: "08", region: "Karadeniz", lat: 41.18, lng: 41.82 },
  { name: "Aydın", code: "09", region: "Ege", lat: 37.84, lng: 27.84 },
  { name: "Balıkesir", code: "10", region: "Marmara", lat: 39.64, lng: 27.88 },
  { name: "Bilecik", code: "11", region: "Marmara", lat: 40.14, lng: 29.97 },
  { name: "Bingöl", code: "12", region: "Doğu Anadolu", lat: 38.88, lng: 40.49 },
  { name: "Bitlis", code: "13", region: "Doğu Anadolu", lat: 38.40, lng: 42.10 },
  { name: "Bolu", code: "14", region: "Karadeniz", lat: 40.73, lng: 31.60 },
  { name: "Burdur", code: "15", region: "Akdeniz", lat: 37.72, lng: 30.28 },
  { name: "Bursa", code: "16", region: "Marmara", lat: 40.18, lng: 29.06 },
  { name: "Çanakkale", code: "17", region: "Marmara", lat: 40.15, lng: 26.41 },
  { name: "Çankırı", code: "18", region: "İç Anadolu", lat: 40.60, lng: 33.61 },
  { name: "Çorum", code: "19", region: "Karadeniz", lat: 40.54, lng: 34.95 },
  { name: "Denizli", code: "20", region: "Ege", lat: 37.77, lng: 29.08 },
  { name: "Diyarbakır", code: "21", region: "Güneydoğu Anadolu", lat: 37.91, lng: 40.23 },
  { name: "Edirne", code: "22", region: "Marmara", lat: 41.67, lng: 26.55 },
  { name: "Elazığ", code: "23", region: "Doğu Anadolu", lat: 38.67, lng: 39.22 },
  { name: "Erzincan", code: "24", region: "Doğu Anadolu", lat: 39.73, lng: 39.49 },
  { name: "Erzurum", code: "25", region: "Doğu Anadolu", lat: 39.90, lng: 41.27 },
  { name: "Eskişehir", code: "26", region: "İç Anadolu", lat: 39.77, lng: 30.52 },
  { name: "Gaziantep", code: "27", region: "Güneydoğu Anadolu", lat: 37.06, lng: 37.38 },
  { name: "Giresun", code: "28", region: "Karadeniz", lat: 40.91, lng: 38.38 },
  { name: "Gümüşhane", code: "29", region: "Karadeniz", lat: 40.45, lng: 39.48 },
  { name: "Hakkari", code: "30", region: "Doğu Anadolu", lat: 37.57, lng: 43.73 },
  { name: "Hatay", code: "31", region: "Akdeniz", lat: 36.20, lng: 36.16 },
  { name: "Isparta", code: "32", region: "Akdeniz", lat: 37.76, lng: 30.55 },
  { name: "Mersin", code: "33", region: "Akdeniz", lat: 36.80, lng: 34.63 },
  { name: "İstanbul", code: "34", region: "Marmara", lat: 41.01, lng: 28.97 },
  { name: "İzmir", code: "35", region: "Ege", lat: 38.42, lng: 27.14 },
  { name: "Kars", code: "36", region: "Doğu Anadolu", lat: 40.60, lng: 43.09 },
  { name: "Kastamonu", code: "37", region: "Karadeniz", lat: 41.37, lng: 33.77 },
  { name: "Kayseri", code: "38", region: "İç Anadolu", lat: 38.73, lng: 35.48 },
  { name: "Kırklareli", code: "39", region: "Marmara", lat: 41.73, lng: 27.22 },
  { name: "Kırşehir", code: "40", region: "İç Anadolu", lat: 39.14, lng: 34.16 },
  { name: "Kocaeli", code: "41", region: "Marmara", lat: 40.76, lng: 29.91 },
  { name: "Konya", code: "42", region: "İç Anadolu", lat: 37.87, lng: 32.48 },
  { name: "Kütahya", code: "43", region: "Ege", lat: 39.42, lng: 29.98 },
  { name: "Malatya", code: "44", region: "Doğu Anadolu", lat: 38.35, lng: 38.31 },
  { name: "Manisa", code: "45", region: "Ege", lat: 38.61, lng: 27.42 },
  { name: "Kahramanmaraş", code: "46", region: "Akdeniz", lat: 37.58, lng: 36.93 },
  { name: "Mardin", code: "47", region: "Güneydoğu Anadolu", lat: 37.31, lng: 40.73 },
  { name: "Muğla", code: "48", region: "Ege", lat: 37.21, lng: 28.36 },
  { name: "Muş", code: "49", region: "Doğu Anadolu", lat: 38.73, lng: 41.49 },
  { name: "Nevşehir", code: "50", region: "İç Anadolu", lat: 38.62, lng: 34.71 },
  { name: "Niğde", code: "51", region: "İç Anadolu", lat: 37.96, lng: 34.67 },
  { name: "Ordu", code: "52", region: "Karadeniz", lat: 40.98, lng: 37.87 },
  { name: "Rize", code: "53", region: "Karadeniz", lat: 41.02, lng: 40.51 },
  { name: "Sakarya", code: "54", region: "Marmara", lat: 40.75, lng: 30.38 },
  { name: "Samsun", code: "55", region: "Karadeniz", lat: 41.29, lng: 36.33 },
  { name: "Siirt", code: "56", region: "Güneydoğu Anadolu", lat: 37.92, lng: 41.94 },
  { name: "Sinop", code: "57", region: "Karadeniz", lat: 42.02, lng: 35.15 },
  { name: "Sivas", code: "58", region: "İç Anadolu", lat: 39.74, lng: 37.01 },
  { name: "Tekirdağ", code: "59", region: "Marmara", lat: 40.97, lng: 27.51 },
  { name: "Tokat", code: "60", region: "Karadeniz", lat: 40.31, lng: 36.55 },
  { name: "Trabzon", code: "61", region: "Karadeniz", lat: 41.00, lng: 39.71 },
  { name: "Tunceli", code: "62", region: "Doğu Anadolu", lat: 39.10, lng: 39.54 },
  { name: "Şanlıurfa", code: "63", region: "Güneydoğu Anadolu", lat: 37.15, lng: 38.79 },
  { name: "Uşak", code: "64", region: "Ege", lat: 38.68, lng: 29.40 },
  { name: "Van", code: "65", region: "Doğu Anadolu", lat: 38.50, lng: 43.38 },
  { name: "Yozgat", code: "66", region: "İç Anadolu", lat: 39.81, lng: 34.80 },
  { name: "Zonguldak", code: "67", region: "Karadeniz", lat: 41.45, lng: 31.79 },
  { name: "Aksaray", code: "68", region: "İç Anadolu", lat: 38.36, lng: 34.02 },
  { name: "Bayburt", code: "69", region: "Karadeniz", lat: 40.25, lng: 40.22 },
  { name: "Karaman", code: "70", region: "İç Anadolu", lat: 37.17, lng: 33.22 },
  { name: "Kırıkkale", code: "71", region: "İç Anadolu", lat: 39.84, lng: 33.51 },
  { name: "Batman", code: "72", region: "Güneydoğu Anadolu", lat: 37.88, lng: 41.12 },
  { name: "Şırnak", code: "73", region: "Güneydoğu Anadolu", lat: 37.51, lng: 42.45 },
  { name: "Bartın", code: "74", region: "Karadeniz", lat: 41.63, lng: 32.33 },
  { name: "Ardahan", code: "75", region: "Doğu Anadolu", lat: 41.11, lng: 42.70 },
  { name: "Iğdır", code: "76", region: "Doğu Anadolu", lat: 39.91, lng: 44.04 },
  { name: "Yalova", code: "77", region: "Marmara", lat: 40.65, lng: 29.27 },
  { name: "Karabük", code: "78", region: "Karadeniz", lat: 41.20, lng: 32.62 },
  { name: "Kilis", code: "79", region: "Güneydoğu", lat: 36.71, lng: 37.11 },
  { name: "Osmaniye", code: "80", region: "Akdeniz", lat: 37.07, lng: 36.24 },
  { name: "Düzce", code: "81", region: "Karadeniz", lat: 40.84, lng: 31.16 }
];

const OCCUPATIONS = [
  { id: "Öğrenci", label: "Öğrenci / Genç", nickname: "Sırt Çantalı Hesap Uzmanı 🎒", desc: "Müze kartı cebinde, bütçe dostu maceraların mimarı.", icon: GraduationCap },
  { id: "Mühendis / Yazılımcı / Teknolog", label: "Mühendis / Yazılımcı", nickname: "Algoritma Kaşifi & Kahve Bükücü ☕", desc: "Hızlı tempolu, kahveciler ve modern teknolojik akslar.", icon: Settings2 },
  { id: "Kreatif / Tasarımcı / Sanatçı", label: "Kreatif / Sanatçı / Tasarımcı", nickname: "Estetik Avcısı & Piksel Dedektifi 🎨", desc: "Estetik galeriler, tasarım butikleri, en şık yerler.", icon: Sparkles },
  { id: "Öğretmen / Akademisyen", label: "Öğretmen / Akademisyen", nickname: "Yürüyen Kütüphane & Kültür Muhafızı 📚", desc: "Tarihi ve derin anlatılar, kütüphaneler, derin kültür.", icon: Compass },
  { id: "Yönetici / İş İnsanı", label: "Yönetici / İş İnsanı", nickname: "Plaza Firarisi & VIP Konfor Avcısı 💼", desc: "Konfor odaklı şık restoranlar ve prestij durakları.", icon: Car },
  { id: "Emekli / Sakin Gezgin", label: "Emekli / Kültür Gezgini", nickname: "Bilge Gezgin & Sakin Rota Gurusu 🧘‍♂️", desc: "Sakin tempo, yeşil parklar, tarihi geleneksel yerler.", icon: Users },
  { id: "Zor Beğenen Gurme", label: "Gurme / Eleştirmen", nickname: "Damak Çatlatan Lezzet Dedektifi 🍲", desc: "Nokta atışı yerel lezzetler, tarihi gurme hanları.", icon: User },
  { id: "Aile / Çocuklu Ebeveyn", label: "Ebeveyn / Aile", nickname: "Lojistik Şefi & Neşeli Rüzgar Ekibi 👨‍👩‍👧‍👦", desc: "Güvenli rotalar, geniş dinlenme alanları, geniş parklar.", icon: Footprints },
];

const BUDGETS = [
  { id: "Düşük/Sırt Çantalı", name: "Düşük / Sırt Çantalı", desc: "Ücretsiz aktiviteler, esnaf lokantaları ve tasarruf", price: "₺" },
  { id: "Orta/Konforlu", name: "Orta / Konforlu", desc: "Milli parklar, popüler kafeler and dengeli bütçe", price: "₺₺" },
  { id: "Yüksek/Premium", name: "Yüksek / Premium", desc: "Şık restoranlar, özel müzeler, lüks deneyimler", price: "₺₺₺" },
];

const TRANSITS = [
  { id: "Toplu Taşıma", label: "Toplu Taşıma", desc: "Metro, vapur, otobüs hatları", icon: Bus },
  { id: "Yürüyüş", label: "Yürüyüş", desc: "Tamamen yürüyüş odaklı, yakın mesafe", icon: Footprints },
  { id: "Özel Araç", label: "Özel Araç", desc: "Taksi, kiralık araç veya şahsi araç", icon: Car },
];

const INTERESTS = [
  { id: "Tarih", label: "Ancient & Tarihi", desc: "Tarihi saraylar, müzeler, antik kentler" },
  { id: "Doğa", label: "Yeşil & Doğa", desc: "Sahiller, parklar, ormanlar, doğal alanlar" },
  { id: "Gastronomi", label: "Gastronomi / Lezzet", desc: "Sokak lezzetleri, kaliteli restoranlar" },
  { id: "Gece Hayatı", label: "Gece Hayatı", desc: "Barlar, canlı müzik, hareketli caddeler" },
  { id: "Sanat/Kültür", label: "Modern Sanat & Kültür", desc: "Galeriler, tiyatrolar, kütüphaneler" },
  { id: "Alışveriş", label: "Yerel Alışveriş", desc: "Pasajlar, çarşılar, el sanatları tezgahları" },
];

const TEMPOS = [
  { id: "Rahat", label: "Rahat (Sakin)", desc: "Günde en fazla 2 durak. Bol bol mola ve dinlenme." },
  { id: "Normal", label: "Normal (Dengeli)", desc: "Günde 3 ideal durak. Ne çok hızlı, ne çok yavaş." },
  { id: "Yoğun", label: "Yoğun (Kaşif)", desc: "Günde 5 hareketli durak. Zamanı maksimum verimle kullanın!" },
];

const COMPANIONS = [
  { id: "Yalnız", label: "Yalnız Kovboy", desc: "Kendi kendime keşfedeceğim" },
  { id: "Çift", label: "Çift / Sevgili", desc: "Romantik ve keyif dolu anlar" },
  { id: "Arkadaş Grubu", label: "Arkadaş Grubu", desc: "Eğlenceli, dinamik ve ortak bütçeli" },
  { id: "Aile", label: "Aile / Çocuklu", desc: "Güvenli, konforlu, her yaşa uygun" },
];

const FOOD_CATEGORIES = [
  { id: "Geleneksel Türk", label: "Geleneksel Türk Mutfağı", desc: "Esnaf lokantaları, kebapçılar ve ev yemekleri" },
  { id: "Sokak Lezzetleri / Fast Food", label: "Sokak Lezzetleri / Fast Food", desc: "Kokoreç, simit arabaları, dürüm ve pratik lezzetler" },
  { id: "Fine Dining", label: "Fine Dining / Saray", desc: "Lüks tescilli restoranlar ve gurme sunumlar" },
  { id: "Deniz Ürünleri / Balık", label: "Deniz & Balık", desc: "Boğaz kıyısı balıkçıları, deniz ürünleri ve taze mezeler" },
  { id: "Kafeler & Tatlıcılar", label: "Kafeler & Tatlı", desc: "Çay bahçeleri, 3. nesil kahveciler, waffle ve tatlıcılar" },
  { id: "Vejetaryen / Vegan", label: "Vejetaryen & Vegan", desc: "Sağlıklı salata barları ve bitki bazlı mutfaklar" }
];

export function TravelQuiz({ 
  onComplete, 
  isLoading, 
  step: propStep, 
  onStepChange, 
  selectedCity: propSelectedCity, 
  onSelectedCityChange 
}: TravelQuizProps) {
  // Local state fallbacks if props are not passed from App.tsx
  const [localStep, setLocalStep] = useState(1);
  const step = propStep !== undefined ? propStep : localStep;
  const triggerStepChange = (nextStep: number) => {
    if (onStepChange) onStepChange(nextStep);
    setLocalStep(nextStep);
  };

  const [localSelectedCity, setLocalSelectedCity] = useState("İstanbul");
  const selectedCity = propSelectedCity !== undefined ? propSelectedCity : localSelectedCity;
  const triggerSelectedCityChange = (city: string) => {
    if (onSelectedCityChange) onSelectedCityChange(city);
    setLocalSelectedCity(city);
  };

  const [customCity, setCustomCity] = useState("");
  
  // Autocomplete support states for 81 provinces
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [hoveredMapCity, setHoveredMapCity] = useState<string | null>(null);
  const [hoveredProvCode, setHoveredProvCode] = useState<string | null>(null);

  // Zoom & Pan states for Turkey interactive map
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [clickStartPos, setClickStartPos] = useState({ x: 0, y: 0 });
  const [isMapFullscreen, setIsMapFullscreen] = useState(false);
  const [activeRegion, setActiveRegion] = useState("Tümü");

  const handleZoomReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Profil state
  const [userName, setUserName] = useState("Dilara");
  const [age, setAge] = useState<number>(24);
  const [occupations, setOccupations] = useState<string[]>(["Öğrenci"]);
  const [gender, setGender] = useState("Belirtmek İstemiyorum");

  // Gün sayısı, bütçe, çoklu ulaşım ve yemek kat.
  const [daysCount, setDaysCount] = useState<number>(3);
  const [budget, setBudget] = useState("Düşük/Sırt Çantalı");
  const [transitModes, setTransitModes] = useState<string[]>(["Toplu Taşıma", "Yürüyüş"]);
  const [foodCategories, setFoodCategories] = useState<string[]>(["Geleneksel Türk"]);

  const toggleFoodCategory = (category: string) => {
    if (foodCategories.includes(category)) {
      if (foodCategories.length > 1) {
        setFoodCategories(foodCategories.filter((c) => c !== category));
      }
    } else {
      setFoodCategories([...foodCategories, category]);
    }
  };

  // Detaylar
  const [selectedInterests, setSelectedInterests] = useState<string[]>(["Tarih", "Gastronomi"]);
  const [tempo, setTempo] = useState("Normal");
  const [companions, setCompanions] = useState<string[]>(["Yalnız"]);
  const [accommodation, setAccommodation] = useState("");

  const [studentModeNotice, setStudentModeNotice] = useState(true);
  const [osVibe, setOsVibe] = useState("Windows");

  const getTurkeyMapCoordinates = (lat: number, lng: number) => {
    // Longitude range: 25.5 E to 45.0 E
    // Latitude range: 35.5 N to 42.5 N
    // Width: 560, Height: 220
    const x = ((lng - 25.5) / 19.5) * 520 + 20;
    const y = 210 - ((lat - 35.5) / 7.0) * 180;
    return { x: Math.round(x), y: Math.round(y) };
  };

  const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 560;
    const clickY = ((e.clientY - rect.top) / rect.height) * 220;

    let nearestProv = TURKEY_PROVINCES[0];
    let minDist = Infinity;

    TURKEY_PROVINCES.forEach(p => {
      const coords = getTurkeyMapCoordinates(p.lat, p.lng);
      const dist = Math.hypot(coords.x - clickX, coords.y - clickY);
      if (dist < minDist) {
        minDist = dist;
        nearestProv = p;
      }
    });

    if (nearestProv) {
      triggerSelectedCityChange(nearestProv.name);
      setSearchQuery(nearestProv.name);
    }
  };

  // Auto student mode logic activation
  const handleOccupationSelect = (occ: string) => {
    let nextOccupations = [...occupations];
    if (nextOccupations.includes(occ)) {
      if (nextOccupations.length > 1) {
        nextOccupations = nextOccupations.filter(o => o !== occ);
      }
    } else {
      nextOccupations.push(occ);
    }
    setOccupations(nextOccupations);
    
    if (nextOccupations.includes("Öğrenci")) {
      setBudget("Düşük/Sırt Çantalı");
      setStudentModeNotice(true);
    }
  };

  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter(i => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const toggleTransitMode = (mode: string) => {
    if (transitModes.includes(mode)) {
      if (transitModes.length > 1) {
        setTransitModes(transitModes.filter(t => t !== mode));
      }
    } else {
      setTransitModes([...transitModes, mode]);
    }
  };

  const toggleCompanion = (cId: string) => {
    if (companions.includes(cId)) {
      if (companions.length > 1) {
        setCompanions(companions.filter(c => c !== cId));
      }
    } else {
      setCompanions([...companions, cId]);
    }
  };

  const handleNext = () => {
    if (step < 10) {
      triggerStepChange(step + 1);
    } else {
      const finalPreferences: TravelPreferences = {
        city_name: selectedCity === "custom" ? customCity : selectedCity,
        profile: {
          name: userName,
          age: Number(age),
          occupation: occupations.join(", "),
          gender,
          os_vibe: osVibe
        },
        days_count: Number(daysCount),
        budget,
        transit_modes: transitModes,
        food_category: foodCategories.join(", "),
        interests: selectedInterests,
        tempo,
        companion: companions.join(", "),
        accommodation: accommodation.trim() || undefined
      };
      onComplete(finalPreferences);
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      triggerStepChange(step - 1);
    }
  };

  const isStepValid = () => {
    if (step === 1) {
      if (selectedCity === "custom") return customCity.trim().length > 2;
      return selectedCity !== "";
    }
    if (step === 2) {
      return userName.trim().length >= 2;
    }
    if (step === 3) {
      return age >= 10 && age <= 100;
    }
    if (step === 4) {
      return occupations.length > 0;
    }
    if (step === 5) {
      return osVibe !== "";
    }
    if (step === 6) {
      return daysCount >= 1 && daysCount <= 14;
    }
    if (step === 7) {
      return budget !== "";
    }
    if (step === 8) {
      return foodCategories.length > 0;
    }
    if (step === 9) {
      return transitModes.length > 0;
    }
    if (step === 10) {
      return selectedInterests.length > 0;
    }
    return true;
  };

  return (
    <div className="bg-[#12142B]/95 border border-[#23274E] rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col justify-between min-h-[530px] text-slate-100">
      
      {/* Quiz Top Progress tracker */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-xs font-bold text-indigo-300/80 mb-2 uppercase tracking-widest">
          <span>GEZGİN ANKETİ</span>
          <span>Soru {step} / 10</span>
        </div>
        <div className="w-full bg-[#1D1F3D] h-1.5 rounded-full overflow-hidden flex gap-0.5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((s) => (
            <div 
              key={s} 
              className={`flex-1 h-full transition-all duration-300 rounded-full ${s <= step ? 'bg-gradient-to-r from-blue-500 to-purple-500' : 'bg-[#141629]'}`} 
            />
          ))}
        </div>
      </div>

      {/* Slide items container */}
      <div className="flex-1 overflow-y-auto pr-1 mb-8 max-h-[490px]">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div>
                <span className="text-xs font-semibold text-purple-300 bg-purple-950/40 border border-purple-800/35 px-2.5 py-1 rounded-md uppercase tracking-wider">
                  Adım 1: Sınırları Çizelim (81 İl Uyumlu)
                </span>
                <h2 className="text-xl font-black text-white mt-2 mb-1">Hangi şehri keşfetmek istersiniz?</h2>
                <p className="text-xs text-indigo-200/70">
                  Arama çubuğundan 81 ilden dilediğinizi yazıp aratabilir veya aşağıdaki bölge sekmelerinden hızlıca seçebilirsiniz.
                </p>
              </div>

              {/* 81 Provinces Autocomplete Search Input */}
              <div className="relative">
                <div className="flex gap-2 items-center bg-[#181B38] border border-[#2A2E5B] rounded-xl px-3 py-2.5 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-all">
                  <Search className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    placeholder="81 ilden birini yazın (Örn: Nevşehir, Mardin, Rize, Antalya, Bursa...)"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowSuggestions(true);
                      triggerSelectedCityChange(e.target.value); // Keep standard binding
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    className="w-full text-xs bg-transparent outline-hidden font-bold text-white placeholder-slate-400"
                  />
                  {selectedCity && (
                    <span className="shrink-0 bg-orange-500/20 border border-orange-550/40 text-orange-400 text-[10px] font-extrabold px-2 py-0.5 rounded-md">
                      Aktif: {selectedCity} ✓
                    </span>
                  )}
                </div>

                {/* Autocomplete suggestions dropdown */}
                {showSuggestions && searchQuery.trim().length > 0 && (
                  <div className="absolute left-0 right-0 mt-1.5 bg-[#121429] border border-[#2B2F5D] rounded-xl shadow-2xl z-30 max-h-48 overflow-y-auto divide-y divide-[#1D2146]">
                    {TURKEY_PROVINCES.filter(p =>
                      p.name.toLowerCase().includes(searchQuery.toLowerCase())
                    ).map(p => (
                      <button
                        key={p.code}
                        type="button"
                        onClick={() => {
                          triggerSelectedCityChange(p.name);
                          setSearchQuery(p.name);
                          setShowSuggestions(false);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-indigo-950/40 transition-colors flex items-center justify-between pointer-events-auto"
                      >
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-orange-400" />
                          <span className="text-xs font-bold text-slate-200">{p.name}</span>
                          <span className="text-[10px] font-semibold text-slate-400">({p.region} Bölgesi)</span>
                        </div>
                        <span className="text-[10px] font-mono font-bold bg-[#1B1E3F] text-slate-400 px-1.5 py-0.5 rounded">
                          {p.code}
                        </span>
                      </button>
                    ))}
                    {TURKEY_PROVINCES.filter(p =>
                      p.name.toLowerCase().includes(searchQuery.toLowerCase())
                    ).length === 0 && (
                      <div className="p-3 text-center text-xs text-slate-400">
                        Eşleşen şehir bulunamadı. Yapay zekaya özel olarak "{searchQuery}" şehri aktarılacak.
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 81 Cities Categorized Grid Picker */}
              <div className="bg-[#10122B] border border-[#20244F] rounded-2xl p-4 space-y-3 font-sans">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">TÜRKİYE'NİN 81 İLİ (BÖLGESEL SEÇİM)</span>
                  <span className="text-[9.5px] font-bold text-orange-400 bg-orange-950/30 border border-orange-900/35 px-2 py-0.5 rounded">
                    Tüm İller Listelenmiştir
                  </span>
                </div>

                {/* Region Tabs */}
                <div className="flex flex-wrap gap-1 pb-1 border-b border-[#1D2146] overflow-x-auto max-w-full">
                  {["Tümü", "Marmara", "Ege", "Akdeniz", "İç Anadolu", "Karadeniz", "Doğu Anadolu", "Güneydoğu"].map((reg) => (
                    <button
                      key={reg}
                      type="button"
                      onClick={() => setActiveRegion(reg)}
                      className={`px-2.5 py-1 rounded-lg text-[9.5px] font-bold uppercase transition-all whitespace-nowrap cursor-pointer select-none border ${
                        activeRegion === reg
                          ? "bg-indigo-600 border-indigo-500 text-white shadow-xs"
                          : "bg-[#161834] border-[#252857] text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {reg}
                    </button>
                  ))}
                </div>

                {/* Main 81 Cities scrollable Grid */}
                <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 gap-2 max-h-[220px] overflow-y-auto p-1.5 bg-[#0D0E23] border border-[#21244A] rounded-xl custom-scrollbar select-none">
                  {TURKEY_PROVINCES.filter((p) => {
                    const matchesSearch = searchQuery.trim() === "" || p.name.toLowerCase().includes(searchQuery.toLowerCase());
                    if (activeRegion === "Tümü") return matchesSearch;
                    const normRegion = p.region.includes("Güneydoğu") ? "Güneydoğu" : p.region;
                    return matchesSearch && normRegion === activeRegion;
                  }).map((prov) => {
                    const isSelected = selectedCity?.toLowerCase() === prov.name.toLowerCase();
                    return (
                      <button
                        key={prov.code}
                        type="button"
                        onClick={() => {
                          triggerSelectedCityChange(prov.name);
                          setSearchQuery(prov.name);
                        }}
                        className={`flex items-center justify-between px-2 py-1.5 rounded-xl border transition-all text-left text-[10px] font-black select-none cursor-pointer ${
                          isSelected
                            ? "bg-gradient-to-r from-orange-500/20 to-amber-500/20 border-orange-500 text-orange-400 shadow-sm"
                            : "bg-[#151733] border-[#22254C] hover:border-indigo-500/60 text-slate-300"
                        }`}
                      >
                        <span className="truncate">{prov.name}</span>
                        <span className="text-[8px] font-mono font-bold text-slate-500 shrink-0 ml-1 bg-[#0A0B1A] px-1 rounded">
                          {prov.code}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Informative selected city box with regional helper context */}
              {selectedCity ? (
                <div className="bg-orange-50/45 border border-orange-150 rounded-xl p-3 flex gap-2.5 items-center">
                  <div className="p-2 bg-[#FF6321] text-white rounded-lg shadow-sm">
                    <MapPin className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-[#1A1A1A]">
                      İşaretlenen Destinasyon: <span className="text-[#FF6321]">{selectedCity}</span>
                    </p>
                    <p className="text-[10px] text-neutral-500 leading-tight">
                      GezginAsistan, {selectedCity} için bölgesel iklim koşullarını, en yakın konaklama bölgelerini ve gerçek ulaşım hatlarını entegre ederek rotanızı kusursuz çizecek.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-[#14162E] border border-[#23274E] rounded-xl p-3 flex gap-2.5 items-center">
                  <div className="p-2 bg-[#252853] text-[#A1A2C3] rounded-lg shadow-sm">
                    <Compass className="w-4.5 h-4.5 animate-spin" style={{ animationDuration: '10s' }} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-300">Lütfen Bir Şehir İşaretleyin</p>
                    <p className="text-[10px] text-indigo-200/50 leading-tight">
                      Yukarıdaki 81 ilden dilediğinize tıklayarak veya arama alanına isim yazarak seyahatinize start verebilirsiniz.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div>
                <span className="text-xs font-semibold text-purple-300 bg-purple-950/40 border border-purple-800/35 px-2.5 py-1 rounded-md uppercase tracking-wider">
                  Soru 2: İsminiz Nedir?
                </span>
                <h2 className="text-xl font-bold text-white mt-2 mb-1">Rotalarda size nasıl hitap edelim?</h2>
                <p className="text-xs text-indigo-200/70">Asistanın size samimi bir dille seslenmesi için adınızı öğrenebilir miyiz?</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-indigo-300 block mb-1 uppercase tracking-wider">ADINIZ VEYA LAKABINIZ *</label>
                  <input
                    type="text"
                    required
                    placeholder="Adınızı girin (Örn: Dilara, Kemal...)"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full text-xs p-3.5 rounded-xl border border-[#2A2E5B] outline-hidden focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors bg-[#181B38] font-bold text-white placeholder-slate-400"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div>
                <span className="text-xs font-semibold text-purple-300 bg-purple-950/40 border border-purple-800/35 px-2.5 py-1 rounded-md uppercase tracking-wider">
                  Soru 3: Yaş Grubu
                </span>
                <h2 className="text-xl font-bold text-white mt-2 mb-1">Yaşınız kaç?</h2>
                <p className="text-xs text-indigo-200/70">Seyahat temposunu, yürüyüş mesafelerini ve ilgi odaklarını yaş dinamiğine göre optimize ediyoruz.</p>
              </div>

              <div className="space-y-4">
                <div className="bg-[#14162E] p-4 rounded-xl border border-[#272B5C] space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider">YAŞ METRİĞİ</span>
                    <span className="font-mono font-bold text-sm bg-purple-950/40 border border-purple-800/40 text-purple-300 px-3 py-1 rounded-lg">
                      {age} Yaş
                    </span>
                  </div>
                  <input
                    type="range"
                    min="12"
                    max="85"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full accent-purple-500 h-1.5 cursor-pointer rounded-lg bg-[#272B5C]"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div>
                <span className="text-xs font-semibold text-purple-300 bg-purple-950/40 border border-purple-800/35 px-2.5 py-1 rounded-md uppercase tracking-wider">
                  Soru 4: Gezgin Kimliği (Birden Fazla Seçilebilir)
                </span>
                <h2 className="text-xl font-bold text-white mt-2 mb-1">Gezgin profilinizi niteleyen kategoriler nelerdir?</h2>
                <p className="text-xs text-indigo-200/70">Seçtiğiniz kimlik, rotaların havasını ve müze kartı gibi indirim duyurularını doğrudan belirler.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[320px] overflow-y-auto pr-1">
                {OCCUPATIONS.map((occ) => {
                  const Icon = occ.icon;
                  const isActive = occupations.includes(occ.id);
                  return (
                    <button
                      key={occ.id}
                      type="button"
                      onClick={() => handleOccupationSelect(occ.id)}
                      className={`flex flex-col items-start p-3 rounded-xl border-2 transition-all cursor-pointer text-left ${isActive ? 'border-purple-500 bg-purple-950/35 font-bold' : 'border-[#272B5C] bg-[#14162E]/70 hover:bg-[#181B38]'}`}
                    >
                      <div className={`p-1.5 rounded-lg mb-2 ${isActive ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white' : 'bg-[#1D2146] text-slate-400'}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <p className="font-bold text-white text-xs">{isActive ? "✓ " : ""}{occ.label}</p>
                      <span className="text-[9px] font-black text-purple-300 bg-[#281845] border border-purple-900/40 rounded px-1.5 py-0.5 mt-1">
                        {occ.nickname}
                      </span>
                      <p className="text-[9px] text-slate-400 mt-1.5 leading-tight">{occ.desc}</p>
                    </button>
                  );
                })}
              </div>

              {/* Student automatic smart discount alert */}
              {occupations.includes("Öğrenci") && studentModeNotice && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-2 bg-[#21163C] border border-purple-800/40 p-3 rounded-2xl text-[11px] text-purple-200 items-start shadow-sm"
                >
                  <GraduationCap className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-white">Öğrenci Kışlağı Modu Aktif! 🎓</p>
                    <p className="text-purple-200/80">
                      Öğrenci bütçenize göre otomatik olarak **Düşük Bütçe** atandı, bedava müzeler ve yerel lokanta rotaları önceliklendirilecek.
                    </p>
                    <button 
                      onClick={() => setStudentModeNotice(false)} 
                      className="text-[10px] font-bold text-purple-300 mt-1.5 hover:underline"
                    >
                      Anladım
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {step === 5 && (
            <motion.div
              key="step-5"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div>
                <span className="text-xs font-semibold text-purple-300 bg-purple-950/40 border border-purple-800/35 px-2.5 py-1 rounded-md uppercase tracking-wider">
                  Soru 5: Dijital Yaşam Karakteri
                </span>
                <h2 className="text-xl font-bold text-white mt-2 mb-1">Dijital işletim sistemi yaşam tarzınız hangisi?</h2>
                <p className="text-xs text-indigo-200/70">Asistanın size sunacağı seyahat senaryoları ve hitap tonu bu siber karaktere göre filtrelenir.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { id: "Windows", name: "Windows CPU", desc: "Sistemli, dakik, pratik ve son derece organize", dotColor: "bg-blue-500" },
                  { id: "macOS", name: "macOS Design", desc: "Sanatsal, minimalist, şık galeriler ve butik kahve dükkanları", dotColor: "bg-neutral-100" },
                  { id: "Linux", name: "Linux Terminal", desc: "Hackleyici ruhlu, kalabalıktan uzak gizli sığınaklar ve bağımsız geçitler", dotColor: "bg-emerald-500" },
                  { id: "Android/iOS", name: "Smart Mobile", desc: "Bol manzara, seyir terasları ve Instagrammable görsel noktalar", dotColor: "bg-purple-500" }
                ].map((os) => {
                  const isActive = osVibe === os.id;
                  return (
                    <button
                      key={os.id}
                      type="button"
                      onClick={() => setOsVibe(os.id)}
                      className={`flex flex-col items-start p-3.5 rounded-xl border-2 text-left cursor-pointer transition-all ${isActive ? 'border-purple-500 bg-purple-950/35' : 'border-[#272B5C] bg-[#14162E]/75 hover:bg-[#181B38]'}`}
                    >
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <span className={`w-2 h-2 rounded-full ${os.dotColor}`} />
                        <p className="font-bold text-white text-xs leading-none">{os.name}</p>
                      </div>
                      <p className="text-[10px] text-slate-400 leading-normal">{os.desc}</p>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {step === 6 && (
            <motion.div
              key="step-6"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div>
                <span className="text-xs font-semibold text-purple-300 bg-purple-950/40 border border-purple-800/35 px-2.5 py-1 rounded-md uppercase tracking-wider">
                  Soru 6: Yolculuk Süresi
                </span>
                <h2 className="text-xl font-bold text-white mt-2 mb-1">Şehirde kaç gün kalacaksınız?</h2>
                <p className="text-xs text-indigo-200/70">Gezi planınızın lojistik olarak en verimli şekilde dağıtılması için gün süresi kilit önem taşır.</p>
              </div>

              <div className="space-y-4">
                <div className="bg-[#14162E] p-4 rounded-xl border border-[#272B5C] space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider">SÜRE METRİĞİ</span>
                    <span className="font-mono font-bold text-sm bg-purple-950/40 border border-purple-800/40 text-purple-300 px-3.5 py-1 rounded-lg">
                      {daysCount} Günlük Seyahat
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="14"
                    value={daysCount}
                    onChange={(e) => setDaysCount(Number(e.target.value))}
                    className="w-full accent-purple-500 h-1.5 cursor-pointer rounded-lg bg-[#272B5C]"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {step === 7 && (
            <motion.div
              key="step-7"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div>
                <span className="text-xs font-semibold text-purple-300 bg-purple-950/40 border border-purple-800/35 px-2.5 py-1 rounded-md uppercase tracking-wider">
                  Soru 7: Bütçe Seviyesi (Konfor Ayarları)
                </span>
                <h2 className="text-xl font-bold text-white mt-2 mb-1">Bu seyahat için bütçe limitleriniz nasıl?</h2>
                <p className="text-xs text-indigo-200/70">Ücretsiz haritaları, esnaf lokantalarını veya lüks gurme restoranları bütçenize göre listeleriz.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {BUDGETS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBudget(b.id)}
                    className={`flex flex-col p-3.5 rounded-xl border-2 text-left cursor-pointer transition-all ${budget === b.id ? 'border-purple-500 bg-purple-950/35' : 'border-[#272B5C] bg-[#14162E]/75 hover:bg-[#181B38]'}`}
                  >
                    <div className="flex justify-between items-center mb-1 bg-[#1A1E3F]/50 px-2 py-0.5 rounded border border-[#23274E]">
                      <span className="font-bold text-white text-[11px] truncate uppercase">{b.name.split("/")[0]}</span>
                      <span className="font-mono text-[9px] font-black text-purple-400">
                        {b.price}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-tight mt-1">{b.desc}</p>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 8 && (
            <motion.div
              key="step-8"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div>
                <span className="text-xs font-semibold text-purple-300 bg-purple-950/40 border border-purple-800/35 px-2.5 py-1 rounded-md uppercase tracking-wider">
                  Soru 8: Gastronomi & Yemek Tercihleri (Çoklu Seçilebilir)
                </span>
                <h2 className="text-xl font-bold text-white mt-2 mb-1">Hangi lezzet duraklarını rotanıza katmak istersiniz?</h2>
                <p className="text-xs text-indigo-200/70">Asistan yol üzerindeki gurme mekanları, çay/kahve bahçelerini ve esnaf kışlaklarını buna göre entegre eder.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[300px] overflow-y-auto pr-1">
                {FOOD_CATEGORIES.map((food) => {
                  const isSelected = foodCategories.includes(food.id);
                  return (
                    <button
                      key={food.id}
                      type="button"
                      onClick={() => toggleFoodCategory(food.id)}
                      className={`flex flex-col items-start p-3 rounded-xl border-2 text-left cursor-pointer transition-all ${isSelected ? 'border-purple-500 bg-purple-950/35' : 'border-[#272B5C] bg-[#14162E]/75 hover:bg-[#181B38]'}`}
                    >
                      <p className={`font-bold text-xs ${isSelected ? 'text-purple-300' : 'text-slate-200'}`}>
                        {isSelected ? "✓ " : ""}{food.label}
                      </p>
                      <p className="text-[10px] text-slate-400 leading-tight mt-1 line-clamp-1">{food.desc}</p>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {step === 9 && (
            <motion.div
              key="step-9"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div>
                <span className="text-xs font-semibold text-purple-300 bg-purple-950/40 border border-purple-800/35 px-2.5 py-1 rounded-md uppercase tracking-wider">
                  Soru 9: Ulaşım Tercihleri (Çoklu Seçilebilir)
                </span>
                <h2 className="text-xl font-bold text-white mt-2 mb-1">Şehir içinde hangi ulaşım yollarını kullanmak istersiniz?</h2>
                <p className="text-xs text-indigo-200/70">Kullanacağınız taşıtlara uygun aktarma şemaları, bilet kotaları ve gerçek otobüs/metro hatları listelenir.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {TRANSITS.map((t) => {
                  const Icon = t.icon;
                  const isChecked = transitModes.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTransitMode(t.id)}
                      className={`flex flex-col items-center p-4 rounded-xl border-2 text-center cursor-pointer transition-all ${isChecked ? 'border-purple-500 bg-purple-950/35' : 'border-[#272B5C] bg-[#14162E]/75 hover:bg-[#181B38]'}`}
                    >
                      <div className={`p-1.5 rounded-lg mb-2 ${isChecked ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white' : 'bg-[#1D2146] text-slate-400'}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <p className={`font-bold text-xs ${isChecked ? 'text-purple-300' : 'text-slate-200'}`}>
                        {isChecked ? "✓ " : ""}{t.label}
                      </p>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {step === 10 && (
            <motion.div
              key="step-10"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-3"
            >
              <div>
                <span className="text-xs font-semibold text-purple-300 bg-purple-950/40 border border-purple-800/35 px-2.5 py-1 rounded-md uppercase tracking-wider">
                  Soru 10: Rota Öncelikleri & İlgi Alanları
                </span>
                <h2 className="text-xl font-bold text-white mt-1 mb-0.5 font-sans">Son Ayarlar</h2>
                <p className="text-[10px] text-indigo-200/70">İlgi alanları, gezi temposu ve eşlikçi detayları ile seyahatiniz mükemmelleştirilir.</p>
              </div>

              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {/* Interests selection */}
                <div>
                  <label className="text-[9px] font-bold text-indigo-300 block mb-1 uppercase tracking-wider">İLGE ALANLARI VE GEZİ TİPLERİ (En az 1 seçin)</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {INTERESTS.map((int) => {
                      const isSelected = selectedInterests.includes(int.id);
                      return (
                        <button
                          key={int.id}
                          type="button"
                          onClick={() => toggleInterest(int.id)}
                          className={`flex flex-col items-start p-2 rounded-lg border text-left cursor-pointer transition-all ${isSelected ? 'border-purple-500 bg-purple-950/35 font-bold' : 'border-[#272B5C] bg-[#14162E]/75 hover:bg-[#181B38]'}`}
                        >
                          <p className={`font-bold text-[10px] ${isSelected ? 'text-purple-300' : 'text-slate-300'}`}>
                            {isSelected ? "✓ " : ""}{int.label}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tempo options */}
                <div>
                  <label className="text-[9px] font-bold text-indigo-300 block mb-1.5 uppercase tracking-wider">GEZİ TEMPOSU</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {TEMPOS.map((t) => {
                      const isActive = tempo === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setTempo(t.id)}
                          className={`flex flex-col items-start p-1.5 rounded-lg border cursor-pointer transition-all ${isActive ? 'border-purple-500 bg-purple-950/35 font-bold' : 'border-[#272B5C] bg-[#14162E]/75 hover:bg-[#181B38]'}`}
                        >
                          <p className="font-bold text-white text-[10px] leading-none">{t.label}</p>
                          <p className="text-[8px] text-slate-400 mt-0.5 line-clamp-1">{t.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Companions options */}
                <div>
                  <label className="text-[9px] font-bold text-indigo-300 block mb-1 uppercase tracking-wider">KİMİNLESİNİZ? (Birden Fazla Seçilebilir)</label>
                  <div className="grid grid-cols-4 gap-1">
                    {COMPANIONS.map((c) => {
                      const isActive = companions.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => toggleCompanion(c.id)}
                          className={`py-1 rounded-lg border text-center cursor-pointer transition-all text-[9.5px] font-medium ${isActive ? 'border-purple-500 bg-purple-950/45 text-purple-300 font-bold' : 'border-[#272B5C] bg-[#14162E]/75 text-slate-400 hover:bg-[#181B38]'}`}
                        >
                          {isActive ? "✓ " : ""}{c.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Accommodation input */}
                <div>
                  <label className="text-[9px] font-bold text-indigo-300 block mb-1 uppercase tracking-wider">KALACAĞINIZ KONAKLAMA ALANI (İsteğe Bağlı)</label>
                  <input
                    type="text"
                    placeholder="Örn: Kadıköy pansiyonları, otel ismi veya 'Öneri üret'..."
                    value={accommodation}
                    onChange={(e) => setAccommodation(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-[#2A2E5B] outline-hidden focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors bg-[#181B38] font-medium text-white placeholder-slate-400"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer wizard buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-[#23274E] shrink-0">
        <button
          onClick={handlePrev}
          disabled={step === 1 || isLoading}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl border uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors ${step === 1 || isLoading ? 'text-slate-600 bg-[#161833] cursor-not-allowed border-[#202347]' : 'text-slate-300 border-[#2A2E5B] hover:bg-[#1B1F44]'}`}
        >
          <ChevronLeft className="w-4 h-4" />
          Geri
        </button>

        <button
          onClick={handleNext}
          disabled={!isStepValid() || isLoading}
          className={`px-5 py-2.5 text-xs font-bold rounded-xl text-white uppercase tracking-widest flex items-center gap-1.5 cursor-pointer shadow-md transition-all ${!isStepValid() || isLoading ? 'bg-[#1D2146] text-slate-500 cursor-not-allowed shadow-none' : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 active:scale-[0.98]'}`}
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-4 w-4 text-white mr-1" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Hazırlanıyor...
            </>
          ) : (
            <>
              {step === 10 ? (
                <>
                  <Sparkles className="w-4 h-4 text-purple-200" />
                  ROTA OLUŞTUR!
                </>
              ) : (
                <>
                  İleri
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
