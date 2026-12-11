import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of Gemini client
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
      throw new Error("GEMINI_API_KEY environment variable is required.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// Coordinate baseline for cities to provide reasonable simulation positioning
const CITY_COORDINATES: Record<string, { lat: number; lng: number }> = {
  istanbul: { lat: 41.0082, lng: 28.9784 },
  ankara: { lat: 39.9334, lng: 32.8597 },
  izmir: { lat: 38.4237, lng: 27.1428 },
  antalya: { lat: 36.8969, lng: 30.7133 },
  bursa: { lat: 40.1826, lng: 29.0660 },
  canakkale: { lat: 40.1553, lng: 26.4142 },
  mugla: { lat: 37.2153, lng: 28.3636 },
};

// API Endpoint for generating travel plans
app.post("/api/plan", async (req, res) => {
  try {
    const {
      city_name,
      profile,
      days_count = 3,
      transit_modes = [],
      food_category = "Geleneksel Türk",
      interests = [],
      tempo = "Normal",
      companion = "Yalnız",
      accommodation = "",
      chat_history = [],
      message,
    } = req.body;

    if (!city_name && !message) {
      return res.status(400).json({ error: "Şehir ismi veya özel istek belirtmelisiniz." });
    }

    const ai = getGeminiClient();

    // Determine stop count dynamically
    let stopsPerDay = 3;
    if (tempo === "Rahat") stopsPerDay = 2;
    if (tempo === "Normal") stopsPerDay = 3;
    if (tempo === "Yoğun") stopsPerDay = 4;

    const totalStopsInRoute = Math.min(stopsPerDay * (Number(days_count) || 3), 10);

    // Build user profile context
    const profileContext = `
KULLANICI ADI/İSMİ: ${profile?.name || "Değerli Misafirimiz"}
ŞEHİR: ${city_name || "Belirtilmedi"}
GÜN SAYISI: ${days_count} Günlük Plan
YEMEK TERCİHİ (Kategori): ${food_category}
ULAŞIM SEÇENEKLERİ (Birden Fazla): ${Array.isArray(transit_modes) && transit_modes.length > 0 ? transit_modes.join(", ") : "Toplu Taşıma"}
KONAKLAMA BİLGİSİ: ${accommodation ? accommodation : "Yok / Asistan Öneri İstiyor"}
YOLCU PROFİLİ:
- Yaş: ${profile?.age || "Belirtilmedi"}
- Durum/İş: ${profile?.occupation || "Belirtilmedi"}
- Cinsiyet: ${profile?.gender || "Belirtilmedi"}
- Bütçe Seviyesi: ${req.body.budget || "Belirtilmedi"}
- İlgi Alanları: ${Array.isArray(interests) ? interests.join(", ") : "Belirtilmedi"}
- Tempo: ${tempo || "Normal"} (${totalStopsInRoute} toplam durak olmalı)
- Eşlikçi: ${companion || "Yalnız"}
- Dijital Tarz / İşletim Sistemi Tercihi: ${profile?.os_vibe || "Belirtilmedi"}
`;

    // System instruction for the travel agent
    const systemInstruction = `
Sen, "GezginAsistan" adında akıllı, sıcakkanlı ve profesyonel bir seyahat planlama asistanısın. Görevin, kullanıcılardan gelen kişisel bilgileri, konaklama yerini ve bütçe/yiyecek tercihlerini analiz ederek onlara birbirine alternatif 3 FARKLI ROTA SEÇENEĞİ üretmektir.

### COĞRAFİ VE LOGO KURALLAR:
1. Kullanıcı ismi mutlaka ${profile?.name || "Kullanıcı"} olarak kullanılmalı ve özet metinlerinde kendisine sıcak, samimi şekilde hitap edilmelidir. 
2. Rota Sayısı: Kesinlikle ve her zaman "route_options" içinde 3 farklı seyahat rota seçeneği (Seçenek 1, Seçenek 2, Seçenek 3) barındırmalısın.
   - Seçenek 1: "Klasik ve Popüler Noktalar Rotaları" (Şehrin en can alıcı turistik ve ikonik yerleşkeleri).
   - Seçenek 2: "Alternatif Rotalar ve Gizli Cevherler" (Sıra dışı mahalleler, şirin butik sokaklar, manzaralı gizli tepeler).
   - Seçenek 3: "Gurme, Tematik ve Sanat Odaklı Rota" (Kullanıcının seçtiği "${food_category}" yemek kategorisine göre şahane lezzet noktalarını ve sanatsal mekanları birleştiren rota).
3. Yemek Hassasiyeti: Kullanıcının seçtiği yemek kategorisi "${food_category}"dur. Yol üstü duraklar veya restoran önerileceğinde bu kategoriye tam uyum sağla. Ayrıca her duraktaki "alternative_restaurants" alanında civardaki en iyi 2 farklı restoran/kafe ismini spesifik olarak öner.
4. Ulaşım Entegrasyonu ve Hat Bilgisi: Ulaşımda kullanıcının seçtiği birden çok aracı (${Array.isArray(transit_modes) ? transit_modes.join(", ") : "Toplu Taşıma"}) harmanla. En önemlisi, kullanılan toplu taşıma için GERÇEK hat numaraları/isimlerini söyle (Örn: "M2 Hacıosman-Yenikapı Metrosu", "T1 Kabataş-Bağcılar Tramvay Hattı", "Karaköy Vapuru" veya "12A Otobüs Hattı" vb.). Hayali uydurma olmayan gerçek ulaşım hatlarını "transit_lines" hücresine yaz.
5. Konaklama Odağı: Eğer kullanıcı konaklama yeri belirtti ise (${accommodation || "Belirtilmedi"}), seyahate buradan nasıl başlanacağını ve akşam nasıl geri dönüleceğini rotada/özette tatlı dille açıkla. Eğer konaklama yeri belirtilmemiş ise veya "Öneri İstiyorum" niyetindeyse, bütçesine tam uyan harika bir otel/pansiyon önerisini summary_text içinde sun!
6. Ulaşım Durakları: Her durak için seyahat esnasında kullanılan, geçilen veya aktarma yapılan gerçek durak isimleri ve istasyonlar listesini 'transit_stops' dizisi olarak ver. Kesinlikle o şehre ait gerçek durak isimleri olsun. Örneğin: "Sultanahmet Tramvay İstasyonu", "Kabataş Vapur İskelesi" gibi.
7. Dijital İşletim Sistemi Yaşam Tarzı Ayarlaması: Kullanıcı tarafından seçilen "${profile?.os_vibe || "Belirtilmedi"}" işletim sistemi stili seyahat planının ve asistanın hitap tarzının havasını etkilemelidir:
   - "Windows": Son derece verimli, organize, zaman çizelgelerine ve her durağın pratik ve rasyonel bütçe dengesine odaklanan, sistemli bir seyahat planlaması sun.
   - "macOS": Sanatsal, son derece minimalist, göz alıcı derecede estetik modern sergi salonları, tasarım butikleri, şık 3. nesil kahveciler ve lüks detaylarla bezenmiş sofistike bir planla hitap et.
   - "Linux": Özgür ve hackleyici ruhlu! Kalabalıktan uzak sığınak kıvamında gizli geçitler, antik kütüphaneler, bağımsız kooperatif kahveciler, gizemli tüneller veya doğayla baş başa kalınacak kuytu mekanları ön plana çıkar.
   - "Android/iOS": Görsel zenginliği yüksek, ünlü Instagram/TikTok haritası fotoğraflama noktaları, can alıcı seyir terasları, meşhur trend caddeler ve anında hikaye paylaşmaya uygun eğlenceli, dinamik lokasyonlar üret.
8. WhatsApp Şablonu: Tasarlanan her seçeneğin kendi "whatsapp_message" alanını WhatsApp'tan aynen kopyalanıp gönderilecekmiş gibi bol emojili, pırıl pırıl, yıldız işaretli (* kalın) hazırlamalısın.
9. Coğrafi Dağılım: Durakların hepsi sırayla birbirine mantıklı mesafede olmalı ve her durağın gerçekçi enlem (latitude) ve boylam (longitude) değerlerini üretmelisin. (Örn: İstanbul Sultanahmet: ~41.005, ~28.978, Kadıköy: ~40.99, ~29.02).
`;

    // System formatting setup using Schema
    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        city_name: { type: Type.STRING, description: "Gezilen şehrin adı." },
        days_count: { type: Type.INTEGER, description: "Gezi planının gün sayısı." },
        user_name: { type: Type.STRING, description: "Yolcunun ismi." },
        selected_food_category: { type: Type.STRING, description: "Yemek tercihi." },
        accommodation_info: { type: Type.STRING, description: "Konaklama notu veya önerisi." },
        selected_route_id: { type: Type.INTEGER, description: "Default seçilecek rota seçeneği id (1, 2 veya 3)." },
        assistant_chat_response: { type: Type.STRING, description: "Kullanıcıya ismiyle hitap eden, yazışma geçmişine sadık, güncel sorusuna bizzat, samimi ve detaylı yanıt veren, rotaları sunan veya yapılan güncellemeleri anlatan cana yakın asistan mesajı." },
        route_options: {
          type: Type.ARRAY,
          description: "Kullanıcının arasından seçim yapabileceği 3 farklı rota seçeneği.",
          items: {
            type: Type.OBJECT,
            properties: {
              option_id: { type: Type.INTEGER, description: "Rota alternatif idsi (1, 2, 3)." },
              option_name: { type: Type.STRING, description: "Rotanın ismi (Örn: 'Sultanahmet'te Tarih Gezisi')." },
              summary_text: { type: Type.STRING, description: "Yolcuya ismiyle hitap eden, bu rotanın havasını anlatan samimi karşılama ve özet yazısı." },
              whatsapp_message: { type: Type.STRING, description: "Tüm rotayı ve saatleri içeren detaylı WhatsApp paylaşım şablonu." },
              itinerary: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    step: { type: Type.INTEGER, description: "Durak numarası." },
                    name: { type: Type.STRING, description: "Aktivite ya da mekan adı." },
                    vibe: { type: Type.STRING, description: "Mekan stili (Eğlenceli, Nostaljik, Otantik vb.)." },
                    description: { type: Type.STRING, description: "Bu durağın sürükleyici açıklaması ve orada ne yapılacağı." },
                    category: { type: Type.STRING, description: "Kategori (Tarih, Doğa, Gastronomi, Gece Hayatı, Sanat/Kültür, Alışveriş)." },
                    duration: { type: Type.STRING, description: "Geçirilecek süre, Örn: '2 Saat'." },
                    cost: { type: Type.STRING, description: "Maliyet (Örn: 'Ücretsiz', '50 ₺', 'Orta Seviye')." },
                    transportation_to_next: { type: Type.STRING, description: "Bir sonraki durağa nasıl intikal edileceği." },
                    transit_lines: { type: Type.STRING, description: "Kullanılması önerilen hat numaraları ve toplu taşıma isimleri (Örn: 'T1 Tramvayı ile Beyazıt durağı')." },
                    best_time: { type: Type.STRING, description: "Saat aralığı, Örn: '10:00 - 12:00'." },
                    latitude: { type: Type.NUMBER, description: "Gerçekçi enlem." },
                    longitude: { type: Type.NUMBER, description: "Gerçekçi boylam." },
                    alternative_restaurants: {
                      type: Type.ARRAY,
                      description: "Mekan yakınında yemek kategorisine uygun 2 alternatif restoran önerisi.",
                      items: { type: Type.STRING }
                    },
                    transit_stops: {
                      type: Type.ARRAY,
                      description: "Seyahat esnasında kullanılan, geçilen veya aktarma yapılan gerçek durak isimleri ve istasyonlar.",
                      items: { type: Type.STRING }
                    }
                  },
                  required: ["step", "name", "vibe", "description", "category", "duration", "cost", "transportation_to_next", "transit_lines", "best_time", "latitude", "longitude", "alternative_restaurants", "transit_stops"]
                }
              }
            },
            required: ["option_id", "option_name", "summary_text", "whatsapp_message", "itinerary"]
          }
        }
      },
      required: ["city_name", "days_count", "user_name", "selected_food_category", "selected_route_id", "assistant_chat_response", "route_options"]
    };

    // Format chat history for Gemini contents parameter
    const contents: any[] = [];
    
    // Add history from the client
    chat_history.forEach((h: any) => {
      contents.push({
        role: h.role === "user" ? "user" : "model",
        parts: [{ text: h.text }]
      });
    });

    // Add current user prompt/context
    const currentPrompt = `
Kullanıcı Tercihleri ve Profil Bilgisi:
${profileContext}

Sana İletilen Güncel Mesaj/Talep: ${message || `Bana harika bir ${city_name} planı oluştur.`}

Lütfen yukarıdaki sisteme, isimli özel hitaba ve GezginAsistan kurallarına tam olarak uyarak en güncel seyahat planını 3 FARKLI ROTA alternatifiyle ("route_options") birlikte JSON formatında sağla. Sohbet geçmişine sadık kal.
ÖZELLİKLE DİKKAT ET: "assistant_chat_response" alanı, kullanıcının en son ilettiği mesajdaki bizzat sorduğu soruları, talepleri veya şikayetleri doğrudan yanıtlamalıdır. Eğer kullanıcı sadece sohbet ediyorsa veya rota güncelleme ("bütçeyi düşür", "yeni yer ekle", "tempoyu azalt" gibi) talepleri istediyse, bu talepleri cevaplayan, rotada neler değiştirdiğini detaylı ve cana yakın bir Türkçe ile açıklayan bir mesaj yaz. Kullanıcıya ismiyle hitap et.
Ayrıca her durağın 5 şahane müşteri yorumunun ve civardaki alternatif tescilli yemek duraklarının olmasını unutma!
`;

    contents.push({
      role: "user",
      parts: [{ text: currentPrompt }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema,
        temperature: 0.7,
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Yapay zeka boş bir yanıt döndürdü.");
    }

    const payload = JSON.parse(resultText.trim());
    return res.json(payload);

  } catch (error: any) {
    console.error("Yapay Zeka planlama hatası:", error);
    return res.status(500).json({ error: error.message || "Yapay zeka servisi yanıt vermedi." });
  }
});

// Serve Frontend client
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[GezginAsistan] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
