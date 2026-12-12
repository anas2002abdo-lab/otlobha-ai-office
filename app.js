// ===== مكتب فريق AI «اطلبها» — مشهد أيزومتريك ثلاثي الأبعاد (Canvas) =====
const team = [
  { id: "gomaa", name: "جمعة", role: "مدير العمليات", color: "#b42318", room: "ops", words: ["عمليات", "خطة", "تنظيم", "متابعة"], status: "بيتابع الشغل", skin: "#c68642", hair: "#2b2118" },
  { id: "sara", name: "سارة", role: "خدمة العملاء", color: "#dc6803", room: "support", words: ["عميل", "اعتذار", "رسالة", "شكوى", "واتساب"], status: "جاهزة للعملاء", skin: "#f1c27d", hair: "#4a2c14", longHair: true },
  { id: "karim", name: "كريم", role: "التسويق", color: "#067647", room: "marketing", words: ["تسويق", "إعلان", "بوست", "سوشيال", "عرض"], status: "بيجهز أفكار", skin: "#8d5524", hair: "#171310" },
  { id: "mahmoud", name: "محمود", role: "تنسيق الكباتن", color: "#175cd3", room: "captains", words: ["كابتن", "طلب", "توصيل", "مشوار", "مندوب"], status: "بيتابع الكباتن", skin: "#e0ac69", hair: "#241a12" },
  { id: "mona", name: "منى", role: "الحسابات", color: "#6941c6", room: "money", words: ["حساب", "فلوس", "تقرير", "مصروف", "ربح"], status: "بتراجع الحسابات", skin: "#ffdbac", hair: "#3b2416", longHair: true },
  { id: "omar", name: "عمر", role: "الشراكات", color: "#c11574", room: "partners", words: ["شريك", "مطعم", "اتفاق", "محل", "صيدلية"], status: "بيتابع الشركاء", skin: "#a0662c", hair: "#100c0a" },
];

// مخطط الأرضية: 3 أعمدة × 3 صفوف غرف، بينها ممرات
const COLS = [0, 5.8, 11.6], ROWS = [0, 4.8, 9.6], RW = 5, RD = 4;
const FLOOR_W = 16.6, FLOOR_D = 13.6;
const CORRIDOR_Y = [4.4, 9.2], CORRIDOR_X = [5.4, 11.2];

const ROOMS = [
  { id: "marketing", label: "التسويق", col: 0, row: 0, accent: "#12b76a", floor: "#eafaf1", door: "south" },
  { id: "support", label: "خدمة العملاء", col: 1, row: 0, accent: "#f79009", floor: "#fff6e5", door: "south" },
  { id: "ops", label: "العمليات", col: 2, row: 0, accent: "#d92d20", floor: "#fff1f0", door: "south" },
  { id: "partners", label: "الشراكات", col: 0, row: 1, accent: "#ee46bc", floor: "#fdf0f8", door: "south" },
  { id: "money", label: "الحسابات", col: 1, row: 1, accent: "#7a5af8", floor: "#f3f0ff", door: "south" },
  { id: "captains", label: "الكباتن", col: 2, row: 1, accent: "#2e90fa", floor: "#eef6ff", door: "south" },
  { id: "break", label: "الاستراحة", col: 0, row: 2, accent: "#12b76a", floor: "#eafaf1", door: "north" },
  { id: "reception", label: "الاستقبال", col: 1, row: 2, accent: "#d92d20", floor: "#fff8ec", door: "north", doorAt: 4.1 },
  { id: "meeting", label: "غرفة الاجتماعات", col: 2, row: 2, accent: "#fdb022", floor: "#fffbee", door: "north" },
];
ROOMS.forEach((r) => { r.x = COLS[r.col]; r.y = ROWS[r.row]; r.w = RW; r.d = RD; r.doorAt = r.doorAt ?? RW / 2; });
const roomById = Object.fromEntries(ROOMS.map((r) => [r.id, r]));

// أماكن الجلوس/الوقوف لكل وجهة (مكان مختلف لكل موظف عشان ميتزاحموش)
function slotFor(person, dest) {
  const i = team.indexOf(person);
  if (dest === "home") {
    const r = roomById[person.room];
    return { x: r.x + RW / 2, y: r.y + 1.85, mode: "sit", facing: [0, -1], room: r };
  }
  if (dest === "meeting") {
    const r = roomById.meeting, cx = r.x + RW / 2, cy = r.y + RD / 2;
    const seats = [
      [-1.45, -1.35, 0, 1], [0, -1.35, 0, 1], [1.45, -1.35, 0, 1],
      [-1.45, 1.35, 0, -1], [0, 1.35, 0, -1], [1.45, 1.35, 0, -1],
    ];
    const s = seats[i];
    return { x: cx + s[0], y: cy + s[1], mode: "sit", facing: [s[2], s[3]], room: r };
  }
  if (dest === "break") {
    const r = roomById.break;
    const seats = [
      { x: r.x + 0.95, y: r.y + 1.15, mode: "sit", facing: [1, 0] },
      { x: r.x + 0.95, y: r.y + 2.0, mode: "sit", facing: [1, 0] },
      { x: r.x + 0.95, y: r.y + 2.85, mode: "sit", facing: [1, 0] },
      { x: r.x + 3.1, y: r.y + 1.1, mode: "stand", facing: [-1, 0] },
      { x: r.x + 3.9, y: r.y + 2.0, mode: "stand", facing: [-1, 0] },
      { x: r.x + 3.1, y: r.y + 2.9, mode: "stand", facing: [-1, 0] },
    ];
    return { ...seats[i], room: r };
  }
  if (dest === "reception") {
    const r = roomById.reception;
    const spots = [[1.1, 2.1], [2.2, 2.1], [3.3, 2.1], [1.1, 3.15], [2.2, 3.15], [3.3, 3.15]];
    const s = spots[i];
    return { x: r.x + s[0], y: r.y + s[1], mode: "stand", facing: [0, -1], room: r };
  }
  // corridor
  const spots = [[2.5, 4.4], [8.3, 4.4], [14.1, 4.4], [2.5, 9.2], [8.3, 9.2], [14.1, 9.2]];
  const s = spots[i];
  return { x: s[0], y: s[1], mode: "stand", facing: [0, 1], room: null };
}

// ===== عناصر الصفحة =====
const teamEl = document.querySelector("#team");
const tasksEl = document.querySelector("#tasks");
const officeEl = document.querySelector("#office");
const canvas = document.querySelector("#officeCanvas");
const ctx = canvas.getContext("2d");
const dialog = document.querySelector("#personDialog");
let selected = team[0];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let paused = reducedMotion.matches;
let tasks = JSON.parse(localStorage.getItem("otlobha-office-tasks") || "[]");

function saveTasks() {
  localStorage.setItem("otlobha-office-tasks", JSON.stringify(tasks));
}

// حالة كل موظف على الأرضية
team.forEach((p) => {
  const s = slotFor(p, "home");
  p.x = s.x; p.y = s.y; p.mode = "sit"; p.facing = s.facing;
  p.path = []; p.at = "home"; p.walkPhase = Math.random() * 6;
  p.arrivalStatus = null; p.screen = { x: 0, y: 0, headY: 0 };
});

