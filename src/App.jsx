import { useCallback, useEffect, useState } from "react";

const INSTAGRAM_URL = "https://www.instagram.com/asya_cosmetology_/";
const STORAGE_KEY = "asya-cosmetology-admin-v1";
const ADMIN_SESSION_KEY = "asya-cosmetology-admin-auth";
const DEFAULT_PASSWORD = "asya2026";

function isAdminPath(pathname = window.location.pathname) {
  return pathname.replace(/\/+$/, "") === "/admin";
}

function readAdminSession() {
  try {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === "1";
  } catch (error) {
    console.error("Не удалось прочитать сессию админ-панели:", error);
    return false;
  }
}

function writeAdminSession(authenticated) {
  try {
    if (authenticated) sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
    else sessionStorage.removeItem(ADMIN_SESSION_KEY);
  } catch (error) {
    console.error("Не удалось сохранить сессию админ-панели:", error);
  }
}

const SERVICE_CATEGORIES = [
  { id: "injections", label: "Инъекции" },
  { id: "care", label: "Уход и чистка" },
  { id: "treatment", label: "Лечение" },
  { id: "complex", label: "Комплексы" },
];

const DEFAULT_SERVICES = [
  {
    id: "service-monaco",
    name: "Коктейль «Монако»",
    category: "injections",
    description:
      "Процедура для более свежего и ухоженного вида. Состав, показания и ожидаемый эффект обсуждаем на консультации.",
    duration: "45 минут",
    price: 6000,
    badge: "Хит",
    active: true,
  },
  {
    id: "service-biorevitalization",
    name: "Биоревитализация",
    category: "injections",
    description:
      "Инъекционная процедура для увлажнения кожи. Препарат и план подбираются индивидуально после оценки состояния кожи.",
    duration: "45 минут",
    price: 5000,
    badge: "",
    active: true,
  },
  {
    id: "service-cleaning",
    name: "Комбинированная чистка",
    category: "care",
    description:
      "Профессиональное очищение с учётом типа кожи, чувствительности и текущего состояния.",
    duration: "90 минут",
    price: 3000,
    badge: "",
    active: true,
  },
  {
    id: "service-care",
    name: "Профессиональный уход",
    category: "care",
    description:
      "Уходовая процедура для комфорта и ухоженного вида кожи. Этапы подбираются под ваш запрос.",
    duration: "60 минут",
    price: 2500,
    badge: "Хит",
    active: true,
  },
  {
    id: "service-hyperhidrosis",
    name: "Консультация по гипергидрозу",
    category: "treatment",
    description:
      "Обсудим повышенную потливость ладоней, стоп или подмышек, показания, ограничения и варианты помощи.",
    duration: "По консультации",
    price: 0,
    badge: "",
    active: true,
  },
  {
    id: "service-home-care",
    name: "Подбор домашнего ухода",
    category: "care",
    description:
      "Понятная схема ухода и выбор средств с учётом потребностей и особенностей вашей кожи.",
    duration: "30 минут",
    price: 1000,
    badge: "",
    active: true,
  },
  {
    id: "service-complex",
    name: "Уход + коктейль «Монако»",
    category: "complex",
    description:
      "Профессиональный уход и процедура по показаниям. Состав комплекса и стоимость подтвердим после консультации.",
    duration: "Условия уточняются",
    price: 0,
    badge: "Комплекс",
    active: true,
  },
];

const filters = [
  ["all", "Все процедуры"],
  ["injections", "Инъекции"],
  ["care", "Уход и чистка"],
  ["treatment", "Лечение"],
  ["complex", "Комплексы"],
];

const DEFAULT_FAQS = [
  {
    question: "Больно ли делать инъекционные процедуры?",
    answer:
      "Ощущения индивидуальны и зависят от процедуры. До начала я расскажу, чего ожидать и как сделать визит комфортнее. Обсудим чувствительность и возможные противопоказания заранее.",
  },
  {
    question: "Как проходит восстановление?",
    answer:
      "Рекомендации и возможная реакция кожи зависят от конкретной процедуры. После консультации вы получите рекомендации по уходу и восстановлению именно для выбранного плана.",
  },
  {
    question: "Как долго сохраняется эффект при лечении гипергидроза?",
    answer:
      "Продолжительность эффекта индивидуальна и зависит от метода, зоны и особенностей организма. На консультации обсудим ожидания, показания и ограничения; заранее гарантировать срок нельзя.",
  },
  {
    question: "Кому подходит биоревитализация?",
    answer:
      "Решение принимается после оценки кожи, запроса и информации о здоровье. У процедуры есть противопоказания, поэтому сначала нужна консультация специалиста.",
  },
  {
    question: "Как подбирается домашний уход?",
    answer:
      "Сначала обсуждаем привычный уход, чувствительность кожи и ваши цели. Затем подбираем простую схему и подходящие средства — без необходимости покупать лишнее.",
  },
  {
    question: "Как записаться и узнать точную стоимость?",
    answer:
      "Оставьте имя и контакт в форме записи. Заявка откроется готовым сообщением в WhatsApp или Instagram Direct. Стоимость и время визита подтвердим лично.",
  },
];

const createDefaultData = () => ({
  services: DEFAULT_SERVICES.map((item) => ({ ...item })),
  promo: {
    active: true,
    title: "Профессиональный уход за кожей + коктейль «Монако»",
    description:
      "Комплексный подход к уходу за кожей. Состав, показания и условия предложения уточняются на консультации.",
    oldPrice: "",
    price: "",
    durationHours: 24,
    deadlineAt: null,
  },
  cases: [],
  reviews: [],
  faqs: DEFAULT_FAQS.map((item) => ({ ...item, id: createId() })),
  requests: [],
  contacts: {
    phone: "",
    instagram: INSTAGRAM_URL,
    address: "",
    hours: "",
  },
  password: DEFAULT_PASSWORD,
});

function createId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function safeHttpsUrl(value, fallback = "") {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : fallback;
  } catch {
    return fallback;
  }
}

function normalizeData(value) {
  if (!isRecord(value)) throw new Error("JSON должен содержать объект с настройками сайта.");

  const defaults = createDefaultData();
  const services = Array.isArray(value.services) ? value.services : defaults.services;
  const requests = Array.isArray(value.requests) ? value.requests : defaults.requests;
  const cases = Array.isArray(value.cases) ? value.cases : defaults.cases;
  const reviews = Array.isArray(value.reviews) ? value.reviews : defaults.reviews;
  const faqs = Array.isArray(value.faqs) ? value.faqs : defaults.faqs;
  const categories = new Set(SERVICE_CATEGORIES.map((item) => item.id));
  const statuses = new Set(["Новая", "Подтверждена", "Завершена"]);

  return {
    ...defaults,
    ...value,
    services: services.filter(isRecord).map((item) => ({
      id: String(item.id || createId()),
      name: String(item.name || "Новая услуга"),
      category: categories.has(item.category) ? item.category : "care",
      description: String(item.description || ""),
      price: Math.max(0, Number(item.price) || 0),
      duration: String(item.duration || ""),
      badge: String(item.badge || ""),
      active: item.active !== false,
    })),
    promo: {
      ...defaults.promo,
      ...(isRecord(value.promo) ? value.promo : {}),
      active: value.promo?.active !== false,
      title: String(value.promo?.title || defaults.promo.title),
      description: String(value.promo?.description || ""),
      oldPrice: String(value.promo?.oldPrice ?? ""),
      price: String(value.promo?.price ?? ""),
      durationHours: Math.max(1, Number(value.promo?.durationHours) || 24),
      deadlineAt: value.promo?.deadlineAt || null,
    },
    requests: requests.filter(isRecord).map((item) => ({
      id: String(item.id || createId()),
      name: String(item.name || ""),
      phone: String(item.phone || ""),
      service: String(item.service || ""),
      createdAt: Number.isNaN(new Date(item.createdAt).getTime())
        ? new Date().toISOString()
        : new Date(item.createdAt).toISOString(),
      comment: String(item.comment || ""),
      status: statuses.has(item.status) ? item.status : "Новая",
    })),
    cases: cases.filter(isRecord).map((item) => ({
      id: String(item.id || createId()),
      title: String(item.title || ""),
      description: String(item.description || ""),
      beforeUrl: safeHttpsUrl(String(item.beforeUrl || "")),
      afterUrl: safeHttpsUrl(String(item.afterUrl || "")),
    })),
    reviews: reviews.filter(isRecord).map((item) => ({
      id: String(item.id || createId()),
      name: String(item.name || ""),
      service: String(item.service || ""),
      text: String(item.text || ""),
      rating: Math.min(5, Math.max(1, Number(item.rating) || 5)),
    })),
    faqs: faqs.filter(isRecord).map((item) => ({
      id: String(item.id || createId()),
      question: String(item.question || ""),
      answer: String(item.answer || ""),
    })),
    contacts: {
      ...defaults.contacts,
      ...(isRecord(value.contacts) ? value.contacts : {}),
      phone: String(value.contacts?.phone || ""),
      instagram: safeHttpsUrl(String(value.contacts?.instagram || ""), INSTAGRAM_URL),
      address: String(value.contacts?.address || ""),
      hours: String(value.contacts?.hours || ""),
    },
    password:
      typeof value.password === "string" && value.password.length > 0
        ? value.password
        : DEFAULT_PASSWORD,
  };
}

