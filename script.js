/* Crema dashboard: script.js
   Plain JavaScript, no libraries. Builds each view from the demo data in
   data.js, keeps the live parts moving (the clock and the order queue),
   switches between light and dark, and remembers the changes made here in
   this browser. The same file runs the Arabic page and the English one: the
   words below come in both languages, and data.js has already picked the
   right names. Anyone who has asked their device for less motion gets all of
   it without the movement. */

/* ---------- Small helpers ---------- */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// A Material Symbols icon: the word is drawn as a picture by the icon font
const icon = (name, className = "") => `<span class="i ${className}" aria-hidden="true">${name}</span>`;

function setText(selector, text) {
  const element = $(selector);
  if (element) element.textContent = text;
}

const escapeHTML = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]
  );

/* ---------- Numbers, money and counting ---------- */

const count = (value) => Math.round(value).toLocaleString("en-US");
const amount = (value) => value.toLocaleString("en-US", { maximumFractionDigits: 1 });
const comma = AR ? "، " : ", ";
// prices in dollars and cents; totals are rounded to whole dollars
const money = (value) => "$" + value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const wholeMoney = (value) => "$" + count(value);

// The nouns that get counted. Arabic has its own forms for one, two, three to
// ten, and eleven and up (Intl.PluralRules says which one a number needs)
const nouns = {
  order: { en: ["order", "orders"], ar: { one: "طلب واحد", two: "طلبان", few: "طلبات", many: "طلباً", other: "طلب" } },
  day: { en: ["day", "days"], ar: { one: "يوم واحد", two: "يومان", few: "أيام", many: "يوماً", other: "يوم" } },
  dayFor: { en: ["day", "days"], ar: { one: "يوماً واحداً", two: "يومين", few: "أيام", many: "يوماً", other: "يوم" } },
  person: { en: ["person", "people"], ar: { one: "شخص واحد", two: "شخصان", few: "أشخاص", many: "شخصاً", other: "شخص" } },
  item: { en: ["thing", "things"], ar: { one: "صنف واحد", two: "صنفان", few: "أصناف", many: "صنفاً", other: "صنف" } },
  review: { en: ["review", "reviews"], ar: { one: "تقييم واحد", two: "تقييمان", few: "تقييمات", many: "تقييماً", other: "تقييم" } },
  star: { en: ["star", "stars"], ar: { one: "نجمة واحدة", two: "نجمتان", few: "نجوم", many: "نجمة", other: "نجمة" } },
  minute: { en: ["min", "min"], ar: { one: "دقيقة", two: "دقيقتان", few: "دقائق", many: "دقيقة", other: "دقيقة" } },
};

const arabicPlural = new Intl.PluralRules("ar");

function plural(n, noun) {
  const forms = nouns[noun];
  if (!AR) return `${count(n)} ${n === 1 ? forms.en[0] : forms.en[1]}`;
  const kind = arabicPlural.select(Math.round(n));
  if (kind === "one" || kind === "two") return forms.ar[kind];
  return `${count(n)} ${forms.ar[kind] ?? forms.ar.other}`;
}

/* ---------- Days, dates and times ---------- */

const weekdays = AR
  ? ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"]
  : ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const weekdaysShort = AR
  ? ["أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"]
  : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const months = AR
  ? ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"]
  : ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// 8 -> "8am" or "8 ص"
function hourLabel(hour) {
  const h = ((hour % 24) + 24) % 24;
  const twelve = h % 12 === 0 ? 12 : h % 12;
  if (AR) return `${twelve} ${h < 12 ? "ص" : "م"}`;
  return `${twelve}${h < 12 ? "am" : "pm"}`;
}

// 8 -> "8–9am" or "8–9 ص"; 11 -> "11am–12pm"
function hourRange(hour) {
  const [from, to] = [hourLabel(hour), hourLabel(hour + 1)];
  // the last two characters are "am"/"pm", or " ص"/" م"
  return from.slice(-2) === to.slice(-2) ? `${from.slice(0, -2).trim()}–${to}` : `${from}–${to}`;
}

// Minutes after midnight -> "8:05am" or "8:05 ص"
function timeLabel(minutes) {
  const mins = String(Math.floor(minutes % 60)).padStart(2, "0");
  const label = hourLabel(Math.floor(minutes / 60));
  return AR ? label.replace(" ", `:${mins} `) : label.replace(/(am|pm)$/, `:${mins}$1`);
}

// 6.5 -> "6:30am", 14 -> "2pm"
const shiftTime = (hours) => (hours % 1 ? timeLabel(hours * 60) : hourLabel(hours));
const shiftLabel = ([start, end]) => `${shiftTime(start)} – ${shiftTime(end)}`;

const longDate = (date) => `${weekdays[date.getDay()]} ${date.getDate()} ${months[date.getMonth()]}`;
const shortDate = (date) => `${date.getDate()} ${AR ? months[date.getMonth()] : months[date.getMonth()].slice(0, 3)}`;
const dayAndDate = (date) => `${weekdaysShort[date.getDay()]} ${date.getDate()}`;
const minutesNow = (date = new Date()) => date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;

function daysAgoText(days) {
  if (AR) {
    if (days === 0) return "اليوم";
    if (days === 1) return "أمس";
    if (days === 2) return "قبل يومين";
    return `قبل ${plural(days, "day")}`;
  }
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  return `${days} days ago`;
}

// ["Sundays", "Tuesdays"] -> "Sundays and Tuesdays"; in Arabic "الأحد والثلاثاء"
function listText(words) {
  if (AR) return words.join(" و");
  return words.length > 1 ? `${words.slice(0, -1).join(", ")} and ${words.at(-1)}` : words[0];
}

function stars(rating) {
  const all = [1, 2, 3, 4, 5].map((n) => icon("star", n <= rating ? "is-lit" : "")).join("");
  const label = AR ? `${rating} من 5` : `${rating} out of 5 stars`;
  return `<span class="stars" role="img" aria-label="${label}">${all}</span>`;
}

// Puts a title in place word by word, so each word can rise into view
function riseText(element, text) {
  if (!element || element.dataset.text === text) return;
  element.dataset.text = text;
  element.innerHTML = text
    .split(" ")
    .map((word, i) => `<span class="word"><span style="--i: ${i}">${escapeHTML(word)}</span></span>`)
    .join(" ");
}

const legendHTML = (entries) =>
  entries
    .map(
      ([name, key]) =>
        `<span class="legend-item"><span class="legend-swatch" style="--key: var(--chart-${key})"></span>${escapeHTML(name)}</span>`
    )
    .join("");

/* ---------- The words the script writes, in both languages ---------- */