// ===== التوجيه بين الغرف عبر الممرات =====
function doorPoints(room) {
  const dx = room.x + room.doorAt;
  if (room.door === "south") {
    return { inside: { x: dx, y: room.y + room.d - 0.4 }, outside: { x: dx, y: room.y + room.d + 0.4 } };
  }
  return { inside: { x: dx, y: room.y + 0.4 }, outside: { x: dx, y: room.y - 0.4 } };
}
function roomAt(x, y) {
  return ROOMS.find((r) => x >= r.x - 0.01 && x <= r.x + r.w + 0.01 && y >= r.y - 0.01 && y <= r.y + r.d + 0.01) || null;
}
// مسار داخل غرفة واحدة مع تفادي الأثاث الكبير
function roomRoute(room, a, b) {
  const pts = [];
  if (room.id === "meeting") {
    const ty = room.y + RD / 2;
    if ((a.y - ty) * (b.y - ty) < 0 || (Math.abs(a.y - ty) < 0.75 && Math.abs(b.x - a.x) > 0.1)) {
      const sideX = b.x < room.x + RW / 2 ? room.x + 0.55 : room.x + RW - 0.55;
      pts.push({ x: sideX, y: a.y }, { x: sideX, y: b.y });
    }
  } else if (room.id === "reception") {
    const doorX = room.x + room.doorAt;
    if (Math.abs(a.x - doorX) < 0.01 && b.x < doorX - 0.4) pts.push({ x: doorX, y: b.y });
    if (Math.abs(b.x - doorX) < 0.01 && a.x < doorX - 0.4) pts.push({ x: doorX, y: a.y });
  } else if (room.id === "break") {
    const sofaSeat = (p) => p.x < room.x + 1.4;
    if (sofaSeat(a) !== sofaSeat(b)) {
      const gate = { x: room.x + 2.9, y: room.y + 0.55 };
      if (sofaSeat(a)) pts.push({ x: a.x, y: room.y + 0.55 }, gate);
      else pts.push(gate, { x: b.x, y: room.y + 0.55 });
    }
  }
  pts.push({ x: b.x, y: b.y });
  return pts;
}
// أقصر طريق على شبكة الممرات (ديكسترا صغيرة)
function corridorRoute(start, end) {
  const nodes = [
    ...CORRIDOR_X.flatMap((x) => CORRIDOR_Y.map((y) => ({ x, y }))),
    { ...start }, { ...end },
  ];
  const n = nodes.length, dist = Array(n).fill(Infinity), prev = Array(n).fill(-1), done = Array(n).fill(false);
  dist[n - 2] = 0;
  const linked = (a, b) =>
    (Math.abs(a.y - b.y) < 0.01 && CORRIDOR_Y.some((y) => Math.abs(a.y - y) < 0.01)) ||
    (Math.abs(a.x - b.x) < 0.01 && CORRIDOR_X.some((x) => Math.abs(a.x - x) < 0.01));
  for (let k = 0; k < n; k++) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0 || dist[u] === Infinity) break;
    done[u] = true;
    for (let v = 0; v < n; v++) {
      if (done[v] || v === u || !linked(nodes[u], nodes[v])) continue;
      const d = dist[u] + Math.hypot(nodes[u].x - nodes[v].x, nodes[u].y - nodes[v].y);
      if (d < dist[v]) { dist[v] = d; prev[v] = u; }
    }
  }
  const path = [];
  for (let cur = n - 1; cur >= 0; cur = prev[cur]) { path.unshift(nodes[cur]); if (cur === n - 2) break; }
  return path.slice(1);
}
function buildPath(person, slot) {
  const start = { x: person.x, y: person.y };
  const curRoom = roomAt(start.x, start.y);
  const destRoom = slot.room;
  if (curRoom && destRoom && curRoom === destRoom) return roomRoute(curRoom, start, slot);
  const pts = [];
  let corridorStart;
  if (curRoom) {
    const d = doorPoints(curRoom);
    pts.push(...roomRoute(curRoom, start, d.inside), d.outside);
    corridorStart = d.outside;
  } else {
    const y = CORRIDOR_Y.reduce((best, cy) => (Math.abs(cy - start.y) < Math.abs(best - start.y) ? cy : best), CORRIDOR_Y[0]);
    corridorStart = { x: Math.min(Math.max(start.x, 0.4), FLOOR_W - 0.4), y };
    if (Math.hypot(corridorStart.x - start.x, corridorStart.y - start.y) > 0.05) pts.push(corridorStart);
  }
  if (!destRoom) {
    pts.push(...corridorRoute(corridorStart, slot));
    return pts;
  }
  const d = doorPoints(destRoom);
  pts.push(...corridorRoute(corridorStart, d.outside), d.inside, ...roomRoute(destRoom, d.inside, slot));
  // حذف النقاط المتكررة/المستقيمة
  return pts.filter((p, i) => i === 0 || Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) > 0.03);
}

function move(person, dest, status, arrivalStatus) {
  const slot = slotFor(person, dest);
  person.status = status || person.status;
  person.arrivalStatus = arrivalStatus || null;
  person.at = dest;
  person.destSlot = slot;
  if (paused) {
    // الحركة موقوفة: يوصل مكانه على طول من غير مشي
    person.x = slot.x; person.y = slot.y; person.mode = slot.mode; person.facing = slot.facing;
    person.path = [];
    if (person.arrivalStatus) person.status = person.arrivalStatus;
    person.arrivalStatus = null;
  } else {
    person.path = buildPath(person, slot);
    person.mode = "walk";
  }
  renderTeam();
}

const WANDER = [
  { dest: "home", go: "راجع مكتبه", there: "شغال على مكتبه", w: 0.4 },
  { dest: "meeting", go: "رايح الاجتماع", there: "في اجتماع", w: 0.18 },
  { dest: "reception", go: "رايح الاستقبال", there: "عند الاستقبال", w: 0.15 },
  { dest: "break", go: "رايح الاستراحة", there: "بياخد استراحة", w: 0.15 },
  { dest: "corridor", go: "بيتحرك في المكتب", there: "بيتابع الشغل", w: 0.12 },
];
function wander() {
  if (paused) return;
  const idle = team.filter((p) => p.mode !== "walk");
  if (!idle.length) return;
  const person = idle[Math.floor(Math.random() * idle.length)];
  let roll = Math.random(), pick = WANDER[0];
  for (const option of WANDER) { if (roll < option.w) { pick = option; break; } roll -= option.w; }
  if (pick.dest === person.at) pick = pick.dest === "home" ? WANDER[2] : WANDER[0];
  move(person, pick.dest, pick.go, pick.there);
}

function stepPeople(dt) {
  if (paused) return;
  team.forEach((p) => {
    if (p.mode !== "walk" || !p.path.length) return;
    let budget = dt * 2.3; // سرعة المشي (بلاطة/ثانية)
    while (budget > 0 && p.path.length) {
      const target = p.path[0];
      const dx = target.x - p.x, dy = target.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.02) { p.path.shift(); continue; }
      const step = Math.min(dist, budget);
      p.x += (dx / dist) * step; p.y += (dy / dist) * step;
      p.facing = [dx / dist, dy / dist];
      p.walkPhase += step * 7;
      budget -= step;
      if (step >= dist) p.path.shift();
    }
    if (!p.path.length && p.destSlot) {
      p.mode = p.destSlot.mode;
      p.facing = p.destSlot.facing;
      if (p.arrivalStatus) { p.status = p.arrivalStatus; p.arrivalStatus = null; renderTeam(); }
    }
  });
}

