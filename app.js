const team = [
  { id: "gomaa", name: "جمعة", role: "مدير العمليات", color: "#b42318", home: [17, 18], words: ["عمليات", "خطة", "تنظيم", "متابعة"], status: "بيتابع الشغل" },
  { id: "sara", name: "سارة", role: "خدمة العملاء", color: "#dc6803", home: [48, 18], words: ["عميل", "اعتذار", "رسالة", "شكوى", "واتساب"], status: "جاهزة للعملاء" },
  { id: "karim", name: "كريم", role: "التسويق", color: "#067647", home: [79, 18], words: ["تسويق", "إعلان", "بوست", "سوشيال", "عرض"], status: "بيجهز أفكار" },
  { id: "mahmoud", name: "محمود", role: "تنسيق الكباتن", color: "#175cd3", home: [17, 49], words: ["كابتن", "طلب", "توصيل", "مشوار", "مندوب"], status: "بيتابع الكباتن" },
  { id: "mona", name: "منى", role: "الحسابات", color: "#6941c6", home: [48, 49], words: ["حساب", "فلوس", "تقرير", "مصروف", "ربح"], status: "بتراجع الحسابات" },
  { id: "omar", name: "عمر", role: "الشراكات", color: "#c11574", home: [79, 49], words: ["شريك", "مطعم", "اتفاق", "محل", "صيدلية"], status: "بيتابع الشركاء" },
];

const places = [
  [24, 82], // meeting
  [62, 82], // reception
  [88, 82], // break
  [48, 34],
  [48, 65],
];

const peopleEl = document.querySelector("#people");
const teamEl = document.querySelector("#team");
const tasksEl = document.querySelector("#tasks");
const officeEl = document.querySelector("#office");
const dialog = document.querySelector("#personDialog");
let selected = team[0];
let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
let tasks = JSON.parse(localStorage.getItem("otlobha-office-tasks") || "[]");

function saveTasks() {
  localStorage.setItem("otlobha-office-tasks", JSON.stringify(tasks));
}

function personButton(person) {
  const button = document.createElement("button");
  button.className = "person";
  button.type = "button";
  button.dataset.id = person.id;
  button.style.right = person.home[0] + "%";
  button.style.top = person.home[1] + "%";
  button.innerHTML = `
    <span class="bubble">${person.status}</span>
    <span class="avatar" style="background:${person.color}">${person.name[0]}</span>
    <span class="body"></span>
    <span class="name">${person.name}</span>`;
  button.addEventListener("click", () => openPerson(person));
  return button;
}

function move(person, point, status) {
  const el = peopleEl.querySelector(`[data-id="${person.id}"]`);
  if (!el) return;
  person.status = status || person.status;
  el.querySelector(".bubble").textContent = person.status;
  el.classList.add("walking");
  el.style.right = point[0] + "%";
  el.style.top = point[1] + "%";
  setTimeout(() => el.classList.remove("walking"), 2900);
  renderTeam();
}

function wander() {
  if (paused) return;
  const person = team[Math.floor(Math.random() * team.length)];
  const goHome = Math.random() < 0.45;
  const point = goHome ? person.home : places[Math.floor(Math.random() * places.length)];
  const label = goHome ? "راجع مكتبه" : ["في اجتماع", "عند الاستقبال", "بياخد استراحة", "بيتابع الشغل", "بيتحرك في المكتب"][places.indexOf(point)] || "بيتحرك في المكتب";
  move(person, point, label);
}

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
  move(owner, [24, 82], "استلم مهمة جديدة");
  setTimeout(() => move(owner, owner.home, "شغال على مهمتك"), 3200);
  setTimeout(() => {
    task.state = "مستنية موافقتك";
    saveTasks();
    renderTasks();
    move(owner, [62, 82], "خلصت، مستني موافقتك");
  }, 9000);
}

function finishTask(id, state) {
  const task = tasks.find((item) => item.id === id);
  if (!task) return;
  task.state = state;
  saveTasks();
  renderTasks();
  const owner = team.find((person) => person.name === task.owner);
  if (owner) move(owner, owner.home, state === "خلصت" ? "تمام، المهمة خلصت" : "هراجع التعديل");
}

function openPerson(person) {
  selected = person;
  document.querySelector("#dialogName").textContent = person.name;
  document.querySelector("#dialogRole").textContent = person.role;
  document.querySelector("#dialogStatus").textContent = person.status;
  dialog.showModal();
}

team.forEach((person) => peopleEl.append(personButton(person)));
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
setInterval(wander, 3600);
setTimeout(wander, 900);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