const words = AR
  ? {
      appName: "لوحة كريما",
      views: { today: "اليوم", orders: "الطلبات", sales: "المبيعات", menu: "القائمة", stock: "المخزون", rota: "المناوبات", reviews: "التقييمات" },
      counted: { orders: "قيد التحضير", stock: "للطلب", reviews: "بانتظار الرد" },
      toDark: "التبديل إلى الوضع الداكن",
      toLight: "التبديل إلى الوضع الفاتح",
      openUntil: (t) => `مفتوح الآن · حتى ${t}`,
      opensAt: (t) => `مغلق الآن · نفتح الساعة ${t}`,
      opensTomorrow: (t) => `مغلق الآن · نفتح غداً الساعة ${t}`,
      up: "زيادة",
      down: "نقص",
      deltaUp: (p, against) => `أكثر بـ${p}% من ${against}`,
      deltaDown: (p, against) => `أقل بـ${p}% من ${against}`,
      level: (against) => `مثل ${against}`,
      greeting: (hour) => (hour < 5 ? "أهلاً" : hour < 12 ? "صباح الخير" : "مساء الخير"),
      lastDay: (day) => `${day} الماضي`,
      dayBefore: (day) => `${day} الذي سبقه`,
      intro: {
        open: (day, against) => `إليك كيف يسير يوم ${day} حتى الآن، مقارنةً ب${against} في الوقت نفسه.`,
        closed: (hour, against) => `أغلقنا الساعة ${hour}. إليك كيف كان اليوم، مقارنةً ب${against}.`,
        before: (hour, against) => `نفتح الساعة ${hour}. إليك كيف كان يوم أمس، مقارنةً ب${against}.`,
      },
      salesLabel: { open: "المبيعات حتى الآن", closed: "مبيعات اليوم", before: "مبيعات الأمس" },
      orders: "الطلبات",
      average: "متوسط الطلب",
      busiest: "أكثر ساعة ازدحاماً",
      noOrdersYet: "لا طلبات بعد",
      today: "اليوم",
      yesterday: "أمس",
      hourlySubOpen: (against) => `اليوم حتى الآن، مقارنةً ب${against} كاملاً`,
      hourlySub: (name, against) => `${name}، مقارنةً ب${against}`,
      hour: "الساعة",
      hourlyDescription: (name, against) => `المبيعات في كل ساعة ${name}، مقارنةً ب${against}.`,
      topSub: (name) => `${name}، حسب عدد ما بيع`,
      sold: (n) => `${count(n)}`,
      nothingSold: "لم يُبع شيء بعد.",
      startsAt: (t) => `تبدأ المناوبة ${t}`,
      finished: "انتهت المناوبة",
      workingNow: "في المناوبة الآن",
      workingSub: (n) => `${plural(n, "person")} في المناوبة الآن`,
      rotaSub: (n) => `${plural(n, "person")} على جدول اليوم`,
      toOrderSub: (n) => `${plural(n, "item")} للطلب`,
      nothingToOrder: "لا شيء للطلب",
      allLasts: "كل شيء يكفي أربعة أيام أخرى على الأقل.",
      daysLeft: (n) => `يكفي ${plural(n, "dayFor")} تقريباً`,
      reviewsWaiting: (n) => `<strong>${plural(n, "review")}</strong> بانتظار الرد`,
      reply: "الرد عليها",
      allReplied: "لكل تقييم رد.",
      seeReviews: "عرض التقييمات",
      orderFor: (n, name) => `<strong class="queue-number">#${n}</strong> لـ${escapeHTML(name)}`,
      eatIn: "محلي",
      takeaway: "سفري",
      card: "بطاقة",
      cash: "نقداً",
      statusNames: { new: "جديد", making: "قيد التحضير", ready: "جاهز", collected: "تم الاستلام" },
      nextStep: { new: "ابدأ", making: "جاهز", ready: "استُلم" },
      orderNumber: (n) => `، الطلب ${n}`,
      justNow: "الآن",
      queueSub: (n, wait) => `${plural(n, "order")} قيد التحضير${wait ? `، وأطول انتظار ${plural(wait, "minute")}` : ""}`,
      nothingWaiting: "لا شيء بالانتظار",
      queueEmpty: {
        open: "لا شيء متأخر. تظهر الطلبات الجديدة هنا فور وصولها.",
        closed: "أغلقنا لهذه الليلة، وتم استلام كل الطلبات.",
        before: (hour) => `نفتح الساعة ${hour}. تظهر الطلبات الجديدة هنا فور وصولها.`,
      },
      ordersYesterdayIntro: (hour) => `لا شيء اليوم بعد، فنحن نفتح الساعة ${hour}. هذه طلبات الأمس.`,
      ordersIntro: "كل ما مرّ على الصندوق اليوم، الأحدث أولاً.",
      ordersHeading: { today: "طلبات اليوم", yesterday: "طلبات الأمس" },
      ordersSummary: (n, sales, stayed) => `${plural(n, "order")} بمبيعات ${sales}، و${stayed}% منها في المقهى.`,
      salesAgainst: (n) => `الأيام الـ${n} التي سبقتها`,
      dateRange: (a, b) => `من ${a} إلى ${b}`,
      sales: "المبيعات",
      bestDay: "أفضل يوم",
      date: "التاريخ",
      salesDescription: (n) => `المبيعات في كل يوم من آخر ${plural(n, "day")}.`,
      ofSales: "من المبيعات",
      habits: ["جلسوا في المقهى", "دفعوا بالبطاقة", "أخذوا معجنات معها"],
      habitOf: (n, total) => `${count(n)} من ${plural(total, "order")}`,
      weekdayName: (day) => `أيام ${day}`,
      heatCaption: "متوسط الطلبات في كل ساعة، حسب أيام الأسبوع",
      heatFormat: (value) => `${plural(Math.max(1, Math.round(value)), "order")}`,
      currencyField: "$",
      priceLabel: (name) => `سعر ${name} بالدولار`,
      specialNote: "مميّز اليوم. ",
      onMenu: "في القائمة",
      soldOut: "نفد",
      onMenuLabel: (name) => `${name} في القائمة`,
      makeSpecial: (name) => `اجعل ${name} مميّز اليوم`,
      special: "مميّز اليوم",
      soldWhen: (n, when) => `بيع منه ${count(n)} ${when}`,
      noneWhen: (when) => `لم يُبع منه شيء ${when}`,
      priceRange: "يجب أن يكون السعر بين $0.50 و$20.",
      priceNow: (name, price) => `سعر ${name} الآن ${price}`,
      backOn: (name) => `عاد ${name} إلى القائمة.`,
      markedOut: (name) => `${name}: نفدت الكمية.`,
      specialNow: (name) => `صار ${name} مميّز اليوم.`,
      menuReset: "عادت القائمة والأسعار كما كانت.",
      stockIntro: (n) => `${plural(n, "item")} للطلب. وكل ما عداها يكفي أربعة أيام أخرى على الأقل.`,
      stockNone: "لا شيء للطلب الآن. كل شيء يكفي أربعة أيام أخرى على الأقل.",
      stockLabels: { ok: "متوفر", low: "أوشك على النفاد", critical: "اطلبه اليوم", ordered: "تم الطلب" },
      arrives: (day) => `يصل يوم ${day}`,
      undo: "تراجع",
      markOrdered: "سجّل الطلب",
      delivers: (supplier, days) => `${supplier}، يورّد أيام ${days}`,
      deliveryDay: (day) => day,
      levelText: (level, full, unit, left) => `${level} من ${full} ${unit}، ${left}`,
      orderedFrom: (item, supplier) => `طُلب ${item} من ${supplier}.`,
      weekOf: (date) => `أسبوع ${date}`,
      rotaWeekSub: (hours, n) => `${hours} ساعة لـ${plural(n, "person")}. اليوم مظلّل.`,
      name: "الاسم",
      hours: "الساعات",
      off: "إجازة",
      peopleIn: "عدد الحاضرين",
      todayHidden: "، اليوم",
      outOf: (n) => `من 5، بناءً على ${plural(n, "review")}`,
      needsReply: "بانتظار الرد",
      needsReplyCount: (n) => `بانتظار الرد (${n})`,
      replyTo: (name) => `ردّك على ${name}`,
      replyPlaceholder: "اكتب رد المقهى",
      postReply: "انشر الرد",
      cancel: "إلغاء",
      yourReply: "ردّك",
      editReply: "عدّل الرد",
      toName: (name) => ` على ${name}`,
      replyButton: (name) => `ردّ على ${name}`,
      sources: { google: "Google", card: "بطاقة ملاحظات" },
      reviewMeta: (name, source, when) => `<strong>${escapeHTML(name)}</strong> على ${source}، ${when}`,
      replyPosted: "نُشر الرد. في هذا العرض التجريبي يبقى في متصفحك فقط.",
      replyRemoved: "حُذف الرد.",
      showChart: "اعرضه رسماً",
      showTable: "اعرضه جدولاً",
    }
  : {
      appName: "Crema dashboard",
      views: { today: "Today", orders: "Orders", sales: "Sales", menu: "Menu", stock: "Stock", rota: "Rota", reviews: "Reviews" },
      counted: { orders: "in progress", stock: "to order", reviews: "waiting for a reply" },
      toDark: "Switch to the dark theme",
      toLight: "Switch to the light theme",
      openUntil: (t) => `Open now · until ${t}`,
      opensAt: (t) => `Closed now · opens at ${t}`,
      opensTomorrow: (t) => `Closed now · opens tomorrow at ${t}`,
      up: "Up",
      down: "Down",
      deltaUp: (p, against) => `${p}% on ${against}`,
      deltaDown: (p, against) => `${p}% on ${against}`,
      level: (against) => `Level with ${against}`,
      greeting: (hour) => (hour < 5 ? "Hello" : hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"),
      lastDay: (day) => `last ${day}`,
      dayBefore: (day) => `the ${day} before`,
      intro: {
        open: (day, against) => `Here's how ${day} is going so far, next to ${against} at the same time.`,
        closed: (hour, against) => `We closed at ${hour}. Here's how today went, next to ${against}.`,
        before: (hour, against) => `We open at ${hour}. Here's how yesterday went, next to ${against}.`,
      },
      salesLabel: { open: "Sales so far", closed: "Sales today", before: "Sales yesterday" },
      orders: "Orders",
      average: "Average order",
      busiest: "Busiest hour",
      noOrdersYet: "No orders yet",
      today: "Today",
      yesterday: "Yesterday",
      hourlySubOpen: (against) => `Today so far, next to the whole of ${against}`,
      hourlySub: (name, against) => `${name}, next to ${against}`,
      hour: "Hour",
      hourlyDescription: (name, against) => `Sales in each hour ${name.toLowerCase()}, next to ${against}.`,
      topSub: (name) => `${name}, by number sold`,
      sold: (n) => `${count(n)} sold`,
      nothingSold: "Nothing sold yet.",
      startsAt: (t) => `Starts at ${t}`,
      finished: "Finished",
      workingNow: "Working now",
      workingSub: (n) => `${plural(n, "person")} working now`,
      rotaSub: (n) => `${plural(n, "person")} on the rota`,
      toOrderSub: (n) => `${plural(n, "item")} to order`,
      nothingToOrder: "Nothing to order",
      allLasts: "Everything will last at least four more days.",
      daysLeft: (n) => `about ${plural(n, "day")} left`,
      reviewsWaiting: (n) => `<strong>${plural(n, "review")}</strong> waiting for a reply`,
      reply: "Reply",
      allReplied: "Every review has a reply.",
      seeReviews: "See the reviews",
      orderFor: (n, name) => `<strong class="queue-number">#${n}</strong> for ${escapeHTML(name)}`,
      eatIn: "Eat in",
      takeaway: "Takeaway",
      card: "Card",
      cash: "Cash",
      statusNames: { new: "New", making: "Making", ready: "Ready", collected: "Collected" },
      nextStep: { new: "Start", making: "Ready", ready: "Collected" },
      orderNumber: (n) => `, order ${n}`,
      justNow: "just now",
      queueSub: (n, wait) => `${plural(n, "order")} in progress${wait ? `, longest wait ${wait} min` : ""}`,
      nothingWaiting: "Nothing waiting",
      queueEmpty: {
        open: "All caught up. New orders show up here as they come in.",
        closed: "Closed for the night, and every order's been collected.",
        before: (hour) => `We open at ${hour}. New orders show up here as they come in.`,
      },
      ordersYesterdayIntro: (hour) => `Nothing yet today, as we open at ${hour}. These are yesterday's orders.`,
      ordersIntro: "Everything that's come through the till today, newest first.",
      ordersHeading: { today: "Today's orders", yesterday: "Yesterday's orders" },
      ordersSummary: (n, sales, stayed) => `${plural(n, "order")}, ${sales} in sales. ${stayed}% stayed to eat in.`,
      salesAgainst: (n) => `the ${n} days before`,
      dateRange: (a, b) => `${a} to ${b}`,
      sales: "Sales",
      bestDay: "Best day",
      date: "Day",
      salesDescription: (n) => `Sales on each of the last ${n} days.`,
      ofSales: "of sales",
      habits: ["Stayed to eat in", "Paid by card", "Had a pastry with it"],
      habitOf: (n, total) => `${count(n)} of ${plural(total, "order")}`,
      weekdayName: (day) => `${day}s`,
      heatCaption: "Average orders in each hour, by day of the week",
      heatFormat: (value) => `${value < 10 ? amount(value) : count(value)} orders`,
      currencyField: "$",
      priceLabel: (name) => `Price of ${name}, in dollars`,
      specialNote: "Today's special. ",
      onMenu: "On the menu",
      soldOut: "Sold out",
      onMenuLabel: (name) => `${name} on the menu`,
      makeSpecial: (name) => `Make ${name} today's special`,
      special: "Today's special",
      soldWhen: (n, when) => `${count(n)} sold ${when}`,
      noneWhen: (when) => `None sold ${when}`,
      priceRange: "Prices need to be between $0.50 and $20.",
      priceNow: (name, price) => `${name} is now ${price}.`,
      backOn: (name) => `${name} is back on the menu.`,
      markedOut: (name) => `${name} is marked as sold out.`,
      specialNow: (name) => `Today's special is now the ${name}.`,
      menuReset: "Back to the usual menu and prices.",
      stockIntro: (n) => `${plural(n, "item")} to order. Everything else will last at least four more days.`,
      stockNone: "Nothing to order right now. Everything will last at least four more days.",
      stockLabels: { ok: "Plenty", low: "Running low", critical: "Order today", ordered: "Ordered" },
      arrives: (day) => `Arrives ${day}`,
      undo: "Undo",
      markOrdered: "Mark as ordered",
      delivers: (supplier, days) => `${supplier}, delivers ${days}`,
      deliveryDay: (day) => `${day}s`,
      levelText: (level, full, unit, left) => `${level} of ${full} ${unit}, ${left}`,
      orderedFrom: (item, supplier) => `${item} ordered from ${supplier}.`,
      weekOf: (date) => `Week of ${date}`,
      rotaWeekSub: (hours, n) => `${hours} hours across ${plural(n, "person")}. Today is highlighted.`,
      name: "Name",
      hours: "Hours",
      off: "Off",
      peopleIn: "People in",
      todayHidden: ", today",
      outOf: (n) => `out of 5, from ${plural(n, "review")}`,
      needsReply: "Needs a reply",
      needsReplyCount: (n) => `Needs a reply (${n})`,
      replyTo: (name) => `Your reply to ${name}`,
      replyPlaceholder: "Write back as the café",
      postReply: "Post reply",
      cancel: "Cancel",
      yourReply: "Your reply",
      editReply: "Edit reply",
      toName: (name) => ` to ${name}`,
      replyButton: (name) => `Reply to ${name}`,
      sources: { google: "Google", card: "a comment card" },
      reviewMeta: (name, source, when) => `<strong>${escapeHTML(name)}</strong> on ${source}, ${when}`,
      replyPosted: "Reply posted. In the demo, it stays in this browser.",
      replyRemoved: "Reply removed.",
      showChart: "Show as chart",
      showTable: "Show as table",
    };

/* ---------- Changes made here, kept in this browser ---------- */

const storageKey = "crema-dashboard";
const saved = { menu: {}, special: defaultSpecial, orders: {}, ordered: {}, replies: {} };

try {
  Object.assign(saved, JSON.parse(localStorage.getItem(storageKey)) || {});
} catch {
  // A private window or blocked storage: start fresh, everything still works
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(saved));
  } catch {
    // The change still applies until the page is closed
  }
}

