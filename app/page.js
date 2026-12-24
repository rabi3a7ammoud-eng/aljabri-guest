
"use client";

import { useState, useEffect } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";


const serviceIcons = [
  <svg key="cafe" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#C5A059" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
    <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
    <line x1="6" y1="2" x2="6" y2="4" />
    <line x1="10" y1="2" x2="10" y2="4" />
    <line x1="14" y1="2" x2="14" y2="4" />
  </svg>,
  <svg key="room" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#C5A059" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 4v16" />
    <path d="M2 8h18a2 2 0 0 1 2 2v10" />
    <path d="M2 17h20" />
    <path d="M6 8v9" />
  </svg>,
  <svg key="laundry" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#C5A059" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 7a2 2 0 1 0-2-2" />
    <path d="M12 7v2l8.5 5.5a1.5 1.5 0 0 1-.8 2.8H4.3a1.5 1.5 0 0 1-.8-2.8L12 9" />
  </svg>,
  <svg key="reception" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#C5A059" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
    <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
  </svg>,
  
<svg
  key="rating"
  width="84"
  height="48"
  viewBox="0 0 84 48"
  fill="none"
  stroke="#C5A059"
  strokeWidth="1.6"
  strokeLinecap="round"
  strokeLinejoin="round"
>
  <polygon points="14,13 17,21 25,21 19,26 21,35 14,30 7,35 9,26 3,21 11,21" />
  <polygon points="42,13 45,21 53,21 47,26 49,35 42,30 35,35 37,26 31,21 39,21" />
  <polygon points="70,13 73,21 81,21 75,26 77,35 70,30 63,35 65,26 59,21 67,21" />
</svg>,

    <svg
    key="wifi"
    width="48"
    height="48"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#C5A059"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M2 8.5a16 16 0 0 1 20 0" />
    <path d="M5 12a11 11 0 0 1 14 0" />
    <path d="M8.5 15.5a5.5 5.5 0 0 1 7 0" />
    <circle cx="12" cy="19" r="0.8" fill="#C5A059" stroke="none" />
  </svg>,

];

