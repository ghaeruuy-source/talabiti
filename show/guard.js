// نسخة عرض للمشاهدة فقط: التنقل مسموح، وكل كتابة أو حفظ أو إرسال ممنوع.
// البيانات وهمية وبالذاكرة فقط: ما تلمس تخزين الموقع الحقيقي ولا تتصل بأي قاعدة بيانات.
(() => {
  const SHOP = document.documentElement.dataset.page === "shop";
  const DB_KEY = "talabiti_demo_v3";

  // بيانات العرض: كلها وهمية، والتواريخ تنحسب نسبةً لليوم
  const at = h => new Date(Date.now() - h * 36e5).toISOString(), day = h => at(h).slice(0, 10);
  const basket = (n, k) => [{ link: `https://ar.shein.com/demo-p-${k}.html`, name: `سلة شي ان كاملة (${n} قطعة)`, size: "—", qty: 1, orig: 0, sale: 0, img: "", basket: true, count: n }];
  const base = { address: "", note: "", stage: 0, ship_mode: "air", payments: [], paid_iqd: 0, deposit_paid: false, admin_note: "" };
  const same = SHOP ? { customer_name: "زينب حسين", phone: "07703333333", city: "بابل" } : {};
  const data = {
    seq: 1006,
    settings: [{ id: 1, shop_name: "طلبيتي", whatsapp: "", shein_url: "https://ar.shein.com/", rate_aed: 413.887, ship_per_kg: 15000, ship_sea_per_cbm: 350000, commission_pct: 5, delivery: 5000, deposit_pct: 0, updated_at: at(1) }],
    coupons: [
      { id: 1, code: "SHEIN20", pct: 20, min_aed: 146.9, active: true, created_at: at(50) },
      { id: 2, code: "NEW10", pct: 10, min_aed: 0, active: true, created_at: at(40) }
    ],
    price_requests: [{ id: 101, code: "DEMOPR01", link: "https://onelink.shein.com/demo/cart1", phone: "07705555555", status: "pending", total_aed: null, pieces: null, admin_note: "", used: false, auto: false, created_at: at(0.2) }],
    expenses: [
      { id: 1, title: "أجرة نقل", category: "شحن", amount_iqd: 5000, spent_on: day(48), created_at: at(48) },
      { id: 2, title: "أكياس تغليف", category: "تغليف", amount_iqd: 3000, spent_on: day(24), created_at: at(24) }
    ],
    orders: [
      { ...base, id: 1001, code: "DEMO01", customer_name: "سارة أحمد", phone: "07701111111", city: "بغداد", address: "المنصور", items: basket(5, 1), orig_aed: 0, sale_aed: 0, status: "pending", created_at: at(2) },
      { ...base, id: 1002, code: "DEMO02", customer_name: "مريم علي", phone: "07702222222", city: "البصرة", address: "العشار", items: [{ link: "https://ar.shein.com/demo-p-2.html", name: "فستان أسود", size: "M", qty: 1, orig: 120, sale: 89, img: "" }], orig_aed: 120, sale_aed: 89, status: "quoted", kg: 0.5, goods_iqd: 36836, ship_iqd: 7500, comm_iqd: 1842, delivery_iqd: 5000, total_iqd: 51178, saved_iqd: 12830, deposit_iqd: 15000, created_at: at(20), quoted_at: at(18), ...same },
      { ...base, id: 1003, code: "DEMO03", customer_name: "زينب حسين", phone: "07703333333", city: "بابل", address: "الحلة", items: basket(8, 3), orig_aed: 300, sale_aed: 300, status: "accepted", stage: 1, kg: 2.8, coupon_code: "SHEIN20", coupon_pct: 20, goods_iqd: 99333, ship_iqd: 42000, comm_iqd: 4967, delivery_iqd: 5000, total_iqd: 151300, saved_iqd: 24833, deposit_iqd: 45000, created_at: at(72), quoted_at: at(70), accepted_at: at(69), eta: day(-144), payments: [{ amount: 45000, note: "عربون", date: day(48) }], paid_iqd: 45000, deposit_paid: true, ...same },
      { ...base, id: 1004, code: "DEMO04", customer_name: "نور كريم", phone: "07704444444", city: "النجف", items: basket(3, 4), orig_aed: 150, sale_aed: 150, status: "accepted", stage: 4, ship_mode: "sea", cbm: 0.05, goods_iqd: 62083, ship_iqd: 17500, comm_iqd: 3104, delivery_iqd: 5000, total_iqd: 87687, saved_iqd: 0, deposit_iqd: 26000, created_at: at(240), quoted_at: at(238), accepted_at: at(237), payments: [{ amount: 26000, note: "عربون", date: day(216) }, { amount: 61687, note: "عند الاستلام", date: day(24) }], paid_iqd: 87687, deposit_paid: true, ...same }
    ]
  };
  const makeStore = seed => {
    const m = new Map(Object.entries(seed));
    return {
      getItem: k => m.has(String(k)) ? m.get(String(k)) : null,
      setItem: (k, v) => { k = String(k); m.set(k, String(v)); },
      removeItem: k => { m.delete(String(k)); },
      clear: () => m.clear(),
      key: i => [...m.keys()][i] ?? null,
      get length() { return m.size; }
    };
  };
  const seed = SHOP ? {
    [DB_KEY]: JSON.stringify(data),
    me: JSON.stringify({ name: "زينب حسين", phone: "07703333333", city: "بابل", address: "الحلة" }),
    codes: JSON.stringify(["DEMO02", "DEMO03", "DEMO04"]),
    cart: JSON.stringify([
      { link: "https://ar.shein.com/demo-p-5.html", name: "فستان سهرة أسود", size: "M", qty: 1, orig: 140, sale: 98, img: "" },
      { link: "https://ar.shein.com/demo-p-6.html", name: "حقيبة كتف", size: "بيج", qty: 1, orig: 65, sale: 52, img: "" }
    ])
  } : { [DB_KEY]: JSON.stringify(data) };
  Object.defineProperty(window, "localStorage", { value: makeStore(seed), configurable: false });
  Object.defineProperty(window, "sessionStorage", { value: makeStore({}), configurable: false });

  window.alert = window.print = () => {};
  window.confirm = () => false;
  window.prompt = () => null;
  window.open = () => null;

  const NAV = SHOP
    ? "[data-tab],[data-ship],#goAdd,#goCart,#goCalc,#mItem,#mCart,summary"
    : "[data-tab],[data-go],[data-f],[data-rp],[data-open],[data-open-o],[data-close],[data-cust],[data-stmt],[data-theme],summary";
  const CONTROL = "a,button,input,textarea,select,label,summary,[contenteditable],[onclick],[data-open],[data-open-o],[data-cust],[data-go]";
  const FIELD = "input,textarea,select,[contenteditable]";

  let timer;
  const toast = () => {
    let t = document.getElementById("showToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "showToast"; t.setAttribute("role", "status");
      t.style.cssText = "position:fixed;inset-inline:16px;bottom:88px;margin:auto;width:fit-content;max-width:calc(100% - 32px);background:#1b1420;color:#fff;border:1px solid #ffffff40;border-radius:12px;padding:10px 16px;font:700 15px Almarai,system-ui,sans-serif;z-index:99999;box-shadow:0 8px 24px #0006;pointer-events:none";
      document.body.append(t);
    }
    t.textContent = "نسخة عرض للمشاهدة فقط"; t.hidden = false;
    clearTimeout(timer); timer = setTimeout(() => { t.hidden = true; }, 1800);
  };
  const stop = e => { e.preventDefault(); e.stopImmediatePropagation(); };
  const el = e => e.target instanceof Element ? e.target : e.target?.parentElement;

  addEventListener("click", e => {
    const c = el(e)?.closest(CONTROL);
    if (!c || c.matches(NAV)) return;
    stop(e); toast();
  }, true);
  addEventListener("auxclick", e => { if (el(e)?.closest("a")) stop(e); }, true);
  for (const type of ["beforeinput", "input", "change", "paste", "cut", "drop", "dragover", "submit"]) addEventListener(type, stop, true);
  addEventListener("keydown", e => { if (el(e)?.closest(FIELD) && e.key !== "Tab") stop(e); }, true);
  addEventListener("mousedown", e => { if (el(e)?.closest(FIELD)) e.preventDefault(); }, true);

  // الخانات تنقفل أول ما تنرسم بالشاشة
  const hideNote = () => { if (!SHOP) document.querySelectorAll("p").forEach(x => { if (x.textContent.includes("جدول الشحنات")) x.parentElement.hidden = true; }); };
  const lock = () => (hideNote(), document.querySelectorAll(FIELD)).forEach(f => {
    if (f.dataset.locked) return;
    f.dataset.locked = "1"; f.tabIndex = -1;
    if (f.matches("select,[type=checkbox],[type=radio],[type=file],[type=date],[type=color],[type=range]")) f.disabled = true;
    else f.readOnly = true;
  });
  document.write("<style>[hidden]{display:none!important}</style>");
  new MutationObserver(lock).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener("DOMContentLoaded", lock);
})();