// Order updates and stock orders only matter on the day they were made
const todayKey = dateKey(new Date());
for (const id of Object.keys(saved.orders)) if (!id.startsWith(todayKey)) delete saved.orders[id];
for (const [id, day] of Object.entries(saved.ordered)) if (day !== todayKey) delete saved.ordered[id];
if (!menuById[saved.special]) saved.special = defaultSpecial;

/* ---------- The menu, with the changes made here ---------- */

function menuItem(id) {
  const item = menuById[id];
  const edits = saved.menu[id] || {};
  return { ...item, price: edits.price ?? item.price, available: edits.available ?? true };
}

function setMenuEdit(id, changes) {
  const edit = { ...saved.menu[id], ...changes };
  for (const key of Object.keys(edit)) if (edit[key] === undefined) delete edit[key];
  if (Object.keys(edit).length) saved.menu[id] = edit;
  else delete saved.menu[id];
  save();
}

function itemsText(items) {
  return items.map((line) => menuById[line.id].name + (line.qty > 1 ? ` ×${line.qty}` : "")).join(comma);
}

/* ---------- Which day the dashboard is showing ----------
   Before opening it shows yesterday in full. After that it shows today, up to now. */

function businessDay(now = new Date()) {
  const minutes = minutesNow(now);
  const [opens, closes] = openingHours[now.getDay()];

  if (minutes < opens * 60) {
    return { date: addDays(now, -1), cutoff: 24 * 60, minutes: 24 * 60, phase: "before", opens, closes };
  }
  const phase = minutes < closes * 60 ? "open" : "closed";
  return { date: startOfDay(now), cutoff: minutes, minutes, phase, opens, closes };
}

function ordersSoFar() {
  const day = businessDay();
  return { day, orders: getDay(day.date).orders.filter((order) => order.time <= day.cutoff) };
}