// ===== الرسم الأيزومتريك =====
let view = { w: 0, h: 0, u: 20, k: 0.58, ox: 0, oy: 0 };
function resize() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  view.w = rect.width; view.h = rect.height;
  view.u = (rect.width - 14) / (FLOOR_W + FLOOR_D);
  // على الشاشات الطويلة (موبايل) بنزوّد ميل الأرضية عشان المشهد يملأ الارتفاع
  view.k = Math.min(0.88, Math.max(0.52, (rect.height - 118) / ((FLOOR_W + FLOOR_D) * view.u)));
  view.ox = rect.width / 2 + ((FLOOR_D - FLOOR_W) / 2) * view.u;
  view.oy = Math.max(64, (rect.height - (FLOOR_W + FLOOR_D) * view.k * view.u) / 2 + 34);
}
function project(x, y, z = 0) {
  return {
    x: view.ox + (x - y) * view.u,
    y: view.oy + (x + y) * view.k * view.u - z * view.u * 1.35,
  };
}
function shade(color, f) {
  let rgb;
  if (color.startsWith("#")) {
    const n = parseInt(color.slice(1), 16);
    rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  } else {
    rgb = color.match(/\d+/g).slice(0, 3).map(Number);
  }
  const c = rgb.map((v) =>
    Math.max(0, Math.min(255, Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)))));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
function poly(points, fill, stroke) {
  ctx.beginPath();
  points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
}
// صندوق أيزومتريك: سطح + وجهين ظاهرين
function box(x, y, w, d, h, color, zBase = 0) {
  const a = project(x, y, zBase + h), b = project(x + w, y, zBase + h);
  const c = project(x + w, y + d, zBase + h), e = project(x, y + d, zBase + h);
  const c0 = project(x + w, y + d, zBase), e0 = project(x, y + d, zBase), b0 = project(x + w, y, zBase);
  poly([e, c, c0, e0], shade(color, -0.22)); // الوجه الجنوبي الغربي
  poly([b, c, c0, b0], shade(color, -0.38)); // الوجه الجنوبي الشرقي
  poly([a, b, c, e], shade(color, 0.14));    // السطح
}
function floorRect(x, y, w, d, fill) {
  poly([project(x, y), project(x + w, y), project(x + w, y + d), project(x, y + d)], fill);
}
function plant(x, y, s = 1) {
  const base = project(x, y);
  const potH = view.u * 0.34 * s, potW = view.u * 0.3 * s;
  ctx.fillStyle = "#b42318";
  ctx.beginPath();
  ctx.moveTo(base.x - potW, base.y - potH); ctx.lineTo(base.x + potW, base.y - potH);
  ctx.lineTo(base.x + potW * 0.7, base.y); ctx.lineTo(base.x - potW * 0.7, base.y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#067647"; ctx.lineWidth = Math.max(2, view.u * 0.09); ctx.lineCap = "round";
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(base.x, base.y - potH);
    ctx.quadraticCurveTo(base.x + i * view.u * 0.22 * s, base.y - potH - view.u * 0.5 * s,
      base.x + i * view.u * 0.34 * s, base.y - potH - view.u * (0.72 - Math.abs(i) * 0.1) * s);
    ctx.stroke();
  }
}
function chair(x, y, facing, color) {
  box(x - 0.3, y - 0.3, 0.6, 0.6, 0.34, color);
  const bx = x - facing[0] * 0.34, by = y - facing[1] * 0.34;
  if (facing[0] === 0) box(bx - 0.3, by - 0.07, 0.6, 0.14, 0.78, shade(color, -0.12));
  else box(bx - 0.07, by - 0.3, 0.14, 0.6, 0.78, shade(color, -0.12));
}
function monitor(x, y, accent) {
  // شاشة على المكتب واجهتها ناحية الجنوب (ناحية الموظف)
  const w = 0.95, z0 = 0.78, z1 = 1.42;
  const stand = project(x, y, 0.58);
  ctx.strokeStyle = "#344054"; ctx.lineWidth = Math.max(2, view.u * 0.1);
  ctx.beginPath(); ctx.moveTo(stand.x, stand.y); ctx.lineTo(stand.x, project(x, y, z0).y); ctx.stroke();
  const corners = [project(x - w / 2, y, z1), project(x + w / 2, y, z1), project(x + w / 2, y, z0), project(x - w / 2, y, z0)];
  poly(corners, "#1d2939");
  const inset = 0.07;
  const inner = [project(x - w / 2 + inset, y + 0.01, z1 - inset), project(x + w / 2 - inset, y + 0.01, z1 - inset),
    project(x + w / 2 - inset, y + 0.01, z0 + inset), project(x - w / 2 + inset, y + 0.01, z0 + inset)];
  poly(inner, "#eef6ff");
  // واجهة اطلبها على الشاشة: شريط أحمر وصفوف صفراء
  const bar = [project(x - w / 2 + inset, y + 0.02, z1 - inset), project(x + w / 2 - inset, y + 0.02, z1 - inset),
    project(x + w / 2 - inset, y + 0.02, z1 - 0.24), project(x - w / 2 + inset, y + 0.02, z1 - 0.24)];
  poly(bar, "#d92d20");
  ctx.fillStyle = accent;
  for (let i = 0; i < 3; i++) {
    const p = project(x - w / 2 + 0.16 + i * 0.26, y + 0.02, z0 + 0.14);
    ctx.fillRect(p.x, p.y - view.u * 0.16, view.u * 0.17, view.u * 0.16);
  }
}
function deskSet(room) {
  const cx = room.x + RW / 2;
  floorRect(cx - 1.5, room.y + 0.35, 3, 2.1, room.accent + "22");
  box(cx - 1.05, room.y + 0.5, 2.1, 0.85, 0.56, "#a9743f"); // المكتب
  box(cx - 1.05, room.y + 0.5, 2.1, 0.85, 0.06, "#fdb022", 0.56); // سطح أصفر
  monitor(cx, room.y + 0.78, room.accent);
  chair(cx, room.y + 1.85, [0, -1], room.accent);
  // دولاب ملفات ورف جانبي
  box(room.x + 0.3, room.y + 0.35, 0.7, 1.5, 1.05, "#fff4e0");
  box(room.x + RW - 1.0, room.y + 0.35, 0.7, 0.7, 0.8, room.accent);
  plant(room.x + RW - 0.55, room.y + RD - 0.55, 0.9);
}

