import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Image as ImageIcon, LayoutGrid, Wand2, Sparkles, User, Search, Heart, MoreVertical,
  X, ChevronRight, ChevronLeft, Info, Lock, Trash2, SlidersHorizontal, RotateCw,
  Play, Pause, Download, RefreshCcw, Send, Check, Eye, EyeOff, Shield, HardDrive,
  Grid3X3, Rows3, Columns3, Moon, Sun, Camera, FolderHeart, MessageCircle,
  Zap, BookmarkPlus, ArrowLeft, Aperture, Waves, Mountain, Star, ZoomIn, Gauge,
  Languages, Film, MapPin, Package, Layers, History, Undo2, Redo2, FlipHorizontal2,
  Type, Frame, Droplets, Cpu, LayoutDashboard, ShieldCheck, ArchiveRestore, Clapperboard,
  Users, PawPrint, Pin, BookOpen, CalendarDays, GitMerge, Scissors, Inbox, Layers2,
  Car, Palette, Shuffle, Star as StarIcon,
  Bell, Fingerprint, Smartphone, Globe, Accessibility, BatteryCharging,
  Database, ScanFace, Brain, Video, ChevronDown,
  Settings, Stethoscope, Eraser, Crop, FileText, PinOff,
} from "lucide-react";
import desertImg from "./assets/52f5c825a526c7d5-image_b3d6704c5459.webp";
import alulaImg from "./assets/cdbb5e9610059803-image_9bec5e673b7e.webp";
import riyadhImg from "./assets/0f6f620d2797ffce-image_7981adf9df3c.webp";
import seaImg from "./assets/8aa13e55344aa0ca-image_cfd2e28e7bdd.webp";
import horseImg from "./assets/81b6b55e197d355c-image_36c68d756dfd.webp";
import coffeeImg from "./assets/4c6393e8b68b31c9-image_82075a26536e.webp";

/* ---------- records API ---------- */
// Offline local storage (Android: WebView localStorage persists in app data)
async function api(action: string, args: any) {
  const key = "rawnaq:" + (args.collection || "items");
  const read = () => { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; } };
  const write = (v: any) => localStorage.setItem(key, JSON.stringify(v));
  if (action === "records.list") return { records: read() };
  if (action === "records.create") { const r = { id: Date.now().toString(36) + Math.random().toString(36).slice(2,7), value: args.value }; const all = read(); all.push(r); write(all); return r; }
  if (action === "records.replace") { const all = read().map((r:any)=> r.id===args.id ? {...r, value: args.value} : r); write(all); return { id: args.id }; }
  if (action === "records.delete") { write(read().filter((r:any)=>r.id!==args.id)); return { ok: true }; }
  throw new Error("unknown action");
}
const listRecs = (collection: string) => api("records.list", { collection });
const createRec = (collection: string, value: any) => api("records.create", { collection, value });
const replaceRec = (collection: string, id: string, value: any) => api("records.replace", { collection, id, value });
const deleteRec = (collection: string, id: string) => api("records.delete", { collection, id });

/* ---------- i18n (main UI labels) ---------- */
type Lang = "ar" | "en";
const L = {
  ar: { photos: "الصور", albums: "الألبومات", studio: "الاستديو", memories: "الذكريات", account: "حسابي", assistant: "المساعد", search: "ابحث: بحر، غروب، ليل، حصان، قهوة، العلا…", inView: "صورة في العرض الحالي", columns: "أعمدة", morning: "صباح الخير", day: "طاب يومك", evening: "مساء الخير", viewModes: "طريقة العرض", smart: "ألبومات ذكية", sources: "حسب المصدر", myCollections: "مجموعاتي", classic: "ألبوماتي" },
  en: { photos: "Photos", albums: "Albums", studio: "Studio", memories: "Memories", account: "Account", assistant: "Assistant", search: "Search: sea, sunset, night, horse, coffee…", inView: "photos in current view", columns: "cols", morning: "Good morning", day: "Good day", evening: "Good evening", viewModes: "View mode", smart: "Smart Albums", sources: "By Source", myCollections: "My Collections", classic: "My Albums" },
};

/* ---------- demo library data (web preview; no MediaStore) ---------- */
type Photo = { id: string; src: string; title: string; tags: string[]; album: string; date: string; pos: string; base: string; size: number; kind: "photo" | "video"; duration?: string; source: string; place: string; edited: boolean; unclassified: boolean; quality: number };
const P = (id: string, src: string, title: string, tags: string[], album: string, date: string, pos = "50% 50%", base = "", size = 4.2, x: Partial<Photo> = {}): Photo =>
  ({ id, src, title, tags, album, date, pos, base, size, kind: "photo", source: "الكاميرا", place: "الرياض", edited: false, unclassified: false, quality: 90, ...x });
const PHOTOS: Photo[] = [
  P("p1", desertImg, "صحراء الربع الخالي غروب", ["صحراء", "غروب", "طبيعة", "سفر", "السعودية"], "السفر", "٢٠٢٦/٠٧/١٨", "50% 45%", "", 6.8, { place: "الربع الخالي", quality: 96 }),
  P("p2", alulaImg, "العلا", ["سفر", "طبيعة", "غروب", "السعودية", "جبال"], "السفر", "٢٠٢٦/٠٧/١٢", "50% 40%", "", 7.4, { place: "العلا", quality: 97 }),
  P("p3", riyadhImg, "الرياض ليلاً", ["ليل", "مدينة", "السعودية", "أضواء"], "الليل", "٢٠٢٦/٠٧/٢٠", "50% 50%", "", 18.9, { source: "لقطات الشاشة", kind: "video", duration: "٠:٤٢", quality: 88 }),
  P("p4", seaImg, "البحر الأحمر", ["بحر", "سفر", "طبيعة", "شاطئ"], "السفر", "٢٠٢٦/٠٦/٢٨", "50% 50%", "", 6.1, { source: "واتساب", place: "البحر الأحمر", quality: 93 }),
  P("p5", horseImg, "حصان عربي أسود", ["حصان", "أسود", "طبيعة", "حيوان"], "الطبيعة", "٢٠٢٦/٠٦/١٥", "50% 35%", "", 5.4, { place: "نجد", quality: 95 }),
  P("p6", coffeeImg, "قهوة سعودية", ["قهوة", "طعام", "السعودية", "ضيافة"], "الكاميرا", "٢٠٢٦/٠٧/٢٢", "50% 50%", "", 3.8, { source: "سناب شات", quality: 91 }),
  P("p7", desertImg, "كثبان عند آخر ضوء", ["صحراء", "غروب", "طبيعة"], "الطبيعة", "٢٠٢٦/٠٥/٣٠", "20% 70%", "saturate(1.25) contrast(1.08)", 6.2, { source: "Gemini", place: "الربع الخالي", edited: true }),
  P("p8", alulaImg, "صخور العلا الذهبية", ["سفر", "جبال", "غروب", "السعودية"], "واتساب", "٢٠٢٦/٠٥/١٤", "75% 30%", "sepia(.22) saturate(1.15)", 4.9, { source: "واتساب", place: "العلا" }),
  P("p9", riyadhImg, "أفق العاصمة", ["ليل", "مدينة", "أضواء"], "لقطات الشاشة", "٢٠٢٦/٠٧/٠٢", "50% 20%", "contrast(1.12) brightness(1.05)", 3.1, { source: "لقطات الشاشة", quality: 55 }),
  P("p10", seaImg, "مياه فيروزية", ["بحر", "شاطئ", "طبيعة", "سفر"], "الطبيعة", "٢٠٢٦/٠٤/١٩", "30% 65%", "saturate(1.3) hue-rotate(-8deg)", 22.4, { source: "إنستغرام", place: "البحر الأحمر", kind: "video", duration: "١:٠٧" }),
  P("p11", horseImg, "نظرة الأصيل", ["حصان", "أسود", "حيوان"], "الكاميرا", "٢٠٢٦/٠٤/٠٥", "65% 25%", "contrast(1.15)", 5.0, { source: "ChatGPT", place: "نجد", edited: true }),
  P("p12", coffeeImg, "دلة الصباح", ["قهوة", "ضيافة", "طعام"], "سناب شات", "٢٠٢٦/٠٧/٢٤", "35% 40%", "sepia(.18) brightness(1.06)", 2.9, { source: "سناب شات" }),
  P("p13", desertImg, "رمال بلا نهاية", ["صحراء", "طبيعة", "سفر"], "الكاميرا", "٢٠٢٥/١٢/١١", "80% 55%", "brightness(1.08) saturate(.9)", 6.5, { source: "التنزيلات", place: "الربع الخالي" }),
  P("p14", alulaImg, "وادي العلا", ["سفر", "طبيعة", "جبال"], "الطبيعة", "٢٠٢٥/١١/٢٣", "25% 60%", "saturate(1.1)", 26.1, { source: "تيك توك", place: "العلا", kind: "video", duration: "٠:١٨" }),
  P("p15", riyadhImg, "ليل الرياض الأزرق", ["ليل", "مدينة", "السعودية"], "الليل", "٢٠٢٥/١٢/٣١", "70% 45%", "hue-rotate(12deg) saturate(1.2)", 5.5, { source: "إنستغرام", edited: true }),
  P("p16", seaImg, "غروب على البحر", ["بحر", "غروب", "سفر"], "السفر", "٢٠٢٥/١٠/٠٨", "50% 25%", "sepia(.3) saturate(1.35)", 6.0, { source: "Gemini", place: "البحر الأحمر", edited: true }),
  P("p17", horseImg, "في ظلال المساء", ["حصان", "ليل", "أسود"], "الليل", "٢٠٢٥/٠٩/١٧", "40% 60%", "brightness(.82) contrast(1.2)", 4.6, { source: "غير مصنفة", place: "نجد", unclassified: true, quality: 42 }),
  P("p18", coffeeImg, "تمر وقهوة", ["قهوة", "طعام", "السعودية"], "واتساب", "٢٠٢٦/٠٣/٠٩", "65% 65%", "saturate(1.18)", 3.4, { source: "واتساب" }),
];
const ALBUMS = [
  { name: "الكاميرا", icon: Camera, tint: "#f5c97b" }, { name: "السفر", icon: Mountain, tint: "#ffb37a" },
  { name: "الطبيعة", icon: Waves, tint: "#6fe3c1" }, { name: "الليل", icon: Moon, tint: "#91b2ff" },
  { name: "المفضلة", icon: FolderHeart, tint: "#fb9db4" }, { name: "لقطات الشاشة", icon: ImageIcon, tint: "#a5c8ff" },
  { name: "واتساب", icon: MessageCircle, tint: "#8fe8a8" }, { name: "سناب شات", icon: Zap, tint: "#ffe27a" },
];
const SOURCES = ["الكاميرا", "واتساب", "سناب شات", "إنستغرام", "تيك توك", "Gemini", "ChatGPT", "التنزيلات", "لقطات الشاشة", "غير مصنفة"];
const SMART = [
  { name: "صور البحر", tag: "بحر", tint: "#6fe3e0" }, { name: "الصحراء", tag: "صحراء", tint: "#ffcf96" },
  { name: "الليل", tag: "ليل", tint: "#91b2ff" }, { name: "السفر", tag: "سفر", tint: "#ffb37a" },
  { name: "الطبيعة", tag: "طبيعة", tint: "#6fe3c1" }, { name: "الطعام", tag: "طعام", tint: "#ffd97a" },
  { name: "السعودية", tag: "السعودية", tint: "#7fe3be" }, { name: "سينمائية", tag: "__cine", tint: "#c4a1ff" },
  { name: "المفضلة", tag: "__fav", tint: "#fb9db4" }, { name: "عالية الدقة", tag: "__hd", tint: "#8fe3ff" },
];
const CATEGORIES: { id: string; ar: string; en: string }[] = [
  { id: "all", ar: "الكل", en: "All" }, { id: "video", ar: "فيديوهات", en: "Videos" },
  { id: "fav", ar: "مفضلة", en: "Favorites" }, { id: "shot", ar: "لقطات", en: "Screenshots" },
  { id: "new", ar: "جديدة", en: "New" }, { id: "edited", ar: "معدلة", en: "Edited" },
  { id: "unclass", ar: "غير مصنفة", en: "Unclassified" },
  { id: "سفر", ar: "سفر", en: "Travel" }, { id: "طبيعة", ar: "طبيعة", en: "Nature" },
  { id: "ليل", ar: "ليل", en: "Night" }, { id: "بحر", ar: "بحر", en: "Sea" }, { id: "غروب", ar: "غروب", en: "Sunset" },
];
const VIEW_MODES = [
  { id: "classic", label: "Classic Grid" }, { id: "editorial", label: "Editorial" },
  { id: "immersive", label: "Immersive" }, { id: "masonry", label: "Masonry" },
  { id: "cinema", label: "Cinema" }, { id: "minimal", label: "Minimal" },
  { id: "timeline", label: "Timeline" }, { id: "filmstrip", label: "Film Strip" },
  { id: "magazine", label: "Magazine Pro" },
  /* 12.0: 9 more gallery layouts -> 18 total */
  { id: "polaroid", label: "Polaroid" }, { id: "bento", label: "Bento" },
  { id: "collage", label: "Collage" }, { id: "stack", label: "Glass Stack" },
  { id: "panorama", label: "Panorama" }, { id: "diamond", label: "Diamond" },
  { id: "dual", label: "Dual View" }, { id: "spotlight", label: "Spotlight" },
  { id: "wall", label: "Infinity Wall" },
] as const;
type ViewMode = typeof VIEW_MODES[number]["id"];

/* ---------- 8.0 Personal Intelligence: people/pets (manual, honest) ---------- */
type Person = { id: string; name: string; kind: string; birthdate: string; relationship: string; notes: string; coverPhotoId: string; photoIds: string[]; pinned: boolean; hiddenPerson: boolean; locked: boolean; themeName: string; skipWelcome: boolean; excludeFromMemories: boolean; glassName?: string; layoutName?: string };
const newPerson = (kind: string): Person => ({ id: "", name: "", kind, birthdate: "", relationship: "", notes: "", coverPhotoId: "", photoIds: [], pinned: false, hiddenPerson: false, locked: false, themeName: "Royal Sapphire", skipWelcome: false, excludeFromMemories: false, glassName: "Pure Liquid Glass", layoutName: "Luxury" });
const NEW_THEMES_8 = ["Liquid Pearl", "Royal Sapphire", "Emerald Silk", "Burgundy Noir", "Golden Prism", "Purple Crystal", "Frozen Titanium", "Rose Velvet", "Midnight Ocean"];
const OBJECT_CATS: { name: string; tags: string[]; special?: string }[] = [
  { name: "سيارات", tags: ["سيارة", "سيارات"] }, { name: "حيوانات", tags: ["حيوان", "حصان"] },
  { name: "طبيعة", tags: ["طبيعة"] }, { name: "بحر", tags: ["بحر", "شاطئ"] },
  { name: "صحراء", tags: ["صحراء", "رمال"] }, { name: "جبال", tags: ["جبال"] },
  { name: "مباني", tags: ["مدينة", "مباني"] }, { name: "طعام", tags: ["طعام"] },
  { name: "مشروبات", tags: ["قهوة"] }, { name: "ملابس", tags: ["ملابس"] },
  { name: "مجوهرات", tags: ["مجوهرات"] }, { name: "ساعات", tags: ["ساعة"] },
  { name: "أجهزة إلكترونية", tags: ["جهاز"] }, { name: "مشتريات", tags: ["مشتريات"] },
  { name: "مستندات", tags: ["مستند"] }, { name: "فواتير", tags: ["فاتورة", "فواتير"] },
  { name: "ألعاب", tags: ["لعبة"] }, { name: "مناسبات", tags: ["مناسبة"] },
  { name: "سفر", tags: ["سفر"] }, { name: "صور ليلية", tags: ["ليل"] },
  { name: "لقطات شاشة", tags: [], special: "shot" }, { name: "خلفيات", tags: [], special: "wall" },
  { name: "سينمائية", tags: [], special: "cine" },
];
const objectMatch = (cat: { tags: string[]; special?: string }, p: Photo) =>
  cat.special === "shot" ? (p.source === "لقطات الشاشة" || p.album === "لقطات الشاشة")
  : cat.special === "wall" ? p.size >= 6
  : cat.special === "cine" ? (p.edited || p.size >= 6.5)
  : p.tags.some((t) => cat.tags.includes(t));
const EVENT_DEFS: { key: string; name: string; test: (p: Photo) => boolean }[] = [
  { key: "ramadan", name: "رمضان (مرشحة بالتاريخ)", test: (p) => ["2026/02", "2026/03"].includes(monthKey(p.date)) },
  { key: "eid", name: "العيد (مرشحة بالتاريخ)", test: (p) => ["2026/03", "2026/05"].includes(monthKey(p.date)) },
  { key: "national", name: "اليوم الوطني", test: (p) => toEnDigits(p.date).endsWith("/09/23") },
  { key: "founding", name: "يوم التأسيس", test: (p) => toEnDigits(p.date).endsWith("/02/22") },
  { key: "trips", name: "رحلات", test: (p) => p.tags.includes("سفر") },
  { key: "family", name: "مناسبات عائلية (قهوة وضيافة)", test: (p) => p.tags.includes("ضيافة") },
  { key: "night", name: "تجمعات ليلية", test: (p) => p.tags.includes("ليل") },
];
const photoTime = (p: Photo) => { const [a, b, c] = toEnDigits(p.date).split("/").map(Number); return new Date(a || 2026, (b || 1) - 1, c || 1).getTime(); };
const placeOf = (p: Photo, ov: Record<string, string>) => ov[p.id] || p.place;
const personPhotoCount = (people: Person[], photoId: string) => people.filter((x) => x.kind === "person" && x.photoIds.includes(photoId)).length;
function stacksOf(photos: Photo[], ov: Record<string, string>) {
  const map = new Map<string, Photo[]>();
  photos.forEach((p) => { const k = `${placeOf(p, ov)} · ${p.tags[0] || p.album}`; map.set(k, [...(map.get(k) || []), p]); });
  return [...map.entries()].filter(([, v]) => v.length >= 2).map(([key, list]) => ({ key, list })).sort((a, b) => b.list.length - a.list.length);
}
function tripsOf(photos: Photo[], ov: Record<string, string>) {
  const map = new Map<string, Photo[]>();
  photos.filter((p) => p.tags.includes("سفر") || p.album === "السفر").forEach((p) => {
    const k = `${placeOf(p, ov)}|${monthKey(p.date)}`; map.set(k, [...(map.get(k) || []), p]);
  });
  return [...map.entries()].map(([key, list]) => ({ key, place: key.split("|")[0], month: key.split("|")[1], list }))
    .sort((a, b) => photoTime(b.list[0]) - photoTime(a.list[0]));
}
const MONTH_NAMES: [string, string][] = [["يناير", "01"], ["فبراير", "02"], ["مارس", "03"], ["ابريل", "04"], ["مايو", "05"], ["يونيو", "06"], ["يوليو", "07"], ["اغسطس", "08"], ["سبتمبر", "09"], ["اكتوبر", "10"], ["نوفمبر", "11"], ["ديسمبر", "12"]];
function parseSearchX(qRaw: string, photos: Photo[], people: Person[], favs: Set<string>, ov: Record<string, string>) {
  const q = norm(qRaw); const chips: string[] = []; const preds: ((p: Photo) => boolean)[] = [];
  if (!q) return { chips, results: [] as Photo[] };
  people.forEach((pr) => { if (pr.name && q.includes(norm(pr.name))) { chips.push(`شخص: ${pr.name}`); preds.push((p) => pr.photoIds.includes(p.id)); } });
  [...new Set(photos.map((p) => placeOf(p, ov)))].forEach((pl) => { if (q.includes(norm(pl))) { chips.push(`مكان: ${pl}`); preds.push((p) => placeOf(p, ov) === pl); } });
  OBJECT_CATS.forEach((cat) => { if (q.includes(norm(cat.name)) || cat.tags.some((t) => q.includes(norm(t)))) { chips.push(`تصنيف: ${cat.name}`); preds.push((p) => objectMatch(cat, p)); } });
  const colors: [string, string][] = [["اسود", "أسود"], ["ازرق", "ليل"], ["ذهبي", "غروب"], ["فيروزي", "بحر"], ["احمر", "غروب"]];
  colors.forEach(([w, tag]) => { if (q.includes(w)) { chips.push(`لون: ${w}`); preds.push((p) => p.tags.includes(tag)); } });
  if (q.includes("غروب")) { chips.push("غروب"); preds.push((p) => p.tags.includes("غروب")); }
  if (q.includes("فيديو")) { chips.push("فيديوهات"); preds.push((p) => p.kind === "video"); }
  if (q.includes("مفضله")) { chips.push("المفضلة"); preds.push((p) => favs.has(p.id)); }
  if (q.includes("معدله") || q.includes("عدلتها")) { chips.push("معدلة"); preds.push((p) => p.edited); }
  SOURCES.forEach((s) => { if (q.includes(norm(s))) { chips.push(`مصدر: ${s}`); preds.push((p) => p.source === s); } });
  if (q.includes("مع بعض") || q.includes("شخصين")) { chips.push("أشخاص معًا (٢+)"); preds.push((p) => personPhotoCount(people, p.id) >= 2); }
  if (q.includes("رمضان")) { chips.push("رمضان (بالتاريخ)"); preds.push((p) => EVENT_DEFS[0].test(p)); }
  MONTH_NAMES.forEach(([name, num]) => { if (q.includes(name)) { chips.push(`شهر: ${name}`); preds.push((p) => monthKey(p.date).endsWith("/" + num)); } });
  const year = q.match(/20\d\d/); if (year) { chips.push(`سنة: ${year[0]}`); preds.push((p) => toEnDigits(p.date).startsWith(year[0])); }
  if (q.includes("اخوي") || q.includes("اخي") || q.includes("عائلتي")) chips.push("علاقة: عائلة (سمِّ الشخص لنتائج دقيقة)");
  if (q.includes("سياره") || q.includes("سيارتي")) chips.push("سيارات");
  if (!preds.length) {
    const words = q.split(" ").filter((w) => w.length > 2);
    return { chips: words.length ? [`نص: ${words.join(" ")}`] : [], results: photos.filter((p) => words.some((w) => norm([p.title, p.tags.join(" "), p.album, p.source, placeOf(p, ov)].join(" ")).includes(w))) };
  }
  return { chips: [...new Set(chips)], results: photos.filter((p) => preds.every((fn) => fn(p))) };
}

/* ---------- 105 color themes: 93 previous + 12 new 9.0 (Sapphire default) ---------- */
type Theme = { id: string; name: string; ar: string; bg: string; primary: string; light: string; accent: string; text: string; family: string; group: string; isNew?: boolean; custom?: boolean };
const THEME_NAMES = ["Sapphire","Royal Purple","Burgundy","Liquid Mint","Black Titanium","Rose Gold","Ocean Glass","Imperial Gold","White Pearl","Saudi Emerald","Liquid Peach","Midnight Aurora","Black Diamond","Chocolate Glass","Ruby Crystal","Liquid Silver","Desert Luxury","AMOLED","Pure Crystal","Black Opal","Golden Silk","Royal Amethyst","Jade Glass","Frozen Glass","Moonstone","Neon Galaxy","Velvet Night","Carbon Glass","Midnight Prism","Najd Glass","AlUla Edition","Diriyah Glass","Eastern Pearl","Desert Amber","Liquid Platinum","Dynamic Glass","Black Pearl","Royal Velvet","Frozen Mint","Burgundy X","Blue Diamond","Golden Obsidian","Peach Silk","Saudi Jade","Moonlight","Dark Chocolate","Pink Crystal","Liquid Carbon","Black Sapphire","Velvet Burgundy","Royal Mint","Amber Glass","Purple Diamond","Ice Platinum","Forest Noir","Cherry Silk","Desert Moonstone","Electric Blue","Lavender Mist","Black Gold","Midnight Sapphire","Imperial Ruby","Royal Jade","Black Platinum","Purple Silk","Golden Pearl","Arctic Blue","Velvet Peach","Arabian Night","Dark Emerald","Rose Diamond","Titanium X","Royal Obsidian","Ocean Diamond","Imperial Burgundy","Liquid Champagne","Mint Platinum","Blue Velvet","Black Emerald","Copper Glass","Purple Eclipse","Silver Moon","Rose Quartz","Desert Sapphire","Liquid Pearl","Royal Sapphire","Emerald Silk","Burgundy Velvet","Golden Prism","Purple Crystal","Frozen Titanium","Rose Velvet","Midnight Ocean"];
const THEME_AR: Record<string, string> = { Sapphire: "ياقوتي", "Royal Purple": "بنفسجي ملكي", Burgundy: "عنابي", "Liquid Mint": "نعناع سائل", "Black Titanium": "تيتانيوم أسود", "Rose Gold": "ذهبي وردي", "Ocean Glass": "زجاج المحيط", "Imperial Gold": "ذهبي إمبراطوري", "Saudi Emerald": "زمرد سعودي", "Desert Luxury": "فخامة الصحراء", "AlUla Edition": "إصدار العلا", "Diriyah Glass": "زجاج الدرعية", "Najd Glass": "زجاج نجد", AMOLED: "أسود نقي", "Liquid Pearl": "لؤلؤ سائل", "Royal Sapphire": "ياقوت ملكي", "Emerald Silk": "حرير زمردي", "Burgundy Noir": "عنابي ليلي", "Golden Prism": "موشور ذهبي", "Purple Crystal": "كريستال بنفسجي", "Frozen Titanium": "تيتانيوم مجمّد", "Rose Velvet": "مخمل وردي", "Midnight Ocean": "محيط منتصف الليل" };
function hsl(h: number, s: number, l: number) { return `hsl(${((h % 360) + 360) % 360} ${s}% ${l}%)`; }
const THEME_GROUPS = ["الملكية", "الداكنة", "الفاتحة", "الهادئة", "المعدنية", "الأحجار الكريمة", "السينمائية", "السعودية", "الموسمية", "الديناميكية", "المخصصة"];
function themeGroupOf(name: string): string {
  if (/Saudi|Najd|AlUla|Diriyah|Desert|Arabian|Eastern/.test(name)) return "السعودية";
  if (/Royal|Imperial|Luxury/.test(name)) return "الملكية";
  if (/Titanium|Platinum|Silver|Carbon|Chrome|Mercury|Copper|Metal/.test(name)) return "المعدنية";
  if (/Diamond|Ruby|Emerald|Sapphire|Jade|Pearl|Opal|Amethyst|Quartz|Crystal|Obsidian|Champagne/.test(name)) return "الأحجار الكريمة";
  if (/Cinema|Film|Noir|Velvet|Burgundy|Chocolate|Coffee/.test(name)) return "السينمائية";
  if (/Black|Midnight|Dark|AMOLED|Night|Eclipse|Galaxy/.test(name)) return "الداكنة";
  if (/White|Arctic|Frozen|Ice|Moon|Peach|Rose|Pink|Lavender/.test(name)) return "الفاتحة";
  if (/Mint|Ocean|Blue|Aurora|Liquid|Dynamic|Prism|Holographic/.test(name)) return "الديناميكية";
  if (/Gold|Amber|Silk|Cherry|Forest/.test(name)) return "الموسمية";
  return "الهادئة";
}
function familyOfHue(hue: number): string {
  const h = ((hue % 360) + 360) % 360;
  return h < 20 || h >= 345 ? "أحمر" : h < 45 ? "برتقالي" : h < 70 ? "ذهبي" : h < 160 ? "أخضر" : h < 200 ? "فيروزي" : h < 255 ? "أزرق" : h < 300 ? "بنفسجي" : "وردي";
}
const NEW_THEMES_9: [string, string, string, string, string][] = [
  ["Burgundy Titanium", "عنابي تيتانيوم", "#210911", "#84334D", "#A5A9B6"],
  ["Mint Diamond", "ألماس نعناعي", "#092C23", "#64BDA0", "#D9FFF2"],
  ["Purple Noir", "بنفسجي ليلي", "#08050E", "#482675", "#B895E6"],
  ["Peach Platinum", "خوخي بلاتيني", "#58382F", "#E5AB94", "#E9E8E6"],
  ["Saudi Royal", "سعودي ملكي", "#03261A", "#286A48", "#D9BD80"],
  ["Blue Mercury", "زئبق أزرق", "#091C3A", "#4C7EB7", "#C9D8EB"],
  ["Black Champagne", "شمبين أسود", "#090909", "#776344", "#E7D1AA"],
  ["Rose Obsidian", "سبج وردي", "#1C0B17", "#86516E", "#E0A8C3"],
  ["Arctic Crystal", "كريستال قطبي", "#496779", "#A7D4E4", "#F0FAFF"],
  ["Coffee Silk", "حرير القهوة", "#25160F", "#845F47", "#D7BDA4"],
  ["Amethyst Silver", "جمشت فضي", "#2A1940", "#8C6FB2", "#D3D5E3"],
  ["Emerald Noir", "زمرد ليلي", "#030B08", "#15543C", "#78BFA0"],
];
/* 11.0: +15 themes (105 -> 120). Burgundy Noir / Desert Pearl previously existed
   only as generated slots; those slots were renamed (Burgundy Velvet /
   Desert Moonstone) so all 120 names stay unique — see System Doctor. */
const NEW_THEMES_11: [string, string, string, string, string][] = [
  ["Burgundy Noir", "عنابي ليلي", "#160409", "#6E1F33", "#E8A9B8"],
  ["Mint Silk", "حرير نعناعي", "#07231B", "#3E9C7E", "#C9F5E4"],
  ["Peach Diamond", "ألماس خوخي", "#3A1E16", "#E8A184", "#FFE9DC"],
  ["Royal Navy", "كحلي ملكي", "#050E2E", "#1E3A8A", "#A9C2FF"],
  ["Black Pearl X", "لؤلؤ أسود X", "#0A0A10", "#3A3F52", "#D8DCEA"],
  ["Purple Titanium", "تيتانيوم بنفسجي", "#17102A", "#6D5AA8", "#CFC4F2"],
  ["Saudi Gold", "ذهبي سعودي", "#241A04", "#A8822A", "#F2DEA8"],
  ["Ice Crystal", "كريستال جليدي", "#2E4A5E", "#8FC6DE", "#EEFAFF"],
  ["Coffee Noir", "قهوة ليلية", "#140B06", "#5C3D28", "#D9BEA4"],
  ["Ruby Glass", "زجاج ياقوتي", "#2A050D", "#A4133C", "#FFB3C6"],
  ["Rose Platinum", "بلاتين وردي", "#2B1620", "#B76E8C", "#F6D9E4"],
  ["Ocean Silk", "حرير المحيط", "#04222E", "#14708C", "#A8E6F5"],
  ["Desert Pearl", "لؤلؤ الصحراء", "#2E2114", "#C2A06B", "#F7EBD2"],
  ["Emerald Royal", "زمرد ملكي", "#032117", "#12734F", "#9FE8C8"],
  ["Silver Obsidian", "سبج فضي", "#0C0D12", "#565D6E", "#E2E6F0"],
];
const THEMES: Theme[] = [
  ...THEME_NAMES.map((name, i): Theme => {
    if (name === "Sapphire") return { id: "theme-sapphire", name, ar: "ياقوتي", bg: "#080F32", primary: "#354CB6", light: "#91B2FF", accent: "#91B2FF", text: "#FFFFFF", family: "أزرق", group: "الأحجار الكريمة" };
    const hue = (228 + i * 47) % 360, sat = 42 + (i % 5) * 11;
    return { id: "theme-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, ar: THEME_AR[name] || name, bg: hsl(hue, Math.min(72, sat), 8 + (i % 3) * 2), primary: hsl(hue, sat, 38), light: hsl(hue, Math.min(95, sat + 28), 76), accent: hsl(hue + 32, Math.min(95, sat + 20), 68), text: "#FFFFFF", family: familyOfHue(hue), group: themeGroupOf(name) };
  }),
  ...NEW_THEMES_9.map(([name, ar, bg, primary, light]): Theme => ({
    id: "theme9-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, ar, bg, primary, light,
    accent: light, text: "#FFFFFF", family: name.includes("Mint") || name.includes("Emerald") || name.includes("Saudi") ? "أخضر" : name.includes("Blue") || name.includes("Arctic") ? "أزرق" : name.includes("Purple") || name.includes("Amethyst") ? "بنفسجي" : name.includes("Peach") || name.includes("Coffee") || name.includes("Champagne") ? "ذهبي" : "وردي",
    group: themeGroupOf(name), isNew: true,
  })),
  ...NEW_THEMES_11.map(([name, ar, bg, primary, light]): Theme => ({
    id: "theme11-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, ar, bg, primary, light,
    accent: light, text: "#FFFFFF",
    family: /Mint|Emerald/.test(name) ? "أخضر" : /Navy|Ocean|Ice/.test(name) ? "أزرق" : /Purple/.test(name) ? "بنفسجي" : /Gold|Desert|Peach/.test(name) ? "ذهبي" : /Coffee/.test(name) ? "بني" : /Silver|Pearl|Obsidian/.test(name) ? "فضي" : "وردي",
    group: themeGroupOf(name), isNew: true,
  })),
];
/* color utils for Color Studio / harmony / mix */
function hexToRgb(hex: string): [number, number, number] {
  const m = hex.replace("#", "");
  const v = m.length === 3 ? m.split("").map((c) => c + c).join("") : m.padEnd(6, "0").slice(0, 6);
  return [parseInt(v.slice(0, 2), 16) || 0, parseInt(v.slice(2, 4), 16) || 0, parseInt(v.slice(4, 6), 16) || 0];
}
const rgbToHex = (r: number, g: number, b: number) => "#" + [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("").toUpperCase();
function blendHex(a: string, b: string, k = .5) { const A = hexToRgb(a), B = hexToRgb(b); return rgbToHex(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k); }
function rotateHue(hex: string, deg: number): string {
  const [r, g, b] = hexToRgb(hex).map((x) => x / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0; if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = ((h * 60 + deg) % 360 + 360) % 360;
  const l = (mx + mn) / 2, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const seg: [number, number, number][] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]];
  const [rr, gg, bb] = seg[Math.floor(h / 60) % 6];
  return rgbToHex((rr + m) * 255, (gg + m) * 255, (bb + m) * 255);
}
const MATERIAL_GROUPS: [string, string[]][] = [
  ["شفافة", ["Pure Liquid Glass", "Clear Glass", "Invisible Glass", "Pure Water", "Crystal Glass", "Diamond Water"]],
  ["بلورية", ["Diamond Glass", "Crystal Ice", "Liquid Diamond", "Frozen Pearl", "Emerald Crystal", "Golden Crystal", "Royal Crystal", "Emerald Frost", "Pure Diamond", "Sapphire Ice"]],
  ["معدنية", ["Metallic Glass", "Titanium Glass", "Liquid Chrome", "Liquid Mercury", "Frozen Titanium", "Liquid Platinum"]],
  ["داكنة", ["Obsidian Glass", "Black Crystal", "Dark Prism", "Liquid Smoke", "Black Ice", "Crystal Noir"]],
  ["ملونة", ["Liquid Sapphire", "Liquid Ruby", "Liquid Jade", "Emerald Water", "Liquid Amber", "Ocean Liquid", "Velvet Glass", "Pearl Glass", "Liquid Rose", "Golden Water"]],
  ["ديناميكية", ["Holographic Glass", "Adaptive Glass", "Aurora Glass", "Prism Glass", "Royal Prism"]],
  ["هادئة", ["Frosted Glass", "Liquid Silk"]],
];
const materialGroupOf = (name: string) => MATERIAL_GROUPS.find(([, list]) => list.includes(name))?.[0] || "هادئة";

/* ---------- 32 glass materials, combinable with any theme ---------- */
type Material = { name: string; ar: string; blur: number; alpha: number; rim: number; sheen: number; tint: string; sat: number; chroma: number };
const M = (name: string, ar: string, blur: number, alpha: number, rim: number, sheen: number, tint: string, sat: number, chroma: number): Material => ({ name, ar, blur, alpha, rim, sheen, tint, sat, chroma });
const MATERIALS: Material[] = [
  M("Pure Liquid Glass", "زجاج سائل نقي", .55, .55, 1, 1, "#ffffff", 1.15, 1),
  M("Crystal Glass", "كريستال", .8, .7, 1.25, 1.25, "#dff3ff", 1.2, 1.3),
  M("Clear Glass", "شفاف", .25, .35, .9, .8, "#ffffff", 1.05, .7),
  M("Frosted Glass", "مصنفر", 1.6, 1.3, .6, .5, "#e8eef7", .95, .4),
  M("Diamond Glass", "ألماسي", .7, .6, 1.5, 1.6, "#e6fbff", 1.3, 1.8),
  M("Metallic Glass", "معدني", .9, 1.1, 1.1, .9, "#c9ced6", .7, .5),
  M("Prism Glass", "موشوري", .65, .6, 1.3, 1.4, "#ffd9f2", 1.45, 2.2),
  M("Obsidian Glass", "سبجي", .8, 1.5, .8, .6, "#0a0a0f", .9, .6),
  M("Titanium Glass", "تيتانيوم", 1, 1.15, 1, .7, "#9aa3ad", .8, .5),
  M("Pearl Glass", "لؤلؤي", 1.1, 1, .9, 1.3, "#ffeef5", 1.05, 1.1),
  M("Holographic Glass", "هولوغرافي", .6, .55, 1.4, 1.7, "#b8fff1", 1.6, 2.6),
  M("Adaptive Glass", "متكيّف", 1, .85, 1, 1, "#91B2FF", 1.1, 1),
  M("Invisible Glass", "غير مرئي", .12, .18, .7, .5, "#ffffff", 1.02, .4),
  M("Liquid Chrome", "كروم سائل", .7, 1.25, 1.4, 1.5, "#d7dee8", .55, .8),
  M("Aurora Glass", "شفق قطبي", .65, .6, 1.2, 1.5, "#a7f3d0", 1.5, 2.4),
  M("Ocean Liquid", "محيط سائل", .6, .65, 1.1, 1.2, "#67e8f9", 1.35, 1.4),
  M("Emerald Crystal", "كريستال زمردي", .75, .7, 1.3, 1.3, "#6ee7b7", 1.3, 1.5),
  M("Liquid Diamond", "ألماس سائل", .6, .5, 1.6, 1.8, "#e0f7ff", 1.35, 2),
  M("Black Crystal", "كريستال أسود", .85, 1.45, 1, .8, "#111118", .85, .7),
  M("Liquid Sapphire", "ياقوت سائل", .6, .7, 1.25, 1.35, "#91B2FF", 1.4, 1.6),
  M("Golden Crystal", "كريستال ذهبي", .7, .75, 1.3, 1.4, "#fcd34d", 1.25, 1.4),
  M("Liquid Ruby", "ياقوت أحمر سائل", .65, .75, 1.25, 1.3, "#fda4af", 1.35, 1.5),
  M("Frozen Pearl", "لؤلؤ مجمّد", 1.3, 1.1, .85, 1.1, "#e0f2fe", 1, .9),
  M("Royal Prism", "موشور ملكي", .6, .6, 1.4, 1.6, "#c4b5fd", 1.55, 2.5),
  M("Liquid Jade", "يشم سائل", .7, .8, 1.1, 1.1, "#5eead4", 1.25, 1.2),
  M("Velvet Glass", "زجاج مخملي", 1.2, 1.2, .7, .6, "#f9a8d4", .95, .6),
  M("Pure Water", "ماء نقي", .35, .4, 1, 1.1, "#bae6fd", 1.1, .8),
  M("Liquid Mercury", "زئبق سائل", .8, 1.3, 1.35, 1.45, "#cbd5e1", .6, .7),
  M("Dark Prism", "موشور داكن", .75, 1.2, 1.2, 1, "#312e81", 1.2, 1.8),
  M("Crystal Ice", "جليد كريستالي", 1, .85, 1.15, 1.2, "#e0f7ff", 1.05, 1.1),
  M("Liquid Amber", "كهرمان سائل", .7, .8, 1.15, 1.2, "#fbbf24", 1.3, 1.3),
  M("Emerald Water", "ماء زمردي", .5, .6, 1.05, 1.15, "#34d399", 1.35, 1.3),
  M("Liquid Smoke", "دخان سائل", 1.35, 1.05, .65, .55, "#6b7280", .72, .5),
  M("Royal Crystal", "كريستال ملكي", .72, .62, 1.45, 1.5, "#dbeafe", 1.18, 1.6),
  M("Black Ice", "جليد أسود", .9, 1.35, 1.2, .9, "#111827", .82, .9),
  M("Liquid Silk", "حرير سائل", 1.15, .9, .8, 1.05, "#f5f0e8", .98, .7),
  M("Diamond Water", "ماء ألماسي", .32, .38, 1.5, 1.65, "#e0f7ff", 1.22, 1.7),
  M("Emerald Frost", "صقيع زمردي", 1.25, .95, .95, 1.1, "#a7f3d0", 1.08, 1),
  /* 11.0: +6 materials (38 -> 44) */
  M("Liquid Platinum", "بلاتين سائل", .72, 1.05, 1.35, 1.35, "#e5e8f0", .62, .8),
  M("Crystal Noir", "كريستال ليلي", .8, 1.3, 1.35, 1.05, "#1a1a26", .85, 1.1),
  M("Liquid Rose", "ورد سائل", .58, .62, 1.2, 1.3, "#fda4c8", 1.28, 1.3),
  M("Sapphire Ice", "جليد ياقوتي", .95, .8, 1.3, 1.25, "#a9c8ff", 1.12, 1.2),
  M("Golden Water", "ماء ذهبي", .45, .55, 1.25, 1.45, "#fcd34d", 1.22, 1.2),
  M("Pure Diamond", "ألماس نقي", .38, .42, 1.65, 1.85, "#f2fbff", 1.18, 1.9),
];
type GlassCfg = { transparency: number; density: number; thickness: number; refraction: number; reflect: number; blur: number; rim: number; bgSat: number; radius: number; speed: number; touch: number; chromatic: number; ambient: number; depth: number; elasticity: number };
/* 9.0 defaults: clearer glass, stronger rim/chroma */
const DEF_GLASS: GlassCfg = { transparency: 62, density: 70, thickness: 12, refraction: 16, reflect: 43, blur: 45, rim: 68, bgSat: 115, radius: 24, speed: 100, touch: 60, chromatic: 100, ambient: 50, depth: 100, elasticity: 100 };
type NavCfg = { width: number; height: number; icon: number; labels: boolean; bubbleSpeed: number; hideInViewer: boolean; blur: number; radius: number };
const DEF_NAV: NavCfg = { width: 100, height: 92, icon: 20, labels: true, bubbleSpeed: 100, hideInViewer: true, blur: 100, radius: 999 };
const LAYOUT_ENGINES = ["Luxury", "Editorial", "Cinema", "Minimal", "Museum"];
const TYPO_ENGINES: [string, string][] = [
  ["Modern Arabic", "'IBM Plex Sans Arabic',system-ui,sans-serif"],
  ["Geometric Arabic", "'Segoe UI','IBM Plex Sans Arabic',sans-serif"],
  ["Soft Arabic", "Tahoma,'IBM Plex Sans Arabic',sans-serif"],
  ["Luxury Arabic", "'Amiri','IBM Plex Sans Arabic',serif"],
  ["Minimal", "system-ui,-apple-system,sans-serif"],
  ["System", "system-ui,sans-serif"],
];
const MOTION_ENGINES: [string, string, number][] = [
  ["Fluid", "cubic-bezier(.22,1.45,.36,1)", 1], ["Liquid", "cubic-bezier(.34,1.8,.4,1)", .9],
  ["Soft", "cubic-bezier(.25,.8,.35,1)", .85], ["Luxury", "cubic-bezier(.16,1,.3,1)", .75],
  ["Cinematic", "cubic-bezier(.65,0,.25,1)", .7], ["Elastic", "cubic-bezier(.2,2.1,.35,1)", 1.05],
  ["Minimal", "ease-out", 1.3], ["Instant", "linear", 3],
];
const PRESETS: Record<string, { b: number; c: number; s: number; sepia: number; hue: number; gray: number; vig: number; grain: number }> = {
  "Hollywood": { b: 102, c: 118, s: 112, sepia: 12, hue: -6, gray: 0, vig: 35, grain: 8 },
  "Golden Hour": { b: 108, c: 106, s: 128, sepia: 38, hue: -10, gray: 0, vig: 22, grain: 5 },
  "Desert Cinema": { b: 104, c: 112, s: 118, sepia: 45, hue: -14, gray: 0, vig: 30, grain: 14 },
  "Saudi Desert": { b: 106, c: 110, s: 124, sepia: 34, hue: -12, gray: 0, vig: 26, grain: 10 },
  "Night Film": { b: 88, c: 122, s: 96, sepia: 0, hue: 14, gray: 0, vig: 55, grain: 18 },
  "B&W": { b: 102, c: 120, s: 100, sepia: 0, hue: 0, gray: 100, vig: 40, grain: 16 },
  "Vintage": { b: 106, c: 92, s: 78, sepia: 52, hue: -8, gray: 0, vig: 45, grain: 28 },
  "Luxury": { b: 100, c: 116, s: 108, sepia: 20, hue: -4, gray: 0, vig: 48, grain: 4 },
};
type Adj = { brightness: number; exposure: number; contrast: number; saturation: number; temperature: number; clarity: number; dehaze: number; shadows: number; highlights: number; blacks: number; whites: number; hslHue: number; vignette: number; grain: number };
const DEF_ADJ: Adj = { brightness: 100, exposure: 0, contrast: 100, saturation: 100, temperature: 0, clarity: 0, dehaze: 0, shadows: 0, highlights: 0, blacks: 0, whites: 0, hslHue: 0, vignette: 0, grain: 0 };
const norm = (s: string) => s.replace(/[ً-ٰٟ]/g, "").replace(/ة/g, "ه").replace(/إ|أ|آ/g, "ا").replace(/ى/g, "ي").trim().toLowerCase();
const toEnDigits = (s: string) => s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
const monthKey = (date: string) => { const p = toEnDigits(date).split("/"); return `${p[0]}/${p[1]}`; };
function filterOf(adj: Adj, preset?: string, strength = 100) {
  const p = preset ? PRESETS[preset] : null; const k = strength / 100;
  const mix = (base: number, target: number) => base + (target - base) * k;
  const b = adj.brightness + adj.exposure * 0.7 + (p ? mix(100, p.b) - 100 : 0) + adj.shadows * 0.12 + adj.highlights * 0.08 + adj.whites * 0.1 + adj.blacks * 0.06;
  const c = adj.contrast + (p ? mix(100, p.c) - 100 : 0) + adj.clarity * 0.25 + adj.dehaze * 0.3 - adj.blacks * 0.12 + adj.whites * 0.06;
  const s = adj.saturation + (p ? mix(100, p.s) - 100 : 0) + adj.dehaze * 0.25;
  const sepia = Math.max(0, adj.temperature) + (p ? p.sepia * k : 0);
  const hue = (adj.temperature < 0 ? adj.temperature * 0.4 : 0) + adj.hslHue + (p ? p.hue * k : 0);
  const gray = p ? p.gray * k : 0;
  return `brightness(${b}%) contrast(${c}%) saturate(${s}%) sepia(${Math.min(100, sepia)}%) hue-rotate(${hue}deg) grayscale(${gray}%)`;
}
const vigOf = (adj: Adj, preset?: string, strength = 100) => Math.min(90, adj.vignette + (preset ? PRESETS[preset].vig * strength / 100 : 0));
const grainOf = (adj: Adj, preset?: string, strength = 100) => Math.min(80, adj.grain + (preset ? PRESETS[preset].grain * strength / 100 : 0));

type Tab = "photos" | "albums" | "studio" | "memories" | "account";
const TABS: { id: Tab; icon: any }[] = [
  { id: "photos", icon: ImageIcon }, { id: "albums", icon: LayoutGrid },
  { id: "studio", icon: Wand2 }, { id: "memories", icon: Sparkles },
  { id: "account", icon: User },
];
type WelcomeCfg = { name: string; phrase: string; hue: number; anim: boolean };
const DEF_WELCOME: WelcomeCfg = { name: "", phrase: "لكل لحظة رونقها", hue: 228, anim: true };
const PERF_MODES = ["Ultra", "Balanced", "Lite", "Battery Saver"];
const USAGE_MODES: { id: string; accent: string }[] = [
  { id: "Luxury", accent: "#91B2FF" }, { id: "Professional", accent: "#FFD97A" },
  { id: "AI", accent: "#6FE3E0" }, { id: "Privacy", accent: "#7FE3BE" }, { id: "Gallery", accent: "#FFB7C2" },
];

/* ---------- 9.1 settings organization: groups & rows (each row = own page) ---------- */
type SettingsRow = { id: string; title: string; icon: any; tint: string };
const SETTINGS_GROUPS: { title: string; rows: SettingsRow[] }[] = [
  { title: "التخصيص", rows: [
    { id: "themes", title: "القوالب والألوان", icon: Palette, tint: "#354CB6" },
    { id: "materials", title: "خامات الزجاج", icon: Droplets, tint: "#2E7FA8" },
    { id: "colorlab", title: "مختبر الألوان", icon: Aperture, tint: "#8C5BB5" },
    { id: "design", title: "تصميم الواجهات", icon: LayoutDashboard, tint: "#3E6AE1" },
    { id: "nav", title: "تخصيص شريط التنقل", icon: LayoutGrid, tint: "#2F8F83" },
    { id: "fonts", title: "الخطوط والأيقونات", icon: Type, tint: "#5B6ABF" },
    { id: "motion", title: "الحركة والأنيميشن", icon: Waves, tint: "#7A5FB0" },
    { id: "welcome", title: "الشاشة الترحيبية", icon: Sparkles, tint: "#B07A3E" },
    { id: "appearance", title: "الوضع الفاتح والداكن", icon: Sun, tint: "#8A7A3A" },
  ]},
  { title: "الصور والمكتبة", rows: [
    { id: "people", title: "الأشخاص والوجوه", icon: Users, tint: "#3E6AE1" },
    { id: "pets", title: "الحيوانات", icon: PawPrint, tint: "#A86A3E" },
    { id: "places", title: "الأماكن", icon: MapPin, tint: "#2F8F6E" },
    { id: "albumsorg", title: "تنظيم الألبومات", icon: LayoutGrid, tint: "#4A7AB5" },
    { id: "autoclassify", title: "التصنيف التلقائي", icon: Layers2, tint: "#6A5FB0" },
    { id: "sources", title: "مصادر الصور", icon: Inbox, tint: "#3E8FA8" },
    { id: "photoview", title: "عرض الصور", icon: ImageIcon, tint: "#354CB6" },
    { id: "videoview", title: "عرض الفيديوهات", icon: Video, tint: "#8C4A6E" },
    { id: "memories", title: "الذكريات", icon: Clapperboard, tint: "#B05F7A" },
    { id: "favorites", title: "المفضلة", icon: FolderHeart, tint: "#B54A62" },
    { id: "storage", title: "إدارة التخزين", icon: HardDrive, tint: "#5A6E8C" },
    { id: "duplicates", title: "الملفات المكررة", icon: GitMerge, tint: "#7A6A3E" },
    { id: "trash", title: "سلة المحذوفات", icon: Trash2, tint: "#8C4A4A" },
  ]},
  { title: "الذكاء الاصطناعي", rows: [
    { id: "assistant", title: "المساعد الذكي", icon: Sparkles, tint: "#3E8FA8" },
    { id: "models", title: "نماذج الذكاء الاصطناعي", icon: Cpu, tint: "#5B6ABF" },
    { id: "facegroup", title: "تجميع الوجوه", icon: ScanFace, tint: "#4A7AB5" },
    { id: "smartsearch", title: "البحث الذكي", icon: Search, tint: "#2F8F83" },
    { id: "photoanalysis", title: "تحليل الصور", icon: ImageIcon, tint: "#6A5FB0" },
    { id: "videoanalysis", title: "تحليل الفيديوهات", icon: Film, tint: "#8C4A6E" },
    { id: "enhance", title: "تحسين الجودة", icon: Wand2, tint: "#B07A3E" },
    { id: "generate", title: "التوليد والتعديل", icon: Brain, tint: "#7A5FB0" },
    { id: "localmodels", title: "إدارة النماذج المحلية", icon: Database, tint: "#5A6E8C" },
    { id: "indexing", title: "إعدادات الفهرسة", icon: Layers, tint: "#3E6AE1" },
  ]},
  { title: "الخصوصية والأمان", rows: [
    { id: "fingerprint", title: "البصمة", icon: Fingerprint, tint: "#2F8F6E" },
    { id: "applock", title: "قفل التطبيق", icon: Lock, tint: "#354CB6" },
    { id: "vault", title: "الخزنة الخاصة", icon: Shield, tint: "#4A5FA8" },
    { id: "lockedalbums", title: "الألبومات المقفلة", icon: FolderHeart, tint: "#6A5FB0" },
    { id: "permissions", title: "الصلاحيات", icon: ShieldCheck, tint: "#2E7FA8" },
    { id: "backup", title: "النسخ الاحتياطي", icon: ArchiveRestore, tint: "#3E8F7A" },
    { id: "devices", title: "الأجهزة المتصلة", icon: Smartphone, tint: "#5A6E8C" },
    { id: "guest", title: "وضع الضيف", icon: User, tint: "#7A6A8C" },
    { id: "aiprivacy", title: "خصوصية الذكاء الاصطناعي", icon: EyeOff, tint: "#8C4A62" },
    { id: "facedata", title: "إدارة بيانات الوجوه", icon: ScanFace, tint: "#4A7AB5" },
  ]},
  { title: "عام", rows: [
    { id: "language", title: "اللغة", icon: Globe, tint: "#3E6AE1" },
    { id: "notifications", title: "الإشعارات", icon: Bell, tint: "#B54A4A" },
    { id: "performance", title: "الأداء", icon: Gauge, tint: "#2F8F83" },
    { id: "battery", title: "البطارية", icon: BatteryCharging, tint: "#3E8F4A" },
    { id: "accessibility", title: "إمكانية الوصول", icon: Accessibility, tint: "#2E7FA8" },
    { id: "updates", title: "التحديثات", icon: RefreshCcw, tint: "#5B6ABF" },
    { id: "about", title: "حول التطبيق", icon: Info, tint: "#5A6E8C" },
    { id: "reset", title: "استعادة الإعدادات الافتراضية", icon: RotateCw, tint: "#8C4A4A" },
  ]},
];
const settingsTitleOf = (id: string) =>
  SETTINGS_GROUPS.flatMap((g) => g.rows).find((r) => r.id === id)?.title || "حسابي";

/* ---------- 9.1 theme colour families, by the theme's actual primary colour ---------- */
const THEME_FAMILIES = ["الأسود", "الأزرق", "البنفسجي", "البرقندي", "الأخضر", "النعناعي", "الخوخي", "الوردي", "الأحمر", "الذهبي", "الفضي", "البني", "الأبيض", "المتدرج", "الديناميكي"];
const THEME_COLLECTIONS = ["الملكية", "السعودية", "المعدنية", "السينمائية", "الموسمية"];
function colorHsl(v: string): [number, number, number] {
  const hslM = v.match(/hsl\(\s*([\d.]+)[\s,]+([\d.]+)%[\s,]+([\d.]+)%/);
  if (hslM) return [+hslM[1], +hslM[2] / 100, +hslM[3] / 100];
  const [r, g, b] = hexToRgb(v.startsWith("#") ? v : "#354CB6").map((x) => x / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = ((h * 60) % 360 + 360) % 360;
  const l = (mx + mn) / 2;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  return [h, s, l];
}
function themeFamily91(th: Theme): string {
  const name = th.name;
  const [h, s, l] = colorHsl(th.primary);
  if (/Prism|Aurora|Holographic/.test(name)) return "المتدرج";
  if (/Dynamic|Neon|Electric|Galaxy/.test(name)) return "الديناميكي";
  if (/Burgundy|Ruby|Cherry|Wine/.test(name)) return "البرقندي";
  if (/Mint/.test(name)) return "النعناعي";
  if (/Peach/.test(name)) return "الخوخي";
  if (/Pink|Rose/.test(name)) return "الوردي";
  if (/Emerald|Jade|Forest/.test(name)) return "الأخضر";
  if (/Sapphire|Blue|Ocean/.test(name)) return "الأزرق";
  if (/Purple|Amethyst|Lavender|Violet/.test(name)) return "البنفسجي";
  if (/Gold|Amber|Champagne/.test(name)) return "الذهبي";
  if (/Chocolate|Coffee|Copper|Bronze/.test(name)) return "البني";
  if (/Black|AMOLED|Obsidian|Noir|Eclipse/.test(name) && l < 0.5) return "الأسود";
  if (/White|Arctic|Pearl|Ice|Frozen|Moonstone|Moonlight/.test(name) && l > 0.3) return "الأبيض";
  if (/Silver|Platinum|Titanium|Chrome|Mercury/.test(name)) return "الفضي";
  if (s < 0.12) return l < 0.25 ? "الأسود" : l > 0.8 ? "الأبيض" : "الفضي";
  if (h >= 335 || h < 8) return l < 0.35 ? "البرقندي" : s > 0.5 ? "الأحمر" : "الوردي";
  if (h < 38) return l < 0.3 ? "البني" : "الخوخي";
  if (h < 70) return "الذهبي";
  if (h < 95) return "الأخضر";
  if (h < 175) return l > 0.45 ? "النعناعي" : "الأخضر";
  if (h < 200) return l > 0.45 ? "النعناعي" : "الأزرق";
  if (h < 255) return "الأزرق";
  if (h < 300) return "البنفسجي";
  return l < 0.3 ? "البرقندي" : "الوردي";
}
const FAMILY_SWATCH: Record<string, string> = {
  "الأسود": "linear-gradient(135deg,#3a3a42,#050507)", "الأزرق": "linear-gradient(135deg,#91B2FF,#354CB6 60%,#080F32)",
  "البنفسجي": "linear-gradient(135deg,#C4A1FF,#6A3FB5 60%,#1E0F3A)", "البرقندي": "linear-gradient(135deg,#C45A72,#6E1F33 60%,#210911)",
  "الأخضر": "linear-gradient(135deg,#7FE3BE,#286A48 60%,#03261A)", "النعناعي": "linear-gradient(135deg,#D9FFF2,#64BDA0 60%,#1E5C48)",
  "الخوخي": "linear-gradient(135deg,#FFE3D3,#E5AB94 60%,#8C5A48)", "الوردي": "linear-gradient(135deg,#FFD3E0,#E56B9A 60%,#6E2447)",
  "الأحمر": "linear-gradient(135deg,#FF9A8A,#D92B2B 60%,#5C0E0E)",
  "الذهبي": "linear-gradient(135deg,#FFE9B0,#D9BD80 55%,#7A5F24)", "الفضي": "linear-gradient(135deg,#F2F4F8,#A5A9B6 60%,#4A4E58)",
  "البني": "linear-gradient(135deg,#D7BDA4,#845F47 60%,#25160F)", "الأبيض": "linear-gradient(135deg,#FFFFFF,#DCE9F5 60%,#A7C4DE)",
  "المتدرج": "linear-gradient(120deg,#FF9DB4,#FFD97A,#6FE3C1,#91B2FF,#C4A1FF)", "الديناميكي": "conic-gradient(from 200deg,#6FE3E0,#354CB6,#C4A1FF,#FF9DB4,#6FE3E0)",
};

/* ---------- 10.0 LIQUID EXPERIENCE ---------- */
const DEF_V10: any = {
  pinnedSettings: [], designs: [], designHistory: [], iconStyle: "rounded",
  surfaceGlass: { nav: "", buttons: "", menus: "", search: "", viewer: "" },
  homeOrder: ["dock", "spaces", "pinned", "resume"], homeHidden: [],
  pinnedAlbums: ["السفر", "المفضلة"], recentTools: [], lastAction: null,
  spaces: [
    { id: "personal", name: "المساحة الشخصية", theme: "Sapphire", material: "Pure Liquid Glass", pinned: ["المفضلة"], favOnly: false, locked: false },
    { id: "work", name: "مساحة العمل", theme: "Black Titanium", material: "Titanium Glass", pinned: ["لقطات الشاشة"], favOnly: false, locked: false },
    { id: "travel", name: "مساحة السفر", theme: "Saudi Royal", material: "Diamond Water", pinned: ["السفر"], favOnly: false, locked: false },
    { id: "family", name: "مساحة العائلة", theme: "Rose Velvet", material: "Liquid Silk", pinned: ["المفضلة"], favOnly: true, locked: false },
    { id: "projects", name: "مساحة المشاريع", theme: "Purple Crystal", material: "Royal Crystal", pinned: ["الكاميرا"], favOnly: false, locked: false },
  ],
  activeSpace: "personal", recipes: [], mode10: "Luxury", modeSettings: {},
  quickOrder: ["assistant", "searchx", "studio", "themes", "spaces", "modes", "settings"],
  quickHidden: [], pinnedTools: ["searchx", "studio"],
  viewerCfg: { cinema: false, swipe: 55, toolPos: "bottom", compareZoom: 1 },
  guardian10: { guest: false, emergency: false, shareNoLocation: true, originalProtection: true },
  opLog: [], exports: [], lastAssistant: null, lastSession: null,
};
/* ---------- 11.0 LIQUID EVOLUTION state (persisted in settings record) ---------- */
const DEF_V11: any = {
  safeMode: false, errors: [], settingsFavs: [], stackKeeper: {},
  reviewSkipped: [], reviewConfirmed: [], layers: [], keyframes: [],
  trackMarkers: [], reframe: "9:16", audio: { noise: 40, gain: 0, voice: 60 },
  passport: { size: "35×45", bg: "#FFFFFF", zoom: 100, y: 50 },
  raw: { exposure: 0, contrast: 100, highlights: 0, shadows: 0, temperature: 0, tint: 0, clarity: 0, dehaze: 0, vibrance: 100 },
  eraser: { brush: 42, mode: "blur" }, hdr: { opacity: 55, blend: "screen" },
  focus: { opacity: 60, split: 50 }, doctorLast: null, deepRecent: [],
};
/* 12.0 account reorganized: 16 sections, each row its own page */
const ACCOUNT_SECTIONS: { id: string; title: string; icon: any; tint: string; rows: string[] }[] = [
  { id: "design", title: "مركز التصميم", icon: Palette, tint: "#354CB6", rows: ["themes", "materials", "colorlab", "v10:glasslab", "design", "nav", "fonts", "v10:icons", "motion", "welcome", "appearance", "v10:designs", "v10:designhistory"] },
  { id: "albumdesign", title: "تصميم الألبومات", icon: LayoutGrid, tint: "#6A5FB0", rows: ["v12:hub", "v12:designs", "v12:designer", "v12:cover", "v12:smart", "v12:fusion", "albumsorg", "autoclassify"] },
  { id: "people", title: "الأشخاص والوجوه", icon: Users, tint: "#3E6AE1", rows: ["v12:people", "people", "v12:pets", "pets", "v10:unnamed", "places", "facegroup", "facedata"] },
  { id: "photovideo", title: "الصور والفيديو", icon: ImageIcon, tint: "#2E7FA8", rows: ["photoview", "videoview", "v10:viewerpro", "memories", "favorites", "sources", "v12:selection"] },
  { id: "ai", title: "الذكاء الاصطناعي", icon: Sparkles, tint: "#2F8F83", rows: ["assistant", "v12:visual", "v10:aistudio", "models", "smartsearch", "photoanalysis", "videoanalysis", "enhance", "generate", "localmodels", "indexing", "v10:oplog"] },
  { id: "studio", title: "الاستديو والتعديل", icon: Wand2, tint: "#B07A3E", rows: ["v10:aistudio", "v10:recipes", "v11:raw", "v11:layers", "v11:eraser", "v11:hdr", "v11:focus", "v11:video", "v11:passport", "enhance", "generate"] },
  { id: "organize", title: "تنظيم المكتبة", icon: Layers2, tint: "#4A7AB5", rows: ["v12:organize", "v10:spaces", "v10:home", "albumsorg", "autoclassify", "v11:stacks", "v11:bestshot", "v11:documents", "v11:blurry", "v11:timeline", "v10:quickactions"] },
  { id: "privacy", title: "الخصوصية والأمان", icon: Shield, tint: "#4A5FA8", rows: ["v10:guardian", "fingerprint", "applock", "vault", "lockedalbums", "permissions", "guest", "aiprivacy", "facedata"] },
  { id: "storage", title: "التخزين", icon: HardDrive, tint: "#5A6E8C", rows: ["v10:storageintel", "storage", "duplicates", "trash"] },
  { id: "backup", title: "النسخ الاحتياطي", icon: ArchiveRestore, tint: "#3E8F7A", rows: ["backup", "v11:recovery"] },
  { id: "devices", title: "الأجهزة المتصلة", icon: Smartphone, tint: "#3E8FA8", rows: ["devices", "v10:continuity", "v10:tablet"] },
  { id: "notifications", title: "الإشعارات", icon: Bell, tint: "#B54A4A", rows: ["notifications"] },
  { id: "performance", title: "الأداء", icon: Gauge, tint: "#2F8F83", rows: ["performance", "battery", "v10:modes"] },
  { id: "language", title: "اللغة", icon: Globe, tint: "#3E6AE1", rows: ["language", "accessibility"] },
  { id: "maintenance", title: "مركز الصيانة", icon: Stethoscope, tint: "#8C4A4A", rows: ["v12:doctor", "v11:doctor", "v11:safemode", "v11:recovery", "v11:errors", "updates", "reset"] },
  { id: "about", title: "حول التطبيق", icon: Info, tint: "#8A7A3A", rows: ["v12:about", "about", "v10:about10"] },
];
const ACCOUNT_SECTIONS_LEGACY: { id: string; title: string; icon: any; tint: string; rows: string[] }[] = [
  { id: "v11", title: "رَوْنَق 11.0 — Liquid Evolution", icon: Sparkles, tint: "#354CB6", rows: ["v11:deepsearch", "v11:stacks", "v11:bestshot", "v11:peoplepets", "v11:faces", "v11:occasions", "v11:photomap", "v11:documents", "v11:blurry", "v11:timeline", "v11:raw", "v11:layers", "v11:eraser", "v11:hdr", "v11:focus", "v11:video", "v11:passport", "v11:doctor", "v11:safemode", "v11:recovery", "v11:errors"] },
  { id: "design", title: "مركز التصميم", icon: Palette, tint: "#354CB6", rows: ["themes", "materials", "colorlab", "v10:glasslab", "design", "nav", "fonts", "v10:icons", "motion", "welcome", "appearance", "v10:designs", "v10:designhistory"] },
  { id: "library", title: "الصور والمكتبة", icon: ImageIcon, tint: "#2E7FA8", rows: ["v10:spaces", "v10:home", "albumsorg", "autoclassify", "sources", "photoview", "videoview", "memories", "favorites", "v10:viewerpro", "v10:quickactions"] },
  { id: "people", title: "الأشخاص والوجوه", icon: Users, tint: "#3E6AE1", rows: ["people", "pets", "v10:unnamed", "places", "facegroup", "facedata"] },
  { id: "ai", title: "الذكاء الاصطناعي", icon: Sparkles, tint: "#2F8F83", rows: ["assistant", "v10:aistudio", "models", "smartsearch", "photoanalysis", "videoanalysis", "enhance", "generate", "localmodels", "indexing", "v10:oplog"] },
  { id: "studio", title: "الاستديو والتعديل", icon: Wand2, tint: "#B07A3E", rows: ["v10:aistudio", "v10:recipes", "enhance", "generate", "v10:quickactions"] },
  { id: "privacy", title: "الخصوصية والأمان", icon: Shield, tint: "#4A5FA8", rows: ["v10:guardian", "fingerprint", "applock", "vault", "lockedalbums", "permissions", "guest", "aiprivacy", "facedata"] },
  { id: "storage", title: "التخزين والنسخ الاحتياطي", icon: HardDrive, tint: "#5A6E8C", rows: ["v10:storageintel", "storage", "duplicates", "trash", "backup"] },
  { id: "devices", title: "الأجهزة المتصلة", icon: Smartphone, tint: "#3E8FA8", rows: ["devices", "v10:continuity", "v10:tablet"] },
  { id: "general", title: "الإعدادات العامة", icon: SlidersHorizontal, tint: "#5B6ABF", rows: ["v10:modes", "language", "notifications", "performance", "battery", "accessibility", "updates", "reset"] },
  { id: "about", title: "حول رَوْنَق", icon: Info, tint: "#8A7A3A", rows: ["about", "v10:about10"] },
];
const V10_TITLES: Record<string, string> = {
  "v10:glasslab": "مختبر الزجاج", "v10:icons": "الأيقونات", "v10:designs": "تصاميمي المحفوظة",
  "v10:designhistory": "سجل التصاميم", "v10:spaces": "المساحات الذكية Smart Spaces", "v10:home": "الصفحة الرئيسية الذكية",
  "v10:viewerpro": "عارض الصور Pro", "v10:quickactions": "الإجراءات السريعة Quick Actions", "v10:unnamed": "وجوه غير مسماة",
  "v10:aistudio": "AI Studio — أدوات بقواعد محلية", "v10:recipes": "وصفات التعديل Edit Recipes", "v10:oplog": "سجل عمليات المساعد",
  "v10:guardian": "Guardian 10.0", "v10:storageintel": "ذكاء التخزين Storage Intelligence", "v10:continuity": "استمرارية الأجهزة",
  "v10:tablet": "تجربة التابلت", "v10:modes": "أوضاع الاستخدام", "v10:about10": "رَوْنَق 10.0 — حدود المعاينة",
  "v11:deepsearch": "البحث العميق Deep Search", "v11:stacks": "تجميع المتشابهة Smart Stack",
  "v11:bestshot": "أفضل اللقطات Best Shot", "v11:peoplepets": "ألبومات الأشخاص والحيوانات",
  "v11:faces": "مراجعة الوجوه غير المؤكدة", "v11:occasions": "المناسبات التلقائية",
  "v11:photomap": "خريطة الصور Photo Map", "v11:documents": "المستندات والفواتير",
  "v11:blurry": "المهزوزة وضعيفة الجودة", "v11:timeline": "الخط الزمني للذكريات",
  "v11:raw": "محرر RAW", "v11:layers": "طبقات التعديل", "v11:eraser": "الممحاة الذكية",
  "v11:hdr": "HDR Merge", "v11:focus": "Focus Stacking", "v11:video": "أدوات الفيديو",
  "v11:passport": "Photo Passport", "v11:doctor": "System Doctor — فحص النظام",
  "v11:safemode": "الوضع الآمن Safe Mode", "v11:recovery": "استعادة الإعدادات Settings Recovery",
  "v11:errors": "مركز الأخطاء Error Center",
  "v12:hub": "Album Infinity — مركز الألبومات", "v12:designs": "تصاميم الألبومات الـ30",
  "v12:designer": "Album Designer — مصمم الألبومات", "v12:cover": "Cover Studio — استديو الأغلفة",
  "v12:smart": "Smart Album — ألبومات ذكية بقواعد", "v12:fusion": "Album Fusion — دمج الألبومات",
  "v12:visual": "Visual Intelligence — الذكاء البصري", "v12:people": "People Universe — عالم الأشخاص",
  "v12:pets": "Pet Universe — عالم الحيوانات", "v12:organize": "Smart Organization — التنظيم الذكي",
  "v12:selection": "Smart Selection — التحديد الذكي", "v12:doctor": "مركز الصيانة — System Doctor 12",
  "v12:about": "رَوْنَق 12.0 — Album Infinity وحدود المعاينة",
};
const rowTitle10 = (id: string) => V10_TITLES[id] || settingsTitleOf(id);
/* ---------- 12.0 ALBUM INFINITY state (persisted in settings record) ---------- */
const DEF_V12: any = {
  albumDesign: {}, globalDesign: "liquid-cards", designer: {}, savedDesigns: [], designFavs: [],
  covers: {}, journals: {}, subAlbums: {}, smartAlbums: [], fusions: [], pinned12: [], archived12: [],
  renamed: {}, sort12: {}, manual: {}, rules: [], assistantLog: [], widgetKey: "", shortcutKey: "",
  livingPaused: false, compareDesigns: [],
};
const DEF_DESIGNER: any = { columns: 3, gap: 8, radius: 18, size: 100, glassThick: 12, glassAlpha: 55, reflect: 43, accent: "#91B2FF", titlePos: "bottom", countPos: "bottom", showDate: true, openAnim: "rise" };
const rowIcon10 = (id: string) => SETTINGS_GROUPS.flatMap((g) => g.rows).find((r) => r.id === id)?.icon || Sparkles;
const rowTint10 = (id: string) => SETTINGS_GROUPS.flatMap((g) => g.rows).find((r) => r.id === id)?.tint || "#354CB6";

export default function App() {
  const [phase, setPhase] = useState<"splash" | "welcome" | "main">("splash");
  const [welcomeStep, setWelcomeStep] = useState(0);
  const [tab, setTabState] = useState<Tab>("photos");
  const [lang, setLang] = useState<Lang>("ar");
  const [theme, setTheme] = useState<Theme>(THEMES[0]);
  const [material, setMaterial] = useState<Material>(MATERIALS[0]);
  const [glass, setGlass] = useState<GlassCfg>(DEF_GLASS);
  const [lightMode, setLightMode] = useState(false);
  const [welcomeCfg, setWelcomeCfg] = useState<WelcomeCfg>(DEF_WELCOME);
  const [perf, setPerf] = useState("Balanced");
  const [usage, setUsage] = useState("Luxury");
  const [navSize, setNavSize] = useState(100);
  const [navAlpha, setNavAlpha] = useState(100);
  const [lockedAlbums, setLockedAlbums] = useState<string[]>([]);
  const [privacy, setPrivacy] = useState({ location: false, ai: true, backup: false, hidePreviews: false });
  const [favs, setFavs] = useState<Set<string>>(new Set(["p1", "p4"]));
  const [vault, setVault] = useState<Set<string>>(new Set());
  const [hidden, setHidden] = useState<Set<string>>(new Set()); // recovery bin
  const [purged, setPurged] = useState<Set<string>>(new Set());
  const [showVault, setShowVault] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [albumFilter, setAlbumFilter] = useState<string | null>(null);
  const [albumView, setAlbumView] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("classic");
  const [cols, setCols] = useState(3);
  const [viewerId, setViewerId] = useState<string | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [toast, setToast] = useState("");
  const [projects, setProjects] = useState<any[]>([]);
  const [glassPresets, setGlassPresets] = useState<any[]>([]);
  const [photoNotes, setPhotoNotes] = useState<Record<string, string>>({});
  const [albumNotes, setAlbumNotes] = useState<Record<string, string>>({});
  const [capsules, setCapsules] = useState<any[]>([]);
  const [prompts, setPrompts] = useState<any[]>([]);
  const [collections, setCollections] = useState<any[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [sharedAlbums, setSharedAlbums] = useState<any[]>([]);
  const [categories8, setCategories8] = useState<any[]>([]);
  const [eventNames, setEventNames] = useState<Record<string, string>>({});
  const [placeOverrides, setPlaceOverrides] = useState<Record<string, string>>({});
  const [personView, setPersonView] = useState<string | null>(null);
  const [toolView, setToolView] = useState<string | null>(null);
  const [albumTitleOverride, setAlbumTitleOverride] = useState("");
  const [slidePhotos, setSlidePhotos] = useState<Photo[] | null>(null);
  const [book, setBook] = useState<{ title: string; photoIds: string[] } | null>(null);
  const [frameOpen, setFrameOpen] = useState(false);
  const [guardian, setGuardian] = useState({ excludePrivateMemories: true, excludePrivateSearch: true, hideSensitive: false });
  const [stackMain, setStackMain] = useState<Record<string, string>>({});
  const [hiddenSections, setHiddenSections] = useState<string[]>([]);
  const [chatOpen, setChatOpen] = useState(false);
  const [slideshow, setSlideshow] = useState<number | null>(null);
  const [slidePlaying, setSlidePlaying] = useState(true);
  const [navStretch, setNavStretch] = useState(false);
  /* 9.0 engines + theme intelligence + studio x + family/cars (persisted in settings) */
  const [navCfg, setNavCfg] = useState<NavCfg>(DEF_NAV);
  const [layoutEngine, setLayoutEngine] = useState("Luxury");
  const [typo, setTypo] = useState({ name: "Modern Arabic", size: 100, weight: 400, spacing: 0 });
  const [motion, setMotion] = useState({ name: "Fluid", speed: 100, elasticity: 100, reduced: false });
  const [themeFavs, setThemeFavs] = useState<string[]>([]);
  const [themeRecent, setThemeRecent] = useState<string[]>([]);
  const [themeHistory, setThemeHistory] = useState<string[]>([]);
  const [customThemes, setCustomThemes] = useState<Theme[]>([]);
  const [themeSchedule, setThemeSchedule] = useState({ enabled: false, morning: "Arctic Crystal", evening: "Saudi Royal", night: "Sapphire" });
  const [dynamicTint, setDynamicTint] = useState(true);
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [flags, setFlags] = useState<Record<string, string[]>>({});
  const [signature, setSignature] = useState("رَوْنَق");
  const [sourceRules, setSourceRules] = useState<Record<string, string>>({});
  const [family, setFamily] = useState<any[]>([]);
  const [cars, setCars] = useState<any[]>([]);
  const [controlHidden, setControlHidden] = useState<string[]>([]);
  const [controlOrder, setControlOrder] = useState<string[]>([]);
  const [accountFocus, setAccountFocus] = useState("");
  const [studioIntent, setStudioIntent] = useState<any>({});
  /* 9.1: settings sub-page + honest preference toggles (persisted) */
  const [settingsPage, setSettingsPage] = useState<string | null>(null);
  const [settingsSection, setSettingsSection] = useState<string | null>(null);
  const [v10, setV10] = useState<any>(DEF_V10);
  const updateV10 = (patch: any) => setV10((prev: any) => ({ ...prev, ...(typeof patch === "function" ? patch(prev) : patch) }));
  const [v11, setV11] = useState<any>(DEF_V11);
  const updateV11 = (patch: any) => setV11((prev: any) => ({ ...prev, ...(typeof patch === "function" ? patch(prev) : patch) }));
  const [v12, setV12] = useState<any>(DEF_V12);
  const updateV12 = (patch: any) => setV12((prev: any) => ({ ...prev, ...(typeof patch === "function" ? patch(prev) : patch) }));
  const [boundaryReset, setBoundaryReset] = useState(0);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const logError11 = (where: string, message: string) => {
    const entry = { at: new Date().toISOString(), where, message: String(message).slice(0, 300) };
    setV11((prev: any) => ({ ...prev, errors: [entry, ...(prev.errors || [])].slice(0, 60) }));
  };
  useEffect(() => {
    const onErr = (e: any) => logError11("runtime", e?.message || "خطأ غير معروف");
    const onRej = (e: any) => logError11("promise", e?.reason?.message || String(e?.reason || "رفض غير معالج"));
    window.addEventListener("error", onErr);
    window.addEventListener("unhandledrejection", onRej);
    return () => { window.removeEventListener("error", onErr); window.removeEventListener("unhandledrejection", onRej); };
  }, []); // eslint-disable-line
  const [headerMenu, setHeaderMenu] = useState(false);
  const [prefs91, setPrefs91] = useState({ notifications: false, guest: false, appLock: false, fingerprint: false });
  const settingsId = useRef<string | null>(null);
  const favRecs = useRef<Record<string, string>>({});
  const vaultRecs = useRef<Record<string, string>>({});
  const hiddenRecs = useRef<Record<string, string>>({});
  const purgedRecs = useRef<Record<string, string>>({});
  const noteRecs = useRef<Record<string, string>>({});
  const albumNoteRecs = useRef<Record<string, string>>({});
  const eventNameRecs = useRef<Record<string, string>>({});
  const placeRecs = useRef<Record<string, string>>({});
  const onboardedRef = useRef(false);
  const saveTimer = useRef<any>(null);
  const toastTimer = useRef<any>(null);
  const rafRef = useRef(0);
  const t = L[lang];

  const showToast = (m: string) => { setToast(m); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(""), 3400); };
  const navStretchTimer = useRef<any>(null);
  const setTab = (tb: Tab) => {
    /* P0 fix: pure local state — never depends on network/themes/AI loading,
       and idempotent under rapid/repeated taps. */
    try {
      setAlbumView(null); setPersonView(null); setToolView(null); setSettingsPage(null); setSettingsSection(null); setHeaderMenu(false); setTabState(tb);
      setNavStretch(true); clearTimeout(navStretchTimer.current); navStretchTimer.current = setTimeout(() => setNavStretch(false), 240);
    } catch (e: any) { logError11("navigation:setTab", e?.message || String(e)); setTabState(tb); }
  };
  const openAccountHome = () => { setAlbumView(null); setPersonView(null); setToolView(null); setSettingsPage(null); setSettingsSection(null); setHeaderMenu(false); setTabState("account"); };
  const longPressTimer = useRef<any>(null);
  const suppressNavClick = useRef(0);
  const openAlbum = (key: string, title = "") => { setAlbumTitleOverride(title); setPersonView(null); setToolView(null); setAlbumView(key); };
  const openTool = (tool: string) => { setAlbumView(null); setPersonView(null); setToolView(tool); };
  const playSubset = (list: Photo[]) => { if (!list.length) { showToast("لا صور لتشغيل الفيلم"); return; } setSlidePhotos(list); setSlideshow(0); setSlidePlaying(true); };
  const goAccount = (section: string) => {
    const page = section === "clean" ? "duplicates" : section === "vault" ? "vault" : section === "recovery" ? "trash" : section;
    setAccountFocus(section + ":" + Date.now());
    setAlbumView(null); setPersonView(null); setToolView(null); setTabState("account");
    setSettingsSection(ACCOUNT_SECTIONS.find((s) => s.rows.includes(page))?.id || null); setSettingsPage(page);
  };
  /* 9.1 back stack: close the topmost sub-page; browser back mirrors it */
  const closeTop = () => {
    if (toolView) setToolView(null);
    else if (personView) setPersonView(null);
    else if (albumView) setAlbumView(null);
    else if (settingsPage) setSettingsPage(null);
    else if (settingsSection) setSettingsSection(null);
  };
  const depth91 = (settingsPage ? 1 : 0) + (settingsSection ? 1 : 0) + (albumView ? 1 : 0) + (personView ? 1 : 0) + (toolView ? 1 : 0);
  const prevDepth = useRef(0);
  const suppressPush = useRef(false);
  useEffect(() => {
    if (depth91 > prevDepth.current && !suppressPush.current) {
      try { window.history.pushState({ rawnaq91: depth91 }, ""); } catch { /* sandbox */ }
    }
    suppressPush.current = false;
    prevDepth.current = depth91;
  }, [depth91]);
  useEffect(() => {
    const onPop = () => { suppressPush.current = true; closeTop(); };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }); // rebind each render so closeTop sees current state
  const goBack = () => {
    if (depth91 > 0) { try { window.history.back(); return; } catch { /* fall through */ } }
    closeTop();
  };
  /* preserve list scroll position across sub-page navigation */
  const scrollMap = useRef<Record<string, number>>({});
  const prevViewKey = useRef("");
  const viewKey = tab + "|" + (albumView || "") + "|" + (personView || "") + "|" + (toolView || "") + "|" + (settingsPage || "") + "|" + (settingsSection || "");
  useEffect(() => {
    if (phase !== "main") return;
    if (prevViewKey.current && prevViewKey.current !== viewKey)
      scrollMap.current[prevViewKey.current] = window.scrollY;
    const target = scrollMap.current[viewKey] || 0;
    const raf = requestAnimationFrame(() => window.scrollTo(0, target));
    prevViewKey.current = viewKey;
    return () => cancelAnimationFrame(raf);
  }, [viewKey, phase]);
  const openStudio = (intent: any) => { setStudioIntent({ ...intent, at: Date.now() }); setTab("studio"); };

  useEffect(() => {
    (async () => {
      const names = ["rawnaq_settings", "rawnaq_favorites", "rawnaq_vault", "rawnaq_hidden", "rawnaq_projects", "rawnaq_glass_presets", "rawnaq_purged", "rawnaq_photo_notes", "rawnaq_album_notes", "rawnaq_capsules", "rawnaq_prompts", "rawnaq_collections", "rawnaq_people", "rawnaq_shared_albums", "rawnaq_categories", "rawnaq_event_names", "rawnaq_place_overrides"];
      const r = await Promise.allSettled(names.map(listRecs));
      const get = (i: number) => (r[i].status === "fulfilled" ? (r[i] as any).value?.records || [] : []);
      const sRecs = get(0);
      try { if (sRecs.length) {
        const rec = sRecs[sRecs.length - 1]; settingsId.current = rec.id;
        const val = rec.value || {};
        if (val.theme) { const th = THEMES.find((x) => x.name === val.theme); if (th) setTheme(th); }
        if (val.material) { const m = MATERIALS.find((x) => x.name === val.material); if (m) setMaterial(m); }
        if (val.glass) setGlass({ ...DEF_GLASS, ...val.glass });
        if (val.privacy) setPrivacy(val.privacy);
        if (typeof val.lightMode === "boolean") setLightMode(val.lightMode);
        if (val.lang) setLang(val.lang);
        if (val.welcomeCfg) setWelcomeCfg({ ...DEF_WELCOME, ...val.welcomeCfg });
        if (val.perf) setPerf(val.perf);
        if (val.usage) setUsage(val.usage);
        if (val.navSize) setNavSize(val.navSize);
        if (val.navAlpha) setNavAlpha(val.navAlpha);
        if (Array.isArray(val.lockedAlbums)) setLockedAlbums(val.lockedAlbums);
        if (val.guardian) setGuardian(val.guardian);
        if (val.stackMain) setStackMain(val.stackMain);
        if (Array.isArray(val.hiddenSections)) setHiddenSections(val.hiddenSections);
        if (val.onboarded) onboardedRef.current = true;
        if (val.navCfg) setNavCfg({ ...DEF_NAV, ...val.navCfg });
        if (val.layoutEngine) setLayoutEngine(val.layoutEngine);
        if (val.typo) setTypo(val.typo);
        if (val.motion) setMotion(val.motion);
        if (Array.isArray(val.themeFavs)) setThemeFavs(val.themeFavs);
        if (Array.isArray(val.themeRecent)) setThemeRecent(val.themeRecent);
        if (Array.isArray(val.themeHistory)) setThemeHistory(val.themeHistory);
        if (Array.isArray(val.customThemes)) setCustomThemes(val.customThemes);
        if (val.themeSchedule) setThemeSchedule(val.themeSchedule);
        if (typeof val.dynamicTint === "boolean") setDynamicTint(val.dynamicTint);
        if (val.ratings) setRatings(val.ratings);
        if (val.flags) setFlags(val.flags);
        if (val.signature) setSignature(val.signature);
        if (val.sourceRules) setSourceRules(val.sourceRules);
        if (Array.isArray(val.family)) setFamily(val.family);
        if (Array.isArray(val.cars)) setCars(val.cars);
        if (val.prefs91) setPrefs91({ notifications: false, guest: false, appLock: false, fingerprint: false, ...val.prefs91 });
        if (val.v10) setV10({ ...DEF_V10, ...val.v10, surfaceGlass: { ...DEF_V10.surfaceGlass, ...(val.v10.surfaceGlass || {}) }, viewerCfg: { ...DEF_V10.viewerCfg, ...(val.v10.viewerCfg || {}) }, guardian10: { ...DEF_V10.guardian10, ...(val.v10.guardian10 || {}) } });
        if (val.v11) setV11({ ...DEF_V11, ...val.v11, audio: { ...DEF_V11.audio, ...(val.v11.audio || {}) }, passport: { ...DEF_V11.passport, ...(val.v11.passport || {}) }, raw: { ...DEF_V11.raw, ...(val.v11.raw || {}) }, eraser: { ...DEF_V11.eraser, ...(val.v11.eraser || {}) }, hdr: { ...DEF_V11.hdr, ...(val.v11.hdr || {}) }, focus: { ...DEF_V11.focus, ...(val.v11.focus || {}) } });
        if (val.v12) setV12({ ...DEF_V12, ...val.v12 });
        if (Array.isArray(val.controlHidden)) setControlHidden(val.controlHidden);
        if (Array.isArray(val.controlOrder)) setControlOrder(val.controlOrder);
        if (val.theme && Array.isArray(val.customThemes)) { const ct = val.customThemes.find((x: Theme) => x.name === val.theme); if (ct) setTheme(ct); }
      } } catch (e: any) { logError11("settings-init", e?.message || String(e)); /* defaults stay — account still opens */ }
      setSettingsLoaded(true);
      const fill = (recs: any[], set: any, map: any) => {
        const ids = new Set<string>();
        recs.forEach((rec: any) => { if (rec.value?.photoId) { ids.add(rec.value.photoId); map.current[rec.value.photoId] = rec.id; } });
        if (ids.size) set(ids);
      };
      fill(get(1), setFavs, favRecs); fill(get(2), setVault, vaultRecs); fill(get(3), setHidden, hiddenRecs); fill(get(6), setPurged, purgedRecs);
      setProjects(get(4).map((x: any) => ({ id: x.id, ...x.value })));
      setGlassPresets(get(5).map((x: any) => ({ id: x.id, ...x.value })));
      const notes: Record<string, string> = {};
      get(7).forEach((rec: any) => { if (rec.value?.photoId) { notes[rec.value.photoId] = rec.value.text || ""; noteRecs.current[rec.value.photoId] = rec.id; } });
      setPhotoNotes(notes);
      const aNotes: Record<string, string> = {};
      get(8).forEach((rec: any) => { if (rec.value?.albumKey) { aNotes[rec.value.albumKey] = rec.value.text || ""; albumNoteRecs.current[rec.value.albumKey] = rec.id; } });
      setAlbumNotes(aNotes);
      setCapsules(get(9).map((x: any) => ({ id: x.id, ...x.value })));
      setPrompts(get(10).map((x: any) => ({ id: x.id, ...x.value })));
      setCollections(get(11).map((x: any) => ({ id: x.id, ...x.value })));
      setPeople(get(12).map((x: any) => ({ ...newPerson(x.value?.kind || "person"), ...x.value, id: x.id, photoIds: Array.isArray(x.value?.photoIds) ? x.value.photoIds : [] })));
      setSharedAlbums(get(13).map((x: any) => ({ id: x.id, ...x.value })));
      setCategories8(get(14).map((x: any) => ({ id: x.id, ...x.value })));
      const evNames: Record<string, string> = {};
      get(15).forEach((rec: any) => { if (rec.value?.eventKey) { evNames[rec.value.eventKey] = rec.value.name || ""; eventNameRecs.current[rec.value.eventKey] = rec.id; } });
      setEventNames(evNames);
      const plOv: Record<string, string> = {};
      get(16).forEach((rec: any) => { if (rec.value?.photoId) { plOv[rec.value.photoId] = rec.value.place || ""; placeRecs.current[rec.value.photoId] = rec.id; } });
      setPlaceOverrides(plOv);
    })();
  }, []);

  const persistSettings = (patch: any = {}) => {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      const value = { theme: theme.name, material: material.name, glass, privacy, lightMode, lang, welcomeCfg, perf, usage, navSize, navAlpha, lockedAlbums, guardian, stackMain, hiddenSections, onboarded: onboardedRef.current, navCfg, layoutEngine, typo, motion, themeFavs, themeRecent, themeHistory, customThemes, themeSchedule, dynamicTint, ratings, flags, signature, sourceRules, family, cars, controlHidden, controlOrder, prefs91, v10, v11, v12, ...patch };
      try {
        if (settingsId.current) await replaceRec("rawnaq_settings", settingsId.current, value);
        else { const rec = await createRec("rawnaq_settings", value); settingsId.current = rec.id; }
      } catch { /* preview: keep in-memory */ }
    }, 500);
  };
  useEffect(() => { if (phase === "main") persistSettings(); }, [theme, material, glass, privacy, lightMode, lang, welcomeCfg, perf, usage, navSize, navAlpha, lockedAlbums, guardian, stackMain, hiddenSections, navCfg, layoutEngine, typo, motion, themeFavs, themeRecent, themeHistory, customThemes, themeSchedule, dynamicTint, ratings, flags, signature, sourceRules, family, cars, controlHidden, controlOrder, prefs91, v10, v11, v12]); // eslint-disable-line
  const allThemes = [...THEMES, ...customThemes];
  const applyTheme = (th: Theme, note?: string) => {
    setThemeHistory((h) => [theme.name, ...h.filter((x) => x !== theme.name)].slice(0, 12));
    setThemeRecent((r) => [th.name, ...r.filter((x) => x !== th.name)].slice(0, 12));
    setTheme(th); /* color only — glass material untouched */
    updateV10((prev: any) => ({ designHistory: [{ name: th.name, material: material.name, at: new Date().toISOString() }, ...(prev.designHistory || [])].slice(0, 30), lastSession: { theme: th.name, material: material.name, glass, layoutEngine, typo, motion, navCfg, iconStyle: prev.iconStyle } }));
    showToast(note || `طُبّق قالب ${th.name} · الزجاج ${material.ar} كما هو`);
  };
  useEffect(() => {
    if (phase !== "main" || !themeSchedule.enabled) return;
    const h = new Date().getHours();
    const name = h >= 5 && h < 16 ? themeSchedule.morning : h >= 16 && h < 21 ? themeSchedule.evening : themeSchedule.night;
    const th = allThemes.find((x) => x.name === name);
    if (th && th.name !== theme.name) { setTheme(th); showToast(`جدولة القوالب: ${th.name} حسب الوقت`); }
  }, [phase, themeSchedule.enabled]); // eslint-disable-line

  useEffect(() => {
    if (phase !== "splash") return;
    const tm = setTimeout(() => setPhase(onboardedRef.current ? "main" : "welcome"), welcomeCfg.anim ? 2400 : 700);
    return () => clearTimeout(tm);
  }, [phase]); // eslint-disable-line
  const finishWelcome = () => { onboardedRef.current = true; setPhase("main"); persistSettings({ onboarded: true }); };

  const toggleSet = async (kind: "fav" | "vault" | "hidden" | "purged", photoId: string) => {
    const sets = {
      fav: [favs, setFavs, favRecs, "rawnaq_favorites"], vault: [vault, setVault, vaultRecs, "rawnaq_vault"],
      hidden: [hidden, setHidden, hiddenRecs, "rawnaq_hidden"], purged: [purged, setPurged, purgedRecs, "rawnaq_purged"],
    } as const;
    const [set, setter, map, coll] = sets[kind] as any;
    const has = set.has(photoId);
    const next = new Set<string>(set); has ? next.delete(photoId) : next.add(photoId); setter(next);
    try {
      if (has && map.current[photoId]) { await deleteRec(coll, map.current[photoId]); delete map.current[photoId]; }
      else if (!has) { const rec = await createRec(coll, { photoId }); map.current[photoId] = rec.id; }
    } catch { showToast("طُبّق في المعاينة — تعذر الحفظ الدائم الآن"); }
    return !has;
  };
  const saveKeyedNote = async (coll: string, keyField: string, key: string, text: string, map: any, setter: any) => {
    setter((prev: any) => ({ ...prev, [key]: text }));
    try {
      if (map.current[key]) await replaceRec(coll, map.current[key], { [keyField]: key, text });
      else { const rec = await createRec(coll, { [keyField]: key, text }); map.current[key] = rec.id; }
      showToast("حُفظت الملاحظة");
    } catch { showToast("حُفظت في جلسة المعاينة — تعذر الحفظ الدائم الآن"); }
  };
  const addRecord = async (coll: string, value: any, setter: any, okMsg: string) => {
    try {
      const rec = await createRec(coll, value);
      setter((prev: any[]) => [...prev, { id: rec.id, ...value }]);
      showToast(okMsg);
      return rec.id;
    } catch {
      setter((prev: any[]) => [...prev, { id: "local-" + Date.now(), ...value }]);
      showToast("حُفظ في جلسة المعاينة — تعذر الحفظ الدائم الآن");
      return null;
    }
  };
  const removeRecord = async (coll: string, id: string, setter: any, msg: string) => {
    setter((prev: any[]) => prev.filter((x) => x.id !== id));
    if (!String(id).startsWith("local-")) { try { await deleteRec(coll, id); } catch { /* kept removed locally */ } }
    showToast(msg);
  };

  /* ---- 8.0 people/pets persistence (references only, no photo copies) ---- */
  const savePerson = async (person: Person): Promise<string> => {
    const { id, ...value } = person;
    try {
      if (id && !id.startsWith("local-")) {
        await replaceRec("rawnaq_people", id, value);
        setPeople((prev) => prev.map((x) => (x.id === id ? person : x)));
        showToast("حُفظت التغييرات");
        return id;
      }
      const rec = await createRec("rawnaq_people", value);
      setPeople((prev) => [...prev, { ...person, id: rec.id }]);
      showToast(person.kind === "pet" ? "أُضيف الحيوان الأليف" : "أُضيف الشخص");
      return rec.id;
    } catch {
      const lid = id && id.startsWith("local-") ? id : "local-" + Date.now();
      setPeople((prev) => prev.some((x) => x.id === lid) ? prev.map((x) => (x.id === lid ? { ...person, id: lid } : x)) : [...prev, { ...person, id: lid }]);
      showToast("حُفظ في جلسة المعاينة — تعذر الحفظ الدائم الآن");
      return lid;
    }
  };
  const deletePersonRec = async (id: string) => {
    setPeople((prev) => prev.filter((x) => x.id !== id));
    if (personView === id) setPersonView(null);
    if (!id.startsWith("local-")) { try { await deleteRec("rawnaq_people", id); } catch { /* kept removed locally */ } }
    showToast("حُذف الألبوم — الصور الأصلية باقية في المكتبة");
  };
  const assignToPerson = async (personId: string, photoId: string) => {
    const pr = people.find((x) => x.id === personId);
    if (!pr || pr.photoIds.includes(photoId)) return;
    await savePerson({ ...pr, photoIds: [...pr.photoIds, photoId] });
  };
  const clearClassification = async () => {
    for (const pr of people.filter((x) => x.photoIds.length)) await savePerson({ ...pr, photoIds: [] });
    showToast("حُذفت بيانات التصنيف فقط — الصور والأشخاص باقون");
  };
  const deletePersonalData = async () => {
    for (const pr of people) if (!pr.id.startsWith("local-")) { try { await deleteRec("rawnaq_people", pr.id); } catch { /* continue */ } }
    for (const s of sharedAlbums) if (!String(s.id).startsWith("local-")) { try { await deleteRec("rawnaq_shared_albums", s.id); } catch { /* continue */ } }
    for (const c of categories8) if (!String(c.id).startsWith("local-")) { try { await deleteRec("rawnaq_categories", c.id); } catch { /* continue */ } }
    setPeople([]); setSharedAlbums([]); setCategories8([]); setPersonView(null);
    showToast("حُذفت البيانات الشخصية (الأشخاص والمجموعات) — الصور باقية");
  };
  const saveEventName = async (eventKey: string, name: string) => {
    setEventNames((prev) => ({ ...prev, [eventKey]: name }));
    try {
      if (eventNameRecs.current[eventKey]) await replaceRec("rawnaq_event_names", eventNameRecs.current[eventKey], { eventKey, name });
      else { const rec = await createRec("rawnaq_event_names", { eventKey, name }); eventNameRecs.current[eventKey] = rec.id; }
      showToast("حُفظ اسم المناسبة");
    } catch { showToast("حُفظ في جلسة المعاينة — تعذر الحفظ الدائم الآن"); }
  };
  const savePlaceOverride = async (photoId: string, place: string) => {
    setPlaceOverrides((prev) => ({ ...prev, [photoId]: place }));
    try {
      if (placeRecs.current[photoId]) await replaceRec("rawnaq_place_overrides", placeRecs.current[photoId], { photoId, place });
      else { const rec = await createRec("rawnaq_place_overrides", { photoId, place }); placeRecs.current[photoId] = rec.id; }
      showToast("حُفظ المكان يدويًا");
    } catch { showToast("حُفظ في جلسة المعاينة — تعذر الحفظ الدائم الآن"); }
  };

  const visible = useMemo(() => PHOTOS.filter((p) => !hidden.has(p.id) && !purged.has(p.id)
    && ((showVault && !v10.guardian10?.guest && !v10.guardian10?.emergency) || !vault.has(p.id))
    && !(v10.guardian10?.emergency && people.some((pr) => (pr.locked || pr.hiddenPerson) && pr.photoIds.includes(p.id)))),
    [hidden, purged, vault, showVault, v10.guardian10, people]);
  const memoriesPhotos = useMemo(() => visible.filter((p) => {
    if (people.some((pr) => pr.excludeFromMemories && pr.photoIds.includes(p.id))) return false;
    if (guardian.excludePrivateMemories && people.some((pr) => (pr.locked || pr.hiddenPerson) && pr.photoIds.includes(p.id))) return false;
    return true;
  }), [visible, people, guardian]);
  const albumPhotos = (key: string): Photo[] => {
    /* 12.0 Album Infinity virtual albums — references only, never file copies */
    if (key.startsWith("smart12:")) {
      const sa = (v12.smartAlbums || []).find((x: any) => x.id === key.slice(8));
      if (!sa) return [];
      const r = sa.rules || {};
      return visible.filter((p) =>
        (!r.tag || p.tags.includes(r.tag)) &&
        (!r.place || placeOf(p, placeOverrides) === r.place) &&
        (!r.month || monthKey(p.date) === r.month) &&
        (!r.favOnly || favs.has(p.id)) &&
        (!r.keyword || norm(p.title + " " + p.tags.join(" ") + " " + p.album + " " + p.source).includes(norm(r.keyword))) &&
        (!r.personId || (people.find((x) => x.id === r.personId)?.photoIds || []).includes(p.id)));
    }
    if (key.startsWith("fusion:")) {
      const f = (v12.fusions || []).find((x: any) => x.id === key.slice(7));
      if (!f) return [];
      const seen = new Set<string>(); const out: Photo[] = [];
      (f.keys || []).forEach((k: string) => albumPhotos(k).forEach((p) => { if (!seen.has(p.id)) { seen.add(p.id); out.push(p); } }));
      return out;
    }
    if (key.startsWith("sub:")) {
      const rest = key.slice(4); const cut = rest.lastIndexOf(":");
      const parent = rest.slice(0, cut), subId = rest.slice(cut + 1);
      const sub = (v12.subAlbums?.[parent] || []).find((x: any) => x.id === subId);
      return sub ? visible.filter((p) => (sub.photoIds || []).includes(p.id)) : [];
    }
    if (key === "المفضلة" || key === "smart:__fav" || key === "favorites") return visible.filter((p) => favs.has(p.id));
    if (key.startsWith("person:") || key.startsWith("pet:")) { const pr = people.find((x) => x.id === key.split(":")[1]); return pr ? visible.filter((p) => pr.photoIds.includes(p.id)) : []; }
    if (key.startsWith("object:")) { const cat = OBJECT_CATS.find((c) => c.name === key.slice(7)); return cat ? visible.filter((p) => objectMatch(cat, p)) : []; }
    if (key.startsWith("place:")) return visible.filter((p) => placeOf(p, placeOverrides) === key.slice(6));
    if (key.startsWith("event:")) { const ev = EVENT_DEFS.find((e) => e.key === key.slice(6)); return ev ? visible.filter(ev.test) : []; }
    if (key.startsWith("trip:")) { const [pl, mo] = key.slice(5).split("|"); return visible.filter((p) => placeOf(p, placeOverrides) === pl && monthKey(p.date) === mo); }
    if (key.startsWith("custom:")) { const c = categories8.find((x) => x.id === key.slice(7)); return c ? visible.filter((p) => norm(p.title + " " + p.tags.join(" ") + " " + p.album).includes(norm(c.keyword || ""))) : []; }
    if (key.startsWith("shared:")) { const s = sharedAlbums.find((x) => x.id === key.slice(7)); if (!s) return []; const sets = (s.personIds || []).map((id: string) => new Set(people.find((x) => x.id === id)?.photoIds || [])); return sets.length ? visible.filter((p) => sets.every((set: Set<string>) => set.has(p.id))) : []; }
    if (key.startsWith("collection:")) { const c = collections.find((x) => x.id === key.slice(11)); return c?.photoIds ? visible.filter((p) => c.photoIds.includes(p.id)) : []; }
    if (key === "unnamed") return visible.filter((p) => personPhotoCount(people, p.id) === 0);
    if (key === "archive") return visible.filter((p) => toEnDigits(p.date) < "2026");
    if (key === "vault") return PHOTOS.filter((p) => vault.has(p.id) && !hidden.has(p.id) && !purged.has(p.id));
    if (key.startsWith("source:")) return visible.filter((p) => p.source === key.slice(7));
    if (key.startsWith("smart:")) {
      const tag = key.slice(6);
      if (tag === "__hd") return visible.filter((p) => p.size >= 6);
      if (tag === "__cine") return visible.filter((p) => p.edited || p.size >= 6.5);
      return visible.filter((p) => p.tags.includes(tag));
    }
    return visible.filter((p) => p.album === key);
  };
  const filtered = useMemo(() => {
    let list = albumFilter ? albumPhotos(albumFilter) : visible;
    if (guardian.excludePrivateSearch && query) list = list.filter((p) => !people.some((pr) => (pr.locked || pr.hiddenPerson) && pr.photoIds.includes(p.id)));
    if (category === "video") list = list.filter((p) => p.kind === "video");
    else if (category === "fav") list = list.filter((p) => favs.has(p.id));
    else if (category === "shot") list = list.filter((p) => p.album === "لقطات الشاشة" || p.source === "لقطات الشاشة");
    else if (category === "new") list = list.filter((p) => toEnDigits(p.date) >= "2026/07");
    else if (category === "edited") list = list.filter((p) => p.edited);
    else if (category === "unclass") list = list.filter((p) => p.unclassified || p.source === "غير مصنفة");
    else if (category !== "all") list = list.filter((p) => p.tags.includes(category));
    const q = norm(query);
    if (q) list = list.filter((p) => norm([p.title, p.tags.join(" "), p.album, p.source, p.place].join(" ")).includes(q) || q.split(" ").some((w) => w.length > 1 && p.tags.some((tg) => norm(tg).includes(w))));
    return list;
  }, [visible, albumFilter, query, favs, category, people, guardian, placeOverrides, categories8, sharedAlbums, collections]); // eslint-disable-line

  const tint = material.name === "Adaptive Glass" ? theme.light : material.tint;
  const perfLite = perf === "Lite" || perf === "Battery Saver";
  const accent = USAGE_MODES.find((u) => u.id === usage)?.accent || theme.light;
  const shellStyle: any = {
    boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)",
    "--primary": theme.primary, "--light": theme.light, "--accent": accent,
    "--ga": Math.max(.03, Math.min(.36, ((100 - glass.transparency) / 100) * .2 + (glass.density / 100) * .16)),
    "--blurPx": perfLite ? "6px" : `${(4 + glass.blur * .34) * (perf === "Ultra" ? 1.25 : 1)}px`,
    "--rimA": glass.rim / 100, "--sheenA": glass.reflect / 100,
    "--thickPx": `${glass.thickness}px`, "--bgsat": `${glass.bgSat}%`,
    "--radius": `${glass.radius}px`, "--speedMul": (glass.speed / 100) * (motion.speed / 100) * (MOTION_ENGINES.find((m) => m[0] === motion.name)?.[2] || 1) * (perf === "Battery Saver" ? .7 : 1),
    "--chromaMul": (glass.chromatic ?? 100) / 100, "--ambient": (glass.ambient ?? 50) / 100,
    "--depth": (glass.depth ?? 100) / 100, "--elastic": ((glass.elasticity ?? 100) / 100) * (motion.elasticity / 100),
    "--ease": MOTION_ENGINES.find((m) => m[0] === motion.name)?.[1] || "cubic-bezier(.22,1.45,.36,1)",
    fontFamily: TYPO_ENGINES.find((x) => x[0] === typo.name)?.[1], fontSize: `${typo.size}%`,
    fontWeight: typo.weight, letterSpacing: `${typo.spacing}px`,
    "--sheenBoost": glass.touch / 60,
    "--navTint": MATERIALS.find((m) => m.name === v10.surfaceGlass?.nav)?.tint || tint,
    "--btnTint": MATERIALS.find((m) => m.name === v10.surfaceGlass?.buttons)?.tint || tint,
    "--menuTint": MATERIALS.find((m) => m.name === v10.surfaceGlass?.menus)?.tint || tint,
    "--searchTint": MATERIALS.find((m) => m.name === v10.surfaceGlass?.search)?.tint || tint,
    "--m-blur": material.blur, "--m-alpha": material.alpha, "--m-rim": material.rim,
    "--m-sheen": material.sheen, "--m-tint": tint, "--m-sat": material.sat, "--m-chroma": material.chroma,
    "--navAlpha": navAlpha / 100,
    "--navActive": lightMode ? "#0b1e4b" : "#fff",
    "--navIdle": lightMode ? "rgba(20,38,77,.62)" : "rgba(255,255,255,.62)",
    background: v11.safeMode ? (lightMode ? "#f2f4f8" : "#0b0e16") : lightMode
      ? `linear-gradient(160deg,#f6f8fd, ${theme.light}55 55%, #e8eefb)`
      : `radial-gradient(900px 520px at 85% -10%, ${theme.bg} 0%, transparent 60%), #000`,
    color: lightMode ? "#14264d" : "#fff",
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (perfLite) return;
    const el = e.currentTarget, x = (e.clientX / window.innerWidth) * 100, y = (e.clientY / window.innerHeight) * 100;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => { el.style.setProperty("--mx", x + "%"); el.style.setProperty("--my", y + "%"); });
  };
  const tabIndex = TABS.findIndex((x) => x.id === tab);
  const favAction = async (id: string) => { const on = await toggleSet("fav", id); updateV10({ lastAction: { type: "fav", id, label: on ? "إضافة للمفضلة" : "إزالة من المفضلة" } }); showToast(on ? "أُضيفت إلى المفضلة" : "أُزيلت من المفضلة"); };
  const deleteToRecovery = async (id: string) => { if (!hidden.has(id)) await toggleSet("hidden", id); updateV10({ lastAction: { type: "delete", id, label: "نقل لسلة الاسترداد" } }); showToast("نُقلت إلى سلة الاسترداد"); };
  const smartUndo = async () => {
    const a = v10.lastAction; if (!a) { showToast("لا إجراء أخير للتراجع عنه"); return; }
    if (a.type === "fav") await toggleSet("fav", a.id);
    else if (a.type === "delete" && hidden.has(a.id)) await toggleSet("hidden", a.id);
    updateV10({ lastAction: null }); showToast(`تُراجع عن: ${a.label}`);
  };
  const applyDesign10 = (d: any) => {
    const th = allThemes.find((x) => x.name === d.theme); if (th) setTheme(th);
    const m = MATERIALS.find((x) => x.name === d.material); if (m) setMaterial(m);
    if (d.glass) setGlass({ ...DEF_GLASS, ...d.glass });
    if (d.layoutEngine) setLayoutEngine(d.layoutEngine);
    if (d.typo) setTypo(d.typo); if (d.motion) setMotion(d.motion);
    if (d.navCfg) setNavCfg({ ...DEF_NAV, ...d.navCfg });
    if (typeof d.lightMode === "boolean") setLightMode(d.lightMode);
    updateV10((prev: any) => ({ iconStyle: d.iconStyle || prev.iconStyle, designHistory: [{ name: d.name || d.theme, material: d.material, at: new Date().toISOString() }, ...(prev.designHistory || [])].slice(0, 30) }));
    showToast(`طُبّق التصميم «${d.name || d.theme}»`);
  };
  const currentDesign10 = (name: string) => ({ id: "design-" + Date.now(), name, theme: theme.name, material: material.name, glass, layoutEngine, typo, motion, navCfg, iconStyle: v10.iconStyle, lightMode, savedAt: new Date().toISOString() });
  const switchSpace10 = (sp: any) => {
    if (sp.locked && v10.activeSpace !== sp.id && !sp.unlockedOnce) { showToast(`مساحة «${sp.name}» مقفلة تنظيميًا — افتح قفلها من صفحة المساحات`); return; }
    const th = allThemes.find((x) => x.name === sp.theme); if (th) setTheme(th);
    const m = MATERIALS.find((x) => x.name === sp.material); if (m) setMaterial(m);
    updateV10({ activeSpace: sp.id, pinnedAlbums: sp.pinned?.length ? sp.pinned : v10.pinnedAlbums });
    setCategory(sp.favOnly ? "fav" : "all"); setAlbumFilter(null);
    showToast(`مساحة «${sp.name}» · ${sp.theme} × ${sp.material}${sp.favOnly ? " · المفضلة فقط" : ""} — دون نسخ ملفات`);
  };
  const applyMode10 = (mode: string) => {
    const saved = { ...(v10.modeSettings || {}), [v10.mode10]: { perf, usage, lightMode } };
    const restore = saved[mode];
    updateV10({ mode10: mode, modeSettings: saved });
    if (mode === "Lite") { setPerf("Lite"); setUsage("Gallery"); }
    else if (mode === "Simple") { setPerf("Balanced"); setUsage("Gallery"); }
    else if (mode === "Privacy") { setUsage("Privacy"); setShowVault(false); setGuardian({ ...guardian, excludePrivateMemories: true, excludePrivateSearch: true }); }
    else if (mode === "AI") setUsage("AI");
    else if (mode === "Professional") setUsage("Professional");
    else { setUsage("Luxury"); if (perf === "Lite" || perf === "Battery Saver") setPerf("Balanced"); }
    if (restore?.perf && mode !== "Lite") setPerf(restore.perf);
    showToast(`وضع ${mode} — لا ميزة حُذفت، وإعدادات كل وضع محفوظة`);
  };
  const currentPerson = people.find((x) => x.id === personView) || null;
  const TOOL_TITLES: Record<string, string> = { together: "People Together", review: "People Review", inbox: "Smart Inbox", stacks: "Smart Stack", aicollections: "AI Collections", searchx: "Search X", "add-person": "إضافة شخص", "add-pet": "إضافة حيوان أليف", album12: "Album Infinity" };
  const toolProps = {
    people, visible, favs, placeOverrides, guardian, stackMain, setStackMain, showToast,
    onOpen: setViewerId, onFav: favAction, onMenu: (id: string) => { setMenuId(id); setConfirmDelete(false); },
    onSavePerson: savePerson, onDeletePerson: deletePersonRec, onAssign: assignToPerson,
    onOpenPerson: (id: string) => { setToolView(null); setAlbumView(null); setPersonView(id); },
    onOpenAlbum: openAlbum, onTool: openTool, onPlay: playSubset,
    onBook: (title: string, photoIds: string[]) => setBook({ title, photoIds }),
    onBack: () => { setToolView(null); },
    onCreateShared: (name: string, personIds: string[]) => addRecord("rawnaq_shared_albums", { name, personIds, savedAt: new Date().toISOString() }, setSharedAlbums, `أُنشئ الألبوم المشترك «${name}»`),
    onCreateCategory: (name: string, keyword: string) => addRecord("rawnaq_categories", { name, keyword, savedAt: new Date().toISOString() }, setCategories8, `أُنشئ تصنيف «${name}»`),
    onCreateAICollection: (name: string, photoIds: string[], autoUpdate: boolean, ruleText: string) => addRecord("rawnaq_collections", { name, photoIds, autoUpdate, ruleText, savedAt: new Date().toISOString() }, setCollections, `أُنشئت مجموعة «${name}»`),
    onClearClassification: clearClassification,
  };
  const settingsRecovery11 = () => {
    /* design/navigation only — photos, albums, vault, people, favorites kept */
    setTheme(THEMES[0]); setMaterial(MATERIALS[0]); setGlass(DEF_GLASS); setNavCfg(DEF_NAV);
    setLayoutEngine("Luxury"); setTypo({ name: "Modern Arabic", size: 100, weight: 400, spacing: 0 });
    setMotion({ name: "Fluid", speed: 100, elasticity: 100, reduced: false });
    setLightMode(false); setViewMode("classic"); setCols(3); setCategory("all"); setAlbumFilter(null);
    setNavSize(100); setNavAlpha(100); updateV11({ safeMode: false });
    showToast("استُعيدت إعدادات التصميم والتنقل — الصور والألبومات والخزنة والأشخاص كما هي");
  };
  const ctx11: any = {
    v11, updateV11, logError11, settingsLoaded, settingsRecovery11,
    people, visible, favs, ratings, setRatings, flags, vault, hidden, purged, projects, collections,
    sharedAlbums, categories8, eventNames, placeOverrides, guardian, setGuardian,
    theme, material, allThemes, applyTheme, setMaterial, glass, setGlass, navCfg, setNavCfg,
    lightMode, setLightMode, lang, setLang, perf, setPerf, usage, setUsage, prefs91, setPrefs91,
    lockedAlbums, setLockedAlbums, showVault, setShowVault, viewMode, setViewMode, cols, setCols,
    stackMain, setStackMain, albumPhotos, showToast,
    onOpen: setViewerId, onFav: favAction, onMenu: (id: string) => { setMenuId(id); setConfirmDelete(false); },
    onAssign: assignToPerson, onSavePerson: savePerson, onDeletePerson: deletePersonRec,
    onOpenPerson: toolProps.onOpenPerson, onTool: openTool, onOpenAlbum: openAlbum, onPlay: playSubset,
    onBook: toolProps.onBook, onGoTab: setTab, onStudio: openStudio, onAssistant: () => setChatOpen(true),
    onGoAccount: goAccount, openAccountHome,
  };
  const ctx12: any = {
    ...ctx11, v12, updateV12, albumPhotos, onDeletePhoto: deleteToRecovery,
    onArchivePhoto: deleteToRecovery, onOpenAlbum: openAlbum, onTool: openTool,
    perf, motion, settingsLoaded, onGoAccount: goAccount,
    openAlbumInfinity: () => { setAlbumView(null); setPersonView(null); setSettingsPage(null); setSettingsSection(null); setToolView("album12"); },
  };

  return (
    <div data-safe-area-inset-root dir={lang === "ar" ? "rtl" : "ltr"} onPointerMove={onPointerMove}
      className={`min-h-screen overflow-x-clip layout-${layoutEngine.toLowerCase()} ${lightMode ? "light-mode" : ""} ${perfLite ? "perf-lite" : ""} ${motion.reduced ? "reduced-motion" : ""} ${v11.safeMode ? "safe-mode" : ""}`} style={shellStyle}>
      <svg aria-hidden="true" style={{ position: "absolute", width: 0, height: 0 }}>
        <filter id="rawnaq-refract" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.014" numOctaves={2} seed={7} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={perfLite ? 0 : glass.refraction} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      {phase === "splash" && <Splash welcomeCfg={welcomeCfg} onSkip={() => setPhase(onboardedRef.current ? "main" : "welcome")} />}
      {phase === "welcome" && (
        <Welcome step={welcomeStep} setStep={setWelcomeStep} theme={theme} setTheme={setTheme}
          material={material} setMaterial={setMaterial} lang={lang} setLang={setLang} onDone={finishWelcome} />
      )}
      {phase === "main" && (
        <>
          <header data-safe-area-sticky-top className="sticky z-30 px-3 pt-2 pb-1 min-[900px]:ps-32" style={{ top: "var(--safe-area-inset-top)" }}>
            <div className="relative max-w-5xl min-[900px]:max-w-6xl mx-auto flex items-center gap-2 px-1 py-1.5"
              style={{ backdropFilter: "blur(14px) saturate(112%)", WebkitBackdropFilter: "blur(14px) saturate(112%)", borderRadius: 20, background: lightMode ? "rgba(246,248,253,.55)" : "rgba(0,0,0,.38)" }}>
              {depth91 > 0 && (
                <button aria-label="رجوع" onClick={goBack} className="glass-soft w-10 h-10 grid place-items-center shrink-0" style={{ borderRadius: 999 }}>
                  <ChevronRight size={19} style={{ transform: lang === "en" ? "scaleX(-1)" : undefined }} />
                </button>
              )}
              <h1 className="font-bold text-[17px] leading-6 flex-1 min-w-0 truncate px-1">
                {currentPerson ? currentPerson.name : toolView ? (TOOL_TITLES[toolView] || t[tab]) : albumView ? (albumTitleOverride || albumTitle(albumView)) : settingsPage ? rowTitle10(settingsPage) : settingsSection ? (ACCOUNT_SECTIONS.find((s) => s.id === settingsSection)?.title || t[tab]) : t[tab]}
              </h1>
              <button aria-label="الإعدادات" title="الإعدادات" onClick={openAccountHome}
                className="glass-soft w-10 h-10 grid place-items-center shrink-0" style={{ borderRadius: 999 }}>
                <Settings size={18} />
              </button>
              <button aria-label="بحث ذكي" onClick={() => { setHeaderMenu(false); openTool("searchx"); }}
                className="glass-soft w-10 h-10 grid place-items-center shrink-0" style={{ borderRadius: 999 }}>
                <Search size={18} />
              </button>
              <button aria-label="خيارات" aria-expanded={headerMenu} onClick={() => setHeaderMenu(!headerMenu)}
                className="glass-soft w-10 h-10 grid place-items-center shrink-0" style={{ borderRadius: 999, background: headerMenu ? "rgba(255,255,255,.3)" : undefined }}>
                <MoreVertical size={18} />
              </button>
              {headerMenu && (
                <div className="glass absolute top-14 end-1 z-40 p-1.5 w-56 anim-sheet">
                  <button onClick={() => { setHeaderMenu(false); ctx12.openAlbumInfinity(); }} className="w-full text-start px-3.5 py-2.5 text-sm flex items-center gap-2.5 font-bold" style={{ borderRadius: 14 }}>
                    <LayoutGrid size={16} /> Album Infinity 12.0
                  </button>
                  {(v10.quickOrder || []).filter((id: string) => !(v10.quickHidden || []).includes(id)).map((id: string) => {
                    const items: Record<string, [string, any, () => void]> = {
                      assistant: [t.assistant, Sparkles, () => setChatOpen(true)],
                      searchx: ["Search X", Search, () => openTool("searchx")],
                      studio: [t.studio, Wand2, () => setTab("studio")],
                      themes: ["القوالب والألوان", Palette, () => goAccount("themes")],
                      spaces: ["المساحات الذكية", Layers, () => goAccount("v10:spaces")],
                      modes: ["أوضاع الاستخدام", Gauge, () => goAccount("v10:modes")],
                      settings: ["الإعدادات", SlidersHorizontal, () => setTab("account")],
                    };
                    const it = items[id]; if (!it) return null; const Icon = it[1];
                    return (
                      <button key={id} onClick={() => { setHeaderMenu(false); it[2](); }} className="w-full text-start px-3.5 py-2.5 text-sm flex items-center gap-2.5" style={{ borderRadius: 14 }}>
                        <Icon size={16} /> {it[0]}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </header>

          <main className="max-w-5xl min-[900px]:max-w-6xl mx-auto px-3 sm:px-4 min-[900px]:ps-32 pb-32 min-[900px]:pb-16 pt-2">
            <RawnaqErrorBoundary key={boundaryReset} onError={(m: string) => logError11("render", m)}
              onRetry={() => setBoundaryReset((n) => n + 1)}
              onOpenSettings={() => { setBoundaryReset((n) => n + 1); openAccountHome(); }}>
            <div key={tab + (albumView || "") + (personView || "") + (toolView || "") + (settingsPage || "") + lang} className="anim-page">
              {albumView ? (
                <AlbumScreen albumKey={albumView} title={albumTitleOverride} photos={albumPhotos(albumView)} favs={favs}
                  note={albumNotes[albumView] || ""} locked={lockedAlbums.includes(albumView)}
                  onToggleLock={() => { const on = lockedAlbums.includes(albumView); setLockedAlbums(on ? lockedAlbums.filter((x) => x !== albumView) : [...lockedAlbums, albumView]); showToast(on ? "فُتح قفل الألبوم التنظيمي" : "قُفل الألبوم تنظيميًا (ليس تشفيرًا)"); }}
                  onSaveNote={(text: string) => saveKeyedNote("rawnaq_album_notes", "albumKey", albumView, text, albumNoteRecs, setAlbumNotes)}
                  onBack={() => setAlbumView(null)} onOpen={setViewerId}
                  onMenu={(id: string) => { setMenuId(id); setConfirmDelete(false); }} onFav={favAction}
                  onPlay={() => playSubset(albumPhotos(albumView))} ctx={ctx12} />
              ) : currentPerson ? (
                <PersonScreen person={currentPerson} {...toolProps} onBack={() => { setPersonView(null); }} />
              ) : toolView === "album12" ? (
                <AlbumInfinityHub ctx={ctx12} page="v12:hub" />
              ) : toolView ? (
                <ToolScreen tool={toolView} {...toolProps} />
              ) : tab === "photos" ? (
                <PhotosTab {...{ query, setQuery, filtered, favs, viewMode, setViewMode, cols, setCols, albumFilter, setAlbumFilter, category, setCategory, lang, welcomeCfg, onTool: openTool }}
                  v10={v10} updateV10={updateV10} projects={projects} onSmartUndo={smartUndo} onSwitchSpace={switchSpace10}
                  onOpenAlbum={openAlbum} onGoTab={setTab} onAssistant={() => setChatOpen(true)}
                  onResume={(id: string) => openStudio({ photoId: id })}
                  onOpen={setViewerId} onMenu={(id: string) => { setMenuId(id); setConfirmDelete(false); }} onFav={favAction} />
              ) : tab === "albums" ? (
                <AlbumsTab lang={lang} albumPhotos={albumPhotos} collections={collections} people={people} visible={visible} favs={favs}
                  sharedAlbums={sharedAlbums} categories8={categories8} eventNames={eventNames} placeOverrides={placeOverrides}
                  hiddenSections={hiddenSections} setHiddenSections={setHiddenSections}
                  projectsCount={projects.length} vaultCount={vault.size} archiveCount={albumPhotos("archive").length}
                  onOpenAlbum={openAlbum} onOpenPerson={toolProps.onOpenPerson} onTool={openTool} onGoTab={setTab}
                  onGoAccount={goAccount} onPlay={playSubset} onBook={toolProps.onBook}
                  onCreateCategory={toolProps.onCreateCategory} onSaveEventName={saveEventName} showToast={showToast}
                  family={family} setFamily={setFamily} cars={cars} setCars={setCars}
                  sourceRules={sourceRules} setSourceRules={setSourceRules} ratings={ratings} />
              ) : tab === "studio" ? (
                <StudioTab photos={visible} favs={favs} projects={projects} setProjects={setProjects} showToast={showToast}
                  recipes={v10.recipes || []} setRecipes={(r: any) => updateV10({ recipes: r })}
                  intent={studioIntent} prompts={prompts} ratings={ratings} setRatings={setRatings}
                  flags={flags} setFlags={setFlags} signature={signature} setSignature={setSignature}
                  onSavePrompt={(text: string) => addRecord("rawnaq_prompts", { text, savedAt: new Date().toISOString() }, setPrompts, "حُفظ الأمر في المكتبة")}
                  onDeletePrompt={(id: string) => removeRecord("rawnaq_prompts", id, setPrompts, "حُذف الأمر")} />
              ) : tab === "memories" ? (
                <>
                <MemoriesX photos={memoriesPhotos} allPhotos={visible} favs={favs} people={people} onOpen={setViewerId}
                  onPlay={playSubset} onFrame={() => setFrameOpen(true)}
                  onToggleExclude={(pr: Person) => savePerson({ ...pr, excludeFromMemories: !pr.excludeFromMemories })} />
                <MemoriesTab photos={memoriesPhotos} favCount={favs.size} capsules={capsules}
                  onPlay={(i: number) => playSubset([...memoriesPhotos.slice(i), ...memoriesPhotos.slice(0, i)])} onOpen={setViewerId}
                  onPlace={(place: string) => { setQuery(place); setCategory("all"); setTab("photos"); showToast(`صور ${place}`); }}
                  onCreateCapsule={(v: any) => addRecord("rawnaq_capsules", v, setCapsules, "أُنشئت الكبسولة")}
                  onDeleteCapsule={(id: string) => removeRecord("rawnaq_capsules", id, setCapsules, "حُذفت الكبسولة")} />
                </>
              ) : tab === "account" && settingsPage?.startsWith("v12:") ? (
                <AlbumInfinityHub ctx={ctx12} page={settingsPage} />
              ) : tab === "account" && (!settingsPage || settingsPage.startsWith("v10:") || settingsPage.startsWith("v11:")) ? (
                <Account10 v10={v10} updateV10={updateV10} settingsPage={settingsPage} settingsSection={settingsSection}
                  setSettingsPage={setSettingsPage} setSettingsSection={setSettingsSection} showToast={showToast}
                  theme={theme} material={material} glass={glass} setGlass={setGlass} allThemes={allThemes}
                  currentDesign10={currentDesign10} applyDesign10={applyDesign10} switchSpace10={switchSpace10}
                  applyMode10={applyMode10} visible={visible} people={people} favs={favs} vault={vault} hidden={hidden}
                  projects={projects} collections={collections} onOpen={setViewerId} onFav={favAction}
                  onMenu={(id: string) => { setMenuId(id); setConfirmDelete(false); }} onAssign={assignToPerson}
                  onOpenAlbum={openAlbum} onGoTab={setTab} onStudio={openStudio} onAssistant={() => setChatOpen(true)}
                  albumPhotos={albumPhotos} navCfg={navCfg} setNavCfg={setNavCfg} lightMode={lightMode} ctx={ctx11} />
              ) : (
                <SettingsHub {...{
                  settingsPage, setSettingsPage, theme, setTheme: (th: Theme) => applyTheme(th), applyTheme,
                  material, setMaterial, glass, setGlass, lightMode, setLightMode, privacy, setPrivacy,
                  visible, favs, vault, hidden, showVault, setShowVault, projects, glassPresets, setGlassPresets,
                  showToast, lang, setLang, welcomeCfg, setWelcomeCfg, perf, setPerf, usage, setUsage,
                  navSize, setNavSize, navAlpha, setNavAlpha, accountFocus, controlHidden, setControlHidden,
                  controlOrder, setControlOrder, allThemes, customThemes, setCustomThemes, themeFavs, setThemeFavs,
                  themeRecent, themeHistory, layoutEngine, setLayoutEngine, typo, setTypo, motion, setMotion,
                  navCfg, setNavCfg, themeSchedule, setThemeSchedule, dynamicTint, setDynamicTint,
                  people, guardian, setGuardian, lockedAlbums, setLockedAlbums, hiddenSections, setHiddenSections,
                  sourceRules, setSourceRules, prefs91, setPrefs91, collections, albumPhotos, placeOverrides,
                  viewMode, setViewMode, cols, setCols, setCategory, ratings,
                }}
                  onUnvault={async (id: string) => { await toggleSet("vault", id); showToast("أُخرجت من الخزنة"); }}
                  onOpenChat={() => setChatOpen(true)} onOpen={setViewerId} onGoTab={setTab} onGoAccount={goAccount}
                  onTool={openTool} onOpenAlbum={openAlbum} onOpenPerson={toolProps.onOpenPerson} onPlay={playSubset}
                  onStudio={openStudio}
                  onMoveRecovery={async (ids: string[]) => { for (const id of ids) if (!hidden.has(id)) await toggleSet("hidden", id); showToast(`نُقلت ${ids.length} إلى سلة الاسترداد`); }}
                  onRestore={async (id: string) => { await toggleSet("hidden", id); showToast("استُعيدت الصورة"); }}
                  onPurge={async (id: string) => { if (v10.guardian10?.originalProtection) { showToast("حماية الأصل مفعّلة — عطّلها من ذكاء التخزين قبل الحذف النهائي"); return; } if (!purged.has(id)) await toggleSet("purged", id); showToast("حُذفت نهائيًا من المعاينة"); }}
                  onClearClassification={clearClassification} onDeletePersonalData={deletePersonalData} ctx={ctx11} />
              )}
            </div>
            </RawnaqErrorBoundary>
          </main>

          {!chatOpen && viewerId === null && slideshow === null && (
            <button aria-label="مساعد رونق" onClick={() => setChatOpen(true)}
              className="glass-soft fixed z-40 start-4 min-[900px]:start-32 w-14 h-14 grid place-items-center"
              style={{ bottom: "calc(env(safe-area-inset-bottom) + 92px)", borderRadius: 999, animation: perfLite ? "none" : "orbFloat 3.6s ease-in-out infinite" }}>
              <Sparkles size={22} />
            </button>
          )}

          {/* floating liquid-glass capsule nav; side rail on tablet >=900px */}
          {!(navCfg.hideInViewer && (viewerId !== null || slideshow !== null)) && (
          <nav data-safe-area-sticky-top aria-label="التنقل الرئيسي" className="fixed z-[80] inset-x-4 sm:mx-auto min-[900px]:inset-x-auto min-[900px]:start-4 min-[900px]:top-[calc(var(--safe-area-inset-top)+8rem)] min-[900px]:bottom-auto min-[900px]:w-[88px]"
            style={{ bottom: "calc(env(safe-area-inset-bottom) + 14px)", transform: `scale(${navSize / 100})`, transformOrigin: "50% 100%", maxWidth: `min(${Math.round(28 * navCfg.width / 100)}rem, calc(100vw - 2rem))` }}>
            <div className="glass-nav px-1.5 min-[900px]:rounded-[36px]" style={{ paddingTop: 4 * navCfg.height / 100, paddingBottom: 4 * navCfg.height / 100, borderRadius: navCfg.radius >= 100 ? 999 : navCfg.radius }}>
              <div aria-hidden="true" className="nav-bubble glass-soft absolute top-1 bottom-1"
                style={{
                  width: "calc((100% - 12px)/5)",
                  [lang === "ar" ? "right" : "left"]: `calc(6px + (100% - 12px)/5 * ${tabIndex})`,
                  borderRadius: 999, zIndex: 2,
                  transform: navStretch ? `scaleX(${1 + .22 * (glass.elasticity ?? 100) / 100}) scaleY(.9)` : "scaleX(1.04) scaleY(1.02)",
                  transition: `right calc(.55s / var(--speedMul) / ${navCfg.bubbleSpeed / 100}) var(--ease), left calc(.55s / var(--speedMul) / ${navCfg.bubbleSpeed / 100}) var(--ease), transform calc(.45s / var(--speedMul)) var(--ease)`,
                } as React.CSSProperties} />
              <div className="relative grid grid-cols-5 min-[900px]:grid-cols-1 min-[900px]:gap-1" style={{ zIndex: 3 }}>
                {TABS.map((tb) => {
                  const Icon = tb.icon; const active = tab === tb.id && !albumView;
                  return (
                    <button key={tb.id} aria-label={t[tb.id]} aria-current={active ? "page" : undefined}
                      onClick={() => { if (Date.now() < suppressNavClick.current) return; setTab(tb.id); }}
                      onPointerDown={() => {
                        if (tb.id !== "account") return;
                        clearTimeout(longPressTimer.current);
                        longPressTimer.current = setTimeout(() => {
                          suppressNavClick.current = Date.now() + 600;
                          setAlbumView(null); setPersonView(null); setToolView(null);
                          setSettingsSection("v11"); setSettingsPage("v11:doctor"); setTabState("account");
                          showToast("ضغط مطوّل: System Doctor — وترس الترويسة يفتح الإعدادات دائمًا");
                        }, 560);
                      }}
                      onPointerUp={() => clearTimeout(longPressTimer.current)}
                      onPointerLeave={() => clearTimeout(longPressTimer.current)}
                      onContextMenu={(e) => { if (tb.id === "account") e.preventDefault(); }}
                      className={`py-1 min-[900px]:py-2.5 flex flex-col items-center gap-0.5 text-[10px] min-[900px]:text-[11px] leading-4 ${active ? "nav-item-active" : ""}`}
                      style={{ color: active ? "var(--navActive)" : "var(--navIdle)", fontWeight: active ? 700 : 400, borderRadius: 999 }}>
                      <Icon size={navCfg.icon} strokeWidth={v10.iconStyle === "sharp" ? 1.1 : v10.iconStyle === "filled" ? 2.4 : 1.9} fill={v10.iconStyle === "filled" && active ? "currentColor" : "none"} style={active ? { transform: "scale(1.12)" } : undefined} />
                      {navCfg.labels && t[tb.id]}
                    </button>
                  );
                })}
              </div>
            </div>
          </nav>
          )}
        </>
      )}

      {viewerId && (
        <Viewer photos={currentPerson ? albumPhotos("person:" + currentPerson.id) : albumView ? albumPhotos(albumView) : (filtered.length ? filtered : visible)} startId={viewerId} favs={favs} vault={vault}
          placeOverride={placeOverrides[viewerId] || ""} onSavePlace={(place: string) => savePlaceOverride(viewerId, place)}
          dynamicTint={dynamicTint} onToggleTint={() => { setDynamicTint(!dynamicTint); showToast(!dynamicTint ? "تلوين زجاج العارض بألوان الصورة مفعّل" : "تلوين العارض الديناميكي معطّل"); }}
          peopleNames={people.filter((pr) => pr.photoIds.includes(viewerId)).map((pr) => pr.name)}
          note={photoNotes[viewerId] || ""} welcomePhrase={welcomeCfg.phrase}
          onSaveNote={(text: string) => saveKeyedNote("rawnaq_photo_notes", "photoId", viewerId, text, noteRecs, setPhotoNotes)}
          onClose={() => setViewerId(null)} showToast={showToast} onFav={favAction}
          onVault={async (id: string) => { const on = await toggleSet("vault", id); showToast(on ? "قُفلت في الخزنة" : "أُخرجت من الخزنة"); if (on) setViewerId(null); }}
          onDelete={async (id: string) => { await deleteToRecovery(id); setViewerId(null); }}
          onStudio={(id: string) => { setViewerId(null); openStudio({ photoId: id }); }} />
      )}
      {menuId && (
        <PhotoMenu photo={PHOTOS.find((p) => p.id === menuId)!} isFav={favs.has(menuId)} inVault={vault.has(menuId)}
          confirmDelete={confirmDelete} setConfirmDelete={setConfirmDelete} onClose={() => setMenuId(null)}
          onFav={async () => { await toggleSet("fav", menuId); setMenuId(null); showToast("حُدّثت المفضلة"); }}
          onEdit={() => { setMenuId(null); openStudio({ photoId: menuId }); }}
          onInfo={() => { setMenuId(null); setViewerId(menuId); }}
          onVault={async () => { const on = await toggleSet("vault", menuId); setMenuId(null); showToast(on ? "قُفلت في الخزنة وأُخفيت من الشبكة" : "أُخرجت من الخزنة"); }}
          onDelete={async () => { await deleteToRecovery(menuId); setMenuId(null); }} />
      )}
      {chatOpen && (
        <AiChat photos={visible} favs={favs} onClose={() => setChatOpen(false)}
          onOpen={(id: string) => { setChatOpen(false); setViewerId(id); }}
          onFavBest={async (id: string) => { if (!favs.has(id)) await toggleSet("fav", id); showToast("فُضّلت أفضل صورة"); }}
          onApplyFilter={(preset: string) => { setChatOpen(false); openStudio({ preset }); showToast(`طُبّق فلتر ${preset} في الاستديو`); }}
          onClean={() => { setChatOpen(false); goAccount("clean"); }}
          onMirror={(a: string, b: string) => { setChatOpen(false); openStudio({ photoId: a, mirrorId: b }); }}
          onEnhance={(id: string) => { setChatOpen(false); openStudio({ photoId: id, enhance: true }); }}
          onCreateCollection={async (name: string, tag: string) => { await addRecord("rawnaq_collections", { name, tag, savedAt: new Date().toISOString() }, setCollections, `أُنشئت مجموعة «${name}»`); }}
          onOpenAlbum={(key: string) => { setChatOpen(false); setTabState("albums"); openAlbum(key); }}
          onConfirmDelete={async (id: string) => { await deleteToRecovery(id); }} />
      )}
      {slideshow !== null && (
        <Slideshow photos={slidePhotos || visible} index={slideshow} setIndex={setSlideshow} playing={slidePlaying} setPlaying={setSlidePlaying} onClose={() => { setSlideshow(null); setSlidePhotos(null); }} />
      )}
      {book && <MemoryBook title={book.title} photos={visible.filter((p) => book.photoIds.includes(p.id))} onClose={() => setBook(null)} onOpen={(id: string) => { setBook(null); setViewerId(id); }} />}
      {frameOpen && <SmartFrame photos={memoriesPhotos} favs={favs} onClose={() => setFrameOpen(false)} />}
      {toast && (
        <div className="fixed z-[70] inset-x-0 flex justify-center pointer-events-none px-4" style={{ bottom: "calc(env(safe-area-inset-bottom) + 104px)" }}>
          <div className="glass-nav px-4 py-2.5 text-sm anim-rise flex items-center gap-2"><Check size={16} />{toast}</div>
        </div>
      )}
    </div>
  );
}
function albumTitle(key: string) {
  if (key.startsWith("smart12:")) return "Smart Album";
  if (key.startsWith("fusion:")) return "Album Fusion";
  if (key.startsWith("sub:")) return "ألبوم فرعي";
  if (key.startsWith("smart:")) return SMART.find((s) => "smart:" + s.tag === key)?.name || "ألبوم ذكي";
  if (key.startsWith("source:")) return key.slice(7);
  if (key.startsWith("object:")) return key.slice(7);
  if (key.startsWith("place:")) return key.slice(6);
  if (key.startsWith("event:")) return EVENT_DEFS.find((e) => e.key === key.slice(6))?.name || "مناسبة";
  if (key.startsWith("trip:")) return "رحلة " + key.slice(5).split("|")[0];
  if (key === "archive") return "الأرشيف";
  if (key === "vault") return "الخزنة";
  if (key === "favorites") return "المفضلة";
  return key;
}
function albumTint(key: string) {
  if (key.startsWith("smart:")) return SMART.find((s) => "smart:" + s.tag === key)?.tint || "#fff";
  return ALBUMS.find((a) => a.name === key)?.tint || "#91B2FF";
}

/* ---------- glass lens mark ---------- */
function LensMark({ size = 38 }: { size?: number }) {
  return (
    <span className="relative shrink-0 grid place-items-center overflow-hidden text-white" style={{
      width: size, height: size, borderRadius: 999,
      background: "radial-gradient(circle at 32% 26%, rgba(255,255,255,.95), rgba(255,255,255,.28) 34%, rgba(255,255,255,.06) 62%, rgba(0,0,0,.35)), conic-gradient(from 210deg, rgba(255,120,120,.35), rgba(255,220,130,.3), rgba(130,255,200,.3), rgba(120,180,255,.4), rgba(220,140,255,.3), rgba(255,120,120,.35))",
      border: "1px solid rgba(255,255,255,.75)",
      boxShadow: "inset 0 2px 6px rgba(255,255,255,.8), inset 0 -8px 16px rgba(0,0,0,.35), 0 8px 22px rgba(0,0,0,.5)",
      backdropFilter: "blur(4px) saturate(170%)",
    }}>
      <Aperture size={size * .52} />
    </span>
  );
}

/* ---------- splash & welcome ---------- */
function Splash({ onSkip, welcomeCfg }: any) {
  const drops = [[-125, -95], [115, -115], [-145, 45], [145, 65], [-65, -155], [75, 145], [-115, 125], [0, -175]];
  const behind = [desertImg, seaImg, alulaImg, riyadhImg];
  return (
    <button onClick={onSkip} className="fixed inset-0 z-50 w-full text-white overflow-y-auto pt-[max(1rem,var(--safe-area-inset-top))] pb-8" style={{ background: "#000" }}>
      <span className="absolute inset-0 grid grid-cols-2 opacity-55">
        {behind.map((src, i) => <img key={i} src={src} alt="" className="w-full h-full object-cover" />)}
      </span>
      <span className="absolute inset-0" style={{ background: `radial-gradient(760px 560px at 50% 42%, hsla(${welcomeCfg.hue} 80% 55% / .28), rgba(0,0,0,.88) 82%)` }} />
      <span className="relative min-h-full flex flex-col items-center justify-center px-6">
        <span className="relative w-48 h-48 grid place-items-center">
          {welcomeCfg.anim && drops.map(([dx, dy], i) => (
            <span key={i} className="absolute w-5 h-5 rounded-full" style={{
              ["--dx" as any]: `${dx}px`, ["--dy" as any]: `${dy}px`,
              background: "radial-gradient(circle at 32% 28%, #fff, rgba(255,255,255,.35) 48%, rgba(255,255,255,.05))",
              border: "1px solid rgba(255,255,255,.8)", boxShadow: "0 0 20px rgba(255,255,255,.35), inset 0 -4px 8px rgba(0,0,0,.25)",
              backdropFilter: "blur(3px) saturate(180%)",
              animation: `dropIn 1.5s ${i * 0.09}s cubic-bezier(.22,1.3,.36,1) both`,
            }} />
          ))}
          <span className="relative w-40 h-40 rounded-full grid place-items-center overflow-hidden" style={{
            background: "radial-gradient(circle at 34% 26%, rgba(255,255,255,.9), rgba(255,255,255,.22) 36%, rgba(255,255,255,.04) 64%, rgba(0,0,0,.3)), conic-gradient(from 200deg, rgba(255,120,120,.4), rgba(255,220,130,.35), rgba(130,255,200,.35), rgba(120,180,255,.45), rgba(220,140,255,.35), rgba(255,120,120,.4))",
            border: "1.5px solid rgba(255,255,255,.9)",
            boxShadow: "inset 0 3px 12px rgba(255,255,255,.85), inset 0 -22px 40px rgba(0,0,0,.4), inset 14px 0 30px rgba(255,120,120,.14), inset -14px 0 30px rgba(110,180,255,.16), 0 30px 80px rgba(0,0,0,.7)",
            backdropFilter: "blur(5px) saturate(190%) brightness(1.1)",
            animation: welcomeCfg.anim ? "lensPulse 2.6s ease-in-out infinite" : "none",
          }}>
            <span className="absolute inset-0" style={{ background: "conic-gradient(from 0deg, transparent 0deg, rgba(255,255,255,.5) 38deg, transparent 80deg, transparent 190deg, rgba(255,255,255,.28) 228deg, transparent 270deg)", animation: welcomeCfg.anim ? "specSweep 5s linear infinite" : "none" }} />
            <span className="absolute rounded-full" style={{ inset: "17%", border: "1px solid rgba(255,255,255,.55)", boxShadow: "inset 0 2px 8px rgba(255,255,255,.6)" }} />
            <span className="absolute rounded-full" style={{ inset: "31%", border: "1px solid rgba(255,255,255,.4)" }} />
            <Aperture size={46} />
          </span>
        </span>
        <span className="font-display text-6xl mt-8 anim-rise block" style={{ animationDelay: ".7s", textShadow: "0 4px 34px rgba(0,0,0,.9)" }}>رَوْنَق</span>
        <span className="mt-2 text-base anim-rise block" style={{ animationDelay: ".95s" }}>{welcomeCfg.phrase}</span>
        <span className="text-xs opacity-80 mt-1">12.0 · ALBUM INFINITY · {THEMES.length} قالبًا · {MATERIALS.length} خامة زجاج · {ALBUM_DESIGNS_12.length} تصميم ألبوم</span>
        <span className="glass-nav mt-8 px-4 py-2 text-xs anim-fade" style={{ animationDelay: "1.25s" }}>اضغط للتخطي</span>
      </span>
    </button>
  );
}
function Welcome({ step, setStep, theme, setTheme, material, setMaterial, lang, setLang, onDone }: any) {
  const steps = [
    { title: "مرحبًا بك في رَوْنَق", body: "ذكرياتك تستحق الأفضل — زجاج سائل نقي فوق أسود AMOLED، وألوان صورك تنكسر فعليًا داخل كل سطح زجاجي أثناء التمرير.", img: desertImg },
    { title: "استديو يفهم صورك", body: "ابحث بوصف طبيعي مثل «صور البحر» أو «الغروب»، وحرّر بفلاتر سينمائية وأدوات احترافية دون المساس بالأصل.", img: seaImg },
    { title: "اختر عالمك الزجاجي", body: `اختر خامة الزجاج والقالب اللوني واللغة الآن، ويمكنك دمج ${MATERIALS.length} خامة مع ${THEMES.length} قالبًا مصنفة بالعائلات اللونية وضبط الانكسار والسماكة لاحقًا من إعدادات حسابي المنظمة.`, img: alulaImg },
  ];
  const s = steps[step];
  return (
    <div className="relative min-h-[calc(100dvh-var(--safe-area-inset-top))] flex items-center justify-center px-4 py-8 overflow-hidden text-white">
      <img src={s.img} alt="" className="absolute inset-0 w-full h-full object-cover opacity-50 kenburns" />
      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, #000 12%, transparent 60%, rgba(0,0,0,.55))" }} />
      <div className="glass relative max-w-md w-full overflow-hidden anim-rise" key={step}>
        <div className="relative h-44">
          <img src={s.img} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,.85), transparent 55%)" }} />
          <span className="absolute bottom-3 start-4 flex items-center gap-2.5"><LensMark size={34} /><span className="font-display text-3xl">رَوْنَق</span></span>
        </div>
        <div className="p-5">
          <h1 className="text-2xl font-bold">{s.title}</h1>
          <p className="mt-2 text-sm leading-7 opacity-90">{s.body}</p>
          {step === 2 && (
            <>
              <div className="flex gap-2 mt-4">
                {(["ar", "en"] as Lang[]).map((lg) => (
                  <button key={lg} onClick={() => setLang(lg)} className="glass-soft px-4 py-2 text-sm" style={{ borderRadius: 999, outline: lang === lg ? "2px solid #fff" : "none", outlineOffset: 2 }}>{lg === "ar" ? "العربية RTL" : "English LTR"}</button>
                ))}
              </div>
              <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
                {MATERIALS.slice(0, 8).map((m) => (
                  <button key={m.name} onClick={() => setMaterial(m)} className="glass-soft shrink-0 px-3.5 py-2 text-xs" style={{ borderRadius: 999, outline: material.name === m.name ? "2px solid #fff" : "none", outlineOffset: 2 }}>{m.ar}</button>
                ))}
              </div>
              <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
                {THEMES.slice(0, 8).map((th) => (
                  <button key={th.name} onClick={() => setTheme(th)} aria-label={th.name} className="shrink-0 w-10 h-10 rounded-full"
                    style={{ background: `radial-gradient(circle at 32% 28%, ${th.light}, ${th.primary} 60%, ${th.bg})`, outline: theme.name === th.name ? "2px solid #fff" : "1px solid #fff4", outlineOffset: 2 }} />
                ))}
              </div>
            </>
          )}
          <div className="flex items-center justify-between mt-6">
            <button onClick={onDone} className="text-sm opacity-80 px-2 py-2">تخطي</button>
            <div className="flex gap-1.5">
              {steps.map((_, i) => <span key={i} className="h-1.5 rounded-full transition-all" style={{ width: i === step ? 22 : 7, background: i === step ? "#fff" : "#fff4" }} />)}
            </div>
            <button onClick={() => step < 2 ? setStep(step + 1) : onDone()} className="glass-soft px-5 py-2.5 font-bold text-sm flex items-center gap-1.5" style={{ borderRadius: 999 }}>
              {step < 2 ? "التالي" : "ابدأ"} <ArrowLeft size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- photo card / grids ---------- */
function PhotoCard({ photo, fav, cls, style, minimal, big, onOpen, onMenu, onFav }: any) {
  return (
    <div className={`relative overflow-hidden group ${cls || ""}`} style={{ borderRadius: minimal ? 6 : "calc(var(--radius)*.72)", ...style }}>
      <button onClick={() => onOpen(photo.id)} className="block w-full h-full" aria-label={photo.title}>
        <img src={photo.src} alt={photo.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
          style={{ objectPosition: photo.pos, filter: photo.base }} />
      </button>
      {!minimal && <div className="absolute inset-x-0 bottom-0 h-14 pointer-events-none" style={{ background: "linear-gradient(to top, rgba(0,0,0,.72), transparent)" }} />}
      {photo.kind === "video" && (
        <span className="absolute top-2 start-2 glass-soft px-2 py-1 text-[10px] flex items-center gap-1 text-white" style={{ borderRadius: 999 }}>
          <Play size={11} />{photo.duration}
        </span>
      )}
      {photo.edited && <span className="absolute top-2 end-10 glass-soft px-2 py-1 text-[10px] text-white" style={{ borderRadius: 999 }}>معدلة</span>}
      {!minimal && <span className={`absolute bottom-2 start-2.5 end-12 text-white font-medium truncate pointer-events-none ${big ? "font-display text-3xl" : "text-[11px]"}`} style={{ textShadow: "0 1px 8px #000" }}>{photo.title}</span>}
      <button aria-label="المفضلة" onClick={() => onFav(photo.id)} className="absolute top-2 end-2 glass-soft p-1.5" style={{ borderRadius: 999 }}>
        <Heart size={15} fill={fav ? "#fb7185" : "none"} color={fav ? "#fb7185" : "#fff"} />
      </button>
      {!minimal && <button aria-label="خيارات الصورة" onClick={() => onMenu(photo.id)} className="absolute bottom-1 end-1 p-1.5 text-white"><MoreVertical size={16} /></button>}
    </div>
  );
}
function PhotoGrid({ list, favs, viewMode, cols, featured, onOpen, onMenu, onFav }: any) {
  const card = (photo: Photo, cls: string, extra: any = {}) => (
    <PhotoCard key={photo.id} photo={photo} fav={favs.has(photo.id)} cls={cls} {...extra} {...{ onOpen, onMenu, onFav }} />
  );
  if (viewMode === "masonry") return (
    <div className="gap-2" style={{ columns: cols }}>
      {list.map((photo: Photo, i: number) => (
        <div key={photo.id} className="mb-2 break-inside-avoid">{card(photo, ["aspect-[3/4]", "aspect-square", "aspect-[4/5]", "aspect-[3/5]"][i % 4])}</div>
      ))}
    </div>
  );
  if (viewMode === "editorial") return (
    <div className="grid sm:grid-cols-2 gap-2.5">
      {list.map((photo: Photo, i: number) => card(photo, i % 3 === 0 ? "aspect-[16/10] sm:col-span-2" : "aspect-[4/3]"))}
    </div>
  );
  if (viewMode === "immersive") return (
    <div className="space-y-3 max-w-2xl mx-auto">{list.map((photo: Photo) => card(photo, "aspect-[4/5] sm:aspect-[16/10]", { big: true }))}</div>
  );
  if (viewMode === "cinema") return (
    <div className="grid sm:grid-cols-2 gap-2.5">{list.map((photo: Photo) => card(photo, "aspect-[21/9]"))}</div>
  );
  if (viewMode === "minimal") return (
    <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
      {list.map((photo: Photo) => card(photo, "aspect-square", { minimal: true }))}
    </div>
  );
  if (viewMode === "timeline") {
    const groups = new Map<string, Photo[]>();
    list.forEach((photo: Photo) => { const k = monthKey(photo.date); groups.set(k, [...(groups.get(k) || []), photo]); });
    return (
      <div className="space-y-5">
        {[...groups.entries()].map(([k, items]) => (
          <div key={k}>
            <p className="font-bold mb-2 px-1 flex items-center gap-2"><History size={16} />{k} <span className="text-xs opacity-70 font-normal">{items.length} صورة</span></p>
            <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
              {items.map((photo) => card(photo, "aspect-square"))}
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (viewMode === "filmstrip") {
    const rows: Photo[][] = [];
    for (let i = 0; i < list.length; i += 6) rows.push(list.slice(i, i + 6));
    return (
      <div className="space-y-3">
        {rows.map((row, ri) => (
          <div key={ri} className="film-strip rounded-2xl px-3 py-4 flex gap-2.5 overflow-x-auto no-scrollbar">
            {row.map((photo) => (
              <div key={photo.id} className="shrink-0 w-36 sm:w-44">{card(photo, "aspect-[3/4]")}</div>
            ))}
          </div>
        ))}
      </div>
    );
  }
  if (viewMode === "magazine") return (
    <div className="grid grid-cols-2 gap-2.5">
      {list.map((photo: Photo, i: number) => card(photo,
        i === 0 ? "aspect-[16/10] col-span-2" : i % 5 === 3 ? "aspect-[3/4] row-span-2 h-full" : "aspect-[4/3]",
        { big: i === 0 }))}
    </div>
  );
  /* 12.0 extra gallery layouts (18 total) — each a different structure */
  if (viewMode === "polaroid") return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">{list.map((photo: Photo, i: number) => (
      <div key={photo.id} className="bg-white p-2 pb-8 shadow-2xl" style={{ transform: `rotate(${i % 2 ? 2.2 : -2.2}deg)`, borderRadius: 4 }}>{card(photo, "aspect-square", { minimal: true })}</div>))}</div>
  );
  if (viewMode === "bento") return (
    <div className="grid grid-cols-4 gap-2" style={{ gridAutoRows: "92px" }}>{list.map((photo: Photo, i: number) => card(photo, "h-full", { style: { gridColumn: i % 5 === 0 ? "span 2" : "span 1", gridRow: i % 5 === 0 ? "span 2" : i % 5 === 3 ? "span 2" : "span 1" } }))}</div>
  );
  if (viewMode === "collage") return (
    <div className="grid grid-cols-6 gap-1.5">{list.map((photo: Photo, i: number) => card(photo, i % 4 === 0 ? "aspect-[4/3]" : "aspect-square", { style: { gridColumn: `span ${[4, 2, 2, 3][i % 4]}` } }))}</div>
  );
  if (viewMode === "stack") return (
    <div className="space-y-6">{[0, 1, 2].map((r) => (
      <div key={r} className="relative h-64 max-w-md mx-auto">{list.slice(r * 4, r * 4 + 4).map((photo: Photo, i: number) => (
        <div key={photo.id} className="absolute inset-x-6 top-0" style={{ transform: `rotate(${(i - 1.5) * 5}deg) translateY(${i * 7}px)`, zIndex: i }}>{card(photo, "aspect-[4/3]")}</div>))}</div>))}</div>
  );
  if (viewMode === "panorama") return (
    <div className="space-y-2">{list.map((photo: Photo) => card(photo, "aspect-[32/9]"))}</div>
  );
  if (viewMode === "diamond") return (
    <div className="grid grid-cols-3 gap-3 px-4">{list.map((photo: Photo) => card(photo, "aspect-square", { style: { clipPath: "polygon(50% 0,100% 50%,50% 100%,0 50%)", borderRadius: 0 } }))}</div>
  );
  if (viewMode === "dual") return (
    <div className="grid grid-cols-2 gap-0 max-w-2xl mx-auto" style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,.3)" }}>{list.map((photo: Photo) => card(photo, "aspect-[3/4]", { style: { borderRadius: 0 } }))}</div>
  );
  if (viewMode === "spotlight") return (
    <div>{list[0] && card(list[0], "aspect-[16/10]", { big: true })}
      <div className="flex gap-2 overflow-x-auto no-scrollbar mt-2 pb-1">{list.slice(1).map((photo: Photo) => (
        <div key={photo.id} className="shrink-0 w-28">{card(photo, "aspect-square")}</div>))}</div></div>
  );
  if (viewMode === "wall") return (
    <div className="grid grid-cols-5 sm:grid-cols-7 gap-0 -mx-3 sm:-mx-4">{list.map((photo: Photo) => card(photo, "aspect-square", { minimal: true, style: { borderRadius: 0 } }))}</div>
  );
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
      {list.map((photo: Photo, i: number) => card(photo,
        featured && i === 0 ? "aspect-[16/10]" : "aspect-square",
        featured && i === 0 ? { style: { gridColumn: "1 / -1" } } : {}))}
    </div>
  );
}

/* ---------- photos home ---------- */
function PhotosTab(p: any) {
  const [modeMenu, setModeMenu] = useState(false);
  const hour = new Date().getHours();
  const t = L[p.lang as Lang];
  const greeting = (hour < 12 ? t.morning : hour < 18 ? t.day : t.evening) + (p.welcomeCfg.name ? `، ${p.welcomeCfg.name}` : "");
  return (
    <section>
      <div className="flex items-end justify-between gap-3 px-1 flex-wrap">
        <div>
          <p className="text-xl font-bold">{greeting}</p>
          <p className="text-xs opacity-70 mt-0.5">{p.filtered.length} {t.inView} · {p.welcomeCfg.phrase}</p>
        </div>
        <div className="flex items-center gap-2 relative">
          <button onClick={() => p.onTool("searchx")} className="glass-soft px-3.5 py-2.5 text-xs flex items-center gap-2" style={{ borderRadius: 999 }}>
            <Sparkles size={15} /> Search X
          </button>
          <button onClick={() => setModeMenu(!modeMenu)} className="glass-soft px-3.5 py-2.5 text-xs flex items-center gap-2" style={{ borderRadius: 999 }} aria-label={t.viewModes}>
            <LayoutGrid size={15} /><span dir="ltr">{VIEW_MODES.find((m) => m.id === p.viewMode)?.label}</span>
          </button>
          <div className="glass-soft flex items-center gap-1 px-1.5 py-1" style={{ borderRadius: 999 }}>
            <button aria-label="أعمدة أقل" onClick={() => p.setCols(Math.max(2, p.cols - 1))} className="w-7 h-7 grid place-items-center font-bold">−</button>
            <span className="text-xs min-w-12 text-center">{p.cols} {t.columns}</span>
            <button aria-label="أعمدة أكثر" onClick={() => p.setCols(Math.min(5, p.cols + 1))} className="w-7 h-7 grid place-items-center font-bold">+</button>
          </div>
          {modeMenu && (
            <div className="glass absolute top-12 end-0 z-30 p-2 w-52 anim-sheet">
              {VIEW_MODES.map((m) => (
                <button key={m.id} onClick={() => { p.setViewMode(m.id); setModeMenu(false); }}
                  className="w-full text-start px-3 py-2.5 text-sm flex items-center justify-between" style={{ borderRadius: 14, background: p.viewMode === m.id ? "rgba(255,255,255,.25)" : "transparent" }}>
                  <span dir="ltr">{m.label}</span>{p.viewMode === m.id && <Check size={15} />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="sticky z-20 -mx-1 px-1 py-2.5" style={{ top: "calc(var(--safe-area-inset-top) + 58px)" }}>
        <div className="glass-nav flex items-center gap-1 p-1.5 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((c) => (
            <button key={c.id} onClick={() => p.setCategory(c.id)} className="shrink-0 px-4 py-2 text-sm transition-all"
              style={{
                borderRadius: 999, fontWeight: p.category === c.id ? 700 : 400,
                background: p.category === c.id ? "rgba(255,255,255,.30)" : "transparent",
                boxShadow: p.category === c.id ? "inset 0 1px 0 rgba(255,255,255,.95), inset 0 -6px 14px rgba(255,255,255,.12), 0 6px 18px rgba(0,0,0,.35)" : "none",
              }}>{p.lang === "ar" ? c.ar : c.en}</button>
          ))}
          {p.albumFilter && (
            <button onClick={() => p.setAlbumFilter(null)} className="shrink-0 px-3.5 py-2 text-sm flex items-center gap-1" style={{ borderRadius: 999, background: "rgba(255,255,255,.22)" }}>
              {albumTitle(p.albumFilter)} <X size={13} />
            </button>
          )}
        </div>
      </div>

      <div className="glass-nav flex items-center gap-2 px-4 py-0.5 mb-3">
        <Search size={18} className="shrink-0 opacity-90" />
        <input value={p.query} onChange={(e) => p.setQuery(e.target.value)} placeholder={t.search}
          className="bg-transparent flex-1 py-3 outline-none text-sm min-w-0" />
        {p.query && <button aria-label="مسح البحث" onClick={() => p.setQuery("")}><X size={17} /></button>}
      </div>

      {p.filtered.length === 0 ? (
        <div className="glass mt-4 p-8 text-center">
          <p className="font-bold">لا نتائج مطابقة</p>
          <button onClick={() => { p.setQuery(""); p.setAlbumFilter(null); p.setCategory("all"); }} className="glass-soft mt-3 px-4 py-2 text-sm font-bold" style={{ borderRadius: 999 }}>عرض كل الصور</button>
        </div>
      ) : (
        <PhotoGrid list={p.filtered} favs={p.favs} viewMode={p.viewMode} cols={p.cols}
          featured={!p.query && !p.albumFilter && p.category === "all"}
          onOpen={p.onOpen} onMenu={p.onMenu} onFav={p.onFav} />
      )}
    </section>
  );
}

/* ---------- albums tab: classic + source intelligence + smart + collections ---------- */
function AlbumsTabLegacy({ lang, albumPhotos, collections, onOpenAlbum }: any) {
  const t = L[lang as Lang];
  const coverOf = (key: string) => albumPhotos(key)[0] || PHOTOS[0];
  const albumCard = (key: string, name: string, tint: string, Icon?: any) => {
    const cover = coverOf(key);
    return (
      <button key={key} onClick={() => onOpenAlbum(key)} className="relative overflow-hidden text-start group" style={{ borderRadius: "calc(var(--radius)*1.05)" }}>
        <img src={cover.src} alt={name} className="w-full h-36 sm:h-44 object-cover group-hover:scale-110 transition duration-700" style={{ objectPosition: cover.pos, filter: cover.base }} />
        <span className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,.82), transparent 58%)" }} />
        {Icon && <span className="absolute top-2.5 start-2.5 glass-soft p-2" style={{ borderRadius: 999, color: tint }}><Icon size={16} /></span>}
        <span className="absolute bottom-3 start-3.5 end-3 text-white">
          <span className="block font-bold">{name}</span>
          <span className="block text-xs opacity-85">{albumPhotos(key).length} صورة</span>
        </span>
      </button>
    );
  };
  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-bold mb-2 px-1">{t.classic}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {ALBUMS.map((a) => albumCard(a.name, a.name, a.tint, a.icon))}
        </div>
      </div>
      <div>
        <h2 className="font-bold mb-2 px-1 flex items-center gap-2"><Layers size={17} />{t.sources} · Source Intelligence</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {SOURCES.map((s) => albumCard("source:" + s, s, "#91B2FF"))}
        </div>
      </div>
      <div>
        <h2 className="font-bold mb-2 px-1 flex items-center gap-2"><Sparkles size={17} />{t.smart}</h2>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
          {SMART.map((s) => (
            <button key={s.name} onClick={() => onOpenAlbum("smart:" + s.tag)}
              className="glass-soft shrink-0 px-4 py-2.5 text-sm flex items-center gap-2" style={{ borderRadius: 999 }}>
              <Sparkles size={15} style={{ color: s.tint }} />{s.name}
              <span className="text-xs opacity-70">{albumPhotos("smart:" + s.tag).length}</span>
            </button>
          ))}
        </div>
      </div>
      {collections.length > 0 && (
        <div>
          <h2 className="font-bold mb-2 px-1">{t.myCollections}</h2>
          <div className="flex gap-2 flex-wrap">
            {collections.map((c: any) => (
              <button key={c.id} onClick={() => onOpenAlbum("smart:" + c.tag)} className="glass-soft px-4 py-2.5 text-sm flex items-center gap-2" style={{ borderRadius: 999 }}>
                <FolderHeart size={15} />{c.name}<span className="text-xs opacity-70">{albumPhotos("smart:" + c.tag).length}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

/* ---------- album screen ---------- */
function AlbumScreenLegacy({ albumKey, title, photos, favs, note, locked, onToggleLock, onSaveNote, onBack, onOpen, onMenu, onFav, onPlay }: any) {
  const [q, setQ] = useState("");
  const [noteDraft, setNoteDraft] = useState(note);
  const [unlocked, setUnlocked] = useState(false);
  useEffect(() => { setNoteDraft(note); setUnlocked(false); setQ(""); }, [albumKey, note]);
  const cover: Photo = photos[0] || PHOTOS[0];
  const tint = albumTint(albumKey);
  const list = q ? photos.filter((x: Photo) => norm(x.title + " " + x.tags.join(" ") + " " + x.place).includes(norm(q))) : photos;
  const totalMB = photos.reduce((a: number, x: Photo) => a + x.size, 0);
  const videos = photos.filter((x: Photo) => x.kind === "video").length;
  const places = [...new Set(photos.map((x: Photo) => x.place))];
  return (
    <section>
      <div className="relative overflow-hidden" style={{ borderRadius: "calc(var(--radius)*1.15)" }}>
        <img src={cover.src} alt={title || albumTitle(albumKey)} className="w-full h-64 sm:h-80 object-cover hero-expand" style={{ objectPosition: cover.pos, filter: cover.base }} />
        <div className="absolute inset-0" style={{ background: `linear-gradient(to top, rgba(0,0,0,.88), transparent 55%), radial-gradient(420px 200px at 85% 100%, ${tint}44, transparent 70%)` }} />
        <button onClick={onBack} className="absolute top-3 start-3 glass-soft px-3.5 py-2 text-sm flex items-center gap-1.5 text-white" style={{ borderRadius: 999 }}>
          <ChevronRight size={16} /> رجوع
        </button>
        <button onClick={onToggleLock} aria-label="قفل الألبوم" className="absolute top-3 end-3 glass-soft p-2.5 text-white" style={{ borderRadius: 999, color: locked ? tint : "#fff" }}>
          <Lock size={17} />
        </button>
        <div className="absolute bottom-4 start-4 end-4 flex items-end justify-between gap-3 text-white">
          <div className="min-w-0">
            <p className="font-display text-4xl truncate" style={{ textShadow: "0 3px 24px #000" }}>{title || albumTitle(albumKey)}</p>
            <p className="text-sm opacity-90 mt-1">{photos.length} صورة · {videos} فيديو · {totalMB.toFixed(1)} MB{places.length ? ` · ${places.join("، ")}` : ""}</p>
          </div>
          <button onClick={onPlay} className="glass-soft px-4 py-2.5 text-sm font-bold flex items-center gap-2 shrink-0 text-white" style={{ borderRadius: 999 }}>
            <Play size={16} /> تشغيل
          </button>
        </div>
      </div>
      {locked && !unlocked ? (
        <div className="glass mt-3 p-8 text-center">
          <Lock size={30} className="mx-auto" style={{ color: tint }} />
          <p className="font-bold mt-3">هذا الألبوم مقفل تنظيميًا</p>
          <p className="text-xs opacity-75 mt-1">قفل واجهة في المعاينة فقط — ليس تشفيرًا ولا بصمة.</p>
          <button onClick={() => setUnlocked(true)} className="glass-soft mt-4 px-5 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>فتح الألبوم</button>
        </div>
      ) : (
        <>
          <div className="glass-nav flex items-center gap-2 px-4 py-0.5 mt-3">
            <Search size={17} className="shrink-0 opacity-90" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث داخل الألبوم…" className="bg-transparent flex-1 py-3 outline-none text-sm min-w-0" />
            {q && <button aria-label="مسح" onClick={() => setQ("")}><X size={16} /></button>}
          </div>
          <div className="mt-3">
            {list.length === 0
              ? <p className="glass-soft px-4 py-3 text-sm opacity-85">لا صور مطابقة داخل هذا الألبوم.</p>
              : <PhotoGrid list={list} favs={favs} viewMode="classic" cols={3} featured={false} onOpen={onOpen} onMenu={onMenu} onFav={onFav} />}
          </div>
          <AlbumAssistant photos={photos} favs={favs} onOpen={onOpen} onPlay={onPlay} />
          <div className="glass p-4 mt-4">
            <p className="font-bold text-sm mb-2">ملاحظات الألبوم</p>
            <textarea value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} rows={2} placeholder="اكتب ملاحظة عن هذا الألبوم…"
              className="glass-soft w-full px-3.5 py-3 text-sm outline-none bg-transparent resize-none" />
            <button onClick={() => onSaveNote(noteDraft)} className="glass-soft mt-2 px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.28)" }}>حفظ الملاحظة</button>
          </div>
        </>
      )}
    </section>
  );
}

/* ================= 12.0 ALBUM INFINITY ================= */
const ALBUM_DESIGNS_12: [string, string, string][] = [
  ["liquid-cards", "Liquid Cards", "بطاقات سائلة"], ["cinema", "Cinema", "سينمائي"],
  ["magazine", "Magazine", "مجلة"], ["masonry", "Masonry", "بناء حر"],
  ["classic-grid", "Classic Grid", "شبكة كلاسيكية"], ["people-circles", "People Circles", "دوائر الأشخاص"],
  ["cover-flow", "Cover Flow 3D", "تدفق ثلاثي"], ["polaroid", "Polaroid", "بولارويد"],
  ["minimal-list", "Minimal List", "قائمة بسيطة"], ["museum", "Museum", "متحف"],
  ["bento", "Bento", "بينتو"], ["film-strip", "Film Strip", "شريط فيلم"],
  ["timeline", "Timeline", "خط زمني"], ["photo-book", "Photo Book", "كتاب صور"],
  ["immersive", "Immersive", "غامر"], ["glass-stack", "Glass Stack", "كومة زجاجية"],
  ["collage", "Collage", "كولاج"], ["glass-folders", "Glass Folders", "مجلدات زجاجية"],
  ["luxury", "Luxury", "فاخر"], ["compact", "Compact", "مدمج"],
  ["infinity-wall", "Infinity Wall", "جدار لا نهائي"], ["royal-frame", "Royal Frame", "إطار ملكي"],
  ["crystal-layers", "Crystal Layers", "طبقات كريستال"], ["gallery-shelf", "Gallery Shelf", "رف معرض"],
  ["panorama", "Panorama", "بانوراما"], ["diamond-grid", "Diamond Grid", "شبكة ألماس"],
  ["editorial-x", "Editorial X", "تحريري X"], ["dual-view", "Dual View", "عرض مزدوج"],
  ["memory-tiles", "Memory Tiles", "بلاط ذكريات"], ["spotlight", "Spotlight", "تسليط ضوء"],
];
const COVER_STYLES_12: [string, string][] = [
  ["glass", "زجاجي شفاف"], ["3d", "ثلاثي الأبعاد"], ["cinema", "سينمائي"], ["metal", "معدني ملكي"],
  ["multi", "متعدد الصور"], ["living", "متحرك Living"], ["dynamic", "ديناميكي"], ["arabic", "بخط عربي"],
  ["gradient", "بتدرج لوني"], ["photo-colors", "من ألوان الصور"], ["book", "كتاب صور"], ["luxury-frame", "إطار فاخر"],
];
const downloadText12 = (name: string, text: string) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
};
function SelectTile12({ photo, selected, onToggle, dragRef }: any) {
  return (
    <button aria-pressed={selected} aria-label={`تحديد ${photo.title}`}
      onPointerDown={(e) => { dragRef.current = true; onToggle(photo.id); e.preventDefault(); }}
      onPointerEnter={(e) => { if (dragRef.current && e.buttons) onToggle(photo.id, true); }}
      className="relative block w-full h-full overflow-hidden" style={{ borderRadius: 16, outline: selected ? "3px solid #fff" : "1px solid rgba(255,255,255,.3)", outlineOffset: -1 }}>
      <img src={photo.src} alt={photo.title} draggable={false} className="w-full h-full object-cover" style={{ objectPosition: photo.pos, filter: photo.base, opacity: selected ? .75 : 1 }} />
      <span className="absolute top-2 end-2 w-7 h-7 grid place-items-center text-white" style={{ borderRadius: 999, background: selected ? "rgba(53,76,182,.9)" : "rgba(0,0,0,.45)", border: "1.5px solid #fff" }}>
        {selected && <Check size={16} />}
      </span>
      <span className="absolute bottom-1.5 start-2 end-2 text-[11px] text-white truncate text-start" style={{ textShadow: "0 1px 8px #000" }}>{photo.title}</span>
    </button>
  );
}
/* 30 album designs — structurally different layouts, not colour swaps */
function AlbumDesignGrid({ design, list, favs, cfg, onOpen, onMenu, onFav, selectMode, selected, onToggleSelect }: any) {
  const dragRef = useRef(false);
  useEffect(() => { const up = () => { dragRef.current = false; }; window.addEventListener("pointerup", up); return () => window.removeEventListener("pointerup", up); }, []);
  const cols = Math.max(1, Math.min(6, cfg?.columns || 3));
  const gap = cfg?.gap ?? 8, radius = cfg?.radius ?? 18;
  const card = (photo: Photo, cls: string, extra: any = {}) => selectMode
    ? <div key={photo.id} className={cls} style={extra.style}><SelectTile12 photo={photo} selected={selected.has(photo.id)} onToggle={onToggleSelect} dragRef={dragRef} /></div>
    : <PhotoCard key={photo.id} photo={photo} fav={favs.has(photo.id)} cls={cls} {...extra}
        style={{ borderRadius: radius, ...(extra.style || {}) }} {...{ onOpen, onMenu, onFav }} />;
  const grid = (c: number, cls: string, g = gap) => (
    <div className="grid" style={{ gridTemplateColumns: `repeat(${c},minmax(0,1fr))`, gap: g }}>{list.map((p: Photo) => card(p, cls))}</div>
  );
  switch (design) {
    case "cinema": return <div className="space-y-2.5 max-w-3xl mx-auto">{list.map((p: Photo) => card(p, "aspect-[21/9]", { style: { borderRadius: 6, boxShadow: "inset 0 18px 0 #000, inset 0 -18px 0 #000" } }))}</div>;
    case "magazine": return <div className="grid grid-cols-2" style={{ gap }}>{list.map((p: Photo, i: number) => card(p, i % 3 === 0 ? "aspect-[16/10]" : "aspect-[4/3]", { big: i === 0, style: i % 3 === 0 ? { gridColumn: "span 2" } : {} }))}</div>;
    case "masonry": return <div style={{ columns: cols, columnGap: gap }}>{list.map((p: Photo, i: number) => <div key={p.id} className="break-inside-avoid" style={{ marginBottom: gap }}>{card(p, ["aspect-[3/4]", "aspect-square", "aspect-[4/5]", "aspect-[3/5]"][i % 4])}</div>)}</div>;
    case "classic-grid": return grid(cols, "aspect-square", Math.min(gap, 4));
    case "people-circles": return <div className="grid grid-cols-4 sm:grid-cols-5" style={{ gap: gap + 6 }}>{list.map((p: Photo) => card(p, "aspect-square", { minimal: true, style: { borderRadius: 999, border: "2px solid rgba(255,255,255,.7)" } }))}</div>;
    case "cover-flow": return (
      <div className="flex overflow-x-auto no-scrollbar py-8 px-10" style={{ perspective: 900 }}>
        {list.map((p: Photo, i: number) => <div key={p.id} className="shrink-0 w-44 sm:w-56 -ms-8 first:ms-0" style={{ transform: `rotateY(${i % 2 ? -24 : 24}deg) scale(${i === 0 ? 1.06 : .94})`, zIndex: list.length - i }}>{card(p, "aspect-[3/4]")}</div>)}
      </div>);
    case "polaroid": return <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 px-1">{list.map((p: Photo, i: number) => (
      <div key={p.id} className="bg-white p-2 pb-9 shadow-2xl" style={{ transform: `rotate(${i % 3 === 0 ? -3 : i % 3 === 1 ? 2 : -1}deg)`, borderRadius: 3 }}>{card(p, "aspect-square", { minimal: true, style: { borderRadius: 2 } })}</div>))}</div>;
    case "minimal-list": return <div className="space-y-1.5 max-w-2xl mx-auto">{list.map((p: Photo) => card(p, "aspect-[4/1] sm:aspect-[6/1]", { style: { borderRadius: 12 } }))}</div>;
    case "museum": return <div className="grid grid-cols-2" style={{ gap: gap + 22 }}>{list.map((p: Photo) => (
      <div key={p.id} className="glass-soft p-3 pb-6" style={{ borderRadius: 6 }}>{card(p, "aspect-[4/5]", { minimal: true, style: { borderRadius: 2 } })}</div>))}</div>;
    case "bento": return <div className="grid grid-cols-4" style={{ gap, gridAutoRows: "96px" }}>{list.map((p: Photo, i: number) => card(p, "h-full", { style: { gridColumn: `span ${i % 6 === 0 ? 2 : 1}`, gridRow: `span ${i % 6 === 0 || i % 6 === 4 ? 2 : 1}` } }))}</div>;
    case "film-strip": return <div className="film-strip rounded-2xl px-3 py-5 flex overflow-x-auto no-scrollbar" style={{ gap }}>{list.map((p: Photo) => <div key={p.id} className="shrink-0 w-40 sm:w-48">{card(p, "aspect-[3/4]", { style: { borderRadius: 4 } })}</div>)}</div>;
    case "timeline": {
      const groups = new Map<string, Photo[]>();
      list.forEach((p: Photo) => groups.set(monthKey(p.date), [...(groups.get(monthKey(p.date)) || []), p]));
      return <div className="space-y-5 border-s-2 ps-4 ms-2" style={{ borderColor: "rgba(255,255,255,.35)" }}>{[...groups.entries()].map(([k, items]) => (
        <div key={k} className="relative"><span className="absolute -start-[25px] top-1 w-3.5 h-3.5 rounded-full bg-white" />
          <p className="font-bold mb-2">{k} · {items.length}</p>
          <div className="grid" style={{ gridTemplateColumns: `repeat(${cols},minmax(0,1fr))`, gap }}>{items.map((p) => card(p, "aspect-square"))}</div></div>))}</div>;
    }
    case "photo-book": return <div className="grid grid-cols-2 max-w-3xl mx-auto" style={{ gap: 0, boxShadow: "0 30px 70px rgba(0,0,0,.55)" }}>{list.map((p: Photo, i: number) => card(p, "aspect-[3/4]", { style: { borderRadius: i % 2 ? "0 14px 14px 0" : "14px 0 0 14px", boxShadow: i % 2 ? "inset 18px 0 24px rgba(0,0,0,.35)" : "inset -18px 0 24px rgba(0,0,0,.35)" } }))}</div>;
    case "immersive": return <div className="space-y-4 max-w-2xl mx-auto">{list.map((p: Photo) => card(p, "aspect-[4/5] sm:aspect-[16/11]", { big: true, style: { borderRadius: 28 } }))}</div>;
    case "glass-stack": return <div className="space-y-8">{Array.from({ length: Math.ceil(list.length / 4) }).map((_, r) => (
      <div key={r} className="relative h-72 max-w-md mx-auto">{list.slice(r * 4, r * 4 + 4).map((p: Photo, i: number) => (
        <div key={p.id} className="absolute inset-x-8 top-0 glass-soft p-1.5" style={{ transform: `rotate(${(i - 1.5) * 6}deg) translateY(${i * 9}px)`, zIndex: i }}>{card(p, "aspect-[4/3]")}</div>))}</div>))}</div>;
    case "collage": return <div className="grid grid-cols-6" style={{ gap: Math.min(gap, 6) }}>{list.map((p: Photo, i: number) => card(p, i % 4 === 0 ? "aspect-[4/3]" : "aspect-square", { style: { gridColumn: `span ${[4, 2, 3, 3][i % 4]}`, borderRadius: 8 } }))}</div>;
    case "glass-folders": return <div className="grid grid-cols-2 sm:grid-cols-3" style={{ gap: gap + 6 }}>{list.map((p: Photo) => (
      <div key={p.id} className="glass-soft p-2 pt-5 relative" style={{ borderRadius: "6px 22px 22px 22px" }}>
        <span className="absolute top-0 start-0 px-4 py-1 text-[10px] glass-soft" style={{ borderRadius: "6px 14px 14px 0" }}>{p.album}</span>{card(p, "aspect-[4/3]")}</div>))}</div>;
    case "luxury": return <div className="grid grid-cols-2" style={{ gap: gap + 10 }}>{list.map((p: Photo) => card(p, "aspect-[3/4]", { style: { borderRadius: 4, border: "2px solid #d4af37", boxShadow: "0 0 0 5px rgba(0,0,0,.55), 0 0 0 6px rgba(212,175,55,.7), 0 24px 50px rgba(0,0,0,.5)" } }))}</div>;
    case "compact": return grid(Math.min(6, cols + 2), "aspect-square", 2);
    case "infinity-wall": return <div className="grid grid-cols-5 sm:grid-cols-7 gap-0 -mx-3 sm:-mx-4">{list.map((p: Photo) => card(p, "aspect-square", { minimal: true, style: { borderRadius: 0 } }))}</div>;
    case "royal-frame": return <div className="grid grid-cols-2" style={{ gap: gap + 14 }}>{list.map((p: Photo) => (
      <div key={p.id} className="p-2.5" style={{ borderRadius: 10, background: "linear-gradient(145deg,#f3d98b,#8a6a1f 45%,#f7e7b0 70%,#6e5416)", boxShadow: "0 22px 48px rgba(0,0,0,.55)" }}>
        <div className="p-1.5 bg-black/70" style={{ borderRadius: 6 }}>{card(p, "aspect-[4/5]", { style: { borderRadius: 3 } })}</div></div>))}</div>;
    case "crystal-layers": return <div className="grid" style={{ gridTemplateColumns: `repeat(${cols},minmax(0,1fr))`, gap: gap + 8 }}>{list.map((p: Photo, i: number) => card(p, "aspect-square", { style: { transform: `translateY(${i % 2 ? 14 : 0}px) rotate(${i % 2 ? 1.5 : -1.5}deg)`, border: "1.5px solid rgba(200,240,255,.85)", boxShadow: "inset 0 1px 0 #fff, 12px 16px 34px rgba(0,0,0,.45)" } }))}</div>;
    case "gallery-shelf": return <div className="space-y-7">{Array.from({ length: Math.ceil(list.length / 4) }).map((_, r) => (
      <div key={r}><div className="flex items-end overflow-x-auto no-scrollbar px-2" style={{ gap }}>{list.slice(r * 4, r * 4 + 4).map((p: Photo) => <div key={p.id} className="shrink-0 w-36 sm:w-44">{card(p, "aspect-[3/4]", { style: { borderRadius: 4 } })}</div>)}</div>
      <div className="h-2.5 mt-1" style={{ borderRadius: 4, background: "linear-gradient(to bottom,#8a6a45,#4a3520)", boxShadow: "0 14px 24px rgba(0,0,0,.55)" }} /></div>))}</div>;
    case "panorama": return <div className="space-y-2">{list.map((p: Photo) => card(p, "aspect-[32/9]", { style: { borderRadius: 10 } }))}</div>;
    case "diamond-grid": return <div className="grid grid-cols-3 px-5" style={{ gap: gap + 8 }}>{list.map((p: Photo) => card(p, "aspect-square", { minimal: true, style: { clipPath: "polygon(50% 0,100% 50%,50% 100%,0 50%)", borderRadius: 0 } }))}</div>;
    case "editorial-x": return <div className="grid grid-cols-3" style={{ gap }}>{list.map((p: Photo, i: number) => card(p, i % 4 === 0 ? "aspect-[16/9]" : "aspect-[3/4]", { big: i % 4 === 0, style: i % 4 === 0 ? { gridColumn: "span 3" } : i % 4 === 2 ? { gridColumn: "span 2", aspectRatio: "16/10" } : {} }))}</div>;
    case "dual-view": return <div className="grid grid-cols-2 max-w-3xl mx-auto" style={{ gap: 3 }}>{list.map((p: Photo) => card(p, "aspect-[3/4]", { style: { borderRadius: 2 } }))}</div>;
    case "memory-tiles": return <div className="grid grid-cols-3" style={{ gap: Math.min(gap, 5), gridAutoRows: "110px" }}>{list.map((p: Photo, i: number) => card(p, "h-full", { style: { gridColumn: `span ${i % 5 === 0 ? 2 : 1}`, gridRow: `span ${i % 5 === 2 ? 2 : 1}`, borderRadius: 10 } }))}</div>;
    case "spotlight": return <div>{list[0] && <div className="max-w-3xl mx-auto" style={{ filter: "drop-shadow(0 30px 60px rgba(0,0,0,.7))" }}>{card(list[0], "aspect-[16/10]", { big: true, style: { borderRadius: 24 } })}</div>}
      <div className="flex overflow-x-auto no-scrollbar mt-3 pb-1" style={{ gap }}>{list.slice(1).map((p: Photo) => <div key={p.id} className="shrink-0 w-28">{card(p, "aspect-square")}</div>)}</div></div>;
    default: return <div className="grid" style={{ gridTemplateColumns: `repeat(${Math.max(2, cols - 1)},minmax(0,1fr))`, gap: gap + 4 }}>{list.map((p: Photo) => card(p, "aspect-[4/5]", { style: { borderRadius: Math.max(radius, 26) } }))}</div>;
  }
}
/* Living / animated cover: cycles photos, pauses for battery/reduced-motion */
function LivingCover12({ photos, paused, focus, className }: any) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (paused || photos.length < 2) return;
    const tm = setInterval(() => setI((x) => (x + 1) % photos.length), 2600);
    return () => clearInterval(tm);
  }, [paused, photos.length]);
  const ph = photos[i % Math.max(1, photos.length)] || PHOTOS[0];
  return <img key={ph.id + i} src={ph.src} alt={ph.title} className={`${className || "w-full h-full object-cover"} anim-fade`}
    style={{ objectPosition: `50% ${focus ?? 50}%`, filter: ph.base }} />;
}
function AlbumCover12({ styleId, photos, coverPhoto, focus, paused, title, accent }: any) {
  const ph = coverPhoto || photos[0] || PHOTOS[0];
  const img = (extra: any = {}) => <img src={ph.src} alt={title} className="absolute inset-0 w-full h-full object-cover hero-expand"
    style={{ objectPosition: `50% ${focus ?? 50}%`, filter: ph.base, ...extra }} />;
  if (styleId === "multi") return (
    <div className="absolute inset-0 grid grid-cols-3 grid-rows-2">
      {photos.slice(0, 6).map((p: Photo, i: number) => <img key={p.id} src={p.src} alt={p.title} className={`w-full h-full object-cover ${i === 0 ? "col-span-2 row-span-2" : ""}`} style={{ objectPosition: p.pos, filter: p.base }} />)}
    </div>);
  if (styleId === "living" || styleId === "dynamic") return <div className="absolute inset-0"><LivingCover12 photos={photos} paused={paused} focus={focus} className="absolute inset-0 w-full h-full object-cover" /></div>;
  if (styleId === "book") return <>{img()}<span className="absolute inset-y-0 start-0 w-10" style={{ background: "linear-gradient(to left, transparent, rgba(0,0,0,.65) 70%, rgba(255,255,255,.25))" }} /><span className="absolute inset-y-3 start-10 w-px bg-white/50" /></>;
  if (styleId === "metal") return <>{img({ filter: `${ph.base} saturate(.75) contrast(1.12)` })}<span className="absolute inset-0" style={{ boxShadow: "inset 0 0 0 6px rgba(210,215,225,.85), inset 0 0 0 9px rgba(90,95,110,.9), inset 0 26px 44px rgba(255,255,255,.28)" }} /></>;
  if (styleId === "luxury-frame") return <>{img()}<span className="absolute inset-3 pointer-events-none" style={{ border: "2px solid #d4af37", boxShadow: "inset 0 0 0 5px rgba(0,0,0,.35), inset 0 0 0 6px rgba(212,175,55,.75)" }} /></>;
  if (styleId === "cinema") return <>{img()}<span className="absolute inset-x-0 top-0 h-9 bg-black" /><span className="absolute inset-x-0 bottom-0 h-9 bg-black" /></>;
  if (styleId === "3d") return <>{img({ transform: "scale(1.08) rotate(-1.2deg)" })}<span className="absolute inset-0" style={{ background: "linear-gradient(115deg, rgba(255,255,255,.4), transparent 38%, rgba(0,0,0,.45) 92%)" }} /></>;
  if (styleId === "gradient") return <>{img()}<span className="absolute inset-0" style={{ background: `linear-gradient(140deg, ${accent || "#354CB6"}cc, transparent 55%, rgba(0,0,0,.55))` }} /></>;
  if (styleId === "photo-colors") return <>{img({ filter: `${ph.base} saturate(1.45) contrast(1.08)` })}<span className="absolute inset-0 mix-blend-overlay" style={{ background: `radial-gradient(420px 220px at 85% 100%, ${accent || "#91B2FF"}, transparent 70%)` }} /></>;
  if (styleId === "glass") return <>{img()}<span className="absolute inset-0" style={{ backdropFilter: "blur(1.5px) saturate(118%) brightness(1.07)", background: "linear-gradient(130deg, rgba(255,255,255,.34), transparent 42%, rgba(255,255,255,.12))", boxShadow: "inset 0 1px 0 rgba(255,255,255,.95), inset 0 -18px 34px rgba(255,255,255,.10)" }} /></>;
  return img();
}
/* ---------- 12.0 Album Screen: Infinity core ---------- */
function AlbumScreen({ albumKey, title, photos, favs, note, locked, onToggleLock, onSaveNote, onBack, onOpen, onMenu, onFav, onPlay, ctx }: any) {
  const v12 = ctx?.v12 || DEF_V12, updateV12 = ctx?.updateV12 || (() => {});
  const showToast = ctx?.showToast || (() => {});
  const [q, setQ] = useState("");
  const [noteDraft, setNoteDraft] = useState(note);
  const [unlocked, setUnlocked] = useState(false);
  const [panel, setPanel] = useState<string>("none");
  const [menuOpen, setMenuOpen] = useState(false);
  const [guest, setGuest] = useState(false);
  const [calendar, setCalendar] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirmBatch, setConfirmBatch] = useState("");
  const [assistQ, setAssistQ] = useState("");
  const [assistPlan, setAssistPlan] = useState<any>(null);
  const [displayIds, setDisplayIds] = useState<string[] | null>(null);
  const [journalDraft, setJournalDraft] = useState("");
  const [subName, setSubName] = useState(""); const [subTag, setSubTag] = useState("");
  const [renameDraft, setRenameDraft] = useState("");
  const [mergeKey, setMergeKey] = useState("");
  const [designName, setDesignName] = useState("");
  const [compare, setCompare] = useState<string[]>([]);
  useEffect(() => { setNoteDraft(note); setUnlocked(false); setQ(""); setPanel("none"); setDisplayIds(null); setSelected(new Set()); setSelectMode(false); }, [albumKey, note]);
  const design = v12.albumDesign?.[albumKey] || v12.globalDesign || "liquid-cards";
  const cfg = { ...DEF_DESIGNER, ...(v12.designer?.[albumKey] || {}) };
  const coverCfg = v12.covers?.[albumKey] || { style: "living", photoId: "", focus: 50 };
  const coverPhoto = photos.find((p: Photo) => p.id === coverCfg.photoId) || photos[0] || PHOTOS[0];
  const displayTitle = v12.renamed?.[albumKey] || title || albumTitle(albumKey);
  const sortMode = v12.sort12?.[albumKey] || "date-desc";
  const livingPaused = !!v12.livingPaused || ctx?.perf === "Battery Saver" || ctx?.perf === "Lite" || !!ctx?.motion?.reduced;
  const sorted = [...photos].sort((a: Photo, b: Photo) =>
    sortMode === "date-asc" ? photoTime(a) - photoTime(b)
    : sortMode === "quality" ? b.quality - a.quality
    : sortMode === "size" ? b.size - a.size
    : sortMode === "name" ? a.title.localeCompare(b.title, "ar")
    : photoTime(b) - photoTime(a));
  let list = q ? sorted.filter((x: Photo) => norm(x.title + " " + x.tags.join(" ") + " " + x.place + " " + x.source).includes(norm(q))) : sorted;
  if (displayIds) list = displayIds.map((id) => photos.find((p: Photo) => p.id === id)).filter(Boolean);
  const videos = photos.filter((x: Photo) => x.kind === "video").length;
  const totalMB = photos.reduce((a: number, x: Photo) => a + x.size, 0);
  const places = [...new Set(photos.map((x: Photo) => x.place))];
  const bestCover = [...photos].sort((a: Photo, b: Photo) => (b.quality + b.size * 2) - (a.quality + a.size * 2))[0];
  const setCfg = (patch: any) => updateV12((prev: any) => ({ designer: { ...prev.designer, [albumKey]: { ...DEF_DESIGNER, ...(prev.designer?.[albumKey] || {}), ...patch } } }));
  const setCover = (patch: any) => updateV12((prev: any) => ({ covers: { ...prev.covers, [albumKey]: { ...coverCfg, ...patch } } }));
  const applyDesign = (id: string, all = false) => {
    if (all) updateV12({ globalDesign: id, albumDesign: {} });
    else updateV12((prev: any) => ({ albumDesign: { ...prev.albumDesign, [albumKey]: id } }));
    showToast(all ? `طُبّق تصميم ${ALBUM_DESIGNS_12.find((d) => d[0] === id)?.[1]} على كل الألبومات` : `طُبّق التصميم على «${displayTitle}» فقط وحُفظ له`);
  };
  const toggleSelect = (id: string, onlyAdd = false) => setSelected((prev) => {
    const next = new Set(prev);
    if (next.has(id)) { if (!onlyAdd) next.delete(id); } else next.add(id);
    return next;
  });
  const selectBy = (kind: string) => {
    const first = list[0];
    const ids = kind === "all" ? list.map((p: Photo) => p.id)
      : kind === "day" ? list.filter((p: Photo) => p.date === first?.date).map((p: Photo) => p.id)
      : kind === "month" ? list.filter((p: Photo) => monthKey(p.date) === monthKey(first?.date || "")).map((p: Photo) => p.id)
      : kind === "similar" ? list.filter((p: Photo) => p.tags.some((t: string) => first?.tags.includes(t))).map((p: Photo) => p.id)
      : kind === "quality" ? list.filter((p: Photo) => p.quality >= 90).map((p: Photo) => p.id)
      : kind === "source" ? list.filter((p: Photo) => p.source === first?.source).map((p: Photo) => p.id)
      : kind === "size" ? list.filter((p: Photo) => p.size >= 6).map((p: Photo) => p.id)
      : list.filter((p: Photo) => (ctx?.people || []).some((pr: any) => pr.photoIds.includes(p.id))).map((p: Photo) => p.id);
    setSelected(new Set(ids)); showToast(`حُدّدت ${ids.length} صورة فعليًا`);
  };
  const batchAct = async (act: string) => {
    const ids = [...selected];
    if (act === "fav") { for (const id of ids) if (!favs.has(id)) await onFav(id); showToast(`فُضّلت ${ids.length} صورة`); }
    else if (act === "export") { downloadText12(`rawnaq-${displayTitle}.txt`, ids.map((id) => { const p = photos.find((x: Photo) => x.id === id); return p ? `${p.title} · ${p.date} · ${p.place} · ${p.size}MB` : id; }).join("\n")); showToast("صُدّرت قائمة المحدد نصيًا"); }
    else if (act === "archive" || act === "delete") { for (const id of ids) await ctx.onDeletePhoto(id); showToast(`نُقلت ${ids.length} إلى سلة الاسترداد (قابلة للاستعادة)`); }
    setConfirmBatch(""); setSelected(new Set()); setSelectMode(false);
  };
  const runAssistant = (raw: string) => {
    const s = norm(raw); if (!s) return;
    let plan: any = null;
    if (s.includes("افضل")) plan = { label: "أفضل عشر صور (حسب الجودة التقديرية والحجم)", ids: [...photos].sort((a: Photo, b: Photo) => b.quality - a.quality).slice(0, 10).map((p: Photo) => p.id) };
    else if (s.includes("رتب") || s.includes("تاريخ")) plan = { label: "ترتيب حسب التاريخ (الأحدث أولًا)", ids: [...photos].sort((a: Photo, b: Photo) => photoTime(b) - photoTime(a)).map((p: Photo) => p.id) };
    else if (s.includes("ليل")) plan = { label: "صور الليل داخل الألبوم", ids: photos.filter((p: Photo) => p.tags.includes("ليل")).map((p: Photo) => p.id) };
    else if (s.includes("متشابه")) { const st = stacksOf(photos, ctx?.placeOverrides || {}); plan = { label: st.length ? `مجموعات متشابهة: ${st.map((x: any) => x.key).join("، ")}` : "لا مجموعات متشابهة كافية", ids: st.flatMap((x: any) => x.list.map((p: Photo) => p.id)) }; }
    else if (s.includes("فيلم") || s.includes("قصه") || s.includes("سينمائي")) plan = { label: "إنشاء فيلم Album Story من صور الألبوم", ids: photos.map((p: Photo) => p.id), film: true };
    else if (s.includes("غلاف")) plan = { label: `غلاف مقترح (قاعدة تقريبية: جودة+حجم): ${bestCover?.title || "—"}`, ids: bestCover ? [bestCover.id] : [], cover: true };
    else if (s.includes("نصوص") || s.includes("نص")) plan = { label: "صور يُرجّح احتواؤها نصًا (لقطات شاشة/مستندات من البيانات المتاحة — OCR يحتاج نموذجًا)", ids: photos.filter((p: Photo) => p.source === "لقطات الشاشة" || p.tags.includes("مستند")).map((p: Photo) => p.id) };
    else if (s.includes("تحسين") || s.includes("جوده")) plan = { label: "صور تحتاج تحسينًا (جودة تقديرية أقل من ٧٠)", ids: photos.filter((p: Photo) => p.quality < 70).map((p: Photo) => p.id) };
    else if (s.includes("سياره")) plan = { label: "صور السيارة (وسم سيارة — لا تخمين لون/ملكية)", ids: photos.filter((p: Photo) => p.tags.includes("سيارة")).map((p: Photo) => p.id) };
    else plan = { label: "بحث نصي داخل الألبوم", ids: photos.filter((p: Photo) => norm(p.title + " " + p.tags.join(" ")).includes(s)).map((p: Photo) => p.id) };
    setAssistPlan({ ...plan, cmd: raw });
  };
  const applyAssistant = () => {
    if (!assistPlan) return;
    updateV12((prev: any) => ({ assistantLog: [{ cmd: assistPlan.cmd, label: assistPlan.label, count: assistPlan.ids.length, at: new Date().toISOString() }, ...(prev.assistantLog || [])].slice(0, 40) }));
    if (assistPlan.film) ctx.onPlay(photos);
    else if (assistPlan.cover && bestCover) { setCover({ photoId: bestCover.id }); showToast("عُيّن الغلاف المقترح — الأصل لم يتغير"); }
    else { setDisplayIds(assistPlan.ids); showToast(`طُبّقت الخطة: ${assistPlan.ids.length} صورة في العرض`); }
    setAssistPlan(null);
  };
  const isDeletable = albumKey.startsWith("smart12:") || albumKey.startsWith("fusion:") || albumKey.startsWith("sub:");
  const deleteAlbumDef = () => {
    if (albumKey.startsWith("smart12:")) updateV12((p: any) => ({ smartAlbums: (p.smartAlbums || []).filter((x: any) => x.id !== albumKey.slice(8)) }));
    else if (albumKey.startsWith("fusion:")) updateV12((p: any) => ({ fusions: (p.fusions || []).filter((x: any) => x.id !== albumKey.slice(7)) }));
    else if (albumKey.startsWith("sub:")) { const rest = albumKey.slice(4), cut = rest.lastIndexOf(":"); updateV12((p: any) => ({ subAlbums: { ...p.subAlbums, [rest.slice(0, cut)]: (p.subAlbums?.[rest.slice(0, cut)] || []).filter((x: any) => x.id !== rest.slice(cut + 1)) } })); }
    setMenuOpen(false); showToast("حُذف تعريف الألبوم فقط — الصور الأصلية باقية في المكتبة"); onBack();
  };
  const chip = "glass-soft px-3.5 py-2.5 text-xs flex items-center gap-1.5 shrink-0";
  const menuGroups: [string, [string, () => void][]][] = [
    ["التصميم", [
      ["تغيير شكل الألبوم (30 تصميمًا)", () => setPanel("designs")],
      ["تغيير الغلاف — Cover Studio", () => setPanel("cover")],
      ["تخصيص الألوان والزجاج — Designer", () => setPanel("designer")],
      ["Album DNA — تفضيلات هذا الألبوم", () => setPanel("designer")],
    ]],
    ["التنظيم", [
      ["تغيير الاسم", () => setPanel("rename")],
      [`ترتيب الصور (الحالي: ${sortMode})`, () => { const order = ["date-desc", "date-asc", "quality", "size", "name"]; const nx = order[(order.indexOf(sortMode) + 1) % order.length]; updateV12((p: any) => ({ sort12: { ...p.sort12, [albumKey]: nx } })); showToast(`الترتيب الآن: ${nx}`); }],
      [(v12.pinned12 || []).includes(albumKey) ? "إلغاء تثبيت الألبوم" : "تثبيت الألبوم", () => updateV12((p: any) => ({ pinned12: (p.pinned12 || []).includes(albumKey) ? p.pinned12.filter((x: string) => x !== albumKey) : [...(p.pinned12 || []), albumKey] }))],
      ["إضافة ألبوم فرعي — Album Inside", () => setPanel("inside")],
      ["إضافة صور (كألبوم فرعي مرجعي)", () => setPanel("inside")],
      ["دمج مع ألبوم آخر — Fusion", () => setPanel("fusion")],
      ["تحديد متعدد — Smart Selection", () => { setSelectMode(true); setMenuOpen(false); }],
    ]],
    ["المشاركة والعرض", [
      ["إنشاء فيلم ذكريات — Album Story", () => { setMenuOpen(false); ctx.onPlay(list.length ? list : photos); }],
      ["وضع الضيف — Album Guest", () => { setGuest(true); setMenuOpen(false); }],
      ["إنشاء اختصار (داخل التطبيق)", () => { updateV12({ shortcutKey: albumKey }); showToast("حُفظ اختصار داخل التطبيق — اختصار شاشة الجهاز يحتاج Android"); }],
      ["ودجت ألبوم (معاينة داخل التطبيق)", () => setPanel("widget")],
      ["تصدير قائمة الألبوم نصيًا", () => { downloadText12(`rawnaq-album-${displayTitle}.txt`, photos.map((p: Photo) => `${p.title} · ${p.date} · ${p.place}`).join("\n")); showToast("صُدّرت قائمة الألبوم"); }],
      ["تقويم الألبوم — Album Calendar", () => { setCalendar(!calendar); setMenuOpen(false); }],
      ["يوميات الألبوم — Album Journal", () => setPanel("journal")],
    ]],
    ["متقدم", [
      [(v12.archived12 || []).includes(albumKey) ? "إلغاء أرشفة الألبوم" : "أرشفة الألبوم (تنظيمية)", () => updateV12((p: any) => ({ archived12: (p.archived12 || []).includes(albumKey) ? p.archived12.filter((x: string) => x !== albumKey) : [...(p.archived12 || []), albumKey] }))],
      [locked ? "فتح قفل الألبوم التنظيمي" : "قفل الألبوم (تنظيمي، ليس تشفيرًا)", () => { onToggleLock(); setMenuOpen(false); }],
      ["معلومات وإحصائيات الألبوم", () => setPanel("stats")],
    ]],
  ];
  return (
    <section className={cfg.openAnim === "fade" ? "anim-fade" : cfg.openAnim === "sheet" ? "anim-sheet" : "anim-rise"}>
      {/* Cover */}
      <div className="relative overflow-hidden" style={{ borderRadius: "calc(var(--radius)*1.15)", minHeight: 256 }}>
        <div className="absolute inset-0"><AlbumCover12 styleId={coverCfg.style} photos={photos} coverPhoto={coverPhoto} focus={coverCfg.focus} paused={livingPaused} title={displayTitle} accent={cfg.accent} /></div>
        <div className="absolute inset-0 pointer-events-none" style={{ background: `linear-gradient(to top, rgba(0,0,0,.88), transparent 55%), radial-gradient(420px 200px at 85% 100%, ${cfg.accent}44, transparent 70%)` }} />
        <button onClick={onBack} className="absolute top-3 start-3 glass-soft px-3.5 py-2 text-sm flex items-center gap-1.5 text-white" style={{ borderRadius: 999 }}><ChevronRight size={16} /> رجوع</button>
        <div className="absolute top-3 end-3 flex gap-2">
          <button aria-label="قفل الألبوم" onClick={onToggleLock} className="glass-soft p-2.5 text-white" style={{ borderRadius: 999, color: locked ? cfg.accent : "#fff" }}><Lock size={17} /></button>
          <button aria-label="خيارات الألبوم" onClick={() => setMenuOpen(true)} className="glass-soft p-2.5 text-white" style={{ borderRadius: 999 }}><MoreVertical size={17} /></button>
        </div>
        <div className={`absolute inset-x-4 flex ${cfg.titlePos === "top" ? "top-14" : "bottom-4"} items-end justify-between gap-3 text-white`}>
          <div className="min-w-0">
            <p className={`${coverCfg.style === "arabic" ? "font-display text-5xl" : "font-display text-4xl"} truncate [overflow-wrap:anywhere]`} style={{ textShadow: "0 3px 24px #000" }}>{displayTitle}</p>
            {cfg.countPos !== "hidden" && <p className="text-sm opacity-90 mt-1">{photos.length} صورة · {videos} فيديو · {totalMB.toFixed(1)} MB (تقديري){cfg.showDate && photos[0] ? ` · ${photos[photos.length - 1].date} — ${photos[0].date}` : ""}{places.length ? ` · ${places.join("، ")}` : ""}</p>}
            <p className="text-[11px] opacity-80 mt-0.5">{ALBUM_DESIGNS_12.find((d) => d[0] === design)?.[1]} · غلاف {COVER_STYLES_12.find((c) => c[0] === coverCfg.style)?.[1]}{(v12.pinned12 || []).includes(albumKey) ? " · مثبّت" : ""}{(v12.archived12 || []).includes(albumKey) ? " · مؤرشف" : ""}</p>
          </div>
          <button onClick={() => ctx.onPlay(list.length ? list : photos)} className="glass-soft px-4 py-2.5 text-sm font-bold flex items-center gap-2 shrink-0 text-white" style={{ borderRadius: 999 }}><Clapperboard size={16} /> Album Story</button>
        </div>
      </div>

      {locked && !unlocked ? (
        <div className="glass mt-3 p-8 text-center">
          <Lock size={30} className="mx-auto" style={{ color: cfg.accent }} />
          <p className="font-bold mt-3">هذا الألبوم مقفل تنظيميًا</p>
          <p className="text-xs opacity-75 mt-1">قفل واجهة في المعاينة فقط — ليس تشفيرًا ولا بصمة. الخزنة المشفرة والبصمة تحتاج نسخة Android.</p>
          <button onClick={() => setUnlocked(true)} className="glass-soft mt-4 px-5 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>فتح الألبوم</button>
        </div>
      ) : (<>
        {/* Infinity toolbar */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar py-3 -mx-1 px-1">
          {([["designs", "التصاميم ٣٠", LayoutGrid], ["designer", "Designer", SlidersHorizontal], ["cover", "Cover Studio", ImageIcon],
            ["assistant", "مساعد الألبوم", Sparkles], ["journal", "اليوميات", BookOpen], ["inside", "ألبومات فرعية", Layers],
            ["stats", "الإحصائيات", Gauge], ["widget", "ودجت/اختصار", Pin]] as const).map(([id, label, Icon]) => (
            <button key={id} onClick={() => setPanel(panel === id ? "none" : id)} className={chip} style={{ borderRadius: 999, background: panel === id ? "rgba(255,255,255,.3)" : undefined }}>
              <Icon size={15} />{label}</button>
          ))}
          <button onClick={() => setCalendar(!calendar)} className={chip} style={{ borderRadius: 999, background: calendar ? "rgba(255,255,255,.3)" : undefined }}><CalendarDays size={15} />التقويم</button>
          <button onClick={() => { setSelectMode(!selectMode); setSelected(new Set()); }} className={chip} style={{ borderRadius: 999, background: selectMode ? "rgba(255,255,255,.3)" : undefined }}><Check size={15} />تحديد</button>
          <button onClick={() => setGuest(true)} className={chip} style={{ borderRadius: 999 }}><Eye size={15} />وضع الضيف</button>
          <button onClick={() => updateV12({ livingPaused: !v12.livingPaused })} className={chip} style={{ borderRadius: 999 }}>
            {livingPaused ? <Play size={15} /> : <Pause size={15} />}الغلاف المتحرك {livingPaused ? "متوقف" : "يعمل"}</button>
          {displayIds && <button onClick={() => setDisplayIds(null)} className={chip} style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}><Undo2 size={15} />إلغاء فلتر المساعد</button>}
        </div>

        {selectMode && (
          <div className="glass p-3.5 mb-3 anim-sheet">
            <p className="text-sm font-bold">Smart Selection — المحدد فعليًا: {selected.size} · اسحب فوق الصور للتحديد أو انقر</p>
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {([["all", "الكل"], ["day", "يوم أول صورة"], ["month", "شهر أول صورة"], ["similar", "المتشابهة"], ["quality", "جودة عالية"], ["person", "فيها أشخاص"], ["source", "نفس المصدر"], ["size", "كبيرة الحجم"]] as const).map(([k, label]) => (
                <button key={k} onClick={() => selectBy(k)} className="glass-soft px-3 py-2 text-xs" style={{ borderRadius: 999 }}>{label}</button>
              ))}
              <button onClick={() => setSelected(new Set())} className="glass-soft px-3 py-2 text-xs" style={{ borderRadius: 999 }}>مسح التحديد</button>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              <button disabled={!selected.size} onClick={() => batchAct("fav")} className="glass-soft px-4 py-2.5 text-sm font-bold disabled:opacity-40" style={{ borderRadius: 999 }}><Heart size={15} className="inline" /> مفضلة جماعية</button>
              <button disabled={!selected.size} onClick={() => batchAct("export")} className="glass-soft px-4 py-2.5 text-sm disabled:opacity-40" style={{ borderRadius: 999 }}>تصدير قائمة</button>
              <button disabled={!selected.size} onClick={() => setConfirmBatch("archive")} className="glass-soft px-4 py-2.5 text-sm disabled:opacity-40" style={{ borderRadius: 999 }}>أرشفة (سلة الاسترداد)</button>
              <button disabled={!selected.size} onClick={() => setConfirmBatch("delete")} className="px-4 py-2.5 text-sm text-rose-100 disabled:opacity-40" style={{ borderRadius: 999, background: "rgba(225,29,72,.4)", border: "1px solid rgba(253,164,175,.6)" }}>حذف جماعي</button>
            </div>
            {confirmBatch && (
              <div className="mt-3 p-3" style={{ borderRadius: 16, background: "rgba(225,29,72,.2)", border: "1px solid rgba(253,164,175,.5)" }}>
                <p className="text-sm">تأكيد: نقل {selected.size} صورة إلى سلة الاسترداد؟ يمكن استعادتها، ولا حذف نهائي هنا.</p>
                <div className="flex gap-2 mt-2">
                  <button onClick={() => batchAct(confirmBatch)} className="flex-1 py-2.5 font-bold text-sm text-white" style={{ borderRadius: 999, background: "rgba(225,29,72,.65)" }}>نعم، انقل {selected.size}</button>
                  <button onClick={() => setConfirmBatch("")} className="flex-1 glass-soft py-2.5 text-sm" style={{ borderRadius: 999 }}>إلغاء</button>
                </div>
              </div>
            )}
          </div>
        )}

        {panel === "designs" && (
          <div className="glass p-4 mb-3 anim-sheet">
            <p className="font-bold">تصاميم الألبومات — {ALBUM_DESIGNS_12.length} تصميمًا (معاينة حية بصور هذا الألبوم)</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3">
              {ALBUM_DESIGNS_12.map(([id, name, ar]) => (
                <div key={id} className="glass-soft p-2" style={{ outline: design === id ? "2px solid #fff" : "none", outlineOffset: 2 }}>
                  <div className="pointer-events-none overflow-hidden" style={{ maxHeight: 150 }}>
                    <AlbumDesignGrid design={id} list={photos.slice(0, 6)} favs={favs} cfg={{ ...cfg, columns: 3 }} onOpen={() => {}} onMenu={() => {}} onFav={() => {}} />
                  </div>
                  <p className="text-xs font-bold mt-2" dir="ltr">{name}</p><p className="text-[11px] opacity-75">{ar}</p>
                  <div className="flex gap-1.5 mt-2">
                    <button onClick={() => applyDesign(id)} className="glass-soft flex-1 py-2 text-[11px] font-bold" style={{ borderRadius: 999, background: design === id ? "rgba(255,255,255,.32)" : undefined }}>لهذا الألبوم</button>
                    <button onClick={() => applyDesign(id, true)} className="glass-soft flex-1 py-2 text-[11px]" style={{ borderRadius: 999 }}>لكل الألبومات</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {panel === "designer" && (
          <div className="glass p-4 mb-3 anim-sheet space-y-3">
            <p className="font-bold">Album Designer + Album DNA — يُحفظ لهذا الألبوم مستقلًا</p>
            {([["columns", "عدد الأعمدة", 1, 6], ["size", "حجم الصور ٪", 60, 140], ["gap", "المسافات", 0, 28],
              ["radius", "استدارة الحواف", 0, 40], ["glassThick", "سماكة الزجاج", 0, 30],
              ["glassAlpha", "شفافية الزجاج ٪", 10, 100], ["reflect", "الانعكاسات ٪", 0, 100]] as const).map(([k, label, min, max]) => (
              <label key={k} className="flex items-center gap-3 text-sm"><span className="w-36 shrink-0">{label}</span>
                <input type="range" min={min} max={max} value={cfg[k]} onChange={(e) => setCfg({ [k]: +e.target.value })} className="flex-1 min-w-0" />
                <span className="w-10 text-end text-xs opacity-80">{cfg[k]}</span></label>
            ))}
            <div className="flex flex-wrap gap-2 items-center text-sm">
              <span>لون التمييز</span>
              <input type="color" value={cfg.accent} onChange={(e) => setCfg({ accent: e.target.value })} aria-label="لون تمييز الألبوم" />
              {[["titlePos", "مكان الاسم", [["bottom", "أسفل"], ["top", "أعلى"]]], ["countPos", "مكان العدد", [["bottom", "يظهر"], ["hidden", "مخفي"]]],
                ["openAnim", "حركة الفتح", [["rise", "صعود"], ["fade", "تلاشي"], ["sheet", "ورقة"]]]].map(([k, label, opts]: any) => (
                <label key={k} className="flex items-center gap-1.5">{label}
                  <select value={cfg[k]} onChange={(e) => setCfg({ [k]: e.target.value })} className="glass-soft px-2.5 py-2 text-xs bg-transparent" style={{ borderRadius: 999 }}>
                    {opts.map(([v, l]: any) => <option key={v} value={v}>{l}</option>)}
                  </select></label>
              ))}
              <label className="flex items-center gap-2 glass-soft px-3 py-2" style={{ borderRadius: 999 }}>
                <input type="checkbox" checked={cfg.showDate} onChange={(e) => setCfg({ showDate: e.target.checked })} className="w-4 h-4 accent-white" /> إظهار التاريخ</label>
            </div>
            <div className="glass-soft p-3 text-xs" style={{ background: `rgba(255,255,255,${cfg.glassAlpha / 400})`, boxShadow: `inset 0 ${cfg.glassThick}px ${cfg.glassThick * 1.6}px rgba(255,255,255,${cfg.reflect / 320})` }}>
              معاينة زجاج الألبوم: سماكة {cfg.glassThick} · شفافية {cfg.glassAlpha}٪ · انعكاس {cfg.reflect}٪
            </div>
            <div className="flex flex-wrap gap-2">
              <input value={designName} onChange={(e) => setDesignName(e.target.value)} placeholder="اسم تصميمي المحفوظ…" className="glass-nav flex-1 min-w-44 px-4 py-2.5 text-sm outline-none bg-transparent" />
              <button onClick={() => { const name = designName.trim() || `تصميم ${displayTitle}`; updateV12((p: any) => ({ savedDesigns: [...(p.savedDesigns || []), { id: "d12-" + Date.now(), name, design, cfg }] })); setDesignName(""); showToast(`حُفظ «${name}» في تصاميمي`); }}
                className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>حفظ التصميم</button>
              <button onClick={() => { setCfg({ ...DEF_DESIGNER }); applyDesign("liquid-cards"); showToast("استُعيد التصميم الافتراضي لهذا الألبوم"); }} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>استعادة الافتراضي</button>
            </div>
            {(v12.savedDesigns || []).length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-bold">تصاميمي المحفوظة — طبّق على هذا الألبوم أو قارن اثنين</p>
                {(v12.savedDesigns || []).map((d: any) => (
                  <div key={d.id} className="glass-soft px-3.5 py-2.5 flex items-center gap-2 flex-wrap text-sm">
                    <span className="font-bold flex-1 min-w-32 truncate">{d.name} <span className="opacity-70 font-normal" dir="ltr">· {d.design}</span></span>
                    <button aria-label="مفضلة التصميم" onClick={() => updateV12((p: any) => ({ designFavs: (p.designFavs || []).includes(d.id) ? p.designFavs.filter((x: string) => x !== d.id) : [...(p.designFavs || []), d.id] }))} className="p-1.5">
                      <Heart size={17} fill={(v12.designFavs || []).includes(d.id) ? "#fb7185" : "none"} color={(v12.designFavs || []).includes(d.id) ? "#fb7185" : "currentColor"} /></button>
                    <button onClick={() => { setCfg(d.cfg); applyDesign(d.design); }} className="glass-soft px-3 py-2 text-xs font-bold" style={{ borderRadius: 999 }}>تطبيق هنا</button>
                    <button aria-pressed={compare.includes(d.id)} onClick={() => setCompare(compare.includes(d.id) ? compare.filter((x) => x !== d.id) : [...compare.slice(-1), d.id])}
                      className="glass-soft px-3 py-2 text-xs" style={{ borderRadius: 999, background: compare.includes(d.id) ? "rgba(255,255,255,.32)" : undefined }}>مقارنة</button>
                    <button aria-label="حذف التصميم" onClick={() => updateV12((p: any) => ({ savedDesigns: (p.savedDesigns || []).filter((x: any) => x.id !== d.id) }))} className="p-1.5"><Trash2 size={15} /></button>
                  </div>
                ))}
                {compare.length === 2 && (
                  <div className="grid grid-cols-2 gap-3">
                    {compare.map((id) => { const d = (v12.savedDesigns || []).find((x: any) => x.id === id); return d ? (
                      <div key={id} className="glass-soft p-2"><p className="text-xs font-bold mb-2">{d.name}</p>
                        <div className="pointer-events-none overflow-hidden" style={{ maxHeight: 220 }}>
                          <AlbumDesignGrid design={d.design} list={photos.slice(0, 6)} favs={favs} cfg={d.cfg} onOpen={() => {}} onMenu={() => {}} onFav={() => {}} /></div></div>) : null; })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {panel === "cover" && (
          <div className="glass p-4 mb-3 anim-sheet space-y-3">
            <p className="font-bold">Cover Studio — {COVER_STYLES_12.length} أسلوب غلاف · الأصل لا يتغير أبدًا</p>
            <div className="flex flex-wrap gap-1.5">
              {COVER_STYLES_12.map(([id, label]) => (
                <button key={id} onClick={() => { setCover({ style: id }); showToast(`غلاف: ${label}`); }} className="glass-soft px-3.5 py-2 text-xs"
                  style={{ borderRadius: 999, background: coverCfg.style === id ? "rgba(255,255,255,.32)" : undefined }}>{label}</button>
              ))}
            </div>
            <div>
              <p className="text-sm font-bold mb-2">صورة الغلاف</p>
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                {photos.map((p: Photo) => (
                  <button key={p.id} onClick={() => setCover({ photoId: p.id })} aria-label={p.title} className="shrink-0 w-16 h-16 overflow-hidden"
                    style={{ borderRadius: 16, outline: coverPhoto.id === p.id ? "2px solid #fff" : "1px solid rgba(255,255,255,.3)", outlineOffset: 2 }}>
                    <img src={p.src} alt={p.title} className="w-full h-full object-cover" style={{ objectPosition: p.pos, filter: p.base }} /></button>
                ))}
              </div>
            </div>
            <label className="flex items-center gap-3 text-sm"><span className="w-40 shrink-0">موضع قص الغلاف (عمودي)</span>
              <input type="range" min={0} max={100} value={coverCfg.focus} onChange={(e) => setCover({ focus: +e.target.value })} className="flex-1" />
              <span className="w-10 text-end text-xs">{coverCfg.focus}٪</span></label>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => { if (bestCover) { setCover({ photoId: bestCover.id }); showToast(`اقتراح ذكي بقاعدة تقريبية (جودة+حجم): ${bestCover.title}`); } }}
                className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>
                <Sparkles size={15} className="inline" /> اختيار ذكي لأفضل غلاف</button>
              <button onClick={() => setCover({ style: "living" })} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>غلاف متحرك من الصور</button>
            </div>
            <p className="text-xs opacity-75">الغلاف المتحرك يتوقف مع توفير البطارية/الأداء الخفيف/تقليل الحركة أو زر الإيقاف أعلاه. مقطع فيديو كغلاف: الفيديوهات هنا معاينة بصورها؛ تشغيل مقطع فعلي كغلاف يحتاج MediaStore في Android.</p>
          </div>
        )}

        {panel === "assistant" && (
          <div className="glass p-4 mb-3 anim-sheet">
            <p className="font-bold">مساعد الألبوم — أوامر عربية بقواعد محلية، خطة ومعاينة قبل التنفيذ</p>
            <div className="flex gap-2 mt-3">
              <input value={assistQ} onChange={(e) => setAssistQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && runAssistant(assistQ)}
                placeholder="مثال: اختر أفضل عشر صور / صور الليل / أنشئ فيلمًا…" className="glass-nav flex-1 min-w-0 px-4 py-3 text-sm outline-none bg-transparent" />
              <button onClick={() => runAssistant(assistQ)} className="glass-soft px-4 py-3 text-sm font-bold shrink-0" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>خطط</button>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {["أفضل عشر صور", "رتب حسب التاريخ", "صور الليل", "اجمع المتشابهة", "أنشئ فيلمًا سينمائيًا", "غلاف مناسب", "صور فيها نصوص", "صور تحتاج تحسين"].map((c) => (
                <button key={c} onClick={() => { setAssistQ(c); runAssistant(c); }} className="glass-soft px-3 py-1.5 text-xs" style={{ borderRadius: 999 }}>{c}</button>
              ))}
            </div>
            {assistPlan && (
              <div className="glass-soft p-3.5 mt-3 anim-rise">
                <p className="text-sm font-bold">الخطة: {assistPlan.label}</p>
                <p className="text-xs opacity-80 mt-1">النتيجة: {assistPlan.ids.length} صورة · لا ملف سيتغير — عرض/غلاف/فيلم فقط، ويمكن التراجع.</p>
                <div className="flex gap-2 mt-2 overflow-x-auto no-scrollbar">
                  {assistPlan.ids.slice(0, 8).map((id: string) => { const p = photos.find((x: Photo) => x.id === id); return p ? <img key={id} src={p.src} alt={p.title} className="w-14 h-14 object-cover shrink-0" style={{ borderRadius: 12, objectPosition: p.pos }} /> : null; })}
                </div>
                <div className="flex gap-2 mt-3">
                  <button onClick={applyAssistant} className="glass-soft flex-1 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.32)" }}>تنفيذ الخطة</button>
                  <button onClick={() => setAssistPlan(null)} className="glass-soft flex-1 py-2.5 text-sm" style={{ borderRadius: 999 }}>إلغاء</button>
                </div>
              </div>
            )}
            {(v12.assistantLog || []).length > 0 && (
              <div className="mt-3 space-y-1.5">
                <p className="text-xs opacity-75">سجل عمليات المساعد</p>
                {(v12.assistantLog || []).slice(0, 5).map((l: any, i: number) => (
                  <p key={i} className="glass-soft px-3 py-2 text-xs">{l.cmd} ← {l.label} ({l.count})</p>
                ))}
                <button onClick={() => { setDisplayIds(null); showToast("تُراجع عن آخر فلتر عرض للمساعد"); }} className="glass-soft px-3.5 py-2 text-xs" style={{ borderRadius: 999 }}><Undo2 size={13} className="inline" /> تراجع عن العرض</button>
              </div>
            )}
          </div>
        )}

        {panel === "journal" && (
          <div className="glass p-4 mb-3 anim-sheet">
            <p className="font-bold">Album Journal — يوميات «{displayTitle}»</p>
            <div className="flex gap-2 mt-3">
              <input value={journalDraft} onChange={(e) => setJournalDraft(e.target.value)} placeholder="ذكرى أو ملاحظة عن هذا الألبوم…"
                className="glass-nav flex-1 min-w-0 px-4 py-3 text-sm outline-none bg-transparent" />
              <button onClick={() => { if (!journalDraft.trim()) return; updateV12((p: any) => ({ journals: { ...p.journals, [albumKey]: [{ text: journalDraft.trim(), at: new Date().toISOString() }, ...(p.journals?.[albumKey] || [])] } })); setJournalDraft(""); showToast("حُفظت في يوميات الألبوم"); }}
                className="glass-soft px-4 py-3 text-sm font-bold shrink-0" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>إضافة</button>
            </div>
            <button onClick={() => showToast("التسجيل الصوتي غير متاح في معاينة الويب — يحتاج إذن ميكروفون وتخزين ملفات في Android")}
              className="glass-soft px-4 py-2.5 text-sm mt-2.5" style={{ borderRadius: 999 }}>تسجيل صوتي (حالة صادقة)</button>
            <div className="space-y-2 mt-3">
              {(v12.journals?.[albumKey] || []).map((j: any, i: number) => (
                <div key={i} className="glass-soft px-3.5 py-2.5 flex gap-2 items-start text-sm">
                  <p className="flex-1 [overflow-wrap:anywhere]">{j.text}<span className="block text-[11px] opacity-65 mt-0.5">{new Date(j.at).toLocaleString("ar")}</span></p>
                  <button aria-label="حذف اليومية" onClick={() => updateV12((p: any) => ({ journals: { ...p.journals, [albumKey]: (p.journals?.[albumKey] || []).filter((_: any, x: number) => x !== i) } }))} className="p-1 shrink-0"><Trash2 size={15} /></button>
                </div>
              ))}
              {!(v12.journals?.[albumKey] || []).length && <p className="text-sm opacity-75">لا يوميات بعد لهذا الألبوم.</p>}
            </div>
          </div>
        )}

        {panel === "inside" && (
          <div className="glass p-4 mb-3 anim-sheet">
            <p className="font-bold">Album Inside — ألبومات ومجلدات فرعية (مراجع فقط)</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {(v12.subAlbums?.[albumKey] || []).map((s: any) => (
                <span key={s.id} className="glass-soft ps-3.5 pe-1.5 py-1.5 flex items-center gap-2 text-sm" style={{ borderRadius: 999 }}>
                  <button onClick={() => ctx.onOpenAlbum(`sub:${albumKey}:${s.id}`, s.name)} className="font-bold flex items-center gap-1.5"><Layers size={14} />{s.name} · {(s.photoIds || []).length}</button>
                  <button aria-label="حذف الفرعي" onClick={() => updateV12((p: any) => ({ subAlbums: { ...p.subAlbums, [albumKey]: (p.subAlbums?.[albumKey] || []).filter((x: any) => x.id !== s.id) } }))} className="p-1"><X size={13} /></button>
                </span>
              ))}
              {!(v12.subAlbums?.[albumKey] || []).length && <p className="text-sm opacity-75">لا ألبومات فرعية بعد.</p>}
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              <input value={subName} onChange={(e) => setSubName(e.target.value)} placeholder="اسم الألبوم الفرعي…" className="glass-nav flex-1 min-w-40 px-4 py-2.5 text-sm outline-none bg-transparent" />
              <input value={subTag} onChange={(e) => setSubTag(e.target.value)} placeholder="وسم (اختياري: بحر، ليل…)" className="glass-nav flex-1 min-w-36 px-4 py-2.5 text-sm outline-none bg-transparent" />
              <button onClick={() => {
                const name = subName.trim(); if (!name) { showToast("اكتب اسم الألبوم الفرعي"); return; }
                const ids = (subTag.trim() ? photos.filter((p: Photo) => p.tags.includes(subTag.trim()) || norm(p.title).includes(norm(subTag))) : photos).map((p: Photo) => p.id);
                updateV12((p: any) => ({ subAlbums: { ...p.subAlbums, [albumKey]: [...(p.subAlbums?.[albumKey] || []), { id: "sub-" + Date.now(), name, photoIds: ids }] } }));
                setSubName(""); setSubTag(""); showToast(`أُنشئ «${name}» بـ ${ids.length} صورة مرجعية دون نسخ ملفات`);
              }} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>إنشاء فرعي</button>
            </div>
          </div>
        )}

        {panel === "fusion" && (
          <div className="glass p-4 mb-3 anim-sheet">
            <p className="font-bold">Album Fusion — دمج دون تكرار ملفات</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <select value={mergeKey} onChange={(e) => setMergeKey(e.target.value)} className="glass-soft px-3.5 py-2.5 text-sm bg-transparent flex-1 min-w-48" style={{ borderRadius: 999 }} aria-label="الألبوم الثاني للدمج">
                <option value="">اختر ألبومًا للدمج معه…</option>
                {ALBUMS.filter((a) => a.name !== albumKey).map((a) => <option key={a.name} value={a.name}>{a.name}</option>)}
                <option value="المفضلة">المفضلة</option>
              </select>
              <button onClick={() => {
                if (!mergeKey) { showToast("اختر ألبومًا ثانيًا أولًا"); return; }
                const id = "fusion-" + Date.now(); const name = `${displayTitle} + ${mergeKey}`;
                updateV12((p: any) => ({ fusions: [...(p.fusions || []), { id, name, keys: [albumKey, mergeKey] }] }));
                showToast(`أُنشئ الدمج «${name}» — مراجع فقط`); ctx.onOpenAlbum("fusion:" + id, name);
              }} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>دمج وفتح</button>
            </div>
          </div>
        )}

        {panel === "rename" && (
          <div className="glass p-4 mb-3 anim-sheet">
            <p className="font-bold">تغيير اسم العرض (لا يغير ملفات أو ألبوم النظام)</p>
            <div className="flex gap-2 mt-3">
              <input value={renameDraft} onChange={(e) => setRenameDraft(e.target.value)} placeholder={displayTitle} className="glass-nav flex-1 min-w-0 px-4 py-3 text-sm outline-none bg-transparent" />
              <button onClick={() => { if (!renameDraft.trim()) return; updateV12((p: any) => ({ renamed: { ...p.renamed, [albumKey]: renameDraft.trim() } })); setRenameDraft(""); showToast("حُفظ الاسم الجديد"); }}
                className="glass-soft px-4 py-3 text-sm font-bold shrink-0" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>حفظ</button>
            </div>
          </div>
        )}

        {panel === "stats" && (
          <div className="glass p-4 mb-3 anim-sheet">
            <p className="font-bold">Album Statistics — أعداد حقيقية من بيانات المعاينة</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 text-sm">
              {[["الصور", photos.length - videos], ["الفيديوهات", videos], ["المساحة التقديرية", `${totalMB.toFixed(1)} MB`],
                ["المفضلة داخل الألبوم", photos.filter((p: Photo) => favs.has(p.id)).length],
                ["المعدلة", photos.filter((p: Photo) => p.edited).length],
                ["متوسط الجودة التقديرية", photos.length ? `${Math.round(photos.reduce((a: number, p: Photo) => a + p.quality, 0) / photos.length)}٪` : "—"],
                ["الأماكن", places.join("، ") || "—"], ["المصادر", [...new Set(photos.map((p: Photo) => p.source))].join("، ") || "—"]].map(([k, v]) => (
                <div key={k as string} className="glass-soft px-3 py-2.5"><p className="text-xs opacity-65">{k}</p><p className="font-bold mt-0.5 [overflow-wrap:anywhere]">{v}</p></div>
              ))}
            </div>
          </div>
        )}

        {panel === "widget" && (
          <div className="glass p-4 mb-3 anim-sheet">
            <p className="font-bold">Album Widget / Shortcut — معاينة داخل التطبيق</p>
            <div className="relative overflow-hidden max-w-xs mt-3" style={{ borderRadius: 28, aspectRatio: "1/1" }}>
              <AlbumCover12 styleId="living" photos={photos} coverPhoto={coverPhoto} focus={coverCfg.focus} paused={livingPaused} title={displayTitle} accent={cfg.accent} />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white" style={{ background: "linear-gradient(to top, rgba(0,0,0,.85), transparent)" }}>
                <p className="font-display text-2xl">{displayTitle}</p><p className="text-xs opacity-85">{photos.length} صورة · يتغير تلقائيًا</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              <button onClick={() => { updateV12({ widgetKey: albumKey }); showToast("عُيّن ودجت هذا الألبوم داخل التطبيق"); }} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>تعيين كودجت داخلي</button>
              <button onClick={() => { updateV12({ shortcutKey: albumKey }); showToast("حُفظ اختصار داخل التطبيق"); }} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>اختصار داخلي</button>
            </div>
            <p className="text-xs opacity-75 mt-2">ودجت واختصار شاشة الجهاز الفعليان يحتاجان نسخة Android — هنا معاينة وحفظ اختيار صادقان.</p>
          </div>
        )}

        <div className="glass-nav flex items-center gap-2 px-4 py-0.5 mb-3">
          <Search size={17} className="shrink-0 opacity-90" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث داخل الألبوم…" className="bg-transparent flex-1 py-3 outline-none text-sm min-w-0" />
          {q && <button aria-label="مسح" onClick={() => setQ("")}><X size={16} /></button>}
        </div>

        {calendar ? (
          <div className="space-y-5">
            {[...new Map(list.map((p: Photo) => [monthKey(p.date), list.filter((x: Photo) => monthKey(x.date) === monthKey(p.date))])).entries()].map(([month, items]: any) => (
              <div key={month}>
                <p className="font-bold mb-2 flex items-center gap-2"><CalendarDays size={16} />{month} · {items.length} صورة</p>
                <div className="grid grid-cols-7 gap-1.5">
                  {Array.from({ length: 31 }).map((_, d) => {
                    const dayPhotos = items.filter((p: Photo) => Number(toEnDigits(p.date).split("/")[2]) === d + 1);
                    return dayPhotos.length ? (
                      <button key={d} onClick={() => onOpen(dayPhotos[0].id)} className="relative aspect-square overflow-hidden" style={{ borderRadius: 10 }} aria-label={`يوم ${d + 1}: ${dayPhotos.length} صورة`}>
                        <img src={dayPhotos[0].src} alt={dayPhotos[0].title} className="w-full h-full object-cover" style={{ objectPosition: dayPhotos[0].pos }} />
                        <span className="absolute top-0.5 start-1 text-[10px] font-bold text-white" style={{ textShadow: "0 1px 6px #000" }}>{d + 1}</span>
                        {dayPhotos.length > 1 && <span className="absolute bottom-0.5 end-1 text-[10px] text-white" style={{ textShadow: "0 1px 6px #000" }}>+{dayPhotos.length - 1}</span>}
                      </button>
                    ) : <span key={d} className="aspect-square grid place-items-center text-[10px] opacity-35 glass-soft" style={{ borderRadius: 10 }}>{d + 1}</span>;
                  })}
                </div>
              </div>
            ))}
            {!list.length && <p className="glass-soft px-4 py-3 text-sm">لا صور في التقويم لهذا العرض.</p>}
          </div>
        ) : list.length === 0 ? (
          <p className="glass-soft px-4 py-3 text-sm opacity-85">لا صور مطابقة داخل هذا الألبوم.</p>
        ) : (
          <div style={{ transform: `scale(${Math.min(1.15, Math.max(.85, cfg.size / 100))})`, transformOrigin: "top center" }}>
            <AlbumDesignGrid design={design} list={list} favs={favs} cfg={cfg} onOpen={onOpen} onMenu={onMenu} onFav={onFav}
              selectMode={selectMode} selected={selected} onToggleSelect={toggleSelect} />
          </div>
        )}

        <AlbumAssistant photos={photos} favs={favs} onOpen={onOpen} onPlay={() => ctx.onPlay(photos)} />
        <div className="glass p-4 mt-4">
          <p className="font-bold text-sm mb-2">ملاحظات الألبوم</p>
          <textarea value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} rows={2} placeholder="اكتب ملاحظة عن هذا الألبوم…"
            className="glass-soft w-full px-3.5 py-3 text-sm outline-none bg-transparent resize-none" />
          <button onClick={() => onSaveNote(noteDraft)} className="glass-soft mt-2 px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.28)" }}>حفظ الملاحظة</button>
        </div>
      </>)}

      {/* Three-dot Liquid Glass bottom sheet, grouped */}
      {menuOpen && (
        <div className="fixed inset-0 z-[60] overflow-y-auto pt-[max(1rem,var(--safe-area-inset-top))]" style={{ background: "rgba(0,0,0,.45)", backdropFilter: "blur(6px) saturate(150%)" }} onClick={() => setMenuOpen(false)}>
          <div className="min-h-full flex items-end justify-center">
            <div className="glass w-full max-w-md m-3 p-4 anim-sheet" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center gap-3">
                <img src={coverPhoto.src} alt={displayTitle} className="w-14 h-14 object-cover" style={{ borderRadius: 18, objectPosition: coverPhoto.pos }} />
                <div className="min-w-0 flex-1"><p className="font-bold truncate">{displayTitle}</p><p className="text-xs opacity-70">{photos.length} صورة · {videos} فيديو</p></div>
                <button aria-label="إغلاق القائمة" onClick={() => setMenuOpen(false)} className="glass-soft p-2" style={{ borderRadius: 999 }}><X size={17} /></button>
              </div>
              {menuGroups.map(([group, items]) => (
                <div key={group} className="mt-4">
                  <p className="text-xs font-bold opacity-70 px-1 mb-1.5">{group}</p>
                  <div className="space-y-1.5">
                    {items.map(([label, fn]) => (
                      <button key={label} onClick={() => { fn(); if (!["تحديد متعدد — Smart Selection"].includes(label)) setMenuOpen(false); }}
                        className="w-full glass-soft px-4 py-3 text-start text-sm">{label}</button>
                    ))}
                  </div>
                </div>
              ))}
              <div className="mt-4 p-3" style={{ borderRadius: 16, background: "rgba(225,29,72,.16)", border: "1px solid rgba(253,164,175,.45)" }}>
                {isDeletable ? (<>
                  <p className="text-sm font-bold text-rose-100">حذف الألبوم ≠ حذف الصور الأصلية</p>
                  <p className="text-xs opacity-85 mt-1">سيُحذف تعريف هذا الألبوم الافتراضي فقط، وتبقى كل الصور في المكتبة.</p>
                  <button onClick={deleteAlbumDef} className="w-full mt-2.5 py-2.5 font-bold text-sm text-white" style={{ borderRadius: 999, background: "rgba(225,29,72,.6)" }}>تأكيد حذف تعريف الألبوم</button>
                </>) : (
                  <p className="text-sm">هذا ألبوم نظام/مصدر في المعاينة فلا يُحذف تعريفه هنا — الصور الأصلية لا تُحذف من قائمة الألبوم أبدًا؛ حذف صورة يكون من قائمتها إلى سلة الاسترداد.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Album Guest: only this album */}
      {guest && (
        <div className="fixed inset-0 z-[65] overflow-y-auto pt-[max(1rem,var(--safe-area-inset-top))] pb-8 text-white" style={{ background: "rgba(0,0,0,.96)", backdropFilter: "blur(16px) saturate(150%)" }}>
          <div className="max-w-4xl mx-auto px-4">
            <div className="flex items-center justify-between gap-3 py-3">
              <div><p className="font-display text-3xl">{displayTitle}</p><p className="text-xs opacity-75">وضع الضيف — هذا الألبوم فقط، بقية المكتبة مخفية داخل التطبيق</p></div>
              <button onClick={() => setGuest(false)} className="glass-soft px-4 py-2.5 text-sm font-bold text-white shrink-0" style={{ borderRadius: 999 }}><X size={15} className="inline" /> خروج</button>
            </div>
            <AlbumDesignGrid design={design} list={photos} favs={favs} cfg={cfg} onOpen={onOpen} onMenu={() => showToast("قائمة الصورة معطلة في وضع الضيف")} onFav={() => showToast("المفضلة معطلة في وضع الضيف")} />
          </div>
        </div>
      )}
    </section>
  );
}
/* ---------- 12.0 Album Infinity Hub ---------- */
function AlbumInfinityHub({ ctx, page }: any) {
  const v12 = ctx.v12, updateV12 = ctx.updateV12, showToast = ctx.showToast;
  const visible: Photo[] = ctx.visible || [], people: Person[] = ctx.people || [], favs: Set<string> = ctx.favs;
  const initial = page === "v12:smart" ? "smart" : page === "v12:fusion" ? "fusion" : page === "v12:visual" ? "visual"
    : page === "v12:people" ? "people" : page === "v12:pets" ? "pets" : page === "v12:organize" ? "organize"
    : page === "v12:selection" ? "selection" : page === "v12:doctor" ? "doctor" : page === "v12:about" ? "about"
    : page === "v12:designs" || page === "v12:designer" || page === "v12:cover" ? "designs" : "overview";
  const [tab, setTab] = useState(initial);
  useEffect(() => { setTab(initial); }, [page]); // eslint-disable-line
  const [saName, setSaName] = useState(""); const [saTag, setSaTag] = useState(""); const [saPlace, setSaPlace] = useState("");
  const [saMonth, setSaMonth] = useState(""); const [saPerson, setSaPerson] = useState(""); const [saFav, setSaFav] = useState(false);
  const [saKeyword, setSaKeyword] = useState("");
  const [fusionName, setFusionName] = useState(""); const [fusionKeys, setFusionKeys] = useState<string[]>([]);
  const [visualQ, setVisualQ] = useState(""); const [shotQ, setShotQ] = useState("");
  const [sharedSel, setSharedSel] = useState<string[]>([]);
  const [mergeA, setMergeA] = useState(""); const [mergeB, setMergeB] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirmBatch, setConfirmBatch] = useState("");
  const [doctorRun, setDoctorRun] = useState(0);
  const tags = [...new Set(visible.flatMap((p) => p.tags))];
  const places = [...new Set(visible.map((p) => placeOf(p, ctx.placeOverrides || {})))];
  const months = [...new Set(visible.map((p) => monthKey(p.date)))].sort().reverse();
  const albumKeys: [string, string][] = [
    ...ALBUMS.map((a) => [a.name, a.name] as [string, string]),
    ["المفضلة", "المفضلة"], ...SMART.map((s) => ["smart:" + s.tag, s.name] as [string, string]),
    ...SOURCES.map((s) => ["source:" + s, "مصدر: " + s] as [string, string]),
  ];
  const chip = "glass-soft px-3.5 py-2.5 text-xs shrink-0";
  const tabs: [string, string][] = [["overview", "نظرة عامة"], ["smart", "Smart Album"], ["fusion", "Fusion"], ["designs", "التصاميم ٣٠"],
    ["organize", "التنظيم الذكي"], ["visual", "الذكاء البصري"], ["people", "People Universe"], ["pets", "Pet Universe"],
    ["selection", "التحديد الذكي"], ["doctor", "مركز الصيانة"], ["about", "حول 12.0"]];
  const photoRow = (list: Photo[]) => (
    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
      {list.slice(0, 14).map((p) => (
        <button key={p.id} onClick={() => ctx.onOpen(p.id)} className="shrink-0 w-20 text-start">
          <img src={p.src} alt={p.title} className="w-20 h-20 object-cover" style={{ borderRadius: 16, objectPosition: p.pos, filter: p.base }} />
          <span className="block text-[10px] truncate mt-1">{p.title}</span>
        </button>
      ))}
      {!list.length && <p className="text-sm opacity-75">لا نتائج من البيانات المتاحة.</p>}
    </div>
  );
  const visual = visualQ ? parseSearchX(visualQ, visible, people, favs, ctx.placeOverrides || {}) : { chips: [], results: [] as Photo[] };
  const shotResults = shotQ ? visible.filter((p) => (p.source === "لقطات الشاشة" || p.album === "لقطات الشاشة") && norm(p.title + " " + p.tags.join(" ")).includes(norm(shotQ))) : [];
  const personsOnly = people.filter((p) => p.kind === "person"), petsOnly = people.filter((p) => p.kind === "pet");
  const pairs: [Person, Person, number][] = [];
  personsOnly.forEach((a, i) => personsOnly.slice(i + 1).forEach((b) => {
    const n = a.photoIds.filter((id) => b.photoIds.includes(id)).length;
    if (n) pairs.push([a, b, n]);
  }));
  const sharedPhotos = sharedSel.length >= 2
    ? visible.filter((p) => sharedSel.every((id) => (people.find((x) => x.id === id)?.photoIds || []).includes(p.id))) : [];
  const toggleSel = (id: string, onlyAdd = false) => setSelected((prev) => { const n = new Set(prev); if (n.has(id)) { if (!onlyAdd) n.delete(id); } else n.add(id); return n; });
  const batchAct = async (act: string) => {
    const ids = [...selected];
    if (act === "fav") { for (const id of ids) if (!favs.has(id)) await ctx.onFav(id); showToast(`فُضّلت ${ids.length} صورة`); }
    else if (act === "export") { downloadText12("rawnaq-selection.txt", ids.map((id) => visible.find((p) => p.id === id)?.title || id).join("\n")); showToast("صُدّرت قائمة المحدد"); }
    else { for (const id of ids) await ctx.onDeletePhoto(id); showToast(`نُقلت ${ids.length} إلى سلة الاسترداد`); }
    setConfirmBatch(""); setSelected(new Set());
  };
  const dupCount = visible.length - new Set(visible.map((p) => p.src + p.pos)).size;
  const doctorChecks: [string, string, boolean][] = [
    ["التنقل وحسابي", "زر حسابي + ترس احتياطي + رجوع مكدّس — مسارات محلية لا تنتظر شبكة/ذكاء", true],
    ["الإعدادات", ctx.settingsLoaded ? "حُمّلت الإعدادات وتُحفظ تلقائيًا (قوالب/زجاج/ألبومات 12.0)" : "جارٍ تحميل الإعدادات…", !!ctx.settingsLoaded],
    ["القوالب اللونية", `${ctx.allThemes?.length || THEMES.length} قالبًا فعليًا من البيانات (الهدف 120)`, (ctx.allThemes?.length || 0) >= 120],
    ["خامات الزجاج", `${MATERIALS.length} خامة فعلية (الهدف 44) — منفصلة عن القوالب`, MATERIALS.length >= 44],
    ["تصاميم الألبومات", `${ALBUM_DESIGNS_12.length} تصميمًا فعليًا (الهدف 30)`, ALBUM_DESIGNS_12.length === 30],
    ["تخطيطات المعرض", `${VIEW_MODES.length} تخطيطًا فعليًا (الهدف 18)`, VIEW_MODES.length >= 18],
    ["محرك الزجاج", ctx.v11?.safeMode ? "الوضع الآمن مفعّل — الزجاج متوقف عمدًا" : "زجاج هادئ، طبقات زخرفية لا تعترض اللمس (pointer-events)", true],
    ["فهرس الصور", `${visible.length} صورة مرئية · ${dupCount} مكررة المصدر/الموضع في المعاينة`, true],
    ["نماذج الذكاء", "لا نموذج وجوه/حيوانات/OCR في الويب — قواعد محلية موسومة بصدق", false],
    ["الخزنة والبصمة", "قفل تنظيمي فقط في الويب — تشفير وبصمة يحتاجان Android", false],
    ["الأخطاء المسجلة", `${(ctx.v11?.errors || []).length} خطأ في مركز الأخطاء`, (ctx.v11?.errors || []).length === 0],
    ["ألبومات 12.0", `${(v12.smartAlbums || []).length} ذكي · ${(v12.fusions || []).length} مدمج · ${Object.keys(v12.albumDesign || {}).length} تصميم محفوظ لألبوم`, true],
  ];
  return (
    <section>
      <div className="glass p-4">
        <p className="font-display text-3xl">Album Infinity <span className="text-base opacity-80">12.0</span></p>
        <p className="text-sm opacity-85 mt-1">{ALBUM_DESIGNS_12.length} تصميم ألبوم · {COVER_STYLES_12.length} غلاف · {ctx.allThemes?.length || THEMES.length} قالب · {MATERIALS.length} خامة · {VIEW_MODES.length} تخطيط معرض — أعداد حقيقية من البيانات.</p>
        <div className="flex gap-2 overflow-x-auto no-scrollbar mt-3 pb-1 -mx-1 px-1">
          {tabs.map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)} className={chip} style={{ borderRadius: 999, background: tab === id ? "rgba(255,255,255,.32)" : undefined, fontWeight: tab === id ? 700 : 400 }}>{label}</button>
          ))}
        </div>
      </div>

      {tab === "overview" && (
        <div className="space-y-4 mt-4">
          {(v12.widgetKey || v12.shortcutKey) && (
            <div className="glass p-4">
              <p className="font-bold text-sm">ودجت/اختصار داخل التطبيق</p>
              <button onClick={() => ctx.onOpenAlbum(v12.widgetKey || v12.shortcutKey)} className="glass-soft mt-2 px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>
                فتح {albumTitle(v12.widgetKey || v12.shortcutKey)}</button>
            </div>
          )}
          <div>
            <p className="font-bold mb-2 px-1">ألبوماتي — غلاف Living متحرك لكل ألبوم</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {ALBUMS.map((a) => { const list = ctx.albumPhotos(a.name); return (
                <button key={a.name} onClick={() => ctx.onOpenAlbum(a.name)} className="relative overflow-hidden text-start group" style={{ borderRadius: "calc(var(--radius)*1.05)" }}>
                  <span className="block h-36 sm:h-44 relative">
                    <LivingCover12 photos={list.length ? list : PHOTOS} paused={!!v12.livingPaused || ctx.perf === "Battery Saver" || ctx.motion?.reduced} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-700" />
                  </span>
                  <span className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,.82), transparent 58%)" }} />
                  <span className="absolute bottom-3 start-3.5 end-3 text-white">
                    <span className="block font-bold">{v12.renamed?.[a.name] || a.name}{(v12.pinned12 || []).includes(a.name) ? " · مثبّت" : ""}</span>
                    <span className="block text-xs opacity-85">{list.length} صورة · {ALBUM_DESIGNS_12.find((d) => d[0] === (v12.albumDesign?.[a.name] || v12.globalDesign))?.[1]}</span>
                  </span>
                </button>); })}
            </div>
          </div>
          {((v12.smartAlbums || []).length > 0 || (v12.fusions || []).length > 0) && (
            <div className="glass p-4">
              <p className="font-bold mb-2">ألبوماتي الذكية والمدمجة</p>
              <div className="flex flex-wrap gap-2">
                {(v12.smartAlbums || []).map((s: any) => (
                  <button key={s.id} onClick={() => ctx.onOpenAlbum("smart12:" + s.id, s.name)} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>
                    <Sparkles size={14} className="inline" /> {s.name} · {ctx.albumPhotos("smart12:" + s.id).length}</button>
                ))}
                {(v12.fusions || []).map((f: any) => (
                  <button key={f.id} onClick={() => ctx.onOpenAlbum("fusion:" + f.id, f.name)} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>
                    <GitMerge size={14} className="inline" /> {f.name} · {ctx.albumPhotos("fusion:" + f.id).length}</button>
                ))}
              </div>
            </div>
          )}
          <div className="glass p-4 text-sm space-y-1.5">
            <p className="font-bold">كل أنواع الألبومات متاحة داخل أي ألبوم</p>
            <p className="opacity-85">Smart بقواعد · Living بغلاف متحرك · Story فيلم سينمائي · Inside فرعية · Fusion دمج · Journal يوميات · Calendar تقويم · Guest ضيف · DNA تفضيلات محفوظة · Statistics إحصائيات · Widget/Shortcut معاينة داخلية.</p>
            <button onClick={() => ctx.onOpenAlbum("السفر")} className="glass-soft px-4 py-2.5 font-bold mt-1" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>جرّب داخل ألبوم السفر</button>
          </div>
        </div>
      )}

      {tab === "smart" && (
        <div className="glass p-4 mt-4 space-y-3">
          <p className="font-bold">Smart Album — يتحدث تلقائيًا حسب القواعد (مراجع فقط)</p>
          <input value={saName} onChange={(e) => setSaName(e.target.value)} placeholder="اسم الألبوم الذكي…" className="glass-nav w-full px-4 py-3 text-sm outline-none bg-transparent" />
          <div className="grid sm:grid-cols-2 gap-2">
            {[["التصنيف/الوسم", saTag, setSaTag, tags], ["المكان", saPlace, setSaPlace, places], ["الشهر", saMonth, setSaMonth, months]].map(([label, val, setter, opts]: any) => (
              <label key={label} className="text-sm">{label}
                <select value={val} onChange={(e) => setter(e.target.value)} className="glass-soft w-full mt-1 px-3.5 py-2.5 text-sm bg-transparent" style={{ borderRadius: 999 }}>
                  <option value="">أي</option>{opts.map((o: string) => <option key={o} value={o}>{o}</option>)}
                </select></label>
            ))}
            <label className="text-sm">الشخص
              <select value={saPerson} onChange={(e) => setSaPerson(e.target.value)} className="glass-soft w-full mt-1 px-3.5 py-2.5 text-sm bg-transparent" style={{ borderRadius: 999 }}>
                <option value="">أي</option>{people.map((p) => <option key={p.id} value={p.id}>{p.name || "بلا اسم"}</option>)}
              </select></label>
          </div>
          <input value={saKeyword} onChange={(e) => setSaKeyword(e.target.value)} placeholder="كلمة مفتاحية في العنوان/الوسوم (قاعدة مخصصة)…" className="glass-nav w-full px-4 py-3 text-sm outline-none bg-transparent" />
          <label className="flex items-center gap-3 text-sm glass-soft px-4 py-3" style={{ borderRadius: 999 }}>
            <input type="checkbox" checked={saFav} onChange={(e) => setSaFav(e.target.checked)} className="w-5 h-5 accent-white" /> المفضلة فقط</label>
          <button onClick={() => {
            const name = saName.trim(); if (!name) { showToast("اكتب اسم الألبوم الذكي"); return; }
            const id = "smart12-" + Date.now();
            updateV12((p: any) => ({ smartAlbums: [...(p.smartAlbums || []), { id, name, rules: { tag: saTag, place: saPlace, month: saMonth, personId: saPerson, favOnly: saFav, keyword: saKeyword.trim() } }] }));
            setSaName(""); showToast(`أُنشئ Smart Album «${name}» ويتحدث تلقائيًا`); ctx.onOpenAlbum("smart12:" + id, name);
          }} className="glass-soft w-full py-3 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.32)" }}>إنشاء وفتح</button>
          <div className="space-y-2">
            {(v12.smartAlbums || []).map((s: any) => (
              <div key={s.id} className="glass-soft px-3.5 py-2.5 flex items-center gap-2 text-sm flex-wrap">
                <button onClick={() => ctx.onOpenAlbum("smart12:" + s.id, s.name)} className="font-bold flex-1 text-start min-w-36">{s.name} · {ctx.albumPhotos("smart12:" + s.id).length} صورة الآن</button>
                <span className="text-xs opacity-70">{[s.rules?.tag, s.rules?.place, s.rules?.month, s.rules?.keyword, s.rules?.favOnly ? "مفضلة" : ""].filter(Boolean).join(" · ") || "كل الصور"}</span>
                <button aria-label="حذف الألبوم الذكي" onClick={() => updateV12((p: any) => ({ smartAlbums: (p.smartAlbums || []).filter((x: any) => x.id !== s.id) }))} className="p-1.5"><Trash2 size={15} /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "fusion" && (
        <div className="glass p-4 mt-4 space-y-3">
          <p className="font-bold">Album Fusion — اختر ألبومين أو أكثر، دمج بالمراجع دون تكرار</p>
          <input value={fusionName} onChange={(e) => setFusionName(e.target.value)} placeholder="اسم الألبوم المدمج…" className="glass-nav w-full px-4 py-3 text-sm outline-none bg-transparent" />
          <div className="flex flex-wrap gap-1.5">
            {albumKeys.map(([key, label]) => (
              <button key={key} aria-pressed={fusionKeys.includes(key)} onClick={() => setFusionKeys(fusionKeys.includes(key) ? fusionKeys.filter((x) => x !== key) : [...fusionKeys, key])}
                className="glass-soft px-3.5 py-2 text-xs" style={{ borderRadius: 999, background: fusionKeys.includes(key) ? "rgba(255,255,255,.34)" : undefined }}>
                {fusionKeys.includes(key) && <Check size={12} className="inline" />} {label} · {ctx.albumPhotos(key).length}</button>
            ))}
          </div>
          <button onClick={() => {
            if (fusionKeys.length < 2) { showToast("اختر ألبومين على الأقل للدمج"); return; }
            const id = "fusion-" + Date.now(); const name = fusionName.trim() || fusionKeys.map((k) => albumTitle(k)).join(" + ");
            updateV12((p: any) => ({ fusions: [...(p.fusions || []), { id, name, keys: fusionKeys }] }));
            setFusionName(""); setFusionKeys([]); showToast(`دُمج «${name}» دون تكرار ملفات`); ctx.onOpenAlbum("fusion:" + id, name);
          }} className="glass-soft w-full py-3 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.32)" }}>دمج {fusionKeys.length} ألبومات وفتح</button>
          <div className="space-y-2">
            {(v12.fusions || []).map((f: any) => (
              <div key={f.id} className="glass-soft px-3.5 py-2.5 flex items-center gap-2 text-sm">
                <button onClick={() => ctx.onOpenAlbum("fusion:" + f.id, f.name)} className="font-bold flex-1 text-start">{f.name} · {ctx.albumPhotos("fusion:" + f.id).length} صورة بلا تكرار</button>
                <button aria-label="حذف الدمج" onClick={() => updateV12((p: any) => ({ fusions: (p.fusions || []).filter((x: any) => x.id !== f.id) }))} className="p-1.5"><Trash2 size={15} /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "designs" && (
        <div className="mt-4 space-y-3">
          <p className="text-sm opacity-85 px-1">معاينة حية لكل تصميم بصور المكتبة. التطبيق على ألبوم واحد أو الكل يكون من داخل الألبوم، وهنا تعيين الافتراضي العام.</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {ALBUM_DESIGNS_12.map(([id, name, ar]) => (
              <div key={id} className="glass-soft p-2" style={{ outline: v12.globalDesign === id ? "2px solid #fff" : "none", outlineOffset: 2 }}>
                <div className="pointer-events-none overflow-hidden" style={{ maxHeight: 150 }}>
                  <AlbumDesignGrid design={id} list={visible.slice(0, 6)} favs={favs} cfg={DEF_DESIGNER} onOpen={() => {}} onMenu={() => {}} onFav={() => {}} />
                </div>
                <p className="text-xs font-bold mt-2" dir="ltr">{name}</p><p className="text-[11px] opacity-75">{ar}</p>
                <button onClick={() => { updateV12({ globalDesign: id, albumDesign: {} }); showToast(`التصميم العام الآن ${name} لكل الألبومات`); }}
                  className="glass-soft w-full py-2 text-[11px] font-bold mt-2" style={{ borderRadius: 999, background: v12.globalDesign === id ? "rgba(255,255,255,.32)" : undefined }}>
                  {v12.globalDesign === id ? "الافتراضي الحالي" : "تطبيق على كل الألبومات"}</button>
              </div>
            ))}
          </div>
          <div className="glass p-4 text-sm">
            <p className="font-bold">Cover Studio — {COVER_STYLES_12.length} أسلوبًا</p>
            <p className="opacity-85 mt-1">{COVER_STYLES_12.map((c) => c[1]).join(" · ")}. يُضبط لكل ألبوم من داخله مع اختيار الصورة وموضع القص واقتراح أفضل غلاف.</p>
            <button onClick={() => ctx.onOpenAlbum("السفر")} className="glass-soft px-4 py-2.5 font-bold mt-2" style={{ borderRadius: 999 }}>فتح Cover Studio داخل ألبوم</button>
          </div>
        </div>
      )}

      {tab === "organize" && (
        <div className="mt-4 space-y-4">
          <div>
            <p className="font-bold mb-2 px-1">تصنيفات ذكية — الصورة الواحدة في عدة ألبومات افتراضية دون نسخ</p>
            <div className="flex flex-wrap gap-2">
              {OBJECT_CATS.map((c) => { const n = visible.filter((p) => objectMatch(c, p)).length; return (
                <button key={c.name} onClick={() => ctx.onOpenAlbum("object:" + c.name)} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>{c.name} · {n}</button>); })}
              <button onClick={() => ctx.onOpenAlbum("favorites", "المفضلة")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>المفضلة · {favs.size}</button>
              <button onClick={() => ctx.onOpenAlbum("archive", "الأرشيف")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>الأرشيف · {ctx.albumPhotos("archive").length}</button>
            </div>
          </div>
          <div>
            <p className="font-bold mb-2 px-1">حسب المصدر — فقط عند وجود معلومة مصدر فعلية، لا تخمين</p>
            <div className="flex flex-wrap gap-2">
              {SOURCES.map((s) => { const n = visible.filter((p) => p.source === s).length; return (
                <button key={s} onClick={() => ctx.onOpenAlbum("source:" + s)} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>{s} · {n}</button>); })}
              <span className="glass-soft px-4 py-2.5 text-sm opacity-80" style={{ borderRadius: 999 }}>غير معروف المصدر · {visible.filter((p) => !SOURCES.includes(p.source)).length}</span>
            </div>
            <p className="text-xs opacity-70 mt-2 px-1">مصادر مثل Telegram وMeta AI تظهر عند توفرها في بيانات الصورة فعليًا؛ غيابها يعني «غير معروف» لا تخمينًا.</p>
          </div>
          <div className="glass p-4">
            <p className="font-bold">قاعدة تنظيم مخصصة</p>
            <p className="text-sm opacity-85 mt-1">أنشئها كـ Smart Album بكلمة مفتاحية/وسم/مكان/شخص — تتحدث تلقائيًا.</p>
            <button onClick={() => setTab("smart")} className="glass-soft px-4 py-2.5 text-sm font-bold mt-2" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>إنشاء قاعدة في Smart Album</button>
          </div>
        </div>
      )}

      {tab === "visual" && (
        <div className="mt-4 space-y-4">
          <div className="glass p-4">
            <p className="font-bold">Visual Memory — بحث بوصف طبيعي فوق الوسوم والبيانات (قواعد محلية، لا نموذج بصري في الويب)</p>
            <input value={visualQ} onChange={(e) => setVisualQ(e.target.value)} placeholder="مثال: صور البحر عند الغروب / حصان أسود / فيديو ليل…"
              className="glass-nav w-full px-4 py-3 text-sm outline-none bg-transparent mt-3" />
            {visual.chips.length > 0 && <p className="text-xs mt-2 opacity-85">فُهمت كـ: {visual.chips.join(" · ")} — {visual.results.length} نتيجة حقيقية</p>}
            <div className="mt-3">{visualQ ? photoRow(visual.results) : <p className="text-sm opacity-75">اكتب وصفًا لعرض النتائج.</p>}</div>
          </div>
          <div className="glass p-4">
            <p className="font-bold">Smart Categories</p>
            <div className="flex flex-wrap gap-2 mt-2.5">
              {["سيارات", "ساعات", "عطور", "ملابس", "طعام", "أماكن", "طبيعة"].map((name) => {
                const cat = OBJECT_CATS.find((c) => c.name === name);
                const n = name === "أماكن" ? places.length : name === "عطور" ? visible.filter((p) => p.tags.includes("عطر")).length
                  : cat ? visible.filter((p) => objectMatch(cat, p)).length : 0;
                return <button key={name} onClick={() => cat ? ctx.onOpenAlbum("object:" + name) : showToast(`${name}: ${n} من البيانات المتاحة — التصنيف البصري الكامل يحتاج نموذجًا`)}
                  className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>{name} · {n}</button>;
              })}
            </div>
          </div>
          <div className="glass p-4">
            <p className="font-bold">Screenshot Reader — بحث في نصوص لقطات الشاشة المتاحة</p>
            <input value={shotQ} onChange={(e) => setShotQ(e.target.value)} placeholder="ابحث في عناوين ووسوم اللقطات…"
              className="glass-nav w-full px-4 py-3 text-sm outline-none bg-transparent mt-3" />
            <div className="mt-3">{shotQ ? photoRow(shotResults) : <p className="text-sm opacity-75">{visible.filter((p) => p.source === "لقطات الشاشة").length} لقطة شاشة — استخراج OCR من البكسلات يحتاج نموذجًا في Android.</p>}</div>
          </div>
          <div className="glass p-4 space-y-3">
            <p className="font-bold">Smart Privacy + Smart Quality — اقتراحات فقط، لا حذف تلقائي</p>
            <div><p className="text-sm font-bold mb-1.5">يُقترح حمايتها (لقطات/غير مصنفة): {visible.filter((p) => p.source === "لقطات الشاشة" || p.unclassified).length}</p>
              {photoRow(visible.filter((p) => p.source === "لقطات الشاشة" || p.unclassified))}</div>
            <div><p className="text-sm font-bold mb-1.5">ضعيفة الجودة تقديريًا (&lt;٧٠): {visible.filter((p) => p.quality < 70).length}</p>
              {photoRow(visible.filter((p) => p.quality < 70))}</div>
            <div><p className="text-sm font-bold mb-1.5">مجموعات متشابهة (مكان+وسم): {stacksOf(visible, ctx.placeOverrides || {}).length}</p>
              <div className="flex flex-wrap gap-2">{stacksOf(visible, ctx.placeOverrides || {}).slice(0, 8).map((s: any) => (
                <button key={s.key} onClick={() => ctx.onTool("stacks")} className="glass-soft px-3.5 py-2 text-xs" style={{ borderRadius: 999 }}>{s.key} · {s.list.length}</button>))}</div></div>
            <p className="text-xs opacity-75">Photo Rescue وSmart Highlights وSmart Moment بمعناها النموذجي تحتاج ملفات حقيقية ونماذج في Android — لا نتائج وهمية هنا.</p>
          </div>
        </div>
      )}

      {(tab === "people" || tab === "pets") && (
        <div className="mt-4 space-y-4">
          <div className="glass p-4 text-sm">
            <p className="font-bold">{tab === "people" ? "People Universe" : "Pet Universe"}</p>
            <p className="opacity-85 mt-1">{tab === "people"
              ? "ألبوم لكل شخص بتعيين يدوي في المعاينة — لا تخمين أسماء ولا بحث هويات. تجميع الوجوه الحقيقي يحتاج نموذجًا محليًا وبموافقتك في Android."
              : "ألبوم لكل حيوان بتعيين يدوي وتصحيح يدوي — مصنّف القطط/الكلاب يحتاج نموذجًا في Android."}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <button onClick={() => ctx.onTool(tab === "people" ? "add-person" : "add-pet")} className="glass-soft px-4 py-2.5 font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>
                {tab === "people" ? "إضافة شخص" : "إضافة حيوان"}</button>
              <button onClick={() => ctx.onOpenAlbum("unnamed", "وجوه غير مسماة")} className="glass-soft px-4 py-2.5" style={{ borderRadius: 999 }}>
                غير المسماة · {visible.filter((p) => personPhotoCount(people, p.id) === 0).length}</button>
              <button onClick={() => ctx.onTool("review")} className="glass-soft px-4 py-2.5" style={{ borderRadius: 999 }}>مراجعة وتصحيح التصنيف</button>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {(tab === "people" ? personsOnly : petsOnly).map((pr) => {
              const list = visible.filter((p) => pr.photoIds.includes(p.id));
              const cover = list.find((p) => p.id === pr.coverPhotoId) || list[0];
              const years = [...new Set(list.map((p) => toEnDigits(p.date).slice(0, 4)))].sort();
              return (
                <div key={pr.id} className="glass-soft p-3 text-center">
                  <button onClick={() => ctx.onOpenPerson(pr.id)} className="block mx-auto" aria-label={pr.name || "فتح الصفحة"}>
                    {cover ? <img src={cover.src} alt={pr.name} className="w-24 h-24 object-cover mx-auto" style={{ borderRadius: 999, objectPosition: cover.pos, border: "2px solid rgba(255,255,255,.7)" }} />
                      : <span className="w-24 h-24 grid place-items-center mx-auto glass-soft" style={{ borderRadius: 999 }}>{tab === "people" ? <User size={34} /> : <PawPrint size={34} />}</span>}
                  </button>
                  <p className="font-bold mt-2 truncate">{pr.name || "بلا اسم"}</p>
                  <p className="text-xs opacity-75">{list.length} صورة · {list.filter((p) => p.kind === "video").length} فيديو{years.length ? ` · ${years.join("، ")}` : ""}</p>
                  <p className="text-[11px] opacity-65">{list.length ? `أول: ${[...list].sort((a, b) => photoTime(a) - photoTime(b))[0].date} · آخر: ${[...list].sort((a, b) => photoTime(b) - photoTime(a))[0].date}` : "لا صور معيّنة بعد"}</p>
                  <div className="flex gap-1.5 mt-2.5">
                    <button onClick={() => ctx.onOpenPerson(pr.id)} className="glass-soft flex-1 py-2 text-[11px] font-bold" style={{ borderRadius: 999 }}>الصفحة الشخصية</button>
                    <button onClick={() => list.length ? ctx.onPlay(list) : showToast("لا صور لفيلم الذكريات بعد")} className="glass-soft flex-1 py-2 text-[11px]" style={{ borderRadius: 999 }}>فيلم الذكريات</button>
                  </div>
                  <button onClick={() => ctx.onSavePerson({ ...pr, excludeFromMemories: !pr.excludeFromMemories })} className="glass-soft w-full py-2 text-[11px] mt-1.5" style={{ borderRadius: 999, background: pr.excludeFromMemories ? "rgba(255,255,255,.3)" : undefined }}>
                    {pr.excludeFromMemories ? "مخفي من الذكريات ✓" : "إخفاء من الذكريات"}</button>
                </div>
              );
            })}
            {!(tab === "people" ? personsOnly : petsOnly).length && <p className="glass-soft px-4 py-3 text-sm col-span-full">لا {tab === "people" ? "أشخاص" : "حيوانات"} بعد — أضف أولًا ثم عيّن الصور يدويًا.</p>}
          </div>
          {tab === "people" && (
            <>
              <div className="glass p-4">
                <p className="font-bold">People Intelligence — ظهور مشترك دون افتراض علاقة</p>
                {pairs.length ? <div className="space-y-1.5 mt-2">{pairs.map(([a, b, n], i) => (
                  <p key={i} className="glass-soft px-3.5 py-2.5 text-sm">{a.name || "بلا اسم"} + {b.name || "بلا اسم"} — يظهران معًا في {n} صورة</p>))}</div>
                  : <p className="text-sm opacity-75 mt-1">لا ظهور مشترك بعد من التعيينات الحالية.</p>}
                <p className="text-sm font-bold mt-4 mb-2">Shared Moments — اختر شخصين أو أكثر</p>
                <div className="flex flex-wrap gap-1.5">
                  {personsOnly.map((pr) => (
                    <button key={pr.id} aria-pressed={sharedSel.includes(pr.id)} onClick={() => setSharedSel(sharedSel.includes(pr.id) ? sharedSel.filter((x) => x !== pr.id) : [...sharedSel, pr.id])}
                      className="glass-soft px-3.5 py-2 text-xs" style={{ borderRadius: 999, background: sharedSel.includes(pr.id) ? "rgba(255,255,255,.34)" : undefined }}>{pr.name || "بلا اسم"}</button>
                  ))}
                </div>
                <div className="mt-3">{sharedSel.length >= 2 ? photoRow(sharedPhotos) : <p className="text-sm opacity-75">اختر شخصين لعرض صورهما المشتركة فعليًا.</p>}</div>
              </div>
              <div className="glass p-4">
                <p className="font-bold">Best Portrait + Face Evolution</p>
                <p className="text-sm opacity-85 mt-1">أفضل الصور الشخصية مقترحة بالجودة التقديرية، والتطور مرتب بالسنوات داخل صفحة كل شخص.</p>
                <div className="mt-2.5">{photoRow(visible.filter((p) => personPhotoCount(people, p.id) > 0).sort((a, b) => b.quality - a.quality).slice(0, 10))}</div>
              </div>
              <div className="glass p-4">
                <p className="font-bold">دمج ألبومي شخصين (مراجع تنتقل، الصور لا تُنسخ)</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  {[["الأول (يبقى)", mergeA, setMergeA], ["الثاني (يُدمج ويُحذف تعريفه)", mergeB, setMergeB]].map(([label, val, setter]: any) => (
                    <select key={label} value={val} onChange={(e) => setter(e.target.value)} aria-label={label} className="glass-soft px-3.5 py-2.5 text-sm bg-transparent flex-1 min-w-40" style={{ borderRadius: 999 }}>
                      <option value="">{label}</option>{personsOnly.map((pr) => <option key={pr.id} value={pr.id}>{pr.name || "بلا اسم"}</option>)}
                    </select>
                  ))}
                  <button onClick={async () => {
                    const a = people.find((x) => x.id === mergeA), b = people.find((x) => x.id === mergeB);
                    if (!a || !b || a.id === b.id) { showToast("اختر شخصين مختلفين للدمج"); return; }
                    await ctx.onSavePerson({ ...a, photoIds: [...new Set([...a.photoIds, ...b.photoIds])] });
                    await ctx.onDeletePerson(b.id); setMergeA(""); setMergeB("");
                    showToast(`دُمج «${b.name}» في «${a.name}» — الصور الأصلية باقية`);
                  }} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>دمج</button>
                </div>
                <p className="text-xs opacity-70 mt-2">فصل الوجوه المصنفة خطأ وتصحيحها من «مراجعة وتصحيح التصنيف» وصفحة الشخص.</p>
              </div>
            </>
          )}
        </div>
      )}

      {tab === "selection" && (
        <div className="mt-4">
          <div className="glass p-4 mb-3">
            <p className="font-bold">Smart Selection — المحدد فعليًا: {selected.size} · اسحب فوق الصور أو انقر</p>
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {([["all", "الكل"], ["day", "يوم أول صورة"], ["month", "شهر أول صورة"], ["similar", "المتشابهة"], ["quality", "جودة عالية"], ["person", "فيها أشخاص"], ["source", "نفس المصدر"], ["size", "كبيرة"]] as const).map(([k, label]) => (
                <button key={k} onClick={() => {
                  const first = visible[0];
                  const ids = k === "all" ? visible.map((p) => p.id)
                    : k === "day" ? visible.filter((p) => p.date === first?.date).map((p) => p.id)
                    : k === "month" ? visible.filter((p) => monthKey(p.date) === monthKey(first?.date || "")).map((p) => p.id)
                    : k === "similar" ? visible.filter((p) => p.tags.some((t) => first?.tags.includes(t))).map((p) => p.id)
                    : k === "quality" ? visible.filter((p) => p.quality >= 90).map((p) => p.id)
                    : k === "source" ? visible.filter((p) => p.source === first?.source).map((p) => p.id)
                    : k === "size" ? visible.filter((p) => p.size >= 6).map((p) => p.id)
                    : visible.filter((p) => personPhotoCount(people, p.id) > 0).map((p) => p.id);
                  setSelected(new Set(ids)); showToast(`حُدّدت ${ids.length} صورة`);
                }} className="glass-soft px-3 py-2 text-xs" style={{ borderRadius: 999 }}>{label}</button>
              ))}
              <button onClick={() => setSelected(new Set())} className="glass-soft px-3 py-2 text-xs" style={{ borderRadius: 999 }}>مسح</button>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              <button disabled={!selected.size} onClick={() => batchAct("fav")} className="glass-soft px-4 py-2.5 text-sm font-bold disabled:opacity-40" style={{ borderRadius: 999 }}>مفضلة جماعية</button>
              <button disabled={!selected.size} onClick={() => batchAct("export")} className="glass-soft px-4 py-2.5 text-sm disabled:opacity-40" style={{ borderRadius: 999 }}>تصدير قائمة</button>
              <button disabled={!selected.size} onClick={() => setConfirmBatch("archive")} className="glass-soft px-4 py-2.5 text-sm disabled:opacity-40" style={{ borderRadius: 999 }}>أرشفة جماعية</button>
              <button disabled={!selected.size} onClick={() => setConfirmBatch("delete")} className="px-4 py-2.5 text-sm text-rose-100 disabled:opacity-40" style={{ borderRadius: 999, background: "rgba(225,29,72,.4)", border: "1px solid rgba(253,164,175,.6)" }}>حذف جماعي</button>
            </div>
            {confirmBatch && (
              <div className="mt-3 p-3" style={{ borderRadius: 16, background: "rgba(225,29,72,.2)", border: "1px solid rgba(253,164,175,.5)" }}>
                <p className="text-sm">تأكيد نقل {selected.size} صورة إلى سلة الاسترداد؟ قابلة للاستعادة.</p>
                <div className="flex gap-2 mt-2">
                  <button onClick={() => batchAct(confirmBatch)} className="flex-1 py-2.5 font-bold text-sm text-white" style={{ borderRadius: 999, background: "rgba(225,29,72,.65)" }}>نعم، انقل {selected.size}</button>
                  <button onClick={() => setConfirmBatch("")} className="flex-1 glass-soft py-2.5 text-sm" style={{ borderRadius: 999 }}>إلغاء</button>
                </div>
              </div>
            )}
          </div>
          <AlbumDesignGrid design="classic-grid" list={visible} favs={favs} cfg={DEF_DESIGNER} onOpen={ctx.onOpen} onMenu={ctx.onMenu} onFav={ctx.onFav}
            selectMode selected={selected} onToggleSelect={toggleSel} />
        </div>
      )}

      {tab === "doctor" && (
        <div className="mt-4 space-y-3">
          <div className="glass p-4">
            <p className="font-bold">System Doctor 12 — نتائج حقيقية من حالة التطبيق، لا فحص وهمي</p>
            <div className="space-y-1.5 mt-3">
              {doctorChecks.map(([name, detail, ok]) => (
                <div key={name} className="glass-soft px-3.5 py-2.5 flex gap-2.5 items-start text-sm">
                  <span className="shrink-0 mt-0.5">{ok ? <Check size={16} color="#6fe3c1" /> : <Info size={16} color="#ffd97a" />}</span>
                  <p><b>{name}:</b> <span className="opacity-85">{detail}</span></p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              <button onClick={() => { setDoctorRun(doctorRun + 1); showToast("أُعيد الفحص من الحالة الحالية"); }} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>إعادة الفحص ({doctorRun})</button>
              <button onClick={() => ctx.updateV11({ safeMode: !ctx.v11?.safeMode })} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999, background: ctx.v11?.safeMode ? "rgba(255,255,255,.32)" : undefined }}>
                الوضع الآمن {ctx.v11?.safeMode ? "مفعّل" : "معطّل"}</button>
              <button onClick={() => ctx.settingsRecovery11()} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>استعادة التصميم الافتراضي</button>
              <button onClick={() => showToast(`أُعيد بناء الفهرس: ${OBJECT_CATS.length} تصنيفًا · ${tags.length} وسمًا · ${places.length} مكانًا من ${visible.length} صورة`)}
                className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>إعادة بناء فهرس الصور</button>
              <button onClick={() => { updateV12({ assistantLog: [] }); ctx.updateV11({ deepRecent: [] }); showToast("نُظّفت البيانات المؤقتة (سجلات فقط) — الصور والإعدادات باقية"); }}
                className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>تنظيف المؤقت</button>
              <button onClick={() => downloadText12("rawnaq-error-report.txt", (ctx.v11?.errors || []).map((e: any) => `${e.at} · ${e.where} · ${e.message}`).join("\n") || "لا أخطاء مسجلة")}
                className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>تقرير الأخطاء</button>
            </div>
          </div>
        </div>
      )}

      {tab === "about" && (
        <div className="glass p-4 mt-4 text-sm space-y-2">
          <p className="font-display text-3xl">رَوْنَق 12.0</p>
          <p className="font-bold" dir="ltr">ALBUM INFINITY · {ctx.allThemes?.length || THEMES.length} THEMES · {MATERIALS.length} GLASS · {ALBUM_DESIGNS_12.length} ALBUM DESIGNS · {VIEW_MODES.length} LAYOUTS</p>
          <p className="opacity-85">حدود معاينة الويب بصدق: لا APK/ZIP، لا MediaStore لصور الجهاز، لا نموذج وجوه/حيوانات/OCR، لا تشفير خزنة ولا بصمة، لا ودجت/اختصار شاشة جهاز، لا تسجيل صوتي. كل ذلك يحتاج نسخة Android. داخل الويب: كل زر يعمل أو يفتح حالة صادقة، والألبومات الافتراضية مراجع لا تنسخ ملفات، ولا حذف تلقائي.</p>
          <p className="opacity-85">أوضاع التجربة الستة والأداء واللغة والمظهر من حسابي ← الأداء/اللغة/مركز التصميم، وتعمل على الجوال والتابلت (قائمة جانبية من ٩٠٠px) وRTL/LTR وفاتح/داكن.</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button onClick={() => ctx.onGoAccount("themes")} className="glass-soft px-4 py-2.5 font-bold" style={{ borderRadius: 999 }}>القوالب والألوان</button>
            <button onClick={() => ctx.onGoAccount("materials")} className="glass-soft px-4 py-2.5" style={{ borderRadius: 999 }}>خامات الزجاج</button>
            <button onClick={() => setTab("doctor")} className="glass-soft px-4 py-2.5" style={{ borderRadius: 999 }}>مركز الصيانة</button>
          </div>
        </div>
      )}
    </section>
  );
}
/* ---------- viewer ---------- */
function Viewer({ photos, startId, favs, vault, note, welcomePhrase, onSaveNote, onClose, onFav, onVault, onStudio, onDelete, showToast, placeOverride, onSavePlace, peopleNames, dynamicTint, onToggleTint }: any) {
  const [idx, setIdx] = useState(Math.max(0, photos.findIndex((x: Photo) => x.id === startId)));
  const [zoom, setZoom] = useState(false);
  const [tools, setTools] = useState(true);
  const [panel, setPanel] = useState<"none" | "edit" | "info" | "delete" | "notes" | "wallpaper" | "export" | "share">("none");
  const [blurFaces, setBlurFaces] = useState(false);
  const [placeDraft, setPlaceDraft] = useState("");
  const [holdBefore, setHoldBefore] = useState(false);
  const [adj, setAdj] = useState({ brightness: 100, contrast: 100, saturation: 100 });
  const [noteDraft, setNoteDraft] = useState(note);
  const [stripLoc, setStripLoc] = useState(true);
  const touchX = useRef<number | null>(null);
  const photo: Photo = photos[Math.min(idx, photos.length - 1)] || photos[0];
  useEffect(() => { setNoteDraft(photo && photo.id === startId ? note : ""); }, [idx]); // eslint-disable-line
  if (!photo) return null;
  const go = (d: number) => { setIdx((i) => (i + d + photos.length) % photos.length); setZoom(false); };
  const quickFilter = holdBefore ? photo.base : `${photo.base} brightness(${adj.brightness}%) contrast(${adj.contrast}%) saturate(${adj.saturation}%)`;
  const toolStyle: React.CSSProperties = {
    opacity: tools ? 1 : 0, transform: tools ? "translateY(0) scale(1)" : "translateY(14px) scale(.94)",
    pointerEvents: tools ? "auto" : "none", transition: "all .45s cubic-bezier(.22,1.4,.36,1)",
  };
  const pill = "glass-soft px-3.5 py-2.5 text-sm flex items-center gap-1.5 shrink-0 text-white";
  const downloadClean = async () => {
    try {
      const img = new Image(); img.src = photo.src; await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
      canvas.getContext("2d")!.drawImage(img, 0, 0);
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/jpeg", 0.92); a.download = `rawnaq-${photo.id}-clean.jpg`; a.click();
      showToast(stripLoc ? "نُزّلت نسخة دون بيانات موقع (إعادة ترميز)" : "نُزّلت نسخة من الصورة");
    } catch { showToast("تعذر التنزيل في هذه المعاينة"); }
  };
  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto pt-[max(1rem,var(--safe-area-inset-top))] pb-6 text-white" style={{ background: dynamicTint ? `radial-gradient(900px 600px at 50% 30%, ${photo.tags.includes("بحر") ? "rgba(20,140,160,.5)" : photo.tags.includes("غروب") || photo.tags.includes("صحراء") ? "rgba(190,110,40,.5)" : photo.tags.includes("ليل") ? "rgba(40,70,180,.55)" : photo.tags.includes("قهوة") ? "rgba(140,90,40,.5)" : "rgba(60,80,160,.45)"}, rgba(0,0,0,.94) 75%)` : "rgba(0,0,0,.94)", backdropFilter: "blur(14px) saturate(160%)" }}>
      <div className="min-h-full flex flex-col max-w-4xl mx-auto px-3 anim-viewer">
        <div className="relative flex-1 grid place-items-center py-2 select-none"
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => { if (touchX.current === null) return; const d = e.changedTouches[0].clientX - touchX.current; if (Math.abs(d) > 55) go(d > 0 ? -1 : 1); touchX.current = null; }}>
          <button onClick={() => { setTools(!tools); if (tools) setPanel("none"); }} className="block max-w-full" aria-label="إظهار أو إخفاء الأدوات">
            <img src={photo.src} alt={photo.title} draggable={false}
              className="max-h-[calc(100dvh-var(--safe-area-inset-top)-13rem)] w-auto max-w-full object-contain transition-transform duration-500"
              style={{ borderRadius: 22, filter: quickFilter, transform: zoom ? "scale(1.65)" : "scale(1)" }} />
          </button>
          <div className="absolute top-2 inset-x-1 flex items-start justify-between gap-2" style={toolStyle}>
            <button aria-label="إغلاق" onClick={onClose} className="glass-soft p-2.5 text-white" style={{ borderRadius: 999 }}><X size={19} /></button>
            <div className="glass-nav px-4 py-2 text-center min-w-0 text-white">
              <p className="font-bold text-sm truncate">{photo.title}</p>
              <p className="text-[11px] opacity-80">{idx + 1} / {photos.length} · {photo.date}{photo.kind === "video" ? ` · فيديو ${photo.duration}` : ""}</p>
            </div>
            <button aria-label="المفضلة" onClick={() => onFav(photo.id)} className="glass-soft p-2.5" style={{ borderRadius: 999 }}>
              <Heart size={19} fill={favs.has(photo.id) ? "#fb7185" : "none"} color={favs.has(photo.id) ? "#fb7185" : "#fff"} />
            </button>
          </div>
          <button aria-label="السابقة" onClick={() => go(-1)} className="absolute start-1 top-1/2 glass-soft p-2.5 text-white" style={{ borderRadius: 999, ...toolStyle, transform: tools ? "translateY(-50%)" : "translateY(-50%) scale(.9)" }}><ChevronRight size={20} /></button>
          <button aria-label="التالية" onClick={() => go(1)} className="absolute end-1 top-1/2 glass-soft p-2.5 text-white" style={{ borderRadius: 999, ...toolStyle, transform: tools ? "translateY(-50%)" : "translateY(-50%) scale(.9)" }}><ChevronLeft size={20} /></button>
          {holdBefore && <span className="absolute top-16 start-3 glass-nav px-3 py-1 text-xs text-white">قبل التعديل</span>}
          <div className="absolute bottom-2 inset-x-1 flex justify-center" style={toolStyle}>
            <div className="glass-nav flex items-center gap-1 p-1.5 overflow-x-auto no-scrollbar max-w-full">
              <button onClick={() => setPanel(panel === "edit" ? "none" : "edit")} className={pill} style={{ borderRadius: 999, background: panel === "edit" ? "rgba(255,255,255,.3)" : undefined }}><SlidersHorizontal size={16} /> تعديل</button>
              <button onClick={() => onStudio(photo.id)} className={pill} style={{ borderRadius: 999 }}><Wand2 size={16} /> الاستديو</button>
              <button onClick={() => setPanel(panel === "info" ? "none" : "info")} className={pill} style={{ borderRadius: 999, background: panel === "info" ? "rgba(255,255,255,.3)" : undefined }}><Info size={16} /> معلومات</button>
              <button onClick={() => setPanel(panel === "notes" ? "none" : "notes")} className={pill} style={{ borderRadius: 999, background: panel === "notes" ? "rgba(255,255,255,.3)" : undefined }}><Type size={16} /> ملاحظة</button>
              <button onClick={() => setPanel(panel === "wallpaper" ? "none" : "wallpaper")} className={pill} style={{ borderRadius: 999, background: panel === "wallpaper" ? "rgba(255,255,255,.3)" : undefined }}><ImageIcon size={16} /> خلفية</button>
              <button onClick={() => setPanel(panel === "export" ? "none" : "export")} className={pill} style={{ borderRadius: 999, background: panel === "export" ? "rgba(255,255,255,.3)" : undefined }}><ShieldCheck size={16} /> تصدير آمن</button>
              <button onClick={() => setPanel(panel === "share" ? "none" : "share")} className={pill} style={{ borderRadius: 999, background: panel === "share" ? "rgba(255,255,255,.3)" : undefined }}><EyeOff size={16} /> مشاركة وتمويه</button>
              <button onClick={() => onVault(photo.id)} className={pill} style={{ borderRadius: 999 }}><Lock size={16} /> {vault.has(photo.id) ? "إخراج" : "خزنة"}</button>
              <button onClick={() => setZoom(!zoom)} className={pill} style={{ borderRadius: 999 }}><ZoomIn size={16} /> {zoom ? "تصغير" : "تكبير"}</button>
              <button onClick={onToggleTint} className={pill} style={{ borderRadius: 999, background: dynamicTint ? "rgba(255,255,255,.3)" : undefined }}><Palette size={16} /> لون ديناميكي</button>
              <button onClick={() => setPanel(panel === "delete" ? "none" : "delete")} className={pill} style={{ borderRadius: 999, color: "#fda4af" }}><Trash2 size={16} /> حذف</button>
            </div>
          </div>
        </div>
        {panel !== "none" && tools && (
          <div className="glass p-4 anim-sheet text-white">
            {panel === "edit" && (
              <div className="space-y-3">
                {([["brightness", "السطوع"], ["contrast", "التباين"], ["saturation", "التشبع"]] as const).map(([k, label]) => (
                  <label key={k} className="flex items-center gap-3 text-sm">
                    <span className="w-16 shrink-0">{label}</span>
                    <input type="range" min={40} max={170} value={adj[k]} onChange={(e) => setAdj({ ...adj, [k]: +e.target.value })} className="flex-1" />
                    <span className="w-10 text-end text-xs opacity-80">{adj[k]}٪</span>
                  </label>
                ))}
                <div className="flex gap-2">
                  <button className="glass-soft flex-1 py-2.5 text-sm text-white" style={{ borderRadius: 999 }}
                    onPointerDown={() => setHoldBefore(true)} onPointerUp={() => setHoldBefore(false)} onPointerLeave={() => setHoldBefore(false)}>اضغط مطولاً: قبل / بعد</button>
                  <button onClick={() => { setAdj({ brightness: 108, contrast: 112, saturation: 118 }); showToast("طُبّق التحسين التلقائي"); }} className="glass-soft flex-1 py-2.5 text-sm text-white" style={{ borderRadius: 999 }}>تحسين تلقائي</button>
                  <button onClick={() => setAdj({ brightness: 100, contrast: 100, saturation: 100 })} className="glass-soft px-4 py-2.5 text-sm text-white" style={{ borderRadius: 999 }}>إعادة</button>
                </div>
              </div>
            )}
            {panel === "info" && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm">
                {[["الاسم", photo.title], ["التاريخ", photo.date], ["الألبوم", photo.album], ["المصدر", photo.source], ["المكان", photo.place],
                  ["النوع", photo.kind === "video" ? `فيديو · ${photo.duration}` : "صورة"], ["الحجم التقديري", `${photo.size} MB`],
                  ["الجودة التقديرية", `${photo.quality}٪`], ["الحالة", photo.edited ? "معدلة" : photo.unclassified ? "غير مصنفة" : "أصلية"],
                  ["الأبعاد / EXIF", "غير متاحة في المعاينة"], ["الأشخاص المعيّنون", (peopleNames || []).join("، ") || "لا أحد بعد"], ["الوسوم", photo.tags.join("، ")]].map(([k, v]) => (
                  <div key={k} className="glass-soft px-3 py-2.5 text-white"><p className="text-xs opacity-65">{k}</p><p className="font-medium mt-0.5 [overflow-wrap:anywhere]">{v}</p></div>
                ))}
              </div>
            )}
            {panel === "info" && (
              <div className="flex gap-2 mt-3">
                <input value={placeDraft} onChange={(e) => setPlaceDraft(e.target.value)} placeholder={`تعديل المكان يدويًا (الحالي: ${placeOverride || photo.place})`}
                  className="glass-nav flex-1 min-w-0 px-4 py-2.5 text-sm outline-none bg-transparent text-white" />
                <button onClick={() => placeDraft.trim() && onSavePlace(placeDraft.trim())} className="glass-soft px-4 py-2.5 text-sm font-bold text-white shrink-0" style={{ borderRadius: 999, background: "rgba(255,255,255,.28)" }}>حفظ المكان</button>
              </div>
            )}
            {panel === "share" && (
              <div>
                <p className="font-bold text-sm">RAWNAQ Face Blur — معاينة قبل المشاركة</p>
                <div className="relative overflow-hidden mt-3" style={{ borderRadius: 20 }}>
                  <img src={photo.src} alt={photo.title} className="w-full aspect-[16/9] object-cover transition-all duration-500"
                    style={{ objectPosition: photo.pos, filter: blurFaces ? "blur(18px) saturate(1.2)" : photo.base }} />
                  {blurFaces && <span className="absolute inset-0 grid place-items-center text-white font-bold" style={{ textShadow: "0 2px 14px #000" }}>تمويه مفعّل على المعاينة</span>}
                </div>
                <label className="flex items-center gap-3 mt-3 text-sm glass-soft px-4 py-3 text-white" style={{ borderRadius: 999 }}>
                  <input type="checkbox" checked={blurFaces} onChange={(e) => setBlurFaces(e.target.checked)} className="w-5 h-5 accent-white" />
                  تمويه الوجوه (كل الصورة في المعاينة — كشف الوجوه الحقيقي في نسخة Android)
                </label>
                <p className="text-xs opacity-80 mt-2">الأصل لا يتغير. تصدير نسخة مموهة فعليًا بمواضع الوجوه يتطلب نموذج كشف وجوه في نسخة Android؛ هنا معاينة صادقة فقط.</p>
                <button onClick={() => showToast(blurFaces ? "المعاينة مموهة — التصدير الحقيقي في Android" : "فعّل التمويه أولًا لمعاينته")} className="glass-soft mt-3 px-4 py-2.5 text-sm font-bold text-white" style={{ borderRadius: 999, background: "rgba(255,255,255,.28)" }}>تأكيد المعاينة</button>
              </div>
            )}
            {panel === "notes" && (
              <div>
                <p className="font-bold text-sm mb-2">ملاحظة على «{photo.title}»</p>
                <textarea value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} rows={3} placeholder="اكتب ذكرى أو تفصيلًا…"
                  className="glass-soft w-full px-3.5 py-3 text-sm outline-none bg-transparent resize-none text-white" />
                <button onClick={() => onSaveNote(noteDraft)} className="glass-soft mt-2 px-4 py-2.5 text-sm font-bold text-white" style={{ borderRadius: 999, background: "rgba(255,255,255,.28)" }}>حفظ الملاحظة</button>
              </div>
            )}
            {panel === "wallpaper" && (
              <div className="flex flex-col items-center">
                <div className="relative w-44 aspect-[9/19] overflow-hidden" style={{ borderRadius: 34, border: "3px solid rgba(255,255,255,.55)", boxShadow: "0 24px 60px rgba(0,0,0,.6)" }}>
                  <img src={photo.src} alt={photo.title} className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: photo.pos, filter: photo.base }} />
                  <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(0,0,0,.45), transparent 35%, transparent 70%, rgba(0,0,0,.55))" }} />
                  <div className="absolute top-7 inset-x-0 text-center">
                    <p className="text-[11px] opacity-90">{photo.date}</p>
                    <p className="text-4xl font-light" dir="ltr">{new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</p>
                  </div>
                  <p className="absolute bottom-6 inset-x-0 text-center font-display text-lg">{welcomePhrase}</p>
                </div>
                <p className="text-xs opacity-80 mt-3">معاينة خلفية فقط — تعيين الخلفية فعليًا يتطلب نسخة Android.</p>
                <button onClick={downloadClean} className="glass-soft mt-2 px-4 py-2.5 text-sm font-bold text-white flex gap-2 items-center" style={{ borderRadius: 999 }}><Download size={15} /> تنزيل لاستخدامها خلفية</button>
              </div>
            )}
            {panel === "export" && (
              <div>
                <p className="font-bold text-sm">تصدير آمن — معاينة قبل التنزيل</p>
                <div className="flex items-center gap-3 mt-3">
                  <img src={photo.src} alt={photo.title} className="w-16 h-16 object-cover" style={{ borderRadius: 16, objectPosition: photo.pos }} />
                  <div className="text-sm space-y-1">
                    <p>المكان: {stripLoc ? "محذوف من النسخة" : photo.place}</p>
                    <p>بيانات الجهاز / EXIF: {stripLoc ? "محذوفة بإعادة الترميز" : "غير موجودة في المعاينة"}</p>
                    <p className="opacity-75 text-xs">الصيغة JPEG · الحجم التقديري {photo.size} MB</p>
                  </div>
                </div>
                <label className="flex items-center gap-3 mt-4 text-sm glass-soft px-4 py-3 text-white" style={{ borderRadius: 999 }}>
                  <input type="checkbox" checked={stripLoc} onChange={(e) => setStripLoc(e.target.checked)} className="w-5 h-5 accent-white" />
                  إزالة بيانات الموقع والجهاز من النسخة المصدّرة
                </label>
                <button onClick={downloadClean} className="glass-soft mt-3 w-full py-3 text-sm font-bold text-white flex gap-2 items-center justify-center" style={{ borderRadius: 999, background: "rgba(255,255,255,.28)" }}>
                  <Download size={16} /> تنزيل النسخة الآمنة
                </button>
              </div>
            )}
            {panel === "delete" && (
              <div>
                <p className="text-sm">نقل «{photo.title}» إلى سلة الاسترداد؟ يمكن استعادتها من حسابي.</p>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => onDelete(photo.id)} className="flex-1 py-2.5 font-bold text-sm text-rose-100" style={{ borderRadius: 999, background: "rgba(225,29,72,.45)", border: "1px solid rgba(253,164,175,.6)", backdropFilter: "blur(10px)" }}>نعم، انقل للسلة</button>
                  <button onClick={() => setPanel("none")} className="flex-1 glass-soft py-2.5 text-sm text-white" style={{ borderRadius: 999 }}>إلغاء</button>
                </div>
              </div>
            )}
          </div>
        )}
        <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-1" style={toolStyle}>
          {photos.map((ph: Photo, i: number) => (
            <button key={ph.id} onClick={() => setIdx(i)} className="shrink-0 w-14 h-14 overflow-hidden" style={{ borderRadius: 16, outline: i === idx ? "2px solid #fff" : "none", outlineOffset: 2 }}>
              <img src={ph.src} alt={ph.title} className="w-full h-full object-cover" style={{ objectPosition: ph.pos, filter: ph.base }} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- photo menu sheet ---------- */
function PhotoMenu(p: any) {
  const items = [
    { label: p.isFav ? "إزالة من المفضلة" : "مفضلة", icon: Heart, fn: p.onFav },
    { label: "تعديل في الاستديو", icon: Wand2, fn: p.onEdit },
    { label: "معلومات وملاحظات", icon: Info, fn: p.onInfo },
    { label: p.inVault ? "إخراج من الخزنة" : "قفل في الخزنة", icon: Lock, fn: p.onVault },
  ];
  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto pt-[max(1rem,var(--safe-area-inset-top))]" style={{ background: "rgba(0,0,0,.45)", backdropFilter: "blur(6px) saturate(150%)" }} onClick={p.onClose}>
      <div className="min-h-full flex items-end justify-center">
        <div className="glass w-full max-w-md m-3 p-4 anim-sheet" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center gap-3">
            <img src={p.photo.src} alt={p.photo.title} className="w-14 h-14 object-cover" style={{ borderRadius: 18, objectPosition: p.photo.pos }} />
            <div className="min-w-0 flex-1"><p className="font-bold truncate">{p.photo.title}</p><p className="text-xs opacity-70">{p.photo.album} · {p.photo.source} · {p.photo.date}</p></div>
            <button aria-label="إغلاق" onClick={p.onClose} className="glass-soft p-2" style={{ borderRadius: 999 }}><X size={17} /></button>
          </div>
          <div className="mt-4 space-y-1.5">
            {items.map((it) => { const Icon = it.icon; return (
              <button key={it.label} onClick={it.fn} className="w-full glass-soft px-4 py-3 flex items-center gap-3 text-sm"><Icon size={17} />{it.label}</button>); })}
            {!p.confirmDelete ? (
              <button onClick={() => p.setConfirmDelete(true)} className="w-full px-4 py-3 flex items-center gap-3 text-sm text-rose-200" style={{ borderRadius: "calc(var(--radius)*.72)", background: "rgba(225,29,72,.22)", border: "1px solid rgba(253,164,175,.45)", backdropFilter: "blur(12px) saturate(160%)" }}>
                <Trash2 size={17} /> نقل إلى سلة الاسترداد
              </button>
            ) : (
              <div className="p-3" style={{ borderRadius: "calc(var(--radius)*.72)", background: "rgba(225,29,72,.22)", border: "1px solid rgba(253,164,175,.45)", backdropFilter: "blur(12px)" }}>
                <p className="text-sm">نقل «{p.photo.title}» إلى سلة الاسترداد؟</p>
                <div className="flex gap-2 mt-3">
                  <button onClick={p.onDelete} className="flex-1 py-2.5 font-bold text-sm text-white" style={{ borderRadius: 999, background: "rgba(225,29,72,.65)" }}>نعم، انقل</button>
                  <button onClick={() => p.setConfirmDelete(false)} className="flex-1 glass-soft py-2.5 text-sm" style={{ borderRadius: 999 }}>إلغاء</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- studio pro ---------- */
const PROMPT_RULES: [string[], string, Partial<Adj>][] = [
  [["سينمائي", "سينما"], "Hollywood", {}],
  [["طبيعي", "طبيعيه"], "", { brightness: 102, contrast: 104, saturation: 104, temperature: 0, clarity: 10 }],
  [["دافئ", "دافي"], "Golden Hour", { temperature: 18 }],
  [["بارد"], "Night Film", { temperature: -22 }],
  [["ابيض واسود", "اسود وابيض"], "B&W", {}],
  [["غروب"], "Golden Hour", {}],
  [["ليل"], "Night Film", {}],
  [["صحراء", "صحراوي"], "Saudi Desert", {}],
  [["قديم", "كلاسيك"], "Vintage", {}],
  [["فاخر", "فخم"], "Luxury", {}],
];
function StudioTab({ photos, favs, projects, setProjects, showToast, intent, prompts, onSavePrompt, onDeletePrompt, ratings, setRatings, flags, setFlags, signature, setSignature }: any) {
  const [photoId, setPhotoId] = useState<string>(photos[0]?.id || "p1");
  const [adj, setAdj] = useState<Adj>(DEF_ADJ);
  const [preset, setPreset] = useState<string | null>(null);
  const [strength, setStrength] = useState(80);
  const [rotate, setRotate] = useState(0);
  const [flip, setFlip] = useState(false);
  const [text, setText] = useState("");
  const [frame, setFrame] = useState("none");
  const [watermark, setWatermark] = useState(false);
  const [compare, setCompare] = useState(50);
  const [showCompare, setShowCompare] = useState(false);
  const [saving, setSaving] = useState(false);
  const [past, setPast] = useState<any[]>([]);
  const [future, setFuture] = useState<any[]>([]);
  const [snaps, setSnaps] = useState<any[]>([]);
  const [mirrorOn, setMirrorOn] = useState(false);
  const [mirrorId, setMirrorId] = useState<string>(photos[1]?.id || "p2");
  const [batch, setBatch] = useState<number | null>(null);
  const [prompt, setPrompt] = useState("");
  const [palette, setPalette] = useState<string[]>([]);
  const snap = () => ({ adj, preset, strength, rotate, flip, text, frame, watermark });
  const applySnap = (s: any) => { setAdj(s.adj); setPreset(s.preset); setStrength(s.strength); setRotate(s.rotate); setFlip(s.flip); setText(s.text || ""); setFrame(s.frame || "none"); setWatermark(!!s.watermark); };
  const pushPast = () => { setPast((p) => [...p.slice(-29), snap()]); setFuture([]); };
  const commit = (fn: () => void) => { pushPast(); fn(); };

  useEffect(() => {
    if (!intent?.at) return;
    if (intent.photoId) setPhotoId(intent.photoId);
    if (intent.preset) setPreset(intent.preset);
    if (intent.enhance) { setAdj({ ...DEF_ADJ, brightness: 107, contrast: 112, saturation: 120, clarity: 22, shadows: 14, exposure: 6 }); showToast("طُبّق تحسين RAWNAQ Enhance (فلاتر محلية)"); }
    if (intent.mirrorId) { setMirrorId(intent.mirrorId); setMirrorOn(true); }
  }, [intent?.at]); // eslint-disable-line

  const photo: Photo = photos.find((x: Photo) => x.id === photoId) || photos[0] || PHOTOS[0];
  const mirrorPhoto: Photo = photos.find((x: Photo) => x.id === mirrorId) || PHOTOS[1];

  /* Color Lab: real canvas sampling of the selected image */
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const img = new Image(); img.src = photo.src; await img.decode();
        const c = document.createElement("canvas"); c.width = 32; c.height = 32;
        const ctx = c.getContext("2d")!; ctx.drawImage(img, 0, 0, 32, 32);
        const data = ctx.getImageData(0, 0, 32, 32).data;
        const buckets = new Map<string, { n: number; r: number; g: number; b: number }>();
        for (let i = 0; i < data.length; i += 16) {
          const r = data[i], g = data[i + 1], b = data[i + 2];
          const key = `${r >> 5}-${g >> 5}-${b >> 5}`;
          const cur = buckets.get(key) || { n: 0, r: 0, g: 0, b: 0 };
          cur.n++; cur.r += r; cur.g += g; cur.b += b; buckets.set(key, cur);
        }
        const top = [...buckets.values()].sort((a, b) => b.n - a.n).slice(0, 6)
          .map((v) => "#" + [v.r / v.n, v.g / v.n, v.b / v.n].map((x) => Math.round(x).toString(16).padStart(2, "0")).join("").toUpperCase());
        if (alive) setPalette(top.length ? top : ["#354CB6", "#91B2FF", "#080F32"]);
      } catch { if (alive) setPalette(["#354CB6", "#91B2FF", "#080F32", "#FFB37A", "#6FE3C1", "#FFD97A"]); }
    })();
    return () => { alive = false; };
  }, [photo.id]); // eslint-disable-line
  const copyHex = (hex: string) => {
    const ta = document.createElement("textarea");
    ta.value = hex; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); showToast(`نُسخ ${hex}`); } catch { showToast(hex); }
    ta.remove();
  };

  const sliders: [keyof Adj, string, number, number][] = [
    ["brightness", "السطوع", 40, 170], ["exposure", "التعريض Exposure", -60, 60],
    ["contrast", "التباين", 40, 170], ["saturation", "التشبع", 0, 200],
    ["temperature", "الحرارة Temperature", -50, 60], ["clarity", "الوضوح Clarity", 0, 80],
    ["dehaze", "إزالة الضباب Dehaze", 0, 80], ["shadows", "الظلال Shadows", -60, 80],
    ["highlights", "الإضاءات Highlights", -60, 80], ["blacks", "الأسود Blacks", -60, 60],
    ["whites", "الأبيض Whites", -60, 60], ["hslHue", "HSL — إزاحة اللون", -60, 60],
    ["vignette", "Vignette", 0, 80], ["grain", "Grain", 0, 70],
  ];
  const reset = () => commit(() => { setAdj(DEF_ADJ); setPreset(null); setRotate(0); setFlip(false); setStrength(80); setText(""); setFrame("none"); setWatermark(false); showToast("أُعيد تعيين التعديلات"); });
  const undo = () => { if (!past.length) return; setFuture((f) => [snap(), ...f]); applySnap(past[past.length - 1]); setPast(past.slice(0, -1)); showToast("تراجع"); };
  const redo = () => { if (!future.length) return; setPast((p) => [...p, snap()]); applySnap(future[0]); setFuture(future.slice(1)); showToast("إعادة"); };
  const saveProject = async (target: Photo, silent = false) => {
    const value = { photoId: target.id, title: target.title, adj, preset, strength, rotate, flip, text, frame, watermark, savedAt: new Date().toISOString() };
    try {
      const rec = await createRec("rawnaq_projects", value);
      setProjects((prev: any[]) => [...prev, { id: rec.id, ...value }]);
      if (!silent) showToast("حُفظت النسخة في المشاريع");
      return true;
    } catch {
      setProjects((prev: any[]) => [...prev, { id: "local-" + Date.now() + target.id, ...value }]);
      if (!silent) showToast("حُفظت في جلسة المعاينة — تعذر الحفظ الدائم الآن");
      return false;
    }
  };
  const batchApply = async () => {
    const targets = photos.filter((x: Photo) => favs.has(x.id));
    if (!targets.length) { showToast("لا مفضلة بعد — فضّل صورًا أولًا"); return; }
    setBatch(0);
    for (let i = 0; i < targets.length; i++) {
      await saveProject(targets[i], true);
      await new Promise((r) => setTimeout(r, 280));
      setBatch(Math.round(((i + 1) / targets.length) * 100));
    }
    showToast(`طُبّق التعديل على ${targets.length} من المفضلة وحُفظت كمشاريع`);
    setTimeout(() => setBatch(null), 1400);
  };
  const applyPrompt = (raw: string) => {
    const q = norm(raw);
    if (!q) return;
    for (const [words, pr, patch] of PROMPT_RULES) {
      if (words.some((w) => q.includes(norm(w)))) {
        commit(() => { setPreset(pr || null); setAdj({ ...DEF_ADJ, ...patch }); });
        showToast(`نُفّذ الأمر محليًا: ${pr || "ألوان طبيعية"} — عاين قبل الحفظ`);
        return;
      }
    }
    showToast("لم أفهم الأمر — جرّب: سينمائي، طبيعي، دافئ، بارد، أبيض وأسود، غروب، ليل");
  };
  const download = async () => {
    try {
      const img = new Image(); img.src = photo.src; await img.decode();
      const canvas = document.createElement("canvas");
      const swap = rotate % 180 !== 0;
      canvas.width = swap ? img.naturalHeight : img.naturalWidth;
      canvas.height = swap ? img.naturalWidth : img.naturalHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.filter = filterOf(adj, preset || undefined, strength);
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotate * Math.PI) / 180);
      if (flip) ctx.scale(-1, 1);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = "none";
      if (frame !== "none") {
        ctx.strokeStyle = frame === "gold" ? "#d4af37" : frame === "white" ? "#fff" : "#000";
        ctx.lineWidth = Math.max(12, canvas.width * 0.03);
        ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, canvas.width - ctx.lineWidth, canvas.height - ctx.lineWidth);
      }
      ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.textAlign = "center";
      ctx.shadowColor = "rgba(0,0,0,.7)"; ctx.shadowBlur = 12;
      if (text) { ctx.font = `700 ${Math.round(canvas.width * 0.055)}px sans-serif`; ctx.fillText(text, canvas.width / 2, canvas.height * 0.92); }
      if (watermark) { ctx.font = `700 ${Math.round(canvas.width * 0.035)}px serif`; ctx.textAlign = "right"; ctx.fillText(signature || "رَوْنَق", canvas.width * 0.96, canvas.height * 0.06); }
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/jpeg", 0.92); a.download = `rawnaq-${photo.id}.jpg`; a.click();
      showToast("بدأ تنزيل الصورة المعدلة");
    } catch { showToast("تعذر التنزيل في هذه المعاينة"); }
  };
  const vig = vigOf(adj, preset || undefined, strength), gr = grainOf(adj, preset || undefined, strength);
  const toolBtn = "glass-soft px-4 py-2.5 text-sm flex gap-2 items-center";
  const frameStyle: React.CSSProperties = frame === "none" ? {} : { boxShadow: `inset 0 0 0 ${frame === "gold" ? 10 : 14}px ${frame === "gold" ? "#d4af37" : frame === "white" || frame === "pearl" ? "#fff" : frame === "neon" ? "#6fe3e0" : "#000"}${frame === "neon" ? ", inset 0 0 42px rgba(111,227,224,.65)" : frame === "cinema" ? ", inset 0 34px 0 #000, inset 0 -34px 0 #000" : ""}` };
  return (
    <section>
      {batch !== null && (
        <div className="fixed z-[65] inset-x-0 flex justify-center px-4 pointer-events-none" style={{ top: "calc(var(--safe-area-inset-top) + 84px)" }}>
          <div className="glass-nav px-5 py-3 anim-island w-full max-w-sm">
            <p className="text-sm font-bold flex justify-between"><span>RAWNAQ Island · Batch Studio</span><span>{batch}٪</span></p>
            <div className="h-2 rounded-full mt-2 overflow-hidden" style={{ background: "rgba(255,255,255,.18)" }}>
              <div className="h-full rounded-full transition-all duration-300" style={{ width: `${batch}%`, background: "linear-gradient(to left,#fff,rgba(255,255,255,.4))" }} />
            </div>
          </div>
        </div>
      )}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 -mx-1 px-1">
        {photos.map((ph: Photo) => (
          <button key={ph.id} onClick={() => setPhotoId(ph.id)} aria-label={ph.title} className="shrink-0 w-16 h-16 overflow-hidden"
            style={{ borderRadius: 18, outline: ph.id === photo.id ? "2px solid #fff" : "1px solid rgba(255,255,255,.25)", outlineOffset: 2 }}>
            <img src={ph.src} alt={ph.title} className="w-full h-full object-cover" style={{ objectPosition: ph.pos, filter: ph.base }} />
          </button>
        ))}
      </div>
      <div className="relative overflow-hidden mt-2" style={{ borderRadius: "calc(var(--radius)*1.05)", ...frameStyle }}>
        <img src={photo.src} alt={photo.title} className="w-full aspect-[4/3] sm:aspect-[16/9] object-cover transition-all duration-300"
          style={{ objectPosition: photo.pos, filter: `${photo.base} ${filterOf(adj, preset || undefined, strength)}`, transform: `rotate(${rotate}deg) scaleX(${flip ? -1 : 1}) scale(${rotate % 180 ? 1.34 : 1})` }} />
        {vig > 0 && <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(ellipse at center, transparent 46%, rgba(0,0,0,${vig / 100}) 100%)` }} />}
        {gr > 0 && <div className="absolute inset-0 pointer-events-none mix-blend-overlay" style={{ opacity: gr / 130, backgroundImage: "radial-gradient(#fff 0.6px, transparent 0.7px), radial-gradient(#000 0.6px, transparent 0.7px)", backgroundSize: "5px 5px, 7px 7px", backgroundPosition: "0 0, 3px 4px" }} />}
        {showCompare && (
          <>
            <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ width: `${compare}%`, borderInlineEnd: "2px solid #fff" }}>
              <img src={photo.src} alt="" className="absolute inset-0 h-full object-cover" style={{ width: `${10000 / Math.max(compare, 1)}%`, maxWidth: "none", objectPosition: photo.pos, filter: photo.base }} />
            </div>
            <span className="absolute top-3 start-3 glass-nav px-2.5 py-1 text-xs text-white">قبل</span>
            <span className="absolute top-3 end-3 glass-nav px-2.5 py-1 text-xs text-white">بعد</span>
          </>
        )}
        {text && <span className="absolute bottom-10 inset-x-0 text-center font-bold text-2xl text-white pointer-events-none [overflow-wrap:anywhere]" style={{ textShadow: "0 2px 16px #000" }}>{text}</span>}
        {watermark && <span className="absolute top-3 end-4 font-display text-xl text-white/90 pointer-events-none [overflow-wrap:anywhere]" style={{ textShadow: "0 2px 12px #000" }}>{signature || "رَوْنَق"}</span>}
        <span className="absolute bottom-3 start-3 glass-nav px-3 py-1.5 text-xs font-medium text-white">{photo.title}{preset ? ` · ${preset}` : ""}</span>
      </div>
      {showCompare && (
        <label className="flex items-center gap-3 mt-3 text-sm glass-soft px-4 py-3" style={{ borderRadius: 999 }}>
          <span className="shrink-0">المقارنة</span>
          <input type="range" min={2} max={98} value={compare} onChange={(e) => setCompare(+e.target.value)} className="flex-1" />
        </label>
      )}
      <div className="flex flex-wrap gap-2 mt-3">
        <button onClick={undo} disabled={!past.length} className={`${toolBtn} disabled:opacity-40`} style={{ borderRadius: 999 }}><Undo2 size={16} /> تراجع</button>
        <button onClick={redo} disabled={!future.length} className={`${toolBtn} disabled:opacity-40`} style={{ borderRadius: 999 }}><Redo2 size={16} /> إعادة</button>
        <button onClick={() => commit(() => setRotate((rotate + 90) % 360))} className={toolBtn} style={{ borderRadius: 999 }}><RotateCw size={16} /> تدوير</button>
        <button onClick={() => commit(() => setFlip(!flip))} className={toolBtn} style={{ borderRadius: 999, background: flip ? "rgba(255,255,255,.3)" : undefined }}><FlipHorizontal2 size={16} /> قلب</button>
        <button onClick={() => setShowCompare(!showCompare)} className={toolBtn} style={{ borderRadius: 999, background: showCompare ? "rgba(255,255,255,.3)" : undefined }}>قبل / بعد</button>
        <button onClick={() => commit(() => { setAdj({ ...DEF_ADJ, brightness: 107, contrast: 112, saturation: 120, clarity: 22, shadows: 14, exposure: 6 }); showToast("طُبّق التحسين التلقائي"); })} className={toolBtn} style={{ borderRadius: 999 }}><Sparkles size={16} /> تحسين تلقائي</button>
        <button onClick={() => { setSnaps((s) => [...s, { id: Date.now(), label: `لقطة ${s.length + 1}${preset ? " · " + preset : ""}`, snap: snap() }]); showToast("حُفظت لقطة في السجل"); }} className={toolBtn} style={{ borderRadius: 999 }}><History size={16} /> لقطة Snapshot</button>
        <button onClick={reset} className={toolBtn} style={{ borderRadius: 999 }}><RefreshCcw size={16} /> إعادة تعيين</button>
        <span className="flex-1" />
        <button onClick={async () => { setSaving(true); await saveProject(photo); setSaving(false); }} disabled={saving} className="glass-soft px-4 py-2.5 text-sm font-bold flex gap-2 items-center disabled:opacity-60" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}><BookmarkPlus size={16} /> {saving ? "جارٍ الحفظ…" : "حفظ نسخة"}</button>
        <button onClick={download} className={toolBtn} style={{ borderRadius: 999 }}><Download size={16} /> تنزيل</button>
      </div>
      {snaps.length > 0 && (
        <div className="flex gap-2 flex-wrap mt-3">
          {snaps.map((s: any) => (
            <span key={s.id} className="glass-soft ps-3 pe-1.5 py-1.5 text-xs flex items-center gap-2" style={{ borderRadius: 999 }}>
              <button onClick={() => { pushPast(); applySnap(s.snap); showToast(`استُعيدت ${s.label}`); }} className="font-bold">{s.label}</button>
              <button aria-label="حذف اللقطة" onClick={() => setSnaps(snaps.filter((x: any) => x.id !== s.id))} className="p-1"><X size={13} /></button>
            </span>
          ))}
        </div>
      )}

      <h2 className="font-bold mt-6 mb-2">Prompt Edit — عدّل بأمر عربي</h2>
      <div className="glass p-3.5">
        <div className="flex gap-2">
          <input value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => e.key === "Enter" && applyPrompt(prompt)}
            placeholder="مثال: خلها سينمائية / ألوان طبيعية / أجواء ليل…" className="glass-nav flex-1 min-w-0 px-4 py-3 text-sm outline-none bg-transparent" />
          <button onClick={() => applyPrompt(prompt)} className="glass-soft px-4 py-3 text-sm font-bold shrink-0" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>تنفيذ</button>
          <button onClick={() => prompt.trim() && onSavePrompt(prompt.trim())} className="glass-soft px-4 py-3 text-sm shrink-0" style={{ borderRadius: 999 }}>حفظ الأمر</button>
        </div>
        <div className="flex gap-1.5 flex-wrap mt-2.5">
          {["سينمائي", "طبيعي", "دافئ", "بارد", "أبيض وأسود", "غروب", "ليل"].map((c) => (
            <button key={c} onClick={() => { setPrompt(c); applyPrompt(c); }} className="glass-soft px-3 py-1.5 text-xs" style={{ borderRadius: 999 }}>{c}</button>
          ))}
        </div>
        {prompts.length > 0 && (
          <div className="mt-3 space-y-1.5">
            <p className="text-xs opacity-75">Prompt Library</p>
            {prompts.map((pr: any) => (
              <div key={pr.id} className="glass-soft px-3.5 py-2.5 flex items-center gap-2 text-sm">
                <button onClick={() => { setPrompt(pr.text); applyPrompt(pr.text); }} className="flex-1 text-start truncate">{pr.text}</button>
                <button aria-label="حذف الأمر" onClick={() => onDeletePrompt(pr.id)} className="p-1 shrink-0"><Trash2 size={15} /></button>
              </div>
            ))}
          </div>
        )}
      </div>

      <h2 className="font-bold mt-6 mb-2">فلاتر RAWNAQ Cinema</h2>
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 -mx-1 px-1">
        {Object.keys(PRESETS).map((name) => (
          <button key={name} onClick={() => commit(() => setPreset(preset === name ? null : name))} className="shrink-0 text-center">
            <span className="block w-20 h-20 overflow-hidden" style={{ borderRadius: 20, outline: preset === name ? "2px solid #fff" : "1px solid rgba(255,255,255,.25)", outlineOffset: 2 }}>
              <img src={photo.src} alt={name} className="w-full h-full object-cover" style={{ objectPosition: photo.pos, filter: filterOf(DEF_ADJ, name, 100) }} />
            </span>
            <span className="block text-[11px] mt-1.5 w-20 truncate" dir="ltr">{name}</span>
          </button>
        ))}
      </div>
      {preset && (
        <label className="flex items-center gap-3 text-sm glass-soft px-4 py-3 anim-rise" style={{ borderRadius: 999 }}>
          <span className="shrink-0">قوة الفلتر</span>
          <input type="range" min={0} max={100} value={strength} onPointerDown={pushPast} onChange={(e) => setStrength(+e.target.value)} className="flex-1" />
          <span className="w-10 text-end text-xs opacity-80">{strength}٪</span>
        </label>
      )}

      <h2 className="font-bold mt-6 mb-2">Studio Pro</h2>
      <div className="glass p-4 grid sm:grid-cols-2 gap-x-6 gap-y-3.5">
        {sliders.map(([k, label, min, max]) => (
          <label key={k} className="flex items-center gap-3 text-sm">
            <span className="w-32 shrink-0">{label}</span>
            <input type="range" min={min} max={max} value={adj[k]} onPointerDown={pushPast}
              onChange={(e) => setAdj({ ...adj, [k]: +e.target.value })} className="flex-1 min-w-0" />
            <span className="w-9 text-end text-xs opacity-80">{adj[k]}</span>
          </label>
        ))}
      </div>

      <h2 className="font-bold mt-6 mb-2">النص والإطار والعلامة</h2>
      <div className="glass p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Type size={17} className="shrink-0" />
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="نص فوق الصورة…" className="glass-nav flex-1 min-w-0 px-4 py-2.5 text-sm outline-none bg-transparent" />
          {text && <button aria-label="مسح النص" onClick={() => setText("")} className="glass-soft p-2.5" style={{ borderRadius: 999 }}><X size={15} /></button>}
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <Frame size={17} />
          {[["none", "بلا إطار"], ["white", "أبيض"], ["black", "أسود"], ["gold", "ذهبي"], ["neon", "نيون ذكي"], ["pearl", "لؤلؤي ذكي"], ["cinema", "سينمائي"]].map(([id, label]) => (
            <button key={id} onClick={() => commit(() => setFrame(id))} className="glass-soft px-3.5 py-2 text-sm" style={{ borderRadius: 999, background: frame === id ? "rgba(255,255,255,.3)" : undefined }}>{label}</button>
          ))}
          <button onClick={() => commit(() => setWatermark(!watermark))} className="glass-soft px-3.5 py-2 text-sm" style={{ borderRadius: 999, background: watermark ? "rgba(255,255,255,.3)" : undefined }}>
            علامة رَوْنَق {watermark ? "مفعّلة" : "معطّلة"}
          </button>
        </div>
      </div>

      <h2 className="font-bold mt-6 mb-2">Studio X — تقييم وأعلام وتوقيع</h2>
      <div className="glass p-4 space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-bold">تقييم «{photo.title}»</span>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} aria-label={`${n} نجوم`} onClick={() => { setRatings({ ...ratings, [photo.id]: ratings[photo.id] === n ? 0 : n }); showToast(`قُيّمت «${photo.title}» بـ ${n} نجوم`); }} className="p-1">
              <StarIcon size={26} fill={(ratings[photo.id] || 0) >= n ? "#FFD97A" : "none"} color={(ratings[photo.id] || 0) >= n ? "#FFD97A" : "currentColor"} />
            </button>
          ))}
          <span className="text-xs opacity-75">{ratings[photo.id] ? `${ratings[photo.id]} / 5` : "بلا تقييم"}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {["مراجعة", "تعديل", "مفضلة خاصة"].map((f) => {
            const on = (flags[photo.id] || []).includes(f);
            return (
              <button key={f} aria-pressed={on} onClick={() => { const cur = flags[photo.id] || []; setFlags({ ...flags, [photo.id]: on ? cur.filter((x: string) => x !== f) : [...cur, f] }); showToast(on ? `أُزيل علم «${f}»` : `وُضعت علامة «${f}»`); }}
                className="glass-soft px-3.5 py-2 text-sm flex gap-1.5 items-center" style={{ borderRadius: 999, background: on ? "rgba(255,255,255,.32)" : undefined }}>
                {on && <Check size={14} />}علم: {f}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <input value={signature} onChange={(e) => setSignature(e.target.value)} placeholder="نص التوقيع / العلامة الذكية…" aria-label="نص التوقيع"
            className="glass-nav flex-1 min-w-44 px-4 py-2.5 text-sm outline-none bg-transparent" />
          <button onClick={() => { commit(() => setWatermark(true)); showToast(`طُبّق التوقيع «${signature}» على المعاينة والتنزيل`); }} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.28)" }}>تطبيق التوقيع</button>
        </div>
        <p className="text-xs opacity-75">الإصدارات: لقطات Snapshot أعلاه + المشاريع المحفوظة أسفل — والرجوع للأصل بزر إعادة التعيين دون مساس بالملف الأصلي.</p>
      </div>

      <h2 className="font-bold mt-6 mb-2">Color Lab — لوحة ألوان الصورة</h2>
      <div className="glass p-4">
        <div className="flex gap-2 flex-wrap">
          {palette.map((hex) => (
            <button key={hex} onClick={() => copyHex(hex)} className="text-center" aria-label={`نسخ ${hex}`}>
              <span className="block w-14 h-14" style={{ borderRadius: 16, background: hex, border: "1px solid rgba(255,255,255,.5)", boxShadow: "inset 0 2px 6px rgba(255,255,255,.5), 0 8px 20px rgba(0,0,0,.35)" }} />
              <span className="block text-[10px] mt-1" dir="ltr">{hex}</span>
            </button>
          ))}
        </div>
        <p className="text-xs opacity-75 mt-2">مستخرجة فعليًا من بكسلات «{photo.title}» عبر Canvas — اضغط لونًا لنسخ رمزه.</p>
      </div>

      <h2 className="font-bold mt-6 mb-2">RAWNAQ Mirror — مقارنة صورتين</h2>
      <div className="glass p-4">
        <button onClick={() => setMirrorOn(!mirrorOn)} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: mirrorOn ? "rgba(255,255,255,.3)" : undefined }}>
          {mirrorOn ? "إخفاء المقارنة" : "فتح المقارنة جنبًا إلى جنب"}
        </button>
        {mirrorOn && (
          <div className="mt-3 anim-rise">
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
              {photos.filter((x: Photo) => x.id !== photo.id).map((ph: Photo) => (
                <button key={ph.id} onClick={() => setMirrorId(ph.id)} aria-label={ph.title} className="shrink-0 w-12 h-12 overflow-hidden"
                  style={{ borderRadius: 14, outline: ph.id === mirrorId ? "2px solid #fff" : "1px solid rgba(255,255,255,.25)", outlineOffset: 2 }}>
                  <img src={ph.src} alt={ph.title} className="w-full h-full object-cover" style={{ objectPosition: ph.pos, filter: ph.base }} />
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {[{ ph: photo, label: "الحالية · بالتعديل", f: `${photo.base} ${filterOf(adj, preset || undefined, strength)}` },
                { ph: mirrorPhoto, label: "المقارنة · أصلية", f: mirrorPhoto.base }].map(({ ph, label, f }) => (
                <figure key={label} className="relative overflow-hidden" style={{ borderRadius: 20 }}>
                  <img src={ph.src} alt={ph.title} className="w-full aspect-[4/3] object-cover" style={{ objectPosition: ph.pos, filter: f }} />
                  <figcaption className="absolute bottom-2 start-2 glass-nav px-2.5 py-1 text-[11px] text-white">{label}: {ph.title} · جودة {ph.quality}٪</figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}
      </div>

      <h2 className="font-bold mt-6 mb-2">Batch Studio</h2>
      <div className="glass p-4 flex items-center gap-3 flex-wrap">
        <p className="text-sm flex-1 min-w-52">تطبيق التعديل الحالي على كل المفضلة ({photos.filter((x: Photo) => favs.has(x.id)).length}) وحفظها كمشاريع، مع تقدم حقيقي في كبسولة Island.</p>
        <button onClick={batchApply} disabled={batch !== null} className="glass-soft px-4 py-2.5 text-sm font-bold disabled:opacity-50" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>
          {batch !== null ? `جارٍ… ${batch}٪` : "تطبيق على المفضلة"}
        </button>
      </div>

      <h2 className="font-bold mt-6 mb-2">المشاريع المحفوظة</h2>
      {projects.length === 0 ? <p className="text-sm opacity-80 glass-soft px-4 py-3">لا مشاريع بعد — عدّل صورة واضغط «حفظ نسخة».</p> : (
        <div className="space-y-2">
          {projects.map((pr: any) => {
            const ph = PHOTOS.find((x) => x.id === pr.photoId) || PHOTOS[0];
            return (
              <div key={pr.id} className="glass-soft px-3 py-2.5 flex items-center gap-3">
                <img src={ph.src} alt={ph.title} className="w-12 h-12 object-cover shrink-0" style={{ borderRadius: 14, objectPosition: ph.pos, filter: pr.adj ? filterOf({ ...DEF_ADJ, ...pr.adj }, pr.preset || undefined, pr.strength ?? 80) : ph.base }} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold truncate">{pr.title}</p>
                  <p className="text-xs opacity-70 truncate">{pr.preset || "تعديل يدوي"} · سطوع {pr.adj?.brightness ?? 100} · تشبع {pr.adj?.saturation ?? 100}</p>
                </div>
                <button onClick={() => { pushPast(); setPhotoId(pr.photoId); if (pr.adj) setAdj({ ...DEF_ADJ, ...pr.adj }); setPreset(pr.preset || null); setStrength(pr.strength ?? 80); setRotate(pr.rotate || 0); setFlip(!!pr.flip); setText(pr.text || ""); setFrame(pr.frame || "none"); setWatermark(!!pr.watermark); showToast("استُعيدت إعدادات المشروع"); }}
                  className="glass-soft px-3 py-2 text-xs font-bold shrink-0" style={{ borderRadius: 999, background: "rgba(255,255,255,.28)" }}>استعادة</button>
                <button aria-label="حذف المشروع" onClick={async () => {
                  setProjects((prev: any[]) => prev.filter((x) => x.id !== pr.id));
                  if (!String(pr.id).startsWith("local-")) { try { await deleteRec("rawnaq_projects", pr.id); } catch { /* kept removed locally */ } }
                  showToast("حُذف المشروع");
                }} className="glass-soft p-2 shrink-0" style={{ borderRadius: 999 }}><Trash2 size={15} /></button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

/* ---------- memories: groups, timeline, capsules, atlas ---------- */
function MemoriesTab({ photos, favCount, capsules, onPlay, onOpen, onPlace, onCreateCapsule, onDeleteCapsule }: any) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [count, setCount] = useState(6);
  const groups = [
    { title: "في مثل هذا اليوم", sub: "لقطات من أرشيفك", list: photos.slice(0, 6) },
    { title: "رحلات", sub: "السفر والطبيعة", list: photos.filter((p: Photo) => p.tags.includes("سفر")) },
    { title: "الغروب", sub: "آخر ضوء في اليوم", list: photos.filter((p: Photo) => p.tags.includes("غروب")) },
  ];
  const months = new Map<string, Photo[]>();
  photos.forEach((p: Photo) => { const k = monthKey(p.date); months.set(k, [...(months.get(k) || []), p]); });
  const places: { place: string; list: Photo[] }[] = [...new Set<string>(photos.map((p: Photo) => p.place))].map((place: string) => ({
    place, list: photos.filter((p: Photo) => p.place === place),
  })).sort((a, b) => b.list.length - a.list.length);
  return (
    <section className="space-y-6">
      <div className="space-y-4">
        {groups.map((g) => g.list.length > 0 && (
          <div key={g.title} className="overflow-hidden" style={{ borderRadius: "calc(var(--radius)*1.1)" }}>
            <div className="relative h-56 sm:h-72 overflow-hidden cursor-pointer" onClick={() => onOpen(g.list[0].id)}>
              <img src={g.list[0].src} alt={g.title} className="w-full h-full object-cover kenburns" style={{ objectPosition: g.list[0].pos, filter: g.list[0].base }} />
              <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,.9), transparent 58%)" }} />
              <div className="absolute bottom-4 start-4 end-4 flex items-end justify-between gap-3 text-white">
                <div>
                  <p className="font-display text-3xl" style={{ textShadow: "0 3px 22px #000" }}>{g.title}</p>
                  <p className="text-sm opacity-90">{g.sub} · {g.list.length} صورة</p>
                </div>
                <button onClick={(e) => { e.stopPropagation(); onPlay(Math.max(0, photos.findIndex((x: Photo) => x.id === g.list[0].id))); }}
                  className="glass-soft px-4 py-2.5 text-sm font-bold flex items-center gap-2 shrink-0 text-white" style={{ borderRadius: 999 }}><Play size={16} /> تشغيل</button>
              </div>
            </div>
            <div className="flex gap-2 py-2.5 overflow-x-auto no-scrollbar">
              {g.list.map((ph: Photo) => (
                <button key={ph.id} onClick={() => onOpen(ph.id)} className="shrink-0 w-20 h-20 overflow-hidden" style={{ borderRadius: 18 }}>
                  <img src={ph.src} alt={ph.title} className="w-full h-full object-cover" style={{ objectPosition: ph.pos, filter: ph.base }} />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div>
        <h2 className="font-bold mb-2 flex items-center gap-2"><History size={17} /> الخط الزمني حسب الشهر</h2>
        <div className="space-y-2">
          {[...months.entries()].map(([k, items]) => (
            <button key={k} onClick={() => onOpen(items[0].id)} className="glass-soft w-full px-3.5 py-2.5 flex items-center gap-3 text-start">
              <img src={items[0].src} alt={items[0].title} className="w-12 h-12 object-cover shrink-0" style={{ borderRadius: 14, objectPosition: items[0].pos }} />
              <span className="flex-1 min-w-0"><span className="block font-bold text-sm" dir="ltr" style={{ textAlign: "start" }}>{k}</span>
                <span className="block text-xs opacity-75 truncate">{items.map((x) => x.title).join(" · ")}</span></span>
              <span className="text-xs opacity-75 shrink-0">{items.length} صورة</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-bold mb-2 flex items-center gap-2"><Package size={17} /> كبسولات الذكريات</h2>
        <div className="glass p-4">
          <div className="grid sm:grid-cols-3 gap-2">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="عنوان الكبسولة…" className="glass-nav px-4 py-3 text-sm outline-none bg-transparent min-w-0" />
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="تاريخ الفتح" className="glass-nav px-4 py-3 text-sm outline-none bg-transparent min-w-0" />
            <label className="glass-nav px-4 py-2 text-sm flex items-center gap-2">
              <span className="shrink-0 text-xs opacity-80">صور</span>
              <input type="number" min={1} max={50} value={count} onChange={(e) => setCount(Math.max(1, +e.target.value || 1))} className="bg-transparent flex-1 min-w-0 outline-none py-1" />
            </label>
          </div>
          <button onClick={() => {
            if (!title.trim()) { return; }
            onCreateCapsule({ title: title.trim(), openDate: date || "دون تاريخ", count, favCount, savedAt: new Date().toISOString() });
            setTitle(""); setDate("");
          }} className="glass-soft mt-3 px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>
            إنشاء كبسولة ({count} صورة)
          </button>
          {capsules.length > 0 && (
            <div className="space-y-2 mt-3">
              {capsules.map((c: any) => (
                <div key={c.id} className="glass-soft px-3.5 py-2.5 flex items-center gap-3">
                  <Package size={18} className="shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate">{c.title}</p>
                    <p className="text-xs opacity-75">تُفتح: {c.openDate} · {c.count} صورة — الأصول تبقى متاحة دائمًا</p>
                  </div>
                  <button aria-label="حذف الكبسولة" onClick={() => onDeleteCapsule(c.id)} className="glass-soft p-2 shrink-0" style={{ borderRadius: 999 }}><Trash2 size={15} /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div>
        <h2 className="font-bold mb-2 flex items-center gap-2"><MapPin size={17} /> RAWNAQ Atlas — حسب المكان</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {places.map(({ place, list }) => (
            <button key={place} onClick={() => onPlace(place)} className="relative overflow-hidden text-start group" style={{ borderRadius: "calc(var(--radius)*.9)" }}>
              <img src={list[0].src} alt={place} className="w-full h-28 object-cover group-hover:scale-110 transition duration-700" style={{ objectPosition: list[0].pos, filter: list[0].base }} />
              <span className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,.85), transparent 60%)" }} />
              <span className="absolute bottom-2.5 start-3 end-3 text-white">
                <span className="block font-bold flex items-center gap-1.5"><MapPin size={14} />{place}</span>
                <span className="block text-xs opacity-85">{list.length} صورة — اضغط للتصفية</span>
              </span>
            </button>
          ))}
        </div>
        <p className="text-xs opacity-70 mt-2">قائمة أماكن من بيانات المكتبة التجريبية — لا خريطة ولا إحداثيات في المعاينة.</p>
      </div>
    </section>
  );
}
function Slideshow({ photos, index, setIndex, playing, setPlaying, onClose }: any) {
  useEffect(() => {
    if (!playing) return;
    const tm = setInterval(() => setIndex((i: number) => (i + 1) % photos.length), 3200);
    return () => clearInterval(tm);
  }, [playing, photos.length, setIndex]);
  const photo: Photo = photos[index % photos.length];
  return (
    <div className="fixed inset-0 z-[60] bg-black overflow-y-auto pt-[max(1rem,var(--safe-area-inset-top))] pb-6 text-white">
      <div className="min-h-full flex flex-col">
        <div className="relative flex-1 overflow-hidden">
          <img key={photo.id} src={photo.src} alt={photo.title} className="absolute inset-0 w-full h-full object-cover kenburns anim-fade" style={{ objectPosition: photo.pos, filter: photo.base }} />
          <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,.85), transparent 45%)" }} />
          <button aria-label="إغلاق العرض" onClick={onClose} className="absolute top-3 start-3 glass-soft p-2.5 text-white" style={{ borderRadius: 999 }}><X size={19} /></button>
          <div className="absolute bottom-5 start-5 end-5 flex items-end justify-between gap-3">
            <div className="min-w-0"><p className="font-display text-3xl truncate" style={{ textShadow: "0 3px 22px #000" }}>{photo.title}</p><p className="text-sm opacity-85">{photo.date} · {photo.album} · {photo.place}</p></div>
            <div className="glass-nav flex gap-1 p-1.5 shrink-0">
              <button aria-label="السابقة" onClick={() => setIndex((index - 1 + photos.length) % photos.length)} className="glass-soft p-2.5 text-white" style={{ borderRadius: 999 }}><ChevronRight size={19} /></button>
              <button aria-label={playing ? "إيقاف" : "تشغيل"} onClick={() => setPlaying(!playing)} className="glass-soft p-2.5 text-white" style={{ borderRadius: 999 }}>{playing ? <Pause size={19} /> : <Play size={19} />}</button>
              <button aria-label="التالية" onClick={() => setIndex((index + 1) % photos.length)} className="glass-soft p-2.5 text-white" style={{ borderRadius: 999 }}><ChevronLeft size={19} /></button>
            </div>
          </div>
        </div>
        <div className="flex gap-1.5 justify-center pt-4 px-4 flex-wrap">
          {photos.map((_: Photo, i: number) => (
            <button key={i} aria-label={`صورة ${i + 1}`} onClick={() => setIndex(i)} className="h-1.5 rounded-full transition-all" style={{ width: i === index % photos.length ? 24 : 8, background: i === index % photos.length ? "#fff" : "#fff4" }} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- account hubs ---------- */
function AccountTab(p: any) {
  const [themeQuery, setThemeQuery] = useState("");
  const [matQuery, setMatQuery] = useState("");
  const [matGroup, setMatGroup] = useState("الكل");
  const [cleanSel, setCleanSel] = useState<Set<string>>(new Set());
  const [cleanConfirm, setCleanConfirm] = useState(false);
  const [purgeConfirm, setPurgeConfirm] = useState<string | null>(null);
  useEffect(() => {
    if (!p.accountFocus) return;
    const id = p.accountFocus.split(":")[0];
    const tm = setTimeout(() => document.getElementById("acc-" + id)?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    return () => clearTimeout(tm);
  }, [p.accountFocus]);
  const totalMB = p.visible.reduce((a: number, x: Photo) => a + x.size, 0);
  const glassSliders: [keyof GlassCfg, string, number, number, string][] = [
    ["transparency", "الشفافية", 0, 100, "٪"], ["density", "كثافة الزجاج", 0, 100, "٪"],
    ["thickness", "سماكة الزجاج", 0, 30, ""], ["refraction", "قوة الانكسار", 0, 40, ""],
    ["reflect", "الانعكاسات", 0, 100, "٪"], ["blur", "التمويه", 0, 100, "٪"],
    ["rim", "لمعان الحواف", 0, 100, "٪"], ["bgSat", "تشبع ألوان الخلفية", 60, 260, "٪"],
    ["radius", "استدارة الحواف", 8, 44, ""], ["speed", "سرعة الحركة", 40, 200, "٪"],
    ["touch", "حساسية التفاعل مع اللمس", 0, 120, "٪"],
    ["chromatic", "الانكسار اللوني", 0, 220, "٪"], ["ambient", "الإضاءة المحيطة", 0, 120, "٪"],
    ["depth", "عمق الزجاج والظلال", 20, 200, "٪"], ["elasticity", "مرونة الحركة", 20, 220, "٪"],
  ];
  const privacyItems: [string, string, string][] = [
    ["location", "بيانات الموقع", "إظهار موقع الالتقاط داخل المعلومات"],
    ["ai", "مساعد البحث المحلي", "تصنيف وبحث داخل المعاينة فقط"],
    ["backup", "النسخ الاحتياطي", "عند توفر خدمة سحابية مرتبطة"],
    ["hidePreviews", "إخفاء معاينات الخزنة", "تمويه مصغرات الصور المقفلة"],
  ];
  const vaultPhotos = PHOTOS.filter((x) => p.vault.has(x.id));
  const recoveryPhotos = PHOTOS.filter((x) => p.hidden.has(x.id));
  /* Clean analysis from data */
  const bySrc = new Map<string, Photo[]>();
  p.visible.forEach((x: Photo) => bySrc.set(x.src, [...(bySrc.get(x.src) || []), x]));
  const duplicates = [...bySrc.values()].flatMap((g) => g.slice(1));
  const blurry = p.visible.filter((x: Photo) => x.quality < 60);
  const oldShots = p.visible.filter((x: Photo) => (x.source === "لقطات الشاشة") && toEnDigits(x.date) < "2026/07/15");
  const similar = p.visible.filter((x: Photo) => x.tags.includes("غروب")).slice(2);
  const cleanGroups: [string, Photo[]][] = [["مكررة (نفس الأصل بقصّات مختلفة)", duplicates], ["متشابهة (غروب)", similar], ["ضبابية / جودة منخفضة", blurry], ["لقطات شاشة قديمة", oldShots]];
  const cleanSpace = [...new Set(cleanGroups.flatMap(([, g]) => g.map((x) => x.id)))]
    .reduce((a, id) => a + (PHOTOS.find((x) => x.id === id)?.size || 0), 0);
  const spaceRows: [string, number][] = [
    ["صور", p.visible.filter((x: Photo) => x.kind === "photo").reduce((a: number, x: Photo) => a + x.size, 0)],
    ["فيديوهات", p.visible.filter((x: Photo) => x.kind === "video").reduce((a: number, x: Photo) => a + x.size, 0)],
    ["لقطات شاشة", p.visible.filter((x: Photo) => x.source === "لقطات الشاشة").reduce((a: number, x: Photo) => a + x.size, 0)],
    ["الخزنة", vaultPhotos.reduce((a, x) => a + x.size, 0)],
    ["المشاريع (تقديري)", p.projects.length * 0.4],
    ["سلة الاسترداد", recoveryPhotos.reduce((a, x) => a + x.size, 0)],
  ];
  const maxSpace = Math.max(1, ...spaceRows.map(([, v]) => v));
  const models: [string, string, string][] = [
    ["Face Embeddings — بصمات الوجوه والتجميع", "٦٥ MB", "تجميع الأشخاص بتشابه الوجوه (LiteRT/ONNX)"],
    ["Object Detection — كشف الأشياء", "١٨٠ MB", "تصنيف المحتوى: سيارات، طبيعة، مستندات…"],
    ["OCR عربي / إنجليزي", "٩٥ MB", "استخراج النصوص من الصور والفواتير"],
    ["Semantic Search — بحث دلالي", "٢١٠ MB", "فهرسة دلالية للصور والفيديو"],
    ["إزالة الخلفية", "٢٤٠ MB", "عزل العناصر والأشخاص"],
    ["رفع الدقة Super Resolution", "٣٢٠ MB", "تحسين الحدة والتفاصيل"],
  ];
  const shortcuts: { label: string; icon: any; modes: string[]; fn: () => void }[] = [
    { label: "الاستديو", icon: Wand2, modes: ["Luxury", "Professional", "AI", "Gallery"], fn: () => p.onGoTab("studio") },
    { label: "المساعد", icon: Sparkles, modes: ["Luxury", "AI", "Professional"], fn: p.onOpenChat },
    { label: "تنظيف المكتبة", icon: Trash2, modes: ["Luxury", "Professional", "Privacy"], fn: () => p.onGoAccount("duplicates") },
    { label: "الخزنة", icon: Lock, modes: ["Luxury", "Privacy"], fn: () => p.onGoAccount("vault") },
    { label: "التصميم والزجاج", icon: Droplets, modes: ["Luxury", "Gallery", "Professional"], fn: () => p.onGoAccount("materials") },
    { label: "الذكريات", icon: Clapperboard, modes: ["Luxury", "Gallery"], fn: () => p.onGoTab("memories") },
    { label: "الألبومات", icon: LayoutGrid, modes: ["Luxury", "Gallery", "Privacy"], fn: () => p.onGoTab("albums") },
    { label: "الاسترداد", icon: ArchiveRestore, modes: ["Luxury", "Privacy", "Professional"], fn: () => p.onGoAccount("trash") },
  ];
  const savePreset = async () => {
    const value = { name: `قالب شخصي ${p.glassPresets.length + 1}`, material: p.material.name, theme: p.theme.name, glass: p.glass, savedAt: new Date().toISOString() };
    try {
      const rec = await createRec("rawnaq_glass_presets", value);
      p.setGlassPresets((prev: any[]) => [...prev, { id: rec.id, ...value }]);
      p.showToast(`حُفظ «${value.name}»`);
    } catch {
      p.setGlassPresets((prev: any[]) => [...prev, { id: "local-" + Date.now(), ...value }]);
      p.showToast("حُفظ في جلسة المعاينة — تعذر الحفظ الدائم الآن");
    }
  };
  const applyPreset = (pr: any) => {
    const m = MATERIALS.find((x) => x.name === pr.material); if (m) p.setMaterial(m);
    const th = THEMES.find((x) => x.name === pr.theme); if (th) p.setTheme(th);
    if (pr.glass) p.setGlass({ ...DEF_GLASS, ...pr.glass });
    p.showToast(`طُبّق «${pr.name}»`);
  };
  const switchBtn = (on: boolean, label: string, fn: () => void) => (
    <button role="switch" aria-checked={on} aria-label={label} onClick={fn}
      className="glass-soft w-14 h-8 shrink-0 relative" style={{ borderRadius: 999, background: on ? "rgba(255,255,255,.34)" : undefined }}>
      <span className="absolute top-1 w-6 h-6 rounded-full transition-all" style={{
        insetInlineStart: on ? 26 : 4,
        background: "radial-gradient(circle at 32% 28%, #fff, rgba(255,255,255,.55) 55%, rgba(255,255,255,.2))",
        border: "1px solid rgba(255,255,255,.9)", boxShadow: "0 3px 10px rgba(0,0,0,.45), inset 0 1px 2px #fff",
      }} />
    </button>
  );
  const filteredThemes = THEMES.filter((th) => !themeQuery || norm(th.name + " " + th.ar).includes(norm(themeQuery)));
  return (
    <section className="space-y-6">
      <div data-sec="profile-old" className="glass p-5 flex items-center gap-4 flex-wrap">
        <LensMark size={60} />
        <div className="min-w-0">
          <p className="font-display text-2xl">رَوْنَق <span className="text-sm">9.0 LIQUID HARMONY</span></p>
          <p className="text-sm opacity-85">{p.visible.length} صورة · {p.favs.size} مفضلة · {p.projects.length} مشروع</p>
          <p className="text-xs opacity-70 truncate" dir="ltr" style={{ textAlign: "start" }}>{p.material.name} × {p.theme.name} · {p.usage} Mode</p>
        </div>
        <span className="flex-1" />
        <button onClick={p.onOpenChat} className="glass-soft px-4 py-2.5 text-sm flex gap-2 items-center shrink-0" style={{ borderRadius: 999 }}><Sparkles size={16} /> AI Orb</button>
      </div>

      <div data-sec="control design">
        <h2 className="font-bold mb-2 flex items-center gap-2"><LayoutDashboard size={17} /> مركز التحكم · وضع {p.usage}</h2>
        <div className="glass settings-group">
          {shortcuts.filter((s) => s.modes.includes(p.usage) && !(p.controlHidden || []).includes(s.label))
            .sort((a, b) => ((p.controlOrder || []).indexOf(a.label) + 99) % 99 - ((p.controlOrder || []).indexOf(b.label) + 99) % 99)
            .map((s) => { const Icon = s.icon; return (
            <button key={s.label} onClick={s.fn} className="settings-row text-sm">
              <span className="settings-chip" style={{ background: "linear-gradient(135deg, var(--accent), var(--primary))" }}><Icon size={17} /></span>
              <span className="flex-1 font-medium">{s.label}</span>
              <ChevronLeft size={17} className="opacity-60" />
            </button>); })}
        </div>
        <div className="flex gap-2 flex-wrap mt-3">
          {USAGE_MODES.map((u) => (
            <button key={u.id} onClick={() => { p.setUsage(u.id); p.showToast(`وضع الاستخدام: ${u.id}`); }}
              className="glass-soft px-3.5 py-2 text-xs" dir="ltr" style={{ borderRadius: 999, background: p.usage === u.id ? "rgba(255,255,255,.3)" : undefined, outline: p.usage === u.id ? `2px solid ${u.accent}` : "none", outlineOffset: 2 }}>
              {u.id} Mode
            </button>
          ))}
        </div>
        <div className="flex gap-2 flex-wrap mt-2.5">
          <button onClick={() => { p.setLang(p.lang === "ar" ? "en" : "ar"); p.showToast(p.lang === "ar" ? "English · LTR" : "العربية · RTL"); }} className="glass-soft px-3.5 py-2 text-xs flex gap-1.5 items-center" style={{ borderRadius: 999 }}>
            <Languages size={14} />{p.lang === "ar" ? "English LTR" : "العربية RTL"}
          </button>
          <button onClick={() => { p.setLightMode(!p.lightMode); p.showToast(!p.lightMode ? "زجاج لؤلؤي فاتح" : "أسود AMOLED"); }} className="glass-soft px-3.5 py-2 text-xs flex gap-1.5 items-center" style={{ borderRadius: 999 }}>
            {p.lightMode ? <Moon size={14} /> : <Sun size={14} />}{p.lightMode ? "الوضع الداكن" : "الوضع الفاتح اللؤلؤي"}
          </button>
        </div>
      </div>

      <div id="acc-welcome" data-sec="welcome">
        <h2 className="font-bold mb-2">Welcome Studio — تخصيص الترحيب</h2>
        <div className="glass p-4 space-y-3">
          <div className="grid sm:grid-cols-2 gap-2">
            <input value={p.welcomeCfg.name} onChange={(e) => p.setWelcomeCfg({ ...p.welcomeCfg, name: e.target.value })}
              placeholder="اسم التحية الشخصية…" className="glass-nav px-4 py-3 text-sm outline-none bg-transparent min-w-0" />
            <input value={p.welcomeCfg.phrase} onChange={(e) => p.setWelcomeCfg({ ...p.welcomeCfg, phrase: e.target.value })}
              placeholder="العبارة الترحيبية…" className="glass-nav px-4 py-3 text-sm outline-none bg-transparent min-w-0" />
          </div>
          <label className="flex items-center gap-3 text-sm">
            <span className="w-32 shrink-0">إضاءة الشعار</span>
            <input type="range" min={0} max={360} value={p.welcomeCfg.hue} onChange={(e) => p.setWelcomeCfg({ ...p.welcomeCfg, hue: +e.target.value })} className="flex-1 min-w-0" />
            <span className="w-11 text-end text-xs opacity-85">{p.welcomeCfg.hue}°</span>
          </label>
          <div className="flex items-center gap-3">
            <p className="flex-1 text-sm">أنيميشن القطرات والعدسة</p>
            {switchBtn(p.welcomeCfg.anim, "أنيميشن الترحيب", () => p.setWelcomeCfg({ ...p.welcomeCfg, anim: !p.welcomeCfg.anim }))}
          </div>
          <div className="relative overflow-hidden text-white" style={{ borderRadius: "calc(var(--radius)*.9)" }}>
            <img src={desertImg} alt="معاينة الترحيب" className="w-full h-36 object-cover" />
            <div className="absolute inset-0" style={{ background: `radial-gradient(420px 220px at 50% 40%, hsla(${p.welcomeCfg.hue} 85% 60% / .45), rgba(0,0,0,.72) 80%)` }} />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-4 text-center">
              <LensMark size={44} />
              <p className="font-display text-3xl" style={{ textShadow: "0 3px 20px #000" }}>رَوْنَق</p>
              <p className="text-sm">{p.welcomeCfg.name ? `أهلاً ${p.welcomeCfg.name} — ` : ""}{p.welcomeCfg.phrase}</p>
            </div>
          </div>
          <p className="text-xs opacity-70">معاينة حية — تُحفظ وتظهر في شاشة الافتتاح والتحية الرئيسية.</p>
        </div>
      </div>

      <div id="acc-design" data-sec="materials">
        <h2 className="font-bold mb-2">خامات الزجاج ({MATERIALS.length}) · مصنفة</h2>
        <div className="glass-nav flex items-center gap-2 px-4 py-0.5 mb-2.5">
          <Search size={16} className="shrink-0 opacity-90" />
          <input value={matQuery} onChange={(e) => setMatQuery(e.target.value)} placeholder="ابحث في الخامات: Diamond، كريستال، معدنية…" className="bg-transparent flex-1 py-2.5 outline-none text-sm min-w-0" />
          {matQuery && <button aria-label="مسح" onClick={() => setMatQuery("")}><X size={15} /></button>}
        </div>
        <div className="flex gap-1.5 flex-wrap mb-3">
          {["الكل", ...MATERIAL_GROUPS.map(([g]) => g)].map((g) => (
            <button key={g} onClick={() => setMatGroup(g)} className="glass-soft px-3 py-1.5 text-xs" style={{ borderRadius: 999, background: matGroup === g ? "rgba(255,255,255,.32)" : undefined }}>
              {g} {g !== "الكل" && <span className="opacity-70">{MATERIALS.filter((m) => materialGroupOf(m.name) === g).length}</span>}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
          {MATERIALS.filter((m) => (matGroup === "الكل" || materialGroupOf(m.name) === matGroup) && (!matQuery || norm(m.name + " " + m.ar + " " + materialGroupOf(m.name)).includes(norm(matQuery)))).map((m) => (
            <button key={m.name} onClick={() => { p.setMaterial(m); p.showToast(`طُبّقت خامة ${m.name}`); }}
              className="relative overflow-hidden text-start" style={{ borderRadius: "calc(var(--radius)*.8)", outline: p.material.name === m.name ? "2px solid #fff" : "1px solid rgba(255,255,255,.22)", outlineOffset: 2 }}>
              <img src={seaImg} alt="" className="w-full h-[74px] object-cover" />
              <span className="absolute inset-0" style={{
                background: `linear-gradient(135deg, rgba(255,255,255,${.34 * m.alpha}), transparent 55%, ${m.tint}55)`,
                backdropFilter: `blur(${7 * m.blur}px) saturate(${150 * m.sat}%) brightness(1.08)`,
                boxShadow: `inset 0 1px 0 rgba(255,255,255,${.85 * m.rim}), inset 1px 0 0 rgba(255,90,90,${.12 * m.chroma}), inset -1px 0 0 rgba(90,170,255,${.14 * m.chroma})`,
              }} />
              {p.material.name === m.name && <Check size={16} className="absolute top-2 end-2 text-white" style={{ filter: "drop-shadow(0 1px 4px #000)" }} />}
              <span className="absolute bottom-1.5 start-2.5 end-2 text-white">
                <span className="block text-[11px] font-bold truncate" dir="ltr" style={{ textAlign: "start", textShadow: "0 1px 8px #000" }}>{m.name}</span>
                <span className="block text-[10px] opacity-90" style={{ textShadow: "0 1px 8px #000" }}>{m.ar} · {materialGroupOf(m.name)}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div data-sec="materials nav">
        <h2 className="font-bold mb-2">مركز تخصيص الزجاج والتنقل</h2>
        <div className="relative overflow-hidden mb-3" style={{ borderRadius: "calc(var(--radius)*1.05)" }}>
          <img src={desertImg} alt="معاينة الزجاج" className="w-full h-44 object-cover" />
          <div className="absolute inset-x-4 bottom-4">
            <div className="glass-nav px-2 py-2 flex items-center justify-around text-white">
              {TABS.map((tb, i) => { const Icon = tb.icon; return (
                <span key={tb.id} className="flex flex-col items-center gap-0.5 text-[10px] px-3 py-1.5"
                  style={i === 0 ? { borderRadius: 999, background: "rgba(255,255,255,.3)", boxShadow: "inset 0 1px 0 #fff", fontWeight: 700 } : { opacity: .75 }}>
                  <Icon size={20} />{L[p.lang as Lang][tb.id]}
                </span>); })}
            </div>
          </div>
          <span className="absolute top-3 start-3 glass-nav px-3 py-1.5 text-xs text-white">{p.material.ar} · انكسار {p.glass.refraction}</span>
        </div>
        <div className="glass p-4 space-y-3.5">
          {glassSliders.map(([k, label, min, max, unit]) => (
            <label key={k} className="flex items-center gap-3 text-sm">
              <span className="w-32 shrink-0">{label}</span>
              <input type="range" min={min} max={max} value={p.glass[k]} onChange={(e) => p.setGlass({ ...p.glass, [k]: +e.target.value })} className="flex-1 min-w-0" />
              <span className="w-11 text-end text-xs opacity-85">{p.glass[k]}{unit}</span>
            </label>
          ))}
          <label className="flex items-center gap-3 text-sm">
            <span className="w-32 shrink-0">حجم شريط التنقل</span>
            <input type="range" min={80} max={115} value={p.navSize} onChange={(e) => p.setNavSize(+e.target.value)} className="flex-1 min-w-0" />
            <span className="w-11 text-end text-xs opacity-85">{p.navSize}٪</span>
          </label>
          <label className="flex items-center gap-3 text-sm">
            <span className="w-32 shrink-0">شفافية شريط التنقل</span>
            <input type="range" min={20} max={160} value={p.navAlpha} onChange={(e) => p.setNavAlpha(+e.target.value)} className="flex-1 min-w-0" />
            <span className="w-11 text-end text-xs opacity-85">{p.navAlpha}٪</span>
          </label>
          <div className="flex flex-wrap gap-2 pt-1">
            <button onClick={savePreset} className="glass-soft px-4 py-2.5 text-sm font-bold flex gap-2 items-center" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>
              <BookmarkPlus size={16} /> حفظ قالب شخصي
            </button>
            <button onClick={() => { p.setGlass(DEF_GLASS); p.setMaterial(MATERIALS[0]); p.setTheme(THEMES[0]); p.setNavSize(100); p.setNavAlpha(100); p.showToast("أُعيد Sapphire × Pure Liquid Glass الافتراضي"); }}
              className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>إعادة الافتراضي 7.0</button>
          </div>
          {p.glassPresets.length > 0 && (
            <div className="space-y-2 pt-1">
              {p.glassPresets.map((pr: any) => (
                <div key={pr.id} className="glass-soft px-3.5 py-2.5 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate">{pr.name}</p>
                    <p className="text-xs opacity-70 truncate" dir="ltr" style={{ textAlign: "start" }}>{pr.material} × {pr.theme}</p>
                  </div>
                  <button onClick={() => applyPreset(pr)} className="glass-soft px-3 py-2 text-xs font-bold shrink-0" style={{ borderRadius: 999, background: "rgba(255,255,255,.28)" }}>تطبيق</button>
                  <button aria-label="حذف القالب" onClick={async () => {
                    p.setGlassPresets((prev: any[]) => prev.filter((x) => x.id !== pr.id));
                    if (!String(pr.id).startsWith("local-")) { try { await deleteRec("rawnaq_glass_presets", pr.id); } catch { /* kept removed locally */ } }
                    p.showToast("حُذف القالب الشخصي");
                  }} className="glass-soft p-2 shrink-0" style={{ borderRadius: 999 }}><Trash2 size={15} /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div data-sec="themes-quick">
        <h2 className="font-bold mb-2">القوالب اللونية — قائمة سريعة ({THEMES.length})</h2>
        <div className="glass-nav flex items-center gap-2 px-4 py-0.5 mb-3">
          <Search size={17} className="shrink-0 opacity-90" />
          <input value={themeQuery} onChange={(e) => setThemeQuery(e.target.value)} placeholder="ابحث في القوالب: Sapphire، ذهبي، Emerald…"
            className="bg-transparent flex-1 py-3 outline-none text-sm min-w-0" />
          {themeQuery && <button aria-label="مسح" onClick={() => setThemeQuery("")}><X size={16} /></button>}
        </div>
        {filteredThemes.length === 0
          ? <p className="glass-soft px-4 py-3 text-sm">لا قالب مطابق.</p>
          : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
              {filteredThemes.map((th) => (
                <button key={th.name} onClick={() => { p.setTheme(th); p.showToast(`طُبّق قالب ${th.name} مع ${p.material.ar}`); }}
                  className="relative overflow-hidden text-start" style={{ borderRadius: "calc(var(--radius)*.8)", outline: p.theme.name === th.name ? "2px solid #fff" : "1px solid rgba(255,255,255,.22)", outlineOffset: 2 }}>
                  <img src={alulaImg} alt="" className="w-full h-[74px] object-cover" />
                  <span className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${th.light}66, transparent 55%, ${th.primary}88)`, backdropFilter: "blur(5px) saturate(160%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.8)" }} />
                  {p.theme.name === th.name && <Check size={16} className="absolute top-2 end-2 text-white" style={{ filter: "drop-shadow(0 1px 4px #000)" }} />}
                  <span className="absolute bottom-1.5 start-2.5 end-2 text-white">
                    <span className="block text-[11px] font-bold truncate" dir="ltr" style={{ textAlign: "start", textShadow: "0 1px 8px #000" }}>{th.name}</span>
                    <span className="block text-[10px] opacity-90" style={{ textShadow: "0 1px 8px #000" }}>{th.ar}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
      </div>

      <div id="acc-clean" data-sec="duplicates">
        <h2 className="font-bold mb-2">RAWNAQ Clean — تنظيف المكتبة</h2>
        <div className="glass p-4">
          <p className="text-sm">مساحة متوقع توفيرها من المرشحات: <b>{cleanSpace.toFixed(1)} MB</b> — لا حذف تلقائي أبدًا، اختر ثم أكّد النقل لسلة الاسترداد.</p>
          {cleanGroups.map(([label, items]) => items.length > 0 && (
            <div key={label} className="mt-3">
              <p className="text-sm font-bold">{label} <span className="text-xs opacity-70 font-normal">({items.length})</span></p>
              <div className="flex gap-2 overflow-x-auto no-scrollbar py-2">
                {[...new Map(items.map((x) => [x.id, x])).values()].map((ph) => {
                  const sel = cleanSel.has(ph.id);
                  return (
                    <button key={ph.id} onClick={() => { const n = new Set(cleanSel); sel ? n.delete(ph.id) : n.add(ph.id); setCleanSel(n); setCleanConfirm(false); }}
                      className="shrink-0 w-20 text-start" aria-pressed={sel}>
                      <span className="relative block w-20 h-20 overflow-hidden" style={{ borderRadius: 16, outline: sel ? "3px solid #fda4af" : "1px solid rgba(255,255,255,.25)", outlineOffset: 2 }}>
                        <img src={ph.src} alt={ph.title} className="w-full h-full object-cover" style={{ objectPosition: ph.pos, filter: ph.base }} />
                        {sel && <span className="absolute top-1 end-1 glass-soft p-1 text-white" style={{ borderRadius: 999 }}><Check size={12} /></span>}
                      </span>
                      <span className="block text-[10px] mt-1 truncate">{ph.title} · {ph.size}MB</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          {!cleanConfirm ? (
            <button disabled={!cleanSel.size} onClick={() => setCleanConfirm(true)} className="glass-soft mt-2 px-4 py-2.5 text-sm font-bold disabled:opacity-40" style={{ borderRadius: 999, background: "rgba(255,255,255,.28)" }}>
              نقل المحدد ({cleanSel.size}) إلى سلة الاسترداد
            </button>
          ) : (
            <div className="flex gap-2 mt-2 flex-wrap">
              <button onClick={async () => { await p.onMoveRecovery([...cleanSel]); setCleanSel(new Set()); setCleanConfirm(false); }}
                className="px-4 py-2.5 text-sm font-bold text-rose-100" style={{ borderRadius: 999, background: "rgba(225,29,72,.5)", border: "1px solid rgba(253,164,175,.6)" }}>
                تأكيد نقل {cleanSel.size} صورة
              </button>
              <button onClick={() => setCleanConfirm(false)} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>إلغاء</button>
            </div>
          )}
        </div>
      </div>

      <div data-sec="storage">
        <h2 className="font-bold mb-2 flex items-center gap-2"><HardDrive size={17} /> RAWNAQ Space — المساحة</h2>
        <div className="glass p-4 space-y-2.5">
          {spaceRows.map(([label, v]) => (
            <div key={label} className="flex items-center gap-3 text-sm">
              <span className="w-28 shrink-0">{label}</span>
              <div className="flex-1 h-3 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,.14)", boxShadow: "inset 0 1px 3px rgba(0,0,0,.4)" }}>
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(v / maxSpace) * 100}%`, background: "linear-gradient(to left, var(--accent), rgba(255,255,255,.35))" }} />
              </div>
              <span className="w-16 text-end text-xs opacity-85">{v.toFixed(1)} MB</span>
            </div>
          ))}
          <p className="text-xs opacity-75 pt-1">إجمالي المكتبة الظاهرة تقديريًا {totalMB.toFixed(1)} MB — الصور التجريبية الست مكررة بقصّات مختلفة ولا تُحتسب أصولًا حقيقية.</p>
        </div>
      </div>

      <div id="acc-recovery" data-sec="trash">
        <h2 className="font-bold mb-2 flex items-center gap-2"><ArchiveRestore size={17} /> سلة الاسترداد</h2>
        {recoveryPhotos.length === 0 ? (
          <p className="text-sm opacity-85 glass-soft px-4 py-3">السلة فارغة — المحذوفات تصل هنا أولًا ويمكن استعادتها.</p>
        ) : (
          <div className="space-y-2">
            {recoveryPhotos.map((ph) => (
              <div key={ph.id} className="glass-soft px-3 py-2.5 flex items-center gap-3 flex-wrap">
                <img src={ph.src} alt={ph.title} className="w-12 h-12 object-cover shrink-0" style={{ borderRadius: 14, objectPosition: ph.pos, filter: ph.base }} />
                <div className="flex-1 min-w-32"><p className="text-sm font-bold truncate">{ph.title}</p><p className="text-xs opacity-70">{ph.album} · {ph.size} MB</p></div>
                <button onClick={() => p.onRestore(ph.id)} className="glass-soft px-3 py-2 text-xs font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.28)" }}>استعادة</button>
                {purgeConfirm !== ph.id ? (
                  <button onClick={() => setPurgeConfirm(ph.id)} className="glass-soft px-3 py-2 text-xs" style={{ borderRadius: 999, color: "#fda4af" }}>حذف نهائي</button>
                ) : (
                  <>
                    <button onClick={async () => { await p.onPurge(ph.id); setPurgeConfirm(null); }} className="px-3 py-2 text-xs font-bold text-rose-100" style={{ borderRadius: 999, background: "rgba(225,29,72,.6)" }}>تأكيد النهائي</button>
                    <button onClick={() => setPurgeConfirm(null)} className="glass-soft px-3 py-2 text-xs" style={{ borderRadius: 999 }}>إلغاء</button>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div id="acc-vault" data-sec="vault">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-bold flex items-center gap-2"><Lock size={17} /> الخزنة</h2>
          <button onClick={() => { p.setShowVault(!p.showVault); p.showToast(p.showVault ? "أُخفيت صور الخزنة من الشبكة" : "تظهر صور الخزنة في الشبكة الآن"); }}
            className="glass-soft px-3 py-2 text-xs flex gap-1.5 items-center" style={{ borderRadius: 999 }}>
            {p.showVault ? <EyeOff size={14} /> : <Eye size={14} />} {p.showVault ? "إخفاء من الشبكة" : "إظهار في الشبكة"}
          </button>
        </div>
        {vaultPhotos.length === 0 ? (
          <p className="text-sm opacity-85 glass-soft px-4 py-3">الخزنة فارغة — اقفل أي صورة من قائمة «…» في المكتبة. إخفاء تنظيمي في المعاينة، ليس تشفيرًا.</p>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
            {vaultPhotos.map((ph) => (
              <div key={ph.id} className="relative overflow-hidden" style={{ borderRadius: 20 }}>
                <button onClick={() => p.onOpen(ph.id)} className="block w-full aspect-square" aria-label={ph.title}>
                  <img src={ph.src} alt={ph.title} className="w-full h-full object-cover" style={{ objectPosition: ph.pos, filter: `${ph.base} ${p.privacy.hidePreviews ? "blur(14px)" : ""}` }} />
                </button>
                <button onClick={() => p.onUnvault(ph.id)} className="absolute bottom-2 start-2 glass-soft px-2.5 py-1.5 text-[11px] text-white" style={{ borderRadius: 999 }}>إخراج</button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div data-sec="models localmodels">
        <h2 className="font-bold mb-2 flex items-center gap-2"><Cpu size={17} /> مركز النماذج · Model Center</h2>
        <div className="glass p-2">
          {models.map(([name, size, fn]) => (
            <div key={name} className="flex items-center gap-3 px-3 py-3 flex-wrap">
              <div className="flex-1 min-w-44">
                <p className="text-sm font-medium">{name}</p>
                <p className="text-xs opacity-70">{fn} · الحجم {size}</p>
              </div>
              <span className="glass-soft px-3 py-1.5 text-xs" style={{ borderRadius: 999 }}>غير مثبت في المعاينة</span>
              <button onClick={() => p.showToast("تحميل النماذج يتطلب نسخة Android — لا تحميل وهمي هنا")} className="glass-soft px-3.5 py-2 text-xs font-bold" style={{ borderRadius: 999 }}>تحميل</button>
            </div>
          ))}
        </div>
        <p className="text-xs opacity-70 mt-2">المساعد الحالي محرك قواعد محلي على الوسوم — لا نموذج ذكاء اصطناعي يعمل في هذه المعاينة.</p>
      </div>

      <div data-sec="performance battery">
        <h2 className="font-bold mb-2 flex items-center gap-2"><Gauge size={17} /> الأداء · Performance X</h2>
        <div className="flex gap-2 flex-wrap">
          {PERF_MODES.map((m) => (
            <button key={m} onClick={() => { p.setPerf(m); p.showToast(m === "Lite" || m === "Battery Saver" ? `${m}: تمويه وحركة أقل` : `${m}: زجاج كامل`); }}
              className="glass-soft px-4 py-2.5 text-sm" dir="ltr" style={{ borderRadius: 999, background: p.perf === m ? "rgba(255,255,255,.3)" : undefined }}>{m}</button>
          ))}
        </div>
      </div>

      <div data-sec="permissions aiprivacy">
        <h2 className="font-bold mb-2 flex items-center gap-2"><Shield size={17} /> الخصوصية</h2>
        <div className="glass p-2">
          {privacyItems.map(([k, label, sub]) => (
            <div key={k} className="flex items-center gap-3 px-3 py-3">
              <div className="flex-1 min-w-0"><p className="text-sm font-medium">{label}</p><p className="text-xs opacity-70">{sub}</p></div>
              {switchBtn(p.privacy[k], label, () => { p.setPrivacy({ ...p.privacy, [k]: !p.privacy[k] }); p.showToast(`${label}: ${!p.privacy[k] ? "مفعّل" : "معطّل"}`); })}
            </div>
          ))}
        </div>
      </div>

      <div data-sec="about">
        <h2 className="font-bold mb-2 flex items-center gap-2"><Info size={17} /> حدود المعاينة بصدق</h2>
        <div className="glass p-4 text-sm leading-7 space-y-2">
          <p>هذه معاينة ويب تفاعلية لإصدار 9.1 Liquid Organization — ليست تطبيق Android ولا ملف APK/AAB، ولا كود مصدري ZIP.</p>
          <ul className="list-disc ps-5 space-y-1 opacity-90">
            <li>لا وصول لصور الجهاز: لا MediaStore ولا Photo Picker، والمكتبة ست صور تجريبية مكررة بقصّات وفلاتر وبيانات وصفية تجريبية.</li>
            <li>لا تشفير حقيقي ولا بصمة ولا رمز مرور: الخزنة وقفل الألبومات إخفاء تنظيمي داخل الواجهة فقط.</li>
            <li>لا كاميرا ولا نماذج ذكاء اصطناعي: المساعد محرك قواعد محلي يبحث في الوسوم، والتحسين فلاتر CSS/Canvas.</li>
            <li>تجميع الوجوه التلقائي غير منفذ في الويب: لا نموذج Face Embeddings هنا، لذا يبدأ نظام الأشخاص فارغًا دون أشخاص تجريبيين، والتعيين اليدوي كامل ويُحفظ.</li>
            <li>رفع صور شخصية من الجهاز غير متاح في هذه المعاينة: تُختار صورة الشخص والغلاف من صور المكتبة.</li>
            <li>الزجاج انكسار SVG وتمويه خلفي حقيقي في المتصفح فوق الصور أثناء التمرير، لا صور ثابتة لمحاكاته.</li>
            <li>المفضلة والخزنة والملاحظات والمشاريع والقوالب والإعدادات تُحفظ في سجلات التطبيق وتُستعاد عند إعادة الفتح.</li>
            <li>القوالب ١٠٥ (٩٣ سابقة + ١٢ جديدة بألوانها الدقيقة) والخامات ٣٢ مستقلة تمامًا: تبديل اللون لا يغيّر الخامة.</li>
            <li>لا نموذج وجوه ولا تعرّف سيارات ولا OCR ولا رفع دقة في الويب: الأشخاص والسيارات والعائلة تعيين يدوي محفوظ بلا ادعاء طراز أو هوية.</li>
          </ul>
          <p className="opacity-90">مسار نسخة Android الحقيقية: Kotlin + Jetpack Compose، وAGSL/RuntimeShader لانكسار الزجاج، وMediaStore + Photo Picker للمكتبة، وCameraX للكاميرا، وAndroid Keystore + BiometricPrompt للخزنة المشفرة، وLiteRT/ONNX للنماذج المحلية.</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- 8.0 shared people UI ---------- */
function PersonAvatar({ person, size = 76 }: any) {
  const cover = PHOTOS.find((p) => p.id === person.coverPhotoId) || PHOTOS.find((p) => person.photoIds.includes(p.id));
  return (
    <span className="relative grid place-items-center shrink-0" style={{
      width: size, height: size, borderRadius: 999, padding: 3,
      background: "linear-gradient(135deg, rgba(255,255,255,.95), rgba(255,255,255,.12) 45%, rgba(255,255,255,.6))",
      boxShadow: "0 14px 34px rgba(0,0,0,.5), inset 0 1px 0 #fff, inset 0 -8px 16px rgba(0,0,0,.25)",
      backdropFilter: "blur(4px) saturate(180%)",
    }}>
      {cover
        ? <img src={cover.src} alt={person.name} className="w-full h-full object-cover" style={{ borderRadius: 999, objectPosition: cover.pos, filter: cover.base }} />
        : <span className="w-full h-full grid place-items-center font-display text-white" style={{ borderRadius: 999, background: "rgba(255,255,255,.16)", fontSize: size * .4 }}>{person.name.slice(0, 1) || "؟"}</span>}
    </span>
  );
}
function AssignPicker({ visible, selected, onChange }: any) {
  const toggle = (id: string) => onChange(selected.includes(id) ? selected.filter((x: string) => x !== id) : [...selected, id]);
  return (
    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
      {visible.map((ph: Photo) => {
        const sel = selected.includes(ph.id);
        return (
          <button key={ph.id} onClick={() => toggle(ph.id)} aria-pressed={sel} aria-label={ph.title} className="relative overflow-hidden aspect-square"
            style={{ borderRadius: 16, outline: sel ? "3px solid #fff" : "1px solid rgba(255,255,255,.25)", outlineOffset: 2 }}>
            <img src={ph.src} alt={ph.title} className="w-full h-full object-cover" style={{ objectPosition: ph.pos, filter: ph.base }} />
            {sel && <span className="absolute top-1 end-1 glass-soft p-1 text-white" style={{ borderRadius: 999 }}><Check size={12} /></span>}
          </button>
        );
      })}
    </div>
  );
}
function PersonForm({ kind, visible, onSave, onDone, onBack }: any) {
  const [draft, setDraft] = useState<Person>(newPerson(kind));
  const [saving, setSaving] = useState(false);
  const isPet = kind === "pet";
  return (
    <section className="max-w-2xl mx-auto">
      <button onClick={onBack} className="glass-soft px-3.5 py-2 text-sm flex items-center gap-1.5" style={{ borderRadius: 999 }}><ChevronRight size={16} /> الألبومات</button>
      <div className="glass p-5 mt-3 space-y-3">
        <p className="font-display text-3xl flex items-center gap-3">{isPet ? <PawPrint size={28} /> : <Users size={28} />}{isPet ? "حيوان أليف جديد" : "شخص جديد"}</p>
        <p className="text-xs leading-6 opacity-80">تعيين يدوي كامل: لا تجميع وجوه تلقائي في معاينة الويب (يتطلب نموذج Face Embeddings في نسخة Android)، ولا نخمّن أسماء أو هويات. الصورة تُربط كمرجع فقط دون نسخ الملف، ويمكن أن تنتمي لعدة أشخاص. رفع صورة من الجهاز غير متاح هنا — اختر من المكتبة.</p>
        <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder={isPet ? "اسم الحيوان…" : "اسم الشخص…"}
          className="glass-nav w-full px-4 py-3 text-sm outline-none bg-transparent" />
        <div className="grid sm:grid-cols-2 gap-2">
          <label className="glass-nav px-4 py-2 text-sm flex items-center gap-2">
            <span className="text-xs opacity-75 shrink-0">{isPet ? "تاريخ الميلاد (اختياري)" : "تاريخ الميلاد (اختياري)"}</span>
            <input type="date" value={draft.birthdate} onChange={(e) => setDraft({ ...draft, birthdate: e.target.value })} className="bg-transparent flex-1 min-w-0 outline-none py-1" />
          </label>
          <input value={draft.relationship} onChange={(e) => setDraft({ ...draft, relationship: e.target.value })}
            placeholder={isPet ? "النوع / الوصف (يدوي)…" : "العلاقة (يدويًا: أخ، صديق…)…"} className="glass-nav px-4 py-3 text-sm outline-none bg-transparent min-w-0" />
        </div>
        <textarea value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} rows={2} placeholder="ملاحظات…"
          className="glass-soft w-full px-3.5 py-3 text-sm outline-none bg-transparent resize-none" />
        <p className="text-sm font-bold">صورة الغلاف من المكتبة</p>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {visible.map((ph: Photo) => (
            <button key={ph.id} onClick={() => setDraft({ ...draft, coverPhotoId: ph.id })} aria-label={ph.title} className="shrink-0 w-16 h-16 overflow-hidden"
              style={{ borderRadius: 999, outline: draft.coverPhotoId === ph.id ? "3px solid #fff" : "1px solid rgba(255,255,255,.3)", outlineOffset: 2 }}>
              <img src={ph.src} alt={ph.title} className="w-full h-full object-cover" style={{ objectPosition: ph.pos, filter: ph.base }} />
            </button>
          ))}
        </div>
        <p className="text-sm font-bold">تعيين صور ({draft.photoIds.length} مختارة)</p>
        <AssignPicker visible={visible} selected={draft.photoIds} onChange={(ids: string[]) => setDraft({ ...draft, photoIds: ids })} />
        <button disabled={!draft.name.trim() || saving} onClick={async () => { setSaving(true); const id = await onSave({ ...draft, name: draft.name.trim() }); setSaving(false); onDone(id); }}
          className="glass-soft w-full py-3 font-bold text-sm disabled:opacity-40" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>
          {saving ? "جارٍ الحفظ…" : isPet ? "حفظ الحيوان الأليف" : "حفظ الشخص"}
        </button>
      </div>
    </section>
  );
}
function AlbumAssistant({ photos, favs, onOpen, onPlay, onSuggestCover }: any) {
  const [open, setOpen] = useState(false);
  const best = [...photos].sort((a: Photo, b: Photo) => b.quality - a.quality).slice(0, 3);
  const similar = best[0] ? photos.filter((p: Photo) => p.id !== best[0].id && p.tags.includes(best[0].tags[0])).slice(0, 4) : [];
  return (
    <div className="glass p-4 mt-4">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center gap-2 font-bold text-sm text-start">
        <Sparkles size={17} /> Album Assistant — مساعد الألبوم
        <span className="flex-1" /><span className="text-xs opacity-75">{open ? "إخفاء" : "عرض"}</span>
      </button>
      {open && (
        <div className="mt-3 space-y-3 anim-rise">
          <p className="text-sm opacity-90">{photos.length} عنصر · {photos.filter((p: Photo) => p.kind === "video").length} فيديو · {photos.filter((p: Photo) => favs.has(p.id)).length} مفضلة · {photos.reduce((a: number, p: Photo) => a + p.size, 0).toFixed(1)} MB — إحصائيات حقيقية من بيانات المكتبة.</p>
          {best.length > 0 && <>
            <p className="text-sm font-bold">أفضل الصور (بالجودة)</p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {best.map((ph: Photo) => (
                <button key={ph.id} onClick={() => onOpen(ph.id)} className="shrink-0 w-24 text-start">
                  <img src={ph.src} alt={ph.title} className="w-24 h-24 object-cover" style={{ borderRadius: 18, objectPosition: ph.pos, filter: ph.base }} />
                  <span className="block text-[11px] mt-1 truncate">{ph.title} · {ph.quality}٪</span>
                </button>
              ))}
            </div>
          </>}
          {similar.length > 0 && <>
            <p className="text-sm font-bold">صور متشابهة</p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {similar.map((ph: Photo) => (
                <button key={ph.id} onClick={() => onOpen(ph.id)} className="shrink-0 w-16 h-16 overflow-hidden" style={{ borderRadius: 16 }}>
                  <img src={ph.src} alt={ph.title} className="w-full h-full object-cover" style={{ objectPosition: ph.pos, filter: ph.base }} />
                </button>
              ))}
            </div>
          </>}
          <div className="flex flex-wrap gap-2">
            <button onClick={onPlay} className="glass-soft px-4 py-2.5 text-sm flex gap-2 items-center" style={{ borderRadius: 999 }}><Play size={15} /> عرض شرائح / فيلم</button>
            {best[0] && onSuggestCover && (
              <button onClick={() => onSuggestCover(best[0])} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999, background: "rgba(255,255,255,.28)" }}>اعتماد «{best[0].title}» غلافًا مقترحًا</button>
            )}
          </div>
          <p className="text-xs opacity-70">اقتراحات بقواعد محلية على الجودة والوسوم — لا تغيير أو حذف دون تأكيدك.</p>
        </div>
      )}
    </div>
  );
}
function MemoryBook({ title, photos, onClose, onOpen }: any) {
  const [page, setPage] = useState(0);
  const pages: Photo[][] = [];
  for (let i = 0; i < photos.length; i += 2) pages.push(photos.slice(i, i + 2));
  const cur = pages[Math.min(page, Math.max(0, pages.length - 1))] || [];
  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto pt-[max(1rem,var(--safe-area-inset-top))] pb-6 text-white" style={{ background: "rgba(0,0,0,.72)", backdropFilter: "blur(10px) saturate(150%)" }}>
      <div className="min-h-full flex items-center justify-center px-3">
        <div className="glass w-full max-w-2xl p-5 anim-sheet">
          <div className="flex items-center gap-3">
            <BookOpen size={22} />
            <div className="flex-1 min-w-0"><p className="font-display text-2xl truncate">{title}</p><p className="text-xs opacity-75">كتاب ذكريات رقمي · صفحة {pages.length ? page + 1 : 0} / {pages.length} · تصدير PDF والطباعة في نسخة Android</p></div>
            <button aria-label="إغلاق الكتاب" onClick={onClose} className="glass-soft p-2 shrink-0" style={{ borderRadius: 999 }}><X size={17} /></button>
          </div>
          {cur.length === 0 ? <p className="text-sm py-8 text-center opacity-85">لا صور في هذا الكتاب بعد — عيّن صورًا أولًا.</p> : (
            <div className={`grid gap-3 mt-4 ${page % 2 ? "sm:grid-cols-[1.4fr_1fr]" : "sm:grid-cols-2"}`} key={page}>
              {cur.map((ph: Photo, i: number) => (
                <figure key={ph.id} className="anim-rise" style={{ animationDelay: `${i * 0.12}s` }}>
                  <button onClick={() => onOpen(ph.id)} className="block w-full overflow-hidden" style={{ borderRadius: 20 }}>
                    <img src={ph.src} alt={ph.title} className={`w-full object-cover ${i === 0 && page % 2 ? "aspect-[4/5]" : "aspect-[4/3]"}`} style={{ objectPosition: ph.pos, filter: ph.base }} />
                  </button>
                  <figcaption className="mt-2 px-1"><span className="font-display text-lg block truncate">{ph.title}</span><span className="text-xs opacity-75">{ph.date} · {ph.place}</span></figcaption>
                </figure>
              ))}
            </div>
          )}
          <div className="flex items-center justify-between mt-5">
            <button disabled={page <= 0} onClick={() => setPage(page - 1)} className="glass-soft px-4 py-2.5 text-sm disabled:opacity-40" style={{ borderRadius: 999 }}>الصفحة السابقة</button>
            <div className="flex gap-1.5">{pages.map((_, i) => <span key={i} className="h-1.5 rounded-full" style={{ width: i === page ? 20 : 7, background: i === page ? "#fff" : "#fff4" }} />)}</div>
            <button disabled={page >= pages.length - 1} onClick={() => setPage(page + 1)} className="glass-soft px-4 py-2.5 text-sm disabled:opacity-40" style={{ borderRadius: 999 }}>الصفحة التالية</button>
          </div>
        </div>
      </div>
    </div>
  );
}
function SmartFrame({ photos, favs, onClose }: any) {
  const [favOnly, setFavOnly] = useState(false);
  const [speed, setSpeed] = useState(4);
  const [playing, setPlaying] = useState(true);
  const [idx, setIdx] = useState(0);
  const list = favOnly ? photos.filter((p: Photo) => favs.has(p.id)) : photos;
  useEffect(() => {
    if (!playing || list.length < 2) return;
    const tm = setInterval(() => setIdx((i) => (i + 1) % list.length), speed * 1000);
    return () => clearInterval(tm);
  }, [playing, speed, list.length]);
  const photo: Photo = list[idx % Math.max(1, list.length)] || photos[0];
  if (!photo) return null;
  return (
    <div className="fixed inset-0 z-[60] bg-black overflow-y-auto pt-[max(1rem,var(--safe-area-inset-top))] pb-6 text-white">
      <div className="min-h-full flex flex-col px-3 sm:px-6">
        <div className="relative flex-1 overflow-hidden" style={{ borderRadius: 36, border: "2px solid rgba(255,255,255,.65)", boxShadow: "inset 0 2px 10px rgba(255,255,255,.5), inset 0 -24px 50px rgba(0,0,0,.45), 0 30px 80px rgba(0,0,0,.8)" }}>
          <img key={photo.id} src={photo.src} alt={photo.title} className="absolute inset-0 w-full h-full object-cover kenburns anim-fade" style={{ objectPosition: photo.pos, filter: photo.base }} />
          <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,.82), transparent 45%)" }} />
          <span className="absolute top-4 start-4 glass-nav px-3 py-1.5 text-xs text-white">RAWNAQ Smart Frame</span>
          <button aria-label="إغلاق الإطار" onClick={onClose} className="absolute top-4 end-4 glass-soft p-2.5 text-white" style={{ borderRadius: 999 }}><X size={19} /></button>
          <div className="absolute bottom-5 start-5 end-5 flex items-end justify-between gap-3 flex-wrap">
            <div className="min-w-0"><p className="font-display text-3xl truncate" style={{ textShadow: "0 3px 22px #000" }}>{photo.title}</p><p className="text-sm opacity-85">{photo.date} · {photo.place}</p></div>
            <div className="glass-nav flex items-center gap-2 px-3 py-2">
              <button aria-label={playing ? "إيقاف" : "تشغيل"} onClick={() => setPlaying(!playing)} className="glass-soft p-2.5 text-white" style={{ borderRadius: 999 }}>{playing ? <Pause size={18} /> : <Play size={18} />}</button>
              <label className="text-xs flex items-center gap-2">السرعة
                <input type="range" min={2} max={10} value={speed} onChange={(e) => setSpeed(+e.target.value)} className="w-24" />{speed}ث
              </label>
              <button onClick={() => { setFavOnly(!favOnly); setIdx(0); }} className="glass-soft px-3 py-2 text-xs text-white" style={{ borderRadius: 999, background: favOnly ? "rgba(255,255,255,.3)" : undefined }}>{favOnly ? "المفضلة فقط" : "كل الذكريات"}</button>
            </div>
          </div>
        </div>
        <p className="text-center text-xs opacity-70 pt-3">الصور الخاصة والمستبعدة من الذكريات لا تظهر هنا.</p>
      </div>
    </div>
  );
}
function MemoriesX({ photos, allPhotos, favs, people, onOpen, onPlay, onFrame, onToggleExclude }: any) {
  const daily = photos.length ? photos[(new Date().getDate() + new Date().getMonth() * 31) % photos.length] : null;
  const forgotten = photos.filter((p: Photo) => !favs.has(p.id) && toEnDigits(p.date) < "2026/03").sort((a: Photo, b: Photo) => photoTime(a) - photoTime(b));
  const beforeNow = photos.length >= 2 ? [[...photos].sort((a: Photo, b: Photo) => photoTime(a) - photoTime(b))[0], [...photos].sort((a: Photo, b: Photo) => photoTime(b) - photoTime(a))[0]] : [];
  return (
    <section className="space-y-4 mb-6">
      <div className="flex flex-wrap gap-2">
        <button onClick={onFrame} className="glass-soft px-4 py-2.5 text-sm font-bold flex gap-2 items-center" style={{ borderRadius: 999, background: "rgba(255,255,255,.28)" }}><Frame size={16} /> Smart Frame — إطار ذكي</button>
        {forgotten.length > 0 && <button onClick={() => onPlay(forgotten)} className="glass-soft px-4 py-2.5 text-sm flex gap-2 items-center" style={{ borderRadius: 999 }}><Play size={15} /> فيلم الصور المنسية ({forgotten.length})</button>}
      </div>
      {daily && (
        <div className="relative overflow-hidden cursor-pointer" style={{ borderRadius: "calc(var(--radius)*1.1)" }} onClick={() => onOpen(daily.id)}>
          <img src={daily.src} alt={daily.title} className="w-full h-52 sm:h-64 object-cover kenburns" style={{ objectPosition: daily.pos, filter: daily.base }} />
          <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,.88), transparent 58%)" }} />
          <div className="absolute bottom-4 start-4 end-4 text-white">
            <p className="text-xs opacity-85">RAWNAQ Daily · اختيار اليوم من مكتبتك</p>
            <p className="font-display text-3xl" style={{ textShadow: "0 3px 22px #000" }}>{daily.title}</p>
            <p className="text-sm opacity-90">{daily.date} · {daily.place}</p>
          </div>
        </div>
      )}
      {beforeNow.length === 2 && (
        <div>
          <h2 className="font-bold mb-2">Before &amp; Now — قبل والآن</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {beforeNow.map((ph: Photo, i: number) => (
              <button key={ph.id + i} onClick={() => onOpen(ph.id)} className="relative overflow-hidden text-start" style={{ borderRadius: 20 }}>
                <img src={ph.src} alt={ph.title} className="w-full aspect-[4/3] object-cover" style={{ objectPosition: ph.pos, filter: ph.base }} />
                <span className="absolute bottom-2 start-2 glass-nav px-2.5 py-1 text-[11px] text-white">{i === 0 ? "الأقدم" : "الأحدث"} · {ph.date}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      {forgotten.length > 0 && (
        <div>
          <h2 className="font-bold mb-2">الصور المنسية · Lost Memories</h2>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {forgotten.map((ph: Photo) => (
              <button key={ph.id} onClick={() => onOpen(ph.id)} className="shrink-0 w-24 text-start">
                <img src={ph.src} alt={ph.title} className="w-24 h-24 object-cover" style={{ borderRadius: 18, objectPosition: ph.pos, filter: ph.base }} />
                <span className="block text-[11px] mt-1 truncate">{ph.title} · {ph.date}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      {people.length > 0 && (
        <div className="glass p-4">
          <p className="font-bold text-sm mb-2">استبعاد من الذكريات</p>
          <div className="flex flex-wrap gap-2">
            {people.map((pr: Person) => (
              <button key={pr.id} onClick={() => onToggleExclude(pr)} aria-pressed={pr.excludeFromMemories}
                className="glass-soft px-3.5 py-2 text-sm flex items-center gap-2" style={{ borderRadius: 999, background: pr.excludeFromMemories ? "rgba(225,29,72,.35)" : undefined }}>
                {pr.excludeFromMemories ? <EyeOff size={14} /> : <Eye size={14} />}{pr.name}{pr.excludeFromMemories ? " · مستبعد" : ""}
              </button>
            ))}
          </div>
          <p className="text-xs opacity-70 mt-2">صور المستبعدين تختفي من الذكريات والإطار الذكي فورًا ({allPhotos.length - photos.length} صورة مستبعدة حاليًا).</p>
        </div>
      )}
    </section>
  );
}
function Account8({ visible, people, guardian, setGuardian, showToast, onClearClassification, onDeletePersonalData, onTool }: any) {
  const [done, setDone] = useState(0);
  const [running, setRunning] = useState(false);
  const [chargingOnly, setChargingOnly] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const total = visible.length;
  useEffect(() => {
    if (!running || done >= total) { if (done >= total && total > 0) setRunning(false); return; }
    const tm = setInterval(() => setDone((d) => Math.min(total, d + 1)), 320);
    return () => clearInterval(tm);
  }, [running, done, total]);
  const row = (on: boolean, label: string, sub: string, fn: () => void) => (
    <div className="flex items-center gap-3 px-3 py-3">
      <div className="flex-1 min-w-0"><p className="text-sm font-medium">{label}</p><p className="text-xs opacity-70">{sub}</p></div>
      <button role="switch" aria-checked={on} aria-label={label} onClick={fn} className="glass-soft w-14 h-8 shrink-0 relative" style={{ borderRadius: 999, background: on ? "rgba(255,255,255,.34)" : undefined }}>
        <span className="absolute top-1 w-6 h-6 rounded-full transition-all" style={{ insetInlineStart: on ? 26 : 4, background: "radial-gradient(circle at 32% 28%, #fff, rgba(255,255,255,.55) 55%, rgba(255,255,255,.2))", border: "1px solid rgba(255,255,255,.9)", boxShadow: "0 3px 10px rgba(0,0,0,.45)" }} />
      </button>
    </div>
  );
  return (
    <section className="space-y-6 max-w-5xl mx-auto">
      <div data-sec="indexing">
        <h2 className="font-bold mb-2 flex items-center gap-2"><Cpu size={17} /> RAWNAQ Index Engine — فهرسة بيانات وصفية في المعاينة</h2>
        <div className="glass p-4">
          <p className="text-sm">تقدم حقيقي على عناصر المكتبة الظاهرة: <b>{done} / {total}</b>{total ? ` (${Math.round(done / total * 100)}٪)` : ""}</p>
          <div className="h-3 rounded-full mt-3 overflow-hidden" style={{ background: "rgba(255,255,255,.14)", boxShadow: "inset 0 1px 3px rgba(0,0,0,.4)" }}>
            <div className="h-full rounded-full transition-all duration-300" style={{ width: `${total ? done / total * 100 : 0}%`, background: "linear-gradient(to left, var(--accent), rgba(255,255,255,.4))" }} />
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            <button onClick={() => { if (done >= total) setDone(0); setRunning(!running); }} className="glass-soft px-4 py-2.5 text-sm font-bold flex gap-2 items-center" style={{ borderRadius: 999, background: "rgba(255,255,255,.28)" }}>
              {running ? <Pause size={15} /> : <Play size={15} />}{running ? "إيقاف مؤقت" : done > 0 && done < total ? "استكمال الفهرسة" : "بدء الفهرسة"}
            </button>
            <button onClick={() => { setDone(0); setRunning(false); showToast("أُعيد تعيين تقدم الفهرسة"); }} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>إعادة من الصفر</button>
            <button onClick={() => { setChargingOnly(!chargingOnly); showToast(!chargingOnly ? "الفهرسة أثناء الشحن فقط (تفضيل محفوظ في الجلسة)" : "الفهرسة في أي وقت"); }} aria-pressed={chargingOnly}
              className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999, background: chargingOnly ? "rgba(255,255,255,.3)" : undefined }}>أثناء الشحن فقط {chargingOnly ? "مفعّل" : ""}</button>
          </div>
          <p className="text-xs opacity-75 mt-3 leading-6">هذه فهرسة بيانات وصفية (وسوم/أماكن/تواريخ) على عناصر المعاينة فقط. نماذج الوجوه والأشياء وOCR والبحث الدلالي غير مثبتة في الويب — انظر مركز النماذج أعلاه بأحجامها. في Android: WorkManager + LiteRT/ONNX دون إعادة تحليل ما لم يتغير.</p>
        </div>
      </div>
      <div data-sec="guardian facedata aiprivacy">
        <h2 className="font-bold mb-2 flex items-center gap-2"><ShieldCheck size={17} /> RAWNAQ Guardian · Face Privacy</h2>
        <div className="glass p-2">
          {row(false, "تجميع الوجوه التلقائي", "معطّل: لا نموذج Face Embeddings في معاينة الويب — التعيين يدوي فقط ولا تُرفع بيانات وجوه أبدًا", () => showToast("تجميع الوجوه يتطلب نسخة Android بنموذج محلي — غير متاح هنا"))}
          {row(guardian.excludePrivateMemories, "استبعاد الخاص من الذكريات", "صور الأشخاص المقفلين/المخفيين لا تظهر في الذكريات والإطار", () => { setGuardian({ ...guardian, excludePrivateMemories: !guardian.excludePrivateMemories }); showToast("حُدّث إعداد Guardian"); })}
          {row(guardian.excludePrivateSearch, "استبعاد الخاص من البحث", "صور الأشخاص المقفلين/المخفيين لا تظهر في نتائج البحث وSearch X", () => { setGuardian({ ...guardian, excludePrivateSearch: !guardian.excludePrivateSearch }); showToast("حُدّث إعداد Guardian"); })}
          {row(guardian.hideSensitive, "إخفاء المعاينات الحساسة", "تمويه مصغرات الخزنة (مع إعداد الخصوصية أعلاه)", () => { setGuardian({ ...guardian, hideSensitive: !guardian.hideSensitive }); showToast("حُدّث إعداد Guardian"); })}
        </div>
        <div className="glass p-4 mt-3 space-y-3">
          <p className="text-sm">{people.length} شخص/حيوان محفوظ · {people.reduce((a: number, x: Person) => a + x.photoIds.length, 0)} تعيين صورة. حذف التصنيف لا يحذف الصور ولا الأشخاص، وحذف ألبوم شخص لا يحذف صوره الأصلية. لا حماية مطلقة في المعاينة: القفل تنظيمي وليس تشفيرًا.</p>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => onTool("review")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>مراجعة التصنيف</button>
            {!confirmClear
              ? <button onClick={() => setConfirmClear(true)} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999, color: "#fda4af" }}>حذف بيانات التصنيف</button>
              : <><button onClick={async () => { await onClearClassification(); setConfirmClear(false); }} className="px-4 py-2.5 text-sm font-bold text-rose-100" style={{ borderRadius: 999, background: "rgba(225,29,72,.55)" }}>تأكيد حذف التعيينات فقط</button>
                <button onClick={() => setConfirmClear(false)} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>إلغاء</button></>}
            {!confirmWipe
              ? <button onClick={() => setConfirmWipe(true)} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999, color: "#fda4af" }}>حذف البيانات الشخصية</button>
              : <><button onClick={async () => { await onDeletePersonalData(); setConfirmWipe(false); }} className="px-4 py-2.5 text-sm font-bold text-rose-100" style={{ borderRadius: 999, background: "rgba(225,29,72,.55)" }}>تأكيد حذف الأشخاص والمجموعات</button>
                <button onClick={() => setConfirmWipe(false)} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>إلغاء</button></>}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 8.0 Person World ---------- */
function PersonScreen(p: any) {
  const person: Person = p.person;
  const isPet = person.kind === "pet";
  const photos: Photo[] = p.visible.filter((x: Photo) => person.photoIds.includes(x.id));
  const sorted = [...photos].sort((a, b) => photoTime(a) - photoTime(b));
  const cover = PHOTOS.find((x) => x.id === person.coverPhotoId) || sorted[sorted.length - 1] || null;
  const theme = THEMES.find((t) => t.name === person.themeName) || THEMES[0];
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [editing, setEditing] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignSel, setAssignSel] = useState<string[]>(person.photoIds);
  const [coverOpen, setCoverOpen] = useState(false);
  const [splitMode, setSplitMode] = useState(false);
  const [splitSel, setSplitSel] = useState<string[]>([]);
  const [mergeId, setMergeId] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [noteDraft, setNoteDraft] = useState(person.notes);
  const [editDraft, setEditDraft] = useState<Person>(person);
  useEffect(() => { setNoteDraft(person.notes); setEditDraft(person); setAssignSel(person.photoIds); setUnlocked(false); }, [person.id]); // eslint-disable-line
  const save = (patch: Partial<Person>) => p.onSavePerson({ ...person, ...patch });
  let list = photos;
  if (filter === "fav") list = list.filter((x) => p.favs.has(x.id));
  else if (filter === "solo") list = list.filter((x) => personPhotoCount(p.people, x.id) <= 1);
  else if (filter === "shared") list = list.filter((x) => personPhotoCount(p.people, x.id) >= 2);
  else if (filter === "video") list = list.filter((x) => x.kind === "video");
  if (q) list = list.filter((x) => norm(x.title + " " + x.tags.join(" ") + " " + placeOf(x, p.placeOverrides)).includes(norm(q)));
  const months = new Map<string, Photo[]>();
  sorted.forEach((x) => { const k = monthKey(x.date); months.set(k, [...(months.get(k) || []), x]); });
  const others = p.people.filter((x: Person) => x.id !== person.id && x.kind === person.kind);
  const toggleRow = (on: boolean, label: string, fn: () => void) => (
    <button onClick={fn} aria-pressed={on} className="glass-soft px-3.5 py-2 text-sm flex items-center gap-2" style={{ borderRadius: 999, background: on ? "rgba(255,255,255,.3)" : undefined }}>
      {on && <Check size={14} />}{label}
    </button>
  );
  return (
    <section>
      <div className="relative overflow-hidden" style={{ borderRadius: "calc(var(--radius)*1.2)", boxShadow: `0 30px 80px rgba(0,0,0,.6), 0 0 90px ${theme.primary}66` }}>
        {cover
          ? <img src={cover.src} alt={person.name} className={`w-full h-72 sm:h-96 object-cover ${person.skipWelcome ? "" : "hero-expand"}`} style={{ objectPosition: cover.pos, filter: cover.base }} />
          : <div className="w-full h-72 sm:h-96" style={{ background: `radial-gradient(600px 340px at 80% 0%, ${theme.light}, ${theme.primary} 55%, ${theme.bg})` }} />}
        <div className="absolute inset-0" style={{ background: `linear-gradient(to top, rgba(0,0,0,.9), transparent 55%), radial-gradient(460px 220px at 85% 100%, ${theme.light}55, transparent 70%)` }} />
        <button onClick={p.onBack} className="absolute top-3 start-3 glass-soft px-3.5 py-2 text-sm flex items-center gap-1.5 text-white" style={{ borderRadius: 999 }}>
          <ChevronRight size={16} /> الألبومات
        </button>
        <div className="absolute top-3 end-3 flex gap-2">
          <button aria-label="تثبيت" onClick={() => save({ pinned: !person.pinned })} className="glass-soft p-2.5 text-white" style={{ borderRadius: 999, color: person.pinned ? theme.light : "#fff" }}><Pin size={17} /></button>
          <button aria-label="قفل الألبوم" onClick={() => save({ locked: !person.locked })} className="glass-soft p-2.5 text-white" style={{ borderRadius: 999, color: person.locked ? theme.light : "#fff" }}><Lock size={17} /></button>
        </div>
        <div className="absolute bottom-4 start-4 end-4 flex items-end gap-4 text-white flex-wrap">
          <span className={person.skipWelcome ? "" : "anim-rise"}><PersonAvatar person={person} size={92} /></span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-5xl leading-tight truncate" style={{ textShadow: "0 4px 30px #000" }}>{person.name}</p>
            <p className="text-sm opacity-92">
              {isPet ? "حيوان أليف" : "شخص"}{person.relationship ? ` · ${person.relationship}` : ""}{person.birthdate ? ` · 🎂 ${person.birthdate}` : ""}
              {person.pinned ? " · مثبّت" : ""}{person.hiddenPerson ? " · مخفي" : ""}
            </p>
            <p className="text-sm opacity-85 mt-0.5">
              {photos.length} صورة · {photos.filter((x) => x.kind === "video").length} فيديو
              {sorted.length ? ` · أول ظهور ${sorted[0].date} · آخر ظهور ${sorted[sorted.length - 1].date}` : " · لا صور معيّنة بعد"}
            </p>
          </div>
          <div className="flex gap-2 shrink-0 flex-wrap">
            <button onClick={() => p.onPlay(sorted)} className="glass-soft px-4 py-2.5 text-sm font-bold flex items-center gap-2 text-white" style={{ borderRadius: 999 }}><Clapperboard size={16} /> فيلم ذكريات</button>
            <button onClick={() => p.onBook(`كتاب ${person.name}`, sorted.map((x) => x.id))} className="glass-soft px-4 py-2.5 text-sm font-bold flex items-center gap-2 text-white" style={{ borderRadius: 999 }}><BookOpen size={16} /> كتاب صور</button>
          </div>
        </div>
      </div>

      {person.locked && !unlocked ? (
        <div className="glass mt-3 p-8 text-center">
          <Lock size={30} className="mx-auto" style={{ color: theme.light }} />
          <p className="font-bold mt-3">ألبوم {person.name} مقفل تنظيميًا</p>
          <p className="text-xs opacity-75 mt-1">قفل واجهة في المعاينة فقط — ليس تشفيرًا ولا بصمة.</p>
          <button onClick={() => setUnlocked(true)} className="glass-soft mt-4 px-5 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>فتح الألبوم</button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2 mt-3">
            <button onClick={() => { setAssignSel(person.photoIds); setAssignOpen(!assignOpen); }} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: assignOpen ? "rgba(255,255,255,.3)" : undefined }}>تعيين صور ({person.photoIds.length})</button>
            <button onClick={() => setCoverOpen(!coverOpen)} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999, background: coverOpen ? "rgba(255,255,255,.3)" : undefined }}>تغيير الغلاف</button>
            <button onClick={() => { setEditDraft(person); setEditing(!editing); }} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999, background: editing ? "rgba(255,255,255,.3)" : undefined }}>تعديل البيانات والقالب</button>
            <button onClick={() => { setSplitMode(!splitMode); setSplitSel([]); }} className="glass-soft px-4 py-2.5 text-sm flex gap-1.5 items-center" style={{ borderRadius: 999, background: splitMode ? "rgba(255,255,255,.3)" : undefined }}><Scissors size={15} /> فصل صور مصنفة خطأ</button>
            {toggleRow(person.skipWelcome, "تخطي الحركة الترحيبية", () => save({ skipWelcome: !person.skipWelcome }))}
          </div>

          {assignOpen && (
            <div className="glass p-4 mt-3 anim-rise">
              <p className="font-bold text-sm mb-2">اختر صور {person.name} — مرجع فقط، الصورة يمكن أن تنتمي لعدة أشخاص دون نسخ</p>
              <AssignPicker visible={p.visible} selected={assignSel} onChange={setAssignSel} />
              <div className="flex gap-2 mt-3">
                <button onClick={async () => { await save({ photoIds: assignSel }); setAssignOpen(false); }} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>حفظ التعيين ({assignSel.length})</button>
                <button onClick={() => setAssignOpen(false)} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>إلغاء</button>
              </div>
            </div>
          )}
          {coverOpen && (
            <div className="glass p-4 mt-3 anim-rise">
              <p className="font-bold text-sm mb-2">غلاف {person.name} من المكتبة</p>
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                {p.visible.map((ph: Photo) => (
                  <button key={ph.id} onClick={async () => { await save({ coverPhotoId: ph.id }); setCoverOpen(false); }} aria-label={ph.title} className="shrink-0 w-20 h-20 overflow-hidden"
                    style={{ borderRadius: 20, outline: person.coverPhotoId === ph.id ? "3px solid #fff" : "1px solid rgba(255,255,255,.3)", outlineOffset: 2 }}>
                    <img src={ph.src} alt={ph.title} className="w-full h-full object-cover" style={{ objectPosition: ph.pos, filter: ph.base }} />
                  </button>
                ))}
              </div>
            </div>
          )}
          {editing && (
            <div className="glass p-4 mt-3 space-y-3 anim-rise">
              <div className="grid sm:grid-cols-3 gap-2">
                <input value={editDraft.name} onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })} placeholder="الاسم…" className="glass-nav px-4 py-3 text-sm outline-none bg-transparent min-w-0" />
                <input value={editDraft.relationship} onChange={(e) => setEditDraft({ ...editDraft, relationship: e.target.value })} placeholder={isPet ? "النوع / الوصف…" : "العلاقة يدويًا…"} className="glass-nav px-4 py-3 text-sm outline-none bg-transparent min-w-0" />
                <label className="glass-nav px-4 py-2 text-sm flex items-center gap-2">
                  <span className="text-xs opacity-75 shrink-0">الميلاد</span>
                  <input type="date" value={editDraft.birthdate} onChange={(e) => setEditDraft({ ...editDraft, birthdate: e.target.value })} className="bg-transparent flex-1 min-w-0 outline-none py-1" />
                </label>
              </div>
              <p className="text-sm font-bold">قالب {person.name} الخاص (يلوّن صفحته)</p>
              <div className="flex gap-2 flex-wrap">
                {["Sapphire", ...NEW_THEMES_8].map((name) => {
                  const th = THEMES.find((t) => t.name === name)!;
                  return (
                    <button key={name} onClick={() => setEditDraft({ ...editDraft, themeName: name })} aria-label={name} title={name} className="w-11 h-11 rounded-full"
                      style={{ background: `radial-gradient(circle at 32% 28%, ${th.light}, ${th.primary} 60%, ${th.bg})`, outline: editDraft.themeName === name ? "3px solid #fff" : "1px solid rgba(255,255,255,.4)", outlineOffset: 2 }} />
                  );
                })}
                <span className="text-xs opacity-80 self-center" dir="ltr">{editDraft.themeName}</span>
              </div>
              <p className="text-sm font-bold">تصميم {person.name} المستقل 9.0</p>
              <div className="grid sm:grid-cols-3 gap-2">
                <label className="glass-nav px-3 py-2 text-xs flex items-center gap-2">الخامة
                  <select value={editDraft.glassName || "Pure Liquid Glass"} onChange={(e) => setEditDraft({ ...editDraft, glassName: e.target.value })} className="bg-transparent flex-1 min-w-0 outline-none text-sm" aria-label="خامة زجاج الشخص">
                    {MATERIALS.map((m) => <option key={m.name} value={m.name}>{m.ar}</option>)}
                  </select>
                </label>
                <label className="glass-nav px-3 py-2 text-xs flex items-center gap-2">التخطيط
                  <select value={editDraft.layoutName || "Luxury"} onChange={(e) => setEditDraft({ ...editDraft, layoutName: e.target.value })} className="bg-transparent flex-1 min-w-0 outline-none text-sm" aria-label="تخطيط الشخص">
                    {LAYOUT_ENGINES.map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                </label>
                <button onClick={() => setEditDraft({ ...editDraft, skipWelcome: !editDraft.skipWelcome })} aria-pressed={!editDraft.skipWelcome}
                  className="glass-soft px-3.5 py-2.5 text-sm" style={{ borderRadius: 999, background: !editDraft.skipWelcome ? "rgba(255,255,255,.3)" : undefined }}>
                  شاشة ترحيبية {editDraft.skipWelcome ? "معطّلة" : "مفعّلة"}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {toggleRow(editDraft.pinned, "تثبيت", () => setEditDraft({ ...editDraft, pinned: !editDraft.pinned }))}
                {toggleRow(editDraft.hiddenPerson, "إخفاء", () => setEditDraft({ ...editDraft, hiddenPerson: !editDraft.hiddenPerson }))}
                {toggleRow(editDraft.locked, "قفل الألبوم", () => setEditDraft({ ...editDraft, locked: !editDraft.locked }))}
                {toggleRow(editDraft.excludeFromMemories, "استبعاد من الذكريات", () => setEditDraft({ ...editDraft, excludeFromMemories: !editDraft.excludeFromMemories }))}
              </div>
              <button disabled={!editDraft.name.trim()} onClick={async () => { await p.onSavePerson({ ...editDraft, name: editDraft.name.trim() }); setEditing(false); }}
                className="glass-soft px-4 py-2.5 text-sm font-bold disabled:opacity-40" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>حفظ البيانات</button>
            </div>
          )}

          <div className="glass-nav flex items-center gap-1 p-1.5 mt-3 overflow-x-auto no-scrollbar">
            {[["all", "الكل"], ["fav", "المفضلة"], ["solo", isPet ? "صور منفردة" : "صور شخصية"], ["shared", "صور مشتركة"], ["video", "فيديوهات"]].map(([id, label]) => (
              <button key={id} onClick={() => setFilter(id)} className="shrink-0 px-4 py-2 text-sm" style={{ borderRadius: 999, fontWeight: filter === id ? 700 : 400, background: filter === id ? "rgba(255,255,255,.3)" : "transparent" }}>{label}</button>
            ))}
          </div>
          <div className="glass-nav flex items-center gap-2 px-4 py-0.5 mt-2.5">
            <Search size={17} className="shrink-0 opacity-90" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`بحث داخل ألبوم ${person.name}…`} className="bg-transparent flex-1 py-3 outline-none text-sm min-w-0" />
            {q && <button aria-label="مسح" onClick={() => setQ("")}><X size={16} /></button>}
          </div>

          <div className="mt-3">
            {photos.length === 0 ? (
              <div className="glass p-8 text-center">
                <p className="font-bold">لا صور معيّنة لـ{person.name} بعد</p>
                <p className="text-xs opacity-75 mt-1">عيّن صورًا يدويًا من الزر أعلاه — التجميع التلقائي بالوجوه في نسخة Android.</p>
              </div>
            ) : list.length === 0 ? (
              <p className="glass-soft px-4 py-3 text-sm">لا صور مطابقة لهذا الفلتر/البحث.</p>
            ) : splitMode ? (
              <>
                <p className="text-sm mb-2">اختر الصور المصنفة خطأ لفصلها عن {person.name} (تبقى في المكتبة):</p>
                <AssignPicker visible={list} selected={splitSel} onChange={setSplitSel} />
                <button disabled={!splitSel.length} onClick={async () => { await save({ photoIds: person.photoIds.filter((id) => !splitSel.includes(id)) }); setSplitSel([]); setSplitMode(false); }}
                  className="glass-soft mt-3 px-4 py-2.5 text-sm font-bold disabled:opacity-40" style={{ borderRadius: 999, background: "rgba(225,29,72,.4)" }}>
                  فصل {splitSel.length} صورة عن {person.name}
                </button>
              </>
            ) : (
              <PhotoGrid list={list} favs={p.favs} viewMode="classic" cols={3} featured={false} onOpen={p.onOpen} onMenu={p.onMenu} onFav={p.onFav} />
            )}
          </div>

          {sorted.length >= 2 && (
            <div className="mt-6">
              <h2 className="font-bold mb-2">Before &amp; Now</h2>
              <div className="grid grid-cols-2 gap-2.5">
                {[sorted[0], sorted[sorted.length - 1]].map((ph, i) => (
                  <button key={ph.id + i} onClick={() => p.onOpen(ph.id)} className="relative overflow-hidden text-start" style={{ borderRadius: 20 }}>
                    <img src={ph.src} alt={ph.title} className="w-full aspect-[4/3] object-cover" style={{ objectPosition: ph.pos, filter: ph.base }} />
                    <span className="absolute bottom-2 start-2 glass-nav px-2.5 py-1 text-[11px] text-white">{i === 0 ? "أول ظهور" : "آخر ظهور"} · {ph.date}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {months.size > 0 && (
            <div className="mt-6">
              <h2 className="font-bold mb-2 flex items-center gap-2"><History size={17} /> الخط الزمني حسب الشهر والسنة</h2>
              <div className="space-y-2">
                {[...months.entries()].map(([k, items]) => (
                  <div key={k} className="glass-soft px-3.5 py-2.5 flex items-center gap-3">
                    <span className="font-bold text-sm shrink-0" dir="ltr">{k}</span>
                    <span className="flex gap-1.5 overflow-x-auto no-scrollbar flex-1">
                      {items.map((ph) => (
                        <button key={ph.id} onClick={() => p.onOpen(ph.id)} className="shrink-0 w-12 h-12 overflow-hidden" style={{ borderRadius: 12 }}>
                          <img src={ph.src} alt={ph.title} className="w-full h-full object-cover" style={{ objectPosition: ph.pos, filter: ph.base }} />
                        </button>
                      ))}
                    </span>
                    <span className="text-xs opacity-75 shrink-0">{items.length}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <AlbumAssistant photos={photos} favs={p.favs} onOpen={p.onOpen} onPlay={() => p.onPlay(sorted)}
            onSuggestCover={(ph: Photo) => save({ coverPhotoId: ph.id })} />

          <div className="glass p-4 mt-4">
            <p className="font-bold text-sm mb-2">ملاحظات {person.name}</p>
            <textarea value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} rows={2} placeholder="اكتب ذكرى أو تفصيلًا…"
              className="glass-soft w-full px-3.5 py-3 text-sm outline-none bg-transparent resize-none" />
            <button onClick={() => save({ notes: noteDraft })} className="glass-soft mt-2 px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.28)" }}>حفظ الملاحظة</button>
          </div>

          {others.length > 0 && (
            <div className="glass p-4 mt-4">
              <p className="font-bold text-sm mb-2 flex items-center gap-2"><GitMerge size={16} /> دمج ألبوم آخر في {person.name}</p>
              <div className="flex flex-wrap gap-2 items-center">
                <select value={mergeId} onChange={(e) => setMergeId(e.target.value)} aria-label="اختر ألبوم الدمج" className="glass-nav px-4 py-2.5 text-sm outline-none bg-transparent min-w-44">
                  <option value="">اختر…</option>
                  {others.map((o: Person) => <option key={o.id} value={o.id}>{o.name} ({o.photoIds.length})</option>)}
                </select>
                <button disabled={!mergeId} onClick={async () => {
                  const other = others.find((o: Person) => o.id === mergeId);
                  if (!other) return;
                  await save({ photoIds: [...new Set([...person.photoIds, ...other.photoIds])] });
                  await p.onDeletePerson(other.id);
                  setMergeId("");
                }} className="glass-soft px-4 py-2.5 text-sm font-bold disabled:opacity-40" style={{ borderRadius: 999, background: "rgba(255,255,255,.28)" }}>دمج ونقل التعيينات</button>
              </div>
              <p className="text-xs opacity-70 mt-2">الدمج ينقل تعيينات الصور فقط ويحذف الألبوم الآخر — الصور نفسها لا تُنسخ ولا تُحذف.</p>
            </div>
          )}

          <div className="mt-4">
            {!confirmDelete ? (
              <button onClick={() => setConfirmDelete(true)} className="px-4 py-2.5 text-sm flex items-center gap-2 text-rose-200" style={{ borderRadius: 999, background: "rgba(225,29,72,.22)", border: "1px solid rgba(253,164,175,.45)" }}>
                <Trash2 size={15} /> حذف ألبوم {person.name}
              </button>
            ) : (
              <div className="glass p-4">
                <p className="text-sm">حذف ألبوم «{person.name}» وبياناته؟ الصور الأصلية تبقى في المكتبة دون أي حذف.</p>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => p.onDeletePerson(person.id)} className="px-4 py-2.5 font-bold text-sm text-rose-100" style={{ borderRadius: 999, background: "rgba(225,29,72,.6)" }}>نعم، احذف الألبوم</button>
                  <button onClick={() => setConfirmDelete(false)} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>إلغاء</button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}

/* ---------- 8.0 tools: Together / Review / Inbox / Stacks / AI Collections / Search X ---------- */
function ToolShell({ title, sub, onBack, children }: any) {
  return (
    <section>
      <button onClick={onBack} className="glass-soft px-3.5 py-2 text-sm flex items-center gap-1.5" style={{ borderRadius: 999 }}><ChevronRight size={16} /> الألبومات</button>
      <h2 className="font-display text-3xl mt-3">{title}</h2>
      {sub && <p className="text-sm opacity-80 mt-1 leading-6">{sub}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}
function ToolScreen(p: any) {
  const persons: Person[] = p.people.filter((x: Person) => x.kind === "person");
  const [sel, setSel] = useState<string[]>([]);
  const [sharedName, setSharedName] = useState("");
  const [reviewIdx, setReviewIdx] = useState(0);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);
  const [openStack, setOpenStack] = useState("");
  const [desc, setDesc] = useState("");
  const [aiName, setAiName] = useState("");
  const [autoUpdate, setAutoUpdate] = useState(true);
  const [query, setQuery] = useState("");
  if (p.tool === "add-person" || p.tool === "add-pet")
    return <PersonForm kind={p.tool === "add-pet" ? "pet" : "person"} visible={p.visible} onSave={p.onSavePerson} onDone={p.onOpenPerson} onBack={p.onBack} />;

  if (p.tool === "together") {
    const chosen = persons.filter((x) => sel.includes(x.id));
    const shared = chosen.length >= 2 ? p.visible.filter((ph: Photo) => chosen.every((pr) => pr.photoIds.includes(ph.id))) : [];
    return (
      <ToolShell title="People Together" sub="اختر شخصين أو أكثر لعرض الصور التي تجمعهم فعليًا حسب التعيينات — دون نسخ أي صورة." onBack={p.onBack}>
        {persons.length < 2 ? (
          <div className="glass p-8 text-center">
            <p className="font-bold">تحتاج شخصين على الأقل</p>
            <p className="text-xs opacity-75 mt-1">أضف أشخاصًا وعيّن لهم صورًا أولًا.</p>
            <button onClick={() => p.onTool("add-person")} className="glass-soft mt-4 px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>إضافة شخص</button>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {persons.map((pr) => {
                const on = sel.includes(pr.id);
                return (
                  <button key={pr.id} onClick={() => setSel(on ? sel.filter((x) => x !== pr.id) : [...sel, pr.id])} aria-pressed={on}
                    className="glass-soft ps-1.5 pe-4 py-1.5 flex items-center gap-2.5 text-sm" style={{ borderRadius: 999, background: on ? "rgba(255,255,255,.32)" : undefined, outline: on ? "2px solid #fff" : "none", outlineOffset: 2 }}>
                    <PersonAvatar person={pr} size={38} />{pr.name}{on && <Check size={15} />}
                  </button>
                );
              })}
            </div>
            {chosen.length >= 2 && (
              <div className="mt-4 anim-rise">
                <p className="font-bold">{shared.length} صورة تجمع {chosen.map((x) => x.name).join(" و")}</p>
                {shared.length === 0
                  ? <p className="glass-soft px-4 py-3 text-sm mt-2">لا صور مشتركة بينهم بعد — عيّن الصورة نفسها لكل منهم.</p>
                  : <div className="mt-3"><PhotoGrid list={shared} favs={p.favs} viewMode="classic" cols={3} featured={false} onOpen={p.onOpen} onMenu={p.onMenu} onFav={p.onFav} /></div>}
                <div className="flex flex-wrap gap-2 mt-4">
                  <input value={sharedName} onChange={(e) => setSharedName(e.target.value)} placeholder={`اسم الألبوم المشترك (افتراضي: ${chosen.map((x) => x.name).join(" + ")})`}
                    className="glass-nav flex-1 min-w-52 px-4 py-2.5 text-sm outline-none bg-transparent" />
                  <button onClick={() => p.onCreateShared(sharedName.trim() || chosen.map((x) => x.name).join(" + "), sel)} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>إنشاء ألبوم مشترك افتراضي</button>
                  <button disabled={!shared.length} onClick={() => p.onPlay(shared)} className="glass-soft px-4 py-2.5 text-sm flex gap-2 items-center disabled:opacity-40" style={{ borderRadius: 999 }}><Play size={15} /> فيلم مشترك</button>
                  <button disabled={!shared.length} onClick={() => p.onBook(`ذكريات ${chosen.map((x) => x.name).join(" و")}`, shared.map((x: Photo) => x.id))} className="glass-soft px-4 py-2.5 text-sm flex gap-2 items-center disabled:opacity-40" style={{ borderRadius: 999 }}><BookOpen size={15} /> كتاب مشترك</button>
                </div>
              </div>
            )}
          </>
        )}
      </ToolShell>
    );
  }

  if (p.tool === "review") {
    const queue = p.visible.filter((ph: Photo) => personPhotoCount(p.people, ph.id) === 0 && !skipped.includes(ph.id));
    const cur: Photo | undefined = queue[Math.min(reviewIdx, Math.max(0, queue.length - 1))];
    return (
      <ToolShell title="People Review" sub="مراجعة الصور غير المعيّنة لأي شخص: عيّنها أو تخطَّها. التصحيحات تُحفظ فورًا، ولا دمج تلقائي عند انخفاض الثقة لأن لا نموذج وجوه في الويب." onBack={p.onBack}>
        {persons.length === 0 ? (
          <div className="glass p-8 text-center"><p className="font-bold">لا أشخاص بعد</p>
            <button onClick={() => p.onTool("add-person")} className="glass-soft mt-4 px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>إضافة شخص</button></div>
        ) : !cur ? (
          <p className="glass p-6 text-center font-bold">اكتملت المراجعة — كل الصور معيّنة أو متخطاة ({skipped.length} متخطاة).</p>
        ) : (
          <div className="glass overflow-hidden anim-rise" key={cur.id}>
            <img src={cur.src} alt={cur.title} className="w-full aspect-[16/10] object-cover" style={{ objectPosition: cur.pos, filter: cur.base }} />
            <div className="p-4">
              <p className="font-bold">{cur.title}</p>
              <p className="text-xs opacity-75">{cur.date} · {placeOf(cur, p.placeOverrides)} · متبقٍ في القائمة {queue.length}</p>
              <p className="text-sm font-bold mt-3 mb-2">من يظهر في هذه الصورة؟</p>
              <div className="flex flex-wrap gap-2">
                {persons.map((pr) => (
                  <button key={pr.id} onClick={async () => { await p.onAssign(pr.id, cur.id); }} className="glass-soft ps-1.5 pe-4 py-1.5 flex items-center gap-2.5 text-sm" style={{ borderRadius: 999 }}>
                    <PersonAvatar person={pr} size={36} />{pr.name}
                  </button>
                ))}
                <button onClick={() => setSkipped([...skipped, cur.id])} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>تخطي — غير مؤكدة</button>
              </div>
            </div>
          </div>
        )}
        <div className="glass p-4 mt-4">
          <p className="font-bold text-sm flex items-center gap-2"><ShieldCheck size={16} /> Face Privacy</p>
          <ul className="text-sm leading-7 opacity-90 list-disc ps-5 mt-2">
            <li>تجميع الوجوه اختياري ومعطّل هنا: لا نموذج بصمات وجوه في معاينة الويب.</li>
            <li>لا تُرفع بيانات وجوه إلى خوادم خارجية، ولا تُستخدم الصور لتدريب نماذج.</li>
            <li>حذف بيانات التصنيف يمسح التعيينات فقط ولا يحذف الصور الأصلية.</li>
            <li>لا محاولة لتحديد هوية أشخاص مجهولين من الإنترنت.</li>
          </ul>
          {!confirmClear
            ? <button onClick={() => setConfirmClear(true)} className="glass-soft mt-3 px-4 py-2.5 text-sm" style={{ borderRadius: 999, color: "#fda4af" }}>حذف بيانات التصنيف</button>
            : <div className="flex gap-2 mt-3 flex-wrap">
                <button onClick={async () => { await p.onClearClassification(); setConfirmClear(false); }} className="px-4 py-2.5 text-sm font-bold text-rose-100" style={{ borderRadius: 999, background: "rgba(225,29,72,.55)" }}>تأكيد حذف التعيينات فقط</button>
                <button onClick={() => setConfirmClear(false)} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>إلغاء</button>
              </div>}
        </div>
      </ToolShell>
    );
  }

  if (p.tool === "inbox") {
    const newest = [...p.visible].sort((a: Photo, b: Photo) => photoTime(b) - photoTime(a)).slice(0, 8);
    return (
      <ToolShell title="Smart Inbox" sub="أحدث الصور مع تصنيف مقترح من وسومها وتعيين سريع للأشخاص. الاقتراحات قواعد محلية — لا تحليل محتوى بنموذج في الويب." onBack={p.onBack}>
        <div className="space-y-2.5">
          {newest.map((ph: Photo) => {
            const cat = OBJECT_CATS.find((c) => objectMatch(c, ph));
            const assigned = p.people.filter((pr: Person) => pr.photoIds.includes(ph.id));
            return (
              <div key={ph.id} className="glass-soft px-3 py-2.5 flex items-center gap-3 flex-wrap">
                <button onClick={() => p.onOpen(ph.id)} className="shrink-0"><img src={ph.src} alt={ph.title} className="w-16 h-16 object-cover" style={{ borderRadius: 16, objectPosition: ph.pos, filter: ph.base }} /></button>
                <div className="flex-1 min-w-40">
                  <p className="text-sm font-bold truncate">{ph.title}</p>
                  <p className="text-xs opacity-75">{ph.date} · مقترح: {cat ? cat.name : ph.album}{assigned.length ? ` · معيّنة لـ ${assigned.map((x: Person) => x.name).join("، ")}` : " · تحتاج مراجعة"}</p>
                </div>
                <div className="flex gap-1.5 flex-wrap">
                  {cat && <button onClick={() => p.onOpenAlbum("object:" + cat.name, cat.name)} className="glass-soft px-3 py-2 text-xs" style={{ borderRadius: 999 }}>فتح {cat.name}</button>}
                  {persons.slice(0, 4).map((pr) => (
                    <button key={pr.id} disabled={pr.photoIds.includes(ph.id)} onClick={() => p.onAssign(pr.id, ph.id)}
                      className="glass-soft px-3 py-2 text-xs disabled:opacity-40" style={{ borderRadius: 999 }}>{pr.photoIds.includes(ph.id) ? `✓ ${pr.name}` : `+ ${pr.name}`}</button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </ToolShell>
    );
  }

  if (p.tool === "stacks") {
    const stacks = stacksOf(p.visible, p.placeOverrides);
    return (
      <ToolShell title="Smart Stack" sub="صور متشابهة (المكان والوسم نفسه) في بطاقة واحدة. اختر الصورة الرئيسية — لا حذف تلقائي لبقية الصور أبدًا." onBack={p.onBack}>
        {stacks.length === 0 ? <p className="glass-soft px-4 py-3 text-sm">لا مجموعات متشابهة في المكتبة الحالية.</p> : (
          <div className="space-y-3">
            {stacks.map(({ key, list }) => {
              const main = list.find((x: Photo) => x.id === p.stackMain[key]) || [...list].sort((a: Photo, b: Photo) => b.quality - a.quality)[0];
              const open = openStack === key;
              return (
                <div key={key} className="glass p-3.5">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="relative shrink-0 w-20 h-20">
                      <img src={main.src} alt={main.title} className="absolute inset-0 w-full h-full object-cover" style={{ borderRadius: 18, objectPosition: main.pos, filter: main.base, transform: "rotate(-4deg)" }} />
                      <img src={main.src} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ borderRadius: 18, objectPosition: main.pos, filter: main.base, transform: "rotate(3deg) translate(4px,2px)", opacity: .85 }} />
                      <span className="absolute -top-2 -end-2 glass-nav px-2 py-0.5 text-[11px] text-white font-bold">{list.length}</span>
                    </span>
                    <div className="flex-1 min-w-40">
                      <p className="font-bold text-sm">{key}</p>
                      <p className="text-xs opacity-75">الرئيسية: {main.title} · جودة {main.quality}٪</p>
                    </div>
                    <button onClick={() => setOpenStack(open ? "" : key)} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: open ? "rgba(255,255,255,.3)" : undefined }}>{open ? "إغلاق المجموعة" : "فتح المجموعة"}</button>
                  </div>
                  {open && (
                    <div className="mt-3 anim-rise">
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                        {list.map((ph: Photo) => (
                          <div key={ph.id} className="relative overflow-hidden aspect-square" style={{ borderRadius: 16, outline: main.id === ph.id ? "3px solid #fff" : "none", outlineOffset: 2 }}>
                            <button onClick={() => p.onOpen(ph.id)} className="block w-full h-full" aria-label={ph.title}>
                              <img src={ph.src} alt={ph.title} className="w-full h-full object-cover" style={{ objectPosition: ph.pos, filter: ph.base }} />
                            </button>
                            <button onClick={() => { p.setStackMain({ ...p.stackMain, [key]: ph.id }); p.showToast(`أصبحت «${ph.title}» الصورة الرئيسية`); }}
                              className="absolute bottom-1.5 start-1.5 glass-soft px-2.5 py-1 text-[11px] text-white" style={{ borderRadius: 999 }}>
                              {main.id === ph.id ? "الرئيسية ✓" : "اجعلها الرئيسية"}
                            </button>
                          </div>
                        ))}
                      </div>
                      <p className="text-xs opacity-70 mt-2">للمقارنة الدقيقة افتح أي صورة، أو قارن صورتين في RAWNAQ Mirror بالاستديو.</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </ToolShell>
    );
  }

  if (p.tool === "aicollections") {
    const parsed = parseSearchX(desc, p.visible, p.people, p.favs, p.placeOverrides);
    return (
      <ToolShell title="AI Collections" sub="صف المجموعة نصيًا، عاين النتائج، ثم أنشئها. التحليل قواعد عربية محلية على الوسوم والتعيينات — ليست نموذج ذكاء اصطناعي." onBack={p.onBack}>
        <div className="glass p-4 space-y-3">
          <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="مثال: اجمع صور البحر والغروب / الصور السينمائية / صور الليل المعدلة…"
            className="glass-nav w-full px-4 py-3 text-sm outline-none bg-transparent" />
          <div className="flex flex-wrap gap-1.5">
            {["صور البحر والغروب", "الصور السينمائية", "صور الليل", "فيديوهات السفر", "صور مع بعض"].map((ex) => (
              <button key={ex} onClick={() => setDesc(ex)} className="glass-soft px-3 py-1.5 text-xs" style={{ borderRadius: 999 }}>{ex}</button>
            ))}
          </div>
          {desc.trim() && (
            <>
              <div className="flex flex-wrap gap-1.5">
                {parsed.chips.map((c) => <span key={c} className="glass-soft px-3 py-1.5 text-xs" style={{ borderRadius: 999, background: "rgba(255,255,255,.28)" }}>{c}</span>)}
                <span className="text-xs opacity-80 self-center">معاينة: {parsed.results.length} صورة</span>
              </div>
              {parsed.results.length > 0 && (
                <div className="flex gap-2 overflow-x-auto no-scrollbar">
                  {parsed.results.map((ph: Photo) => (
                    <button key={ph.id} onClick={() => p.onOpen(ph.id)} className="shrink-0 w-20 h-20 overflow-hidden" style={{ borderRadius: 16 }}>
                      <img src={ph.src} alt={ph.title} className="w-full h-full object-cover" style={{ objectPosition: ph.pos, filter: ph.base }} />
                    </button>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap gap-2 items-center">
                <input value={aiName} onChange={(e) => setAiName(e.target.value)} placeholder="اسم المجموعة…" className="glass-nav flex-1 min-w-44 px-4 py-2.5 text-sm outline-none bg-transparent" />
                <button onClick={() => setAutoUpdate(!autoUpdate)} aria-pressed={autoUpdate} className="glass-soft px-3.5 py-2.5 text-sm" style={{ borderRadius: 999, background: autoUpdate ? "rgba(255,255,255,.3)" : undefined }}>
                  تحديث تلقائي {autoUpdate ? "مفعّل" : "معطّل"}
                </button>
                <button disabled={!parsed.results.length} onClick={() => p.onCreateAICollection(aiName.trim() || desc.trim(), parsed.results.map((x: Photo) => x.id), autoUpdate, desc.trim())}
                  className="glass-soft px-4 py-2.5 text-sm font-bold disabled:opacity-40" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>إنشاء المجموعة</button>
              </div>
            </>
          )}
        </div>
      </ToolShell>
    );
  }

  /* Search X */
  const parsed = parseSearchX(query, p.visible, p.people, p.favs, p.placeOverrides);
  const results = p.guardian.excludePrivateSearch
    ? parsed.results.filter((ph: Photo) => !p.people.some((pr: Person) => (pr.locked || pr.hiddenPerson) && pr.photoIds.includes(ph.id)))
    : parsed.results;
  return (
    <ToolShell title="Search X" sub="بحث عربي بقواعد محلية: أشخاص، أماكن، أشياء، ألوان، تواريخ، مصادر، فيديو، مفضلة، معدلة، «مع بعض». لا فهرسة دلالية ولا OCR في الويب." onBack={p.onBack}>
      <div className="glass-nav flex items-center gap-2 px-4 py-0.5">
        <Search size={18} className="shrink-0 opacity-90" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="طلع لي صور البحر بالغروب…" className="bg-transparent flex-1 py-3.5 outline-none text-sm min-w-0" />
        {query && <button aria-label="مسح" onClick={() => setQuery("")}><X size={17} /></button>}
      </div>
      <div className="flex flex-wrap gap-1.5 mt-3">
        {["ورني صور الليل", "طلع لي فيديوهات السفر", "صور شخصين مع بعض", "أبي الصور اللي صورتها في رمضان", "صور واتساب المعدلة", "السيارة السوداء بالليل", "فواتير 500 ريال", "صور يوليو 2026"].map((ex) => (
          <button key={ex} onClick={() => setQuery(ex)} className="glass-soft px-3 py-1.5 text-xs" style={{ borderRadius: 999 }}>{ex}</button>
        ))}
      </div>
      {query.trim() && (
        <div className="mt-4 anim-rise">
          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="text-xs opacity-75">فُهم كـ:</span>
            {parsed.chips.length ? parsed.chips.map((c) => <span key={c} className="glass-soft px-3 py-1.5 text-xs font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.28)" }}>{c}</span>) : <span className="text-xs">بحث نصي</span>}
            <span className="text-xs opacity-80">· {results.length} نتيجة</span>
          </div>
          {results.length === 0
            ? <p className="glass-soft px-4 py-3 text-sm mt-3">لا نتائج — جرّب وسمًا أو مكانًا أو اسم شخص معيّن.</p>
            : <div className="mt-3"><PhotoGrid list={results} favs={p.favs} viewMode="classic" cols={3} featured={false} onOpen={p.onOpen} onMenu={p.onMenu} onFav={p.onFav} /></div>}
        </div>
      )}
    </ToolShell>
  );
}

/* ---------- 8.0 Albums page (reordered sections) ---------- */
function AlbumsTab(p: any) {
  const [peopleSort, setPeopleSort] = useState("pinned");
  const [renaming, setRenaming] = useState("");
  const [renameDraft, setRenameDraft] = useState("");
  const [catName, setCatName] = useState("");
  const [catKeyword, setCatKeyword] = useState("");
  const persons: Person[] = p.people.filter((x: Person) => x.kind === "person");
  const pets: Person[] = p.people.filter((x: Person) => x.kind === "pet");
  const personTimes = (pr: Person) => { const ts = p.visible.filter((x: Photo) => pr.photoIds.includes(x.id)).map(photoTime); return ts.length ? [Math.min(...ts), Math.max(...ts)] : [0, 0]; };
  const sortPeople = (list: Person[]) => [...list].sort((a, b) =>
    peopleSort === "name" ? a.name.localeCompare(b.name, "ar")
    : peopleSort === "count" ? b.photoIds.length - a.photoIds.length
    : peopleSort === "last" ? personTimes(b)[1] - personTimes(a)[1]
    : peopleSort === "first" ? personTimes(a)[0] - personTimes(b)[0]
    : Number(b.pinned) - Number(a.pinned) || a.name.localeCompare(b.name, "ar"));
  const section = (id: string, title: string, children: any) => {
    const hiddenSec = p.hiddenSections.includes(id);
    return (
      <div key={id}>
        <div className="flex items-center gap-2 mb-2 px-1">
          <h2 className="font-bold flex-1">{title}</h2>
          <button aria-label={hiddenSec ? `إظهار ${title}` : `إخفاء ${title}`} onClick={() => p.setHiddenSections(hiddenSec ? p.hiddenSections.filter((x: string) => x !== id) : [...p.hiddenSections, id])}
            className="glass-soft p-2" style={{ borderRadius: 999 }}>{hiddenSec ? <EyeOff size={15} /> : <Eye size={15} />}</button>
        </div>
        {!hiddenSec && children}
      </div>
    );
  };
  const albumCard = (key: string, name: string, tint: string, Icon?: any, titleOverride = "") => {
    const list = p.albumPhotos(key);
    const cover: Photo | undefined = list[0];
    return (
      <button key={key + name} onClick={() => p.onOpenAlbum(key, titleOverride || name)} className="relative overflow-hidden text-start group" style={{ borderRadius: "calc(var(--radius)*1.05)" }}>
        {cover
          ? <img src={cover.src} alt={name} className="w-full h-36 sm:h-44 object-cover group-hover:scale-110 transition duration-700" style={{ objectPosition: cover.pos, filter: cover.base }} />
          : <span className="block w-full h-36 sm:h-44" style={{ background: `linear-gradient(150deg, ${tint}55, rgba(255,255,255,.06) 60%, rgba(0,0,0,.35))` }} />}
        <span className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,.82), transparent 58%)" }} />
        {Icon && <span className="absolute top-2.5 start-2.5 glass-soft p-2" style={{ borderRadius: 999, color: tint }}><Icon size={16} /></span>}
        <span className="absolute bottom-3 start-3.5 end-3 text-white">
          <span className="block font-bold truncate">{name}</span>
          <span className="block text-xs opacity-85">{list.length} صورة</span>
        </span>
      </button>
    );
  };
  const personBtn = (pr: Person) => (
    <button key={pr.id} onClick={() => p.onOpenPerson(pr.id)} className="shrink-0 w-24 text-center group" style={{ opacity: pr.hiddenPerson ? .45 : 1 }}>
      <span className="flex justify-center group-hover:scale-105 transition duration-500"><PersonAvatar person={pr} size={78} /></span>
      <span className="block text-sm font-bold mt-2 truncate">{pr.name}{pr.pinned ? " 📌" : ""}{pr.locked ? " 🔒" : ""}</span>
      <span className="block text-[11px] opacity-75">{p.visible.filter((x: Photo) => pr.photoIds.includes(x.id)).length} صورة{pr.hiddenPerson ? " · مخفي" : ""}</span>
    </button>
  );
  const places: string[] = [...new Set<string>(p.visible.map((x: Photo) => placeOf(x, p.placeOverrides)))];
  const trips = tripsOf(p.visible, p.placeOverrides);
  const toolBtn = (tool: string, label: string, Icon: any) => (
    <button key={tool} onClick={() => p.onTool(tool)} className="glass-soft px-3.5 py-2.5 text-xs flex items-center gap-1.5" style={{ borderRadius: 999 }}><Icon size={15} />{label}</button>
  );
  return (
    <section className="space-y-7">
      {section("people", "الأشخاص والحيوانات", (
        <div>
          <div className="flex flex-wrap gap-2 mb-3">
            {toolBtn("together", "People Together", Users)}
            {toolBtn("review", "People Review", Eye)}
            {toolBtn("inbox", "Smart Inbox", Inbox)}
            {toolBtn("stacks", "Smart Stack", Layers2)}
            {toolBtn("searchx", "Search X", Search)}
            {toolBtn("aicollections", "AI Collections", Sparkles)}
            <label className="glass-soft px-3 py-2 text-xs flex items-center gap-2" style={{ borderRadius: 999 }}>ترتيب الأشخاص
              <select value={peopleSort} onChange={(e) => { setPeopleSort(e.target.value); p.showToast("أُعيد ترتيب الأشخاص"); }} className="bg-transparent outline-none text-xs" aria-label="ترتيب الأشخاص">
                <option value="pinned">المثبتة أولًا</option><option value="name">الاسم</option>
                <option value="count">عدد الصور</option><option value="last">آخر ظهور</option><option value="first">أول ظهور</option>
              </select>
            </label>
          </div>
          {p.people.length === 0 ? (
            <div className="glass p-6 text-center">
              <Users size={30} className="mx-auto opacity-80" />
              <p className="font-bold mt-3">لا أشخاص بعد — والنظام يبدأ فارغًا بصدق</p>
              <p className="text-xs leading-6 opacity-80 mt-1 max-w-md mx-auto">تجميع الوجوه التلقائي يتطلب نموذج Face Embeddings محليًا في نسخة Android (LiteRT/ONNX) ولا يعمل في معاينة الويب، لذا لا نخترع أشخاصًا تجريبيين. أضف شخصًا أو حيوانًا وعيّن صوره يدويًا — كل شيء يُحفظ ويبقى.</p>
              <div className="flex justify-center gap-2 mt-4 flex-wrap">
                <button onClick={() => p.onTool("add-person")} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>+ إضافة شخص</button>
                <button onClick={() => p.onTool("add-pet")} className="glass-soft px-4 py-2.5 text-sm font-bold flex gap-1.5 items-center" style={{ borderRadius: 999 }}><PawPrint size={15} /> إضافة حيوان أليف</button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
                {sortPeople(persons).map(personBtn)}
                {sortPeople(pets).map(personBtn)}
                <button onClick={() => p.onTool("add-person")} className="shrink-0 w-24 text-center">
                  <span className="mx-auto w-[78px] h-[78px] grid place-items-center glass-soft text-2xl" style={{ borderRadius: 999 }}>+</span>
                  <span className="block text-sm font-bold mt-2">شخص</span>
                </button>
                <button onClick={() => p.onTool("add-pet")} className="shrink-0 w-24 text-center">
                  <span className="mx-auto w-[78px] h-[78px] grid place-items-center glass-soft" style={{ borderRadius: 999 }}><PawPrint size={26} /></span>
                  <span className="block text-sm font-bold mt-2">حيوان</span>
                </button>
              </div>
              {p.sharedAlbums.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {p.sharedAlbums.map((s: any) => (
                    <button key={s.id} onClick={() => p.onOpenAlbum("shared:" + s.id, s.name)} className="glass-soft px-4 py-2.5 text-sm flex items-center gap-2" style={{ borderRadius: 999 }}>
                      <Users size={15} />{s.name}<span className="text-xs opacity-70">{p.albumPhotos("shared:" + s.id).length}</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      ))}

      {section("family", "شجرة العائلة · Family Tree", (
        <FamilyTree people={p.people} visible={p.visible} family={p.family || []} setFamily={p.setFamily}
          onOpenPerson={p.onOpenPerson} onPlay={p.onPlay} onBook={p.onBook} showToast={p.showToast} />
      ))}
      {section("cars", "السيارات · Car Identity", (
        <CarIdentity visible={p.visible} cars={p.cars || []} setCars={p.setCars} favs={p.favs}
          onPlay={p.onPlay} onBook={p.onBook} showToast={p.showToast} />
      ))}
      {section("places", "الأماكن", (
        <div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {places.map((pl) => albumCard("place:" + pl, pl, "#6fe3c1", MapPin))}
          </div>
          <p className="text-xs opacity-70 mt-2">أماكن من بيانات المكتبة فقط — لا خريطة ولا إحداثيات مخترعة في المعاينة، ويمكن تعديل مكان أي صورة يدويًا من معلوماتها.</p>
        </div>
      ))}

      {section("events", "المناسبات", (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {EVENT_DEFS.map((ev) => {
            const name = p.eventNames[ev.key] || ev.name;
            const list = p.albumPhotos("event:" + ev.key);
            const cover: Photo | undefined = list[0];
            return (
              <div key={ev.key} className="relative overflow-hidden" style={{ borderRadius: "calc(var(--radius)*1.05)" }}>
                <button onClick={() => p.onOpenAlbum("event:" + ev.key, name)} className="block w-full text-start group">
                  {cover
                    ? <img src={cover.src} alt={name} className="w-full h-36 sm:h-44 object-cover group-hover:scale-110 transition duration-700" style={{ objectPosition: cover.pos, filter: cover.base }} />
                    : <span className="block w-full h-36 sm:h-44" style={{ background: "linear-gradient(150deg, rgba(255,217,122,.4), rgba(255,255,255,.05) 60%, rgba(0,0,0,.35))" }} />}
                  <span className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,.82), transparent 58%)" }} />
                  <span className="absolute bottom-3 start-3.5 end-12 text-white">
                    <span className="block font-bold truncate">{name}</span>
                    <span className="block text-xs opacity-85">{list.length} صورة</span>
                  </span>
                </button>
                <button aria-label={`إعادة تسمية ${name}`} onClick={() => { setRenaming(renaming === ev.key ? "" : ev.key); setRenameDraft(name); }}
                  className="absolute bottom-2.5 end-2.5 glass-soft p-2 text-white" style={{ borderRadius: 999 }}><Type size={14} /></button>
                {renaming === ev.key && (
                  <div className="absolute inset-x-2 bottom-12 glass-nav flex items-center gap-1.5 p-1.5 anim-rise">
                    <input value={renameDraft} onChange={(e) => setRenameDraft(e.target.value)} className="bg-transparent flex-1 min-w-0 px-2.5 py-1.5 text-sm outline-none text-white" aria-label="اسم المناسبة" />
                    <button onClick={async () => { if (renameDraft.trim()) await p.onSaveEventName(ev.key, renameDraft.trim()); setRenaming(""); }}
                      className="glass-soft px-3 py-1.5 text-xs font-bold text-white shrink-0" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>حفظ</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}

      {section("trips", "الرحلات", trips.length === 0
        ? <p className="glass-soft px-4 py-3 text-sm">لا رحلات بعد — تظهر هنا صور السفر مجمعة بالمكان والشهر.</p>
        : (
          <div className="grid sm:grid-cols-2 gap-3">
            {trips.map((trip) => {
              const cover = trip.list[0];
              const days = Math.max(1, Math.round((Math.max(...trip.list.map(photoTime)) - Math.min(...trip.list.map(photoTime))) / 86400000) + 1);
              const present = p.people.filter((pr: Person) => trip.list.some((ph: Photo) => pr.photoIds.includes(ph.id)));
              const best = trip.list.filter((ph: Photo) => p.favs.has(ph.id)).length;
              return (
                <div key={trip.key} className="relative overflow-hidden" style={{ borderRadius: "calc(var(--radius)*1.05)" }}>
                  <button onClick={() => p.onOpenAlbum("trip:" + trip.key, `رحلة ${trip.place}`)} className="block w-full text-start group">
                    <img src={cover.src} alt={trip.place} className="w-full h-44 object-cover group-hover:scale-110 transition duration-700" style={{ objectPosition: cover.pos, filter: cover.base }} />
                    <span className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,.88), transparent 58%)" }} />
                    <span className="absolute bottom-3 start-3.5 end-3 text-white">
                      <span className="block font-display text-2xl">{trip.place}</span>
                      <span className="block text-xs opacity-90">{trip.month} · {days} يوم · {trip.list.length} صورة · {trip.list.filter((x: Photo) => x.kind === "video").length} فيديو · أفضل اللقطات {best}{present.length ? ` · مع ${present.map((x: Person) => x.name).join("، ")}` : ""}</span>
                    </span>
                  </button>
                  <span className="absolute top-2.5 end-2.5 flex gap-1.5">
                    <button aria-label="فيلم الرحلة" onClick={() => p.onPlay(trip.list)} className="glass-soft p-2.5 text-white" style={{ borderRadius: 999 }}><Play size={15} /></button>
                    <button aria-label="كتاب الرحلة" onClick={() => p.onBook(`رحلة ${trip.place}`, trip.list.map((x: Photo) => x.id))} className="glass-soft p-2.5 text-white" style={{ borderRadius: 999 }}><BookOpen size={15} /></button>
                  </span>
                </div>
              );
            })}
          </div>
        ))}

      {section("personal", "الألبومات الشخصية", (
        <div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {ALBUMS.map((a) => albumCard(a.name, a.name, a.tint, a.icon))}
          </div>
          {p.collections.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {p.collections.map((c: any) => (
                <button key={c.id} onClick={() => c.photoIds ? p.onOpenAlbum("collection:" + c.id, c.name) : p.onOpenAlbum("smart:" + c.tag, c.name)}
                  className="glass-soft px-4 py-2.5 text-sm flex items-center gap-2" style={{ borderRadius: 999 }}>
                  <FolderHeart size={15} />{c.name}
                  <span className="text-xs opacity-70">{c.photoIds ? p.albumPhotos("collection:" + c.id).length : p.albumPhotos("smart:" + c.tag).length}</span>
                  {c.autoUpdate && <span className="text-[10px] opacity-70">تحديث تلقائي</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}

      {section("smart", "الألبومات الذكية · Object Intelligence", (
        <div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
            {SMART.map((s) => (
              <button key={s.name} onClick={() => p.onOpenAlbum("smart:" + s.tag, s.name)} className="glass-soft shrink-0 px-4 py-2.5 text-sm flex items-center gap-2" style={{ borderRadius: 999 }}>
                <Sparkles size={15} style={{ color: s.tint }} />{s.name}<span className="text-xs opacity-70">{p.albumPhotos("smart:" + s.tag).length}</span>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 mt-3">
            {OBJECT_CATS.map((cat) => {
              const count = p.albumPhotos("object:" + cat.name).length;
              return (
                <button key={cat.name} onClick={() => p.onOpenAlbum("object:" + cat.name, cat.name)} className="glass-soft px-3 py-3.5 text-center" style={{ opacity: count ? 1 : .55 }}>
                  <span className="block font-bold text-sm truncate">{cat.name}</span>
                  <span className="block text-xs opacity-75 mt-0.5">{count} صورة</span>
                </button>
              );
            })}
            {p.categories8.map((c: any) => (
              <button key={c.id} onClick={() => p.onOpenAlbum("custom:" + c.id, c.name)} className="glass-soft px-3 py-3.5 text-center" style={{ background: "rgba(255,255,255,.22)" }}>
                <span className="block font-bold text-sm truncate">{c.name}</span>
                <span className="block text-xs opacity-75 mt-0.5">{p.albumPhotos("custom:" + c.id).length} صورة · مخصص</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            <input value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="تصنيف مخصص: الاسم…" className="glass-nav flex-1 min-w-36 px-4 py-2.5 text-sm outline-none bg-transparent" />
            <input value={catKeyword} onChange={(e) => setCatKeyword(e.target.value)} placeholder="كلمة مفتاحية في الوسوم/العنوان…" className="glass-nav flex-1 min-w-44 px-4 py-2.5 text-sm outline-none bg-transparent" />
            <button disabled={!catName.trim() || !catKeyword.trim()} onClick={() => { p.onCreateCategory(catName.trim(), catKeyword.trim()); setCatName(""); setCatKeyword(""); }}
              className="glass-soft px-4 py-2.5 text-sm font-bold disabled:opacity-40" style={{ borderRadius: 999, background: "rgba(255,255,255,.28)" }}>إنشاء تصنيف</button>
          </div>
          <p className="text-xs opacity-70 mt-2">أعداد حقيقية من وسوم المكتبة — التصنيفات الفارغة (سيارات، فواتير…) تبقى صفرًا بصدق حتى تتوفر صورها أو نموذج كشف أشياء في Android.</p>
        </div>
      ))}

      {section("apps", "ألبومات التطبيقات", (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {SOURCES.map((s) => albumCard("source:" + s, s, "#91B2FF"))}
        </div>
      ))}
      {section("shots", "لقطات الشاشة الذكية · Screenshot Intelligence", (
        <ScreenshotIntel visible={p.visible} onOpenAlbum={p.onOpenAlbum} onGoAccount={p.onGoAccount} showToast={p.showToast} />
      ))}
      {section("sources9", "منظم المصادر · Source Organizer", (
        <SourceOrganizer visible={p.visible} rules={p.sourceRules || {}} setRules={p.setSourceRules}
          onOpenAlbum={p.onOpenAlbum} showToast={p.showToast} />
      ))}

      {section("favorites", "المفضلة", (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{albumCard("favorites", "المفضلة", "#fb9db4", FolderHeart)}</div>
      ))}
      {section("projects", "المشاريع", (
        <button onClick={() => p.onGoTab("studio")} className="glass-soft w-full px-4 py-4 flex items-center gap-3 text-start">
          <Wand2 size={22} />
          <span className="flex-1"><span className="block font-bold">مشاريع الاستديو</span><span className="block text-xs opacity-75">{p.projectsCount} مشروع محفوظ — افتح الاستديو لإدارتها</span></span>
          <ChevronLeft size={18} />
        </button>
      ))}
      {section("archive", "الأرشيف", (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{albumCard("archive", "الأرشيف (قبل ٢٠٢٦)", "#a5c8ff", ArchiveRestore)}</div>
      ))}
      {section("vault", "الخزنة", (
        <button onClick={() => p.onGoAccount("vault")} className="glass-soft w-full px-4 py-4 flex items-center gap-3 text-start">
          <Lock size={22} />
          <span className="flex-1"><span className="block font-bold">الخزنة</span><span className="block text-xs opacity-75">{p.vaultCount} صورة مقفلة تنظيميًا — إدارتها من حسابي</span></span>
          <ChevronLeft size={18} />
        </button>
      ))}
    </section>
  );
}

/* ---------- AI orb chat (honest local rule assistant) ---------- */
type Msg = { role: "user" | "ai"; text: string; results?: Photo[]; preset?: string; actions?: { label: string; fn: () => void }[] };
function AiChat({ photos, favs, onClose, onOpen, onFavBest, onApplyFilter, onClean, onMirror, onEnhance, onCreateCollection, onOpenAlbum, onConfirmDelete }: any) {
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "ai", text: "أهلاً بك في رَوْنَق. أنا مساعد قواعد محلي يبحث في وسوم مكتبة المعاينة فعليًا — لست نموذج ذكاء اصطناعي. جرّب: طلع لي صور البحر، نظف المكتبة، اختر أفضل صورة، قارن، اجمع صور البحر في ألبوم، حسن الصورة." }]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [stream, setStream] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => { scrollRef.current?.scrollTo({ top: 99999, behavior: "smooth" }); }, [msgs, stream, thinking]);

  const answer = (qRaw: string): Msg => {
    const q = norm(qRaw);
    const keys: [string[], string, string][] = [
      [["بحر", "شاطئ"], "بحر", "Golden Hour"], [["غروب"], "غروب", "Golden Hour"],
      [["ليل", "ليليه", "اضواء"], "ليل", "Night Film"], [["حصان", "خيل"], "حصان", "Luxury"],
      [["صحراء", "رمال", "كثبان"], "صحراء", "Saudi Desert"], [["قهوه", "دله"], "قهوة", "Vintage"],
      [["سفر", "رحله", "رحلات"], "سفر", "Desert Cinema"], [["طبيعه"], "طبيعة", "Hollywood"],
      [["سعوديه", "العلا", "الرياض"], "السعودية", "Saudi Desert"], [["مدينه"], "مدينة", "Night Film"],
      [["طعام", "تمر"], "طعام", "Vintage"], [["اسود"], "أسود", "B&W"],
    ];
    const findTag = () => keys.find(([words]) => words.some((w) => q.includes(norm(w))));
    if (q.includes("نظف") || q.includes("تنظيف")) {
      return { role: "ai", text: "أفتح لك مركز RAWNAQ Clean: مكررة ومتشابهة وضبابية ولقطات قديمة مع المساحة المتوقع توفيرها — دون أي حذف تلقائي.", actions: [{ label: "فتح مركز التنظيف", fn: onClean }] };
    }
    if (q.includes("افضل صوره") || q.includes("اختر افضل")) {
      const best = [...photos].sort((a: Photo, b: Photo) => b.quality - a.quality || b.size - a.size)[0];
      return { role: "ai", text: `أفضل صورة حسب الجودة والحجم في البيانات التجريبية: «${best.title}» (جودة ${best.quality}٪).`, results: [best], preset: "Luxury" };
    }
    if (q.includes("قارن") || q.includes("مقارنه")) {
      const top = [...photos].sort((a: Photo, b: Photo) => b.quality - a.quality).slice(0, 2);
      return { role: "ai", text: `أقارن أعلى صورتين جودة: «${top[0].title}» و«${top[1].title}» في RAWNAQ Mirror.`, results: top, actions: [{ label: "فتح المقارنة", fn: () => onMirror(top[0].id, top[1].id) }] };
    }
    if (q.includes("اجمع") && q.includes("البوم")) {
      const found = findTag();
      const tag = found ? found[1] : "بحر";
      const res = photos.filter((x: Photo) => x.tags.includes(tag));
      return {
        role: "ai", text: `سأجمع ${res.length} صورة عن «${tag}» في مجموعة ذكية محفوظة. أكّد الإنشاء:`,
        results: res,
        actions: [
          { label: `إنشاء ألبوم «${tag}»`, fn: () => onCreateCollection(`صور ${tag}`, tag) },
          { label: "فتح الألبوم الذكي", fn: () => onOpenAlbum("smart:" + tag) },
        ],
      };
    }
    if (q.includes("حسن") || q.includes("تحسين")) {
      const found = findTag();
      const target = found ? photos.find((x: Photo) => x.tags.includes(found[1])) : photos[0];
      return {
        role: "ai", text: `أفتح «${target?.title}» في الاستديو مع تحسين محلي (سطوع وتباين وتشبع ووضوح) — عاين قبل الحفظ، ولا ادعاء برفع دقة.`,
        results: target ? [target] : [],
        actions: target ? [{ label: "تحسين في الاستديو", fn: () => onEnhance(target.id) }] : [],
      };
    }
    if (q.includes("احذف") || q.includes("انقل") || q.includes("حذف")) {
      const found = findTag();
      const res = found ? photos.filter((x: Photo) => x.tags.includes(found[1])) : [];
      const target = res[res.length - 1];
      if (!target) return { role: "ai", text: "حدّد ما أحذفه بوسم، مثل: احذف صورة بحر. وسأطلب تأكيدك قبل أي نقل." };
      return {
        role: "ai", text: `قبل التنفيذ: سأنقل «${target.title}» إلى سلة الاسترداد (قابلة للاستعادة). أكّد أو ألغِ:`,
        results: [target],
        actions: [{ label: "تأكيد النقل للسلة", fn: () => onConfirmDelete(target.id) }],
      };
    }
    if (q.includes("مفضله")) {
      const res = photos.filter((x: Photo) => favs.has(x.id));
      return { role: "ai", text: res.length ? `هذه صورك المفضلة، وعددها ${res.length}. اضغط أي صورة لفتحها.` : "لا صور مفضلة بعد — اضغط قلب أي صورة في المكتبة.", results: res, preset: "Luxury" };
    }
    const found = findTag();
    if (found) {
      const [, tag, preset] = found;
      const res = photos.filter((x: Photo) => x.tags.includes(tag));
      return { role: "ai", text: res.length ? `لقيت لك ${res.length} صورة عن «${tag}». أقترح فلتر ${preset} عليها — اضغط صورة لعرضها، أو طبّق الفلتر في الاستديو.` : `ما لقيت صورًا عن «${tag}» في مكتبة المعاينة.`, results: res, preset };
    }
    if (q.includes("فلتر")) {
      return { role: "ai", text: "أقترح Golden Hour للقطات الدافئة وNight Film لليلية. طبّق Golden Hour الآن من الزر بالأسفل، أو اطلب صور البحر أولًا.", results: photos.slice(0, 3), preset: "Golden Hour" };
    }
    return { role: "ai", text: "أقدر أبحث بالوسوم (بحر، غروب، ليل، حصان، صحراء، قهوة، سفر) وأنفّذ: نظف المكتبة، اختر أفضل صورة، قارن، اجمع صور البحر في ألبوم، حسن الصورة." };
  };

  const send = (textRaw?: string) => {
    const text = (textRaw ?? input).trim();
    if (!text || thinking) return;
    setInput("");
    setMsgs((m) => [...m, { role: "user", text }]);
    setThinking(true); setStream("");
    const res = answer(text);
    setTimeout(() => {
      setThinking(false);
      const words = res.text.split(" ");
      let i = 0;
      const iv = setInterval(() => {
        i += 1; setStream(words.slice(0, i).join(" "));
        if (i >= words.length) { clearInterval(iv); setStream(""); setMsgs((m) => [...m, res]); }
      }, 45);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto pt-[max(1rem,var(--safe-area-inset-top))]" style={{ background: "rgba(0,0,0,.45)", backdropFilter: "blur(6px) saturate(150%)" }} onClick={onClose}>
      <div className="min-h-full flex items-end sm:items-center justify-center">
        <div className="glass w-full max-w-lg m-3 flex flex-col anim-sheet" style={{ maxHeight: "calc(100dvh - var(--safe-area-inset-top) - 2rem)" }} onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center gap-3 p-4 pb-2">
            <span style={{ animation: thinking ? "orbThink .9s ease-in-out infinite" : "orbFloat 3.6s ease-in-out infinite" }}><LensMark size={48} /></span>
            <div className="flex-1 min-w-0">
              <p className="font-bold">مساعد رَوْنَق</p>
              <p className="text-xs opacity-75">مساعد قواعد محلي في المعاينة — يبحث في الوسوم فعليًا، لا نموذج AI</p>
            </div>
            <button aria-label="إغلاق المساعد" onClick={onClose} className="glass-soft p-2 shrink-0" style={{ borderRadius: 999 }}><X size={17} /></button>
          </div>
          <div ref={scrollRef} className="overflow-y-auto px-4 py-2 space-y-3 flex-1 min-h-[220px]">
            {msgs.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-start" : "flex justify-end"}>
                <div className="glass-soft max-w-[88%] px-3.5 py-2.5 text-sm leading-7"
                  style={m.role === "user"
                    ? { borderRadius: "20px 20px 20px 6px", background: "rgba(255,255,255,.32)" }
                    : { borderRadius: "20px 20px 6px 20px" }}>
                  <p className="[overflow-wrap:anywhere]">{m.text}</p>
                  {m.results && m.results.length > 0 && (
                    <>
                      <div className="flex gap-2 mt-2.5 overflow-x-auto no-scrollbar pb-1">
                        {m.results.map((ph) => (
                          <button key={ph.id} onClick={() => onOpen(ph.id)} className="shrink-0 w-20 text-start">
                            <img src={ph.src} alt={ph.title} className="w-20 h-20 object-cover" style={{ borderRadius: 16, objectPosition: ph.pos, filter: ph.base }} />
                            <span className="block text-[10px] mt-1 truncate">{ph.title}</span>
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        <button onClick={() => onFavBest(m.results![0].id)} className="glass-soft px-3 py-1.5 text-xs flex gap-1 items-center" style={{ borderRadius: 999 }}><Star size={13} /> تفضيل الأفضل</button>
                        {m.preset && <button onClick={() => onApplyFilter(m.preset)} className="glass-soft px-3 py-1.5 text-xs flex gap-1 items-center" style={{ borderRadius: 999 }}><Wand2 size={13} /> تطبيق {m.preset}</button>}
                        {m.actions?.map((a) => (
                          <button key={a.label} onClick={a.fn} className="glass-soft px-3 py-1.5 text-xs font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>{a.label}</button>
                        ))}
                      </div>
                    </>
                  )}
                  {(!m.results || m.results.length === 0) && m.actions && m.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {m.actions.map((a) => (
                        <button key={a.label} onClick={a.fn} className="glass-soft px-3 py-1.5 text-xs font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>{a.label}</button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {thinking && <div className="flex justify-end"><div className="glass-soft px-3.5 py-2.5 text-sm" style={{ borderRadius: 999 }}>يفكّر…</div></div>}
            {stream && <div className="flex justify-end"><div className="glass-soft max-w-[88%] px-3.5 py-2.5 text-sm leading-7" style={{ borderRadius: "20px 20px 6px 20px" }}>{stream}</div></div>}
          </div>
          <div className="px-4 pb-2 flex gap-1.5 overflow-x-auto no-scrollbar">
            {["طلع لي صور البحر", "نظف المكتبة", "اختر أفضل صورة", "قارن", "اجمع صور البحر في ألبوم", "حسن الصورة", "صور الليل"].map((c) => (
              <button key={c} onClick={() => send(c)} className="glass-soft shrink-0 px-3 py-1.5 text-xs" style={{ borderRadius: 999 }}>{c}</button>
            ))}
          </div>
          <div className="p-3 pt-1 flex gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="اطلب صورة أو أمرًا بوصفك…" className="glass-nav flex-1 min-w-0 px-4 py-3 text-sm outline-none bg-transparent" />
            <button aria-label="إرسال" onClick={() => send()} className="glass-soft w-12 grid place-items-center shrink-0" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>
              <Send size={18} style={{ transform: "scaleX(-1)" }} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= 9.0 LIQUID HARMONY components ================= */
function MiniThemePreview({ th, light }: { th: Theme; light?: boolean }) {
  /* 9.1: unified mini-UI preview built ONLY from the theme palette — no photo */
  return (
    <span className="block relative overflow-hidden text-start" style={{ borderRadius: 14, background: light ? `linear-gradient(160deg,#f7f9ff,${th.light}55)` : `radial-gradient(200px 120px at 85% 0%, ${th.primary}, ${th.bg} 74%)`, aspectRatio: "4/3" }}>
      <span className="absolute top-2 start-2.5 end-2.5 flex items-center gap-1.5">
        <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ background: `radial-gradient(circle at 32% 28%, #fff, ${th.light} 55%, ${th.primary})`, border: "1px solid rgba(255,255,255,.8)" }} />
        <span className="h-1.5 rounded-full" style={{ width: "34%", background: light ? "rgba(20,38,77,.55)" : "rgba(255,255,255,.85)" }} />
        <span className="flex-1" />
        <span className="w-3 h-3 rounded-full" style={{ background: th.accent, border: "1px solid rgba(255,255,255,.7)" }} />
      </span>
      <span className="absolute start-2.5 end-2.5 flex gap-1.5" style={{ top: "30%" }}>
        {[th.primary, th.light, th.accent].map((c, i) => (
          <span key={i} className="block" style={{ width: "32%", aspectRatio: "1.15", borderRadius: 8, background: `linear-gradient(150deg, ${c}, ${th.bg})`, border: "1px solid rgba(255,255,255,.45)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.7)" }} />
        ))}
      </span>
      <span className="absolute start-2.5 end-2.5 space-y-1" style={{ top: "63%" }}>
        <span className="block h-1.5 rounded-full" style={{ width: "72%", background: light ? "rgba(20,38,77,.35)" : "rgba(255,255,255,.5)" }} />
        <span className="block h-1.5 rounded-full" style={{ width: "48%", background: th.light, opacity: .85 }} />
      </span>
      <span className="absolute inset-x-3 bottom-1.5 flex items-center justify-around py-1" style={{
        borderRadius: 999, background: `linear-gradient(135deg, rgba(255,255,255,.34), rgba(255,255,255,.08) 55%, ${th.light}40)`,
        border: "1px solid rgba(255,255,255,.8)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.9), 0 5px 14px rgba(0,0,0,.35)",
        backdropFilter: "blur(3px) saturate(115%)",
      }}>
        {[ImageIcon, LayoutGrid, Wand2, Sparkles, User].map((Icon, i) => (
          <span key={i} className="grid place-items-center" style={i === 0 ? { borderRadius: 999, padding: "2px 6px", background: "rgba(255,255,255,.42)", boxShadow: "inset 0 1px 0 #fff" } : { padding: "2px 6px", opacity: .8 }}>
            <Icon size={10} color={light && i !== 0 ? "#334" : "#fff"} />
          </span>
        ))}
      </span>
    </span>
  );
}
const sliderRow = (label: string, value: number, min: number, max: number, fn: (v: number) => void, unit = "٪") => (
  <label key={label} className="flex items-center gap-3 text-sm">
    <span className="w-36 shrink-0">{label}</span>
    <input type="range" min={min} max={max} value={value} onChange={(e) => fn(+e.target.value)} className="flex-1 min-w-0" aria-label={label} />
    <span className="w-12 text-end text-xs opacity-85">{value}{unit}</span>
  </label>
);
function Account9(p: any) {
  const [settingsQ, setSettingsQ] = useState("");
  const [galleryView, setGalleryView] = useState<string | null>(null); /* null = families first */
  const [compareMode, setCompareMode] = useState(false);
  const [tq, setTq] = useState("");
  const [sort, setSort] = useState("name");
  const [preview, setPreview] = useState<Theme | null>(null);
  const [previewLight, setPreviewLight] = useState(false);
  const [trying, setTrying] = useState<string | null>(null);
  const [compare, setCompare] = useState<string[]>([]);
  const [mixA, setMixA] = useState("Sapphire"); const [mixB, setMixB] = useState("Saudi Royal");
  const [exportText, setExportText] = useState(""); const [importText, setImportText] = useState("");
  const [glassMode, setGlassMode] = useState("pro");
  const [colors, setColors] = useState({ primary: "#354CB6", secondary: "#91B2FF", accent: "#FFD97A", background: "#080F32", text: "#FFFFFF", icon: "#FFFFFF", glass: "#FFFFFF", reflection: "#91B2FF", edge: "#FFFFFF", lighting: "#FFB37A" });
  const [customName, setCustomName] = useState("");
  const [extractPhoto, setExtractPhoto] = useState(p.visible[0]?.id || "p1");
  const [palette, setPalette] = useState<string[]>([]);
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const entries: [string, string, () => void][] = [
    ["المظهر والتخصيص", `معرض القوالب ${p.allThemes.length}`, () => scrollTo("acc9-gallery")],
    ["المظهر والتخصيص", `خامات الزجاج ${MATERIALS.length}`, () => scrollTo("acc-design")],
    ["المظهر والتخصيص", "مختبر الألوان Color Studio", () => scrollTo("acc9-color")],
    ["المظهر والتخصيص", "Glass Studio وشريط التنقل", () => scrollTo("acc9-glass")],
    ["المظهر والتخصيص", "التخطيط والخطوط والحركة", () => scrollTo("acc9-engines")],
    ["المظهر والتخصيص", "الشاشة الترحيبية", () => scrollTo("acc-welcome")],
    ["الذكاء والمكتبة", "الأشخاص والوجوه", () => { p.onGoTab("albums"); }],
    ["الذكاء والمكتبة", "النماذج المحلية", () => scrollTo("acc-clean")],
    ["الذكاء والمكتبة", "تنظيف المكتبة والتخزين", () => scrollTo("acc-clean")],
    ["الخصوصية والأمان", "الخزنة والألبومات الخاصة", () => scrollTo("acc-vault")],
    ["الخصوصية والأمان", "Guardian وحذف التصنيف", () => p.onTool("review")],
    ["الخصوصية والأمان", "سلة الاسترداد", () => scrollTo("acc-recovery")],
    ["النظام", "الأداء والبطارية", () => scrollTo("acc-clean")],
    ["النظام", "اللغة والوضع الفاتح", () => { p.setLightMode(!p.lightMode); p.showToast(!p.lightMode ? "زجاج لؤلؤي فاتح" : "أسود AMOLED"); }],
    ["النظام", "مركز التحكم وترتيب الاختصارات", () => scrollTo("acc9-control")],
  ];
  const shownEntries = entries.filter(([g, label]) => !settingsQ || norm(g + " " + label).includes(norm(settingsQ)));
  const familyCount = (f: string) => p.allThemes.filter((t: Theme) => themeFamily91(t) === f).length;
  let themes: Theme[] = p.allThemes;
  if (galleryView === "المفضلة") themes = themes.filter((t) => p.themeFavs.includes(t.name));
  else if (galleryView === "الأخيرة") themes = p.themeRecent.map((n: string) => themes.find((t) => t.name === n)).filter(Boolean);
  else if (galleryView === "المخصصة") themes = themes.filter((t) => t.custom);
  else if (galleryView === "الجديدة") themes = themes.filter((t) => t.isNew);
  else if (galleryView === "المقترحة") themes = themes.filter((t) => ["Sapphire", "Saudi Royal", "Mint Diamond", "Black Champagne", "Arctic Crystal", "Emerald Noir"].includes(t.name));
  else if (galleryView && galleryView !== "الكل") themes = themes.filter((t) => themeFamily91(t) === galleryView);
  if (tq) themes = p.allThemes.filter((t: Theme) => norm(t.name + " " + t.ar + " " + themeFamily91(t) + " " + t.group).includes(norm(tq)));
  themes = [...themes].sort((a, b) => sort === "recent" ? p.themeRecent.indexOf(a.name) - p.themeRecent.indexOf(b.name) : a.name.localeCompare(b.name));
  const toggleFav = (name: string) => {
    const on = p.themeFavs.includes(name);
    p.setThemeFavs(on ? p.themeFavs.filter((x: string) => x !== name) : [...p.themeFavs, name]);
    p.showToast(on ? `أُزيل ${name} من مفضلة القوالب` : `أُضيف ${name} لمفضلة القوالب`);
  };
  const saveCustom = (th: Theme) => {
    p.setCustomThemes([...p.customThemes.filter((x: Theme) => x.name !== th.name), th]);
    p.showToast(`حُفظ القالب المخصص «${th.name}» في المخصصة`);
  };
  const extract = async () => {
    const photo = p.visible.find((x: Photo) => x.id === extractPhoto) || p.visible[0];
    if (!photo) return;
    try {
      const img = new Image(); img.src = photo.src; await img.decode();
      const c = document.createElement("canvas"); c.width = 32; c.height = 32;
      const ctx = c.getContext("2d")!; ctx.drawImage(img, 0, 0, 32, 32);
      const data = ctx.getImageData(0, 0, 32, 32).data;
      const buckets = new Map<string, { n: number; r: number; g: number; b: number }>();
      for (let i = 0; i < data.length; i += 16) {
        const key = `${data[i] >> 5}-${data[i + 1] >> 5}-${data[i + 2] >> 5}`;
        const cur = buckets.get(key) || { n: 0, r: 0, g: 0, b: 0 };
        cur.n++; cur.r += data[i]; cur.g += data[i + 1]; cur.b += data[i + 2]; buckets.set(key, cur);
      }
      const top = [...buckets.values()].sort((a, b) => b.n - a.n).slice(0, 6).map((v) => rgbToHex(v.r / v.n, v.g / v.n, v.b / v.n));
      setPalette(top);
      if (top.length >= 3) setColors({ ...colors, background: top[0], primary: top[1], accent: top[2], secondary: top[2], lighting: top[2] });
      p.showToast(`استُخرجت لوحة «${photo.title}» فعليًا من البكسلات`);
    } catch { p.showToast("تعذر استخراج الألوان في هذه المعاينة"); }
  };
  const mixTheme = () => {
    const a = p.allThemes.find((t: Theme) => t.name === mixA), b = p.allThemes.find((t: Theme) => t.name === mixB);
    if (!a || !b) return;
    const hexOf = (v: string, fb: string) => v.startsWith("#") ? v : fb;
    const th: Theme = { id: "custom-mix-" + Date.now(), name: `${a.name} × ${b.name}`, ar: "دمج مخصص", bg: blendHex(hexOf(a.bg, "#080F32"), hexOf(b.bg, "#03261A")), primary: blendHex(hexOf(a.primary, "#354CB6"), hexOf(b.primary, "#286A48")), light: blendHex(hexOf(a.light, "#91B2FF"), hexOf(b.light, "#D9BD80")), accent: blendHex(hexOf(a.accent, "#91B2FF"), hexOf(b.accent, "#D9BD80")), text: "#FFFFFF", family: a.family, group: "المخصصة", custom: true };
    saveCustom(th); p.applyTheme(th, `دُمج وطُبّق «${th.name}»`);
  };
  const controlLabels = ["الاستديو", "المساعد", "تنظيف المكتبة", "الخزنة", "التصميم والزجاج", "الذكريات", "الألبومات", "الاسترداد"];
  const orderedControl = [...controlLabels].sort((a, b) => ((p.controlOrder.indexOf(a) + 99) % 99) - ((p.controlOrder.indexOf(b) + 99) % 99));
  const moveControl = (label: string, d: number) => {
    const list = [...orderedControl]; const i = list.indexOf(label); const j = i + d;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]]; p.setControlOrder(list); p.showToast(`نُقل اختصار «${label}»`);
  };
  return (
    <section className="space-y-6 mb-6">
      <div data-sec="hub-old" className="glass p-5 relative overflow-hidden">
        <img src={alulaImg} alt="" className="absolute inset-0 w-full h-full object-cover opacity-35" />
        <div className="relative flex items-center gap-4 flex-wrap">
          <LensMark size={58} />
          <div className="min-w-0">
            <p className="font-display text-3xl">حسابي 9.0</p>
            <p className="text-sm opacity-90" dir="ltr" style={{ textAlign: "start" }}>{p.theme.name} × {p.material.name} × {p.layoutEngine} × {p.motion.name}</p>
            <p className="text-xs opacity-80">{p.allThemes.length} قالبًا · {MATERIALS.length} خامة · محركات مستقلة: لون / زجاج / تخطيط / خط / حركة</p>
          </div>
        </div>
        <div className="glass-nav relative flex items-center gap-2 px-4 py-0.5 mt-4">
          <Search size={17} className="shrink-0" />
          <input value={settingsQ} onChange={(e) => setSettingsQ(e.target.value)} placeholder="بحث في الإعدادات: قوالب، خزنة، خطوط، أداء…" className="bg-transparent flex-1 py-3 outline-none text-sm min-w-0" />
          {settingsQ && <button aria-label="مسح" onClick={() => setSettingsQ("")}><X size={16} /></button>}
        </div>
        {["المظهر والتخصيص", "الذكاء والمكتبة", "الخصوصية والأمان", "النظام"].map((g) => {
          const items = shownEntries.filter(([gg]) => gg === g);
          if (!items.length) return null;
          return (
            <div key={g} className="relative mt-3">
              <p className="text-xs font-bold opacity-85 mb-1.5">{g}</p>
              <div className="flex flex-wrap gap-1.5">
                {items.map(([, label, fn]) => (
                  <button key={label} onClick={fn} className="glass-soft px-3.5 py-2 text-xs" style={{ borderRadius: 999 }}>{label}</button>
                ))}
              </div>
            </div>
          );
        })}
        {shownEntries.length === 0 && <p className="relative text-sm mt-3">لا إعداد مطابق لبحثك.</p>}
      </div>

      <div id="acc9-gallery" data-sec="themes">
        <h2 className="font-bold mb-2 flex items-center gap-2"><Palette size={17} /> معرض القوالب — {p.allThemes.length} قالبًا بالعائلات اللونية</h2>
        <div className="glass-nav flex items-center gap-2 px-4 py-0.5 mb-2.5">
          <Search size={16} className="shrink-0" />
          <input value={tq} onChange={(e) => setTq(e.target.value)} placeholder="ابحث: Saudi، زمرد، ذهبي، Noir…" className="bg-transparent flex-1 py-2.5 outline-none text-sm min-w-0" />
          {tq && <button aria-label="مسح" onClick={() => setTq("")}><X size={15} /></button>}
          <button onClick={() => { setCompareMode(!compareMode); if (compareMode) setCompare([]); }} aria-pressed={compareMode}
            className="glass-soft px-3 py-1.5 text-xs shrink-0" style={{ borderRadius: 999, background: compareMode ? "rgba(255,255,255,.34)" : undefined }}>
            وضع المقارنة {compareMode ? "مفعّل" : ""}
          </button>
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="ترتيب القوالب" className="bg-transparent outline-none text-xs shrink-0">
            <option value="name">بالاسم</option><option value="recent">الأخيرة</option>
          </select>
        </div>
        {!galleryView && !tq ? (
          <>
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-2">
              {THEME_FAMILIES.map((f) => (
                <button key={f} onClick={() => setGalleryView(f)} className="glass-soft p-2 text-start">
                  <span className="block h-11" style={{ borderRadius: 12, background: FAMILY_SWATCH[f], border: "1px solid rgba(255,255,255,.5)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.75)" }} />
                  <span className="block text-xs font-bold mt-1.5 px-0.5">{f}</span>
                  <span className="block text-[11px] opacity-75 px-0.5">{familyCount(f)} قالبًا</span>
                </button>
              ))}
            </div>
            <div className="flex gap-1.5 flex-wrap mt-2.5">
              {[["الكل", p.allThemes.length], ["المفضلة", p.themeFavs.length], ["الأخيرة", p.themeRecent.length], ["المخصصة", p.customThemes.length], ["الجديدة", 12], ["المقترحة", 6]].map(([s, n]: any) => (
                <button key={s} onClick={() => setGalleryView(s)} className="glass-soft px-3.5 py-2 text-xs" style={{ borderRadius: 999 }}>
                  {s} <span className="opacity-70">{n}</span>
                </button>
              ))}
            </div>
            <p className="text-xs opacity-70 mt-2">العائلة تُحسب من لون القالب الأساسي الفعلي — الأزرق لا يظهر في الأخضر أو الذهبي. الحالي: <span dir="ltr">{p.theme.name}</span> · {themeFamily91(p.theme)}</p>
          </>
        ) : (
          <div className="flex items-center gap-2 pb-2.5 flex-wrap">
            <button onClick={() => { setGalleryView(null); setTq(""); }} className="glass-soft px-3.5 py-2 text-xs flex items-center gap-1.5" style={{ borderRadius: 999 }}>
              <ChevronRight size={14} /> كل العائلات
            </button>
            <span className="text-sm font-bold">{tq ? `نتائج «${tq}»` : galleryView}</span>
            <span className="text-xs opacity-75">{themes.length} قالبًا</span>
            {galleryView && THEME_FAMILIES.includes(galleryView) && (
              <span className="w-8 h-5 inline-block" style={{ borderRadius: 7, background: FAMILY_SWATCH[galleryView], border: "1px solid rgba(255,255,255,.5)" }} />
            )}
          </div>
        )}
        {(!galleryView && !tq) ? null : themes.length === 0
          ? <p className="glass-soft px-4 py-3 text-sm">لا قوالب هنا بعد — فضّل قالبًا بالنجمة أو أنشئ مخصصًا من مختبر الألوان.</p>
          : (
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-2">
              {themes.map((th) => (
                <div key={th.id} className="glass-soft p-1.5 relative" style={{ outline: p.theme.name === th.name ? "2px solid #fff" : "none", outlineOffset: 2 }}>
                  <button onClick={() => { setPreview(th); setPreviewLight(p.lightMode); }} className="block w-full text-start" aria-label={`معاينة ${th.name}`}>
                    <MiniThemePreview th={th} />
                    <span className="block mt-1.5 px-0.5">
                      <span className="block text-[11px] font-bold leading-4 [overflow-wrap:anywhere]" dir="ltr" style={{ textAlign: "start" }}>{th.name}{th.isNew ? " · جديد" : ""}</span>
                      <span className="flex items-center gap-1 mt-1">
                        {[th.bg, th.primary, th.light, th.accent].map((c, i) => <span key={i} className="w-3.5 h-3.5 rounded-full shrink-0" style={{ background: c, border: "1px solid rgba(255,255,255,.6)" }} />)}
                        <span className="text-[10px] opacity-75">{themeFamily91(th)}</span>
                      </span>
                    </span>
                  </button>
                  <button aria-label={`مفضلة ${th.name}`} onClick={() => toggleFav(th.name)} className="absolute top-2.5 end-2.5 glass-soft p-1" style={{ borderRadius: 999 }}>
                    <StarIcon size={13} fill={p.themeFavs.includes(th.name) ? "#FFD97A" : "none"} color={p.themeFavs.includes(th.name) ? "#FFD97A" : "#fff"} />
                  </button>
                  {compareMode && (
                    <label className="flex items-center gap-1.5 text-[11px] px-0.5 mt-1.5">
                      <input type="checkbox" checked={compare.includes(th.name)} className="accent-white"
                        onChange={(e) => setCompare(e.target.checked ? [...compare.slice(-1), th.name] : compare.filter((x) => x !== th.name))} />
                      للمقارنة
                    </label>
                  )}
                </div>
              ))}
            </div>
          )}
        {compare.length === 2 && (
          <div className="glass p-4 mt-3 anim-rise">
            <p className="font-bold text-sm mb-2">Theme Compare — مقارنة جنبًا إلى جنب</p>
            <div className="grid grid-cols-2 gap-3">
              {compare.map((name) => { const th = p.allThemes.find((t: Theme) => t.name === name)!; return (
                <div key={name}>
                  <MiniThemePreview th={th} />
                  <p className="text-xs font-bold mt-1.5" dir="ltr" style={{ textAlign: "start" }}>{th.name}</p>
                  <button onClick={() => p.applyTheme(th)} className="glass-soft mt-1 px-3 py-1.5 text-xs font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>اعتماد هذا</button>
                </div>); })}
            </div>
          </div>
        )}
        <div className="glass p-4 mt-3 space-y-3">
          <p className="font-bold text-sm">Theme Intelligence</p>
          <div className="flex flex-wrap gap-2 items-center">
            <select value={mixA} onChange={(e) => setMixA(e.target.value)} aria-label="قالب الدمج الأول" className="glass-nav px-3 py-2.5 text-sm outline-none bg-transparent max-w-44">
              {p.allThemes.map((t: Theme) => <option key={t.id} value={t.name}>{t.name}</option>)}
            </select>
            <Shuffle size={16} />
            <select value={mixB} onChange={(e) => setMixB(e.target.value)} aria-label="قالب الدمج الثاني" className="glass-nav px-3 py-2.5 text-sm outline-none bg-transparent max-w-44">
              {p.allThemes.map((t: Theme) => <option key={t.id} value={t.name}>{t.name}</option>)}
            </select>
            <button onClick={mixTheme} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>دمج القالبين</button>
            <button disabled={!p.themeHistory.length} onClick={() => { const th = p.allThemes.find((t: Theme) => t.name === p.themeHistory[0]); if (th) p.applyTheme(th, `استُعيد من السجل: ${th.name}`); }}
              className="glass-soft px-4 py-2.5 text-sm disabled:opacity-40" style={{ borderRadius: 999 }}>استعادة السابق{p.themeHistory[0] ? `: ${p.themeHistory[0]}` : ""}</button>
            <button onClick={() => p.applyTheme(THEMES[0], "أُعيد التصميم الافتراضي Sapphire")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>Theme Reset</button>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <button onClick={() => { setThemeScheduleToggle(p); }} aria-pressed={p.themeSchedule.enabled}
              className="glass-soft px-3.5 py-2.5 text-sm" style={{ borderRadius: 999, background: p.themeSchedule.enabled ? "rgba(255,255,255,.32)" : undefined }}>
              جدولة حسب الوقت {p.themeSchedule.enabled ? "مفعّلة" : "معطّلة"}
            </button>
            {([["morning", "صباحي"], ["evening", "مسائي"], ["night", "ليلي"]] as const).map(([k, label]) => (
              <label key={k} className="glass-nav px-3 py-2 text-xs flex items-center gap-2">{label}
                <select value={p.themeSchedule[k]} onChange={(e) => { p.setThemeSchedule({ ...p.themeSchedule, [k]: e.target.value }); p.showToast(`قالب ${label}: ${e.target.value}`); }}
                  className="bg-transparent outline-none text-xs max-w-36" aria-label={`قالب ${label}`}>
                  {p.allThemes.map((t: Theme) => <option key={t.id} value={t.name}>{t.name}</option>)}
                </select>
              </label>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            <div>
              <button onClick={() => setExportText(JSON.stringify({ name: p.theme.name, ar: p.theme.ar, bg: p.theme.bg, primary: p.theme.primary, light: p.theme.light, accent: p.theme.accent }, null, 1))}
                className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>تصدير القالب الحالي JSON</button>
              {exportText && <textarea readOnly value={exportText} rows={5} dir="ltr" className="glass-soft w-full mt-2 px-3 py-2 text-xs outline-none bg-transparent" aria-label="نص تصدير القالب" onFocus={(e) => e.target.select()} />}
            </div>
            <div>
              <textarea value={importText} onChange={(e) => setImportText(e.target.value)} rows={3} dir="ltr" placeholder='{"name":"My Theme","bg":"#111111","primary":"#3366FF","light":"#AACCFF"}'
                className="glass-soft w-full px-3 py-2 text-xs outline-none bg-transparent" aria-label="استيراد قالب JSON" />
              <button onClick={() => {
                try {
                  const v = JSON.parse(importText);
                  if (!v.name || !v.primary) throw new Error("bad");
                  const th: Theme = { id: "custom-import-" + Date.now(), name: String(v.name), ar: String(v.ar || "مستورد"), bg: v.bg || "#0A0A12", primary: v.primary, light: v.light || "#FFFFFF", accent: v.accent || v.light || "#FFFFFF", text: "#FFFFFF", family: "أزرق", group: "المخصصة", custom: true };
                  saveCustom(th); p.applyTheme(th, `استُورد وطُبّق «${th.name}»`);
                } catch { p.showToast("JSON غير صالح — يحتاج name و primary على الأقل"); }
              }} className="glass-soft mt-2 px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>استيراد وتطبيق</button>
            </div>
          </div>
        </div>
      </div>

      <div id="acc9-engines" data-sec="design fonts motion">
        <h2 className="font-bold mb-2">المحركات المستقلة — تخطيط · خط · حركة</h2>
        <div className="glass p-4 space-y-4">
          <div data-sec="design">
            <p className="text-sm font-bold mb-2">Layout Engine</p>
            <div className="flex flex-wrap gap-1.5">
              {LAYOUT_ENGINES.map((x) => (
                <button key={x} onClick={() => { p.setLayoutEngine(x); p.showToast(`تخطيط ${x} — تغيّرت استدارة البطاقات والمسافات`); }} className="glass-soft px-3.5 py-2 text-sm" dir="ltr"
                  style={{ borderRadius: 999, background: p.layoutEngine === x ? "rgba(255,255,255,.34)" : undefined }}>{x}</button>
              ))}
            </div>
          </div>
          <div data-sec="fonts">
            <p className="text-sm font-bold mb-2">Typography Studio</p>
            <div className="flex flex-wrap gap-1.5">
              {TYPO_ENGINES.map(([name]) => (
                <button key={name} onClick={() => { p.setTypo({ ...p.typo, name }); p.showToast(`خط ${name}`); }} className="glass-soft px-3.5 py-2 text-sm" dir="ltr"
                  style={{ borderRadius: 999, background: p.typo.name === name ? "rgba(255,255,255,.34)" : undefined }}>{name}</button>
              ))}
            </div>
            <div className="space-y-2.5 mt-3">
              {sliderRow("حجم الخط", p.typo.size, 85, 125, (v) => p.setTypo({ ...p.typo, size: v }))}
              {sliderRow("سماكة الخط", p.typo.weight, 300, 700, (v) => p.setTypo({ ...p.typo, weight: Math.round(v / 100) * 100 }), "")}
              {sliderRow("تباعد الحروف", p.typo.spacing, 0, 3, (v) => p.setTypo({ ...p.typo, spacing: v }), "px")}
            </div>
            <p className="glass-soft px-4 py-3 mt-3" style={{ fontFamily: TYPO_ENGINES.find((x) => x[0] === p.typo.name)?.[1] }}>معاينة حية: رَوْنَق — لكل لحظة رونقها · RAWNAQ 9.0</p>
          </div>
          <div data-sec="motion">
            <p className="text-sm font-bold mb-2">Motion Studio</p>
            <div className="flex flex-wrap gap-1.5">
              {MOTION_ENGINES.map(([name]) => (
                <button key={name} onClick={() => { p.setMotion({ ...p.motion, name }); p.showToast(`حركة ${name} — جرّب التنقل بين الأقسام`); }} className="glass-soft px-3.5 py-2 text-sm" dir="ltr"
                  style={{ borderRadius: 999, background: p.motion.name === name ? "rgba(255,255,255,.34)" : undefined }}>{name}</button>
              ))}
              <button onClick={() => { p.setMotion({ ...p.motion, reduced: !p.motion.reduced }); p.showToast(!p.motion.reduced ? "تقليل الحركة مفعّل" : "الحركة الكاملة"); }} aria-pressed={p.motion.reduced}
                className="glass-soft px-3.5 py-2 text-sm" style={{ borderRadius: 999, background: p.motion.reduced ? "rgba(255,255,255,.34)" : undefined }}>تقليل الحركة {p.motion.reduced ? "مفعّل" : ""}</button>
            </div>
            <div className="space-y-2.5 mt-3">
              {sliderRow("سرعة الحركة", p.motion.speed, 40, 200, (v) => p.setMotion({ ...p.motion, speed: v }))}
              {sliderRow("مرونة الفقاعة", p.motion.elasticity, 20, 220, (v) => p.setMotion({ ...p.motion, elasticity: v }))}
            </div>
          </div>
        </div>
      </div>

      <div id="acc9-color" data-sec="colorlab">
        <h2 className="font-bold mb-2 flex items-center gap-2"><Palette size={17} /> RAWNAQ Color Studio</h2>
        <div className="glass p-4 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {([["primary", "الأساسي"], ["secondary", "الثانوي"], ["accent", "المميز"], ["background", "الخلفية"], ["text", "النصوص"], ["icon", "الأيقونات"], ["glass", "الزجاج"], ["reflection", "الانعكاسات"], ["edge", "الحواف"], ["lighting", "الإضاءة"]] as const).map(([k, label]) => (
              <label key={k} className="glass-soft px-2.5 py-2 text-center">
                <input type="color" value={colors[k]} onChange={(e) => setColors({ ...colors, [k]: e.target.value.toUpperCase() })} aria-label={label} className="mx-auto block" />
                <span className="block text-[11px] mt-1">{label}</span>
                <span className="block text-[10px] opacity-75" dir="ltr">{colors[k]}</span>
              </label>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-sm font-bold">تناسق مقترح:</span>
            {[["مكمل", rotateHue(colors.primary, 180)], ["متجاور +30", rotateHue(colors.primary, 30)], ["متجاور −30", rotateHue(colors.primary, -30)], ["ثلاثي", rotateHue(colors.primary, 120)]].map(([label, hex]) => (
              <button key={label} onClick={() => { setColors({ ...colors, accent: hex, secondary: hex }); p.showToast(`طُبّق ${label} ${hex} على المميز والثانوي`); }}
                className="glass-soft ps-1.5 pe-3 py-1.5 text-xs flex items-center gap-2" style={{ borderRadius: 999 }}>
                <span className="w-6 h-6 rounded-full" style={{ background: hex, border: "1px solid rgba(255,255,255,.7)" }} />{label} <span dir="ltr">{hex}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <select value={extractPhoto} onChange={(e) => setExtractPhoto(e.target.value)} aria-label="صورة استخراج الألوان" className="glass-nav px-3 py-2.5 text-sm outline-none bg-transparent max-w-48">
              {p.visible.map((ph: Photo) => <option key={ph.id} value={ph.id}>{ph.title}</option>)}
            </select>
            <button onClick={extract} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>استخراج من صورة</button>
            {palette.map((hex) => <span key={hex} className="w-8 h-8 rounded-full" title={hex} style={{ background: hex, border: "1px solid rgba(255,255,255,.7)" }} />)}
          </div>
          <div className="flex flex-wrap gap-2">
            <input value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder="اسم القالب المخصص…" className="glass-nav flex-1 min-w-44 px-4 py-2.5 text-sm outline-none bg-transparent" />
            <button onClick={() => {
              const th: Theme = { id: "custom-" + Date.now(), name: customName.trim() || `قالب شخصي ${p.customThemes.length + 1}`, ar: "مخصص من مختبر الألوان", bg: colors.background, primary: colors.primary, light: colors.secondary, accent: colors.accent, text: colors.text, family: "أزرق", group: "المخصصة", custom: true };
              saveCustom(th); p.applyTheme(th, `حُفظ وطُبّق «${th.name}»`);
            }} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.32)" }}>حفظ كقالب مخصص وتطبيق</button>
          </div>
          <p className="text-xs opacity-75">منتقي ألوان النظام مع HEX وتناسق محسوب بتدوير الدرجة واستخراج Canvas فعلي — عجلة ألوان مخصصة وHSV في نسخة Android.</p>
        </div>
      </div>

      <div id="acc9-glass" data-sec="nav">
        <h2 className="font-bold mb-2">RAWNAQ Glass Studio + شريط التنقل</h2>
        <div className="relative overflow-hidden mb-3" style={{ borderRadius: "calc(var(--radius)*1.05)" }}>
          <img src={seaImg} alt="معاينة الزجاج فوق صورة" className="w-full h-40 object-cover" />
          <div className="absolute inset-x-4 bottom-4">
            <div className="glass-nav px-2 py-2 flex items-center justify-around text-white">
              {TABS.map((tb, i) => { const Icon = tb.icon; return (
                <span key={tb.id} className="flex flex-col items-center gap-0.5 text-[10px] px-3 py-1.5"
                  style={i === 0 ? { borderRadius: 999, background: "rgba(255,255,255,.38)", boxShadow: "inset 0 1px 0 #fff", fontWeight: 700 } : { opacity: .8 }}>
                  <Icon size={p.navCfg.icon} />{p.navCfg.labels && tb.id}
                </span>); })}
            </div>
          </div>
          <span className="absolute top-3 start-3 glass-nav px-3 py-1.5 text-xs text-white">{p.material.ar} · انكسار لوني {p.glass.chromatic ?? 100}٪</span>
        </div>
        <div className="glass p-4 space-y-3">
          <div className="flex gap-2">
            {[["simple", "وضع بسيط"], ["pro", "وضع احترافي"]].map(([id, label]) => (
              <button key={id} onClick={() => setGlassMode(id)} className="glass-soft px-4 py-2 text-sm" style={{ borderRadius: 999, background: glassMode === id ? "rgba(255,255,255,.34)" : undefined }}>{label}</button>
            ))}
            <button onClick={() => { p.setGlass(DEF_GLASS); p.setNavCfg(DEF_NAV); p.showToast("أُعيدت إعدادات الزجاج والتنقل الافتراضية 9.0"); }} className="glass-soft px-4 py-2 text-sm" style={{ borderRadius: 999 }}>استعادة الافتراضي</button>
          </div>
          {sliderRow("شفافية الزجاج", p.glass.transparency, 0, 100, (v) => p.setGlass({ ...p.glass, transparency: v }))}
          {sliderRow("التمويه", p.glass.blur, 0, 100, (v) => p.setGlass({ ...p.glass, blur: v }))}
          {sliderRow("الانعكاسات", p.glass.reflect, 0, 100, (v) => p.setGlass({ ...p.glass, reflect: v }))}
          {glassMode === "pro" && <>
            {sliderRow("كثافة الزجاج", p.glass.density, 0, 100, (v) => p.setGlass({ ...p.glass, density: v }))}
            {sliderRow("سماكة الزجاج", p.glass.thickness, 0, 30, (v) => p.setGlass({ ...p.glass, thickness: v }), "")}
            {sliderRow("قوة الانكسار", p.glass.refraction, 0, 40, (v) => p.setGlass({ ...p.glass, refraction: v }), "")}
            {sliderRow("لمعان الحواف", p.glass.rim, 0, 100, (v) => p.setGlass({ ...p.glass, rim: v }))}
            {sliderRow("الانكسار اللوني", p.glass.chromatic ?? 100, 0, 220, (v) => p.setGlass({ ...p.glass, chromatic: v }))}
            {sliderRow("التشبع", p.glass.bgSat, 60, 260, (v) => p.setGlass({ ...p.glass, bgSat: v }))}
            {sliderRow("الإضاءة المحيطة", p.glass.ambient ?? 50, 0, 120, (v) => p.setGlass({ ...p.glass, ambient: v }))}
            {sliderRow("عمق الزجاج والظلال", p.glass.depth ?? 100, 20, 200, (v) => p.setGlass({ ...p.glass, depth: v }))}
            {sliderRow("استدارة الحواف", p.glass.radius, 8, 44, (v) => p.setGlass({ ...p.glass, radius: v }), "")}
            {sliderRow("مرونة الحركة", p.glass.elasticity ?? 100, 20, 220, (v) => p.setGlass({ ...p.glass, elasticity: v }))}
            {sliderRow("حساسية اللمس", p.glass.touch, 0, 120, (v) => p.setGlass({ ...p.glass, touch: v }))}
          </>}
          <p className="text-sm font-bold pt-1">شريط التنقل السائل</p>
          {sliderRow("عرض الشريط", p.navCfg.width, 70, 130, (v) => p.setNavCfg({ ...p.navCfg, width: v }))}
          {sliderRow("ارتفاع الشريط", p.navCfg.height, 70, 150, (v) => p.setNavCfg({ ...p.navCfg, height: v }))}
          {sliderRow("حجم الأيقونات", p.navCfg.icon, 16, 28, (v) => p.setNavCfg({ ...p.navCfg, icon: v }), "px")}
          {sliderRow("شفافية الشريط", p.navAlpha, 20, 160, (v) => p.setNavAlpha(v))}
          {sliderRow("استدارة الشريط", Math.min(60, p.navCfg.radius), 12, 60, (v) => p.setNavCfg({ ...p.navCfg, radius: v >= 60 ? 999 : v }), "")}
          {sliderRow("سرعة الفقاعة", p.navCfg.bubbleSpeed, 40, 220, (v) => p.setNavCfg({ ...p.navCfg, bubbleSpeed: v }))}
          <div className="flex flex-wrap gap-2">
            <button onClick={() => { p.setNavCfg({ ...p.navCfg, labels: !p.navCfg.labels }); p.showToast(!p.navCfg.labels ? "أسماء الأقسام ظاهرة" : "أسماء الأقسام مخفية"); }} aria-pressed={p.navCfg.labels}
              className="glass-soft px-3.5 py-2 text-sm" style={{ borderRadius: 999, background: p.navCfg.labels ? "rgba(255,255,255,.32)" : undefined }}>إظهار الأسماء {p.navCfg.labels ? "مفعّل" : ""}</button>
            <button onClick={() => { p.setNavCfg({ ...p.navCfg, hideInViewer: !p.navCfg.hideInViewer }); p.showToast(!p.navCfg.hideInViewer ? "يُخفى الشريط في العارض كامل الشاشة" : "يبقى الشريط ظاهرًا في العارض"); }} aria-pressed={p.navCfg.hideInViewer}
              className="glass-soft px-3.5 py-2 text-sm" style={{ borderRadius: 999, background: p.navCfg.hideInViewer ? "rgba(255,255,255,.32)" : undefined }}>إخفاء في العارض {p.navCfg.hideInViewer ? "مفعّل" : ""}</button>
            <button onClick={() => { p.setDynamicTint(!p.dynamicTint); p.showToast(!p.dynamicTint ? "اللون الديناميكي للعارض مفعّل" : "اللون الديناميكي معطّل"); }} aria-pressed={p.dynamicTint}
              className="glass-soft px-3.5 py-2 text-sm" style={{ borderRadius: 999, background: p.dynamicTint ? "rgba(255,255,255,.32)" : undefined }}>Dynamic Color للعارض {p.dynamicTint ? "مفعّل" : ""}</button>
          </div>
        </div>
      </div>

      <div id="acc9-control" data-sec="control design">
        <h2 className="font-bold mb-2">مركز التحكم — ترتيب وإخفاء الاختصارات</h2>
        <div className="glass p-2">
          {orderedControl.map((label) => {
            const hiddenC = p.controlHidden.includes(label);
            return (
              <div key={label} className="flex items-center gap-2 px-3 py-2.5" style={{ opacity: hiddenC ? .5 : 1 }}>
                <span className="flex-1 text-sm font-medium">{label}</span>
                <button aria-label={`تقديم ${label}`} onClick={() => moveControl(label, -1)} className="glass-soft px-2.5 py-1.5 text-xs" style={{ borderRadius: 999 }}>↑</button>
                <button aria-label={`تأخير ${label}`} onClick={() => moveControl(label, 1)} className="glass-soft px-2.5 py-1.5 text-xs" style={{ borderRadius: 999 }}>↓</button>
                <button onClick={() => { p.setControlHidden(hiddenC ? p.controlHidden.filter((x: string) => x !== label) : [...p.controlHidden, label]); p.showToast(hiddenC ? `أُظهر «${label}»` : `أُخفي «${label}» من مركز التحكم`); }}
                  className="glass-soft px-3 py-1.5 text-xs" style={{ borderRadius: 999 }}>{hiddenC ? "إظهار" : "إخفاء"}</button>
              </div>
            );
          })}
        </div>
      </div>

      {preview && (
        <div className="fixed inset-0 z-[60] overflow-y-auto pt-[max(1rem,var(--safe-area-inset-top))] pb-6" style={{ background: "rgba(0,0,0,.55)", backdropFilter: "blur(8px) saturate(160%)" }} onClick={() => setPreview(null)}>
          <div className="min-h-full flex items-end sm:items-center justify-center px-3">
            <div className="glass w-full max-w-md p-4 anim-sheet" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <p className="font-bold [overflow-wrap:anywhere]" dir="ltr" style={{ textAlign: "start" }}>{preview.name}</p>
                  <p className="text-xs opacity-80">{preview.ar} · {preview.group} · عائلة {themeFamily91(preview)}{preview.isNew ? " · جديد" : ""}</p>
                </div>
                <button aria-label="مفضلة القالب" onClick={() => toggleFav(preview.name)} className="glass-soft p-2" style={{ borderRadius: 999 }}>
                  <StarIcon size={17} fill={p.themeFavs.includes(preview.name) ? "#FFD97A" : "none"} color={p.themeFavs.includes(preview.name) ? "#FFD97A" : "currentColor"} />
                </button>
                <button aria-label="إغلاق المعاينة" onClick={() => setPreview(null)} className="glass-soft p-2" style={{ borderRadius: 999 }}><X size={17} /></button>
              </div>
              <div className="mt-3"><MiniThemePreview th={preview} light={previewLight} /></div>
              <div className="flex gap-1.5 mt-3 flex-wrap">
                {[["الخلفية", preview.bg], ["الأساسي", preview.primary], ["الفاتح", preview.light], ["المميز", preview.accent]].map(([label, c]) => (
                  <span key={label} className="glass-soft ps-1.5 pe-2.5 py-1 text-[11px] flex items-center gap-1.5" style={{ borderRadius: 999 }}>
                    <span className="w-5 h-5 rounded-full" style={{ background: c, border: "1px solid rgba(255,255,255,.7)" }} />{label} <span dir="ltr">{c}</span>
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 mt-4">
                <button onClick={() => setPreviewLight(!previewLight)} className="glass-soft px-3.5 py-2.5 text-sm" style={{ borderRadius: 999 }}>{previewLight ? "معاينة داكنة" : "معاينة فاتحة"}</button>
                <button onClick={() => { setTrying(preview.name); p.applyTheme(preview, `تجربة مؤقتة: ${preview.name} — اعتمد أو ارجع من السجل`); }} className="glass-soft px-3.5 py-2.5 text-sm" style={{ borderRadius: 999 }}>تجربة القالب</button>
                <button onClick={() => { p.applyTheme(preview); setTrying(null); setPreview(null); }} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.34)" }}>اعتماد القالب</button>
              </div>
              {trying === preview.name && <p className="text-xs opacity-80 mt-2">وضع التجربة: القالب مطبق الآن مؤقتًا — «اعتماد» يثبّته، و«استعادة السابق» في Theme Intelligence يرجع بك.</p>}
              <p className="text-xs opacity-70 mt-2">المعاينة مصغّرة للرئيسية وشريط التنقل بلوحة القالب — تبديل اللون لا يغيّر خامة الزجاج ({p.material.ar}).</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
function setThemeScheduleToggle(p: any) {
  p.setThemeSchedule({ ...p.themeSchedule, enabled: !p.themeSchedule.enabled });
  p.showToast(!p.themeSchedule.enabled ? "جدولة القوالب مفعّلة حسب الوقت" : "جدولة القوالب معطّلة");
}
function FamilyTree(p: any) {
  const [name, setName] = useState(""); const [relation, setRelation] = useState(""); const [personId, setPersonId] = useState("");
  const linked = p.family.map((m: any) => ({ ...m, person: p.people.find((x: Person) => x.id === m.personId) }));
  const sharedIds = [...new Set(linked.flatMap((m: any) => m.person?.photoIds || []))];
  const shared = p.visible.filter((ph: Photo) => sharedIds.includes(ph.id));
  return (
    <div className="glass p-4 space-y-3">
      <p className="text-sm opacity-90">شجرة اختيارية يدوية بالكامل — لا استنتاج قرابة من الوجوه أبدًا. اربط كل فرد بألبوم شخص موجود واكتب صلته بنفسك.</p>
      <div className="flex flex-wrap gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="اسم فرد العائلة…" className="glass-nav flex-1 min-w-36 px-4 py-2.5 text-sm outline-none bg-transparent" />
        <input value={relation} onChange={(e) => setRelation(e.target.value)} placeholder="صلة القرابة يدويًا…" className="glass-nav flex-1 min-w-36 px-4 py-2.5 text-sm outline-none bg-transparent" />
        <select value={personId} onChange={(e) => setPersonId(e.target.value)} aria-label="ربط بألبوم شخص" className="glass-nav px-3 py-2.5 text-sm outline-none bg-transparent max-w-44">
          <option value="">ربط بشخص…</option>
          {p.people.filter((x: Person) => x.kind === "person").map((pr: Person) => <option key={pr.id} value={pr.id}>{pr.name}</option>)}
        </select>
        <button disabled={!name.trim()} onClick={() => { p.setFamily([...p.family, { id: "fam-" + Date.now(), name: name.trim(), relation: relation.trim(), personId }]); setName(""); setRelation(""); setPersonId(""); p.showToast("أُضيف فرد العائلة"); }}
          className="glass-soft px-4 py-2.5 text-sm font-bold disabled:opacity-40" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>إضافة فرد</button>
      </div>
      {linked.length === 0 ? <p className="text-sm opacity-80">لا أفراد بعد.</p> : (
        <div className="flex flex-wrap gap-2">
          {linked.map((m: any) => (
            <span key={m.id} className="glass-soft ps-1.5 pe-2 py-1.5 flex items-center gap-2 text-sm" style={{ borderRadius: 999 }}>
              {m.person ? <PersonAvatar person={m.person} size={34} /> : <span className="w-[34px] h-[34px] grid place-items-center glass-soft font-display" style={{ borderRadius: 999 }}>{m.name.slice(0, 1)}</span>}
              <button onClick={() => m.person ? p.onOpenPerson(m.person.id) : p.showToast("غير مرتبط بألبوم شخص بعد")} className="text-start">
                <span className="block font-bold leading-4">{m.name}</span>
                <span className="block text-[11px] opacity-75">{m.relation || "دون صلة مكتوبة"}{m.person ? ` · ${m.person.photoIds.length} صورة` : ""}</span>
              </button>
              <button aria-label={`حذف ${m.name}`} onClick={() => { p.setFamily(p.family.filter((x: any) => x.id !== m.id)); p.showToast("حُذف الفرد من الشجرة — الصور باقية"); }} className="p-1"><X size={14} /></button>
            </span>
          ))}
        </div>
      )}
      {shared.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-sm">{shared.length} صورة عائلية مشتركة</span>
          <button onClick={() => p.onPlay(shared)} className="glass-soft px-3.5 py-2 text-sm flex gap-1.5 items-center" style={{ borderRadius: 999 }}><Play size={14} /> فيلم عائلي</button>
          <button onClick={() => p.onBook("كتاب العائلة", shared.map((x: Photo) => x.id))} className="glass-soft px-3.5 py-2 text-sm flex gap-1.5 items-center" style={{ borderRadius: 999 }}><BookOpen size={14} /> ألبوم/كتاب العائلة</button>
        </div>
      )}
    </div>
  );
}
function CarIdentity(p: any) {
  const [name, setName] = useState(""); const [brand, setBrand] = useState(""); const [color, setColor] = useState("");
  const [openId, setOpenId] = useState(""); const [filter, setFilter] = useState("all"); const [assignSel, setAssignSel] = useState<string[]>([]);
  const open = p.cars.find((c: any) => c.id === openId);
  let list: Photo[] = open ? p.visible.filter((ph: Photo) => (open.photoIds || []).includes(ph.id)) : [];
  if (filter === "night") list = list.filter((ph) => ph.tags.includes("ليل"));
  else if (filter === "edited") list = list.filter((ph) => ph.edited);
  else if (filter === "fav") list = list.filter((ph) => p.favs.has(ph.id));
  return (
    <div className="glass p-4 space-y-3">
      <p className="text-sm opacity-90 flex gap-2"><Car size={17} className="shrink-0" /> ألبومات سيارات يدوية: سمِّ سيارتك وعيّن صورها بنفسك. لا تعرّف آلي ولا ادعاء شركة/طراز — ما تكتبه أنت فقط.</p>
      <div className="flex flex-wrap gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="اسم السيارة (سيارتي)…" className="glass-nav flex-1 min-w-36 px-4 py-2.5 text-sm outline-none bg-transparent" />
        <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="الشركة/الوصف يدويًا…" className="glass-nav flex-1 min-w-36 px-4 py-2.5 text-sm outline-none bg-transparent" />
        <input value={color} onChange={(e) => setColor(e.target.value)} placeholder="اللون…" className="glass-nav w-28 px-4 py-2.5 text-sm outline-none bg-transparent" />
        <button disabled={!name.trim()} onClick={() => { const car = { id: "car-" + Date.now(), name: name.trim(), brand: brand.trim(), color: color.trim(), photoIds: [] }; p.setCars([...p.cars, car]); setOpenId(car.id); setAssignSel([]); setName(""); setBrand(""); setColor(""); p.showToast(`أُنشئ ألبوم «${car.name}» — عيّن صوره`); }}
          className="glass-soft px-4 py-2.5 text-sm font-bold disabled:opacity-40" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>إنشاء ألبوم سيارة</button>
      </div>
      {p.cars.length === 0 ? <p className="text-sm opacity-80">لا سيارات بعد — تصنيف «سيارات» الذكي يبقى صفرًا بصدق حتى تعيّن صورًا هنا.</p> : (
        <div className="flex flex-wrap gap-2">
          {p.cars.map((c: any) => (
            <button key={c.id} onClick={() => { setOpenId(openId === c.id ? "" : c.id); setAssignSel(c.photoIds || []); setFilter("all"); }}
              className="glass-soft px-4 py-2.5 text-sm flex gap-2 items-center" style={{ borderRadius: 999, background: openId === c.id ? "rgba(255,255,255,.32)" : undefined }}>
              <Car size={15} />{c.name}{c.brand ? ` · ${c.brand}` : ""}{c.color ? ` · ${c.color}` : ""}<span className="text-xs opacity-70">{(c.photoIds || []).length}</span>
            </button>
          ))}
        </div>
      )}
      {open && (
        <div className="space-y-3 anim-rise">
          <div className="flex flex-wrap gap-1.5">
            {[["all", "الكل"], ["night", "ليلية"], ["edited", "معدلة"], ["fav", "مفضلة"]].map(([id, label]) => (
              <button key={id} onClick={() => setFilter(id)} className="glass-soft px-3.5 py-2 text-xs" style={{ borderRadius: 999, background: filter === id ? "rgba(255,255,255,.32)" : undefined }}>{label}</button>
            ))}
            <span className="text-xs opacity-70 self-center">داخلية/خارجية: صنّفها بوسومك عند التعيين — لا كشف آلي في الويب</span>
            <button onClick={() => { p.setCars(p.cars.filter((c: any) => c.id !== open.id)); setOpenId(""); p.showToast("حُذف ألبوم السيارة — الصور باقية"); }} className="glass-soft px-3.5 py-2 text-xs" style={{ borderRadius: 999, color: "#fda4af" }}>حذف الألبوم</button>
          </div>
          {list.length > 0 && (
            <>
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {list.map((ph) => (
                  <button key={ph.id} onClick={() => p.onPlay([ph, ...list.filter((x) => x.id !== ph.id)])} className="shrink-0 w-24 text-start">
                    <img src={ph.src} alt={ph.title} className="w-24 h-24 object-cover" style={{ borderRadius: 16, objectPosition: ph.pos, filter: ph.base }} />
                    <span className="block text-[11px] mt-1 truncate">{ph.title}</span>
                  </button>
                ))}
              </div>
              <div className="flex gap-2 flex-wrap">
                <button onClick={() => p.onPlay(list)} className="glass-soft px-3.5 py-2 text-sm flex gap-1.5 items-center" style={{ borderRadius: 999 }}><Play size={14} /> فيلم {open.name}</button>
                <button onClick={() => p.onBook(`كتاب ${open.name}`, list.map((x) => x.id))} className="glass-soft px-3.5 py-2 text-sm flex gap-1.5 items-center" style={{ borderRadius: 999 }}><BookOpen size={14} /> كتاب</button>
              </div>
            </>
          )}
          <p className="text-sm font-bold">تعيين صور {open.name} ({assignSel.length})</p>
          <AssignPicker visible={p.visible} selected={assignSel} onChange={setAssignSel} />
          <button onClick={() => { p.setCars(p.cars.map((c: any) => c.id === open.id ? { ...c, photoIds: assignSel } : c)); p.showToast(`حُفظ تعيين ${assignSel.length} صورة لـ${open.name}`); }}
            className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>حفظ التعيين</button>
        </div>
      )}
    </div>
  );
}
function ScreenshotIntel(p: any) {
  const shots = p.visible.filter((ph: Photo) => ph.source === "لقطات الشاشة" || ph.album === "لقطات الشاشة");
  const cats: [string, string[]][] = [["محادثات", ["محادثة"]], ["منتجات", ["منتج", "مشتريات"]], ["فواتير", ["فاتورة", "فواتير"]], ["ألعاب", ["لعبة"]], ["مستندات", ["مستند"]], ["مواعيد", ["موعد"]], ["خرائط", ["خريطة"]], ["مواقع وتطبيقات", ["مدينة", "ليل", "أضواء"]]];
  return (
    <div className="glass p-4 space-y-3">
      <p className="text-sm opacity-90">{shots.length} لقطة شاشة في المكتبة. التصنيف بالوسوم فقط — لا OCR ولا استخراج نص في الويب، ولا حذف تلقائي أبدًا.</p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {cats.map(([label, tags]) => {
          const list = shots.filter((ph: Photo) => ph.tags.some((t) => tags.includes(t)));
          return (
            <button key={label} onClick={() => list.length ? p.onOpenAlbum("source:لقطات الشاشة", `لقطات: ${label}`) : p.showToast(`لا لقطات «${label}» بعد — العدد صفر بصدق`)}
              className="glass-soft px-3 py-3.5 text-center" style={{ opacity: list.length ? 1 : .55 }}>
              <span className="block font-bold text-sm">{label}</span>
              <span className="block text-xs opacity-75 mt-0.5">{list.length} لقطة</span>
            </button>
          );
        })}
      </div>
      <button onClick={() => p.onGoAccount("clean")} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.28)" }}>
        اقتراح تنظيف اللقطات القديمة (مراجعة وتأكيد في RAWNAQ Clean)
      </button>
    </div>
  );
}
function SourceOrganizer(p: any) {
  return (
    <div className="glass p-4 space-y-2">
      <p className="text-sm opacity-90">قاعدة لكل مصدر تُحفظ وتُطبق كتصنيف افتراضي فقط — لا نقل ولا نسخ ملفات فعلي في معاينة الويب، ولا تخمين مصدر بلا بيانات.</p>
      {SOURCES.map((s) => {
        const count = p.visible.filter((ph: Photo) => ph.source === s).length;
        return (
          <div key={s} className="glass-soft px-3.5 py-2.5 flex items-center gap-3 flex-wrap">
            <button onClick={() => p.onOpenAlbum("source:" + s, s)} className="font-bold text-sm flex-1 text-start min-w-28">{s} <span className="text-xs opacity-70 font-normal">({count})</span></button>
            <select value={p.rules[s] || "تصنيف افتراضي"} aria-label={`قاعدة ${s}`}
              onChange={(e) => { p.setRules({ ...p.rules, [s]: e.target.value }); p.showToast(`قاعدة ${s}: ${e.target.value} (افتراضية، دون نقل ملفات)`); }}
              className="glass-nav px-3 py-2 text-sm outline-none bg-transparent">
              {["تصنيف افتراضي", "نسخ افتراضي", "نقل افتراضي", "تجاهل"].map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
        );
      })}
    </div>
  );
}

/* ================= 11.0 LIQUID EVOLUTION =================
   P0 ROOT CAUSE (found by auditing the restored source): the router rendered
   <Account10/> for the account tab and <SettingsHub/> for its sub-pages, but
   neither component was defined anywhere in the file. Tapping «حسابي» threw a
   ReferenceError during render and unmounted the whole UI — the settings list
   could never open, regardless of overlays/z-index. Both components are now
   defined below, wrapped in an error boundary, with a header gear fallback,
   long-press entry, nav at z-80, and pointer-events:none on all decorative
   glass layers. Account opening is pure local state: no network, no theme or
   AI loading in the path. */
class RawnaqErrorBoundary extends React.Component<any, any> {
  state = { error: "" };
  static getDerivedStateFromError(e: any) { return { error: e?.message || String(e) }; }
  componentDidCatch(e: any) { try { this.props.onError?.(e?.message || String(e)); } catch { /* noop */ } }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <section className="glass p-6 text-center max-w-lg mx-auto anim-rise" role="alert">
        <ShieldCheck size={34} className="mx-auto" />
        <p className="font-bold text-lg mt-3">حدث خطأ في هذه الصفحة</p>
        <p className="text-sm opacity-85 mt-1 [overflow-wrap:anywhere]">{this.state.error}</p>
        <p className="text-xs opacity-70 mt-1">سُجّل الخطأ في مركز الأخطاء. بياناتك وصورك لم تتأثر.</p>
        <div className="flex gap-2 justify-center mt-4 flex-wrap">
          <button onClick={() => { this.setState({ error: "" }); this.props.onRetry?.(); }} className="glass-soft px-5 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>إعادة المحاولة</button>
          <button onClick={() => { this.setState({ error: "" }); this.props.onOpenSettings?.(); }} className="glass-soft px-5 py-2.5 text-sm font-bold flex gap-2 items-center" style={{ borderRadius: 999 }}><Settings size={16} /> فتح الإعدادات</button>
        </div>
      </section>
    );
  }
}
function validateThemes11(themes: Theme[]) {
  const names = themes.map((t) => t.name);
  const dup = [...new Set(names.filter((n, i) => names.indexOf(n) !== i))];
  const missing = themes.filter((t) => !t.bg || !t.primary || !t.light || !t.accent).map((t) => t.name);
  const ids = themes.map((t) => t.id);
  const dupIds = [...new Set(ids.filter((n, i) => ids.indexOf(n) !== i))];
  return { total: themes.length, dup, missing, dupIds };
}
const bestShotScore = (ph: Photo, favs: Set<string>, ratings: Record<string, number>) =>
  Math.round(ph.quality * .55 + Math.min(ph.size, 25) / 25 * 20 + (favs.has(ph.id) ? 15 : 0) + (ph.edited ? 5 : 0) + (ratings[ph.id] || 0) * 3);
const Chip11 = ({ on, label, fn }: any) => (
  <button onClick={fn} aria-pressed={!!on} className="glass-soft px-3.5 py-2 text-xs shrink-0" style={{ borderRadius: 999, background: on ? "rgba(255,255,255,.34)" : undefined, fontWeight: on ? 700 : 400 }}>{label}</button>
);
const Toggle11 = ({ on, label, sub, fn }: any) => (
  <div className="flex items-center gap-3 px-3 py-3">
    <div className="flex-1 min-w-0"><p className="text-sm font-medium">{label}</p>{sub && <p className="text-xs opacity-70 leading-5">{sub}</p>}</div>
    <button role="switch" aria-checked={!!on} aria-label={label} onClick={fn} className="glass-soft w-14 h-8 shrink-0 relative" style={{ borderRadius: 999, background: on ? "rgba(255,255,255,.34)" : undefined }}>
      <span className="absolute top-1 w-6 h-6 rounded-full transition-all" style={{ insetInlineStart: on ? 26 : 4, background: "radial-gradient(circle at 32% 28%, #fff, rgba(255,255,255,.55) 55%, rgba(255,255,255,.2))", border: "1px solid rgba(255,255,255,.9)", boxShadow: "0 3px 10px rgba(0,0,0,.45)" }} />
    </button>
  </div>
);
const Note11 = ({ children }: any) => <p className="text-xs opacity-75 leading-6 mt-2">{children}</p>;
function PhotoStrip11({ list, onOpen, label }: any) {
  if (!list?.length) return null;
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
      {list.map((ph: Photo) => (
        <button key={ph.id} onClick={() => onOpen(ph.id)} className="shrink-0 w-20 text-start" aria-label={ph.title}>
          <img src={ph.src} alt={ph.title} className="w-20 h-20 object-cover" style={{ borderRadius: 16, objectPosition: ph.pos, filter: ph.base }} />
          <span className="block text-[10px] mt-1 truncate">{label ? label(ph) : ph.title}</span>
        </button>
      ))}
    </div>
  );
}
const ALL_SETTING_ROWS = () => [
  ...ACCOUNT_SECTIONS.flatMap((s) => s.rows.map((id) => ({ id, title: rowTitle10(id), section: s.title, tint: s.tint }))),
];

/* ---------- Account home + sections (the missing Account10) ---------- */
function Account10(p: any) {
  const ctx = p.ctx || {};
  const [q, setQ] = useState("");
  if (p.settingsPage?.startsWith("v11:")) return <V11Page page={p.settingsPage} p={p} ctx={ctx} />;
  if (p.settingsPage?.startsWith("v10:")) return <V10Page page={p.settingsPage} p={p} ctx={ctx} />;
  const favs11: string[] = ctx.v11?.settingsFavs || [];
  const togglePin = (id: string) => {
    const on = favs11.includes(id);
    ctx.updateV11?.({ settingsFavs: on ? favs11.filter((x) => x !== id) : [...favs11, id] });
    p.showToast(on ? "أُزيل من إعداداتي المثبتة" : "ثُبّت في إعداداتي المفضلة");
  };
  const rowBtn = (id: string, tint: string) => {
    const Icon = rowIcon10(id);
    return (
      <div key={id} className="settings-row">
        <button onClick={() => p.setSettingsPage(id)} className="flex items-center gap-3 flex-1 min-w-0 text-start">
          <span className="settings-chip" style={{ background: `linear-gradient(135deg, ${tint}, ${tint}88)` }}><Icon size={17} /></span>
          <span className="flex-1 text-sm font-medium min-w-0 [overflow-wrap:anywhere]">{rowTitle10(id)}</span>
          <ChevronLeft size={17} className="opacity-60 shrink-0" />
        </button>
        <button aria-label={favs11.includes(id) ? `إلغاء تثبيت ${rowTitle10(id)}` : `تثبيت ${rowTitle10(id)}`} aria-pressed={favs11.includes(id)}
          onClick={() => togglePin(id)} className="glass-soft p-2 shrink-0" style={{ borderRadius: 999, background: favs11.includes(id) ? "rgba(255,255,255,.34)" : undefined }}>
          {favs11.includes(id) ? <Pin size={14} /> : <PinOff size={14} className="opacity-60" />}
        </button>
      </div>
    );
  };
  if (p.settingsSection) {
    const sec = ACCOUNT_SECTIONS.find((s) => s.id === p.settingsSection);
    if (sec) return (
      <section>
        <div className="glass settings-group">{sec.rows.map((id) => rowBtn(id, sec.tint))}</div>
        <Note11>اضغط الدبوس لتثبيت أي إعداد في «إعداداتي المفضلة» أعلى قائمة حسابي.</Note11>
      </section>
    );
  }
  const results = q.trim() ? ALL_SETTING_ROWS().filter((r) => norm(r.title + " " + r.section + " " + r.id).includes(norm(q))) : [];
  const errCount = (ctx.v11?.errors || []).length;
  return (
    <section className="space-y-4">
      <div className="glass p-5 relative overflow-hidden">
        <img src={alulaImg} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none" />
        <div className="relative flex items-center gap-4 flex-wrap">
          <LensMark size={56} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-3xl">حسابي <span className="text-sm">11.0 LIQUID EVOLUTION</span></p>
            <p className="text-sm opacity-90">{p.visible.length} صورة · {p.favs.size} مفضلة · {p.people.length} شخص/حيوان · {p.projects.length} مشروع</p>
            <p className="text-xs opacity-80" dir="ltr" style={{ textAlign: "start" }}>{p.theme.name} × {p.material.name} · {p.allThemes.length} themes · {MATERIALS.length} glass</p>
          </div>
          <button onClick={() => p.setSettingsPage("v11:doctor")} className="glass-soft px-4 py-2.5 text-sm font-bold flex gap-2 items-center shrink-0" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>
            <Stethoscope size={16} /> System Doctor
          </button>
        </div>
        <div className="glass-nav relative flex items-center gap-2 px-4 py-0.5 mt-4">
          <Search size={17} className="shrink-0" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث في الإعدادات: قوالب، خزنة، بحث عميق، طبيب النظام…" className="bg-transparent flex-1 py-3 outline-none text-sm min-w-0" aria-label="بحث في الإعدادات" />
          {q && <button aria-label="مسح بحث الإعدادات" onClick={() => setQ("")}><X size={16} /></button>}
        </div>
        {q.trim() && (
          <div className="relative mt-3 anim-rise">
            {results.length === 0
              ? <p className="text-sm">لا إعداد مطابق لبحثك.</p>
              : <div className="glass settings-group">{results.slice(0, 14).map((r) => rowBtn(r.id, r.tint))}</div>}
          </div>
        )}
      </div>

      {errCount >= 3 && !ctx.v11?.safeMode && (
        <div className="glass p-4 flex items-center gap-3 flex-wrap" role="alert">
          <ShieldCheck size={20} className="shrink-0" />
          <p className="text-sm flex-1 min-w-48">سُجّلت {errCount} أخطاء. جرّب الوضع الآمن Safe Mode بتصميم مسطح بسيط إن تعطل الزجاج أو القوالب.</p>
          <button onClick={() => p.setSettingsPage("v11:safemode")} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>فتح الوضع الآمن</button>
        </div>
      )}
      {ctx.v11?.safeMode && (
        <div className="glass p-4 flex items-center gap-3 flex-wrap">
          <ShieldCheck size={20} className="shrink-0" />
          <p className="text-sm flex-1 min-w-48">الوضع الآمن مفعّل: تصميم مسطح دون زجاج، وكل التنقل يعمل.</p>
          <button onClick={() => { ctx.updateV11({ safeMode: false }); p.showToast("عاد تصميم الزجاج السائل"); }} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>إيقاف الوضع الآمن</button>
        </div>
      )}

      {favs11.length > 0 && (
        <div>
          <h2 className="font-bold mb-2 px-1 flex items-center gap-2"><Pin size={16} /> إعداداتي المفضلة</h2>
          <div className="glass settings-group">{favs11.map((id) => rowBtn(id, rowTint10(id)))}</div>
        </div>
      )}

      <div className="glass settings-group">
        {ACCOUNT_SECTIONS.map((sec) => { const Icon = sec.icon; return (
          <button key={sec.id} onClick={() => p.setSettingsSection(sec.id)} className="settings-row">
            <span className="settings-chip" style={{ background: `linear-gradient(135deg, ${sec.tint}, ${sec.tint}88)` }}><Icon size={17} /></span>
            <span className="flex-1 min-w-0">
              <span className="block text-sm font-bold [overflow-wrap:anywhere]">{sec.title}</span>
              <span className="block text-[11px] opacity-70 truncate">{sec.rows.slice(0, 3).map(rowTitle10).join(" · ")}</span>
            </span>
            <span className="text-xs opacity-70 shrink-0">{sec.rows.length}</span>
            <ChevronLeft size={17} className="opacity-60 shrink-0" />
          </button>); })}
      </div>
      <Note11>مداخل احتياطية: ترس الترويسة يفتح هذه القائمة دائمًا، والضغط المطوّل على «حسابي» يفتح System Doctor. فتح الإعدادات لا يعتمد على الإنترنت أو تحميل القوالب أو نماذج الذكاء.</Note11>
    </section>
  );
}

/* ---------- 10.0 pages (restored definitions) ---------- */
function V10Page({ page, p, ctx }: any) {
  const v10 = p.v10;
  const shell = (sub: string, children: any) => (
    <section><p className="text-sm opacity-85 leading-6">{sub}</p><div className="mt-3 space-y-3">{children}</div></section>
  );
  const card = (children: any) => <div className="glass p-4 space-y-3">{children}</div>;
  if (page === "v10:spaces") return shell("مساحات ذكية بقالب وخامة ومثبتات لكل مساحة — تبديل دون نسخ أي ملف.", card(<>
    {(v10.spaces || []).map((sp: any) => (
      <div key={sp.id} className="glass-soft px-3.5 py-3 flex items-center gap-3 flex-wrap">
        <div className="flex-1 min-w-44"><p className="font-bold text-sm">{sp.name}{v10.activeSpace === sp.id ? " · نشطة" : ""}</p>
          <p className="text-xs opacity-75" dir="ltr" style={{ textAlign: "start" }}>{sp.theme} × {sp.material}{sp.favOnly ? " · favorites only" : ""}{sp.locked ? " · locked" : ""}</p></div>
        <button onClick={() => p.switchSpace10(sp)} className="glass-soft px-3.5 py-2 text-xs font-bold" style={{ borderRadius: 999, background: v10.activeSpace === sp.id ? "rgba(255,255,255,.34)" : undefined }}>تبديل</button>
        <button onClick={() => { p.updateV10({ spaces: v10.spaces.map((x: any) => x.id === sp.id ? { ...x, locked: !x.locked, unlockedOnce: x.locked } : x) }); p.showToast(sp.locked ? `فُتح قفل «${sp.name}»` : `قُفلت «${sp.name}» تنظيميًا`); }}
          className="glass-soft px-3.5 py-2 text-xs" style={{ borderRadius: 999 }}>{sp.locked ? "فتح القفل" : "قفل"}</button>
      </div>
    ))}
  </>));
  if (page === "v10:designs" || page === "v10:designhistory") return shell("تصاميم محفوظة (قالب + خامة + زجاج + محركات) وسجل ما طُبّق فعليًا.", card(<>
    <button onClick={() => { const d = p.currentDesign10(`تصميمي ${(v10.designs || []).length + 1}`); p.updateV10({ designs: [...(v10.designs || []), d] }); p.showToast(`حُفظ «${d.name}»`); }}
      className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>حفظ التصميم الحالي</button>
    {(v10.designs || []).length === 0 ? <p className="text-sm opacity-80">لا تصاميم محفوظة بعد.</p> : (v10.designs || []).map((d: any) => (
      <div key={d.id} className="glass-soft px-3.5 py-2.5 flex items-center gap-2 flex-wrap">
        <span className="flex-1 text-sm font-bold min-w-32">{d.name} <span className="text-xs opacity-70 font-normal" dir="ltr">{d.theme} × {d.material}</span></span>
        <button onClick={() => p.applyDesign10(d)} className="glass-soft px-3 py-1.5 text-xs font-bold" style={{ borderRadius: 999 }}>تطبيق</button>
        <button aria-label={`حذف ${d.name}`} onClick={() => { p.updateV10({ designs: v10.designs.filter((x: any) => x.id !== d.id) }); p.showToast("حُذف التصميم المحفوظ"); }} className="glass-soft p-2" style={{ borderRadius: 999 }}><Trash2 size={14} /></button>
      </div>
    ))}
    {(v10.designHistory || []).length > 0 && <>
      <p className="text-sm font-bold pt-1">سجل التصاميم المطبقة</p>
      {(v10.designHistory || []).slice(0, 10).map((h: any, i: number) => (
        <p key={i} className="text-xs opacity-80" dir="ltr" style={{ textAlign: "start" }}>{h.name} × {h.material} · {String(h.at || "").slice(0, 16).replace("T", " ")}</p>
      ))}
    </>}
  </>));
  if (page === "v10:glasslab") return shell("خامة مستقلة لكل سطح: شريط التنقل، الأزرار، القوائم، البحث، العارض.", card(<>
    {([["nav", "شريط التنقل"], ["buttons", "الأزرار"], ["menus", "القوائم"], ["search", "البحث"], ["viewer", "العارض"]] as const).map(([k, label]) => (
      <label key={k} className="flex items-center gap-3 text-sm flex-wrap"><span className="w-28 shrink-0 font-bold">{label}</span>
        <select value={v10.surfaceGlass?.[k] || ""} aria-label={`خامة ${label}`} className="glass-nav px-3 py-2.5 text-sm outline-none bg-transparent flex-1 min-w-44"
          onChange={(e) => { p.updateV10({ surfaceGlass: { ...v10.surfaceGlass, [k]: e.target.value } }); p.showToast(`خامة ${label}: ${e.target.value || "الافتراضية"}`); }}>
          <option value="">الخامة العامة ({p.material.ar})</option>
          {MATERIALS.map((m) => <option key={m.name} value={m.name}>{m.ar} · {m.name}</option>)}
        </select></label>
    ))}
    <Note11>{MATERIALS.length} خامة متاحة لكل سطح، مستقلة تمامًا عن القالب اللوني ({p.allThemes.length} قالبًا).</Note11>
  </>));
  if (page === "v10:icons") return shell("أسلوب أيقونات شريط التنقل.", card(<div className="flex flex-wrap gap-2">
    {[["rounded", "مستديرة"], ["sharp", "حادة رفيعة"], ["filled", "ممتلئة عند التفعيل"]].map(([id, label]) => (
      <Chip11 key={id} on={v10.iconStyle === id} label={label} fn={() => { p.updateV10({ iconStyle: id }); p.showToast(`أيقونات: ${label} — انظر شريط التنقل`); }} />
    ))}
  </div>));
  if (page === "v10:home") return shell("ترتيب أقسام الرئيسية وإخفاؤها.", card(<>
    {(v10.homeOrder || []).map((id: string, i: number) => (
      <div key={id} className="glass-soft px-3.5 py-2.5 flex items-center gap-2">
        <span className="flex-1 text-sm font-bold">{({ dock: "شريط الإجراءات", spaces: "المساحات", pinned: "الألبومات المثبتة", resume: "استكمال التعديل" } as any)[id] || id}</span>
        <button aria-label="تقديم" disabled={i === 0} onClick={() => { const o = [...v10.homeOrder]; [o[i - 1], o[i]] = [o[i], o[i - 1]]; p.updateV10({ homeOrder: o }); }} className="glass-soft px-2.5 py-1.5 text-xs disabled:opacity-40" style={{ borderRadius: 999 }}>↑</button>
        <button aria-label="تأخير" disabled={i === v10.homeOrder.length - 1} onClick={() => { const o = [...v10.homeOrder]; [o[i + 1], o[i]] = [o[i], o[i + 1]]; p.updateV10({ homeOrder: o }); }} className="glass-soft px-2.5 py-1.5 text-xs disabled:opacity-40" style={{ borderRadius: 999 }}>↓</button>
        <button onClick={() => { const h = v10.homeHidden || []; p.updateV10({ homeHidden: h.includes(id) ? h.filter((x: string) => x !== id) : [...h, id] }); p.showToast(h.includes(id) ? "أُظهر القسم" : "أُخفي القسم"); }}
          className="glass-soft px-3 py-1.5 text-xs" style={{ borderRadius: 999 }}>{(v10.homeHidden || []).includes(id) ? "إظهار" : "إخفاء"}</button>
      </div>
    ))}
  </>));
  if (page === "v10:viewerpro") return shell("إعدادات عارض الصور الاحترافي.", card(<>
    <Toggle11 on={v10.viewerCfg?.cinema} label="وضع السينما" sub="خلفية أغمق حول الصورة في العارض" fn={() => { p.updateV10({ viewerCfg: { ...v10.viewerCfg, cinema: !v10.viewerCfg.cinema } }); p.showToast("حُدّث وضع السينما"); }} />
    {sliderRow("حساسية السحب", v10.viewerCfg?.swipe ?? 55, 20, 120, (v) => p.updateV10({ viewerCfg: { ...v10.viewerCfg, swipe: v } }))}
    <div className="flex flex-wrap gap-2">{[["bottom", "الأدوات أسفل"], ["top", "الأدوات أعلى"]].map(([id, label]) => (
      <Chip11 key={id} on={(v10.viewerCfg?.toolPos || "bottom") === id} label={label} fn={() => { p.updateV10({ viewerCfg: { ...v10.viewerCfg, toolPos: id } }); p.showToast(label); }} />
    ))}</div>
  </>));
  if (page === "v10:quickactions") return shell("ترتيب إجراءات قائمة الترويسة وإخفاؤها وتثبيت الأدوات.", card(<>
    {(v10.quickOrder || []).map((id: string, i: number) => (
      <div key={id} className="glass-soft px-3.5 py-2.5 flex items-center gap-2 flex-wrap">
        <span className="flex-1 text-sm font-bold min-w-28">{({ assistant: "المساعد", searchx: "Search X", studio: "الاستديو", themes: "القوالب والألوان", spaces: "المساحات الذكية", modes: "أوضاع الاستخدام", settings: "الإعدادات" } as any)[id] || id}</span>
        <button aria-label="تقديم" disabled={i === 0} onClick={() => { const o = [...v10.quickOrder]; [o[i - 1], o[i]] = [o[i], o[i - 1]]; p.updateV10({ quickOrder: o }); }} className="glass-soft px-2.5 py-1.5 text-xs disabled:opacity-40" style={{ borderRadius: 999 }}>↑</button>
        <button aria-label="تأخير" disabled={i === v10.quickOrder.length - 1} onClick={() => { const o = [...v10.quickOrder]; [o[i + 1], o[i]] = [o[i], o[i + 1]]; p.updateV10({ quickOrder: o }); }} className="glass-soft px-2.5 py-1.5 text-xs disabled:opacity-40" style={{ borderRadius: 999 }}>↓</button>
        <button onClick={() => { const h = v10.quickHidden || []; p.updateV10({ quickHidden: h.includes(id) ? h.filter((x: string) => x !== id) : [...h, id] }); p.showToast(h.includes(id) ? "أُظهر الإجراء" : "أُخفي الإجراء"); }}
          className="glass-soft px-3 py-1.5 text-xs" style={{ borderRadius: 999 }}>{(v10.quickHidden || []).includes(id) ? "إظهار" : "إخفاء"}</button>
      </div>
    ))}
    <Note11>افتح قائمة ⋮ في الترويسة لرؤية الترتيب الجديد فورًا.</Note11>
  </>));
  if (page === "v10:unnamed") {
    const unnamed = p.visible.filter((ph: Photo) => personPhotoCount(p.people, ph.id) === 0);
    return shell(`${unnamed.length} صورة غير معيّنة لأي شخص. لا نموذج وجوه في الويب — التعيين يدوي.`, card(<>
      <PhotoStrip11 list={unnamed} onOpen={p.onOpen} />
      <div className="flex flex-wrap gap-2">
        <button onClick={() => ctx.onTool?.("review")} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>مراجعة الوجوه</button>
        <button onClick={() => p.setSettingsPage("v11:faces")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>مراجعة غير المؤكدة 11.0</button>
      </div>
    </>));
  }
  if (page === "v10:aistudio") return shell("أدوات بقواعد محلية صادقة — ليست نماذج ذكاء اصطناعي.", card(<div className="flex flex-wrap gap-2">
    <button onClick={() => ctx.onTool?.("searchx")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>Search X</button>
    <button onClick={() => ctx.onTool?.("aicollections")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>AI Collections</button>
    <button onClick={() => ctx.onTool?.("inbox")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>Smart Inbox</button>
    <button onClick={() => p.setSettingsPage("v11:bestshot")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>Best Shot</button>
    <button onClick={p.onAssistant} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>المساعد المحلي</button>
  </div>));
  if (page === "v10:recipes") return shell("وصفات تعديل محفوظة من الاستديو.", card(<>
    {(v10.recipes || []).length === 0 ? <p className="text-sm opacity-80">لا وصفات بعد — احفظ تعديلًا كوصفة من الاستديو.</p>
      : (v10.recipes || []).map((r: any) => (
        <div key={r.id} className="glass-soft px-3.5 py-2.5 flex items-center gap-2">
          <span className="flex-1 text-sm font-bold">{r.name || "وصفة"}</span>
          <button aria-label="حذف الوصفة" onClick={() => { p.updateV10({ recipes: v10.recipes.filter((x: any) => x.id !== r.id) }); p.showToast("حُذفت الوصفة"); }} className="glass-soft p-2" style={{ borderRadius: 999 }}><Trash2 size={14} /></button>
        </div>))}
    <button onClick={() => ctx.onGoTab?.("studio")} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>فتح الاستديو</button>
  </>));
  if (page === "v10:oplog") return shell("آخر إجراءات المساعد والعمليات القابلة للتراجع.", card(<>
    <p className="text-sm">{v10.lastAction ? `آخر إجراء: ${v10.lastAction.label}` : "لا إجراء أخير مسجل."}</p>
    <p className="text-sm opacity-85">أدوات أخيرة: {(v10.recentTools || []).join("، ") || "لا شيء بعد"}</p>
    <button onClick={() => p.setSettingsPage("v11:errors")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>مركز الأخطاء</button>
  </>));
  if (page === "v10:guardian") return shell("Guardian: وضع الضيف والطوارئ وحماية الأصل — تنظيم واجهة بصدق، لا تشفير.", card(<>
    <Toggle11 on={v10.guardian10?.guest} label="وضع الضيف" sub="يخفي الخزنة من المكتبة أثناء العرض على آخرين" fn={() => { p.updateV10({ guardian10: { ...v10.guardian10, guest: !v10.guardian10.guest } }); p.showToast("حُدّث وضع الضيف"); }} />
    <Toggle11 on={v10.guardian10?.emergency} label="وضع الطوارئ" sub="يخفي صور الأشخاص المقفلين/المخفيين فورًا" fn={() => { p.updateV10({ guardian10: { ...v10.guardian10, emergency: !v10.guardian10.emergency } }); p.showToast("حُدّث وضع الطوارئ"); }} />
    <Toggle11 on={v10.guardian10?.shareNoLocation} label="مشاركة دون موقع" sub="التصدير الآمن يحذف بيانات الموقع افتراضيًا" fn={() => { p.updateV10({ guardian10: { ...v10.guardian10, shareNoLocation: !v10.guardian10.shareNoLocation } }); p.showToast("حُدّث إعداد المشاركة"); }} />
    <Toggle11 on={v10.guardian10?.originalProtection} label="حماية الأصل" sub="منع الحذف النهائي من سلة الاسترداد" fn={() => { p.updateV10({ guardian10: { ...v10.guardian10, originalProtection: !v10.guardian10.originalProtection } }); p.showToast("حُدّثت حماية الأصل"); }} />
  </>));
  if (page === "v10:storageintel") {
    const total = p.visible.reduce((a: number, x: Photo) => a + x.size, 0);
    return shell("ذكاء التخزين من بيانات المكتبة الفعلية.", card(<>
      <p className="text-sm">{p.visible.length} عنصر ظاهر · {total.toFixed(1)} MB · خزنة {p.vault.size} · سلة استرداد {p.hidden.size} · مشاريع {p.projects.length}</p>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => ctx.onGoAccount?.("duplicates")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>المكررة والتنظيف</button>
        <button onClick={() => p.setSettingsPage("v11:blurry")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>ضعيفة الجودة</button>
        <button onClick={() => ctx.onGoAccount?.("trash")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>سلة الاسترداد</button>
      </div>
    </>));
  }
  if (page === "v10:modes") return shell("أوضاع الاستخدام الستة — إعدادات كل وضع محفوظة ولا ميزة تُحذف.", card(<div className="flex flex-wrap gap-2">
    {["Luxury", "Professional", "AI", "Privacy", "Gallery", "Simple", "Lite"].map((m) => (
      <Chip11 key={m} on={v10.mode10 === m} label={m} fn={() => p.applyMode10(m)} />
    ))}
  </div>));
  if (page === "v10:continuity" || page === "v10:tablet") return shell("استمرارية الأجهزة وتجربة التابلت.", card(<>
    <p className="text-sm leading-7">على الشاشات ≥900px يتحول شريط التنقل إلى سكة جانبية زجاجية، وتبقى كل الصفحات والبيانات نفسها. لا مزامنة أجهزة حقيقية في معاينة الويب — السجلات المحفوظة تُستعاد عند إعادة فتح الرابط نفسه.</p>
    <button onClick={() => ctx.onGoAccount?.("devices")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>الأجهزة المتصلة</button>
  </>));
  return shell("رَوْنَق 11.0 — حدود المعاينة بصدق.", card(<>
    <p className="text-sm leading-7">{p.allThemes.length} قالبًا لونيًا · {MATERIALS.length} خامة زجاج · 18 طريقة عرض · 6 أوضاع استخدام. لا APK/AAB ولا ZIP ولا MediaStore ولا نموذج وجوه ولا فك RAW ولا تتبع فيديو بنموذج ولا تشفير في معاينة الويب؛ الميزات الاستدلالية موسومة كذلك.</p>
    <button onClick={() => p.setSettingsPage("v11:doctor")} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>تشغيل System Doctor</button>
  </>));
}

/* ---------- 11.0 pages ---------- */
function V11Page({ page, p, ctx }: any) {
  const v11 = ctx.v11 || DEF_V11;
  const upd = ctx.updateV11;
  const visible: Photo[] = ctx.visible || [];
  const [q, setQ] = useState("");
  const [typeF, setTypeF] = useState("all");
  const [qualF, setQualF] = useState("all");
  const [placeF, setPlaceF] = useState("");
  const [personF, setPersonF] = useState("");
  const [openStack, setOpenStack] = useState("");
  const [photoA, setPhotoA] = useState(visible[0]?.id || "p1");
  const [photoB, setPhotoB] = useState(visible[1]?.id || "p2");
  const [layerText, setLayerText] = useState("");
  const [doctor, setDoctor] = useState<any[]>(v11.doctorLast?.results || []);
  const [doctorBusy, setDoctorBusy] = useState(false);
  const [confirmRecovery, setConfirmRecovery] = useState(false);
  const [kfTime, setKfTime] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shell = (sub: string, children: any) => (
    <section><p className="text-sm opacity-85 leading-6">{sub}</p><div className="mt-3 space-y-3">{children}</div></section>
  );
  const card = (children: any) => <div className="glass p-4 space-y-3">{children}</div>;
  const grid = (list: Photo[]) => list.length === 0
    ? <p className="glass-soft px-4 py-3 text-sm">لا نتائج مطابقة.</p>
    : <PhotoGrid list={list} favs={ctx.favs} viewMode="classic" cols={3} featured={false} onOpen={ctx.onOpen} onMenu={ctx.onMenu} onFav={ctx.onFav} />;
  const photoSel = (val: string, set: any, label: string) => (
    <select value={val} onChange={(e) => set(e.target.value)} aria-label={label} className="glass-nav px-3 py-2.5 text-sm outline-none bg-transparent flex-1 min-w-40">
      {visible.map((ph) => <option key={ph.id} value={ph.id}>{ph.title}</option>)}
    </select>
  );
  const phA: Photo = visible.find((x) => x.id === photoA) || visible[0] || PHOTOS[0];
  const phB: Photo = visible.find((x) => x.id === photoB) || visible[1] || PHOTOS[1];
  const downloadCanvas = (canvas: HTMLCanvasElement, name: string) => {
    const a = document.createElement("a"); a.href = canvas.toDataURL("image/jpeg", .92); a.download = name; a.click();
    ctx.showToast("بدأ التنزيل");
  };
  const blendDownload = async (mode: string, opacity: number, split?: number) => {
    try {
      const [ia, ib] = await Promise.all([phA, phB].map(async (ph) => { const i = new Image(); i.src = ph.src; await i.decode(); return i; }));
      const c = document.createElement("canvas"); c.width = ia.naturalWidth; c.height = ia.naturalHeight;
      const g = c.getContext("2d")!; g.drawImage(ia, 0, 0);
      g.globalAlpha = opacity / 100; g.globalCompositeOperation = mode as any;
      if (split !== undefined) { g.beginPath(); g.rect(c.width * split / 100, 0, c.width, c.height); g.clip(); }
      g.drawImage(ib, 0, 0, c.width, c.height);
      downloadCanvas(c, `rawnaq-${page.slice(4)}.jpg`);
    } catch { ctx.showToast("تعذر التنزيل في هذه المعاينة"); }
  };

  if (page === "v11:deepsearch") {
    const places = [...new Set(visible.map((ph) => placeOf(ph, ctx.placeOverrides)))];
    const nq = norm(q);
    const results = visible.filter((ph) => {
      if (typeF === "photo" && ph.kind !== "photo") return false;
      if (typeF === "video" && ph.kind !== "video") return false;
      if (typeF === "fav" && !ctx.favs.has(ph.id)) return false;
      if (typeF === "edited" && !ph.edited) return false;
      if (qualF === "high" && ph.quality < 90) return false;
      if (qualF === "low" && ph.quality >= 60) return false;
      if (placeF && placeOf(ph, ctx.placeOverrides) !== placeF) return false;
      if (personF && !ctx.people.find((x: Person) => x.id === personF)?.photoIds.includes(ph.id)) return false;
      if (!nq) return true;
      const hay = norm([ph.title, ph.tags.join(" "), ph.album, ph.source, placeOf(ph, ctx.placeOverrides), ph.date,
        ...ctx.people.filter((x: Person) => x.photoIds.includes(ph.id)).map((x: Person) => x.name)].join(" "));
      return nq.split(" ").every((w) => hay.includes(w));
    });
    return shell("بحث عميق محلي دون إنترنت: نص ووسوم وأشخاص وألبومات وتاريخ ومكان ونوع وجودة — كلها من بيانات المكتبة على الجهاز.", <>
      <div className="glass-nav flex items-center gap-2 px-4 py-0.5">
        <Search size={18} className="shrink-0" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="مثال: بحر غروب 2026…" className="bg-transparent flex-1 py-3 outline-none text-sm min-w-0" aria-label="البحث العميق" />
        {q && <button aria-label="مسح" onClick={() => setQ("")}><X size={16} /></button>}
        <button onClick={() => { if (q.trim()) { upd({ deepRecent: [q.trim(), ...(v11.deepRecent || []).filter((x: string) => x !== q.trim())].slice(0, 8) }); ctx.showToast("حُفظ البحث في الأخيرة"); } }}
          className="glass-soft px-3 py-1.5 text-xs shrink-0" style={{ borderRadius: 999 }}>حفظ البحث</button>
      </div>
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {[["all", "الكل"], ["photo", "صور"], ["video", "فيديو"], ["fav", "مفضلة"], ["edited", "معدلة"]].map(([id, l]) => <Chip11 key={id} on={typeF === id} label={l} fn={() => setTypeF(id)} />)}
        {[["all", "أي جودة"], ["high", "جودة عالية"], ["low", "جودة منخفضة"]].map(([id, l]) => <Chip11 key={id} on={qualF === id} label={l} fn={() => setQualF(id)} />)}
        {places.map((pl) => <Chip11 key={pl} on={placeF === pl} label={pl} fn={() => setPlaceF(placeF === pl ? "" : pl)} />)}
      </div>
      {ctx.people.length > 0 && <div className="flex gap-1.5 flex-wrap">
        {ctx.people.map((pr: Person) => <Chip11 key={pr.id} on={personF === pr.id} label={pr.name} fn={() => setPersonF(personF === pr.id ? "" : pr.id)} />)}
      </div>}
      {(v11.deepRecent || []).length > 0 && <div className="flex gap-1.5 flex-wrap items-center"><span className="text-xs opacity-75">أخيرة:</span>
        {(v11.deepRecent || []).map((r: string) => <Chip11 key={r} label={r} fn={() => setQ(r)} />)}</div>}
      <p className="text-sm font-bold">{results.length} نتيجة</p>
      {grid(results)}
    </>);
  }
  if (page === "v11:stacks") {
    const stacks = stacksOf(visible, ctx.placeOverrides);
    return shell("تجميع المتشابهة بالمكان والوسم الرئيسي (قواعد محلية) — افتح المجموعة واختر الصورة المحفوظة Keeper.", <>
      {stacks.length === 0 ? <p className="glass-soft px-4 py-3 text-sm">لا مجموعات متشابهة بعد.</p> : stacks.map(({ key, list }) => {
        const keeperId = v11.stackKeeper?.[key] || ctx.stackMain?.[key] || [...list].sort((a, b) => bestShotScore(b, ctx.favs, ctx.ratings) - bestShotScore(a, ctx.favs, ctx.ratings))[0].id;
        const open = openStack === key;
        return (
          <div key={key} className="glass p-3.5">
            <div className="flex items-center gap-3 flex-wrap">
              <img src={(list.find((x) => x.id === keeperId) || list[0]).src} alt={key} className="w-16 h-16 object-cover shrink-0" style={{ borderRadius: 16 }} />
              <div className="flex-1 min-w-40"><p className="font-bold text-sm">{key}</p><p className="text-xs opacity-75">{list.length} صورة متشابهة · المحفوظة: {(list.find((x) => x.id === keeperId) || list[0]).title}</p></div>
              <button onClick={() => setOpenStack(open ? "" : key)} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>{open ? "إغلاق" : "توسيع المجموعة"}</button>
            </div>
            {open && <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-3 anim-rise">
              {list.map((ph) => (
                <div key={ph.id} className="relative overflow-hidden aspect-square" style={{ borderRadius: 16, outline: keeperId === ph.id ? "3px solid #fff" : "none", outlineOffset: 2 }}>
                  <button onClick={() => ctx.onOpen(ph.id)} className="block w-full h-full" aria-label={ph.title}>
                    <img src={ph.src} alt={ph.title} className="w-full h-full object-cover" style={{ objectPosition: ph.pos, filter: ph.base }} /></button>
                  <button onClick={() => { upd({ stackKeeper: { ...v11.stackKeeper, [key]: ph.id } }); ctx.setStackMain({ ...ctx.stackMain, [key]: ph.id }); ctx.showToast(`المحفوظة الآن: «${ph.title}»`); }}
                    className="absolute bottom-1.5 start-1.5 glass-soft px-2.5 py-1 text-[11px] text-white" style={{ borderRadius: 999 }}>
                    {keeperId === ph.id ? "Keeper ✓" : "اجعلها Keeper"}</button>
                </div>
              ))}
            </div>}
          </div>
        );
      })}
    </>);
  }
  if (page === "v11:bestshot") {
    const ranked = [...visible].map((ph) => ({ ph, score: bestShotScore(ph, ctx.favs, ctx.ratings) })).sort((a, b) => b.score - a.score);
    return shell("ترتيب استدلالي Heuristic من إشارات حقيقية متاحة: الجودة الوصفية والحجم والمفضلة والتعديل وتقييمك — ليس نموذج ذكاء اصطناعي ولا قياس حدة بكسل.", <>
      {ranked.slice(0, 6).map(({ ph, score }, i) => (
        <div key={ph.id} className="glass p-3 flex items-center gap-3 flex-wrap">
          <span className="font-display text-2xl w-8 text-center shrink-0">{i + 1}</span>
          <button onClick={() => ctx.onOpen(ph.id)} className="shrink-0" aria-label={ph.title}>
            <img src={ph.src} alt={ph.title} className="w-16 h-16 object-cover" style={{ borderRadius: 16, objectPosition: ph.pos, filter: ph.base }} /></button>
          <div className="flex-1 min-w-40">
            <p className="font-bold text-sm">{ph.title} · {score}/100</p>
            <p className="text-xs opacity-75">جودة {ph.quality}٪ · {ph.size} MB{ctx.favs.has(ph.id) ? " · مفضلة" : ""}{ph.edited ? " · معدلة" : ""}{ctx.ratings[ph.id] ? ` · تقييمك ${ctx.ratings[ph.id]}★` : ""}</p>
            <div className="h-2 rounded-full mt-1.5 overflow-hidden" style={{ background: "rgba(255,255,255,.15)" }}>
              <div className="h-full rounded-full" style={{ width: `${Math.min(100, score)}%`, background: "linear-gradient(to left,#fff,rgba(255,255,255,.4))" }} /></div>
          </div>
          <button onClick={() => ctx.onFav(ph.id)} className="glass-soft p-2.5 shrink-0" style={{ borderRadius: 999 }} aria-label="المفضلة">
            <Heart size={17} fill={ctx.favs.has(ph.id) ? "#fb7185" : "none"} color={ctx.favs.has(ph.id) ? "#fb7185" : "currentColor"} /></button>
        </div>
      ))}
    </>);
  }
  if (page === "v11:peoplepets") {
    const persons = ctx.people.filter((x: Person) => x.kind === "person");
    const pets = ctx.people.filter((x: Person) => x.kind === "pet");
    const shared = visible.filter((ph) => personPhotoCount(ctx.people, ph.id) >= 2);
    const block = (title: string, list: Person[], tool: string) => (
      <div>{card(<>
        <p className="font-bold flex items-center gap-2">{title} <span className="text-xs opacity-70 font-normal">{list.length}</span></p>
        {list.length === 0 ? <p className="text-sm opacity-80">لا شيء بعد — أضف وسمِّ وعيّن الصور يدويًا.</p> : (
          <div className="flex flex-wrap gap-2">{list.map((pr) => (
            <button key={pr.id} onClick={() => ctx.onOpenPerson(pr.id)} className="glass-soft ps-1.5 pe-4 py-1.5 flex items-center gap-2.5 text-sm" style={{ borderRadius: 999 }}>
              <PersonAvatar person={pr} size={38} />{pr.name}<span className="text-xs opacity-70">{pr.photoIds.length} صورة</span></button>
          ))}</div>)}
        <button onClick={() => ctx.onTool(tool)} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>إضافة</button>
      </>)}</div>
    );
    return shell("ألبومات مستقلة للأشخاص والحيوانات بتعيين يدوي محفوظ — لا تجميع وجوه تلقائي في الويب.", <>
      {block("الأشخاص", persons, "add-person")}
      {block("الحيوانات الأليفة", pets, "add-pet")}
      {card(<>
        <p className="font-bold">صور مشتركة بين شخصين فأكثر ({shared.length})</p>
        <PhotoStrip11 list={shared} onOpen={ctx.onOpen} />
        <button onClick={() => ctx.onTool("together")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>People Together</button>
      </>)}
    </>);
  }
  if (page === "v11:faces") {
    const unassigned = visible.filter((ph) => personPhotoCount(ctx.people, ph.id) === 0 && !(v11.reviewSkipped || []).includes(ph.id));
    const uncertain = visible.filter((ph) => personPhotoCount(ctx.people, ph.id) > 0 && ph.quality < 60 && !(v11.reviewConfirmed || []).includes(ph.id));
    const cur = unassigned[0];
    return shell("قائمة مراجعة غير المؤكدة: صور بلا تعيين، وتعيينات على صور منخفضة الجودة. تأكيدك أو رفضك يُحفظ — لا ثقة نموذج هنا لأن لا نموذج وجوه في الويب.", <>
      {ctx.people.filter((x: Person) => x.kind === "person").length === 0
        ? card(<><p className="text-sm">لا أشخاص بعد.</p><button onClick={() => ctx.onTool("add-person")} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>إضافة شخص</button></>)
        : !cur ? <p className="glass p-5 text-center font-bold">اكتملت مراجعة غير المعيّنة ({(v11.reviewSkipped || []).length} متخطاة).</p>
        : <div className="glass overflow-hidden" key={cur.id}>
            <img src={cur.src} alt={cur.title} className="w-full aspect-[16/10] object-cover" style={{ objectPosition: cur.pos, filter: cur.base }} />
            <div className="p-4">
              <p className="font-bold">{cur.title}</p>
              <p className="text-xs opacity-75">{cur.date} · {placeOf(cur, ctx.placeOverrides)} · متبقٍ {unassigned.length}</p>
              <p className="text-sm font-bold mt-3 mb-2">من يظهر؟ أكّد التعيين:</p>
              <div className="flex flex-wrap gap-2">
                {ctx.people.filter((x: Person) => x.kind === "person").map((pr: Person) => (
                  <button key={pr.id} onClick={() => ctx.onAssign(pr.id, cur.id)} className="glass-soft ps-1.5 pe-4 py-1.5 flex items-center gap-2.5 text-sm" style={{ borderRadius: 999 }}>
                    <PersonAvatar person={pr} size={36} />{pr.name}</button>
                ))}
                <button onClick={() => { upd({ reviewSkipped: [...(v11.reviewSkipped || []), cur.id] }); ctx.showToast("رُفض/تُخطي — يبقى غير معيّن"); }}
                  className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999, color: "#fda4af" }}>رفض — غير مؤكدة</button>
              </div>
            </div>
          </div>}
      {uncertain.length > 0 && card(<>
        <p className="font-bold text-sm">تعيينات تحتاج تأكيدًا (جودة منخفضة)</p>
        {uncertain.map((ph) => {
          const owners = ctx.people.filter((x: Person) => x.photoIds.includes(ph.id));
          return (
            <div key={ph.id} className="glass-soft px-3 py-2.5 flex items-center gap-3 flex-wrap">
              <img src={ph.src} alt={ph.title} className="w-12 h-12 object-cover shrink-0" style={{ borderRadius: 12 }} />
              <span className="flex-1 text-sm min-w-36">{ph.title} · جودة {ph.quality}٪ · {owners.map((x: Person) => x.name).join("، ")}</span>
              <button onClick={() => { upd({ reviewConfirmed: [...(v11.reviewConfirmed || []), ph.id] }); ctx.showToast("أُكّد التعيين"); }} className="glass-soft px-3 py-1.5 text-xs font-bold" style={{ borderRadius: 999 }}>تأكيد</button>
              <button onClick={async () => { for (const o of owners) await ctx.onSavePerson({ ...o, photoIds: o.photoIds.filter((id: string) => id !== ph.id) }); ctx.showToast("رُفض التعيين — الصورة باقية في المكتبة"); }}
                className="glass-soft px-3 py-1.5 text-xs" style={{ borderRadius: 999, color: "#fda4af" }}>رفض التعيين</button>
            </div>
          );
        })}
      </>)}
      {((v11.reviewSkipped || []).length > 0) && <button onClick={() => { upd({ reviewSkipped: [] }); ctx.showToast("أُعيدت المتخطاة إلى قائمة المراجعة"); }}
        className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>إعادة المتخطاة ({(v11.reviewSkipped || []).length})</button>}
    </>);
  }
  if (page === "v11:occasions") {
    const trips = tripsOf(visible, ctx.placeOverrides);
    return shell("تجميع تلقائي بقواعد التاريخ والمكان والوسوم: مناسبات معروفة ورحلات شهر+مكان.", <>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {EVENT_DEFS.map((ev) => {
          const list = visible.filter(ev.test);
          const name = ctx.eventNames[ev.key] || ev.name;
          return (
            <button key={ev.key} onClick={() => ctx.onOpenAlbum("event:" + ev.key, name)} className="relative overflow-hidden text-start" style={{ borderRadius: 20, opacity: list.length ? 1 : .55 }}>
              {list[0] && <img src={list[0].src} alt={name} className="w-full h-28 object-cover" style={{ objectPosition: list[0].pos, filter: list[0].base }} />}
              <span className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,.85), transparent 60%)" }} />
              <span className="absolute bottom-2.5 start-3 end-3 text-white"><span className="block font-bold text-sm">{name}</span>
                <span className="block text-xs opacity-85">{list.length} صورة</span></span>
            </button>
          );
        })}
      </div>
      <h2 className="font-bold px-1">عناقيد رحلات (شهر + مكان)</h2>
      {trips.map((trip) => (
        <button key={trip.key} onClick={() => ctx.onOpenAlbum("trip:" + trip.key, `رحلة ${trip.place}`)} className="glass-soft w-full px-3.5 py-2.5 flex items-center gap-3 text-start">
          <img src={trip.list[0].src} alt={trip.place} className="w-12 h-12 object-cover shrink-0" style={{ borderRadius: 12 }} />
          <span className="flex-1 min-w-0"><span className="block font-bold text-sm">رحلة {trip.place}</span>
            <span className="block text-xs opacity-75">{trip.month} · {trip.list.length} صورة</span></span>
          <ChevronLeft size={17} className="opacity-60" />
        </button>
      ))}
    </>);
  }
  if (page === "v11:photomap") {
    const byPlace = [...new Set(visible.map((ph) => placeOf(ph, ctx.placeOverrides)))].map((pl) => ({
      pl, list: visible.filter((ph) => placeOf(ph, ctx.placeOverrides) === pl),
    })).sort((a, b) => b.list.length - a.list.length);
    return shell("تجميع حسب أسماء الأماكن المتاحة في البيانات فقط. لا إحداثيات GPS في مكتبة المعاينة، لذا لا دبابيس ولا خريطة جغرافية — قائمة أماكن صادقة.", <>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {byPlace.map(({ pl, list }) => (
          <button key={pl} onClick={() => ctx.onOpenAlbum("place:" + pl, pl)} className="relative overflow-hidden text-start group" style={{ borderRadius: 20 }}>
            <img src={list[0].src} alt={pl} className="w-full h-32 object-cover group-hover:scale-110 transition duration-700" style={{ objectPosition: list[0].pos, filter: list[0].base }} />
            <span className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,.88), transparent 60%)" }} />
            <span className="absolute bottom-2.5 start-3 end-3 text-white">
              <span className="block font-bold flex items-center gap-1.5"><MapPin size={14} />{pl}</span>
              <span className="block text-xs opacity-85">{list.length} صورة · {[...new Set(list.map((x) => monthKey(x.date)))].join("، ")}</span></span>
          </button>
        ))}
      </div>
      <Note11>عدّل مكان أي صورة يدويًا من معلوماتها في العارض وستنتقل هنا فورًا.</Note11>
    </>);
  }
  if (page === "v11:documents") {
    const cats = OBJECT_CATS.filter((c) => ["مستندات", "فواتير", "مشتريات", "أجهزة إلكترونية"].includes(c.name));
    const shots = visible.filter((ph) => ph.source === "لقطات الشاشة" || ph.album === "لقطات الشاشة");
    return shell("تصنيف المستندات والفواتير بالوسوم والمصدر فقط — لا OCR ولا استخراج مبالغ في الويب، والأصفار تبقى أصفارًا بصدق.", <>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {cats.map((cat) => {
          const list = visible.filter((ph) => objectMatch(cat, ph));
          return (
            <button key={cat.name} onClick={() => ctx.onOpenAlbum("object:" + cat.name, cat.name)} className="glass-soft px-3 py-4 text-center" style={{ opacity: list.length ? 1 : .55 }}>
              <FileText size={20} className="mx-auto" />
              <span className="block font-bold text-sm mt-1.5">{cat.name}</span>
              <span className="block text-xs opacity-75">{list.length} عنصر</span>
            </button>
          );
        })}
      </div>
      {card(<>
        <p className="font-bold text-sm">لقطات الشاشة المرشحة كمستندات ({shots.length})</p>
        <PhotoStrip11 list={shots} onOpen={ctx.onOpen} />
        <button onClick={() => ctx.onOpenAlbum("source:لقطات الشاشة", "لقطات الشاشة")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>فتح ألبوم اللقطات</button>
      </>)}
    </>);
  }
  if (page === "v11:blurry") {
    const low = visible.filter((ph) => ph.quality < 60).sort((a, b) => a.quality - b.quality);
    const mid = visible.filter((ph) => ph.quality >= 60 && ph.quality < 75);
    return shell("اكتشاف استدلالي من حقل الجودة الوصفي المتاح — ليس قياس اهتزاز/حدة من البكسلات. لا حذف تلقائي أبدًا.", <>
      <p className="text-sm font-bold">{low.length} ضعيفة الجودة · {mid.length} متوسطة</p>
      {low.length === 0 ? <p className="glass-soft px-4 py-3 text-sm">لا صور ضعيفة الجودة في المكتبة الحالية.</p> : low.map((ph) => (
        <div key={ph.id} className="glass p-3 flex items-center gap-3 flex-wrap">
          <button onClick={() => ctx.onOpen(ph.id)} aria-label={ph.title} className="shrink-0">
            <img src={ph.src} alt={ph.title} className="w-16 h-16 object-cover" style={{ borderRadius: 16, objectPosition: ph.pos, filter: ph.base }} /></button>
          <div className="flex-1 min-w-40"><p className="font-bold text-sm">{ph.title}</p>
            <p className="text-xs opacity-75">جودة {ph.quality}٪ · {ph.size} MB · {ph.date}{ph.unclassified ? " · غير مصنفة" : ""}</p></div>
          <button onClick={() => ctx.onStudio({ photoId: ph.id, enhance: true })} className="glass-soft px-3.5 py-2 text-xs font-bold" style={{ borderRadius: 999 }}>تحسين في الاستديو</button>
          <button onClick={() => ctx.onMenu(ph.id)} className="glass-soft px-3.5 py-2 text-xs" style={{ borderRadius: 999 }}>خيارات</button>
        </div>
      ))}
    </>);
  }
  if (page === "v11:timeline") {
    const years = new Map<string, Map<string, Photo[]>>();
    [...visible].sort((a, b) => photoTime(b) - photoTime(a)).forEach((ph) => {
      const [y, m] = toEnDigits(ph.date).split("/");
      if (!years.has(y)) years.set(y, new Map());
      const ym = years.get(y)!; ym.set(m, [...(ym.get(m) || []), ph]);
    });
    return shell("خط زمني عمودي للذكريات بالسنة والشهر من تواريخ المكتبة الفعلية.", <>
      {[...years.entries()].map(([y, months]) => (
        <div key={y} className="relative ps-6">
          <span className="absolute start-[7px] top-2 bottom-2 w-0.5 rounded" style={{ background: "linear-gradient(rgba(255,255,255,.7),rgba(255,255,255,.12))" }} />
          <p className="font-display text-3xl relative"><span className="absolute -start-6 top-2.5 w-4 h-4 rounded-full" style={{ background: "radial-gradient(circle at 32% 28%,#fff,rgba(255,255,255,.3))", border: "1px solid #fff" }} />{y}</p>
          {[...months.entries()].map(([m, list]) => (
            <div key={m} className="mt-3">
              <p className="text-sm font-bold">{MONTH_NAMES[Number(m) - 1]?.[0] || m} {y} <span className="text-xs opacity-70 font-normal">· {list.length} صورة</span></p>
              <div className="mt-1.5"><PhotoStrip11 list={list} onOpen={ctx.onOpen} /></div>
            </div>
          ))}
        </div>
      ))}
      <button onClick={() => ctx.onPlay([...visible].sort((a, b) => photoTime(a) - photoTime(b)))} className="glass-soft px-4 py-2.5 text-sm font-bold flex gap-2 items-center" style={{ borderRadius: 999 }}>
        <Play size={15} /> فيلم الخط الزمني</button>
    </>);
  }
  if (page === "v11:raw") {
    const r = v11.raw;
    const filter = `brightness(${100 + r.exposure + r.shadows * .15 + r.highlights * .1}%) contrast(${r.contrast + r.clarity * .2 + r.dehaze * .25}%) saturate(${r.vibrance + r.dehaze * .2}%) sepia(${Math.max(0, r.temperature)}%) hue-rotate(${(r.temperature < 0 ? r.temperature * .4 : 0) + r.tint * .3}deg)`;
    const set = (k: string, v: number) => upd({ raw: { ...r, [k]: v } });
    return shell("محرر نغمات RAW-Style على الصورة المعروضة. فك ترميز ملفات RAW الحقيقية غير متاح في المتصفح — هذه منزلقات نغمة حقيقية على المعاينة وتُحفظ.", <>
      <div className="flex gap-2 flex-wrap">{photoSel(photoA, setPhotoA, "صورة RAW")}
        <button onClick={() => ctx.onStudio({ photoId: phA.id })} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>فتح في الاستديو</button></div>
      <div className="relative overflow-hidden" style={{ borderRadius: 24 }}>
        <img src={phA.src} alt={phA.title} className="w-full aspect-[16/10] object-cover" style={{ objectPosition: phA.pos, filter: `${phA.base} ${filter}` }} />
        <span className="absolute bottom-3 start-3 glass-nav px-3 py-1.5 text-xs text-white">{phA.title} · معاينة نغمة</span>
      </div>
      {card(<>
        {sliderRow("التعريض Exposure", r.exposure, -60, 60, (v) => set("exposure", v))}
        {sliderRow("التباين Contrast", r.contrast, 40, 170, (v) => set("contrast", v))}
        {sliderRow("الإضاءات Highlights", r.highlights, -60, 60, (v) => set("highlights", v))}
        {sliderRow("الظلال Shadows", r.shadows, -60, 80, (v) => set("shadows", v))}
        {sliderRow("الحرارة Temperature", r.temperature, -50, 60, (v) => set("temperature", v))}
        {sliderRow("الصبغة Tint", r.tint, -50, 50, (v) => set("tint", v))}
        {sliderRow("الوضوح Clarity", r.clarity, 0, 80, (v) => set("clarity", v))}
        {sliderRow("إزالة الضباب Dehaze", r.dehaze, 0, 80, (v) => set("dehaze", v))}
        {sliderRow("الحيوية Vibrance", r.vibrance, 0, 200, (v) => set("vibrance", v))}
        <button onClick={() => { upd({ raw: DEF_V11.raw }); ctx.showToast("أُعيدت نغمات RAW الافتراضية"); }} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>إعادة تعيين</button>
      </>)}
    </>);
  }
  if (page === "v11:layers") {
    const layers: any[] = v11.layers || [];
    const add = (kind: string, content: string) => {
      if (!content.trim()) return;
      upd({ layers: [...layers, { id: "layer-" + Date.now(), kind, content: content.trim(), opacity: 90, x: 50, y: kind === "text" ? 82 : 30 }] });
      setLayerText(""); ctx.showToast("أُضيفت طبقة");
    };
    const move = (i: number, d: number) => {
      const o = [...layers]; const j = i + d; if (j < 0 || j >= o.length) return;
      [o[i], o[j]] = [o[j], o[i]]; upd({ layers: o });
    };
    return shell("طبقات نص وملصق وشكل فوق الصورة: ترتيب وشفافية ومعاينة مدمجة وتنزيل مدمج فعلي عبر Canvas.", <>
      <div className="flex gap-2 flex-wrap">{photoSel(photoA, setPhotoA, "صورة الطبقات")}</div>
      <div className="relative overflow-hidden" style={{ borderRadius: 24 }}>
        <img src={phA.src} alt={phA.title} className="w-full aspect-[16/10] object-cover" style={{ objectPosition: phA.pos, filter: phA.base }} />
        {layers.map((l) => (
          <span key={l.id} className="absolute pointer-events-none" style={{
            left: `${l.x}%`, top: `${l.y}%`, transform: "translate(-50%,-50%)", opacity: l.opacity / 100,
            ...(l.kind === "shape"
              ? { width: 72, height: 72, borderRadius: l.content === "دائرة" ? 999 : 14, background: "rgba(255,255,255,.35)", border: "2px solid rgba(255,255,255,.85)", backdropFilter: "blur(3px)" }
              : { color: "#fff", fontWeight: 800, fontSize: l.kind === "sticker" ? 40 : 26, textShadow: "0 2px 14px #000", whiteSpace: "nowrap" }),
          }}>{l.kind === "shape" ? "" : l.content}</span>
        ))}
      </div>
      {card(<>
        <div className="flex gap-2 flex-wrap">
          <input value={layerText} onChange={(e) => setLayerText(e.target.value)} placeholder="نص الطبقة…" className="glass-nav flex-1 min-w-40 px-4 py-2.5 text-sm outline-none bg-transparent" aria-label="نص الطبقة" />
          <button onClick={() => add("text", layerText)} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>+ نص</button>
          {["★", "♥", "✦", "☾"].map((s) => <button key={s} onClick={() => add("sticker", s)} className="glass-soft w-11 h-11 text-lg" style={{ borderRadius: 999 }} aria-label={`ملصق ${s}`}>{s}</button>)}
          <button onClick={() => add("shape", "دائرة")} className="glass-soft px-3.5 py-2.5 text-sm" style={{ borderRadius: 999 }}>+ دائرة زجاجية</button>
          <button onClick={() => add("shape", "مربع")} className="glass-soft px-3.5 py-2.5 text-sm" style={{ borderRadius: 999 }}>+ مربع زجاجي</button>
        </div>
        {layers.length === 0 ? <p className="text-sm opacity-80">لا طبقات بعد.</p> : layers.map((l, i) => (
          <div key={l.id} className="glass-soft px-3 py-2.5 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="flex-1 text-sm font-bold min-w-28">{i + 1}. {l.kind === "text" ? "نص" : l.kind === "sticker" ? "ملصق" : "شكل"}: {l.content}</span>
              <button aria-label="رفع الطبقة" onClick={() => move(i, 1)} className="glass-soft px-2.5 py-1.5 text-xs" style={{ borderRadius: 999 }}>↑ للأمام</button>
              <button aria-label="خفض الطبقة" onClick={() => move(i, -1)} className="glass-soft px-2.5 py-1.5 text-xs" style={{ borderRadius: 999 }}>↓ للخلف</button>
              <button aria-label="حذف الطبقة" onClick={() => { upd({ layers: layers.filter((x) => x.id !== l.id) }); ctx.showToast("حُذفت الطبقة"); }} className="glass-soft p-2" style={{ borderRadius: 999 }}><Trash2 size={14} /></button>
            </div>
            {sliderRow("الشفافية", l.opacity, 10, 100, (v) => upd({ layers: layers.map((x) => x.id === l.id ? { ...x, opacity: v } : x) }))}
            {sliderRow("الموضع الأفقي", l.x, 5, 95, (v) => upd({ layers: layers.map((x) => x.id === l.id ? { ...x, x: v } : x) }))}
            {sliderRow("الموضع العمودي", l.y, 5, 95, (v) => upd({ layers: layers.map((x) => x.id === l.id ? { ...x, y: v } : x) }))}
          </div>
        ))}
        <button disabled={!layers.length} onClick={async () => {
          try {
            const img = new Image(); img.src = phA.src; await img.decode();
            const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
            const g = c.getContext("2d")!; g.drawImage(img, 0, 0);
            layers.forEach((l) => {
              g.globalAlpha = l.opacity / 100;
              const x = c.width * l.x / 100, y = c.height * l.y / 100;
              if (l.kind === "shape") {
                g.fillStyle = "rgba(255,255,255,.35)"; g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 4;
                g.beginPath();
                if (l.content === "دائرة") g.arc(x, y, c.width * .06, 0, Math.PI * 2); else g.rect(x - c.width * .06, y - c.width * .06, c.width * .12, c.width * .12);
                g.fill(); g.stroke();
              } else {
                g.fillStyle = "#fff"; g.textAlign = "center"; g.shadowColor = "rgba(0,0,0,.7)"; g.shadowBlur = 14;
                g.font = `800 ${Math.round(c.width * (l.kind === "sticker" ? .09 : .055))}px sans-serif`;
                g.fillText(l.content, x, y);
              }
            });
            downloadCanvas(c, "rawnaq-layers.jpg");
          } catch { ctx.showToast("تعذر الدمج في هذه المعاينة"); }
        }} className="glass-soft px-4 py-2.5 text-sm font-bold disabled:opacity-40" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>دمج وتنزيل Flatten</button>
      </>)}
    </>);
  }
  if (page === "v11:eraser") {
    const drawBase = async () => {
      const c = canvasRef.current; if (!c) return;
      const img = new Image(); img.src = phA.src; await img.decode().catch(() => {});
      c.width = 880; c.height = 550;
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    };
    return shell("ممحاة محدودة بصدق: فرشاة تمويه أو استنساخ إزاحي على Canvas — ليست إزالة عناصر بنموذج ذكاء. الأصل لا يتغير.", <>
      <div className="flex gap-2 flex-wrap">{photoSel(photoA, setPhotoA, "صورة الممحاة")}
        <button onClick={drawBase} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>تحميل الصورة على اللوحة</button></div>
      <canvas ref={canvasRef} width={880} height={550} aria-label="لوحة الممحاة"
        className="w-full touch-none" style={{ borderRadius: 24, background: "rgba(255,255,255,.08)", aspectRatio: "8/5" }}
        onPointerDown={(e) => { (e.target as any).setPointerCapture?.(e.pointerId); }}
        onPointerMove={(e) => {
          if (!e.buttons) return;
          const c = canvasRef.current; if (!c) return;
          const rect = c.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width * c.width;
          const y = (e.clientY - rect.top) / rect.height * c.height;
          const g = c.getContext("2d")!; const r = v11.eraser.brush;
          g.save(); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.clip();
          if (v11.eraser.mode === "clone") g.drawImage(c, x - r * 3, y - r, r * 2, r * 2, x - r, y - r, r * 2, r * 2);
          else { g.filter = "blur(14px)"; g.drawImage(c, 0, 0); g.filter = "none"; }
          g.restore();
        }} />
      {card(<>
        <div className="flex flex-wrap gap-2">
          {[["blur", "فرشاة تمويه"], ["clone", "استنساخ إزاحي"]].map(([id, l]) => (
            <Chip11 key={id} on={v11.eraser.mode === id} label={l} fn={() => upd({ eraser: { ...v11.eraser, mode: id } })} />
          ))}
        </div>
        {sliderRow("حجم الفرشاة", v11.eraser.brush, 12, 110, (v) => upd({ eraser: { ...v11.eraser, brush: v } }), "px")}
        <div className="flex flex-wrap gap-2">
          <button onClick={drawBase} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>إعادة اللوحة للأصل</button>
          <button onClick={() => canvasRef.current && downloadCanvas(canvasRef.current, "rawnaq-eraser.jpg")} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>تنزيل النتيجة</button>
        </div>
        <Note11>اسحب على اللوحة بعد تحميل الصورة. إزالة عناصر حقيقية تتطلب نموذج Inpainting في نسخة Android.</Note11>
      </>)}
    </>);
  }
  if (page === "v11:hdr" || page === "v11:focus") {
    const isHdr = page === "v11:hdr";
    const cfg = isHdr ? v11.hdr : v11.focus;
    return shell(isHdr
      ? "دمج تعريضين بمزج شفافية ووضع مزج حقيقيين على صورتين مختارتين — ليس محاذاة HDR من قوس تعريض RAW."
      : "دمج تركيز بمزج صورتين مع خط فصل قابل للضبط — ليس محاذاة عمق ميداني حقيقية.", <>
      <div className="flex gap-2 flex-wrap">{photoSel(photoA, setPhotoA, "الصورة الأولى")}{photoSel(photoB, setPhotoB, "الصورة الثانية")}</div>
      <div className="relative overflow-hidden" style={{ borderRadius: 24 }}>
        <img src={phA.src} alt={phA.title} className="w-full aspect-[16/10] object-cover" style={{ objectPosition: phA.pos, filter: phA.base }} />
        <img src={phB.src} alt={phB.title} className="absolute inset-0 w-full h-full object-cover" style={{
          objectPosition: phB.pos, filter: phB.base, opacity: cfg.opacity / 100,
          mixBlendMode: isHdr ? v11.hdr.blend : "normal",
          clipPath: isHdr ? undefined : `inset(0 0 0 ${v11.focus.split}%)`,
        }} />
        {!isHdr && <span className="absolute top-0 bottom-0 w-0.5 bg-white/90 pointer-events-none" style={{ left: `${v11.focus.split}%` }} />}
        <span className="absolute bottom-3 start-3 glass-nav px-3 py-1.5 text-xs text-white">{phA.title} + {phB.title}</span>
      </div>
      {card(<>
        {sliderRow(isHdr ? "قوة الدمج" : "شفافية الثانية", cfg.opacity, 0, 100, (v) => upd(isHdr ? { hdr: { ...v11.hdr, opacity: v } } : { focus: { ...v11.focus, opacity: v } }))}
        {isHdr
          ? <div className="flex flex-wrap gap-2">{[["screen", "Screen تفتيح"], ["overlay", "Overlay تباين"], ["soft-light", "Soft Light"], ["normal", "مزج عادي"]].map(([id, l]) => (
              <Chip11 key={id} on={v11.hdr.blend === id} label={l} fn={() => upd({ hdr: { ...v11.hdr, blend: id } })} />))}</div>
          : sliderRow("خط الفصل", v11.focus.split, 0, 100, (v) => upd({ focus: { ...v11.focus, split: v } }))}
        <button onClick={() => blendDownload(isHdr ? v11.hdr.blend : "source-over", cfg.opacity, isHdr ? undefined : v11.focus.split)}
          className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>دمج وتنزيل</button>
      </>)}
    </>);
  }
  if (page === "v11:video") {
    const videos = visible.filter((ph) => ph.kind === "video");
    const vid = videos.find((x) => x.id === photoA) || videos[0] || phA;
    const markers: any[] = v11.trackMarkers || [];
    const kfs: any[] = v11.keyframes || [];
    const aspects: Record<string, string> = { "9:16": "9/16", "16:9": "16/9", "1:1": "1/1", "4:5": "4/5", "21:9": "21/9" };
    return shell("أدوات فيديو بحالة قدرة صادقة: لا نموذج تتبع ولا مسار صوت في المعاينة؛ العلامات والإطارات المفتاحية وإعادة التأطير تعمل فعليًا كبيانات ومعاينة.", <>
      <div className="flex gap-2 flex-wrap">
        <select value={vid.id} onChange={(e) => setPhotoA(e.target.value)} aria-label="اختر فيديو" className="glass-nav px-3 py-2.5 text-sm outline-none bg-transparent flex-1 min-w-40">
          {(videos.length ? videos : visible).map((ph) => <option key={ph.id} value={ph.id}>{ph.title}{ph.duration ? ` · ${ph.duration}` : ""}</option>)}
        </select>
      </div>
      {card(<>
        <p className="font-bold text-sm flex gap-2 items-center"><Crop size={16} /> Smart Reframe — إعادة تأطير</p>
        <div className="flex flex-wrap gap-2">{Object.keys(aspects).map((a) => (
          <Chip11 key={a} on={v11.reframe === a} label={a} fn={() => { upd({ reframe: a }); ctx.showToast(`إطار ${a}`); }} />))}</div>
        <div className="relative overflow-hidden mx-auto" style={{ borderRadius: 20, aspectRatio: aspects[v11.reframe] || "9/16", maxHeight: 420, width: v11.reframe === "9:16" || v11.reframe === "4:5" ? 236 : "100%" }}>
          <img src={vid.src} alt={vid.title} className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: vid.pos, filter: vid.base }} />
          <span className="absolute bottom-2 start-2 glass-nav px-2.5 py-1 text-[11px] text-white">{vid.title} · {v11.reframe}</span>
        </div>
      </>)}
      {card(<>
        <p className="font-bold text-sm">تتبع العناصر — علامات يدوية (لا نموذج تتبع في الويب)</p>
        <div className="relative overflow-hidden cursor-crosshair" style={{ borderRadius: 20 }}
          onClick={(e) => {
            const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
            const x = Math.round((e.clientX - r.left) / r.width * 100), y = Math.round((e.clientY - r.top) / r.height * 100);
            upd({ trackMarkers: [...markers, { id: "mk-" + Date.now(), photoId: vid.id, x, y, at: kfTime }] });
            ctx.showToast(`علامة تتبع عند ${x}٪، ${y}٪ — ثانية ${kfTime}`);
          }}>
          <img src={vid.src} alt={vid.title} className="w-full aspect-[16/9] object-cover pointer-events-none" style={{ objectPosition: vid.pos, filter: vid.base }} />
          {markers.filter((m) => m.photoId === vid.id).map((m, i) => (
            <span key={m.id} className="absolute w-7 h-7 grid place-items-center text-[11px] font-bold text-white pointer-events-none"
              style={{ left: `${m.x}%`, top: `${m.y}%`, transform: "translate(-50%,-50%)", borderRadius: 999, border: "2px solid #fff", background: "rgba(0,0,0,.35)", backdropFilter: "blur(3px)" }}>{i + 1}</span>
          ))}
        </div>
        <Note11>اضغط على الإطار لوضع علامة. التتبع التلقائي عبر الإطارات يتطلب نموذج كشف/تتبع في Android.</Note11>
        {markers.length > 0 && <button onClick={() => { upd({ trackMarkers: [] }); ctx.showToast("مُسحت علامات التتبع"); }} className="glass-soft px-3.5 py-2 text-xs" style={{ borderRadius: 999 }}>مسح العلامات ({markers.length})</button>}
      </>)}
      {card(<>
        <p className="font-bold text-sm flex gap-2 items-center"><Film size={16} /> Video Keyframes</p>
        {sliderRow("الزمن (ثانية)", kfTime, 0, 60, setKfTime, "s")}
        <div className="relative h-8 rounded-full" style={{ background: "rgba(255,255,255,.12)" }}>
          {kfs.map((k) => <span key={k.id} className="absolute top-1/2 w-3.5 h-3.5 rotate-45 bg-white" style={{ left: `${k.at / 60 * 100}%`, transform: "translate(-50%,-50%) rotate(45deg)", borderRadius: 3 }} title={`${k.at}s`} />)}
          <span className="absolute top-0 bottom-0 w-0.5 bg-white/80" style={{ left: `${kfTime / 60 * 100}%` }} />
        </div>
        <button onClick={() => { upd({ keyframes: [...kfs, { id: "kf-" + Date.now(), at: kfTime, scale: 100, opacity: 100 }].sort((a, b) => a.at - b.at) }); ctx.showToast(`إطار مفتاحي عند ${kfTime} ثانية`); }}
          className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>+ إطار مفتاحي عند {kfTime}s</button>
        {kfs.map((k) => (
          <div key={k.id} className="glass-soft px-3 py-2.5 flex items-center gap-2 flex-wrap">
            <span className="text-sm font-bold w-14">{k.at}s</span>
            <span className="text-xs opacity-80 flex-1">حجم {k.scale}٪ · شفافية {k.opacity}٪</span>
            <button onClick={() => upd({ keyframes: kfs.map((x) => x.id === k.id ? { ...x, scale: Math.min(200, x.scale + 10) } : x) })} className="glass-soft px-2.5 py-1.5 text-xs" style={{ borderRadius: 999 }}>حجم +</button>
            <button aria-label="حذف الإطار المفتاحي" onClick={() => upd({ keyframes: kfs.filter((x) => x.id !== k.id) })} className="glass-soft p-2" style={{ borderRadius: 999 }}><Trash2 size={14} /></button>
          </div>
        ))}
      </>)}
      {card(<>
        <p className="font-bold text-sm">تنظيف صوت الفيديو — تفضيلات محفوظة</p>
        {sliderRow("خفض الضوضاء", v11.audio.noise, 0, 100, (v) => upd({ audio: { ...v11.audio, noise: v } }))}
        {sliderRow("وضوح الصوت البشري", v11.audio.voice, 0, 100, (v) => upd({ audio: { ...v11.audio, voice: v } }))}
        {sliderRow("كسب الصوت Gain", v11.audio.gain, -12, 12, (v) => upd({ audio: { ...v11.audio, gain: v } }), "dB")}
        <Note11>لا مسار صوت قابل للمعالجة في معاينة الويب؛ تُحفظ التفضيلات وتُطبق عند توفر معالج صوت في Android. لن ندّعي تنظيفًا لم يحدث.</Note11>
      </>)}
    </>);
  }
  if (page === "v11:passport") {
    const pp = v11.passport;
    const sizes: Record<string, [number, number]> = { "35×45": [413, 531], "40×60": [472, 709], "51×51": [602, 602], "33×48": [390, 567] };
    return shell("صورة هوية: مقاسات قياسية وخلفية وتكبير وموضع ودليل وجه — معاينة وتنزيل فعليان، والقبول الرسمي يبقى لجهة الإصدار.", <>
      <div className="flex gap-2 flex-wrap">{photoSel(photoA, setPhotoA, "صورة الهوية")}</div>
      <div className="flex justify-center">
        <div className="relative overflow-hidden" style={{ width: 220, aspectRatio: `${sizes[pp.size][0]}/${sizes[pp.size][1]}`, borderRadius: 14, background: pp.bg, border: "1px solid rgba(255,255,255,.6)" }}>
          <img src={phA.src} alt={phA.title} className="absolute inset-0 w-full h-full object-cover"
            style={{ objectPosition: `50% ${pp.y}%`, transform: `scale(${pp.zoom / 100})`, filter: phA.base }} />
          <span className="absolute pointer-events-none" style={{ inset: "12% 22% 30%", border: "2px dashed rgba(255,255,255,.85)", borderRadius: "50%", boxShadow: "0 0 0 1px rgba(0,0,0,.35)" }} />
          <span className="absolute bottom-1.5 inset-x-0 text-center text-[10px] font-bold" style={{ color: pp.bg === "#FFFFFF" ? "#333" : "#fff", textShadow: "0 1px 4px rgba(0,0,0,.4)" }}>{pp.size} مم</span>
        </div>
      </div>
      {card(<>
        <div className="flex flex-wrap gap-2">{Object.keys(sizes).map((s) => (
          <Chip11 key={s} on={pp.size === s} label={`${s} مم`} fn={() => upd({ passport: { ...pp, size: s } })} />))}</div>
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-sm font-bold">الخلفية:</span>
          {[["#FFFFFF", "بيضاء"], ["#DCE9F5", "زرقاء فاتحة"], ["#E8E8E8", "رمادية"], ["#1E3A8A", "كحلية"]].map(([c, l]) => (
            <button key={c} onClick={() => upd({ passport: { ...pp, bg: c } })} aria-label={`خلفية ${l}`} className="w-10 h-10 rounded-full"
              style={{ background: c, border: "1px solid rgba(255,255,255,.7)", outline: pp.bg === c ? "2px solid #fff" : "none", outlineOffset: 2 }} />
          ))}
          <input type="color" value={pp.bg} onChange={(e) => upd({ passport: { ...pp, bg: e.target.value.toUpperCase() } })} aria-label="لون خلفية مخصص" />
        </div>
        {sliderRow("التكبير", pp.zoom, 60, 220, (v) => upd({ passport: { ...pp, zoom: v } }))}
        {sliderRow("الموضع العمودي", pp.y, 0, 100, (v) => upd({ passport: { ...pp, y: v } }))}
        <button onClick={async () => {
          try {
            const img = new Image(); img.src = phA.src; await img.decode();
            const [w, h] = sizes[pp.size];
            const c = document.createElement("canvas"); c.width = w; c.height = h;
            const g = c.getContext("2d")!; g.fillStyle = pp.bg; g.fillRect(0, 0, w, h);
            const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * pp.zoom / 100;
            const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
            g.drawImage(img, (w - dw) / 2, (h - dh) * pp.y / 100, dw, dh);
            downloadCanvas(c, `rawnaq-passport-${pp.size}.jpg`);
          } catch { ctx.showToast("تعذر التنزيل في هذه المعاينة"); }
        }} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>تنزيل صورة الهوية</button>
        <Note11>الخلفية تُرسم خلف الصورة المقصوصة؛ إزالة خلفية حقيقية بنموذج غير متاحة في الويب.</Note11>
      </>)}
    </>);
  }
  if (page === "v11:doctor") {
    const run = async () => {
      setDoctorBusy(true);
      const out: any[] = [];
      const t0 = performance.now();
      const routes = [...TABS.map((t) => t.id), ...ACCOUNT_SECTIONS.map((s) => s.id), ...ALL_SETTING_ROWS().map((r) => r.id)];
      out.push({ name: "التنقل والمسارات", status: "pass", detail: `${TABS.length} أقسام رئيسية · ${ACCOUNT_SECTIONS.length} مجموعة إعدادات · ${ALL_SETTING_ROWS().length} صفحة فرعية معرّفة، وحسابي يفتح بحالة محلية فقط` });
      out.push({ name: "تحميل الإعدادات", status: ctx.settingsLoaded ? "pass" : "warn", detail: ctx.settingsLoaded ? "حُمّلت أو استُخدمت الافتراضيات بأمان دون حجب الواجهة" : "لم يكتمل التحميل بعد — الافتراضيات تعمل" });
      try {
        const rec = await createRec("rawnaq_doctor", { at: new Date().toISOString(), check: "write-test" });
        await deleteRec("rawnaq_doctor", rec.id);
        out.push({ name: "قاعدة السجلات (كتابة/حذف)", status: "pass", detail: "أُنشئ سجل فحص وحُذف فعليًا عبر records API" });
      } catch (e: any) {
        out.push({ name: "قاعدة السجلات (كتابة/حذف)", status: "warn", detail: `غير متاحة في هذه المعاينة (${e?.message || "خطأ"}) — الحفظ الدائم يعمل بعد النشر` });
      }
      const val = validateThemes11(ctx.allThemes);
      out.push({ name: "القوالب والتحقق الذكي", status: val.dup.length || val.missing.length || val.dupIds.length ? "fail" : "pass",
        detail: `${val.total} قالبًا (الهدف 120 + مخصصة) · مكرر: ${val.dup.join("، ") || "لا شيء"} · ألوان ناقصة: ${val.missing.length} · معرفات مكررة: ${val.dupIds.length}` });
      const matNames = MATERIALS.map((m) => m.name);
      out.push({ name: "خامات الزجاج", status: MATERIALS.length === 44 && new Set(matNames).size === 44 ? "pass" : "warn",
        detail: `${MATERIALS.length} خامة (الهدف 44) · فريدة: ${new Set(matNames).size}` });
      out.push({ name: "المكتبة", status: visible.length ? "pass" : "warn",
        detail: `${visible.length} عنصر ظاهر · ${visible.filter((x) => x.kind === "video").length} فيديو · ${ctx.favs.size} مفضلة · ${ctx.people.length} شخص/حيوان · ${ctx.projects.length} مشروع` });
      out.push({ name: "الحماية", status: "warn", detail: `خزنة ${ctx.vault.size} · سلة ${ctx.hidden.size} · قفل تنظيمي فقط — لا تشفير ولا بصمة في الويب` });
      out.push({ name: "نماذج الذكاء", status: "warn", detail: "لا نماذج مثبتة في الويب؛ البحث والتصنيف قواعد محلية موسومة بصدق" });
      const s0 = performance.now();
      parseSearchX("صور البحر بالغروب", visible, ctx.people, ctx.favs, ctx.placeOverrides);
      const searchMs = Math.max(1, Math.round(performance.now() - s0));
      out.push({ name: "الأداء", status: searchMs < 120 ? "pass" : "warn", detail: `بحث محلي كامل في ${searchMs}ms · فحص كامل في ${Math.round(performance.now() - t0)}ms · وضع الأداء ${ctx.perf}` });
      out.push({ name: "الأخطاء المسجلة", status: (v11.errors || []).length ? "warn" : "pass", detail: `${(v11.errors || []).length} خطأ في مركز الأخطاء` });
      setDoctor(out);
      upd({ doctorLast: { at: new Date().toISOString(), results: out } });
      setDoctorBusy(false);
      ctx.showToast("اكتمل فحص System Doctor");
    };
    const badge = (s: string) => s === "pass" ? ["ناجح", "#6fe3c1"] : s === "warn" ? ["تنبيه", "#ffd97a"] : ["فاشل", "#fda4af"];
    return shell("فحص فعلي للتنقل والإعدادات وقاعدة السجلات والقوالب والخامات والمكتبة والحماية والأداء — نتائج حقيقية لا تجميلية.", <>
      <button onClick={run} disabled={doctorBusy} className="glass-soft px-5 py-3 text-sm font-bold flex gap-2 items-center disabled:opacity-50" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>
        <Stethoscope size={17} /> {doctorBusy ? "جارٍ الفحص…" : "تشغيل الفحص الكامل"}</button>
      {v11.doctorLast?.at && <p className="text-xs opacity-75">آخر فحص: {String(v11.doctorLast.at).slice(0, 16).replace("T", " ")}</p>}
      {doctor.length === 0
        ? <p className="glass-soft px-4 py-3 text-sm">لم يُشغّل الفحص بعد في هذه الجلسة.</p>
        : doctor.map((r) => { const [label, color] = badge(r.status); return (
          <div key={r.name} className="glass p-3.5 flex items-start gap-3">
            <span className="glass-soft px-3 py-1.5 text-xs font-bold shrink-0" style={{ borderRadius: 999, color }}>{label}</span>
            <div className="min-w-0"><p className="font-bold text-sm">{r.name}</p>
              <p className="text-xs opacity-85 leading-5 [overflow-wrap:anywhere]">{r.detail}</p></div>
          </div>); })}
      {card(<>
        <p className="font-bold text-sm">Smart Theme Validation — تفاصيل</p>
        <p className="text-sm leading-7">{ctx.allThemes.length} قالبًا · عائلات لونية محسوبة من اللون الأساسي الفعلي · الجديد 11.0: {NEW_THEMES_11.map(([n]) => n).join("، ")}.</p>
        <div className="flex flex-wrap gap-1.5">
          {NEW_THEMES_11.map(([n]) => { const th = ctx.allThemes.find((x: Theme) => x.name === n); return th ? (
            <button key={n} onClick={() => ctx.applyTheme(th)} className="glass-soft ps-1.5 pe-3 py-1.5 text-xs flex items-center gap-2" style={{ borderRadius: 999 }}>
              <span className="w-6 h-6 rounded-full shrink-0" style={{ background: `radial-gradient(circle at 32% 28%, ${th.light}, ${th.primary} 60%, ${th.bg})`, border: "1px solid rgba(255,255,255,.7)" }} />
              <span dir="ltr">{n}</span></button>) : null; })}
        </div>
        <p className="text-sm font-bold pt-1">الخامات الجديدة 11.0 ({MATERIALS.length} إجمالًا)</p>
        <div className="flex flex-wrap gap-1.5">
          {MATERIALS.slice(-6).map((m) => (
            <button key={m.name} onClick={() => { ctx.setMaterial(m); ctx.showToast(`خامة ${m.ar} — القالب اللوني كما هو`); }}
              className="glass-soft px-3.5 py-2 text-xs" style={{ borderRadius: 999, background: ctx.material.name === m.name ? "rgba(255,255,255,.34)" : undefined }}>
              {m.ar} · <span dir="ltr">{m.name}</span></button>
          ))}
        </div>
      </>)}
    </>);
  }
  if (page === "v11:safemode") return shell("تصميم مسطح بسيط عند تعطل محرك الزجاج أو القوالب — كل التنقل والميزات تبقى تعمل.", card(<>
    <Toggle11 on={v11.safeMode} label="الوضع الآمن Safe Mode" sub="إيقاف الزجاج والتمويه والحركة، أسطح صلبة وقالب افتراضي بصريًا"
      fn={() => { upd({ safeMode: !v11.safeMode }); ctx.showToast(!v11.safeMode ? "فُعّل الوضع الآمن" : "عاد الزجاج السائل"); }} />
    <p className="text-sm leading-7">الأخطاء المسجلة: {(v11.errors || []).length}. يُقترح الوضع الآمن تلقائيًا في قائمة حسابي عند تسجيل ٣ أخطاء فأكثر.</p>
    <div className="flex flex-wrap gap-2">
      <button onClick={() => p.setSettingsPage("v11:errors")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>مركز الأخطاء</button>
      <button onClick={() => p.setSettingsPage("v11:recovery")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>استعادة الإعدادات</button>
    </div>
  </>));
  if (page === "v11:recovery") return shell("استعادة إعدادات التصميم والتنقل فقط — دون حذف الصور أو الألبومات أو الخزنة أو الأشخاص أو المفضلة.", card(<>
    <p className="text-sm leading-7">سيُعاد: قالب Sapphire، خامة Pure Liquid Glass، إعدادات الزجاج وشريط التنقل، التخطيط والخط والحركة، الوضع الداكن، طريقة العرض Classic بـ٣ أعمدة. لن يُمس: {visible.length} صورة ظاهرة، خزنة {ctx.vault.size}، {ctx.people.length} شخص/حيوان، {ctx.favs.size} مفضلة.</p>
    {!confirmRecovery
      ? <button onClick={() => setConfirmRecovery(true)} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}>استعادة إعدادات التصميم والتنقل</button>
      : <div className="flex gap-2 flex-wrap">
          <button onClick={() => { ctx.settingsRecovery11(); setConfirmRecovery(false); }} className="px-4 py-2.5 text-sm font-bold text-white" style={{ borderRadius: 999, background: "rgba(53,76,182,.75)" }}>تأكيد الاستعادة</button>
          <button onClick={() => setConfirmRecovery(false)} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>إلغاء</button>
        </div>}
  </>));
  if (page === "v11:errors") {
    const errors: any[] = v11.errors || [];
    const report = [
      "RAWNAQ 11.0 — تقرير تشخيصي (دون بيانات شخصية)",
      `الوقت: ${new Date().toISOString()}`,
      `القوالب: ${ctx.allThemes.length} · الخامات: ${MATERIALS.length} · المكتبة: ${visible.length} · الوضع الآمن: ${v11.safeMode ? "مفعّل" : "معطّل"}`,
      `الأخطاء: ${errors.length}`,
      ...errors.map((e) => `- [${e.at}] ${e.where}: ${e.message}`),
    ].join("\n");
    return shell("أخطاء التشغيل والتنقل الفعلية الملتقطة مع وقتها — تصدير تقرير منزوع البيانات الشخصية.", <>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => {
          const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
          const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "rawnaq-diagnostic.txt"; a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 4000); ctx.showToast("نُزّل التقرير التشخيصي");
        }} className="glass-soft px-4 py-2.5 text-sm font-bold flex gap-2 items-center" style={{ borderRadius: 999, background: "rgba(255,255,255,.3)" }}><Download size={15} /> تصدير التقرير</button>
        <button disabled={!errors.length} onClick={() => { upd({ errors: [] }); ctx.showToast("مُسح سجل الأخطاء"); }}
          className="glass-soft px-4 py-2.5 text-sm disabled:opacity-40" style={{ borderRadius: 999 }}>مسح السجل</button>
        <button onClick={() => p.setSettingsPage("v11:doctor")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>System Doctor</button>
      </div>
      {errors.length === 0
        ? <p className="glass p-5 text-center font-bold">لا أخطاء مسجلة — التنقل والإعدادات سليمة في هذه الجلسة.</p>
        : errors.map((e, i) => (
          <div key={i} className="glass p-3.5">
            <p className="text-xs opacity-75" dir="ltr" style={{ textAlign: "start" }}>{String(e.at).slice(0, 19).replace("T", " ")} · {e.where}</p>
            <p className="text-sm mt-1 [overflow-wrap:anywhere]">{e.message}</p>
          </div>
        ))}
      <textarea readOnly value={report} rows={6} dir="ltr" aria-label="نص التقرير التشخيصي" onFocus={(e) => e.target.select()}
        className="glass-soft w-full px-3 py-2 text-xs outline-none bg-transparent" />
    </>);
  }
  return shell("صفحة 11.0", card(<p className="text-sm">اختر صفحة من قائمة حسابي.</p>));
}

/* ---------- settings sub-pages host (the missing SettingsHub) ---------- */
function SettingsHub(p: any) {
  const ctx = p.ctx || {};
  const page = p.settingsPage || "";
  const custom = () => {
    const card = (children: any) => <div className="glass p-4 space-y-3 mb-4">{children}</div>;
    const go = (id: string) => p.onGoAccount(id);
    switch (page) {
      case "appearance": return card(<>
        <Toggle11 on={p.lightMode} label="الوضع الفاتح اللؤلؤي" sub="بديل الأسود AMOLED" fn={() => { p.setLightMode(!p.lightMode); p.showToast(!p.lightMode ? "وضع فاتح" : "أسود AMOLED"); }} />
        <Toggle11 on={!!ctx.v11?.safeMode} label="الوضع الآمن Safe Mode" sub="تصميم مسطح دون زجاج" fn={() => go("v11:safemode")} />
        <p className="text-sm">القالب الحالي <span dir="ltr">{p.theme.name}</span> × خامة {p.material.ar} — اللون والزجاج مستقلان دائمًا.</p>
      </>);
      case "people": case "pets": case "facegroup": return card(<>
        <p className="text-sm leading-7">{p.people.filter((x: Person) => x.kind === (page === "pets" ? "pet" : "person")).length} {page === "pets" ? "حيوان أليف" : "شخص"} بألبومات مستقلة. تجميع الوجوه التلقائي غير متاح في الويب (لا نموذج بصمات) — التعيين يدوي ويُحفظ محليًا.</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => go("v11:peoplepets")} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>ألبومات الأشخاص والحيوانات</button>
          <button onClick={() => go("v11:faces")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>مراجعة غير المؤكدة</button>
          <button onClick={() => p.onTool(page === "pets" ? "add-pet" : "add-person")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>إضافة</button>
        </div>
      </>);
      case "places": return card(<>
        <p className="text-sm">أماكن المكتبة من البيانات المتاحة — لا إحداثيات GPS في المعاينة.</p>
        <button onClick={() => go("v11:photomap")} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>خريطة الصور Photo Map</button>
      </>);
      case "albumsorg": case "autoclassify": return card(<>
        <p className="text-sm leading-7">تنظيم وتصنيف بقواعد الوسوم والمصدر والمكان والتاريخ — أعداد حقيقية من المكتبة.</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => p.onGoTab("albums")} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>فتح الألبومات</button>
          <button onClick={() => go("v11:stacks")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>Smart Stack</button>
          <button onClick={() => go("v11:documents")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>المستندات والفواتير</button>
        </div>
      </>);
      case "sources": return card(<SourceOrganizer visible={p.visible} rules={p.sourceRules || {}} setRules={p.setSourceRules} onOpenAlbum={p.onOpenAlbum} showToast={p.showToast} />);
      case "photoview": return card(<>
        <p className="text-sm font-bold">طريقة عرض الشبكة (18 طريقة)</p>
        <div className="flex flex-wrap gap-1.5">{VIEW_MODES.map((m) => (
          <Chip11 key={m.id} on={p.viewMode === m.id} label={m.label} fn={() => { p.setViewMode(m.id); p.showToast(`عرض ${m.label}`); }} />))}</div>
        {sliderRow("الأعمدة", p.cols, 2, 5, (v) => p.setCols(Math.round(v)), "")}
        <button onClick={() => p.onGoTab("photos")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>معاينة في الصور</button>
      </>);
      case "videoview": {
        const vids = p.visible.filter((x: Photo) => x.kind === "video");
        return card(<>
          <p className="text-sm">{vids.length} فيديو في المكتبة.</p>
          <PhotoStrip11 list={vids} onOpen={p.onOpen} label={(ph: Photo) => `${ph.title} ${ph.duration || ""}`} />
          <button onClick={() => go("v11:video")} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>أدوات الفيديو 11.0</button>
        </>);
      }
      case "memories": return card(<>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => p.onGoTab("memories")} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>فتح الذكريات</button>
          <button onClick={() => go("v11:timeline")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>الخط الزمني العمودي</button>
          <button onClick={() => go("v11:occasions")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>المناسبات</button>
        </div>
      </>);
      case "favorites": return card(<>
        <p className="text-sm">{p.favs.size} صورة مفضلة.</p>
        <button onClick={() => p.onOpenAlbum("favorites", "المفضلة")} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>فتح المفضلة</button>
      </>);
      case "assistant": case "smartsearch": return card(<>
        <p className="text-sm leading-7">مساعد وبحث بقواعد عربية محلية دون إنترنت — ليس نموذج ذكاء اصطناعي.</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={p.onOpenChat} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>فتح المساعد</button>
          <button onClick={() => go("v11:deepsearch")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>Deep Search</button>
          <button onClick={() => p.onTool("searchx")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>Search X</button>
        </div>
      </>);
      case "photoanalysis": case "videoanalysis": return card(<>
        <p className="text-sm leading-7">تحليل بيانات وصفية ووسوم فقط في الويب؛ تحليل محتوى بنماذج يتطلب Android.</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => go("v11:bestshot")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>Best Shot</button>
          <button onClick={() => go("v11:blurry")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>ضعيفة الجودة</button>
          <button onClick={() => go("indexing")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>الفهرسة</button>
        </div>
      </>);
      case "enhance": case "generate": return card(<>
        <p className="text-sm leading-7">تحسين وتوليد بفلاتر محلية ودمج صور في الاستديو — لا نموذج توليد في الويب.</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => p.onGoTab("studio")} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>فتح الاستديو</button>
          <button onClick={() => go("v11:hdr")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>HDR Merge</button>
          <button onClick={() => go("v11:eraser")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>الممحاة</button>
        </div>
      </>);
      case "fingerprint": return card(<>
        <Toggle11 on={p.prefs91.fingerprint} label="البصمة" sub="تفضيل محفوظ فقط — لا بصمة حقيقية في متصفح الويب" fn={() => { p.setPrefs91({ ...p.prefs91, fingerprint: !p.prefs91.fingerprint }); p.showToast("حُفظ تفضيل البصمة (تفعيلها الحقيقي في Android)"); }} />
      </>);
      case "applock": return card(<>
        <Toggle11 on={p.prefs91.appLock} label="قفل التطبيق" sub="تفضيل محفوظ — لا قفل تشفيري في الويب، ولن نخفي بياناتك خلف رمز" fn={() => { p.setPrefs91({ ...p.prefs91, appLock: !p.prefs91.appLock }); p.showToast("حُفظ تفضيل قفل التطبيق"); }} />
      </>);
      case "lockedalbums": return card(<>
        <p className="text-sm">{p.lockedAlbums.length} ألبوم مقفل تنظيميًا: {p.lockedAlbums.join("، ") || "لا شيء"}</p>
        <button onClick={() => p.onGoTab("albums")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>إدارة من الألبومات</button>
      </>);
      case "backup": return card(<>
        <Toggle11 on={p.privacy.backup} label="النسخ الاحتياطي" sub="عند توفر خدمة سحابية مرتبطة؛ السجلات الحالية تُحفظ في التطبيق" fn={() => { p.setPrivacy({ ...p.privacy, backup: !p.privacy.backup }); p.showToast("حُدّث تفضيل النسخ الاحتياطي"); }} />
        <button onClick={() => go("v11:errors")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>تصدير تقرير تشخيصي</button>
      </>);
      case "devices": return card(<p className="text-sm leading-7">لا أجهزة مقترنة في معاينة الويب. على التابلت (≥900px) تظهر سكة تنقل جانبية، والسجلات تُستعاد من الرابط نفسه.</p>);
      case "guest": return card(<>
        <Toggle11 on={p.prefs91.guest} label="وضع الضيف" sub="إخفاء الخزنة أثناء العرض على آخرين (تنظيمي)" fn={() => { p.setPrefs91({ ...p.prefs91, guest: !p.prefs91.guest }); p.showToast("حُدّث وضع الضيف"); }} />
      </>);
      case "language": return card(<div className="flex gap-2">
        {(["ar", "en"] as Lang[]).map((lg) => (
          <Chip11 key={lg} on={p.lang === lg} label={lg === "ar" ? "العربية RTL" : "English LTR"} fn={() => { p.setLang(lg); p.showToast(lg === "ar" ? "العربية · RTL" : "English · LTR"); }} />
        ))}
      </div>);
      case "notifications": return card(<>
        <Toggle11 on={p.prefs91.notifications} label="الإشعارات" sub="تفضيل محفوظ — لا إشعارات نظام في الويب" fn={() => { p.setPrefs91({ ...p.prefs91, notifications: !p.prefs91.notifications }); p.showToast("حُدّث تفضيل الإشعارات"); }} />
      </>);
      case "accessibility": return card(<>
        <p className="text-sm">حجم الخط والحركة من صفحتيهما، وكل الأزرار موسومة لقارئات الشاشة.</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => go("fonts")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>الخطوط</button>
          <button onClick={() => go("motion")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>تقليل الحركة</button>
        </div>
      </>);
      case "updates": return card(<>
        <p className="text-sm leading-7">الإصدار الحالي 11.0 LIQUID EVOLUTION · {p.allThemes.length} قالبًا · {MATERIALS.length} خامة. لا تحديثات تُنزّل داخل معاينة الويب.</p>
        <button onClick={() => go("v11:doctor")} className="glass-soft px-4 py-2.5 text-sm" style={{ borderRadius: 999 }}>فحص النظام</button>
      </>);
      case "reset": return card(<>
        <p className="text-sm">استعادة التصميم والتنقل فقط دون مساس بالصور والألبومات والخزنة.</p>
        <button onClick={() => go("v11:recovery")} className="glass-soft px-4 py-2.5 text-sm font-bold" style={{ borderRadius: 999 }}>Settings Recovery</button>
      </>);
      default: return null;
    }
  };
  return (
    <div data-settings-page={page}>
      {custom()}
      <AccountTab {...p} />
      <Account9 {...p} />
      <Account8 visible={p.visible} people={p.people} guardian={p.guardian} setGuardian={p.setGuardian}
        showToast={p.showToast} onClearClassification={p.onClearClassification}
        onDeletePersonalData={p.onDeletePersonalData} onTool={p.onTool} />
    </div>
  );
}