/* ---------- Order status ----------
   Orders move along on their own as the minutes pass (new, making, ready,
   collected), and the counter can push one along sooner with its button. */

const statuses = ["new", "making", "ready", "collected"];

function orderStatus(order, minutes) {
  const age = minutes - order.time;
  let step = age < 2 ? 0 : age < 6 ? 1 : age < 9 ? 2 : 3;
  if (saved.orders[order.id] != null) step = Math.max(step, saved.orders[order.id]);
  return statuses[step];
}

function ordersInProgress() {
  const { day, orders } = ordersSoFar();
  return orders.filter((order) => orderStatus(order, day.minutes) !== "collected");
}

function advanceOrder(id) {
  const day = businessDay();
  const order = getDay(day.date).orders.find((o) => o.id === id);
  if (!order) return;

  const list = document.activeElement?.closest("[data-queue], [data-orders-rows]");
  saved.orders[id] = Math.min(3, statuses.indexOf(orderStatus(order, day.minutes)) + 1);
  save();
  refreshLive();

  // Keep keyboard focus in the same place
  const same = $(`[data-view]:not([hidden]) [data-advance="${id}"]`);
  const next = list && $("[data-advance]", list);
  (same || next)?.focus();
}

/* ---------- Stock ---------- */

const allStock = stockGroups.flatMap((group) => group.items);
const statusIcons = { ok: "check_circle", low: "warning", critical: "error", ordered: "local_shipping" };
const statusIcon = (level) => icon(statusIcons[level]);

function stockState(item) {
  const daysLeft = item.level / item.perDay;
  if (saved.ordered[item.id]) return { daysLeft, level: "ordered" };
  return { daysLeft, level: daysLeft < 2 ? "critical" : daysLeft < 4 ? "low" : "ok" };
}

function toOrder() {
  return allStock
    .filter((item) => ["critical", "low"].includes(stockState(item).level))
    .sort((a, b) => a.level / a.perDay - b.level / b.perDay);
}

function nextDelivery(supplierId) {
  const today = new Date();
  for (let i = 1; i <= 7; i++) {
    const date = addDays(today, i);
    if (suppliers[supplierId].days.includes(date.getDay())) return date;
  }
}

const daysLeftText = (daysLeft) => words.daysLeft(Math.max(1, Math.round(daysLeft)));

/* ---------- Reviews ---------- */

const replyFor = (review) => (review.id in saved.replies ? saved.replies[review.id] : review.reply);
const needsReply = () => reviews.filter((review) => !replyFor(review));

/* ---------- Toast (a short note after each change) ---------- */

const toast = $("[data-toast]");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3200);
}

/* ---------- A line under the header once you scroll ---------- */

const topBar = $(".top");
const onScroll = () => topBar.classList.toggle("scrolled", window.scrollY > 4);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- Light and dark ----------
   The dashboard follows the device until someone picks a theme. The choice
   is shared with the café's website, and picking the device's own theme
   goes back to following the device. */

const root = document.documentElement;
const systemLight = window.matchMedia("(prefers-color-scheme: light)");
const themeKey = "crema-theme";

function isLight() {
  const chosen = root.getAttribute("data-theme");
  return chosen ? chosen === "light" : systemLight.matches;
}

function showTheme() {
  const light = isLight();
  $$("[data-theme-toggle]").forEach((button) => {
    $(".i", button).textContent = light ? "dark_mode" : "light_mode";
    const label = light ? words.toDark : words.toLight;
    button.setAttribute("aria-label", label);
    button.title = label;
  });
  // the phone's address bar takes the colour of the page
  const bg = getComputedStyle(document.body).backgroundColor;
  $$('meta[name="theme-color"]').forEach((meta) => {
    meta.dataset.system ??= meta.content;
    meta.content = root.hasAttribute("data-theme") ? bg : meta.dataset.system;
  });
}

function toggleTheme(button) {
  const next = isLight() ? "dark" : "light";
  const change = () => {
    try {
      if ((next === "light") === systemLight.matches) {
        root.removeAttribute("data-theme");
        localStorage.removeItem(themeKey);
      } else {
        root.setAttribute("data-theme", next);
        localStorage.setItem(themeKey, next);
      }
    } catch {
      root.setAttribute("data-theme", next);
    }
    showTheme();
  };
  if (calm || !document.startViewTransition) change();
  else document.startViewTransition(change);
  button.classList.remove("turning");
  void button.offsetWidth;
  button.classList.add("turning");
}

$$("[data-theme-toggle]").forEach((button) => button.addEventListener("click", () => toggleTheme(button)));
systemLight.addEventListener("change", showTheme);
showTheme();

/* ---------- Choices side by side: one pill slides to the one that's picked ----------
   Works for every bar of choices (orders, sales dates, reviews). The pill
   follows whichever button has aria-pressed="true", and finds its place again
   when a label changes, the window changes size or a hidden page opens. */

function placePill(group) {
  const pill = $(".seg-pill", group);
  const picked = $('button[aria-pressed="true"]', group);
  if (!pill || !picked || !picked.offsetWidth) return; // hidden for now
  const firstTime = !pill.dataset.placed;
  if (firstTime) pill.classList.remove("is-ready"); // appear in place, don't slide in from the side
  pill.style.setProperty("--x", `${picked.offsetLeft}px`);
  pill.style.setProperty("--y", `${picked.offsetTop}px`);
  pill.style.setProperty("--w", `${picked.offsetWidth}px`);
  pill.style.setProperty("--h", `${picked.offsetHeight}px`);
  if (firstTime) {
    pill.dataset.placed = "true";
    void pill.offsetWidth;
    pill.classList.add("is-ready");
  }
}

$$(".segmented").forEach((group) => {
  const pill = document.createElement("span");
  pill.className = "seg-pill";
  pill.setAttribute("aria-hidden", "true");
  group.prepend(pill);

  // a new choice is picked
  new MutationObserver(() => placePill(group)).observe(group, { attributes: true, subtree: true, attributeFilter: ["aria-pressed"] });
  // a label changes length, the window resizes, or the page holding it opens
  const sizes = new ResizeObserver(() => placePill(group));
  $$("button", group).forEach((button) => sizes.observe(button));
});

/* ---------- The amber line under the page you're on, in the header ---------- */

const nav = $(".nav");
const navInk = $(".nav-ink");

function moveNavInk() {
  const active = $('.nav a[aria-current="page"]');
  if (!active || !active.offsetWidth) return; // the header's pages are hidden on smaller screens
  // offsetLeft counts from the left edge in both directions, and so does the line
  navInk.style.setProperty("--x", `${active.offsetLeft + 11}px`);
  navInk.style.setProperty("--w", `${active.offsetWidth - 22}px`);
  if (!navInk.classList.contains("is-placed")) {
    navInk.classList.add("is-placed");
    requestAnimationFrame(() => navInk.classList.add("is-ready")); // glide from now on, don't slide in on load
  }
}

window.addEventListener("resize", moveNavInk);
document.fonts?.ready.then(moveNavInk);

/* ---------- Phones: "More" opens the other pages from the bar ---------- */

const moreButton = $(".tab-more");
const moreSheet = $("#more-sheet");
const sheetShade = $("[data-sheet-shade]");

function setSheet(open, returnFocus = false) {
  moreButton.setAttribute("aria-expanded", String(open));
  moreSheet.classList.toggle("is-open", open);
  sheetShade.hidden = !open;
  if (open) $("a", moreSheet)?.focus();
  else if (returnFocus) moreButton.focus();
}

moreButton.addEventListener("click", () => setSheet(moreButton.getAttribute("aria-expanded") !== "true"));
sheetShade.addEventListener("click", () => setSheet(false, true));
moreSheet.addEventListener("click", (event) => {
  if (event.target.closest("a")) setSheet(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && moreSheet.classList.contains("is-open")) setSheet(false, true);
});

window.matchMedia("(min-width: 1000px)").addEventListener("change", (event) => {
  if (event.matches) setSheet(false);
  moveNavInk();
});

/* ---------- The day line: date, time and whether the café is open ---------- */

function openStatus(now = new Date()) {
  const day = now.getDay();
  const time = now.getHours() + now.getMinutes() / 60;
  const [opens, closes] = openingHours[day];

  if (time >= opens && time < closes) return { open: true, text: words.openUntil(hourLabel(closes)) };
  if (time < opens) return { open: false, text: words.opensAt(hourLabel(opens)) };
  const tomorrow = openingHours[(day + 1) % 7];
  return { open: false, text: words.opensTomorrow(hourLabel(tomorrow[0])) };
}