function drawFloor() {
  const g = ctx.createLinearGradient(0, 0, 0, view.h);
  g.addColorStop(0, "#fff3d6"); g.addColorStop(1, "#f7dfae");
  ctx.fillStyle = g; ctx.fillRect(0, 0, view.w, view.h);
  // ظل الأرضية وقاعدتها
  const shadowC = project(FLOOR_W / 2, FLOOR_D / 2);
  ctx.fillStyle = "rgba(146,64,14,.18)";
  ctx.beginPath();
  ctx.ellipse(shadowC.x, shadowC.y + view.u * 1.1, (FLOOR_W + FLOOR_D) * view.u * 0.5, (FLOOR_W + FLOOR_D) * view.k * view.u * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  box(-0.4, -0.4, FLOOR_W + 0.8, FLOOR_D + 0.8, 0.4, "#d9a05b", -0.4);
  floorRect(0, 0, FLOOR_W, FLOOR_D, "#f3d9a7");
  // سجاد الممرات الأحمر
  CORRIDOR_Y.forEach((y) => floorRect(0.2, y - 0.32, FLOOR_W - 0.4, 0.64, "rgba(217,45,32,.16)"));
  CORRIDOR_X.forEach((x) => floorRect(x - 0.32, 0.2, 0.64, FLOOR_D - 0.4, "rgba(217,45,32,.10)"));
  // بلاط
  ctx.strokeStyle = "rgba(146,64,14,.10)"; ctx.lineWidth = 1;
  for (let x = 1; x < FLOOR_W; x++) {
    const a = project(x, 0), b = project(x, FLOOR_D);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  for (let y = 1; y < FLOOR_D; y++) {
    const a = project(0, y), b = project(FLOOR_W, y);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  ROOMS.forEach((r) => {
    floorRect(r.x, r.y, r.w, r.d, r.floor);
    poly([project(r.x, r.y), project(r.x + r.w, r.y), project(r.x + r.w, r.y + r.d), project(r.x, r.y + r.d)],
      null, "rgba(146,64,14,.18)");
  });
}

// حوائط منخفضة بعمق، مع فتحة باب
function wallSegments(room) {
  const segs = [];
  const edges = [
    { edge: "north", h: 0.95, from: [room.x, room.y], dir: [1, 0], len: room.w },
    { edge: "west", h: 0.95, from: [room.x, room.y], dir: [0, 1], len: room.d },
    { edge: "south", h: 0.42, from: [room.x, room.y + room.d], dir: [1, 0], len: room.w },
    { edge: "east", h: 0.42, from: [room.x + room.w, room.y], dir: [0, 1], len: room.d },
  ];
  edges.forEach((e) => {
    let intervals = [[0, e.len]];
    if (room.door === e.edge) {
      intervals = [[0, room.doorAt - 0.55], [room.doorAt + 0.55, e.len]];
    }
    intervals.forEach(([a, b]) => {
      for (let t = a; t < b - 0.01; t += 0.5) {
        const len = Math.min(0.5, b - t);
        const sx = e.from[0] + e.dir[0] * t, sy = e.from[1] + e.dir[1] * t;
        segs.push({
          depth: sx + sy + len * 0.5 + (e.h < 0.5 ? 0.05 : -0.3),
          draw: () => {
            if (e.dir[0]) box(sx, sy - 0.07, len, 0.14, e.h, "#fff8ec");
            else box(sx - 0.07, sy, 0.14, len, e.h, "#fff8ec");
            // شريط علوي بلون الغرفة
            if (e.dir[0]) box(sx, sy - 0.09, len, 0.18, 0.07, room.accent, e.h);
            else box(sx - 0.09, sy, 0.18, len, 0.07, room.accent, e.h);
          },
        });
      }
    });
    // عمودا الباب
    if (room.door === e.edge) {
      [room.doorAt - 0.55, room.doorAt + 0.55].forEach((t) => {
        const sx = e.from[0] + e.dir[0] * t, sy = e.from[1] + e.dir[1] * t;
        segs.push({
          depth: sx + sy + 0.35,
          draw: () => box(sx - 0.09, sy - 0.09, 0.18, 0.18, 0.95, "#d92d20"),
        });
      });
    }
  });
  return segs;
}

function furnitureItems() {
  const items = [];
  const add = (depth, draw) => items.push({ depth, draw });
  ROOMS.forEach((room) => {
    items.push(...wallSegments(room));
    if (["ops", "support", "marketing", "captains", "money", "partners"].includes(room.id)) {
      add(room.x + room.y + 2.2, () => deskSet(room));
    }
  });
  // غرفة الاجتماعات
  const m = roomById.meeting, mcx = m.x + RW / 2, mcy = m.y + RD / 2;
  add(m.x + m.y + 1, () => floorRect(mcx - 2.3, mcy - 1.7, 4.6, 3.4, "rgba(253,176,34,.20)"));
  add(mcx + mcy + 0.6, () => {
    box(mcx - 1.8, mcy - 0.85, 3.6, 1.7, 0.52, "#8b5a2b");
    box(mcx - 1.8, mcy - 0.85, 3.6, 1.7, 0.06, "#fdb022", 0.52);
    // أوراق ولابتوب على الطاولة
    floorRect(mcx - 0.5, mcy - 0.3, 0.7, 0.5, "#ffffff");
    const lp = project(mcx + 0.9, mcy, 0.58);
    ctx.fillStyle = "#344054"; ctx.fillRect(lp.x - view.u * 0.3, lp.y - view.u * 0.42, view.u * 0.6, view.u * 0.42);
    ctx.fillStyle = "#fee4e2"; ctx.fillRect(lp.x - view.u * 0.24, lp.y - view.u * 0.36, view.u * 0.48, view.u * 0.3);
  });
  team.forEach((p) => {
    const s = slotFor(p, "meeting");
    add(s.x + s.y - 0.05, () => chair(s.x, s.y, s.facing, "#d92d20"));
  });
  add(m.x + m.y + 0.4, () => {
    // سبورة على الحائط الخلفي
    const a = project(m.x + 0.7, m.y + 0.06, 1.75), b = project(m.x + 2.6, m.y + 0.06, 1.75);
    const c = project(m.x + 2.6, m.y + 0.06, 0.95), d = project(m.x + 0.7, m.y + 0.06, 0.95);
    poly([a, b, c, d], "#ffffff", "#d0d5dd");
    ctx.strokeStyle = "#d92d20"; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const p1 = project(m.x + 0.95, m.y + 0.07, 1.5 - i * 0.22);
      const p2 = project(m.x + 2.3 - i * 0.3, m.y + 0.07, 1.5 - i * 0.22);
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
    }
    plant(m.x + RW - 0.55, m.y + 0.55, 1.05);
  });
  // الاستقبال
  const r = roomById.reception;
  add(r.x + r.y + 1.6, () => {
    box(r.x + 0.4, r.y + 0.5, 3.0, 0.8, 0.72, "#b42318"); // كاونتر أحمر
    box(r.x + 0.4, r.y + 0.5, 3.0, 0.8, 0.07, "#fdb022", 0.72);
    const logo = project(r.x + 1.9, r.y + 1.34, 0.46);
    ctx.fillStyle = "#fdb022";
    ctx.beginPath(); ctx.arc(logo.x, logo.y, view.u * 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#b42318";
    ctx.font = `900 ${Math.max(9, view.u * 0.42)}px system-ui, sans-serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("اطلبها", logo.x, logo.y);
    plant(r.x + 0.55, r.y + RD - 0.55, 1);
    plant(r.x + RW - 0.55, r.y + RD - 0.55, 1);
    chair(r.x + 4.35, r.y + 2.6, [-1, 0], "#f79009");
  });
  // الاستراحة
  const b = roomById.break;
  add(b.x + b.y + 1.9, () => {
    floorRect(b.x + 0.3, b.y + 0.6, 3.4, 2.9, "rgba(18,183,106,.14)");
    box(b.x + 0.3, b.y + 0.65, 1.05, 2.7, 0.42, "#fdb022"); // كنبة صفراء
    box(b.x + 0.3, b.y + 0.65, 0.32, 2.7, 0.85, "#f79009"); // ظهر الكنبة
    box(b.x + 0.3, b.y + 0.65, 1.05, 0.3, 0.68, "#f79009");
    box(b.x + 0.3, b.y + 3.05, 1.05, 0.3, 0.68, "#f79009");
    box(b.x + 1.75, b.y + 1.45, 0.95, 1.1, 0.34, "#8b5a2b"); // طاولة قهوة
    const cup = project(b.x + 2.2, b.y + 2.0, 0.34);
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(cup.x, cup.y - 3, Math.max(3, view.u * 0.14), 0, Math.PI * 2); ctx.fill();
    box(b.x + RW - 0.95, b.y + 0.35, 0.65, 0.65, 1.35, "#eaecf0"); // ثلاجة
    box(b.x + 2.6, b.y + 0.35, 1.7, 0.6, 0.62, "#fff4e0"); // ركن قهوة
    plant(b.x + RW - 0.55, b.y + RD - 0.55, 1.05);
  });
  // نباتات الممرات
  [[5.4, 0.7], [11.2, 0.7], [5.4, 12.9], [11.2, 12.9]].forEach(([x, y]) =>
    add(x + y, () => plant(x, y, 1.1)));
  return items;
}

function drawPerson(p, time) {
  const feet = project(p.x, p.y);
  const ph = Math.min(60, Math.max(32, view.u * 2.7)); // طول الشخص بالبكسل
  const walking = p.mode === "walk" && !paused;
  const seated = p.mode === "sit";
  const bob = walking ? Math.abs(Math.sin(p.walkPhase)) * ph * 0.045
    : (!paused && !seated ? Math.sin(time / 900 + p.walkPhase) * ph * 0.012 : 0);
  const sitDrop = seated ? ph * 0.2 : 0;
  const hipY = feet.y - ph * 0.46 + sitDrop - bob;
  const shoulderY = hipY - ph * 0.3;
  const headR = ph * 0.165;
  const headY = shoulderY - headR * 0.95;
  // اتجاه النظر على الشاشة
  const fdx = (p.facing[0] - p.facing[1]) * view.u;
  const fdy = (p.facing[0] + p.facing[1]) * view.k * view.u;
  const fl = Math.hypot(fdx, fdy) || 1;
  const fx = fdx / fl, fy = fdy / fl;
  const away = fy < -0.25;
  // ظل على الأرض
  ctx.fillStyle = "rgba(60,35,10,.28)";
  ctx.beginPath();
  ctx.ellipse(feet.x, feet.y + 2, ph * 0.3, ph * 0.11, 0, 0, Math.PI * 2);
  ctx.fill();
  if (hovered === p || (canvasFocused && team[focusIndex] === p)) {
    ctx.strokeStyle = "#d92d20"; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(feet.x, feet.y + 2, ph * 0.42, ph * 0.16, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  const swing = walking ? Math.sin(p.walkPhase) * ph * 0.16 : 0;
  ctx.lineCap = "round";
  // رجلين
  ctx.strokeStyle = "#344054"; ctx.lineWidth = ph * 0.11;
  if (seated) {
    [-1, 1].forEach((s) => {
      const kneeX = feet.x + fx * ph * 0.2 + s * ph * 0.09;
      const kneeY = hipY + ph * 0.1;
      ctx.beginPath(); ctx.moveTo(feet.x + s * ph * 0.08, hipY);
      ctx.lineTo(kneeX, kneeY); ctx.lineTo(kneeX, feet.y); ctx.stroke();
    });
  } else {
    [-1, 1].forEach((s) => {
      ctx.beginPath();
      ctx.moveTo(feet.x + s * ph * 0.07, hipY);
      ctx.lineTo(feet.x + s * ph * 0.09 + swing * s, feet.y);
      ctx.stroke();
    });
  }
  // دراعين (ورا الجسم لو ماشي بعيد)
  const armSwing = walking ? Math.sin(p.walkPhase) * ph * 0.13 : 0;
  const drawArm = (s) => {
    ctx.strokeStyle = shade(p.color, -0.15); ctx.lineWidth = ph * 0.1;
    ctx.beginPath();
    ctx.moveTo(feet.x + s * ph * 0.17, shoulderY + ph * 0.04);
    if (seated) ctx.lineTo(feet.x + s * ph * 0.13 + fx * ph * 0.24, shoulderY + ph * 0.2 + fy * ph * 0.1);
    else ctx.lineTo(feet.x + s * ph * 0.21 - armSwing * s, hipY + ph * 0.02);
    ctx.stroke();
  };
  drawArm(-1); drawArm(1);
  // جسم
  ctx.fillStyle = p.color;
  ctx.beginPath();
  const bw = ph * 0.21;
  ctx.moveTo(feet.x - bw, hipY + ph * 0.05);
  ctx.quadraticCurveTo(feet.x - bw * 1.05, shoulderY, feet.x - bw * 0.55, shoulderY - ph * 0.03);
  ctx.lineTo(feet.x + bw * 0.55, shoulderY - ph * 0.03);
  ctx.quadraticCurveTo(feet.x + bw * 1.05, shoulderY, feet.x + bw, hipY + ph * 0.05);
  ctx.closePath(); ctx.fill();
  // ياقة/شارة صفراء بهوية اطلبها
  ctx.fillStyle = "#fdb022";
  ctx.beginPath();
  ctx.moveTo(feet.x - bw * 0.5, shoulderY - ph * 0.02);
  ctx.lineTo(feet.x + bw * 0.5, shoulderY - ph * 0.02);
  ctx.lineTo(feet.x, shoulderY + ph * 0.1);
  ctx.closePath(); ctx.fill();
  // شعر طويل ورا الراس
  if (p.longHair) {
    ctx.fillStyle = p.hair;
    ctx.beginPath();
    ctx.ellipse(feet.x, headY + headR * 0.55, headR * 1.02, headR * 1.45, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // راس
  ctx.fillStyle = p.skin;
  ctx.beginPath(); ctx.arc(feet.x, headY, headR, 0, Math.PI * 2); ctx.fill();
  // شعر
  ctx.fillStyle = p.hair;
  ctx.beginPath();
  if (away) ctx.arc(feet.x, headY - headR * 0.22, headR * 0.98, 0, Math.PI * 2);
  else ctx.arc(feet.x, headY - headR * 0.12, headR * 1.01, Math.PI * 1.02, Math.PI * 1.98);
  ctx.closePath(); ctx.fill();
  if (!away) {
    ctx.fillStyle = "#1d2939";
    const ex = fx * headR * 0.3, ey = headY + headR * 0.08 + fy * headR * 0.15;
    [-1, 1].forEach((s) => {
      ctx.beginPath();
      ctx.arc(feet.x + ex + s * headR * 0.34, ey, Math.max(1.2, headR * 0.09), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.strokeStyle = "#1d2939"; ctx.lineWidth = Math.max(1, headR * 0.08);
    ctx.beginPath();
    ctx.arc(feet.x + ex, ey + headR * 0.28, headR * 0.3, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  p.screen = { x: feet.x, y: feet.y, headY: headY - headR, ph };
}

// لافتات الغرف + فقاعات الحالة (من غير تداخل ولا قص عند الحواف)
function drawLabelsAndBubbles() {
  const obstacles = [];
  const signFont = Math.min(14, Math.max(10.5, view.u * 0.55));
  ctx.font = `800 ${signFont}px system-ui, "Segoe UI", Tahoma, sans-serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ROOMS.forEach((room) => {
    const c = project(room.x + room.w / 2, room.y, 1.28);
    const w = ctx.measureText(room.label).width + 16, h = signFont + 9;
    const x = Math.min(Math.max(c.x - w / 2, 4), view.w - w - 4);
    const y = Math.min(Math.max(c.y - h / 2, 4), view.h - h - 4);
    obstacles.push({ x, y, w, h });
    ctx.fillStyle = "rgba(255,255,255,.94)";
    ctx.strokeStyle = room.accent; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#7a2e0e";
    ctx.fillText(room.label, x + w / 2, y + h / 2 + 0.5);
  });

  const nameFont = Math.min(13, Math.max(11, view.u * 0.52));
  const statusFont = nameFont - 1;
  const maxW = Math.min(132, Math.max(104, view.w * 0.3));
  const bubbles = team.map((p) => {
    ctx.font = `800 ${nameFont}px system-ui, "Segoe UI", Tahoma, sans-serif`;
    const nameW = ctx.measureText(p.name).width;
    ctx.font = `600 ${statusFont}px system-ui, "Segoe UI", Tahoma, sans-serif`;
    // لفّ نص الحالة على سطرين بالكتير
    const words = p.status.split(" ");
    const lines = [""];
    words.forEach((word) => {
      const trial = lines[lines.length - 1] ? lines[lines.length - 1] + " " + word : word;
      if (ctx.measureText(trial).width > maxW - 16 && lines.length < 2 && lines[lines.length - 1]) lines.push(word);
      else lines[lines.length - 1] = trial;
    });
    const textW = Math.max(nameW, ...lines.map((l) => ctx.measureText(l).width));
    const w = Math.min(maxW, textW + 16);
    const h = nameFont + lines.length * (statusFont + 3) + 12;
    return {
      p, lines, w, h,
      x: p.screen.x - w / 2,
      y: p.screen.headY - h - 9,
    };
  });
  const clampBubble = (b) => {
    b.x = Math.min(Math.max(b.x, 4), view.w - b.w - 4);
    b.y = Math.min(Math.max(b.y, 4), view.h - b.h - 4);
  };
  bubbles.forEach(clampBubble);
  const overlaps = (a, b, gap = 3) =>
    a.x < b.x + b.w + gap && a.x + a.w + gap > b.x && a.y < b.y + b.h + gap && a.y + a.h + gap > b.y;
  // إعادة استخدام مواضع الإطار اللي فات لو لسه قريبة من أصحابها ومفيهاش تداخل
  const prevOk = bubbles.every((b) => {
    const prev = b.p.bubblePos;
    return prev && Math.hypot(prev.x - b.x, prev.y - b.y) < 48 &&
      prev.x >= 4 && prev.y >= 4 && prev.x + b.w <= view.w - 4 && prev.y + b.h <= view.h - 4;
  }) && !bubbles.some((b, i) => {
    const rect = { ...b.p.bubblePos, w: b.w, h: b.h };
    return bubbles.some((o, j) => j > i && overlaps(rect, { ...o.p.bubblePos, w: o.w, h: o.h }, 1)) ||
      obstacles.some((o) => overlaps(rect, o, 1));
  });
  if (prevOk) {
    bubbles.forEach((b) => { b.x = b.p.bubblePos.x; b.y = b.p.bubblePos.y; });
  }
  const anyOverlap = !prevOk && bubbles.some((b, i) =>
    bubbles.some((o, j) => j > i && overlaps(b, o, 1)) || obstacles.some((o) => overlaps(b, o, 1)));
  if (anyOverlap) {
    // وضع جشع: كل فقاعة تاخد أقرب مكان فاضي لراس صاحبها (ولمكانها اللي فات عشان متتنططش)
    const placed = [];
    [...bubbles].sort((a, b) => a.y - b.y).forEach((b) => {
      const prev = b.p.bubblePos;
      const candidates = [];
      const stepX = Math.max(18, b.w / 5), stepY = Math.max(14, b.h / 2.5);
      for (let x = 4; x <= view.w - b.w - 4; x += stepX)
        for (let y = 4; y <= view.h - b.h - 4; y += stepY) candidates.push({ x, y });
      candidates.push({ x: view.w - b.w - 4, y: b.y }, { x: b.x, y: view.h - b.h - 4 });
      const score = (c) =>
        Math.hypot(c.x - b.x, (c.y - b.y) * 1.25) +
        (prev ? Math.hypot(c.x - prev.x, c.y - prev.y) * 0.55 : 0) +
        (c.y > b.p.screen.headY ? 90 : 0);
      candidates.forEach((c) => { c.s = score(c); });
      candidates.sort((p, q) => p.s - q.s);
      const fits = (c, avoidSigns) =>
        !placed.some((o) => overlaps({ ...c, w: b.w, h: b.h }, o)) &&
        (!avoidSigns || !obstacles.some((o) => overlaps({ ...c, w: b.w, h: b.h }, o)));
      const chosen = candidates.find((c) => fits(c, true)) || candidates.find((c) => fits(c, false));
      if (chosen) { b.x = chosen.x; b.y = chosen.y; }
      placed.push(b);
    });
  }
  bubbles.forEach((b) => { b.p.bubblePos = { x: b.x, y: b.y }; });
  bubbles.forEach((b) => {
    const headX = b.p.screen.x, headY = b.p.screen.headY;
    const cx = b.x + b.w / 2;
    // خط وصل لو الفقاعة اتزاحت بعيد عن راس صاحبها
    if (Math.abs(cx - headX) > b.w * 0.45 || b.y + b.h < headY - 26) {
      ctx.strokeStyle = "rgba(122,46,14,.45)"; ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(cx, b.y + b.h); ctx.lineTo(headX, headY - 2); ctx.stroke();
      ctx.setLineDash([]);
    } else {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(headX - 6, b.y + b.h - 1); ctx.lineTo(headX + 6, b.y + b.h - 1);
      ctx.lineTo(headX, headY - 3);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,255,.97)";
    ctx.strokeStyle = b.p.color; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 10); ctx.fill(); ctx.stroke();
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    ctx.font = `800 ${nameFont}px system-ui, "Segoe UI", Tahoma, sans-serif`;
    ctx.fillStyle = b.p.color;
    ctx.fillText(b.p.name, cx, b.y + 5);
    ctx.font = `600 ${statusFont}px system-ui, "Segoe UI", Tahoma, sans-serif`;
    ctx.fillStyle = "#344054";
    b.lines.forEach((line, i) => ctx.fillText(line, cx, b.y + 7 + nameFont + i * (statusFont + 3)));
  });
}

let hovered = null, focusIndex = 0, canvasFocused = false;
let cachedFurniture = null;
function draw(time) {
  ctx.clearRect(0, 0, view.w, view.h);
  drawFloor();
  const items = [...(cachedFurniture ||= furnitureItems())];
  team.forEach((p) => items.push({ depth: p.x + p.y + 0.02, draw: () => drawPerson(p, time) }));
  items.sort((a, b) => a.depth - b.depth).forEach((item) => item.draw());
  drawLabelsAndBubbles();
}
let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  stepPeople(dt);
  draw(now);
  requestAnimationFrame(frame);
}

// ===== التفاعل: دوس على موظف =====
function personAt(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const x = clientX - rect.left, y = clientY - rect.top;
  let best = null, bestDist = Infinity;
  team.forEach((p) => {
    const d = Math.hypot(p.screen.x - x, p.screen.y - p.screen.ph * 0.45 - y);
    if (d < Math.max(34, p.screen.ph * 0.75) && d < bestDist) { best = p; bestDist = d; }
  });
  return best;
}
canvas.addEventListener("click", (event) => {
  const person = personAt(event.clientX, event.clientY);
  if (person) openPerson(person);
});
canvas.addEventListener("pointermove", (event) => {
  hovered = personAt(event.clientX, event.clientY);
  canvas.style.cursor = hovered ? "pointer" : "default";
});
canvas.addEventListener("pointerleave", () => { hovered = null; });
canvas.addEventListener("focus", () => { canvasFocused = true; });
canvas.addEventListener("blur", () => { canvasFocused = false; });
canvas.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight" || event.key === "ArrowDown") {
    focusIndex = (focusIndex + 1) % team.length; event.preventDefault();
  } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
    focusIndex = (focusIndex + team.length - 1) % team.length; event.preventDefault();
  } else if (event.key === "Enter" || event.key === " ") {
    openPerson(team[focusIndex]); event.preventDefault();
  }
});
new ResizeObserver(resize).observe(canvas);
window.addEventListener("resize", resize);
resize();
requestAnimationFrame(frame);

