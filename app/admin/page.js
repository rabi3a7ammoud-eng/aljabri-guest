
"use client";

import styles from "./admin.module.css";
import { useEffect, useMemo, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

const statusOptions = ["جديد", "قيد التجهيز", "مكتمل", "ملغي"];

const statusToApi = {
  "جديد": "pending",
  "قيد التجهيز": "in_progress",
  "مكتمل": "completed",
  "ملغي": "cancelled",
};

const statusFromApi = {
  pending: "جديد",
  in_progress: "قيد التجهيز",
  completed: "مكتمل",
  cancelled: "ملغي",
};

function formatOrder(order) {
  const items = Array.isArray(order.items) ? order.items : [];

  return {
    id: String(order.id),
    key: `order-${order.id}`,
    apiId: order.id,
    type: "order",
    room: order.room_number,
    guest: `النزيل — غرفة ${order.room_number}`,
    item: items.length
      ? items.map((item) => `${item.name} × ${item.quantity}`).join("، ")
      : "طلب خدمات",
    time: order.created_at
      ? new Date(order.created_at).toLocaleString("ar-SA")
      : "",
    createdAt: order.created_at || "",
    total: Number(order.total_price || 0),
    status: statusFromApi[order.status] || "جديد",
    reference: `JG-${String(order.id).padStart(4, "0")}`,
  };
}

function formatGuestRequest(request) {
  const details = request.details ? ` — ${request.details}` : "";

  return {
    id: String(request.id),
    key: `request-${request.id}`,
    apiId: request.id,
    type: "request",
    room: request.room_number,
    guest: `النزيل — غرفة ${request.room_number}`,
    item: `${request.service || "طلب خدمة"}${details}`,
    time: request.created_at
      ? new Date(request.created_at).toLocaleString("ar-SA")
      : "",
    createdAt: request.created_at || "",
    total: 0,
    status: statusFromApi[request.status] || "جديد",
    reference: `JR-${String(request.id).padStart(4, "0")}`,
  };
}

function formatService(service) {
  return {
    id: service.id,
    name: service.name || "",
    category: service.category || "",
    description: service.description || "",
    price:
      service.price === null || service.price === undefined
        ? ""
        : String(service.price),
    active:
      service.is_active === true ||
      service.is_active === 1 ||
      service.is_active === "1" ||
      service.is_active === "true",
  };
}

function displayPrice(price) {
  if (price === null || price === undefined || price === "") {
    return "حسب الطلب";
  }

  const number = Number(price);

  if (Number.isNaN(number)) return `${price} ر.س`;
  if (number === 0) return "مجانية";

  return `${number} ر.س`;
}

export default function AdminPage() {
  const [section, setSection] = useState("overview");
  const [orders, setOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
const [showNotifications, setShowNotifications] = useState(false);
  const [services, setServices] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [roomQr, setRoomQr] = useState("");
  const [loadingQrId, setLoadingQrId] = useState(null);
  const [qrRoomId, setQrRoomId] = useState(null);
  const [qrError, setQrError] = useState("");
  const [qrDebug, setQrDebug] = useState("");

  const [reviews, setReviews] = useState([]);
const [loadingReviews, setLoadingReviews] = useState(false);

const [googleReviewUrl, setGoogleReviewUrl] = useState("");
const [savingReviewUrl, setSavingReviewUrl] = useState(false);

  const [filter, setFilter] = useState("الكل");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");

  const [token, setToken] = useState("");

  const blobToDataUrl = (blob) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("تعذر قراءة صورة QR."));
      reader.readAsDataURL(blob);
    });

  const svgToDataUrl = (raw) => {
    const svgStart = raw.indexOf("<svg");
    let svg = svgStart > 0 ? raw.slice(svgStart) : raw;
    if (!/xmlns\s*=/.test(svg)) {
      svg = svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  };

  const findPngSignature = (bytes) => {
    const limit = Math.min(bytes.length - 8, 64);
    for (let i = 0; i <= limit; i++) {
      if (
        bytes[i] === 0x89 &&
        bytes[i + 1] === 0x50 &&
        bytes[i + 2] === 0x4e &&
        bytes[i + 3] === 0x47 &&
        bytes[i + 4] === 0x0d &&
        bytes[i + 5] === 0x0a &&
        bytes[i + 6] === 0x1a &&
        bytes[i + 7] === 0x0a
      ) {
        return i;
      }
    }
    return -1;
  };

  const generateRoomQr = async (roomId) => {
    try {
      setLoadingQrId(roomId);
      setQrRoomId(roomId);
      setQrError("");
      setQrDebug("");
      setApiError("");
      setRoomQr("");

      const response = await fetch(`${API_URL}/rooms/${roomId}/qr`, {
        headers: {
          Accept: "image/png, image/svg+xml, application/json, */*",
          Authorization: `Bearer ${token}`,
        },
      });

      const contentType = (
        response.headers.get("content-type") || ""
      ).toLowerCase();

      if (!response.ok) {
        let message = `تعذر إصدار QR Code (HTTP ${response.status}).`;
        try {
          if (contentType.includes("application/json")) {
            const errJson = await response.json();
            if (errJson?.message) message = errJson.message;
          }
        } catch {}
        throw new Error(message);
      }

      const buffer = await response.arrayBuffer();
      if (!buffer.byteLength) {
        throw new Error("الخادم أرجع صورة QR فارغة.");
      }

      const bytes = new Uint8Array(buffer);
      const hexHead = Array.from(bytes.slice(0, 12))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join(" ");
      const text = new TextDecoder().decode(buffer).trim();
      const debugInfo = `type=${contentType || "none"}, bytes=${buffer.byteLength}, hex=${hexHead}, text=${text.slice(0, 80)}`;
      setQrDebug(debugInfo);
      console.log("QR debug:", debugInfo);

      const pngOffset = findPngSignature(bytes);
      if (pngOffset !== -1) {
        const pngSlice = pngOffset === 0 ? buffer : buffer.slice(pngOffset);
        const dataUrl = await blobToDataUrl(
          new Blob([pngSlice], { type: "image/png" })
        );
        setRoomQr(dataUrl);
        return;
      }

      const isJpeg =
        bytes.length >= 3 &&
        bytes[0] === 0xff &&
        bytes[1] === 0xd8 &&
        bytes[2] === 0xff;
      if (isJpeg) {
        const dataUrl = await blobToDataUrl(
          new Blob([buffer], { type: "image/jpeg" })
        );
        setRoomQr(dataUrl);
        return;
      }

      if (text.includes("<svg")) {
        setRoomQr(svgToDataUrl(text));
        return;
      }

      if (text.startsWith("data:image/")) {
        setRoomQr(text);
        return;
      }

      if (text.startsWith("iVBORw0KGgo")) {
        setRoomQr(`data:image/png;base64,${text}`);
        return;
      }

      if (
        contentType.includes("application/json") ||
        text.startsWith("{") ||
        text.startsWith("[")
      ) {
        const json = JSON.parse(text);
        const payload = json?.data ?? json;
        const candidate =
          typeof payload === "string"
            ? payload
            : payload?.qr ||
              payload?.qr_code ||
              payload?.qrcode ||
              payload?.svg ||
              payload?.image ||
              payload?.qr_url ||
              "";

        if (typeof candidate === "string" && candidate.trim()) {
          const val = candidate.trim();
          if (val.includes("<svg")) {
            setRoomQr(svgToDataUrl(val));
            return;
          }
          if (
            val.startsWith("data:image/") ||
            val.startsWith("http://") ||
            val.startsWith("https://") ||
            val.startsWith("/")
          ) {
            setRoomQr(val);
            return;
          }
          setRoomQr(`data:image/png;base64,${val}`);
          return;
        }
      }

      throw new Error(`الخادم لم يرجع صورة QR صالحة (${debugInfo})`);
    } catch (error) {
      const msg = error.message || "حدث خطأ أثناء إصدار QR.";
      setQrError(msg);
      setApiError(msg);
    } finally {
      setLoadingQrId(null);
    }
  };

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loadingLogin, setLoadingLogin] = useState(false);

  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loadingServices, setLoadingServices] = useState(false);
  const [apiError, setApiError] = useState("");

  const [savingId, setSavingId] = useState(null);
  const [savingServiceId, setSavingServiceId] = useState(null);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [serviceForm, setServiceForm] = useState({
    name: "",
    category: "",
    description: "",
    price: "",
  });

  // استرجاع جلسة المدير المحفوظة
  useEffect(() => {
    const savedToken = localStorage.getItem("aljabri_admin_token");
    if (savedToken) setToken(savedToken);
  }, []);

  // جلب طلبات الكافيه/المغسلة وطلبات الخدمات من Laravel
  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    async function getOrders() {
      setLoadingOrders(true);
      setApiError("");

      try {
        const headers = {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        };

        const [ordersResponse, requestsResponse] = await Promise.all([
          fetch(`${API_URL}/orders`, { headers }),
          fetch(`${API_URL}/requests`, { headers }),
        ]);

        if (
          ordersResponse.status === 401 ||
          ordersResponse.status === 403 ||
          requestsResponse.status === 401 ||
          requestsResponse.status === 403
        ) {
          localStorage.removeItem("aljabri_admin_token");

          if (!cancelled) {
            setToken("");
            setApiError("انتهت صلاحية تسجيل الدخول. سجلي الدخول مرة أخرى.");
          }
          return;
        }

        if (!ordersResponse.ok || !requestsResponse.ok) {
          throw new Error("تعذر تحميل الطلبات من الخادم.");
        }

        const [ordersResult, requestsResult] = await Promise.all([
          ordersResponse.json(),
          requestsResponse.json(),
        ]);

        const allOrders = [
          ...(ordersResult.data || []).map(formatOrder),
          ...(requestsResult.data || []).map(formatGuestRequest),
        ].sort(
          (a, b) =>
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime()
        );

        if (!cancelled) {
          setOrders(allOrders);
        }
      } catch (error) {
        if (!cancelled) {
          setApiError(error.message || "حدث خطأ أثناء تحميل الطلبات.");
        }
      } finally {
        if (!cancelled) setLoadingOrders(false);
      }
    }

    getOrders();

    return () => {
      cancelled = true;
    };
  }, [token]);

    // جلب التقييمات من قاعدة بيانات Laravel
 useEffect(() => {
  if (!token) return;

  const fetchReviewSettings = async () => {
    try {
      const response = await fetch(`${API_URL}/review-settings`, {
        headers: {
          Accept: "application/json",
        },
      });

      const result = await response.json();

      if (response.ok) {
        setGoogleReviewUrl(result.data?.google_review_url || "");
      }
    } catch (error) {
      console.error("Error fetching review settings:", error);
    }
  };

  fetchReviewSettings();
}, [token]);

  // جلب الخدمات من قاعدة بيانات Laravel
  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    async function getServices() {
      setLoadingServices(true);

      try {
        const response = await fetch(`${API_URL}/services`, {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("aljabri_admin_token");

          if (!cancelled) {
            setToken("");
            setApiError("انتهت صلاحية تسجيل الدخول. سجلي الدخول مرة أخرى.");
          }
          return;
        }

        if (!response.ok) {
          throw new Error("تعذر تحميل الخدمات من قاعدة البيانات.");
        }

        const result = await response.json();

        if (!cancelled) {
          setServices((result.data || []).map(formatService));
        }
      } catch (error) {
        if (!cancelled) {
          setApiError(error.message || "حدث خطأ أثناء تحميل الخدمات.");
        }
      } finally {
        if (!cancelled) setLoadingServices(false);
      }
    }

    async function getRooms() {
  try {
    const response = await fetch(`${API_URL}/rooms`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("تعذر تحميل الغرف.");
    }

    const result = await response.json();

    if (!cancelled) {
      setRooms(Array.isArray(result) ? result : (result.data || []));
    }
  } catch (error) {
    if (!cancelled) {
      setApiError(error.message || "حدث خطأ أثناء تحميل الغرف.");
    }
  }
}

getServices();
getRooms();

    return () => {
      cancelled = true;
    };
  }, [token]);

  async function handleLogin(e) {
    e.preventDefault();
    setLoadingLogin(true);
    setLoginError("");

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (!response.ok || !result.token) {
        throw new Error(result.message || "بيانات الدخول غير صحيحة.");
      }

      localStorage.setItem("aljabri_admin_token", result.token);
      setToken(result.token);
      setPassword("");
    } catch (error) {
      setLoginError(
        error.message || "تعذر تسجيل الدخول. تأكدي من تشغيل Laravel."
      );
    } finally {
      setLoadingLogin(false);
    }
  }

  function logout() {
    localStorage.removeItem("aljabri_admin_token");
    setToken("");
    setOrders([]);
    setServices([]);
    setSection("overview");
    setEditingServiceId(null);
  }

  const filteredOrders = useMemo(
    () =>
      orders.filter(
        (order) =>
          (filter === "الكل" || order.status === filter) &&
          `${order.id} ${order.reference} ${order.room} ${order.guest} ${order.item}`.includes(query.trim())
      ),
    [orders, filter, query]
  );

  // تحديث حالة الطلب في مساره الصحيح حسب نوعه
  async function updateStatus(order, status) {
    const savingKey = order.key;
    setSavingId(savingKey);
    setNotice("");

    try {
      const endpoint = order.type === "request" ? "requests" : "orders";
      const response = await fetch(
        `${API_URL}/${endpoint}/${order.apiId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: statusToApi[status] }),
        }
      );

      if (!response.ok) {
        throw new Error("لم نتمكن من تحديث حالة الطلب.");
      }

      setOrders((current) =>
        current.map((item) =>
          item.key === savingKey ? { ...item, status } : item
        )
      );

      setNotice("تم تحديث حالة الطلب وحفظها بنجاح");
    } catch (error) {
      setNotice(error.message || "حدث خطأ أثناء تحديث الطلب");
    } finally {
      setSavingId(null);
    }
  }

  // تفعيل أو إيقاف خدمة وحفظ التغيير في قاعدة البيانات
  async function toggleService(service) {
    setSavingServiceId(service.id);
    setNotice("");

    try {
      const response = await fetch(`${API_URL}/services/${service.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          is_active: !service.active,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "تعذر تحديث حالة الخدمة.");
      }

      const updatedService = formatService(result.data);

      setServices((current) =>
        current.map((item) =>
          item.id === service.id ? updatedService : item
        )
      );

      setNotice("تم تحديث حالة الخدمة وحفظها في قاعدة البيانات");
    } catch (error) {
      setNotice(error.message || "حدث خطأ أثناء تحديث الخدمة.");
    } finally {
      setSavingServiceId(null);
    }
  }

  // فتح نموذج تعديل الخدمة
  function startEditing(service) {
    setEditingServiceId(service.id);

    setServiceForm({
      name: service.name,
      category: service.category,
      description: service.description,
      price: service.price,
    });

    setNotice("");
  }

  // إلغاء التعديل
  function cancelEditing() {
    setEditingServiceId(null);

    setServiceForm({
      name: "",
      category: "",
      description: "",
      price: "",
    });
  }

  // حفظ تعديلات الخدمة في قاعدة البيانات
  async function saveService(serviceId) {
    setSavingServiceId(serviceId);
    setNotice("");

    try {
      const numericPrice =
        serviceForm.price.trim() === ""
          ? null
          : Number(serviceForm.price);

      if (
        numericPrice !== null &&
        (!Number.isFinite(numericPrice) || numericPrice < 0)
      ) {
        throw new Error("أدخلي سعرًا صحيحًا أو اتركي خانة السعر فارغة.");
      }

      const response = await fetch(`${API_URL}/services/${serviceId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: serviceForm.name.trim(),
          category: serviceForm.category.trim(),
          description: serviceForm.description.trim() || null,
          price: numericPrice,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        const validationMessage = result.errors
          ? Object.values(result.errors).flat().join(" ")
          : result.message;

        throw new Error(validationMessage || "تعذر حفظ تعديلات الخدمة.");
      }

      const updatedService = formatService(result.data);

      setServices((current) =>
        current.map((item) =>
          item.id === serviceId ? updatedService : item
        )
      );

      setEditingServiceId(null);
      setNotice("تم حفظ تعديلات الخدمة والأسعار بنجاح");
    } catch (error) {
      setNotice(error.message || "حدث خطأ أثناء حفظ التعديلات.");
    } finally {
      setSavingServiceId(null);
    }
  }

  const handleSaveReviewUrl = async () => {
  if (!googleReviewUrl.trim()) {
    setNotice("فضلاً أدخلي رابط تقييم Google");
    return;
  }

  setSavingReviewUrl(true);

  try {
    const response = await fetch(`${API_URL}/review-settings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        google_review_url: googleReviewUrl.trim(),
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "تعذر حفظ الرابط");
    }

    setNotice("تم حفظ رابط تقييم Google بنجاح");
  } catch (error) {
    setNotice(error.message || "حدث خطأ أثناء حفظ الرابط");
  } finally {
    setSavingReviewUrl(false);
  }
};

  const nav = [
  ["overview", "نظرة عامة", "⌂"],
  ["orders", "إدارة الطلبات", "▤"],
  ["services", "الخدمات والأسعار", "✧"],
  ["rooms", "إدارة الغرف", "▣"],
  ["reviews", "تقييمات النزلاء", "☆"],
];

  // شاشة تسجيل الدخول
  if (!token) {
    return (
      <main
        dir="rtl"
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#f7f5f0",
          padding: 20,
          fontFamily: "inherit",
        }}
      >
        <form
          onSubmit={handleLogin}
          style={{
            width: "100%",
            maxWidth: 420,
            background: "#fff",
            padding: 36,
            borderRadius: 18,
            boxShadow: "0 12px 40px rgba(0,0,0,.07)",
            border: "1px solid #eee8dc",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <div
              style={{
                width: 58,
                height: 58,
                margin: "0 auto 14px",
                display: "grid",
                placeItems: "center",
                borderRadius: 15,
                background: "#f5efe2",
                color: "#a9823e",
                fontSize: 28,
                fontWeight: 700,
              }}
            >
              J
            </div>

            <h2 style={{ margin: 0, color: "#302b23" }}>الجابري</h2>
            <p style={{ color: "#888", marginTop: 8 }}>
              تسجيل دخول إدارة الفندق
            </p>
          </div>

          <label style={{ display: "block", marginBottom: 8 }}>
            البريد الإلكتروني
          </label>

          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="البريد الإلكتروني"
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: 13,
              border: "1px solid #ddd",
              borderRadius: 9,
              marginBottom: 18,
              font: "inherit",
            }}
          />

          <label style={{ display: "block", marginBottom: 8 }}>
            كلمة المرور
          </label>

          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="كلمة المرور"
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: 13,
              border: "1px solid #ddd",
              borderRadius: 9,
              marginBottom: 18,
              font: "inherit",
            }}
          />

          {loginError && (
            <p style={{ color: "#b42318", fontSize: 14 }}>{loginError}</p>
          )}

          <button
            type="submit"
            disabled={loadingLogin}
            style={{
              width: "100%",
              padding: 14,
              border: 0,
              borderRadius: 9,
              background: "#a9823e",
              color: "#fff",
              font: "inherit",
              cursor: "pointer",
            }}
          >
            {loadingLogin ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"}
          </button>
        </form>
      </main>
    );
  }

  const today = new Date().toDateString();

  const todayOrders = orders.filter(
    (order) =>
      order.time && new Date(order.time).toDateString() === today
  ).length;

  return (
    <main className={styles.shell} dir="rtl">
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <div className={styles.brandMark}>J</div>
          <div>
            <strong>الجابري</strong>
            <span>إدارة خدمات الفندق</span>
          </div>
        </div>

        <div className={styles.sideLabel}>القائمة الرئيسية</div>

        <nav className={styles.nav}>
          {nav.map(([key, label, icon]) => (
            <button
              key={key}
              className={`${styles.navItem} ${
                section === key ? styles.navActive : ""
              }`}
              onClick={() => setSection(key)}
            >
              <span className={styles.navIcon}>{icon}</span>
              {label}
              {section === key && <i />}
            </button>
          ))}
        </nav>

        <div className={styles.sideBottom}>
          <div className={styles.helpCard}>
            <span>هل تحتاج إلى مساعدة؟</span>
            <p>يمكنك الرجوع إلى دليل استخدام لوحة الإدارة.</p>
            <button
              onClick={() =>
                setNotice("سيُضاف دليل الاستخدام ضمن ملفات التوثيق")
              }
            >
              عرض الدليل <b>←</b>
            </button>
          </div>

          <div className={styles.profile}>
            <div className={styles.avatar}>م</div>
            <div>
              <strong>مدير الفندق</strong>
              <span>حساب الإدارة</span>
            </div>

            <button
              onClick={logout}
              title="تسجيل الخروج"
              style={{
                background: "none",
                border: 0,
                cursor: "pointer",
                color: "inherit",
              }}
            >
              خروج
            </button>
          </div>
        </div>
      </aside>

      <section className={styles.main}>
        <header className={styles.topbar}>
          <div>
            <span className={styles.breadcrumb}>
              لوحة الإدارة <b>/</b>{" "}
              {nav.find((item) => item[0] === section)?.[1]}
            </span>

            <h1>{nav.find((item) => item[0] === section)?.[1]}</h1>
          </div>

          <div className={styles.topActions}>
            <span className={styles.today}>
              {new Date().toLocaleDateString("ar-SA", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>

            <button className={styles.iconButton} aria-label="الإشعارات">
              ♧<i />
            </button>

            <div className={styles.topAvatar}>م</div>
          </div>
        </header>

        {notice && <div className={styles.notice}>{notice}</div>}
        {apiError && <div className={styles.notice}>{apiError}</div>}

        {section === "overview" && (
          <>
            <div className={styles.welcome}>
              <div>
                <span>مرحباً بك في لوحة التحكم</span>
                <h2>إدارة تجربة ضيوف الجابري، بكل سهولة.</h2>
                <p>
                  تابع الطلبات والخدمات وتقييمات النزلاء من مكان واحد.
                </p>
              </div>

              <div className={styles.welcomeOrnament}>J</div>
            </div>

            <div className={styles.stats}>
              <Stat
                label="إجمالي الطلبات اليوم"
                value={String(todayOrders).padStart(2, "0")}
                note="طلبات مسجلة اليوم"
                icon="▤"
              />

              <Stat
                label="طلبات قيد التنفيذ"
                value={String(
                  orders.filter(
                    (o) =>
                      o.status === "جديد" ||
                      o.status === "قيد التجهيز"
                  ).length
                ).padStart(2, "0")}
                note="تحتاج إلى متابعة"
                icon="◷"
              />

              <Stat
                label="الخدمات النشطة"
                value={String(
                  services.filter((s) => s.active).length
                ).padStart(2, "0")}
                note="من قاعدة البيانات"
                icon="✧"
              />

             
<Stat
  label="متوسط التقييم"
  value={
    reviews.length
      ? (
          reviews.reduce(
            (sum, review) => sum + Number(review.rating || 0),
            0
          ) / reviews.length
        ).toFixed(1)
      : "0.0"
  }
  note={`${reviews.length} تقييمات مسجلة`}
  icon="☆"
/>
</div>


            <div className={styles.contentGrid}>
              <div className={styles.panel}>
                <div className={styles.panelHead}>
                  <div>
                    <h3>أحدث الطلبات</h3>
                    <p>آخر الطلبات الواردة من النزلاء</p>
                  </div>

                  <button
                    className={styles.textButton}
                    onClick={() => setSection("orders")}
                  >
                    عرض جميع الطلبات ←
                  </button>
                </div>

                {loadingOrders ? (
                  <div className={styles.empty}>جارٍ تحميل الطلبات...</div>
                ) : orders.length ? (
                  <OrdersTable
                    orders={orders.slice(0, 4)}
                    updateStatus={updateStatus}
                  />
                ) : (
                  <div className={styles.empty}>
                    لا توجد طلبات مسجلة حتى الآن.
                  </div>
                )}
              </div>

              <div className={styles.panel}>
                <div className={styles.panelHead}>
                  <div>
                    <h3>حالة الخدمات</h3>
                    <p>الخدمات المتاحة للنزلاء حالياً</p>
                  </div>

                  <button
                    className={styles.textButton}
                    onClick={() => setSection("services")}
                  >
                    إدارة الخدمات ←
                  </button>
                </div>

                {loadingServices ? (
                  <div className={styles.empty}>جارٍ تحميل الخدمات...</div>
                ) : services.length ? (
                  <div className={styles.serviceList}>
                    {services.slice(0, 4).map((s) => (
                      <div className={styles.serviceRow} key={s.id}>
                        <div className={styles.serviceSymbol}>✧</div>

                        <div className={styles.serviceInfo}>
                          <strong>{s.name}</strong>
                          <span>{s.category}</span>
                        </div>

                        <span
                          className={`${styles.pill} ${
                            s.active
                              ? styles.pillGreen
                              : styles.pillGray
                          }`}
                        >
                          {s.active ? "نشطة" : "متوقفة"}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={styles.empty}>لا توجد خدمات مسجلة.</div>
                )}
              </div>
            </div>

            <div className={styles.bottomNote}>
              <span>✦</span>
              <div>
                <strong>حالة الربط</strong>
                <p>
                  الطلبات والخدمات متصلة الآن بقاعدة بيانات Laravel.
                  التقييمات ما زالت توضيحية.
                </p>
              </div>
            </div>
          </>
        )}

        {section === "orders" && (
          <div className={styles.panel}>
            <div className={styles.panelHead}>
              <div>
                <h3>متابعة طلبات النزلاء</h3>
                <p>راجع تفاصيل الطلب وحدّث حالته أثناء التجهيز</p>
              </div>

              <span className={styles.countBadge}>
                {orders.length} طلبات
              </span>
            </div>

            <div className={styles.toolbar}>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث برقم الطلب أو الغرفة أو الخدمة..."
              />

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option>الكل</option>
                {statusOptions.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>

            {loadingOrders ? (
              <div className={styles.empty}>جارٍ تحميل الطلبات...</div>
            ) : (
              <>
                <OrdersTable
                  orders={filteredOrders}
                  updateStatus={updateStatus}
                  savingId={savingId}
                />

                {filteredOrders.length === 0 && (
                  <div className={styles.empty}>
                    لا توجد طلبات مطابقة لبحثك.
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {section === "services" && (
          <div className={styles.panel}>
            <div className={styles.panelHead}>
              <div>
                <h3>الخدمات والأسعار</h3>
                <p>تحكم في ظهور الخدمات وأسعارها للنزلاء</p>
              </div>

              <span className={styles.countBadge}>
                {services.length} خدمات
              </span>
            </div>

            {loadingServices ? (
              <div className={styles.empty}>جارٍ تحميل الخدمات...</div>
            ) : services.length === 0 ? (
              <div className={styles.empty}>
                لا توجد خدمات في قاعدة البيانات حتى الآن.
              </div>
            ) : (
              <div className={styles.serviceTable}>
                {services.map((s) => (
                  <div className={styles.serviceManage} key={s.id}>
                    <div className={styles.serviceSymbol}>✧</div>

                    {editingServiceId === s.id ? (
                      <div
                        style={{
                          flex: 1,
                          minWidth: 0,
                          display: "grid",
                          gap: 10,
                          padding: "10px 0",
                        }}
                      >
                        <label style={{ fontSize: 13 }}>اسم الخدمة</label>
                        <input
                          value={serviceForm.name}
                          onChange={(e) =>
                            setServiceForm({
                              ...serviceForm,
                              name: e.target.value,
                            })
                          }
                          style={editInputStyle}
                        />

                        <label style={{ fontSize: 13 }}>التصنيف</label>
                        <input
                          value={serviceForm.category}
                          onChange={(e) =>
                            setServiceForm({
                              ...serviceForm,
                              category: e.target.value,
                            })
                          }
                          style={editInputStyle}
                        />

                        <label style={{ fontSize: 13 }}>السعر بالريال</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={serviceForm.price}
                          onChange={(e) =>
                            setServiceForm({
                              ...serviceForm,
                              price: e.target.value,
                            })
                          }
                          placeholder="اتركي السعر فارغًا إذا كان حسب الطلب"
                          style={editInputStyle}
                        />

                        <label style={{ fontSize: 13 }}>الوصف</label>
                        <textarea
                          value={serviceForm.description}
                          onChange={(e) =>
                            setServiceForm({
                              ...serviceForm,
                              description: e.target.value,
                            })
                          }
                          rows={3}
                          style={{
                            ...editInputStyle,
                            resize: "vertical",
                          }}
                        />

                        <div
                          style={{
                            display: "flex",
                            gap: 8,
                            flexWrap: "wrap",
                          }}
                        >
                          <button
                            onClick={() => saveService(s.id)}
                            disabled={savingServiceId === s.id}
                            style={saveButtonStyle}
                          >
                            {savingServiceId === s.id
                              ? "جارٍ الحفظ..."
                              : "حفظ التعديلات"}
                          </button>

                          <button
                            onClick={cancelEditing}
                            disabled={savingServiceId === s.id}
                            style={cancelButtonStyle}
                          >
                            إلغاء
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className={styles.serviceInfo}>
                          <strong>{s.name}</strong>
                          <span>{s.category}</span>
                        </div>

                        <span className={styles.price}>
                          {displayPrice(s.price)}
                        </span>

                        <button
                          onClick={() => startEditing(s)}
                          disabled={savingServiceId === s.id}
                          style={editButtonStyle}
                        >
                          تعديل
                        </button>

                        <button
                          onClick={() => toggleService(s)}
                          disabled={savingServiceId === s.id}
                          className={`${styles.toggle} ${
                            s.active ? styles.toggleOn : ""
                          }`}
                          aria-label={
                            s.active ? "إيقاف الخدمة" : "تفعيل الخدمة"
                          }
                        >
                          <i />
                        </button>

                        <span
                          className={`${styles.pill} ${
                            s.active
                              ? styles.pillGreen
                              : styles.pillGray
                          }`}
                        >
                          {savingServiceId === s.id
                            ? "جارٍ الحفظ..."
                            : s.active
                            ? "ظاهرة للنزيل"
                            : "مخفية"}
                        </span>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className={styles.bottomNote}>
              <span>✦</span>
              <div>
                <strong>إدارة الخدمات والأسعار</strong>
                <p>
                  يتم حفظ تعديلات الخدمات والأسعار وحالة ظهورها في قاعدة
                  بيانات الفندق.
                </p>
              </div>
            </div>
          </div>
        )}
{section === "rooms" && (
  <div className={styles.panel}>
    <div className={styles.panelHead}>
      <div>
        <h3>إدارة الغرف</h3>
        <p>إدارة أرقام الغرف والطوابق وحالة التفعيل</p>
      </div>

      <span className={styles.countBadge}>
        {rooms.length} غرف
      </span>
    </div>

    {rooms.length === 0 ? (
      <div className={styles.empty}>
        لا توجد غرف مسجلة في قاعدة البيانات حتى الآن.
      </div>
    ) : (
      <div className={styles.serviceTable}>
        {rooms.map((room) => (
          <div className={styles.serviceManage} key={room.id}>
            <div className={styles.serviceSymbol}>▣</div>

            <div className={styles.serviceInfo}>
              <strong>غرفة {room.room_number}</strong>
              <span>الطابق: {room.floor || "غير محدد"}</span>
            </div>

            <span
              className={`${styles.pill} ${
                room.is_active ? styles.pillGreen : styles.pillGray
              }`}
            >
              {room.is_active ? "مفعلة" : "متوقفة"}
            </span>
            <button
  onClick={() => generateRoomQr(room.id)}
  disabled={loadingQrId === room.id}
  style={editButtonStyle}
>
  {loadingQrId === room.id ? "جارٍ الإصدار..." : "إصدار QR"}
</button>

{qrRoomId === room.id && roomQr && (
  <div
    style={{
      textAlign: "center",
      flexShrink: 0,
      background: "#fff",
      padding: 8,
      borderRadius: 10,
      border: "1px solid #ece9e2",
    }}
  >
    <img
      src={roomQr}
      alt={`QR Code للغرفة ${room.room_number}`}
      style={{ width: 130, height: 130, display: "block", margin: "0 auto" }}
      onError={() =>
        setQrError(`تعذر عرض صورة QR (${qrDebug || "تنسيق الصورة غير صالح"}).`)
      }
    />
    <p style={{ margin: "6px 0 0", fontSize: 11 }}>QR الغرفة {room.room_number}</p>
  </div>
)}

{qrRoomId === room.id && qrError && (
  <span style={{ color: "#b42318", fontSize: 12 }}>{qrError}</span>
)}
          </div>
        ))}
      </div>
    )}
  </div>
)}
       
{section === "reviews" && (
  <div className={styles.panel}>
    <div className={styles.panelHead}>
      <div>
        <h3>آراء وتقييمات النزلاء</h3>
        <p>التقييمات المرسلة من واجهة الفندق</p>
      </div>

      <span className={styles.countBadge}>
        {reviews.length} تقييمات
      </span>
    </div>

<div className={styles.panelHead}>
  <div>
    <h3>رابط تقييم Google</h3>
    <p>أضيفي الرابط الذي سيستخدمه النزلاء لتقييم الفندق</p>
  </div>
</div>

<div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
  <input
    type="url"
    value={googleReviewUrl}
    onChange={(e) => setGoogleReviewUrl(e.target.value)}
    placeholder="https://..."
    style={{ flex: 1, padding: "10px" }}
  />

  <button
    onClick={handleSaveReviewUrl}
    disabled={savingReviewUrl}
  >
    {savingReviewUrl ? "جارٍ الحفظ..." : "حفظ الرابط"}
  </button>
</div>

    <div className={styles.reviewSummary}>
      <strong>
        {reviews.length
          ? (
              reviews.reduce(
                (sum, review) => sum + Number(review.rating || 0),
                0
              ) / reviews.length
            ).toFixed(1)
          : "0.0"}
      </strong>
      <div>
        <div className={styles.stars}>★★★★★</div>
        <span>متوسط تقييم النزلاء</span>
      </div>
    </div>

    {loadingReviews ? (
      <p>جارٍ تحميل التقييمات...</p>
    ) : reviews.length === 0 ? (
      <p>لا توجد تقييمات مسجلة حتى الآن.</p>
    ) : (
      reviews.map((review) => (
        <div className={styles.review} key={review.id}>
          <div className={styles.reviewAvatar}>ن</div>

          <div className={styles.reviewBody}>
  <strong>
    {review.reviewer_name || "نزيل"} — غرفة {review.room_number}
  </strong>

  {review.source === "google" && (
  <span className={styles.googleBadge}> Google Maps </span>
)}

  <p>{review.comment || "لم يضف النزيل تعليقًا."}</p>

  <span>
    {review.created_at
      ? new Date(review.created_at).toLocaleDateString("ar-SA")
      : ""}
  </span>
</div>

          <div className={styles.reviewScore}>
            <span>★ {Number(review.rating).toFixed(1)}</span>
          </div>
        </div>
      ))
    )}

    <div className={styles.bottomNote}>
      <span>✦</span>
      <div>
        <strong>التقييمات الفعلية</strong>
        <p>
          تُعرض هنا التقييمات التي يرسلها النزلاء من واجهة الفندق.
        </p>
      </div>
    </div>
  </div>
)}


        <footer className={styles.footer}>
          فندق الجابري <span>•</span> لوحة إدارة خدمات النزلاء
          <span className={styles.footerCopy}>
            جميع الحقوق محفوظة © 2026
          </span>
        </footer>
      </section>
    </main>
  );
}

const editInputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "10px 12px",
  border: "1px solid #ddd",
  borderRadius: 8,
  font: "inherit",
  background: "#fff",
  color: "#302b23",
};

const saveButtonStyle = {
  border: 0,
  borderRadius: 8,
  padding: "10px 16px",
  background: "#a9823e",
  color: "#fff",
  cursor: "pointer",
  font: "inherit",
};

const cancelButtonStyle = {
  border: "1px solid #ddd",
  borderRadius: 8,
  padding: "10px 16px",
  background: "#fff",
  color: "#555",
  cursor: "pointer",
  font: "inherit",
};

const editButtonStyle = {
  border: "1px solid #d8c49f",
  borderRadius: 8,
  padding: "7px 12px",
  background: "#fff",
  color: "#987338",
  cursor: "pointer",
  font: "inherit",
};

function Stat({ label, value, note, icon }) {
  return (
    <div className={styles.stat}>
      <div className={styles.statTop}>
        <span>{label}</span>
        <i>{icon}</i>
      </div>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}

function OrdersTable({ orders, updateStatus, savingId }) {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>رقم الطلب</th>
            <th>الغرفة</th>
            <th>تفاصيل الطلب</th>
            <th>الإجمالي</th>
            <th>الحالة</th>
          </tr>
        </thead>

        <tbody>
          {orders.map((o) => (
            <tr key={o.key || o.id}>
              <td>
                <strong className={styles.orderId}>
                  {o.reference || `JG-${String(o.id).padStart(4, "0")}`}
                </strong>
                <small>{o.time}</small>
              </td>

              <td>{o.room}</td>
              <td>{o.item}</td>
              <td>{o.type === "request" ? "—" : `${o.total} ر.س`}</td>

              <td>
                <select
                  className={`${styles.statusSelect} ${
                    o.status === "مكتمل"
                      ? styles.statusDone
                      : o.status === "جديد"
                      ? styles.statusNew
                      : o.status === "ملغي"
                      ? styles.statusCancelled
                      : styles.statusWorking
                  }`}
                  value={o.status}
                  disabled={savingId === o.key}
                  onChange={(e) => updateStatus(o, e.target.value)}
                >
                  {statusOptions.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>

                {savingId === o.key && <small>جارٍ الحفظ...</small>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