function updateDayline() {
  const now = new Date();
  setText("[data-date]", longDate(now));
  setText("[data-clock]", timeLabel(minutesNow(now)));

  const status = openStatus(now);
  const element = $("[data-open-status]");
  element.textContent = status.text;
  element.classList.toggle("is-open", status.open);
  element.classList.toggle("is-closed", !status.open);
}

// The little numbers beside Orders, Stock and Reviews
function updateCounts() {
  const counts = {
    orders: ordersInProgress().length,
    stock: toOrder().length,
    reviews: needsReply().length,
  };

  for (const [name, n] of Object.entries(counts)) {
    $$(`[data-count="${name}"]`).forEach((element) => {
      element.hidden = n === 0;
      element.innerHTML = `${n}<span class="visually-hidden"> ${words.counted[name]}</span>`;
    });
  }
}

/* ---------- The day's figures, on one ruled line ---------- */

// compare: { now, before, against } adds "8% on last Friday", with an arrow
function figure(label, value, compare, note) {
  let line = "";

  if (note) {
    line = `<p class="figure-note">${escapeHTML(note)}</p>`;
  } else if (compare && compare.before > 0) {
    const change = (compare.now - compare.before) / compare.before;
    const percent = Math.round(Math.abs(change) * 100);
    const up = change > 0;
    line =
      percent === 0
        ? `<p class="figure-delta">${words.level(compare.against)}</p>`
        : `<p class="figure-delta ${up ? "is-up" : "is-down"}">${icon(up ? "arrow_upward" : "arrow_downward")}<span class="visually-hidden">${up ? words.up : words.down}</span> ${(up ? words.deltaUp : words.deltaDown)(percent, compare.against)}</p>`;
  }

  return `<div class="figure"><p class="figure-label">${label}</p><p class="figure-value">${value}</p>${line}</div>`;
}

/* ---------- Today ---------- */

let hourlyKey = "";
let queueStarted = false;

function renderToday() {
  const now = new Date();
  const day = businessDay(now);
  const data = getDay(day.date);
  const orders = data.orders.filter((order) => order.time <= day.cutoff);
  const pastDate = addDays(day.date, -7);
  const pastName = weekdays[pastDate.getDay()];
  const against = day.phase === "before" ? words.dayBefore(pastName) : words.lastDay(pastName);
  const sum = summarize(orders);
  const past = summarize(getDay(pastDate).orders.filter((order) => order.time <= day.cutoff));

  // Greeting
  riseText($("[data-greeting]"), words.greeting(now.getHours()));
  setText(
    "[data-today-intro]",
    day.phase === "open"
      ? words.intro.open(weekdays[now.getDay()], against)
      : words.intro[day.phase](hourLabel(day.phase === "closed" ? day.closes : day.opens), against)
  );

  // Headline numbers
  const average = sum.orders ? sum.sales / sum.orders : 0;
  const pastAverage = past.orders ? past.sales / past.orders : 0;
  const busiest = Object.entries(sum.hours).sort((a, b) => b[1].orders - a[1].orders)[0];

  $("[data-today-kpis]").innerHTML = [
    figure(words.salesLabel[day.phase], wholeMoney(sum.sales), { now: sum.sales, before: past.sales, against }),
    figure(words.orders, count(sum.orders), { now: sum.orders, before: past.orders, against }),
    figure(words.average, sum.orders ? money(average) : "–", { now: average, before: pastAverage, against }),
    busiest
      ? figure(words.busiest, hourRange(+busiest[0]), null, `${plural(busiest[1].orders, "order")}${comma}${wholeMoney(busiest[1].sales)}`)
      : figure(words.busiest, "–", null, words.noOrdersYet),
  ].join("");

  // Sales by hour: only redrawn when a new order has come in
  const thisName = day.phase === "before" ? words.yesterday : words.today;
  const againstName = AR ? against : against[0].toUpperCase() + against.slice(1);
  setText("[data-hourly-sub]", day.phase === "open" ? words.hourlySubOpen(against) : words.hourlySub(thisName, against));

  const chartKey = `${data.key}:${orders.length}`;
  if (chartKey !== hourlyKey) {
    const hours = [];
    for (let h = data.opens; h < data.closes; h++) hours.push(h);
    const currentHour = day.phase === "open" ? Math.floor(day.minutes / 60) : 24;
    const pastFull = getSummary(pastDate);

    columnChart($("#hourly-chart"), {
      labels: hours.map(hourRange),
      ticks: hours.map(hourLabel),
      labelHeading: words.hour,
      series: [
        { name: againstName, key: "past", values: hours.map((h) => pastFull.hours[h]?.sales ?? 0) },
        {
          name: thisName,
          key: "coffee",
          values: hours.map((h) => (h <= currentHour ? (sum.hours[h]?.sales ?? 0) : null)),
        },
      ],
      format: money,
      tickFormat: wholeMoney,
      height: 280,
      description: words.hourlyDescription(thisName, against),
      animate: !hourlyKey,
    });
    $("[data-hourly-legend]").innerHTML = legendHTML([[thisName, "coffee"], [againstName, "past"]]);
    hourlyKey = chartKey;
  }

  renderQueue(day, orders);

  // Selling well
  const top = Object.entries(sum.items)
    .sort((a, b) => b[1].qty - a[1].qty)
    .slice(0, 5);
  setText("[data-top-sub]", words.topSub(thisName));
  if (top.length) {
    barList(
      $("[data-top-items]"),
      top.map(([id, item]) => ({ id, label: menuById[id].name, value: item.qty })),
      words.sold
    );
  } else {
    $("[data-top-items]").innerHTML = `<li class="empty">${words.nothingSold}</li>`;
  }

  // On shift today (always today's rota, even before opening)
  const dayIndex = (now.getDay() + 6) % 7; // Monday first
  const minutes = minutesNow(now);
  const onToday = team
    .filter((person) => person.shifts[dayIndex])
    .sort((a, b) => a.shifts[dayIndex][0] - b.shifts[dayIndex][0]);
  let working = 0;

  $("[data-shifts]").innerHTML = onToday
    .map((person) => {
      const [start, end] = person.shifts[dayIndex];
      let state = words.startsAt(shiftTime(start));
      let className = "";
      if (minutes >= end * 60) {
        state = words.finished;
        className = "is-done";
      } else if (minutes >= start * 60) {
        state = words.workingNow;
        className = "is-on";
        working++;
      }
      return `<li class="${className}">
        <div><p class="list-title">${person.name}</p><p class="list-sub">${person.role}</p></div>
        <div class="list-side"><p>${shiftLabel(person.shifts[dayIndex])}</p><p class="shift-state">${state}</p></div>
      </li>`;
    })
    .join("");
  setText("[data-shift-sub]", working ? words.workingSub(working) : words.rotaSub(onToday.length));

  // Running low
  const low = toOrder();
  setText("[data-low-sub]", low.length ? words.toOrderSub(low.length) : words.nothingToOrder);
  $("[data-low-stock]").innerHTML = low.length
    ? low
        .map((item) => {
          const state = stockState(item);
          return `<li>
            <div><p class="list-title">${item.name}</p><p class="list-sub">${daysLeftText(state.daysLeft)}</p></div>
            <p class="status-label status-${state.level}">${statusIcon(state.level)}${words.stockLabels[state.level]}</p>
          </li>`;
        })
        .join("")
    : `<li class="empty">${words.allLasts}</li>`;

  // Reviews waiting for a reply, in one line
  const waiting = needsReply().length;
  $("[data-review-line]").innerHTML = waiting
    ? `${icon("reviews")}<span class="review-line-text">${words.reviewsWaiting(waiting)}</span><span class="review-line-go">${words.reply}${icon("arrow_forward", "i-go")}</span>`
    : `${icon("reviews")}<span class="review-line-text">${words.allReplied}</span><span class="review-line-go">${words.seeReviews}${icon("arrow_forward", "i-go")}</span>`;
}