function renderTeam() {
  teamEl.innerHTML = "";
  team.forEach((person) => {
    const button = document.createElement("button");
    button.className = "member";
    button.type = "button";
    button.innerHTML = `<span class="dot"></span><span><b>${person.name}</b><small>${person.role} — ${person.status}</small></span>`;
    button.addEventListener("click", () => openPerson(person));
    teamEl.append(button);
  });
}

function renderTasks() {
  tasksEl.innerHTML = tasks.length ? "" : '<p class="empty">لسه مفيش مهام. اكتب أول مهمة فوق.</p>';
  tasks.slice().reverse().forEach((task) => {
    const card = document.createElement("article");
    card.className = "task";
    card.innerHTML = `<b>${escapeHtml(task.text)}</b><p>المسؤول: ${task.owner} — ${task.state}</p>`;
    if (task.state === "مستنية موافقتك") {
      const row = document.createElement("div");
      row.className = "row";
      const ok = document.createElement("button");
      ok.className = "primary";
      ok.textContent = "موافق";
      ok.addEventListener("click", () => finishTask(task.id, "خلصت"));
      const edit = document.createElement("button");
      edit.className = "ghost";
      edit.textContent = "عدّل";
      edit.addEventListener("click", () => finishTask(task.id, "محتاجة تعديل"));
      row.append(ok, edit);
      card.append(row);
    }
    tasksEl.append(card);
  });
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function chooseOwner(text) {
  return team.find((person) => person.words.some((word) => text.includes(word))) || team[0];
}

function sendTask() {
  const input = document.querySelector("#taskText");
  const text = input.value.trim();
  if (!text) {
    document.querySelector("#assignMsg").textContent = "اكتب المهمة الأول.";
    input.focus();
    return;
  }
  const owner = chooseOwner(text);
  const task = { id: Date.now(), text, owner: owner.name, state: "شغالة دلوقتي" };
  tasks.push(task);
  saveTasks();
  renderTasks();
  input.value = "";
  document.querySelector("#assignMsg").textContent = `تمام، ${owner.name} استلم المهمة.`;
  move(owner, "meeting", "استلم مهمة جديدة", "في اجتماع");
  setTimeout(() => move(owner, "home", "راجع مكتبه", "شغال على مهمتك"), 3200);
  setTimeout(() => {
    task.state = "مستنية موافقتك";
    saveTasks();
    renderTasks();
    move(owner, "reception", "رايح الاستقبال", "خلصت، مستني موافقتك");
  }, 9000);
}

function finishTask(id, state) {
  const task = tasks.find((item) => item.id === id);
  if (!task) return;
  task.state = state;
  saveTasks();
  renderTasks();
  const owner = team.find((person) => person.name === task.owner);
  if (owner) move(owner, "home", "راجع مكتبه", state === "خلصت" ? "تمام، المهمة خلصت" : "هراجع التعديل");
}

function openPerson(person) {
  selected = person;
  document.querySelector("#dialogName").textContent = person.name;
  document.querySelector("#dialogRole").textContent = person.role;
  document.querySelector("#dialogStatus").textContent = person.status;
  dialog.showModal();
}

renderTeam();
renderTasks();
document.querySelector("#sendTask").addEventListener("click", sendTask);
document.querySelector("#taskText").addEventListener("keydown", (event) => {
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) sendTask();
});
document.querySelector("#closeDialog").addEventListener("click", () => dialog.close());
document.querySelector("#dialogTask").addEventListener("click", () => {
  dialog.close();
  const input = document.querySelector("#taskText");
  input.value = `يا ${selected.name}، `;
  input.focus();
});
const pauseBtn = document.querySelector("#pauseBtn");
function syncPause() {
  officeEl.classList.toggle("paused", paused);
  pauseBtn.textContent = paused ? "تشغيل الحركة" : "إيقاف الحركة";
}
pauseBtn.addEventListener("click", () => { paused = !paused; syncPause(); });
syncPause();
reducedMotion.addEventListener?.("change", (e) => { if (e.matches && !paused) { paused = true; syncPause(); } });
setInterval(wander, 3400);
setTimeout(wander, 900);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}