const translations = {
  "العربية": {
    dir: "rtl", arrow: "←", hotelName: "فندق الجابري",
   roomLabel: "غرفتك:", welcomeSmall: "مرحباً بك في",
    welcomeText: "أهلاً، كيف يمكننا خدمتك اليوم؟",
    servicesTag: "خدماتنا", 
    servicesSub: "كل ما تحتاجه أثناء إقامتك في مكان واحد",
    requestsTitle: "طلباتي الأخيرة",
    requestsSub: "ستظهر طلباتك هنا لمتابعة حالتها.",
    noRequests: "لا توجد طلبات",
    footerBrand: "فندق الجابري - AL-JABRI HOTEL",
    footerText: "نسعد بخدمتكم ونتمنى لكم إقامة سعيدة",
    continueBtn: "إرسال الطلب",
    services: [
      { title: "خدمات الكافيه", description: "تصفح المنتجات والأسعار وأرسل طلبك." },
      { title: "خدمات الغرف", description: "التنظيف والمناشف والمستلزمات." },
      { title: "خدمات المغسلة", description: "خدمات الغسيل والكي." },
      { title: "التواصل مع الاستقبال", description: "نحن هنا لمساعدتك." },
      { title: "تقييم الإقامة", description: "شاركنا رأيك في تجربتك." },
      { title: "خدمات الواي فاي", description: "بيانات الاتصال بالشبكة." }
    ]
  },
  "English": {
    dir: "ltr", arrow: "→", hotelName: "AL-JABRI HOTEL",
    roomLabel: "Your Room: 305", welcomeSmall: "Welcome to",
    welcomeText: "We are delighted with your stay. How can we serve you today?",
    servicesTag: "Our Services", servicesHeading: "Services & Amenities",
    servicesSub: "Everything you need during your stay in one place",
    requestsTitle: "My Recent Requests",
    requestsSub: "Your requests will appear here.",
    noRequests: "No requests",
    footerBrand: "فندق الجابري - AL-JABRI HOTEL",
    footerText: "We wish you a pleasant stay",
    continueBtn: "Submit Request",
    services: [
      { title: "Cafe Services", description: "Browse products and send your order." },
      { title: "Room Services", description: "Housekeeping, towels, and amenities." },
      { title: "Laundry Services", description: "Washing and ironing services." },
      { title: "Contact Reception", description: "We are here to help you." },
      { title: "Rate Your Stay", description: "Share your feedback." },
      { title: "Wi-Fi Services", description: "Network connection details." }
    ]
  },
  "Français": {
    dir: "ltr", arrow: "→", hotelName: "HÔTEL AL-JABRI",
    roomLabel: "Votre Chambre : 305", welcomeSmall: "Bienvenue à",
    welcomeText: "Ravis de votre séjour. Comment pouvons-nous vous aider ?",
    servicesTag: "Nos Services", servicesHeading: "Services & Équipements",
    servicesSub: "Tout ce dont vous avez besoin pendant votre séjour",
    requestsTitle: "Mes Demandes Récentes",
    requestsSub: "Vos demandes apparaîtront ici.",
    noRequests: "Aucune demande",
    footerBrand: "فندق الجابري - AL-JABRI HOTEL",
    footerText: "Nous vous souhaitons un agréable séjour",
    continueBtn: "Envoyer",
    services: [
      { title: "Services Café", description: "Consultez les produits et commandez." },
      { title: "Service en Chambre", description: "Ménage, serviettes et articles." },
      { title: "Blanchisserie", description: "Lavage et repassage." },
      { title: "Contacter la Réception", description: "Nous sommes là pour vous aider." },
      { title: "Évaluer le Séjour", description: "Partagez votre avis." },
      { title: "Services Wi-Fi", description: "Informations de connexion." }
    ]
  },
  "Bahasa Indonesia": {
    dir: "ltr", arrow: "→", hotelName: "HOTEL AL-JABRI",
    roomLabel: "Kamar Anda: 305", welcomeSmall: "Selamat datang di",
    welcomeText: "Kami senang atas kunjungan Anda. Ada yang bisa kami bantu?",
    servicesTag: "Layanan Kami", servicesHeading: "Layanan & Fasilitas",
    servicesSub: "Semua yang Anda butuhkan selama menginap",
    requestsTitle: "Permintaan Terakhir Saya",
    requestsSub: "Permintaan Anda akan muncul di sini.",
    noRequests: "Tidak ada permintaan",
    footerBrand: "فندق الجابري - AL-JABRI HOTEL",
    footerText: "Semoga masa inap Anda menyenangkan",
    continueBtn: "Kirim Permintaan",
    services: [
      { title: "Layanan Kafe", description: "Lihat produk dan kirim pesanan." },
      { title: "Layanan Kamar", description: "Pembersihan, handuk, dan perlengkapan." },
      { title: "Layanan Binatu", description: "Layanan cuci dan setrika." },
      { title: "Hubungi Resepsionis", description: "Kami siap membantu Anda." },
      { title: "Beri Penilaian", description: "Bagikan pendapat Anda." },
      { title: "Layanan Wi-Fi", description: "Detail koneksi jaringan." }
    ]
  },
  "Türkçe": {
    dir: "ltr", arrow: "→", hotelName: "AL-JABRI OTEL",
    roomLabel: "Odanız: 305", welcomeSmall: "Hoş geldiniz",
    welcomeText: "Konaklamanız boyunca size nasıl yardımcı olabiliriz?",
    servicesTag: "Hizmetlerimiz", servicesHeading: "Hizmetler ve Olanaklar",
    servicesSub: "Konaklamanız boyunca ihtiyacınız olan her şey",
    requestsTitle: "Son Taleplerim",
    requestsSub: "Talepleriniz burada görünecektir.",
    noRequests: "Talep yok",
    footerBrand: "فندق الجابري - AL-JABRI HOTEL",
    footerText: "İyi konaklamalar dileriz",
    continueBtn: "Gönder",
    services: [
      { title: "Kafe Hizmetleri", description: "Ürünleri inceleyin ve sipariş verin." },
      { title: "Oda Servisi", description: "Temizlik, havlu ve oda malzemeleri." },
      { title: "Çamaşırhane", description: "Yıkama ve ütüleme hizmetleri." },
      { title: "Resepsiyon ile İletişim", description: "Size yardımcı olmak için buradayız." },
      { title: "Konaklamayı Değerlendir", description: "Görüşlerinizi paylaşın." },
      { title: "Wi-Fi Hizmetleri", description: "Ağ bağlantı bilgileri." }
    ]
  },
  "O‘zbek": {
    dir: "ltr", arrow: "→", hotelName: "AL-JABRI MEHMONXONASI",
    roomLabel: "Xonangiz: 305", welcomeSmall: "Xush kelibsiz",
    welcomeText: "Bugun sizga qanday yordam bera olamiz?",
    servicesTag: "Xizmatlarimiz", servicesHeading: "Xizmatlar va Qulayliklar",
    servicesSub: "Mehmonxonada kerak bo‘ladigan barcha xizmatlar",
    requestsTitle: "So‘nggi So‘rovlarim",
    requestsSub: "So‘rovlaringiz shu yerda ko‘rinadi.",
    noRequests: "So‘rovlar yo‘q",
    footerBrand: "فندق الجابري - AL-JABRI HOTEL",
    footerText: "Maroqli hordiq tilaymiz",
    continueBtn: "Yuborish",
    services: [
      { title: "Kafe Xizmatlari", description: "Mahsulotlarni ko‘ring va buyurtma bering." },
      { title: "Xona Xizmatlari", description: "Tozalash, sochiqlar va jihozlar." },
      { title: "Kir Yuvish Xizmati", description: "Kir yuvish va dazmollash." },
      { title: "Qabulxona bilan Aloqa", description: "Biz sizga yordam beramiz." },
      { title: "Tashrifni Baholash", description: "Fikringizni bildiring." },
      { title: "Wi-Fi Xizmatlari", description: "Tarmoqqa ulanish ma’lumotlari." }
    ]
  }
};