function renderQueue(day, orders) {
  const list = $("[data-queue]");
  const active = orders.filter((order) => orderStatus(order, day.minutes) !== "collected");
  const seen = new Set([...list.children].map((li) => li.dataset.id));
  const focusedId = document.activeElement?.dataset?.advance;

  list.innerHTML = active
    .map((order) => {
      const status = orderStatus(order, day.minutes);
      const waited = Math.floor(day.minutes - order.time);
      const arriving = queueStarted && !seen.has(order.id) ? " is-arriving" : "";
      const waitText = waited >= 1 ? (AR ? plural(waited, "minute") : `${waited} min`) : words.justNow;
      return `<li class="queue-item status-${status}${arriving}" data-id="${order.id}">
        <div class="queue-main">
          <p class="queue-title">${words.orderFor(order.number, order.name)}<span> · ${order.stay ? words.eatIn : words.takeaway}</span></p>
          <p class="queue-items">${escapeHTML(itemsText(order.items))}</p>
        </div>
        <div class="queue-side">
          <p class="queue-status"><span class="status-word">${words.statusNames[status]}</span> · ${waitText}</p>
          <button class="dy-btn sm" type="button" data-advance="${order.id}">${words.nextStep[status]}<span class="visually-hidden">${words.orderNumber(order.number)}</span></button>
        </div>
      </li>`;
    })
    .join("");
  queueStarted = true;

  if (focusedId) $(`[data-advance="${focusedId}"]`, list)?.focus();

  const longest = active.length ? Math.floor(day.minutes - active[0].time) : 0;
  setText("[data-queue-sub]", active.length ? words.queueSub(active.length, longest >= 1 ? longest : 0) : words.nothingWaiting);

  const empty = $("[data-queue-empty]");
  empty.hidden = active.length > 0;
  empty.textContent = day.phase === "before" ? words.queueEmpty.before(hourLabel(day.opens)) : words.queueEmpty[day.phase];
}

/* ---------- Orders ---------- */

let ordersFilter = "all";
let ordersQuery = "";
let ordersLimit = 40;

function renderOrders() {
  const { day, orders } = ordersSoFar();
  const sum = summarize(orders);
  const isYesterday = day.phase === "before";

  setText("[data-orders-intro]", isYesterday ? words.ordersYesterdayIntro(hourLabel(day.opens)) : words.ordersIntro);
  setText("[data-orders-heading]", isYesterday ? words.ordersHeading.yesterday : words.ordersHeading.today);

  const stayed = orders.filter((order) => order.stay).length;
  setText(
    "[data-orders-summary]",
    orders.length
      ? words.ordersSummary(orders.length, wholeMoney(sum.sales), Math.round((stayed / orders.length) * 100))
      : words.noOrdersYet
  );

  const query = ordersQuery.trim().toLowerCase().replace(/^#/, "");
  const rows = orders
    .slice()
    .reverse()
    .map((order) => ({ order, status: orderStatus(order, day.minutes) }))
    .filter(({ status }) => ordersFilter === "all" || (ordersFilter === "waiting") === (status !== "collected"))
    .filter(
      ({ order }) =>
        !query ||
        String(order.number) === query ||
        order.name.toLowerCase().includes(query) ||
        itemsText(order.items).toLowerCase().includes(query)
    );

  $("[data-orders-rows]").innerHTML = rows
    .slice(0, ordersLimit)
    .map(
      ({ order, status }) => `<tr class="status-${status}">
        <td class="nowrap">${timeLabel(order.time)}</td>
        <td class="nowrap"><strong>#${order.number}</strong> ${escapeHTML(order.name)}</td>
        <td>${escapeHTML(itemsText(order.items))}</td>
        <td>${order.stay ? words.eatIn : words.takeaway}</td>
        <td>${words[order.payment]}</td>
        <td class="num nowrap">${money(order.total)}</td>
        <td><span class="status-cell"><span class="status-word">${words.statusNames[status]}</span>${
          status === "collected"
            ? ""
            : `<button class="dy-btn sm" type="button" data-advance="${order.id}">${words.nextStep[status]}<span class="visually-hidden">${words.orderNumber(order.number)}</span></button>`
        }</span></td>
      </tr>`
    )
    .join("");

  $("[data-orders-empty]").hidden = rows.length > 0;
  $("[data-orders-more]").hidden = rows.length <= ordersLimit;
}

$$("[data-orders-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    ordersFilter = button.dataset.ordersFilter;
    ordersLimit = 40;
    $$("[data-orders-filter]").forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
    renderOrders();
  });
});

$("[data-orders-search]").addEventListener("input", (event) => {
  ordersQuery = event.target.value;
  ordersLimit = 40;
  renderOrders();
});

$("[data-orders-more]").addEventListener("click", () => {
  ordersLimit += 40;
  renderOrders();
});

/* ---------- Sales ---------- */

let salesRange = 30;
let salesKey = "";

function renderSales() {
  const end = addDays(new Date(), -1); // yesterday, the last full day
  const key = `${dateKey(end)}:${salesRange}`;
  if (key === salesKey) return; // nothing has changed since last time
  salesKey = key;

  const dates = Array.from({ length: salesRange }, (_, i) => addDays(end, i - salesRange + 1));
  const days = dates.map(getSummary);
  const before = dates.map((date) => getSummary(addDays(date, -salesRange)));
  const total = (list, field) => list.reduce((sum, day) => sum + day[field], 0);

  const sales = total(days, "sales");
  const orders = total(days, "orders");
  const pastSales = total(before, "sales");
  const pastOrders = total(before, "orders");
  const against = words.salesAgainst(salesRange);
  const best = days.reduce((bestIndex, day, i) => (day.sales > days[bestIndex].sales ? i : bestIndex), 0);

  setText("[data-sales-dates]", words.dateRange(longDate(dates[0]), longDate(end)));
  $("[data-sales-kpis]").innerHTML = [
    figure(words.sales, wholeMoney(sales), { now: sales, before: pastSales, against }),
    figure(words.orders, count(orders), { now: orders, before: pastOrders, against }),
    figure(words.average, money(sales / orders), { now: sales / orders, before: pastSales / pastOrders, against }),
    figure(words.bestDay, wholeMoney(days[best].sales), null, longDate(dates[best])),
  ].join("");

  // Sales each day, with labels a week (or two) apart
  const tickEvery = { 7: 1, 30: 7, 90: 14 }[salesRange];
  columnChart($("#daily-chart"), {
    labels: dates.map(longDate),
    ticks: dates.map((date, i) =>
      (dates.length - 1 - i) % tickEvery ? "" : salesRange === 7 ? dayAndDate(date) : shortDate(date)
    ),
    labelHeading: words.date,
    series: [{ name: words.sales, key: "coffee", values: days.map((day) => day.sales) }],
    format: wholeMoney,
    details: (i) => [{ value: plural(days[i].orders, "order") }],
    labelMax: true,
    description: words.salesDescription(salesRange),
    animate: true,
  });

  // Where the money comes from: one ruled row per part of the menu
  const byCategory = { coffee: 0, cold: 0, pastries: 0 };
  days.forEach((day) => {
    for (const id in day.categories) byCategory[id] += day.categories[id];
  });
  $("[data-sales-split]").innerHTML = categories
    .map((category) => {
      const share = byCategory[category.id] / sales;
      return `<li>
        <div class="ratio-head"><p class="list-title">${category.name}</p><p><strong>${wholeMoney(byCategory[category.id])}</strong><span class="share">${Math.round(share * 100)}%</span></p></div>
        <div class="meter" aria-hidden="true"><span style="--fill: ${share.toFixed(3)}"></span></div>
      </li>`;
    })
    .join("");

  // How people order
  const habits = [total(days, "stayed"), total(days, "card"), total(days, "withPastry")];
  $("[data-sales-habits]").innerHTML = habits
    .map(
      (n, i) => `<li>
        <div class="ratio-head"><p>${words.habits[i]}</p><p><strong>${Math.round((n / orders) * 100)}%</strong></p></div>
        <div class="meter" aria-hidden="true"><span style="--fill: ${(n / orders).toFixed(3)}"></span></div>
        <p class="list-sub">${words.habitOf(n, orders)}</p>
      </li>`
    )
    .join("");

  // Best sellers
  const items = {};
  days.forEach((day) => {
    for (const [id, item] of Object.entries(day.items)) {
      items[id] ??= { qty: 0, sales: 0 };
      items[id].qty += item.qty;
      items[id].sales += item.sales;
    }
  });
  $("[data-best-rows]").innerHTML = Object.entries(items)
    .sort((a, b) => b[1].sales - a[1].sales)
    .map(
      ([id, item]) => `<tr>
        <th scope="row">${menuById[id].name}</th>
        <td class="num">${count(item.qty)}</td>
        <td class="num nowrap">${wholeMoney(item.sales)}</td>
      </tr>`
    )
    .join("");

  // When it's busy: average orders for each weekday and hour, Monday first
  const hours = [];
  for (let h = 7; h < 21; h++) hours.push(h);

  const rows = [1, 2, 3, 4, 5, 6, 0].map((weekday) => {
    const matching = days.filter((_, i) => dates[i].getDay() === weekday);
    const [opens, closes] = openingHours[weekday];
    return {
      label: weekdaysShort[weekday],
      name: words.weekdayName(weekdays[weekday]),
      values: hours.map((h) =>
        h < opens || h >= closes || !matching.length
          ? null
          : matching.reduce((sum, day) => sum + (day.hours[h]?.orders ?? 0), 0) / matching.length
      ),
    };
  });

  heatmap($("[data-heatmap]"), {
    rows,
    columns: hours.map((h) => ({ label: hourLabel(h), name: hourRange(h) })),
    caption: words.heatCaption,
    format: words.heatFormat,
  });
}

