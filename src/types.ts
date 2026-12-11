export interface TripReview {
  author: string;
  rating: number;
  text: string;
  date: string;
}

export interface TripStop {
  step: number;
  name: string;
  vibe: string;
  description: string;
  category: string; // Tarih, Doğa, Gastronomi, vb.
  duration: string;
  cost: string;
  transportation_to_next: string;
  transit_linesCode?: string; // Hangi hatların kullanılacağı simülasyonu
  transit_lines?: string; // Ulaşım hat bilgisi, örn. "M2 Hacıosman Metrosu, T1 Tramvayı"
  best_time: string;
  latitude: number;
  longitude: number;
  alternative_restaurants?: string[]; // Alternatif restoran önerileri
  transit_stops?: string[]; // Ulaşım esnasında biniş/iniş yapılan istasyon ve duraklar
  reviews?: TripReview[]; // 5 müşteri yorumu (isteğe bağlı)
}

export interface RouteOption {
  option_id: number;
  option_name: string;
  summary_text: string;
  itinerary: TripStop[];
  whatsapp_message: string;
}

export interface TravelPlan {
  city_name: string;
  days_count: number;
  user_name: string;
  selected_food_category: string;
  accommodation_info?: string;
  selected_route_id: number;
  route_options: RouteOption[];
  assistant_chat_response?: string;
  // Backwards compatibility root properties
  itinerary?: TripStop[];
  summary_text?: string;
  whatsapp_message?: string;
}

export interface UserProfile {
  name: string;
  age: number;
  occupation: string; // Öğrenci, Çalışan, Emekli, vb.
  gender: string;
  os_vibe?: string; // Windows, macOS, Linux, Android/iOS (Akıllı İşletim Profilleri)
}

export interface TravelPreferences {
  city_name: string;
  profile: UserProfile;
  days_count: number;
  budget: string; // Düşük/Sırt Çantalı, Orta/Konforlu, Yüksek/Premium
  transit_modes: string[]; // Birden fazla ulaşım seçeneği (M2 Metro, vapur, yürüyüş)
  food_category: string; // Geleneksel Türk, Fast Food, Fine Dining vb.
  interests: string[];
  tempo: string; // Rahat, Normal, Yoğun
  companion: string; // Yalnız, Çift, Arkadaş Grubu, Aile
  accommodation?: string; // Konaklama yeri (opsiyonel)
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'system';
  text: string;
  timestamp: Date;
  plan?: TravelPlan; // If this chat generated/updated a plan
}

