const KEY = "study-cards-v1";

const starter = [
  { id: id(), front: "HTTP 404", back: "请求的资源不存在", status: "learning" },
  { id: id(), front: "git commit", back: "把暂存的改动保存成一次提交", status: "learning" },
  { id: id(), front: "localStorage", back: "浏览器里按源保存的本地键值存储", status: "learning" },
];

let cards = load();
let index = 0;
let showingBack = false;

const cardText = document.getElementById("card-text");
const cardSide = document.getElementById("card-side");
const statusEl = document.getElementById("status");
const listEl = document.getElementById("list");

function id() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return starter.map((c) => ({ ...c }));
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : starter.map((c) => ({ ...c }));
  } catch {
    return starter.map((c) => ({ ...c }));
  }
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(cards));
}

function current() {
  return cards[index];
}

function render() {
  if (!cards.length) {
    cardSide.textContent = "空";
    cardText.textContent = "还没有卡片";
    statusEl.textContent = "先在下面加一张。";
  } else {
    if (index >= cards.length) index = 0;
    const card = current();
    cardSide.textContent = showingBack ? "背面" : "正面";
    cardText.textContent = showingBack ? card.back : card.front;
    const label = card.status === "known" ? "已掌握" : "还在学";
    statusEl.textContent = `第 ${index + 1} / ${cards.length} 张 · ${label}`;
  }
  renderList();
}

function renderList() {
  listEl.innerHTML = "";
  cards.forEach((card, i) => {
    const li = document.createElement("li");
    const title = document.createElement("strong");
    title.textContent = card.front;
    const back = document.createElement("span");
    back.textContent = card.back;
    const meta = document.createElement("span");
    meta.className = "meta";
    meta.textContent = card.status === "known" ? "已掌握" : "还在学";
    const actions = document.createElement("div");
    actions.className = "item-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.textContent = "编辑";
    edit.addEventListener("click", () => editCard(i));
    const del = document.createElement("button");
    del.type = "button";
    del.textContent = "删除";
    del.addEventListener("click", () => {
      cards.splice(i, 1);
      if (index >= cards.length) index = Math.max(0, cards.length - 1);
      showingBack = false;
      save();
      render();
    });
    actions.append(edit, del);
    li.append(title, back, meta, actions);
    listEl.append(li);
  });
}

function editCard(i) {
  const card = cards[i];
  const front = prompt("正面", card.front);
  if (front === null) return;
  const back = prompt("背面", card.back);
  if (back === null) return;
  const nextFront = front.trim();
  const nextBack = back.trim();
  if (!nextFront || !nextBack) return;
  card.front = nextFront;
  card.back = nextBack;
  save();
  render();
}

document.getElementById("card").addEventListener("click", flip);
document.getElementById("flip").addEventListener("click", flip);
document.getElementById("prev").addEventListener("click", () => move(-1));
document.getElementById("next").addEventListener("click", () => move(1));
document.getElementById("known").addEventListener("click", () => mark("known"));
document.getElementById("learning").addEventListener("click", () => mark("learning"));

document.getElementById("add-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const front = document.getElementById("front").value.trim();
  const back = document.getElementById("back").value.trim();
  if (!front || !back) return;
  cards.push({ id: id(), front, back, status: "learning" });
  index = cards.length - 1;
  showingBack = false;
  save();
  event.target.reset();
  render();
});

function flip() {
  if (!cards.length) return;
  showingBack = !showingBack;
  render();
}

function move(step) {
  if (!cards.length) return;
  index = (index + step + cards.length) % cards.length;
  showingBack = false;
  render();
}

function mark(status) {
  if (!cards.length) return;
  current().status = status;
  save();
  render();
}

render();