$$("[data-sales-range]").forEach((button) => {
  button.addEventListener("click", () => {
    salesRange = Number(button.dataset.salesRange);
    $$("[data-sales-range]").forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
    renderSales();
  });
});

/* ---------- Menu ----------
   The café's printed menu: each dish, a dotted line, and its price, which
   can be changed right there. */

function renderMenu() {
  const { day, orders } = ordersSoFar();
  const sold = summarize(orders).items;
  const when = day.phase === "before" ? (AR ? "أمس" : "yesterday") : (AR ? "اليوم" : "today");
  let n = 0; // the dotted lines draw in one after another, down the page

  const priceInput = (item) =>
    `<input class="field" type="number" inputmode="decimal" min="0.5" max="20" step="0.05" lang="en"
      value="${item.price.toFixed(2)}" data-price="${item.id}" aria-label="${words.priceLabel(item.name)}" />`;

  $("[data-menu]").innerHTML = categories
    .map(
      (category) => `<section class="course" aria-labelledby="menu-${category.id}">
        <figure class="course-photo"><img src="${category.photo}" alt="" width="700" height="560" /></figure>
        <div class="course-list">
          <h2 id="menu-${category.id}">${category.name}</h2>
          <p class="course-line">${category.line}</p>
          <ul class="menu-items">
            ${defaultMenu
              .filter((item) => item.category === category.id)
              .map((base) => {
                const item = menuItem(base.id);
                const qty = sold[item.id]?.qty ?? 0;
                const classes = [item.id === saved.special && "is-special", !item.available && "is-sold-out"];
                return `<li class="menu-item ${classes.filter(Boolean).join(" ")}" data-item="${item.id}">
                  <div class="item-line">
                    <span class="menu-item-name">${item.name}</span>
                    <span class="leader" aria-hidden="true" style="--n: ${n++}"></span>
                    <label class="price-field">
                      ${AR ? priceInput(item) + `<span aria-hidden="true">${words.currencyField}</span>` : `<span aria-hidden="true">${words.currencyField}</span>` + priceInput(item)}
                    </label>
                  </div>
                  <p class="menu-item-desc"><strong class="special-note">${words.specialNote}</strong>${item.desc}</p>
                  <div class="menu-item-controls">
                    <label class="switch">
                      <input type="checkbox" role="switch" data-available="${item.id}" ${item.available ? "checked" : ""}
                        aria-label="${words.onMenuLabel(item.name)}" />
                      <span class="switch-track" aria-hidden="true"></span>
                      <span class="switch-on" aria-hidden="true">${words.onMenu}</span>
                      <span class="switch-off" aria-hidden="true">${words.soldOut}</span>
                    </label>
                    <label class="special-pick">
                      <input type="radio" name="special" value="${item.id}" ${item.id === saved.special ? "checked" : ""}
                        aria-label="${words.makeSpecial(item.name)}" />
                      <span aria-hidden="true">${words.special}</span>
                    </label>
                    <p class="menu-item-sold">${qty ? words.soldWhen(qty, when) : words.noneWhen(when)}</p>
                  </div>
                </li>`;
              })
              .join("")}
          </ul>
        </div>
      </section>`
    )
    .join("");
}

const menuRow = (id) => $(`[data-item="${id}"]`);

document.addEventListener("change", (event) => {
  const input = event.target;

  if (input.matches("[data-price]")) {
    const id = input.dataset.price;
    const price = Math.round(parseFloat(input.value) * 100) / 100;
    if (!(price >= 0.5 && price <= 20)) {
      input.value = menuItem(id).price.toFixed(2);
      showToast(words.priceRange);
      return;
    }
    input.value = price.toFixed(2);
    setMenuEdit(id, { price: price === menuById[id].price ? undefined : price });
    showToast(words.priceNow(menuById[id].name, money(price)));
  }

  if (input.matches("[data-available]")) {
    const id = input.dataset.available;
    setMenuEdit(id, { available: input.checked ? undefined : false });
    menuRow(id).classList.toggle("is-sold-out", !input.checked);
    showToast(input.checked ? words.backOn(menuById[id].name) : words.markedOut(menuById[id].name));
  }

  if (input.name === "special") {
    saved.special = input.value;
    save();
    $$(".menu-item").forEach((row) => row.classList.toggle("is-special", row.dataset.item === input.value));
    showToast(words.specialNow(menuById[input.value].name));
  }
});

$("[data-menu-reset]").addEventListener("click", () => {
  saved.menu = {};
  saved.special = defaultSpecial;
  save();
  renderMenu();
  showToast(words.menuReset);
});

/* ---------- Stock ---------- */

function renderStock() {
  const low = toOrder();
  setText("[data-stock-intro]", low.length ? words.stockIntro(low.length) : words.stockNone);

  $("[data-stock]").innerHTML = stockGroups
    .map(
      (group, index) => `<section class="block" aria-labelledby="stock-group-${index}">
        <div class="block-head">
          <div>
            <h2 id="stock-group-${index}">${group.name}</h2>
            <p class="sub">${group.note}</p>
          </div>
        </div>
        <ul class="stock-list">${group.items.map(stockRow).join("")}</ul>
      </section>`
    )
    .join("");
}

function stockRow(item) {
  const state = stockState(item);
  const supplier = suppliers[item.supplier];
  const fill = Math.min(1, item.level / item.full);
  let action = "";

  if (state.level === "ordered") {
    action = `<p class="stock-ordered">${words.arrives(weekdays[nextDelivery(item.supplier).getDay()])}
      <button class="text-btn" type="button" data-unorder="${item.id}">${words.undo}<span class="visually-hidden">${comma}${item.name}</span></button></p>`;
  } else if (state.level !== "ok") {
    action = `<button class="dy-btn sm" type="button" data-order-stock="${item.id}">${words.markOrdered}<span class="visually-hidden">${comma}${item.name}</span></button>`;
  }

  return `<li class="stock-item is-${state.level}">
    <div class="stock-top">
      <p class="list-title">${item.name}</p>
      <p class="status-label status-${state.level}">${statusIcon(state.level)}${words.stockLabels[state.level]}</p>
    </div>
    <p class="list-sub stock-supplier">${words.delivers(supplier.name, listText(supplier.days.map((d) => words.deliveryDay(weekdays[d]))))}</p>
    <div class="meter" aria-hidden="true"><span style="--fill: ${fill.toFixed(3)}"></span></div>
    <div class="stock-bottom">
      <p class="list-sub">${words.levelText(amount(item.level), amount(item.full), item.unit, daysLeftText(state.daysLeft))}</p>
      ${action}
    </div>
  </li>`;
}

/* ---------- Rota ---------- */