const inputStyle = {
  width: "100%",
  padding: "12px",
  border: "1px solid #e5dfd2",
  borderRadius: "9px",
  marginTop: "6px",
  marginBottom: "14px",
  fontSize: "15px",
  background: "#fff",
  color: "#333",
  boxSizing: "border-box"
};

const actionStyle = {
  background: "#C5A059",
  color: "#fff",
  border: "none",
  borderRadius: "9px",
  padding: "11px 18px",
  cursor: "pointer",
  fontSize: "15px"
};

export default function Home() {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [language, setLanguage] = useState("العربية");
const [roomNumber, setRoomNumber] = useState("");
const [roomToken, setRoomToken] = useState("");

useEffect(() => {
  const params = new URLSearchParams(window.location.search);

  const room = params.get("room");
  const token = params.get("token");

  setRoomNumber(room || "");
  setRoomToken(token || "");
}, []);

useEffect(() => {
  if (!roomNumber || !roomToken) return;

  async function fetchRecentRequests() {
    try {
      const response = await fetch(
        `${API}/guest-requests?room_number=${encodeURIComponent(roomNumber)}`,
        {
          headers: {
            Accept: "application/json",
            "X-Guest-Token": roomToken,
          },
        }
      );

      if (!response.ok) throw new Error("Failed to fetch requests");

      const data = await response.json();

      setRecentRequests(
        (data.data || []).map((request) => ({
          title: request.service,
          details: request.details,
          status: {
            pending: "جديد",
            in_progress: "قيد التنفيذ",
            completed: "مكتمل",
            cancelled: "ملغي",
          }[request.status] || request.status,
        }))
      );
    } catch (error) {
      console.error("تعذر تحميل الطلبات:", error);
    }
  }

  fetchRecentRequests();
}, [roomNumber, roomToken]);

  const [apiServices, setApiServices] = useState([]);
  const [wifiSettings, setWifiSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  const [cart, setCart] = useState({});
  const [cafeNotes, setCafeNotes] = useState("");
  const [requestChoice, setRequestChoice] = useState("");
  const [requestDetails, setRequestDetails] = useState("");
  const [laundryQuantities, setLaundryQuantities] = useState({});
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [recentRequests, setRecentRequests] = useState([]);
  const [rating, setRating] = useState(0);
const [reviewComment, setReviewComment] = useState("");

  const t = translations[language] || translations["العربية"];
  const selectedService = selectedIndex !== null ? t.services[selectedIndex] : null;

  useEffect(() => {
    async function fetchServices() {
      try {
        const response = await fetch(`${API}/services`);
        if (!response.ok) throw new Error("Failed to fetch services");
        const data = await response.json();
        setApiServices(data.data || []);
      } catch (error) {
        console.error(error);
        setApiError("تعذر تحميل منتجات الكافيه. تأكدي من تشغيل Laravel.");
      } finally {
        setLoading(false);
      }
    }
    fetchServices();
  }, []);

  useEffect(() => {
  async function fetchWifiSettings() {
    try {
      const response = await fetch(`${API}/wifi`);
      if (!response.ok) throw new Error("Failed to fetch WiFi settings");

      const data = await response.json();
      setWifiSettings(data.data || null);
    } catch (error) {
      console.error("WiFi settings error:", error);
    }
  }

  fetchWifiSettings();
}, []);

  function changeQuantity(id, amount) {
    setCart((current) => {
      const next = { ...current };
      const quantity = (next[id] || 0) + amount;
      if (quantity <= 0) delete next[id];
      else next[id] = quantity;
      return next;
    });
  }

  const cartItems = apiServices
    .filter((item) => item.category === "cafe" && cart[item.id])
    .map((item) => ({ ...item, quantity: cart[item.id] }));

  const cartTotal = cartItems.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  async function sendCafeOrder() {
  if (!cartItems.length) {
    setFeedback("أضيفي منتجًا واحدًا على الأقل إلى السلة.");
    return;
  }

  if (!roomNumber || !roomToken) {
    setFeedback("تعذر التحقق من الغرفة. يرجى مسح رمز QR مرة أخرى.");
    return;
  }

  setBusy(true);
  setFeedback("");

  try {
    const response = await fetch(`${API}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Guest-Token": roomToken,
      },
      body: JSON.stringify({
        room_number: roomNumber,
        department: "cafe",
        items: cartItems.map((item) => ({
          name: item.name,
          quantity: item.quantity
        })),
        notes: cafeNotes
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "تعذر إرسال الطلب");
    }

    setRecentRequests((items) => [
      { title: "طلب الكافيه", details: `الإجمالي: ${cartTotal} ر.س`, status: "تم الإرسال" },
      ...items
    ]);

    setCart({});
    setCafeNotes("");
    setFeedback("تم إرسال طلبك بنجاح.");

  } catch (error) {
    setFeedback(error.message || "حدث خطأ أثناء إرسال الطلب.");
  } finally {
    setBusy(false);
  }
}

 async function sendGeneralRequest(serviceName, details) {
  if (!details.trim()) {
    setFeedback("فضلاً اكتبي تفاصيل الطلب.");
    return;
  }

  if (!roomNumber || !roomToken) {
    setFeedback("تعذر التحقق من الغرفة. يرجى مسح رمز QR مرة أخرى.");
    return;
  }

  setBusy(true);
  setFeedback("");

  try {
    const response = await fetch(`${API}/requests`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Guest-Token": roomToken,
      },
      body: JSON.stringify({
        room_number: roomNumber,
        service: serviceName,
        details
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "تعذر إرسال الطلب");
    }

    const historyResponse = await fetch(
      `${API}/guest-requests?room_number=${encodeURIComponent(roomNumber)}`,
      {
        headers: {
          Accept: "application/json",
          "X-Guest-Token": roomToken,
        },
      }
    );

    if (!historyResponse.ok) {
      throw new Error("تم إرسال الطلب، لكن تعذر تحديث سجل الطلبات.");
    }

    const historyData = await historyResponse.json();

    setRecentRequests(
      (historyData.data || []).map((request) => ({
        title: request.service,
        details: request.details,
        status: {
          pending: "جديد",
          in_progress: "قيد التنفيذ",
          completed: "مكتمل",
          cancelled: "ملغي",
        }[request.status] || request.status,
      }))
    );

    setRequestChoice("");
    setRequestDetails("");
    setFeedback("تم إرسال طلبك بنجاح.");

  } catch (error) {
    setFeedback(error.message || "حدث خطأ أثناء إرسال الطلب.");
  } finally {
    setBusy(false);
  }
}

async function sendReview() {
  if (!rating) {
    setFeedback("فضلاً اختاري عدد النجوم.");
    return;
  }

  setBusy(true);
  setFeedback("");

  try {
    const response = await fetch(`${API}/reviews`, {
      method: "POST",
     headers: {
  "Content-Type": "application/json",
  Accept: "application/json",
  "X-Guest-Token": roomToken
},
      body: JSON.stringify({
        room_number: roomNumber,
        rating: rating,
        comment: reviewComment
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "تعذر إرسال التقييم");
    }

    setFeedback("تم إرسال تقييمك بنجاح، شكرًا لك.");
    setRating(0);
    setReviewComment("");
  } catch (error) {
    setFeedback(error.message || "حدث خطأ أثناء إرسال التقييم.");
  } finally {
    setBusy(false);
  }
}

function openService(index) {

  setSelectedIndex(index);
  setFeedback("");
  setRequestChoice("");
  setRequestDetails("");
}

  function closeModal() {
    setSelectedIndex(null);
    setFeedback("");
  }

  return (
    <main dir={t.dir}>
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">♛</div>
          <div>
            <h2>{t.hotelName}</h2>
            <span>AL-JABRI HOTEL</span>
          </div>
        </div>

      <div className="language-selector">
  <select
    value={language}
    onChange={(e) => setLanguage(e.target.value)}
    aria-label="اختيار اللغة"
  >
    <option value="العربية">العربية</option>
    <option value="English">English</option>
    <option value="Français">Français</option>
    <option value="Bahasa Indonesia">Bahasa Indonesia</option>
    <option value="Türkçe">Türkçe</option>
    <option value="O‘zbek">O‘zbek</option>
  </select>
</div>
      </header>

      <section className="welcome">
       <div className="welcome-content">
  <h1>أهلاً، كيف يمكننا خدمتك اليوم؟</h1>
</div>
      </section>

      <section className="services-section">
        <div className="section-heading">
          <span>{t.servicesTag}</span>
          <h2>{t.servicesHeading}</h2>
          <p>{t.servicesSub}</p>
        </div>

        <div className="services-grid">
          {t.services.map((service, index) => (
            <button
              className="service-card"
              key={index}
              onClick={() => openService(index)}
            >
              <span className="service-icon">{serviceIcons[index]}</span>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <span className="card-arrow">{t.arrow}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="requests">
        <div>
          <h3>{t.requestsTitle}</h3>
          <p>{t.requestsSub}</p>
          {recentRequests.map((request, index) => (
            <div key={index} style={{ padding: "9px 0", borderBottom: "1px solid #eee" }}>
              <strong>{request.title}</strong>
              <p style={{ margin: "4px 0", fontSize: "13px" }}>{request.details}</p>
              <span style={{ color: "#54835c", fontSize: "12px" }}>{request.status}</span>
            </div>
          ))}
        </div>
        {!recentRequests.length && (
          <span className="request-status">{t.noRequests}</span>
        )}
      </section>

      <footer>
        <div className="footer-brand">{t.footerBrand}</div>
        <p>{t.footerText}</p>
      </footer>

      {selectedService && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="close-button" onClick={closeModal}>✕</button>

            <div className="modal-icon">{serviceIcons[selectedIndex]}</div>
            <h2>{selectedService.title}</h2>

           <div style={{ width: "100%", textAlign: "right", marginBottom: "15px" }}>
  {roomNumber ? (
    <p>
      غرفتك: <strong>{roomNumber}</strong>
    </p>
  ) : (
    <p>يرجى مسح رمز QR الخاص بغرفتك للمتابعة.</p>
  )}


              {selectedIndex === 0 && (
                <>
                  <h3 style={{ marginBottom: "12px" }}>قائمة منتجات الكافيه</h3>

                  {loading && <p>جاري تحميل المنتجات...</p>}
                  {apiError && <p style={{ color: "red" }}>{apiError}</p>}

                  {!loading && !apiError && apiServices.filter((item) => item.category === "cafe").length === 0 && (
                    <p>لا توجد منتجات متاحة حاليًا.</p>
                  )}

                  {apiServices
                   .filter((item) => item.category === "cafe" && Number(item.is_active) === 1)
                    .map((item) => (
                      <div
                        key={item.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "10px",
                          padding: "12px",
                          marginBottom: "8px",
                          border: "1px solid #e5dfd2",
                          borderRadius: "10px"
                        }}
                      >
                        <div>
                          <strong>{item.name}</strong>
                          <div style={{ color: "#9b7b42", marginTop: "4px" }}>
                            {item.price} ر.س
                          </div>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                          <button style={actionStyle} onClick={() => changeQuantity(item.id, -1)}>−</button>
                          <strong>{cart[item.id] || 0}</strong>
                          <button style={actionStyle} onClick={() => changeQuantity(item.id, 1)}>+</button>
                        </div>
                      </div>
                    ))}

                  <h3 style={{ marginTop: "20px" }}>سلة الطلب</h3>
                  {!cartItems.length && <p style={{ color: "#888" }}>السلة فارغة، أضيفي المنتجات المطلوبة.</p>}

                  {cartItems.map((item) => (
                    <div key={item.id} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}>
                      <span>{item.name} × {item.quantity}</span>
                      <strong>{Number(item.price) * item.quantity} ر.س</strong>
                    </div>
                  ))}

                  <div style={{ borderTop: "1px solid #ddd", paddingTop: "12px", marginTop: "10px" }}>
                    <strong>الإجمالي: {cartTotal.toFixed(2)} ر.س</strong>
                  </div>

                  <label style={{ display: "block", marginTop: "15px" }}>ملاحظات إضافية</label>
                  <textarea
                    style={{ ...inputStyle, minHeight: "75px" }}
                    value={cafeNotes}
                    onChange={(e) => setCafeNotes(e.target.value)}
                    placeholder="أي ملاحظات على الطلب..."
                  />

                  <button className="main-button" style={{ width: "100%" }} disabled={busy} onClick={sendCafeOrder}>
                    {busy ? "جاري الإرسال..." : "تأكيد وإرسال الطلب"}
                  </button>
                </>
              )}

              {selectedIndex === 1 && (
                <>
                  <p>اختر الخدمة التي تحتاجها:</p>
                  <select style={inputStyle} value={requestChoice} onChange={(e) => setRequestChoice(e.target.value)}>
                    <option value="">اختيار الخدمة</option>
                    <option value="تنظيف الغرفة">تنظيف الغرفة</option>
                    <option value="طلب مناشف إضافية">مناشف إضافية</option>
                    <option value="طلب مستلزمات">مستلزمات إضافية</option>
                    <option value="ترتيب السرير">ترتيب السرير</option>
                    <option value="طلب آخر">طلب آخر</option>
                  </select>
                  <label>تفاصيل الطلب</label>
                  <textarea
                    style={{ ...inputStyle, minHeight: "90px" }}
                    value={requestDetails}
                    onChange={(e) => setRequestDetails(e.target.value)}
                    placeholder="اكتبي أي تفاصيل إضافية..."
                  />
                  <button
                    className="main-button"
                    style={{ width: "100%" }}
                    disabled={busy || !requestChoice}
                    onClick={() => sendGeneralRequest("room_service", `${requestChoice}: ${requestDetails}`)}
                  >
                    {busy ? "جاري الإرسال..." : "إرسال الطلب"}
                  </button>
                </>
              )}

             
{selectedIndex === 2 && (
  <>
    <p>اختر خدمات المغسلة وحدد الكمية:</p>

    {apiServices
      .filter(
        (service) =>
          service.category === "laundry" && service.is_active
      )
      .map((service) => (
        <div
          key={service.id}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            marginBottom: "12px",
            padding: "12px",
            border: "1px solid #ddd",
            borderRadius: "10px",
          }}
        >
          <div>
            <strong>{service.name}</strong>
            <p style={{ margin: "5px 0" }}>
              {Number(service.price).toFixed(2)} ريال
            </p>
          </div>

          <input
            type="number"
            min="0"
            style={{ ...inputStyle, width: "75px" }}
            value={laundryQuantities[service.id] || ""}
            placeholder="الكمية"
            onChange={(e) =>
              setLaundryQuantities((prev) => ({
                ...prev,
                [service.id]: Math.max(0, Number(e.target.value)),
              }))
            }
          />
        </div>
      ))}

    {(() => {
      const selectedItems = apiServices.filter(
        (service) =>
          service.category === "laundry" &&
          service.is_active &&
          Number(laundryQuantities[service.id]) > 0
      );

      const total = selectedItems.reduce(
        (sum, service) =>
          sum +
          Number(service.price) *
            Number(laundryQuantities[service.id]),
        0
      );

      return (
        <>
          <p>
            الإجمالي: <strong>{total.toFixed(2)} ريال</strong>
          </p>

          <label>ملاحظات إضافية</label>
          <textarea
            style={{ ...inputStyle, minHeight: "90px" }}
            value={requestDetails}
            onChange={(e) => setRequestDetails(e.target.value)}
            placeholder="أي تفاصيل إضافية..."
          />

          <button
            className="main-button"
            style={{ width: "100%" }}
            disabled={busy || selectedItems.length === 0}
            onClick={() => {
              const details = selectedItems
                .map(
                  (service) =>
                    `${service.name} × ${laundryQuantities[service.id]} = ${
                      Number(service.price) *
                      Number(laundryQuantities[service.id])
                    } ريال`
                )
                .join("، ");

              sendGeneralRequest(
                "laundry",
                `${details} | الإجمالي: ${total.toFixed(2)} ريال | ملاحظات: ${requestDetails}`
              );

              setLaundryQuantities({});
              setRequestDetails("");
            }}
          >
            {busy ? "جاري الإرسال..." : "إرسال طلب المغسلة"}
          </button>
        </>
      );
    })()}
  </>
)}


              {selectedIndex === 3 && (
  <>
    <p>كيف يمكن لفريق الاستقبال مساعدتك؟</p>

    <a
      href="tel:0500000000"
      className="main-button"
      style={{
        display: "block",
        textAlign: "center",
        textDecoration: "none",
        width: "100%",
        boxSizing: "border-box",
        marginBottom: "18px"
      }}
    >
      ☎ اتصال بالاستقبال
    </a>

    <p>أو أرسل طلبك من هنا:</p>

    <select
      style={inputStyle}
      value={requestChoice}
      onChange={(e) => setRequestChoice(e.target.value)}
    >
      <option value="">اختيار نوع المساعدة</option>
      <option value="استفسار">استفسار</option>
      <option value="مساعدة داخل الغرفة">مساعدة داخل الغرفة</option>
      <option value="مشكلة في الغرفة">الإبلاغ عن مشكلة</option>
      <option value="طلب آخر">طلب آخر</option>
    </select>

    <label>اكتب رسالتك</label>
    <textarea
      style={{ ...inputStyle, minHeight: "90px" }}
      value={requestDetails}
      onChange={(e) => setRequestDetails(e.target.value)}
      placeholder="كيف يمكننا مساعدتك؟"
    />

    <button
      className="main-button"
      style={{ width: "100%" }}
      disabled={busy || !requestChoice}
      onClick={() =>
        sendGeneralRequest(
          "reception",
          `${requestChoice}: ${requestDetails}`
        )
      }
    >
      {busy ? "جاري الإرسال..." : "إرسال إلى الاستقبال"}
    </button>
  </>
)}

 
{selectedIndex === 4 && (
  <div style={{ textAlign: "center", padding: "15px" }}>
    <div style={{ borderTop: "1px solid #eee", paddingTop: "20px", marginTop: "10px", textAlign: "center" }}>
      <h3 style={{ color: "#A8874D", marginBottom: "12px" }}>
        تقييمات ضيوفنا ✨
      </h3>

      <p style={{ lineHeight: "1.9", marginBottom: "18px" }}>
        ممتنون لكل ضيف أقام في فندق الجابري وأسعدنا بتقييمه،
        وجودكم يصنع الفارق، وثقتكم دافعنا للأفضل دائمًا.
      </p>

      <div style={{
        background: "#faf7f0",
        borderRadius: "10px",
        padding: "15px",
        marginBottom: "18px"
      }}>
        <strong style={{ color: "#A8874D", fontSize: "18px" }}>
          ثقة 224 ضيفًا • تقييم 4.1 ★
        </strong>
      </div>

      <a
        href="https://maps.app.goo.gl/z6Ky2dY4key8EdsNA?g_st=ic"
        target="_blank"
        rel="noopener noreferrer"
        className="main-button"
        style={{
          display: "block",
          textDecoration: "none",
          textAlign: "center",
          width: "100%",
          boxSizing: "border-box"
        }}
      >
        شاركنا تقييمك على Google Maps
      </a>
    </div>
  </div>
)}


             {selectedIndex === 5 && (
  <div style={{ textAlign: "center", padding: "15px" }}>
    <h3>بيانات شبكة Wi-Fi</h3>

    <p style={{ marginTop: "15px" }}>اسم الشبكة</p>
    <strong style={{ fontSize: "18px" }}>
      {wifiSettings?.network_name || "غير متوفر"}
    </strong>

    <p style={{ marginTop: "18px" }}>كلمة المرور</p>
    <strong style={{ fontSize: "18px" }}>
      {wifiSettings?.password || "غير متوفر"}
    </strong>

    <button
      style={{ ...actionStyle, display: "block", margin: "20px auto 0" }}
      onClick={() => {
        if (wifiSettings?.password) {
          navigator.clipboard?.writeText(wifiSettings.password);
          setFeedback("تم نسخ كلمة المرور.");
        }
      }}
      disabled={!wifiSettings?.password}
    >
      نسخ كلمة المرور
    </button>
  </div>
)}

              {feedback && (
                <p style={{
                  marginTop: "15px",
                  padding: "12px",
                  borderRadius: "8px",
                  background: feedback.includes("بنجاح") || feedback.includes("نسخ") ? "#edf7ed" : "#fff2ed",
                  color: feedback.includes("بنجاح") || feedback.includes("نسخ") ? "#28733b" : "#a33"
                }}>
                  {feedback}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