function readStoredData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return {
      data: saved ? normalizeData(JSON.parse(saved)) : createDefaultData(),
      error: "",
    };
  } catch (error) {
    console.error("Не удалось загрузить сохранённые данные сайта:", error);
    return {
      data: createDefaultData(),
      error: "Не удалось прочитать локальные данные. Используются настройки по умолчанию.",
    };
  }
}

function formatPrice(value) {
  const price = Number(value);
  return price > 0 ? `${price.toLocaleString("ru-RU")} сом` : "Уточнить";
}

function getWhatsAppUrl(phone, text) {
  const digits = String(phone || "").replace(/\D/g, "");
  const base = digits
    ? `https://wa.me/${digits}`
    : "https://api.whatsapp.com/send";
  return `${base}?text=${encodeURIComponent(text)}`;
}

const Icon = ({ name, className = "h-5 w-5" }) => {
  const paths = {
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    sparkle: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" /></>,
    check: <><path d="m5 12 4 4L19 6" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    message: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" /></>,
  };
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
};

function BookingModal({ onClose, initialService, services, promo, contacts, onCreateRequest }) {
  const [service, setService] = useState(initialService || "Нужна консультация");
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  function submitBooking(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const request = {
      id: createId(),
      name: String(data.get("name") || "").trim(),
      phone: String(data.get("phone") || "").trim(),
      service: String(data.get("service") || ""),
      comment: String(data.get("comment") || "").trim(),
      createdAt: new Date().toISOString(),
      status: "Новая",
    };
    onCreateRequest(request);
    const text = [
      "Здравствуйте, Ася! Хочу записаться на консультацию.",
      `Имя: ${request.name}`,
      `Телефон: ${request.phone}`,
      `Процедура: ${request.service}`,
      request.comment ? `Комментарий: ${request.comment}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    setMessage(text);
    setSubmitted(true);
  }

  const whatsappUrl = getWhatsAppUrl(contacts.phone, message);
  const instagramUrl = `https://ig.me/m/asya_cosmetology_?text=${encodeURIComponent(message)}`;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-[#262220]/60 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
        className="relative my-auto w-full max-w-xl bg-[#FAF8F5] p-6 shadow-2xl sm:p-10"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
          className="absolute right-4 top-4 rounded-full p-2 text-[#6B625C] transition hover:bg-[#F2ECE4]"
        >
          <Icon name="close" />
        </button>
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[.22em] text-[#B8745F]">
          Запись на консультацию
        </p>
        <h2 id="booking-title" className="font-serif text-4xl leading-none text-[#262220] sm:text-5xl">
          {submitted ? "Заявка готова" : "Буду рада знакомству"}
        </h2>
        {submitted ? (
          <div className="mt-6">
            <p className="mb-5 text-sm leading-7 text-[#6B625C]">
              Заявка сохранена в CRM этого браузера. Чтобы Ася получила её, отправьте подготовленное сообщение в WhatsApp или Instagram.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <a className="button-primary" href={whatsappUrl} target="_blank" rel="noreferrer">
                WhatsApp <Icon name="arrow" className="h-4 w-4" />
              </a>
              <a className="button-outline" href={instagramUrl} target="_blank" rel="noreferrer">
                Instagram Direct <Icon name="arrow" className="h-4 w-4" />
              </a>
            </div>
            <button type="button" className="mt-5 text-xs text-[#6B625C] underline" onClick={() => setSubmitted(false)}>
              Вернуться к форме
            </button>
          </div>
        ) : (
          <>
            <p className="mb-6 mt-3 text-xs leading-6 text-[#6B625C]">
              Заполните форму — подготовим текст заявки, который вы отправите сами.
            </p>
            <form className="grid gap-4" onSubmit={submitBooking}>
              <label className="form-label">
                Имя
                <input className="form-input" name="name" autoComplete="name" required placeholder="Как к вам обращаться?" />
              </label>
              <label className="form-label">
                Телефон
                <input className="form-input" name="phone" type="tel" autoComplete="tel" required placeholder="+996 ..." />
              </label>
              <label className="form-label">
                Выбранная процедура
                <select className="form-input" name="service" value={service} onChange={(event) => setService(event.target.value)} required>
                  <option value="Нужна консультация">Пока не знаю — нужна консультация</option>
                  {services.filter((item) => item.active).map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}
                  {promo.active && !services.some((item) => item.active && item.name === promo.title) && <option value={promo.title}>{promo.title}</option>}
                </select>
              </label>
              <label className="form-label">
                Комментарий
                <textarea className="form-input min-h-20 resize-y" name="comment" rows="3" placeholder="Удобное время, вопрос или пожелания" />
              </label>
              <p className="text-[10px] leading-5 text-[#827a74]">
                Заявка сохраняется только в localStorage устройства, с которого заполнена форма; сама по себе она не попадёт в админ-панель на другом устройстве. Для записи отправьте сообщение в мессенджере.
              </p>
              <button type="submit" className="button-primary w-full">
                Подготовить заявку <Icon name="arrow" className="h-4 w-4" />
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}

function Countdown({ promo }) {
  const [remaining, setRemaining] = useState(null);

  useEffect(() => {
    if (!promo.deadlineAt) return undefined;
    const deadline = new Date(promo.deadlineAt).getTime();
    if (Number.isNaN(deadline)) return undefined;
    const update = () => setRemaining(Math.max(0, deadline - Date.now()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [promo.deadlineAt]);

  if (!promo.deadlineAt || remaining === null) {
    return <p className="mt-4 text-xs text-[#6B625C]">Срок действия и условия предложения уточняются при записи.</p>;
  }
  if (remaining === 0) {
    return <p className="mt-4 text-xs text-[#6B625C]">Срок этого предложения истёк. Напишите, чтобы уточнить актуальные условия.</p>;
  }

  const parts = [
    ["дн", Math.floor(remaining / 86_400_000)],
    ["ч", Math.floor((remaining / 3_600_000) % 24)],
    ["мин", Math.floor((remaining / 60_000) % 60)],
    ["сек", Math.floor((remaining / 1_000) % 60)],
  ];
  return (
    <div className="mt-5 flex gap-2" aria-label="До окончания предложения">
      {parts.map(([label, value]) => (
        <div key={label} className="min-w-14 border border-[#B8745F]/30 bg-white/40 px-2 py-2 text-center">
          <span className="block font-serif text-2xl leading-none">{String(value).padStart(2, "0")}</span>
          <span className="mt-1 block text-[9px] uppercase tracking-wider text-[#6B625C]">{label}</span>
        </div>
      ))}
    </div>
  );
}

function CaseComparison({ item }) {
  const [split, setSplit] = useState(50);
  return (
    <article className="border border-[#E8E1DA] bg-white p-3">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F2ECE4]">
        {item.beforeUrl && (
          <img
            src={item.beforeUrl}
            alt={`До процедуры: ${item.title}`}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        {item.afterUrl && (
          <img
            src={item.afterUrl}
            alt={`После процедуры: ${item.title}`}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ clipPath: `inset(0 0 0 ${split}%)` }}
          />
        )}
        {!item.beforeUrl && !item.afterUrl && (
          <div className="grid h-full place-items-center text-xs text-[#827a74]">Фото пока не добавлены</div>
        )}
        <span className="absolute left-3 top-3 bg-[#FAF8F5]/90 px-2 py-1 text-[9px] font-semibold uppercase tracking-widest">До</span>
        <span className="absolute right-3 top-3 bg-[#FAF8F5]/90 px-2 py-1 text-[9px] font-semibold uppercase tracking-widest">После</span>
        <div className="pointer-events-none absolute bottom-0 top-0 w-0.5 bg-white" style={{ left: `${split}%` }}>
          <span className="absolute left-1/2 top-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white bg-[#FAF8F5] text-[#262220] shadow">↔</span>
        </div>
        <input
          type="range"
          min="5"
          max="95"
          value={split}
          onChange={(event) => setSplit(Number(event.target.value))}
          aria-label={`Сравнить до и после: ${item.title}`}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      <h3 className="px-1 pt-4 font-serif text-xl">{item.title}</h3>
      <p className="px-1 pb-1 pt-1 text-xs leading-5 text-[#827a74]">{item.description}</p>
    </article>
  );
}

function AdminLoginModal({ onClose, onLogin }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  function submit(event) {
    event.preventDefault();
    if (!onLogin(password)) setError("Пароль не подошёл. Проверьте ввод и попробуйте ещё раз.");
  }

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-[#262220]/60 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="admin-login-title" className="relative my-auto w-full max-w-md bg-[#FAF8F5] p-6 shadow-2xl sm:p-9">
        <button type="button" onClick={onClose} aria-label="Закрыть" className="absolute right-4 top-4 rounded-full p-2 text-[#6B625C] hover:bg-[#F2ECE4]"><Icon name="close" /></button>
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[.2em] text-[#B8745F]">Доступ владельца</p>
        <h2 id="admin-login-title" className="font-serif text-4xl">Вход в админ-панель</h2>
        <p className="mt-3 text-xs leading-5 text-[#6B625C]">Введите пароль, чтобы управлять контентом и заявками.</p>
        <form className="mt-6 grid gap-3" onSubmit={submit}>
          <label className="form-label">Пароль
            <input autoFocus className="form-input" type="password" autoComplete="current-password" value={password} onChange={(event) => { setPassword(event.target.value); setError(""); }} />
          </label>
          {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
          <button type="submit" className="button-primary w-full">Войти</button>
          <button type="button" className="button-outline w-full" onClick={() => {
            if (!onLogin(DEFAULT_PASSWORD)) setError("Тестовый пароль был изменён. Введите актуальный пароль.");
          }}>Быстрый вход для тестирования</button>
        </form>
        <p className="mb-0 mt-5 border-t border-[#E8E1DA] pt-4 text-[10px] leading-5 text-[#827a74]">
          Демонстрационный вход на стороне браузера. Он не защищает данные от посетителей сайта и не заменяет серверную авторизацию.
        </p>
      </section>
    </div>
  );
}

const adminInputClass = "form-input";
const adminLabelClass = "form-label";
const adminButtonClass = "button-primary";

function AdminPanel({ data, onSave, onClose, onReset, onImport, storageNotice }) {
  const [tab, setTab] = useState("requests");
  const [requestFilter, setRequestFilter] = useState("Все");
  const [serviceDraft, setServiceDraft] = useState(null);
  const [editingServiceId, setEditingServiceId] = useState("");
  const [promoDraft, setPromoDraft] = useState(() => ({ ...data.promo }));
  const [caseDraft, setCaseDraft] = useState(null);
  const [editingCaseId, setEditingCaseId] = useState("");
  const [reviewDraft, setReviewDraft] = useState(null);
  const [editingReviewId, setEditingReviewId] = useState("");
  const [faqDraft, setFaqDraft] = useState({ question: "", answer: "" });
  const [contactsDraft, setContactsDraft] = useState(() => ({ ...data.contacts }));
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  function patchData(patch) {
    onSave({ ...data, ...patch });
    setNotice("Изменения сохранены в этом браузере.");
  }

  function saveService(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const item = {
      id: editingServiceId || createId(),
      name: String(form.get("name") || "").trim(),
      category: String(form.get("category") || "care"),
      price: Math.max(0, Number(form.get("price")) || 0),
      duration: String(form.get("duration") || "").trim(),
      description: String(form.get("description") || "").trim(),
      badge: String(form.get("badge") || "").trim(),
      active: Boolean(form.get("active")),
    };
    const updatedServices = editingServiceId
      ? data.services.map((service) => service.id === editingServiceId ? item : service)
      : [...data.services, item];
    patchData({ services: updatedServices });
    setServiceDraft(null);
    setEditingServiceId("");
    event.currentTarget.reset();
  }

  function editService(service) {
    setEditingServiceId(service.id);
    setServiceDraft({ ...service });
    setNotice("");
  }

  function startNewService() {
    setEditingServiceId("");
    setServiceDraft({
      name: "",
      category: "injections",
      price: 0,
      duration: "",
      description: "",
      badge: "",
      active: true,
    });
  }

  function savePromo(event) {
    event.preventDefault();
    const durationHours = Math.max(1, Number(promoDraft.durationHours) || 1);
    const promo = {
      ...promoDraft,
      durationHours,
      deadlineAt: promoDraft.active
        ? new Date(Date.now() + durationHours * 60 * 60 * 1000).toISOString()
        : null,
    };
    patchData({ promo });
    setPromoDraft(promo);
  }

  function saveCase(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const beforeUrl = safeHttpsUrl(String(form.get("beforeUrl") || ""));
    const afterUrl = safeHttpsUrl(String(form.get("afterUrl") || ""));
    if (!beforeUrl || !afterUrl) {
      setNotice("Добавьте корректные ссылки на изображения с HTTPS.");
      return;
    }
    const item = {
      id: editingCaseId || createId(),
      title: String(form.get("title") || "").trim(),
      description: String(form.get("description") || "").trim(),
      beforeUrl,
      afterUrl,
    };
    patchData({
      cases: editingCaseId
        ? data.cases.map((entry) => entry.id === editingCaseId ? item : entry)
        : [...data.cases, item],
    });
    setCaseDraft(null);
    setEditingCaseId("");
  }

  function saveReview(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const item = {
      id: editingReviewId || createId(),
      name: String(form.get("name") || "").trim(),
      service: String(form.get("service") || "").trim(),
      text: String(form.get("text") || "").trim(),
      rating: Math.min(5, Math.max(1, Number(form.get("rating")) || 5)),
    };
    patchData({
      reviews: editingReviewId
        ? data.reviews.map((entry) => entry.id === editingReviewId ? item : entry)
        : [...data.reviews, item],
    });
    setReviewDraft(null);
    setEditingReviewId("");
  }

  function addFaq(event) {
    event.preventDefault();
    const question = faqDraft.question.trim();
    const answer = faqDraft.answer.trim();
    if (!question || !answer) return;
    patchData({ faqs: [...data.faqs, { id: createId(), question, answer }] });
    setFaqDraft({ question: "", answer: "" });
  }

  function saveContacts(event) {
    event.preventDefault();
    patchData({
      contacts: {
        ...contactsDraft,
        phone: contactsDraft.phone.replace(/[^\d+]/g, ""),
        instagram: safeHttpsUrl(contactsDraft.instagram, INSTAGRAM_URL),
      },
    });
  }

  function changePassword(event) {
    event.preventDefault();
    if (currentPassword !== data.password) {
      setNotice("Текущий пароль указан неверно.");
      return;
    }
    if (newPassword.trim().length < 6) {
      setNotice("Новый пароль должен содержать минимум 6 символов.");
      return;
    }
    patchData({ password: newPassword.trim() });
    setCurrentPassword("");
    setNewPassword("");
    setNotice("Пароль изменён и сохранён локально.");
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `asya-site-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function importData(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const imported = normalizeData(JSON.parse(await file.text()));
      if (onImport(imported)) setNotice("Резервная копия импортирована.");
    } catch (error) {
      console.error("Не удалось импортировать резервную копию:", error);
      setNotice(`Ошибка импорта: ${error.message}`);
    } finally {
      event.target.value = "";
    }
  }

  const tabs = [
    ["requests", "Заявки", data.requests.length],
    ["services", "Услуги"],
    ["promo", "Акция"],
    ["cases", "Кейсы и отзывы"],
    ["faq", "FAQ и контакты"],
    ["settings", "Настройки"],
  ];
  const visibleRequests = data.requests.filter((item) => requestFilter === "Все" || item.status === requestFilter);

  return (
    <div className="fixed inset-0 z-[90] overflow-y-auto bg-[#FAF8F5]" role="dialog" aria-modal="true" aria-label="Админ-панель">
      <header className="sticky top-0 z-10 border-b border-[#E8E1DA] bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-7">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-[#C98A76] font-serif text-2xl text-[#B8745F]">А</span>
            <div><p className="mb-0 font-serif text-xl leading-tight">Админ-панель</p><p className="mb-0 text-[9px] uppercase tracking-wider text-[#827a74]">Управление сайтом</p></div>
          </div>
          <button type="button" className="button-outline !min-h-10 !px-3 !text-[10px]" onClick={onClose}>Закрыть панель <Icon name="close" className="h-4 w-4" /></button>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2 sm:px-7" aria-label="Разделы админ-панели">
          {tabs.map(([id, label, count]) => (
            <button key={id} type="button" onClick={() => { setTab(id); setNotice(""); }}
              className={`shrink-0 rounded-full px-3 py-2 text-[10px] font-semibold transition ${tab === id ? "bg-[#262220] text-white" : "text-[#6B625C] hover:bg-[#F2ECE4]"}`}>
              {label}{count ? ` · ${count}` : ""}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-7 sm:py-9">
        <div className="mb-6 border border-amber-300 bg-amber-50 px-4 py-3 text-[11px] leading-5 text-amber-950">
          <strong>Демо-хранилище:</strong> пароль и заявки находятся в localStorage этого браузера, а проверка пароля выполняется на клиенте и может быть обойдена. Не сохраняйте реальные персональные или медицинские данные. Для рабочего сайта нужны серверная авторизация и защищённая база.
        </div>
        {(storageNotice || notice) && <p role="status" className="mb-5 border border-[#E8E1DA] bg-white px-4 py-3 text-xs text-[#6B625C]">{storageNotice || notice}</p>}

        {tab === "requests" && (
          <section>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div><p className="mb-1 text-[10px] font-bold uppercase tracking-[.2em] text-[#B8745F]">CRM</p><h1 className="font-serif text-4xl">Заявки на запись</h1></div>
              <label className="form-label min-w-48">Статус
                <select className={adminInputClass} value={requestFilter} onChange={(event) => setRequestFilter(event.target.value)}>
                  {["Все", "Новая", "Подтверждена", "Завершена"].map((status) => <option key={status}>{status}</option>)}
                </select>
              </label>
            </div>
            {visibleRequests.length === 0 ? (
              <div className="border border-dashed border-[#d8cec5] bg-white p-8 text-center text-sm text-[#827a74]">Заявок с таким статусом пока нет.</div>
            ) : (
              <div className="grid gap-3">
                {visibleRequests.map((item) => (
                  <article key={item.id} className="grid gap-4 border border-[#E8E1DA] bg-white p-4 sm:grid-cols-[1fr_auto] sm:p-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h2 className="mb-0 font-serif text-2xl">{item.name}</h2>
                        <span className="text-[10px] text-[#827a74]">{new Date(item.createdAt).toLocaleString("ru-RU")}</span>
                      </div>
                      <a className="mt-1 inline-block text-xs text-[#B8745F]" href={`tel:${item.phone}`}>{item.phone}</a>
                      <p className="mb-0 mt-2 text-xs"><strong>Процедура:</strong> {item.service}</p>
                      {item.comment && <p className="mb-0 mt-1 whitespace-pre-wrap text-xs text-[#6B625C]"><strong>Комментарий:</strong> {item.comment}</p>}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                      <select aria-label={`Статус заявки ${item.name}`} className={`${adminInputClass} !w-auto`} value={item.status}
                        onChange={(event) => patchData({ requests: data.requests.map((request) => request.id === item.id ? { ...request, status: event.target.value } : request) })}>
                        {["Новая", "Подтверждена", "Завершена"].map((status) => <option key={status}>{status}</option>)}
                      </select>
                      <a className="button-outline !min-h-10 !px-3 !text-[10px]" href={getWhatsAppUrl(item.phone, `Здравствуйте, ${item.name}! Пишу по вашей заявке: ${item.service}.`)} target="_blank" rel="noreferrer">WhatsApp</a>
                      <button type="button" className="button-outline !min-h-10 !px-3 !text-[10px] !text-red-700" onClick={() => {
                        if (window.confirm(`Удалить заявку ${item.name}?`)) patchData({ requests: data.requests.filter((request) => request.id !== item.id) });
                      }}>Удалить</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === "services" && (
          <section>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div><p className="mb-1 text-[10px] font-bold uppercase tracking-[.2em] text-[#B8745F]">Прайс</p><h1 className="font-serif text-4xl">Услуги</h1></div>
              <button type="button" className={adminButtonClass} onClick={startNewService}>Добавить услугу</button>
            </div>
            {serviceDraft && (
              <form key={editingServiceId || "new"} className="mb-6 grid gap-3 border border-[#E8E1DA] bg-white p-4 sm:grid-cols-2 sm:p-6" onSubmit={saveService}>
                <h2 className="col-span-full mb-1 font-serif text-2xl">{editingServiceId ? "Редактировать услугу" : "Новая услуга"}</h2>
                <label className={adminLabelClass}>Название<input className={adminInputClass} name="name" required defaultValue={serviceDraft.name} /></label>
                <label className={adminLabelClass}>Категория<select className={adminInputClass} name="category" defaultValue={serviceDraft.category}>{SERVICE_CATEGORIES.map((category) => <option key={category.id} value={category.id}>{category.label}</option>)}</select></label>
                <label className={adminLabelClass}>Цена, KGS<input className={adminInputClass} name="price" type="number" min="0" step="1" defaultValue={serviceDraft.price} /></label>
                <label className={adminLabelClass}>Длительность<input className={adminInputClass} name="duration" placeholder="Например, 60 минут" defaultValue={serviceDraft.duration} /></label>
                <label className={adminLabelClass}>Бейдж<input className={adminInputClass} name="badge" placeholder="Хит / Новинка" defaultValue={serviceDraft.badge} /></label>
                <label className="flex items-center gap-2 pt-5 text-xs"><input type="checkbox" name="active" defaultChecked={serviceDraft.active} /> Показывать на сайте</label>
                <label className={`${adminLabelClass} sm:col-span-2`}>Краткое описание<textarea className={adminInputClass} name="description" rows="3" required defaultValue={serviceDraft.description} /></label>
                <div className="flex gap-2 sm:col-span-2"><button className={adminButtonClass} type="submit">Сохранить</button><button className="button-outline" type="button" onClick={() => { setServiceDraft(null); setEditingServiceId(""); }}>Отмена</button></div>
              </form>
            )}
            <div className="grid gap-3 md:grid-cols-2">
              {data.services.map((service) => {
                const category = SERVICE_CATEGORIES.find((item) => item.id === service.category)?.label || "Уход и чистка";
                return (
                  <article key={service.id} className="flex flex-wrap items-start justify-between gap-4 border border-[#E8E1DA] bg-white p-4 sm:p-5">
                    <div className="min-w-[220px] flex-1">
                      <p className="mb-1 text-[9px] uppercase tracking-widest text-[#B8745F]">{category}{service.badge ? ` · ${service.badge}` : ""}{!service.active ? " · скрыта" : ""}</p>
                      <h2 className="mb-1 font-serif text-2xl">{service.name}</h2>
                      <p className="mb-2 text-xs leading-5 text-[#827a74]">{service.description}</p>
                      <p className="mb-0 text-xs font-semibold">{formatPrice(service.price)} <span className="font-normal text-[#827a74]">· {service.duration}</span></p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" className="button-outline !min-h-9 !px-3 !text-[10px]" onClick={() => editService(service)}>Изменить</button>
                      <button type="button" className="button-outline !min-h-9 !px-3 !text-[10px] !text-red-700" onClick={() => {
                        if (window.confirm(`Удалить услугу «${service.name}»?`)) patchData({ services: data.services.filter((item) => item.id !== service.id) });
                      }}>Удалить</button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {tab === "promo" && (
          <section className="max-w-3xl">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[.2em] text-[#B8745F]">Главный баннер</p>
            <h1 className="mb-5 font-serif text-4xl">Редактор акции</h1>
            <form className="grid gap-4 border border-[#E8E1DA] bg-white p-4 sm:grid-cols-2 sm:p-6" onSubmit={savePromo}>
              <label className={`${adminLabelClass} sm:col-span-2`}>Заголовок<input className={adminInputClass} value={promoDraft.title} onChange={(event) => setPromoDraft({ ...promoDraft, title: event.target.value })} required /></label>
              <label className={`${adminLabelClass} sm:col-span-2`}>Описание<textarea className={adminInputClass} rows="4" value={promoDraft.description} onChange={(event) => setPromoDraft({ ...promoDraft, description: event.target.value })} /></label>
              <label className={adminLabelClass}>Старая цена, KGS<input className={adminInputClass} type="number" min="0" value={promoDraft.oldPrice} onChange={(event) => setPromoDraft({ ...promoDraft, oldPrice: event.target.value })} /></label>
              <label className={adminLabelClass}>Акционная цена, KGS<input className={adminInputClass} type="number" min="0" value={promoDraft.price} onChange={(event) => setPromoDraft({ ...promoDraft, price: event.target.value })} /></label>
              <label className={adminLabelClass}>Длительность таймера, часов<input className={adminInputClass} type="number" min="1" value={promoDraft.durationHours} onChange={(event) => setPromoDraft({ ...promoDraft, durationHours: event.target.value })} /></label>
              <label className="flex items-center gap-2 pt-5 text-xs"><input type="checkbox" checked={promoDraft.active} onChange={(event) => setPromoDraft({ ...promoDraft, active: event.target.checked })} /> Показывать акцию</label>
              <p className="mb-0 text-[10px] leading-5 text-[#827a74] sm:col-span-2">Таймер начнётся заново при сохранении активной акции. Указывайте только подтверждённые цены и сроки.</p>
              <button type="submit" className={`${adminButtonClass} sm:col-span-2`}>Сохранить акцию и запустить таймер</button>
            </form>
          </section>
        )}

        {tab === "cases" && (
          <section>
            <div className="mb-6 grid gap-8 xl:grid-cols-2">
              <div>
                <div className="mb-4 flex items-end justify-between gap-3"><div><p className="mb-1 text-[10px] font-bold uppercase tracking-[.2em] text-[#B8745F]">Портфолио</p><h1 className="font-serif text-3xl">Кейсы «До / После»</h1></div><button type="button" className="button-outline !min-h-10 !px-3 !text-[10px]" onClick={() => { setCaseDraft({ title: "", description: "", beforeUrl: "", afterUrl: "" }); setEditingCaseId(""); }}>Добавить</button></div>
                {caseDraft && (
                  <form key={editingCaseId || "new-case"} className="mb-4 grid gap-3 border border-[#E8E1DA] bg-white p-4" onSubmit={saveCase}>
                    <label className={adminLabelClass}>Название процедуры<input className={adminInputClass} name="title" required defaultValue={caseDraft.title} /></label>
                    <label className={adminLabelClass}>Описание результата<textarea className={adminInputClass} name="description" rows="2" defaultValue={caseDraft.description} /></label>
                    <label className={adminLabelClass}>Ссылка на фото «До» (HTTPS)<input className={adminInputClass} name="beforeUrl" type="url" required defaultValue={caseDraft.beforeUrl} /></label>
                    <label className={adminLabelClass}>Ссылка на фото «После» (HTTPS)<input className={adminInputClass} name="afterUrl" type="url" required defaultValue={caseDraft.afterUrl} /></label>
                    <div className="flex gap-2"><button className={adminButtonClass}>Сохранить кейс</button><button type="button" className="button-outline" onClick={() => setCaseDraft(null)}>Отмена</button></div>
                  </form>
                )}
                <div className="grid gap-3">
                  {data.cases.map((item) => (
                    <article key={item.id} className="flex items-center justify-between gap-3 border border-[#E8E1DA] bg-white p-3">
                      <div><h2 className="mb-0 font-serif text-xl">{item.title}</h2><p className="mb-0 text-[10px] text-[#827a74]">{item.description}</p></div>
                      <div className="flex gap-1"><button type="button" className="text-[10px] text-[#B8745F]" onClick={() => { setCaseDraft(item); setEditingCaseId(item.id); }}>Изменить</button><button type="button" className="px-2 text-[10px] text-red-700" onClick={() => patchData({ cases: data.cases.filter((entry) => entry.id !== item.id) })}>Удалить</button></div>
                    </article>
                  ))}
                  {data.cases.length === 0 && <p className="border border-dashed border-[#d8cec5] p-5 text-xs text-[#827a74]">Добавьте кейсы. Загружайте только фото с разрешением пациента.</p>}
                </div>
              </div>

              <div>
                <div className="mb-4 flex items-end justify-between gap-3"><div><p className="mb-1 text-[10px] font-bold uppercase tracking-[.2em] text-[#B8745F]">Обратная связь</p><h2 className="font-serif text-3xl">Отзывы</h2></div><button type="button" className="button-outline !min-h-10 !px-3 !text-[10px]" onClick={() => { setReviewDraft({ name: "", service: "", text: "", rating: 5 }); setEditingReviewId(""); }}>Добавить</button></div>
                {reviewDraft && (
                  <form key={editingReviewId || "new-review"} className="mb-4 grid gap-3 border border-[#E8E1DA] bg-white p-4" onSubmit={saveReview}>
                    <label className={adminLabelClass}>Имя<input className={adminInputClass} name="name" required defaultValue={reviewDraft.name} /></label>
                    <label className={adminLabelClass}>Процедура<input className={adminInputClass} name="service" defaultValue={reviewDraft.service} /></label>
                    <label className={adminLabelClass}>Отзыв<textarea className={adminInputClass} name="text" rows="3" required defaultValue={reviewDraft.text} /></label>
                    <label className={adminLabelClass}>Оценка<select className={adminInputClass} name="rating" defaultValue={reviewDraft.rating}>{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} из 5</option>)}</select></label>
                    <div className="flex gap-2"><button className={adminButtonClass}>Сохранить отзыв</button><button type="button" className="button-outline" onClick={() => setReviewDraft(null)}>Отмена</button></div>
                  </form>
                )}
                <div className="grid gap-3">
                  {data.reviews.map((item) => (
                    <article key={item.id} className="border border-[#E8E1DA] bg-white p-4">
                      <div className="flex justify-between gap-2"><h3 className="font-serif text-xl">{item.name}</h3><span className="text-xs text-[#B8745F]">{"★".repeat(item.rating)}</span></div>
                      <p className="text-[10px] text-[#827a74]">{item.service}</p><p className="text-xs leading-5">{item.text}</p>
                      <div className="flex gap-3"><button type="button" className="text-[10px] text-[#B8745F]" onClick={() => { setReviewDraft(item); setEditingReviewId(item.id); }}>Изменить</button><button type="button" className="text-[10px] text-red-700" onClick={() => patchData({ reviews: data.reviews.filter((entry) => entry.id !== item.id) })}>Удалить</button></div>
                    </article>
                  ))}
                  {data.reviews.length === 0 && <p className="border border-dashed border-[#d8cec5] p-5 text-xs text-[#827a74]">Добавляйте только реальные отзывы, полученные с разрешением на публикацию.</p>}
                </div>
              </div>
            </div>
          </section>
        )}

        {tab === "faq" && (
          <section className="grid gap-8 lg:grid-cols-2">
            <div>
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[.2em] text-[#B8745F]">Информация для клиентов</p><h1 className="mb-5 font-serif text-4xl">FAQ</h1>
              <form className="mb-5 grid gap-3 border border-[#E8E1DA] bg-white p-4" onSubmit={addFaq}>
                <label className={adminLabelClass}>Вопрос<input className={adminInputClass} value={faqDraft.question} onChange={(event) => setFaqDraft({ ...faqDraft, question: event.target.value })} required /></label>
                <label className={adminLabelClass}>Ответ<textarea className={adminInputClass} rows="3" value={faqDraft.answer} onChange={(event) => setFaqDraft({ ...faqDraft, answer: event.target.value })} required /></label>
                <button className={adminButtonClass}>Добавить вопрос</button>
              </form>
              <div className="grid gap-2">
                {data.faqs.map((item) => <article key={item.id} className="flex justify-between gap-3 border border-[#E8E1DA] bg-white p-3"><div><h2 className="mb-1 font-serif text-lg">{item.question}</h2><p className="mb-0 text-xs text-[#827a74]">{item.answer}</p></div><button type="button" aria-label={`Удалить вопрос ${item.question}`} className="shrink-0 text-xs text-red-700" onClick={() => patchData({ faqs: data.faqs.filter((entry) => entry.id !== item.id) })}>Удалить</button></article>)}
              </div>
            </div>
            <div>
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[.2em] text-[#B8745F]">Как вас найти</p><h2 className="mb-5 font-serif text-4xl">Контакты</h2>
              <form className="grid gap-3 border border-[#E8E1DA] bg-white p-4" onSubmit={saveContacts}>
                <label className={adminLabelClass}>WhatsApp, номер с кодом страны<input className={adminInputClass} type="tel" value={contactsDraft.phone} placeholder="+996 ..." onChange={(event) => setContactsDraft({ ...contactsDraft, phone: event.target.value })} /></label>
                <label className={adminLabelClass}>Ссылка на Instagram<input className={adminInputClass} type="url" value={contactsDraft.instagram} onChange={(event) => setContactsDraft({ ...contactsDraft, instagram: event.target.value })} /></label>
                <label className={adminLabelClass}>Адрес кабинета<input className={adminInputClass} value={contactsDraft.address} onChange={(event) => setContactsDraft({ ...contactsDraft, address: event.target.value })} /></label>
                <label className={adminLabelClass}>График работы<input className={adminInputClass} value={contactsDraft.hours} placeholder="Например, по предварительной записи" onChange={(event) => setContactsDraft({ ...contactsDraft, hours: event.target.value })} /></label>
                <button className={adminButtonClass}>Сохранить контакты</button>
              </form>
            </div>
          </section>
        )}

        {tab === "settings" && (
          <section className="grid max-w-3xl gap-7">
            <div>
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[.2em] text-[#B8745F]">Доступ</p><h1 className="mb-4 font-serif text-4xl">Сменить пароль</h1>
              <form className="grid gap-3 border border-[#E8E1DA] bg-white p-4 sm:grid-cols-2" onSubmit={changePassword}>
                <label className={adminLabelClass}>Текущий пароль<input className={adminInputClass} type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required /></label>
                <label className={adminLabelClass}>Новый пароль<input className={adminInputClass} type="password" minLength="6" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required /></label>
                <button className={`${adminButtonClass} sm:col-span-2`}>Сохранить пароль</button>
              </form>
            </div>
            <div>
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[.2em] text-[#B8745F]">Перенос данных</p><h2 className="mb-4 font-serif text-4xl">Резервная копия</h2>
              <div className="grid gap-3 border border-[#E8E1DA] bg-white p-4 sm:grid-cols-2">
                <button type="button" className={adminButtonClass} onClick={exportData}>Экспортировать JSON</button>
                <label className="button-outline cursor-pointer"><span>Импортировать JSON</span><input className="sr-only" type="file" accept="application/json,.json" onChange={importData} /></label>
                <p className="mb-0 text-[10px] leading-5 text-[#827a74] sm:col-span-2">Резервная копия содержит заявки и пароль. Храните файл в безопасном месте и не отправляйте его посторонним.</p>
                <button type="button" className="button-outline !text-red-700 sm:col-span-2" onClick={onReset}>Сбросить к стандартным настройкам</button>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default function App() {
  const [initialStorage] = useState(readStoredData);
  const [initialRoute] = useState(() => ({
    admin: isAdminPath(),
    authenticated: readAdminSession(),
  }));
  const [siteData, setSiteData] = useState(initialStorage.data);
  const [storageNotice, setStorageNotice] = useState(initialStorage.error);
  const [activeFilter, setActiveFilter] = useState("all");
  const [openFaq, setOpenFaq] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedService, setSelectedService] = useState("");
  const [loginOpen, setLoginOpen] = useState(initialRoute.admin && !initialRoute.authenticated);
  const [adminOpen, setAdminOpen] = useState(initialRoute.admin && initialRoute.authenticated);
  const [adminRevision, setAdminRevision] = useState(0);

  useEffect(() => {
    function handlePopState() {
      const adminRoute = isAdminPath();
      const authenticated = adminRoute && readAdminSession();
      setLoginOpen(adminRoute && !authenticated);
      setAdminOpen(adminRoute && authenticated);
      setBookingOpen(false);
      setMenuOpen(false);
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function saveSiteData(nextData) {
    const normalized = normalizeData(nextData);
    setSiteData(normalized);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      setStorageNotice("");
    } catch (error) {
      console.error("Не удалось сохранить данные сайта в localStorage:", error);
      setStorageNotice("Изменения показаны на странице, но браузер не смог сохранить их локально.");
    }
  }

  const openBooking = (service = "") => {
    setSelectedService(service);
    setBookingOpen(true);
    setMenuOpen(false);
  };
  const closeBooking = useCallback(() => setBookingOpen(false), []);
  const closeAdmin = useCallback(() => {
    writeAdminSession(false);
    if (isAdminPath()) window.history.replaceState(null, "", "/");
    setAdminOpen(false);
    setLoginOpen(false);
  }, []);
  const closeLogin = useCallback(() => {
    writeAdminSession(false);
    if (isAdminPath()) window.history.replaceState(null, "", "/");
    setLoginOpen(false);
  }, []);
  const visibleServices = siteData.services.filter((service) =>
    service.active && (activeFilter === "all" || service.category === activeFilter)
  );
  const openAdmin = useCallback(() => {
    setMenuOpen(false);
    if (!isAdminPath()) window.history.pushState({ page: "admin" }, "", "/admin");
    const authenticated = readAdminSession();
    setLoginOpen(!authenticated);
    setAdminOpen(authenticated);
    setBookingOpen(false);
  }, []);
  const loginAdmin = (password) => {
    if (password !== siteData.password) return false;
    writeAdminSession(true);
    setLoginOpen(false);
    setAdminOpen(true);
    return true;
  };
  const restoreData = (imported) => {
    if (!window.confirm("Импорт заменит все текущие данные сайта. Продолжить?")) return false;
    saveSiteData(imported);
    setAdminRevision((revision) => revision + 1);
    return true;
  };
  const resetData = () => {
    if (!window.confirm("Сбросить заявки, услуги, отзывы и настройки к значениям по умолчанию?")) return;
    saveSiteData(createDefaultData());
    setAdminRevision((revision) => revision + 1);
  };
  const createRequest = (request) => {
    saveSiteData({ ...siteData, requests: [request, ...siteData.requests] });
  };

  return (
    <div className="min-h-screen scroll-smooth bg-[#FAF8F5] font-sans text-[#262220]">
      <header className="sticky top-0 z-40 border-b border-[#262220]/[.07] bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-4 px-5 lg:px-10">
          <a href="#top" className="flex shrink-0 items-center gap-2.5" aria-label="Ася — на главную">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-[#C98A76] font-serif text-2xl text-[#B8745F]">А</span>
            <span><span className="block font-serif text-[22px] leading-none">Ася</span><span className="mt-1 block text-[9px] uppercase tracking-[.13em] text-[#827a74]">косметолог · Бишкек</span></span>
          </a>
          <nav className={`${menuOpen ? "flex" : "hidden"} absolute left-0 right-0 top-[71px] flex-col border-b border-[#E8E1DA] bg-[#FAF8F5] px-5 pb-4 md:static md:flex md:flex-row md:items-center md:gap-5 md:border-0 md:bg-transparent md:p-0 lg:gap-7`} aria-label="Основная навигация">
            {[["#about", "О враче"], ["#services", "Услуги"], ["#offer", "Акция"], ["#results", "Результаты"], ["#reviews", "Отзывы"], ["#faq", "FAQ"]]
              .filter(([href]) => href !== "#offer" || siteData.promo.active)
              .map(([href, label]) => (
              <a key={href} href={href} onClick={() => setMenuOpen(false)} className="border-b border-[#E8E1DA] py-2.5 text-xs text-[#6B625C] transition hover:text-[#B8745F] md:border-0 md:py-0">{label}</a>
            ))}
            <button type="button" className="py-2.5 text-left text-xs text-[#B8745F] md:hidden" onClick={openAdmin}>Админ-панель</button>
          </nav>
          <div className="flex items-center gap-2">
            <button type="button" className="button-outline hidden !min-h-10 !px-3 !text-[10px] md:inline-flex" onClick={openAdmin}>Админ-панель</button>
            <button type="button" className="button-primary !min-h-10 !px-3 !text-[10px] sm:!px-4" onClick={() => openBooking()}>Записаться <Icon name="arrow" className="h-3.5 w-3.5" /></button>
            <button type="button" onClick={() => setMenuOpen((value) => !value)} aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"} aria-expanded={menuOpen} className="grid h-10 w-10 place-items-center md:hidden">
              <Icon name={menuOpen ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
          <div className="pointer-events-none absolute -right-36 -top-40 h-[540px] w-[540px] rounded-full border border-[#eee6de] sm:h-[700px] sm:w-[700px]" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 md:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:px-10">
            <div className="relative z-10">
              <p className="mb-4 text-[10px] font-bold uppercase tracking-[.22em] text-[#B8745F]">Медицинская косметология · Бишкек</p>
              <h1 className="max-w-3xl font-serif text-[clamp(3.55rem,8vw,6.6rem)] leading-[.86] tracking-[-.04em]">
                Здоровая кожа.<br /><em className="font-normal text-[#B8745F]">Ваша красота.</em>
              </h1>
              <p className="mt-6 max-w-lg text-sm leading-7 text-[#6B625C] sm:text-base">
                Бережный уход с медицинским подходом. Помогаю подобрать процедуры и домашний уход с учётом особенностей вашей кожи.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button type="button" onClick={() => openBooking()} className="button-primary">Записаться на консультацию <Icon name="arrow" className="h-4 w-4" /></button>
                <a href="#services" className="button-outline">Смотреть услуги</a>
              </div>
              <div className="mt-8 flex flex-wrap gap-2">
                {[
                  ["✳", "Медицинское образование"],
                  ["5+", "лет практического опыта"],
                  [<Icon name="pin" className="h-4 w-4" />, "Бишкек, Кыргызстан"],
                ].map(([mark, text]) => (
                  <div key={text} className="flex items-center gap-2 border border-[#E8E1DA] bg-white/60 px-3 py-2.5 text-[10px] text-[#6B625C]">
                    <span className="text-[#B8745F]">{mark}</span>{text}
                  </div>
                ))}
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[500px] md:ml-auto">
              <div className="relative aspect-[.88] overflow-hidden bg-[#E8DDD1]">
                <img
                  src="https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?auto=format&fit=crop&w=1000&q=85"
                  alt="Портрет женщины в мягком естественном свете"
                  fetchPriority="high"
                  className="h-full w-full object-cover object-[center_35%]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#29221d]/20 via-transparent to-transparent" />
              </div>
              <div className="absolute -left-2 top-5 grid h-[86px] w-[86px] -rotate-6 place-items-center rounded-full bg-[#C98A76] text-center text-white shadow-lg sm:-left-7 sm:top-8 sm:h-24 sm:w-24">
                <span className="max-w-[65px] font-serif text-base leading-tight sm:text-lg">Красота<br />с заботой</span>
              </div>
              <div className="absolute -bottom-4 right-0 max-w-[190px] bg-[#fffdfa] p-4 shadow-lg sm:-right-5 sm:p-5">
                <p className="font-serif text-2xl leading-none">Ася</p>
                <p className="mb-0 mt-2 text-[10px] leading-4 text-[#827a74]">Косметолог с медицинским образованием</p>
              </div>
              <p className="absolute bottom-4 left-3 text-[9px] uppercase tracking-[.18em] text-white [writing-mode:vertical-rl]">Бишкек · Кыргызстан</p>
            </div>
          </div>
        </section>

        <div className="border-y border-[#E8E1DA] bg-[#F2ECE4]">
          <div className="mx-auto flex max-w-7xl flex-wrap justify-around gap-x-6 gap-y-2 px-5 py-4 font-serif text-base text-[#6B625C] sm:text-xl lg:px-10">
            {["Безопасность", "Индивидуальный подход", "Забота о коже", "Естественный результат"].map((item) => <span key={item} className="flex items-center gap-5">{item}<span className="text-xs text-[#C98A76]">✳</span></span>)}
          </div>
        </div>

        <section id="services" className="scroll-mt-24 bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-5 lg:px-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="mb-3 text-[10px] font-bold uppercase tracking-[.22em] text-[#B8745F]">Процедуры и уход</p>
                <h2 className="font-serif text-5xl leading-[.92] sm:text-6xl">Подходящее —<br />для вашей кожи</h2>
                <p className="mt-4 max-w-xl text-sm leading-6 text-[#6B625C]">Начинаем с консультации: обсудим состояние кожи, ваши пожелания и подберём бережный план.</p>
              </div>
              <button type="button" onClick={() => openBooking()} className="self-start pb-1 text-left text-xs font-semibold uppercase tracking-wider text-[#262220] hover:text-[#B8745F] sm:self-auto">
                Не знаете, что выбрать? <span className="ml-1 text-lg text-[#B8745F]">↗</span>
              </button>
            </div>
            <div className="mt-7 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Фильтр услуг">
              {filters.map(([id, label]) => (
                <button key={id} type="button" onClick={() => setActiveFilter(id)} aria-pressed={activeFilter === id}
                  className={`shrink-0 rounded-full border px-4 py-2 text-[10px] transition ${activeFilter === id ? "border-[#262220] bg-[#262220] text-white" : "border-[#E8E1DA] text-[#6B625C] hover:border-[#262220] hover:text-[#262220]"}`}>
                  {label}
                </button>
              ))}
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {visibleServices.map((service, index) => (
                <article key={service.id} className="group flex min-h-[270px] flex-col border border-[#E8E1DA] bg-[#FAF8F5] p-5 transition duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#302a24]/[.06] sm:p-6">
                  <div className="mb-4 flex items-center justify-between text-[9px] font-semibold uppercase tracking-[.14em] text-[#B8745F]">
                    <span>{SERVICE_CATEGORIES.find((category) => category.id === service.category)?.label}{service.badge ? ` · ${service.badge}` : ""}</span><span className="font-serif text-base font-normal text-[#aaa19a]">0{index + 1}</span>
                  </div>
                  <h3 className="font-serif text-[27px] leading-tight">{service.name}</h3>
                  <p className="mt-2 text-xs leading-6 text-[#827a74]">{service.description}</p>
                  <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#E8E1DA] pt-4">
                    <span className="text-xs font-semibold">{formatPrice(service.price)}<small className="mt-1 block text-[9px] font-normal text-[#827a74]">{service.duration}</small></span>
                    <button type="button" onClick={() => openBooking(service.name)} className="pb-1 text-[10px] font-bold text-[#B8745F] transition hover:text-[#262220]">Записаться ↗</button>
                  </div>
                </article>
              ))}
            </div>
            <p className="mt-4 text-[10px] leading-5 text-[#827a74]">
              Цены и длительность указаны для ориентира. Подтвердите стоимость и план процедуры на консультации.
            </p>
          </div>
        </section>

        {siteData.promo.active && (
          <section id="offer" className="scroll-mt-24 bg-[#F2ECE4] py-12 sm:py-20">
            <div className="mx-auto grid max-w-7xl overflow-hidden bg-[#E8D9CF] md:grid-cols-2 lg:px-0">
              <div className="relative min-h-[260px] md:min-h-[390px]">
                <img src="https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1100&q=85" alt="Атмосфера спокойного косметологического ухода" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[center_42%]" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#E8D9CF]/40" />
              </div>
              <div className="flex flex-col justify-center px-6 py-9 sm:px-12 sm:py-12 lg:px-16">
                <p className="mb-3 text-[10px] font-bold uppercase tracking-[.22em] text-[#B8745F]">Комплексное предложение</p>
                <h2 className="max-w-lg font-serif text-5xl leading-[.94] sm:text-6xl">{siteData.promo.title}</h2>
                <p className="mt-4 max-w-md text-xs leading-6 text-[#6B625C]">{siteData.promo.description}</p>
                {(siteData.promo.oldPrice || siteData.promo.price) && (
                  <div className="mt-4 flex items-center gap-3 text-sm">
                    {siteData.promo.oldPrice && <s className="text-[#827a74]">{formatPrice(siteData.promo.oldPrice)}</s>}
                    {siteData.promo.price && <strong className="text-[#B8745F]">{formatPrice(siteData.promo.price)}</strong>}
                  </div>
                )}
                <Countdown promo={siteData.promo} />
                <button type="button" onClick={() => openBooking(siteData.promo.title)} className="button-primary mt-5 w-fit">
                  Узнать условия и записаться <Icon name="arrow" className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>
        )}

        <section id="about" className="scroll-mt-24 py-16 sm:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 md:grid-cols-[.9fr_1.1fr] lg:gap-20 lg:px-10">
            <div className="relative w-[90%]">
              <div className="aspect-[.87] bg-[#F2ECE4]">
                <img src="https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=900&q=85" alt="Уход за кожей лица" loading="lazy" className="h-full w-full object-cover object-[center_32%]" />
              </div>
              <div className="absolute -bottom-4 -right-5 -z-10 h-3/4 w-3/4 border border-[#C98A76]" />
            </div>
            <div>
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[.22em] text-[#B8745F]">О враче</p>
              <h2 className="font-serif text-5xl leading-[.94] sm:text-6xl">Красота начинается с бережного отношения</h2>
              <p className="mt-5 text-sm leading-7 text-[#6B625C]">
                Я Ася — косметолог с медицинским образованием и опытом практики более пяти лет. Для меня важно понять, что действительно нужно коже, объяснить каждый этап и подобрать уход, который подходит именно вам.
              </p>
              <p className="mt-3 text-sm leading-7 text-[#6B625C]">
                На консультации обсудим запрос, противопоказания и ожидания. Сопровождение после процедуры и рекомендации по восстановлению зависят от выбранного плана.
              </p>
              <div className="my-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  "Медицинский подход и индивидуальная оценка",
                  "Стерильность и внимательное отношение к безопасности",
                  "Обсуждение показаний и возможных ограничений",
                  "Сопровождение и домашний уход по рекомендациям",
                ].map((point) => (
                  <div key={point} className="flex items-start gap-2.5 text-[11px] leading-5 text-[#625c57]">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-[#e8c8bc] text-[#B8745F]"><Icon name="check" className="h-3 w-3" /></span>{point}
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => openBooking()} className="button-primary">Познакомиться на консультации <Icon name="arrow" className="h-4 w-4" /></button>
            </div>
          </div>
        </section>

        <section id="results" className="scroll-mt-24 bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-5 lg:px-10">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[.22em] text-[#B8745F]">Результаты и забота</p>
            <h2 className="font-serif text-5xl leading-[.94] sm:text-6xl">Красота — в деталях</h2>
            <p className="mt-4 max-w-xl text-sm leading-6 text-[#6B625C]">
              Перемещайте ползунок для сравнения. Каждая история и результат индивидуальны.
            </p>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {siteData.cases.map((item) => <CaseComparison key={item.id} item={item} />)}
            </div>
            {siteData.cases.length === 0 && <p className="mt-6 border border-dashed border-[#d8cec5] p-6 text-xs text-[#827a74]">Примеры работ появятся здесь. Публикуются только материалы с разрешением пациента.</p>}
          </div>
        </section>

        <section id="reviews" className="scroll-mt-24 py-14 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-6 border border-[#E8E1DA] bg-[#F2ECE4] px-6 py-8 md:grid-cols-[.9fr_1.1fr] md:items-center md:gap-10 md:px-12 md:py-12 lg:px-16">
            <div>
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[.22em] text-[#B8745F]">Отзывы пациентов</p>
              <h2 className="font-serif text-5xl leading-[.94] sm:text-6xl">Доверие — в диалоге</h2>
              <p className="mt-4 text-sm leading-6 text-[#6B625C]">Читайте впечатления пациентов и смотрите обновления в профиле Аси.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {siteData.reviews.length > 0 ? siteData.reviews.map((review) => (
                <article key={review.id} className="border-l border-[#d5b9aa] bg-white/40 py-2 pl-4">
                  <p className="mb-1 font-serif text-xl leading-snug text-[#5e5752]">«{review.text}»</p>
                  <p className="mb-0 text-[10px] text-[#827a74]">{review.name}{review.service ? ` · ${review.service}` : ""}</p>
                  <p className="mb-0 text-xs text-[#B8745F]" aria-label={`Оценка ${review.rating} из 5`}>{"★".repeat(review.rating)}</p>
                </article>
              )) : (
                <p className="border-l border-[#d5b9aa] py-2 pl-5 text-sm leading-6 text-[#6B625C]">Отзывы пациентов будут добавлены после получения разрешения на публикацию.</p>
              )}
              <a href={siteData.contacts.instagram} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#262220] hover:text-[#B8745F]">Instagram <Icon name="arrow" className="h-4 w-4 text-[#B8745F]" /></a>
            </div>
          </div>
        </section>

        <section id="faq" className="scroll-mt-24 bg-white py-16 sm:py-24">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 md:grid-cols-[.72fr_1.28fr] md:gap-16 lg:px-10">
            <div>
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[.22em] text-[#B8745F]">FAQ</p>
              <h2 className="font-serif text-5xl leading-[.94] sm:text-6xl">Частые вопросы</h2>
              <p className="mt-4 text-sm leading-6 text-[#6B625C]">Не нашли ответ? Напишите — обсудим ваш вопрос до записи.</p>
            </div>
            <div className="border-t border-[#E8E1DA]">
              {siteData.faqs.map((faq, index) => (
                <div key={faq.id} className="border-b border-[#E8E1DA]">
                  <button type="button" className="flex w-full items-center justify-between gap-5 py-5 text-left font-serif text-xl sm:text-2xl" aria-expanded={openFaq === index} onClick={() => setOpenFaq(openFaq === index ? -1 : index)}>
                    {faq.question}<span className="shrink-0 font-sans text-lg text-[#B8745F]">{openFaq === index ? "−" : "+"}</span>
                  </button>
                  <div className={`grid transition-[grid-template-rows,opacity] duration-300 ${openFaq === index ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                    <div className="overflow-hidden"><p className="max-w-2xl pb-5 pr-8 text-xs leading-6 text-[#827a74]">{faq.answer}</p></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#E7D8CE] py-14 sm:py-20">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-5 sm:flex-row sm:items-center lg:px-10">
            <div>
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[.22em] text-[#B8745F]">Бишкек · Кыргызстан</p>
              <h2 className="max-w-2xl font-serif text-5xl leading-[.94] sm:text-6xl">Давайте позаботимся о вашей коже</h2>
              <p className="mb-0 mt-4 text-xs text-[#70615a]">{siteData.contacts.address || "Бишкек, Кыргызстан"}{siteData.contacts.hours ? ` · ${siteData.contacts.hours}` : ""}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => openBooking()} className="button-primary">Оставить заявку <Icon name="arrow" className="h-4 w-4" /></button>
              {siteData.contacts.phone && <a href={getWhatsAppUrl(siteData.contacts.phone, "Здравствуйте! Хочу записаться на консультацию.")} target="_blank" rel="noreferrer" className="button-outline">WhatsApp <Icon name="arrow" className="h-4 w-4" /></a>}
              <a href={siteData.contacts.instagram} target="_blank" rel="noreferrer" className="button-outline">Instagram <Icon name="arrow" className="h-4 w-4" /></a>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#262220] py-7 text-[#f5eee7]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 md:flex-row md:items-center md:justify-between lg:px-10">
          <a href="#top" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-full border border-[#C98A76] font-serif text-xl text-[#d99884]">А</span>
            <span><span className="block font-serif text-xl leading-none">Ася</span><span className="mt-1 block text-[8px] uppercase tracking-[.13em] text-[#bcb2aa]">косметолог · Бишкек</span></span>
          </a>
          <div className="text-[10px] leading-5 text-[#bcb2aa]">
            <p className="mb-1">Бишкек, Кыргызстан{siteData.contacts.address ? ` · ${siteData.contacts.address}` : ""}</p>
            <p className="mb-0">{siteData.contacts.hours || "График работы уточняйте при записи."} Услуги оказываются после консультации.</p>
            {siteData.contacts.phone && <a href={`tel:${siteData.contacts.phone}`} className="mt-1 inline-block hover:text-[#d99884]">{siteData.contacts.phone}</a>}
          </div>
          <div className="flex gap-5 text-[11px]">
            <a href={siteData.contacts.instagram} target="_blank" rel="noreferrer" className="hover:text-[#d99884]">Instagram</a>
            <button type="button" className="hover:text-[#d99884]" onClick={() => openBooking()}>Запись</button>
            <button type="button" className="hover:text-[#d99884]" onClick={openAdmin}>Админ-панель</button>
          </div>
        </div>
        <div className="mx-auto mt-5 max-w-7xl border-t border-white/10 px-5 pt-4 text-[9px] leading-5 text-[#9b9189] lg:px-10">
          Информация на сайте не заменяет консультацию специалиста. У процедур есть противопоказания; индивидуальный результат не гарантируется.
        </div>
      </footer>

      {bookingOpen && <BookingModal onClose={closeBooking} initialService={selectedService} services={siteData.services} promo={siteData.promo} contacts={siteData.contacts} onCreateRequest={createRequest} />}
      {loginOpen && <AdminLoginModal onClose={closeLogin} onLogin={loginAdmin} />}
      {adminOpen && <AdminPanel key={adminRevision} data={siteData} onSave={saveSiteData} onClose={closeAdmin} onReset={resetData} onImport={restoreData} storageNotice={storageNotice} />}
    </div>
  );
}
