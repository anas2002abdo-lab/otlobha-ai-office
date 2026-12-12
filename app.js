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
  move(person, person.home, "بيرد عليك");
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
    move(p, [24, 82], "في اجتماع");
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
  meeting.people.forEach((p) => move(p, p.home, "رجع مكتبه"));
  meeting = null;
});