// ===== المحادثة والاجتماعات =====
const replies = {
  gomaa: ["تمام يا أنس، أنا متابع الشغل كله، وهرجع لك بملخص آخر اليوم.", "حاضر، هوزعها على الفريق وأتابع التنفيذ بنفسي.", "تمام، دي أولوية عندي دلوقتي، وهبلغك أول ما تخلص."],
  sara: ["حاضر يا أنس، هرد على العميل بأسلوب هادي وأطمنه على طلبه.", "تمام، هتابع الشكاوى ورسائل العملاء وأرجع لك باللي محتاج تدخلك.", "تمام، هجهز رد جاهز تقدر تعتمده."],
  karim: ["تمام، هجهز فكرة بوست وإعلان، والعروض والكوبونات بأمرك انت بس.", "حاضر، هشتغل على أفكار تسويق تجيب عملاء جداد.", "تمام، هراجع أداء آخر بوستات وأقولك إيه اللي شغال."],
  mahmoud: ["تمام يا أنس، هتابع الكباتن والطلبات المتأخرة أول بأول.", "حاضر، هتأكد إن كل طلب معاه كابتن وبيتحرك.", "تمام، لو فيه كابتن واقف هحركه على طول."],
  mona: ["تمام، هراجع الحسابات وأجهز لك تقرير بسيط وواضح.", "حاضر، هتابع الفلوس الداخلة والخارجة وأبلغك بأي فرق.", "تمام، التسويات جاهزة للمراجعة، ومفيش صرف من غير موافقتك."],
  omar: ["تمام يا أنس، هتابع المحلات والشركاء وأفتح كلام مع محلات جديدة.", "حاضر، هراجع حالة المحلات المفتوحة والمقفولة.", "تمام، أي اتفاق جديد هرجعه لك تعتمده الأول."],
};
const lastReply = {};
function replyFor(person, text) {
  const t = text.replace(/[إأآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
  const pick = (arr) => {
    let r = arr[Math.floor(Math.random() * arr.length)];
    if (arr.length > 1 && r === lastReply[person.id]) r = arr[(arr.indexOf(r) + 1) % arr.length];
    lastReply[person.id] = r;
    return r;
  };
  if (/عامل اي|اي عامل|ازيك|اخبارك|عاملين اي/.test(t)) return pick([
    `تمام الحمد لله يا أنس، أنا ${person.name} و${person.status}. أخبارك انت إيه؟`,
    `كويس ومبسوط، الشغل ماشي. تحب أقولك آخر تحديث في ${person.role}؟`,
    `زي الفل، قاعد على مكتبي و${person.status}. أقدر أساعدك في إيه؟`,
  ]);
  if (/^(سلام|اهلا|هلا|صباح|مساء|يا \S+)$/.test(t.trim())) return pick([
    `أهلًا يا أنس، أنا ${person.name} (${person.role}). كلمني في أي حاجة تخص شغلي.`,
    `يا هلا يا أنس، موجود وجاهز. تحب نبدأ بإيه؟`,
  ]);
  if (/شكرا|تسلم|برافو|كويس|عاش/.test(t)) return pick(["العفو يا أنس، ده شغلي. أي حاجة تانية؟", "تسلم يا أنس، كلامك بيشجعني. نكمل في إيه؟"]);
  if (/وظيفتك|شغلتك|بتعمل اي|دورك/.test(t)) return `أنا ${person.name}، مسؤول عن ${person.role} في اطلبها، وحاليًا ${person.status}. تحب أبدأ لك في حاجة؟`;
  if (/بوست|اعلان|هاتلي|اعمل|جهز|اكتب/.test(t)) { tasks.push({ id: Date.now(), text, owner: person.name, state: "شغالة دلوقتي" }); saveTasks(); renderTasks(); return pick([`تمام يا أنس، سجلتها مهمة عندي وهجهزها لك.`, `حاضر، دي عندي أنا (${person.name})، وهخلصها وأرجع لك بيها.`]); }
  if (/عرض|كوبون|خصم/.test(t)) return "العروض والكوبونات بأمرك انت بس يا أنس، أجهز لك اقتراح وانت تقرر.";
  if (/تقرير|النهارده|ارقام|اخبار الشغل|حصل اي/.test(t)) return `أنا لسة مش مربوط بالمنصة من صفحة الويب دي، فمش هخترع أرقام. الأرقام الحقيقية عند جمعة هنا في المحادثة، أو من تطبيق الموبايل بعد الربط من تبويب «المنصة».`;
  if (t.trim().length < 4) return pick([
    `معاك يا أنس، قصدك إيه بالظبط؟ أقدر أساعدك في ${person.role}، قولي طلبك.`,
    `سامعك، كمل كلامك وأنا معاك خطوة بخطوة.`,
  ]);
  const list = replies[person.id] || replies.gomaa;
  return pick(list);
}
const chatWho = document.querySelector("#chatWho");
const chatLog = document.querySelector("#chatLog");
team.forEach((p) => { const o = document.createElement("option"); o.value = p.id; o.textContent = `${p.name} — ${p.role}`; chatWho.append(o); });
function addMsg(log, who, text, mine) {
  const div = document.createElement("div");
  div.className = "msgline" + (mine ? " mine" : "");
  div.innerHTML = `<b>${escapeHtml(who)}:</b> ${escapeHtml(text)}`;
  log.append(div);
  log.scrollTop = log.scrollHeight;
}
function sendChat() {
  const input = document.querySelector("#chatText");
  const text = input.value.trim();
  if (!text) return;
  const person = team.find((p) => p.id === chatWho.value) || team[0];
  addMsg(chatLog, "أنت", text, true);
  input.value = "";
  move(person, "home", "راجع مكتبه", "بيرد عليك");
  setTimeout(() => addMsg(chatLog, person.name, replyFor(person, text)), 700);
}
document.querySelector("#chatSend").addEventListener("click", sendChat);
document.querySelector("#chatText").addEventListener("keydown", (e) => { if (e.key === "Enter") sendChat(); });

const meetWho = document.querySelector("#meetWho");
const meetLog = document.querySelector("#meetLog");
team.forEach((p) => {
  const label = document.createElement("label");
  label.className = "chip";
  label.innerHTML = `<input type="checkbox" value="${p.id}" checked /> ${p.name}`;
  meetWho.append(label);
});
let meeting = null;
function attendees() {
  return [...meetWho.querySelectorAll("input:checked")].map((c) => team.find((p) => p.id === c.value)).filter(Boolean);
}
document.querySelector("#meetStart").addEventListener("click", () => {
  const topic = document.querySelector("#meetTopic").value.trim() || "خطة النهاردة";
  const people = attendees();
  if (!people.length) { addMsg(meetLog, "جمعة", "اختار موظف واحد على الأقل للاجتماع يا أنس."); return; }
  meeting = { topic, people };
  meetLog.innerHTML = "";
  addMsg(meetLog, "جمعة", `بدأ اجتماع «${topic}» بحضور ${people.map((p) => p.name).join(" و")}. كل واحد يقول تحديثه:`);
  people.forEach((p, i) => {
    move(p, "meeting", "رايح الاجتماع", "في اجتماع");
    setTimeout(() => addMsg(meetLog, p.name, replyFor(p, topic)), 800 * (i + 1));
  });
});
function sendMeet() {
  const input = document.querySelector("#meetText");
  const text = input.value.trim();
  if (!text) return;
  if (!meeting) { addMsg(meetLog, "جمعة", "اعمل اجتماع الأول يا أنس، وبعدين اكتب هنا."); return; }
  addMsg(meetLog, "أنت", text, true);
  input.value = "";
  meeting.people.forEach((p, i) => setTimeout(() => addMsg(meetLog, p.name, replyFor(p, text)), 700 * (i + 1)));
}
document.querySelector("#meetSend").addEventListener("click", sendMeet);
document.querySelector("#meetText").addEventListener("keydown", (e) => { if (e.key === "Enter") sendMeet(); });
document.querySelector("#meetEnd").addEventListener("click", () => {
  if (!meeting) { addMsg(meetLog, "جمعة", "مفيش اجتماع شغال دلوقتي يا أنس."); return; }
  const names = meeting.people.map((p) => p.name).join(" و");
  addMsg(meetLog, "جمعة", `ملخص اجتماع «${meeting.topic}»: حضر ${names}، وكل واحد قال تحديثه. هحول النقاط لمهمة متابعة تستنى موافقتك.`);
  tasks.push({ id: Date.now(), text: `متابعة قرارات اجتماع: ${meeting.topic}`, owner: "جمعة", state: "مستنية موافقتك" });
  saveTasks();
  renderTasks();
  meeting.people.forEach((p) => move(p, "home", "راجع مكتبه", "شغال على مكتبه"));
  meeting = null;
});