function renderRota() {
  const today = startOfDay(new Date());
  const todayIndex = (today.getDay() + 6) % 7; // Monday first
  const monday = addDays(today, -todayIndex);
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const shiftHours = (shift) => (shift ? shift[1] - shift[0] : 0);
  const personHours = (person) => person.shifts.reduce((sum, shift) => sum + shiftHours(shift), 0);
  const totalHours = team.reduce((sum, person) => sum + personHours(person), 0);
  const todayClass = (i) => (i === todayIndex ? "is-today" : "");

  setText("[data-rota-week]", words.weekOf(longDate(monday)));
  setText("[data-rota-sub]", words.rotaWeekSub(amount(totalHours), team.length));

  const head = `<thead><tr>
    <th scope="col">${words.name}</th>
    ${days.map((date, i) => `<th scope="col" class="${todayClass(i)}">${dayAndDate(date)}${i === todayIndex ? `<span class="visually-hidden">${words.todayHidden}</span>` : ""}</th>`).join("")}
    <th scope="col" class="num">${words.hours}</th>
  </tr></thead>`;

  const body = team
    .map(
      (person) => `<tr>
        <th scope="row"><span class="list-title">${person.name}</span><span class="list-sub">${person.role}</span></th>
        ${person.shifts
          .map((shift, i) =>
            shift
              ? `<td class="${todayClass(i)}"><span class="shift">${shiftTime(shift[0])} –<br />${shiftTime(shift[1])}</span></td>`
              : `<td class="is-off ${todayClass(i)}">${words.off}</td>`
          )
          .join("")}
        <td class="num">${amount(personHours(person))}</td>
      </tr>`
    )
    .join("");

  const foot = `<tfoot><tr>
    <th scope="row">${words.peopleIn}</th>
    ${days.map((_, i) => `<td class="${todayClass(i)}">${team.filter((person) => person.shifts[i]).length}</td>`).join("")}
    <td class="num">${amount(totalHours)}</td>
  </tr></tfoot>`;

  $("[data-rota]").innerHTML = head + `<tbody>${body}</tbody>` + foot;
}

/* ---------- Reviews ---------- */

let reviewsFilter = "all";
let editingReview = null;

function renderReviews() {
  const totalReviews = Object.values(reviewCounts).reduce((sum, n) => sum + n, 0);
  const average = Object.entries(reviewCounts).reduce((sum, [rating, n]) => sum + rating * n, 0) / totalReviews;

  setText("[data-rating-figure]", average.toFixed(1));
  setText("[data-rating-sub]", words.outOf(totalReviews));
  barList(
    $("[data-rating-bars]"),
    [5, 4, 3, 2, 1].map((rating) => ({ id: String(rating), label: plural(rating, "star"), value: reviewCounts[rating] })),
    count
  );

  const waiting = needsReply().length;
  $('[data-reviews-filter="reply"]').textContent = waiting ? words.needsReplyCount(waiting) : words.needsReply;

  const list = reviewsFilter === "reply" ? needsReply() : reviews;
  $("[data-reviews]").innerHTML = list.map(reviewHTML).join("");
  $("[data-reviews-empty]").hidden = list.length > 0;
}

function reviewHTML(review) {
  const reply = replyFor(review);
  let replyBlock;

  if (editingReview === review.id) {
    replyBlock = `<form class="reply-form" data-reply-form="${review.id}">
      <label class="visually-hidden" for="reply-${review.id}">${words.replyTo(review.name)}</label>
      <textarea class="field" id="reply-${review.id}" rows="3" maxlength="600" placeholder="${words.replyPlaceholder}">${escapeHTML(reply)}</textarea>
      <div class="reply-actions">
        <button class="dy-btn sm is-solid" type="submit">${words.postReply}</button>
        <button class="text-btn" type="button" data-cancel-reply="${review.id}">${words.cancel}</button>
      </div>
    </form>`;
  } else if (reply) {
    replyBlock = `<div class="reply">
      <p class="reply-label">${words.yourReply}</p>
      <p>${escapeHTML(reply)}</p>
      <button class="text-btn" type="button" data-edit-reply="${review.id}">${words.editReply}<span class="visually-hidden">${words.toName(review.name)}</span></button>
    </div>`;
  } else {
    replyBlock = `<button class="dy-btn sm" type="button" data-edit-reply="${review.id}">${words.replyButton(review.name)}</button>`;
  }

  return `<li class="review${reply ? "" : " needs-reply"}">
    <div class="review-head">
      ${stars(review.rating)}
      <p class="review-meta">${words.reviewMeta(review.name, words.sources[review.source], daysAgoText(review.daysAgo))}</p>
    </div>
    <p class="review-text">${escapeHTML(review.text)}</p>
    ${replyBlock}
  </li>`;
}

$$("[data-reviews-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    reviewsFilter = button.dataset.reviewsFilter;
    $$("[data-reviews-filter]").forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
    renderReviews();
  });
});

document.addEventListener("submit", (event) => {
  const form = event.target.closest("[data-reply-form]");
  if (!form) return;
  event.preventDefault();

  const id = form.dataset.replyForm;
  const text = $("textarea", form).value.trim();
  saved.replies[id] = text;
  save();
  editingReview = null;
  renderReviews();
  updateCounts();
  showToast(text ? words.replyPosted : words.replyRemoved);
  ($(`[data-edit-reply="${id}"]`) || $('[data-reviews-filter][aria-pressed="true"]'))?.focus();
});

/* ---------- Clicks shared by several views ---------- */

document.addEventListener("click", (event) => {
  const target = event.target.closest("button");
  if (!target) return;

  if (target.dataset.advance) advanceOrder(target.dataset.advance);

  // Swap a chart for a table of the same numbers, and back
  if (target.dataset.tableToggle) {
    const chart = document.getElementById(target.dataset.tableToggle);
    const showTable = $(".chart-table", chart).hidden;
    target.textContent = showTable ? words.showChart : words.showTable;
    $(".chart-plot", chart).hidden = showTable;
    $(".chart-table", chart).hidden = !showTable;
    hideTooltip();
  }

  if (target.dataset.orderStock) {
    const item = allStock.find((stockItem) => stockItem.id === target.dataset.orderStock);
    saved.ordered[item.id] = todayKey;
    save();
    renderStock();
    updateCounts();
    showToast(words.orderedFrom(item.name, suppliers[item.supplier].name));
    $(`[data-unorder="${item.id}"]`)?.focus();
  }

  if (target.dataset.unorder) {
    const id = target.dataset.unorder;
    delete saved.ordered[id];
    save();
    renderStock();
    updateCounts();
    $(`[data-order-stock="${id}"]`)?.focus();
  }

  if (target.dataset.editReply) {
    editingReview = target.dataset.editReply;
    renderReviews();
    const textarea = $(`#reply-${editingReview}`);
    textarea.focus();
    textarea.setSelectionRange(textarea.value.length, textarea.value.length);
  }

  if (target.dataset.cancelReply) {
    editingReview = null;
    renderReviews();
    $(`[data-edit-reply="${target.dataset.cancelReply}"]`)?.focus();
  }
});

/* ---------- Pages ---------- */

const views = {
  today: renderToday,
  orders: renderOrders,
  sales: renderSales,
  menu: renderMenu,
  stock: renderStock,
  rota: renderRota,
  reviews: renderReviews,
};

let currentView = null;

function showView(name) {
  const firstLoad = currentView === null;
  currentView = name;

  $$("[data-view]").forEach((view) => {
    view.hidden = view.dataset.view !== name;
  });
  $$("[data-view-link]").forEach((link) => {
    if (link.dataset.viewLink === name) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  // on phones, "More" lights up for the pages it holds
  moreButton.classList.toggle("is-current", ["sales", "rota", "reviews"].includes(name));

  document.title = `${words.views[name]} | ${words.appName}`;
  // switching language keeps you on the same page
  $$(".lang").forEach((link) => (link.hash = name));
  hideTooltip();
  views[name]();
  moveNavInk();
  markScrollingTables();

  if (!firstLoad) {
    window.scrollTo({ top: 0 });
    $(`[data-view="${name}"] h1`).focus({ preventScroll: true });
  }
}

// A table wider than the screen gets a note saying it scrolls sideways
function markScrollingTables() {
  $$(".table-wrap").forEach((wrap) => wrap.classList.toggle("can-scroll", wrap.scrollWidth > wrap.clientWidth + 1));
}

window.addEventListener("resize", markScrollingTables);

window.addEventListener("hashchange", () => {
  const name = location.hash.slice(1);
  if (name in views) showView(name); // other links (like "Skip to content") are left alone
});

/* ---------- Keep the live parts moving ---------- */

function refreshLive() {
  updateDayline();
  updateCounts();
  if (currentView === "today") renderToday();
  if (currentView === "orders") renderOrders();
}

updateDayline();
updateCounts();
showView(location.hash.slice(1) in views ? location.hash.slice(1) : "today");

setInterval(refreshLive, 20 * 1000);
